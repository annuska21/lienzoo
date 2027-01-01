(function () {
  "use strict";
  var CS = window.CS, h = CS.h, A = CS.PptxAnim = { TOPE: 7 }, MAXN = 60000, MAXE = 2000;
  function tt(t) { var I = window.CuriI18n; return I && I.t ? I.t(t) : t; }
  function pon(t, o) { t = tt(t); Object.keys(o).forEach(function (k) { t = t.split("{" + k + "}").join(o[k]); }); return t; }
  function hijos(n, name) { var o = []; for (var c = n && n.firstElementChild; c; c = c.nextElementSibling) { if (!name || c.localName === name) { o.push(c); } } return o; }
  function ent(n, a) { var v = n.getAttribute(a); return v != null && /^\d{1,9}$/.test(v) ? +v : null; }

  var DIR = { 1: "down", 2: "right", 3: "right", 4: "up", 6: "right", 8: "left", 9: "left", 12: "left" };
  function tipo(id, sub) { return id === 2 ? DIR[sub] || "up" : id === 23 || id === 53 ? "zoom" : "fade"; }
  A.leer = function (doc) {
    var o = { filas: [], sal: [], enf: 0, rec: 0, dis: 0, tr: 0 };
    try {
      hijos(doc).forEach(function (n) { if (n.localName === "transition") { o.tr = 1; } else if (n.localName === "AlternateContent") { hijos(n).forEach(function (c) { if (hijos(c, "transition").length) { o.tr = 1; } }); } });
      var tm = hijos(doc, "timing")[0]; if (!tm) { hijos(doc, "AlternateContent").some(function (n) { var c = hijos(n, "Fallback").concat(hijos(n, "Choice")).filter(function (x) { return hijos(x, "timing").length; })[0]; if (c) { tm = hijos(c, "timing")[0]; } return !!tm; }); }
      if (!tm) { return doc.getElementsByTagNameNS("*", "timing").length ? { mal: true, tr: o.tr } : o.tr ? o : null; }
      var repe = function (c) { for (var p = c.parentNode; p && p !== tm; p = p.parentNode) { if (p.localName === "Choice" && p.parentNode.localName === "AlternateContent") { var a = hijos(p.parentNode), fb = a.filter(function (x) { return x.localName === "Fallback" && x.getElementsByTagNameNS("*", "cTn").length; })[0]; if (fb || a.filter(function (x) { return x.localName === "Choice"; })[0] !== p) { return true; } } } return false; };
      var todos = tm.getElementsByTagName("*"); if (todos.length > MAXN) { return { mal: true, tr: o.tr }; }
      var n = 0, abre = true, clic = false, raro = 0; [].forEach.call(todos, function (c) {
        if (c.localName !== "cTn") { return; } var cl = c.getAttribute("presetClass"); if (!cl) { return; } if (++n > MAXE) { throw new Error("tope"); } if (repe(c)) { return; }
        for (var p = c.parentNode, main = false, seq = false; p && p !== tm; p = p.parentNode) { if (p.localName === "cTn") { var nt = p.getAttribute("nodeType"); if (nt === "mainSeq") { main = true; } if (nt === "interactiveSeq") { seq = true; } } }
        if (seq || !main) { o.dis++; return; }
        var nt2 = c.getAttribute("nodeType"); if (nt2 !== "withEffect") { abre = true; clic = nt2 === "clickEffect"; }
        if (cl === "emph") { o.enf++; return; } if (cl === "path") { o.rec++; return; } if (cl !== "entr" && cl !== "exit") { return; }
        var ob = null; [].some.call(c.getElementsByTagName("*"), function (x) { if (x.localName === "spTgt") { ob = x; return true; } return false; }); var sp = ob && ob.getAttribute("spid"); if (!sp || !/^\d{1,10}$/.test(sp)) { raro++; return; }
        if (cl === "exit") { if (o.sal.indexOf(sp) < 0) { o.sal.push(sp); } return; }
        var par = null; [].some.call(ob.getElementsByTagName("*"), function (x) { if (x.localName === "pRg") { par = ent(x, "st"); return true; } return false; });
        var id = ent(c, "presetID"), t = tipo(id, ent(c, "presetSubtype")), e = { sp: sp, par: par, t: t, igual: t !== "fade" || id === 10 || id === 1 };
        if (abre) { o.filas.push({ clic: clic, ef: [] }); abre = false; } o.filas[o.filas.length - 1].ef.push(e);
      });
      if (!n && ["set", "anim", "animEffect", "animMotion", "animScale", "animRot", "animClr"].some(function (x) { return tm.getElementsByTagNameNS("*", x).length; })) { raro++; }
      if (raro && !o.filas.length) { return { mal: true, tr: o.tr }; }
      return o.filas.length || o.sal.length || o.enf || o.rec || o.dis || o.tr ? o : null;
    } catch (e) { return { mal: true, tr: o.tr }; }
  };

  A.resumen = function () { return { cons: [], todo: [], mira: [], mal: [], clic: false, fun: 0, cajas: 0, sal: 0, enf: 0, rec: 0, dis: 0, tr: 0 }; };
  A.aplica = function (s, r, de, i, R) {
    if (!r) { return; } if (r.tr) { R.tr++; } if (r.mal) { R.mal.push(i); return; }
    R.enf += r.enf; R.rec += r.rec; R.dis += r.dis; r.sal = r.sal.filter(function (id) { return (de[id] || []).length; }); if (r.sal.length) { R.sal += r.sal.length; R.mira.push(i); s.pp = { x: true }; }
    var C = CS.Capas, ya = new Set(), cajas = {}, filas = [], tit = new Set(); if (!C || !s.elements.length) { return; }
    var marca = s.cap; s.cap = {}; C.piezas(s).forEach(function (q) { if (q.tit || q.els.some(function (e) { return e.ti; })) { q.els.forEach(function (e) { tit.add(e); }); } }); if (marca) { s.cap = marca; } else { delete s.cap; }
    r.filas.forEach(function (f) {
      var ps = []; f.ef.forEach(function (e) {
        var els = (de[e.sp] || []).filter(function (x) { return x.kind !== "video" && !tit.has(x); }); if (!els.length) { return; }
        if (e.par != null) { (cajas[e.sp] = cajas[e.sp] || {})[e.par] = 1; }
        els = els.filter(function (x) { return !ya.has(x); }); if (!els.length) { return; } els.forEach(function (x) { ya.add(x); }); ps.push({ els: els, t: e.t, igual: e.igual });
      });
      if (ps.length) { filas.push({ clic: f.clic, ps: ps }); }
    });
    if (!filas.length) { return; }
    Object.keys(cajas).forEach(function (k) { if (Object.keys(cajas[k]).length > 1) { R.cajas++; } });
    var tipos = {}; filas.forEach(function (f) { f.ps.forEach(function (p) { tipos[p.t === "fade" || p.t === "zoom" ? p.t : "desl"] = 1; }); }); var mezcla = Object.keys(tipos).length >= 3;
    filas.forEach(function (f) { f.ps.forEach(function (p) { if (mezcla && p.t !== "fade") { p.t = "fade"; p.igual = false; } if (!p.igual) { R.fun++; } if (p.els.length > 1 && !(p.els[0].tc && p.els.every(function (e) { return e.tc && e.tc.t === p.els[0].tc.t; }))) { var g = "g" + CS.uid("").replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 14); p.els.forEach(function (e) { e.gr = g; }); } }); });
    var k = 0, quietas = C.piezas(s).filter(function (q) { return !q.els.some(function (e) { return ya.has(e); }); }); quietas.forEach(function (q) { q.els.forEach(function (e) { e.ord = k; if (!q.video && !tit.has(e)) { e.anim = { t: "no" }; } }); k++; });
    filas.forEach(function (f) { f.ps.forEach(function (p, j) { p.els.forEach(function (e) { e.ord = k; if (j) { e.jun = true; } }); k++; }); });
    var clic = filas.some(function (f) { return f.clic; });
    if (filas.length >= A.TOPE) { R.todo.push(i); s.pp = Object.assign(s.pp || {}, { n: Math.min(999, filas.length) }); return; }
    var n = {}, t0 = "fade"; filas.forEach(function (f) { f.ps.forEach(function (p) { n[p.t] = (n[p.t] || 0) + 1; }); }); Object.keys(n).forEach(function (t) { if (n[t] > (n[t0] || 0)) { t0 = t; } });
    s.cap = { t: t0, d: 200 };
    filas.forEach(function (f) { f.ps.forEach(function (p) { if (p.t !== t0) { p.els.forEach(function (e) { e.anim = { t: p.t }; }); } }); });
    R.cons.push(i); if (clic) { R.clic = true; s.pp = Object.assign(s.pp || {}, { c: true }); }
  };
  A.clean = function (p) { if (!p || typeof p !== "object" || Array.isArray(p)) { return null; } var o = {}; if (p.c === true) { o.c = true; } if (typeof p.n === "number" && p.n >= A.TOPE && p.n < 1000 && p.n === Math.floor(p.n)) { o.n = p.n; } if (p.x === true) { o.x = true; } return Object.keys(o).length ? o : null; };

  function lista(l) { return l.length === 1 ? String(l[0]) : pon("{a} y {b}", { a: l.slice(0, -1).join(", "), b: l[l.length - 1] }); }
  function num(n, uno, varios) { return pon(n === 1 ? uno : varios, { n: n }); }
  var MIRA = "En PowerPoint desaparecían piezas. Ahora se quedan y pueden taparse. Si se tapan, duplica la diapositiva y deja en cada una lo que toca.";
  A.hay = function (R) { return !!R && !!(R.cons.length || R.todo.length || R.mira.length || R.mal.length || R.enf || R.rec || R.dis); };
  A.corto = function (R) { return R.cons.length > 0 && !R.clic && !R.todo.length && !R.mira.length && !R.mal.length && !R.fun && !R.cajas && !R.enf && !R.rec && !R.dis && !R.tr; };
  A.frase = function (R) { return num(R.cons.length, "Animaciones conservadas en 1 diapositiva.", "Animaciones conservadas en {n} diapositivas."); };
  A.cuerpo = function (R, avisos) {
    var out = [], c = [], no = [];
    if (R.cons.length) { out.push(h("p", null, [h("b", { text: A.frase(R) })].concat(R.clic ? [" " + tt("Lo que entraba al hacer clic ahora entra solo, una pieza detrás de otra.")] : []))); }
    if (R.clic) { out.push(h("p", { text: "¿Un clic descubría una respuesta? Ponla en la diapositiva siguiente o usa una pregunta de Lienzoo." })); }
    if (R.todo.length) { var u = R.todo.length === 1; out.push(h("p", null, [h("b", { text: R.cons.length ? num(R.todo.length, "Otra se ha quedado con todo a la vista", "Otras {n} se han quedado con todo a la vista") : num(R.todo.length, "1 diapositiva se ha quedado con todo a la vista", "{n} diapositivas se han quedado con todo a la vista") }), " " + pon(u ? "({l}): tenía 7 pasos o más, demasiados para que entren solos." : "({l}): tenían 7 pasos o más, demasiados para que entren solos.", { l: lista(R.todo) })])); }
    if (R.mal.length) { out.push(h("p", { text: pon(R.mal.length === 1 ? "No se han podido leer las animaciones de la diapositiva {l}: está todo a la vista." : "No se han podido leer las animaciones de las diapositivas {l}: está todo a la vista.", { l: lista(R.mal) }) })); }
    if (R.mira.length) { out.push(h("p", { class: "cap-nota mira" }, [h("b", { text: pon(R.mira.length === 1 ? "Mira la diapositiva {l}." : "Mira las diapositivas {l}.", { l: lista(R.mira) }) }), " " + tt(MIRA)])); }
    if (R.fun) { c.push(num(R.fun, "1 entrada se ha cambiado por Fundido.", "{n} entradas se han cambiado por Fundido.")); }
    if (R.cajas) { c.push(num(R.cajas, "1 caja que entraba línea a línea ahora entra entera.", "{n} cajas que entraban línea a línea ahora entran enteras.")); }
    if (R.sal) { no.push(num(R.sal, "1 salida", "{n} salidas")); } if (R.enf) { no.push(num(R.enf, "1 efecto de énfasis (girar, crecer…)", "{n} efectos de énfasis (girar, crecer…)")); } if (R.rec) { no.push(num(R.rec, "1 recorrido", "{n} recorridos")); } if (R.dis) { no.push(num(R.dis, "1 que empezaba al pulsar un objeto", "{n} que empezaban al pulsar un objeto")); } if (R.tr) { no.push(num(R.tr, "1 transición", "{n} transiciones")); }
    if (no.length) { c.push(pon("No se conservan: {l}.", { l: lista(no) })); }
    if (c.length) { out.push(h("details", { class: "ppa-det", open: out.length ? null : "" }, [h("summary", { text: "Qué ha cambiado" }), h("ul", null, c.map(function (t) { return h("li", { text: t }); }))])); }
    if (avisos && avisos.length) { out.push(h("div", { class: "ppa-otros" }, [h("p", { class: "ppa-h", text: "Otros avisos" }), h("ul", null, avisos.map(function (t) { return h("li", { text: t }); }))])); }
    return out;
  };

  A.quitaTodas = function () {
    var E = CS.Editor, p = E.project, n = 0; CS.History.step(function () {
      p.slides.forEach(function (s) {
        var hay = false; if (s.nar && s.nar.sv && s.type === "content") { return; }
        if (s.type === "content") { hay = !!s.cap && CS.Capas.pasos(s).length > 0; if (s.cap || (s.pp && s.pp.n)) { s.elements.forEach(function (e) { delete e.anim; }); if (s.nar && s.nar.nx) { s.cap = {}; } else { delete s.cap; } if (s.pp) { delete s.pp.c; delete s.pp.n; if (!s.pp.x) { delete s.pp; } } } }
        (s.cells || []).forEach(function (c) { if (c && c.anim) { delete c.anim; hay = true; } }); if (hay) { n++; }
      });
    });
    E.touch(); if (!document.getElementById("editor").hidden) { E.renderOverlayOnly(); E.renderProps(); if (CS.Barra) { CS.Barra.render(); } }
    var conVoz = p.slides.some(function (s) { return s.type === "content" && s.nar && s.nar.sv && CS.Capas.pasos(s).length; });
    E.toast(n ? num(n, "Animaciones quitadas en 1 diapositiva. Ctrl+Z para deshacer.", "Animaciones quitadas en {n} diapositivas. Ctrl+Z para deshacer.") : tt(conVoz ? "No hay nada que quitar: los textos que aparecen con la voz siguen igual." : "No hay ninguna animación que quitar.")); return n;
  };
  A.warnings = function (p) { var o = []; p.slides.forEach(function (s, i) { if (s.type === "content" && s.pp && s.pp.x && !s.hide) { o.push({ slide: i, text: tt("En PowerPoint desaparecían piezas: mira si ahora alguna queda tapada") }); } }); return o; };
  A.nota = function (s, k, foco) {
    var ok = function () { CS.History.step(function () { delete s.pp[k]; if (!Object.keys(s.pp).length) { delete s.pp; } }); CS.Editor.touch(); CS.Editor.renderProps(); var f = document.getElementById(foco || "cap-ordh"); if (f) { f.tabIndex = -1; f.focus(); } };
    if (k === "n") { return h("p", { class: "cap-nota mira", text: pon("Esta diapositiva tenía {n} pasos, demasiados para que entren solos: está toda a la vista. Para animarla, elige «Fundido» u otra entrada: se usará el orden de PowerPoint.", { n: s.pp.n }) }); }
    return h("div", { class: "cap-nota " + (k === "x" ? "mira" : "verde") }, [h("p", { text: k === "x" ? "En PowerPoint, aquí desaparecían piezas. Ahora se quedan y pueden taparse. Si se tapan, duplica la diapositiva y deja en cada una lo que toca." : "En PowerPoint entraban al hacer clic. Aquí entran solas, una detrás de otra. Si quieres dar tiempo a leer, pon «Narración»." }), h("button", { type: "button", class: "cap-lk", text: "Entendido", onclick: ok })]);
  };
  A.opciones = async function (caja, zip) {
    var ls = [].slice.call(caja.querySelectorAll(".mode-an")), hay = false, rd = CS.zipReader(zip, 200 * 1048576), ns = []; ls.forEach(function (x) { x.hidden = true; if (!x.querySelector("svg") && CS.Anim && CS.Anim.icon) { x.insertBefore(CS.Anim.icon(15), x.firstChild); } });
    zip.forEach(function (n) { if (/^ppt\/slides\/[^/]+\.xml$/.test(n)) { ns.push(n); } }); caja._zip = zip;
    try { for (var i = 0; i < ns.length && !hay; i++) { hay = /presetClass\s*=\s*["']entr["']/.test(await rd.text(ns[i], 20 * 1048576) || ""); } } catch (e) { hay = false; }
    if (caja._zip === zip) { ls.forEach(function (x) { x.hidden = !hay; }); }
  };
  var b = document.getElementById("set-anim-quita"); if (b) { b.addEventListener("click", A.quitaTodas); }
})();
