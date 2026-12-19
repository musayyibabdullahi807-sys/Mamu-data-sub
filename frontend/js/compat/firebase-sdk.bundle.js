(() => {
  var xi = Object.defineProperty, Oo = Object.defineProperties;
  var No = Object.getOwnPropertyDescriptors;
  var Ze = Object.getOwnPropertySymbols, Do = Object.getPrototypeOf, Vi = Object.prototype.hasOwnProperty, Hi = Object.prototype.propertyIsEnumerable, Lo = Reflect.get;
  var Fi = (n, e, t) => e in n ? xi(n, e, { enumerable: true, configurable: true, writable: true, value: t }) : n[e] = t, g = (n, e) => {
    for (var t in e || (e = {})) Vi.call(e, t) && Fi(n, t, e[t]);
    if (Ze) for (var t of Ze(e)) Hi.call(e, t) && Fi(n, t, e[t]);
    return n;
  }, k = (n, e) => Oo(n, No(e));
  var et = (n, e) => {
    var t = {};
    for (var i in n) Vi.call(n, i) && e.indexOf(i) < 0 && (t[i] = n[i]);
    if (n != null && Ze) for (var i of Ze(n)) e.indexOf(i) < 0 && Hi.call(n, i) && (t[i] = n[i]);
    return t;
  };
  var V = (n, e, t) => () => {
    if (t) throw t[0];
    try {
      return n && (e = n(n = 0)), e;
    } catch (i) {
      throw t = [i], i;
    }
  };
  var Mo = (n, e) => () => {
    try {
      return e || n((e = { exports: {} }).exports, e), e.exports;
    } catch (t) {
      throw e = 0, t;
    }
  }, Wi = (n, e) => {
    for (var t in e) xi(n, t, { get: e[t], enumerable: true });
  };
  var ne = (n, e, t) => Lo(Do(n), t, e);
  var a = (n, e, t) => new Promise((i, r) => {
    var s = (u) => {
      try {
        c(t.next(u));
      } catch (l) {
        r(l);
      }
    }, o = (u) => {
      try {
        c(t.throw(u));
      } catch (l) {
        r(l);
      }
    }, c = (u) => u.done ? i(u.value) : Promise.resolve(u.value).then(s, o);
    c((t = t.apply(n, e)).next());
  });
  var Bi, $i = V(() => {
    Bi = () => {
    };
  });
  function xo() {
    if (typeof self != "undefined") return self;
    if (typeof window != "undefined") return window;
    if (typeof global != "undefined") return global;
    throw new Error("Unable to locate global object.");
  }
  function A() {
    return typeof navigator != "undefined" && typeof navigator.userAgent == "string" ? navigator.userAgent : "";
  }
  function Ki() {
    return typeof window != "undefined" && !!(window.cordova || window.phonegap || window.PhoneGap) && /ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(A());
  }
  function Ji() {
    return typeof window != "undefined" || on();
  }
  function on() {
    return typeof WorkerGlobalScope != "undefined" && typeof self != "undefined" && self instanceof WorkerGlobalScope;
  }
  function Yi() {
    return typeof navigator != "undefined" && navigator.userAgent === "Cloudflare-Workers";
  }
  function Xi() {
    let n = typeof chrome == "object" ? chrome.runtime : typeof browser == "object" ? browser.runtime : void 0;
    return typeof n == "object" && n.id !== void 0;
  }
  function Qi() {
    return typeof navigator == "object" && navigator.product === "ReactNative";
  }
  function Zi() {
    let n = A();
    return n.indexOf("MSIE ") >= 0 || n.indexOf("Trident/") >= 0;
  }
  function er() {
    try {
      return typeof indexedDB == "object";
    } catch (n) {
      return false;
    }
  }
  function tr() {
    return new Promise((n, e) => {
      try {
        let t = true, i = "validate-browser-context-for-indexeddb-analytics-module", r = self.indexedDB.open(i);
        r.onsuccess = () => {
          r.result.close(), t || self.indexedDB.deleteDatabase(i), n(true);
        }, r.onupgradeneeded = () => {
          t = false;
        }, r.onerror = () => {
          var s;
          e(((s = r.error) == null ? void 0 : s.message) || "");
        };
      } catch (t) {
        e(t);
      }
    });
  }
  function $o(n, e) {
    try {
      let t = 0, i = "";
      for (; t < n.length; ) {
        let r = n.indexOf("{$", t);
        if (r === -1) {
          i += n.substring(t);
          break;
        }
        let s = n.indexOf("}", r + 2);
        if (s === -1) {
          i += n.substring(t);
          break;
        }
        let o = n.substring(r + 2, s), c = e[o];
        i += n.substring(t, r) + (c != null ? String(c) : "<".concat(o, "?>")), t = s + 1;
      }
      return i;
    } catch (t) {
      return n;
    }
  }
  function nr(n) {
    for (let e in n) if (Object.prototype.hasOwnProperty.call(n, e)) return false;
    return true;
  }
  function K(n, e) {
    if (n === e) return true;
    let t = Object.keys(n), i = Object.keys(e);
    for (let r of t) {
      if (!i.includes(r)) return false;
      let s = n[r], o = e[r];
      if (zi(s) && zi(o)) {
        if (!K(s, o)) return false;
      } else if (s !== o) return false;
    }
    for (let r of i) if (!t.includes(r)) return false;
    return true;
  }
  function zi(n) {
    return n !== null && typeof n == "object";
  }
  function ie(n) {
    let e = [];
    for (let [t, i] of Object.entries(n)) Array.isArray(i) ? i.forEach((r) => {
      e.push(encodeURIComponent(t) + "=" + encodeURIComponent(r));
    }) : e.push(encodeURIComponent(t) + "=" + encodeURIComponent(i));
    return e.length ? "&" + e.join("&") : "";
  }
  function pe(n) {
    let e = {};
    return n.replace(/^\?/, "").split("&").forEach((i) => {
      if (i) {
        let [r, s] = i.split("=");
        e[decodeURIComponent(r)] = decodeURIComponent(s);
      }
    }), e;
  }
  function me(n) {
    let e = n.indexOf("?");
    if (!e) return "";
    let t = n.indexOf("#", e);
    return n.substring(e, t > 0 ? t : void 0);
  }
  function ir(n, e) {
    let t = new tn(n, e);
    return t.subscribe.bind(t);
  }
  function zo(n, e) {
    if (typeof n != "object" || n === null) return false;
    for (let t of e) if (t in n && typeof n[t] == "function") return true;
    return false;
  }
  function Zt() {
  }
  function m(n) {
    return n && n._delegate ? n._delegate : n;
  }
  function nt(n) {
    try {
      return (n.startsWith("http://") || n.startsWith("https://") ? new URL(n).hostname : n).endsWith(".cloudworkstations.dev");
    } catch (e) {
      return false;
    }
  }
  function rr(n) {
    return a(this, null, function* () {
      return (yield fetch(n, { credentials: "include" })).ok;
    });
  }
  var ji, Uo, qi, en, Fo, nn, Ce, Vo, Ho, Wo, rn, Gi, tt, sn, fe, Bo, O, H, tn, pl, ge = V(() => {
    $i();
    ji = function(n) {
      let e = [], t = 0;
      for (let i = 0; i < n.length; i++) {
        let r = n.charCodeAt(i);
        r < 128 ? e[t++] = r : r < 2048 ? (e[t++] = r >> 6 | 192, e[t++] = r & 63 | 128) : (r & 64512) === 55296 && i + 1 < n.length && (n.charCodeAt(i + 1) & 64512) === 56320 ? (r = 65536 + ((r & 1023) << 10) + (n.charCodeAt(++i) & 1023), e[t++] = r >> 18 | 240, e[t++] = r >> 12 & 63 | 128, e[t++] = r >> 6 & 63 | 128, e[t++] = r & 63 | 128) : (e[t++] = r >> 12 | 224, e[t++] = r >> 6 & 63 | 128, e[t++] = r & 63 | 128);
      }
      return e;
    }, Uo = function(n) {
      let e = [], t = 0, i = 0;
      for (; t < n.length; ) {
        let r = n[t++];
        if (r < 128) e[i++] = String.fromCharCode(r);
        else if (r > 191 && r < 224) {
          let s = n[t++];
          e[i++] = String.fromCharCode((r & 31) << 6 | s & 63);
        } else if (r > 239 && r < 365) {
          let s = n[t++], o = n[t++], c = n[t++], u = ((r & 7) << 18 | (s & 63) << 12 | (o & 63) << 6 | c & 63) - 65536;
          e[i++] = String.fromCharCode(55296 + (u >> 10)), e[i++] = String.fromCharCode(56320 + (u & 1023));
        } else {
          let s = n[t++], o = n[t++];
          e[i++] = String.fromCharCode((r & 15) << 12 | (s & 63) << 6 | o & 63);
        }
      }
      return e.join("");
    }, qi = { byteToCharMap_: null, charToByteMap_: null, byteToCharMapWebSafe_: null, charToByteMapWebSafe_: null, ENCODED_VALS_BASE: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", get ENCODED_VALS() {
      return this.ENCODED_VALS_BASE + "+/=";
    }, get ENCODED_VALS_WEBSAFE() {
      return this.ENCODED_VALS_BASE + "-_.";
    }, HAS_NATIVE_SUPPORT: typeof atob == "function", encodeByteArray(n, e) {
      if (!Array.isArray(n)) throw Error("encodeByteArray takes an array as a parameter");
      this.init_();
      let t = e ? this.byteToCharMapWebSafe_ : this.byteToCharMap_, i = [];
      for (let r = 0; r < n.length; r += 3) {
        let s = n[r], o = r + 1 < n.length, c = o ? n[r + 1] : 0, u = r + 2 < n.length, l = u ? n[r + 2] : 0, h = s >> 2, f = (s & 3) << 4 | c >> 4, p = (c & 15) << 2 | l >> 6, y = l & 63;
        u || (y = 64, o || (p = 64)), i.push(t[h], t[f], t[p], t[y]);
      }
      return i.join("");
    }, encodeString(n, e) {
      return this.HAS_NATIVE_SUPPORT && !e ? btoa(n) : this.encodeByteArray(ji(n), e);
    }, decodeString(n, e) {
      return this.HAS_NATIVE_SUPPORT && !e ? atob(n) : Uo(this.decodeStringToByteArray(n, e));
    }, decodeStringToByteArray(n, e) {
      this.init_();
      let t = e ? this.charToByteMapWebSafe_ : this.charToByteMap_, i = [];
      for (let r = 0; r < n.length; ) {
        let s = t[n.charAt(r++)], c = r < n.length ? t[n.charAt(r)] : 0;
        ++r;
        let l = r < n.length ? t[n.charAt(r)] : 64;
        ++r;
        let f = r < n.length ? t[n.charAt(r)] : 64;
        if (++r, s == null || c == null || l == null || f == null) throw new en();
        let p = s << 2 | c >> 4;
        if (i.push(p), l !== 64) {
          let y = c << 4 & 240 | l >> 2;
          if (i.push(y), f !== 64) {
            let C = l << 6 & 192 | f;
            i.push(C);
          }
        }
      }
      return i;
    }, init_() {
      if (!this.byteToCharMap_) {
        this.byteToCharMap_ = {}, this.charToByteMap_ = {}, this.byteToCharMapWebSafe_ = {}, this.charToByteMapWebSafe_ = {};
        for (let n = 0; n < this.ENCODED_VALS.length; n++) this.byteToCharMap_[n] = this.ENCODED_VALS.charAt(n), this.charToByteMap_[this.byteToCharMap_[n]] = n, this.byteToCharMapWebSafe_[n] = this.ENCODED_VALS_WEBSAFE.charAt(n), this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]] = n, n >= this.ENCODED_VALS_BASE.length && (this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)] = n, this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)] = n);
      }
    } }, en = class extends Error {
      constructor() {
        super(...arguments), this.name = "DecodeBase64StringError";
      }
    }, Fo = function(n) {
      let e = ji(n);
      return qi.encodeByteArray(e, true);
    }, nn = function(n) {
      return Fo(n).replace(/\./g, "");
    }, Ce = function(n) {
      try {
        return qi.decodeString(n, true);
      } catch (e) {
        console.error("base64Decode failed: ", e);
      }
      return null;
    };
    Vo = () => xo().__FIREBASE_DEFAULTS__, Ho = () => {
      if (typeof process == "undefined" || typeof process.env == "undefined") return;
      let n = process.env.__FIREBASE_DEFAULTS__;
      if (n) return JSON.parse(n);
    }, Wo = () => {
      if (typeof document == "undefined") return;
      let n;
      try {
        n = document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/);
      } catch (t) {
        return;
      }
      let e = n && Ce(n[1]);
      return e && JSON.parse(e);
    }, rn = () => {
      try {
        return Bi() || Vo() || Ho() || Wo();
      } catch (n) {
        console.info("Unable to get __FIREBASE_DEFAULTS__ due to: ".concat(n));
        return;
      }
    }, Gi = (n) => {
      var e, t;
      return (t = (e = rn()) == null ? void 0 : e.emulatorHosts) == null ? void 0 : t[n];
    }, tt = () => {
      var n;
      return (n = rn()) == null ? void 0 : n.config;
    }, sn = (n) => {
      var e;
      return (e = rn()) == null ? void 0 : e["_".concat(n)];
    };
    fe = class {
      constructor() {
        this.reject = () => {
        }, this.resolve = () => {
        }, this.promise = new Promise((e, t) => {
          this.resolve = e, this.reject = t;
        });
      }
      wrapCallback(e) {
        return (t, i) => {
          t ? this.reject(t) : this.resolve(i), typeof e == "function" && (this.promise.catch(() => {
          }), e.length === 1 ? e(t) : e(t, i));
        };
      }
    };
    Bo = "FirebaseError", O = class n extends Error {
      constructor(e, t, i) {
        super(t), this.code = e, this.customData = i, this.name = Bo, Object.setPrototypeOf(this, n.prototype), Error.captureStackTrace && Error.captureStackTrace(this, H.prototype.create);
      }
    }, H = class {
      constructor(e, t, i) {
        this.service = e, this.serviceName = t, this.errors = i;
      }
      create(e, ...t) {
        let i = t[0] || {}, r = "".concat(this.service, "/").concat(e), s = this.errors[e], o = s ? $o(s, i) : "Error", c = "".concat(this.serviceName, ": ").concat(o, " (").concat(r, ").");
        return new O(r, c, i);
      }
    };
    tn = class {
      constructor(e, t) {
        this.observers = [], this.unsubscribes = [], this.observerCount = 0, this.task = Promise.resolve(), this.finalized = false, this.onNoObservers = t, this.task.then(() => {
          e(this);
        }).catch((i) => {
          this.error(i);
        });
      }
      next(e) {
        this.forEachObserver((t) => {
          t.next(e);
        });
      }
      error(e) {
        this.forEachObserver((t) => {
          t.error(e);
        }), this.close(e);
      }
      complete() {
        this.forEachObserver((e) => {
          e.complete();
        }), this.close();
      }
      subscribe(e, t, i) {
        let r;
        if (e === void 0 && t === void 0 && i === void 0) throw new Error("Missing Observer.");
        zo(e, ["next", "error", "complete"]) ? r = e : r = { next: e, error: t, complete: i }, r.next === void 0 && (r.next = Zt), r.error === void 0 && (r.error = Zt), r.complete === void 0 && (r.complete = Zt);
        let s = this.unsubscribeOne.bind(this, this.observers.length);
        return this.finalized && this.task.then(() => {
          try {
            this.finalError ? r.error(this.finalError) : r.complete();
          } catch (o) {
          }
        }), this.observers.push(r), s;
      }
      unsubscribeOne(e) {
        this.observers === void 0 || this.observers[e] === void 0 || (delete this.observers[e], this.observerCount -= 1, this.observerCount === 0 && this.onNoObservers !== void 0 && this.onNoObservers(this));
      }
      forEachObserver(e) {
        if (!this.finalized) for (let t = 0; t < this.observers.length; t++) this.sendOne(t, e);
      }
      sendOne(e, t) {
        this.task.then(() => {
          if (this.observers !== void 0 && this.observers[e] !== void 0) try {
            t(this.observers[e]);
          } catch (i) {
            typeof console != "undefined" && console.error && console.error(i);
          }
        });
      }
      close(e) {
        this.finalized || (this.finalized = true, e !== void 0 && (this.finalError = e), this.task.then(() => {
          this.observers = void 0, this.onNoObservers = void 0;
        }));
      }
    };
    pl = 14400 * 1e3;
  });
  function jo(n) {
    return n === re ? void 0 : n;
  }
  function qo(n) {
    return n.instantiationMode === "EAGER";
  }
  var L, re, an, ke, it = V(() => {
    ge();
    L = class {
      constructor(e, t, i) {
        this.name = e, this.instanceFactory = t, this.type = i, this.multipleInstances = false, this.serviceProps = {}, this.instantiationMode = "LAZY", this.onInstanceCreated = null;
      }
      setInstantiationMode(e) {
        return this.instantiationMode = e, this;
      }
      setMultipleInstances(e) {
        return this.multipleInstances = e, this;
      }
      setServiceProps(e) {
        return this.serviceProps = e, this;
      }
      setInstanceCreatedCallback(e) {
        return this.onInstanceCreated = e, this;
      }
    };
    re = "[DEFAULT]";
    an = class {
      constructor(e, t) {
        this.name = e, this.container = t, this.component = null, this.instances = /* @__PURE__ */ new Map(), this.instancesDeferred = /* @__PURE__ */ new Map(), this.instancesOptions = /* @__PURE__ */ new Map(), this.onInitCallbacks = /* @__PURE__ */ new Map();
      }
      get(e) {
        let t = this.normalizeInstanceIdentifier(e);
        if (!this.instancesDeferred.has(t)) {
          let i = new fe();
          if (this.instancesDeferred.set(t, i), this.isInitialized(t) || this.shouldAutoInitialize()) try {
            let r = this.getOrInitializeService({ instanceIdentifier: t });
            r && i.resolve(r);
          } catch (r) {
          }
        }
        return this.instancesDeferred.get(t).promise;
      }
      getImmediate(e) {
        var r;
        let t = this.normalizeInstanceIdentifier(e == null ? void 0 : e.identifier), i = (r = e == null ? void 0 : e.optional) != null ? r : false;
        if (this.isInitialized(t) || this.shouldAutoInitialize()) try {
          return this.getOrInitializeService({ instanceIdentifier: t });
        } catch (s) {
          if (i) return null;
          throw s;
        }
        else {
          if (i) return null;
          throw Error("Service ".concat(this.name, " is not available"));
        }
      }
      getComponent() {
        return this.component;
      }
      setComponent(e) {
        if (e.name !== this.name) throw Error("Mismatching Component ".concat(e.name, " for Provider ").concat(this.name, "."));
        if (this.component) throw Error("Component for ".concat(this.name, " has already been provided"));
        if (this.component = e, !!this.shouldAutoInitialize()) {
          if (qo(e)) try {
            this.getOrInitializeService({ instanceIdentifier: re });
          } catch (t) {
          }
          for (let [t, i] of this.instancesDeferred.entries()) {
            let r = this.normalizeInstanceIdentifier(t);
            try {
              let s = this.getOrInitializeService({ instanceIdentifier: r });
              i.resolve(s);
            } catch (s) {
            }
          }
        }
      }
      clearInstance(e = re) {
        this.instancesDeferred.delete(e), this.instancesOptions.delete(e), this.instances.delete(e);
      }
      delete() {
        return a(this, null, function* () {
          let e = Array.from(this.instances.values());
          yield Promise.all([...e.filter((t) => "INTERNAL" in t).map((t) => t.INTERNAL.delete()), ...e.filter((t) => "_delete" in t).map((t) => t._delete())]);
        });
      }
      isComponentSet() {
        return this.component != null;
      }
      isInitialized(e = re) {
        return this.instances.has(e);
      }
      getOptions(e = re) {
        return this.instancesOptions.get(e) || {};
      }
      initialize(e = {}) {
        let { options: t = {} } = e, i = this.normalizeInstanceIdentifier(e.instanceIdentifier);
        if (this.isInitialized(i)) throw Error("".concat(this.name, "(").concat(i, ") has already been initialized"));
        if (!this.isComponentSet()) throw Error("Component ".concat(this.name, " has not been registered yet"));
        let r = this.getOrInitializeService({ instanceIdentifier: i, options: t });
        for (let [s, o] of this.instancesDeferred.entries()) {
          let c = this.normalizeInstanceIdentifier(s);
          i === c && o.resolve(r);
        }
        return r;
      }
      onInit(e, t) {
        var o;
        let i = this.normalizeInstanceIdentifier(t), r = (o = this.onInitCallbacks.get(i)) != null ? o : /* @__PURE__ */ new Set();
        r.add(e), this.onInitCallbacks.set(i, r);
        let s = this.instances.get(i);
        return s && e(s, i), () => {
          r.delete(e);
        };
      }
      invokeOnInitCallbacks(e, t) {
        let i = this.onInitCallbacks.get(t);
        if (i) for (let r of i) try {
          r(e, t);
        } catch (s) {
        }
      }
      getOrInitializeService({ instanceIdentifier: e, options: t = {} }) {
        let i = this.instances.get(e);
        if (!i && this.component && (i = this.component.instanceFactory(this.container, { instanceIdentifier: jo(e), options: t }), this.instances.set(e, i), this.instancesOptions.set(e, t), this.invokeOnInitCallbacks(i, e), this.component.onInstanceCreated)) try {
          this.component.onInstanceCreated(this.container, e, i);
        } catch (r) {
        }
        return i || null;
      }
      normalizeInstanceIdentifier(e = re) {
        return this.component ? this.component.multipleInstances ? e : re : e;
      }
      shouldAutoInitialize() {
        return !!this.component && this.component.instantiationMode !== "EXPLICIT";
      }
    };
    ke = class {
      constructor(e) {
        this.name = e, this.providers = /* @__PURE__ */ new Map();
      }
      addComponent(e) {
        let t = this.getProvider(e.name);
        if (t.isComponentSet()) throw new Error("Component ".concat(e.name, " has already been registered with ").concat(this.name));
        t.setComponent(e);
      }
      addOrOverwriteComponent(e) {
        this.getProvider(e.name).isComponentSet() && this.providers.delete(e.name), this.addComponent(e);
      }
      getProvider(e) {
        if (this.providers.has(e)) return this.providers.get(e);
        let t = new an(e, this);
        return this.providers.set(e, t), t;
      }
      getProviders() {
        return Array.from(this.providers.values());
      }
    };
  });
  function or(n) {
    cn.forEach((e) => {
      e.setLogLevel(n);
    });
  }
  function ar(n, e) {
    for (let t of cn) {
      let i = null;
      e && e.level && (i = sr[e.level]), n === null ? t.userLogHandler = null : t.userLogHandler = (r, s, ...o) => {
        let c = o.map((u) => {
          if (u == null) return null;
          if (typeof u == "string") return u;
          if (typeof u == "number" || typeof u == "boolean") return u.toString();
          if (u instanceof Error) return u.message;
          try {
            return JSON.stringify(u);
          } catch (l) {
            return null;
          }
        }).filter((u) => u).join(" ");
        s >= (i != null ? i : r.logLevel) && n({ level: _[s].toLowerCase(), message: c, args: o, type: r.name });
      };
    }
  }
  var cn, _, sr, Go, Ko, Jo, _e, rt = V(() => {
    cn = [];
    (function(n) {
      n[n.DEBUG = 0] = "DEBUG", n[n.VERBOSE = 1] = "VERBOSE", n[n.INFO = 2] = "INFO", n[n.WARN = 3] = "WARN", n[n.ERROR = 4] = "ERROR", n[n.SILENT = 5] = "SILENT";
    })(_ || (_ = {}));
    sr = { debug: _.DEBUG, verbose: _.VERBOSE, info: _.INFO, warn: _.WARN, error: _.ERROR, silent: _.SILENT }, Go = _.INFO, Ko = { [_.DEBUG]: "log", [_.VERBOSE]: "log", [_.INFO]: "info", [_.WARN]: "warn", [_.ERROR]: "error" }, Jo = (n, e, ...t) => {
      if (e < n.logLevel) return;
      let i = (/* @__PURE__ */ new Date()).toISOString(), r = Ko[e];
      if (r) console[r]("[".concat(i, "]  ").concat(n.name, ":"), ...t);
      else throw new Error("Attempted to log a message with an invalid logType (value: ".concat(e, ")"));
    }, _e = class {
      constructor(e) {
        this.name = e, this._logLevel = Go, this._logHandler = Jo, this._userLogHandler = null, cn.push(this);
      }
      get logLevel() {
        return this._logLevel;
      }
      set logLevel(e) {
        if (!(e in _)) throw new TypeError('Invalid value "'.concat(e, '" assigned to `logLevel`'));
        this._logLevel = e;
      }
      setLogLevel(e) {
        this._logLevel = typeof e == "string" ? sr[e] : e;
      }
      get logHandler() {
        return this._logHandler;
      }
      set logHandler(e) {
        if (typeof e != "function") throw new TypeError("Value assigned to `logHandler` must be a function");
        this._logHandler = e;
      }
      get userLogHandler() {
        return this._userLogHandler;
      }
      set userLogHandler(e) {
        this._userLogHandler = e;
      }
      debug(...e) {
        this._userLogHandler && this._userLogHandler(this, _.DEBUG, ...e), this._logHandler(this, _.DEBUG, ...e);
      }
      log(...e) {
        this._userLogHandler && this._userLogHandler(this, _.VERBOSE, ...e), this._logHandler(this, _.VERBOSE, ...e);
      }
      info(...e) {
        this._userLogHandler && this._userLogHandler(this, _.INFO, ...e), this._logHandler(this, _.INFO, ...e);
      }
      warn(...e) {
        this._userLogHandler && this._userLogHandler(this, _.WARN, ...e), this._logHandler(this, _.WARN, ...e);
      }
      error(...e) {
        this._userLogHandler && this._userLogHandler(this, _.ERROR, ...e), this._logHandler(this, _.ERROR, ...e);
      }
    };
  });
  function Xo() {
    return cr || (cr = [IDBDatabase, IDBObjectStore, IDBIndex, IDBCursor, IDBTransaction]);
  }
  function Qo() {
    return ur || (ur = [IDBCursor.prototype.advance, IDBCursor.prototype.continue, IDBCursor.prototype.continuePrimaryKey]);
  }
  function Zo(n) {
    let e = new Promise((t, i) => {
      let r = () => {
        n.removeEventListener("success", s), n.removeEventListener("error", o);
      }, s = () => {
        t(M(n.result)), r();
      }, o = () => {
        i(n.error), r();
      };
      n.addEventListener("success", s), n.addEventListener("error", o);
    });
    return e.then((t) => {
      t instanceof IDBCursor && lr.set(t, n);
    }).catch(() => {
    }), hn.set(e, n), e;
  }
  function ea(n) {
    if (ln.has(n)) return;
    let e = new Promise((t, i) => {
      let r = () => {
        n.removeEventListener("complete", s), n.removeEventListener("error", o), n.removeEventListener("abort", o);
      }, s = () => {
        t(), r();
      }, o = () => {
        i(n.error || new DOMException("AbortError", "AbortError")), r();
      };
      n.addEventListener("complete", s), n.addEventListener("error", o), n.addEventListener("abort", o);
    });
    ln.set(n, e);
  }
  function hr(n) {
    dn = n(dn);
  }
  function ta(n) {
    return n === IDBDatabase.prototype.transaction && !("objectStoreNames" in IDBTransaction.prototype) ? function(e, ...t) {
      let i = n.call(st(this), e, ...t);
      return dr.set(i, e.sort ? e.sort() : [e]), M(i);
    } : Qo().includes(n) ? function(...e) {
      return n.apply(st(this), e), M(lr.get(this));
    } : function(...e) {
      return M(n.apply(st(this), e));
    };
  }
  function na(n) {
    return typeof n == "function" ? ta(n) : (n instanceof IDBTransaction && ea(n), Yo(n, Xo()) ? new Proxy(n, dn) : n);
  }
  function M(n) {
    if (n instanceof IDBRequest) return Zo(n);
    if (un.has(n)) return un.get(n);
    let e = na(n);
    return e !== n && (un.set(n, e), hn.set(e, n)), e;
  }
  var Yo, cr, ur, lr, ln, dr, un, hn, dn, st, fn = V(() => {
    Yo = (n, e) => e.some((t) => n instanceof t);
    lr = /* @__PURE__ */ new WeakMap(), ln = /* @__PURE__ */ new WeakMap(), dr = /* @__PURE__ */ new WeakMap(), un = /* @__PURE__ */ new WeakMap(), hn = /* @__PURE__ */ new WeakMap();
    dn = { get(n, e, t) {
      if (n instanceof IDBTransaction) {
        if (e === "done") return ln.get(n);
        if (e === "objectStoreNames") return n.objectStoreNames || dr.get(n);
        if (e === "store") return t.objectStoreNames[1] ? void 0 : t.objectStore(t.objectStoreNames[0]);
      }
      return M(n[e]);
    }, set(n, e, t) {
      return n[e] = t, true;
    }, has(n, e) {
      return n instanceof IDBTransaction && (e === "done" || e === "store") ? true : e in n;
    } };
    st = (n) => hn.get(n);
  });
  function pr(n, e, { blocked: t, upgrade: i, blocking: r, terminated: s } = {}) {
    let o = indexedDB.open(n, e), c = M(o);
    return i && o.addEventListener("upgradeneeded", (u) => {
      i(M(o.result), u.oldVersion, u.newVersion, M(o.transaction), u);
    }), t && o.addEventListener("blocked", (u) => t(u.oldVersion, u.newVersion, u)), c.then((u) => {
      s && u.addEventListener("close", () => s()), r && u.addEventListener("versionchange", (l) => r(l.oldVersion, l.newVersion, l));
    }).catch(() => {
    }), c;
  }
  function fr(n, e) {
    if (!(n instanceof IDBDatabase && !(e in n) && typeof e == "string")) return;
    if (pn.get(e)) return pn.get(e);
    let t = e.replace(/FromIndex$/, ""), i = e !== t, r = ra.includes(t);
    if (!(t in (i ? IDBIndex : IDBObjectStore).prototype) || !(r || ia.includes(t))) return;
    let s = function(o, ...c) {
      return a(this, null, function* () {
        let u = this.transaction(o, r ? "readwrite" : "readonly"), l = u.store;
        return i && (l = l.index(c.shift())), (yield Promise.all([l[t](...c), r && u.done]))[0];
      });
    };
    return pn.set(e, s), s;
  }
  var ia, ra, pn, mr = V(() => {
    fn();
    fn();
    ia = ["get", "getKey", "getAll", "getAllKeys", "count"], ra = ["put", "add", "delete", "clear"], pn = /* @__PURE__ */ new Map();
    hr((n) => k(g({}, n), { get: (e, t, i) => fr(e, t) || n.get(e, t, i), has: (e, t) => !!fr(e, t) || n.has(e, t) }));
  });
  var Sn = {};
  Wi(Sn, { FirebaseError: () => O, SDK_VERSION: () => oe, _DEFAULT_ENTRY_NAME: () => Oe, _addComponent: () => In, _addOrOverwriteComponent: () => Ma, _apps: () => Y, _clearComponents: () => Fa, _components: () => Ee, _getProvider: () => De, _isFirebaseApp: () => vn, _isFirebaseServerApp: () => w, _isFirebaseServerAppSettings: () => yr, _registerComponent: () => se, _removeServiceInstance: () => Ua, _serverApps: () => Ie, _setTrustedScriptSrc: () => An, deleteApp: () => Tr, getApp: () => bn, getApps: () => Ha, initializeApp: () => wr, initializeServerApp: () => Va, onLog: () => Wa, registerVersion: () => J, setLogLevel: () => Ba });
  function sa(n) {
    let e = n.getComponent();
    return (e == null ? void 0 : e.type) === "VERSION";
  }
  function In(n, e) {
    try {
      n.container.addComponent(e);
    } catch (t) {
      U.debug("Component ".concat(e.name, " failed to register with FirebaseApp ").concat(n.name), t);
    }
  }
  function Ma(n, e) {
    n.container.addOrOverwriteComponent(e);
  }
  function se(n) {
    let e = n.name;
    if (Ee.has(e)) return U.debug("There were multiple attempts to register component ".concat(e, ".")), false;
    Ee.set(e, n);
    for (let t of Y.values()) In(t, n);
    for (let t of Ie.values()) In(t, n);
    return true;
  }
  function De(n, e) {
    let t = n.container.getProvider("heartbeat").getImmediate({ optional: true });
    return t && t.triggerHeartbeat(), n.container.getProvider(e);
  }
  function Ua(n, e, t = Oe) {
    De(n, e).clearInstance(t);
  }
  function vn(n) {
    return n.options !== void 0;
  }
  function yr(n) {
    return vn(n) ? false : "authIdToken" in n || "appCheckToken" in n || "releaseOnDeref" in n || "automaticDataCollectionEnabled" in n;
  }
  function w(n) {
    return n == null ? false : n.settings !== void 0;
  }
  function Fa() {
    Ee.clear();
  }
  function gr(n, e) {
    let t = Ce(n.split(".")[1]);
    if (t === null) {
      console.error("FirebaseServerApp ".concat(e, " is invalid: second part could not be parsed."));
      return;
    }
    if (JSON.parse(t).exp === void 0) {
      console.error("FirebaseServerApp ".concat(e, " is invalid: expiration claim could not be parsed"));
      return;
    }
    let r = JSON.parse(t).exp * 1e3, s = (/* @__PURE__ */ new Date()).getTime();
    r - s <= 0 && console.error("FirebaseServerApp ".concat(e, " is invalid: the token has expired."));
  }
  function wr(n, e = {}) {
    let t = n;
    typeof e != "object" && (e = { name: e });
    let i = g({ name: Oe, automaticDataCollectionEnabled: true }, e), r = i.name;
    if (typeof r != "string" || !r) throw P.create("bad-app-name", { appName: String(r) });
    if (t || (t = tt()), !t) throw P.create("no-options");
    let s = Y.get(r);
    if (s) if (K(t, s.options)) {
      if (K(i, s.config)) return s;
      throw P.create("duplicate-app", { appName: r, mismatchedParam: "config", oldValue: JSON.stringify(s.config), newValue: JSON.stringify(i) });
    } else throw P.create("duplicate-app", { appName: r, mismatchedParam: "options", oldValue: JSON.stringify(s.options), newValue: JSON.stringify(t) });
    let o = new ke(r);
    for (let u of Ee.values()) o.addComponent(u);
    let c = new ct(t, i, o);
    return Y.set(r, c), c;
  }
  function Va(n, e = {}) {
    if (Ji() && !on()) throw P.create("invalid-server-app-environment");
    let t, i = e || {};
    if (n && (vn(n) ? t = n.options : yr(n) ? i = n : t = n), i.automaticDataCollectionEnabled === void 0 && (i.automaticDataCollectionEnabled = true), t || (t = tt()), !t) throw P.create("no-options");
    let r = g(g({}, i), t);
    r.releaseOnDeref !== void 0 && delete r.releaseOnDeref;
    let s = (h) => [...h].reduce((f, p) => Math.imul(31, f) + p.charCodeAt(0) | 0, 0);
    if (i.releaseOnDeref !== void 0 && typeof FinalizationRegistry == "undefined") throw P.create("finalization-registry-not-supported", {});
    let o = "" + s(JSON.stringify(r)), c = Ie.get(o);
    if (c) return c.incRefCount(i.releaseOnDeref), c;
    let u = new ke(o);
    for (let h of Ee.values()) u.addComponent(h);
    let l = new En(t, i, o, u);
    return Ie.set(o, l), l;
  }
  function bn(n = Oe) {
    let e = Y.get(n);
    if (!e && n === Oe && tt()) return wr();
    if (!e) throw P.create("no-app", { appName: n });
    return e;
  }
  function Ha() {
    return Array.from(Y.values());
  }
  function Tr(n) {
    return a(this, null, function* () {
      let e = false, t = n.name;
      Y.has(t) ? (e = true, Y.delete(t)) : Ie.has(t) && n.decRefCount() <= 0 && (Ie.delete(t), e = true), e && (yield Promise.all(n.container.getProviders().map((i) => i.delete())), n.isDeleted = true);
    });
  }
  function J(n, e, t) {
    var o;
    let i = (o = La[n]) != null ? o : n;
    t && (i += "-".concat(t));
    let r = i.match(/\s|\//), s = e.match(/\s|\//);
    if (r || s) {
      let c = ['Unable to register library "'.concat(i, '" with version "').concat(e, '":')];
      r && c.push('library name "'.concat(i, '" contains illegal characters (whitespace or "/")')), r && s && c.push("and"), s && c.push('version name "'.concat(e, '" contains illegal characters (whitespace or "/")')), U.warn(c.join(" "));
      return;
    }
    se(new L("".concat(i, "-version"), () => ({ library: i, version: e }), "VERSION"));
  }
  function Wa(n, e) {
    if (n !== null && typeof n != "function") throw P.create("invalid-log-argument");
    ar(n, e);
  }
  function Ba(n) {
    or(n);
  }
  function vr() {
    return mn || (mn = pr($a, za, { upgrade: (n, e) => {
      switch (e) {
        case 0:
          try {
            n.createObjectStore(Ne);
          } catch (t) {
            console.warn(t);
          }
      }
    } }).catch((n) => {
      throw P.create("idb-open", { originalErrorMessage: n.message });
    })), mn;
  }
  function ja(n) {
    return a(this, null, function* () {
      try {
        let t = (yield vr()).transaction(Ne), i = yield t.objectStore(Ne).get(br(n));
        return yield t.done, i;
      } catch (e) {
        if (e instanceof O) U.warn(e.message);
        else {
          let t = P.create("idb-get", { originalErrorMessage: e == null ? void 0 : e.message });
          U.warn(t.message);
        }
      }
    });
  }
  function _r(n, e) {
    return a(this, null, function* () {
      try {
        let i = (yield vr()).transaction(Ne, "readwrite");
        yield i.objectStore(Ne).put(e, br(n)), yield i.done;
      } catch (t) {
        if (t instanceof O) U.warn(t.message);
        else {
          let i = P.create("idb-set", { originalErrorMessage: t == null ? void 0 : t.message });
          U.warn(i.message);
        }
      }
    });
  }
  function br(n) {
    return "".concat(n.name, "!").concat(n.options.appId);
  }
  function Ir() {
    return (/* @__PURE__ */ new Date()).toISOString().substring(0, 10);
  }
  function Ka(n, e = qa) {
    let t = [], i = n.slice();
    for (let r of n) {
      let s = t.find((o) => o.agent === r.agent);
      if (s) {
        if (s.dates.push(r.date), Er(t) > e) {
          s.dates.pop();
          break;
        }
      } else if (t.push({ agent: r.agent, dates: [r.date] }), Er(t) > e) {
        t.pop();
        break;
      }
      i = i.slice(1);
    }
    return { heartbeatsToSend: t, unsentEntries: i };
  }
  function Er(n) {
    return nn(JSON.stringify({ version: 2, heartbeats: n })).length;
  }
  function Ja(n) {
    if (n.length === 0) return -1;
    let e = 0, t = n[0].date;
    for (let i = 1; i < n.length; i++) n[i].date < t && (t = n[i].date, e = i);
    return e;
  }
  function Ya(n) {
    se(new L("platform-logger", (e) => new gn(e), "PRIVATE")), se(new L("heartbeat", (e) => new yn(e), "PRIVATE")), J(at, _n, n), J(at, _n, "esm2020"), J("fire-js", "");
  }
  function Sr(n) {
    if (!Xa.some((t) => n.startsWith(t) && (n.length === t.length || n.charAt(t.length) === "?"))) throw new TypeError("Firebase: Refusing to load untrusted script URL: ".concat(n));
    return n;
  }
  function Qa() {
    if (ot === void 0) {
      ot = null;
      let n = typeof window != "undefined" ? window.trustedTypes : void 0;
      if (n != null && n.createPolicy) try {
        ot = n.createPolicy(Tn, { createScriptURL: Sr });
      } catch (e) {
        Ar = true;
      }
    }
    return ot;
  }
  function An(n, e) {
    Sr(e);
    let t = Qa();
    if (t) {
      n.src = t.createScriptURL(e);
      return;
    }
    try {
      n.src = e;
    } catch (i) {
      throw Ar && U.error("Unable to load ".concat(e, ' because this page requires Trusted Types for scripts but does not allow the "').concat(Tn, '" Trusted Types policy. To fix this, add "').concat(Tn, "\" to the trusted-types directive of the page's Content-Security-Policy.")), i;
    }
  }
  var gn, at, _n, U, oa, aa, ca, ua, la, da, ha, fa, pa, ma, ga, _a, Ia, Ea, ya, wa, Ta, va, ba, Aa, Sa, Pa, Ra, Ca, ka, Oa, Na, Da, Oe, La, Y, Ie, Ee, xa, P, ct, En, oe, $a, za, Ne, mn, qa, Ga, yn, wn, Tn, Xa, ot, Ar, ut = V(() => {
    it();
    rt();
    ge();
    ge();
    mr();
    gn = class {
      constructor(e) {
        this.container = e;
      }
      getPlatformInfoString() {
        return this.container.getProviders().map((t) => {
          if (sa(t)) {
            let i = t.getImmediate();
            return "".concat(i.library, "/").concat(i.version);
          } else return null;
        }).filter((t) => t).join(" ");
      }
    };
    at = "@firebase/app", _n = "0.16.7";
    U = new _e("@firebase/app"), oa = "@firebase/app-compat", aa = "@firebase/analytics-compat", ca = "@firebase/analytics", ua = "@firebase/app-check-compat", la = "@firebase/app-check", da = "@firebase/auth", ha = "@firebase/auth-compat", fa = "@firebase/crashlytics", pa = "@firebase/database", ma = "@firebase/data-connect", ga = "@firebase/database-compat", _a = "@firebase/functions", Ia = "@firebase/functions-compat", Ea = "@firebase/installations", ya = "@firebase/installations-compat", wa = "@firebase/messaging", Ta = "@firebase/messaging-compat", va = "@firebase/performance", ba = "@firebase/performance-compat", Aa = "@firebase/remote-config", Sa = "@firebase/remote-config-compat", Pa = "@firebase/storage", Ra = "@firebase/storage-compat", Ca = "@firebase/firestore", ka = "@firebase/ai", Oa = "@firebase/firestore-compat", Na = "firebase", Da = "13.4.0";
    Oe = "[DEFAULT]", La = { [at]: "fire-core", [oa]: "fire-core-compat", [ca]: "fire-analytics", [aa]: "fire-analytics-compat", [la]: "fire-app-check", [ua]: "fire-app-check-compat", [da]: "fire-auth", [ha]: "fire-auth-compat", [fa]: "fire-cls", [pa]: "fire-rtdb", [ma]: "fire-data-connect", [ga]: "fire-rtdb-compat", [_a]: "fire-fn", [Ia]: "fire-fn-compat", [Ea]: "fire-iid", [ya]: "fire-iid-compat", [wa]: "fire-fcm", [Ta]: "fire-fcm-compat", [va]: "fire-perf", [ba]: "fire-perf-compat", [Aa]: "fire-rc", [Sa]: "fire-rc-compat", [Pa]: "fire-gcs", [Ra]: "fire-gcs-compat", [Ca]: "fire-fst", [Oa]: "fire-fst-compat", [ka]: "fire-vertex", "fire-js": "fire-js", [Na]: "fire-js-all" };
    Y = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new Map(), Ee = /* @__PURE__ */ new Map();
    xa = { "no-app": "No Firebase App '{$appName}' has been created - call initializeApp() first", "bad-app-name": "Illegal App name: '{$appName}'", "duplicate-app": "Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.", "app-deleted": "Firebase App named '{$appName}' already deleted", "server-app-deleted": "Firebase Server App has been deleted", "no-options": "Need to provide options, when not being deployed to hosting via source.", "invalid-app-argument": "firebase.{$appName}() takes either no argument or a Firebase App instance.", "invalid-log-argument": "First argument to `onLog` must be null or a function.", "idb-open": "Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.", "idb-get": "Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.", "idb-set": "Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.", "idb-delete": "Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.", "finalization-registry-not-supported": "FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.", "invalid-server-app-environment": "FirebaseServerApp is not for use in browser environments." }, P = new H("app", "Firebase", xa);
    ct = class {
      constructor(e, t, i) {
        this._isDeleted = false, this._options = g({}, e), this._config = g({}, t), this._name = t.name, this._automaticDataCollectionEnabled = t.automaticDataCollectionEnabled, this._container = i, this.container.addComponent(new L("app", () => this, "PUBLIC"));
      }
      get automaticDataCollectionEnabled() {
        return this.checkDestroyed(), this._automaticDataCollectionEnabled;
      }
      set automaticDataCollectionEnabled(e) {
        this.checkDestroyed(), this._automaticDataCollectionEnabled = e;
      }
      get name() {
        return this.checkDestroyed(), this._name;
      }
      get options() {
        return this.checkDestroyed(), this._options;
      }
      get config() {
        return this.checkDestroyed(), this._config;
      }
      get container() {
        return this._container;
      }
      get isDeleted() {
        return this._isDeleted;
      }
      set isDeleted(e) {
        this._isDeleted = e;
      }
      checkDestroyed() {
        if (this.isDeleted) throw P.create("app-deleted", { appName: this._name });
      }
    };
    En = class extends ct {
      constructor(e, t, i, r) {
        let s = t.automaticDataCollectionEnabled !== void 0 ? t.automaticDataCollectionEnabled : true, o = { name: i, automaticDataCollectionEnabled: s };
        if (e.apiKey !== void 0) super(e, o, r);
        else {
          let c = e;
          super(c.options, o, r);
        }
        this._serverConfig = g({ automaticDataCollectionEnabled: s }, t), this._serverConfig.authIdToken && gr(this._serverConfig.authIdToken, "authIdToken"), this._serverConfig.appCheckToken && gr(this._serverConfig.appCheckToken, "appCheckToken"), this._finalizationRegistry = null, typeof FinalizationRegistry != "undefined" && (this._finalizationRegistry = new FinalizationRegistry(() => {
          this.automaticCleanup();
        })), this._refCount = 0, this.incRefCount(this._serverConfig.releaseOnDeref), this._serverConfig.releaseOnDeref = void 0, t.releaseOnDeref = void 0, J(at, _n, "serverapp");
      }
      toJSON() {
      }
      get refCount() {
        return this._refCount;
      }
      incRefCount(e) {
        this.isDeleted || (this._refCount++, e !== void 0 && this._finalizationRegistry !== null && this._finalizationRegistry.register(e, this));
      }
      decRefCount() {
        return this.isDeleted ? 0 : --this._refCount;
      }
      automaticCleanup() {
        this.isDeleted || Tr(this);
      }
      get settings() {
        return this.checkDestroyed(), this._serverConfig;
      }
      checkDestroyed() {
        if (this.isDeleted) throw P.create("server-app-deleted");
      }
    };
    oe = Da;
    $a = "firebase-heartbeat-database", za = 1, Ne = "firebase-heartbeat-store", mn = null;
    qa = 1024, Ga = 30, yn = class {
      constructor(e) {
        this.container = e, this._heartbeatsCache = null;
        let t = this.container.getProvider("app").getImmediate();
        this._storage = new wn(t), this._heartbeatsCachePromise = this._storage.read().then((i) => (this._heartbeatsCache = i, i));
      }
      triggerHeartbeat() {
        return a(this, null, function* () {
          var e, t;
          try {
            let r = this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(), s = Ir();
            if (((e = this._heartbeatsCache) == null ? void 0 : e.heartbeats) == null && (this._heartbeatsCache = yield this._heartbeatsCachePromise, ((t = this._heartbeatsCache) == null ? void 0 : t.heartbeats) == null) || this._heartbeatsCache.lastSentHeartbeatDate === s || this._heartbeatsCache.heartbeats.some((o) => o.date === s)) return;
            if (this._heartbeatsCache.heartbeats.push({ date: s, agent: r }), this._heartbeatsCache.heartbeats.length > Ga) {
              let o = Ja(this._heartbeatsCache.heartbeats);
              this._heartbeatsCache.heartbeats.splice(o, 1);
            }
            return this._storage.overwrite(this._heartbeatsCache);
          } catch (i) {
            U.warn(i);
          }
        });
      }
      getHeartbeatsHeader() {
        return a(this, null, function* () {
          var e;
          try {
            if (this._heartbeatsCache === null && (yield this._heartbeatsCachePromise), ((e = this._heartbeatsCache) == null ? void 0 : e.heartbeats) == null || this._heartbeatsCache.heartbeats.length === 0) return "";
            let t = Ir(), { heartbeatsToSend: i, unsentEntries: r } = Ka(this._heartbeatsCache.heartbeats), s = nn(JSON.stringify({ version: 2, heartbeats: i }));
            return this._heartbeatsCache.lastSentHeartbeatDate = t, r.length > 0 ? (this._heartbeatsCache.heartbeats = r, yield this._storage.overwrite(this._heartbeatsCache)) : (this._heartbeatsCache.heartbeats = [], this._storage.overwrite(this._heartbeatsCache)), s;
          } catch (t) {
            return U.warn(t), "";
          }
        });
      }
    };
    wn = class {
      constructor(e) {
        this.app = e, this._canUseIndexedDBPromise = this.runIndexedDBEnvironmentCheck();
      }
      runIndexedDBEnvironmentCheck() {
        return a(this, null, function* () {
          return er() ? tr().then(() => true).catch(() => false) : false;
        });
      }
      read() {
        return a(this, null, function* () {
          if (yield this._canUseIndexedDBPromise) {
            let t = yield ja(this.app);
            return t != null && t.heartbeats ? t : { heartbeats: [] };
          } else return { heartbeats: [] };
        });
      }
      overwrite(e) {
        return a(this, null, function* () {
          var i;
          if (yield this._canUseIndexedDBPromise) {
            let r = yield this.read();
            return _r(this.app, { lastSentHeartbeatDate: (i = e.lastSentHeartbeatDate) != null ? i : r.lastSentHeartbeatDate, heartbeats: e.heartbeats });
          } else return;
        });
      }
      add(e) {
        return a(this, null, function* () {
          var i;
          if (yield this._canUseIndexedDBPromise) {
            let r = yield this.read();
            return _r(this.app, { lastSentHeartbeatDate: (i = e.lastSentHeartbeatDate) != null ? i : r.lastSentHeartbeatDate, heartbeats: [...r.heartbeats, ...e.heartbeats] });
          } else return;
        });
      }
    };
    Tn = "firebase-js-sdk-policy", Xa = ["https://www.googletagmanager.com/gtag/js", "https://apis.google.com/js/api.js", "https://www.google.com/recaptcha/api.js", "https://www.google.com/recaptcha/enterprise.js"], Ar = false;
    Ya("");
  });
  function Za() {
    return { "admin-restricted-operation": "This operation is restricted to administrators only.", "argument-error": "", "app-not-authorized": "This app, identified by the domain where it's hosted, is not authorized to use Firebase Authentication with the provided API key. Review your key configuration in the Google API console.", "app-not-installed": "The requested mobile application corresponding to the identifier (Android package name or iOS bundle ID) provided is not installed on this device.", "captcha-check-failed": "The reCAPTCHA response token provided is either invalid, expired, already used or the domain associated with it does not match the list of whitelisted domains.", "code-expired": "The SMS code has expired. Please re-send the verification code to try again.", "cordova-not-ready": "Cordova framework is not ready.", "cors-unsupported": "This browser is not supported.", "credential-already-in-use": "This credential is already associated with a different user account.", "custom-token-mismatch": "The custom token corresponds to a different audience.", "requires-recent-login": "This operation is sensitive and requires recent authentication. Log in again before retrying this request.", "dependent-sdk-initialized-before-auth": "Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK.", "dynamic-link-not-activated": "Please activate Dynamic Links in the Firebase Console and agree to the terms and conditions.", "email-change-needs-verification": "Multi-factor users must always have a verified email.", "email-already-in-use": "The email address is already in use by another account.", "emulator-config-failed": 'Auth instance has already been used to make a network call. Auth can no longer be configured to use the emulator. Try calling "connectAuthEmulator()" sooner.', "expired-action-code": "The action code has expired.", "cancelled-popup-request": "This operation has been cancelled due to another conflicting popup being opened.", "internal-error": "An internal AuthError has occurred.", "invalid-app-credential": "The phone verification request contains an invalid application verifier. The reCAPTCHA token response is either invalid or expired.", "invalid-app-id": "The mobile app identifier is not registered for the current project.", "invalid-user-token": "This user's credential isn't valid for this project. This can happen if the user's token has been tampered with, or if the user isn't for the project associated with this API key.", "invalid-auth-event": "An internal AuthError has occurred.", "invalid-verification-code": "The SMS verification code used to create the phone auth credential is invalid. Please resend the verification code sms and be sure to use the verification code provided by the user.", "invalid-continue-uri": "The continue URL provided in the request is invalid.", "invalid-cordova-configuration": "The following Cordova plugins must be installed to enable OAuth sign-in: cordova-plugin-buildinfo, cordova-universal-links-plugin, cordova-plugin-browsertab, cordova-plugin-inappbrowser and cordova-plugin-customurlscheme.", "invalid-custom-token": "The custom token format is incorrect. Please check the documentation.", "invalid-dynamic-link-domain": "The provided dynamic link domain is not configured or authorized for the current project.", "invalid-email": "The email address is badly formatted.", "invalid-emulator-scheme": "Emulator URL must start with a valid scheme (http:// or https://).", "invalid-api-key": "Your API key is invalid, please check you have copied it correctly.", "invalid-cert-hash": "The SHA-1 certificate hash provided is invalid.", "invalid-credential": "The supplied auth credential is incorrect, malformed or has expired.", "invalid-message-payload": "The email template corresponding to this action contains invalid characters in its message. Please fix by going to the Auth email templates section in the Firebase Console.", "invalid-multi-factor-session": "The request does not contain a valid proof of first factor successful sign-in.", "invalid-oauth-provider": "EmailAuthProvider is not supported for this operation. This operation only supports OAuth providers.", "invalid-oauth-client-id": "The OAuth client ID provided is either invalid or does not match the specified API key.", "unauthorized-domain": "This domain is not authorized for OAuth operations for your Firebase project. Edit the list of authorized domains from the Firebase console.", "invalid-action-code": "The action code is invalid. This can happen if the code is malformed, expired, or has already been used.", "wrong-password": "The password is invalid or the user does not have a password.", "invalid-persistence-type": "The specified persistence type is invalid. It can only be local, session or none.", "invalid-phone-number": "The format of the phone number provided is incorrect. Please enter the phone number in a format that can be parsed into E.164 format. E.164 phone numbers are written in the format [+][country code][subscriber number including area code].", "invalid-provider-id": "The specified provider ID is invalid.", "invalid-recipient-email": "The email corresponding to this action failed to send as the provided recipient email address is invalid.", "invalid-sender": "The email template corresponding to this action contains an invalid sender email or name. Please fix by going to the Auth email templates section in the Firebase Console.", "invalid-verification-id": "The verification ID used to create the phone auth credential is invalid.", "invalid-tenant-id": "The Auth instance's tenant ID is invalid.", "login-blocked": "Login blocked by user-provided method: {$originalMessage}", "missing-android-pkg-name": "An Android Package Name must be provided if the Android App is required to be installed.", "auth-domain-config-required": "Be sure to include authDomain when calling firebase.initializeApp(), by following the instructions in the Firebase console.", "missing-app-credential": "The phone verification request is missing an application verifier assertion. A reCAPTCHA response token needs to be provided.", "missing-verification-code": "The phone auth credential was created with an empty SMS verification code.", "missing-continue-uri": "A continue URL must be provided in the request.", "missing-iframe-start": "An internal AuthError has occurred.", "missing-ios-bundle-id": "An iOS Bundle ID must be provided if an App Store ID is provided.", "missing-or-invalid-nonce": "The request does not contain a valid nonce. This can occur if the SHA-256 hash of the provided raw nonce does not match the hashed nonce in the ID token payload.", "missing-password": "A non-empty password must be provided", "missing-multi-factor-info": "No second factor identifier is provided.", "missing-multi-factor-session": "The request is missing proof of first factor successful sign-in.", "missing-phone-number": "To send verification codes, provide a phone number for the recipient.", "missing-verification-id": "The phone auth credential was created with an empty verification ID.", "app-deleted": "This instance of FirebaseApp has been deleted.", "multi-factor-info-not-found": "The user does not have a second factor matching the identifier provided.", "multi-factor-auth-required": "Proof of ownership of a second factor is required to complete sign-in.", "account-exists-with-different-credential": "An account already exists with the same email address but different sign-in credentials. Sign in using a provider associated with this email address.", "network-request-failed": "A network AuthError (such as timeout, interrupted connection or unreachable host) has occurred.", "no-auth-event": "An internal AuthError has occurred.", "no-such-provider": "User was not linked to an account with the given provider.", "null-user": "A null user object was provided as the argument for an operation which requires a non-null user object.", "operation-not-allowed": "The given sign-in provider is disabled for this Firebase project. Enable it in the Firebase console, under the sign-in method tab of the Auth section.", "operation-not-supported-in-this-environment": 'This operation is not supported in the environment this application is running on. "location.protocol" must be http, https or chrome-extension and web storage must be enabled.', "popup-blocked": "Unable to establish a connection with the popup. It may have been blocked by the browser.", "popup-closed-by-user": "The popup has been closed by the user before finalizing the operation.", "provider-already-linked": "User can only be linked to one identity for the given provider.", "quota-exceeded": "The project's quota for this operation has been exceeded.", "redirect-cancelled-by-user": "The redirect operation has been cancelled by the user before finalizing.", "redirect-operation-pending": "A redirect sign-in operation is already pending.", "rejected-credential": "The request contains malformed or mismatching credentials.", "second-factor-already-in-use": "The second factor is already enrolled on this account.", "maximum-second-factor-count-exceeded": "The maximum allowed number of second factors on a user has been exceeded.", "tenant-id-mismatch": "The provided tenant ID does not match the Auth instance's tenant ID", timeout: "The operation has timed out.", "user-token-expired": "The user's credential is no longer valid. The user must sign in again.", "too-many-requests": "We have blocked all requests from this device due to unusual activity. Try again later.", "unauthorized-continue-uri": "The domain of the continue URL is not whitelisted.  Please whitelist the domain in the Firebase console.", "unsupported-first-factor": "Enrolling a second factor or signing in with a multi-factor account requires sign-in with a supported first factor.", "unsupported-persistence-type": "The current environment does not support the specified persistence type.", "unsupported-tenant-operation": "This operation is not supported in a multi-tenant context.", "unverified-email": "The operation requires a verified email.", "user-cancelled": "The user did not grant your application the permissions it requested.", "user-not-found": "There is no user record corresponding to this identifier. The user may have been deleted.", "user-disabled": "The user account has been disabled by an administrator.", "user-mismatch": "The supplied credentials do not correspond to the previously signed in user.", "user-signed-out": "", "weak-password": "The password must be 6 characters long or more.", "web-storage-unsupported": "This browser is not supported or 3rd party cookies and data may be disabled.", "already-initialized": "initializeAuth() has already been called with different options. To avoid this error, call initializeAuth() with the same options as when it was originally called, or call getAuth() to return the already initialized instance.", "missing-recaptcha-token": "The reCAPTCHA token is missing when sending request to the backend.", "invalid-recaptcha-token": "The reCAPTCHA token is invalid when sending request to the backend.", "invalid-recaptcha-action": "The reCAPTCHA action is invalid when sending request to the backend.", "recaptcha-not-enabled": "reCAPTCHA Enterprise integration is not enabled for this project.", "missing-client-type": "The reCAPTCHA client type is missing when sending request to the backend.", "missing-recaptcha-version": "The reCAPTCHA version is missing when sending request to the backend.", "invalid-req-type": "Invalid request parameters.", "invalid-recaptcha-version": "The reCAPTCHA version is invalid when sending request to the backend.", "unsupported-password-policy-schema-version": "The password policy received from the backend uses a schema version that is not supported by this version of the Firebase SDK.", "password-does-not-meet-requirements": "The password does not meet the requirements.", "invalid-hosting-link-domain": "The provided Hosting link domain is not configured in Firebase Hosting or is not owned by the current project. This cannot be a default Hosting domain (`web.app` or `firebaseapp.com`)." };
  }
  function Zr() {
    return { "dependent-sdk-initialized-before-auth": "Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK." };
  }
  function ht(n, ...e) {
    _t.logLevel <= _.WARN && _t.warn("Auth (".concat(oe, "): ").concat(n), ...e);
  }
  function ft(n, ...e) {
    _t.logLevel <= _.ERROR && _t.error("Auth (".concat(oe, "): ").concat(n), ...e);
  }
  function R(n, ...e) {
    throw ai(n, ...e);
  }
  function S(n, ...e) {
    return ai(n, ...e);
  }
  function Bt(n, e, t) {
    let i = k(g({}, oi()), { [e]: t });
    return new H("auth", "Firebase", i).create(e, { appName: n.name });
  }
  function b(n) {
    return Bt(n, "operation-not-supported-in-this-environment", "Operations that alter the current user are not supported in conjunction with FirebaseServerApp");
  }
  function Pe(n, e, t) {
    let i = t;
    if (!(e instanceof i)) throw i.name !== e.constructor.name && R(n, "argument-error"), Bt(n, "argument-error", "Type of ".concat(e.constructor.name, " does not match expected instance.Did you pass a reference from a different Auth SDK?"));
  }
  function ai(n, ...e) {
    if (typeof n != "string") {
      let t = e[0], i = [...e.slice(1)];
      return i[0] && (i[0].appName = n.name), n._errorFactory.create(t, ...i);
    }
    return ts.create(n, ...e);
  }
  function d(n, e, ...t) {
    if (!n) throw ai(e, ...t);
  }
  function F(n) {
    let e = "INTERNAL ASSERTION FAILED: " + n;
    throw ft(e), new Error(e);
  }
  function $(n, e) {
    n || F(e);
  }
  function Be() {
    var n;
    return typeof self != "undefined" && ((n = self.location) == null ? void 0 : n.href) || "";
  }
  function ci() {
    return Pr() === "http:" || Pr() === "https:";
  }
  function Pr() {
    var n;
    return typeof self != "undefined" && ((n = self.location) == null ? void 0 : n.protocol) || null;
  }
  function ec() {
    return typeof navigator != "undefined" && navigator && "onLine" in navigator && typeof navigator.onLine == "boolean" && (ci() || Xi() || "connection" in navigator) ? navigator.onLine : true;
  }
  function tc() {
    if (typeof navigator == "undefined") return null;
    let n = navigator;
    return n.languages && n.languages[0] || n.language || null;
  }
  function ui(n, e) {
    $(n.emulator, "Emulator should always be set here");
    let { url: t } = n.emulator;
    return e ? "".concat(t).concat(e.startsWith("/") ? e.slice(1) : e) : t;
  }
  function I(n, e) {
    return n.tenantId && !e.tenantId ? k(g({}, e), { tenantId: n.tenantId }) : e;
  }
  function E(s, o, c, u) {
    return a(this, arguments, function* (n, e, t, i, r = {}) {
      return is(n, r, () => a(null, null, function* () {
        let l = {}, h = {};
        i && (e === "GET" ? h = i : l = { body: JSON.stringify(i) });
        let f = ie(k(g({}, h), { key: n.config.apiKey })).slice(1), p = yield n._getAdditionalHeaders();
        p["Content-Type"] = "application/json", n.languageCode && (p["X-Firebase-Locale"] = n.languageCode);
        let y = g({ method: e, headers: p }, l);
        return Yi() || (y.referrerPolicy = "strict-origin-when-cross-origin"), n.emulatorConfig && nt(n.emulatorConfig.host) && (y.credentials = "include"), It.fetch()(yield rs(n, n.config.apiHost, t, f), y);
      }));
    });
  }
  function is(n, e, t) {
    return a(this, null, function* () {
      n._canInitEmulator = false;
      let i = g(g({}, nc), e);
      try {
        let r = new Ln(n), s = yield Promise.race([t(), r.promise]);
        r.clearNetworkTimeout();
        let o = yield s.json();
        if ("needConfirmation" in o) throw Me(n, "account-exists-with-different-credential", o);
        if (s.ok && !("errorMessage" in o)) return o;
        {
          let c = s.ok ? o.errorMessage : o.error.message, [u, l] = c.split(" : ");
          if (u === "FEDERATED_USER_ID_ALREADY_LINKED") throw Me(n, "credential-already-in-use", o);
          if (u === "EMAIL_EXISTS") throw Me(n, "email-already-in-use", o);
          if (u === "USER_DISABLED") throw Me(n, "user-disabled", o);
          let h = i[u] || u.toLowerCase().replace(/[_\s]+/g, "-");
          if (l) throw Bt(n, h, l);
          R(n, h);
        }
      } catch (r) {
        if (r instanceof O) throw r;
        R(n, "network-request-failed", { message: String(r) });
      }
    });
  }
  function G(s, o, c, u) {
    return a(this, arguments, function* (n, e, t, i, r = {}) {
      let l = yield E(n, e, t, i, r);
      return "mfaPendingCredential" in l && R(n, "multi-factor-auth-required", { _serverResponse: l }), l;
    });
  }
  function rs(n, e, t, i) {
    return a(this, null, function* () {
      let r = "".concat(e).concat(t, "?").concat(i), s = n, o = s.config.emulator ? ui(n.config, r) : "".concat(n.config.apiScheme, "://").concat(r);
      return ic.includes(t) && (yield s._persistenceManagerAvailable, s._getPersistenceType() === "COOKIE") ? s._getPersistence()._getFinalTarget(o).toString() : o;
    });
  }
  function sc(n) {
    switch (n) {
      case "ENFORCE":
        return "ENFORCE";
      case "AUDIT":
        return "AUDIT";
      case "OFF":
        return "OFF";
      default:
        return "ENFORCEMENT_STATE_UNSPECIFIED";
    }
  }
  function Me(n, e, t) {
    let i = { appName: n.name };
    t.email && (i.email = t.email), t.phoneNumber && (i.phoneNumber = t.phoneNumber);
    let r = S(n, e, i);
    return r.customData._tokenResponse = t, r;
  }
  function Rr(n) {
    return n !== void 0 && n.getResponse !== void 0;
  }
  function Cr(n) {
    return n !== void 0 && n.enterprise !== void 0;
  }
  function oc(n) {
    return a(this, null, function* () {
      return (yield E(n, "GET", "/v1/recaptchaParams")).recaptchaSiteKey || "";
    });
  }
  function ss(n, e) {
    return a(this, null, function* () {
      return E(n, "GET", "/v2/recaptchaConfig", I(n, e));
    });
  }
  function ac(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:delete", e);
    });
  }
  function cc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:update", e);
    });
  }
  function yt(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:lookup", e);
    });
  }
  function Ue(n) {
    if (n) try {
      let e = new Date(Number(n));
      if (!isNaN(e.getTime())) return e.toUTCString();
    } catch (e) {
    }
  }
  function os(n, e = false) {
    return m(n).getIdToken(e);
  }
  function li(n, e = false) {
    return a(this, null, function* () {
      let t = m(n), i = yield t.getIdToken(e), r = $t(i);
      d(r && r.exp && r.auth_time && r.iat, t.auth, "internal-error");
      let s = typeof r.firebase == "object" ? r.firebase : void 0, o = s == null ? void 0 : s.sign_in_provider;
      return { claims: r, token: i, authTime: Ue(Pn(r.auth_time)), issuedAtTime: Ue(Pn(r.iat)), expirationTime: Ue(Pn(r.exp)), signInProvider: o || null, signInSecondFactor: (s == null ? void 0 : s.sign_in_second_factor) || null };
    });
  }
  function Pn(n) {
    return Number(n) * 1e3;
  }
  function $t(n) {
    let [e, t, i] = n.split(".");
    if (e === void 0 || t === void 0 || i === void 0) return ft("JWT malformed, contained fewer than 3 sections"), null;
    try {
      let r = Ce(t);
      return r ? JSON.parse(r) : (ft("Failed to decode base64 JWT payload"), null);
    } catch (r) {
      return ft("Caught error parsing JWT payload as JSON", r == null ? void 0 : r.toString()), null;
    }
  }
  function kr(n) {
    let e = $t(n);
    return d(e, "internal-error"), d(typeof e.exp != "undefined", "internal-error"), d(typeof e.iat != "undefined", "internal-error"), Number(e.exp) - Number(e.iat);
  }
  function z(n, e, t = false) {
    return a(this, null, function* () {
      if (t) return e;
      try {
        return yield e;
      } catch (i) {
        throw as(i) && n.auth.currentUser === n && (yield n.auth.signOut()), i;
      }
    });
  }
  function as(n) {
    return n instanceof O ? n.code === "auth/user-disabled" || n.code === "auth/user-token-expired" : false;
  }
  function ze(n) {
    return a(this, null, function* () {
      var f;
      let e = n.auth, t = yield n.getIdToken(), i = yield z(n, yt(e, { idToken: t }));
      d(i == null ? void 0 : i.users.length, e, "internal-error");
      let r = i.users[0];
      n._notifyReloadListener(r);
      let s = (f = r.providerUserInfo) != null && f.length ? cs(r.providerUserInfo) : [], o = uc(n.providerData, s), c = n.isAnonymous, u = !(n.email && r.passwordHash) && !(o != null && o.length), l = c ? u : false, h = { uid: r.localId, displayName: r.displayName || null, photoURL: r.photoUrl || null, email: r.email || null, emailVerified: r.emailVerified || false, phoneNumber: r.phoneNumber || null, tenantId: r.tenantId || null, providerData: o, metadata: new $e(r.createdAt, r.lastLoginAt), isAnonymous: l };
      Object.assign(n, h);
    });
  }
  function di(n) {
    return a(this, null, function* () {
      let e = m(n);
      yield ze(e), yield e.auth._persistUserIfCurrent(e), e.auth._notifyListenersIfCurrent(e);
    });
  }
  function uc(n, e) {
    return [...n.filter((i) => !e.some((r) => r.providerId === i.providerId)), ...e];
  }
  function cs(n) {
    return n.map((i) => {
      var r = i, { providerId: e } = r, t = et(r, ["providerId"]);
      return { providerId: e, uid: t.rawId || "", displayName: t.displayName || null, email: t.email || null, phoneNumber: t.phoneNumber || null, photoURL: t.photoUrl || null };
    });
  }
  function lc(n, e) {
    return a(this, null, function* () {
      let t = yield is(n, {}, () => a(null, null, function* () {
        let i = ie({ grant_type: "refresh_token", refresh_token: e }).slice(1), { tokenApiHost: r, apiKey: s } = n.config, o = yield rs(n, r, "/v1/token", "key=".concat(s)), c = yield n._getAdditionalHeaders();
        c["Content-Type"] = "application/x-www-form-urlencoded";
        let u = { method: "POST", headers: c, body: i };
        return n.emulatorConfig && nt(n.emulatorConfig.host) && (u.credentials = "include"), It.fetch()(o, u);
      }));
      return { accessToken: t.access_token, expiresIn: t.expires_in, refreshToken: t.refresh_token };
    });
  }
  function dc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v2/accounts:revokeToken", I(n, e));
    });
  }
  function X(n, e) {
    d(typeof n == "string" || typeof n == "undefined", "internal-error", { appName: e });
  }
  function W(n) {
    $(n instanceof Function, "Expected a class definition");
    let e = Or.get(n);
    return e ? ($(e instanceof n, "Instance stored in cache mismatched with class"), e) : (e = new n(), Or.set(n, e), e);
  }
  function pt(n, e, t) {
    return "firebase:".concat(n, ":").concat(e, ":").concat(t);
  }
  function Nr(n) {
    let e = n.toLowerCase();
    if (e.includes("opera/") || e.includes("opr/") || e.includes("opios/")) return "Opera";
    if (hs(e)) return "IEMobile";
    if (e.includes("msie") || e.includes("trident/")) return "IE";
    if (e.includes("edge/")) return "Edge";
    if (us(e)) return "Firefox";
    if (e.includes("silk/")) return "Silk";
    if (ps(e)) return "Blackberry";
    if (ms(e)) return "Webos";
    if (ls(e)) return "Safari";
    if ((e.includes("chrome/") || ds(e)) && !e.includes("edge/")) return "Chrome";
    if (fs(e)) return "Android";
    {
      let t = /([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/, i = n.match(t);
      if ((i == null ? void 0 : i.length) === 2) return i[1];
    }
    return "Other";
  }
  function us(n = A()) {
    return /firefox\//i.test(n);
  }
  function ls(n = A()) {
    let e = n.toLowerCase();
    return e.includes("safari/") && !e.includes("chrome/") && !e.includes("crios/") && !e.includes("android");
  }
  function ds(n = A()) {
    return /crios\//i.test(n);
  }
  function hs(n = A()) {
    return /iemobile/i.test(n);
  }
  function fs(n = A()) {
    return /android/i.test(n);
  }
  function ps(n = A()) {
    return /blackberry/i.test(n);
  }
  function ms(n = A()) {
    return /webos/i.test(n);
  }
  function hi(n = A()) {
    return /iphone|ipad|ipod/i.test(n) || /macintosh/i.test(n) && /mobile/i.test(n);
  }
  function hc(n = A()) {
    var e;
    return hi(n) && !!((e = window.navigator) != null && e.standalone);
  }
  function fc() {
    return Zi() && document.documentMode === 10;
  }
  function gs(n = A()) {
    return hi(n) || fs(n) || ms(n) || ps(n) || /windows phone/i.test(n) || hs(n);
  }
  function _s(n, e = []) {
    let t;
    switch (n) {
      case "Browser":
        t = Nr(A());
        break;
      case "Worker":
        t = "".concat(Nr(A()), "-").concat(n);
        break;
      default:
        t = n;
    }
    let i = e.length ? e.join(",") : "FirebaseCore-web";
    return "".concat(t, "/JsCore/").concat(oe, "/").concat(i);
  }
  function pc(t) {
    return a(this, arguments, function* (n, e = {}) {
      return E(n, "GET", "/v2/passwordPolicy", I(n, e));
    });
  }
  function T(n) {
    return m(n);
  }
  function gc(n) {
    Xe = n;
  }
  function fi(n) {
    return Xe.loadJS(n);
  }
  function _c() {
    return Xe.recaptchaV2Script;
  }
  function Ic() {
    return Xe.recaptchaEnterpriseScript;
  }
  function Ec() {
    return Xe.gapiScript;
  }
  function Is(n) {
    return "__".concat(n).concat(Math.floor(Math.random() * 1e6));
  }
  function Tc(n) {
    let e = [], t = "1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = 0; i < n; i++) e.push(t.charAt(Math.floor(Math.random() * t.length)));
    return e.join("");
  }
  function Le(n, e, t, i = false, r = false) {
    return a(this, null, function* () {
      let s = new je(n), o;
      if (r) o = Ve;
      else try {
        o = yield s.verify(t);
      } catch (u) {
        o = yield s.verify(t, true);
      }
      let c = g({}, e);
      if (t === "mfaSmsEnrollment" || t === "mfaSmsSignIn") {
        if ("phoneEnrollmentInfo" in c) {
          let u = c.phoneEnrollmentInfo.phoneNumber, l = c.phoneEnrollmentInfo.recaptchaToken;
          Object.assign(c, { phoneEnrollmentInfo: { phoneNumber: u, recaptchaToken: l, captchaResponse: o, clientType: "CLIENT_TYPE_WEB", recaptchaVersion: "RECAPTCHA_ENTERPRISE" } });
        } else if ("phoneSignInInfo" in c) {
          let u = c.phoneSignInInfo.recaptchaToken;
          Object.assign(c, { phoneSignInInfo: { recaptchaToken: u, captchaResponse: o, clientType: "CLIENT_TYPE_WEB", recaptchaVersion: "RECAPTCHA_ENTERPRISE" } });
        }
        return c;
      }
      return i ? Object.assign(c, { captchaResp: o }) : Object.assign(c, { captchaResponse: o }), Object.assign(c, { clientType: "CLIENT_TYPE_WEB" }), Object.assign(c, { recaptchaVersion: "RECAPTCHA_ENTERPRISE" }), c;
    });
  }
  function Z(n, e, t, i, r) {
    return a(this, null, function* () {
      var s, o;
      if (r === "EMAIL_PASSWORD_PROVIDER") if ((s = n._getRecaptchaConfig()) != null && s.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")) {
        let c = yield Le(n, e, t, t === "getOobCode");
        return i(n, c);
      } else return i(n, e).catch((c) => a(null, null, function* () {
        if (c.code === "auth/missing-recaptcha-token") {
          console.log("".concat(t, " is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow."));
          let u = yield Le(n, e, t, t === "getOobCode");
          return i(n, u);
        } else return Promise.reject(c);
      }));
      else if (r === "PHONE_PROVIDER") if ((o = n._getRecaptchaConfig()) != null && o.isProviderEnabled("PHONE_PROVIDER")) {
        let c = yield Le(n, e, t);
        return i(n, c).catch((u) => a(null, null, function* () {
          var l;
          if (((l = n._getRecaptchaConfig()) == null ? void 0 : l.getProviderEnforcementState("PHONE_PROVIDER")) === "AUDIT" && (u.code === "auth/missing-recaptcha-token" || u.code === "auth/invalid-app-credential")) {
            console.log("Failed to verify with reCAPTCHA Enterprise. Automatically triggering the reCAPTCHA v2 flow to complete the ".concat(t, " flow."));
            let h = yield Le(n, e, t, false, true);
            return i(n, h);
          }
          return Promise.reject(u);
        }));
      } else {
        let c = yield Le(n, e, t, false, true);
        return i(n, c);
      }
      else return Promise.reject(r + " provider is not supported.");
    });
  }
  function Es(n) {
    return a(this, null, function* () {
      let e = T(n), t = yield ss(e, { clientType: "CLIENT_TYPE_WEB", version: "RECAPTCHA_ENTERPRISE" }), i = new Et(t);
      e.tenantId == null ? e._agentRecaptchaConfig = i : e._tenantRecaptchaConfigs[e.tenantId] = i, i.isAnyProviderEnabled() && new je(e).verify().catch(() => {
      });
    });
  }
  function pi(n, e) {
    let t = De(n, "auth");
    if (t.isInitialized()) {
      let r = t.getImmediate(), s = t.getOptions();
      if (K(s, e != null ? e : {})) return r;
      R(r, "already-initialized");
    }
    return t.initialize({ options: e });
  }
  function bc(n, e) {
    let t = (e == null ? void 0 : e.persistence) || [], i = (Array.isArray(t) ? t : [t]).map(W);
    e != null && e.errorMap && n._updateErrorMap(e.errorMap), n._initializeWithPersistence(i, e == null ? void 0 : e.popupRedirectResolver);
  }
  function mi(n, e, t) {
    let i = T(n);
    d(/^https?:\/\//.test(e), i, "invalid-emulator-scheme");
    let r = !!(t != null && t.disableWarnings), s = ys(e), { host: o, port: c } = Ac(e), u = c === null ? "" : ":".concat(c), l = { url: "".concat(s, "//").concat(o).concat(u, "/") }, h = Object.freeze({ host: o, port: c, protocol: s.replace(":", ""), options: Object.freeze({ disableWarnings: r }) });
    if (!i._canInitEmulator) {
      d(i.config.emulator && i.emulatorConfig, i, "emulator-config-failed"), d(K(l, i.config.emulator) && K(h, i.emulatorConfig), i, "emulator-config-failed");
      return;
    }
    i.config.emulator = l, i.emulatorConfig = h, i.settings.appVerificationDisabledForTesting = true, nt(o) ? rr("".concat(s, "//").concat(o).concat(u)) : r || Sc();
  }
  function ys(n) {
    let e = n.indexOf(":");
    return e < 0 ? "" : n.substr(0, e + 1);
  }
  function Ac(n) {
    let e = ys(n), t = /(\/\/)?([^?#/]+)/.exec(n.substr(e.length));
    if (!t) return { host: "", port: null };
    let i = t[2].split("@").pop() || "", r = /^(\[[^\]]+\])(:|$)/.exec(i);
    if (r) {
      let s = r[1];
      return { host: s, port: Lr(i.substr(s.length + 1)) };
    } else {
      let [s, o] = i.split(":");
      return { host: s, port: Lr(o) };
    }
  }
  function Lr(n) {
    if (!n) return null;
    let e = Number(n);
    return isNaN(e) ? null : e;
  }
  function Sc() {
    function n() {
      let e = document.createElement("p"), t = e.style;
      e.innerText = "Running in emulator mode. Do not use with production credentials.", t.position = "fixed", t.width = "100%", t.backgroundColor = "#ffffff", t.border = ".1em solid #000000", t.color = "#b50000", t.bottom = "0px", t.left = "0px", t.margin = "0px", t.zIndex = "10000", t.textAlign = "center", e.classList.add("firebase-emulator-warning"), document.body.appendChild(e);
    }
    typeof console != "undefined" && typeof console.info == "function" && console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."), typeof window != "undefined" && typeof document != "undefined" && (document.readyState === "loading" ? window.addEventListener("DOMContentLoaded", n) : n());
  }
  function ws(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:resetPassword", I(n, e));
    });
  }
  function Pc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:update", e);
    });
  }
  function Rc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:signUp", e);
    });
  }
  function Cc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:update", I(n, e));
    });
  }
  function kc(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signInWithPassword", I(n, e));
    });
  }
  function zt(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:sendOobCode", I(n, e));
    });
  }
  function Oc(n, e) {
    return a(this, null, function* () {
      return zt(n, e);
    });
  }
  function Nc(n, e) {
    return a(this, null, function* () {
      return zt(n, e);
    });
  }
  function Dc(n, e) {
    return a(this, null, function* () {
      return zt(n, e);
    });
  }
  function Lc(n, e) {
    return a(this, null, function* () {
      return zt(n, e);
    });
  }
  function Mc(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signInWithEmailLink", I(n, e));
    });
  }
  function Uc(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signInWithEmailLink", I(n, e));
    });
  }
  function B(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signInWithIdp", I(n, e));
    });
  }
  function Mr(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:sendVerificationCode", I(n, e));
    });
  }
  function xc(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signInWithPhoneNumber", I(n, e));
    });
  }
  function Vc(n, e) {
    return a(this, null, function* () {
      let t = yield G(n, "POST", "/v1/accounts:signInWithPhoneNumber", I(n, e));
      if (t.temporaryProof) throw Me(n, "account-exists-with-different-credential", t);
      return t;
    });
  }
  function Wc(n, e) {
    return a(this, null, function* () {
      let t = k(g({}, e), { operation: "REAUTH" });
      return G(n, "POST", "/v1/accounts:signInWithPhoneNumber", I(n, t), Hc);
    });
  }
  function Bc(n) {
    switch (n) {
      case "recoverEmail":
        return "RECOVER_EMAIL";
      case "resetPassword":
        return "PASSWORD_RESET";
      case "signIn":
        return "EMAIL_SIGNIN";
      case "verifyEmail":
        return "VERIFY_EMAIL";
      case "verifyAndChangeEmail":
        return "VERIFY_AND_CHANGE_EMAIL";
      case "revertSecondFactorAddition":
        return "REVERT_SECOND_FACTOR_ADDITION";
      default:
        return null;
    }
  }
  function $c(n) {
    let e = pe(me(n)).link, t = e ? pe(me(e)).deep_link_id : null, i = pe(me(n)).deep_link_id;
    return (i ? pe(me(i)).link : null) || i || t || e || n;
  }
  function Ts(n) {
    return ue.parseLink(n);
  }
  function vs(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signUp", I(n, e));
    });
  }
  function Ur(n) {
    return n.providerId ? n.providerId : "phoneNumber" in n ? "phone" : null;
  }
  function bs(n) {
    return a(this, null, function* () {
      var r;
      if (w(n.app)) return Promise.reject(b(n));
      let e = T(n);
      if (yield e._initializationPromise, (r = e.currentUser) != null && r.isAnonymous) return new D({ user: e.currentUser, providerId: null, operationType: "signIn" });
      let t = yield vs(e, { returnSecureToken: true }), i = yield D._fromIdTokenResponse(e, "signIn", t, true);
      return yield e._updateCurrentUser(i.user), i;
    });
  }
  function As(n, e, t, i) {
    return (e === "reauthenticate" ? t._getReauthenticationResolver(n) : t._getIdTokenResponse(n)).catch((s) => {
      throw s.code === "auth/multi-factor-auth-required" ? $n._fromErrorAndOperation(n, s, e, i) : s;
    });
  }
  function Ss(n) {
    return new Set(n.map(({ providerId: e }) => e).filter((e) => !!e));
  }
  function Ps(n, e) {
    return a(this, null, function* () {
      let t = m(n);
      yield jt(true, t, e);
      let { providerUserInfo: i } = yield cc(t.auth, { idToken: yield t.getIdToken(), deleteProvider: [e] }), r = Ss(i || []);
      return t.providerData = t.providerData.filter((s) => r.has(s.providerId)), r.has("phone") || (t.phoneNumber = null), yield t.auth._persistUserIfCurrent(t), t;
    });
  }
  function gi(n, e, t = false) {
    return a(this, null, function* () {
      let i = yield z(n, e._linkToIdToken(n.auth, yield n.getIdToken()), t);
      return D._forOperation(n, "link", i);
    });
  }
  function jt(n, e, t) {
    return a(this, null, function* () {
      yield ze(e);
      let i = Ss(e.providerData), r = n === false ? "provider-already-linked" : "no-such-provider";
      d(i.has(t) === n, e.auth, r);
    });
  }
  function Rs(n, e, t = false) {
    return a(this, null, function* () {
      let { auth: i } = n;
      if (w(i.app)) return Promise.reject(b(i));
      let r = "reauthenticate";
      try {
        let s = yield z(n, As(i, r, e, n), t);
        d(s.idToken, i, "internal-error");
        let o = $t(s.idToken);
        d(o, i, "internal-error");
        let { sub: c } = o;
        return d(n.uid === c, i, "user-mismatch"), D._forOperation(n, r, s);
      } catch (s) {
        throw (s == null ? void 0 : s.code) === "auth/user-not-found" && R(i, "user-mismatch"), s;
      }
    });
  }
  function Cs(n, e, t = false) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let i = "signIn", r = yield As(n, i, e), s = yield D._fromIdTokenResponse(n, i, r);
      return t || (yield n._updateCurrentUser(s.user)), s;
    });
  }
  function Qe(n, e) {
    return a(this, null, function* () {
      return Cs(T(n), e);
    });
  }
  function _i(n, e) {
    return a(this, null, function* () {
      let t = m(n);
      return yield jt(false, t, e.providerId), gi(t, e);
    });
  }
  function Ii(n, e) {
    return a(this, null, function* () {
      return Rs(m(n), e);
    });
  }
  function qc(n, e) {
    return a(this, null, function* () {
      return G(n, "POST", "/v1/accounts:signInWithCustomToken", I(n, e));
    });
  }
  function ks(n, e) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let t = T(n), i = yield qc(t, { token: e, returnSecureToken: true }), r = yield D._fromIdTokenResponse(t, "signIn", i);
      return yield t._updateCurrentUser(r.user), r;
    });
  }
  function qt(n, e, t) {
    var i;
    d(((i = t.url) == null ? void 0 : i.length) > 0, n, "invalid-continue-uri"), d(typeof t.dynamicLinkDomain == "undefined" || t.dynamicLinkDomain.length > 0, n, "invalid-dynamic-link-domain"), d(typeof t.linkDomain == "undefined" || t.linkDomain.length > 0, n, "invalid-hosting-link-domain"), e.continueUrl = t.url, e.dynamicLinkDomain = t.dynamicLinkDomain, e.linkDomain = t.linkDomain, e.canHandleCodeInApp = t.handleCodeInApp, t.iOS && (d(t.iOS.bundleId.length > 0, n, "missing-ios-bundle-id"), e.iOSBundleId = t.iOS.bundleId), t.android && (d(t.android.packageName.length > 0, n, "missing-android-pkg-name"), e.androidInstallApp = t.android.installApp, e.androidMinimumVersionCode = t.android.minimumVersion, e.androidPackageName = t.android.packageName);
  }
  function Ei(n) {
    return a(this, null, function* () {
      let e = T(n);
      e._getPasswordPolicyInternal() && (yield e._updatePasswordPolicy());
    });
  }
  function Os(n, e, t) {
    return a(this, null, function* () {
      let i = T(n), r = { requestType: "PASSWORD_RESET", email: e, clientType: "CLIENT_TYPE_WEB" };
      t && qt(i, r, t), yield Z(i, r, "getOobCode", Nc, "EMAIL_PASSWORD_PROVIDER");
    });
  }
  function Ns(n, e, t) {
    return a(this, null, function* () {
      yield ws(m(n), { oobCode: e, newPassword: t }).catch((i) => a(null, null, function* () {
        throw i.code === "auth/password-does-not-meet-requirements" && Ei(n), i;
      }));
    });
  }
  function Ds(n, e) {
    return a(this, null, function* () {
      yield Cc(m(n), { oobCode: e });
    });
  }
  function yi(n, e) {
    return a(this, null, function* () {
      let t = m(n), i = yield ws(t, { oobCode: e }), r = i.requestType;
      switch (d(r, t, "internal-error"), r) {
        case "EMAIL_SIGNIN":
          break;
        case "VERIFY_AND_CHANGE_EMAIL":
          d(i.newEmail, t, "internal-error");
          break;
        case "REVERT_SECOND_FACTOR_ADDITION":
          d(i.mfaInfo, t, "internal-error");
        default:
          d(i.email, t, "internal-error");
      }
      let s = null;
      return i.mfaInfo && (s = le._fromServerResponse(T(t), i.mfaInfo)), { data: { email: (i.requestType === "VERIFY_AND_CHANGE_EMAIL" ? i.newEmail : i.email) || null, previousEmail: (i.requestType === "VERIFY_AND_CHANGE_EMAIL" ? i.email : i.newEmail) || null, multiFactorInfo: s }, operation: r };
    });
  }
  function Ls(n, e) {
    return a(this, null, function* () {
      let { data: t } = yield yi(m(n), e);
      return t.email;
    });
  }
  function Ms(n, e, t) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let i = T(n), o = yield Z(i, { returnSecureToken: true, email: e, password: t, clientType: "CLIENT_TYPE_WEB" }, "signUpPassword", vs, "EMAIL_PASSWORD_PROVIDER").catch((u) => {
        throw u.code === "auth/password-does-not-meet-requirements" && Ei(n), u;
      }), c = yield D._fromIdTokenResponse(i, "signIn", o);
      return yield i._updateCurrentUser(c.user), c;
    });
  }
  function Us(n, e, t) {
    return w(n.app) ? Promise.reject(b(n)) : Qe(m(n), q.credential(e, t)).catch((i) => a(null, null, function* () {
      throw i.code === "auth/password-does-not-meet-requirements" && Ei(n), i;
    }));
  }
  function Fs(n, e, t) {
    return a(this, null, function* () {
      let i = T(n), r = { requestType: "EMAIL_SIGNIN", email: e, clientType: "CLIENT_TYPE_WEB" };
      function s(o, c) {
        d(c.handleCodeInApp, i, "argument-error"), c && qt(i, o, c);
      }
      s(r, t), yield Z(i, r, "getOobCode", Dc, "EMAIL_PASSWORD_PROVIDER");
    });
  }
  function xs(n, e) {
    let t = ue.parseLink(e);
    return (t == null ? void 0 : t.operation) === "EMAIL_SIGNIN";
  }
  function Vs(n, e, t) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let i = m(n), r = q.credentialWithLink(e, t || Be());
      return d(r._tenantId === (i.tenantId || null), i, "tenant-id-mismatch"), Qe(i, r);
    });
  }
  function Gc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:createAuthUri", I(n, e));
    });
  }
  function Hs(n, e) {
    return a(this, null, function* () {
      let t = ci() ? Be() : "http://localhost", i = { identifier: e, continueUri: t }, { signinMethods: r } = yield Gc(m(n), i);
      return r || [];
    });
  }
  function Ws(n, e) {
    return a(this, null, function* () {
      let t = m(n), r = { requestType: "VERIFY_EMAIL", idToken: yield n.getIdToken() };
      e && qt(t.auth, r, e);
      let { email: s } = yield Oc(t.auth, r);
      s !== n.email && (yield n.reload());
    });
  }
  function Bs(n, e, t) {
    return a(this, null, function* () {
      let i = m(n), s = { requestType: "VERIFY_AND_CHANGE_EMAIL", idToken: yield n.getIdToken(), newEmail: e };
      t && qt(i.auth, s, t);
      let { email: o } = yield Lc(i.auth, s);
      o !== n.email && (yield n.reload());
    });
  }
  function Kc(n, e) {
    return a(this, null, function* () {
      return E(n, "POST", "/v1/accounts:update", e);
    });
  }
  function $s(n, e) {
    return a(this, null, function* () {
      let { displayName: t, photoURL: i } = e;
      if (t === void 0 && i === void 0) return;
      let r = m(n), o = { idToken: yield r.getIdToken(), displayName: t, photoUrl: i, returnSecureToken: true }, c = yield z(r, Kc(r.auth, o));
      r.displayName = c.displayName || null, r.photoURL = c.photoUrl || null;
      let u = r.providerData.find(({ providerId: l }) => l === "password");
      u && (u.displayName = r.displayName, u.photoURL = r.photoURL), yield r._updateTokensIfNecessary(c);
    });
  }
  function zs(n, e) {
    let t = m(n);
    return w(t.auth.app) ? Promise.reject(b(t.auth)) : qs(t, e, null);
  }
  function js(n, e) {
    return qs(m(n), null, e);
  }
  function qs(n, e, t) {
    return a(this, null, function* () {
      let { auth: i } = n, s = { idToken: yield n.getIdToken(), returnSecureToken: true };
      e && (s.email = e), t && (s.password = t);
      let o = yield z(n, Pc(i, s));
      yield n._updateTokensIfNecessary(o, true);
    });
  }
  function Jc(n) {
    var r, s;
    if (!n) return null;
    let { providerId: e } = n, t = n.rawUserInfo ? JSON.parse(n.rawUserInfo) : {}, i = n.isNewUser || n.kind === "identitytoolkit#SignupNewUserResponse";
    if (!e && (n != null && n.idToken)) {
      let o = (s = (r = $t(n.idToken)) == null ? void 0 : r.firebase) == null ? void 0 : s.sign_in_provider;
      if (o) {
        let c = o !== "anonymous" && o !== "custom" ? o : null;
        return new ee(i, c);
      }
    }
    if (!e) return null;
    switch (e) {
      case "facebook.com":
        return new qn(i, t);
      case "github.com":
        return new Gn(i, t);
      case "google.com":
        return new Kn(i, t);
      case "twitter.com":
        return new Jn(i, t, n.screenName || null);
      case "custom":
      case "anonymous":
        return new ee(i, null);
      default:
        return new ee(i, e, t);
    }
  }
  function Gs(n) {
    let { user: e, _tokenResponse: t } = n;
    return e.isAnonymous && !t ? { providerId: null, isNewUser: false, profile: null } : Jc(t);
  }
  function Ks(n, e) {
    return m(n).setPersistence(e);
  }
  function Js(n) {
    return Es(n);
  }
  function Ys(n, e) {
    return a(this, null, function* () {
      return T(n).validatePassword(e);
    });
  }
  function wi(n, e, t, i) {
    return m(n).onIdTokenChanged(e, t, i);
  }
  function Ti(n, e, t) {
    return m(n).beforeAuthStateChanged(e, t);
  }
  function Xs(n, e, t, i) {
    return m(n).onAuthStateChanged(e, t, i);
  }
  function Qs(n) {
    m(n).useDeviceLanguage();
  }
  function Zs(n, e) {
    return m(n).updateCurrentUser(e);
  }
  function eo(n) {
    return m(n).signOut();
  }
  function to(n, e) {
    return T(n).revokeAccessToken(e);
  }
  function no(n) {
    return a(this, null, function* () {
      return m(n).delete();
    });
  }
  function io(n, e) {
    var r;
    let t = m(n), i = e;
    return d(e.customData.operationType, t, "argument-error"), d((r = i.customData._serverResponse) == null ? void 0 : r.mfaPendingCredential, t, "argument-error"), Yn._fromError(t, i);
  }
  function Fr(n, e) {
    return E(n, "POST", "/v2/accounts/mfaEnrollment:start", I(n, e));
  }
  function Yc(n, e) {
    return E(n, "POST", "/v2/accounts/mfaEnrollment:finalize", I(n, e));
  }
  function Xc(n, e) {
    return E(n, "POST", "/v2/accounts/mfaEnrollment:start", I(n, e));
  }
  function Qc(n, e) {
    return E(n, "POST", "/v2/accounts/mfaEnrollment:finalize", I(n, e));
  }
  function Zc(n, e) {
    return E(n, "POST", "/v2/accounts/mfaEnrollment:withdraw", I(n, e));
  }
  function ro(n) {
    let e = m(n);
    return Rn.has(e) || Rn.set(e, Xn._fromUser(e)), Rn.get(e);
  }
  function Cn(n) {
    var i, r;
    let e = n.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&"), t = RegExp("".concat(e, "=([^;]+)"));
    return (r = (i = document.cookie.match(t)) == null ? void 0 : i[1]) != null ? r : null;
  }
  function kn(n) {
    return "".concat(window.location.protocol === "http:" ? "__dev_" : "__HOST-", "FIREBASE_").concat(n.split(":")[3]);
  }
  function iu(n) {
    return Promise.all(n.map((e) => a(null, null, function* () {
      try {
        return { fulfilled: true, value: yield e };
      } catch (t) {
        return { fulfilled: false, reason: t };
      }
    })));
  }
  function Kt(n = "", e = 10) {
    let t = "";
    for (let i = 0; i < e; i++) t += Math.floor(Math.random() * 10);
    return n + t;
  }
  function v() {
    return window;
  }
  function ru(n) {
    v().location.href = n;
  }
  function bi() {
    return typeof v().WorkerGlobalScope != "undefined" && typeof v().importScripts == "function";
  }
  function su() {
    return a(this, null, function* () {
      if (!(navigator != null && navigator.serviceWorker)) return null;
      try {
        return (yield navigator.serviceWorker.ready).active;
      } catch (n) {
        return null;
      }
    });
  }
  function ou() {
    var n;
    return ((n = navigator == null ? void 0 : navigator.serviceWorker) == null ? void 0 : n.controller) || null;
  }
  function au() {
    return bi() ? self : null;
  }
  function Yt(n, e) {
    return n.transaction([Mt], e ? "readwrite" : "readonly").objectStore(Mt);
  }
  function du() {
    let n = indexedDB.deleteDatabase(oo);
    return new de(n).toPromise();
  }
  function co() {
    let n = indexedDB.open(oo, cu);
    return new Promise((e, t) => {
      let i = false, r = setTimeout(() => {
        i || (i = true, t(new Error(He)));
      }, Jt);
      n.addEventListener("error", () => {
        i || (i = true, clearTimeout(r), t(n.error));
      }), n.addEventListener("upgradeneeded", () => {
        let s = n.result;
        try {
          s.createObjectStore(Mt, { keyPath: ao });
        } catch (o) {
          i || (i = true, clearTimeout(r), t(o));
        }
      }), n.addEventListener("success", () => a(null, null, function* () {
        let s = n.result;
        if (i) {
          s.close();
          return;
        }
        if (clearTimeout(r), s.objectStoreNames.contains(Mt)) i = true, e(s);
        else {
          s.close();
          try {
            yield du();
            let o = yield co();
            i = true, e(o);
          } catch (o) {
            i || (i = true, t(o));
          }
        }
      }));
    });
  }
  function Vr(r, s, o) {
    return a(this, arguments, function* (n, e, t, i = Jt) {
      let c = Yt(n, true).put({ [ao]: e, value: t });
      return new de(c).toPromise(i);
    });
  }
  function hu(n, e) {
    return a(this, null, function* () {
      let t = Yt(n, false).get(e), i = yield new de(t).toPromise();
      return i === void 0 ? null : i.value;
    });
  }
  function Hr(n, e, t = Jt) {
    let i = Yt(n, true).delete(e);
    return new de(i).toPromise(t);
  }
  function Wr(n, e) {
    return E(n, "POST", "/v2/accounts/mfaSignIn:start", I(n, e));
  }
  function fu(n, e) {
    return E(n, "POST", "/v2/accounts/mfaSignIn:finalize", I(n, e));
  }
  function pu(n, e) {
    return E(n, "POST", "/v2/accounts/mfaSignIn:finalize", I(n, e));
  }
  function gu(n) {
    return n.length <= 6 && /^\s*[a-zA-Z0-9\-]*\s*$/.test(n);
  }
  function Iu() {
    let n = null;
    return new Promise((e) => {
      if (document.readyState === "complete") {
        e();
        return;
      }
      n = () => e(), window.addEventListener("load", n);
    }).catch((e) => {
      throw n && window.removeEventListener("load", n), e;
    });
  }
  function uo(n, e, t) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let i = T(n), r = yield Xt(i, e, m(t));
      return new qe(r, (s) => Qe(i, s));
    });
  }
  function lo(n, e, t) {
    return a(this, null, function* () {
      let i = m(n);
      yield jt(false, i, "phone");
      let r = yield Xt(i.auth, e, m(t));
      return new qe(r, (s) => _i(i, s));
    });
  }
  function ho(n, e, t) {
    return a(this, null, function* () {
      let i = m(n);
      if (w(i.auth.app)) return Promise.reject(b(i.auth));
      let r = yield Xt(i.auth, e, m(t));
      return new qe(r, (s) => Ii(i, s));
    });
  }
  function Xt(n, e, t) {
    return a(this, null, function* () {
      var i;
      if (!n._getRecaptchaConfig()) try {
        yield Es(n);
      } catch (r) {
        console.log("Failed to initialize reCAPTCHA Enterprise config. Triggering the reCAPTCHA v2 verification.");
      }
      try {
        let r;
        if (typeof e == "string" ? r = { phoneNumber: e } : r = e, "session" in r) {
          let s = r.session;
          if ("phoneNumber" in r) {
            d(s.type === "enroll", n, "internal-error");
            let o = { idToken: s.credential, phoneEnrollmentInfo: { phoneNumber: r.phoneNumber, clientType: "CLIENT_TYPE_WEB" } };
            return (yield Z(n, o, "mfaSmsEnrollment", (h, f) => a(null, null, function* () {
              if (f.phoneEnrollmentInfo.captchaResponse === Ve) {
                d((t == null ? void 0 : t.type) === We, h, "argument-error");
                let p = yield Nn(h, f, t);
                return Fr(h, p);
              }
              return Fr(h, f);
            }), "PHONE_PROVIDER").catch((h) => Promise.reject(h))).phoneSessionInfo.sessionInfo;
          } else {
            d(s.type === "signin", n, "internal-error");
            let o = ((i = r.multiFactorHint) == null ? void 0 : i.uid) || r.multiFactorUid;
            d(o, n, "missing-multi-factor-info");
            let c = { mfaPendingCredential: s.credential, mfaEnrollmentId: o, phoneSignInInfo: { clientType: "CLIENT_TYPE_WEB" } };
            return (yield Z(n, c, "mfaSmsSignIn", (f, p) => a(null, null, function* () {
              if (p.phoneSignInInfo.captchaResponse === Ve) {
                d((t == null ? void 0 : t.type) === We, f, "argument-error");
                let y = yield Nn(f, p, t);
                return Wr(f, y);
              }
              return Wr(f, p);
            }), "PHONE_PROVIDER").catch((f) => Promise.reject(f))).phoneResponseInfo.sessionInfo;
          }
        } else {
          let s = { phoneNumber: r.phoneNumber, clientType: "CLIENT_TYPE_WEB" };
          return (yield Z(n, s, "sendVerificationCode", (l, h) => a(null, null, function* () {
            if (h.captchaResponse === Ve) {
              d((t == null ? void 0 : t.type) === We, l, "argument-error");
              let f = yield Nn(l, h, t);
              return Mr(l, f);
            }
            return Mr(l, h);
          }), "PHONE_PROVIDER").catch((l) => Promise.reject(l))).sessionInfo;
        }
      } finally {
        t == null || t._reset();
      }
    });
  }
  function fo(n, e) {
    return a(this, null, function* () {
      let t = m(n);
      if (w(t.auth.app)) return Promise.reject(b(t.auth));
      yield gi(t, e);
    });
  }
  function Nn(n, e, t) {
    return a(this, null, function* () {
      d(t.type === We, n, "argument-error");
      let i = yield t.verify();
      d(typeof i == "string", n, "argument-error");
      let r = g({}, e);
      if ("phoneEnrollmentInfo" in r) {
        let s = r.phoneEnrollmentInfo.phoneNumber, o = r.phoneEnrollmentInfo.captchaResponse, c = r.phoneEnrollmentInfo.clientType, u = r.phoneEnrollmentInfo.recaptchaVersion;
        return Object.assign(r, { phoneEnrollmentInfo: { phoneNumber: s, recaptchaToken: i, captchaResponse: o, clientType: c, recaptchaVersion: u } }), r;
      } else if ("phoneSignInInfo" in r) {
        let s = r.phoneSignInInfo.captchaResponse, o = r.phoneSignInInfo.clientType, c = r.phoneSignInInfo.recaptchaVersion;
        return Object.assign(r, { phoneSignInInfo: { recaptchaToken: i, captchaResponse: s, clientType: o, recaptchaVersion: c } }), r;
      } else return Object.assign(r, { recaptchaToken: i }), r;
    });
  }
  function he(n, e) {
    return e ? W(e) : (d(n._popupRedirectResolver, n, "argument-error"), n._popupRedirectResolver);
  }
  function Eu(n) {
    return Cs(n.auth, new Ge(n), n.bypassAuthState);
  }
  function yu(n) {
    let { auth: e, user: t } = n;
    return d(t, e, "internal-error"), Rs(t, new Ge(n), n.bypassAuthState);
  }
  function wu(n) {
    return a(this, null, function* () {
      let { auth: e, user: t } = n;
      return d(t, e, "internal-error"), gi(t, new Ge(n), n.bypassAuthState);
    });
  }
  function po(n, e, t) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(S(n, "operation-not-supported-in-this-environment"));
      let i = T(n);
      Pe(n, e, N);
      let r = he(i, t);
      return new Se(i, "signInViaPopup", e, r).executeNotNull();
    });
  }
  function mo(n, e, t) {
    return a(this, null, function* () {
      let i = m(n);
      if (w(i.auth.app)) return Promise.reject(S(i.auth, "operation-not-supported-in-this-environment"));
      Pe(i.auth, e, N);
      let r = he(i.auth, t);
      return new Se(i.auth, "reauthViaPopup", e, r, i).executeNotNull();
    });
  }
  function go(n, e, t) {
    return a(this, null, function* () {
      let i = m(n);
      Pe(i.auth, e, N);
      let r = he(i.auth, t);
      return new Se(i.auth, "linkViaPopup", e, r, i).executeNotNull();
    });
  }
  function bu(n, e) {
    return a(this, null, function* () {
      let t = Io(e), i = _o(n);
      if (!(yield i._isAvailable())) return false;
      let r = (yield i._get(t)) === "true";
      return yield i._remove(t), r;
    });
  }
  function Si(n, e) {
    return a(this, null, function* () {
      return _o(n)._set(Io(e), "true");
    });
  }
  function Au(n, e) {
    mt.set(n._key(), e);
  }
  function _o(n) {
    return W(n._redirectPersistence);
  }
  function Io(n) {
    return pt(vu, n.config.apiKey, n.name);
  }
  function Eo(n, e, t) {
    return Su(n, e, t);
  }
  function Su(n, e, t) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let i = T(n);
      Pe(n, e, N), yield i._initializationPromise;
      let r = he(i, t);
      return yield Si(r, i), r._openRedirect(i, e, "signInViaRedirect");
    });
  }
  function yo(n, e, t) {
    return Pu(n, e, t);
  }
  function Pu(n, e, t) {
    return a(this, null, function* () {
      let i = m(n);
      if (Pe(i.auth, e, N), w(i.auth.app)) return Promise.reject(b(i.auth));
      yield i.auth._initializationPromise;
      let r = he(i.auth, t);
      yield Si(r, i.auth);
      let s = yield bo(i);
      return r._openRedirect(i.auth, e, "reauthViaRedirect", s);
    });
  }
  function wo(n, e, t) {
    return Ru(n, e, t);
  }
  function Ru(n, e, t) {
    return a(this, null, function* () {
      let i = m(n);
      Pe(i.auth, e, N), yield i.auth._initializationPromise;
      let r = he(i.auth, t);
      yield jt(false, i, e.providerId), yield Si(r, i.auth);
      let s = yield bo(i);
      return r._openRedirect(i.auth, e, "linkViaRedirect", s);
    });
  }
  function To(n, e) {
    return a(this, null, function* () {
      return yield T(n)._initializationPromise, vo(n, e, false);
    });
  }
  function vo(n, e, t = false) {
    return a(this, null, function* () {
      if (w(n.app)) return Promise.reject(b(n));
      let i = T(n), r = he(i, e), o = yield new ti(i, r, t).execute();
      return o && !t && (delete o.user._redirectEventId, yield i._persistUserIfCurrent(o.user), yield i._setRedirectUser(null, e)), o;
    });
  }
  function bo(n) {
    return a(this, null, function* () {
      let e = Kt("".concat(n.uid, ":::"));
      return n._redirectEventId = e, yield n.auth._setRedirectUser(n), yield n.auth._persistUserIfCurrent(n), e;
    });
  }
  function Br(n) {
    return [n.type, n.eventId, n.sessionId, n.tenantId].filter((e) => e).join("-");
  }
  function Ao({ type: n, error: e }) {
    return n === "unknown" && (e == null ? void 0 : e.code) === "auth/no-auth-event";
  }
  function ku(n) {
    switch (n.type) {
      case "signInViaRedirect":
      case "linkViaRedirect":
      case "reauthViaRedirect":
        return true;
      case "unknown":
        return Ao(n);
      default:
        return false;
    }
  }
  function Ou(t) {
    return a(this, arguments, function* (n, e = {}) {
      return E(n, "GET", "/v1/projects", e);
    });
  }
  function Lu(n) {
    return a(this, null, function* () {
      if (n.config.emulator) return;
      let { authorizedDomains: e } = yield Ou(n);
      for (let t of e) try {
        if (Mu(t)) return;
      } catch (i) {
      }
      R(n, "unauthorized-domain");
    });
  }
  function Mu(n) {
    let e = Be(), { protocol: t, hostname: i } = new URL(e);
    if (n.startsWith("chrome-extension://")) {
      let o = new URL(n);
      return o.hostname === "" && i === "" ? t === "chrome-extension:" && n.replace("chrome-extension://", "") === e.replace("chrome-extension://", "") : t === "chrome-extension:" && o.hostname === i;
    }
    if (!Du.test(t)) return false;
    if (Nu.test(n)) return i === n;
    let r = n.replace(/\./g, "\\.");
    return new RegExp("^(.+\\." + r + "|" + r + ")$", "i").test(i);
  }
  function $r() {
    let n = v().___jsl;
    if (n != null && n.H) {
      for (let e of Object.keys(n.H)) if (n.H[e].r = n.H[e].r || [], n.H[e].L = n.H[e].L || [], n.H[e].r = [...n.H[e].L], n.CP) for (let t = 0; t < n.CP.length; t++) n.CP[t] = null;
    }
  }
  function Fu(n) {
    return new Promise((e, t) => {
      var r, s, o;
      function i() {
        $r(), gapi.load("gapi.iframes", { callback: () => {
          e(gapi.iframes.getContext());
        }, ontimeout: () => {
          $r(), t(S(n, "network-request-failed"));
        }, timeout: Uu.get() });
      }
      if ((s = (r = v().gapi) == null ? void 0 : r.iframes) != null && s.Iframe) e(gapi.iframes.getContext());
      else if ((o = v().gapi) != null && o.load) i();
      else {
        let c = Is("iframefcb");
        return v()[c] = () => {
          gapi.load ? i() : t(S(n, "network-request-failed"));
        }, fi("".concat(Ec(), "?onload=").concat(c)).catch((u) => t(u));
      }
    }).catch((e) => {
      throw gt = null, e;
    });
  }
  function xu(n) {
    return gt = gt || Fu(n), gt;
  }
  function zu(n) {
    let e = n.config;
    d(e.authDomain, n, "auth-domain-config-required");
    let t = e.emulator ? ui(e, Wu) : "https://".concat(n.config.authDomain, "/").concat(Hu), i = { apiKey: e.apiKey, appName: n.name, v: oe }, r = $u.get(n.config.apiHost);
    r && (i.eid = r);
    let s = n._getFrameworks();
    return s.length && (i.fw = s.join(",")), "".concat(t, "?").concat(ie(i).slice(1));
  }
  function ju(n) {
    return a(this, null, function* () {
      let e = yield xu(n), t = v().gapi;
      return d(t, n, "internal-error"), e.open({ where: document.body, url: zu(n), messageHandlersFilter: t.iframes.CROSS_ORIGIN_IFRAMES_FILTER, attributes: Bu, dontclear: true }, (i) => new Promise((r, s) => a(null, null, function* () {
        yield i.restyle({ setHideOnLeave: false });
        let o = S(n, "network-request-failed"), c = v().setTimeout(() => {
          s(o);
        }, Vu.get());
        function u() {
          v().clearTimeout(c), r(i);
        }
        i.ping(u).then(u, () => {
          s(o);
        });
      })));
    });
  }
  function Xu(n, e, t, i = Gu, r = Ku) {
    let s = Math.max((window.screen.availHeight - r) / 2, 0).toString(), o = Math.max((window.screen.availWidth - i) / 2, 0).toString(), c = "", u = k(g({}, qu), { width: i.toString(), height: r.toString(), top: s, left: o }), l = A().toLowerCase();
    t && (c = ds(l) ? Ju : t), us(l) && (e = e || Yu, u.scrollbars = "yes");
    let h = Object.entries(u).reduce((p, [y, C]) => "".concat(p).concat(y, "=").concat(C, ","), "");
    if (hc(l) && c !== "_self") return Qu(e || "", c), new Vt(null);
    let f = window.open(e || "", c, h);
    d(f, n, "popup-blocked");
    try {
      f.focus();
    } catch (p) {
    }
    return new Vt(f);
  }
  function Qu(n, e) {
    let t = document.createElement("a");
    t.href = n, t.target = e;
    let i = document.createEvent("MouseEvent");
    i.initMouseEvent("click", true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 1, null), t.dispatchEvent(i);
  }
  function zr(n, e, t, i, r, s) {
    return a(this, null, function* () {
      d(n.config.authDomain, n, "auth-domain-config-required"), d(n.config.apiKey, n, "invalid-api-key");
      let o = { apiKey: n.config.apiKey, appName: n.name, authType: t, redirectUrl: i, v: oe, eventId: r };
      if (e instanceof N) {
        e.setDefaultLanguage(n.languageCode), o.providerId = e.providerId || "", nr(e.getCustomParameters()) || (o.customParameters = JSON.stringify(e.getCustomParameters()));
        for (let [h, f] of Object.entries(s || {})) o[h] = f;
      }
      if (e instanceof te) {
        let h = e.getScopes().filter((f) => f !== "");
        h.length > 0 && (o.scopes = h.join(","));
      }
      n.tenantId && (o.tid = n.tenantId);
      let c = o;
      for (let h of Object.keys(c)) c[h] === void 0 && delete c[h];
      let u = yield n._getAppCheckToken(), l = u ? "#".concat(tl, "=").concat(encodeURIComponent(u)) : "";
      return "".concat(nl(n), "?").concat(ie(c).slice(1)).concat(l);
    });
  }
  function nl({ config: n }) {
    return n.emulator ? ui(n, el) : "https://".concat(n.authDomain, "/").concat(Zu);
  }
  function dt(n) {
    return typeof n == "undefined" || (n == null ? void 0 : n.length) === 0;
  }
  function il(n) {
    switch (n) {
      case "Node":
        return "node";
      case "ReactNative":
        return "rn";
      case "Worker":
        return "webworker";
      case "Cordova":
        return "cordova";
      case "WebExtension":
        return "web-extension";
      default:
        return;
    }
  }
  function rl(n) {
    se(new L("auth", (e, { options: t }) => {
      let i = e.getProvider("app").getImmediate(), r = e.getProvider("heartbeat"), s = e.getProvider("app-check-internal"), { apiKey: o, authDomain: c } = i.options;
      d(o && !o.includes(":"), "invalid-api-key", { appName: i.name });
      let u = { apiKey: o, authDomain: c, clientPlatform: n, apiHost: "identitytoolkit.googleapis.com", tokenApiHost: "securetoken.googleapis.com", apiScheme: "https", sdkClientVersion: _s(n) }, l = new xn(i, r, s, u);
      return bc(l, t), l;
    }, "PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e, t, i) => {
      e.getProvider("auth-internal").initialize();
    })), se(new L("auth-internal", (e) => {
      let t = T(e.getProvider("auth").getImmediate());
      return ((i) => new si(i))(t);
    }, "PRIVATE").setInstantiationMode("EXPLICIT")), J(jr, qr, il(n)), J(jr, qr, "esm2020");
  }
  function sl() {
    var n, e;
    return (e = (n = document.getElementsByTagName("head")) == null ? void 0 : n[0]) != null ? e : document;
  }
  function ol(n) {
    return new Promise((e, t) => {
      let i = document.createElement("script");
      try {
        An(i, n);
      } catch (r) {
        t(r);
        return;
      }
      i.onload = e, i.onerror = (r) => {
        let s = S("internal-error");
        s.customData = r, t(s);
      }, i.type = "text/javascript", i.charset = "UTF-8", sl().appendChild(i);
    });
  }
  function So(n = bn()) {
    let e = De(n, "auth");
    if (e.isInitialized()) return e.getImmediate();
    let t = pi(n, { popupRedirectResolver: Pi, persistence: [Ai, vi, Gt] }), i = sn("authTokenSyncURL");
    if (i && typeof isSecureContext == "boolean" && isSecureContext) {
      let s = new URL(i, location.origin);
      if (location.origin === s.origin) {
        let o = ul(s.toString());
        Ti(t, o, () => o(t.currentUser)), wi(t, (c) => o(c));
      }
    }
    let r = Gi("auth");
    return r && mi(t, "http://".concat(r)), t;
  }
  var Kr, Jr, Yr, Xr, Qr, es, oi, ts, ns, _t, ae, It, nc, ic, rc, Ln, Et, Mn, $e, Fe, Q, Or, wt, Tt, xe, Un, mc, Fn, xn, vt, Xe, yc, wc, lt, Vn, Hn, Wn, Bn, vc, Ve, Dr, je, j, ye, Fc, x, Hc, ce, ue, q, N, te, bt, we, Te, ve, zc, At, jc, St, be, D, $n, le, zn, jn, ee, Pt, qn, Gn, Kn, Jn, Rt, Yn, Xn, Rn, Ct, kt, eu, tu, Ot, vi, nu, Nt, so, Dt, Gt, Lt, Qn, oo, cu, Mt, ao, uu, lu, xr, Jt, He, de, Ut, Ai, On, mu, Zn, ei, We, _u, Ft, qe, Ae, Ge, xt, Tu, Se, vu, mt, ti, Cu, ni, Nu, Du, Uu, gt, Vu, Hu, Wu, Bu, $u, qu, Gu, Ku, Ju, Yu, Vt, Zu, el, tl, Dn, ii, Pi, Ht, ri, Ke, Je, Wt, Ye, jr, qr, si, al, cl, Gr, ul, Po = V(() => {
    ut();
    ge();
    rt();
    it();
    Kr = { PHONE: "phone", TOTP: "totp" }, Jr = { FACEBOOK: "facebook.com", GITHUB: "github.com", GOOGLE: "google.com", PASSWORD: "password", PHONE: "phone", TWITTER: "twitter.com" }, Yr = { EMAIL_LINK: "emailLink", EMAIL_PASSWORD: "password", FACEBOOK: "facebook.com", GITHUB: "github.com", GOOGLE: "google.com", PHONE: "phone", TWITTER: "twitter.com" }, Xr = { LINK: "link", REAUTHENTICATE: "reauthenticate", SIGN_IN: "signIn" }, Qr = { EMAIL_SIGNIN: "EMAIL_SIGNIN", PASSWORD_RESET: "PASSWORD_RESET", RECOVER_EMAIL: "RECOVER_EMAIL", REVERT_SECOND_FACTOR_ADDITION: "REVERT_SECOND_FACTOR_ADDITION", VERIFY_AND_CHANGE_EMAIL: "VERIFY_AND_CHANGE_EMAIL", VERIFY_EMAIL: "VERIFY_EMAIL" };
    es = Za, oi = Zr, ts = new H("auth", "Firebase", Zr()), ns = { ADMIN_ONLY_OPERATION: "auth/admin-restricted-operation", ARGUMENT_ERROR: "auth/argument-error", APP_NOT_AUTHORIZED: "auth/app-not-authorized", APP_NOT_INSTALLED: "auth/app-not-installed", CAPTCHA_CHECK_FAILED: "auth/captcha-check-failed", CODE_EXPIRED: "auth/code-expired", CORDOVA_NOT_READY: "auth/cordova-not-ready", CORS_UNSUPPORTED: "auth/cors-unsupported", CREDENTIAL_ALREADY_IN_USE: "auth/credential-already-in-use", CREDENTIAL_MISMATCH: "auth/custom-token-mismatch", CREDENTIAL_TOO_OLD_LOGIN_AGAIN: "auth/requires-recent-login", DEPENDENT_SDK_INIT_BEFORE_AUTH: "auth/dependent-sdk-initialized-before-auth", DYNAMIC_LINK_NOT_ACTIVATED: "auth/dynamic-link-not-activated", EMAIL_CHANGE_NEEDS_VERIFICATION: "auth/email-change-needs-verification", EMAIL_EXISTS: "auth/email-already-in-use", EMULATOR_CONFIG_FAILED: "auth/emulator-config-failed", EXPIRED_OOB_CODE: "auth/expired-action-code", EXPIRED_POPUP_REQUEST: "auth/cancelled-popup-request", INTERNAL_ERROR: "auth/internal-error", INVALID_API_KEY: "auth/invalid-api-key", INVALID_APP_CREDENTIAL: "auth/invalid-app-credential", INVALID_APP_ID: "auth/invalid-app-id", INVALID_AUTH: "auth/invalid-user-token", INVALID_AUTH_EVENT: "auth/invalid-auth-event", INVALID_CERT_HASH: "auth/invalid-cert-hash", INVALID_CODE: "auth/invalid-verification-code", INVALID_CONTINUE_URI: "auth/invalid-continue-uri", INVALID_CORDOVA_CONFIGURATION: "auth/invalid-cordova-configuration", INVALID_CUSTOM_TOKEN: "auth/invalid-custom-token", INVALID_DYNAMIC_LINK_DOMAIN: "auth/invalid-dynamic-link-domain", INVALID_EMAIL: "auth/invalid-email", INVALID_EMULATOR_SCHEME: "auth/invalid-emulator-scheme", INVALID_IDP_RESPONSE: "auth/invalid-credential", INVALID_LOGIN_CREDENTIALS: "auth/invalid-credential", INVALID_MESSAGE_PAYLOAD: "auth/invalid-message-payload", INVALID_MFA_SESSION: "auth/invalid-multi-factor-session", INVALID_OAUTH_CLIENT_ID: "auth/invalid-oauth-client-id", INVALID_OAUTH_PROVIDER: "auth/invalid-oauth-provider", INVALID_OOB_CODE: "auth/invalid-action-code", INVALID_ORIGIN: "auth/unauthorized-domain", INVALID_PASSWORD: "auth/wrong-password", INVALID_PERSISTENCE: "auth/invalid-persistence-type", INVALID_PHONE_NUMBER: "auth/invalid-phone-number", INVALID_PROVIDER_ID: "auth/invalid-provider-id", INVALID_RECIPIENT_EMAIL: "auth/invalid-recipient-email", INVALID_SENDER: "auth/invalid-sender", INVALID_SESSION_INFO: "auth/invalid-verification-id", INVALID_TENANT_ID: "auth/invalid-tenant-id", MFA_INFO_NOT_FOUND: "auth/multi-factor-info-not-found", MFA_REQUIRED: "auth/multi-factor-auth-required", MISSING_ANDROID_PACKAGE_NAME: "auth/missing-android-pkg-name", MISSING_APP_CREDENTIAL: "auth/missing-app-credential", MISSING_AUTH_DOMAIN: "auth/auth-domain-config-required", MISSING_CODE: "auth/missing-verification-code", MISSING_CONTINUE_URI: "auth/missing-continue-uri", MISSING_IFRAME_START: "auth/missing-iframe-start", MISSING_IOS_BUNDLE_ID: "auth/missing-ios-bundle-id", MISSING_OR_INVALID_NONCE: "auth/missing-or-invalid-nonce", MISSING_MFA_INFO: "auth/missing-multi-factor-info", MISSING_MFA_SESSION: "auth/missing-multi-factor-session", MISSING_PHONE_NUMBER: "auth/missing-phone-number", MISSING_PASSWORD: "auth/missing-password", MISSING_SESSION_INFO: "auth/missing-verification-id", MODULE_DESTROYED: "auth/app-deleted", NEED_CONFIRMATION: "auth/account-exists-with-different-credential", NETWORK_REQUEST_FAILED: "auth/network-request-failed", NULL_USER: "auth/null-user", NO_AUTH_EVENT: "auth/no-auth-event", NO_SUCH_PROVIDER: "auth/no-such-provider", OPERATION_NOT_ALLOWED: "auth/operation-not-allowed", OPERATION_NOT_SUPPORTED: "auth/operation-not-supported-in-this-environment", POPUP_BLOCKED: "auth/popup-blocked", POPUP_CLOSED_BY_USER: "auth/popup-closed-by-user", PROVIDER_ALREADY_LINKED: "auth/provider-already-linked", QUOTA_EXCEEDED: "auth/quota-exceeded", REDIRECT_CANCELLED_BY_USER: "auth/redirect-cancelled-by-user", REDIRECT_OPERATION_PENDING: "auth/redirect-operation-pending", REJECTED_CREDENTIAL: "auth/rejected-credential", SECOND_FACTOR_ALREADY_ENROLLED: "auth/second-factor-already-in-use", SECOND_FACTOR_LIMIT_EXCEEDED: "auth/maximum-second-factor-count-exceeded", TENANT_ID_MISMATCH: "auth/tenant-id-mismatch", TIMEOUT: "auth/timeout", TOKEN_EXPIRED: "auth/user-token-expired", TOO_MANY_ATTEMPTS_TRY_LATER: "auth/too-many-requests", UNAUTHORIZED_DOMAIN: "auth/unauthorized-continue-uri", UNSUPPORTED_FIRST_FACTOR: "auth/unsupported-first-factor", UNSUPPORTED_PERSISTENCE: "auth/unsupported-persistence-type", UNSUPPORTED_TENANT_OPERATION: "auth/unsupported-tenant-operation", UNVERIFIED_EMAIL: "auth/unverified-email", USER_CANCELLED: "auth/user-cancelled", USER_DELETED: "auth/user-not-found", USER_DISABLED: "auth/user-disabled", USER_MISMATCH: "auth/user-mismatch", USER_SIGNED_OUT: "auth/user-signed-out", WEAK_PASSWORD: "auth/weak-password", WEB_STORAGE_UNSUPPORTED: "auth/web-storage-unsupported", ALREADY_INITIALIZED: "auth/already-initialized", RECAPTCHA_NOT_ENABLED: "auth/recaptcha-not-enabled", MISSING_RECAPTCHA_TOKEN: "auth/missing-recaptcha-token", INVALID_RECAPTCHA_TOKEN: "auth/invalid-recaptcha-token", INVALID_RECAPTCHA_ACTION: "auth/invalid-recaptcha-action", MISSING_CLIENT_TYPE: "auth/missing-client-type", MISSING_RECAPTCHA_VERSION: "auth/missing-recaptcha-version", INVALID_RECAPTCHA_VERSION: "auth/invalid-recaptcha-version", INVALID_REQ_TYPE: "auth/invalid-req-type", INVALID_HOSTING_LINK_DOMAIN: "auth/invalid-hosting-link-domain" };
    _t = new _e("@firebase/auth");
    ae = class {
      constructor(e, t) {
        this.shortDelay = e, this.longDelay = t, $(t > e, "Short delay should be less than long delay!"), this.isMobile = Ki() || Qi();
      }
      get() {
        return ec() ? this.isMobile ? this.longDelay : this.shortDelay : Math.min(5e3, this.shortDelay);
      }
    };
    It = class {
      static initialize(e, t, i) {
        this.fetchImpl = e, t && (this.headersImpl = t), i && (this.responseImpl = i);
      }
      static fetch() {
        if (this.fetchImpl) return this.fetchImpl;
        if (typeof self != "undefined" && "fetch" in self) return self.fetch;
        if (typeof globalThis != "undefined" && globalThis.fetch) return globalThis.fetch;
        if (typeof fetch != "undefined") return fetch;
        F("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill");
      }
      static headers() {
        if (this.headersImpl) return this.headersImpl;
        if (typeof self != "undefined" && "Headers" in self) return self.Headers;
        if (typeof globalThis != "undefined" && globalThis.Headers) return globalThis.Headers;
        if (typeof Headers != "undefined") return Headers;
        F("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill");
      }
      static response() {
        if (this.responseImpl) return this.responseImpl;
        if (typeof self != "undefined" && "Response" in self) return self.Response;
        if (typeof globalThis != "undefined" && globalThis.Response) return globalThis.Response;
        if (typeof Response != "undefined") return Response;
        F("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill");
      }
    };
    nc = { CREDENTIAL_MISMATCH: "custom-token-mismatch", MISSING_CUSTOM_TOKEN: "internal-error", INVALID_IDENTIFIER: "invalid-email", MISSING_CONTINUE_URI: "internal-error", INVALID_PASSWORD: "wrong-password", MISSING_PASSWORD: "missing-password", INVALID_LOGIN_CREDENTIALS: "invalid-credential", EMAIL_EXISTS: "email-already-in-use", PASSWORD_LOGIN_DISABLED: "operation-not-allowed", INVALID_IDP_RESPONSE: "invalid-credential", INVALID_PENDING_TOKEN: "invalid-credential", FEDERATED_USER_ID_ALREADY_LINKED: "credential-already-in-use", MISSING_REQ_TYPE: "internal-error", EMAIL_NOT_FOUND: "user-not-found", RESET_PASSWORD_EXCEED_LIMIT: "too-many-requests", EXPIRED_OOB_CODE: "expired-action-code", INVALID_OOB_CODE: "invalid-action-code", MISSING_OOB_CODE: "internal-error", CREDENTIAL_TOO_OLD_LOGIN_AGAIN: "requires-recent-login", INVALID_ID_TOKEN: "invalid-user-token", TOKEN_EXPIRED: "user-token-expired", USER_NOT_FOUND: "user-token-expired", TOO_MANY_ATTEMPTS_TRY_LATER: "too-many-requests", PASSWORD_DOES_NOT_MEET_REQUIREMENTS: "password-does-not-meet-requirements", INVALID_CODE: "invalid-verification-code", INVALID_SESSION_INFO: "invalid-verification-id", INVALID_TEMPORARY_PROOF: "invalid-credential", MISSING_SESSION_INFO: "missing-verification-id", SESSION_EXPIRED: "code-expired", MISSING_ANDROID_PACKAGE_NAME: "missing-android-pkg-name", UNAUTHORIZED_DOMAIN: "unauthorized-continue-uri", INVALID_OAUTH_CLIENT_ID: "invalid-oauth-client-id", ADMIN_ONLY_OPERATION: "admin-restricted-operation", INVALID_MFA_PENDING_CREDENTIAL: "invalid-multi-factor-session", MFA_ENROLLMENT_NOT_FOUND: "multi-factor-info-not-found", MISSING_MFA_ENROLLMENT_ID: "missing-multi-factor-info", MISSING_MFA_PENDING_CREDENTIAL: "missing-multi-factor-session", SECOND_FACTOR_EXISTS: "second-factor-already-in-use", SECOND_FACTOR_LIMIT_EXCEEDED: "maximum-second-factor-count-exceeded", BLOCKING_FUNCTION_ERROR_RESPONSE: "internal-error", RECAPTCHA_NOT_ENABLED: "recaptcha-not-enabled", MISSING_RECAPTCHA_TOKEN: "missing-recaptcha-token", INVALID_RECAPTCHA_TOKEN: "invalid-recaptcha-token", INVALID_RECAPTCHA_ACTION: "invalid-recaptcha-action", MISSING_CLIENT_TYPE: "missing-client-type", MISSING_RECAPTCHA_VERSION: "missing-recaptcha-version", INVALID_RECAPTCHA_VERSION: "invalid-recaptcha-version", INVALID_REQ_TYPE: "invalid-req-type" };
    ic = ["/v1/accounts:signInWithCustomToken", "/v1/accounts:signInWithEmailLink", "/v1/accounts:signInWithIdp", "/v1/accounts:signInWithPassword", "/v1/accounts:signInWithPhoneNumber", "/v1/token"], rc = new ae(3e4, 6e4);
    Ln = class {
      clearNetworkTimeout() {
        clearTimeout(this.timer);
      }
      constructor(e) {
        this.auth = e, this.timer = null, this.promise = new Promise((t, i) => {
          this.timer = setTimeout(() => i(S(this.auth, "network-request-failed")), rc.get());
        });
      }
    };
    Et = class {
      constructor(e) {
        if (this.siteKey = "", this.recaptchaEnforcementState = [], e.recaptchaKey === void 0) throw new Error("recaptchaKey undefined");
        this.siteKey = e.recaptchaKey.split("/")[3], this.recaptchaEnforcementState = e.recaptchaEnforcementState;
      }
      getProviderEnforcementState(e) {
        if (!this.recaptchaEnforcementState || this.recaptchaEnforcementState.length === 0) return null;
        for (let t of this.recaptchaEnforcementState) if (t.provider && t.provider === e) return sc(t.enforcementState);
        return null;
      }
      isProviderEnabled(e) {
        return this.getProviderEnforcementState(e) === "ENFORCE" || this.getProviderEnforcementState(e) === "AUDIT";
      }
      isAnyProviderEnabled() {
        return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER") || this.isProviderEnabled("PHONE_PROVIDER");
      }
    };
    Mn = class {
      constructor(e) {
        this.user = e, this.isRunning = false, this.timerId = null, this.errorBackoff = 3e4;
      }
      _start() {
        this.isRunning || (this.isRunning = true, this.schedule());
      }
      _stop() {
        this.isRunning && (this.isRunning = false, this.timerId !== null && clearTimeout(this.timerId));
      }
      getInterval(e) {
        var t;
        if (e) {
          let i = this.errorBackoff;
          return this.errorBackoff = Math.min(this.errorBackoff * 2, 96e4), i;
        } else {
          this.errorBackoff = 3e4;
          let r = ((t = this.user.stsTokenManager.expirationTime) != null ? t : 0) - Date.now() - 3e5;
          return Math.max(0, r);
        }
      }
      schedule(e = false) {
        if (!this.isRunning) return;
        let t = this.getInterval(e);
        this.timerId = setTimeout(() => a(this, null, function* () {
          yield this.iteration();
        }), t);
      }
      iteration() {
        return a(this, null, function* () {
          try {
            yield this.user.getIdToken(true);
          } catch (e) {
            (e == null ? void 0 : e.code) === "auth/network-request-failed" && this.schedule(true);
            return;
          }
          this.schedule();
        });
      }
    };
    $e = class {
      constructor(e, t) {
        this.createdAt = e, this.lastLoginAt = t, this._initializeTime();
      }
      _initializeTime() {
        this.lastSignInTime = Ue(this.lastLoginAt), this.creationTime = Ue(this.createdAt);
      }
      _copy(e) {
        this.createdAt = e.createdAt, this.lastLoginAt = e.lastLoginAt, this._initializeTime();
      }
      toJSON() {
        return { createdAt: this.createdAt, lastLoginAt: this.lastLoginAt };
      }
    };
    Fe = class n {
      constructor() {
        this.refreshToken = null, this.accessToken = null, this.expirationTime = null;
      }
      get isExpired() {
        return !this.expirationTime || Date.now() > this.expirationTime - 3e5;
      }
      updateFromServerResponse(e) {
        d(e.idToken, "internal-error"), d(typeof e.idToken != "undefined", "internal-error"), d(typeof e.refreshToken != "undefined", "internal-error");
        let t = "expiresIn" in e && typeof e.expiresIn != "undefined" ? Number(e.expiresIn) : kr(e.idToken);
        this.updateTokensAndExpiration(e.idToken, e.refreshToken, t);
      }
      updateFromIdToken(e) {
        d(e.length !== 0, "internal-error");
        let t = kr(e);
        this.updateTokensAndExpiration(e, null, t);
      }
      getToken(e, t = false) {
        return a(this, null, function* () {
          return !t && this.accessToken && !this.isExpired ? this.accessToken : (d(this.refreshToken, e, "user-token-expired"), this.refreshToken ? (yield this.refresh(e, this.refreshToken), this.accessToken) : null);
        });
      }
      clearRefreshToken() {
        this.refreshToken = null;
      }
      refresh(e, t) {
        return a(this, null, function* () {
          let { accessToken: i, refreshToken: r, expiresIn: s } = yield lc(e, t);
          this.updateTokensAndExpiration(i, r, Number(s));
        });
      }
      updateTokensAndExpiration(e, t, i) {
        this.refreshToken = t || null, this.accessToken = e || null, this.expirationTime = Date.now() + i * 1e3;
      }
      static fromJSON(e, t) {
        let { refreshToken: i, accessToken: r, expirationTime: s } = t, o = new n();
        return i && (d(typeof i == "string", "internal-error", { appName: e }), o.refreshToken = i), r && (d(typeof r == "string", "internal-error", { appName: e }), o.accessToken = r), s && (d(typeof s == "number", "internal-error", { appName: e }), o.expirationTime = s), o;
      }
      toJSON() {
        return { refreshToken: this.refreshToken, accessToken: this.accessToken, expirationTime: this.expirationTime };
      }
      _assign(e) {
        this.accessToken = e.accessToken, this.refreshToken = e.refreshToken, this.expirationTime = e.expirationTime;
      }
      _clone() {
        return Object.assign(new n(), this.toJSON());
      }
      _performRefresh() {
        return F("not implemented");
      }
    };
    Q = class n {
      constructor(s) {
        var o = s, { uid: e, auth: t, stsTokenManager: i } = o, r = et(o, ["uid", "auth", "stsTokenManager"]);
        this.providerId = "firebase", this.proactiveRefresh = new Mn(this), this.reloadUserInfo = null, this.reloadListener = null, this.uid = e, this.auth = t, this.stsTokenManager = i, this.accessToken = i.accessToken, this.displayName = r.displayName || null, this.email = r.email || null, this.emailVerified = r.emailVerified || false, this.phoneNumber = r.phoneNumber || null, this.photoURL = r.photoURL || null, this.isAnonymous = r.isAnonymous || false, this.tenantId = r.tenantId || null, this.providerData = r.providerData ? [...r.providerData] : [], this.metadata = new $e(r.createdAt || void 0, r.lastLoginAt || void 0);
      }
      getIdToken(e) {
        return a(this, null, function* () {
          let t = yield z(this, this.stsTokenManager.getToken(this.auth, e));
          return d(t, this.auth, "internal-error"), this.accessToken !== t && (this.accessToken = t, yield this.auth._persistUserIfCurrent(this), this.auth._notifyListenersIfCurrent(this)), t;
        });
      }
      getIdTokenResult(e) {
        return li(this, e);
      }
      reload() {
        return di(this);
      }
      _assign(e) {
        this !== e && (d(this.uid === e.uid, this.auth, "internal-error"), this.displayName = e.displayName, this.photoURL = e.photoURL, this.email = e.email, this.emailVerified = e.emailVerified, this.phoneNumber = e.phoneNumber, this.isAnonymous = e.isAnonymous, this.tenantId = e.tenantId, this.providerData = e.providerData.map((t) => g({}, t)), this.metadata._copy(e.metadata), this.stsTokenManager._assign(e.stsTokenManager));
      }
      _clone(e) {
        let t = new n(k(g({}, this), { auth: e, stsTokenManager: this.stsTokenManager._clone() }));
        return t.metadata._copy(this.metadata), t;
      }
      _onReload(e) {
        d(!this.reloadListener, this.auth, "internal-error"), this.reloadListener = e, this.reloadUserInfo && (this._notifyReloadListener(this.reloadUserInfo), this.reloadUserInfo = null);
      }
      _notifyReloadListener(e) {
        this.reloadListener ? this.reloadListener(e) : this.reloadUserInfo = e;
      }
      _startProactiveRefresh() {
        this.proactiveRefresh._start();
      }
      _stopProactiveRefresh() {
        this.proactiveRefresh._stop();
      }
      _updateTokensIfNecessary(e, t = false) {
        return a(this, null, function* () {
          let i = false;
          e.idToken && e.idToken !== this.stsTokenManager.accessToken && (this.stsTokenManager.updateFromServerResponse(e), i = true), t && (yield ze(this)), yield this.auth._persistUserIfCurrent(this), i && this.auth._notifyListenersIfCurrent(this);
        });
      }
      delete() {
        return a(this, null, function* () {
          if (w(this.auth.app)) return Promise.reject(b(this.auth));
          let e = yield this.getIdToken();
          return yield z(this, ac(this.auth, { idToken: e })), this.stsTokenManager.clearRefreshToken(), this.auth.signOut();
        });
      }
      toJSON() {
        return k(g({ uid: this.uid, email: this.email || void 0, emailVerified: this.emailVerified, displayName: this.displayName || void 0, isAnonymous: this.isAnonymous, photoURL: this.photoURL || void 0, phoneNumber: this.phoneNumber || void 0, tenantId: this.tenantId || void 0, providerData: this.providerData.map((e) => g({}, e)), stsTokenManager: this.stsTokenManager.toJSON(), _redirectEventId: this._redirectEventId }, this.metadata.toJSON()), { apiKey: this.auth.config.apiKey, appName: this.auth.name });
      }
      get refreshToken() {
        return this.stsTokenManager.refreshToken || "";
      }
      static _fromJSON(e, t) {
        var Ci, ki, Oi, Ni, Di, Li, Mi, Ui;
        let i = (Ci = t.displayName) != null ? Ci : void 0, r = (ki = t.email) != null ? ki : void 0, s = (Oi = t.phoneNumber) != null ? Oi : void 0, o = (Ni = t.photoURL) != null ? Ni : void 0, c = (Di = t.tenantId) != null ? Di : void 0, u = (Li = t._redirectEventId) != null ? Li : void 0, l = (Mi = t.createdAt) != null ? Mi : void 0, h = (Ui = t.lastLoginAt) != null ? Ui : void 0, { uid: f, emailVerified: p, isAnonymous: y, providerData: C, stsTokenManager: Re } = t;
        d(f && Re, e, "internal-error");
        let Co = Fe.fromJSON(this.name, Re);
        d(typeof f == "string", e, "internal-error"), X(i, e.name), X(r, e.name), d(typeof p == "boolean", e, "internal-error"), d(typeof y == "boolean", e, "internal-error"), X(s, e.name), X(o, e.name), X(c, e.name), X(u, e.name), X(l, e.name), X(h, e.name);
        let Qt = new n({ uid: f, auth: e, email: r, emailVerified: p, displayName: i, isAnonymous: y, photoURL: o, phoneNumber: s, tenantId: c, stsTokenManager: Co, createdAt: l, lastLoginAt: h });
        return C && Array.isArray(C) && (Qt.providerData = C.map((ko) => g({}, ko))), u && (Qt._redirectEventId = u), Qt;
      }
      static _fromIdTokenResponse(e, t, i = false) {
        return a(this, null, function* () {
          let r = new Fe();
          r.updateFromServerResponse(t);
          let s = new n({ uid: t.localId, auth: e, stsTokenManager: r, isAnonymous: i });
          return yield ze(s), s;
        });
      }
      static _fromGetAccountInfoResponse(e, t, i) {
        return a(this, null, function* () {
          let r = t.users[0];
          d(r.localId !== void 0, "internal-error");
          let s = r.providerUserInfo !== void 0 ? cs(r.providerUserInfo) : [], o = !(r.email && r.passwordHash) && !(s != null && s.length), c = new Fe();
          c.updateFromIdToken(i);
          let u = new n({ uid: r.localId, auth: e, stsTokenManager: c, isAnonymous: o }), l = { uid: r.localId, displayName: r.displayName || null, photoURL: r.photoUrl || null, email: r.email || null, emailVerified: r.emailVerified || false, phoneNumber: r.phoneNumber || null, tenantId: r.tenantId || null, providerData: s, metadata: new $e(r.createdAt, r.lastLoginAt), isAnonymous: !(r.email && r.passwordHash) && !(s != null && s.length) };
          return Object.assign(u, l), u;
        });
      }
    };
    Or = /* @__PURE__ */ new Map();
    wt = class {
      constructor() {
        this.type = "NONE", this.storage = {};
      }
      _isAvailable() {
        return a(this, null, function* () {
          return true;
        });
      }
      _set(e, t) {
        return a(this, null, function* () {
          this.storage[e] = t;
        });
      }
      _get(e) {
        return a(this, null, function* () {
          let t = this.storage[e];
          return t === void 0 ? null : t;
        });
      }
      _remove(e) {
        return a(this, null, function* () {
          delete this.storage[e];
        });
      }
      _addListener(e, t) {
      }
      _removeListener(e, t) {
      }
    };
    wt.type = "NONE";
    Tt = wt;
    xe = class n {
      constructor(e, t, i) {
        this.persistence = e, this.auth = t, this.userKey = i;
        let { config: r, name: s } = this.auth;
        this.fullUserKey = pt(this.userKey, r.apiKey, s), this.fullPersistenceKey = pt("persistence", r.apiKey, s), this.boundEventHandler = t._onStorageEvent.bind(t);
        try {
          this.persistence._addListener(this.fullUserKey, this.boundEventHandler);
        } catch (o) {
        }
      }
      setCurrentUser(e) {
        return this.persistence._set(this.fullUserKey, e.toJSON());
      }
      getCurrentUser() {
        return a(this, null, function* () {
          let e = yield this.persistence._get(this.fullUserKey);
          if (!e) return null;
          if (typeof e == "string") {
            let t = yield yt(this.auth, { idToken: e }).catch(() => {
            });
            return t ? Q._fromGetAccountInfoResponse(this.auth, t, e) : null;
          }
          return Q._fromJSON(this.auth, e);
        });
      }
      removeCurrentUser() {
        return this.persistence._remove(this.fullUserKey);
      }
      savePersistenceForRedirect() {
        return this.persistence._set(this.fullPersistenceKey, this.persistence.type);
      }
      setPersistence(e) {
        return a(this, null, function* () {
          if (this.persistence === e) return;
          let t = yield this.getCurrentUser();
          if (yield this.removeCurrentUser(), this.persistence = e, t) return this.setCurrentUser(t);
        });
      }
      delete() {
        try {
          this.persistence._removeListener(this.fullUserKey, this.boundEventHandler);
        } catch (e) {
        }
      }
      static create(e, t, i = "authUser") {
        return a(this, null, function* () {
          if (!t.length) return new n(W(Tt), e, i);
          let r = pt(i, e.config.apiKey, e.name), s = null, o = null, c = /* @__PURE__ */ new Set();
          for (let p of t) {
            let y = null;
            try {
              y = yield p._get(r);
            } catch (C) {
              c.add(p);
              continue;
            }
            try {
              if (y) {
                let C;
                if (typeof y == "string") {
                  let Re = yield yt(e, { idToken: y }).catch(() => {
                  });
                  if (!Re) break;
                  C = yield Q._fromGetAccountInfoResponse(e, Re, y);
                } else C = Q._fromJSON(e, y);
                s = C, o = p;
                break;
              }
            } catch (C) {
            }
          }
          let u = (yield Promise.all(t.map((p) => a(null, null, function* () {
            try {
              if (yield p._isAvailable()) return p;
              p._lastProbeTimedOut && c.add(p);
            } catch (y) {
              return;
            }
          })))).filter((p) => p), l = u[0] || W(Tt), h = null;
          o && s && (o !== l && (h = s), l = o);
          let f = u.filter((p) => p._shouldAllowMigration);
          return !l._shouldAllowMigration || !f.length ? new n(l, e, i) : (l = f[0], h && (yield l._set(r, h.toJSON())), yield Promise.all(t.map((p) => a(null, null, function* () {
            if (p !== l && !c.has(p)) try {
              yield p._remove(r);
            } catch (y) {
            }
          }))), new n(l, e, i));
        });
      }
    };
    Un = class {
      constructor(e) {
        this.auth = e, this.queue = [];
      }
      pushCallback(e, t) {
        let i = (s) => new Promise((o, c) => {
          try {
            let u = e(s);
            o(u);
          } catch (u) {
            c(u);
          }
        });
        i.onAbort = t, this.queue.push(i);
        let r = this.queue.length - 1;
        return () => {
          this.queue[r] = () => Promise.resolve();
        };
      }
      runMiddleware(e) {
        return a(this, null, function* () {
          if (this.auth.currentUser === e) return;
          let t = [];
          try {
            for (let i of this.queue) yield i(e), i.onAbort && t.push(i.onAbort);
          } catch (i) {
            t.reverse();
            for (let r of t) try {
              r();
            } catch (s) {
            }
            throw this.auth._errorFactory.create("login-blocked", { originalMessage: i == null ? void 0 : i.message });
          }
        });
      }
    };
    mc = 6, Fn = class {
      constructor(e) {
        var i, r, s, o;
        let t = e.customStrengthOptions;
        this.customStrengthOptions = {}, this.customStrengthOptions.minPasswordLength = (i = t.minPasswordLength) != null ? i : mc, t.maxPasswordLength && (this.customStrengthOptions.maxPasswordLength = t.maxPasswordLength), t.containsLowercaseCharacter !== void 0 && (this.customStrengthOptions.containsLowercaseLetter = t.containsLowercaseCharacter), t.containsUppercaseCharacter !== void 0 && (this.customStrengthOptions.containsUppercaseLetter = t.containsUppercaseCharacter), t.containsNumericCharacter !== void 0 && (this.customStrengthOptions.containsNumericCharacter = t.containsNumericCharacter), t.containsNonAlphanumericCharacter !== void 0 && (this.customStrengthOptions.containsNonAlphanumericCharacter = t.containsNonAlphanumericCharacter), this.enforcementState = e.enforcementState, this.enforcementState === "ENFORCEMENT_STATE_UNSPECIFIED" && (this.enforcementState = "OFF"), this.allowedNonAlphanumericCharacters = (s = (r = e.allowedNonAlphanumericCharacters) == null ? void 0 : r.join("")) != null ? s : "", this.forceUpgradeOnSignin = (o = e.forceUpgradeOnSignin) != null ? o : false, this.schemaVersion = e.schemaVersion;
      }
      validatePassword(e) {
        var i, r, s, o, c, u;
        let t = { isValid: true, passwordPolicy: this };
        return this.validatePasswordLengthOptions(e, t), this.validatePasswordCharacterOptions(e, t), t.isValid && (t.isValid = (i = t.meetsMinPasswordLength) != null ? i : true), t.isValid && (t.isValid = (r = t.meetsMaxPasswordLength) != null ? r : true), t.isValid && (t.isValid = (s = t.containsLowercaseLetter) != null ? s : true), t.isValid && (t.isValid = (o = t.containsUppercaseLetter) != null ? o : true), t.isValid && (t.isValid = (c = t.containsNumericCharacter) != null ? c : true), t.isValid && (t.isValid = (u = t.containsNonAlphanumericCharacter) != null ? u : true), t;
      }
      validatePasswordLengthOptions(e, t) {
        let i = this.customStrengthOptions.minPasswordLength, r = this.customStrengthOptions.maxPasswordLength;
        i && (t.meetsMinPasswordLength = e.length >= i), r && (t.meetsMaxPasswordLength = e.length <= r);
      }
      validatePasswordCharacterOptions(e, t) {
        this.updatePasswordCharacterOptionsStatuses(t, false, false, false, false);
        let i;
        for (let r = 0; r < e.length; r++) i = e.charAt(r), this.updatePasswordCharacterOptionsStatuses(t, i >= "a" && i <= "z", i >= "A" && i <= "Z", i >= "0" && i <= "9", this.allowedNonAlphanumericCharacters.includes(i));
      }
      updatePasswordCharacterOptionsStatuses(e, t, i, r, s) {
        this.customStrengthOptions.containsLowercaseLetter && (e.containsLowercaseLetter || (e.containsLowercaseLetter = t)), this.customStrengthOptions.containsUppercaseLetter && (e.containsUppercaseLetter || (e.containsUppercaseLetter = i)), this.customStrengthOptions.containsNumericCharacter && (e.containsNumericCharacter || (e.containsNumericCharacter = r)), this.customStrengthOptions.containsNonAlphanumericCharacter && (e.containsNonAlphanumericCharacter || (e.containsNonAlphanumericCharacter = s));
      }
    };
    xn = class {
      constructor(e, t, i, r) {
        this.app = e, this.heartbeatServiceProvider = t, this.appCheckServiceProvider = i, this.config = r, this.currentUser = null, this.emulatorConfig = null, this.operations = Promise.resolve(), this.authStateSubscription = new vt(this), this.idTokenSubscription = new vt(this), this.beforeStateQueue = new Un(this), this.redirectUser = null, this.isProactiveRefreshEnabled = false, this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION = 1, this._canInitEmulator = true, this._isInitialized = false, this._deleted = false, this._initializationPromise = null, this._popupRedirectResolver = null, this._errorFactory = ts, this._agentRecaptchaConfig = null, this._tenantRecaptchaConfigs = {}, this._projectPasswordPolicy = null, this._tenantPasswordPolicies = {}, this._resolvePersistenceManagerAvailable = void 0, this.lastNotifiedUid = void 0, this.languageCode = null, this.tenantId = null, this.settings = { appVerificationDisabledForTesting: false }, this.frameworks = [], this.name = e.name, this.clientVersion = r.sdkClientVersion, this._persistenceManagerAvailable = new Promise((s) => this._resolvePersistenceManagerAvailable = s);
      }
      _initializeWithPersistence(e, t) {
        return t && (this._popupRedirectResolver = W(t)), this._initializationPromise = this.queue(() => a(this, null, function* () {
          var i, r, s;
          if (!this._deleted) {
            try {
              this.persistenceManager = yield xe.create(this, e);
            } catch (o) {
              ht("Failed to initialize persistence: ".concat(o)), this.persistenceManager = yield xe.create(this, []);
            } finally {
              (i = this._resolvePersistenceManagerAvailable) == null || i.call(this);
            }
            if (!this._deleted) {
              if ((r = this._popupRedirectResolver) != null && r._shouldInitProactively) try {
                yield this._popupRedirectResolver._initialize(this);
              } catch (o) {
              }
              try {
                yield this.initializeCurrentUser(t);
              } catch (o) {
                ht("Failed to initialize current user: ".concat(o));
              }
              this.lastNotifiedUid = ((s = this.currentUser) == null ? void 0 : s.uid) || null, !this._deleted && (this._isInitialized = true);
            }
          }
        })), this._initializationPromise;
      }
      _onStorageEvent() {
        return a(this, null, function* () {
          if (this._deleted) return;
          let e = yield this.assertedPersistence.getCurrentUser();
          if (!(!this.currentUser && !e)) {
            if (this.currentUser && e && this.currentUser.uid === e.uid) {
              this._currentUser._assign(e), yield this.currentUser.getIdToken();
              return;
            }
            yield this._updateCurrentUser(e, true);
          }
        });
      }
      initializeCurrentUserFromIdToken(e) {
        return a(this, null, function* () {
          try {
            let t = yield yt(this, { idToken: e }), i = yield Q._fromGetAccountInfoResponse(this, t, e);
            yield this.directlySetCurrentUser(i);
          } catch (t) {
            console.warn("FirebaseServerApp could not login user with provided authIdToken: ", t), yield this.directlySetCurrentUser(null);
          }
        });
      }
      initializeCurrentUser(e) {
        return a(this, null, function* () {
          var s;
          if (w(this.app)) {
            let o = this.app.settings.authIdToken;
            return o ? new Promise((c) => {
              setTimeout(() => this.initializeCurrentUserFromIdToken(o).then(c, c));
            }) : this.directlySetCurrentUser(null);
          }
          let t = yield this.assertedPersistence.getCurrentUser(), i = t, r = false;
          if (e && this.config.authDomain) {
            yield this.getOrInitRedirectPersistenceManager();
            let o = (s = this.redirectUser) == null ? void 0 : s._redirectEventId, c = i == null ? void 0 : i._redirectEventId, u = yield this.tryRedirectSignIn(e);
            (!o || o === c) && (u != null && u.user) && (i = u.user, r = true);
          }
          if (!i) return this.directlySetCurrentUser(null);
          if (!i._redirectEventId) {
            if (r) try {
              yield this.beforeStateQueue.runMiddleware(i);
            } catch (o) {
              i = t, this._popupRedirectResolver._overrideRedirectResult(this, () => Promise.reject(o));
            }
            return i ? this.reloadAndSetCurrentUserOrClear(i) : this.directlySetCurrentUser(null);
          }
          return d(this._popupRedirectResolver, this, "argument-error"), yield this.getOrInitRedirectPersistenceManager(), this.redirectUser && this.redirectUser._redirectEventId === i._redirectEventId ? this.directlySetCurrentUser(i) : this.reloadAndSetCurrentUserOrClear(i);
        });
      }
      tryRedirectSignIn(e) {
        return a(this, null, function* () {
          let t = null;
          try {
            t = yield this._popupRedirectResolver._completeRedirectFn(this, e, true);
          } catch (i) {
            yield this._setRedirectUser(null);
          }
          return t;
        });
      }
      reloadAndSetCurrentUserOrClear(e) {
        return a(this, null, function* () {
          try {
            yield ze(e);
          } catch (t) {
            if (as(t)) return this.directlySetCurrentUser(null);
          }
          return this.directlySetCurrentUser(e);
        });
      }
      useDeviceLanguage() {
        this.languageCode = tc();
      }
      _delete() {
        return a(this, null, function* () {
          this._deleted = true;
        });
      }
      updateCurrentUser(e) {
        return a(this, null, function* () {
          if (w(this.app)) return Promise.reject(b(this));
          let t = e ? m(e) : null;
          return t && d(t.auth.config.apiKey === this.config.apiKey, this, "invalid-user-token"), this._updateCurrentUser(t && t._clone(this));
        });
      }
      _updateCurrentUser(e, t = false) {
        return a(this, null, function* () {
          if (!this._deleted) return e && d(this.tenantId === e.tenantId, this, "tenant-id-mismatch"), t || (yield this.beforeStateQueue.runMiddleware(e)), this.queue(() => a(this, null, function* () {
            yield this.directlySetCurrentUser(e), this.notifyAuthListeners();
          }));
        });
      }
      signOut() {
        return a(this, null, function* () {
          return w(this.app) ? Promise.reject(b(this)) : (yield this.beforeStateQueue.runMiddleware(null), (this.redirectPersistenceManager || this._popupRedirectResolver) && (yield this._setRedirectUser(null)), this._updateCurrentUser(null, true));
        });
      }
      setPersistence(e) {
        return w(this.app) ? Promise.reject(b(this)) : this.queue(() => a(this, null, function* () {
          yield this.assertedPersistence.setPersistence(W(e));
        }));
      }
      _getRecaptchaConfig() {
        return this.tenantId == null ? this._agentRecaptchaConfig : this._tenantRecaptchaConfigs[this.tenantId];
      }
      validatePassword(e) {
        return a(this, null, function* () {
          this._getPasswordPolicyInternal() || (yield this._updatePasswordPolicy());
          let t = this._getPasswordPolicyInternal();
          return t.schemaVersion !== this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION ? Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version", {})) : t.validatePassword(e);
        });
      }
      _getPasswordPolicyInternal() {
        return this.tenantId === null ? this._projectPasswordPolicy : this._tenantPasswordPolicies[this.tenantId];
      }
      _updatePasswordPolicy() {
        return a(this, null, function* () {
          let e = yield pc(this), t = new Fn(e);
          this.tenantId === null ? this._projectPasswordPolicy = t : this._tenantPasswordPolicies[this.tenantId] = t;
        });
      }
      _getPersistenceType() {
        return this.assertedPersistence.persistence.type;
      }
      _getPersistence() {
        return this.assertedPersistence.persistence;
      }
      _updateErrorMap(e) {
        this._errorFactory = new H("auth", "Firebase", e());
      }
      onAuthStateChanged(e, t, i) {
        return this.registerStateListener(this.authStateSubscription, e, t, i);
      }
      beforeAuthStateChanged(e, t) {
        return this.beforeStateQueue.pushCallback(e, t);
      }
      onIdTokenChanged(e, t, i) {
        return this.registerStateListener(this.idTokenSubscription, e, t, i);
      }
      authStateReady() {
        return new Promise((e, t) => {
          if (this.currentUser) e();
          else {
            let i = this.onAuthStateChanged(() => {
              i(), e();
            }, t);
          }
        });
      }
      revokeAccessToken(e) {
        return a(this, null, function* () {
          if (this.currentUser) {
            let t = yield this.currentUser.getIdToken(), i = { providerId: "apple.com", tokenType: "ACCESS_TOKEN", token: e, idToken: t };
            this.tenantId != null && (i.tenantId = this.tenantId), yield dc(this, i);
          }
        });
      }
      toJSON() {
        var e;
        return { apiKey: this.config.apiKey, authDomain: this.config.authDomain, appName: this.name, currentUser: (e = this._currentUser) == null ? void 0 : e.toJSON() };
      }
      _setRedirectUser(e, t) {
        return a(this, null, function* () {
          let i = yield this.getOrInitRedirectPersistenceManager(t);
          return e === null ? i.removeCurrentUser() : i.setCurrentUser(e);
        });
      }
      getOrInitRedirectPersistenceManager(e) {
        return a(this, null, function* () {
          if (!this.redirectPersistenceManager) {
            let t = e && W(e) || this._popupRedirectResolver;
            d(t, this, "argument-error"), this.redirectPersistenceManager = yield xe.create(this, [W(t._redirectPersistence)], "redirectUser"), this.redirectUser = yield this.redirectPersistenceManager.getCurrentUser();
          }
          return this.redirectPersistenceManager;
        });
      }
      _redirectUserForId(e) {
        return a(this, null, function* () {
          var t, i;
          return this._isInitialized && (yield this.queue(() => a(this, null, function* () {
          }))), ((t = this._currentUser) == null ? void 0 : t._redirectEventId) === e ? this._currentUser : ((i = this.redirectUser) == null ? void 0 : i._redirectEventId) === e ? this.redirectUser : null;
        });
      }
      _persistUserIfCurrent(e) {
        return a(this, null, function* () {
          if (e === this.currentUser) return this.queue(() => a(this, null, function* () {
            return this.directlySetCurrentUser(e);
          }));
        });
      }
      _notifyListenersIfCurrent(e) {
        e === this.currentUser && this.notifyAuthListeners();
      }
      _key() {
        return "".concat(this.config.authDomain, ":").concat(this.config.apiKey, ":").concat(this.name);
      }
      _startProactiveRefresh() {
        this.isProactiveRefreshEnabled = true, this.currentUser && this._currentUser._startProactiveRefresh();
      }
      _stopProactiveRefresh() {
        this.isProactiveRefreshEnabled = false, this.currentUser && this._currentUser._stopProactiveRefresh();
      }
      get _currentUser() {
        return this.currentUser;
      }
      notifyAuthListeners() {
        var t, i;
        if (!this._isInitialized) return;
        this.idTokenSubscription.next(this.currentUser);
        let e = (i = (t = this.currentUser) == null ? void 0 : t.uid) != null ? i : null;
        this.lastNotifiedUid !== e && (this.lastNotifiedUid = e, this.authStateSubscription.next(this.currentUser));
      }
      registerStateListener(e, t, i, r) {
        if (this._deleted) return () => {
        };
        let s = typeof t == "function" ? t : t.next.bind(t), o = false, c = this._isInitialized ? Promise.resolve() : this._initializationPromise;
        if (d(c, this, "internal-error"), c.then(() => {
          o || s(this.currentUser);
        }).catch((u) => {
          if (!o) if (typeof t != "function" && t.error) t.error(u);
          else if (i) i(u);
          else throw u;
        }), typeof t == "function") {
          let u = e.addObserver(t, i, r);
          return () => {
            o = true, u();
          };
        } else {
          let u = e.addObserver(t);
          return () => {
            o = true, u();
          };
        }
      }
      directlySetCurrentUser(e) {
        return a(this, null, function* () {
          if (this.currentUser && this.currentUser !== e && this._currentUser._stopProactiveRefresh(), e && this.isProactiveRefreshEnabled && e._startProactiveRefresh(), this.currentUser = e, this.persistenceManager) try {
            e ? yield this.persistenceManager.setCurrentUser(e) : yield this.persistenceManager.removeCurrentUser();
          } catch (t) {
            let i = (t == null ? void 0 : t.message) || String(t), r = Bt(this, "internal-error", "An internal AuthError has occurred: ".concat(i));
            throw r.customData = { originalError: t }, r;
          }
        });
      }
      queue(e) {
        return this.operations = this.operations.then(e, e), this.operations;
      }
      get assertedPersistence() {
        return d(this.persistenceManager, this, "internal-error"), this.persistenceManager;
      }
      _logFramework(e) {
        !e || this.frameworks.includes(e) || (this.frameworks.push(e), this.frameworks.sort(), this.clientVersion = _s(this.config.clientPlatform, this._getFrameworks()));
      }
      _getFrameworks() {
        return this.frameworks;
      }
      _getAdditionalHeaders() {
        return a(this, null, function* () {
          var r;
          let e = { "X-Client-Version": this.clientVersion };
          this.app.options.appId && (e["X-Firebase-gmpid"] = this.app.options.appId);
          let t = yield (r = this.heartbeatServiceProvider.getImmediate({ optional: true })) == null ? void 0 : r.getHeartbeatsHeader();
          t && (e["X-Firebase-Client"] = t);
          let i = yield this._getAppCheckToken();
          return i && (e["X-Firebase-AppCheck"] = i), e;
        });
      }
      _getAppCheckToken() {
        return a(this, null, function* () {
          var t;
          if (w(this.app) && this.app.settings.appCheckToken) return this.app.settings.appCheckToken;
          let e = yield (t = this.appCheckServiceProvider.getImmediate({ optional: true })) == null ? void 0 : t.getToken();
          return e != null && e.error && ht("Error while retrieving App Check token: ".concat(e.error)), e == null ? void 0 : e.token;
        });
      }
    };
    vt = class {
      constructor(e) {
        this.auth = e, this.observer = null, this.addObserver = ir((t) => this.observer = t);
      }
      get next() {
        return d(this.observer, this.auth, "internal-error"), this.observer.next.bind(this.observer);
      }
    };
    Xe = { loadJS() {
      return a(this, null, function* () {
        throw new Error("Unable to load external scripts");
      });
    }, recaptchaV2Script: "", recaptchaEnterpriseScript: "", gapiScript: "" };
    yc = 500, wc = 6e4, lt = 1e12, Vn = class {
      constructor(e) {
        this.auth = e, this.counter = lt, this._widgets = /* @__PURE__ */ new Map();
      }
      render(e, t) {
        let i = this.counter;
        return this._widgets.set(i, new Bn(e, this.auth.name, t || {})), this.counter++, i;
      }
      reset(e) {
        var i;
        let t = e || lt;
        (i = this._widgets.get(t)) == null || i.delete(), this._widgets.delete(t);
      }
      getResponse(e) {
        var i;
        let t = e || lt;
        return ((i = this._widgets.get(t)) == null ? void 0 : i.getResponse()) || "";
      }
      execute(e) {
        return a(this, null, function* () {
          var i;
          let t = e || lt;
          return (i = this._widgets.get(t)) == null || i.execute(), "";
        });
      }
    }, Hn = class {
      constructor() {
        this.enterprise = new Wn();
      }
      ready(e) {
        e();
      }
      execute(e, t) {
        return Promise.resolve("token");
      }
      render(e, t) {
        return "";
      }
    }, Wn = class {
      ready(e) {
        e();
      }
      execute(e, t) {
        return Promise.resolve("token");
      }
      render(e, t) {
        return "";
      }
    }, Bn = class {
      constructor(e, t, i) {
        this.params = i, this.timerId = null, this.deleted = false, this.responseToken = null, this.clickHandler = () => {
          this.execute();
        };
        let r = typeof e == "string" ? document.getElementById(e) : e;
        d(r, "argument-error", { appName: t }), this.container = r, this.isVisible = this.params.size !== "invisible", this.isVisible ? this.execute() : this.container.addEventListener("click", this.clickHandler);
      }
      getResponse() {
        return this.checkIfDeleted(), this.responseToken;
      }
      delete() {
        this.checkIfDeleted(), this.deleted = true, this.timerId && (clearTimeout(this.timerId), this.timerId = null), this.container.removeEventListener("click", this.clickHandler);
      }
      execute() {
        this.checkIfDeleted(), !this.timerId && (this.timerId = window.setTimeout(() => {
          this.responseToken = Tc(50);
          let { callback: e, "expired-callback": t } = this.params;
          if (e) try {
            e(this.responseToken);
          } catch (i) {
          }
          this.timerId = window.setTimeout(() => {
            if (this.timerId = null, this.responseToken = null, t) try {
              t();
            } catch (i) {
            }
            this.isVisible && this.execute();
          }, wc);
        }, yc));
      }
      checkIfDeleted() {
        if (this.deleted) throw new Error("reCAPTCHA mock was already deleted!");
      }
    };
    vc = "recaptcha-enterprise", Ve = "NO_RECAPTCHA", Dr = "onFirebaseAuthREInstanceReady", je = class n {
      constructor(e) {
        this.type = vc, this.auth = T(e);
      }
      verify(e = "verify", t = false) {
        return a(this, null, function* () {
          function i(s) {
            return a(this, null, function* () {
              if (!t) {
                if (s.tenantId == null && s._agentRecaptchaConfig != null) return s._agentRecaptchaConfig.siteKey;
                if (s.tenantId != null && s._tenantRecaptchaConfigs[s.tenantId] !== void 0) return s._tenantRecaptchaConfigs[s.tenantId].siteKey;
              }
              return new Promise((o, c) => a(null, null, function* () {
                ss(s, { clientType: "CLIENT_TYPE_WEB", version: "RECAPTCHA_ENTERPRISE" }).then((u) => {
                  if (u.recaptchaKey === void 0) c(new Error("recaptcha Enterprise site key undefined"));
                  else {
                    let l = new Et(u);
                    return s.tenantId == null ? s._agentRecaptchaConfig = l : s._tenantRecaptchaConfigs[s.tenantId] = l, o(l.siteKey);
                  }
                }).catch((u) => {
                  c(u);
                });
              }));
            });
          }
          function r(s, o, c) {
            let u = window.grecaptcha;
            Cr(u) ? u.enterprise.ready(() => {
              u.enterprise.execute(s, { action: e }).then((l) => {
                o(l);
              }).catch(() => {
                o(Ve);
              });
            }) : c(Error("No reCAPTCHA enterprise script loaded."));
          }
          return this.auth.settings.appVerificationDisabledForTesting ? new Hn().execute("siteKey", { action: "verify" }) : new Promise((s, o) => {
            i(this.auth).then((c) => a(this, null, function* () {
              if (!t && Cr(window.grecaptcha) && n.scriptInjectionDeferred) yield n.scriptInjectionDeferred.promise, r(c, s, o);
              else {
                if (typeof window == "undefined") {
                  o(new Error("RecaptchaVerifier is only supported in browser"));
                  return;
                }
                let u = Ic();
                u.length !== 0 && (u += c + "&onload=".concat(Dr)), n.scriptInjectionDeferred = new fe(), window[Dr] = () => {
                  var l;
                  (l = n.scriptInjectionDeferred) == null || l.resolve();
                }, fi(u).then(() => {
                  var l;
                  return (l = n.scriptInjectionDeferred) == null ? void 0 : l.promise;
                }).then(() => {
                  r(c, s, o);
                }).catch((l) => {
                  o(l);
                });
              }
            })).catch((c) => {
              o(c);
            });
          });
        });
      }
    };
    je.scriptInjectionDeferred = null;
    j = class {
      constructor(e, t) {
        this.providerId = e, this.signInMethod = t;
      }
      toJSON() {
        return F("not implemented");
      }
      _getIdTokenResponse(e) {
        return F("not implemented");
      }
      _linkToIdToken(e, t) {
        return F("not implemented");
      }
      _getReauthenticationResolver(e) {
        return F("not implemented");
      }
    };
    ye = class n extends j {
      constructor(e, t, i, r = null) {
        super("password", i), this._email = e, this._password = t, this._tenantId = r;
      }
      static _fromEmailAndPassword(e, t) {
        return new n(e, t, "password");
      }
      static _fromEmailAndCode(e, t, i = null) {
        return new n(e, t, "emailLink", i);
      }
      toJSON() {
        return { email: this._email, password: this._password, signInMethod: this.signInMethod, tenantId: this._tenantId };
      }
      static fromJSON(e) {
        let t = typeof e == "string" ? JSON.parse(e) : e;
        if (t != null && t.email && (t != null && t.password)) {
          if (t.signInMethod === "password") return this._fromEmailAndPassword(t.email, t.password);
          if (t.signInMethod === "emailLink") return this._fromEmailAndCode(t.email, t.password, t.tenantId);
        }
        return null;
      }
      _getIdTokenResponse(e) {
        return a(this, null, function* () {
          switch (this.signInMethod) {
            case "password":
              let t = { returnSecureToken: true, email: this._email, password: this._password, clientType: "CLIENT_TYPE_WEB" };
              return Z(e, t, "signInWithPassword", kc, "EMAIL_PASSWORD_PROVIDER");
            case "emailLink":
              return Mc(e, { email: this._email, oobCode: this._password });
            default:
              R(e, "internal-error");
          }
        });
      }
      _linkToIdToken(e, t) {
        return a(this, null, function* () {
          switch (this.signInMethod) {
            case "password":
              let i = { idToken: t, returnSecureToken: true, email: this._email, password: this._password, clientType: "CLIENT_TYPE_WEB" };
              return Z(e, i, "signUpPassword", Rc, "EMAIL_PASSWORD_PROVIDER");
            case "emailLink":
              return Uc(e, { idToken: t, email: this._email, oobCode: this._password });
            default:
              R(e, "internal-error");
          }
        });
      }
      _getReauthenticationResolver(e) {
        return this._getIdTokenResponse(e);
      }
    };
    Fc = "http://localhost", x = class n extends j {
      constructor() {
        super(...arguments), this.pendingToken = null;
      }
      static _fromParams(e) {
        let t = new n(e.providerId, e.signInMethod);
        return e.idToken || e.accessToken ? (e.idToken && (t.idToken = e.idToken), e.accessToken && (t.accessToken = e.accessToken), e.nonce && !e.pendingToken && (t.nonce = e.nonce), e.pendingToken && (t.pendingToken = e.pendingToken)) : e.oauthToken && e.oauthTokenSecret ? (t.accessToken = e.oauthToken, t.secret = e.oauthTokenSecret) : R("argument-error"), t;
      }
      toJSON() {
        return { idToken: this.idToken, accessToken: this.accessToken, secret: this.secret, nonce: this.nonce, pendingToken: this.pendingToken, providerId: this.providerId, signInMethod: this.signInMethod };
      }
      static fromJSON(e) {
        let c = typeof e == "string" ? JSON.parse(e) : e, { providerId: i, signInMethod: r } = c, s = et(c, ["providerId", "signInMethod"]);
        if (!i || !r) return null;
        let o = new n(i, r);
        return o.idToken = s.idToken || void 0, o.accessToken = s.accessToken || void 0, o.secret = s.secret, o.nonce = s.nonce, o.pendingToken = s.pendingToken || null, o;
      }
      _getIdTokenResponse(e) {
        let t = this.buildRequest();
        return B(e, t);
      }
      _linkToIdToken(e, t) {
        let i = this.buildRequest();
        return i.idToken = t, B(e, i);
      }
      _getReauthenticationResolver(e) {
        let t = this.buildRequest();
        return t.autoCreate = false, B(e, t);
      }
      buildRequest() {
        let e = { requestUri: Fc, returnSecureToken: true };
        if (this.pendingToken) e.pendingToken = this.pendingToken;
        else {
          let t = {};
          this.idToken && (t.id_token = this.idToken), this.accessToken && (t.access_token = this.accessToken), this.secret && (t.oauth_token_secret = this.secret), t.providerId = this.providerId, this.nonce && !this.pendingToken && (t.nonce = this.nonce), e.postBody = ie(t);
        }
        return e;
      }
    };
    Hc = { USER_NOT_FOUND: "user-not-found" };
    ce = class n extends j {
      constructor(e) {
        super("phone", "phone"), this.params = e;
      }
      static _fromVerification(e, t) {
        return new n({ verificationId: e, verificationCode: t });
      }
      static _fromTokenResponse(e, t) {
        return new n({ phoneNumber: e, temporaryProof: t });
      }
      _getIdTokenResponse(e) {
        return xc(e, this._makeVerificationRequest());
      }
      _linkToIdToken(e, t) {
        return Vc(e, g({ idToken: t }, this._makeVerificationRequest()));
      }
      _getReauthenticationResolver(e) {
        return Wc(e, this._makeVerificationRequest());
      }
      _makeVerificationRequest() {
        let { temporaryProof: e, phoneNumber: t, verificationId: i, verificationCode: r } = this.params;
        return e && t ? { temporaryProof: e, phoneNumber: t } : { sessionInfo: i, code: r };
      }
      toJSON() {
        let e = { providerId: this.providerId };
        return this.params.phoneNumber && (e.phoneNumber = this.params.phoneNumber), this.params.temporaryProof && (e.temporaryProof = this.params.temporaryProof), this.params.verificationCode && (e.verificationCode = this.params.verificationCode), this.params.verificationId && (e.verificationId = this.params.verificationId), e;
      }
      static fromJSON(e) {
        typeof e == "string" && (e = JSON.parse(e));
        let { verificationId: t, verificationCode: i, phoneNumber: r, temporaryProof: s } = e;
        return !i && !t && !r && !s ? null : new n({ verificationId: t, verificationCode: i, phoneNumber: r, temporaryProof: s });
      }
    };
    ue = class n {
      constructor(e) {
        var o, c, u, l, h, f;
        let t = pe(me(e)), i = (o = t.apiKey) != null ? o : null, r = (c = t.oobCode) != null ? c : null, s = Bc((u = t.mode) != null ? u : null);
        d(i && r && s, "argument-error"), this.apiKey = i, this.operation = s, this.code = r, this.continueUrl = (l = t.continueUrl) != null ? l : null, this.languageCode = (h = t.lang) != null ? h : null, this.tenantId = (f = t.tenantId) != null ? f : null;
      }
      static parseLink(e) {
        let t = $c(e);
        try {
          return new n(t);
        } catch (i) {
          return null;
        }
      }
    };
    q = class n {
      constructor() {
        this.providerId = n.PROVIDER_ID;
      }
      static credential(e, t) {
        return ye._fromEmailAndPassword(e, t);
      }
      static credentialWithLink(e, t) {
        let i = ue.parseLink(t);
        return d(i, "argument-error"), ye._fromEmailAndCode(e, i.code, i.tenantId);
      }
    };
    q.PROVIDER_ID = "password";
    q.EMAIL_PASSWORD_SIGN_IN_METHOD = "password";
    q.EMAIL_LINK_SIGN_IN_METHOD = "emailLink";
    N = class {
      constructor(e) {
        this.providerId = e, this.defaultLanguageCode = null, this.customParameters = {};
      }
      setDefaultLanguage(e) {
        this.defaultLanguageCode = e;
      }
      setCustomParameters(e) {
        return this.customParameters = e, this;
      }
      getCustomParameters() {
        return this.customParameters;
      }
    };
    te = class extends N {
      constructor() {
        super(...arguments), this.scopes = [];
      }
      addScope(e) {
        return this.scopes.includes(e) || this.scopes.push(e), this;
      }
      getScopes() {
        return [...this.scopes];
      }
    }, bt = class n extends te {
      static credentialFromJSON(e) {
        let t = typeof e == "string" ? JSON.parse(e) : e;
        return d("providerId" in t && "signInMethod" in t, "argument-error"), x._fromParams(t);
      }
      credential(e) {
        return this._credential(k(g({}, e), { nonce: e.rawNonce }));
      }
      _credential(e) {
        return d(e.idToken || e.accessToken, "argument-error"), x._fromParams(k(g({}, e), { providerId: this.providerId, signInMethod: this.providerId }));
      }
      static credentialFromResult(e) {
        return n.oauthCredentialFromTaggedObject(e);
      }
      static credentialFromError(e) {
        return n.oauthCredentialFromTaggedObject(e.customData || {});
      }
      static oauthCredentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e) return null;
        let { oauthIdToken: t, oauthAccessToken: i, oauthTokenSecret: r, pendingToken: s, nonce: o, providerId: c } = e;
        if (!i && !r && !t && !s || !c) return null;
        try {
          return new n(c)._credential({ idToken: t, accessToken: i, nonce: o, pendingToken: s });
        } catch (u) {
          return null;
        }
      }
    };
    we = class n extends te {
      constructor() {
        super("facebook.com");
      }
      static credential(e) {
        return x._fromParams({ providerId: n.PROVIDER_ID, signInMethod: n.FACEBOOK_SIGN_IN_METHOD, accessToken: e });
      }
      static credentialFromResult(e) {
        return n.credentialFromTaggedObject(e);
      }
      static credentialFromError(e) {
        return n.credentialFromTaggedObject(e.customData || {});
      }
      static credentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e || !("oauthAccessToken" in e) || !e.oauthAccessToken) return null;
        try {
          return n.credential(e.oauthAccessToken);
        } catch (t) {
          return null;
        }
      }
    };
    we.FACEBOOK_SIGN_IN_METHOD = "facebook.com";
    we.PROVIDER_ID = "facebook.com";
    Te = class n extends te {
      constructor() {
        super("google.com"), this.addScope("profile");
      }
      static credential(e, t) {
        return x._fromParams({ providerId: n.PROVIDER_ID, signInMethod: n.GOOGLE_SIGN_IN_METHOD, idToken: e, accessToken: t });
      }
      static credentialFromResult(e) {
        return n.credentialFromTaggedObject(e);
      }
      static credentialFromError(e) {
        return n.credentialFromTaggedObject(e.customData || {});
      }
      static credentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e) return null;
        let { oauthIdToken: t, oauthAccessToken: i } = e;
        if (!t && !i) return null;
        try {
          return n.credential(t, i);
        } catch (r) {
          return null;
        }
      }
    };
    Te.GOOGLE_SIGN_IN_METHOD = "google.com";
    Te.PROVIDER_ID = "google.com";
    ve = class n extends te {
      constructor() {
        super("github.com");
      }
      static credential(e) {
        return x._fromParams({ providerId: n.PROVIDER_ID, signInMethod: n.GITHUB_SIGN_IN_METHOD, accessToken: e });
      }
      static credentialFromResult(e) {
        return n.credentialFromTaggedObject(e);
      }
      static credentialFromError(e) {
        return n.credentialFromTaggedObject(e.customData || {});
      }
      static credentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e || !("oauthAccessToken" in e) || !e.oauthAccessToken) return null;
        try {
          return n.credential(e.oauthAccessToken);
        } catch (t) {
          return null;
        }
      }
    };
    ve.GITHUB_SIGN_IN_METHOD = "github.com";
    ve.PROVIDER_ID = "github.com";
    zc = "http://localhost", At = class n extends j {
      constructor(e, t) {
        super(e, e), this.pendingToken = t;
      }
      _getIdTokenResponse(e) {
        let t = this.buildRequest();
        return B(e, t);
      }
      _linkToIdToken(e, t) {
        let i = this.buildRequest();
        return i.idToken = t, B(e, i);
      }
      _getReauthenticationResolver(e) {
        let t = this.buildRequest();
        return t.autoCreate = false, B(e, t);
      }
      toJSON() {
        return { signInMethod: this.signInMethod, providerId: this.providerId, pendingToken: this.pendingToken };
      }
      static fromJSON(e) {
        let t = typeof e == "string" ? JSON.parse(e) : e, { providerId: i, signInMethod: r, pendingToken: s } = t;
        return !i || !r || !s || i !== r ? null : new n(i, s);
      }
      static _create(e, t) {
        return new n(e, t);
      }
      buildRequest() {
        return { requestUri: zc, returnSecureToken: true, pendingToken: this.pendingToken };
      }
    };
    jc = "saml.", St = class n extends N {
      constructor(e) {
        d(e.startsWith(jc), "argument-error"), super(e);
      }
      static credentialFromResult(e) {
        return n.samlCredentialFromTaggedObject(e);
      }
      static credentialFromError(e) {
        return n.samlCredentialFromTaggedObject(e.customData || {});
      }
      static credentialFromJSON(e) {
        let t = At.fromJSON(e);
        return d(t, "argument-error"), t;
      }
      static samlCredentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e) return null;
        let { pendingToken: t, providerId: i } = e;
        if (!t || !i) return null;
        try {
          return At._create(i, t);
        } catch (r) {
          return null;
        }
      }
    };
    be = class n extends te {
      constructor() {
        super("twitter.com");
      }
      static credential(e, t) {
        return x._fromParams({ providerId: n.PROVIDER_ID, signInMethod: n.TWITTER_SIGN_IN_METHOD, oauthToken: e, oauthTokenSecret: t });
      }
      static credentialFromResult(e) {
        return n.credentialFromTaggedObject(e);
      }
      static credentialFromError(e) {
        return n.credentialFromTaggedObject(e.customData || {});
      }
      static credentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e) return null;
        let { oauthAccessToken: t, oauthTokenSecret: i } = e;
        if (!t || !i) return null;
        try {
          return n.credential(t, i);
        } catch (r) {
          return null;
        }
      }
    };
    be.TWITTER_SIGN_IN_METHOD = "twitter.com";
    be.PROVIDER_ID = "twitter.com";
    D = class n {
      constructor(e) {
        this.user = e.user, this.providerId = e.providerId, this._tokenResponse = e._tokenResponse, this.operationType = e.operationType;
      }
      static _fromIdTokenResponse(e, t, i, r = false) {
        return a(this, null, function* () {
          let s = yield Q._fromIdTokenResponse(e, i, r), o = Ur(i);
          return new n({ user: s, providerId: o, _tokenResponse: i, operationType: t });
        });
      }
      static _forOperation(e, t, i) {
        return a(this, null, function* () {
          yield e._updateTokensIfNecessary(i, true);
          let r = Ur(i);
          return new n({ user: e, providerId: r, _tokenResponse: i, operationType: t });
        });
      }
    };
    $n = class n extends O {
      constructor(e, t, i, r) {
        var s;
        super(t.code, t.message), this.operationType = i, this.user = r, Object.setPrototypeOf(this, n.prototype), this.customData = { appName: e.name, tenantId: (s = e.tenantId) != null ? s : void 0, _serverResponse: t.customData._serverResponse, operationType: i };
      }
      static _fromErrorAndOperation(e, t, i, r) {
        return new n(e, t, i, r);
      }
    };
    le = class {
      constructor(e, t) {
        this.factorId = e, this.uid = t.mfaEnrollmentId, this.enrollmentTime = new Date(t.enrolledAt).toUTCString(), this.displayName = t.displayName;
      }
      static _fromServerResponse(e, t) {
        return "phoneInfo" in t ? zn._fromServerResponse(e, t) : "totpInfo" in t ? jn._fromServerResponse(e, t) : R(e, "internal-error");
      }
    }, zn = class n extends le {
      constructor(e) {
        super("phone", e), this.phoneNumber = e.phoneInfo;
      }
      static _fromServerResponse(e, t) {
        return new n(t);
      }
    }, jn = class n extends le {
      constructor(e) {
        super("totp", e);
      }
      static _fromServerResponse(e, t) {
        return new n(t);
      }
    };
    ee = class {
      constructor(e, t, i = {}) {
        this.isNewUser = e, this.providerId = t, this.profile = i;
      }
    }, Pt = class extends ee {
      constructor(e, t, i, r) {
        super(e, t, i), this.username = r;
      }
    }, qn = class extends ee {
      constructor(e, t) {
        super(e, "facebook.com", t);
      }
    }, Gn = class extends Pt {
      constructor(e, t) {
        super(e, "github.com", t, typeof (t == null ? void 0 : t.login) == "string" ? t == null ? void 0 : t.login : null);
      }
    }, Kn = class extends ee {
      constructor(e, t) {
        super(e, "google.com", t);
      }
    }, Jn = class extends Pt {
      constructor(e, t, i) {
        super(e, "twitter.com", t, i);
      }
    };
    Rt = class n {
      constructor(e, t, i) {
        this.type = e, this.credential = t, this.user = i;
      }
      static _fromIdtoken(e, t) {
        return new n("enroll", e, t);
      }
      static _fromMfaPendingCredential(e) {
        return new n("signin", e);
      }
      toJSON() {
        return { multiFactorSession: { [this.type === "enroll" ? "idToken" : "pendingCredential"]: this.credential } };
      }
      static fromJSON(e) {
        var t, i;
        if (e != null && e.multiFactorSession) {
          if ((t = e.multiFactorSession) != null && t.pendingCredential) return n._fromMfaPendingCredential(e.multiFactorSession.pendingCredential);
          if ((i = e.multiFactorSession) != null && i.idToken) return n._fromIdtoken(e.multiFactorSession.idToken);
        }
        return null;
      }
    };
    Yn = class n {
      constructor(e, t, i) {
        this.session = e, this.hints = t, this.signInResolver = i;
      }
      static _fromError(e, t) {
        let i = T(e), r = t.customData._serverResponse, s = (r.mfaInfo || []).map((c) => le._fromServerResponse(i, c));
        d(r.mfaPendingCredential, i, "internal-error");
        let o = Rt._fromMfaPendingCredential(r.mfaPendingCredential);
        return new n(o, s, (c) => a(null, null, function* () {
          let u = yield c._process(i, o);
          delete r.mfaInfo, delete r.mfaPendingCredential;
          let l = k(g({}, r), { idToken: u.idToken, refreshToken: u.refreshToken });
          switch (t.operationType) {
            case "signIn":
              let h = yield D._fromIdTokenResponse(i, t.operationType, l);
              return yield i._updateCurrentUser(h.user), h;
            case "reauthenticate":
              return d(t.user, i, "internal-error"), D._forOperation(t.user, t.operationType, l);
            default:
              R(i, "internal-error");
          }
        }));
      }
      resolveSignIn(e) {
        return a(this, null, function* () {
          let t = e;
          return this.signInResolver(t);
        });
      }
    };
    Xn = class n {
      constructor(e) {
        this.user = e, this.enrolledFactors = [], e._onReload((t) => {
          t.mfaInfo && (this.enrolledFactors = t.mfaInfo.map((i) => le._fromServerResponse(e.auth, i)));
        });
      }
      static _fromUser(e) {
        return new n(e);
      }
      getSession() {
        return a(this, null, function* () {
          return Rt._fromIdtoken(yield this.user.getIdToken(), this.user);
        });
      }
      enroll(e, t) {
        return a(this, null, function* () {
          let i = e, r = yield this.getSession(), s = yield z(this.user, i._process(this.user.auth, r, t));
          return yield this.user._updateTokensIfNecessary(s), this.user.reload();
        });
      }
      unenroll(e) {
        return a(this, null, function* () {
          let t = typeof e == "string" ? e : e.uid, i = yield this.user.getIdToken();
          try {
            let r = yield z(this.user, Zc(this.user.auth, { idToken: i, mfaEnrollmentId: t }));
            this.enrolledFactors = this.enrolledFactors.filter(({ uid: s }) => s !== t), yield this.user._updateTokensIfNecessary(r), yield this.user.reload();
          } catch (r) {
            throw r;
          }
        });
      }
    }, Rn = /* @__PURE__ */ new WeakMap();
    Ct = "__sak";
    kt = class {
      constructor(e, t) {
        this.storageRetriever = e, this.type = t;
      }
      _isAvailable() {
        try {
          return this.storage ? (this.storage.setItem(Ct, "1"), this.storage.removeItem(Ct), Promise.resolve(true)) : Promise.resolve(false);
        } catch (e) {
          return Promise.resolve(false);
        }
      }
      _set(e, t) {
        return this.storage.setItem(e, JSON.stringify(t)), Promise.resolve();
      }
      _get(e) {
        let t = this.storage.getItem(e);
        return Promise.resolve(t ? JSON.parse(t) : null);
      }
      _remove(e) {
        return this.storage.removeItem(e), Promise.resolve();
      }
      get storage() {
        return this.storageRetriever();
      }
    };
    eu = 1e3, tu = 10, Ot = class n extends kt {
      constructor() {
        super(() => window.localStorage, "LOCAL"), this.boundEventHandler = (e, t) => this.onStorageEvent(e, t), this.listeners = {}, this.localCache = {}, this.pollTimer = null, this.fallbackToPolling = gs(), this._shouldAllowMigration = true;
      }
      forAllChangedKeys(e) {
        for (let t of Object.keys(this.listeners)) {
          let i = this.storage.getItem(t), r = this.localCache[t];
          i !== r && e(t, r, i);
        }
      }
      onStorageEvent(e, t = false) {
        if (!e.key) {
          this.forAllChangedKeys((o, c, u) => {
            this.notifyListeners(o, u);
          });
          return;
        }
        let i = e.key;
        t ? this.detachListener() : this.stopPolling();
        let r = () => {
          let o = this.storage.getItem(i);
          !t && this.localCache[i] === o || this.notifyListeners(i, o);
        }, s = this.storage.getItem(i);
        fc() && s !== e.newValue && e.newValue !== e.oldValue ? setTimeout(r, tu) : r();
      }
      notifyListeners(e, t) {
        this.localCache[e] = t;
        let i = this.listeners[e];
        if (i) for (let r of Array.from(i)) r(t && JSON.parse(t));
      }
      startPolling() {
        this.stopPolling(), this.pollTimer = setInterval(() => {
          this.forAllChangedKeys((e, t, i) => {
            this.onStorageEvent(new StorageEvent("storage", { key: e, oldValue: t, newValue: i }), true);
          });
        }, eu);
      }
      stopPolling() {
        this.pollTimer && (clearInterval(this.pollTimer), this.pollTimer = null);
      }
      attachListener() {
        window.addEventListener("storage", this.boundEventHandler);
      }
      detachListener() {
        window.removeEventListener("storage", this.boundEventHandler);
      }
      _addListener(e, t) {
        Object.keys(this.listeners).length === 0 && (this.fallbackToPolling ? this.startPolling() : this.attachListener()), this.listeners[e] || (this.listeners[e] = /* @__PURE__ */ new Set(), this.localCache[e] = this.storage.getItem(e)), this.listeners[e].add(t);
      }
      _removeListener(e, t) {
        this.listeners[e] && (this.listeners[e].delete(t), this.listeners[e].size === 0 && delete this.listeners[e]), Object.keys(this.listeners).length === 0 && (this.detachListener(), this.stopPolling());
      }
      _set(e, t) {
        return a(this, null, function* () {
          yield ne(n.prototype, this, "_set").call(this, e, t), this.localCache[e] = JSON.stringify(t);
        });
      }
      _get(e) {
        return a(this, null, function* () {
          let t = yield ne(n.prototype, this, "_get").call(this, e);
          return this.localCache[e] = JSON.stringify(t), t;
        });
      }
      _remove(e) {
        return a(this, null, function* () {
          yield ne(n.prototype, this, "_remove").call(this, e), delete this.localCache[e];
        });
      }
    };
    Ot.type = "LOCAL";
    vi = Ot;
    nu = 1e3;
    Nt = class {
      constructor() {
        this.type = "COOKIE", this.listenerUnsubscribes = /* @__PURE__ */ new Map();
      }
      _getFinalTarget(e) {
        if (typeof window === void 0) return e;
        let t = new URL("".concat(window.location.origin, "/__cookies__"));
        return t.searchParams.set("finalTarget", e), t;
      }
      _isAvailable() {
        return a(this, null, function* () {
          var e;
          return typeof isSecureContext == "boolean" && !isSecureContext || typeof navigator == "undefined" || typeof document == "undefined" ? false : (e = navigator.cookieEnabled) != null ? e : true;
        });
      }
      _set(e, t) {
        return a(this, null, function* () {
        });
      }
      _get(e) {
        return a(this, null, function* () {
          if (!this._isAvailable()) return null;
          let t = kn(e);
          if (window.cookieStore) {
            let i = yield window.cookieStore.get(t);
            return i == null ? void 0 : i.value;
          }
          return Cn(t);
        });
      }
      _remove(e) {
        return a(this, null, function* () {
          if (!this._isAvailable() || !(yield this._get(e))) return;
          let i = kn(e);
          document.cookie = "".concat(i, "=;Max-Age=34560000;Partitioned;Secure;SameSite=Strict;Path=/;Priority=High"), yield fetch("/__cookies__", { method: "DELETE" }).catch(() => {
          });
        });
      }
      _addListener(e, t) {
        if (!this._isAvailable()) return;
        let i = kn(e);
        if (window.cookieStore) {
          let c = ((l) => {
            let h = l.changed.find((p) => p.name === i);
            h && t(h.value), l.deleted.find((p) => p.name === i) && t(null);
          }), u = () => window.cookieStore.removeEventListener("change", c);
          return this.listenerUnsubscribes.set(t, u), window.cookieStore.addEventListener("change", c);
        }
        let r = Cn(i), s = setInterval(() => {
          let c = Cn(i);
          c !== r && (t(c), r = c);
        }, nu), o = () => clearInterval(s);
        this.listenerUnsubscribes.set(t, o);
      }
      _removeListener(e, t) {
        let i = this.listenerUnsubscribes.get(t);
        i && (i(), this.listenerUnsubscribes.delete(t));
      }
    };
    Nt.type = "COOKIE";
    so = Nt;
    Dt = class extends kt {
      constructor() {
        super(() => window.sessionStorage, "SESSION");
      }
      _addListener(e, t) {
      }
      _removeListener(e, t) {
      }
    };
    Dt.type = "SESSION";
    Gt = Dt;
    Lt = class n {
      constructor(e) {
        this.eventTarget = e, this.handlersMap = {}, this.boundEventHandler = this.handleEvent.bind(this);
      }
      static _getInstance(e) {
        let t = this.receivers.find((r) => r.isListeningto(e));
        if (t) return t;
        let i = new n(e);
        return this.receivers.push(i), i;
      }
      isListeningto(e) {
        return this.eventTarget === e;
      }
      handleEvent(e) {
        return a(this, null, function* () {
          let t = e, { eventId: i, eventType: r, data: s } = t.data, o = this.handlersMap[r];
          if (!(o != null && o.size)) return;
          t.ports[0].postMessage({ status: "ack", eventId: i, eventType: r });
          let c = Array.from(o).map((l) => a(this, null, function* () {
            return l(t.origin, s);
          })), u = yield iu(c);
          t.ports[0].postMessage({ status: "done", eventId: i, eventType: r, response: u });
        });
      }
      _subscribe(e, t) {
        Object.keys(this.handlersMap).length === 0 && this.eventTarget.addEventListener("message", this.boundEventHandler), this.handlersMap[e] || (this.handlersMap[e] = /* @__PURE__ */ new Set()), this.handlersMap[e].add(t);
      }
      _unsubscribe(e, t) {
        this.handlersMap[e] && t && this.handlersMap[e].delete(t), (!t || this.handlersMap[e].size === 0) && delete this.handlersMap[e], Object.keys(this.handlersMap).length === 0 && this.eventTarget.removeEventListener("message", this.boundEventHandler);
      }
    };
    Lt.receivers = [];
    Qn = class {
      constructor(e) {
        this.target = e, this.handlers = /* @__PURE__ */ new Set();
      }
      removeMessageHandler(e) {
        e.messageChannel && (e.messageChannel.port1.removeEventListener("message", e.onMessage), e.messageChannel.port1.close()), this.handlers.delete(e);
      }
      _send(e, t, i = 50) {
        return a(this, null, function* () {
          let r = typeof MessageChannel != "undefined" ? new MessageChannel() : null;
          if (!r) throw new Error("connection_unavailable");
          let s, o;
          return new Promise((c, u) => {
            let l = Kt("", 20);
            r.port1.start();
            let h = setTimeout(() => {
              u(new Error("unsupported_event"));
            }, i);
            o = { messageChannel: r, onMessage(f) {
              let p = f;
              if (p.data.eventId === l) switch (p.data.status) {
                case "ack":
                  clearTimeout(h), s = setTimeout(() => {
                    u(new Error("timeout"));
                  }, 3e3);
                  break;
                case "done":
                  clearTimeout(s), c(p.data.response);
                  break;
                default:
                  clearTimeout(h), clearTimeout(s), u(new Error("invalid_response"));
                  break;
              }
            } }, this.handlers.add(o), r.port1.addEventListener("message", o.onMessage), this.target.postMessage({ eventType: e, eventId: l, data: t }, [r.port2]);
          }).finally(() => {
            o && this.removeMessageHandler(o);
          });
        });
      }
    };
    oo = "firebaseLocalStorageDb", cu = 1, Mt = "firebaseLocalStorage", ao = "fbase_key", uu = 800, lu = 3, xr = 800, Jt = 2500, He = "DB_TIMEOUT", de = class {
      constructor(e) {
        this.request = e;
      }
      toPromise(e = Jt) {
        return new Promise((t, i) => {
          let r = false, s = setTimeout(() => {
            var o;
            if (!r) {
              r = true;
              try {
                (o = this.request.transaction) == null || o.abort();
              } catch (c) {
              }
              i(new Error(He));
            }
          }, e);
          this.request.addEventListener("success", () => {
            r || (r = true, clearTimeout(s), t(this.request.result));
          }), this.request.addEventListener("error", () => {
            r || (r = true, clearTimeout(s), i(this.request.error));
          });
        });
      }
    };
    Ut = class {
      registerLifecycleListeners() {
        typeof window != "undefined" && typeof window.addEventListener == "function" && (window.addEventListener("pagehide", this.onPageHide), window.addEventListener("pageshow", this.onPageShow));
      }
      unregisterLifecycleListeners() {
        typeof window != "undefined" && typeof window.removeEventListener == "function" && (window.removeEventListener("pagehide", this.onPageHide), window.removeEventListener("pageshow", this.onPageShow));
      }
      constructor() {
        this.type = "LOCAL", this.dbPromise = null, this._shouldAllowMigration = true, this.listeners = {}, this.localCache = {}, this.pollTimer = null, this.isClosing = false, this.pendingWrites = 0, this._lastProbeTimedOut = false, this.receiver = null, this.sender = null, this.serviceWorkerReceiverAvailable = false, this.activeServiceWorker = null, this.onPageHide = () => {
          this.isClosing = true, this.stopPolling(), this.dbPromise && (this.dbPromise.then((e) => e.close()).catch(() => {
          }), this.dbPromise = null);
        }, this.onPageShow = () => {
          this.isClosing && (this.isClosing = false, Object.keys(this.listeners).length > 0 && this.startPolling());
        }, this._workerInitializationPromise = this.initializeServiceWorkerMessaging().then(() => {
        }, () => {
        });
      }
      _openDb() {
        return a(this, null, function* () {
          if (this.dbPromise) return this.dbPromise;
          let e = co();
          return this.dbPromise = e, e.catch(() => {
            this.dbPromise === e && (this.dbPromise = null);
          }), e;
        });
      }
      _withRetries(e) {
        return a(this, null, function* () {
          let t = 0;
          for (; ; ) {
            let i, r = null;
            try {
              let s = this._openDb();
              return r = this.dbPromise, i = yield s, yield e(i);
            } catch (s) {
              if (i) i.close(), r && this.dbPromise === r && (this.dbPromise = null);
              else if (this.dbPromise && this.dbPromise === r) {
                let c = this.dbPromise;
                this.dbPromise = null;
                try {
                  (yield c).close();
                } catch (u) {
                }
              }
              if (s instanceof Error && s.message === He || t++ > lu) throw s;
            }
          }
        });
      }
      initializeServiceWorkerMessaging() {
        return a(this, null, function* () {
          return bi() ? this.initializeReceiver() : this.initializeSender();
        });
      }
      initializeReceiver() {
        return a(this, null, function* () {
          this.receiver = Lt._getInstance(au()), this.receiver._subscribe("keyChanged", (e, t) => a(this, null, function* () {
            return { keyProcessed: (yield this._poll()).includes(t.key) };
          })), this.receiver._subscribe("ping", (e, t) => a(this, null, function* () {
            return ["keyChanged"];
          }));
        });
      }
      initializeSender() {
        return a(this, null, function* () {
          var t, i;
          if (this.activeServiceWorker = yield su(), !this.activeServiceWorker) return;
          this.sender = new Qn(this.activeServiceWorker);
          let e = yield this.sender._send("ping", {}, 800);
          e && (t = e[0]) != null && t.fulfilled && (i = e[0]) != null && i.value.includes("keyChanged") && (this.serviceWorkerReceiverAvailable = true);
        });
      }
      notifyServiceWorker(e) {
        return a(this, null, function* () {
          if (!(!this.sender || !this.activeServiceWorker || ou() !== this.activeServiceWorker)) try {
            yield this.sender._send("keyChanged", { key: e }, this.serviceWorkerReceiverAvailable ? 800 : 50);
          } catch (t) {
          }
        });
      }
      _isAvailable() {
        return a(this, null, function* () {
          this._lastProbeTimedOut = false;
          try {
            return indexedDB ? (yield this._withRetries((e) => a(this, null, function* () {
              yield Vr(e, Ct, "1", xr), yield Hr(e, Ct, xr);
            })), true) : false;
          } catch (e) {
            this._lastProbeTimedOut = e instanceof Error && e.message === He;
          }
          return false;
        });
      }
      _withPendingWrite(e) {
        return a(this, null, function* () {
          this.pendingWrites++;
          try {
            yield e();
          } finally {
            this.pendingWrites--;
          }
        });
      }
      _set(e, t) {
        return a(this, null, function* () {
          return this._withPendingWrite(() => a(this, null, function* () {
            return yield this._withRetries((i) => Vr(i, e, t)), this.localCache[e] = t, this.notifyServiceWorker(e);
          }));
        });
      }
      _get(e) {
        return a(this, null, function* () {
          try {
            let t = yield this._withRetries((i) => hu(i, e));
            return this.localCache[e] = t, t;
          } catch (t) {
            if (t instanceof Error && t.message === He && this.localCache[e] != null) return this.localCache[e];
            throw t;
          }
        });
      }
      _remove(e) {
        return a(this, null, function* () {
          return this._withPendingWrite(() => a(this, null, function* () {
            return yield this._withRetries((t) => Hr(t, e)), delete this.localCache[e], this.notifyServiceWorker(e);
          }));
        });
      }
      _poll() {
        return a(this, null, function* () {
          if (this.isClosing) return [];
          try {
            let e = yield this._withRetries((r) => {
              let s = Yt(r, false).getAll();
              return new de(s).toPromise();
            });
            if (this.isClosing) return [];
            if (!e) return [];
            if (this.pendingWrites !== 0) return [];
            let t = [], i = /* @__PURE__ */ new Set();
            if (e.length !== 0) for (let { fbase_key: r, value: s } of e) i.add(r), JSON.stringify(this.localCache[r]) !== JSON.stringify(s) && (this.notifyListeners(r, s), t.push(r));
            for (let r of Object.keys(this.localCache)) this.localCache[r] && !i.has(r) && (this.notifyListeners(r, null), t.push(r));
            return t;
          } catch (e) {
            return this.isClosing || ht("Firebase Auth cross-tab polling failed with error: ".concat(e)), [];
          }
        });
      }
      notifyListeners(e, t) {
        this.localCache[e] = t;
        let i = this.listeners[e];
        if (i) for (let r of Array.from(i)) r(t);
      }
      startPolling() {
        this.stopPolling(), this.pollTimer = setInterval(() => a(this, null, function* () {
          return this._poll();
        }), uu);
      }
      stopPolling() {
        this.pollTimer && (clearInterval(this.pollTimer), this.pollTimer = null);
      }
      _addListener(e, t) {
        Object.keys(this.listeners).length === 0 && (this.startPolling(), this.registerLifecycleListeners()), this.listeners[e] || (this.listeners[e] = /* @__PURE__ */ new Set(), e in this.localCache || this._get(e).catch(() => {
        })), this.listeners[e].add(t);
      }
      _removeListener(e, t) {
        this.listeners[e] && (this.listeners[e].delete(t), this.listeners[e].size === 0 && delete this.listeners[e]), Object.keys(this.listeners).length === 0 && (this.stopPolling(), this.unregisterLifecycleListeners());
      }
    };
    Ut.type = "LOCAL";
    Ai = Ut;
    On = Is("rcb"), mu = new ae(3e4, 6e4), Zn = class {
      constructor() {
        var e;
        this.hostLanguage = "", this.counter = 0, this.librarySeparatelyLoaded = !!((e = v().grecaptcha) != null && e.render);
      }
      load(e, t = "") {
        return d(gu(t), e, "argument-error"), this.shouldResolveImmediately(t) && Rr(v().grecaptcha) ? Promise.resolve(v().grecaptcha) : new Promise((i, r) => {
          let s = v().setTimeout(() => {
            r(S(e, "network-request-failed"));
          }, mu.get());
          v()[On] = () => {
            v().clearTimeout(s), delete v()[On];
            let c = v().grecaptcha;
            if (!c || !Rr(c)) {
              r(S(e, "internal-error"));
              return;
            }
            let u = c.render;
            c.render = (l, h) => {
              let f = u(l, h);
              return this.counter++, f;
            }, this.hostLanguage = t, i(c);
          };
          let o = "".concat(_c(), "?").concat(ie({ onload: On, render: "explicit", hl: t }));
          fi(o).catch(() => {
            clearTimeout(s), r(S(e, "internal-error"));
          });
        });
      }
      clearedOneInstance() {
        this.counter--;
      }
      shouldResolveImmediately(e) {
        var t;
        return !!((t = v().grecaptcha) != null && t.render) && (e === this.hostLanguage || this.counter > 0 || this.librarySeparatelyLoaded);
      }
    };
    ei = class {
      load(e) {
        return a(this, null, function* () {
          return new Vn(e);
        });
      }
      clearedOneInstance() {
      }
    };
    We = "recaptcha", _u = { theme: "light", type: "image" }, Ft = class {
      constructor(e, t, i = g({}, _u)) {
        this.parameters = i, this.type = We, this.destroyed = false, this.widgetId = null, this.tokenChangeListeners = /* @__PURE__ */ new Set(), this.renderPromise = null, this.recaptcha = null, this.auth = T(e), this.isInvisible = this.parameters.size === "invisible", d(typeof document != "undefined", this.auth, "operation-not-supported-in-this-environment");
        let r = typeof t == "string" ? document.getElementById(t) : t;
        d(r, this.auth, "argument-error"), this.container = r, this.parameters.callback = this.makeTokenCallback(this.parameters.callback), this._recaptchaLoader = this.auth.settings.appVerificationDisabledForTesting ? new ei() : new Zn(), this.validateStartingState();
      }
      verify() {
        return a(this, null, function* () {
          this.assertNotDestroyed();
          let e = yield this.render(), t = this.getAssertedRecaptcha(), i = t.getResponse(e);
          return i || new Promise((r) => {
            let s = (o) => {
              o && (this.tokenChangeListeners.delete(s), r(o));
            };
            this.tokenChangeListeners.add(s), this.isInvisible && t.execute(e);
          });
        });
      }
      render() {
        try {
          this.assertNotDestroyed();
        } catch (e) {
          return Promise.reject(e);
        }
        return this.renderPromise ? this.renderPromise : (this.renderPromise = this.makeRenderPromise().catch((e) => {
          throw this.renderPromise = null, e;
        }), this.renderPromise);
      }
      _reset() {
        this.assertNotDestroyed(), this.widgetId !== null && this.getAssertedRecaptcha().reset(this.widgetId);
      }
      clear() {
        this.assertNotDestroyed(), this.destroyed = true, this._recaptchaLoader.clearedOneInstance(), this.isInvisible || this.container.childNodes.forEach((e) => {
          this.container.removeChild(e);
        });
      }
      validateStartingState() {
        d(!this.parameters.sitekey, this.auth, "argument-error"), d(this.isInvisible || !this.container.hasChildNodes(), this.auth, "argument-error"), d(typeof document != "undefined", this.auth, "operation-not-supported-in-this-environment");
      }
      makeTokenCallback(e) {
        return (t) => {
          if (this.tokenChangeListeners.forEach((i) => i(t)), typeof e == "function") e(t);
          else if (typeof e == "string") {
            let i = v()[e];
            typeof i == "function" && i(t);
          }
        };
      }
      assertNotDestroyed() {
        d(!this.destroyed, this.auth, "internal-error");
      }
      makeRenderPromise() {
        return a(this, null, function* () {
          if (yield this.init(), !this.widgetId) {
            let e = this.container;
            if (!this.isInvisible) {
              let t = document.createElement("div");
              e.appendChild(t), e = t;
            }
            this.widgetId = this.getAssertedRecaptcha().render(e, this.parameters);
          }
          return this.widgetId;
        });
      }
      init() {
        return a(this, null, function* () {
          d(ci() && !bi(), this.auth, "internal-error"), yield Iu(), this.recaptcha = yield this._recaptchaLoader.load(this.auth, this.auth.languageCode || void 0);
          let e = yield oc(this.auth);
          d(e, this.auth, "internal-error"), this.parameters.sitekey = e;
        });
      }
      getAssertedRecaptcha() {
        return d(this.recaptcha, this.auth, "internal-error"), this.recaptcha;
      }
    };
    qe = class {
      constructor(e, t) {
        this.verificationId = e, this.onConfirmation = t;
      }
      confirm(e) {
        let t = ce._fromVerification(this.verificationId, e);
        return this.onConfirmation(t);
      }
    };
    Ae = class n {
      constructor(e) {
        this.providerId = n.PROVIDER_ID, this.auth = T(e);
      }
      verifyPhoneNumber(e, t) {
        return Xt(this.auth, e, m(t));
      }
      static credential(e, t) {
        return ce._fromVerification(e, t);
      }
      static credentialFromResult(e) {
        let t = e;
        return n.credentialFromTaggedObject(t);
      }
      static credentialFromError(e) {
        return n.credentialFromTaggedObject(e.customData || {});
      }
      static credentialFromTaggedObject({ _tokenResponse: e }) {
        if (!e) return null;
        let { phoneNumber: t, temporaryProof: i } = e;
        return t && i ? ce._fromTokenResponse(t, i) : null;
      }
    };
    Ae.PROVIDER_ID = "phone";
    Ae.PHONE_SIGN_IN_METHOD = "phone";
    Ge = class extends j {
      constructor(e) {
        super("custom", "custom"), this.params = e;
      }
      _getIdTokenResponse(e) {
        return B(e, this._buildIdpRequest());
      }
      _linkToIdToken(e, t) {
        return B(e, this._buildIdpRequest(t));
      }
      _getReauthenticationResolver(e) {
        return B(e, this._buildIdpRequest());
      }
      _buildIdpRequest(e) {
        let t = { requestUri: this.params.requestUri, sessionId: this.params.sessionId, postBody: this.params.postBody, tenantId: this.params.tenantId, pendingToken: this.params.pendingToken, returnSecureToken: true, returnIdpCredential: true };
        return e && (t.idToken = e), t;
      }
    };
    xt = class {
      constructor(e, t, i, r, s = false) {
        this.auth = e, this.resolver = i, this.user = r, this.bypassAuthState = s, this.pendingPromise = null, this.eventManager = null, this.filter = Array.isArray(t) ? t : [t];
      }
      execute() {
        return new Promise((e, t) => a(this, null, function* () {
          this.pendingPromise = { resolve: e, reject: t };
          try {
            if (this.eventManager = yield this.resolver._initialize(this.auth), !this.pendingPromise || (yield this.onExecution(), !this.pendingPromise)) return;
            this.eventManager.registerConsumer(this);
          } catch (i) {
            this.pendingPromise && this.reject(i);
          }
        }));
      }
      onAuthEvent(e) {
        return a(this, null, function* () {
          if (!this.pendingPromise) return;
          let { urlResponse: t, sessionId: i, postBody: r, tenantId: s, error: o, type: c } = e;
          if (o) {
            this.reject(o);
            return;
          }
          let u = { auth: this.auth, requestUri: t, sessionId: i, tenantId: s || void 0, postBody: r || void 0, user: this.user, bypassAuthState: this.bypassAuthState };
          try {
            this.resolve(yield this.getIdpTask(c)(u));
          } catch (l) {
            this.reject(l);
          }
        });
      }
      onError(e) {
        this.reject(e);
      }
      getIdpTask(e) {
        switch (e) {
          case "signInViaPopup":
          case "signInViaRedirect":
            return Eu;
          case "linkViaPopup":
          case "linkViaRedirect":
            return wu;
          case "reauthViaPopup":
          case "reauthViaRedirect":
            return yu;
          default:
            R(this.auth, "internal-error");
        }
      }
      resolve(e) {
        $(this.pendingPromise, "Pending promise was never set"), this.pendingPromise.resolve(e), this.unregisterAndCleanUp();
      }
      reject(e) {
        $(this.pendingPromise, "Pending promise was never set"), this.pendingPromise.reject(e), this.unregisterAndCleanUp();
      }
      unregisterAndCleanUp() {
        this.eventManager && this.eventManager.unregisterConsumer(this), this.pendingPromise = null, this.cleanUp();
      }
    };
    Tu = new ae(2e3, 1e4);
    Se = class n extends xt {
      constructor(e, t, i, r, s) {
        super(e, t, r, s), this.provider = i, this.authWindow = null, this.pollId = null, n.currentPopupAction && n.currentPopupAction.cancel(), n.currentPopupAction = this;
      }
      executeNotNull() {
        return a(this, null, function* () {
          let e = yield this.execute();
          return d(e, this.auth, "internal-error"), e;
        });
      }
      onExecution() {
        return a(this, null, function* () {
          $(this.filter.length === 1, "Popup operations only handle one event");
          let e = Kt();
          this.authWindow = yield this.resolver._openPopup(this.auth, this.provider, this.filter[0], e), this.authWindow.associatedEvent = e, this.resolver._originValidation(this.auth).catch((t) => {
            this.reject(t);
          }), this.resolver._isIframeWebStorageSupported(this.auth, (t) => {
            t || this.reject(S(this.auth, "web-storage-unsupported"));
          }), this.pollUserCancellation();
        });
      }
      get eventId() {
        var e;
        return ((e = this.authWindow) == null ? void 0 : e.associatedEvent) || null;
      }
      cancel() {
        this.reject(S(this.auth, "cancelled-popup-request"));
      }
      cleanUp() {
        this.authWindow && this.authWindow.close(), this.pollId && window.clearTimeout(this.pollId), this.authWindow = null, this.pollId = null, n.currentPopupAction = null;
      }
      pollUserCancellation() {
        let e = () => {
          var t, i;
          if ((i = (t = this.authWindow) == null ? void 0 : t.window) != null && i.closed) {
            this.pollId = window.setTimeout(() => {
              this.pollId = null, this.reject(S(this.auth, "popup-closed-by-user"));
            }, 8e3);
            return;
          }
          this.pollId = window.setTimeout(e, Tu.get());
        };
        e();
      }
    };
    Se.currentPopupAction = null;
    vu = "pendingRedirect", mt = /* @__PURE__ */ new Map(), ti = class n extends xt {
      constructor(e, t, i = false) {
        super(e, ["signInViaRedirect", "linkViaRedirect", "reauthViaRedirect", "unknown"], t, void 0, i), this.eventId = null;
      }
      execute() {
        return a(this, null, function* () {
          let e = mt.get(this.auth._key());
          if (!e) {
            try {
              let i = (yield bu(this.resolver, this.auth)) ? yield ne(n.prototype, this, "execute").call(this) : null;
              e = () => Promise.resolve(i);
            } catch (t) {
              e = () => Promise.reject(t);
            }
            mt.set(this.auth._key(), e);
          }
          return this.bypassAuthState || mt.set(this.auth._key(), () => Promise.resolve(null)), e();
        });
      }
      onAuthEvent(e) {
        return a(this, null, function* () {
          if (e.type === "signInViaRedirect") return ne(n.prototype, this, "onAuthEvent").call(this, e);
          if (e.type === "unknown") {
            this.resolve(null);
            return;
          }
          if (e.eventId) {
            let t = yield this.auth._redirectUserForId(e.eventId);
            if (t) return this.user = t, ne(n.prototype, this, "onAuthEvent").call(this, e);
            this.resolve(null);
          }
        });
      }
      onExecution() {
        return a(this, null, function* () {
        });
      }
      cleanUp() {
      }
    };
    Cu = 600 * 1e3, ni = class {
      constructor(e) {
        this.auth = e, this.cachedEventUids = /* @__PURE__ */ new Set(), this.consumers = /* @__PURE__ */ new Set(), this.queuedRedirectEvent = null, this.hasHandledPotentialRedirect = false, this.lastProcessedEventTime = Date.now();
      }
      registerConsumer(e) {
        this.consumers.add(e), this.queuedRedirectEvent && this.isEventForConsumer(this.queuedRedirectEvent, e) && (this.sendToConsumer(this.queuedRedirectEvent, e), this.saveEventToCache(this.queuedRedirectEvent), this.queuedRedirectEvent = null);
      }
      unregisterConsumer(e) {
        this.consumers.delete(e);
      }
      onEvent(e) {
        if (this.hasEventBeenHandled(e)) return false;
        let t = false;
        return this.consumers.forEach((i) => {
          this.isEventForConsumer(e, i) && (t = true, this.sendToConsumer(e, i), this.saveEventToCache(e));
        }), this.hasHandledPotentialRedirect || !ku(e) || (this.hasHandledPotentialRedirect = true, t || (this.queuedRedirectEvent = e, t = true)), t;
      }
      sendToConsumer(e, t) {
        var i;
        if (e.error && !Ao(e)) {
          let r = ((i = e.error.code) == null ? void 0 : i.split("auth/")[1]) || "internal-error";
          t.onError(S(this.auth, r));
        } else t.onAuthEvent(e);
      }
      isEventForConsumer(e, t) {
        let i = t.eventId === null || !!e.eventId && e.eventId === t.eventId;
        return t.filter.includes(e.type) && i;
      }
      hasEventBeenHandled(e) {
        return Date.now() - this.lastProcessedEventTime >= Cu && this.cachedEventUids.clear(), this.cachedEventUids.has(Br(e));
      }
      saveEventToCache(e) {
        this.cachedEventUids.add(Br(e)), this.lastProcessedEventTime = Date.now();
      }
    };
    Nu = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/, Du = /^https?/;
    Uu = new ae(3e4, 6e4);
    gt = null;
    Vu = new ae(5e3, 15e3), Hu = "__/auth/iframe", Wu = "emulator/auth/iframe", Bu = { style: { position: "absolute", top: "-100px", width: "1px", height: "1px" }, "aria-hidden": "true", tabindex: "-1" }, $u = /* @__PURE__ */ new Map([["identitytoolkit.googleapis.com", "p"], ["staging-identitytoolkit.sandbox.googleapis.com", "s"], ["test-identitytoolkit.sandbox.googleapis.com", "t"]]);
    qu = { location: "yes", resizable: "yes", statusbar: "yes", toolbar: "no" }, Gu = 500, Ku = 600, Ju = "_blank", Yu = "http://localhost", Vt = class {
      constructor(e) {
        this.window = e, this.associatedEvent = null;
      }
      close() {
        if (this.window) try {
          this.window.close();
        } catch (e) {
        }
      }
    };
    Zu = "__/auth/handler", el = "emulator/auth/handler", tl = encodeURIComponent("fac");
    Dn = "webStorageSupport", ii = class {
      constructor() {
        this.eventManagers = {}, this.iframes = {}, this.originValidationPromises = {}, this._redirectPersistence = Gt, this._completeRedirectFn = vo, this._overrideRedirectResult = Au;
      }
      _openPopup(e, t, i, r) {
        return a(this, null, function* () {
          var o;
          $((o = this.eventManagers[e._key()]) == null ? void 0 : o.manager, "_initialize() not called before _openPopup()");
          let s = yield zr(e, t, i, Be(), r);
          return Xu(e, s, Kt());
        });
      }
      _openRedirect(e, t, i, r) {
        return a(this, null, function* () {
          yield this._originValidation(e);
          let s = yield zr(e, t, i, Be(), r);
          return ru(s), new Promise(() => {
          });
        });
      }
      _initialize(e) {
        let t = e._key();
        if (this.eventManagers[t]) {
          let { manager: r, promise: s } = this.eventManagers[t];
          return r ? Promise.resolve(r) : ($(s, "If manager is not set, promise should be"), s);
        }
        let i = this.initAndGetManager(e);
        return this.eventManagers[t] = { promise: i }, i.catch(() => {
          delete this.eventManagers[t];
        }), i;
      }
      initAndGetManager(e) {
        return a(this, null, function* () {
          let t = yield ju(e), i = new ni(e);
          return t.register("authEvent", (r) => (d(r == null ? void 0 : r.authEvent, e, "invalid-auth-event"), { status: i.onEvent(r.authEvent) ? "ACK" : "ERROR" }), gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER), this.eventManagers[e._key()] = { manager: i }, this.iframes[e._key()] = t, i;
        });
      }
      _isIframeWebStorageSupported(e, t) {
        this.iframes[e._key()].send(Dn, { type: Dn }, (r) => {
          var o;
          let s = (o = r == null ? void 0 : r[0]) == null ? void 0 : o[Dn];
          s !== void 0 && t(!!s), R(e, "internal-error");
        }, gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER);
      }
      _originValidation(e) {
        let t = e._key();
        return this.originValidationPromises[t] || (this.originValidationPromises[t] = Lu(e)), this.originValidationPromises[t];
      }
      get _shouldInitProactively() {
        return gs() || ls() || hi();
      }
    }, Pi = ii, Ht = class {
      constructor(e) {
        this.factorId = e;
      }
      _process(e, t, i) {
        switch (t.type) {
          case "enroll":
            return this._finalizeEnroll(e, t.credential, i);
          case "signin":
            return this._finalizeSignIn(e, t.credential);
          default:
            return F("unexpected MultiFactorSessionType");
        }
      }
    }, ri = class n extends Ht {
      constructor(e) {
        super("phone"), this.credential = e;
      }
      static _fromCredential(e) {
        return new n(e);
      }
      _finalizeEnroll(e, t, i) {
        return Yc(e, { idToken: t, displayName: i, phoneVerificationInfo: this.credential._makeVerificationRequest() });
      }
      _finalizeSignIn(e, t) {
        return fu(e, { mfaPendingCredential: t, phoneVerificationInfo: this.credential._makeVerificationRequest() });
      }
    }, Ke = class {
      constructor() {
      }
      static assertion(e) {
        return ri._fromCredential(e);
      }
    };
    Ke.FACTOR_ID = "phone";
    Je = class {
      static assertionForEnrollment(e, t) {
        return Wt._fromSecret(e, t);
      }
      static assertionForSignIn(e, t) {
        return Wt._fromEnrollmentId(e, t);
      }
      static generateSecret(e) {
        return a(this, null, function* () {
          var r;
          let t = e;
          d(typeof ((r = t.user) == null ? void 0 : r.auth) != "undefined", "internal-error");
          let i = yield Xc(t.user.auth, { idToken: t.credential, totpEnrollmentInfo: {} });
          return Ye._fromStartTotpMfaEnrollmentResponse(i, t.user.auth);
        });
      }
    };
    Je.FACTOR_ID = "totp";
    Wt = class n extends Ht {
      constructor(e, t, i) {
        super("totp"), this.otp = e, this.enrollmentId = t, this.secret = i;
      }
      static _fromSecret(e, t) {
        return new n(t, void 0, e);
      }
      static _fromEnrollmentId(e, t) {
        return new n(t, e);
      }
      _finalizeEnroll(e, t, i) {
        return a(this, null, function* () {
          return d(typeof this.secret != "undefined", e, "argument-error"), Qc(e, { idToken: t, displayName: i, totpVerificationInfo: this.secret._makeTotpVerificationInfo(this.otp) });
        });
      }
      _finalizeSignIn(e, t) {
        return a(this, null, function* () {
          d(this.enrollmentId !== void 0 && this.otp !== void 0, e, "argument-error");
          let i = { verificationCode: this.otp };
          return pu(e, { mfaPendingCredential: t, mfaEnrollmentId: this.enrollmentId, totpVerificationInfo: i });
        });
      }
    }, Ye = class n {
      constructor(e, t, i, r, s, o, c) {
        this.sessionInfo = o, this.auth = c, this.secretKey = e, this.hashingAlgorithm = t, this.codeLength = i, this.codeIntervalSeconds = r, this.enrollmentCompletionDeadline = s;
      }
      static _fromStartTotpMfaEnrollmentResponse(e, t) {
        return new n(e.totpSessionInfo.sharedSecretKey, e.totpSessionInfo.hashingAlgorithm, e.totpSessionInfo.verificationCodeLength, e.totpSessionInfo.periodSec, new Date(e.totpSessionInfo.finalizeEnrollmentTime).toUTCString(), e.totpSessionInfo.sessionInfo, t);
      }
      _makeTotpVerificationInfo(e) {
        return { sessionInfo: this.sessionInfo, verificationCode: e };
      }
      generateQrCodeUrl(e, t) {
        var r;
        let i = false;
        return (dt(e) || dt(t)) && (i = true), i && (dt(e) && (e = ((r = this.auth.currentUser) == null ? void 0 : r.email) || "unknownuser"), dt(t) && (t = this.auth.name)), "otpauth://totp/".concat(t, ":").concat(e, "?secret=").concat(this.secretKey, "&issuer=").concat(t, "&algorithm=").concat(this.hashingAlgorithm, "&digits=").concat(this.codeLength);
      }
    };
    jr = "@firebase/auth", qr = "1.13.11";
    si = class {
      constructor(e) {
        this.auth = e, this.internalListeners = /* @__PURE__ */ new Map();
      }
      getUid() {
        var e;
        return this.assertAuthConfigured(), ((e = this.auth.currentUser) == null ? void 0 : e.uid) || null;
      }
      getToken(e) {
        return a(this, null, function* () {
          return this.assertAuthConfigured(), yield this.auth._initializationPromise, this.auth.currentUser ? { accessToken: yield this.auth.currentUser.getIdToken(e) } : null;
        });
      }
      addAuthTokenListener(e) {
        if (this.assertAuthConfigured(), this.internalListeners.has(e)) return;
        let t = this.auth.onIdTokenChanged((i) => {
          e((i == null ? void 0 : i.stsTokenManager.accessToken) || null);
        });
        this.internalListeners.set(e, t), this.updateProactiveRefresh();
      }
      removeAuthTokenListener(e) {
        this.assertAuthConfigured();
        let t = this.internalListeners.get(e);
        t && (this.internalListeners.delete(e), t(), this.updateProactiveRefresh());
      }
      assertAuthConfigured() {
        d(this.auth._initializationPromise, "dependent-sdk-initialized-before-auth");
      }
      updateProactiveRefresh() {
        this.internalListeners.size > 0 ? this.auth._startProactiveRefresh() : this.auth._stopProactiveRefresh();
      }
    };
    al = 300, cl = sn("authIdTokenMaxAge") || al, Gr = null, ul = (n) => (e) => a(null, null, function* () {
      let t = e && (yield e.getIdTokenResult()), i = t && ((/* @__PURE__ */ new Date()).getTime() - Date.parse(t.issuedAtTime)) / 1e3;
      if (i && i > cl) return;
      let r = t == null ? void 0 : t.token;
      Gr !== r && (Gr = r, yield fetch(n, { method: r ? "POST" : "DELETE", headers: r ? { Authorization: "Bearer ".concat(r) } : {} }));
    });
    gc({ loadJS: ol, gapiScript: "https://apis.google.com/js/api.js", recaptchaV2Script: "https://www.google.com/recaptcha/api.js", recaptchaEnterpriseScript: "https://www.google.com/recaptcha/enterprise.js?render=" });
    rl("Browser");
  });
  var Ri = {};
  Wi(Ri, { ActionCodeOperation: () => Qr, ActionCodeURL: () => ue, AuthCredential: () => j, AuthErrorCodes: () => ns, EmailAuthCredential: () => ye, EmailAuthProvider: () => q, FacebookAuthProvider: () => we, FactorId: () => Kr, GithubAuthProvider: () => ve, GoogleAuthProvider: () => Te, OAuthCredential: () => x, OAuthProvider: () => bt, OperationType: () => Xr, PhoneAuthCredential: () => ce, PhoneAuthProvider: () => Ae, PhoneMultiFactorGenerator: () => Ke, ProviderId: () => Jr, RecaptchaVerifier: () => Ft, SAMLAuthProvider: () => St, SignInMethod: () => Yr, TotpMultiFactorGenerator: () => Je, TotpSecret: () => Ye, TwitterAuthProvider: () => be, applyActionCode: () => Ds, beforeAuthStateChanged: () => Ti, browserCookiePersistence: () => so, browserLocalPersistence: () => vi, browserPopupRedirectResolver: () => Pi, browserSessionPersistence: () => Gt, checkActionCode: () => yi, confirmPasswordReset: () => Ns, connectAuthEmulator: () => mi, createUserWithEmailAndPassword: () => Ms, debugErrorMap: () => es, deleteUser: () => no, fetchSignInMethodsForEmail: () => Hs, getAdditionalUserInfo: () => Gs, getAuth: () => So, getIdToken: () => os, getIdTokenResult: () => li, getMultiFactorResolver: () => io, getRedirectResult: () => To, inMemoryPersistence: () => Tt, indexedDBLocalPersistence: () => Ai, initializeAuth: () => pi, initializeRecaptchaConfig: () => Js, isSignInWithEmailLink: () => xs, linkWithCredential: () => _i, linkWithPhoneNumber: () => lo, linkWithPopup: () => go, linkWithRedirect: () => wo, multiFactor: () => ro, onAuthStateChanged: () => Xs, onIdTokenChanged: () => wi, parseActionCodeURL: () => Ts, prodErrorMap: () => oi, reauthenticateWithCredential: () => Ii, reauthenticateWithPhoneNumber: () => ho, reauthenticateWithPopup: () => mo, reauthenticateWithRedirect: () => yo, reload: () => di, revokeAccessToken: () => to, sendEmailVerification: () => Ws, sendPasswordResetEmail: () => Os, sendSignInLinkToEmail: () => Fs, setPersistence: () => Ks, signInAnonymously: () => bs, signInWithCredential: () => Qe, signInWithCustomToken: () => ks, signInWithEmailAndPassword: () => Us, signInWithEmailLink: () => Vs, signInWithPhoneNumber: () => uo, signInWithPopup: () => po, signInWithRedirect: () => Eo, signOut: () => eo, unlink: () => Ps, updateCurrentUser: () => Zs, updateEmail: () => zs, updatePassword: () => js, updatePhoneNumber: () => fo, updateProfile: () => $s, useDeviceLanguage: () => Qs, validatePassword: () => Ys, verifyBeforeUpdateEmail: () => Bs, verifyPasswordResetCode: () => Ls });
  var Ro = V(() => {
    Po();
    ut();
    ge();
    rt();
    it();
  });
  var ll = Mo(() => {
    ut();
    Ro();
    globalThis.MamuFirebaseSDK = { appSdk: Sn, authSdk: Ri };
  });
  ll();
})();
/*! Bundled license information:

@firebase/util/dist/postinstall.mjs:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/component/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/auth/dist/esm/index-CI-XZ6Oy.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC.
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
