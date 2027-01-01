(function () {
  "use strict";
  if (typeof document === "undefined") { if (typeof module === "object") { module.exports = { makeTr: makeTr }; } return; }
  var doc = document, html = doc.documentElement;
  var PERMITIDOS = ["es", "en", "pt", "fr"], ACTIVOS = ["es", "en", "pt", "fr"];
  var LANG = (function () { var m = /^([a-z]{2})(?:-|$)/i.exec(html.lang || ""), l = m ? m[1].toLowerCase() : "es"; return PERMITIDOS.indexOf(l) >= 0 ? l : "es"; })();
  (function migrar() {
    var L = ["idioma", "animaciones", "aviso-idioma-en", "aviso-idioma-es", "descarga-aviso", "ayuda-lado", "ayuda-recorrido", "copia-auto", "copia-aviso", "copia-descarga", "columna", ".maquetas", ".nps"];
    function mv(st, k) {
      var sep = k.charAt(0) === "." ? "" : "-", o = "curiosea" + sep + k, n = "lienzoo" + sep + k;
      try { var v = st.getItem(o); if (v != null) { if (st.getItem(n) == null) { st.setItem(n, v); } st.removeItem(o); } } catch (e) {  }
    }
    try { L.forEach(function (k) { mv(window.localStorage, k); }); } catch (e) {  }
    try { mv(window.sessionStorage, "cambio-idioma"); } catch (e) {  }
  })();
  var K = { lang: "lienzoo-idioma", anim: "lienzoo-animaciones", modo: "lienzoo-modo", note: "lienzoo-aviso-idioma", sw: "lienzoo-cambio-idioma" };
  var URLS = { es: "/", en: "/en/", pt: "/pt/", fr: "/fr/" };
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) { window.localStorage.removeItem(k); } else { window.localStorage.setItem(k, v); } return true; } catch (e) { return false; } }
  function sget(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null) { window.sessionStorage.removeItem(k); } else { window.sessionStorage.setItem(k, v); } } catch (e) {  } }

  function allowed(l) { return PERMITIDOS.indexOf(l) >= 0; }
  function active(l) { return ACTIVOS.indexOf(l) >= 0; }
  var I = window.CuriI18n = { lang: LANG, urls: URLS, keys: K, get: get, set: set, langs: PERMITIDOS.slice(), active: active };

  var animMem = null;
  function animPref() { return animMem != null ? animMem : get(K.anim) === "reduce" ? "reduce" : "system"; }
  function applyAnim() { html.classList.toggle("anim-reduce", animPref() === "reduce"); }
  applyAnim();
  var modoMem = null;
  function modoPref() { return modoMem != null ? modoMem : get(K.modo) === "noche" ? "noche" : "claro"; }
  function applyModo() { html.classList.toggle("noche", modoPref() === "noche"); }
  applyModo();
  I.reducedMotion = function () { return animPref() === "reduce" || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); };

  var PCT = /(\d)[ \u00a0]%(?!\w)/g;
  function makeTr(D) {
    var exact = null, low = null, quoted = null, pats = [], frags = [], fragsQ = [], cache = new Map(), nounRe = null;
    if (D) {
      exact = new Map(Object.keys(D.exact || {}).map(function (k) { return [k, D.exact[k]]; }));
      if (D.nouns) { nounRe = new RegExp("(\\d+)\\s(" + Object.keys(D.nouns).sort(function (a, b) { return b.length - a.length; }).join("|") + ")(?!\\p{L})", "gu"); }
      low = new Map(); exact.forEach(function (v, k) { var lk = k.toLowerCase(); if (!low.has(lk)) { low.set(lk, v); } });
      quoted = new Set(); Object.keys(D.exact || {}).concat((D.frags || []).map(function (f) { return f[0]; })).forEach(function (k) { var re = /«([^»]+)»/g, mq; while ((mq = re.exec(k))) { quoted.add(mq[1]); } });
      (D.quoted || []).forEach(function (q) { quoted.add(q); });
      pats = D.patterns || [];
      var fl = [];
      (D.frags || []).forEach(function (f) {
        var a0 = f[0].replace(/«$/, "").replace(/^»/, ""), b0 = f[1].replace(/«$/, "").replace(/^»/, "");
        var nl = (a0.match(/\p{L}/gu) || []).length;
        if (nl < 5 || (!/\S\s+\S/.test(a0.trim()) && nl < 12)) { return; }
        fl.push([a0, b0]);
        var a1 = a0.replace(/^[\s.,;:)·]+/, ""), b1 = b0.replace(/^[\s.,;:)·]+/, "");
        if (a1 !== a0 && a1.length >= 5) { fl.push([a1, b1]); }
      });
      frags = fl
        .sort(function (a, b) { return b[0].length - a[0].length; }).map(fragRe);
      fragsQ = frags.filter(function (f) { return /«[^»]*»/.test(f[2]); });
      frags = frags.filter(function (f) { return !/«[^»]*»/.test(f[2]); });
    }
    function fragRe(f) {
        var e = f[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        try { return [new RegExp((/^[\p{L}]/u.test(f[0]) ? "(?<!\\p{L})" : "") + e + (/[\p{L}]$/u.test(f[0]) ? "(?!\\p{L})" : ""), "gu"), f[1], f[0]]; } catch (err) { return [new RegExp(e, "g"), f[1], f[0]]; }
    }
    function tr(s) {
      if (!D || s == null) { return s; }
      var str = String(s);
      if (!/[A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]/.test(str)) { return D.pct ? str.replace(PCT, "$1%") : str; }
      var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(str), a = m[1], core = m[2], z = m[3];
      if (!core) { return str; }
      if (cache.has(core)) { return a + cache.get(core) + z; }
      var out = one(core); if (D.pct && out !== core) { out = out.replace(PCT, "$1%"); }
      if (cache.size > 20000) { cache.clear(); }
      cache.set(core, out);
      return a + out + z;
    }
    function lookup(x) {
      var t = exact.get(x);
      if (t != null) { return t; }
      t = low.get(x.toLowerCase());
      if (t != null) { return /^[a-záéíóúñü]/.test(x) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
      if (!/[.:…]$/.test(x)) { t = exact.get(x + "."); if (t != null) { return t.replace(/\.$/, ""); } }
      else if (/[^.]\.$/.test(x)) { t = exact.get(x.slice(0, -1)); if (t == null) { t = low.get(x.slice(0, -1).toLowerCase()); } if (t != null) { return t + "."; } }
      return null;
    }
    function pat(x, gen) {
      for (var i = 0; i < pats.length; i++) {
        if (!gen && pats[i][2] === "gen") { continue; }
        var re = pats[i][0];
        re.lastIndex = 0;
        if (re.test(x)) { re.lastIndex = 0; return x.replace(re, function () { var g = arguments; return pats[i][1].replace(/([$%])(\d)/g, function (z, k, n) { var v = g[+n]; return v == null ? "" : k === "%" ? v : tr(v); }); }); }
      }
      return null;
    }
    var SENT = /(\.\s+|;\s+|\?\s+|!\s+)/, SEP = /(«[^»]*»|\s*[()]\s*|:\s+|\s+·\s+|,\s+|\s+—\s+)/;
    function pieces(str, re, gen) {
      var parts = str.split(re), ch = false;
      for (var p = 0; p < parts.length; p++) {
        var seg = parts[p];
        if (!seg || !/[A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]/.test(seg)) { continue; }
        var q = /^«([^»]*)»$/.exec(seg);
        if (q) { var qi = quoted.has(q[1]) && exact.has(q[1]) ? exact.get(q[1]) : null; if (qi != null) { parts[p] = "«" + qi + "»"; ch = true; } continue; }
        if (p % 2) { continue; }
        var mm = /^(\s*)([\s\S]*?)(\s*)$/.exec(seg), e2 = lookup(mm[2]);
        if (e2 == null) { e2 = pat(mm[2], gen); }
        if (e2 != null) { parts[p] = mm[1] + e2 + mm[3]; ch = true; }
      }
      return ch ? parts.join("") : null;
    }
    function one(core) {
      var c2 = core.replace(/[^\S\u00a0\u202f]+/g, " "), t = lookup(core)   , changed = false, r;
      if (t == null && c2 !== core) { t = lookup(c2); }
      if (t == null) { t = pat(c2); }
      if (t != null) { return t; }
      if ((r = pieces(c2, SENT, false)) != null) { c2 = r; changed = true; }
      if (frags.length) {
        for (var f0 = 0; f0 < fragsQ.length; f0++) { fragsQ[f0][0].lastIndex = 0; if (fragsQ[f0][0].test(c2)) { fragsQ[f0][0].lastIndex = 0; c2 = c2.replace(fragsQ[f0][0], function () { return fragsQ[f0][1]; }); changed = true; } }
        var pp = c2.split(/(«[^»]*»)/);
        for (var k = 0; k < pp.length; k += 2) {
          var sg = pp[k];
          if (!sg) { continue; }
          for (var f = 0; f < frags.length; f++) { frags[f][0].lastIndex = 0; if (frags[f][0].test(sg)) { frags[f][0].lastIndex = 0; sg = sg.replace(frags[f][0], function () { return frags[f][1]; }); changed = true; } }
          pp[k] = sg;
        }
        c2 = pp.join("");
      }
      var ss = c2.split(SENT), sch = false;
      for (var j = 0; j < ss.length; j += 2) {
        if (!ss[j]) { continue; }
        var g = pat(ss[j], true);
        if (g != null && g !== ss[j]) { ss[j] = g; sch = true; } else if ((r = pieces(ss[j], SEP, true)) != null) { ss[j] = r; sch = true; }
      }
      if (sch) { c2 = ss.join(""); changed = true; }
      r = c2; (D.post || [[/\blas (\d+) preguntas\b/g, "all $1 questions"], [/(\d+) de (\d+)(?!\p{L})/gu, "$1 of $2"]]).forEach(function (q) { q[0].lastIndex = 0; r = r.replace(q[0], q[1]); }); if (r !== c2) { c2 = r; changed = true; }
      if (nounRe) { r = c2.replace(nounRe, function (z, n, w) { return n + " " + D.nouns[w.toLowerCase()]; }); if (r !== c2) { c2 = r; changed = true; } }
      return changed ? c2 : core;
    }
    tr.exactOf = function (x) { return exact ? (exact.has(x) ? exact.get(x) : null) : null; };
    return tr;
  }
  var DICTS = { en: "CuriI18nEN", pt: "CuriI18nPT", fr: "CuriI18nFR" };
  var D = DICTS[LANG] ? window[DICTS[LANG]] || null : null, tr0 = D ? makeTr(D) : function (x) { return x; };
  I.dict = D;
  var OPEN = "\u2068\u2060", CLOSE = "\u2060\u2069";
  var ISO = /\u2068\u2060([\s\S]*?)\u2060\u2069/g;
  var ISOX = /\u2068\u2060|\u2060\u2069/g;
  function hasIso(v) { ISOX.lastIndex = 0; var r = ISOX.test(v); ISOX.lastIndex = 0; return r; }
  function noIso(v) { return String(v).replace(ISOX, ""); }
  I.noIso = noIso;
  I.au = function (x) { x = x == null ? "" : noIso(x); return D && x ? OPEN + x + CLOSE : x; };
  doc.addEventListener("copy", onCopy, true); doc.addEventListener("cut", onCopy, true);
  function onCopy(e) {
    var t = e.target, ed = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA");
    var sel = ed ? t.value.slice(t.selectionStart, t.selectionEnd) : String(window.getSelection ? window.getSelection() : "");
    if (!hasIso(sel) || !e.clipboardData) { return; }
    e.clipboardData.setData("text/plain", noIso(sel));
    e.preventDefault();
    if (e.type !== "cut") { return; }
    if (ed && !t.readOnly) { var a = t.selectionStart; t.setRangeText("", a, t.selectionEnd, "end"); t.dispatchEvent(new Event("input", { bubbles: true })); }
    else if (!ed && t && t.closest) { var box = t.closest("[contenteditable]"); if (box && box.isContentEditable) { box.dispatchEvent(new CustomEvent("curi-cut")); } }
  }
  doc.addEventListener("input", function (e) {
    var t = e.target;
    if (!t) { return; }
    if ((t.tagName === "INPUT" || t.tagName === "TEXTAREA") && typeof t.value === "string" && hasIso(t.value)) {
      var pos = t.selectionStart, before = noIso(t.value.slice(0, pos || 0)).length;
      t.value = noIso(t.value);
      try { t.setSelectionRange(before, before); } catch (err) {  }
    } else if (t.isContentEditable && hasIso(t.textContent)) {
      var w = doc.createTreeWalker(t, 4), n; while ((n = w.nextNode())) { if (hasIso(n.nodeValue)) { n.nodeValue = noIso(n.nodeValue); } }
    }
  }, true);
  function comillas(v, q) {
    if (!/[«»]/.test(v)) { return v; }
    var o = "", d = 0;
    for (var i = 0; i < v.length; i++) {
      var c = v.charAt(i);
      if (c === "«" || c === "\u201c") { o += d ? q[2] : q[0]; d++; }
      else if ((c === "»" || c === "\u201d") && d > 0) { d--; o += d ? q[3] : q[1]; }
      else { o += c === "»" ? q[1] : c; }
    }
    return o;
  }
  I.comillas = comillas;
  var trCache = new Map(), trOut = new Set();
  function tr(s) {
    if (!D || s == null) { return s; }
    var str = String(s);
    if (trCache.has(str)) { return trCache.get(str); }
    if (trOut.has(str)) { return str; }
    var masks = [], m = str.indexOf(OPEN) < 0 ? str : str.replace(ISO, function (z, a) { masks.push(a); return "\uE000" + (masks.length - 1) + "\uE001"; });
    var out = /^[\s\uE000-\uE001\d]*$/.test(m.replace(/\uE000\d+\uE001/g, "")) ? m : tr0(m);
    if (D.q) { out = comillas(out, D.q); }
    if (masks.length) { out = out.replace(/\uE000(\d+)\uE001/g, function (z, n) { return OPEN + masks[+n] + CLOSE; }); }
    if (trCache.size > 20000) { trCache = new Map(); trOut = new Set(); }
    trCache.set(str, out);
    if (out !== str) { trOut.add(out); }
    return out;
  }

  I.t = function (s) { return LANG === "es" ? s : tr(s); };
  I.tc = function (ctx, s) { if (LANG === "es" || !D) { return s; } var c = D.ctx && Object.prototype.hasOwnProperty.call(D.ctx, ctx) ? D.ctx[ctx] : null; return c && Object.prototype.hasOwnProperty.call(c, s) ? c[s] : tr(s); };
  I.tr = tr;

  var ATTRS = ["aria-label", "title", "placeholder", "alt", "aria-description", "aria-roledescription", "aria-valuetext", "label", "data-s", "data-tip", "data-ph", "data-label", "data-empty"];
  var SKIP = "#slidecanvas, #rt-layer .rte, [contenteditable], textarea, script, style, code, [translate=no], .notr, [data-autor], body [lang]";
  function skipped(el) { return !!(el && el.closest && el.closest(SKIP)); }
  var FIELD_ATTRS = ["placeholder", "aria-label", "title", "aria-description"];
  function fieldAttrs(el) {
    if (!el || (el.tagName !== "TEXTAREA" && !el.isContentEditable) || (el.parentNode && skipped(el.parentNode))) { return; }
    for (var i = 0; i < FIELD_ATTRS.length; i++) { var v = el.getAttribute(FIELD_ATTRS[i]); if (v) { var t = tr(v); if (t !== v) { el.setAttribute(FIELD_ATTRS[i], t); } } }
  }
  function doText(n) {
    var v = n.nodeValue;
    if (!v || !/[A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]/.test(v) && !(D.pct && /\d[ \u00a0]%/.test(v))) { return; }
    var p = n.parentNode;
    if (!p || p.nodeType !== 1 || skipped(p)) { return; }
    var t = tr(v);
    if (t !== v) { n.nodeValue = t; }
  }
  function doAttrs(el) {
    if (el.nodeType !== 1 || skipped(el)) { return; }
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (v) { var t = tr(v); if (t !== v) { el.setAttribute(a, t); } }
    }
    if (el.tagName === "A") { var hr = el.getAttribute("href"); if (hr && /^ayuda\//.test(hr)) { el.setAttribute("href", helpHref(hr)); } }
    if (el.tagName === "INPUT" && (el.type === "button" || el.type === "submit") && el.value) { var tv = tr(el.value); if (tv !== el.value) { el.value = tv; } }
  }
  function walk(root) {
    if (!root) { return; }
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) { return; }
    if (root.nodeType === 1) { if (skipped(root)) { fieldAttrs(root); return; } doAttrs(root); }
    var w = doc.createTreeWalker(root, 5 , { acceptNode: function (n) { if (n.nodeType === 1 && n.matches(SKIP)) { fieldAttrs(n); return 2; } return 1; } });
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) { doText(n); } else { doAttrs(n); } }
  }
  I.translateTree = walk;
  function helpHref(h) {
    var H = D && D.help; if (!H) { return h; }
    var m = /^ayuda\/([a-z0-9-]+)?\/?(?:#([a-z0-9-]+))?/.exec(h), sl = m && m[1] ? H.slugs[m[1]] : "";
    var an = sl && m[2] && H.anchors ? H.anchors[m[1] + "#" + m[2]] : "";
    return H.base + (sl ? sl + "/" : "") + (an ? "#" + an : "");
  }
  I.helpHref = helpHref;
  var obs = null;
  function startObserver() {
    if (!D || obs || typeof MutationObserver !== "function") { return; }
    obs = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "childList") { for (var j = 0; j < r.addedNodes.length; j++) { walk(r.addedNodes[j]); } }
        else if (r.type === "characterData") { doText(r.target); }
        else if (r.type === "attributes") { var el = r.target, v = el.getAttribute(r.attributeName); if (v && skipped(el)) { if (FIELD_ATTRS.indexOf(r.attributeName) >= 0) { fieldAttrs(el); } } else if (v) { var t = tr(v); if (t !== v) { el.setAttribute(r.attributeName, t); } } }
      }
      obs.takeRecords();
    });
    obs.observe(html, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (D) {
    if (doc.title) { doc.title = tr(doc.title); }
    if (doc.readyState === "loading") { doc.addEventListener("DOMContentLoaded", function () { walk(doc.body); startObserver(); }); }
    else { walk(doc.body); startObserver(); }
  }

  function $(id) { return doc.getElementById(id); }
  function editorCourse() { return window.CS && window.CS.Editor && window.CS.Editor.project ? window.CS.Editor : null; }
  I.go = function (to) {
    to = allowed(to) && active(to) ? to : "es";
    set(K.lang, to);
    if (to === LANG) { return; }
    var url = URLS[to] + (location.hash || "");
    var ed = editorCourse(), AS = window.CS && window.CS.Autosave;
    if (!ed) { location.href = url; return; }
    if (AS && AS.enabled && AS.enabled()) {
      var wasDirty = ed.dirty, F = window.CS.Carpeta;
      Promise.resolve(F && F.active() ? F.beforeSwitch() : true).then(function () { return AS.saveNow(); }).then(function (ok) {
        if (!ok) { leaveAsk(url); return; }
        sset(K.sw, wasDirty ? "dirty" : "clean");
        ed.dirty = false;
        location.href = url;
      });
      return;
    }
    leaveAsk(url);
  };
  function leaveAsk(url) {
    var App = window.CS && window.CS.App;
    if (!App || !App.message) { location.href = url; return; }
    App.message(I.t("¿Cambiar el idioma ahora?"), [I.t("Se cierra el editor y se abre la herramienta en el otro idioma. Este navegador no tiene copia automática de tu curso: guarda una copia antes («Guardar copia») si no quieres perder cambios.")],
      [{ label: I.t("Cancelar"), ghost: true, on: function () { var s = $("pref-lang"); if (s) { s.value = LANG; } set(K.lang, LANG); } },
       { label: I.t("Cambiar sin guardar copia"), danger: true, on: function () { var ed = editorCourse(); if (ed) { ed.dirty = false; } location.href = url; } }], false, true);
  }
  I.switching = function () { var v = sget(K.sw); sset(K.sw, null); return v; };

  var prefsBtn = null, dlg = null;
  function openPrefs() {
    dlg = $("dlg-prefs"); if (!dlg) { return; }
    $("pref-lang").value = LANG;
    [].forEach.call($("pref-lang").options, function (o) { o.disabled = !active(o.value); });
    $("pref-anim").value = animPref();
    if ($("pref-modo")) { $("pref-modo").value = modoPref(); }
    if (!dlg.open) { dlg.showModal(); }
    $("pref-lang").focus();
  }
  function closePrefs() { if (dlg && dlg.open) { dlg.close(); } }
  function wire() {
    prefsBtn = $("btn-prefs"); dlg = $("dlg-prefs");
    if (!prefsBtn || !dlg) { note(); return; }
    prefsBtn.addEventListener("click", openPrefs);
    $("prefs-close").addEventListener("click", closePrefs);
    dlg.addEventListener("close", function () { if (prefsBtn && doc.contains(prefsBtn) && !prefsBtn.closest("[hidden]")) { prefsBtn.focus(); } });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) { var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { closePrefs(); } } });
    $("pref-anim").addEventListener("change", function () {
      var v = this.value === "reduce" ? "reduce" : null;
      animMem = v || "system"; set(K.anim, v); applyAnim();
      var App = window.CS && window.CS.Editor; if (App && App.announce) { App.announce(v ? I.t("Animaciones reducidas.") : I.t("Animaciones como en tu sistema.")); }
    });
    if ($("pref-modo")) {
      $("pref-modo").addEventListener("change", function () {
        var v = this.value === "noche" ? "noche" : "claro";
        modoMem = v; set(K.modo, v === "noche" ? "noche" : null); applyModo();
        var App = window.CS && window.CS.Editor; if (App && App.announce) { App.announce(v === "noche" ? I.t("Aspecto Noche.") : I.t("Aspecto claro.")); }
      });
    }
    $("pref-lang").addEventListener("change", function () { I.go(this.value); });
    [].forEach.call(doc.querySelectorAll("a.lang-link[hreflang]"), function (a) { a.addEventListener("click", function () { set(K.lang, a.getAttribute("hreflang")); }); });
    note();
  }

  function wantsOther() {
    var pref = get(K.lang);
    if (allowed(pref)) { return pref !== LANG && active(pref) ? pref : null; }
    if (LANG === "es") {
      var langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]).map(function (x) { return String(x).toLowerCase(); });
      var firstEs = langs.findIndex(function (x) { return /^es\b/.test(x); }), best = null, bi = -1;
      ACTIVOS.forEach(function (l) { if (l === "es") { return; } var i = langs.findIndex(function (x) { return new RegExp("^" + l + "\\b").test(x); }); if (i >= 0 && (bi < 0 || i < bi)) { best = l; bi = i; } });
      if (best && (firstEs < 0 || bi < firstEs)) { return best; }
    }
    return null;
  }
  var NOTE_EN = { "Idioma": "Language", "Disponible en inglés": "Available in English", "Abrir la versión en inglés": "Open the English version", "Cerrar": "Close" };
  I.NOTE_EN = NOTE_EN;
  var NOTES = { en: NOTE_EN,
    pt: { "Idioma": "Idioma", "Disponible en portugués": "Disponível em português", "Abrir la versión en portugués": "Abrir a versão em português", "Cerrar": "Fechar" },
    fr: { "Idioma": "Langue", "Disponible en francés": "Disponible en français", "Abrir la versión en francés": "Ouvrir la version française", "Cerrar": "Fermer" } };
  var NOMBRE_ES = { es: "español", en: "inglés", pt: "portugués", fr: "francés" };
  I.NOTES = NOTES;
  function note() {
    var other = wantsOther(), land = $("landing");
    if (!other || !land || get(K.note + "-" + other) === "cerrado" || $("lang-note")) { return; }
    var nt = NOTES[other], t = nt ? function (x) { return nt[x] || x; } : function (x) { return x; };
    var bar = doc.createElement("div"); bar.id = "lang-note"; bar.className = "lang-note notr"; bar.setAttribute("lang", other === "pt" ? "pt-BR" : other);
    bar.setAttribute("role", "region"); bar.setAttribute("aria-label", t("Idioma"));
    var txt = doc.createElement("span"); txt.textContent = t("Disponible en " + NOMBRE_ES[other]);
    var a = doc.createElement("a"); a.href = URLS[other]; a.hreflang = other; a.textContent = t("Abrir la versión en " + NOMBRE_ES[other]);
    a.addEventListener("click", function () { set(K.lang, other); });
    var x = doc.createElement("button"); x.type = "button"; x.setAttribute("aria-label", t("Cerrar")); x.textContent = "✕";
    x.addEventListener("click", function () { set(K.note + "-" + other, "cerrado"); bar.remove(); var nxt = land.querySelector("a[href], button"); if (nxt) { nxt.focus(); } });
    bar.appendChild(txt); bar.appendChild(a); bar.appendChild(x);
    land.insertBefore(bar, land.firstChild);
  }

  I.courseOpened = function (p) {
    if (LANG === "es" || !p || (p.lang || "es") !== "es" || p.langAsked === true) { return; }
    var App = window.CS && window.CS.App;
    if (!App || !App.message || !App.setCourseLang) { return; }
    if (!(App.courseLangs ? App.courseLangs.indexOf(LANG) >= 0 : LANG === "en")) { return; }
    var tries = 0;
    (function ask() {
      if (doc.querySelector("dialog[open]")) { if (++tries < 240) { setTimeout(ask, 250); } return; }
      if (!editorCourse() || editorCourse().project !== p) { return; }
      p.langAsked = true;
      App.message("¿Cambiar también los botones del curso a " + NOMBRE_ES[LANG] + "?", ["Los botones y mensajes que ve el alumno están en español («Siguiente», «Anterior»…). No cambia el texto que has escrito. Puedes cambiarlo después en «Curso» › «Idiomas del curso» › «Idioma original»."],
        [{ label: "No", ghost: true }, { label: "Sí, en " + NOMBRE_ES[LANG], on: function () { App.setCourseLang(p, LANG); } }], false, false);
      var d = $("dlg-msg"); if (d) { d.classList.add("ask-lang"); d.addEventListener("close", function rm() { d.classList.remove("ask-lang"); d.removeEventListener("close", rm); }); }
    })();
  };

  if (doc.readyState === "loading") { doc.addEventListener("DOMContentLoaded", wire); } else { wire(); }
})();
