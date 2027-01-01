(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor, A = CS.Anim, C = CS.Capas = { open: false, sel: null, MAX: 40, AVISO: 12 };
  function P() { return E.project; }
  function tt(t) { var I = window.CuriI18n; return I && I.t ? I.t(t) : t; }
  function pon(t, o) { t = tt(t); Object.keys(o).forEach(function (k) { t = t.split("{" + k + "}").join(o[k]); }); return t; }

  function dos(a, b) { return tt(a) + (CS.uiLang && CS.uiLang() === "fr" ? "\u00a0: " : ": ") + b; }

  function seg(d) { var t = A.dText(d); return CS.uiLang && CS.uiLang() === "en" ? t.replace(",", ".") : t; }

  C.can = function (s) { return !!s && s.type === "content" && !E.tplOn && !(P() && P().tpl === s); };
  C.on = function (s) { return !!s && s.type === "content" && !!s.cap; };
  C.uses = function (p) { return p.slides.some(function (s) { return s.type === "content" && (!!s.cap || !!s.pp || (s.elements || []).some(function (e) { return e.ord != null || !!e.gr; })); }); };
  function dOk(d) { return typeof d === "number" && (d === 0 || d >= 100) && d <= 3000 && d % 100 === 0; }
  C.clean = function (c) { if (!c || typeof c !== "object" || Array.isArray(c)) { return null; } var o = {}; if (A.IN.indexOf(c.t) >= 0) { o.t = c.t; } if (dOk(c.d)) { o.d = c.d; } if (c.v === true) { o.v = true; } return o; };
  C.cleanEl = function (src, o) {
    var a = src && src.anim; if (a && typeof a === "object" && !Array.isArray(a)) { var x = {}; if (a.t === "no" || A.IN.indexOf(a.t) >= 0) { x.t = a.t; } if (dOk(a.d)) { x.d = a.d; } if (x.t || x.d != null) { o.anim = x; } }
    if (typeof src.ord === "number" && src.ord >= 0 && src.ord < 2000 && src.ord === Math.floor(src.ord)) { o.ord = src.ord; }
    if (src.jun === true) { o.jun = true; } if (typeof src.mudo === "boolean") { o.mudo = src.mudo; } if (typeof src.gr === "string" && /^g[a-z0-9]{1,16}$/.test(src.gr)) { o.gr = src.gr; }
  };
  C.quitaEl = function (e) { ["anim", "ord", "jun", "mudo"].forEach(function (k) { delete e[k]; }); };

  function txt(e) { return String(CS.plainText(e) || "").replace(/\s+/g, " ").trim(); }
  function caja(l) { var x = 1e9, y = 1e9, a = -1e9, b = -1e9; l.forEach(function (e) { var q = CS.Tpl.box(e); x = Math.min(x, q.x); y = Math.min(y, q.y); a = Math.max(a, q.x + q.w); b = Math.max(b, q.y + q.h); }); return { x: x, y: y, w: a - x, h: b - y }; }
  function esTitulo(s, l) { var t = CS.contentTitle(s).replace(/\s+/g, " ").trim(), e = l.filter(function (q) { return !q.video && q.t && (q.t === t || q.t.indexOf(t) === 0); })[0]; return t && e && e.t.length <= 140 && l.filter(function (q) { return !q.video; }).length > 1 ? e : null; }
  function filas(its) {
    its = its.slice().sort(function (a, b) { return a.r.y - b.r.y || a.r.x - b.r.x || a.i - b.i; }); var out = [];
    while (its.length) { var f = its.shift(), row = [f], rest = []; its.forEach(function (x) { var ov = Math.min(f.r.y + f.r.h, x.r.y + x.r.h) - Math.max(f.r.y, x.r.y); if (ov > Math.min(f.r.h, x.r.h) / 2 && x.r.y < f.r.y + f.r.h / 2) { row.push(x); } else { rest.push(x); } }); row.sort(function (a, b) { return a.r.x - b.r.x || a.r.y - b.r.y; }); out = out.concat(row); its = rest; }
    return out;
  }
  function natural(s, l) {
    var de = new Map(), out = []; l.forEach(function (q) { q.els.forEach(function (e) { de.set(e, q); }); });
    CS.A11y.readOrder(s, true, true).forEach(function (x) { var q = de.get(x.e || x.cells[0]); if (q && (q.t || q.video) && out.indexOf(q) < 0) { out.push(q); } });
    var T = out.slice(), otros = filas(l.filter(function (q) { return T.indexOf(q) < 0; })), por = T.map(function () { return []; }); por.push([]);
    var fs = [], y0, y1; T.forEach(function (q, i) { var f = fs[fs.length - 1], t = q.r; if (f && Math.min(y1, t.y + t.h) - Math.max(y0, t.y) > Math.min(y1 - y0, t.h) / 2) { f.b = i; f.x = Math.min(f.x, t.x); f.y = Math.min(f.y, t.y); f.z = Math.max(f.z, t.y + t.h); } else { fs.push({ a: i, b: i, x: t.x, y: t.y, z: t.y + t.h }); y0 = t.y; y1 = t.y + t.h; } });
    var antes = function (n, x, y, h) { var dy = y - n.r.y, eps = Math.min(n.r.h, h) / 2; return dy > eps || (Math.abs(dy) <= eps && n.r.x <= x); };
    otros.forEach(function (n) {
      var i = T.length; fs.some(function (f) { var alto = n.r.h > 1.5 * (f.z - f.y), k; if (alto) { if (antes(n, f.x, f.y, f.z - f.y)) { i = f.a; return true; } return false; } for (k = f.a; k <= f.b; k++) { if (antes(n, T[k].r.x, T[k].r.y, T[k].r.h)) { i = k; return true; } } return false; });
      por[i].push(n);
    });
    return por.reduce(function (a, g, i) { return a.concat(g, i < T.length ? [T[i]] : []); }, []);
  }
  C.piezas = function (s) {
    var by = Object.create(null), l = [], cap = s.cap || {};
    (s.elements || []).forEach(function (e, i) { var k = e.tc && e.tc.t ? "t:" + e.tc.t : e.gr ? "g:" + e.gr : e.id, q = by[k]; if (!q) { q = by[k] = { id: k, els: [], i: i, k: e.tc && e.tc.t ? "tabla" : e.gr ? "grupo" : "el", video: e.kind === "video" }; l.push(q); } q.els.push(e); });
    l.forEach(function (q) { q.r = caja(q.els); q.t = (q.els.length > 1 ? CS.A11y.readOrder({ elements: q.els }).map(function (x) { return x.e ? txt(x.e) : (x.cells || []).map(function (c) { return txt(c.e || c); }).join(". "); }) : [txt(q.els[0])]).filter(Boolean).join(". "); if (!q.t && q.els.length > 1) { q.t = q.els.map(txt).filter(Boolean).join(". "); } });
    var nat = natural(s, l), con = nat.filter(function (q) { return typeof q.els[0].ord === "number"; }).sort(function (a, b) { return a.els[0].ord - b.els[0].ord; }); l = con.length ? con.concat(nat.filter(function (q) { return con.indexOf(q) < 0; })) : nat;
    var tit = esTitulo(s, nat);
    l.forEach(function (q) {
      var e = q.els[0], a = e.anim || {}; q.tit = q === tit; q.en = q.video || !s.cap ? "no" : a.t || (q.tit ? "no" : cap.t || "no"); q.no = q.en === "no"; q.propia = !!a.t; q.d = a.d != null ? a.d : cap.d || 0; q.dp = a.d != null; q.jun = e.jun === true;
      q.mudo = !q.t || (typeof e.mudo === "boolean" ? e.mudo : q.tit);
    });
    return l;
  };
  C.pasos = function (s) { var out = []; C.piezas(s).forEach(function (q) { if (q.no) { return; } if ((q.jun && out.length) || out.length >= C.MAX) { out[out.length - 1].push(q); } else { out.push([q]); } }); return out; };
  function mapa(s) { var m = Object.create(null); C.pasos(s).forEach(function (st, k) { st.forEach(function (q) { q.els.forEach(function (e) { m[e.id] = k; }); }); }); return m; }

  function corta(t, n) { t = String(t); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "").replace(/[\s,;:.–—-]+$/, "") + "…" : t; }
  var VI = /^\s*(?:[•·▪◦‣●○■□–—-]|\*)\s+/;
  function renglones(q) { if (q.k !== "el") { return []; } var e = q.els[0]; return (Array.isArray(e.paras) && e.paras.length ? e.paras.map(function (p) { return { t: p.runs.map(function (r) { return String(r.text || r.t || ""); }).join(""), v: !!p.bullet }; }) : String(CS.plainText(e) || "").split("\n").map(function (x) { return { t: x, v: false }; })).filter(function (x) { return x.t.trim(); }).map(function (x) { return { t: x.t.replace(VI, "").replace(/\s+/g, " ").trim(), v: x.v || VI.test(x.t) }; }); }
  function lineas(q) { return renglones(q).length; }
  function comilla(t, n) { t = String(t).replace(/[«»“”"]/g, ""); var l = CS.uiLang ? CS.uiLang() : "es", x = CS.au(corta(t, n || 22)); return l === "fr" ? "«\u00a0" + x + "\u00a0»" : l === "en" || l === "pt" ? "“" + x + "”" : "«" + x + "»"; }
  C.nombre = function (q, sin) {
    var e = q.els[0], n;
    if (q.video) { return tt("Vídeo") + (e.title ? " " + comilla(e.title) : ""); } if (q.tit) { return tt("Título") + " " + comilla(q.t); } if (q.k === "tabla") { return tt("Tabla") + (q.t ? " " + comilla(q.t.split(". ")[0]) : ""); } if (q.k === "grupo") { return tt("Grupo") + (q.t ? " " + comilla(q.t.split(". ")[0]) : ""); }
    if (q.t) { var re = renglones(q), vi = re.filter(function (x) { return x.v; }).length; n = re.length; var t0 = n > 2 || vi ? re[0].t : q.t; return n > 2 && !sin ? pon(vi > 1 ? "Caja {t} ({n} viñetas)" : "Caja {t} ({n} líneas)", { t: comilla(t0, 18), n: vi > 1 ? vi : n }) : comilla(t0); }
    if (e.kind === "image") { var alt = String(e.alt || "").trim(); return alt ? tt("Imagen") + " " + comilla(alt) : tt("Imagen"); } return tt(e.geom === "line" ? "Línea" : "Forma");
  };
  function rotulo(st) { var f = st.filter(function (q) { return !q.t && q.els[0].kind === "image" && String(q.els[0].alt || "").trim(); })[0], t = st.filter(function (q) { return q !== f && q.t && q.t.length <= 90; })[0]; return st.length === 2 && f && t ? pon("{a} y su rótulo", { a: CS.au(corta(String(f.els[0].alt).trim(), 26)) }) : ""; }
  C.nombrePaso = function (st) { return st.length === 1 ? C.nombre(st[0]) : rotulo(st) ? rotulo(st) : st.length === 2 ? pon("{a} y {b}", { a: C.nombre(st[0], 1), b: C.nombre(st[1], 1) }) : pon("{a} y {n} más", { a: C.nombre(st[0], 1), n: st.length - 1 }); };

  function sv(s) { return !!(s.nar && s.nar.sv); }
  function repasa(s) { if (s.cap && !s.cap.t && !sv(s) && !(s.nar && s.nar.nx) && !(s.elements || []).some(function (e) { return e.anim && e.anim.t && e.anim.t !== "no"; })) { delete s.cap; s.elements.forEach(function (e) { if (e.anim && e.anim.t === "no") { delete e.anim; } }); } }
  function paso(fn, foco) { var s = E.slideNow(); CS.History.step(function () { fn(s); repasa(s); }); E.touch(); E.renderOverlayOnly(); E.renderProps(); if (CS.Barra) { CS.Barra.render(); } var n = foco && $(foco); if (n) { n.focus(); } }
  C.repasa = repasa;
  C.todas = function (t) { paso(function (s) { s.elements.forEach(function (e) { if (e.anim && (t === "none" || e.anim.t !== "no")) { delete e.anim.t; if (t === "none" || !e.anim.d) { delete e.anim; } } }); if (t === "none") { if (s.cap) { delete s.cap.t; delete s.cap.v; if (sv(s)) { delete s.nar.sv; } } } else { s.cap = s.cap || {}; s.cap.t = t; delete s.cap.v; } }); foco("cap-t", t); E.announce(t === "none" ? "Todo a la vista." : dos("Cómo entran las piezas", tt(A.name(t))) + "."); };
  function foco(name, t) { var i = document.querySelector('input[name="' + name + '"][value="' + t + '"]'); if (i) { i.focus(); } }
  function pone(z, t) {
    paso(function (s) {
      var l = C.piezas(s), ps = C.pasos(s), yo = function (q) { return q.id === z.id; }, no = t === "none", i = l.findIndex(yo), k = ps.findIndex(function (st) { return st.some(yo); }), medio = false;
      if (k >= 0 && no) { ps[k] = ps[k].filter(function (q) { return !yo(q); }); }
      else if (k < 0 && !no) { medio = ps.some(function (st) { var ix = st.map(function (q) { return l.findIndex(function (y) { return y.id === q.id; }); }); return Math.min.apply(null, ix) < i && Math.max.apply(null, ix) > i; }); }
      s.cap = s.cap || {}; l[i].els.forEach(function (e) { var a = e.anim || {}; if (no) { a.t = "no"; delete a.d; } else { a.t = t; } e.anim = a; if (no) { delete e.jun; } else if (medio) { e.jun = true; } else if (k < 0) { delete e.jun; } }); if (no) { C.pasosFijos(ps); }
    });
  }
  function retraso(z, d) { paso(function (s) { var c = s.cap && s.cap.d; z.els.forEach(function (e) { var a = e.anim || {}; if (d || c) { a.d = d; } else { delete a.d; } if (Object.keys(a).length) { e.anim = a; } else { delete e.anim; } }); }); }
  C.sinMover = function (s, fn) {
    if (!s || s.type !== "content" || !(s.elements || []).some(function (e) { return e.jun; })) { return fn(); }
    var cap = s.cap; if (!cap) { s.cap = { t: "fade" }; } var ps = C.pasos(s); if (!cap) { delete s.cap; } var r = fn(), hay = function (q) { return q.els.some(function (e) { return s.elements.indexOf(e) >= 0; }); };
    C.pasosFijos(ps.map(function (st) { return st.filter(hay); })); return r;
  };
  function escribe(l) { l.forEach(function (q, i) { q.els.forEach(function (e) { e.ord = i; }); }); }
  C.mueve = function (k, a) {
    var s = E.slideNow(), ps = C.pasos(s), n = ps.length; if (k < 0 || k >= n || a < 0 || a >= n || a === k) { return; }
    var nombre = C.nombrePaso(ps[k]), l = C.piezas(s), pos = function (q) { return l.findIndex(function (y) { return y.id === q.id; }); }, bl = ps.map(function (st) { var ix = st.map(pos); return [Math.min.apply(null, ix), Math.max.apply(null, ix)]; }), or = bl.slice(), nuevo = [], n0 = 0;
    or.splice(a, 0, or.splice(k, 1)[0]); for (var i = 0; i < l.length; i++) { if (bl[n0] && i === bl[n0][0]) { nuevo = nuevo.concat(l.slice(or[n0][0], or[n0][1] + 1)); i = bl[n0][1]; n0++; } else { nuevo.push(l[i]); } }
    paso(function () { escribe(nuevo); C.pasosFijos(ps, nuevo); }, null); E.announce(pon("{p}, ahora la {n} de {m}.", { p: nombre, n: a + 1, m: n })); return a;
  };
  C.pasosFijos = function (ps) { ps.forEach(function (st) { st.forEach(function (q, i) { q.els.forEach(function (e) { if (i) { e.jun = true; } else { delete e.jun; } }); }); }); };
  C.junta = function (k) { var ps = C.pasos(E.slideNow()); if (k < 1) { return; } paso(function (s) { escribe(C.piezas(s)); var d = ps[k - 1][0]; ps[k].forEach(function (q, i) { q.els.forEach(function (e) { if (!i) { e.jun = true; } if (q.d === d.d) { return; } var a = e.anim || {}; if (d.d || s.cap.d) { a.d = d.d; } else { delete a.d; } if (Object.keys(a).length) { e.anim = a; } else { delete e.anim; } }); }); }); E.announce("Entran a la vez."); };
  C.separa = function (k) { var ps = C.pasos(E.slideNow()); paso(function (s) { escribe(C.piezas(s)); ps[k].forEach(function (q) { q.els.forEach(function (e) { delete e.jun; }); }); }); E.announce("Cada pieza entra por separado."); };
  function habla(q, si) { paso(function () { q.els.forEach(function (e) { e.mudo = !si; }); }, "cap-al-" + q.els[0].id); E.announce(dos(si ? "La voz lo lee" : "La voz no lo lee", C.nombre(q))); }
  C.conVoz = function (s, on) { if (s.type !== "content") { return; } if (on) { if (!s.cap) { s.cap = {}; } if (!s.cap.t) { s.cap.t = "fade"; s.cap.v = true; } } else { if (s.cap && s.cap.v) { delete s.cap.t; delete s.cap.v; } repasa(s); } };
  C.hayTexto = function (s) { return C.can(s) && C.piezas(s).some(function (q) { return !q.video && !!q.t && !q.tit; }); };

  C.tramos = function (s) { var m = mapa(s), out = [], en = Object.create(null); C.pasos(s).forEach(function (st) { st.forEach(function (q) { q.els.forEach(function (e) { en[e.id] = q; }); }); }); CS.Render.drawOrder(s.elements || []).forEach(function (e) { var k = e.id in m ? m[e.id] : -1, u = out[out.length - 1], q = en[e.id] || {}; if (!u || u.p !== k || u.e !== q.en || u.d !== q.d) { out.push({ p: k, e: q.en, d: q.d, els: [e] }); } else { u.els.push(e); } }); if (!out.length || out[0].p !== -1) { out.unshift({ p: -1, els: [] }); } return out; };
  C.dibuja = function (s, p, width, tr, base) {
    var q = Object.assign({}, s, { elements: tr.els }), c = CS.Render.toCanvas(q, p, width, { noFrame: true, onlyEls: !base }); if (base) { return { c: c, x: 0, y: 0, w: 1, h: 1 }; }
    var W = c.width, H = c.height, d = c.getContext("2d").getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1, x, y, i; for (y = 0; y < H; y++) { for (x = 0, i = y * W * 4 + 3; x < W; x++, i += 4) { if (d[i]) { if (x < x0) { x0 = x; } if (x > x1) { x1 = x; } if (y < y0) { y0 = y; } y1 = y; } } }
    if (x1 < 0) { c.width = c.height = 0; return null; } var r = document.createElement("canvas"); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1; r.getContext("2d").drawImage(c, -x0, -y0); c.width = c.height = 0; return { c: r, x: x0 / W, y: y0 / H, w: r.width / W, h: r.height / H };
  };
  function junta(a, b) { return a ? a + (/[.!?:;…]$/.test(a) ? " " : ". ") + b : b; }
  C.voz = function (s) { var out = [], ps = C.pasos(s), l = C.piezas(s), hecho = {}; l.forEach(function (q) { if (q.no) { if (!q.mudo) { out.push([q.t, -1]); } return; } var k = -1; ps.forEach(function (st, i) { if (st.some(function (z) { return z.id === q.id; })) { k = i; } }); if (hecho[k]) { return; } hecho[k] = 1; out.push([ps[k].filter(function (z) { return !z.mudo; }).map(function (z) { return z.t; }).reduce(junta, ""), k]); }); return out; };
  C.forEngine = async function (s, p, width, F, capa) {
    if (!C.on(s)) { return null; } var ps = C.pasos(s); if (!ps.length) { return null; } await CS.ensureImages(s, "exportar"); try { return await arma(s, p, width, F, capa, ps); } finally { CS.unpin("exportar"); }
  };
  function base(st) { return Math.min.apply(null, st.map(function (q) { return q.d || 0; })); }
  async function arma(s, p, width, F, capa, ps) {
    var tr = C.tramos(s), o = { s: [], st: ps.map(function (st) { return [st[0].en, base(st)]; }), v: [] };
    for (var i = 0; i < tr.length; i++) { var g = C.dibuja(s, p, width, tr[i], !i && !capa); if (!g) { continue; } var en = !i && !capa ? await CS.Render.encode(g.c) : await CS.Tpl.encodeAlpha(g.c); g.c.width = g.c.height = 0; var it = { f: F.file(en.blob, { ext: en.ext }), x: g.x, y: g.y, w: g.w, h: g.h, p: tr[i].p }, st = o.st[it.p]; if (st) { if (tr[i].e !== st[0]) { it.e = tr[i].e; } if (tr[i].d > st[1]) { it.d = tr[i].d - st[1]; } } o.s.push(it); }
    if (sv(s)) { o.v = C.voz(s); } return o;
  }
  C.enlaces = function (s, links) { var m = mapa(s), i = (s.links || []).length; (s.elements || []).forEach(function (e) { CS.Render.linkRects(e).forEach(function () { if (links[i] && e.id in m) { links[i].q = m[e.id]; } i++; }); }); return links; };

  var PR = null;
  C.para = function () { if (!PR) { return; } var x = PR; PR = null; clearTimeout(x.t); x.an.forEach(function (a) { try { a.cancel(); } catch (e) {  } }); if (x.voz) { window.CurioseaScorm.talk().stop(); } x.capa.remove(); botones(); };
  function botones() { ["cap-probar", "cap-probar1"].forEach(function (id) { var b = $(id); if (b) { var l = b.querySelector(".cap-btx"); if (l) { l.textContent = tt(PR && PR.id === id ? "Parar" : id === "cap-probar" ? "Probar la diapositiva" : "Probar esta pieza"); } } }); }
  C.prueba = async function (id, solo) {
    if (PR) { var era = PR.id; C.para(); if (era === id) { return; } }
    var s = E.slideNow(), p = P(), cv = $("slidecanvas"), stage = $("stage"), ps = C.pasos(s), di = function (m) { var n = $("cap-st"); if (n) { n.textContent = ""; setTimeout(function () { n.textContent = tt(m); }, 30); } };
    if (!cv || !cv.width) { return; } if (A.reduced()) { di("Tienes activado «reducir movimiento»: aquí no se reproduce la animación (y quien lo tenga activado tampoco la verá en el curso)."); return; } if (!ps.length) { di("No hay nada que entre: todo está a la vista."); return; }
    var capa = h("div", { class: "cap-play", "aria-hidden": "true" }), por = ps.map(function () { return []; }), W = cv.clientWidth, H = cv.clientHeight; capa.style.left = cv.offsetLeft + "px"; capa.style.top = cv.offsetTop + "px"; capa.style.width = W + "px"; capa.style.height = H + "px";
    C.tramos(s).forEach(function (tr, i) { var g = C.dibuja(s, p, cv.width, tr, !i); if (!g) { return; } g.c.style.left = g.x * 100 + "%"; g.c.style.top = g.y * 100 + "%"; g.c.style.width = g.w * 100 + "%"; g.c.style.height = g.h * 100 + "%"; capa.appendChild(g.c); if (tr.p >= 0) { g.c.en = tr.e; g.c.mas = tr.d - base(ps[tr.p]); por[tr.p].push(g.c); } });
    stage.appendChild(capa); var x = PR = { id: id, capa: capa, an: [], t: 0, voz: false }; botones();
    var entra = function (k, ms) { var f = 0; por[k].forEach(function (c) { x.an.push(c.animate(A.KF[c.en], { duration: A.DUR[c.en], delay: (ms || 0) + c.mas, easing: c.en === "fade" ? "ease-out" : "cubic-bezier(.2,.7,.3,1)", fill: "backwards" })); f = Math.max(f, c.mas + A.DUR[c.en]); }); return (ms || 0) + f; };
    if (solo != null) { var f1 = entra(solo, base(ps[solo])); x.t = setTimeout(function () { if (PR === x) { C.para(); } }, f1 + 500); return; }
    var LT = window.CurioseaScorm.talk(), n = s.nar || {}, lee = sv(s) && CS.Narracion.modo(n) === "lee" && LT.canSpeak(CS.cl(p.lang));
    if (!lee) { var ms = 0; ps.forEach(function (st, k) { ms = entra(k, ms + base(st)); }); x.t = setTimeout(function () { if (PR === x) { C.para(); } }, ms + 700); return; }
    x.voz = true; por.forEach(function (l) { l.forEach(function (c) { c.style.visibility = "hidden"; }); }); var vz = C.voz(s);
    (function sig(i) { if (PR !== x) { return; } if (i >= vz.length) { x.t = setTimeout(function () { if (PR === x) { C.para(); } }, 700); return; } var v = vz[i], una = false, ya = function () { if (!una && PR === x) { una = true; clearTimeout(x.t); sig(i + 1); } }; if (v[1] >= 0) { por[v[1]].forEach(function (c) { c.style.visibility = ""; }); entra(v[1], 0); } if (!v[0] || !LT.say({ t: v[0], l: CS.cl(p.lang), v: CS.Narracion.vozAuto(s), vn: n.vn, done: ya })) { x.t = setTimeout(ya, 450); return; } x.t = setTimeout(ya, 2500 + v[0].length * 110); })(0);
  };

  var NS = "http://www.w3.org/2000/svg", IC = { sube: "M6 15l6-6 6 6", baja: "M6 9l6 6 6-6", on: "M4 9v6h4l5 4V5L8 9z|M16.500 8.500a5 5 0 0 1 0 7|M19 6a8.500 8.500 0 0 1 0 12", off: "M4 9v6h4l5 4V5L8 9z|M16.500 9.500l5 5|M21.500 9.500l-5 5", play: "M7 4l13 8-13 8z" };
  function svg(d, t, lleno) { var x = document.createElementNS(NS, "svg"); [["viewBox", "0 0 24 24"], ["width", t], ["height", t], ["fill", lleno ? "currentColor" : "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { x.setAttribute(a[0], a[1]); }); d.split("|").forEach(function (y) { var q = document.createElementNS(NS, "path"); q.setAttribute("d", y); x.appendChild(q); }); return x; }
  function puntos() { var x = document.createElementNS(NS, "svg"); x.setAttribute("viewBox", "0 0 10 16"); x.setAttribute("width", "10"); x.setAttribute("height", "16"); x.setAttribute("aria-hidden", "true"); [2, 8].forEach(function (cx) { [2, 8, 14].forEach(function (cy) { var c = document.createElementNS(NS, "circle"); c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", "1.6"); c.setAttribute("fill", "currentColor"); x.appendChild(c); }); }); return x; }
  function nota(t, cls) { return h("p", { class: "cap-nota" + (cls ? " " + cls : ""), text: t }); }
  function elegido(s) { var ps = C.pasos(s), id = C.open ? E.sel : C.sel, k = -1; ps.forEach(function (st, i) { if (st.some(function (q) { return q.els.some(function (e) { return e.id === id; }); })) { k = i; } }); return k; }
  function elige(q) { var id = q.els[0].id; if (C.open) { E.select(E.sel === id ? null : id); } else { C.sel = C.sel === id ? null : id; E.renderOverlayOnly(); E.renderProps(); } var n = $("cap-f-" + id); if (n) { n.focus(); } }
  C.lista = function (s, m) {
    var l = C.piezas(s), ps = C.pasos(s), voces = sv(s) && CS.Narracion.modo(s.nar) === "lee", sel = elegido(s), pag = CS.A11y.isPage(s), box = h("div", { class: "cap-ord" }, [h("h3", { class: "cap-h", id: "cap-ordh", text: "Orden en que aparece" })]);
    if (s.pp && m === "anim" && CS.PptxAnim) { if (s.pp.x) { box.appendChild(CS.PptxAnim.nota(s, "x")); } if (s.pp.c && ps.length && !sv(s)) { box.appendChild(CS.PptxAnim.nota(s, "c")); } }
    if (ps.length && !(m === "anim" && s.pp && s.pp.c && !sv(s))) { box.appendChild(h("p", { class: "cap-ay", text: m === "anim" ? (voces ? "Arrastra o usa las flechas para cambiar el orden. La voz sigue este mismo orden." : "Arrastra o usa las flechas para cambiar el orden.") : voces ? "Arrastra o usa las flechas para cambiar el orden. Pulsa el altavoz de un texto para que aparezca sin que la voz lo lea." : "Arrastra o usa las flechas para cambiar el orden." })); }
    if (ps.length >= C.AVISO) { box.appendChild(nota(pon("Hay {n} pasos. Junta los que vayan a la vez para que no se haga largo.", { n: ps.length }), "av")); }
    var ul = h("ul", { class: "cap-ul", "aria-labelledby": "cap-ordh" }); box.appendChild(ul);
    ul.appendChild(h("li", { class: "cap-li fija" }, [h("span", { class: "cap-g", "aria-hidden": "true", text: "–" }), h("span", { class: "cap-tx" }, [h("b", { text: pag ? "Página (una sola imagen)" : "Fondo" }), h("span", { text: "Siempre a la vista" })])]));
    function alta(q) { if (!voces || !q.t) { return null; } var on = !q.mudo, t = dos("La voz lo lee", C.nombre(q)), b = h("button", { type: "button", class: "cap-al" + (on ? " on" : ""), id: "cap-al-" + q.els[0].id, "aria-label": t, title: tt("La voz lo lee"), "aria-pressed": on ? "true" : "false" }, [svg(on ? IC.on : IC.off, 20)]); b.addEventListener("click", function () { habla(q, !on); }); return b; }
    var dichoPaso = function (st) { var t = st.filter(function (q) { return !!q.t; }), si = t.filter(function (q) { return !q.mudo; }).length; return voces && si && si < t.length ? " · " + pon("la voz lee {n} de {m}", { n: si, m: t.length }) : dicho(t.filter(function (q) { return !q.mudo; })[0] || t[0] || st[0]); };
    var dicho = function (q) { return voces && q.t ? " · " + tt(q.mudo ? "la voz no lo lee" : "la voz lo lee") : ""; };
    var puesto = 0; if (!ps.length && l.length >= 7 && !voces) { ul.appendChild(h("li", { class: "cap-li fija" }, [h("span", { class: "cap-g", "aria-hidden": "true", text: "–" }), h("span", { class: "cap-tx" }, [h("b", { text: pon("{n} piezas", { n: l.length }) }), h("span", { text: "Siempre a la vista" })])])); return box; }
    l.forEach(function (q) {
      if (q.no) { var abre = !q.video, tx = [h("b", { text: C.nombre(q) }), h("span", { text: tt("Siempre a la vista") + dicho(q) })]; ul.appendChild(h("li", { class: "cap-li fija" + (E.sel === q.els[0].id && C.open ? " on" : "") }, [h("span", { class: "cap-g", "aria-hidden": "true", text: "–" }), abre ? h("button", { type: "button", class: "cap-tx", id: "cap-f-" + q.els[0].id, onclick: function () { elige(q); } }, tx) : h("span", { class: "cap-tx" }, tx), alta(q)])); return; }
      var k = puesto; if (k >= ps.length || ps[k][0].id !== q.id) { return; } puesto++;
      var st = ps[k], on = k === sel, nm = C.nombrePaso(st), id = st[0].els[0].id, sub = (st.length > 1 ? pon("{n} piezas juntas", { n: st.length }) + " · " : st[0].k !== "el" ? tt("Una sola pieza") + " · " : "") + entradas(st, voces) + dichoPaso(st);
      var li = h("li", { class: "cap-li" + (on ? " on" : ""), "data-k": String(k) }), fila = h("div", { class: "cap-fila" }, [h("span", { class: "cap-asa", "aria-hidden": "true" }, [puntos()]), h("span", { class: "cap-n", "aria-hidden": "true", text: String(k + 1) }), h("button", { type: "button", class: "cap-tx", id: "cap-f-" + id, "aria-expanded": on ? "true" : "false", onclick: function () { elige(st[0]); } }, [h("span", { class: "visually-hidden", text: (k + 1) + ". " }), h("b", { text: nm }), h("span", { text: sub })]), alta(st.filter(function (z) { return !!z.t; })[0] || st[0])]); li.appendChild(fila);
      if (on) {
        var fl = function (d, ic, t) { var b = h("button", { type: "button", class: "cap-fl", id: "cap-" + ic, "aria-label": dos(t, nm), title: tt(t), "aria-disabled": k + d < 0 || k + d >= ps.length ? "true" : null }, [svg(IC[ic], 20)]); b.addEventListener("click", function () { if (b.getAttribute("aria-disabled")) { return; } C.mueve(k, k + d); var x = $("cap-" + ic); if (x) { x.focus(); } }); return b; };
        var jb = st.length > 1 ? h("button", { type: "button", class: "cap-lk", id: "cap-sep", text: "Separar", onclick: function () { C.separa(k); var x = $("cap-f-" + id); if (x) { x.focus(); } } }) : k > 0 ? h("button", { type: "button", class: "cap-lk", id: "cap-jun", text: "Juntar con la anterior", onclick: function () { var a = ps[k - 1][0].els[0].id; C.junta(k); if (C.open) { E.select(a); } else { C.sel = a; E.renderProps(); } var x = $("cap-f-" + a); if (x) { x.focus(); } } }) : null;
        li.appendChild(h("div", { class: "cap-mas" }, [fl(-1, "sube", "Subir"), fl(1, "baja", "Bajar"), jb]));
      }
      li.draggable = true; li.addEventListener("dragstart", function (ev) { ev.dataTransfer.effectAllowed = "move"; try { ev.dataTransfer.setData("text/x-capa", String(k)); } catch (e) {  } C._ar = k; li.classList.add("arr"); }); li.addEventListener("dragend", function () { C._ar = null; ul.querySelectorAll(".arr,.sob").forEach(function (x) { x.classList.remove("arr", "sob"); }); });
      li.addEventListener("dragover", function (ev) { if (C._ar == null) { return; } ev.preventDefault(); ul.querySelectorAll(".sob").forEach(function (x) { x.classList.remove("sob"); }); if (C._ar !== k) { li.classList.add("sob"); } }); li.addEventListener("drop", function (ev) { if (C._ar == null) { return; } ev.preventDefault(); ev.stopPropagation(); var a = C._ar; C._ar = null; C.mueve(a, k); });
      ul.appendChild(li); if (on && lineas(st[0]) > 2) { ul.appendChild(h("li", { class: "cap-nli" }, [nota("Esta caja entra entera. Para que sus líneas entren una a una, ponlas en cajas distintas.")])); }
    });
    if (!l.length && !pag) { box.appendChild(h("p", { class: "cap-ay", text: "Aquí no hay piezas que animar. Añade un texto o una imagen." })); }
    if (pag) { box.appendChild(h("p", { class: "cap-ay", text: "La voz sí puede leerla, con el botón «Narración». Lo que añadas encima sí se anima." })); }
    if (m === "audio") { box.appendChild(h("p", { class: "cap-ay", text: "Aquí no hay altavoces: suena tu audio entero." })); } if (m === "otro") { box.appendChild(h("p", { class: "cap-ay", text: "Aquí no hay altavoces: la voz lee lo que has escrito." })); }
    return box;
  };
  function entradas(st, voces) {
    var p = []; st.forEach(function (q) { var t = [tt(A.corto(q.en)), q.dp && q.d && !(voces && !q.mudo) ? seg(q.d) : ""]; if (!p.some(function (x) { return x[0] === t[0] && x[1] === t[1]; })) { p.push(t); } });
    if (p.length === 1) { return p[0][0] + (p[0][1] ? " · " + p[0][1] : ""); } p = p.map(function (x) { return x[0] + (x[1] ? " (" + x[1] + ")" : ""); }); return pon("{a} y {b}", { a: p.slice(0, -1).join(", "), b: p[p.length - 1] });
  }
  function probar(id, fn) { var b = h("button", { type: "button", class: "btn ghost cap-pr", id: id }, [svg(IC.play, 13, true), h("span", { class: "cap-btx", text: PR && PR.id === id ? "Parar" : id === "cap-probar" ? "Probar la diapositiva" : "Probar esta pieza" })]); b.addEventListener("click", fn); return b; }
  C.props = function (body, s) {
    if (!C.open || !C.can(s)) { C.open = false; return false; } var pag = CS.A11y.isPage(s), hay = C.piezas(s).some(function (q) { return !q.video; }), box = h("div", { class: "cap-pan", id: "cap-pan" });
    if (pag) { box.appendChild(nota("Esta página es una sola imagen: entra entera. Si viene de un PowerPoint, impórtalo con «Editar los textos» para animarlo por partes.")); }
    if (hay) { box.appendChild(h("fieldset", { class: "cap-set" }, [h("legend", { class: "cap-l", text: "Cómo entran las piezas" })].concat(A.fichas("cap-t", !C.pasos(s).length && !(s.cap && s.cap.t) ? "none" : (s.cap && s.cap.t) || "-", "Todo a la vista", C.todas)))); if (s.pp && s.pp.n && !C.pasos(s).length) { box.appendChild(CS.PptxAnim.nota(s, "n")); } else if (!sv(s) && !(s.pp && s.pp.c)) { box.appendChild(h("p", { class: "cap-ay", text: "Anima solo lo que quieras explicar por pasos. Lo demás, mejor a la vista." })); } box.appendChild(h("hr", { class: "cap-hr" })); }
    box.appendChild(C.lista(s, "anim")); if (C.pasos(s).length) { box.appendChild(probar("cap-probar", function () { C.prueba("cap-probar"); })); }
    box.appendChild(h("p", { class: "visually-hidden", id: "cap-st", role: "status" })); body.appendChild(box); return true;
  };
  function barra() { if (CS.Barra && E.project && !$("editor").hidden) { CS.Barra.render(); } }
  C.barra = barra;
  C.title = function (c) { return c && c.s && C.open && C.can(c.s) ? "Animación" : ""; };
  C.close = function () { var era = C.open; C.open = false; C.sel = null; C.para(); if (era) { setTimeout(barra, 0); } if (E.project && !$("editor").hidden && E.slideNow() && E.slideNow().type === "content") { E.renderOverlayOnly(); } };

  C.button = function (c, btn, icono) {
    if (pop && popId && E.sel !== popId) { cierra(false); }
    var s = c.s, el = c.where === "free" ? c.el : null, b = btn("anim", [icono, "Animación"], { cls: "ctx-anim", pressed: el ? null : C.open, popup: !!el, tip: el ? "Cómo entra esta pieza" : "Cómo entran las piezas de esta diapositiva y en qué orden", controls: el ? null : "props", on: function (bb) { C.abre(bb, el); } });
    if (el) { b.setAttribute("aria-haspopup", "dialog"); if (pop && popId === el.id) { b.setAttribute("aria-expanded", "true"); b.setAttribute("aria-controls", "cap-pop"); } }
    return b;
  };
  C.abre = function (b, el) {
    if (pop) { cierra(true); return; } CS.Narracion.close(); C.open = true; E.renderOverlayOnly(); E.renderProps(); CS.Estructura.openPanel(b, el ? null : document.querySelector('#cap-pan input[name="cap-t"]:checked')); CS.Barra.render();
    if (el) { var x = document.querySelector('#toolbar [data-k="anim"]'); ventana(x || b, el); }
  };
  var pop = null, popB = null, popId = null;
  function cierra(f) { if (!pop) { return; } var ido = pop; pop = null; ido.remove(); var b = document.querySelector('#toolbar [data-k="anim"]') || popB; if (b) { if (b.getAttribute("aria-controls") !== "props") { b.setAttribute("aria-expanded", "false"); b.removeAttribute("aria-controls"); } if (f) { b.focus(); } } popB = null; }
  C.cierraPop = cierra;
  function ventana(b, el) {
    var s = E.slideNow(), q = C.piezas(s).filter(function (z) { return z.els.some(function (e) { return e.id === el.id; }); })[0]; if (!q || q.video) { return; } popB = b; popId = el.id;
    pop = h("div", { id: "cap-pop", class: "anim-pop cap-pop", role: "dialog", "aria-labelledby": "cap-poph" }); document.body.appendChild(pop); pinta(); var r = b.getBoundingClientRect(), w = pop.offsetWidth; pop.classList.toggle("sheet", window.innerWidth < 600);
    if (!pop.classList.contains("sheet")) { var nd = document.querySelector('#overlay .el[data-id="' + el.id + '"]'), nr = nd && nd.getBoundingClientRect(), x = r.left + r.width / 2 - w / 2; if (nr) { x = nr.left + nr.width / 2 > r.left + r.width / 2 ? Math.min(x, nr.left - w - 16) : Math.max(x, nr.right + 16); } var pr = $("props"), px = pr && pr.getClientRects().length ? pr.getBoundingClientRect().left : window.innerWidth; if (px < window.innerWidth / 2) { px = window.innerWidth; }
      pop.style.left = Math.max(8, Math.min(px - w - 8, x)) + "px"; pop.style.top = Math.max(8, Math.min(r.bottom + 8, window.innerHeight - pop.offsetHeight - 8)) + "px"; }
    b.setAttribute("aria-expanded", "true"); b.setAttribute("aria-controls", "cap-pop"); var f = pop.querySelector("input:checked"); if (f) { f.focus(); }
    pop.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); cierra(true); } }); A.cierraAlSalir(pop, function () { return popB; }, function () { return pop; }, function () { cierra(false); });
    function yo() { return C.piezas(E.slideNow()).filter(function (z) { return z.els.some(function (e) { return e.id === el.id; }); })[0]; }
    function pasoDe() { var k = -1; C.pasos(E.slideNow()).forEach(function (st, i) { if (st.some(function (z) { return z.els.some(function (e) { return e.id === el.id; }); })) { k = i; } }); return k; }
    function pinta(foc) {
      var z = yo(); if (!z || !pop) { return; } pop.textContent = ""; pop.appendChild(h("h2", { id: "cap-poph", class: "anim-h", text: "Solo esta pieza" }));
            pop.appendChild(h("fieldset", { class: "anim-set" }, [h("legend", { class: "visually-hidden", text: "Tipo de entrada" })].concat(A.fichas("cap-e", z.no ? "none" : z.en, "A la vista desde el principio", function (t) { pone(z, t); pinta(t); E.announce(t === "none" ? "Esta pieza está a la vista desde el principio." : dos("Animación", tt(A.name(t))) + "."); }))));
      if (!z.no) {
        if (sv(E.slideNow()) && CS.Narracion.modo(E.slideNow().nar) === "lee" && !z.mudo) { pop.appendChild(h("p", { class: "cap-nota cap-vz" }, [svg(IC.on, 18), h("span", { text: "Entra cuando la voz empieza a leerlo." })])); }
        else { var cur = z.d || 0, l = [0].concat(A.D), otro = l.indexOf(cur) < 0; if (otro) { l.push(cur); } var pl = l.map(function (d) { var i = h("input", { type: "radio", name: "cap-d", value: String(d), class: "visually-hidden" }); i.checked = d === cur; i.addEventListener("change", function () { if (i.checked) { retraso(z, d); E.announce(d ? "Retraso: " + A.dText(d) + "." : "Sin retraso."); } }); return h("label", { class: "anim-pill" }, [i, h("span", { class: "anim-tx", text: d ? A.dText(d) : "Sin retraso" })]); });
          var n = h("input", { type: "text", inputmode: "decimal", class: "anim-dx", id: "cap-dx", autocomplete: "off", "aria-label": "Retraso en segundos, de 0 a 3" }); n.value = otro ? A.dText(cur).replace(" s", "") : ""; n.addEventListener("change", function () { var t = n.value.trim().replace(",", "."), v = /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? A.dNorm(parseFloat(t) * 1000) : null; if (v == null) { n.value = ""; return; } retraso(z, v); if (!pop) { return; } n.value = v ? A.dText(v).replace(" s", "") : ""; [].forEach.call(pop.querySelectorAll("input[name=cap-d]"), function (i) { i.checked = +i.value === v; }); });
          pop.appendChild(h("fieldset", { class: "anim-set anim-dset" }, [h("legend", { class: "anim-l", text: "Retraso" }), h("div", { class: "anim-pills" }, pl.concat([h("label", { class: "anim-dxw" }, [h("span", { text: tt("Otro") + " " }), n, h("span", { "aria-hidden": "true", text: " s" })])]))])); }
        pop.appendChild(h("div", { class: "anim-foot cap-pie" }, [probar("cap-probar1", function () { C.prueba("cap-probar1", pasoDe()); })]));
      }
      if (foc) { foco("cap-e", foc); }
    }
  }
  document.addEventListener("mousedown", function (ev) { if (pop && !pop.contains(ev.target) && !(popB && popB.contains(ev.target))) { cierra(false); } }, true);

  C.numeros = function (ov, s, scale) {
    if (!C.on(s) || !(C.open || CS.Narracion.open)) { return; } C.pasos(s).forEach(function (st, k) { var r = st[0].r, n = h("span", { class: "cap-num", "aria-hidden": "true", text: String(k + 1) }); n.style.left = Math.max(0, r.x * scale) + "px"; n.style.top = Math.max(0, r.y * scale) + "px"; ov.appendChild(n); });
  };
  if (window.MutationObserver) { new MutationObserver(function (l) { if (PR && l.some(function (x) { return x.target.tagName === "DIALOG" && x.target.open; })) { C.para(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["open"], subtree: true }); }
  C.suelta = function () { if (C.open) { C.open = false; cierra(false); C.para(); E.renderOverlayOnly(); E.renderProps(); } };
  $("btn-opts").addEventListener("click", function (ev) { if (C.open) { ev.stopImmediatePropagation(); C.open = false; cierra(false); E.renderOverlayOnly(); E.renderProps(); if (CS.Barra) { CS.Barra.render(); } } }, true);
})();
