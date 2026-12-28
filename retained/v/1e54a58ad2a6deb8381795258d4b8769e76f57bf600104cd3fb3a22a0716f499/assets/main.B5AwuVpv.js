function pg(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function zn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function Nn(e, t, n = "") {
  const r = pg(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function hg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (zn(e.outputLen), zn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function To(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function df(e, t) {
  Nn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function Ex(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Mn(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ml(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function xn(e, t) {
  return e << 32 - t | e >>> t;
}
function Ka(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Ix = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function Px(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function Tx(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = Px(e[t]);
  return e;
}
const ch = Ix ? (e) => e : Tx, yg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Cx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function lf(e) {
  if (Nn(e), yg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Cx[e[n]];
  return t;
}
const Xn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function dh(e) {
  if (e >= Xn._0 && e <= Xn._9)
    return e - Xn._0;
  if (e >= Xn.A && e <= Xn.F)
    return e - (Xn.A - 10);
  if (e >= Xn.a && e <= Xn.f)
    return e - (Xn.a - 10);
}
function uf(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (yg)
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
    const s = dh(e.charCodeAt(o)), a = dh(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Ox(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    Nn(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function zd(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function ff(e = 32) {
  zn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const wg = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ke = (e, t, n) => Nn(e, t, n), gg = zn, Z = lf, Vt = (...e) => Ox(...e), Ge = (e) => uf(e), pf = pg, hf = (e) => ff(e), Nc = /* @__PURE__ */ BigInt(0), fu = /* @__PURE__ */ BigInt(1);
function ri(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function yf(e) {
  if (typeof e == "bigint") {
    if (!kc(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    gg(e);
  return e;
}
function Mc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function Ha(e) {
  const t = yf(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function mg(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? Nc : BigInt("0x" + e);
}
function ma(e) {
  return mg(lf(e));
}
function Co(e) {
  return mg(lf(pu(Nn(e)).reverse()));
}
function wf(e, t) {
  if (zn(t), t === 0)
    throw new RangeError("zero length");
  e = yf(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return uf(n.padStart(t * 2, "0"));
}
function bg(e, t) {
  return wf(e, t).reverse();
}
function te(e, t) {
  if (e = ke(e), t = ke(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function pu(e) {
  return Uint8Array.from(ke(e));
}
function Rx(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const kc = (e) => typeof e == "bigint" && Nc <= e;
function Bx(e, t, n) {
  return kc(e) && kc(t) && kc(n) && t <= e && e < n;
}
function Dc(e, t, n, r) {
  if (!Bx(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function gf(e) {
  if (e < Nc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > Nc; e >>= fu, t += 1)
    ;
  return t;
}
const mf = (e) => (fu << BigInt(e)) - fu;
function $x(e, t, n) {
  if (zn(e, "hashLen"), zn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (g) => new Uint8Array(g), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), d = r(e), l = 0;
  const u = () => {
    c.fill(1), d.fill(0), l = 0;
  }, f = (...g) => n(d, Vt(c, ...g)), p = (g = i) => {
    d = f(o, g), c = f(), g.length !== 0 && (d = f(s, g), c = f());
  }, h = () => {
    if (l++ >= a)
      throw new Error("drbg: tried max amount of iterations");
    let g = 0;
    const m = [];
    for (; g < t; ) {
      c = f();
      const v = c.slice();
      m.push(v), g += c.length;
    }
    return Vt(...m);
  };
  return (g, m) => {
    u(), p(g);
    let v;
    for (; (v = m(h())) === void 0; )
      p();
    return u(), v;
  };
}
function Xo(e, t = {}, n = {}) {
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
const lh = () => {
  throw new Error("not implemented");
}, Fr = "avibe.vault.crypto", jr = 2, ye = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "1e54a58ad2a6deb8381795258d4b8769e76f57bf600104cd3fb3a22a0716f499"
};
function vg(e) {
  if (!Nd(e)) return;
  const { up: t, uv: n, be: r, bs: i } = e;
  if (!(typeof t != "boolean" || typeof n != "boolean" || typeof r != "boolean" || typeof i != "boolean"))
    return { up: t, uv: n, be: r, bs: i };
}
function uh(e) {
  if (!Nd(e)) return;
  const t = vg(e.auth_flags), { factor_match: n, copy_index: r } = e, i = {};
  return t && (i.auth_flags = t), (n === "matched" || n === "unmatched" || n === "unknown") && (i.factor_match = n), n === "matched" && typeof r == "number" && Number.isInteger(r) && r >= 0 && r < 4294967295 && (i.copy_index = r), t || i.factor_match ? i : void 0;
}
function fh(e) {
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
    const s = fh(t);
    super(s ?? n ?? t), this.code = t, this.retryable = r, s && (this.diagnostics = uh(i)), t === "passkey_rotate_expired" && typeof o?.madePasskey == "boolean" && (this.madePasskey = o.madePasskey);
  }
  toPayload() {
    const t = fh(this.code), n = t ? uh(this.diagnostics) : void 0;
    return {
      code: this.code,
      message: t ?? this.message,
      retryable: this.retryable,
      ...n ? { diagnostics: n } : {},
      ...this.code === "passkey_rotate_expired" && typeof this.madePasskey == "boolean" ? { madePasskey: this.madePasskey } : {}
    };
  }
}
function ph(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Kx(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === Fr && t.version === jr && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const Hx = /^[A-Za-z0-9_-]{16,128}$/;
function Nd(e) {
  return typeof e == "object" && e !== null;
}
function Ux(e) {
  return Nd(e) ? e.channel === Fr && e.version === jr && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class Lx {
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
        channel: Fr,
        version: jr,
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
      channel: Fr,
      version: jr,
      build: ye,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !ph(t.origin)) return;
    if (Ux(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Kx(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !Hx.test(n.authorizationWindow))) {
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
        channel: Fr,
        version: jr,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof y ? c.toPayload() : { code: "internal_error", retryable: !1 };
      this.reply(t.source, { channel: Fr, version: jr, id: n.id, ok: !1, error: d }), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !Nd(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !ph(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: Fr, version: jr, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function bf() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function kg(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return ye.buildHash !== "dev" && (i.pathname = `/v/${ye.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function mi(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === ye.buildHash && t.sandboxVersion === ye.sandboxVersion;
}
async function zx() {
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
class vn extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class In extends vn {
}
class xc extends vn {
}
class Ua extends vn {
}
class Nx extends vn {
}
class Mx extends vn {
}
class Dx extends vn {
}
class Fx extends vn {
}
class jx extends vn {
}
class Vx extends vn {
}
class Wx extends vn {
}
class vf extends vn {
}
const qx = {}, xg = Gx(globalThis, qx);
function Gx(e, t) {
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
async function Zx() {
  if (xg !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ax);
    return e.subtle;
  } catch (e) {
    throw new vf(e);
  }
}
class kf {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await Zx());
  }
}
const Sr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, hh = {
  DhkemX25519HkdfSha256: 32
}, Sg = {
  HkdfSha256: 1
}, xf = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, Fc = 8192, Yx = 268435456, yh = 32, _t = /* @__PURE__ */ new Uint8Array(0), Pn = 0n, Xi = 1n, La = 2n, Xx = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), wh = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function Sc(e) {
  return new Uint8Array(Be(e));
}
function Be(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class Jx extends kf {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Sg.HkdfSha256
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
    return r.set(wh, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(wh, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Be(t);
    if (r.byteLength !== this.hashSize)
      throw new In("The salt length must be the same as the hashSize");
    const i = Be(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Be(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = _t;
    const d = Sc(n), l = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const u = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      l[0] = f, u.set(c, 0), u.set(d, c.length), u.set(l, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, u.slice(0, c.length + d.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Be(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Be(t),
      info: Be(r)
    }, s, i * 8);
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
class _g extends Jx {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Sg.HkdfSha256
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
const ls = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function Is(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function za(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function gh(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function Qx() {
  if (typeof xg < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ax);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function e1(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const t1 = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), n1 = /* @__PURE__ */ new Uint8Array([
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
function r1(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class i1 {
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
    const i = new Uint8Array(Xx);
    i.set(Is(this.id, 2), 3), this._kdf.init(i);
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
    if (n.byteLength > Fc)
      throw new In("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : ls(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = ls(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), l = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = za(d, l);
      }
      let s;
      if (t.senderKey === void 0)
        s = za(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = ls(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = r1(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new Nx(o);
    }
  }
  async decap(t) {
    const n = Be(t.enc), r = await this._prim.deserializePublicKey(n), i = ls(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = ls(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), l = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = za(d, l);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = za(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new Mx(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(t1, t), i = this._kdf.buildLabeledInfo(n1, n, this.secretSize);
    return await this._kdf.extractAndExpand(_t, r, i, this.secretSize);
  }
}
const Na = ["deriveBits"], o1 = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), s1 = /* @__PURE__ */ new Uint8Array([115, 107]);
class Ji {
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
class a1 {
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
      return Promise.reject(new xc(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Be(t), !0);
    } catch (n) {
      throw new Ua(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new xc(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Be(t), !1);
    } catch (n) {
      throw new Ua(n);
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
      throw new Ua(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new Ji(this._algName, t, "private", Na);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new vf(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Be(t), r = await this._hkdf.labeledExtract(_t.buffer, o1, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, s1, _t, this._nSk), o = new Ji(this._algName, new Uint8Array(i), "private", Na);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Wx(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new Ji(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new Ua(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new xc(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new Ji(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : Na));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new Ji(this._algName, gh(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new Ji(this._algName, gh(t.d), "private", Na)));
    });
  }
}
const c1 = ["encrypt", "decrypt"];
function d1(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ds(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function fr(e, t, n = "") {
  const r = d1(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function jc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function l1(e, t) {
  fr(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function u1(e) {
  if (typeof e == "bigint") {
    if (!_c(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Ds(e);
  return e;
}
function Vc(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const f1 = /* @__PURE__ */ new Uint32Array([287454020]), p1 = /* @__PURE__ */ new Uint8Array(f1.buffer);
p1[0];
function bl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function Sn(e, t) {
  return e << 32 - t | e >>> t;
}
const Ag = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", h1 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), y1 = [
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
function w1(e) {
  if (fr(e), Ag)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += h1[e[n]];
  return t;
}
const Jn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function hu(e) {
  if (e >= Jn._0 && e <= Jn._9)
    return e - Jn._0;
  if (e >= Jn.A && e <= Jn.F)
    return e - (Jn.A - 10);
  if (e >= Jn.a && e <= Jn.f)
    return e - (Jn.a - 10);
}
function g1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Ag)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = hu(e.charCodeAt(o)), a = hu(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function m1(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = Pn;
  for (let n = 0; n < e.length; n++) {
    const r = hu(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | y1[r];
  }
  return t;
}
function b1(e) {
  Ds(e, "numberToBigint");
  let t = e, n = Pn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function mh(e) {
  return m1(w1(yu(fr(e)).reverse()));
}
function v1(e, t) {
  Ds(t), e = u1(e);
  const n = g1(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function k1(e, t) {
  return v1(e, t).reverse();
}
function yu(e) {
  return Uint8Array.from(e);
}
function _c(e) {
  return typeof e == "bigint" && Pn <= e;
}
function x1(e, t, n) {
  return _c(e) && _c(t) && _c(n) && t <= e && e < n;
}
function bh(e, t, n, r) {
  if (!x1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function S1(e, t = {}, n = {}) {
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
async function _1(e = 32) {
  const t = await Qx(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function A1(e) {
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
function E1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Ds(e.outputLen), Ds(e.blockLen);
}
function I1(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
let Eg = class {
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
    }), E1(t), fr(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Vc(i);
  }
  update(t) {
    return jc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    jc(this), fr(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Ig = (e, t, n) => new Eg(e, t).update(n).digest();
Ig.create = (e, t) => new Eg(e, t);
function P1(e, t, n) {
  return e & t ^ ~e & n;
}
function T1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let C1 = class {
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
    }), this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = bl(this.buffer);
  }
  update(t) {
    jc(this), fr(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = bl(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    jc(this), l1(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Vc(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, b1(this.length * 8), o), this.process(r, 0);
    const a = bl(t), c = this.outputLen;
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
const _r = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), O1 = /* @__PURE__ */ Uint32Array.from([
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
let R1 = class extends C1 {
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
      Ar[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Ar[u - 15], p = Ar[u - 2], h = Sn(f, 7) ^ Sn(f, 18) ^ f >>> 3, w = Sn(p, 17) ^ Sn(p, 19) ^ p >>> 10;
      Ar[u] = w + Ar[u - 7] + h + Ar[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = Sn(a, 6) ^ Sn(a, 11) ^ Sn(a, 25), p = l + f + P1(a, c, d) + O1[u] + Ar[u] | 0, w = (Sn(r, 2) ^ Sn(r, 13) ^ Sn(r, 22)) + T1(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Vc(Ar);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Vc(this.buffer);
  }
}, B1 = class extends R1 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: _r[7] | 0
    });
  }
};
const $1 = /* @__PURE__ */ I1(
  () => new B1(),
  /* @__PURE__ */ A1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Pg(e, t) {
  const n = e % t;
  return n >= Pn ? n : t + n;
}
function nn(e, t, n) {
  let r = e;
  for (; t-- > Pn; )
    r *= r, r %= n;
  return r;
}
function K1(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function H1(e) {
  return S1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function U1(e) {
  const t = H1(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || _1, d = a ? 255n : 448n, l = a ? 32 : 56, u = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? La ** 254n : La ** 447n, h = a ? 8n * La ** 251n - Xi : 4n * La ** 445n - Xi, w = p + h + Xi, g = (_) => Pg(_, n), m = v(u);
  function v(_) {
    return k1(g(_), l);
  }
  function x(_) {
    const S = yu(fr(_, l, "uCoordinate"));
    return a && (S[31] &= 127), g(mh(S));
  }
  function b(_) {
    return mh(i(yu(fr(_, l, "scalar"))));
  }
  function A(_, S) {
    const C = N(x(S), b(_));
    if (C === Pn)
      throw new Error("invalid private or public key received");
    return v(C);
  }
  function B(_) {
    return A(_, m);
  }
  const H = B, L = A;
  function $(_, S, C) {
    const R = g(_ * (S - C));
    return S = g(S - R), C = g(C + R), { x_2: S, x_3: C };
  }
  function N(_, S) {
    bh("u", _, Pn, n), bh("scalar", S, p, w);
    const C = S, R = _;
    let k = Xi, E = Pn, T = _, O = Xi, K = Pn;
    for (let U = d - 1n; U >= Pn; U--) {
      const D = C >> U & Xi;
      K ^= D, { x_2: k, x_3: T } = $(K, k, T), { x_2: E, x_3: O } = $(K, E, O), K = D;
      const W = k + E, X = g(W * W), V = k - E, q = g(V * V), G = X - q, ue = T + O, ae = T - O, Me = g(ae * W), Ve = g(ue * V), Ct = Me + Ve, Gn = Me - Ve;
      T = g(Ct * Ct), O = g(R * g(Gn * Gn)), k = g(X * q), E = g(G * (X + g(f * G)));
    }
    ({ x_2: k, x_3: T } = $(K, k, T)), { x_2: E, x_3: O } = $(K, E, O);
    const z = o(E);
    return g(k * z);
  }
  const F = {
    secretKey: l,
    publicKey: l,
    seed: l
  }, I = async (_) => (_ === void 0 && (_ = await c(l)), fr(_, F.seed, "seed"), _), P = { randomSecretKey: I };
  return Object.freeze({
    keygen: K1(I, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: A,
    scalarMultBase: B,
    utils: P,
    GuBytes: m.slice(),
    lengths: F
  });
}
class L1 extends kf {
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
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, c1);
  }
}
class z1 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: xf.Aes128Gcm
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
    return new L1(t);
  }
}
class N1 extends z1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: xf.Aes256Gcm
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
function vh() {
  return new Promise((e, t) => {
    t(new vf("Not supported"));
  });
}
const M1 = new Uint8Array([115, 101, 99]);
class Sf {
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
    return await vh();
  }
  async open(t, n) {
    return await vh();
  }
  async export(t, n) {
    const r = Be(t);
    if (r.byteLength > Fc)
      throw new In("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, M1, new Uint8Array(r), n);
    } catch (i) {
      throw new Dx(i);
    }
  }
}
class D1 extends Sf {
}
class F1 extends Sf {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Tg extends Sf {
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
    const n = Is(t.seq, t.baseNonce.byteLength);
    return e1(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Vx("Message limit reached");
    t.seq += 1;
  }
}
var j1 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, V1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, Ac;
class Cg {
  constructor() {
    Ac.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = j1(this, Ac, "f");
    return V1(this, Ac, n, "f"), await r, t;
  }
}
Ac = /* @__PURE__ */ new WeakMap();
var kh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, W1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, bs;
class q1 extends Tg {
  constructor() {
    super(...arguments), bs.set(this, void 0);
  }
  async open(t, n = _t.buffer) {
    W1(this, bs, kh(this, bs, "f") ?? new Cg(), "f");
    const r = await kh(this, bs, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Be(t), Be(n));
    } catch (o) {
      throw new jx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
bs = /* @__PURE__ */ new WeakMap();
var xh = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, G1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, vs;
class Z1 extends Tg {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), vs.set(this, void 0), this.enc = i;
  }
  async seal(t, n = _t.buffer) {
    G1(this, vs, xh(this, vs, "f") ?? new Cg(), "f");
    const r = await xh(this, vs, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Be(t), Be(n));
    } catch (o) {
      throw new Fx(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
vs = /* @__PURE__ */ new WeakMap();
const Y1 = new Uint8Array([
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
]), X1 = new Uint8Array([101, 120, 112]), J1 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), Q1 = new Uint8Array([107, 101, 121]), e2 = new Uint8Array([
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
]), t2 = new Uint8Array([115, 101, 99, 114, 101, 116]), n2 = new Uint8Array([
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
class r2 extends kf {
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
      throw new In("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new In("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new In("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(n2), this._suiteId.set(Is(this._kem.id, 2), 4), this._suiteId.set(Is(this._kdf.id, 2), 6), this._suiteId.set(Is(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? Sr.AuthPsk : Sr.Psk : r = t.senderKey !== void 0 ? Sr.Auth : Sr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? Sr.AuthPsk : Sr.Psk : r = t.senderPublicKey !== void 0 ? Sr.Auth : Sr.Base, await this._keyScheduleR(r, n, t);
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
    const i = r.psk === void 0 ? _t : Sc(r.psk.id), o = await this._kdf.labeledExtract(_t, e2, i), s = r.info === void 0 ? _t : Sc(r.info), a = await this._kdf.labeledExtract(_t, J1, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? _t : Sc(r.psk.key), l = this._kdf.buildLabeledIkm(t2, d), u = this._kdf.buildLabeledInfo(X1, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, l, u, this._kdf.hashSize);
    if (this._aead.id === xf.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(Q1, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, l, p, this._aead.keySize), w = this._kdf.buildLabeledInfo(Y1, c, this._aead.nonceSize), g = await this._kdf.extractAndExpand(n, l, w, this._aead.nonceSize);
    return {
      aead: this._aead,
      exporterSecret: f,
      key: h,
      baseNonce: new Uint8Array(g),
      seq: 0
    };
  }
  async _keyScheduleS(t, n, r, i) {
    const o = await this._keySchedule(t, n, i);
    return o.key === void 0 ? new F1(this._api, this._kdf, o.exporterSecret, r) : new Z1(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new D1(this._api, this._kdf, i.exporterSecret) : new q1(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > Yx)
      throw new In("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < yh)
        throw new In(`PSK must have at least ${yh} bytes`);
      if (t.psk.key.byteLength > Fc)
        throw new In("Too long psk.key");
      if (t.psk.id.byteLength > Fc)
        throw new In("Too long psk.id");
    }
  }
}
class i2 extends r2 {
}
let o2 = class extends _g {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const s2 = 1n, Sh = 2n, a2 = 3n, c2 = 5n, Og = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function d2(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Og, a = e * e % o * e % o, c = nn(a, Sh, o) * a % o, d = nn(c, s2, o) * e % o, l = nn(d, c2, o) * d % o, u = nn(l, t, o) * l % o, f = nn(u, n, o) * u % o, p = nn(f, r, o) * f % o, h = nn(p, i, o) * p % o, w = nn(h, i, o) * p % o, g = nn(w, t, o) * l % o;
  return { pow_p_5_8: nn(g, Sh, o) * e % o, b2: a };
}
function l2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const u2 = /* @__PURE__ */ (() => {
  const e = Og;
  return U1({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = d2(t);
      return Pg(nn(n, a2, e) * r, e);
    },
    adjustScalarBytes: l2
  });
})();
class f2 extends _g {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Be(t), i = Be(n);
    if (r.byteLength !== this.hashSize)
      return Ig($1, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class p2 extends a1 {
  constructor(t) {
    super("X25519", 32, u2, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new xc(r));
    }
  }
}
class h2 extends i1 {
  constructor() {
    const t = new f2();
    super(hh.DhkemX25519HkdfSha256, new p2(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: hh.DhkemX25519HkdfSha256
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
function y2(e, t, n) {
  return e & t ^ ~e & n;
}
function w2(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let _f = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ml(this.buffer);
  }
  update(t) {
    To(this), Nn(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = ml(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    To(this), df(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Mn(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = ml(t), c = this.outputLen;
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
const Er = /* @__PURE__ */ Uint32Array.from([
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
]), Ma = /* @__PURE__ */ BigInt(2 ** 32 - 1), _h = /* @__PURE__ */ BigInt(32);
function g2(e, t = !1) {
  return t ? { h: Number(e & Ma), l: Number(e >> _h & Ma) } : { h: Number(e >> _h & Ma) | 0, l: Number(e & Ma) | 0 };
}
function Rg(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = g2(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Ah = (e, t, n) => e >>> n, Eh = (e, t, n) => e << 32 - n | t >>> n, Qi = (e, t, n) => e >>> n | t << 32 - n, eo = (e, t, n) => e << 32 - n | t >>> n, Da = (e, t, n) => e << 64 - n | t >>> n - 32, Fa = (e, t, n) => e >>> n - 32 | t << 64 - n, m2 = (e, t, n) => e << n | t >>> 32 - n, b2 = (e, t, n) => t << n | e >>> 32 - n, v2 = (e, t, n) => t << n - 32 | e >>> 64 - n, k2 = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Qn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const x2 = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), S2 = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, _2 = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), A2 = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, E2 = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), I2 = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, P2 = /* @__PURE__ */ Uint32Array.from([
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
]), Ir = /* @__PURE__ */ new Uint32Array(64);
class T2 extends _f {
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
      Ir[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Ir[u - 15], p = Ir[u - 2], h = xn(f, 7) ^ xn(f, 18) ^ f >>> 3, w = xn(p, 17) ^ xn(p, 19) ^ p >>> 10;
      Ir[u] = w + Ir[u - 7] + h + Ir[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = xn(a, 6) ^ xn(a, 11) ^ xn(a, 25), p = l + f + y2(a, c, d) + P2[u] + Ir[u] | 0, w = (xn(r, 2) ^ xn(r, 13) ^ xn(r, 22)) + w2(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Mn(Ir);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), Mn(this.buffer);
  }
}
class C2 extends T2 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = Er[0] | 0;
  B = Er[1] | 0;
  C = Er[2] | 0;
  D = Er[3] | 0;
  E = Er[4] | 0;
  F = Er[5] | 0;
  G = Er[6] | 0;
  H = Er[7] | 0;
  constructor() {
    super(32);
  }
}
const Bg = Rg([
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
].map((e) => BigInt(e))), O2 = Bg[0], R2 = Bg[1], Pr = /* @__PURE__ */ new Uint32Array(80), Tr = /* @__PURE__ */ new Uint32Array(80);
class B2 extends _f {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: w, Hl: g } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, g];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, g) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = w | 0, this.Hl = g | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Pr[x] = t.getUint32(n), Tr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Pr[x - 15] | 0, A = Tr[x - 15] | 0, B = Qi(b, A, 1) ^ Qi(b, A, 8) ^ Ah(b, A, 7), H = eo(b, A, 1) ^ eo(b, A, 8) ^ Eh(b, A, 7), L = Pr[x - 2] | 0, $ = Tr[x - 2] | 0, N = Qi(L, $, 19) ^ Da(L, $, 61) ^ Ah(L, $, 6), F = eo(L, $, 19) ^ Fa(L, $, 61) ^ Eh(L, $, 6), I = _2(H, F, Tr[x - 7], Tr[x - 16]), P = A2(I, B, N, Pr[x - 7], Pr[x - 16]);
      Pr[x] = P | 0, Tr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: g, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = Qi(u, f, 14) ^ Qi(u, f, 18) ^ Da(u, f, 41), A = eo(u, f, 14) ^ eo(u, f, 18) ^ Fa(u, f, 41), B = u & p ^ ~u & w, H = f & h ^ ~f & g, L = E2(v, A, H, R2[x], Tr[x]), $ = I2(L, m, b, B, O2[x], Pr[x]), N = L | 0, F = Qi(r, i, 28) ^ Da(r, i, 34) ^ Da(r, i, 39), I = eo(r, i, 28) ^ Fa(r, i, 34) ^ Fa(r, i, 39), P = r & o ^ r & a ^ o & a, _ = i & s ^ i & c ^ s & c;
      m = w | 0, v = g | 0, w = p | 0, g = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = Qn(d | 0, l | 0, $ | 0, N | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const S = x2(N, I, _);
      r = S2(S, $, F, P), i = S | 0;
    }
    ({ h: r, l: i } = Qn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Qn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Qn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = Qn(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = Qn(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = Qn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: g } = Qn(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: m, l: v } = Qn(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, g, m, v);
  }
  roundClean() {
    Mn(Pr, Tr);
  }
  destroy() {
    this.destroyed = !0, Mn(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class $2 extends B2 {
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
const se = /* @__PURE__ */ zd(
  () => new C2(),
  /* @__PURE__ */ wg(1)
), wu = /* @__PURE__ */ zd(
  () => new $2(),
  /* @__PURE__ */ wg(3)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const kt = /* @__PURE__ */ BigInt(0), Je = /* @__PURE__ */ BigInt(1), bi = /* @__PURE__ */ BigInt(2), $g = /* @__PURE__ */ BigInt(3), Kg = /* @__PURE__ */ BigInt(4), Hg = /* @__PURE__ */ BigInt(5), K2 = /* @__PURE__ */ BigInt(7), Ug = /* @__PURE__ */ BigInt(8), H2 = /* @__PURE__ */ BigInt(9), Lg = /* @__PURE__ */ BigInt(16);
function tt(e, t) {
  if (t <= kt)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= kt ? n : t + n;
}
function qe(e, t, n) {
  if (t < kt)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > kt; )
    r *= r, r %= n;
  return r;
}
function Ih(e, t) {
  if (e === kt)
    throw new Error("invert: expected non-zero number");
  if (t <= kt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = tt(e, t), r = t, i = kt, o = Je;
  for (; n !== kt; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Je)
    throw new Error("invert: does not exist");
  return tt(i, t);
}
function Af(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function zg(e, t) {
  const n = e, r = (n.ORDER + Je) / Kg, i = n.pow(t, r);
  return Af(n, i, t), i;
}
function U2(e, t) {
  const n = e, r = (n.ORDER - Hg) / Ug, i = n.mul(t, bi), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, bi), o), c = n.mul(s, n.sub(a, n.ONE));
  return Af(n, c, t), c;
}
function L2(e) {
  const t = Md(e), n = Ng(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + K2) / Lg;
  return ((a, c) => {
    const d = a;
    let l = d.pow(c, s), u = d.mul(l, r);
    const f = d.mul(l, i), p = d.mul(l, o), h = d.eql(d.sqr(u), c), w = d.eql(d.sqr(f), c);
    l = d.cmov(l, u, h), u = d.cmov(p, f, w);
    const g = d.eql(d.sqr(u), c), m = d.cmov(l, u, g);
    return Af(d, m, c), m;
  });
}
function Ng(e) {
  if (e < $g)
    throw new Error("sqrt is not defined for small field");
  let t = e - Je, n = 0;
  for (; t % bi === kt; )
    t /= bi, n++;
  let r = bi;
  const i = Md(e);
  for (; Ph(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return zg;
  let o = i.pow(r, t);
  const s = (t + Je) / bi;
  return function(c, d) {
    const l = c;
    if (l.is0(d))
      return d;
    if (Ph(l, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, f = l.mul(l.ONE, o), p = l.pow(d, t), h = l.pow(d, s);
    for (; !l.eql(p, l.ONE); ) {
      if (l.is0(p))
        return l.ZERO;
      let w = 1, g = l.sqr(p);
      for (; !l.eql(g, l.ONE); )
        if (w++, g = l.sqr(g), w === u)
          throw new Error("Cannot find square root");
      const m = Je << BigInt(u - w - 1), v = l.pow(f, m);
      u = w, f = l.sqr(v), p = l.mul(p, f), h = l.mul(h, v);
    }
    return h;
  };
}
function z2(e) {
  return e % Kg === $g ? zg : e % Ug === Hg ? U2 : e % Lg === H2 ? L2(e) : Ng(e);
}
const pi = (e, t) => (tt(e, t) & Je) === Je, N2 = [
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
function M2(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = N2.reduce((r, i) => (r[i] = "function", r), t);
  if (Xo(e, n), Mc(e.BYTES, "BYTES"), Mc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= Je)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function D2(e, t, n) {
  const r = e;
  if (n < kt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === kt)
    return r.ONE;
  if (n === Je)
    return t;
  let i = r.ONE, o = t;
  for (; n > kt; )
    n & Je && (i = r.mul(i, o)), o = r.sqr(o), n >>= Je;
  return i;
}
function Mg(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Ph(e, t) {
  const n = e, r = (n.ORDER - Je) / bi, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function F2(e, t) {
  if (t !== void 0 && gg(t), e <= kt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = gf(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Th = /* @__PURE__ */ new WeakMap();
class Dg {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = kt;
  ONE = Je;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= Je)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = F2(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return tt(t, this.ORDER);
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
    return (t & Je) === Je;
  }
  neg(t) {
    return tt(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return tt(t * t, this.ORDER);
  }
  add(t, n) {
    return tt(t + n, this.ORDER);
  }
  sub(t, n) {
    return tt(t - n, this.ORDER);
  }
  mul(t, n) {
    return tt(t * n, this.ORDER);
  }
  pow(t, n) {
    return D2(this, t, n);
  }
  div(t, n) {
    return tt(t * Ih(n, this.ORDER), this.ORDER);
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
    return Ih(t, this.ORDER);
  }
  sqrt(t) {
    let n = Th.get(this);
    return n || Th.set(this, n = z2(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? bg(t, this.BYTES) : wf(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    ke(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: s, _mod: a } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? Co(t) : ma(t);
    if (a && (c = tt(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return Mg(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return ri(r, "condition"), r ? n : t;
  }
}
Object.freeze(Dg.prototype);
function Md(e, t = {}) {
  return new Dg(e, t);
}
function Fg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= Je)
    throw new Error("field order must be greater than 1");
  const t = gf(e - Je);
  return Math.ceil(t / 8);
}
function jg(e) {
  const t = Fg(e);
  return t + Math.ceil(t / 2);
}
function Vg(e, t, n = !1) {
  ke(e);
  const r = e.length, i = Fg(t), o = Math.max(jg(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Co(e) : ma(e), a = tt(s, t - Je) + Je;
  return n ? bg(a, i) : wf(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Oo = /* @__PURE__ */ BigInt(0), vi = /* @__PURE__ */ BigInt(1);
function Wc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function Ps(e, t) {
  const n = Mg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Wg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function vl(e, t) {
  Wg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = mf(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Ch(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += vi);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
const kl = /* @__PURE__ */ new WeakMap(), qg = /* @__PURE__ */ new WeakMap();
function xl(e) {
  return qg.get(e) || 1;
}
function Oh(e) {
  if (e !== Oo)
    throw new Error("invalid wNAF");
}
let Gg = class {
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
    for (; n > Oo; )
      n & vi && (r = r.add(i)), i = i.double(), n >>= vi;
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
    const { windows: r, windowSize: i } = vl(n, this.bits), o = [];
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
    const s = vl(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Ch(r, a, s);
      r = c, l ? o = o.add(Wc(f, n[p])) : i = i.add(Wc(u, n[d]));
    }
    return Oh(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = vl(t, this.bits);
    for (let s = 0; s < o.windows && r !== Oo; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = Ch(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Oh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = kl.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), kl.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = xl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = xl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Wg(n, this.bits), qg.set(t, n), kl.delete(t);
  }
  hasCache(t) {
    return xl(t) !== 1;
  }
};
function j2(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > Oo || r > Oo; )
    n & vi && (o = o.add(i)), r & vi && (s = s.add(i)), i = i.double(), n >>= vi, r >>= vi;
  return { p1: o, p2: s };
}
function Rh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return M2(t), t;
  } else
    return Md(e, { isLE: n });
}
function Zg(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Oo))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Rh(t.p, n.Fp, r), o = Rh(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Ef(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Cr = /* @__PURE__ */ BigInt(0), lt = /* @__PURE__ */ BigInt(1), Sl = /* @__PURE__ */ BigInt(2), V2 = /* @__PURE__ */ BigInt(8);
function W2(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function q2(e, t = {}) {
  const n = t, r = Zg("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  Xo(n, {}, { uvRatio: "function" });
  const c = Sl << BigInt(o.BYTES * 8) - lt, d = (w) => i.create(w), l = n.uvRatio === void 0 ? (w, g) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(w, g)) };
    } catch {
      return { isValid: !1, value: Cr };
    }
  } : n.uvRatio;
  if (!W2(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function u(w, g, m = !1) {
    const v = m ? lt : Cr;
    return Dc("coordinate " + w, g, v, c), g;
  }
  function f(w) {
    if (!(w instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, lt, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(Cr, lt, lt, Cr);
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
      return s;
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
      return u("x", m), u("y", v), new p(m, v, lt, d(m * v));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(g, m = !1) {
      const v = i.BYTES, { a: x, d: b } = s;
      g = pu(ke(g, v, "point")), ri(m, "zip215");
      const A = pu(g), B = g[v - 1];
      A[v - 1] = B & -129;
      const H = Co(A), L = m ? c : i.ORDER;
      Dc("point.y", H, Cr, L);
      const $ = d(H * H), N = d($ - lt), F = d(b * $ - x);
      let { isValid: I, value: P } = l(N, F);
      if (!I)
        throw new Error("bad point: invalid y coordinate");
      const _ = (P & lt) === lt, S = (B & 128) !== 0;
      if (!m && P === Cr && S)
        throw new Error("bad point: x=0 and x_0=1");
      return S !== _ && (P = d(-P)), p.fromAffine({ x: P, y: H });
    }
    static fromHex(g, m = !1) {
      return p.fromBytes(Ge(g), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(g = 8, m = !0) {
      return h.createCache(this, g), m || this.multiply(Sl), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const g = this, { a: m, d: v } = s;
      if (g.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: b, Z: A, T: B } = g, H = d(x * x), L = d(b * b), $ = d(A * A), N = d($ * $), F = d(H * m), I = d($ * d(F + L)), P = d(N + d(v * d(H * L)));
      if (I !== P)
        throw new Error("bad point: equation left != right (1)");
      const _ = d(x * b), S = d(A * B);
      if (_ !== S)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(g) {
      f(g);
      const { X: m, Y: v, Z: x } = this, { X: b, Y: A, Z: B } = g, H = d(m * B), L = d(b * x), $ = d(v * B), N = d(A * x);
      return H === L && $ === N;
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
      const { a: g } = s, { X: m, Y: v, Z: x } = this, b = d(m * m), A = d(v * v), B = d(Sl * d(x * x)), H = d(g * b), L = m + v, $ = d(d(L * L) - b - A), N = H + A, F = N - B, I = H - A, P = d($ * F), _ = d(N * I), S = d($ * I), C = d(F * N);
      return new p(P, _, C, S);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(g) {
      f(g);
      const { a: m, d: v } = s, { X: x, Y: b, Z: A, T: B } = this, { X: H, Y: L, Z: $, T: N } = g, F = d(x * H), I = d(b * L), P = d(B * v * N), _ = d(A * $), S = d((x + b) * (H + L) - F - I), C = _ - P, R = _ + P, k = d(I - m * F), E = d(S * C), T = d(R * k), O = d(S * k), K = d(C * R);
      return new p(E, T, K, O);
    }
    subtract(g) {
      return f(g), this.add(g.negate());
    }
    // Constant-time multiplication.
    multiply(g) {
      if (!o.isValidNot0(g))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: v } = h.cached(this, g, (x) => Ps(p, x));
      return Ps(p, [m, v])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(g) {
      if (!o.isValid(g))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return g === Cr ? p.ZERO : this.is0() || g === lt ? this : h.unsafe(this, g, (m) => Ps(p, m));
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
    toAffine(g) {
      const m = this;
      let v = g;
      const { X: x, Y: b, Z: A } = m, B = m.is0();
      v == null && (v = B ? V2 : i.inv(A));
      const H = d(x * v), L = d(b * v), $ = i.mul(A, v);
      if (B)
        return { x: Cr, y: lt };
      if ($ !== lt)
        throw new Error("invZ was invalid");
      return { x: H, y: L };
    }
    clearCofactor() {
      return a === lt ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: g, y: m } = this.toAffine(), v = i.toBytes(m);
      return v[v.length - 1] |= g & lt ? 128 : 0, v;
    }
    toHex() {
      return Z(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new Gg(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class G2 {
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
    lh();
  }
  static fromHex(t) {
    lh();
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
    return Z(this.toBytes());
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
function Z2(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  Xo(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, l = 2 * a.BYTES;
  if (d !== void 0 && (Mc(d, "hash.outputLen"), d !== l))
    throw new Error(`hash.outputLen must be ${l}, got ${d}`);
  const u = i.randomBytes === void 0 ? hf : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (I) => I : i.adjustScalarBytes, p = i.domain === void 0 ? (I, P, _) => {
    if (ri(_, "phflag"), P.length || _)
      throw new Error("Contexts/pre-hash are not supported");
    return I;
  } : i.domain;
  function h(I) {
    return c.create(Co(I));
  }
  function w(I) {
    const P = H.secretKey;
    ke(I, H.secretKey, "secretKey");
    const _ = ke(r(I), 2 * P, "hashedSecretKey"), S = f(_.slice(0, P)), C = _.slice(P, 2 * P), R = h(S);
    return { head: S, prefix: C, scalar: R };
  }
  function g(I) {
    const { head: P, prefix: _, scalar: S } = w(I), C = s.multiply(S), R = C.toBytes();
    return { head: P, prefix: _, scalar: S, point: C, pointBytes: R };
  }
  function m(I) {
    return g(I).pointBytes;
  }
  function v(I = Uint8Array.of(), ...P) {
    const _ = Vt(...P);
    return h(r(p(_, ke(I, void 0, "context"), !!o)));
  }
  function x(I, P, _ = {}) {
    I = ke(I, void 0, "message"), o && (I = o(I));
    const { prefix: S, scalar: C, pointBytes: R } = g(P), k = v(_.context, S, I), E = s.multiply(k).toBytes(), T = v(_.context, E, R, I), O = c.create(k + T * C);
    if (!c.isValid(O))
      throw new Error("sign failed: invalid s");
    const K = Vt(E, c.toBytes(O));
    return ke(K, H.signature, "result");
  }
  const b = {
    zip215: i.zip215
  };
  function A(I, P, _, S = b) {
    const { context: C } = S, R = S.zip215 === void 0 ? !!b.zip215 : S.zip215, k = H.signature;
    I = ke(I, k, "signature"), P = ke(P, void 0, "message"), _ = ke(_, H.publicKey, "publicKey"), R !== void 0 && ri(R, "zip215"), o && (P = o(P));
    const E = k / 2, T = I.subarray(0, E), O = Co(I.subarray(E, k));
    let K, z, U;
    try {
      K = e.fromBytes(_, R), z = e.fromBytes(T, R), U = s.multiplyUnsafe(O);
    } catch {
      return !1;
    }
    if (!R && K.isSmallOrder())
      return !1;
    const D = v(C, T, _, P);
    return z.add(K.multiplyUnsafe(D)).subtract(U).clearCofactor().is0();
  }
  const B = a.BYTES, H = {
    secretKey: B,
    publicKey: B,
    signature: 2 * B,
    seed: B
  };
  function L(I) {
    return I = I === void 0 ? u(H.seed) : I, ke(I, H.seed, "seed");
  }
  function $(I) {
    return pf(I) && I.length === H.secretKey;
  }
  function N(I, P) {
    try {
      return !!e.fromBytes(I, P === void 0 ? b.zip215 : P);
    } catch {
      return !1;
    }
  }
  const F = {
    getExtendedPublicKey: g,
    randomSecretKey: L,
    isValidSecretKey: $,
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
      const { y: P } = e.fromBytes(I), _ = H.publicKey, S = _ === 32;
      if (!S && _ !== 57)
        throw new Error("only defined for 25519 and 448");
      const C = S ? a.div(lt + P, lt - P) : a.div(P - lt, P + lt);
      return a.toBytes(C);
    },
    toMontgomerySecret(I) {
      const P = H.secretKey;
      ke(I, P);
      const _ = r(I.subarray(0, P));
      return f(_).subarray(0, P);
    }
  };
  return Object.freeze(H), Object.freeze(F), Object.freeze({
    keygen: Ef(L, m),
    getPublicKey: m,
    sign: x,
    verify: A,
    utils: F,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Y2 = /* @__PURE__ */ BigInt(0), Ts = /* @__PURE__ */ BigInt(1), Bh = /* @__PURE__ */ BigInt(2), X2 = /* @__PURE__ */ BigInt(5), J2 = /* @__PURE__ */ BigInt(8), Fs = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), Yg = {
  p: Fs,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: J2,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function Q2(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Fs, a = e * e % o * e % o, c = qe(a, Bh, o) * a % o, d = qe(c, Ts, o) * e % o, l = qe(d, X2, o) * d % o, u = qe(l, t, o) * l % o, f = qe(u, n, o) * u % o, p = qe(f, r, o) * f % o, h = qe(p, i, o) * p % o, w = qe(h, i, o) * p % o, g = qe(w, t, o) * l % o;
  return { pow_p_5_8: qe(g, Bh, o) * e % o, b2: a };
}
function eS(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const gu = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function Xg(e, t) {
  const n = Fs, r = tt(t * t * t, n), i = tt(r * r * t, n), o = Q2(e * i).pow_p_5_8;
  let s = tt(e * r * o, n);
  const a = tt(t * s * s, n), c = s, d = tt(s * gu, n), l = a === e, u = a === tt(-e, n), f = a === tt(-e * gu, n);
  return l && (s = c), (u || f) && (s = d), pi(s, n) && (s = tt(-s, n)), { isValid: l || u, value: s };
}
const ki = /* @__PURE__ */ q2(Yg, { uvRatio: Xg }), hi = ki.Fp, tS = ki.Fn;
function nS(e) {
  return Z2(ki, wu, Object.assign({ adjustScalarBytes: eS, zip215: !0 }, e));
}
const It = /* @__PURE__ */ nS({}), $h = gu, rS = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), Kh = (e) => Xg(Ts, e), iS = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), oS = (e) => hi.create(Co(e) & iS);
class Lt extends G2 {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new Lt(ki.BASE);
  // prettier-ignore
  static ZERO = new Lt(ki.ZERO);
  // prettier-ignore
  static Fp = hi;
  // prettier-ignore
  static Fn = tS;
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
    return new Lt(ki.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof Lt))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new Lt(t);
  }
  static fromBytes(t) {
    Nn(t, 32);
    const { a: n, d: r } = Yg, i = Fs, o = (b) => hi.create(b), s = oS(t);
    if (!te(hi.toBytes(s), t) || pi(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(Ts + n * a), d = o(Ts - n * a), l = o(c * c), u = o(d * d), f = o(n * r * l - u), { isValid: p, value: h } = Kh(o(f * u)), w = o(h * d), g = o(h * w * f);
    let m = o((s + s) * w);
    pi(m, i) && (m = o(-m));
    const v = o(c * g), x = o(m * v);
    if (!p || pi(x, i) || v === Y2)
      throw new Error("invalid ristretto255 encoding 2");
    return new Lt(new ki(m, v, Ts, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return Lt.fromBytes(uf(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Fs, s = (g) => hi.create(g), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: l } = Kh(s(a * d)), u = s(l * a), f = s(l * c), p = s(u * f * i);
    let h;
    if (pi(i * p, o)) {
      let g = s(n * $h), m = s(t * $h);
      t = g, n = m, h = s(u * rS);
    } else
      h = f;
    pi(t * p, o) && (n = s(-n));
    let w = s((r - n) * h);
    return pi(w, o) && (w = s(-w)), hi.toBytes(w);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => hi.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(Lt.ZERO);
  }
}
Object.freeze(Lt.BASE);
Object.freeze(Lt.ZERO);
Object.freeze(Lt.prototype);
Object.freeze(Lt);
class Hh {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (hg(t), Nn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), Mn(i);
  }
  update(t) {
    return To(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    To(this), df(t, this), this.finished = !0;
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
const mu = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Hh(t, n).update(r).digest());
  return e.create = (t, n) => new Hh(t, n), e;
})();
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Uh = (e, t) => (e + (e >= 0 ? t : -t) / Jg) / t;
function sS(e, t, n) {
  Dc("scalar", e, Tn, n);
  const [[r, i], [o, s]] = t, a = Uh(s * e, n), c = Uh(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < Tn, f = l < Tn;
  u && (d = -d), f && (l = -l);
  const p = mf(Math.ceil(gf(n) / 2)) + Zr;
  if (d < Tn || d >= p || l < Tn || l >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function bu(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function _l(e, t) {
  Xo(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return ri(n.lowS, "lowS"), ri(n.prehash, "prehash"), n.format !== void 0 && bu(n.format), n;
}
let aS = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const sn = {
  // asn.1 DER encoding utils
  Err: aS,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = sn;
      if (Mc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = Ha(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? Ha(i.length / 2 | 128) : "";
      return Ha(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = sn;
      t = ke(t, void 0, "DER data");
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
      const { Err: t } = sn;
      if (yf(e), e < Tn)
        throw new t("integer: negative integers are not allowed");
      let n = Ha(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = sn;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return ma(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = sn, i = ke(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = sn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(sn._tlv);
Object.freeze(sn._int);
Object.freeze(sn);
const Tn = /* @__PURE__ */ BigInt(0), Zr = /* @__PURE__ */ BigInt(1), Jg = /* @__PURE__ */ BigInt(2), ja = /* @__PURE__ */ BigInt(3), cS = /* @__PURE__ */ BigInt(4);
function dS(e, t = {}) {
  const n = Zg("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Xo(t, {}, {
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
  const l = em(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(F, I, P) {
    if (d && I.is0())
      return Uint8Array.of(0);
    const { x: _, y: S } = I.toAffine(), C = r.toBytes(_);
    if (ri(P, "isCompressed"), P) {
      u();
      const R = !r.isOdd(S);
      return Vt(Qg(R), C);
    } else
      return Vt(Uint8Array.of(4), C, r.toBytes(S));
  }
  function p(F) {
    ke(F, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: P } = l, _ = F.length, S = F[0], C = F.subarray(1);
    if (d && _ === 1 && S === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (_ === I && (S === 2 || S === 3)) {
      const R = r.fromBytes(C);
      if (!r.isValid(R))
        throw new Error("bad point: is not on curve, wrong x");
      const k = g(R);
      let E;
      try {
        E = r.sqrt(k);
      } catch (K) {
        const z = K instanceof Error ? ": " + K.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      u();
      const T = r.isOdd(E);
      return (S & 1) === 1 !== T && (E = r.neg(E)), { x: R, y: E };
    } else if (_ === P && S === 4) {
      const R = r.BYTES, k = r.fromBytes(C.subarray(0, R)), E = r.fromBytes(C.subarray(R, R * 2));
      if (!m(k, E))
        throw new Error("bad point: is not on curve");
      return { x: k, y: E };
    } else
      throw new Error(`bad point: got length ${_}, expected compressed=${I} or uncompressed=${P}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, w = t.fromBytes === void 0 ? p : t.fromBytes;
  function g(F) {
    const I = r.sqr(F), P = r.mul(I, F);
    return r.add(r.add(P, r.mul(F, o.a)), o.b);
  }
  function m(F, I) {
    const P = r.sqr(I), _ = g(F);
    return r.eql(P, _);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const v = r.mul(r.pow(o.a, ja), cS), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(v, x)))
    throw new Error("bad curve params: a or b");
  function b(F, I, P = !1) {
    if (!r.isValid(I) || P && r.is0(I))
      throw new Error(`bad point coordinate ${F}`);
    return I;
  }
  function A(F) {
    if (!(F instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function B(F) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return sS(F, c.basises, i.ORDER);
  }
  function H(F, I, P, _, S) {
    return P = new L(r.mul(P.X, F), P.Y, P.Z), I = Wc(_, I), P = Wc(S, P), I.add(P);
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
    constructor(I, P, _) {
      this.X = b("x", I), this.Y = b("y", P, !0), this.Z = b("z", _), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: P, y: _ } = I || {};
      if (!I || !r.isValid(P) || !r.isValid(_))
        throw new Error("invalid affine point");
      if (I instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(P) && r.is0(_) ? L.ZERO : new L(P, _, r.ONE);
    }
    static fromBytes(I) {
      const P = L.fromAffine(w(ke(I, void 0, "point")));
      return P.assertValidity(), P;
    }
    static fromHex(I) {
      return L.fromBytes(Ge(I));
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
    precompute(I = 8, P = !0) {
      return N.createCache(this, I), P || this.multiply(ja), this;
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
      const { x: P, y: _ } = I.toAffine();
      if (!r.isValid(P) || !r.isValid(_))
        throw new Error("bad point: x or y not field elements");
      if (!m(P, _))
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
      A(I);
      const { X: P, Y: _, Z: S } = this, { X: C, Y: R, Z: k } = I, E = r.eql(r.mul(P, k), r.mul(C, S)), T = r.eql(r.mul(_, k), r.mul(R, S));
      return E && T;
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
      const { a: I, b: P } = o, _ = r.mul(P, ja), { X: S, Y: C, Z: R } = this;
      let k = r.ZERO, E = r.ZERO, T = r.ZERO, O = r.mul(S, S), K = r.mul(C, C), z = r.mul(R, R), U = r.mul(S, C);
      return U = r.add(U, U), T = r.mul(S, R), T = r.add(T, T), k = r.mul(I, T), E = r.mul(_, z), E = r.add(k, E), k = r.sub(K, E), E = r.add(K, E), E = r.mul(k, E), k = r.mul(U, k), T = r.mul(_, T), z = r.mul(I, z), U = r.sub(O, z), U = r.mul(I, U), U = r.add(U, T), T = r.add(O, O), O = r.add(T, O), O = r.add(O, z), O = r.mul(O, U), E = r.add(E, O), z = r.mul(C, R), z = r.add(z, z), O = r.mul(z, U), k = r.sub(k, O), T = r.mul(z, K), T = r.add(T, T), T = r.add(T, T), new L(k, E, T);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      A(I);
      const { X: P, Y: _, Z: S } = this, { X: C, Y: R, Z: k } = I;
      let E = r.ZERO, T = r.ZERO, O = r.ZERO;
      const K = o.a, z = r.mul(o.b, ja);
      let U = r.mul(P, C), D = r.mul(_, R), W = r.mul(S, k), X = r.add(P, _), V = r.add(C, R);
      X = r.mul(X, V), V = r.add(U, D), X = r.sub(X, V), V = r.add(P, S);
      let q = r.add(C, k);
      return V = r.mul(V, q), q = r.add(U, W), V = r.sub(V, q), q = r.add(_, S), E = r.add(R, k), q = r.mul(q, E), E = r.add(D, W), q = r.sub(q, E), O = r.mul(K, V), E = r.mul(z, W), O = r.add(E, O), E = r.sub(D, O), O = r.add(D, O), T = r.mul(E, O), D = r.add(U, U), D = r.add(D, U), W = r.mul(K, W), V = r.mul(z, V), D = r.add(D, W), W = r.sub(U, W), W = r.mul(K, W), V = r.add(V, W), U = r.mul(D, V), T = r.add(T, U), U = r.mul(q, V), E = r.mul(X, E), E = r.sub(E, U), U = r.mul(X, D), O = r.mul(q, O), O = r.add(O, U), new L(E, T, O);
    }
    subtract(I) {
      return A(I), this.add(I.negate());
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
      const { endo: P } = t;
      if (!i.isValidNot0(I))
        throw new RangeError("invalid scalar: out of range");
      let _, S;
      const C = (R) => N.cached(this, R, (k) => Ps(L, k));
      if (P) {
        const { k1neg: R, k1: k, k2neg: E, k2: T } = B(I), { p: O, f: K } = C(k), { p: z, f: U } = C(T);
        S = K.add(U), _ = H(P.beta, O, z, R, E);
      } else {
        const { p: R, f: k } = C(I);
        _ = R, S = k;
      }
      return Ps(L, [_, S])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: P } = t, _ = this, S = I;
      if (!i.isValid(S))
        throw new RangeError("invalid scalar: out of range");
      if (S === Tn || _.is0())
        return L.ZERO;
      if (S === Zr)
        return _;
      if (N.hasCache(this))
        return this.multiply(S);
      if (P) {
        const { k1neg: C, k1: R, k2neg: k, k2: E } = B(S), { p1: T, p2: O } = j2(L, _, R, E);
        return H(P.beta, T, O, C, k);
      } else
        return N.unsafe(_, S);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(I) {
      const P = this;
      let _ = I;
      const { X: S, Y: C, Z: R } = P;
      if (r.eql(R, r.ONE))
        return { x: S, y: C };
      const k = P.is0();
      _ == null && (_ = k ? r.ONE : r.inv(R));
      const E = r.mul(S, _), T = r.mul(C, _), O = r.mul(R, _);
      if (k)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(O, r.ONE))
        throw new Error("invZ was invalid");
      return { x: E, y: T };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: I } = t;
      return s === Zr ? !0 : I ? I(L, this) : N.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return s === Zr ? this : I ? I(L, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Zr ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(I = !0) {
      return ri(I, "isCompressed"), this.assertValidity(), h(L, this, I);
    }
    toHex(I = !0) {
      return Z(this.toBytes(I));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const $ = i.BITS, N = new Gg(L, t.endo ? Math.ceil($ / 2) : $);
  return $ >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function Qg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function em(e, t) {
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
function lS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? hf : t.randomBytes, i = Object.assign(em(e.Fp, n), {
    seed: Math.max(jg(n.ORDER), 16)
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
    const { publicKey: w, publicKeyUncompressed: g } = i;
    try {
      const m = p.length;
      return h === !0 && m !== w || h === !1 && m !== g ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p) {
    return p = p === void 0 ? r(i.seed) : p, Vg(ke(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: w, publicKeyUncompressed: g } = i, m = n._lengths;
    if (!pf(p))
      return;
    const v = ke(p, void 0, "key").length, x = v === w || v === g, b = v === h || !!m?.includes(v);
    if (!(x && b))
      return x;
  }
  function l(p, h, w = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(h) === !1)
      throw new Error("second arg must be public key");
    const g = n.fromBytes(p);
    return e.fromBytes(h).multiply(g).toBytes(w);
  }
  const u = {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a
  }, f = Ef(a, c);
  return Object.freeze(u), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: f, Point: e, utils: u, lengths: i });
}
function uS(e, t, n = {}) {
  const r = t;
  hg(r), Xo(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? hf : n.randomBytes, o = n.hmac === void 0 ? (S, C) => mu(r, S, C) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: l, getPublicKey: u, getSharedSecret: f, utils: p, lengths: h } = lS(e, n), w = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, g = c * Jg + Zr < s.ORDER;
  function m(S) {
    const C = c >> Zr;
    return S > C;
  }
  function v(S, C) {
    if (!a.isValidNot0(C))
      throw new Error(`invalid signature ${S}: out of range 1..Point.Fn.ORDER`);
    return C;
  }
  function x() {
    if (g)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function b(S, C) {
    bu(C);
    const R = h.signature, k = C === "compact" ? R : C === "recovered" ? R + 1 : void 0;
    return ke(S, k);
  }
  class A {
    r;
    s;
    recovery;
    constructor(C, R, k) {
      if (this.r = v("r", C), this.s = v("s", R), k != null) {
        if (x(), ![0, 1, 2, 3].includes(k))
          throw new Error("invalid recovery id");
        this.recovery = k;
      }
      Object.freeze(this);
    }
    static fromBytes(C, R = w.format) {
      b(C, R);
      let k;
      if (R === "der") {
        const { r: K, s: z } = sn.toSig(ke(C));
        return new A(K, z);
      }
      R === "recovered" && (k = C[0], R = "compact", C = C.subarray(1));
      const E = h.signature / 2, T = C.subarray(0, E), O = C.subarray(E, E * 2);
      return new A(a.fromBytes(T), a.fromBytes(O), k);
    }
    static fromHex(C, R) {
      return this.fromBytes(Ge(C), R);
    }
    assertRecovery() {
      const { recovery: C } = this;
      if (C == null)
        throw new Error("invalid recovery id: must be present");
      return C;
    }
    addRecoveryBit(C) {
      return new A(this.r, this.s, C);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(C) {
      const { r: R, s: k } = this, E = this.assertRecovery(), T = E === 2 || E === 3 ? R + c : R;
      if (!s.isValid(T))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const O = s.toBytes(T), K = e.fromBytes(Vt(Qg((E & 1) === 0), O)), z = a.inv(T), U = H(ke(C, void 0, "msgHash")), D = a.create(-U * z), W = a.create(k * z), X = e.BASE.multiplyUnsafe(D).add(K.multiplyUnsafe(W));
      if (X.is0())
        throw new Error("invalid recovery: point at infinify");
      return X.assertValidity(), X;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(C = w.format) {
      if (bu(C), C === "der")
        return Ge(sn.hexFromSig(this));
      const { r: R, s: k } = this, E = a.toBytes(R), T = a.toBytes(k);
      return C === "recovered" ? (x(), Vt(Uint8Array.of(this.assertRecovery()), E, T)) : Vt(E, T);
    }
    toHex(C) {
      return Z(this.toBytes(C));
    }
  }
  Object.freeze(A.prototype), Object.freeze(A);
  const B = n.bits2int === void 0 ? function(C) {
    if (C.length > 8192)
      throw new Error("input is too large");
    const R = ma(C), k = C.length * 8 - d;
    return k > 0 ? R >> BigInt(k) : R;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(C) {
    return a.create(B(C));
  } : n.bits2int_modN, L = mf(d);
  function $(S) {
    return Dc("num < 2^" + d, S, Tn, L), a.toBytes(S);
  }
  function N(S, C) {
    return ke(S, void 0, "message"), C ? ke(r(S), void 0, "prehashed message") : S;
  }
  function F(S, C, R) {
    const { lowS: k, prehash: E, extraEntropy: T } = _l(R, w);
    S = N(S, E);
    const O = H(S), K = a.fromBytes(C);
    if (!a.isValidNot0(K))
      throw new Error("invalid private key");
    const z = [$(K), $(O)];
    if (T != null && T !== !1) {
      const X = T === !0 ? i(h.secretKey) : T;
      z.push(ke(X, void 0, "extraEntropy"));
    }
    const U = Vt(...z), D = O;
    function W(X) {
      const V = B(X);
      if (!a.isValidNot0(V))
        return;
      const q = a.inv(V), G = e.BASE.multiply(V).toAffine(), ue = a.create(G.x);
      if (ue === Tn)
        return;
      const ae = a.create(q * a.create(D + ue * K));
      if (ae === Tn)
        return;
      let Me = (G.x === ue ? 0 : 2) | Number(G.y & Zr), Ve = ae;
      return k && m(ae) && (Ve = a.neg(ae), Me ^= 1), new A(ue, Ve, g ? void 0 : Me);
    }
    return { seed: U, k2sig: W };
  }
  function I(S, C, R = {}) {
    const { seed: k, k2sig: E } = F(S, C, R);
    return $x(r.outputLen, a.BYTES, o)(k, E).toBytes(R.format);
  }
  function P(S, C, R, k = {}) {
    const { lowS: E, prehash: T, format: O } = _l(k, w);
    if (R = ke(R, void 0, "publicKey"), C = N(C, T), !pf(S)) {
      const K = S instanceof A ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + K);
    }
    b(S, O);
    try {
      const K = A.fromBytes(S, O), z = e.fromBytes(R);
      if (E && K.hasHighS())
        return !1;
      const { r: U, s: D } = K, W = H(C), X = a.inv(D), V = a.create(W * X), q = a.create(U * X), G = e.BASE.multiplyUnsafe(V).add(z.multiplyUnsafe(q));
      return G.is0() ? !1 : a.create(G.x) === U;
    } catch {
      return !1;
    }
  }
  function _(S, C, R = {}) {
    const { prehash: k } = _l(R, w);
    return C = N(C, k), A.fromBytes(S, "recovered").recoverPublicKey(C).toBytes();
  }
  return Object.freeze({
    keygen: l,
    getPublicKey: u,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: I,
    verify: P,
    recoverPublicKey: _,
    Signature: A,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Dd = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, fS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, pS = /* @__PURE__ */ BigInt(0), vu = /* @__PURE__ */ BigInt(2);
function hS(e) {
  const t = Dd.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = qe(l, n, t) * l % t, f = qe(u, n, t) * l % t, p = qe(f, vu, t) * d % t, h = qe(p, i, t) * p % t, w = qe(h, o, t) * h % t, g = qe(w, a, t) * w % t, m = qe(g, c, t) * g % t, v = qe(m, a, t) * w % t, x = qe(v, n, t) * l % t, b = qe(x, s, t) * h % t, A = qe(b, r, t) * d % t, B = qe(A, vu, t);
  if (!qc.eql(qc.sqr(B), e))
    throw new Error("Cannot find square root");
  return B;
}
const qc = Md(Dd.p, { sqrt: hS }), Vi = /* @__PURE__ */ dS(Dd, {
  Fp: qc,
  endo: fS
}), Se = /* @__PURE__ */ uS(Vi, se), Lh = {};
function Gc(e, ...t) {
  let n = Lh[e];
  if (n === void 0) {
    const r = se(Rx(e));
    n = Vt(r, r), Lh[e] = n;
  }
  return se(Vt(n, ...t));
}
const Fd = (e) => e.toBytes(!0).slice(1), jd = (e) => e % vu === pS;
function tm(e) {
  const { Fn: t, BASE: n } = Vi, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: jd(i.y) ? r : t.neg(r), bytes: Fd(i) };
}
function nm(e) {
  const t = qc;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  jd(i) || (i = t.neg(i));
  const o = Vi.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const bo = ma;
function rm(...e) {
  return Vi.Fn.create(bo(Gc("BIP0340/challenge", ...e)));
}
function zh(e) {
  return tm(e).bytes;
}
function yS(e, t, n = ff(32)) {
  const { Fn: r, BASE: i } = Vi, o = ke(e, void 0, "message"), { bytes: s, scalar: a } = tm(t), c = ke(n, 32, "auxRand"), d = r.toBytes(a ^ bo(Gc("BIP0340/aux", c))), l = Gc("BIP0340/nonce", d, s, o), u = r.create(bo(l));
  if (u === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(u), p = jd(f.y) ? u : r.neg(u), h = Fd(f), w = rm(h, s, o), g = new Uint8Array(64);
  if (g.set(h, 0), g.set(r.toBytes(r.create(p + w * a)), 32), !im(g, o, s))
    throw new Error("sign: Invalid signature produced");
  return g;
}
function im(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Vi, s = ke(e, 64, "signature"), a = ke(t, void 0, "message"), c = ke(n, 32, "publicKey");
  try {
    const d = nm(bo(c)), l = bo(s.subarray(0, 32));
    if (!r.isValidNot0(l))
      return !1;
    const u = bo(s.subarray(32, 64));
    if (!i.isValidNot0(u))
      return !1;
    const f = rm(i.toBytes(l), Fd(d), a), p = o.multiplyUnsafe(u).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: w } = p.toAffine();
    return !(p.is0() || !jd(w) || h !== l);
  } catch {
    return !1;
  }
}
const Mr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? ff(48) : r, Vg(r, Dd.n));
  return Object.freeze({
    keygen: Ef(n, zh),
    getPublicKey: zh,
    sign: yS,
    verify: im,
    Point: Vi,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: Gc,
      lift_x: nm,
      pointToBytes: Fd
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), wS = /* @__PURE__ */ Uint8Array.from([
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
]), om = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), gS = om.map((e) => (9 * e + 5) % 16), sm = /* @__PURE__ */ (() => {
  const n = [[om], [gS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => wS[o]));
  return n;
})(), am = sm[0], cm = sm[1], dm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), mS = /* @__PURE__ */ am.map((e, t) => e.map((n) => dm[t][n])), bS = /* @__PURE__ */ cm.map((e, t) => e.map((n) => dm[t][n])), vS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), kS = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function Nh(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Va = /* @__PURE__ */ new Uint32Array(16);
class xS extends _f {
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
      Va[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = vS[p], g = kS[p], m = am[p], v = cm[p], x = mS[p], b = bS[p];
      for (let A = 0; A < 16; A++) {
        const B = Ka(r + Nh(p, o, a, d) + Va[m[A]] + w, x[A]) + u | 0;
        r = u, u = d, d = Ka(a, 10) | 0, a = o, o = B;
      }
      for (let A = 0; A < 16; A++) {
        const B = Ka(i + Nh(h, s, c, l) + Va[v[A]] + g, b[A]) + f | 0;
        i = f, f = l, l = Ka(c, 10) | 0, c = s, s = B;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Mn(Va);
  }
  destroy() {
    this.destroyed = !0, Mn(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const If = /* @__PURE__ */ zd(() => new xS()), SS = BigInt(0), us = BigInt(1), _S = BigInt(2), AS = BigInt(7), ES = BigInt(256), IS = BigInt(113), lm = [], um = [], fm = [];
for (let e = 0, t = us, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], lm.push(2 * (5 * r + n)), um.push((e + 1) * (e + 2) / 2 % 64);
  let i = SS;
  for (let o = 0; o < 7; o++)
    t = (t << us ^ (t >> AS) * IS) % ES, t & _S && (i ^= us << (us << BigInt(o)) - us);
  fm.push(i);
}
const pm = Rg(fm, !0), PS = pm[0], TS = pm[1], Mh = (e, t, n) => n > 32 ? v2(e, t, n) : m2(e, t, n), Dh = (e, t, n) => n > 32 ? k2(e, t, n) : b2(e, t, n);
function CS(e, t = 24) {
  if (zn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Mh(d, l, 1) ^ n[a], f = Dh(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = um[s], c = Mh(i, o, a), d = Dh(i, o, a), l = lm[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], l = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & l;
    }
    e[0] ^= PS[r], e[1] ^= TS[r];
  }
  Mn(n);
}
let OS = class hm {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, zn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = Ex(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    ch(this.state32), CS(this.state32, this.rounds), ch(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    To(this), Nn(t);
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
    To(this, !1), Nn(t), this.finish();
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
    return zn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (df(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, Mn(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new hm(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const RS = (e, t, n, r = {}) => zd(() => new OS(t, e, n), r), Zc = /* @__PURE__ */ RS(1, 136, 32), BS = 1024 * 1024, ym = Object.getPrototypeOf(Uint8Array.prototype), $S = Object.getOwnPropertyDescriptor(ym, Symbol.toStringTag).get, KS = Object.getOwnPropertyDescriptor(ym, "byteLength").get, HS = Uint8Array.prototype.set;
function wm(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > BS) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function gm(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  wm(Math.ceil((e.length - t) / 2));
}
function Pf(e) {
  if (typeof e == "string")
    return gm(e), Ge(e.startsWith("0x") ? e.slice(2) : e);
  if ($S.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = KS.call(e);
  wm(t);
  const n = new Uint8Array(t);
  return HS.call(n, e), n;
}
const to = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Vd(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ku(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function zt(e, ...t) {
  if (!Vd(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function mm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  ku(e.outputLen), ku(e.blockLen);
}
function Yc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function US(e, t) {
  zt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function ii(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function vo(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function _n(e, t) {
  return e << 32 - t | e >>> t;
}
function Wa(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const bm = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", LS = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Oi(e) {
  if (zt(e), bm)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += LS[e[n]];
  return t;
}
const er = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Fh(e) {
  if (e >= er._0 && e <= er._9)
    return e - er._0;
  if (e >= er.A && e <= er.F)
    return e - (er.A - 10);
  if (e >= er.a && e <= er.f)
    return e - (er.a - 10);
}
function js(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (bm)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Fh(e.charCodeAt(o)), a = Fh(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function vm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Tf(e) {
  return typeof e == "string" && (e = vm(e)), zt(e), e;
}
function jt(...e) {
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
let km = class {
};
function Cf(e) {
  const t = (r) => e().update(Tf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function xm(e = 32) {
  if (to && typeof to.getRandomValues == "function")
    return to.getRandomValues(new Uint8Array(e));
  if (to && typeof to.randomBytes == "function")
    return Uint8Array.from(to.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Of = /* @__PURE__ */ BigInt(0), xu = /* @__PURE__ */ BigInt(1);
function Xc(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function xi(e, t, n = "") {
  const r = Vd(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function qa(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Sm(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Of : BigInt("0x" + e);
}
function Wd(e) {
  return Sm(Oi(e));
}
function _m(e) {
  return zt(e), Sm(Oi(Uint8Array.from(e).reverse()));
}
function Rf(e, t) {
  return js(e.toString(16).padStart(t * 2, "0"));
}
function Am(e, t) {
  return Rf(e, t).reverse();
}
function Ot(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = js(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (Vd(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Al = (e) => typeof e == "bigint" && Of <= e;
function zS(e, t, n) {
  return Al(e) && Al(t) && Al(n) && t <= e && e < n;
}
function NS(e, t, n, r) {
  if (!zS(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Em(e) {
  let t;
  for (t = 0; e > Of; e >>= xu, t += 1)
    ;
  return t;
}
const ba = (e) => (xu << BigInt(e)) - xu;
function MS(e, t, n) {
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
    return jt(...h);
  };
  return (p, h) => {
    c(), l(p);
    let w;
    for (; !(w = h(u())); )
      l();
    return c(), w;
  };
}
function Bf(e, t, n = {}) {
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
function jh(e) {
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
const $t = BigInt(0), Pt = BigInt(1), Si = /* @__PURE__ */ BigInt(2), Im = /* @__PURE__ */ BigInt(3), Pm = /* @__PURE__ */ BigInt(4), Tm = /* @__PURE__ */ BigInt(5), DS = /* @__PURE__ */ BigInt(7), Cm = /* @__PURE__ */ BigInt(8), FS = /* @__PURE__ */ BigInt(9), Om = /* @__PURE__ */ BigInt(16);
function Ft(e, t) {
  const n = e % t;
  return n >= $t ? n : t + n;
}
function Nt(e, t, n) {
  let r = e;
  for (; t-- > $t; )
    r *= r, r %= n;
  return r;
}
function Vh(e, t) {
  if (e === $t)
    throw new Error("invert: expected non-zero number");
  if (t <= $t)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Ft(e, t), r = t, i = $t, o = Pt;
  for (; n !== $t; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== Pt)
    throw new Error("invert: does not exist");
  return Ft(i, t);
}
function $f(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Rm(e, t) {
  const n = (e.ORDER + Pt) / Pm, r = e.pow(t, n);
  return $f(e, r, t), r;
}
function jS(e, t) {
  const n = (e.ORDER - Tm) / Cm, r = e.mul(t, Si), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, Si), i), a = e.mul(o, e.sub(s, e.ONE));
  return $f(e, a, t), a;
}
function VS(e) {
  const t = va(e), n = Bm(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + DS) / Om;
  return (a, c) => {
    let d = a.pow(c, s), l = a.mul(d, r);
    const u = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(l), c), h = a.eql(a.sqr(u), c);
    d = a.cmov(d, l, p), l = a.cmov(f, u, h);
    const w = a.eql(a.sqr(l), c), g = a.cmov(d, l, w);
    return $f(a, g, c), g;
  };
}
function Bm(e) {
  if (e < Im)
    throw new Error("sqrt is not defined for small field");
  let t = e - Pt, n = 0;
  for (; t % Si === $t; )
    t /= Si, n++;
  let r = Si;
  const i = va(e);
  for (; Wh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Rm;
  let o = i.pow(r, t);
  const s = (t + Pt) / Si;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (Wh(c, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, u = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, w = c.sqr(f);
      for (; !c.eql(w, c.ONE); )
        if (h++, w = c.sqr(w), h === l)
          throw new Error("Cannot find square root");
      const g = Pt << BigInt(l - h - 1), m = c.pow(u, g);
      l = h, u = c.sqr(m), f = c.mul(f, u), p = c.mul(p, m);
    }
    return p;
  };
}
function WS(e) {
  return e % Pm === Im ? Rm : e % Cm === Tm ? jS : e % Om === FS ? VS(e) : Bm(e);
}
const qS = [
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
function GS(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = qS.reduce((r, i) => (r[i] = "function", r), t);
  return Bf(e, n), e;
}
function ZS(e, t, n) {
  if (n < $t)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === $t)
    return e.ONE;
  if (n === Pt)
    return t;
  let r = e.ONE, i = t;
  for (; n > $t; )
    n & Pt && (r = e.mul(r, i)), i = e.sqr(i), n >>= Pt;
  return r;
}
function $m(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function Wh(e, t) {
  const n = (e.ORDER - Pt) / Si, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Km(e, t) {
  t !== void 0 && ku(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function va(e, t, n = !1, r = {}) {
  if (e <= $t)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = Km(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let l;
  const u = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: ba(c),
    ZERO: $t,
    ONE: Pt,
    allowedLengths: a,
    create: (f) => Ft(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return $t <= f && f < e;
    },
    is0: (f) => f === $t,
    // is valid and invertible
    isValidNot0: (f) => !u.is0(f) && u.isValid(f),
    isOdd: (f) => (f & Pt) === Pt,
    neg: (f) => Ft(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => Ft(f * f, e),
    add: (f, p) => Ft(f + p, e),
    sub: (f, p) => Ft(f - p, e),
    mul: (f, p) => Ft(f * p, e),
    pow: (f, p) => ZS(u, f, p),
    div: (f, p) => Ft(f * Vh(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => Vh(f, e),
    sqrt: o || ((f) => (l || (l = WS(e)), l(u, f))),
    toBytes: (f) => n ? Am(f, d) : Rf(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const w = new Uint8Array(d);
        w.set(f, n ? 0 : w.length - f.length), f = w;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? _m(f) : Wd(f);
      if (s && (h = Ft(h, e)), !p && !u.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => $m(u, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(u);
}
function Hm(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Um(e) {
  const t = Hm(e);
  return t + Math.ceil(t / 2);
}
function YS(e, t, n = !1) {
  const r = e.length, i = Hm(t), o = Um(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? _m(e) : Wd(e), a = Ft(s, t - Pt) + Pt;
  return n ? Am(a, i) : Rf(a, i);
}
function XS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function JS(e, t, n) {
  return e & t ^ ~e & n;
}
function QS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Kf = class extends km {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = vo(this.buffer);
  }
  update(t) {
    Yc(this), t = Tf(t), zt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = vo(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Yc(this), US(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, ii(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    XS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = vo(t), c = this.outputLen;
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
const Or = /* @__PURE__ */ Uint32Array.from([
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
]), Ga = /* @__PURE__ */ BigInt(2 ** 32 - 1), qh = /* @__PURE__ */ BigInt(32);
function e_(e, t = !1) {
  return t ? { h: Number(e & Ga), l: Number(e >> qh & Ga) } : { h: Number(e >> qh & Ga) | 0, l: Number(e & Ga) | 0 };
}
function t_(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = e_(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Gh = (e, t, n) => e >>> n, Zh = (e, t, n) => e << 32 - n | t >>> n, no = (e, t, n) => e >>> n | t << 32 - n, ro = (e, t, n) => e << 32 - n | t >>> n, Za = (e, t, n) => e << 64 - n | t >>> n - 32, Ya = (e, t, n) => e >>> n - 32 | t << 64 - n;
function tr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const n_ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), r_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, i_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), o_ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, s_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), a_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, c_ = /* @__PURE__ */ Uint32Array.from([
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
]), Rr = /* @__PURE__ */ new Uint32Array(64);
let d_ = class extends Kf {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Or[0] | 0, this.B = Or[1] | 0, this.C = Or[2] | 0, this.D = Or[3] | 0, this.E = Or[4] | 0, this.F = Or[5] | 0, this.G = Or[6] | 0, this.H = Or[7] | 0;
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
      Rr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Rr[u - 15], p = Rr[u - 2], h = _n(f, 7) ^ _n(f, 18) ^ f >>> 3, w = _n(p, 17) ^ _n(p, 19) ^ p >>> 10;
      Rr[u] = w + Rr[u - 7] + h + Rr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = _n(a, 6) ^ _n(a, 11) ^ _n(a, 25), p = l + f + JS(a, c, d) + c_[u] + Rr[u] | 0, w = (_n(r, 2) ^ _n(r, 13) ^ _n(r, 22)) + QS(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    ii(Rr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), ii(this.buffer);
  }
};
const Lm = t_([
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
].map((e) => BigInt(e))), l_ = Lm[0], u_ = Lm[1], Br = /* @__PURE__ */ new Uint32Array(80), $r = /* @__PURE__ */ new Uint32Array(80);
let f_ = class extends Kf {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = yt[0] | 0, this.Al = yt[1] | 0, this.Bh = yt[2] | 0, this.Bl = yt[3] | 0, this.Ch = yt[4] | 0, this.Cl = yt[5] | 0, this.Dh = yt[6] | 0, this.Dl = yt[7] | 0, this.Eh = yt[8] | 0, this.El = yt[9] | 0, this.Fh = yt[10] | 0, this.Fl = yt[11] | 0, this.Gh = yt[12] | 0, this.Gl = yt[13] | 0, this.Hh = yt[14] | 0, this.Hl = yt[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: w, Hl: g } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, g];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, g) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = w | 0, this.Hl = g | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Br[x] = t.getUint32(n), $r[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Br[x - 15] | 0, A = $r[x - 15] | 0, B = no(b, A, 1) ^ no(b, A, 8) ^ Gh(b, A, 7), H = ro(b, A, 1) ^ ro(b, A, 8) ^ Zh(b, A, 7), L = Br[x - 2] | 0, $ = $r[x - 2] | 0, N = no(L, $, 19) ^ Za(L, $, 61) ^ Gh(L, $, 6), F = ro(L, $, 19) ^ Ya(L, $, 61) ^ Zh(L, $, 6), I = i_(H, F, $r[x - 7], $r[x - 16]), P = o_(I, B, N, Br[x - 7], Br[x - 16]);
      Br[x] = P | 0, $r[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: g, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = no(u, f, 14) ^ no(u, f, 18) ^ Za(u, f, 41), A = ro(u, f, 14) ^ ro(u, f, 18) ^ Ya(u, f, 41), B = u & p ^ ~u & w, H = f & h ^ ~f & g, L = s_(v, A, H, u_[x], $r[x]), $ = a_(L, m, b, B, l_[x], Br[x]), N = L | 0, F = no(r, i, 28) ^ Za(r, i, 34) ^ Za(r, i, 39), I = ro(r, i, 28) ^ Ya(r, i, 34) ^ Ya(r, i, 39), P = r & o ^ r & a ^ o & a, _ = i & s ^ i & c ^ s & c;
      m = w | 0, v = g | 0, w = p | 0, g = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = tr(d | 0, l | 0, $ | 0, N | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const S = n_(N, I, _);
      r = r_(S, $, F, P), i = S | 0;
    }
    ({ h: r, l: i } = tr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = tr(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = tr(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = tr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = tr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = tr(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: g } = tr(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: m, l: v } = tr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, g, m, v);
  }
  roundClean() {
    ii(Br, $r);
  }
  destroy() {
    ii(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Hf = /* @__PURE__ */ Cf(() => new d_()), Yh = /* @__PURE__ */ Cf(() => new f_());
let zm = class extends km {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, mm(t);
    const r = Tf(n);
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
    this.oHash.update(o), ii(o);
  }
  update(t) {
    return Yc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Yc(this), zt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Jc = (e, t, n) => new zm(e, t).update(n).digest();
Jc.create = (e, t) => new zm(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Ro = BigInt(0), _i = BigInt(1);
function Qc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function El(e, t) {
  const n = $m(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function Nm(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Il(e, t) {
  Nm(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = ba(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Xh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += _i);
  const d = t * r, l = d + Math.abs(a) - 1, u = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: l, isZero: u, isNeg: f, isNegF: p, offsetF: d };
}
function p_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function h_(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const Pl = /* @__PURE__ */ new WeakMap(), Mm = /* @__PURE__ */ new WeakMap();
function Tl(e) {
  return Mm.get(e) || 1;
}
function Jh(e) {
  if (e !== Ro)
    throw new Error("invalid wNAF");
}
class y_ {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > Ro; )
      n & _i && (r = r.add(i)), i = i.double(), n >>= _i;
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
    const { windows: r, windowSize: i } = Il(n, this.bits), o = [];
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
    const s = Il(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: l, isNeg: u, isNegF: f, offsetF: p } = Xh(r, a, s);
      r = c, l ? o = o.add(Qc(f, n[p])) : i = i.add(Qc(u, n[d]));
    }
    return Jh(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Il(t, this.bits);
    for (let s = 0; s < o.windows && r !== Ro; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: l } = Xh(r, s, o);
      if (r = a, !d) {
        const u = n[c];
        i = i.add(l ? u.negate() : u);
      }
    }
    return Jh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Pl.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Pl.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Tl(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Tl(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    Nm(n, this.bits), Mm.set(t, n), Pl.delete(t);
  }
  hasCache(t) {
    return Tl(t) !== 1;
  }
}
function w_(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > Ro || r > Ro; )
    n & _i && (o = o.add(i)), r & _i && (s = s.add(i)), i = i.double(), n >>= _i, r >>= _i;
  return { p1: o, p2: s };
}
function g_(e, t, n, r) {
  p_(n, e), h_(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = Em(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = ba(c), l = new Array(Number(d) + 1).fill(s), u = Math.floor((t.BITS - 1) / c) * c;
  let f = s;
  for (let p = u; p >= 0; p -= c) {
    l.fill(s);
    for (let w = 0; w < o; w++) {
      const g = r[w], m = Number(g >> BigInt(p) & d);
      l[m] = l[m].add(n[w]);
    }
    let h = s;
    for (let w = l.length - 1, g = s; w > 0; w--)
      g = g.add(l[w]), h = h.add(g);
    if (f = f.add(h), p !== 0)
      for (let w = 0; w < c; w++)
        f = f.double();
  }
  return f;
}
function Qh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return GS(t), t;
  } else
    return va(e, { isLE: n });
}
function m_(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > Ro))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Qh(t.p, n.Fp, r), o = Qh(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ey = (e, t) => (e + (e >= 0 ? t : -t) / Dm) / t;
function b_(e, t, n) {
  const [[r, i], [o, s]] = t, a = ey(s * e, n), c = ey(-i * e, n);
  let d = e - a * r - c * o, l = -a * i - c * s;
  const u = d < lr, f = l < lr;
  u && (d = -d), f && (l = -l);
  const p = ba(Math.ceil(Em(n) / 2)) + ko;
  if (d < lr || d >= p || l < lr || l >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: u, k1: d, k2neg: f, k2: l };
}
function Su(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Cl(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Xc(n.lowS, "lowS"), Xc(n.prehash, "prehash"), n.format !== void 0 && Su(n.format), n;
}
class v_ extends Error {
  constructor(t = "") {
    super(t);
  }
}
const ar = {
  // asn.1 DER encoding utils
  Err: v_,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = ar;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = qa(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? qa(i.length / 2 | 128) : "";
      return qa(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = ar;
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
      const { Err: t } = ar;
      if (e < lr)
        throw new t("integer: negative integers are not allowed");
      let n = qa(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = ar;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Wd(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = ar, i = Ot("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l } = r.decode(2, c);
    if (l.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = ar, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, lr = BigInt(0), ko = BigInt(1), Dm = BigInt(2), Xa = BigInt(3), k_ = BigInt(4);
function po(e, t) {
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
function x_(e, t = {}) {
  const n = m_("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Bf(t, {}, {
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
  const d = jm(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function u(I, P, _) {
    const { x: S, y: C } = P.toAffine(), R = r.toBytes(S);
    if (Xc(_, "isCompressed"), _) {
      l();
      const k = !r.isOdd(C);
      return jt(Fm(k), R);
    } else
      return jt(Uint8Array.of(4), R, r.toBytes(C));
  }
  function f(I) {
    xi(I, void 0, "Point");
    const { publicKey: P, publicKeyUncompressed: _ } = d, S = I.length, C = I[0], R = I.subarray(1);
    if (S === P && (C === 2 || C === 3)) {
      const k = r.fromBytes(R);
      if (!r.isValid(k))
        throw new Error("bad point: is not on curve, wrong x");
      const E = w(k);
      let T;
      try {
        T = r.sqrt(E);
      } catch (z) {
        const U = z instanceof Error ? ": " + z.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + U);
      }
      l();
      const O = r.isOdd(T);
      return (C & 1) === 1 !== O && (T = r.neg(T)), { x: k, y: T };
    } else if (S === _ && C === 4) {
      const k = r.BYTES, E = r.fromBytes(R.subarray(0, k)), T = r.fromBytes(R.subarray(k, k * 2));
      if (!g(E, T))
        throw new Error("bad point: is not on curve");
      return { x: E, y: T };
    } else
      throw new Error(`bad point: got length ${S}, expected compressed=${P} or uncompressed=${_}`);
  }
  const p = t.toBytes || u, h = t.fromBytes || f;
  function w(I) {
    const P = r.sqr(I), _ = r.mul(P, I);
    return r.add(r.add(_, r.mul(I, o.a)), o.b);
  }
  function g(I, P) {
    const _ = r.sqr(P), S = w(I);
    return r.eql(_, S);
  }
  if (!g(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, Xa), k_), v = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, v)))
    throw new Error("bad curve params: a or b");
  function x(I, P, _ = !1) {
    if (!r.isValid(P) || _ && r.is0(P))
      throw new Error(`bad point coordinate ${I}`);
    return P;
  }
  function b(I) {
    if (!(I instanceof $))
      throw new Error("ProjectivePoint expected");
  }
  function A(I) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return b_(I, c.basises, i.ORDER);
  }
  const B = jh((I, P) => {
    const { X: _, Y: S, Z: C } = I;
    if (r.eql(C, r.ONE))
      return { x: _, y: S };
    const R = I.is0();
    P == null && (P = R ? r.ONE : r.inv(C));
    const k = r.mul(_, P), E = r.mul(S, P), T = r.mul(C, P);
    if (R)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(T, r.ONE))
      throw new Error("invZ was invalid");
    return { x: k, y: E };
  }), H = jh((I) => {
    if (I.is0()) {
      if (t.allowInfinityPoint && !r.is0(I.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: P, y: _ } = I.toAffine();
    if (!r.isValid(P) || !r.isValid(_))
      throw new Error("bad point: x or y not field elements");
    if (!g(P, _))
      throw new Error("bad point: equation left != right");
    if (!I.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(I, P, _, S, C) {
    return _ = new $(r.mul(_.X, I), _.Y, _.Z), P = Qc(S, P), _ = Qc(C, _), P.add(_);
  }
  class $ {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(P, _, S) {
      this.X = x("x", P), this.Y = x("y", _, !0), this.Z = x("z", S), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(P) {
      const { x: _, y: S } = P || {};
      if (!P || !r.isValid(_) || !r.isValid(S))
        throw new Error("invalid affine point");
      if (P instanceof $)
        throw new Error("projective point not allowed");
      return r.is0(_) && r.is0(S) ? $.ZERO : new $(_, S, r.ONE);
    }
    static fromBytes(P) {
      const _ = $.fromAffine(h(xi(P, void 0, "point")));
      return _.assertValidity(), _;
    }
    static fromHex(P) {
      return $.fromBytes(Ot("pointHex", P));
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
    precompute(P = 8, _ = !0) {
      return F.createCache(this, P), _ || this.multiply(Xa), this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      H(this);
    }
    hasEvenY() {
      const { y: P } = this.toAffine();
      if (!r.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !r.isOdd(P);
    }
    /** Compare one point to another. */
    equals(P) {
      b(P);
      const { X: _, Y: S, Z: C } = this, { X: R, Y: k, Z: E } = P, T = r.eql(r.mul(_, E), r.mul(R, C)), O = r.eql(r.mul(S, E), r.mul(k, C));
      return T && O;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new $(this.X, r.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { a: P, b: _ } = o, S = r.mul(_, Xa), { X: C, Y: R, Z: k } = this;
      let E = r.ZERO, T = r.ZERO, O = r.ZERO, K = r.mul(C, C), z = r.mul(R, R), U = r.mul(k, k), D = r.mul(C, R);
      return D = r.add(D, D), O = r.mul(C, k), O = r.add(O, O), E = r.mul(P, O), T = r.mul(S, U), T = r.add(E, T), E = r.sub(z, T), T = r.add(z, T), T = r.mul(E, T), E = r.mul(D, E), O = r.mul(S, O), U = r.mul(P, U), D = r.sub(K, U), D = r.mul(P, D), D = r.add(D, O), O = r.add(K, K), K = r.add(O, K), K = r.add(K, U), K = r.mul(K, D), T = r.add(T, K), U = r.mul(R, k), U = r.add(U, U), K = r.mul(U, D), E = r.sub(E, K), O = r.mul(U, z), O = r.add(O, O), O = r.add(O, O), new $(E, T, O);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(P) {
      b(P);
      const { X: _, Y: S, Z: C } = this, { X: R, Y: k, Z: E } = P;
      let T = r.ZERO, O = r.ZERO, K = r.ZERO;
      const z = o.a, U = r.mul(o.b, Xa);
      let D = r.mul(_, R), W = r.mul(S, k), X = r.mul(C, E), V = r.add(_, S), q = r.add(R, k);
      V = r.mul(V, q), q = r.add(D, W), V = r.sub(V, q), q = r.add(_, C);
      let G = r.add(R, E);
      return q = r.mul(q, G), G = r.add(D, X), q = r.sub(q, G), G = r.add(S, C), T = r.add(k, E), G = r.mul(G, T), T = r.add(W, X), G = r.sub(G, T), K = r.mul(z, q), T = r.mul(U, X), K = r.add(T, K), T = r.sub(W, K), K = r.add(W, K), O = r.mul(T, K), W = r.add(D, D), W = r.add(W, D), X = r.mul(z, X), q = r.mul(U, q), W = r.add(W, X), X = r.sub(D, X), X = r.mul(z, X), q = r.add(q, X), D = r.mul(W, q), O = r.add(O, D), D = r.mul(G, q), T = r.mul(V, T), T = r.sub(T, D), D = r.mul(V, W), K = r.mul(G, K), K = r.add(K, D), new $(T, O, K);
    }
    subtract(P) {
      return this.add(P.negate());
    }
    is0() {
      return this.equals($.ZERO);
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
    multiply(P) {
      const { endo: _ } = t;
      if (!i.isValidNot0(P))
        throw new Error("invalid scalar: out of range");
      let S, C;
      const R = (k) => F.cached(this, k, (E) => El($, E));
      if (_) {
        const { k1neg: k, k1: E, k2neg: T, k2: O } = A(P), { p: K, f: z } = R(E), { p: U, f: D } = R(O);
        C = z.add(D), S = L(_.beta, K, U, k, T);
      } else {
        const { p: k, f: E } = R(P);
        S = k, C = E;
      }
      return El($, [S, C])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(P) {
      const { endo: _ } = t, S = this;
      if (!i.isValid(P))
        throw new Error("invalid scalar: out of range");
      if (P === lr || S.is0())
        return $.ZERO;
      if (P === ko)
        return S;
      if (F.hasCache(this))
        return this.multiply(P);
      if (_) {
        const { k1neg: C, k1: R, k2neg: k, k2: E } = A(P), { p1: T, p2: O } = w_($, S, R, E);
        return L(_.beta, T, O, C, k);
      } else
        return F.unsafe(S, P);
    }
    multiplyAndAddUnsafe(P, _, S) {
      const C = this.multiplyUnsafe(_).add(P.multiplyUnsafe(S));
      return C.is0() ? void 0 : C;
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * @param invertedZ Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(P) {
      return B(this, P);
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: P } = t;
      return s === ko ? !0 : P ? P($, this) : F.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: P } = t;
      return s === ko ? this : P ? P($, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(P = !0) {
      return Xc(P, "isCompressed"), this.assertValidity(), p($, this, P);
    }
    toHex(P = !0) {
      return Oi(this.toBytes(P));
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
    toRawBytes(P = !0) {
      return this.toBytes(P);
    }
    _setWindowSize(P) {
      this.precompute(P);
    }
    static normalizeZ(P) {
      return El($, P);
    }
    static msm(P, _) {
      return g_($, i, P, _);
    }
    static fromPrivateKey(P) {
      return $.BASE.multiply(po(i, P));
    }
  }
  $.BASE = new $(o.Gx, o.Gy, r.ONE), $.ZERO = new $(r.ZERO, r.ONE, r.ZERO), $.Fp = r, $.Fn = i;
  const N = i.BITS, F = new y_($, t.endo ? Math.ceil(N / 2) : N);
  return $.BASE.precompute(8), $;
}
function Fm(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function jm(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function S_(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || xm, i = Object.assign(jm(e.Fp, n), { seed: Um(n.ORDER) });
  function o(p) {
    try {
      return !!po(n, p);
    } catch {
      return !1;
    }
  }
  function s(p, h) {
    const { publicKey: w, publicKeyUncompressed: g } = i;
    try {
      const m = p.length;
      return h === !0 && m !== w || h === !1 && m !== g ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p = r(i.seed)) {
    return YS(xi(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(po(n, p)).toBytes(h);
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
    const { secretKey: h, publicKey: w, publicKeyUncompressed: g } = i;
    if (n.allowedLengths || h === w)
      return;
    const m = Ot("key", p).length;
    return m === w || m === g;
  }
  function u(p, h, w = !0) {
    if (l(p) === !0)
      throw new Error("first arg must be private key");
    if (l(h) === !1)
      throw new Error("second arg must be public key");
    const g = po(n, p);
    return e.fromHex(h).multiply(g).toBytes(w);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => po(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function __(e, t, n = {}) {
  mm(t), Bf(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || xm, i = n.hmac || ((_, ...S) => Jc(t, _, jt(...S))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: l, getSharedSecret: u, utils: f, lengths: p } = S_(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, w = "compact";
  function g(_) {
    const S = a >> ko;
    return _ > S;
  }
  function m(_, S) {
    if (!s.isValidNot0(S))
      throw new Error(`invalid signature ${_}: out of range 1..Point.Fn.ORDER`);
    return S;
  }
  function v(_, S) {
    Su(S);
    const C = p.signature, R = S === "compact" ? C : S === "recovered" ? C + 1 : void 0;
    return xi(_, R, `${S} signature`);
  }
  class x {
    constructor(S, C, R) {
      this.r = m("r", S), this.s = m("s", C), R != null && (this.recovery = R), Object.freeze(this);
    }
    static fromBytes(S, C = w) {
      v(S, C);
      let R;
      if (C === "der") {
        const { r: O, s: K } = ar.toSig(xi(S));
        return new x(O, K);
      }
      C === "recovered" && (R = S[0], C = "compact", S = S.subarray(1));
      const k = s.BYTES, E = S.subarray(0, k), T = S.subarray(k, k * 2);
      return new x(s.fromBytes(E), s.fromBytes(T), R);
    }
    static fromHex(S, C) {
      return this.fromBytes(js(S), C);
    }
    addRecoveryBit(S) {
      return new x(this.r, this.s, S);
    }
    recoverPublicKey(S) {
      const C = o.ORDER, { r: R, s: k, recovery: E } = this;
      if (E == null || ![0, 1, 2, 3].includes(E))
        throw new Error("recovery id invalid");
      if (a * Dm < C && E > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const O = E === 2 || E === 3 ? R + a : R;
      if (!o.isValid(O))
        throw new Error("recovery id 2 or 3 invalid");
      const K = o.toBytes(O), z = e.fromBytes(jt(Fm((E & 1) === 0), K)), U = s.inv(O), D = A(Ot("msgHash", S)), W = s.create(-D * U), X = s.create(k * U), V = e.BASE.multiplyUnsafe(W).add(z.multiplyUnsafe(X));
      if (V.is0())
        throw new Error("point at infinify");
      return V.assertValidity(), V;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return g(this.s);
    }
    toBytes(S = w) {
      if (Su(S), S === "der")
        return js(ar.hexFromSig(this));
      const C = s.toBytes(this.r), R = s.toBytes(this.s);
      if (S === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return jt(Uint8Array.of(this.recovery), C, R);
      }
      return jt(C, R);
    }
    toHex(S) {
      return Oi(this.toBytes(S));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(S) {
      return x.fromBytes(Ot("sig", S), "compact");
    }
    static fromDER(S) {
      return x.fromBytes(Ot("sig", S), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new x(this.r, s.neg(this.s), this.recovery) : this;
    }
    toDERRawBytes() {
      return this.toBytes("der");
    }
    toDERHex() {
      return Oi(this.toBytes("der"));
    }
    toCompactRawBytes() {
      return this.toBytes("compact");
    }
    toCompactHex() {
      return Oi(this.toBytes("compact"));
    }
  }
  const b = n.bits2int || function(S) {
    if (S.length > 8192)
      throw new Error("input is too large");
    const C = Wd(S), R = S.length * 8 - c;
    return R > 0 ? C >> BigInt(R) : C;
  }, A = n.bits2int_modN || function(S) {
    return s.create(b(S));
  }, B = ba(c);
  function H(_) {
    return NS("num < 2^" + c, _, lr, B), s.toBytes(_);
  }
  function L(_, S) {
    return xi(_, void 0, "message"), S ? xi(t(_), void 0, "prehashed message") : _;
  }
  function $(_, S, C) {
    if (["recovered", "canonical"].some((W) => W in C))
      throw new Error("sign() legacy options not supported");
    const { lowS: R, prehash: k, extraEntropy: E } = Cl(C, h);
    _ = L(_, k);
    const T = A(_), O = po(s, S), K = [H(O), H(T)];
    if (E != null && E !== !1) {
      const W = E === !0 ? r(p.secretKey) : E;
      K.push(Ot("extraEntropy", W));
    }
    const z = jt(...K), U = T;
    function D(W) {
      const X = b(W);
      if (!s.isValidNot0(X))
        return;
      const V = s.inv(X), q = e.BASE.multiply(X).toAffine(), G = s.create(q.x);
      if (G === lr)
        return;
      const ue = s.create(V * s.create(U + G * O));
      if (ue === lr)
        return;
      let ae = (q.x === G ? 0 : 2) | Number(q.y & ko), Me = ue;
      return R && g(ue) && (Me = s.neg(ue), ae ^= 1), new x(G, Me, ae);
    }
    return { seed: z, k2sig: D };
  }
  function N(_, S, C = {}) {
    _ = Ot("message", _);
    const { seed: R, k2sig: k } = $(_, S, C);
    return MS(t.outputLen, s.BYTES, i)(R, k);
  }
  function F(_) {
    let S;
    const C = typeof _ == "string" || Vd(_), R = !C && _ !== null && typeof _ == "object" && typeof _.r == "bigint" && typeof _.s == "bigint";
    if (!C && !R)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (R)
      S = new x(_.r, _.s);
    else if (C) {
      try {
        S = x.fromBytes(Ot("sig", _), "der");
      } catch (k) {
        if (!(k instanceof ar.Err))
          throw k;
      }
      if (!S)
        try {
          S = x.fromBytes(Ot("sig", _), "compact");
        } catch {
          return !1;
        }
    }
    return S || !1;
  }
  function I(_, S, C, R = {}) {
    const { lowS: k, prehash: E, format: T } = Cl(R, h);
    if (C = Ot("publicKey", C), S = L(Ot("message", S), E), "strict" in R)
      throw new Error("options.strict was renamed to lowS");
    const O = T === void 0 ? F(_) : x.fromBytes(Ot("sig", _), T);
    if (O === !1)
      return !1;
    try {
      const K = e.fromBytes(C);
      if (k && O.hasHighS())
        return !1;
      const { r: z, s: U } = O, D = A(S), W = s.inv(U), X = s.create(D * W), V = s.create(z * W), q = e.BASE.multiplyUnsafe(X).add(K.multiplyUnsafe(V));
      return q.is0() ? !1 : s.create(q.x) === z;
    } catch {
      return !1;
    }
  }
  function P(_, S, C = {}) {
    const { prehash: R } = Cl(C, h);
    return S = L(S, R), x.fromBytes(_, "recovered").recoverPublicKey(S).toBytes();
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
    recoverPublicKey: P,
    Signature: x,
    hash: t
  });
}
function A_(e) {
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
  const i = va(t.n, {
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
function E_(e) {
  const { CURVE: t, curveOpts: n } = A_(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function I_(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Km(n.Fn.ORDER, n.Fn.BITS))
  });
}
function P_(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = E_(e), o = x_(t, n), s = __(o, r, i);
  return I_(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function T_(e, t) {
  const n = (r) => P_({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Uf = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, C_ = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, ty = /* @__PURE__ */ BigInt(2);
function O_(e) {
  const t = Uf.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, l = d * d * e % t, u = Nt(l, n, t) * l % t, f = Nt(u, n, t) * l % t, p = Nt(f, ty, t) * d % t, h = Nt(p, i, t) * p % t, w = Nt(h, o, t) * h % t, g = Nt(w, a, t) * w % t, m = Nt(g, c, t) * g % t, v = Nt(m, a, t) * w % t, x = Nt(v, n, t) * l % t, b = Nt(x, s, t) * h % t, A = Nt(b, r, t) * d % t, B = Nt(A, ty, t);
  if (!_u.eql(_u.sqr(B), e))
    throw new Error("Cannot find square root");
  return B;
}
const _u = va(Uf.p, { sqrt: O_ }), ir = T_({ ...Uf, Fp: _u, lowS: !0, endo: C_ }, Hf), R_ = /* @__PURE__ */ Uint8Array.from([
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
]), Vm = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), B_ = Vm.map((e) => (9 * e + 5) % 16), Wm = /* @__PURE__ */ (() => {
  const n = [[Vm], [B_]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => R_[o]));
  return n;
})(), qm = Wm[0], Gm = Wm[1], Zm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), $_ = /* @__PURE__ */ qm.map((e, t) => e.map((n) => Zm[t][n])), K_ = /* @__PURE__ */ Gm.map((e, t) => e.map((n) => Zm[t][n])), H_ = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), U_ = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function ny(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Ja = /* @__PURE__ */ new Uint32Array(16);
class L_ extends Kf {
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
      Ja[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, l = d, u = this.h4 | 0, f = u;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, w = H_[p], g = U_[p], m = qm[p], v = Gm[p], x = $_[p], b = K_[p];
      for (let A = 0; A < 16; A++) {
        const B = Wa(r + ny(p, o, a, d) + Ja[m[A]] + w, x[A]) + u | 0;
        r = u, u = d, d = Wa(a, 10) | 0, a = o, o = B;
      }
      for (let A = 0; A < 16; A++) {
        const B = Wa(i + ny(h, s, c, l) + Ja[v[A]] + g, b[A]) + f | 0;
        i = f, f = l, l = Wa(c, 10) | 0, c = s, s = B;
      }
    }
    this.set(this.h1 + a + l | 0, this.h2 + d + f | 0, this.h3 + u + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    ii(Ja);
  }
  destroy() {
    this.destroyed = !0, ii(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const z_ = /* @__PURE__ */ Cf(() => new L_());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Vs(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Ym(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function Xm(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Bo(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function Jo(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function ed(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function td(e, t) {
  if (!Ym(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Lf(e, t) {
  if (!Ym(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function qd(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function zf(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  td("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (ed(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (ed(i), i.map((o) => {
      Bo("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Nf(e = "") {
  return Bo("join", e), {
    encode: (t) => (td("join.decode", t), t.join(e)),
    decode: (t) => (Bo("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function N_(e, t = "=") {
  return Jo(e), Bo("padding", t), {
    encode(n) {
      for (td("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      td("padding.decode", n);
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
function Au(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (ed(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (Jo(a), a < 0 || a >= t)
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
const Jm = (e, t) => t === 0 ? e : Jm(t, e % t), nd = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - Jm(e, t)), Ec = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function rd(e, t, n, r) {
  if (ed(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ nd(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ nd(t, n)}`);
  let i = 0, o = 0;
  const s = Ec[t], a = Ec[n] - 1, c = [];
  for (const d of e) {
    if (Jo(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const l = Ec[o];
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
function Qm(e) {
  Jo(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!Vs(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Au(Array.from(n), t, e);
    },
    decode: (n) => (Lf("radix.decode", n), Uint8Array.from(Au(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function eb(e, t = !1) {
  if (Jo(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ nd(8, e) > 32 || /* @__PURE__ */ nd(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!Vs(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return rd(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Lf("radix2.decode", n), Uint8Array.from(rd(n, e, 8, t)))
  };
}
function ry(e) {
  return Xm(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function tb(e, t) {
  return Jo(e), Xm(t), {
    encode(n) {
      if (!Vs(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!Vs(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const Qa = {
  alphabet: zf,
  chain: qd,
  checksum: tb,
  convertRadix: Au,
  convertRadix2: rd,
  radix: Qm,
  radix2: eb,
  join: Nf,
  padding: N_
}, M_ = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ qd(/* @__PURE__ */ Qm(58), /* @__PURE__ */ zf(e), /* @__PURE__ */ Nf("")), nb = /* @__PURE__ */ M_("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), rb = (e) => /* @__PURE__ */ qd(tb(4, (t) => e(e(t))), nb), D_ = rb, Eu = /* @__PURE__ */ qd(/* @__PURE__ */ zf("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Nf("")), iy = [996825010, 642813549, 513874426, 1027748829, 705979059];
function fs(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < iy.length; r++)
    (t >> r & 1) === 1 && (n ^= iy[r]);
  return n;
}
function oy(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = fs(i) ^ s >> 5;
  }
  i = fs(i);
  for (let o = 0; o < r; o++)
    i = fs(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = fs(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = fs(i);
  return i ^= n, Eu.encode(rd([i % Ec[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function ib(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ eb(5), r = n.decode, i = n.encode, o = ry(r);
  function s(u, f, p = 90) {
    Bo("bech32.encode prefix", u), Vs(f) && (f = Array.from(f)), Lf("bech32.encode", f);
    const h = u.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const w = h + 7 + f.length;
    if (p !== !1 && w > p)
      throw new TypeError(`Length ${w} exceeds limit ${p}`);
    const g = u.toLowerCase(), m = oy(g, f, t);
    return `${g}1${Eu.encode(f)}${m}`;
  }
  function a(u, f = 90) {
    Bo("bech32.decode input", u);
    const p = u.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${u}). Expected (8..${f})`);
    const h = u.toLowerCase();
    if (u !== h && u !== u.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const w = h.lastIndexOf("1");
    if (w === 0 || w === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const g = h.slice(0, w), m = h.slice(w + 1);
    if (m.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const v = Eu.decode(m).slice(0, -6), x = oy(g, v, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${u}: expected "${x}"`);
    return { prefix: g, words: v };
  }
  const c = ry(a);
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
const sy = /* @__PURE__ */ ib("bech32"), ay = /* @__PURE__ */ ib("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const ec = ir.ProjectivePoint, Ol = rb(Hf);
function cy(e) {
  zt(e);
  const t = e.length === 0 ? "0" : Oi(e);
  return BigInt("0x" + t);
}
function F_(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return js(e.toString(16).padStart(64, "0"));
}
const j_ = vm("Bitcoin seed"), Rl = { private: 76066276, public: 76067358 }, Bl = 2147483648, V_ = (e) => z_(Hf(e)), W_ = (e) => vo(e).getUint32(0, !1), tc = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return vo(t).setUint32(0, e, !1), t;
};
class Vr {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return W_(this.pubHash);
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
    return Ol.encode(this.serialize(this.versions.private, jt(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Ol.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Rl) {
    if (zt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = Jc(Yh, j_, t);
    return new Vr({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Rl) {
    const r = Ol.decode(t), i = vo(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Vr({ ...s, privateKey: a.slice(1) }) : new Vr({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Vr.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Rl, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!ir.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : cy(t.privateKey), this.privKeyBytes = F_(this.privKey), this.pubKey = ir.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = ec.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = V_(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= Bl)
        throw new Error("Invalid index");
      o[2] === "'" && (a += Bl), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = tc(t);
    if (t >= Bl) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = jt(new Uint8Array([0]), a, n);
    } else
      n = jt(this.pubKey, n);
    const r = Jc(Yh, this.chainCode, n), i = cy(r.slice(0, 32)), o = r.slice(32);
    if (!ir.utils.isValidPrivateKey(i))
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
        const a = Ft(this.privKey + i, ir.CURVE.n);
        if (!ir.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = ec.fromHex(this.pubKey).add(ec.fromPrivateKey(i));
        if (a.equals(ec.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Vr(s);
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
    return zt(n, 33), jt(tc(t), new Uint8Array([this.depth]), tc(this.parentFingerprint), tc(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function q_(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Cs(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Qo(e, ...t) {
  if (!q_(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function ob(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Cs(e.outputLen), Cs(e.blockLen);
}
function id(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function G_(e, t) {
  Qo(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Mi(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Ic(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function An(e, t) {
  return e << 32 - t | e >>> t;
}
function sb(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Mf(e) {
  return typeof e == "string" && (e = sb(e)), Qo(e), e;
}
function dy(e) {
  return typeof e == "string" && (e = sb(e)), Qo(e), e;
}
function Z_(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let ab = class {
};
function cb(e) {
  const t = (r) => e().update(Mf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class db extends ab {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, ob(t);
    const r = Mf(n);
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
    this.oHash.update(o), Mi(o);
  }
  update(t) {
    return id(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    id(this), Qo(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const lb = (e, t, n) => new db(e, t).update(n).digest();
lb.create = (e, t) => new db(e, t);
function Y_(e, t, n, r) {
  ob(e);
  const i = Z_({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (Cs(o), Cs(s), Cs(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = dy(t), d = dy(n), l = new Uint8Array(s), u = lb.create(e, c), f = u._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: l, PRF: u, PRFSalt: f };
}
function X_(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Mi(i), n;
}
function J_(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = Y_(e, t, n, r);
  let d;
  const l = new Uint8Array(4), u = Ic(l), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const w = s.subarray(h, h + a.outputLen);
    u.setInt32(0, p, !1), (d = c._cloneInto(d)).update(l).digestInto(f), w.set(f.subarray(0, w.length));
    for (let g = 1; g < i; g++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < w.length; m++)
        w[m] ^= f[m];
    }
  }
  return X_(a, c, s, d, f);
}
function Q_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function eA(e, t, n) {
  return e & t ^ ~e & n;
}
function tA(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let ub = class extends ab {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ic(this.buffer);
  }
  update(t) {
    id(this), t = Mf(t), Qo(t);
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
    id(this), G_(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Mi(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    Q_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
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
]), nc = /* @__PURE__ */ BigInt(2 ** 32 - 1), ly = /* @__PURE__ */ BigInt(32);
function nA(e, t = !1) {
  return t ? { h: Number(e & nc), l: Number(e >> ly & nc) } : { h: Number(e >> ly & nc) | 0, l: Number(e & nc) | 0 };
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
const uy = (e, t, n) => e >>> n, fy = (e, t, n) => e << 32 - n | t >>> n, io = (e, t, n) => e >>> n | t << 32 - n, oo = (e, t, n) => e << 32 - n | t >>> n, rc = (e, t, n) => e << 64 - n | t >>> n - 32, ic = (e, t, n) => e >>> n - 32 | t << 64 - n;
function nr(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const iA = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), oA = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, sA = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), aA = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, cA = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), dA = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, lA = /* @__PURE__ */ Uint32Array.from([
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
let uA = class extends ub {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Kr[0] | 0, this.B = Kr[1] | 0, this.C = Kr[2] | 0, this.D = Kr[3] | 0, this.E = Kr[4] | 0, this.F = Kr[5] | 0, this.G = Kr[6] | 0, this.H = Kr[7] | 0;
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
      Hr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Hr[u - 15], p = Hr[u - 2], h = An(f, 7) ^ An(f, 18) ^ f >>> 3, w = An(p, 17) ^ An(p, 19) ^ p >>> 10;
      Hr[u] = w + Hr[u - 7] + h + Hr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = An(a, 6) ^ An(a, 11) ^ An(a, 25), p = l + f + eA(a, c, d) + lA[u] + Hr[u] | 0, w = (An(r, 2) ^ An(r, 13) ^ An(r, 22)) + tA(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    Mi(Hr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Mi(this.buffer);
  }
};
const fb = rA([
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
].map((e) => BigInt(e))), fA = fb[0], pA = fb[1], Ur = /* @__PURE__ */ new Uint32Array(80), Lr = /* @__PURE__ */ new Uint32Array(80);
class hA extends ub {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = wt[0] | 0, this.Al = wt[1] | 0, this.Bh = wt[2] | 0, this.Bl = wt[3] | 0, this.Ch = wt[4] | 0, this.Cl = wt[5] | 0, this.Dh = wt[6] | 0, this.Dl = wt[7] | 0, this.Eh = wt[8] | 0, this.El = wt[9] | 0, this.Fh = wt[10] | 0, this.Fl = wt[11] | 0, this.Gh = wt[12] | 0, this.Gl = wt[13] | 0, this.Hh = wt[14] | 0, this.Hl = wt[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: l, Fh: u, Fl: f, Gh: p, Gl: h, Hh: w, Hl: g } = this;
    return [t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, g];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, l, u, f, p, h, w, g) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = l | 0, this.Fh = u | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = w | 0, this.Hl = g | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Ur[x] = t.getUint32(n), Lr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const b = Ur[x - 15] | 0, A = Lr[x - 15] | 0, B = io(b, A, 1) ^ io(b, A, 8) ^ uy(b, A, 7), H = oo(b, A, 1) ^ oo(b, A, 8) ^ fy(b, A, 7), L = Ur[x - 2] | 0, $ = Lr[x - 2] | 0, N = io(L, $, 19) ^ rc(L, $, 61) ^ uy(L, $, 6), F = oo(L, $, 19) ^ ic(L, $, 61) ^ fy(L, $, 6), I = sA(H, F, Lr[x - 7], Lr[x - 16]), P = aA(I, B, N, Ur[x - 7], Ur[x - 16]);
      Ur[x] = P | 0, Lr[x] = I | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: l, Eh: u, El: f, Fh: p, Fl: h, Gh: w, Gl: g, Hh: m, Hl: v } = this;
    for (let x = 0; x < 80; x++) {
      const b = io(u, f, 14) ^ io(u, f, 18) ^ rc(u, f, 41), A = oo(u, f, 14) ^ oo(u, f, 18) ^ ic(u, f, 41), B = u & p ^ ~u & w, H = f & h ^ ~f & g, L = cA(v, A, H, pA[x], Lr[x]), $ = dA(L, m, b, B, fA[x], Ur[x]), N = L | 0, F = io(r, i, 28) ^ rc(r, i, 34) ^ rc(r, i, 39), I = oo(r, i, 28) ^ ic(r, i, 34) ^ ic(r, i, 39), P = r & o ^ r & a ^ o & a, _ = i & s ^ i & c ^ s & c;
      m = w | 0, v = g | 0, w = p | 0, g = h | 0, p = u | 0, h = f | 0, { h: u, l: f } = nr(d | 0, l | 0, $ | 0, N | 0), d = a | 0, l = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const S = iA(N, I, _);
      r = oA(S, $, F, P), i = S | 0;
    }
    ({ h: r, l: i } = nr(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = nr(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = nr(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l } = nr(this.Dh | 0, this.Dl | 0, d | 0, l | 0), { h: u, l: f } = nr(this.Eh | 0, this.El | 0, u | 0, f | 0), { h: p, l: h } = nr(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: w, l: g } = nr(this.Gh | 0, this.Gl | 0, w | 0, g | 0), { h: m, l: v } = nr(this.Hh | 0, this.Hl | 0, m | 0, v | 0), this.set(r, i, o, s, a, c, d, l, u, f, p, h, w, g, m, v);
  }
  roundClean() {
    Mi(Ur, Lr);
  }
  destroy() {
    Mi(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const yA = /* @__PURE__ */ cb(() => new uA()), wA = /* @__PURE__ */ cb(() => new hA());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const gA = (e) => e[0] === "あいこくしん";
function pb(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function hb(e) {
  const t = pb(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function yb(e) {
  Qo(e, 16, 20, 24, 28, 32);
}
const mA = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([yA(e)[0] >> t << t]);
};
function wb(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Qa.chain(Qa.checksum(1, mA), Qa.radix2(11, !0), Qa.alphabet(e));
}
function gb(e, t) {
  const { words: n } = hb(e), r = wb(t).decode(n);
  return yb(r), r;
}
function bA(e, t) {
  return yb(e), wb(t).encode(e).join(gA(t) ? "　" : " ");
}
function vA(e, t) {
  try {
    gb(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const kA = (e) => pb("mnemonic" + e);
function xA(e, t = "") {
  return J_(wA, hb(e).nfkd, kA(t), { c: 2048, dkLen: 64 });
}
const es = `abandon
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
`), $o = "bitcoin-address-types-v1", br = 20, mb = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), Ai = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), bb = [16, 20, 24, 28, 32], SA = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function hn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function $n(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function Df(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= br) throw new Error("invalid protected HD account");
  return e;
}
function vb(e) {
  const t = hn(e), n = Df(t.account);
  if (t.chain === "bitcoin") {
    if ($n(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if ($n(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Ws(e, t, n = "p2tr") {
  if (Df(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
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
  const n = Ge(e);
  if (t ? !It.utils.isValidPublicKey(n, !1) : !Se.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Wi(e) {
  const t = hn(e);
  if ($n(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== $o || !Array.isArray(t.accounts) || t.accounts.length !== br) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: $o, accounts: t.accounts.map((n, r) => {
    const i = hn(n);
    if ($n(i, SA), Df(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: dr(i.evm), bitcoin: dr(i.bitcoin), solana: dr(i.solana, !0), bitcoin_p2pkh: dr(i.bitcoin_p2pkh), bitcoin_p2wpkh: dr(i.bitcoin_p2wpkh) };
  }) };
}
function _A(e) {
  if (!bb.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(mb), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function kb(e) {
  const t = e[29];
  if (!bb.includes(t) || e.length !== 95 + t || mb.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function AA(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(Ai.length + 64);
  return t.set(Ai), t.set(e, Ai.length), t;
}
function xb(e) {
  if (e.length === Ai.length + 64 && Ai.every((n, r) => n === e[r]))
    return e.slice(Ai.length, Ai.length + 64);
  const t = kb(e);
  return t.entropy.fill(0), t.seed;
}
function Iu(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Sb(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function EA(e) {
  return bA(e, es);
}
function _b(e, t) {
  const n = Sb(e), r = gb(n, es);
  try {
    return { entropy: r, seed: xA(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Ab(e, t) {
  let n = mu(wu, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = mu(wu, n.subarray(32), i);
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
function IA(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Vr.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function py(e, t, n) {
  const r = vb(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return IA(e, Ws(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Ab(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function qs(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Vr.fromMasterSeed(e);
  try {
    return Array.from({ length: br }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return Z(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = Ab(e, r);
      try {
        return { account: r, evm: i(Ws("evm", r)), bitcoin: i(Ws("bitcoin", r)), solana: Z(It.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function Gd(e) {
  const t = Ge(dr(e.evm)), n = Z(Zc(Se.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = Z(Zc(new TextEncoder().encode(n))), i = (d) => If(se(Ge(dr(d)))), o = Ge(dr(e.bitcoin)).slice(1), s = BigInt(`0x${Z(Mr.utils.taggedHash("TapTweak", o))}`);
  if (s >= Se.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = Se.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(Se.Point.BASE.multiply(s));
  if (c.equals(Se.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, l) => parseInt(r[l], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: D_(se).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: sy.encode("bc", [0, ...sy.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: ay.encode("bc", [1, ...ay.toWords(c.toBytes(!0).slice(1))]),
    solana: nb.encode(Ge(dr(e.solana, !0)))
  };
}
function Ff(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return Z(se(new TextEncoder().encode(t)));
}
function od(e) {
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
  return r(t, 1), hn(t);
}
function Ei(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function PA(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  Ei(e.nonce, [12]), Ei(e.ciphertext, [112, 127, 131, 135, 139, 143]), Ei(t.dek_nonce, [12]), Ei(t.wrapped_dek, [48]);
}
const hy = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function TA(e) {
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
          if (!Object.hasOwn(hy, u)) return !1;
          l = hy[u];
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
const Ko = "hpke-x25519-hkdfsha256-aes256gcm-v1", Eb = "avault:blind-box:v1", CA = "avault:blind-box:aad:v1", Gs = "machine-aesgcm-v1", Zd = 1, OA = 2, RA = "avault:passkey-probe-salt:v1\0", BA = "avault:passkey-probe-fp:v1\0", Yd = "ecdsa-secp256k1-recoverable", Zs = "ed25519", sd = "ecdsa-secp256k1-der", jf = "schnorr-secp256k1-bip340", Ys = "schnorr-secp256k1-bip341-keypath", _e = 32, Kn = 12, Dn = 32, $A = "avault:protected-vmk:kek-passkey:v1", KA = "avibe:vault:root-unlock-proof-key:v1", HA = `avibe:vault:root-unlock-proof:v1
`, UA = /^[A-Za-z_][A-Za-z0-9_]*$/, LA = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, zA = "avault:protected-root-meta:v1", NA = new TextEncoder(), MA = new TextDecoder();
function Vf(e) {
  switch (e) {
    case Zs:
    case Yd:
    case sd:
    case jf:
    case Ys:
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
function Wf(e) {
  if (Vf(e), e === Zs) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function me(e, t = "bytes") {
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
function ct(e) {
  const t = me(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function De(e) {
  return NA.encode(e);
}
function Xs(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Xs).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Xs(t[n])}`).join(",")}}`;
}
function yn(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function J(e) {
  const t = me(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function j(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function Wt(e) {
  return Ge(e.startsWith("0x") ? e.slice(2) : e);
}
function yy(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? Wt(e) : j(e);
}
function DA(e) {
  return Z(me(e));
}
function ts(e, t = "bytes") {
  return me(e, t);
}
function ge(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function un(e) {
  e && new Uint8Array(e).fill(0);
}
async function Js(e, t, n, r) {
  let i, o, s, a;
  try {
    i = ct(e), o = ct(t), s = ct(n), a = r ? ct(r) : void 0;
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
    un(i), un(o), un(s), un(a);
  }
}
async function ka(e, t, n, r) {
  let i, o, s, a;
  try {
    i = ct(e), o = ct(t), s = ct(n), a = r ? ct(r) : void 0;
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
    un(i), un(o), un(s), un(a);
  }
}
async function FA(e, t, n, r) {
  let i, o, s;
  try {
    i = ct(e), o = ct(t), s = ct(n);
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
    un(i), un(o), un(s);
  }
}
async function Ib(e, t) {
  const n = me(e, "passkey PRF output");
  try {
    const r = me(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return ge(r, Dn, "passkey PRF salt"), await FA(n, r, De($A), _e);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function Qs() {
  return yn(_e);
}
function Pu() {
  return yn(Dn);
}
function Xd(e) {
  const t = me(e, "passkey PRF salt");
  try {
    return ge(t, Dn, "passkey PRF salt"), { prf: { eval: { first: ct(t) } } };
  } finally {
    t.fill(0);
  }
}
function je(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== Zd || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function Os(e, t, n) {
  let r, i, o;
  try {
    r = me(e, "VMK"), ge(r, _e, "VMK");
    const s = (n?.forbiddenNonces ?? []).map((d) => me(d, "forbidden nonce"));
    let a = yn(Kn);
    if (s.some((d) => te(d, a)) && (a = yn(Kn)), s.some((d) => te(d, a)))
      throw new Error("fresh passkey copy nonce collided with forbidden nonce");
    o = me(t.prfSalt, "passkey PRF salt"), ge(o, Dn, "passkey PRF salt"), i = await Ib(t.prfOutput, o);
    const c = await Js(i, a, r);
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
async function qf(e, t) {
  const n = me(e, "VMK");
  try {
    if (ge(n, _e, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    if (t.length > OA)
      throw new Error("too many protected unlock factors");
    if (t.length > 1) {
      const o = me(t[0].prfSalt, "passkey PRF salt");
      ge(o, Dn, "passkey PRF salt");
      const s = [];
      for (const a of t) {
        const c = me(a.prfSalt, "passkey PRF salt");
        if (ge(c, Dn, "passkey PRF salt"), !te(c, o))
          throw new Error("mismatched passkey PRF salt across copies");
        if (a.credentialId !== void 0) {
          const d = j(a.credentialId);
          if (d.length === 0) throw new Error("invalid passkey credential_id");
          if (s.some((l) => te(l, d)))
            throw new Error("duplicate passkey credential_id across copies");
          s.push(d);
        }
      }
    }
    const r = [], i = [];
    for (const o of t) {
      const s = await Os(n, o, { forbiddenNonces: i });
      i.push(j(s.nonce)), r.push(s);
    }
    return JSON.stringify({ v: Zd, copies: r });
  } finally {
    n.fill(0);
  }
}
class Pb extends Error {
  constructor() {
    super("passkey copy authentication failed"), this.name = "CopyDecryptAuthError";
  }
}
async function jA(e, t) {
  const n = j(e.prf_salt);
  if (t.prfSalt && J(t.prfSalt) !== e.prf_salt)
    throw n.fill(0), new Error("passkey PRF salt does not match copy");
  const r = j(e.nonce), i = j(e.wrapped), o = await Ib(t.prfOutput, n);
  try {
    return await ka(o, r, i);
  } catch (s) {
    throw typeof s == "object" && s !== null && s.name === "OperationError" ? new Pb() : s;
  } finally {
    o.fill(0), n.fill(0);
  }
}
function Jd(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  if (t.kind !== "passkey" || typeof t.prf_salt != "string" || typeof t.nonce != "string" || typeof t.wrapped != "string")
    return !1;
  try {
    return !(j(t.prf_salt).length !== Dn || j(t.nonce).length !== Kn || j(t.wrapped).length !== _e + 16 || t.credential_id !== void 0 && t.credential_id !== null && t.credential_id !== "" && (typeof t.credential_id != "string" || j(t.credential_id).length === 0));
  } catch {
    return !1;
  }
}
function VA(e) {
  if (!Jd(e)) return !1;
  const t = e;
  return !(t.credential_id !== void 0 && (typeof t.credential_id != "string" || t.credential_id.length === 0));
}
function WA(e, t) {
  if (e.length <= 1) return !1;
  const n = e[t];
  if (!Jd(n)) return !0;
  const r = j(n.prf_salt), i = [j(n.nonce)], o = typeof n.credential_id == "string" && n.credential_id.length > 0, s = o ? [j(n.credential_id)] : [];
  for (let a = 0; a < e.length; a++) {
    if (a === t) continue;
    const c = e[a];
    if (!VA(c)) return !0;
    const d = j(c.prf_salt);
    if (!te(d, r)) return !0;
    const l = j(c.nonce);
    if (i.some((u) => te(u, l))) return !0;
    if (i.push(l), c.credential_id !== void 0) {
      const u = j(c.credential_id);
      if (s.some((f) => te(f, u))) return !0;
      s.push(u);
    } else
      return !0;
  }
  return !o;
}
function wy(e, t) {
  if (!(typeof e.credential_id != "string" || e.credential_id.length === 0 || !t.credentialId && t.credentialIdBytes === void 0))
    try {
      const n = j(e.credential_id), r = t.credentialIdBytes !== void 0 ? me(t.credentialIdBytes, "credentialId") : j(t.credentialId);
      return n.length === 0 || r.length === 0 ? void 0 : te(r, n);
    } catch {
      return;
    }
}
async function Tb(e, t) {
  const n = je(e), r = [], i = [], o = [];
  for (const [d, l] of n.copies.entries())
    typeof l != "object" || l === null || l.kind !== "passkey" || (wy(l, t) === !0 ? r.push(d) : l.credential_id ? o.push(d) : i.push(d));
  let s = !1, a = null, c = !1;
  for (const d of [...r, ...i, ...o]) {
    const l = n.copies[d];
    try {
      const u = await jA(l, t);
      try {
        return ge(u, _e, "VMK"), {
          vmk: u,
          copyIndex: d,
          ...typeof l.credential_id == "string" && l.credential_id.length > 0 ? { credentialId: l.credential_id } : {},
          otherCopyCorrupt: WA(n.copies, d)
        };
      } catch (f) {
        throw u.fill(0), f;
      }
    } catch (u) {
      if (u instanceof Pb && Jd(l)) {
        s = !0;
        const f = wy(l, t);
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
    throw new y(l, void 0, !1, d);
  }
  throw new Error("no protected VMK copy could be unwrapped");
}
async function ur(e, t) {
  return (await Tb(e, t)).vmk;
}
function Cb(e, t) {
  const n = me(e, "passkey probe salt");
  let r;
  try {
    ge(n, Dn, "passkey probe salt");
    const i = De(RA), o = new Uint8Array(i.length + n.length);
    let s;
    try {
      o.set(i, 0), o.set(n, i.length), s = se(o);
    } finally {
      o.fill(0);
    }
    if (t !== void 0 && (r = me(t, "VMK PRF salt"), ge(r, Dn, "VMK PRF salt"), te(n, r) || te(s, r)))
      throw s.fill(0), new Error("passkey probe salt collides with VMK PRF salt");
    return s;
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function qA(e, t, n) {
  const r = typeof e == "string" ? j(e) : me(e, "credentialId"), i = me(t, "evalProbe"), o = me(n, "prfProbeOut"), s = De(BA);
  let a;
  try {
    if (r.length === 0 || r.length > 4294967295)
      throw new Error("credentialId must be non-empty");
    if (ge(i, Dn, "evalProbe"), o.length === 0)
      throw new Error("prfProbeOut must be non-empty");
    a = new Uint8Array(s.length + 4 + r.length + i.length + o.length);
    let c = 0;
    return a.set(s, c), c += s.length, new DataView(a.buffer, a.byteOffset + c, 4).setUint32(0, r.length, !1), c += 4, a.set(r, c), c += r.length, a.set(i, c), c += i.length, a.set(o, c), Z(se(a));
  } finally {
    a?.fill(0), o.fill(0), i.fill(0);
  }
}
function GA(e, t, n, r) {
  try {
    if (typeof e != "string" || !/^[0-9a-f]{64}$/.test(e))
      return !1;
    const i = qA(t, n, r);
    return te(Ge(i), Ge(e));
  } finally {
    r instanceof Uint8Array && r.fill(0);
  }
}
function Yr(e) {
  const t = [];
  for (const n of je(e).copies)
    Jd(n) && t.push({
      prfSalt: j(n.prf_salt),
      ...typeof n.credential_id == "string" && n.credential_id.length > 0 ? { credentialId: n.credential_id } : {}
    });
  return t;
}
function Ob(e) {
  const t = { ...je(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return Z(se(De(Xs(t))));
}
async function Rb(e, t) {
  if (typeof t != "string" || !/^[0-9a-f]{64}$/.test(t))
    throw new Error("rootSha256 must be 64 lowercase hex characters");
  const n = me(e, "VMK");
  try {
    ge(n, _e, "VMK");
    const r = await crypto.subtle.importKey("raw", ct(n), "HKDF", !1, ["deriveKey"]), i = await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(0),
        info: De(KA)
      },
      r,
      { name: "HMAC", hash: "SHA-256", length: 256 },
      !1,
      ["sign"]
    ), o = await crypto.subtle.sign("HMAC", i, ct(De(HA + t)));
    return new Uint8Array(o);
  } finally {
    n.fill(0);
  }
}
async function ZA(e, t) {
  const n = Ob(t);
  let r;
  try {
    return r = await Rb(e, n), { rootSha256: n, rootUnlockProof: Z(r) };
  } finally {
    r?.fill(0);
  }
}
async function YA(e, t) {
  const n = Ob(t);
  let r;
  try {
    return r = await Rb(e, n), { rootSha256: n, rollbackClearCommitment: Z(se(r)) };
  } finally {
    r?.fill(0);
  }
}
function ea(e, t) {
  const n = je(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function Gf(e) {
  const t = je(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function Zf(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Wi(e.hd);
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
    return t === "ed25519" && Qf(e.publicKey), {
      kind: "keypair",
      public_key: e.publicKey.toLowerCase(),
      ...t === "ed25519" ? { curve: t } : {}
    };
  }
  throw new Error("unsupported protected record kind");
}
function XA(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return Wi(t);
  if (t.curve !== void 0 && t.curve !== "ed25519")
    throw new Error("protected record metadata curve is invalid");
  if (t.kind === "static") {
    if (t.curve !== void 0) throw new Error("static protected records cannot carry a curve");
    return { kind: "static" };
  }
  if (t.kind === "keypair")
    return Zf({ kind: "keypair", publicKey: t.public_key, curve: t.curve });
  throw new Error("protected record metadata kind is invalid");
}
function kn(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Wi(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function Qd(e) {
  return De(
    Xs({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Xr(e.name) : gr(e.name),
      scheme: e.scheme ?? Gs,
      version: e.version ?? Zd,
      record: Zf(e) ?? null
    })
  );
}
async function Ri(e, t, n) {
  const r = me(t, "VMK"), i = yn(_e);
  let o;
  try {
    ge(r, _e, "VMK"), o = me(e, "value");
    const s = Qd(n), a = yn(Kn), c = await Js(i, a, o, s), d = yn(Kn), l = await Js(r, d, i, s);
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
async function Yf(e, t, n) {
  const r = me(t, "VMK");
  try {
    ge(r, _e, "VMK");
    const i = await ka(
      r,
      j(e.dek_nonce),
      j(e.wrapped_dek),
      Qd(n)
    );
    try {
      return ge(i, _e, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function JA(e, t, n, r) {
  let i, o, s;
  try {
    i = me(t, "old VMK"), o = me(n, "new VMK"), ge(i, _e, "old VMK"), ge(o, _e, "new VMK");
    const a = j(e.dek_nonce);
    ge(a, Kn, "DEK nonce");
    const c = j(e.wrapped_dek);
    ge(c, _e + 16, "wrapped DEK");
    const d = Qd(r);
    s = await ka(i, a, c, d), ge(s, _e, "DEK");
    let l = yn(Kn);
    if (te(l, a) && (l = yn(Kn)), te(l, a))
      throw new Error("fresh DEK nonce collided with previous nonce");
    const u = await Js(o, l, s, d);
    return {
      dek_nonce: J(l),
      wrapped_dek: J(u)
    };
  } finally {
    s?.fill(0), i?.fill(0), o?.fill(0);
  }
}
async function Gt(e, t, n) {
  const r = await Yf(e, t, n);
  try {
    return await ka(
      r,
      j(e.nonce),
      j(e.ciphertext),
      Qd(n)
    );
  } finally {
    r.fill(0);
  }
}
function Bi(e, t, n) {
  const r = je(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== Gs)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? Zf(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: Gs,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function Tt(e) {
  const t = TA(e.wrap_meta), n = je(t ? od(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : od(e.wrap_meta);
    PA(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = XA(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function Bb(e) {
  const t = { ...je(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, De(Xs({ domain: zA, vault: t }));
}
async function Ho(e, t, n, r) {
  const i = (r?.forbiddenNonces ?? []).map((a) => me(a, "forbidden root_meta nonce"));
  let o = yn(Kn);
  for (let a = 0; a < 8 && i.some((c) => te(c, o)); a++)
    o = yn(Kn);
  if (i.some((a) => te(a, o)))
    throw new Error("fresh root_meta nonce collided with forbidden nonce");
  const s = De(JSON.stringify(t));
  try {
    const a = await Js(e, o, s, Bb(n));
    return { v: 1, nonce: J(o), ciphertext: J(a) };
  } finally {
    s.fill(0);
  }
}
async function Fn(e, t) {
  const n = je(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await ka(t, j(n.nonce), j(n.ciphertext), Bb(e));
  try {
    const i = JSON.parse(MA.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function Uo(e, t) {
  const n = je(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function $b() {
  return new i2({
    kem: new h2(),
    kdf: new o2(),
    aead: new N1()
  });
}
function Xf(e) {
  return j(typeof e == "string" ? e : e.public_key);
}
async function Kb(e) {
  const t = await crypto.subtle.digest("SHA-256", ct(e));
  return Z(new Uint8Array(t));
}
async function QA(e) {
  return Kb(Xf(e));
}
function eE(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function tE(e) {
  const t = eE(e), n = Xf(t);
  if (ge(n, _e, "avault public key"), await Kb(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function nE(e, t, n) {
  const r = $b(), i = Xf(t);
  if (ge(i, _e, "avault public key"), typeof t != "string" && t.fingerprint && await QA(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? De(e) : me(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: De(Eb) },
      s,
      Lb(n)
    );
    return {
      scheme: Ko,
      enc: J(new Uint8Array(a.enc)),
      ct: J(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function Hb() {
  const e = $b(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  ge(r, _e, "standard upgrade public key");
  const i = J(r), o = Z(new Uint8Array(await crypto.subtle.digest("SHA-256", ct(r)))), s = async (a, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (a.scheme !== Ko)
      throw new Error("unsupported blind-box scheme");
    const d = j(a.enc), l = j(a.ct), u = await e.open(
      {
        recipientKey: n,
        enc: ct(d),
        info: De(Eb)
      },
      ct(l),
      ct(Lb(c))
    );
    return new Uint8Array(u);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(a, c, d) {
      const l = await lE(c, d, r);
      return s(a, l);
    },
    async openKeypairRaw(a, c, d, l, u) {
      const f = await fE(
        c,
        d,
        l,
        u,
        r
      );
      return s(a, f);
    },
    async openHdSeedRaw(a, c, d, l) {
      const u = await hE(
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
function Xr(e) {
  if (typeof e != "string" || !UA.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function gr(e) {
  if (typeof e != "string" || !LA.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function an(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function Jf(e) {
  const t = typeof e == "string" ? Wt(e) : me(e, "digest");
  return ge(t, _e, "digest"), t;
}
function rE(e) {
  const t = typeof e == "string" ? Wt(e) : me(e, "private key");
  try {
    if (ge(t, _e, "private key"), !Se.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Jr(e, t) {
  return typeof e == "string" ? Wt(e) : me(e, t);
}
function Wr(e) {
  const t = Jr(e, "operation hash");
  return ge(t, _e, "operation hash"), t;
}
function ad(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Ub(e, t) {
  const n = ad(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function iE(e) {
  return Ub(e, "approval expiry");
}
function gy(e) {
  const t = me(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: ad(e.expiresAtUnix, "approval expiry") };
}
function Dt(e, t) {
  const n = me(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function oE(e) {
  switch (e.purpose) {
    case "seal":
      return sE(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: gr(e.name),
        requestId: an(e.requestId, "request id"),
        operationHash: Wr(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Xr(e.name),
        requestId: an(e.requestId, "request id"),
        curve: vr(e.curve),
        operationHash: Wr(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Xr(e.name),
        requestId: an(e.requestId, "request id"),
        operationHash: Wr(e.operationHash)
      };
    case "agent-deliver": {
      const t = gy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: gr(e.name),
        grantId: an(e.grantId, "grant id"),
        ttlSecs: ad(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Wr(e.operationHash)
      };
    }
    case "agent-sign": {
      Wf(e.signScheme);
      const t = gy({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Xr(e.name),
        grantId: an(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: Jf(e.digest),
        ttlSecs: ad(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Wr(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function sE(e) {
  return { purpose: "seal", name: gr(e) };
}
async function aE(e) {
  const t = Wr(e.operationHash), n = await cE(e.name, e.ttlSecs);
  if (Z(t) !== Z(n))
    throw new Error("operation hash does not match release operation fields");
}
async function el(e) {
  const t = [];
  for (const n of e)
    Dt(t, typeof n == "string" ? De(n) : me(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function cE(e, t) {
  return el(["agent-deliver", gr(e), Ub(t, "ttl seconds")]);
}
async function dE(e, t, n) {
  const r = typeof n == "string" ? j(n) : me(n, "recipient public key");
  return ge(r, _e, "recipient public key"), el([
    "standard-reveal",
    an(e, "request id"),
    gr(t),
    r
  ]);
}
async function lE(e, t, n) {
  const r = gr(t), i = an(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await dE(
      i,
      r,
      n
    )
  };
}
async function uE(e, t, n, r, i) {
  const o = vr(n), s = Jr(r, "expected public key");
  ge(s, o === "ed25519" ? 32 : 33, "expected public key");
  const a = typeof i == "string" ? j(i) : me(i, "recipient public key");
  return ge(a, _e, "recipient public key"), el([
    "standard-upgrade-keypair",
    an(e, "request id"),
    Xr(t),
    o,
    s,
    a
  ]);
}
async function fE(e, t, n, r, i) {
  const o = Xr(t), s = an(e, "request id"), a = vr(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: s,
    curve: a,
    operationHash: await uE(
      s,
      o,
      a,
      r,
      i
    )
  };
}
async function pE(e, t, n, r) {
  const i = Jr(n.evm, "expected account0 evm public key"), o = Jr(n.bitcoin, "expected account0 bitcoin public key"), s = Jr(n.solana, "expected account0 solana public key");
  ge(i, 33, "expected account0 evm public key"), ge(o, 33, "expected account0 bitcoin public key"), ge(s, 32, "expected account0 solana public key");
  const a = typeof r == "string" ? j(r) : me(r, "recipient public key");
  return ge(a, _e, "recipient public key"), el([
    "standard-upgrade-hd-seed",
    an(e, "request id"),
    Xr(t),
    "hd-seed",
    i,
    o,
    s,
    a
  ]);
}
async function hE(e, t, n, r) {
  const i = Xr(t), o = an(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await pE(
      o,
      i,
      n,
      r
    )
  };
}
function Lb(e) {
  const t = oE(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...De(CA)];
  return Dt(o, De(t.purpose)), Dt(o, De(t.name)), Dt(o, De(Gs)), Dt(o, new Uint8Array([Zd])), Dt(o, n ? De(n.grantId) : r ? De(r.requestId) : i), Dt(o, i), Dt(
    o,
    t.purpose === "agent-sign" ? De(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? De(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? De("hd-seed") : i
  ), Dt(o, t.purpose === "agent-sign" ? Jf(t.digest) : i), Dt(o, n ? me(n.approvalNonce, "approval nonce") : i), Dt(o, n ? iE(n.approvalExpiresAtUnix) : i), Dt(
    o,
    n ? Wr(n.operationHash) : r ? Wr(r.operationHash) : i
  ), new Uint8Array(o);
}
async function yE(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (gr(r.name) !== gr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await aE(i);
  const o = await tE(n), s = await Yf(e, t, r);
  try {
    return await nE(s, o, i);
  } finally {
    s.fill(0);
  }
}
function wE(e = "secp256k1") {
  if (vr(e) === "ed25519") {
    const n = It.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: Z(It.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = Se.utils.randomSecretKey();
  return { privateKey: t, publicKey: Z(Se.getPublicKey(t, !0)) };
}
function my(e) {
  return Wt(e.toString(16).padStart(_e * 2, "0"));
}
function ta(e, t, n, r = {}) {
  if (Wf(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = rE(e);
  let o;
  try {
    const s = Jf(t);
    if (n === Yd) {
      const a = Se.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: Z(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === sd)
      return {
        scheme: n,
        signature: Z(Se.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === jf) {
      o = r.schnorrAuxRand !== void 0 ? Jr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(_e)), ge(o, _e, "schnorr aux randomness");
      const a = Mr.sign(s, i, o);
      if (!Mr.verify(a, s, Mr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: Z(a), recovery_id: null };
    }
    if (n === Ys) {
      const a = Se.getPublicKey(i, !0), c = ep(a.slice(1));
      let d = BigInt(`0x${Z(i)}`);
      a[0] === 3 && (d = ks - d);
      const l = BigInt(`0x${Z(Mr.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (l >= ks) throw new Error("invalid taproot tweak");
      let u = (d + l) % ks;
      if (u === 0n) throw new Error("invalid taproot signing key");
      let f = my(u);
      try {
        c.toBytes(!0)[0] === 3 && (u = ks - u, f.fill(0), f = my(u)), o = r.schnorrAuxRand !== void 0 ? Jr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(_e)), ge(o, _e, "schnorr aux randomness");
        const p = Mr.sign(s, f, o);
        if (!Mr.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: Z(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function gE(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (Wf(i), vr(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await Gt(e, t, n);
  try {
    if (Z(Se.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return ta(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function cd(e, t) {
  const n = Pf(t), r = Jr(e, "Ed25519 seed");
  try {
    ge(r, _e, "Ed25519 seed");
    const i = It.sign(n, r);
    if (!It.verify(i, n, It.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: Zs, signature: Z(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function Qf(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = Wt(e);
  if (!It.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function mE(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = Pf(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  Qf(n.publicKey);
  const o = await Gt(e, t, n);
  try {
    if (ge(o, _e, "Ed25519 seed"), Z(It.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return cd(o, i);
  } finally {
    o.fill(0);
  }
}
function dd(e) {
  return Db(Qf(e));
}
function zb(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return It.verify(yy(e.signature), De(e.message), yy(t.publicKey));
}
function Nb(e) {
  const t = Wt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && Se.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && Se.utils.isValidPublicKey(t))
    return Se.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const bE = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", vE = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", kE = 1, xE = 734539939, ks = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function SE(e) {
  return If(se(e));
}
function Mb(e) {
  const t = se(se(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), Db(n);
}
function Db(e) {
  let t = BigInt(`0x${Z(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = bE[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function _E(e) {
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
function AE(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function EE(e, t, n) {
  const r = AE(e).concat(t), i = _E(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function IE(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function Tu(e, t, n) {
  const r = t === 0 ? kE : xE, i = [t].concat(IE(n, 8, 5));
  return `${e}1${i.concat(EE(e, i, r)).map((o) => vE[o]).join("")}`;
}
function Fb(e) {
  const t = e.toLowerCase(), n = Z(Zc(De(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function ep(e) {
  const t = BigInt(`0x${Z(Mr.utils.taggedHash("TapTweak", e))}`);
  if (t >= ks) throw new Error("invalid taproot tweak");
  const n = Se.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(Se.Point.BASE.multiply(t));
  if (r.equals(Se.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function jb(e) {
  return ep(Nb(e).slice(1)).toBytes(!0).slice(1);
}
function Qr(e) {
  const t = Nb(e), n = Se.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = Zc(r), o = SE(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = ep(a);
  return {
    eth: `0x${Fb(Z(i.slice(-20)))}`,
    btc_legacy: Mb(s),
    btc_segwit: Tu("bc", 0, o),
    btc_taproot: Tu("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const tp = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let Cu = { ...tp };
function PE(e) {
  return e === 300 || e === 600 || e === 1800 ? e : tp.windowSeconds;
}
function TE(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new y("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function np(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new y("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new y("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: TE(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function CE(e) {
  if (typeof e != "object" || e === null) return { ...tp };
  const t = e;
  return {
    windowSeconds: PE(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function rp(e) {
  return Cu = CE(e), Cu;
}
function pt() {
  return { ...Cu };
}
const OE = "avibe-vault-lock:v1:", Y = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let pr = null, Lo = null, $i = null, na = null, Ou = null, mr = 0;
const ld = /* @__PURE__ */ new Set(), Rs = /* @__PURE__ */ new Set();
let ho = 0, Vb = null;
const Ru = /* @__PURE__ */ new Set();
function tl(e) {
  return Ru.add(e), () => {
    Ru.delete(e);
  };
}
function Wb(e) {
  for (const t of Ru)
    try {
      t(e);
    } catch {
    }
}
function RE(e) {
  Vb = e;
}
function by() {
  return Y.vmk ? "unlocked" : Y.wrapMeta ? "locked" : "needs-setup";
}
function qb(e) {
  Vb?.({
    state: by(),
    ...pr !== null && by() === "unlocked" ? { expiresAt: pr } : {},
    reason: e
  });
}
function ip() {
  $i !== null && (clearTimeout($i), $i = null);
}
function zo() {
  na?.close(), na = null, Ou = null;
}
function BE(e) {
  const t = { scopeId: e };
  Rs.add(t), nl(e);
  let n = !1;
  return () => {
    n || (n = !0, Rs.delete(t), !Y.vmk && Rt.size === 0 && Rs.size === 0 && zo());
  };
}
function Gb(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function $E(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function op(e) {
  const t = je(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Gb(t.vault_user_handle) : `wrap-${$E(e)}`;
}
function KE(e) {
  return Gb(e);
}
function nl(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    zo();
    return;
  }
  const t = `${OE}${e}`;
  Ou !== t && (zo(), Ou = t, na = new BroadcastChannel(t), na.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && Ut({ broadcast: !1, reason: "manual-lock" });
  });
}
function HE() {
  Y.scopeId && (nl(Y.scopeId), na?.postMessage({ type: "lock", scopeId: Y.scopeId }));
}
function Cn() {
  return new Error("vault-operation-aborted");
}
function Zb(e = {}) {
  mr += 1;
  for (const t of ld)
    t.abort(Cn());
  ld.clear();
  for (const [t, n] of Rt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(Cn()), Rt.delete(t));
}
function At(e) {
  const t = { ...je(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function Rn(e, t) {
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
function oi(e, t) {
  return Rn(At(e), At(t));
}
function xo(e) {
  return ra(), !Y.vmk || !Y.wrapMeta ? !1 : oi(Y.wrapMeta, e);
}
const Rt = /* @__PURE__ */ new Map();
function Yb(e) {
  if (Rt.size === 0) return;
  const t = At(e);
  for (const [n, r] of Rt)
    Rn(r.root, t) || n.abort(Cn());
}
function ns(e, t = {}) {
  ra();
  const n = At(e);
  if (Y.wrapMeta && !Rn(At(Y.wrapMeta), n) || (Jt(e), !Y.wrapMeta || !Rn(At(Y.wrapMeta), n))) throw Cn();
  for (const d of Rt.keys()) d.abort(Cn());
  Rt.clear();
  const r = ++ho, i = mr, o = t.surviveAutoLock === !0, s = o ? vy() : Bu(), a = vy(), c = new AbortController();
  return Rt.set(c, { root: n, surviveAutoLock: o }), nl(Y.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (ra(), c.signal.aborted || r !== ho || !o && i !== mr || !o && s !== Bu() || !Y.wrapMeta || !Rn(At(Y.wrapMeta), n)) throw Cn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== ho ? !1 : Xb(i, n, d),
    release: (d = {}) => {
      const l = !d.completed && !c.signal.aborted && r === ho && a && !Y.vmk && Y.freshSetup && Y.wrapMeta !== null && Rn(At(Y.wrapMeta), n);
      Rt.delete(c), c.abort(Cn()), l && Jb(), !Y.vmk && Rt.size === 0 && Rs.size === 0 && zo();
    }
  };
}
function Xb(e, t, n = {}) {
  return e !== mr || !Y.vmk || !Y.wrapMeta || !Rn(At(Y.wrapMeta), t) ? !1 : (Ut(n), !0);
}
function Jb() {
  Y.wrapMeta = null, Y.freshSetup = !1, Y.scopeId = null;
}
function UE(e = {}) {
  Y.vmk?.fill(0), Y.vmk = null, pr = null, Lo = null, ip(), !e.preserveLockChannel && Rs.size === 0 && zo(), Y.freshSetup && !e.preserveFreshSetupRoot && Jb();
}
function LE() {
  return pr !== null && Date.now() >= pr;
}
function ra() {
  return Y.vmk && LE() ? (Ut({ broadcast: !1, reason: "auto-lock" }), !1) : Y.vmk !== null;
}
function Qb(e) {
  const t = setTimeout(() => {
    $i !== t || Lo !== e || e.epoch !== mr || !Y.vmk || ($i = null, Ut({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  $i = t;
}
function e0(e, t = pt()) {
  if (!Y.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return pr = Date.now() + n, Lo = { epoch: mr, expiresAt: pr, pendingCommits: 0 }, ip(), Qb(Lo), qb(e), pr;
}
function zE() {
  const e = Lo;
  if (!Y.vmk || !e) return () => {
  };
  e.pendingCommits += 1, ip();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Lo !== e || e.epoch !== mr || !Y.vmk || e.pendingCommits !== 0 || $i !== null))) {
      if (e.expiresAt <= Date.now()) {
        Ut({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      Qb(e);
    }
  };
}
function NE(e) {
  if (e instanceof y && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function ME(e) {
  if (e.signal.aborted || e.epoch !== mr || !Y.vmk)
    throw Cn();
}
async function qi(e, t = {}) {
  if (!ra() || !Y.vmk || !Y.wrapMeta)
    throw new Error("vault-locked");
  const n = Y.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : At(t.expectedWrapMeta);
  if (r !== void 0 && !Rn(At(n), r)) throw Cn();
  const i = new Uint8Array(Y.vmk), o = mr, s = ho, a = new AbortController();
  ld.add(a), r !== void 0 && Rt.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => ME(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const l = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && e0("renew"), c.assertCurrent(), t.beforeSuccess && (d = zE(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), l;
  } catch (l) {
    throw NE(l) || (r !== void 0 ? !a.signal.aborted && s === ho && Xb(o, r, { broadcast: !0, reason: "manual-lock" }) : Ut({ broadcast: !0, reason: "manual-lock" })), l;
  } finally {
    d?.(), ld.delete(a), Rt.delete(a), i.fill(0);
  }
}
function Bu() {
  return Y.vmk !== null && Y.freshSetup;
}
function vy() {
  return Y.freshSetup && Y.wrapMeta !== null;
}
function t0(e) {
  Zb(), Wb({ kind: "commit", wrapMeta: e.wrapMeta }), Y.vmk?.fill(0), Y.vmk = e.vmk, Y.wrapMeta = e.wrapMeta, Y.freshSetup = e.freshSetup, Y.scopeId = e.scopeId, nl(e.scopeId);
  const t = { state: "unlocked", expiresAt: e0("unlock", e.policy) };
  if (e.onCommitted) {
    const n = ns(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function n0(e, t) {
  e.broadcast && HE();
  const n = e.reason === "auto-lock", r = n && Y.freshSetup && [...Rt.values()].some((i) => i.surviveAutoLock);
  return Zb({ preserveAutoLockOperations: n }), Wb(t), UE({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && Rt.size > 0
  }), qb(e.reason ?? "manual-lock"), { state: "locked" };
}
function Ut(e = {}) {
  return n0(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function Jt(e) {
  ra();
  const t = e ? Gf(e) : void 0;
  if (t && Yb(t), Y.vmk)
    return {
      state: "unlocked",
      expiresAt: pr ?? void 0,
      ...Y.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = Y.wrapMeta !== null && Rn(At(Y.wrapMeta), At(t));
    Y.freshSetup && !n && (Y.freshSetup = !1), Y.wrapMeta = t, Y.scopeId = op(t);
  }
  return Y.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function sp(e) {
  const t = Gf(e), n = op(t), r = Y.wrapMeta !== null && Rn(At(Y.wrapMeta), At(t));
  return Yb(t), Y.freshSetup && !r && (Y.freshSetup = !1), Y.vmk && !r && n0({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), Y.wrapMeta = t, Y.scopeId = n, { wrapMeta: t, scopeId: n };
}
function DE() {
  Ut({ broadcast: !1, reason: "unload" }), zo();
}
const oc = "Avibe Vault", ky = "avibe-vault";
function Di(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function Zt(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function r0() {
  return Zt(crypto.getRandomValues(new Uint8Array(32)));
}
function i0(e) {
  try {
    return j(e);
  } catch {
    return null;
  }
}
function rl(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return Zt(ts(e));
  if (typeof e == "string") {
    const n = i0(e);
    return Zt(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return Zt(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function $l(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function FE(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = i0(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return Zt(n);
}
function jE(e) {
  const t = rl(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function ud(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Di(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: rl(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function xy(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Di(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function Sy(e) {
  return {
    ...Di(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function _y(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function Ay(e, t) {
  const n = Di(e) ?? {}, r = Di(n.prf) ?? {};
  return {
    ...n,
    prf: t ? { ...r, eval: { first: Zt(t) } } : r
  };
}
function Xe() {
  return window.location.hostname;
}
function ap(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : $l(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? $l(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Di(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: oc, id: e.rpId },
        user: {
          id: jE(e.vaultUserHandle),
          name: e.vaultUserHandle || ky,
          displayName: e.displayName || oc
        },
        challenge: r0(),
        pubKeyCredParams: xy(void 0),
        authenticatorSelection: Sy(void 0),
        extensions: Ay(void 0, e.prfSalt)
      }
    };
  const s = $l(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : oc,
        id: e.rpId
      },
      user: {
        id: FE(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || ky,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || oc
      },
      challenge: rl(n.challenge),
      pubKeyCredParams: xy(n.pubKeyCredParams),
      authenticatorSelection: Sy(n.authenticatorSelection),
      extensions: Ay(n.extensions, e.prfSalt),
      ...ud(n.excludeCredentials) ? { excludeCredentials: ud(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ..._y(n.attestation) ? { attestation: _y(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function cp(e, t) {
  try {
    const n = j(e), r = j(t);
    return n.byteLength > 0 && te(n, r);
  } catch {
    return !1;
  }
}
function VE(e) {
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
function o0(e, t) {
  const n = e.filter(VE);
  if (n.length === 0) throw new Error("passkey-not-configured");
  if (t !== void 0) {
    const s = n.find(
      (a) => a.credentialId !== void 0 && cp(a.credentialId, t)
    );
    if (!s)
      throw new Error("passkey-preferred-credential-not-found");
    return {
      prfSalt: s.prfSalt,
      allowCredentials: [
        {
          type: "public-key",
          id: Zt(j(s.credentialId))
        }
      ]
    };
  }
  const r = n[0].prfSalt, i = [], o = [];
  for (const s of n) {
    if (!te(s.prfSalt, r) || !s.credentialId) continue;
    const a = j(s.credentialId);
    i.some((c) => te(c, a)) || (i.push(a), o.push({
      type: "public-key",
      id: Zt(a)
    }));
  }
  return {
    prfSalt: r,
    ...o.length > 0 ? { allowCredentials: o } : {}
  };
}
function WE(e, t, n) {
  const r = {
    challenge: Zt(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: Zt(j(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function qE(e, t = Xe()) {
  const n = Di(e);
  if (!n) throw new Error("webauthn assertion options are missing");
  const r = typeof n.rpId == "string" ? n.rpId : typeof n.rp_id == "string" ? n.rp_id : void 0;
  if (r && r !== t)
    throw new Error("webauthn rpId does not match sandbox host");
  return {
    challenge: rl(n.challenge),
    rpId: t,
    userVerification: "required",
    ...ud(n.allowCredentials) ? { allowCredentials: ud(n.allowCredentials) } : {},
    ...typeof n.timeout == "number" ? { timeout: n.timeout } : {}
  };
}
function dp(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function s0(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function a0(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...s0(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function rs(e) {
  const t = e.response;
  return {
    ...s0(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
function c0(e) {
  const n = (typeof e?.getClientExtensionResults == "function" ? e.getClientExtensionResults() : void 0)?.prf?.results?.first;
  if (!n) return null;
  const r = ts(n, "passkey PRF output");
  return r.byteLength === 0 ? null : r;
}
function d0(e) {
  const t = c0(e);
  if (!t) throw new Error("passkey-prf-unavailable");
  return t;
}
const GE = /^[0-9a-f]{64}$/;
function Pc(e, t, n, r) {
  if (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e))
    throw new y("invalid_payload", `${r} must be canonical base64`);
  const i = j(e);
  if (i.byteLength < t || i.byteLength > n || J(i) !== e)
    throw new y("invalid_payload", `${r} length or padding is invalid`);
  return i;
}
function $u(e, t) {
  if (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new y("invalid_payload", `${t} must be a plain object`);
  return e;
}
function fd(e, t) {
  const n = $u(e, "prfProbe"), r = Object.keys(n), i = ["probeSalt", "expectedByCredential"], o = ["probeSalt", "expectedByCredential", "vmkPrfSalt"];
  if (i.some((f) => !Object.hasOwn(n, f)) || r.some((f) => !o.includes(f)))
    throw new y("invalid_payload", "prfProbe has missing or unexpected fields");
  const s = Pc(n.probeSalt, 32, 32, "prfProbe.probeSalt");
  let a;
  n.vmkPrfSalt !== void 0 && (a = Pc(n.vmkPrfSalt, 32, 32, "prfProbe.vmkPrfSalt"));
  let c;
  try {
    c = Cb(s, a);
  } catch {
    throw new y("invalid_payload", "prfProbe salt collides with VMK PRF salt");
  } finally {
    s.fill(0), a?.fill(0), c?.fill(0);
  }
  const d = $u(n.expectedByCredential, "prfProbe.expectedByCredential"), l = Object.entries(d);
  if (l.length > 32)
    throw new y("invalid_payload", "prfProbe.expectedByCredential exceeds bound");
  const u = {};
  for (const [f, p] of l) {
    if (Pc(f, 1, 1023, "prfProbe credentialId"), !t.some((h) => cp(h, f)))
      throw new y("invalid_payload", "prfProbe credentialId is not in authorized factors");
    if (typeof p != "string" || !GE.test(p))
      throw new y("invalid_payload", "prfProbe fingerprint must be 64 lowercase hex characters");
    u[f] = p;
  }
  return {
    probeSalt: n.probeSalt,
    expectedByCredential: u,
    ...n.vmkPrfSalt !== void 0 ? { vmkPrfSalt: n.vmkPrfSalt } : {}
  };
}
function l0(e) {
  return Cb(
    j(e.probeSalt),
    e.vmkPrfSalt ? j(e.vmkPrfSalt) : void 0
  );
}
function u0(e, t, n, r) {
  const i = p0(e) ?? is(t).authFlags;
  if (i?.uv === !1)
    throw new y("passkey_uv_missing", void 0, !1, {
      auth_flags: i,
      factor_match: "matched"
    });
  const o = Object.entries(n.expectedByCredential).find(
    ([c]) => cp(c, t.rawId)
  );
  if (!o)
    return { status: "skipped", credentialId: t.rawId };
  const s = c0(e);
  return s ? { status: GA(o[1], t.rawId, r, s) ? "matched" : "drifted", credentialId: t.rawId } : { status: "unavailable", credentialId: t.rawId };
}
function ZE(e) {
  const t = $u(e, "prfProbeResult");
  if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "status") || !Object.hasOwn(t, "credentialId"))
    throw new y("authorization_result_invalid", "prfProbe result shape is invalid");
  const { status: n, credentialId: r } = t;
  if (n !== "matched" && n !== "drifted" && n !== "unavailable" && n !== "skipped")
    throw new y("authorization_result_invalid", "prfProbe status is invalid");
  return Pc(r, 1, 1023, "prfProbeResult.credentialId"), { status: n, credentialId: r };
}
function f0(e) {
  if (e.byteLength < 33) return;
  const t = e[32];
  return { up: (t & 1) !== 0, uv: (t & 4) !== 0, be: (t & 8) !== 0, bs: (t & 16) !== 0 };
}
function p0(e) {
  try {
    const t = e.response.authenticatorData;
    return !(t instanceof ArrayBuffer) && !ArrayBuffer.isView(t) ? void 0 : f0(ts(t));
  } catch {
    return;
  }
}
function is(e) {
  const t = e.rawId;
  try {
    const n = e.response.authenticatorData, r = typeof n == "string" ? f0(j(n)) : void 0;
    return { credentialId: t, ...r ? { authFlags: r, uv: r.uv } : {} };
  } catch {
    return { credentialId: t };
  }
}
async function No(e, t, n, r) {
  const i = o0(e, r), o = {
    challenge: r0(),
    rpId: t,
    userVerification: "required",
    extensions: Xd(i.prfSalt),
    ...i.allowCredentials ? { allowCredentials: i.allowCredentials } : {}
  }, s = await navigator.credentials.get(
    dp(o, n)
  );
  if (!s) throw new Error("passkey-cancelled");
  const a = d0(s);
  try {
    const c = J(s.rawId), d = p0(s);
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
async function pd(e, t, n, r, i, o) {
  const s = o0(e, o), a = {
    challenge: Zt(n),
    rpId: t,
    userVerification: "required",
    extensions: Xd(s.prfSalt),
    ...s.allowCredentials ? { allowCredentials: s.allowCredentials } : {}
  };
  i !== void 0 && (a.timeout = i);
  const c = await navigator.credentials.get(
    dp(a, r)
  );
  if (!c) throw new Error("passkey-cancelled");
  const d = rs(c);
  return {
    prfOutput: d0(c),
    prfSalt: s.prfSalt,
    ...is(d),
    assertion: d
  };
}
async function YE(e, t, n, r) {
  const i = dp(WE(e, t, n), r);
  let o;
  try {
    o = await navigator.credentials.get(i);
  } catch (s) {
    throw new Error(hd(s) ? "passkey-cancelled" : "passkey-verification-failed");
  }
  if (!o) throw new Error("passkey-cancelled");
}
async function XE(e) {
  const t = await navigator.credentials.get({
    publicKey: qE(e)
  });
  if (!t) throw new Error("passkey-cancelled");
  return rs(t);
}
const JE = /ancestor|not the same as its|cross-?origin|different origin/i;
function lp(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function QE(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function h0(e) {
  const t = lp(e);
  return t === "SecurityError" || t === "NotSupportedError" || JE.test(QE(e));
}
function hd(e) {
  return lp(e) === "NotAllowedError" && !h0(e);
}
function y0(e) {
  return lp(e) === "InvalidStateError";
}
function up(e) {
  const { options: t, challengeId: n } = ap(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), s = a0(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
class Tc extends y {
  createdCredentialId;
  constructor(t) {
    super("passkey_prf_unavailable", "passkey-prf-unavailable"), this.name = "PasskeyPrfUnavailableError", t && (this.createdCredentialId = t);
  }
}
class w0 extends y {
  fromInvalidState = !0;
  constructor() {
    super("passkey_same_store_blocked", "a passkey for this vault already exists in this authenticator"), this.name = "PasskeyInvalidStateError";
  }
}
function eI(e) {
  if (typeof e != "object" || e === null) return;
  const t = e.createdCredentialId;
  return typeof t == "string" && t.length > 0 ? t : void 0;
}
function tI(e) {
  return e instanceof w0 || typeof e == "object" && e !== null && e.fromInvalidState === !0 || y0(e);
}
function nI(e, t) {
  if (!t || t.length === 0) return;
  const n = [...e.excludeCredentials ?? []], r = n.map((i) => ts(i.id, "excludeCredentials.id"));
  for (const i of t)
    !(i instanceof Uint8Array) || i.byteLength === 0 || r.some((o) => te(o, i)) || (r.push(new Uint8Array(i)), n.push({ type: "public-key", id: Zt(i) }));
  n.length > 0 && (e.excludeCredentials = n);
}
async function Ey(e) {
  const { options: t, challengeId: n } = ap({
    rpId: e.rpId,
    vaultUserHandle: e.vaultUserHandle,
    displayName: e.displayName,
    authzCreationOptions: e.authzCreationOptions,
    prfSalt: e.prfSalt
  });
  nI(t, e.extraExcludeCredentialIds);
  let r;
  try {
    r = await navigator.credentials.create({
      publicKey: t,
      ...e.abortSignal ? { signal: e.abortSignal } : {}
    });
  } catch (d) {
    throw y0(d) ? new w0() : d;
  }
  if (!r) throw new Error("passkey-cancelled");
  const i = J(r.rawId), o = a0(r), s = n ? { challenge_id: n, credential: o } : o, a = typeof r.getClientExtensionResults == "function" ? r.getClientExtensionResults() : void 0, c = a?.prf?.results?.first;
  if (c) {
    const d = ts(c, "passkey PRF output");
    if (d.byteLength === 0) throw new Tc(i);
    return { credentialId: i, authzRegistration: s, prfOutput: d, prfSalt: e.prfSalt };
  }
  if (a?.prf?.enabled === !1)
    throw new Tc(i);
  try {
    const d = await No([{ credentialId: i, prfSalt: e.prfSalt }], e.rpId, e.abortSignal);
    return { credentialId: i, authzRegistration: s, prfOutput: d.prfOutput, prfSalt: d.prfSalt };
  } catch (d) {
    throw d instanceof Error && d.message === "passkey-prf-unavailable" ? new Tc(i) : (d instanceof Error && (d.createdCredentialId = i), d);
  }
}
const Ku = {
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
let yd = "en";
function rI(e) {
  return e === "zh" ? "zh" : "en";
}
function iI(e) {
  const t = rI(e);
  return t === yd ? !1 : (yd = t, !0);
}
function xa() {
  return yd;
}
function oI(e) {
  return typeof e == "string" && Object.hasOwn(Ku.en, e);
}
function ee(e, t = {}) {
  const n = Ku[yd], r = Ku.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function sI(e) {
  return JSON.stringify(e ?? {});
}
function Iy(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function de(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = sI(n), e.textContent = ee(t, n);
}
function $e(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function aI(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = ee(n, Iy(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = ee(n, Iy(t.dataset.i18nPlaceholderParams)));
  });
}
function g0(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function On(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Mt(e, t, n = "mono") {
  const r = On("div", "review-field"), i = On("span", "review-label");
  de(i, e);
  const o = On("div", "review-value"), s = On("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? $e(s, t) : de(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function sc(e, t) {
  const n = On("p", t);
  return de(n, e), n;
}
function cI(e, t) {
  $e(e, "");
  const { target: n } = t, r = On("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? sc("policyDowngrade.standardWarning", "review-warning") : sc("policyDowngrade.protectedNotice", "review-info"));
  const i = On("div", "review-summary");
  i.append(
    Mt("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Mt("policyDowngrade.key", n.name),
    Mt("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Mt("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Mt("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, sc("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = On("details", "review-details"), s = On("summary", "review-details-toggle");
  de(s, "policyDowngrade.details");
  const a = On("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(sc("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, l] of c) {
    const u = n.addresses[d];
    u !== null ? a.append(Mt(l, u)) : n.signerKind === "hd-seed" && a.append(Mt(l, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    Mt("policyDowngrade.recordId", n.secretId),
    Mt("policyDowngrade.identity", n.identitySha256),
    Mt("policyDowngrade.revision", t.change.revision),
    Mt("policyDowngrade.expires", t.expiresAt),
    Mt("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const m0 = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, fp = /^(?:0|[1-9][0-9]*)$/;
function b0(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Py(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = m0[t];
  if (!fp.test(e) || n === "base") return `${e} ${i}`;
  const s = `${b0(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const dI = 253402300799n;
function lI(e) {
  if (!fp.test(e) || e.length > 12 || BigInt(e) > dI) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const wd = 8, gd = 6, Ty = 28;
function Cy(e, t) {
  if (!t || e.length <= wd + gd + 2) {
    const r = ve("span", "review-mono");
    return $e(r, e), r;
  }
  const n = ve("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, $e(n, `${e.slice(0, wd)}…${e.slice(-gd)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), $e(n, e));
  }), n;
}
function ve(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const uI = "http://www.w3.org/2000/svg";
function ac(e, t) {
  const n = document.createElementNS(uI, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function Oy() {
  const e = ac("svg", {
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
    ac("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    ac("path", { d: "M12 9v4.5" }),
    ac("path", { d: "M12 17h.01" })
  ), e;
}
function fI(e) {
  if (!e.notes?.length) return null;
  const t = ve("span", "review-notes");
  for (const n of e.notes) {
    const r = ve("span", "review-note");
    typeof n == "string" ? de(r, n) : de(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function Kl(e, t = "review-label") {
  const n = ve(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return de(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function pI(e, t) {
  const n = ve("button", "review-copy");
  return n.type = "button", de(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), de(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => de(n, "review.copied"), r);
  }), n;
}
function cc(e, t = !1) {
  if (e.heading) return Kl(e, "review-subheading");
  const n = ve("div", e.raw ? "review-field review-field-raw" : "review-field"), r = fI(e);
  if (e.raw) {
    const c = ve("div", "review-raw-head"), d = ve("pre", "review-raw");
    return $e(d, e.value), c.append(Kl(e)), r && c.append(r), c.append(pI(d, e.value)), n.append(c, d), n;
  }
  const i = ve("div", "review-value"), o = e.decimals !== void 0 && fp.test(e.value) ? b0(e.value, e.decimals) : null, s = e.time ? lI(e.value) : null, a = t && e.shownAs ? 0 : e.native ? Py(e.value, e.native, e.unit).length : o !== null || e.time ? Ty + 1 : t && e.elide && e.value.length > wd + gd + 2 ? wd + gd + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= Ty && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = ve("span", "review-word");
    de(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = ve("span", "review-mono");
    $e(c, Py(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = ve("span", "review-mono");
    $e(c, o);
    const d = ve("span", "review-exact");
    de(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = ve("span", "review-mono");
    $e(c, s ?? e.value);
    const d = ve("span", "review-exact");
    s === null ? de(d, "review.time.noDate") : de(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Cy(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = ve("span", "review-mono review-secondary");
    $e(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = ve("span", "review-arrow");
    $e(c, "→"), i.append(c, Cy(e.to, t));
  }
  return r && i.append(r), n.append(Kl(e), i), n;
}
function Ry(e, t, n) {
  const r = ve("section", "review-group"), i = ve("h2", "review-group-title");
  return de(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function hI(e, t, n = {}) {
  $e(e, "");
  const r = ve("div", "review"), i = ve("div", "review-heading"), o = ve("p", "review-kind");
  if (de(o, t.kind), i.append(o), n.session) {
    const l = ve("p", "review-session"), u = ve("span", "review-session-label");
    de(u, "context.session");
    const f = ve("span", "review-session-value");
    $e(f, n.session), l.append(u, f), i.append(l);
  }
  r.append(i);
  for (const l of t.warnings ?? []) {
    const u = ve("p", "review-warning"), f = ve("span", "review-warning-text");
    de(f, l), u.append(Oy(), f), r.append(u);
  }
  if (t.undecoded) {
    const l = ve("p", "review-notice"), u = ve("span", "review-notice-text");
    de(u, "sign.blindNotice"), l.append(Oy(), u), r.append(l);
  }
  const s = ve("div", "review-summary");
  s.append(...t.summary.map((l) => cc(l, !0)), cc(t.signer, !0)), r.append(s);
  const a = ve("details", "review-details"), c = ve("summary", "review-details-toggle");
  de(c, "review.details");
  const d = ve("div", "review-details-body");
  t.details.forEach((l, u) => {
    const f = l.fields.map((p) => cc(p));
    d.append(Ry(l.title, l.index, u === 0 ? [cc(t.signer), ...f] : f));
  }), n.rows && d.append(Ry("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function st(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function md(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && st(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || st(`${n}.${i} is not a review field`);
  return r;
}
function Ii(e, t, n) {
  return (!oI(e) || !e.startsWith(`${t}.`)) && st(`${n} must be a ${t} translation key`), e;
}
function Hu(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && st(`${t} must be a non-negative integer`), e;
}
function xs(e, t) {
  return Array.isArray(e) || st(`${t} must be a list`), e;
}
const yI = 4096, wI = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function Hl(e, t) {
  const n = md(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Hu(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > yI : !wI.test(n.name))) && st(`${t}.name is not a valid field name`), typeof n.value != "string" && st(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(m0, n.native) && st(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && st(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && st(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && st(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && st(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && st(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && st(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : Ii(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && st(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && st(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && st(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : xs(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return Ii(s, "review.note", c);
    const d = md(s, ["key", "count"], c), l = Hu(d.count, `${c}.count`);
    return l === void 0 && st(`${c}.count is required`), { key: Ii(d.key, "review.note", `${c}.key`), count: l };
  });
  return {
    label: Ii(n.label, "review.field", `${t}.label`),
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
function v0(e) {
  const t = md(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && st("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : xs(t.warnings, "review.warnings").map((r, i) => Ii(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: Ii(t.kind, "review.kind", "review.kind"),
    signer: Hl(t.signer, "review.signer"),
    summary: xs(t.summary, "review.summary").map((r, i) => Hl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: xs(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = md(r, ["title", "index", "fields"], o), a = Hu(s.index, `${o}.index`);
      return {
        title: Ii(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: xs(s.fields, `${o}.fields`).map((c, d) => Hl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function k0(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function gI(e, t) {
  $e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", $e(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const s of t.target.fields) {
      const a = document.createElement("span");
      a.className = "compact-field-chip", $e(a, s), o.append(a);
    }
    n.append(o);
  }
  e.append(n);
}
function x0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function mI(e, t) {
  $e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", $e(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const s = document.createElement("span");
  s.className = "compact-field-chip", de(s, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(s), n.append(o), e.append(n);
}
function en(e) {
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
const bI = 512, S0 = "avibe-vault-signed-context-replay:v2", vI = "avibe-vault-signed-context-replay:v2", kI = "avibe-vault-signed-context-replay:v2", fn = /* @__PURE__ */ new Map();
let By = !1, Ss = null;
function rn(e) {
  return typeof e == "object" && e !== null;
}
function sr(e, t) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ps(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Ul(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new y("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function xI(e, t) {
  if (e !== "static" && e !== "keypair") throw new y("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function SI(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new y("invalid_payload", "context purpose is invalid");
  return e;
}
function Uu(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new y("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function _I(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new y("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function pp(e, t) {
  if (!rn(e)) throw new y(t, "agent delivery context.release must be an object");
  return {
    name: sr(e.name, "context.release.name"),
    ttlSecs: Uu(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: _I(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Uu(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: sr(e.operationHash, "context.release.operationHash")
  };
}
function re(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(re).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${re(t[n])}`).join(",")}}`;
}
function hp(e) {
  const t = rn(e) ? e : null;
  if (!t) throw new y("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new y("invalid_payload", "context version must be 2");
  const n = SI(t.purpose);
  sr(t.requestId, "context.requestId"), t.grantId !== void 0 && ps(t.grantId, "context.grantId");
  const r = rn(t.display) ? t.display : null;
  if (!r) throw new y("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new y("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!rn(c)) throw new y("invalid_payload", `context.display.secrets[${d}] must be an object`);
    sr(c.name, `context.display.secrets[${d}].name`), xI(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && ps(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && ps(r.command, "context.display.command"), r.egress !== void 0 && ps(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!rn(i)) throw new y("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Ul(i.env, "context.display.source.env"), i.tags !== void 0 && Ul(i.tags, "context.display.source.tags"), i.skills !== void 0 && Ul(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Uu(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = rn(t.signature) ? t.signature : null;
  if (!o) throw new y("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new y("invalid_payload", "context signature alg must be ed25519");
  sr(o.keyId, "context.signature.keyId"), sr(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!rn(s)) throw new y("invalid_payload", "context.agent must be an object");
    const c = rn(s.publicKey) ? s.publicKey : null;
    if (!c) throw new y("invalid_payload", "context.agent.publicKey must be an object");
    sr(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && ps(c.fingerprint, "context.agent.publicKey.fingerprint"), sr(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = pp(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new y("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new y("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !rn(a))
    throw new y("invalid_payload", "context.release must be an object");
  return sr(t.expiresAt, "context.expiresAt"), t;
}
function il(e) {
  const { signature: t, ...n } = e;
  return re(n);
}
function yp(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new y("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new y("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function bd(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new y("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new y("context_expired", "signed context is expired", !0);
  if (!zb({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: il(e.context)
  })) throw new y("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && pp(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new y("context_expired", "signed release approval is expired", !0);
}
function wp(e) {
  for (const [t, n] of fn)
    n <= e && fn.delete(t);
}
function AI() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Mo() {
  return typeof window < "u";
}
function gp() {
  return new y("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function _0(e) {
  const t = AI();
  if (!t && e && Mo()) throw gp();
  return t;
}
function A0(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!rn(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function mp(e = Date.now(), t = !1) {
  wp(e);
  const n = _0(t);
  if (n)
    try {
      n.setItem(S0, JSON.stringify({ version: 2, entries: [...fn] }));
    } catch {
      if (t && Mo()) throw gp();
    }
}
function E0(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && fn.set(r, Math.max(fn.get(r) ?? 0, i));
  n && mp(t);
}
function bp() {
  if (!(Ss || typeof BroadcastChannel > "u"))
    try {
      Ss = new BroadcastChannel(vI), Ss.addEventListener("message", (e) => {
        const t = rn(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || E0(A0({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      Ss = null;
    }
}
function EI(e = Date.now()) {
  By || (bp(), I0(e, Mo()), By = !0);
}
function I0(e = Date.now(), t = !1) {
  bp();
  const n = _0(t);
  if (n)
    try {
      E0(A0(JSON.parse(n.getItem(S0) ?? "null"), e), e, !1), wp(e);
    } catch {
      if (t && Mo()) throw gp();
      mp(e);
    }
}
function II(e) {
  bp();
  try {
    Ss?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function PI() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function TI(e) {
  const t = PI();
  if (t) return await t.request(kI, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new y("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function P0(e, t) {
  EI(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new y("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  wp(t);
  for (const r of n.keys())
    if (fn.has(r))
      throw new y("context_replayed", "signed context requestId was already used", !0);
  if (fn.size + n.size > bI)
    throw new y("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function Do(e, t = Date.now()) {
  P0(e, t);
}
async function ia(e, t = Date.now()) {
  const n = [...e];
  await TI(() => {
    I0(t, Mo());
    const r = P0(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, fn.get(o));
    for (const [o, s] of r) fn.set(o, s);
    try {
      mp(t, Mo());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? fn.delete(s) : fn.set(s, a);
      throw o;
    }
    II([...r]);
  });
}
async function CI(e, t) {
  if (e.purpose !== "agent-deliver") throw new y("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new y("invalid_context", "agent delivery context is missing grantId");
  const n = pp(e.release, "invalid_context");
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
function OI(e) {
  if (!e.agent) throw new y("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new y("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function RI(e) {
  const t = e.map((n) => il(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(re(t))));
}
function $y(e) {
  return re(e.display);
}
function vp(e, t) {
  try {
    const n = vb(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== Ff(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Ws(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new y("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function ol(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await Gt(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = xb(n), py(r, e.identity.selection, (i) => {
      const o = Z(e.identity.selection.chain === "solana" ? It.getPublicKey(i) : Se.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new y("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new y("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && py(r, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (Z(Se.getPublicKey(d, !0)) !== a[c]) throw new y("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function BI(e) {
  return ol(e, (t) => e.payload.kind === "message" ? cd(t, e.payload.messageHex) : ta(t, e.payload.digest, e.request.scheme));
}
const Ky = "vault-standard-upgrade-key", $I = `avibe:vault:standard-upgrade-key:v1
`, Hy = "vault-standard-upgrade-key-verify", KI = "avibe:vault-standard-upgrade:key-proof:v1\0", Pi = 131072, HI = 300 * 1e3, Lu = /^[A-Za-z0-9_-]{1,80}$/, oa = /^[0-9a-f]{64}$/, UI = /^(02|03)[0-9a-f]{64}$/, LI = /^[0-9a-f]{64}$/, zI = /[\u0000-\u001f\u007f]/, Bs = /^[A-Za-z_][A-Za-z0-9_]*$/, NI = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Ue = null;
const Fo = /* @__PURE__ */ new Map();
let si = 0;
function fi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof y ? t : new y("authorization_cancelled", "upgrade key session cancelled", !0);
}
function Yt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new y("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Ue === e && (Ue = null), Fo.get(e.id) === e && Fo.delete(e.id);
  }
}
function kp(e = "upgrade key session cancelled") {
  for (const t of [...Fo.values()])
    Yt(t, e);
}
tl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Ue && (Ue.unlockingWrapMeta === null || !oi(Ue.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Yt(Ue, "vault root changed"));
    for (const r of [...Fo.values()])
      (!r.authorized || !oi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Yt(r, "vault root changed"));
    n && (si += 1);
    return;
  }
  si += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Ue && Yt(Ue, t), kp(t);
});
function Q(e) {
  throw new y("standard_upgrade_context_invalid", e);
}
function ft(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Q(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Q(`${n} has missing or unknown fields`), r;
}
function $s(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || zI.test(e)) && Q(`${t} must be a valid nonempty label`), e;
}
function cn(e, t) {
  return (typeof e != "string" || !Lu.test(e)) && Q(`${t} is not a valid ID`), e;
}
function dn(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Q("noncanonical base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && Q("base64 length or padding is invalid"), r;
}
function zu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Ks(e, t) {
  return (typeof e != "string" || !UI.test(e)) && Q(`${t} must be 66 lowercase hex compressed secp256k1`), Se.utils.isValidPublicKey(Ge(e)) || Q(`${t} is not a valid secp256k1 point`), e;
}
function vd(e, t) {
  return (typeof e != "string" || !LI.test(e)) && Q(`${t} must be 64 lowercase hex ed25519`), It.utils.isValidPublicKey(Ge(e), !1) || Q(`${t} is not a valid ed25519 point`), e;
}
function T0(e) {
  const t = $s(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && Q("upgrade expiry must be an exact UTC millisecond date"), t;
}
function cr(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function C0(e) {
  const t = new TextEncoder(), n = [];
  return cr(n, t.encode(e.ciphertext)), cr(n, t.encode(e.nonce)), cr(n, t.encode(e.wrap_meta)), Z(se(new Uint8Array(n)));
}
function MI(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function DI(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = Qr(Ks(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: dd(vd(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== br) && Q("context.expectedAccounts must have 20 accounts");
  const t = Gd(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function O0(e, t) {
  const n = Tt(e);
  if (j(e.nonce).length !== 12)
    throw new y("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = j(e.ciphertext);
  if (i.length < 16)
    throw new y("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = kn(t.name, n.recordMetadata);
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
  const s = Wi(n.recordMetadata);
  for (let a = 0; a < br; a += 1) {
    const c = s.accounts[a], d = t.expectedAccounts[a];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new y("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${a}`);
  }
  return n;
}
function Ll(e) {
  Lu.test(e.verifyChallengeId) || Q("invalid verifyChallengeId for proof message"), Lu.test(e.secretId) || Q("invalid secretId for proof message"), Bs.test(e.name) || Q("invalid secret name for proof message"), oa.test(e.proofNonceHex) || Q("invalid proofNonce for proof message"), oa.test(e.actualEnvelopeSha256Hex) || Q("invalid envelope digest for proof message"), MI(e.slot) || Q("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(KI), r = Array.from(n);
  return cr(r, t.encode(e.verifyChallengeId)), cr(r, t.encode(e.secretId)), cr(r, t.encode(e.name)), cr(r, Ge(e.proofNonceHex)), cr(r, Ge(e.actualEnvelopeSha256Hex)), cr(r, t.encode(e.slot)), new Uint8Array(r);
}
function FI(e, t) {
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
function jI(e) {
  return $I + re(e);
}
function xp(e) {
  return se(new TextEncoder().encode(jI(e)));
}
function ut(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || Q("invalid upgrade expiry"), r <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new y("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function R0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Pi) && Q("upgrade key context exceeds its size bound"), en(e);
    const i = ft(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Ky) && Q("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Q("upgrade origin or RP does not match this sandbox");
    const o = T0(i.expiresAt);
    dn(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !oa.test(i.recipientPublicKeySha256)) && Q("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = i.target;
    (!s || typeof s != "object" || Array.isArray(s)) && Q("target must be an object");
    const a = s.mode;
    let c;
    if (a === "keypair-secp256k1") {
      const p = ft(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = cn(p.secretId, "target.secretId"), w = $s(p.name, "target.name", 256);
      Bs.test(w) || Q("target.name must be a valid vault secret name");
      const g = Ks(p.expectedPublicKey, "target.expectedPublicKey"), m = Qr(g);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && Q("derived secp256k1 addresses are incomplete");
      const v = ft(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (v.eth !== m.eth || v.btc_legacy !== m.btc_legacy || v.btc_segwit !== m.btc_segwit || v.btc_taproot !== m.btc_taproot) && Q("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: h,
        name: w,
        mode: a,
        expectedPublicKey: g,
        addresses: {
          eth: m.eth,
          btc_legacy: m.btc_legacy,
          btc_segwit: m.btc_segwit,
          btc_taproot: m.btc_taproot
        }
      };
    } else if (a === "keypair-ed25519") {
      const p = ft(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = cn(p.secretId, "target.secretId"), w = $s(p.name, "target.name", 256);
      Bs.test(w) || Q("target.name must be a valid vault secret name");
      const g = vd(p.expectedPublicKey, "target.expectedPublicKey"), m = dd(g);
      ft(p.addresses, ["solana"], "target.addresses").solana !== m && Q("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: w, mode: a, expectedPublicKey: g, addresses: { solana: m } };
    } else if (a === "hd-seed") {
      const p = ft(
        s,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = cn(p.secretId, "target.secretId"), w = $s(p.name, "target.name", 256);
      Bs.test(w) || Q("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > br) && Q("target.enabledAccountCount must be an integer 1..20");
      const g = ft(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = Ks(g.evm, "target.expectedAccount0.evm"), v = Ks(g.bitcoin, "target.expectedAccount0.bitcoin"), x = vd(g.solana, "target.expectedAccount0.solana"), b = Qr(m).eth, A = Qr(v).btc_taproot;
      (!b || !A) && Q("derived account-0 addresses are incomplete");
      const B = dd(x), H = ft(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (H.eth !== b || H.btc_taproot !== A || H.solana !== B) && Q("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: w,
        mode: a,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: v, solana: x },
        account0Addresses: { eth: b, btc_taproot: A, solana: B }
      };
    } else
      Q("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && Q("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let l = "";
    const u = i.factors.map((p) => {
      const h = ft(p, ["factorId", "credentialId"], "factor"), w = cn(h.factorId, "factorId");
      dn(h.credentialId, 1, 1023);
      const g = h.credentialId;
      return (w <= l || d.has(g)) && Q("upgrade factors must have unique credentials and sorted unique IDs"), l = w, d.add(g), { factorId: w, credentialId: g };
    }), f = {
      v: 1,
      purpose: Ky,
      challengeId: cn(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: u
    };
    return new TextEncoder().encode(re(f)).length > Pi && Q("upgrade key context exceeds its UTF-8 size bound"), ut(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof y) throw r;
    Q("upgrade key context is not canonical JSON");
  }
}
function VI(e, t, n = Date.now()) {
  const r = ft(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = cn(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const o = R0(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function WI(e) {
  const t = ft(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = cn(t.upgradeSessionId, "upgradeSessionId"), r = cn(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const i = ft(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== Ko)
    throw new y("invalid_payload", "blindBox has unsupported scheme");
  return dn(i.enc, 32, 32), dn(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: Ko, enc: i.enc, ct: i.ct }
  };
}
function qI(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new y("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new y("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: cn(t.upgradeSessionId, "upgradeSessionId") };
}
function B0(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > Pi) && Q("verify payload exceeds size bound"), en(e);
    const i = ft(e, ["context", "stagedEnvelope"], "payload"), o = ft(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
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
    ], l = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], u = ft(a, [...d, ...l], "context");
    (u.v !== 1 || u.purpose !== Hy) && Q("unsupported verify context version or purpose"), (u.origin !== t.origin || u.rpId !== t.hostname) && Q("verify origin or RP does not match this sandbox");
    const f = cn(u.verifyChallengeId, "context.verifyChallengeId"), p = cn(u.secretId, "context.secretId"), h = $s(u.name, "context.name", 256);
    Bs.test(h) || Q("context.name must be a valid vault secret name"), (typeof u.proofNonce != "string" || !oa.test(u.proofNonce)) && Q("context.proofNonce must be 64 lowercase hex characters"), (typeof u.stagedEnvelopeSha256 != "string" || !oa.test(u.stagedEnvelopeSha256)) && Q("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const w = T0(u.expiresAt);
    if (ut(w, n, 33e4), C0(s) !== u.stagedEnvelopeSha256)
      throw new y("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, v, x;
    c === "keypair-secp256k1" ? m = Ks(u.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = vd(u.expectedPublicKey, "context.expectedPublicKey") : ((typeof u.enabledAccountCount != "number" || !Number.isInteger(u.enabledAccountCount) || u.enabledAccountCount < 1 || u.enabledAccountCount > br) && Q("context.enabledAccountCount must be an integer 1..20"), x = u.enabledAccountCount, v = Wi({ kind: "hd-seed", profile: $o, accounts: u.expectedAccounts }).accounts);
    const b = FI(c, x), A = u.slots;
    (!Array.isArray(A) || A.length !== b.length || !b.every((H, L) => A[L] === H)) && Q("context.slots do not match the closed verification slot allowlist for this key");
    const B = {
      v: 1,
      purpose: Hy,
      verifyChallengeId: f,
      secretId: p,
      name: h,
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
    return O0(s, B), {
      context: B,
      stagedEnvelope: s
    };
  } catch (r) {
    if (r instanceof y) throw r;
    Q("verify payload is not canonical JSON");
  }
}
function GI(e) {
  const t = ut(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(xp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(dn(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Hs(e, t) {
  try {
    const n = ft(e, ["id", "rawId", "type", "response"], "assertion"), r = dn(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== zu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Q("assertion does not identify a frozen factor");
    const i = ft(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = dn(i.clientDataJSON, 1, Pi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== zu(xp(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Q("assertion client data does not bind this upgrade key context");
    const a = dn(i.authenticatorData, 37, Pi), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Q("assertion RP or UP/UV flags are invalid"), dn(i.signature, 1, Pi), i.userHandle !== null && dn(i.userHandle, 0, Pi), ut(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_upgrade_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function ZI(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: GI(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Hs(rs(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = ut(e.expiresAt), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const s = dn(n.prfSalt, 16, 128), a = await pd(
    r.map((c) => ({ credentialId: c, prfSalt: s })),
    e.rpId,
    xp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Hs(a.assertion, e),
      prfOutput: J(a.prfOutput),
      prfSalt: J(a.prfSalt)
    };
  } finally {
    a.prfOutput.fill(0), s.fill(0);
  }
}
function YI() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${zu(e)}`;
}
function Sa() {
  si += 1, Ue && Yt(Ue, "vault locked"), kp("vault locked");
}
async function XI(e = Date.now()) {
  const t = ++si;
  Ue && Yt(Ue, "upgrade key session superseded");
  const n = await Hb();
  if (si !== t)
    throw n.destroy(), new y("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Ue && Yt(Ue, "upgrade key session superseded");
  const r = YI();
  return Ue = {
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
function _a(e, t = Date.now()) {
  if (!Ue || Ue.id !== e)
    throw new y("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Ue.createdAt > HI)
    throw si += 1, Yt(Ue, "upgrade key session expired"), new y("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Ue;
}
function JI(e, t = Date.now()) {
  return _a(e, t).controller.signal;
}
async function QI(e, t, n, r = Date.now()) {
  const i = _a(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function dc(e, t, n = Date.now()) {
  const r = _a(e, n);
  if (r.authorized !== null)
    throw new y("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new y(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function eP(e, t, n, r = Date.now()) {
  const i = _a(e, r);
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
async function tP(e) {
  const t = _a(e.upgradeSessionId, e.now);
  Ue = null, Fo.set(t.id, t);
  try {
    fi(t);
    const n = t.authorized;
    if (!n)
      throw new y("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!oi(e.wrapMeta, n.wrapMeta))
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
        ), fi(t), i.length !== 32 || !Se.utils.isValidSecretKey(i))
          throw new y("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const l = Z(Se.getPublicKey(i, !0));
        if (l !== r.expectedPublicKey)
          throw new y("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l }, f = await Ri(i, e.vmk, u);
        fi(t);
        const p = Bi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), fi(t), i.length !== 32)
          throw new y("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const l = Z(It.getPublicKey(i));
        if (l !== r.expectedPublicKey)
          throw new y("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const u = { name: r.name, kind: "keypair", publicKey: l, curve: "ed25519" }, f = await Ri(i, e.vmk, u);
        fi(t);
        const p = Bi(f, e.wrapMeta, u);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), fi(t), i.length !== 64)
        throw new y("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const s = qs(i);
      if (s[0].evm !== r.expectedAccount0.evm || s[0].bitcoin !== r.expectedAccount0.bitcoin || s[0].solana !== r.expectedAccount0.solana)
        throw new y("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = AA(i);
      const a = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: $o, accounts: s }
      }, c = await Ri(o, e.vmk, a);
      fi(t);
      const d = Bi(c, e.wrapMeta, a);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    Yt(t, "upgrade key session completed");
  }
}
function $0(e) {
  if (e === void 0) {
    si += 1, Ue && Yt(Ue, "upgrade key session cancelled"), kp("upgrade key session cancelled");
    return;
  }
  const t = Ue && Ue.id === e ? Ue : null, n = Fo.get(e) ?? null;
  !t && !n || (si += 1, t && Yt(t, "upgrade key session cancelled"), n && n !== t && Yt(n, "upgrade key session cancelled"));
}
function nP(e) {
  const t = NI.exec(e);
  t || Q(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function rP(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = C0(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new y("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const s = O0(n, t);
  if (!oi(s.vmkWrapMeta, i))
    throw new y("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const a = kn(t.name, s.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await Gt(s.sealed, r, a);
    try {
      if (p.length !== 32 || !Se.utils.isValidSecretKey(p))
        throw new y("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (Z(Se.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new y("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const w = {};
      for (const g of t.slots) {
        g !== "local:secp256k1:ecdsa" && g !== "local:secp256k1:taproot" && Q(`unsupported secp256k1 verification slot ${g}`);
        const m = Ll({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: g
        }), v = Z(se(m)), x = g === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        w[g] = ta(p, v, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await Gt(s.sealed, r, a);
    try {
      if (p.length !== 32)
        throw new y("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (Z(It.getPublicKey(p)) !== t.expectedPublicKey)
        throw new y("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const w = {};
      for (const g of t.slots) {
        g !== "local:ed25519" && Q(`unsupported ed25519 verification slot ${g}`);
        const m = Ll({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: g
        });
        w[g] = cd(p, Z(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: w };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new y("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = Wi(s.recordMetadata), l = await Gt(s.sealed, r, a);
  let u;
  try {
    u = xb(l);
    const p = qs(u);
    for (let h = 0; h < br; h += 1) {
      const w = p[h], g = d.accounts[h], m = c[h];
      if (w.evm !== g.evm || w.bitcoin !== g.bitcoin || w.bitcoin_p2pkh !== g.bitcoin_p2pkh || w.bitcoin_p2wpkh !== g.bitcoin_p2wpkh || w.solana !== g.solana || w.evm !== m.evm || w.bitcoin !== m.bitcoin || w.bitcoin_p2pkh !== m.bitcoin_p2pkh || w.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || w.solana !== m.solana)
        throw new y("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    l.fill(0), u?.fill(0);
  }
  Ff(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: w } = nP(p), g = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, v = m === "p2pkh" ? g.bitcoin_p2pkh : m === "p2wpkh" ? g.bitcoin_p2wpkh : g[h.chain], x = {
      selection: h,
      publicKey: v,
      path: Ws(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: g.bitcoin_p2pkh, p2wpkh: g.bitcoin_p2wpkh, p2tr: g.bitcoin } } : {}
    }, b = Ll({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await ol(
      { sealed: s.sealed, vmk: r, context: a, identity: x },
      (A) => w === "ed25519" ? cd(A, Z(b)) : ta(A, Z(se(b)), w)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function iP(e) {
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
function oP(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: DI(e)
  };
}
function K0(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: iP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function H0(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: oP(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function zl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", $e(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", $e(o, n), r.append(i, o), e.append(r);
}
function sP(e, t) {
  $e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", $e(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", de(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const a = document.createElement("span");
    a.className = "compact-field-chip", de(
      a,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(a);
  }
  n.append(i);
  const s = document.createElement("div");
  s.className = "compact-address-list", t.addresses.eth && zl(s, "ETH", t.addresses.eth), t.addresses.btc_taproot && zl(s, "BTC", t.addresses.btc_taproot), t.addresses.solana && zl(s, "SOL", t.addresses.solana), n.append(s), e.append(n);
}
const sa = "苹果「密码」", aa = "Apple Passwords";
function ai(e, t) {
  if (e !== void 0) {
    if (e === null || e === "unknown") return null;
    switch (e) {
      case "apple_passwords":
        return t === "zh" ? sa : aa;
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
function jo(e) {
  return typeof e != "string" || e.length === 0 ? !1 : Number.isFinite(Date.parse(e));
}
function aP(e, t) {
  return !jo(e) || !jo(t) ? !1 : new Date(e).toDateString() === new Date(t).toDateString();
}
function Nu(e, t, n = Date.now()) {
  const r = new Date(e), i = n - r.getTime() > 365 * 864e5, o = t === "zh" ? "zh-CN" : "en-US", s = new Intl.DateTimeFormat(o, {
    month: "long",
    day: "numeric",
    ...i ? { year: "numeric" } : {}
  }).format(r);
  return t === "zh" ? s.replace(/\d+/g, " $& ").trim() : s;
}
function kd(e, t) {
  const n = t === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(n, { hour: "numeric", minute: "2-digit" }).format(new Date(e));
}
function xd(e, t, n) {
  if (!t) return !1;
  const r = ai(e.providerId, n), i = ai(t.providerId, n);
  return r || i || !jo(e.createdAt) || !jo(t.createdAt) ? !1 : aP(e.createdAt, t.createdAt);
}
const cP = /^(?=[A-Za-z0-9])/, dP = /(?<=[A-Za-z0-9])$/;
function ca(e) {
  return e.replace(cP, " ").replace(dP, " ");
}
function Sd(e, t) {
  if (!e || e.providerId === void 0)
    return t === "zh" ? sa : aa;
  const n = ai(e.providerId, t);
  return n ? t === "zh" ? ca(n) : n : null;
}
function Cc(e) {
  return !e || e.providerId === void 0 || e.providerId === "apple_passwords";
}
function lP(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const i = ai(e.providerId, t);
  if (i) return i;
  if (!jo(e.createdAt))
    return t === "zh" ? "现有通行密钥" : "your existing passkey";
  const o = Nu(e.createdAt, t, r);
  return t === "zh" ? `${xd(e, n, t) ? `${o} ${kd(e.createdAt, t)} ` : o}建的通行密钥` : xd(e, n, t) ? `passkey created ${o} at ${kd(e.createdAt, t)}` : `passkey created ${o}`;
}
function U0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把通行密钥" : "the other passkey";
  const i = ai(e.providerId, t);
  if (i) return t === "zh" ? ca(i) : i;
  const o = lP(e, t, n, r);
  return t === "zh" ? `「${o}」` : `the ${o}`;
}
function Uy(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "旧通行密钥" : "the old passkey";
  const i = ai(e.providerId, t);
  return i ? t === "zh" ? `存在${ca(i)}里的那把` : `the passkey in ${i}` : U0(e, t, n, r);
}
function L0(e, t, n, r = Date.now()) {
  if (!e) return t === "zh" ? "另一把" : "the other passkey";
  const i = ai(e.providerId, t);
  return i ? t === "zh" ? ca(i) : i : jo(e.createdAt) ? t === "zh" ? xd(e, n, t) ? ` ${kd(e.createdAt, t)} 那把` : ca(`${Nu(e.createdAt, t, r)}那把`) : xd(e, n, t) ? `the ${kd(e.createdAt, t)} passkey` : `the ${Nu(e.createdAt, t, r)} passkey` : t === "zh" ? "另一把" : "the other passkey";
}
function Vo(e, t) {
  return Ke(`${ee("passkeyTwoKeys.step", { step: e })} · ${t}`);
}
function z0(e, t = {}) {
  if (e.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0);
    return {
      title: "passkeyTwoKeys.addTitle",
      subtitle: Vo(1, e.vaultHost),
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
    const n = xa(), r = t.twoKey ?? !!t.uiContext?.otherKey, i = t.uiContext?.targetKey, o = r ? t.uiContext?.otherKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0) : null, s = r ? Qe("passkeyTwoKeys.replaceStep1ConfirmTwo", {
      otherShort: L0(o ?? void 0, n, i)
    }) : "passkeyTwoKeys.replaceStep1ConfirmOne";
    return {
      title: "passkeyTwoKeys.replaceTitle",
      subtitle: Vo(1, e.vaultHost),
      confirmLabel: s,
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
function Mu(e, t = {}) {
  if (t.mode === "add") {
    const n = t.uiContext?.firstKey ?? (t.existingProviderId !== void 0 ? { providerId: t.existingProviderId === null ? void 0 : t.existingProviderId } : void 0), r = t.refusal === "legacy-apple-unconfirmed" && t.confirmAttemptId !== void 0;
    return {
      title: "passkeyTwoKeys.addStep2Title",
      subtitle: Vo(2, e),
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
      subtitle: Vo(2, e),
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
function uP(e, t = {}) {
  return {
    title: "passkeyTwoKeys.revokeTitle",
    subtitle: Ke(e),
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
function N0(e, t = {}) {
  return e.mode === "add" ? {
    title: "passkeyTwoKeys.addStep3Title",
    subtitle: Vo(3, e.vaultHost),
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
    subtitle: Vo(3, e.vaultHost),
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
function Ly(e) {
  return {
    title: e.outcome === "unknown" ? "passkeyTwoKeys.expiredUnknownTitle" : "passkeyTwoKeys.expiredTitle",
    subtitle: Ke(e.vaultHost),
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
function fP() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function lc(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", de(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? $e(o, n.raw) : de(o, n.key, n.params), r.append(i, o), e.append(r);
}
function He(e, t) {
  const n = document.createElement("p");
  return t && (n.className = t), "raw" in e ? $e(n, e.raw) : de(n, e.key, e.params), n;
}
function zy(e, t) {
  const n = document.createElement("details");
  n.className = "pk-two-details", t && (n.open = !0);
  const r = document.createElement("summary");
  de(r, "passkeyTwoKeys.otherPlacesSummary");
  const i = document.createElement("ul"), o = document.createElement("li"), s = document.createElement("span");
  s.className = "pk-two-details-lead", de(s, "passkeyTwoKeys.otherPlacesHardwareLead");
  const a = document.createElement("span");
  de(a, "passkeyTwoKeys.otherPlacesHardwareNote"), o.append(s, a);
  const c = document.createElement("li"), d = document.createElement("span");
  d.className = "pk-two-details-lead", de(d, "passkeyTwoKeys.otherPlacesOtherLead");
  const l = document.createElement("span");
  de(l, "passkeyTwoKeys.otherPlacesOtherNote"), c.append(d, l), i.append(o, c), n.append(r, i), e.append(n);
}
function Ny(e, t, n) {
  const r = xa(), i = Sd(t, r);
  if (Cc(t)) {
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
function My(e, t, n) {
  const r = xa(), i = Sd(n.stays, r), o = document.createElement("p");
  if (o.className = "pk-two-alert", o.setAttribute("role", "alert"), t === "held") {
    de(o, "passkeyTwoKeys.refusedHeld"), e.append(o);
    return;
  }
  if (t === "unsupported") {
    de(o, "passkeyTwoKeys.refusedUnsupported"), e.append(o), e.append(He({ key: "passkeyTwoKeys.refusedUnsupportedAside" }, "pk-two-aside"));
    return;
  }
  if (t === "legacy-apple-unconfirmed") {
    const a = r === "zh" ? sa : aa;
    de(
      o,
      n.mode === "add" ? "passkeyTwoKeys.legacyAppleErrorAdd" : "passkeyTwoKeys.legacyAppleErrorReplace"
    ), e.append(o), e.append(He({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: a } }, "pk-two-aside"));
    return;
  }
  const s = i ?? (r === "zh" ? sa : aa);
  de(
    o,
    n.mode === "add" ? "passkeyTwoKeys.refusedSamePlaceAdd" : "passkeyTwoKeys.refusedSamePlaceReplace",
    { taken: s }
  ), e.append(o), e.append(
    He({ key: "passkeyTwoKeys.refusedLeftBehind", params: { place: s.trimStart() } }, "pk-two-aside")
  );
}
function Dy(e, t) {
  const n = document.createElement("div");
  n.className = "pk-two-busy", n.setAttribute("role", "status");
  const r = document.createElement("span");
  r.className = "pk-two-spinner", r.setAttribute("aria-hidden", "true");
  const i = document.createElement("span");
  de(i, t), n.append(r, i), e.append(n);
}
function fo(e, t) {
  if ($e(e, ""), t.stage === "authorize" || t.stage === "create" || t.stage === "verify") {
    const i = document.createElement("dl");
    i.className = "compact-facts", lc(i, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? lc(i, "passkeyRotate.tap1ProtectedItems", {
      key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
      params: { count: t.protectedCount }
    }) : t.stage === "create" ? lc(i, "passkeyRotate.tap2OldPasskey", {
      key: "passkeyRotate.tap2OldPasskeyValue"
    }) : lc(i, "passkeyRotate.tap3AfterVerify", {
      key: "passkeyRotate.tap3AfterVerifyValue"
    }), e.append(i);
    return;
  }
  const n = document.createElement("div");
  n.className = "pk-two-body";
  const r = xa();
  if (t.stage === "two-keys-add-step1") {
    n.append(He({ key: "passkeyTwoKeys.addStep1Body" }));
    const i = Sd(t.firstKey, r), o = Cc(t.firstKey);
    if (i) {
      const s = o ? r === "zh" ? " 1Password " : "1Password" : r === "zh" ? sa : aa;
      n.append(He({ key: "passkeyTwoKeys.addStep1Separate", params: { suggested: s, taken: i } }));
    } else
      n.append(He({ key: "passkeyTwoKeys.addStep1SeparateUnknown" }));
    o && zy(n, t.placesOpen), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step2") {
    Ny(n, t.firstKey, t.phone), Cc(t.firstKey) && zy(n, t.placesOpen), t.refusal && My(n, t.refusal, { mode: "add", stays: t.firstKey }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-add-step3") {
    const i = ai(t.newProviderId, r);
    if (n.append(
      He(i ? { key: "passkeyTwoKeys.addStep3BodyPlace", params: { place: i } } : { key: "passkeyTwoKeys.addStep3Body" })
    ), t.failed) {
      const o = document.createElement("p");
      o.className = "pk-two-alert", o.setAttribute("role", "alert"), de(o, "passkeyTwoKeys.addStep3Failed"), n.append(o);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step1") {
    const i = Uy(t.targetKey, r, t.otherKey);
    if (n.append(He({ key: "passkeyTwoKeys.replaceStep1Lead", params: { oldKey: i } }, "pk-two-lead")), t.twoKey) {
      const o = L0(t.otherKey ?? void 0, r, t.targetKey).trim();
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
      const i = Sd(t.otherKey ?? void 0, r);
      i && !Cc(t.otherKey ?? void 0) ? n.append(He({ key: "passkeyTwoKeys.replaceStep2OtherWhere", params: { taken: i } })) : Ny(n, t.otherKey ?? void 0, t.phone);
    }
    t.refusal && My(n, t.refusal, { mode: "replace", stays: t.otherKey ?? void 0 }), e.append(n);
    return;
  }
  if (t.stage === "two-keys-revoke") {
    const i = Uy(t.targetKey, r, t.otherKey), o = U0(t.otherKey, r, t.targetKey);
    n.append(He({ key: "passkeyTwoKeys.revokeLead", params: { oldKey: i } }, "pk-two-lead")), n.append(He({ key: "passkeyTwoKeys.revokeBody", params: { otherKey: o } })), e.append(n);
    return;
  }
  if (t.stage === "two-keys-replace-step3") {
    if (n.append(He({ key: "passkeyTwoKeys.replaceStep3Body" })), t.failed) {
      const i = document.createElement("p");
      i.className = "pk-two-alert", i.setAttribute("role", "alert"), de(i, "passkeyTwoKeys.addStep3Failed"), n.append(i);
    }
    e.append(n);
    return;
  }
  if (t.stage === "two-keys-preparing") {
    Dy(n, "passkeyTwoKeys.preparingBusy"), e.append(n);
    return;
  }
  if (t.stage === "two-keys-reencrypting") {
    Dy(n, "passkeyTwoKeys.reencryptingBusy"), e.append(n);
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
let Sp = null, _p = 0;
function pP(e) {
  Sp = e;
}
function mt() {
  return Date.now() < _p;
}
function hP() {
  _p = Date.now() + 150, Sp?.("ui.show");
}
function yP() {
  _p = 0, Sp?.("ui.hide");
}
function wP() {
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
function M0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function Ke(e) {
  return { text: e };
}
function Qe(e, t) {
  return { key: e, params: t };
}
function ne(e, t) {
  if (typeof t == "string") {
    de(e, t);
    return;
  }
  if ("text" in t) {
    $e(e, t.text);
    return;
  }
  de(e, t.key, t.params);
}
function on(e, t, n) {
  const r = wP();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), hP(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ne(r.title, e), ne(r.subtitle, t), n ? ne(r.body, n) : $e(r.body, ""), M0(r.card), r;
}
function sl() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), M0(e)), yP();
}
function fe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function Fy(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function gP(e) {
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
function D0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ne(i, n.label), r.append(i, gP(n)), t.append(r);
  }
  return t;
}
function mP(e, t, n) {
  if ($e(e, ""), e.append(D0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ne(r, n), e.append(r);
  }
}
function vt(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ne(t, e), t;
}
function _d(e = Ke("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ne(t, e), t;
}
let uc = null;
const Du = /* @__PURE__ */ new Set();
function bP(e) {
  return Du.add(e), () => Du.delete(e);
}
function F0() {
  return new Error("operation-superseded");
}
function vP(e) {
  const t = e.reason;
  return t instanceof Error ? t : F0();
}
function xt(e, t = {}) {
  for (const r of Du) r(t);
  uc?.abort(F0());
  const n = new AbortController();
  return uc = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    uc === n && (uc = null);
  });
}
function et(e, t, n, r) {
  const i = on(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? gI(i.body, e.standardReveal) : e.standardUpgrade ? mI(i.body, e.standardUpgrade) : e.standardUpgradeKey ? sP(i.body, e.standardUpgradeKey) : e.passkeyRotate ? fo(i.body, e.passkeyRotate) : e.policyDowngrade ? cI(i.body, e.policyDowngrade) : e.review ? hI(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && D0(e.details)
  }) : e.details && mP(i.body, e.details, e.body);
  const o = vt(e.confirmLabel), s = e.hideCancel ? null : vt("common.cancel");
  return s && (s.classList.add("secondary"), Fy(i.card, s)), Fy(i.card, o), o.disabled = !0, new Promise((a, c) => {
    let d = !1, l;
    const u = setTimeout(() => {
      try {
        l = n?.(i.card);
      } catch (g) {
        h(() => c(g));
        return;
      }
      (l?.ready ?? Promise.resolve()).then(
        () => {
          !d && !t.aborted && (o.disabled = !1);
        },
        (g) => h(() => c(g))
      );
    }, 500), f = () => {
      h(() => c(vP(t)));
    }, p = (w) => {
      w.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (w) => {
      d || (d = !0, clearTimeout(u), l?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), sl(), w());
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
      } catch (g) {
        h(() => c(g));
        return;
      }
      w.then(
        () => h(a),
        (g) => h(() => c(g))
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
function Ad(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function kP(e) {
  return new Promise((t, n) => {
    const r = () => n(Ad(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function Nl(e) {
  if (e?.aborted) throw Ad(e);
}
async function j0(e) {
  const t = sp(e.wrapMeta), n = Yr(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      No(n, e.currentRpId, e.abortSignal, e.preferredCredentialId).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Ad(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Ad(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [kP(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await Aa({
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
async function Aa(e) {
  const t = sp(e.wrapMeta);
  let n;
  try {
    Nl(e.abortSignal);
    const r = await Tb(t.wrapMeta, {
      kind: "passkey",
      prfOutput: e.assertion.prfOutput,
      prfSalt: e.assertion.prfSalt,
      ...e.assertion.credentialId ? { credentialId: e.assertion.credentialId } : {},
      ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {},
      ...e.assertion.authFlags ? { authFlags: e.assertion.authFlags } : {}
    });
    n = r.vmk, Nl(e.abortSignal);
    const { rootSha256: i, rootUnlockProof: o } = await ZA(n, t.wrapMeta);
    Nl(e.abortSignal);
    const s = t0({
      vmk: n,
      wrapMeta: t.wrapMeta,
      freshSetup: !1,
      scopeId: t.scopeId,
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
    return n = void 0, {
      state: s.state,
      rpId: e.currentRpId,
      expiresAt: s.expiresAt,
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
function xP(e) {
  if (typeof e != "object" || e === null)
    throw new y("invalid_payload", "request payload must be an object");
  return e;
}
function SP(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new y("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function jy(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function _P(e) {
  const t = xP(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new y("invalid_payload", "kind must be static or keypair");
  const r = jy(t.name, "name");
  if (t.rootMetadata !== void 0) throw new y("invalid_payload", "seal cannot set vault root metadata");
  const i = SP(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new y("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new y("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: jy(t.value, "value"),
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
const AP = "1.2.3";
let tn = class Fu extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof Fu ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof Fu && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${AP}`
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
const V0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, W0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, q0 = /^\(.+?\).*?$/, Vy = /^tuple(?<array>(\[(\d*)\])*)$/;
function ju(e) {
  let t = e.type;
  if (Vy.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += ju(o), i < n - 1 && (t += ", ");
    }
    const r = kr(Vy, e.type);
    return t += `)${r?.array || ""}`, ju({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function hs(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += ju(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function EP(e) {
  return e.type === "function" ? `function ${e.name}(${hs(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${hs(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${hs(e.inputs)})` : e.type === "error" ? `error ${e.name}(${hs(e.inputs)})` : e.type === "constructor" ? `constructor(${hs(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const G0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function IP(e) {
  return G0.test(e);
}
function PP(e) {
  return kr(G0, e);
}
const Z0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function TP(e) {
  return Z0.test(e);
}
function CP(e) {
  return kr(Z0, e);
}
const Y0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function OP(e) {
  return Y0.test(e);
}
function RP(e) {
  return kr(Y0, e);
}
const X0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function J0(e) {
  return X0.test(e);
}
function BP(e) {
  return kr(X0, e);
}
const Q0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function $P(e) {
  return Q0.test(e);
}
function KP(e) {
  return kr(Q0, e);
}
const ev = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function HP(e) {
  return ev.test(e);
}
function UP(e) {
  return kr(ev, e);
}
const LP = /^receive\(\) external payable$/;
function zP(e) {
  return LP.test(e);
}
const NP = /* @__PURE__ */ new Set(["indexed"]), Vu = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class MP extends tn {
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
class DP extends tn {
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
class FP extends tn {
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
class jP extends tn {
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
class VP extends tn {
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
class WP extends tn {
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
class qP extends tn {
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
class os extends tn {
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
class GP extends tn {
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
class ZP extends tn {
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
class YP extends tn {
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
class XP extends tn {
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
function JP(e, t, n) {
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
const Ml = /* @__PURE__ */ new Map([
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
function QP(e, t = {}) {
  if (OP(e))
    return eT(e, t);
  if (TP(e))
    return tT(e, t);
  if (IP(e))
    return nT(e, t);
  if ($P(e))
    return rT(e, t);
  if (HP(e))
    return iT(e);
  if (zP(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new GP({ signature: e });
}
function eT(e, t = {}) {
  const n = RP(e);
  if (!n)
    throw new os({ signature: e, type: "function" });
  const r = ln(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Fi(r[a], {
      modifiers: Vu,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = ln(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(Fi(a[d], {
        modifiers: Vu,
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
function tT(e, t = {}) {
  const n = CP(e);
  if (!n)
    throw new os({ signature: e, type: "event" });
  const r = ln(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Fi(r[s], {
      modifiers: NP,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function nT(e, t = {}) {
  const n = PP(e);
  if (!n)
    throw new os({ signature: e, type: "error" });
  const r = ln(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Fi(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function rT(e, t = {}) {
  const n = KP(e);
  if (!n)
    throw new os({ signature: e, type: "constructor" });
  const r = ln(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Fi(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function iT(e) {
  const t = UP(e);
  if (!t)
    throw new os({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const oT = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, sT = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, aT = /^u?int$/;
function Fi(e, t) {
  const n = JP(e, t?.type, t?.structs);
  if (Ml.has(n))
    return Ml.get(n);
  const r = q0.test(e), i = kr(r ? sT : oT, e);
  if (!i)
    throw new FP({ param: e });
  if (i.name && dT(i.name))
    throw new jP({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const u = ln(i.type), f = [], p = u.length;
    for (let h = 0; h < p; h++)
      f.push(Fi(u[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (aT.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !tv(c))
    throw new DP({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new VP({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (Vu.has(i.modifier) && !lT(c, !!i.array))
      throw new WP({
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
  return Ml.set(n, l), l;
}
function ln(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? ln(a, [...t, n.trim()]) : ln(a, t, `${n}${s}`, r);
      case "(":
        return ln(a, t, `${n}${s}`, r + 1);
      case ")":
        return ln(a, t, `${n}${s}`, r - 1);
      default:
        return ln(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new XP({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function tv(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || V0.test(e) || W0.test(e);
}
const cT = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function dT(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || V0.test(e) || W0.test(e) || cT.test(e);
}
function lT(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function uT(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!J0(a))
      continue;
    const c = BP(a);
    if (!c)
      throw new os({ signature: a, type: "struct" });
    const d = c.properties.split(";"), l = [], u = d.length;
    for (let f = 0; f < u; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const w = Fi(h, {
        type: "struct"
      });
      l.push(w);
    }
    if (!l.length)
      throw new ZP({ signature: a });
    t[c.name] = l;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = nv(c, t);
  }
  return r;
}
const fT = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function nv(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (q0.test(s.type))
      r.push(s);
    else {
      const c = kr(fT, s.type);
      if (!c?.type)
        throw new qP({ abiParameter: s });
      const { array: d, type: l } = c;
      if (l in t) {
        if (n.has(l))
          throw new YP({ type: l });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: nv(t[l], t, /* @__PURE__ */ new Set([...n, l]))
        });
      } else if (tv(l))
        r.push(s);
      else
        throw new MP({ type: l });
    }
  }
  return r;
}
function pT(e) {
  const t = uT(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    J0(o) || n.push(QP(o, t));
  }
  return n;
}
function rv(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => hT(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function hT(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${rv(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function Ea(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function rt(e) {
  return Ea(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const iv = "2.54.6";
let Dl = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${iv}`
};
class le extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof le ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof le && n.cause.docsPath || n.docsPath, o = Dl.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...Dl.version ? [`Version: ${Dl.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = iv;
  }
  walk(t) {
    return ov(this, t);
  }
}
function ov(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? ov(e.cause, t) : t ? null : e;
}
class yT extends le {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${rv(n, { includeName: !0 })})`,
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
class wT extends le {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class gT extends le {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class mT extends le {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${rt(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class bT extends le {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class vT extends le {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class kT extends le {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class xT extends le {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class ST extends le {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class sv extends le {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class av extends le {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function ss(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? ei(e, { dir: t, size: n }) : _T(e, { dir: t, size: n });
}
function ei(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new av({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function _T(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new av({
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
class Ap extends le {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class AT extends le {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class ET extends le {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function da(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function qn(e, { size: t }) {
  if (rt(e) > t)
    throw new ET({
      givenSize: rt(e),
      maxSize: t
    });
}
function cv(e, t = {}) {
  const { signed: n } = t;
  t.size && qn(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Ep(e, t = {}) {
  const n = cv(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new Ap({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const IT = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function la(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? ce(e, t) : typeof e == "string" ? lv(e, t) : typeof e == "boolean" ? dv(e, t) : Ht(e, t);
}
function dv(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (qn(n, { size: t.size }), ss(n, { size: t.size })) : n;
}
function Ht(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += IT[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (qn(r, { size: t.size }), ss(r, { dir: "right", size: t.size })) : r;
}
function ce(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new Ap({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? ss(a, { size: r }) : a;
}
const PT = /* @__PURE__ */ new TextEncoder();
function lv(e, t = {}) {
  const n = PT.encode(e);
  return Ht(n, t);
}
const TT = /* @__PURE__ */ new TextEncoder();
function Ip(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? OT(e, t) : typeof e == "boolean" ? CT(e, t) : Ea(e) ? ci(e, t) : uv(e, t);
}
function CT(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (qn(n, { size: t.size }), ss(n, { size: t.size })) : n;
}
const rr = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function Wy(e) {
  if (e >= rr.zero && e <= rr.nine)
    return e - rr.zero;
  if (e >= rr.A && e <= rr.F)
    return e - (rr.A - 10);
  if (e >= rr.a && e <= rr.f)
    return e - (rr.a - 10);
}
function ci(e, t = {}) {
  let n = e;
  t.size && (qn(n, { size: t.size }), n = ss(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = Wy(r.charCodeAt(a++)), d = Wy(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new le(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function OT(e, t) {
  const n = ce(e, t);
  return ci(n);
}
function uv(e, t = {}) {
  const n = TT.encode(e);
  return typeof t.size == "number" ? (qn(n, { size: t.size }), ss(n, { dir: "right", size: t.size })) : n;
}
const fc = /* @__PURE__ */ BigInt(2 ** 32 - 1), qy = /* @__PURE__ */ BigInt(32);
function RT(e, t = !1) {
  return t ? { h: Number(e & fc), l: Number(e >> qy & fc) } : { h: Number(e >> qy & fc) | 0, l: Number(e & fc) | 0 };
}
function BT(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = RT(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const $T = (e, t, n) => e << n | t >>> 32 - n, KT = (e, t, n) => t << n | e >>> 32 - n, HT = (e, t, n) => t << n - 32 | e >>> 64 - n, UT = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function LT(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Gy(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function ua(e, ...t) {
  if (!LT(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Ed(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function fv(e, t) {
  ua(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function zT(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function fa(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Fl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function En(e, t) {
  return e << 32 - t | e >>> t;
}
const NT = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function MT(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function DT(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = MT(e[t]);
  return e;
}
const Zy = NT ? (e) => e : DT;
function FT(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Pp(e) {
  return typeof e == "string" && (e = FT(e)), ua(e), e;
}
class pv {
}
function hv(e) {
  const t = (r) => e().update(Pp(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const jT = BigInt(0), ys = BigInt(1), VT = BigInt(2), WT = BigInt(7), qT = BigInt(256), GT = BigInt(113), yv = [], wv = [], gv = [];
for (let e = 0, t = ys, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], yv.push(2 * (5 * r + n)), wv.push((e + 1) * (e + 2) / 2 % 64);
  let i = jT;
  for (let o = 0; o < 7; o++)
    t = (t << ys ^ (t >> WT) * GT) % qT, t & VT && (i ^= ys << (ys << /* @__PURE__ */ BigInt(o)) - ys);
  gv.push(i);
}
const mv = BT(gv, !0), ZT = mv[0], YT = mv[1], Yy = (e, t, n) => n > 32 ? HT(e, t, n) : $T(e, t, n), Xy = (e, t, n) => n > 32 ? UT(e, t, n) : KT(e, t, n);
function XT(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], l = n[c + 1], u = Yy(d, l, 1) ^ n[a], f = Xy(d, l, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= u, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = wv[s], c = Yy(i, o, a), d = Xy(i, o, a), l = yv[s];
      i = e[l], o = e[l + 1], e[l] = c, e[l + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= ZT[r], e[1] ^= YT[r];
  }
  fa(n);
}
class Tp extends pv {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, Gy(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = zT(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Zy(this.state32), XT(this.state32, this.rounds), Zy(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Ed(this), t = Pp(t), ua(t);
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
    Ed(this, !1), ua(t), this.finish();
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
    return Gy(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (fv(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, fa(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new Tp(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const JT = (e, t, n) => hv(() => new Tp(t, e, n)), QT = JT(1, 136, 256 / 8);
function Bn(e, t) {
  const n = t || "hex", r = QT(Ea(e, { strict: !1 }) ? Ip(e) : e);
  return n === "bytes" ? r : la(r);
}
const e5 = (e) => Bn(Ip(e));
function t5(e) {
  return e5(e);
}
function n5(e) {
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
    throw new le("Unable to normalize signature.");
  return i;
}
const r5 = (e) => {
  const t = typeof e == "string" ? e : EP(e);
  return n5(t);
};
function i5(e) {
  return t5(r5(e));
}
class Gi extends le {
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
class bv extends Map {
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
const jl = /* @__PURE__ */ new bv(8192);
function vv(e, t) {
  if (jl.has(`${e}.${t}`))
    return jl.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = Bn(uv(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return jl.set(`${e}.${t}`, o), o;
}
const o5 = /^0x[a-fA-F0-9]{40}$/, Vl = /* @__PURE__ */ new bv(8192);
function Zi(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (Vl.has(r))
    return Vl.get(r);
  const i = o5.test(e) ? e.toLowerCase() === e ? !0 : n ? vv(e) === e : !0 : !1;
  return Vl.set(r, i), i;
}
function s5(e) {
  return typeof e[0] == "string" ? bn(e) : a5(e);
}
function a5(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function bn(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function Cp(e, t, n, { strict: r } = {}) {
  return Ea(e, { strict: !1 }) ? _v(e, t, n, {
    strict: r
  }) : Sv(e, t, n, {
    strict: r
  });
}
function kv(e, t) {
  if (typeof t == "number" && t > 0 && t > rt(e) - 1)
    throw new sv({
      offset: t,
      position: "start",
      size: rt(e)
    });
}
function xv(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && rt(e) !== n - t)
    throw new sv({
      offset: n,
      position: "end",
      size: rt(e)
    });
}
function Sv(e, t, n, { strict: r } = {}) {
  kv(e, t);
  const i = e.slice(t, n);
  return r && xv(i, t, n), i;
}
function _v(e, t, n, { strict: r } = {}) {
  kv(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && xv(i, t, n), i;
}
const c5 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, Av = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Op(e, t) {
  if (e.length !== t.length)
    throw new bT({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = d5({
    params: e,
    values: t
  });
  return Bp(n);
}
function d5({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Rp({ param: e[r], value: t[r] }));
  return n;
}
function Rp({ param: e, value: t }) {
  const n = al(e.type);
  if (n) {
    const [r, i] = n;
    return u5(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return w5(t, {
      param: e
    });
  if (e.type === "address")
    return l5(t);
  if (e.type === "bool")
    return p5(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = Av.exec(e.type) ?? [];
    return h5(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return f5(t, { param: e });
  if (e.type === "string")
    return y5(t);
  throw new kT(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Bp(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += rt(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(ce(t + i, { size: 32 })), r.push(a), i += rt(a)) : n.push(a);
  }
  return bn([...n, ...r]);
}
function l5(e) {
  if (!Zi(e))
    throw new Gi({ address: e });
  return { dynamic: !1, encoded: ei(e.toLowerCase()) };
}
function u5(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new ST(e);
  if (!r && e.length !== t)
    throw new gT({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && Wu(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = Rp({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = Bp(o);
    if (r) {
      const a = ce(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: bn([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: bn(o.map(({ encoded: s }) => s))
  };
}
function f5(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = rt(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = ei(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: bn([
        ei(ce(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new mT({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: ei(e, { dir: "right" }) };
}
function p5(e) {
  if (typeof e != "boolean")
    throw new le(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: ei(dv(e)) };
}
function h5(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new Ap({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: ce(e, {
      size: 32,
      signed: t
    })
  };
}
function y5(e) {
  const t = lv(e), n = Math.ceil(rt(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(ei(Cp(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: bn([
      ei(ce(rt(t), { size: 32 })),
      ...r
    ])
  };
}
function w5(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = Rp({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Bp(r) : bn(r.map(({ encoded: i }) => i))
  };
}
function al(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function Wu(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(Wu);
  const n = al(t);
  return n ? Wu({ ...e, type: n[1] }) : !1;
}
const g5 = (e) => Cp(i5(e), 0, 4);
class Jy extends le {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class m5 extends le {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class b5 extends le {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const v5 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new b5({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new m5({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new Jy({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new Jy({ offset: e });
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
function $p(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(v5);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function k5(e, t = {}) {
  typeof t.size < "u" && qn(e, { size: t.size });
  const n = Ht(e, t);
  return cv(n, t);
}
function x5(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (qn(n, { size: t.size }), n = da(n)), n.length > 1 || n[0] > 1)
    throw new AT(n);
  return !!n[0];
}
function hr(e, t = {}) {
  typeof t.size < "u" && qn(e, { size: t.size });
  const n = Ht(e, t);
  return Ep(n, t);
}
function S5(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (qn(n, { size: t.size }), n = da(n, { dir: "right" })), new TextDecoder().decode(n);
}
function _5(e, t) {
  const n = typeof t == "string" ? ci(t) : t, r = $p(n);
  if (rt(n) === 0 && e.length > 0)
    throw new wT();
  if (rt(t) && rt(t) < 32)
    throw new yT({
      data: typeof t == "string" ? t : Ht(t),
      params: e,
      size: rt(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = So(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function So(e, t, { staticPosition: n }) {
  const r = al(t.type);
  if (r) {
    const [i, o] = r;
    return E5(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return C5(e, t, { staticPosition: n });
  if (t.type === "address")
    return A5(e);
  if (t.type === "bool")
    return I5(e);
  if (t.type.startsWith("bytes"))
    return P5(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return T5(e, t);
  if (t.type === "string")
    return O5(e, { staticPosition: n });
  throw new xT(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const Qy = 32, qu = 32;
function A5(e) {
  const t = e.readBytes(32);
  return [vv(Ht(Sv(t, -20))), 32];
}
function E5(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = hr(e.readBytes(qu)), a = r + s, c = a + Qy;
    e.setPosition(a);
    const d = hr(e.readBytes(Qy)), l = pa(t);
    let u = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (l ? p * 32 : u));
      const [h, w] = So(e, t, {
        staticPosition: c
      });
      u += w, f.push(h), w === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (pa(t)) {
    const s = hr(e.readBytes(qu)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [l] = So(e, t, {
        staticPosition: a
      });
      c.push(l);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = So(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function I5(e) {
  return [x5(e.readBytes(32), { size: 32 }), 32];
}
function P5(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = hr(e.readBytes(32));
    e.setPosition(n + s);
    const a = hr(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [Ht(c), 32];
  }
  return [Ht(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function T5(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? k5(i, { signed: n }) : hr(i, { signed: n }),
    32
  ];
}
function C5(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (pa(t)) {
    const s = hr(e.readBytes(qu)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [l, u] = So(e, d, {
        staticPosition: a
      });
      o += u, i[r ? c : d?.name] = l;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = So(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function O5(e, { staticPosition: t }) {
  const n = hr(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = hr(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = S5(da(o));
  return e.setPosition(t + 32), [s, 32];
}
function pa(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(pa);
  const n = al(e.type);
  return !!(n && pa({ ...e, type: n[1] }));
}
const R5 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), B5 = {
  ether: -9,
  wei: 9
};
function $5(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function Gu(e, t = "wei") {
  return $5(e, B5[t]);
}
function K5(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class H5 extends le {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        K5(t),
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
class U5 extends le {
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
class L5 extends le {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function Wo(e, t = "hex") {
  const n = Ev(e), r = $p(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? Ht(r.bytes) : r.bytes;
}
function Ev(e) {
  return Array.isArray(e) ? z5(e.map((t) => Ev(t))) : N5(e);
}
function z5(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = Iv(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function N5(e) {
  const t = typeof e == "string" ? ci(e) : e, n = Iv(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function Iv(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new le("Length is too large.");
}
class cl extends le {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${Gu(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(cl, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class Pv extends le {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${Gu(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${Gu(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(Pv, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const Kp = 2n ** 256n - 1n;
function Tv(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => ci(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => Ht(o));
}
function Cv(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => ci(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => ci(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => Ht(s));
}
function M5(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function D5(e, t, n) {
  return e & t ^ ~e & n;
}
function F5(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class j5 extends pv {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Fl(this.buffer);
  }
  update(t) {
    Ed(this), t = Pp(t), ua(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Fl(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Ed(this), fv(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, fa(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let u = s; u < i; u++)
      n[u] = 0;
    M5(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Fl(t), c = this.outputLen;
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
const zr = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), V5 = /* @__PURE__ */ Uint32Array.from([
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
class W5 extends j5 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = zr[0] | 0, this.B = zr[1] | 0, this.C = zr[2] | 0, this.D = zr[3] | 0, this.E = zr[4] | 0, this.F = zr[5] | 0, this.G = zr[6] | 0, this.H = zr[7] | 0;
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
      Nr[u] = t.getUint32(n, !1);
    for (let u = 16; u < 64; u++) {
      const f = Nr[u - 15], p = Nr[u - 2], h = En(f, 7) ^ En(f, 18) ^ f >>> 3, w = En(p, 17) ^ En(p, 19) ^ p >>> 10;
      Nr[u] = w + Nr[u - 7] + h + Nr[u - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: l } = this;
    for (let u = 0; u < 64; u++) {
      const f = En(a, 6) ^ En(a, 11) ^ En(a, 25), p = l + f + D5(a, c, d) + V5[u] + Nr[u] | 0, w = (En(r, 2) ^ En(r, 13) ^ En(r, 22)) + F5(r, i, o) | 0;
      l = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + w | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, l = l + this.H | 0, this.set(r, i, o, s, a, c, d, l);
  }
  roundClean() {
    fa(Nr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), fa(this.buffer);
  }
}
const q5 = /* @__PURE__ */ hv(() => new W5()), G5 = q5;
function Z5(e, t) {
  return G5(Ea(e, { strict: !1 }) ? Ip(e) : e);
}
function Y5(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = Z5(t);
  return i.set([n], 0), r === "bytes" ? i : Ht(i);
}
function X5(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(Y5({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const ew = 6, Ov = 32, Hp = 4096, Rv = Ov * Hp, tw = Rv * ew - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * Hp * ew, Bv = 1;
class J5 extends le {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class $v extends le {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class Q5 extends le {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class e6 extends le {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${Bv}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function t6(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? ci(e.data) : e.data, r = rt(n);
  if (!r)
    throw new $v();
  if (r > tw)
    throw new J5({
      maxSize: tw,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = $p(new Uint8Array(Rv));
    let c = 0;
    for (; c < Hp; ) {
      const d = n.slice(s, s + (Ov - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => Ht(a.bytes));
}
function n6(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? t6({ data: t, to: r }), o = e.commitments ?? Tv({ blobs: i, kzg: n, to: r }), s = e.proofs ?? Cv({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function r6(e) {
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
  throw new H5({ transaction: e });
}
class dl extends le {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function i6(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Zi(i))
        throw new Gi({ address: i });
      if (r < 0)
        throw new dl({ chainId: r });
    }
  Up(e);
}
function o6(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new $v();
    for (const n of t) {
      const r = rt(n), i = Ep(Cp(n, 0, 1));
      if (r !== 32)
        throw new Q5({ hash: n, size: r });
      if (i !== Bv)
        throw new e6({
          hash: n,
          version: i
        });
    }
  }
  Up(e);
}
function Up(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new dl({ chainId: t });
  if (i && !Zi(i))
    throw new Gi({ address: i });
  if (r && r > Kp)
    throw new cl({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new Pv({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function s6(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new dl({ chainId: t });
  if (o && !Zi(o))
    throw new Gi({ address: o });
  if (n || i)
    throw new le("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > Kp)
    throw new cl({ maxFeePerGas: r });
}
function a6(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Zi(o))
    throw new Gi({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new dl({ chainId: t });
  if (n || i)
    throw new le("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > Kp)
    throw new cl({ maxFeePerGas: r });
}
function ll(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new L5({ storageKey: i[o] });
    if (!Zi(r, { strict: !1 }))
      throw new Gi({ address: r });
    t.push([r, i]);
  }
  return t;
}
function c6(e, t) {
  const n = r6(e);
  return n === "eip1559" ? u6(e, t) : n === "eip2930" ? f6(e, t) : n === "eip4844" ? l6(e, t) : n === "eip7702" ? d6(e, t) : p6(e);
}
function d6(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  i6(e);
  const f = ll(l), p = h6(n);
  return bn([
    "0x04",
    Wo([
      ce(r),
      o ? ce(o) : "0x",
      d ? ce(d) : "0x",
      c ? ce(c) : "0x",
      i ? ce(i) : "0x",
      s ?? "0x",
      a ? ce(a) : "0x",
      u ?? "0x",
      f,
      p,
      ...Ia(e, t)
    ])
  ]);
}
function l6(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: l, data: u } = e;
  o6(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map((B) => Ht(B)), b = e.kzg, A = Tv({
      blobs: x,
      kzg: b
    });
    if (typeof f > "u" && (f = X5({
      commitments: A
    })), typeof p > "u") {
      const B = Cv({ blobs: x, commitments: A, kzg: b });
      p = n6({ blobs: x, commitments: A, proofs: B });
    }
  }
  const h = ll(l), w = [
    ce(n),
    i ? ce(i) : "0x",
    d ? ce(d) : "0x",
    c ? ce(c) : "0x",
    r ? ce(r) : "0x",
    o ?? "0x",
    s ? ce(s) : "0x",
    u ?? "0x",
    h,
    a ? ce(a) : "0x",
    f ?? [],
    ...Ia(e, t)
  ], g = [], m = [], v = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: b, commitment: A, proof: B } = p[x];
      g.push(b), m.push(A), v.push(B);
    }
  return bn([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    Wo(p ? [w, g, m, v] : w)
  ]);
}
function u6(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: l } = e;
  Up(e);
  const u = ll(d), f = [
    ce(n),
    i ? ce(i) : "0x",
    c ? ce(c) : "0x",
    a ? ce(a) : "0x",
    r ? ce(r) : "0x",
    o ?? "0x",
    s ? ce(s) : "0x",
    l ?? "0x",
    u,
    ...Ia(e, t)
  ];
  return bn([
    "0x02",
    Wo(f)
  ]);
}
function f6(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  s6(e);
  const l = ll(c), u = [
    ce(n),
    o ? ce(o) : "0x",
    d ? ce(d) : "0x",
    r ? ce(r) : "0x",
    s ?? "0x",
    a ? ce(a) : "0x",
    i ?? "0x",
    l,
    ...Ia(e, t)
  ];
  return bn([
    "0x01",
    Wo(u)
  ]);
}
function p6(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  a6(e);
  let d = [
    o ? ce(o) : "0x",
    c ? ce(c) : "0x",
    r ? ce(r) : "0x",
    s ?? "0x",
    a ? ce(a) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    ce(n),
    "0x",
    "0x"
  ]), Wo(d);
}
function Ia(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = da(n.r), s = da(n.s);
  return [typeof i == "number" ? i ? ce(1) : "0x" : r === 0n ? "0x" : r === 1n ? ce(1) : r === 27n ? "0x" : ce(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function h6(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? la(r) : "0x",
      s,
      i ? la(i) : "0x",
      ...Ia({}, o)
    ]);
  }
  return t;
}
class y6 extends le {
  constructor({ domain: t }) {
    super(`Invalid domain "${R5(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class w6 extends le {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class g6 extends le {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function m6(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: l } = c, u = a[d], f = l.match(Av);
      if (f && (typeof u == "number" || typeof u == "bigint")) {
        const [w, g, m] = f;
        ce(u, {
          signed: g === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (l === "address" && typeof u == "string" && !Zi(u))
        throw new Gi({ address: u });
      const p = l.match(c5);
      if (p) {
        const [w, g] = p;
        if (g && rt(u) !== Number.parseInt(g, 10))
          throw new vT({
            expectedSize: Number.parseInt(g, 10),
            givenSize: rt(u)
          });
      }
      const h = i[l];
      h && (b6(l), o(h, u));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new y6({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new w6({ primaryType: r, types: i });
}
function Kv({ domain: e }) {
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
function b6(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new g6({ type: e });
}
function v6(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: Kv({ domain: t }),
    ...e.types
  };
  m6({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(k6({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(Hv({
    data: n,
    primaryType: r,
    types: i
  })), Bn(s5(o));
}
function k6({ domain: e, types: t }) {
  return Hv({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function Hv({ data: e, primaryType: t, types: n }) {
  const r = Uv({
    data: e,
    primaryType: t,
    types: n
  });
  return Bn(r);
}
function Uv({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [x6({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = zv({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return Op(r, i);
}
function x6({ primaryType: e, types: t }) {
  const n = la(S6({ primaryType: e, types: t }));
  return Bn(n);
}
function S6({ primaryType: e, types: t }) {
  let n = "";
  const r = Lv({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function Lv({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    Lv({ primaryType: o.type, types: t }, n);
  return n;
}
function zv({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      Bn(Uv({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, Bn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, Bn(la(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => zv({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      Bn(Op(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function _6(e) {
  const t = _v(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Ep(t) >= 192)
    return "legacy";
  throw new U5({ serializedType: t });
}
const nw = "bitcoin-taproot-keypath-v1", rw = "bip341-sighash-default-keypath", Nv = ["bitcoin", "testnet", "signet", "regtest"], qo = 21000000n * 100000000n, Mv = 137, Dv = /^[0-9a-f]+$/, A6 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", E6 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", I6 = 734539939, P6 = 1;
function be(e) {
  throw new y("invalid_payload", e);
}
function iw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && be(`${t} must be an object`), e;
}
function ow(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && be(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && be(`${n} is missing required fields: ${i.join(", ")}`);
}
function Oc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !Dv.test(e)) && be(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function T6(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && be(`${t} must be an integer in ${n}..${r}`), e;
}
function Ne(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function so(e, t, n, r) {
  return t + n > e.length && be(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function pc(e, t, n) {
  t >= e.length && be(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && be(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function Wl(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function C6(e) {
  let t = 0n;
  for (let n = 0; n < 8; n += 1) t |= BigInt(e[n] ?? 0) << BigInt(n * 8);
  return t;
}
function St(e) {
  return new Uint8Array([e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255]);
}
function Id(e) {
  const t = new Uint8Array(8);
  let n = e;
  for (let r = 0; r < 8; r += 1)
    t[r] = Number(n & 0xffn), n >>= 8n;
  return t;
}
function Fv(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  be("transaction output uses an unsupported script template");
}
function jv(e) {
  (e.length === 0 || e.length % 2 || e.length > Mv * 2 || !Dv.test(e)) && be("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && be("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = pc(t, n, "input count");
  n = i, r !== 1 && be("transaction must contain exactly one input");
  const [o, s] = so(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && be("outpoint hash must not be null");
  const [a, c] = so(t, n, 4, "outpoint index");
  n = c;
  const d = Wl(a), [l, u] = pc(t, n, "scriptSig length");
  n = u, l !== 0 && be("scriptSig must be empty");
  const [f, p] = so(t, n, 4, "sequence");
  n = p;
  const h = Wl(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && be("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [w, g] = pc(t, n, "output count");
  n = g, w !== 1 && w !== 2 && be("transaction must contain one or two outputs");
  const m = [], v = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < w; H += 1) {
    const [L, $] = so(t, n, 8, `output ${H} amount`);
    n = $;
    const N = C6(L);
    (N < 1n || N > qo) && be(`output ${H} amount is outside the Bitcoin money range`);
    const [F, I] = pc(t, n, `output ${H} script length`);
    n = I;
    const [P, _] = so(t, n, F, `output ${H} script`);
    n = _;
    const S = Fv(P);
    F !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[S] && be(`output ${H} script length is not canonical for ${S}`), N < v[S] && be(`output ${H} is below the V1 ${S} dust floor`), m.push({ amountSats: N, scriptPubKey: P, kind: S });
  }
  const [x, b] = so(t, n, 4, "locktime");
  n = b;
  const A = Wl(x);
  A !== 0 && be("locktime must be exactly zero"), n !== t.length && be("transaction has trailing bytes");
  const B = m.reduce((H, L) => H + L.amountSats, 0n);
  return (B < 1n || B > qo) && be("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: A };
}
function O6(e, t) {
  const n = se(new TextEncoder().encode(e));
  return se(Ne(n, n, t));
}
function R6(e, t, n) {
  const r = Ne(e.prevoutHashLe, St(e.prevoutIndex)), i = Ne(new Uint8Array([n.length]), n), o = e.outputs.map((a) => Ne(Id(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = Ne(
    new Uint8Array([0, 0]),
    St(2),
    St(e.locktime),
    se(r),
    se(Id(t)),
    se(i),
    se(St(e.sequence)),
    se(Ne(...o)),
    new Uint8Array([0]),
    St(0)
  );
  return O6("TapSighash", s);
}
function B6(e) {
  return BigInt(`0x${Z(e)}`);
}
function Zu(e) {
  return If(se(e));
}
function sw(e, t) {
  const n = Ne(new Uint8Array([e]), t), r = se(se(n)).slice(0, 4), i = Ne(n, r);
  let o = B6(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = A6[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function $6(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function K6(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function ql(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...$6(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? P6 : I6, a = K6(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, l) => a >>> 5 * (5 - l) & 31);
  return `${r}1${i.concat(c).map((d) => E6[d]).join("")}`;
}
function ha(e, t) {
  const n = Fv(t), r = e === "bitcoin";
  return n === "p2pkh" ? sw(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? sw(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? ql(e, 0, t.slice(2)) : ql(e, 1, t.slice(2));
}
function H6(e) {
  const t = Zu(e), n = Ne(new Uint8Array([0, 20]), t);
  return [
    Ne(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    Ne(new Uint8Array([169, 20]), Zu(n), new Uint8Array([135]))
  ];
}
function _o(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function hc(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function Vv(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function Wv(e) {
  return Z(se(se(e.raw)).slice().reverse());
}
function U6(e, t) {
  const n = t.transaction, r = ee("bitcoin.network", { network: e.network }), i = [
    ee("bitcoin.title"),
    ...t.highFeeWarning ? [ee("bitcoin.highFeeWarning"), ""] : [],
    r,
    ee("bitcoin.networkWarning"),
    ee("bitcoin.input", { txid: Z(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    ee("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: hc(BigInt(e.prevout.amountSats)) }),
    ee("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(ee("bitcoin.output", {
      index: s + 1,
      address: ha(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: hc(o.amountSats),
      role: ee(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    ee("bitcoin.fee", { sats: t.feeSats.toString(), btc: hc(t.feeSats), rate: Vv(t.feeSats, t.signedVsize) }),
    ee("bitcoin.vsize", { vsize: t.signedVsize }),
    ee(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    ee("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: hc(t.netLeavingSats) }),
    ee("bitcoin.unsignedTxid", { txid: Wv(n) }),
    ee("bitcoin.outputKey", { key: Z(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function L6(e, t) {
  const n = iw(e, "signingContext");
  ow(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== nw && be("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !Nv.includes(n.network)) && be("bitcoin signing_context network is invalid");
  const r = Oc(n.unsignedTransaction, "unsignedTransaction");
  r.length > Mv * 2 && be("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = iw(n.prevout, "signingContext.prevout");
  ow(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = T6(i.amountSats, "prevout.amountSats", 1, Number(qo)), s = Oc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || be("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== rw && be("unsupported Bitcoin digest algorithm");
  const a = Oc(n.digest, "signingContext.digest", 64);
  return a !== t && be("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: nw,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: rw,
    digest: a
  };
}
function qv(e, t, n) {
  const r = L6(e, t), i = jv(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const m = Oc(n, "signing public key", 66);
    a = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), a[0] !== 2 && a[0] !== 3 && be("signing public key must be compressed secp256k1");
    const v = jb(m);
    _o(s, v) || be("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const m of i.outputs)
      H6(a).some((v) => _o(v, m.scriptPubKey)) && be("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, v) => _o(m.scriptPubKey, o) ? [v] : []);
  c.length > 1 && be("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, v) => m + v.amountSats, 0n), l = BigInt(r.prevout.amountSats) - d;
  l <= 0n && be("transaction fee must be positive");
  const u = i.raw.length * 4 + 68, f = Math.ceil(u / 4);
  l > 10000n * BigInt(f) && be("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = Z(R6(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && be("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, v) => m + i.outputs[v].amountSats, 0n), w = l > 100n * BigInt(f) || l * 100n > BigInt(r.prevout.amountSats) * 2n, g = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: U6(r, {
      transaction: i,
      outputKeyXOnly: s,
      feeSats: l,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: w,
      netLeavingSats: g
    }),
    facts: {
      network: r.network,
      spendingAddress: ha(r.network, o),
      inputTxid: Z(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, v) => ({
        address: ha(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(v)
      })),
      feeSats: l,
      feeRate: Vv(l, f),
      signedVsize: f,
      netLeavingSats: g,
      highFeeWarning: w,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: Wv(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: Z(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const aw = `avault-agent-operation:v1
`;
function ao(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function cw(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function Gl(e, t) {
  const n = cw(e), r = cw(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function Rc(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : Ao(e);
}
function Ao(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Ao).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Ao(t[n])}`).join(",")}}`;
}
const z6 = pT([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), N6 = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, M6 = new Map(
  z6.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [g5(e), { call: t, item: e }];
  })
);
function D6(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function F6(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const j6 = /* @__PURE__ */ new Set([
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
]), V6 = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function Zl(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function Gv(e) {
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
function W6(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function q6(e) {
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
function G6(e) {
  if (e.length < 10) return null;
  const t = M6.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = _5(t.item.inputs, `0x${e.slice(10)}`), Op(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: D6(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: Rc(n[i])
    }))
  };
}
function Z6(e, t, n) {
  const r = Gv(e), i = F6(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : G6(i);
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
function Y6(e) {
  const t = [ee("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(ee("sign.blindNotice")), t.push(
    ee("evm.type", { type: e.type }),
    e.to === null ? ee("evm.contractCreation") : ee("evm.to", { to: e.to }),
    ee("evm.value", { value: e.value }),
    ee("evm.nonce", { value: e.nonce }),
    ee("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(ee("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(ee("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(ee("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(ee("evm.call", { call: `${N6[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? ee("evm.selectorNone") : ee("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? ee("evm.calldataNone") : ee("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function X6(e) {
  en(e);
  const t = ao(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (Zl(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = ao(e.unsignedTransaction);
      Zl(i, j6, "EVM transaction"), W6(e, i), Gv(i);
      const o = q6(i), s = c6(o), a = Gl(e.digest, Bn(s)), c = Z6(i, o, s);
      if (_6(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: Wt(a),
        display: Y6(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = ao(e.typedData);
      Zl(i, V6, "EIP-712 typed data");
      const o = ao(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = Gl(e.digest, v6(i));
      return {
        digest: s,
        challenge: Wt(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${Rc(o.chainId)}`,
          `domain.verifyingContract: ${Rc(o.verifyingContract)}`,
          `domain: ${Ao(o)}`,
          `types: ${Ao(ao(i.types))}`,
          `primaryType: ${Rc(i.primaryType)}`,
          `message: ${Ao(ao(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(aw) || e.canonicalPreimage.slice(aw.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = Gl(e.digest, DA(se(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: Wt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = qv(e, e.digest);
      return {
        digest: i.digest,
        challenge: Wt(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function Bc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      gm(t);
    } catch {
      throw new y("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function ul(e) {
  if (Bc(e), en(e), !e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new y("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function J6(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = vr(n.curve);
  if (e === Zs || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== Zs || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new y("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    ul(t);
  }
}
const Pa = 1048576, Q6 = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function Et(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new y("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new y("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const dw = 524288, eC = 4718592, tC = 2162688;
function Ye(e) {
  throw new y("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function Ce(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Pd(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function nC(e) {
  return Q6.includes(Ce(e, "kind")) || Pd(Ce(e, "prevout"), "parentTransaction");
}
function Zv(e, t) {
  if (!e || typeof e != "object") return;
  const n = Ce(e, "prevout");
  Pd(n, "parentTransaction") && (Et(Ce(n, "parentTransaction"), Pa, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = Ce(e, "unsignedTransaction");
  r !== void 0 && Et(r, 137, "unsignedTransaction");
  const i = Ce(e, "digest");
  i !== void 0 && Et(i, 32, "digest", 32);
  const o = Ce(n, "txid");
  o !== void 0 && Et(o, 32, "parent txid", 32);
  const s = Ce(n, "scriptPubKey");
  s !== void 0 && Et(s, 25, "prevout script");
}
function Lp(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function l(p, h = !1) {
    i += p, h || (o += p), (i > n || o > dw) && Ye("canonical byte budget exceeded");
  }
  function u(p, h = !1) {
    p.length > (h ? Pa * 2 : dw) && Ye("string size exceeded"), l(2);
    for (let w = 0; w < p.length; w++) {
      const g = p.charCodeAt(w);
      let m;
      if (g === 34 || g === 92 || g === 8 || g === 9 || g === 10 || g === 12 || g === 13) m = 2;
      else if (g < 32) m = 6;
      else if (g < 128) m = 1;
      else if (g < 2048) m = 2;
      else if (g >= 55296 && g <= 56319) {
        const v = p.charCodeAt(++w);
        v >= 56320 && v <= 57343 || Ye("unpaired Unicode surrogate"), m = 4;
      } else
        g >= 56320 && g <= 57343 && Ye("unpaired Unicode surrogate"), m = 3;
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
    (++s > 4096 || p.depth > 16) && Ye("node/depth budget exceeded");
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
      Number.isSafeInteger(h) || Ye("numbers must be safe integers"), l(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && Ye("proof-copy budget exceeded"), u(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && Ye("only JSON values are permitted"), d.has(h) && Ye("cyclic structure");
    const w = Array.isArray(h);
    !w && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && Ye("only plain JSON objects are permitted"), w && h.length > 2048 && Ye("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const g = Reflect.ownKeys(h);
    if (w) {
      g.length !== h.length + 1 && Ye("array size/shape exceeded"), l(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const v = Object.getOwnPropertyDescriptor(h, String(m));
        (!v || !("value" in v) || !v.enumerable) && Ye("array accessors/holes are not JSON"), f.push({ value: v.value, depth: p.depth + 1 });
      }
    } else {
      g.length > 128 && Ye("object field budget exceeded");
      const m = [];
      for (const v of g) {
        typeof v != "string" && Ye("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(h, v);
        (!("value" in x) || !x.enumerable) && Ye("accessor/nonenumerable fields are not JSON"), m.push([v, x.value]);
      }
      l(2 + Math.max(0, m.length - 1));
      for (const [v, x] of m) {
        u(v), l(1), v === "parentTransaction" && t.get(h) !== v && Ye("additional embedded proof copy");
        const b = t.get(h) === v;
        b && typeof x != "string" && Ye("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: b });
      }
    }
  }
}
function Yv(e) {
  const t = /* @__PURE__ */ new Map();
  Zv(e, t), Lp(e, t, Ce(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : tC);
}
function rC(e) {
  const t = Ce(Ce(e, "context"), "release"), n = Ce(e, "delivery"), r = Ce(Ce(n, "operation_context"), "release"), i = [Ce(e, "signingContext"), Ce(e, "signing_context"), Ce(t, "signingContext"), Ce(n, "signing_context"), Ce(r, "signingContext")];
  if (!i.some(nC)) return;
  Pd(e, "signingContext") && Pd(e, "signing_context") && Ye("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) Zv(a, o);
  const s = Ce(Ce(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Ye("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Ye("material envelope string exceeded");
    }
  }
  Lp(e, o, eC);
  for (const a of i) a !== void 0 && Yv(a);
}
const iC = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], oC = 2621440;
function Xv(e) {
  const t = Ce(e, "review");
  if (!iC.includes(Ce(t, "kind"))) return;
  const n = Ce(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = Ce(Ce(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = Ce(o, String(s));
          Ce(a, "label") === "review.field.parentTransaction" && (Et(Ce(a, "value"), Pa, "parentTransaction"), r.set(a, "value"));
        }
    }
  Lp(e, r, oC, 1);
}
function di(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function Ie(e) {
  throw new y("invalid_payload", e);
}
function lw(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && Ie(`${t} must be an object`), e;
}
function uw(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && Ie(`${n} has unsupported or missing fields`);
}
function fw(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && Ie(`${r} is outside its integer range`), e;
}
function yo(e) {
  return se(se(e));
}
function Yu(e) {
  return Z(yo(e).reverse());
}
function zp(e) {
  Et(e, 33, "selected public key", 33), /^(02|03)/.test(e) || Ie("selected public key must be compressed secp256k1");
  const t = Ge(e);
  try {
    Se.Point.fromBytes(t).assertValidity();
  } catch {
    Ie("selected public key is not a secp256k1 point");
  }
  return t;
}
function yc(e) {
  const t = Zu(zp(e));
  return {
    p2pkh: Ne(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: Ne(new Uint8Array([0, 20]), t),
    p2tr: Ne(new Uint8Array([81, 32]), jb(e))
  };
}
function sC(e) {
  const t = Et(e, Pa, "parentTransaction"), n = Ge(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && Ie("funding transaction is truncated");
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
    return (h === 253 && w < 253n || h === 254 && w < 65536n || h === 255 && w < 4294967296n) && Ie(`funding ${p} has a nonminimal CompactSize`), (w > BigInt(Number.MAX_SAFE_INTEGER) || w > BigInt(f)) && Ie(`funding ${p} exceeds its bound`), Number(w);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && Ie("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && Ie("funding transaction must have 1..128 outputs");
  const d = [];
  let l = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    l += p, (p > qo || l > qo) && Ie("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && Ie("funding transaction has trailing bytes or witnesses");
  const u = yo(n);
  return { raw: n, outputs: d, hash: u, txid: Z(u.slice().reverse()) };
}
function aC(e, t) {
  Yv(e);
  const n = lw(e, "Bitcoin signingContext"), r = lw(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && Et(r.parentTransaction, Pa, "parentTransaction"), uw(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && Ie("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), Nv.includes(n.network) || Ie("Bitcoin network is invalid"), Et(n.unsignedTransaction, 137, "unsignedTransaction"), Et(n.digest, 32, "digest", 32), n.digest !== t && Ie("Bitcoin context digest differs from request digest"), uw(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), fw(r.amountSats, 1, Number(qo), "prevout amount"), Et(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (Et(r.txid, 32, "parent txid", 32), fw(r.vout, 0, 4294967295, "prevout vout")), n;
}
function cC(e) {
  return Ne(...e.outputs.map((t) => Ne(Id(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function dC(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && Ie("unsupported ECDSA Bitcoin type");
  const i = Ne(e.prevoutHashLe, St(e.prevoutIndex)), o = Ne(new Uint8Array([r.length]), r), s = cC(e), a = t === "p2pkh" ? Ne(St(2), new Uint8Array([1]), i, o, St(e.sequence), new Uint8Array([e.outputs.length]), s, St(e.locktime), St(1)) : Ne(St(2), yo(i), yo(St(e.sequence)), i, o, Id(n), St(e.sequence), yo(s), St(e.locktime), St(1));
  return Z(yo(a));
}
function lC(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function Jv(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function Qv(e, t, n) {
  return e <= 0n && Ie("transaction fee must be positive"), e > 10000n * BigInt(n) && Ie("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function ek(e, t, n, r) {
  const i = aC(e, t), o = jv(i.unsignedTransaction), s = yc(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const v = i.prevout;
    c = sC(v.parentTransaction), (!_o(o.prevoutHashLe, c.hash) || v.txid !== c.txid || v.vout !== o.prevoutIndex || v.vout >= c.outputs.length) && Ie("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[v.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(v.amountSats) || Z(x.scriptPubKey) !== v.scriptPubKey) && Ie("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== Z(a) && Ie("prevout script does not match the selected key/type");
  const d = dC(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && Ie("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const l = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  l[i.addressType] !== n && Ie("selected BTC purpose point differs from selected key");
  const u = r ? [yc(l.p2pkh).p2pkh, yc(l.p2wpkh).p2wpkh, yc(l.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((v, x) => u.some((b) => _o(b, v.scriptPubKey)) ? [x] : []);
  f.length > 1 && Ie("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((v, x) => v + x.amountSats, 0n), w = lC(i.addressType, o.raw.length), g = Qv(h, p, w.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: ha(i.network, a),
      inputTxid: Z(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: Z(s.p2pkh),
      serializedScriptCode: `19${Z(s.p2pkh)}`,
      outputs: o.outputs.map((v, x) => ({ index: x, address: ha(i.network, v.scriptPubKey), kind: v.kind, amountSats: v.amountSats, scriptPubKey: Z(v.scriptPubKey), returned: f.includes(x) })),
      feeSats: h,
      vsize: w,
      rate: Jv(h, w.min, w.max),
      highFeeWarning: g,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: Yu(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function uC(e, t, n) {
  const r = Et(e, 71, "DER signature");
  r.length < 16 && Ie("DER signature must be 8..71 bytes"), Et(t, 32, "digest", 32);
  const i = zp(n), o = Ge(r);
  try {
    const s = Se.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !_o(s.toBytes("der"), o) || !Se.verify(o, Ge(t), i, { prehash: !1, lowS: !0, format: "der" })) && Ie("invalid strict low-S DER signature for selected point/digest");
  } catch {
    Ie("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function fC(e, t, n, r, i) {
  const o = ek(e, t, n, i), s = uC(r, o.digest, n), a = o.transaction, c = zp(n), d = Ne(s, new Uint8Array([1]));
  let l, u;
  if (o.context.addressType === "p2pkh") {
    const h = Ne(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    l = Ne(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), u = 4 * l.length, l.length !== a.raw.length + s.length + 36 && Ie("Legacy signed size closure failed");
  } else {
    const h = Ne(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    l = Ne(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), u = 3 * a.raw.length + l.length, u !== 4 * a.raw.length + s.length + 39 && Ie("Native signed weight closure failed");
  }
  const f = Math.ceil(u / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && Ie("signed vsize is outside its conservative range");
  const p = Qv(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: Z(s),
    signedTransaction: Z(l),
    weight: u,
    vsize: f,
    txid: Yu(o.context.addressType === "p2wpkh" ? a.raw : l),
    wtxid: Yu(l),
    feeSats: o.facts.feeSats,
    rate: Jv(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const $c = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function pC(e = $c) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const tk = "11111111111111111111111111111111", nk = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", hC = "SysvarRecentB1ockHashes11111111111111111111", yC = 2, wC = 4, gC = 3, mC = 12;
function yr(e) {
  return { decoded: null, undecodedReason: e };
}
function rk(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function Np(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function bC(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === yC && t.length === 12 ? vC(e, t) : n === wC && t.length === 4 ? kC(e) : yr("unsupported_instruction");
}
function vC(e, t) {
  if (e.length !== 2) return yr("unsupported_instruction");
  const n = Np(e);
  if (!n) return yr("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: rk(t, 4) }, undecodedReason: null };
}
function kC(e) {
  if (e.length !== 3) return yr("unsupported_instruction");
  const t = Np(e);
  if (!t) return yr("unresolved_account");
  const [n, r, i] = t;
  return r !== hC ? yr("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function xC(e, t) {
  const n = t.length === 9 && t[0] === gC && e.length === 3, r = t.length === 10 && t[0] === mC && e.length === 4;
  if (!n && !r) return yr("unsupported_instruction");
  const i = Np(e);
  if (!i) return yr("unresolved_account");
  const o = rk(t, 1);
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
function SC(e, t, n) {
  return e === tk ? bC(t, n) : e === nk ? xC(t, n) : yr("unsupported_program");
}
const _C = 32, Yl = 512, ws = 256, pw = 8, ik = 3, ok = /* @__PURE__ */ new Map([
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
]), sk = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function ak(e) {
  return ok.has(e) ? [] : ["review.note.unknownChain"];
}
function ck(e) {
  const t = ok.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Td(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function dk(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function ti(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = dk(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class hw extends Error {
}
function Cd(e, t, n, r, i, o) {
  if (i > _C) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new hw(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) Cd(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new hw(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Cd(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: ti(t, n) });
}
function AC(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const lk = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], uk = [["token", "address"], ["amount", "uint256"]], EC = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, IC = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: lk } }, PC = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: lk } }, TC = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: uk }
}, CC = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: uk }
};
function gs(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = AC(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const yw = (1n << 256n) - 1n, OC = (1n << 160n) - 1n;
function Xl(e, t, n, r, i) {
  const o = dk(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? ti("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function yi(e) {
  return typeof e == "string" ? e : ti("string", e);
}
function Jl(e, t, n) {
  return { label: e, value: ti("uint256", t), time: "unix-seconds", notes: [n] };
}
function ww(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, ik - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function gw(e, t, n, r) {
  return t.maxima <= ik ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function RC(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (gs(e, t, EC)) {
    const s = Xl("review.field.permitAmount", n.value, yw, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: yi(n.spender), elide: !0 },
        s.field,
        Jl("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: yi(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: ti("uint256", n.nonce) }
      ]
    };
  }
  const i = gs(e, t, IC);
  if (i || gs(e, t, PC)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = ww(s.map((c, d) => {
      const l = Td(c) ? c : {}, u = Xl("review.field.permitTokenAmount", l.amount, OC, "review.value.unlimited", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [
          u.field,
          { label: "review.field.permitToken", index: d + 1, value: yi(l.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: ti("uint48", l.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: gw(
        { label: "review.field.spender", value: yi(n.spender), elide: !0 },
        a,
        s.length,
        Jl("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = gs(e, t, TC);
  if (o || gs(e, t, CC)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = ww(s.map((c, d) => {
      const l = Td(c) ? c : {}, u = Xl("review.field.permitTokenAmount", l.amount, yw, "review.value.maximumOneTime", d + 1);
      return {
        isMax: u.isMax,
        rows: () => [u.field, { label: "review.field.permitToken", index: d + 1, value: yi(l.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: gw(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: yi(n.spender), elide: !0 },
        a,
        s.length,
        Jl("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: ti("uint256", n.nonce) }]
    };
  }
  return null;
}
function fk(e) {
  return e.length <= Yl ? { name: e } : { name: `${e.slice(0, Yl / 2)} … ${e.slice(-Yl / 4)}`, notes: ["review.note.pathShortened"] };
}
function Ql(e) {
  const { name: t, notes: n } = fk(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function BC(e, t) {
  const n = e, r = Td(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: Kv({ domain: r }),
    ...i
  }, s = Qr(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  Cd(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, l = new Set(o.EIP712Domain.map((H) => H.name)), u = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const $ = l.has(H), N = o.EIP712Domain.find((I) => I.name === H), F = $ && N ? ti(N.type, r[H]) : yi(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? ck(F) : F,
      notes: [...H === "chainId" ? ak(F) : [], ...$ ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Td(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? Cd(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const w = h.covered, g = a.omitted + h.omitted;
  let m = null;
  try {
    m = f ? RC(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const v = w.slice(0, pw).map((H) => H.type === "address" ? { ...Ql(H), elide: !0 } : Ql(H)), x = Math.max(0, w.length - pw) + g;
  x > 0 && v.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const b = (H, L = 0) => {
    const $ = Math.max(0, H.length - ws) + L;
    return [
      ...H.slice(0, ws).map(Ql),
      ...$ > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: $ }] }] : []
    ];
  }, A = JSON.stringify(n, null, 2), B = [
    { title: "review.group.typedDomain", fields: b(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: b(w, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, ws).map((H) => {
          const L = fk(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > ws ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - ws }] }] : []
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
    details: B
  };
}
const mw = 3, bw = 3, $C = 3;
function pk(e) {
  return e === tk ? ["review.note.systemProgram"] : e === nk ? ["review.note.tokenProgram"] : [];
}
function Ta(e) {
  return e.length / 2;
}
function hk(e) {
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
function KC(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function vw(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: Ta(e.dataHex) }, "review.note.notDecoded"]
  };
}
function HC(e, t) {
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
function kw(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function UC(e) {
  const t = hk(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Od = (e) => e.kind !== "system-advance-nonce";
function LC(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Od(s.decoded) ? UC(s.decoded) : kw(1) : [{ ...vw(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Od(a) ? (t += 1, t <= mw ? HC(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= bw ? [{ ...vw(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, mw),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, bw),
    ...kw(n)
  ];
}
function zC(e) {
  return Od(e) ? [
    { label: "review.field.instruction", value: KC(e) },
    ...hk(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function NC(e) {
  return e.map((t) => t.index).join(", ");
}
function MC(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: Ta(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: pk(e.programId) },
      ...t ? zC(t) : [],
      { label: "review.field.accountIndexes", value: NC(e.accounts) },
      n
    ]
  };
}
function DC(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Od(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: LC(e),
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
            ...pk(n.address)
          ]
        }))
      },
      ...e.instructions.map(MC),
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
function Xu(e) {
  return sk.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function yk(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function wk(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function FC(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = wk(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= $C ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const xw = ((1n << 256n) - 1n).toString();
function jC(e) {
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
    const i = r.value === xw;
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
    const i = r.value === xw;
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
function VC(e) {
  const t = { label: "review.field.chainId", value: ck(e.chainId), notes: ak(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [sk.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = jC(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, Xu(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...yk(e), elide: !0 }, Xu(e), ...FC(e), t] };
}
function WC(e, t) {
  const n = Qr(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = VC(e);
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
          yk(e),
          Xu(e),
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
          ...wk(e)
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
            notes: [{ key: "review.note.bytes", count: Ta(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function gk(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function qC(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = gk(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: Ta(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Sw = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function GC(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = gk(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), l = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), u = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
          { label: "review.field.addressType", value: e.addressType, notes: [Sw[e.addressType]] },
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
              notes: [Sw[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: Ta(e.unsignedTransaction) }],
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
const ZC = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function _s(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = ZC[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class mk extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const wc = 1232, _w = 64, ms = 32, YC = 32, Aw = 128, Ew = 256;
function at(e, t) {
  throw new mk(e, t);
}
function Iw(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function XC(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function JC(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && at("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && at("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && at("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && at("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class QC {
  bytes;
  offset = 0;
  constructor(t) {
    this.bytes = t;
  }
  get remaining() {
    return this.bytes.length - this.offset;
  }
  u8(t) {
    return this.remaining < 1 && at("truncated", `message ends before ${t}`), this.bytes[this.offset++];
  }
  take(t, n) {
    this.remaining < t && at("truncated", `message ends inside ${n}`);
    const r = this.bytes.subarray(this.offset, this.offset + t);
    return this.offset += t, r;
  }
  compactU16(t) {
    const { value: n, length: r } = JC(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function bk(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) bk(t);
    Object.freeze(e);
  }
  return e;
}
function e3(e, t) {
  e instanceof Uint8Array || at("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== ms) && at("invalid_input", "expected public key must be 32 bytes"), e.length > wc - 1 - _w && at("packet_too_large", `message of ${e.length} bytes cannot fit a ${wc}-byte transaction`);
  const n = new Uint8Array(e), r = _s(new Uint8Array(t)), i = new QC(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & Aw) !== 0) {
    const $ = o & ~Aw;
    $ !== 0 && at("unsupported_version", `Solana message version ${$} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), l = i.compactU16("account key count"), u = i.take(l * ms, "account keys"), f = Array.from({ length: l }, ($, N) => _s(u.subarray(N * ms, (N + 1) * ms))), p = _s(i.take(YC, "recent blockhash")), h = [];
  for (let $ = i.compactU16("instruction count"); $ > 0; $ -= 1) {
    const N = i.u8("instruction program id index"), F = i.take(i.compactU16("instruction account count"), "instruction account indexes"), I = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: N, accountIndexes: F, data: I });
  }
  const w = [];
  if (s === "v0")
    for (let $ = i.compactU16("address table lookup count"); $ > 0; $ -= 1) {
      const N = i.take(ms, "address table key"), F = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), I = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      w.push({ accountKey: N, writableIndexes: F, readonlyIndexes: I });
    }
  i.remaining !== 0 && at("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > l && at("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && at("invalid_header", "header leaves no writable signer to pay the fee");
  let g = 0, m = 0;
  for (const $ of w)
    $.writableIndexes.length + $.readonlyIndexes.length === 0 && at("invalid_address_table_lookup", "an address table lookup loads no account"), g += $.writableIndexes.length, m += $.readonlyIndexes.length;
  const v = l + g + m;
  v > Ew && at("invalid_address_table_lookup", `message addresses ${v} accounts; the limit is ${Ew}`);
  for (const $ of h) {
    ($.programIdIndex === 0 || $.programIdIndex >= l) && at("invalid_program_id_index", `instruction program id index ${$.programIdIndex} is not a static non-payer key`);
    for (const N of $.accountIndexes)
      N >= v && at("invalid_account_index", `instruction account index ${N} is outside the message's ${v} accounts`);
  }
  const x = XC(a) + a * _w + n.length;
  x > wc && at("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${wc}`);
  const b = f.indexOf(r);
  (b === -1 || b >= a) && at("signer_not_required", "the expected key is not a required signer of this message");
  const A = f.map(($, N) => ({
    index: N,
    address: $,
    signer: N < a,
    writable: N < a ? N < a - c : N < l - d
  })), B = w.map(($) => ({
    accountKey: _s($.accountKey),
    writableIndexes: Array.from($.writableIndexes),
    readonlyIndexes: Array.from($.readonlyIndexes)
  })), H = ($) => {
    if ($ < l) return { source: "static", ...A[$] };
    const N = $ - l < g;
    let F = $ - l - (N ? 0 : g);
    for (const [I, P] of B.entries()) {
      const _ = N ? P.writableIndexes : P.readonlyIndexes;
      if (F < _.length)
        return { source: "lookup", index: $, lookupIndex: I, accountKey: P.accountKey, tableIndex: _[F], writable: N };
      F -= _.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map(($, N) => {
    const F = f[$.programIdIndex], I = Array.from($.accountIndexes, H);
    return {
      index: N,
      programIdIndex: $.programIdIndex,
      programId: F,
      accounts: I,
      dataHex: Iw($.data),
      ...SC(F, I, $.data)
    };
  });
  return bk({
    version: s,
    messageHex: Iw(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: b, address: r, isFeePayer: b === 0 },
    staticAccountKeys: A,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: B,
    hasUndecodedContent: B.length > 0 || L.some(($) => $.decoded === null)
  });
}
function Dr(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function gc(e, t) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function Ti(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new y("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function Mp(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) Mp(t);
    Object.freeze(e);
  }
  return e;
}
function Dp(e, t) {
  if (Bc(e), t && typeof t == "object") {
    const n = t.release;
    Bc(n), n && typeof n == "object" && Bc(n.signingContext);
  }
}
function vk(e) {
  const t = Dr(e, "sign request");
  rC(t), Dp(t.signingContext, t.context), en(t);
  const n = Dr(structuredClone(t), "sign request");
  Ti(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Dr(n.material, "material");
  Ti(r, ["name", "envelope"], "material");
  const i = Dr(r.envelope, "envelope");
  Ti(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = hp(n.context);
  Ti(Dr(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = Vf(n.scheme);
  } catch {
    throw new y("invalid_payload", "unsupported signing scheme");
  }
  const a = Dr(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && ul(a), Mp({
    material: {
      name: gc(r.name, "material.name"),
      envelope: {
        ciphertext: gc(i.ciphertext, "envelope.ciphertext"),
        nonce: gc(i.nonce, "envelope.nonce"),
        wrap_meta: gc(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function gt() {
  throw new y("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function Ju(e, t, n) {
  Dp(e.signingContext, e.context), yp({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && gt();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && gt();
  const o = Tt(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? vp(e, o) : void 0;
  s && s.publicKey !== n && gt();
  const a = di(e.signingContext);
  if (Ti(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && di(e.signingContext)) {
    const c = s ? $c.hdInputTypes : $c.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && $c.ecdsaReturnTypes.includes(f)) || gt();
    const d = Dr(r.signingKey, "sign context.release.signingKey");
    Ti(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const l = Dr(r.sandboxCohort, "sign context.release.sandboxCohort");
    Ti(l, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== Ff(e.material.envelope) || Object.keys(l).length !== 2 || l.buildHash !== ye.buildHash || typeof l.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(l.manifestHash)) && gt();
    const u = l.manifestHash.slice(7);
    J(j(u)) !== u && gt(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && gt();
  }
  if (i) {
    const c = ul(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && gt();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && gt();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || re(r.signingContext) !== re(e.signingContext)) && gt();
}
function t3(e) {
  return Dp(e.signingContext, e.context), se(new TextEncoder().encode(il(e.context)));
}
function Pw(e, t) {
  if (Vf(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === jf ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === Ys ? ee("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === Yd ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function n3(e, t) {
  const n = ul(e.signingContext);
  Ju(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = e3(Pf(n.messageHex), Wt(t));
  } catch (i) {
    throw i instanceof mk ? new y("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && gt(), { payload: { kind: "message", messageHex: r.messageHex }, review: DC(r) };
}
function r3(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && gt(), di(r)) {
    if (e.scheme !== sd) throw new y("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = ek(r, r.digest, t, n?.bitcoinReturnKeys);
    return Ju(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: Pw(e.scheme, t),
      review: GC(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = X6(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== Ys)
      throw new y("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === Ys)
      throw new y("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== Yd && e.scheme !== sd)
      throw new y("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = qv(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return Ju(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${Pw(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: WC(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: qC(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...i3(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function i3(e, t) {
  if (e === void 0) return {};
  try {
    const n = BC(e, t);
    return v0(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function kk(e) {
  const t = Tt(e.material.envelope), n = kn(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? vp(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  J6(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? n3(e, o) : r3(e, o, r);
  if (r && !di(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = Qr(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && gt(), s.display = `${ee("review.field.walletAccount")}: ${a}
${ee("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function o3(e) {
  const t = vk(e), { unpacked: n, recordContext: r, content: i } = kk(t), o = t3(t);
  return Mp({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: vp(t, n.recordMetadata) } : {} });
}
async function xk(e, t, n, r = !0) {
  const i = vk(e.request), o = kk(i);
  (!e.verified || re(e.verified.payload) !== re(o.content.payload)) && gt();
  const s = await Fn(n, t);
  return bd({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), Do([i.context]), r && (o.hd ? await ol({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : di(i.signingContext) && await Sk(o, t, () => {
  })), { request: i, ...o };
}
async function Tw(e, t, n) {
  return (await xk(e, t, n)).content;
}
async function Sk(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && gt();
  const i = await Gt(e.unpacked.sealed, t, r);
  try {
    return Z(Se.getPublicKey(i, !0)) !== r.publicKey && gt(), n(i);
  } finally {
    i.fill(0);
  }
}
async function Cw(e, t, n, r) {
  const i = await xk(e, t, n, !di(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (di(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new y("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const l = d?.publicKey ?? c.publicKey, u = s.payload.digest, f = (p) => {
      r(), Do([o.context]);
      const h = ta(p, u, o.scheme);
      return fC(o.signingContext, u, l, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? ol({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : Sk(i, t, f);
  }
  return d ? BI({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? mE(a.sealed, t, c, s.payload.messageHex) : gE(a.sealed, t, c, s.payload.digest, o.scheme);
}
function _k(e, t = e.label) {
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
function s3(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function Qu(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function Ci(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return Ke(n.text);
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
function a3(e) {
  const t = Qu(e, "details");
  if (!Array.isArray(t.rows)) throw new y("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = Qu(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new y("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = Ci(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new y("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new y("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((l, u) => Ci(l, `details.rows[${r}].values[${u}]`)),
        variant: "chips",
        ...d !== void 0 ? { tone: d } : {}
      });
      continue;
    }
    n.push({
      label: a,
      value: Ci(o.value, `details.rows[${r}].value`),
      ...s !== void 0 ? { variant: s } : {}
    });
  }
  return { rows: n };
}
function c3(e) {
  try {
    return v0(e);
  } catch (t) {
    throw new y("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function d3(e) {
  const t = Qu(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new y("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new y("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : j(t.challenge);
  return {
    title: Ci(t.title, "prompt.title"),
    subtitle: Ci(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: Ci(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: a3(t.details) } : {},
    ...t.review !== void 0 ? { review: c3(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: Ci(t.label, "prompt.label")
  };
}
const Ow = 320, Rw = 220, l3 = 6e4, u3 = 1e3;
function f3(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Ow || e.frameHeight < Rw)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > l3 && n.push("parent frame visibility is stale"), (r.frameWidth < Ow || r.frameHeight < Rw) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Bw(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function wi(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function co(e) {
  const t = wi(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function eu(e) {
  return typeof e == "boolean" ? e : void 0;
}
function p3(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function h3(e) {
  if (!e) return;
  const t = Bw(e.value);
  if (!t) return;
  const n = Bw(t.frame) ?? t, r = wi(n.frameWidth) ?? wi(n.width), i = wi(n.frameHeight) ?? wi(n.height), o = wi(n.intersectionRatio), s = eu(n.visibleByIntersectionObserver) ?? eu(n.isVisible) ?? eu(n.visible), a = wi(n.opacity), c = p3(n.pointerEvents), d = co(t.sampledAt) ?? co(t.measuredAt) ?? co(t.timestamp) ?? co(n.sampledAt) ?? co(n.measuredAt) ?? co(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const l = Date.now();
  if (!(d > l + u3))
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
function bt(e) {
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
    parent: h3(e.parentSurface?.())
  }), c = (h) => {
    const w = a(), g = f3(w, { requireFocus: h });
    if (!g.ok) throw new y(g.code, g.detail, !0);
    if (e.requireParentSurface && w.embedded && (g.warnings?.length ?? 0) > 0)
      throw new y("sandbox_not_visible", g.warnings[0], !0);
    for (const m of g.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${m}`);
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
      const w = h[0], g = w?.isVisible;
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
function Ak(e) {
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
async function y3(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await Ri(t, e.vmk, n);
    return { envelope: Bi(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function w3(e) {
  const t = vr(e.curve), n = wE(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await Ri(r, e.vmk, i);
    return {
      envelope: Bi(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: dd(n.publicKey) } : Qr(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function Fp(e) {
  return (e?.kind ?? "static") === "static";
}
function g3(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: hp(n.context)
  };
}
function Ek(e) {
  const t = e[0]?.context.display;
  if (!t) throw new y("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new y("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = $y(e[0].context), r = $w(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new y("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if ($y(s.context) !== n)
      throw new y("invalid_context", "approveRelease batch contexts must share one signed display block");
    if ($w(s.context) !== r)
      throw new y("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = Tt(s.material.envelope), c = a?.kind ?? "static";
    if (!i.has(`${s.material.name}:${c}`))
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
function $w(e) {
  if (!e.grantId) throw new y("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new y("invalid_context", "agent delivery context is missing agent key");
  return re({ agent: e.agent, grantId: e.grantId });
}
async function m3(e) {
  if (e.items.length === 0) throw new y("invalid_payload", "approveRelease requires at least one item");
  const t = Ek(e.items), n = await Fn(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    bd({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  Do(r, e.now);
  const i = await RI(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    bd({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), Do(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = Tt(a.material.envelope);
    if (!Fp(d)) throw new y("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await yE(
        c,
        e.vmk,
        OI(a.context),
        kn(a.material.name, d),
        await CI(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await ia(r, o), { blindBoxes: s };
}
const Kw = "vault-signing-policy-downgrade", b3 = `avibe:vault:signing-policy-downgrade:v1
`, wo = 65536, v3 = /^[A-Za-z0-9_-]{1,80}$/, Hw = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function pe(e) {
  throw new y("policy_context_invalid", e);
}
function gi(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && pe(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && pe(`${n} has missing or unknown fields`), r;
}
function ef(e, t) {
  return (typeof e != "string" || e.length === 0) && pe(`${t} must be a nonempty string`), e;
}
function tu(e, t) {
  return (typeof e != "string" || !v3.test(e)) && pe(`${t} is not a valid ID`), e;
}
function qr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && pe("noncanonical policy base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && pe("policy base64 length or padding is invalid"), r;
}
const k3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function x3(e) {
  let t = 0n;
  for (const i of e) {
    const o = k3.indexOf(i);
    o < 0 && pe("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Uw = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function Lw(e, t, n) {
  (!e.startsWith(`bc1${Uw[t]}`) || e.length !== (n === 20 ? 42 : 62)) && pe("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Uw.indexOf(c);
    return d < 0 && pe("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && pe("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return Tu("bc", t, a) !== e && pe("invalid witness address checksum"), a;
}
function S3(e, t) {
  if (e === null) return null;
  const n = ef(e, `addresses.${t}`);
  if (n.length > 128 && pe("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${Fb(n.slice(2))}` !== n) && pe("noncanonical EIP-55 address");
  else if (t === "btc_segwit") Lw(n, 0, 20);
  else if (t === "btc_taproot") Lw(n, 1, 32);
  else {
    const r = x3(n);
    t === "solana" ? (r.length !== 32 || _s(r) !== n) && pe("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || Mb(r.slice(0, 21)) !== n) && pe("invalid mainnet P2PKH address");
  }
  return n;
}
function _3(e) {
  return b3 + re(e);
}
function Ik(e) {
  return se(new TextEncoder().encode(_3(e)));
}
function ni(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || pe("invalid policy expiry"), n <= 0) throw new y("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new y("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Pk(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > wo) && pe("policy context exceeds its size bound"), en(e);
    const o = gi(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Kw) && pe("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && pe("policy origin or RP does not match this sandbox");
    const s = ef(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && pe("policy expiry must be an exact UTC millisecond date"), qr(o.nonce, 32, 32);
    const c = gi(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && pe("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && pe("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && pe("invalid identity digest");
    const d = gi(c.addresses, Hw, "addresses"), l = Object.fromEntries(Hw.map((g) => [g, S3(d[g], g)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && pe("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && pe("invalid HD account name"), (l.eth === null || l.btc_taproot === null || l.solana === null || l.btc_legacy !== null || l.btc_segwit !== null) && pe("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && pe("ordinary keys cannot carry an HD account");
      const g = l.eth !== null && l.btc_legacy !== null && l.btc_segwit !== null && l.btc_taproot !== null && l.solana === null, m = l.solana !== null && l.eth === null && l.btc_legacy === null && l.btc_segwit === null && l.btc_taproot === null;
      !g && !m && pe("invalid ordinary key address set"), g && c.protection === "protected" && !pC(r) && pe("this sandbox build does not support every protected Bitcoin address type");
    }
    const u = gi(o.change, ["field", "from", "to", "revision"], "change");
    (u.field !== "always_ask" || u.from !== !0 || u.to !== !1 || typeof u.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(u.revision)) && pe("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && pe("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((g) => {
      const m = gi(g, ["factorId", "credentialId"], "factor"), v = tu(m.factorId, "factorId");
      qr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && pe("policy factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: Kw,
      challengeId: tu(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: tu(c.secretId, "secretId"),
        name: ef(c.name, "name"),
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
    return new TextEncoder().encode(re(w)).length > wo && pe("policy context exceeds its UTF-8 size bound"), ni(w, n), w;
  } catch (i) {
    if (i instanceof y) throw i;
    pe("policy context is not canonical JSON");
  }
}
function A3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && pe("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && pe("payload has missing or unknown fields");
  const s = Pk(n.context, t);
  if (!i) return { context: s };
  const a = fd(
    n.prfProbe,
    s.factors.map((c) => c.credentialId)
  );
  return { context: s, prfProbe: a };
}
function E3(e, t) {
  const n = ni(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new y("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(Ik(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({ type: "public-key", id: new Uint8Array(qr(o.credentialId, 1, 1023)).buffer }))
  };
}
function zw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function tf(e, t) {
  try {
    const n = gi(e, ["id", "rawId", "type", "response"], "assertion"), r = qr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== zw(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && pe("assertion does not identify a frozen factor");
    const i = gi(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = qr(i.clientDataJSON, 1, wo), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== zw(Ik(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && pe("assertion client data does not bind this policy context");
    const a = qr(i.authenticatorData, 37, wo), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && pe("assertion RP or UP/UV flags are invalid"), qr(i.signature, 1, wo), i.userHandle !== null && qr(i.userHandle, 0, wo), ni(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "policy_context_invalid" ? n : new y("authorization_result_invalid", "invalid policy assertion");
  }
}
async function I3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? l0(n) : void 0;
  try {
    const i = E3(e);
    r && (i.extensions = Xd(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const s = rs(o);
    let a;
    return n && r && (a = u0(o, s, n, r)), { assertion: tf(s, e), ...a ? { prfProbe: a } : {} };
  } finally {
    r?.fill(0);
  }
}
const Nw = "vault-standard-reveal", P3 = `avibe:vault:standard-reveal:v1
`, go = 65536, T3 = 128, C3 = /^[A-Za-z0-9_-]{1,80}$/, O3 = /^[0-9a-f]{64}$/, R3 = /[\u0000-\u001f\u007f]/;
function We(e) {
  throw new y("standard_reveal_context_invalid", e);
}
function Us(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && We(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && We(`${n} has missing or unknown fields`), r;
}
function nu(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || R3.test(e)) && We(`${t} must be a valid nonempty label`), e;
}
function ru(e, t) {
  return (typeof e != "string" || !C3.test(e)) && We(`${t} is not a valid ID`), e;
}
function Gr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && We("noncanonical base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && We("base64 length or padding is invalid"), r;
}
function B3(e) {
  return P3 + re(e);
}
function Tk(e) {
  return se(new TextEncoder().encode(B3(e)));
}
function Hn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || We("invalid reveal expiry"), n <= 0) throw new y("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new y("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Ck(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > go) && We("reveal context exceeds its size bound"), en(e);
    const i = Us(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Nw) && We("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && We("reveal origin or RP does not match this sandbox");
    const o = nu(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && We("reveal expiry must be an exact UTC millisecond date"), Gr(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !O3.test(i.recipientPublicKeySha256)) && We("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = Us(i.target, ["secretId", "name", "fields"], "target"), c = ru(a.secretId, "target.secretId"), d = nu(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > T3) && We("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((g, m) => {
      const v = nu(g, `target.fields[${m}]`, 128);
      return v <= l && We("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && We("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((g) => {
      const m = Us(g, ["factorId", "credentialId"], "factor"), v = ru(m.factorId, "factorId");
      Gr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && We("reveal factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: Nw,
      challengeId: ru(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(w)).length > go && We("reveal context exceeds its UTF-8 size bound"), Hn(w, n), w;
  } catch (r) {
    if (r instanceof y) throw r;
    We("reveal context is not canonical JSON");
  }
}
function $3(e, t) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && We("payload must be an object");
  const n = e, r = Object.keys(n), i = Object.hasOwn(n, "prfProbe"), o = i ? ["context", "prfProbe"] : ["context"];
  (r.length !== o.length || !o.every((c) => Object.hasOwn(n, c))) && We("payload has missing or unknown fields");
  const s = Ck(n.context, t);
  if (!i) return { context: s };
  const a = fd(
    n.prfProbe,
    s.factors.map((c) => c.credentialId)
  );
  return { context: s, prfProbe: a };
}
function K3(e, t) {
  const n = Hn(e), r = Math.min(12e4, Math.floor(n));
  if (r <= 0) throw new y("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Tk(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: r,
    allowCredentials: e.factors.map((o) => ({
      type: "public-key",
      id: new Uint8Array(Gr(o.credentialId, 1, 1023)).buffer
    }))
  };
}
function Mw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function nf(e, t) {
  try {
    const n = Us(e, ["id", "rawId", "type", "response"], "assertion"), r = Gr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Mw(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && We("assertion does not identify a frozen factor");
    const i = Us(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Gr(i.clientDataJSON, 1, go), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Mw(Tk(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && We("assertion client data does not bind this reveal context");
    const a = Gr(i.authenticatorData, 37, go), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && We("assertion RP or UP/UV flags are invalid"), Gr(i.signature, 1, go), i.userHandle !== null && Gr(i.userHandle, 0, go), Hn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_reveal_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function H3(e, t, n) {
  if (t.aborted) throw t.reason;
  const r = n ? l0(n) : void 0;
  try {
    const i = K3(e);
    r && (i.extensions = Xd(r));
    const o = await navigator.credentials.get({ publicKey: i, signal: t });
    if (t.aborted) throw t.reason;
    if (!o) throw new Error("passkey-cancelled");
    const s = rs(o);
    let a;
    return n && r && (a = u0(o, s, n, r)), { assertion: nf(s, e), ...a ? { prfProbe: a } : {} };
  } finally {
    r?.fill(0);
  }
}
const Dw = "vault-standard-upgrade", U3 = `avibe:vault:standard-upgrade:v1
`, mo = 65536, Ok = 128, L3 = 300 * 1e3, z3 = /^[A-Za-z0-9_-]{1,80}$/, N3 = /^[0-9a-f]{64}$/, M3 = /[\u0000-\u001f\u007f]/, D3 = /^[A-Za-z_][A-Za-z0-9_]*$/, Rk = /^[a-z][a-z0-9_]{0,63}$/;
let nt = null;
const Go = /* @__PURE__ */ new Map();
let li = 0;
function lo(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof y ? t : new y("authorization_cancelled", "upgrade session cancelled", !0);
}
function wr(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new y("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    nt === e && (nt = null), Go.get(e.id) === e && Go.delete(e.id);
  }
}
function jp(e = "upgrade session cancelled") {
  for (const t of [...Go.values()])
    wr(t, e);
}
tl((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    nt && (nt.unlockingWrapMeta === null || !oi(nt.unlockingWrapMeta, e.wrapMeta)) && (n = !0, wr(nt, "vault root changed"));
    for (const r of [...Go.values()])
      (!r.authorized || !oi(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, wr(r, "vault root changed"));
    n && (li += 1);
    return;
  }
  li += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  nt && wr(nt, t), jp(t);
});
function Re(e) {
  throw new y("standard_upgrade_context_invalid", e);
}
function Un(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Re(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Re(`${n} has missing or unknown fields`), r;
}
function Ls(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || M3.test(e)) && Re(`${t} must be a valid nonempty label`), e;
}
function Ki(e, t) {
  return (typeof e != "string" || !z3.test(e)) && Re(`${t} is not a valid ID`), e;
}
function Bt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Re("noncanonical base64");
  const r = j(e);
  return (r.length < t || r.length > n || J(r) !== e) && Re("base64 length or padding is invalid"), r;
}
function F3(e) {
  return U3 + re(e);
}
function Vp(e) {
  return se(new TextEncoder().encode(F3(e)));
}
function wn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Re("invalid upgrade expiry"), n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new y("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Bk(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > mo) && Re("upgrade context exceeds its size bound"), en(e);
    const i = Un(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== Dw) && Re("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Re("upgrade origin or RP does not match this sandbox");
    const o = Ls(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Re("upgrade expiry must be an exact UTC millisecond date"), Bt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !N3.test(i.recipientPublicKeySha256)) && Re("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = Un(i.target, ["secretId", "name", "fields"], "target"), c = Ki(a.secretId, "target.secretId"), d = Ls(a.name, "target.name", 256);
    D3.test(d) || Re("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > Ok) && Re("target.fields must contain 1 to 128 fields");
    let l = "";
    const u = a.fields.map((g, m) => {
      const v = Ls(g, `target.fields[${m}]`, 64);
      return Rk.test(v) || Re(`target.fields[${m}] is not a valid field name`), v <= l && Re("target.fields must be strictly sorted and unique"), l = v, v;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Re("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((g) => {
      const m = Un(g, ["factorId", "credentialId"], "factor"), v = Ki(m.factorId, "factorId");
      Bt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (v <= p || f.has(x)) && Re("upgrade factors must have unique credentials and sorted unique IDs"), p = v, f.add(x), { factorId: v, credentialId: x };
    }), w = {
      v: 1,
      purpose: Dw,
      challengeId: Ki(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: u },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(re(w)).length > mo && Re("upgrade context exceeds its UTF-8 size bound"), wn(w, n), w;
  } catch (r) {
    if (r instanceof y) throw r;
    Re("upgrade context is not canonical JSON");
  }
}
function j3(e, t, n = Date.now()) {
  const r = Un(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Ki(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  const o = Bk(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function V3(e) {
  const t = Un(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Ki(t.upgradeSessionId, "upgradeSessionId"), r = Ki(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new y("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > Ok)
    throw new y("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = Un(o, ["field", "name", "blindBox"], `items[${s}]`), c = Ls(a.field, `items[${s}].field`, 64);
    Rk.test(c) || Re(`items[${s}].field is invalid`);
    const d = Ls(a.name, `items[${s}].name`, 320), l = Un(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (l.scheme !== Ko)
      throw new y("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return Bt(l.enc, 32, 32), Bt(l.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Ko,
        enc: l.enc,
        ct: l.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function W3(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new y("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new y("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Ki(t.upgradeSessionId, "upgradeSessionId") };
}
function Fw(e) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Re("prfUnlock must be an object");
  const t = e, n = Object.hasOwn(t, "credentialIds"), r = Un(e, n ? ["credentialId", "credentialIds", "prfSalt"] : ["credentialId", "prfSalt"], "prfUnlock");
  Bt(r.credentialId, 1, 1023), Bt(r.prfSalt, 16, 128);
  let i;
  if (n) {
    (!Array.isArray(r.credentialIds) || r.credentialIds.length === 0 || r.credentialIds.length > 2) && Re("prfUnlock.credentialIds must contain 1 or 2 credentials");
    const o = /* @__PURE__ */ new Set();
    i = r.credentialIds.map((s) => {
      Bt(s, 1, 1023);
      const a = s;
      return o.has(a) && Re("duplicate credentialId in prfUnlock.credentialIds"), o.add(a), a;
    }), o.has(r.credentialId) || Re("prfUnlock.credentialId must appear in credentialIds");
  }
  return {
    credentialId: r.credentialId,
    ...i ? { credentialIds: i } : {},
    prfSalt: r.prfSalt
  };
}
function rf(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function q3(e) {
  const t = wn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Vp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Bt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function zs(e, t) {
  try {
    const n = Un(e, ["id", "rawId", "type", "response"], "assertion"), r = Bt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== rf(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Re("assertion does not identify a frozen factor");
    const i = Un(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Bt(i.clientDataJSON, 1, mo), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== rf(Vp(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Re("assertion client data does not bind this upgrade context");
    const a = Bt(i.authenticatorData, 37, mo), c = se(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, l) => d === c[l])) && Re("assertion RP or UP/UV flags are invalid"), Bt(i.signature, 1, mo), i.userHandle !== null && Bt(i.userHandle, 0, mo), wn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof y && n.code !== "standard_upgrade_context_invalid" ? n : new y("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function G3(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const c = await navigator.credentials.get({
      publicKey: q3(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!c) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: zs(rs(c), e) };
  }
  const r = n.credentialIds ?? [n.credentialId];
  if (r.some((c) => !e.factors.some((d) => d.credentialId === c)))
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = wn(e), o = Math.min(12e4, Math.floor(i));
  if (o <= 0) throw new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const s = Bt(n.prfSalt, 16, 128), a = await pd(
    r.map((c) => ({ credentialId: c, prfSalt: s })),
    e.rpId,
    Vp(e),
    t,
    o
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: zs(a.assertion, e),
      prfOutput: J(a.prfOutput),
      prfSalt: J(a.prfSalt)
    };
  } finally {
    a.prfOutput.fill(0), s.fill(0);
  }
}
function Z3(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function Y3(e) {
  const t = { name: e.name, kind: "static" }, n = await Ri(e.plaintext, e.vmk, t), r = Bi(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = Tt(i);
    if (o = await Gt(
      s.sealed,
      e.vmk,
      kn(e.name, s.recordMetadata)
    ), !Z3(o, e.plaintext))
      throw new y("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof y && s.code === "upgrade_self_verify_failed" ? s : new y("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function X3() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${rf(e)}`;
}
function Rd(e = "upgrade session cancelled") {
  nt && wr(nt, e);
}
function Ca() {
  li += 1, Rd("vault locked"), jp("vault locked");
}
async function J3(e = Date.now()) {
  const t = ++li;
  Rd("upgrade session superseded");
  const n = await Hb();
  if (li !== t)
    throw n.destroy(), new y("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  Rd("upgrade session superseded");
  const r = X3();
  return nt = {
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
function Oa(e, t = Date.now()) {
  if (!nt || nt.id !== e)
    throw new y("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - nt.createdAt > L3)
    throw li += 1, wr(nt, "upgrade session expired"), new y("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return nt;
}
function Q3(e, t = Date.now()) {
  return Oa(e, t).controller.signal;
}
async function eO(e, t, n, r = Date.now()) {
  const i = Oa(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function mc(e, t, n = Date.now()) {
  const r = Oa(e, n);
  if (r.authorized !== null)
    throw new y("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new y(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function tO(e, t, n, r = Date.now()) {
  const i = Oa(e, r);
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
async function nO(e) {
  const t = Oa(e.upgradeSessionId, e.now);
  nt = null, Go.set(t.id, t);
  try {
    lo(t);
    const n = t.authorized;
    if (!n)
      throw new y("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!oi(e.wrapMeta, n.wrapMeta))
      throw new y("upgrade_root_mismatch", "vault root does not match the authorized upgrade session");
    if (e.requestId !== n.requestId)
      throw new y("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge");
    if (e.items.length !== n.fields.length)
      throw new y("upgrade_fields_mismatch", "blind-box item count does not match authorized fields");
    const r = new Set(n.fields), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    let s = !1;
    for (const c of e.items) {
      if (!r.has(c.field) || i.has(c.field))
        throw new y("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set");
      i.add(c.field);
      const d = c.name === n.secretName, l = c.name === `${n.secretName}.${c.field}`;
      if (!d && !l)
        throw new y("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret");
      if (d) {
        if (s)
          throw new y("upgrade_record_name_mismatch", "multiple items claimed the default secret record name");
        s = !0;
      }
      if (o.has(c.name))
        throw new y("upgrade_record_name_mismatch", "duplicate blind-box record name");
      o.add(c.name);
    }
    const a = [];
    for (const c of e.items) {
      lo(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (u) {
          throw lo(t), u;
        }
        lo(t);
        const l = await Y3({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (u) => e.transformEnvelopeForTest(u, c) } : {}
        });
        lo(t), a.push({ field: c.field, name: c.name, envelope: l });
      } finally {
        d?.fill(0);
      }
    }
    return lo(t), { envelopes: a };
  } finally {
    wr(t, "upgrade session completed");
  }
}
function $k(e) {
  if (e === void 0) {
    li += 1, Rd("upgrade session cancelled"), jp("upgrade session cancelled");
    return;
  }
  const t = nt && nt.id === e ? nt : null, n = Go.get(e) ?? null;
  !t && !n || (li += 1, t && wr(t, "upgrade session cancelled"), n && n !== t && wr(n, "upgrade session cancelled"));
}
const rO = /* @__PURE__ */ new Set([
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
function iO(e) {
  return typeof e == "string" && rO.has(e);
}
const oO = {
  "fbfc3007-154e-4ecc-8c0b-6e020557d7bd": { providerId: "apple_passwords", synced: !0 },
  "dd4ec289-e01d-41c9-bb89-70fa845d4bf2": { providerId: "apple_passwords", synced: !0 },
  "bada5566-a7aa-401f-bd96-45619a55120d": { providerId: "1password", synced: !0 },
  "d548826e-79b4-db40-a3d8-11116f7e8349": { providerId: "bitwarden", synced: !0 },
  "531126d6-e717-415c-9320-3d9aa6981239": { providerId: "dashlane", synced: !0 },
  "50726f74-6f6e-5061-7373-50726f746f6e": { providerId: "proton_pass", synced: !0 },
  "fdb141b2-5d84-443e-8a35-4698c205a502": { providerId: "keepassxc", synced: !1 },
  "ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4": { providerId: "google_password_manager", synced: !0 },
  "adce0002-35bc-c60a-648b-0b25f1f05503": { providerId: "chrome_mac", synced: !1 }
}, sO = /* @__PURE__ */ new Set([
  "apple_passwords",
  "1password",
  "bitwarden",
  "dashlane",
  "proton_pass",
  "google_password_manager"
]), aO = /* @__PURE__ */ new Set(["usb", "nfc", "ble"]), cO = 16, dO = 128 * 1024, lO = new TextDecoder("utf-8", { fatal: !0 });
function Kc(e, t) {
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
function As(e, t, n) {
  if (n > cO) throw new Error("CBOR nesting exceeds bound");
  const { major: r, arg: i, next: o } = Kc(e, t);
  if (r === 0 || r === 1 || r === 7)
    return o;
  if (r === 2 || r === 3) {
    if (o + i > e.length) throw new Error("truncated CBOR string");
    return o + i;
  }
  if (r === 4) {
    let s = o;
    for (let a = 0; a < i; a++) s = As(e, s, n + 1);
    return s;
  }
  if (r === 5) {
    let s = o;
    for (let a = 0; a < i; a++)
      s = As(e, s, n + 1), s = As(e, s, n + 1);
    return s;
  }
  if (r === 6)
    return As(e, o, n + 1);
  throw new Error("invalid CBOR major type");
}
function uO(e) {
  const t = typeof e == "string" ? j(e) : ts(e, "attestationObject");
  if (t.byteLength === 0 || t.byteLength > dO)
    throw new Error("attestationObject length out of bounds");
  const n = Kc(t, 0);
  if (n.major !== 5) throw new Error("attestationObject must be a definite-length CBOR map");
  let r = n.next, i;
  const o = /* @__PURE__ */ new Set();
  for (let s = 0; s < n.arg; s++) {
    const a = Kc(t, r);
    if (a.major !== 3)
      throw new Error("attestationObject map key must be a UTF-8 text string");
    if (a.next + a.arg > t.length) throw new Error("truncated CBOR map key");
    const c = lO.decode(t.subarray(a.next, a.next + a.arg));
    if (o.has(c)) throw new Error(`duplicate key in attestationObject: ${c}`);
    if (o.add(c), r = a.next + a.arg, c === "authData") {
      const d = Kc(t, r);
      if (d.major !== 2 || d.next + d.arg > t.length)
        throw new Error("attestationObject authData must be a definite byte string");
      i = t.slice(d.next, d.next + d.arg), r = d.next + d.arg;
    } else
      r = As(t, r, 1);
  }
  if (r !== t.length) throw new Error("trailing bytes in attestationObject");
  if (!i) throw new Error("attestationObject missing authData");
  return i;
}
function fO(e) {
  if (e.byteLength !== 16) throw new Error("AAGUID must be 16 bytes");
  const t = Array.from(e, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20, 32)}`;
}
function pO(e) {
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
  return { aaguid: fO(e.subarray(37, 53)), authFlags: n };
}
function hO(e) {
  const t = uO(e);
  return pO(t);
}
function yO(e) {
  const t = e.aaguid.toLowerCase(), n = oO[t];
  if (n)
    return {
      aaguid: t,
      providerId: n.providerId,
      independence: "verified",
      synced: n.synced
    };
  const r = (e.transports ?? []).map((s) => String(s).toLowerCase()), i = r.some((s) => aO.has(s)), o = r.includes("internal");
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
function wO(e) {
  const t = e.response, n = t?.attestationObject;
  if (typeof n != "string" || n.length === 0)
    throw new y("authorization_result_invalid", "registration attestationObject is missing");
  const r = Array.isArray(t.transports) ? t.transports.filter((s) => typeof s == "string") : [];
  let i;
  try {
    i = hO(n);
  } catch {
    throw new y("authorization_result_invalid", "registration attestationObject is malformed");
  }
  return {
    ...yO({
      aaguid: i.aaguid,
      be: i.authFlags.be,
      transports: r
    }),
    authFlags: i.authFlags
  };
}
function gO(e) {
  const t = "credential" in e && e.credential ? e.credential : e;
  return wO(t);
}
function mO(e, t, n) {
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
  if (e && sO.has(e) && e === t.providerId)
    throw new y(
      "passkey_same_store",
      "second passkey cannot be stored in the same synced password manager"
    );
  return t;
}
const Bd = "vault-passkey-rotate-authorize", bO = `avibe:vault:passkey-rotate:v1
`, Kk = "vault-passkey-rotate-verify", vO = `avibe:vault:passkey-rotate-verify:v1
`, kO = `avibe:vault:passkey-rotate-context:v1
`, xO = "avibe:vault:passkey-rotate-proof:v1", SO = "avibe:vault:passkey-rotate-proof:v2", _O = "avibe:vault:passkey-rotate-proof-key:v1", Hk = 300 * 1e3, Uk = 30 * 1e3, Hi = 5, Lk = "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945", AO = /* @__PURE__ */ new Set([
  "passkey_same_store_blocked",
  "passkey_same_store_apple",
  "passkey_same_store",
  "passkey_prf_unavailable",
  "passkey_legacy_apple_unconfirmed",
  "passkey_cancelled"
]);
function Hc(e) {
  return AO.has(e);
}
class Eo extends y {
  constructor() {
    super("rotation_session_invalid", "passkey creation is already in progress", !0), this.name = "PasskeyRotateConcurrentCreateError";
  }
}
class zk extends y {
  attemptId;
  constructor(t) {
    super(
      "passkey_legacy_apple_unconfirmed",
      "legacy passkey storage location is unknown; owner confirmation required before saving in Apple Passwords"
    ), this.name = "PasskeyRotateLegacyAppleUnconfirmedError", this.attemptId = t;
  }
}
const jn = new TextEncoder(), Kt = 65536, EO = 4096, Nk = 4 * 1024 * 1024, Uc = /^[0-9a-f]{64}$/, Ui = /^[A-Za-z0-9_-]{16,128}$/, jw = /^[A-Za-z0-9_-]{1,128}$/, IO = /^[A-Za-z_][A-Za-z0-9_]*$/, ya = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, Mk = /^[a-z][a-z0-9_]{0,63}$/, of = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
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
function oe(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || of.test(e) || n && !n.test(e)) && M("invalid passkey rotation field"), e;
}
function Li(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && M("expected a plain object"), e;
}
function it(e, t, n = []) {
  const r = Li(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && M("missing or unexpected rotation fields"), r;
}
function ui(e, t = Kt) {
  let n = t;
  function r(o, s) {
    if ((s > 16 || --n < 0) && M("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || of.test(o)) && M("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && M("invalid rotation array") : Li(o);
      for (const [a, c] of Object.entries(o))
        n -= a.length, (of.test(a) || ["__proto__", "prototype", "constructor"].includes(a)) && M("unsafe rotation field"), r(c, s + 1);
    }
  }
  r(e, 0), en(e);
  const i = JSON.stringify(e);
  return jn.encode(i).length > t && M("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Ln(e) {
  (e.length > Kt || jn.encode(e).length > Kt) && M("rotation JSON exceeds byte limit");
  const t = Li(ui(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && M("duplicate rotation field"), t;
}
function Fe(e, t, n = t) {
  const r = oe(e, Math.ceil(n / 3) * 4), i = j(r);
  return (i.length < t || i.length > n || J(i) !== r) && M("invalid base64 field"), i;
}
function Vw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function Zo(e, t) {
  try {
    const n = j(e), r = j(t);
    return n.length > 0 && te(n, r);
  } catch {
    return !1;
  }
}
function Wp(e) {
  const t = oe(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && M("mixed user handle alphabets");
  const n = j(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && M("invalid user handle"), n;
}
function fl(e) {
  return e == null || iO(e) || M("invalid existingProviderId"), e;
}
function iu(e) {
  if (e == null) return e;
  const t = it(e, [], ["providerId", "createdAt"]), n = fl(t.providerId), r = t.createdAt !== void 0 ? oe(t.createdAt, 64) : void 0;
  return r !== void 0 && !Number.isFinite(Date.parse(r)) && M("invalid uiContext createdAt"), {
    ...n !== void 0 ? { providerId: n } : {},
    ...r !== void 0 ? { createdAt: r } : {}
  };
}
function qp(e) {
  if (e === void 0) return;
  const t = it(e, [], ["firstKey", "targetKey", "otherKey", "newProviderId"]), n = t.firstKey !== void 0 ? iu(t.firstKey) : void 0;
  n === null && M("uiContext.firstKey cannot be null");
  const r = t.targetKey !== void 0 ? iu(t.targetKey) : void 0;
  r === null && M("uiContext.targetKey cannot be null");
  const i = iu(t.otherKey), o = fl(t.newProviderId);
  return {
    ...n !== void 0 ? { firstKey: n } : {},
    ...r !== void 0 ? { targetKey: r } : {},
    ...i !== void 0 ? { otherKey: i } : {},
    ...o !== void 0 ? { newProviderId: o } : {}
  };
}
function PO(e) {
  if (e !== void 0) {
    if (e === "add" || e === "replace") return e;
    M("invalid rotation mode");
  }
}
function TO(e) {
  const t = it(ui(e), ["daemon"]), { verificationKeys: n } = it(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && M("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = it(i, ["alg", "keyId", "publicKey"]), s = oe(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(s)) && M("invalid daemon key"), r.add(s);
    const a = oe(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(a) ? Ge(a.replace(/^0x/, "")) : Fe(a, 32), d = It.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && M("invalid daemon key point");
  }
  return t;
}
function Gp(e) {
  const t = it(e, ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  (t.kind !== "passkey" || t.kdf !== "webauthn-prf-hkdf-sha256") && M("unexpected VMK copy");
  const n = Fe(t.credential_id, 1, 1023), r = Fe(t.nonce, 12);
  Fe(t.wrapped, 48);
  const i = Fe(t.prf_salt, 32);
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
function Dk(e) {
  try {
    return Gp(e).copy;
  } catch {
    return null;
  }
}
function CO(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.credential_id;
  if (!(typeof t != "string" || !t.length))
    try {
      return Fe(t, 1, 1023), t;
    } catch {
      return;
    }
}
function Zp(e, t, n) {
  if (it(e, ["v", "copies"], ["rp_id", "vault_user_handle", "root_meta", ...t ? [] : ["scheme"]]), e.scheme !== void 0 && e.scheme !== Gs && M("unexpected wrap scheme"), (e.copies.length < n.minCopies || e.copies.length > n.maxCopies) && M(
    `rotation requires ${n.minCopies === n.maxCopies ? n.minCopies : `${n.minCopies}-${n.maxCopies}`} VMK copies`
  ), e.rp_id !== void 0 && oe(e.rp_id, 253), e.vault_user_handle !== void 0 && (n.requireEncodedHandle ?? t ? Wp(e.vault_user_handle) : oe(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const r = it(e.root_meta, ["v", "nonce", "ciphertext"]);
    r.v !== 1 && M("invalid root metadata box"), Fe(r.nonce, 12), Fe(r.ciphertext, 16, Kt);
  }
}
function Ns(e, t, n = {}) {
  const r = je(Ln(e)), i = n.minCopies ?? 1, o = n.maxCopies ?? 1;
  Zp(r, t, {
    minCopies: i,
    maxCopies: o,
    ...n.requireEncodedHandle !== void 0 ? { requireEncodedHandle: n.requireEncodedHandle } : {}
  });
  let s;
  const a = [], c = [];
  for (const d of r.copies) {
    const { credBytes: l, nonceBytes: u, saltBytes: f } = Gp(d);
    s ? te(f, s) || M("mismatched passkey PRF salt across copies") : s = f, a.some((p) => te(p, l)) && M("duplicate credential_id in rotation root"), c.some((p) => te(p, u)) && M("duplicate nonce in rotation root"), a.push(l), c.push(u);
  }
  return r;
}
function Fk(e, t) {
  const n = je(Ln(e));
  Zp(n, !1, { minCopies: 2, maxCopies: 2 });
  let r = -1, i = null;
  for (let c = 0; c < n.copies.length; c++) {
    const d = Dk(n.copies[c]);
    if (d && d.credential_id === t) {
      r = c, i = d;
      break;
    }
  }
  (r < 0 || !i) && M("authorizing factor does not match a valid copy in 2-key root");
  const o = n.copies[1 - r], s = CO(o), a = s && !Zo(s, t) ? s : void 0;
  return {
    meta: n,
    authorizingCopyIndex: r,
    authorizingCopy: i,
    ...a ? { discardedTargetCredentialId: a } : {}
  };
}
function $d(e, t) {
  if (t === null)
    return oe(e, 321, ya);
  if (oe(t, 64, Mk), e.includes(".")) {
    const r = oe(e, 321, ya);
    return r.endsWith(`.${t}`) || M("record field does not match dotted record name"), r;
  }
  return `${oe(e, 256, IO)}.${t}`;
}
function pl(e) {
  (!Array.isArray(e) || e.length > EO) && M("rotation records must be a bounded array");
  const t = /* @__PURE__ */ new Set(), n = [];
  for (const r of e) {
    const i = it(r, ["record_key", "name", "field", "dek_nonce", "wrapped_dek"], ["record_meta"]), o = oe(i.record_key, 256);
    t.has(o) && M("duplicate record_key in rotation records"), t.add(o);
    const s = i.field === null ? null : oe(i.field, 64, Mk), a = oe(i.name, 321, ya), c = $d(a, s);
    Fe(i.dek_nonce, 12), Fe(i.wrapped_dek, 48);
    let d;
    if (i.record_meta === void 0 || i.record_meta === null)
      d = i.record_meta;
    else {
      const l = ui(i.record_meta, Kt);
      kn(c, l), d = l;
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
function jk(e) {
  return [...e].map((t) => ({
    record_key: t.record_key,
    name: t.name,
    field: t.field,
    dek_nonce: t.dek_nonce,
    wrapped_dek: t.wrapped_dek
  })).sort((t, n) => t.record_key < n.record_key ? -1 : t.record_key > n.record_key ? 1 : 0);
}
function OO(e) {
  const t = jk(e);
  return Z(se(jn.encode(re(t))));
}
function pn(e) {
  return xr(() => {
    const t = je(Ln(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return Z(se(jn.encode(re(t))));
  });
}
function Yp(e) {
  const { daemonSignature: t, ...n } = e;
  return re(n);
}
function Vk(e) {
  return se(jn.encode(bO + Yp(e)));
}
function Wk(e) {
  return se(jn.encode(vO + Yp(e)));
}
async function Kd(e, {
  rotationId: t,
  serverNonce: n,
  newWrapMeta: r,
  mode: i,
  rewrappedDigest: o
}) {
  e.length !== 32 && M("invalid VMK length");
  const s = xr(() => {
    Ln(r);
    const l = Gf(r), u = je(l), f = i === void 0 ? 1 : 2, p = i === "add" ? 2 : 1, h = i === void 0 || i === "replace" && u.copies.length === 1;
    return Ns(l, !0, { minCopies: p, maxCopies: f, requireEncodedHandle: h });
  });
  let a;
  i === "replace" ? (oe(o, 64, Uc), a = re({
    domain: SO,
    mode: i,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: s,
    rewrappedDigest: o
  })) : (o !== void 0 && M("rewrappedDigest is only valid for replace mode"), a = re({
    domain: xO,
    rotationId: t,
    serverNonce: n,
    newWrapMeta: s
  }));
  const c = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), d = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: jn.encode(_O) },
    c,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return Z(new Uint8Array(await crypto.subtle.sign("HMAC", d, jn.encode(a))));
}
function Xp(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new y("context_expired", "passkey rotation expired", !0);
}
function qt(e, t = Date.now(), n = Hk) {
  const r = Date.parse(e);
  return Xp(r, t), Math.min(n, r - t);
}
function qk(e, t, n, r) {
  const i = it(ui(e), [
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
    ...n === Bd ? ["factors"] : ["serverNonce", "newRootSha256", "factor"]
  ], [
    "daemonSignature",
    "mode",
    ...n === Kk ? ["rewrappedDigest"] : []
  ]), o = PO(i.mode);
  (i.v !== 1 || i.purpose !== n || oe(i.rpId, 253) !== t.hostname || oe(i.origin, 512) !== t.origin) && M("rotation purpose, version, origin or RP mismatch"), oe(i.vaultHost, 256), oe(i.rotationId, 128, Ui), oe(i.challengeId, 128, jw), Ui.test(oe(i.nonce, 128)) || Fe(i.nonce, 32);
  const s = Date.parse(oe(i.expiresAt, 32));
  (!Number.isFinite(s) || new Date(s).toISOString() !== i.expiresAt) && M("invalid rotation expiry"), Xp(s, r);
  const a = o === void 0 ? 1 : 0;
  if ((typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < a) && M("invalid rotation protectedCount"), oe(i.oldRootSha256, 64, Uc), i.daemonSignature !== void 0) {
    const d = it(i.daemonSignature, ["alg", "keyId", "value"]);
    d.alg !== "ed25519" && M("invalid daemon signature algorithm"), oe(d.keyId, 256), oe(d.value, 130);
  }
  function c(d) {
    const l = it(d, ["factorId", "credentialId"]);
    return oe(l.factorId, 128, jw), Fe(l.credentialId, 1, 1023), l.credentialId;
  }
  return n === Bd ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && M("invalid factor set"), (new Set(i.factors.map(c)).size !== i.factors.length || new Set(i.factors.map((d) => d.factorId)).size !== i.factors.length) && M("duplicate rotation factor")) : (c(i.factor), oe(i.serverNonce, 128, Ui), oe(i.newRootSha256, 64, Uc) === i.oldRootSha256 && M("rotation requires a different root"), o === "replace" ? (oe(i.rewrappedDigest, 64, Uc), i.protectedCount === 0 && i.rewrappedDigest !== Lk && M("empty replace rotation must carry empty rewrappedDigest")) : i.rewrappedDigest !== void 0 && M("rewrappedDigest is only valid in replace mode")), i;
}
function RO(e) {
  const t = it(e, ["name", "ciphertext", "nonce", "wrap_meta"]), n = {
    name: oe(t.name, 321, ya),
    ciphertext: oe(t.ciphertext, 15e5),
    nonce: oe(t.nonce, 16),
    wrap_meta: oe(t.wrap_meta, Kt)
  };
  return Fe(n.nonce, 12), Fe(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function BO(e) {
  const t = it(e, ["name", "ciphertext", "nonce", "wrap_meta"], ["record_key"]), n = {
    name: oe(t.name, 321, ya),
    ciphertext: oe(t.ciphertext, 15e5),
    nonce: oe(t.nonce, 16),
    wrap_meta: oe(t.wrap_meta, Kt),
    ...t.record_key !== void 0 ? { record_key: oe(t.record_key, 256) } : {}
  };
  return Fe(n.nonce, 12), Fe(n.ciphertext, 16, 1024 * 1024 + 16), n;
}
function Jp(e, t, n = Date.now()) {
  return xr(() => {
    const r = it(e, ["context", "wrapMeta"], ["existingProviderId", "uiContext"]), i = qk(r.context, t, Bd, n);
    i.mode === void 0 && (Object.hasOwn(r, "existingProviderId") || Object.hasOwn(r, "uiContext")) && M("existingProviderId and uiContext are not valid on legacy rotation");
    const o = fl(r.existingProviderId), s = qp(r.uiContext), a = oe(r.wrapMeta, Kt), c = je(Ln(a));
    let d;
    if (i.mode === "replace" && c.copies.length === 2) {
      i.factors.length !== 1 && M("2-key replace requires exactly one authorizing surviving factor");
      const l = i.factors[0].credentialId;
      d = Fk(a, l).meta;
    } else {
      const l = i.mode === "replace" ? 2 : 1;
      d = Ns(a, !1, { minCopies: 1, maxCopies: l }), i.factors.some((u) => u.credentialId === d.copies[0].credential_id) || M("old rotation root mismatch");
    }
    return (d.rp_id !== void 0 && d.rp_id !== t.hostname || pn(a) !== i.oldRootSha256) && M("old rotation root mismatch"), {
      context: i,
      wrapMeta: a,
      ...o !== void 0 ? { existingProviderId: o } : {},
      ...s !== void 0 ? { uiContext: s } : {}
    };
  });
}
function Gk(e) {
  return xr(() => {
    const t = it(
      e,
      ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"],
      ["records", "existingProviderId", "uiContext"]
    ), n = oe(t.rotationId, 128, Ui), r = oe(t.serverNonce, 128, Ui), i = oe(t.vaultUserHandle, 88);
    Wp(i);
    const o = Li(ui(t.authzRegistrationOptions, Kt)), s = fl(t.existingProviderId), a = qp(t.uiContext), c = t.records !== void 0 ? pl(ui(t.records, Nk)) : void 0;
    return {
      rotationId: n,
      serverNonce: r,
      vaultUserHandle: i,
      authzRegistrationOptions: o,
      ...c !== void 0 ? { records: c } : {},
      ...s !== void 0 ? { existingProviderId: s } : {},
      ...a !== void 0 ? { uiContext: a } : {}
    };
  });
}
function Qp(e, t, n = Date.now()) {
  return xr(() => {
    const r = it(e, ["context", "stagedNewWrapMeta", "sampleRecord"], ["uiContext"]), i = qk(r.context, t, Kk, n);
    i.mode === void 0 && Object.hasOwn(r, "uiContext") && M("uiContext is not valid on legacy rotation");
    const o = qp(r.uiContext), s = i.mode, a = oe(r.stagedNewWrapMeta, Kt), c = s === "add" ? 2 : 1, d = s === void 0 ? 1 : 2, l = je(Ln(a)), u = s === void 0 || s === "replace" && l.copies.length === 1, f = Ns(a, !0, { minCopies: c, maxCopies: d, requireEncodedHandle: u });
    if ((f.rp_id !== t.hostname || pn(a) !== i.newRootSha256) && M("staged rotation root mismatch"), s === "add" ? f.copies[1].credential_id !== i.factor.credentialId && M("staged add root second copy does not match verification factor") : s === "replace" ? f.copies.some((m) => m.credential_id === i.factor.credentialId) || M("staged replace root does not contain verification factor") : f.copies[0].credential_id !== i.factor.credentialId && M("staged rotation root mismatch"), i.protectedCount === 0)
      return r.sampleRecord !== null && M("sampleRecord must be null when protectedCount is 0"), { context: i, stagedNewWrapMeta: a, sampleRecord: null, ...o !== void 0 ? { uiContext: o } : {} };
    r.sampleRecord === null && M("sampleRecord is required when protectedCount > 0");
    const p = RO(r.sampleRecord), h = Ln(p.wrap_meta), w = Tt(p);
    Fe(w.sealed.dek_nonce, 12), Fe(w.sealed.wrapped_dek, 48);
    const g = pn(w.vmkWrapMeta);
    if (s === "replace") {
      let m;
      g === i.newRootSha256 ? m = Ns(w.vmkWrapMeta, !1, {
        minCopies: 1,
        maxCopies: 2,
        requireEncodedHandle: f.copies.length === 1
      }) : g === i.oldRootSha256 ? (m = je(Ln(w.vmkWrapMeta)), Zp(m, !1, { minCopies: 1, maxCopies: 2 }), m.copies.some((v) => {
        const x = Dk(v);
        return x !== null && x.credential_id === i.factor.credentialId;
      }) && M("invalid replace rotation sample or root transition")) : M("invalid replace rotation sample or root transition"), (m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || re(h.record_meta) !== re(w.recordMetadata)) && M("invalid replace rotation sample or root transition");
    } else {
      const m = Ns(w.vmkWrapMeta, !1, { minCopies: 1, maxCopies: s === void 0 ? 1 : 2 });
      s === "add" ? (g !== i.oldRootSha256 || m.copies.length !== 1 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id !== f.copies[0].credential_id || m.copies[0].credential_id === i.factor.credentialId || re(h.record_meta) !== re(w.recordMetadata)) && M("invalid add rotation sample or root transition") : (g !== i.oldRootSha256 || m.rp_id && m.rp_id !== t.hostname || m.root_meta && !f.root_meta || m.copies[0].credential_id === i.factor.credentialId || re(h.record_meta) !== re(w.recordMetadata)) && M("invalid rotation sample or root transition");
    }
    return { context: i, stagedNewWrapMeta: a, sampleRecord: p, ...o !== void 0 ? { uiContext: o } : {} };
  });
}
function Zk(e) {
  return xr(() => {
    const t = it(e, ["rotationId", "records"], ["sampleRecord", "vaultUserHandle"]), n = oe(t.rotationId, 128, Ui), r = pl(ui(t.records, Nk)), i = t.sampleRecord === void 0 || t.sampleRecord === null ? t.sampleRecord : BO(t.sampleRecord), o = t.vaultUserHandle !== void 0 ? oe(t.vaultUserHandle, 256) : void 0;
    return {
      rotationId: n,
      records: r,
      ...i !== void 0 ? { sampleRecord: i } : {},
      ...o !== void 0 ? { vaultUserHandle: o } : {}
    };
  });
}
function Yk(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function Xk(e, t, n) {
  try {
    const r = ui(e, Kt * 4);
    it(r, ["type", "id", "rawId", "response"]);
    const i = it(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Ln(new TextDecoder("utf-8", { fatal: !0 }).decode(Fe(i.clientDataJSON, 1, Kt))), s = t.purpose === Bd ? Vk(t) : Wk(t), a = Fe(i.authenticatorData, 37, Kt);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== Vw(Fe(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== Vw(s) || (a[32] & 5) !== 5 || !te(a.subarray(0, 32), se(jn.encode(t.rpId)))) && M("rotation assertion binding mismatch"), Fe(i.signature, 1, Kt), i.userHandle !== null && Fe(i.userHandle, 1, 64), r;
  } catch {
    throw new y("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function Jk(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Fn(t, n);
    if (!i && !r) return null;
    if (i && r && zb({
      rootMetadata: TO(i),
      keyId: r.keyId,
      signature: r.value,
      message: kO + Yp(e)
    })) return i;
  } catch {
  }
  throw new y("context_signature_invalid", "rotation daemon signature is invalid");
}
let Pe = null, Yo = 0;
function $O() {
  return Yo;
}
function Ra(e) {
  const t = e.pendingCandidate;
  t && (e.pendingCandidate = null, t.prfOutput.fill(0), t.prfSalt.fill(0));
}
function Ms(e, t) {
  e.madePasskey = !0;
  try {
    const n = j(t);
    if (n.length === 0 || e.rejectedCredentialIds.some((r) => te(r, n))) return;
    e.rejectedCredentialIds.push(n);
  } catch {
  }
}
function gn(e, t, n = "authorization_cancelled") {
  Pe === e && (Pe = null), clearTimeout(e.timer), Ra(e), e.oldVmk?.fill(0), e.oldVmk = null, e.authorizingPrfOutput?.fill(0), e.authorizingPrfOutput = null, e.oldPrfSalt?.fill(0), e.oldPrfSalt = null;
  for (const r of e.rejectedCredentialIds) r.fill(0);
  e.rejectedCredentialIds = [], e.controller.abort(new y(n, t, !0));
}
function eh(e = "passkey rotation cancelled") {
  ++Yo, Pe && gn(Pe, e);
}
tl(() => eh("vault lifecycle reset"));
function Io() {
  return Pe !== null;
}
function we(e, t = Date.now()) {
  if (Pe !== e || e.controller.signal.aborted)
    throw new y("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw gn(e, "passkey rotation expired"), new y("context_expired", "passkey rotation expired", !0);
}
function Yi(e, t) {
  const n = Pe;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new y("rotation_session_invalid", "no matching authorized rotation", !0);
  return we(n, t), n;
}
function th(e) {
  return Yi(e).controller.signal;
}
function ou(e, t = Date.now()) {
  const n = Yi(e, t), r = (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldPrfSalt ? J(n.oldPrfSalt) : void 0;
  return {
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    oldCopyCount: n.oldCopyCount,
    existingProviderId: n.existingProviderId,
    vaultHost: n.vaultHost,
    expiresAtMs: n.expiresAtMs,
    ...r !== void 0 ? { prfSalt: r } : {},
    retriesRemaining: Math.max(0, Hi - n.createAttemptCount),
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i))
  };
}
function su(e) {
  return !Pe || Pe.rotationId !== e ? !1 : Pe.madePasskey || Pe.rejectedCredentialIds.length > 0 || Pe.pendingCandidate !== null;
}
function zi(e, t) {
  const n = xr(() => Wp(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = j(r);
    } catch {
    }
  if (r && (r === t || te(jn.encode(r), n)) || i && te(i, n) || e.oldUserId && te(j(e.oldUserId), n))
    throw new y("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function KO(e) {
  const t = oe(e, 1368, /^[A-Za-z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && M("mixed excludeCredentials id alphabets");
  const n = j(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 1023 || r !== i && r !== i.replace(/=+$/, "")) && M("invalid excludeCredentials id encoding"), n;
}
function Lc(e, t) {
  const n = Yi(e.rotationId, t);
  n.mode === void 0 && (e.records !== void 0 || e.existingProviderId !== void 0) && M("legacy rotation does not accept records or existingProviderId"), n.mode !== "replace" && e.records !== void 0 && M("records are only accepted in replace mode"), n.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== n.existingProviderId && M("existingProviderId mismatch between authorize and create"), (n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) && n.oldVaultUserHandle || zi(n, e.vaultUserHandle);
  const i = e.authzRegistrationOptions, o = Object.hasOwn(i, "webauthn") ? Li(i.webauthn) : i;
  if (zi(n, oe(Li(o.user).id, 88)), n.mode === "add" || n.mode === "replace" && n.oldCopyCount === 2) {
    const s = o.excludeCredentials;
    (!Array.isArray(s) || s.length !== 1) && M("excludeCredentials must contain strictly the single surviving/existing credential");
    const a = Li(s[0]);
    a.type !== "public-key" && M("excludeCredentials entry must have type public-key");
    const c = xr(() => KO(a.id)), d = j(n.oldCredentialId);
    te(c, d) || M("excludeCredentials id must match the surviving/existing credential");
  } else if (n.mode === "replace" && n.oldCopyCount === 1) {
    const s = o.excludeCredentials;
    s !== void 0 && (!Array.isArray(s) || s.length !== 0) && M("1-key replace must not exclude existing credentials");
  }
}
function Ww(e, t = Date.now()) {
  if (Pe && Pe.rotationId === e.rotationId && Pe.phase === "creating")
    throw new Eo();
  const n = Yi(e.rotationId, t);
  if (n.pendingCandidate && (Ms(n, n.pendingCandidate.credentialId), Ra(n)), Lc(e, t), n.createAttemptCount >= Hi)
    throw gn(n, "passkey rotation max retries reached"), new y("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
  return n.phase = "creating", n.createAttemptCount += 1, n.lastAttemptId += 1, {
    attemptId: n.lastAttemptId,
    retriesRemaining: Hi - n.createAttemptCount,
    rejectedCredentialIds: n.rejectedCredentialIds.map((r) => new Uint8Array(r))
  };
}
function HO(e) {
  const t = e.now ?? Date.now(), n = Pe;
  if (!n || n.rotationId !== e.rotationId || n.phase !== "creating" || n.lastAttemptId !== e.attemptId)
    throw new y("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
  we(n, t), e.code !== "passkey_same_store_blocked" && e.rejectedCredentialId && Ms(n, e.rejectedCredentialId);
  const r = Math.max(0, Hi - n.createAttemptCount);
  return Hc(e.code) && r > 0 ? (n.phase = "authorized", {
    keptAlive: !0,
    attemptId: e.attemptId,
    retriesRemaining: r,
    rejectedCredentialIds: n.rejectedCredentialIds.map((i) => new Uint8Array(i)),
    restartRequired: !1
  }) : (gn(n, "passkey rotation create failed"), {
    keptAlive: !1,
    attemptId: e.attemptId,
    retriesRemaining: 0,
    rejectedCredentialIds: [],
    restartRequired: !1
  });
}
function Qk(e, t = Date.now()) {
  const n = Pe;
  !n || n.rotationId !== e || (Ra(n), n.phase === "creating" && (we(n, t), n.phase = "authorized"));
}
async function UO(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== Yo)
    throw new y("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r, existingProviderId: i } = Jp(
    {
      context: e.context,
      wrapMeta: e.wrapMeta,
      ...e.existingProviderId !== void 0 ? { existingProviderId: e.existingProviderId } : {}
    },
    Yk(e.context),
    t
  ), o = je(Ln(r)), s = o.copies.length;
  let a, c = 0, d, l;
  if (n.mode === "replace" && s === 2) {
    const m = n.factors[0].credentialId, v = Fk(r, m);
    a = v.meta, c = v.authorizingCopyIndex, d = v.authorizingCopy, l = v.discardedTargetCredentialId;
  } else
    a = o, d = Gp(a.copies[0]).copy;
  const u = d.credential_id, f = Xk(e.assertion, n, u), p = n.mode === "add" || n.mode === "replace" && s === 2, h = {
    rotationId: n.rotationId,
    ...n.mode !== void 0 ? { mode: n.mode } : {},
    rpId: n.rpId,
    ...a.rp_id !== void 0 ? { oldRpId: a.rp_id } : {},
    vaultHost: n.vaultHost,
    oldWrapMeta: r,
    oldCopyCount: s,
    authorizingCopy: { ...d },
    ...l ? { discardedTargetCredentialId: l } : {},
    oldCredentialId: u,
    authorizingCopyIndex: c,
    authorizingCopyNonce: d.nonce,
    oldPrfSalt: p ? j(d.prf_salt) : null,
    authorizingPrfOutput: p ? new Uint8Array(e.prfOutput) : null,
    existingProviderId: i ?? null,
    oldVaultUserHandle: a.vault_user_handle,
    ...a.root_meta ? { oldRootMetaNonce: a.root_meta.nonce } : {},
    oldUserId: f.response.userHandle,
    oldVmk: null,
    existingRootMeta: null,
    protectedCount: n.protectedCount,
    phase: "authorizing",
    createAttemptCount: 0,
    lastAttemptId: 0,
    rejectedCredentialIds: [],
    pendingCandidate: null,
    madePasskey: !1,
    controller: new AbortController(),
    expiresAtMs: Math.min(t + Hk, Date.parse(n.expiresAt))
  }, w = new Uint8Array(e.prfOutput), g = Pe;
  ++Yo, Pe = h, g && gn(g, "rotation superseded");
  try {
    we(h, e.now), h.timer = setTimeout(
      () => gn(h, "passkey rotation expired", "passkey_rotate_expired"),
      h.expiresAtMs - (e.now ?? Date.now())
    );
    const m = await ur(r, { kind: "passkey", prfOutput: w, prfSalt: e.prfSalt, ...is(f) });
    return h.oldVmk = m, we(h, e.now), h.existingRootMeta = await Jk(n, r, m), we(h, e.now), h.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: f };
  } catch (m) {
    throw gn(h, "rotation authorization failed"), m;
  } finally {
    w.fill(0);
  }
}
async function ex(e, t, n, r, i) {
  if (r.protectedCount === 0)
    return e.length !== 0 && M("records must be empty when protectedCount is 0"), { rewrappedRecords: [], rewrappedDigest: Lk };
  e.length < r.protectedCount && M("rotation records count is smaller than protectedCount");
  const o = [];
  for (const c of e) {
    const d = $d(c.name, c.field), l = kn(d, c.record_meta ?? void 0), u = await JA(
      { dek_nonce: c.dek_nonce, wrapped_dek: c.wrapped_dek },
      t,
      n,
      l
    );
    we(r, i), o.push({
      record_key: c.record_key,
      name: c.name,
      field: c.field,
      dek_nonce: u.dek_nonce,
      wrapped_dek: u.wrapped_dek
    });
  }
  const s = jk(o), a = OO(s);
  return { rewrappedRecords: s, rewrappedDigest: a };
}
function LO(e, t) {
  const n = "credential" in e && e.credential ? e.credential : e;
  if (typeof n.rawId != "string" || !Zo(n.rawId, t))
    throw new y("authorization_result_invalid", "registration rawId does not match created credentialId");
  return gO(e);
}
async function tx(e) {
  const { session: t, rotationId: n, serverNonce: r, vaultUserHandle: i, rpId: o, credentialId: s, prfOutput: a, prfSalt: c, provider: d, now: l } = e, u = t.oldVmk;
  let f, p, h;
  try {
    if (t.mode === "add") {
      if (e.records !== void 0 && M("add mode does not accept records"), (!t.oldPrfSalt || !t.authorizingPrfOutput || t.oldCopyCount !== 1) && M("add session state is incomplete"), (c.length !== 32 || !te(c, t.oldPrfSalt)) && M("add passkey must use the existing shared prf_salt"), te(a, t.authorizingPrfOutput))
        throw new y("passkey_same_store", "second passkey returned identical PRF output");
      const H = { ...t.authorizingCopy }, L = j(H.nonce), $ = await Os(
        u,
        { kind: "passkey", prfOutput: a, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [L] }
      );
      we(t, l);
      const N = JSON.stringify({ v: 1, copies: [H, $] }), F = t.oldVaultUserHandle ?? i;
      t.oldVaultUserHandle || zi(t, F);
      let I = ea(N, { rpId: o, vaultUserHandle: F });
      if (t.existingRootMeta) {
        const _ = await Ho(u, t.existingRootMeta, I, {
          forbiddenNonces: t.oldRootMetaNonce ? [j(t.oldRootMetaNonce)] : void 0
        });
        we(t, l), I = Uo(I, _);
        const S = await Fn(I, u);
        we(t, l), re(S) !== re(t.existingRootMeta) && M("add metadata did not authenticate");
      }
      f = await ur(I, {
        kind: "passkey",
        prfOutput: t.authorizingPrfOutput,
        prfSalt: t.oldPrfSalt,
        credentialId: H.credential_id
      }), we(t, l), te(f, u) || M("existing copy VMK self-test failed"), f.fill(0), f = void 0, p = await ur(I, {
        kind: "passkey",
        prfOutput: a,
        prfSalt: t.oldPrfSalt,
        credentialId: s
      }), we(t, l), te(p, u) || M("new copy VMK self-test failed"), p.fill(0), p = void 0, pn(I) === pn(t.oldWrapMeta) && M("add rotation did not produce a new root");
      const P = await Kd(u, { rotationId: n, serverNonce: r, newWrapMeta: I, mode: "add" });
      return we(t, l), {
        rotationId: n,
        newWrapMeta: I,
        tag1: P,
        provider: d
      };
    }
    const w = e.records !== void 0 ? pl(e.records) : [];
    h = Qs(), te(h, u) && (h.fill(0), h = Qs()), te(h, u) && M("fresh VMK collided with old VMK");
    const g = t.oldCopyCount === 2;
    let m, v;
    if (g) {
      if ((!t.oldPrfSalt || !t.authorizingPrfOutput) && M("2-key replace session state is incomplete"), (c.length !== 32 || !te(c, t.oldPrfSalt)) && M("2-key replace must keep the existing shared prf_salt"), te(a, t.authorizingPrfOutput))
        throw new y("passkey_same_store", "replacement passkey returned identical PRF output to surviving passkey");
      const H = j(t.authorizingCopyNonce), L = await Os(
        h,
        {
          kind: "passkey",
          prfOutput: t.authorizingPrfOutput,
          prfSalt: t.oldPrfSalt,
          credentialId: t.oldCredentialId
        },
        { forbiddenNonces: [H] }
      );
      we(t, l);
      const $ = j(L.nonce);
      te($, H) && M("surviving copy nonce did not change during VMK renewal");
      const N = await Os(
        h,
        { kind: "passkey", prfOutput: a, prfSalt: t.oldPrfSalt, credentialId: s },
        { forbiddenNonces: [H, $] }
      );
      we(t, l), m = JSON.stringify({ v: 1, copies: [L, N] }), v = t.oldVaultUserHandle ?? i, t.oldVaultUserHandle || zi(t, v);
    } else {
      zi(t, i);
      const H = j(t.authorizingCopy.prf_salt);
      (c.length !== 32 || te(c, H)) && M("1-key replace requires a fresh 32-byte prf_salt"), m = await qf(h, [{ kind: "passkey", prfOutput: a, prfSalt: c, credentialId: s }]), we(t, l), v = i;
    }
    let x = ea(m, { rpId: o, vaultUserHandle: v });
    if (t.existingRootMeta) {
      const H = await Ho(h, t.existingRootMeta, x, {
        forbiddenNonces: t.oldRootMetaNonce ? [j(t.oldRootMetaNonce)] : void 0
      });
      we(t, l), x = Uo(x, H);
      const L = await Fn(x, h);
      we(t, l), re(L) !== re(t.existingRootMeta) && M("replacement metadata did not authenticate");
    }
    g && (f = await ur(x, {
      kind: "passkey",
      prfOutput: t.authorizingPrfOutput,
      prfSalt: t.oldPrfSalt,
      credentialId: t.oldCredentialId
    }), we(t, l), te(f, h) || M("surviving copy VMK_new self-test failed"), f.fill(0), f = void 0), p = await ur(x, {
      kind: "passkey",
      prfOutput: a,
      prfSalt: g ? t.oldPrfSalt : c,
      credentialId: s
    }), we(t, l), te(p, h) || M("new copy VMK_new self-test failed"), p.fill(0), p = void 0, pn(x) === pn(t.oldWrapMeta) && M("replace rotation did not produce a new root");
    const { rewrappedRecords: b, rewrappedDigest: A } = await ex(w, u, h, t, l), B = await Kd(h, {
      rotationId: n,
      serverNonce: r,
      newWrapMeta: x,
      mode: "replace",
      rewrappedDigest: A
    });
    return we(t, l), {
      rotationId: n,
      newWrapMeta: x,
      rewrappedRecords: b,
      rewrappedDigest: A,
      tag1: B,
      provider: d
    };
  } finally {
    h?.fill(0), f?.fill(0), p?.fill(0);
  }
}
async function qw(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: s, now: a } = e, c = e.claimedAttemptId === void 0 && Pe?.phase === "authorized" ? Pe : null;
  let d = null, l = 0, u = !1, f = !1, p;
  try {
    if (e.claimedAttemptId !== void 0) {
      const b = Pe;
      if (!b || b.rotationId !== t || b.phase !== "creating" || b.lastAttemptId !== e.claimedAttemptId)
        throw new y("rotation_session_invalid", "no matching in-progress rotation create attempt", !0);
      we(b, a), d = b, l = e.claimedAttemptId;
    } else {
      if (Pe && Pe.rotationId === t && Pe.phase === "creating")
        throw new Eo();
      const b = Yi(t, a);
      if (b.pendingCandidate && (Ms(b, b.pendingCandidate.credentialId), Ra(b)), b.createAttemptCount >= Hi)
        throw gn(b, "passkey rotation max retries reached"), new y("passkey_rotate_retries_exhausted", "maximum passkey creation attempts reached");
      b.phase = "creating", b.createAttemptCount += 1, b.lastAttemptId += 1, d = b, l = b.lastAttemptId;
    }
    const h = d.oldVmk;
    oe(n, 128, Ui);
    const w = e.createdCredential.credentialId;
    xr(() => Fe(w, 1, 1023)), i !== d.rpId && M("replacement RP mismatch"), (Zo(d.oldCredentialId, w) || d.discardedTargetCredentialId !== void 0 && Zo(d.discardedTargetCredentialId, w)) && M("replacement credential matches an existing credential"), d.existingProviderId !== null && e.existingProviderId !== void 0 && e.existingProviderId !== d.existingProviderId && M("existingProviderId mismatch between authorize and create");
    const g = e.existingProviderId ?? d.existingProviderId;
    if (d.mode === void 0) {
      (e.records !== void 0 || e.existingProviderId !== void 0) && M("legacy rotation does not accept records or existingProviderId"), zi(d, r);
      const b = d.existingRootMeta, A = { kind: "passkey", prfOutput: o, prfSalt: s, credentialId: w }, B = await qf(h, [A]);
      we(d, a);
      let H = ea(B, { rpId: i, vaultUserHandle: r });
      if (b) {
        const $ = await Ho(h, b, H, {
          forbiddenNonces: d.oldRootMetaNonce ? [j(d.oldRootMetaNonce)] : void 0
        });
        we(d, a), H = Uo(H, $);
        const N = await Fn(H, h);
        we(d, a), re(N) !== re(b) && M("replacement metadata did not authenticate");
      }
      p = await ur(H, A), we(d, a), te(p, h) || M("replacement VMK did not authenticate"), p.fill(0), p = void 0;
      const L = await Kd(h, { rotationId: t, serverNonce: n, newWrapMeta: H });
      return we(d, a), { rotationId: t, newWrapMeta: H, tag1: L };
    }
    if (!e.createdRegistration)
      throw new y("authorization_result_invalid", "createdRegistration is required for explicit passkey rotation");
    const m = d.mode === "add" || d.mode === "replace" && d.oldCopyCount === 2;
    d.mode === "add" ? (e.records !== void 0 && M("add mode does not accept records"), (!d.oldPrfSalt || !d.authorizingPrfOutput || d.oldCopyCount !== 1) && M("add session state is incomplete"), (s.length !== 32 || !te(s, d.oldPrfSalt)) && M("add passkey must use the existing shared prf_salt")) : m && ((!d.oldPrfSalt || !d.authorizingPrfOutput) && M("2-key replace session state is incomplete"), (s.length !== 32 || !te(s, d.oldPrfSalt)) && M("2-key replace must keep the existing shared prf_salt"));
    const v = LO(e.createdRegistration, w);
    let x = v;
    if (m) {
      if (te(o, d.authorizingPrfOutput))
        throw Ms(d, w), d.createAttemptCount < Hi && (d.phase = "authorized", u = !0), new y("passkey_same_store", "second passkey returned identical PRF output");
      try {
        x = mO(g, v, {
          allowLegacyAppleConfirm: !1
        });
      } catch (b) {
        throw b instanceof y && b.code === "passkey_legacy_apple_unconfirmed" ? (we(d, a), d.madePasskey = !0, d.pendingCandidate = {
          attemptId: l,
          rotationId: t,
          serverNonce: n,
          vaultUserHandle: r,
          rpId: i,
          credentialId: w,
          registration: e.createdRegistration,
          prfOutput: o,
          prfSalt: new Uint8Array(s),
          ...e.records !== void 0 ? { records: pl(e.records) } : {},
          provider: v
        }, d.phase = "authorized", u = !0, f = !0, new zk(l)) : (b instanceof y && (b.code === "passkey_same_store_apple" || b.code === "passkey_same_store") && (Ms(d, w), d.createAttemptCount < Hi && (d.phase = "authorized", u = !0)), b);
      }
    }
    return await tx({
      session: d,
      rotationId: t,
      serverNonce: n,
      vaultUserHandle: r,
      rpId: i,
      credentialId: w,
      prfOutput: o,
      prfSalt: s,
      ...e.records !== void 0 ? { records: e.records } : {},
      provider: x,
      now: a
    });
  } finally {
    const h = d ?? c;
    h && !u && gn(h, "rotation creation finished"), p?.fill(0), f || o.fill(0);
  }
}
async function zO(e) {
  const t = e.now ?? Date.now();
  if (Pe && Pe.rotationId === e.rotationId && Pe.phase === "creating")
    throw new Eo();
  const n = Yi(e.rotationId, t), r = n.pendingCandidate;
  if (!r || r.attemptId !== e.attemptId)
    return null;
  n.pendingCandidate = null, n.phase = "creating";
  try {
    return we(n, t), (Zo(n.oldCredentialId, r.credentialId) || n.discardedTargetCredentialId !== void 0 && Zo(n.discardedTargetCredentialId, r.credentialId)) && M("replacement credential matches an existing credential"), {
      ...await tx({
        session: n,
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
    r.prfOutput.fill(0), r.prfSalt.fill(0), gn(n, "legacy apple confirmation finished");
  }
}
async function NO(e) {
  const t = Pe?.phase === "authorized" ? Pe : null;
  let n, r, i;
  try {
    const o = Zk({
      rotationId: e.rotationId,
      records: e.records,
      ...e.sampleRecord !== void 0 ? { sampleRecord: e.sampleRecord } : {},
      ...e.vaultUserHandle !== void 0 ? { vaultUserHandle: e.vaultUserHandle } : {}
    }), s = Yi(o.rotationId, e.now);
    if (Ra(s), s.mode !== "replace" || s.oldCopyCount !== 2 || !s.authorizingPrfOutput || !s.oldPrfSalt)
      throw new y("rotation_session_invalid", "revoke requires an authorized 2-key replace session");
    s.phase = "revoking";
    const a = s.oldVmk;
    s.protectedCount === 0 ? o.sampleRecord !== void 0 && o.sampleRecord !== null && M("sampleRecord must be null when protectedCount is 0") : o.sampleRecord || M("sampleRecord is required for revoke self-test when protectedCount > 0"), n = Qs(), te(n, a) && (n.fill(0), n = Qs()), te(n, a) && M("fresh VMK collided with old VMK");
    const c = j(s.authorizingCopyNonce), d = await Os(
      n,
      {
        kind: "passkey",
        prfOutput: s.authorizingPrfOutput,
        prfSalt: s.oldPrfSalt,
        credentialId: s.oldCredentialId
      },
      { forbiddenNonces: [c] }
    );
    we(s, e.now), te(j(d.nonce), c) && M("surviving copy nonce did not change during revoke VMK renewal");
    const l = JSON.stringify({ v: 1, copies: [d] }), u = s.oldVaultUserHandle ?? o.vaultUserHandle;
    let f = u ? ea(l, { rpId: s.rpId, vaultUserHandle: u }) : JSON.stringify({ ...je(l), rp_id: s.rpId });
    const p = s.oldRootMetaNonce ? j(s.oldRootMetaNonce) : void 0;
    let h, w;
    if (s.existingRootMeta) {
      h = await Ho(n, s.existingRootMeta, f, {
        forbiddenNonces: p ? [p] : void 0
      }), we(s, e.now), f = Uo(f, h);
      const x = await Fn(f, n);
      we(s, e.now), re(x) !== re(s.existingRootMeta) && M("revoke metadata did not authenticate");
      const b = {
        v: 1,
        copies: [{ ...s.authorizingCopy }],
        ...s.oldRpId !== void 0 ? { rp_id: s.oldRpId } : {},
        ...s.oldVaultUserHandle !== void 0 ? { vault_user_handle: s.oldVaultUserHandle } : {}
      }, A = [
        ...p ? [p] : [],
        j(h.nonce),
        ...o.records.map((H) => j(H.dek_nonce))
      ];
      w = await Ho(a, s.existingRootMeta, b, {
        forbiddenNonces: A
      }), we(s, e.now);
      const B = await Fn(
        Uo(JSON.stringify(b), w),
        a
      );
      we(s, e.now), re(B) !== re(s.existingRootMeta) && M("revoke rollback metadata did not authenticate");
    }
    r = await ur(f, {
      kind: "passkey",
      prfOutput: s.authorizingPrfOutput,
      prfSalt: s.oldPrfSalt,
      credentialId: s.oldCredentialId
    }), we(s, e.now), te(r, n) || M("surviving copy revoke VMK_new self-test failed"), r.fill(0), r = void 0, pn(f) === pn(s.oldWrapMeta) && M("revoke did not produce a new root");
    const { rewrappedRecords: g, rewrappedDigest: m } = await ex(
      o.records,
      a,
      n,
      s,
      e.now
    );
    if (s.protectedCount > 0 && o.sampleRecord) {
      const x = o.sampleRecord, b = Tt(x);
      pn(b.vmkWrapMeta) !== pn(s.oldWrapMeta) && M("revoke sampleRecord does not match old root");
      let A;
      x.record_key !== void 0 ? A = o.records.find((L) => L.record_key === x.record_key) : A = o.records.find(
        (L) => $d(L.name, L.field) === x.name && L.dek_nonce === b.sealed.dek_nonce && L.wrapped_dek === b.sealed.wrapped_dek
      ), A || M("revoke sampleRecord does not match any rewrapped record"), (A.dek_nonce !== b.sealed.dek_nonce || A.wrapped_dek !== b.sealed.wrapped_dek || $d(A.name, A.field) !== x.name) && M("revoke sampleRecord metadata mismatch");
      const B = g.find((L) => L.record_key === A.record_key);
      B || M("revoke rewrapped record missing for sampleRecord");
      const H = kn(x.name, b.recordMetadata);
      i = await Gt(
        {
          ciphertext: x.ciphertext,
          nonce: x.nonce,
          dek_nonce: B.dek_nonce,
          wrapped_dek: B.wrapped_dek
        },
        n,
        H
      ), we(s, e.now), i.fill(0), i = void 0;
    }
    const { rollbackClearCommitment: v } = await YA(n, f);
    return we(s, e.now), {
      rotation_id: s.rotationId,
      new_wrap_meta: f,
      rewrapped_records: g,
      rewrapped_digest: m,
      rollback_clear_commitment: v,
      ...w ? { rollback_root_meta: w } : {}
    };
  } finally {
    t && gn(t, "rotation revoke finished"), i?.fill(0), r?.fill(0), n?.fill(0);
  }
}
async function MO(e) {
  if (Io())
    throw new y("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = Yo, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = Qp({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, Yk(e.context), e.now), o = Xk(e.assertion, n, n.factor.credentialId), s = () => {
    if (t !== Yo) throw new y("authorization_cancelled", "rotation verification cancelled", !0);
    Xp(Date.parse(n.expiresAt), e.now);
  }, a = new Uint8Array(e.prfOutput);
  let c, d;
  try {
    if (c = await ur(r, { kind: "passkey", prfOutput: a, prfSalt: e.prfSalt, ...is(o) }), s(), await Jk(n, r, c), s(), i !== null) {
      const g = Tt(i), m = kn(i.name, g.recordMetadata);
      if (n.mode === "replace") {
        d = await Gt(g.sealed, c, m);
        try {
          s();
        } finally {
          d.fill(0), d = void 0;
        }
      } else {
        const v = await Yf(g.sealed, c, m);
        try {
          s();
        } finally {
          v.fill(0);
        }
      }
    }
    const { rotationId: l, challengeId: u, serverNonce: f, mode: p, rewrappedDigest: h } = n, w = await Kd(c, {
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
function zc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new y("invalid_payload", "reveal material must be an object");
  return e;
}
function bc(e) {
  if (typeof e != "string" || e.length === 0) throw new y("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function Hd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(Hd), Object.freeze(e)), e;
}
function DO(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return en(t), Z(se(new TextEncoder().encode(re(t))));
}
function nx(e) {
  yp({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new y("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== DO(e.material.envelope))
    throw new y("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const FO = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), jO = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), VO = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function au(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new y("invalid_payload", `${n} has unknown fields`);
}
function WO(e) {
  en(e);
  const t = zc(structuredClone(e));
  au(t, FO, "reveal request");
  const n = zc(t.material);
  if (au(n, jO, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new y("invalid_payload", "reveal material kind must be static");
  const r = zc(n.envelope);
  au(r, VO, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new y("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = Hd({
    material: { name: bc(n.name), envelope: {
      ciphertext: bc(r.ciphertext),
      nonce: bc(r.nonce),
      wrap_meta: bc(r.wrap_meta)
    } },
    context: hp(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return nx(o), o;
}
const sf = 128, qO = /^[A-Za-z_][A-Za-z0-9_]*$/, rx = /^[a-z][a-z0-9_]{0,63}$/;
function GO(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!qO.test(n) || r !== null && !rx.test(r))
    throw new y("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function ZO(e) {
  en(e);
  const t = zc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new y("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > sf)
    throw new y("invalid_payload", `reveal items must hold 1 to ${sf} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !rx.test(i)))
    throw new y("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = WO(c), l = GO(d.material.name);
    if (s !== void 0 && l.secret !== s) throw new y("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new y("invalid_payload", "reveal items must be distinct fields");
    return s = l.secret, o.add(d.material.name), Hd({ ...d, field: l.field });
  });
  return Hd({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const Gw = 30, Zw = 6, Yw = 300, YO = 512, XO = 4096;
function JO(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function QO(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function Xw(e) {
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
      const u = QO(l);
      if (u < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(u);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > YO) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function eR(e) {
  if (e.length > XO) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), l = d && d.trim() ? JO(d) : "SHA-1", u = a.get("digits");
    let f = Zw;
    if (u !== null && u.trim() !== "") {
      const w = Number(u.trim());
      if (w !== 6 && w !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = w;
    }
    const p = a.get("period");
    let h = Gw;
    if (p !== null && p.trim() !== "") {
      const w = Number(p.trim());
      if (!Number.isInteger(w) || w < 1 || w > Yw)
        throw new Error(`TOTP period must be between 1 and ${Yw} seconds`);
      h = w;
    }
    return {
      secret: Xw(c),
      algorithm: l,
      digits: f,
      period: h
    };
  }
  return {
    secret: Xw(t),
    algorithm: "SHA-1",
    digits: Zw,
    period: Gw
  };
}
function tR(e) {
  e?.secret.fill(0);
}
function nR(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function cu(e, t) {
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
const rR = "••••••••";
function vc(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function iR(e) {
  return xt(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw vc(t);
      if (e.abortSignal?.aborted) throw vc(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((v) => v.fieldType === "totp"), a = on(
        s ? "plaintext.totpTitle" : "plaintext.title",
        Ke(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = _d();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const l = (v) => {
        if (v === null) {
          d.textContent = "";
          return;
        }
        ne(d, v);
      }, u = e.clipboard ?? ((v) => navigator.clipboard.writeText(v)), f = [];
      let p = !1, h = !1;
      const w = /* @__PURE__ */ new Set(), g = (v) => new TextDecoder().decode(v.value);
      for (const v of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const b = v.label ?? ee("plaintext.valueLabel"), A = document.createElement("span");
        A.className = "secret-row-label", A.textContent = b;
        const B = document.createElement("div");
        if (B.className = "secret-row-actions", v.fieldType === "totp") {
          const I = document.createElement("div");
          I.className = "secret-row-totp";
          let P = null;
          try {
            P = eR(g(v)), n.push(P);
          } catch {
            P = null;
          } finally {
            v.value.fill(0);
          }
          const _ = vt("plaintext.copy");
          if (_.classList.add("secondary", "secret-row-button"), _.setAttribute("aria-label", ee("plaintext.copyRow", { label: b })), P) {
            const S = P, C = document.createElement("span");
            C.className = "secret-row-totp-code";
            const R = document.createElement("span");
            R.className = "secret-row-totp-timer", I.append(C, R);
            let k = null, E = null, T = null, O = null, K = "", z = -1;
            i.push(() => {
              k = null, E = null, T = null, O = null;
            });
            const U = (V) => {
              const q = Math.floor(V / S.period);
              return k && k.counter === q && V < k.expiresAtUnix ? k : E && E.counter === q && V < E.expiresAtUnix ? (k = E, E = null, k) : null;
            }, D = (V, q) => {
              if (p) return;
              V.code !== K && (K = V.code, C.textContent = nR(V.code));
              const G = Math.max(1, V.expiresAtUnix - q);
              G !== z && (z = G, R.textContent = ee("plaintext.totpCountdown", { seconds: G }), G <= 5 ? R.classList.add("secret-row-totp-timer-urgent") : R.classList.remove("secret-row-totp-timer-urgent"));
              const ue = V.counter + 1;
              !E && O !== ue && (O = ue, cu(S, V.expiresAtUnix).then(
                (ae) => {
                  p || (E = { counter: ue, code: ae.code, expiresAtUnix: ae.expiresAtUnix });
                },
                () => {
                  O === ue && (O = null);
                }
              ));
            }, W = () => {
              if (p) return;
              const V = Math.floor(Date.now() / 1e3), q = U(V);
              if (q) {
                D(q, V);
                return;
              }
              const G = Math.floor(V / S.period);
              T !== G && (T = G, cu(S, V).then((ue) => {
                p || (k = { counter: G, code: ue.code, expiresAtUnix: ue.expiresAtUnix }, E = null, O = null, D(k, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (T === G && (T = null), C.textContent = "", R.textContent = ee("plaintext.totpInvalid"));
              }));
            };
            W(), r.push(setInterval(W, 500));
            let X = !v.prepareCopy;
            f.push({ node: _, reset: () => {
              ne(_, "plaintext.copy"), _.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
            } }), _.addEventListener("click", () => {
              if (p || h) return;
              h = !0, _.disabled = !0;
              const V = new AbortController();
              w.add(V);
              const q = () => {
                if (!(V.signal.aborted || p)) {
                  v.prepareCopy && (X = !1);
                  for (const ue of f) ue.reset();
                  ne(_, "plaintext.copied"), _.setAttribute("aria-label", ee("plaintext.copiedRow", { label: b })), l(null);
                }
              };
              let G;
              if (v.prepareCopy && !X)
                G = v.prepareCopy(V.signal).then(() => {
                  V.signal.aborted || p || (X = !0, l(o ? "plaintext.copyReady" : Qe("plaintext.copyReadyRow", { label: b })));
                });
              else {
                const ue = U(Math.floor(Date.now() / 1e3));
                ue ? G = u(ue.code).then(q) : G = cu(S, Math.floor(Date.now() / 1e3)).then((ae) => {
                  if (!(V.signal.aborted || p))
                    return u(ae.code);
                }).then(q);
              }
              G.then(
                () => {
                },
                () => {
                  !V.signal.aborted && !p && l("plaintext.copyFailed");
                }
              ).finally(() => {
                w.delete(V), h = !1, p || (_.disabled = !1);
              });
            });
          } else {
            const S = document.createElement("span");
            S.className = "secret-row-totp-invalid", S.textContent = ee("plaintext.totpInvalid"), I.append(S), _.disabled = !0;
          }
          B.append(_), x.append(A, I, B), c.append(x);
          continue;
        }
        const H = document.createElement("pre");
        H.className = "secret-row-value plaintext";
        let L = o;
        const $ = () => {
          if (H.textContent = "", L) {
            H.textContent = g(v), H.classList.remove("secret-row-hidden");
            return;
          }
          const I = document.createElement("span");
          I.setAttribute("aria-hidden", "true"), I.textContent = rR;
          const P = document.createElement("span");
          P.className = "secret-row-spoken", P.textContent = ee("plaintext.hiddenValue"), H.append(I, P), H.classList.add("secret-row-hidden");
        };
        if ($(), !o) {
          const I = vt("plaintext.show");
          I.classList.add("secondary", "secret-row-button"), I.setAttribute("aria-label", ee("plaintext.showRow", { label: b })), I.addEventListener("click", () => {
            p || (L = !L, $(), ne(I, L ? "plaintext.hide" : "plaintext.show"), I.setAttribute("aria-label", ee(L ? "plaintext.hideRow" : "plaintext.showRow", { label: b })));
          }), B.append(I);
        }
        const N = vt("plaintext.copy");
        N.classList.add("secondary", "secret-row-button"), N.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
        let F = !v.prepareCopy;
        f.push({ node: N, reset: () => {
          ne(N, "plaintext.copy"), N.setAttribute("aria-label", ee("plaintext.copyRow", { label: b }));
        } }), N.addEventListener("click", () => {
          if (p || h) return;
          h = !0, N.disabled = !0;
          const I = new AbortController();
          w.add(I), (v.prepareCopy && !F ? v.prepareCopy(I.signal).then(() => {
            I.signal.aborted || p || (F = !0, l(o ? "plaintext.copyReady" : Qe("plaintext.copyReadyRow", { label: b })));
          }) : u(g(v)).then(() => {
            if (!(I.signal.aborted || p)) {
              v.prepareCopy && (F = !1);
              for (const _ of f) _.reset();
              ne(N, "plaintext.copied"), N.setAttribute("aria-label", ee("plaintext.copiedRow", { label: b })), l(null);
            }
          })).then(
            () => {
            },
            () => {
              !I.signal.aborted && !p && l("plaintext.copyFailed");
            }
          ).finally(() => {
            w.delete(I), h = !1, p || (N.disabled = !1);
          });
        }), B.append(N), x.append(A, H, B), c.append(x);
      }
      const m = vt("common.done");
      fe(a.card, c), fe(a.card, d), fe(a.card, m), await new Promise((v, x) => {
        const b = (H) => {
          if (!p) {
            p = !0;
            for (const L of w) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", A), e.abortSignal?.removeEventListener("abort", B), H();
          }
        }, A = () => b(() => x(vc(t))), B = () => b(() => x(vc(e.abortSignal)));
        t.addEventListener("abort", A, { once: !0 }), e.abortSignal?.addEventListener("abort", B, { once: !0 }), m.addEventListener("click", () => b(v), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) tR(o);
      for (const o of e.rows) o.value.fill(0);
      sl();
    }
  });
}
function ix(e) {
  const t = od(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = hn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    Ei(r.prf_salt, [32]), Ei(r.nonce, [12]), Ei(r.wrapped, [48]);
  }
  return e;
}
function Jw(e) {
  const t = od(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return re(t);
}
function ox(e, t, n) {
  const r = hn(e);
  $n(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = hn(r.envelope);
  if ($n(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = Tt(o);
  if (s.recordMetadata?.kind !== "hd-seed" || Jw(o.wrap_meta) !== Jw(n)) throw new Error("protected HD result root mismatch");
  const a = Wi({ kind: "hd-seed", profile: $o, accounts: r.accounts });
  if (re(a) !== re(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = hn(r.expectedAccount0);
  $n(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = Gd(a.accounts[0]);
  if (re(c) !== re(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function oR(e) {
  e.assertCurrent(), ix(e.wrapMeta);
  const t = _b(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = qs(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: $o, accounts: o }, a = kn(e.name, s);
    n = _A(t);
    const c = await Ri(n, e.vmk, a);
    e.assertCurrent();
    const l = { envelope: Bi(c, e.wrapMeta, a), accounts: o, expectedAccount0: Gd(o[0]) };
    r = await Gt(c, e.vmk, a), e.assertCurrent(), i = kb(r);
    const u = (p, h) => p.length === h.length && p.every((w, g) => w === h[g]);
    if (!u(i.entropy, t.entropy) || !u(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || re(qs(i.seed)) !== re(o)) throw new Error("protected HD creation reopen mismatch");
    const f = ox(l, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Iu(i), Iu(t);
  }
}
const sx = 21e5;
function ax(e) {
  try {
    const t = hn(e);
    if ($n(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: ix(t.wrapMeta) };
  } catch {
    throw new y("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function ji(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > sx) throw new y("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function sR(e) {
  const t = hn(e);
  if ($n(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new y("invalid_payload", "invalid protected HD window request");
  const r = { ...ax({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return ji(r), Object.freeze(r);
}
function Ud(e, t) {
  try {
    const n = hn(e);
    if ($n(n, ["kind", "envelope", "accounts", "expectedAccount0"]), n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    return ji(t), { kind: "sealed-hd-wallet", ...ox({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta) };
  } catch (n) {
    throw n instanceof y ? n : new y("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function aR(e, t, n) {
  const r = new AbortController(), i = () => t.reason instanceof Error ? t.reason : new y("authorization_cancelled", "protected HD operation cancelled", !0), o = () => r.abort(i());
  t.addEventListener("abort", o, { once: !0 }), t.aborted && o();
  const s = () => {
    if (r.signal.aborted) throw r.signal.reason;
    ji(e);
  };
  let a, c;
  const d = (l) => c ? Promise.reject(new y("authorization_result_invalid", "protected HD wallet is already being sealed")) : (c = (async () => {
    let u, f, p, h = [];
    try {
      s(), h = Yr(e.wrapMeta);
      const w = await No(h, Xe(), r.signal);
      u = w.prfOutput, f = w.prfSalt, s(), p = await ur(e.wrapMeta, {
        kind: "passkey",
        prfOutput: u,
        prfSalt: f,
        ...w.credentialId ? { credentialId: w.credentialId } : {},
        ...w.uv !== void 0 ? { uv: w.uv } : {},
        ...w.authFlags ? { authFlags: w.authFlags } : {}
      }), s();
      const g = await oR({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: p, wrapMeta: e.wrapMeta, assertCurrent: s });
      if (s(), re(g.accounts) !== re(l.reviewedAccounts)) throw new y("authorization_result_invalid", "protected HD reviewed account table changed");
      a = Ud({ kind: "sealed-hd-wallet", ...g }, e);
    } finally {
      u?.fill(0), f?.fill(0), p?.fill(0), h.forEach((w) => w.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), c);
  try {
    if (s(), await n(e, r.signal, d), c && await c, s(), !a) throw new y("authorization_result_invalid", "protected HD wallet was not sealed");
    return Ud(a, e);
  } catch (l) {
    throw r.abort(l), c && await c.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", o);
  }
}
const cR = [12, 15, 18, 21, 24];
function af(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const dR = new Set(es);
function lR(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = es.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function Qw(e) {
  const t = af(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !dR.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: lR(t[n]) } : cR.includes(t.length) ? vA(t.join(" "), es) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function uR(e, t = Math.random) {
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
    for (; l.length < 2; ) l.push(s(a) ?? s(es));
    const u = [d, ...l];
    for (let f = u.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [u[f], u[p]] = [u[p], u[f]];
    }
    return { position: c, options: u, answer: d };
  });
}
const eg = (e, t) => e.every((n) => t[n.position] === n.answer);
async function fR(e, t) {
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
function pR() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function hR(e, t = pR) {
  return uR(e, t);
}
function ie(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ne(r, n), r;
}
function cx(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const Ld = "http://www.w3.org/2000/svg", yR = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], wR = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function gR(e) {
  const t = document.createElementNS(Ld, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? wR : yR) {
    const i = document.createElementNS(Ld, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function mR(e) {
  const t = document.createElementNS(Ld, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(Ld, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let bR = 0;
function du(e) {
  const t = ie("div", "hd-field"), n = `hd-passphrase-${++bR}`, r = ie("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = ie("div", "hd-secret-row"), o = cx("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = ie("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), ne(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(gR(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function vR(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function uo(e, ...t) {
  const n = ie("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(ie("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function lu(e) {
  const t = ie("ol", "hd-stepper");
  return dx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", ne(a, n), o.append(s, a), t.append(o);
  }), t;
}
function dx(e, t) {
  const n = document.createElement("span");
  ne(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function tg(e, t, n) {
  const r = ie("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = ie("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = ie("span", "hd-fold-title", e), a = ie("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = ie("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(mR(n)), c.hidden = !n, a.hidden = n, ne(a, n ? Ke("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function ng(e, t = {}) {
  const n = ie("ol", "hd-words");
  return dx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? ne(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function kR(e) {
  const t = Gd(e), n = ie("div", "hd-addresses"), r = [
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
function rg(e, t) {
  const n = _b(e, t);
  try {
    return qs(n.seed);
  } finally {
    Iu(n);
  }
}
const xR = 250, SR = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", l = [], u = {}, f = [], p = !1, h = !1, w = 0;
  const g = () => {
    for (const k of o.splice(0)) k();
  }, m = (k, E) => (g(), w += 1, on(k, E)), v = (k) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), g(), s = [], a = "", c = "", d = "";
      for (const E of l)
        E.answer = "", E.options.fill("");
      l = [], u = {}, f = [], sl(), k();
    }
  }, x = () => v(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const b = "hd.title", A = Ke(e.name), B = (k, E, T = !1, O = !1) => {
    const K = w;
    k.addEventListener("click", () => {
      if (!(p || K !== w || h && !O))
        try {
          E();
        } catch (z) {
          v(() => i(z));
        }
    }, { once: T });
  }, H = (k, E, T = "input") => {
    const O = w;
    k.addEventListener(T, (K) => {
      if (!(p || O !== w || h))
        try {
          E(K);
        } catch (z) {
          v(() => i(z));
        }
    });
  }, L = (k) => {
    const E = vt(k);
    return E.classList.add("secondary"), E;
  }, $ = () => {
    const k = L("common.cancel");
    return B(k, () => v(() => i(new Error("operation-cancelled"))), !0, !0), k;
  }, N = (k) => {
    o.push(() => {
      k.value = "";
    });
  }, F = (k) => {
    o.push(() => {
      k.textContent = "";
    });
  }, I = (k, E, T, O) => {
    if (h) return;
    h = !0;
    for (const z of ["input", "textarea", "button"])
      k.querySelectorAll(z).forEach((U) => {
        U !== E && (U.disabled = !0);
      });
    ne(T, "hd.working"), n(O).then(() => v(r), (z) => v(() => i(z)));
  }, P = () => {
    const k = () => !!(a || c);
    let E = !1;
    const T = () => vR(a, c, E), O = () => {
      const V = T();
      return V === "mismatch" ? "hd.passphraseMismatch" : V === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, K = tg("hd.passphraseTitle", () => a !== c ? O() : k() ? "hd.passphraseSet" : "hd.passphraseFolded", k()), z = du("hd.passphraseLabel"), U = du("hd.passphraseAgain");
    z.input.value = a, U.input.value = c;
    for (const V of [z, U])
      N(V.input), o.push(V.hide);
    const D = ie("p", "hd-hint"), W = () => {
      c === "" && (E = !1);
      const V = T() === "mismatch";
      D.className = `hd-hint dynamic${V ? " hd-error" : T() === "match" ? " hd-ok" : ""}`, D.setAttribute("role", V ? "alert" : "status"), U.input.setAttribute("aria-invalid", String(V)), ne(D, O());
    }, X = () => {
      E = !0, W();
    };
    return H(U.input, X, "blur"), H(U.input, (V) => {
      V.key === "Enter" && X();
    }, "keydown"), B(U.toggle, X), H(U.input, () => {
      E = !1, W();
    }, "focus"), K.body.append(ie("p", "hd-hint", "hd.passphraseBody"), z.wrap, U.wrap, D), { wrap: K.wrap, fields: [z, U], refresh: W };
  }, _ = () => {
    const k = m(b, A);
    fe(k.card, lu(1)), fe(k.card, ie("p", "hd-hint", "hd.generateHint"));
    const E = P(), T = vt("hd.generateCta"), O = () => {
      a = E.fields[0].input.value, c = E.fields[1].input.value, E.refresh(), T.disabled = a !== c;
    };
    E.fields.forEach((K) => H(K.input, O)), E.refresh(), T.disabled = a !== c, B(T, () => {
      if (a === c) {
        if (s.length === 0) {
          const K = new Uint8Array(16);
          try {
            crypto.getRandomValues(K), s = EA(K).split(" ");
          } finally {
            K.fill(0);
          }
        }
        l.length === 0 && (l = hR(s)), S();
      }
    }), fe(k.card, E.wrap), fe(k.card, T), fe(k.card, $());
  }, S = () => {
    const k = m(b, A);
    fe(k.card, lu(2)), fe(k.card, ie("p", "hd-step-title", Qe("hd.backupTitle", { count: s.length }))), fe(k.card, ie("p", "hd-hint", "hd.backupBody"));
    const E = ie("div", "hd-backup");
    F(E);
    let T = !1;
    const O = (U) => {
      E.textContent = "";
      const D = ie("div", "hd-words-frame");
      if (D.append(ng(s, { hidden: U })), U) {
        const G = ie("div", "hd-reveal-overlay"), ue = L(Qe("hd.backupShow", { count: s.length }));
        ue.classList.add("hd-inline"), B(ue, () => O(!1)), G.append(ue, ie("span", "hd-reveal-note", "hd.backupScreen")), D.append(G), E.append(D);
        return;
      }
      const W = ie("div", "hd-word-tools"), X = L(T ? "hd.backupCopied" : "hd.backupCopy");
      X.classList.add("hd-inline");
      const V = w;
      B(X, () => {
        fR(s.join(" "), () => !p && V === w).then((G) => {
          !G || p || V !== w || (T = !0, ne(X, "hd.backupCopied"));
        }, () => {
        });
      });
      const q = L("hd.backupHide");
      q.classList.add("hd-inline"), B(q, () => O(!0)), W.append(X, q, ie("span", "hd-hint", "hd.backupClipboard")), E.append(D, W);
    };
    O(!0), fe(k.card, E), a && fe(k.card, uo("warning", "hd.passphraseBackupReminder")), fe(k.card, uo("note", "hd.backupAgentNote"));
    const K = L("hd.back");
    B(K, () => {
      u = {}, _();
    }, !0);
    const z = vt("hd.backupDone");
    B(z, () => C(), !0), fe(k.card, z), fe(k.card, K), fe(k.card, $());
  }, C = () => {
    const k = m(b, A);
    f = rg(s.join(" "), a), fe(k.card, lu(3)), fe(k.card, ie("p", "hd-step-title", "hd.checkTitle")), fe(k.card, ie("p", "hd-hint", "hd.checkBody"));
    const E = ie("div", "hd-problem"), T = vt("hd.createCta");
    T.classList.add("hd-gated");
    const O = () => {
      const D = l.find((W) => u[W.position] && u[W.position] !== W.answer);
      E.textContent = "", D && E.append(uo("error", Qe("hd.checkWrong", { position: D.position }), Qe("hd.checkWrongHint", { position: D.position }))), T.disabled = h || !eg(l, u);
    };
    for (const D of l) {
      const W = ie("div", "hd-quiz");
      W.setAttribute("role", "radiogroup");
      const X = ie("span", "hd-field-label", Qe("hd.checkWord", { position: D.position }));
      X.id = `hd-quiz-${D.position}`, W.setAttribute("aria-labelledby", X.id), W.append(X);
      const V = D.options.map((q) => {
        const G = document.createElement("button");
        return G.type = "button", G.className = "hd-option", G.setAttribute("role", "radio"), G.setAttribute("aria-checked", "false"), G.textContent = q, B(G, () => {
          u = { ...u, [D.position]: q }, V.forEach((ue) => {
            const ae = ue === G;
            ue.setAttribute("aria-checked", String(ae)), ue.classList.remove("selected", "wrong"), ae && ue.classList.add(q === D.answer ? "selected" : "wrong");
          }), O();
        }), G;
      });
      W.append(...V), F(W), fe(k.card, W);
    }
    O();
    const K = _d(), z = L("hd.checkAgain"), U = $();
    B(z, () => {
      u = {}, f = [], S();
    }, !0), B(T, () => {
      T.disabled || !eg(l, u) || I(k.card, U, K, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), fe(k.card, E), fe(k.card, ie("p", "hd-hint", "hd.passkeyNote")), fe(k.card, K), fe(k.card, T), fe(k.card, z), fe(k.card, U);
  }, R = () => {
    const k = m(b, A);
    fe(k.card, ie("p", "hd-hint", "hd.importHint"));
    const E = ie("label", "hd-field"), T = ie("span", "hd-field-label", "hd.importLabel"), O = cx("textarea");
    O.rows = 3;
    const K = document.createElement("span");
    ne(K, "hd.importPlaceholder"), O.placeholder = K.textContent ?? "", O.value = d, N(O), E.append(T, O);
    const z = ie("div", "hd-import-words"), U = ie("div", "hd-import-verdict"), D = ie("div", "hd-import-passphrase"), W = ie("div", "hd-preview");
    for (const he of [z, U, W]) F(he);
    const X = tg("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), V = du("hd.passphraseLabel");
    V.input.value = a, N(V.input), o.push(V.hide), X.body.append(V.wrap, ie("p", "hd-hint", "hd.importPassphraseHint")), D.append(X.wrap);
    const q = _d(), G = vt("hd.importCta"), ue = $();
    G.classList.add("hd-gated");
    let ae = Qw(d), Me = null, Ve, Ct = 0;
    o.push(() => {
      Ve !== void 0 && clearTimeout(Ve), Ve = void 0, Ct += 1, Me = null;
    });
    const Gn = () => ae.ok ? { words: Sb(ae.words.join(" ")), passphrase: a } : null, Ba = () => {
      U.textContent = "";
      const he = af(d);
      if (z.textContent = "", he.length > 0 ? z.append(ng(he, { bad: !ae.ok && ae.reason === "unknown-word" ? ae.position - 1 : void 0 })) : z.append(ie("p", "hd-hint", "hd.importLocal")), ae.ok)
        U.append(ie("p", "hd-hint hd-ok", Qe("hd.importOk", { count: ae.words.length })));
      else if (ae.reason === "unknown-word") {
        const dt = uo(
          "error",
          Qe("hd.importUnknown", { position: ae.position, word: ae.word }),
          ...ae.suggestions[0] ? [Qe("hd.importDidYouMean", { word: ae.suggestions[0] })] : []
        );
        if (ae.suggestions.length > 0) {
          const Oe = ie("div", "hd-suggestions"), Ze = ae.position;
          for (const Zn of ae.suggestions) {
            const ds = L(Qe("hd.importUse", { word: Zn }));
            ds.classList.add("hd-inline"), B(ds, () => {
              d = af(d).map((ot, Yn) => Yn === Ze - 1 ? Zn : ot).join(" "), O.value = d, Ae();
            }), Oe.append(ds);
          }
          dt.append(Oe);
        }
        U.append(dt);
      } else ae.reason === "checksum" ? U.append(uo("error", Qe("hd.importChecksum", { count: he.length }), "hd.importChecksumHint")) : ae.reason === "count" && U.append(uo("error", Qe("hd.importCount", { count: ae.count })));
      D.hidden = !ae.ok;
    }, cs = () => {
      W.textContent = "";
      const he = Gn();
      if (G.disabled = h || !Me || !he || Me.words !== he.words || Me.passphrase !== he.passphrase, !Me || G.disabled) return;
      const dt = ie("div", "hd-preview-box"), Oe = ie("p", "hd-preview-title");
      Oe.append(ie("span", "hd-account-index", Qe("hd.accountIndex", { account: 0 })), ie("span", "", "hd.importPreviewTitle")), dt.append(Oe, kR(Me.accounts[0]), ie("p", "hd-hint", "hd.btcTaprootInfo"), ie("p", "hd-hint", "hd.importPreviewHint")), W.append(dt);
    }, Te = () => {
      Ve !== void 0 && clearTimeout(Ve), Ve = void 0, Me = null, Ct += 1, cs();
      const he = Gn();
      if (!he) return;
      const dt = Ct, Oe = w;
      Ve = setTimeout(() => {
        if (Ve = void 0, !(p || Oe !== w || dt !== Ct))
          try {
            const Ze = rg(he.words, he.passphrase);
            if (p || Oe !== w || dt !== Ct) return;
            Me = { ...he, accounts: Ze }, cs();
          } catch (Ze) {
            v(() => i(Ze));
          }
      }, xR);
    }, Ae = () => {
      ae = Qw(d), Ba(), Te();
    };
    H(O, () => {
      d = O.value, Ae();
    }), H(V.input, () => {
      a = V.input.value, Te();
    }), B(G, () => {
      const he = Gn();
      G.disabled || !he || !Me || Me.words !== he.words || Me.passphrase !== he.passphrase || I(k.card, ue, q, { words: he.words, passphrase: he.passphrase, reviewedAccounts: Me.accounts });
    }), Ae(), fe(k.card, E), fe(k.card, z), fe(k.card, U), fe(k.card, D), fe(k.card, W), fe(k.card, ie("p", "hd-hint", "hd.passkeyNote")), fe(k.card, q), fe(k.card, G), fe(k.card, ue);
  };
  try {
    e.mode === "create" ? _() : R();
  } catch (k) {
    v(() => i(k));
  }
}), lx = `avibe-vault-setup:v1:${ye.buildHash}:`, _R = `avibe-vault-setup-result:${ye.buildHash}:`, AR = `avibe-vault-setup-error:${ye.buildHash}:`, ER = 300 * 1e3, or = 300 * 1e3, ig = 30 * 1e3, IR = 8 * 1e3, PR = 5 * 1e3, TR = 1500, xe = new Lx();
let og = !1;
function CR(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function ux(e) {
  if (!CR(e))
    throw new y("invalid_payload", "appearance must include locale and theme");
  return e;
}
function OR(e) {
  return e == null ? null : ux(e);
}
function hl(e) {
  const t = iI(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && aI();
}
function fx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: xa(), theme: e };
}
function Vn(e) {
  if (typeof e != "object" || e === null)
    throw new y("invalid_payload", "request payload must be an object");
  return e;
}
function px(e, t) {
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
function nh(e, t) {
  if (typeof e != "object" || e === null) throw new y("invalid_payload", `${t} must be an object`);
  return e;
}
function RR(e) {
  const t = nh(e, "envelope");
  return {
    ciphertext: Ee(t.ciphertext, "envelope.ciphertext"),
    nonce: Ee(t.nonce, "envelope.nonce"),
    wrap_meta: Ee(t.wrap_meta, "envelope.wrap_meta")
  };
}
function BR(e) {
  const t = nh(e, "material");
  return { name: Ee(t.name, "material.name"), envelope: RR(t.envelope) };
}
function $R(e) {
  const t = e == null ? {} : Vn(e);
  return { wrapMeta: px(t.wrapMeta, "wrapMeta") };
}
function hx(e) {
  const t = Vn(e), n = !!t.existingProtectedVault;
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
    ...t.policy !== void 0 ? { policy: np(t.policy) } : {}
  };
}
function KR(e) {
  const t = Vn(e);
  return {
    wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: np(t.policy) } : {},
    ...t.preferredCredentialId !== void 0 ? { preferredCredentialId: Ee(t.preferredCredentialId, "preferredCredentialId") } : {}
  };
}
function HR(e) {
  const t = Vn(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new y("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => g3(n, BR)) };
}
function UR(e) {
  const t = Vn(e);
  if (t.operation !== "delete_secret") throw new y("invalid_payload", "deleteAuthzAssertion only supports delete_secret");
  return {
    challengeId: Ee(t.challengeId, "challengeId"),
    operation: "delete_secret",
    secretName: Ee(t.secretName, "secretName"),
    webauthn: t.webauthn
  };
}
function yx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function sg(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function LR(e) {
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
function zR(e) {
  for (const t of e)
    if (t.aborted) return ze(t);
  return new Error("operation-superseded");
}
function Wn(e) {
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
async function ag(e) {
  const t = Wn(e.abortSignals);
  try {
    await Promise.race([
      YE(Yr(e.wrapMeta), Xe(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? zR(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => LR(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function yl(e) {
  await xt(async (t) => {
    const n = async (o, s) => {
      const a = Wn([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        const c = await Qt(
          {
            prompt: cg(e),
            wrapMeta: e.wrapMeta,
            passkey: e.passkey
          },
          a.signal,
          o,
          { onKeepOpen: e.keepOpen, knownTarget: s }
        );
        if (e.passkey === "unlock") {
          if (c.kind !== "unlock") throw new Error("authorization unlock result is missing");
          await Aa({
            wrapMeta: e.wrapMeta,
            currentRpId: Xe(),
            assertion: {
              prfOutput: j(c.prfOutput),
              prfSalt: j(c.prfSalt),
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
        if (!rh(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await et(_k(cg(e), "common.continue"), t, void 0, n);
  });
}
function cg(e) {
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
function NR(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = s3(e.prompt);
  return Xv(t), { ...e, prompt: t };
}
function MR(e) {
  const t = Vn(e);
  if (!t) throw new y("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return sR(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new y("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > sf)
      throw new y("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new y("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: Ee(t.name, "name"),
      wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = nh(r, "row");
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
    const i = Pk(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "signing-policy-downgrade",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: fd(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-reveal") {
    const r = Object.hasOwn(t, "prfProbe") ? ["kind", "context", "prfProbe"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new y("invalid_payload", "standard reveal authorization request has unknown fields");
    const i = Ck(t.context, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    return {
      kind: "standard-reveal",
      context: i,
      ...Object.hasOwn(t, "prfProbe") ? { prfProbe: fd(t.prfProbe, i.factors.map((o) => o.credentialId)) } : {}
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new y("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: Bk(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: Fw(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new y("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: R0(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: Fw(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new y("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = B0(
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
    if (!i.every((s) => Object.hasOwn(t, s)) || Object.keys(t).some((s) => !i.includes(s) && !r.includes(s)))
      throw new y("invalid_payload", "passkey rotate authorize request has unknown fields");
    if (t.keepOpen !== void 0 && t.keepOpen !== !0)
      throw new y("invalid_payload", "passkey rotate keepOpen is invalid");
    if (t.twoKey !== void 0 && t.twoKey !== !0)
      throw new y("invalid_payload", "passkey rotate twoKey is invalid");
    const o = Jp(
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
    const r = ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"], i = ["prfSalt", "mode", "twoKey", "existingProviderId", "uiContext", "rejectedCredentialIds", "interactiveStep2"];
    if (!r.every((d) => Object.hasOwn(t, d)) || Object.keys(t).some((d) => !r.includes(d) && !i.includes(d)))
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
    let s;
    if (Object.hasOwn(t, "prfSalt")) {
      s = Ee(t.prfSalt, "prfSalt");
      let d;
      try {
        d = j(s);
      } catch {
        throw new y("invalid_payload", "prfSalt is invalid");
      }
      if (d.byteLength !== 32 || J(d) !== s)
        throw new y("invalid_payload", "prfSalt must be 32 canonical base64 bytes");
    }
    let a;
    if (Object.hasOwn(t, "rejectedCredentialIds")) {
      if (!Array.isArray(t.rejectedCredentialIds) || t.rejectedCredentialIds.length > 10)
        throw new y("invalid_payload", "rejectedCredentialIds is invalid");
      a = t.rejectedCredentialIds.map((d) => {
        const l = Ee(d, "rejectedCredentialId"), u = j(l);
        if (u.byteLength === 0 || u.byteLength > 1023 || J(u) !== l)
          throw new y("invalid_payload", "rejectedCredentialId is invalid");
        return l;
      });
    }
    const c = Gk({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions,
      ...Object.hasOwn(t, "existingProviderId") ? { existingProviderId: t.existingProviderId } : {},
      ...Object.hasOwn(t, "uiContext") ? { uiContext: t.uiContext } : {}
    });
    try {
      ap({
        rpId: Xe(),
        vaultUserHandle: c.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: c.authzRegistrationOptions
      });
    } catch {
      throw new y("invalid_payload", "passkey rotation registration options are invalid");
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: c.rotationId,
      ...t.mode !== void 0 ? { mode: t.mode } : {},
      ...t.twoKey === !0 ? { twoKey: !0 } : {},
      ...c.existingProviderId !== void 0 ? { existingProviderId: c.existingProviderId } : {},
      ...c.uiContext ? { uiContext: c.uiContext } : {},
      vaultHost: o,
      vaultUserHandle: c.vaultUserHandle,
      authzRegistrationOptions: c.authzRegistrationOptions,
      expiresAtMs: t.expiresAtMs,
      ...s !== void 0 ? { prfSalt: s } : {},
      ...a !== void 0 ? { rejectedCredentialIds: a } : {},
      ...t.interactiveStep2 === !0 ? { interactiveStep2: !0 } : {}
    };
  }
  if (t.kind === "passkey-rotate-verify") {
    const r = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"], i = ["uiContext"];
    if (!r.every((s) => Object.hasOwn(t, s)) || Object.keys(t).some((s) => !r.includes(s) && !i.includes(s)))
      throw new y("invalid_payload", "passkey rotate verify request has unknown fields");
    const o = Qp(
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
  return Xv(t.prompt), {
    prompt: d3(t.prompt),
    wrapMeta: Ee(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function DR(e) {
  return kg("authorize", e, fx());
}
function dg(e) {
  if (e.kind !== "unlock" || !Object.hasOwn(e, "prfOutput") || !Object.hasOwn(e, "prfSalt") || Object.keys(e).some((n) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv", "authFlags"].includes(n)))
    throw new y("authorization_result_invalid", "authorization result kind is invalid");
  if (e.uv !== void 0 && typeof e.uv != "boolean")
    throw new y("authorization_result_invalid", "authorization result uv is invalid");
  const t = vg(e.authFlags);
  return {
    kind: "unlock",
    prfOutput: Ee(e.prfOutput, "result.prfOutput"),
    prfSalt: Ee(e.prfSalt, "result.prfSalt"),
    ...e.credentialId !== void 0 ? { credentialId: Ee(e.credentialId, "result.credentialId") } : {},
    ...e.uv !== void 0 ? { uv: e.uv } : {},
    ...t ? { authFlags: t } : {}
  };
}
function FR(e, t) {
  const n = Vn(e);
  if (!n) throw new y("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return Ud(n, t);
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
          prfProbe: ZE(n.prfProbe)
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
    if (t.kind === "standard-upgrade-key-verify") return dg(n);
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
  return n.kind === "confirmed" ? { kind: "confirmed" } : dg(n);
}
function Qt(e, t, n, r = {}) {
  const { onKeepOpen: i, onExpiredWindow: o, knownTarget: s, onPosted: a, onStep2Message: c } = r;
  Es(t);
  const d = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), l = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, u = "kind" in e && e.kind === "standard-reveal" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, p = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, h = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, w = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, m = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (l && ji(l), u && Hn(u.context), f && wn(f.context), p && ut(p.context.expiresAt), h && ut(h.context.expiresAt, Date.now(), 33e4), w && qt(w.context.expiresAt), g && (!Number.isFinite(g.expiresAtMs) || g.expiresAtMs <= Date.now()))
    throw new y("context_expired", "passkey rotation expired", !0);
  m && qt(m.context.expiresAt);
  const v = n ?? yx(), x = `avibe-vault-authorization-${v}`;
  return new Promise((b, A) => {
    let B = null, H = !1, L = null, $ = null, N = null, F = null;
    const I = () => {
      if (!(g && g.interactiveStep2 && B && !B.closed)) return !1;
      const E = g.mode ?? "replace";
      try {
        B.postMessage(
          {
            type: "passkey-rotate-step2-expired",
            build: ye,
            id: v,
            outcome: "unknown",
            flow: E
          },
          window.location.origin
        );
      } catch {
      }
      const T = B, O = {
        id: v,
        target: T,
        isOpen: () => !T.closed,
        dismiss: () => {
          try {
            T.closed || T.postMessage(
              { type: "authorization-dismiss", build: ye, id: v },
              window.location.origin
            );
          } catch {
          }
        }
      };
      return k(() => {
        o?.(O), A(new y("passkey_rotate_expired", "passkey rotation expired", !0));
      }, !0), !0;
    }, P = () => {
      const E = ze(t);
      E instanceof y && (E.code === "passkey_rotate_expired" || E.code === "context_expired") && I() || k(() => A(E));
    }, _ = () => k(() => A(new y("authorization_cancelled", "requesting sandbox was unloaded", !0))), S = () => new y("authorization_window_closed", "authorization window was closed", !0), C = (E) => {
      B = E, $ = setInterval(() => {
        !E.closed || N || (N = setTimeout(() => k(() => A(S())), 2500));
      }, 500);
    }, R = (E) => {
      if (E.origin !== window.location.origin) return;
      const T = E.data;
      if (!(!T || T.id !== v || !mi(T.build)) && (!B && n && T.type === "authorization-ready" && E.source && (F && clearTimeout(F), F = null, C(E.source)), E.source === B)) {
        if (T.type === "authorization-ready") {
          F && clearTimeout(F), F = null;
          try {
            const O = d && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            B?.postMessage(
              {
                type: "authorization-request",
                build: ye,
                id: v,
                request: NR(O)
              },
              window.location.origin
            ), a?.();
          } catch (O) {
            k(() => A(O));
          }
        } else if (T.type === "authorization-approved")
          try {
            const O = FR(T.result, e);
            if (d && i) {
              const K = B, z = {
                id: v,
                target: K,
                isOpen: () => !K.closed,
                dismiss: () => {
                  try {
                    K.closed || K.postMessage({ type: "authorization-dismiss", build: ye, id: v }, window.location.origin);
                  } catch {
                  }
                }
              };
              k(() => {
                i(z), b(O);
              }, !0);
            } else k(() => b(O));
          } catch (O) {
            k(() => A(O));
          }
        else if (T.type === "authorization-error")
          k(() => A(new y(T.code, T.message, !!T.retryable, T.diagnostics)));
        else if (c && (T.type === "passkey-rotate-step2-attempt" || T.type === "passkey-rotate-step2-error" || T.type === "passkey-rotate-step2-confirm-legacy-apple" || T.type === "passkey-rotate-step2-revoke")) {
          const O = () => {
            if (!B) return;
            const K = B;
            return {
              id: v,
              target: K,
              isOpen: () => !K.closed,
              dismiss: () => {
                try {
                  K.closed || K.postMessage(
                    { type: "authorization-dismiss", build: ye, id: v },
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
                B && !B.closed && B.postMessage({ ...K, build: ye }, window.location.origin);
              } catch {
              }
            },
            resolve: (K, z = !1) => {
              const U = z ? O() : void 0;
              k(() => {
                U && i && i(U), b(K);
              }, z);
            },
            reject: (K, z = !1) => {
              const U = z ? O() : void 0;
              k(() => {
                U && o && o(U), A(K);
              }, z);
            },
            getHandle: O
          });
        }
      }
    }, k = (E, T = !1) => {
      if (!H) {
        H = !0, L && clearTimeout(L), $ && clearInterval($), N && clearTimeout(N), F && clearTimeout(F), window.removeEventListener("message", R), window.removeEventListener("pagehide", _), t?.removeEventListener("abort", P);
        try {
          !T && B && !B.closed && B.close();
        } catch {
        }
        E();
      }
    };
    if (window.addEventListener("message", R), window.addEventListener("pagehide", _, { once: !0 }), n && s) {
      if (s.closed) {
        k(() => A(S()));
        return;
      }
      C(s), F = setTimeout(() => k(() => A(S())), ig);
    } else if (n)
      F = setTimeout(() => k(() => A(S())), ig);
    else {
      const E = window.open(DR(v), x, "popup,width=520,height=760");
      if (!E) {
        k(() => A(new y("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      E.focus(), C(E);
    }
    if (L = setTimeout(
      () => {
        I() || k(() => A(new y("authorization_window_timeout", "authorization window timed out", !0)));
      },
      l ? ji(l) : u ? Math.min(or, Hn(u.context)) : f ? Math.min(or, wn(f.context)) : p ? Math.min(or, ut(p.context.expiresAt)) : h ? Math.min(or, ut(h.context.expiresAt, Date.now(), 33e4)) : w ? Math.min(or, qt(w.context.expiresAt)) : g ? Math.min(or, Math.max(1, g.expiresAtMs - Date.now())) : m ? Math.min(or, qt(m.context.expiresAt)) : or
    ), t) {
      if (t.aborted) {
        P();
        return;
      }
      t.addEventListener("abort", P, { once: !0 });
    }
  });
}
function jR(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Qe("context.minutes", { count: e / 60 }) : Qe("context.seconds", { count: e });
}
function wa(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: Ke(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: Ke(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: Ke(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => Ke(`${ee(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => Ke(`${ee("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => Ke(`${ee("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: Ke(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: Ke(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: jR(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => Ke(`${o.name} · ${ee(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function rh(e) {
  return e instanceof y && e.code === "authorization_window_closed";
}
async function VR(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof y && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await xt(async (c) => {
    const d = Wn([c, n]);
    try {
      return await Qt(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (l) {
      if (s(l)) return !0;
      if (i || !rh(l)) throw l;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await xt(async (a) => {
        const c = Wn([a, n]);
        try {
          await et(
            { title: "reveal.openWindowTitle", subtitle: Ke(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await Qt(e, c.signal, void 0, { onPosted: o });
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
function WR(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function qR(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function wx(e, t) {
  return WR(e) ? !0 : qR(e) && Jt(t).state === "locked";
}
async function GR(e, t = pt(), n) {
  await j0({ wrapMeta: e, currentRpId: Xe(), policy: t, abortSignal: n });
}
async function ZR(e, t = pt()) {
  await xt((n) => GR(e, t, n));
}
async function ih(e) {
  let t;
  try {
    await yl({
      ...e,
      passkey: "unlock",
      ...e.abortSignal ? { onUnlocked: (n) => {
        t = n, e.onUnlocked?.(n);
      } } : {}
    });
  } catch (n) {
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : Jt(e.wrapMeta).state === "unlocked" && Ut({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function YR(e, t) {
  if (Jt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await ZR(e);
  }
  return await qi(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function gx(e) {
  const t = Jt(e.bindRoot ? void 0 : e.wrapMeta).state, n = pt(), r = Ak({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? ns(e.wrapMeta) : void 0;
    try {
      await ih({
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
      const u = await qi(
        async (f, p, h) => {
          const w = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await yl({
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
      throw !e.bindRoot && i && !l && Jt().state === "unlocked" && Ut({ broadcast: !0, reason: "manual-lock" }), u;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && wx(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Le(e, t) {
  if (e instanceof y) return e;
  if (hd(e)) return new y("passkey_cancelled", "passkey-cancelled", !0);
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
function XR(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function JR(e) {
  return hx(JSON.parse(new TextDecoder().decode(j(e))));
}
function QR(e, t) {
  return kg("setup", e, fx(), { req: XR(t) });
}
function uu(e) {
  const t = Vn(e);
  return {
    credentialId: Ee(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function wl(e) {
  return `${_R}${e}`;
}
function gl(e) {
  return `${AR}${e}`;
}
function lg(e) {
  try {
    localStorage.removeItem(wl(e)), localStorage.removeItem(gl(e));
  } catch {
  }
}
function e8(e, t) {
  try {
    localStorage.setItem(wl(e), JSON.stringify({ build: ye, result: t })), localStorage.removeItem(gl(e));
  } catch {
  }
}
function t8(e, t) {
  try {
    localStorage.setItem(
      gl(e),
      JSON.stringify({ build: ye, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(wl(e));
  } catch {
  }
}
function mx(e) {
  if (window.self === window.top)
    return up({
      rpId: Xe(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = yx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${lx}${t}`);
  let r = null;
  return lg(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const l = () => u(() => o(new y("setup_window_closed", "requesting sandbox was unloaded", !0))), u = (w) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", l), n?.close(), lg(t);
        try {
          r?.close();
        } catch {
        }
        w();
      }
    }, f = () => {
      let w = null, g = null;
      try {
        w = localStorage.getItem(wl(t)), g = localStorage.getItem(gl(t));
      } catch {
        return !1;
      }
      if (w) {
        try {
          const m = Vn(JSON.parse(w));
          if (!mi(m.build)) throw new y("sandbox_build_mismatch");
          const v = uu(m.result);
          u(() => i(v));
        } catch (m) {
          const v = m instanceof Error ? m.message : "stored setup result is invalid";
          u(() => o(new y("setup_storage_invalid", v)));
        }
        return !0;
      }
      if (g) {
        try {
          const m = Vn(JSON.parse(g));
          if (!mi(m.build)) throw new y("sandbox_build_mismatch");
          u(
            () => o(new y(Ee(m.code, "code"), px(m.message, "message"), !!m.retryable))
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
    }, h = (w) => {
      if (w.origin !== window.location.origin || w.source !== r) return;
      const g = w.data;
      !g || g.id !== t || !mi(g.build) || (g.type === "setup-created" ? u(() => i(uu(g.result))) : g.type === "setup-error" && u(() => o(new y(g.code, g.message, !!g.retryable))));
    };
    if (a = setTimeout(() => {
      f() || u(() => o(new y("setup_window_timeout", "setup window timed out", !0)));
    }, ER), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || u(() => o(new y("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (w) => {
      const g = w.data;
      !g || g.id !== t || !mi(g.build) || (g.type === "setup-created" ? u(() => i(uu(g.result))) : g.type === "setup-error" && u(() => o(new y(g.code, g.message, !!g.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", l, { once: !0 }), r = window.open(QR(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      u(() => o(new y("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function ze(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Es(e) {
  if (e?.aborted) throw ze(e);
}
function oh() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function ug(e) {
  return oh() && h0(e);
}
async function bx(e, t, n, r, i = pt()) {
  const o = Pu();
  let s, a;
  try {
    Es(r), s = (await No([{ credentialId: n.credentialId, prfSalt: o }], t, r)).prfOutput, Es(r), a = Qs();
    const d = await qf(a, [{ kind: "passkey", prfOutput: s, prfSalt: o, credentialId: n.credentialId }]);
    Es(r);
    let l = ea(d, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (l = Uo(l, await Ho(a, e.rootMetadata, l)), Es(r));
    const u = t0({
      vmk: a,
      wrapMeta: l,
      freshSetup: !e.existingProtectedVault,
      scopeId: KE(e.vaultUserHandle),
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
function n8(e, t, n) {
  return xt((r) => {
    const i = on(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = vt("setup.createPasskey"), s = _d("setup.ready");
    return fe(i.card, o), fe(i.card, s), new Promise((a, c) => {
      let d = !1, l = "create", u = null, f = e.registrationSurface === "top-level";
      const p = (A) => {
        d || (d = !0, r.removeEventListener("abort", g), sl(), A());
      }, h = (A) => {
        p(() => c(A));
      }, w = (A) => {
        d || (l = "create", u = null, ne(o, "setup.createPasskey"), o.disabled = !1, ne(s, A));
      }, g = () => {
        h(ze(r));
      }, m = (A) => {
        if (A instanceof y && A.code === "setup_popup_blocked") {
          w("setup.popupBlocked");
          return;
        }
        h(A);
      }, v = () => {
        f = !0, o.disabled = !0, ne(s, "setup.popupPrompt");
        let A;
        try {
          A = mx(e);
        } catch (B) {
          m(B);
          return;
        }
        A.then(
          (B) => {
            d || (u = B, l = "finish", ne(o, "setup.finish"), o.disabled = !1, ne(s, "setup.createdFinish"));
          },
          (B) => {
            m(B);
          }
        );
      }, x = (A) => {
        o.disabled = !0, ne(s, "setup.passkeyPrompt"), bx(e, t, A, r, n).then(
          (B) => p(() => a(B)),
          (B) => h(B)
        );
      }, b = () => {
        o.disabled = !0, ne(s, "setup.passkeyPrompt");
        let A;
        try {
          A = up({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch (B) {
          if (ug(B)) {
            v();
            return;
          }
          h(B);
          return;
        }
        A.then(
          (B) => x(B),
          (B) => {
            if (ug(B)) {
              v();
              return;
            }
            h(B);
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
async function r8(e) {
  const t = hx(e);
  try {
    const n = Xe(), r = t.policy ?? pt(), i = window.self !== window.top ? await n8(t, n, r) : await bx(t, n, await mx(t), void 0, r), o = t.policy ? rp(r) : pt();
    return { ...i, policy: o };
  } catch (n) {
    throw Le(n, "setup_failed");
  }
}
async function i8(e) {
  const t = KR(e);
  try {
    const n = Xe(), r = t.policy ?? pt(), i = await xt(async (s) => {
      let a;
      if (await et(
        {
          title: "unlock.sessionTitle",
          subtitle: Qe("unlock.sessionSubtitle", {
            minutes: r.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        s,
        void 0,
        async () => {
          a = await j0({
            wrapMeta: t.wrapMeta,
            currentRpId: n,
            abortSignal: s,
            policy: r,
            ...t.preferredCredentialId ? { preferredCredentialId: t.preferredCredentialId } : {}
          });
        }
      ), !a) throw new Error("vault unlock did not complete");
      return a;
    }), o = t.policy ? rp(r) : pt();
    return { ...i, policy: o };
  } catch (n) {
    throw Le(n, "unlock_failed");
  }
}
async function o8(e) {
  const t = _P(e);
  t.wrapMeta && sp(t.wrapMeta);
  try {
    if (t.kind === "static" && !pt().parentValueSealAllowed)
      throw new y("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await YR(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await y3({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await w3({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Bu() }));
  } catch (n) {
    throw Le(n, "seal_failed");
  }
}
async function s8(e, t) {
  try {
    const n = ax(e), r = t.takeAuthorizationWindow();
    if (!r) throw new y("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = ns(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + sx };
    try {
      const a = await xt(async (c) => {
        const d = Wn([c, i.signal]);
        try {
          i.assertCurrent();
          const l = await Qt(s, d.signal, r);
          i.assertCurrent();
          const u = Ud(l, s);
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
    throw Le(n, "seal_hd_failed");
  }
}
async function a8(e, t) {
  const n = ZO(e);
  let r, i = !1;
  try {
    const o = n.items.map((u) => {
      const f = Tt(u.material.envelope);
      if (!Fp(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return yp({ context: u.context, expectedPurpose: "reveal", secret: { name: u.material.name, kind: "static" } }), { item: u, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((u) => u.vmkWrapMeta !== s)) throw new y("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((u) => u.context), c = (u) => {
      const { secrets: f, ...p } = u.display;
      return re(p);
    };
    if (a.some((u) => c(u) !== c(a[0])))
      throw new y("invalid_payload", "reveal items must share one request display");
    const d = { ...a[0].display, secrets: a.flatMap((u) => u.display.secrets) }, l = (u) => {
      for (const f of n.items)
        bd({ context: f.context, rootMetadata: u, expectedPurpose: "reveal" }), nx(f);
    };
    return await gx({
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
        subtitle: Ke(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: wa(d),
        label: "common.continue"
      },
      buildPrompt: async (u, f) => (l(await Fn(f, u)), Do(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: Ke(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: wa(d),
        challenge: await sg(a.map((p) => il(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (u, f, p) => {
        const h = await Fn(f, u);
        p.assertCurrent(), l(h), Do(a);
        const w = [];
        try {
          for (const b of o)
            w.push(await Gt(b.sealed, u, kn(b.item.material.name, b.recordMetadata))), p.assertCurrent();
          l(h), await ia(a), p.assertCurrent(), l(h);
          const g = r;
          r = void 0;
          const m = pt().strictApprovals, v = [];
          for (const [b, A] of o.entries()) {
            const B = A.item.field ?? n.defaultFieldLabel;
            v.push({
              ...B !== void 0 ? { label: B } : {},
              value: new TextDecoder().decode(w[b]),
              ...A.item.fieldType !== void 0 ? { fieldType: A.item.fieldType } : {},
              ...m ? { copyChallenge: await sg(`reveal-copy:${A.item.context.requestId}:${A.item.material.name}`) } : {}
            });
          }
          const x = Jt().expiresAt;
          await VR({ kind: "protected-display", name: n.secret, rows: v, wrapMeta: f, ...x !== void 0 ? { notAfter: x } : {} }, g, p.signal, () => {
            i = !0;
          });
        } finally {
          for (const g of w) g.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (o) {
    if (i && o instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(o.message)) return { completed: !0 };
    throw Le(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function c8(e, t) {
  try {
    const n = o3(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new y("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: Ke(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: Ke(s.display ?? "") },
        details: wa(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || di(r.signingContext)) {
      const s = !pt().strictApprovals;
      let a, c;
      try {
        if (Jt().state !== "unlocked") {
          const d = ns(i);
          try {
            await ih({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: Ke(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: pt(),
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
        return a?.assertCurrent(), await qi(async (d, l, u) => {
          const f = await Tw(n, d, l);
          u.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await yl({
            ...o(f),
            wrapMeta: l,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: u.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), u.assertCurrent(), Cw(n, d, l, u.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => ia([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await gx({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await Tw(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => Cw(n, s, a),
      beforeSuccess: () => ia([r.context])
    });
  } catch (n) {
    throw Le(n, "sign_failed");
  }
}
async function d8(e, t) {
  const n = HR(e);
  try {
    const i = Tt(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = Tt(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new y("invalid_payload", "approveRelease items must share one VMK context");
      if (!Fp(p.recordMetadata)) throw new y("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = Ek(n.items), s = Jt(i).state, a = pt(), c = Ak({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const l = async () => {
      await ih({
        title: "release.title",
        subtitle: Qe("release.subtitle", { count: n.items.length }),
        details: wa(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, u = async (f, p = !1) => {
      let h = !1, w;
      try {
        const g = await qi(
          async (m, v, x) => {
            const b = await m3({
              items: n.items,
              vmk: m,
              wrapMeta: v,
              consumeReplayIds: !1,
              onApprovalAccepted: (A) => {
                w = A;
              },
              confirm: (A) => !c.confirm || p ? Promise.resolve() : yl({
                title: "release.title",
                subtitle: Qe("release.subtitle", { count: n.items.length }),
                details: wa(A.display, A.recipient),
                challenge: A.challenge,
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
            beforeSuccess: () => ia(n.items.map((m) => m.context), w)
          }
        );
        return h = !0, g;
      } catch (g) {
        throw d && !h && Jt().state === "unlocked" && Ut({ broadcast: !0, reason: "manual-lock" }), g;
      }
    };
    try {
      return c.passkey === "unlock" ? (await l(), await u("none", !0)) : await u(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && wx(f, i))
        return await l(), await u("none", !0);
      throw f;
    }
  } catch (r) {
    throw Le(r, "approve_release_failed");
  }
}
async function l8(e, t, n) {
  let r, i;
  if (await xt(async (o) => {
    ni(e);
    const s = {
      kind: "signing-policy-downgrade",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, a = async (l) => {
      ni(e);
      const u = await Qt(s, o, l);
      if (u.kind !== "assertion") throw new y("authorization_result_invalid", "policy assertion is missing");
      if (r = tf(u.assertion, e), n) {
        if (!u.prfProbe) throw new y("authorization_result_invalid", "policy prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await a(c);
      return;
    }
    ni(e);
    const d = g0(e);
    await et(
      d,
      o,
      (l) => bt({
        uiShowPending: mt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => a()
    );
  }), !r) throw new y("authorization_result_invalid", "policy assertion is missing");
  return { assertion: tf(r, e), ...i ? { prfProbe: i } : {} };
}
async function u8(e, t) {
  try {
    const { context: n, prfProbe: r } = A3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await l8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Le(n, "policy_authorization_failed");
  }
}
async function f8(e, t, n) {
  let r, i;
  if (await xt(async (o) => {
    Hn(e);
    const s = {
      kind: "standard-reveal",
      context: e,
      ...n ? { prfProbe: n } : {}
    }, a = async (l) => {
      Hn(e);
      const u = await Qt(s, o, l);
      if (u.kind !== "assertion") throw new y("authorization_result_invalid", "standard reveal assertion is missing");
      if (r = nf(u.assertion, e), n) {
        if (!u.prfProbe) throw new y("authorization_result_invalid", "standard reveal prfProbe result is missing");
        i = u.prfProbe;
      }
    }, c = t.takeAuthorizationWindow();
    if (c) {
      await a(c);
      return;
    }
    Hn(e);
    const d = k0(e);
    await et(
      d,
      o,
      (l) => bt({
        uiShowPending: mt,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: l,
        requireParentSurface: !0
      }),
      () => a()
    );
  }), !r) throw new y("authorization_result_invalid", "standard reveal assertion is missing");
  return { assertion: nf(r, e), ...i ? { prfProbe: i } : {} };
}
async function p8(e, t) {
  try {
    const { context: n, prfProbe: r } = $3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), { assertion: i, prfProbe: o } = await f8(n, t, r);
    return { challengeId: n.challengeId, assertion: i, ...o ? { prfProbe: o } : {} };
  } catch (n) {
    throw Le(n, "standard_reveal_authorization_failed");
  }
}
async function h8() {
  try {
    return await J3();
  } catch (e) {
    throw Le(e, "standard_upgrade_begin_failed");
  }
}
function vx(e, t) {
  const n = Yr(e);
  if (n.length === 0) throw new Error("passkey-not-configured");
  const r = n.filter(
    (c) => typeof c.credentialId == "string" && t.some((d) => d.credentialId === c.credentialId)
  );
  if (r.length === 0)
    throw new y("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const i = r[0].prfSalt, o = r.filter((c) => te(c.prfSalt, i)), s = [], a = [];
  for (const c of o) {
    const d = j(c.credentialId);
    if (!s.some((l) => te(l, d)) && (s.push(d), a.push(c.credentialId), a.length === 2))
      break;
  }
  return {
    credentialId: a[0],
    ...a.length > 1 ? { credentialIds: a } : {},
    prfSalt: J(i)
  };
}
async function y8(e, t, n, r) {
  mc(e, t);
  const i = Q3(e), o = xo(n);
  let s;
  o || (s = vx(n, t.factors));
  let a;
  const c = s ? void 0 : ns(n);
  let d;
  try {
    if (await xt(async (u) => {
      const f = Wn([u, i, ...c ? [c.signal] : []]);
      try {
        wn(t), mc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          wn(t), mc(e, t), c?.assertCurrent();
          const v = await Qt(p, f.signal, m);
          if (f.signal.aborted) throw ze(f.signal);
          if (mc(e, t), c?.assertCurrent(), s) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new y("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = zs(v.assertion, t);
            if (await eO(e, n, async () => {
              await Aa({
                wrapMeta: n,
                currentRpId: Xe(),
                assertion: {
                  prfOutput: j(v.prfOutput),
                  prfSalt: j(v.prfSalt),
                  ...is(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw ze(f.signal);
            d?.assertCurrent(), a = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!xo(n)) throw new Error("vault-locked");
          a = zs(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        wn(t);
        const g = x0(t);
        await et(
          g,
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
    }), !a) throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
    const l = zs(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !xo(n)) throw new Error("vault-locked");
    return tO(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function w8(e, t) {
  try {
    const n = j3(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await y8(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Le(n, "standard_upgrade_authorization_failed");
  }
}
async function g8(e) {
  const t = V3(e);
  try {
    return await qi(
      async (n, r) => nO({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw $k(t.upgradeSessionId), Le(n, "standard_upgrade_complete_failed");
  }
}
function m8(e) {
  const t = W3(e);
  return $k(t.upgradeSessionId), { cancelled: !0 };
}
async function b8() {
  try {
    return await XI();
  } catch (e) {
    throw Le(e, "standard_upgrade_begin_failed");
  }
}
async function v8(e, t, n, r) {
  dc(e, t);
  const i = JI(e), o = xo(n);
  let s;
  o || (s = vx(n, t.factors));
  let a;
  const c = s ? void 0 : ns(n);
  let d;
  try {
    if (await xt(async (u) => {
      const f = Wn([u, i, ...c ? [c.signal] : []]);
      try {
        ut(t.expiresAt), dc(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          ut(t.expiresAt), dc(e, t), c?.assertCurrent();
          const v = await Qt(p, f.signal, m);
          if (f.signal.aborted) throw ze(f.signal);
          if (dc(e, t), c?.assertCurrent(), s) {
            if (v.kind !== "standard-upgrade-unlock")
              throw new y("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = Hs(v.assertion, t);
            if (await QI(e, n, async () => {
              await Aa({
                wrapMeta: n,
                currentRpId: Xe(),
                assertion: {
                  prfOutput: j(v.prfOutput),
                  prfSalt: j(v.prfSalt),
                  ...is(x)
                },
                abortSignal: f.signal,
                onCommitted: (b) => {
                  d = b;
                }
              });
            }), f.signal.aborted) throw ze(f.signal);
            d?.assertCurrent(), a = x;
            return;
          }
          if (v.kind !== "assertion")
            throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!xo(n)) throw new Error("vault-locked");
          a = Hs(v.assertion, t);
        }, w = r.takeAuthorizationWindow();
        if (w) {
          await h(w);
          return;
        }
        ut(t.expiresAt);
        const g = K0(t);
        await et(
          g,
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
    }), !a) throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
    const l = Hs(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !xo(n)) throw new Error("vault-locked");
    return eP(e, t, n), l;
  } catch (l) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), l;
  } finally {
    d?.release(), c?.release();
  }
}
async function k8(e, t) {
  try {
    const n = VI(e, {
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
    throw Le(n, "standard_upgrade_authorization_failed");
  }
}
async function x8(e) {
  const t = WI(e);
  try {
    return await qi(
      async (n, r) => tP({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw $0(t.upgradeSessionId), Le(n, "standard_upgrade_complete_failed");
  }
}
function S8(e) {
  const t = qI(e);
  return $0(t.upgradeSessionId), { cancelled: !0 };
}
async function _8(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = B0(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), s = Tt(i).vmkWrapMeta;
    return Ca(), Sa(), Ut({ broadcast: !1, reason: "manual-lock" }), await xt(async (a) => {
      ut(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        ut(r.expiresAt, Date.now(), 33e4);
        const p = await Qt(c, a, f);
        if (a.aborted) throw ze(a);
        if (p.kind !== "unlock")
          throw new y("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        await Aa({
          wrapMeta: s,
          currentRpId: Xe(),
          assertion: {
            prfOutput: j(p.prfOutput),
            prfSalt: j(p.prfSalt),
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
      const u = H0(r);
      await et(
        u,
        a,
        (f) => bt({
          uiShowPending: mt,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await qi(
      async (a, c) => rP({
        context: r,
        stagedEnvelope: i,
        vmk: a,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: s, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Le(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let ga = null, Po = null, mn = null, cf = null;
function A8(e = !1) {
  const t = Po;
  if (Po = null, !(!t || !e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function as() {
  const e = cf;
  cf = null, e?.();
}
function E8(e) {
  as(), cf = BE(e);
}
function sh() {
  mn && mn.abort(new y("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return mn = e, e;
}
function ah(e) {
  mn === e && (mn = null);
}
function I8(e) {
  const t = mn;
  mn = null, t?.abort(new y("authorization_cancelled", e, !0));
}
function Ni(e = !0) {
  const t = ga;
  if (ga = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
const kx = "passkey-rotate-switched-to-revoke";
function P8(e) {
  return e instanceof Error && e.message === kx;
}
function T8() {
  const e = mn;
  mn = null, e?.abort(new Error(kx));
}
function Xt(e = "passkey rotation cancelled") {
  I8(e), Ni(!0), as(), eh(e);
}
function xx(e, t) {
  if (Ni(!0), !t.isOpen()) return;
  const n = th(e), r = () => Ni(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    Ni(!0), as(), eh("passkey rotation handoff timed out");
  }, Uk);
  ga = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function C8(e) {
  const t = ga;
  if (t) {
    if (t.rotationId !== e) {
      Ni(!0);
      return;
    }
    return ga = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Sx(e) {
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
async function O8(e, t) {
  let n, r;
  try {
    const i = Jp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    je(i.wrapMeta).root_meta === void 0 && Sx(i.context.vaultHost), Xt("passkey rotation superseded"), Ca(), Sa(), Ut({ broadcast: !0, reason: "manual-lock" });
    const o = $O();
    r = sh(), E8(op(i.wrapMeta));
    const s = !oh();
    let a;
    if (await xt(
      async (f) => {
        const p = Wn([f, r.signal]);
        try {
          qt(i.context.expiresAt);
          const h = je(i.wrapMeta).copies, w = i.context.mode === "replace" && h.length === 2, g = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta,
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...w ? { twoKey: !0 } : {}
          }, m = async (b) => {
            qt(i.context.expiresAt);
            const A = await Qt(
              g,
              p.signal,
              b,
              s ? {
                onKeepOpen: (B) => {
                  n?.dismiss(), n = B;
                }
              } : {}
            );
            if (p.signal.aborted) throw ze(p.signal);
            if (A.kind !== "passkey-rotate-unlock")
              throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
            a = A;
          }, v = t.takeAuthorizationWindow();
          if (v) {
            await m(v);
            return;
          }
          const x = z0(i.context, {
            ...i.existingProviderId !== void 0 ? { existingProviderId: i.existingProviderId } : {},
            ...i.uiContext ? { uiContext: i.uiContext } : {},
            ...w ? { twoKey: !0 } : {}
          });
          await et(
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
    ), r.signal.aborted) throw ze(r.signal);
    if (!a)
      throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = j(a.prfOutput), d = j(a.prfSalt);
    let l;
    try {
      if (r.signal.aborted) throw ze(r.signal);
      l = await UO({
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
    if (th(i.context.rotationId).addEventListener("abort", () => as(), { once: !0 }), n) {
      const f = n;
      n = void 0, xx(i.context.rotationId, f);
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
    throw r && mn === r && Xt("passkey rotation authorize failed"), Le(i, "passkey_rotate_authorize_failed");
  } finally {
    r && ah(r);
  }
}
function fg(e, t, n) {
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
async function R8(e, t) {
  let n, r, i, o, s, a, c = !1, d = !1, l = !1, u = !1;
  A8(!1);
  try {
    n = Gk(e), Lc(n), r = ou(n.rotationId), i = th(n.rotationId), o = C8(n.rotationId);
  } catch (B) {
    throw B instanceof Eo || Xt("passkey rotation create validation failed"), Le(B, "passkey_rotate_create_failed");
  }
  const f = r.vaultHost, p = r.expiresAtMs, h = r.prfSalt, w = n.existingProviderId ?? r.existingProviderId, g = r.mode === "replace" && r.oldCopyCount === 2, m = r.mode !== void 0, v = sh();
  let x, b = 0, A = !1;
  try {
    if (await xt(
      async ($) => {
        const N = new AbortController(), F = () => {
          A || N.abort(ze(i));
        };
        i.aborted ? F() : i.addEventListener("abort", F, { once: !0 });
        const I = Wn([$, N.signal, v.signal]);
        try {
          Lc(n);
          const P = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...g ? { twoKey: !0 } : {},
            ...r.mode !== void 0 ? { existingProviderId: w } : {},
            ...n.uiContext ? { uiContext: n.uiContext } : {},
            vaultHost: f,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: p,
            ...h !== void 0 ? { prfSalt: h } : {},
            ...r.rejectedCredentialIds.length > 0 ? { rejectedCredentialIds: r.rejectedCredentialIds.map((k) => J(k)) } : {},
            ...m ? { interactiveStep2: !0 } : {}
          }, _ = (k, E) => {
            if (!I.signal.aborted) {
              if (k.type === "passkey-rotate-step2-revoke") {
                if (!g) return;
                try {
                  Qk(n.rotationId);
                } catch (T) {
                  E.reject(T);
                  return;
                }
                d = !0, E.resolve({ kind: "passkey-rotate-revoke-chosen" }, !0);
                return;
              }
              if (k.type === "passkey-rotate-step2-confirm-legacy-apple") {
                (async () => {
                  A = !0;
                  try {
                    const T = await zO({
                      rotationId: n.rotationId,
                      attemptId: k.attemptId,
                      confirmedInTopLevelWindow: !0
                    });
                    if (!T) {
                      A = !1;
                      return;
                    }
                    E.post({ type: "passkey-rotate-step2-done", id: k.id }), E.resolve({
                      kind: "passkey-rotate-step2-completed",
                      result: T
                    });
                  } catch (T) {
                    if (A = !1, T instanceof Eo) return;
                    E.reject(T);
                  }
                })();
                return;
              }
              if (k.type === "passkey-rotate-step2-error") {
                if (typeof k.attemptId != "number" || k.attemptId <= b) return;
                b = k.attemptId;
                try {
                  const T = Ww(n), O = HO({
                    rotationId: n.rotationId,
                    attemptId: T.attemptId,
                    code: k.code,
                    ...k.createdCredentialId ? { rejectedCredentialId: k.createdCredentialId } : {},
                    ...k.fromInvalidState ? { fromInvalidState: !0 } : {}
                  });
                  if (O.keptAlive) {
                    const K = k.code === "passkey_prf_unavailable" ? "unsupported" : k.code === "passkey_same_store_blocked" ? "held" : k.code === "passkey_same_store" || k.code === "passkey_same_store_apple" ? "same-place" : null;
                    E.post({
                      type: "passkey-rotate-step2-feedback",
                      id: k.id,
                      nextAttemptId: T.attemptId + 1,
                      refusal: K,
                      retriesRemaining: O.retriesRemaining,
                      rejectedCredentialIds: O.rejectedCredentialIds.map((z) => J(z))
                    });
                  } else
                    u = u || su(n.rotationId) || !!k.createdCredentialId, E.post({
                      type: "passkey-rotate-step2-expired",
                      id: k.id,
                      outcome: "unknown",
                      flow: r.mode ?? "replace"
                    }), E.reject(
                      new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                        madePasskey: u
                      }),
                      !0
                    );
                } catch (T) {
                  E.reject(T);
                }
                return;
              }
              if (k.type === "passkey-rotate-step2-attempt") {
                if (typeof k.attemptId != "number" || k.attemptId <= b) return;
                b = k.attemptId;
                const T = k.prfOutput instanceof Uint8Array ? k.prfOutput : j(k.prfOutput), O = k.prfSalt instanceof Uint8Array ? k.prfSalt : j(k.prfSalt);
                let K;
                try {
                  K = Ww(n);
                } catch (z) {
                  T.fill(0), O.fill(0), z instanceof Eo || E.reject(z);
                  return;
                }
                (async () => {
                  A = !0;
                  try {
                    const z = await qw({
                      rotationId: n.rotationId,
                      serverNonce: n.serverNonce,
                      vaultUserHandle: n.vaultUserHandle,
                      rpId: Xe(),
                      createdCredential: { credentialId: k.credentialId },
                      createdRegistration: k.registration,
                      ...n.records !== void 0 ? { records: n.records } : {},
                      ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
                      prfOutput: T,
                      prfSalt: O,
                      claimedAttemptId: K.attemptId
                    });
                    E.post({ type: "passkey-rotate-step2-done", id: k.id }), E.resolve({
                      kind: "passkey-rotate-step2-completed",
                      result: { ...z, registration: k.registration }
                    });
                  } catch (z) {
                    if (A = !1, z instanceof zk && Io()) {
                      const U = ou(n.rotationId);
                      E.post({
                        type: "passkey-rotate-step2-feedback",
                        id: k.id,
                        nextAttemptId: z.attemptId + 1,
                        refusal: "legacy-apple-unconfirmed",
                        confirmAttemptId: z.attemptId,
                        retriesRemaining: U.retriesRemaining,
                        rejectedCredentialIds: U.rejectedCredentialIds.map((D) => J(D))
                      });
                      return;
                    }
                    if (z instanceof y && Hc(z.code) && Io()) {
                      const U = ou(n.rotationId);
                      E.post({
                        type: "passkey-rotate-step2-feedback",
                        id: k.id,
                        nextAttemptId: K.attemptId + 1,
                        refusal: z.code === "passkey_prf_unavailable" ? "unsupported" : "same-place",
                        retriesRemaining: U.retriesRemaining,
                        rejectedCredentialIds: U.rejectedCredentialIds.map((D) => J(D))
                      });
                      return;
                    }
                    if (z instanceof y && Hc(z.code)) {
                      u = !0, E.post({
                        type: "passkey-rotate-step2-expired",
                        id: k.id,
                        outcome: "unknown",
                        flow: r.mode ?? "replace"
                      }), E.reject(
                        new y("passkey_rotate_expired", "passkey creation retry limit reached", !0, void 0, {
                          madePasskey: !0
                        }),
                        !0
                      );
                      return;
                    }
                    E.reject(z);
                  } finally {
                    O.fill(0);
                  }
                })();
              }
            }
          }, S = async (k, E) => {
            Lc(n);
            let T = !1;
            try {
              const O = await Qt(P, I.signal, k, {
                knownTarget: E,
                onPosted: () => {
                  T = !0;
                },
                onKeepOpen: (K) => {
                  s = K;
                },
                onExpiredWindow: (K) => {
                  u = u || su(n.rotationId), a = K;
                },
                ...m ? { onStep2Message: _ } : {}
              });
              if (O.kind === "passkey-rotate-step2-completed") {
                if ($.aborted) throw ze($);
                if (v.signal.aborted) throw ze(v.signal);
                x = O;
                return;
              }
              if (I.signal.aborted) throw ze(I.signal);
              if (O.kind !== "passkey-rotate-created" && O.kind !== "passkey-rotate-revoke-chosen")
                throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
              x = O;
            } catch (O) {
              throw E && !T && rh(O) ? new Error("waiting-window-gone") : O;
            }
          };
          if (o?.isOpen())
            try {
              await S(o.id, o.target);
              return;
            } catch (k) {
              if (!(k instanceof Error && k.message === "waiting-window-gone")) throw k;
            }
          const C = t.takeAuthorizationWindow();
          if (C) {
            await S(C);
            return;
          }
          const R = Mu(f, {
            ...r.mode !== void 0 ? { mode: r.mode } : {},
            ...g ? { twoKey: !0 } : {},
            existingProviderId: w,
            ...n.uiContext ? { uiContext: n.uiContext } : {}
          });
          await et(
            R,
            I.signal,
            (k) => bt({
              uiShowPending: mt,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: k,
              requireParentSurface: !0
            }),
            () => S()
          );
        } finally {
          i.removeEventListener("abort", F), I.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), v.signal.aborted) throw ze(v.signal);
    if (!x)
      throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
    if (x.kind === "passkey-rotate-revoke-chosen") {
      if (d = !0, s) {
        const $ = s;
        s = void 0, xx(n.rotationId, $);
      }
      return { action: "revoke", rotationId: n.rotationId };
    }
    if (x.kind === "passkey-rotate-step2-completed")
      return c = !0, fg(
        x.result,
        x.result.registration,
        x.result.confirmLegacyNotApple
      );
    if (x.kind !== "passkey-rotate-created")
      throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
    const B = x, H = B.prfOutput instanceof Uint8Array ? B.prfOutput : j(B.prfOutput), L = B.prfSalt instanceof Uint8Array ? B.prfSalt : j(B.prfSalt);
    try {
      if (v.signal.aborted) throw ze(v.signal);
      const $ = await qw({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: Xe(),
        createdCredential: { credentialId: B.credentialId },
        createdRegistration: B.registration,
        ...n.records !== void 0 ? { records: n.records } : {},
        ...n.existingProviderId !== void 0 ? { existingProviderId: n.existingProviderId } : {},
        prfOutput: H,
        prfSalt: L
      });
      return c = !0, fg($, B.registration);
    } finally {
      L.fill(0);
    }
  } catch (B) {
    const H = B instanceof y && Hc(B.code) && Io();
    if (B instanceof y && B.code === "passkey_rotate_expired") {
      const L = B.madePasskey ?? (u || su(n.rotationId));
      throw Xt("passkey rotation expired"), a?.isOpen() && (l = !0, Po = {
        handle: a,
        flow: r.mode ?? "replace"
      }, a = void 0), new y("passkey_rotate_expired", B.message, !0, void 0, { madePasskey: L });
    }
    throw P8(B) || H ? d = !0 : !c && mn === v && Xt("passkey rotation create failed"), Le(B, "passkey_rotate_create_failed");
  } finally {
    if (ah(v), o && !d && !l) {
      o.dismiss();
      try {
        o.target.closed || o.target.close();
      } catch {
      }
    }
    if (s && !d) {
      s.dismiss();
      try {
        s.target.closed || s.target.close();
      } catch {
      }
    }
    if (a && !l) {
      a.dismiss();
      try {
        a.target.closed || a.target.close();
      } catch {
      }
    }
    c && (as(), Ni(!0));
  }
}
async function B8(e, t) {
  let n;
  try {
    if (Io())
      throw new y("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = Qp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    je(r.stagedNewWrapMeta).root_meta === void 0 && Sx(r.context.vaultHost), Ca(), Sa(), Ut({ broadcast: !0, reason: "manual-lock" }), n = sh();
    let i;
    if (await xt(
      async (a) => {
        const c = Wn([a, n.signal]);
        try {
          qt(r.context.expiresAt);
          const d = {
            kind: "passkey-rotate-verify",
            context: r.context,
            stagedNewWrapMeta: r.stagedNewWrapMeta,
            sampleRecord: r.sampleRecord,
            ...r.uiContext ? { uiContext: r.uiContext } : {}
          }, l = async (p) => {
            qt(r.context.expiresAt);
            const h = await Qt(d, c.signal, p);
            if (c.signal.aborted) throw ze(c.signal);
            if (h.kind !== "passkey-rotate-unlock")
              throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
            i = h;
          }, u = t.takeAuthorizationWindow();
          if (u) {
            await l(u);
            return;
          }
          const f = N0(r.context, {
            ...r.uiContext?.newProviderId !== void 0 ? { newProviderId: r.uiContext.newProviderId } : {}
          });
          await et(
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
    ), n.signal.aborted) throw ze(n.signal);
    if (!i)
      throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
    const o = j(i.prfOutput), s = j(i.prfSalt);
    try {
      if (n.signal.aborted) throw ze(n.signal);
      return await MO({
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
    throw Le(r, "passkey_rotate_verify_failed");
  } finally {
    n && ah(n);
  }
}
async function $8(e) {
  let t = !1;
  try {
    const n = Zk(e);
    T8(), Qk(n.rotationId);
    const r = await NO(n);
    return t = !0, r;
  } catch (n) {
    throw Xt("passkey rotation revoke failed"), Le(n, "passkey_rotate_revoke_failed");
  } finally {
    t && (as(), Ni(!0));
  }
}
function K8() {
  return Xt("passkey rotation cancelled"), { ok: !0 };
}
async function H8(e) {
  if (Io())
    throw new y("rotation_session_invalid", "cannot resolve expired screen while rotation session is still active");
  if (typeof e != "object" || e === null || Array.isArray(e))
    throw new y("invalid_payload", "resolvePasskeyRotateExpired payload must be an object");
  const t = e;
  if (!Object.keys(t).every((s) => s === "outcome" || s === "flow") || !Object.hasOwn(t, "outcome") || !Object.hasOwn(t, "flow"))
    throw new y("invalid_payload", "resolvePasskeyRotateExpired requires exact keys outcome and flow");
  const r = t.outcome, i = t.flow;
  if (r !== "unknown" && r !== "unchanged" && r !== "unchanged-made")
    throw new y("invalid_payload", "invalid expired outcome");
  if (i !== "add" && i !== "replace")
    throw new y("invalid_payload", "invalid expired flow");
  const o = Po;
  if (!o || !o.handle.isOpen())
    return Po = null, { ok: !0, delivered: !1 };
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
    return Po = null, { ok: !0, delivered: !1 };
  }
}
async function U8(e) {
  const t = UR(e);
  try {
    const n = await XE(t.webauthn);
    return { challengeId: t.challengeId, assertion: n };
  } catch (n) {
    throw Le(n, "delete_authz_failed");
  }
}
function L8() {
  const e = bf();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && hl({ locale: t, theme: n });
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
    f = JR(u);
  } catch {
    d.disabled = !0, ne(l, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${lx}${r}`), h = (w) => {
    const g = Le(w, "setup_create_failed"), m = {
      type: "setup-error",
      build: ye,
      id: r,
      code: g.code,
      message: g.message,
      retryable: g.retryable
    };
    t8(r, g), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ne(l, Ke(g.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ne(l, "setup.passkeyPrompt");
    let w;
    try {
      w = up({
        rpId: Xe(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (g) {
      h(g);
      return;
    }
    w.then((g) => {
      const m = { type: "setup-created", build: ye, id: r, result: g };
      e8(r, g), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ne(l, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function z8() {
  const e = bf();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && hl({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), ne(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const b = window.opener;
    if (!b) return [];
    const A = [b];
    try {
      for (let B = 0; B < b.frames.length; B += 1) A.push(b.frames[B]);
    } catch {
    }
    return A;
  };
  let c = null;
  const d = (b) => {
    try {
      c?.postMessage(b, window.location.origin);
    } catch {
    }
  };
  let l = !1, u = !1, f = "none", p = null, h = null, w = null;
  const g = setTimeout(() => ne(s, "authorize.waitingLong"), IR), m = () => {
    if (!l)
      for (const b of u ? c ? [c] : [] : a())
        try {
          b.postMessage({ type: "authorization-ready", build: ye, id: r }, window.location.origin);
        } catch {
        }
  }, v = (b) => {
    if (l) return;
    l = !0, w && clearInterval(w), h && clearTimeout(h), clearTimeout(g), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const A = new AbortController(), B = u;
    if (!(!B || (f === "passkey-rotate" ? "kind" in b && b.kind === "passkey-rotate-create" && b.rotationId === p : "kind" in b ? b.kind === "protected-display" : b.passkey === "none" && !b.keepOpen))) {
      d({ type: "authorization-error", build: ye, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const L = !B && ("kind" in b && b.kind === "passkey-rotate-authorize" && b.keepOpen === !0 || !("kind" in b) && b.keepOpen === !0);
    L || window.removeEventListener("message", x);
    const $ = (_) => {
      window.removeEventListener("message", x);
      const S = Le(_, _ instanceof Error && _.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: ye,
        id: r,
        ...S.toPayload()
      }), setTimeout(() => window.close(), 250);
    }, N = (_, S) => {
      _.then(
        () => {
          try {
            d({ type: "authorization-approved", build: ye, id: r, result: S() }), L ? F() : setTimeout(() => window.close(), 250);
          } catch (C) {
            $(C);
          }
        },
        $
      );
    }, F = () => {
      const _ = "kind" in b && b.kind === "passkey-rotate-authorize";
      if (u = !0, f = _ ? "passkey-rotate" : "legacy", p = _ ? b.context.rotationId : null, l = !1, _) {
        const S = fP(), C = on(S.title, S.subtitle);
        C.body.classList.add("waiting"), ne(C.body, S.status), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", x), C.body.classList.remove("waiting"), window.close();
        }, Uk);
      } else {
        const S = on("authorize.continuingTitle", "kind" in b ? Ke("") : b.prompt.subtitle);
        S.body.classList.add("waiting"), ne(S.body, "authorize.continuing"), h = setTimeout(() => {
          l = !0, w && clearInterval(w), window.removeEventListener("message", x), S.body.classList.remove("waiting"), ne(S.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), TR);
        }, PR);
      }
      m(), w = setInterval(m, 500);
    };
    if ("kind" in b && b.kind === "protected-display") {
      const _ = Math.min(Date.now() + or, b.notAfter ?? Number.POSITIVE_INFINITY);
      if (_ <= Date.now()) {
        $(new y("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const S = () => A.abort(new y("authorization_window_timeout", "secure window display expired", !0)), C = () => {
        Date.now() >= _ && S();
      }, R = () => A.abort(new y("authorization_window_closed", "secure window was closed", !0)), k = setTimeout(S, Math.max(0, _ - Date.now()));
      window.addEventListener("pagehide", R, { once: !0 });
      for (const T of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(T, C);
      const E = iR({
        name: b.name,
        abortSignal: A.signal,
        rows: b.rows.map((T) => {
          const O = T.copyChallenge;
          return {
            label: T.label,
            value: new TextEncoder().encode(T.value),
            ...T.fieldType !== void 0 ? { fieldType: T.fieldType } : {},
            ...O ? {
              prepareCopy: async (K) => {
                await ag({ wrapMeta: b.wrapMeta, challenge: O, abortSignals: [K, A.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(k), window.removeEventListener("pagehide", R);
        for (const T of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(T, C);
      });
      N(E, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in b) {
      if (b.kind === "protected-hd-wallet") {
        let R;
        const k = () => A.abort(new y("authorization_cancelled", "protected HD window closed", !0)), E = setTimeout(() => A.abort(new y("authorization_window_timeout", "protected HD window expired", !0)), ji(b));
        window.addEventListener("pagehide", k, { once: !0 });
        const T = aR(b, A.signal, SR).then((O) => {
          R = O;
        }).catch((O) => {
          throw hd(O) || O instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(O.message) ? new y("authorization_cancelled", "protected HD operation cancelled", !0) : O;
        }).finally(() => {
          clearTimeout(E), window.removeEventListener("pagehide", k);
        });
        N(T, () => {
          if (A.signal.aborted) throw ze(A.signal);
          if (ji(b), !R) throw new y("authorization_result_invalid", "protected HD result is missing");
          return R;
        });
        return;
      }
      if (b.kind === "standard-reveal") {
        let R;
        try {
          R = Hn(b.context);
        } catch (z) {
          $(z);
          return;
        }
        let k, E;
        const T = k0(b.context, { hideCancel: window.self === window.top }), O = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), K = setTimeout(
          () => A.abort(new y("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          R
        );
        window.addEventListener("pagehide", O, { once: !0 }), N(
          et(
            T,
            A.signal,
            (z) => bt({
              uiShowPending: mt,
              visibilityTarget: z,
              requireParentSurface: !0
            }),
            async () => {
              Hn(b.context);
              const z = await H3(b.context, A.signal, b.prfProbe);
              k = z.assertion, E = z.prfProbe;
            }
          ).finally(() => {
            clearTimeout(K), window.removeEventListener("pagehide", O);
          }),
          () => {
            if (!k) throw new y("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: k, ...E ? { prfProbe: E } : {} };
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade") {
        let R;
        try {
          R = wn(b.context);
        } catch (K) {
          $(K);
          return;
        }
        let k;
        const E = x0(b.context, { hideCancel: window.self === window.top }), T = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => A.abort(new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          R
        );
        window.addEventListener("pagehide", T, { once: !0 }), N(
          et(
            E,
            A.signal,
            (K) => bt({
              uiShowPending: mt,
              visibilityTarget: K,
              requireParentSurface: !0
            }),
            async () => {
              wn(b.context), k = await G3(b.context, A.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", T);
          }),
          () => {
            if (!k) throw new y("authorization_result_invalid", "standard upgrade assertion is missing");
            return k;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key") {
        let R;
        try {
          R = ut(b.context.expiresAt);
        } catch (K) {
          $(K);
          return;
        }
        let k;
        const E = K0(b.context, { hideCancel: window.self === window.top }), T = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => A.abort(new y("standard_upgrade_context_expired", "upgrade authorization has expired", !0)),
          R
        );
        window.addEventListener("pagehide", T, { once: !0 }), N(
          et(
            E,
            A.signal,
            (K) => bt({
              uiShowPending: mt,
              visibilityTarget: K,
              requireParentSurface: !0
            }),
            async () => {
              ut(b.context.expiresAt), k = await ZI(b.context, A.signal, b.prfUnlock);
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", T);
          }),
          () => {
            if (!k) throw new y("authorization_result_invalid", "standard upgrade key assertion is missing");
            return k;
          }
        );
        return;
      }
      if (b.kind === "standard-upgrade-key-verify") {
        let R, k;
        try {
          R = ut(b.context.expiresAt, Date.now(), 33e4), k = Tt(b.stagedEnvelope).vmkWrapMeta;
        } catch (z) {
          $(z);
          return;
        }
        let E;
        const T = H0(b.context, { hideCancel: window.self === window.top }), O = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), K = setTimeout(
          () => A.abort(new y("standard_upgrade_context_expired", "upgrade verification has expired", !0)),
          R
        );
        window.addEventListener("pagehide", O, { once: !0 }), N(
          et(
            T,
            A.signal,
            (z) => bt({
              uiShowPending: mt,
              visibilityTarget: z,
              requireParentSurface: !0
            }),
            async () => {
              ut(b.context.expiresAt, Date.now(), 33e4);
              const z = Yr(k), U = await No(z, Xe(), A.signal);
              try {
                E = {
                  kind: "unlock",
                  prfOutput: J(U.prfOutput),
                  prfSalt: J(U.prfSalt),
                  ...U.credentialId ? { credentialId: U.credentialId } : {},
                  ...U.uv !== void 0 ? { uv: U.uv } : {},
                  ...U.authFlags ? { authFlags: U.authFlags } : {}
                };
              } finally {
                U.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(K), window.removeEventListener("pagehide", O);
          }),
          () => {
            if (!E) throw new y("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return E;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-authorize") {
        let R;
        try {
          R = qt(b.context.expiresAt);
        } catch (K) {
          $(K);
          return;
        }
        let k;
        const E = z0(b.context, {
          hideCancel: window.self === window.top,
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {},
          ...b.twoKey ? { twoKey: !0 } : {}
        }), T = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => A.abort(new y("context_expired", "passkey rotation expired", !0)),
          R
        );
        window.addEventListener("pagehide", T, { once: !0 }), N(
          et(
            E,
            A.signal,
            (K) => bt({
              uiShowPending: mt,
              visibilityTarget: K,
              requireParentSurface: !0
            }),
            async () => {
              const K = qt(b.context.expiresAt), z = Yr(b.wrapMeta), U = Vk(b.context), D = b.context.factors.length === 1 ? b.context.factors[0].credentialId : void 0, W = await pd(
                z,
                Xe(),
                U,
                A.signal,
                K,
                D
              );
              try {
                k = {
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
            clearTimeout(O), window.removeEventListener("pagehide", T);
          }),
          () => {
            if (!k) throw new y("authorization_result_invalid", "passkey rotation unlock result is missing");
            return k;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-create") {
        const R = b.expiresAtMs - Date.now();
        if (!Number.isFinite(R) || R <= 0) {
          if (b.interactiveStep2 && window.self === window.top) {
            const K = b.mode ?? "replace", z = Ly({ vaultHost: b.vaultHost, outcome: "unknown", flow: K }), U = on(z.title, z.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), U.card.classList.add("confirm-card", "compact-card"), fo(U.body, z.passkeyRotate);
            const D = vt("passkeyTwoKeys.close");
            D.addEventListener("click", () => window.close()), U.footer.append(D), d({
              type: "authorization-error",
              build: ye,
              id: r,
              code: "passkey_rotate_expired",
              message: "passkey rotation expired",
              retryable: !0
            });
            return;
          }
          $(new y("context_expired", "passkey rotation expired", !0));
          return;
        }
        if (b.interactiveStep2 && window.self === window.top) {
          let K = !1, z = !1, U = !1, D = "step2", W = 1, X, V, q = (b.rejectedCredentialIds ?? []).map((Te) => j(Te)), G = null;
          const ue = (Te, Ae) => {
            if (c) {
              try {
                if (Ae && Ae.length > 0) {
                  c.postMessage(Te, window.location.origin, Ae);
                  return;
                }
              } catch {
              }
              try {
                c.postMessage(Te, window.location.origin);
              } catch {
              }
            }
          }, ae = () => {
            clearTimeout(cs), window.removeEventListener("message", Gn), window.removeEventListener("pagehide", Ba), G?.abort(new y("authorization_cancelled", "step 2 cancelled", !0)), G = null;
            for (const Te of q) Te.fill(0);
            q = [];
          }, Me = (Te = "unknown", Ae = b.mode ?? "replace") => {
            if (U) return;
            K = !0, z = !1, clearTimeout(cs), G?.abort(new y("passkey_rotate_expired", "passkey rotation expired", !0)), G = null;
            for (const Ze of q) Ze.fill(0);
            q = [];
            const he = Ly({ vaultHost: b.vaultHost, outcome: Te, flow: Ae }), dt = on(he.title, he.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), dt.card.classList.add("confirm-card", "compact-card"), fo(dt.body, he.passkeyRotate);
            const Oe = vt("passkeyTwoKeys.close");
            Oe.addEventListener("click", () => {
              U = !0, ae(), window.close();
            }), dt.footer.append(Oe);
          }, Ve = () => {
            K || U || Me("unknown", b.mode ?? "replace");
          }, Ct = () => {
            if (K || U) return;
            if (Date.now() >= b.expiresAtMs) {
              Ve();
              return;
            }
            if (D === "reencrypting") {
              const Oe = on("passkeyTwoKeys.replaceTitle", Ke(b.vaultHost));
              document.body.classList.add("confirming", "compact-confirm"), Oe.card.classList.add("confirm-card", "compact-card"), fo(Oe.body, { stage: "two-keys-reencrypting", vaultHost: b.vaultHost });
              return;
            }
            const Te = D === "revoke" ? uP(b.vaultHost, {
              ...b.uiContext?.targetKey ? { targetKey: b.uiContext.targetKey } : {},
              ...b.uiContext?.otherKey ? { otherKey: b.uiContext.otherKey } : {}
            }) : Mu(b.vaultHost, {
              ...b.mode !== void 0 ? { mode: b.mode } : {},
              ...b.twoKey ? { twoKey: !0 } : {},
              phone: oh(),
              ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
              ...b.uiContext ? { uiContext: b.uiContext } : {},
              ...X ? { refusal: X } : {},
              ...V !== void 0 ? { confirmAttemptId: V } : {}
            }), Ae = on(Te.title, Te.subtitle);
            document.body.classList.add("confirming", "compact-confirm"), Ae.card.classList.add("confirm-card", "compact-card"), fo(Ae.body, Te.passkeyRotate);
            const he = vt(Te.cancelLabel ?? "common.cancel");
            he.classList.add("secondary"), he.disabled = z, he.addEventListener("click", () => {
              if (!(K || U || z)) {
                if (Date.now() >= b.expiresAtMs) {
                  Ve();
                  return;
                }
                if (D === "revoke") {
                  D = "step2", Ct();
                  return;
                }
                U = !0, ae(), $(new y("authorization_cancelled", "passkey creation cancelled", !0));
              }
            });
            const dt = vt(Te.confirmLabel);
            if (dt.disabled = z, dt.addEventListener("click", () => {
              if (K || U || z) return;
              if (Date.now() >= b.expiresAtMs) {
                Ve();
                return;
              }
              if (D === "revoke") {
                z = !0, D = "reencrypting", Ct(), d({
                  type: "passkey-rotate-step2-revoke",
                  build: ye,
                  id: r,
                  attemptId: W
                });
                return;
              }
              const Oe = W;
              z = !0, dt.disabled = !0, he.disabled = !0;
              const Ze = new AbortController();
              G = Ze;
              const Zn = b.prfSalt ? j(b.prfSalt) : Pu(), ds = q.map((ot) => new Uint8Array(ot));
              (async () => {
                try {
                  const ot = await Ey({
                    rpId: Xe(),
                    vaultUserHandle: b.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: b.authzRegistrationOptions,
                    prfSalt: Zn,
                    abortSignal: Ze.signal,
                    extraExcludeCredentialIds: ds
                  });
                  if (K || U || Ze.signal.aborted || Date.now() >= b.expiresAtMs) {
                    ot.prfOutput.fill(0), Date.now() >= b.expiresAtMs && Ve();
                    return;
                  }
                  const Yn = ot.prfOutput, $a = new Uint8Array(ot.prfSalt);
                  try {
                    ue(
                      {
                        type: "passkey-rotate-step2-attempt",
                        build: ye,
                        id: r,
                        attemptId: Oe,
                        credentialId: ot.credentialId,
                        registration: ot.authzRegistration,
                        prfOutput: Yn,
                        prfSalt: $a
                      },
                      [Yn.buffer, $a.buffer]
                    );
                  } finally {
                    Yn.byteLength > 0 && Yn.fill(0), $a.byteLength > 0 && $a.fill(0);
                  }
                } catch (ot) {
                  if (K || U || Ze.signal.aborted) return;
                  if (Date.now() >= b.expiresAtMs) {
                    Ve();
                    return;
                  }
                  if (ot instanceof Tc) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ye,
                      id: r,
                      attemptId: Oe,
                      code: "passkey_prf_unavailable",
                      ...ot.createdCredentialId ? { createdCredentialId: ot.createdCredentialId } : {}
                    });
                    return;
                  }
                  if (tI(ot)) {
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ye,
                      id: r,
                      attemptId: Oe,
                      code: "passkey_same_store_blocked",
                      fromInvalidState: !0
                    });
                    return;
                  }
                  if (hd(ot) || ot instanceof Error && ot.message === "passkey-cancelled") {
                    const Yn = eI(ot);
                    d({
                      type: "passkey-rotate-step2-error",
                      build: ye,
                      id: r,
                      attemptId: Oe,
                      code: "passkey_cancelled",
                      ...Yn ? { createdCredentialId: Yn } : {}
                    });
                    return;
                  }
                  U = !0, ae(), $(ot);
                } finally {
                  G === Ze && (G = null), Zn.fill(0);
                }
              })();
            }), Ae.footer.append(he, dt), Te.quietConfirmLabel && Te.quietConfirmAttemptId !== void 0) {
              if (Te.quietConfirmHint) {
                const Zn = document.createElement("p");
                Zn.className = "pk-two-aside dynamic", ne(Zn, Te.quietConfirmHint), Ae.footer.append(Zn);
              }
              const Oe = Te.quietConfirmAttemptId, Ze = document.createElement("button");
              Ze.type = "button", Ze.className = "pk-two-quiet-btn dynamic", Ze.disabled = z, ne(Ze, Te.quietConfirmLabel), Ze.addEventListener("click", () => {
                if (!(K || U || z)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Ve();
                    return;
                  }
                  z = !0, Ze.disabled = !0, dt.disabled = !0, he.disabled = !0, d({
                    type: "passkey-rotate-step2-confirm-legacy-apple",
                    build: ye,
                    id: r,
                    attemptId: Oe
                  });
                }
              }), Ae.footer.append(Ze);
            }
            if (Te.secondaryLinkLabel && D === "step2") {
              const Oe = document.createElement("button");
              Oe.type = "button", Oe.className = "pk-two-link dynamic", Oe.disabled = z, ne(Oe, Te.secondaryLinkLabel), Oe.addEventListener("click", () => {
                if (!(K || U || z)) {
                  if (Date.now() >= b.expiresAtMs) {
                    Ve();
                    return;
                  }
                  D = "revoke", Ct();
                }
              }), Ae.footer.append(Oe);
            }
          }, Gn = (Te) => {
            if (Te.origin !== window.location.origin || c && Te.source !== c) return;
            const Ae = Te.data;
            if (!(!Ae || Ae.id !== r || !mi(Ae.build)))
              if (Ae.type === "passkey-rotate-step2-feedback") {
                if (K || U) return;
                z = !1, W = Math.max(W + 1, Ae.nextAttemptId), X = Ae.refusal ?? void 0, V = Ae.confirmAttemptId;
                for (const he of q) he.fill(0);
                q = Ae.rejectedCredentialIds.map((he) => j(he)), Ct();
              } else if (Ae.type === "passkey-rotate-step2-done") {
                U = !0, ae();
                const he = on("passkeyTwoKeys.preparingTitle", Ke(b.vaultHost));
                document.body.classList.add("confirming", "compact-confirm"), he.card.classList.add("confirm-card", "compact-card"), fo(he.body, { stage: "two-keys-preparing", vaultHost: b.vaultHost }), setTimeout(() => window.close(), 250);
              } else Ae.type === "passkey-rotate-step2-expired" ? Me(Ae.outcome, Ae.flow) : Ae.type === "authorization-dismiss" && (U = !0, ae(), window.close());
          }, Ba = () => {
            U || (U = !0, ae(), K || d({
              type: "authorization-error",
              build: ye,
              id: r,
              code: "authorization_window_closed",
              message: "authorization window closed",
              retryable: !0
            }));
          }, cs = setTimeout(Ve, R);
          window.addEventListener("message", Gn), window.addEventListener("pagehide", Ba, { once: !0 }), Ct();
          return;
        }
        let k;
        const E = Mu(b.vaultHost, {
          hideCancel: window.self === window.top,
          ...b.mode !== void 0 ? { mode: b.mode } : {},
          ...b.twoKey ? { twoKey: !0 } : {},
          ...b.existingProviderId !== void 0 ? { existingProviderId: b.existingProviderId } : {},
          ...b.uiContext ? { uiContext: b.uiContext } : {}
        }), T = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => A.abort(new y("context_expired", "passkey rotation expired", !0)),
          R
        );
        window.addEventListener("pagehide", T, { once: !0 }), N(
          et(
            E,
            A.signal,
            (K) => bt({
              uiShowPending: mt,
              visibilityTarget: K,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= b.expiresAtMs)
                throw new y("context_expired", "passkey rotation expired", !0);
              const K = b.prfSalt ? j(b.prfSalt) : Pu(), z = (b.rejectedCredentialIds ?? []).map((U) => j(U));
              try {
                const U = await Ey({
                  rpId: Xe(),
                  vaultUserHandle: b.vaultUserHandle,
                  displayName: "Avibe Vault",
                  authzCreationOptions: b.authzRegistrationOptions,
                  prfSalt: K,
                  abortSignal: A.signal,
                  extraExcludeCredentialIds: z
                });
                try {
                  k = {
                    kind: "passkey-rotate-created",
                    credentialId: U.credentialId,
                    registration: U.authzRegistration,
                    prfOutput: J(U.prfOutput),
                    prfSalt: J(U.prfSalt)
                  };
                } finally {
                  U.prfOutput.fill(0);
                }
              } finally {
                K.fill(0);
                for (const U of z) U.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(O), window.removeEventListener("pagehide", T);
          }),
          () => {
            if (!k) throw new y("authorization_result_invalid", "passkey rotation creation result is missing");
            return k;
          }
        );
        return;
      }
      if (b.kind === "passkey-rotate-verify") {
        let R;
        try {
          R = qt(b.context.expiresAt);
        } catch (K) {
          $(K);
          return;
        }
        let k;
        const E = N0(b.context, {
          hideCancel: window.self === window.top,
          ...b.uiContext?.newProviderId !== void 0 ? { newProviderId: b.uiContext.newProviderId } : {}
        }), T = () => A.abort(new y("authorization_window_closed", "authorization window closed", !0)), O = setTimeout(
          () => A.abort(new y("context_expired", "passkey rotation expired", !0)),
          R
        );
        window.addEventListener("pagehide", T, { once: !0 }), N(
          et(
            E,
            A.signal,
            (K) => bt({
              uiShowPending: mt,
              visibilityTarget: K,
              requireParentSurface: !0
            }),
            async () => {
              const K = qt(b.context.expiresAt), z = Yr(b.stagedNewWrapMeta), U = Wk(b.context), D = await pd(
                z,
                Xe(),
                U,
                A.signal,
                K,
                b.context.factor.credentialId
              );
              try {
                k = {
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
            clearTimeout(O), window.removeEventListener("pagehide", T);
          }),
          () => {
            if (!k) throw new y("authorization_result_invalid", "passkey rotation verification result is missing");
            return k;
          }
        );
        return;
      }
      if (b.kind !== "signing-policy-downgrade") {
        $(new y("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        ni(b.context);
      } catch (R) {
        $(R);
        return;
      }
      let _, S;
      const C = g0(b.context);
      N(
        et(
          C,
          A.signal,
          (R) => bt({
            uiShowPending: mt,
            visibilityTarget: R,
            requireParentSurface: !0
          }),
          async () => {
            ni(b.context);
            const R = await I3(b.context, A.signal, b.prfProbe);
            _ = R.assertion, S = R.prfProbe;
          }
        ),
        () => {
          if (!_) throw new y("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: _, ...S ? { prfProbe: S } : {} };
        }
      );
      return;
    }
    let I = { kind: "confirmed" };
    const P = async () => {
      if (b.passkey === "none") return;
      if (b.passkey === "uv") {
        if (!b.prompt.challenge) throw new y("invalid_payload", "authorization challenge is missing");
        await ag({
          wrapMeta: b.wrapMeta,
          challenge: b.prompt.challenge,
          abortSignals: [A.signal]
        });
        return;
      }
      const _ = await No(Yr(b.wrapMeta), Xe(), A.signal);
      I = {
        kind: "unlock",
        prfOutput: J(_.prfOutput),
        prfSalt: J(_.prfSalt),
        ..._.credentialId ? { credentialId: _.credentialId } : {},
        ..._.uv !== void 0 ? { uv: _.uv } : {},
        ..._.authFlags ? { authFlags: _.authFlags } : {}
      }, _.prfOutput.fill(0);
    };
    N(et(_k(b.prompt), A.signal, void 0, P), () => I);
  }, x = (b) => {
    if (b.origin !== window.location.origin) return;
    const A = b.data;
    if (!A || A.id !== r || !mi(A.build)) return;
    if (A.type === "authorization-dismiss") {
      u && !l && b.source === c && (l = !0, w && clearInterval(w), h && clearTimeout(h), window.removeEventListener("message", x), window.close());
      return;
    }
    if (A.type !== "authorization-request" || l) return;
    const B = u ? b.source === c ? c : void 0 : a().find((H) => H === b.source);
    if (B) {
      c = B;
      try {
        v(MR(A.request));
      } catch (H) {
        const L = Le(H, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: ye,
          id: r,
          ...L.toPayload()
        });
      }
    }
  };
  window.addEventListener("message", x), m(), w = setInterval(m, 500);
}
function N8() {
  if (window.self !== window.top || bf().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ne(e, "sandbox.intro");
}
xe.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new y("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== ye.buildHash)
    throw new y("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = OR(t.appearance);
  r && hl(r);
  const i = og ? pt() : rp(t.policy === void 0 ? void 0 : np(t.policy));
  return og = !0, {
    accepted: !0,
    channel: Fr,
    version: jr,
    sandboxOrigin: window.location.origin,
    build: ye,
    policy: i
  };
});
xe.register("set-appearance", (e) => (hl(ux(e)), { accepted: !0 }));
xe.register("status", (e) => {
  const t = $R(e);
  try {
    t.wrapMeta && Jt(t.wrapMeta);
    const n = Jt(), r = pt();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Le(n, "invalid_wrap_meta");
  }
});
xe.register("setup", r8);
xe.register("unlock", i8);
xe.register("lock", () => (Ca(), Sa(), Xt("vault locked"), { ...Ut({ broadcast: !0, reason: "manual-lock" }), policy: pt() }));
xe.register("seal", o8);
xe.register("sealHdWallet", s8);
xe.register("reveal", a8);
xe.register("sign", c8);
xe.register("approveRelease", d8);
xe.register("deleteAuthzAssertion", U8);
xe.register("authorizeSigningPolicyDowngrade", u8);
xe.register("authorizeStandardReveal", p8);
xe.register("beginStandardUpgrade", h8);
xe.register("authorizeStandardUpgrade", w8);
xe.register("completeStandardUpgrade", g8);
xe.register("cancelStandardUpgrade", m8);
xe.register("beginStandardUpgradeKey", b8);
xe.register("authorizeStandardUpgradeKey", k8);
xe.register("completeStandardUpgradeKey", x8);
xe.register("cancelStandardUpgradeKey", S8);
xe.register("verifyStandardUpgradeKey", _8);
xe.register("authorizePasskeyRotate", O8);
xe.register("createReplacementPasskey", R8);
xe.register("verifyReplacementPasskey", B8);
xe.register("revokePasskeyRotate", $8);
xe.register("cancelPasskeyRotate", K8);
xe.register("resolvePasskeyRotateExpired", H8);
tl(() => Xt("vault lifecycle reset"));
bP((e) => {
  e.preservePasskeyRotateCustody || Xt("superseded by another vault operation");
});
RE((e) => xe.emit("vault.state", e));
pP((e) => xe.emit(e));
await zx();
xe.start();
window.addEventListener("pagehide", () => {
  Ca(), Sa(), Xt("sandbox unloaded"), DE();
});
window.addEventListener("beforeunload", () => {
  Xt("passkey rotation interrupted by unload");
});
L8();
z8();
N8();
window.self !== window.top && document.body.classList.add("embedded");
const _x = globalThis.crypto, M8 = { webcrypto: _x }, Ax = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: M8,
  webcrypto: _x
}, Symbol.toStringTag, { value: "Module" }));
export {
  MR as decodeAuthorizationRequest,
  NR as serializeAuthorizationRequest
};
