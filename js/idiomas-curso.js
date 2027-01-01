(function () {
  "use strict";
  var CS = window.CS;
  var I = CS.Idiomas = {};
  I.LANGS = ["es", "en", "pt", "fr"];
  I.ok = function (l) { return typeof l === "string" && I.LANGS.indexOf(l) >= 0; };
  I.KEY_RX = /^(?:_c|_s\.[A-Za-z0-9-]{1,40}|[a-z][a-z0-9]{3,40})(?:\.[A-Za-z0-9]{1,40}){1,12}$/;
  I.ID_RX = /^[a-z][a-z0-9]{3,40}$/;
  I.HASH_RX = /^[a-z0-9]{1,16}$/;
  I.MAX_KEYS = 30000;
  var MAXT = 20000;
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function RT() { return window.CurioseaScorm && window.CurioseaScorm.RT; }

  function walk(p, T, lang) {
    function P(o, k, f, max, si) { if (o && typeof o[f] === "string") { T(k + "." + f, "plano", o, f, max, si); } }
    function R(o, k, f, max, si) { if (o && typeof o[f] === "string") { T(k + "." + f, "rico", o, f, max, si); } }
    function img(o, k, f, si) { if (o && o[f] && typeof o[f] === "object") { P(o[f], k + "." + f, "alt", 500, si); } }
    function arr(a, k, fn) { segs(a).forEach(function (sg, i) { if (sg) { fn(a[i], k + "." + sg); } }); }
    function VX(e, k, si) { arr(e.vx, k + ".vx", function (pt, kp) { P(pt, kp, "q", 600, si); P(pt, kp, "ok", 600, si); P(pt, kp, "ko", 600, si); P(pt, kp, "ti", 200, si); P(pt, kp, "b", 1500, si); arr(pt.o, kp + ".o", function (o, ko) { P(o, ko, "x", 300, si); }); }); }
    P(p, "_c", "title", 200, -1);
    if (p.quizIntro && typeof p.quizIntro === "object") { P(p.quizIntro, "_c.quizIntro", "title", 200, -1); P(p.quizIntro, "_c.quizIntro", "text", 2000, -1); }
    if (p.ptIntro && typeof p.ptIntro === "object") { P(p.ptIntro, "_c.ptIntro", "title", 200, -1); P(p.ptIntro, "_c.ptIntro", "text", 2000, -1); }
    (Array.isArray(p.sections) ? p.sections : []).forEach(function (x) { if (x && typeof x.id === "string") { P(x, "_s." + x.id, "name", 80, -1); } });
    (p.slides || []).concat(p.tpl ? [p.tpl] : []).forEach(function (s, si) {
      if (!s || typeof s.id !== "string") { return; }
      if (s === p.tpl) { si = -1; }
      var k = s.id;
      P(s, k, "name", 300, si);
      if (s.nar && typeof s.nar === "object" && (s.type === "layout" || s.type === "content")) { P(s.nar, k + ".nar", "t", 2000, si); }
      switch (s.type) {
        case "content":
          P(s, k, "alt", 20000, si); P(s, k, "desc", 1000, si);
          arr(s.links, k + ".links", function (l, kk) { P(l, kk, "text", 300, si); });
          arr(s.elements, k + ".elements", function (e, kk) {
            if (e.kind === "video") { P(e, kk, "title", 200, si); P(e, kk, "transcript", 20000, si); VX(e, kk, si); return; }
            if (e.kind === "image") { P(e, kk, "alt", 500, si); return; }
            if (Array.isArray(e.paras) && e.paras.length) { arr(e.paras, kk + ".paras", function (q, kp) { arr(q.runs, kp + ".runs", function (r, kr) { P(r, kr, "text", 5000, si); }); }); }
            else { R(e, kk, "text", 10000, si); }
            P(e, kk, "alt", 500, si);
          });
          return;
        case "layout":
          arr(s.cells, k + ".cells", function (c, kk) { cell(c, kk, si); });
          return;
        case "question":
          R(s, k, "prompt", 1000, si); R(s, k, "fbOk", 1000, si); R(s, k, "fbKo", 1000, si);
          img(s, k, "img", si); img(s, k, "fbOkImg", si); img(s, k, "fbKoImg", si);
          arr(s.options, k + ".options", function (o, kk) { if (s.qtype === "truefalse") { P(o, kk, "text", 500, si); } else { R(o, kk, "text", 500, si); } img(o, kk, "img", si); });
          P(s, k, "text", 3000, si); P(s, k, "distract", 1000, si);
          arr(s.items, k + ".items", function (o, kk) { P(o, kk, "text", 300, si); img(o, kk, "img", si); });
          arr(s.pairs, k + ".pairs", function (o, kk) { P(o, kk, "l", 300, si); P(o, kk, "r", 300, si); img(o, kk, "li", si); img(o, kk, "ri", si); });
          return;
        case "decision":
          R(s, k, "prompt", 1000, si);
          arr(s.options, k + ".options", function (o, kk) { R(o, kk, "text", 300, si); });
          return;
        case "result":
          ["passTitle", "failTitle", "endTitle"].forEach(function (f) { P(s, k, f, 200, si); });
          ["passMsg", "failMsg", "endMsg"].forEach(function (f) { P(s, k, f, 1000, si); });
          P(s, k, "credit", 300, si);
          img(s, k, "passImg", si); img(s, k, "failImg", si); img(s, k, "endImg", si);
          return;
        case "qintro": case "ptintro":
          P(s, k, "title", 200, si); P(s, k, "text", 2000, si);
          return;
        case "cover":
          P(s, k, "kick", 80, si); P(s, k, "sub", 300, si); img(s, k, "img", si);
          return;
        case "talk":
          tkEach(s, function (n) {
            var kn = k + ".tk." + n.id; P(n, kn, "n", 80, si); P(n, kn, "y", 600, si); img(n, kn, "img", si); if (n.vi && typeof n.vi === "object") { P(n.vi, kn + ".vi", "transcript", 20000, si); }
            (Array.isArray(n.it) ? n.it : []).forEach(function (x) { if (x && typeof x.id === "string" && I.ID_RX.test(x.id)) { var kx = k + ".tk." + x.id; P(x, kx, "t", 600, si); P(x, kx, "w", 60, si); } });
            var q = n.q; if (q && typeof q === "object" && typeof q.id === "string" && I.ID_RX.test(q.id)) { P(q, k + ".tk." + q.id, "t", 300, si); (Array.isArray(q.r) ? q.r : []).forEach(function (o) { if (o && typeof o.id === "string" && I.ID_RX.test(o.id)) { P(o, k + ".tk." + o.id, "t", 300, si); } }); }
          });
          return;
        case "game":
          P(s, k, "title", 200, si);
          if (s.game === "rosco") {
            (Array.isArray(s.items) ? s.items : []).forEach(function (it) {
              var kk = roscoKey(k, it); if (!kk) { return; }
              if (lang && !roscoLetterOk(it.l, lang)) { return; }
              P(it, kk, "d", 500, si); P(it, kk, "a", 80, si); P(it, kk, "alt", 400, si); P(it, kk, "h", 300, si); P(it, kk, "ia", 400, si); img(it, kk, "img", si);
            });
          } else if (s.game === "desliza") {
            arr(s.sides, k + ".sides", function (x, kk) { P(x, kk, "n", 24, si); });
            arr(s.cards, k + ".cards", function (x, kk) { P(x, kk, "t", 300, si); img(x, kk, "img", si); });
          } else {
            arr(s.qs, k + ".qs", function (q, kk) {
              P(q, kk, "q", 500, si); P(q, kk, "e", 600, si); P(q, kk, "c", 400, si); img(q, kk, "img", si);
              (Array.isArray(q.o) ? q.o : []).forEach(function (x, j) { if (typeof x === "string") { T(kk + ".o." + j, "plano", q.o, j, 200, si); } });
            });
          }
          return;
      }
    });
    function cell(c, k, si) {
      switch (c.kind) {
        case "text": P(c, k, "eyebrow", 120, si); R(c, k, "title", 300, si); R(c, k, "body", 5000, si); return;
        case "image": P(c, k, "alt", 500, si); return;
        case "imagetext": P(c, k, "alt", 500, si); R(c, k, "title", 300, si); R(c, k, "body", 3000, si); return;
        case "link": R(c, k, "title", 300, si); R(c, k, "body", 2000, si); P(c, k, "label", 80, si); return;
        case "card":
          ["front", "back"].forEach(function (f) { var o = c[f]; if (o && typeof o === "object") { R(o, k + "." + f, "title", 300, si); R(o, k + "." + f, "body", 2000, si); img(o, k + "." + f, "img", si); } });
          return;
        case "decision": R(c, k, "prompt", 1000, si); P(c, k, "sub", 200, si); arr(c.options, k + ".options", function (o, kk) { R(o, kk, "text", 300, si); }); return;
        case "quiz": R(c, k, "prompt", 1000, si); R(c, k, "fbOk", 1000, si); R(c, k, "fbKo", 1000, si); arr(c.options, k + ".options", function (o, kk) { R(o, kk, "text", 500, si); }); return;
        case "hotspots":
          P(c, k, "alt", 500, si);
          arr(c.points, k + ".points", function (pt, kk) {
            R(pt, kk, "title", 200, si); R(pt, kk, "body", 2000, si); P(pt, kk, "alt", 500, si);
            arr(pt.blocks, kk + ".blocks", function (b, kb) {
              if (b.t === "text") { R(b, kb, "body", 3000, si); } else if (b.t === "image") { P(b, kb, "alt", 500, si); }
              else if (b.t === "link") { P(b, kb, "text", 200, si); } else if (b.t === "video") { P(b, kb, "title", 200, si); P(b, kb, "transcript", 20000, si); }
            });
          });
          return;
        case "infographic":
          R(c, k, "title", 200, si);
          arr(c.items, k + ".items", function (it, kk) {
            R(it, kk, "title", 200, si); R(it, kk, "body", 600, si);
            if (it.more && typeof it.more === "object") { R(it.more, kk + ".more", "title", 200, si); R(it.more, kk + ".more", "body", 3000, si); P(it.more, kk + ".more", "alt", 500, si); }
          });
          return;
        case "steps":
          P(c, k, "eyebrow", 80, si); R(c, k, "title", 200, si); P(c, k, "sub", 200, si);
          arr(c.items, k + ".items", function (it, kk) { R(it, kk, "title", 120, si); R(it, kk, "body", 600, si); R(it, kk, "dtitle", 120, si); R(it, kk, "lead", 600, si); R(it, kk, "ex", 1000, si); });
          return;
        case "audio": case "video": P(c, k, "title", 200, si); P(c, k, "transcript", 20000, si); if (c.kind === "video") { VX(c, k, si); } return;
        case "file": P(c, k, "name", 200, si); P(c, k, "desc", 200, si); return;
      }
    }
  }
  function tkEach(s, fn) { (Array.isArray(s.sc) ? s.sc : []).forEach(function (n) { if (n && typeof n === "object" && typeof n.id === "string" && I.ID_RX.test(n.id)) { fn(n); } }); }
  function segs(a) {
    if (!Array.isArray(a)) { return []; }
    var n = {}; a.forEach(function (x) { if (x && typeof x === "object" && typeof x.id === "string") { n[x.id] = (n[x.id] || 0) + 1; } });
    return a.map(function (x, i) { return !x || typeof x !== "object" ? null : typeof x.id === "string" && I.ID_RX.test(x.id) && n[x.id] === 1 ? x.id : String(i); });
  }
  function roscoKey(k, it) { var l = it && typeof it === "object" ? it.l : null; return typeof l === "string" && /^[A-Z]$/.test(l) ? k + ".items." + l : l === "\u00d1" ? k + ".items.ENYE" : null; }
  function roscoLetterOk(l, lang) { var J = CS.Juegos, A = J && J.AB && J.AB[I.ok(lang) ? lang : "es"]; return !A || (typeof l === "string" && l.length === 1 && A.indexOf(l) >= 0); }
  I._walk = walk; I._segs = segs;

  function walkMedia(p, M) {
    function A(o, k, f, si) { if (o && typeof o[f] === "string" && o[f]) { M(k + "." + f, "imagen", o, f, si); } }
    function V(o, k, si, cls) { if (!o) { return; } if (o.source === "embed" && typeof o.page === "string" && o.page) { M(k + ".embed", "incrustado", o, "page", si); } if (typeof o.media === "string" && o.media) { M(k + ".media", cls, o, "media", si); } if (typeof o.captions === "string" && o.captions) { M(k + ".captions", "subtitulos", o, "captions", si); } A(o, k, "poster", si); }
    function img(o, k, f, si) { if (o && o[f] && typeof o[f] === "object") { A(o[f], k + "." + f, "asset", si); } }
    function arr(a, k, fn) { segs(a).forEach(function (sg, i) { if (sg) { fn(a[i], k + "." + sg); } }); }
    (p.slides || []).concat(p.tpl ? [p.tpl] : []).forEach(function (s, si) {
      if (!s || typeof s.id !== "string") { return; }
      if (s === p.tpl) { si = -1; }
      var k = s.id;
      if (s.bg && typeof s.bg === "object") { A(s.bg, k + ".bg", "asset", si); }
      if (s.type === "content") {
        arr(s.elements, k + ".elements", function (e, kk) { if (e.kind === "image") { A(e, kk, "asset", si); } else if (e.kind === "video") { V(e, kk, si, "video"); } });
      } else if (s.type === "layout") {
        arr(s.cells, k + ".cells", function (c, kk) {
          if (c.kind === "image" || c.kind === "imagetext" || c.kind === "hotspots") { A(c, kk, "asset", si); }
          if (c.kind === "video") { V(c, kk, si, "video"); }
          if (c.kind === "audio") { V(c, kk, si, "audio"); }
          if (c.kind === "file" && typeof c.media === "string" && c.media) { M(kk + ".media", "documento", c, "media", si); }
          if (c.kind === "card") { img(c.front, kk + ".front", "img", si); img(c.back, kk + ".back", "img", si); }
          if (c.kind === "infographic") { if (c.back) { A(c.back, kk + ".back", "asset", si); } arr(c.items, kk + ".items", function (it, ki) { if (it.more) { A(it.more, ki + ".more", "asset", si); } }); }
          if (c.kind === "hotspots") { arr(c.points, kk + ".points", function (pt, kp) { arr(pt.blocks, kp + ".blocks", function (b, kb) { if (b.t === "image") { A(b, kb, "asset", si); } else if (b.t === "video") { V(b, kb, si, "video"); } }); }); }
        });
      } else if (s.type === "talk") {
        tkEach(s, function (n) { img(n, k + ".tk." + n.id, "img", si); if (n.vi && typeof n.vi === "object") { V(n.vi, k + ".tk." + n.id + ".vi", si, "video"); } });
      } else if (s.type === "question") {
        ["img", "fbOkImg", "fbKoImg"].forEach(function (f) { img(s, k, f, si); });
        arr(s.options, k + ".options", function (o, kk) { img(o, kk, "img", si); });
        arr(s.items, k + ".items", function (o, kk) { img(o, kk, "img", si); });
        arr(s.pairs, k + ".pairs", function (o, kk) { img(o, kk, "li", si); img(o, kk, "ri", si); });
      } else if (s.type === "result") { ["passImg", "failImg", "endImg"].forEach(function (f) { img(s, k, f, si); }); }
      else if (s.type === "cover") { img(s, k, "img", si); }
      else if (s.type === "game" && s.game === "rosco") { (Array.isArray(s.items) ? s.items : []).forEach(function (it) { var kk = roscoKey(k, it); if (kk) { img(it, kk, "img", si); } }); }
      else if (s.type === "game" && s.game === "concurso") { arr(s.qs, k + ".qs", function (x, kk) { img(x, kk, "img", si); }); }
      else if (s.type === "game" && s.game === "desliza") { arr(s.cards, k + ".cards", function (x, kk) { img(x, kk, "img", si); }); }
    });
  }
  I._walkMedia = walkMedia;

  function hash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) { var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function richOf(t, rt, max) { var r = RT(); return rt == null || !r ? null : r.get({ t: t, tRt: rt }, "t", max || MAXT); }
  I.limpia = function (t) { return typeof t === "string" ? t.replace(/[^\p{L}\p{M}\p{N}\p{P}\p{S}\p{Zs}\n\t\u200D]/gu, "") : t; };
  function limpiaRt(rt) { return rt == null ? rt : JSON.parse(JSON.stringify(rt), function (k, v) { return typeof v === "string" && k !== "href" && k !== "u" ? I.limpia(v) : v; }); }
  I.huella = function (t, rt, max) { var r = richOf(t, rt, max); return hash(String(t == null ? "" : t) + (r ? "\u0001" + JSON.stringify(r) : "")); };

  I.added = function (p) { return p && Array.isArray(p.langs) ? p.langs.filter(function (l, i, a) { return I.ok(l) && l !== p.lang && a.indexOf(l) === i; }) : []; };
  I.multi = function (p) { return I.added(p).length > 0; };
  I.all = function (p) { return [CS.cl(p.lang)].concat(I.added(p)); };
  function defaults(from, to) {
    var CT = window.LzCursoTextos, out = Object.create(null);
    if (!CT) { return out; }
    CT.keys().forEach(function (key) { var a = CT.t(key, from); if (a && !has(out, a)) { out[a] = CT.t(key, to); } });
    return out;
  }
  I.defaults = function (from, to) { return defaults(from, to); };
  I.add = function (p, lang) {
    if (!I.ok(lang) || lang === CS.cl(p.lang) || I.added(p).indexOf(lang) >= 0) { return false; }
    p.langs = I.added(p).concat([lang]);
    if (!p.tr || typeof p.tr !== "object") { p.tr = {}; }
    if (!has(p.tr, lang)) { p.tr[lang] = {}; }
    var D = defaults(CS.cl(p.lang), lang), L = p.tr[lang];
    walk(p, function (k, tipo, o, f, max) { var v = o[f]; if (v && has(D, v) && !has(L, k) && !(tipo === "rico" && richOf(v, o[f + "Rt"], max))) { L[k] = { t: D[v], h: I.huella(v, null, max) }; } }, lang);
    return true;
  };
  I.remove = function (p, lang) {
    if (I.added(p).indexOf(lang) < 0) { return null; }
    var copy = I.serialize(p, lang);
    p.langs = I.added(p).filter(function (l) { return l !== lang; });
    if (p.tr) { delete p.tr[lang]; } if (p.trm) { delete p.trm[lang]; }
    if (!p.langs.length) { delete p.langs; delete p.tr; delete p.trm; }
    return copy;
  };
  I.setOriginal = function (p, lang) { if (!I.ok(lang) || I.added(p).indexOf(lang) >= 0) { return false; } p.lang = lang; return true; };

  I.texts = function (p, lang) {
    var out = [];
    walk(p, function (k, tipo, o, f, max, si) { var e = { clave: k, tipo: tipo, valor: o[f], max: max, diapositiva: si }; if (tipo === "rico") { e.rt = richOf(o[f], o[f + "Rt"], max); } out.push(e); }, lang);
    return out;
  };
  function layer(p, lang) { return p && p.tr && has(p.tr, lang) && p.tr[lang] && typeof p.tr[lang] === "object" ? p.tr[lang] : null; }
  function stateOf(L, k, val, rt, max) {
    if (!String(val || "").trim()) { return "vacio"; }
    var e = L && has(L, k) ? L[k] : null;
    if (!e || typeof e.t !== "string" || !e.t.trim()) { return "falta"; }
    return e.h === I.huella(val, rt, max) ? "listo" : "revisar";
  }
  I.get = function (p, lang, key) { var L = layer(p, lang); return L && has(L, key) ? L[key] : null; };
  I.state = function (p, lang, key) {
    var st = null, L = layer(p, lang);
    walk(p, function (k, tipo, o, f, max) { if (k === key) { st = stateOf(L, k, o[f], tipo === "rico" ? o[f + "Rt"] : null, max); } }, lang);
    return st;
  };
  I.set = function (p, lang, key, t, rt) {
    if (I.added(p).indexOf(lang) < 0 || typeof t !== "string") { return false; }
    var done = false;
    walk(p, function (k, tipo, o, f, max) {
      if (k !== key || done) { return; }
      var L = layer(p, lang);
      if (!L) { if (!p.tr) { p.tr = {}; } L = p.tr[lang] = {}; }
      if (!has(L, k) && Object.keys(L).length >= I.MAX_KEYS) { return; }
      var tt = I.limpia(CS.str(t, max)), e = { t: tt, h: I.huella(o[f], tipo === "rico" ? o[f + "Rt"] : null, max) };
      var r = tipo === "rico" ? richOf(tt, limpiaRt(rt), max) : null; if (r) { e.rt = r; }
      e.o = I.limpia(CS.str(String(o[f]), max));
      L[k] = e; done = true;
    }, lang);
    return done;
  };
  I.accept = function (p, lang, key) {
    var L = layer(p, lang); if (!L || !has(L, key) || !L[key]) { return false; }
    var done = false;
    walk(p, function (k, tipo, o, f, max) { if (k !== key || done) { return; } L[k].h = I.huella(o[f], tipo === "rico" ? o[f + "Rt"] : null, max); L[k].o = I.limpia(CS.str(String(o[f]), max)); done = true; }, lang);
    return done;
  };
  I.clear = function (p, lang, key) { var L = layer(p, lang); if (L && has(L, key)) { delete L[key]; return true; } return false; };
  function agg(list) {
    var o = { total: 0, listos: 0, faltan: 0, revisar: 0, mediosRevisar: 0 };
    list.forEach(function (s) { if (s === "vacio" || s === "m-listo") { return; } if (s === "m-revisar") { o.mediosRevisar++; return; } o.total++; if (s === "listo") { o.listos++; } else if (s === "falta") { o.faltan++; } else { o.revisar++; } });
    o.estado = o.revisar || o.mediosRevisar ? "revisar" : o.faltan ? "faltan" : "listo";
    return o;
  }
  I.states = function (p, lang) {
    var L = layer(p, lang), all = [], per = (p.slides || []).map(function () { return []; }), course = [], Mm = mlayer(p, lang);
    walk(p, function (k, tipo, o, f, max, si) { var s = stateOf(L, k, o[f], tipo === "rico" ? o[f + "Rt"] : null, max); all.push(s); (si >= 0 ? per[si] : course).push(s); }, lang);
    if (Mm) { walkMedia(p, function (k, cls, o, f, si) { if (has(Mm, k)) { var s = Mm[k].de === o[f] ? "m-listo" : "m-revisar"; all.push(s); per[si].push(s); } }); }
    var r = agg(all); r.curso = agg(course); r.diapositivas = per.map(agg);
    return r;
  };
  I.slideState = function (p, lang, i) { return I.states(p, lang).diapositivas[i] || null; };

  function mlayer(p, lang) { return p && p.trm && has(p.trm, lang) && p.trm[lang] && typeof p.trm[lang] === "object" ? p.trm[lang] : null; }
  I.media = function (p) { var out = []; walkMedia(p, function (k, cls, o, f, si) { out.push({ clave: k, clase: cls, valor: o[f], diapositiva: si }); }); return out; };
  function mediaClass(id) {
    var m = CS.media && CS.media.get(id); if (!m) { return null; }
    var t = String(m.type || "");
    return t === "text/vtt" ? "subtitulos" : /^video\//.test(t) ? "video" : /^audio\//.test(t) ? "audio" : CS.Medios && CS.Medios.isDocMime(t) ? "documento" : null;
  }
  function resOk(cls, v) {
    if (typeof v !== "string" || !v) { return false; }
    if (cls === "imagen") { var a = CS.assets && CS.assets.get(v); return !!(a && /^image\//.test(a.type || "")); }
    if (cls === "incrustado") { var e = CS.embedUrl(v); return !!e && e.page === v; }
    return mediaClass(v) === cls;
  }
  I.setMedia = function (p, lang, key, val) {
    if (I.added(p).indexOf(lang) < 0) { return false; }
    var hit = null;
    walkMedia(p, function (k, cls, o, f) { if (k === key) { hit = { cls: cls, cur: o[f] }; } });
    if (!hit) { return false; }
    if (hit.cls === "incrustado") { var e = CS.embedUrl(val); val = e ? e.page : null; }
    if (!resOk(hit.cls, val)) { return false; }
    if (!p.trm || typeof p.trm !== "object") { p.trm = {}; }
    if (!has(p.trm, lang)) { p.trm[lang] = {}; }
    p.trm[lang][key] = { r: val, de: hit.cur }; return true;
  };
  I.clearMedia = function (p, lang, key) { var M = mlayer(p, lang); if (M && has(M, key)) { delete M[key]; if (!Object.keys(M).length) { delete p.trm[lang]; } if (!Object.keys(p.trm).length) { delete p.trm; } return true; } return false; };
  I.getMedia = function (p, lang, key) { var M = mlayer(p, lang); return M && has(M, key) ? M[key].r : null; };
  I.mediaState = function (p, lang, key) { var M = mlayer(p, lang), st = null; if (!M || !has(M, key)) { return null; } walkMedia(p, function (k, c, o, f) { if (k === key) { st = M[k].de === o[f] ? "listo" : "revisar"; } }); return st || "revisar"; };
  I.layerResources = function (p) {
    var out = { assets: [], media: [] };
    if (!p || !p.trm || !I.multi(p)) { return out; }
    var cls = {}; walkMedia(p, function (k, c) { cls[k] = c; });
    I.added(p).forEach(function (l) { var M = mlayer(p, l); if (!M) { return; } Object.keys(M).forEach(function (k) { if (!has(cls, k) || cls[k] === "incrustado" || !M[k] || !resOk(cls[k], M[k].r)) { return; } (cls[k] === "imagen" ? out.assets : out.media).push(M[k].r); }); });
    return out;
  };
  function applyMedia(o, f, cls, r) {
    if (cls === "incrustado") { var e = CS.embedUrl(r); if (!e) { return; } o.url = e.url; o.page = e.page; o.provider = e.provider; return; }
    o[f] = r;
    if (cls === "imagen") { delete o.bank; delete o.ej; }
    if (cls === "documento") { var m = CS.media.get(r), ext = CS.Medios.extOf(m.type); o.ext = ext; o.fname = CS.Medios.safeName(o.name || o.fname || "archivo", ext); o.size = m.blob.size; delete o.ph; }
  }

  I.localized = function (p, lang) {
    var multi = I.multi(p), q = JSON.parse(JSON.stringify(p));
    delete q.langs; delete q.tr; delete q.trm;
    if (!multi) { return q; }
    var orig = CS.cl(p.lang);
    if (!I.ok(lang) || (lang !== orig && I.added(p).indexOf(lang) < 0)) { lang = orig; }
    q.scormLang = lang;
    if (lang === orig) { return q; }
    var L = layer(p, lang) || {}, Mm = mlayer(p, lang) || {}, tkNames = q.slides.map(function (s) { return s && s.type === "talk" && CS.Conversa ? CS.Conversa.nombres(s) : null; });
    q.slides.forEach(function (s) { if (s && Array.isArray(s.links) && typeof s.alt === "string") { window.CurioseaScorm.pageText.keep(s.alt, s.links); } });
    walk(q, function (k, tipo, o, f, max) {
      if (stateOf(L, k, o[f], tipo === "rico" ? o[f + "Rt"] : null, max) !== "listo") { return; }
      var e = L[k];
      o[f] = I.limpia(e.t);
      if (tipo === "rico") { var r = richOf(o[f], limpiaRt(e.rt), max); if (r) { o[f + "Rt"] = r; } else { delete o[f + "Rt"]; } }
    }, lang);
    walkMedia(q, function (k, cls, o, f) { if (has(Mm, k) && Mm[k] && Mm[k].de === o[f] && resOk(cls, Mm[k].r)) { applyMedia(o, f, cls, Mm[k].r); } });
    q.slides.forEach(function (s) { if (s && s.type === "game" && s.game === "rosco" && Array.isArray(s.items)) { s.items = s.items.filter(function (it) { return roscoLetterOk(it.l, lang); }); } });
    if (CS.Conversa) { q.slides.forEach(function (s, i) { if (s && s.type === "talk") { CS.Conversa.renombra(s, tkNames[i]); } }); }
    q.lang = lang;
    return q;
  };
  var BR_NAME = { es: "Diapositiva {n}{L}·{k} (respuesta {L} de la decisión {d})", en: "Slide {n}{L}·{k} (answer {L} of decision {d})",
    pt: "Slide {n}{L}·{k} (resposta {L} da decisão {d})", fr: "Diapositive {n}{L}·{k} (réponse {L} de la décision {d})" };
  I.branchName = function (es, lang) {
    var x = /^Diapositiva (\d+)([A-Z])·(\d+) \(respuesta [A-Z] de la decisión (\d+)\)$/.exec(String(es));
    return x && I.ok(lang) ? BR_NAME[lang].replace("{n}", x[1]).replace(/\{L\}/g, x[2]).replace("{k}", x[3]).replace("{d}", x[4]) : es;
  };
  var FILE_TAG = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  I.scormName = function (lp, title) {
    var base = window.CurioseaScorm.fileName(typeof title === "string" ? title : lp.title);
    return base + (lp.scormLang && I.ok(lp.scormLang) ? "_" + FILE_TAG[lp.scormLang] : "") + ".zip";
  };

  I.serialize = function (p, lang) {
    var L = layer(p, lang) || {}, Mm = mlayer(p, lang) || {}, out = {};
    I.texts(p, lang).forEach(function (x) { if (has(L, x.clave)) { var e = L[x.clave], o = { original: x.valor, t: e.t, h: e.h }; if (e.rt) { o.rt = e.rt; } out[x.clave] = o; } });
    return JSON.stringify({ formato: "lienzoo-textos", version: 1, curso: String(p.title || ""), original: CS.cl(p.lang), idioma: lang, guardado: new Date().toISOString(), textos: out, medios: Object.keys(Mm).length }, null, 1);
  };

  I.renewIds = function (o) {
    var map = {};
    (function rec(x, depth) {
      if (depth > 24 || !x || typeof x !== "object") { return; }
      if (Array.isArray(x)) { x.forEach(function (y) { rec(y, depth + 1); }); return; }
      if (typeof x.id === "string" && I.ID_RX.test(x.id)) { if (!has(map, x.id)) { map[x.id] = CS.uid(x.id.charAt(0)); } x.id = map[x.id]; }
      Object.keys(x).forEach(function (k) { if (k !== "id" && k !== "bank" && !/Rt$/.test(k)) { rec(x[k], depth + 1); } });
    })(o, 0);
    return map;
  };
  I.copyLayer = function (p, oldId, newRoot, map) {
    if (!I.multi(p) || typeof oldId !== "string" || !oldId) { return 0; }
    var n = 0;
    [p.tr, p.trm].forEach(function (T) {
      if (!T || typeof T !== "object") { return; }
      I.added(p).forEach(function (l) {
        var Lx = has(T, l) ? T[l] : null; if (!Lx || typeof Lx !== "object") { return; }
        Object.keys(Lx).forEach(function (k) {
          var sg = k.split("."), i = sg.indexOf(oldId); if (i < 0) { return; }
          var nk = [newRoot].concat(sg.slice(i + 1).map(function (x) { return has(map, x) ? map[x] : x; })).join(".");
          if (nk !== k && !has(Lx, nk) && I.KEY_RX.test(nk)) { Lx[nk] = JSON.parse(JSON.stringify(Lx[k])); n++; }
        });
      });
    });
    return n;
  };

  I.toSave = function (p, data, assetManifest, mediaManifest) {
    delete data.langs; delete data.tr; delete data.trm;
    if (!I.multi(p)) { return false; }
    var langs = I.added(p), keys = {}, mkeys = {};
    walk(p, function (k) { keys[k] = 1; });
    walkMedia(p, function (k, cls) { mkeys[k] = cls; });
    data.langs = langs; data.tr = {};
    langs.forEach(function (l) {
      var L = layer(p, l) || {}, o = {};
      Object.keys(L).forEach(function (k) { var e = L[k]; if (has(keys, k) && e && typeof e.t === "string" && I.HASH_RX.test(e.h)) { o[k] = { t: e.t, h: e.h }; if (Array.isArray(e.rt)) { o[k].rt = e.rt; } if (typeof e.o === "string") { o[k].o = e.o; } } });
      data.tr[l] = o;
      var M = mlayer(p, l), mo = {};
      if (M) {
        Object.keys(M).forEach(function (k) {
          var e = M[k], cls = mkeys[k]; if (!has(mkeys, k) || !e || typeof e.r !== "string") { return; }
          var man = cls === "imagen" ? assetManifest : mediaManifest;
          if (cls !== "incrustado" && !has(man, e.r)) { return; }
          mo[k] = { r: e.r, de: typeof e.de === "string" ? e.de : "" };
        });
      }
      if (Object.keys(mo).length) { if (!data.trm) { data.trm = {}; } data.trm[l] = mo; }
    });
    return true;
  };
  I.openLangs = function (data, orig) {
    if (!data || !Array.isArray(data.langs)) { return []; }
    var out = [];
    data.langs.slice(0, 8).forEach(function (l) { if (I.ok(l) && l !== orig && out.indexOf(l) < 0) { out.push(l); } });
    return out;
  };
  I.keepIds = function (src, dst, seen, copied) {
    var local = Object.create(null);
    (function rec(a, b, depth) {
      if (depth > 24 || !a || !b || typeof a !== "object" || typeof b !== "object") { return; }
      if (Array.isArray(b)) {
        if (!Array.isArray(a)) { return; }
        var j = 0;
        for (var i = 0; i < b.length && i < 5000; i++) {
          var d = b[i]; if (!d || typeof d !== "object" || Array.isArray(d)) { continue; }
          while (j < a.length && !(a[j] && typeof a[j] === "object" && a[j].kind === d.kind && a[j].t === d.t && a[j].type === d.type)) { j++; }
          if (j >= a.length) { break; }
          rec(a[j], d, depth + 1); j++;
        }
        return;
      }
      if (Array.isArray(a)) { return; }
      var S = depth ? local : seen;
      if (typeof b.id === "string" && typeof a.id === "string" && I.ID_RX.test(a.id) && !has(S, a.id)) { b.id = a.id; S[a.id] = 1; if (copied) { copied.add(b); } }
      Object.keys(b).forEach(function (k) { if (k !== "id" && k !== "bank" && !/Rt$/.test(k) && has(a, k)) { rec(a[k], b[k], depth + 1); } });
    })(src, dst, 0);
  };
  function fnv(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
  I.stableIds = function (project, copied) {
    if (!project || !Array.isArray(project.slides) || typeof WeakSet === "undefined") { return; }
    var used = Object.create(null), todo = [];
    function collect(o, depth) {
      if (depth > 12 || !o || typeof o !== "object") { return; }
      if (Array.isArray(o)) { for (var i = 0; i < o.length && i < 5000; i++) { collect(o[i], depth + 1); } return; }
      if (typeof o.id === "string" && copied.has(o)) { used[o.id] = 1; }
      Object.keys(o).forEach(function (k) { if (k !== "bank" && !/Rt$/.test(k)) { collect(o[k], depth + 1); } });
    }
    collect(project.slides, 0);
    function mk(pre, seed) { var base = (/^[a-z]$/.test(pre) ? pre : "i") + "z" + fnv(seed) + fnv(seed + "|"), id = base, n = 1; while (has(used, id)) { id = base + (n++).toString(36); } used[id] = 1; return id; }
    function rec(o, path, sid, depth) {
      if (depth > 12 || !o || typeof o !== "object") { return; }
      if (Array.isArray(o)) { for (var i = 0; i < o.length && i < 5000; i++) { rec(o[i], path + "." + i, sid, depth + 1); } return; }
      if (typeof o.id === "string" && !copied.has(o)) { o.id = mk(o.id.charAt(0), sid + path + ":" + (o.kind || o.type || o.t || "")); }
      Object.keys(o).forEach(function (k) { if (k !== "id" && k !== "bank" && !/Rt$/.test(k)) { rec(o[k], path + "/" + k, sid, depth + 1); } });
    }
    var talk = project.slides.map(function (sl) { return sl && sl.type === "talk" && CS.Conversa && CS.Conversa.refs ? CS.Conversa.refs(sl) : null; });
    project.slides.forEach(function (sl, i) {
      if (!sl || typeof sl !== "object") { return; }
      if (typeof sl.id === "string" && !copied.has(sl)) { sl.id = mk("s", "slide" + i + ":" + sl.type); }
      rec(sl, "", String(sl.id), 1);
      if (talk[i]) { CS.Conversa.refs(sl, talk[i]); }
    });
  };
  I.open = function (data, project, pickAsset, pickMedia) {
    var langs = I.openLangs(data, project.lang);
    delete project.langs; delete project.tr; delete project.trm;
    if (!langs.length) { return; }
    var keys = {}, mkeys = {}, rd = RT();
    walk(project, function (k, tipo, o, f, max) { keys[k] = { tipo: tipo, max: max }; });
    walkMedia(project, function (k, cls, o, f) { mkeys[k] = { cls: cls, cur: o[f] }; });
    project.langs = langs; project.tr = {};
    langs.forEach(function (l) {
      var src = data.tr && typeof data.tr === "object" && has(data.tr, l) && data.tr[l] && typeof data.tr[l] === "object" && !Array.isArray(data.tr[l]) ? data.tr[l] : {}, L = {}, n = 0;
      Object.keys(src).forEach(function (k) {
        if (n >= I.MAX_KEYS || !I.KEY_RX.test(k) || !has(keys, k)) { return; }
        var e = src[k];
        if (!e || typeof e !== "object" || typeof e.t !== "string" || typeof e.h !== "string" || !I.HASH_RX.test(e.h)) { return; }
        var o = { t: I.limpia(CS.str(e.t, keys[k].max)), h: e.h };
        if (typeof e.o === "string") { o.o = I.limpia(CS.str(e.o, keys[k].max)); }
        if (keys[k].tipo === "rico" && e.rt != null && rd) { var r = richOf(o.t, limpiaRt(e.rt), keys[k].max); if (r) { o.rt = r; } }
        L[k] = o; n++;
      });
      project.tr[l] = L;
      var ms = data.trm && typeof data.trm === "object" && has(data.trm, l) && data.trm[l] && typeof data.trm[l] === "object" ? data.trm[l] : null;
      if (ms) {
        Object.keys(ms).slice(0, 2000).forEach(function (k) {
          var e = ms[k];
          if (!I.KEY_RX.test(k) || !has(mkeys, k) || !e || typeof e !== "object" || typeof e.r !== "string") { return; }
          var cls = mkeys[k].cls, r, de;
          if (cls === "incrustado") { var x = CS.embedUrl(e.r), y = typeof e.de === "string" ? CS.embedUrl(e.de) : null; r = x ? x.page : null; de = y ? y.page : ""; }
          else { r = cls === "imagen" ? pickAsset(e.r) : pickMedia(e.r); de = (cls === "imagen" ? pickAsset(e.de) : pickMedia(e.de)) || ""; }
          if (r && resOk(cls, r)) { if (!project.trm) { project.trm = {}; } if (!project.trm[l]) { project.trm[l] = {}; } project.trm[l][k] = { r: r, de: de }; }
        });
      }
    });
  };
})();
