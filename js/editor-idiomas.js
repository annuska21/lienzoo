(function () {
  "use strict";
  var CS = window.CS, E = CS.Editor, I = CS.Idiomas, h = CS.h, $ = CS.$;
  if (!E || !I) { return; }
  var L = CS.EdIdiomas = {};
  var BCP = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  var NATIVE = { es: "Español", en: "English", pt: "Português (Brasil)", fr: "Français" };
  var SHORT = { es: "Español", en: "English", pt: "Português", fr: "Français" };
  function punct(c) { var u = CS.uiLang ? CS.uiLang() : "es"; return u === "fr" ? (c === "?" ? "\u202f?" : "\u00a0»") : u === "pt" && c === "»" ? "\u201d" : c; }
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function P() { return E.project; }
  function orig() { return CS.cl(P().lang); }
  function T() { return CS.TraducirIA; }
  function H() { return CS.History; }
  function langSpan(l, txt, tag) { return h(tag || "span", { lang: BCP[l], text: txt || NATIVE[l] }); }

  var cur = null;
  var susp = false;
  var base = null;
  var mbase = null;
  var pending = null;
  var stc = {};

  L.lang = function () { return cur; };
  L.langShort = function (l) { return langSpan(l, SHORT[l]); };
  L.active = function () { return !!cur && !!E.project; };
  L.multi = function () { return !!E.project && I.multi(E.project); };

  function getRt(o, f) { return has(o, f + "Rt") ? o[f + "Rt"] : undefined; }
  function setRt(o, f, v) { if (v === undefined || v === null) { delete o[f + "Rt"]; } else { o[f + "Rt"] = v; } }
  var reads = [], quiet = 0, rseq = 0, usedRs = 0;
  function logRead(e) { if (quiet || !cur) { return; } if (!reads.length) { Promise.resolve().then(function () { reads = []; }); } e.rs = ++rseq; reads.push(e); if (reads.length > 200) { reads.shift(); } }
  function acc(e, v) {
    e.val = v;
    Object.defineProperty(e.o, e.f, { configurable: true, enumerable: true, get: function () { logRead(e); return e.val; }, set: function (x) { e.val = x; } });
  }
  function isAcc(e) { var d = Object.getOwnPropertyDescriptor(e.o, e.f); return !!(d && d.get); }
  function val(e) { quiet++; try { return e.o[e.f]; } finally { quiet--; } }
  function plainSet(o, f, v) { Object.defineProperty(o, f, { value: v, writable: true, enumerable: true, configurable: true }); }
  function put(e) { if (e.gone) { delete e.o[e.f]; return; } acc(e, e.shown); if (e.rico) { setRt(e.o, e.f, e.shownRt); } }
  function back(e) {
    var re = !has(e.o, e.f) || (e.rico && e.origRt !== undefined && !has(e.o, e.f + "Rt"));
    plainSet(e.o, e.f, e.orig); if (e.rico) { setRt(e.o, e.f, e.origRt); }
    if (re && e.order) { reorder(e.o, e.order); }
  }
  function reorder(o, order) {
    var ks = Object.keys(o), want = order.filter(function (k) { return has(o, k); }).concat(ks.filter(function (k) { return order.indexOf(k) < 0; }));
    if (want.join("\u0001") === ks.join("\u0001")) { return; }
    var tmp = {}; ks.forEach(function (k) { tmp[k] = o[k]; delete o[k]; }); want.forEach(function (k) { o[k] = tmp[k]; });
  }
  function same(a, b) { return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b); }
  var MF = { imagen: ["bank", "ej"], incrustado: ["url", "page", "provider"], documento: ["ext", "fname", "size", "ph"] };
  var PICKF = { imagen: ["bank", "ej", "dec", "focus", "zoom", "flip"] };
  function snapFields(o, f, cls) {
    var c = {}; [f].concat(MF[cls] || [], PICKF[cls] || []).forEach(function (x) { c[x] = has(o, x) ? cp(o[x]) : undefined; });
    return c;
  }
  function cp(v) { return v === undefined || v === null || typeof v !== "object" ? v : JSON.parse(JSON.stringify(v)); }
  function restoreCanon(e) { Object.keys(e.canon).forEach(function (x) { if (e.canon[x] === undefined) { delete e.o[x]; } else { e.o[x] = cp(e.canon[x]); } }); }
  function display(e) {
    var r = e.shown;
    if (e.cls === "incrustado") { var u = CS.embedUrl(r); if (u) { e.o.url = u.url; e.o.page = u.page; e.o.provider = u.provider; } return; }
    e.o[e.f] = r;
    if (e.cls === "imagen") { delete e.o.bank; delete e.o.ej; }
    if (e.cls === "documento" && CS.media && CS.Medios) { var m = CS.media.get(r); if (m) { var ext = CS.Medios.extOf(m.type); e.o.ext = ext; e.o.fname = CS.Medios.safeName(e.o.name || e.o.fname || "archivo", ext); e.o.size = m.blob.size; delete e.o.ph; } }
  }
  var PH0 = "Escribe aquí la traducción…";
  function phT() { var T = window.CuriI18n; return T && T.t ? T.t(PH0) : PH0; }
  function textEntry(k, tipo, o, f, max, si, Ly) {
    var rico = tipo === "rico", e = { k: k, o: o, f: f, rico: rico, max: max, si: si, orig: o[f], origRt: rico ? getRt(o, f) : undefined, order: !Array.isArray(o) ? Object.keys(o) : null };
    var t = Ly && has(Ly, k) ? Ly[k] : null;
    if (String(o[f] || "").trim() && t && typeof t.t === "string" && t.t.trim()) { e.shown = t.t; e.shownRt = rico ? (t.rt || undefined) : undefined; e.falta = false; }
    else { e.shown = e.orig; e.shownRt = e.origRt; e.falta = !!String(o[f] || "").trim(); }
    return e;
  }
  function mediaEntry(k, cls, o, f, si, M) {
    var e = { k: k, cls: cls, o: o, f: f, si: si, orig: o[f], canon: snapFields(o, f, cls), own: false, shown: o[f] };
    if (M && has(M, k) && M[k] && M[k].de === o[f]) { e.own = true; e.shown = M[k].r; }
    return e;
  }
  function enter(lang) {
    var p = P(), Ly = p.tr && has(p.tr, lang) ? p.tr[lang] : null, M = p.trm && has(p.trm, lang) ? p.trm[lang] : null;
    base = {}; mbase = {};
    I._walk(p, function (k, tipo, o, f, max, si) { base[k] = textEntry(k, tipo, o, f, max, si, Ly); }, lang);
    elSnap = new WeakMap(); elText = new WeakMap();
    Object.keys(base).forEach(function (k) { var e = base[k], t = elText.get(e.o); if (!t) { t = {}; elText.set(e.o, t); } t[e.f] = 1; t[e.f + "Rt"] = 1; });
    I._walkMedia(p, function (k, cls, o, f, si) { mbase[k] = mediaEntry(k, cls, o, f, si, M); if (!elSnap.has(o)) { elSnap.set(o, snapEl(o)); } });
    cur = lang; susp = false;
    reswap();
  }
  function unswap() {
    if (!base) { return; }
    Object.keys(base).forEach(function (k) { back(base[k]); });
    Object.keys(mbase).forEach(function (k) { var e = mbase[k]; if (e.own) { restoreCanon(e); } });
  }
  function reswap() {
    if (!base) { return; }
    Object.keys(base).forEach(function (k) { put(base[k]); });
    Object.keys(mbase).forEach(function (k) { var e = mbase[k]; if (e.own) { display(e); } });
  }
  function sync() {
    if (!cur || susp || !base || !E.project) { return false; }
    quiet++;
    try { return sync0(); } finally { quiet--; }
  }
  function sync0() {
    var p = P(), changed = false, seen = {};
    function check(e, forced) {
      var gone = forced != null, v = gone ? forced : val(e), rt = e.rico && !gone ? getRt(e.o, e.f) : undefined;
      if (!gone && e.gone) { e.gone = false; }
      if (v === e.shown && (!e.rico || same(rt, e.shownRt)) && !!e.gone === gone && !(e.falta && e.typed && String(v || "").trim())) { return; }
      if (e.emptied && !e.typed && !gone) { v = ""; rt = undefined; }
      var viaFree = e.falta && !e.typed && freeInput && !e.mapped;
      if (e.falta && !gone && !e.typed && !viaFree && String(v || "").trim()) {
        put(e);
        if (e.k === "_c.title") { setTimeout(function () { var t = $("ed-title"); if (t && cur && t.value === v && document.activeElement !== t) { blank(t); } }, 0); }
        return;
      }
      changed = true; e.typed = false; e.emptied = false; if (viaFree) { freeInput = false; }
      back(e);
      var empty = typeof v !== "string" || !I.limpia(v).trim();
      if (empty) { I.clear(p, cur, e.k); } else { I.set(p, cur, e.k, v, rt); }
      var Lx = p.tr && p.tr[cur] && p.tr[cur][e.k];
      if (empty) { e.falta = !!String(e.orig || "").trim(); e.shown = e.falta ? e.orig : ""; e.shownRt = e.falta ? e.origRt : undefined; }
      else { e.falta = false; e.shown = Lx ? Lx.t : v; e.shownRt = Lx ? (Lx.rt || undefined) : rt; }
      e.gone = gone && !e.falta;
      if (empty || e.shown !== v || !same(e.shownRt, rt)) { put(e); }
    }
    I._walk(p, function (k, tipo, o, f, max, si) {
      seen[k] = 1;
      var e = base[k];
      if (!e) { base[k] = textEntry(k, tipo, o, f, max, si, null); return; }
      if (e.o !== o || e.f !== f) { e.o = o; e.f = f; }
      check(e);
      if (!e.gone && has(e.o, e.f) && !isAcc(e)) { acc(e, e.o[e.f]); }
    }, cur);
    Object.keys(base).forEach(function (k) { var e = base[k]; if (!seen[k] && val(e) === undefined && typeof e.orig === "string") { check(e, ""); } });
    var mchanged = false, curM = [], objs = [];
    I._walkMedia(p, function (k, cls, o, f, si) { curM.push({ k: k, cls: cls, o: o, f: f, si: si }); var e = mbase[k]; if (e && e.o !== o) { e.o = o; } });
    function ownish(o) { return Object.keys(mbase).some(function (k) { return mbase[k].o === o; }); }
    curM.forEach(function (x) { var e = mbase[x.k]; if ((!e || x.o[x.f] !== e.shown) && ownish(x.o) && objs.indexOf(x.o) < 0) { objs.push(x.o); } });
    Object.keys(mbase).forEach(function (k) { var e = mbase[k]; if (!curM.some(function (x) { return x.k === k; }) && ownish(e.o) && objs.indexOf(e.o) < 0) { objs.push(e.o); } });
    objs.forEach(function (o) { mchanged = changed = true; ownChange(p, o, curM.filter(function (x) { return x.o === o; })); });
    curM.forEach(function (x) {
      if (objs.indexOf(x.o) >= 0) { return; }
      var e = mbase[x.k];
      if (!e) { mbase[x.k] = mediaEntry(x.k, x.cls, x.o, x.f, x.si, null); elSnap.set(x.o, snapEl(x.o)); return; }
      var v = x.o[x.f];
      if (v === e.shown) { return; }
      changed = mchanged = true;
      e.orig = v; e.canon = snapFields(x.o, x.f, x.cls); e.shown = v; elSnap.set(x.o, snapEl(x.o));
    });
    if (changed) { refreshSoon(); }
    if (mchanged && CS.Barra) { setTimeout(function () { if (cur) { CS.Barra.render(); } }, 0); }
    return changed;
  }
  L.sync = sync;
  var freeInput = false;
  var elSnap = new WeakMap(), elText = new WeakMap();
  function snapEl(o) { var tf = elText.get(o) || {}, c = {}; Object.keys(o).forEach(function (x) { if (!tf[x]) { c[x] = cp(o[x]); } }); return c; }
  function restoreEl(o) {
    var sn = elSnap.get(o), tf = elText.get(o) || {}; if (!sn) { return; }
    Object.keys(o).forEach(function (x) { if (!tf[x] && !has(sn, x)) { delete o[x]; } });
    Object.keys(sn).forEach(function (x) { o[x] = cp(sn[x]); });
  }
  function ownChange(p, o, now) {
    var nv = {}; now.forEach(function (x) { nv[x.k] = x.o[x.f]; });
    var lost = false, ks = [];
    restoreEl(o);
    I._walkMedia(p, function (k, cls, oo, f, si) { if (oo === o) { ks.push(k); if (!mbase[k]) { mbase[k] = mediaEntry(k, cls, o, f, si, null); } } });
    Object.keys(nv).forEach(function (k) { if (ks.indexOf(k) < 0) { lost = true; } });
    ks.forEach(function (k) {
      var e = mbase[k];
      if (!has(nv, k)) { lost = true; return; }
      if (nv[k] !== e.shown && !I.setMedia(p, cur, k, nv[k])) { lost = true; }
    });
    var M = p.trm && p.trm[cur], fresh = [];
    ks.forEach(function (k) { var e = mbase[k], was = !!e.own; e.own = !!(M && M[k] && M[k].de === e.orig); e.shown = e.own ? M[k].r : e.orig; if (e.own) { display(e); } if (e.own && !was && e.cls === "imagen") { fresh.push(e); } });
    var altF = null;
    fresh.forEach(function (me) {
      Object.keys(base || {}).forEach(function (k) {
        var te = base[k]; if (te.o !== o || te.f !== "alt" || !String(te.orig || "").trim()) { return; }
        var Lx = p.tr && p.tr[cur] && p.tr[cur][k];
        me.prevAlt = Lx ? { k: k, t: Lx.t } : null;
        I.clear(p, cur, k); te.falta = true; te.typed = te.emptied = false; te.shown = te.orig; te.shownRt = te.origRt; put(te);
        altF = k;
      });
    });
    Object.keys(mbase).forEach(function (k) { if (mbase[k].o === o && ks.indexOf(k) < 0) { delete mbase[k]; } });
    pending = null;
    var l = cur;
    setTimeout(function () {
      if (lost) { E.toast("En " + SHORT[l] + " solo se puede usar otro del mismo tipo que el del original."); } if (E.showImages) { E.showImages(); } E.redraw(); if (E.renderOverlayOnly) { E.renderOverlayOnly(); } if (E.renderProps) { E.renderProps(); }
      if (altF) { refreshSoon(); setTimeout(function () { var f = document.querySelector('[data-lzi-f~="' + altF + '"]'); if (f && f.getClientRects().length) { try { f.focus(); } catch (e) {  } } E.announce("Describe la nueva imagen."); }, 120); }
    }, 0);
  }
  function leave() { freeInput = false; hideCv(); lastNext = null; if (!cur) { return; } sync(); unswap(); base = mbase = null; cur = null; susp = false; pending = null; }
  function plain(fn) {
    if (!cur || susp) { return fn(); }
    sync(); unswap(); susp = true;
    try { return fn(); } finally { susp = false; reswap(); }
  }
  L.plain = plain;

  L.json = function () {
    if (!cur || susp) { return JSON.stringify(E.project); }
    return plain(function () { return JSON.stringify(E.project); });
  };
  L.canon = function (p) {
    if (!cur || susp || p !== E.project) { return p; }
    return plain(function () { return JSON.parse(JSON.stringify(p)); });
  };
  var suspLang = null;
  L.suspend = function () {
    if (!cur || susp) { return null; }
    var lang = cur, proj = E.project;
    sync(); unswap(); susp = true; suspLang = lang;
    return function (rerender) {
      if (suspLang !== lang) { return; }
      suspLang = null; susp = false;
      if (!E.project || E.project !== proj) { base = mbase = null; cur = null; paintAll(); return; }
      if (I.added(E.project).indexOf(lang) < 0) { base = mbase = null; cur = null; paintAll(true); return; }
      enter(lang);
      if (rerender) { paintAll(true); } else { refreshSoon(); }
    };
  };
  L.forPreview = function (p) {
    if (!suspLang || p !== E.project) { return p; }
    var lang = suspLang, q = I.localized(p, lang), Ly = p.tr && p.tr[lang] || {}, want = {};
    I._walk(p, function (k, tipo, o, f, max) {
      if (!String(o[f] || "").trim()) { return; }
      var t = has(Ly, k) ? Ly[k] : null;
      want[k] = t && typeof t.t === "string" && t.t.trim() ? { t: t.t, rt: tipo === "rico" ? (t.rt || null) : null } : { t: "", rt: null };
    }, lang);
    I._walk(q, function (k, tipo, o, f) { if (has(want, k)) { if (f === "alt" && Array.isArray(o.links) && o.alt !== want[k].t) { o.links.forEach(function (l) { l.tr = 2; }); }
      o[f] = want[k].t; if (tipo === "rico") { if (want[k].rt) { o[f + "Rt"] = want[k].rt; } else { delete o[f + "Rt"]; } } } }, lang);
    return q;
  };
  L.rebind = function () {
    if (!cur) { return; }
    var lang = cur; base = mbase = null; cur = null; susp = false; pending = null;
    if (E.project && I.added(E.project).indexOf(lang) >= 0) { enter(lang); }
    paintBand(); refreshSoon();
  };
  L.reset = function () { base = mbase = null; cur = null; susp = false; suspLang = null; pending = null; stc = {}; hideTip(); hideNote(); lockSoon(); setTimeout(function () { paintBand(); if (E.project) { refresh(); } }, 0); };

  function states() {
    stc = {};
    if (!L.multi()) { return stc; }
    plain(function () { I.added(P()).forEach(function (l) { stc[l] = I.states(P(), l); }); });
    return stc;
  }
  function stInfo(s) {
    if (!s) { return null; }
    if (s.estado === "revisar") { return { cls: "revisar", label: "Revisar: cambió el original", low: "revisar", short: "Revisar" }; }
    if (s.estado === "faltan") { var n = s.faltan; return { cls: "faltan", label: (n === 1 ? "Falta 1" : "Faltan " + n), low: (n === 1 ? "falta 1" : "faltan " + n), short: (n === 1 ? "Falta 1" : "Faltan " + n) }; }
    return { cls: "listo", label: "Listo", low: "listo", short: "Listo" };
  }
  var NS = "http://www.w3.org/2000/svg";
  function svg(kids) {
    var s = document.createElementNS(NS, "svg");
    [["width", "18"], ["height", "18"], ["viewBox", "0 0 18 18"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
    kids.forEach(function (k) { var n = document.createElementNS(NS, k[0]); Object.keys(k[1]).forEach(function (a) { n.setAttribute(a, k[1][a]); }); s.appendChild(n); });
    return s;
  }
  function dot(info, withSr) {
    var g = info.cls === "listo" ? svg([["circle", { cx: "9", cy: "9", r: "8", class: "lzi-d-full" }]])
      : info.cls === "faltan" ? svg([["circle", { cx: "9", cy: "9", r: "7.25", class: "lzi-d-ring" }], ["path", { d: "M9 1.75a7.25 7.25 0 0 1 0 14.5z", class: "lzi-d-half" }]])
      : svg([["circle", { cx: "9", cy: "9", r: "8", class: "lzi-d-warn" }], ["path", { d: "M9 4.5v5.5M9 12.5v1", class: "lzi-d-mark" }]]);
    return h("span", { class: "lzi-dot lzi-" + info.cls, title: info.label }, [g, withSr ? h("span", { class: "visually-hidden", text: info.label }) : null]);
  }
  L.dot = dot;
  L.stInfo = stInfo;
  var rT = 0;
  function refreshSoon() { clearTimeout(rT); rT = setTimeout(refresh, 250); }
  function refresh() {
    if (!E.project) { return; }
    states();
    paintBand(); paintS0();
    var th = $("thumbs"); if (th) { Array.prototype.forEach.call(th.children, function (li, i) { L.thumbDot(li, i); }); secDots(); }
    decorateSoon();
  }
  L.refresh = refresh;
  var ST_RX = /, (?:falta(?:n|m)? \d+|listo|pronto|done|terminé|missing \d+|textes? manquants? : \d+|revisar: cambió el original|review: the original changed|revisar: o original mudou|à vérifier : l’original a changé)(?=,|\.|$)/g;
  function secDots() {
    var th = $("thumbs"); if (!th) { return; }
    Array.prototype.forEach.call(th.querySelectorAll(".sechead"), function (hd) {
      var tog = hd.querySelector(".sec-tog"), old = hd.querySelector(".lzi-dot"), sx = tog && tog.getAttribute("data-lzi-al");
      if (old) { old.remove(); }
      if (tog && sx) { tog.setAttribute("aria-label", (tog.getAttribute("aria-label") || "").replace(ST_RX, "")); tog.removeAttribute("data-lzi-al"); }
      var id = hd.getAttribute("data-sec"); if (!cur || !stc[cur] || !tog || !id || hd.classList.contains("grp-tog") || tog.classList.contains("grp-tog")) { return; }
      var p = P(), a = { total: 0, listos: 0, faltan: 0, revisar: 0, mediosRevisar: 0 };
      p.slides.forEach(function (s, i) { if (s.sec === id) { var d = stc[cur].diapositivas[i]; if (d) { ["total", "listos", "faltan", "revisar", "mediosRevisar"].forEach(function (q) { a[q] += d[q]; }); } } });
      var ne = base && base["_s." + id + ".name"];
      if (ne && norm(ne.orig)) { a.total++; var t = p.tr && p.tr[cur] && p.tr[cur][ne.k]; if (!t || !String(t.t || "").trim()) { a.faltan++; } else if (t.h !== I.huella(ne.orig, null, ne.max)) { a.revisar++; } else { a.listos++; } }
      if (!(a.total + a.mediosRevisar)) { return; }
      a.estado = a.revisar || a.mediosRevisar ? "revisar" : a.faltan ? "faltan" : "listo";
      var info = stInfo(a), add = ", " + info.label.toLowerCase();
      hd.insertBefore(dot(info, false), hd.querySelector(".sec-more"));
      tog.setAttribute("aria-label", (tog.getAttribute("aria-label") || "") + add); tog.setAttribute("data-lzi-al", add);
    });
  }
  L.thumbDot = function (li, i) {
    var b = li && li.querySelector(".thumb"); if (!b) { return; }
    var old = b.querySelector(".lzi-dot"), al = b.getAttribute("aria-label") || "", sx = b.getAttribute("data-lzi-al");
    if (old) { old.remove(); }
    if (sx) { var al2 = al.replace(ST_RX, ""); if (al2 !== al) { al = al2; b.setAttribute("aria-label", al); } }
    b.removeAttribute("data-lzi-al");
    if (!cur || !stc[cur]) { return; }
    var d = stc[cur].diapositivas[i];
    if (!d || !(d.total + d.mediosRevisar)) { return; }
    var info = stInfo(d), add = ", " + info.label.toLowerCase();
    var tn = b.querySelector(".tnum"), bd = b.querySelector(".pz-badge");
    if (li.classList.contains("pz") || !tn) { b.insertBefore(dot(info, false), bd || null); } else { tn.appendChild(dot(info, false)); }
    b.setAttribute("aria-label", al + add); b.setAttribute("data-lzi-al", add);
  };

  var band = $("lzi-band"), sel = $("lzi-ed"), bDl = $("lzi-dl"), bPaste = $("lzi-paste");
  function paintBand() {
    if (!band) { return; }
    var on = L.multi();
    band.hidden = !on;
    document.body.classList.toggle("lzi-multi", on);
    if (!on) {
      ["ed-title", "slidecanvas"].forEach(function (id) { var n = $(id); if (n && n.getAttribute("data-lzi-lang")) { n.removeAttribute("lang"); n.removeAttribute("data-lzi-lang"); } });
      return;
    }
    var p = P(), o = orig(), want = [o].concat(I.added(p));
    while (sel.firstChild) { sel.removeChild(sel.firstChild); }
    want.forEach(function (l) {
      var info = l === o ? null : stInfo(stc[l]);
      sel.appendChild(h("option", { value: l, text: NATIVE[l] + (l === o ? " (original)" : info ? " · " + bandLow(stc[l], info) : "") }));
    });
    sel.value = cur || o;
    bDl.hidden = bPaste.hidden = !cur;
    paintNext();
    ["ed-title", "slidecanvas"].forEach(function (id) { var n = $(id); if (n) { n.setAttribute("lang", BCP[cur || o]); n.setAttribute("data-lzi-lang", "1"); } });
  }
  L.paintBand = paintBand;
  var nextW = $("lzi-next-w"), nextB = $("lzi-next"), cntEl = $("lzi-cnt"), lastNext = null;
  function paintNext() {
    if (!nextW) { return; }
    var st = cur && stc[cur], f = st ? st.faltan : 0, r = st ? st.revisar + st.mediosRevisar : 0;
    nextW.hidden = !(f || r);
    if (nextW.hidden) { return; }
    var parts = []; if (f) { parts.push(f === 1 ? "Falta 1" : "Faltan " + f); } if (r) { parts.push("Revisar " + r); }
    cntEl.textContent = parts.join(" · ");
  }
  function pendingList() {
    var p = P(), lang = cur, out = [];
    plain(function () {
      var L0 = p.tr && p.tr[lang] || {};
      I._walk(p, function (k, tipo, o, f, max, si) {
        if (!norm(o[f])) { return; }
        var t = L0[k]; if (t && String(t.t || "").trim() && t.h === I.huella(o[f], tipo === "rico" ? o[f + "Rt"] : null, max)) { return; }
        out.push({ k: k, si: si });
      }, lang);
      var Mm = p.trm && p.trm[lang];
      if (Mm) { I._walkMedia(p, function (k, cls, o, f, si) { if (has(Mm, k) && Mm[k].de !== o[f]) { out.push({ k: k, si: si, m: true }); } }); }
    });
    var secOf = {}; (p.sections || []).forEach(function (x) { if (x && x.id) { var i = p.slides.findIndex(function (s) { return s.sec === x.id; }); secOf["_s." + x.id + ".name"] = i < 0 ? 1e6 : i - 0.5; } });
    out.forEach(function (x, n) { x.n = n; x.ord = x.si >= 0 ? x.si : has(secOf, x.k) ? secOf[x.k] : -1; });
    out.sort(function (a, b) { return a.ord - b.ord || a.n - b.n; });
    return out;
  }
  function wait(fn, n) { setTimeout(function () { if (!fn() && n > 0) { wait(fn, n - 1); } }, 120); }
  function goPending(x) {
    var k = x.k, parts = k.split(".");
    if (k === "_c.title") { var t = $("ed-title"); if (t) { t.focus(); } return; }
    if (/^_s\./.test(k)) { var sid = parts[1]; if (CS.Sections && CS.Sections.rename && document.querySelector('#thumbs .sec-tog[data-sec="' + sid + '"]')) { CS.Sections.rename(sid); } return; }
    if (x.si < 0) { if (CS.App && CS.App.showView) { CS.App.showView("config", true); } return; }
    if (CS.App && CS.App.showView && CS.App.view !== "edit") { CS.App.showView("edit", true); }
    if (E.cur !== x.si) { E.go(x.si); }
    var elId = (parts[1] === "cells" || parts[1] === "elements") ? parts[2] : null;
    setTimeout(function () { try { if (E.select) { E.select(elId || null); } } catch (e) {  } }, 60);
    var tries = 0, subId = elId && (parts[3] === "items" || parts[3] === "points") ? parts[4] : null, subDone = false;
    (function look() {
      var f = document.querySelector('[data-lzi-f~="' + k + '"]');
      if (!f && subId && !subDone && tries >= 1) { var hb = document.querySelector('#overlay [data-item="' + subId + '"], #overlay [data-step="' + subId + '"], #overlay [data-point="' + subId + '"]'); if (hb) { subDone = true; hb.click(); } }
      if (f) {
        var X = CS.Estructura, pr = $("props");
        if (pr && pr.contains(f) && X && X.propsOpen && !X.propsOpen() && X.openPanel) { X.openPanel(nextB || null); }
        for (var a = f.parentElement; a && a !== document.body; a = a.parentElement) {
          if (a.tagName === "DETAILS" && !a.open) { a.open = true; }
          if (a.hidden && a.id) { var tg = document.querySelector('[aria-controls="' + a.id + '"][aria-expanded="false"]'); if (tg) { tg.click(); } }
        }
        setTimeout(function () {
          var g = document.querySelector('[data-lzi-f~="' + k + '"]');
          if (g && g.getClientRects().length) { g.focus(); if (g.scrollIntoView) { g.scrollIntoView({ block: "nearest" }); } setTimeout(function () { var g2 = document.querySelector('[data-lzi-f~="' + k + '"]'); if (g2 && document.activeElement !== g2 && g2.getClientRects().length) { g2.focus(); } }, 300); return; }
          if (++tries < 8) { look(); } else { fallback(); }
        }, 160);
        return;
      }
      if (++tries < 10) { if (tries === 4) { var X2 = CS.Estructura; if (X2 && X2.propsOpen && !X2.propsOpen() && X2.openPanel) { X2.openPanel(nextB || null); } } setTimeout(look, 150); } else { fallback(); }
    })();
    function fallback() { var th = $("thumbs") && $("thumbs").children[x.si]; var b = th && th.querySelector(".thumb"); if (b) { b.focus(); } }
  }
  L.nextPending = function () {
    if (!cur) { return null; }
    var list = pendingList(); if (!list.length) { paintNext(); return null; }
    var i = 0;
    if (lastNext) { var at = list.findIndex(function (x) { return x.k === lastNext; }); i = at >= 0 ? at + 1 : list.findIndex(function (x) { return x.ord > (E.cur - 0.75); }); if (i < 0 || i >= list.length) { i = 0; } }
    else { var j = list.findIndex(function (x) { return x.ord >= E.cur; }); i = j < 0 ? 0 : j; }
    var x = list[i]; lastNext = x.k;
    goPending(x);
    return x.k;
  };
  if (nextB) { nextB.addEventListener("click", function () { L.nextPending(); }); }
  function bandLow(s, info) {
    if (!s || info.cls === "listo") { return info.low; }
    var r = (s.revisar || 0) + (s.mediosRevisar || 0), out = [];
    if (r) { out.push(r + " por revisar"); }
    if (s.faltan) { out.push(s.faltan === 1 ? "falta 1" : "faltan " + s.faltan); }
    return out.join(" · ") || info.low;
  }
  if (sel) { sel.addEventListener("change", function () { L.setLang(sel.value === orig() ? null : sel.value); }); }
  if (bDl) { bDl.addEventListener("click", function () { if (cur && T()) { var l = cur; plain(function () { T().descargarTextos(l); }); } }); }
  if (bPaste) { bPaste.addEventListener("click", function () { openPaste(cur); }); }
  function openPaste(l) {
    if (!l || !T()) { return; }
    var back0 = cur === l ? L.suspend() : null;
    if (!T().abrirPegar(l)) { if (back0) { back0(true); } return; }
    var d = $("dlg-tia");
    if (back0 && d) { d.addEventListener("close", function () { back0(true); }, { once: true }); }
    else if (back0) { back0(true); }
  }
  if (T() && T().alAplicar) { T().alAplicar(function () { refreshSoon(); }); }

  function paintAll(full) {
    paintBand();
    if (!E.project) { return; }
    ["ed-title", "set-title"].forEach(function (id) { var n = $(id); if (n) { n.removeAttribute("data-lzi-typed"); n.removeAttribute("data-lzi-f"); unPh(n); } });
    var t = $("ed-title"); if (t) { t.value = P().title; }
    if (full !== false) { E.renderThumbs(true); E.go(E.cur); }
    if (CS.App && CS.App.refreshViews) { CS.App.refreshViews(); }
    refresh(); lockSoon(); decorateSoon();
  }
  L.setLang = function (l) {
    if (!E.project) { return; }
    if (E.finishEditing) { E.finishEditing(); }
    if (H()) { H().commit(); }
    var o = orig();
    if (l === o) { l = null; }
    if (l && I.added(P()).indexOf(l) < 0) { l = null; }
    if (l === cur) { paintBand(); return; }
    leave();
    states();
    if (l) { enter(l); }
    hideTip();
    paintAll(true);
    E.announce(l ? "Editando en " + NATIVE[l] + "." : "Editando en " + NATIVE[o] + " (original).");
  };

  var list = $("lzi-list"), addSel = $("lzi-new"), addBtn = $("lzi-add-b"), addRow = $("lzi-add"), origSel = $("set-lang");
  function paintS0() {
    if (!list || !E.project) { return; }
    var p = P(), o = orig(), added = I.added(p);
    Array.prototype.forEach.call(origSel.options, function (op) { op.disabled = added.indexOf(op.value) >= 0; });
    while (list.firstChild) { list.removeChild(list.firstChild); }
    list.hidden = !added.length;
    added.forEach(function (l) {
      var info = stInfo(stc[l]) || { cls: "faltan", label: "", low: "" }, ready = info.cls === "listo";
      var go = h("button", { type: "button", class: "linkbtn lzi-go", "data-l": l, text: ready ? "Editar" : "Traducir" });
      go.addEventListener("click", function () { L.setLang(l); if (CS.App && CS.App.showView) { CS.App.showView("edit"); } var b = document.querySelector("#thumbs [aria-current=true]"); if (b) { b.focus(); } });
      var more = h("button", { type: "button", class: "lzi-more", "data-l": l, "aria-label": "Opciones de " + NATIVE[l], "aria-haspopup": "true", "aria-expanded": "false" }, ["⋯"]);
      more.addEventListener("click", function () { langMenu(l, more); });
      list.appendChild(h("li", { class: "lzi-row", "data-l": l }, [h("b", { lang: BCP[l], text: NATIVE[l] }), info.label ? dot(info, true) : null,
        h("span", { class: "lzi-st", "aria-hidden": "true", text: info.low }), go, more]));
    });
    var left = I.LANGS.filter(function (l) { return l !== o && added.indexOf(l) < 0; }), was = addSel.value;
    while (addSel.firstChild) { addSel.removeChild(addSel.firstChild); }
    left.forEach(function (l) { addSel.appendChild(h("option", { value: l, lang: BCP[l], text: NATIVE[l] })); });
    if (left.indexOf(was) >= 0) { addSel.value = was; }
    addRow.hidden = !left.length;
  }
  L.paintS0 = paintS0;
  function langMenu(l, anchor) {
    if (!CS.contextMenu) { return; }
    CS.contextMenu([
      { label: "Textos para la IA", on: function () { if (T()) { plain(function () { T().descargarTextos(l); }); } } },
      { label: "Glosario", on: function () { if (T()) { T().abrirGlosario(l); } } },
      { sep: true },
      { label: "Quitar idioma", danger: true, on: function () { askRemove(l, anchor); } }
    ], anchor, null, "Opciones de " + NATIVE[l]);
  }
  if (addBtn) {
    addBtn.addEventListener("click", function () {
      var l = addSel.value, p = P();
      if (!p || !I.ok(l)) { return; }
      var ok = false;
      if (H()) { H().commit(); }
      plain(function () { ok = I.add(p, l); });
      if (!ok) { return; }
      E.dirty = true; if (H()) { H().commit(); }
      L.setLang(l);
      if (CS.App && CS.App.showView) { CS.App.showView("edit"); }
      var b = $("lzi-ed"); if (b) { b.focus(); }
      E.announce(NATIVE[l] + " añadido. Editando en " + NATIVE[l] + ".");
    });
  }
  if (origSel) {
    origSel.addEventListener("change", function () { setTimeout(function () { paintBand(); paintS0(); }, 0); });
    document.addEventListener("change", function (ev) {
      if (ev.target !== origSel || ev.lzi || !P()) { return; }
      var v = origSel.value, was = orig();
      if (!L.multi() || v === was) { if (cur) { ev.stopImmediatePropagation(); doOrig(v); } return; }
      ev.stopImmediatePropagation();
      origSel.value = was;
      askOrig(v);
    }, true);
  }
  function doOrig(v) {
    var l = cur;
    if (l) { L.setLang(null); }
    origSel.value = v;
    var e2 = new Event("change", { bubbles: true }); e2.lzi = true; origSel.dispatchEvent(e2);
    if (l && I.added(P()).indexOf(l) >= 0) { L.setLang(l); }
    if (CS.App && CS.App.showView && CS.App.view !== "config") { CS.App.showView("config", true); }
    origSel.focus();
  }
  var r9 = null;
  function askOrig(v) {
    if (r9) { r9.remove(); }
    var ok = h("button", { type: "button", class: "btn", id: "lzi-r9-ok" }, ["Cambiar a ", langSpan(v)]);
    var no = h("button", { type: "button", class: "btn ghost", id: "lzi-r9-no", text: "Cancelar" });
    var go = false;
    r9 = h("dialog", { id: "lzi-r9", class: "lzi-rm", role: "alertdialog", "aria-labelledby": "lzi-r9-h", "aria-describedby": "lzi-r9-d" }, [
      h("h2", { id: "lzi-r9-h" }, ["¿Cambiar el idioma original a ", langSpan(v), punct("?")]),
      h("p", { id: "lzi-r9-d" }, ["Los textos del curso no se traducen solos: tendrás que escribirlos en ", langSpan(v), ". Las traducciones que ya tienes se conservan, pero las que dependan de textos que cambies pasarán a «Revisar»."]),
      h("div", { class: "lzi-rm-b" }, [no, ok])]);
    no.addEventListener("click", function () { r9.close(); });
    ok.addEventListener("click", function () { go = true; r9.close(); });
    r9.addEventListener("close", function () { var d = r9; setTimeout(function () { if (d) { d.remove(); } }, 0); if (go) { doOrig(v); E.announce("Idioma original: " + NATIVE[v] + "."); } else { origSel.value = orig(); origSel.focus(); } });
    document.body.appendChild(r9);
    r9.showModal(); no.focus();
  }

  var rmDlg = null;
  function download(text, name) {
    var blob = new Blob([text], { type: "application/json" });
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("downloads").then(function (dl) { if (dl) { return dl.save({ filename: name, data: blob }); } plainDl(blob, name); }).catch(function () {  });
      return;
    }
    plainDl(blob, name);
  }
  function plainDl(blob, name) {
    var u = URL.createObjectURL(blob), a = h("a", { href: u, download: name, hidden: "" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  function copyName(p, l) { var t = plain(function () { return p.title; }), f = window.CurioseaScorm && window.CurioseaScorm.fileName; return (f ? f(t) : "curso") + "_" + (CS.fileWord ? CS.fileWord("textos") : "textos") + "_" + BCP[l] + ".json"; }
  function askRemove(l, opener, hk) {
    var p = P(); if (!p || I.added(p).indexOf(l) < 0) { return; }
    var n = plain(function () { var st = I.states(p, l); return st.listos + st.revisar; }), file = copyName(p, l);
    if (rmDlg) { rmDlg.remove(); }
    var title = h("h2", { id: "lzi-rm-h" }, ["¿Quitar ", langSpan(l), punct("?")]);
    var desc = h("p", { id: "lzi-rm-d" }, [(n === 1 ? "Se borra su texto traducido y su glosario." : "Se borran sus " + n + " textos traducidos y su glosario.") + " Antes se descarga una copia (", h("b", { text: file }), ") para que puedas recuperarlos con «Pegar o subir traducción»."]);
    var cancel = h("button", { type: "button", class: "btn ghost", id: "lzi-rm-no", text: "Cancelar" });
    var ok = h("button", { type: "button", class: "btn lzi-danger", id: "lzi-rm-ok", text: "Quitar idioma" });
    rmDlg = h("dialog", { id: "lzi-rm", class: "lzi-rm", role: "alertdialog", "aria-labelledby": "lzi-rm-h", "aria-describedby": "lzi-rm-d" }, [title, desc, h("div", { class: "lzi-rm-b" }, [cancel, ok])]);
    document.body.appendChild(rmDlg);
    var ret = opener;
    rmDlg.addEventListener("close", function () { var d = rmDlg; setTimeout(function () { if (d) { d.remove(); } }, 0); if (ret && document.contains(ret)) { ret.focus(); } });
    cancel.addEventListener("click", function () { rmDlg.close(); });
    ok.addEventListener("click", function () { ret = null; rmDlg.close(); doRemove(l, hk); });
    rmDlg.showModal();
    cancel.focus();
  }
  L.askRemove = askRemove;
  function doRemove(l, hk) {
    var p = P(); if (!p || I.added(p).indexOf(l) < 0) { return; }
    if (cur) { L.setLang(null); }
    var keep = { langs: I.added(p).slice(), tr: p.tr && p.tr[l] ? JSON.parse(JSON.stringify(p.tr[l])) : null, trm: p.trm && p.trm[l] ? JSON.parse(JSON.stringify(p.trm[l])) : null,
      glos: p.glos && has(p.glos, l) ? JSON.parse(JSON.stringify(p.glos[l])) : undefined };
    var copy = null;
    H().step(function () {
      copy = I.remove(p, l);
      if (p.glos && has(p.glos, l)) { delete p.glos[l]; if (!Object.keys(p.glos).length) { delete p.glos; } }
      E.dirty = true;
    });
    if (copy) { download(copy, copyName(p, l)); }
    paintAll(true); paintS0();
    if (hk && hk.after) { hk.after(); }
    notice(l, function () {
      var q = P(); if (!q || q !== p || I.added(q).indexOf(l) >= 0) { return; }
      H().step(function () {
        q.langs = keep.langs.filter(function (x) { return x !== q.lang; });
        if (!q.tr) { q.tr = {}; } q.tr[l] = keep.tr || {};
        if (keep.trm) { if (!q.trm) { q.trm = {}; } q.trm[l] = keep.trm; }
        if (keep.glos !== undefined) { if (!q.glos) { q.glos = {}; } q.glos[l] = keep.glos; }
        E.dirty = true;
      });
      paintAll(true); paintS0();
      if (hk && hk.after) { hk.after(true); }
      var pick = function () { var c = [hk && hk.undone && hk.undone(), document.querySelector('#lzi-list [data-l="' + l + '"].lzi-more'), $("set-lang"), $("btn-export")]; for (var i = 0; i < c.length; i++) { if (c[i] && c[i].getClientRects().length) { c[i].focus(); return true; } } return false; };
      pick();
      setTimeout(function () { var a = document.activeElement; if (!a || a === document.body || !document.contains(a)) { pick(); } }, 400);
      E.announce(NATIVE[l] + " recuperado.");
    }, hk);
  }
  var noteEl = null, noteT = 0;
  function notice(l, undo, hk) {
    if (noteEl) { noteEl.remove(); }
    clearTimeout(noteT);
    var b = h("button", { type: "button", class: "lzi-undo", id: "lzi-undo", text: "Deshacer" });
    var msg = h("span", {});
    noteEl = h("div", { class: "lzi-note", id: "lzi-note", role: "status" }, [msg, b]);
    setTimeout(function () { if (msg.isConnected) { msg.appendChild(langSpan(l)); msg.appendChild(document.createTextNode(" quitado · copia descargada")); } }, 60);
    b.addEventListener("click", function () { hideNote(); undo(); });
    noteEl.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.preventDefault(); hideNote(); } });
    (hk && hk.host && hk.host.open ? hk.host : document.body).appendChild(noteEl);
    var t0 = Date.now();
    noteT = setTimeout(function wait() { if (noteEl && noteEl.contains(document.activeElement)) { noteT = setTimeout(wait, 2000); return; } hideNote(); }, 12000);
    if (hk && hk.focus && hk.focus() !== false) { return t0; }
    var r = $("lzi-new"); if (r && r.getClientRects().length && !r.closest("[hidden]")) { r.focus(); } else { var s0 = $("set-lang"); if (s0) { s0.focus(); } }
    return t0;
  }
  function hideNote() { clearTimeout(noteT); if (noteEl) { noteEl.remove(); noteEl = null; } }

  var ROOTS = ["props", "qeditor", "view-config"];
  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function fieldVal(f) { return f.isContentEditable ? f.textContent : f.value; }
  function isText(f) {
    if (f.isContentEditable) { return f.getAttribute("contenteditable") !== "false"; }
    if (f.tagName === "TEXTAREA") { return true; }
    return f.tagName === "INPUT" && (!f.getAttribute("type") || f.type === "text");
  }
  var dT = 0;
  function decorateSoon() { cancelAnimationFrame(dT); dT = requestAnimationFrame(decorate); }
  function decorate() {
    var strips = document.querySelectorAll(".lzi-orig");
    if (!cur || !base) {
      Array.prototype.forEach.call(strips, function (s) { s.remove(); });
      Array.prototype.forEach.call(document.querySelectorAll("[data-lzi-f]"), function (f) { f.removeAttribute("data-lzi-f"); f.classList.remove("lzi-pend"); if (f.getAttribute("data-lzi-lang")) { f.removeAttribute("lang"); f.removeAttribute("data-lzi-lang"); } unDesc(f); });
      Array.prototype.forEach.call(document.querySelectorAll("[data-lzi-ph]"), unPh);
      if (obs) { obs.takeRecords(); }
      return;
    }
    var L0 = P().tr && P().tr[cur] || {};
    quiet++;
    try {
    ROOTS.forEach(function (id) {
      var root = $(id); if (!root || root.hidden) { return; }
      Array.prototype.forEach.call(root.querySelectorAll("input, textarea, [contenteditable]"), function (f) {
        if (!isText(f) || f.closest(".lzi-orig")) { return; }
        if (id === "view-config" && f.id !== "set-title") { return; }
        var key = f.getAttribute("data-lzi-f"), typing = f.hasAttribute("data-lzi-typed");
        if (id === "view-config" && f.id === "set-title" && !key) { key = "_c.title"; f.setAttribute("data-lzi-f", key); }
        var e = key ? base[key] : null;
        if (e && f.getAttribute("lang") !== BCP[cur]) { f.setAttribute("lang", BCP[cur]); f.setAttribute("data-lzi-lang", "1"); }
        if (!e || !norm(e.orig)) { if (!typing) { lockField(f); } return; }
        unlockField(f); e.mapped = true;
        if (e.falta && !typing && !f.isContentEditable && val(e) === e.orig && fieldVal(f) === e.orig) { blank(f); }
        var es = [e];
        if (f.getAttribute("lang") !== BCP[cur]) { f.setAttribute("lang", BCP[cur]); f.setAttribute("data-lzi-lang", "1"); }
        var pend = es.some(function (e) { var t = L0[e.k]; return !t || !String(t.t || "").trim() || t.h !== I.huella(e.orig, e.origRt, e.max); });
        if (!typing) { f.classList.toggle("lzi-pend", pend); }
        var anchor = stripAnchor(f), prev = anchor.previousElementSibling;
        if (prev && prev.classList.contains("lzi-orig") && prev.getAttribute("data-k") === es[0].k && prev.hasAttribute("data-rev") === !!revOf(es[0])) { return; }
        if (prev && prev.classList.contains("lzi-orig")) { prev.remove(); }
        anchor.parentNode.insertBefore(strip(es, f), anchor);
      });
    });
    var t = $("ed-title"), te = base["_c.title"];
    if (t && te && !t.hasAttribute("data-lzi-f")) { t.setAttribute("data-lzi-f", "_c.title"); te.mapped = true; }
    if (t && te && te.falta && !t.hasAttribute("data-lzi-typed") && t.value === te.orig && val(te) === te.orig) { blank(t); }
    } finally { quiet--; }
    if (obs) { obs.takeRecords(); }
  }
  L.decorate = decorate;
  function blank(f) {
    if (!f.hasAttribute("data-lzi-ph")) { f.setAttribute("data-lzi-ph", f.getAttribute("placeholder") || ""); }
    f.value = ""; f.setAttribute("placeholder", phT());
    var te = f.id === "ed-title" && base && base["_c.title"], ot = te && String(te.orig || "").trim();
    if (ot) { var Tq = window.CuriI18n; f.setAttribute("placeholder", ot + " " + (Tq && Tq.t ? Tq.t("(sin traducir)") : "(sin traducir)")); }
  }
  function unPh(f) {
    if (!f.hasAttribute("data-lzi-ph")) { return; }
    var was = f.getAttribute("data-lzi-ph"); if (was) { f.setAttribute("placeholder", was); } else { f.removeAttribute("placeholder"); }
    f.removeAttribute("data-lzi-ph");
  }
  var tt = $("ed-title");
  if (tt) { tt.addEventListener("blur", function () { var te = cur && base && base["_c.title"]; if (te && !te.typed && (te.falta || te.emptied)) { sync(); if (te.falta) { tt.value = ""; tt.removeAttribute("data-lzi-typed"); blank(tt); } } }); }
  function onEntry(ev) {
    var f = ev.target; if (!cur || !f || !f.closest) { return; }
    if (f.nodeType !== 1) { f = f.parentElement; if (!f) { return; } }
    var m = f.closest("[data-lzi-f]");
    if (!m) { if (f.isContentEditable || f.tagName === "INPUT" || f.tagName === "TEXTAREA") { freeInput = true; } return; }
    var known = ev.type === "input", full = !known ? true : !!norm(m.isContentEditable ? m.textContent : m.value);
    m.setAttribute("data-lzi-typed", "");
    m.getAttribute("data-lzi-f").split(" ").forEach(function (k) { var e = base && base[k]; if (e) { e.typed = full; e.emptied = known && !full; } });
  }
  ["beforeinput", "input", "paste", "drop"].forEach(function (t) { document.addEventListener(t, onEntry, true); });
  function lockField(f) {
    if (f.hasAttribute("data-lzi-lock")) { return; }
    tipText();
    f.setAttribute("data-lzi-lock", f.hasAttribute("aria-disabled") ? f.getAttribute("aria-disabled") : "");
    f.setAttribute("aria-disabled", "true");
    var d = f.getAttribute("aria-describedby"); f.setAttribute("data-lzi-desc", d || ""); f.setAttribute("aria-describedby", (d ? d + " " : "") + "lzi-tip-t");
    if (!f.isContentEditable) { f.setAttribute("data-lzi-ro", f.readOnly ? "1" : ""); f.readOnly = true; }
  }
  function unlockField(f) {
    if (!f.hasAttribute("data-lzi-lock")) { return; }
    unlock(f);
  }
  function stripAnchor(f) {
    var w = f.isContentEditable && f.closest(".rtfield");
    if (w) { var c = f; while (c.parentElement && c.parentElement !== w) { c = c.parentElement; } return c; }
    return f;
  }
  var sid = 0;
  function cut400(t) { t = String(t == null ? "" : t).replace(/\s+/g, " ").trim(); return t.length > 400 ? t.slice(0, 399) + "…" : t; }
  function revOf(e) {
    var t = P().tr && P().tr[cur] && P().tr[cur][e.k];
    if (!t || !String(t.t || "").trim() || !norm(e.orig)) { return null; }
    return t.h === I.huella(e.orig, e.origRt, e.max) ? null : t;
  }
  function diffNodes(before, now, lang) {
    var a = String(before).split(/(\s+)/), b = String(now).split(/(\s+)/), i = 0, j = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) { i++; }
    while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) { j++; }
    var mid = b.slice(i, b.length - j).join("");
    var sp = h("span", { lang: lang, translate: "no" }, [b.slice(0, i).join("")]);
    if (mid) { sp.appendChild(h("b", { text: mid })); }
    sp.appendChild(document.createTextNode(b.slice(b.length - j).join("")));
    return sp;
  }
  function strip(es, f, cv) {
    var e = es[0], o = orig(), id = "lzi-o" + (++sid), txt = cut400(e.orig), rv = revOf(e), s;
    if (rv) {
      var ok = h("button", { type: "button", class: "lzi-keep lzi-still", text: "Sigue valiendo" });
      ok.addEventListener("click", function () { stillValid(es, f, cv); });
      var before = typeof rv.o === "string" && norm(rv.o) && norm(rv.o) !== norm(e.orig) ? cut400(rv.o) : null;
      var kids = before ? [h("b", { class: "lzi-rv-t", text: "Revisar: cambió el original" }),
        h("span", {}, [h("span", { class: "lzi-rv-l", text: "Antes:" }), " «", h("span", { lang: BCP[o], translate: "no", text: before }), punct("»")]),
        h("span", {}, [h("span", { class: "lzi-rv-l", text: "Ahora:" }), " «", diffNodes(before, txt, BCP[o]), punct("»")])]
        : [h("b", { class: "lzi-rv-t", text: "Revisar: comprueba la traducción" }),
        h("span", {}, ["Original: «", h("span", { lang: BCP[o], translate: "no", text: txt }), punct("»")])];
      s = h("div", { class: "lzi-orig lzi-rev", "data-k": e.k, "data-rev": "1" }, [h("div", { class: "lzi-rv-x", id: id }, kids), h("div", { class: "lzi-rv-b" }, [ok, h("span", { class: "lzi-rv-h", text: "o cambia la traducción aquí abajo" })])]);
    } else {
      var keep = h("button", { type: "button", class: "lzi-keep", text: "Dejar como el original" });
      keep.addEventListener("click", function () { if (cv) { cvDone(); } keepOriginal(es, f); });
      s = h("div", { class: "lzi-orig", "data-k": e.k }, [h("span", { id: id }, ["Original: «", h("span", { lang: BCP[o], translate: "no", text: txt }), punct("»")]), keep]);
    }
    addDesc(f, id);
    return s;
  }
  function stillValid(es, f, cv) {
    var p = P(), lang = cur; if (!lang) { return; }
    var fk = es[0].k;
    if (cv) { cvDone(); }
    H().step(function () { plain(function () { es.forEach(function (e) { I.accept(p, lang, e.k); }); }); E.dirty = true; });
    Array.prototype.forEach.call(document.querySelectorAll('.lzi-orig[data-k="' + fk + '"]'), function (x) { x.remove(); });
    refresh(); decorateSoon();
    setTimeout(function () { var n = f && document.contains(f) ? f : document.querySelector('[data-lzi-f~="' + fk + '"]'); if (n && n.getClientRects().length) { n.focus(); } }, 40);
    E.announce("Sigue valiendo: queda como «Listo».");
  }
  function addDesc(f, id) { var d = (f.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && !/^lzi-o\d+$/.test(x); }); d.unshift(id); f.setAttribute("aria-describedby", d.join(" ")); }
  function unDesc(f) { var d = (f.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && !/^lzi-o\d+$/.test(x); }); if (d.length) { f.setAttribute("aria-describedby", d.join(" ")); } else { f.removeAttribute("aria-describedby"); } }
  function keepOriginal(es, f) {
    var p = P(), lang = cur; if (!lang) { return; }
    var fid = f.id;
    H().step(function () {
      plain(function () { es.forEach(function (e) { I.set(p, lang, e.k, e.orig, e.origRt); e.shown = e.orig; e.shownRt = e.origRt; e.gone = false; }); });
      E.dirty = true;
    });
    E.redraw(); if (E.renderSlide) { E.renderSlide(); }
    if (CS.App && CS.App.refreshViews) { CS.App.refreshViews(); }
    refresh();
    setTimeout(function () { var n = fid && $(fid); if (!n) { n = document.querySelector('[data-lzi-f~="' + es[0].k + '"]'); } if (n) { n.focus(); } }, 30);
    E.announce("Queda como el original.");
  }

  var REGIONS = "#slides-col, #toolbar, #slidebar, #minibar, #props, #qeditor, #settings-form, #overlay .cell-add, #anim-pop";
  var OK_IDS = { "props-close": 1, "btn-opts": 1, "s-prev": 1, "s-next": 1, "set-title": 1, "set-cancel": 1, "btn-fold": 1, "col-resize": 1, "p-vchange": 1, "p-achange": 1, "p-fchange": 1, "p-apost": 1, "p-pickimg": 1, "lzi-add-b": 1, "lzi-new": 1, "set-lang": 1 };
  var OK_K = { pick: 1, alt: 1, enc: 1, pos: 1, flip: 1, "q-img": 1, "pz-img": 1, opts: 1, "lzi-more": 1, "lzi-back": 1 };
  var OK_SEL = ".thumb, .sec-tog, .ctx-fmt, .rtb, .rtb *, .imgpick, .imgpick *, .ip-cell, .ordsel, .ig-hit, .hs-pin, .st-hit, .cell-sel, .pback, .psec-tog, summary, [role=tab], .lzi-langs, .lzi-langs *, .lzi-orig, .lzi-orig *, .lzi-own, .lzi-own *, [id$=-vtt], .linkbtn[id^=p-tr], .md-btns button[id$=change], [id^=tk-f-], [id^=tk-p-], [id^=tk-ro-], [id^=tk-oi-], #tk-todo, #tk-probar, #tk-sube, .tka-an";
  var CTRL = "button, select, input, [role=checkbox], [role=radio], [role=switch], [role=button][tabindex]";
  function allowed(c) {
    if (c.id && OK_IDS[c.id]) { return true; }
    var k = c.getAttribute("data-k"); if (k && OK_K[k]) { return true; }
    if (c.tagName === "INPUT" && (!c.getAttribute("type") || /^(text|url|search)$/.test(c.type))) { return !c.closest("#settings-form") || c.id === "set-title"; }
    if (c.tagName === "TEXTAREA" || c.isContentEditable) { return true; }
    if (c.tagName === "INPUT" && c.type === "file") { return !c.closest("#settings-form"); }
    if (/^ip-.+-(remove|dec|fit)$/.test(c.id || "")) { return false; }
    if (c.closest(".tka-esc, .tka-capa, .tkel")) { return false; }
    if (c.matches(OK_SEL)) { return true; }
    if (((c.hasAttribute("aria-expanded") && !c.hasAttribute("aria-haspopup")) || c.getAttribute("aria-controls") === "props") && !/^(add-|btn-add|thumbs-add)/.test(c.id || "") && !c.closest("#insert-tools, #slides-col .dm-more")) { return true; }
    if (c.type === "submit" && c.closest("#settings-form")) { return true; }
    return false;
  }
  var lT = 0;
  function lockSoon() { cancelAnimationFrame(lT); lT = requestAnimationFrame(lockScan); }
  function lockScan() {
    var on = !!cur;
    document.body.classList.toggle("lzi-nomove", on);

    if (on) { tipText(); }
    Array.prototype.forEach.call(document.querySelectorAll("#slides-col .sec-tog"), function (t) {
      if (on && t.hasAttribute("title")) { t.setAttribute("data-lzi-title", t.getAttribute("title")); t.removeAttribute("title"); }
      else if (!on && t.hasAttribute("data-lzi-title")) { t.setAttribute("title", t.getAttribute("data-lzi-title")); t.removeAttribute("data-lzi-title"); }
    });
    if (!on) {
      Array.prototype.forEach.call(document.querySelectorAll("[data-lzi-lock]"), unlock);
      if (obs) { obs.takeRecords(); }
      return;
    }
    Array.prototype.forEach.call(document.querySelectorAll(REGIONS), function (r) {
      var cs = r.matches(CTRL) ? [r] : [];
      cs = cs.concat(Array.prototype.slice.call(r.querySelectorAll(CTRL)));
      cs.forEach(function (c) {
        if (c.hasAttribute("data-lzi-lock") || c.disabled || allowed(c) || c.closest(".menu-pop, dialog, #lzi-tip")) { return; }
        c.setAttribute("data-lzi-lock", c.hasAttribute("aria-disabled") ? c.getAttribute("aria-disabled") : "");
        c.setAttribute("aria-disabled", "true");
        var d = c.getAttribute("aria-describedby"); c.setAttribute("data-lzi-desc", d || "");
        c.setAttribute("aria-describedby", (d ? d + " " : "") + "lzi-tip-t");
        if (c.hasAttribute("title") && (c.getAttribute("aria-label") || c.textContent.trim())) { c.setAttribute("data-lzi-ti", c.getAttribute("title")); c.removeAttribute("title"); }
      });
    });
    if (obs) { obs.takeRecords(); }
  }
  function unlock(c) {
    if (c.hasAttribute("data-lzi-ro")) { c.readOnly = c.getAttribute("data-lzi-ro") === "1"; c.removeAttribute("data-lzi-ro"); }
    var was = c.getAttribute("data-lzi-lock"), d = c.getAttribute("data-lzi-desc");
    if (was) { c.setAttribute("aria-disabled", was); } else { c.removeAttribute("aria-disabled"); }
    if (d) { c.setAttribute("aria-describedby", d); } else { c.removeAttribute("aria-describedby"); }
    c.removeAttribute("data-lzi-lock"); c.removeAttribute("data-lzi-desc");
    if (c.hasAttribute("data-lzi-ti")) { if (!c.hasAttribute("title")) { c.setAttribute("title", c.getAttribute("data-lzi-ti")); } c.removeAttribute("data-lzi-ti"); }
  }
  L.lockScan = lockScan;
  var tip = null, tipFor = null, tipT = 0, quiet = null;
  function buildTip() {
    if (tip) { return tip; }
    var go = h("button", { type: "button", class: "lzi-tip-go", id: "lzi-tip-go" });
    tip = h("div", { class: "lzi-tip", id: "lzi-tip", role: "tooltip", hidden: "" }, [h("span", { id: "lzi-tip-t" }), go]);
    go.addEventListener("click", function () {
      var c = tipFor, cid = c && c.id, ck = c && c.getAttribute("data-k");
      hideTip(); L.setLang(null);
      setTimeout(function () {
        var n = c && document.contains(c) ? c : cid ? $(cid) : ck ? document.querySelector('[data-k="' + ck + '"]') : null;
        if (n && n.getClientRects().length) { n.focus(); }
      }, 30);
    });
    tip.addEventListener("pointerenter", function () { clearTimeout(tipT); });
    tip.addEventListener("pointerleave", function () { tipT = setTimeout(hideTip, 400); });
    tip.addEventListener("keydown", function (ev) {
      if (ev.key === "Tab") { var c0 = tipFor; if (c0 && document.contains(c0)) { ev.preventDefault(); hideTip(); quiet = c0; c0.focus(); } return; }
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); var c = tipFor; hideTip(); if (c && document.contains(c)) { quiet = c; c.focus(); } } });
    tip.addEventListener("focusout", function (ev) { if (!tip.contains(ev.relatedTarget) && ev.relatedTarget !== tipFor) { hideTip(); } });
    document.body.appendChild(tip);
    return tip;
  }
  function tipText() {
    buildTip();
    var o = P() ? orig() : "es", t = $("lzi-tip-t"), g = $("lzi-tip-go");
    t.textContent = ""; t.appendChild(document.createTextNode("La estructura se cambia en ")); t.appendChild(langSpan(o, SHORT[o])); t.appendChild(document.createTextNode(" y vale para todos los idiomas."));
    g.textContent = ""; g.appendChild(document.createTextNode("Ir a ")); g.appendChild(langSpan(o, SHORT[o]));
  }
  function showTip(c, focusIt) {
    if (!cur) { return; }
    tipText(); clearTimeout(tipT);
    tipFor = c; tip.hidden = false;
    var r = c.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = Math.max(8, Math.min(r.left, window.innerWidth - tw - 8)), y = r.top - th - 8;
    if (y < 8) { y = Math.min(window.innerHeight - th - 8, r.bottom + 8); }
    tip.style.left = x + "px"; tip.style.top = y + "px";
    if (focusIt) { $("lzi-tip-go").focus(); }
  }
  function hideTip() { clearTimeout(tipT); if (tip) { tip.hidden = true; } tipFor = null; }
  function lockedOf(t) { return t && t.closest ? t.closest("[data-lzi-lock]") : null; }
  document.addEventListener("click", function (ev) { var c = cur && lockedOf(ev.target); if (!c) { return; } ev.preventDefault(); ev.stopImmediatePropagation(); showTip(c, true); }, true);
  ["pointerdown", "mousedown", "dblclick", "beforeinput", "wheel"].forEach(function (t) {
    document.addEventListener(t, function (ev) { var c = cur && lockedOf(ev.target); if (!c) { return; } if (t === "wheel" && !(c.tagName === "INPUT" && /^(number|range)$/.test(c.type))) { return; }
      if (t === "pointerdown" || t === "mousedown") { if (c.tagName === "SELECT" || c.tagName === "INPUT") { ev.preventDefault(); } ev.stopImmediatePropagation(); if (t === "pointerdown") { showTip(c, false); } return; } ev.preventDefault(); ev.stopImmediatePropagation(); }, { capture: true, passive: false });
  });
  document.addEventListener("keydown", function (ev) {
    if (!cur) { return; }
    var c = lockedOf(ev.target);
    if (c) {
      if (ev.key === "Escape") { if (tip && !tip.hidden) { hideTip(); ev.stopPropagation(); } return; }
      if (ev.key === "Tab" || ev.key === "Shift") { return; }
      if (c.closest("#toolbar, #minibar") && /^(ArrowLeft|ArrowRight|Home|End)$/.test(ev.key)) { return; }
      ev.preventDefault(); ev.stopImmediatePropagation();
      if (ev.key === "Enter" || ev.key === " ") { showTip(c, true); }
      return;
    }
    var t = ev.target; if (!t || !t.closest || !t.closest("#overlay, #thumbs, #slides-col")) { return; }
    if (t.isContentEditable || t.tagName === "INPUT" || t.tagName === "TEXTAREA") { return; }
    var k = String(ev.key || "").toLowerCase(), mod = ev.ctrlKey || ev.metaKey;
    var hit = k === "delete" || k === "backspace" || (mod && !ev.altKey && /^[dvxc]$/.test(k)) || (ev.altKey && /^arrow(up|down)$/.test(k)) || k === "contextmenu" || (ev.shiftKey && k === "f10");
    if (!hit) { return; }
    ev.preventDefault(); ev.stopImmediatePropagation(); showTip(t, true);
  }, true);
  function freeSlide() { var p = P(); var s = p && p.slides[E.cur]; return !!(s && s.type !== "layout"); }
  var hold = null;
  document.addEventListener("pointerdown", function (ev) {
    hold = null;
    if (!cur || !freeSlide() || !ev.target.closest) { return; }
    var d = ev.target.closest("#overlay .el"); if (!d || (E.editing && E.editing.id === d.dataset.id)) { return; }
    if (ev.target.closest("[data-h]")) { ev.preventDefault(); ev.stopImmediatePropagation(); showTip(d, false); return; }
    hold = { x: ev.clientX, y: ev.clientY, d: d, shown: false };
  }, true);
  document.addEventListener("pointermove", function (ev) {
    if (!hold) { return; }
    if (!cur) { hold = null; return; }
    ev.stopImmediatePropagation();
    if (!hold.shown && Math.abs(ev.clientX - hold.x) + Math.abs(ev.clientY - hold.y) > 4) { hold.shown = true; showTip(hold.d, false); }
  }, true);
  ["pointerup", "pointercancel"].forEach(function (t) { document.addEventListener(t, function () { hold = null; }, true); });
  document.addEventListener("keydown", function (ev) {
    if (!cur || !freeSlide() || !/^Arrow(Up|Down|Left|Right)$/.test(ev.key) || ev.altKey || !ev.target.closest) { return; }
    var d = ev.target.closest("#overlay .el"); if (!d || ev.target.isContentEditable || (E.editing && E.editing.id === d.dataset.id)) { return; }
    ev.preventDefault(); ev.stopImmediatePropagation(); showTip(d, true);
  }, true);
  document.addEventListener("contextmenu", function (ev) { if (!cur || !ev.target.closest || !ev.target.closest("#slides-col, #overlay")) { return; } ev.preventDefault(); ev.stopImmediatePropagation(); showTip(ev.target.closest("button, [tabindex]") || ev.target, true); }, true);
  document.addEventListener("dragstart", function (ev) { if (!cur || !ev.target.closest || !ev.target.closest("#slides-col")) { return; } ev.preventDefault(); ev.stopImmediatePropagation(); }, true);
  document.addEventListener("focusin", function (ev) { var c = cur && lockedOf(ev.target); if (c && c === quiet) { quiet = null; return; } quiet = null; if (c) { showTip(c, false); } else if (tip && !tip.hidden && !tip.contains(ev.target)) { hideTip(); } });
  document.addEventListener("pointerover", function (ev) { var c = cur && lockedOf(ev.target); if (c && c !== tipFor) { showTip(c, false); } });
  document.addEventListener("pointerout", function (ev) { var c = cur && lockedOf(ev.target); if (c && c === tipFor && !(tip && tip.contains(ev.relatedTarget)) && !c.contains(ev.relatedTarget)) { clearTimeout(tipT); tipT = setTimeout(function () { if (document.activeElement !== c && !(tip && tip.contains(document.activeElement))) { hideTip(); } }, 400); } });

  var MKIND = { image: ["Imagen", "a"], imagetext: ["Imagen", "a"], video: ["Vídeo", "o"], audio: ["Audio", "o"], file: ["Archivo", "o"] };
  function mainMedia(el) {
    if (!mbase || !el) { return null; }
    var best = null;
    Object.keys(mbase).forEach(function (k) { var e = mbase[k]; if (e.o === el && /^(asset|media|page)$/.test(e.f) && !(e.cls === "imagen" && e.f !== "asset")) { if (!best || e.cls !== "subtitulos") { best = e; } } });
    return best;
  }
  function pickFor(el, e) {
    if (e.cls === "imagen") { CS.App.pickImage(el); return; }
    if (e.cls === "audio") { CS.Medios.pickAudio(el); return; }
    if (e.cls === "documento") { CS.Medios.pickFile(el); return; }
    if (CS.App.openVideo) { CS.App.openVideo(el); }
  }
  L.barItems = function (c, out, btn, sep) {
    if (!cur || !c || !c.el || !MKIND[c.el.kind]) { return; }
    var e = mainMedia(c.el); if (!e) { return; }
    var mk = MKIND[c.el.kind], l = cur, el = c.el;
    if (out.length) { out.push(sep()); }
    var more = btn("lzi-more", ["⋯"], { label: "Más opciones", popup: true, on: function (b) {
      CS.contextMenu([{ label: "Usar otr" + mk[1] + " solo en " + SHORT[l] + "…", on: function () { pending = { k: e.k }; pickFor(el, e); } }], b, null, "Más opciones de " + (mk[1] === "a" ? "la " : "el ") + mk[0].toLowerCase());
    } });
    more.title = "Más opciones";
    out.push(more);
    if (e.own) {
      var backB = btn("lzi-back", ["Volver a la del original"], { on: function () { backToOriginal(e); } });
      if (mk[1] === "o") { backB.textContent = "Volver al del original"; }
      out.push(h("span", { class: "lzi-own" }, [mk[0] + " propi" + mk[1] + " de ", langSpan(l, SHORT[l])]));
      out.push(backB);
    }
  };
  function backToOriginal(e) {
    var p = P(), l = cur; if (!l) { return; }
    H().step(function () {
      restoreCanon(e); I.clearMedia(p, l, e.k); e.own = false; e.shown = e.orig; E.dirty = true;
      var pa = e.prevAlt, te = pa && base && base[pa.k]; e.prevAlt = null;
      if (te && te.falta && I.set(p, l, pa.k, pa.t)) { te.falta = false; te.shown = pa.t; put(te); }
    });
    E.touch(); E.showImages(); E.redraw(); E.renderOverlayOnly(); E.renderProps();
    if (CS.Barra) { CS.Barra.render(); CS.Barra.focusKey("lzi-more"); }
    refreshSoon();
    E.announce("Vuelve a ser la del original.");
  }

  var obs = null, edRoot = $("editor");
  if (edRoot && window.MutationObserver) {
    obs = new MutationObserver(function (ms) {
      if (!cur) { return; }
      var own = ms.every(function (m) { return Array.prototype.every.call(m.addedNodes, function (n) { return n.nodeType !== 1 || (n.classList && (n.classList.contains("lzi-orig") || n.classList.contains("lzi-dot"))); }) && !m.removedNodes.length; });
      if (own) { return; }
      lockSoon(); decorateSoon();
    });
    obs.observe(edRoot, { childList: true, subtree: true });
  }
  document.addEventListener("focusin", function () { if (cur) { decorateSoon(); } });

  function entryOf(obj, key) {
    if (!cur || susp || !base || !obj) { return null; }
    var hit = null; Object.keys(base).some(function (k) { var e = base[k]; if (e.o === obj && e.f === key) { hit = e; return true; } return false; });
    return hit;
  }
  var usedF = 0;
  function tagFrom(el, v) { var e = reads.length ? reads[reads.length - 1] : null; if (e && e.rs > usedF && String(e.val == null ? "" : e.val) === v) { usedF = e.rs; el.setAttribute("data-lzi-f", e.k); e.mapped = true; } }
  function langOf(e) { var t = P().tr && P().tr[cur] && P().tr[cur][e.k]; return BCP[!e.falta && t && String(t.t || "").trim() ? cur : orig()]; }
  CS.hHook = function (el, tag, attrs) {
    if (!cur || susp || !base) { return; }
    if (attrs && attrs.translate === "no" && attrs.text != null && tag !== "input" && tag !== "textarea") { var r = reads.length ? reads[reads.length - 1] : null; if (r && r.rs > usedRs && norm(attrs.text)) { usedRs = r.rs; el.setAttribute("lang", langOf(r)); } return; }
    if (tag !== "input" && tag !== "textarea") { return; }
    if (tag === "input" && attrs && attrs.type && attrs.type !== "text") { return; }
    if (attrs && attrs.value != null) { tagFrom(el, String(attrs.value)); return; }
    var d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value"); if (!d || !d.set) { return; }
    Object.defineProperty(el, "value", { configurable: true, enumerable: true, get: function () { return d.get.call(this); },
      set: function (v) { delete this.value; d.set.call(this, v); if (!this.hasAttribute("data-lzi-f") && (this.tagName === "TEXTAREA" || this.type === "text")) { tagFrom(this, String(v == null ? "" : v)); } } });
  };
  if (CS.RichEdit && CS.RichEdit.field) {
    var field0 = CS.RichEdit.field;
    CS.RichEdit.field = function (o) {
      var e = o && entryOf(o.obj, o.key);
      if (!e) { return field0.apply(this, arguments); }
      var f;
      if (e.falta && val(e) === e.orig) {
        var real = o.obj, key = o.key, tmp = {}; quiet++; Object.keys(real).forEach(function (x) { tmp[x] = real[x]; }); quiet--; tmp[key] = ""; delete tmp[key + "Rt"];
        f = field0.call(this, Object.assign({}, o, { obj: tmp, ph: phT(), onChange: function (rt) {
          real[key] = tmp[key]; if (has(tmp, key + "Rt")) { real[key + "Rt"] = tmp[key + "Rt"]; } else { delete real[key + "Rt"]; }
          if (o.onChange) { o.onChange(rt); }
        } }));
      } else { f = field0.apply(this, arguments); }
      var ce = f && f.rte && f.rte.ed;
      if (ce) { ce.setAttribute("data-lzi-f", e.k); if (e.falta) { ce.classList.add("lzi-pend"); } e.mapped = true; }
      return f;
    };
  }
  if (CS.contextMenu) {
    var cm0 = CS.contextMenu;
    CS.contextMenu = function () {
      var got = reads.slice(), r = cm0.apply(this, arguments);
      if (cur && !susp && base && got.length) {
        var lastRs = 0;
        Array.prototype.forEach.call(document.querySelectorAll(".ctxmenu [role=menuitem] > span:first-child"), function (sp) {
          var t = sp.textContent, m = /«([^«»]+)»/.exec(t); if (!m) { return; }
          var cand = got.filter(function (g) { return norm(g.val) === norm(m[1]); });
          if (!cand.length) { return; }
          var e = cand.every(function (g) { return langOf(g) === langOf(cand[0]); }) ? cand[cand.length - 1]
            : (cand.filter(function (g) { return g.rs > lastRs; })[0] || cand[cand.length - 1]);
          lastRs = e.rs;
          sp.textContent = ""; sp.appendChild(document.createTextNode(t.slice(0, m.index + 1))); sp.appendChild(h("span", { lang: langOf(e), translate: "no", text: m[1] })); sp.appendChild(document.createTextNode(t.slice(m.index + 1 + m[1].length)));
        });
      }
      return r;
    };
  }
  if (CS.RichEdit && CS.RichEdit.inplace) {
    var inplace0 = CS.RichEdit.inplace, RTx = function () { return window.CurioseaScorm && window.CurioseaScorm.RT; };
    CS.RichEdit.inplace = function (o) {
      var hit = null;
      if (cur && !susp && base && o && RTx()) { for (var i = reads.length - 1; i >= 0 && !hit; i--) { if (reads[i].si === E.cur) { hit = reads[i]; } } }
      if (!hit) { return inplace0.apply(this, arguments); }
      var empty = hit.falta && val(hit) === hit.orig;
      var ed = inplace0.call(this, empty ? Object.assign({}, o, { rt: RTx().fromPlain("") }) : o);
      hit.mapped = true;
      var ce = ed && ed.ed; if (ce) { ce.setAttribute("data-lzi-f", hit.k); ce.setAttribute("lang", BCP[cur]); if (empty) { ce.setAttribute("data-ph", phT()); ce.classList.add("empty"); } }
      if (ce && ed) {
        var hk = hit; requestAnimationFrame(function () { if (cur && document.contains(ce)) { showCv(hk, ce); } });
        if (typeof ed.destroy === "function") { var d0 = ed.destroy; ed.destroy = function () { if (cvEd === ce && !(cv && cv.contains(document.activeElement))) { hideCv(); } return d0.apply(this, arguments); }; }
      }
      return ed;
    };
  }
  var cv = null, cvEd = null, cvEl = null;
  function cvPlace() {
    if (!cv || !cvEd || !document.contains(cvEd)) { return; }
    var r = cvEd.getBoundingClientRect(), bd = band && !band.hidden ? band.getBoundingClientRect().bottom : 0;
    var w = Math.min(Math.max(r.width, 320), 560, window.innerWidth - 16);
    cv.style.width = w + "px";
    var hh = cv.offsetHeight, top = r.top - hh - 8;
    if (top < bd + 4) { top = Math.min(r.bottom + 8, window.innerHeight - hh - 8); }
    cv.style.top = Math.max(4, top) + "px";
    cv.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + "px";
  }
  function showCv(e, ce) {
    hideCv();
    if (!e || !norm(e.orig)) { return; }
    cvEd = ce; cvEl = E.rtEditing ? { id: E.rtEditing.id, cell: E.rtEditing.cell } : null;
    cv = h("div", { class: "lzi-cv", id: "lzi-cv" }, [strip([e], ce, true)]);
    cv.addEventListener("pointerdown", function (ev) { if (ev.target.closest("button")) { ev.preventDefault(); } });
    cv.addEventListener("mousedown", function (ev) { if (ev.target.closest("button")) { ev.preventDefault(); } });
    cv.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" || ev.key === "Tab") { ev.preventDefault(); ev.stopPropagation(); cvBack(); }
    });
    document.body.appendChild(cv);
    cvPlace();
  }
  function cvBack() {
    var ce = cvEd, el = cvEl; hideCv();
    if (ce && document.contains(ce)) { ce.focus(); return; }
    var d = el && $("overlay") ? (el.cell != null ? $("overlay").querySelector('[data-cell="' + el.cell + '"] .cell-sel') : $("overlay").querySelector('[data-id="' + el.id + '"]')) : null;
    if (d) { d.focus(); }
  }
  function cvDone() { var keep = cvEd; hideCv(); if (E.rtEditing && E.finishEditing) { E.finishEditing(true); } return keep; }
  function hideCv() { if (cv) { cv.remove(); } cv = null; cvEd = null; }
  L.hideCv = hideCv;
  document.addEventListener("keydown", function (ev) {
    if (!cv || ev.target !== cvEd || ev.key !== "Tab" || !ev.shiftKey) { return; }
    var b = cv.querySelector("button"); if (!b) { return; }
    ev.preventDefault(); ev.stopImmediatePropagation(); b.focus();
  }, true);
  document.addEventListener("focusin", function (ev) { if (cv && !cv.contains(ev.target) && ev.target !== cvEd) { hideCv(); } });
  window.addEventListener("resize", cvPlace);
  document.addEventListener("scroll", cvPlace, true);

  paintBand();
})();
