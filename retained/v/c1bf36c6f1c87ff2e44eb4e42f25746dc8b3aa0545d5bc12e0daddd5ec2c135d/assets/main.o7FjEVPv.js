function Ew(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Sn(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(`${n}expected number, got ${typeof e}`);
  }
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new RangeError(`${n}expected integer >= 0, got ${e}`);
  }
}
function _n(e, t, n = "") {
  const r = Ew(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`, d = s + "expected Uint8Array" + a + ", got " + c;
    throw r ? new RangeError(d) : new TypeError(d);
  }
  return e;
}
function Iw(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new TypeError("Hash must wrapped by utils.createHasher");
  if (Sn(e.outputLen), Sn(e.blockLen), e.outputLen < 1)
    throw new Error('"outputLen" must be >= 1');
  if (e.blockLen < 1)
    throw new Error('"blockLen" must be >= 1');
}
function xo(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function vu(e, t) {
  _n(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new RangeError('"digestInto() output" expected to be of length >=' + n);
}
function $x(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function An(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function Ud(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function cn(e, t) {
  return e << 32 - t | e >>> t;
}
function fa(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Hx = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function Ux(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function Lx(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = Ux(e[t]);
  return e;
}
const Tp = Hx ? (e) => e : Lx, Tw = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", Nx = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function xu(e) {
  if (_n(e), Tw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Nx[e[n]];
  return t;
}
const On = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Pp(e) {
  if (e >= On._0 && e <= On._9)
    return e - On._0;
  if (e >= On.A && e <= On.F)
    return e - (On.A - 10);
  if (e >= On.a && e <= On.f)
    return e - (On.a - 10);
}
function ku(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  if (Tw)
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
    const s = Pp(e.charCodeAt(o)), a = Pp(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new RangeError('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Dx(...e) {
  let t = 0;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    _n(i), t += i.length;
  }
  const n = new Uint8Array(t);
  for (let r = 0, i = 0; r < e.length; r++) {
    const o = e[r];
    n.set(o, i), i += o.length;
  }
  return n;
}
function od(e, t = {}) {
  const n = (i, o) => e(o).update(i).digest(), r = e(void 0);
  return n.outputLen = r.outputLen, n.blockLen = r.blockLen, n.canXOF = r.canXOF, n.create = (i) => e(i), Object.assign(n, t), Object.freeze(n);
}
function Su(e = 32) {
  Sn(e, "bytesLength");
  const t = typeof globalThis == "object" ? globalThis.crypto : null;
  if (typeof t?.getRandomValues != "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (e > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${e}`);
  return t.getRandomValues(new Uint8Array(e));
}
const Pw = (e) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e])
});
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const pe = (e, t, n) => _n(e, t, n), Ow = Sn, q = xu, Lt = (...e) => Dx(...e), Ve = (e) => ku(e), _u = Ew, Au = (e) => Su(e), uc = /* @__PURE__ */ BigInt(0), Il = /* @__PURE__ */ BigInt(1);
function jr(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function Eu(e) {
  if (typeof e == "bigint") {
    if (!Qa(e))
      throw new RangeError("positive bigint expected, got " + e);
  } else
    Ow(e);
  return e;
}
function fc(e, t = "") {
  if (typeof e != "number") {
    const n = t && `"${t}" `;
    throw new TypeError(n + "expected number, got type=" + typeof e);
  }
  if (!Number.isSafeInteger(e)) {
    const n = t && `"${t}" `;
    throw new RangeError(n + "expected safe integer, got " + e);
  }
}
function pa(e) {
  const t = Eu(e).toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Bw(e) {
  if (typeof e != "string")
    throw new TypeError("hex string expected, got " + typeof e);
  return e === "" ? uc : BigInt("0x" + e);
}
function Ys(e) {
  return Bw(xu(e));
}
function ko(e) {
  return Bw(xu(Tl(_n(e)).reverse()));
}
function Iu(e, t) {
  if (Sn(t), t === 0)
    throw new RangeError("zero length");
  e = Eu(e);
  const n = e.toString(16);
  if (n.length > t * 2)
    throw new RangeError("number too large");
  return ku(n.padStart(t * 2, "0"));
}
function Cw(e, t) {
  return Iu(e, t).reverse();
}
function Te(e, t) {
  if (e = pe(e), t = pe(t), e.length !== t.length)
    return !1;
  let n = 0;
  for (let r = 0; r < e.length; r++)
    n |= e[r] ^ t[r];
  return n === 0;
}
function Tl(e) {
  return Uint8Array.from(pe(e));
}
function zx(e) {
  if (typeof e != "string")
    throw new TypeError("ascii string expected, got " + typeof e);
  return Uint8Array.from(e, (t, n) => {
    const r = t.charCodeAt(0);
    if (t.length !== 1 || r > 127)
      throw new RangeError(`string contains non-ASCII character "${e[n]}" with code ${r} at position ${n}`);
    return r;
  });
}
const Qa = (e) => typeof e == "bigint" && uc <= e;
function Mx(e, t, n) {
  return Qa(e) && Qa(t) && Qa(n) && t <= e && e < n;
}
function pc(e, t, n, r) {
  if (!Mx(t, n, r))
    throw new RangeError("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function Tu(e) {
  if (e < uc)
    throw new Error("expected non-negative bigint, got " + e);
  let t;
  for (t = 0; e > uc; e >>= Il, t += 1)
    ;
  return t;
}
const Pu = (e) => (Il << BigInt(e)) - Il;
function Kx(e, t, n) {
  if (Sn(e, "hashLen"), Sn(t, "qByteLen"), typeof n != "function")
    throw new TypeError("hmacFn must be a function");
  const r = (y) => new Uint8Array(y), i = Uint8Array.of(), o = Uint8Array.of(0), s = Uint8Array.of(1), a = 1e3;
  let c = r(e), d = r(e), u = 0;
  const l = () => {
    c.fill(1), d.fill(0), u = 0;
  }, f = (...y) => n(d, Lt(c, ...y)), p = (y = i) => {
    d = f(o, y), c = f(), y.length !== 0 && (d = f(s, y), c = f());
  }, h = () => {
    if (u++ >= a)
      throw new Error("drbg: tried max amount of iterations");
    let y = 0;
    const m = [];
    for (; y < t; ) {
      c = f();
      const b = c.slice();
      m.push(b), y += c.length;
    }
    return Lt(...m);
  };
  return (y, m) => {
    l(), p(y);
    let b;
    for (; (b = m(h())) === void 0; )
      p();
    return l(), b;
  };
}
function Mo(e, t = {}, n = {}) {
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
const Op = () => {
  throw new Error("not implemented");
}, oi = "avibe.vault.crypto", si = 2, Pe = {
  sandboxVersion: "0.1.0",
  // Resource hashes are the authority; this source-input identity additionally
  // binds ready/handshake and same-release top-level ceremony pairing.
  buildHash: "c1bf36c6f1c87ff2e44eb4e42f25746dc8b3aa0545d5bc12e0daddd5ec2c135d"
};
class w extends Error {
  code;
  retryable;
  constructor(t, n, r = !1) {
    super(n ?? t), this.code = t, this.retryable = r;
  }
}
function Bp(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !1;
  }
  const n = t.hostname.toLowerCase();
  return n === "localhost" || n === "127.0.0.1" || n === "::1" || n === "[::1]" ? t.protocol === "http:" || t.protocol === "https:" : !!(t.protocol === "https:" && (n === "avibe.bot" || n.endsWith(".avibe.bot")));
}
function Fx(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return t.channel === oi && t.version === si && typeof t.id == "string" && t.id.length > 0 && typeof t.op == "string";
}
const jx = /^[A-Za-z0-9_-]{16,128}$/;
function Rw(e) {
  return typeof e == "object" && e !== null;
}
function Vx(e) {
  return Rw(e) ? e.channel === oi && e.version === si && e.kind === "event" && e.event === "confirm.surface" : !1;
}
class qx {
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
        channel: oi,
        version: si,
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
      channel: oi,
      version: si,
      build: Pe,
      capabilities: {
        operations: Array.from(this.handlers.keys())
      }
    });
  }
  async onMessage(t) {
    if (window.parent === window || t.source !== window.parent || !Bp(t.origin)) return;
    if (Vx(t.data)) {
      if (t.origin === this.pinnedParentOrigin && t.source === this.pinnedSource) {
        const c = t.data.surface ?? t.data.payload;
        c !== void 0 && this.recordParentSurfaceEvent(t.data, c);
      }
      return;
    }
    if (!Fx(t.data)) return;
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
    if (n.authorizationWindow !== void 0 && (typeof n.authorizationWindow != "string" || !jx.test(n.authorizationWindow))) {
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
        channel: oi,
        version: si,
        id: n.id,
        ok: !0,
        result: c
      });
    } catch (c) {
      const d = c instanceof w ? c.code : "internal_error", u = c instanceof w ? c.retryable : !1, l = c instanceof w ? c.message : void 0;
      this.reply(t.source, this.fail(n.id, d, l, u)), r && this.clearPin();
    } finally {
      this.activeSurfaceSlots.delete(n.id);
    }
  }
  validateInitialHandshake(t, n) {
    if (t.op !== "handshake" || !Rw(t.payload)) return null;
    const r = t.payload.parentOrigin, i = t.payload.nonce;
    return typeof r != "string" || r !== n || !Bp(r) || typeof i != "string" || i.length < 16 || i.length > 256 ? null : i;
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
    return { channel: oi, version: si, id: t, ok: !1, error: { code: n, message: r, retryable: i } };
  }
  reply(t, n) {
    !t || this.pinnedParentOrigin === null || t.postMessage(n, this.pinnedParentOrigin);
  }
  postToParent(t, n) {
    t.postMessage(n, "*");
  }
}
function Ou() {
  return new URLSearchParams((window.location.hash ?? "").slice(1));
}
function $w(e, t, n, r = {}) {
  const i = new URL(window.location.href);
  return Pe.buildHash !== "dev" && (i.pathname = `/v/${Pe.buildHash}/index.html`), i.search = "", i.hash = new URLSearchParams({ mode: e, id: t, ...n, ...r }).toString(), i.toString();
}
function to(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.buildHash === Pe.buildHash && t.sandboxVersion === Pe.sandboxVersion;
}
async function Wx() {
  if (Pe.buildHash === "dev") return;
  const e = new URL(window.location.href);
  if (e.pathname !== `/v/${Pe.buildHash}/index.html` || e.search)
    throw new Error("Sandbox release document URL mismatch");
  const t = document.querySelectorAll('link[rel="stylesheet"]');
  if (t.length !== 1 || !t[0].integrity.startsWith("sha256-") || !t[0].href.startsWith(`${e.origin}/v/${Pe.buildHash}/assets/`))
    throw new Error("Sandbox release stylesheet is not pinned");
  const n = t[0];
  n.sheet || await new Promise((r, i) => {
    const o = () => a(new Error("Sandbox release stylesheet failed integrity or loading")), s = () => n.sheet ? a() : o(), a = (d) => {
      clearTimeout(c), n.removeEventListener("load", s), n.removeEventListener("error", o), window.removeEventListener("load", s), window.removeEventListener("pagehide", o), d ? i(d) : r();
    }, c = setTimeout(o, 1e4);
    n.addEventListener("load", s, { once: !0 }), n.addEventListener("error", o, { once: !0 }), window.addEventListener("load", s, { once: !0 }), window.addEventListener("pagehide", o, { once: !0 }), (n.sheet || document.readyState === "complete") && s();
  });
}
let Cp = class {
  oHash;
  iHash;
  blockLen;
  outputLen;
  canXOF = !1;
  finished = !1;
  destroyed = !1;
  constructor(t, n) {
    if (Iw(t), _n(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), An(i);
  }
  update(t) {
    return xo(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    xo(this), vu(t, this), this.finished = !0;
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
};
const Lr = /* @__PURE__ */ (() => {
  const e = ((t, n, r) => new Cp(t, n).update(r).digest());
  return e.create = (t, n) => new Cp(t, n), e;
})();
function Gx(e, t, n) {
  return e & t ^ ~e & n;
}
function Zx(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Bu = class {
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
    this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = Ud(this.buffer);
  }
  update(t) {
    xo(this), _n(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = Ud(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    xo(this), vu(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, An(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let l = s; l < i; l++)
      n[l] = 0;
    r.setBigUint64(i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = Ud(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const d = c / 4, u = this.get();
    if (d > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let l = 0; l < d; l++)
      a.setUint32(4 * l, u[l], o);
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
const ur = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), it = /* @__PURE__ */ Uint32Array.from([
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
]), ha = /* @__PURE__ */ BigInt(2 ** 32 - 1), Rp = /* @__PURE__ */ BigInt(32);
function Yx(e, t = !1) {
  return t ? { h: Number(e & ha), l: Number(e >> Rp & ha) } : { h: Number(e >> Rp & ha) | 0, l: Number(e & ha) | 0 };
}
function Hw(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = Yx(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const $p = (e, t, n) => e >>> n, Hp = (e, t, n) => e << 32 - n | t >>> n, Mi = (e, t, n) => e >>> n | t << 32 - n, Ki = (e, t, n) => e << 32 - n | t >>> n, ya = (e, t, n) => e << 64 - n | t >>> n - 32, wa = (e, t, n) => e >>> n - 32 | t << 64 - n, Xx = (e, t, n) => e << n | t >>> 32 - n, Jx = (e, t, n) => t << n | e >>> 32 - n, Qx = (e, t, n) => t << n - 32 | e >>> 64 - n, ek = (e, t, n) => e << n - 32 | t >>> 64 - n;
function Bn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const tk = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), nk = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, rk = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), ik = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, ok = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), sk = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, ak = /* @__PURE__ */ Uint32Array.from([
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
]), fr = /* @__PURE__ */ new Uint32Array(64);
let ck = class extends Bu {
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
    for (let l = 0; l < 16; l++, n += 4)
      fr[l] = t.getUint32(n, !1);
    for (let l = 16; l < 64; l++) {
      const f = fr[l - 15], p = fr[l - 2], h = cn(f, 7) ^ cn(f, 18) ^ f >>> 3, g = cn(p, 17) ^ cn(p, 19) ^ p >>> 10;
      fr[l] = g + fr[l - 7] + h + fr[l - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: u } = this;
    for (let l = 0; l < 64; l++) {
      const f = cn(a, 6) ^ cn(a, 11) ^ cn(a, 25), p = u + f + Gx(a, c, d) + ak[l] + fr[l] | 0, g = (cn(r, 2) ^ cn(r, 13) ^ cn(r, 22)) + Zx(r, i, o) | 0;
      u = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, d, u);
  }
  roundClean() {
    An(fr);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), An(this.buffer);
  }
}, dk = class extends ck {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = ur[0] | 0;
  B = ur[1] | 0;
  C = ur[2] | 0;
  D = ur[3] | 0;
  E = ur[4] | 0;
  F = ur[5] | 0;
  G = ur[6] | 0;
  H = ur[7] | 0;
  constructor() {
    super(32);
  }
};
const Uw = Hw([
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
].map((e) => BigInt(e))), lk = Uw[0], uk = Uw[1], pr = /* @__PURE__ */ new Uint32Array(80), hr = /* @__PURE__ */ new Uint32Array(80);
class fk extends Bu {
  constructor(t) {
    super(128, t, 16, !1);
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: u, Fh: l, Fl: f, Gh: p, Gl: h, Hh: g, Hl: y } = this;
    return [t, n, r, i, o, s, a, c, d, u, l, f, p, h, g, y];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, u, l, f, p, h, g, y) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = u | 0, this.Fh = l | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = g | 0, this.Hl = y | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      pr[x] = t.getUint32(n), hr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const k = pr[x - 15] | 0, _ = hr[x - 15] | 0, $ = Mi(k, _, 1) ^ Mi(k, _, 8) ^ $p(k, _, 7), H = Ki(k, _, 1) ^ Ki(k, _, 8) ^ Hp(k, _, 7), L = pr[x - 2] | 0, C = hr[x - 2] | 0, D = Mi(L, C, 19) ^ ya(L, C, 61) ^ $p(L, C, 6), F = Ki(L, C, 19) ^ wa(L, C, 61) ^ Hp(L, C, 6), T = rk(H, F, hr[x - 7], hr[x - 16]), I = ik(T, $, D, pr[x - 7], pr[x - 16]);
      pr[x] = I | 0, hr[x] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: u, Eh: l, El: f, Fh: p, Fl: h, Gh: g, Gl: y, Hh: m, Hl: b } = this;
    for (let x = 0; x < 80; x++) {
      const k = Mi(l, f, 14) ^ Mi(l, f, 18) ^ ya(l, f, 41), _ = Ki(l, f, 14) ^ Ki(l, f, 18) ^ wa(l, f, 41), $ = l & p ^ ~l & g, H = f & h ^ ~f & y, L = ok(b, _, H, uk[x], hr[x]), C = sk(L, m, k, $, lk[x], pr[x]), D = L | 0, F = Mi(r, i, 28) ^ ya(r, i, 34) ^ ya(r, i, 39), T = Ki(r, i, 28) ^ wa(r, i, 34) ^ wa(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = g | 0, b = y | 0, g = p | 0, y = h | 0, p = l | 0, h = f | 0, { h: l, l: f } = Bn(d | 0, u | 0, C | 0, D | 0), d = a | 0, u = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = tk(D, T, S);
      r = nk(v, C, F, I), i = v | 0;
    }
    ({ h: r, l: i } = Bn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Bn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Bn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l: u } = Bn(this.Dh | 0, this.Dl | 0, d | 0, u | 0), { h: l, l: f } = Bn(this.Eh | 0, this.El | 0, l | 0, f | 0), { h: p, l: h } = Bn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: y } = Bn(this.Gh | 0, this.Gl | 0, g | 0, y | 0), { h: m, l: b } = Bn(this.Hh | 0, this.Hl | 0, m | 0, b | 0), this.set(r, i, o, s, a, c, d, u, l, f, p, h, g, y, m, b);
  }
  roundClean() {
    An(pr, hr);
  }
  destroy() {
    this.destroyed = !0, An(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
class pk extends fk {
  Ah = it[0] | 0;
  Al = it[1] | 0;
  Bh = it[2] | 0;
  Bl = it[3] | 0;
  Ch = it[4] | 0;
  Cl = it[5] | 0;
  Dh = it[6] | 0;
  Dl = it[7] | 0;
  Eh = it[8] | 0;
  El = it[9] | 0;
  Fh = it[10] | 0;
  Fl = it[11] | 0;
  Gh = it[12] | 0;
  Gl = it[13] | 0;
  Hh = it[14] | 0;
  Hl = it[15] | 0;
  constructor() {
    super(64);
  }
}
const ee = /* @__PURE__ */ od(
  () => new dk(),
  /* @__PURE__ */ Pw(1)
), Pl = /* @__PURE__ */ od(
  () => new pk(),
  /* @__PURE__ */ Pw(3)
), hc = 32, Yo = new Uint8Array(0), Qr = new Uint8Array(hc), hs = new TextEncoder(), Lw = hs.encode("WebAuthn PRF\0"), hk = hs.encode("avault:protected-vmk:kek-passkey:v1");
class ft extends Error {
  code = "passkey_prf_weak_key";
  reason;
  constructor(t) {
    super("passkey-prf-weak-key"), this.name = "PasskeyPrfWeakKeyError", this.reason = t;
  }
}
function yk(...e) {
  let t = 0;
  for (const i of e) t += i.byteLength;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.byteLength;
  return n;
}
function Xo(e, t, n) {
  const r = t.byteLength > 0 ? t : Qr, i = Lr(ee, r, e);
  try {
    const o = new Uint8Array(n.byteLength + 1);
    o.set(n, 0), o[n.byteLength] = 1;
    try {
      return Lr(ee, i, o);
    } finally {
      o.fill(0);
    }
  } finally {
    i.fill(0);
  }
}
function wk(e) {
  if (e.byteLength === 0) return !0;
  const t = e[0];
  for (let n = 1; n < e.byteLength; n += 1)
    if (e[n] !== t) return !1;
  return !0;
}
function gk(e) {
  try {
    const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
    return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
  } catch {
    return null;
  }
}
function mk(e) {
  let t = "";
  for (const n of e) t += String.fromCharCode(n);
  return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function bk(e) {
  return ee(yk(Lw, e));
}
function Up(e, t, n, r) {
  if (t.byteLength !== hc)
    throw new ft("prf-salt-length");
  if (e.byteLength !== hc)
    throw new ft("prf-output-length");
  if (Te(e, Qr))
    throw new ft("prf-output-all-zero");
  if (wk(e))
    throw new ft("prf-output-constant-byte");
  const i = bk(t), o = [t, i], s = [Yo];
  if (n !== void 0 && n.length > 0) {
    s.push(hs.encode(n));
    const a = gk(n);
    a && a.byteLength > 0 && (s.push(a), s.push(hs.encode(mk(a))));
  }
  if (r !== void 0 && r.length > 0) {
    const a = hs.encode(r);
    s.push(a), s.push(ee(a));
  }
  for (const a of o) {
    if (Te(e, a))
      throw new ft("prf-output-equals-salt");
    if (Te(e, ee(a)))
      throw new ft("prf-output-equals-sha256-salt");
    for (const c of s) {
      if (Te(e, Lr(ee, c, a)))
        throw new ft("prf-output-equals-degenerate-hmac");
      if (Te(e, Lr(ee, a, c)))
        throw new ft("prf-output-equals-degenerate-hmac");
    }
    if (Te(e, Lr(ee, a, Qr)))
      throw new ft("prf-output-equals-degenerate-hmac");
    if (Te(e, Xo(Qr, a, Yo)) || Te(e, Xo(Qr, Yo, a)) || Te(e, Xo(Qr, a, Lw)) || Te(e, Xo(Qr, a, hk)) || Te(e, Xo(a, Yo, Yo)))
      throw new ft("prf-output-equals-degenerate-hkdf");
  }
}
function Cu(e) {
  if (Up(e.prfOutput, e.prfSalt, e.credentialId, e.rpId), e.probeOutput !== void 0 || e.probeSalt !== void 0) {
    if (!e.probeOutput || !e.probeSalt)
      throw new ft("prf-probe-incomplete");
    if (e.probeSalt.byteLength !== hc || Te(e.prfSalt, e.probeSalt))
      throw new ft("prf-probe-salt-invalid");
    if (Up(e.probeOutput, e.probeSalt, e.credentialId, e.rpId), Te(e.prfOutput, e.probeOutput))
      throw new ft("prf-output-salt-insensitive");
  }
}
class an extends Error {
  constructor(t) {
    let n;
    t instanceof Error ? n = t.message : typeof t == "string" ? n = t : n = "", super(n), this.name = this.constructor.name;
  }
}
class pn extends an {
}
class ec extends an {
}
class ga extends an {
}
class vk extends an {
}
class xk extends an {
}
class kk extends an {
}
class Sk extends an {
}
class _k extends an {
}
class Ak extends an {
}
class Ek extends an {
}
class Ru extends an {
}
const Ik = {}, Nw = Tk(globalThis, Ik);
function Tk(e, t) {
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
async function Pk() {
  if (Nw !== void 0 && globalThis.crypto !== void 0)
    return globalThis.crypto.subtle;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ox);
    return e.subtle;
  } catch (e) {
    throw new Ru(e);
  }
}
class $u {
  constructor() {
    Object.defineProperty(this, "_api", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    });
  }
  async _setup() {
    this._api === void 0 && (this._api = await Pk());
  }
}
const yr = {
  Base: 0,
  Psk: 1,
  Auth: 2,
  AuthPsk: 3
}, Lp = {
  DhkemX25519HkdfSha256: 32
}, Dw = {
  HkdfSha256: 1
}, Hu = {
  Aes128Gcm: 1,
  Aes256Gcm: 2,
  ExportOnly: 65535
}, yc = 8192, Ok = 268435456, Np = 32, ht = /* @__PURE__ */ new Uint8Array(0), hn = 0n, Fi = 1n, ma = 2n, Bk = /* @__PURE__ */ new Uint8Array([
  75,
  69,
  77,
  0,
  0
]), Dp = /* @__PURE__ */ new Uint8Array([
  72,
  80,
  75,
  69,
  45,
  118,
  49
]);
function tc(e) {
  return new Uint8Array(Se(e));
}
function Se(e) {
  return e instanceof ArrayBuffer ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice().buffer : new Uint8Array(e).slice().buffer;
}
class Ck extends $u {
  constructor() {
    super(), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Dw.HkdfSha256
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
    return r.set(Dp, 0), r.set(this._suiteId, 7), r.set(t, 7 + this._suiteId.byteLength), r.set(n, 7 + this._suiteId.byteLength + t.byteLength), r;
  }
  buildLabeledInfo(t, n, r) {
    this._checkInit();
    const i = new Uint8Array(9 + this._suiteId.byteLength + t.byteLength + n.byteLength);
    return i.set(new Uint8Array([0, r]), 0), i.set(Dp, 2), i.set(this._suiteId, 9), i.set(t, 9 + this._suiteId.byteLength), i.set(n, 9 + this._suiteId.byteLength + t.byteLength), i;
  }
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Se(t);
    if (r.byteLength !== this.hashSize)
      throw new pn("The salt length must be the same as the hashSize");
    const i = Se(n), o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
  async expand(t, n, r) {
    await this._setup();
    const i = Se(t), o = await this._api.importKey("raw", i, this.algHash, !1, [
      "sign"
    ]), s = new ArrayBuffer(r), a = new Uint8Array(s);
    let c = ht;
    const d = tc(n), u = new Uint8Array(1);
    if (r > 255 * this.hashSize)
      throw new Error("Entropy limit reached");
    const l = new Uint8Array(this.hashSize + d.length + 1);
    for (let f = 1, p = 0; p < a.length; f++)
      u[0] = f, l.set(c, 0), l.set(d, c.length), l.set(u, c.length + d.length), c = new Uint8Array(await this._api.sign("HMAC", o, l.slice(0, c.length + d.length + 1))), a.length - p >= c.length ? (a.set(c, p), p += c.length) : (a.set(c.slice(0, a.length - p), p), p += a.length - p);
    return s;
  }
  async extractAndExpand(t, n, r, i) {
    await this._setup();
    const o = Se(n), s = await this._api.importKey("raw", o, "HKDF", !1, ["deriveBits"]);
    return await this._api.deriveBits({
      name: "HKDF",
      hash: this.algHash.hash,
      salt: Se(t),
      info: Se(r)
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
class zw extends Ck {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Dw.HkdfSha256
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
const Jo = (e) => typeof e == "object" && e !== null && typeof e.privateKey == "object" && typeof e.publicKey == "object";
function ys(e, t) {
  if (t <= 0)
    throw new Error("i2Osp: too small size");
  if (e >= 256 ** t)
    throw new Error("i2Osp: too large integer");
  const n = new Uint8Array(t);
  for (let r = 0; r < t && e; r++)
    n[t - (r + 1)] = e % 256, e = Math.floor(e / 256);
  return n;
}
function ba(e, t) {
  const n = new Uint8Array(e.length + t.length);
  return n.set(e, 0), n.set(t, e.length), n;
}
function zp(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = atob(t), r = new Uint8Array(n.length);
  for (let i = 0; i < n.length; i++)
    r[i] = n.charCodeAt(i);
  return r;
}
async function Rk() {
  if (typeof Nw < "u" && globalThis.crypto !== void 0)
    return globalThis.crypto;
  try {
    const { webcrypto: e } = await Promise.resolve().then(() => Ox);
    return e;
  } catch {
    throw new Error("failed to load Crypto");
  }
}
function $k(e, t) {
  if (e.byteLength !== t.byteLength)
    throw new Error("xor: different length inputs");
  const n = new Uint8Array(e.byteLength);
  for (let r = 0; r < e.byteLength; r++)
    n[r] = e[r] ^ t[r];
  return n;
}
const Hk = /* @__PURE__ */ new Uint8Array([
  101,
  97,
  101,
  95,
  112,
  114,
  107
]), Uk = /* @__PURE__ */ new Uint8Array([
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
function Lk(e, t, n) {
  const r = new Uint8Array(e.length + t.length + n.length);
  return r.set(e, 0), r.set(t, e.length), r.set(n, e.length + t.length), r;
}
class Nk {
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
    const i = new Uint8Array(Bk);
    i.set(ys(this.id, 2), 3), this._kdf.init(i);
  }
  async serializePublicKey(t) {
    return await this._prim.serializePublicKey(t);
  }
  async deserializePublicKey(t) {
    return await this._prim.deserializePublicKey(Se(t));
  }
  async serializePrivateKey(t) {
    return await this._prim.serializePrivateKey(t);
  }
  async deserializePrivateKey(t) {
    return await this._prim.deserializePrivateKey(Se(t));
  }
  async importKey(t, n, r = !0) {
    return await this._prim.importKey(t, n, r);
  }
  async generateKeyPair() {
    return await this._prim.generateKeyPair();
  }
  async deriveKeyPair(t) {
    const n = Se(t);
    if (n.byteLength > yc)
      throw new pn("Too long ikm");
    return await this._prim.deriveKeyPair(n);
  }
  async encap(t) {
    let n;
    t.ekm === void 0 ? n = await this.generateKeyPair() : Jo(t.ekm) ? n = t.ekm : n = await this.deriveKeyPair(t.ekm);
    const r = await this._prim.serializePublicKey(n.publicKey), i = await this._prim.serializePublicKey(t.recipientPublicKey);
    try {
      let o;
      if (t.senderKey === void 0)
        o = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey));
      else {
        const c = Jo(t.senderKey) ? t.senderKey.privateKey : t.senderKey, d = new Uint8Array(await this._prim.dh(n.privateKey, t.recipientPublicKey)), u = new Uint8Array(await this._prim.dh(c, t.recipientPublicKey));
        o = ba(d, u);
      }
      let s;
      if (t.senderKey === void 0)
        s = ba(new Uint8Array(r), new Uint8Array(i));
      else {
        const c = Jo(t.senderKey) ? t.senderKey.publicKey : await this._prim.derivePublicKey(t.senderKey), d = await this._prim.serializePublicKey(c);
        s = Lk(new Uint8Array(r), new Uint8Array(i), new Uint8Array(d));
      }
      const a = await this._generateSharedSecret(o, s);
      return {
        enc: r,
        sharedSecret: a
      };
    } catch (o) {
      throw new vk(o);
    }
  }
  async decap(t) {
    const n = Se(t.enc), r = await this._prim.deserializePublicKey(n), i = Jo(t.recipientKey) ? t.recipientKey.privateKey : t.recipientKey, o = Jo(t.recipientKey) ? t.recipientKey.publicKey : await this._prim.derivePublicKey(t.recipientKey), s = await this._prim.serializePublicKey(o);
    try {
      let a;
      if (t.senderPublicKey === void 0)
        a = new Uint8Array(await this._prim.dh(i, r));
      else {
        const d = new Uint8Array(await this._prim.dh(i, r)), u = new Uint8Array(await this._prim.dh(i, t.senderPublicKey));
        a = ba(d, u);
      }
      let c;
      if (t.senderPublicKey === void 0)
        c = ba(new Uint8Array(n), new Uint8Array(s));
      else {
        const d = await this._prim.serializePublicKey(t.senderPublicKey);
        c = new Uint8Array(n.byteLength + s.byteLength + d.byteLength), c.set(new Uint8Array(n), 0), c.set(new Uint8Array(s), n.byteLength), c.set(new Uint8Array(d), n.byteLength + s.byteLength);
      }
      return await this._generateSharedSecret(a, c);
    } catch (a) {
      throw new xk(a);
    }
  }
  async _generateSharedSecret(t, n) {
    const r = this._kdf.buildLabeledIkm(Hk, t), i = this._kdf.buildLabeledInfo(Uk, n, this.secretSize);
    return await this._kdf.extractAndExpand(ht, r, i, this.secretSize);
  }
}
const va = ["deriveBits"], Dk = /* @__PURE__ */ new Uint8Array([
  100,
  107,
  112,
  95,
  112,
  114,
  107
]), zk = /* @__PURE__ */ new Uint8Array([115, 107]);
class ji {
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
class Mk {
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
      return Promise.reject(new ec(n));
    }
  }
  async deserializePublicKey(t) {
    try {
      return await this._importRawKey(Se(t), !0);
    } catch (n) {
      throw new ga(n);
    }
  }
  serializePrivateKey(t) {
    try {
      return Promise.resolve(t.key.buffer);
    } catch (n) {
      return Promise.reject(new ec(n));
    }
  }
  async deserializePrivateKey(t) {
    try {
      return await this._importRawKey(Se(t), !1);
    } catch (n) {
      throw new ga(n);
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
      throw new ga(i);
    }
  }
  async generateKeyPair() {
    try {
      const t = await this._curve.utils.randomSecretKey(), n = new ji(this._algName, t, "private", va);
      return { publicKey: await this.derivePublicKey(n), privateKey: n };
    } catch (t) {
      throw new Ru(t);
    }
  }
  async deriveKeyPair(t) {
    try {
      const n = Se(t), r = await this._hkdf.labeledExtract(ht.buffer, Dk, new Uint8Array(n)), i = await this._hkdf.labeledExpand(r, zk, ht, this._nSk), o = new ji(this._algName, new Uint8Array(i), "private", va);
      return {
        privateKey: o,
        publicKey: await this.derivePublicKey(o)
      };
    } catch (n) {
      throw new Ek(n);
    }
  }
  derivePublicKey(t) {
    try {
      const n = this._curve.getPublicKey(t.key);
      return Promise.resolve(new ji(this._algName, n, "public"));
    } catch (n) {
      return Promise.reject(new ga(n));
    }
  }
  dh(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t.key, n.key).buffer);
    } catch (r) {
      return Promise.reject(new ec(r));
    }
  }
  _importRawKey(t, n) {
    return new Promise((r, i) => {
      n && t.byteLength !== this._nPk && i(new Error("Invalid length of the key")), !n && t.byteLength !== this._nSk && i(new Error("Invalid length of the key")), r(new ji(this._algName, new Uint8Array(t), n ? "public" : "private", n ? [] : va));
    });
  }
  _importJWK(t, n) {
    return new Promise((r, i) => {
      t.kty !== "OKP" && i(new Error(`Invalid kty: ${t.kty}`)), t.crv !== this._algName && i(new Error(`Invalid crv: ${t.crv}`)), n ? (typeof t.d < "u" && i(new Error("Invalid key: `d` should not be set")), typeof t.x != "string" && i(new Error("Invalid key: `x` not found")), r(new ji(this._algName, zp(t.x), "public"))) : (typeof t.d != "string" && i(new Error("Invalid key: `d` not found")), r(new ji(this._algName, zp(t.d), "private", va)));
    });
  }
}
const Kk = ["encrypt", "decrypt"];
function Fk(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Es(e, t = "") {
  if (!Number.isSafeInteger(e) || e < 0) {
    const n = t && `"${t}" `;
    throw new Error(`${n}expected integer >0, got ${e}`);
  }
}
function Wn(e, t, n = "") {
  const r = Fk(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function wc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function jk(e, t) {
  Wn(e, void 0, "digestInto() output");
  const n = t.outputLen;
  if (e.length < n)
    throw new Error('"digestInto() output" expected to be of length >=' + n);
}
function Vk(e) {
  if (typeof e == "bigint") {
    if (!nc(e))
      throw new Error("positive bigint expected, got " + e);
  } else
    Es(e);
  return e;
}
function gc(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
const qk = /* @__PURE__ */ new Uint32Array([287454020]), Wk = /* @__PURE__ */ new Uint8Array(qk.buffer);
Wk[0];
function Ld(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function dn(e, t) {
  return e << 32 - t | e >>> t;
}
const Mw = /* @ts-ignore: to use toHex */ typeof Uint8Array.from([]).toHex == "function" && // @ts-ignore: to use fromHex
typeof Uint8Array.fromHex == "function", Gk = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0")), Zk = [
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
function Yk(e) {
  if (Wn(e), Mw)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += Gk[e[n]];
  return t;
}
const Cn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Ol(e) {
  if (e >= Cn._0 && e <= Cn._9)
    return e - Cn._0;
  if (e >= Cn.A && e <= Cn.F)
    return e - (Cn.A - 10);
  if (e >= Cn.a && e <= Cn.f)
    return e - (Cn.a - 10);
}
function Xk(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Mw)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = Ol(e.charCodeAt(o)), a = Ol(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function Jk(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  let t = hn;
  for (let n = 0; n < e.length; n++) {
    const r = Ol(e.charCodeAt(n));
    if (r === void 0)
      throw new Error('hex string expected, got non-hex character "' + e[n] + '" at index ' + n);
    t = t << 4n | Zk[r];
  }
  return t;
}
function Qk(e) {
  Es(e, "numberToBigint");
  let t = e, n = hn, r = 1n;
  for (; t > 0; )
    t % 2 === 1 && (n += r), t = Math.floor(t / 2), r <<= 1n;
  return n;
}
function Mp(e) {
  return Jk(Yk(Bl(Wn(e)).reverse()));
}
function e1(e, t) {
  Es(t), e = Vk(e);
  const n = Xk(e.toString(16).padStart(t * 2, "0"));
  if (n.length !== t)
    throw new Error("number too large");
  return n;
}
function t1(e, t) {
  return e1(e, t).reverse();
}
function Bl(e) {
  return Uint8Array.from(e);
}
function nc(e) {
  return typeof e == "bigint" && hn <= e;
}
function n1(e, t, n) {
  return nc(e) && nc(t) && nc(n) && t <= e && e < n;
}
function Kp(e, t, n, r) {
  if (!n1(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function r1(e, t = {}, n = {}) {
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
async function i1(e = 32) {
  const t = await Rk(), n = new Uint8Array(e);
  return t.getRandomValues(n), n;
}
function o1(e) {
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
function s1(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash must wrapped by utils.createHasher");
  Es(e.outputLen), Es(e.blockLen);
}
function a1(e, t = {}) {
  const n = (o, s) => e(s).update(o).digest(), r = e(void 0), i = Object.assign(n, {
    outputLen: r.outputLen,
    blockLen: r.blockLen,
    create: (o) => e(o),
    ...t
  });
  return Object.freeze(i);
}
class Kw {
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
    }), s1(t), Wn(n, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const r = this.blockLen, i = new Uint8Array(r);
    i.set(n.length > r ? t.create().update(n).digest() : n);
    for (let o = 0; o < i.length; o++)
      i[o] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let o = 0; o < i.length; o++)
      i[o] ^= 106;
    this.oHash.update(i), gc(i);
  }
  update(t) {
    return wc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    wc(this), Wn(t, this.outputLen, "output"), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const Fw = (e, t, n) => new Kw(e, t).update(n).digest();
Fw.create = (e, t) => new Kw(e, t);
function c1(e, t, n) {
  return e & t ^ ~e & n;
}
function d1(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let l1 = class {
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
    wc(this), Wn(t);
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
    wc(this), jk(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, gc(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let l = s; l < i; l++)
      n[l] = 0;
    r.setBigUint64(i - 8, Qk(this.length * 8), o), this.process(r, 0);
    const a = Ld(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    const d = c / 4, u = this.get();
    if (d > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let l = 0; l < d; l++)
      a.setUint32(4 * l, u[l], o);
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
]), u1 = /* @__PURE__ */ Uint32Array.from([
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
class f1 extends l1 {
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
    for (let l = 0; l < 16; l++, n += 4)
      gr[l] = t.getUint32(n, !1);
    for (let l = 16; l < 64; l++) {
      const f = gr[l - 15], p = gr[l - 2], h = dn(f, 7) ^ dn(f, 18) ^ f >>> 3, g = dn(p, 17) ^ dn(p, 19) ^ p >>> 10;
      gr[l] = g + gr[l - 7] + h + gr[l - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: u } = this;
    for (let l = 0; l < 64; l++) {
      const f = dn(a, 6) ^ dn(a, 11) ^ dn(a, 25), p = u + f + c1(a, c, d) + u1[l] + gr[l] | 0, g = (dn(r, 2) ^ dn(r, 13) ^ dn(r, 22)) + d1(r, i, o) | 0;
      u = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, d, u);
  }
  roundClean() {
    gc(gr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), gc(this.buffer);
  }
}
class p1 extends f1 {
  constructor() {
    super(32), Object.defineProperty(this, "A", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[0] | 0
    }), Object.defineProperty(this, "B", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[1] | 0
    }), Object.defineProperty(this, "C", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[2] | 0
    }), Object.defineProperty(this, "D", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[3] | 0
    }), Object.defineProperty(this, "E", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[4] | 0
    }), Object.defineProperty(this, "F", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[5] | 0
    }), Object.defineProperty(this, "G", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[6] | 0
    }), Object.defineProperty(this, "H", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: wr[7] | 0
    });
  }
}
const h1 = /* @__PURE__ */ a1(
  () => new p1(),
  /* @__PURE__ */ o1(1)
);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function jw(e, t) {
  const n = e % t;
  return n >= hn ? n : t + n;
}
function Vt(e, t, n) {
  let r = e;
  for (; t-- > hn; )
    r *= r, r %= n;
  return r;
}
function y1(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function w1(e) {
  return r1(e, {
    adjustScalarBytes: "function",
    powPminus2: "function"
  }), Object.freeze({ ...e });
}
function g1(e) {
  const t = w1(e), { P: n, type: r, adjustScalarBytes: i, powPminus2: o, randomBytes: s } = t, a = r === "x25519";
  if (!a && r !== "x448")
    throw new Error("invalid type");
  const c = s || i1, d = a ? 255n : 448n, u = a ? 32 : 56, l = a ? 9n : 5n, f = a ? 121665n : 39081n, p = a ? ma ** 254n : ma ** 447n, h = a ? 8n * ma ** 251n - Fi : 4n * ma ** 445n - Fi, g = p + h + Fi, y = (S) => jw(S, n), m = b(l);
  function b(S) {
    return t1(y(S), u);
  }
  function x(S) {
    const v = Bl(Wn(S, u, "uCoordinate"));
    return a && (v[31] &= 127), y(Mp(v));
  }
  function k(S) {
    return Mp(i(Bl(Wn(S, u, "scalar"))));
  }
  function _(S, v) {
    const A = D(x(v), k(S));
    if (A === hn)
      throw new Error("invalid private or public key received");
    return b(A);
  }
  function $(S) {
    return _(S, m);
  }
  const H = $, L = _;
  function C(S, v, A) {
    const O = y(S * (v - A));
    return v = y(v - O), A = y(A + O), { x_2: v, x_3: A };
  }
  function D(S, v) {
    Kp("u", S, hn, n), Kp("scalar", v, p, g);
    const A = v, O = S;
    let E = Fi, P = hn, B = S, R = Fi, U = hn;
    for (let N = d - 1n; N >= hn; N--) {
      const M = A >> N & Fi;
      U ^= M, { x_2: E, x_3: B } = C(U, E, B), { x_2: P, x_3: R } = C(U, P, R), U = M;
      const j = E + P, W = y(j * j), K = E - P, G = y(K * K), Z = W - G, ce = B + R, se = B - R, Ue = y(se * j), bt = y(ce * K), cr = Ue + bt, zi = Ue - bt;
      B = y(cr * cr), R = y(O * y(zi * zi)), E = y(W * G), P = y(Z * (W + y(f * Z)));
    }
    ({ x_2: E, x_3: B } = C(U, E, B)), { x_2: P, x_3: R } = C(U, P, R);
    const z = o(P);
    return y(E * z);
  }
  const F = {
    secretKey: u,
    publicKey: u,
    seed: u
  }, T = async (S) => (S === void 0 && (S = await c(u)), Wn(S, F.seed, "seed"), S), I = { randomSecretKey: T };
  return Object.freeze({
    keygen: y1(T, H),
    getSharedSecret: L,
    getPublicKey: H,
    scalarMult: _,
    scalarMultBase: $,
    utils: I,
    GuBytes: m.slice(),
    lengths: F
  });
}
class m1 extends $u {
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
    }), this._rawKey = Se(t);
  }
  async seal(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Se(t),
      additionalData: Se(r)
    };
    return await this._api.encrypt(i, this._key, Se(n));
  }
  async open(t, n, r) {
    await this._setupKey();
    const i = {
      name: "AES-GCM",
      iv: Se(t),
      additionalData: Se(r)
    };
    return await this._api.decrypt(i, this._key, Se(n));
  }
  async _setupKey() {
    if (this._key !== void 0)
      return;
    await this._setup();
    const t = await this._importKey(this._rawKey);
    new Uint8Array(this._rawKey).fill(0), this._key = t;
  }
  async _importKey(t) {
    return await this._api.importKey("raw", t, { name: "AES-GCM" }, !0, Kk);
  }
}
class b1 {
  constructor() {
    Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Hu.Aes128Gcm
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
    return new m1(t);
  }
}
class v1 extends b1 {
  constructor() {
    super(...arguments), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Hu.Aes256Gcm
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
function Fp() {
  return new Promise((e, t) => {
    t(new Ru("Not supported"));
  });
}
const x1 = new Uint8Array([115, 101, 99]);
class Uu {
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
    return await Fp();
  }
  async open(t, n) {
    return await Fp();
  }
  async export(t, n) {
    const r = Se(t);
    if (r.byteLength > yc)
      throw new pn("Too long exporter context");
    try {
      return await this._kdf.labeledExpand(this.exporterSecret, x1, new Uint8Array(r), n);
    } catch (i) {
      throw new kk(i);
    }
  }
}
class k1 extends Uu {
}
class S1 extends Uu {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), this.enc = i;
  }
}
class Vw extends Uu {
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
    const n = ys(t.seq, t.baseNonce.byteLength);
    return $k(t.baseNonce, n).buffer;
  }
  incrementSeq(t) {
    if (t.seq > Number.MAX_SAFE_INTEGER)
      throw new Ak("Message limit reached");
    t.seq += 1;
  }
}
var _1 = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, A1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, rc;
class qw {
  constructor() {
    rc.set(this, Promise.resolve());
  }
  async lock() {
    let t;
    const n = new Promise((i) => {
      t = i;
    }), r = _1(this, rc, "f");
    return A1(this, rc, n, "f"), await r, t;
  }
}
rc = /* @__PURE__ */ new WeakMap();
var jp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, E1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, as;
class I1 extends Vw {
  constructor() {
    super(...arguments), as.set(this, void 0);
  }
  async open(t, n = ht.buffer) {
    E1(this, as, jp(this, as, "f") ?? new qw(), "f");
    const r = await jp(this, as, "f").lock();
    let i;
    try {
      i = await this._ctx.key.open(this.computeNonce(this._ctx), Se(t), Se(n));
    } catch (o) {
      throw new _k(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
as = /* @__PURE__ */ new WeakMap();
var Vp = function(e, t, n, r) {
  if (n === "a" && !r) throw new TypeError("Private accessor was defined without a getter");
  if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}, T1 = function(e, t, n, r, i) {
  if (r === "m") throw new TypeError("Private method is not writable");
  if (r === "a" && !i) throw new TypeError("Private accessor was defined without a setter");
  if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}, cs;
class P1 extends Vw {
  constructor(t, n, r, i) {
    super(t, n, r), Object.defineProperty(this, "enc", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: void 0
    }), cs.set(this, void 0), this.enc = i;
  }
  async seal(t, n = ht.buffer) {
    T1(this, cs, Vp(this, cs, "f") ?? new qw(), "f");
    const r = await Vp(this, cs, "f").lock();
    let i;
    try {
      i = await this._ctx.key.seal(this.computeNonce(this._ctx), Se(t), Se(n));
    } catch (o) {
      throw new Sk(o);
    } finally {
      r();
    }
    return this.incrementSeq(this._ctx), i;
  }
}
cs = /* @__PURE__ */ new WeakMap();
const O1 = new Uint8Array([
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
]), B1 = new Uint8Array([101, 120, 112]), C1 = new Uint8Array([
  105,
  110,
  102,
  111,
  95,
  104,
  97,
  115,
  104
]), R1 = new Uint8Array([107, 101, 121]), $1 = new Uint8Array([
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
]), H1 = new Uint8Array([115, 101, 99, 114, 101, 116]), U1 = new Uint8Array([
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
class L1 extends $u {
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
      throw new pn("KemId cannot be used");
    if (this._kem = t.kem, typeof t.kdf == "number")
      throw new pn("KdfId cannot be used");
    if (this._kdf = t.kdf, typeof t.aead == "number")
      throw new pn("AeadId cannot be used");
    this._aead = t.aead, this._suiteId = new Uint8Array(U1), this._suiteId.set(ys(this._kem.id, 2), 4), this._suiteId.set(ys(this._kdf.id, 2), 6), this._suiteId.set(ys(this._aead.id, 2), 8), this._kdf.init(this._suiteId);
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
    return t.psk !== void 0 ? r = t.senderKey !== void 0 ? yr.AuthPsk : yr.Psk : r = t.senderKey !== void 0 ? yr.Auth : yr.Base, await this._keyScheduleS(r, n.sharedSecret, n.enc, t);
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
    return t.psk !== void 0 ? r = t.senderPublicKey !== void 0 ? yr.AuthPsk : yr.Psk : r = t.senderPublicKey !== void 0 ? yr.Auth : yr.Base, await this._keyScheduleR(r, n, t);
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
    const i = r.psk === void 0 ? ht : tc(r.psk.id), o = await this._kdf.labeledExtract(ht, $1, i), s = r.info === void 0 ? ht : tc(r.info), a = await this._kdf.labeledExtract(ht, C1, s), c = new Uint8Array(1 + o.byteLength + a.byteLength);
    c.set(new Uint8Array([t]), 0), c.set(new Uint8Array(o), 1), c.set(new Uint8Array(a), 1 + o.byteLength);
    const d = r.psk === void 0 ? ht : tc(r.psk.key), u = this._kdf.buildLabeledIkm(H1, d), l = this._kdf.buildLabeledInfo(B1, c, this._kdf.hashSize), f = await this._kdf.extractAndExpand(n, u, l, this._kdf.hashSize);
    if (this._aead.id === Hu.ExportOnly)
      return { aead: this._aead, exporterSecret: f };
    const p = this._kdf.buildLabeledInfo(R1, c, this._aead.keySize), h = await this._kdf.extractAndExpand(n, u, p, this._aead.keySize), g = this._kdf.buildLabeledInfo(O1, c, this._aead.nonceSize), y = await this._kdf.extractAndExpand(n, u, g, this._aead.nonceSize);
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
    return o.key === void 0 ? new S1(this._api, this._kdf, o.exporterSecret, r) : new P1(this._api, this._kdf, o, r);
  }
  async _keyScheduleR(t, n, r) {
    const i = await this._keySchedule(t, n, r);
    return i.key === void 0 ? new k1(this._api, this._kdf, i.exporterSecret) : new I1(this._api, this._kdf, i);
  }
  _validateInputLength(t) {
    if (t.info !== void 0 && t.info.byteLength > Ok)
      throw new pn("Too long info");
    if (t.psk !== void 0) {
      if (t.psk.key.byteLength < Np)
        throw new pn(`PSK must have at least ${Np} bytes`);
      if (t.psk.key.byteLength > yc)
        throw new pn("Too long psk.key");
      if (t.psk.id.byteLength > yc)
        throw new pn("Too long psk.id");
    }
  }
}
class N1 extends L1 {
}
let D1 = class extends zw {
};
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const z1 = 1n, qp = 2n, M1 = 3n, K1 = 5n, Ww = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn;
function F1(e) {
  const t = 10n, n = 20n, r = 40n, i = 80n, o = Ww, a = e * e % o * e % o, c = Vt(a, qp, o) * a % o, d = Vt(c, z1, o) * e % o, u = Vt(d, K1, o) * d % o, l = Vt(u, t, o) * u % o, f = Vt(l, n, o) * l % o, p = Vt(f, r, o) * f % o, h = Vt(p, i, o) * p % o, g = Vt(h, i, o) * p % o, y = Vt(g, t, o) * u % o;
  return { pow_p_5_8: Vt(y, qp, o) * e % o, b2: a };
}
function j1(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const V1 = /* @__PURE__ */ (() => {
  const e = Ww;
  return g1({
    P: e,
    type: "x25519",
    powPminus2: (t) => {
      const { pow_p_5_8: n, b2: r } = F1(t);
      return jw(Vt(n, M1, e) * r, e);
    },
    adjustScalarBytes: j1
  });
})();
class q1 extends zw {
  async extract(t, n) {
    await this._setup();
    const r = t.byteLength === 0 ? new ArrayBuffer(this.hashSize) : Se(t), i = Se(n);
    if (r.byteLength !== this.hashSize)
      return Fw(h1, new Uint8Array(r), new Uint8Array(i)).buffer;
    const o = await this._api.importKey("raw", r, this.algHash, !1, [
      "sign"
    ]);
    return await this._api.sign("HMAC", o, i);
  }
}
class W1 extends Mk {
  constructor(t) {
    super("X25519", 32, V1, t);
  }
  derive(t, n) {
    try {
      return Promise.resolve(this._curve.getSharedSecret(t, n));
    } catch (r) {
      return Promise.reject(new ec(r));
    }
  }
}
class G1 extends Nk {
  constructor() {
    const t = new q1();
    super(Lp.DhkemX25519HkdfSha256, new W1(t), t), Object.defineProperty(this, "id", {
      enumerable: !0,
      configurable: !0,
      writable: !0,
      value: Lp.DhkemX25519HkdfSha256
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
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const lt = /* @__PURE__ */ BigInt(0), ze = /* @__PURE__ */ BigInt(1), ai = /* @__PURE__ */ BigInt(2), Gw = /* @__PURE__ */ BigInt(3), Zw = /* @__PURE__ */ BigInt(4), Yw = /* @__PURE__ */ BigInt(5), Z1 = /* @__PURE__ */ BigInt(7), Xw = /* @__PURE__ */ BigInt(8), Y1 = /* @__PURE__ */ BigInt(9), Jw = /* @__PURE__ */ BigInt(16);
function Fe(e, t) {
  if (t <= lt)
    throw new Error("mod: expected positive modulus, got " + t);
  const n = e % t;
  return n >= lt ? n : t + n;
}
function Re(e, t, n) {
  if (t < lt)
    throw new Error("pow2: expected non-negative exponent, got " + t);
  let r = e;
  for (; t-- > lt; )
    r *= r, r %= n;
  return r;
}
function Wp(e, t) {
  if (e === lt)
    throw new Error("invert: expected non-zero number");
  if (t <= lt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = Fe(e, t), r = t, i = lt, o = ze;
  for (; n !== lt; ) {
    const a = r / n, c = r - n * a, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== ze)
    throw new Error("invert: does not exist");
  return Fe(i, t);
}
function Lu(e, t, n) {
  const r = e;
  if (!r.eql(r.sqr(t), n))
    throw new Error("Cannot find square root");
}
function Qw(e, t) {
  const n = e, r = (n.ORDER + ze) / Zw, i = n.pow(t, r);
  return Lu(n, i, t), i;
}
function X1(e, t) {
  const n = e, r = (n.ORDER - Yw) / Xw, i = n.mul(t, ai), o = n.pow(i, r), s = n.mul(t, o), a = n.mul(n.mul(s, ai), o), c = n.mul(s, n.sub(a, n.ONE));
  return Lu(n, c, t), c;
}
function J1(e) {
  const t = sd(e), n = eg(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + Z1) / Jw;
  return ((a, c) => {
    const d = a;
    let u = d.pow(c, s), l = d.mul(u, r);
    const f = d.mul(u, i), p = d.mul(u, o), h = d.eql(d.sqr(l), c), g = d.eql(d.sqr(f), c);
    u = d.cmov(u, l, h), l = d.cmov(p, f, g);
    const y = d.eql(d.sqr(l), c), m = d.cmov(u, l, y);
    return Lu(d, m, c), m;
  });
}
function eg(e) {
  if (e < Gw)
    throw new Error("sqrt is not defined for small field");
  let t = e - ze, n = 0;
  for (; t % ai === lt; )
    t /= ai, n++;
  let r = ai;
  const i = sd(e);
  for (; Gp(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return Qw;
  let o = i.pow(r, t);
  const s = (t + ze) / ai;
  return function(c, d) {
    const u = c;
    if (u.is0(d))
      return d;
    if (Gp(u, d) !== 1)
      throw new Error("Cannot find square root");
    let l = n, f = u.mul(u.ONE, o), p = u.pow(d, t), h = u.pow(d, s);
    for (; !u.eql(p, u.ONE); ) {
      if (u.is0(p))
        return u.ZERO;
      let g = 1, y = u.sqr(p);
      for (; !u.eql(y, u.ONE); )
        if (g++, y = u.sqr(y), g === l)
          throw new Error("Cannot find square root");
      const m = ze << BigInt(l - g - 1), b = u.pow(f, m);
      l = g, f = u.sqr(b), p = u.mul(p, f), h = u.mul(h, b);
    }
    return h;
  };
}
function Q1(e) {
  return e % Zw === Gw ? Qw : e % Xw === Yw ? X1 : e % Jw === Y1 ? J1(e) : eg(e);
}
const ei = (e, t) => (Fe(e, t) & ze) === ze, e2 = [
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
function t2(e) {
  const t = {
    ORDER: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = e2.reduce((r, i) => (r[i] = "function", r), t);
  if (Mo(e, n), fc(e.BYTES, "BYTES"), fc(e.BITS, "BITS"), e.BYTES < 1 || e.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (e.ORDER <= ze)
    throw new Error("invalid field: expected ORDER > 1, got " + e.ORDER);
  return e;
}
function n2(e, t, n) {
  const r = e;
  if (n < lt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === lt)
    return r.ONE;
  if (n === ze)
    return t;
  let i = r.ONE, o = t;
  for (; n > lt; )
    n & ze && (i = r.mul(i, o)), o = r.sqr(o), n >>= ze;
  return i;
}
function tg(e, t, n = !1) {
  const r = e, i = new Array(t.length).fill(n ? r.ZERO : void 0), o = t.reduce((a, c, d) => r.is0(c) ? a : (i[d] = a, r.mul(a, c)), r.ONE), s = r.inv(o);
  return t.reduceRight((a, c, d) => r.is0(c) ? a : (i[d] = r.mul(a, i[d]), r.mul(a, c)), s), i;
}
function Gp(e, t) {
  const n = e, r = (n.ORDER - ze) / ai, i = n.pow(t, r), o = n.eql(i, n.ONE), s = n.eql(i, n.ZERO), a = n.eql(i, n.neg(n.ONE));
  if (!o && !s && !a)
    throw new Error("invalid Legendre symbol result");
  return o ? 1 : s ? 0 : -1;
}
function r2(e, t) {
  if (t !== void 0 && Ow(t), e <= lt)
    throw new Error("invalid n length: expected positive n, got " + e);
  if (t !== void 0 && t < 1)
    throw new Error("invalid n length: expected positive bit length, got " + t);
  const n = Tu(e);
  if (t !== void 0 && t < n)
    throw new Error(`invalid n length: expected bit length (${n}) >= n.length (${t})`);
  const r = t !== void 0 ? t : n, i = Math.ceil(r / 8);
  return { nBitLength: r, nByteLength: i };
}
const Zp = /* @__PURE__ */ new WeakMap();
class ng {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = lt;
  ONE = ze;
  _lengths;
  _mod;
  constructor(t, n = {}) {
    if (t <= ze)
      throw new Error("invalid field: expected ORDER > 1, got " + t);
    let r;
    this.isLE = !1, n != null && typeof n == "object" && (typeof n.BITS == "number" && (r = n.BITS), typeof n.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: n.sqrt, enumerable: !0 }), typeof n.isLE == "boolean" && (this.isLE = n.isLE), n.allowedLengths && (this._lengths = Object.freeze(n.allowedLengths.slice())), typeof n.modFromBytes == "boolean" && (this._mod = n.modFromBytes));
    const { nBitLength: i, nByteLength: o } = r2(t, r);
    if (o > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = t, this.BITS = i, this.BYTES = o, Object.freeze(this);
  }
  create(t) {
    return Fe(t, this.ORDER);
  }
  isValid(t) {
    if (typeof t != "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof t);
    return lt <= t && t < this.ORDER;
  }
  is0(t) {
    return t === lt;
  }
  // is valid and invertible
  isValidNot0(t) {
    return !this.is0(t) && this.isValid(t);
  }
  isOdd(t) {
    return (t & ze) === ze;
  }
  neg(t) {
    return Fe(-t, this.ORDER);
  }
  eql(t, n) {
    return t === n;
  }
  sqr(t) {
    return Fe(t * t, this.ORDER);
  }
  add(t, n) {
    return Fe(t + n, this.ORDER);
  }
  sub(t, n) {
    return Fe(t - n, this.ORDER);
  }
  mul(t, n) {
    return Fe(t * n, this.ORDER);
  }
  pow(t, n) {
    return n2(this, t, n);
  }
  div(t, n) {
    return Fe(t * Wp(n, this.ORDER), this.ORDER);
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
    return Wp(t, this.ORDER);
  }
  sqrt(t) {
    let n = Zp.get(this);
    return n || Zp.set(this, n = Q1(this.ORDER)), n(this, t);
  }
  toBytes(t) {
    return this.isLE ? Cw(t, this.BYTES) : Iu(t, this.BYTES);
  }
  fromBytes(t, n = !1) {
    pe(t);
    const { _lengths: r, BYTES: i, isLE: o, ORDER: s, _mod: a } = this;
    if (r) {
      if (t.length < 1 || !r.includes(t.length) || t.length > i)
        throw new Error("Field.fromBytes: expected " + r + " bytes, got " + t.length);
      const d = new Uint8Array(i);
      d.set(t, o ? 0 : d.length - t.length), t = d;
    }
    if (t.length !== i)
      throw new Error("Field.fromBytes: expected " + i + " bytes, got " + t.length);
    let c = o ? ko(t) : Ys(t);
    if (a && (c = Fe(c, s)), !n && !this.isValid(c))
      throw new Error("invalid field element: outside of range 0..ORDER");
    return c;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(t) {
    return tg(this, t);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(t, n, r) {
    return jr(r, "condition"), r ? n : t;
  }
}
Object.freeze(ng.prototype);
function sd(e, t = {}) {
  return new ng(e, t);
}
function rg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  if (e <= ze)
    throw new Error("field order must be greater than 1");
  const t = Tu(e - ze);
  return Math.ceil(t / 8);
}
function ig(e) {
  const t = rg(e);
  return t + Math.ceil(t / 2);
}
function og(e, t, n = !1) {
  pe(e);
  const r = e.length, i = rg(t), o = Math.max(ig(t), 16);
  if (r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? ko(e) : Ys(e), a = Fe(s, t - ze) + ze;
  return n ? Cw(a, i) : Iu(a, i);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const So = /* @__PURE__ */ BigInt(0), ci = /* @__PURE__ */ BigInt(1);
function mc(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function ws(e, t) {
  const n = tg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function sg(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Nd(e, t) {
  sg(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Pu(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function Yp(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += ci);
  const d = t * r, u = d + Math.abs(a) - 1, l = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: u, isZero: l, isNeg: f, isNegF: p, offsetF: d };
}
const Dd = /* @__PURE__ */ new WeakMap(), ag = /* @__PURE__ */ new WeakMap();
function zd(e) {
  return ag.get(e) || 1;
}
function Xp(e) {
  if (e !== So)
    throw new Error("invalid wNAF");
}
let cg = class {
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
    for (; n > So; )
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
      const { nextN: c, offset: d, isZero: u, isNeg: l, isNegF: f, offsetF: p } = Yp(r, a, s);
      r = c, u ? o = o.add(mc(f, n[p])) : i = i.add(mc(l, n[d]));
    }
    return Xp(r), { p: i, f: o };
  }
  /**
   * Implements unsafe EC multiplication using precomputed tables
   * and w-ary non-adjacent form.
   * @param acc - accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Nd(t, this.bits);
    for (let s = 0; s < o.windows && r !== So; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: u } = Yp(r, s, o);
      if (r = a, !d) {
        const l = n[c];
        i = i.add(u ? l.negate() : l);
      }
    }
    return Xp(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = Dd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), Dd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = zd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = zd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    sg(n, this.bits), ag.set(t, n), Dd.delete(t);
  }
  hasCache(t) {
    return zd(t) !== 1;
  }
};
function i2(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > So || r > So; )
    n & ci && (o = o.add(i)), r & ci && (s = s.add(i)), i = i.double(), n >>= ci, r >>= ci;
  return { p1: o, p2: s };
}
function Jp(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return t2(t), t;
  } else
    return sd(e, { isLE: n });
}
function dg(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > So))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = Jp(t.p, n.Fp, r), o = Jp(t.n, n.Fn, r), a = ["Gx", "Gy", "a", e === "weierstrass" ? "b" : "d"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
function Nu(e, t) {
  return function(r) {
    const i = e(r);
    return { secretKey: i, publicKey: t(i) };
  };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const mr = /* @__PURE__ */ BigInt(0), Qe = /* @__PURE__ */ BigInt(1), Md = /* @__PURE__ */ BigInt(2), o2 = /* @__PURE__ */ BigInt(8);
function s2(e, t, n, r) {
  const i = e.sqr(n), o = e.sqr(r), s = e.add(e.mul(t.a, i), o), a = e.add(e.ONE, e.mul(t.d, e.mul(i, o)));
  return e.eql(s, a);
}
function a2(e, t = {}) {
  const n = t, r = dg("edwards", e, n, n.FpFnLE), { Fp: i, Fn: o } = r;
  let s = r.CURVE;
  const { h: a } = s;
  Mo(n, {}, { uvRatio: "function" });
  const c = Md << BigInt(o.BYTES * 8) - Qe, d = (g) => i.create(g), u = n.uvRatio === void 0 ? (g, y) => {
    try {
      return { isValid: !0, value: i.sqrt(i.div(g, y)) };
    } catch {
      return { isValid: !1, value: mr };
    }
  } : n.uvRatio;
  if (!s2(i, s, s.Gx, s.Gy))
    throw new Error("bad curve params: generator point");
  function l(g, y, m = !1) {
    const b = m ? Qe : mr;
    return pc("coordinate " + g, y, b, c), y;
  }
  function f(g) {
    if (!(g instanceof p))
      throw new Error("EdwardsPoint expected");
  }
  class p {
    // base / generator point
    static BASE = new p(s.Gx, s.Gy, Qe, d(s.Gx * s.Gy));
    // zero / infinity / identity point
    static ZERO = new p(mr, Qe, Qe, mr);
    // 0, 1, 1, 0
    // math field
    static Fp = i;
    // scalar field
    static Fn = o;
    X;
    Y;
    Z;
    T;
    constructor(y, m, b, x) {
      this.X = l("x", y), this.Y = l("y", m), this.Z = l("z", b, !0), this.T = l("t", x), Object.freeze(this);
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
      const { x: m, y: b } = y || {};
      return l("x", m), l("y", b), new p(m, b, Qe, d(m * b));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(y, m = !1) {
      const b = i.BYTES, { a: x, d: k } = s;
      y = Tl(pe(y, b, "point")), jr(m, "zip215");
      const _ = Tl(y), $ = y[b - 1];
      _[b - 1] = $ & -129;
      const H = ko(_), L = m ? c : i.ORDER;
      pc("point.y", H, mr, L);
      const C = d(H * H), D = d(C - Qe), F = d(k * C - x);
      let { isValid: T, value: I } = u(D, F);
      if (!T)
        throw new Error("bad point: invalid y coordinate");
      const S = (I & Qe) === Qe, v = ($ & 128) !== 0;
      if (!m && I === mr && v)
        throw new Error("bad point: x=0 and x_0=1");
      return v !== S && (I = d(-I)), p.fromAffine({ x: I, y: H });
    }
    static fromHex(y, m = !1) {
      return p.fromBytes(Ve(y), m);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(y = 8, m = !0) {
      return h.createCache(this, y), m || this.multiply(Md), this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const y = this, { a: m, d: b } = s;
      if (y.is0())
        throw new Error("bad point: ZERO");
      const { X: x, Y: k, Z: _, T: $ } = y, H = d(x * x), L = d(k * k), C = d(_ * _), D = d(C * C), F = d(H * m), T = d(C * d(F + L)), I = d(D + d(b * d(H * L)));
      if (T !== I)
        throw new Error("bad point: equation left != right (1)");
      const S = d(x * k), v = d(_ * $);
      if (S !== v)
        throw new Error("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(y) {
      f(y);
      const { X: m, Y: b, Z: x } = this, { X: k, Y: _, Z: $ } = y, H = d(m * $), L = d(k * x), C = d(b * $), D = d(_ * x);
      return H === L && C === D;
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
      const { a: y } = s, { X: m, Y: b, Z: x } = this, k = d(m * m), _ = d(b * b), $ = d(Md * d(x * x)), H = d(y * k), L = m + b, C = d(d(L * L) - k - _), D = H + _, F = D - $, T = H - _, I = d(C * F), S = d(D * T), v = d(C * T), A = d(F * D);
      return new p(I, S, A, v);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(y) {
      f(y);
      const { a: m, d: b } = s, { X: x, Y: k, Z: _, T: $ } = this, { X: H, Y: L, Z: C, T: D } = y, F = d(x * H), T = d(k * L), I = d($ * b * D), S = d(_ * C), v = d((x + k) * (H + L) - F - T), A = S - I, O = S + I, E = d(T - m * F), P = d(v * A), B = d(O * E), R = d(v * E), U = d(A * O);
      return new p(P, B, U, R);
    }
    subtract(y) {
      return f(y), this.add(y.negate());
    }
    // Constant-time multiplication.
    multiply(y) {
      if (!o.isValidNot0(y))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p: m, f: b } = h.cached(this, y, (x) => ws(p, x));
      return ws(p, [m, b])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(y) {
      if (!o.isValid(y))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      return y === mr ? p.ZERO : this.is0() || y === Qe ? this : h.unsafe(this, y, (m) => ws(p, m));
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
      let b = y;
      const { X: x, Y: k, Z: _ } = m, $ = m.is0();
      b == null && (b = $ ? o2 : i.inv(_));
      const H = d(x * b), L = d(k * b), C = i.mul(_, b);
      if ($)
        return { x: mr, y: Qe };
      if (C !== Qe)
        throw new Error("invZ was invalid");
      return { x: H, y: L };
    }
    clearCofactor() {
      return a === Qe ? this : this.multiplyUnsafe(a);
    }
    toBytes() {
      const { x: y, y: m } = this.toAffine(), b = i.toBytes(m);
      return b[b.length - 1] |= y & Qe ? 128 : 0, b;
    }
    toHex() {
      return q(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const h = new cg(p, o.BITS);
  return o.BITS >= 8 && p.BASE.precompute(8), Object.freeze(p.prototype), Object.freeze(p), p;
}
class c2 {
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
    Op();
  }
  static fromHex(t) {
    Op();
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
    return q(this.toBytes());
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
function d2(e, t, n = {}) {
  if (typeof t != "function")
    throw new Error('"hash" function param is required');
  const r = t, i = n;
  Mo(i, {}, {
    adjustScalarBytes: "function",
    randomBytes: "function",
    domain: "function",
    prehash: "function",
    zip215: "boolean",
    mapToCurve: "function"
  });
  const { prehash: o } = i, { BASE: s, Fp: a, Fn: c } = e, d = r.outputLen, u = 2 * a.BYTES;
  if (d !== void 0 && (fc(d, "hash.outputLen"), d !== u))
    throw new Error(`hash.outputLen must be ${u}, got ${d}`);
  const l = i.randomBytes === void 0 ? Au : i.randomBytes, f = i.adjustScalarBytes === void 0 ? (T) => T : i.adjustScalarBytes, p = i.domain === void 0 ? (T, I, S) => {
    if (jr(S, "phflag"), I.length || S)
      throw new Error("Contexts/pre-hash are not supported");
    return T;
  } : i.domain;
  function h(T) {
    return c.create(ko(T));
  }
  function g(T) {
    const I = H.secretKey;
    pe(T, H.secretKey, "secretKey");
    const S = pe(r(T), 2 * I, "hashedSecretKey"), v = f(S.slice(0, I)), A = S.slice(I, 2 * I), O = h(v);
    return { head: v, prefix: A, scalar: O };
  }
  function y(T) {
    const { head: I, prefix: S, scalar: v } = g(T), A = s.multiply(v), O = A.toBytes();
    return { head: I, prefix: S, scalar: v, point: A, pointBytes: O };
  }
  function m(T) {
    return y(T).pointBytes;
  }
  function b(T = Uint8Array.of(), ...I) {
    const S = Lt(...I);
    return h(r(p(S, pe(T, void 0, "context"), !!o)));
  }
  function x(T, I, S = {}) {
    T = pe(T, void 0, "message"), o && (T = o(T));
    const { prefix: v, scalar: A, pointBytes: O } = y(I), E = b(S.context, v, T), P = s.multiply(E).toBytes(), B = b(S.context, P, O, T), R = c.create(E + B * A);
    if (!c.isValid(R))
      throw new Error("sign failed: invalid s");
    const U = Lt(P, c.toBytes(R));
    return pe(U, H.signature, "result");
  }
  const k = {
    zip215: i.zip215
  };
  function _(T, I, S, v = k) {
    const { context: A } = v, O = v.zip215 === void 0 ? !!k.zip215 : v.zip215, E = H.signature;
    T = pe(T, E, "signature"), I = pe(I, void 0, "message"), S = pe(S, H.publicKey, "publicKey"), O !== void 0 && jr(O, "zip215"), o && (I = o(I));
    const P = E / 2, B = T.subarray(0, P), R = ko(T.subarray(P, E));
    let U, z, N;
    try {
      U = e.fromBytes(S, O), z = e.fromBytes(B, O), N = s.multiplyUnsafe(R);
    } catch {
      return !1;
    }
    if (!O && U.isSmallOrder())
      return !1;
    const M = b(A, B, S, I);
    return z.add(U.multiplyUnsafe(M)).subtract(N).clearCofactor().is0();
  }
  const $ = a.BYTES, H = {
    secretKey: $,
    publicKey: $,
    signature: 2 * $,
    seed: $
  };
  function L(T) {
    return T = T === void 0 ? l(H.seed) : T, pe(T, H.seed, "seed");
  }
  function C(T) {
    return _u(T) && T.length === H.secretKey;
  }
  function D(T, I) {
    try {
      return !!e.fromBytes(T, I === void 0 ? k.zip215 : I);
    } catch {
      return !1;
    }
  }
  const F = {
    getExtendedPublicKey: y,
    randomSecretKey: L,
    isValidSecretKey: C,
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
    toMontgomery(T) {
      const { y: I } = e.fromBytes(T), S = H.publicKey, v = S === 32;
      if (!v && S !== 57)
        throw new Error("only defined for 25519 and 448");
      const A = v ? a.div(Qe + I, Qe - I) : a.div(I - Qe, I + Qe);
      return a.toBytes(A);
    },
    toMontgomerySecret(T) {
      const I = H.secretKey;
      pe(T, I);
      const S = r(T.subarray(0, I));
      return f(S).subarray(0, I);
    }
  };
  return Object.freeze(H), Object.freeze(F), Object.freeze({
    keygen: Nu(L, m),
    getPublicKey: m,
    sign: x,
    verify: _,
    utils: F,
    Point: e,
    lengths: H
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const l2 = /* @__PURE__ */ BigInt(0), gs = /* @__PURE__ */ BigInt(1), Qp = /* @__PURE__ */ BigInt(2), u2 = /* @__PURE__ */ BigInt(5), f2 = /* @__PURE__ */ BigInt(8), Is = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed"), lg = {
  p: Is,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: f2,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
};
function p2(e) {
  const t = BigInt(10), n = BigInt(20), r = BigInt(40), i = BigInt(80), o = Is, a = e * e % o * e % o, c = Re(a, Qp, o) * a % o, d = Re(c, gs, o) * e % o, u = Re(d, u2, o) * d % o, l = Re(u, t, o) * u % o, f = Re(l, n, o) * l % o, p = Re(f, r, o) * f % o, h = Re(p, i, o) * p % o, g = Re(h, i, o) * p % o, y = Re(g, t, o) * u % o;
  return { pow_p_5_8: Re(y, Qp, o) * e % o, b2: a };
}
function h2(e) {
  return e[0] &= 248, e[31] &= 127, e[31] |= 64, e;
}
const Cl = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function ug(e, t) {
  const n = Is, r = Fe(t * t * t, n), i = Fe(r * r * t, n), o = p2(e * i).pow_p_5_8;
  let s = Fe(e * r * o, n);
  const a = Fe(t * s * s, n), c = s, d = Fe(s * Cl, n), u = a === e, l = a === Fe(-e, n), f = a === Fe(-e * Cl, n);
  return u && (s = c), (l || f) && (s = d), ei(s, n) && (s = Fe(-s, n)), { isValid: u || l, value: s };
}
const di = /* @__PURE__ */ a2(lg, { uvRatio: ug }), ti = di.Fp, y2 = di.Fn;
function w2(e) {
  return d2(di, Pl, Object.assign({ adjustScalarBytes: h2, zip215: !0 }, e));
}
const gt = /* @__PURE__ */ w2({}), eh = Cl, g2 = /* @__PURE__ */ BigInt("54469307008909316920995813868745141605393597292927456921205312896311721017578"), th = (e) => ug(gs, e), m2 = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"), b2 = (e) => ti.create(ko(e) & m2);
class It extends c2 {
  // Do NOT change syntax: the following gymnastics is done,
  // because typescript strips comments, which makes bundlers disable tree-shaking.
  // prettier-ignore
  static BASE = new It(di.BASE);
  // prettier-ignore
  static ZERO = new It(di.ZERO);
  // prettier-ignore
  static Fp = ti;
  // prettier-ignore
  static Fn = y2;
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
    return new It(di.fromAffine(t));
  }
  assertSame(t) {
    if (!(t instanceof It))
      throw new Error("RistrettoPoint expected");
  }
  init(t) {
    return new It(t);
  }
  static fromBytes(t) {
    _n(t, 32);
    const { a: n, d: r } = lg, i = Is, o = (k) => ti.create(k), s = b2(t);
    if (!Te(ti.toBytes(s), t) || ei(s, i))
      throw new Error("invalid ristretto255 encoding 1");
    const a = o(s * s), c = o(gs + n * a), d = o(gs - n * a), u = o(c * c), l = o(d * d), f = o(n * r * u - l), { isValid: p, value: h } = th(o(f * l)), g = o(h * d), y = o(h * g * f);
    let m = o((s + s) * g);
    ei(m, i) && (m = o(-m));
    const b = o(c * y), x = o(m * b);
    if (!p || ei(x, i) || b === l2)
      throw new Error("invalid ristretto255 encoding 2");
    return new It(new di(m, b, gs, x));
  }
  /**
   * Converts ristretto-encoded string to ristretto point.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-decode).
   * @param hex - Ristretto-encoded 32 bytes. Not every 32-byte string is valid ristretto encoding
   */
  static fromHex(t) {
    return It.fromBytes(ku(t));
  }
  /**
   * Encodes ristretto point to Uint8Array.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-encode).
   */
  toBytes() {
    let { X: t, Y: n, Z: r, T: i } = this.ep;
    const o = Is, s = (y) => ti.create(y), a = s(s(r + n) * s(r - n)), c = s(t * n), d = s(c * c), { value: u } = th(s(a * d)), l = s(u * a), f = s(u * c), p = s(l * f * i);
    let h;
    if (ei(i * p, o)) {
      let y = s(n * eh), m = s(t * eh);
      t = y, n = m, h = s(l * g2);
    } else
      h = f;
    ei(t * p, o) && (n = s(-n));
    let g = s((r - n) * h);
    return ei(g, o) && (g = s(-g)), ti.toBytes(g);
  }
  /**
   * Compares two Ristretto points.
   * Described in [RFC9496](https://www.rfc-editor.org/rfc/rfc9496#name-equals).
   */
  equals(t) {
    this.assertSame(t);
    const { X: n, Y: r } = this.ep, { X: i, Y: o } = t.ep, s = (d) => ti.create(d), a = s(n * o) === s(r * i), c = s(r * o) === s(n * i);
    return a || c;
  }
  is0() {
    return this.equals(It.ZERO);
  }
}
Object.freeze(It.BASE);
Object.freeze(It.ZERO);
Object.freeze(It.prototype);
Object.freeze(It);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const nh = (e, t) => (e + (e >= 0 ? t : -t) / fg) / t;
function v2(e, t, n) {
  pc("scalar", e, yn, n);
  const [[r, i], [o, s]] = t, a = nh(s * e, n), c = nh(-i * e, n);
  let d = e - a * r - c * o, u = -a * i - c * s;
  const l = d < yn, f = u < yn;
  l && (d = -d), f && (u = -u);
  const p = Pu(Math.ceil(Tu(n) / 2)) + Ur;
  if (d < yn || d >= p || u < yn || u >= p)
    throw new Error("splitScalar (endomorphism): failed for k");
  return { k1neg: l, k1: d, k2neg: f, k2: u };
}
function Rl(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Kd(e, t) {
  Mo(e);
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return jr(n.lowS, "lowS"), jr(n.prehash, "prehash"), n.format !== void 0 && Rl(n.format), n;
}
let x2 = class extends Error {
  constructor(t = "") {
    super(t);
  }
};
const Wt = {
  // asn.1 DER encoding utils
  Err: x2,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = Wt;
      if (fc(e, "tag"), e < 0 || e > 255)
        throw new n("tlv.encode: wrong tag");
      if (typeof t != "string")
        throw new TypeError('"data" expected string, got type=' + typeof t);
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = pa(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? pa(i.length / 2 | 128) : "";
      return pa(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = Wt;
      t = pe(t, void 0, "DER data");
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
        for (const u of d)
          s = s << 8 | u;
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
      const { Err: t } = Wt;
      if (Eu(e), e < yn)
        throw new t("integer: negative integers are not allowed");
      let n = pa(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = Wt;
      if (e.length < 1)
        throw new t("invalid signature integer: empty");
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e.length > 1 && e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return Ys(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = Wt, i = pe(e, void 0, "signature"), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l: u } = r.decode(2, c);
    if (u.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = Wt, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
};
Object.freeze(Wt._tlv);
Object.freeze(Wt._int);
Object.freeze(Wt);
const yn = /* @__PURE__ */ BigInt(0), Ur = /* @__PURE__ */ BigInt(1), fg = /* @__PURE__ */ BigInt(2), xa = /* @__PURE__ */ BigInt(3), k2 = /* @__PURE__ */ BigInt(4);
function S2(e, t = {}) {
  const n = dg("weierstrass", e, t), r = n.Fp, i = n.Fn;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Mo(t, {}, {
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
  const u = hg(r, i);
  function l() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function f(F, T, I) {
    if (d && T.is0())
      return Uint8Array.of(0);
    const { x: S, y: v } = T.toAffine(), A = r.toBytes(S);
    if (jr(I, "isCompressed"), I) {
      l();
      const O = !r.isOdd(v);
      return Lt(pg(O), A);
    } else
      return Lt(Uint8Array.of(4), A, r.toBytes(v));
  }
  function p(F) {
    pe(F, void 0, "Point");
    const { publicKey: T, publicKeyUncompressed: I } = u, S = F.length, v = F[0], A = F.subarray(1);
    if (d && S === 1 && v === 0)
      return { x: r.ZERO, y: r.ZERO };
    if (S === T && (v === 2 || v === 3)) {
      const O = r.fromBytes(A);
      if (!r.isValid(O))
        throw new Error("bad point: is not on curve, wrong x");
      const E = y(O);
      let P;
      try {
        P = r.sqrt(E);
      } catch (U) {
        const z = U instanceof Error ? ": " + U.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + z);
      }
      l();
      const B = r.isOdd(P);
      return (v & 1) === 1 !== B && (P = r.neg(P)), { x: O, y: P };
    } else if (S === I && v === 4) {
      const O = r.BYTES, E = r.fromBytes(A.subarray(0, O)), P = r.fromBytes(A.subarray(O, O * 2));
      if (!m(E, P))
        throw new Error("bad point: is not on curve");
      return { x: E, y: P };
    } else
      throw new Error(`bad point: got length ${S}, expected compressed=${T} or uncompressed=${I}`);
  }
  const h = t.toBytes === void 0 ? f : t.toBytes, g = t.fromBytes === void 0 ? p : t.fromBytes;
  function y(F) {
    const T = r.sqr(F), I = r.mul(T, F);
    return r.add(r.add(I, r.mul(F, o.a)), o.b);
  }
  function m(F, T) {
    const I = r.sqr(T), S = y(F);
    return r.eql(I, S);
  }
  if (!m(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const b = r.mul(r.pow(o.a, xa), k2), x = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(b, x)))
    throw new Error("bad curve params: a or b");
  function k(F, T, I = !1) {
    if (!r.isValid(T) || I && r.is0(T))
      throw new Error(`bad point coordinate ${F}`);
    return T;
  }
  function _(F) {
    if (!(F instanceof L))
      throw new Error("Weierstrass Point expected");
  }
  function $(F) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return v2(F, c.basises, i.ORDER);
  }
  function H(F, T, I, S, v) {
    return I = new L(r.mul(I.X, F), I.Y, I.Z), T = mc(S, T), I = mc(v, I), T.add(I);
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
    constructor(T, I, S) {
      this.X = k("x", T), this.Y = k("y", I, !0), this.Z = k("z", S), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(T) {
      const { x: I, y: S } = T || {};
      if (!T || !r.isValid(I) || !r.isValid(S))
        throw new Error("invalid affine point");
      if (T instanceof L)
        throw new Error("projective point not allowed");
      return r.is0(I) && r.is0(S) ? L.ZERO : new L(I, S, r.ONE);
    }
    static fromBytes(T) {
      const I = L.fromAffine(g(pe(T, void 0, "point")));
      return I.assertValidity(), I;
    }
    static fromHex(T) {
      return L.fromBytes(Ve(T));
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
      return D.createCache(this, T), I || this.multiply(xa), this;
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
      const { x: I, y: S } = T.toAffine();
      if (!r.isValid(I) || !r.isValid(S))
        throw new Error("bad point: x or y not field elements");
      if (!m(I, S))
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
      _(T);
      const { X: I, Y: S, Z: v } = this, { X: A, Y: O, Z: E } = T, P = r.eql(r.mul(I, E), r.mul(A, v)), B = r.eql(r.mul(S, E), r.mul(O, v));
      return P && B;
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
      const { a: T, b: I } = o, S = r.mul(I, xa), { X: v, Y: A, Z: O } = this;
      let E = r.ZERO, P = r.ZERO, B = r.ZERO, R = r.mul(v, v), U = r.mul(A, A), z = r.mul(O, O), N = r.mul(v, A);
      return N = r.add(N, N), B = r.mul(v, O), B = r.add(B, B), E = r.mul(T, B), P = r.mul(S, z), P = r.add(E, P), E = r.sub(U, P), P = r.add(U, P), P = r.mul(E, P), E = r.mul(N, E), B = r.mul(S, B), z = r.mul(T, z), N = r.sub(R, z), N = r.mul(T, N), N = r.add(N, B), B = r.add(R, R), R = r.add(B, R), R = r.add(R, z), R = r.mul(R, N), P = r.add(P, R), z = r.mul(A, O), z = r.add(z, z), R = r.mul(z, N), E = r.sub(E, R), B = r.mul(z, U), B = r.add(B, B), B = r.add(B, B), new L(E, P, B);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(T) {
      _(T);
      const { X: I, Y: S, Z: v } = this, { X: A, Y: O, Z: E } = T;
      let P = r.ZERO, B = r.ZERO, R = r.ZERO;
      const U = o.a, z = r.mul(o.b, xa);
      let N = r.mul(I, A), M = r.mul(S, O), j = r.mul(v, E), W = r.add(I, S), K = r.add(A, O);
      W = r.mul(W, K), K = r.add(N, M), W = r.sub(W, K), K = r.add(I, v);
      let G = r.add(A, E);
      return K = r.mul(K, G), G = r.add(N, j), K = r.sub(K, G), G = r.add(S, v), P = r.add(O, E), G = r.mul(G, P), P = r.add(M, j), G = r.sub(G, P), R = r.mul(U, K), P = r.mul(z, j), R = r.add(P, R), P = r.sub(M, R), R = r.add(M, R), B = r.mul(P, R), M = r.add(N, N), M = r.add(M, N), j = r.mul(U, j), K = r.mul(z, K), M = r.add(M, j), j = r.sub(N, j), j = r.mul(U, j), K = r.add(K, j), N = r.mul(M, K), B = r.add(B, N), N = r.mul(G, K), P = r.mul(W, P), P = r.sub(P, N), N = r.mul(W, M), R = r.mul(G, R), R = r.add(R, N), new L(P, B, R);
    }
    subtract(T) {
      return _(T), this.add(T.negate());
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
      let S, v;
      const A = (O) => D.cached(this, O, (E) => ws(L, E));
      if (I) {
        const { k1neg: O, k1: E, k2neg: P, k2: B } = $(T), { p: R, f: U } = A(E), { p: z, f: N } = A(B);
        v = U.add(N), S = H(I.beta, R, z, O, P);
      } else {
        const { p: O, f: E } = A(T);
        S = O, v = E;
      }
      return ws(L, [S, v])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(T) {
      const { endo: I } = t, S = this, v = T;
      if (!i.isValid(v))
        throw new RangeError("invalid scalar: out of range");
      if (v === yn || S.is0())
        return L.ZERO;
      if (v === Ur)
        return S;
      if (D.hasCache(this))
        return this.multiply(v);
      if (I) {
        const { k1neg: A, k1: O, k2neg: E, k2: P } = $(v), { p1: B, p2: R } = i2(L, S, O, P);
        return H(I.beta, B, R, A, E);
      } else
        return D.unsafe(S, v);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(T) {
      const I = this;
      let S = T;
      const { X: v, Y: A, Z: O } = I;
      if (r.eql(O, r.ONE))
        return { x: v, y: A };
      const E = I.is0();
      S == null && (S = E ? r.ONE : r.inv(O));
      const P = r.mul(v, S), B = r.mul(A, S), R = r.mul(O, S);
      if (E)
        return { x: r.ZERO, y: r.ZERO };
      if (!r.eql(R, r.ONE))
        throw new Error("invZ was invalid");
      return { x: P, y: B };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      const { isTorsionFree: T } = t;
      return s === Ur ? !0 : T ? T(L, this) : D.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: T } = t;
      return s === Ur ? this : T ? T(L, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return s === Ur ? this.is0() : this.clearCofactor().is0();
    }
    toBytes(T = !0) {
      return jr(T, "isCompressed"), this.assertValidity(), h(L, this, T);
    }
    toHex(T = !0) {
      return q(this.toBytes(T));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const C = i.BITS, D = new cg(L, t.endo ? Math.ceil(C / 2) : C);
  return C >= 8 && L.BASE.precompute(8), Object.freeze(L.prototype), Object.freeze(L), L;
}
function pg(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function hg(e, t) {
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
function _2(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes === void 0 ? Au : t.randomBytes, i = Object.assign(hg(e.Fp, n), {
    seed: Math.max(ig(n.ORDER), 16)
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
    const { publicKey: g, publicKeyUncompressed: y } = i;
    try {
      const m = p.length;
      return h === !0 && m !== g || h === !1 && m !== y ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p) {
    return p = p === void 0 ? r(i.seed) : p, og(pe(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(n.fromBytes(p)).toBytes(h);
  }
  function d(p) {
    const { secretKey: h, publicKey: g, publicKeyUncompressed: y } = i, m = n._lengths;
    if (!_u(p))
      return;
    const b = pe(p, void 0, "key").length, x = b === g || b === y, k = b === h || !!m?.includes(b);
    if (!(x && k))
      return x;
  }
  function u(p, h, g = !0) {
    if (d(p) === !0)
      throw new Error("first arg must be private key");
    if (d(h) === !1)
      throw new Error("second arg must be public key");
    const y = n.fromBytes(p);
    return e.fromBytes(h).multiply(y).toBytes(g);
  }
  const l = {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a
  }, f = Nu(a, c);
  return Object.freeze(l), Object.freeze(i), Object.freeze({ getPublicKey: c, getSharedSecret: u, keygen: f, Point: e, utils: l, lengths: i });
}
function A2(e, t, n = {}) {
  const r = t;
  Iw(r), Mo(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  }), n = Object.assign({}, n);
  const i = n.randomBytes === void 0 ? Au : n.randomBytes, o = n.hmac === void 0 ? (v, A) => Lr(r, v, A) : n.hmac, { Fp: s, Fn: a } = e, { ORDER: c, BITS: d } = a, { keygen: u, getPublicKey: l, getSharedSecret: f, utils: p, lengths: h } = _2(e, n), g = {
    prehash: !0,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !0,
    format: "compact",
    extraEntropy: !1
  }, y = c * fg + Ur < s.ORDER;
  function m(v) {
    const A = c >> Ur;
    return v > A;
  }
  function b(v, A) {
    if (!a.isValidNot0(A))
      throw new Error(`invalid signature ${v}: out of range 1..Point.Fn.ORDER`);
    return A;
  }
  function x() {
    if (y)
      throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
  }
  function k(v, A) {
    Rl(A);
    const O = h.signature, E = A === "compact" ? O : A === "recovered" ? O + 1 : void 0;
    return pe(v, E);
  }
  class _ {
    r;
    s;
    recovery;
    constructor(A, O, E) {
      if (this.r = b("r", A), this.s = b("s", O), E != null) {
        if (x(), ![0, 1, 2, 3].includes(E))
          throw new Error("invalid recovery id");
        this.recovery = E;
      }
      Object.freeze(this);
    }
    static fromBytes(A, O = g.format) {
      k(A, O);
      let E;
      if (O === "der") {
        const { r: U, s: z } = Wt.toSig(pe(A));
        return new _(U, z);
      }
      O === "recovered" && (E = A[0], O = "compact", A = A.subarray(1));
      const P = h.signature / 2, B = A.subarray(0, P), R = A.subarray(P, P * 2);
      return new _(a.fromBytes(B), a.fromBytes(R), E);
    }
    static fromHex(A, O) {
      return this.fromBytes(Ve(A), O);
    }
    assertRecovery() {
      const { recovery: A } = this;
      if (A == null)
        throw new Error("invalid recovery id: must be present");
      return A;
    }
    addRecoveryBit(A) {
      return new _(this.r, this.s, A);
    }
    // Unlike the top-level helper below, this method expects a digest that has
    // already been hashed to the curve's message representative.
    recoverPublicKey(A) {
      const { r: O, s: E } = this, P = this.assertRecovery(), B = P === 2 || P === 3 ? O + c : O;
      if (!s.isValid(B))
        throw new Error("invalid recovery id: sig.r+curve.n != R.x");
      const R = s.toBytes(B), U = e.fromBytes(Lt(pg((P & 1) === 0), R)), z = a.inv(B), N = H(pe(A, void 0, "msgHash")), M = a.create(-N * z), j = a.create(E * z), W = e.BASE.multiplyUnsafe(M).add(U.multiplyUnsafe(j));
      if (W.is0())
        throw new Error("invalid recovery: point at infinify");
      return W.assertValidity(), W;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return m(this.s);
    }
    toBytes(A = g.format) {
      if (Rl(A), A === "der")
        return Ve(Wt.hexFromSig(this));
      const { r: O, s: E } = this, P = a.toBytes(O), B = a.toBytes(E);
      return A === "recovered" ? (x(), Lt(Uint8Array.of(this.assertRecovery()), P, B)) : Lt(P, B);
    }
    toHex(A) {
      return q(this.toBytes(A));
    }
  }
  Object.freeze(_.prototype), Object.freeze(_);
  const $ = n.bits2int === void 0 ? function(A) {
    if (A.length > 8192)
      throw new Error("input is too large");
    const O = Ys(A), E = A.length * 8 - d;
    return E > 0 ? O >> BigInt(E) : O;
  } : n.bits2int, H = n.bits2int_modN === void 0 ? function(A) {
    return a.create($(A));
  } : n.bits2int_modN, L = Pu(d);
  function C(v) {
    return pc("num < 2^" + d, v, yn, L), a.toBytes(v);
  }
  function D(v, A) {
    return pe(v, void 0, "message"), A ? pe(r(v), void 0, "prehashed message") : v;
  }
  function F(v, A, O) {
    const { lowS: E, prehash: P, extraEntropy: B } = Kd(O, g);
    v = D(v, P);
    const R = H(v), U = a.fromBytes(A);
    if (!a.isValidNot0(U))
      throw new Error("invalid private key");
    const z = [C(U), C(R)];
    if (B != null && B !== !1) {
      const W = B === !0 ? i(h.secretKey) : B;
      z.push(pe(W, void 0, "extraEntropy"));
    }
    const N = Lt(...z), M = R;
    function j(W) {
      const K = $(W);
      if (!a.isValidNot0(K))
        return;
      const G = a.inv(K), Z = e.BASE.multiply(K).toAffine(), ce = a.create(Z.x);
      if (ce === yn)
        return;
      const se = a.create(G * a.create(M + ce * U));
      if (se === yn)
        return;
      let Ue = (Z.x === ce ? 0 : 2) | Number(Z.y & Ur), bt = se;
      return E && m(se) && (bt = a.neg(se), Ue ^= 1), new _(ce, bt, y ? void 0 : Ue);
    }
    return { seed: N, k2sig: j };
  }
  function T(v, A, O = {}) {
    const { seed: E, k2sig: P } = F(v, A, O);
    return Kx(r.outputLen, a.BYTES, o)(E, P).toBytes(O.format);
  }
  function I(v, A, O, E = {}) {
    const { lowS: P, prehash: B, format: R } = Kd(E, g);
    if (O = pe(O, void 0, "publicKey"), A = D(A, B), !_u(v)) {
      const U = v instanceof _ ? ", use sig.toBytes()" : "";
      throw new Error("verify expects Uint8Array signature" + U);
    }
    k(v, R);
    try {
      const U = _.fromBytes(v, R), z = e.fromBytes(O);
      if (P && U.hasHighS())
        return !1;
      const { r: N, s: M } = U, j = H(A), W = a.inv(M), K = a.create(j * W), G = a.create(N * W), Z = e.BASE.multiplyUnsafe(K).add(z.multiplyUnsafe(G));
      return Z.is0() ? !1 : a.create(Z.x) === N;
    } catch {
      return !1;
    }
  }
  function S(v, A, O = {}) {
    const { prehash: E } = Kd(O, g);
    return A = D(A, E), _.fromBytes(v, "recovered").recoverPublicKey(A).toBytes();
  }
  return Object.freeze({
    keygen: u,
    getPublicKey: l,
    getSharedSecret: f,
    utils: p,
    lengths: h,
    Point: e,
    sign: T,
    verify: I,
    recoverPublicKey: S,
    Signature: _,
    hash: r
  });
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const ad = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, E2 = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, I2 = /* @__PURE__ */ BigInt(0), $l = /* @__PURE__ */ BigInt(2);
function T2(e) {
  const t = ad.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, u = d * d * e % t, l = Re(u, n, t) * u % t, f = Re(l, n, t) * u % t, p = Re(f, $l, t) * d % t, h = Re(p, i, t) * p % t, g = Re(h, o, t) * h % t, y = Re(g, a, t) * g % t, m = Re(y, c, t) * y % t, b = Re(m, a, t) * g % t, x = Re(b, n, t) * u % t, k = Re(x, s, t) * h % t, _ = Re(k, r, t) * d % t, $ = Re(_, $l, t);
  if (!bc.eql(bc.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const bc = sd(ad.p, { sqrt: T2 }), Bi = /* @__PURE__ */ S2(ad, {
  Fp: bc,
  endo: E2
}), ge = /* @__PURE__ */ A2(Bi, ee), rh = {};
function vc(e, ...t) {
  let n = rh[e];
  if (n === void 0) {
    const r = ee(zx(e));
    n = Lt(r, r), rh[e] = n;
  }
  return ee(Lt(n, ...t));
}
const cd = (e) => e.toBytes(!0).slice(1), dd = (e) => e % $l === I2;
function yg(e) {
  const { Fn: t, BASE: n } = Bi, r = t.fromBytes(e), i = n.multiply(r);
  return { scalar: dd(i.y) ? r : t.neg(r), bytes: cd(i) };
}
function wg(e) {
  const t = bc;
  if (!t.isValidNot0(e))
    throw new Error("invalid x: Fail if x ≥ p");
  const n = t.create(e * e), r = t.create(n * e + BigInt(7));
  let i = t.sqrt(r);
  dd(i) || (i = t.neg(i));
  const o = Bi.fromAffine({ x: e, y: i });
  return o.assertValidity(), o;
}
const co = Ys;
function gg(...e) {
  return Bi.Fn.create(co(vc("BIP0340/challenge", ...e)));
}
function ih(e) {
  return yg(e).bytes;
}
function P2(e, t, n = Su(32)) {
  const { Fn: r, BASE: i } = Bi, o = pe(e, void 0, "message"), { bytes: s, scalar: a } = yg(t), c = pe(n, 32, "auxRand"), d = r.toBytes(a ^ co(vc("BIP0340/aux", c))), u = vc("BIP0340/nonce", d, s, o), l = r.create(co(u));
  if (l === 0n)
    throw new Error("sign failed: k is zero");
  const f = i.multiply(l), p = dd(f.y) ? l : r.neg(l), h = cd(f), g = gg(h, s, o), y = new Uint8Array(64);
  if (y.set(h, 0), y.set(r.toBytes(r.create(p + g * a)), 32), !mg(y, o, s))
    throw new Error("sign: Invalid signature produced");
  return y;
}
function mg(e, t, n) {
  const { Fp: r, Fn: i, BASE: o } = Bi, s = pe(e, 64, "signature"), a = pe(t, void 0, "message"), c = pe(n, 32, "publicKey");
  try {
    const d = wg(co(c)), u = co(s.subarray(0, 32));
    if (!r.isValidNot0(u))
      return !1;
    const l = co(s.subarray(32, 64));
    if (!i.isValidNot0(l))
      return !1;
    const f = gg(i.toBytes(u), cd(d), a), p = o.multiplyUnsafe(l).add(d.multiplyUnsafe(i.neg(f))), { x: h, y: g } = p.toAffine();
    return !(p.is0() || !dd(g) || h !== u);
  } catch {
    return !1;
  }
}
const Pr = /* @__PURE__ */ (() => {
  const n = (r) => (r = r === void 0 ? Su(48) : r, og(r, ad.n));
  return Object.freeze({
    keygen: Nu(n, ih),
    getPublicKey: ih,
    sign: P2,
    verify: mg,
    Point: Bi,
    utils: Object.freeze({
      randomSecretKey: n,
      taggedHash: vc,
      lift_x: wg,
      pointToBytes: cd
    }),
    lengths: Object.freeze({
      secretKey: 32,
      publicKey: 32,
      publicKeyHasPrefix: !1,
      signature: 64,
      seed: 48
    })
  });
})(), O2 = /* @__PURE__ */ Uint8Array.from([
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
]), bg = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), B2 = bg.map((e) => (9 * e + 5) % 16), vg = /* @__PURE__ */ (() => {
  const n = [[bg], [B2]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => O2[o]));
  return n;
})(), xg = vg[0], kg = vg[1], Sg = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), C2 = /* @__PURE__ */ xg.map((e, t) => e.map((n) => Sg[t][n])), R2 = /* @__PURE__ */ kg.map((e, t) => e.map((n) => Sg[t][n])), $2 = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), H2 = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function oh(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const ka = /* @__PURE__ */ new Uint32Array(16);
class U2 extends Bu {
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
      ka[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, u = d, l = this.h4 | 0, f = l;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, g = $2[p], y = H2[p], m = xg[p], b = kg[p], x = C2[p], k = R2[p];
      for (let _ = 0; _ < 16; _++) {
        const $ = fa(r + oh(p, o, a, d) + ka[m[_]] + g, x[_]) + l | 0;
        r = l, l = d, d = fa(a, 10) | 0, a = o, o = $;
      }
      for (let _ = 0; _ < 16; _++) {
        const $ = fa(i + oh(h, s, c, u) + ka[b[_]] + y, k[_]) + f | 0;
        i = f, f = u, u = fa(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + u | 0, this.h2 + d + f | 0, this.h3 + l + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    An(ka);
  }
  destroy() {
    this.destroyed = !0, An(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const Du = /* @__PURE__ */ od(() => new U2()), L2 = BigInt(0), Qo = BigInt(1), N2 = BigInt(2), D2 = BigInt(7), z2 = BigInt(256), M2 = BigInt(113), _g = [], Ag = [], Eg = [];
for (let e = 0, t = Qo, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], _g.push(2 * (5 * r + n)), Ag.push((e + 1) * (e + 2) / 2 % 64);
  let i = L2;
  for (let o = 0; o < 7; o++)
    t = (t << Qo ^ (t >> D2) * M2) % z2, t & N2 && (i ^= Qo << (Qo << BigInt(o)) - Qo);
  Eg.push(i);
}
const Ig = Hw(Eg, !0), K2 = Ig[0], F2 = Ig[1], sh = (e, t, n) => n > 32 ? Qx(e, t, n) : Xx(e, t, n), ah = (e, t, n) => n > 32 ? ek(e, t, n) : Jx(e, t, n);
function j2(e, t = 24) {
  if (Sn(t, "rounds"), t < 1 || t > 24)
    throw new Error('"rounds" expected integer 1..24');
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], u = n[c + 1], l = sh(d, u, 1) ^ n[a], f = ah(d, u, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= l, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = Ag[s], c = sh(i, o, a), d = ah(i, o, a), u = _g[s];
      i = e[u], o = e[u + 1], e[u] = c, e[u + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      const a = e[s], c = e[s + 1], d = e[s + 2], u = e[s + 3];
      e[s] ^= ~e[s + 2] & e[s + 4], e[s + 1] ^= ~e[s + 3] & e[s + 5], e[s + 2] ^= ~e[s + 4] & e[s + 6], e[s + 3] ^= ~e[s + 5] & e[s + 7], e[s + 4] ^= ~e[s + 6] & e[s + 8], e[s + 5] ^= ~e[s + 7] & e[s + 9], e[s + 6] ^= ~e[s + 8] & a, e[s + 7] ^= ~e[s + 9] & c, e[s + 8] ^= ~a & d, e[s + 9] ^= ~c & u;
    }
    e[0] ^= K2[r], e[1] ^= F2[r];
  }
  An(n);
}
let V2 = class Tg {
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
    if (this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.canXOF = i, this.rounds = o, Sn(r, "outputLen"), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = $x(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    Tp(this.state32), j2(this.state32, this.rounds), Tp(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    xo(this), _n(t);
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
    xo(this, !1), _n(t), this.finish();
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
    return Sn(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (vu(t, this), this.finished)
      throw new Error("digest() was already called");
    this.writeInto(t.subarray(0, this.outputLen)), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.outputLen);
    return this.digestInto(t), t;
  }
  destroy() {
    this.destroyed = !0, An(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t ||= new Tg(n, r, i, s, o), t.blockLen = n, t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.canXOF = this.canXOF, t.destroyed = this.destroyed, t;
  }
};
const q2 = (e, t, n, r = {}) => od(() => new V2(t, e, n), r), xc = /* @__PURE__ */ q2(1, 136, 32), W2 = 1024 * 1024, Pg = Object.getPrototypeOf(Uint8Array.prototype), G2 = Object.getOwnPropertyDescriptor(Pg, Symbol.toStringTag).get, Z2 = Object.getOwnPropertyDescriptor(Pg, "byteLength").get, Y2 = Uint8Array.prototype.set;
function Og(e) {
  if (!Number.isSafeInteger(e) || e < 0) throw new Error("exact message byte length is invalid");
  if (e > W2) throw new Error("exact message exceeds the 1 MiB decoded limit");
}
function Bg(e) {
  const t = e.startsWith("0x") ? 2 : 0;
  Og(Math.ceil((e.length - t) / 2));
}
function zu(e) {
  if (typeof e == "string")
    return Bg(e), Ve(e.startsWith("0x") ? e.slice(2) : e);
  if (G2.call(e) !== "Uint8Array") throw new TypeError("exact message must be hex or Uint8Array");
  const t = Z2.call(e);
  Og(t);
  const n = new Uint8Array(t);
  return Y2.call(n, e), n;
}
const Vi = typeof globalThis == "object" && "crypto" in globalThis ? globalThis.crypto : void 0;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ld(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Hl(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Tt(e, ...t) {
  if (!ld(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function Cg(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Hl(e.outputLen), Hl(e.blockLen);
}
function kc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function X2(e, t) {
  Tt(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Vr(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function lo(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function ln(e, t) {
  return e << 32 - t | e >>> t;
}
function Sa(e, t) {
  return e << t | e >>> 32 - t >>> 0;
}
const Rg = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", J2 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function bi(e) {
  if (Tt(e), Rg)
    return e.toHex();
  let t = "";
  for (let n = 0; n < e.length; n++)
    t += J2[e[n]];
  return t;
}
const Rn = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function ch(e) {
  if (e >= Rn._0 && e <= Rn._9)
    return e - Rn._0;
  if (e >= Rn.A && e <= Rn.F)
    return e - (Rn.A - 10);
  if (e >= Rn.a && e <= Rn.f)
    return e - (Rn.a - 10);
}
function Ts(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Rg)
    return Uint8Array.fromHex(e);
  const t = e.length, n = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const r = new Uint8Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 2) {
    const s = ch(e.charCodeAt(o)), a = ch(e.charCodeAt(o + 1));
    if (s === void 0 || a === void 0) {
      const c = e[o] + e[o + 1];
      throw new Error('hex string expected, got non-hex character "' + c + '" at index ' + o);
    }
    r[i] = s * 16 + a;
  }
  return r;
}
function $g(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Mu(e) {
  return typeof e == "string" && (e = $g(e)), Tt(e), e;
}
function Ht(...e) {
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
let Hg = class {
};
function Ku(e) {
  const t = (r) => e().update(Mu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
function Ug(e = 32) {
  if (Vi && typeof Vi.getRandomValues == "function")
    return Vi.getRandomValues(new Uint8Array(e));
  if (Vi && typeof Vi.randomBytes == "function")
    return Uint8Array.from(Vi.randomBytes(e));
  throw new Error("crypto.getRandomValues must be defined");
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Fu = /* @__PURE__ */ BigInt(0), Ul = /* @__PURE__ */ BigInt(1);
function Sc(e, t = "") {
  if (typeof e != "boolean") {
    const n = t && `"${t}"`;
    throw new Error(n + "expected boolean, got type=" + typeof e);
  }
  return e;
}
function li(e, t, n = "") {
  const r = ld(e), i = e?.length, o = t !== void 0;
  if (!r || o && i !== t) {
    const s = n && `"${n}" `, a = o ? ` of length ${t}` : "", c = r ? `length=${i}` : `type=${typeof e}`;
    throw new Error(s + "expected Uint8Array" + a + ", got " + c);
  }
  return e;
}
function _a(e) {
  const t = e.toString(16);
  return t.length & 1 ? "0" + t : t;
}
function Lg(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  return e === "" ? Fu : BigInt("0x" + e);
}
function ud(e) {
  return Lg(bi(e));
}
function Ng(e) {
  return Tt(e), Lg(bi(Uint8Array.from(e).reverse()));
}
function ju(e, t) {
  return Ts(e.toString(16).padStart(t * 2, "0"));
}
function Dg(e, t) {
  return ju(e, t).reverse();
}
function vt(e, t, n) {
  let r;
  if (typeof t == "string")
    try {
      r = Ts(t);
    } catch (i) {
      throw new Error(e + " must be hex string or Uint8Array, cause: " + i);
    }
  else if (ld(t))
    r = Uint8Array.from(t);
  else
    throw new Error(e + " must be hex string or Uint8Array");
  return r.length, r;
}
const Fd = (e) => typeof e == "bigint" && Fu <= e;
function Q2(e, t, n) {
  return Fd(e) && Fd(t) && Fd(n) && t <= e && e < n;
}
function eS(e, t, n, r) {
  if (!Q2(t, n, r))
    throw new Error("expected valid " + e + ": " + n + " <= n < " + r + ", got " + t);
}
function zg(e) {
  let t;
  for (t = 0; e > Fu; e >>= Ul, t += 1)
    ;
  return t;
}
const Xs = (e) => (Ul << BigInt(e)) - Ul;
function tS(e, t, n) {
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
  }, d = (...p) => n(s, o, ...p), u = (p = r(0)) => {
    s = d(i(0), p), o = d(), p.length !== 0 && (s = d(i(1), p), o = d());
  }, l = () => {
    if (a++ >= 1e3)
      throw new Error("drbg: tried 1000 values");
    let p = 0;
    const h = [];
    for (; p < t; ) {
      o = d();
      const g = o.slice();
      h.push(g), p += o.length;
    }
    return Ht(...h);
  };
  return (p, h) => {
    c(), u(p);
    let g;
    for (; !(g = h(l())); )
      u();
    return c(), g;
  };
}
function Vu(e, t, n = {}) {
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
function dh(e) {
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
const kt = BigInt(0), mt = BigInt(1), ui = /* @__PURE__ */ BigInt(2), Mg = /* @__PURE__ */ BigInt(3), Kg = /* @__PURE__ */ BigInt(4), Fg = /* @__PURE__ */ BigInt(5), nS = /* @__PURE__ */ BigInt(7), jg = /* @__PURE__ */ BigInt(8), rS = /* @__PURE__ */ BigInt(9), Vg = /* @__PURE__ */ BigInt(16);
function $t(e, t) {
  const n = e % t;
  return n >= kt ? n : t + n;
}
function Bt(e, t, n) {
  let r = e;
  for (; t-- > kt; )
    r *= r, r %= n;
  return r;
}
function lh(e, t) {
  if (e === kt)
    throw new Error("invert: expected non-zero number");
  if (t <= kt)
    throw new Error("invert: expected positive modulus, got " + t);
  let n = $t(e, t), r = t, i = kt, o = mt;
  for (; n !== kt; ) {
    const a = r / n, c = r % n, d = i - o * a;
    r = n, n = c, i = o, o = d;
  }
  if (r !== mt)
    throw new Error("invert: does not exist");
  return $t(i, t);
}
function qu(e, t, n) {
  if (!e.eql(e.sqr(t), n))
    throw new Error("Cannot find square root");
}
function qg(e, t) {
  const n = (e.ORDER + mt) / Kg, r = e.pow(t, n);
  return qu(e, r, t), r;
}
function iS(e, t) {
  const n = (e.ORDER - Fg) / jg, r = e.mul(t, ui), i = e.pow(r, n), o = e.mul(t, i), s = e.mul(e.mul(o, ui), i), a = e.mul(o, e.sub(s, e.ONE));
  return qu(e, a, t), a;
}
function oS(e) {
  const t = Js(e), n = Wg(e), r = n(t, t.neg(t.ONE)), i = n(t, r), o = n(t, t.neg(r)), s = (e + nS) / Vg;
  return (a, c) => {
    let d = a.pow(c, s), u = a.mul(d, r);
    const l = a.mul(d, i), f = a.mul(d, o), p = a.eql(a.sqr(u), c), h = a.eql(a.sqr(l), c);
    d = a.cmov(d, u, p), u = a.cmov(f, l, h);
    const g = a.eql(a.sqr(u), c), y = a.cmov(d, u, g);
    return qu(a, y, c), y;
  };
}
function Wg(e) {
  if (e < Mg)
    throw new Error("sqrt is not defined for small field");
  let t = e - mt, n = 0;
  for (; t % ui === kt; )
    t /= ui, n++;
  let r = ui;
  const i = Js(e);
  for (; uh(i, r) === 1; )
    if (r++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  if (n === 1)
    return qg;
  let o = i.pow(r, t);
  const s = (t + mt) / ui;
  return function(c, d) {
    if (c.is0(d))
      return d;
    if (uh(c, d) !== 1)
      throw new Error("Cannot find square root");
    let u = n, l = c.mul(c.ONE, o), f = c.pow(d, t), p = c.pow(d, s);
    for (; !c.eql(f, c.ONE); ) {
      if (c.is0(f))
        return c.ZERO;
      let h = 1, g = c.sqr(f);
      for (; !c.eql(g, c.ONE); )
        if (h++, g = c.sqr(g), h === u)
          throw new Error("Cannot find square root");
      const y = mt << BigInt(u - h - 1), m = c.pow(l, y);
      u = h, l = c.sqr(m), f = c.mul(f, l), p = c.mul(p, m);
    }
    return p;
  };
}
function sS(e) {
  return e % Kg === Mg ? qg : e % jg === Fg ? iS : e % Vg === rS ? oS(e) : Wg(e);
}
const aS = [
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
function cS(e) {
  const t = {
    ORDER: "bigint",
    MASK: "bigint",
    BYTES: "number",
    BITS: "number"
  }, n = aS.reduce((r, i) => (r[i] = "function", r), t);
  return Vu(e, n), e;
}
function dS(e, t, n) {
  if (n < kt)
    throw new Error("invalid exponent, negatives unsupported");
  if (n === kt)
    return e.ONE;
  if (n === mt)
    return t;
  let r = e.ONE, i = t;
  for (; n > kt; )
    n & mt && (r = e.mul(r, i)), i = e.sqr(i), n >>= mt;
  return r;
}
function Gg(e, t, n = !1) {
  const r = new Array(t.length).fill(n ? e.ZERO : void 0), i = t.reduce((s, a, c) => e.is0(a) ? s : (r[c] = s, e.mul(s, a)), e.ONE), o = e.inv(i);
  return t.reduceRight((s, a, c) => e.is0(a) ? s : (r[c] = e.mul(s, r[c]), e.mul(s, a)), o), r;
}
function uh(e, t) {
  const n = (e.ORDER - mt) / ui, r = e.pow(t, n), i = e.eql(r, e.ONE), o = e.eql(r, e.ZERO), s = e.eql(r, e.neg(e.ONE));
  if (!i && !o && !s)
    throw new Error("invalid Legendre symbol result");
  return i ? 1 : o ? 0 : -1;
}
function Zg(e, t) {
  t !== void 0 && Hl(t);
  const n = t !== void 0 ? t : e.toString(2).length, r = Math.ceil(n / 8);
  return { nBitLength: n, nByteLength: r };
}
function Js(e, t, n = !1, r = {}) {
  if (e <= kt)
    throw new Error("invalid field: expected ORDER > 0, got " + e);
  let i, o, s = !1, a;
  if (typeof t == "object" && t != null) {
    if (r.sqrt || n)
      throw new Error("cannot specify opts in two arguments");
    const f = t;
    f.BITS && (i = f.BITS), f.sqrt && (o = f.sqrt), typeof f.isLE == "boolean" && (n = f.isLE), typeof f.modFromBytes == "boolean" && (s = f.modFromBytes), a = f.allowedLengths;
  } else
    typeof t == "number" && (i = t), r.sqrt && (o = r.sqrt);
  const { nBitLength: c, nByteLength: d } = Zg(e, i);
  if (d > 2048)
    throw new Error("invalid field: expected ORDER of <= 2048 bytes");
  let u;
  const l = Object.freeze({
    ORDER: e,
    isLE: n,
    BITS: c,
    BYTES: d,
    MASK: Xs(c),
    ZERO: kt,
    ONE: mt,
    allowedLengths: a,
    create: (f) => $t(f, e),
    isValid: (f) => {
      if (typeof f != "bigint")
        throw new Error("invalid field element: expected bigint, got " + typeof f);
      return kt <= f && f < e;
    },
    is0: (f) => f === kt,
    // is valid and invertible
    isValidNot0: (f) => !l.is0(f) && l.isValid(f),
    isOdd: (f) => (f & mt) === mt,
    neg: (f) => $t(-f, e),
    eql: (f, p) => f === p,
    sqr: (f) => $t(f * f, e),
    add: (f, p) => $t(f + p, e),
    sub: (f, p) => $t(f - p, e),
    mul: (f, p) => $t(f * p, e),
    pow: (f, p) => dS(l, f, p),
    div: (f, p) => $t(f * lh(p, e), e),
    // Same as above, but doesn't normalize
    sqrN: (f) => f * f,
    addN: (f, p) => f + p,
    subN: (f, p) => f - p,
    mulN: (f, p) => f * p,
    inv: (f) => lh(f, e),
    sqrt: o || ((f) => (u || (u = sS(e)), u(l, f))),
    toBytes: (f) => n ? Dg(f, d) : ju(f, d),
    fromBytes: (f, p = !0) => {
      if (a) {
        if (!a.includes(f.length) || f.length > d)
          throw new Error("Field.fromBytes: expected " + a + " bytes, got " + f.length);
        const g = new Uint8Array(d);
        g.set(f, n ? 0 : g.length - f.length), f = g;
      }
      if (f.length !== d)
        throw new Error("Field.fromBytes: expected " + d + " bytes, got " + f.length);
      let h = n ? Ng(f) : ud(f);
      if (s && (h = $t(h, e)), !p && !l.isValid(h))
        throw new Error("invalid field element: outside of range 0..ORDER");
      return h;
    },
    // TODO: we don't need it here, move out to separate fn
    invertBatch: (f) => Gg(l, f),
    // We can't move this out because Fp6, Fp12 implement it
    // and it's unclear what to return in there.
    cmov: (f, p, h) => h ? p : f
  });
  return Object.freeze(l);
}
function Yg(e) {
  if (typeof e != "bigint")
    throw new Error("field order must be bigint");
  const t = e.toString(2).length;
  return Math.ceil(t / 8);
}
function Xg(e) {
  const t = Yg(e);
  return t + Math.ceil(t / 2);
}
function lS(e, t, n = !1) {
  const r = e.length, i = Yg(t), o = Xg(t);
  if (r < 16 || r < o || r > 1024)
    throw new Error("expected " + o + "-1024 bytes of input, got " + r);
  const s = n ? Ng(e) : ud(e), a = $t(s, t - mt) + mt;
  return n ? Dg(a, i) : ju(a, i);
}
function uS(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function fS(e, t, n) {
  return e & t ^ ~e & n;
}
function pS(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Wu = class extends Hg {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = lo(this.buffer);
  }
  update(t) {
    kc(this), t = Mu(t), Tt(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = lo(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    kc(this), X2(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Vr(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let l = s; l < i; l++)
      n[l] = 0;
    uS(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = lo(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, u = this.get();
    if (d > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let l = 0; l < d; l++)
      a.setUint32(4 * l, u[l], o);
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
const br = /* @__PURE__ */ Uint32Array.from([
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
]), Aa = /* @__PURE__ */ BigInt(2 ** 32 - 1), fh = /* @__PURE__ */ BigInt(32);
function hS(e, t = !1) {
  return t ? { h: Number(e & Aa), l: Number(e >> fh & Aa) } : { h: Number(e >> fh & Aa) | 0, l: Number(e & Aa) | 0 };
}
function yS(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = hS(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const ph = (e, t, n) => e >>> n, hh = (e, t, n) => e << 32 - n | t >>> n, qi = (e, t, n) => e >>> n | t << 32 - n, Wi = (e, t, n) => e << 32 - n | t >>> n, Ea = (e, t, n) => e << 64 - n | t >>> n - 32, Ia = (e, t, n) => e >>> n - 32 | t << 64 - n;
function $n(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const wS = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), gS = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, mS = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), bS = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, vS = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), xS = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, kS = /* @__PURE__ */ Uint32Array.from([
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
]), vr = /* @__PURE__ */ new Uint32Array(64);
let SS = class extends Wu {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = br[0] | 0, this.B = br[1] | 0, this.C = br[2] | 0, this.D = br[3] | 0, this.E = br[4] | 0, this.F = br[5] | 0, this.G = br[6] | 0, this.H = br[7] | 0;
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
    for (let l = 0; l < 16; l++, n += 4)
      vr[l] = t.getUint32(n, !1);
    for (let l = 16; l < 64; l++) {
      const f = vr[l - 15], p = vr[l - 2], h = ln(f, 7) ^ ln(f, 18) ^ f >>> 3, g = ln(p, 17) ^ ln(p, 19) ^ p >>> 10;
      vr[l] = g + vr[l - 7] + h + vr[l - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: u } = this;
    for (let l = 0; l < 64; l++) {
      const f = ln(a, 6) ^ ln(a, 11) ^ ln(a, 25), p = u + f + fS(a, c, d) + kS[l] + vr[l] | 0, g = (ln(r, 2) ^ ln(r, 13) ^ ln(r, 22)) + pS(r, i, o) | 0;
      u = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, d, u);
  }
  roundClean() {
    Vr(vr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Vr(this.buffer);
  }
};
const Jg = yS([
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
].map((e) => BigInt(e))), _S = Jg[0], AS = Jg[1], xr = /* @__PURE__ */ new Uint32Array(80), kr = /* @__PURE__ */ new Uint32Array(80);
let ES = class extends Wu {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = ot[0] | 0, this.Al = ot[1] | 0, this.Bh = ot[2] | 0, this.Bl = ot[3] | 0, this.Ch = ot[4] | 0, this.Cl = ot[5] | 0, this.Dh = ot[6] | 0, this.Dl = ot[7] | 0, this.Eh = ot[8] | 0, this.El = ot[9] | 0, this.Fh = ot[10] | 0, this.Fl = ot[11] | 0, this.Gh = ot[12] | 0, this.Gl = ot[13] | 0, this.Hh = ot[14] | 0, this.Hl = ot[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: u, Fh: l, Fl: f, Gh: p, Gl: h, Hh: g, Hl: y } = this;
    return [t, n, r, i, o, s, a, c, d, u, l, f, p, h, g, y];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, u, l, f, p, h, g, y) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = u | 0, this.Fh = l | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = g | 0, this.Hl = y | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      xr[x] = t.getUint32(n), kr[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const k = xr[x - 15] | 0, _ = kr[x - 15] | 0, $ = qi(k, _, 1) ^ qi(k, _, 8) ^ ph(k, _, 7), H = Wi(k, _, 1) ^ Wi(k, _, 8) ^ hh(k, _, 7), L = xr[x - 2] | 0, C = kr[x - 2] | 0, D = qi(L, C, 19) ^ Ea(L, C, 61) ^ ph(L, C, 6), F = Wi(L, C, 19) ^ Ia(L, C, 61) ^ hh(L, C, 6), T = mS(H, F, kr[x - 7], kr[x - 16]), I = bS(T, $, D, xr[x - 7], xr[x - 16]);
      xr[x] = I | 0, kr[x] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: u, Eh: l, El: f, Fh: p, Fl: h, Gh: g, Gl: y, Hh: m, Hl: b } = this;
    for (let x = 0; x < 80; x++) {
      const k = qi(l, f, 14) ^ qi(l, f, 18) ^ Ea(l, f, 41), _ = Wi(l, f, 14) ^ Wi(l, f, 18) ^ Ia(l, f, 41), $ = l & p ^ ~l & g, H = f & h ^ ~f & y, L = vS(b, _, H, AS[x], kr[x]), C = xS(L, m, k, $, _S[x], xr[x]), D = L | 0, F = qi(r, i, 28) ^ Ea(r, i, 34) ^ Ea(r, i, 39), T = Wi(r, i, 28) ^ Ia(r, i, 34) ^ Ia(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = g | 0, b = y | 0, g = p | 0, y = h | 0, p = l | 0, h = f | 0, { h: l, l: f } = $n(d | 0, u | 0, C | 0, D | 0), d = a | 0, u = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = wS(D, T, S);
      r = gS(v, C, F, I), i = v | 0;
    }
    ({ h: r, l: i } = $n(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = $n(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = $n(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l: u } = $n(this.Dh | 0, this.Dl | 0, d | 0, u | 0), { h: l, l: f } = $n(this.Eh | 0, this.El | 0, l | 0, f | 0), { h: p, l: h } = $n(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: y } = $n(this.Gh | 0, this.Gl | 0, g | 0, y | 0), { h: m, l: b } = $n(this.Hh | 0, this.Hl | 0, m | 0, b | 0), this.set(r, i, o, s, a, c, d, u, l, f, p, h, g, y, m, b);
  }
  roundClean() {
    Vr(xr, kr);
  }
  destroy() {
    Vr(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
};
const Gu = /* @__PURE__ */ Ku(() => new SS()), yh = /* @__PURE__ */ Ku(() => new ES());
let Qg = class extends Hg {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, Cg(t);
    const r = Mu(n);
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
    this.oHash.update(o), Vr(o);
  }
  update(t) {
    return kc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    kc(this), Tt(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const _c = (e, t, n) => new Qg(e, t).update(n).digest();
_c.create = (e, t) => new Qg(e, t);
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const _o = BigInt(0), fi = BigInt(1);
function Ac(e, t) {
  const n = t.negate();
  return e ? n : t;
}
function jd(e, t) {
  const n = Gg(e.Fp, t.map((r) => r.Z));
  return t.map((r, i) => e.fromAffine(r.toAffine(n[i])));
}
function em(e, t) {
  if (!Number.isSafeInteger(e) || e <= 0 || e > t)
    throw new Error("invalid window size, expected [1.." + t + "], got W=" + e);
}
function Vd(e, t) {
  em(e, t);
  const n = Math.ceil(t / e) + 1, r = 2 ** (e - 1), i = 2 ** e, o = Xs(e), s = BigInt(e);
  return { windows: n, windowSize: r, mask: o, maxNumber: i, shiftBy: s };
}
function wh(e, t, n) {
  const { windowSize: r, mask: i, maxNumber: o, shiftBy: s } = n;
  let a = Number(e & i), c = e >> s;
  a > r && (a -= o, c += fi);
  const d = t * r, u = d + Math.abs(a) - 1, l = a === 0, f = a < 0, p = t % 2 !== 0;
  return { nextN: c, offset: u, isZero: l, isNeg: f, isNegF: p, offsetF: d };
}
function IS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array expected");
  e.forEach((n, r) => {
    if (!(n instanceof t))
      throw new Error("invalid point at index " + r);
  });
}
function TS(e, t) {
  if (!Array.isArray(e))
    throw new Error("array of scalars expected");
  e.forEach((n, r) => {
    if (!t.isValid(n))
      throw new Error("invalid scalar at index " + r);
  });
}
const qd = /* @__PURE__ */ new WeakMap(), tm = /* @__PURE__ */ new WeakMap();
function Wd(e) {
  return tm.get(e) || 1;
}
function gh(e) {
  if (e !== _o)
    throw new Error("invalid wNAF");
}
class PS {
  // Parametrized with a given Point class (not individual point)
  constructor(t, n) {
    this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = n;
  }
  // non-const time multiplication ladder
  _unsafeLadder(t, n, r = this.ZERO) {
    let i = t;
    for (; n > _o; )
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
    const { windows: r, windowSize: i } = Vd(n, this.bits), o = [];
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
    const s = Vd(t, this.bits);
    for (let a = 0; a < s.windows; a++) {
      const { nextN: c, offset: d, isZero: u, isNeg: l, isNegF: f, offsetF: p } = wh(r, a, s);
      r = c, u ? o = o.add(Ac(f, n[p])) : i = i.add(Ac(l, n[d]));
    }
    return gh(r), { p: i, f: o };
  }
  /**
   * Implements ec unsafe (non const-time) multiplication using precomputed tables and w-ary non-adjacent form.
   * @param acc accumulator point to add result of multiplication
   * @returns point
   */
  wNAFUnsafe(t, n, r, i = this.ZERO) {
    const o = Vd(t, this.bits);
    for (let s = 0; s < o.windows && r !== _o; s++) {
      const { nextN: a, offset: c, isZero: d, isNeg: u } = wh(r, s, o);
      if (r = a, !d) {
        const l = n[c];
        i = i.add(u ? l.negate() : l);
      }
    }
    return gh(r), i;
  }
  getPrecomputes(t, n, r) {
    let i = qd.get(n);
    return i || (i = this.precomputeWindow(n, t), t !== 1 && (typeof r == "function" && (i = r(i)), qd.set(n, i))), i;
  }
  cached(t, n, r) {
    const i = Wd(t);
    return this.wNAF(i, this.getPrecomputes(i, t, r), n);
  }
  unsafe(t, n, r, i) {
    const o = Wd(t);
    return o === 1 ? this._unsafeLadder(t, n, i) : this.wNAFUnsafe(o, this.getPrecomputes(o, t, r), n, i);
  }
  // We calculate precomputes for elliptic curve point multiplication
  // using windowed method. This specifies window size and
  // stores precomputed values. Usually only base point would be precomputed.
  createCache(t, n) {
    em(n, this.bits), tm.set(t, n), qd.delete(t);
  }
  hasCache(t) {
    return Wd(t) !== 1;
  }
}
function OS(e, t, n, r) {
  let i = t, o = e.ZERO, s = e.ZERO;
  for (; n > _o || r > _o; )
    n & fi && (o = o.add(i)), r & fi && (s = s.add(i)), i = i.double(), n >>= fi, r >>= fi;
  return { p1: o, p2: s };
}
function BS(e, t, n, r) {
  IS(n, e), TS(r, t);
  const i = n.length, o = r.length;
  if (i !== o)
    throw new Error("arrays of points and scalars must have equal length");
  const s = e.ZERO, a = zg(BigInt(i));
  let c = 1;
  a > 12 ? c = a - 3 : a > 4 ? c = a - 2 : a > 0 && (c = 2);
  const d = Xs(c), u = new Array(Number(d) + 1).fill(s), l = Math.floor((t.BITS - 1) / c) * c;
  let f = s;
  for (let p = l; p >= 0; p -= c) {
    u.fill(s);
    for (let g = 0; g < o; g++) {
      const y = r[g], m = Number(y >> BigInt(p) & d);
      u[m] = u[m].add(n[g]);
    }
    let h = s;
    for (let g = u.length - 1, y = s; g > 0; g--)
      y = y.add(u[g]), h = h.add(y);
    if (f = f.add(h), p !== 0)
      for (let g = 0; g < c; g++)
        f = f.double();
  }
  return f;
}
function mh(e, t, n) {
  if (t) {
    if (t.ORDER !== e)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    return cS(t), t;
  } else
    return Js(e, { isLE: n });
}
function CS(e, t, n = {}, r) {
  if (r === void 0 && (r = e === "edwards"), !t || typeof t != "object")
    throw new Error(`expected valid ${e} CURVE object`);
  for (const c of ["p", "n", "h"]) {
    const d = t[c];
    if (!(typeof d == "bigint" && d > _o))
      throw new Error(`CURVE.${c} must be positive bigint`);
  }
  const i = mh(t.p, n.Fp, r), o = mh(t.n, n.Fn, r), a = ["Gx", "Gy", "a", "b"];
  for (const c of a)
    if (!i.isValid(t[c]))
      throw new Error(`CURVE.${c} must be valid field element of CURVE.Fp`);
  return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: i, Fn: o };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const bh = (e, t) => (e + (e >= 0 ? t : -t) / nm) / t;
function RS(e, t, n) {
  const [[r, i], [o, s]] = t, a = bh(s * e, n), c = bh(-i * e, n);
  let d = e - a * r - c * o, u = -a * i - c * s;
  const l = d < jn, f = u < jn;
  l && (d = -d), f && (u = -u);
  const p = Xs(Math.ceil(zg(n) / 2)) + uo;
  if (d < jn || d >= p || u < jn || u >= p)
    throw new Error("splitScalar (endomorphism): failed, k=" + e);
  return { k1neg: l, k1: d, k2neg: f, k2: u };
}
function Ll(e) {
  if (!["compact", "recovered", "der"].includes(e))
    throw new Error('Signature format must be "compact", "recovered", or "der"');
  return e;
}
function Gd(e, t) {
  const n = {};
  for (let r of Object.keys(t))
    n[r] = e[r] === void 0 ? t[r] : e[r];
  return Sc(n.lowS, "lowS"), Sc(n.prehash, "prehash"), n.format !== void 0 && Ll(n.format), n;
}
class $S extends Error {
  constructor(t = "") {
    super(t);
  }
}
const zn = {
  // asn.1 DER encoding utils
  Err: $S,
  // Basic building block is TLV (Tag-Length-Value)
  _tlv: {
    encode: (e, t) => {
      const { Err: n } = zn;
      if (e < 0 || e > 256)
        throw new n("tlv.encode: wrong tag");
      if (t.length & 1)
        throw new n("tlv.encode: unpadded data");
      const r = t.length / 2, i = _a(r);
      if (i.length / 2 & 128)
        throw new n("tlv.encode: long form length too big");
      const o = r > 127 ? _a(i.length / 2 | 128) : "";
      return _a(e) + o + i + t;
    },
    // v - value, l - left bytes (unparsed)
    decode(e, t) {
      const { Err: n } = zn;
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
        for (const u of d)
          s = s << 8 | u;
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
      const { Err: t } = zn;
      if (e < jn)
        throw new t("integer: negative integers are not allowed");
      let n = _a(e);
      if (Number.parseInt(n[0], 16) & 8 && (n = "00" + n), n.length & 1)
        throw new t("unexpected DER parsing assertion: unpadded hex");
      return n;
    },
    decode(e) {
      const { Err: t } = zn;
      if (e[0] & 128)
        throw new t("invalid signature integer: negative");
      if (e[0] === 0 && !(e[1] & 128))
        throw new t("invalid signature integer: unnecessary leading zero");
      return ud(e);
    }
  },
  toSig(e) {
    const { Err: t, _int: n, _tlv: r } = zn, i = vt("signature", e), { v: o, l: s } = r.decode(48, i);
    if (s.length)
      throw new t("invalid signature: left bytes after parsing");
    const { v: a, l: c } = r.decode(2, o), { v: d, l: u } = r.decode(2, c);
    if (u.length)
      throw new t("invalid signature: left bytes after parsing");
    return { r: n.decode(a), s: n.decode(d) };
  },
  hexFromSig(e) {
    const { _tlv: t, _int: n } = zn, r = t.encode(2, n.encode(e.r)), i = t.encode(2, n.encode(e.s)), o = r + i;
    return t.encode(48, o);
  }
}, jn = BigInt(0), uo = BigInt(1), nm = BigInt(2), Ta = BigInt(3), HS = BigInt(4);
function no(e, t) {
  const { BYTES: n } = e;
  let r;
  if (typeof t == "bigint")
    r = t;
  else {
    let i = vt("private key", t);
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
function US(e, t = {}) {
  const n = CS("weierstrass", e, t), { Fp: r, Fn: i } = n;
  let o = n.CURVE;
  const { h: s, n: a } = o;
  Vu(t, {}, {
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
  const d = im(r, i);
  function u() {
    if (!r.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function l(T, I, S) {
    const { x: v, y: A } = I.toAffine(), O = r.toBytes(v);
    if (Sc(S, "isCompressed"), S) {
      u();
      const E = !r.isOdd(A);
      return Ht(rm(E), O);
    } else
      return Ht(Uint8Array.of(4), O, r.toBytes(A));
  }
  function f(T) {
    li(T, void 0, "Point");
    const { publicKey: I, publicKeyUncompressed: S } = d, v = T.length, A = T[0], O = T.subarray(1);
    if (v === I && (A === 2 || A === 3)) {
      const E = r.fromBytes(O);
      if (!r.isValid(E))
        throw new Error("bad point: is not on curve, wrong x");
      const P = g(E);
      let B;
      try {
        B = r.sqrt(P);
      } catch (z) {
        const N = z instanceof Error ? ": " + z.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + N);
      }
      u();
      const R = r.isOdd(B);
      return (A & 1) === 1 !== R && (B = r.neg(B)), { x: E, y: B };
    } else if (v === S && A === 4) {
      const E = r.BYTES, P = r.fromBytes(O.subarray(0, E)), B = r.fromBytes(O.subarray(E, E * 2));
      if (!y(P, B))
        throw new Error("bad point: is not on curve");
      return { x: P, y: B };
    } else
      throw new Error(`bad point: got length ${v}, expected compressed=${I} or uncompressed=${S}`);
  }
  const p = t.toBytes || l, h = t.fromBytes || f;
  function g(T) {
    const I = r.sqr(T), S = r.mul(I, T);
    return r.add(r.add(S, r.mul(T, o.a)), o.b);
  }
  function y(T, I) {
    const S = r.sqr(I), v = g(T);
    return r.eql(S, v);
  }
  if (!y(o.Gx, o.Gy))
    throw new Error("bad curve params: generator point");
  const m = r.mul(r.pow(o.a, Ta), HS), b = r.mul(r.sqr(o.b), BigInt(27));
  if (r.is0(r.add(m, b)))
    throw new Error("bad curve params: a or b");
  function x(T, I, S = !1) {
    if (!r.isValid(I) || S && r.is0(I))
      throw new Error(`bad point coordinate ${T}`);
    return I;
  }
  function k(T) {
    if (!(T instanceof C))
      throw new Error("ProjectivePoint expected");
  }
  function _(T) {
    if (!c || !c.basises)
      throw new Error("no endo");
    return RS(T, c.basises, i.ORDER);
  }
  const $ = dh((T, I) => {
    const { X: S, Y: v, Z: A } = T;
    if (r.eql(A, r.ONE))
      return { x: S, y: v };
    const O = T.is0();
    I == null && (I = O ? r.ONE : r.inv(A));
    const E = r.mul(S, I), P = r.mul(v, I), B = r.mul(A, I);
    if (O)
      return { x: r.ZERO, y: r.ZERO };
    if (!r.eql(B, r.ONE))
      throw new Error("invZ was invalid");
    return { x: E, y: P };
  }), H = dh((T) => {
    if (T.is0()) {
      if (t.allowInfinityPoint && !r.is0(T.Y))
        return;
      throw new Error("bad point: ZERO");
    }
    const { x: I, y: S } = T.toAffine();
    if (!r.isValid(I) || !r.isValid(S))
      throw new Error("bad point: x or y not field elements");
    if (!y(I, S))
      throw new Error("bad point: equation left != right");
    if (!T.isTorsionFree())
      throw new Error("bad point: not in prime-order subgroup");
    return !0;
  });
  function L(T, I, S, v, A) {
    return S = new C(r.mul(S.X, T), S.Y, S.Z), I = Ac(v, I), S = Ac(A, S), I.add(S);
  }
  class C {
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(I, S, v) {
      this.X = x("x", I), this.Y = x("y", S, !0), this.Z = x("z", v), Object.freeze(this);
    }
    static CURVE() {
      return o;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(I) {
      const { x: S, y: v } = I || {};
      if (!I || !r.isValid(S) || !r.isValid(v))
        throw new Error("invalid affine point");
      if (I instanceof C)
        throw new Error("projective point not allowed");
      return r.is0(S) && r.is0(v) ? C.ZERO : new C(S, v, r.ONE);
    }
    static fromBytes(I) {
      const S = C.fromAffine(h(li(I, void 0, "point")));
      return S.assertValidity(), S;
    }
    static fromHex(I) {
      return C.fromBytes(vt("pointHex", I));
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
      return F.createCache(this, I), S || this.multiply(Ta), this;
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
      k(I);
      const { X: S, Y: v, Z: A } = this, { X: O, Y: E, Z: P } = I, B = r.eql(r.mul(S, P), r.mul(O, A)), R = r.eql(r.mul(v, P), r.mul(E, A));
      return B && R;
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
      const { a: I, b: S } = o, v = r.mul(S, Ta), { X: A, Y: O, Z: E } = this;
      let P = r.ZERO, B = r.ZERO, R = r.ZERO, U = r.mul(A, A), z = r.mul(O, O), N = r.mul(E, E), M = r.mul(A, O);
      return M = r.add(M, M), R = r.mul(A, E), R = r.add(R, R), P = r.mul(I, R), B = r.mul(v, N), B = r.add(P, B), P = r.sub(z, B), B = r.add(z, B), B = r.mul(P, B), P = r.mul(M, P), R = r.mul(v, R), N = r.mul(I, N), M = r.sub(U, N), M = r.mul(I, M), M = r.add(M, R), R = r.add(U, U), U = r.add(R, U), U = r.add(U, N), U = r.mul(U, M), B = r.add(B, U), N = r.mul(O, E), N = r.add(N, N), U = r.mul(N, M), P = r.sub(P, U), R = r.mul(N, z), R = r.add(R, R), R = r.add(R, R), new C(P, B, R);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(I) {
      k(I);
      const { X: S, Y: v, Z: A } = this, { X: O, Y: E, Z: P } = I;
      let B = r.ZERO, R = r.ZERO, U = r.ZERO;
      const z = o.a, N = r.mul(o.b, Ta);
      let M = r.mul(S, O), j = r.mul(v, E), W = r.mul(A, P), K = r.add(S, v), G = r.add(O, E);
      K = r.mul(K, G), G = r.add(M, j), K = r.sub(K, G), G = r.add(S, A);
      let Z = r.add(O, P);
      return G = r.mul(G, Z), Z = r.add(M, W), G = r.sub(G, Z), Z = r.add(v, A), B = r.add(E, P), Z = r.mul(Z, B), B = r.add(j, W), Z = r.sub(Z, B), U = r.mul(z, G), B = r.mul(N, W), U = r.add(B, U), B = r.sub(j, U), U = r.add(j, U), R = r.mul(B, U), j = r.add(M, M), j = r.add(j, M), W = r.mul(z, W), G = r.mul(N, G), j = r.add(j, W), W = r.sub(M, W), W = r.mul(z, W), G = r.add(G, W), M = r.mul(j, G), R = r.add(R, M), M = r.mul(Z, G), B = r.mul(K, B), B = r.sub(B, M), M = r.mul(K, j), U = r.mul(Z, U), U = r.add(U, M), new C(B, R, U);
    }
    subtract(I) {
      return this.add(I.negate());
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
    multiply(I) {
      const { endo: S } = t;
      if (!i.isValidNot0(I))
        throw new Error("invalid scalar: out of range");
      let v, A;
      const O = (E) => F.cached(this, E, (P) => jd(C, P));
      if (S) {
        const { k1neg: E, k1: P, k2neg: B, k2: R } = _(I), { p: U, f: z } = O(P), { p: N, f: M } = O(R);
        A = z.add(M), v = L(S.beta, U, N, E, B);
      } else {
        const { p: E, f: P } = O(I);
        v = E, A = P;
      }
      return jd(C, [v, A])[0];
    }
    /**
     * Non-constant-time multiplication. Uses double-and-add algorithm.
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(I) {
      const { endo: S } = t, v = this;
      if (!i.isValid(I))
        throw new Error("invalid scalar: out of range");
      if (I === jn || v.is0())
        return C.ZERO;
      if (I === uo)
        return v;
      if (F.hasCache(this))
        return this.multiply(I);
      if (S) {
        const { k1neg: A, k1: O, k2neg: E, k2: P } = _(I), { p1: B, p2: R } = OS(C, v, O, P);
        return L(S.beta, B, R, A, E);
      } else
        return F.unsafe(v, I);
    }
    multiplyAndAddUnsafe(I, S, v) {
      const A = this.multiplyUnsafe(S).add(I.multiplyUnsafe(v));
      return A.is0() ? void 0 : A;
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
      return s === uo ? !0 : I ? I(C, this) : F.unsafe(this, a).is0();
    }
    clearCofactor() {
      const { clearCofactor: I } = t;
      return s === uo ? this : I ? I(C, this) : this.multiplyUnsafe(s);
    }
    isSmallOrder() {
      return this.multiplyUnsafe(s).is0();
    }
    toBytes(I = !0) {
      return Sc(I, "isCompressed"), this.assertValidity(), p(C, this, I);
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
      return jd(C, I);
    }
    static msm(I, S) {
      return BS(C, i, I, S);
    }
    static fromPrivateKey(I) {
      return C.BASE.multiply(no(i, I));
    }
  }
  C.BASE = new C(o.Gx, o.Gy, r.ONE), C.ZERO = new C(r.ZERO, r.ONE, r.ZERO), C.Fp = r, C.Fn = i;
  const D = i.BITS, F = new PS(C, t.endo ? Math.ceil(D / 2) : D);
  return C.BASE.precompute(8), C;
}
function rm(e) {
  return Uint8Array.of(e ? 2 : 3);
}
function im(e, t) {
  return {
    secretKey: t.BYTES,
    publicKey: 1 + e.BYTES,
    publicKeyUncompressed: 1 + 2 * e.BYTES,
    publicKeyHasPrefix: !0,
    signature: 2 * t.BYTES
  };
}
function LS(e, t = {}) {
  const { Fn: n } = e, r = t.randomBytes || Ug, i = Object.assign(im(e.Fp, n), { seed: Xg(n.ORDER) });
  function o(p) {
    try {
      return !!no(n, p);
    } catch {
      return !1;
    }
  }
  function s(p, h) {
    const { publicKey: g, publicKeyUncompressed: y } = i;
    try {
      const m = p.length;
      return h === !0 && m !== g || h === !1 && m !== y ? !1 : !!e.fromBytes(p);
    } catch {
      return !1;
    }
  }
  function a(p = r(i.seed)) {
    return lS(li(p, i.seed, "seed"), n.ORDER);
  }
  function c(p, h = !0) {
    return e.BASE.multiply(no(n, p)).toBytes(h);
  }
  function d(p) {
    const h = a(p);
    return { secretKey: h, publicKey: c(h) };
  }
  function u(p) {
    if (typeof p == "bigint")
      return !1;
    if (p instanceof e)
      return !0;
    const { secretKey: h, publicKey: g, publicKeyUncompressed: y } = i;
    if (n.allowedLengths || h === g)
      return;
    const m = vt("key", p).length;
    return m === g || m === y;
  }
  function l(p, h, g = !0) {
    if (u(p) === !0)
      throw new Error("first arg must be private key");
    if (u(h) === !1)
      throw new Error("second arg must be public key");
    const y = no(n, p);
    return e.fromHex(h).multiply(y).toBytes(g);
  }
  return Object.freeze({ getPublicKey: c, getSharedSecret: l, keygen: d, Point: e, utils: {
    isValidSecretKey: o,
    isValidPublicKey: s,
    randomSecretKey: a,
    // TODO: remove
    isValidPrivateKey: o,
    randomPrivateKey: a,
    normPrivateKeyToScalar: (p) => no(n, p),
    precompute(p = 8, h = e.BASE) {
      return h.precompute(p, !1);
    }
  }, lengths: i });
}
function NS(e, t, n = {}) {
  Cg(t), Vu(n, {}, {
    hmac: "function",
    lowS: "boolean",
    randomBytes: "function",
    bits2int: "function",
    bits2int_modN: "function"
  });
  const r = n.randomBytes || Ug, i = n.hmac || ((S, ...v) => _c(t, S, Ht(...v))), { Fp: o, Fn: s } = e, { ORDER: a, BITS: c } = s, { keygen: d, getPublicKey: u, getSharedSecret: l, utils: f, lengths: p } = LS(e, n), h = {
    prehash: !1,
    lowS: typeof n.lowS == "boolean" ? n.lowS : !1,
    format: void 0,
    //'compact' as ECDSASigFormat,
    extraEntropy: !1
  }, g = "compact";
  function y(S) {
    const v = a >> uo;
    return S > v;
  }
  function m(S, v) {
    if (!s.isValidNot0(v))
      throw new Error(`invalid signature ${S}: out of range 1..Point.Fn.ORDER`);
    return v;
  }
  function b(S, v) {
    Ll(v);
    const A = p.signature, O = v === "compact" ? A : v === "recovered" ? A + 1 : void 0;
    return li(S, O, `${v} signature`);
  }
  class x {
    constructor(v, A, O) {
      this.r = m("r", v), this.s = m("s", A), O != null && (this.recovery = O), Object.freeze(this);
    }
    static fromBytes(v, A = g) {
      b(v, A);
      let O;
      if (A === "der") {
        const { r: R, s: U } = zn.toSig(li(v));
        return new x(R, U);
      }
      A === "recovered" && (O = v[0], A = "compact", v = v.subarray(1));
      const E = s.BYTES, P = v.subarray(0, E), B = v.subarray(E, E * 2);
      return new x(s.fromBytes(P), s.fromBytes(B), O);
    }
    static fromHex(v, A) {
      return this.fromBytes(Ts(v), A);
    }
    addRecoveryBit(v) {
      return new x(this.r, this.s, v);
    }
    recoverPublicKey(v) {
      const A = o.ORDER, { r: O, s: E, recovery: P } = this;
      if (P == null || ![0, 1, 2, 3].includes(P))
        throw new Error("recovery id invalid");
      if (a * nm < A && P > 1)
        throw new Error("recovery id is ambiguous for h>1 curve");
      const R = P === 2 || P === 3 ? O + a : O;
      if (!o.isValid(R))
        throw new Error("recovery id 2 or 3 invalid");
      const U = o.toBytes(R), z = e.fromBytes(Ht(rm((P & 1) === 0), U)), N = s.inv(R), M = _(vt("msgHash", v)), j = s.create(-M * N), W = s.create(E * N), K = e.BASE.multiplyUnsafe(j).add(z.multiplyUnsafe(W));
      if (K.is0())
        throw new Error("point at infinify");
      return K.assertValidity(), K;
    }
    // Signatures should be low-s, to prevent malleability.
    hasHighS() {
      return y(this.s);
    }
    toBytes(v = g) {
      if (Ll(v), v === "der")
        return Ts(zn.hexFromSig(this));
      const A = s.toBytes(this.r), O = s.toBytes(this.s);
      if (v === "recovered") {
        if (this.recovery == null)
          throw new Error("recovery bit must be present");
        return Ht(Uint8Array.of(this.recovery), A, O);
      }
      return Ht(A, O);
    }
    toHex(v) {
      return bi(this.toBytes(v));
    }
    // TODO: remove
    assertValidity() {
    }
    static fromCompact(v) {
      return x.fromBytes(vt("sig", v), "compact");
    }
    static fromDER(v) {
      return x.fromBytes(vt("sig", v), "der");
    }
    normalizeS() {
      return this.hasHighS() ? new x(this.r, s.neg(this.s), this.recovery) : this;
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
  const k = n.bits2int || function(v) {
    if (v.length > 8192)
      throw new Error("input is too large");
    const A = ud(v), O = v.length * 8 - c;
    return O > 0 ? A >> BigInt(O) : A;
  }, _ = n.bits2int_modN || function(v) {
    return s.create(k(v));
  }, $ = Xs(c);
  function H(S) {
    return eS("num < 2^" + c, S, jn, $), s.toBytes(S);
  }
  function L(S, v) {
    return li(S, void 0, "message"), v ? li(t(S), void 0, "prehashed message") : S;
  }
  function C(S, v, A) {
    if (["recovered", "canonical"].some((j) => j in A))
      throw new Error("sign() legacy options not supported");
    const { lowS: O, prehash: E, extraEntropy: P } = Gd(A, h);
    S = L(S, E);
    const B = _(S), R = no(s, v), U = [H(R), H(B)];
    if (P != null && P !== !1) {
      const j = P === !0 ? r(p.secretKey) : P;
      U.push(vt("extraEntropy", j));
    }
    const z = Ht(...U), N = B;
    function M(j) {
      const W = k(j);
      if (!s.isValidNot0(W))
        return;
      const K = s.inv(W), G = e.BASE.multiply(W).toAffine(), Z = s.create(G.x);
      if (Z === jn)
        return;
      const ce = s.create(K * s.create(N + Z * R));
      if (ce === jn)
        return;
      let se = (G.x === Z ? 0 : 2) | Number(G.y & uo), Ue = ce;
      return O && y(ce) && (Ue = s.neg(ce), se ^= 1), new x(Z, Ue, se);
    }
    return { seed: z, k2sig: M };
  }
  function D(S, v, A = {}) {
    S = vt("message", S);
    const { seed: O, k2sig: E } = C(S, v, A);
    return tS(t.outputLen, s.BYTES, i)(O, E);
  }
  function F(S) {
    let v;
    const A = typeof S == "string" || ld(S), O = !A && S !== null && typeof S == "object" && typeof S.r == "bigint" && typeof S.s == "bigint";
    if (!A && !O)
      throw new Error("invalid signature, expected Uint8Array, hex string or Signature instance");
    if (O)
      v = new x(S.r, S.s);
    else if (A) {
      try {
        v = x.fromBytes(vt("sig", S), "der");
      } catch (E) {
        if (!(E instanceof zn.Err))
          throw E;
      }
      if (!v)
        try {
          v = x.fromBytes(vt("sig", S), "compact");
        } catch {
          return !1;
        }
    }
    return v || !1;
  }
  function T(S, v, A, O = {}) {
    const { lowS: E, prehash: P, format: B } = Gd(O, h);
    if (A = vt("publicKey", A), v = L(vt("message", v), P), "strict" in O)
      throw new Error("options.strict was renamed to lowS");
    const R = B === void 0 ? F(S) : x.fromBytes(vt("sig", S), B);
    if (R === !1)
      return !1;
    try {
      const U = e.fromBytes(A);
      if (E && R.hasHighS())
        return !1;
      const { r: z, s: N } = R, M = _(v), j = s.inv(N), W = s.create(M * j), K = s.create(z * j), G = e.BASE.multiplyUnsafe(W).add(U.multiplyUnsafe(K));
      return G.is0() ? !1 : s.create(G.x) === z;
    } catch {
      return !1;
    }
  }
  function I(S, v, A = {}) {
    const { prehash: O } = Gd(A, h);
    return v = L(v, O), x.fromBytes(S, "recovered").recoverPublicKey(v).toBytes();
  }
  return Object.freeze({
    keygen: d,
    getPublicKey: u,
    getSharedSecret: l,
    utils: f,
    lengths: p,
    Point: e,
    sign: D,
    verify: T,
    recoverPublicKey: I,
    Signature: x,
    hash: t
  });
}
function DS(e) {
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
  const i = Js(t.n, {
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
function zS(e) {
  const { CURVE: t, curveOpts: n } = DS(e), r = {
    hmac: e.hmac,
    randomBytes: e.randomBytes,
    lowS: e.lowS,
    bits2int: e.bits2int,
    bits2int_modN: e.bits2int_modN
  };
  return { CURVE: t, curveOpts: n, hash: e.hash, ecdsaOpts: r };
}
function MS(e, t) {
  const n = t.Point;
  return Object.assign({}, t, {
    ProjectivePoint: n,
    CURVE: Object.assign({}, e, Zg(n.Fn.ORDER, n.Fn.BITS))
  });
}
function KS(e) {
  const { CURVE: t, curveOpts: n, hash: r, ecdsaOpts: i } = zS(e), o = US(t, n), s = NS(o, r, i);
  return MS(e, s);
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function FS(e, t) {
  const n = (r) => KS({ ...e, hash: r });
  return { ...n(t), create: n };
}
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
const Zu = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
}, jS = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
}, vh = /* @__PURE__ */ BigInt(2);
function VS(e) {
  const t = Zu.p, n = BigInt(3), r = BigInt(6), i = BigInt(11), o = BigInt(22), s = BigInt(23), a = BigInt(44), c = BigInt(88), d = e * e * e % t, u = d * d * e % t, l = Bt(u, n, t) * u % t, f = Bt(l, n, t) * u % t, p = Bt(f, vh, t) * d % t, h = Bt(p, i, t) * p % t, g = Bt(h, o, t) * h % t, y = Bt(g, a, t) * g % t, m = Bt(y, c, t) * y % t, b = Bt(m, a, t) * g % t, x = Bt(b, n, t) * u % t, k = Bt(x, s, t) * h % t, _ = Bt(k, r, t) * d % t, $ = Bt(_, vh, t);
  if (!Nl.eql(Nl.sqr($), e))
    throw new Error("Cannot find square root");
  return $;
}
const Nl = Js(Zu.p, { sqrt: VS }), Ln = FS({ ...Zu, Fp: Nl, lowS: !0, endo: jS }, Gu), qS = /* @__PURE__ */ Uint8Array.from([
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
]), om = Uint8Array.from(new Array(16).fill(0).map((e, t) => t)), WS = om.map((e) => (9 * e + 5) % 16), sm = /* @__PURE__ */ (() => {
  const n = [[om], [WS]];
  for (let r = 0; r < 4; r++)
    for (let i of n)
      i.push(i[r].map((o) => qS[o]));
  return n;
})(), am = sm[0], cm = sm[1], dm = /* @__PURE__ */ [
  [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8],
  [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7],
  [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9],
  [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6],
  [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]
].map((e) => Uint8Array.from(e)), GS = /* @__PURE__ */ am.map((e, t) => e.map((n) => dm[t][n])), ZS = /* @__PURE__ */ cm.map((e, t) => e.map((n) => dm[t][n])), YS = /* @__PURE__ */ Uint32Array.from([
  0,
  1518500249,
  1859775393,
  2400959708,
  2840853838
]), XS = /* @__PURE__ */ Uint32Array.from([
  1352829926,
  1548603684,
  1836072691,
  2053994217,
  0
]);
function xh(e, t, n, r) {
  return e === 0 ? t ^ n ^ r : e === 1 ? t & n | ~t & r : e === 2 ? (t | ~n) ^ r : e === 3 ? t & r | n & ~r : t ^ (n | ~r);
}
const Pa = /* @__PURE__ */ new Uint32Array(16);
class JS extends Wu {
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
      Pa[p] = t.getUint32(n, !0);
    let r = this.h0 | 0, i = r, o = this.h1 | 0, s = o, a = this.h2 | 0, c = a, d = this.h3 | 0, u = d, l = this.h4 | 0, f = l;
    for (let p = 0; p < 5; p++) {
      const h = 4 - p, g = YS[p], y = XS[p], m = am[p], b = cm[p], x = GS[p], k = ZS[p];
      for (let _ = 0; _ < 16; _++) {
        const $ = Sa(r + xh(p, o, a, d) + Pa[m[_]] + g, x[_]) + l | 0;
        r = l, l = d, d = Sa(a, 10) | 0, a = o, o = $;
      }
      for (let _ = 0; _ < 16; _++) {
        const $ = Sa(i + xh(h, s, c, u) + Pa[b[_]] + y, k[_]) + f | 0;
        i = f, f = u, u = Sa(c, 10) | 0, c = s, s = $;
      }
    }
    this.set(this.h1 + a + u | 0, this.h2 + d + f | 0, this.h3 + l + i | 0, this.h4 + r + s | 0, this.h0 + o + c | 0);
  }
  roundClean() {
    Vr(Pa);
  }
  destroy() {
    this.destroyed = !0, Vr(this.buffer), this.set(0, 0, 0, 0, 0);
  }
}
const QS = /* @__PURE__ */ Ku(() => new JS());
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function Ps(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function lm(e, t) {
  return Array.isArray(t) ? t.length === 0 ? !0 : e ? t.every((n) => typeof n == "string") : t.every((n) => Number.isSafeInteger(n)) : !1;
}
function um(e) {
  if (typeof e != "function")
    throw new Error("function expected");
  return !0;
}
function Ao(e, t) {
  if (typeof t != "string")
    throw new Error(`${e}: string expected`);
  return !0;
}
function Ko(e) {
  if (!Number.isSafeInteger(e))
    throw new Error(`invalid integer: ${e}`);
}
function Ec(e) {
  if (!Array.isArray(e))
    throw new Error("array expected");
}
function Ic(e, t) {
  if (!lm(!0, t))
    throw new Error(`${e}: array of strings expected`);
}
function Yu(e, t) {
  if (!lm(!1, t))
    throw new Error(`${e}: array of numbers expected`);
}
// @__NO_SIDE_EFFECTS__
function fd(...e) {
  const t = (o) => o, n = (o, s) => (a) => o(s(a)), r = e.map((o) => o.encode).reduceRight(n, t), i = e.map((o) => o.decode).reduce(n, t);
  return { encode: r, decode: i };
}
// @__NO_SIDE_EFFECTS__
function Xu(e) {
  const t = typeof e == "string" ? e.split("") : e, n = t.length;
  Ic("alphabet", t);
  const r = new Map(t.map((i, o) => [i, o]));
  return {
    encode: (i) => (Ec(i), i.map((o) => {
      if (!Number.isSafeInteger(o) || o < 0 || o >= n)
        throw new Error(`alphabet.encode: digit index outside alphabet "${o}". Allowed: ${e}`);
      return t[o];
    })),
    decode: (i) => (Ec(i), i.map((o) => {
      Ao("alphabet.decode", o);
      const s = r.get(o);
      if (s === void 0)
        throw new Error(`Unknown letter: "${o}". Allowed: ${e}`);
      return s;
    }))
  };
}
// @__NO_SIDE_EFFECTS__
function Ju(e = "") {
  return Ao("join", e), {
    encode: (t) => (Ic("join.decode", t), t.join(e)),
    decode: (t) => (Ao("join.decode", t), t.split(e))
  };
}
// @__NO_SIDE_EFFECTS__
function e_(e, t = "=") {
  return Ko(e), Ao("padding", t), {
    encode(n) {
      for (Ic("padding.encode", n); n.length * e % 8; )
        n.push(t);
      return n;
    },
    decode(n) {
      Ic("padding.decode", n);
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
function Dl(e, t, n) {
  if (t < 2)
    throw new Error(`convertRadix: invalid from=${t}, base cannot be less than 2`);
  if (n < 2)
    throw new Error(`convertRadix: invalid to=${n}, base cannot be less than 2`);
  if (Ec(e), !e.length)
    return [];
  let r = 0;
  const i = [], o = Array.from(e, (a) => {
    if (Ko(a), a < 0 || a >= t)
      throw new Error(`invalid integer: ${a}`);
    return a;
  }), s = o.length;
  for (; ; ) {
    let a = 0, c = !0;
    for (let d = r; d < s; d++) {
      const u = o[d], l = t * a, f = l + u;
      if (!Number.isSafeInteger(f) || l / t !== a || f - u !== l)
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
const fm = (e, t) => t === 0 ? e : fm(t, e % t), Tc = /* @__NO_SIDE_EFFECTS__ */ (e, t) => e + (t - fm(e, t)), ic = /* @__PURE__ */ (() => {
  let e = [];
  for (let t = 0; t < 40; t++)
    e.push(2 ** t);
  return e;
})();
function Pc(e, t, n, r) {
  if (Ec(e), t <= 0 || t > 32)
    throw new Error(`convertRadix2: wrong from=${t}`);
  if (n <= 0 || n > 32)
    throw new Error(`convertRadix2: wrong to=${n}`);
  if (/* @__PURE__ */ Tc(t, n) > 32)
    throw new Error(`convertRadix2: carry overflow from=${t} to=${n} carryBits=${/* @__PURE__ */ Tc(t, n)}`);
  let i = 0, o = 0;
  const s = ic[t], a = ic[n] - 1, c = [];
  for (const d of e) {
    if (Ko(d), d >= s)
      throw new Error(`convertRadix2: invalid data word=${d} from=${t}`);
    if (i = i << t | d, o + t > 32)
      throw new Error(`convertRadix2: carry overflow pos=${o} from=${t}`);
    for (o += t; o >= n; o -= n)
      c.push((i >> o - n & a) >>> 0);
    const u = ic[o];
    if (u === void 0)
      throw new Error("invalid carry");
    i &= u - 1;
  }
  if (i = i << n - o & a, !r && o >= t)
    throw new Error("Excess padding");
  if (!r && i > 0)
    throw new Error(`Non-zero padding: ${i}`);
  return r && o > 0 && c.push(i >>> 0), c;
}
// @__NO_SIDE_EFFECTS__
function pm(e) {
  Ko(e);
  const t = 2 ** 8;
  return {
    encode: (n) => {
      if (!Ps(n))
        throw new Error("radix.encode input should be Uint8Array");
      return Dl(Array.from(n), t, e);
    },
    decode: (n) => (Yu("radix.decode", n), Uint8Array.from(Dl(n, e, t)))
  };
}
// @__NO_SIDE_EFFECTS__
function hm(e, t = !1) {
  if (Ko(e), e <= 0 || e > 32)
    throw new Error("radix2: bits should be in (0..32]");
  if (/* @__PURE__ */ Tc(8, e) > 32 || /* @__PURE__ */ Tc(e, 8) > 32)
    throw new Error("radix2: carry overflow");
  return {
    encode: (n) => {
      if (!Ps(n))
        throw new Error("radix2.encode input should be Uint8Array");
      return Pc(Array.from(n), 8, e, !t);
    },
    decode: (n) => (Yu("radix2.decode", n), Uint8Array.from(Pc(n, e, 8, t)))
  };
}
function kh(e) {
  return um(e), function(...t) {
    try {
      return e.apply(null, t);
    } catch {
    }
  };
}
function ym(e, t) {
  return Ko(e), um(t), {
    encode(n) {
      if (!Ps(n))
        throw new Error("checksum.encode: input should be Uint8Array");
      const r = t(n).slice(0, e), i = new Uint8Array(n.length + e);
      return i.set(n), i.set(r, n.length), i;
    },
    decode(n) {
      if (!Ps(n))
        throw new Error("checksum.decode: input should be Uint8Array");
      const r = n.slice(0, -e), i = n.slice(-e), o = t(r).slice(0, e);
      for (let s = 0; s < e; s++)
        if (o[s] !== i[s])
          throw new Error("Invalid checksum");
      return r;
    }
  };
}
const Oa = {
  alphabet: Xu,
  chain: fd,
  checksum: ym,
  convertRadix: Dl,
  convertRadix2: Pc,
  radix: pm,
  radix2: hm,
  join: Ju,
  padding: e_
}, t_ = /* @__NO_SIDE_EFFECTS__ */ (e) => /* @__PURE__ */ fd(/* @__PURE__ */ pm(58), /* @__PURE__ */ Xu(e), /* @__PURE__ */ Ju("")), wm = /* @__PURE__ */ t_("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"), gm = (e) => /* @__PURE__ */ fd(ym(4, (t) => e(e(t))), wm), n_ = gm, zl = /* @__PURE__ */ fd(/* @__PURE__ */ Xu("qpzry9x8gf2tvdw0s3jn54khce6mua7l"), /* @__PURE__ */ Ju("")), Sh = [996825010, 642813549, 513874426, 1027748829, 705979059];
function es(e) {
  const t = e >> 25;
  let n = (e & 33554431) << 5;
  for (let r = 0; r < Sh.length; r++)
    (t >> r & 1) === 1 && (n ^= Sh[r]);
  return n;
}
function _h(e, t, n = 1) {
  const r = e.length;
  let i = 1;
  for (let o = 0; o < r; o++) {
    const s = e.charCodeAt(o);
    if (s < 33 || s > 126)
      throw new Error(`Invalid prefix (${e})`);
    i = es(i) ^ s >> 5;
  }
  i = es(i);
  for (let o = 0; o < r; o++)
    i = es(i) ^ e.charCodeAt(o) & 31;
  for (let o of t)
    i = es(i) ^ o;
  for (let o = 0; o < 6; o++)
    i = es(i);
  return i ^= n, zl.encode(Pc([i % ic[30]], 30, 5, !1));
}
// @__NO_SIDE_EFFECTS__
function mm(e) {
  const t = e === "bech32" ? 1 : 734539939, n = /* @__PURE__ */ hm(5), r = n.decode, i = n.encode, o = kh(r);
  function s(l, f, p = 90) {
    Ao("bech32.encode prefix", l), Ps(f) && (f = Array.from(f)), Yu("bech32.encode", f);
    const h = l.length;
    if (h === 0)
      throw new TypeError(`Invalid prefix length ${h}`);
    const g = h + 7 + f.length;
    if (p !== !1 && g > p)
      throw new TypeError(`Length ${g} exceeds limit ${p}`);
    const y = l.toLowerCase(), m = _h(y, f, t);
    return `${y}1${zl.encode(f)}${m}`;
  }
  function a(l, f = 90) {
    Ao("bech32.decode input", l);
    const p = l.length;
    if (p < 8 || f !== !1 && p > f)
      throw new TypeError(`invalid string length: ${p} (${l}). Expected (8..${f})`);
    const h = l.toLowerCase();
    if (l !== h && l !== l.toUpperCase())
      throw new Error("String must be lowercase or uppercase");
    const g = h.lastIndexOf("1");
    if (g === 0 || g === -1)
      throw new Error('Letter "1" must be present between prefix and data only');
    const y = h.slice(0, g), m = h.slice(g + 1);
    if (m.length < 6)
      throw new Error("Data must be at least 6 characters long");
    const b = zl.decode(m).slice(0, -6), x = _h(y, b, t);
    if (!m.endsWith(x))
      throw new Error(`Invalid checksum in ${l}: expected "${x}"`);
    return { prefix: y, words: b };
  }
  const c = kh(a);
  function d(l) {
    const { prefix: f, words: p } = a(l, !1);
    return { prefix: f, words: p, bytes: r(p) };
  }
  function u(l, f) {
    return s(l, i(f));
  }
  return {
    encode: s,
    decode: a,
    encodeFromBytes: u,
    decodeToBytes: d,
    decodeUnsafe: c,
    fromWords: r,
    fromWordsUnsafe: o,
    toWords: i
  };
}
const Ah = /* @__PURE__ */ mm("bech32"), Eh = /* @__PURE__ */ mm("bech32m");
/*! scure-bip32 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const Ba = Ln.ProjectivePoint, Zd = gm(Gu);
function Ih(e) {
  Tt(e);
  const t = e.length === 0 ? "0" : bi(e);
  return BigInt("0x" + t);
}
function r_(e) {
  if (typeof e != "bigint")
    throw new Error("bigint expected");
  return Ts(e.toString(16).padStart(64, "0"));
}
const i_ = $g("Bitcoin seed"), Yd = { private: 76066276, public: 76067358 }, Xd = 2147483648, o_ = (e) => QS(Gu(e)), s_ = (e) => lo(e).getUint32(0, !1), Ca = (e) => {
  if (!Number.isSafeInteger(e) || e < 0 || e > 2 ** 32 - 1)
    throw new Error("invalid number, should be from 0 to 2**32-1, got " + e);
  const t = new Uint8Array(4);
  return lo(t).setUint32(0, e, !1), t;
};
class Br {
  get fingerprint() {
    if (!this.pubHash)
      throw new Error("No publicKey set!");
    return s_(this.pubHash);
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
    return Zd.encode(this.serialize(this.versions.private, Ht(new Uint8Array([0]), t)));
  }
  get publicExtendedKey() {
    if (!this.pubKey)
      throw new Error("No public key");
    return Zd.encode(this.serialize(this.versions.public, this.pubKey));
  }
  static fromMasterSeed(t, n = Yd) {
    if (Tt(t), 8 * t.length < 128 || 8 * t.length > 512)
      throw new Error("HDKey: seed length must be between 128 and 512 bits; 256 bits is advised, got " + t.length);
    const r = _c(yh, i_, t);
    return new Br({
      versions: n,
      chainCode: r.slice(32),
      privateKey: r.slice(0, 32)
    });
  }
  static fromExtendedKey(t, n = Yd) {
    const r = Zd.decode(t), i = lo(r), o = i.getUint32(0, !1), s = {
      versions: n,
      depth: r[4],
      parentFingerprint: i.getUint32(5, !1),
      index: i.getUint32(9, !1),
      chainCode: r.slice(13, 45)
    }, a = r.slice(45), c = a[0] === 0;
    if (o !== n[c ? "private" : "public"])
      throw new Error("Version mismatch");
    return c ? new Br({ ...s, privateKey: a.slice(1) }) : new Br({ ...s, publicKey: a });
  }
  static fromJSON(t) {
    return Br.fromExtendedKey(t.xpriv);
  }
  constructor(t) {
    if (this.depth = 0, this.index = 0, this.chainCode = null, this.parentFingerprint = 0, !t || typeof t != "object")
      throw new Error("HDKey.constructor must not be called directly");
    if (this.versions = t.versions || Yd, this.depth = t.depth || 0, this.chainCode = t.chainCode || null, this.index = t.index || 0, this.parentFingerprint = t.parentFingerprint || 0, !this.depth && (this.parentFingerprint || this.index))
      throw new Error("HDKey: zero depth with non-zero index/parent fingerprint");
    if (t.publicKey && t.privateKey)
      throw new Error("HDKey: publicKey and privateKey at same time.");
    if (t.privateKey) {
      if (!Ln.utils.isValidPrivateKey(t.privateKey))
        throw new Error("Invalid private key");
      this.privKey = typeof t.privateKey == "bigint" ? t.privateKey : Ih(t.privateKey), this.privKeyBytes = r_(this.privKey), this.pubKey = Ln.getPublicKey(t.privateKey, !0);
    } else if (t.publicKey)
      this.pubKey = Ba.fromHex(t.publicKey).toRawBytes(!0);
    else
      throw new Error("HDKey: no public or private key provided");
    this.pubHash = o_(this.pubKey);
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
      if (!Number.isSafeInteger(a) || a >= Xd)
        throw new Error("Invalid index");
      o[2] === "'" && (a += Xd), r = r.deriveChild(a);
    }
    return r;
  }
  deriveChild(t) {
    if (!this.pubKey || !this.chainCode)
      throw new Error("No publicKey or chainCode set");
    let n = Ca(t);
    if (t >= Xd) {
      const a = this.privateKey;
      if (!a)
        throw new Error("Could not derive hardened child key");
      n = Ht(new Uint8Array([0]), a, n);
    } else
      n = Ht(this.pubKey, n);
    const r = _c(yh, this.chainCode, n), i = Ih(r.slice(0, 32)), o = r.slice(32);
    if (!Ln.utils.isValidPrivateKey(i))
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
        const a = $t(this.privKey + i, Ln.CURVE.n);
        if (!Ln.utils.isValidPrivateKey(a))
          throw new Error("The tweak was out of range or the resulted private key is invalid");
        s.privateKey = a;
      } else {
        const a = Ba.fromHex(this.pubKey).add(Ba.fromPrivateKey(i));
        if (a.equals(Ba.ZERO))
          throw new Error("The tweak was equal to negative P, which made the result key invalid");
        s.publicKey = a.toRawBytes(!0);
      }
      return new Br(s);
    } catch {
      return this.deriveChild(t + 1);
    }
  }
  sign(t) {
    if (!this.privateKey)
      throw new Error("No privateKey set!");
    return Tt(t, 32), Ln.sign(t, this.privKey).toCompactRawBytes();
  }
  verify(t, n) {
    if (Tt(t, 32), Tt(n, 64), !this.publicKey)
      throw new Error("No publicKey set!");
    let r;
    try {
      r = Ln.Signature.fromCompact(n);
    } catch {
      return !1;
    }
    return Ln.verify(r, t, this.publicKey);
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
    return Tt(n, 33), Ht(Ca(t), new Uint8Array([this.depth]), Ca(this.parentFingerprint), Ca(this.index), this.chainCode, n);
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function a_(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ms(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function Fo(e, ...t) {
  if (!a_(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function bm(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  ms(e.outputLen), ms(e.blockLen);
}
function Oc(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function c_(e, t) {
  Fo(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function Ei(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function oc(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function un(e, t) {
  return e << 32 - t | e >>> t;
}
function vm(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Qu(e) {
  return typeof e == "string" && (e = vm(e)), Fo(e), e;
}
function Th(e) {
  return typeof e == "string" && (e = vm(e)), Fo(e), e;
}
function d_(e, t) {
  if (t !== void 0 && {}.toString.call(t) !== "[object Object]")
    throw new Error("options should be object or undefined");
  return Object.assign(e, t);
}
let xm = class {
};
function km(e) {
  const t = (r) => e().update(Qu(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
class Sm extends xm {
  constructor(t, n) {
    super(), this.finished = !1, this.destroyed = !1, bm(t);
    const r = Qu(n);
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
    this.oHash.update(o), Ei(o);
  }
  update(t) {
    return Oc(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    Oc(this), Fo(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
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
const _m = (e, t, n) => new Sm(e, t).update(n).digest();
_m.create = (e, t) => new Sm(e, t);
function l_(e, t, n, r) {
  bm(e);
  const i = d_({ dkLen: 32, asyncTick: 10 }, r), { c: o, dkLen: s, asyncTick: a } = i;
  if (ms(o), ms(s), ms(a), o < 1)
    throw new Error("iterations (c) should be >= 1");
  const c = Th(t), d = Th(n), u = new Uint8Array(s), l = _m.create(e, c), f = l._cloneInto().update(d);
  return { c: o, dkLen: s, asyncTick: a, DK: u, PRF: l, PRFSalt: f };
}
function u_(e, t, n, r, i) {
  return e.destroy(), t.destroy(), r && r.destroy(), Ei(i), n;
}
function f_(e, t, n, r) {
  const { c: i, dkLen: o, DK: s, PRF: a, PRFSalt: c } = l_(e, t, n, r);
  let d;
  const u = new Uint8Array(4), l = oc(u), f = new Uint8Array(a.outputLen);
  for (let p = 1, h = 0; h < o; p++, h += a.outputLen) {
    const g = s.subarray(h, h + a.outputLen);
    l.setInt32(0, p, !1), (d = c._cloneInto(d)).update(u).digestInto(f), g.set(f.subarray(0, g.length));
    for (let y = 1; y < i; y++) {
      a._cloneInto(d).update(f).digestInto(f);
      for (let m = 0; m < g.length; m++)
        g[m] ^= f[m];
    }
  }
  return u_(a, c, s, d, f);
}
function p_(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function h_(e, t, n) {
  return e & t ^ ~e & n;
}
function y_(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
let Am = class extends xm {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = oc(this.buffer);
  }
  update(t) {
    Oc(this), t = Qu(t), Fo(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = oc(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Oc(this), c_(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Ei(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let l = s; l < i; l++)
      n[l] = 0;
    p_(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = oc(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, u = this.get();
    if (d > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let l = 0; l < d; l++)
      a.setUint32(4 * l, u[l], o);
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
const Sr = /* @__PURE__ */ Uint32Array.from([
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
]), Ra = /* @__PURE__ */ BigInt(2 ** 32 - 1), Ph = /* @__PURE__ */ BigInt(32);
function w_(e, t = !1) {
  return t ? { h: Number(e & Ra), l: Number(e >> Ph & Ra) } : { h: Number(e >> Ph & Ra) | 0, l: Number(e & Ra) | 0 };
}
function g_(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = w_(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const Oh = (e, t, n) => e >>> n, Bh = (e, t, n) => e << 32 - n | t >>> n, Gi = (e, t, n) => e >>> n | t << 32 - n, Zi = (e, t, n) => e << 32 - n | t >>> n, $a = (e, t, n) => e << 64 - n | t >>> n - 32, Ha = (e, t, n) => e >>> n - 32 | t << 64 - n;
function Hn(e, t, n, r) {
  const i = (t >>> 0) + (r >>> 0);
  return { h: e + n + (i / 2 ** 32 | 0) | 0, l: i | 0 };
}
const m_ = (e, t, n) => (e >>> 0) + (t >>> 0) + (n >>> 0), b_ = (e, t, n, r) => t + n + r + (e / 2 ** 32 | 0) | 0, v_ = (e, t, n, r) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0), x_ = (e, t, n, r, i) => t + n + r + i + (e / 2 ** 32 | 0) | 0, k_ = (e, t, n, r, i) => (e >>> 0) + (t >>> 0) + (n >>> 0) + (r >>> 0) + (i >>> 0), S_ = (e, t, n, r, i, o) => t + n + r + i + o + (e / 2 ** 32 | 0) | 0, __ = /* @__PURE__ */ Uint32Array.from([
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
]), _r = /* @__PURE__ */ new Uint32Array(64);
let A_ = class extends Am {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Sr[0] | 0, this.B = Sr[1] | 0, this.C = Sr[2] | 0, this.D = Sr[3] | 0, this.E = Sr[4] | 0, this.F = Sr[5] | 0, this.G = Sr[6] | 0, this.H = Sr[7] | 0;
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
    for (let l = 0; l < 16; l++, n += 4)
      _r[l] = t.getUint32(n, !1);
    for (let l = 16; l < 64; l++) {
      const f = _r[l - 15], p = _r[l - 2], h = un(f, 7) ^ un(f, 18) ^ f >>> 3, g = un(p, 17) ^ un(p, 19) ^ p >>> 10;
      _r[l] = g + _r[l - 7] + h + _r[l - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: u } = this;
    for (let l = 0; l < 64; l++) {
      const f = un(a, 6) ^ un(a, 11) ^ un(a, 25), p = u + f + h_(a, c, d) + __[l] + _r[l] | 0, g = (un(r, 2) ^ un(r, 13) ^ un(r, 22)) + y_(r, i, o) | 0;
      u = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, d, u);
  }
  roundClean() {
    Ei(_r);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Ei(this.buffer);
  }
};
const Em = g_([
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
].map((e) => BigInt(e))), E_ = Em[0], I_ = Em[1], Ar = /* @__PURE__ */ new Uint32Array(80), Er = /* @__PURE__ */ new Uint32Array(80);
class T_ extends Am {
  constructor(t = 64) {
    super(128, t, 16, !1), this.Ah = st[0] | 0, this.Al = st[1] | 0, this.Bh = st[2] | 0, this.Bl = st[3] | 0, this.Ch = st[4] | 0, this.Cl = st[5] | 0, this.Dh = st[6] | 0, this.Dl = st[7] | 0, this.Eh = st[8] | 0, this.El = st[9] | 0, this.Fh = st[10] | 0, this.Fl = st[11] | 0, this.Gh = st[12] | 0, this.Gl = st[13] | 0, this.Hh = st[14] | 0, this.Hl = st[15] | 0;
  }
  // prettier-ignore
  get() {
    const { Ah: t, Al: n, Bh: r, Bl: i, Ch: o, Cl: s, Dh: a, Dl: c, Eh: d, El: u, Fh: l, Fl: f, Gh: p, Gl: h, Hh: g, Hl: y } = this;
    return [t, n, r, i, o, s, a, c, d, u, l, f, p, h, g, y];
  }
  // prettier-ignore
  set(t, n, r, i, o, s, a, c, d, u, l, f, p, h, g, y) {
    this.Ah = t | 0, this.Al = n | 0, this.Bh = r | 0, this.Bl = i | 0, this.Ch = o | 0, this.Cl = s | 0, this.Dh = a | 0, this.Dl = c | 0, this.Eh = d | 0, this.El = u | 0, this.Fh = l | 0, this.Fl = f | 0, this.Gh = p | 0, this.Gl = h | 0, this.Hh = g | 0, this.Hl = y | 0;
  }
  process(t, n) {
    for (let x = 0; x < 16; x++, n += 4)
      Ar[x] = t.getUint32(n), Er[x] = t.getUint32(n += 4);
    for (let x = 16; x < 80; x++) {
      const k = Ar[x - 15] | 0, _ = Er[x - 15] | 0, $ = Gi(k, _, 1) ^ Gi(k, _, 8) ^ Oh(k, _, 7), H = Zi(k, _, 1) ^ Zi(k, _, 8) ^ Bh(k, _, 7), L = Ar[x - 2] | 0, C = Er[x - 2] | 0, D = Gi(L, C, 19) ^ $a(L, C, 61) ^ Oh(L, C, 6), F = Zi(L, C, 19) ^ Ha(L, C, 61) ^ Bh(L, C, 6), T = v_(H, F, Er[x - 7], Er[x - 16]), I = x_(T, $, D, Ar[x - 7], Ar[x - 16]);
      Ar[x] = I | 0, Er[x] = T | 0;
    }
    let { Ah: r, Al: i, Bh: o, Bl: s, Ch: a, Cl: c, Dh: d, Dl: u, Eh: l, El: f, Fh: p, Fl: h, Gh: g, Gl: y, Hh: m, Hl: b } = this;
    for (let x = 0; x < 80; x++) {
      const k = Gi(l, f, 14) ^ Gi(l, f, 18) ^ $a(l, f, 41), _ = Zi(l, f, 14) ^ Zi(l, f, 18) ^ Ha(l, f, 41), $ = l & p ^ ~l & g, H = f & h ^ ~f & y, L = k_(b, _, H, I_[x], Er[x]), C = S_(L, m, k, $, E_[x], Ar[x]), D = L | 0, F = Gi(r, i, 28) ^ $a(r, i, 34) ^ $a(r, i, 39), T = Zi(r, i, 28) ^ Ha(r, i, 34) ^ Ha(r, i, 39), I = r & o ^ r & a ^ o & a, S = i & s ^ i & c ^ s & c;
      m = g | 0, b = y | 0, g = p | 0, y = h | 0, p = l | 0, h = f | 0, { h: l, l: f } = Hn(d | 0, u | 0, C | 0, D | 0), d = a | 0, u = c | 0, a = o | 0, c = s | 0, o = r | 0, s = i | 0;
      const v = m_(D, T, S);
      r = b_(v, C, F, I), i = v | 0;
    }
    ({ h: r, l: i } = Hn(this.Ah | 0, this.Al | 0, r | 0, i | 0)), { h: o, l: s } = Hn(this.Bh | 0, this.Bl | 0, o | 0, s | 0), { h: a, l: c } = Hn(this.Ch | 0, this.Cl | 0, a | 0, c | 0), { h: d, l: u } = Hn(this.Dh | 0, this.Dl | 0, d | 0, u | 0), { h: l, l: f } = Hn(this.Eh | 0, this.El | 0, l | 0, f | 0), { h: p, l: h } = Hn(this.Fh | 0, this.Fl | 0, p | 0, h | 0), { h: g, l: y } = Hn(this.Gh | 0, this.Gl | 0, g | 0, y | 0), { h: m, l: b } = Hn(this.Hh | 0, this.Hl | 0, m | 0, b | 0), this.set(r, i, o, s, a, c, d, u, l, f, p, h, g, y, m, b);
  }
  roundClean() {
    Ei(Ar, Er);
  }
  destroy() {
    Ei(this.buffer), this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }
}
const P_ = /* @__PURE__ */ km(() => new A_()), O_ = /* @__PURE__ */ km(() => new T_());
/*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) */
const B_ = (e) => e[0] === "あいこくしん";
function Im(e) {
  if (typeof e != "string")
    throw new TypeError("invalid mnemonic type: " + typeof e);
  return e.normalize("NFKD");
}
function Tm(e) {
  const t = Im(e), n = t.split(" ");
  if (![12, 15, 18, 21, 24].includes(n.length))
    throw new Error("Invalid mnemonic");
  return { nfkd: t, words: n };
}
function Pm(e) {
  Fo(e, 16, 20, 24, 28, 32);
}
const C_ = (e) => {
  const t = 8 - e.length / 4;
  return new Uint8Array([P_(e)[0] >> t << t]);
};
function Om(e) {
  if (!Array.isArray(e) || e.length !== 2048 || typeof e[0] != "string")
    throw new Error("Wordlist: expected array of 2048 strings");
  return e.forEach((t) => {
    if (typeof t != "string")
      throw new Error("wordlist: non-string element: " + t);
  }), Oa.chain(Oa.checksum(1, C_), Oa.radix2(11, !0), Oa.alphabet(e));
}
function Bm(e, t) {
  const { words: n } = Tm(e), r = Om(t).decode(n);
  return Pm(r), r;
}
function R_(e, t) {
  return Pm(e), Om(t).encode(e).join(B_(t) ? "　" : " ");
}
function $_(e, t) {
  try {
    Bm(e, t);
  } catch {
    return !1;
  }
  return !0;
}
const H_ = (e) => Im("mnemonic" + e);
function U_(e, t = "") {
  return f_(O_, Tm(e).nfkd, H_(t), { c: 2048, dkLen: 64 });
}
const jo = `abandon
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
`), Eo = "bitcoin-address-types-v1", ir = 20, Cm = new TextEncoder().encode(`avibe:protected-hd-wallet:v1
`), pi = new TextEncoder().encode(`avibe:protected-hd-seed-only:v1
`), Rm = [16, 20, 24, 28, 32], L_ = ["account", "evm", "bitcoin", "bitcoin_p2pkh", "bitcoin_p2wpkh", "solana"];
function tn(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("invalid protected HD object");
  return e;
}
function Gn(e, t) {
  if (Object.keys(e).length !== t.length || t.some((n) => !Object.hasOwn(e, n))) throw new Error("invalid protected HD fields");
}
function ef(e) {
  if (typeof e != "number" || !Number.isInteger(e) || e < 0 || e >= ir) throw new Error("invalid protected HD account");
  return e;
}
function $m(e) {
  const t = tn(e), n = ef(t.account);
  if (t.chain === "bitcoin") {
    if (Gn(t, ["chain", "account", "address_type"]), t.address_type !== "p2pkh" && t.address_type !== "p2wpkh" && t.address_type !== "p2tr") throw new Error("invalid protected HD Bitcoin address type");
    return { chain: "bitcoin", account: n, address_type: t.address_type };
  }
  if (Gn(t, ["chain", "account"]), t.chain !== "evm" && t.chain !== "solana") throw new Error("invalid protected HD chain");
  return { chain: t.chain, account: n };
}
function Os(e, t, n = "p2tr") {
  if (ef(t), e === "evm") return `m/44'/60'/0'/0/${t}`;
  if (e === "bitcoin") {
    const r = n === "p2pkh" ? 44 : n === "p2wpkh" ? 84 : n === "p2tr" ? 86 : void 0;
    if (r === void 0) throw new Error("invalid protected HD Bitcoin address type");
    return `m/${r}'/0'/0'/0/${t}`;
  }
  if (e === "solana") return `m/44'/501'/${t}'/0'`;
  throw new Error("invalid protected HD chain");
}
function Kn(e, t = !1) {
  if (typeof e != "string" || !(t ? /^[0-9a-f]{64}$/ : /^(02|03)[0-9a-f]{64}$/).test(e)) throw new Error("invalid protected HD public key");
  const n = Ve(e);
  if (t ? !gt.utils.isValidPublicKey(n, !1) : !ge.utils.isValidPublicKey(n)) throw new Error("invalid protected HD public key");
  return e;
}
function Ci(e) {
  const t = tn(e);
  if (Gn(t, ["kind", "profile", "accounts"]), t.kind !== "hd-seed" || t.profile !== Eo || !Array.isArray(t.accounts) || t.accounts.length !== ir) throw new Error("invalid protected HD profile/table");
  return { kind: "hd-seed", profile: Eo, accounts: t.accounts.map((n, r) => {
    const i = tn(n);
    if (Gn(i, L_), ef(i.account) !== r) throw new Error("protected HD accounts must be ordered 0..19");
    return { account: r, evm: Kn(i.evm), bitcoin: Kn(i.bitcoin), solana: Kn(i.solana, !0), bitcoin_p2pkh: Kn(i.bitcoin_p2pkh), bitcoin_p2wpkh: Kn(i.bitcoin_p2wpkh) };
  }) };
}
function N_(e) {
  if (!Rm.includes(e.entropy.length) || e.seed.length !== 64 || typeof e.passphraseRequired != "boolean") throw new Error("invalid protected HD payload");
  const t = new Uint8Array(95 + e.entropy.length);
  return t.set(Cm), t[29] = e.entropy.length, t.set(e.entropy, 30), t.set(e.seed, 30 + e.entropy.length), t[t.length - 1] = Number(e.passphraseRequired), t;
}
function Hm(e) {
  const t = e[29];
  if (!Rm.includes(t) || e.length !== 95 + t || Cm.some((n, r) => n !== e[r]) || ![0, 1].includes(e[e.length - 1])) throw new Error("invalid protected HD payload");
  return { entropy: e.slice(30, 30 + t), seed: e.slice(30 + t, 94 + t), passphraseRequired: e[e.length - 1] === 1 };
}
function D_(e) {
  if (e.length !== 64) throw new Error("invalid protected HD seed-only payload");
  const t = new Uint8Array(pi.length + 64);
  return t.set(pi), t.set(e, pi.length), t;
}
function Um(e) {
  if (e.length === pi.length + 64 && pi.every((n, r) => n === e[r]))
    return e.slice(pi.length, pi.length + 64);
  const t = Hm(e);
  return t.entropy.fill(0), t.seed;
}
function Ml(e) {
  e?.entropy.fill(0), e?.seed.fill(0);
}
function Lm(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean).join(" ");
}
function z_(e) {
  return R_(e, jo);
}
function Nm(e, t) {
  const n = Lm(e), r = Bm(n, jo);
  try {
    return { entropy: r, seed: U_(n, t), passphraseRequired: t.normalize("NFKD").length > 0 };
  } catch (i) {
    throw r.fill(0), i;
  }
}
function Dm(e, t) {
  let n = Lr(Pl, new TextEncoder().encode("ed25519 seed"), e);
  try {
    for (const r of [44, 501, t, 0]) {
      const i = new Uint8Array(37);
      i.set(n.subarray(0, 32), 1), new DataView(i.buffer).setUint32(33, 2147483648 + r, !1);
      let o;
      try {
        o = Lr(Pl, n.subarray(32), i);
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
function M_(e, t, n) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const r = Br.fromMasterSeed(e);
  let i, o;
  try {
    if (i = r.derive(t), !i.privateKey) throw new Error("protected HD derivation failed");
    return o = new Uint8Array(i.privateKey), n(o);
  } finally {
    o?.fill(0), i?.wipePrivateData(), r.wipePrivateData();
  }
}
function Ch(e, t, n) {
  const r = $m(t);
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  if (r.chain !== "solana") return M_(e, Os(r.chain, r.account, r.chain === "bitcoin" ? r.address_type : void 0), n);
  const i = Dm(e, r.account);
  try {
    return n(i);
  } finally {
    i.fill(0);
  }
}
function Bs(e) {
  if (e.length !== 64) throw new Error("protected HD seed must be 64 bytes");
  const t = Br.fromMasterSeed(e);
  try {
    return Array.from({ length: ir }, (n, r) => {
      const i = (s) => {
        const a = t.derive(s);
        try {
          if (!a.publicKey) throw new Error("protected HD derivation failed");
          return q(a.publicKey);
        } finally {
          a.wipePrivateData();
        }
      }, o = Dm(e, r);
      try {
        return { account: r, evm: i(Os("evm", r)), bitcoin: i(Os("bitcoin", r)), solana: q(gt.getPublicKey(o)), bitcoin_p2pkh: i(`m/44'/0'/0'/0/${r}`), bitcoin_p2wpkh: i(`m/84'/0'/0'/0/${r}`) };
      } finally {
        o.fill(0);
      }
    });
  } finally {
    t.wipePrivateData();
  }
}
function pd(e) {
  const t = Ve(Kn(e.evm)), n = q(xc(ge.Point.fromBytes(t).toBytes(!1).slice(1)).slice(-20)), r = q(xc(new TextEncoder().encode(n))), i = (d) => Du(ee(Ve(Kn(d)))), o = Ve(Kn(e.bitcoin)).slice(1), s = BigInt(`0x${q(Pr.utils.taggedHash("TapTweak", o))}`);
  if (s >= ge.Point.Fn.ORDER) throw new Error("invalid protected HD Taproot tweak");
  const a = ge.Point.fromBytes(new Uint8Array([2, ...o])), c = s === 0n ? a : a.add(ge.Point.BASE.multiply(s));
  if (c.equals(ge.Point.ZERO)) throw new Error("invalid protected HD Taproot output");
  return {
    eth: "0x" + [...n].map((d, u) => parseInt(r[u], 16) >= 8 ? d.toUpperCase() : d).join(""),
    btc_legacy: n_(ee).encode(new Uint8Array([0, ...i(e.bitcoin_p2pkh)])),
    btc_segwit: Ah.encode("bc", [0, ...Ah.toWords(i(e.bitcoin_p2wpkh))]),
    btc_taproot: Eh.encode("bc", [1, ...Eh.toWords(c.toBytes(!0).slice(1))]),
    solana: wm.encode(Ve(Kn(e.solana, !0)))
  };
}
function tf(e) {
  const t = JSON.stringify([e.ciphertext, e.nonce, e.wrap_meta]).replace(/[\u007f-\uffff]/g, (n) => "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0"));
  return q(ee(new TextEncoder().encode(t)));
}
function Bc(e) {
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
  return r(t, 1), tn(t);
}
function hi(e, t) {
  if (typeof e != "string" || e.length > Math.ceil(Math.max(...t) / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) throw new Error("invalid protected HD base64");
  const n = Uint8Array.from(atob(e), (r) => r.charCodeAt(0));
  if (!t.includes(n.length) || btoa(String.fromCharCode(...n)) !== e) throw new Error("invalid protected HD field length/encoding");
  return n;
}
function K_(e, t) {
  if (t.v !== 1 || t.scheme !== "machine-aesgcm-v1") throw new Error("invalid protected HD envelope version/scheme");
  hi(e.nonce, [12]), hi(e.ciphertext, [112, 127, 131, 135, 139, 143]), hi(t.dek_nonce, [12]), hi(t.wrapped_dek, [48]);
}
const Rh = { '"': 34, "\\": 92, "/": 47, b: 8, f: 12, n: 10, r: 13, t: 9 };
function F_(e) {
  if (typeof e != "string") return !1;
  let t = 0;
  const n = () => {
    for (; t < e.length && /[\x20\t\r\n]/.test(e[t]); ) t += 1;
  }, r = (a) => {
    if (e[t++] !== '"') return !1;
    let c = 0, d = a !== void 0;
    for (; t < e.length; ) {
      let u = e.charCodeAt(t++);
      if (u === 34) return d && c === a.length;
      if (u === 92) {
        if (t >= e.length) return !1;
        const l = e[t++];
        if (l === "u") {
          const f = e.slice(t, t + 4);
          if (f.length !== 4 || !/^[0-9a-fA-F]{4}$/.test(f)) return !1;
          u = Number.parseInt(f, 16), t += 4;
        } else {
          if (!Object.hasOwn(Rh, l)) return !1;
          u = Rh[l];
        }
      }
      (a === void 0 || c >= a.length || u !== a.charCodeAt(c)) && (d = !1), c += 1;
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
const Io = "hpke-x25519-hkdfsha256-aes256gcm-v1", zm = "avault:blind-box:v1", j_ = "avault:blind-box:aad:v1", Cs = "machine-aesgcm-v1", hd = 1, V_ = "avault:protected-vmk:passkey-compat:v1", yd = 4, q_ = /^[a-z0-9_-]{1,32}$/;
class Ee extends Error {
  code;
  retryable;
  copyCount;
  constructor(t, n, r = {}) {
    super(n), this.name = "VaultUnlockError", this.code = t, this.retryable = r.retryable ?? !1, r.copyCount !== void 0 && (this.copyCount = r.copyCount);
  }
}
const wd = "ecdsa-secp256k1-recoverable", Rs = "ed25519", Cc = "ecdsa-secp256k1-der", nf = "schnorr-secp256k1-bip340", $s = "schnorr-secp256k1-bip341-keypath", ye = 32, Ii = 12, er = 32, Mm = "avault:protected-vmk:kek-passkey:v1", W_ = /^[A-Za-z_][A-Za-z0-9_]*$/, G_ = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/, Z_ = "avault:protected-root-meta:v1", Y_ = new TextEncoder(), X_ = new TextDecoder();
function rf(e) {
  switch (e) {
    case Rs:
    case wd:
    case Cc:
    case nf:
    case $s:
      return e;
    default:
      throw new Error("unsupported signing scheme");
  }
}
function or(e) {
  if (e === void 0 || e === "secp256k1") return "secp256k1";
  if (e === "ed25519") return e;
  throw new Error("unsupported signing curve");
}
function of(e) {
  if (rf(e), e === Rs) throw new Error("Ed25519 requires exact-message signing, not a digest");
}
function be(e, t = "bytes") {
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
function Je(e) {
  const t = be(e), n = new ArrayBuffer(t.byteLength);
  return new Uint8Array(n).set(t), t.fill(0), n;
}
function De(e) {
  return Y_.encode(e);
}
function Hs(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(Hs).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${Hs(t[n])}`).join(",")}}`;
}
function vi(e) {
  const t = new Uint8Array(e);
  return crypto.getRandomValues(t), t;
}
function J(e) {
  const t = be(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return t.fill(0), btoa(n);
}
function Y(e) {
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Uint8Array.from(atob(n), (r) => r.charCodeAt(0));
}
function Nt(e) {
  return Ve(e.startsWith("0x") ? e.slice(2) : e);
}
function $h(e) {
  return /^(0x)?[0-9a-fA-F]+$/.test(e) && (e.startsWith("0x"), e.length % 2 === 0) ? Nt(e) : Y(e);
}
function J_(e) {
  return q(be(e));
}
function xi(e, t = "bytes") {
  return be(e, t);
}
function we(e, t, n) {
  if (e.length !== t)
    throw new Error(`${n} must be ${t} bytes`);
}
function Jt(e) {
  e && new Uint8Array(e).fill(0);
}
async function Rc(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Je(e), o = Je(t), s = Je(n), a = r ? Je(r) : void 0;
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
    Jt(i), Jt(o), Jt(s), Jt(a);
  }
}
async function Us(e, t, n, r) {
  let i, o, s, a;
  try {
    i = Je(e), o = Je(t), s = Je(n), a = r ? Je(r) : void 0;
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
    Jt(i), Jt(o), Jt(s), Jt(a);
  }
}
async function Km(e, t, n, r) {
  let i, o, s;
  try {
    i = Je(e), o = Je(t), s = Je(n);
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
    Jt(i), Jt(o), Jt(s);
  }
}
async function Fm(e, t) {
  const n = be(e, "passkey PRF output");
  try {
    const r = be(t, "passkey PRF salt");
    try {
      if (n.length === 0)
        throw new Error("passkey PRF output is empty");
      return we(r, er, "passkey PRF salt"), await Km(n, r, De(Mm), ye);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function Q_() {
  return vi(ye);
}
function fo() {
  return vi(er);
}
function eA(e, t) {
  const n = be(e, "passkey PRF salt");
  let r;
  try {
    if (we(n, er, "passkey PRF salt"), t !== void 0) {
      if (r = be(t, "passkey PRF probe salt"), we(r, er, "passkey PRF probe salt"), Te(n, r))
        throw new Error("passkey PRF probe salt must differ from primary salt");
      return { prf: { eval: { first: Je(n), second: Je(r) } } };
    }
    return { prf: { eval: { first: Je(n) } } };
  } finally {
    n.fill(0), r?.fill(0);
  }
}
function We(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e;
  if (t?.v !== hd || !Array.isArray(t.copies))
    throw new Error("invalid protected wrap_meta");
  return t;
}
async function tA(e, t) {
  const n = be(e, "VMK"), r = vi(Ii);
  let i, o;
  try {
    we(n, ye, "VMK"), o = be(t.prfSalt, "passkey PRF salt"), we(o, er, "passkey PRF salt"), i = await Fm(t.prfOutput, o);
    const s = await Rc(i, r, n);
    return {
      kind: "passkey",
      kdf: "webauthn-prf-hkdf-sha256",
      prf_salt: J(o),
      nonce: J(r),
      wrapped: J(s),
      ...t.credentialId ? { credential_id: t.credentialId } : {}
    };
  } finally {
    i?.fill(0), o?.fill(0), n.fill(0);
  }
}
async function jm(e, t) {
  const n = be(e, "VMK");
  try {
    if (we(n, ye, "VMK"), t.length === 0)
      throw new Error("at least one protected unlock factor is required");
    const r = [];
    for (const i of t)
      r.push(await tA(n, i));
    return JSON.stringify({ v: hd, copies: r });
  } finally {
    n.fill(0);
  }
}
const Hh = [
  "v",
  "kdf",
  "copy_id",
  "credential_id",
  "prf_salt",
  "nonce",
  "wrapped",
  "created_at",
  "device_class"
], nA = /^[A-Za-z0-9_-]{22}$/, rA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, iA = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
function sf(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) return !1;
  const t = Object.getPrototypeOf(e);
  return t === Object.prototype || t === null;
}
function Vm(e) {
  for (let t = 0; t < e.length; t += 1)
    if (e[t] !== 0) return !1;
  return !0;
}
function Uh(e) {
  return typeof e == "object" && e !== null && e.name === "OperationError";
}
function Ua(e, t, n = t, r = "base64") {
  if (typeof e != "string" || e.length === 0 || e.length > Math.ceil(n / 3) * 4 || !iA.test(e))
    throw new Error(`invalid ${r}`);
  let i;
  try {
    i = Uint8Array.from(atob(e), (o) => o.charCodeAt(0));
  } catch {
    throw new Error(`invalid ${r}`);
  }
  if (i.length < t || i.length > n || J(i) !== e)
    throw new Error(`invalid ${r}`);
  return i;
}
function gd(e) {
  if (typeof e != "string" || e === "primary" || !nA.test(e)) return !1;
  try {
    const t = Y(e);
    return t.length !== 16 ? !1 : J(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") === e;
  } catch {
    return !1;
  }
}
function oA(e) {
  if (typeof e != "string" || e.length !== 20 || !rA.test(e)) return !1;
  const t = Date.parse(e);
  return Number.isFinite(t) ? new Date(t).toISOString() === `${e.slice(0, 19)}.000Z` : !1;
}
function sA(e) {
  return typeof e == "string" && q_.test(e);
}
function aA(e) {
  return De(
    Hs({
      domain: V_,
      v: 1,
      kdf: "webauthn-prf-hkdf-sha256",
      copy_id: e.copy_id,
      credential_id: e.credential_id,
      prf_salt: e.prf_salt,
      created_at: e.created_at,
      device_class: e.device_class
    })
  );
}
function af(e) {
  if (!sf(e)) throw new Error("invalid passkey_compat entry: expected object");
  if (Object.keys(e).length !== Hh.length || Hh.some((n) => !Object.prototype.hasOwnProperty.call(e, n)))
    throw new Error("invalid passkey_compat entry: unexpected or missing keys");
  if (e.v !== 1) throw new Error("invalid passkey_compat entry: unsupported version");
  if (e.kdf !== "webauthn-prf-hkdf-sha256") throw new Error("invalid passkey_compat entry: unsupported kdf");
  if (!gd(e.copy_id)) throw new Error("invalid passkey_compat entry: invalid copy_id");
  if (Ua(e.credential_id, 1, 1023, "passkey_compat.credential_id"), Ua(e.prf_salt, er, er, "passkey_compat.prf_salt"), Ua(e.nonce, Ii, Ii, "passkey_compat.nonce"), Ua(e.wrapped, ye + 16, ye + 16, "passkey_compat.wrapped"), !oA(e.created_at)) throw new Error("invalid passkey_compat entry: invalid created_at");
  if (!sA(e.device_class)) throw new Error("invalid passkey_compat entry: invalid device_class");
  return {
    v: 1,
    kdf: "webauthn-prf-hkdf-sha256",
    copy_id: e.copy_id,
    credential_id: e.credential_id,
    prf_salt: e.prf_salt,
    nonce: e.nonce,
    wrapped: e.wrapped,
    created_at: e.created_at,
    device_class: e.device_class
  };
}
function cA(e, t) {
  if (!Array.isArray(e) || e.length === 0 || e.length > yd)
    throw new Error("invalid passkey_compat array");
  if (typeof t.credential_id != "string" || t.credential_id.length === 0)
    throw new Error("passkey_compat requires primary credential_id");
  const n = /* @__PURE__ */ new Set(), r = [];
  for (const i of e) {
    const o = af(i);
    if (n.has(o.copy_id)) throw new Error("duplicate passkey_compat copy_id");
    if (o.credential_id !== t.credential_id || o.prf_salt !== t.prf_salt)
      throw new Error("passkey_compat selector mismatch with primary copy");
    n.add(o.copy_id), r.push(o);
  }
  return r;
}
async function dA(e, t) {
  const n = be(e, "passkey PRF output");
  try {
    const r = be(t, "passkey PRF salt");
    try {
      if (n.length !== ye || Vm(n))
        throw new Error("invalid passkey PRF output for compat KEK");
      return we(r, er, "passkey PRF salt"), await Km(n, r, De(Mm), ye);
    } finally {
      r.fill(0);
    }
  } finally {
    n.fill(0);
  }
}
function lA(e) {
  if (!sf(e)) throw new Error("invalid primary VMK copy");
  if (e.kind !== "passkey" || e.kdf !== "webauthn-prf-hkdf-sha256")
    throw new Error("unsupported primary VMK copy");
  if (typeof e.prf_salt != "string" || typeof e.nonce != "string" || typeof e.wrapped != "string")
    throw new Error("invalid primary VMK copy fields");
  const t = Y(e.prf_salt);
  we(t, er, "primary passkey PRF salt");
  const n = Y(e.nonce);
  we(n, Ii, "primary passkey nonce");
  const r = Y(e.wrapped);
  we(r, ye + 16, "primary passkey wrapped VMK");
  let i;
  if (e.credential_id !== void 0) {
    if (typeof e.credential_id != "string" || e.credential_id.length === 0)
      throw new Error("invalid primary passkey credential_id");
    if (i = Y(e.credential_id), i.length === 0 || i.length > 1023)
      throw new Error("invalid primary passkey credential_id length");
  }
  return {
    copy: e,
    prfSalt: t,
    nonce: n,
    wrapped: r,
    ...i ? { credentialIdBytes: i } : {}
  };
}
function uA(e) {
  if (!Object.prototype.hasOwnProperty.call(e, "passkey_compat") || e.passkey_compat === void 0)
    return 1;
  if (Array.isArray(e.passkey_compat) && e.passkey_compat.length >= 1 && e.passkey_compat.length <= yd)
    return 1 + e.passkey_compat.length;
}
async function cf(e, t, n = {}) {
  const r = be(t.prfOutput, "passkey PRF output");
  let i, o, s;
  try {
    if (r.length === 0)
      throw new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
    const a = We(e);
    if (a.copies.length === 0) throw new Error("passkey-not-configured");
    if (a.copies.length > 1) throw new Error("passkey-multiple-not-supported");
    const c = lA(a.copies[0]);
    i = c.prfSalt;
    const d = uA(a);
    let u = !1;
    if (c.credentialIdBytes && (t.credentialIdBytes !== void 0 || t.credentialId !== void 0) && (s = t.credentialIdBytes !== void 0 ? be(t.credentialIdBytes, "assertion credential id") : Y(t.credentialId), Te(s, c.credentialIdBytes) || (u = !0)), t.prfSalt !== void 0 && (o = be(t.prfSalt, "passkey PRF salt"), !Te(o, i)))
      throw new Error("no protected VMK copy could be unwrapped");
    const l = await Fm(r, i);
    let f = !1;
    try {
      const m = await Us(l, c.nonce, c.wrapped);
      try {
        return we(m, ye, "VMK"), { vmk: m, matchedCopyId: "primary", copyCount: d ?? 1 };
      } catch (b) {
        throw m.fill(0), b;
      }
    } catch (m) {
      if (Uh(m))
        f = !0;
      else
        throw m;
    } finally {
      l.fill(0);
    }
    let p = null, h = 0, g = !1;
    if (f && Object.prototype.hasOwnProperty.call(a, "passkey_compat") && a.passkey_compat !== void 0) {
      const m = a.passkey_compat;
      if (!Array.isArray(m))
        p = new Error("invalid passkey_compat: expected array");
      else if (m.length === 0 || m.length > yd)
        p = new Error("invalid passkey_compat: length must be 1..4");
      else {
        const b = /* @__PURE__ */ new Set();
        for (const x of m) {
          if (!sf(x)) {
            p ??= new Error("invalid passkey_compat entry: expected plain object");
            continue;
          }
          const k = x.v;
          if (typeof k != "number" || !Number.isSafeInteger(k) || k < 1) {
            p ??= new Error("invalid passkey_compat entry: invalid version");
            continue;
          }
          if (k > 1)
            continue;
          let _;
          try {
            _ = af(x);
          } catch (H) {
            p ??= H instanceof Error ? H : new Error("invalid passkey_compat v1 entry");
            continue;
          }
          if (b.has(_.copy_id)) {
            p ??= new Error("invalid passkey_compat entry: duplicate copy_id");
            continue;
          }
          if (b.add(_.copy_id), c.copy.credential_id === void 0 || _.credential_id !== c.copy.credential_id || _.prf_salt !== c.copy.prf_salt)
            continue;
          if (r.length !== ye) {
            g = !0;
            continue;
          }
          if (h += 1, Vm(r))
            continue;
          const $ = await dA(r, i);
          try {
            const H = await Us(
              $,
              Y(_.nonce),
              Y(_.wrapped),
              aA(_)
            );
            try {
              if (we(H, ye, "VMK"), a.root_meta !== void 0)
                try {
                  if (!await Ti(a, H)) throw new Error("root metadata missing");
                } catch {
                  throw new Ee("vault_root_corrupted", "vault-root-corrupted", {
                    copyCount: d ?? 1
                  });
                }
              return {
                vmk: H,
                matchedCopyId: _.copy_id,
                matchedCompatEntry: _,
                copyCount: d ?? 1
              };
            } catch (L) {
              throw H.fill(0), L;
            }
          } catch (H) {
            if (Uh(H))
              continue;
            throw H;
          } finally {
            $.fill(0);
          }
        }
      }
    }
    if (p !== null)
      throw p;
    const y = d ?? 1;
    throw g ? new Ee("passkey_prf_unavailable", "passkey-prf-unavailable", { copyCount: y }) : u ? new Ee("passkey_wrong_credential", "passkey-wrong-credential", { copyCount: y }) : t.uv === !1 ? new Ee("passkey_uv_missing", "passkey-uv-missing", { copyCount: y }) : n.stagedVerification ? new Ee("staged_passkey_unwrap_failed", "staged-passkey-unwrap-failed", { copyCount: y }) : c.copy.credential_id === void 0 && h === 0 ? new Ee("passkey_unwrap_failed_legacy", "passkey-unwrap-failed-legacy", { copyCount: y }) : new Ee("passkey_copy_auth_failed", "passkey-copy-auth-failed", { copyCount: y });
  } finally {
    r.fill(0), i?.fill(0), o?.fill(0), s?.fill(0);
  }
}
async function df(e, t, n) {
  return (await cf(e, t, n)).vmk;
}
function Vn(e) {
  return We(e).copies.filter((t) => t.kind === "passkey").map((t) => ({
    prfSalt: Y(t.prf_salt),
    ...t.credential_id ? { credentialId: t.credential_id } : {}
  }));
}
function qm(e, t) {
  const n = We(e);
  return JSON.stringify({
    ...n,
    rp_id: t.rpId,
    vault_user_handle: t.vaultUserHandle
  });
}
function lf(e) {
  const t = We(e);
  return delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, JSON.stringify(t);
}
function uf(e) {
  if (e.kind === "hd-seed") {
    if (e.publicKey !== void 0 || e.curve !== void 0 || !e.hd) throw new Error("invalid protected HD context");
    return Ci(e.hd);
  }
  if (e.hd !== void 0) throw new Error("protected HD table requires HD metadata");
  if (!e.kind) {
    if (e.curve !== void 0) throw new Error("protected record curve requires keypair metadata");
    return;
  }
  const t = or(e.curve);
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
function fA(e) {
  if (e === void 0) return;
  if (typeof e != "object" || e === null)
    throw new Error("protected record metadata is invalid");
  const t = e;
  if (t.kind === "hd-seed") return Ci(t);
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
function Xr(e, t) {
  return t?.kind === "hd-seed" ? { name: e, kind: "hd-seed", hd: Ci(t) } : {
    name: e,
    ...t ? { kind: t.kind } : {},
    ...t?.public_key ? { publicKey: t.public_key } : {},
    ...t?.curve ? { curve: t.curve } : {}
  };
}
function ff(e) {
  return De(
    Hs({
      domain: "avault:protected-record:aad:v2",
      name: e.kind === "keypair" || e.kind === "hd-seed" ? Nr(e.name) : tr(e.name),
      scheme: e.scheme ?? Cs,
      version: e.version ?? hd,
      record: uf(e) ?? null
    })
  );
}
async function ki(e, t, n) {
  const r = be(t, "VMK"), i = vi(ye);
  let o;
  try {
    we(r, ye, "VMK"), o = be(e, "value");
    const s = ff(n), a = vi(Ii), c = await Rc(i, a, o, s), d = vi(Ii), u = await Rc(r, d, i, s);
    return {
      ciphertext: J(c),
      nonce: J(a),
      dek_nonce: J(d),
      wrapped_dek: J(u)
    };
  } finally {
    i.fill(0), r.fill(0), o?.fill(0);
  }
}
async function pf(e, t, n) {
  const r = be(t, "VMK");
  try {
    we(r, ye, "VMK");
    const i = await Us(
      r,
      Y(e.dek_nonce),
      Y(e.wrapped_dek),
      ff(n)
    );
    try {
      return we(i, ye, "DEK"), i;
    } catch (o) {
      throw i.fill(0), o;
    }
  } finally {
    r.fill(0);
  }
}
async function vn(e, t, n) {
  const r = await pf(e, t, n);
  try {
    return await Us(
      r,
      Y(e.nonce),
      Y(e.ciphertext),
      ff(n)
    );
  } finally {
    r.fill(0);
  }
}
function Si(e, t, n) {
  const r = We(t);
  if ("dek_nonce" in r || "wrapped_dek" in r)
    throw new Error("vmk wrap_meta must not already carry a wrapped DEK");
  if ("scheme" in r && r.scheme !== Cs)
    throw new Error("protected wrap_meta has unsupported scheme");
  const i = n ? uf(n) : void 0;
  return {
    ciphertext: e.ciphertext,
    nonce: e.nonce,
    wrap_meta: JSON.stringify({
      ...r,
      scheme: Cs,
      ...i ? { record_meta: i } : {},
      dek_nonce: e.dek_nonce,
      wrapped_dek: e.wrapped_dek
    })
  };
}
function _t(e) {
  const t = F_(e.wrap_meta), n = We(t ? Bc(e.wrap_meta) : e.wrap_meta);
  if (n.record_meta?.kind === "hd-seed") {
    const c = t ? n : Bc(e.wrap_meta);
    K_(e, c);
  }
  const { dek_nonce: r, wrapped_dek: i, record_meta: o, ...s } = n;
  if (typeof r != "string" || typeof i != "string")
    throw new Error("protected record wrap_meta is missing the wrapped DEK");
  const a = fA(o);
  return {
    sealed: { ciphertext: e.ciphertext, nonce: e.nonce, dek_nonce: r, wrapped_dek: i },
    vmkWrapMeta: JSON.stringify(s),
    ...a ? { recordMetadata: a } : {}
  };
}
function Wm(e) {
  const t = { ...We(e) };
  return delete t.root_meta, delete t.dek_nonce, delete t.wrapped_dek, delete t.record_meta, delete t.scheme, De(Hs({ domain: Z_, vault: t }));
}
async function Gm(e, t, n) {
  const r = vi(Ii), i = De(JSON.stringify(t));
  try {
    const o = await Rc(e, r, i, Wm(n));
    return { v: 1, nonce: J(r), ciphertext: J(o) };
  } finally {
    i.fill(0);
  }
}
async function Ti(e, t) {
  const n = We(e).root_meta;
  if (!n) return null;
  if (n.v !== 1 || typeof n.nonce != "string" || typeof n.ciphertext != "string")
    throw new Error("invalid protected root metadata");
  const r = await Us(t, Y(n.nonce), Y(n.ciphertext), Wm(e));
  try {
    const i = JSON.parse(X_.decode(r));
    if (typeof i != "object" || i === null) throw new Error("invalid protected root metadata");
    return i;
  } finally {
    r.fill(0);
  }
}
function Zm(e, t) {
  const n = We(e);
  return JSON.stringify({ ...n, root_meta: t });
}
function Ym() {
  return new N1({
    kem: new G1(),
    kdf: new D1(),
    aead: new v1()
  });
}
function hf(e) {
  return Y(typeof e == "string" ? e : e.public_key);
}
async function Xm(e) {
  const t = await crypto.subtle.digest("SHA-256", Je(e));
  return q(new Uint8Array(t));
}
async function pA(e) {
  return Xm(hf(e));
}
function hA(e) {
  if (!e.fingerprint)
    throw new Error("protected DEK release requires a pinned avault public key fingerprint");
  return e;
}
async function yA(e) {
  const t = hA(e), n = hf(t);
  if (we(n, ye, "avault public key"), await Xm(n) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  return t;
}
async function wA(e, t, n) {
  const r = Ym(), i = hf(t);
  if (we(i, ye, "avault public key"), typeof t != "string" && t.fingerprint && await pA(t) !== t.fingerprint.toLowerCase())
    throw new Error("avault public key fingerprint mismatch");
  const o = await r.kem.deserializePublicKey(i), s = typeof e == "string" ? De(e) : be(e, "plaintext");
  try {
    const a = await r.seal(
      { recipientPublicKey: o, info: De(zm) },
      s,
      eb(n)
    );
    return {
      scheme: Io,
      enc: J(new Uint8Array(a.enc)),
      ct: J(new Uint8Array(a.ct))
    };
  } finally {
    s.fill(0);
  }
}
async function Jm() {
  const e = Ym(), t = await e.kem.generateKeyPair();
  let n = t.privateKey;
  const r = new Uint8Array(await e.kem.serializePublicKey(t.publicKey));
  we(r, ye, "standard upgrade public key");
  const i = J(r), o = q(new Uint8Array(await crypto.subtle.digest("SHA-256", Je(r)))), s = async (a, c) => {
    if (!n)
      throw new Error("standard upgrade keypair has been destroyed");
    if (a.scheme !== Io)
      throw new Error("unsupported blind-box scheme");
    const d = Y(a.enc), u = Y(a.ct), l = await e.open(
      {
        recipientKey: n,
        enc: Je(d),
        info: De(zm)
      },
      Je(u),
      Je(eb(c))
    );
    return new Uint8Array(l);
  };
  return {
    publicKeyB64: i,
    publicKeySha256: o,
    async openRaw(a, c, d) {
      const u = await _A(c, d, r);
      return s(a, u);
    },
    async openKeypairRaw(a, c, d, u, l) {
      const f = await EA(
        c,
        d,
        u,
        l,
        r
      );
      return s(a, f);
    },
    async openHdSeedRaw(a, c, d, u) {
      const l = await TA(
        c,
        d,
        u,
        r
      );
      return s(a, l);
    },
    destroy() {
      const a = n?.key;
      a instanceof Uint8Array && a.fill(0), n = null, r.fill(0);
    }
  };
}
function Nr(e) {
  if (typeof e != "string" || !W_.test(e))
    throw new Error("vault secret name must match ^[A-Za-z_][A-Za-z0-9_]*$");
  return e;
}
function tr(e) {
  if (typeof e != "string" || !G_.test(e))
    throw new Error("vault record name must match ^[A-Za-z_][A-Za-z0-9_]*(\\.[a-z][a-z0-9_]{0,63})?$");
  return e;
}
function Gt(e, t) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error(`${t} is required`);
  return e;
}
function yf(e) {
  const t = typeof e == "string" ? Nt(e) : be(e, "digest");
  return we(t, ye, "digest"), t;
}
function gA(e) {
  const t = typeof e == "string" ? Nt(e) : be(e, "private key");
  try {
    if (we(t, ye, "private key"), !ge.utils.isValidSecretKey(t))
      throw new Error("invalid secp256k1 private key");
    return t;
  } catch (n) {
    throw t.fill(0), n;
  }
}
function Dr(e, t) {
  return typeof e == "string" ? Nt(e) : be(e, t);
}
function Cr(e) {
  const t = Dr(e, "operation hash");
  return we(t, ye, "operation hash"), t;
}
function $c(e, t) {
  if (typeof e == "number" && (!Number.isSafeInteger(e) || e < 0))
    throw new Error(`${t} out of bounds`);
  const n = typeof e == "bigint" ? e : BigInt(e);
  if (n < 0n || n > 0xffffffffffffffffn)
    throw new Error(`${t} out of bounds`);
  return n;
}
function Qm(e, t) {
  const n = $c(e, t), r = new Uint8Array(8);
  return new DataView(r.buffer).setBigUint64(0, n, !1), r;
}
function mA(e) {
  return Qm(e, "approval expiry");
}
function Lh(e) {
  const t = be(e.nonce, "approval nonce");
  if (t.length < 16 || t.length > 128)
    throw new Error("approval nonce must be 16..128 bytes");
  return { approvalNonce: t, approvalExpiresAtUnix: $c(e.expiresAtUnix, "approval expiry") };
}
function Rt(e, t) {
  const n = be(t);
  if (n.length > 4294967295)
    throw new Error("blind-box AAD field is too large");
  e.push(n.length >>> 24 & 255, n.length >>> 16 & 255, n.length >>> 8 & 255, n.length & 255), e.push(...n);
}
function bA(e) {
  switch (e.purpose) {
    case "seal":
      return vA(e.name);
    case "standard-reveal":
      return {
        purpose: "standard-reveal",
        name: tr(e.name),
        requestId: Gt(e.requestId, "request id"),
        operationHash: Cr(e.operationHash)
      };
    case "standard-upgrade-keypair":
      return {
        purpose: "standard-upgrade-keypair",
        name: Nr(e.name),
        requestId: Gt(e.requestId, "request id"),
        curve: or(e.curve),
        operationHash: Cr(e.operationHash)
      };
    case "standard-upgrade-hd-seed":
      return {
        purpose: "standard-upgrade-hd-seed",
        name: Nr(e.name),
        requestId: Gt(e.requestId, "request id"),
        operationHash: Cr(e.operationHash)
      };
    case "agent-deliver": {
      const t = Lh({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-deliver",
        name: tr(e.name),
        grantId: Gt(e.grantId, "grant id"),
        ttlSecs: $c(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Cr(e.operationHash)
      };
    }
    case "agent-sign": {
      of(e.signScheme);
      const t = Lh({
        nonce: e.approvalNonce,
        expiresAtUnix: e.approvalExpiresAtUnix
      });
      return {
        purpose: "agent-sign",
        name: Nr(e.name),
        grantId: Gt(e.grantId, "grant id"),
        signScheme: e.signScheme,
        digest: yf(e.digest),
        ttlSecs: $c(e.ttlSecs, "ttl seconds"),
        approvalNonce: t.approvalNonce,
        approvalExpiresAtUnix: t.approvalExpiresAtUnix,
        operationHash: Cr(e.operationHash)
      };
    }
    default:
      throw new Error("unsupported blind-box context purpose");
  }
}
function vA(e) {
  return { purpose: "seal", name: tr(e) };
}
async function xA(e) {
  const t = Cr(e.operationHash), n = await kA(e.name, e.ttlSecs);
  if (q(t) !== q(n))
    throw new Error("operation hash does not match release operation fields");
}
async function md(e) {
  const t = [];
  for (const n of e)
    Rt(t, typeof n == "string" ? De(n) : be(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(t)));
}
async function kA(e, t) {
  return md(["agent-deliver", tr(e), Qm(t, "ttl seconds")]);
}
async function SA(e, t, n) {
  const r = typeof n == "string" ? Y(n) : be(n, "recipient public key");
  return we(r, ye, "recipient public key"), md([
    "standard-reveal",
    Gt(e, "request id"),
    tr(t),
    r
  ]);
}
async function _A(e, t, n) {
  const r = tr(t), i = Gt(e, "request id");
  return {
    purpose: "standard-reveal",
    name: r,
    requestId: i,
    operationHash: await SA(
      i,
      r,
      n
    )
  };
}
async function AA(e, t, n, r, i) {
  const o = or(n), s = Dr(r, "expected public key");
  we(s, o === "ed25519" ? 32 : 33, "expected public key");
  const a = typeof i == "string" ? Y(i) : be(i, "recipient public key");
  return we(a, ye, "recipient public key"), md([
    "standard-upgrade-keypair",
    Gt(e, "request id"),
    Nr(t),
    o,
    s,
    a
  ]);
}
async function EA(e, t, n, r, i) {
  const o = Nr(t), s = Gt(e, "request id"), a = or(n);
  return {
    purpose: "standard-upgrade-keypair",
    name: o,
    requestId: s,
    curve: a,
    operationHash: await AA(
      s,
      o,
      a,
      r,
      i
    )
  };
}
async function IA(e, t, n, r) {
  const i = Dr(n.evm, "expected account0 evm public key"), o = Dr(n.bitcoin, "expected account0 bitcoin public key"), s = Dr(n.solana, "expected account0 solana public key");
  we(i, 33, "expected account0 evm public key"), we(o, 33, "expected account0 bitcoin public key"), we(s, 32, "expected account0 solana public key");
  const a = typeof r == "string" ? Y(r) : be(r, "recipient public key");
  return we(a, ye, "recipient public key"), md([
    "standard-upgrade-hd-seed",
    Gt(e, "request id"),
    Nr(t),
    "hd-seed",
    i,
    o,
    s,
    a
  ]);
}
async function TA(e, t, n, r) {
  const i = Nr(t), o = Gt(e, "request id");
  return {
    purpose: "standard-upgrade-hd-seed",
    name: i,
    requestId: o,
    operationHash: await IA(
      o,
      i,
      n,
      r
    )
  };
}
function eb(e) {
  const t = bA(e), n = t.purpose === "agent-deliver" || t.purpose === "agent-sign" ? t : null, r = t.purpose === "standard-reveal" || t.purpose === "standard-upgrade-keypair" || t.purpose === "standard-upgrade-hd-seed" ? t : null, i = new Uint8Array(), o = [...De(j_)];
  return Rt(o, De(t.purpose)), Rt(o, De(t.name)), Rt(o, De(Cs)), Rt(o, new Uint8Array([hd])), Rt(o, n ? De(n.grantId) : r ? De(r.requestId) : i), Rt(o, i), Rt(
    o,
    t.purpose === "agent-sign" ? De(t.signScheme) : t.purpose === "standard-upgrade-keypair" ? De(t.curve) : t.purpose === "standard-upgrade-hd-seed" ? De("hd-seed") : i
  ), Rt(o, t.purpose === "agent-sign" ? yf(t.digest) : i), Rt(o, n ? be(n.approvalNonce, "approval nonce") : i), Rt(o, n ? mA(n.approvalExpiresAtUnix) : i), Rt(
    o,
    n ? Cr(n.operationHash) : r ? Cr(r.operationHash) : i
  ), new Uint8Array(o);
}
async function PA(e, t, n, r, i) {
  if (r.kind !== void 0 && r.kind !== "static")
    throw new Error("protected DEK release requires a static protected record");
  if (tr(r.name) !== tr(i.name))
    throw new Error("protected DEK release context name does not match record name");
  await xA(i);
  const o = await yA(n), s = await pf(e, t, r);
  try {
    return await wA(s, o, i);
  } finally {
    s.fill(0);
  }
}
function OA(e = "secp256k1") {
  if (or(e) === "ed25519") {
    const n = gt.utils.randomSecretKey();
    try {
      return { privateKey: n, publicKey: q(gt.getPublicKey(n)) };
    } catch (r) {
      throw n.fill(0), r;
    }
  }
  const t = ge.utils.randomSecretKey();
  return { privateKey: t, publicKey: q(ge.getPublicKey(t, !0)) };
}
function Nh(e) {
  return Nt(e.toString(16).padStart(ye * 2, "0"));
}
function Ls(e, t, n, r = {}) {
  if (of(n), !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => s !== "schnorrAuxRand"))
    throw new Error("unsupported signing option; script trees are not supported");
  const i = gA(e);
  let o;
  try {
    const s = yf(t);
    if (n === wd) {
      const a = ge.sign(s, i, { prehash: !1, lowS: !0, format: "recovered" });
      return {
        scheme: n,
        signature: q(a.slice(1)),
        recovery_id: a[0] ?? null
      };
    }
    if (n === Cc)
      return {
        scheme: n,
        signature: q(ge.sign(s, i, { prehash: !1, lowS: !0, format: "der" })),
        recovery_id: null
      };
    if (n === nf) {
      o = r.schnorrAuxRand !== void 0 ? Dr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ye)), we(o, ye, "schnorr aux randomness");
      const a = Pr.sign(s, i, o);
      if (!Pr.verify(a, s, Pr.getPublicKey(i))) throw new Error("signing self-verification failed");
      return { scheme: n, signature: q(a), recovery_id: null };
    }
    if (n === $s) {
      const a = ge.getPublicKey(i, !0), c = gf(a.slice(1));
      let d = BigInt(`0x${q(i)}`);
      a[0] === 3 && (d = ds - d);
      const u = BigInt(`0x${q(Pr.utils.taggedHash("TapTweak", a.slice(1)))}`);
      if (u >= ds) throw new Error("invalid taproot tweak");
      let l = (d + u) % ds;
      if (l === 0n) throw new Error("invalid taproot signing key");
      let f = Nh(l);
      try {
        c.toBytes(!0)[0] === 3 && (l = ds - l, f.fill(0), f = Nh(l)), o = r.schnorrAuxRand !== void 0 ? Dr(r.schnorrAuxRand, "schnorr aux randomness") : crypto.getRandomValues(new Uint8Array(ye)), we(o, ye, "schnorr aux randomness");
        const p = Pr.sign(s, f, o);
        if (!Pr.verify(p, s, c.toBytes(!0).slice(1))) throw new Error("Taproot signing self-verification failed");
        return { scheme: n, signature: q(p), recovery_id: null };
      } finally {
        f.fill(0);
      }
    }
    throw new Error("unsupported signing scheme");
  } finally {
    o?.fill(0), i.fill(0);
  }
}
async function BA(e, t, n, r, i, o = {}) {
  if (n.kind !== "keypair" || !n.publicKey)
    throw new Error("protected signing requires a keypair protected record");
  if (of(i), or(n.curve) !== "secp256k1") throw new Error("digest signing requires a secp256k1 protected record");
  const s = await vn(e, t, n);
  try {
    if (q(ge.getPublicKey(s, !0)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Ls(s, r, i, o);
  } finally {
    s.fill(0);
  }
}
function Hc(e, t) {
  const n = zu(t), r = Dr(e, "Ed25519 seed");
  try {
    we(r, ye, "Ed25519 seed");
    const i = gt.sign(n, r);
    if (!gt.verify(i, n, gt.getPublicKey(r), { zip215: !1 }))
      throw new Error("Ed25519 signing self-verification failed");
    return { scheme: Rs, signature: q(i), recovery_id: null };
  } finally {
    r.fill(0);
  }
}
function wf(e) {
  if (!/^[0-9a-fA-F]{64}$/.test(e)) throw new Error("expected a 32-byte Ed25519 public key");
  const t = Nt(e);
  if (!gt.utils.isValidPublicKey(t, !1)) throw new Error("invalid Ed25519 public key");
  return t;
}
async function CA(e, t, n, r) {
  if (n.kind !== "keypair" || n.curve !== "ed25519" || !n.publicKey)
    throw new Error("exact-message signing requires an Ed25519 keypair protected record");
  const i = zu(r);
  if (i.length === 0) throw new Error("protected Ed25519 message must not be empty");
  wf(n.publicKey);
  const o = await vn(e, t, n);
  try {
    if (we(o, ye, "Ed25519 seed"), q(gt.getPublicKey(o)) !== n.publicKey.toLowerCase())
      throw new Error("protected signing key does not match record public key");
    return Hc(o, i);
  } finally {
    o.fill(0);
  }
}
function Uc(e) {
  return ib(wf(e));
}
function tb(e) {
  const t = e.rootMetadata?.daemon?.verificationKeys?.find(
    (n) => n.alg === "ed25519" && n.keyId === e.keyId
  );
  if (!t)
    throw new Error("daemon verification key is not pinned");
  return gt.verify($h(e.signature), De(e.message), $h(t.publicKey));
}
function nb(e) {
  const t = Nt(e.trim());
  if (t.length === 33 && (t[0] === 2 || t[0] === 3) && ge.utils.isValidPublicKey(t))
    return t;
  if (t.length === 65 && t[0] === 4 && ge.utils.isValidPublicKey(t))
    return ge.Point.fromBytes(t).toBytes(!0);
  throw new Error("expected a valid secp256k1 public key");
}
const RA = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", $A = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", HA = 1, UA = 734539939, ds = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141");
function LA(e) {
  return Du(ee(e));
}
function rb(e) {
  const t = ee(ee(e)).slice(0, 4), n = new Uint8Array(e.length + t.length);
  return n.set(e), n.set(t, e.length), ib(n);
}
function ib(e) {
  let t = BigInt(`0x${q(e)}`), n = "";
  for (; t > 0n; ) {
    const i = Number(t % 58n);
    t /= 58n, n = RA[i] + n;
  }
  let r = 0;
  for (const i of e) {
    if (i !== 0) break;
    r += 1;
  }
  return "1".repeat(r) + n;
}
function NA(e) {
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
function DA(e) {
  return [...e].map((t) => t.charCodeAt(0) >>> 5).concat([0], [...e].map((t) => t.charCodeAt(0) & 31));
}
function zA(e, t, n) {
  const r = DA(e).concat(t), i = NA(r.concat([0, 0, 0, 0, 0, 0])) ^ n;
  return [0, 1, 2, 3, 4, 5].map((o) => i >>> 5 * (5 - o) & 31);
}
function MA(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >>> i & s);
  return i && o.push(r << n - i & s), o;
}
function Kl(e, t, n) {
  const r = t === 0 ? HA : UA, i = [t].concat(MA(n, 8, 5));
  return `${e}1${i.concat(zA(e, i, r)).map((o) => $A[o]).join("")}`;
}
function ob(e) {
  const t = e.toLowerCase(), n = q(xc(De(t)));
  return [...t].map((r, i) => /[a-f]/.test(r) && Number.parseInt(n[i], 16) >= 8 ? r.toUpperCase() : r).join("");
}
function gf(e) {
  const t = BigInt(`0x${q(Pr.utils.taggedHash("TapTweak", e))}`);
  if (t >= ds) throw new Error("invalid taproot tweak");
  const n = ge.Point.fromBytes(new Uint8Array([2, ...e])), r = t === 0n ? n : n.add(ge.Point.BASE.multiply(t));
  if (r.equals(ge.Point.ZERO)) throw new Error("invalid taproot output key");
  return r;
}
function sb(e) {
  return gf(nb(e).slice(1)).toBytes(!0).slice(1);
}
function zr(e) {
  const t = nb(e), n = ge.Point.fromBytes(t), r = n.toBytes(!1).slice(1), i = xc(r), o = LA(t), s = new Uint8Array(21);
  s[0] = 0, s.set(o, 1);
  const a = n.toBytes(!1).slice(1, 33), c = gf(a);
  return {
    eth: `0x${ob(q(i.slice(-20)))}`,
    btc_legacy: rb(s),
    btc_segwit: Kl("bc", 0, o),
    btc_taproot: Kl("bc", 1, c.toBytes(!1).slice(1, 33))
  };
}
const KA = 512, ab = "avibe-vault-signed-context-replay:v2", FA = "avibe-vault-signed-context-replay:v2", jA = "avibe-vault-signed-context-replay:v2", Qt = /* @__PURE__ */ new Map();
let Dh = !1, ls = null;
function qt(e) {
  return typeof e == "object" && e !== null;
}
function Dn(e, t) {
  if (typeof e != "string" || e.length === 0) throw new w("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function ts(e, t) {
  if (e !== void 0) {
    if (typeof e != "string") throw new w("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function Jd(e, t) {
  if (e !== void 0) {
    if (!Array.isArray(e) || !e.every((n) => typeof n == "string"))
      throw new w("invalid_payload", `${t} must be a string array`);
    return e;
  }
}
function VA(e, t) {
  if (e !== "static" && e !== "keypair") throw new w("invalid_payload", `${t} must be static or keypair`);
  return e;
}
function qA(e) {
  if (e !== "agent-deliver" && e !== "sign" && e !== "reveal")
    throw new w("invalid_payload", "context purpose is invalid");
  return e;
}
function Fl(e, t) {
  if (typeof e != "number" || !Number.isSafeInteger(e) || e < 0)
    throw new w("invalid_payload", `${t} must be a non-negative integer`);
  return e;
}
function WA(e, t) {
  if (!Array.isArray(e) || e.length < 16 || e.length > 128 || !e.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
    throw new w("invalid_payload", `${t} must contain 16..128 byte integers`);
  return e;
}
function mf(e, t) {
  if (!qt(e)) throw new w(t, "agent delivery context.release must be an object");
  return {
    name: Dn(e.name, "context.release.name"),
    ttlSecs: Fl(e.ttlSecs, "context.release.ttlSecs"),
    approvalNonce: WA(e.approvalNonce, "context.release.approvalNonce"),
    approvalExpiresAtUnix: Fl(e.approvalExpiresAtUnix, "context.release.approvalExpiresAtUnix"),
    operationHash: Dn(e.operationHash, "context.release.operationHash")
  };
}
function le(e) {
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(le).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${le(t[n])}`).join(",")}}`;
}
function bf(e) {
  const t = qt(e) ? e : null;
  if (!t) throw new w("invalid_payload", "context must be an object");
  if (t.v !== 2) throw new w("invalid_payload", "context version must be 2");
  const n = qA(t.purpose);
  Dn(t.requestId, "context.requestId"), t.grantId !== void 0 && ts(t.grantId, "context.grantId");
  const r = qt(t.display) ? t.display : null;
  if (!r) throw new w("invalid_payload", "context.display must be an object");
  if (!Array.isArray(r.secrets) || r.secrets.length === 0)
    throw new w("invalid_payload", "context.display.secrets must be a non-empty array");
  r.secrets.forEach((c, d) => {
    if (!qt(c)) throw new w("invalid_payload", `context.display.secrets[${d}] must be an object`);
    Dn(c.name, `context.display.secrets[${d}].name`), VA(c.kind, `context.display.secrets[${d}].kind`);
  }), r.sessionLabel !== void 0 && ts(r.sessionLabel, "context.display.sessionLabel"), r.command !== void 0 && ts(r.command, "context.display.command"), r.egress !== void 0 && ts(r.egress, "context.display.egress");
  const i = r.source;
  if (i !== void 0) {
    if (!qt(i)) throw new w("invalid_payload", "context.display.source must be an object");
    i.env !== void 0 && Jd(i.env, "context.display.source.env"), i.tags !== void 0 && Jd(i.tags, "context.display.source.tags"), i.skills !== void 0 && Jd(i.skills, "context.display.source.skills");
  }
  r.grantTtlSeconds !== void 0 && Fl(r.grantTtlSeconds, "context.display.grantTtlSeconds");
  const o = qt(t.signature) ? t.signature : null;
  if (!o) throw new w("invalid_payload", "context.signature must be an object");
  if (o.alg !== "ed25519") throw new w("invalid_payload", "context signature alg must be ed25519");
  Dn(o.keyId, "context.signature.keyId"), Dn(o.value, "context.signature.value");
  const s = t.agent;
  if (s !== void 0) {
    if (!qt(s)) throw new w("invalid_payload", "context.agent must be an object");
    const c = qt(s.publicKey) ? s.publicKey : null;
    if (!c) throw new w("invalid_payload", "context.agent.publicKey must be an object");
    Dn(c.public_key, "context.agent.publicKey.public_key"), c.fingerprint !== void 0 && ts(c.fingerprint, "context.agent.publicKey.fingerprint"), Dn(s.fingerprint, "context.agent.fingerprint");
  }
  const a = t.release;
  if (n === "agent-deliver") {
    const c = mf(a, "invalid_payload");
    if (r.grantTtlSeconds === void 0)
      throw new w("invalid_payload", "agent delivery context must display its release TTL");
    if (r.grantTtlSeconds !== c.ttlSecs)
      throw new w("invalid_payload", "signed release TTL does not match display TTL");
  } else if (a !== void 0 && !qt(a))
    throw new w("invalid_payload", "context.release must be an object");
  return Dn(t.expiresAt, "context.expiresAt"), t;
}
function bd(e) {
  const { signature: t, ...n } = e;
  return le(n);
}
function vf(e) {
  if (e.context.purpose !== e.expectedPurpose)
    throw new w("invalid_context", `${e.expectedPurpose} context has the wrong purpose`);
  if (!e.context.display.secrets.some(
    (n) => n.name === e.secret.name && n.kind === e.secret.kind
  )) {
    const n = e.secret.kind === "keypair" ? "key" : "secret";
    throw new w("invalid_context", `${e.expectedPurpose} context does not cover the requested ${n}`);
  }
}
function Lc(e) {
  if (e.expectedPurpose && e.context.purpose !== e.expectedPurpose)
    throw new w("invalid_context", "signed context purpose does not match operation");
  const t = e.now ?? Date.now(), n = Date.parse(e.context.expiresAt);
  if (!Number.isFinite(n) || n <= t)
    throw new w("context_expired", "signed context is expired", !0);
  if (!tb({
    rootMetadata: e.rootMetadata,
    keyId: e.context.signature.keyId,
    signature: e.context.signature.value,
    message: bd(e.context)
  })) throw new w("invalid_context_signature", "signed context signature is invalid");
  if (e.context.purpose === "agent-deliver" && mf(e.context.release, "invalid_context").approvalExpiresAtUnix * 1e3 <= t)
    throw new w("context_expired", "signed release approval is expired", !0);
}
function xf(e) {
  for (const [t, n] of Qt)
    n <= e && Qt.delete(t);
}
function GA() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function To() {
  return typeof window < "u";
}
function kf() {
  return new w("context_replay_state_unavailable", "signed context replay state is unavailable", !0);
}
function cb(e) {
  const t = GA();
  if (!t && e && To()) throw kf();
  return t;
}
function db(e, t) {
  const n = /* @__PURE__ */ new Map();
  if (!qt(e) || e.version !== 2 || !Array.isArray(e.entries)) return n;
  for (const r of e.entries) {
    if (!Array.isArray(r) || r.length !== 2) continue;
    const [i, o] = r;
    typeof i != "string" || i.length === 0 || typeof o != "number" || !Number.isFinite(o) || o > t && n.set(i, Math.max(n.get(i) ?? 0, o));
  }
  return n;
}
function Sf(e = Date.now(), t = !1) {
  xf(e);
  const n = cb(t);
  if (n)
    try {
      n.setItem(ab, JSON.stringify({ version: 2, entries: [...Qt] }));
    } catch {
      if (t && To()) throw kf();
    }
}
function lb(e, t = Date.now(), n = !0) {
  for (const [r, i] of e)
    i > t && Qt.set(r, Math.max(Qt.get(r) ?? 0, i));
  n && Sf(t);
}
function _f() {
  if (!(ls || typeof BroadcastChannel > "u"))
    try {
      ls = new BroadcastChannel(FA), ls.addEventListener("message", (e) => {
        const t = qt(e.data) ? e.data : null;
        !t || t.type !== "signed-context-consumed" || lb(db({ version: 2, entries: t.entries }, Date.now()));
      });
    } catch {
      ls = null;
    }
}
function ZA(e = Date.now()) {
  Dh || (_f(), ub(e, To()), Dh = !0);
}
function ub(e = Date.now(), t = !1) {
  _f();
  const n = cb(t);
  if (n)
    try {
      lb(db(JSON.parse(n.getItem(ab) ?? "null"), e), e, !1), xf(e);
    } catch {
      if (t && To()) throw kf();
      Sf(e);
    }
}
function YA(e) {
  _f();
  try {
    ls?.postMessage({ type: "signed-context-consumed", entries: e });
  } catch {
  }
}
function XA() {
  const t = globalThis.navigator?.locks;
  return !t || typeof t != "object" || typeof t.request != "function" ? null : t;
}
async function JA(e) {
  const t = XA();
  if (t) return await t.request(jA, { mode: "exclusive" }, e);
  if (typeof window < "u")
    throw new w("context_replay_lock_unavailable", "signed context replay lock is unavailable", !0);
  return await e();
}
function fb(e, t) {
  ZA(t);
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = Date.parse(r.expiresAt);
    if (!Number.isFinite(i) || i <= t)
      throw new w("context_expired", "signed context is expired", !0);
    n.set(r.requestId, Math.max(n.get(r.requestId) ?? 0, i));
  }
  xf(t);
  for (const r of n.keys())
    if (Qt.has(r))
      throw new w("context_replayed", "signed context requestId was already used", !0);
  if (Qt.size + n.size > KA)
    throw new w("context_replay_cache_full", "signed context replay cache is full", !0);
  return n;
}
function Po(e, t = Date.now()) {
  fb(e, t);
}
async function Ns(e, t = Date.now()) {
  const n = [...e];
  await JA(() => {
    ub(t, To());
    const r = fb(n, t), i = /* @__PURE__ */ new Map();
    for (const o of r.keys()) i.set(o, Qt.get(o));
    for (const [o, s] of r) Qt.set(o, s);
    try {
      Sf(t, To());
    } catch (o) {
      for (const [s, a] of i)
        a === void 0 ? Qt.delete(s) : Qt.set(s, a);
      throw o;
    }
    YA([...r]);
  });
}
async function QA(e, t) {
  if (e.purpose !== "agent-deliver") throw new w("invalid_context", "context is not an agent delivery");
  if (!e.grantId) throw new w("invalid_context", "agent delivery context is missing grantId");
  const n = mf(e.release, "invalid_context");
  if (n.name !== t) throw new w("invalid_context", "signed release name does not match release item");
  if (e.display.grantTtlSeconds === void 0 || e.display.grantTtlSeconds !== n.ttlSecs)
    throw new w("invalid_context", "signed release TTL does not match display TTL");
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
function eE(e) {
  if (!e.agent) throw new w("invalid_context", "agent delivery context is missing agent key");
  if (e.agent.publicKey.fingerprint && e.agent.publicKey.fingerprint !== e.agent.fingerprint)
    throw new w("invalid_context", "agent public key fingerprint mismatch");
  return { ...e.agent.publicKey, fingerprint: e.agent.fingerprint };
}
async function tE(e) {
  const t = e.map((n) => bd(n));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(le(t))));
}
function zh(e) {
  return le(e.display);
}
const La = "Avibe Vault", Mh = "avibe-vault";
function Oo(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function nn(e) {
  const t = new ArrayBuffer(e.byteLength);
  return new Uint8Array(t).set(e), t;
}
function pb() {
  return nn(crypto.getRandomValues(new Uint8Array(32)));
}
function hb(e) {
  try {
    return Y(e);
  } catch {
    return null;
  }
}
function Af(e, t) {
  if (e instanceof ArrayBuffer || ArrayBuffer.isView(e))
    return nn(xi(e));
  if (typeof e == "string") {
    const n = hb(e);
    return nn(n ?? new TextEncoder().encode(e));
  }
  if (Array.isArray(e))
    return nn(Uint8Array.from(e));
  throw new Error("webauthn bytes are missing");
}
function Qd(e) {
  if (typeof e != "object" || e === null || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null)
    throw new Error("invalid webauthn creation options object");
  return e;
}
function nE(e) {
  if (typeof e != "string" || e.length === 0 || e.length > 88 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(e) || /[+/]/.test(e) && /[-_]/.test(e))
    throw new Error("invalid webauthn user.id encoding");
  const t = e.replace(/-/g, "+").replace(/_/g, "/"), n = hb(t);
  if (!n || n.byteLength === 0 || n.byteLength > 64)
    throw new Error("webauthn user.id must be 1-64 bytes");
  const r = J(n);
  if (t !== r && t !== r.replace(/=+$/, ""))
    throw new Error("invalid webauthn user.id encoding");
  return nn(n);
}
function rE(e) {
  const t = Af(e);
  if (t.byteLength === 0 || t.byteLength > 64)
    throw new Error("vault user handle must be 1-64 bytes");
  return t;
}
function Kh(e) {
  if (Array.isArray(e))
    return e.map((t) => {
      const n = Oo(t);
      if (!n || n.type !== "public-key")
        throw new Error("invalid WebAuthn credential descriptor");
      return {
        type: "public-key",
        id: Af(n.id),
        ...Array.isArray(n.transports) ? { transports: n.transports } : {}
      };
    });
}
function Fh(e) {
  return !Array.isArray(e) || e.length === 0 ? [
    { type: "public-key", alg: -7 },
    { type: "public-key", alg: -257 }
  ] : e.map((t) => {
    const n = Oo(t);
    if (!n || n.type !== "public-key" || typeof n.alg != "number")
      throw new Error("invalid WebAuthn pubKeyCredParams");
    return { type: "public-key", alg: n.alg };
  });
}
function jh(e) {
  return {
    ...Oo(e) ?? {},
    residentKey: "required",
    userVerification: "required"
  };
}
function Vh(e) {
  if (e === "none" || e === "indirect" || e === "direct" || e === "enterprise") return e;
}
function qh(e, t, n) {
  const r = Oo(e) ?? {}, i = Oo(r.prf) ?? {};
  if (!t)
    return { ...r, prf: i };
  const o = { first: nn(t) };
  if (n) {
    if (n.byteLength !== 32 || Te(t, n))
      throw new Error("passkey PRF probe salt must be 32 bytes distinct from primary salt");
    o.second = nn(n);
  }
  return {
    ...r,
    prf: { ...i, eval: o }
  };
}
function et() {
  return window.location.hostname;
}
function Ef(e) {
  const t = e.authzCreationOptions === void 0 ? void 0 : Qd(e.authzCreationOptions), n = t && Object.prototype.hasOwnProperty.call(t, "webauthn") ? Qd(t.webauthn) : t, r = typeof t?.challenge_id == "string" ? t.challenge_id : void 0, i = Oo(n?.rp), o = typeof i?.id == "string" ? i.id : void 0;
  if (o && o !== e.rpId)
    throw new Error("webauthn rp_id does not match sandbox host");
  if (!n)
    return {
      options: {
        rp: { name: La, id: e.rpId },
        user: {
          id: rE(e.vaultUserHandle),
          name: e.vaultUserHandle || Mh,
          displayName: e.displayName || La
        },
        challenge: pb(),
        pubKeyCredParams: Fh(void 0),
        authenticatorSelection: jh(void 0),
        extensions: qh(void 0, e.prfSalt, e.probeSalt)
      }
    };
  const s = Qd(n.user);
  return {
    options: {
      rp: {
        name: typeof i?.name == "string" ? i.name : La,
        id: e.rpId
      },
      user: {
        id: nE(s.id),
        name: typeof s.name == "string" ? s.name : e.vaultUserHandle || Mh,
        displayName: typeof s.displayName == "string" ? s.displayName : e.displayName || La
      },
      challenge: Af(n.challenge),
      pubKeyCredParams: Fh(n.pubKeyCredParams),
      authenticatorSelection: jh(n.authenticatorSelection),
      extensions: qh(n.extensions, e.prfSalt, e.probeSalt),
      ...Kh(n.excludeCredentials) ? { excludeCredentials: Kh(n.excludeCredentials) } : {},
      ...typeof n.timeout == "number" ? { timeout: n.timeout } : {},
      ...Vh(n.attestation) ? { attestation: Vh(n.attestation) } : {}
    },
    ...r ? { challengeId: r } : {}
  };
}
function iE(e) {
  if (e.length === 0) throw new Error("passkey-not-configured");
  if (e.length > 1) throw new Error("passkey-multiple-not-supported");
  return e[0];
}
function yb(e, t, n, r) {
  const i = iE(e), o = {
    challenge: n ? nn(n) : pb(),
    rpId: t,
    userVerification: "required",
    extensions: eA(i.prfSalt, r)
  };
  return i.credentialId && (o.allowCredentials = [
    {
      type: "public-key",
      id: nn(Y(i.credentialId))
    }
  ]), o;
}
function oE(e, t, n) {
  const r = {
    challenge: nn(n),
    rpId: t,
    userVerification: "required"
  }, i = e.filter((o) => o.credentialId).map((o) => ({ type: "public-key", id: nn(Y(o.credentialId)) }));
  return i.length > 0 && (r.allowCredentials = i), r;
}
function If(e, t) {
  return {
    publicKey: e,
    ...t ? { signal: t } : {}
  };
}
function wb(e) {
  return {
    id: e.id,
    rawId: J(e.rawId),
    type: e.type
  };
}
function gb(e) {
  const t = e.response, n = typeof t.getTransports == "function" ? t.getTransports() : [];
  return {
    ...wb(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      attestationObject: J(t.attestationObject),
      transports: n
    }
  };
}
function Qs(e) {
  const t = e.response;
  return {
    ...wb(e),
    response: {
      clientDataJSON: J(t.clientDataJSON),
      authenticatorData: J(t.authenticatorData),
      signature: J(t.signature),
      userHandle: t.userHandle ? J(t.userHandle) : null
    }
  };
}
class ni extends Ee {
  constructor(t = "passkey-timeout") {
    super("passkey_timeout", t, { retryable: !0 }), this.name = "PasskeyTimeoutError";
  }
}
const sE = /* @__PURE__ */ new Set([
  "AbortError",
  "UnknownError",
  "InvalidStateError",
  "NetworkError",
  "NotReadableError",
  "NotSupportedError",
  "SecurityError",
  "ConstraintError"
]);
function Tf(e, t) {
  if (t?.aborted) {
    const r = t.reason;
    if (r instanceof Error) return r;
  }
  if (e instanceof Ee) return e;
  if (vd(e))
    return new Ee("passkey_cancelled", "passkey-cancelled", { retryable: !0 });
  const n = Pf(e);
  return sE.has(n) ? new Ee("passkey_transport_error", vb(e) || "passkey-transport-error", {
    retryable: !0
  }) : e;
}
function mb(e) {
  if (!e) return;
  const t = e.response;
  if (!t || t.authenticatorData === void 0 || t.authenticatorData === null)
    return;
  const n = xi(t.authenticatorData, "authenticatorData");
  return n.byteLength < 33 ? !1 : (n[32] & 4) !== 0;
}
function bb(e, t, n = "exact32") {
  const r = e?.getClientExtensionResults(), i = r?.prf?.results?.first;
  if (!i) throw new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
  const o = xi(i, "passkey PRF output");
  if (o.byteLength === 0 || n === "exact32" && o.byteLength !== 32)
    throw o.fill(0), new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
  if (!t) return { first: o };
  const s = r?.prf?.results?.second;
  if (!s)
    throw o.fill(0), new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
  const a = xi(s, "passkey PRF probe output");
  if (a.byteLength === 0 || n === "exact32" && a.byteLength !== 32)
    throw o.fill(0), a.fill(0), new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
  return { first: o, second: a };
}
function aE(e) {
  let t = fo();
  for (; Te(t, e); )
    t.fill(0), t = fo();
  return t;
}
async function Bo(e, t, n, r) {
  let i;
  try {
    i = await navigator.credentials.get(
      If(
        yb(e, t, void 0, r?.probeSalt),
        n
      )
    );
  } catch (f) {
    throw Tf(f, n);
  }
  if (!i) throw new Ee("passkey_cancelled", "passkey-cancelled", { retryable: !0 });
  const o = mb(i), s = r?.checkWeakKey === !0;
  if ((s || r?.requireUv === !0) && o === !1)
    throw new Ee("passkey_uv_missing", "passkey-uv-missing");
  const { first: a, second: c } = bb(
    i,
    r?.probeSalt !== void 0,
    s ? "deferToWeakKey" : "nonEmpty"
  ), d = J(i.rawId), l = e.find((f) => f.credentialId === d)?.prfSalt ?? e[0].prfSalt;
  if (s)
    try {
      Cu({
        prfOutput: a,
        prfSalt: l,
        ...c && r.probeSalt ? { probeOutput: c, probeSalt: r.probeSalt } : {},
        credentialId: d,
        rpId: t
      });
    } catch (f) {
      throw a.fill(0), c?.fill(0), f;
    }
  return {
    prfOutput: a,
    prfSalt: l,
    credentialId: d,
    ...o !== void 0 ? { uv: o } : {},
    ...c ? { probeOutput: c } : {}
  };
}
async function Nc(e, t, n, r, i) {
  const o = yb(e, t, n);
  i !== void 0 && (o.timeout = i);
  let s;
  try {
    s = await navigator.credentials.get(
      If(o, r)
    );
  } catch (l) {
    throw Tf(l, r);
  }
  if (!s) throw new Ee("passkey_cancelled", "passkey-cancelled", { retryable: !0 });
  const a = mb(s);
  if (a === !1)
    throw new Ee("passkey_uv_missing", "passkey-uv-missing");
  const { first: c } = bb(s, !1, "exact32"), d = J(s.rawId), u = e.find((l) => l.credentialId === d);
  return {
    prfOutput: c,
    prfSalt: u?.prfSalt ?? e[0].prfSalt,
    credentialId: d,
    ...a !== void 0 ? { uv: a } : {},
    assertion: Qs(s)
  };
}
async function cE(e, t, n, r) {
  if (!await navigator.credentials.get(
    If(oE(e, t, n), r)
  )) throw new Error("passkey-cancelled");
}
const dE = /ancestor|not the same as its|cross-?origin|different origin/i;
function Pf(e) {
  return typeof e?.name == "string" ? e.name : "";
}
function vb(e) {
  return e instanceof Error || typeof e?.message == "string" ? e.message : typeof e == "string" ? e : "";
}
function xb(e) {
  const t = Pf(e);
  return t === "SecurityError" || t === "NotSupportedError" || dE.test(vb(e));
}
function vd(e) {
  return Pf(e) === "NotAllowedError" && !xb(e);
}
function Of(e) {
  const { options: t, challengeId: n } = Ef(e);
  return navigator.credentials.create({
    publicKey: t
  }).then((i) => {
    if (!i) throw new Error("passkey-cancelled");
    const o = J(i.rawId), s = gb(i), a = e.authzCreationOptions !== void 0;
    return {
      credentialId: o,
      ...a ? { authzRegistration: n ? { challenge_id: n, credential: s } : s } : {}
    };
  });
}
async function lE(e) {
  const t = e.probeSalt ? xi(e.probeSalt, "passkey PRF probe salt") : aE(e.prfSalt);
  try {
    const { options: n, challengeId: r } = Ef({
      rpId: e.rpId,
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions,
      prfSalt: e.prfSalt,
      probeSalt: t
    });
    let i;
    try {
      i = await navigator.credentials.create({
        publicKey: n,
        ...e.abortSignal ? { signal: e.abortSignal } : {}
      });
    } catch (h) {
      throw Tf(h, e.abortSignal);
    }
    if (!i) throw new Ee("passkey_cancelled", "passkey-cancelled", { retryable: !0 });
    const o = J(i.rawId), s = gb(i), a = r ? { challenge_id: r, credential: s } : s, c = typeof i.getClientExtensionResults == "function" ? i.getClientExtensionResults() : void 0;
    if (c?.prf?.enabled === !1)
      throw new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
    const d = c?.prf?.results, u = d?.first !== void 0, l = d?.second !== void 0;
    if (!u && !l) {
      const h = await Bo(
        [{ credentialId: o, prfSalt: e.prfSalt }],
        e.rpId,
        e.abortSignal,
        { probeSalt: t, checkWeakKey: !0 }
      );
      return h.probeOutput?.fill(0), { credentialId: o, authzRegistration: a, prfOutput: h.prfOutput, prfSalt: h.prfSalt };
    }
    if (!u || !l)
      throw new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
    const f = xi(d.first, "passkey PRF output"), p = xi(d.second, "passkey PRF probe output");
    try {
      if (f.byteLength === 0 || p.byteLength === 0)
        throw new Ee("passkey_prf_unavailable", "passkey-prf-unavailable");
      return Cu({
        prfOutput: f,
        prfSalt: e.prfSalt,
        probeOutput: p,
        probeSalt: t,
        credentialId: o,
        rpId: e.rpId
      }), { credentialId: o, authzRegistration: a, prfOutput: f, prfSalt: e.prfSalt };
    } catch (h) {
      throw f.fill(0), h;
    } finally {
      p.fill(0);
    }
  } finally {
    t.fill(0);
  }
}
const kb = new TextEncoder(), uE = /^[0-9a-f]{64}$/, fE = "avibe:last-copy:v1:", pE = [
  "passkey_copy_switched",
  "passkey_cancelled",
  "passkey_timeout",
  "passkey_transport_error",
  "passkey_prf_unavailable",
  "passkey_prf_weak_key",
  "passkey_uv_missing",
  "passkey_wrong_credential",
  "passkey_unwrap_failed_legacy",
  "passkey_copy_auth_failed",
  "staged_passkey_unwrap_failed",
  "vault_root_corrupted"
], hE = new Set(pE);
function Wh(e) {
  return q(ee(kb.encode(e))).slice(0, 16);
}
function yE(e, t) {
  return `${fE}${Wh(e.toLowerCase())}:${Wh(t)}`;
}
function Sb(e) {
  return typeof e == "string" && hE.has(e);
}
function _b(e, t) {
  return !Sb(e) || typeof t != "number" || !Number.isInteger(t) || t < 1 || t > 5 ? null : {
    outcome_code: e,
    copy_count: t
  };
}
function Dc(e) {
  if (typeof e != "object" || e === null || Array.isArray(e))
    throw new w("invalid_payload", "driftSuppressionHint must be an object");
  const t = Object.getPrototypeOf(e);
  if (t !== Object.prototype && t !== null)
    throw new w("invalid_payload", "driftSuppressionHint must be a plain object");
  const n = e;
  if (Object.keys(n).length !== 2 || !Object.prototype.hasOwnProperty.call(n, "expectedCopyId") || !Object.prototype.hasOwnProperty.call(n, "expectedRootSha256"))
    throw new w("invalid_payload", "driftSuppressionHint has missing or unexpected fields");
  const i = n.expectedCopyId, o = n.expectedRootSha256;
  if (typeof i != "string" || i !== "primary" && !gd(i))
    throw new w("invalid_payload", "driftSuppressionHint.expectedCopyId is invalid");
  if (typeof o != "string" || !uE.test(o))
    throw new w("invalid_payload", "driftSuppressionHint.expectedRootSha256 is invalid");
  return { expectedCopyId: i, expectedRootSha256: o };
}
function wE(e) {
  try {
    const t = { ...We(e) };
    return delete t.scheme, delete t.record_meta, delete t.dek_nonce, delete t.wrapped_dek, q(ee(kb.encode(le(t))));
  } catch {
    return null;
  }
}
function gE(e) {
  if (e === void 0) return null;
  try {
    const t = We(e);
    return t.copies.length !== 1 ? null : !Object.prototype.hasOwnProperty.call(t, "passkey_compat") || t.passkey_compat === void 0 ? 1 : Array.isArray(t.passkey_compat) && t.passkey_compat.length >= 1 && t.passkey_compat.length <= yd ? 1 + t.passkey_compat.length : null;
  } catch {
    return null;
  }
}
function mE(e, t) {
  if (t === "primary")
    return Array.isArray(e.copies) && e.copies.length >= 1;
  if (!Array.isArray(e.passkey_compat)) return !1;
  for (const n of e.passkey_compat)
    try {
      if (af(n).copy_id === t) return !0;
    } catch {
    }
  return !1;
}
function bE() {
  try {
    return typeof window < "u" && window.self !== window.top && typeof localStorage < "u" ? localStorage : null;
  } catch {
    return null;
  }
}
function vE(e, t) {
  if (!e) return null;
  try {
    const n = e.getItem(t);
    if (!n) return null;
    const r = JSON.parse(n);
    return typeof r != "object" || r === null || Array.isArray(r) || typeof r.copyId != "string" || typeof r.updatedAt != "string" || r.copyId !== "primary" && !gd(r.copyId) || !Number.isFinite(Date.parse(r.updatedAt)) ? null : { copyId: r.copyId, updatedAt: r.updatedAt };
  } catch {
    return null;
  }
}
function xE(e, t, n) {
  if (e)
    try {
      e.setItem(t, JSON.stringify({ copyId: n.copyId, updatedAt: n.updatedAt }));
    } catch {
    }
}
function Bf(e) {
  let t;
  try {
    t = We(e.wrapMeta);
  } catch {
    return { copySwitched: !1, clearDriftSuppressionHint: !1 };
  }
  const n = t.copies[0]?.credential_id, r = wE(t), i = !!(e.driftSuppressionHint && r !== null && e.driftSuppressionHint.expectedCopyId === e.matchedCopyId && e.driftSuppressionHint.expectedRootSha256 === r);
  if (!n || !e.vaultHost)
    return { copySwitched: !1, clearDriftSuppressionHint: i };
  const o = e.storage !== void 0 ? e.storage : bE(), s = yE(e.vaultHost, n), a = vE(o, s), c = a !== null && a.copyId !== e.matchedCopyId && mE(t, a.copyId) && !i, d = new Date(e.now ?? Date.now()).toISOString();
  if (xE(o, s, { copyId: e.matchedCopyId, updatedAt: d }), c) {
    const u = _b("passkey_copy_switched", e.copyCount);
    return {
      copySwitched: !0,
      clearDriftSuppressionHint: !1,
      ...u ? { diagnostic: u } : {}
    };
  }
  return { copySwitched: !1, clearDriftSuppressionHint: i };
}
function sr(e, t, n) {
  let r = null, i;
  if (e instanceof Ee)
    r = e.code, i = e.copyCount;
  else if (e instanceof ft)
    r = "passkey_prf_weak_key";
  else if (e instanceof w && Sb(e.code) && e.code !== "passkey_copy_switched")
    r = e.code;
  else if (vd(e))
    r = "passkey_cancelled";
  else if (e instanceof Error)
    switch (e.message) {
      case "passkey-cancelled":
        r = "passkey_cancelled";
        break;
      case "passkey-timeout":
        r = "passkey_timeout";
        break;
      case "passkey-transport-error":
        r = "passkey_transport_error";
        break;
      case "passkey-prf-unavailable":
        r = "passkey_prf_unavailable";
        break;
      case "passkey-prf-weak-key":
        r = "passkey_prf_weak_key";
        break;
      case "passkey-uv-missing":
        r = "passkey_uv_missing";
        break;
      case "passkey-wrong-credential":
        r = "passkey_wrong_credential";
        break;
      case "passkey-unwrap-failed-legacy":
        r = "passkey_unwrap_failed_legacy";
        break;
      case "passkey-copy-auth-failed":
        r = "passkey_copy_auth_failed";
        break;
      case "staged-passkey-unwrap-failed":
        r = "staged_passkey_unwrap_failed";
        break;
      case "vault-root-corrupted":
        r = "vault_root_corrupted";
        break;
      default:
        return null;
    }
  else
    return null;
  if (!r) return null;
  const o = i ?? gE(t) ?? n ?? null;
  return _b(r, o);
}
const Cf = {
  windowSeconds: 600,
  strictApprovals: !1,
  parentValueSealAllowed: !0
};
let jl = { ...Cf };
function kE(e) {
  return e === 300 || e === 600 || e === 1800 ? e : Cf.windowSeconds;
}
function SE(e, t) {
  if (e === 300 || e === 600 || e === 1800) return e;
  throw new w("invalid_payload", `${t}.windowSeconds must be 300, 600, or 1800`);
}
function Rf(e, t = "policy") {
  if (typeof e != "object" || e === null) throw new w("invalid_payload", `${t} must be an object`);
  const n = e;
  if (typeof n.strictApprovals != "boolean") throw new w("invalid_payload", `${t}.strictApprovals must be a boolean`);
  if (typeof n.parentValueSealAllowed != "boolean")
    throw new w("invalid_payload", `${t}.parentValueSealAllowed must be a boolean`);
  return {
    windowSeconds: SE(n.windowSeconds, t),
    strictApprovals: n.strictApprovals,
    parentValueSealAllowed: n.parentValueSealAllowed
  };
}
function _E(e) {
  if (typeof e != "object" || e === null) return { ...Cf };
  const t = e;
  return {
    windowSeconds: kE(t.windowSeconds),
    strictApprovals: t.strictApprovals === !0,
    parentValueSealAllowed: t.parentValueSealAllowed !== !1
  };
}
function $f(e) {
  return jl = _E(e), jl;
}
function rt() {
  return { ...jl };
}
const AE = "avibe-vault-lock:v1:", V = {
  vmk: null,
  wrapMeta: null,
  freshSetup: !1,
  scopeId: null
};
let Zn = null, Co = null, _i = null, Ds = null, Vl = null, nr = 0;
const zc = /* @__PURE__ */ new Set(), bs = /* @__PURE__ */ new Set();
let ro = 0, Ab = null;
const ql = /* @__PURE__ */ new Set();
function xd(e) {
  return ql.add(e), () => {
    ql.delete(e);
  };
}
function Eb(e) {
  for (const t of ql)
    try {
      t(e);
    } catch {
    }
}
function EE(e) {
  Ab = e;
}
function Gh() {
  return V.vmk ? "unlocked" : V.wrapMeta ? "locked" : "needs-setup";
}
function Ib(e) {
  Ab?.({
    state: Gh(),
    ...Zn !== null && Gh() === "unlocked" ? { expiresAt: Zn } : {},
    reason: e
  });
}
function Hf() {
  _i !== null && (clearTimeout(_i), _i = null);
}
function Ro() {
  Ds?.close(), Ds = null, Vl = null;
}
function IE(e) {
  const t = { scopeId: e };
  bs.add(t), kd(e);
  let n = !1;
  return () => {
    n || (n = !0, bs.delete(t), !V.vmk && xt.size === 0 && bs.size === 0 && Ro());
  };
}
function Tb(e) {
  const t = new TextEncoder().encode(e);
  let n = "";
  for (const r of t)
    n += String.fromCharCode(r);
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function TE(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619) >>> 0;
  return t.toString(16).padStart(8, "0");
}
function Uf(e) {
  const t = We(e);
  return typeof t.vault_user_handle == "string" && t.vault_user_handle.length > 0 ? Tb(t.vault_user_handle) : `wrap-${TE(e)}`;
}
function PE(e) {
  return Tb(e);
}
function kd(e) {
  if (typeof window > "u" || typeof BroadcastChannel > "u" || !e) {
    Ro();
    return;
  }
  const t = `${AE}${e}`;
  Vl !== t && (Ro(), Vl = t, Ds = new BroadcastChannel(t), Ds.onmessage = (n) => {
    const r = n.data;
    r?.type === "lock" && r.scopeId === e && Et({ broadcast: !1, reason: "manual-lock" });
  });
}
function OE() {
  V.scopeId && (kd(V.scopeId), Ds?.postMessage({ type: "lock", scopeId: V.scopeId }));
}
function wn() {
  return new Error("vault-operation-aborted");
}
function Pb(e = {}) {
  nr += 1;
  for (const t of zc)
    t.abort(wn());
  zc.clear();
  for (const [t, n] of xt)
    e.preserveAutoLockOperations && n.surviveAutoLock || (t.abort(wn()), xt.delete(t));
}
function yt(e) {
  const t = { ...We(e) };
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return t;
}
function mn(e, t) {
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
function qr(e, t) {
  return mn(yt(e), yt(t));
}
function po(e) {
  return zs(), !V.vmk || !V.wrapMeta ? !1 : qr(V.wrapMeta, e);
}
const xt = /* @__PURE__ */ new Map();
function Ob(e) {
  if (xt.size === 0) return;
  const t = yt(e);
  for (const [n, r] of xt)
    mn(r.root, t) || n.abort(wn());
}
function Vo(e, t = {}) {
  zs();
  const n = yt(e);
  if (V.wrapMeta && !mn(yt(V.wrapMeta), n) || (Mt(e), !V.wrapMeta || !mn(yt(V.wrapMeta), n))) throw wn();
  for (const d of xt.keys()) d.abort(wn());
  xt.clear();
  const r = ++ro, i = nr, o = t.surviveAutoLock === !0, s = o ? Zh() : Wl(), a = Zh(), c = new AbortController();
  return xt.set(c, { root: n, surviveAutoLock: o }), kd(V.scopeId), {
    freshSetup: s,
    signal: c.signal,
    assertCurrent: () => {
      if (zs(), c.signal.aborted || r !== ro || !o && i !== nr || !o && s !== Wl() || !V.wrapMeta || !mn(yt(V.wrapMeta), n)) throw wn();
    },
    lockIfCurrent: (d = {}) => c.signal.aborted || r !== ro ? !1 : Bb(i, n, d),
    release: (d = {}) => {
      const u = !d.completed && !c.signal.aborted && r === ro && a && !V.vmk && V.freshSetup && V.wrapMeta !== null && mn(yt(V.wrapMeta), n);
      xt.delete(c), c.abort(wn()), u && Cb(), !V.vmk && xt.size === 0 && bs.size === 0 && Ro();
    }
  };
}
function Bb(e, t, n = {}) {
  return e !== nr || !V.vmk || !V.wrapMeta || !mn(yt(V.wrapMeta), t) ? !1 : (Et(n), !0);
}
function Cb() {
  V.wrapMeta = null, V.freshSetup = !1, V.scopeId = null;
}
function BE(e = {}) {
  V.vmk?.fill(0), V.vmk = null, Zn = null, Co = null, Hf(), !e.preserveLockChannel && bs.size === 0 && Ro(), V.freshSetup && !e.preserveFreshSetupRoot && Cb();
}
function CE() {
  return Zn !== null && Date.now() >= Zn;
}
function zs() {
  return V.vmk && CE() ? (Et({ broadcast: !1, reason: "auto-lock" }), !1) : V.vmk !== null;
}
function Rb(e) {
  const t = setTimeout(() => {
    _i !== t || Co !== e || e.epoch !== nr || !V.vmk || (_i = null, Et({ broadcast: !1, reason: "auto-lock" }));
  }, Math.max(0, e.expiresAt - Date.now()));
  _i = t;
}
function $b(e, t = rt()) {
  if (!V.vmk)
    throw new Error("vault VMK is not loaded");
  const n = t.windowSeconds * 1e3;
  return Zn = Date.now() + n, Co = { epoch: nr, expiresAt: Zn, pendingCommits: 0 }, Hf(), Rb(Co), Ib(e), Zn;
}
function RE() {
  const e = Co;
  if (!V.vmk || !e) return () => {
  };
  e.pendingCommits += 1, Hf();
  let t = !1;
  return () => {
    if (!t && (t = !0, e.pendingCommits -= 1, !(Co !== e || e.epoch !== nr || !V.vmk || e.pendingCommits !== 0 || _i !== null))) {
      if (e.expiresAt <= Date.now()) {
        Et({ broadcast: !1, reason: "auto-lock" });
        return;
      }
      Rb(e);
    }
  };
}
function $E(e) {
  if (e instanceof w && e.retryable) return !0;
  const t = e instanceof Error ? e.message : String(e);
  return t === "operation-cancelled" || t === "operation-superseded" || t === "passkey-cancelled" || t === "vault-operation-aborted";
}
function HE(e) {
  if (e.signal.aborted || e.epoch !== nr || !V.vmk)
    throw wn();
}
async function Ri(e, t = {}) {
  if (!zs() || !V.vmk || !V.wrapMeta)
    throw new Error("vault-locked");
  const n = V.wrapMeta, r = t.expectedWrapMeta === void 0 ? void 0 : yt(t.expectedWrapMeta);
  if (r !== void 0 && !mn(yt(n), r)) throw wn();
  const i = new Uint8Array(V.vmk), o = nr, s = ro, a = new AbortController();
  zc.add(a), r !== void 0 && xt.set(a, { root: r, surviveAutoLock: !1 });
  const c = {
    epoch: o,
    signal: a.signal,
    assertCurrent: () => HE(c)
  };
  let d = null;
  try {
    c.assertCurrent();
    const u = await e(i, n, c);
    return c.assertCurrent(), t.renewOnSuccess !== !1 && $b("renew"), c.assertCurrent(), t.beforeSuccess && (d = RE(), await t.beforeSuccess(), c.assertCurrent(), d(), d = null), u;
  } catch (u) {
    throw $E(u) || (r !== void 0 ? !a.signal.aborted && s === ro && Bb(o, r, { broadcast: !0, reason: "manual-lock" }) : Et({ broadcast: !0, reason: "manual-lock" })), u;
  } finally {
    d?.(), zc.delete(a), xt.delete(a), i.fill(0);
  }
}
function Wl() {
  return V.vmk !== null && V.freshSetup;
}
function Zh() {
  return V.freshSetup && V.wrapMeta !== null;
}
function Hb(e) {
  Pb(), Eb({ kind: "commit", wrapMeta: e.wrapMeta }), V.vmk?.fill(0), V.vmk = e.vmk, V.wrapMeta = e.wrapMeta, V.freshSetup = e.freshSetup, V.scopeId = e.scopeId, kd(e.scopeId);
  const t = { state: "unlocked", expiresAt: $b("unlock", e.policy) };
  if (e.onCommitted) {
    const n = Vo(e.wrapMeta);
    try {
      e.onCommitted(n);
    } catch (r) {
      throw n.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), n.release(), r;
    }
  }
  return t;
}
function Ub(e, t) {
  e.broadcast && OE();
  const n = e.reason === "auto-lock", r = n && V.freshSetup && [...xt.values()].some((i) => i.surviveAutoLock);
  return Pb({ preserveAutoLockOperations: n }), Eb(t), BE({
    preserveFreshSetupRoot: r,
    preserveLockChannel: n && xt.size > 0
  }), Ib(e.reason ?? "manual-lock"), { state: "locked" };
}
function Et(e = {}) {
  return Ub(e, { kind: e.reason === "unload" ? "unload" : "lock" });
}
function Mt(e) {
  zs();
  const t = e ? lf(e) : void 0;
  if (t && Ob(t), V.vmk)
    return {
      state: "unlocked",
      expiresAt: Zn ?? void 0,
      ...V.freshSetup ? { freshSetup: !0 } : {}
    };
  if (t) {
    const n = V.wrapMeta !== null && mn(yt(V.wrapMeta), yt(t));
    V.freshSetup && !n && (V.freshSetup = !1), V.wrapMeta = t, V.scopeId = Uf(t);
  }
  return V.wrapMeta ? { state: "locked" } : { state: "needs-setup" };
}
function Lf(e) {
  const t = lf(e), n = Uf(t), r = V.wrapMeta !== null && mn(yt(V.wrapMeta), yt(t));
  return Ob(t), V.freshSetup && !r && (V.freshSetup = !1), V.vmk && !r && Ub({ broadcast: !1, reason: "manual-lock" }, { kind: "root-switch", wrapMeta: t }), V.wrapMeta = t, V.scopeId = n, { wrapMeta: t, scopeId: n };
}
function UE() {
  Et({ broadcast: !1, reason: "unload" }), Ro();
}
const Gl = {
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
function LE(e) {
  return e === "zh" ? "zh" : "en";
}
function NE(e) {
  const t = LE(e);
  return t === Mc ? !1 : (Mc = t, !0);
}
function DE() {
  return Mc;
}
function zE(e) {
  return typeof e == "string" && Object.hasOwn(Gl.en, e);
}
function Q(e, t = {}) {
  const n = Gl[Mc], r = Gl.en;
  return (n[e] ?? r[e] ?? e).replace(/\{\{(\w+)\}\}/g, (o, s) => String(t[s] ?? ""));
}
function ME(e) {
  return JSON.stringify(e ?? {});
}
function Yh(e) {
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return typeof t == "object" && t !== null ? t : {};
  } catch {
    return {};
  }
}
function Ae(e, t, n) {
  e.dataset.i18nKey = t, e.dataset.i18nParams = ME(n), e.textContent = Q(t, n);
}
function _e(e, t) {
  delete e.dataset.i18nKey, delete e.dataset.i18nParams, e.textContent = t;
}
function KE(e = document) {
  e.querySelectorAll("[data-i18n-key]").forEach((t) => {
    const n = t.dataset.i18nKey;
    n && (t.textContent = Q(n, Yh(t.dataset.i18nParams)));
  }), e.querySelectorAll("[data-i18n-placeholder-key]").forEach((t) => {
    const n = t.dataset.i18nPlaceholderKey;
    n && (t.placeholder = Q(n, Yh(t.dataset.i18nPlaceholderParams)));
  });
}
function Lb(e) {
  return {
    title: "policyDowngrade.title",
    subtitle: { text: e.target.name },
    confirmLabel: "policyDowngrade.confirm",
    policyDowngrade: e
  };
}
function gn(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
function Ct(e, t, n = "mono") {
  const r = gn("div", "review-field"), i = gn("span", "review-label");
  Ae(i, e);
  const o = gn("div", "review-value"), s = gn("span", n === "word" ? "review-word" : "review-mono");
  return typeof t == "string" ? _e(s, t) : Ae(s, t.key, t.params), o.append(s), r.append(i, o), r;
}
function Na(e, t) {
  const n = gn("p", t);
  return Ae(n, e), n;
}
function FE(e, t) {
  _e(e, "");
  const { target: n } = t, r = gn("div", "review policy-downgrade-review");
  r.append(n.protection === "standard" ? Na("policyDowngrade.standardWarning", "review-warning") : Na("policyDowngrade.protectedNotice", "review-info"));
  const i = gn("div", "review-summary");
  i.append(
    Ct("policyDowngrade.setting", { key: "policyDowngrade.settingValue" }, "word"),
    Ct("policyDowngrade.key", n.name),
    Ct("policyDowngrade.tier", { key: n.protection === "standard" ? "policyDowngrade.standard" : "policyDowngrade.protected" }, "word")
  ), n.account !== null && i.append(
    Ct("policyDowngrade.account", n.accountName !== null ? { key: "policyDowngrade.accountNamed", params: { index: n.account, name: n.accountName } } : { key: "policyDowngrade.accountUnnamed", params: { index: n.account } }, "word"),
    Ct("policyDowngrade.appliesTo", { key: "policyDowngrade.appliesToValue" }, "word")
  ), r.append(i, Na("policyDowngrade.onlyPolicy", "confirmation-note"));
  const o = gn("details", "review-details"), s = gn("summary", "review-details-toggle");
  Ae(s, "policyDowngrade.details");
  const a = gn("div", "review-details-body"), c = [
    ["eth", "policyDowngrade.eth"],
    ["btc_legacy", "policyDowngrade.btcLegacy"],
    ["btc_segwit", "policyDowngrade.btcSegwit"],
    ["btc_taproot", "policyDowngrade.btcTaproot"],
    ["solana", "policyDowngrade.solana"]
  ];
  a.append(Na("policyDowngrade.serverFacts", "confirmation-note"));
  for (const [d, u] of c) {
    const l = n.addresses[d];
    l !== null ? a.append(Ct(u, l)) : n.signerKind === "hd-seed" && a.append(Ct(u, { key: "policyDowngrade.notUsed" }));
  }
  a.append(
    Ct("policyDowngrade.recordId", n.secretId),
    Ct("policyDowngrade.identity", n.identitySha256),
    Ct("policyDowngrade.revision", t.change.revision),
    Ct("policyDowngrade.expires", t.expiresAt),
    Ct("policyDowngrade.challengeId", t.challengeId)
  ), o.append(s, a), r.append(o), e.append(r);
}
const Nb = {
  sol: { symbol: "SOL", baseUnit: "lamports", decimals: 9 },
  eth: { symbol: "ETH", baseUnit: "wei", decimals: 18 },
  btc: { symbol: "BTC", baseUnit: "sats", decimals: 8 }
}, Nf = /^(?:0|[1-9][0-9]*)$/;
function Db(e, t) {
  if (t === 0) return e;
  const n = e.padStart(t + 1, "0"), r = n.slice(-t).replace(/0+$/, "");
  return `${n.slice(0, -t)}${r ? `.${r}` : ""}`;
}
function Xh(e, t, n) {
  const { symbol: r, baseUnit: i, decimals: o } = Nb[t];
  if (!Nf.test(e) || n === "base") return `${e} ${i}`;
  const s = `${Db(e, o)} ${r}`;
  return n === "symbol" ? s : `${s} (${e} ${i})`;
}
const jE = 253402300799n;
function VE(e) {
  if (!Nf.test(e) || e.length > 12 || BigInt(e) > jE) return null;
  const t = new Date(Number(e) * 1e3).toISOString(), n = t.slice(17, 19);
  return `${t.slice(0, 10)} ${t.slice(11, 16)}${n === "00" ? "" : `:${n}`} UTC`;
}
const Kc = 8, Fc = 6, Jh = 28;
function Qh(e, t) {
  if (!t || e.length <= Kc + Fc + 2) {
    const r = fe("span", "review-mono");
    return _e(r, e), r;
  }
  const n = fe("button", "review-mono review-elided");
  return n.type = "button", n.setAttribute("aria-expanded", "false"), n.title = e, _e(n, `${e.slice(0, Kc)}…${e.slice(-Fc)}`), n.addEventListener("click", () => {
    n.getAttribute("aria-expanded") !== "true" && (n.setAttribute("aria-expanded", "true"), _e(n, e));
  }), n;
}
function fe(e, t) {
  const n = document.createElement(e);
  return n.className = t, n;
}
const qE = "http://www.w3.org/2000/svg";
function Da(e, t) {
  const n = document.createElementNS(qE, e);
  for (const [r, i] of Object.entries(t)) n.setAttribute(r, i);
  return n;
}
function ey() {
  const e = Da("svg", {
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
    Da("path", { d: "M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" }),
    Da("path", { d: "M12 9v4.5" }),
    Da("path", { d: "M12 17h.01" })
  ), e;
}
function WE(e) {
  if (!e.notes?.length) return null;
  const t = fe("span", "review-notes");
  for (const n of e.notes) {
    const r = fe("span", "review-note");
    typeof n == "string" ? Ae(r, n) : Ae(r, n.key, { count: n.count }), t.append(r);
  }
  return t;
}
function el(e, t = "review-label") {
  const n = fe(e.heading ? "p" : "span", t), r = {
    ...e.index === void 0 ? {} : { index: e.index },
    ...e.name === void 0 ? {} : { name: e.name }
  };
  return Ae(n, e.label, Object.keys(r).length > 0 ? r : void 0), n;
}
function GE(e, t) {
  const n = fe("button", "review-copy");
  return n.type = "button", Ae(n, "review.copy"), n.addEventListener("click", () => {
    const r = () => {
      window.getSelection()?.selectAllChildren(e), Ae(n, "review.copySelected");
    };
    let i;
    try {
      i = navigator.clipboard.writeText(t);
    } catch {
      r();
      return;
    }
    i.then(() => Ae(n, "review.copied"), r);
  }), n;
}
function za(e, t = !1) {
  if (e.heading) return el(e, "review-subheading");
  const n = fe("div", e.raw ? "review-field review-field-raw" : "review-field"), r = WE(e);
  if (e.raw) {
    const c = fe("div", "review-raw-head"), d = fe("pre", "review-raw");
    return _e(d, e.value), c.append(el(e)), r && c.append(r), c.append(GE(d, e.value)), n.append(c, d), n;
  }
  const i = fe("div", "review-value"), o = e.decimals !== void 0 && Nf.test(e.value) ? Db(e.value, e.decimals) : null, s = e.time ? VE(e.value) : null, a = t && e.shownAs ? 0 : e.native ? Xh(e.value, e.native, e.unit).length : o !== null || e.time ? Jh + 1 : t && e.elide && e.value.length > Kc + Fc + 2 ? Kc + Fc + 1 : e.value.length;
  if (t && e.to === void 0 && a + (e.secondary?.length ?? 0) <= Jh && n.classList.add("review-field-inline"), t && e.shownAs) {
    const c = fe("span", "review-word");
    Ae(c, e.shownAs), i.append(c);
  } else if (e.native) {
    const c = fe("span", "review-mono");
    _e(c, Xh(e.value, e.native, e.unit)), i.append(c);
  } else if (o !== null) {
    const c = fe("span", "review-mono");
    _e(c, o);
    const d = fe("span", "review-exact");
    Ae(d, "review.amount.baseUnitsDecimals", { value: e.value, count: e.decimals }), i.append(c, d);
  } else if (e.time) {
    const c = fe("span", "review-mono");
    _e(c, s ?? e.value);
    const d = fe("span", "review-exact");
    s === null ? Ae(d, "review.time.noDate") : Ae(d, "review.time.raw", { value: e.value }), i.append(c, d);
  } else
    i.append(Qh(e.value, t && e.elide === !0));
  if (e.secondary !== void 0) {
    const c = fe("span", "review-mono review-secondary");
    _e(c, e.secondary), i.append(c);
  }
  if (e.to !== void 0) {
    const c = fe("span", "review-arrow");
    _e(c, "→"), i.append(c, Qh(e.to, t));
  }
  return r && i.append(r), n.append(el(e), i), n;
}
function ty(e, t, n) {
  const r = fe("section", "review-group"), i = fe("h2", "review-group-title");
  return Ae(i, e, t === void 0 ? void 0 : { index: t }), r.append(i, ...n), r;
}
function ZE(e, t, n = {}) {
  _e(e, "");
  const r = fe("div", "review"), i = fe("div", "review-heading"), o = fe("p", "review-kind");
  if (Ae(o, t.kind), i.append(o), n.session) {
    const u = fe("p", "review-session"), l = fe("span", "review-session-label");
    Ae(l, "context.session");
    const f = fe("span", "review-session-value");
    _e(f, n.session), u.append(l, f), i.append(u);
  }
  r.append(i);
  for (const u of t.warnings ?? []) {
    const l = fe("p", "review-warning"), f = fe("span", "review-warning-text");
    Ae(f, u), l.append(ey(), f), r.append(l);
  }
  if (t.undecoded) {
    const u = fe("p", "review-notice"), l = fe("span", "review-notice-text");
    Ae(l, "sign.blindNotice"), u.append(ey(), l), r.append(u);
  }
  const s = fe("div", "review-summary");
  s.append(...t.summary.map((u) => za(u, !0)), za(t.signer, !0)), r.append(s);
  const a = fe("details", "review-details"), c = fe("summary", "review-details-toggle");
  Ae(c, "review.details");
  const d = fe("div", "review-details-body");
  t.details.forEach((u, l) => {
    const f = u.fields.map((p) => za(p));
    d.append(ty(u.title, u.index, l === 0 ? [za(t.signer), ...f] : f));
  }), n.rows && d.append(ty("review.group.request", void 0, [n.rows])), a.append(c, d), r.append(a), e.append(r);
}
function Ge(e) {
  throw new Error(`signing review is malformed: ${e}`);
}
function jc(e, t, n) {
  (typeof e != "object" || e === null || Array.isArray(e)) && Ge(`${n} must be an object`);
  const r = e;
  for (const i of Object.keys(r)) t.includes(i) || Ge(`${n}.${i} is not a review field`);
  return r;
}
function yi(e, t, n) {
  return (!zE(e) || !e.startsWith(`${t}.`)) && Ge(`${n} must be a ${t} translation key`), e;
}
function Zl(e, t) {
  if (e !== void 0)
    return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && Ge(`${t} must be a non-negative integer`), e;
}
function us(e, t) {
  return Array.isArray(e) || Ge(`${t} must be a list`), e;
}
const YE = 4096, XE = /^[A-Za-z_][A-Za-z0-9_]{0,63} \([a-z][a-z0-9[\]]{0,31}\)$/;
function tl(e, t) {
  const n = jc(e, ["label", "index", "name", "value", "native", "unit", "decimals", "time", "to", "secondary", "elide", "shownAs", "notes", "raw", "heading"], t), r = Zl(n.index, `${t}.index`);
  n.name !== void 0 && (typeof n.name != "string" || (n.label === "review.field.typedField" ? n.name.length > YE : !XE.test(n.name))) && Ge(`${t}.name is not a valid field name`), typeof n.value != "string" && Ge(`${t}.value must be a string`), n.native !== void 0 && !Object.hasOwn(Nb, n.native) && Ge(`${t}.native is not a native currency`), n.unit !== void 0 && (n.native === void 0 || n.unit !== "symbol" && n.unit !== "base") && Ge(`${t}.unit is not a unit of its currency`), n.decimals !== void 0 && (typeof n.decimals != "number" || !Number.isInteger(n.decimals) || n.decimals < 0 || n.decimals > 255 || n.native !== void 0) && Ge(`${t}.decimals must be an encoded decimal count`), n.time !== void 0 && (n.time !== "unix-seconds" || n.native !== void 0 || n.decimals !== void 0) && Ge(`${t}.time is not a time form`), n.to !== void 0 && typeof n.to != "string" && Ge(`${t}.to must be a string`), n.secondary !== void 0 && typeof n.secondary != "string" && Ge(`${t}.secondary must be a string`), n.elide !== void 0 && typeof n.elide != "boolean" && Ge(`${t}.elide must be a boolean`);
  const i = n.shownAs === void 0 ? void 0 : yi(n.shownAs, "review.value", `${t}.shownAs`);
  n.raw !== void 0 && typeof n.raw != "boolean" && Ge(`${t}.raw must be a boolean`), n.heading !== void 0 && typeof n.heading != "boolean" && Ge(`${t}.heading must be a boolean`), n.heading && (n.value !== "" || n.native !== void 0 || n.decimals !== void 0 || n.time !== void 0 || n.notes !== void 0 || n.raw !== void 0 || n.to !== void 0 || n.secondary !== void 0 || n.elide !== void 0 || i !== void 0) && Ge(`${t} is a heading and cannot carry a value`);
  const o = n.notes === void 0 ? void 0 : us(n.notes, `${t}.notes`).map((s, a) => {
    const c = `${t}.notes[${a}]`;
    if (typeof s == "string") return yi(s, "review.note", c);
    const d = jc(s, ["key", "count"], c), u = Zl(d.count, `${c}.count`);
    return u === void 0 && Ge(`${c}.count is required`), { key: yi(d.key, "review.note", `${c}.key`), count: u };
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
function zb(e) {
  const t = jc(e, ["kind", "signer", "summary", "undecoded", "warnings", "details"], "review");
  typeof t.undecoded != "boolean" && Ge("review.undecoded must be a boolean");
  const n = t.warnings === void 0 ? void 0 : us(t.warnings, "review.warnings").map((r, i) => yi(r, "review.warning", `review.warnings[${i}]`));
  return {
    kind: yi(t.kind, "review.kind", "review.kind"),
    signer: tl(t.signer, "review.signer"),
    summary: us(t.summary, "review.summary").map((r, i) => tl(r, `review.summary[${i}]`)),
    undecoded: t.undecoded,
    ...n === void 0 ? {} : { warnings: n },
    details: us(t.details, "review.details").map((r, i) => {
      const o = `review.details[${i}]`, s = jc(r, ["title", "index", "fields"], o), a = Zl(s.index, `${o}.index`);
      return {
        title: yi(s.title, "review.group", `${o}.title`),
        ...a === void 0 ? {} : { index: a },
        fields: us(s.fields, `${o}.fields`).map((c, d) => tl(c, `${o}.fields[${d}]`))
      };
    })
  };
}
function Mb(e, t = {}) {
  return {
    title: "standardReveal.title",
    subtitle: { text: "" },
    confirmLabel: "standardReveal.confirm",
    standardReveal: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function JE(e, t) {
  _e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  if (r.className = "compact-secret-name", _e(r, t.target.name), n.append(r), t.target.fields.length > 1 || t.target.fields.length === 1 && t.target.fields[0] !== "value") {
    const o = document.createElement("div");
    o.className = "compact-fields";
    for (const s of t.target.fields) {
      const a = document.createElement("span");
      a.className = "compact-field-chip", _e(a, s), o.append(a);
    }
    n.append(o);
  }
  e.append(n);
}
function Kb(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgrade: e,
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function QE(e, t) {
  _e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", _e(r, t.target.name), n.append(r);
  const i = t.target.fields.length, o = document.createElement("div");
  o.className = "compact-fields";
  const s = document.createElement("span");
  s.className = "compact-field-chip", Ae(s, i === 1 ? "standardUpgrade.fieldCountOne" : "standardUpgrade.fieldCountMany", { count: i }), o.append(s), n.append(o), e.append(n);
}
function Ft(e) {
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
function Df(e, t) {
  try {
    const n = $m(e.context.release?.derivation), r = t.accounts[n.account], i = n.chain === "bitcoin" ? n.address_type : void 0, o = i === "p2pkh" ? r.bitcoin_p2pkh : i === "p2wpkh" ? r.bitcoin_p2wpkh : r[n.chain], s = e.signingContext.kind, a = i === "p2tr" ? e.scheme === "schnorr-secp256k1-bip341-keypath" && s === "bitcoin-taproot-keypath-v1" : e.scheme === "ecdsa-secp256k1-der" && s === (i === "p2pkh" ? "bitcoin-p2pkh-v1" : "bitcoin-p2wpkh-v1");
    if (n.chain === "bitcoin" ? !a : n.chain === "solana" ? e.scheme !== "ed25519" || s !== "solana-transaction-v1" : e.scheme !== "ecdsa-secp256k1-recoverable" || s !== "evm-transaction" && s !== "eip-712-typed-data") throw new Error("protected HD chain/scheme/context mismatch");
    const c = e.context.release?.signingKey;
    if (!c || typeof c != "object" || Array.isArray(c)) throw new Error("missing protected HD signing key binding");
    const d = c;
    if (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || d.public_key !== o || e.context.release?.publicKey !== o || typeof d.envelope_sha256 != "string" || !/^[0-9a-f]{64}$/.test(d.envelope_sha256) || d.envelope_sha256 !== tf(e.material.envelope)) throw new Error("protected HD signing identity mismatch");
    return {
      selection: n,
      publicKey: o,
      path: Os(n.chain, n.account, i),
      ...i && i !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: r.bitcoin_p2pkh, p2wpkh: r.bitcoin_p2wpkh, p2tr: r.bitcoin } } : {}
    };
  } catch {
    throw new w("invalid_sign_binding", "protected HD signing requires the exact signed selection/key/envelope binding");
  }
}
async function Sd(e, t) {
  if (e.context.kind !== "hd-seed") throw new Error("protected HD custody requires HD metadata");
  const n = await vn(e.sealed, e.vmk, e.context);
  let r;
  try {
    return r = Um(n), Ch(r, e.identity.selection, (i) => {
      const o = q(e.identity.selection.chain === "solana" ? gt.getPublicKey(i) : ge.getPublicKey(i, !0));
      if (o !== e.identity.publicKey) throw new w("invalid_sign_binding", "protected HD seed does not match the selected authenticated public key");
      const s = e.identity.selection, a = e.identity.bitcoinReturnKeys;
      if (s.chain === "bitcoin" && s.address_type !== "p2tr") {
        if (!a || a[s.address_type] !== o) throw new w("invalid_sign_binding", "protected HD Bitcoin return identity is missing");
        for (const c of ["p2pkh", "p2wpkh", "p2tr"])
          c !== s.address_type && Ch(r, { chain: "bitcoin", account: s.account, address_type: c }, (d) => {
            if (q(ge.getPublicKey(d, !0)) !== a[c]) throw new w("invalid_sign_binding", "protected HD seed does not match an authenticated Bitcoin sibling point");
          });
      }
      return t(i);
    });
  } finally {
    n.fill(0), r?.fill(0);
  }
}
async function eI(e) {
  return Sd(e, (t) => e.payload.kind === "message" ? Hc(t, e.payload.messageHex) : Ls(t, e.payload.digest, e.request.scheme));
}
const ny = "vault-standard-upgrade-key", tI = `avibe:vault:standard-upgrade-key:v1
`, ry = "vault-standard-upgrade-key-verify", nI = "avibe:vault-standard-upgrade:key-proof:v1\0", wi = 131072, rI = 300 * 1e3, Yl = /^[A-Za-z0-9_-]{1,80}$/, Ms = /^[0-9a-f]{64}$/, iI = /^(02|03)[0-9a-f]{64}$/, oI = /^[0-9a-f]{64}$/, sI = /[\u0000-\u001f\u007f]/, vs = /^[A-Za-z_][A-Za-z0-9_]*$/, aI = /^hd:([0-9]|1[0-9]):(evm|btc:p2pkh|btc:p2wpkh|btc:p2tr|solana)$/;
let Ie = null;
const $o = /* @__PURE__ */ new Map();
let Wr = 0;
function Jr(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof w ? t : new w("authorization_cancelled", "upgrade key session cancelled", !0);
}
function zt(e, t = "upgrade key session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new w("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    Ie === e && (Ie = null), $o.get(e.id) === e && $o.delete(e.id);
  }
}
function zf(e = "upgrade key session cancelled") {
  for (const t of [...$o.values()])
    zt(t, e);
}
xd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    Ie && (Ie.unlockingWrapMeta === null || !qr(Ie.unlockingWrapMeta, e.wrapMeta)) && (n = !0, zt(Ie, "vault root changed"));
    for (const r of [...$o.values()])
      (!r.authorized || !qr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, zt(r, "vault root changed"));
    n && (Wr += 1);
    return;
  }
  Wr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  Ie && zt(Ie, t), zf(t);
});
function X(e) {
  throw new w("standard_upgrade_context_invalid", e);
}
function nt(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && X(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && X(`${n} has missing or unknown fields`), r;
}
function xs(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || sI.test(e)) && X(`${t} must be a valid nonempty label`), e;
}
function Zt(e, t) {
  return (typeof e != "string" || !Yl.test(e)) && X(`${t} is not a valid ID`), e;
}
function Yt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && X("noncanonical base64");
  const r = Y(e);
  return (r.length < t || r.length > n || J(r) !== e) && X("base64 length or padding is invalid"), r;
}
function Xl(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ks(e, t) {
  return (typeof e != "string" || !iI.test(e)) && X(`${t} must be 66 lowercase hex compressed secp256k1`), ge.utils.isValidPublicKey(Ve(e)) || X(`${t} is not a valid secp256k1 point`), e;
}
function Vc(e, t) {
  return (typeof e != "string" || !oI.test(e)) && X(`${t} must be 64 lowercase hex ed25519`), gt.utils.isValidPublicKey(Ve(e), !1) || X(`${t} is not a valid ed25519 point`), e;
}
function Fb(e) {
  const t = xs(e, "expiresAt", 32), n = Date.parse(t);
  return (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) || !Number.isFinite(n) || new Date(n).toISOString() !== t) && X("upgrade expiry must be an exact UTC millisecond date"), t;
}
function Mn(e, t) {
  const n = t.length;
  e.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (let r = 0; r < n; r += 1) e.push(t[r]);
}
function jb(e) {
  const t = new TextEncoder(), n = [];
  return Mn(n, t.encode(e.ciphertext)), Mn(n, t.encode(e.nonce)), Mn(n, t.encode(e.wrap_meta)), q(ee(new Uint8Array(n)));
}
function cI(e) {
  return e === "local:secp256k1:ecdsa" || e === "local:secp256k1:taproot" || e === "local:ed25519" || e === "hd:0:evm" || e === "hd:0:btc:p2pkh" || e === "hd:0:btc:p2wpkh" || e === "hd:0:btc:p2tr" || e === "hd:0:solana" ? !0 : !!/^hd:([1-9]|1[0-9]):(evm|btc:p2tr|solana)$/.exec(e);
}
function dI(e) {
  if (e.mode === "keypair-secp256k1") {
    const n = zr(ks(e.expectedPublicKey, "context.expectedPublicKey"));
    return { eth: n.eth, btc_taproot: n.btc_taproot };
  }
  if (e.mode === "keypair-ed25519")
    return { solana: Uc(Vc(e.expectedPublicKey, "context.expectedPublicKey")) };
  (!e.expectedAccounts || e.expectedAccounts.length !== ir) && X("context.expectedAccounts must have 20 accounts");
  const t = pd(e.expectedAccounts[0]);
  return { eth: t.eth, btc_taproot: t.btc_taproot, solana: t.solana };
}
function Vb(e, t) {
  const n = _t(e);
  if (Y(e.nonce).length !== 12)
    throw new w("upgrade_self_verify_failed", "staged envelope nonce must be 12 bytes");
  const i = Y(e.ciphertext);
  if (i.length < 16)
    throw new w("upgrade_self_verify_failed", "staged envelope ciphertext is too short");
  const o = Xr(t.name, n.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    if (o.kind !== "keypair" || o.curve && o.curve !== "secp256k1")
      throw new w("upgrade_self_verify_failed", "staged envelope metadata is not a secp256k1 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new w("upgrade_self_verify_failed", "staged envelope secp256k1 public key mismatch");
    return n;
  }
  if (t.mode === "keypair-ed25519") {
    if (o.kind !== "keypair" || o.curve !== "ed25519")
      throw new w("upgrade_self_verify_failed", "staged envelope metadata is not an ed25519 keypair");
    if (o.publicKey !== t.expectedPublicKey)
      throw new w("upgrade_self_verify_failed", "staged envelope ed25519 public key mismatch");
    return n;
  }
  if (o.kind !== "hd-seed" || !t.expectedAccounts)
    throw new w("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  if (i.length !== 112)
    throw new w("upgrade_self_verify_failed", "staged seed-only HD ciphertext must be exactly 112 bytes");
  const s = Ci(n.recordMetadata);
  for (let a = 0; a < ir; a += 1) {
    const c = s.accounts[a], d = t.expectedAccounts[a];
    if (c.evm !== d.evm || c.bitcoin !== d.bitcoin || c.bitcoin_p2pkh !== d.bitcoin_p2pkh || c.bitcoin_p2wpkh !== d.bitcoin_p2wpkh || c.solana !== d.solana)
      throw new w("upgrade_self_verify_failed", `staged envelope HD metadata disagrees at account ${a}`);
  }
  return n;
}
function nl(e) {
  Yl.test(e.verifyChallengeId) || X("invalid verifyChallengeId for proof message"), Yl.test(e.secretId) || X("invalid secretId for proof message"), vs.test(e.name) || X("invalid secret name for proof message"), Ms.test(e.proofNonceHex) || X("invalid proofNonce for proof message"), Ms.test(e.actualEnvelopeSha256Hex) || X("invalid envelope digest for proof message"), cI(e.slot) || X("invalid slot for proof message");
  const t = new TextEncoder(), n = t.encode(nI), r = Array.from(n);
  return Mn(r, t.encode(e.verifyChallengeId)), Mn(r, t.encode(e.secretId)), Mn(r, t.encode(e.name)), Mn(r, Ve(e.proofNonceHex)), Mn(r, Ve(e.actualEnvelopeSha256Hex)), Mn(r, t.encode(e.slot)), new Uint8Array(r);
}
function lI(e, t) {
  if (e === "keypair-secp256k1") return ["local:secp256k1:ecdsa", "local:secp256k1:taproot"];
  if (e === "keypair-ed25519") return ["local:ed25519"];
  const n = t ?? 1;
  (!Number.isInteger(n) || n < 1 || n > ir) && X("enabledAccountCount must be an integer between 1 and 20");
  const r = ["hd:0:evm", "hd:0:btc:p2pkh", "hd:0:btc:p2wpkh", "hd:0:btc:p2tr", "hd:0:solana"];
  if (n > 1) {
    const i = n - 1;
    r.push(`hd:${i}:evm`, `hd:${i}:btc:p2tr`, `hd:${i}:solana`);
  }
  return r;
}
function uI(e) {
  return tI + le(e);
}
function Mf(e) {
  return ee(new TextEncoder().encode(uI(e)));
}
function tt(e, t = Date.now(), n = 15e4) {
  const r = Date.parse(e) - t;
  if (Number.isFinite(r) || X("invalid upgrade expiry"), r <= 0) throw new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (r > n) throw new w("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return r;
}
function qb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > wi) && X("upgrade key context exceeds its size bound"), Ft(e);
    const i = nt(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== ny) && X("unsupported upgrade key context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && X("upgrade origin or RP does not match this sandbox");
    const o = Fb(i.expiresAt);
    Yt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !Ms.test(i.recipientPublicKeySha256)) && X("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const s = i.target;
    (!s || typeof s != "object" || Array.isArray(s)) && X("target must be an object");
    const a = s.mode;
    let c;
    if (a === "keypair-secp256k1") {
      const p = nt(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Zt(p.secretId, "target.secretId"), g = xs(p.name, "target.name", 256);
      vs.test(g) || X("target.name must be a valid vault secret name");
      const y = ks(p.expectedPublicKey, "target.expectedPublicKey"), m = zr(y);
      (!m.eth || !m.btc_legacy || !m.btc_segwit || !m.btc_taproot) && X("derived secp256k1 addresses are incomplete");
      const b = nt(p.addresses, ["eth", "btc_legacy", "btc_segwit", "btc_taproot"], "target.addresses");
      (b.eth !== m.eth || b.btc_legacy !== m.btc_legacy || b.btc_segwit !== m.btc_segwit || b.btc_taproot !== m.btc_taproot) && X("target.addresses disagree with derived secp256k1 addresses"), c = {
        secretId: h,
        name: g,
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
      const p = nt(s, ["secretId", "name", "mode", "expectedPublicKey", "addresses"], "target"), h = Zt(p.secretId, "target.secretId"), g = xs(p.name, "target.name", 256);
      vs.test(g) || X("target.name must be a valid vault secret name");
      const y = Vc(p.expectedPublicKey, "target.expectedPublicKey"), m = Uc(y);
      nt(p.addresses, ["solana"], "target.addresses").solana !== m && X("target.addresses.solana disagrees with derived ed25519 address"), c = { secretId: h, name: g, mode: a, expectedPublicKey: y, addresses: { solana: m } };
    } else if (a === "hd-seed") {
      const p = nt(
        s,
        ["secretId", "name", "mode", "enabledAccountCount", "expectedAccount0", "account0Addresses"],
        "target"
      ), h = Zt(p.secretId, "target.secretId"), g = xs(p.name, "target.name", 256);
      vs.test(g) || X("target.name must be a valid vault secret name"), (typeof p.enabledAccountCount != "number" || !Number.isInteger(p.enabledAccountCount) || p.enabledAccountCount < 1 || p.enabledAccountCount > ir) && X("target.enabledAccountCount must be an integer 1..20");
      const y = nt(p.expectedAccount0, ["evm", "bitcoin", "solana"], "target.expectedAccount0"), m = ks(y.evm, "target.expectedAccount0.evm"), b = ks(y.bitcoin, "target.expectedAccount0.bitcoin"), x = Vc(y.solana, "target.expectedAccount0.solana"), k = zr(m).eth, _ = zr(b).btc_taproot;
      (!k || !_) && X("derived account-0 addresses are incomplete");
      const $ = Uc(x), H = nt(p.account0Addresses, ["eth", "btc_taproot", "solana"], "target.account0Addresses");
      (H.eth !== k || H.btc_taproot !== _ || H.solana !== $) && X("target.account0Addresses disagree with derived account-0 addresses"), c = {
        secretId: h,
        name: g,
        mode: a,
        enabledAccountCount: p.enabledAccountCount,
        expectedAccount0: { evm: m, bitcoin: b, solana: x },
        account0Addresses: { eth: k, btc_taproot: _, solana: $ }
      };
    } else
      X("unsupported upgrade key mode");
    (!Array.isArray(i.factors) || i.factors.length === 0) && X("upgrade factors must be nonempty");
    const d = /* @__PURE__ */ new Set();
    let u = "";
    const l = i.factors.map((p) => {
      const h = nt(p, ["factorId", "credentialId"], "factor"), g = Zt(h.factorId, "factorId");
      Yt(h.credentialId, 1, 1023);
      const y = h.credentialId;
      return (g <= u || d.has(y)) && X("upgrade factors must have unique credentials and sorted unique IDs"), u = g, d.add(y), { factorId: g, credentialId: y };
    }), f = {
      v: 1,
      purpose: ny,
      challengeId: Zt(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: c,
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: l
    };
    return new TextEncoder().encode(le(f)).length > wi && X("upgrade key context exceeds its UTF-8 size bound"), tt(f.expiresAt, n), f;
  } catch (r) {
    if (r instanceof w) throw r;
    X("upgrade key context is not canonical JSON");
  }
}
function fI(e, t, n = Date.now()) {
  const r = nt(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Zt(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new w("invalid_payload", "wrapMeta must be a non-empty string");
  const o = qb(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function pI(e) {
  const t = nt(e, ["upgradeSessionId", "requestId", "wrapMeta", "blindBox"], "payload"), n = Zt(t.upgradeSessionId, "upgradeSessionId"), r = Zt(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new w("invalid_payload", "wrapMeta must be a non-empty string");
  const i = nt(t.blindBox, ["scheme", "enc", "ct"], "blindBox");
  if (i.scheme !== Io)
    throw new w("invalid_payload", "blindBox has unsupported scheme");
  return Yt(i.enc, 32, 32), Yt(i.ct, 16, 1024), {
    upgradeSessionId: n,
    requestId: r,
    wrapMeta: t.wrapMeta,
    blindBox: { scheme: Io, enc: i.enc, ct: i.ct }
  };
}
function hI(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new w("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new w("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Zt(t.upgradeSessionId, "upgradeSessionId") };
}
function Wb(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > wi) && X("verify payload exceeds size bound"), Ft(e);
    const i = nt(e, ["context", "stagedEnvelope"], "payload"), o = nt(i.stagedEnvelope, ["ciphertext", "nonce", "wrap_meta"], "stagedEnvelope");
    (typeof o.ciphertext != "string" || o.ciphertext.length === 0 || typeof o.nonce != "string" || o.nonce.length === 0 || typeof o.wrap_meta != "string" || o.wrap_meta.length === 0) && X("stagedEnvelope fields must be non-empty strings");
    const s = {
      ciphertext: o.ciphertext,
      nonce: o.nonce,
      wrap_meta: o.wrap_meta
    }, a = i.context;
    (!a || typeof a != "object" || Array.isArray(a)) && X("context must be an object");
    const c = a.mode;
    c !== "keypair-secp256k1" && c !== "keypair-ed25519" && c !== "hd-seed" && X("unsupported verify key mode");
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
    ], u = c === "hd-seed" ? ["expectedAccounts", "enabledAccountCount"] : ["expectedPublicKey"], l = nt(a, [...d, ...u], "context");
    (l.v !== 1 || l.purpose !== ry) && X("unsupported verify context version or purpose"), (l.origin !== t.origin || l.rpId !== t.hostname) && X("verify origin or RP does not match this sandbox");
    const f = Zt(l.verifyChallengeId, "context.verifyChallengeId"), p = Zt(l.secretId, "context.secretId"), h = xs(l.name, "context.name", 256);
    vs.test(h) || X("context.name must be a valid vault secret name"), (typeof l.proofNonce != "string" || !Ms.test(l.proofNonce)) && X("context.proofNonce must be 64 lowercase hex characters"), (typeof l.stagedEnvelopeSha256 != "string" || !Ms.test(l.stagedEnvelopeSha256)) && X("context.stagedEnvelopeSha256 must be 64 lowercase hex characters");
    const g = Fb(l.expiresAt);
    if (tt(g, n, 33e4), jb(s) !== l.stagedEnvelopeSha256)
      throw new w("upgrade_self_verify_failed", "staged envelope digest does not match context");
    let m, b, x;
    c === "keypair-secp256k1" ? m = ks(l.expectedPublicKey, "context.expectedPublicKey") : c === "keypair-ed25519" ? m = Vc(l.expectedPublicKey, "context.expectedPublicKey") : ((typeof l.enabledAccountCount != "number" || !Number.isInteger(l.enabledAccountCount) || l.enabledAccountCount < 1 || l.enabledAccountCount > ir) && X("context.enabledAccountCount must be an integer 1..20"), x = l.enabledAccountCount, b = Ci({ kind: "hd-seed", profile: Eo, accounts: l.expectedAccounts }).accounts);
    const k = lI(c, x), _ = l.slots;
    (!Array.isArray(_) || _.length !== k.length || !k.every((H, L) => _[L] === H)) && X("context.slots do not match the closed verification slot allowlist for this key");
    const $ = {
      v: 1,
      purpose: ry,
      verifyChallengeId: f,
      secretId: p,
      name: h,
      mode: c,
      proofNonce: l.proofNonce,
      stagedEnvelopeSha256: l.stagedEnvelopeSha256,
      expiresAt: g,
      rpId: l.rpId,
      origin: l.origin,
      slots: [...k],
      ...m !== void 0 ? { expectedPublicKey: m } : {},
      ...b !== void 0 ? { expectedAccounts: b } : {},
      ...x !== void 0 ? { enabledAccountCount: x } : {}
    };
    return Vb(s, $), {
      context: $,
      stagedEnvelope: s
    };
  } catch (r) {
    if (r instanceof w) throw r;
    X("verify payload is not canonical JSON");
  }
}
function yI(e) {
  const t = tt(e.expiresAt), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(Mf(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Yt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function Ss(e, t) {
  try {
    const n = nt(e, ["id", "rawId", "type", "response"], "assertion"), r = Yt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== Xl(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && X("assertion does not identify a frozen factor");
    const i = nt(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Yt(i.clientDataJSON, 1, wi), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== Xl(Mf(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && X("assertion client data does not bind this upgrade key context");
    const a = Yt(i.authenticatorData, 37, wi), c = ee(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, u) => d === c[u])) && X("assertion RP or UP/UV flags are invalid"), Yt(i.signature, 1, wi), i.userHandle !== null && Yt(i.userHandle, 0, wi), tt(t.expiresAt), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof w && n.code !== "standard_upgrade_context_invalid" ? n : new w("authorization_result_invalid", "invalid standard upgrade key assertion");
  }
}
async function wI(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: yI(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: Ss(Qs(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new w("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = tt(e.expiresAt), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = Yt(n.prfSalt, 16, 128), s = await Nc(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    Mf(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: Ss(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function gI() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upgk_${Xl(e)}`;
}
function ea() {
  Wr += 1, Ie && zt(Ie, "vault locked"), zf("vault locked");
}
async function mI(e = Date.now()) {
  const t = ++Wr;
  Ie && zt(Ie, "upgrade key session superseded");
  const n = await Jm();
  if (Wr !== t)
    throw n.destroy(), new w("upgrade_session_invalid", "sandbox upgrade key session was invalidated during initialization", !0);
  Ie && zt(Ie, "upgrade key session superseded");
  const r = gI();
  return Ie = {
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
function ta(e, t = Date.now()) {
  if (!Ie || Ie.id !== e)
    throw new w("upgrade_session_invalid", "no active sandbox upgrade key session matches this id");
  if (t - Ie.createdAt > rI)
    throw Wr += 1, zt(Ie, "upgrade key session expired"), new w("upgrade_session_expired", "sandbox upgrade key session expired", !0);
  return Ie;
}
function bI(e, t = Date.now()) {
  return ta(e, t).controller.signal;
}
async function vI(e, t, n, r = Date.now()) {
  const i = ta(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ma(e, t, n = Date.now()) {
  const r = ta(e, n);
  if (r.authorized !== null)
    throw new w("upgrade_session_used", "this sandbox upgrade key session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new w(
      "upgrade_recipient_key_mismatch",
      "upgrade key context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function xI(e, t, n, r = Date.now()) {
  const i = ta(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new w(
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
async function kI(e) {
  const t = ta(e.upgradeSessionId, e.now);
  Ie = null, $o.set(t.id, t);
  try {
    Jr(t);
    const n = t.authorized;
    if (!n)
      throw new w("upgrade_session_unauthorized", "sandbox upgrade key session has not been authorized");
    if (!qr(e.wrapMeta, n.wrapMeta))
      throw new w("upgrade_root_mismatch", "vault root does not match the authorized upgrade key session");
    if (e.requestId !== n.requestId)
      throw new w("upgrade_request_mismatch", "requestId does not match the authorized upgrade key challenge");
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
        ), Jr(t), i.length !== 32 || !ge.utils.isValidSecretKey(i))
          throw new w("upgrade_self_verify_failed", "reboxed secp256k1 key material is invalid");
        const u = q(ge.getPublicKey(i, !0));
        if (u !== r.expectedPublicKey)
          throw new w("upgrade_self_verify_failed", "reboxed secp256k1 public key mismatch");
        const l = { name: r.name, kind: "keypair", publicKey: u }, f = await ki(i, e.vmk, l);
        Jr(t);
        const p = Si(f, e.wrapMeta, l);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (r.mode === "keypair-ed25519") {
        if (i = await t.keypair.openKeypairRaw(
          e.blindBox,
          e.requestId,
          r.name,
          "ed25519",
          r.expectedPublicKey
        ), Jr(t), i.length !== 32)
          throw new w("upgrade_self_verify_failed", "reboxed ed25519 key material has invalid length");
        const u = q(gt.getPublicKey(i));
        if (u !== r.expectedPublicKey)
          throw new w("upgrade_self_verify_failed", "reboxed ed25519 public key mismatch");
        const l = { name: r.name, kind: "keypair", publicKey: u, curve: "ed25519" }, f = await ki(i, e.vmk, l);
        Jr(t);
        const p = Si(f, e.wrapMeta, l);
        return { name: r.name, mode: r.mode, envelope: p };
      }
      if (i = await t.keypair.openHdSeedRaw(
        e.blindBox,
        e.requestId,
        r.name,
        r.expectedAccount0
      ), Jr(t), i.length !== 64)
        throw new w("upgrade_self_verify_failed", "reboxed HD seed has invalid length");
      const s = Bs(i);
      if (s[0].evm !== r.expectedAccount0.evm || s[0].bitcoin !== r.expectedAccount0.bitcoin || s[0].solana !== r.expectedAccount0.solana)
        throw new w("upgrade_self_verify_failed", "reboxed HD seed account-0 public keys mismatch");
      o = D_(i);
      const a = {
        name: r.name,
        kind: "hd-seed",
        hd: { kind: "hd-seed", profile: Eo, accounts: s }
      }, c = await ki(o, e.vmk, a);
      Jr(t);
      const d = Si(c, e.wrapMeta, a);
      return { name: r.name, mode: r.mode, envelope: d };
    } finally {
      i?.fill(0), o?.fill(0);
    }
  } finally {
    zt(t, "upgrade key session completed");
  }
}
function Gb(e) {
  if (e === void 0) {
    Wr += 1, Ie && zt(Ie, "upgrade key session cancelled"), zf("upgrade key session cancelled");
    return;
  }
  const t = Ie && Ie.id === e ? Ie : null, n = $o.get(e) ?? null;
  !t && !n || (Wr += 1, t && zt(t, "upgrade key session cancelled"), n && n !== t && zt(n, "upgrade key session cancelled"));
}
function SI(e) {
  const t = aI.exec(e);
  t || X(`invalid HD verification slot: ${e}`);
  const n = Number(t[1]), r = t[2];
  return r === "evm" ? { derivation: { chain: "evm", account: n }, scheme: "ecdsa-secp256k1-recoverable" } : r === "solana" ? { derivation: { chain: "solana", account: n }, scheme: "ed25519" } : r === "btc:p2pkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2pkh" }, scheme: "ecdsa-secp256k1-der" } : r === "btc:p2wpkh" ? { derivation: { chain: "bitcoin", account: n, address_type: "p2wpkh" }, scheme: "ecdsa-secp256k1-der" } : { derivation: { chain: "bitcoin", account: n, address_type: "p2tr" }, scheme: "schnorr-secp256k1-bip341-keypath" };
}
async function _I(e) {
  const { context: t, stagedEnvelope: n, vmk: r, activeWrapMeta: i } = e, o = jb(n);
  if (o !== t.stagedEnvelopeSha256)
    throw new w("upgrade_self_verify_failed", "staged envelope digest mismatch");
  const s = Vb(n, t);
  if (!qr(s.vmkWrapMeta, i))
    throw new w("upgrade_root_mismatch", "staged envelope root disagrees with freshly unlocked Passkey root");
  const a = Xr(t.name, s.recordMetadata);
  if (t.mode === "keypair-secp256k1") {
    const p = await vn(s.sealed, r, a);
    try {
      if (p.length !== 32 || !ge.utils.isValidSecretKey(p))
        throw new w("upgrade_self_verify_failed", "reopened secp256k1 scalar is invalid");
      if (q(ge.getPublicKey(p, !0)) !== t.expectedPublicKey)
        throw new w("upgrade_self_verify_failed", "reopened secp256k1 public key disagrees with stored key");
      const g = {};
      for (const y of t.slots) {
        y !== "local:secp256k1:ecdsa" && y !== "local:secp256k1:taproot" && X(`unsupported secp256k1 verification slot ${y}`);
        const m = nl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        }), b = q(ee(m)), x = y === "local:secp256k1:ecdsa" ? "ecdsa-secp256k1-recoverable" : "schnorr-secp256k1-bip341-keypath";
        g[y] = Ls(p, b, x);
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  if (t.mode === "keypair-ed25519") {
    const p = await vn(s.sealed, r, a);
    try {
      if (p.length !== 32)
        throw new w("upgrade_self_verify_failed", "reopened ed25519 seed has invalid length");
      if (q(gt.getPublicKey(p)) !== t.expectedPublicKey)
        throw new w("upgrade_self_verify_failed", "reopened ed25519 public key disagrees with stored key");
      const g = {};
      for (const y of t.slots) {
        y !== "local:ed25519" && X(`unsupported ed25519 verification slot ${y}`);
        const m = nl({
          verifyChallengeId: t.verifyChallengeId,
          secretId: t.secretId,
          name: t.name,
          proofNonceHex: t.proofNonce,
          actualEnvelopeSha256Hex: o,
          slot: y
        });
        g[y] = Hc(p, q(m));
      }
      return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: g };
    } finally {
      p.fill(0);
    }
  }
  const c = t.expectedAccounts;
  if (!c)
    throw new w("upgrade_self_verify_failed", "staged envelope metadata is not an HD wallet");
  const d = Ci(s.recordMetadata), u = await vn(s.sealed, r, a);
  let l;
  try {
    l = Um(u);
    const p = Bs(l);
    for (let h = 0; h < ir; h += 1) {
      const g = p[h], y = d.accounts[h], m = c[h];
      if (g.evm !== y.evm || g.bitcoin !== y.bitcoin || g.bitcoin_p2pkh !== y.bitcoin_p2pkh || g.bitcoin_p2wpkh !== y.bitcoin_p2wpkh || g.solana !== y.solana || g.evm !== m.evm || g.bitcoin !== m.bitcoin || g.bitcoin_p2pkh !== m.bitcoin_p2pkh || g.bitcoin_p2wpkh !== m.bitcoin_p2wpkh || g.solana !== m.solana)
        throw new w("upgrade_self_verify_failed", `reopened HD seed disagrees at account ${h}`);
    }
  } finally {
    u.fill(0), l?.fill(0);
  }
  tf(n);
  const f = {};
  for (const p of t.slots) {
    const { derivation: h, scheme: g } = SI(p), y = d.accounts[h.account], m = h.chain === "bitcoin" ? h.address_type : void 0, b = m === "p2pkh" ? y.bitcoin_p2pkh : m === "p2wpkh" ? y.bitcoin_p2wpkh : y[h.chain], x = {
      selection: h,
      publicKey: b,
      path: Os(h.chain, h.account, m),
      ...m && m !== "p2tr" ? { bitcoinReturnKeys: { p2pkh: y.bitcoin_p2pkh, p2wpkh: y.bitcoin_p2wpkh, p2tr: y.bitcoin } } : {}
    }, k = nl({
      verifyChallengeId: t.verifyChallengeId,
      secretId: t.secretId,
      name: t.name,
      proofNonceHex: t.proofNonce,
      actualEnvelopeSha256Hex: o,
      slot: p
    });
    f[p] = await Sd(
      { sealed: s.sealed, vmk: r, context: a, identity: x },
      (_) => g === "ed25519" ? Hc(_, q(k)) : Ls(_, q(ee(k)), g)
    );
  }
  return { verifyChallengeId: t.verifyChallengeId, actualEnvelopeSha256: o, signatures: f };
}
function AI(e) {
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
function EI(e) {
  return {
    name: e.name,
    mode: e.mode,
    ...e.enabledAccountCount !== void 0 ? { enabledAccountCount: e.enabledAccountCount } : {},
    addresses: dI(e)
  };
}
function Zb(e, t = {}) {
  return {
    title: "standardUpgrade.title",
    subtitle: { text: "" },
    confirmLabel: "standardUpgrade.confirm",
    standardUpgradeKey: AI(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function Yb(e, t = {}) {
  return {
    title: "standardUpgradeKey.verifyTitle",
    subtitle: "standardUpgradeKey.verifySubtitle",
    confirmLabel: "standardUpgradeKey.verifyConfirm",
    standardUpgradeKey: EI(e),
    compact: !0,
    ...t.hideCancel ? { hideCancel: !0 } : {}
  };
}
function rl(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-address-row";
  const i = document.createElement("span");
  i.className = "compact-address-label", _e(i, t);
  const o = document.createElement("span");
  o.className = "compact-address-value", _e(o, n), r.append(i, o), e.append(r);
}
function II(e, t) {
  _e(e, "");
  const n = document.createElement("div");
  n.className = "compact-target";
  const r = document.createElement("div");
  r.className = "compact-secret-name", _e(r, t.name), n.append(r);
  const i = document.createElement("div");
  i.className = "compact-fields";
  const o = document.createElement("span");
  if (o.className = "compact-field-chip", Ae(o, t.mode === "hd-seed" ? "standardUpgradeKey.kindWallet" : "standardUpgradeKey.kindSigningKey"), i.append(o), t.mode === "hd-seed" && t.enabledAccountCount !== void 0) {
    const a = document.createElement("span");
    a.className = "compact-field-chip", Ae(
      a,
      t.enabledAccountCount === 1 ? "standardUpgradeKey.accountCountOne" : "standardUpgradeKey.accountCountMany",
      { count: t.enabledAccountCount }
    ), i.append(a);
  }
  n.append(i);
  const s = document.createElement("div");
  s.className = "compact-address-list", t.addresses.eth && rl(s, "ETH", t.addresses.eth), t.addresses.btc_taproot && rl(s, "BTC", t.addresses.btc_taproot), t.addresses.solana && rl(s, "SOL", t.addresses.solana), n.append(s), e.append(n);
}
function Xb(e, t = {}) {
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
function Jb(e, t = {}) {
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
function Qb(e, t = {}) {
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
function TI() {
  return {
    title: "passkeyRotate.tap2Title",
    subtitle: "passkeyRotate.tap2Step",
    status: "passkeyRotate.tap2Waiting"
  };
}
function Ka(e, t, n) {
  const r = document.createElement("div");
  r.className = "compact-fact-row";
  const i = document.createElement("dt");
  i.className = "compact-fact-label", Ae(i, t);
  const o = document.createElement("dd");
  o.className = "raw" in n && n.mono ? "compact-fact-value compact-fact-mono" : "compact-fact-value", "raw" in n ? _e(o, n.raw) : Ae(o, n.key, n.params), r.append(i, o), e.append(r);
}
function PI(e, t) {
  _e(e, "");
  const n = document.createElement("dl");
  n.className = "compact-facts", Ka(n, "passkeyRotate.vault", { raw: t.vaultHost, mono: !0 }), t.stage === "authorize" ? Ka(n, "passkeyRotate.tap1ProtectedItems", {
    key: t.protectedCount === 1 ? "passkeyRotate.tap1ProtectedCountOne" : "passkeyRotate.tap1ProtectedCountMany",
    params: { count: t.protectedCount }
  }) : t.stage === "create" ? Ka(n, "passkeyRotate.tap2OldPasskey", {
    key: "passkeyRotate.tap2OldPasskeyValue"
  }) : Ka(n, "passkeyRotate.tap3AfterVerify", {
    key: "passkeyRotate.tap3AfterVerifyValue"
  }), e.append(n);
}
let Kf = null, Ff = 0;
function OI(e) {
  Kf = e;
}
function ct() {
  return Date.now() < Ff;
}
function BI() {
  Ff = Date.now() + 150, Kf?.("ui.show");
}
function CI() {
  Ff = 0, Kf?.("ui.hide");
}
function RI() {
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
function e0(e) {
  e.querySelectorAll(".dynamic").forEach((t) => t.remove());
}
function $e(e) {
  return { text: e };
}
function Ye(e, t) {
  return { key: e, params: t };
}
function ne(e, t) {
  if (typeof t == "string") {
    Ae(e, t);
    return;
  }
  if ("text" in t) {
    _e(e, t.text);
    return;
  }
  Ae(e, t.key, t.params);
}
function Ho(e, t, n) {
  const r = RI();
  return document.body.classList.add("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm"), BI(), r.card.classList.remove("confirm-card"), r.card.classList.remove("compact-card"), ne(r.title, e), ne(r.subtitle, t), n ? ne(r.body, n) : _e(r.body, ""), e0(r.card), r;
}
function _d() {
  document.body.classList.remove("interactive"), document.body.classList.remove("confirming"), document.body.classList.remove("compact-confirm");
  const e = document.getElementById("page")?.querySelector(".card");
  e && (e.classList.remove("confirm-card"), e.classList.remove("compact-card"), e0(e)), CI();
}
function oe(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic"), (e.querySelector(".card-scroll") ?? e).append(t);
}
function iy(e, t) {
  t instanceof HTMLElement && t.classList.add("dynamic");
  const n = e.querySelector(".card-footer");
  if (!n) throw new Error("sandbox confirmation footer is unavailable");
  n.append(t);
}
function $I(e) {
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
function t0(e) {
  const t = document.createElement("div");
  t.className = "confirmation-details";
  for (const n of e.rows) {
    const r = document.createElement("div");
    r.className = "detail-row";
    const i = document.createElement("span");
    i.className = "detail-label", ne(i, n.label), r.append(i, $I(n)), t.append(r);
  }
  return t;
}
function HI(e, t, n) {
  if (_e(e, ""), e.append(t0(t)), n) {
    const r = document.createElement("p");
    r.className = "confirmation-note", ne(r, n), e.append(r);
  }
}
function Ut(e) {
  const t = document.createElement("button");
  return t.type = "button", t.className = "action dynamic", ne(t, e), t;
}
function qc(e = $e("")) {
  const t = document.createElement("p");
  return t.className = "setup-status dynamic", ne(t, e), t;
}
let Fa = null;
const Jl = /* @__PURE__ */ new Set();
function UI(e) {
  return Jl.add(e), () => Jl.delete(e);
}
function n0() {
  return new Error("operation-superseded");
}
function LI(e) {
  const t = e.reason;
  return t instanceof Error ? t : n0();
}
function ut(e, t = {}) {
  for (const r of Jl) r(t);
  Fa?.abort(n0());
  const n = new AbortController();
  return Fa = n, Promise.resolve().then(() => e(n.signal)).finally(() => {
    Fa === n && (Fa = null);
  });
}
function Ke(e, t, n, r) {
  const i = Ho(e.title, e.subtitle, e.review ? void 0 : e.body);
  document.body.classList.add("confirming"), i.card.classList.add("confirm-card"), e.compact && (document.body.classList.add("compact-confirm"), i.card.classList.add("compact-card")), e.standardReveal ? JE(i.body, e.standardReveal) : e.standardUpgrade ? QE(i.body, e.standardUpgrade) : e.standardUpgradeKey ? II(i.body, e.standardUpgradeKey) : e.passkeyRotate ? PI(i.body, e.passkeyRotate) : e.policyDowngrade ? FE(i.body, e.policyDowngrade) : e.review ? ZE(i.body, e.review, {
    session: e.reviewSession,
    rows: e.details && t0(e.details)
  }) : e.details && HI(i.body, e.details, e.body);
  const o = Ut(e.confirmLabel), s = e.hideCancel ? null : Ut("common.cancel");
  return s && (s.classList.add("secondary"), iy(i.card, s)), iy(i.card, o), o.disabled = !0, new Promise((a, c) => {
    let d = !1, u;
    const l = setTimeout(() => {
      try {
        u = n?.(i.card);
      } catch (y) {
        h(() => c(y));
        return;
      }
      (u?.ready ?? Promise.resolve()).then(
        () => {
          !d && !t.aborted && (o.disabled = !1);
        },
        (y) => h(() => c(y))
      );
    }, 500), f = () => {
      h(() => c(LI(t)));
    }, p = (g) => {
      g.key === "Escape" && h(() => c(new Error("operation-cancelled")));
    }, h = (g) => {
      d || (d = !0, clearTimeout(l), u?.dispose(), t.removeEventListener("abort", f), e.hideCancel && typeof window < "u" && typeof window.removeEventListener == "function" && window.removeEventListener("keydown", p), _d(), g());
    };
    if (t.aborted) {
      f();
      return;
    }
    t.addEventListener("abort", f, { once: !0 }), e.hideCancel && typeof window < "u" && typeof window.addEventListener == "function" && window.addEventListener("keydown", p), o.addEventListener("click", () => {
      if (o.disabled) return;
      o.disabled = !0, s && (s.disabled = !0);
      let g;
      try {
        u?.assertCurrent(), g = r ? r() : Promise.resolve();
      } catch (y) {
        h(() => c(y));
        return;
      }
      g.then(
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
function NI(e) {
  return new Promise((t, n) => {
    const r = () => n(Wc(e));
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function oy(e) {
  if (e?.aborted) throw Wc(e);
}
async function r0(e) {
  const t = Lf(e.wrapMeta), n = Vn(t.wrapMeta);
  let r;
  try {
    const i = await Promise.race([
      Bo(n, e.currentRpId, e.abortSignal).then(
        (o) => {
          if (e.abortSignal?.aborted)
            throw o.prfOutput.fill(0), Wc(e.abortSignal);
          return o;
        },
        (o) => {
          throw e.abortSignal?.aborted ? Wc(e.abortSignal) : o;
        }
      ),
      ...e.abortSignal ? [NI(e.abortSignal)] : []
    ]);
    return r = i.prfOutput, await na({
      wrapMeta: t.wrapMeta,
      currentRpId: e.currentRpId,
      assertion: {
        prfOutput: i.prfOutput,
        prfSalt: i.prfSalt,
        credentialId: i.credentialId,
        credentialIdBytes: Y(i.credentialId),
        ...i.uv !== void 0 ? { uv: i.uv } : {}
      },
      ...e.abortSignal ? { abortSignal: e.abortSignal } : {},
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {},
      ...e.stagedVerification ? { stagedVerification: !0 } : {},
      ...e.vaultHost !== void 0 ? { vaultHost: e.vaultHost } : {},
      ...e.driftSuppressionHint ? { driftSuppressionHint: e.driftSuppressionHint } : {},
      ...e.storage !== void 0 ? { storage: e.storage } : {},
      ...e.onDiagnostic ? { onDiagnostic: e.onDiagnostic } : {},
      ...e.now !== void 0 ? { now: e.now } : {}
    });
  } catch (i) {
    if (!r) {
      const o = sr(i, t.wrapMeta);
      o && e.onDiagnostic?.(o);
    }
    throw i;
  } finally {
    r?.fill(0);
  }
}
async function na(e) {
  const t = Lf(e.wrapMeta);
  let n;
  try {
    oy(e.abortSignal);
    const r = await cf(
      t.wrapMeta,
      {
        kind: "passkey",
        prfOutput: e.assertion.prfOutput,
        prfSalt: e.assertion.prfSalt,
        ...e.assertion.credentialId !== void 0 ? { credentialId: e.assertion.credentialId } : {},
        ...e.assertion.credentialIdBytes !== void 0 ? { credentialIdBytes: e.assertion.credentialIdBytes } : {},
        ...e.assertion.uv !== void 0 ? { uv: e.assertion.uv } : {}
      },
      { stagedVerification: e.stagedVerification }
    );
    n = r.vmk, oy(e.abortSignal);
    const i = Hb({
      vmk: n,
      wrapMeta: t.wrapMeta,
      freshSetup: !1,
      scopeId: t.scopeId,
      ...e.policy ? { policy: e.policy } : {},
      ...e.onCommitted ? { onCommitted: e.onCommitted } : {}
    });
    n = void 0;
    const o = Bf({
      wrapMeta: t.wrapMeta,
      matchedCopyId: r.matchedCopyId,
      copyCount: r.copyCount,
      vaultHost: e.vaultHost,
      driftSuppressionHint: e.driftSuppressionHint,
      storage: e.storage,
      now: e.now
    });
    return o.diagnostic && e.onDiagnostic?.(o.diagnostic), {
      state: i.state,
      rpId: e.currentRpId,
      expiresAt: i.expiresAt,
      matchedCopyId: r.matchedCopyId,
      copyCount: r.copyCount,
      copySwitched: o.copySwitched,
      clearDriftSuppressionHint: o.clearDriftSuppressionHint
    };
  } catch (r) {
    const i = sr(r, t.wrapMeta);
    throw i && e.onDiagnostic?.(i), r;
  } finally {
    e.assertion.prfOutput.fill(0), e.assertion.credentialIdBytes?.fill(0), n?.fill(0);
  }
}
function DI(e) {
  if (typeof e != "object" || e === null)
    throw new w("invalid_payload", "request payload must be an object");
  return e;
}
function zI(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new w("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function sy(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new w("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function MI(e) {
  const t = DI(e), n = t.kind === "keypair" ? "keypair" : t.kind === "static" ? "static" : null;
  if (!n) throw new w("invalid_payload", "kind must be static or keypair");
  const r = sy(t.name, "name");
  if (t.rootMetadata !== void 0) throw new w("invalid_payload", "seal cannot set vault root metadata");
  const i = zI(t.wrapMeta, "wrapMeta");
  if (n === "static") {
    if (t.curve !== void 0) throw new w("invalid_payload", "static seal cannot carry a curve");
    if (t.inputMode !== "parent-value")
      throw new w("invalid_payload", "static seal inputMode must be parent-value");
    return {
      name: r,
      kind: "static",
      inputMode: "parent-value",
      value: sy(t.value, "value"),
      wrapMeta: i
    };
  }
  if (t.inputMode !== void 0)
    throw new w("invalid_payload", "keypair seal is generate-only and does not accept inputMode");
  if (t.value !== void 0)
    throw new w("invalid_payload", "keypair seal cannot accept parent-provided private key material");
  let o;
  try {
    o = or(t.curve);
  } catch {
    throw new w("invalid_payload", "unsupported signing curve");
  }
  return {
    name: r,
    kind: "keypair",
    ...t.curve !== void 0 ? { curve: o } : {},
    wrapMeta: i
  };
}
const KI = "1.2.3";
let jt = class Ql extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof Ql ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof Ql && n.cause.docsPath || n.docsPath, o = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...i ? [`Docs: https://abitype.dev${i}`] : [],
      ...r ? [`Details: ${r}`] : [],
      `Version: abitype@${KI}`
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
const i0 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, o0 = /^u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/, s0 = /^\(.+?\).*?$/, ay = /^tuple(?<array>(\[(\d*)\])*)$/;
function eu(e) {
  let t = e.type;
  if (ay.test(e.type) && "components" in e) {
    t = "(";
    const n = e.components.length;
    for (let i = 0; i < n; i++) {
      const o = e.components[i];
      t += eu(o), i < n - 1 && (t += ", ");
    }
    const r = ar(ay, e.type);
    return t += `)${r?.array || ""}`, eu({
      ...e,
      type: t
    });
  }
  return "indexed" in e && e.indexed && (t = `${t} indexed`), e.name ? `${t} ${e.name}` : t;
}
function ns(e) {
  let t = "";
  const n = e.length;
  for (let r = 0; r < n; r++) {
    const i = e[r];
    t += eu(i), r !== n - 1 && (t += ", ");
  }
  return t;
}
function FI(e) {
  return e.type === "function" ? `function ${e.name}(${ns(e.inputs)})${e.stateMutability && e.stateMutability !== "nonpayable" ? ` ${e.stateMutability}` : ""}${e.outputs?.length ? ` returns (${ns(e.outputs)})` : ""}` : e.type === "event" ? `event ${e.name}(${ns(e.inputs)})` : e.type === "error" ? `error ${e.name}(${ns(e.inputs)})` : e.type === "constructor" ? `constructor(${ns(e.inputs)})${e.stateMutability === "payable" ? " payable" : ""}` : e.type === "fallback" ? `fallback() external${e.stateMutability === "payable" ? " payable" : ""}` : "receive() external payable";
}
const a0 = /^error (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function jI(e) {
  return a0.test(e);
}
function VI(e) {
  return ar(a0, e);
}
const c0 = /^event (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)$/;
function qI(e) {
  return c0.test(e);
}
function WI(e) {
  return ar(c0, e);
}
const d0 = /^function (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*)\((?<parameters>.*?)\)(?: (?<scope>external|public{1}))?(?: (?<stateMutability>pure|view|nonpayable|payable{1}))?(?: returns\s?\((?<returns>.*?)\))?$/;
function GI(e) {
  return d0.test(e);
}
function ZI(e) {
  return ar(d0, e);
}
const l0 = /^struct (?<name>[a-zA-Z$_][a-zA-Z0-9$_]*) \{(?<properties>.*?)\}$/;
function u0(e) {
  return l0.test(e);
}
function YI(e) {
  return ar(l0, e);
}
const f0 = /^constructor\((?<parameters>.*?)\)(?:\s(?<stateMutability>payable{1}))?$/;
function XI(e) {
  return f0.test(e);
}
function JI(e) {
  return ar(f0, e);
}
const p0 = /^fallback\(\) external(?:\s(?<stateMutability>payable{1}))?$/;
function QI(e) {
  return p0.test(e);
}
function e5(e) {
  return ar(p0, e);
}
const t5 = /^receive\(\) external payable$/;
function n5(e) {
  return t5.test(e);
}
const r5 = /* @__PURE__ */ new Set(["indexed"]), tu = /* @__PURE__ */ new Set([
  "calldata",
  "memory",
  "storage"
]);
class i5 extends jt {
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
class o5 extends jt {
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
class s5 extends jt {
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
class a5 extends jt {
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
class c5 extends jt {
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
class d5 extends jt {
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
class l5 extends jt {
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
class qo extends jt {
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
class u5 extends jt {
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
class f5 extends jt {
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
class p5 extends jt {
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
class h5 extends jt {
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
function y5(e, t, n) {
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
const il = /* @__PURE__ */ new Map([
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
function w5(e, t = {}) {
  if (GI(e))
    return g5(e, t);
  if (qI(e))
    return m5(e, t);
  if (jI(e))
    return b5(e, t);
  if (XI(e))
    return v5(e, t);
  if (QI(e))
    return x5(e);
  if (n5(e))
    return {
      type: "receive",
      stateMutability: "payable"
    };
  throw new u5({ signature: e });
}
function g5(e, t = {}) {
  const n = ZI(e);
  if (!n)
    throw new qo({ signature: e, type: "function" });
  const r = Xt(n.parameters), i = [], o = r.length;
  for (let a = 0; a < o; a++)
    i.push(Pi(r[a], {
      modifiers: tu,
      structs: t,
      type: "function"
    }));
  const s = [];
  if (n.returns) {
    const a = Xt(n.returns), c = a.length;
    for (let d = 0; d < c; d++)
      s.push(Pi(a[d], {
        modifiers: tu,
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
function m5(e, t = {}) {
  const n = WI(e);
  if (!n)
    throw new qo({ signature: e, type: "event" });
  const r = Xt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Pi(r[s], {
      modifiers: r5,
      structs: t,
      type: "event"
    }));
  return { name: n.name, type: "event", inputs: i };
}
function b5(e, t = {}) {
  const n = VI(e);
  if (!n)
    throw new qo({ signature: e, type: "error" });
  const r = Xt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Pi(r[s], { structs: t, type: "error" }));
  return { name: n.name, type: "error", inputs: i };
}
function v5(e, t = {}) {
  const n = JI(e);
  if (!n)
    throw new qo({ signature: e, type: "constructor" });
  const r = Xt(n.parameters), i = [], o = r.length;
  for (let s = 0; s < o; s++)
    i.push(Pi(r[s], { structs: t, type: "constructor" }));
  return {
    type: "constructor",
    stateMutability: n.stateMutability ?? "nonpayable",
    inputs: i
  };
}
function x5(e) {
  const t = e5(e);
  if (!t)
    throw new qo({ signature: e, type: "fallback" });
  return {
    type: "fallback",
    stateMutability: t.stateMutability ?? "nonpayable"
  };
}
const k5 = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*(?:\spayable)?)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, S5 = /^\((?<type>.+?)\)(?<array>(?:\[\d*?\])+?)?(?:\s(?<modifier>calldata|indexed|memory|storage{1}))?(?:\s(?<name>[a-zA-Z$_][a-zA-Z0-9$_]*))?$/, _5 = /^u?int$/;
function Pi(e, t) {
  const n = y5(e, t?.type, t?.structs);
  if (il.has(n))
    return il.get(n);
  const r = s0.test(e), i = ar(r ? S5 : k5, e);
  if (!i)
    throw new s5({ param: e });
  if (i.name && E5(i.name))
    throw new a5({ param: e, name: i.name });
  const o = i.name ? { name: i.name } : {}, s = i.modifier === "indexed" ? { indexed: !0 } : {}, a = t?.structs ?? {};
  let c, d = {};
  if (r) {
    c = "tuple";
    const l = Xt(i.type), f = [], p = l.length;
    for (let h = 0; h < p; h++)
      f.push(Pi(l[h], { structs: a }));
    d = { components: f };
  } else if (i.type in a)
    c = "tuple", d = { components: a[i.type] };
  else if (_5.test(i.type))
    c = `${i.type}256`;
  else if (i.type === "address payable")
    c = "address";
  else if (c = i.type, t?.type !== "struct" && !h0(c))
    throw new o5({ type: c });
  if (i.modifier) {
    if (!t?.modifiers?.has?.(i.modifier))
      throw new c5({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
    if (tu.has(i.modifier) && !I5(c, !!i.array))
      throw new d5({
        param: e,
        type: t?.type,
        modifier: i.modifier
      });
  }
  const u = {
    type: `${c}${i.array ?? ""}`,
    ...o,
    ...s,
    ...d
  };
  return il.set(n, u), u;
}
function Xt(e, t = [], n = "", r = 0) {
  const i = e.trim().length;
  for (let o = 0; o < i; o++) {
    const s = e[o], a = e.slice(o + 1);
    switch (s) {
      case ",":
        return r === 0 ? Xt(a, [...t, n.trim()]) : Xt(a, t, `${n}${s}`, r);
      case "(":
        return Xt(a, t, `${n}${s}`, r + 1);
      case ")":
        return Xt(a, t, `${n}${s}`, r - 1);
      default:
        return Xt(a, t, `${n}${s}`, r);
    }
  }
  if (n === "")
    return t;
  if (r !== 0)
    throw new h5({ current: n, depth: r });
  return t.push(n.trim()), t;
}
function h0(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || i0.test(e) || o0.test(e);
}
const A5 = /^(?:after|alias|anonymous|apply|auto|byte|calldata|case|catch|constant|copyof|default|defined|error|event|external|false|final|function|immutable|implements|in|indexed|inline|internal|let|mapping|match|memory|mutable|null|of|override|partial|private|promise|public|pure|reference|relocatable|return|returns|sizeof|static|storage|struct|super|supports|switch|this|true|try|typedef|typeof|var|view|virtual)$/;
function E5(e) {
  return e === "address" || e === "bool" || e === "function" || e === "string" || e === "tuple" || i0.test(e) || o0.test(e) || A5.test(e);
}
function I5(e, t) {
  return t || e === "bytes" || e === "string" || e === "tuple";
}
function T5(e) {
  const t = {}, n = e.length;
  for (let s = 0; s < n; s++) {
    const a = e[s];
    if (!u0(a))
      continue;
    const c = YI(a);
    if (!c)
      throw new qo({ signature: a, type: "struct" });
    const d = c.properties.split(";"), u = [], l = d.length;
    for (let f = 0; f < l; f++) {
      const h = d[f].trim();
      if (!h)
        continue;
      const g = Pi(h, {
        type: "struct"
      });
      u.push(g);
    }
    if (!u.length)
      throw new f5({ signature: a });
    t[c.name] = u;
  }
  const r = {}, i = Object.entries(t), o = i.length;
  for (let s = 0; s < o; s++) {
    const [a, c] = i[s];
    r[a] = y0(c, t);
  }
  return r;
}
const P5 = /^(?<type>[a-zA-Z$_][a-zA-Z0-9$_]*)(?<array>(?:\[\d*?\])+?)?$/;
function y0(e = [], t = {}, n = /* @__PURE__ */ new Set()) {
  const r = [], i = e.length;
  for (let o = 0; o < i; o++) {
    const s = e[o];
    if (s0.test(s.type))
      r.push(s);
    else {
      const c = ar(P5, s.type);
      if (!c?.type)
        throw new l5({ abiParameter: s });
      const { array: d, type: u } = c;
      if (u in t) {
        if (n.has(u))
          throw new p5({ type: u });
        r.push({
          ...s,
          type: `tuple${d ?? ""}`,
          components: y0(t[u], t, /* @__PURE__ */ new Set([...n, u]))
        });
      } else if (h0(u))
        r.push(s);
      else
        throw new i5({ type: u });
    }
  }
  return r;
}
function O5(e) {
  const t = T5(e), n = [], r = e.length;
  for (let i = 0; i < r; i++) {
    const o = e[i];
    u0(o) || n.push(w5(o, t));
  }
  return n;
}
function w0(e, { includeName: t = !1 } = {}) {
  return e ? e.map((n) => B5(n, { includeName: t })).join(t ? ", " : ",") : "";
}
function B5(e, { includeName: t }) {
  return e.type.startsWith("tuple") ? `(${w0(e.components, { includeName: t })})${e.type.slice(5)}` : e.type + (t && e.name ? ` ${e.name}` : "");
}
function ra(e, { strict: t = !0 } = {}) {
  return !e || typeof e != "string" ? !1 : t ? /^0x[0-9a-fA-F]*$/.test(e) : e.startsWith("0x");
}
function qe(e) {
  return ra(e, { strict: !1 }) ? Math.ceil((e.length - 2) / 2) : e.length;
}
const g0 = "2.54.6";
let ol = {
  getDocsUrl: ({ docsBaseUrl: e, docsPath: t = "", docsSlug: n }) => t ? `${e ?? "https://viem.sh"}${t}${n ? `#${n}` : ""}` : void 0,
  version: `viem@${g0}`
};
class ie extends Error {
  constructor(t, n = {}) {
    const r = n.cause instanceof ie ? n.cause.details : n.cause?.message ? n.cause.message : n.details, i = n.cause instanceof ie && n.cause.docsPath || n.docsPath, o = ol.getDocsUrl?.({ ...n, docsPath: i }), s = [
      t || "An error occurred.",
      "",
      ...n.metaMessages ? [...n.metaMessages, ""] : [],
      ...o ? [`Docs: ${o}`] : [],
      ...r ? [`Details: ${r}`] : [],
      ...ol.version ? [`Version: ${ol.version}`] : []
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
    }), this.details = r, this.docsPath = i, this.metaMessages = n.metaMessages, this.name = n.name ?? this.name, this.shortMessage = t, this.version = g0;
  }
  walk(t) {
    return m0(this, t);
  }
}
function m0(e, t) {
  return t?.(e) ? e : e && typeof e == "object" && "cause" in e && e.cause !== void 0 ? m0(e.cause, t) : t ? null : e;
}
class C5 extends ie {
  constructor({ data: t, params: n, size: r }) {
    super([`Data size of ${r} bytes is too small for given parameters.`].join(`
`), {
      metaMessages: [
        `Params: (${w0(n, { includeName: !0 })})`,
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
class R5 extends ie {
  constructor({ cause: t } = {}) {
    super('Cannot decode zero data ("0x") with ABI parameters.', {
      name: "AbiDecodingZeroDataError",
      cause: t
    });
  }
}
class $5 extends ie {
  constructor({ expectedLength: t, givenLength: n, type: r }) {
    super([
      `ABI encoding array length mismatch for type ${r}.`,
      `Expected length: ${t}`,
      `Given length: ${n}`
    ].join(`
`), { name: "AbiEncodingArrayLengthMismatchError" });
  }
}
class H5 extends ie {
  constructor({ expectedSize: t, value: n }) {
    super(`Size of bytes "${n}" (bytes${qe(n)}) does not match expected size (bytes${t}).`, { name: "AbiEncodingBytesSizeMismatchError" });
  }
}
class U5 extends ie {
  constructor({ expectedLength: t, givenLength: n }) {
    super([
      "ABI encoding params/values length mismatch.",
      `Expected length (params): ${t}`,
      `Given length (values): ${n}`
    ].join(`
`), { name: "AbiEncodingLengthMismatchError" });
  }
}
class L5 extends ie {
  constructor({ expectedSize: t, givenSize: n }) {
    super(`Expected bytes${t}, got bytes${n}.`, {
      name: "BytesSizeMismatchError"
    });
  }
}
class N5 extends ie {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid encoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiEncodingType" });
  }
}
class D5 extends ie {
  constructor(t, { docsPath: n }) {
    super([
      `Type "${t}" is not a valid decoding type.`,
      "Please provide a valid ABI type."
    ].join(`
`), { docsPath: n, name: "InvalidAbiDecodingType" });
  }
}
class z5 extends ie {
  constructor(t) {
    super([`Value "${t}" is not a valid array.`].join(`
`), {
      name: "InvalidArrayError"
    });
  }
}
class b0 extends ie {
  constructor({ offset: t, position: n, size: r }) {
    super(`Slice ${n === "start" ? "starting" : "ending"} at offset "${t}" is out-of-bounds (size: ${r}).`, { name: "SliceOffsetOutOfBoundsError" });
  }
}
class v0 extends ie {
  constructor({ size: t, targetSize: n, type: r }) {
    super(`${r.charAt(0).toUpperCase()}${r.slice(1).toLowerCase()} size (${t}) exceeds padding size (${n}).`, { name: "SizeExceedsPaddingSizeError" });
  }
}
function Wo(e, { dir: t, size: n = 32 } = {}) {
  return typeof e == "string" ? Mr(e, { dir: t, size: n }) : M5(e, { dir: t, size: n });
}
function Mr(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  const r = e.replace("0x", "");
  if (r.length > n * 2)
    throw new v0({
      size: Math.ceil(r.length / 2),
      targetSize: n,
      type: "hex"
    });
  return `0x${r[t === "right" ? "padEnd" : "padStart"](n * 2, "0")}`;
}
function M5(e, { dir: t, size: n = 32 } = {}) {
  if (n === null)
    return e;
  if (e.length > n)
    throw new v0({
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
class jf extends ie {
  constructor({ max: t, min: n, signed: r, size: i, value: o }) {
    super(`Number "${o}" is not in safe ${i ? `${i * 8}-bit ${r ? "signed" : "unsigned"} ` : ""}integer range ${t ? `(${n} to ${t})` : `(above ${n})`}`, { name: "IntegerOutOfRangeError" });
  }
}
class K5 extends ie {
  constructor(t) {
    super(`Bytes value "${t}" is not a valid boolean. The bytes array must contain a single byte of either a 0 or 1 value.`, {
      name: "InvalidBytesBooleanError"
    });
  }
}
class F5 extends ie {
  constructor({ givenSize: t, maxSize: n }) {
    super(`Size cannot exceed ${n} bytes. Given size: ${t} bytes.`, { name: "SizeOverflowError" });
  }
}
function Ks(e, { dir: t = "left" } = {}) {
  let n = typeof e == "string" ? e.replace("0x", "") : e, r = 0;
  for (let i = 0; i < n.length - 1 && n[t === "left" ? i : n.length - i - 1].toString() === "0"; i++)
    r++;
  return n = t === "left" ? n.slice(r) : n.slice(0, n.length - r), typeof e == "string" ? (n.length === 1 && t === "right" && (n = `${n}0`), `0x${n.length % 2 === 1 ? `0${n}` : n}`) : n;
}
function Pn(e, { size: t }) {
  if (qe(e) > t)
    throw new F5({
      givenSize: qe(e),
      maxSize: t
    });
}
function x0(e, t = {}) {
  const { signed: n } = t;
  t.size && Pn(e, { size: t.size });
  const r = BigInt(e);
  if (!n)
    return r;
  const i = (e.length - 2) / 2, o = (1n << BigInt(i) * 8n - 1n) - 1n;
  return r <= o ? r : r - BigInt(`0x${"f".padStart(i * 2, "f")}`) - 1n;
}
function Vf(e, t = {}) {
  const n = x0(e, t), r = Number(n);
  if (!Number.isSafeInteger(r))
    throw new jf({
      max: `${Number.MAX_SAFE_INTEGER}`,
      min: `${Number.MIN_SAFE_INTEGER}`,
      signed: t.signed,
      size: t.size,
      value: `${n}n`
    });
  return r;
}
const j5 = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Fs(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? re(e, t) : typeof e == "string" ? S0(e, t) : typeof e == "boolean" ? k0(e, t) : At(e, t);
}
function k0(e, t = {}) {
  const n = `0x${Number(e)}`;
  return typeof t.size == "number" ? (Pn(n, { size: t.size }), Wo(n, { size: t.size })) : n;
}
function At(e, t = {}) {
  let n = "";
  for (let i = 0; i < e.length; i++)
    n += j5[e[i]];
  const r = `0x${n}`;
  return typeof t.size == "number" ? (Pn(r, { size: t.size }), Wo(r, { dir: "right", size: t.size })) : r;
}
function re(e, t = {}) {
  const { signed: n, size: r } = t, i = BigInt(e);
  let o;
  r ? n ? o = (1n << BigInt(r) * 8n - 1n) - 1n : o = 2n ** (BigInt(r) * 8n) - 1n : typeof e == "number" && (o = BigInt(Number.MAX_SAFE_INTEGER));
  const s = typeof o == "bigint" && n ? -o - 1n : 0;
  if (o && i > o || i < s) {
    const c = typeof e == "bigint" ? "n" : "";
    throw new jf({
      max: o ? `${o}${c}` : void 0,
      min: `${s}${c}`,
      signed: n,
      size: r,
      value: `${e}${c}`
    });
  }
  const a = `0x${(n && i < 0 ? (1n << BigInt(r * 8)) + BigInt(i) : i).toString(16)}`;
  return r ? Wo(a, { size: r }) : a;
}
const V5 = /* @__PURE__ */ new TextEncoder();
function S0(e, t = {}) {
  const n = V5.encode(e);
  return At(n, t);
}
const q5 = /* @__PURE__ */ new TextEncoder();
function qf(e, t = {}) {
  return typeof e == "number" || typeof e == "bigint" ? G5(e, t) : typeof e == "boolean" ? W5(e, t) : ra(e) ? Gr(e, t) : _0(e, t);
}
function W5(e, t = {}) {
  const n = new Uint8Array(1);
  return n[0] = Number(e), typeof t.size == "number" ? (Pn(n, { size: t.size }), Wo(n, { size: t.size })) : n;
}
const Un = {
  zero: 48,
  nine: 57,
  A: 65,
  F: 70,
  a: 97,
  f: 102
};
function cy(e) {
  if (e >= Un.zero && e <= Un.nine)
    return e - Un.zero;
  if (e >= Un.A && e <= Un.F)
    return e - (Un.A - 10);
  if (e >= Un.a && e <= Un.f)
    return e - (Un.a - 10);
}
function Gr(e, t = {}) {
  let n = e;
  t.size && (Pn(n, { size: t.size }), n = Wo(n, { dir: "right", size: t.size }));
  let r = n.slice(2);
  r.length % 2 && (r = `0${r}`);
  const i = r.length / 2, o = new Uint8Array(i);
  for (let s = 0, a = 0; s < i; s++) {
    const c = cy(r.charCodeAt(a++)), d = cy(r.charCodeAt(a++));
    if (c === void 0 || d === void 0)
      throw new ie(`Invalid byte sequence ("${r[a - 2]}${r[a - 1]}" in "${r}").`);
    o[s] = c * 16 + d;
  }
  return o;
}
function G5(e, t) {
  const n = re(e, t);
  return Gr(n);
}
function _0(e, t = {}) {
  const n = q5.encode(e);
  return typeof t.size == "number" ? (Pn(n, { size: t.size }), Wo(n, { dir: "right", size: t.size })) : n;
}
const ja = /* @__PURE__ */ BigInt(2 ** 32 - 1), dy = /* @__PURE__ */ BigInt(32);
function Z5(e, t = !1) {
  return t ? { h: Number(e & ja), l: Number(e >> dy & ja) } : { h: Number(e >> dy & ja) | 0, l: Number(e & ja) | 0 };
}
function Y5(e, t = !1) {
  const n = e.length;
  let r = new Uint32Array(n), i = new Uint32Array(n);
  for (let o = 0; o < n; o++) {
    const { h: s, l: a } = Z5(e[o], t);
    [r[o], i[o]] = [s, a];
  }
  return [r, i];
}
const X5 = (e, t, n) => e << n | t >>> 32 - n, J5 = (e, t, n) => t << n | e >>> 32 - n, Q5 = (e, t, n) => t << n - 32 | e >>> 64 - n, e6 = (e, t, n) => e << n - 32 | t >>> 64 - n;
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function t6(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function ly(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function js(e, ...t) {
  if (!t6(e))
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
function A0(e, t) {
  js(e);
  const n = t.outputLen;
  if (e.length < n)
    throw new Error("digestInto() expects output buffer of length at least " + n);
}
function n6(e) {
  return new Uint32Array(e.buffer, e.byteOffset, Math.floor(e.byteLength / 4));
}
function Vs(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function sl(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function fn(e, t) {
  return e << 32 - t | e >>> t;
}
const r6 = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function i6(e) {
  return e << 24 & 4278190080 | e << 8 & 16711680 | e >>> 8 & 65280 | e >>> 24 & 255;
}
function o6(e) {
  for (let t = 0; t < e.length; t++)
    e[t] = i6(e[t]);
  return e;
}
const uy = r6 ? (e) => e : o6;
function s6(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function Wf(e) {
  return typeof e == "string" && (e = s6(e)), js(e), e;
}
class E0 {
}
function I0(e) {
  const t = (r) => e().update(Wf(r)).digest(), n = e();
  return t.outputLen = n.outputLen, t.blockLen = n.blockLen, t.create = () => e(), t;
}
const a6 = BigInt(0), rs = BigInt(1), c6 = BigInt(2), d6 = BigInt(7), l6 = BigInt(256), u6 = BigInt(113), T0 = [], P0 = [], O0 = [];
for (let e = 0, t = rs, n = 1, r = 0; e < 24; e++) {
  [n, r] = [r, (2 * n + 3 * r) % 5], T0.push(2 * (5 * r + n)), P0.push((e + 1) * (e + 2) / 2 % 64);
  let i = a6;
  for (let o = 0; o < 7; o++)
    t = (t << rs ^ (t >> d6) * u6) % l6, t & c6 && (i ^= rs << (rs << /* @__PURE__ */ BigInt(o)) - rs);
  O0.push(i);
}
const B0 = Y5(O0, !0), f6 = B0[0], p6 = B0[1], fy = (e, t, n) => n > 32 ? Q5(e, t, n) : X5(e, t, n), py = (e, t, n) => n > 32 ? e6(e, t, n) : J5(e, t, n);
function h6(e, t = 24) {
  const n = new Uint32Array(10);
  for (let r = 24 - t; r < 24; r++) {
    for (let s = 0; s < 10; s++)
      n[s] = e[s] ^ e[s + 10] ^ e[s + 20] ^ e[s + 30] ^ e[s + 40];
    for (let s = 0; s < 10; s += 2) {
      const a = (s + 8) % 10, c = (s + 2) % 10, d = n[c], u = n[c + 1], l = fy(d, u, 1) ^ n[a], f = py(d, u, 1) ^ n[a + 1];
      for (let p = 0; p < 50; p += 10)
        e[s + p] ^= l, e[s + p + 1] ^= f;
    }
    let i = e[2], o = e[3];
    for (let s = 0; s < 24; s++) {
      const a = P0[s], c = fy(i, o, a), d = py(i, o, a), u = T0[s];
      i = e[u], o = e[u + 1], e[u] = c, e[u + 1] = d;
    }
    for (let s = 0; s < 50; s += 10) {
      for (let a = 0; a < 10; a++)
        n[a] = e[s + a];
      for (let a = 0; a < 10; a++)
        e[s + a] ^= ~n[(a + 2) % 10] & n[(a + 4) % 10];
    }
    e[0] ^= f6[r], e[1] ^= p6[r];
  }
  Vs(n);
}
class Gf extends E0 {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(t, n, r, i = !1, o = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = t, this.suffix = n, this.outputLen = r, this.enableXOF = i, this.rounds = o, ly(r), !(0 < t && t < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = n6(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    uy(this.state32), h6(this.state32, this.rounds), uy(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(t) {
    Gc(this), t = Wf(t), js(t);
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
    Gc(this, !1), js(t), this.finish();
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
    return ly(t), this.xofInto(new Uint8Array(t));
  }
  digestInto(t) {
    if (A0(t, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(t), this.destroy(), t;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, Vs(this.state);
  }
  _cloneInto(t) {
    const { blockLen: n, suffix: r, outputLen: i, rounds: o, enableXOF: s } = this;
    return t || (t = new Gf(n, r, i, s, o)), t.state32.set(this.state32), t.pos = this.pos, t.posOut = this.posOut, t.finished = this.finished, t.rounds = o, t.suffix = r, t.outputLen = i, t.enableXOF = s, t.destroyed = this.destroyed, t;
  }
}
const y6 = (e, t, n) => I0(() => new Gf(t, e, n)), w6 = y6(1, 136, 256 / 8);
function bn(e, t) {
  const n = t || "hex", r = w6(ra(e, { strict: !1 }) ? qf(e) : e);
  return n === "bytes" ? r : Fs(r);
}
const g6 = (e) => bn(qf(e));
function m6(e) {
  return g6(e);
}
function b6(e) {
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
    throw new ie("Unable to normalize signature.");
  return i;
}
const v6 = (e) => {
  const t = typeof e == "string" ? e : FI(e);
  return b6(t);
};
function x6(e) {
  return m6(v6(e));
}
class $i extends ie {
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
class C0 extends Map {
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
const al = /* @__PURE__ */ new C0(8192);
function R0(e, t) {
  if (al.has(`${e}.${t}`))
    return al.get(`${e}.${t}`);
  const n = e.substring(2).toLowerCase(), r = bn(_0(n), "bytes"), i = n.split("");
  for (let s = 0; s < 40; s += 2)
    r[s >> 1] >> 4 >= 8 && i[s] && (i[s] = i[s].toUpperCase()), (r[s >> 1] & 15) >= 8 && i[s + 1] && (i[s + 1] = i[s + 1].toUpperCase());
  const o = `0x${i.join("")}`;
  return al.set(`${e}.${t}`, o), o;
}
const k6 = /^0x[a-fA-F0-9]{40}$/, cl = /* @__PURE__ */ new C0(8192);
function Hi(e, t) {
  const { strict: n = !0 } = t ?? {}, r = `${e}.${n}`;
  if (cl.has(r))
    return cl.get(r);
  const i = k6.test(e) ? e.toLowerCase() === e ? !0 : n ? R0(e) === e : !0 : !1;
  return cl.set(r, i), i;
}
function S6(e) {
  return typeof e[0] == "string" ? on(e) : _6(e);
}
function _6(e) {
  let t = 0;
  for (const i of e)
    t += i.length;
  const n = new Uint8Array(t);
  let r = 0;
  for (const i of e)
    n.set(i, r), r += i.length;
  return n;
}
function on(e) {
  return `0x${e.reduce((t, n) => t + n.replace("0x", ""), "")}`;
}
function Zf(e, t, n, { strict: r } = {}) {
  return ra(e, { strict: !1 }) ? L0(e, t, n, {
    strict: r
  }) : U0(e, t, n, {
    strict: r
  });
}
function $0(e, t) {
  if (typeof t == "number" && t > 0 && t > qe(e) - 1)
    throw new b0({
      offset: t,
      position: "start",
      size: qe(e)
    });
}
function H0(e, t, n) {
  if (typeof t == "number" && typeof n == "number" && qe(e) !== n - t)
    throw new b0({
      offset: n,
      position: "end",
      size: qe(e)
    });
}
function U0(e, t, n, { strict: r } = {}) {
  $0(e, t);
  const i = e.slice(t, n);
  return r && H0(i, t, n), i;
}
function L0(e, t, n, { strict: r } = {}) {
  $0(e, t);
  const i = `0x${e.replace("0x", "").slice((t ?? 0) * 2, (n ?? e.length) * 2)}`;
  return r && H0(i, t, n), i;
}
const A6 = /^bytes([1-9]|1[0-9]|2[0-9]|3[0-2])?$/, N0 = /^(u?int)(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?$/;
function Yf(e, t) {
  if (e.length !== t.length)
    throw new U5({
      expectedLength: e.length,
      givenLength: t.length
    });
  const n = E6({
    params: e,
    values: t
  });
  return Jf(n);
}
function E6({ params: e, values: t }) {
  const n = [];
  for (let r = 0; r < e.length; r++)
    n.push(Xf({ param: e[r], value: t[r] }));
  return n;
}
function Xf({ param: e, value: t }) {
  const n = Ad(e.type);
  if (n) {
    const [r, i] = n;
    return T6(t, { length: r, param: { ...e, type: i } });
  }
  if (e.type === "tuple")
    return R6(t, {
      param: e
    });
  if (e.type === "address")
    return I6(t);
  if (e.type === "bool")
    return O6(t);
  if (e.type.startsWith("uint") || e.type.startsWith("int")) {
    const r = e.type.startsWith("int"), [, , i = "256"] = N0.exec(e.type) ?? [];
    return B6(t, {
      signed: r,
      size: Number(i)
    });
  }
  if (e.type.startsWith("bytes"))
    return P6(t, { param: e });
  if (e.type === "string")
    return C6(t);
  throw new N5(e.type, {
    docsPath: "/docs/contract/encodeAbiParameters"
  });
}
function Jf(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? t += 32 : t += qe(a);
  }
  const n = [], r = [];
  let i = 0;
  for (let o = 0; o < e.length; o++) {
    const { dynamic: s, encoded: a } = e[o];
    s ? (n.push(re(t + i, { size: 32 })), r.push(a), i += qe(a)) : n.push(a);
  }
  return on([...n, ...r]);
}
function I6(e) {
  if (!Hi(e))
    throw new $i({ address: e });
  return { dynamic: !1, encoded: Mr(e.toLowerCase()) };
}
function T6(e, { length: t, param: n }) {
  const r = t === null;
  if (!Array.isArray(e))
    throw new z5(e);
  if (!r && e.length !== t)
    throw new $5({
      expectedLength: t,
      givenLength: e.length,
      type: `${n.type}[${t}]`
    });
  let i = e.length === 0 && nu(n);
  const o = [];
  for (let s = 0; s < e.length; s++) {
    const a = Xf({ param: n, value: e[s] });
    a.dynamic && (i = !0), o.push(a);
  }
  if (r || i) {
    const s = Jf(o);
    if (r) {
      const a = re(o.length, { size: 32 });
      return {
        dynamic: !0,
        encoded: on([a, s])
      };
    }
    if (i)
      return { dynamic: !0, encoded: s };
  }
  return {
    dynamic: !1,
    encoded: on(o.map(({ encoded: s }) => s))
  };
}
function P6(e, { param: t }) {
  const [, n] = t.type.split("bytes"), r = qe(e);
  if (!n) {
    let i = e;
    return r % 32 !== 0 && (i = Mr(i, {
      dir: "right",
      size: Math.ceil((e.length - 2) / 2 / 32) * 32
    })), {
      dynamic: !0,
      encoded: on([
        Mr(re(r, { size: 32 })),
        i
      ])
    };
  }
  if (r !== Number.parseInt(n, 10))
    throw new H5({
      expectedSize: Number.parseInt(n, 10),
      value: e
    });
  return { dynamic: !1, encoded: Mr(e, { dir: "right" }) };
}
function O6(e) {
  if (typeof e != "boolean")
    throw new ie(`Invalid boolean value: "${e}" (type: ${typeof e}). Expected: \`true\` or \`false\`.`);
  return { dynamic: !1, encoded: Mr(k0(e)) };
}
function B6(e, { signed: t, size: n = 256 }) {
  if (typeof n == "number") {
    const r = 2n ** (BigInt(n) - (t ? 1n : 0n)) - 1n, i = t ? -r - 1n : 0n;
    if (e > r || e < i)
      throw new jf({
        max: r.toString(),
        min: i.toString(),
        signed: t,
        size: n / 8,
        value: e.toString()
      });
  }
  return {
    dynamic: !1,
    encoded: re(e, {
      size: 32,
      signed: t
    })
  };
}
function C6(e) {
  const t = S0(e), n = Math.ceil(qe(t) / 32), r = [];
  for (let i = 0; i < n; i++)
    r.push(Mr(Zf(t, i * 32, (i + 1) * 32), {
      dir: "right"
    }));
  return {
    dynamic: !0,
    encoded: on([
      Mr(re(qe(t), { size: 32 })),
      ...r
    ])
  };
}
function R6(e, { param: t }) {
  let n = !1;
  const r = [];
  for (let i = 0; i < t.components.length; i++) {
    const o = t.components[i], s = Array.isArray(e) ? i : o.name, a = Xf({
      param: o,
      value: e[s]
    });
    r.push(a), a.dynamic && (n = !0);
  }
  return {
    dynamic: n,
    encoded: n ? Jf(r) : on(r.map(({ encoded: i }) => i))
  };
}
function Ad(e) {
  const t = e.match(/^(.*)\[(\d+)?\]$/);
  return t ? (
    // Return `null` if the array is dynamic.
    [t[2] ? Number(t[2]) : null, t[1]]
  ) : void 0;
}
function nu(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components.some(nu);
  const n = Ad(t);
  return n ? nu({ ...e, type: n[1] }) : !1;
}
const $6 = (e) => Zf(x6(e), 0, 4);
class hy extends ie {
  constructor({ offset: t }) {
    super(`Offset \`${t}\` cannot be negative.`, {
      name: "NegativeOffsetError"
    });
  }
}
class H6 extends ie {
  constructor({ length: t, position: n }) {
    super(`Position \`${n}\` is out of bounds (\`0 < position < ${t}\`).`, { name: "PositionOutOfBoundsError" });
  }
}
class U6 extends ie {
  constructor({ count: t, limit: n }) {
    super(`Recursive read limit of \`${n}\` exceeded (recursive read count: \`${t}\`).`, { name: "RecursiveReadLimitExceededError" });
  }
}
const L6 = {
  bytes: new Uint8Array(),
  dataView: new DataView(new ArrayBuffer(0)),
  position: 0,
  positionReadCount: /* @__PURE__ */ new Map(),
  recursiveReadCount: 0,
  recursiveReadLimit: Number.POSITIVE_INFINITY,
  assertReadLimit() {
    if (this.recursiveReadCount >= this.recursiveReadLimit)
      throw new U6({
        count: this.recursiveReadCount + 1,
        limit: this.recursiveReadLimit
      });
  },
  assertPosition(e) {
    if (e < 0 || e > this.bytes.length - 1)
      throw new H6({
        length: this.bytes.length,
        position: e
      });
  },
  decrementPosition(e) {
    if (e < 0)
      throw new hy({ offset: e });
    const t = this.position - e;
    this.assertPosition(t), this.position = t;
  },
  getReadCount(e) {
    return this.positionReadCount.get(e || this.position) || 0;
  },
  incrementPosition(e) {
    if (e < 0)
      throw new hy({ offset: e });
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
function Qf(e, { recursiveReadLimit: t = 8192 } = {}) {
  const n = Object.create(L6);
  return n.bytes = e, n.dataView = new DataView(e.buffer ?? e, e.byteOffset, e.byteLength), n.positionReadCount = /* @__PURE__ */ new Map(), n.recursiveReadLimit = t, n;
}
function N6(e, t = {}) {
  typeof t.size < "u" && Pn(e, { size: t.size });
  const n = At(e, t);
  return x0(n, t);
}
function D6(e, t = {}) {
  let n = e;
  if (typeof t.size < "u" && (Pn(n, { size: t.size }), n = Ks(n)), n.length > 1 || n[0] > 1)
    throw new K5(n);
  return !!n[0];
}
function Yn(e, t = {}) {
  typeof t.size < "u" && Pn(e, { size: t.size });
  const n = At(e, t);
  return Vf(n, t);
}
function z6(e, t = {}) {
  let n = e;
  return typeof t.size < "u" && (Pn(n, { size: t.size }), n = Ks(n, { dir: "right" })), new TextDecoder().decode(n);
}
function M6(e, t) {
  const n = typeof t == "string" ? Gr(t) : t, r = Qf(n);
  if (qe(n) === 0 && e.length > 0)
    throw new R5();
  if (qe(t) && qe(t) < 32)
    throw new C5({
      data: typeof t == "string" ? t : At(t),
      params: e,
      size: qe(t)
    });
  let i = 0;
  const o = [];
  for (let s = 0; s < e.length; ++s) {
    const a = e[s];
    i < n.length && r.setPosition(i);
    const [c, d] = ho(r, a, {
      staticPosition: 0
    });
    i += d, o.push(c);
  }
  return o;
}
function ho(e, t, { staticPosition: n }) {
  const r = Ad(t.type);
  if (r) {
    const [i, o] = r;
    return F6(e, { ...t, type: o }, { length: i, staticPosition: n });
  }
  if (t.type === "tuple")
    return W6(e, t, { staticPosition: n });
  if (t.type === "address")
    return K6(e);
  if (t.type === "bool")
    return j6(e);
  if (t.type.startsWith("bytes"))
    return V6(e, t, { staticPosition: n });
  if (t.type.startsWith("uint") || t.type.startsWith("int"))
    return q6(e, t);
  if (t.type === "string")
    return G6(e, { staticPosition: n });
  throw new D5(t.type, {
    docsPath: "/docs/contract/decodeAbiParameters"
  });
}
const yy = 32, ru = 32;
function K6(e) {
  const t = e.readBytes(32);
  return [R0(At(U0(t, -20))), 32];
}
function F6(e, t, { length: n, staticPosition: r }) {
  if (n === null) {
    const s = Yn(e.readBytes(ru)), a = r + s, c = a + yy;
    e.setPosition(a);
    const d = Yn(e.readBytes(yy)), u = qs(t);
    let l = 0;
    const f = [];
    for (let p = 0; p < d; ++p) {
      e.setPosition(c + (u ? p * 32 : l));
      const [h, g] = ho(e, t, {
        staticPosition: c
      });
      l += g, f.push(h), g === 0 && (e.assertReadLimit(), e._touch());
    }
    return e.setPosition(r + 32), [f, 32];
  }
  if (qs(t)) {
    const s = Yn(e.readBytes(ru)), a = r + s, c = [];
    for (let d = 0; d < n; ++d) {
      e.setPosition(a + d * 32);
      const [u] = ho(e, t, {
        staticPosition: a
      });
      c.push(u);
    }
    return e.setPosition(r + 32), [c, 32];
  }
  let i = 0;
  const o = [];
  for (let s = 0; s < n; ++s) {
    const [a, c] = ho(e, t, {
      staticPosition: r + i
    });
    i += c, o.push(a), c === 0 && (e.assertReadLimit(), e._touch());
  }
  return [o, i];
}
function j6(e) {
  return [D6(e.readBytes(32), { size: 32 }), 32];
}
function V6(e, t, { staticPosition: n }) {
  const [r, i] = t.type.split("bytes");
  if (!i) {
    const s = Yn(e.readBytes(32));
    e.setPosition(n + s);
    const a = Yn(e.readBytes(32));
    if (a === 0)
      return e.setPosition(n + 32), ["0x", 32];
    const c = e.readBytes(a);
    return e.setPosition(n + 32), [At(c), 32];
  }
  return [At(e.readBytes(Number.parseInt(i, 10), 32)), 32];
}
function q6(e, t) {
  const n = t.type.startsWith("int"), r = Number.parseInt(t.type.split("int")[1] || "256", 10), i = e.readBytes(32);
  return [
    r > 48 ? N6(i, { signed: n }) : Yn(i, { signed: n }),
    32
  ];
}
function W6(e, t, { staticPosition: n }) {
  const r = t.components.length === 0 || t.components.some(({ name: s }) => !s), i = r ? [] : {};
  let o = 0;
  if (qs(t)) {
    const s = Yn(e.readBytes(ru)), a = n + s;
    for (let c = 0; c < t.components.length; ++c) {
      const d = t.components[c];
      e.setPosition(a + o);
      const [u, l] = ho(e, d, {
        staticPosition: a
      });
      o += l, i[r ? c : d?.name] = u;
    }
    return e.setPosition(n + 32), [i, 32];
  }
  for (let s = 0; s < t.components.length; ++s) {
    const a = t.components[s], [c, d] = ho(e, a, {
      staticPosition: n
    });
    i[r ? s : a?.name] = c, o += d;
  }
  return [i, o];
}
function G6(e, { staticPosition: t }) {
  const n = Yn(e.readBytes(32)), r = t + n;
  e.setPosition(r);
  const i = Yn(e.readBytes(32));
  if (i === 0)
    return e.setPosition(t + 32), ["", 32];
  const o = e.readBytes(i, 32), s = z6(Ks(o));
  return e.setPosition(t + 32), [s, 32];
}
function qs(e) {
  const { type: t } = e;
  if (t === "string" || t === "bytes" || t.endsWith("[]"))
    return !0;
  if (t === "tuple")
    return e.components?.some(qs);
  const n = Ad(e.type);
  return !!(n && qs({ ...e, type: n[1] }));
}
const Z6 = (e, t, n) => JSON.stringify(e, (r, i) => typeof i == "bigint" ? i.toString() : i, n), Y6 = {
  ether: -9,
  wei: 9
};
function X6(e, t) {
  let n = e.toString();
  const r = n.startsWith("-");
  r && (n = n.slice(1)), n = n.padStart(t, "0");
  let [i, o] = [
    n.slice(0, n.length - t),
    n.slice(n.length - t)
  ];
  return o = o.replace(/(0+)$/, ""), `${r ? "-" : ""}${i || "0"}${o ? `.${o}` : ""}`;
}
function iu(e, t = "wei") {
  return X6(e, Y6[t]);
}
function J6(e) {
  const t = Object.entries(e).map(([r, i]) => i === void 0 || i === !1 ? null : [r, i]).filter(Boolean), n = t.reduce((r, [i]) => Math.max(r, i.length), 0);
  return t.map(([r, i]) => `  ${`${r}:`.padEnd(n + 1)}  ${i}`).join(`
`);
}
class Q6 extends ie {
  constructor({ transaction: t }) {
    super("Cannot infer a transaction type from provided transaction.", {
      metaMessages: [
        "Provided Transaction:",
        "{",
        J6(t),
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
class e3 extends ie {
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
class t3 extends ie {
  constructor({ storageKey: t }) {
    super(`Size for storage key "${t}" is invalid. Expected 32 bytes. Got ${Math.floor((t.length - 2) / 2)} bytes.`, { name: "InvalidStorageKeySizeError" });
  }
}
function Uo(e, t = "hex") {
  const n = D0(e), r = Qf(new Uint8Array(n.length));
  return n.encode(r), t === "hex" ? At(r.bytes) : r.bytes;
}
function D0(e) {
  return Array.isArray(e) ? n3(e.map((t) => D0(t))) : r3(e);
}
function n3(e) {
  const t = e.reduce((i, o) => i + o.length, 0), n = z0(t);
  return {
    length: t <= 55 ? 1 + t : 1 + n + t,
    encode(i) {
      t <= 55 ? i.pushByte(192 + t) : (i.pushByte(247 + n), n === 1 ? i.pushUint8(t) : n === 2 ? i.pushUint16(t) : n === 3 ? i.pushUint24(t) : i.pushUint32(t));
      for (const { encode: o } of e)
        o(i);
    }
  };
}
function r3(e) {
  const t = typeof e == "string" ? Gr(e) : e, n = z0(t.length);
  return {
    length: t.length === 1 && t[0] < 128 ? 1 : t.length <= 55 ? 1 + t.length : 1 + n + t.length,
    encode(i) {
      t.length === 1 && t[0] < 128 ? i.pushBytes(t) : t.length <= 55 ? (i.pushByte(128 + t.length), i.pushBytes(t)) : (i.pushByte(183 + n), n === 1 ? i.pushUint8(t.length) : n === 2 ? i.pushUint16(t.length) : n === 3 ? i.pushUint24(t.length) : i.pushUint32(t.length), i.pushBytes(t));
    }
  };
}
function z0(e) {
  if (e < 2 ** 8)
    return 1;
  if (e < 2 ** 16)
    return 2;
  if (e < 2 ** 24)
    return 3;
  if (e < 2 ** 32)
    return 4;
  throw new ie("Length is too large.");
}
class Ed extends ie {
  constructor({ cause: t, maxFeePerGas: n } = {}) {
    super(`The fee cap (\`maxFeePerGas\`${n ? ` = ${iu(n)} gwei` : ""}) cannot be higher than the maximum allowed value (2^256-1).`, {
      cause: t,
      name: "FeeCapTooHighError"
    });
  }
}
Object.defineProperty(Ed, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max fee per gas higher than 2\^256-1|fee cap higher than 2\^256-1/
});
class M0 extends ie {
  constructor({ cause: t, maxPriorityFeePerGas: n, maxFeePerGas: r } = {}) {
    super([
      `The provided tip (\`maxPriorityFeePerGas\`${n ? ` = ${iu(n)} gwei` : ""}) cannot be higher than the fee cap (\`maxFeePerGas\`${r ? ` = ${iu(r)} gwei` : ""}).`
    ].join(`
`), {
      cause: t,
      name: "TipAboveFeeCapError"
    });
  }
}
Object.defineProperty(M0, "nodeMessage", {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value: /max priority fee per gas higher than max fee per gas|tip higher than fee cap/
});
const ep = 2n ** 256n - 1n;
function K0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((o) => Gr(o)) : e.blobs, i = [];
  for (const o of r)
    i.push(Uint8Array.from(t.blobToKzgCommitment(o)));
  return n === "bytes" ? i : i.map((o) => At(o));
}
function F0(e) {
  const { kzg: t } = e, n = e.to ?? (typeof e.blobs[0] == "string" ? "hex" : "bytes"), r = typeof e.blobs[0] == "string" ? e.blobs.map((s) => Gr(s)) : e.blobs, i = typeof e.commitments[0] == "string" ? e.commitments.map((s) => Gr(s)) : e.commitments, o = [];
  for (let s = 0; s < r.length; s++) {
    const a = r[s], c = i[s];
    o.push(Uint8Array.from(t.computeBlobKzgProof(a, c)));
  }
  return n === "bytes" ? o : o.map((s) => At(s));
}
function i3(e, t, n, r) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, n, r);
  const i = BigInt(32), o = BigInt(4294967295), s = Number(n >> i & o), a = Number(n & o), c = r ? 4 : 0, d = r ? 0 : 4;
  e.setUint32(t + c, s, r), e.setUint32(t + d, a, r);
}
function o3(e, t, n) {
  return e & t ^ ~e & n;
}
function s3(e, t, n) {
  return e & t ^ e & n ^ t & n;
}
class a3 extends E0 {
  constructor(t, n, r, i) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = n, this.padOffset = r, this.isLE = i, this.buffer = new Uint8Array(t), this.view = sl(this.buffer);
  }
  update(t) {
    Gc(this), t = Wf(t), js(t);
    const { view: n, buffer: r, blockLen: i } = this, o = t.length;
    for (let s = 0; s < o; ) {
      const a = Math.min(i - this.pos, o - s);
      if (a === i) {
        const c = sl(t);
        for (; i <= o - s; s += i)
          this.process(c, s);
        continue;
      }
      r.set(t.subarray(s, s + a), this.pos), this.pos += a, s += a, this.pos === i && (this.process(n, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    Gc(this), A0(t, this), this.finished = !0;
    const { buffer: n, view: r, blockLen: i, isLE: o } = this;
    let { pos: s } = this;
    n[s++] = 128, Vs(this.buffer.subarray(s)), this.padOffset > i - s && (this.process(r, 0), s = 0);
    for (let l = s; l < i; l++)
      n[l] = 0;
    i3(r, i - 8, BigInt(this.length * 8), o), this.process(r, 0);
    const a = sl(t), c = this.outputLen;
    if (c % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const d = c / 4, u = this.get();
    if (d > u.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let l = 0; l < d; l++)
      a.setUint32(4 * l, u[l], o);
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
const Ir = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), c3 = /* @__PURE__ */ Uint32Array.from([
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
class d3 extends a3 {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = Ir[0] | 0, this.B = Ir[1] | 0, this.C = Ir[2] | 0, this.D = Ir[3] | 0, this.E = Ir[4] | 0, this.F = Ir[5] | 0, this.G = Ir[6] | 0, this.H = Ir[7] | 0;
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
    for (let l = 0; l < 16; l++, n += 4)
      Tr[l] = t.getUint32(n, !1);
    for (let l = 16; l < 64; l++) {
      const f = Tr[l - 15], p = Tr[l - 2], h = fn(f, 7) ^ fn(f, 18) ^ f >>> 3, g = fn(p, 17) ^ fn(p, 19) ^ p >>> 10;
      Tr[l] = g + Tr[l - 7] + h + Tr[l - 16] | 0;
    }
    let { A: r, B: i, C: o, D: s, E: a, F: c, G: d, H: u } = this;
    for (let l = 0; l < 64; l++) {
      const f = fn(a, 6) ^ fn(a, 11) ^ fn(a, 25), p = u + f + o3(a, c, d) + c3[l] + Tr[l] | 0, g = (fn(r, 2) ^ fn(r, 13) ^ fn(r, 22)) + s3(r, i, o) | 0;
      u = d, d = c, c = a, a = s + p | 0, s = o, o = i, i = r, r = p + g | 0;
    }
    r = r + this.A | 0, i = i + this.B | 0, o = o + this.C | 0, s = s + this.D | 0, a = a + this.E | 0, c = c + this.F | 0, d = d + this.G | 0, u = u + this.H | 0, this.set(r, i, o, s, a, c, d, u);
  }
  roundClean() {
    Vs(Tr);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), Vs(this.buffer);
  }
}
const l3 = /* @__PURE__ */ I0(() => new d3()), u3 = l3;
function f3(e, t) {
  return u3(ra(e, { strict: !1 }) ? qf(e) : e);
}
function p3(e) {
  const { commitment: t, version: n = 1 } = e, r = e.to ?? (typeof t == "string" ? "hex" : "bytes"), i = f3(t);
  return i.set([n], 0), r === "bytes" ? i : At(i);
}
function h3(e) {
  const { commitments: t, version: n } = e, r = e.to ?? (typeof t[0] == "string" ? "hex" : "bytes"), i = [];
  for (const o of t)
    i.push(p3({
      commitment: o,
      to: r,
      version: n
    }));
  return i;
}
const wy = 6, j0 = 32, tp = 4096, V0 = j0 * tp, gy = V0 * wy - // terminator byte (0x80).
1 - // zero byte (0x00) appended to each field element.
1 * tp * wy, q0 = 1;
class y3 extends ie {
  constructor({ maxSize: t, size: n }) {
    super("Blob size is too large.", {
      metaMessages: [`Max: ${t} bytes`, `Given: ${n} bytes`],
      name: "BlobSizeTooLargeError"
    });
  }
}
class W0 extends ie {
  constructor() {
    super("Blob data must not be empty.", { name: "EmptyBlobError" });
  }
}
class w3 extends ie {
  constructor({ hash: t, size: n }) {
    super(`Versioned hash "${t}" size is invalid.`, {
      metaMessages: ["Expected: 32", `Received: ${n}`],
      name: "InvalidVersionedHashSizeError"
    });
  }
}
class g3 extends ie {
  constructor({ hash: t, version: n }) {
    super(`Versioned hash "${t}" version is invalid.`, {
      metaMessages: [
        `Expected: ${q0}`,
        `Received: ${n}`
      ],
      name: "InvalidVersionedHashVersionError"
    });
  }
}
function m3(e) {
  const t = e.to ?? (typeof e.data == "string" ? "hex" : "bytes"), n = typeof e.data == "string" ? Gr(e.data) : e.data, r = qe(n);
  if (!r)
    throw new W0();
  if (r > gy)
    throw new y3({
      maxSize: gy,
      size: r
    });
  const i = [];
  let o = !0, s = 0;
  for (; o; ) {
    const a = Qf(new Uint8Array(V0));
    let c = 0;
    for (; c < tp; ) {
      const d = n.slice(s, s + (j0 - 1));
      if (a.pushByte(0), a.pushBytes(d), d.length < 31) {
        a.pushByte(128), o = !1;
        break;
      }
      c++, s += 31;
    }
    i.push(a);
  }
  return t === "bytes" ? i.map((a) => a.bytes) : i.map((a) => At(a.bytes));
}
function b3(e) {
  const { data: t, kzg: n, to: r } = e, i = e.blobs ?? m3({ data: t, to: r }), o = e.commitments ?? K0({ blobs: i, kzg: n, to: r }), s = e.proofs ?? F0({ blobs: i, commitments: o, kzg: n, to: r }), a = [];
  for (let c = 0; c < i.length; c++)
    a.push({
      blob: i[c],
      commitment: o[c],
      proof: s[c]
    });
  return a;
}
function v3(e) {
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
  throw new Q6({ transaction: e });
}
class Id extends ie {
  constructor({ chainId: t }) {
    super(typeof t == "number" ? `Chain ID "${t}" is invalid.` : "Chain ID is invalid.", { name: "InvalidChainIdError" });
  }
}
function x3(e) {
  const { authorizationList: t } = e;
  if (t)
    for (const n of t) {
      const { chainId: r } = n, i = n.address;
      if (!Hi(i))
        throw new $i({ address: i });
      if (r < 0)
        throw new Id({ chainId: r });
    }
  np(e);
}
function k3(e) {
  const { blobVersionedHashes: t } = e;
  if (t) {
    if (t.length === 0)
      throw new W0();
    for (const n of t) {
      const r = qe(n), i = Vf(Zf(n, 0, 1));
      if (r !== 32)
        throw new w3({ hash: n, size: r });
      if (i !== q0)
        throw new g3({
          hash: n,
          version: i
        });
    }
  }
  np(e);
}
function np(e) {
  const { chainId: t, maxPriorityFeePerGas: n, maxFeePerGas: r, to: i } = e;
  if (t <= 0)
    throw new Id({ chainId: t });
  if (i && !Hi(i))
    throw new $i({ address: i });
  if (r && r > ep)
    throw new Ed({ maxFeePerGas: r });
  if (n && r && n > r)
    throw new M0({ maxFeePerGas: r, maxPriorityFeePerGas: n });
}
function S3(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (t <= 0)
    throw new Id({ chainId: t });
  if (o && !Hi(o))
    throw new $i({ address: o });
  if (n || i)
    throw new ie("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
  if (r && r > ep)
    throw new Ed({ maxFeePerGas: r });
}
function _3(e) {
  const { chainId: t, maxPriorityFeePerGas: n, gasPrice: r, maxFeePerGas: i, to: o } = e;
  if (o && !Hi(o))
    throw new $i({ address: o });
  if (typeof t < "u" && t <= 0)
    throw new Id({ chainId: t });
  if (n || i)
    throw new ie("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
  if (r && r > ep)
    throw new Ed({ maxFeePerGas: r });
}
function Td(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const { address: r, storageKeys: i } = e[n];
    for (let o = 0; o < i.length; o++)
      if (i[o].length - 2 !== 64)
        throw new t3({ storageKey: i[o] });
    if (!Hi(r, { strict: !1 }))
      throw new $i({ address: r });
    t.push([r, i]);
  }
  return t;
}
function A3(e, t) {
  const n = v3(e);
  return n === "eip1559" ? T3(e, t) : n === "eip2930" ? P3(e, t) : n === "eip4844" ? I3(e, t) : n === "eip7702" ? E3(e, t) : O3(e);
}
function E3(e, t) {
  const { authorizationList: n, chainId: r, gas: i, nonce: o, to: s, value: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: u, data: l } = e;
  x3(e);
  const f = Td(u), p = B3(n);
  return on([
    "0x04",
    Uo([
      re(r),
      o ? re(o) : "0x",
      d ? re(d) : "0x",
      c ? re(c) : "0x",
      i ? re(i) : "0x",
      s ?? "0x",
      a ? re(a) : "0x",
      l ?? "0x",
      f,
      p,
      ...ia(e, t)
    ])
  ]);
}
function I3(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerBlobGas: a, maxFeePerGas: c, maxPriorityFeePerGas: d, accessList: u, data: l } = e;
  k3(e);
  let f = e.blobVersionedHashes, p = e.sidecars;
  if (e.blobs && (typeof f > "u" || typeof p > "u")) {
    const x = typeof e.blobs[0] == "string" ? e.blobs : e.blobs.map(($) => At($)), k = e.kzg, _ = K0({
      blobs: x,
      kzg: k
    });
    if (typeof f > "u" && (f = h3({
      commitments: _
    })), typeof p > "u") {
      const $ = F0({ blobs: x, commitments: _, kzg: k });
      p = b3({ blobs: x, commitments: _, proofs: $ });
    }
  }
  const h = Td(u), g = [
    re(n),
    i ? re(i) : "0x",
    d ? re(d) : "0x",
    c ? re(c) : "0x",
    r ? re(r) : "0x",
    o ?? "0x",
    s ? re(s) : "0x",
    l ?? "0x",
    h,
    a ? re(a) : "0x",
    f ?? [],
    ...ia(e, t)
  ], y = [], m = [], b = [];
  if (p)
    for (let x = 0; x < p.length; x++) {
      const { blob: k, commitment: _, proof: $ } = p[x];
      y.push(k), m.push(_), b.push($);
    }
  return on([
    "0x03",
    // If sidecars are enabled, envelope turns into a "wrapper":
    Uo(p ? [g, y, m, b] : g)
  ]);
}
function T3(e, t) {
  const { chainId: n, gas: r, nonce: i, to: o, value: s, maxFeePerGas: a, maxPriorityFeePerGas: c, accessList: d, data: u } = e;
  np(e);
  const l = Td(d), f = [
    re(n),
    i ? re(i) : "0x",
    c ? re(c) : "0x",
    a ? re(a) : "0x",
    r ? re(r) : "0x",
    o ?? "0x",
    s ? re(s) : "0x",
    u ?? "0x",
    l,
    ...ia(e, t)
  ];
  return on([
    "0x02",
    Uo(f)
  ]);
}
function P3(e, t) {
  const { chainId: n, gas: r, data: i, nonce: o, to: s, value: a, accessList: c, gasPrice: d } = e;
  S3(e);
  const u = Td(c), l = [
    re(n),
    o ? re(o) : "0x",
    d ? re(d) : "0x",
    r ? re(r) : "0x",
    s ?? "0x",
    a ? re(a) : "0x",
    i ?? "0x",
    u,
    ...ia(e, t)
  ];
  return on([
    "0x01",
    Uo(l)
  ]);
}
function O3(e, t) {
  const { chainId: n = 0, gas: r, data: i, nonce: o, to: s, value: a, gasPrice: c } = e;
  _3(e);
  let d = [
    o ? re(o) : "0x",
    c ? re(c) : "0x",
    r ? re(r) : "0x",
    s ?? "0x",
    a ? re(a) : "0x",
    i ?? "0x"
  ];
  return n > 0 && (d = [
    ...d,
    re(n),
    "0x",
    "0x"
  ]), Uo(d);
}
function ia(e, t) {
  const n = t ?? e, { v: r, yParity: i } = n;
  if (typeof n.r > "u")
    return [];
  if (typeof n.s > "u")
    return [];
  if (typeof r > "u" && typeof i > "u")
    return [];
  const o = Ks(n.r), s = Ks(n.s);
  return [typeof i == "number" ? i ? re(1) : "0x" : r === 0n ? "0x" : r === 1n ? re(1) : r === 27n ? "0x" : re(1), o === "0x00" ? "0x" : o, s === "0x00" ? "0x" : s];
}
function B3(e) {
  if (!e || e.length === 0)
    return [];
  const t = [];
  for (const n of e) {
    const { chainId: r, nonce: i, ...o } = n, s = n.address;
    t.push([
      r ? Fs(r) : "0x",
      s,
      i ? Fs(i) : "0x",
      ...ia({}, o)
    ]);
  }
  return t;
}
class C3 extends ie {
  constructor({ domain: t }) {
    super(`Invalid domain "${Z6(t)}".`, {
      metaMessages: ["Must be a valid EIP-712 domain."]
    });
  }
}
class R3 extends ie {
  constructor({ primaryType: t, types: n }) {
    super(`Invalid primary type \`${t}\` must be one of \`${JSON.stringify(Object.keys(n))}\`.`, {
      docsPath: "/api/glossary/Errors#typeddatainvalidprimarytypeerror",
      metaMessages: ["Check that the primary type is a key in `types`."]
    });
  }
}
class $3 extends ie {
  constructor({ type: t }) {
    super(`Struct type "${t}" is invalid.`, {
      metaMessages: ["Struct type must not be a Solidity type."],
      name: "InvalidStructTypeError"
    });
  }
}
function H3(e) {
  const { domain: t, message: n, primaryType: r, types: i } = e, o = (s, a) => {
    for (const c of s) {
      const { name: d, type: u } = c, l = a[d], f = u.match(N0);
      if (f && (typeof l == "number" || typeof l == "bigint")) {
        const [g, y, m] = f;
        re(l, {
          signed: y === "int",
          size: Number.parseInt(m, 10) / 8
        });
      }
      if (u === "address" && typeof l == "string" && !Hi(l))
        throw new $i({ address: l });
      const p = u.match(A6);
      if (p) {
        const [g, y] = p;
        if (y && qe(l) !== Number.parseInt(y, 10))
          throw new L5({
            expectedSize: Number.parseInt(y, 10),
            givenSize: qe(l)
          });
      }
      const h = i[u];
      h && (U3(u), o(h, l));
    }
  };
  if (i.EIP712Domain && t) {
    if (typeof t != "object")
      throw new C3({ domain: t });
    o(i.EIP712Domain, t);
  }
  if (r !== "EIP712Domain")
    if (i[r])
      o(i[r], n);
    else
      throw new R3({ primaryType: r, types: i });
}
function G0({ domain: e }) {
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
function U3(e) {
  if (e === "address" || e === "bool" || e === "string" || e.startsWith("bytes") || e.startsWith("uint") || e.startsWith("int"))
    throw new $3({ type: e });
}
function L3(e) {
  const { domain: t = {}, message: n, primaryType: r } = e, i = {
    EIP712Domain: G0({ domain: t }),
    ...e.types
  };
  H3({
    domain: t,
    message: n,
    primaryType: r,
    types: i
  });
  const o = ["0x1901"];
  return t && o.push(N3({
    domain: t,
    types: i
  })), r !== "EIP712Domain" && o.push(Z0({
    data: n,
    primaryType: r,
    types: i
  })), bn(S6(o));
}
function N3({ domain: e, types: t }) {
  return Z0({
    data: e,
    primaryType: "EIP712Domain",
    types: t
  });
}
function Z0({ data: e, primaryType: t, types: n }) {
  const r = Y0({
    data: e,
    primaryType: t,
    types: n
  });
  return bn(r);
}
function Y0({ data: e, primaryType: t, types: n }) {
  const r = [{ type: "bytes32" }], i = [D3({ primaryType: t, types: n })];
  for (const o of n[t]) {
    const [s, a] = J0({
      types: n,
      name: o.name,
      type: o.type,
      value: e[o.name]
    });
    r.push(s), i.push(a);
  }
  return Yf(r, i);
}
function D3({ primaryType: e, types: t }) {
  const n = Fs(z3({ primaryType: e, types: t }));
  return bn(n);
}
function z3({ primaryType: e, types: t }) {
  let n = "";
  const r = X0({ primaryType: e, types: t });
  r.delete(e);
  const i = [e, ...Array.from(r).sort()];
  for (const o of i)
    n += `${o}(${t[o].map(({ name: s, type: a }) => `${a} ${s}`).join(",")})`;
  return n;
}
function X0({ primaryType: e, types: t }, n = /* @__PURE__ */ new Set()) {
  const i = e.match(/^\w*/u)?.[0];
  if (n.has(i) || t[i] === void 0)
    return n;
  n.add(i);
  for (const o of t[i])
    X0({ primaryType: o.type, types: t }, n);
  return n;
}
function J0({ types: e, name: t, type: n, value: r }) {
  if (e[n] !== void 0)
    return [
      { type: "bytes32" },
      bn(Y0({ data: r, primaryType: n, types: e }))
    ];
  if (n === "bytes")
    return [{ type: "bytes32" }, bn(r)];
  if (n === "string")
    return [{ type: "bytes32" }, bn(Fs(r))];
  if (n.lastIndexOf("]") === n.length - 1) {
    const i = n.slice(0, n.lastIndexOf("[")), o = r.map((s) => J0({
      name: t,
      type: i,
      types: e,
      value: s
    }));
    return [
      { type: "bytes32" },
      bn(Yf(o.map(([s]) => s), o.map(([, s]) => s)))
    ];
  }
  return [{ type: n }, r];
}
function M3(e) {
  const t = L0(e, 0, 1);
  if (t === "0x04")
    return "eip7702";
  if (t === "0x03")
    return "eip4844";
  if (t === "0x02")
    return "eip1559";
  if (t === "0x01")
    return "eip2930";
  if (t !== "0x" && Vf(t) >= 192)
    return "legacy";
  throw new e3({ serializedType: t });
}
const my = "bitcoin-taproot-keypath-v1", by = "bip341-sighash-default-keypath", Q0 = ["bitcoin", "testnet", "signet", "regtest"], Lo = 21000000n * 100000000n, ev = 137, tv = /^[0-9a-f]+$/, K3 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", F3 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", j3 = 734539939, V3 = 1;
function ue(e) {
  throw new w("invalid_payload", e);
}
function vy(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && ue(`${t} must be an object`), e;
}
function xy(e, t, n) {
  const r = Object.keys(e).filter((o) => !t.includes(o));
  r.length > 0 && ue(`${n} carries unsupported fields: ${r.sort().join(", ")}`);
  const i = t.filter((o) => !(o in e));
  i.length > 0 && ue(`${n} is missing required fields: ${i.join(", ")}`);
}
function sc(e, t, n) {
  return (typeof e != "string" || n !== void 0 && e.length !== n || e.length === 0 || !tv.test(e)) && ue(`${t} must be lowercase hexadecimal${n === void 0 ? "" : ` of length ${n}`}`), e;
}
function q3(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < n || e > r) && ue(`${t} must be an integer in ${n}..${r}`), e;
}
function Oe(...e) {
  const t = new Uint8Array(e.reduce((r, i) => r + i.length, 0));
  let n = 0;
  for (const r of e)
    t.set(r, n), n += r.length;
  return t;
}
function Yi(e, t, n, r) {
  return t + n > e.length && ue(`transaction is truncated while reading ${r}`), [e.slice(t, t + n), t + n];
}
function Va(e, t, n) {
  t >= e.length && ue(`transaction is truncated before ${n}`);
  const r = e[t];
  return r >= 253 && ue(`${n} must use a single-byte CompactSize`), [r, t + 1];
}
function dl(e) {
  return ((e[0] ?? 0) | (e[1] ?? 0) << 8 | (e[2] ?? 0) << 16 | (e[3] ?? 0) << 24) >>> 0;
}
function W3(e) {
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
function nv(e) {
  if (e.length === 25 && e[0] === 118 && e[1] === 169 && e[2] === 20 && e[23] === 136 && e[24] === 172) return "p2pkh";
  if (e.length === 23 && e[0] === 169 && e[1] === 20 && e[22] === 135) return "p2sh";
  if (e.length === 22 && e[0] === 0 && e[1] === 20) return "p2wpkh";
  if (e.length === 34 && e[0] === 0 && e[1] === 32) return "p2wsh";
  if (e.length === 34 && e[0] === 81 && e[1] === 32) return "p2tr";
  ue("transaction output uses an unsupported script template");
}
function rv(e) {
  (e.length === 0 || e.length % 2 || e.length > ev * 2 || !tv.test(e)) && ue("unsignedTransaction must be lowercase hex, without 0x or whitespace, and at most 137 bytes");
  const t = Uint8Array.from(e.match(/../g), (H) => Number.parseInt(H, 16));
  (t.length < 4 || t[0] !== 2 || t[1] !== 0 || t[2] !== 0 || t[3] !== 0) && ue("transaction version must be exactly 2");
  let n = 4;
  const [r, i] = Va(t, n, "input count");
  n = i, r !== 1 && ue("transaction must contain exactly one input");
  const [o, s] = Yi(t, n, 32, "outpoint hash");
  n = s, o.every((H) => H === 0) && ue("outpoint hash must not be null");
  const [a, c] = Yi(t, n, 4, "outpoint index");
  n = c;
  const d = dl(a), [u, l] = Va(t, n, "scriptSig length");
  n = l, u !== 0 && ue("scriptSig must be empty");
  const [f, p] = Yi(t, n, 4, "sequence");
  n = p;
  const h = dl(f);
  h !== 4294967293 && h !== 4294967294 && h !== 4294967295 && ue("sequence must be 0xfffffffd, 0xfffffffe, or 0xffffffff");
  const [g, y] = Va(t, n, "output count");
  n = y, g !== 1 && g !== 2 && ue("transaction must contain one or two outputs");
  const m = [], b = { p2pkh: 546n, p2sh: 540n, p2wpkh: 294n, p2wsh: 330n, p2tr: 330n };
  for (let H = 0; H < g; H += 1) {
    const [L, C] = Yi(t, n, 8, `output ${H} amount`);
    n = C;
    const D = W3(L);
    (D < 1n || D > Lo) && ue(`output ${H} amount is outside the Bitcoin money range`);
    const [F, T] = Va(t, n, `output ${H} script length`);
    n = T;
    const [I, S] = Yi(t, n, F, `output ${H} script`);
    n = S;
    const v = nv(I);
    F !== { p2pkh: 25, p2sh: 23, p2wpkh: 22, p2wsh: 34, p2tr: 34 }[v] && ue(`output ${H} script length is not canonical for ${v}`), D < b[v] && ue(`output ${H} is below the V1 ${v} dust floor`), m.push({ amountSats: D, scriptPubKey: I, kind: v });
  }
  const [x, k] = Yi(t, n, 4, "locktime");
  n = k;
  const _ = dl(x);
  _ !== 0 && ue("locktime must be exactly zero"), n !== t.length && ue("transaction has trailing bytes");
  const $ = m.reduce((H, L) => H + L.amountSats, 0n);
  return ($ < 1n || $ > Lo) && ue("output total is outside the Bitcoin money range"), { raw: t, prevoutHashLe: o, prevoutIndex: d, sequence: h, outputs: m, locktime: _ };
}
function G3(e, t) {
  const n = ee(new TextEncoder().encode(e));
  return ee(Oe(n, n, t));
}
function Z3(e, t, n) {
  const r = Oe(e.prevoutHashLe, pt(e.prevoutIndex)), i = Oe(new Uint8Array([n.length]), n), o = e.outputs.map((a) => Oe(Zc(a.amountSats), new Uint8Array([a.scriptPubKey.length]), a.scriptPubKey)), s = Oe(
    new Uint8Array([0, 0]),
    pt(2),
    pt(e.locktime),
    ee(r),
    ee(Zc(t)),
    ee(i),
    ee(pt(e.sequence)),
    ee(Oe(...o)),
    new Uint8Array([0]),
    pt(0)
  );
  return G3("TapSighash", s);
}
function Y3(e) {
  return BigInt(`0x${q(e)}`);
}
function ou(e) {
  return Du(ee(e));
}
function ky(e, t) {
  const n = Oe(new Uint8Array([e]), t), r = ee(ee(n)).slice(0, 4), i = Oe(n, r);
  let o = Y3(i), s = "";
  for (; o > 0n; ) {
    const a = Number(o % 58n);
    s = K3[a] + s, o /= 58n;
  }
  for (const a of i) {
    if (a !== 0) break;
    s = `1${s}`;
  }
  return s;
}
function X3(e, t, n) {
  let r = 0, i = 0;
  const o = [], s = (1 << n) - 1;
  for (const a of e)
    for (r = r << t | a, i += t; i >= n; )
      i -= n, o.push(r >> i & s);
  return i > 0 && o.push(r << n - i & s), o;
}
function J3(e) {
  const t = [996825010, 642813549, 513874426, 1027748829, 705979059];
  let n = 1;
  for (const r of e) {
    const i = n >>> 25;
    n = (n & 33554431) << 5 ^ r;
    for (let o = 0; o < 5; o += 1) i >>> o & 1 && (n ^= t[o]);
  }
  return n >>> 0;
}
function ll(e, t, n) {
  const r = e === "bitcoin" ? "bc" : e === "regtest" ? "bcrt" : "tb", i = [t, ...X3(n, 8, 5)], o = [...r].map((d) => d.charCodeAt(0) >> 5).concat([0], [...r].map((d) => d.charCodeAt(0) & 31)), s = t === 0 ? V3 : j3, a = J3(o.concat(i, [0, 0, 0, 0, 0, 0])) ^ s, c = Array.from({ length: 6 }, (d, u) => a >>> 5 * (5 - u) & 31);
  return `${r}1${i.concat(c).map((d) => F3[d]).join("")}`;
}
function Ws(e, t) {
  const n = nv(t), r = e === "bitcoin";
  return n === "p2pkh" ? ky(r ? 0 : 111, t.slice(3, 23)) : n === "p2sh" ? ky(r ? 5 : 196, t.slice(2, 22)) : n === "p2wpkh" || n === "p2wsh" ? ll(e, 0, t.slice(2)) : ll(e, 1, t.slice(2));
}
function Q3(e) {
  const t = ou(e), n = Oe(new Uint8Array([0, 20]), t);
  return [
    Oe(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    n,
    Oe(new Uint8Array([169, 20]), ou(n), new Uint8Array([135]))
  ];
}
function yo(e, t) {
  return e.length === t.length && e.every((n, r) => n === t[r]);
}
function qa(e) {
  const t = e / 100000000n, n = e % 100000000n;
  return n === 0n ? `${t}.00000000` : `${t}.${n.toString().padStart(8, "0")}`;
}
function iv(e, t) {
  const n = e / BigInt(t), r = e % BigInt(t);
  if (r === 0n) return `${n.toString()} sat/vB`;
  const i = (r * 10000n / BigInt(t)).toString().padStart(4, "0").replace(/0+$/, "");
  return `${n.toString()}.${i} sat/vB`;
}
function ov(e) {
  return q(ee(ee(e.raw)).slice().reverse());
}
function eT(e, t) {
  const n = t.transaction, r = Q("bitcoin.network", { network: e.network }), i = [
    Q("bitcoin.title"),
    ...t.highFeeWarning ? [Q("bitcoin.highFeeWarning"), ""] : [],
    r,
    Q("bitcoin.networkWarning"),
    Q("bitcoin.input", { txid: q(n.prevoutHashLe.slice().reverse()), vout: n.prevoutIndex }),
    Q("bitcoin.inputAmount", { sats: e.prevout.amountSats, btc: qa(BigInt(e.prevout.amountSats)) }),
    Q("bitcoin.outputs")
  ];
  return n.outputs.forEach((o, s) => {
    const a = t.sameKeyOutputIndexes.includes(s);
    i.push(Q("bitcoin.output", {
      index: s + 1,
      address: Ws(e.network, o.scriptPubKey),
      sats: o.amountSats.toString(),
      btc: qa(o.amountSats),
      role: Q(a ? "bitcoin.sameKeyReturn" : "bitcoin.recipient")
    }));
  }), i.push(
    Q("bitcoin.fee", { sats: t.feeSats.toString(), btc: qa(t.feeSats), rate: iv(t.feeSats, t.signedVsize) }),
    Q("bitcoin.vsize", { vsize: t.signedVsize }),
    Q(n.sequence === 4294967293 ? "bitcoin.rbfSignals" : "bitcoin.rbfDoesNotSignal"),
    Q("bitcoin.netLeaving", { sats: t.netLeavingSats.toString(), btc: qa(t.netLeavingSats) }),
    Q("bitcoin.unsignedTxid", { txid: ov(n) }),
    Q("bitcoin.outputKey", { key: q(t.outputKeyXOnly) })
  ), i.join(`
`);
}
function tT(e, t) {
  const n = vy(e, "signingContext");
  xy(n, ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"], "bitcoin signingContext"), n.kind !== my && ue("unsupported Bitcoin signing_context kind"), (typeof n.network != "string" || !Q0.includes(n.network)) && ue("bitcoin signing_context network is invalid");
  const r = sc(n.unsignedTransaction, "unsignedTransaction");
  r.length > ev * 2 && ue("unsignedTransaction exceeds the 137-byte V1 limit");
  const i = vy(n.prevout, "signingContext.prevout");
  xy(i, ["amountSats", "scriptPubKey"], "signingContext.prevout");
  const o = q3(i.amountSats, "prevout.amountSats", 1, Number(Lo)), s = sc(i.scriptPubKey, "prevout.scriptPubKey", 68);
  s.startsWith("5120") || ue("prevout.scriptPubKey must be a lowercase P2TR output key script"), n.digestAlgorithm !== by && ue("unsupported Bitcoin digest algorithm");
  const a = sc(n.digest, "signingContext.digest", 64);
  return a !== t && ue("Bitcoin signing_context digest must match the sign request digest exactly"), {
    kind: my,
    network: n.network,
    unsignedTransaction: r,
    prevout: { amountSats: o, scriptPubKey: s },
    digestAlgorithm: by,
    digest: a
  };
}
function sv(e, t, n) {
  const r = tT(e, t), i = rv(r.unsignedTransaction), o = Uint8Array.from(r.prevout.scriptPubKey.match(/../g), (m) => Number.parseInt(m, 16)), s = o.slice(2);
  let a;
  if (n !== void 0) {
    const m = sc(n, "signing public key", 66);
    a = Uint8Array.from(m.match(/../g), (x) => Number.parseInt(x, 16)), a[0] !== 2 && a[0] !== 3 && ue("signing public key must be compressed secp256k1");
    const b = sb(m);
    yo(s, b) || ue("prevout.scriptPubKey does not bind to the signing key's BIP86 output key");
  }
  if (a)
    for (const m of i.outputs)
      Q3(a).some((b) => yo(b, m.scriptPubKey)) && ue("transaction sends to a same-key legacy or SegWit-v0 address this workflow cannot spend");
  const c = i.outputs.flatMap((m, b) => yo(m.scriptPubKey, o) ? [b] : []);
  c.length > 1 && ue("transaction may contain at most one same-key P2TR return output");
  const d = i.outputs.reduce((m, b) => m + b.amountSats, 0n), u = BigInt(r.prevout.amountSats) - d;
  u <= 0n && ue("transaction fee must be positive");
  const l = i.raw.length * 4 + 68, f = Math.ceil(l / 4);
  u > 10000n * BigInt(f) && ue("transaction fee rate exceeds the 10,000 sat/vB V1 safety ceiling");
  const p = q(Z3(i, BigInt(r.prevout.amountSats), o));
  p !== r.digest && ue("Bitcoin signing_context digest does not match the independently computed BIP341 digest");
  const h = c.reduce((m, b) => m + i.outputs[b].amountSats, 0n), g = u > 100n * BigInt(f) || u * 100n > BigInt(r.prevout.amountSats) * 2n, y = BigInt(r.prevout.amountSats) - h;
  return {
    digest: p,
    display: eT(r, {
      transaction: i,
      outputKeyXOnly: s,
      feeSats: u,
      signedVsize: f,
      sameKeyOutputIndexes: c,
      highFeeWarning: g,
      netLeavingSats: y
    }),
    facts: {
      network: r.network,
      spendingAddress: Ws(r.network, o),
      inputTxid: q(i.prevoutHashLe.slice().reverse()),
      inputVout: i.prevoutIndex,
      inputAmountSats: BigInt(r.prevout.amountSats),
      outputs: i.outputs.map((m, b) => ({
        address: Ws(r.network, m.scriptPubKey),
        amountSats: m.amountSats,
        sameKey: c.includes(b)
      })),
      feeSats: u,
      feeRate: iv(u, f),
      signedVsize: f,
      netLeavingSats: y,
      highFeeWarning: g,
      sequence: i.sequence,
      signalsRbf: i.sequence === 4294967293,
      locktime: i.locktime,
      unsignedTxid: ov(i),
      ...n !== void 0 ? { internalKeyXOnly: n.slice(2).toLowerCase() } : {},
      outputKeyXOnly: q(s),
      unsignedTransaction: r.unsignedTransaction,
      prevoutScriptPubKey: r.prevout.scriptPubKey
    },
    transaction: i,
    outputKeyXOnly: s
  };
}
const Sy = `avault-agent-operation:v1
`;
function Xi(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("signing context is malformed");
  return e;
}
function _y(e) {
  return e.startsWith("0x") ? e.toLowerCase() : `0x${e.toLowerCase()}`;
}
function ul(e, t) {
  const n = _y(e), r = _y(t);
  if (n !== r)
    throw new Error("signing digest does not match verified context");
  return r.slice(2);
}
function ac(e) {
  return typeof e == "bigint" ? e.toString() : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : e == null ? "" : wo(e);
}
function wo(e) {
  if (typeof e == "bigint") return JSON.stringify(e.toString());
  if (e === null || typeof e != "object") return JSON.stringify(e);
  if (Array.isArray(e)) return `[${e.map(wo).join(",")}]`;
  const t = e;
  return `{${Object.keys(t).sort().filter((n) => t[n] !== void 0).map((n) => `${JSON.stringify(n)}:${wo(t[n])}`).join(",")}}`;
}
const nT = O5([
  "function approve(address spender,uint256 amount)",
  // A common extension, not an EIP-20 method: the amount is added to the current allowance.
  "function increaseAllowance(address spender,uint256 addedValue)",
  "function transfer(address to,uint256 amount)",
  "function transferFrom(address from,address to,uint256 amount)",
  "function permit(address owner,address spender,uint256 value,uint256 deadline,uint8 v,bytes32 r,bytes32 s)",
  "function setApprovalForAll(address operator,bool approved)",
  "function safeTransferFrom(address from,address to,uint256 tokenId)",
  "function safeTransferFrom(address from,address to,uint256 tokenId,bytes data)"
]), rT = {
  approve: "ERC-20/ERC-721 approve",
  increaseAllowance: "ERC-20 increaseAllowance (extension)",
  transfer: "ERC-20 transfer",
  transferFrom: "ERC-20/ERC-721 transferFrom",
  permit: "ERC-20 permit",
  setApprovalForAll: "ERC-721 setApprovalForAll",
  safeTransferFrom: "ERC-721 safeTransferFrom",
  safeTransferFromWithData: "ERC-721 safeTransferFrom"
}, iT = new Map(
  nT.map((e) => {
    const t = e.name === "safeTransferFrom" && e.inputs.length === 4 ? "safeTransferFromWithData" : e.name;
    return [$6(e), { call: t, item: e }];
  })
);
function oT(e) {
  return `${e.name}(${e.inputs.map((t) => t.type).join(",")})`;
}
function sT(e) {
  if (e == null || e === "" || e === "0x") return "0x";
  if (typeof e != "string" || !/^0x[0-9a-fA-F]*$/.test(e) || e.length % 2 !== 0)
    throw new Error("EVM transaction calldata is malformed");
  return e.toLowerCase();
}
const aT = /* @__PURE__ */ new Set([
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
]), cT = /* @__PURE__ */ new Set(["domain", "types", "primaryType", "message"]);
function fl(e, t, n) {
  const r = Object.keys(e).filter((i) => !t.has(i));
  if (r.length > 0)
    throw new Error(`${n} carries unsupported field: ${r.sort().join(", ")}`);
}
function av(e) {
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
function dT(e, t) {
  if (t.chainId === void 0 || t.chainId === null || t.chainId === "")
    throw new Error("EVM transaction chain id is required");
  if (String(t.chainId) !== String(e.chainId))
    throw new Error("EVM transaction chain id mismatch");
}
function lT(e) {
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
function uT(e) {
  if (e.length < 10) return null;
  const t = iT.get(e.slice(0, 10));
  if (!t) return null;
  let n;
  try {
    if (n = M6(t.item.inputs, `0x${e.slice(10)}`), Yf(t.item.inputs, n).toLowerCase() !== `0x${e.slice(10)}`) return null;
  } catch {
    return null;
  }
  return {
    call: t.call,
    signature: oT(t.item),
    arguments: t.item.inputs.map((r, i) => ({
      name: r.name ?? `arg${i}`,
      type: r.type,
      value: ac(n[i])
    }))
  };
}
function fT(e, t, n) {
  const r = av(e), i = sT(e.data), o = (c) => (t[c] === void 0 ? 0n : t[c]).toString(), s = e.to === void 0 || e.to === null || e.to === "" ? null : String(e.to), a = s === null ? null : uT(i);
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
function pT(e) {
  const t = [Q("evm.title", { chainId: e.chainId })];
  if (e.blindSigning && t.push(Q("sign.blindNotice")), t.push(
    Q("evm.type", { type: e.type }),
    e.to === null ? Q("evm.contractCreation") : Q("evm.to", { to: e.to }),
    Q("evm.value", { value: e.value }),
    Q("evm.nonce", { value: e.nonce }),
    Q("evm.gas", { value: e.gas })
  ), e.gasPrice !== void 0 && t.push(Q("evm.gasPrice", { value: e.gasPrice })), e.maxFeePerGas !== void 0 && t.push(Q("evm.maxFeePerGas", { value: e.maxFeePerGas })), e.maxPriorityFeePerGas !== void 0 && t.push(Q("evm.maxPriorityFeePerGas", { value: e.maxPriorityFeePerGas })), e.decoded) {
    t.push(Q("evm.call", { call: `${rT[e.decoded.call]} ${e.decoded.signature}` }));
    for (const n of e.decoded.arguments) t.push(`  ${n.name} (${n.type}): ${n.value}`);
  }
  return t.push(
    e.selector === null ? Q("evm.selectorNone") : Q("evm.selector", { selector: e.selector }),
    e.calldata === "0x" ? Q("evm.calldataNone") : Q("evm.calldata", { bytes: e.calldataBytes, calldata: e.calldata })
  ), t.join(`
`);
}
function hT(e) {
  Ft(e);
  const t = Xi(e), n = {
    "evm-transaction": ["kind", "chainId", "unsignedTransaction", "digestAlgorithm", "digest"],
    "eip-712-typed-data": ["kind", "typedData", "digestAlgorithm", "digest"],
    "avault-agent-operation": ["kind", "canonicalPreimage", "digestAlgorithm", "digest"],
    "bitcoin-taproot-keypath-v1": ["kind", "network", "unsignedTransaction", "prevout", "digestAlgorithm", "digest"]
  }, r = Object.hasOwn(n, e.kind) ? n[e.kind] : void 0;
  if (!r) throw new Error("unsupported signing context");
  if (fl(t, new Set(r), "signing context"), typeof e.digest != "string" || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(e.digest))
    throw new Error("signing context digest must be 32 bytes");
  switch (e.kind) {
    case "evm-transaction": {
      if (e.digestAlgorithm !== "keccak256") throw new Error("unsupported EVM digest algorithm");
      const i = Xi(e.unsignedTransaction);
      fl(i, aT, "EVM transaction"), dT(e, i), av(i);
      const o = lT(i), s = A3(o), a = ul(e.digest, bn(s)), c = fT(i, o, s);
      if (M3(s) !== c.type) throw new Error("EVM transaction type does not match its serialization");
      return {
        digest: a,
        challenge: Nt(a),
        display: pT(c),
        evm: c
      };
    }
    case "eip-712-typed-data": {
      if (e.digestAlgorithm !== "eip712") throw new Error("unsupported EIP-712 digest algorithm");
      const i = Xi(e.typedData);
      fl(i, cT, "EIP-712 typed data");
      const o = Xi(i.domain);
      if (o.chainId === void 0 || o.verifyingContract === void 0)
        throw new Error("EIP-712 domain must include chainId and verifyingContract");
      const s = ul(e.digest, L3(i));
      return {
        digest: s,
        challenge: Nt(s),
        display: [
          "EIP-712 typed data",
          `domain.chainId: ${ac(o.chainId)}`,
          `domain.verifyingContract: ${ac(o.verifyingContract)}`,
          `domain: ${wo(o)}`,
          `types: ${wo(Xi(i.types))}`,
          `primaryType: ${ac(i.primaryType)}`,
          `message: ${wo(Xi(i.message))}`
        ].join(`
`),
        typedData: i
      };
    }
    case "avault-agent-operation": {
      if (e.digestAlgorithm !== "avault-operation-hash-v1") throw new Error("unsupported avault digest algorithm");
      if (typeof e.canonicalPreimage != "string" || !e.canonicalPreimage.startsWith(Sy) || e.canonicalPreimage.slice(Sy.length).trim().length === 0)
        throw new Error("canonical preimage must start with avault-agent-operation:v1\\n followed by operation text; recreate the request");
      const i = ul(e.digest, J_(ee(new TextEncoder().encode(e.canonicalPreimage))));
      return {
        digest: i,
        challenge: Nt(i),
        display: ["Avault agent operation", e.canonicalPreimage].join(`
`)
      };
    }
    case "bitcoin-taproot-keypath-v1": {
      const i = sv(e, e.digest);
      return {
        digest: i.digest,
        challenge: Nt(i.digest),
        display: i.display
      };
    }
    default:
      throw new Error("unsupported signing context");
  }
}
function cc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return;
  const t = e.messageHex;
  if (typeof t == "string")
    try {
      Bg(t);
    } catch {
      throw new w("invalid_payload", "signing messageHex exceeds the 1 MiB decoded limit");
    }
}
function Pd(e) {
  if (cc(e), Ft(e), !e || typeof e != "object" || Array.isArray(e)) throw new w("invalid_payload", "Solana signing context must be an object");
  const t = e;
  if (t.kind !== "solana-transaction-v1" || Object.keys(t).some((n) => n !== "kind" && n !== "messageHex") || typeof t.messageHex != "string" || t.messageHex.length === 0 || t.messageHex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(t.messageHex))
    throw new w("invalid_payload", "Solana context requires only kind and nonempty lowercase even messageHex; no digest alias");
  return { kind: "solana-transaction-v1", messageHex: t.messageHex };
}
function yT(e, t, n) {
  if (n.kind !== "keypair" || !n.publicKey) throw new Error("protected signing requires a keypair protected record");
  const r = or(n.curve);
  if (e === Rs || t.kind === "solana-transaction-v1" || r === "ed25519") {
    if (e !== Rs || t.kind !== "solana-transaction-v1" || r !== "ed25519")
      throw new w("invalid_payload", "Ed25519 signing requires an Ed25519 record, ed25519 scheme and Solana context together");
    Pd(t);
  }
}
const oa = 1048576, wT = ["bitcoin-p2pkh-v1", "bitcoin-p2wpkh-v1"];
function wt(e, t, n, r) {
  if (typeof e != "string" || e.length === 0 || e.length > t * 2 || e.length % 2 || r !== void 0 && e.length !== r * 2) throw new w("invalid_payload", `${n} has an invalid hexadecimal size`);
  for (let i = 0; i < e.length; i++) {
    const o = e.charCodeAt(i);
    if (!(o >= 48 && o <= 57) && !(o >= 97 && o <= 102)) throw new w("invalid_payload", `${n} must be lowercase hexadecimal`);
  }
  return e;
}
const Ay = 524288, gT = 4718592, mT = 2162688;
function Le(e) {
  throw new w("invalid_payload", `Bitcoin resource limit: ${e}`);
}
function xe(e, t) {
  if (!(!e || typeof e != "object"))
    return Object.getOwnPropertyDescriptor(e, t)?.value;
}
function Yc(e, t) {
  return !!e && typeof e == "object" && Object.hasOwn(e, t);
}
function bT(e) {
  return wT.includes(xe(e, "kind")) || Yc(xe(e, "prevout"), "parentTransaction");
}
function cv(e, t) {
  if (!e || typeof e != "object") return;
  const n = xe(e, "prevout");
  Yc(n, "parentTransaction") && (wt(xe(n, "parentTransaction"), oa, "parentTransaction"), t.set(n, "parentTransaction"));
  const r = xe(e, "unsignedTransaction");
  r !== void 0 && wt(r, 137, "unsignedTransaction");
  const i = xe(e, "digest");
  i !== void 0 && wt(i, 32, "digest", 32);
  const o = xe(n, "txid");
  o !== void 0 && wt(o, 32, "parent txid", 32);
  const s = xe(n, "scriptPubKey");
  s !== void 0 && wt(s, 25, "prevout script");
}
function rp(e, t, n, r = 2) {
  let i = 0, o = 0, s = 0, a = 0, c = 0;
  const d = /* @__PURE__ */ new Set();
  function u(p, h = !1) {
    i += p, h || (o += p), (i > n || o > Ay) && Le("canonical byte budget exceeded");
  }
  function l(p, h = !1) {
    p.length > (h ? oa * 2 : Ay) && Le("string size exceeded"), u(2);
    for (let g = 0; g < p.length; g++) {
      const y = p.charCodeAt(g);
      let m;
      if (y === 34 || y === 92 || y === 8 || y === 9 || y === 10 || y === 12 || y === 13) m = 2;
      else if (y < 32) m = 6;
      else if (y < 128) m = 1;
      else if (y < 2048) m = 2;
      else if (y >= 55296 && y <= 56319) {
        const b = p.charCodeAt(++g);
        b >= 56320 && b <= 57343 || Le("unpaired Unicode surrogate"), m = 4;
      } else
        y >= 56320 && y <= 57343 && Le("unpaired Unicode surrogate"), m = 3;
      u(m, h);
    }
  }
  const f = [{ value: e, depth: 0 }];
  for (; f.length; ) {
    const p = f.pop();
    if ("exit" in p) {
      d.delete(p.exit);
      continue;
    }
    (++s > 4096 || p.depth > 16) && Le("node/depth budget exceeded");
    const h = p.value;
    if (h === null) {
      u(4);
      continue;
    }
    if (typeof h == "boolean") {
      u(h ? 4 : 5);
      continue;
    }
    if (typeof h == "number") {
      Number.isSafeInteger(h) || Le("numbers must be safe integers"), u(String(h).length);
      continue;
    }
    if (typeof h == "string") {
      p.proof && (++a > r || (c += h.length) > 4194304) && Le("proof-copy budget exceeded"), l(h, p.proof);
      continue;
    }
    (!h || typeof h != "object") && Le("only JSON values are permitted"), d.has(h) && Le("cyclic structure");
    const g = Array.isArray(h);
    !g && Object.getPrototypeOf(h) !== Object.prototype && Object.getPrototypeOf(h) !== null && Le("only plain JSON objects are permitted"), g && h.length > 2048 && Le("array size/shape exceeded"), d.add(h), f.push({ exit: h });
    const y = Reflect.ownKeys(h);
    if (g) {
      y.length !== h.length + 1 && Le("array size/shape exceeded"), u(2 + Math.max(0, h.length - 1));
      for (let m = h.length - 1; m >= 0; m--) {
        const b = Object.getOwnPropertyDescriptor(h, String(m));
        (!b || !("value" in b) || !b.enumerable) && Le("array accessors/holes are not JSON"), f.push({ value: b.value, depth: p.depth + 1 });
      }
    } else {
      y.length > 128 && Le("object field budget exceeded");
      const m = [];
      for (const b of y) {
        typeof b != "string" && Le("symbol fields are not JSON");
        const x = Object.getOwnPropertyDescriptor(h, b);
        (!("value" in x) || !x.enumerable) && Le("accessor/nonenumerable fields are not JSON"), m.push([b, x.value]);
      }
      u(2 + Math.max(0, m.length - 1));
      for (const [b, x] of m) {
        l(b), u(1), b === "parentTransaction" && t.get(h) !== b && Le("additional embedded proof copy");
        const k = t.get(h) === b;
        k && typeof x != "string" && Le("proof must be a string"), f.push({ value: x, depth: p.depth + 1, proof: k });
      }
    }
  }
}
function dv(e) {
  const t = /* @__PURE__ */ new Map();
  cv(e, t), rp(e, t, xe(e, "kind") === "bitcoin-p2wpkh-v1" ? 4096 : mT);
}
function vT(e) {
  const t = xe(xe(e, "context"), "release"), n = xe(e, "delivery"), r = xe(xe(n, "operation_context"), "release"), i = [xe(e, "signingContext"), xe(e, "signing_context"), xe(t, "signingContext"), xe(n, "signing_context"), xe(r, "signingContext")];
  if (!i.some(bT)) return;
  Yc(e, "signingContext") && Yc(e, "signing_context") && Le("multiple direct context aliases");
  const o = /* @__PURE__ */ new Map();
  for (const a of i) cv(a, o);
  const s = xe(xe(e, "material"), "envelope");
  if (s && typeof s == "object") {
    const a = Reflect.ownKeys(s);
    a.length > 128 && Le("material envelope field budget exceeded");
    for (const c of a) {
      const d = Object.getOwnPropertyDescriptor(s, c)?.value;
      typeof d == "string" && d.length > 262144 && Le("material envelope string exceeded");
    }
  }
  rp(e, o, gT);
  for (const a of i) a !== void 0 && dv(a);
}
const xT = ["review.kind.bitcoinLegacyTransfer", "review.kind.bitcoinNativeTransfer"], kT = 2621440;
function lv(e) {
  const t = xe(e, "review");
  if (!xT.includes(xe(t, "kind"))) return;
  const n = xe(t, "details"), r = /* @__PURE__ */ new Map();
  if (Array.isArray(n) && n.length <= 16)
    for (let i = 0; i < n.length; i++) {
      const o = xe(xe(n, String(i)), "fields");
      if (!(!Array.isArray(o) || o.length > 512))
        for (let s = 0; s < o.length; s++) {
          const a = xe(o, String(s));
          xe(a, "label") === "review.field.parentTransaction" && (wt(xe(a, "value"), oa, "parentTransaction"), r.set(a, "value"));
        }
    }
  rp(e, r, kT, 1);
}
function Zr(e) {
  if (!e || typeof e != "object") return !1;
  const t = e.kind;
  return t === "bitcoin-p2pkh-v1" || t === "bitcoin-p2wpkh-v1";
}
function me(e) {
  throw new w("invalid_payload", e);
}
function Ey(e, t) {
  return (!e || typeof e != "object" || Array.isArray(e)) && me(`${t} must be an object`), e;
}
function Iy(e, t, n) {
  (Object.keys(e).length !== t.length || t.some((r) => !Object.hasOwn(e, r))) && me(`${n} has unsupported or missing fields`);
}
function Ty(e, t, n, r) {
  return (typeof e != "number" || !Number.isSafeInteger(e) || e < t || e > n) && me(`${r} is outside its integer range`), e;
}
function io(e) {
  return ee(ee(e));
}
function su(e) {
  return q(io(e).reverse());
}
function ip(e) {
  wt(e, 33, "selected public key", 33), /^(02|03)/.test(e) || me("selected public key must be compressed secp256k1");
  const t = Ve(e);
  try {
    ge.Point.fromBytes(t).assertValidity();
  } catch {
    me("selected public key is not a secp256k1 point");
  }
  return t;
}
function Wa(e) {
  const t = ou(ip(e));
  return {
    p2pkh: Oe(new Uint8Array([118, 169, 20]), t, new Uint8Array([136, 172])),
    p2wpkh: Oe(new Uint8Array([0, 20]), t),
    p2tr: Oe(new Uint8Array([81, 32]), sb(e))
  };
}
function ST(e) {
  const t = wt(e, oa, "parentTransaction"), n = Ve(t);
  let r = 0;
  function i(f) {
    (!Number.isSafeInteger(f) || f < 0 || f > n.length - r) && me("funding transaction is truncated");
    const p = n.subarray(r, r + f);
    return r += f, p;
  }
  function o(f) {
    const p = i(f);
    let h = 0n;
    for (let g = 0; g < f; g++) h |= BigInt(p[g]) << BigInt(g * 8);
    return h;
  }
  function s(f, p) {
    const h = i(1)[0], g = h < 253 ? BigInt(h) : o(h === 253 ? 2 : h === 254 ? 4 : 8);
    return (h === 253 && g < 253n || h === 254 && g < 65536n || h === 255 && g < 4294967296n) && me(`funding ${p} has a nonminimal CompactSize`), (g > BigInt(Number.MAX_SAFE_INTEGER) || g > BigInt(f)) && me(`funding ${p} exceeds its bound`), Number(g);
  }
  i(4);
  const a = s(128, "input count");
  a === 0 && me("funding transaction must have 1..128 inputs, without witness serialization");
  for (let f = 0; f < a; f++)
    i(36), i(s(1e4, "input script length")), i(4);
  const c = s(128, "output count");
  c === 0 && me("funding transaction must have 1..128 outputs");
  const d = [];
  let u = 0n;
  for (let f = 0; f < c; f++) {
    const p = o(8);
    u += p, (p > Lo || u > Lo) && me("funding output amount/total exceeds the Bitcoin money range");
    const h = i(s(1e4, "output script length"));
    d.push({ amountSats: p, scriptPubKey: h });
  }
  i(4), r !== n.length && me("funding transaction has trailing bytes or witnesses");
  const l = io(n);
  return { raw: n, outputs: d, hash: l, txid: q(l.slice().reverse()) };
}
function _T(e, t) {
  dv(e);
  const n = Ey(e, "Bitcoin signingContext"), r = Ey(n.prevout, "Bitcoin prevout");
  Object.hasOwn(r, "parentTransaction") && wt(r.parentTransaction, oa, "parentTransaction"), Iy(n, ["kind", "addressType", "network", "unsignedTransaction", "prevout", "sighashType", "digestAlgorithm", "digest"], "Bitcoin signingContext");
  const i = n.kind === "bitcoin-p2pkh-v1";
  return (!i && n.kind !== "bitcoin-p2wpkh-v1" || n.addressType !== (i ? "p2pkh" : "p2wpkh") || n.digestAlgorithm !== (i ? "bitcoin-legacy-sighash-all" : "bitcoin-bip143-sighash-all") || n.sighashType !== 1) && me("Bitcoin context kind/type/algorithm/SIGHASH_ALL mismatch"), Q0.includes(n.network) || me("Bitcoin network is invalid"), wt(n.unsignedTransaction, 137, "unsignedTransaction"), wt(n.digest, 32, "digest", 32), n.digest !== t && me("Bitcoin context digest differs from request digest"), Iy(r, i ? ["parentTransaction", "txid", "vout", "amountSats", "scriptPubKey"] : ["amountSats", "scriptPubKey"], "Bitcoin prevout"), Ty(r.amountSats, 1, Number(Lo), "prevout amount"), wt(r.scriptPubKey, i ? 25 : 22, "prevout script", i ? 25 : 22), i && (wt(r.txid, 32, "parent txid", 32), Ty(r.vout, 0, 4294967295, "prevout vout")), n;
}
function AT(e) {
  return Oe(...e.outputs.map((t) => Oe(Zc(t.amountSats), new Uint8Array([t.scriptPubKey.length]), t.scriptPubKey)));
}
function ET(e, t, n, r) {
  t !== "p2pkh" && t !== "p2wpkh" && me("unsupported ECDSA Bitcoin type");
  const i = Oe(e.prevoutHashLe, pt(e.prevoutIndex)), o = Oe(new Uint8Array([r.length]), r), s = AT(e), a = t === "p2pkh" ? Oe(pt(2), new Uint8Array([1]), i, o, pt(e.sequence), new Uint8Array([e.outputs.length]), s, pt(e.locktime), pt(1)) : Oe(pt(2), io(i), io(pt(e.sequence)), i, o, Zc(n), pt(e.sequence), io(s), pt(e.locktime), pt(1));
  return q(io(a));
}
function IT(e, t) {
  return e === "p2pkh" ? { min: t + 44, max: t + 107 } : { min: Math.ceil((4 * t + 47) / 4), max: Math.ceil((4 * t + 110) / 4) };
}
function uv(e, t, n) {
  const r = 100n * e / BigInt(n), i = (100n * e + BigInt(t) - 1n) / BigInt(t), o = (s) => `${s / 100n}.${(s % 100n).toString().padStart(2, "0")}`;
  return { lo100: r, hi100: i, lower: o(r), upper: o(i) };
}
function fv(e, t, n) {
  return e <= 0n && me("transaction fee must be positive"), e > 10000n * BigInt(n) && me("transaction fee exceeds the conservative 10,000 sat/vB ceiling"), e > 100n * BigInt(n) || 100n * e > 2n * t;
}
function pv(e, t, n, r) {
  const i = _T(e, t), o = rv(i.unsignedTransaction), s = Wa(n), a = s[i.addressType];
  let c;
  if (i.kind === "bitcoin-p2pkh-v1") {
    const b = i.prevout;
    c = ST(b.parentTransaction), (!yo(o.prevoutHashLe, c.hash) || b.txid !== c.txid || b.vout !== o.prevoutIndex || b.vout >= c.outputs.length) && me("Legacy parent txid/outpoint/vout mismatch");
    const x = c.outputs[b.vout];
    (x.amountSats <= 0n || x.amountSats !== BigInt(b.amountSats) || q(x.scriptPubKey) !== b.scriptPubKey) && me("Legacy selected parent amount/script mismatch");
  }
  i.prevout.scriptPubKey !== q(a) && me("prevout script does not match the selected key/type");
  const d = ET(o, i.addressType, BigInt(i.prevout.amountSats), s.p2pkh);
  d !== i.digest && me("Bitcoin digest differs from independently computed SIGHASH_ALL");
  const u = r ?? { p2pkh: n, p2wpkh: n, p2tr: n };
  u[i.addressType] !== n && me("selected BTC purpose point differs from selected key");
  const l = r ? [Wa(u.p2pkh).p2pkh, Wa(u.p2wpkh).p2wpkh, Wa(u.p2tr).p2tr] : Object.values(s), f = o.outputs.flatMap((b, x) => l.some((k) => yo(k, b.scriptPubKey)) ? [x] : []);
  f.length > 1 && me("transaction must not have more than one same-key/account return OUTPUT");
  const p = BigInt(i.prevout.amountSats), h = p - o.outputs.reduce((b, x) => b + x.amountSats, 0n), g = IT(i.addressType, o.raw.length), y = fv(h, p, g.min), m = f.length ? o.outputs[f[0]].amountSats : 0n;
  return {
    context: i,
    transaction: o,
    digest: d,
    publicKey: n,
    facts: {
      network: i.network,
      addressType: i.addressType,
      spendingAddress: Ws(i.network, a),
      inputTxid: q(o.prevoutHashLe.slice().reverse()),
      inputVout: o.prevoutIndex,
      inputAmountSats: p,
      prevoutScriptPubKey: i.prevout.scriptPubKey,
      scriptCode: q(s.p2pkh),
      serializedScriptCode: `19${q(s.p2pkh)}`,
      outputs: o.outputs.map((b, x) => ({ index: x, address: Ws(i.network, b.scriptPubKey), kind: b.kind, amountSats: b.amountSats, scriptPubKey: q(b.scriptPubKey), returned: f.includes(x) })),
      feeSats: h,
      vsize: g,
      rate: uv(h, g.min, g.max),
      highFeeWarning: y,
      returnedSats: m,
      netLeavingSats: p - m,
      sequence: o.sequence,
      signalsRbf: o.sequence === 4294967293,
      locktime: o.locktime,
      unsignedTransaction: i.unsignedTransaction,
      unsignedTemplateHash: su(o.raw),
      ...c ? { parent: { transaction: i.kind === "bitcoin-p2pkh-v1" ? i.prevout.parentTransaction : "", txid: c.txid, byteLength: c.raw.length } } : {}
    }
  };
}
function TT(e, t, n) {
  const r = wt(e, 71, "DER signature");
  r.length < 16 && me("DER signature must be 8..71 bytes"), wt(t, 32, "digest", 32);
  const i = ip(n), o = Ve(r);
  try {
    const s = ge.Signature.fromBytes(o, "der");
    (s.r <= 0n || s.s <= 0n || s.hasHighS() || !yo(s.toBytes("der"), o) || !ge.verify(o, Ve(t), i, { prehash: !1, lowS: !0, format: "der" })) && me("invalid strict low-S DER signature for selected point/digest");
  } catch {
    me("invalid strict low-S DER signature for selected point/digest");
  }
  return o;
}
function PT(e, t, n, r, i) {
  const o = pv(e, t, n, i), s = TT(r, o.digest, n), a = o.transaction, c = ip(n), d = Oe(s, new Uint8Array([1]));
  let u, l;
  if (o.context.addressType === "p2pkh") {
    const h = Oe(new Uint8Array([d.length]), d, new Uint8Array([33]), c);
    u = Oe(a.raw.subarray(0, 41), new Uint8Array([h.length]), h, a.raw.subarray(42)), l = 4 * u.length, u.length !== a.raw.length + s.length + 36 && me("Legacy signed size closure failed");
  } else {
    const h = Oe(new Uint8Array([2, d.length]), d, new Uint8Array([33]), c);
    u = Oe(a.raw.subarray(0, 4), new Uint8Array([0, 1]), a.raw.subarray(4, a.raw.length - 4), h, a.raw.subarray(a.raw.length - 4)), l = 3 * a.raw.length + u.length, l !== 4 * a.raw.length + s.length + 39 && me("Native signed weight closure failed");
  }
  const f = Math.ceil(l / 4);
  (f < o.facts.vsize.min || f > o.facts.vsize.max) && me("signed vsize is outside its conservative range");
  const p = fv(o.facts.feeSats, o.facts.inputAmountSats, f);
  return {
    signature: q(s),
    signedTransaction: q(u),
    weight: l,
    vsize: f,
    txid: su(o.context.addressType === "p2wpkh" ? a.raw : u),
    wtxid: su(u),
    feeSats: o.facts.feeSats,
    rate: uv(o.facts.feeSats, f, f),
    highFeeWarning: p || o.facts.highFeeWarning
  };
}
const dc = Object.freeze({
  // The source now includes authenticated fresh-UV/key proof and one-sign local
  // closure for BOTH new kinds. Release/pin registry enablement remains separate.
  ordinaryInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  hdInputTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"]),
  ecdsaReturnTypes: Object.freeze(["p2pkh", "p2wpkh", "p2tr"])
});
function OT(e = dc) {
  return ["p2pkh", "p2wpkh", "p2tr"].every((t) => e.ordinaryInputTypes.includes(t));
}
const hv = "11111111111111111111111111111111", yv = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", BT = "SysvarRecentB1ockHashes11111111111111111111", CT = 2, RT = 4, $T = 3, HT = 12;
function Xn(e) {
  return { decoded: null, undecodedReason: e };
}
function wv(e, t) {
  let n = 0n;
  for (let r = 7; r >= 0; r -= 1) n = n << 8n | BigInt(e[t + r]);
  return n.toString();
}
function op(e) {
  const t = [];
  for (const n of e) {
    if (n.source !== "static") return null;
    t.push(n.address);
  }
  return t;
}
function UT(e, t) {
  const n = t.length >= 4 ? (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0 : -1;
  return n === CT && t.length === 12 ? LT(e, t) : n === RT && t.length === 4 ? NT(e) : Xn("unsupported_instruction");
}
function LT(e, t) {
  if (e.length !== 2) return Xn("unsupported_instruction");
  const n = op(e);
  if (!n) return Xn("unresolved_account");
  const [r, i] = n;
  return { decoded: { kind: "system-transfer", source: r, destination: i, lamports: wv(t, 4) }, undecodedReason: null };
}
function NT(e) {
  if (e.length !== 3) return Xn("unsupported_instruction");
  const t = op(e);
  if (!t) return Xn("unresolved_account");
  const [n, r, i] = t;
  return r !== BT ? Xn("unsupported_instruction") : { decoded: { kind: "system-advance-nonce", nonceAccount: n, recentBlockhashesSysvar: r, nonceAuthority: i }, undecodedReason: null };
}
function DT(e, t) {
  const n = t.length === 9 && t[0] === $T && e.length === 3, r = t.length === 10 && t[0] === HT && e.length === 4;
  if (!n && !r) return Xn("unsupported_instruction");
  const i = op(e);
  if (!i) return Xn("unresolved_account");
  const o = wv(t, 1);
  if (n) {
    const [u, l, f] = i;
    return { decoded: { kind: "spl-transfer", sourceTokenAccount: u, destinationTokenAccount: l, authority: f, amount: o }, undecodedReason: null };
  }
  const [s, a, c, d] = i;
  return {
    decoded: { kind: "spl-transfer-checked", sourceTokenAccount: s, mint: a, destinationTokenAccount: c, authority: d, amount: o, decimals: t[9] },
    undecodedReason: null
  };
}
function zT(e, t, n) {
  return e === hv ? UT(t, n) : e === yv ? DT(t, n) : Xn("unsupported_program");
}
const MT = 32, pl = 512, is = 256, Py = 8, gv = 3, mv = /* @__PURE__ */ new Map([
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
]), bv = /* @__PURE__ */ new Set(["1", "10", "8453", "42161", "11155111", "11155420", "84532", "421614"]);
function vv(e) {
  return mv.has(e) ? [] : ["review.note.unknownChain"];
}
function xv(e) {
  const t = mv.get(e);
  return t === void 0 ? e : `${e} · ${t}`;
}
function Xc(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function kv(e) {
  if (typeof e == "bigint") return e;
  if (typeof e != "string" && typeof e != "number" && typeof e != "boolean" && !Array.isArray(e)) return null;
  try {
    return BigInt(e);
  } catch {
    return null;
  }
}
function Kr(e, t) {
  if (/^u?int\d*$/.test(e)) {
    const n = kv(t);
    return n === null ? JSON.stringify(t) ?? String(t) : n.toString();
  }
  return typeof t == "string" ? t : JSON.stringify(t) ?? String(t);
}
class Oy extends Error {
}
function Jc(e, t, n, r, i, o) {
  if (i > MT) {
    o.omitted += 1;
    return;
  }
  const s = e[t];
  if (s !== void 0) {
    if (!Object.hasOwn(e, t) || !Array.isArray(s) || n === null || n === void 0) throw new Oy(r);
    const a = Object(n), c = new Set(s.map((d) => d.name));
    for (const d of s) Jc(e, d.type, a[d.name], r ? `${r}.${d.name}` : d.name, i + 1, o);
    if (typeof n == "object")
      for (const d of Object.keys(n)) c.has(d) || o.uncovered.push(r ? `${r}.${d}` : d);
    return;
  }
  if (t !== "bytes" && t !== "string" && t.endsWith("]")) {
    if (!Array.isArray(n)) throw new Oy(r);
    const a = t.slice(0, t.lastIndexOf("["));
    n.length === 0 && o.covered.push({ path: r, type: t, value: "[]" }), n.forEach((c, d) => Jc(e, a, c, `${r}[${d}]`, i + 1, o));
    return;
  }
  o.covered.push({ path: r, type: t, value: Kr(t, n) });
}
function KT(e, t) {
  const n = /* @__PURE__ */ new Set(), r = (i) => {
    const o = /^\w*/.exec(i)[0];
    if (!(n.has(o) || !e[o])) {
      n.add(o);
      for (const s of e[o]) r(s.type);
    }
  };
  return r(t), n;
}
const Sv = [["token", "address"], ["amount", "uint160"], ["expiration", "uint48"], ["nonce", "uint48"]], _v = [["token", "address"], ["amount", "uint256"]], FT = { primaryType: "Permit", types: { Permit: [["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"]] } }, jT = { primaryType: "PermitSingle", types: { PermitSingle: [["details", "PermitDetails"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Sv } }, VT = { primaryType: "PermitBatch", types: { PermitBatch: [["details", "PermitDetails[]"], ["spender", "address"], ["sigDeadline", "uint256"]], PermitDetails: Sv } }, qT = {
  primaryType: "PermitTransferFrom",
  types: { PermitTransferFrom: [["permitted", "TokenPermissions"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: _v }
}, WT = {
  primaryType: "PermitBatchTransferFrom",
  types: { PermitBatchTransferFrom: [["permitted", "TokenPermissions[]"], ["spender", "address"], ["nonce", "uint256"], ["deadline", "uint256"]], TokenPermissions: _v }
};
function os(e, t, n) {
  if (t !== n.primaryType) return !1;
  const r = KT(e, t), i = Object.keys(n.types);
  return r.size !== i.length || !i.every((o) => r.has(o)) ? !1 : i.every((o) => {
    const s = e[o], a = n.types[o];
    return Array.isArray(s) && s.length === a.length && s.every((c, d) => c.name === a[d][0] && c.type === a[d][1]);
  });
}
const By = (1n << 256n) - 1n, GT = (1n << 160n) - 1n;
function hl(e, t, n, r, i) {
  const o = kv(t), s = o === n;
  return {
    field: {
      label: e,
      ...i === void 0 ? {} : { index: i },
      value: o === null ? Kr("string", t) : o.toString(),
      ...s ? { shownAs: r, notes: ["review.note.exactInDetails"] } : { notes: ["review.note.rawTokenUnits"] }
    },
    isMax: s
  };
}
function ri(e) {
  return typeof e == "string" ? e : Kr("string", e);
}
function yl(e, t, n) {
  return { label: e, value: Kr("uint256", t), time: "unix-seconds", notes: [n] };
}
function Cy(e) {
  const t = e.filter((o) => o.isMax), n = e.filter((o) => !o.isMax), r = n.slice(0, Math.max(0, gv - t.length)), i = n.length - r.length;
  return {
    rows: [
      ...[...t, ...r].flatMap((o) => o.rows()),
      ...i > 0 ? [{ label: "review.field.moreTokens", value: "", notes: [{ key: "review.note.moreEntriesInDetails", count: i }] }] : []
    ],
    maxima: t.length
  };
}
function Ry(e, t, n, r) {
  return t.maxima <= gv ? [e, ...t.rows, r] : [
    e,
    { label: "review.field.maxEntries", value: String(t.maxima), notes: [{ key: "review.note.ofEntries", count: n }] },
    r,
    ...t.rows
  ];
}
function ZT(e, t, n) {
  const r = ["review.warning.tokenAuthorization"];
  if (os(e, t, FT)) {
    const s = hl("review.field.permitAmount", n.value, By, "review.value.unlimited");
    return {
      kind: "review.kind.erc2612Permit",
      warnings: s.isMax ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: [
        { label: "review.field.spender", value: ri(n.spender), elide: !0 },
        s.field,
        yl("review.field.permitDeadline", n.deadline, "review.note.permitDeadline")
      ],
      identity: [
        { label: "review.field.permitOwner", value: ri(n.owner), elide: !0 },
        { label: "review.field.permitNonce", value: Kr("uint256", n.nonce) }
      ]
    };
  }
  const i = os(e, t, jT);
  if (i || os(e, t, VT)) {
    const s = i ? [n.details] : Array.isArray(n.details) ? n.details : [], a = Cy(s.map((c, d) => {
      const u = Xc(c) ? c : {}, l = hl("review.field.permitTokenAmount", u.amount, GT, "review.value.unlimited", d + 1);
      return {
        isMax: l.isMax,
        rows: () => [
          l.field,
          { label: "review.field.permitToken", index: d + 1, value: ri(u.token), elide: !0 },
          { label: "review.field.permitExpiration", index: d + 1, value: Kr("uint48", u.expiration), notes: ["review.note.permit2Expiration"] }
        ]
      };
    }));
    return {
      kind: "review.kind.permit2Allowance",
      warnings: a.maxima > 0 ? [...r, "review.warning.unlimitedAllowance"] : r,
      summary: Ry(
        { label: "review.field.spender", value: ri(n.spender), elide: !0 },
        a,
        s.length,
        yl("review.field.signatureDeadline", n.sigDeadline, "review.note.signatureDeadline")
      ),
      identity: []
    };
  }
  const o = os(e, t, qT);
  if (o || os(e, t, WT)) {
    const s = o ? [n.permitted] : Array.isArray(n.permitted) ? n.permitted : [], a = Cy(s.map((c, d) => {
      const u = Xc(c) ? c : {}, l = hl("review.field.permitTokenAmount", u.amount, By, "review.value.maximumOneTime", d + 1);
      return {
        isMax: l.isMax,
        rows: () => [l.field, { label: "review.field.permitToken", index: d + 1, value: ri(u.token), elide: !0 }]
      };
    }));
    return {
      kind: "review.kind.permit2Transfer",
      warnings: a.maxima > 0 ? ["review.warning.oneTimeTransfer", "review.warning.maximumOneTimeTransfer"] : ["review.warning.oneTimeTransfer"],
      summary: Ry(
        // The Permit2 contract signs msg.sender as the spender; this is the value in the message.
        { label: "review.field.spender", value: ri(n.spender), elide: !0 },
        a,
        s.length,
        yl("review.field.permitDeadline", n.deadline, "review.note.signatureDeadline")
      ),
      identity: [{ label: "review.field.permitNonce", value: Kr("uint256", n.nonce) }]
    };
  }
  return null;
}
function Av(e) {
  return e.length <= pl ? { name: e } : { name: `${e.slice(0, pl / 2)} … ${e.slice(-pl / 4)}`, notes: ["review.note.pathShortened"] };
}
function wl(e) {
  const { name: t, notes: n } = Av(`${e.path} (${e.type})`);
  return { label: "review.field.typedField", name: t, value: e.value, ...n ? { notes: n } : {} };
}
function YT(e, t) {
  const n = e, r = Xc(n.domain) ? n.domain : {}, i = n.types, o = {
    EIP712Domain: G0({ domain: r }),
    ...i
  }, s = zr(t.publicKey).eth;
  if (!s) throw new Error("EIP-712 review requires a secp256k1 signing key");
  const a = { covered: [], uncovered: [], omitted: 0 };
  Jc(o, "EIP712Domain", r, "domain", 0, a);
  const c = a.covered, d = a.uncovered, u = new Set(o.EIP712Domain.map((H) => H.name)), l = (H, L) => {
    if (!Object.hasOwn(r, H)) return [];
    const C = u.has(H), D = o.EIP712Domain.find((T) => T.name === H), F = C && D ? Kr(D.type, r[H]) : ri(r[H]);
    return [{
      label: L,
      value: H === "chainId" ? xv(F) : F,
      notes: [...H === "chainId" ? vv(F) : [], ...C ? [] : ["review.note.notInTypedHash"]]
    }];
  }, f = n.primaryType !== "EIP712Domain", p = Xc(n.message) ? n.message : {}, h = { covered: [], uncovered: d, omitted: 0 };
  f ? Jc(o, n.primaryType, n.message, "", 0, h) : n.message !== void 0 && d.push("message");
  const g = h.covered, y = a.omitted + h.omitted;
  let m = null;
  try {
    m = f ? ZT(o, n.primaryType, p) : null;
  } catch {
    m = null;
  }
  const b = g.slice(0, Py).map((H) => H.type === "address" ? { ...wl(H), elide: !0 } : wl(H)), x = Math.max(0, g.length - Py) + y;
  x > 0 && b.push({ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInstructionsInDetails", count: x }] });
  const k = (H, L = 0) => {
    const C = Math.max(0, H.length - is) + L;
    return [
      ...H.slice(0, is).map(wl),
      ...C > 0 ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: C }] }] : []
    ];
  }, _ = JSON.stringify(n, null, 2), $ = [
    { title: "review.group.typedDomain", fields: k(c, a.omitted) },
    ...f ? [{ title: "review.group.typedMessage", fields: k(g, h.omitted) }] : [],
    ...d.length > 0 ? [{
      title: "review.group.notInTypedHash",
      fields: [
        ...d.slice(0, is).map((H) => {
          const L = Av(H);
          return { label: "review.field.typedField", name: L.name, value: "", notes: ["review.note.notInTypedHash", ...L.notes ?? []] };
        }),
        ...d.length > is ? [{ label: "review.field.moreFields", value: "", notes: [{ key: "review.note.moreInRawData", count: d.length - is }] }] : []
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
        { label: "review.field.typedData", value: _, notes: [{ key: "review.note.bytes", count: new TextEncoder().encode(_).length }], raw: !0 }
      ]
    }
  ];
  return {
    kind: m?.kind ?? "review.kind.eip712",
    signer: { label: "review.field.signingAddress", value: s, elide: !0 },
    // What the signature grants first, then where it applies, then who; the signer last.
    summary: [
      ...m ? m.summary : b,
      ...d.length > 0 ? [{ label: "review.field.notInTypedHash", value: "", notes: [{ key: "review.note.fieldsOutsideHash", count: d.length }] }] : [],
      ...l("chainId", "review.field.chainId"),
      ...l("name", "review.field.domainName"),
      ...l("verifyingContract", "review.field.verifyingContract").map((H) => ({ ...H, elide: !0 })),
      { label: "review.field.primaryType", value: n.primaryType, ...f ? {} : { notes: ["review.note.messageNotHashed"] } },
      ...m ? m.identity : []
    ],
    // Every hashed value is shown; nothing is blind.
    undecoded: !1,
    ...m ? { warnings: m.warnings } : {},
    details: $
  };
}
const $y = 3, Hy = 3, XT = 3;
function Ev(e) {
  return e === hv ? ["review.note.systemProgram"] : e === yv ? ["review.note.tokenProgram"] : [];
}
function sa(e) {
  return e.length / 2;
}
function Iv(e) {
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
function JT(e) {
  return e.kind === "spl-transfer-checked" ? "TransferChecked" : "Transfer";
}
function Uy(e) {
  return {
    label: "review.field.undecodedInstruction",
    value: e.programId,
    notes: [{ key: "review.note.dataBytes", count: sa(e.dataHex) }, "review.note.notDecoded"]
  };
}
function QT(e, t) {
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
function Ly(e) {
  return e === 0 ? [] : [{ label: "review.field.durableNonce", value: "", ...e > 1 ? { notes: [{ key: "review.note.nonceAdvances", count: e }] } : {} }];
}
function eP(e) {
  const t = Iv(e).map((r) => r.label === "review.field.amount" ? r : { ...r, elide: !0 }), n = ["review.field.amount", "review.field.to", "review.field.toTokenAccount", "review.field.mint", "review.field.from", "review.field.fromTokenAccount"];
  return [...t].sort((r, i) => n.indexOf(r.label) - n.indexOf(i.label));
}
const Qc = (e) => e.kind !== "system-advance-nonce";
function tP(e) {
  if (e.instructions.length === 1) {
    const [s] = e.instructions;
    return s.decoded ? Qc(s.decoded) ? eP(s.decoded) : Ly(1) : [{ ...Uy(s), elide: !0 }];
  }
  let t = 0, n = 0, r = 0;
  const i = e.instructions.flatMap((s) => {
    const a = s.decoded;
    return a && Qc(a) ? (t += 1, t <= $y ? QT(a, t) : []) : a ? (n += 1, []) : (r += 1, r <= Hy ? [{ ...Uy(s), elide: !0 }] : []);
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
    ...o("review.field.moreTransfers", "review.note.moreInDetails", t, $y),
    ...o("review.field.moreUndecoded", "review.note.moreInstructionsInDetails", r, Hy),
    ...Ly(n)
  ];
}
function nP(e) {
  return Qc(e) ? [
    { label: "review.field.instruction", value: JT(e) },
    ...Iv(e),
    ...e.kind === "system-transfer" ? [] : [{ label: "review.field.authority", value: e.authority }]
  ] : [
    { label: "review.field.instruction", value: "AdvanceNonceAccount" },
    { label: "review.field.nonceAccount", value: e.nonceAccount },
    { label: "review.field.recentBlockhashesSysvar", value: e.recentBlockhashesSysvar },
    { label: "review.field.nonceAuthority", value: e.nonceAuthority }
  ];
}
function rP(e) {
  return e.map((t) => t.index).join(", ");
}
function iP(e) {
  const t = e.decoded, n = {
    label: "review.field.data",
    value: e.dataHex,
    notes: [{ key: "review.note.bytes", count: sa(e.dataHex) }, ...t ? [] : ["review.note.notDecoded"]]
  };
  return {
    title: "review.group.instruction",
    index: e.index + 1,
    fields: [
      { label: "review.field.program", value: e.programId, notes: Ev(e.programId) },
      ...t ? nP(t) : [],
      { label: "review.field.accountIndexes", value: rP(e.accounts) },
      n
    ]
  };
}
function oP(e) {
  const t = e.instructions.length === 1 ? e.instructions[0].decoded : null;
  return {
    kind: !t || !Qc(t) ? "review.kind.solanaTransaction" : t.kind === "system-transfer" ? "review.kind.solanaSystemTransfer" : "review.kind.solanaTokenTransfer",
    signer: { label: "review.field.signingKey", value: e.expectedSigner.address, elide: !0 },
    summary: tP(e),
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
            ...Ev(n.address)
          ]
        }))
      },
      ...e.instructions.map(iP),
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
function au(e) {
  return bv.has(e.chainId) ? { label: "review.field.value", value: e.value, native: "eth" } : { label: "review.field.value", value: e.value, notes: ["review.note.wei"] };
}
function Tv(e) {
  return e.to === null ? { label: "review.field.contract", value: "", notes: ["review.note.contractCreation"] } : { label: "review.field.contract", value: e.to };
}
function Pv(e) {
  return (e.decoded?.arguments ?? []).map((t, n) => ({
    label: "review.field.argument",
    index: n + 1,
    name: `${t.name} (${t.type})`,
    value: t.value
  }));
}
function sP(e) {
  if (e.decoded) {
    const n = { label: "review.field.call", value: e.decoded.signature }, r = Pv(e).map((i) => i.name?.endsWith(" (address)") ? { ...i, elide: !0 } : i);
    return r.length <= XT ? [n, ...r] : [{ ...n, notes: [{ key: "review.note.argumentsInDetails", count: r.length }] }];
  }
  if (e.calldata === "0x") return [];
  const t = [{ key: "review.note.dataBytes", count: e.calldataBytes }, "review.note.notDecoded"];
  return e.to === null || e.selector === null ? [{ label: "review.field.initCode", value: "", notes: t }] : [{ label: "review.field.selector", value: e.selector, notes: t }];
}
const Ny = ((1n << 256n) - 1n).toString();
function aP(e) {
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
    const i = r.value === Ny;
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
    const i = r.value === Ny;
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
function cP(e) {
  const t = { label: "review.field.chainId", value: xv(e.chainId), notes: vv(e.chainId) };
  if (e.to !== null && e.calldata === "0x")
    return { kind: "review.kind.evmTransaction", summary: [bv.has(e.chainId) ? { label: "review.field.nativeTransfer", value: e.value, native: "eth", unit: "symbol", to: e.to } : { label: "review.field.nativeTransfer", value: e.value, notes: ["review.note.wei"], to: e.to }, t] };
  const n = aP(e);
  return n ? {
    kind: n.kind,
    ...n.warnings ? { warnings: n.warnings } : {},
    // The native value the transaction carries, as encoded, never assumed to be zero.
    summary: [...n.lead, { label: "review.field.tokenContract", value: e.to, elide: !0 }, au(e), t]
  } : { kind: "review.kind.evmTransaction", summary: [{ ...Tv(e), elide: !0 }, au(e), ...sP(e), t] };
}
function dP(e, t) {
  const n = zr(t.publicKey).eth;
  if (!n) throw new Error("EVM review requires a secp256k1 signing key");
  const r = (a, c) => c === void 0 ? [] : [{ label: a, value: c, notes: ["review.note.wei"] }], { kind: i, summary: o, warnings: s } = cP(e);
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
          Tv(e),
          au(e),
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
          ...Pv(e)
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
            notes: [{ key: "review.note.bytes", count: sa(e.unsignedTransactionHex) - 1 }],
            raw: !0
          },
          { label: "review.field.digest", value: `0x${t.digest}` }
        ]
      }
    ]
  };
}
function Ov(e, t) {
  return [...e.filter((n) => !t(n)), ...e.filter(t)];
}
function lP(e, t) {
  const n = (s) => s.toString(), r = { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }, i = Ov(e.outputs, (s) => s.sameKey).map((s) => s.sameKey ? { label: "review.field.returnToKey", value: n(s.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(s.amountSats), native: "btc", unit: "symbol", to: s.address }), o = e.outputs.filter((s) => !s.sameKey).map((s) => ({ label: "review.field.recipientAddress", value: s.address }));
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
            notes: [{ key: "review.note.bytes", count: sa(e.unsignedTransaction) }],
            raw: !0
          },
          { label: "review.field.prevoutScript", value: e.prevoutScriptPubKey }
        ]
      }
    ]
  };
}
const Dy = {
  p2pkh: "review.note.scriptP2pkh",
  p2sh: "review.note.scriptP2sh",
  p2wpkh: "review.note.scriptP2wpkh",
  p2wsh: "review.note.scriptP2wsh",
  p2tr: "review.note.scriptP2tr"
};
function uP(e, t) {
  const n = (f) => f.toString(), r = t.boundary.kind === "account", i = e.addressType === "p2pkh", o = `${e.rate.lower} – ${e.rate.upper} sat/vB`, s = r ? "review.field.returnToAccount" : "review.field.returnToKey", a = r ? "review.field.netLeavingAccount" : "review.field.netLeaving", c = r ? "review.note.sameAccountReturn" : "review.note.sameKeyReturn", d = Ov(e.outputs, (f) => f.returned).map((f) => f.returned ? { label: s, value: n(f.amountSats), native: "btc", unit: "symbol" } : { label: "review.field.send", value: n(f.amountSats), native: "btc", unit: "symbol", to: f.address }), u = e.outputs.filter((f) => !f.returned).map((f) => ({ label: "review.field.recipientAddress", value: f.address })), l = i ? ["review.note.legacyAmountFromParent", "review.note.legacyNoAmountField"] : ["review.note.nativeAmountSupplied", "review.note.nativeFormOnly"];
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
      ...u,
      { label: "review.field.network", value: e.network, notes: ["review.note.requesterNetwork"] }
    ],
    // Every byte, including the Legacy funding transaction, is parsed by the bounded verifier.
    undecoded: !1,
    ...e.highFeeWarning ? { warnings: ["review.warning.highFee"] } : {},
    details: [
      {
        title: "review.group.transaction",
        fields: [
          { label: "review.field.addressType", value: e.addressType, notes: [Dy[e.addressType]] },
          { label: "review.field.publicKey", value: t.publicKey.toLowerCase() },
          ...t.boundary.kind === "account" ? [
            { label: "review.field.walletAccount", value: `#${t.boundary.index}` },
            { label: "review.field.derivationPath", value: t.boundary.path }
          ] : [],
          { label: "review.field.scheme", value: t.scheme },
          { label: "review.field.network", value: e.network, notes: ["review.note.networkNotChainProof"] },
          { label: "review.field.input", value: `${e.inputTxid}:${e.inputVout}` },
          { label: "review.field.inputAmount", value: n(e.inputAmountSats), native: "btc", notes: l },
          ...e.outputs.flatMap((f) => [
            {
              label: "review.field.outputIndexed",
              index: f.index + 1,
              value: f.address,
              notes: [Dy[f.kind], f.returned ? c : "review.note.recipient"]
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
            notes: [{ key: "review.note.bytes", count: sa(e.unsignedTransaction) }],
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
const fP = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function fs(e) {
  let t = 0;
  for (; t < e.length && e[t] === 0; ) t += 1;
  let n = 0n;
  for (const i of e) n = n << 8n | BigInt(i);
  let r = "";
  for (; n > 0n; )
    r = fP[Number(n % 58n)] + r, n /= 58n;
  return "1".repeat(t) + r;
}
class Bv extends Error {
  code;
  constructor(t, n) {
    super(n), this.name = "SolanaMessageError", this.code = t;
  }
}
const Ga = 1232, zy = 64, ss = 32, pP = 32, My = 128, Ky = 256;
function Ze(e, t) {
  throw new Bv(e, t);
}
function Fy(e) {
  let t = "";
  for (const n of e) t += n.toString(16).padStart(2, "0");
  return t;
}
function hP(e) {
  return e < 128 ? 1 : e < 16384 ? 2 : 3;
}
function yP(e, t, n = "compact-u16") {
  let r = 0;
  for (let i = 0; ; i += 1) {
    t + i >= e.length && Ze("truncated", `message ends inside ${n}`);
    const o = e[t + i];
    o === 0 && i !== 0 && Ze("invalid_compact_u16", `${n} is not minimally encoded`);
    const s = (o & 128) === 0;
    if (i === 2 && !s && Ze("invalid_compact_u16", `${n} is longer than three bytes`), r |= (o & 127) << 7 * i, r > 65535 && Ze("invalid_compact_u16", `${n} exceeds 65535`), s) return { value: r, length: i + 1 };
  }
}
class wP {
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
    const { value: n, length: r } = yP(this.bytes, this.offset, t);
    return this.offset += r, n;
  }
}
function Cv(e) {
  if (typeof e == "object" && e !== null) {
    for (const t of Object.values(e)) Cv(t);
    Object.freeze(e);
  }
  return e;
}
function gP(e, t) {
  e instanceof Uint8Array || Ze("invalid_input", "message must be a byte array"), (!(t instanceof Uint8Array) || t.length !== ss) && Ze("invalid_input", "expected public key must be 32 bytes"), e.length > Ga - 1 - zy && Ze("packet_too_large", `message of ${e.length} bytes cannot fit a ${Ga}-byte transaction`);
  const n = new Uint8Array(e), r = fs(new Uint8Array(t)), i = new wP(n), o = i.u8("message prefix");
  let s = "legacy", a = o;
  if ((o & My) !== 0) {
    const C = o & ~My;
    C !== 0 && Ze("unsupported_version", `Solana message version ${C} is not supported`), s = "v0", a = i.u8("required signature count");
  }
  const c = i.u8("read-only signed account count"), d = i.u8("read-only unsigned account count"), u = i.compactU16("account key count"), l = i.take(u * ss, "account keys"), f = Array.from({ length: u }, (C, D) => fs(l.subarray(D * ss, (D + 1) * ss))), p = fs(i.take(pP, "recent blockhash")), h = [];
  for (let C = i.compactU16("instruction count"); C > 0; C -= 1) {
    const D = i.u8("instruction program id index"), F = i.take(i.compactU16("instruction account count"), "instruction account indexes"), T = i.take(i.compactU16("instruction data length"), "instruction data");
    h.push({ programIdIndex: D, accountIndexes: F, data: T });
  }
  const g = [];
  if (s === "v0")
    for (let C = i.compactU16("address table lookup count"); C > 0; C -= 1) {
      const D = i.take(ss, "address table key"), F = i.take(i.compactU16("writable lookup index count"), "writable lookup indexes"), T = i.take(i.compactU16("read-only lookup index count"), "read-only lookup indexes");
      g.push({ accountKey: D, writableIndexes: F, readonlyIndexes: T });
    }
  i.remaining !== 0 && Ze("trailing_bytes", `${i.remaining} bytes follow the message`), a + d > u && Ze("invalid_header", "header counts more signed and read-only unsigned accounts than the message carries"), c >= a && Ze("invalid_header", "header leaves no writable signer to pay the fee");
  let y = 0, m = 0;
  for (const C of g)
    C.writableIndexes.length + C.readonlyIndexes.length === 0 && Ze("invalid_address_table_lookup", "an address table lookup loads no account"), y += C.writableIndexes.length, m += C.readonlyIndexes.length;
  const b = u + y + m;
  b > Ky && Ze("invalid_address_table_lookup", `message addresses ${b} accounts; the limit is ${Ky}`);
  for (const C of h) {
    (C.programIdIndex === 0 || C.programIdIndex >= u) && Ze("invalid_program_id_index", `instruction program id index ${C.programIdIndex} is not a static non-payer key`);
    for (const D of C.accountIndexes)
      D >= b && Ze("invalid_account_index", `instruction account index ${D} is outside the message's ${b} accounts`);
  }
  const x = hP(a) + a * zy + n.length;
  x > Ga && Ze("packet_too_large", `signed transaction would be ${x} bytes; the limit is ${Ga}`);
  const k = f.indexOf(r);
  (k === -1 || k >= a) && Ze("signer_not_required", "the expected key is not a required signer of this message");
  const _ = f.map((C, D) => ({
    index: D,
    address: C,
    signer: D < a,
    writable: D < a ? D < a - c : D < u - d
  })), $ = g.map((C) => ({
    accountKey: fs(C.accountKey),
    writableIndexes: Array.from(C.writableIndexes),
    readonlyIndexes: Array.from(C.readonlyIndexes)
  })), H = (C) => {
    if (C < u) return { source: "static", ..._[C] };
    const D = C - u < y;
    let F = C - u - (D ? 0 : y);
    for (const [T, I] of $.entries()) {
      const S = D ? I.writableIndexes : I.readonlyIndexes;
      if (F < S.length)
        return { source: "lookup", index: C, lookupIndex: T, accountKey: I.accountKey, tableIndex: S[F], writable: D };
      F -= S.length;
    }
    throw new Error("account index was validated against the lookup tables");
  }, L = h.map((C, D) => {
    const F = f[C.programIdIndex], T = Array.from(C.accountIndexes, H);
    return {
      index: D,
      programIdIndex: C.programIdIndex,
      programId: F,
      accounts: T,
      dataHex: Fy(C.data),
      ...zT(F, T, C.data)
    };
  });
  return Cv({
    version: s,
    messageHex: Fy(n),
    messageLength: n.length,
    transactionLength: x,
    header: { numRequiredSignatures: a, numReadonlySignedAccounts: c, numReadonlyUnsignedAccounts: d },
    feePayer: f[0],
    expectedSigner: { index: k, address: r, isFeePayer: k === 0 },
    staticAccountKeys: _,
    recentBlockhash: p,
    instructions: L,
    addressTableLookups: $,
    hasUndecodedContent: $.length > 0 || L.some((C) => C.decoded === null)
  });
}
function Or(e, t) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new w("invalid_payload", `${t} must be an object`);
  return e;
}
function Za(e, t) {
  if (typeof e != "string" || e.length === 0) throw new w("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function gi(e, t, n) {
  if (Object.keys(e).some((r) => !t.includes(r)))
    throw new w("invalid_payload", `${n} carries unsupported fields; script trees are not supported`);
}
function sp(e) {
  if (e && typeof e == "object") {
    for (const t of Object.values(e)) sp(t);
    Object.freeze(e);
  }
  return e;
}
function ap(e, t) {
  if (cc(e), t && typeof t == "object") {
    const n = t.release;
    cc(n), n && typeof n == "object" && cc(n.signingContext);
  }
}
function Rv(e) {
  const t = Or(e, "sign request");
  vT(t), ap(t.signingContext, t.context), Ft(t);
  const n = Or(structuredClone(t), "sign request");
  gi(n, ["material", "scheme", "signingContext", "context"], "sign request");
  const r = Or(n.material, "material");
  gi(r, ["name", "envelope"], "material");
  const i = Or(r.envelope, "envelope");
  gi(i, ["ciphertext", "nonce", "wrap_meta"], "envelope");
  const o = bf(n.context);
  gi(Or(o, "context"), ["v", "purpose", "requestId", "grantId", "display", "release", "agent", "expiresAt", "signature"], "sign context");
  let s;
  try {
    s = rf(n.scheme);
  } catch {
    throw new w("invalid_payload", "unsupported signing scheme");
  }
  const a = Or(n.signingContext, "signingContext");
  return a.kind === "solana-transaction-v1" && Pd(a), sp({
    material: {
      name: Za(r.name, "material.name"),
      envelope: {
        ciphertext: Za(i.ciphertext, "envelope.ciphertext"),
        nonce: Za(i.nonce, "envelope.nonce"),
        wrap_meta: Za(i.wrap_meta, "envelope.wrap_meta")
      }
    },
    scheme: s,
    signingContext: a,
    context: o
  });
}
function at() {
  throw new w("invalid_sign_binding", "signing approval is missing or does not match its signed binding; update Avibe and recreate the request");
}
function cu(e, t, n) {
  ap(e.signingContext, e.context), vf({ context: e.context, expectedPurpose: "sign", secret: { name: e.material.name, kind: "keypair" } });
  const r = e.context.release;
  (!r || Array.isArray(r)) && at();
  const i = t.kind === "message";
  !i && (t.kind !== "digest" || !/^[0-9a-f]{64}$/.test(t.digest)) && at();
  const o = _t(e.material.envelope).recordMetadata, s = o?.kind === "hd-seed" ? Df(e, o) : void 0;
  s && s.publicKey !== n && at();
  const a = Zr(e.signingContext);
  if (gi(r, ["name", "scheme", i ? "messageHex" : "digest", "publicKey", "signingContext", ...s || a ? ["signingKey"] : [], ...s ? ["derivation"] : [], ...a ? ["sandboxCohort"] : []], "sign context.release"), a && Zr(e.signingContext)) {
    const c = s ? dc.hdInputTypes : dc.ordinaryInputTypes;
    ["p2pkh", "p2wpkh", "p2tr"].every((f) => c.includes(f) && dc.ecdsaReturnTypes.includes(f)) || at();
    const d = Or(r.signingKey, "sign context.release.signingKey");
    gi(d, ["secret_id", "public_key", "envelope_sha256"], "sign context.release.signingKey");
    const u = Or(r.sandboxCohort, "sign context.release.sandboxCohort");
    gi(u, ["buildHash", "manifestHash"], "sign context.release.sandboxCohort"), (Object.keys(d).length !== 3 || typeof d.secret_id != "string" || d.secret_id.length === 0 || !/^(02|03)[0-9a-f]{64}$/.test(n) || d.public_key !== n || r.publicKey !== n || d.envelope_sha256 !== tf(e.material.envelope) || Object.keys(u).length !== 2 || u.buildHash !== Pe.buildHash || typeof u.manifestHash != "string" || !/^sha256-[A-Za-z0-9+/]{43}=$/.test(u.manifestHash)) && at();
    const l = u.manifestHash.slice(7);
    J(Y(l)) !== l && at(), s && (s.selection.chain !== "bitcoin" || s.selection.address_type !== e.signingContext.addressType) && at();
  }
  if (i) {
    const c = Pd(e.signingContext);
    (t.messageHex !== c.messageHex || r.messageHex !== t.messageHex || e.scheme !== "ed25519" || !/^[0-9a-f]{64}$/.test(n) || r.publicKey !== n) && at();
  } else (e.scheme === "ed25519" || e.signingContext.kind === "solana-transaction-v1" || r.digest !== t.digest) && at();
  (r.name !== e.material.name || r.scheme !== e.scheme || typeof r.publicKey != "string" || r.publicKey.toLowerCase() !== n.toLowerCase() || !r.signingContext || le(r.signingContext) !== le(e.signingContext)) && at();
}
function mP(e) {
  return ap(e.signingContext, e.context), ee(new TextEncoder().encode(bd(e.context)));
}
function jy(e, t) {
  if (rf(e), e === "ed25519") throw new Error("Ed25519 exact-message signing is reviewed structurally and has no prose description");
  if (!/^(02|03)[0-9a-fA-F]{64}$/.test(t)) throw new Error("signing public key must be compressed secp256k1");
  return e === nf ? `BIP340 raw Schnorr (untweaked internal key)
internal key: ${t.slice(2).toLowerCase()}` : e === $s ? Q("bitcoin.signingIdentity", { key: t.slice(2).toLowerCase() }) : `${e === wd ? "ECDSA secp256k1 recoverable" : "ECDSA secp256k1 DER"}
public key: ${t.toLowerCase()}`;
}
function bP(e, t) {
  const n = Pd(e.signingContext);
  cu(e, { kind: "message", messageHex: n.messageHex }, t);
  let r;
  try {
    r = gP(zu(n.messageHex), Nt(t));
  } catch (i) {
    throw i instanceof Bv ? new w("invalid_payload", `Solana message cannot be signed (${i.code}): ${i.message}`) : i;
  }
  return r.messageHex !== n.messageHex && at(), { payload: { kind: "message", messageHex: r.messageHex }, review: oP(r) };
}
function vP(e, t, n) {
  const r = e.signingContext;
  if (r.kind === "solana-transaction-v1" && at(), Zr(r)) {
    if (e.scheme !== Cc) throw new w("invalid_payload", "Legacy/Native Bitcoin contexts require the DER ECDSA scheme");
    const s = pv(r, r.digest, t, n?.bitcoinReturnKeys);
    return cu(e, { kind: "digest", digest: s.digest }, t), {
      payload: { kind: "digest", digest: s.digest },
      display: jy(e.scheme, t),
      review: uP(s.facts, {
        scheme: e.scheme,
        digest: s.digest,
        publicKey: t,
        boundary: n ? { kind: "account", index: n.selection.account, path: n.path } : { kind: "key" }
      })
    };
  }
  let i = hT(r);
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    if (e.scheme !== $s)
      throw new w("invalid_payload", "Bitcoin Taproot contexts require the BIP341 key-path signing scheme");
  } else {
    if (e.scheme === $s)
      throw new w("invalid_payload", "the BIP341 key-path signing scheme requires a Bitcoin Taproot context");
    if (r.kind !== "avault-agent-operation" && e.scheme !== wd && e.scheme !== Cc)
      throw new w("invalid_payload", "EVM signing contexts require an ECDSA scheme");
  }
  let o;
  if (r.kind === "bitcoin-taproot-keypath-v1") {
    const s = sv(r, i.digest, t);
    i = { digest: s.digest, challenge: i.challenge, display: s.display }, o = s.facts;
  }
  return cu(e, { kind: "digest", digest: i.digest }, t), {
    payload: { kind: "digest", digest: i.digest },
    display: `${jy(e.scheme, t)}
scheme: ${e.scheme}
${i.display}`,
    ...i.evm ? { review: dP(i.evm, { publicKey: t, scheme: e.scheme, digest: i.digest }) } : {},
    ...o ? { review: lP(o, { scheme: e.scheme, digest: i.digest }) } : {},
    ...xP(i.typedData, { publicKey: t, scheme: e.scheme, digest: i.digest })
  };
}
function xP(e, t) {
  if (e === void 0) return {};
  try {
    const n = YT(e, t);
    return zb(JSON.parse(JSON.stringify(n))), { review: n };
  } catch {
    return {};
  }
}
function $v(e) {
  const t = _t(e.material.envelope), n = Xr(e.material.name, t.recordMetadata), r = t.recordMetadata?.kind === "hd-seed" ? Df(e, t.recordMetadata) : void 0, i = r ? {
    name: e.material.name,
    kind: "keypair",
    publicKey: r.publicKey,
    ...r.selection.chain === "solana" ? { curve: "ed25519" } : {}
  } : n;
  yT(e.scheme, e.signingContext, i);
  const o = i.publicKey, s = e.signingContext.kind === "solana-transaction-v1" ? bP(e, o) : vP(e, o, r);
  if (r && !Zr(e.signingContext)) {
    const a = `#${r.selection.account} · ${r.path}${r.selection.chain === "bitcoin" ? " · Taproot" : ""}`;
    if (s.review) {
      const c = [{ label: "review.field.walletAccount", value: a }];
      s.review = { ...s.review, summary: [...s.review.summary, ...c], details: [{ title: "review.group.hdAccount", fields: c }, ...s.review.details] };
    } else if (typeof s.display == "string") {
      const c = zr(r.publicKey).eth;
      (!c || r.selection.chain !== "evm") && at(), s.display = `${Q("review.field.walletAccount")}: ${a}
${Q("review.field.signingAddress")}: ${c}

${s.display}`;
    }
  }
  return { unpacked: t, recordContext: n, content: s, ...r ? { hd: r } : {} };
}
function kP(e) {
  const t = Rv(e), { unpacked: n, recordContext: r, content: i } = $v(t), o = mP(t);
  return sp({ request: t, verified: i, unpacked: n, recordContext: r, challenge: [...o], ...n.recordMetadata?.kind === "hd-seed" ? { hd: Df(t, n.recordMetadata) } : {} });
}
async function Hv(e, t, n, r = !0) {
  const i = Rv(e.request), o = $v(i);
  (!e.verified || le(e.verified.payload) !== le(o.content.payload)) && at();
  const s = await Ti(n, t);
  return Lc({ context: i.context, rootMetadata: s, expectedPurpose: "sign" }), Po([i.context]), r && (o.hd ? await Sd({ sealed: o.unpacked.sealed, vmk: t, context: o.recordContext, identity: o.hd }, () => {
  }) : Zr(i.signingContext) && await Uv(o, t, () => {
  })), { request: i, ...o };
}
async function Vy(e, t, n) {
  return (await Hv(e, t, n)).content;
}
async function Uv(e, t, n) {
  const { recordContext: r } = e;
  (r.kind !== "keypair" || !r.publicKey || r.curve === "ed25519") && at();
  const i = await vn(e.unpacked.sealed, t, r);
  try {
    return q(ge.getPublicKey(i, !0)) !== r.publicKey && at(), n(i);
  } finally {
    i.fill(0);
  }
}
async function qy(e, t, n, r) {
  const i = await Hv(e, t, n, !Zr(e.request.signingContext)), { request: o, content: s, unpacked: a, recordContext: c, hd: d } = i;
  if (Zr(o.signingContext)) {
    if (!r || s.payload.kind !== "digest") throw new w("invalid_sign_binding", "new Bitcoin signing requires the current scoped authorization lease");
    const u = d?.publicKey ?? c.publicKey, l = s.payload.digest, f = (p) => {
      r(), Po([o.context]);
      const h = Ls(p, l, o.scheme);
      return PT(o.signingContext, l, u, h.signature, d?.bitcoinReturnKeys), r(), h;
    };
    return d ? Sd({ sealed: a.sealed, vmk: t, context: c, identity: d }, f) : Uv(i, t, f);
  }
  return d ? eI({ request: o, sealed: a.sealed, vmk: t, context: c, identity: d, payload: s.payload }) : s.payload.kind === "message" ? CA(a.sealed, t, c, s.payload.messageHex) : BA(a.sealed, t, c, s.payload.digest, o.scheme);
}
function Lv(e, t = e.label) {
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
function SP(e) {
  const { challenge: t, ...n } = e;
  return {
    ...n,
    ...t ? { challenge: J(t) } : {}
  };
}
function du(e, t) {
  if (typeof e != "object" || e === null) throw new w("invalid_payload", `${t} must be an object`);
  return e;
}
function mi(e, t) {
  if (typeof e == "string" && e.length > 0) return e;
  if (typeof e != "object" || e === null) throw new w("invalid_payload", `${t} must be a text spec`);
  const n = e;
  if (typeof n.text == "string") return $e(n.text);
  if (typeof n.key == "string") {
    const r = n.params;
    if (r !== void 0 && (typeof r != "object" || r === null || Array.isArray(r)))
      throw new w("invalid_payload", `${t}.params must be an object`);
    return {
      key: n.key,
      ...r !== void 0 ? { params: r } : {}
    };
  }
  throw new w("invalid_payload", `${t} must be a text spec`);
}
function _P(e) {
  const t = du(e, "details");
  if (!Array.isArray(t.rows)) throw new w("invalid_payload", "details must contain rows");
  const n = [];
  for (const [r, i] of t.rows.entries()) {
    const o = du(i, `details.rows[${r}]`), s = o.variant;
    if (s !== void 0 && s !== "text" && s !== "command" && s !== "mono" && s !== "chips")
      throw new w("invalid_payload", `details.rows[${r}].variant is invalid`);
    const a = mi(o.label, `details.rows[${r}].label`);
    if (s === "chips") {
      if (!Array.isArray(o.values)) throw new w("invalid_payload", `details.rows[${r}].values must be an array`);
      const c = o.tone;
      if (c !== void 0 && c !== "default" && c !== "warning")
        throw new w("invalid_payload", `details.rows[${r}].tone is invalid`);
      const d = c === "default" || c === "warning" ? c : void 0;
      n.push({
        label: a,
        values: o.values.map((u, l) => mi(u, `details.rows[${r}].values[${l}]`)),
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
function AP(e) {
  try {
    return zb(e);
  } catch (t) {
    throw new w("invalid_payload", t instanceof Error ? t.message : "signing review is malformed");
  }
}
function EP(e) {
  const t = du(e, "authorization prompt");
  if (t.challenge !== void 0 && (typeof t.challenge != "string" || t.challenge.length === 0))
    throw new w("invalid_payload", "prompt.challenge must be a non-empty string");
  if (t.reviewSession !== void 0 && typeof t.reviewSession != "string")
    throw new w("invalid_payload", "prompt.reviewSession must be a string");
  const n = t.challenge === void 0 ? void 0 : Y(t.challenge);
  return {
    title: mi(t.title, "prompt.title"),
    subtitle: mi(t.subtitle, "prompt.subtitle"),
    ...t.body !== void 0 ? { body: mi(t.body, "prompt.body") } : {},
    ...t.details !== void 0 ? { details: _P(t.details) } : {},
    ...t.review !== void 0 ? { review: AP(t.review) } : {},
    ...t.reviewSession !== void 0 ? { reviewSession: t.reviewSession } : {},
    ...n ? { challenge: n } : {},
    label: mi(t.label, "prompt.label")
  };
}
const Wy = 320, Gy = 220, IP = 6e4, TP = 1e3;
function PP(e, t = {}) {
  if (e.uiShowPending) return { ok: !1, code: "sandbox_not_visible", detail: "ui show is still pending" };
  if (!e.documentVisible) return { ok: !1, code: "sandbox_not_visible", detail: "document is not visible" };
  if ((t.requireFocus ?? !0) && !e.documentFocused)
    return { ok: !1, code: "sandbox_not_visible", detail: "document is not focused" };
  if (e.frameWidth < Wy || e.frameHeight < Gy)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is too small" };
  if (!e.visibleByIntersectionObserver || e.intersectionRatio < 0.99)
    return { ok: !1, code: "sandbox_not_visible", detail: "sandbox frame is not fully visible" };
  const n = [];
  if (e.embedded) {
    const r = e.parent;
    r ? (r.ageMs > IP && n.push("parent frame visibility is stale"), (r.frameWidth < Wy || r.frameHeight < Gy) && n.push("parent frame is too small"), (!r.visibleByIntersectionObserver || r.intersectionRatio < 0.99) && n.push("parent frame is not fully visible"), (r.opacity < 0.99 || !r.pointerEvents) && n.push("parent frame is visually occluded")) : n.push("parent frame visibility is not attested");
  }
  return n.length > 0 ? { ok: !0, warnings: n } : { ok: !0 };
}
function Zy(e) {
  return typeof e == "object" && e !== null ? e : null;
}
function ii(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
  if (typeof e != "string" || e.trim() === "") return;
  const t = Number(e);
  return Number.isFinite(t) ? t : void 0;
}
function Ji(e) {
  const t = ii(e);
  if (t !== void 0) return t;
  if (typeof e != "string" || e.trim() === "") return;
  const n = Date.parse(e);
  return Number.isFinite(n) ? n : void 0;
}
function gl(e) {
  return typeof e == "boolean" ? e : void 0;
}
function OP(e) {
  if (typeof e == "boolean") return e;
  if (typeof e == "string")
    return e.toLowerCase() !== "none";
}
function BP(e) {
  if (!e) return;
  const t = Zy(e.value);
  if (!t) return;
  const n = Zy(t.frame) ?? t, r = ii(n.frameWidth) ?? ii(n.width), i = ii(n.frameHeight) ?? ii(n.height), o = ii(n.intersectionRatio), s = gl(n.visibleByIntersectionObserver) ?? gl(n.isVisible) ?? gl(n.visible), a = ii(n.opacity), c = OP(n.pointerEvents), d = Ji(t.sampledAt) ?? Ji(t.measuredAt) ?? Ji(t.timestamp) ?? Ji(n.sampledAt) ?? Ji(n.measuredAt) ?? Ji(n.timestamp);
  if (r === void 0 || i === void 0 || o === void 0 || s === void 0 || a === void 0 || c === void 0 || d === void 0)
    return;
  const u = Date.now();
  if (!(d > u + TP))
    return {
      frameWidth: r,
      frameHeight: i,
      intersectionRatio: o,
      visibleByIntersectionObserver: s,
      opacity: a,
      pointerEvents: c,
      ageMs: Math.max(0, u - d)
    };
}
function dt(e) {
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
    parent: BP(e.parentSurface?.())
  }), c = (h) => {
    const g = a(), y = PP(g, { requireFocus: h });
    if (!y.ok) throw new w(y.code, y.detail, !0);
    if (e.requireParentSurface && g.embedded && (y.warnings?.length ?? 0) > 0)
      throw new w("sandbox_not_visible", y.warnings[0], !0);
    for (const m of y.warnings ?? []) console.warn(`[vault-sandbox] Confirm surface advisory: ${m}`);
  }, d = () => c(!0), u = new Promise((h, g) => {
    o = h, s = g;
  }), l = () => {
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
      const g = h[0], y = g?.isVisible;
      n = g ? {
        ratio: g.intersectionRatio,
        visible: y === void 0 ? g.intersectionRatio >= 0.99 : y === !0
      } : { ratio: 0, visible: !1 }, l();
    },
    {
      threshold: [0, 0.99, 1],
      trackVisibility: !0,
      delay: 100
    }
  );
  f?.observe(t);
  const p = setTimeout(l, 250);
  return {
    ready: u,
    assertCurrent: d,
    dispose: () => {
      r || (r = !0, clearTimeout(p), f?.disconnect());
    }
  };
}
function Nv(e) {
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
async function CP(e) {
  let t = new TextEncoder().encode(e.value);
  try {
    const n = { name: e.name, kind: "static" }, r = await ki(t, e.vmk, n);
    return { envelope: Si(r, e.wrapMeta, n) };
  } finally {
    t?.fill(0), t = void 0;
  }
}
async function RP(e) {
  const t = or(e.curve), n = OA(t);
  let r = n.privateKey;
  try {
    const i = {
      name: e.name,
      kind: "keypair",
      publicKey: n.publicKey,
      ...t === "ed25519" ? { curve: t } : {}
    }, o = await ki(r, e.vmk, i);
    return {
      envelope: Si(o, e.wrapMeta, i),
      publicKey: n.publicKey,
      addresses: t === "ed25519" ? { solana: Uc(n.publicKey) } : zr(n.publicKey)
    };
  } finally {
    r?.fill(0), r = void 0;
  }
}
function cp(e) {
  return (e?.kind ?? "static") === "static";
}
function $P(e, t) {
  if (typeof e != "object" || e === null) throw new w("invalid_payload", "approveRelease item must be an object");
  const n = e;
  return {
    material: t(n.material),
    context: bf(n.context)
  };
}
function Dv(e) {
  const t = e[0]?.context.display;
  if (!t) throw new w("invalid_payload", "approveRelease requires at least one item");
  if (e[0].context.purpose !== "agent-deliver") throw new w("invalid_context", "approveRelease only accepts agent-deliver contexts");
  const n = zh(e[0].context), r = Yy(e[0].context);
  for (const s of e) {
    if (s.context.purpose !== "agent-deliver") throw new w("invalid_context", "approveRelease only accepts agent-deliver contexts");
    if (zh(s.context) !== n)
      throw new w("invalid_context", "approveRelease batch contexts must share one signed display block");
    if (Yy(s.context) !== r)
      throw new w("invalid_context", "approveRelease batch contexts must share one signed recipient");
  }
  const i = new Set(t.secrets.map((s) => `${s.name}:${s.kind}`));
  for (const s of e) {
    const { recordMetadata: a } = _t(s.material.envelope), c = a?.kind ?? "static";
    if (!i.has(`${s.material.name}:${c}`))
      throw new w("invalid_context", "signed display block does not cover every release item");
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
function Yy(e) {
  if (!e.grantId) throw new w("invalid_context", "agent delivery context is missing grantId");
  if (!e.agent) throw new w("invalid_context", "agent delivery context is missing agent key");
  return le({ agent: e.agent, grantId: e.grantId });
}
async function HP(e) {
  if (e.items.length === 0) throw new w("invalid_payload", "approveRelease requires at least one item");
  const t = Dv(e.items), n = await Ti(e.wrapMeta, e.vmk), r = e.items.map((a) => a.context);
  for (const a of e.items)
    Lc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: e.now
    });
  Po(r, e.now);
  const i = await tE(r);
  await e.confirm({
    ...t,
    challenge: i
  });
  const o = e.now ?? Date.now();
  for (const a of e.items)
    Lc({
      context: a.context,
      rootMetadata: n,
      expectedPurpose: "agent-deliver",
      now: o
    });
  e.onApprovalAccepted?.(o), Po(r, o);
  const s = [];
  for (const a of e.items) {
    const { sealed: c, recordMetadata: d } = _t(a.material.envelope);
    if (!cp(d)) throw new w("invalid_payload", "approveRelease requires static protected records");
    s.push(
      await PA(
        c,
        e.vmk,
        eE(a.context),
        Xr(a.material.name, d),
        await QA(a.context, a.material.name)
      )
    );
  }
  return e.consumeReplayIds !== !1 && await Ns(r, o), { blindBoxes: s };
}
const Xy = "vault-signing-policy-downgrade", UP = `avibe:vault:signing-policy-downgrade:v1
`, oo = 65536, LP = /^[A-Za-z0-9_-]{1,80}$/, Jy = ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"];
function de(e) {
  throw new w("policy_context_invalid", e);
}
function Rr(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && de(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && de(`${n} has missing or unknown fields`), r;
}
function lu(e, t) {
  return (typeof e != "string" || e.length === 0) && de(`${t} must be a nonempty string`), e;
}
function ml(e, t) {
  return (typeof e != "string" || !LP.test(e)) && de(`${t} is not a valid ID`), e;
}
function $r(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && de("noncanonical policy base64");
  const r = Y(e);
  return (r.length < t || r.length > n || J(r) !== e) && de("policy base64 length or padding is invalid"), r;
}
const NP = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function DP(e) {
  let t = 0n;
  for (const i of e) {
    const o = NP.indexOf(i);
    o < 0 && de("invalid Base58 address"), t = t * 58n + BigInt(o);
  }
  const n = [];
  for (; t > 0n; )
    n.push(Number(t & 255n)), t >>= 8n;
  const r = /^1*/.exec(e)[0].length;
  return Uint8Array.from([...new Array(r).fill(0), ...n.reverse()]);
}
const Qy = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function ew(e, t, n) {
  (!e.startsWith(`bc1${Qy[t]}`) || e.length !== (n === 20 ? 42 : 62)) && de("invalid mainnet witness address");
  const r = [...e.slice(4, -6)].map((c) => {
    const d = Qy.indexOf(c);
    return d < 0 && de("invalid Bech32 address character"), d;
  });
  let i = 0, o = 0;
  const s = [];
  for (const c of r)
    i = (i << 5 | c) & 65535, o += 5, o >= 8 && (o -= 8, s.push(i >>> o & 255));
  (o >= 5 || (i & (1 << o) - 1) !== 0 || s.length !== n) && de("noncanonical witness address padding");
  const a = Uint8Array.from(s);
  return Kl("bc", t, a) !== e && de("invalid witness address checksum"), a;
}
function zP(e, t) {
  if (e === null) return null;
  const n = lu(e, `addresses.${t}`);
  if (n.length > 128 && de("policy address is too long"), t === "eth")
    (!/^0x[0-9a-fA-F]{40}$/.test(n) || `0x${ob(n.slice(2))}` !== n) && de("noncanonical EIP-55 address");
  else if (t === "btc_segwit") ew(n, 0, 20);
  else if (t === "btc_taproot") ew(n, 1, 32);
  else {
    const r = DP(n);
    t === "solana" ? (r.length !== 32 || fs(r) !== n) && de("noncanonical Solana address") : (r.length !== 25 || r[0] !== 0 || rb(r.slice(0, 21)) !== n) && de("invalid mainnet P2PKH address");
  }
  return n;
}
function MP(e) {
  return UP + le(e);
}
function zv(e) {
  return ee(new TextEncoder().encode(MP(e)));
}
function Fr(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || de("invalid policy expiry"), n <= 0) throw new w("policy_context_expired", "policy context has expired", !0);
  if (n > 15e4) throw new w("policy_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Mv(e, t, n = Date.now(), r) {
  try {
    const i = JSON.stringify(e);
    (i === void 0 || i.length > oo) && de("policy context exceeds its size bound"), Ft(e);
    const o = Rr(e, ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "change", "factors"], "context");
    (o.v !== 1 || o.purpose !== Xy) && de("unsupported policy context version or purpose"), (o.origin !== t.origin || o.rpId !== t.hostname) && de("policy origin or RP does not match this sandbox");
    const s = lu(o.expiresAt, "expiresAt"), a = Date.parse(s);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s) || !Number.isFinite(a) || new Date(a).toISOString() !== s) && de("policy expiry must be an exact UTC millisecond date"), $r(o.nonce, 32, 32);
    const c = Rr(o.target, ["secretId", "name", "protection", "signerKind", "account", "accountName", "addresses", "identitySha256"], "target");
    c.protection !== "standard" && c.protection !== "protected" && de("invalid protection tier"), c.signerKind !== "local" && c.signerKind !== "hd-seed" && de("unsupported signer kind"), (typeof c.identitySha256 != "string" || !/^[0-9a-f]{64}$/.test(c.identitySha256)) && de("invalid identity digest");
    const d = Rr(c.addresses, Jy, "addresses"), u = Object.fromEntries(Jy.map((y) => [y, zP(d[y], y)]));
    if (c.signerKind === "hd-seed")
      (c.protection !== "standard" || typeof c.account != "number" || !Number.isSafeInteger(c.account) || c.account < 0 || c.account > 19) && de("invalid shared HD account"), c.accountName !== null && (typeof c.accountName != "string" || [...c.accountName].length < 1 || [...c.accountName].length > 80) && de("invalid HD account name"), (u.eth === null || u.btc_taproot === null || u.solana === null || u.btc_legacy !== null || u.btc_segwit !== null) && de("invalid shared HD address set");
    else {
      (c.account !== null || c.accountName !== null) && de("ordinary keys cannot carry an HD account");
      const y = u.eth !== null && u.btc_legacy !== null && u.btc_segwit !== null && u.btc_taproot !== null && u.solana === null, m = u.solana !== null && u.eth === null && u.btc_legacy === null && u.btc_segwit === null && u.btc_taproot === null;
      !y && !m && de("invalid ordinary key address set"), y && c.protection === "protected" && !OT(r) && de("this sandbox build does not support every protected Bitcoin address type");
    }
    const l = Rr(o.change, ["field", "from", "to", "revision"], "change");
    (l.field !== "always_ask" || l.from !== !0 || l.to !== !1 || typeof l.revision != "string" || !/^(?:legacy|[0-9a-f]{32})$/.test(l.revision)) && de("only true-to-false always_ask changes are supported"), (!Array.isArray(o.factors) || o.factors.length === 0) && de("policy factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = o.factors.map((y) => {
      const m = Rr(y, ["factorId", "credentialId"], "factor"), b = ml(m.factorId, "factorId");
      $r(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (b <= p || f.has(x)) && de("policy factors must have unique credentials and sorted unique IDs"), p = b, f.add(x), { factorId: b, credentialId: x };
    }), g = {
      v: 1,
      purpose: Xy,
      challengeId: ml(o.challengeId, "challengeId"),
      nonce: o.nonce,
      expiresAt: s,
      rpId: o.rpId,
      origin: o.origin,
      target: {
        secretId: ml(c.secretId, "secretId"),
        name: lu(c.name, "name"),
        protection: c.protection,
        signerKind: c.signerKind,
        account: c.account,
        accountName: c.accountName,
        addresses: u,
        identitySha256: c.identitySha256
      },
      change: { field: "always_ask", from: !0, to: !1, revision: l.revision },
      factors: h
    };
    return new TextEncoder().encode(le(g)).length > oo && de("policy context exceeds its UTF-8 size bound"), Fr(g, n), g;
  } catch (i) {
    if (i instanceof w) throw i;
    de("policy context is not canonical JSON");
  }
}
function KP(e, t) {
  return Mv(Rr(e, ["context"], "payload").context, t);
}
function FP(e) {
  const t = Fr(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new w("policy_context_expired", "policy context has expired", !0);
  return {
    challenge: new Uint8Array(zv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({ type: "public-key", id: new Uint8Array($r(r.credentialId, 1, 1023)).buffer }))
  };
}
function tw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function uu(e, t) {
  try {
    const n = Rr(e, ["id", "rawId", "type", "response"], "assertion"), r = $r(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== tw(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && de("assertion does not identify a frozen factor");
    const i = Rr(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = $r(i.clientDataJSON, 1, oo), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== tw(zv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && de("assertion client data does not bind this policy context");
    const a = $r(i.authenticatorData, 37, oo), c = ee(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, u) => d === c[u])) && de("assertion RP or UP/UV flags are invalid"), $r(i.signature, 1, oo), i.userHandle !== null && $r(i.userHandle, 0, oo), Fr(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof w && n.code !== "policy_context_invalid" ? n : new w("authorization_result_invalid", "invalid policy assertion");
  }
}
async function jP(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: FP(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return uu(Qs(n), e);
}
const nw = "vault-standard-reveal", VP = `avibe:vault:standard-reveal:v1
`, so = 65536, qP = 128, WP = /^[A-Za-z0-9_-]{1,80}$/, GP = /^[0-9a-f]{64}$/, ZP = /[\u0000-\u001f\u007f]/;
function Ne(e) {
  throw new w("standard_reveal_context_invalid", e);
}
function go(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Ne(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Ne(`${n} has missing or unknown fields`), r;
}
function bl(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || ZP.test(e)) && Ne(`${t} must be a valid nonempty label`), e;
}
function vl(e, t) {
  return (typeof e != "string" || !WP.test(e)) && Ne(`${t} is not a valid ID`), e;
}
function Hr(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Ne("noncanonical base64");
  const r = Y(e);
  return (r.length < t || r.length > n || J(r) !== e) && Ne("base64 length or padding is invalid"), r;
}
function YP(e) {
  return VP + le(e);
}
function Kv(e) {
  return ee(new TextEncoder().encode(YP(e)));
}
function xn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Ne("invalid reveal expiry"), n <= 0) throw new w("standard_reveal_context_expired", "reveal authorization has expired", !0);
  if (n > 15e4) throw new w("standard_reveal_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function Fv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > so) && Ne("reveal context exceeds its size bound"), Ft(e);
    const i = go(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== nw) && Ne("unsupported reveal context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Ne("reveal origin or RP does not match this sandbox");
    const o = bl(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Ne("reveal expiry must be an exact UTC millisecond date"), Hr(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !GP.test(i.recipientPublicKeySha256)) && Ne("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = go(i.target, ["secretId", "name", "fields"], "target"), c = vl(a.secretId, "target.secretId"), d = bl(a.name, "target.name", 256);
    (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > qP) && Ne("target.fields must contain 1 to 128 fields");
    let u = "";
    const l = a.fields.map((y, m) => {
      const b = bl(y, `target.fields[${m}]`, 128);
      return b <= u && Ne("target.fields must be strictly sorted and unique"), u = b, b;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Ne("reveal factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = go(y, ["factorId", "credentialId"], "factor"), b = vl(m.factorId, "factorId");
      Hr(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (b <= p || f.has(x)) && Ne("reveal factors must have unique credentials and sorted unique IDs"), p = b, f.add(x), { factorId: b, credentialId: x };
    }), g = {
      v: 1,
      purpose: nw,
      challengeId: vl(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: l },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(le(g)).length > so && Ne("reveal context exceeds its UTF-8 size bound"), xn(g, n), g;
  } catch (r) {
    if (r instanceof w) throw r;
    Ne("reveal context is not canonical JSON");
  }
}
function XP(e, t) {
  return Fv(go(e, ["context"], "payload").context, t);
}
function JP(e) {
  const t = xn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new w("standard_reveal_context_expired", "reveal authorization has expired", !0);
  return {
    challenge: new Uint8Array(Kv(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Hr(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function rw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fu(e, t) {
  try {
    const n = go(e, ["id", "rawId", "type", "response"], "assertion"), r = Hr(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== rw(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Ne("assertion does not identify a frozen factor");
    const i = go(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Hr(i.clientDataJSON, 1, so), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== rw(Kv(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Ne("assertion client data does not bind this reveal context");
    const a = Hr(i.authenticatorData, 37, so), c = ee(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, u) => d === c[u])) && Ne("assertion RP or UP/UV flags are invalid"), Hr(i.signature, 1, so), i.userHandle !== null && Hr(i.userHandle, 0, so), xn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof w && n.code !== "standard_reveal_context_invalid" ? n : new w("authorization_result_invalid", "invalid standard reveal assertion");
  }
}
async function QP(e, t) {
  if (t.aborted) throw t.reason;
  const n = await navigator.credentials.get({ publicKey: JP(e), signal: t });
  if (t.aborted) throw t.reason;
  if (!n) throw new Error("passkey-cancelled");
  return fu(Qs(n), e);
}
const iw = "vault-standard-upgrade", e8 = `avibe:vault:standard-upgrade:v1
`, ao = 65536, jv = 128, t8 = 300 * 1e3, n8 = /^[A-Za-z0-9_-]{1,80}$/, r8 = /^[0-9a-f]{64}$/, i8 = /[\u0000-\u001f\u007f]/, o8 = /^[A-Za-z_][A-Za-z0-9_]*$/, Vv = /^[a-z][a-z0-9_]{0,63}$/;
let je = null;
const No = /* @__PURE__ */ new Map();
let Yr = 0;
function Qi(e) {
  if (!e.controller.signal.aborted) return;
  const t = e.controller.signal.reason;
  throw t instanceof w ? t : new w("authorization_cancelled", "upgrade session cancelled", !0);
}
function Jn(e, t = "upgrade session cancelled") {
  e.controller.signal.aborted || e.controller.abort(new w("authorization_cancelled", t, !0));
  try {
    e.keypair.destroy();
  } finally {
    je === e && (je = null), No.get(e.id) === e && No.delete(e.id);
  }
}
function dp(e = "upgrade session cancelled") {
  for (const t of [...No.values()])
    Jn(t, e);
}
xd((e) => {
  if (e.kind === "commit" || e.kind === "root-switch") {
    let n = !1;
    je && (je.unlockingWrapMeta === null || !qr(je.unlockingWrapMeta, e.wrapMeta)) && (n = !0, Jn(je, "vault root changed"));
    for (const r of [...No.values()])
      (!r.authorized || !qr(r.authorized.wrapMeta, e.wrapMeta)) && (n = !0, Jn(r, "vault root changed"));
    n && (Yr += 1);
    return;
  }
  Yr += 1;
  const t = e.kind === "unload" ? "sandbox unloaded" : "vault locked";
  je && Jn(je, t), dp(t);
});
function Be(e) {
  throw new w("standard_upgrade_context_invalid", e);
}
function kn(e, t, n) {
  (e === null || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && Be(`${n} must be an object`);
  const r = e;
  return (Object.keys(r).length !== t.length || !t.every((i) => Object.hasOwn(r, i))) && Be(`${n} has missing or unknown fields`), r;
}
function _s(e, t, n) {
  return (typeof e != "string" || e.length === 0 || [...e].length > n || i8.test(e)) && Be(`${t} must be a valid nonempty label`), e;
}
function Ai(e, t) {
  return (typeof e != "string" || !n8.test(e)) && Be(`${t} is not a valid ID`), e;
}
function Pt(e, t, n) {
  (typeof e != "string" || e.length > 4 * Math.ceil(n / 3) || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(e)) && Be("noncanonical base64");
  const r = Y(e);
  return (r.length < t || r.length > n || J(r) !== e) && Be("base64 length or padding is invalid"), r;
}
function s8(e) {
  return e8 + le(e);
}
function lp(e) {
  return ee(new TextEncoder().encode(s8(e)));
}
function rn(e, t = Date.now()) {
  const n = Date.parse(e.expiresAt) - t;
  if (Number.isFinite(n) || Be("invalid upgrade expiry"), n <= 0) throw new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  if (n > 15e4) throw new w("standard_upgrade_context_clock_skew", "check this device's clock and retry", !0);
  return n;
}
function qv(e, t, n = Date.now()) {
  try {
    const r = JSON.stringify(e);
    (r === void 0 || r.length > ao) && Be("upgrade context exceeds its size bound"), Ft(e);
    const i = kn(
      e,
      ["v", "purpose", "challengeId", "nonce", "expiresAt", "rpId", "origin", "target", "recipientPublicKeySha256", "factors"],
      "context"
    );
    (i.v !== 1 || i.purpose !== iw) && Be("unsupported upgrade context version or purpose"), (i.origin !== t.origin || i.rpId !== t.hostname) && Be("upgrade origin or RP does not match this sandbox");
    const o = _s(i.expiresAt, "expiresAt", 32), s = Date.parse(o);
    (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(o) || !Number.isFinite(s) || new Date(s).toISOString() !== o) && Be("upgrade expiry must be an exact UTC millisecond date"), Pt(i.nonce, 32, 32), (typeof i.recipientPublicKeySha256 != "string" || !r8.test(i.recipientPublicKeySha256)) && Be("recipientPublicKeySha256 must be 64 lowercase hex characters");
    const a = kn(i.target, ["secretId", "name", "fields"], "target"), c = Ai(a.secretId, "target.secretId"), d = _s(a.name, "target.name", 256);
    o8.test(d) || Be("target.name must be a valid vault secret name"), (!Array.isArray(a.fields) || a.fields.length === 0 || a.fields.length > jv) && Be("target.fields must contain 1 to 128 fields");
    let u = "";
    const l = a.fields.map((y, m) => {
      const b = _s(y, `target.fields[${m}]`, 64);
      return Vv.test(b) || Be(`target.fields[${m}] is not a valid field name`), b <= u && Be("target.fields must be strictly sorted and unique"), u = b, b;
    });
    (!Array.isArray(i.factors) || i.factors.length === 0) && Be("upgrade factors must be nonempty");
    const f = /* @__PURE__ */ new Set();
    let p = "";
    const h = i.factors.map((y) => {
      const m = kn(y, ["factorId", "credentialId"], "factor"), b = Ai(m.factorId, "factorId");
      Pt(m.credentialId, 1, 1023);
      const x = m.credentialId;
      return (b <= p || f.has(x)) && Be("upgrade factors must have unique credentials and sorted unique IDs"), p = b, f.add(x), { factorId: b, credentialId: x };
    }), g = {
      v: 1,
      purpose: iw,
      challengeId: Ai(i.challengeId, "challengeId"),
      nonce: i.nonce,
      expiresAt: o,
      rpId: i.rpId,
      origin: i.origin,
      target: { secretId: c, name: d, fields: l },
      recipientPublicKeySha256: i.recipientPublicKeySha256,
      factors: h
    };
    return new TextEncoder().encode(le(g)).length > ao && Be("upgrade context exceeds its UTF-8 size bound"), rn(g, n), g;
  } catch (r) {
    if (r instanceof w) throw r;
    Be("upgrade context is not canonical JSON");
  }
}
function a8(e, t, n = Date.now()) {
  const r = kn(e, ["upgradeSessionId", "context", "wrapMeta"], "payload"), i = Ai(r.upgradeSessionId, "upgradeSessionId");
  if (typeof r.wrapMeta != "string" || r.wrapMeta.length === 0)
    throw new w("invalid_payload", "wrapMeta must be a non-empty string");
  const o = qv(r.context, t, n);
  return { upgradeSessionId: i, context: o, wrapMeta: r.wrapMeta };
}
function c8(e) {
  const t = kn(e, ["upgradeSessionId", "requestId", "wrapMeta", "items"], "payload"), n = Ai(t.upgradeSessionId, "upgradeSessionId"), r = Ai(t.requestId, "requestId");
  if (typeof t.wrapMeta != "string" || t.wrapMeta.length === 0)
    throw new w("invalid_payload", "wrapMeta must be a non-empty string");
  if (!Array.isArray(t.items) || t.items.length === 0 || t.items.length > jv)
    throw new w("invalid_payload", "items must contain 1 to 128 blind-box entries");
  const i = t.items.map((o, s) => {
    const a = kn(o, ["field", "name", "blindBox"], `items[${s}]`), c = _s(a.field, `items[${s}].field`, 64);
    Vv.test(c) || Be(`items[${s}].field is invalid`);
    const d = _s(a.name, `items[${s}].name`, 320), u = kn(a.blindBox, ["scheme", "enc", "ct"], `items[${s}].blindBox`);
    if (u.scheme !== Io)
      throw new w("invalid_payload", `items[${s}].blindBox has unsupported scheme`);
    return Pt(u.enc, 32, 32), Pt(u.ct, 16, 1024 * 1024), {
      field: c,
      name: d,
      blindBox: {
        scheme: Io,
        enc: u.enc,
        ct: u.ct
      }
    };
  });
  return { upgradeSessionId: n, requestId: r, wrapMeta: t.wrapMeta, items: i };
}
function d8(e) {
  if (e == null) return {};
  if (typeof e != "object" || Array.isArray(e))
    throw new w("invalid_payload", "cancel payload must be an object");
  const t = e, n = Object.keys(t);
  if (n.length === 0) return {};
  if (n.length !== 1 || !Object.hasOwn(t, "upgradeSessionId"))
    throw new w("invalid_payload", "cancel payload has unknown fields");
  return { upgradeSessionId: Ai(t.upgradeSessionId, "upgradeSessionId") };
}
function ow(e) {
  const t = kn(e, ["credentialId", "prfSalt"], "prfUnlock");
  return Pt(t.credentialId, 1, 1023), Pt(t.prfSalt, 16, 128), {
    credentialId: t.credentialId,
    prfSalt: t.prfSalt
  };
}
function pu(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function l8(e) {
  const t = rn(e), n = Math.min(12e4, Math.floor(t));
  if (n <= 0) throw new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  return {
    challenge: new Uint8Array(lp(e)).buffer,
    rpId: e.rpId,
    userVerification: "required",
    timeout: n,
    allowCredentials: e.factors.map((r) => ({
      type: "public-key",
      id: new Uint8Array(Pt(r.credentialId, 1, 1023)).buffer
    }))
  };
}
function As(e, t) {
  try {
    const n = kn(e, ["id", "rawId", "type", "response"], "assertion"), r = Pt(n.rawId, 1, 1023);
    (n.type !== "public-key" || n.id !== pu(r) || !t.factors.some((d) => d.credentialId === n.rawId)) && Be("assertion does not identify a frozen factor");
    const i = kn(n.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"], "assertion.response"), o = Pt(i.clientDataJSON, 1, ao), s = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(o));
    (s.type !== "webauthn.get" || s.challenge !== pu(lp(t)) || s.origin !== t.origin || s.crossOrigin !== void 0 && s.crossOrigin !== !1) && Be("assertion client data does not bind this upgrade context");
    const a = Pt(i.authenticatorData, 37, ao), c = ee(new TextEncoder().encode(t.rpId));
    return ((a[32] & 5) !== 5 || !a.slice(0, 32).every((d, u) => d === c[u])) && Be("assertion RP or UP/UV flags are invalid"), Pt(i.signature, 1, ao), i.userHandle !== null && Pt(i.userHandle, 0, ao), rn(t), { id: n.id, rawId: n.rawId, type: "public-key", response: { ...i } };
  } catch (n) {
    throw n instanceof w && n.code !== "standard_upgrade_context_invalid" ? n : new w("authorization_result_invalid", "invalid standard upgrade assertion");
  }
}
async function u8(e, t, n) {
  if (t.aborted) throw t.reason;
  if (!n) {
    const a = await navigator.credentials.get({
      publicKey: l8(e),
      signal: t
    });
    if (t.aborted) throw t.reason;
    if (!a) throw new Error("passkey-cancelled");
    return { kind: "assertion", assertion: As(Qs(a), e) };
  }
  if (!e.factors.some((a) => a.credentialId === n.credentialId))
    throw new w("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
  const r = rn(e), i = Math.min(12e4, Math.floor(r));
  if (i <= 0) throw new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0);
  const o = Pt(n.prfSalt, 16, 128), s = await Nc(
    [{ credentialId: n.credentialId, prfSalt: o }],
    e.rpId,
    lp(e),
    t,
    i
  );
  try {
    if (t.aborted) throw t.reason;
    return {
      kind: "standard-upgrade-unlock",
      assertion: As(s.assertion, e),
      prfOutput: J(s.prfOutput),
      prfSalt: J(s.prfSalt)
    };
  } finally {
    s.prfOutput.fill(0), o.fill(0);
  }
}
function f8(e, t) {
  if (e.length !== t.length) return !1;
  let n = 0;
  for (let r = 0; r < e.length; r += 1) n |= e[r] ^ t[r];
  return n === 0;
}
async function p8(e) {
  const t = { name: e.name, kind: "static" }, n = await ki(e.plaintext, e.vmk, t), r = Si(n, e.wrapMeta, t), i = e.transformEnvelopeForTest ? e.transformEnvelopeForTest(r) : r;
  let o;
  try {
    const s = _t(i);
    if (o = await vn(
      s.sealed,
      e.vmk,
      Xr(e.name, s.recordMetadata)
    ), !f8(o, e.plaintext))
      throw new w("upgrade_self_verify_failed", "sealed envelope failed byte-for-byte self-verification");
    return i;
  } catch (s) {
    throw s instanceof w && s.code === "upgrade_self_verify_failed" ? s : new w("upgrade_self_verify_failed", "sealed envelope could not be reopened for self-verification");
  } finally {
    o?.fill(0);
  }
}
function h8() {
  const e = crypto.getRandomValues(new Uint8Array(18));
  return `upg_${pu(e)}`;
}
function ed(e = "upgrade session cancelled") {
  je && Jn(je, e);
}
function aa() {
  Yr += 1, ed("vault locked"), dp("vault locked");
}
async function y8(e = Date.now()) {
  const t = ++Yr;
  ed("upgrade session superseded");
  const n = await Jm();
  if (Yr !== t)
    throw n.destroy(), new w("upgrade_session_invalid", "sandbox upgrade session was invalidated during initialization", !0);
  ed("upgrade session superseded");
  const r = h8();
  return je = {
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
function ca(e, t = Date.now()) {
  if (!je || je.id !== e)
    throw new w("upgrade_session_invalid", "no active sandbox upgrade session matches this id");
  if (t - je.createdAt > t8)
    throw Yr += 1, Jn(je, "upgrade session expired"), new w("upgrade_session_expired", "sandbox upgrade session expired", !0);
  return je;
}
function w8(e, t = Date.now()) {
  return ca(e, t).controller.signal;
}
async function g8(e, t, n, r = Date.now()) {
  const i = ca(e, r);
  i.unlockingWrapMeta = t;
  try {
    return await n();
  } finally {
    i.unlockingWrapMeta = null;
  }
}
function Ya(e, t, n = Date.now()) {
  const r = ca(e, n);
  if (r.authorized !== null)
    throw new w("upgrade_session_used", "this sandbox upgrade session was already authorized");
  if (t.recipientPublicKeySha256 !== r.keypair.publicKeySha256)
    throw new w(
      "upgrade_recipient_key_mismatch",
      "upgrade context recipientPublicKeySha256 does not match this sandbox session key"
    );
}
function m8(e, t, n, r = Date.now()) {
  const i = ca(e, r);
  if (t.recipientPublicKeySha256 !== i.keypair.publicKeySha256)
    throw new w(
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
async function b8(e) {
  const t = ca(e.upgradeSessionId, e.now);
  je = null, No.set(t.id, t);
  try {
    Qi(t);
    const n = t.authorized;
    if (!n)
      throw new w("upgrade_session_unauthorized", "sandbox upgrade session has not been authorized");
    if (!qr(e.wrapMeta, n.wrapMeta))
      throw new w("upgrade_root_mismatch", "vault root does not match the authorized upgrade session");
    if (e.requestId !== n.requestId)
      throw new w("upgrade_request_mismatch", "requestId does not match the authorized upgrade challenge");
    if (e.items.length !== n.fields.length)
      throw new w("upgrade_fields_mismatch", "blind-box item count does not match authorized fields");
    const r = new Set(n.fields), i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    let s = !1;
    for (const c of e.items) {
      if (!r.has(c.field) || i.has(c.field))
        throw new w("upgrade_fields_mismatch", "blind-box fields do not match the authorized field set");
      i.add(c.field);
      const d = c.name === n.secretName, u = c.name === `${n.secretName}.${c.field}`;
      if (!d && !u)
        throw new w("upgrade_record_name_mismatch", "blind-box record name does not match the authorized secret");
      if (d) {
        if (s)
          throw new w("upgrade_record_name_mismatch", "multiple items claimed the default secret record name");
        s = !0;
      }
      if (o.has(c.name))
        throw new w("upgrade_record_name_mismatch", "duplicate blind-box record name");
      o.add(c.name);
    }
    const a = [];
    for (const c of e.items) {
      Qi(t);
      let d;
      try {
        try {
          d = await t.keypair.openRaw(c.blindBox, e.requestId, c.name);
        } catch (l) {
          throw Qi(t), l;
        }
        Qi(t);
        const u = await p8({
          name: c.name,
          plaintext: d,
          vmk: e.vmk,
          wrapMeta: e.wrapMeta,
          ...e.transformEnvelopeForTest ? { transformEnvelopeForTest: (l) => e.transformEnvelopeForTest(l, c) } : {}
        });
        Qi(t), a.push({ field: c.field, name: c.name, envelope: u });
      } finally {
        d?.fill(0);
      }
    }
    return Qi(t), { envelopes: a };
  } finally {
    Jn(t, "upgrade session completed");
  }
}
function Wv(e) {
  if (e === void 0) {
    Yr += 1, ed("upgrade session cancelled"), dp("upgrade session cancelled");
    return;
  }
  const t = je && je.id === e ? je : null, n = No.get(e) ?? null;
  !t && !n || (Yr += 1, t && Jn(t, "upgrade session cancelled"), n && n !== t && Jn(n, "upgrade session cancelled"));
}
const td = "vault-passkey-rotate-authorize", v8 = `avibe:vault:passkey-rotate:v1
`, x8 = "vault-passkey-rotate-verify", k8 = `avibe:vault:passkey-rotate-verify:v1
`, S8 = `avibe:vault:passkey-rotate-context:v1
`, _8 = "avibe:vault:passkey-rotate-proof:v1", A8 = "avibe:vault:passkey-rotate-proof-key:v1", Gv = 300 * 1e3, Zv = 30 * 1e3, rr = new TextEncoder(), en = 65536, sw = /^[0-9a-f]{64}$/, mo = /^[A-Za-z0-9_-]{16,128}$/, aw = /^[A-Za-z0-9_-]{1,128}$/, hu = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/;
function ae(e) {
  throw new w("invalid_payload", e);
}
function Ui(e) {
  try {
    return e();
  } catch (t) {
    if (t instanceof w) throw t;
    ae("invalid passkey rotation payload");
  }
}
function ve(e, t, n) {
  return (typeof e != "string" || !e.length || e.length > t || hu.test(e) || n && !n.test(e)) && ae("invalid passkey rotation field"), e;
}
function Do(e) {
  return (!e || typeof e != "object" || Array.isArray(e) || Object.getPrototypeOf(e) !== Object.prototype && Object.getPrototypeOf(e) !== null) && ae("expected a plain object"), e;
}
function St(e, t, n = []) {
  const r = Do(e);
  return (t.some((i) => !Object.hasOwn(r, i)) || Object.keys(r).some((i) => !t.includes(i) && !n.includes(i))) && ae("missing or unexpected rotation fields"), r;
}
function da(e, t = en) {
  let n = t;
  function r(o, s) {
    if ((s > 16 || --n < 0) && ae("rotation JSON exceeds bounds"), typeof o == "string")
      n -= o.length, (n < 0 || hu.test(o)) && ae("invalid rotation string");
    else if (o && typeof o == "object") {
      Array.isArray(o) ? (o.length > n || Object.keys(o).length !== o.length) && ae("invalid rotation array") : Do(o);
      for (const [a, c] of Object.entries(o))
        n -= a.length, (hu.test(a) || ["__proto__", "prototype", "constructor"].includes(a)) && ae("unsafe rotation field"), r(c, s + 1);
    }
  }
  r(e, 0), Ft(e);
  const i = JSON.stringify(e);
  return rr.encode(i).length > t && ae("rotation JSON exceeds byte limit"), JSON.parse(i);
}
function Go(e) {
  (e.length > en || rr.encode(e).length > en) && ae("rotation JSON exceeds byte limit");
  const t = Do(da(JSON.parse(e))), n = (r) => r.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length;
  return n(e) !== n(JSON.stringify(t)) && ae("duplicate rotation field"), t;
}
function Xe(e, t, n = t) {
  const r = ve(e, Math.ceil(n / 3) * 4), i = Y(r);
  return (i.length < t || i.length > n || J(i) !== r) && ae("invalid base64 field"), i;
}
function cw(e) {
  return J(e).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function up(e) {
  const t = ve(e, 88, /^[a-zA-Z0-9+/_-]+={0,2}$/);
  /[+/]/.test(t) && /[-_]/.test(t) && ae("mixed user handle alphabets");
  const n = Y(t), r = t.replace(/-/g, "+").replace(/_/g, "/"), i = J(n);
  return (!n.length || n.length > 64 || r !== i && r !== i.replace(/=+$/, "")) && ae("invalid user handle"), n;
}
function E8(e) {
  const t = St(da(e), ["daemon"]), { verificationKeys: n } = St(t.daemon, ["verificationKeys"]);
  (!Array.isArray(n) || !n.length || n.length > 32) && ae("invalid daemon keys");
  const r = /* @__PURE__ */ new Set();
  for (const i of n) {
    const o = St(i, ["alg", "keyId", "publicKey"]), s = ve(o.keyId, 256);
    (o.alg !== "ed25519" || r.has(s)) && ae("invalid daemon key"), r.add(s);
    const a = ve(o.publicKey, 66), c = /^(?:0x)?[a-fA-F0-9]{64}$/.test(a) ? Ve(a.replace(/^0x/, "")) : Xe(a, 32), d = gt.Point.fromBytes(c);
    (d.isSmallOrder() || !d.isTorsionFree()) && ae("invalid daemon key point");
  }
  return t;
}
const I8 = /* @__PURE__ */ new Set(["scheme", "record_meta", "dek_nonce", "wrapped_dek"]);
function Yv(e, t) {
  const n = /* @__PURE__ */ new Set([
    "v",
    "copies",
    "rp_id",
    "vault_user_handle",
    "root_meta",
    ...t ? [] : ["scheme", "passkey_compat"]
  ]);
  for (const i of ["v", "copies"])
    Object.hasOwn(e, i) || ae("missing rotation root field");
  for (const i of Object.keys(e))
    if (!n.has(i))
      throw (i === "passkey_compat" || I8.has(i)) && ae(`unexpected rotation root field: ${i}`), new w("unsupported_root_extension", `unsupported root extension key: ${i}`);
  e.scheme !== void 0 && e.scheme !== Cs && ae("unexpected wrap scheme"), e.copies.length !== 1 && ae("rotation requires exactly one VMK copy");
  const r = St(e.copies[0], ["kind", "kdf", "credential_id", "nonce", "wrapped", "prf_salt"]);
  if ((r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256") && ae("unexpected VMK copy"), Xe(r.credential_id, 1, 1023), Xe(r.nonce, 12), Xe(r.wrapped, 48), Xe(r.prf_salt, 32), !t && e.passkey_compat !== void 0 && cA(e.passkey_compat, e.copies[0]), e.rp_id !== void 0 && ve(e.rp_id, 253), e.vault_user_handle !== void 0 && (t ? up(e.vault_user_handle) : ve(e.vault_user_handle, 256)), e.root_meta !== void 0) {
    const i = St(e.root_meta, ["v", "nonce", "ciphertext"]);
    i.v !== 1 && ae("invalid root metadata box"), Xe(i.nonce, 12), Xe(i.ciphertext, 16, en);
  }
  return e;
}
function Xv(e) {
  return Yv(We(Go(e)), !1);
}
function Jv(e) {
  return Yv(We(Go(e)), !0);
}
function yu(e) {
  return Ui(() => {
    const t = We(Go(e));
    for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
    return q(ee(rr.encode(le(t))));
  });
}
function fp(e) {
  const { daemonSignature: t, ...n } = e;
  return le(n);
}
function Qv(e) {
  return ee(rr.encode(v8 + fp(e)));
}
function ex(e) {
  return ee(rr.encode(k8 + fp(e)));
}
async function tx(e, { rotationId: t, serverNonce: n, newWrapMeta: r }) {
  e.length !== 32 && ae("invalid VMK length");
  const i = Ui(() => (Go(r), Jv(lf(r)))), o = le({ domain: _8, rotationId: t, serverNonce: n, newWrapMeta: i }), s = await crypto.subtle.importKey("raw", e, "HKDF", !1, ["deriveKey"]), a = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: rr.encode(A8) },
    s,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    !1,
    ["sign"]
  );
  return q(new Uint8Array(await crypto.subtle.sign("HMAC", a, rr.encode(o))));
}
function pp(e, t = Date.now()) {
  if (!Number.isFinite(t) || !Number.isFinite(e) || e <= t)
    throw new w("context_expired", "passkey rotation expired", !0);
}
function Dt(e, t = Date.now(), n = Gv) {
  const r = Date.parse(e);
  return pp(r, t), Math.min(n, r - t);
}
function nx(e, t, n, r) {
  const i = St(da(e), [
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
  ], ["daemonSignature"]);
  (i.v !== 1 || i.purpose !== n || ve(i.rpId, 253) !== t.hostname || ve(i.origin, 512) !== t.origin) && ae("rotation purpose, version, origin or RP mismatch"), ve(i.vaultHost, 256), ve(i.rotationId, 128, mo), ve(i.challengeId, 128, aw), mo.test(ve(i.nonce, 128)) || Xe(i.nonce, 32);
  const o = Date.parse(ve(i.expiresAt, 32));
  if ((!Number.isFinite(o) || new Date(o).toISOString() !== i.expiresAt) && ae("invalid rotation expiry"), pp(o, r), (typeof i.protectedCount != "number" || !Number.isSafeInteger(i.protectedCount) || i.protectedCount < 1) && ae("rotation requires a protected record"), ve(i.oldRootSha256, 64, sw), i.daemonSignature !== void 0) {
    const a = St(i.daemonSignature, ["alg", "keyId", "value"]);
    a.alg !== "ed25519" && ae("invalid daemon signature algorithm"), ve(a.keyId, 256), ve(a.value, 130);
  }
  function s(a) {
    const c = St(a, ["factorId", "credentialId"]);
    return ve(c.factorId, 128, aw), Xe(c.credentialId, 1, 1023), c.credentialId;
  }
  return n === td ? ((!Array.isArray(i.factors) || !i.factors.length || i.factors.length > 32) && ae("invalid factor set"), (new Set(i.factors.map(s)).size !== i.factors.length || new Set(i.factors.map((a) => a.factorId)).size !== i.factors.length) && ae("duplicate rotation factor")) : (s(i.factor), ve(i.serverNonce, 128, mo), ve(i.newRootSha256, 64, sw) === i.oldRootSha256 && ae("rotation requires a different root")), i;
}
function hp(e, t, n = Date.now()) {
  return Ui(() => {
    const r = St(e, ["context", "wrapMeta"]), i = nx(r.context, t, td, n), o = ve(r.wrapMeta, en), s = Xv(o);
    return (s.rp_id !== void 0 && s.rp_id !== t.hostname || yu(o) !== i.oldRootSha256 || !i.factors.some((a) => a.credentialId === s.copies[0].credential_id)) && ae("old rotation root mismatch"), { context: i, wrapMeta: o };
  });
}
function rx(e) {
  return Ui(() => {
    const t = St(da(e), ["rotationId", "serverNonce", "vaultUserHandle", "authzRegistrationOptions"]);
    return ve(t.rotationId, 128, mo), ve(t.serverNonce, 128, mo), up(t.vaultUserHandle), Do(t.authzRegistrationOptions), t;
  });
}
function yp(e, t, n = Date.now()) {
  return Ui(() => {
    const r = St(e, ["context", "stagedNewWrapMeta", "sampleRecord"]), i = nx(r.context, t, x8, n), o = ve(r.stagedNewWrapMeta, en), s = Jv(o);
    (s.rp_id !== t.hostname || yu(o) !== i.newRootSha256 || s.copies[0].credential_id !== i.factor.credentialId) && ae("staged rotation root mismatch");
    const a = St(r.sampleRecord, ["name", "ciphertext", "nonce", "wrap_meta"]), c = {
      name: ve(a.name, 321, /^[A-Za-z_][A-Za-z0-9_]*(?:\.[a-z][a-z0-9_]{0,63})?$/),
      ciphertext: ve(a.ciphertext, 15e5),
      nonce: ve(a.nonce, 16),
      wrap_meta: ve(a.wrap_meta, en)
    };
    Xe(c.nonce, 12), Xe(c.ciphertext, 16, 1024 * 1024 + 16);
    const d = Go(c.wrap_meta), u = _t(c);
    Xe(u.sealed.dek_nonce, 12), Xe(u.sealed.wrapped_dek, 48);
    const l = Xv(u.vmkWrapMeta);
    return (yu(u.vmkWrapMeta) !== i.oldRootSha256 || l.rp_id && l.rp_id !== t.hostname || l.root_meta && !s.root_meta || l.copies[0].credential_id === i.factor.credentialId || le(d.record_meta) !== le(u.recordMetadata)) && ae("invalid rotation sample or root transition"), { context: i, stagedNewWrapMeta: o, sampleRecord: c };
  });
}
function ix(e) {
  return globalThis.location ?? { hostname: e.rpId, origin: e.origin };
}
function ox(e, t, n) {
  try {
    const r = da(e, en * 4);
    St(r, ["type", "id", "rawId", "response"]);
    const i = St(r.response, ["clientDataJSON", "authenticatorData", "signature", "userHandle"]), o = Go(new TextDecoder("utf-8", { fatal: !0 }).decode(Xe(i.clientDataJSON, 1, en))), s = t.purpose === td ? Qv(t) : ex(t), a = Xe(i.authenticatorData, 37, en);
    return (r.type !== "public-key" || r.rawId !== n || r.id !== cw(Xe(n, 1, 1023)) || o.type !== "webauthn.get" || o.origin !== t.origin || o.challenge !== cw(s) || (a[32] & 5) !== 5 || !Te(a.subarray(0, 32), ee(rr.encode(t.rpId)))) && ae("rotation assertion binding mismatch"), Xe(i.signature, 1, en), i.userHandle !== null && Xe(i.userHandle, 1, 64), r;
  } catch {
    throw new w("authorization_result_invalid", "invalid passkey rotation assertion");
  }
}
async function sx(e, t, n) {
  const r = e.daemonSignature;
  try {
    const i = await Ti(t, n);
    if (!i && !r) return null;
    if (i && r && tb({
      rootMetadata: E8(i),
      keyId: r.keyId,
      signature: r.value,
      message: S8 + fp(e)
    })) return i;
  } catch {
  }
  throw new w("context_signature_invalid", "rotation daemon signature is invalid");
}
let sn = null, zo = 0;
function T8() {
  return zo;
}
function bo(e, t) {
  sn === e && (sn = null), clearTimeout(e.timer), e.oldVmk?.fill(0), e.oldVmk = null, e.controller.abort(new w("authorization_cancelled", t, !0));
}
function wp(e = "passkey rotation cancelled") {
  ++zo, sn && bo(sn, e);
}
xd(() => wp("vault lifecycle reset"));
function ax() {
  return sn !== null;
}
function Fn(e, t = Date.now()) {
  if (sn !== e || e.controller.signal.aborted)
    throw new w("authorization_cancelled", "passkey rotation cancelled", !0);
  if (!Number.isFinite(t) || t >= e.expiresAtMs)
    throw bo(e, "passkey rotation expired"), new w("context_expired", "passkey rotation expired", !0);
}
function la(e, t) {
  const n = sn;
  if (!n || n.rotationId !== e || n.phase !== "authorized")
    throw new w("rotation_session_invalid", "no matching authorized rotation", !0);
  return Fn(n, t), n;
}
function gp(e) {
  return la(e).controller.signal;
}
function P8(e, t) {
  return la(e, t).vaultHost;
}
function O8(e, t = Date.now()) {
  const n = la(e, t);
  return Math.max(1, n.expiresAtMs - t);
}
function wu(e, t) {
  const n = Ui(() => up(t)), r = e.oldVaultUserHandle;
  let i;
  if (r)
    try {
      i = Y(r);
    } catch {
    }
  if (r && (r === t || Te(rr.encode(r), n)) || i && Te(i, n) || e.oldUserId && Te(Y(e.oldUserId), n))
    throw new w("rotation_user_handle_reused", "replacement requires a distinct user handle");
}
function xl(e, t) {
  const n = la(e.rotationId, t);
  wu(n, e.vaultUserHandle);
  const r = e.authzRegistrationOptions, i = Object.hasOwn(r, "webauthn") ? Do(r.webauthn) : r;
  wu(n, ve(Do(i.user).id, 88));
}
async function B8(e) {
  if (e.expectedGeneration !== void 0 && e.expectedGeneration !== zo)
    throw new w("authorization_cancelled", "passkey rotation cancelled", !0);
  const t = e.now ?? Date.now(), { context: n, wrapMeta: r } = hp(
    { context: e.context, wrapMeta: e.wrapMeta },
    ix(e.context),
    t
  ), i = We(r), o = i.copies[0].credential_id, s = ox(e.assertion, n, o), a = {
    rotationId: n.rotationId,
    rpId: n.rpId,
    vaultHost: n.vaultHost,
    oldCredentialId: o,
    oldVaultUserHandle: i.vault_user_handle,
    oldUserId: s.response.userHandle,
    oldVmk: null,
    existingRootMeta: null,
    phase: "authorizing",
    controller: new AbortController(),
    expiresAtMs: Math.min(t + Gv, Date.parse(n.expiresAt))
  }, c = new Uint8Array(e.prfOutput), d = sn;
  ++zo, sn = a, d && bo(d, "rotation superseded");
  try {
    Fn(a, e.now), a.timer = setTimeout(() => bo(a, "passkey rotation expired"), a.expiresAtMs - (e.now ?? Date.now()));
    const u = await df(r, {
      kind: "passkey",
      prfOutput: c,
      prfSalt: e.prfSalt,
      credentialId: o,
      uv: !0
    });
    return a.oldVmk = u, Fn(a, e.now), a.existingRootMeta = await sx(n, r, u), Fn(a, e.now), a.phase = "authorized", { rotationId: n.rotationId, challengeId: n.challengeId, assertion: s };
  } catch (u) {
    throw bo(a, "rotation authorization failed"), u;
  } finally {
    c.fill(0);
  }
}
async function C8(e) {
  const { rotationId: t, serverNonce: n, vaultUserHandle: r, rpId: i, prfOutput: o, prfSalt: s, now: a } = e, c = sn?.phase === "authorized" ? sn : null;
  let d;
  try {
    const u = la(t, a);
    u.phase = "creating";
    const l = u.oldVmk;
    wu(u, r), ve(n, 128, mo);
    const f = e.createdCredential.credentialId;
    Ui(() => Xe(f, 1, 1023)), (i !== u.rpId || f === u.oldCredentialId) && ae("replacement credential or RP mismatch");
    const p = u.existingRootMeta, h = { kind: "passkey", prfOutput: o, prfSalt: s, credentialId: f };
    Cu({ prfOutput: o, prfSalt: s, credentialId: f, rpId: i });
    const g = await jm(l, [h]);
    Fn(u, a);
    let y = qm(g, { rpId: i, vaultUserHandle: r });
    if (p) {
      const b = await Gm(l, p, y);
      Fn(u, a), y = Zm(y, b);
      const x = await Ti(y, l);
      Fn(u, a), le(x) !== le(p) && ae("replacement metadata did not authenticate");
    }
    d = await df(y, h), Fn(u, a), Te(d, l) || ae("replacement VMK did not authenticate"), d.fill(0);
    const m = await tx(l, { rotationId: t, serverNonce: n, newWrapMeta: y });
    return Fn(u, a), { rotationId: t, newWrapMeta: y, tag1: m };
  } finally {
    c && bo(c, "rotation creation finished"), d?.fill(0), o.fill(0);
  }
}
async function R8(e) {
  if (ax())
    throw new w("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
  const t = zo, { context: n, stagedNewWrapMeta: r, sampleRecord: i } = yp({
    context: e.context,
    stagedNewWrapMeta: e.stagedNewWrapMeta,
    sampleRecord: e.sampleRecord
  }, ix(e.context), e.now), o = ox(e.assertion, n, n.factor.credentialId), s = () => {
    if (t !== zo) throw new w("authorization_cancelled", "rotation verification cancelled", !0);
    pp(Date.parse(n.expiresAt), e.now);
  }, a = new Uint8Array(e.prfOutput);
  let c;
  try {
    c = await df(
      r,
      {
        kind: "passkey",
        prfOutput: a,
        prfSalt: e.prfSalt,
        credentialId: n.factor.credentialId,
        uv: !0
      },
      { stagedVerification: !0 }
    ), s(), await sx(n, r, c), s();
    const d = _t(i), u = Xr(i.name, d.recordMetadata), l = await pf(d.sealed, c, u);
    try {
      s();
    } finally {
      l.fill(0);
    }
    const { rotationId: f, challengeId: p, serverNonce: h } = n, g = await tx(c, { rotationId: f, serverNonce: h, newWrapMeta: r });
    return s(), { rotationId: f, challengeId: p, assertion: o, tag2: g };
  } finally {
    c?.fill(0), a.fill(0);
  }
}
function lc(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new w("invalid_payload", "reveal material must be an object");
  return e;
}
function Xa(e) {
  if (typeof e != "string" || e.length === 0) throw new w("invalid_payload", "reveal material requires nonempty strings");
  return e;
}
function nd(e) {
  return e && typeof e == "object" && (Object.values(e).forEach(nd), Object.freeze(e)), e;
}
function $8(e) {
  const t = { ciphertext: e.ciphertext, nonce: e.nonce, wrap_meta: e.wrap_meta };
  return Ft(t), q(ee(new TextEncoder().encode(le(t))));
}
function cx(e) {
  vf({ context: e.context, expectedPurpose: "reveal", secret: { name: e.material.name, kind: "static" } });
  const t = e.context.release, n = t?.envelopeHash;
  if (!t || t.name !== e.material.name || !n || typeof n != "object" || Array.isArray(n))
    throw new w("invalid_reveal_binding", "reveal approval does not bind this envelope");
  const r = n;
  if (Object.keys(r).length !== 2 || r.alg !== "sha256" || typeof r.digest != "string" || !/^[0-9a-f]{64}$/.test(r.digest) || r.digest !== $8(e.material.envelope))
    throw new w("invalid_reveal_binding", "reveal approval does not bind this envelope");
}
const H8 = /* @__PURE__ */ new Set(["material", "context", "fieldType"]), U8 = /* @__PURE__ */ new Set(["name", "envelope", "kind"]), L8 = /* @__PURE__ */ new Set(["ciphertext", "nonce", "wrap_meta"]);
function kl(e, t, n) {
  for (const r of Object.keys(e))
    if (!t.has(r)) throw new w("invalid_payload", `${n} has unknown fields`);
}
function N8(e) {
  Ft(e);
  const t = lc(structuredClone(e));
  kl(t, H8, "reveal request");
  const n = lc(t.material);
  if (kl(n, U8, "reveal material"), n.kind !== void 0 && n.kind !== null && n.kind !== "static")
    throw new w("invalid_payload", "reveal material kind must be static");
  const r = lc(n.envelope);
  kl(r, L8, "reveal envelope");
  let i;
  if (t.fieldType !== void 0) {
    if (t.fieldType !== "secret" && t.fieldType !== "totp")
      throw new w("invalid_payload", "reveal fieldType must be secret or totp");
    i = t.fieldType;
  }
  const o = nd({
    material: { name: Xa(n.name), envelope: {
      ciphertext: Xa(r.ciphertext),
      nonce: Xa(r.nonce),
      wrap_meta: Xa(r.wrap_meta)
    } },
    context: bf(t.context),
    ...i !== void 0 ? { fieldType: i } : {}
  });
  return cx(o), o;
}
const gu = 128, D8 = /^[A-Za-z_][A-Za-z0-9_]*$/, dx = /^[a-z][a-z0-9_]{0,63}$/;
function z8(e) {
  const t = e.indexOf("."), n = t < 0 ? e : e.slice(0, t), r = t < 0 ? null : e.slice(t + 1);
  if (!D8.test(n) || r !== null && !dx.test(r))
    throw new w("invalid_payload", "reveal record name is invalid");
  return { secret: n, field: r };
}
function M8(e) {
  Ft(e);
  const t = lc(e), n = !Object.hasOwn(t, "items");
  if (!n) {
    for (const c of Object.keys(t))
      if (c !== "items" && c !== "defaultFieldLabel") throw new w("invalid_payload", "reveal request has unknown fields");
  }
  const r = n ? [t] : t.items;
  if (!Array.isArray(r) || r.length < 1 || r.length > gu)
    throw new w("invalid_payload", `reveal items must hold 1 to ${gu} fields`);
  const i = n ? void 0 : t.defaultFieldLabel;
  if (i !== void 0 && (typeof i != "string" || !dx.test(i)))
    throw new w("invalid_payload", "reveal defaultFieldLabel is invalid");
  const o = /* @__PURE__ */ new Set();
  let s;
  const a = r.map((c) => {
    const d = N8(c), u = z8(d.material.name);
    if (s !== void 0 && u.secret !== s) throw new w("invalid_payload", "reveal items must belong to one secret");
    if (o.has(d.material.name)) throw new w("invalid_payload", "reveal items must be distinct fields");
    return s = u.secret, o.add(d.material.name), nd({ ...d, field: u.field });
  });
  return nd({ secret: s, items: a, ...i !== void 0 ? { defaultFieldLabel: i } : {} });
}
const dw = 30, lw = 6, uw = 300, K8 = 512, F8 = 4096;
function j8(e) {
  const t = e.trim().toUpperCase();
  if (t === "SHA1" || t === "SHA-1") return "SHA-1";
  if (t === "SHA256" || t === "SHA-256") return "SHA-256";
  if (t === "SHA512" || t === "SHA-512") return "SHA-512";
  throw new Error("unsupported TOTP algorithm");
}
function V8(e) {
  return e >= 65 && e <= 90 ? e - 65 : e >= 97 && e <= 122 ? e - 97 : e >= 50 && e <= 55 ? e - 50 + 26 : -1;
}
function fw(e) {
  const t = [];
  let n = !1;
  try {
    for (let d = 0; d < e.length; d += 1) {
      const u = e.charCodeAt(d);
      if (u === 32 || u === 45 || u === 9 || u === 13 || u === 10) continue;
      if (u === 61) {
        n = !0;
        continue;
      }
      if (n) throw new Error("invalid Base32 padding");
      const l = V8(u);
      if (l < 0) throw new Error("invalid Base32 character in TOTP secret");
      t.push(l);
    }
    if (t.length === 0) throw new Error("TOTP Base32 secret is empty");
    const r = t.length % 8;
    if (r === 1 || r === 3 || r === 6) throw new Error("invalid Base32 length");
    const i = Math.floor(t.length * 5 / 8);
    if (i === 0) throw new Error("TOTP Base32 secret decoded to zero bytes");
    if (i > K8) throw new Error("TOTP secret exceeds maximum length");
    const o = new Uint8Array(i);
    let s = 0, a = 0, c = 0;
    for (let d = 0; d < t.length; d += 1)
      a = a << 5 | t[d], c += 5, c >= 8 && (c -= 8, o[s++] = a >>> c & 255);
    return o.subarray(0, s);
  } finally {
    t.fill(0);
  }
}
function q8(e) {
  if (e.length > F8) throw new Error("TOTP seed input exceeds maximum length");
  const t = e.trim();
  if (!t) throw new Error("TOTP seed input is empty");
  if (t.slice(0, 10).toLowerCase() === "otpauth://") {
    const n = t.slice(10), r = n.indexOf("?");
    if (r < 0) throw new Error("otpauth URI is missing query parameters");
    if (n.slice(0, r).split("/")[0]?.toLowerCase() !== "totp") throw new Error("only otpauth://totp URIs are supported");
    const o = n.indexOf("#", r + 1), s = o >= 0 ? n.slice(r + 1, o) : n.slice(r + 1), a = new URLSearchParams(s), c = a.get("secret");
    if (!c) throw new Error("otpauth URI is missing secret parameter");
    const d = a.get("algorithm"), u = d && d.trim() ? j8(d) : "SHA-1", l = a.get("digits");
    let f = lw;
    if (l !== null && l.trim() !== "") {
      const g = Number(l.trim());
      if (g !== 6 && g !== 8) throw new Error("TOTP digits must be 6 or 8");
      f = g;
    }
    const p = a.get("period");
    let h = dw;
    if (p !== null && p.trim() !== "") {
      const g = Number(p.trim());
      if (!Number.isInteger(g) || g < 1 || g > uw)
        throw new Error(`TOTP period must be between 1 and ${uw} seconds`);
      h = g;
    }
    return {
      secret: fw(c),
      algorithm: u,
      digits: f,
      period: h
    };
  }
  return {
    secret: fw(t),
    algorithm: "SHA-1",
    digits: lw,
    period: dw
  };
}
function W8(e) {
  e?.secret.fill(0);
}
function G8(e) {
  const t = Math.floor(e.length / 2);
  return t > 0 ? `${e.slice(0, t)} ${e.slice(t)}` : e;
}
async function Sl(e, t) {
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
    const d = s[s.length - 1] & 15, u = (s[d] & 127) << 24 | (s[d + 1] & 255) << 16 | (s[d + 2] & 255) << 8 | s[d + 3] & 255, l = 10 ** e.digits, f = String((u >>> 0) % l).padStart(e.digits, "0"), p = e.period - n % e.period;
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
const Z8 = "••••••••";
function Ja(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function Y8(e) {
  return ut(async (t) => {
    const n = [], r = [], i = [];
    try {
      if (t.aborted) throw Ja(t);
      if (e.abortSignal?.aborted) throw Ja(e.abortSignal);
      const o = e.rows.length === 1, s = e.rows.length > 0 && e.rows.every((b) => b.fieldType === "totp"), a = Ho(
        s ? "plaintext.totpTitle" : "plaintext.title",
        $e(e.name),
        s ? "plaintext.totpBody" : "plaintext.body"
      ), c = document.createElement("div");
      c.className = "secret-rows";
      const d = qc();
      d.classList.add("secret-status"), d.setAttribute("role", "status");
      const u = (b) => {
        if (b === null) {
          d.textContent = "";
          return;
        }
        ne(d, b);
      }, l = e.clipboard ?? ((b) => navigator.clipboard.writeText(b)), f = [];
      let p = !1, h = !1;
      const g = /* @__PURE__ */ new Set(), y = (b) => new TextDecoder().decode(b.value);
      for (const b of e.rows) {
        const x = document.createElement("div");
        x.className = "secret-row";
        const k = b.label ?? Q("plaintext.valueLabel"), _ = document.createElement("span");
        _.className = "secret-row-label", _.textContent = k;
        const $ = document.createElement("div");
        if ($.className = "secret-row-actions", b.fieldType === "totp") {
          const T = document.createElement("div");
          T.className = "secret-row-totp";
          let I = null;
          try {
            I = q8(y(b)), n.push(I);
          } catch {
            I = null;
          } finally {
            b.value.fill(0);
          }
          const S = Ut("plaintext.copy");
          if (S.classList.add("secondary", "secret-row-button"), S.setAttribute("aria-label", Q("plaintext.copyRow", { label: k })), I) {
            const v = I, A = document.createElement("span");
            A.className = "secret-row-totp-code";
            const O = document.createElement("span");
            O.className = "secret-row-totp-timer", T.append(A, O);
            let E = null, P = null, B = null, R = null, U = "", z = -1;
            i.push(() => {
              E = null, P = null, B = null, R = null;
            });
            const N = (K) => {
              const G = Math.floor(K / v.period);
              return E && E.counter === G && K < E.expiresAtUnix ? E : P && P.counter === G && K < P.expiresAtUnix ? (E = P, P = null, E) : null;
            }, M = (K, G) => {
              if (p) return;
              K.code !== U && (U = K.code, A.textContent = G8(K.code));
              const Z = Math.max(1, K.expiresAtUnix - G);
              Z !== z && (z = Z, O.textContent = Q("plaintext.totpCountdown", { seconds: Z }), Z <= 5 ? O.classList.add("secret-row-totp-timer-urgent") : O.classList.remove("secret-row-totp-timer-urgent"));
              const ce = K.counter + 1;
              !P && R !== ce && (R = ce, Sl(v, K.expiresAtUnix).then(
                (se) => {
                  p || (P = { counter: ce, code: se.code, expiresAtUnix: se.expiresAtUnix });
                },
                () => {
                  R === ce && (R = null);
                }
              ));
            }, j = () => {
              if (p) return;
              const K = Math.floor(Date.now() / 1e3), G = N(K);
              if (G) {
                M(G, K);
                return;
              }
              const Z = Math.floor(K / v.period);
              B !== Z && (B = Z, Sl(v, K).then((ce) => {
                p || (E = { counter: Z, code: ce.code, expiresAtUnix: ce.expiresAtUnix }, P = null, R = null, M(E, Math.floor(Date.now() / 1e3)));
              }, () => {
                p || (B === Z && (B = null), A.textContent = "", O.textContent = Q("plaintext.totpInvalid"));
              }));
            };
            j(), r.push(setInterval(j, 500));
            let W = !b.prepareCopy;
            f.push({ node: S, reset: () => {
              ne(S, "plaintext.copy"), S.setAttribute("aria-label", Q("plaintext.copyRow", { label: k }));
            } }), S.addEventListener("click", () => {
              if (p || h) return;
              h = !0, S.disabled = !0;
              const K = new AbortController();
              g.add(K);
              const G = () => {
                if (!(K.signal.aborted || p)) {
                  b.prepareCopy && (W = !1);
                  for (const ce of f) ce.reset();
                  ne(S, "plaintext.copied"), S.setAttribute("aria-label", Q("plaintext.copiedRow", { label: k })), u(null);
                }
              };
              let Z;
              if (b.prepareCopy && !W)
                Z = b.prepareCopy(K.signal).then(() => {
                  K.signal.aborted || p || (W = !0, u(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: k })));
                });
              else {
                const ce = N(Math.floor(Date.now() / 1e3));
                ce ? Z = l(ce.code).then(G) : Z = Sl(v, Math.floor(Date.now() / 1e3)).then((se) => {
                  if (!(K.signal.aborted || p))
                    return l(se.code);
                }).then(G);
              }
              Z.then(
                () => {
                },
                () => {
                  !K.signal.aborted && !p && u("plaintext.copyFailed");
                }
              ).finally(() => {
                g.delete(K), h = !1, p || (S.disabled = !1);
              });
            });
          } else {
            const v = document.createElement("span");
            v.className = "secret-row-totp-invalid", v.textContent = Q("plaintext.totpInvalid"), T.append(v), S.disabled = !0;
          }
          $.append(S), x.append(_, T, $), c.append(x);
          continue;
        }
        const H = document.createElement("pre");
        H.className = "secret-row-value plaintext";
        let L = o;
        const C = () => {
          if (H.textContent = "", L) {
            H.textContent = y(b), H.classList.remove("secret-row-hidden");
            return;
          }
          const T = document.createElement("span");
          T.setAttribute("aria-hidden", "true"), T.textContent = Z8;
          const I = document.createElement("span");
          I.className = "secret-row-spoken", I.textContent = Q("plaintext.hiddenValue"), H.append(T, I), H.classList.add("secret-row-hidden");
        };
        if (C(), !o) {
          const T = Ut("plaintext.show");
          T.classList.add("secondary", "secret-row-button"), T.setAttribute("aria-label", Q("plaintext.showRow", { label: k })), T.addEventListener("click", () => {
            p || (L = !L, C(), ne(T, L ? "plaintext.hide" : "plaintext.show"), T.setAttribute("aria-label", Q(L ? "plaintext.hideRow" : "plaintext.showRow", { label: k })));
          }), $.append(T);
        }
        const D = Ut("plaintext.copy");
        D.classList.add("secondary", "secret-row-button"), D.setAttribute("aria-label", Q("plaintext.copyRow", { label: k }));
        let F = !b.prepareCopy;
        f.push({ node: D, reset: () => {
          ne(D, "plaintext.copy"), D.setAttribute("aria-label", Q("plaintext.copyRow", { label: k }));
        } }), D.addEventListener("click", () => {
          if (p || h) return;
          h = !0, D.disabled = !0;
          const T = new AbortController();
          g.add(T), (b.prepareCopy && !F ? b.prepareCopy(T.signal).then(() => {
            T.signal.aborted || p || (F = !0, u(o ? "plaintext.copyReady" : Ye("plaintext.copyReadyRow", { label: k })));
          }) : l(y(b)).then(() => {
            if (!(T.signal.aborted || p)) {
              b.prepareCopy && (F = !1);
              for (const S of f) S.reset();
              ne(D, "plaintext.copied"), D.setAttribute("aria-label", Q("plaintext.copiedRow", { label: k })), u(null);
            }
          })).then(
            () => {
            },
            () => {
              !T.signal.aborted && !p && u("plaintext.copyFailed");
            }
          ).finally(() => {
            g.delete(T), h = !1, p || (D.disabled = !1);
          });
        }), $.append(D), x.append(_, H, $), c.append(x);
      }
      const m = Ut("common.done");
      oe(a.card, c), oe(a.card, d), oe(a.card, m), await new Promise((b, x) => {
        const k = (H) => {
          if (!p) {
            p = !0;
            for (const L of g) L.abort(new Error("operation-superseded"));
            t.removeEventListener("abort", _), e.abortSignal?.removeEventListener("abort", $), H();
          }
        }, _ = () => k(() => x(Ja(t))), $ = () => k(() => x(Ja(e.abortSignal)));
        t.addEventListener("abort", _, { once: !0 }), e.abortSignal?.addEventListener("abort", $, { once: !0 }), m.addEventListener("click", () => k(b), { once: !0 });
      });
    } finally {
      for (const o of r) clearInterval(o);
      for (const o of i) o();
      for (const o of n) W8(o);
      for (const o of e.rows) o.value.fill(0);
      _d();
    }
  });
}
function lx(e) {
  const t = Bc(e);
  if (t.v !== 1 || !Array.isArray(t.copies) || t.copies.length === 0 || ["record_meta", "dek_nonce", "wrapped_dek"].some((n) => Object.hasOwn(t, n)) || t.scheme !== void 0 && t.scheme !== "machine-aesgcm-v1") throw new Error("protected HD requires an existing base/root wrap");
  for (const n of t.copies) {
    const r = tn(n);
    if (r.kind !== "passkey" || r.kdf !== "webauthn-prf-hkdf-sha256" || r.credential_id !== void 0 && (typeof r.credential_id != "string" || r.credential_id.length === 0)) throw new Error("invalid protected HD passkey copy");
    hi(r.prf_salt, [32]), hi(r.nonce, [12]), hi(r.wrapped, [48]);
  }
  return e;
}
function pw(e) {
  const t = Bc(e);
  for (const n of ["scheme", "record_meta", "dek_nonce", "wrapped_dek"]) delete t[n];
  return le(t);
}
function ux(e, t, n) {
  const r = tn(e);
  Gn(r, ["envelope", "accounts", "expectedAccount0"]);
  const i = tn(r.envelope);
  if (Gn(i, ["ciphertext", "nonce", "wrap_meta"]), typeof i.ciphertext != "string" || typeof i.nonce != "string" || typeof i.wrap_meta != "string") throw new Error("invalid protected HD envelope");
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) throw new Error("invalid protected HD name");
  const o = i, s = _t(o);
  if (s.recordMetadata?.kind !== "hd-seed" || pw(o.wrap_meta) !== pw(n)) throw new Error("protected HD result root mismatch");
  const a = Ci({ kind: "hd-seed", profile: Eo, accounts: r.accounts });
  if (le(a) !== le(s.recordMetadata)) throw new Error("protected HD result table mismatch");
  const c = tn(r.expectedAccount0);
  Gn(c, ["eth", "btc_legacy", "btc_segwit", "btc_taproot", "solana"]);
  const d = pd(a.accounts[0]);
  if (le(c) !== le(d)) throw new Error("protected HD result account0 mismatch");
  return { envelope: { ...o }, accounts: a.accounts, expectedAccount0: d };
}
async function X8(e) {
  e.assertCurrent(), lx(e.wrapMeta);
  const t = Nm(e.words, e.passphrase);
  let n, r, i;
  try {
    const o = Bs(t.seed);
    e.assertCurrent();
    const s = { kind: "hd-seed", profile: Eo, accounts: o }, a = Xr(e.name, s);
    n = N_(t);
    const c = await ki(n, e.vmk, a);
    e.assertCurrent();
    const u = { envelope: Si(c, e.wrapMeta, a), accounts: o, expectedAccount0: pd(o[0]) };
    r = await vn(c, e.vmk, a), e.assertCurrent(), i = Hm(r);
    const l = (p, h) => p.length === h.length && p.every((g, y) => g === h[y]);
    if (!l(i.entropy, t.entropy) || !l(i.seed, t.seed) || i.passphraseRequired !== t.passphraseRequired || le(Bs(i.seed)) !== le(o)) throw new Error("protected HD creation reopen mismatch");
    const f = ux(u, e.name, e.wrapMeta);
    return e.assertCurrent(), f;
  } finally {
    n?.fill(0), r?.fill(0), Ml(i), Ml(t);
  }
}
const fx = 21e5, J8 = /* @__PURE__ */ new Set(["kind", "envelope", "accounts", "expectedAccount0"]), Q8 = /* @__PURE__ */ new Set(["kind", "envelope", "accounts", "expectedAccount0", "matchedCopyId", "copyCount"]);
function px(e) {
  try {
    const t = tn(e);
    if (Gn(t, ["name", "mode", "wrapMeta"]), typeof t.name != "string" || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(t.name) || t.mode !== "create" && t.mode !== "import") throw new Error("invalid protected HD name/mode");
    return { name: t.name, mode: t.mode, wrapMeta: lx(t.wrapMeta) };
  } catch {
    throw new w("invalid_payload", "sealHdWallet requires only name, create/import mode and an existing base root");
  }
}
function Oi(e) {
  const t = e.deadlineAt - Date.now();
  if (!Number.isSafeInteger(e.deadlineAt) || t <= 0 || t > fx) throw new w("authorization_window_timeout", "protected HD window expired", !0);
  return t;
}
function eO(e) {
  const t = tn(e);
  if (Gn(t, ["kind", "name", "mode", "wrapMeta", "deadlineAt"]), t.kind !== "protected-hd-wallet" || typeof t.deadlineAt != "number") throw new w("invalid_payload", "invalid protected HD window request");
  const r = { ...px({ name: t.name, mode: t.mode, wrapMeta: t.wrapMeta }), kind: "protected-hd-wallet", deadlineAt: t.deadlineAt };
  return Oi(r), Object.freeze(r);
}
function rd(e, t) {
  try {
    const n = tn(e);
    for (const o of J8)
      if (!Object.hasOwn(n, o)) throw new Error("missing protected HD result field");
    for (const o of Object.keys(n))
      if (!Q8.has(o)) throw new Error("unexpected protected HD result field");
    if (n.kind !== "sealed-hd-wallet") throw new Error("invalid result kind");
    let r;
    if (n.matchedCopyId !== void 0) {
      if (typeof n.matchedCopyId != "string" || n.matchedCopyId !== "primary" && !gd(n.matchedCopyId))
        throw new Error("invalid matchedCopyId");
      r = n.matchedCopyId;
    }
    let i;
    if (n.copyCount !== void 0) {
      if (typeof n.copyCount != "number" || !Number.isInteger(n.copyCount) || n.copyCount < 1 || n.copyCount > 5)
        throw new Error("invalid copyCount");
      i = n.copyCount;
    }
    return Oi(t), {
      kind: "sealed-hd-wallet",
      ...ux({ envelope: n.envelope, accounts: n.accounts, expectedAccount0: n.expectedAccount0 }, t.name, t.wrapMeta),
      ...r !== void 0 ? { matchedCopyId: r } : {},
      ...i !== void 0 ? { copyCount: i } : {}
    };
  } catch (n) {
    throw n instanceof w ? n : new w("authorization_result_invalid", "protected HD result is invalid");
  }
}
async function tO(e, t, n, r = {}) {
  const i = new AbortController(), o = () => t.reason instanceof Error ? t.reason : new w("authorization_cancelled", "protected HD operation cancelled", !0), s = () => i.abort(o());
  t.addEventListener("abort", s, { once: !0 }), t.aborted && s();
  const a = () => {
    if (i.signal.aborted) throw i.signal.reason;
    Oi(e);
  };
  let c, d;
  const u = (l) => d ? Promise.reject(new w("authorization_result_invalid", "protected HD wallet is already being sealed")) : (d = (async () => {
    let f, p, h, g, y = [];
    try {
      a(), y = Vn(e.wrapMeta);
      const m = await Bo(y, et(), i.signal);
      f = m.prfOutput, p = m.prfSalt, typeof m.credentialId == "string" && m.credentialId.length > 0 && (h = Y(m.credentialId)), a();
      const b = await cf(e.wrapMeta, {
        kind: "passkey",
        prfOutput: f,
        prfSalt: p,
        ...typeof m.credentialId == "string" && m.credentialId.length > 0 ? { credentialId: m.credentialId } : {},
        ...h ? { credentialIdBytes: h } : {},
        ...m.uv !== void 0 ? { uv: m.uv } : {}
      });
      g = b.vmk, a();
      const x = await X8({ name: e.name, words: l.words, passphrase: l.passphrase, vmk: g, wrapMeta: e.wrapMeta, assertCurrent: a });
      if (a(), le(x.accounts) !== le(l.reviewedAccounts)) throw new w("authorization_result_invalid", "protected HD reviewed account table changed");
      if (r.vaultHost) {
        const k = Bf({
          wrapMeta: e.wrapMeta,
          matchedCopyId: b.matchedCopyId,
          copyCount: b.copyCount,
          vaultHost: r.vaultHost,
          driftSuppressionHint: r.driftSuppressionHint,
          storage: r.storage,
          now: r.now
        });
        k.diagnostic && r.onDiagnostic?.(k.diagnostic), k.clearDriftSuppressionHint && r.driftSuppressionHint && r.onDriftHintConsumed?.(r.driftSuppressionHint);
      }
      c = rd(
        {
          kind: "sealed-hd-wallet",
          ...x,
          matchedCopyId: b.matchedCopyId,
          copyCount: b.copyCount
        },
        e
      );
    } catch (m) {
      const b = sr(m, e.wrapMeta);
      throw b && r.onDiagnostic?.(b), m;
    } finally {
      f?.fill(0), p?.fill(0), h?.fill(0), g?.fill(0), y.forEach((m) => m.prfSalt.fill(0)), l.words = "", l.passphrase = "", l.reviewedAccounts = [];
    }
  })(), d);
  try {
    if (a(), await n(e, i.signal, u), d && await d, a(), !c) throw new w("authorization_result_invalid", "protected HD wallet was not sealed");
    return rd(c, e);
  } catch (l) {
    throw i.abort(l), d && await d.catch(() => {
    }), l;
  } finally {
    t.removeEventListener("abort", s);
  }
}
const nO = [12, 15, 18, 21, 24];
function mu(e) {
  return e.normalize("NFKD").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}
const rO = new Set(jo);
function iO(e, t = 3) {
  for (let n = Math.min(4, e.length); n >= 1; n -= 1) {
    const r = e.slice(0, n), i = jo.filter((o) => o.startsWith(r));
    if (i.length > 0) return i.slice(0, t);
  }
  return [];
}
function hw(e) {
  const t = mu(e);
  if (t.length === 0) return { ok: !1, reason: "empty" };
  const n = t.findIndex((r) => !rO.has(r));
  return n >= 0 ? { ok: !1, reason: "unknown-word", position: n + 1, word: t[n], suggestions: iO(t[n]) } : nO.includes(t.length) ? $_(t.join(" "), jo) ? { ok: !0, words: t } : { ok: !1, reason: "checksum" } : { ok: !1, reason: "count", count: t.length };
}
function oO(e, t = Math.random) {
  const n = /* @__PURE__ */ new Set();
  for (; n.size < 3; ) n.add(1 + Math.floor(t() * e.length));
  const r = [...n].sort((c, d) => c - d), i = new Set(r.map((c) => e[c - 1])), o = new Set(i), s = (c) => {
    const d = c.filter((l) => !o.has(l));
    if (d.length === 0) return null;
    const u = d[Math.floor(t() * d.length)];
    return o.add(u), u;
  }, a = [...new Set(e)];
  return r.map((c) => {
    const d = e[c - 1], u = [];
    for (; u.length < 2; ) u.push(s(a) ?? s(jo));
    const l = [d, ...u];
    for (let f = l.length - 1; f > 0; f -= 1) {
      const p = Math.floor(t() * (f + 1));
      [l[f], l[p]] = [l[p], l[f]];
    }
    return { position: c, options: l, answer: d };
  });
}
const yw = (e, t) => e.every((n) => t[n.position] === n.answer);
async function sO(e, t) {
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
function aO() {
  const e = new Uint32Array(1);
  return crypto.getRandomValues(e), e[0] / 2 ** 32;
}
function cO(e, t = aO) {
  return oO(e, t);
}
function te(e, t, n) {
  const r = document.createElement(e);
  return r.className = `${t} dynamic`, n !== void 0 && ne(r, n), r;
}
function hx(e) {
  const t = document.createElement(e);
  return t.className = e === "textarea" ? "field textarea" : "field", t.setAttribute("autocomplete", "off"), t.setAttribute("autocapitalize", "off"), t.setAttribute("autocorrect", "off"), t.setAttribute("spellcheck", "false"), t instanceof HTMLInputElement && (t.type = "password"), t;
}
const id = "http://www.w3.org/2000/svg", dO = ["M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"], lO = [
  "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
  "M14.084 14.158a3 3 0 0 1-4.242-4.242",
  "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
  "m2 2 20 20"
];
function uO(e) {
  const t = document.createElementNS(id, "svg"), n = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  };
  for (const [r, i] of Object.entries(n)) t.setAttribute(r, i);
  for (const r of e ? lO : dO) {
    const i = document.createElementNS(id, "path");
    i.setAttribute("d", r), t.append(i);
  }
  return t;
}
function fO(e) {
  const t = document.createElementNS(id, "svg");
  for (const [r, i] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })) t.setAttribute(r, i);
  const n = document.createElementNS(id, "path");
  return n.setAttribute("d", e ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"), t.append(n), t;
}
let pO = 0;
function _l(e) {
  const t = te("div", "hd-field"), n = `hd-passphrase-${++pO}`, r = te("label", "hd-field-label", e);
  r.htmlFor = n;
  const i = te("div", "hd-secret-row"), o = hx("input");
  o.id = n;
  const s = document.createElement("button");
  s.type = "button", s.className = "hd-reveal", s.setAttribute("aria-controls", n);
  const a = te("span", "hd-reveal-label"), c = (d) => {
    o.type = d ? "text" : "password", s.setAttribute("aria-pressed", String(d)), ne(a, d ? "hd.hideValue" : "hd.showValue"), s.textContent = "", s.append(uO(d), a);
  };
  return s.addEventListener("click", () => c(o.type === "password")), c(!1), i.append(o, s), t.append(r, i), { wrap: t, input: o, toggle: s, hide: () => c(!1) };
}
function hO(e, t, n) {
  return t === "" || !n && t.length < e.length ? "hint" : e === t ? "match" : "mismatch";
}
function eo(e, ...t) {
  const n = te("div", `hd-notice hd-notice-${e}`);
  return n.setAttribute("role", e === "error" ? "alert" : "note"), t.forEach((r, i) => n.append(te("span", i === 0 && t.length > 1 ? "hd-notice-lead" : "hd-notice-text", r))), n;
}
function Al(e) {
  const t = te("ol", "hd-stepper");
  return yx(t, "hd.stepsLabel"), ["hd.stepSetup", "hd.stepBackup", "hd.stepCheck"].forEach((n, r) => {
    const i = r + 1, o = document.createElement("li");
    o.className = i < e ? "done" : i === e ? "current" : "", i === e && o.setAttribute("aria-current", "step");
    const s = document.createElement("span");
    s.className = "hd-step-dot", s.textContent = i < e ? "✓" : String(i);
    const a = document.createElement("span");
    a.className = "hd-step-name", ne(a, n), o.append(s, a), t.append(o);
  }), t;
}
function yx(e, t) {
  const n = document.createElement("span");
  ne(n, t), e.setAttribute("aria-label", n.textContent ?? "");
}
function ww(e, t, n) {
  const r = te("div", "hd-fold"), i = document.createElement("button");
  i.type = "button", i.className = "hd-fold-header";
  const o = te("span", "hd-fold-chevron");
  o.setAttribute("aria-hidden", "true");
  const s = te("span", "hd-fold-title", e), a = te("span", "hd-fold-hint");
  i.append(o, s, a);
  const c = te("div", "hd-fold-body"), d = () => {
    i.setAttribute("aria-expanded", String(n)), o.textContent = "", o.append(fO(n)), c.hidden = !n, a.hidden = n, ne(a, n ? $e("") : t());
  };
  return i.addEventListener("click", () => {
    n = !n, d();
  }), d(), r.append(i, c), { wrap: r, body: c, refresh: d };
}
function gw(e, t = {}) {
  const n = te("ol", "hd-words");
  return yx(n, "hd.stepBackup"), t.hidden && (n.classList.add("hd-words-hidden"), n.setAttribute("aria-hidden", "true")), e.forEach((r, i) => {
    const o = document.createElement("li");
    t.bad === i && (o.className = "bad");
    const s = document.createElement("span");
    s.className = "hd-word-index", s.textContent = String(i + 1);
    const a = document.createElement("span");
    t.hidden ? ne(a, "hd.hiddenWord") : a.textContent = r, o.append(s, a), n.append(o);
  }), n;
}
function yO(e) {
  const t = pd(e), n = te("div", "hd-addresses"), r = [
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
function mw(e, t) {
  const n = Nm(e, t);
  try {
    return Bs(n.seed);
  } finally {
    Ml(n);
  }
}
const wO = 250, gO = (e, t, n) => new Promise((r, i) => {
  const o = [];
  let s = [], a = "", c = "", d = "", u = [], l = {}, f = [], p = !1, h = !1, g = 0;
  const y = () => {
    for (const E of o.splice(0)) E();
  }, m = (E, P) => (y(), g += 1, Ho(E, P)), b = (E) => {
    if (!p) {
      p = !0, t.removeEventListener("abort", x), y(), s = [], a = "", c = "", d = "";
      for (const P of u)
        P.answer = "", P.options.fill("");
      u = [], l = {}, f = [], _d(), E();
    }
  }, x = () => b(() => i(t.reason instanceof Error ? t.reason : new Error("operation-cancelled")));
  if (t.aborted) {
    x();
    return;
  }
  t.addEventListener("abort", x, { once: !0 });
  const k = "hd.title", _ = $e(e.name), $ = (E, P, B = !1, R = !1) => {
    const U = g;
    E.addEventListener("click", () => {
      if (!(p || U !== g || h && !R))
        try {
          P();
        } catch (z) {
          b(() => i(z));
        }
    }, { once: B });
  }, H = (E, P, B = "input") => {
    const R = g;
    E.addEventListener(B, (U) => {
      if (!(p || R !== g || h))
        try {
          P(U);
        } catch (z) {
          b(() => i(z));
        }
    });
  }, L = (E) => {
    const P = Ut(E);
    return P.classList.add("secondary"), P;
  }, C = () => {
    const E = L("common.cancel");
    return $(E, () => b(() => i(new Error("operation-cancelled"))), !0, !0), E;
  }, D = (E) => {
    o.push(() => {
      E.value = "";
    });
  }, F = (E) => {
    o.push(() => {
      E.textContent = "";
    });
  }, T = (E, P, B, R) => {
    if (h) return;
    h = !0;
    for (const z of ["input", "textarea", "button"])
      E.querySelectorAll(z).forEach((N) => {
        N !== P && (N.disabled = !0);
      });
    ne(B, "hd.working"), n(R).then(() => b(r), (z) => b(() => i(z)));
  }, I = () => {
    const E = () => !!(a || c);
    let P = !1;
    const B = () => hO(a, c, P), R = () => {
      const K = B();
      return K === "mismatch" ? "hd.passphraseMismatch" : K === "match" ? "hd.passphraseMatch" : a !== c ? "hd.passphraseConfirmPending" : "hd.passphraseHint";
    }, U = ww("hd.passphraseTitle", () => a !== c ? R() : E() ? "hd.passphraseSet" : "hd.passphraseFolded", E()), z = _l("hd.passphraseLabel"), N = _l("hd.passphraseAgain");
    z.input.value = a, N.input.value = c;
    for (const K of [z, N])
      D(K.input), o.push(K.hide);
    const M = te("p", "hd-hint"), j = () => {
      c === "" && (P = !1);
      const K = B() === "mismatch";
      M.className = `hd-hint dynamic${K ? " hd-error" : B() === "match" ? " hd-ok" : ""}`, M.setAttribute("role", K ? "alert" : "status"), N.input.setAttribute("aria-invalid", String(K)), ne(M, R());
    }, W = () => {
      P = !0, j();
    };
    return H(N.input, W, "blur"), H(N.input, (K) => {
      K.key === "Enter" && W();
    }, "keydown"), $(N.toggle, W), H(N.input, () => {
      P = !1, j();
    }, "focus"), U.body.append(te("p", "hd-hint", "hd.passphraseBody"), z.wrap, N.wrap, M), { wrap: U.wrap, fields: [z, N], refresh: j };
  }, S = () => {
    const E = m(k, _);
    oe(E.card, Al(1)), oe(E.card, te("p", "hd-hint", "hd.generateHint"));
    const P = I(), B = Ut("hd.generateCta"), R = () => {
      a = P.fields[0].input.value, c = P.fields[1].input.value, P.refresh(), B.disabled = a !== c;
    };
    P.fields.forEach((U) => H(U.input, R)), P.refresh(), B.disabled = a !== c, $(B, () => {
      if (a === c) {
        if (s.length === 0) {
          const U = new Uint8Array(16);
          try {
            crypto.getRandomValues(U), s = z_(U).split(" ");
          } finally {
            U.fill(0);
          }
        }
        u.length === 0 && (u = cO(s)), v();
      }
    }), oe(E.card, P.wrap), oe(E.card, B), oe(E.card, C());
  }, v = () => {
    const E = m(k, _);
    oe(E.card, Al(2)), oe(E.card, te("p", "hd-step-title", Ye("hd.backupTitle", { count: s.length }))), oe(E.card, te("p", "hd-hint", "hd.backupBody"));
    const P = te("div", "hd-backup");
    F(P);
    let B = !1;
    const R = (N) => {
      P.textContent = "";
      const M = te("div", "hd-words-frame");
      if (M.append(gw(s, { hidden: N })), N) {
        const Z = te("div", "hd-reveal-overlay"), ce = L(Ye("hd.backupShow", { count: s.length }));
        ce.classList.add("hd-inline"), $(ce, () => R(!1)), Z.append(ce, te("span", "hd-reveal-note", "hd.backupScreen")), M.append(Z), P.append(M);
        return;
      }
      const j = te("div", "hd-word-tools"), W = L(B ? "hd.backupCopied" : "hd.backupCopy");
      W.classList.add("hd-inline");
      const K = g;
      $(W, () => {
        sO(s.join(" "), () => !p && K === g).then((Z) => {
          !Z || p || K !== g || (B = !0, ne(W, "hd.backupCopied"));
        }, () => {
        });
      });
      const G = L("hd.backupHide");
      G.classList.add("hd-inline"), $(G, () => R(!0)), j.append(W, G, te("span", "hd-hint", "hd.backupClipboard")), P.append(M, j);
    };
    R(!0), oe(E.card, P), a && oe(E.card, eo("warning", "hd.passphraseBackupReminder")), oe(E.card, eo("note", "hd.backupAgentNote"));
    const U = L("hd.back");
    $(U, () => {
      l = {}, S();
    }, !0);
    const z = Ut("hd.backupDone");
    $(z, () => A(), !0), oe(E.card, z), oe(E.card, U), oe(E.card, C());
  }, A = () => {
    const E = m(k, _);
    f = mw(s.join(" "), a), oe(E.card, Al(3)), oe(E.card, te("p", "hd-step-title", "hd.checkTitle")), oe(E.card, te("p", "hd-hint", "hd.checkBody"));
    const P = te("div", "hd-problem"), B = Ut("hd.createCta");
    B.classList.add("hd-gated");
    const R = () => {
      const M = u.find((j) => l[j.position] && l[j.position] !== j.answer);
      P.textContent = "", M && P.append(eo("error", Ye("hd.checkWrong", { position: M.position }), Ye("hd.checkWrongHint", { position: M.position }))), B.disabled = h || !yw(u, l);
    };
    for (const M of u) {
      const j = te("div", "hd-quiz");
      j.setAttribute("role", "radiogroup");
      const W = te("span", "hd-field-label", Ye("hd.checkWord", { position: M.position }));
      W.id = `hd-quiz-${M.position}`, j.setAttribute("aria-labelledby", W.id), j.append(W);
      const K = M.options.map((G) => {
        const Z = document.createElement("button");
        return Z.type = "button", Z.className = "hd-option", Z.setAttribute("role", "radio"), Z.setAttribute("aria-checked", "false"), Z.textContent = G, $(Z, () => {
          l = { ...l, [M.position]: G }, K.forEach((ce) => {
            const se = ce === Z;
            ce.setAttribute("aria-checked", String(se)), ce.classList.remove("selected", "wrong"), se && ce.classList.add(G === M.answer ? "selected" : "wrong");
          }), R();
        }), Z;
      });
      j.append(...K), F(j), oe(E.card, j);
    }
    R();
    const U = qc(), z = L("hd.checkAgain"), N = C();
    $(z, () => {
      l = {}, f = [], v();
    }, !0), $(B, () => {
      B.disabled || !yw(u, l) || T(E.card, N, U, { words: s.join(" "), passphrase: a, reviewedAccounts: f });
    }), oe(E.card, P), oe(E.card, te("p", "hd-hint", "hd.passkeyNote")), oe(E.card, U), oe(E.card, B), oe(E.card, z), oe(E.card, N);
  }, O = () => {
    const E = m(k, _);
    oe(E.card, te("p", "hd-hint", "hd.importHint"));
    const P = te("label", "hd-field"), B = te("span", "hd-field-label", "hd.importLabel"), R = hx("textarea");
    R.rows = 3;
    const U = document.createElement("span");
    ne(U, "hd.importPlaceholder"), R.placeholder = U.textContent ?? "", R.value = d, D(R), P.append(B, R);
    const z = te("div", "hd-import-words"), N = te("div", "hd-import-verdict"), M = te("div", "hd-import-passphrase"), j = te("div", "hd-preview");
    for (const Me of [z, N, j]) F(Me);
    const W = ww("hd.importPassphrase", () => "hd.importPassphraseFolded", !!a), K = _l("hd.passphraseLabel");
    K.input.value = a, D(K.input), o.push(K.hide), W.body.append(K.wrap, te("p", "hd-hint", "hd.importPassphraseHint")), M.append(W.wrap);
    const G = qc(), Z = Ut("hd.importCta"), ce = C();
    Z.classList.add("hd-gated");
    let se = hw(d), Ue = null, bt, cr = 0;
    o.push(() => {
      bt !== void 0 && clearTimeout(bt), bt = void 0, cr += 1, Ue = null;
    });
    const zi = () => se.ok ? { words: Lm(se.words.join(" ")), passphrase: a } : null, Bx = () => {
      N.textContent = "";
      const Me = mu(d);
      if (z.textContent = "", Me.length > 0 ? z.append(gw(Me, { bad: !se.ok && se.reason === "unknown-word" ? se.position - 1 : void 0 })) : z.append(te("p", "hd-hint", "hd.importLocal")), se.ok)
        N.append(te("p", "hd-hint hd-ok", Ye("hd.importOk", { count: se.words.length })));
      else if (se.reason === "unknown-word") {
        const dr = eo(
          "error",
          Ye("hd.importUnknown", { position: se.position, word: se.word }),
          ...se.suggestions[0] ? [Ye("hd.importDidYouMean", { word: se.suggestions[0] })] : []
        );
        if (se.suggestions.length > 0) {
          const lr = te("div", "hd-suggestions"), Zo = se.position;
          for (const Ip of se.suggestions) {
            const Hd = L(Ye("hd.importUse", { word: Ip }));
            Hd.classList.add("hd-inline"), $(Hd, () => {
              d = mu(d).map((Cx, Rx) => Rx === Zo - 1 ? Ip : Cx).join(" "), R.value = d, $d();
            }), lr.append(Hd);
          }
          dr.append(lr);
        }
        N.append(dr);
      } else se.reason === "checksum" ? N.append(eo("error", Ye("hd.importChecksum", { count: Me.length }), "hd.importChecksumHint")) : se.reason === "count" && N.append(eo("error", Ye("hd.importCount", { count: se.count })));
      M.hidden = !se.ok;
    }, Ap = () => {
      j.textContent = "";
      const Me = zi();
      if (Z.disabled = h || !Ue || !Me || Ue.words !== Me.words || Ue.passphrase !== Me.passphrase, !Ue || Z.disabled) return;
      const dr = te("div", "hd-preview-box"), lr = te("p", "hd-preview-title");
      lr.append(te("span", "hd-account-index", Ye("hd.accountIndex", { account: 0 })), te("span", "", "hd.importPreviewTitle")), dr.append(lr, yO(Ue.accounts[0]), te("p", "hd-hint", "hd.btcTaprootInfo"), te("p", "hd-hint", "hd.importPreviewHint")), j.append(dr);
    }, Ep = () => {
      bt !== void 0 && clearTimeout(bt), bt = void 0, Ue = null, cr += 1, Ap();
      const Me = zi();
      if (!Me) return;
      const dr = cr, lr = g;
      bt = setTimeout(() => {
        if (bt = void 0, !(p || lr !== g || dr !== cr))
          try {
            const Zo = mw(Me.words, Me.passphrase);
            if (p || lr !== g || dr !== cr) return;
            Ue = { ...Me, accounts: Zo }, Ap();
          } catch (Zo) {
            b(() => i(Zo));
          }
      }, wO);
    }, $d = () => {
      se = hw(d), Bx(), Ep();
    };
    H(R, () => {
      d = R.value, $d();
    }), H(K.input, () => {
      a = K.input.value, Ep();
    }), $(Z, () => {
      const Me = zi();
      Z.disabled || !Me || !Ue || Ue.words !== Me.words || Ue.passphrase !== Me.passphrase || T(E.card, ce, G, { words: Me.words, passphrase: Me.passphrase, reviewedAccounts: Ue.accounts });
    }), $d(), oe(E.card, P), oe(E.card, z), oe(E.card, N), oe(E.card, M), oe(E.card, j), oe(E.card, te("p", "hd-hint", "hd.passkeyNote")), oe(E.card, G), oe(E.card, Z), oe(E.card, ce);
  };
  try {
    e.mode === "create" ? S() : O();
  } catch (E) {
    b(() => i(E));
  }
}), wx = `avibe-vault-setup:v1:${Pe.buildHash}:`, mO = `avibe-vault-setup-result:${Pe.buildHash}:`, bO = `avibe-vault-setup-error:${Pe.buildHash}:`, vO = 300 * 1e3, Nn = 300 * 1e3, bw = 30 * 1e3, xO = 8 * 1e3, kO = 5 * 1e3, SO = 1500, mp = 120 * 1e3, he = new qx();
let vw = !1, qn = null;
function _O(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return (t.locale === "en" || t.locale === "zh") && (t.theme === "light" || t.theme === "dark");
}
function gx(e) {
  if (!_O(e))
    throw new w("invalid_payload", "appearance must include locale and theme");
  return e;
}
function AO(e) {
  return e == null ? null : gx(e);
}
function Od(e) {
  const t = NE(e.locale);
  document.documentElement.setAttribute("data-theme", e.theme), t && KE();
}
function mx() {
  const e = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  return { locale: DE(), theme: e };
}
function En(e) {
  if (typeof e != "object" || e === null)
    throw new w("invalid_payload", "request payload must be an object");
  return e;
}
function bx(e, t) {
  if (e != null) {
    if (typeof e != "string") throw new w("invalid_payload", `${t} must be a string`);
    return e;
  }
}
function ke(e, t) {
  if (typeof e != "string" || e.length === 0)
    throw new w("invalid_payload", `${t} must be a non-empty string`);
  return e;
}
function bp(e, t) {
  if (typeof e != "object" || e === null) throw new w("invalid_payload", `${t} must be an object`);
  return e;
}
function EO(e) {
  const t = bp(e, "envelope");
  return {
    ciphertext: ke(t.ciphertext, "envelope.ciphertext"),
    nonce: ke(t.nonce, "envelope.nonce"),
    wrap_meta: ke(t.wrap_meta, "envelope.wrap_meta")
  };
}
function IO(e) {
  const t = bp(e, "material");
  return { name: ke(t.name, "material.name"), envelope: EO(t.envelope) };
}
function TO(e) {
  const t = e == null ? {} : En(e);
  return { wrapMeta: bx(t.wrapMeta, "wrapMeta") };
}
function vx(e) {
  const t = En(e), n = !!t.existingProtectedVault;
  if (n && t.rootMetadata !== void 0)
    throw new w("invalid_payload", "vault root metadata cannot be replaced during setup");
  const r = t.registrationSurface;
  if (r !== void 0 && r !== "top-level")
    throw new w("invalid_payload", "invalid setup registration surface");
  return {
    vaultUserHandle: ke(t.vaultUserHandle, "vaultUserHandle"),
    displayName: ke(t.displayName, "displayName"),
    existingProtectedVault: n,
    ...r === "top-level" ? { registrationSurface: r } : {},
    authzCreationOptions: t.authzCreationOptions,
    ...t.rootMetadata !== void 0 ? { rootMetadata: t.rootMetadata } : {},
    ...t.policy !== void 0 ? { policy: Rf(t.policy) } : {}
  };
}
function PO(e) {
  const t = En(e);
  return {
    wrapMeta: ke(t.wrapMeta, "wrapMeta"),
    ...t.policy !== void 0 ? { policy: Rf(t.policy) } : {},
    ...t.driftSuppressionHint !== void 0 ? { driftSuppressionHint: Dc(t.driftSuppressionHint) } : {}
  };
}
function OO(e) {
  const t = En(e);
  if (!Array.isArray(t.items) || t.items.length === 0)
    throw new w("invalid_payload", "approveRelease requires a non-empty items array");
  return { items: t.items.map((n) => $P(n, IO)) };
}
function Li() {
  const e = he.getPinnedParentOrigin();
  if (!e) return null;
  try {
    return new URL(e).host.toLowerCase();
  } catch {
    return null;
  }
}
function Ot(e) {
  he.emit("vault.diagnostic", e);
}
function Ni(e) {
  return e ?? qn ?? void 0;
}
function Di(e) {
  e && (qn && qn.expectedCopyId === e.expectedCopyId && qn.expectedRootSha256 === e.expectedRootSha256 && (qn = null), he.emit("vault.driftHintConsumed", {
    expectedCopyId: e.expectedCopyId,
    expectedRootSha256: e.expectedRootSha256
  }));
}
async function vp(e, t, n) {
  const r = new AbortController(), i = () => {
    if (!r.signal.aborted) {
      const s = e?.reason;
      r.abort(s instanceof Error ? s : new Error("operation-superseded"));
    }
  };
  e && (e.aborted ? i() : e.addEventListener("abort", i, { once: !0 }));
  const o = setTimeout(() => {
    r.signal.aborted || r.abort(new ni());
  }, Math.max(1, t));
  try {
    return await n(r.signal);
  } finally {
    clearTimeout(o), e?.removeEventListener("abort", i);
  }
}
function xx(e) {
  let t, n;
  if (typeof e.rawId == "string" && e.rawId.length > 0) {
    t = e.rawId;
    try {
      n = Y(e.rawId);
    } catch {
    }
  }
  let r;
  const i = e.response?.authenticatorData;
  if (typeof i == "string" && i.length > 0)
    try {
      const o = Y(i);
      r = o.byteLength >= 33 ? (o[32] & 4) !== 0 : !1;
    } catch {
      r = !1;
    }
  return {
    ...t !== void 0 ? { credentialId: t } : {},
    ...n !== void 0 ? { credentialIdBytes: n } : {},
    ...r !== void 0 ? { uv: r } : {}
  };
}
function kx() {
  if (typeof crypto.randomUUID == "function") return crypto.randomUUID();
  const e = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(e, (t) => t.toString(16).padStart(2, "0")).join("");
}
async function xw(e) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)));
}
function BO(e) {
  return new Promise((t, n) => {
    const r = () => {
      n(He(e));
    };
    if (e.aborted) {
      r();
      return;
    }
    e.addEventListener("abort", r, { once: !0 });
  });
}
function CO(e) {
  for (const t of e)
    if (t.aborted) return He(t);
  return new Error("operation-superseded");
}
function In(e) {
  const t = new AbortController(), n = [], r = (i) => {
    t.signal.aborted || t.abort(He(i));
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
async function kw(e) {
  const t = In(e.abortSignals);
  try {
    await Promise.race([
      cE(Vn(e.wrapMeta), et(), e.challenge, t.signal).catch((n) => {
        throw t.signal.aborted ? CO(e.abortSignals) : n;
      }),
      ...e.abortSignals.map((n) => BO(n))
    ]);
  } finally {
    t.cleanup();
  }
}
async function Bd(e) {
  await ut(async (t) => {
    const n = async (o, s) => {
      const a = In([t, ...e.abortSignal ? [e.abortSignal] : []]);
      try {
        let c = !1, d;
        try {
          d = await Kt(
            {
              prompt: Sw(e),
              wrapMeta: e.wrapMeta,
              passkey: e.passkey
            },
            a.signal,
            o,
            { onKeepOpen: e.keepOpen, knownTarget: s }
          );
        } catch (u) {
          if (e.passkey === "unlock" && !c) {
            const l = sr(u, e.wrapMeta);
            l && Ot(l);
          }
          throw u;
        }
        if (e.passkey === "unlock") {
          if (d.kind !== "unlock") throw new Error("authorization unlock result is missing");
          c = !0;
          const u = Ni();
          (await na({
            wrapMeta: e.wrapMeta,
            currentRpId: et(),
            assertion: {
              prfOutput: Y(d.prfOutput),
              prfSalt: Y(d.prfSalt),
              ...d.credentialId !== void 0 ? {
                credentialId: d.credentialId,
                credentialIdBytes: Y(d.credentialId)
              } : {},
              ...d.uv !== void 0 ? { uv: d.uv } : {}
            },
            abortSignal: a.signal,
            vaultHost: Li(),
            ...u ? { driftSuppressionHint: u } : {},
            onDiagnostic: Ot,
            ...e.policy ? { policy: e.policy } : {},
            ...e.onUnlocked ? { onCommitted: e.onUnlocked } : {}
          })).clearDriftSuppressionHint && Di(u);
        } else if (d.kind !== "confirmed")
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
        if (!xp(o)) throw o;
      }
    const i = e.authorizationWindow?.();
    if (i) {
      await n(i);
      return;
    }
    await Ke(Lv(Sw(e), "common.continue"), t, void 0, n);
  });
}
function Sw(e) {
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
function RO(e) {
  if ("kind" in e && e.kind === "protected-display")
    return {
      ...e,
      rows: e.rows.map(({ copyChallenge: n, ...r }) => ({ ...r, ...n ? { copyChallenge: J(n) } : {} }))
    };
  if ("kind" in e) return e;
  const t = SP(e.prompt);
  return lv(t), { ...e, prompt: t };
}
function $O(e) {
  const t = En(e);
  if (!t) throw new w("invalid_payload", "authorization request must be an object");
  if (t.kind === "protected-hd-wallet") return eO(t);
  if (t.kind === "protected-display") {
    for (const r of Object.keys(t))
      if (!["kind", "name", "rows", "wrapMeta", "notAfter"].includes(r)) throw new w("invalid_payload", "display request has unknown fields");
    if (!Array.isArray(t.rows) || t.rows.length < 1 || t.rows.length > gu)
      throw new w("invalid_payload", "display rows are invalid");
    if (t.notAfter !== void 0 && (typeof t.notAfter != "number" || !Number.isFinite(t.notAfter)))
      throw new w("invalid_payload", "display notAfter is invalid");
    return {
      kind: "protected-display",
      name: ke(t.name, "name"),
      wrapMeta: ke(t.wrapMeta, "wrapMeta"),
      ...t.notAfter !== void 0 ? { notAfter: t.notAfter } : {},
      rows: t.rows.map((r) => {
        const i = bp(r, "row");
        for (const o of Object.keys(i))
          if (!["label", "value", "fieldType", "copyChallenge"].includes(o)) throw new w("invalid_payload", "display row has unknown fields");
        if (typeof i.value != "string") throw new w("invalid_payload", "display value must be a string");
        if (i.fieldType !== void 0 && i.fieldType !== "secret" && i.fieldType !== "totp")
          throw new w("invalid_payload", "display fieldType must be secret or totp");
        return {
          ...i.label !== void 0 ? { label: ke(i.label, "row.label") } : {},
          value: i.value,
          ...i.fieldType !== void 0 ? { fieldType: i.fieldType } : {},
          ...i.copyChallenge !== void 0 ? { copyChallenge: Y(ke(i.copyChallenge, "row.copyChallenge")) } : {}
        };
      })
    };
  }
  if (t.kind === "signing-policy-downgrade") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new w("invalid_payload", "policy authorization request has unknown fields");
    return {
      kind: "signing-policy-downgrade",
      context: Mv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind === "standard-reveal") {
    if (Object.keys(t).length !== 2 || !Object.hasOwn(t, "context"))
      throw new w("invalid_payload", "standard reveal authorization request has unknown fields");
    return {
      kind: "standard-reveal",
      context: Fv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      })
    };
  }
  if (t.kind === "standard-upgrade") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new w("invalid_payload", "standard upgrade authorization request has unknown fields");
    return {
      kind: "standard-upgrade",
      context: qv(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: ow(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key") {
    const r = Object.hasOwn(t, "prfUnlock") ? ["kind", "context", "prfUnlock"] : ["kind", "context"];
    if (Object.keys(t).length !== r.length || !r.every((i) => Object.hasOwn(t, i)))
      throw new w("invalid_payload", "standard upgrade key authorization request has unknown fields");
    return {
      kind: "standard-upgrade-key",
      context: qb(t.context, {
        origin: window.location.origin,
        hostname: window.location.hostname
      }),
      ...Object.hasOwn(t, "prfUnlock") ? { prfUnlock: ow(t.prfUnlock) } : {}
    };
  }
  if (t.kind === "standard-upgrade-key-verify") {
    if (Object.keys(t).length !== 3 || !Object.hasOwn(t, "context") || !Object.hasOwn(t, "stagedEnvelope"))
      throw new w("invalid_payload", "standard upgrade key verify request has unknown fields");
    const r = Wb(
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
      throw new w("invalid_payload", "passkey rotate authorize request has unknown fields");
    if (t.keepOpen !== void 0 && t.keepOpen !== !0)
      throw new w("invalid_payload", "passkey rotate keepOpen is invalid");
    const i = hp(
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
    const r = ["kind", "rotationId", "vaultHost", "vaultUserHandle", "authzRegistrationOptions", "expiresAtMs"];
    if (Object.keys(t).length !== r.length || !r.every((s) => Object.hasOwn(t, s)))
      throw new w("invalid_payload", "passkey rotate create request has unknown fields");
    const i = ke(t.vaultHost, "vaultHost");
    if (i.length > 256 || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(i))
      throw new w("invalid_payload", "vaultHost is invalid");
    if (typeof t.expiresAtMs != "number" || !Number.isFinite(t.expiresAtMs))
      throw new w("invalid_payload", "expiresAtMs is invalid");
    if (t.expiresAtMs <= Date.now())
      throw new w("context_expired", "passkey rotation expired", !0);
    const o = rx({
      rotationId: t.rotationId,
      serverNonce: "0".repeat(32),
      vaultUserHandle: t.vaultUserHandle,
      authzRegistrationOptions: t.authzRegistrationOptions
    });
    try {
      Ef({
        rpId: et(),
        vaultUserHandle: o.vaultUserHandle,
        displayName: "Avibe Vault",
        authzCreationOptions: o.authzRegistrationOptions
      });
    } catch {
      throw new w("invalid_payload", "passkey rotation registration options are invalid");
    }
    return {
      kind: "passkey-rotate-create",
      rotationId: o.rotationId,
      vaultHost: i,
      vaultUserHandle: o.vaultUserHandle,
      authzRegistrationOptions: o.authzRegistrationOptions,
      expiresAtMs: t.expiresAtMs
    };
  }
  if (t.kind === "passkey-rotate-verify") {
    const r = ["kind", "context", "stagedNewWrapMeta", "sampleRecord"];
    if (Object.keys(t).length !== r.length || !r.every((o) => Object.hasOwn(t, o)))
      throw new w("invalid_payload", "passkey rotate verify request has unknown fields");
    const i = yp(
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
  if (t.kind !== void 0) throw new w("invalid_payload", "authorization request kind is invalid");
  const n = t.passkey;
  if (n !== "none" && n !== "unlock" && n !== "uv")
    throw new w("invalid_payload", "authorization passkey requirement is invalid");
  if (t.keepOpen !== void 0 && t.keepOpen !== !0) throw new w("invalid_payload", "authorization keepOpen is invalid");
  return lv(t.prompt), {
    prompt: EP(t.prompt),
    wrapMeta: ke(t.wrapMeta, "wrapMeta"),
    passkey: n,
    ...t.keepOpen === !0 ? { keepOpen: !0 } : {}
  };
}
function HO(e) {
  return $w("authorize", e, mx());
}
function UO(e, t) {
  const n = En(e);
  if (!n) throw new w("authorization_result_invalid", "authorization result is invalid");
  if ("kind" in t) {
    if (t.kind === "protected-hd-wallet") return rd(n, t);
    if (t.kind === "protected-display") {
      if (n.kind !== "displayed" || Object.keys(n).length !== 1) throw new w("authorization_result_invalid", "display result is invalid");
      return { kind: "displayed" };
    }
    if (t.kind === "signing-policy-downgrade" || t.kind === "standard-reveal") {
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new w("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade" || t.kind === "standard-upgrade-key") {
      if (t.prfUnlock) {
        if (n.kind !== "standard-upgrade-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
          throw new w("authorization_result_invalid", "authorization result kind is invalid");
        return {
          kind: "standard-upgrade-unlock",
          assertion: n.assertion,
          prfOutput: ke(n.prfOutput, "result.prfOutput"),
          prfSalt: ke(n.prfSalt, "result.prfSalt")
        };
      }
      if (n.kind !== "assertion" || !Object.hasOwn(n, "assertion") || Object.keys(n).length !== 2)
        throw new w("authorization_result_invalid", "authorization result kind is invalid");
      return { kind: "assertion", assertion: n.assertion };
    }
    if (t.kind === "standard-upgrade-key-verify") {
      if (n.kind !== "unlock" || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).some((r) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv"].includes(r)))
        throw new w("authorization_result_invalid", "authorization result kind is invalid");
      if (n.uv !== void 0 && typeof n.uv != "boolean")
        throw new w("authorization_result_invalid", "authorization result uv is invalid");
      return {
        kind: "unlock",
        prfOutput: ke(n.prfOutput, "result.prfOutput"),
        prfSalt: ke(n.prfSalt, "result.prfSalt"),
        ...n.credentialId !== void 0 ? { credentialId: ke(n.credentialId, "result.credentialId") } : {},
        ...n.uv !== void 0 ? { uv: n.uv } : {}
      };
    }
    if (t.kind === "passkey-rotate-authorize" || t.kind === "passkey-rotate-verify") {
      if (n.kind !== "passkey-rotate-unlock" || !Object.hasOwn(n, "assertion") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 4)
        throw new w("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-unlock",
        assertion: n.assertion,
        prfOutput: ke(n.prfOutput, "result.prfOutput"),
        prfSalt: ke(n.prfSalt, "result.prfSalt")
      };
    }
    if (t.kind === "passkey-rotate-create") {
      if (n.kind !== "passkey-rotate-created" || !Object.hasOwn(n, "credentialId") || !Object.hasOwn(n, "registration") || !Object.hasOwn(n, "prfOutput") || !Object.hasOwn(n, "prfSalt") || Object.keys(n).length !== 5 || typeof n.registration != "object" || n.registration === null)
        throw new w("authorization_result_invalid", "authorization result kind is invalid");
      return {
        kind: "passkey-rotate-created",
        credentialId: ke(n.credentialId, "result.credentialId"),
        registration: n.registration,
        prfOutput: ke(n.prfOutput, "result.prfOutput"),
        prfSalt: ke(n.prfSalt, "result.prfSalt")
      };
    }
    throw new w("authorization_result_invalid", "authorization request kind is invalid");
  }
  if (n.kind === "confirmed") return { kind: "confirmed" };
  if (n.kind === "unlock") {
    if (Object.keys(n).some((r) => !["kind", "prfOutput", "prfSalt", "credentialId", "uv"].includes(r)))
      throw new w("authorization_result_invalid", "authorization result kind is invalid");
    if (n.uv !== void 0 && typeof n.uv != "boolean")
      throw new w("authorization_result_invalid", "authorization result uv is invalid");
    return {
      kind: "unlock",
      prfOutput: ke(n.prfOutput, "result.prfOutput"),
      prfSalt: ke(n.prfSalt, "result.prfSalt"),
      ...n.credentialId !== void 0 ? { credentialId: ke(n.credentialId, "result.credentialId") } : {},
      ...n.uv !== void 0 ? { uv: n.uv } : {}
    };
  }
  throw new w("authorization_result_invalid", "authorization result kind is invalid");
}
function Kt(e, t, n, r = {}) {
  const { onKeepOpen: i, knownTarget: o, onPosted: s } = r;
  ps(t);
  const a = !!i && (!("kind" in e) || e.kind === "passkey-rotate-authorize"), c = "kind" in e && e.kind === "protected-hd-wallet" ? e : void 0, d = "kind" in e && e.kind === "standard-reveal" ? e : void 0, u = "kind" in e && e.kind === "standard-upgrade" ? e : void 0, l = "kind" in e && e.kind === "standard-upgrade-key" ? e : void 0, f = "kind" in e && e.kind === "standard-upgrade-key-verify" ? e : void 0, p = "kind" in e && e.kind === "passkey-rotate-authorize" ? e : void 0, h = "kind" in e && e.kind === "passkey-rotate-create" ? e : void 0, g = "kind" in e && e.kind === "passkey-rotate-verify" ? e : void 0;
  if (c && Oi(c), d && xn(d.context), u && rn(u.context), l && tt(l.context.expiresAt), f && tt(f.context.expiresAt, Date.now(), 33e4), p && Dt(p.context.expiresAt), h && (!Number.isFinite(h.expiresAtMs) || h.expiresAtMs <= Date.now()))
    throw new w("context_expired", "passkey rotation expired", !0);
  g && Dt(g.context.expiresAt);
  const y = n ?? kx(), m = `avibe-vault-authorization-${y}`;
  return new Promise((b, x) => {
    let k = null, _ = !1, $ = null, H = null, L = null, C = null;
    const D = () => v(() => x(He(t))), F = () => v(() => x(new w("authorization_cancelled", "requesting sandbox was unloaded", !0))), T = () => new w("authorization_window_closed", "authorization window was closed", !0), I = (A) => {
      k = A, H = setInterval(() => {
        !A.closed || L || (L = setTimeout(() => v(() => x(T())), 2500));
      }, 500);
    }, S = (A) => {
      if (A.origin !== window.location.origin) return;
      const O = A.data;
      if (!(!O || O.id !== y || !to(O.build)) && (!k && n && O.type === "authorization-ready" && A.source && (C && clearTimeout(C), C = null, I(A.source)), A.source === k))
        if (O.type === "authorization-ready") {
          C && clearTimeout(C), C = null;
          try {
            const E = a && (!("kind" in e) || e.kind === "passkey-rotate-authorize") ? { ...e, keepOpen: !0 } : e;
            k?.postMessage(
              {
                type: "authorization-request",
                build: Pe,
                id: y,
                request: RO(E)
              },
              window.location.origin
            ), s?.();
          } catch (E) {
            v(() => x(E));
          }
        } else if (O.type === "authorization-approved")
          try {
            const E = UO(O.result, e);
            if (a && i) {
              const P = k, B = {
                id: y,
                target: P,
                isOpen: () => !P.closed,
                dismiss: () => {
                  try {
                    P.closed || P.postMessage({ type: "authorization-dismiss", build: Pe, id: y }, window.location.origin);
                  } catch {
                  }
                }
              };
              v(() => {
                i(B), b(E);
              }, !0);
            } else v(() => b(E));
          } catch (E) {
            v(() => x(E));
          }
        else O.type === "authorization-error" && v(() => x(new w(O.code, O.message, !!O.retryable)));
    }, v = (A, O = !1) => {
      if (!_) {
        _ = !0, $ && clearTimeout($), H && clearInterval(H), L && clearTimeout(L), C && clearTimeout(C), window.removeEventListener("message", S), window.removeEventListener("pagehide", F), t?.removeEventListener("abort", D);
        try {
          !O && k && !k.closed && k.close();
        } catch {
        }
        A();
      }
    };
    if (window.addEventListener("message", S), window.addEventListener("pagehide", F, { once: !0 }), n && o) {
      if (o.closed) {
        v(() => x(T()));
        return;
      }
      I(o), C = setTimeout(() => v(() => x(T())), bw);
    } else if (n)
      C = setTimeout(() => v(() => x(T())), bw);
    else {
      const A = window.open(HO(y), m, "popup,width=520,height=760");
      if (!A) {
        v(() => x(new w("authorization_popup_blocked", "authorization window was blocked", !0)));
        return;
      }
      A.focus(), I(A);
    }
    if ($ = setTimeout(
      () => v(() => x(new w("authorization_window_timeout", "authorization window timed out", !0))),
      c ? Oi(c) : d ? Math.min(Nn, xn(d.context)) : u ? Math.min(Nn, rn(u.context)) : l ? Math.min(Nn, tt(l.context.expiresAt)) : f ? Math.min(Nn, tt(f.context.expiresAt, Date.now(), 33e4)) : p ? Math.min(Nn, Dt(p.context.expiresAt)) : h ? Math.min(Nn, Math.max(1, h.expiresAtMs - Date.now())) : g ? Math.min(Nn, Dt(g.context.expiresAt)) : Nn
    ), t) {
      if (t.aborted) {
        D();
        return;
      }
      t.addEventListener("abort", D, { once: !0 });
    }
  });
}
function LO(e) {
  return e === 0 ? "context.oneTime" : e % 60 === 0 ? Ye("context.minutes", { count: e / 60 }) : Ye("context.seconds", { count: e });
}
function Gs(e, t, n = "access") {
  const r = [];
  e.sessionLabel && r.push({ label: "context.session", value: $e(e.sessionLabel) }), e.command && r.push({ label: "context.command", value: $e(e.command), variant: "command" }), e.egress && r.push({ label: n === "sign" ? "context.signReturns" : "context.egress", value: $e(e.egress) });
  const i = [
    ...e.source?.env?.map((o) => $e(`${Q(n === "sign" ? "context.sourceRequestedName" : "context.sourceEnv")}: ${o}`)) ?? [],
    ...e.source?.tags?.map((o) => $e(`${Q("context.sourceTag")}: ${o}`)) ?? [],
    ...e.source?.skills?.map((o) => $e(`${Q("context.sourceSkill")}: ${o}`)) ?? []
  ];
  return i.length > 0 && r.push({ label: "context.source", values: i, variant: "chips" }), t?.agentFingerprint && r.push({ label: "context.agent", value: $e(t.agentFingerprint), variant: "mono" }), t?.grantId && r.push({ label: "context.grant", value: $e(t.grantId), variant: "mono" }), e.grantTtlSeconds !== void 0 && r.push({ label: "context.agentAccess", value: LO(e.grantTtlSeconds) }), r.push({
    label: "context.secrets",
    values: e.secrets.map(
      (o) => $e(`${o.name} · ${Q(o.kind === "static" ? "context.kindStatic" : "context.kindKeypair")}`)
    ),
    variant: "chips",
    tone: "warning"
  }), { rows: r };
}
function xp(e) {
  return e instanceof w && e.code === "authorization_window_closed";
}
async function NO(e, t, n, r) {
  let i = !1;
  const o = () => {
    i = !0, r();
  }, s = (a) => i && (a instanceof w && (a.code === "authorization_window_closed" || a.code === "authorization_window_timeout") || a instanceof Error && a.message === "operation-superseded");
  if (!(t?.isOpen() && await ut(async (c) => {
    const d = In([c, n]);
    try {
      return await Kt(e, d.signal, t.id, { knownTarget: t.target, onPosted: o }), !0;
    } catch (u) {
      if (s(u)) return !0;
      if (i || !xp(u)) throw u;
      return !1;
    } finally {
      d.cleanup();
    }
  })))
    try {
      await ut(async (a) => {
        const c = In([a, n]);
        try {
          await Ke(
            { title: "reveal.openWindowTitle", subtitle: $e(e.name), body: e.rows.length === 1 ? "reveal.openWindowBodyOne" : "reveal.openWindowBody", confirmLabel: "reveal.openWindow" },
            c.signal,
            void 0,
            async () => {
              try {
                await Kt(e, c.signal, void 0, { onPosted: o });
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
function DO(e) {
  return e instanceof Error && e.message === "vault-locked";
}
function zO(e) {
  return e instanceof Error && e.message === "vault-operation-aborted";
}
function Sx(e, t) {
  return DO(e) ? !0 : zO(e) && Mt(t).state === "locked";
}
async function MO(e, t = rt(), n) {
  const r = Ni();
  (await vp(
    n,
    mp,
    (o) => r0({
      wrapMeta: e,
      currentRpId: et(),
      policy: t,
      abortSignal: o,
      vaultHost: Li(),
      ...r ? { driftSuppressionHint: r } : {},
      onDiagnostic: Ot
    })
  )).clearDriftSuppressionHint && Di(r);
}
async function KO(e, t = rt()) {
  await ut((n) => MO(e, t, n));
}
async function kp(e) {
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
    throw e.abortSignal ? (t?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), t?.release()) : Mt(e.wrapMeta).state === "unlocked" && Et({ broadcast: !0, reason: "manual-lock" }), n;
  } finally {
    e.onUnlocked || t?.release();
  }
}
async function FO(e, t) {
  if (Mt(e).state !== "unlocked") {
    if (!e) throw new Error("vault-locked");
    await KO(e);
  }
  return await Ri(t, { renewOnSuccess: !0, ...e ? { expectedWrapMeta: e } : {} });
}
async function _x(e) {
  const t = Mt(e.bindRoot ? void 0 : e.wrapMeta).state, n = rt(), r = Nv({ tier: e.tier, vaultState: t, policy: n });
  let i = !1, o;
  const s = async () => {
    const c = e.bindRoot ? Vo(e.wrapMeta) : void 0;
    try {
      await kp({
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
    let u = !1;
    try {
      o?.assertCurrent();
      const l = await Ri(
        async (f, p, h) => {
          const g = await e.buildPrompt(f, p, h);
          return r.confirm && !d && (await Bd({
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
      return u = !0, l;
    } catch (l) {
      throw !e.bindRoot && i && !u && Mt().state === "unlocked" && Et({ broadcast: !0, reason: "manual-lock" }), l;
    }
  };
  try {
    return r.passkey === "unlock" ? (await s(), await a("none", !0)) : await a(r.passkey === "uv" ? "uv" : "none");
  } catch (c) {
    if (!e.bindRoot && r.passkey !== "unlock" && Sx(c, e.wrapMeta))
      return await s(), await a("none", !0);
    throw e.bindRoot && o?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), c;
  } finally {
    o?.release();
  }
}
function Ce(e, t) {
  if (e instanceof w) return e;
  if (e instanceof Ee) return new w(e.code, e.message, e.retryable);
  if (e instanceof ft) return new w("passkey_prf_weak_key", e.message, !1);
  if (vd(e)) return new w("passkey_cancelled", "passkey-cancelled", !0);
  const n = e instanceof Error ? e.message : t;
  switch (n) {
    case "passkey-cancelled":
      return new w("passkey_cancelled", n, !0);
    case "passkey-timeout":
      return new w("passkey_timeout", n, !0);
    case "passkey-transport-error":
      return new w("passkey_transport_error", n, !0);
    case "passkey-prf-unavailable":
      return new w("passkey_prf_unavailable", n);
    case "passkey-prf-weak-key":
      return new w("passkey_prf_weak_key", n);
    case "passkey-uv-missing":
      return new w("passkey_uv_missing", n);
    case "passkey-wrong-credential":
      return new w("passkey_wrong_credential", n);
    case "passkey-unwrap-failed-legacy":
      return new w("passkey_unwrap_failed_legacy", n);
    case "passkey-copy-auth-failed":
      return new w("passkey_copy_auth_failed", n);
    case "staged-passkey-unwrap-failed":
      return new w("staged_passkey_unwrap_failed", n);
    case "vault-root-corrupted":
      return new w("vault_root_corrupted", n);
    case "passkey-not-configured":
      return new w("passkey_not_configured", n);
    case "passkey-multiple-not-supported":
      return new w("passkey_multiple_not_supported", n);
    case "vault-operation-aborted":
      return new w("vault_operation_aborted", n, !0);
    default:
      return new w(t, n);
  }
}
function jO(e) {
  return J(new TextEncoder().encode(JSON.stringify(e))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function VO(e) {
  return vx(JSON.parse(new TextDecoder().decode(Y(e))));
}
function qO(e, t) {
  return $w("setup", e, mx(), { req: jO(t) });
}
function El(e) {
  const t = En(e);
  return {
    credentialId: ke(t.credentialId, "credentialId"),
    ...t.authzRegistration !== void 0 ? { authzRegistration: t.authzRegistration } : {}
  };
}
function Cd(e) {
  return `${mO}${e}`;
}
function Rd(e) {
  return `${bO}${e}`;
}
function _w(e) {
  try {
    localStorage.removeItem(Cd(e)), localStorage.removeItem(Rd(e));
  } catch {
  }
}
function WO(e, t) {
  try {
    localStorage.setItem(Cd(e), JSON.stringify({ build: Pe, result: t })), localStorage.removeItem(Rd(e));
  } catch {
  }
}
function GO(e, t) {
  try {
    localStorage.setItem(
      Rd(e),
      JSON.stringify({ build: Pe, code: t.code, message: t.message, retryable: t.retryable })
    ), localStorage.removeItem(Cd(e));
  } catch {
  }
}
function Ax(e) {
  if (window.self === window.top)
    return Of({
      rpId: et(),
      vaultUserHandle: e.vaultUserHandle,
      displayName: e.displayName,
      authzCreationOptions: e.authzCreationOptions
    });
  const t = kx(), n = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${wx}${t}`);
  let r = null;
  return _w(t), new Promise((i, o) => {
    let s = !1, a = null, c = null, d = null;
    const u = () => l(() => o(new w("setup_window_closed", "requesting sandbox was unloaded", !0))), l = (g) => {
      if (!s) {
        s = !0, a && clearTimeout(a), c && clearInterval(c), d && clearTimeout(d), window.removeEventListener("visibilitychange", p), window.removeEventListener("focus", p), window.removeEventListener("storage", p), window.removeEventListener("message", h), window.removeEventListener("pagehide", u), n?.close(), _w(t);
        try {
          r?.close();
        } catch {
        }
        g();
      }
    }, f = () => {
      let g = null, y = null;
      try {
        g = localStorage.getItem(Cd(t)), y = localStorage.getItem(Rd(t));
      } catch {
        return !1;
      }
      if (g) {
        try {
          const m = En(JSON.parse(g));
          if (!to(m.build)) throw new w("sandbox_build_mismatch");
          const b = El(m.result);
          l(() => i(b));
        } catch (m) {
          const b = m instanceof Error ? m.message : "stored setup result is invalid";
          l(() => o(new w("setup_storage_invalid", b)));
        }
        return !0;
      }
      if (y) {
        try {
          const m = En(JSON.parse(y));
          if (!to(m.build)) throw new w("sandbox_build_mismatch");
          l(
            () => o(new w(ke(m.code, "code"), bx(m.message, "message"), !!m.retryable))
          );
        } catch (m) {
          const b = m instanceof Error ? m.message : "stored setup error is invalid";
          l(() => o(new w("setup_storage_invalid", b)));
        }
        return !0;
      }
      return !1;
    }, p = () => {
      f();
    }, h = (g) => {
      if (g.origin !== window.location.origin || g.source !== r) return;
      const y = g.data;
      !y || y.id !== t || !to(y.build) || (y.type === "setup-created" ? l(() => i(El(y.result))) : y.type === "setup-error" && l(() => o(new w(y.code, y.message, !!y.retryable))));
    };
    if (a = setTimeout(() => {
      f() || l(() => o(new w("setup_window_timeout", "setup window timed out", !0)));
    }, vO), c = setInterval(() => {
      !r?.closed || d || f() || (d = setTimeout(() => {
        f() || l(() => o(new w("setup_window_closed", "setup window was closed", !0)));
      }, 2500));
    }, 500), n && (n.onmessage = (g) => {
      const y = g.data;
      !y || y.id !== t || !to(y.build) || (y.type === "setup-created" ? l(() => i(El(y.result))) : y.type === "setup-error" && l(() => o(new w(y.code, y.message, !!y.retryable))));
    }), window.addEventListener("visibilitychange", p), window.addEventListener("focus", p), window.addEventListener("storage", p), window.addEventListener("message", h), window.addEventListener("pagehide", u, { once: !0 }), r = window.open(qO(t, e), "avibe-vault-setup", "popup,width=440,height=620"), !r) {
      l(() => o(new w("setup_popup_blocked", "setup window was blocked", !0)));
      return;
    }
    r.focus();
  });
}
function He(e) {
  const t = e.reason;
  return t instanceof Error ? t : new Error("operation-superseded");
}
function ps(e) {
  if (e?.aborted) throw He(e);
}
function Ex() {
  const e = window.navigator ?? globalThis.navigator;
  return e ? /iP(?:hone|ad|od)/.test(e.userAgent) || e.platform === "MacIntel" && e.maxTouchPoints > 1 : !1;
}
function Aw(e) {
  return Ex() && xb(e);
}
async function Ix(e, t, n, r, i = rt()) {
  const o = fo();
  let s = fo();
  for (; Te(s, o); )
    s.fill(0), s = fo();
  let a, c, d;
  try {
    ps(r);
    const u = await Bo(
      [{ credentialId: n.credentialId, prfSalt: o }],
      t,
      r,
      { probeSalt: s, checkWeakKey: !0 }
    );
    a = u.prfOutput, c = u.probeOutput, ps(r), d = Q_();
    const l = await jm(d, [{ kind: "passkey", prfOutput: a, prfSalt: o, credentialId: n.credentialId }]);
    ps(r);
    let f = qm(l, {
      rpId: t,
      vaultUserHandle: e.vaultUserHandle
    });
    e.rootMetadata && (f = Zm(f, await Gm(d, e.rootMetadata, f)), ps(r));
    const p = Hb({
      vmk: d,
      wrapMeta: f,
      freshSetup: !e.existingProtectedVault,
      scopeId: PE(e.vaultUserHandle),
      policy: i
    });
    return d = void 0, {
      wrapMeta: f,
      rpId: t,
      credentialId: n.credentialId,
      state: p.state,
      expiresAt: p.expiresAt,
      ...n.authzRegistration ? { authzRegistration: n.authzRegistration } : {}
    };
  } catch (u) {
    const l = sr(u, void 0, 1);
    throw l && Ot(l), u;
  } finally {
    a?.fill(0), c?.fill(0), o.fill(0), s.fill(0), d?.fill(0);
  }
}
function ZO(e, t, n) {
  return ut((r) => {
    const i = Ho(
      "setup.title",
      "setup.subtitle",
      "setup.iframeBody"
    ), o = Ut("setup.createPasskey"), s = qc("setup.ready");
    return oe(i.card, o), oe(i.card, s), new Promise((a, c) => {
      let d = !1, u = "create", l = null, f = e.registrationSurface === "top-level";
      const p = (_) => {
        d || (d = !0, r.removeEventListener("abort", y), _d(), _());
      }, h = (_) => {
        p(() => c(_));
      }, g = (_) => {
        d || (u = "create", l = null, ne(o, "setup.createPasskey"), o.disabled = !1, ne(s, _));
      }, y = () => {
        h(He(r));
      }, m = (_) => {
        if (_ instanceof w && _.code === "setup_popup_blocked") {
          g("setup.popupBlocked");
          return;
        }
        h(_);
      }, b = () => {
        f = !0, o.disabled = !0, ne(s, "setup.popupPrompt");
        let _;
        try {
          _ = Ax(e);
        } catch ($) {
          m($);
          return;
        }
        _.then(
          ($) => {
            d || (l = $, u = "finish", ne(o, "setup.finish"), o.disabled = !1, ne(s, "setup.createdFinish"));
          },
          ($) => {
            m($);
          }
        );
      }, x = (_) => {
        o.disabled = !0, ne(s, "setup.passkeyPrompt"), Ix(e, t, _, r, n).then(
          ($) => p(() => a($)),
          ($) => h($)
        );
      }, k = () => {
        o.disabled = !0, ne(s, "setup.passkeyPrompt");
        let _;
        try {
          _ = Of({
            rpId: t,
            vaultUserHandle: e.vaultUserHandle,
            displayName: e.displayName,
            authzCreationOptions: e.authzCreationOptions
          });
        } catch ($) {
          if (Aw($)) {
            b();
            return;
          }
          h($);
          return;
        }
        _.then(
          ($) => x($),
          ($) => {
            if (Aw($)) {
              b();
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
          if (u === "finish" && l) {
            x(l);
            return;
          }
          if (f) {
            b();
            return;
          }
          k();
        }
      });
    });
  });
}
async function YO(e) {
  const t = vx(e);
  try {
    const n = et(), r = t.policy ?? rt(), i = window.self !== window.top ? await ZO(t, n, r) : await Ix(t, n, await Ax(t), void 0, r), o = t.policy ? $f(r) : rt();
    return { ...i, policy: o };
  } catch (n) {
    throw Ce(n, "setup_failed");
  }
}
async function XO(e) {
  const t = PO(e), n = Ni(t.driftSuppressionHint);
  try {
    const r = et(), i = t.policy ?? rt(), o = await ut(async (a) => {
      let c;
      if (await Ke(
        {
          title: "unlock.sessionTitle",
          subtitle: Ye("unlock.sessionSubtitle", {
            minutes: i.windowSeconds / 60
          }),
          body: "unlock.sessionBody",
          confirmLabel: "common.continue"
        },
        a,
        void 0,
        async () => {
          c = await vp(
            a,
            mp,
            (d) => r0({
              wrapMeta: t.wrapMeta,
              currentRpId: r,
              abortSignal: d,
              policy: i,
              vaultHost: Li(),
              ...n ? { driftSuppressionHint: n } : {},
              onDiagnostic: Ot
            })
          );
        }
      ), !c) throw new Error("vault unlock did not complete");
      return c;
    });
    o.clearDriftSuppressionHint && Di(n);
    const s = t.policy ? $f(i) : rt();
    return {
      state: o.state,
      rpId: o.rpId,
      expiresAt: o.expiresAt,
      policy: s,
      ...o.copySwitched ? { copySwitched: !0 } : {},
      ...o.clearDriftSuppressionHint ? { clearDriftSuppressionHint: !0 } : {},
      ...o.clearDriftSuppressionHint && n ? { driftHintConsumed: n } : {}
    };
  } catch (r) {
    throw Ce(r, "unlock_failed");
  }
}
async function JO(e) {
  const t = MI(e);
  t.wrapMeta && Lf(t.wrapMeta);
  try {
    if (t.kind === "static" && !rt().parentValueSealAllowed)
      throw new w("parent_value_seal_disabled", "parent-value sealing is disabled by policy");
    return await FO(t.wrapMeta, async (n, r) => ({ ...t.kind === "static" ? await CP({ name: t.name, value: t.value, vmk: n, wrapMeta: r }) : await RP({ name: t.name, curve: t.curve, vmk: n, wrapMeta: r }), establishingVmk: Wl() }));
  } catch (n) {
    throw Ce(n, "seal_failed");
  }
}
async function QO(e, t) {
  try {
    const n = px(e), r = t.takeAuthorizationWindow();
    if (!r) throw new w("invalid_payload", "sealHdWallet requires a parent-opened authorization window");
    const i = Vo(n.wrapMeta, { surviveAutoLock: !0 });
    let o = !1;
    const s = { ...n, kind: "protected-hd-wallet", deadlineAt: Date.now() + fx };
    try {
      const a = await ut(async (c) => {
        const d = In([c, i.signal]);
        try {
          i.assertCurrent();
          const u = await Kt(s, d.signal, r);
          i.assertCurrent();
          const l = rd(u, s);
          if (i.assertCurrent(), l.matchedCopyId !== void 0 && l.copyCount !== void 0) {
            const f = Ni(), p = Bf({
              wrapMeta: n.wrapMeta,
              matchedCopyId: l.matchedCopyId,
              copyCount: l.copyCount,
              vaultHost: Li(),
              ...f ? { driftSuppressionHint: f } : {}
            });
            p.diagnostic && Ot(p.diagnostic), p.clearDriftSuppressionHint && Di(f);
          }
          return { envelope: l.envelope, accounts: l.accounts, expectedAccount0: l.expectedAccount0, establishingVmk: i.freshSetup };
        } finally {
          d.cleanup();
        }
      });
      return o = !0, a;
    } finally {
      i.release({ completed: o });
    }
  } catch (n) {
    const r = sr(n, e?.wrapMeta);
    throw r && Ot(r), Ce(n, "seal_hd_failed");
  }
}
async function e4(e, t) {
  const n = M8(e);
  let r, i = !1;
  try {
    const o = n.items.map((l) => {
      const f = _t(l.material.envelope);
      if (!cp(f.recordMetadata)) throw new Error("only static protected records can be revealed as plaintext");
      return vf({ context: l.context, expectedPurpose: "reveal", secret: { name: l.material.name, kind: "static" } }), { item: l, ...f };
    }), s = o[0].vmkWrapMeta;
    if (o.some((l) => l.vmkWrapMeta !== s)) throw new w("invalid_payload", "reveal items must share one VMK context");
    const a = n.items.map((l) => l.context), c = (l) => {
      const { secrets: f, ...p } = l.display;
      return le(p);
    };
    if (a.some((l) => c(l) !== c(a[0])))
      throw new w("invalid_payload", "reveal items must share one request display");
    const d = { ...a[0].display, secrets: a.flatMap((l) => l.display.secrets) }, u = (l) => {
      for (const f of n.items)
        Lc({ context: f.context, rootMetadata: l, expectedPurpose: "reveal" }), cx(f);
    };
    return await _x({
      tier: "R2",
      wrapMeta: s,
      bindRoot: !0,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      keepOpen: (l) => {
        r?.dismiss(), r = l;
      },
      lockedPrompt: {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: $e(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Gs(d),
        label: "common.continue"
      },
      buildPrompt: async (l, f) => (u(await Ti(f, l)), Po(a), {
        title: n.items.length > 1 ? "reveal.showSecretTitle" : "reveal.showConfirmTitle",
        subtitle: $e(n.secret),
        body: n.items.length > 1 ? "reveal.confirmSecretBody" : "reveal.confirmBody",
        details: Gs(d),
        challenge: await xw(a.map((p) => bd(p)).join(`
`)),
        label: "common.continue"
      }),
      operation: async (l, f, p) => {
        const h = await Ti(f, l);
        p.assertCurrent(), u(h), Po(a);
        const g = [];
        try {
          for (const k of o)
            g.push(await vn(k.sealed, l, Xr(k.item.material.name, k.recordMetadata))), p.assertCurrent();
          u(h), await Ns(a), p.assertCurrent(), u(h);
          const y = r;
          r = void 0;
          const m = rt().strictApprovals, b = [];
          for (const [k, _] of o.entries()) {
            const $ = _.item.field ?? n.defaultFieldLabel;
            b.push({
              ...$ !== void 0 ? { label: $ } : {},
              value: new TextDecoder().decode(g[k]),
              ..._.item.fieldType !== void 0 ? { fieldType: _.item.fieldType } : {},
              ...m ? { copyChallenge: await xw(`reveal-copy:${_.item.context.requestId}:${_.item.material.name}`) } : {}
            });
          }
          const x = Mt().expiresAt;
          await NO({ kind: "protected-display", name: n.secret, rows: b, wrapMeta: f, ...x !== void 0 ? { notAfter: x } : {} }, y, p.signal, () => {
            i = !0;
          });
        } finally {
          for (const y of g) y.fill(0);
        }
        return { completed: !0 };
      }
    });
  } catch (o) {
    if (i && o instanceof Error && ["vault-operation-aborted", "operation-superseded"].includes(o.message)) return { completed: !0 };
    throw Ce(o, "reveal_failed");
  } finally {
    r?.dismiss();
  }
}
async function t4(e, t) {
  try {
    const n = kP(e), { request: r, unpacked: { vmkWrapMeta: i } } = n, o = (s) => {
      const a = r.context.display.sessionLabel;
      if (!s.review && s.display === void 0) throw new w("invalid_payload", "signing request has no reviewable content");
      return {
        title: "sign.title",
        subtitle: $e(r.material.name),
        ...s.review ? { review: s.review, ...a ? { reviewSession: a } : {} } : { body: $e(s.display ?? "") },
        details: Gs(r.context.display, void 0, "sign"),
        label: "sign.confirm"
      };
    };
    if (n.hd || Zr(r.signingContext)) {
      const s = !rt().strictApprovals;
      let a, c;
      try {
        if (Mt().state !== "unlocked") {
          const d = Vo(i);
          try {
            await kp({
              title: n.hd ? "hd.unlockTitle" : "unlock.sessionTitle",
              subtitle: $e(r.material.name),
              body: s ? n.hd ? "hd.unlockBody" : "sign.unlockBody" : n.hd ? "hd.unlockBodyStrict" : "unlock.sessionBody",
              label: "common.continue",
              wrapMeta: i,
              policy: rt(),
              abortSignal: d.signal,
              onUnlocked: (u) => {
                a = u;
              },
              ...s ? { keepOpen: (u) => {
                c = u;
              } } : {},
              parentSurface: t.latestSurface,
              authorizationWindow: t.takeAuthorizationWindow
            });
          } finally {
            d.release();
          }
        }
        return a?.assertCurrent(), await Ri(async (d, u, l) => {
          const f = await Vy(n, d, u);
          l.assertCurrent();
          const p = s && a !== void 0 && c !== void 0, h = c;
          return c = void 0, await Bd({
            ...o(f),
            wrapMeta: u,
            ...p && h ? { passkey: "none", keptWindow: h } : { passkey: "uv", challenge: new Uint8Array(n.challenge), authorizationWindow: t.takeAuthorizationWindow },
            abortSignal: l.signal,
            parentSurface: t.latestSurface
          }), p && a.assertCurrent(), l.assertCurrent(), qy(n, d, u, l.assertCurrent);
        }, { renewOnSuccess: !1, expectedWrapMeta: i, beforeSuccess: () => Ns([r.context]) });
      } catch (d) {
        throw a?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), d;
      } finally {
        c?.dismiss(), a?.release();
      }
    }
    return await _x({
      tier: "R3",
      wrapMeta: i,
      parentSurface: t.latestSurface,
      authorizationWindow: t.takeAuthorizationWindow,
      lockedPrompt: o(n.verified),
      // Shown only after the daemon signature, expiry and replay state are
      // verified with the vault key, from content re-derived at that moment.
      buildPrompt: async (s, a) => ({
        ...o(await Vy(n, s, a)),
        challenge: new Uint8Array(n.challenge)
      }),
      operation: (s, a) => qy(n, s, a),
      beforeSuccess: () => Ns([r.context])
    });
  } catch (n) {
    throw Ce(n, "sign_failed");
  }
}
async function n4(e, t) {
  const n = OO(e);
  try {
    const i = _t(n.items[0].material.envelope).vmkWrapMeta;
    for (const f of n.items) {
      const p = _t(f.material.envelope);
      if (p.vmkWrapMeta !== i) throw new w("invalid_payload", "approveRelease items must share one VMK context");
      if (!cp(p.recordMetadata)) throw new w("invalid_payload", "approveRelease only supports static protected records");
    }
    const o = Dv(n.items), s = Mt(i).state, a = rt(), c = Nv({ tier: "R2", vaultState: s, policy: a });
    let d = !1;
    const u = async () => {
      await kp({
        title: "release.title",
        subtitle: Ye("release.subtitle", { count: n.items.length }),
        details: Gs(o.display, o.recipient),
        label: "release.confirm",
        wrapMeta: i,
        policy: a,
        parentSurface: t.latestSurface,
        authorizationWindow: t.takeAuthorizationWindow
      }), d = !0;
    }, l = async (f, p = !1) => {
      let h = !1, g;
      try {
        const y = await Ri(
          async (m, b, x) => {
            const k = await HP({
              items: n.items,
              vmk: m,
              wrapMeta: b,
              consumeReplayIds: !1,
              onApprovalAccepted: (_) => {
                g = _;
              },
              confirm: (_) => !c.confirm || p ? Promise.resolve() : Bd({
                title: "release.title",
                subtitle: Ye("release.subtitle", { count: n.items.length }),
                details: Gs(_.display, _.recipient),
                challenge: _.challenge,
                label: "release.confirm",
                wrapMeta: b,
                passkey: f,
                abortSignal: x.signal,
                parentSurface: t.latestSurface,
                authorizationWindow: t.takeAuthorizationWindow
              })
            });
            return x.assertCurrent(), k;
          },
          {
            renewOnSuccess: c.renewOnSuccess,
            beforeSuccess: () => Ns(n.items.map((m) => m.context), g)
          }
        );
        return h = !0, y;
      } catch (y) {
        throw d && !h && Mt().state === "unlocked" && Et({ broadcast: !0, reason: "manual-lock" }), y;
      }
    };
    try {
      return c.passkey === "unlock" ? (await u(), await l("none", !0)) : await l(c.passkey === "uv" ? "uv" : "none");
    } catch (f) {
      if (c.passkey !== "unlock" && Sx(f, i))
        return await u(), await l("none", !0);
      throw f;
    }
  } catch (r) {
    throw Ce(r, "approve_release_failed");
  }
}
async function r4(e, t) {
  let n;
  if (await ut(async (r) => {
    Fr(e);
    const i = { kind: "signing-policy-downgrade", context: e }, o = async (c) => {
      Fr(e);
      const d = await Kt(i, r, c);
      if (d.kind !== "assertion") throw new w("authorization_result_invalid", "policy assertion is missing");
      n = uu(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    Fr(e);
    const a = Lb(e);
    await Ke(
      a,
      r,
      (c) => dt({
        uiShowPending: ct,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new w("authorization_result_invalid", "policy assertion is missing");
  return uu(n, e);
}
async function i4(e, t) {
  try {
    const n = KP(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await r4(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Ce(n, "policy_authorization_failed");
  }
}
async function o4(e, t) {
  let n;
  if (await ut(async (r) => {
    xn(e);
    const i = { kind: "standard-reveal", context: e }, o = async (c) => {
      xn(e);
      const d = await Kt(i, r, c);
      if (d.kind !== "assertion") throw new w("authorization_result_invalid", "standard reveal assertion is missing");
      n = fu(d.assertion, e);
    }, s = t.takeAuthorizationWindow();
    if (s) {
      await o(s);
      return;
    }
    xn(e);
    const a = Mb(e);
    await Ke(
      a,
      r,
      (c) => dt({
        uiShowPending: ct,
        parentSurface: () => t.latestSurface(),
        visibilityTarget: c,
        requireParentSurface: !0
      }),
      () => o()
    );
  }), !n) throw new w("authorization_result_invalid", "standard reveal assertion is missing");
  return fu(n, e);
}
async function s4(e, t) {
  try {
    const n = XP(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await o4(n, t);
    return { challengeId: n.challengeId, assertion: r };
  } catch (n) {
    throw Ce(n, "standard_reveal_authorization_failed");
  }
}
async function a4() {
  try {
    return await y8();
  } catch (e) {
    throw Ce(e, "standard_upgrade_begin_failed");
  }
}
async function c4(e, t, n, r) {
  Ya(e, t);
  const i = w8(e), o = po(n);
  let s;
  if (!o) {
    const u = Vn(n);
    if (u.length === 0) throw new Error("passkey-not-configured");
    if (u.length > 1) throw new Error("passkey-multiple-not-supported");
    const l = u[0];
    if (!l.credentialId || !t.factors.some((f) => f.credentialId === l.credentialId))
      throw new w("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: l.credentialId,
      prfSalt: J(l.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Vo(n);
  let d;
  try {
    if (await ut(async (l) => {
      const f = In([l, i, ...c ? [c.signal] : []]);
      try {
        rn(t), Ya(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          rn(t), Ya(e, t), c?.assertCurrent();
          const b = await Kt(p, f.signal, m);
          if (f.signal.aborted) throw He(f.signal);
          if (Ya(e, t), c?.assertCurrent(), s) {
            if (b.kind !== "standard-upgrade-unlock")
              throw new w("authorization_result_invalid", "standard upgrade unlock assertion is missing");
            const x = As(b.assertion, t), k = xx(x), _ = Ni();
            if (await g8(e, n, async () => {
              (await na({
                wrapMeta: n,
                currentRpId: et(),
                assertion: {
                  prfOutput: Y(b.prfOutput),
                  prfSalt: Y(b.prfSalt),
                  ...k
                },
                abortSignal: f.signal,
                vaultHost: Li(),
                ..._ ? { driftSuppressionHint: _ } : {},
                onDiagnostic: Ot,
                onCommitted: (H) => {
                  d = H;
                }
              })).clearDriftSuppressionHint && Di(_);
            }), f.signal.aborted) throw He(f.signal);
            d?.assertCurrent(), a = x;
            return;
          }
          if (b.kind !== "assertion")
            throw new w("authorization_result_invalid", "standard upgrade assertion is missing");
          if (!po(n)) throw new Error("vault-locked");
          a = As(b.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await h(g);
          return;
        }
        rn(t);
        const y = Kb(t);
        await Ke(
          y,
          f.signal,
          (m) => dt({
            uiShowPending: ct,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !a) throw new w("authorization_result_invalid", "standard upgrade assertion is missing");
    const u = As(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !po(n)) throw new Error("vault-locked");
    return m8(e, t, n), u;
  } catch (u) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), u;
  } finally {
    d?.release(), c?.release();
  }
}
async function d4(e, t) {
  try {
    const n = a8(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await c4(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ce(n, "standard_upgrade_authorization_failed");
  }
}
async function l4(e) {
  const t = c8(e);
  try {
    return await Ri(
      async (n, r) => b8({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        items: t.items,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Wv(t.upgradeSessionId), Ce(n, "standard_upgrade_complete_failed");
  }
}
function u4(e) {
  const t = d8(e);
  return Wv(t.upgradeSessionId), { cancelled: !0 };
}
async function f4() {
  try {
    return await mI();
  } catch (e) {
    throw Ce(e, "standard_upgrade_begin_failed");
  }
}
async function p4(e, t, n, r) {
  Ma(e, t);
  const i = bI(e), o = po(n);
  let s;
  if (!o) {
    const u = Vn(n);
    if (u.length === 0) throw new Error("passkey-not-configured");
    if (u.length > 1) throw new Error("passkey-multiple-not-supported");
    const l = u[0];
    if (!l.credentialId || !t.factors.some((f) => f.credentialId === l.credentialId))
      throw new w("upgrade_factor_mismatch", "vault PRF passkey is not in the authorized factor set");
    s = {
      credentialId: l.credentialId,
      prfSalt: J(l.prfSalt)
    };
  }
  let a;
  const c = s ? void 0 : Vo(n);
  let d;
  try {
    if (await ut(async (l) => {
      const f = In([l, i, ...c ? [c.signal] : []]);
      try {
        tt(t.expiresAt), Ma(e, t), c?.assertCurrent();
        const p = {
          kind: "standard-upgrade-key",
          context: t,
          ...s ? { prfUnlock: s } : {}
        }, h = async (m) => {
          tt(t.expiresAt), Ma(e, t), c?.assertCurrent();
          const b = await Kt(p, f.signal, m);
          if (f.signal.aborted) throw He(f.signal);
          if (Ma(e, t), c?.assertCurrent(), s) {
            if (b.kind !== "standard-upgrade-unlock")
              throw new w("authorization_result_invalid", "standard upgrade key unlock assertion is missing");
            const x = Ss(b.assertion, t), k = xx(x), _ = Ni();
            if (await vI(e, n, async () => {
              (await na({
                wrapMeta: n,
                currentRpId: et(),
                assertion: {
                  prfOutput: Y(b.prfOutput),
                  prfSalt: Y(b.prfSalt),
                  ...k
                },
                abortSignal: f.signal,
                vaultHost: Li(),
                ..._ ? { driftSuppressionHint: _ } : {},
                onDiagnostic: Ot,
                onCommitted: (H) => {
                  d = H;
                }
              })).clearDriftSuppressionHint && Di(_);
            }), f.signal.aborted) throw He(f.signal);
            d?.assertCurrent(), a = x;
            return;
          }
          if (b.kind !== "assertion")
            throw new w("authorization_result_invalid", "standard upgrade key assertion is missing");
          if (!po(n)) throw new Error("vault-locked");
          a = Ss(b.assertion, t);
        }, g = r.takeAuthorizationWindow();
        if (g) {
          await h(g);
          return;
        }
        tt(t.expiresAt);
        const y = Zb(t);
        await Ke(
          y,
          f.signal,
          (m) => dt({
            uiShowPending: ct,
            parentSurface: () => r.latestSurface(),
            visibilityTarget: m,
            requireParentSurface: !0
          }),
          () => h()
        );
      } finally {
        f.cleanup();
      }
    }), !a) throw new w("authorization_result_invalid", "standard upgrade key assertion is missing");
    const u = Ss(a, t);
    if (s)
      d?.assertCurrent();
    else if (c?.assertCurrent(), !po(n)) throw new Error("vault-locked");
    return xI(e, t, n), u;
  } catch (u) {
    throw d?.lockIfCurrent({ broadcast: !0, reason: "manual-lock" }), u;
  } finally {
    d?.release(), c?.release();
  }
}
async function h4(e, t) {
  try {
    const n = fI(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), r = await p4(
      n.upgradeSessionId,
      n.context,
      n.wrapMeta,
      t
    );
    return { challengeId: n.context.challengeId, assertion: r };
  } catch (n) {
    throw Ce(n, "standard_upgrade_authorization_failed");
  }
}
async function y4(e) {
  const t = pI(e);
  try {
    return await Ri(
      async (n, r) => kI({
        upgradeSessionId: t.upgradeSessionId,
        requestId: t.requestId,
        blindBox: t.blindBox,
        vmk: n,
        wrapMeta: r
      }),
      { expectedWrapMeta: t.wrapMeta, renewOnSuccess: !0 }
    );
  } catch (n) {
    throw Gb(t.upgradeSessionId), Ce(n, "standard_upgrade_complete_failed");
  }
}
function w4(e) {
  const t = hI(e);
  return Gb(t.upgradeSessionId), { cancelled: !0 };
}
async function g4(e, t) {
  let n;
  try {
    const { context: r, stagedEnvelope: i } = Wb(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    }), s = _t(i).vmkWrapMeta;
    return aa(), ea(), Et({ broadcast: !1, reason: "manual-lock" }), await ut(async (a) => {
      tt(r.expiresAt, Date.now(), 33e4);
      const c = {
        kind: "standard-upgrade-key-verify",
        context: r,
        stagedEnvelope: i
      }, d = async (f) => {
        tt(r.expiresAt, Date.now(), 33e4);
        const p = await Kt(c, a, f);
        if (a.aborted) throw He(a);
        if (p.kind !== "unlock")
          throw new w("authorization_result_invalid", "standard upgrade key verification unlock is missing");
        const h = Ni();
        (await na({
          wrapMeta: s,
          currentRpId: et(),
          assertion: {
            prfOutput: Y(p.prfOutput),
            prfSalt: Y(p.prfSalt),
            ...p.credentialId !== void 0 ? {
              credentialId: p.credentialId,
              credentialIdBytes: Y(p.credentialId)
            } : {},
            ...p.uv !== void 0 ? { uv: p.uv } : {}
          },
          abortSignal: a,
          stagedVerification: !0,
          vaultHost: Li(),
          ...h ? { driftSuppressionHint: h } : {},
          onDiagnostic: Ot,
          onCommitted: (y) => {
            n = y;
          }
        })).clearDriftSuppressionHint && Di(h);
      }, u = t.takeAuthorizationWindow();
      if (u) {
        await d(u);
        return;
      }
      const l = Yb(r);
      await Ke(
        l,
        a,
        (f) => dt({
          uiShowPending: ct,
          parentSurface: () => t.latestSurface(),
          visibilityTarget: f,
          requireParentSurface: !0
        }),
        () => d()
      );
    }), n?.assertCurrent(), await Ri(
      async (a, c) => _I({
        context: r,
        stagedEnvelope: i,
        vmk: a,
        activeWrapMeta: c
      }),
      { expectedWrapMeta: s, renewOnSuccess: !1 }
    );
  } catch (r) {
    throw n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), Ce(r, "standard_upgrade_verify_failed");
  } finally {
    n?.lockIfCurrent({ broadcast: !1, reason: "manual-lock" }), n?.release();
  }
}
let Zs = null, Qn = null, bu = null;
function ua() {
  const e = bu;
  bu = null, e?.();
}
function m4(e) {
  ua(), bu = IE(e);
}
function Sp() {
  Qn && Qn.abort(new w("authorization_cancelled", "passkey rotation superseded", !0));
  const e = new AbortController();
  return Qn = e, e;
}
function _p(e) {
  Qn === e && (Qn = null);
}
function b4(e) {
  const t = Qn;
  Qn = null, t?.abort(new w("authorization_cancelled", e, !0));
}
function vo(e = !0) {
  const t = Zs;
  if (Zs = null, !!t && (clearTimeout(t.timer), t.cleanup(), e)) {
    t.handle.dismiss();
    try {
      t.handle.target.closed || t.handle.target.close();
    } catch {
    }
  }
}
function Tn(e = "passkey rotation cancelled") {
  b4(e), vo(!0), ua(), wp(e);
}
function v4(e, t) {
  if (vo(!0), !t.isOpen()) return;
  const n = gp(e), r = () => vo(!0);
  n.addEventListener("abort", r, { once: !0 });
  const i = setTimeout(() => {
    vo(!0), ua(), wp("passkey rotation handoff timed out");
  }, Zv);
  Zs = {
    rotationId: e,
    handle: t,
    timer: i,
    cleanup: () => n.removeEventListener("abort", r)
  };
}
function x4(e) {
  const t = Zs;
  if (t) {
    if (t.rotationId !== e) {
      vo(!0);
      return;
    }
    return Zs = null, clearTimeout(t.timer), t.cleanup(), t.handle;
  }
}
function Tx(e) {
  const t = he.getPinnedParentOrigin();
  if (!t)
    throw new w("invalid_payload", "legacy root requires a pinned parent origin");
  let n;
  try {
    n = new URL(t).hostname.toLowerCase();
  } catch {
    throw new w("invalid_payload", "pinned parent origin is invalid");
  }
  if (e.toLowerCase() !== n)
    throw new w("invalid_payload", "legacy root vaultHost does not match parent origin");
}
async function k4(e, t) {
  let n, r;
  try {
    const i = hp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    We(i.wrapMeta).root_meta === void 0 && Tx(i.context.vaultHost), Tn("passkey rotation superseded"), aa(), ea(), Et({ broadcast: !0, reason: "manual-lock" });
    const o = T8();
    r = Sp(), m4(Uf(i.wrapMeta));
    const s = !Ex();
    let a;
    if (await ut(
      async (f) => {
        const p = In([f, r.signal]);
        try {
          Dt(i.context.expiresAt);
          const h = {
            kind: "passkey-rotate-authorize",
            context: i.context,
            wrapMeta: i.wrapMeta
          }, g = async (b) => {
            Dt(i.context.expiresAt);
            const x = await Kt(
              h,
              p.signal,
              b,
              s ? {
                onKeepOpen: (k) => {
                  n?.dismiss(), n = k;
                }
              } : {}
            );
            if (p.signal.aborted) throw He(p.signal);
            if (x.kind !== "passkey-rotate-unlock")
              throw new w("authorization_result_invalid", "passkey rotation unlock result is missing");
            a = x;
          }, y = t.takeAuthorizationWindow();
          if (y) {
            await g(y);
            return;
          }
          const m = Xb(i.context);
          await Ke(
            m,
            p.signal,
            (b) => dt({
              uiShowPending: ct,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: b,
              requireParentSurface: !0
            }),
            () => g()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), r.signal.aborted) throw He(r.signal);
    if (!a)
      throw new w("authorization_result_invalid", "passkey rotation unlock result is missing");
    const c = Y(a.prfOutput), d = Y(a.prfSalt);
    let u;
    try {
      if (r.signal.aborted) throw He(r.signal);
      u = await B8({
        context: i.context,
        wrapMeta: i.wrapMeta,
        assertion: a.assertion,
        prfOutput: c,
        prfSalt: d,
        expectedGeneration: o
      });
    } finally {
      c.fill(0), d.fill(0);
    }
    if (r.signal.aborted) throw He(r.signal);
    if (gp(i.context.rotationId).addEventListener("abort", () => ua(), { once: !0 }), n) {
      const f = n;
      n = void 0, v4(i.context.rotationId, f);
    }
    return u;
  } catch (i) {
    const o = sr(i, e?.wrapMeta);
    if (o && Ot(o), n) {
      n.dismiss();
      try {
        n.target.closed || n.target.close();
      } catch {
      }
      n = void 0;
    }
    throw r && Qn === r && Tn("passkey rotation authorize failed"), Ce(i, "passkey_rotate_authorize_failed");
  } finally {
    r && _p(r);
  }
}
async function S4(e, t) {
  let n, r, i, o, s, a = !1;
  try {
    n = rx(e), xl(n), r = P8(n.rotationId), i = gp(n.rotationId), o = Date.now() + O8(n.rotationId), s = x4(n.rotationId);
  } catch (u) {
    throw Tn("passkey rotation create validation failed"), Ce(u, "passkey_rotate_create_failed");
  }
  const c = Sp();
  let d;
  try {
    if (await ut(
      async (f) => {
        const p = In([f, i, c.signal]);
        try {
          xl(n);
          const h = {
            kind: "passkey-rotate-create",
            rotationId: n.rotationId,
            vaultHost: r,
            vaultUserHandle: n.vaultUserHandle,
            authzRegistrationOptions: n.authzRegistrationOptions,
            expiresAtMs: o
          }, g = async (b, x) => {
            xl(n);
            let k = !1;
            try {
              const _ = await Kt(h, p.signal, b, {
                knownTarget: x,
                onPosted: () => {
                  k = !0;
                }
              });
              if (p.signal.aborted) throw He(p.signal);
              if (_.kind !== "passkey-rotate-created")
                throw new w("authorization_result_invalid", "passkey rotation creation result is missing");
              d = _;
            } catch (_) {
              throw x && !k && xp(_) ? new Error("waiting-window-gone") : _;
            }
          };
          if (s?.isOpen())
            try {
              await g(s.id, s.target);
              return;
            } catch (b) {
              if (!(b instanceof Error && b.message === "waiting-window-gone")) throw b;
            }
          const y = t.takeAuthorizationWindow();
          if (y) {
            await g(y);
            return;
          }
          const m = Jb(r);
          await Ke(
            m,
            p.signal,
            (b) => dt({
              uiShowPending: ct,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: b,
              requireParentSurface: !0
            }),
            () => g()
          );
        } finally {
          p.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), c.signal.aborted) throw He(c.signal);
    if (!d)
      throw new w("authorization_result_invalid", "passkey rotation creation result is missing");
    const u = Y(d.prfOutput), l = Y(d.prfSalt);
    try {
      if (c.signal.aborted) throw He(c.signal);
      const f = await C8({
        rotationId: n.rotationId,
        serverNonce: n.serverNonce,
        vaultUserHandle: n.vaultUserHandle,
        rpId: et(),
        createdCredential: { credentialId: d.credentialId },
        prfOutput: u,
        prfSalt: l
      });
      return a = !0, {
        rotationId: f.rotationId,
        newWrapMeta: f.newWrapMeta,
        registration: d.registration,
        tag1: f.tag1
      };
    } finally {
      u.fill(0), l.fill(0);
    }
  } catch (u) {
    const l = sr(u, void 0, 1);
    throw l && Ot(l), !a && Qn === c && Tn("passkey rotation create failed"), Ce(u, "passkey_rotate_create_failed");
  } finally {
    if (_p(c), s) {
      s.dismiss();
      try {
        s.target.closed || s.target.close();
      } catch {
      }
    }
    a && (ua(), vo(!0));
  }
}
async function _4(e, t) {
  let n;
  try {
    if (ax())
      throw new w("rotation_fresh_sandbox_required", "verify in a fresh sandbox");
    const r = yp(e, {
      origin: window.location.origin,
      hostname: window.location.hostname
    });
    We(r.stagedNewWrapMeta).root_meta === void 0 && Tx(r.context.vaultHost), aa(), ea(), Et({ broadcast: !0, reason: "manual-lock" }), n = Sp();
    let i;
    if (await ut(
      async (a) => {
        const c = In([a, n.signal]);
        try {
          Dt(r.context.expiresAt);
          const d = {
            kind: "passkey-rotate-verify",
            context: r.context,
            stagedNewWrapMeta: r.stagedNewWrapMeta,
            sampleRecord: r.sampleRecord
          }, u = async (p) => {
            Dt(r.context.expiresAt);
            const h = await Kt(d, c.signal, p);
            if (c.signal.aborted) throw He(c.signal);
            if (h.kind !== "passkey-rotate-unlock")
              throw new w("authorization_result_invalid", "passkey rotation verification result is missing");
            i = h;
          }, l = t.takeAuthorizationWindow();
          if (l) {
            await u(l);
            return;
          }
          const f = Qb(r.context);
          await Ke(
            f,
            c.signal,
            (p) => dt({
              uiShowPending: ct,
              parentSurface: () => t.latestSurface(),
              visibilityTarget: p,
              requireParentSurface: !0
            }),
            () => u()
          );
        } finally {
          c.cleanup();
        }
      },
      { preservePasskeyRotateCustody: !0 }
    ), n.signal.aborted) throw He(n.signal);
    if (!i)
      throw new w("authorization_result_invalid", "passkey rotation verification result is missing");
    const o = Y(i.prfOutput), s = Y(i.prfSalt);
    try {
      if (n.signal.aborted) throw He(n.signal);
      return await R8({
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
    const i = sr(
      r,
      e?.stagedNewWrapMeta
    );
    throw i && Ot(i), Ce(r, "passkey_rotate_verify_failed");
  } finally {
    n && _p(n);
  }
}
function A4() {
  return Tn("passkey rotation cancelled"), { ok: !0 };
}
function E4() {
  const e = Ou();
  if (e.get("mode") !== "setup") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Od({ locale: t, theme: n });
  const r = e.get("id"), i = document.getElementById("page"), o = i?.querySelector(".card"), s = i?.querySelector("h1"), a = i?.querySelector(".sub"), c = i?.querySelector(".body");
  if (!r || !o || !s || !a || !c) return;
  document.body.classList.add("setup-mode"), ne(s, "setup.title"), ne(a, "setup.subtitle"), ne(c, "setup.topLevelBody");
  const d = document.createElement("button");
  d.type = "button", d.className = "action", ne(d, "setup.createPasskey");
  const u = document.createElement("p");
  u.className = "setup-status", ne(u, "setup.readyOnOrigin"), o.append(d, u);
  const l = new URLSearchParams(window.location.hash.slice(1)).get("req");
  if (!l) {
    d.disabled = !0, ne(u, "setup.requestMissing");
    return;
  }
  let f;
  try {
    f = VO(l);
  } catch {
    d.disabled = !0, ne(u, "setup.requestInvalid");
    return;
  }
  const p = typeof BroadcastChannel > "u" ? null : new BroadcastChannel(`${wx}${r}`), h = (g) => {
    const y = Ce(g, "setup_create_failed"), m = {
      type: "setup-error",
      build: Pe,
      id: r,
      code: y.code,
      message: y.message,
      retryable: y.retryable
    };
    GO(r, y), p?.postMessage(m);
    try {
      window.opener?.postMessage(m, window.location.origin);
    } catch {
    }
    d.disabled = !1, ne(u, $e(y.message));
  };
  d.addEventListener("click", () => {
    d.disabled = !0, ne(u, "setup.passkeyPrompt");
    let g;
    try {
      g = Of({
        rpId: et(),
        vaultUserHandle: f.vaultUserHandle,
        displayName: f.displayName,
        authzCreationOptions: f.authzCreationOptions
      });
    } catch (y) {
      h(y);
      return;
    }
    g.then((y) => {
      const m = { type: "setup-created", build: Pe, id: r, result: y };
      WO(r, y), p?.postMessage(m);
      try {
        window.opener?.postMessage(m, window.location.origin);
      } catch {
      }
      ne(u, "setup.created"), setTimeout(() => window.close(), 250);
    }).catch(h);
  });
}
function I4() {
  const e = Ou();
  if (e.get("mode") !== "authorize") return;
  const t = e.get("locale"), n = e.get("theme");
  (t === "en" || t === "zh") && (n === "light" || n === "dark") && Od({ locale: t, theme: n });
  const r = e.get("id"), o = document.getElementById("page")?.querySelector(".card"), s = o?.querySelector(".body");
  if (!r || !o || !s || (s.classList.add("waiting"), ne(s, window.opener ? "authorize.waiting" : "authorize.waitingLong"), !window.opener)) return;
  const a = () => {
    const k = window.opener;
    if (!k) return [];
    const _ = [k];
    try {
      for (let $ = 0; $ < k.frames.length; $ += 1) _.push(k.frames[$]);
    } catch {
    }
    return _;
  };
  let c = null;
  const d = (k) => {
    try {
      c?.postMessage(k, window.location.origin);
    } catch {
    }
  };
  let u = !1, l = !1, f = "none", p = null, h = null, g = null;
  const y = setTimeout(() => ne(s, "authorize.waitingLong"), xO), m = () => {
    if (!u)
      for (const k of l ? c ? [c] : [] : a())
        try {
          k.postMessage({ type: "authorization-ready", build: Pe, id: r }, window.location.origin);
        } catch {
        }
  }, b = (k) => {
    if (u) return;
    u = !0, g && clearInterval(g), h && clearTimeout(h), clearTimeout(y), s.classList.remove("waiting"), document.body.classList.add("setup-mode");
    const _ = new AbortController(), $ = l;
    if (!(!$ || (f === "passkey-rotate" ? "kind" in k && k.kind === "passkey-rotate-create" && k.rotationId === p : "kind" in k ? k.kind === "protected-display" : k.passkey === "none" && !k.keepOpen))) {
      d({ type: "authorization-error", build: Pe, id: r, code: "authorization_request_invalid", message: "authorization follow-up is not allowed", retryable: !1 }), setTimeout(() => window.close(), 250);
      return;
    }
    const L = !$ && ("kind" in k && k.kind === "passkey-rotate-authorize" && k.keepOpen === !0 || !("kind" in k) && k.keepOpen === !0);
    L || window.removeEventListener("message", x);
    const C = (S) => {
      window.removeEventListener("message", x);
      const v = Ce(S, S instanceof Error && S.message === "operation-cancelled" ? "authorization_cancelled" : "authorization_failed");
      d({
        type: "authorization-error",
        build: Pe,
        id: r,
        code: v.code,
        message: v.message,
        retryable: v.retryable
      }), setTimeout(() => window.close(), 250);
    }, D = (S, v) => {
      S.then(
        () => {
          try {
            d({ type: "authorization-approved", build: Pe, id: r, result: v() }), L ? F() : setTimeout(() => window.close(), 250);
          } catch (A) {
            C(A);
          }
        },
        C
      );
    }, F = () => {
      const S = "kind" in k && k.kind === "passkey-rotate-authorize";
      if (l = !0, f = S ? "passkey-rotate" : "legacy", p = S ? k.context.rotationId : null, u = !1, S) {
        const v = TI(), A = Ho(v.title, v.subtitle);
        A.body.classList.add("waiting"), ne(A.body, v.status), h = setTimeout(() => {
          u = !0, g && clearInterval(g), window.removeEventListener("message", x), A.body.classList.remove("waiting"), window.close();
        }, Zv);
      } else {
        const v = Ho("authorize.continuingTitle", "kind" in k ? $e("") : k.prompt.subtitle);
        v.body.classList.add("waiting"), ne(v.body, "authorize.continuing"), h = setTimeout(() => {
          u = !0, g && clearInterval(g), window.removeEventListener("message", x), v.body.classList.remove("waiting"), ne(v.body, "authorize.continueInAvibe"), setTimeout(() => window.close(), SO);
        }, kO);
      }
      m(), g = setInterval(m, 500);
    };
    if ("kind" in k && k.kind === "protected-display") {
      const S = Math.min(Date.now() + Nn, k.notAfter ?? Number.POSITIVE_INFINITY);
      if (S <= Date.now()) {
        C(new w("authorization_window_timeout", "the unlocked session already ended", !0));
        return;
      }
      const v = () => _.abort(new w("authorization_window_timeout", "secure window display expired", !0)), A = () => {
        Date.now() >= S && v();
      }, O = () => _.abort(new w("authorization_window_closed", "secure window was closed", !0)), E = setTimeout(v, Math.max(0, S - Date.now()));
      window.addEventListener("pagehide", O, { once: !0 });
      for (const B of ["pageshow", "focus", "visibilitychange"]) window.addEventListener(B, A);
      const P = Y8({
        name: k.name,
        abortSignal: _.signal,
        rows: k.rows.map((B) => {
          const R = B.copyChallenge;
          return {
            label: B.label,
            value: new TextEncoder().encode(B.value),
            ...B.fieldType !== void 0 ? { fieldType: B.fieldType } : {},
            ...R ? {
              prepareCopy: async (U) => {
                await kw({ wrapMeta: k.wrapMeta, challenge: R, abortSignals: [U, _.signal] });
              }
            } : {}
          };
        })
      }).finally(() => {
        clearTimeout(E), window.removeEventListener("pagehide", O);
        for (const B of ["pageshow", "focus", "visibilitychange"]) window.removeEventListener(B, A);
      });
      D(P, () => ({ kind: "displayed" }));
      return;
    }
    if ("kind" in k) {
      if (k.kind === "protected-hd-wallet") {
        let A;
        const O = () => _.abort(new w("authorization_cancelled", "protected HD window closed", !0)), E = setTimeout(() => _.abort(new w("authorization_window_timeout", "protected HD window expired", !0)), Oi(k));
        window.addEventListener("pagehide", O, { once: !0 });
        const P = tO(k, _.signal, gO).then((B) => {
          A = B;
        }).catch((B) => {
          throw vd(B) || B instanceof Error && ["operation-cancelled", "passkey-cancelled"].includes(B.message) ? new w("authorization_cancelled", "protected HD operation cancelled", !0) : B;
        }).finally(() => {
          clearTimeout(E), window.removeEventListener("pagehide", O);
        });
        D(P, () => {
          if (_.signal.aborted) throw He(_.signal);
          if (Oi(k), !A) throw new w("authorization_result_invalid", "protected HD result is missing");
          return A;
        });
        return;
      }
      if (k.kind === "standard-reveal") {
        let A;
        try {
          A = xn(k.context);
        } catch (R) {
          C(R);
          return;
        }
        let O;
        const E = Mb(k.context, { hideCancel: window.self === window.top }), P = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), B = setTimeout(
          () => _.abort(new w("standard_reveal_context_expired", "reveal authorization has expired", !0)),
          A
        );
        window.addEventListener("pagehide", P, { once: !0 }), D(
          Ke(
            E,
            _.signal,
            (R) => dt({
              uiShowPending: ct,
              visibilityTarget: R,
              requireParentSurface: !0
            }),
            async () => {
              xn(k.context), O = await QP(k.context, _.signal);
            }
          ).finally(() => {
            clearTimeout(B), window.removeEventListener("pagehide", P);
          }),
          () => {
            if (!O) throw new w("authorization_result_invalid", "standard reveal assertion is missing");
            return { kind: "assertion", assertion: O };
          }
        );
        return;
      }
      if (k.kind === "standard-upgrade") {
        let A;
        try {
          A = rn(k.context);
        } catch (U) {
          C(U);
          return;
        }
        let O, E = !1;
        const P = Kb(k.context, { hideCancel: window.self === window.top }), B = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), R = setTimeout(
          () => _.abort(
            E ? new ni() : new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0)
          ),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), D(
          Ke(
            P,
            _.signal,
            (U) => dt({
              uiShowPending: ct,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              rn(k.context), E = !0;
              try {
                O = await u8(k.context, _.signal, k.prfUnlock);
              } finally {
                E = !1;
              }
            }
          ).finally(() => {
            clearTimeout(R), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!O) throw new w("authorization_result_invalid", "standard upgrade assertion is missing");
            return O;
          }
        );
        return;
      }
      if (k.kind === "standard-upgrade-key") {
        let A;
        try {
          A = tt(k.context.expiresAt);
        } catch (U) {
          C(U);
          return;
        }
        let O, E = !1;
        const P = Zb(k.context, { hideCancel: window.self === window.top }), B = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), R = setTimeout(
          () => _.abort(
            E ? new ni() : new w("standard_upgrade_context_expired", "upgrade authorization has expired", !0)
          ),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), D(
          Ke(
            P,
            _.signal,
            (U) => dt({
              uiShowPending: ct,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              tt(k.context.expiresAt), E = !0;
              try {
                O = await wI(k.context, _.signal, k.prfUnlock);
              } finally {
                E = !1;
              }
            }
          ).finally(() => {
            clearTimeout(R), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!O) throw new w("authorization_result_invalid", "standard upgrade key assertion is missing");
            return O;
          }
        );
        return;
      }
      if (k.kind === "standard-upgrade-key-verify") {
        let A, O;
        try {
          A = tt(k.context.expiresAt, Date.now(), 33e4), O = _t(k.stagedEnvelope).vmkWrapMeta;
        } catch (z) {
          C(z);
          return;
        }
        let E, P = !1;
        const B = Yb(k.context, { hideCancel: window.self === window.top }), R = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), U = setTimeout(
          () => _.abort(
            P ? new ni() : new w("standard_upgrade_context_expired", "upgrade verification has expired", !0)
          ),
          A
        );
        window.addEventListener("pagehide", R, { once: !0 }), D(
          Ke(
            B,
            _.signal,
            (z) => dt({
              uiShowPending: ct,
              visibilityTarget: z,
              requireParentSurface: !0
            }),
            async () => {
              tt(k.context.expiresAt, Date.now(), 33e4);
              const z = Vn(O);
              P = !0;
              let N;
              try {
                N = await Bo(z, et(), _.signal);
              } finally {
                P = !1;
              }
              try {
                E = {
                  kind: "unlock",
                  prfOutput: J(N.prfOutput),
                  prfSalt: J(N.prfSalt),
                  credentialId: N.credentialId,
                  ...N.uv !== void 0 ? { uv: N.uv } : {}
                };
              } finally {
                N.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(U), window.removeEventListener("pagehide", R);
          }),
          () => {
            if (!E) throw new w("authorization_result_invalid", "standard upgrade key verification unlock is missing");
            return E;
          }
        );
        return;
      }
      if (k.kind === "passkey-rotate-authorize") {
        let A;
        try {
          A = Dt(k.context.expiresAt);
        } catch (U) {
          C(U);
          return;
        }
        let O, E = !1;
        const P = Xb(k.context, { hideCancel: window.self === window.top }), B = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), R = setTimeout(
          () => _.abort(
            E ? new ni() : new w("context_expired", "passkey rotation expired", !0)
          ),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), D(
          Ke(
            P,
            _.signal,
            (U) => dt({
              uiShowPending: ct,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              const U = Dt(k.context.expiresAt), z = Vn(k.wrapMeta), N = Qv(k.context);
              E = !0;
              let M;
              try {
                M = await Nc(z, et(), N, _.signal, U);
              } finally {
                E = !1;
              }
              try {
                O = {
                  kind: "passkey-rotate-unlock",
                  assertion: M.assertion,
                  prfOutput: J(M.prfOutput),
                  prfSalt: J(M.prfSalt)
                };
              } finally {
                M.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(R), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!O) throw new w("authorization_result_invalid", "passkey rotation unlock result is missing");
            return O;
          }
        );
        return;
      }
      if (k.kind === "passkey-rotate-create") {
        const A = k.expiresAtMs - Date.now();
        if (!Number.isFinite(A) || A <= 0) {
          C(new w("context_expired", "passkey rotation expired", !0));
          return;
        }
        let O, E = !1;
        const P = Jb(k.vaultHost, { hideCancel: window.self === window.top }), B = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), R = setTimeout(
          () => _.abort(
            E ? new ni() : new w("context_expired", "passkey rotation expired", !0)
          ),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), D(
          Ke(
            P,
            _.signal,
            (U) => dt({
              uiShowPending: ct,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              if (Date.now() >= k.expiresAtMs)
                throw new w("context_expired", "passkey rotation expired", !0);
              const U = fo();
              try {
                E = !0;
                let z;
                try {
                  z = await lE({
                    rpId: et(),
                    vaultUserHandle: k.vaultUserHandle,
                    displayName: "Avibe Vault",
                    authzCreationOptions: k.authzRegistrationOptions,
                    prfSalt: U,
                    abortSignal: _.signal
                  });
                } finally {
                  E = !1;
                }
                try {
                  O = {
                    kind: "passkey-rotate-created",
                    credentialId: z.credentialId,
                    registration: z.authzRegistration,
                    prfOutput: J(z.prfOutput),
                    prfSalt: J(z.prfSalt)
                  };
                } finally {
                  z.prfOutput.fill(0);
                }
              } finally {
                U.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(R), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!O) throw new w("authorization_result_invalid", "passkey rotation creation result is missing");
            return O;
          }
        );
        return;
      }
      if (k.kind === "passkey-rotate-verify") {
        let A;
        try {
          A = Dt(k.context.expiresAt);
        } catch (U) {
          C(U);
          return;
        }
        let O, E = !1;
        const P = Qb(k.context, { hideCancel: window.self === window.top }), B = () => _.abort(new w("authorization_window_closed", "authorization window closed", !0)), R = setTimeout(
          () => _.abort(
            E ? new ni() : new w("context_expired", "passkey rotation expired", !0)
          ),
          A
        );
        window.addEventListener("pagehide", B, { once: !0 }), D(
          Ke(
            P,
            _.signal,
            (U) => dt({
              uiShowPending: ct,
              visibilityTarget: U,
              requireParentSurface: !0
            }),
            async () => {
              const U = Dt(k.context.expiresAt), z = Vn(k.stagedNewWrapMeta), N = ex(k.context);
              E = !0;
              let M;
              try {
                M = await Nc(z, et(), N, _.signal, U);
              } finally {
                E = !1;
              }
              try {
                O = {
                  kind: "passkey-rotate-unlock",
                  assertion: M.assertion,
                  prfOutput: J(M.prfOutput),
                  prfSalt: J(M.prfSalt)
                };
              } finally {
                M.prfOutput.fill(0);
              }
            }
          ).finally(() => {
            clearTimeout(R), window.removeEventListener("pagehide", B);
          }),
          () => {
            if (!O) throw new w("authorization_result_invalid", "passkey rotation verification result is missing");
            return O;
          }
        );
        return;
      }
      if (k.kind !== "signing-policy-downgrade") {
        C(new w("authorization_request_invalid", "authorization request kind is invalid"));
        return;
      }
      try {
        Fr(k.context);
      } catch (A) {
        C(A);
        return;
      }
      let S;
      const v = Lb(k.context);
      D(
        Ke(
          v,
          _.signal,
          (A) => dt({
            uiShowPending: ct,
            visibilityTarget: A,
            requireParentSurface: !0
          }),
          async () => {
            Fr(k.context), S = await jP(k.context, _.signal);
          }
        ),
        () => {
          if (!S) throw new w("authorization_result_invalid", "policy assertion is missing");
          return { kind: "assertion", assertion: S };
        }
      );
      return;
    }
    let T = { kind: "confirmed" };
    const I = async () => {
      if (k.passkey === "none") return;
      if (k.passkey === "uv") {
        if (!k.prompt.challenge) throw new w("invalid_payload", "authorization challenge is missing");
        await kw({
          wrapMeta: k.wrapMeta,
          challenge: k.prompt.challenge,
          abortSignals: [_.signal]
        });
        return;
      }
      const S = await vp(
        _.signal,
        mp,
        (v) => Bo(Vn(k.wrapMeta), et(), v)
      );
      T = {
        kind: "unlock",
        prfOutput: J(S.prfOutput),
        prfSalt: J(S.prfSalt),
        credentialId: S.credentialId,
        ...S.uv !== void 0 ? { uv: S.uv } : {}
      }, S.prfOutput.fill(0);
    };
    D(Ke(Lv(k.prompt), _.signal, void 0, I), () => T);
  }, x = (k) => {
    if (k.origin !== window.location.origin) return;
    const _ = k.data;
    if (!_ || _.id !== r || !to(_.build)) return;
    if (_.type === "authorization-dismiss") {
      l && !u && k.source === c && (u = !0, g && clearInterval(g), h && clearTimeout(h), window.removeEventListener("message", x), window.close());
      return;
    }
    if (_.type !== "authorization-request" || u) return;
    const $ = l ? k.source === c ? c : void 0 : a().find((H) => H === k.source);
    if ($) {
      c = $;
      try {
        b($O(_.request));
      } catch (H) {
        const L = Ce(H, "authorization_request_invalid");
        d({
          type: "authorization-error",
          build: Pe,
          id: r,
          code: L.code,
          message: L.message,
          retryable: L.retryable
        });
      }
    }
  };
  window.addEventListener("message", x), m(), g = setInterval(m, 500);
}
function T4() {
  if (window.self !== window.top || Ou().has("mode")) return;
  const e = document.querySelector("#page .body");
  e && ne(e, "sandbox.intro");
}
he.register("handshake", (e) => {
  const t = e ?? {}, n = typeof t.expectedBuildHash == "string" ? t.expectedBuildHash : null;
  if (typeof t.parentOrigin != "string" || typeof t.nonce != "string" || t.nonce.length < 16)
    throw new w("invalid_handshake", "handshake must include parentOrigin and nonce");
  if (n !== null && n !== Pe.buildHash)
    throw new w("build_hash_mismatch", "sandbox build hash does not match parent expectation");
  const r = AO(t.appearance);
  r && Od(r), t.driftSuppressionHint !== void 0 && (qn = t.driftSuppressionHint === null ? null : Dc(t.driftSuppressionHint));
  const i = vw ? rt() : $f(t.policy === void 0 ? void 0 : Rf(t.policy));
  return vw = !0, {
    accepted: !0,
    channel: oi,
    version: si,
    sandboxOrigin: window.location.origin,
    build: Pe,
    policy: i
  };
});
he.register("set-appearance", (e) => (Od(gx(e)), { accepted: !0 }));
he.register("set-drift-suppression-hint", (e) => {
  if (e === null)
    return qn = null, { accepted: !0 };
  const t = En(e);
  if (Object.prototype.hasOwnProperty.call(t, "driftSuppressionHint")) {
    if (Object.keys(t).length !== 1)
      throw new w("invalid_payload", "set-drift-suppression-hint has unexpected fields");
    return qn = t.driftSuppressionHint === null ? null : Dc(t.driftSuppressionHint), { accepted: !0 };
  }
  return qn = Dc(t), { accepted: !0 };
});
he.register("status", (e) => {
  const t = TO(e);
  try {
    t.wrapMeta && Mt(t.wrapMeta);
    const n = Mt(), r = rt();
    return {
      ...n,
      policy: r,
      session: {
        ...n.expiresAt !== void 0 ? { expiresAt: n.expiresAt } : {},
        strict: r.strictApprovals
      }
    };
  } catch (n) {
    throw Ce(n, "invalid_wrap_meta");
  }
});
he.register("setup", YO);
he.register("unlock", XO);
he.register("lock", () => (aa(), ea(), Tn("vault locked"), { ...Et({ broadcast: !0, reason: "manual-lock" }), policy: rt() }));
he.register("seal", JO);
he.register("sealHdWallet", QO);
he.register("reveal", e4);
he.register("sign", t4);
he.register("approveRelease", n4);
he.register("authorizeSigningPolicyDowngrade", i4);
he.register("authorizeStandardReveal", s4);
he.register("beginStandardUpgrade", a4);
he.register("authorizeStandardUpgrade", d4);
he.register("completeStandardUpgrade", l4);
he.register("cancelStandardUpgrade", u4);
he.register("beginStandardUpgradeKey", f4);
he.register("authorizeStandardUpgradeKey", h4);
he.register("completeStandardUpgradeKey", y4);
he.register("cancelStandardUpgradeKey", w4);
he.register("verifyStandardUpgradeKey", g4);
he.register("authorizePasskeyRotate", k4);
he.register("createReplacementPasskey", S4);
he.register("verifyReplacementPasskey", _4);
he.register("cancelPasskeyRotate", A4);
xd(() => Tn("vault lifecycle reset"));
UI((e) => {
  e.preservePasskeyRotateCustody || Tn("superseded by another vault operation");
});
EE((e) => he.emit("vault.state", e));
OI((e) => he.emit(e));
await Wx();
he.start();
window.addEventListener("pagehide", () => {
  aa(), ea(), Tn("sandbox unloaded"), UE();
});
window.addEventListener("beforeunload", () => {
  Tn("passkey rotation interrupted by unload");
});
E4();
I4();
T4();
window.self !== window.top && document.body.classList.add("embedded");
const Px = globalThis.crypto, P4 = { webcrypto: Px }, Ox = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: P4,
  webcrypto: Px
}, Symbol.toStringTag, { value: "Module" }));
export {
  $O as decodeAuthorizationRequest,
  RO as serializeAuthorizationRequest
};
