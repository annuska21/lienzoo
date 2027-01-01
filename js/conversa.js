(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  var T = CS.Conversa = { MAXR: 4, MAXS: 40, MAXP: 40 };
  var MAX = { it: 300, t: 600, w: 60, q: 300, r: 300, y: 600, n: 80 };
  function E() { return CS.Editor; }
  function P() { return CS.Editor && CS.Editor.project; }
  function qq(t) { var l = CS.uiLang ? CS.uiLang() : "es"; return l === "fr" ? "\u00ab\u00a0" + t + "\u00a0\u00bb" : l === "en" || l === "pt" ? "\u201c" + t + "\u201d" : "\u00ab" + t + "\u00bb"; }
  function dp() { return CS.cl(P() && P().lang) === "fr" ? "\u00a0: " : ": "; }
  function tt(t) { var I = window.CuriI18n; return I && I.t ? I.t(t) : t; }
  function tc(c, t) { var I = window.CuriI18n; return I && I.tc ? I.tc(c, t) : t; }
  function LT() { return window.CurioseaScorm.talk(); }
  function ct(x) { return CS.ct(x); }
  function key(n) { return String(n || "").trim().replace(/\s+/g, " ").toLocaleLowerCase(); }
  function own(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function hasTxt(v) { return !!String(v || "").trim(); }
  function clon(x) { return JSON.parse(JSON.stringify(x)); }
  T.is = function (s) { return !!(s && s.type === "talk" && Array.isArray(s.sc) && s.sc.length); };
  T.EMO = ["normal", "alegria", "duda", "enfado", "preocupa", "explica", "saluda", "fnormal", "falegria", "fexplica", "fsaluda", "fenfado", "snormal", "sexplica", "sduda", "senfado", "sescribe", "movil", "telefono", "tableta"];
  var EMON = { normal: "Normal", alegria: "Alegría", duda: "Duda", enfado: "Enfado", preocupa: "Preocupación", explica: "Explica", saluda: "Saluda", escribe: "Escribiendo",
    movil: "Mirando el móvil", telefono: "Al teléfono", tableta: "Con la tableta" };
  var SERIE = { f: "De frente", s: "En una silla" };
  var VIEJA = { contento: "alegria", contenta: "alegria", pulgar: "alegria", enfadado: "enfado", enfadada: "enfado", piensa: "duda", preocupado: "preocupa", preocupada: "preocupa" };
  T.emoCorta = function (g) { var b = /^[fs](normal|alegria|duda|enfado|explica|saluda|escribe)$/.test(g) ? g.slice(1) : g; return EMON[b] ? tc("emocion", EMON[b]) : (g ? g.charAt(0).toUpperCase() + g.slice(1) : ""); };
  T.emo = function (g, p) { var pre = /^[fs](normal|alegria|duda|enfado|explica|saluda|escribe)$/.test(g) ? SERIE[g.charAt(0)] : ""; if (pre && g.charAt(0) === "s" && CS.Banco && CS.Banco.silla && CS.Banco.silla(p)) { pre = "En la mesa"; } return (pre ? tt(pre) + " · " : "") + T.emoCorta(g); };
  T.postura = T.emo;
  function emoDe(g) { g = String(g || ""); return T.EMO.indexOf(g) >= 0 ? g : VIEJA[g] || (/^[a-z][a-z0-9]{0,19}$/.test(g) ? g : ""); }

  var FOTOS = ["escena-cliente-mostrador", "conversa-tienda-3-mal", "conversa-tienda-2-bien"];
  var EJ = {
    es: { n: ["Conversación", "Se marcha", "Se queda"], a: "Cliente", b: "Dependienta", g: ["Hola. Busco unas zapatillas para correr.", "¡Hola! Te ayudo a elegirlas.", "Es que no sé cuáles me van bien."], q: "¿Qué le dices?",
      r: [["Estas son las más vendidas", [[0, "Ya, pero no sé si son para mí."], [0, "Mejor lo miro en otra tienda."]], "No has preguntado qué necesita."], ["¿Corres por asfalto o por campo?", [[0, "Por asfalto, dos días a la semana."], [1, "Entonces, prueba estas."], [0, "¡Estas me van genial!"]], "Has preguntado antes de recomendar."]],
      s: ["¿Corres por asfalto o por campo?", "Por asfalto, dos días a la semana."], y: "Preguntar antes de recomendar ayuda a acertar." },
    en: { n: ["Conversation", "He leaves", "He stays"], a: "Customer", b: "Shop assistant", g: ["Hi. I’m looking for some running shoes.", "Hi! Let me help you pick a pair.", "I just don’t know which ones are right for me."], q: "What do you say?",
      r: [["These are our best sellers", [[0, "Right, but I don’t know if they’re for me."], [0, "I’ll try another shop."]], "You didn’t ask what he needs."], ["Do you run on roads or trails?", [[0, "On roads, twice a week."], [1, "Then try these on."], [0, "These are perfect!"]], "You asked before recommending."]],
      s: ["Do you run on roads or trails?", "On roads, twice a week."], y: "Asking before you recommend helps you get it right." },
    pt: { n: ["Conversa", "Vai embora", "Fica"], a: "Cliente", b: "Vendedora", g: ["Oi. Estou procurando um tênis de corrida.", "Oi! Posso ajudar você a escolher?", "É que eu não sei qual serve para mim."], q: "O que você diz?",
      r: [["Estes são os mais vendidos", [[0, "Entendi, mas não sei se servem para mim."], [0, "Vou ver em outra loja."]], "Você não perguntou do que ele precisa."], ["Você corre no asfalto ou em trilha?", [[0, "No asfalto, duas vezes por semana."], [1, "Então, experimente estes."], [0, "Estes ficaram ótimos!"]], "Você perguntou antes de recomendar."]],
      s: ["Você corre no asfalto ou em trilha?", "No asfalto, duas vezes por semana."], y: "Perguntar antes de recomendar ajuda a acertar." },
    fr: { n: ["Conversation", "Il s’en va", "Il reste"], a: "Client", b: "Vendeuse", g: ["Bonjour. Je cherche des chaussures de running.", "Bonjour\u00a0! Je vais vous aider à choisir.", "Je ne sais pas lesquelles me conviennent."], q: "Que lui dites-vous\u00a0?",
      r: [["Voici les plus vendues", [[0, "D’accord, mais je ne sais pas si elles sont pour moi."], [0, "Je vais voir dans un autre magasin."]], "Vous n’avez pas demandé ce dont il a besoin."], ["Vous courez sur route ou sur sentier\u00a0?", [[0, "Sur route, deux fois par semaine."], [1, "Alors, essayez celles-ci."], [0, "Elles me vont parfaitement\u00a0!"]], "Vous avez posé une question avant de conseiller."]],
      s: ["Vous courez sur route ou sur sentier\u00a0?", "Sur route, deux fois par semaine."], y: "Poser une question avant de conseiller aide à bien choisir." }
  };
  function linea(w, t) { return { id: CS.uid("k"), w: w || "", t: t || "" }; }
  function escenaV(n) { return { id: CS.uid("k"), n: n || "", it: [], q: null, y: "", pos: {} }; }
  function opcion(t, to) { return { id: CS.uid("k"), t: t || "", to: to || "" }; }
  function persona(n) { return { w: key(n), n: String(n || "").trim(), k: "", g: "normal", im: {} }; }
  T.make = function (lang, dec, f) {
    var d = EJ[CS.cl(lang)] || EJ.es, L = function (x) { return linea(x[0] ? d.b : d.a, x[1]); }; f = f || {};
    function foto(n, i) { if (f[i]) { n.img = CS.Img.make(f[i].id); n.img.alt = f[i].alt || ""; n.cut = !!f[i].cut; } return n; }
    var r = foto(escenaV(d.n[0]), 0), sc = [r]; r.it = d.g.map(function (t, i) { return linea(i === 1 ? d.b : d.a, t); });
    if (dec !== false) {
      var os = d.r.map(function (x, i) { var a = foto(escenaV(d.n[i + 1]), i + 1); a.it = x[1].map(L); a.y = x[2]; sc.push(a); return opcion(x[0], a.id); });
      r.q = { id: CS.uid("k"), t: d.q, r: os };
    } else { r.it.push(linea(d.b, d.s[0]), linea(d.a, d.s[1])); r.y = d.y; }
    var s = { id: CS.uid("s"), type: "talk", f: 2, cv: false, vz: {}, pe: [persona(d.a), persona(d.b)], sc: sc, lk: true }; s.ej = sig(s); return s;
  };
  function sig(s) { var t = [], hh = 5381, x; T.each(s, function (n) { t.push(n.n || "", n.y || ""); if (n.q) { t.push(n.q.t); n.q.r.forEach(function (o) { t.push(o.t); }); } n.it.forEach(function (i) { t.push(i.w || "", i.t); }); }); x = t.join("\u0001"); for (var i = 0; i < x.length; i++) { hh = ((hh << 5) + hh + x.charCodeAt(i)) >>> 0; } return "k" + hh.toString(36); }
  T.isSample = function (s) { return T.is(s) && typeof s.ej === "string" && s.ej === sig(s); };
  async function fotosEjemplo(p) {
    var out = {}; try { await CS.Banco.loadCat(); var m = await CS.CreaIA.cargaFotos(FOTOS);
      for (var i = 0; i < 3; i++) { var id = m[FOTOS[i]], ph = CS.Banco.photo(FOTOS[i]); if (!id || !ph) { continue; } CS.Banco.setCredit(p, id, { s: "banco", id: ph.id, l: ph.lic.id, o: ph.lic.o, a: ph.lic.a, u: ph.lic.u }); out[i] = { id: id, alt: ph.d[CS.cl(p.lang)] || "", cut: await T.cutOut(id) }; }
    } catch (e) {  } return out;
  }
  T.cutOut = async function (id) {
    var a = CS.assets.get(id); if (!a || a.type === "image/jpeg") { return false; }
    try { var b = await createImageBitmap(a.blob, { resizeWidth: 32, resizeHeight: 32 }), c = document.createElement("canvas"); c.width = c.height = 32; var x = c.getContext("2d"); x.drawImage(b, 0, 0); b.close(); var d = x.getImageData(0, 0, 32, 32).data; return d[3] < 40 && d[31 * 4 + 3] < 40; } catch (e) { return false; }
  };
  T.armar = function (d, lang) {
    var vis = {}, nom = function (w) { var k = key(w); if (!k) { return ""; } if (!vis[k]) { vis[k] = String(w).trim(); } return vis[k]; };
    var Ls = function (a) { return (a || []).filter(function (l) { return l[1]; }).slice(0, MAX.it).map(function (l) { return linea(nom(l[0] || ""), l[1]); }); };
    var r = escenaV(""), sc = [r]; r.it = Ls(d.guion); if (d.img) { r.img = d.img; r.cut = !!d.cut; }
    if (d.resp && d.resp.length >= 2) {
      r.q = { id: CS.uid("k"), t: d.pregunta || CS.ct("¿Qué haces?", lang), r: d.resp.slice(0, T.MAXR).map(function (x, i) {
        var a = escenaV(String(x.t || "").slice(0, 40)); a.it = Ls(x.guion); a.y = x.y || ""; if (x.img) { a.img = x.img; a.cut = !!x.cut; } else if (r.img) { a.img = clon(r.img); a.cut = r.cut; } sc.push(a); return opcion(x.t || "ABCD".charAt(i), a.id);
      }) };
    } else { r.y = d.y || ""; }
    var s = { id: CS.uid("s"), type: "talk", f: 2, cv: false, vz: {}, pe: [], sc: sc, lk: true }; s.pe = T.people(s).map(function (x) { return persona(x.n); }); if (d.titulo) { s.name = d.titulo; } return s;
  };

  T.each = function (s, fn) { (s && Array.isArray(s.sc) ? s.sc : []).forEach(function (n, i) { fn(n, i); }); };
  T.find = function (s, id) { var r = null; T.each(s, function (n) { if (n.id === id) { r = n; } }); return r; };
  T.imgs = function (s) { var o = []; if (T.is(s)) { var lv = T.niveles(s); T.each(s, function (n) { o.push({ n: n, d: lv[n.id] || 0 }); }); } return o; };
  T.people = function (s) {
    var r = []; function add(n, p) { var k = key(n); if (k && !r.some(function (y) { return y.k === k; })) { r.push({ k: k, n: String(n).trim(), p: p || null }); } }
    (s && s.pe || []).forEach(function (p) { add(p.n, p); }); T.each(s, function (n) { n.it.forEach(function (x) { add(x.w); }); }); return r;
  };
  T.persona = function (s, w) { var k = key(w); return (s.pe || []).filter(function (p) { return p.w === k; })[0] || null; };
  function asegura(s, n) { var p = T.persona(s, n); if (!p && hasTxt(n)) { p = persona(n); if (!s.pe) { s.pe = []; } s.pe.push(p); } return p; }
  T.tieneEsc = function (n) { return !!(n && (n.img || n.liso || (n.el && n.el.length))); };
  function sal(n) { return !n ? [] : n.q ? n.q.r : n.sig != null ? [Object.defineProperty({ sig: true }, "to", { get: function () { return n.sig; }, set: function (v) { n.sig = v; } })] : []; }
  T.sal = sal;
  function idx(s) { var m = {}; T.each(s, function (n) { m[n.id] = n; }); return m; }
  T.orden = function (s) {
    var by = idx(s), vis = {}, out = []; if (!T.is(s)) { return out; }
    (function dfs(id, d) { if (vis[id] || d > 60) { return; } vis[id] = 1; var x = by[id]; if (!x) { return; } sal(x).slice().reverse().forEach(function (o) { if (o.to && by[o.to]) { dfs(o.to, d + 1); } }); out.push(id); })(s.sc[0].id, 0);
    return out.reverse();
  };
  function alcanza(s, de) { var by = idx(s), vis = {}; (function r(id) { if (vis[id]) { return; } vis[id] = 1; var x = by[id]; sal(x).forEach(function (o) { if (o.to && by[o.to]) { r(o.to); } }); })(de); return vis; }
  T.puede = function (s, de, a) { return !!a && a !== de && a !== s.sc[0].id && !!T.find(s, a) && !alcanza(s, a)[de]; };
  T.desde = function (s, id) { var o = []; T.each(s, function (n) { sal(n).forEach(function (x, i) { if (x.to === id) { o.push({ n: n, o: x, i: x.sig ? -1 : i }); } }); }); return o; };
  T.niveles = function (s) { var lv = {}, ord = T.orden(s), by = idx(s); ord.forEach(function (id) { if (lv[id] == null) { lv[id] = 0; } var x = by[id]; sal(x).forEach(function (o) { if (o.to && by[o.to]) { lv[o.to] = Math.max(lv[o.to] || 0, lv[id] + 1); } }); }); return lv; };
  T.enlazada = function (s, id) { return T.orden(s).indexOf(id) >= 0; };
  function solo(o) { var a = o.img && CS.assets.get(o.img.asset); return !!(a && o.cut && a.w / a.h < 0.7); }
  T.ladoDe = function (s, n, w) { var k = key(w); return n.lado && own(n.lado, k) ? n.lado[k] : Math.max(0, T.people(s).map(function (x) { return x.k; }).indexOf(k)) % 3; };
  T.posOf = function (s, n, l) { var k = key(l.w), pr = T.persona(s, l.w), b; if (l.p || (n.pos && n.pos[k])) { return (l.p || n.pos[k]).slice(); } b = LT().base(T.ladoDe(s, n, k), solo(n)).slice(); if (pr && pr.sin) { b[2] = b[0] + 0.12; b[3] = 0; } return libre(s, n, l, b) || b; };
  T.cabezas = function (s, n, l) {
    var ar = T.ar(P()), pm = l ? T.posturas(s, n, l) : {}, o = [];
    (n.el || []).forEach(function (e) {
      if (e.t !== "p") { return; } var pr = T.persona(s, e.w), g = pm[e.id] || e.g || (pr && pr.g) || "", bp = pr && pr.k && pr.k !== "subida" && CS.Banco.persona ? CS.Banco.persona(pr.k) : null, ph = bp && CS.Banco.photo(bp.emos[g] || bp.emos[pr.g] || ""), r = pr && (pr.im[g] || pr.im[pr.g]), a = r && CS.assets && CS.assets.get(r.asset);
      var asp = ph && ph.w ? ph.w / ph.h : a && a.w ? a.w / a.h : 0.32, fw = e.s * asp / ar, sen = /^s/.test(g) && g !== "saluda", top = e.y - e.s * (sen ? 0.72 : 0.99), al = ph ? 0.17 : CS.clamp(asp * 0.52, 0.17, 0.36),
        hw = Math.max(0.035, Math.min(fw * 0.32, 0.09)) + 0.012;
      o.push({ w: e.w, x0: e.x - hw, x1: e.x + hw, y0: top - 0.01, y1: top + e.s * al, b: [e.x - fw * 0.42, top + e.s * al, e.x + fw * 0.42, e.y] });
    });
    return o;
  };
  function libre(s, n, l, b) {
    var cs = T.cabezas(s, n, l); if (!cs.length) { return null; } var k = key(l.w), yo = cs.filter(function (c) { return c.w === k; })[0], pr = T.persona(s, l.w); if (!yo && !(pr && pr.sin) && fotoGente(n)) { return null; }
    var ar = T.ar(P()), t = String((pr && pr.sin ? pr.n + ": " : "") + n.it.reduce(function (a, x) { return key(x.w) === k && String(x.t || "").length > a.length ? String(x.t) : a; }, String(l.t || "…"))), z = LT().size(t), bw = z[0] / 100, fs = z[1] / 100, cpl = Math.max(8, Math.floor((bw - fs * 1.72) / (fs * 0.52))), ln = Math.max(1, Math.ceil(t.length / cpl)), bh = (ln * fs * 1.3 + fs * 1.24) * ar;
    var ov = function (a0, a1, b0, b1) { return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)); }, mejor = null;
    var hx = yo ? (yo.x0 + yo.x1) / 2 : b[2], hy = yo ? (yo.y0 + yo.y1) / 2 : b[3];
    for (var y = 0.02; y <= 0.62 + 1e-9; y += 0.02) { for (var x = 0.02; x + bw <= 0.98 + 1e-9; x += 0.02) {
      var c = 0; cs.forEach(function (h) { c += 40 * ov(x, x + bw, h.x0, h.x1) * ov(y, y + bh, h.y0, h.y1) / ((h.x1 - h.x0) * (h.y1 - h.y0)); c += 0.6 * ov(x, x + bw, h.b[0], h.b[2]) * ov(y, y + bh, h.b[1], h.b[3]) / Math.max(0.001, (h.b[2] - h.b[0]) * (h.b[3] - h.b[1])); });
      var dx = hx < x ? x - hx : hx > x + bw ? hx - x - bw : 0, dy = hy < y ? y - hy : hy > y + bh ? hy - y - bh : 0; c += yo ? 1.2 * dx + 0.6 * dy + 0.3 * y : 0.5 * Math.abs(x - b[0]) + 0.5 * Math.abs(y - b[1]);
      if (!mejor || c < mejor[0] - 1e-9) { mejor = [c, x, y]; }
    } }
    if (!mejor) { return null; } var R = function (v) { return Math.round(v * 1000) / 1000; };
    return yo ? [R(mejor[1]), R(mejor[2]), R(CS.clamp(hx + (hx < mejor[1] ? 0.03 : hx > mejor[1] + bw ? -0.03 : 0), 0.02, 0.98)), R(CS.clamp(yo.y0 + (yo.y1 - yo.y0) * 0.7, 0.02, 0.98))] : [R(mejor[1]), R(mejor[2]), R(mejor[1] + 0.12), 0];
  }
  T.ar = function (p) { var a = p && p.size ? p.size.w / p.size.h : 16 / 9; return a < 1.2 ? 16 / 9 : Math.min(2, a); };
  function vozN(s, w) { var v = s.vn && s.vn[key(w)]; return v && v.n ? [v.n, v.l] : null; }
  function voz(s, w) { var k = key(w), v = s.vz && s.vz[k]; return v ? (v === "a" ? 2 : 1) : T.people(s).map(function (x) { return x.k; }).indexOf(k) % 2 ? 2 : 1; }
  T.posturas = function (s, n, hasta) { var m = {}; for (var i = 0; i < n.it.length; i++) { var y = n.it[i]; if (y.ca) { Object.keys(y.ca).forEach(function (k) { m[k] = y.ca[k]; }); } if (y === hasta) { break; } } return m; };
  T.figura = function (n, w) { var k = key(w); return (n.el || []).filter(function (e) { return e.t === "p" && e.w === k; })[0] || null; };

  var AVSRC = {}, AVP = {}, AVB = {}, AVR = {};
  function ropaG(t) { var i = t.indexOf('<g id="ropa-'), j = t.lastIndexOf("</svg>"); return /^<svg[\s>]/.test(t) && i > 0 && j > i && t.length < 200000 ? t.slice(i, j) : ""; }
  function junta(id, rs) { var b = AVB[id], g = (rs || Object.keys(AVR[id] || {})).map(function (r) { return (AVR[id] || {})[r] || ""; }).join(""); return b && g ? b.replace(/<g id="ropas"\/>|<g id="ropas"><\/g>/, '<g id="ropas">' + g + "</g>") : b || null; }
  T.avLoad = function (id) {
    if (!AVI.test(String(id || ""))) { return Promise.resolve(null); } if (AVSRC[id]) { return Promise.resolve(AVSRC[id]); }
    var V = window.CurioseaScorm.version, get = function (f) { return fetch("banco/avatares/" + f + "?v=" + V, { credentials: "same-origin" }).then(function (r) { if (!r.ok) { throw new Error("http " + r.status); } return r.text(); }); };
    if (!AVP[id]) { AVP[id] = Promise.all([get(id + ".svg"), CS.Banco && CS.Banco.loadCat ? CS.Banco.loadCat().catch(function () { return null; }) : null]).then(function (x) {
      var t = x[0]; if (!/^<svg[\s>]/.test(t) || t.length > 400000) { throw new Error("svg"); } AVB[id] = t; AVR[id] = {};
      var c = CS.Banco && CS.Banco.avatar ? CS.Banco.avatar(id) : null, rs = c && c.ropas ? c.ropas.map(function (r) { return r.id; }) : [];
      return Promise.all(rs.map(function (r) { return get(id + "-ropa-" + r + ".svg").then(function (u) { var g = ropaG(u); if (g) { AVR[id][r] = g; } }).catch(function () {  }); }));
    }).then(function () { AVSRC[id] = junta(id); return AVSRC[id]; }).catch(function () { delete AVP[id]; return null; }); }
    return AVP[id];
  };
  function ropasUsadas(id) {
    var o = {}, p = P(); ((p && p.slides) || []).forEach(function (sl) {
      if (T.is(sl)) { (sl.pe || []).forEach(function (x) { if (x.av && x.av.i === id) { o[ropaOk(id, x.av.a && x.av.a.ro) && x.av.a && x.av.a.ro || "oficina"] = 1; } }); }
      var c = CS.Narracion && CS.Narracion.avCell ? CS.Narracion.avCell(sl) : null; if (c && c.av && c.av.i === id) { o[ropaOk(id, c.av.a && c.av.a.ro) && c.av.a && c.av.a.ro || "oficina"] = 1; }
    }); return Object.keys(o).filter(function (r) { return AVR[id] && AVR[id][r]; }).sort();
  }
  function ropaOk(id, r) { return !r || r === "oficina" || !!(AVR[id] && AVR[id][r]); }
  T.avFix = function (av) { if (av && av.a && av.a.ro && AVR[av.i] && !ropaOk(av.i, av.a.ro)) { delete av.a.ro; return true; } return false; };
  T.avSrc = function (id) { if (!AVSRC[id]) { return null; } var u = ropasUsadas(id); return u.length ? junta(id, u) : AVSRC[id]; };
  T.preload = function (p) { var ids = {}; ((p && p.slides) || []).forEach(function (sl) { if (T.is(sl)) { (sl.pe || []).forEach(function (x) { if (x.av && x.av.i) { ids[x.av.i] = 1; } }); } }); return Promise.all(Object.keys(ids).map(T.avLoad)); };
  T.avRaster = async function (id, a) {
    var src = await T.avLoad(id); if (!src) { throw Object.assign(new Error("avatar"), { code: "broken" }); }
    var A = LT().avatar(src, a || {}, ""); if (!A) { throw Object.assign(new Error("avatar"), { code: "broken" }); } A.kill();
    var sv = A.el, vb = String(sv.getAttribute("viewBox")).split(/\s+/).map(Number), H = 1200, W = Math.round(H * vb[2] / vb[3]); sv.setAttribute("width", String(W)); sv.setAttribute("height", String(H)); sv.removeAttribute("style"); sv.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    var u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(sv)], { type: "image/svg+xml" })), im = new Image();
    try { im.src = u; await im.decode(); var c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(im, 0, 0, W, H); return await new Promise(function (ok, ko) { c.toBlob(function (b) { if (b) { ok(b); } else { ko(new Error("canvas")); } }, "image/webp", 0.9); }); }
    finally { URL.revokeObjectURL(u); }
  };

  T.flat = function (s, p, img, au, op) {
    op = op || {}; var pp = T.people(s), ks = pp.map(function (x) { return x.k; }), out = { type: "talk", ar: T.ar(p), pp: pp.map(function (x) { return x.n; }), ph: [], sc: [] }; if (s.lk === true) { out.lk = 1; }
    var ord = T.orden(s), by = idx(s), ix = {}, vacias = []; ord.forEach(function (id, i) { ix[id] = i; });
    var sinN = function (l) { var pr = T.persona(s, l.w); return !key(l.w) || !!(pr && pr.sin); };
    if (ord.some(function (id) { return by[id].it.some(function (l) { return hasTxt(l.t) && sinN(l); }); })) { ks.push("\u0000"); out.pp.push(""); }
    ord.forEach(function (id, k) {
      var n = by[id], ph = {}, es = [], ex = [], r = n.img && !n.vi ? img(n.img) : null; if (r) { ph.img = r; if (n.cut) { ph.cut = 1; } }
      (n.el || []).forEach(function (e) {
        var pe = e.t === "p" ? T.persona(s, e.w) : null, g0 = pe ? (pe.im[e.g] ? e.g : pe.im[pe.g] ? pe.g : Object.keys(pe.im)[0]) : "", gs = pe ? [g0].concat(Object.keys(pe.im).filter(function (g) { return g !== g0; })) : [""];
        if (e.t === "p" && (!pe || !g0)) { return; } var im = gs.map(function (g) { return img(e.t === "p" ? pe.im[g] : e.img); }); if (!im[0]) { return; }
        var ok = gs.filter(function (g, i) { return im[i]; }), q = { x: e.x, y: e.y, s: e.s, im: im.filter(Boolean) }; if (e.fl) { q.fl = 1; } if (pe) { q.w = Math.max(0, ks.indexOf(e.w)); } if (pe && pe.av && AVSRC[pe.av.i]) { q.av = { i: pe.av.i, a: clon(pe.av.a || {}) }; if (!ropaOk(pe.av.i, q.av.a.ro)) { delete q.av.a.ro; } if (!out.av) { out.av = {}; } out.av[pe.av.i] = T.avSrc(pe.av.i); } es.push(q);       ex.push({ e: e, gs: ok });
      });
      if (es.length) { ph.el = es; ph.bo = n.bo == null ? es.length : Math.min(es.length, (n.el || []).slice(0, n.bo).filter(function (e) { return ex.some(function (y) { return y.e === e; }); }).length); }
      out.ph.push(ph); var o = { f: k, it: [] }, pm = {}; out.sc.push(o);
      if (n.vi) { var vd = op.vid ? op.vid(n.vi) || {} : {}; if (hasTxt(n.vi.transcript)) { vd.t = n.vi.transcript.trim(); } if (n.vi.dur) { vd.dur = n.vi.dur; } o.it.push({ vi: vd }); }
      n.it.forEach(function (x) {
        if (x.ca) { Object.keys(x.ca).forEach(function (e) { pm[e] = x.ca[e]; }); } if (!hasTxt(x.t)) { return; }
        var pr = T.persona(s, x.w), l = { w: Math.max(0, ks.indexOf(sinN(x) ? "\u0000" : key(x.w))), t: (pr && pr.sin ? pr.n + dp() : "") + x.t.trim(), p: T.posOf(s, n, x) };
        if (sinN(x)) { l.np = 1; if (pr && pr.sin && hasTxt(pr.n)) { if (!out.ns) { out.ns = []; } if (out.ns.indexOf(pr.n) < 0) { out.ns.push(pr.n); } l.ns = out.ns.indexOf(pr.n); } }
        if (s.cv) { var f = x.au ? au(x.au) : null; if (f) { l.au = f; } else { l.v = voz(s, x.w); var vn = vozN(s, x.w); if (vn) { l.vn = vn; } } }
        if (ex.some(function (y) { return y.gs.length > 1; })) { l.ca = ex.map(function (y) { return Math.max(0, y.gs.indexOf(pm[y.e.id] || y.gs[0])); }); }
        o.it.push(l);
      });
      if (n.q) { o.it.push({ q: n.q.t.trim() || CS.ct("¿Qué haces?", p.lang), r: n.q.r.map(function (a, j) { var to = ix[a.to]; if (!(to > k)) { vacias.push(k); to = -vacias.length; } return { t: a.t.trim() || "ABCD".charAt(j), to: to }; }) }); }
      else if (n.sig != null) { o.sg = ix[n.sig]; if (!(o.sg > k)) { vacias.push(k); o.sg = -vacias.length; } }
      else { if (hasTxt(n.y)) { o.y = n.y.trim(); } if (n.v) { o.v = n.v; } }
    });
    var N = out.sc.length; vacias.forEach(function (k) { var o = { f: out.sc[k].f, it: [] }; if (op.probar) { o.y = tt(out.sc[k].sg != null ? "Falta elegir la escena siguiente." : "Esta opción todavía no lleva a ninguna escena."); } out.sc.push(o); });
    out.sc.forEach(function (o) { if (o.sg < 0) { o.sg = N - 1 - o.sg; } o.it.forEach(function (q) { if (q.r) { q.r.forEach(function (a) { if (a.to < 0) { a.to = N - 1 - a.to; } }); } }); });
    return out;
  };
  T.forEngine = function (s, p, F) { return T.flat(s, p, function (r) { return CS.Img.forEngine(r, F.img); }, function (id) { var m = CS.media.get(id); return m ? F.file(m.blob, { key: id, ext: CS.Medios.extOf(m.type) }) : null; }, {
    vid: function (v) { var m = v.media && CS.media.get(v.media), c = v.captions && CS.media.get(v.captions), o = {}; if (m) { o.v = F.file(m.blob, { key: v.media, ext: CS.extOfMedia(m.type) }); if (c) { o.cap = F.file(c.blob, { key: v.captions }); } if (v.poster) { o.po = F.img(v.poster); } } return o; } }); };
  T.media = function (s) { var o = T.audios(s); if (T.is(s)) { T.each(s, function (n) { if (n.vi) { ["media", "captions"].forEach(function (k) { if (n.vi[k]) { o.push(n.vi[k]); } }); } }); } return o; };
  T.portadas = function (s) { var o = []; if (T.is(s)) { T.each(s, function (n, i) { if (n.vi && n.vi.poster) { o.push({ id: n.vi.poster, i: i }); } }); } return o; };
  T.sinVideo = function (s) { return T.is(s) ? T.orden(s).map(function (id) { return T.find(s, id); }).filter(function (n) { return n.vi && !(n.vi.media && CS.media.has(n.vi.media)); }).map(function (n) { return { id: n.id, n: nomEsc(s, n) }; }) : []; };
  T.abre = function (s, id) { est(s).n = id; };
  T.audios = function (s) { var o = []; if (T.is(s)) { T.each(s, function (n) { n.it.forEach(function (x) { if (x.au) { o.push(x.au); } }); }); } return o; };
  T.text = function (s) { var o = []; T.each(s, function (n) { if (hasTxt(n.n)) { o.push("— " + n.n.trim()); } if (n.vi && hasTxt(n.vi.transcript)) { o.push(n.vi.transcript.trim()); } n.it.forEach(function (x) { if (hasTxt(x.t)) { o.push((hasTxt(x.w) ? x.w.trim() + ": " : "") + x.t.trim()); } }); if (n.q) { if (hasTxt(n.q.t)) { o.push(n.q.t.trim()); } n.q.r.forEach(function (a) { if (hasTxt(a.t)) { o.push("· " + a.t.trim()); } }); } else if (hasTxt(n.y) && n.sig == null) { o.push(n.y.trim()); } }); return o.join("\n"); };

  function reclave(s, a, b, nombre) {
    if (a === b && !nombre) { return; } var mv = function (o) { if (o && own(o, a) && a !== b) { if (!own(o, b)) { o[b] = o[a]; } delete o[a]; } };
    T.each(s, function (n) { n.it.forEach(function (x) { if (key(x.w) === a && nombre) { x.w = nombre; } }); mv(n.pos); mv(n.lado); (n.el || []).forEach(function (e) { if (e.w === a) { e.w = b; } }); });
    mv(s.vz); mv(s.vn); (s.pe || []).forEach(function (p) { if (p.w === a) { p.w = b; if (nombre) { p.n = nombre; } } });
  }
  T.renombraPersona = function (s, antes, despues) {
    var a = key(antes), b = key(despues), nn = String(despues || "").trim().replace(/\s+/g, " ").slice(0, MAX.w); if (!a || !b) { return "vacio"; }
    if (a !== b && T.people(s).some(function (x) { return x.k === b; })) { return "repetido"; }
    asegura(s, antes); reclave(s, a, b, nn); return "";
  };
  T.nombres = function (s) { var m = {}; T.each(s, function (n) { n.it.forEach(function (x) { m[x.id] = key(x.w); }); }); return m; };
  T.renombra = function (s, m) {
    if (!m) { return; } var ren = {}; T.each(s, function (n) { n.it.forEach(function (x) { var a = m[x.id], b = key(x.w); if (a && b && !own(ren, a)) { ren[a] = { k: b, n: String(x.w).trim() }; } }); });
    var tmp = {}; Object.keys(ren).forEach(function (a, i) { var t = "\u0001" + i; tmp[t] = ren[a]; reclave(s, a, t); }); Object.keys(tmp).forEach(function (t) { reclave(s, t, tmp[t].k); (s.pe || []).forEach(function (p) { if (p.w === tmp[t].k) { p.n = tmp[t].n; } }); });
  };
  T.borraPersona = function (s, w, a) {
    var k = key(w), dst = a ? T.persona(s, a) || asegura(s, a) : null, ids = {};
    T.each(s, function (n) {
      (n.el || []).forEach(function (e) { if (e.t === "p" && e.w === k) { ids[e.id] = 1; } });
      n.el = (n.el || []).filter(function (e, i) { var fu = !!ids[e.id]; if (fu && n.bo != null && i < n.bo) { n.bo--; } return !fu; }); if (!n.el.length) { delete n.el; delete n.bo; }
      if (n.pos) { delete n.pos[k]; } quitaLado(n, k);
      n.it = n.it.filter(function (x) { if (key(x.w) !== k) { return true; } if (dst) { x.w = dst.n; delete x.p; return true; } return false; });
    });
    T.each(s, function (n) { n.it.forEach(function (x) { if (x.ca) { Object.keys(ids).forEach(function (e) { delete x.ca[e]; }); if (!Object.keys(x.ca).length) { delete x.ca; } } }); });
    if (s.vz) { delete s.vz[k]; } if (s.vn) { delete s.vn[k]; } s.pe = (s.pe || []).filter(function (p) { return p.w !== k; });
  };
  function quitaLado(n, k) { if (n.lado) { delete n.lado[k]; if (!Object.keys(n.lado).length) { delete n.lado; } } }
  function enFoto(s, n, w) { var k = key(w), pr = T.persona(s, k); return !!pr && !T.figura(n, k) && fotoGente(n) && (n.it.some(function (x) { return key(x.w) === k; }) || !Object.keys(pr.im).length); }
  T.enFoto = enFoto;
  T.ponLado = function (s, n, w, l) {
    var k = key(w); T.each(s, function (m) {
      if (m !== n && !(m.img && n.img && m.img.asset === n.img.asset && enFoto(s, m, k))) { return; } var a = T.ladoDe(s, m, k); if (!m.lado) { m.lado = {}; }
      if (a !== l) { T.people(s).forEach(function (x) { if (x.k !== k && enFoto(s, m, x.k) && T.ladoDe(s, m, x.k) === l) { m.lado[x.k] = a; } }); } m.lado[k] = l;
    });
    if (n.pos) { delete n.pos[k]; } n.it.forEach(function (x) { if (key(x.w) === k) { delete x.p; } });
  };
  T.frasesDe = function (s, w) { var k = key(w), c = 0; T.each(s, function (n) { n.it.forEach(function (x) { if (key(x.w) === k) { c++; } }); }); return c; };
  T.ajustaEmos = function (s, w) {
    var pr = T.persona(s, w); if (!pr) { return; } var ok = function (g) { return own(pr.im, g); }, g0 = ok(pr.g) ? pr.g : Object.keys(pr.im)[0] || "normal"; pr.g = g0;
    T.each(s, function (n) { (n.el || []).forEach(function (e) { if (e.t === "p" && e.w === pr.w) { if (!ok(e.g)) { e.g = g0; } n.it.forEach(function (x) { if (x.ca && x.ca[e.id] && !ok(x.ca[e.id])) { delete x.ca[e.id]; if (!Object.keys(x.ca).length) { delete x.ca; } } }); } }); });
  };
  function corta(t, n) { if (t.length <= n) { return t; } var c = t.slice(0, n - 1), i = c.lastIndexOf(" "); return (i > n / 3 ? c.slice(0, i) : c).replace(/[\s,;:.¿¡]+$/, "") + "…"; }
  T.nuevaEscena = function (s, de, nombre) {
    var n = escenaV(corta(String(nombre || "").trim(), 40)), pm = T.posturas(s, de, null), mapa = {}; if (de.vi) { n.vi = {}; return n; }
    if (de.img) { n.img = clon(de.img); n.cut = !!de.cut; } else if (de.liso) { n.liso = true; }
    if (de.el && de.el.length) { n.el = de.el.map(function (e) { var c = clon(e); c.id = CS.uid("e"); mapa[e.id] = c.id; if (c.t === "p" && pm[e.id]) { c.g = pm[e.id]; } return c; }); if (de.bo != null) { n.bo = de.bo; } }
    n.pos = clon(de.pos || {}); if (de.lado) { n.lado = clon(de.lado); } var ult = de.it.filter(function (x) { return hasTxt(x.w); }).pop(), ps = T.people(s), w;
    var esta = ps.filter(function (x) { return T.figura(de, x.k) || (fotoGente(de) && de.it.some(function (y) { return key(y.w) === x.k; })); });
    var otro = function (a) { return ult ? (a.filter(function (x) { return x.k !== key(ult.w); })[0] || a[0]) : a[0]; };
    w = esta.length ? otro(esta) : otro(ps);
    n.it = [linea(w ? w.n : "", "")]; return n;
  };
  T.borraEscena = function (s, id) {
    if (!s.sc.length || s.sc[0].id === id) { return false; } s.sc = s.sc.filter(function (n) { return n.id !== id; });
    T.each(s, function (n) { sal(n).forEach(function (o) { if (o.to === id) { o.to = ""; } }); }); return true;
  };
  T.remap = function (s, m, me) { if (!T.is(s) || !m) { return; } me = me || m; T.each(s, function (n) { sal(n).forEach(function (o) { if (o.to && own(m, o.to)) { o.to = m[o.to]; } }); n.it.forEach(function (x) { if (x.ca) { var c = {}; Object.keys(x.ca).forEach(function (e) { c[own(me, e) ? me[e] : e] = x.ca[e]; }); x.ca = c; } }); }); };
  T.refs = function (s, antes) {
    if (!T.is(s)) { return null; }
    if (!antes) { var o = { sc: [], el: [] }; s.sc.forEach(function (n) { o.sc.push([n, n.id]); (n.el || []).forEach(function (e) { o.el.push([e, e.id]); }); }); return o; }
    var ms = {}, me = {}, hay = false;
    antes.sc.forEach(function (x) { if (x[0].id !== x[1]) { ms[x[1]] = x[0].id; hay = true; } }); antes.el.forEach(function (x) { if (x[0].id !== x[1]) { me[x[1]] = x[0].id; hay = true; } });
    if (hay) { T.remap(s, ms, me); } return null;
  };

  var AVI = /^[a-z][a-z0-9-]{1,30}$/, SID = /^[a-z][a-z0-9]{1,40}$/, EID = /^e[a-z0-9]{1,24}$/, KID = /^(av:)?[a-z0-9][a-z0-9-]{0,38}$/, GID = /^[a-z][a-z0-9]{0,19}$/;
  function viejo(x) { return !!x && typeof x === "object" && x.r && typeof x.r === "object" && !Array.isArray(x.sc); }
  function convierte(x) {
    var out = { type: "talk", f: 2, cv: x.cv === true, vz: x.vz, name: x.name, ej: x.ej, pe: [], sc: [] }, usados = {}, N = 0, arr = function (a) { return Array.isArray(a) ? a : []; };
    var visual = function (n) { return !!n && (n.img || n.liso === true || (Array.isArray(n.el) && n.el.length)); };
    function per(w) { var k = key(w); if (!k) { return null; } var p = out.pe.filter(function (y) { return y.w === k; })[0]; if (!p) { p = { w: k, n: String(w).trim(), k: "", g: "normal", im: {} }; out.pe.push(p); } return p; }
    function guion(node, items, base, yh) {
      if (N++ > 80 || !node || typeof node !== "object") { return ""; }
      var id = typeof node.id === "string" && SID.test(node.id) && !usados[node.id] ? node.id : CS.uid("k"), n = { id: id, n: typeof node.n === "string" ? node.n : "", it: [], q: null, y: yh != null ? yh : typeof node.y === "string" ? node.y : "", pos: {} }, mapa = {}, pm = {};
      usados[id] = 1; out.sc.push(n);
      if (visual(node) || !base) {
        ["img", "cut", "liso", "bo"].forEach(function (k) { if (node[k] != null) { n[k] = node[k]; } }); n.pos = node.pos && typeof node.pos === "object" ? clon(node.pos) : {};
        var asig = arr(node.el).map(function (e) { return e && typeof e.w === "string" ? key(e.w) : ""; });
        n.el = arr(node.el).slice(0, 8).map(function (e) {
          if (!e || typeof e !== "object") { return null; } var c = { id: e.id, x: e.x, y: e.y, s: e.s, fl: e.fl, t: e.t }; mapa[e.id] = e.id;
          if (e.t === "o") { c.img = e.img; return c; }
          var ks = [], w = e.w; if (!w) { arr(items).forEach(function (l) { var k = key(l && l.w); if (k && ks.indexOf(k) < 0) { ks.push(k); } }); w = ks.filter(function (k) { return asig.indexOf(k) < 0; })[0] || ""; asig.push(key(w)); }
          var p = per(w); if (!p) { return null; } c.w = p.w; c.g = emoDe(e.g) || "normal";
          if (!p.k && typeof e.k === "string") { p.k = e.k; } if (e.im && typeof e.im === "object") { Object.keys(e.im).forEach(function (g) { var g2 = emoDe(g); if (g2 && !p.im[g2]) { p.im[g2] = e.im[g]; } }); }
          if (!p.im[p.g]) { p.g = Object.keys(p.im)[0] || "normal"; } return c;
        }).filter(Boolean);
      } else {
        ["img", "cut", "liso", "bo"].forEach(function (k) { if (base.n[k] != null) { n[k] = clon(base.n[k]); } }); n.pos = clon(base.n.pos || {});
        n.el = (base.n.el || []).map(function (e) { var c = clon(e); c.id = CS.uid("e"); if (c.t === "p" && base.pm[e.id]) { c.g = base.pm[e.id]; } Object.keys(base.mapa).forEach(function (o) { if (base.mapa[o] === e.id) { mapa[o] = c.id; } }); return c; });
      }
      for (var i = 0; i < items.length; i++) {
        var y = items[i]; if (!y || typeof y !== "object") { continue; }
        if (y.k === "q") {
          var tail = items.slice(i + 1), yo = { n: n, mapa: mapa, pm: Object.assign({}, pm) };
          n.q = { id: typeof y.id === "string" ? y.id : CS.uid("k"), t: typeof y.t === "string" ? y.t : "", r: arr(y.r).slice(0, T.MAXR).map(function (a) { a = a && typeof a === "object" ? a : {}; var to = guion(a, arr(a.it).concat(a.go === "s" ? tail : []), yo, a.go === "s" && tail.length ? n.y : null); return { id: CS.uid("k"), t: typeof a.t === "string" ? a.t : "", to: to }; }) };
          break;
        }
        var l = { id: typeof y.id === "string" && !usados[y.id] ? y.id : CS.uid("k"), w: y.w, t: y.t, p: y.p, au: y.au, an: y.an, am: y.am }; usados[l.id] = 1; per(y.w);
        if (y.ca && typeof y.ca === "object") { l.ca = {}; Object.keys(y.ca).forEach(function (e) { var g = emoDe(y.ca[e]); if (own(mapa, e) && g) { l.ca[mapa[e]] = g; pm[mapa[e]] = g; } }); }
        n.it.push(l);
      }
      if (!n.el.length) { delete n.el; delete n.bo; } return id;
    }
    guion(x.r, arr(x.r.it), null); return out;
  }
  T._v1 = convierte;
  function limpiaVi(v, pq, pm, cut, uno) {
    var o = {}, m = pm(v.media), f = m && CS.media.get(m), c = pm(v.captions), cf = c && CS.media.get(c), p = pq(v.poster), t = cut(v.transcript, 20000);
    if (f && /^video\//.test(f.type)) { o.media = m; o.name = uno(v.name, 200); o.dur = Math.round(CS.num(v.dur, 0, 86400, 0) * 10) / 10; if (cf && cf.type === "text/vtt") { o.captions = c; o.capn = uno(v.capn, 200); } if (p && CS.assets.has(p)) { o.poster = p; } }
    if (hasTxt(t)) { o.transcript = t; } return o;
  }
  T.conVideo = function (s) { return T.is(s) && s.sc.some(function (n) { return !!n.vi || n.sig != null; }); };
  T.limpiaTmp = function (s) { T.each(s, function (n) { delete n._fo; delete n._vi; }); };
  T.clean = function (s, pq, pm) {
    if (!s || typeof s !== "object") { return null; } if (viejo(s)) { s = convierte(s); } if (!Array.isArray(s.sc) || !s.sc.length) { return null; }
    var cut = function (v, n) { return CS.str(typeof v === "string" ? v : "", n).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ""); }, uno = function (v, n) { return cut(v, n).replace(/\s*\n\s*/g, " "); };
    var ps = function (a) { return Array.isArray(a) && a.length === 4 && a.every(function (v) { return typeof v === "number" && isFinite(v); }) ? a.map(function (v) { return Math.round(CS.clamp(v, 0, 1) * 1000) / 1000; }) : null; };
    var nm = function (v, a, b, d) { return typeof v === "number" && isFinite(v) ? Math.round(CS.clamp(v, a, b) * 1000) / 1000 : d; }, ok = function (o) { return !!o && typeof o === "object" && !Array.isArray(o); };
    var g = { id: CS.uid("s"), type: "talk", f: 2, cv: s.cv === true, vz: {}, pe: [], sc: [] }, ids = {}; if (s.lk === true) { g.lk = true; }
    (Array.isArray(s.pe) ? s.pe : []).slice(0, T.MAXP).forEach(function (p) {
      if (!ok(p)) { return; } var n = uno(p.n, MAX.w).trim(), k = key(n); if (!k || k === "__proto__" || g.pe.some(function (y) { return y.w === k; })) { return; }
      var o = { w: k, n: n, k: p.k === "subida" || (typeof p.k === "string" && KID.test(p.k)) ? p.k : "", g: emoDe(p.g) || "normal", im: {} };
      if (ok(p.im)) { Object.keys(p.im).slice(0, 12).forEach(function (e) { var e2 = emoDe(e), r = e2 && CS.Img.clean(p.im[e], pq); if (r && !o.im[e2]) { o.im[e2] = r; } }); }
      if (!o.im[o.g]) { o.g = Object.keys(o.im)[0] || "normal"; } if (p.sin === true) { o.sin = true; }
      if (ok(p.av) && /^av:/.test(o.k) && AVI.test(String(p.av.i || "")) && o.k === "av:" + p.av.i) { o.av = { i: p.av.i, a: LT().avAspect(p.av.a) }; T.avLoad(o.av.i).then(function () { T.avFix(o.av); }); } else if (/^av:/.test(o.k)) { o.k = "subida"; }
      g.pe.push(o);
    });
    function caras(c) { if (!ok(c)) { return null; } var o = {}, n = 0; Object.keys(c).slice(0, 8).forEach(function (i) { var e = emoDe(c[i]); if (EID.test(i) && e) { o[i] = e; n++; } }); return n ? o : null; }
    s.sc.slice(0, T.MAXS).forEach(function (x) {
      if (!ok(x)) { return; } var id = typeof x.id === "string" && SID.test(x.id) && !ids[x.id] ? x.id : CS.uid("k"); ids[id] = 1;
      var o = { id: id, n: uno(x.n, MAX.n), it: [], q: null, y: cut(x.y, MAX.y), pos: {} }, im = CS.Img.clean(x.img, pq), vis = {};
      if (im) { o.img = im; o.cut = x.cut === true; } else if (x.liso === true) { o.liso = true; }
      var es = []; (Array.isArray(x.el) ? x.el : []).slice(0, 8).forEach(function (q) {
        if (!ok(q) || typeof q.id !== "string" || !EID.test(q.id) || vis[q.id]) { return; } var u = { id: q.id, x: nm(q.x, 0, 1, 0.5), y: nm(q.y, 0, 1, 1), s: nm(q.s, 0.05, 1.5, 0.8) }, r;
        if (q.fl === true) { u.fl = true; } if (q.fm === true) { u.fm = true; }
        if (q.t === "p" && typeof q.w === "string" && key(q.w)) { u.t = "p"; u.w = key(cut(q.w, MAX.w)); u.g = emoDe(q.g) || "normal"; } else if (q.t === "o" && (r = CS.Img.clean(q.img, pq))) { u.t = "o"; u.img = r; } else { return; }
        vis[q.id] = 1; es.push(u);
      });
      if (es.length) { o.el = es; if (typeof x.bo === "number" && x.bo >= 0 && x.bo < es.length) { o.bo = Math.floor(x.bo); } }
      if (ok(x.pos)) { Object.keys(x.pos).slice(0, 80).forEach(function (k) { var v = ps(x.pos[k]), kk = key(cut(k, MAX.w)); if (v && kk && kk !== "__proto__") { o.pos[kk] = v; } }); }
      if (ok(x.lado)) { Object.keys(x.lado).slice(0, 80).forEach(function (k) { var v = x.lado[k], kk = key(cut(k, MAX.w)); if ((v === 0 || v === 1 || v === 2) && kk && kk !== "__proto__") { if (!o.lado) { o.lado = {}; } o.lado[kk] = v; } }); }
      if (x.v === "b" || x.v === "m" || x.v === "x") { o.v = x.v; }
      if (typeof x.sig === "string" && !ok(x.q)) { o.sig = x.sig; }
      if (ok(x.vi)) { o.vi = limpiaVi(x.vi, pq, pm, cut, uno); ["img", "cut", "liso", "el", "bo", "lado"].forEach(function (k) { delete o[k]; }); o.pos = {}; }
      (Array.isArray(x.it) && !o.vi ? x.it : []).slice(0, MAX.it).forEach(function (y) {
        if (!ok(y) || y.k === "q") { return; } var l = linea(uno(y.w, MAX.w), uno(y.t, MAX.t)), p0 = ps(y.p), au = pm(y.au), m = au && CS.media.get(au), ca = caras(y.ca);
        if (typeof y.id === "string" && SID.test(y.id) && !ids[y.id]) { l.id = y.id; ids[y.id] = 1; } if (p0) { l.p = p0; } if (ca) { l.ca = ca; } if (m && CS.Medios.isTalkAudio(m.type)) { l.au = au; l.an = uno(y.an, 120); if (y.am === true) { l.am = true; } } o.it.push(l);
      });
      if (ok(x.q)) { var rs = (Array.isArray(x.q.r) ? x.q.r : []).slice(0, T.MAXR).filter(ok).map(function (a) { return { id: typeof a.id === "string" && SID.test(a.id) ? a.id : CS.uid("k"), t: uno(a.t, MAX.r), to: typeof a.to === "string" ? a.to : "" }; }); while (rs.length < 2) { rs.push(opcion("")); } o.q = { id: typeof x.q.id === "string" && SID.test(x.q.id) ? x.q.id : CS.uid("k"), t: uno(x.q.t, MAX.q), r: rs }; }
      g.sc.push(o);
    });
    if (!g.sc.length) { return null; }
    var by = idx(g), col = {}; T.each(g, function (n) { sal(n).forEach(function (o) { if (!own(by, o.to) || o.to === n.id || o.to === g.sc[0].id) { o.to = ""; } }); });
    T.each(g, function (n0) { (function dfs(n) { col[n.id] = 1; sal(n).forEach(function (o) { if (!o.to) { return; } if (col[o.to] === 1) { o.to = ""; } else if (!col[o.to]) { dfs(by[o.to]); } }); col[n.id] = 2; })(n0.id && !col[n0.id] ? n0 : { id: "\u0001", q: null }); });
    T.people(g).forEach(function (x) { if (!x.p) { g.pe.push(persona(x.n)); } });
    T.each(g, function (n) { if (n.el) { n.el = n.el.filter(function (e, i) { var fu = e.t === "p" && !T.persona(g, e.w); if (fu && n.bo != null && i < n.bo) { n.bo--; } return !fu; }); if (!n.el.length) { delete n.el; delete n.bo; } } });
    if (ok(s.vz)) { Object.keys(s.vz).slice(0, 80).forEach(function (k) { var kk = key(cut(k, MAX.w)); if (kk && kk !== "__proto__" && (s.vz[k] === "g" || s.vz[k] === "a")) { g.vz[kk] = s.vz[k]; } }); }
    if (ok(s.vn)) { Object.keys(s.vn).slice(0, 80).forEach(function (k) { var kk = key(cut(k, MAX.w)), v = s.vn[k]; if (kk && kk !== "__proto__" && ok(v) && typeof v.n === "string" && v.n.trim() && typeof v.l === "string" && /^[a-z]{2,3}([-_][A-Za-z0-9]{2,8}){0,3}$/i.test(v.l)) { if (!g.vn) { g.vn = {}; } g.vn[kk] = { n: cut(v.n, 120), l: v.l.slice(0, 35) }; } }); }
    if (typeof s.ej === "string" && /^k[a-z0-9]{1,12}$/.test(s.ej)) { g.ej = s.ej; } if (typeof s.name === "string") { g.name = cut(s.name, 300); } return g;
  };

  T.issues = function (s) {
    var o = []; if (!T.is(s)) { return o; } var ord = T.orden(s), f = { lin: 0, vac: 0, q: 0, ot: 0, od: 0, y: 0, sin: 0, ims: [] }, n0 = s.sc[0], nv = 0, sv = [], fs = 0;
    if (!n0.vi && !(n0.img && CS.assets.has(n0.img.asset)) && !n0.liso && !(n0.el && n0.el.length)) { o.push("Falta la foto o el fondo de la primera escena"); }
    T.each(s, function (n) {
      if (ord.indexOf(n.id) < 0) { f.sin++; return; } var hay = n.it.filter(function (x) { return hasTxt(x.t); }).length; f.lin += hay; if (n.vi) { nv++; if (n.vi.media && !n.vi.captions) { sv.push("«" + CS.au(nomEsc(s, n)) + "» no tiene subtítulos"); } } else if (!hay && !(hasTxt(n.y) && !n.q && T.desde(s, n.id).some(function (d) { return d.o.sig; }))) { f.vac++; }
      if (n.q) { if (!hasTxt(n.q.t)) { f.q++; } n.q.r.forEach(function (a) { if (!hasTxt(a.t)) { f.ot++; } if (!a.to) { f.od++; } }); } else if (n.sig != null) { if (!n.sig) { fs++; } } else if (!hasTxt(n.y)) { f.y++; }
      if (n.el && n.el.some(function (e) { return e.t === "p"; }) && !fotoGente(n)) { n.it.forEach(function (x) { var p = T.persona(s, x.w), m; if (p && !p.sin && !Object.keys(p.im).length && hasTxt(x.t)) { m = "Falta la imagen de " + CS.au(p.n) + " en la escena «" + CS.au(nomEsc(s, n)) + "»"; if (f.ims.indexOf(m) < 0) { f.ims.push(m); } } }); }
    });
    if (!f.lin && !nv) { o.push("El guion está vacío"); } else if (f.vac) { o.push(f.vac === 1 ? "Hay una escena sin frases" : "Hay escenas sin frases"); }
    if (f.q) { o.push("Falta el texto de una pregunta"); } if (f.ot) { o.push("Hay opciones sin texto"); } if (f.od) { o.push("Hay opciones sin escena"); } if (fs) { o.push("Falta elegir la escena siguiente"); } o.push.apply(o, sv);
    if (f.y) { o.push("Falta el final de una escena"); } if (f.sin) { o.push(f.sin === 1 ? "Hay una escena sin enlazar: no se exporta" : "Hay escenas sin enlazar: no se exportan"); } if (f.ims.length) { o.push.apply(o, f.ims.slice(0, 3)); if (f.ims.length > 3) { o.push("Falta la imagen de más personas"); } }
    return o;
  };
  T.warnings = function (p) { var o = []; (p && p.slides || []).forEach(function (s, i) { T.issues(s).forEach(function (t) { o.push({ slide: i, text: t }); }); }); return o; };

  T.parse = function (t, s) {
    t = String(t || "").replace(/\s+/g, " ").trim(); var m = /^([^:：]{1,60}?)\s*[:：]\s*(.*)$/.exec(t); if (!m) { return [null, t]; }
    var n = m[1].replace(/^[-–—•*\s]+/, "").trim(), r = m[2], sabido = s && T.people(s).filter(function (x) { return x.k === key(n); })[0]; if (sabido) { return [sabido.n, r]; }
    if (!n || (/\d$/.test(n) && /^\d/.test(r) && m[0].charAt(m[0].length - r.length - 1) !== " ") || /^\/\//.test(r) || n.split(" ").length > 5 || /[.,;¿?¡!«»"]/.test(n)) { return [null, t]; }
    return [n, r];
  };
  function personas(s) { var a = T.people(s).map(function (x) { return x.n; }); return [a[0] || ct("Persona 1"), a[1] || ct("Persona 2")]; }
  function otra(s, w) { var a = T.people(s).map(function (x) { return x.n; }), i = a.map(key).indexOf(key(w)); if (a.length < 2) { return personas(s)[key(w) === key(personas(s)[0]) ? 1 : 0]; } return a[(i + 1) % a.length] || a[0]; }
  T.otra = otra;
  function lineas(s, txt, ult) {
    var out = [], w = ult || ""; String(txt || "").split(/\r?\n/).forEach(function (x) { if (!x.trim()) { return; } var p = T.parse(x, s); if (p[0] == null) { w = w ? otra(s, w) : personas(s)[0]; } else { var ya = out.filter(function (l) { return key(l.w) === key(p[0]); })[0]; w = ya ? ya.w : p[0]; } if (p[1]) { out.push(linea(w.slice(0, MAX.w), p[1].slice(0, MAX.t))); } });
    return out;
  }
  T.lineas = lineas;
  var EST = {}, M = null, RO = null, urls = {}, fAudio = null, ctx = null, dibuja = function () {};
  function est(s) {
    var u = EST[s.id] || (EST[s.id] = { n: s.sc[0].id, sel: null, esel: null, fi: null, det: false });
    var n = T.find(s, u.n); if (!n) { u.n = s.sc[0].id; u.sel = u.esel = u.fi = null; n = s.sc[0]; }
    if (u.sel && !n.it.some(function (x) { return x.id === u.sel; })) { u.sel = null; } if (u.fi && !T.people(s).some(function (x) { return x.k === u.fi; })) { u.fi = null; } return u;
  }
  T.calla = function () { var v = document.getElementById("tk-vv"); if (v) { v.pause(); } if (M && M.pausa) { M.pausa(); } else if (window.LZTALK) { window.LZTALK.stop(); } };
  T.stop = function () { var v = document.getElementById("tk-vv"); if (v) { v.pause(); } if (M) { M.stop(); M = null; } if (RO) { RO.disconnect(); RO = null; } if (window.LZTALK) { window.LZTALK.stop(); } };
  function url(id) { var m = CS.media.get(id); if (!m) { return ""; } if (!urls[id] || urls[id].b !== m.blob) { urls[id] = { b: m.blob, u: URL.createObjectURL(m.blob) }; } return urls[id].u; }
  function imgSrc(r) { var a = r && r.asset && CS.assets.get(r.asset); return a ? { src: CS.ImagePicker.url(r.asset), alt: CS.Img.altOf(r), dec: r.decorative, fit: r.fit, fx: r.focus ? r.focus.x : 0.5, fy: r.focus ? r.focus.y : 0.5 } : null; }
  var credPend = []; function credito(id, c) { credPend.push([id, c]); }
  function paso(fn, fid) { CS.History.step(function () { var r = fn(), p = P(); credPend.splice(0).forEach(function (x) { CS.Banco.setCredit(p, x[0], x[1]); }); return r; }); ctx.c.touch(); ctx.c.rerender(fid); ctx.c.paint(); }
  function ver(fid) { ctx.c.rerender(fid); }
  function ic(d, cls) { var s = h("span", { class: "tka-i" + (cls ? " " + cls : ""), "aria-hidden": "true" }); LT().svg(s, d); return s; }
  var D = { up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", del: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", der: "M4 12h15M13 6l6 6-6 6", mas: "M12 5v14M5 12h14", x: "M6 6l12 12M18 6 6 18", sube: "M12 16V4M7 9l5-5 5 5M5 20h14" };
  function bic(id, d, n, on, off) { return h("button", { type: "button", class: "tka-ic", id: id, "aria-label": n, title: n, disabled: off ? "disabled" : null, onclick: on }, [ic(d)]); }
  function txt(id, t, on, o) { return h("button", Object.assign({ type: "button", class: "tka-tx", id: id, text: t, onclick: on }, o || {})); }
  function play() { var s = h("span", { class: "tka-i pl", "aria-hidden": "true" }); s.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" focusable="false"><path d="M4 2.5v11l9-5.5z" fill="currentColor"></path></svg>'; return s; }
  function pil(id, t, on, fn) { return h("button", { type: "button", class: "tka-pil", id: id, "aria-pressed": on ? "true" : "false", text: t, onclick: fn }); }
  function area(id, v, max, on, o) {
    var a = h("textarea", Object.assign({ id: id, class: "tka-in", rows: "1", maxlength: String(max), translate: "no" }, o || {})); a.value = v || "";
    function crece() { a.style.height = "auto"; a.style.height = Math.max(a.scrollHeight + 2, 0) + "px"; } a.addEventListener("input", function () { crece(); on(a.value, a); }); setTimeout(crece, 0); return a;
  }
  function mini(o) { if (o && o.vi) { var pv = o.vi.media && CS.media.has(o.vi.media), po = pv && o.vi.poster && CS.assets.has(o.vi.poster); return h("span", { class: "tka-mini" + (pv ? " vi" : " vac") }, [po ? h("img", { src: CS.ImagePicker.url(o.vi.poster), alt: "" }) : null]); } var d = h("span", { class: "tka-mini" + (!o || !o.img || o.cut ? " cut" : "") }), r = o && imgSrc(o.img); if (r) { var im = h("img", { src: r.src, alt: "" }); if (!o.cut) { im.style.objectPosition = Math.round(r.fx * 100) + "% " + Math.round(r.fy * 100) + "%"; } d.appendChild(im); } else if (o && o.el && o.el.length) { var e = o.el.filter(function (x) { return x.t === "p"; })[0], pr = e && T.persona(ctx.s, e.w), r2 = pr && imgSrc(pr.im[e.g] || pr.im[pr.g]); if (r2) { d.appendChild(h("img", { src: r2.src, alt: "" })); } } return d; }
  function cara(pr, cls) { var r = pr && (imgSrc(pr.im[pr.g]) || imgSrc(pr.im[Object.keys(pr.im)[0]])); if (!r && cls !== "g") { return null; } return h("span", { class: "tka-cara" + (cls ? " " + cls : ""), "aria-hidden": "true" }, [r ? h("img", { src: r.src, alt: "" }) : null]); }
  function avisa(t) { E().toast(t); }
  function oye(o) { var ok = LT().say({ au: o.au ? url(o.au) : "", t: o.t, l: CS.cl(P().lang), v: voz(ctx.s, o.w), vn: vozN(ctx.s, o.w) }); if (!ok && hasTxt(o.t)) { avisa("Este equipo no tiene instalada ninguna voz en el idioma del curso. Puedes subir tu audio."); } }
  function nomEsc(s, n) { return hasTxt(n.n) ? n.n.trim() : (n === s.sc[0] ? ct("Conversación") : tt("Escena sin nombre")); }
  var VAL = { "": ["Final", "Sin valorar (no sale nada)", "Final: sin valorar."], b: ["Final · bien", "Bien (sale «Buen final»)", "Final: bien."], m: ["Final · a medias", "A medias (sale «Se puede mejorar»)", "Final: a medias."], x: ["Final · mal", "Mal (sale «No ha salido bien»)", "Final: mal."] };
  function estado(s, n) { return !T.enlazada(s, n.id) ? "Sin enlazar" : n.vi && !(n.vi.media && CS.media.has(n.vi.media)) ? "Falta el vídeo" : n.sig != null && !n.q ? (n.sig ? "Sigue en otra" : "Falta un destino") : n.q ? (n.q.r.some(function (o) { return !o.to; }) ? "Falta un destino" : "Con pregunta") : hasTxt(n.y) ? VAL[n.v || ""][0] : "Falta el final"; }
  function plural(n, a, b) { return n === 1 ? a : b.replace("N", n); }

  T.props = function (body, s, c) { body.appendChild(h("section", { class: "psec" }, [h("h3", { text: "Conversación" }), c.nameField(s, "p-name"), h("p", { class: "hint", text: "Cuenta como vista cuando el alumno llega a un final. No cambia la nota." })])); };
  T.candado = function (s, c, t, ay, seq, vista) {
    var D0 = "M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3", box = h("section", { class: "tka-lk0", "aria-labelledby": "tk-lkh" }, [h("h3", { id: "tk-lkh" }, [ic(D0), h("span", { text: "Botón «Siguiente» del curso" })])]);
    if (P().nav === "seq") { box.appendChild(h("p", { class: "tka-lks", id: "tk-lks", text: seq })); } else {
      var i = h("input", { type: "checkbox", role: "switch", id: "tk-lk", class: "nr-swi", "aria-describedby": "tk-lka" }); i.checked = s.lk === true;
      i.addEventListener("change", function () { CS.History.step(function () { if (i.checked) { s.lk = true; } else { delete s.lk; } }); c.touch(); });
      box.appendChild(h("label", { class: "tka-lkl", for: "tk-lk" }, [i, h("span", { class: "nr-swt", "aria-hidden": "true" }, [h("span")]), h("span", { text: t })])); box.appendChild(h("p", { class: "tka-h", id: "tk-lka", text: ay }));
    }
    box.appendChild(h("p", { class: "tka-h", text: vista })); return box;
  };
  T.editor = function (card, s, c) {
    T.stop(); ctx = { s: s, c: c }; var u = est(s), n = T.find(s, u.n), probar = u.probar === true; card.className = "qcard tka";
    card.appendChild(cabeza(s, u, n, probar));
    var cols = h("div", { class: "tka-cols" }); card.appendChild(cols); cols.appendChild(guion(s, u, n, probar)); var der = h("div", { class: "tka-der" }); cols.appendChild(der);
    if (probar) { prueba(der, s); } else if (n.vi) { escenaVideo(der, s, u, n); } else { escena(der, s, u, n); }
    if (!probar) { der.insertBefore(T.candado(s, c, "Cerrado hasta terminar la conversación", "Si lo apagas, el alumno puede pasar a la diapositiva siguiente cuando quiera. En las conversaciones que ya tenías está apagado.", "Este curso va en orden: siempre hay que terminar la conversación.", "Cuenta como vista al llegar al final."), der.querySelector(".tka-esc")); }
  };
  if (window.MutationObserver) { new MutationObserver(function (l) { if (l.some(function (x) { return x.target.tagName === "DIALOG" && x.target.open; })) { T.calla(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["open"], subtree: true }); }
  function ira(s, id, fid) { var u = est(s); u.n = id; u.sel = u.esel = u.fi = null; var n = T.find(s, id), l = n && n.it[0]; if (l && !hasTxt(l.t)) { u.sel = l.id; } ver(fid); }

  function cabeza(s, u, n, probar) {
    var ord = T.orden(s), sin = s.sc.filter(function (x) { return ord.indexOf(x.id) < 0; }), nav = h("nav", { class: "tka-tira", "aria-label": "Escenas" });
    ord.map(function (id) { return T.find(s, id); }).concat(sin).forEach(function (x) {
      var on = x.id === n.id, st = estado(s, x);
      nav.appendChild(h("button", { type: "button", class: "tka-paso" + (st === "Sin enlazar" ? " sin" : ""), id: "tk-p-" + x.id, "aria-pressed": on ? "true" : "false", disabled: probar ? "disabled" : null, onclick: function () { ira(s, x.id, "tk-p-" + x.id); } },
        [x.vi && x.vi.media ? h("span", { class: "tka-mv0" }, [mini(x), h("span", { class: "tka-mvp" }, [play()])]) : mini(x), h("span", { class: "tka-pt" + (st === "Falta el vídeo" ? " av" : "") }, [h("b", { text: nomEsc(s, x), translate: "no" }), h("span", { text: st })])]));
    });
    return h("div", { class: "tka-cab" }, [nav, s.sc.length > 1 ? txt("tk-todo", "Ver todo", function () { verTodo(s); }, { disabled: probar ? "disabled" : null }) : null,
      h("button", { type: "button", class: "btn tka-pr", id: "tk-probar", onclick: function () { var ue = est(s); ue.probar = !ue.probar; ue.fi = ue.esel = null; ver("tk-probar"); if (ue.probar && M) { M.focus(); } } }, [probar ? null : play(), probar ? "Volver a editar" : "Probar"])]);
  }

  function guion(s, u, n, probar) {
    var sec = h("section", { class: "tka-gui", "aria-labelledby": "tk-h" }), pri = n === s.sc[0]; if (probar) { sec.setAttribute("inert", ""); }
    var nm = h("input", { type: "text", class: "tka-in tka-nom", id: "tk-nom", maxlength: String(MAX.n), translate: "no", placeholder: pri ? ct("Conversación") : "" }); nm.value = n.n || "";
    nm.addEventListener("input", function () { n.n = nm.value; ctx.c.touch(); var b = document.querySelector("#tk-p-" + n.id + " b"); if (b) { b.textContent = nomEsc(s, n); } });
    sec.appendChild(h("div", { class: "tka-nf" }, [h("label", { for: "tk-nom", text: "Nombre de la escena" }), h("div", { class: "tka-nr" }, [nm, pri ? null : bic("tk-esx", D.del, "Borrar la escena", function () { borraEsc(s, n); })])]));
    sec.appendChild(h("div", { class: "tka-acb", role: "group", "aria-labelledby": "tk-til" }, [h("span", { class: "tka-lb", id: "tk-til", text: "En esta escena hay:" }), pil("tk-ti-f", "Foto con bocadillos", !n.vi, function () { ponTipo(s, u, n, false); }), pil("tk-ti-v", "Vídeo", !!n.vi, function () { ponTipo(s, u, n, true); })]));
    var cv = h("input", { type: "checkbox", id: "tk-cv" }); cv.checked = s.cv === true; cv.addEventListener("change", function () { paso(function () { s.cv = cv.checked; }, "tk-cv"); });
    if (n.vi) { sec.removeAttribute("aria-labelledby"); sec.setAttribute("aria-label", tt("Guion")); } else { sec.appendChild(h("div", { class: "tka-gh" }, [h("h2", { id: "tk-h", text: "Guion" }), h("label", { class: "tka-cv" }, [cv, "Con voz"])])); }
    if (!pri) {
      var ds = T.desde(s, n.id), p = h("p", { class: "tka-si", id: "tk-desde" });
      if (ds.length) { p.appendChild(h("span", { text: "Se llega desde" })); p.appendChild(document.createTextNode(CS.uiLang() === "fr" ? "\u00a0: " : ": ")); ds.forEach(function (d, i) { if (i) { p.appendChild(document.createTextNode(" · ")); } p.appendChild(h("b", { translate: "no", text: nomEsc(s, d.n) + (d.o.sig ? "" : " › " + qq(d.o.t || "ABCD".charAt(d.i))) })); }); }
      else { p.appendChild(h("span", { class: "tka-sinf", text: "Sin enlazar: ninguna opción lleva a esta escena y no se exporta." })); }
      sec.appendChild(p);
    }
    if (!n.vi) {
    var lista = h("div", { class: "tka-li" }); if (u.sel == null && n.it[0] && !u.fi && !u.esel) { u.sel = n.it[0].id; }
    n.it.forEach(function (x, i) { lista.appendChild(frase(s, u, n, x, i)); lista.appendChild(masAqui(s, n, i)); });
    sec.appendChild(lista); sec.appendChild(h("button", { type: "button", class: "tka-dash", id: "tk-addf", text: "+ Añadir frase", onclick: function () { nuevaFrase(s, n, n.it.length - 1); } }));
    }
    var g = h("div", { class: "tka-acb", role: "group", "aria-labelledby": "tk-acl" }, [h("span", { class: "tka-lb", id: "tk-acl", text: "Esta escena acaba con:" }),
      pil("tk-ac-q", "Pregunta", !!n.q, function () { if (n.q) { return; } paso(function () { delete n.sig; n.q = { id: CS.uid("k"), t: "", r: [opcion(""), opcion("")] }; }, "tk-q"); ctx.c.announce("Pregunta añadida."); }),
      pil("tk-ac-s", "Otra escena", !n.q && n.sig != null, function () { if (!n.q && n.sig != null) { return; } var va = function () { paso(function () { n.q = null; n.sig = ""; }, "tk-sig"); ctx.c.announce("Al acabar, sigue en otra escena. Elige cuál."); }; if (n.q) { quita("¿Quitar la pregunta?", conQ(n), va); } else { va(); } }),
      pil("tk-ac-f", "Final", !n.q && n.sig == null, function () { if (n.q) { quitaQ(s, n, "tk-y"); } else if (n.sig != null) { paso(function () { delete n.sig; }, "tk-y"); } })]);
    sec.appendChild(g); sec.appendChild(n.q ? caja(s, u, n) : n.sig != null ? sigue(s, u, n) : final(s, n)); return sec;
  }
  function conQ(n) { return hasTxt(n.q.t) || n.q.r.some(function (o) { return hasTxt(o.t) || o.to; }); }
  var FO = ["it", "img", "cut", "liso", "el", "bo", "pos", "lado"];
  function ponTipo(s, u, n, v) {
    if (!!n.vi === v) { return; } u.sel = u.esel = u.fi = null;
    paso(function () {
      if (v) { n._fo = {}; FO.forEach(function (k) { if (n[k] !== undefined) { n._fo[k] = n[k]; delete n[k]; } }); n.it = []; n.pos = {}; n.vi = n._vi || {}; delete n._vi; }
      else { n._vi = n.vi; delete n.vi; if (n._fo) { FO.forEach(function (k) { if (n._fo[k] !== undefined) { n[k] = n._fo[k]; } }); delete n._fo; } else { n.it = [linea(personas(s)[0], "")]; } }
    }, v ? "tk-ti-v" : "tk-ti-f"); ctx.c.announce(v ? "Escena de vídeo." : "Escena de foto con bocadillos.");
  }
  function creaDesde(s, u, n, nombre, pon) {
    if (s.sc.length >= T.MAXS) { avisa("Como mucho, " + T.MAXS + " escenas."); return false; }
    var x = T.nuevaEscena(s, n, nombre); u.n = x.id; u.sel = x.it[0] ? x.it[0].id : null; u.fi = u.esel = null; paso(function () { s.sc.push(x); pon(x.id); }, x.vi ? "tk-vsube" : "tk-t-" + x.it[0].id); ctx.c.announce("Escena nueva: " + nomEsc(s, x) + (x.vi ? ". Sube su vídeo." : ". Escribe qué contestan.")); return true;
  }
  function destinos(s, n, se, val) { se.appendChild(h("option", { value: "", text: tt("Elige escena…") })); s.sc.forEach(function (x) { if (x.id === val || T.puede(s, n.id, x.id)) { se.appendChild(h("option", { value: x.id, text: nomEsc(s, x) })); } }); se.appendChild(h("option", { value: "+", text: tt("+ Nueva escena") })); se.value = val || ""; }
  function sigue(s, u, n) {
    var se = h("select", { class: "tka-in tka-od", id: "tk-sig", "aria-describedby": n.sig ? null : "tk-sigw", translate: "no" }); destinos(s, n, se, n.sig);
    se.addEventListener("change", function () { var v = se.value; if (v === "+") { if (!creaDesde(s, u, n, tt("Escena") + " " + (s.sc.length + 1), function (id) { n.sig = id; })) { se.value = n.sig || ""; } return; } paso(function () { n.sig = v; }, "tk-sig"); });
    return h("div", { class: "tka-caja tka-sigc" }, [h("div", { class: "tka-ol" }, [h("label", { class: "tka-lk", for: "tk-sig", text: "Sigue en" }), se, h("button", { type: "button", class: "tka-pil tka-ir", id: "tk-sigi", text: "Ir a la escena", disabled: n.sig ? null : "disabled", onclick: function () { ira(s, n.sig, "tk-p-" + n.sig); } })]), n.sig ? null : h("p", { class: "tka-av", id: "tk-sigw", text: "Falta elegir la escena" })]);
  }
  function nuevaFrase(s, n, i, txt0) { var a = n.it[i], l = linea(a ? otra(s, a.w) : personas(s)[0], txt0 || ""); var u = est(s); u.sel = l.id; u.fi = u.esel = null; paso(function () { if (n.it.length < MAX.it) { n.it.splice(i + 1, 0, l); } }, "tk-t-" + l.id); return l; }
  function masAqui(s, n, i) { return h("div", { class: "tka-mb" }, [h("button", { type: "button", class: "tka-mas", id: "tk-mas-" + i, "aria-label": "Añadir aquí una frase", title: tt("Añadir aquí una frase"), onclick: function () { nuevaFrase(s, n, i); } }, [ic(D.mas)])]); }
  function frase(s, u, n, l, i) {
    var id = l.id, on = u.sel === id, pr = T.persona(s, l.w);
    if (!on) { return h("button", { type: "button", class: "tka-fr", id: "tk-f-" + id, onclick: function () { u.sel = id; u.fi = u.esel = null; ver("tk-t-" + id); } }, [h("span", { class: "tka-fw" }, [cara(pr, "s"), h("b", { text: l.w || "—", translate: "no" })]), h("span", null, [h("span", { text: l.t || "…", translate: "no" }), l.au ? h("span", { class: "tka-au", text: " · con audio" }) : null])]); }
    var otroIdioma = !!(CS.EdIdiomas && CS.EdIdiomas.lang && CS.EdIdiomas.lang()), ps = T.people(s), w;
    if (otroIdioma) {
      w = h("input", { type: "text", class: "tka-in tka-w", id: "tk-w-" + id, maxlength: String(MAX.w), "aria-label": tt("Quién habla"), translate: "no" }); w.value = l.w;
      w.addEventListener("input", function () { l.w = w.value; ctx.c.touch(); dibuja(); });
    } else {
    w = h("select", { class: "tka-in tka-w", id: "tk-w-" + id, "aria-label": tt("Quién habla"), translate: "no" });
    if (!ps.some(function (x) { return x.k === key(l.w); })) { w.appendChild(h("option", { value: "", text: l.w || "—" })); }
    ps.forEach(function (x) { w.appendChild(h("option", { value: x.k, text: x.n })); }); w.appendChild(h("option", { value: "+", text: tt("+ Añadir persona…") })); w.value = key(l.w);
    w.addEventListener("change", function () { var v = w.value; if (v === "+") { w.value = key(l.w); anadePersona(s, n, w, function (p2) { l.w = p2.n; }); return; } var x = ps.filter(function (y) { return y.k === v; })[0]; if (x) { paso(function () { l.w = x.n; delete l.p; }, "tk-w-" + id); } }); }
    var am = h("p", { class: "tka-av", role: "status" }); function av() { am.textContent = l.au && l.am ? "Has cambiado el texto: comprueba que el audio dice lo mismo." : ""; am.hidden = !am.textContent; } av();
    var t = area("tk-t-" + id, l.t, MAX.t, function (v) { l.t = v.replace(/\s*\n\s*/g, " "); if (l.au && !l.am) { l.am = true; av(); } ctx.c.touch(); dibuja(); }, { rows: "2", "aria-label": "Qué dice", "aria-describedby": "tk-t-h" });
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (!e.repeat && !e.shiftKey) { nuevaFrase(s, n, n.it.indexOf(l)); } } });
    t.addEventListener("paste", function (e) { var x = e.clipboardData.getData("text"); if (!/\n/.test(x.trim()) && T.parse(x, s)[0] == null) { return; } e.preventDefault(); var ls = lineas(s, x, l.w); if (!ls.length) { return; } var k = n.it.indexOf(l); u.sel = ls[ls.length - 1].id; paso(function () { ls.forEach(function (y) { asegura(s, y.w); }); if (!hasTxt(l.t)) { l.w = ls[0].w; l.t = ls[0].t; ls.shift(); } n.it.splice.apply(n.it, [k + 1, 0].concat(ls.slice(0, Math.max(0, MAX.it - n.it.length)))); }, "tk-t-" + u.sel); ctx.c.announce(ls.length + 1 > 1 ? "Frases añadidas." : "Frase añadida."); });
    function mueve(d) { paso(function () { var j = i + d, x = n.it[i]; n.it[i] = n.it[j]; n.it[j] = x; }, "tk-" + (d < 0 ? "up" : "dn") + "-" + id); var b = document.getElementById("tk-" + (d < 0 ? "up" : "dn") + "-" + id); if (b && b.disabled) { var o2 = document.getElementById("tk-" + (d < 0 ? "dn" : "up") + "-" + id); if (o2) { o2.focus(); } } }
    return h("div", { class: "tka-ed", role: "group", "aria-label": tc("conversa", "Frase") }, [h("div", { class: "tka-ac" }, [w, emocion(s, n, l), h("span", { class: "tka-sp" }), h("span", { class: "tka-ics" }, [
      bic("tk-oye-" + id, LT().ICON.on, "Escuchar", function () { oye(l); }), bic("tk-up-" + id, D.up, "Subir", function () { mueve(-1); }, i === 0), bic("tk-dn-" + id, D.down, "Bajar", function () { mueve(1); }, i >= n.it.length - 1),
      bic("tk-del-" + id, D.del, "Borrar", function () { var v = n.it[i + 1] || n.it[i - 1]; paso(function () { n.it.splice(i, 1); }, null); u.sel = v ? v.id : null; ver(v ? "tk-t-" + v.id : "tk-addf"); })])]), t,
      h("p", { class: "visually-hidden", id: "tk-t-h", text: "Intro añade otra frase. Puedes pegar el diálogo entero, una línea por frase («Nombre: texto»)." }),
      h("div", { class: "tka-au0" }, [l.au ? txt("tk-au-" + id, "Quitar audio", function () { paso(function () { delete l.au; delete l.an; delete l.am; }, "tk-au-" + id); }, { title: l.an || null }) : h("button", { type: "button", class: "tka-tx tka-sa", id: "tk-au-" + id, onclick: function () { subeAudio(s, l); } }, [ic(D.sube), "Subir audio"])]), am]);
  }
  function emocion(s, n, l) {
    var e = T.figura(n, l.w), pr = e && T.persona(s, e.w); if (!pr || !Object.keys(pr.im).length) { return null; } var gs = emosDe(pr), pm = T.posturas(s, n, l), cur = pm[e.id] || e.g || pr.g; if (gs.length < 2) { return null; }
    var bp = pr.k && CS.Banco.persona ? CS.Banco.persona(pr.k) : null;
    var SE = CS.Banco.SERIES || [["pie", "De pie", T.EMO]], grupos = SE.map(function (x) { return [CS.Banco.serieNombre ? CS.Banco.serieNombre(x[0], bp) : x[1], gs.filter(function (g) { return x[2].indexOf(g) >= 0; })]; }).filter(function (x) { return x[1].length; }), otras = gs.filter(function (g) { return !SE.some(function (x) { return x[2].indexOf(g) >= 0; }); });
    var op = function (g) { return h("option", { value: g, text: T.emo(g, bp) }); }, kids = grupos.length > 1 ? grupos.map(function (x) { return h("optgroup", { label: tt(x[0]) }, x[1].map(op)); }) : gs.filter(function (g) { return otras.indexOf(g) < 0; }).map(op);
    var se = h("select", { class: "tka-po", id: "tk-po-" + l.id, "aria-label": (pr.av ? "Expresión de " : "Postura de ") + pr.n }, kids.concat(otras.map(op))); se.value = cur;
    se.addEventListener("change", async function () { var g = se.value, bid = pr.k && CS.Banco.persona && CS.Banco.persona(pr.k) ? CS.Banco.persona(pr.k).emos[g] : null, m = pr.im[g] || !bid ? null : await fotoBanco([bid]); if (!pr.im[g] && (!m || !m[bid])) { se.value = cur; return; } paso(function () { if (m) { pr.im[g] = refDe(m[bid], bid); } if (!l.ca) { l.ca = {}; } l.ca[e.id] = g; }, "tk-po-" + l.id); });
    var r = imgSrc(pr.im[cur] || pr.im[pr.g]); return h("label", { class: "tka-pol" }, [h("span", { class: "tka-pom" }, [r ? h("img", { src: r.src, alt: "" }) : null]), h("span", { class: "visually-hidden", text: pr.av ? "Expresión" : "Postura" }), se]);
  }
  function emosDe(pr) { var b = pr.k && pr.k !== "subida" && CS.Banco.persona ? CS.Banco.persona(pr.k) : null, o = Object.keys(pr.im); if (b) { Object.keys(b.emos).forEach(function (g) { if (o.indexOf(g) < 0) { o.push(g); } }); } return T.EMO.filter(function (g) { return o.indexOf(g) >= 0; }).concat(o.filter(function (g) { return T.EMO.indexOf(g) < 0; })); }
  function quita(tit, hay, fn) { if (!hay) { fn(); return; } CS.App.confirm(tit, "También se quita lo que hay escrito dentro. Puedes recuperarlo con Deshacer (Ctrl+Z).", "Quitar", fn); }
  function quitaQ(s, n, fid) { quita("¿Quitar la pregunta?", conQ(n), function () { paso(function () { n.q = null; }, fid); ctx.c.announce("Pregunta quitada: la escena acaba con un final."); }); }
  function borraEsc(s, n) {
    var nf = n.it.filter(function (x) { return hasTxt(x.t); }).length;
    CS.App.confirm("¿Borrar la escena «" + nomEsc(s, n) + "»?", [nf ? plural(nf, "Se borra su frase.", "Se borran sus N frases.") : "", "Las opciones que llevaban a ella quedan sin escena.", "Puedes recuperarla con Deshacer (Ctrl+Z)."], "Borrar", function () {
      var d = T.desde(s, n.id)[0], a = d ? d.n : s.sc[0]; paso(function () { T.borraEscena(s, n.id); }, null); ira(s, a.id, "tk-p-" + a.id); ctx.c.announce("Escena borrada.");
    });
  }
  function caja(s, u, n) {
    var q = n.q, box = h("div", { class: "tka-caja", role: "group", "aria-labelledby": "tk-qh" });
    box.appendChild(h("div", { class: "tka-ch" }, [h("h3", { id: "tk-qh", text: "Pregunta" }), bic("tk-qx", D.del, "Quitar la pregunta", function () { quitaQ(s, n, "tk-ac-f"); })]));
    var t = h("input", { type: "text", class: "tka-in tka-qt", id: "tk-q", "aria-label": tt("Pregunta"), maxlength: String(MAX.q), placeholder: tt("Por ejemplo: ¿Qué le dices?"), translate: "no" }); t.value = q.t;
    t.addEventListener("input", function () { q.t = t.value; ctx.c.touch(); }); t.addEventListener("focus", function () { if (u.sel) { u.sel = null; dibuja(); } }); box.appendChild(t);
    q.r.forEach(function (o, k) {
      var L = "ABCD".charAt(k), ti = h("input", { type: "text", class: "tka-in", id: "tk-ot-" + o.id, "aria-label": tt("Opción") + " " + L, maxlength: String(MAX.r), placeholder: tt("Qué puede decir el alumno"), translate: "no" }); ti.value = o.t;
      ti.addEventListener("input", function () { o.t = ti.value; ctx.c.touch(); }); ti.addEventListener("focus", function () { if (u.sel) { u.sel = null; dibuja(); } });
      var se = h("select", { class: "tka-in tka-od", id: "tk-od-" + o.id, "aria-label": tt("Opción") + " " + L + (CS.uiLang() === "fr" ? "\u00a0: " : ": ") + tt("lleva a"), "aria-describedby": o.to ? null : "tk-ow-" + o.id, translate: "no" });
      destinos(s, n, se, o.to);
      se.addEventListener("change", function () {
        var v = se.value; if (v === "+") { if (!creaDesde(s, u, n, o.t || tt("Opción") + " " + L, function (id) { o.to = id; })) { se.value = o.to || ""; } return; }
        paso(function () { o.to = v; }, "tk-od-" + o.id);
      });
      var fila = h("div", { class: "tka-ol" }, [h("span", { class: "tka-lk", "aria-hidden": "true", text: tt("Lleva a") }), se, h("button", { type: "button", class: "tka-pil tka-ir", id: "tk-oi-" + o.id, text: "Ir a la escena", disabled: o.to ? null : "disabled", onclick: function () { ira(s, o.to, "tk-p-" + o.to); } }),
        q.r.length > 2 ? bic("tk-ox-" + o.id, D.del, "Quitar la opción " + L, function () { quita("¿Quitar la opción " + L + "?", hasTxt(o.t), function () { paso(function () { q.r.splice(q.r.indexOf(o), 1); }, "tk-q"); }); }) : null]);
      box.appendChild(h("div", { class: "tka-opc", role: "group", "aria-label": tt("Opción") + " " + L }, [h("div", { class: "tka-oh" }, [h("b", { class: "tka-le", "aria-hidden": "true", text: L }), ti]), fila, o.to ? null : h("p", { class: "tka-av", id: "tk-ow-" + o.id, text: "Falta elegir la escena" })]));
    });
    if (q.r.length < T.MAXR) { box.appendChild(txt("tk-oq", "+ Otra opción", function () { var o = opcion(""); paso(function () { q.r.push(o); }, "tk-ot-" + o.id); })); }
    return box;
  }
  function final(s, n) {
    function tira() { var b = document.querySelector("#tk-p-" + n.id + " .tka-pt > span"); if (b) { b.textContent = estado(s, n); } }
    var va = h("select", { class: "tka-in", id: "tk-v" }, ["", "b", "m", "x"].map(function (k) { return h("option", { value: k, text: VAL[k][1] }); })); va.value = n.v || "";
    va.addEventListener("change", function () { var k = va.value; CS.History.step(function () { if (k) { n.v = k; } else { delete n.v; } }); ctx.c.touch(); tira(); ctx.c.announce(VAL[k][2]); });
    return h("div", { class: "tka-caja tka-fin", role: "group", "aria-labelledby": "tk-yh" }, [h("h3", { id: "tk-yh", text: "Final" }), h("label", { for: "tk-y", class: "tka-yl", text: "Qué ha pasado y por qué" }), h("p", { class: "tka-h", id: "tk-y-h", text: "Lo lee el alumno al terminar. No se califica." }),
      area("tk-y", n.y, MAX.y, function (v) { n.y = v; ctx.c.touch(); tira(); }, { rows: "3", placeholder: tt("Di qué ha pasado, por qué, y qué probar la próxima vez."), "aria-describedby": "tk-y-h" }),
      h("label", { class: "tka-va", for: "tk-v", text: "¿Cómo acaba?" }), va]);
  }
  function subeAudio(s, l) {
    if (!fAudio) { fAudio = h("input", { type: "file", id: "tk-audio", accept: ".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav", hidden: true }); document.body.appendChild(fAudio); }
    fAudio.onchange = async function () {
      var f = fAudio.files[0]; fAudio.value = ""; if (!f) { return; } var p = P(), A = CS.App; A.message("Añadiendo el audio", "Comprobando el archivo…", [], true);
      var r = await CS.Medios.addAudio(f, null, false, true), d = document.getElementById("dlg-msg"); if (d && d.open) { d.close(); } if (P() !== p) { return; }
      if (r.err) { A.message("No se ha podido añadir el audio", [h("p", null, [h("b", { text: CS.au(f.name) }), ": " + CS.Medios.audioError(r.err, true)])], [{ label: "Entendido" }]); return; }
      paso(function () { l.au = r.id; l.an = String(f.name).slice(0, 120); delete l.am; s.cv = true; }, "tk-au-" + l.id); ctx.c.announce("Audio añadido a la frase.");
    }; fAudio.click();
  }

  function entrada(id, acc, fn) { var f = document.getElementById(id); if (!f) { f = h("input", { type: "file", id: id, accept: acc, hidden: true }); document.body.appendChild(f); } f.onchange = function () { var x = f.files[0]; f.value = ""; if (x) { fn(x); } }; f.click(); }
  T.meteVideo = async function (f) {
    var id0 = await CS.addVideo(f); if (!id0) { return { err: CS.lastAssetError || "format" }; }
    var m = CS.media.get(id0), ya = await CS.Medios.igual(m.blob, m.type, id0); m.h = ya.h; if (ya.id) { CS.media.delete(id0); }
    var id = ya.id || id0, pr = await CS.probeVideo(m.blob, true); if (!pr) { if (!ya.id) { CS.media.delete(id0); } return { err: "play" }; }
    return { id: id, nuevo: !ya.id, dur: Math.round(pr.duration * 10) / 10, poster: pr.poster ? await CS.addAsset(pr.poster, null, { trusted: true }) : null };
  };
  function subeVideo(s, u, n) {
    entrada("tk-video", ".mp4,.webm,video/mp4,video/webm", async function (f) {
      var p = P(), A = CS.App, L = CS.LIMITS, err = function (t) { A.message("No se ha podido añadir el vídeo", t, [{ label: "Entendido" }]); };
      A.message("Añadiendo el vídeo", "Comprobando el archivo…", [], true); var r = await T.meteVideo(f), d = document.getElementById("dlg-msg"); if (d && d.open) { d.close(); } if (P() !== p || T.find(s, n.id) !== n) { return; }
      if (r.err) { err(r.err === "size" ? "El vídeo pesa " + CS.mb(f.size) + ". El máximo es " + L.VIDEO_MB + " MB." : r.err === "codec" ? "Ese vídeo usa un códec que no todos los navegadores reproducen. Conviértelo a MP4 con H.264 y AAC (o WebM con VP9 y Opus)." : r.err === "play" || r.err === "damaged" ? "Este navegador no puede reproducir ese vídeo: parece dañado o incompleto." : "No es un vídeo MP4 ni WebM."); return; }
      if (r.nuevo) { var otros = CS.mediaBytes(p); if (otros + f.size > L.COURSE_VIDEO_MB * 1048576) { CS.media.delete(r.id); err("Con este vídeo el curso pasaría de " + L.COURSE_VIDEO_MB + " MB de vídeo (ya lleva " + CS.mb(otros) + "). Usa un vídeo más ligero."); return; } }
      var antes = n.vi && n.vi.media, tenia = antes && antes !== r.id && (n.vi.captions || hasTxt(n.vi.transcript));
      paso(function () { var o = antes === r.id || !antes ? n.vi : {}; n.vi = Object.assign({}, o, { media: r.id, name: String(f.name).slice(0, 200), dur: r.dur }); if (r.poster) { n.vi.poster = r.poster; } }, "tk-vcam");
      if (tenia) { avisa("Vídeo cambiado. Los subtítulos y el texto eran del anterior y se han quitado."); } else { ctx.c.announce("Vídeo añadido a la escena."); } CS.track("video_anadido", { tipo: "escena", mb: Math.round(f.size / 1048576) });
    });
  }
  function subeSub(s, u, n) {
    entrada("tk-vtt", ".vtt,text/vtt", async function (f) {
      var id = await CS.addCaptions(f); if (T.find(s, n.id) !== n || !n.vi) { return; } if (!id) { CS.App.message("Subtítulos no válidos", "Elige un archivo WebVTT (.vtt) que empiece por «WEBVTT».", [{ label: "Entendido" }]); return; }
      var t = CS.A11y.vttText(await CS.media.get(id).blob.text()); if (!t) { CS.media.delete(id); CS.App.message("Subtítulos no válidos", "Los subtítulos no tienen texto.", [{ label: "Entendido" }]); return; }
      var pon = !hasTxt(n.vi.transcript) && !!t; paso(function () { n.vi.captions = id; n.vi.capn = String(f.name).slice(0, 200); if (pon) { n.vi.transcript = t; } }, "tk-vsubx"); ctx.c.announce(pon ? "Subtítulos añadidos. Su texto se ha copiado en «Texto»." : "Subtítulos añadidos.");
    });
  }
  function dura(t) { t = Math.round(t || 0); return Math.floor(t / 60) + ":" + (t % 60 < 10 ? "0" : "") + t % 60; }
  function escenaVideo(der, s, u, n) {
    var v = n.vi, m = v.media && CS.media.get(v.media); dibuja = function () {};
    if (!m) { der.appendChild(h("div", { class: "tka-vz" }, [h("p", { class: "tka-vzt", text: "Falta el vídeo" }), h("button", { type: "button", class: "tka-vzb", id: "tk-vsube", onclick: function () { subeVideo(s, u, n); } }, [ic(D.sube), "Subir un vídeo"]), h("p", { class: "tka-h", text: "MP4 o WebM, hasta " + CS.LIMITS.VIDEO_MB + " MB" })])); return; }
    var ve = h("video", { class: "tka-vv", id: "tk-vv", controls: "", preload: "metadata", playsinline: "", "aria-label": tt("Vídeo de la escena") }); ve.style.aspectRatio = String(T.ar(P())); if (v.poster && CS.assets.has(v.poster)) { ve.poster = CS.ImagePicker.url(v.poster); } ve.src = url(v.media);
    if (v.captions && CS.media.has(v.captions)) { ve.appendChild(h("track", { kind: "subtitles", src: url(v.captions), srclang: CS.cl(P().lang), label: tt("Subtítulos"), default: "" })); } der.appendChild(ve);
    function fila(nm, kids) { return h("div", { class: "tka-er tka-vf0" }, [h("b", { class: "tka-el0", text: nm }), h("div", { class: "tka-eb" }, kids)]); }
    function bt(id, t, lab, fn, o) { return h("button", Object.assign({ type: "button", class: "tka-pil", id: id, text: t, "aria-label": lab, onclick: fn }, o || {})); }
    var hay = hasTxt(v.transcript), box = h("section", { class: "tka-esc", "aria-labelledby": "tk-esc-h" }, [h("h2", { id: "tk-esc-h", text: "Escena" }),
      fila("Vídeo", [h("span", { class: "tka-vd" }, [h("b", { translate: "no", text: v.name || "—" }), h("span", { translate: "no", text: dura(v.dur) + " · " + CS.mb(m.blob.size) })]), bt("tk-vcam", "Cambiar", "Cambiar el vídeo", function () { subeVideo(s, u, n); })]),
      fila("Subtítulos", v.captions && CS.media.has(v.captions) ? [h("span", { class: "tka-vd", translate: "no", text: v.capn || ({ en: "subtitles", fr: "sous-titres", pt: "legendas" }[CS.uiLang()] || "subtitulos") + ".vtt" }), bt("tk-vsubx", "Quitar", "Quitar los subtítulos", function () { paso(function () { delete v.captions; delete v.capn; }, "tk-vsub"); ctx.c.announce("Subtítulos quitados."); })]
        : [h("span", { class: "tka-vd tka-av", text: "Sin subtítulos" }), bt("tk-vsub", { es: "Subir", en: "Upload", fr: "Importer", pt: "Enviar" }[CS.uiLang()] || "Subir", tt("Subir los subtítulos"), function () { subeSub(s, u, n); }, { translate: "no" })]),
      fila("Texto", [h("span", { class: "tka-vd", id: "tk-vtxe", text: hay ? "Escrito" : "Sin escribir" }), bt("tk-vtxb", u.tx ? "Cerrar" : hay ? "Editar" : tc("video", "Escribir"), u.tx ? "Cerrar el texto del vídeo" : hay ? "Editar el texto del vídeo" : "Escribir el texto del vídeo", function () { u.tx = !u.tx; ver(u.tx ? "tk-vtx" : "tk-vtxb"); }, { "aria-expanded": u.tx ? "true" : "false" })])]);
    if (u.tx) {
      box.appendChild(h("div", { class: "tka-vt" }, [h("label", { for: "tk-vtx", text: "Lo que se dice en el vídeo" }), area("tk-vtx", v.transcript, 20000, function (x) { if (hasTxt(x)) { v.transcript = x; } else { delete v.transcript; } var e = document.getElementById("tk-vtxe"); if (e) { e.textContent = hasTxt(x) ? "Escrito" : "Sin escribir"; } ctx.c.touch(); }, { rows: "4", "aria-describedby": "tk-vtx-h" }), h("p", { class: "tka-h", id: "tk-vtx-h", text: "Lo lee quien no puede ver u oír el vídeo." }),
        v.captions && CS.media.has(v.captions) ? txt("tk-vtxc", "Copiar de los subtítulos", async function () { var t = CS.A11y.vttText(await CS.media.get(v.captions).blob.text()); if (!t) { avisa("Los subtítulos no tienen texto."); return; } paso(function () { v.transcript = t; }, "tk-vtx"); ctx.c.announce("Texto copiado de los subtítulos."); }) : null]));
    }
    der.appendChild(box);
  }

  function escena(der, s, u, n) {
    var L = LT(), stage = h("div", { class: "tks tka-es", id: "tk-es" }), piso = h("div", { class: "tkf" }), fo = h("div", { class: "tkp0" }), capa = h("div", { class: "tkbs" }), ov = h("div", { class: "tko" }), mov = h("div", { class: "tka-mv", role: "status" }), B = null, pt = null, antes = null, ult = "";
    stage.style.setProperty("--tkr", String(T.ar(P()))); [piso, fo, capa, ov].forEach(function (x) { stage.appendChild(x); });
    function vis() { return { n: n, l: n.it.filter(function (x) { return x.id === u.sel; })[0] || null }; }
    function pos() { var v = vis(); return v.l ? T.posOf(s, n, v.l) : null; }
    function pone(p) { var v = vis(); p = p.map(function (x) { return Math.round(CS.clamp(x, 0, 1) * 1000) / 1000; }); if (v.l.p) { v.l.p = p; } else { if (!n.pos) { n.pos = {}; } n.pos[key(v.l.w)] = p; } B.pos = p; B.place(); punta(p); }
    function letra14(B) { var st = B.el.style; try { Object.defineProperty(st, "fontSize", { configurable: true, get: function () { return st.getPropertyValue("font-size"); }, set: function (v) { st.setProperty("font-size", Math.max(14, parseFloat(v) || 14) + "px"); } }); } catch (e) { return; } B.place(); }
    function punta(p) { if (!pt) { return; } pt.style.left = CS.clamp(p[2], 0.02, 0.98) * 100 + "%"; pt.style.top = CS.clamp(p[3], 0.035, 0.965) * 100 + "%"; }
    function cabe(p) { var W = stage.clientWidth, H = stage.clientHeight; return [CS.clamp(p[0], 0.01, 1 - B.r[2] / W - 0.01), CS.clamp(p[1], 0.01, 1 - B.r[3] / H - 0.01), CS.clamp(p[2], 0.01, 0.99), CS.clamp(p[3], 0.01, 0.99)]; }
    function dice() {
      var v = vis(); mov.textContent = ""; if (!v.l) { return; } mov.appendChild(v.l.p ? h("span", { text: "Solo se mueve esta frase." }) : h("span", { translate: "no", text: tt("Se mueven todas las de " + (v.l.w || "—") + ".") }));
      if (!v.l.p) { mov.appendChild(txt("tk-solo", "Mover solo esta", function () { var k = key(v.l.w); CS.History.step(function () { v.l.p = T.posOf(s, n, v.l); if (antes) { n.pos[k] = antes; } else { delete n.pos[k]; } }); ctx.c.touch(); dice(); B.el.focus(); })); }
    }
    function empieza() { var v = vis(), m = n.id + key(v.l.w) + !!v.l.p; if (ult !== m) { ult = m; antes = v.l.p ? null : (n.pos && n.pos[key(v.l.w)]) || null; } }
    function arrastra(el, a, b) {
      var g = null; el.addEventListener("pointerdown", function (e) { if (e.button) { return; } g = { x: e.clientX, y: e.clientY, p: cabe(pos()), m: false }; el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", function (e) { if (!g) { return; } var dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.m) { if (Math.abs(dx) + Math.abs(dy) < 4) { return; } g.m = true; empieza(); CS.History.commit(); CS.History.hold("tk"); } var p = g.p.slice(); p[a] += dx / stage.clientWidth; p[b] += dy / stage.clientHeight; pone(cabe(p)); });
      ["pointerup", "pointercancel"].forEach(function (t) { el.addEventListener(t, function () { if (g && g.m) { ctx.c.touch(); CS.History.release("tk"); dice(); } g = null; }); });
      el.addEventListener("keydown", function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) { return; } e.preventDefault(); e.stopPropagation(); empieza(); var k = e.shiftKey ? 24 : 8, p = cabe(pos()); p[a] += d[0] * k / stage.clientWidth; p[b] += d[1] * k / stage.clientHeight; pone(cabe(p)); ctx.c.touch(); dice(); });
    }
    function bocadillo() {
      var v = vis(); capa.textContent = ""; B = pt = null; ov.textContent = ""; ov.className = "tko";
      if (v.l) {
        var pr = T.persona(s, v.l.w), t0 = (pr && pr.sin ? pr.n + dp() : "") + (v.l.t || "…");
        var sinP = !key(v.l.w) || !!(pr && pr.sin);
        B = L.bubble(capa, t0, pos(), { tag: "button", np: sinP }); B.np = sinP; B.l = v.l; B.el.id = "tk-boc"; B.el.setAttribute("translate", "no"); B.el.setAttribute("aria-label", (v.l.w ? v.l.w + dp() : "") + v.l.t); B.el.setAttribute("aria-describedby", "tk-boc-h"); letra14(B);
        if (!sinP) { pt = h("button", { type: "button", class: "tka-pt0", id: "tk-punta", "aria-label": "Punta del bocadillo", "aria-describedby": "tk-boc-h" }); capa.appendChild(pt); punta(pos()); arrastra(pt, 2, 3); } arrastra(B.el, 0, 1);
        B.el.addEventListener("click", function () { if (!n.el || !n.el.length) { return; } u.esel = "b"; pintaEls(); });
      } else if (n.q && !u.sel) { var ul = n.it.filter(function (x) { return hasTxt(x.t); }).pop(); ov.className = "tko q"; ov.setAttribute("aria-hidden", "true"); ov.appendChild(L.ask({ q: n.q.t || "…", r: n.q.r.map(function (a, i) { return { t: a.t || "ABCD".charAt(i) }; }) }, null, null, ul ? [hasTxt(ul.w) ? ul.w + dp() : "", ul.t] : null)); }
    }
    function fotoV() { var r = imgSrc(n.img), x = { img: r, cut: n.cut }; fo.textContent = ""; L.photo(fo, x); L.floor(stage, piso, x); if (!r && !n.liso && !(n.el && n.el.length)) { fo.appendChild(h("p", { class: "tka-sf", text: "Falta el fondo" })); } }
    var capas = h("div", { class: "tkel" }), barra = null; stage.insertBefore(capas, capa);
    function pintaEls() {
      var es = n.el || [], bo = n.bo == null ? es.length : n.bo, pm = T.posturas(s, n, vis().l); capas.textContent = ""; if (barra && barra.parentNode) { barra.parentNode.removeChild(barra); } barra = null;
      es.forEach(function (e, k) {
        var pr = e.t === "p" ? T.persona(s, e.w) : null, g = pr ? (pm[e.id] || e.g) : "", r = imgSrc(pr ? pr.im[g] || pr.im[e.g] || pr.im[pr.g] : e.img), nm = pr ? pr.n + ", " + T.emo(g, pr && pr.k && CS.Banco.persona ? CS.Banco.persona(pr.k) : null) : nombreObj(e);
        var b = h("button", { type: "button", class: "tka-el" + (u.esel === e.id ? " on" : ""), id: "tk-el-" + e.id, "aria-label": nm, "aria-describedby": "tk-el-h", "aria-pressed": u.esel === e.id ? "true" : "false" }, [r ? h("img", { src: r.src, alt: "", draggable: "false" }) : null]);
        L.place(b, e); b.style.zIndex = String(2 + k + (k >= bo ? 1 : 0)); capas.appendChild(b);
        b.addEventListener("click", function () { if (b.dataset.mv) { delete b.dataset.mv; return; } elige(e.id); });
        mueveEl(b, e, false); if (u.esel === e.id) { var rz = h("button", { type: "button", class: "tka-rz", id: "tk-rz", "aria-label": "Agrandar o reducir " + (pr ? pr.n : nombreObj(e)), "aria-describedby": "tk-rz-h" }); rz.style.zIndex = "44"; capas.appendChild(rz); mueveEl(rz, e, true); requestAnimationFrame(ponRz); }
      });
      capa.style.zIndex = es.length ? String(2 + bo) : ""; if (u.esel) { pintaBarra(); }
    }
    function ponRz() { var rz = document.getElementById("tk-rz"), b = u.esel && document.getElementById("tk-el-" + u.esel); if (!rz || !b) { return; } var R = stage.getBoundingClientRect(), q = b.getBoundingClientRect(); rz.style.left = (q.right - R.left) + "px"; rz.style.top = (q.top - R.top) + "px"; }
    function elige(id) { u.esel = id; pintaEls(); var b = document.getElementById(id === "b" ? "tk-boc" : "tk-el-" + id); if (b) { b.focus(); } }
    function pintaBarra() {
      var es = n.el || [], e = u.esel === "b" ? null : es.filter(function (x) { return x.id === u.esel; })[0]; if (!e && u.esel !== "b") { u.esel = null; return; } var pr = e && e.t === "p" ? T.persona(s, e.w) : null;
      barra = h("div", { class: "tka-capa", role: "toolbar", "aria-label": u.esel === "b" ? "Capa del bocadillo" : "Capa de " + (pr ? pr.n : nombreObj(e)) }, [
        h("button", { type: "button", id: "tk-ld", text: tc("figura", "Detrás"), onclick: function () { capa1(-1); } }), h("button", { type: "button", id: "tk-lf", text: tc("figura", "Delante"), onclick: function () { capa1(1); } }),
        e ? h("button", { type: "button", id: "tk-lg", text: "Girar", "aria-pressed": e.fl ? "true" : "false", onclick: function () { paso(function () { if (e.fl) { delete e.fl; } else { e.fl = true; } e.fm = true; }, "tk-lg"); ctx.c.announce(e.fl ? "Imagen girada." : "Imagen sin girar."); } }) : null,
        e ? h("button", { type: "button", id: "tk-lx", text: "Quitar", onclick: function () { var nm = pr ? pr.n : nombreObj(e); u.esel = null; paso(function () { quitaEl(s, n, e); }, "tk-padd"); ctx.c.announce(nm + ": quitado de la escena."); } }) : null]);
      stage.appendChild(barra);
      var nd = document.getElementById(u.esel === "b" ? "tk-boc" : "tk-el-" + u.esel); if (nd) { var R = stage.getBoundingClientRect(), r = nd.getBoundingClientRect(), bw = barra.offsetWidth, bh = barra.offsetHeight, bb = B && B.el.getBoundingClientRect(), t = r.top - R.top - bh - 10; if (t < 6 || (bb && u.esel !== "b" && t < bb.bottom - R.top && t + bh > bb.top - R.top)) { t = Math.min(R.height - bh - 6, r.bottom - R.top - bh - 10); } barra.style.top = Math.max(6, t) + "px"; barra.style.left = CS.clamp(r.left - R.left + r.width / 2 - bw / 2, 6, Math.max(6, R.width - bw - 6)) + "px"; }
    }
    function capa1(d) {
      var es = n.el || [], bo = n.bo == null ? es.length : n.bo, ord = es.map(function (e) { return e.id; }); ord.splice(bo, 0, "b"); var i = ord.indexOf(u.esel), j = i + d; if (i < 0 || j < 0 || j >= ord.length) { ctx.c.announce(d < 0 ? "Ya está detrás de todo." : "Ya está delante de todo."); return; }
      ord.splice(i, 1); ord.splice(j, 0, u.esel); paso(function () { var by = {}; es.forEach(function (e) { by[e.id] = e; }); n.el = ord.filter(function (x) { return x !== "b"; }).map(function (x) { return by[x]; }); var b2 = ord.indexOf("b"); if (b2 >= n.el.length) { delete n.bo; } else { n.bo = b2; } }, u.esel === "b" ? "tk-boc" : "tk-el-" + u.esel);
      ctx.c.announce(d < 0 ? "Una capa más atrás." : "Una capa más adelante.");
    }
    function mueveEl(el, e, tam) {
      var g = null, H = function () { return stage.clientHeight; }, W = function () { return stage.clientWidth; };
      function fija(x, y, z) { e.x = Math.round(CS.clamp(x, 0, 1) * 1000) / 1000; e.y = Math.round(CS.clamp(y, 0.05, 1) * 1000) / 1000; e.s = Math.round(CS.clamp(z, 0.1, 1.5) * 1000) / 1000; var b = document.getElementById("tk-el-" + e.id); if (b) { L.place(b, e); ponRz(); } }
      el.addEventListener("pointerdown", function (ev) { if (ev.button) { return; } ev.stopPropagation(); g = { x: ev.clientX, y: ev.clientY, e: [e.x, e.y, e.s], m: false }; el.setPointerCapture(ev.pointerId); });
      el.addEventListener("pointermove", function (ev) { if (!g) { return; } var dx = ev.clientX - g.x, dy = ev.clientY - g.y; if (!g.m) { if (Math.abs(dx) + Math.abs(dy) < 4) { return; } g.m = true; CS.History.commit(); CS.History.hold("tke"); } if (tam) { fija(g.e[0], g.e[1], g.e[2] - dy / H()); } else { fija(g.e[0] + dx / W(), g.e[1] + dy / H(), g.e[2]); } });
      ["pointerup", "pointercancel"].forEach(function (t) { el.addEventListener(t, function () { if (g && g.m) { var b = document.getElementById("tk-el-" + e.id); if (b) { b.dataset.mv = "1"; } if (!tam && orienta(s, e) && b) { L.place(b, e); } ctx.c.touch(); CS.History.release("tke"); if (u.esel !== e.id) { u.esel = e.id; pintaEls(); } } g = null; }); });
      el.addEventListener("keydown", function (ev) {
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], k = ev.shiftKey ? 24 : 8, z = ev.key === "+" ? 1 : ev.key === "-" ? -1 : 0;
        if (ev.key === "Escape" && u.esel) { ev.preventDefault(); ev.stopPropagation(); u.esel = null; pintaEls(); var b0 = document.getElementById("tk-el-" + e.id); if (b0) { b0.focus(); } return; }
        if (!d && !z) { return; } ev.preventDefault(); ev.stopPropagation(); CS.History.commit(); CS.History.hold("tke");
        if (tam || z) { fija(e.x, e.y, e.s + (z || -d[1]) * k / H()); } else { fija(e.x + d[0] * k / W(), e.y + d[1] * k / H(), e.s); if (orienta(s, e)) { var b1 = document.getElementById("tk-el-" + e.id); if (b1) { L.place(b1, e); } } } ctx.c.touch(); CS.History.release("tke");
      });
    }
    dibuja = function () { var v = vis(), pr0 = v.l ? T.persona(s, v.l.w) : null; if (B && v.l === B.l && B.np === (!key(v.l.w) || !!(pr0 && pr0.sin))) { B.pos = pos(); var pr = T.persona(s, v.l.w); B.set((pr && pr.sin ? pr.n + dp() : "") + (v.l.t || "…")); punta(B.pos); return; } bocadillo(); pintaEls(); };
    der.appendChild(stage); der.appendChild(h("p", { class: "visually-hidden", id: "tk-boc-h", text: "Arrástralo o muévelo con las flechas del teclado." })); der.appendChild(h("p", { class: "visually-hidden", id: "tk-el-h", text: "Púlsalo para ponerlo delante o detrás. Arrástralo o muévelo con las flechas; + y − cambian el tamaño." })); der.appendChild(h("p", { class: "visually-hidden", id: "tk-rz-h", text: "Arrástralo hacia arriba o hacia abajo, o usa las flechas." })); fotoV(); bocadillo(); pintaEls();
    if (window.ResizeObserver) { RO = new ResizeObserver(function () { if (B) { B.place(); } ponRz(); }); RO.observe(stage); }
    der.appendChild(h("div", { class: "tka-ff" }, [mov, n.img && CS.assets.has(n.img.asset) ? txt("tk-det", "Nombre y descripción", function () { u.det = !u.det; ver("tk-det"); }, { "aria-expanded": u.det ? "true" : "false" }) : null])); if (u.det && n.img) { der.appendChild(detalles(s, n)); }
    der.appendChild(panel(s, u, n));
  }
  function nombreObj(e) { var c = e.img && CS.Banco.credit(P(), e.img.asset), ph = c && c.s === "banco" && CS.Banco.photo(c.id); return ph ? CS.Banco.txt(ph.n, CS.uiLang()) : tt("Objeto"); }
  function quitaEl(s, n, e) { var i = n.el.indexOf(e); if (i < 0) { return; } n.el.splice(i, 1); if (n.bo != null && i < n.bo) { n.bo--; } if (!n.el.length) { delete n.el; delete n.bo; } n.it.forEach(function (x) { if (x.ca) { delete x.ca[e.id]; if (!Object.keys(x.ca).length) { delete x.ca; } } }); }
  function deLado(s, e) { if (e.t !== "p") { return false; } var pr = T.persona(s, e.w), b = pr && pr.k && pr.k !== "subida" && CS.Banco.persona ? CS.Banco.persona(pr.k) : null, id = b && (b.emos[e.g] || b.emos[pr.g]), ph = id && CS.Banco.photo(id); return !!(ph && ph.lado === "d" && ph.serie !== "frente"); }
  function orienta(s, e) { if (e.fm || !deLado(s, e)) { return false; } var f = e.x > 0.5; if (!!e.fl === f) { return false; } if (f) { e.fl = true; } else { delete e.fl; } return true; }
  T._orienta = orienta;
  function ponFig(s, n, e) {
    var es = n.el || [], nP = es.filter(function (x) { return x.t === "p"; }).length; e.id = CS.uid("e"); e.x = e.t === "p" ? [0.32, 0.68, 0.5, 0.18, 0.82][nP % 5] : [0.5, 0.25, 0.75][es.filter(function (x) { return x.t === "o"; }).length % 3]; e.y = 0.97; e.s = e.t === "p" ? 0.86 : 0.4;
    if (!n.el) { n.el = []; } if (n.bo != null) { n.el.splice(n.bo, 0, e); n.bo++; } else { n.el.push(e); }
    orienta(s, e);
    if (e.t === "p") { if (!n.pos) { n.pos = {}; } delete n.pos[e.w]; }
    return e;
  }
  async function fotoBanco(ids) { await CS.Banco.loadCat(); var m = await CS.CreaIA.cargaFotos(ids), p = P(); ids.forEach(function (id) { var ph = CS.Banco.photo(id); if (m[id] && ph) { credito(m[id], { s: "banco", id: ph.id, l: ph.lic.id, o: ph.lic.o, a: ph.lic.a, u: ph.lic.u }); } }); return m; }
  function refDe(asset, bid, dec) { var r = CS.Img.make(asset), ph = bid && CS.Banco.photo(bid); r.alt = ph && !dec ? ph.d[CS.cl(P().lang)] || "" : ""; if (!ph || dec) { r.decorative = true; } return r; }
  function fotoGente(n) { try { return !!(CS.Banco && CS.assets && P()) && conGente(n); } catch (e) { return false; } }
  function conGente(n) { if (!n.img || !CS.assets.has(n.img.asset)) { return false; } var c = CS.Banco.credit(P(), n.img.asset), ph = c && c.s === "banco" && CS.Banco.photo(c.id); return ph ? ph.c.indexOf("conversaciones") >= 0 : !(c && c.s === "pixabay"); }
  function usadas(s, menos) { return (s.pe || []).filter(function (p) { return p.k && p.k !== "subida" && p.w !== menos; }).map(function (p) { return p.k; }); }
  function nombreLibre(s, base) { var b = String(base || "").trim() || ct("Persona"), n = b, i = 2; while (T.people(s).some(function (x) { return x.k === key(n); })) { n = b + " " + i++; } return n; }
  function falla(e) { CS.App.message("No se ha podido añadir la imagen", CS.Img.errorText(e && e.code), [{ label: "Entendido" }]); }
  function bancoEscena(s, n, tipo, opener, op) {
    op = op || {}; var p = P(), inp = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif" }), tf = tipo, tr = [];
    T.desde(s, n.id).forEach(function (d) { var c = d.n.img && CS.Banco.credit(p, d.n.img.asset), ph = c && c.s === "banco" && CS.Banco.photo(c.id); if (ph && ph.tr && !tr.length) { tr = ph.tr.filter(function (x) { return x !== ph.id; }).concat([ph.id]); } });
    async function archivo(f, t) { if (!f) { return; } try { var id = await CS.Img.addUserImage(f); if (P() !== p || !T.find(s, n.id)) { return; } if (t === "p") { await persona({ asset: id }); } else if (t === "o") { objeto(id, null); } else { await fondo(id, "", false); } } catch (e) { falla(e); } }
    inp.addEventListener("change", function () { var f = inp.files[0]; inp.value = ""; CS.Banco.close(); archivo(f, tf); });
    async function fondo(id, alt, dec) { var c = await T.cutOut(id); if (P() !== p || !T.find(s, n.id)) { return; } paso(function () { var r = CS.Img.make(id); r.alt = alt || ""; r.decorative = !!dec; n.img = r; n.cut = c; delete n.liso; }, "tk-fondo"); ctx.c.announce("Fondo cambiado."); }
    function objeto(id, bid) { var u = est(s), e; paso(function () { e = ponFig(s, n, { t: "o", img: refDe(id, bid, true) }); u.esel = e.id; }, null); ver("tk-el-" + e.id); ctx.c.announce(nombreObj(e) + ": en la escena. Arrástralo a su sitio."); }
    async function persona(res) {
      var x = await imagenesDe(res); if (!x || P() !== p) { return; } var u = est(s), pr = op.pr;
      if (pr && T.persona(s, pr.w) && x.k && x.k !== "subida" && !x.sin && CS.Banco.persona) {
        var bp = CS.Banco.persona(x.k), usa = {}; usa[pr.g] = 1;
        T.each(s, function (m) { (m.el || []).forEach(function (e) { if (e.t === "p" && e.w === pr.w) { usa[e.g] = 1; m.it.forEach(function (it) { if (it.ca && it.ca[e.id]) { usa[it.ca[e.id]] = 1; } }); } }); });
        var gs = Object.keys(usa).filter(function (g) { return g && bp && bp.emos[g] && !x.im[g]; });
        if (gs.length) { var m2 = await fotoBanco(gs.map(function (g) { return bp.emos[g]; })); if (P() !== p) { return; } gs.forEach(function (g) { var bid = bp.emos[g]; if (m2 && m2[bid]) { x.im[g] = refDe(m2[bid], bid); } }); }
        if (x.im[pr.g]) { x.g = pr.g; }
      }
      if (pr && T.persona(s, pr.w)) { paso(function () { pr.k = x.k; pr.im = x.im; pr.g = x.g; if (x.sin) { pr.sin = true; } else { delete pr.sin; } if (x.av) { pr.av = x.av; } else { delete pr.av; } if (!Object.keys(pr.im).length) { T.each(s, function (m) { (m.el || []).slice().forEach(function (e) { if (e.t === "p" && e.w === pr.w) { quitaEl(s, m, e); } }); }); } T.ajustaEmos(s, pr.w); }, "tk-fiim"); ctx.c.announce("Imagen cambiada."); return; }
      var nm = nombreLibre(s, x.rol ? CS.Banco.txt(x.rol, P().lang) : ""), nu = { w: key(nm), n: nm, k: x.k, g: x.g, im: x.im }; if (x.sin) { nu.sin = true; } if (x.av) { nu.av = x.av; }
      u.fi = nu.w; u.esel = null; paso(function () { s.pe.push(nu); if (Object.keys(nu.im).length) { ponFig(s, n, { t: "p", w: nu.w, g: nu.g }); } if (op.habla) { op.habla(nu); } }, "tk-fin");
      var i = document.getElementById("tk-fin"); if (i) { i.select(); } ctx.c.announce(nm + ": en la escena. Escribe su nombre.");
    }
    CS.Banco.open({ opener: opener, escena: tipo, cambiar: !!op.pr, usadas: usadas(s, op.pr && op.pr.w), primero: tr, tab: "banco", needAlt: true, sub: op.sub,
      pickFile: function (t) { tf = t || tipo; inp.click(); }, onFile: function (f, t) { CS.Banco.close(); archivo(f, t || tipo); },
      onPick: async function (res) {
        var t = res.tipo || "f"; if (P() !== p || !T.find(s, n.id)) { return; }
        try {
          if (t === "p" && !res.per && !res.sin && !res.asset && (res.blob || res.assetId)) { var ida = res.assetId || await CS.Img.addUserImage(res.blob); if (res.credit) { credito(ida, res.credit); } await persona({ asset: ida }); return; }
          if (t === "p") { await persona(res); return; }
          if (t === "f" && res.liso) { paso(function () { delete n.img; delete n.cut; n.liso = true; }, "tk-fondo"); ctx.c.announce("Fondo liso."); return; }
          var bid = res.credit && res.credit.s === "banco" ? res.credit.id : null, m = bid ? await fotoBanco([bid]) : null, id = (m && m[bid]) || res.assetId || await CS.Img.addUserImage(res.blob); if (res.credit && !bid) { credito(id, res.credit); }
          if (t === "o") { objeto(id, bid); } else { await fondo(id, res.alt, res.dec); }
        } catch (e) { falla(e); }
      } });
  }
  async function imagenesDe(res) {
    if (res.sin) { return { k: "", sin: true, im: {}, g: "normal" }; }
    if (res.av) {
      var c = CS.Banco.avatar && CS.Banco.avatar(res.av); if (!c) { return null; } var a = CS.Banco.avatarNuevo(res.av), q0 = CS.Img.quiet; CS.Img.quiet = true; var ida;
      try { ida = await CS.Img.addUserImage(await T.avRaster(res.av, a)); } finally { CS.Img.quiet = q0; }
      var r = CS.Img.make(ida); r.alt = CS.Banco.txt(c.d, CS.cl(P().lang)) || ""; return { k: "av:" + res.av, av: { i: res.av, a: a }, im: { normal: r }, g: "normal", rol: c.n };
    }
    if (res.asset) { return { k: "subida", im: { normal: CS.Img.make(res.asset) }, g: "normal" }; }
    var b = CS.Banco.persona(res.per); if (!b) { return null; } var g = res.g && b.emos[res.g] ? res.g : b.emos.normal ? "normal" : b.emos.explica ? "explica" : Object.keys(b.emos)[0], m = await fotoBanco([b.emos[g]]); if (!m[b.emos[g]]) { return null; }
    var im = {}; im[g] = refDe(m[b.emos[g]], b.emos[g]); return { k: res.per, im: im, g: g, rol: b.rol };
  }
  function anadePersona(s, n, opener, habla) { bancoEscena(s, n, "p", opener, { habla: habla, sub: "av" }); }
  function cambiaImagen(s, n, pr) { bancoEscena(s, n, "p", document.getElementById("tk-fiim"), { pr: pr, sub: pr && pr.av ? "av" : null }); }
  function eligeFondo(s, n, b) { bancoEscena(s, n, "f", b); }
  function eligeObjeto(s, n, b) { bancoEscena(s, n, "o", b); }
  function borraPersona(s, pr) {
    var nf = T.frasesDe(s, pr.w), otras = T.people(s).filter(function (x) { return x.k !== pr.w; }), fin = function (a) { var u = est(s); u.fi = null; paso(function () { T.borraPersona(s, pr.w, a); }, "tk-padd"); ctx.c.announce(pr.n + ": borrada de la conversación."); };
    if (!nf) { fin(null); return; }
    CS.App.message("¿Borrar a " + pr.n + "?", [plural(nf, pr.n + " tiene 1 frase. Pásala a otra persona o bórrala.", pr.n + " tiene N frases. Pásalas a otra persona o bórralas."), "Puedes recuperarlo con Deshacer (Ctrl+Z)."],
      [{ label: "Cancelar", ghost: true }].concat(otras.slice(0, 3).map(function (o) { return { label: (nf === 1 ? "Pasarla a " : "Pasarlas a ") + o.n, on: function () { fin(o.n); } }; })).concat([{ label: nf === 1 ? "Borrar su frase" : "Borrar sus frases", danger: true, on: function () { fin(null); } }]), false, true);
  }
  function panel(s, u, n) {
    var box = h("section", { class: "tka-esc", "aria-labelledby": "tk-esc-h" }), fsub = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif", hidden: true });
    box.appendChild(h("h2", { id: "tk-esc-h", text: "Escena" }));
    fsub.addEventListener("change", function () { var f = fsub.files[0]; fsub.value = ""; if (!f) { return; } CS.Img.addUserImage(f).then(async function (id) { var c = await T.cutOut(id); paso(function () { n.img = CS.Img.make(id); n.cut = c; delete n.liso; }, "tk-fondo"); ctx.c.announce("Fondo cambiado."); }).catch(function (e) { CS.App.message("No se ha podido añadir la imagen", CS.Img.errorText(e && e.code), [{ label: "Entendido" }]); }); });
    function fila(nm, kids) { return h("div", { class: "tka-er" }, [h("b", { class: "tka-el0", text: nm }), h("div", { class: "tka-eb" }, kids)]); }
    var fk = [], fn = n.liso ? tt("Liso") : n.img ? (function () { var c = CS.Banco.credit(P(), n.img.asset), ph = c && c.s === "banco" && CS.Banco.photo(c.id); return ph ? (ph.c.indexOf("conversaciones") >= 0 ? tt("Foto con personas") : CS.Banco.txt(ph.n, CS.uiLang())) : tt("Tu imagen"); })() : "";
    if (fn) { fk.push(h("span", { class: "tka-pl" }, [h("button", { type: "button", class: "tka-pb", id: "tk-fondo", "aria-label": tt("Fondo") + ": " + fn + ". " + tt("Cambiar"), onclick: function () { eligeFondo(s, n, this); } }, [n.liso ? h("span", { class: "tka-cara liso", "aria-hidden": "true" }) : mini({ img: n.img, cut: n.cut }), h("span", { text: fn })]), bic("tk-fondox", D.x, "Quitar el fondo", function () { paso(function () { delete n.img; delete n.cut; delete n.liso; }, "tk-fban"); avisa(tt("Fondo quitado. Puedes recuperarlo con Deshacer (Ctrl+Z).")); })])); }
    else { fk.push(h("button", { type: "button", class: "tka-pil", id: "tk-fban", text: "Elegir del banco", onclick: function () { eligeFondo(s, n, this); } }), h("button", { type: "button", class: "tka-pil", id: "tk-fsub", text: { es: "Subir", en: "Upload", fr: "Importer", pt: "Enviar" }[CS.uiLang()] || "Subir", translate: "no", "aria-label": tt("Subir un fondo"), onclick: function () { fsub.click(); } }), fsub); }
    box.appendChild(fila(tt("Fondo"), fk));
    var hayFig = (n.el || []).some(function (e) { return e.t === "p"; }), foto = conGente(n), pk = [], habla = {}; n.it.forEach(function (x) { habla[key(x.w)] = 1; });
    T.people(s).forEach(function (x, i) {
      var pr = x.p || asegura(s, x.n), fig = T.figura(n, x.k), enF = !fig && foto && (habla[x.k] || !Object.keys(pr.im).length), open = u.fi === x.k, tiene = Object.keys(pr.im).length > 0;
      var nb = h("button", { type: "button", class: "tka-pb", id: "tk-pp-" + i, "aria-expanded": open ? "true" : "false", "aria-controls": open ? "tk-fi" : null, "aria-label": pr.n + (enF ? ", " + tt("en la foto") : fig ? "" : ", " + tt("no está en esta escena")) + ". " + tt("Abrir su ficha"), onclick: function () { u.fi = open ? null : x.k; u.nuevo = false; ver(open ? "tk-pp-" + i : "tk-fin"); } },
        [cara(pr), h("span", { translate: "no", text: pr.n }), enF ? h("small", { text: tt("en la foto") }) : null]);
      var extra = fig ? bic("tk-ppx-" + i, D.x, "Quitar a " + pr.n + " de esta escena", function () { paso(function () { quitaEl(s, n, fig); }, "tk-pp-" + i); ctx.c.announce(pr.n + ": quitado de esta escena. Sus frases se quedan."); })
        : enF ? null : tiene ? txt("tk-ppa-" + i, "+ Añadir a la escena", function () { var e; paso(function () { e = ponFig(s, n, { t: "p", w: pr.w, g: pr.g }); }, "tk-pp-" + i); ctx.c.announce(pr.n + ": en la escena. Arrástralo a su sitio."); })
          : pr.sin ? null : txt("tk-ppe-" + i, "Falta la imagen · Elegir", function () { cambiaImagen(s, n, pr); });
      pk.push(h("span", { class: "tka-pl" + (fig || enF ? "" : " fuera") }, [nb, extra]));
      if (open) { pk.push(ficha(s, u, n, pr, fig)); }
    });
    pk.push(h("button", { type: "button", class: "tka-dash", id: "tk-padd", text: "+ Añadir persona", onclick: function () { anadePersona(s, n, this); } }));
    box.appendChild(fila(tt("Personas"), pk));
    var ok = []; (n.el || []).forEach(function (e) { if (e.t !== "o") { return; } var r = imgSrc(e.img); ok.push(h("span", { class: "tka-pl" }, [h("button", { type: "button", class: "tka-pb", id: "tk-ob-" + e.id, onclick: function () { u.esel = e.id; ver("tk-el-" + e.id); } }, [h("span", { class: "tka-cara o", "aria-hidden": "true" }, [r ? h("img", { src: r.src, alt: "" }) : null]), h("span", { text: nombreObj(e) })]), bic("tk-obx-" + e.id, D.x, "Quitar " + nombreObj(e) + " de esta escena", function () { paso(function () { quitaEl(s, n, e); }, "tk-oadd"); })])); });
    ok.push(h("button", { type: "button", class: "tka-dash", id: "tk-oadd", text: "+ Añadir objeto", onclick: function () { eligeObjeto(s, n, this); } }));
    box.appendChild(fila(tt("Objetos"), ok));
    box.appendChild(h("p", { class: "tka-h", text: foto ? "Las personas de la foto hablan desde la foto. Para cambiar su postura en cada frase, elige un fondo sin personas y añádelas." : "Pulsa una persona, un objeto o el bocadillo en la escena para moverlo o ponerlo delante o detrás. La postura de cada frase se elige en el guion." }));
    return box;
  }
  function ficha(s, u, n, pr, fig) {
    var nm = h("input", { type: "text", class: "tka-in", id: "tk-fin", maxlength: String(MAX.w), translate: "no", autocomplete: "off" }); nm.value = pr.n;
    nm.addEventListener("change", function () { var v = nm.value.trim(), antes = pr.n; if (v === antes) { return; } var r = ""; CS.History.step(function () { r = T.renombraPersona(s, antes, v); }); if (r) { nm.value = antes; ctx.c.announce(r === "repetido" ? "Ya hay una persona con ese nombre." : "El nombre no puede quedar vacío."); avisa(r === "repetido" ? tt("Ya hay una persona con ese nombre.") : tt("El nombre no puede quedar vacío.")); return; } u.fi = key(v); ctx.c.touch(); ctx.c.paint(); ver("tk-fin"); ctx.c.announce("Nombre cambiado en todas sus frases."); });
    nm.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); nm.dispatchEvent(new Event("change")); } });
    var kids = [h("div", { class: "tka-fr1" }, [cara(pr, "g"), h("div", { class: "tka-fn" }, [h("label", { for: "tk-fin", text: "Nombre" }), nm]), h("button", { type: "button", class: "tka-pil", id: "tk-fiim", text: pr.av ? "Cambiar de avatar" : Object.keys(pr.im).length ? "Cambiar imagen" : "Elegir imagen", onclick: function () { cambiaImagen(s, n, pr); } })])];
    if (enFoto(s, n, pr.w) && !pr.sin && !solo(n)) { kids.push(fichaLado(s, n, pr)); }
    if (s.cv) { kids.push(fichaVoz(s, pr)); }
    if (pr.av && CS.Narracion) { kids.push(CS.Narracion.aspectoBloque(pr.av, function (a, msg) { aspectoPersona(s, pr, a, msg); }, "tk")); }
    var cierra = function (fid) { u.fi = null; ver(fid); };
    kids.push(h("div", { class: "tka-fa" }, [h("button", { type: "button", class: "tka-ok", id: "tk-fiok", text: "Listo", onclick: function () { cierra("tk-pp-" + T.people(s).map(function (x) { return x.k; }).indexOf(pr.w)); } }),
      fig ? txt("tk-fiq", "Quitar de esta escena", function () { paso(function () { quitaEl(s, n, fig); }, "tk-fiok"); ctx.c.announce(pr.n + ": quitado de esta escena. Sus frases se quedan."); }) : null,
      h("button", { type: "button", class: "tka-tx tka-del", id: "tk-fid", onclick: function () { borraPersona(s, pr); } }, [ic(D.del), "Borrar de toda la conversación"])]));
    var f = h("div", { class: "tka-fi", id: "tk-fi", role: "group", "aria-label": tt("Ficha de") + " " + pr.n }, kids);
    f.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cierra("tk-pp-" + T.people(s).map(function (x) { return x.k; }).indexOf(pr.w)); } });
    return f;
  }
  function fichaLado(s, n, pr) {
    var l = T.ladoDe(s, n, pr.w), D3 = [[0, tc("foto", "Izquierda"), "Bocadillo a la izquierda."], [2, tc("foto", "Centro"), "Bocadillo en el centro."], [1, tc("foto", "Derecha"), "Bocadillo a la derecha."]];
    return h("div", { class: "tka-fl", role: "group", "aria-labelledby": "tk-fl-l" }, [h("span", { class: "tka-lb", id: "tk-fl-l", text: "En la foto" })].concat(D3.map(function (d) {
      return h("button", { type: "button", class: "tka-pil", id: "tk-fl-" + d[0], "aria-pressed": d[0] === l ? "true" : "false", text: d[1], onclick: function () { paso(function () { T.ponLado(s, n, pr.w, d[0]); }, "tk-fl-" + d[0]); ctx.c.announce(d[2]); } });
    })));
  }
  async function aspectoPersona(s, pr, a, msg) {
    var r0 = pr.im.normal, id; try { var q0 = CS.Img.quiet; CS.Img.quiet = true; try { id = await CS.Img.addUserImage(await T.avRaster(pr.av.i, a)); } finally { CS.Img.quiet = q0; } } catch (e) { avisa(tt("No se ha podido preparar el avatar. Vuelve a probar.")); return; }
    if (T.persona(s, pr.w) !== pr) { return; } var r = CS.Img.make(id); r.alt = r0 ? r0.alt : ""; if (r0 && r0.decorative) { r.decorative = true; }
    var fid = document.activeElement && document.activeElement.id; paso(function () { pr.av = { i: pr.av.i, a: a }; pr.im = { normal: r }; pr.g = "normal"; }, fid || "tk-fin"); ctx.c.announce(msg);
  }
  var vozEspera = false;
  function fichaVoz(s, pr) {
    var lg = CS.cl(P().lang), api = !!(window.speechSynthesis && window.SpeechSynthesisUtterance), vs = api ? LT().voices(lg) : [], cur = vozN(s, pr.n), dn = null;
    try { dn = new Intl.DisplayNames([CS.uiLang()], { type: "language" }); } catch (e) { dn = null; }
    var nom = function (v) { var l = v.l || v[1] || ""; var t = ""; try { t = dn ? dn.of(String(l).replace("_", "-")) : l; } catch (e) { t = l; } return (v.n || v[0]) + (t ? " (" + t + ")" : ""); };
    var op = [["g", tt("Automática · voz grave")], ["a", tt("Automática · voz aguda")]], val = voz(s, pr.n) === 2 ? "a" : "g";
    vs.forEach(function (v, i) { op.push(["v" + i, nom(v)]); if (cur && v.n === cur[0] && v.l === cur[1]) { val = "v" + i; } });
    if (cur && val.charAt(0) !== "v") { op.push(["x", nom(cur) + " · " + tt("no está en este equipo")]); val = "x"; }
    var se = h("select", { class: "tka-in", id: "tk-fiv" }, op.map(function (o) { return h("option", { value: o[0], text: o[1] }); })); se.value = val;
    se.addEventListener("change", function () { var v = se.value; if (v === "x") { return; } CS.History.step(function () { if (v === "g" || v === "a") { s.vz[pr.w] = v; if (s.vn) { delete s.vn[pr.w]; if (!Object.keys(s.vn).length) { delete s.vn; } } } else { var x = vs[+v.slice(1)]; if (!s.vn) { s.vn = {}; } s.vn[pr.w] = { n: x.n, l: x.l }; } }); ctx.c.touch(); });
    var oir = h("button", { type: "button", class: "tka-pil tka-oir", id: "tk-fio", "aria-label": "Escuchar a " + pr.n, onclick: function () { var l = null; T.each(s, function (x) { x.it.forEach(function (y) { if (!l && key(y.w) === pr.w && hasTxt(y.t)) { l = y; } }); }); oye({ w: pr.n, t: l ? l.t : pr.n }); } }, [ic(LT().ICON.on), tt("Escuchar")]);
    if (!vs.length && api && !vozEspera) { vozEspera = true; try { window.speechSynthesis.addEventListener("voiceschanged", function f() { window.speechSynthesis.removeEventListener("voiceschanged", f); vozEspera = false; if (document.getElementById("tk-fiv") && LT().voices(CS.cl(P().lang)).length) { var fo = document.activeElement && document.activeElement.id; ver(fo || null); } }); } catch (e) { vozEspera = false; } }
    return h("div", { class: "tka-fv" }, [h("label", { for: "tk-fiv", text: tt("Voz") }), se, oir, h("span", { class: "tka-h", id: "tk-fivh", text: vs.length ? tt("Salen las voces de tu navegador en el idioma del curso. Si el alumno no tiene esa voz en su equipo, suena la más parecida (mismo idioma). Si subes un audio a una frase, manda el audio.") : tt("Este navegador no tiene voces instaladas en el idioma del curso: suena la voz automática del equipo del alumno, si la tiene. Puedes subir un audio a cada frase.") })]);
  }
  function detalles(s, n) {
    var r = n.img, box = h("div", { class: "tka-de" });
    if (r && CS.assets.has(r.asset)) {
      var alt = area("tk-alt", r.alt, 500, function (x) { r.alt = x; ctx.c.touch(); }, { rows: "2" }), dec = h("input", { type: "checkbox", id: "tk-dec" }); dec.checked = !!r.decorative; alt.disabled = dec.checked; dec.addEventListener("change", function () { r.decorative = dec.checked; alt.disabled = dec.checked; ctx.c.touch(); });
      box.appendChild(h("label", { for: "tk-alt", text: "Descripción de la foto" })); box.appendChild(alt); box.appendChild(h("label", { class: "tka-cv" }, [dec, "Es decorativa (no aporta información)"]));
      if (!n.cut) {
        var se = h("select", { class: "tka-in", id: "tk-rec" }, [["0.5,0.5", "Centro"], ["0.5,0", "Arriba"], ["0.5,1", "Abajo"], ["0,0.5", "Izquierda"], ["1,0.5", "Derecha"], ["contain", "No recortar: entera"]].map(function (x) { return h("option", { value: x[0], text: x[1] }); })); se.value = r.fit === "contain" ? "contain" : (r.focus ? r.focus.x + "," + r.focus.y : "0.5,0.5");
        se.addEventListener("change", function () { paso(function () { if (se.value === "contain") { r.fit = "contain"; } else { var z = se.value.split(","); r.fit = "cover"; r.focus = { x: +z[0], y: +z[1] }; } }, "tk-rec"); }); box.appendChild(h("label", { for: "tk-rec", text: "Qué parte no se recorta" })); box.appendChild(se);
      }
    }
    return box;
  }

  function prueba(der, s) {
    var host = h("div", { id: "tk-prueba" }), q = T.flat(s, P(), imgSrc, url, { probar: true, vid: function (v) { var o = {}; if (v.media && CS.media.has(v.media)) { o.src = url(v.media); if (v.captions) { o.track = url(v.captions); } if (v.poster && CS.assets.has(v.poster)) { o.poster = CS.ImagePicker.url(v.poster); } } return o; } }), mudo = false; der.appendChild(host);
    M = LT().mount(host, q, { prueba: true, lang: CS.cl(P().lang), title: CS.slideName(s, P().slides.indexOf(s)), cls: ["btn", "btn ghost"], mode: function () { return host.clientWidth < 440 ? "n" : "w"; }, calm: function () { return !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, mute: function (v) { if (v != null) { mudo = v; } return mudo; }, say: function (t) { ctx.c.announce(t); }, change: function () {}, end: function () {} });
    if (window.ResizeObserver) { RO = new ResizeObserver(function () { if (M) { M.refit(); } }); RO.observe(host); }
  }

  function verTodo(s) {
    var A = 178, H = 52, DX = 300, DY = 88, lv = T.niveles(s), ord = T.orden(s), sin = s.sc.filter(function (x) { return ord.indexOf(x.id) < 0; }), col = {}, nod = [], lin = [], by = idx(s);
    ord.forEach(function (id) { var d = lv[id] || 0; col[d] = (col[d] || 0) + 1; nod.push({ n: by[id], d: d, y: col[d] - 1 }); });
    var dmax = ord.length ? Math.max.apply(null, ord.map(function (id) { return lv[id] || 0; })) : 0; sin.forEach(function (x, i) { nod.push({ n: x, d: dmax + 1, y: i, sin: true }); });
    var at = {}; nod.forEach(function (e) { at[e.n.id] = e; }); nod.forEach(function (e) { if (e.n.q && !e.sin) { e.n.q.r.forEach(function (o, i) { if (at[o.to]) { lin.push([e, at[o.to], "ABCD".charAt(i)]); } }); } else if (!e.sin && at[e.n.sig]) { lin.push([e, at[e.n.sig], ""]); } });
    var filas = Math.max.apply(null, nod.map(function (e) { return e.y + 1; })), W = (dmax + (sin.length ? 1 : 0)) * DX + A + 4, alto = filas * DY, NS = "http://www.w3.org/2000/svg", g = document.createElementNS(NS, "svg"), lz = h("div", { class: "tka-ar" }); lz.style.width = W + "px"; lz.style.height = alto + "px";
    g.setAttribute("width", W); g.setAttribute("height", alto); g.setAttribute("aria-hidden", "true"); lz.appendChild(g); function cy(e) { return e.y * DY + DY / 2; }
    lin.forEach(function (l) { var x0 = l[0].d * DX + A, x1 = l[1].d * DX - 1, a = cy(l[0]), b = cy(l[1]), m = (x0 + x1) / 2, p = document.createElementNS(NS, "path"), c = h("span", { class: "tka-al", text: l[2], "aria-hidden": "true" }); p.setAttribute("d", "M" + x0 + " " + a + "C" + (x0 + 50) + " " + a + " " + (x1 - 50) + " " + b + " " + x1 + " " + b); g.appendChild(p); c.style.left = m + "px"; c.style.top = (a + b) / 2 + "px"; if (l[2]) { lz.appendChild(c); } });
    nod.forEach(function (e) { var st = estado(s, e.n), ds = T.desde(s, e.n.id), b = h("button", { type: "button", class: "tka-paso tka-an" + (e.sin ? " sin" : ""), "aria-label": nomEsc(s, e.n) + ". " + st + (ds.length ? ". " + tt("Se llega desde") + " " + ds.map(function (d) { return nomEsc(s, d.n) + (d.o.sig ? "" : " (" + "ABCD".charAt(d.i) + ")"); }).join(", ") : ""), onclick: function () { dlg.close(); ira(s, e.n.id, "tk-p-" + e.n.id); } }, [mini(e.n), h("span", { class: "tka-pt" }, [h("b", { text: nomEsc(s, e.n), translate: "no" }), h("span", { text: st })])]); b.style.left = e.d * DX + "px"; b.style.top = cy(e) - H / 2 + "px"; if (est(s).n === e.n.id) { b.setAttribute("aria-current", "true"); } lz.appendChild(b); });
    var dlg = h("dialog", { class: "jg-dlg tka-dt", id: "tk-arbol", "aria-labelledby": "tk-arbol-h" }, [h("div", { class: "jg-dh" }, [h("h2", { id: "tk-arbol-h", text: "Ver todo" }), h("button", { type: "button", class: "btn ghost sm", id: "tk-arbol-x", text: "Cerrar", onclick: function () { dlg.close(); } })]), h("div", { class: "tka-as", tabindex: "0", role: "region", "aria-label": "Escenas" }, [lz]), h("p", { class: "tka-h", text: "Se dibuja solo. Pulsa una escena para ir a su guion." })]);
    dlg.addEventListener("close", function () { var b = document.getElementById("tk-todo"); dlg.remove(); if (b && (document.activeElement === document.body || !document.activeElement)) { b.focus(); } }); document.body.appendChild(dlg); dlg.showModal();
  }

  T.nueva = function (opener, opt) {
    var dec = h("input", { type: "checkbox", id: "tk-dec1" }), si = h("button", { type: "button", class: "btn", id: "tk-ok", text: "Añadir" }), p = P(), im = h("img", { src: CS.Banco.photoFile(FOTOS[0]) + "?v=" + window.CurioseaScorm.version, alt: "" }); dec.checked = true;
    var d = EJ[CS.cl(p.lang)] || EJ.es, dlg = h("dialog", { class: "jg-dlg tka-nc", id: "tk-nueva", "aria-labelledby": "tk-nueva-h", "aria-describedby": "tk-nueva-p" }, [h("h2", { id: "tk-nueva-h", text: "Nueva conversación" }), h("p", { id: "tk-nueva-p", text: "Sale montada con un ejemplo. Solo tienes que cambiar los textos." }),
      h("div", { class: "tka-ve", "aria-hidden": "true", translate: "no" }, [h("span", { class: "tka-vs" }), im, h("span", { class: "tka-vb i", text: d.g[0] }), h("span", { class: "tka-vb d", text: d.g[1] })]),
      h("label", { class: "tka-op" }, [dec, h("span", null, [h("b", { text: "Con una decisión" }), h("span", { text: "El alumno elige qué decir y ve lo que pasa. También la puedes añadir después." })])]),
      h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost", text: "Cancelar", onclick: function () { dlg.close(); } }), si])]);
    si.addEventListener("click", async function () { si.disabled = true; si.textContent = "Añadiendo…"; var f = await fotosEjemplo(p); if (P() !== p) { dlg.close(); return; } dlg.close("si"); E().addSlide("talk", T.make(p.lang, dec.checked, f), opt); E().announce("Conversación añadida en una diapositiva nueva."); });
    dlg.addEventListener("close", function () { var v = dlg.returnValue; dlg.remove(); if (v !== "si" && opener && document.contains(opener)) { opener.focus(); } }); document.body.appendChild(dlg); dlg.showModal(); si.focus();
  };

  var EJIMG = null; function ejImg() { if (!EJIMG && CS.Banco && CS.Banco.photoMini) { EJIMG = new Image(); EJIMG.src = CS.Banco.photoMini(FOTOS[0]) + "?v=" + window.CurioseaScorm.version; } return EJIMG && EJIMG.complete && EJIMG.naturalWidth ? EJIMG : null; }
  setTimeout(ejImg, 0);
  function dibujaVi(cx, v, W, H) {
    var im = v.poster && CS.image(v.poster), k, R = H * 0.11; cx.fillStyle = im ? "#191919" : "#EDEFEC"; cx.fillRect(0, 0, W, H);
    if (im) { k = Math.min(W / im.width, H / im.height); cx.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); }
    cx.fillStyle = "rgba(25,25,25,.86)"; cx.beginPath(); cx.arc(W / 2, H / 2, R, 0, 7); cx.fill(); cx.fillStyle = "#ffffff"; cx.beginPath(); cx.moveTo(W / 2 - R * 0.32, H / 2 - R * 0.48); cx.lineTo(W / 2 + R * 0.52, H / 2); cx.lineTo(W / 2 - R * 0.32, H / 2 + R * 0.48); cx.closePath(); cx.fill();
  }
  T.draw = function (cx, s, o) {
    if (s.sc && s.sc[0] && s.sc[0].vi) { dibujaVi(cx, s.sc[0].vi, o.W, o.H); return; }
    var W = o.W, H = o.H, n = s.sc && s.sc[0], ej = n && !n.img && T.isSample(s) ? ejImg() : null, im = ej || (n && n.img && CS.image(n.img.asset)), cut = !im || n.cut || !!ej; cx.fillStyle = cut ? "#DDE5D6" : "#ffffff"; cx.fillRect(0, 0, W, H); if (cut) { cx.fillStyle = "#C6D0BC"; cx.fillRect(0, H * 0.8086, W, H * 0.1914); }
    if (im) { if (n.cut || ej) { var k = Math.min(W * 0.96 / im.width, H * 0.852 / im.height); cx.drawImage(im, (W - im.width * k) / 2, H - im.height * k, im.width * k, im.height * k); } else { CS.LayoutDraw.drawRef(cx, n.img, { x: 0, y: 0, w: W, h: H }, 1, 0); } }
    (n && n.el || []).forEach(function (e) { var pr = e.t === "p" ? T.persona(s, e.w) : null, r = pr ? pr.im[e.g] || pr.im[pr.g] : e.img, ii = r && CS.image(r.asset); if (!ii) { return; } var hh = e.s * H, ww = hh * ii.width / ii.height; cx.save(); if (e.fl) { cx.translate(e.x * W * 2, 0); cx.scale(-1, 1); } cx.drawImage(ii, e.x * W - ww / 2, e.y * H - hh, ww, hh); cx.restore(); });
    var l = n ? n.it.filter(function (x) { return hasTxt(x.t); })[0] : null; if (!l) { return; }
    var p = T.posOf(s, n, l), z = LT().size(l.t), fs = W * z[1] / 100, bw = W * z[0] / 100, px = fs * 0.86, py = fs * 0.62; cx.font = "600 " + fs + "px " + CS.fontStack(P() && P().theme ? P().theme.fontBody : ""); cx.textBaseline = "top"; cx.textAlign = "left";
    var ls = o.wrap(cx, l.t.trim(), bw - px * 2).slice(0, 8), bh = ls.length * fs * 1.35 + py * 2, x = CS.clamp(p[0] * W, 0, W - bw), y = CS.clamp(p[1] * H, 0, Math.max(0, H - bh)), tx = p[2] * W, ty = p[3] * H, ax = x + bw / 2, ay = y + Math.min(bh / 2, W * 0.055), dd = Math.sqrt((tx - ax) * (tx - ax) + (ty - ay) * (ty - ay)) || 1, nx = -(ty - ay) / dd * W * 0.021, ny = (tx - ax) / dd * W * 0.021;
    cx.fillStyle = "#ffffff"; cx.beginPath(); cx.moveTo(ax + nx, ay + ny); cx.lineTo(ax - nx, ay - ny); cx.lineTo(tx, ty); cx.closePath(); cx.fill(); cx.beginPath(); CS.LayoutDraw.rr(cx, x, y, bw, bh, W * 0.024); cx.fill(); cx.fillStyle = "#191919"; ls.forEach(function (t, i) { cx.fillText(t, x + px, y + py + i * fs * 1.35); });
  };

  (function () {
    function pon() { var sh = [].filter.call(document.styleSheets, function (x) { return /\/conversa\.css/.test(x.href || ""); })[0]; if (!sh || sh.lz) { return; } sh.lz = true; var reglas = []; (window.CurioseaScorm.talkCss || []).forEach(function (r) { var d = 0, ini = 0, q = ""; for (var j = 0; j < r.length; j++) { var ch = r.charAt(j); if (q) { if (ch === q && r.charAt(j - 1) !== "\\") { q = ""; } continue; } if (ch === "\"" || ch === "'") { q = ch; } else if (ch === "{") { d++; } else if (ch === "}") { d--; if (d === 0) { var x = r.slice(ini, j + 1).trim(); if (x) { reglas.push(x); } ini = j + 1; } } } var resto = r.slice(ini).trim(); if (resto) { reglas.push(resto); } });
      reglas.forEach(function (r, i) { try { sh.insertRule(r, i); } catch (e) { if (window.console) { console.warn("conversa.css:", r); } } }); }
    if (document.readyState === "complete") { pon(); } else { pon(); window.addEventListener("load", pon); }
  })();
})();
