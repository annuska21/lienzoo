(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  var B = CS.Banco = {};
  var V = function () { return window.CurioseaScorm.version; };
  var EN = function () { return !!(window.CuriI18n && window.CuriI18n.lang === "en"); };

  B.PERS = [
    { id: "mostaza", n: "Mujer con chaqueta mostaza", en: "Woman in a mustard cardigan", sx: "m" },
    { id: "coral", n: "Mujer con americana coral", en: "Woman in a coral blazer", sx: "m" },
    { id: "verde", n: "Hombre con jersey verde", en: "Man in a green jumper", sx: "h" },
    { id: "azul", n: "Hombre con cazadora azul", en: "Man in a blue jacket", sx: "h" }
  ];
  B.GESTOS = [["senalar", "Señalar", "señalando", "Point", "pointing"], ["explicar", "Explicar", "explicando", "Explain", "explaining"],
    ["pensar", "Pensar", "pensando", "Think", "thinking"], ["saludar", "Saludar", "saludando", "Wave", "waving"],
    ["ok", "OK", "haciendo el gesto de OK", "OK", "making the OK sign"], ["dudar", "Dudar", "dudando", "Doubt", "looking doubtful"]];
  B.PERS = [];
  function pers(id) { return B.PERS.filter(function (p) { return p.id === id; })[0] || null; }
  function gesto(id) { return B.GESTOS.filter(function (g) { return g[0] === id; })[0] || null; }
  B.pers = pers; B.gesto = gesto;
  B.persName = function (id) { var p = pers(id); return p ? p.n : ""; };
  B.gestoName = function (id) { var g = gesto(id); return g ? g[1] : ""; };
  B.poseAlt = function (pid, gid, lang) {
    var p = pers(pid), g = gesto(gid), l = CS.cl(lang), X = window.LzCursoTextos && window.LzCursoTextos.POSES[l]; if (!p || !g) { return ""; }
    if (X) { return X.pers[pid] + X.sep + X.ges[gid]; }
    return l === "en" ? p.en + ", " + g[4] : p.n + " " + g[2];
  };
  function persX(p, g) {
    var l = CS.uiLang(), X = window.LzCursoTextos && window.LzCursoTextos.POSES[l]; if (!X) { return ""; }
    return " " + X.pers[p.id] + " " + X.ges[g[0]] + (l === "pt" ? (p.sx === "m" ? " mulher" : " homem") + " personagem pessoa" : (p.sx === "m" ? " femme" : " homme") + " personnage personne");
  }
  B.poseFile = function (pid, gid) { return "banco/personajes/" + pid + "-" + gid + ".webp"; };
  var FTAGS = { "19": ["manos", "papel"], "20": ["manos", "disp"], "21": ["manos", "disp"], "22": ["disp"], "23": ["manos", "titulos"], "24": ["titulos"], "25": ["papel"], "26": ["manos", "papel"] };
  var FCHIPS = [["", "Todos"], ["manos", "Con manos"], ["disp", "Dispositivos"], ["papel", "Papel"], ["titulos", "Para títulos"]];
  var IGROUPS = [["", "Todos"],
    ["flechas", "Flechas", "arrow-right arrow-left arrow-up arrow-down arrow-up-right arrow-down-right chevron-next refresh-cw repeat trending-up trending-down download upload"],
    ["personas", "Personas", "user users user-check user-plus face-slightly-smiling face-neutral face-slightly-frowning handshake hand thumbs-up thumbs-down"],
    ["comunicacion", "Comunicación", "mail message-circle messages-square phone megaphone bell mic headphones video camera share-2 link"],
    ["tiempo", "Tiempo", "clock calendar timer hourglass sun moon"],
    ["ideas", "Ideas", "lightbulb brain puzzle rocket zap sparkles target star"],
    ["seguridad", "Seguridad", "shield shield-check lock lock-open key triangle-alert circle-alert eye"],
    ["documentos", "Documentos", "file-text clipboard-list clipboard-check folder book book-open notebook-pen pencil list-checks bookmark"],
    ["formacion", "Formación", "graduation-cap school book-open trophy award medal flag sprout"],
    ["datos", "Datos", "chart-column chart-line chart-pie trending-up database layers layout-grid funnel search"],
    ["salud", "Salud", "heart stethoscope activity leaf recycle coffee"],
    ["empresa", "Empresa", "building briefcase euro shopping-cart truck package scale settings wrench hammer house map map-pin compass globe"]];
  B.ICON_GROUPS = IGROUPS;
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function L(es, en, k) { if (EN()) { return en; } var D = window.CuriI18n && window.CuriI18n.dict; return k && D && D.ctx && D.ctx[k] ? D.ctx[k] : es; }
  B.L = L;

  B.LIC = {
    "cc0-1.0": { n: "CC0 1.0 (dominio público)", en: "CC0 1.0 (public domain)", u: "https://creativecommons.org/publicdomain/zero/1.0/" },
    "pdm-1.0": { n: "Marca de dominio público 1.0", en: "Public Domain Mark 1.0", u: "https://creativecommons.org/publicdomain/mark/1.0/" },
    "ia-propia": { n: "Imagen creada con IA (ChatGPT) para Lienzoo", en: "Image created with AI (ChatGPT) for Lienzoo", u: "" }
  };
  B.CATS = [["personas", "Personas", "People", "Pessoas", "Personnes"], ["oficina", "Oficina y trabajo", "Office and work", "Escritório e trabalho", "Bureau et travail"],
    ["salud", "Salud y bienestar", "Health and wellbeing", "Saúde e bem-estar", "Santé et bien-être"], ["naturaleza", "Naturaleza", "Nature", "Natureza", "Nature"],
    ["tecnologia", "Tecnología", "Technology", "Tecnologia", "Technologie"], ["educacion", "Educación", "Education", "Educação", "Éducation"], ["ilustraciones", "Ilustraciones", "Illustrations", "Ilustrações", "Illustrations"],
    ["conversaciones", "Conversaciones", "Conversations", "Conversas", "Conversations"]];
  B.ESC_CATS = ["fondos", "objetos"]; B.EDADES = ["20-35", "35-55", "55+"];
  B.SERIES = [["pie", "De pie", ["normal", "alegria", "duda", "enfado", "preocupa", "explica", "saluda"]], ["frente", "De frente", ["fnormal", "falegria", "fexplica", "fsaluda", "fenfado"]],
    ["sentada", "En una silla", ["snormal", "sexplica", "sduda", "senfado", "sescribe"]], ["objeto", "Con objeto", ["movil", "telefono", "tableta"]]];
  B.EMOS = [].concat.apply([], B.SERIES.map(function (x) { return x[2]; }));
  B.DF = ["silla de ruedas", "bastón blanco", "audífono", "prótesis", "muleta"];
  B.silla = function (p) { return !!p && p.df === "silla de ruedas"; };
  B.serieNombre = function (serie, p) { var o = B.SERIES.filter(function (x) { return x[0] === serie; })[0], n = o ? o[1] : ""; return B.silla(p) ? ({ pie: "De lado", sentada: "En la mesa" })[serie] || n : n; };
  B.serieDe = function (g) { var o = B.SERIES.filter(function (x) { return x[2].indexOf(g) >= 0; })[0]; return o ? o[0] : ""; };
  var PER_ID = /^[a-z0-9][a-z0-9-]{0,38}$/;
  var PHOTO_ID = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/, HTTPS = /^https:\/\/[^\s"'<>\\]{1,290}$/;
  B.PHOTO_ID = PHOTO_ID;
  function own(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function line(v, max) { return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : ""; }
  function pair(o, max, need) { if (!o || typeof o !== "object") { return need ? null : { es: "", en: "", pt: "", fr: "" }; } var x = { es: line(o.es, max), en: line(o.en, max), pt: line(o.pt, max), fr: line(o.fr, max) }; if (/[<>]/.test(x.es + x.en + x.pt + x.fr)) { return null; } return need && !(x.es && x.en) ? null : x; }
  B.txt = function (o, l) { return o ? o[CS.cl(l)] || o.en || o.es || "" : ""; };
  B.okUrl = function (u) { return typeof u === "string" && HTTPS.test(u) && !/^https:\/\/[^\/?#]*@/i.test(u); };
  B.cleanPhoto = function (x) {
    if (!x || typeof x !== "object" || Array.isArray(x) || typeof x.id !== "string" || !PHOTO_ID.test(x.id)) { return null; }
    if (!Number.isInteger(x.w) || !Number.isInteger(x.h) || x.w < 64 || x.h < 64 || x.w > 4000 || x.h > 4000) { return null; }
    var n = pair(x.n, 80, true), d = pair(x.d, 300, true), k = pair(x.k, 200, false);
    if (x.k != null && !k) { return null; }
    var c = Array.isArray(x.c) ? x.c.filter(function (v, i, a) { return typeof v === "string" && (B.CATS.some(function (y) { return y[0] === v; }) || B.ESC_CATS.indexOf(v) >= 0) && a.indexOf(v) === i; }).slice(0, 4) : [];
    var l = x.lic;
    if (!n || !d || !c.length || !l || typeof l !== "object" || typeof l.id !== "string" || !own(B.LIC, l.id)) { return null; }
    var lic = { id: l.id, o: line(l.o, 80), a: line(l.a, 80), u: l.u == null || l.u === "" ? "" : String(l.u), fv: String(l.fv || "") };
    if (lic.u && !B.okUrl(lic.u)) { return null; }
    if (l.id !== "ia-propia" && (!lic.o || !lic.u)) { return null; }
    if (!/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(lic.fv)) { return null; }
    var o = { id: x.id, w: x.w, h: x.h, n: n, d: d, k: k, c: c, nueva: x.nueva === 1 || x.nueva === true ? 1 : 0, lic: lic };
    if (typeof x.per === "string" && PER_ID.test(x.per) && B.EMOS.indexOf(x.emo) >= 0) {
      o.per = x.per; o.emo = x.emo; o.serie = B.serieDe(x.emo); if (x.serie != null && x.serie !== o.serie) { return null; } if (x.serie == null) { o.vieja = 1; }  if (x.lado === "d" || x.lado === "i") { o.lado = x.lado; } if (x.sexo === "m" || x.sexo === "h") { o.sexo = x.sexo; } if (B.EDADES.indexOf(x.edad) >= 0) { o.edad = x.edad; }
      var rol = pair(x.rol, 40, false), alt = pair(x.alt, 300, false); if (x.rol != null && !rol) { return null; } if (x.alt != null && !alt) { return null; } o.rol = rol; o.alt = alt.es || alt.en ? alt : d;
    }
    if (x.df != null && B.DF.indexOf(x.df) < 0) { return null; } if (x.df) { o.df = x.df; }
    if (x.estilo != null && x.estilo !== "realista" && x.estilo !== "ilustrada") { return null; } if (x.estilo === "ilustrada") { o.estilo = "ilustrada"; }
    if (Array.isArray(x.sit)) { var si = x.sit.filter(function (v, i, a) { return B.SITS.some(function (y) { return y[0] === v; }) && a.indexOf(v) === i; }).slice(0, 4); if (si.length) { o.sit = si; } }
    if (Array.isArray(x.tr) && x.tr.length === 3 && x.tr.every(function (v, i, a) { return typeof v === "string" && PHOTO_ID.test(v) && a.indexOf(v) === i; }) && x.tr.indexOf(x.id) >= 0) { o.tr = x.tr.slice(); }
    return o;
  };
  B.photoFile = function (id) { return "banco/fotos/" + id + ".webp"; };
  B.photoMini = function (id) { return "banco/fotos/" + id + "-mini.webp"; };
  var CAT = null, catP = null;
  B.loadCat = function () {
    if (CAT) { return Promise.resolve(CAT); }
    if (!catP) {
      catP = fetch("banco/catalogo.json?v=" + V(), { credentials: "same-origin" }).then(function (r) { if (!r.ok) { throw new Error("http " + r.status); } return r.text(); }).then(function (t) {
        if (t.length > 2097152) { throw new Error("catálogo demasiado grande"); }
        var j = JSON.parse(t), seen = {};
        var list = (j && typeof j === "object" && Array.isArray(j.fotos) ? j.fotos : []).slice(0, 3000).map(B.cleanPhoto).filter(function (f) { if (!f || seen[f.id]) { return false; } seen[f.id] = 1; return true; });
        CAT = { fotos: list }; return loadAv().then(function () { return CAT; });
      }).catch(function () { CAT = CAT || { fotos: [] }; return loadAv().then(function () { return CAT; }); });
    }
    return catP;
  };
  B._resetCat = function () { CAT = null; catP = null; AVC = null; };
  var AVC = null, TXK = ["es", "en", "pt", "fr"];
  function loadAv() {
    if (AVC) { return Promise.resolve(AVC); }
    return fetch("banco/avatares/avatares.json?v=" + V(), { credentials: "same-origin" }).then(function (r) { if (!r.ok) { throw new Error("http " + r.status); } return r.json(); }).then(function (j) {
      var tx = function (o) { var x = {}; TXK.forEach(function (l) { x[l] = o && typeof o[l] === "string" ? o[l].slice(0, 300) : ""; }); return x; }, seen = {};
      AVC = (j && Array.isArray(j.av) ? j.av : []).slice(0, 60).filter(function (a) { return a && typeof a.id === "string" && /^[a-z][a-z0-9-]{1,30}$/.test(a.id) && !seen[a.id] && (seen[a.id] = 1); })
        .map(function (a) { return { id: a.id, n: tx(a.n), rol: tx(a.rol), d: tx(a.d), sexo: a.sexo === "h" ? "h" : a.sexo === "m" ? "m" : "", expr: Array.isArray(a.expr) ? a.expr.filter(function (e) { return typeof e === "string" && /^[a-z][a-z0-9]{0,19}$/.test(e); }).slice(0, 12) : ["normal"], v: typeof a.v === "number" ? a.v : 1, ropas: (Array.isArray(a.ropas) ? a.ropas : []).filter(function (r) { return r && /^[a-z][a-z0-9-]{1,20}$/.test(String(r.id || "")); }).slice(0, 12).map(function (r) { return { id: r.id, n: tx(r.n) }; }), ropaDef: typeof a.ropaDef === "string" && /^[a-z][a-z0-9-]{1,20}$/.test(a.ropaDef) ? a.ropaDef : "" };    });
      return AVC;
    }).catch(function () { AVC = []; return AVC; });
  }
  B.avatares = function () { return AVC || []; };
  B.avatar = function (id) { return (AVC || []).filter(function (a) { return a.id === id; })[0] || null; };
  B.avatarNuevo = function (id) { var a = B.avatar(id), r = a && a.ropaDef; return r && r !== "oficina" && a.ropas.some(function (x) { return x.id === r; }) ? { ro: r } : {}; };
  B.avatarMini = function (id) { return "banco/avatares/" + id + "-mini.webp"; };
  B.trio = function (id) { var f = B.photo(id); return f && f.tr && f.tr[0] === id && B.photo(f.tr[1]) && B.photo(f.tr[2]) ? f.tr.slice() : null; };
  B.lista = function () { return CAT ? CAT.fotos.slice() : []; };
  B.LISTON = "";
  B.personas = function () { var t = B.todasPersonas(), c = t.filter(function (p) { return p.n >= B.EMOS.length; }); if (c.length >= 4) { B.LISTON = "todas"; return c; } B.LISTON = "pie"; var pie = B.SERIES[0][2]; return t.filter(function (p) { return pie.every(function (g) { return p.emos[g]; }); }); };
  B.todasPersonas = function () {
    var by = {}, out = []; (CAT ? CAT.fotos : []).forEach(function (f) { if (!f.per || f.vieja) { return; } var p = by[f.per]; if (!p) { p = by[f.per] = { per: f.per, rol: f.rol, sexo: f.sexo || "", edad: f.edad || "", estilo: f.estilo || "realista", df: f.df || "", emos: {} }; out.push(p); } if (!p.emos[f.emo]) { p.emos[f.emo] = f.id; } if (!p.rol || !(p.rol.es || p.rol.en)) { p.rol = f.rol; } });
    out.forEach(function (p) { p.n = Object.keys(p.emos).length; p.cara = p.emos.normal || p.emos.fnormal || p.emos.explica || p.emos[Object.keys(p.emos)[0]]; }); return out;
  };
  B.persona = function (per) { return B.todasPersonas().filter(function (p) { return p.per === per; })[0] || null; };
  function enFotos(f) { return (!f.per || !!f.vieja) && f.c.some(function (c) { return B.ESC_CATS.indexOf(c) < 0; }); }
  B.enFotos = enFotos;
  B.photo = function (id) { return CAT ? CAT.fotos.filter(function (f) { return f.id === id; })[0] || null : null; };
  function courseLang() { var p = CS.Editor && CS.Editor.project; return CS.cl(p && p.lang); }
  function photoDesc(f, lang) { return f.d[CS.cl(lang)] || ""; }
  function autoHint(lang, f) {
    if (f && !f.d[CS.cl(lang)]) { return "Escríbela en " + CS.langNameEs(lang) + ", el idioma del curso: el banco no tiene descripciones en ese idioma."; }
    return "Escrita automáticamente en " + CS.langNameEs(lang) + ", el idioma del curso. Revísala y cámbiala si hace falta.";
  }
  function catName(id) { var c = B.CATS.filter(function (y) { return y[0] === id; })[0]; return c ? (EN() ? c[2] : c[1]) : ""; }
  function photoName(f) { return B.txt(f.n, CS.uiLang()); }
  B.licShort = function (c) {
    var li = c && own(B.LIC, c.l) ? B.LIC[c.l] : null; if (!li) { return ""; }
    return L("Licencia: " + li.n, "Licence: " + li.en) + (c.o ? L(" · Origen: ", " · Source: ") + CS.au(c.o) : "");
  };
  B.usesPhotos = function (p) { return B.credits(p).some(function (x) { return x.c && x.c.s === "banco"; }) || /"bank":\{"t":"b"/.test(JSON.stringify(p.slides)); };

  function getBlob(url, max) {
    return fetch(url + "?v=" + V(), { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) { throw new Error("http " + r.status); } return r.blob();
    }).then(function (b) { if (!b.size || b.size > max) { throw new Error("archivo no válido"); } return b; });
  }
  B.poseBlob = function (pid, gid, flip) {
    if (!pers(pid) || !gesto(gid)) { return Promise.reject(new Error("pose desconocida")); }
    return getBlob(B.poseFile(pid, gid), 300000).then(function (b) {
      b = new Blob([b], { type: "image/webp" });
      return flip ? mirror(b) : b;
    });
  };
  async function mirror(b) {
    var bm = await createImageBitmap(b), c = document.createElement("canvas");
    c.width = bm.width; c.height = bm.height;
    var x = c.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(bm, 0, 0); bm.close();
    var out = await new Promise(function (r) { c.toBlob(r, "image/webp", 0.9); });
    if (!out || out.type !== "image/webp") { out = await new Promise(function (r) { c.toBlob(r, "image/png"); }); }
    c.width = c.height = 0;
    return out;
  }
  B.iconBlob = function (id, color) {
    return new Promise(function (res, rej) {
      if (!CS.icon(id)) { rej(new Error("icono desconocido")); return; }
      var c = document.createElement("canvas"); c.width = c.height = 512;
      CS.drawIcon(c.getContext("2d"), id, 256, 256, 448, color || "#191919");
      c.toBlob(function (b) { c.width = c.height = 0; if (b) { res(b); } else { rej(new Error("lienzo")); } }, "image/png");
    });
  };
  function themeColor() {
    var p = CS.Editor && CS.Editor.project, th = p && p.theme;
    if (!th) { return "#191919"; }
    return CS.readable ? CS.readable(th.primary, th.bg || "#ffffff") : th.primary;
  }
  B.iconAsset = function (id, color) {
    var key = "aico" + String(id).replace(/[^a-z0-9]/gi, "") + String(color || "").replace(/[^0-9a-f]/gi, "").toLowerCase();
    if (CS.assets.has(key)) { return key; }
    var c = document.createElement("canvas"); c.width = c.height = 512;
    CS.drawIcon(c.getContext("2d"), id, 256, 256, 448, color || "#191919");
    var d = c.toDataURL("image/png"), bin = atob(d.slice(d.indexOf(",") + 1)), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { u8[i] = bin.charCodeAt(i); }
    c.width = c.height = 0;
    CS.assets.set(key, { blob: new Blob([u8], { type: "image/png" }), type: "image/png", w: 512, h: 512 });
    return key;
  };
  B.cleanIconBank = function (bk) {
    if (!bk || typeof bk !== "object" || bk.t !== "i" || !CS.icon(bk.id)) { return null; }
    var o = { t: "i", id: bk.id }, bc = CS.color(bk.c, null), bl = CS.color(bk.col, null);
    if (bc) { o.c = bc; } if (bl) { o.col = bl; }
    return o;
  };
  B.iconColor = function (p, s, e, bg) {
    var b = e && e.bank; if (!b || b.t !== "i") { return null; }
    if (b.c) { return b.c; }
    var th = p.theme;
    if (!bg) { try { bg = (e && e.bg) || CS.effectiveBg(s, th); } catch (x) { bg = null; } }
    return CS.readable(th.primary, bg || th.bg || "#ffffff");
  };
  B.syncIcons = function (p) {
    if (!p || !p.theme || !p.slides) { return 0; }
    var n = 0, th = p.theme;
    p.slides.forEach(function (s) {
      var sb = null; try { sb = CS.effectiveBg(s, th); } catch (x) { sb = null; } sb = sb || th.bg || "#ffffff";
      var seen = new Set();
      function visit(o, bg) {
        if (!o || typeof o !== "object" || seen.has(o)) { return; }
        seen.add(o);
        if (Array.isArray(o)) { o.forEach(function (x) { visit(x, bg); }); return; }
        if (o.bank && o.bank.t === "i" && typeof o.asset === "string" && CS.icon(o.bank.id)) {
          var want = o.bank.c || CS.readable(th.primary, bg);
          if (o.bank.col !== want || !CS.assets.has(o.asset)) { o.asset = B.iconAsset(o.bank.id, want); o.bank.col = want; n++; }
        }
        Object.keys(o).forEach(function (k) { var v = o[k]; if (v && typeof v === "object" && k !== "bank") { visit(v, bg); } });
      }
      (s.cells || []).forEach(function (e) {
        if (!e) { return; }
        if (e.kind === "card") { ["front", "back"].forEach(function (f) { var fb = sb; try { fb = CS.cardFace(e, f, th).c1 || sb; } catch (x) { fb = sb; } visit(e[f], fb); }); }
        visit(e, e.bg || sb);
      });
      visit(s, sb);
    });
    return n;
  };
  var sync0 = CS.syncThemeTokens;
  CS.syncThemeTokens = function (p) {
    var r = sync0.apply(this, arguments), n = B.syncIcons(p);
    var E = CS.Editor;
    if (n && E && E.project === p) { setTimeout(function () { if (E.project === p) { E.showImages(); E.redraw(); if (E.renderThumbs) { E.renderThumbs(true); } } }, 0); }
    return r + n;
  };

  var dlg = null, O = null, st = null;
  var TABS = [["subir", "Subir"], ["banco", "Banco de Lienzoo"], ["pixabay", "Buscar gratis (Pixabay)"]];
  var lastTab = "subir", lastBank = null;
  function $(id) { return document.getElementById(id); }
  function build() {
    dlg = h("dialog", { class: "bco-dlg", id: "dlg-img", "aria-labelledby": "bco-h" });
    document.body.appendChild(dlg);
    dlg.addEventListener("close", function () {
      var op = O && O.opener; O = null;
      if (op && document.contains(op)) { op.focus(); }
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) { dlg.close(); } });
    dlg.addEventListener("paste", function (e) {
      if (!O || st.tab !== "subir") { return; }
      var f = filesOf(e.clipboardData)[0];
      if (f) { e.preventDefault(); useFile(f); }
    });
  }
  function filesOf(dt) {
    var out = [];
    if (!dt) { return out; }
    Array.prototype.forEach.call(dt.items || [], function (it) { if (it.kind === "file") { var f = it.getAsFile(); if (f) { out.push(f); } } });
    if (!out.length) { Array.prototype.forEach.call(dt.files || [], function (f) { out.push(f); }); }
    return out;
  }
  function useFile(f) { var o = O, t = esc(); dlg.close(); if (o && o.onFile) { o.onFile(f, t); } }
  function esc() { return O && O.escena ? ({ fondos: "f", ep: "p", av: "p", eo: "o" }[st && st.bank] || O.escena) : ""; }

  B.close = function () { if (dlg && dlg.open) { dlg.close(); } };
  B.isOpen = function () { return !!(dlg && dlg.open); };
  B.open = function (o) {
    if (!CAT) { var o0 = o || {}; o0.opener = o0.opener || document.activeElement; B.loadCat().then(function () { B.open(o0); }); return; }
    if (!dlg) { build(); }
    O = o || {};
    O.opener = O.opener || document.activeElement;
    if (O.escena) { O.tab = O.tab || "banco"; }
    st = { tab: O.tab || (lastTab === "banco" || lastTab === "pixabay" ? lastTab : "subir"), bank: O.bank === false ? "fondos" : lastBank || (CAT.fotos.length ? "fotos" : "fondos"), q: "", chip: "", estilo: "", person: null, sel: null, pix: st && st.pix ? st.pix : null };
    if (O.escena) { st.bank = { f: "fondos", p: "ep", o: "eo" }[O.escena] || "fondos"; st.fd = null; if (O.escena === "p" && O.sub === "av" && B.avatares().length) { st.bank = "av"; } }
    var bq = String(O.buscar || "").trim().slice(0, 100); if (bq) { st.tab = "pixabay"; var px = pixState(); if (px.q !== bq) { st.pix = { q: bq, cat: "", foto: px.foto, ilus: px.ilus, horiz: px.horiz, res: null, page: 1, err: "", busy: false }; seq++; } }
    if (O.bank === false && st.bank !== "fondos") { st.bank = "fondos"; }
    if (st.bank === "fotos" && !CAT.fotos.length) { st.bank = "fondos"; }
    dlg.innerHTML = "";
    var close = h("button", { type: "button", class: "gal-x bco-x", id: "bco-close", "aria-label": "Cerrar", onclick: function () { dlg.close(); } });
    close.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    var tl = tablist("bco-tabs", "Origen de la imagen", TABS.filter(function (t) { return !O.escena || t[0] !== "pixabay" || O.escena === "f"; }).map(function (t) { return t[0] === "subir" ? [t[0], L("Subir", "Upload", "banco.subir")] : t; }), st.tab, function (id) { st.tab = id; lastTab = id; st.sel = null; paintBody(); paintFoot(); }, "bco-panel");
    var lzl = CS.EdIdiomas && CS.EdIdiomas.lang && CS.EdIdiomas.lang();
    dlg.appendChild(h("div", { class: "bco-head" }, [lzl ? h("h2", { id: "bco-h" }, ["Elegir imagen · solo ", CS.EdIdiomas.langShort(lzl)]) : h("h2", { id: "bco-h", text: O.escena ? { f: "Elegir fondo", p: O.cambiar ? "Cambiar la imagen" : "Elegir persona", o: "Elegir objeto" }[O.escena] : "Elegir imagen" }), close]));
    dlg.appendChild(h("div", { class: "bco-tabsrow" }, [tl]));
    dlg.appendChild(h("div", { class: "bco-body", id: "bco-panel", role: "tabpanel", "aria-labelledby": "bco-tabs-" + st.tab }));
    dlg.appendChild(h("div", { class: "bco-foot", id: "bco-foot" }));
    paintBody(); paintFoot();
    dlg.showModal();
    var t = (bq && $("bco-pq")) || $("bco-tabs-" + st.tab); if (t) { t.focus(); }
  };

  function tablist(id, label, tabs, cur, on, panel) {
    var tl = h("div", { class: "bco-tablist", role: "tablist", id: id, "aria-label": label });
    tabs.forEach(function (t, i) {
      var b = h("button", { type: "button", role: "tab", class: "bco-tab", id: id + "-" + t[0], "aria-selected": t[0] === cur ? "true" : "false", "aria-controls": panel, tabindex: t[0] === cur ? "0" : "-1", text: t[1] });
      b.addEventListener("click", function () { if (t[0] !== cur) { cur = t[0]; mark(); on(t[0]); } b.focus(); });
      b.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (n == null) { return; }
        e.preventDefault(); n = (n + tabs.length) % tabs.length; var nb = $(id + "-" + tabs[n][0]); cur = tabs[n][0]; mark(); on(tabs[n][0]); nb.focus();
      });
      tl.appendChild(b);
    });
    function mark() {
      Array.prototype.forEach.call(tl.children, function (b) { var on2 = b.id === id + "-" + cur; b.setAttribute("aria-selected", on2 ? "true" : "false"); b.tabIndex = on2 ? 0 : -1; });
      var p = $(panel); if (p) { p.setAttribute("aria-labelledby", id + "-" + cur); }
    }
    return tl;
  }
  function chips(id, label, list, cur, on) {
    var row = h("div", { class: "bco-chips", role: "group", "aria-label": label, id: id });
    list.forEach(function (c) {
      row.appendChild(h("button", { type: "button", class: "bco-chip", "data-v": c[0], "aria-pressed": c[0] === cur ? "true" : "false", text: c[1], onclick: function () { on(c[0]); } }));
    });
    return row;
  }
  function grid(id, label, items, selKey, onSel, onOpen) {
    var g = h("ul", { class: "bco-grid", id: id, "aria-label": label });
    var first = true, hasSel = items.some(function (it) { return it.key === selKey; });
    items.forEach(function (it, i) {
      var b = h("button", { type: "button", class: "bco-cell" + (it.cls ? " " + it.cls : ""), "data-key": it.key, "aria-label": it.name, title: it.title || it.name,
        "aria-pressed": it.open ? null : (it.key === selKey ? "true" : "false"), tabindex: (hasSel ? it.key === selKey : first) ? "0" : "-1" }, it.kids);
      first = false;
      b.addEventListener("click", function () { if (it.open) { onOpen(it); } else { onSel(it); } });
      b.addEventListener("dblclick", function () { if (!it.open && st.sel && st.sel.key === it.key) { insert(); } });
      b.addEventListener("keydown", function (e) { gridKey(e, g, i); });
      g.appendChild(h("li", null, [b]));
    });
    return g;
  }
  function gridKey(e, g, i) {
    var bs = Array.prototype.slice.call(g.querySelectorAll(".bco-cell")), n = null;
    if (!bs.length) { return; }
    var top0 = bs[0].offsetTop, cols = bs.filter(function (b) { return b.offsetTop === top0; }).length || 1;
    if (e.key === "ArrowRight") { n = i + 1; } else if (e.key === "ArrowLeft") { n = i - 1; }
    else if (e.key === "ArrowDown") { n = i + cols; } else if (e.key === "ArrowUp") { n = i - cols; }
    else if (e.key === "Home") { n = 0; } else if (e.key === "End") { n = bs.length - 1; }
    if (n == null) { return; }
    e.preventDefault(); n = Math.max(0, Math.min(bs.length - 1, n));
    bs.forEach(function (b, k) { b.tabIndex = k === n ? 0 : -1; }); bs[n].focus();
  }
  function select(it) {
    st.sel = it;
    var g = dlg.querySelector(".bco-grid");
    if (g) { Array.prototype.forEach.call(g.querySelectorAll(".bco-cell[aria-pressed]"), function (b) { var on = b.getAttribute("data-key") === it.key; b.setAttribute("aria-pressed", on ? "true" : "false"); if (on) { Array.prototype.forEach.call(g.querySelectorAll(".bco-cell"), function (x) { x.tabIndex = x === b ? 0 : -1; }); } }); }
    if (it.pix) { paintAlt(); }
    paintFoot();
  }

  function paintBody() {
    var p = $("bco-panel"); p.innerHTML = "";
    dlg.classList.toggle("bco-fot", st.tab === "banco" && st.bank === "fotos");
    if (st.tab === "subir") { paintSubir(p); } else if (st.tab === "banco") { paintBanco(p); } else { paintPix(p); }
  }
  function paintSubir(p) {
    var drop = h("div", { class: "bco-drop", id: "bco-drop", tabindex: "0", role: "button", "aria-describedby": "bco-drop-h", "aria-label": "Elegir, soltar o pegar una imagen",
      onclick: pick, onkeydown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } } });
    drop.innerHTML = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>';
    drop.appendChild(h("span", { id: "bco-drop-h", text: "Arrastra una imagen aquí o pégala con Ctrl+V. JPG, PNG, WebP o GIF (20 MB como mucho)." }));
    drop.addEventListener("dragover", function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0) { e.preventDefault(); drop.classList.add("over"); } });
    drop.addEventListener("dragleave", function () { drop.classList.remove("over"); });
    drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("over"); var f = filesOf(e.dataTransfer)[0]; if (f) { useFile(f); } });
    function pick() { var o = O; if (o && o.pickFile) { o.pickFile(esc()); } }
    p.appendChild(drop);
    p.appendChild(h("div", { class: "pactions bco-upacts" }, [
      h("button", { type: "button", class: "btn ghost sm", id: "bco-pick", text: "Elegir del ordenador", onclick: pick }),
      O.library ? h("button", { type: "button", class: "btn ghost sm", id: "bco-lib", text: "Imágenes del curso", disabled: CS.assets.size ? null : "disabled", onclick: function () { var o = O, op = o.opener; dlg.close(); o.library(op); } }) : null
    ]));
    if (O.escena === "p") { p.appendChild(h("p", { class: "hint", id: "bco-sinfondo", text: "Mejor una imagen sin fondo (PNG o WebP): la persona se pone encima del fondo de la escena." })); }
    p.appendChild(h("p", { class: "hint", text: "La imagen se queda en tu equipo: se guarda dentro del curso." }));
  }
  function paintBanco(p) {
    var sub = O.bank === false ? [["fondos", "Fondos"]] : (CAT.fotos.length ? [["fotos", "Fotos"]] : []).concat([["fondos", "Fondos"], ["ep", "Personas"]].concat((O.escena || (O.cell && CS.Narracion && CS.Narracion.avTab(O.cell))) && B.avatares().length ? [["av", "Avatares"]] : []).concat([["eo", "Objetos"], ["personajes", "Personajes"], ["iconos", "Iconos"]]));
    p.appendChild(tablist("bco-btabs", "Banco de Lienzoo", sub, st.bank, function (id) { st.bank = id; if (!O.escena) { lastBank = id; } st.q = ""; st.chip = ""; st.estilo = ""; st.person = null; st.sel = null; var qi = $("bco-q"); if (qi) { qi.value = ""; } paintBank(); paintFoot(); }, "bco-bpanel"));
    var inp = h("input", { type: "search", id: "bco-q", class: "bco-q", maxlength: "60", autocomplete: "off", placeholder: "Buscar en el banco", "aria-label": "Buscar en el banco" });
    inp.addEventListener("input", function () { st.q = inp.value; st.person = null; paintBank(true); });
    var sb = h("div", { class: "bco-search" }, [lupa(), inp]);
    p.appendChild(h("div", { class: "bco-bpanel", id: "bco-bpanel", role: "tabpanel", "aria-labelledby": "bco-btabs-" + st.bank }, [sb, h("div", { id: "bco-bres" })]));
    paintBank();
  }
  function lupa() {
    var s = h("span", { class: "bco-lupa", "aria-hidden": "true" });
    s.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    return s;
  }
  function count(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function paintBank(keepFocus) {
    var box = $("bco-bres"); if (!box) { return; }
    dlg.classList.toggle("bco-fot", st.bank === "fotos" || st.bank === "fondos" || /^e[po]$/.test(st.bank) || st.bank === "av");
    var q = fold(st.q).trim(), words = q ? q.split(/\s+/) : [];
    var match = function (hay) { hay = fold(hay); return words.every(function (w) { return hay.indexOf(w) >= 0; }); };
    box.innerHTML = "";
    var reChip = function (v) { st.chip = v; st.person = null; paintBank(); var b = box.querySelector('.bco-chip[data-v="' + v + '"]'); if (b) { b.focus(); } };
    if (st.bank === "fondos" || /^e[po]$/.test(st.bank)) {
      paintEscena(box, words.length ? match : null, reChip);
    } else if (st.bank === "av") {
      paintAvatares(box, words.length ? match : null);
    } else if (st.bank === "fotos") {
      paintPhotos(box, words.length ? match : null, reChip);
    } else if (st.bank === "personajes") {
      paintPeople(box, words.length ? match : null);
    } else {
      var grp = IGROUPS.filter(function (g) { return g[0] === st.chip; })[0], ids = grp && grp[2] ? grp[2].split(" ") : null;
      var ics = CS.searchIcons(st.q).filter(function (ic) { return !ids || ids.indexOf(ic.id) >= 0; });
      box.appendChild(chips("bco-ichips", "Filtrar los iconos", IGROUPS.map(function (g) { return [g[0], g[1]]; }), st.chip, reChip));
      box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(ics.length, "icono", "iconos") + " · toman el color del tema" }));
      var col = themeColor();
      box.appendChild(grid("bco-grid", "Iconos", ics.map(function (ic) {
        var sv = CS.iconSvg(ic.id, 28); sv.style.color = col;
        return { key: "i" + ic.id, name: ic.n, kids: [sv], icon: ic, cls: "ico" };
      }), st.sel && st.sel.key, select));
    }
    if (!box.querySelector(".bco-cell")) { box.appendChild(h("p", { class: "bco-empty", text: L("No hay nada con «" + CS.au(st.q) + "» en esta pestaña.", "Nothing matches «" + CS.au(st.q) + "» in this tab.") })); }
    if (keepFocus) { var qi = $("bco-q"); if (qi && document.activeElement !== qi) { qi.focus(); } }
  }
  B.SITS = [["tienda", "Tienda"], ["oficina", "Oficina"], ["sanidad", "Sanidad"], ["almacen", "Almacén"], ["formacion", "Formación"], ["hosteleria", "Hostelería"], ["casa", "Casa"], ["compliance", "Compliance"]];
  function tcx(c, t) { var I = window.CuriI18n; return I && I.tc ? I.tc(c, t) : t; }
  B.ETQ = [["normal", "Normal"], ["alegria", "Alegría"], ["duda", "Duda"], ["enfado", "Enfado"], ["preocupa", "Preocupación"], ["explica", "Explica"], ["saluda", "Saluda"], ["sentada", "En una silla"], ["frente", "De frente"], ["objeto", "Con objeto"]];
  function etq(g, chip) { var se = B.serieDe(g); return se === chip || g === chip || (/^[fs]/.test(g) && g.slice(1) === chip && ["normal", "alegria", "duda", "enfado", "explica", "saluda"].indexOf(chip) >= 0); }
  function paintEscena(box, match, reChip) {
    var ui = CS.uiLang(), b = st.bank, items, uso = O.usadas || [], esc0 = !!O.escena;
    var hay = function (f) { return !match || match([B.txt(f.n, ui), B.txt(f.d, ui), B.txt(f.k, ui), f.n.es, f.n.en, f.k.es, f.k.en].join(" ")); };
    var cel = function (f, extra, more) { var im = h("img", { alt: "", width: "200", height: String(Math.round(200 * f.h / f.w)), src: B.photoMini(f.id) + "?v=" + V(), decoding: "async", loading: "lazy" }); return Object.assign({ key: "b" + f.id, name: photoName(f) + (extra ? " · " + extra : ""), title: photoName(f), kids: [im].concat(extra ? [h("span", { class: "bco-new", "aria-hidden": "true", text: extra })] : []), photo: f, cls: "foto esc" + (f.h > f.w ? " vert" : "") }, more || {}); };
    var wrap = h("div", { class: "bco-fwrap" }), det = function () { wrap.appendChild(h("div", { class: "bco-fdet", id: "bco-fdet" })); box.appendChild(wrap); if (!esc0) { paintDetail(false); } };
    var pick = esc0 ? select : function (it) { select(it); paintDetail(!!it.photo); };
    var sits = function (fs) { return B.SITS.filter(function (x) { return fs.some(function (f) { return (f.sit || []).indexOf(x[0]) >= 0; }); }).map(function (x) { return [x[0], tcx("sit", x[1])]; }); };
    if (b === "fondos") {
      var pri = esc0 ? (O.primero || []).map(function (id) { return B.photo(id); }).filter(Boolean) : [], todos = CAT.fotos.filter(function (f) { return f.c.indexOf("fondos") >= 0 || (esc0 && f.tr && f.tr[0] === f.id); });
      var sch = sits(todos), fchips = [["", "Todos"]].concat(sch).concat(todos.some(function (f) { return f.estilo === "ilustrada"; }) ? [["ilustrado", "Ilustrado"]] : []).concat(FCHIPS.slice(1)); if (st.chip && !fchips.some(function (c) { return c[0] === st.chip; })) { st.chip = ""; }
      box.appendChild(chips("bco-fchips", "Filtrar los fondos", fchips, st.chip, reChip));
      var fs = pri.concat(todos.filter(function (f) { return pri.indexOf(f) < 0; })).filter(function (f) { return hay(f) && (!st.chip || (st.chip === "ilustrado" ? f.estilo === "ilustrada" : (f.sit || []).indexOf(st.chip) >= 0)); });
      var pre = CS.FONDOS.filter(function (f) { return f.ill && (!st.chip || (FTAGS[f.id] || []).indexOf(st.chip) >= 0) && (!match || match(f.name + " " + CS.au(nameEn(f.name)))); });
      items = (esc0 && !st.chip ? [{ key: "liso", name: "Liso (sin foto)", kids: [h("span", { class: "bco-liso", "aria-hidden": "true" })], liso: true, cls: "foto esc" }] : []).concat(fs.map(function (f) { return cel(f, f.c.indexOf("conversaciones") >= 0 ? "con personas" : ""); }))
        .concat(pre.map(function (f) { return { key: "f" + f.id, name: f.name, kids: [h("img", { alt: "", width: "192", height: "108", src: "fondos/" + f.mini + "?v=" + V(), decoding: "async", loading: "lazy" })], fondo: f, cls: "foto esc" }; }));
      box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(fs.length + pre.length, "fondo", "fondos") + (esc0 ? " · y el fondo liso" : " · fotos decorativas") }));
      wrap.appendChild(grid("bco-grid", "Fondos", items, st.sel && st.sel.key, pick)); det();
    } else if (b === "eo") {
      var to = CAT.fotos.filter(function (f) { return f.c.indexOf("objetos") >= 0; }), och = sits(to); if (st.chip && !och.some(function (c) { return c[0] === st.chip; })) { st.chip = ""; }
      if (och.length) { box.appendChild(chips("bco-ochips", "Filtrar los objetos", [["", "Todos"]].concat(och), st.chip, reChip)); }
      var os = to.filter(function (f) { return hay(f) && (!st.chip || (f.sit || []).indexOf(st.chip) >= 0); });
      box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(os.length, "objeto", "objetos") + " · sin fondo" }));
      wrap.appendChild(grid("bco-grid", "Objetos", os.map(function (f) { return cel(f, ""); }), st.sel && st.sel.key, pick)); det();
    } else {
      var ch = [["", "Todas"], ["m", "Mujer"], ["h", "Hombre"], ["20-35", tcx("edad", "20–35")], ["35-55", tcx("edad", "35–55")], ["55+", "Más de 55"]].concat(B.ETQ.map(function (x) { return [x[0], B.serieDe(x[0]) === "pie" && CS.Conversa ? CS.Conversa.emoCorta(x[0]) : x[1]]; }));
      var todas = B.personas(), dos = todas.some(function (p) { return p.estilo === "ilustrada"; }) && todas.some(function (p) { return p.estilo !== "ilustrada"; });
      if (!dos) { st.estilo = ""; }
      else { box.appendChild(chips("bco-estchips", "Filtrar por estilo", [["realista", "Realistas"], ["ilustrada", "Ilustradas"]], st.estilo || "", function (v) { st.estilo = st.estilo === v ? "" : v; st.person = null; st.sel = null; paintBank(); paintFoot(); var b = box.querySelector('#bco-estchips .bco-chip[data-v="' + v + '"]'); if (b) { b.focus(); } })); }
      if (st.estilo) { todas = todas.filter(function (p) { return p.estilo === st.estilo; }); }
      box.appendChild(chips("bco-echips", "Filtrar las personas", ch, st.chip, reChip));
      var porEtq = B.ETQ.some(function (x) { return x[0] === st.chip; });
      var ps = todas.filter(function (p) { return (!st.chip || porEtq || p.sexo === st.chip || p.edad === st.chip) && (!match || match(B.txt(p.rol, ui) + " " + (p.rol ? p.rol.es + " " + p.rol.en : "") + " " + (p.sexo === "m" ? "mujer woman" : "hombre man"))); });
      var una = !esc0 && !porEtq && st.person ? todas.filter(function (p) { return p.per === st.person; })[0] : null;
      if (porEtq || una) {
        var fotos = [], nom = function (p) { return B.txt(p.rol, ui) || p.per; };
        (una ? [una] : ps).forEach(function (p) { B.EMOS.forEach(function (g) { if (p.emos[g] && (una || etq(g, st.chip))) { var f = B.photo(p.emos[g]); if (f) { fotos.push(cel(f, "", { name: nom(p) + ", " + (CS.Conversa ? CS.Conversa.emo(g, p) : g) + (esc0 && uso.indexOf(p.per) >= 0 ? " · " + "ya está en la conversación" : ""), persona: esc0 ? p : null, g: g, usada: esc0 && uso.indexOf(p.per) >= 0, key: "b" + f.id })); } } }); });
        box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(fotos.length, "imagen", "imágenes") + (una ? " · " + nom(una) : "") }));
        if (una) { box.appendChild(h("button", { type: "button", class: "btn ghost sm bco-back", id: "bco-back", text: "← Todas las personas", onclick: function () { st.person = null; st.sel = null; paintBank(); paintFoot(); var c = box.querySelector(".bco-cell"); if (c) { c.focus(); } } })); }
        wrap.appendChild(grid("bco-grid", "Personas", fotos, st.sel && st.sel.key, function (it) { if (it.usada) { var c = $("bco-count"); if (c) { c.textContent = "Esta persona ya está en la conversación: elige otra."; } return; } pick(it); })); det(); return;
      }
      box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(ps.length, "persona", "personas") + " · " + "pulsa una para ver sus posturas" }));
      wrap.appendChild(grid("bco-grid", "Personas", ps.map(function (p) {
        var f = B.photo(p.cara), ya = esc0 && uso.indexOf(p.per) >= 0, nm = B.txt(p.rol, ui) || p.per;
        return { key: "e" + p.per, name: nm + ", " + count(p.n, "postura", "posturas") + (ya ? " · " + "ya está en la conversación" : ""), kids: [h("img", { alt: "", src: B.photoMini(f.id) + "?v=" + V(), decoding: "async", loading: "lazy" }), h("span", { class: "bco-pn", "aria-hidden": "true" }, [h("b", { text: nm }), h("span", { text: ya ? "Ya está en la conversación" : count(p.n, "postura", "posturas") })])], persona: p, usada: ya, cls: "pers esc" + (ya ? " usada" : ""), open: !esc0 };
      }), st.sel && st.sel.key, function (it) { if (it.usada) { var c = $("bco-count"); if (c) { c.textContent = "Esta persona ya está en la conversación: elige otra."; } return; } select(it); paintEmos(); }, function (it) { st.person = it.persona.per; st.sel = null; paintBank(); paintFoot(); var c = box.querySelector(".bco-cell"); if (c) { c.focus(); } }));
      wrap.appendChild(h("div", { class: "bco-fdet", id: "bco-fdet" })); box.appendChild(wrap); if (esc0) { paintEmos(); } else { var bx = $("bco-fdet"); if (bx) { bx.appendChild(h("p", { class: "hint bco-fnone", text: "Pulsa una persona para ver sus posturas y elegir una." })); } }
    }
  }
  function paintAvatares(box, match) {
    var ui = CS.uiLang(), uso = O.usadas || [], wrap = h("div", { class: "bco-fwrap" });
    var as = B.avatares().filter(function (a) { return !match || match([B.txt(a.n, ui), B.txt(a.rol, ui), B.txt(a.d, ui), a.n.es, a.n.en, a.rol.es, a.rol.en, a.sexo === "m" ? "mujer woman" : a.sexo === "h" ? "hombre man" : ""].join(" ")); });
    box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(as.length, "avatar", "avatares") + " · " + (as.length === 1 ? "habla y mueve la boca" : "hablan y mueven la boca") }));
    wrap.appendChild(grid("bco-grid", "Avatares", as.map(function (a) {
      var nm = B.txt(a.n, ui) || a.id, ya = uso.indexOf("av:" + a.id) >= 0;
      return { key: "a" + a.id, name: nm + ", " + B.txt(a.rol, ui) + (ya ? " · " + "ya está en la conversación" : ""), kids: [h("img", { alt: "", src: B.avatarMini(a.id) + "?v=" + V() + "." + a.v, decoding: "async", loading: "lazy" }), h("span", { class: "bco-pn", "aria-hidden": "true" }, [h("b", { text: nm }), h("span", { text: ya ? "Ya está en la conversación" : B.txt(a.rol, ui) })])], avatar: a, usada: ya, cls: "pers esc bco-av" + (ya ? " usada" : "") };
    }), st.sel && st.sel.key, function (it) { if (it.usada) { var c = $("bco-count"); if (c) { c.textContent = "Este avatar ya está en la conversación: elige otro."; } return; } select(it); paintAvDet(); }));
    wrap.appendChild(h("div", { class: "bco-fdet", id: "bco-fdet" })); box.appendChild(wrap); paintAvDet();
  }
  function paintAvDet() {
    var box = $("bco-fdet"); if (!box) { return; } box.innerHTML = ""; var a = st.sel && st.sel.avatar, ui = CS.uiLang();
    if (!a) { box.appendChild(h("p", { class: "hint bco-fnone", text: "Elige un avatar para ver cómo es." })); return; }
    box.appendChild(h("h3", { class: "bco-ftit", id: "bco-ftit", text: B.txt(a.n, ui) || a.id }));
    box.appendChild(h("p", { class: "bco-fdesc0", text: B.txt(a.d, ui) }));
    box.appendChild(h("p", { class: "hint", text: "Habla con la voz que elijas en su ficha: mueve la boca, parpadea y hace gestos suaves. En el modo accesible se queda quieto." }));
    box.appendChild(h("p", { class: "hint", text: "Banco de Lienzoo. Licencia libre: puedes usarla en tus cursos." }));
  }
  function paintEmos() {
    var box = $("bco-fdet"); if (!box) { return; } box.innerHTML = ""; var p = st.sel && st.sel.persona;
    if (!p) { box.appendChild(h("p", { class: "hint bco-fnone", text: "Elige una persona para ver sus posturas." })); return; }
    box.appendChild(h("h3", { class: "bco-ftit", id: "bco-ftit", text: B.txt(p.rol, CS.uiLang()) || p.per })); box.appendChild(h("p", { class: "hint", text: "Banco de Lienzoo. Licencia libre: puedes usarla en tus cursos." }));
    B.SERIES.forEach(function (se) { var gs = se[2].filter(function (g) { return p.emos[g]; }); if (!gs.length) { return; } var hid = "bco-se-" + se[0];
      box.appendChild(h("h4", { class: "bco-serie", id: hid, text: B.serieNombre(se[0], p) }));
      var ul = h("ul", { class: "bco-emos", "aria-labelledby": hid }); gs.forEach(function (g) { ul.appendChild(h("li", null, [h("img", { alt: "", src: B.photoMini(p.emos[g]) + "?v=" + V() }), h("span", { text: CS.Conversa ? CS.Conversa.emoCorta(g) : g })])); }); box.appendChild(ul); });
  }
  function paintPhotos(box, match, reChip) {
    dlg.classList.add("bco-fot");
    var cats = B.CATS.filter(function (c) { return CAT.fotos.some(function (f) { return enFotos(f) && f.c.indexOf(c[0]) >= 0; }); });
    if (st.chip && !cats.some(function (c) { return c[0] === st.chip; })) { st.chip = ""; }
    box.appendChild(chips("bco-cchips", "Filtrar las fotos", [["", "Todas"]].concat(cats.map(function (c) { return [c[0], c[1]]; })), st.chip, reChip));
    var ui = CS.uiLang();
    var fs = CAT.fotos.filter(function (f) {
      return enFotos(f) && (!st.chip || f.c.indexOf(st.chip) >= 0) && (!match || match([B.txt(f.n, ui), B.txt(f.d, ui), B.txt(f.k, ui), f.n.es, f.n.en, f.d.es, f.d.en, f.k.es, f.k.en].concat(f.c.map(function (c) { var y = B.CATS.filter(function (z) { return z[0] === c; })[0]; return y ? y[1] + " " + y[2] + " " + (ui === "pt" ? y[3] : ui === "fr" ? y[4] : "") : ""; })).join(" ")));
    });
    box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: L(count(fs.length, "foto", "fotos") + " · con su descripción y su licencia", fs.length + (fs.length === 1 ? " photo" : " photos") + " · with their description and licence") }));
    var wrap = h("div", { class: "bco-fwrap" });
    if (st.sel && st.sel.photo && !fs.some(function (f) { return "b" + f.id === st.sel.key; })) { st.sel = null; }
    wrap.appendChild(grid("bco-grid", "Fotos", fs.map(function (f) {
      var im = h("img", { alt: "", width: "200", height: String(Math.round(200 * f.h / f.w)), src: B.photoMini(f.id) + "?v=" + V(), decoding: "async", loading: "lazy" });
      var kids = [im];
      return { key: "b" + f.id, name: photoName(f), title: photoName(f), kids: kids, photo: f, cls: "foto" + (f.h > f.w ? " vert" : "") };
    }), st.sel && st.sel.key, function (it) { select(it); paintDetail(true); }));
    wrap.appendChild(h("div", { class: "bco-fdet", id: "bco-fdet" }));
    box.appendChild(wrap);
    paintDetail(false);
  }
  function paintDetail(focus) {
    var box = $("bco-fdet"); if (!box) { return; }
    box.innerHTML = "";
    var it = st.sel && st.sel.photo ? st.sel : null;
    if (!it) { box.appendChild(h("p", { class: "hint bco-fnone", text: st.bank === "fotos" ? "Elige una foto para ver su descripción y su licencia." : "Elige una imagen para ver su descripción y su licencia." })); return; }
    var f = it.photo, lang = courseLang(), li = B.LIC[f.lic.id];
    if (!st.fd || st.fd.key !== it.key) { st.fd = { key: it.key, text: photoDesc(f, lang), dec: false }; st.warn = false; }
    box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", "bco-ftit");
    box.appendChild(h("img", { class: "bco-fprev", alt: "", src: B.photoMini(f.id) + "?v=" + V(), width: "200", height: String(Math.round(200 * f.h / f.w)) }));
    box.appendChild(h("h3", { class: "bco-ftit", id: "bco-ftit", text: photoName(f) }));
    var ta = h("textarea", { id: "bco-fdesc", rows: "4", maxlength: "500", "aria-describedby": "bco-fdesc-h" });
    ta.value = st.fd.text; ta.disabled = st.fd.dec;
    ta.addEventListener("input", function () { st.fd.text = ta.value; st.warn = false; paintFoot(); });
    var dc = h("input", { type: "checkbox", id: "bco-fdec" }); dc.checked = st.fd.dec;
    dc.addEventListener("change", function () { st.fd.dec = dc.checked; ta.disabled = dc.checked; st.warn = false; paintFoot(); });
    var licAt = box.childNodes.length;
    box.appendChild(h("label", { for: "bco-fdesc", class: "flabel", text: "Descripción para quien no ve la imagen" }));
    box.appendChild(ta);
    box.appendChild(h("p", { class: "hint bco-fauto", id: "bco-fdesc-h", text: autoHint(lang, f) }));
    box.appendChild(h("div", { class: "field check" }, [dc, h("label", { for: "bco-fdec", text: "Es decorativa (no necesita descripción)" })]));
    var lic = h("p", { class: "bco-flic", id: "bco-flic" }, [h("b", { text: L("Licencia: ", "Licence: ") })].concat(f.lic.id === "ia-propia" ?
      [L("Imagen creada con IA (ChatGPT) para Lienzoo · uso libre en tus cursos, sin atribución.", "Image created with AI (ChatGPT) for Lienzoo · free to use in your courses, no attribution.")] :
      [L("Banco de Lienzoo · puedes usarla en tus cursos, también de pago, sin citar a nadie. ", "Lienzoo bank · you can use it in your courses, paid ones too, without crediting anyone. "),
        L("Origen: " + CS.au(f.lic.o) + (f.lic.a ? " (" + CS.au(f.lic.a) + ")" : "") + ", " + li.n + ", comprobada el " + f.lic.fv + ".", "Source: " + CS.au(f.lic.o) + (f.lic.a ? " (" + CS.au(f.lic.a) + ")" : "") + ", " + li.en + ", checked on " + f.lic.fv + ".")]));
    if (li.u) { lic.appendChild(document.createTextNode(" ")); var lk = h("a", { href: li.u, target: "_blank", rel: "noopener", text: L("Ver licencia", "View licence") }); lk.appendChild(h("span", { class: "visually-hidden", text: L(" (se abre en una pestaña nueva)", " (opens in a new tab)") })); lic.appendChild(lk); }
    if (f.lic.u) { lic.appendChild(document.createTextNode(" · ")); var lo = h("a", { href: f.lic.u, target: "_blank", rel: "noopener", text: L("Página de origen", "Source page") }); lo.appendChild(h("span", { class: "visually-hidden", text: L(" (se abre en una pestaña nueva)", " (opens in a new tab)") })); lic.appendChild(lo); }
    box.insertBefore(lic, box.childNodes[licAt]);
    if (focus) { ta.focus(); }
  }
  function nameEn(es) { var D = window.CuriI18nEN; return D && D.exact && D.exact[es] || ""; }
  function paintPeople(box, match) {
    var GCH = B.GESTOS.map(function (g) { return [g[0], g[1]]; });
    if (st.person) {
      var p = pers(st.person);
      var back = h("button", { type: "button", class: "btn ghost sm bco-back", id: "bco-back", text: "‹ Volver", "aria-label": "Volver a las personas", onclick: function () { st.person = null; st.chip = ""; st.sel = null; paintBank(); paintFoot(); var c = box.querySelector('.bco-cell[data-key="p' + p.id + '"]'); if (c) { c.focus(); } } });
      box.appendChild(h("div", { class: "bco-ptitle" }, [back, h("h3", { id: "bco-pname", text: p.n })]));
      box.appendChild(chips("bco-gchips", "Filtrar las poses", [["", "Las 6 poses"]].concat(GCH), st.chip, function (v) { st.chip = v; paintBank(); var b = box.querySelector('.bco-chip[data-v="' + v + '"]'); if (b) { b.focus(); } }));
      var gs = B.GESTOS.filter(function (g) { return !st.chip || g[0] === st.chip; });
      box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(gs.length, "pose", "poses") + " · sin fondo" }));
      box.appendChild(grid("bco-grid", "Poses de " + p.n, gs.map(function (g) { return pose(p, g); }), st.sel && st.sel.key, select));
      return;
    }
    var flat = !!match || B.GESTOS.some(function (g) { return g[0] === st.chip; });
    box.appendChild(chips("bco-pchips", "Filtrar los personajes", [["", "Todos"], ["m", "Mujer"], ["h", "Hombre"]].concat(GCH), st.chip, function (v) { st.chip = v; st.person = null; st.sel = null; paintBank(); paintFoot(); var b = box.querySelector('.bco-chip[data-v="' + v + '"]'); if (b) { b.focus(); } }));
    if (flat) {
      var list = [];
      B.PERS.forEach(function (p) { B.GESTOS.forEach(function (g) {
        if (st.chip && st.chip.length > 1 && g[0] !== st.chip) { return; }
        if ((st.chip === "m" || st.chip === "h") && p.sx !== st.chip) { return; }
        if (match && !match(p.n + " " + p.en + " " + g[1] + " " + g[2] + " " + g[3] + " " + g[4] + " " + (p.sx === "m" ? "mujer woman chica" : "hombre man chico") + " personaje persona" + persX(p, g))) { return; }
        list.push(pose(p, g));
      }); });
      box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(list.length, "pose", "poses") + " · sin fondo" }));
      box.appendChild(grid("bco-grid", "Poses", list, st.sel && st.sel.key, select));
      return;
    }
    var ps = B.PERS.filter(function (p) { return !st.chip || p.sx === st.chip; });
    box.appendChild(h("p", { class: "bco-count", id: "bco-count", role: "status", text: count(ps.length, "persona", "personas") + " · pulsa una para ver sus poses" }));
    box.appendChild(grid("bco-grid", "Personas", ps.map(function (p) {
      var im = h("img", { alt: "", src: B.poseFile(p.id, "explicar") + "?v=" + V(), decoding: "async", class: "bco-pimg" });
      return { key: "p" + p.id, name: p.n + " (6 poses)", kids: [im, h("span", { class: "bco-badge", "aria-hidden": "true", text: "6" })], open: true, person: p, cls: "pers" };
    }), null, select, function (it) { st.person = it.person.id; st.chip = ""; st.sel = null; paintBank(); paintFoot(); var b = $("bco-back"); if (b) { b.focus(); } }));
  }
  function pose(p, g) {
    var im = h("img", { alt: "", src: B.poseFile(p.id, g[0]) + "?v=" + V(), decoding: "async", loading: "lazy", class: "bco-pimg" });
    return { key: "g" + p.id + "-" + g[0], name: p.n + ", " + g[1].toLowerCase(), kids: [im], pose: { p: p.id, g: g[0] }, cls: "pers" };
  }

  var PCATS = [["popular", "Popular"], ["business", "Negocios"], ["people", "Personas"], ["nature", "Naturaleza"], ["computer", "Tecnología"],
    ["health", "Salud"], ["education", "Educación"], ["backgrounds", "Texturas"], ["food", "Comida"], ["travel", "Viajes"]];
  B.PIX_CATS = PCATS;
  var AVISO = "lienzoo-pixabay-aviso";
  function avisoVisto() { try { return localStorage.getItem(AVISO) === "visto"; } catch (e) { return !!B._aviso; } }
  B.API = "api/imagenes.php";
  function pixState() { if (!st.pix) { st.pix = { q: "", cat: "popular", foto: true, ilus: false, horiz: false, res: null, page: 1, err: "", busy: false }; } return st.pix; }
  function paintPix(p) {
    var x = pixState();
    if (!avisoVisto()) {
      var ok = h("button", { type: "button", class: "btn sm", id: "bco-aviso-ok", text: "Entendido", onclick: function () { try { localStorage.setItem(AVISO, "visto"); } catch (e) { B._aviso = true; } paintBody(); var q = $("bco-pq"); if (q) { q.focus(); } } });
      p.appendChild(h("div", { class: "bco-aviso", id: "bco-aviso", role: "note", "aria-labelledby": "bco-aviso-t" }, [
        h("p", { id: "bco-aviso-t" }, [h("b", { text: "Antes de buscar: " }), "para buscar, Lienzoo envía la palabra que escribes (y los filtros) a Pixabay a través de lienzoo.app. Tu archivo y tu curso no salen de tu equipo. Lienzoo solo contacta con Pixabay cuando buscas."]),
        ok]));
      return;
    }
    var form = h("form", { class: "bco-pform", id: "bco-pform", role: "search", "aria-label": "Buscar imágenes en Pixabay", novalidate: "novalidate" });
    var inp = h("input", { type: "search", id: "bco-pq", class: "bco-q", maxlength: "100", autocomplete: "off", placeholder: "Por ejemplo: reunión de equipo" });
    inp.value = x.q;
    form.appendChild(h("label", { for: "bco-pq", class: "flabel", text: "Busca una imagen" }));
    form.appendChild(h("div", { class: "bco-prow" }, [h("div", { class: "bco-search" }, [lupa(), inp]), h("button", { type: "submit", class: "btn sm", id: "bco-pgo", text: "Buscar" })]));
    form.addEventListener("submit", function (e) { e.preventDefault(); x.q = inp.value.trim().slice(0, 100); if (x.q && x.cat === "popular") { x.cat = ""; } search(1); });
    p.appendChild(form);
    p.appendChild(chips("bco-pcats", "Categorías", PCATS, x.q && x.cat === "popular" ? "" : x.cat, function (v) { x.cat = x.cat === v && v !== "popular" ? "" : v; search(1, '.bco-chip[data-v="' + v + '"]'); }));
    var flt = h("div", { class: "bco-chips bco-filt", role: "group", "aria-label": "Filtros", id: "bco-pfilt" });
    [["foto", "Fotos"], ["ilus", "Ilustraciones"], ["horiz", "Horizontal"]].forEach(function (f) {
      flt.appendChild(h("button", { type: "button", class: "bco-chip", "data-v": f[0], "aria-pressed": x[f[0]] ? "true" : "false", text: f[1], onclick: function () {
        x[f[0]] = !x[f[0]];
        if (!x.foto && !x.ilus) { x[f[0] === "foto" ? "ilus" : "foto"] = true; }
        search(1, '#bco-pfilt .bco-chip[data-v="' + f[0] + '"]');
      } }));
    });
    p.appendChild(flt);
    p.appendChild(h("div", { id: "bco-pres" }));
    var pv = h("a", { href: "https://pixabay.com/", target: "_blank", rel: "noopener", text: "Pixabay" });
    pv.appendChild(h("span", { class: "visually-hidden", text: " (se abre en una pestaña nueva)" }));
    var us = h("a", { href: unsplashUrl(x.q), target: "_blank", rel: "noopener", id: "bco-unsplash" }, [x.q ? L("Buscar «" + CS.au(x.q) + "» en Unsplash", "Search «" + CS.au(x.q) + "» on Unsplash") : "Buscar en Unsplash"]);
    us.appendChild(h("span", { class: "visually-hidden", text: " (se abre en una pestaña nueva)" }));
    p.appendChild(h("p", { class: "bco-credit", id: "bco-credit" }, [h("span", { text: "Imágenes de " }), pv, h("span", { text: " · uso libre, también comercial (licencia de Pixabay). ¿No encuentras nada? " }), us,
      h("span", { text: " (se abre en otra pestaña; descarga la foto y súbela en «Subir»)." })]));
    p.appendChild(h("div", { id: "bco-palt" }));
    paintRes();
  }
  function unsplashUrl(q) { q = String(q || "").trim(); return q ? "https://unsplash.com/s/photos/" + encodeURIComponent(q.replace(/\s+/g, "-")) : "https://unsplash.com/"; }
  B.unsplashUrl = unsplashUrl;
  var seq = 0;
  function params(x, page) {
    var u = new URLSearchParams();
    if (x.q) { u.set("q", x.q); }
    if (x.cat) { u.set("cat", x.cat); }
    u.set("tipo", x.foto && x.ilus ? "todas" : x.foto ? "foto" : "ilustracion");
    if (x.horiz) { u.set("orient", "horizontal"); }
    u.set("pag", String(page));
    u.set("lang", window.CuriI18n && ["en", "pt", "fr"].indexOf(window.CuriI18n.lang) >= 0 ? window.CuriI18n.lang : "es");
    return u;
  }
  function search(page, refocus, quiet) {
    var x = pixState(), my = ++seq;
    x.busy = true; x.err = ""; if (page === 1) { x.res = null; x.page = 1; st.sel = null; paintFoot(); }
    if (!quiet) { paintBody(); } else { paintRes(); }
    if (refocus) { var rf = dlg.querySelector(refocus); if (rf) { rf.focus(); } }
    return fetch(B.API, { method: "POST", credentials: "omit", cache: "no-store", headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" }, body: params(x, page).toString() }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; });
    }).then(function (o) {
      if (my !== seq || !st || !st.pix) { return; }
      x.busy = false;
      if (!o.ok) { x.err = errText(o.status, o.j && o.j.error); paintRes(); return; }
      var hits = Array.isArray(o.j.hits) ? o.j.hits.filter(okHit) : [];
      x.total = Math.min(+o.j.total || 0, 240); x.page = page;
      x.res = page > 1 && x.res ? x.res.concat(hits) : hits;
      paintRes(page > 1);
    }).catch(function () {
      if (my !== seq || !st || !st.pix) { return; }
      x.busy = false; x.err = errText(0); paintRes();
    });
  }
  function okHit(t) { return t && Number.isInteger(t.id) && t.id > 0 && typeof t.autor === "string" && typeof t.pagina === "string" && /^https:\/\/pixabay\.com\//.test(t.pagina); }
  function errText(status, code) {
    if (code === "sin-clave") { return "La búsqueda de imágenes no está configurada. Mientras tanto, puedes subir tus imágenes o usar el Banco de Lienzoo."; }
    if (code === "limite-global") { return "Hay muchas búsquedas en Lienzoo ahora mismo (el cupo de Pixabay se comparte entre todos). Vuelve a probar en un minuto."; }
    if (status === 429 || code === "limite") { return "Has hecho muchas búsquedas seguidas. Espera unos minutos y vuelve a probar."; }
    if (code === "pixabay" || status === 502 || status === 504) { return "Pixabay no responde ahora mismo. Vuelve a probar dentro de un rato."; }
    if (status === 400) { return "La búsqueda no es válida. Prueba con otra palabra."; }
    if (status === 0) { return "No se ha podido conectar con la búsqueda de imágenes. Comprueba la conexión a internet."; }
    return "No se ha podido buscar ahora mismo. Vuelve a probar dentro de un rato.";
  }
  B.errText = errText;
  function paintRes(more) {
    var box = $("bco-pres"), x = pixState(); if (!box) { return; }
    var keep = more ? box.querySelectorAll(".bco-cell").length : 0;
    box.innerHTML = "";
    var stt = h("p", { class: "bco-count", id: "bco-pst", role: "status" });
    box.appendChild(stt);
    if (x.busy && !x.res) { stt.textContent = "Buscando…"; return; }
    if (x.err) { stt.textContent = ""; box.appendChild(h("p", { class: "msg warn bco-perr", id: "bco-perr", role: "alert", text: x.err })); return; }
    if (!x.res) { stt.textContent = "Escribe una palabra o elige una categoría para buscar."; return; }
    if (!x.res.length) { stt.textContent = x.q ? L("No hay imágenes para «" + CS.au(x.q) + "». Prueba con otra palabra o con Unsplash.", "No images for «" + CS.au(x.q) + "». Try another word or Unsplash.") : "No hay imágenes en esta categoría."; return; }
    var nr = x.res.length;
    stt.textContent = L(count(nr, "imagen", "imágenes") + (x.q ? " para «" + CS.au(x.q) + "»" : "") + ". Elige una y pulsa «Insertar».", nr + (nr === 1 ? " image" : " images") + (x.q ? " for «" + CS.au(x.q) + "»" : "") + ". Choose one and press «Insert».");
    box.appendChild(grid("bco-grid", "Resultados de Pixabay", x.res.map(function (t) {
      var im = h("img", { alt: "", src: B.API + "?img=" + t.id + "&t=m", decoding: "async", loading: "lazy", "data-id": String(t.id) });
      var tags = String(t.etiquetas || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3).join(", ");
      var autor = String(t.autor).slice(0, 60);
      return { key: "x" + t.id, name: (tags ? CS.au(tags) + ", " : "") + L("de ", "by ") + CS.au(autor), kids: [im, h("span", { class: "bco-autor", "aria-hidden": "true", text: CS.au(autor) })], pix: t, cls: "pix" };
    }), st.sel && st.sel.key, select));
    var gridEl = box.querySelector("#bco-grid"), base = stt.textContent;
    function paintBroken() {
      var bad = gridEl.querySelectorAll(".bco-cell.roto").length, rb = $("bco-pretry");
      stt.textContent = base + (bad ? " " + (bad === 1 ? L("1 miniatura no se ha podido cargar.", "1 thumbnail could not be loaded.") : L(bad + " miniaturas no se han podido cargar.", bad + " thumbnails could not be loaded.")) : "");
      if (bad && !rb) { stt.parentNode.insertBefore(h("div", { class: "pactions bco-retry" }, [h("button", { type: "button", class: "btn ghost sm", id: "bco-pretry", text: "Volver a cargar las miniaturas", onclick: retry })]), stt.nextSibling); }
      else if (!bad && rb) { rb.parentNode.parentNode.removeChild(rb.parentNode); }
    }
    function retry() {
      Array.prototype.forEach.call(gridEl.querySelectorAll(".bco-cell.roto img"), function (im) { im.src = B.API + "?img=" + im.getAttribute("data-id") + "&t=m&r=" + Date.now(); });
      var f = gridEl.querySelector(".bco-cell"); if (f) { f.focus(); }
    }
    Array.prototype.forEach.call(gridEl.querySelectorAll(".bco-cell"), function (b) {
      var im = b.querySelector("img"), name0 = b.getAttribute("aria-label");
      function bad() { if (b.classList.contains("roto")) { return; } b.classList.add("roto"); b.setAttribute("aria-label", name0 + L(" (miniatura no disponible)", " (thumbnail not available)")); b.appendChild(h("span", { class: "bco-rotot", "aria-hidden": "true", text: "No se ha podido cargar" })); paintBroken(); }
      function good() { if (!b.classList.contains("roto")) { return; } b.classList.remove("roto"); b.setAttribute("aria-label", name0); var t2 = b.querySelector(".bco-rotot"); if (t2) { b.removeChild(t2); } paintBroken(); }
      im.addEventListener("error", bad); im.addEventListener("load", good);
      if (im.complete && im.naturalWidth === 0 && im.getAttribute("src")) { bad(); }
    });
    if (x.res.length < x.total && x.page < 10) {
      box.appendChild(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "bco-pmore", text: x.busy ? "Cargando…" : "Ver más imágenes", disabled: x.busy ? "disabled" : null, onclick: function () { search(x.page + 1); var b = $("bco-pmore"); if (b) { b.disabled = true; b.textContent = "Cargando…"; } } })]));
    }
    if (more) { var cs = box.querySelectorAll(".bco-cell"); if (cs[keep]) { Array.prototype.forEach.call(cs, function (c, k) { c.tabIndex = k === keep ? 0 : -1; }); cs[keep].focus(); } }
  }
  function paintAlt() {
    var box = $("bco-palt"); if (!box) { return; }
    box.innerHTML = "";
    if (!st.sel || !st.sel.pix || !O.needAlt) { return; }
    var t = st.sel.pix;
    st.alt = st.alt && st.alt.key === st.sel.key ? st.alt : { key: st.sel.key, text: "", dec: false };
    var ta = h("textarea", { id: "bco-alt", rows: "2", maxlength: "500", "aria-required": "true", "aria-describedby": "bco-alt-h", placeholder: "Qué muestra la imagen y por qué importa" });
    ta.value = st.alt.text; ta.disabled = st.alt.dec;
    ta.addEventListener("input", function () { st.alt.text = ta.value; paintFoot(); });
    var dc = h("input", { type: "checkbox", id: "bco-dec" }); dc.checked = st.alt.dec;
    dc.addEventListener("change", function () { st.alt.dec = dc.checked; ta.disabled = dc.checked; paintFoot(); });
    box.appendChild(h("div", { class: "bco-altbox" }, [
      h("label", { for: "bco-alt", class: "flabel" }, ["Texto alternativo ", h("span", { class: "bco-req", text: "Obligatorio" })]),
      ta,
      h("p", { class: "hint", id: "bco-alt-h", text: L("Una frase con lo que aporta la imagen (foto de " + CS.au(String(t.autor).slice(0, 60)) + "). Si solo decora, marca la casilla.", "A sentence on what the image adds (photo by " + CS.au(String(t.autor).slice(0, 60)) + "). If it is only decoration, tick the box.") }),
      h("div", { class: "field check" }, [dc, h("label", { for: "bco-dec", text: "Es decorativa (sin texto alternativo)" })])
    ]));
  }
  function altReady() { return !O.needAlt || !st.sel || !st.sel.pix || (st.alt && st.alt.key === st.sel.key && (st.alt.dec || st.alt.text.trim())); }

  function paintFoot() {
    var f = $("bco-foot"); if (!f) { return; }
    f.innerHTML = "";
    if (st.tab === "subir") {
      f.appendChild(h("p", { class: "bco-chosen", id: "bco-chosen", text: "" }));
      f.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "bco-cancel", text: "Cancelar", onclick: function () { dlg.close(); } }));
      return;
    }
    var name = st.sel ? st.sel.name : "";
    var ready = !!st.sel && altReady();
    if (st.sel && st.sel.photo && st.warn) { f.appendChild(h("p", { class: "msg warn bco-ferr", id: "bco-fwarn", role: "alert", text: "Esta foto no tiene descripción ni está marcada como decorativa. Escríbela o márcala; si pulsas «Insertar» otra vez, se inserta así." })); }
    f.appendChild(h("p", { class: "bco-chosen", id: "bco-chosen", role: "status" }, st.sel ? [h("span", { text: "Elegida: " }), h("b", { text: name })] : [h("span", { text: "Nada elegido" })]));
    f.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "bco-cancel", text: "Cancelar", onclick: function () { dlg.close(); } }));
    if (O.escena && (st.bank === "ep" || st.bank === "av")) { f.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "bco-sin", text: "Sin imagen", onclick: function () { var o = O; dlg.close(); if (o.onPick) { o.onPick({ tipo: "p", sin: true }); } } })); }
    f.appendChild(h("button", { type: "button", class: "btn sm", id: "bco-ok", text: O.escena ? { f: "Poner de fondo", p: O.cambiar ? "Usar esta imagen" : "Añadir a la escena", o: "Añadir a la escena" }[esc() || "f"] : "Insertar", "aria-describedby": st.sel && !ready ? "bco-okh" : null, "aria-disabled": ready ? null : "true", onclick: function () { if (ready) { insert(); } else if (st.sel) { var a = $("bco-alt"); if (a) { a.focus(); } } } }));
    if (st.sel && !ready) { f.appendChild(h("p", { class: "visually-hidden", id: "bco-okh", text: "Escribe el texto alternativo o marca que es decorativa." })); }
  }

  async function insert() {
    var it = st.sel, o = O; if (!it || !o) { return; }
    if (it.photo && st.fd && !st.fd.dec && !String(st.fd.text || "").trim() && !st.warn) { st.warn = true; paintFoot(); var fw = $("bco-fdesc"); if (fw) { fw.focus(); } return; }
    var ok = $("bco-ok"); if (ok) { ok.setAttribute("aria-disabled", "true"); ok.textContent = "Preparando…"; }
    try {
      var res = null;
      if (it.liso) { dlg.close(); if (o.onPick) { await o.onPick({ tipo: "f", liso: true }); } return; }
      if (it.persona) { dlg.close(); if (o.onPick) { await o.onPick({ tipo: "p", per: it.persona.per, g: it.g || null }); } return; }
      if (it.avatar) { dlg.close(); if (o.onPick) { await o.onPick({ tipo: "p", av: it.avatar.id }); } return; }
      if (it.fondo) {
        if (o.onPreset) { dlg.close(); o.onPreset(it.fondo.id); return; }
        var fb = await getBlob("fondos/" + it.fondo.file, 400000);
        res = { blob: new Blob([fb], { type: "image/webp" }), name: it.fondo.name, bank: { t: "f", id: it.fondo.id }, dec: true, alt: "" };
      } else if (it.pose) {
        res = { blob: await B.poseBlob(it.pose.p, it.pose.g, false), name: it.name, bank: { t: "p", p: it.pose.p, g: it.pose.g }, dec: true, alt: "", fit: "contain", focus: { x: 0.5, y: 1 } };
      } else if (it.icon) {
        var icol = themeColor(), pj = CS.Editor && CS.Editor.project;
        if (pj && o.cell) { var tmp = { kind: "image", bank: { t: "i", id: it.icon.id }, bg: o.cell.el.bg }; icol = B.iconColor(pj, o.cell.slide, tmp) || icol; }
        else if (pj) { icol = B.iconColor(pj, pj.slides[CS.Editor.cur], { bank: { t: "i", id: it.icon.id } }) || icol; }
        res = { assetId: B.iconAsset(it.icon.id, icol), name: it.icon.n, bank: { t: "i", id: it.icon.id, col: icol }, dec: true, alt: "", fit: "contain" };
      } else if (it.photo) {
        var ph = it.photo, fd = st.fd && st.fd.key === it.key ? st.fd : { text: photoDesc(ph, courseLang()), dec: false };
        var pb = await getBlob(B.photoFile(ph.id), 3 * 1048576);
        res = { blob: new Blob([pb], { type: "image/webp" }), name: photoName(ph), bank: { t: "b", id: ph.id }, dec: !!fd.dec, alt: fd.dec ? "" : String(fd.text || "").trim().slice(0, 500),
          credit: { s: "banco", id: ph.id, l: ph.lic.id, o: ph.lic.o, a: ph.lic.a, u: ph.lic.u } };
      } else if (it.pix) {
        var t = it.pix;
        var r = await fetch(B.API + "?img=" + t.id + "&t=g", { credentials: "omit" });
        if (!r.ok) { var j = await r.json().catch(function () { return {}; }); throw Object.assign(new Error("descarga"), { msg: errText(r.status, j && j.error) }); }
        var raw = await r.blob();
        if (!/^image\/(jpeg|png|webp)$/.test(raw.type) || raw.size > 15 * 1048576) { throw Object.assign(new Error("tipo"), { msg: "La imagen descargada no es válida. Prueba con otra." }); }
        var a = st.alt || {};
        res = { blob: await B.shrink(raw, 1920), name: "Pixabay · " + t.autor, credit: { s: "pixabay", a: String(t.autor).slice(0, 80), u: t.pagina.slice(0, 300), i: t.id },
          alt: a.dec ? "" : String(a.text || "").trim().slice(0, 500), dec: !!a.dec };
      }
      if (!res) { return; }
      if (o.escena) { res.tipo = esc() || "f"; if (it.photo && it.photo.c.indexOf("conversaciones") < 0) { res.dec = true; res.alt = ""; } }
      dlg.close();
      if (o.onPick) { await o.onPick(res); }
    } catch (e) {
      if (!dlg.open) { return; }
      paintFoot();
      var f = $("bco-foot");
      if (f) { var m = h("p", { class: "msg warn bco-ferr", role: "alert", text: (e && e.msg) || "No se ha podido preparar la imagen. Vuelve a probar." }); f.insertBefore(m, f.firstChild); }
    }
  }
  B.shrink = async function (blob, max) {
    var bm = await createImageBitmap(blob);
    var k = Math.min(1, max / Math.max(bm.width, bm.height));
    if (k >= 1) { bm.close(); return blob; }
    var c = document.createElement("canvas"); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
    c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height); bm.close();
    var out = await new Promise(function (r) { c.toBlob(r, "image/webp", 0.88); });
    if (!out || out.type !== "image/webp") { out = await new Promise(function (r) { c.toBlob(r, "image/jpeg", 0.88); }); }
    c.width = c.height = 0;
    return out || blob;
  };
  B._state = function () { return st; };

  B.clearMeta = function (el) { if (!el) { return; } delete el.bank; delete el.flip; delete el.focus; delete el.zoom; };
  B.applyMeta = function (el, res) {
    B.clearMeta(el);
    if (res.bank && res.bank.t === "i") { el.bank = JSON.parse(JSON.stringify(res.bank)); }
    if (el.kind === "image") {
      if (res.bank) { el.bank = JSON.parse(JSON.stringify(res.bank)); }
      if (res.fit) { el.fit = res.fit; }
      if (res.focus) { el.focus = { x: res.focus.x, y: res.focus.y }; }
    }
    if (res.alt != null) { el.alt = res.alt; }
    if (res.dec) { el.dec = true; } else { delete el.dec; }
  };
  B.bankName = function (bank) {
    if (!bank) { return ""; }
    if (bank.t === "p") { return B.persName(bank.p) + ", " + B.gestoName(bank.g).toLowerCase(); }
    if (bank.t === "f") { var f = CS.fondoIll(bank.id); return f ? f.name : "Fondo"; }
    if (bank.t === "i") { var ic = CS.icon(bank.id); return ic ? ic.n : "Icono"; }
    if (bank.t === "b") { var ph = B.photo(bank.id); return ph ? photoName(ph) : "Foto del banco"; }
    return "";
  };
  B.LICENSE_URL = "https://pixabay.com/service/license-summary/";
  B.setCredit = function (p, id, c) {
    if (!p || !id || !c) { return; }
    if (!p.credits || typeof p.credits !== "object") { p.credits = {}; }
    if (c.s === "banco") {
      if (typeof c.id !== "string" || !PHOTO_ID.test(c.id) || !own(B.LIC, c.l) || (c.u && !B.okUrl(c.u))) { return; }
      p.credits[id] = { s: "banco", id: c.id, l: c.l, o: line(c.o, 80), a: line(c.a, 80), u: c.u ? String(c.u) : "" };
      return;
    }
    p.credits[id] = { s: "pixabay", a: String(c.a || "").slice(0, 80), u: String(c.u || "").slice(0, 300), i: +c.i || 0 };
  };
  B.credit = function (p, id) { var c = p && p.credits; return c && Object.prototype.hasOwnProperty.call(c, id) ? c[id] : null; };
  B.credits = function (p) {
    if (!p || !p.credits) { return []; }
    var used = CS.usedAssets(p), out = [];
    Object.keys(p.credits).forEach(function (id) { if (used.has(id)) { out.push({ id: id, c: p.credits[id] }); } });
    return out;
  };
})();
