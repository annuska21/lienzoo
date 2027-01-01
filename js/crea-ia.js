(function () {
  "use strict";
  var CS = window.CS, I = CS.Idiomas, TXT = window.LzCreaIA;
  var C = CS.CreaIA = {};
  var MAX_INPUT = 8 * 1048576, MAX_PIEZAS = 300;
  C.FORMATO = 1;
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function arr(x) { return Array.isArray(x) ? x : x == null ? [] : [x]; }
  function hash(t) { var h = 5381, g = 52711; t = String(t); for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); h = ((h * 33) ^ c) >>> 0; g = ((g * 31) + c) >>> 0; } return h.toString(36) + g.toString(36); }
  function llano(s) { return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim(); }
  function igualTexto(a, b) { return String(a).replace(/\s+/g, " ").trim() === String(b).replace(/\s+/g, " ").trim(); }
  C.llano = llano;

  var VINETA = /^\s*(?:[•·▪◦‣●○■□–—*-]\s+)/;
  function pagina(s) { return s.type === "content" && CS.isImported(s); }
  var CELDAS = ["text", "image", "imagetext", "card", "steps", "infographic"];
  function conserva(s) {
    if (s.type === "cover") { return false; }
    if (s.type === "content") {
      if ((s.elements || []).some(function (e) { return e && (e.kind === "video" || e.kind === "audio" || pagina(s)); })) { return true; }
      return !(pagina(s) || s.imp === false);
    }
    if (s.type === "layout") { return (s.cells || []).some(function (c) { return c && CELDAS.indexOf(c.kind) < 0; }); }
    return true;
  }
  function porDefecto(t) { return CS.COURSE_LANGS.some(function (l) { return t === CS.ct("Título de tu curso", l) || t === CS.ct("Una frase que diga qué va a aprender el alumno.", l) || t === CS.ct("Escribe tu texto", l); }); }
  function vacia(s) {
    if (s.type === "layout") { return !(s.bg && s.bg.asset) && (s.cells || []).every(function (c) { return !c || (c.kind === "text" && [c.eyebrow, c.title, c.body].every(function (t) { return !String(t || "").trim() || porDefecto(t); })) || (c.kind === "image" && !c.asset); }); }
    if (s.type === "content") { return !(s.bg && s.bg.asset) && (s.elements || []).every(function (e) { return e && e.kind === "shape" && (!String(CS.plainText(e)).trim() || porDefecto(CS.plainText(e))); }); }
    return false;
  }
  function parrafos(alt) {
    var out = [];
    String(alt || "").split(/\n/).forEach(function (l) {
      var t = l.replace(/\s+/g, " ").trim(), v = VINETA.test(l), last = out[out.length - 1];
      if (!t) { if (last) { last.fin = true; } return; }
      t = t.replace(VINETA, "");
      if (!t) { if (last) { last.fin = true; } return; }
      var sigue = last && !last.fin && !v && !/[.!?…:;]$/.test(last.t) && (/^[\p{Ll}\p{N}(«"“]/u.test(t) && last.t.length > 24 || /[,\-–]$/.test(last.t) || /^\p{Ll}/u.test(t));
      if (sigue) { last.t = /\p{L}-$/u.test(last.t) && /^\p{Ll}/u.test(t) ? last.t.slice(0, -1) + t : last.t + " " + t; } else { out.push({ t: t }); }
    });
    return out.map(function (x) { return x.t; });
  }
  function conEnlace(o, t, rt) { var u = o.link && CS.safeLink(o.link); return !u ? rt : rt ? rt.map(function (r) { return r.href ? r : Object.assign({}, r, { href: u }); }) : [{ t: t, href: u }]; }
  function runsDe(rt, i) { var b = rt && rt[i]; return b && b.r && b.r.some(function (r) { return r.b || r.i || r.u || r.href; }) ? b.r.map(function (r) { var o = { t: r.t }; ["b", "i", "u", "href"].forEach(function (k) { if (r[k] != null) { o[k] = r[k]; } }); return o; }) : null; }
  function campos(s, fn) {
    if (s.type === "cover") { fn([], "kick", s, "campo"); fn([], "sub", s, "campo"); return; }
    if (s.type === "layout") {
      (s.cells || []).forEach(function (c, i) {
        if (!c) { return; } var r = ["cells", i];
        if (c.kind === "text") { fn(r, "eyebrow", c, "campo"); fn(r, "title", c, "campo"); fn(r, "body", c, "cuerpo"); }
        else if (c.kind === "imagetext" || c.kind === "link") { fn(r, "title", c, "campo"); fn(r, "body", c, "cuerpo"); }
        else if (c.kind === "card") { ["front", "back"].forEach(function (f) { if (c[f]) { fn(r.concat(f), "title", c[f], "campo"); fn(r.concat(f), "body", c[f], "cuerpo"); } }); }
        else if (c.kind === "steps") { fn(r, "eyebrow", c, "campo"); fn(r, "title", c, "campo"); fn(r, "sub", c, "campo"); (c.items || []).forEach(function (it, j) { ["title", "body", "dtitle", "lead", "ex"].forEach(function (f) { fn(r.concat("items", j), f, it, f === "title" || f === "dtitle" ? "campo" : "cuerpo"); }); }); }
        else if (c.kind === "infographic") { fn(r, "title", c, "campo"); (c.items || []).forEach(function (it, j) { fn(r.concat("items", j), "title", it, "campo"); fn(r.concat("items", j), "body", it, "cuerpo"); if (it.more) { fn(r.concat("items", j, "more"), "title", it.more, "campo"); fn(r.concat("items", j, "more"), "body", it.more, "cuerpo"); } }); }
      });
      return;
    }
    if (s.type === "content") {
      (s.elements || []).forEach(function (e, i) {
        if (!e || e.kind === "image" || e.kind === "video" || e.kind === "audio") { return; }
        if (Array.isArray(e.paras) && e.paras.length) { e.paras.forEach(function (q, j) { fn(["elements", i, "paras", j], "runs", q, "runs"); }); } else { fn(["elements", i], "text", e, "cuerpo"); }
      });
    }
  }
  function armazon(p) {
    var z = CS.Quiz.zone(p), m = {};
    p.slides.forEach(function (s, i) {
      if (s.type === "result" || (z.a >= 0 && i >= z.a)) { m[i] = "cola"; }
      else if (s.type === "ptintro" || s.type === "itin" || (s.type === "index" && s.fixed) || (s.type === "question" && s.pt)) { m[i] = "cabeza"; }
    });
    return m;
  }
  function bloques(p) {
    var arm = armazon(p), out = [], i = 0;
    while (i < p.slides.length) {
      var s = p.slides[i];
      if (arm[i] === "cola") { i++; continue; }
      if (arm[i] === "cabeza") { var b0 = { tipo: "armazon", si: [] }; while (arm[i] === "cabeza") { b0.si.push(i); i++; } out.push(b0); continue; }
      var b = { tipo: "dia", si: [i], conserva: conserva(s), vacia: vacia(s), claves: [], imgs: [] };
      if (CS.isDec(s)) { b.conserva = true; while (p.slides[i + 1] && typeof p.slides[i + 1].br === "number") { i++; b.si.push(i); } }
      out.push(b); i++;
    }
    return out;
  }
  function imgDe(inv, asset, alt, si, o) {
    if (!asset || !CS.assets.has(asset)) { return; }
    var y = inv.imagenes.filter(function (x) { return x.asset === asset; })[0];
    if (!y) { y = { c: "c" + (inv.imagenes.length + 1), asset: asset, alt: "", si: si, pagina: !!(o && o.pagina), bank: (o && o.bank) || null, cel: (o && o.cel) || null }; inv.imagenes.push(y); }
    if (!y.alt && alt) { y.alt = String(alt).replace(/\s+/g, " ").trim(); }
    return y;
  }
  C.num = function (p, i) { return CS.Branches.num(p, i); };
  C.inventario = function (p) {
    var inv = { lang: CS.cl(p.lang), textos: [], by: Object.create(null), imagenes: [], bloques: bloques(p), titulo: String(p.title || "") };
    var defT = !inv.titulo.trim() || CS.isDfltTitle(inv.titulo) || porDefecto(inv.titulo);
    function add(u) { if (!String(u.texto || "").trim() || porDefecto(u.texto)) { return null; } u.k = "t" + (inv.textos.length + 1); inv.textos.push(u); inv.by[u.k] = u; return u; }
    var first = inv.bloques.filter(function (b) { return b.tipo === "dia" && !b.vacia; })[0];
    var tit = null;
    if (!defT) {
      var s0 = first && p.slides[first.si[0]], rep = false;
      if (s0) { if (pagina(s0)) { rep = parrafos(s0.alt).some(function (t) { return llano(t) === llano(inv.titulo); }); } else { campos(s0, function (r, f, o, tp) { if (tp === "runs" ? llano(o.runs.map(function (x) { return x.text; }).join("")) === llano(inv.titulo) : llano(o[f]) === llano(inv.titulo)) { rep = true; } }); } }
      if (!rep) { tit = add({ tipo: "curso", texto: inv.titulo, bloque: null, rt: null, si: -1 }); }
    }
    inv.tituloClave = tit ? tit.k : null; inv.tituloPorDefecto = defT;
    inv.bloques.forEach(function (b) {
      if (b.tipo !== "dia" || b.vacia) { return; }
      var si = b.si[0], s = p.slides[si];
      function put(u, o0) { if (o0) { u.rt = conEnlace(o0, u.texto, u.rt); } u.bloque = b; u.si = si; u.sid = s.id; var x = add(u); if (x) { b.claves.push(x.k); } }
      if (pagina(s)) {
        if (!b.conserva) { parrafos(s.alt).forEach(function (t) { put({ tipo: "pagina", texto: t, rt: null }); }); }
        if (s.det !== "t" && s.textOnly !== true) { var ip = imgDe(inv, s.bg.asset, s.desc || "", si, { pagina: true }); if (ip) { b.imgs.push(ip.c); } }
      } else if (s.type === "cover" || s.type === "layout" || s.type === "content") {
        campos(s, function (ruta, f, o, tp) {
          var o0 = s.type === "content" ? s.elements[ruta[1]] : null;
          if (tp === "runs") {
            var t = o.runs.map(function (r) { return r.text; }).join("").replace(/\s+/g, " ").trim();
            put({ tipo: "runs", ruta: ruta, campo: "runs", texto: t.replace(VINETA, ""), rt: o.runs.some(function (r) { return r.bold || r.italic; }) && o.runs.some(function (r) { return !r.bold || !r.italic; }) && o.runs.length > 1 ? o.runs.map(function (r) { var q = { t: r.text }; if (r.bold) { q.b = 1; } if (r.italic) { q.i = 1; } return q; }) : null }, o0);
          } else if (tp === "campo") { if (typeof o[f] === "string") { put({ tipo: "campo", ruta: ruta, campo: f, texto: o[f].trim(), rt: runsDe(o[f + "Rt"], 0) }); } }
          else if (typeof o[f] === "string") { o[f].split("\n").forEach(function (l, li, all) { var v = VINETA.test(l); put({ tipo: "linea", ruta: ruta, campo: f, linea: li, texto: l.replace(VINETA, "").trim(), rt: v || !o[f + "Rt"] || o[f + "Rt"].length !== all.length ? null : runsDe(o[f + "Rt"], li) }, o0); }); }
        });
      }
      function im(a, alt, dec, o) { var x = imgDe(inv, a, dec ? "" : alt, si, o); if (x && b.imgs.indexOf(x.c) < 0) { b.imgs.push(x.c); } }
      if (s.type === "cover" && s.img) { im(s.img.asset, s.img.alt, s.img.decorative); }
      if (s.type === "layout") { (s.cells || []).forEach(function (c) { if (!c) { return; } if (c.kind === "image" || c.kind === "imagetext") { im(c.asset, c.alt, c.dec, { bank: c.bank, cel: c.kind === "image" ? c : null }); } if (c.kind === "card") { [c.front, c.back].forEach(function (f) { if (f && f.img) { im(f.img.asset, f.img.alt, f.img.decorative); } }); } }); }
      if (s.type === "content" && !pagina(s)) { (s.elements || []).forEach(function (e) { if (e && e.kind === "image") { im(e.asset, e.alt, false); } }); }
    });
    inv.codigo = hash(inv.textos.map(function (u) { return u.texto; }).join("\u0001") + "\u0002" + inv.imagenes.length).slice(0, 8);
    inv.huellas = inv.textos.map(function (u) { return hash(u.texto).slice(0, 8); });
    inv.sitios = inv.textos.map(function (u) { if (u.tipo === "curso") { return "curso"; } var o = p.slides[u.si], r = [u.sid, u.tipo, u.campo || ""]; (u.ruta || []).forEach(function (q, i, l) { o = o && o[q]; if (u.tipo === "runs" && i === l.length - 1) { return; } r.push(isObj(o) && o.id ? o.id : q); }); return hash(r.join("/")).slice(0, 8); });
    return inv;
  };

  var NOMBRE_IDIOMA = { es: { es: "español", en: "inglés", pt: "portugués de Brasil", fr: "francés" }, en: { es: "Spanish", en: "English", pt: "Brazilian Portuguese", fr: "French" }, fr: { es: "espagnol", en: "anglais", pt: "portugais du Brésil", fr: "français" }, pt: { es: "espanhol", en: "inglês", pt: "português do Brasil", fr: "francês" } };
  function una(s, n) { var t = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return n && t.length > n ? t.slice(0, n - 1).trim() + "…" : t; }
  function contexto(p, s, D, lang) {
    function q(t) { return TXT.q ? TXT.q(lang, t) : "«" + t + "»"; }
    if (s.type === "question") { return "pregunta · " + q(una(s.prompt, 160)); }
    if (s.type === "game") { return s.game + " · " + q(una(s.title, 120)); }
    if (s.type === "index") { return "—"; }
    var n = [];
    if (CS.isDec(s)) { n.push("decision · " + q(una(CS.decOf(s).prompt, 160))); }
    (s.cells || s.elements || []).forEach(function (c) {
      if (!c) { return; }
      if (c.kind === "video") { n.push("video · " + q(una(c.title, 100))); } else if (c.kind === "audio") { n.push("audio · " + q(una(c.title, 100))); }
      else if (c.kind === "quiz") { n.push("pregunta · " + q(una(c.prompt, 160))); } else if (c.kind === "hotspots") { n.push(D.zonas + " · " + (c.points || []).map(function (q) { return una(q.title, 40); }).filter(Boolean).join(", ")); }
      else if (c.kind === "file") { n.push(D.arc + " · " + q(una(c.name, 80))); } else if (c.kind === "link") { n.push(D.enl + " · " + q(una(c.label || c.title, 80))); }
    });
    return n.join(" | ");
  }
  C.COLORES = function () { return CS.THEME_COMBOS.map(function (x) { return x.name; }); };
  C.archivo = function (p, aj, cat) {
    var lang = CS.uiLang(), D = TXT.datos(lang), inv = C.inventario(p), L = CS.cl(p.lang), o = [];
    var ab = CS.Juegos.AB[L];
    var a = { textos: aj.textos, diseno: aj.diseno, publico: una(aj.publico, 300), objetivos: una(aj.objetivos, 600), duracion: una(aj.duracion, 60), idioma: NOMBRE_IDIOMA[lang][L], cod: L, codigo: inv.codigo, alfabeto: ab.indexOf("Ñ") >= 0 ? "A–Z + Ñ" : "A–Z" };
    o.push(TXT.instrucciones(lang, a), "", "---", "", D.datos, "");
    o.push(D.banco);
    (cat && cat.fotos || []).filter(CS.Banco.enFotos).forEach(function (f) { o.push("- `" + f.id + "` · " + una(CS.Banco.txt(f.n, lang), 90) + (f.tr && f.tr[0] === f.id ? " · [conversacion]" : "")); });
    if (!(cat && cat.fotos && cat.fotos.length)) { o.push(D.sinimg); }
    o.push("", D.curso);
    inv.imagenes.forEach(function (x) { o.push("- `" + x.c + "` · " + (x.pagina ? D.pag + (x.alt ? ": " + una(x.alt, 160) : "") : una(x.alt, 160) || D.sinalt) + " (" + D.dpos + " " + C.num(p, x.si) + ")"); });
    if (!inv.imagenes.length) { o.push(D.sinimg); }
    if (aj.diseno === "redisenar") {
      o.push("", D.dis, "- colores: " + C.COLORES().join(" · "), "- letra: " + CS.THEME_TYPES.map(function (x) { return x.name; }).join(" · "), "- esquinas: " + CS.THEME_CORNERS.map(function (x) { return x.name; }).join(" · "),
        "- fondo_curso: Liso · Suave · " + CS.FONDOS.filter(function (f) { return !f.ill; }).map(function (f) { return f.name; }).join(" · "), "- fondo: " + CS.FONDOS.filter(function (f) { return f.ill; }).map(function (f) { return f.name; }).join(" · "));
    }
    o.push("", D.txt);
    o.push(D.org + (TXT.q ? TXT.q(lang, una(inv.titulo, 200)) : "«" + una(inv.titulo, 200) + "»") + (inv.tituloClave ? " → `" + inv.tituloClave + "`" : ""));
    var secs = p.sections || [], lastSec = null;
    inv.bloques.forEach(function (b) {
      if (b.tipo !== "dia" || b.vacia) { return; }
      var s = p.slides[b.si[0]], ctx = b.conserva ? contexto(p, s, D, lang) : "", sec = s.sec && secs.filter(function (x) { return x.id === s.sec; })[0];
      if (sec && sec.id !== lastSec) { lastSec = sec.id; o.push("", "### " + una(sec.name, 80)); }
      if (!b.claves.length && !ctx && !b.conserva) { ctx = "—"; }
      var ya = b.conserva ? [] : (s.cells || []).map(function (c) { return c && { card: "tarjetas", steps: "pasos", infographic: "infografia" }[c.kind]; }).filter(function (x, i, l) { return x && l.indexOf(x) === i; });
      o.push("", D.dia + " " + C.num(p, b.si[0]) + (b.conserva || !b.claves.length ? " (" + D.hecha + (ctx && ctx !== "—" ? ": " + ctx : "") + ")" : ya.length ? " (" + D.ya + ": " + ya.join(", ") + ")" : "") + ":");
      b.claves.forEach(function (k) { o.push("- `" + k + "` · " + una(inv.by[k].texto)); });
    });
    if (!inv.textos.length) { o.push("", D.sin); }
    var fq = CS.Quiz.on(p) ? CS.Quiz.questions(p) : [];
    if (fq.length) { o.push("", D.test); fq.forEach(function (q) { o.push("- " + una(q.prompt, 200)); }); }
    if (p.pretest === true) { o.push("", D.pre); }
    o.push("", "---", "", D.pet, "", String(aj.peticion || "").replace(/\r/g, "").trim(), "");
    return { texto: o.join("\n"), nombre: (llano(p.title).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "lienzoo") + "-" + D.arch + ".md", inv: inv };
  };
  var LS = "lienzoo-crea-ia", mem = null;
  function memoria() { if (mem) { return mem; } try { var v = JSON.parse(window.localStorage.getItem(LS) || "[]"); mem = Array.isArray(v) ? v.filter(function (x) { return isObj(x) && typeof x.c === "string" && Array.isArray(x.h) && x.h.every(function (y) { return typeof y === "string"; }); }).slice(0, 5) : []; } catch (e) { mem = []; } return mem; }
  function pedido(x) { var c = function (v, n) { return typeof v === "string" ? v.slice(0, n) : ""; }; return x ? { textos: x.t === "mejorar" ? "mejorar" : "mantener", diseno: x.d === "redisenar" ? "redisenar" : "mantener", peticion: c(x.p, 4000), publico: c(x.pu, 300), duracion: c(x.du, 300), objetivos: c(x.ob, 600) } : null; }
  C.ajustesDe = function (codigo) { return pedido(memoria().filter(function (x) { return x.c === codigo; })[0]); };
  C.ultimosAjustes = function (inv) { return C.ajustesDe(inv.codigo); };
  C.recordar = function (inv, aj) { var m = memoria().filter(function (x) { return x.c !== inv.codigo; }); aj = aj || {}; m.unshift({ c: inv.codigo, h: inv.huellas, b: inv.sitios, t: aj.textos, d: aj.diseno, p: aj.peticion, pu: aj.publico, du: aj.duracion, ob: aj.objetivos }); mem = m; try { window.localStorage.setItem(LS, JSON.stringify(m.slice(0, 5))); } catch (e) {  } };
  C._olvidar = function () { mem = null; };
  C.firma = function (inv) { return { c: inv.codigo, h: inv.huellas, b: inv.sitios }; };
  function remapa(inv, de) {
    var v = isObj(de) ? de : memoria().filter(function (x) { return x.c === de; })[0]; if (!v || v.c === inv.codigo) { return null; }
    var m = Object.create(null), ed = Object.create(null), usados = Object.create(null), n = 0, b0 = Array.isArray(v.b) && v.b.length === v.h.length ? v.b : null, b1 = inv.sitios, va = v.h.map(function () { return -1; });
    function une(i, j) { va[i] = j; usados[j] = 1; }
    if (b0) { v.h.forEach(function (h, i) { for (var j = 0; j < b1.length; j++) { if (b1[j] === b0[i] && inv.huellas[j] === h && !usados[j]) { une(i, j); return; } } }); }
    v.h.forEach(function (h, i) { if (va[i] >= 0) { return; } for (var j = 0; j < inv.huellas.length; j++) { if (inv.huellas[j] === h && !usados[j]) { une(i, j); return; } } });
    if (b0) { v.h.forEach(function (h, i) {
      if (va[i] >= 0) { return; } var viejos = b0.filter(function (b, k) { return b === b0[i] && va[k] < 0; }).length, libres = b1.map(function (b, j) { return b === b0[i] && !usados[j] ? j : -1; }).filter(function (j) { return j >= 0; });
      if (viejos === 1 && libres.length === 1) { ed["t" + (i + 1)] = 1; n++; une(i, libres[0]); }
    }); }
    va.forEach(function (j, i) { if (j < 0) { n++; } m["t" + (i + 1)] = j >= 0 ? "t" + (j + 1) : null; });
    return { mapa: m, editados: ed, cambiados: n };
  }
  C.remapa = remapa;
  C.recuerda = function (codigo) { return memoria().some(function (x) { return x.c === codigo; }); };
  C.encadena = function (a, b) {
    if (!a || !b) { return a || b; } var m = Object.create(null), ed = Object.create(null), n = 0;
    Object.keys(a.mapa).forEach(function (k) { var q = a.mapa[k]; m[k] = q && b.mapa[q] || null; if (m[k] && (a.editados[k] || b.editados[q])) { ed[k] = 1; } if (!m[k] || ed[k]) { n++; } });
    return { mapa: m, editados: ed, cambiados: n };
  };

  var HONDO = 64, GASTO = 4e7;
  function bloquesCodigo(s) {
    var out = [], i = 0, a, n;
    while ((a = s.indexOf("```", i)) >= 0 && (n = s.indexOf("\n", a)) >= 0 && out.length < 400) {
      var rx = /(?:^|\n)[ \t]{0,40}```/g; rx.lastIndex = n; var end = rx.exec(s);
      out.push(end ? s.slice(n + 1, Math.max(n + 1, end.index)).replace(/\r$/, "") : s.slice(n + 1));
      if (!end) { break; }
      i = end.index + end[0].length;
    }
    return out;
  }
  function recorre(s, a) {
    var pila = [], i = a, n = s.length, cortes = [], clave = null, ult = null;
    while (i < n) {
      var c = s[i];
      if (c === '"') {
        var j = i + 1; while (j < n && s[j] !== '"') { j += s[j] === "\\" ? 2 : 1; }
        if (j >= n) { return { fin: -1, pila: pila, cortes: cortes }; }
        ult = s.slice(i + 1, j); i = j + 1; continue;
      }
      if (c === ":") { clave = ult; }
      else if (c === "{" || c === "[") { pila.push({ c: c, k: clave }); clave = null; if (pila.length > HONDO) { return { fin: -2, en: i, pila: pila, cortes: cortes }; } }
      else if (c === "}" || c === "]") {
        var t = pila.pop(); if (!t || (t.c === "{") !== (c === "}")) { return { fin: -2, en: i, pila: pila, cortes: cortes }; }
        if (!pila.length) { return { fin: i + 1, cortes: cortes }; }
        var pa = pila[pila.length - 1];
        if (c === "}" && pa.c === "[" && ((pa.k === "diapositivas" && pila.length >= 4 && pila.length <= 5) || (pa.k === "preguntas" && pila.length >= 3 && pila.length <= 4))) { cortes.push({ p: i + 1, pila: pila.map(function (x) { return x.c; }) }); }
        clave = null;
      } else if (c === ",") { clave = null; }
      i++;
    }
    return { fin: -1, pila: pila, cortes: cortes };
  }
  function remienda(t) {
    var o = "", i = 0, n = t.length;
    while (i < n) {
      var c = t[i];
      if (c === '"') { var j = i + 1, s = '"'; while (j < n && t[j] !== '"') { if (t[j] === "\\") { s += t[j] + (t[j + 1] || ""); j += 2; continue; } s += t[j] === "\n" ? "\\n" : t[j] === "\r" ? "" : t[j] === "\t" ? " " : t[j]; j++; } o += s + '"'; i = j + 1; continue; }
      if (c === ",") { var r = /^,\s*([}\]])/.exec(t.slice(i, i + 200)); if (r) { i += r[0].length - 1; continue; } }
      o += c === " " || c === "﻿" ? " " : c; i++;
    }
    return o;
  }
  function intenta(t) {
    try { return { v: JSON.parse(t) }; } catch (e1) {  }
    try { return { v: JSON.parse(remienda(t)), remendado: true }; } catch (e2) {  }
    var q = t.replace(/[“”„]/g, '"').replace(/[‘’](?=\s*[:,\]}])/g, "'");
    if (q !== t) { try { return { v: JSON.parse(remienda(q)), remendado: true }; } catch (e3) {  } }
    try { JSON.parse(t); } catch (e) { var m = /position (\d+)/.exec(e.message); return { e: e, pos: m ? +m[1] : null }; }
    return { e: new Error("?") };
  }
  function piezaEn(t, pos) { var s = t.slice(0, pos == null ? t.length : pos), n = 0, tp = "", m, rx = /"tipo"\s*:\s*"([^"]{1,30})"/g; while ((m = rx.exec(s))) { n++; tp = m[1]; } return { n: n, tipo: /^[a-z]{2,20}$/i.test(tp) ? tp : "" }; }
  function esNuestro(o) { return isObj(o) && (has(o, "lienzoo_crea") || (Array.isArray(o.secciones) && (has(o, "curso") || has(o, "parte") || has(o, "test_final")))); }
  function leeTexto(s) {
    var cand = bloquesCodigo(s), out = { partes: [], cortada: false, mal: null, hayJson: false };
    if (!cand.length || !cand.some(function (x) { return x.indexOf("{") >= 0; })) { cand = [s]; }
    cand.forEach(function (t) {
      var a = 0, gasto = 0, ultK = ["lienzoo_crea", "secciones", "diapositivas", "curso"].reduce(function (m, k) { return Math.max(m, t.lastIndexOf('"' + k + '"')); }, -1);
      while ((a = t.indexOf("{", a)) >= 0) {
        if (gasto > GASTO) { if (ultK > a) { out.hayJson = true; out.mal = { motivo: "json", n: 0, tipo: "" }; } return; }
        var r = recorre(t, a); gasto += 200 + (r.fin > 0 ? r.fin - a : r.en ? r.en - a : t.length - a);
        if (r.fin > 0) {
          var x = intenta(t.slice(a, r.fin));
          if (x.v !== undefined) { if (esNuestro(x.v)) { out.partes.push(x.v); out.hayJson = true; } else if (isObj(x.v)) { out.otro = true; if (ultK > a && ultK < r.fin) { a++; continue; } } a = r.fin; continue; }
          if (/"(lienzoo_crea|secciones|diapositivas)"/.test(t.slice(a, r.fin))) { out.hayJson = true; out.mal = Object.assign({ motivo: "json" }, piezaEn(t.slice(a, r.fin), x.pos)); a = r.fin; continue; }
          a++; continue;
        }
        if (ultK < a) { a++; continue; }
        var resto = t.slice(a);
        out.hayJson = true;
        if (r.fin === -2) { out.mal = Object.assign({ motivo: "json" }, piezaEn(resto, r.en - a)); return; }
        var cor = r.cortes[r.cortes.length - 1]; out.cortada = true; out.resto = resto;
        if (cor) { var cierre = cor.pila.slice().reverse().map(function (c) { return c === "{" ? "}" : "]"; }).join(""), y = intenta(t.slice(a, cor.p) + cierre); if (y.v !== undefined && esNuestro(y.v)) { y.v.__cortada = true; out.partes.push(y.v); } }
        var cola = cor ? t.slice(cor.p) : resto, me = /\{\s*"(?:tipo|modo|enunciado)"\s*:/.exec(cola); if (me) { out.media = cola.slice(me.index).replace(/\s+/g, ""); }
        return;
      }
    });
    return out;
  }
  C.leer = function (trozos) {
    var tx = arr(trozos).map(function (t) { return String(t == null ? "" : t).replace(/^﻿/, ""); }).filter(function (t) { return t.trim(); });
    if (!tx.length) { return { error: "vacio" }; }
    if (tx.reduce(function (a, t) { return a + t.length; }, 0) > MAX_INPUT) { return { error: "grande" }; }
    var rs = tx.map(leeTexto);
    if (tx.length > 1 && rs.some(function (r) { return r.cortada; })) {
      var qt = function (t) { var b = bloquesCodigo(t); return (b.length ? b.join("") : t).replace(/^[\r\n]+|[\r\n]+$/g, ""); };
      var u = leeTexto(tx.map(qt).join(""));
      if (u.partes.length && !u.cortada && !u.mal) { rs = [u]; }
    }
    var partes = [], cortada = false, mal = null, hay = false, otro = false;
    rs.forEach(function (r) { r.partes.forEach(function (x) { partes.push(x); }); if (r.mal) { mal = r.mal; } hay = hay || r.hayJson; otro = otro || r.otro; });
    if (mal) { return { error: "json", n: mal.n, tipo: mal.tipo }; }
    cortada = rs.length > 0 && rs[rs.length - 1].cortada;
    if (!partes.length) { return cortada ? { cortada: true, partes: [], obj: null } : { error: hay || otro ? "otro" : "nojson" }; }
    if (partes.some(function (x) { return has(x, "lienzoo_crea") && x.lienzoo_crea !== 1 && x.lienzoo_crea !== "1"; })) { return { error: "version" }; }
    var lista = [], lect = { otra: false, repes: 0, duda: false, medias: 0 }; function num(x) { var n = +x.parte; return n >= 1 && n < 100 ? n : 0; }
    function empieza(x) { return num(x) < 2 && isObj(x.curso) && (x.curso.titulo != null || isObj(x.curso.portada)); }
    function entera(l) { return l.length && empieza(l[0]) && l.every(function (x, i) { return !x.__cortada && (i ? num(x) === i + 1 : true); }) && l[l.length - 1].ultima !== false; }
    partes.forEach(function (x) {
      if (empieza(x) && entera(lista)) { lista = [x]; lect.otra = true; return; }
      var fuera = false, sitio = -1;
      lista = lista.filter(function (y, i) {
        if (fuera) { return true; }
        if ((num(x) && num(y) && num(x) !== num(y)) || (num(x) > 1 && !num(y))) { lect.repes += solapa(y, x); return true; }
        if (otraVez(y, x, true) && (cuantas(x) < cuantas(y) || x.__cortada || !y.__cortada)) { fuera = lect.otra = true; return true; }
        if (otraVez(x, y, !empieza(x))) { ["curso", "codigo"].forEach(function (k) { if (x[k] == null && y[k] != null) { x[k] = y[k]; } }); lect.otra = true; if (sitio < 0) { sitio = i; } return false; }
        if ((num(x) && num(x) === num(y)) || (empieza(x) && empieza(y))) { lect.duda = true; }
        lect.repes += solapa(y, x); return true;
      });
      if (!fuera) { if (sitio >= 0) { lista.splice(sitio, 0, x); } else { lista.push(x); } }
    });
    if (iguales(lista)) { lect.duda = true; }
    rs.forEach(function (r, i) {
      if (!r.media || (r.partes.length && lista.indexOf(r.partes[r.partes.length - 1]) < 0) || i === rs.length - 1 && r.cortada) { return; } var suyas = r.partes;
      if (!lista.some(function (x) { return suyas.indexOf(x) < 0 && listas(x).some(function (l) { return l.l.some(function (d) { return JSON.stringify(d).replace(/\s+/g, "").indexOf(r.media) === 0; }); }); })) { lect.medias++; }
    });
    lista = lista.map(function (x, i) { return { x: x, n: num(x) || 100, i: i }; }).sort(function (a, b) { return a.n - b.n || a.i - b.i; }).map(function (y) { return y.x; });
    var ord = lista.map(num).filter(function (n, i, l) { return n && l.indexOf(n) === i; });
    var obj = une(lista); obj.lect = lect; var ultima = lista[lista.length - 1];
    var falta = ord.length && ord.some(function (n, i) { return n !== i + 1; });
    return { obj: obj, partes: lista, cortada: cortada, incompleta: !cortada && (lista.some(function (x) { return x.ultima === false; }) && ultima.ultima !== true || falta), n: lista.length };
  };
  function listas(x) { var l = [], n = 0; function pon(b, v) { if (Array.isArray(v) && v.length) { l.push({ b: b, l: v }); } } [x, isObj(x.curso) ? x.curso : {}].forEach(function (o) { arr(o.secciones).forEach(function (s) { if (isObj(s)) { pon("s:" + (typeof s.id === "string" && s.id ? s.id : "#" + n), s.diapositivas); n++; } }); pon("d", o.diapositivas); ["pretest", "test_final"].forEach(function (k) { pon(k, Array.isArray(o[k]) ? o[k] : isObj(o[k]) ? o[k].preguntas : null); }); }); return l; }
  function canon(v) { return Array.isArray(v) ? "[" + v.map(canon).join() + "]" : isObj(v) ? "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(v[k]); }).join() + "}" : JSON.stringify(v); }
  function cuantas(x) { return listas(x).reduce(function (a, l) { return a + l.l.length; }, 0); }
  function otraVez(x, y, todas) { var lx = listas(x), ly = listas(y), ig = 0; if (!ly.length) { return isObj(y.curso) && isObj(x.curso) && !!y.__cortada; } return ly.every(function (b) { var c = lx.filter(function (z) { return z.b === b.b; })[0]; return !!c && c.l.length >= b.l.length && b.l.every(function (d, i) { if (canon(d) === canon(c.l[i])) { ig++; } return true; }); }) && (todas ? ig === cuantas(y) : ig > 0); }
  function solapa(y, x) { var q = 0; listas(x).forEach(function (b) { var a = listas(y).filter(function (z) { return z.b === b.b; })[0]; if (!a) { return; } var ca = a.l.map(canon), cb = b.l.map(canon); for (var m = Math.min(ca.length, cb.length); m > 0; m--) { if (ca.slice(-m).join("\u0001") === cb.slice(0, m).join("\u0001")) { b.l.splice(0, m); q += m; return; } } }); return q; }
  function iguales(l) { var v = Object.create(null), hay = false; l.forEach(function (x, i) { listas(x).forEach(function (b) { b.l.forEach(function (d) { var c = b.b + canon(d); if (v[c] != null && v[c] !== i) { hay = true; } v[c] = i; }); }); }); return hay; }
  function une(l) {
    var o = { curso: null, secciones: [], pretest: null, test_final: null, sin_usar: [], dudas: [], codigo: null, partes: l, izado: false }, by = Object.create(null);
    l.forEach(function (x) {
      if (isObj(x.curso)) { ["secciones", "diapositivas", "pretest", "test_final", "sin_usar", "dudas"].forEach(function (k) { if (!has(x.curso, k) || !(x[k] == null || (Array.isArray(x[k]) && !x[k].length))) { return; } var v = x.curso[k]; if (v == null || (Array.isArray(v) && !v.length)) { return; } x[k] = v; if (k !== "sin_usar" && k !== "dudas") { o.izado = true; } }); }
      if (isObj(x.curso) && !o.curso) { o.curso = x.curso; }
      if (typeof x.codigo === "string" && !o.codigo) { o.codigo = x.codigo.slice(0, 20); }
      arr(x.secciones).forEach(function (s) {
        if (!isObj(s)) { return; }
        var id = typeof s.id === "string" ? s.id : "", d = arr(s.diapositivas);
        if (id && by[id]) { by[id].diapositivas = by[id].diapositivas.concat(d); if (by[id].nombre == null) { by[id].nombre = s.nombre; } return; }
        var y = { id: id, nombre: s.nombre, diapositivas: d }; if (id) { by[id] = y; } o.secciones.push(y);
      });
      if (arr(x.diapositivas).length) { o.secciones.push({ id: "", nombre: null, diapositivas: x.diapositivas }); }
      ["pretest", "test_final"].forEach(function (k) { if (isObj(x[k]) || Array.isArray(x[k])) { var v = Array.isArray(x[k]) ? { preguntas: x[k] } : x[k]; if (!o[k]) { o[k] = v; } else { o[k] = Object.assign({}, o[k], { preguntas: arr(o[k].preguntas).concat(arr(v.preguntas)) }); } } });
      o.sin_usar = o.sin_usar.concat(arr(x.sin_usar)); o.dudas = o.dudas.concat(arr(x.dudas));
    });
    return o;
  }

  var TIPOS = { contenido: 1, tarjetas: 1, pasos: 1, infografia: 1, pregunta: 1, decision: 1, rosco: 1, concurso: 1, desliza: 1, conversacion: 1 };
  var OTROS = { tarjeta: "tarjetas", content: "contenido", texto: "contenido", cards: "tarjetas", flashcards: "tarjetas", paso: "pasos", steps: "pasos", infographic: "infografia", question: "pregunta", test: "pregunta", swipe: "desliza", quiz: "pregunta", "rosco de palabras": "rosco", conversation: "conversacion", dialogo: "conversacion", conversa: "conversacion", dialogue: "conversacion" };
  var FINES = { buena: "b", bien: "b", good: "b", bonne: "b", boa: "b", mejorable: "m", "could be better": "m", "a ameliorer": "m", "pode melhorar": "m", mala: "x", mal: "x", poor: "x", bad: "x", mauvaise: "x", ruim: "x", ma: "x" };
  var MODOS = { unica: "unica", multiple: "multiple", vf: "vf", huecos: "huecos", ordenar: "ordenar", relacionar: "relacionar", single: "unica", "una": "unica", "verdadero falso": "vf", "verdadero o falso": "vf", truefalse: "vf", hueco: "huecos", orden: "ordenar" };
  var ESTILOS = { "paneles horizontales": "hpanels", "paneles verticales": "vpanels", piramide: "pyramid", sectores: "sectors", "linea de tiempo": "timeline", puzle: "puzzle", puzzle: "puzzle", camino: "path" };
  var PORTADAS = { "imagen completa": "full", "imagen lateral": "side", tema: "theme", centrada: "center", banda: "band", tarjeta: "card" };
  var DISPOS = { texto: "texto", "imagen izquierda": "izq", "imagen derecha": "der", "imagen arriba": "arr", columnas: "col" };
  C.IDENT = { contenido: 1, tarjetas: 1, pasos: 1, infografia: 1, portada: 1 };
  var MAX_TEXTO = 20000, MAX_LISTA = 200;
  function quitaPares(t, abre, cierra) { var o = "", i = 0, m; abre.lastIndex = 0; while ((m = abre.exec(t))) { var c = cierra(m); c.lastIndex = m.index + m[0].length; var f = c.exec(t); if (!f) { break; } o += t.slice(i, m.index); i = abre.lastIndex = f.index + f[0].length; } return o + t.slice(i); }
  var TAG = /<\/?[a-z][a-z0-9-]*(?:[\s\/][^<>]{0,400})?>/gi, URLS = /\b(?:https?|ftp|file|javascript|vbscript|data|blob):[^\s"'<>)\]]*|\bwww\.[^\s"'<>)\]]+/gi;
  function sinPunto(u) { return u.replace(/[.,;:!?]+$/, ""); }
  function limpiaTexto(s, st, orig) {
    var suyas = orig ? (String(orig).match(URLS) || []).filter(function (u) { return /^(https?:|www\.)/i.test(u); }).map(sinPunto) : [];
    s = String(s); if (s.length > MAX_TEXTO) { s = s.slice(0, MAX_TEXTO); if (st) { st.largos = (st.largos || 0) + 1; } }
    var t = CS.noIso(s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g, " "), a = t;
    for (var i = 0; i < 5 && t.indexOf("<") >= 0; i++) { var t1 = t; t = quitaPares(t, /<!--/g, function () { return /-->/g; }); ["script", "style"].forEach(function (n) { t = quitaPares(t, new RegExp("<" + n + "\\b", "gi"), function () { return new RegExp("</" + n + "\\s{0,20}>", "gi"); }); }); t = t.replace(/<br\s{0,20}\/?>/gi, "\n").replace(TAG, ""); if (t === t1) { break; } }
    t = t.replace(/!?\[([^\[\]\n]{1,200})\]\(([^()\s]{1,500})\)/g, "$1").replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/__([^_\n]+)__/g, "$1").replace(/`([^`\n]+)`/g, "$1").replace(/^#{1,6}\s+/gm, "");
    t = t.replace(URLS, function (u) { if (suyas.indexOf(sinPunto(u)) >= 0) { return u; } if (st) { st.enlaces++; } return ""; });
    if (st && t !== a) { st.limpios++; }
    return t.replace(/[  ]{2,}/g, " ").replace(/ *\n */g, "\n").replace(/\n{2,}/g, "\n").trim();
  }
  C.limpiaTexto = limpiaTexto;
  function esOriginal(v, orig) { return !!orig && igualTexto(CS.noIso(v), CS.noIso(orig)); }
  var PAL = new Map(); function palabras(t) { var v = PAL.get(t); if (!v) { if (PAL.size > 5000) { PAL.clear(); } v = llano(t).split(" "); PAL.set(t, v); } return v; }
  function parecido(nuevo, orig) {
    if (nuevo.length > orig.length * 4 + 200) { return 0; } var a = palabras(orig), b = palabras(nuevo); if (a.length < 4 || b.length < 3 || a.length > 400 || b.length > a.length * 2.5) { return 0; }
    var sb = Object.create(null), com = 0; b.forEach(function (w) { sb[w] = 1; }); a.forEach(function (w) { if (sb[w]) { com++; } }); if (com < a.length * 0.8) { return com / a.length * 0.99; }
    var prev = new Array(b.length + 1).fill(0);
    for (var i = 1; i <= a.length; i++) { var cur = [0]; for (var j = 1; j <= b.length; j++) { cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); } prev = cur; }
    return prev[b.length] / a.length;
  }
  C.parecido = parecido;

  var UNA_K = "[`\"«“]?\\bt\\d{1,4}\\b[`\"»”]?", ENTRE = "\\s*(?:,\\s*(?:y|e|and|et|o|or|ou)\\s|[,;/&+–—-]|\\.\\.\\.|…|\\b(?:y|e|and|et|o|or|ou|a|al|to|à|au|até|ao)\\b)\\s*", SERIE = new RegExp(UNA_K + "(?:" + ENTRE + UNA_K + ")*", "gi");
  function recorta(t, n) { if (t.length <= n) { return t; } var c = t.slice(0, n), e = c.replace(/\s+\S*$/, ""); return (e || c) + "…"; }
  C.sinClaves = function (t, inv, clave) {
    var lang = CS.uiLang(); if (!TXT.t || !/\bt\d/i.test(t)) { return t; }
    var o = t.replace(SERIE, function (m, en) {
      var ks = [], ult = 0, mal = 0; m.replace(/([^t\d]*)\bt(\d{1,4})\b/gi, function (_, sep, d) { var n = +d, r = ult && /[–—-]|\.\.\.|…|\b(?:a|al|to|à|au|até|ao)\b/.test(sep) && n > ult && n - ult < 500; for (var i = r ? ult + 1 : n; i <= n; i++) { var k = clave ? clave("t" + i) : "t" + i; if (k && inv.by[k]) { if (ks.indexOf(k) < 0) { ks.push(k); } } else { mal++; } } ult = n; return ""; });
      if (!/\bt\d/.test(m) && (/^\s*(?:(?:de|del|of|du|d’|d'|em|en|in)\s+)?[\/.'’-]?\s*(?:19|20)?\d{2}\b/i.test(t.slice(en + m.length)) || /(?:trimestres?|quarters?|\bQ)\s*\(?$/i.test(t.slice(0, en)))) { return m; }
      if (!ks.length && /\bT\d/.test(m)) { return m; }
      var par = t[en - 1] === "(" && t[en + m.length] === ")", c = ks.slice(0, ks.length > 3 ? 2 : 3).map(function (k) { return inv.by[k].texto.replace(/[«»“”"]/g, "").replace(/\s+/g, " ").trim(); });
      if (!ks.length || par && c.every(function (x) { return llano(t.slice(0, en)).indexOf(llano(x)) >= 0; })) { return par ? "\u0001" : TXT.t(lang, "unTx", { n: mal || 1 }); }
      var cit = c.map(function (x) { return TXT.q(lang, x.length > 44 ? x.slice(0, x.lastIndexOf(" ", 42) > 20 ? x.lastIndexOf(" ", 42) : 42).replace(/[\s.,;:]+$/, "") + "…" : x.replace(/[.]+$/, "")); }), mas = ks.length - c.length;
      return cit.length === 1 && !mas ? cit[0] : mas ? TXT.t(lang, "yMas", { t: cit.join(", "), n: mas }) : TXT.t(lang, "yY", { t: cit.slice(0, -1).join(", "), u: cit[cit.length - 1] });
    });
    return o.replace(/\s*\(\u0001\)/g, "").replace(/\u0001/g, "");
  };

  C.arreglar = function (obj, inv, aj, vinculo) {
    var lang = CS.cl(inv.lang || "es"), st = { enlaces: 0, limpios: 0 }, hecho = {}, malas = [], gid = 0, quitadas = [], vistos = new Set(), avisadas = new Set(), viejas = 0, lim = { curso: {}, portada: null, secciones: [], pretest: null, test: null, sin_usar: [], dudas: [], diseno: false };
    var rm = vinculo || remapa(inv, obj.codigo); if (rm) { lim.remapa = rm.cambiados; }
    if (obj.codigo && obj.codigo !== inv.codigo && !rm) { lim.codigoOtro = true; } if (!obj.codigo) { lim.sinCodigo = true; }
    var CODIGOS = /^(tipo|modo|disposicion|estilo|diseno|forma|dificultad|colores|letra|esquinas|fondo_curso|fondo|id|seccion|idioma|codigo|banco|buscar|correcta|lado|instruccion|instrucciones|lienzoo_crea|url|src|dudas|sin_usar|niveles|duracion|parte|ultima|foto|final)$/;
    function huella1(t) { return llano(t); }
    var marcados = inv.textos.filter(function (u) { return !igualTexto(limpiaTexto(u.texto, null, u.texto), u.texto); });
    function sinRecogerDe(raices) {
      var hay = Object.create(null), crudas = [], piezas = 0, nodos = 0, ya = new Set();
      function suma(t) { String(t).split("\n").forEach(function (l) { var h = huella1(l); if (h) { hay[h] = (hay[h] || 0) + 1; } }); }
      (function ve(v, k) { if (typeof v === "string") { if (!/^(tipo|modo|id|estilo|dispo|banco|curso|buscar|seccion|l|forma|fondo)$/.test(k)) { suma(v); } } else if (Array.isArray(v)) { if (k === "distractores") { suma(v.join(" ")); } else { v.forEach(function (x) { ve(x, k); }); } } else if (isObj(v)) { if (has(v, "k") && typeof v.k === "string") { suma(inv.by[v.k].texto); } else { Object.keys(v).forEach(function (q) { if (q !== "de") { ve(v[q], q); } }); } } })([lim.curso.titulo, lim.portada, lim.secciones, lim.pretest, lim.test], "");
      function hoja(t, vista, suave, tal, orig) { (tal ? String(t) : limpiaTexto(t, null, orig)).split("\n").forEach(function (l) { var h = huella1(l); if (h) { crudas.push({ h: h, t: l, vista: vista, suave: suave }); } }); }
      (function ve(v, k, vista, suave) {
        if (nodos++ > 400000) { return; } if (v && typeof v === "object") { if (ya.has(v)) { return; } ya.add(v); }
        if (typeof v === "string") { if (!CODIGOS.test(k) && k !== "curso" && k !== "imagen") { hoja(v, vista, suave, !!hay[huella1(v)] && marcados.some(function (u) { return esOriginal(v, u.texto); })); } return; }
        if (Array.isArray(v)) { if ((k === "alternativas" || k === "distractores") && v.every(function (x) { return typeof x !== "object"; })) { hoja(v.join(" ").replace(/,/g, " "), vista, suave); return; } v.forEach(function (x) { ve(x, k, vista, suave); }); return; }
        if (!isObj(v) || avisadas.has(v)) { return; }
        if (has(v, "k") && (typeof v.k === "string" || typeof v.k === "number") && Object.keys(v).length < 3) { var q = clave(v.k); if (q && q !== "?" && inv.by[q]) { hoja(inv.by[q].texto, vista, suave, true); } return; }
        if (has(v, "n") && has(v, "de") && typeof v.n === "string") { var d = clave(v.de), ori = d && inv.by[d] ? inv.by[d].texto : "", tal = !!ori && (!!(rm && rm.editados[String(v.de).replace(/[`\s]/g, "").toLowerCase()]) || esOriginal(v.n, ori) || igualTexto(limpiaTexto(v.n, null, ori), limpiaTexto(ori, null, ori))); hoja(tal ? ori : ori ? v.n.replace(/\n/g, " ") : v.n, vista, suave, tal, ori); return; }
        var tp = typeof v.tipo === "string" ? llano(v.tipo) : "";
        if (!vistos.has(v) && (k === "diapositivas" || k === "preguntas" || (tp && (has(TIPOS, tp) || has(OTROS, tp) || has(MODOS, tp))))) { piezas++; return; }
        var s = k === "curso" || k === "portada" || k === "secciones", w = vista || vistos.has(v);
        Object.keys(v).forEach(function (f) { if (f === "opciones" && vistos.has(v) && MODOS[llano(v.modo)] === "vf" && arr(v.opciones).every(function (o) { return /^(verdadero|falso|true|false|vrai|faux|verdadeiro)$/i.test(String(isObj(o) ? o.texto : o).trim()); })) { return; } if (CODIGOS.test(f) && typeof v[f] !== "object" || f === "dudas" || f === "sin_usar" || f === "instruccion") { return; } ve(v[f], f, w, s && typeof v[f] !== "object" || (s && (f === "titulo" || f === "subtitulo" || f === "antetitulo" || f === "nombre" || f === "portada" || f === "imagen")) || suave && k === "imagen"); });
      })(raices, "", false, false);
      var gasta = Object.create(null), fuera = [];
      crudas.filter(function (c) { return c.suave; }).forEach(function (c) { if (!hay[c.h]) { fuera.push(c); } });
      [true, false].forEach(function (vi) { crudas.forEach(function (c) { if (c.suave || c.vista !== vi) { return; } gasta[c.h] = (gasta[c.h] || 0) + 1; if (gasta[c.h] > (hay[c.h] || 0)) { fuera.push(c); } }); });
      return { piezas: piezas, textos: fuera.map(function (c) { return una(c.t, 140); }) };
    }
    function ok(c) { hecho[c] = (hecho[c] || 0) + 1; }
    function clave(v) { var m = /^\s*`?\s*(t\d{1,4})\s*`?\s*$/i.exec(String(v)); if (!m) { return null; } var k = m[1].toLowerCase(); if (rm) { if (!(k in rm.mapa)) { return null; } k = rm.mapa[k]; if (!k) { return "?"; } } return k; }
    function T(v, id) {
      if (v == null || typeof v === "boolean") { return ""; }
      if (typeof v === "number") { return String(v); }
      if (typeof v === "string") {
        var t = limpiaTexto(v, st); if (/^t\d{1,4}$/.test(t) && inv.by[clave(t)]) { return { k: clave(t) }; }
        if (id && t) { var ig = inv.textos.filter(function (u) { return igualTexto(u.texto, t); })[0] || marcados.filter(function (u) { return esOriginal(v, u.texto); })[0]; if (ig) { return { k: ig.k }; } }
        return t;
      }
      if (Array.isArray(v)) { return v.length === 1 ? T(v[0], id) : v.map(function (x) { var y = T(x, id); return typeof y === "string" ? y : y.k && inv.by[y.k] ? inv.by[y.k].texto : y.n || ""; }).filter(Boolean).join("\n"); }
      if (has(v, "k")) { var k = clave(v.k); if (k === "?") { return ""; } if (!k || !inv.by[k]) { malas.push(String(v.k).slice(0, 12)); return ""; } return { k: k }; }
      if (has(v, "n")) {
        var de = has(v, "de") ? clave(v.de) : null; if (de === "?") { de = null; } var n = typeof v.n === "string" ? limpiaTexto(v.n, st, de && inv.by[de] ? inv.by[de].texto : "") : "";
        if (de && rm && rm.editados[String(v.de).replace(/[`\s]/g, "").toLowerCase()]) { viejas++; return { k: de }; }
        if (de && !inv.by[de]) { malas.push(String(v.de).slice(0, 12)); de = null; }
        if (!de) { return n; }
        var or = inv.by[de].texto; if (!n || esOriginal(v.n, or) || igualTexto(n, limpiaTexto(or, null, or))) { return { k: de }; }
        return { n: n.replace(/\n/g, " "), de: de };
      }
      if (typeof v.texto === "string") { return T(v.texto, id); }
      return "";
    }
    function lista(v, id) { var o = [], l = arr(v); if (l.length > MAX_LISTA) { st.largos = (st.largos || 0) + l.length - MAX_LISTA; l = l.slice(0, MAX_LISTA); } l.forEach(function (x) { if (isObj(x) && !has(x, "k") && !has(x, "n") && (has(x, "titulo") || has(x, "texto"))) { if (x.texto != null && x.titulo != null) { var t0 = T(x.titulo, id); if (t0) { o.push(t0); } } x = x.texto != null ? x.texto : x.titulo; } var t = T(x, id); if (typeof t === "string" && t.indexOf("\n") >= 0) { t.split("\n").forEach(function (l) { if (l.trim()) { o.push(l.replace(VINETA, "").trim()); } }); } else if (t) { o.push(typeof t === "string" ? t.replace(VINETA, "") : t); } }); return o; }
    function img(v) {
      if (typeof v === "string") { v = /^c\d{1,4}$/.test(v) ? { curso: v } : CS.Banco.photo(v) ? { banco: v } : /^[a-z]+:|\/\//i.test(v) ? { mala: 1 } : { buscar: v }; }
      if (!isObj(v)) { return null; }
      var alt = una(limpiaTexto(typeof v.alt === "string" ? v.alt : isObj(v.alt) ? textoDe(T(v.alt), inv) : "", st), 500), o = { id: "g" + (++gid), alt: alt }; if (v.decorativa === true) { o.dec = true; }
      if (typeof v.banco === "string" && CS.Banco.photo(v.banco.trim())) { o.banco = v.banco.trim(); if (!alt && !o.dec) { o.alt = CS.Banco.txt(CS.Banco.photo(o.banco).d, lang); if (o.alt) { ok("alt"); } } return o; }
      var c = typeof v.curso === "string" && inv.imagenes.filter(function (x) { return x.c === v.curso.trim().toLowerCase(); })[0];
      if (c) { o.curso = c.c; if (!alt && !o.dec && c.alt) { o.alt = c.alt; ok("alt"); } return o; }
      o.buscar = una(limpiaTexto(typeof v.buscar === "string" ? v.buscar : "", null), 100) || alt;
      if (typeof v.banco === "string" || typeof v.curso === "string" || v.mala || v.url || v.src) { o.inventada = true; }
      return o.buscar ? o : null;
    }
    function correctaDe(v, n, ops) {
      if (typeof v === "number" && v >= 0 && v < n) { return v; }
      if (typeof v !== "string") { return -1; } var t = v.trim();
      if (/^[a-h]\)?$/i.test(t)) { var i = t.toUpperCase().charCodeAt(0) - 65; return i < n ? i : -1; }
      return ops.findIndex(function (o) { return llano(textoDe(o, inv)) === llano(t); });
    }
    function pregunta(x, sinTipo) {
      vistos.add(x);
      var q = { tipo: "pregunta", modo: null, enunciado: T(x.enunciado != null ? x.enunciado : x.pregunta), bien: T(x.bien), mal: T(x.mal), imagen: img(x.imagen) };
      var m = typeof x.modo === "string" ? MODOS[llano(x.modo)] : null, ops = arr(x.opciones).filter(function (o) { return o != null; });
      if (sinTipo) { ok("tipo"); }
      if (!m) {
        ok("modo");
        m = typeof x.texto === "string" && /\[[^\[\]]+\]/.test(x.texto) ? "huecos" : arr(x.parejas).length ? "relacionar" : arr(x.elementos).length ? "ordenar" : !ops.length && (typeof x.correcta === "boolean" || /^(verdadero|falso|true|false|v|f)$/i.test(String(x.correcta))) ? "vf" : ops.filter(function (o) { return o && o.correcta === true; }).length > 1 ? "multiple" : "unica";
      }
      q.modo = m;
      if (!q.enunciado && x.instruccion) { q.enunciado = T(x.instruccion); if (q.enunciado) { ok("enunciado"); } }
      if (!q.enunciado && x.titulo) { q.enunciado = T(x.titulo); if (q.enunciado) { ok("enunciado"); } }
      if (!q.enunciado && (m === "huecos" || m === "ordenar" || m === "relacionar")) { q.enunciado = window.LzCursoTextos.EJERCICIOS[lang][{ huecos: "cloze", ordenar: "order", relacionar: "match" }[m]].prompt; ok("enunciado"); }
      if (m === "unica" || m === "multiple") {
        q.opciones = ops.map(function (o) { return isObj(o) && !has(o, "k") && !has(o, "n") ? { texto: T(o.texto != null ? o.texto : o.titulo), correcta: o.correcta === true || o.correcta === "true" } : { texto: T(o), correcta: false }; }).filter(function (o) { return o.texto; }).slice(0, 10);
        if (!q.opciones.some(function (o) { return o.correcta; }) && x.correcta != null) { arr(x.correcta).forEach(function (c) { var i = correctaDe(c, q.opciones.length, q.opciones.map(function (o) { return o.texto; })); if (i >= 0) { q.opciones[i].correcta = true; } }); if (q.opciones.some(function (o) { return o.correcta; })) { ok("correcta"); } }
        if (m === "unica" && q.opciones.filter(function (o) { return o.correcta; }).length > 1) { q.modo = "multiple"; ok("modo"); }
      } else if (m === "vf") {
        var v = x.correcta; if (typeof v === "string") { v = /^(verdadero|true|v|vrai|verdadeiro|si|sí)$/i.test(v.trim()) ? true : /^(falso|false|f|faux|no)$/i.test(v.trim()) ? false : null; }
        if (typeof v !== "boolean") { var ov = ops.filter(function (o) { return o && o.correcta === true; })[0]; if (ov) { v = /^(verdadero|true|vrai|verdadeiro)/i.test(textoDe(T(ov.texto), inv)); } }
        q.correcta = typeof v === "boolean" ? v : null;
      } else if (m === "huecos") { q.texto = textoDe(T(x.texto), inv); q.forma = { arrastrar: "drag", elegir: "select", escribir: "write" }[llano(x.forma)] || "drag"; q.distractores = arr(x.distractores).map(function (d) { return una(limpiaTexto(d, null), 100).replace(/,/g, " "); }).filter(Boolean).slice(0, 10); }
      else if (m === "ordenar") { q.elementos = lista(x.elementos); }
      else { q.parejas = arr(x.parejas).filter(isObj).map(function (o) { return { a: T(o.a), b: T(o.b) }; }).filter(function (o) { return o.a || o.b; }); }
      if (typeof x.seccion === "string") { q.seccion = x.seccion.slice(0, 40); }
      return q;
    }
    function tipoDe(x) {
      var t = llano(x.tipo); t = has(TIPOS, t) ? t : has(OTROS, t) ? OTROS[t] : null; if (t) { return t; }
      if (has(MODOS, llano(x.tipo)) && !x.modo) { x.modo = x.tipo; return "pregunta"; }
      t = arr(x.guion).length || arr(x.respuestas).length ? "conversacion" : arr(x.letras).length ? "rosco" : arr(x.lados).length ? "desliza" : x.niveles || (arr(x.preguntas).length && isObj(x.preguntas[0]) && x.preguntas[0].pregunta != null) ? "concurso"
        : arr(x.opciones).some(function (o) { return o && o.consecuencia; }) ? "decision" : x.modo || (x.enunciado != null && (x.opciones || x.correcta != null || x.parejas || x.elementos || x.bien)) ? "pregunta"
        : arr(x.tarjetas).length ? "tarjetas" : arr(x.pasos).length ? "pasos" : arr(x.elementos).length ? "infografia" : x.parrafos || x.lista || x.titulo || x.texto ? "contenido" : null;
      if (t) { ok("tipo"); } return t;
    }
    function pieza(x, dentro) {
      if (!isObj(x)) { return null; }
      vistos.add(x); var t = tipoDe(x), o;
      if (!t) { avisadas.add(x); quitadas.push({ c: "tipo", t: una(x.tipo, 20) }); return null; }
      if (t === "pregunta") { return pregunta(x); }
      if (dentro && t !== "contenido" && t !== "tarjetas" && t !== "pasos" && t !== "infografia") { avisadas.add(x); quitadas.push({ c: "dentro", t: t }); return null; }
      o = { tipo: t, titulo: T(x.titulo, !!C.IDENT[t]) };
      if (t === "contenido") {
        o.parrafos = lista(x.parrafos != null ? x.parrafos : x.texto, true); o.lista = lista(x.lista, true); o.imagen = img(x.imagen);
        o.dispo = DISPOS[llano(x.disposicion)] || (o.imagen ? "der" : "texto");
        if (x.fondo != null && x.fondo !== "") { lim.diseno = true; var f = CS.FONDOS.filter(function (y) { return y.ill && llano(y.name) === llano(x.fondo); })[0]; if (f) { o.fondo = f.id; } }
        if (!o.titulo && !o.parrafos.length && !o.lista.length && !o.imagen) { avisadas.add(x); quitadas.push({ c: "vacia", t: t }); return null; }
      } else if (t === "tarjetas") { o.tarjetas = arr(x.tarjetas).filter(isObj).map(function (c) { return { a: T(c.anverso != null ? c.anverso : c.titulo, true), r: T(c.reverso != null ? c.reverso : c.texto, true), imagen: img(c.imagen) }; }).filter(function (c) { return c.a || c.r; }).slice(0, MAX_LISTA); }
      else if (t === "pasos" || t === "infografia") { var src = t === "pasos" ? x.pasos : x.elementos; o.items = arr(src).map(function (c) { return isObj(c) && !has(c, "k") && !has(c, "n") ? { titulo: T(c.titulo, true), texto: T(c.texto, true) } : { titulo: T(c, true), texto: "" }; }).filter(function (c) { return c.titulo || c.texto; }).slice(0, MAX_LISTA); if (t === "infografia") { o.estilo = ESTILOS[llano(x.estilo)] || "hpanels"; } }
      else if (t === "decision") { o.enunciado = T(x.enunciado); if (!o.enunciado && o.titulo) { o.enunciado = o.titulo; ok("enunciado"); } o.imagen = img(x.imagen); o.opciones = arr(x.opciones).filter(isObj).slice(0, 4).map(function (c) { return { texto: T(c.texto), buena: c.buena === true, cons: arr(c.consecuencia).slice(0, 5).map(function (y) { return pieza(typeof y === "string" ? { tipo: "contenido", parrafos: [y] } : y, true); }).filter(Boolean) }; }).filter(function (c) { return c.texto; }); }
      else if (t === "rosco") {
        var A = CS.Juegos.AB[lang], vistas = {}; o.letras = [];
        arr(x.letras).forEach(function (c) {
          if (!isObj(c)) { return; } var l = una(c.letra, 4).toUpperCase(); if (l !== "Ñ") { l = l.normalize("NFD").replace(/[̀-ͯ]/g, ""); }
          var r = una(textoDe(T(c.respuesta), inv), 200), y = { l: l, d: T(c.definicion), a: r, alt: arr(c.alternativas).map(function (z) { return una(limpiaTexto(z, null), 100); }).filter(Boolean).join(", "), h: una(textoDe(T(c.pista), inv), 300), c: c.contiene === true || c.contiene === "true" };
          if (l.length !== 1 || A.indexOf(l) < 0) { y.fuera = true; } else if (vistas[l]) { y.repetida = true; } else { vistas[l] = 1; }
          var ne = norm1(r), nl = norm1(l); if (r && ne.indexOf(nl) === 0) { y.c = false; } else if (r && !y.c && nl && ne.indexOf(nl) > 0) { y.c = true; ok("contiene"); }
          o.letras.push(y);
        });
        o.letras = o.letras.slice(0, 40);
      } else if (t === "concurso") {
        o.preguntas = arr(x.preguntas).filter(isObj).slice(0, 30).map(function (c) { vistos.add(c); var ops = arr(c.opciones).map(function (z) { return T(isObj(z) && z.texto != null ? z.texto : z); }).filter(Boolean).slice(0, 4), k = correctaDe(c.correcta, ops.length, ops); if (k < 0) { k = arr(c.opciones).findIndex(function (z) { return isObj(z) && z.correcta === true; }); } return { d: { facil: 0, media: 1, dificil: 2 }[llano(c.dificultad)], q: T(c.pregunta != null ? c.pregunta : c.enunciado), o: ops, k: k, e: T(c.explicacion) }; });
        o.niveles = [5, 10, 15].indexOf(+x.niveles) >= 0 ? +x.niveles : null;
      } else if (t === "conversacion") {
        var lin = function (a) { return arr(a).filter(isObj).slice(0, 30).map(function (l) { return { w: una(textoDe(T(l.quien), inv), 60), t: T(l.texto) }; }).filter(function (l) { return textoDe(l.t, inv); }); };
        o.imagen = img(x.foto != null ? x.foto : x.imagen); o.guion = lin(x.guion); o.pregunta = T(x.pregunta);
        o.respuestas = arr(x.respuestas).filter(isObj).slice(0, 4).map(function (c) { vistos.add(c); return { texto: T(c.texto), guion: lin(c.contestan != null ? c.contestan : c.guion), v: FINES[llano(c.final)] || "", porque: T(c.porque) }; }).filter(function (c) { return textoDe(c.texto, inv); });
        if (!o.respuestas.length) { o.v = FINES[llano(x.final)] || ""; o.porque = T(x.porque); }
        var tr = o.imagen && o.imagen.banco && CS.Banco.trio(o.imagen.banco);
        if (tr && o.respuestas.length) { o.fin = {}; [["b", 1], ["x", 2]].forEach(function (z) { var ph = CS.Banco.photo(tr[z[1]]); o.fin[z[0]] = { id: "g" + (++gid), banco: tr[z[1]], alt: CS.Banco.txt(ph.d, lang) }; }); }
      } else if (t === "desliza") {
        o.lados = arr(x.lados).map(function (z) { return una(textoDe(T(z), inv), 60); }).filter(Boolean).slice(0, 2);
        o.frases = arr(x.tarjetas).filter(isObj).slice(0, 40).map(function (c) { var l = llano(c.lado), i = typeof c.lado === "number" ? c.lado : o.lados.findIndex(function (z) { return llano(z) === l; }); return { t: T(c.texto), s: i === 0 || i === 1 ? i : -1 }; }).filter(function (c) { return c.t; });
      }
      return o;
    }
    var cu = isObj(obj.curso) ? obj.curso : {}, po = isObj(cu.portada) ? cu.portada : isObj(obj.portada) ? obj.portada : null;
    lim.curso.titulo = T(cu.titulo, true); lim.curso.dur = CS.num(parseInt(cu.duracion_min, 10), 1, 600, 0) || null;
    if (isObj(cu.tema)) {
      var tm = {}, nm = function (l, v) { return l.filter(function (y) { return llano(y.name) === llano(v); })[0]; };
      var c1 = nm(CS.THEME_COMBOS, cu.tema.colores), c2 = nm(CS.THEME_TYPES, cu.tema.letra), c3 = nm(CS.THEME_CORNERS, cu.tema.esquinas), c4 = nm(CS.FONDOS.filter(function (f) { return !f.ill; }), cu.tema.fondo_curso);
      if (c1) { tm.colores = c1.id; } if (c2) { tm.letra = c2.id; } if (c3) { tm.esquinas = c3.id; } if (c4) { tm.fondo = c4.id; } else if (/^(liso|plain|uni)$/.test(llano(cu.tema.fondo_curso))) { tm.fondo = "liso"; } else if (/^(suave|soft|doux|fondo suave)$/.test(llano(cu.tema.fondo_curso))) { tm.fondo = "suave"; }
      if (Object.keys(tm).length) { lim.curso.tema = tm; lim.diseno = true; }
    }
    if (po) { lim.portada = { tipo: "portada", titulo: T(po.titulo, true), sub: T(po.subtitulo, true), kick: T(po.antetitulo, true), imagen: img(po.imagen), d: PORTADAS[llano(po.diseno)] || null }; if (po.diseno) { lim.diseno = true; } }
    var tot = 0;
    arr(obj.secciones).slice(0, 60).forEach(function (s, i) { var ds = arr(s.diapositivas).map(function (x) { return tot < MAX_PIEZAS ? (tot++, pieza(x)) : null; }).filter(Boolean); lim.secciones.push({ id: typeof s.id === "string" && s.id ? s.id.slice(0, 40) : "s" + (i + 1), nombre: T(s.nombre, true), piezas: ds }); });
    function bloque(v) { if (!isObj(v)) { return null; } var ps = isObj(v.presentacion) ? v.presentacion : {}, q = arr(v.preguntas).filter(isObj).slice(0, 80).map(function (x) { return pregunta(x, !(typeof x.tipo === "string" && x.tipo)); }); return q.length ? { titulo: textoDe(T(ps.titulo), inv).slice(0, 200), texto: textoDe(T(ps.texto), inv).slice(0, 2000), pct: CS.num(parseInt(v.aprobar_pct, 10), 1, 100, 80), preguntas: q } : null; }
    lim.pretest = bloque(obj.pretest); lim.test = bloque(obj.test_final);
    lim.sin_usar = arr(obj.sin_usar).map(function (x) { return clave(isObj(x) ? x.k : x); }).filter(function (k, i, a) { return k && inv.by[k] && a.indexOf(k) === i; });
    lim.dudas = arr(obj.dudas).slice(0, 1000).map(function (x) { return isObj(x) ? Object.keys(x).map(function (k) { return x[k]; }).filter(function (v) { return typeof v === "string"; }).join(" · ") : x; }).filter(function (x) { return typeof x === "string" && x.trim(); }).slice(0, 100).map(function (x) { return una(C.sinClaves(limpiaTexto(recorta(x, 700), null), inv, clave), 700); }).filter(Boolean);
    if (obj.izado) { lim.izado = true; }
    var sr = sinRecogerDe(obj.partes || [obj]); if (obj.lect) { sr.piezas += obj.lect.medias; lim.duda = obj.lect.duda; }
    if (aj.textos !== "mejorar") {
      var puestas = Object.create(null); cadaT(lim, function (v) { if (isObj(v) && v.k) { puestas[v.k] = 1; } });
      mapeaT(lim, function (v, id) { if (!id || typeof v !== "string" || v.length < 15) { return v; } var best = null, bp = 0.8; inv.textos.forEach(function (u) { if (puestas[u.k] || u.texto.length < 15) { return; } var pc = parecido(v, u.texto); if (pc >= bp) { bp = pc; best = u; } }); if (!best) { return v; } puestas[best.k] = 1; return { n: v, de: best.k, oculto: true }; });
      lim.copias = []; cadaT(lim, function (v, id) {
        if (!id || typeof v !== "string" || v.length < 15 || lim.copias.length > 20) { return; }
        inv.textos.some(function (u) { if (!puestas[u.k] || u.texto.length < 15 || datosDe(v) === datosDe(u.texto) || parecido(sinCifras(v), sinCifras(u.texto)) < 0.8) { return false; } lim.copias.push({ k: u.k, n: v }); return true; });
      });
    }
    return { lim: lim, hecho: hecho, malas: malas, enlaces: st.enlaces, quitadas: quitadas, sinRecoger: sr.piezas, sinLeer: sr.textos, vinculo: rm, viejas: viejas, largos: st.largos || 0 };
  };
  function sinCifras(t) { return llano(t).replace(/\d+/g, "0"); }
  function datosDe(t) { return (String(t).match(/\d+/g) || []).join(",") + "|" + (llano(t).match(/\b(no|nunca|jamas|sin|not|never|without|don|ne|pas|jamais|sans|nao|sem)\b/g) || []).length; }
  function norm1(t) { return String(t || "").toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "ñ").trim(); }
  function textoDe(v, inv) { return typeof v === "string" ? v : !v ? "" : v.k ? (inv.by[v.k] ? inv.by[v.k].texto : "") : v.n || ""; }
  C.textoDe = textoDe;
  function mapeaPieza(o, fn) {
    var id = !!C.IDENT[o.tipo], M = function (v) { return fn(v, id); }, ML = function (l) { return l.map(M); };
    ["titulo", "sub", "kick", "enunciado", "bien", "mal"].forEach(function (f) { if (has(o, f)) { o[f] = M(o[f]); } });
    if (o.parrafos) { o.parrafos = ML(o.parrafos); } if (o.lista) { o.lista = ML(o.lista); } if (o.elementos) { o.elementos = ML(o.elementos); }
    if (o.tarjetas) { o.tarjetas.forEach(function (c) { c.a = M(c.a); c.r = M(c.r); }); } if (o.items) { o.items.forEach(function (c) { c.titulo = M(c.titulo); c.texto = M(c.texto); }); }
    if (o.parejas) { o.parejas.forEach(function (c) { c.a = M(c.a); c.b = M(c.b); }); } if (o.letras) { o.letras.forEach(function (c) { c.d = M(c.d); }); }
    if (o.opciones) { o.opciones.forEach(function (c) { c.texto = M(c.texto); (c.cons || []).forEach(function (y) { mapeaPieza(y, fn); }); }); }
    if (o.preguntas) { o.preguntas.forEach(function (c) { c.q = M(c.q); c.e = M(c.e); c.o = ML(c.o); }); } if (o.frases) { o.frases.forEach(function (c) { c.t = M(c.t); }); }
  }
  function mapeaT(lim, fn) { lim.curso.titulo = fn(lim.curso.titulo, true); if (lim.portada) { mapeaPieza(lim.portada, fn); } lim.secciones.forEach(function (s) { s.nombre = fn(s.nombre, true); s.piezas.forEach(function (o) { mapeaPieza(o, fn); }); }); [lim.pretest, lim.test].forEach(function (b) { if (b) { b.preguntas.forEach(function (o) { mapeaPieza(o, fn); }); } }); }
  function cadaT(lim, fn) { mapeaT(lim, function (v, id) { fn(v, id); return v; }); }
  C.piezas = function (lim) {
    var out = [], n = 0;
    if (lim.portada) { out.push({ b: "portada", n: 0, o: lim.portada }); }
    (lim.pretest ? lim.pretest.preguntas : []).forEach(function (o, i) { out.push({ b: "pre", n: i + 1, o: o }); });
    lim.secciones.forEach(function (s, si) { s.piezas.forEach(function (o) { out.push({ b: "dia", n: ++n, o: o, sec: si }); }); });
    (lim.test ? lim.test.preguntas : []).forEach(function (o, i) { out.push({ b: "test", n: i + 1, o: o }); });
    return out;
  };
  function minutosEn(t) { var o = [], rx = /(\d{1,3}(?:[.,]\d+)?)\s{0,3}(min(?:uto|ute)?s?|h(?:ora|our|eure)?s?)(?![\p{L}])/giu, m; while ((m = rx.exec(String(t || "")))) { var n = parseFloat(m[1].replace(",", ".")); o.push(Math.round(/^h/i.test(m[2]) ? n * 60 : n)); } return o; }
  C.minutos = function (t) { var m = /(\d+(?:[.,]\d+)?)\s*(h\b|hora|hour|heure)?/i.exec(String(t || "")); if (!m) { return 0; } var n = parseFloat(m[1].replace(",", ".")); return Math.round(m[2] ? n * 60 : n); };

  function clavesDe(o) { var ks = []; if (C.IDENT[o.tipo]) { mapeaPieza(o, function (v) { var k = isObj(v) ? v.k || v.de : null; if (k && ks.indexOf(k) < 0) { ks.push(k); } return v; }); } return ks; }
  function dias(inv) { return inv.bloques.filter(function (b) { return b.tipo === "dia" && !b.vacia; }); }
  C.plan = function (p, lim, inv, aj) {
    var mant = aj.diseno !== "redisenar", hay = dias(inv), queda = function (b) { return mant || b.conserva; };
    var lista = [], pl = { piezas: lista, sustituidos: [], vistos: [], fundidas: 0, nuevosFuera: 0, portadaFuera: false };
    C.piezas(lim).filter(function (x) { return x.b === "portada" || x.b === "dia"; }).forEach(function (x) {
      var B = []; clavesDe(x.o).forEach(function (k) { var b = inv.by[k] && inv.by[k].bloque; if (b && B.indexOf(b) < 0) { B.push(b); } });
      var R = B.filter(function (b) { return !queda(b); }), S = B.filter(queda), a = { x: x, sus: R, con: S, accion: "nueva" };
      if (x.b === "portada") {
        var cv = hay.filter(function (b) { return p.slides[b.si[0]].type === "cover"; })[0];
        if (cv && !mant && R.indexOf(cv) < 0) { R.push(cv); }
        if (mant && hay.length) { a.accion = S.length ? "funde" : "fuera"; if (!S.length) { pl.portadaFuera = true; } }
        else if (!R.length && S.length) { a.accion = "funde"; }
        else if (p.slides[0] && p.slides[0].cover === true && hay.indexOf(R[0]) < 0 && S.length === 0 && hay.some(function (b) { return b.si[0] === 0 && b.conserva; })) { a.accion = "fuera"; pl.portadaFuera = true; }
      } else if (B.length && !R.length) { a.accion = "funde"; }
      if (a.accion === "nueva") { R.forEach(function (b) { if (pl.sustituidos.indexOf(b) < 0) { pl.sustituidos.push(b); } }); }
      else { pl.fundidas++; mapeaPieza(x.o, function (v) { if (typeof v === "string" && v.length > 20 && x.b !== "portada") { pl.nuevosFuera++; } return v; }); }
      B.forEach(function (b) { if (pl.vistos.indexOf(b) < 0) { pl.vistos.push(b); } });
      lista.push(a);
    });
    var blo = inv.bloques.filter(function (b) { return !b.vacia; }), puede = blo.map(function (b) { return b.tipo === "dia" && !b.conserva && b.claves.length > 0; });
    var cubre = hay[0] && CS.Pretest.isCover(p.slides[hay[0].si[0]]) ? hay[0] : null, dev = lista.map(function (a) { return a.sus.concat(a.con).map(function (b) { return blo.indexOf(b); }); });
    var devueltas = [].concat.apply([], dev), otras = lista.some(function (a, i) { return a.x.b !== "portada" && dev[i].some(function (j) { return blo[j] !== cubre; }); });
    var portadaNueva = lista.some(function (a, i) { return a.x.b === "portada" && a.accion === "nueva" && !dev[i].length; });
    function libre(a, z) { for (var j = a + 1; j < z; j++) { if (puede[j]) { return false; } } return true; }
    var conP = lista.some(function (a) { return a.x.b === "portada"; });
    var todas = puede.every(function (x, j) { return !x || devueltas.indexOf(j) >= 0 || conP && p.slides[blo[j].si[0]].type === "cover"; });
    lista.forEach(function (a, i) {
      if (a.accion !== "nueva" || dev[i].length || a.x.b === "portada") { return; }
      var u = i - 1, v = i + 1; while (u >= 0 && !dev[u].length) { u--; } while (v < lista.length && !dev[v].length) { v++; }
      var de = u >= 0 ? Math.max.apply(null, dev[u]) : -1, a1 = v < lista.length ? Math.min.apply(null, dev[v]) : -1;
      if (a1 < 0) { a.sitio = !otras || todas ? { f: "fin" } : { f: "tras", i: de }; }
      else if (de < 0) { a.sitio = { f: blo[a1] === cubre && !portadaNueva ? "tras" : "antes", i: a1 }; }
      else { a.sitio = a1 > de && libre(de, a1) ? { f: "antes", i: a1 } : { f: "tras", i: de }; }
    });
    pl.omitidos = hay.filter(function (b) { return b.claves.length && pl.vistos.indexOf(b) < 0 && pl.sustituidos.indexOf(b) < 0; });
    return pl;
  };
  var LEGAL = /\b(art[íi]culos?|arts?\.|RGPD|GDPR|LOPD\w*|LGPD|CNIL|Real Decreto|R\.?D\.?\s*\d|Ley(?:\s+Org[áa]nica)?\s+\d|BOE|reglamento|directiva|regulation|directive|Act \d{4}|section \d|article \d|règlement|décret|loi n|lei n|ISO\s?\d{3,})/i;
  var SOSO = /^(muy |¡)?(bien( hecho)?|correcto|exacto|incorrecto|no es correcto|mal|error|correct|right|well done|incorrect|wrong|bravo|faux|certo|correto|incorreto|errado|muito bem)( !)?$/;
  function refDe(x, inv) {
    var r = { b: x.b, n: x.n, tipo: x.o && x.o.tipo }; if (x.b !== "dia" || !x.o) { return r; }
    var si = clavesDe(x.o).map(function (k) { return inv.by[k] && inv.by[k].bloque ? inv.by[k].bloque.si[0] : -1; }).filter(function (i) { return i >= 0; }); if (si.length) { r.si = si[0]; }
    return r;
  }
  C.refk = function (r) { return r ? r.b + (r.n || 0) : ""; };
  C.letraMal = function (c) { return !!(c.fuera || c.repetida || (c.a && !(c.c ? norm1(c.a).indexOf(norm1(c.l)) >= 0 : norm1(c.a).indexOf(norm1(c.l)) === 0))); };
  function avisosPieza(x, inv, av) {
    var o = x.o, r = refDe(x, inv); r.titulo = una(textoDe(o.titulo || o.enunciado || (o.tipo === "concurso" && o.preguntas && o.preguntas[0] && o.preguntas[0].q), inv), 60);
    function a(c, q, soft) { av.push({ c: c, ref: r, p: q || {}, leve: !!soft }); }
    if (o.tipo === "pregunta") {
      if (!o.enunciado) { a("sin_enunciado"); }
      if (o.opciones) { if (o.opciones.length < 2) { a("pocas", { min: 2 }); } else if (!o.opciones.some(function (c) { return c.correcta; })) { a("sin_correcta"); } else if (o.opciones.every(function (c) { return c.correcta; }) && o.modo === "multiple") { a("todas_correctas", {}, true); } }
      if (o.modo === "vf" && o.correcta === null) { a("sin_correcta"); }
      if (o.modo === "huecos" && (!CS.Ex.parse(o.texto).blanks.length || CS.Ex.badBrackets(o.texto))) { a("huecos"); }
      if (o.modo === "ordenar") { if (o.elementos.length < 3) { a("pocas", { min: 3 }); } else if (o.elementos.length > 8) { a("sobran", { max: 8 }); } }
      if (o.modo === "relacionar") { if (o.parejas.filter(function (c) { return c.a && c.b; }).length < 2) { a("pocas", { min: 2 }); } else if (o.parejas.length > 8) { a("sobran", { max: 8 }); } else if (o.parejas.some(function (c) { return !c.a || !c.b; })) { a("pareja"); } }
      if (!o.bien || !o.mal || SOSO.test(llano(textoDe(o.bien, inv))) || SOSO.test(llano(textoDe(o.mal, inv)))) { a("sin_explicacion", {}, true); }
    } else if (o.tipo === "rosco") {
      var mal = o.letras.filter(C.letraMal), inc = o.letras.filter(function (c) { return !c.a || !c.d; });
      if (mal.length) { a("rosco", { letras: mal.map(function (c) { return { l: c.l, a: c.a, fuera: !!c.fuera, repetida: !!c.repetida }; }) }); }
      if (inc.length) { a("rosco_falta", { letras: inc.map(function (c) { return c.l; }) }); }
      if (!o.letras.length) { a("pocas", { min: 8 }); }
    } else if (o.tipo === "concurso") {
      var n = o.preguntas.length, bad = []; o.preguntas.forEach(function (c, i) { if (!c.q || c.o.length !== 4 || c.k < 0 || c.k > 3) { bad.push(i + 1); } });
      if (n < 5) { a("concurso_pocas", { n: n }); } else if ([5, 10, 15].indexOf(n) < 0) { a("concurso_n", { n: n, q: n > 15 ? 15 : n > 10 ? 10 : 5 }); }
      if (bad.length) { a("concurso_mal", { ns: bad }); }
    } else if (o.tipo === "desliza") {
      var sl = o.frases.filter(function (c) { return c.s < 0; }).length;
      if (o.lados.length < 2) { a("lados"); } else if (sl) { a("desliza_lado", { n: sl }); } else if (o.frases.length > 1 && o.frases.every(function (c) { return c.s === o.frases[0].s; })) { a("un_lado"); }
      if (o.lados.some(function (t) { return t.length > 24; })) { a("lado_largo"); }
      if (o.frases.length < 4) { a("pocas", { min: 4 }); } else if (o.frases.length > 20) { a("sobran", { max: 20 }); }
    } else if (o.tipo === "conversacion") {
      if (o.respuestas.length === 1) { a("pocas", { min: 2 }); } else if (!o.respuestas.length && o.guion.length < 2) { a("pocas", { min: 2 }); }
      if (o.respuestas.length > 1 && !o.pregunta) { a("sin_enunciado"); }
      if (o.respuestas.length ? o.respuestas.some(function (c) { return !c.porque; }) : !o.porque) { a("sin_final"); }
    } else if (o.tipo === "decision") {
      if (!o.enunciado) { a("sin_enunciado"); }
      if (o.opciones.length < 2) { a("pocas", { min: 2 }); } else if (o.opciones.some(function (c) { return !c.cons.length; })) { a("sin_consecuencia"); }
    } else if (o.tipo === "tarjetas" && o.tarjetas.length < 1 || (o.tipo === "pasos" || o.tipo === "infografia") && o.items.length < 2) { a("pocas", { min: 2 }); }
  }
  function cadaImagen(lim, fn) {
    C.piezas(lim).forEach(function (x) { (function ve(o) { if (o.imagen) { fn(o.imagen, x, o, "imagen"); } if (o.fin) { ["b", "x"].forEach(function (k) { if (o.fin[k]) { fn(o.fin[k], x, o.fin, k); } }); } (o.tarjetas || []).forEach(function (c) { if (c.imagen) { fn(c.imagen, x, c, "imagen"); } }); (o.opciones || []).forEach(function (c) { (c.cons || []).forEach(ve); }); })(x.o); });
  }
  C.cadaImagen = cadaImagen;
  C.usaIA = function (k, aj, dec) { var d = dec && dec.textos && dec.textos[k]; return d ? d === "ia" : aj.textos === "mejorar" && !(dec && dec.prudente); };
  C.revisar = function (p, arre, inv, aj, dec) {
    var lim = arre.lim, av = [], pl = C.plan(p, lim, inv, aj), todas = C.piezas(lim), fuera = pl.piezas.filter(function (a) { return a.accion !== "nueva"; }).map(function (a) { return a.x.o; });
    todas.forEach(function (x) { if (fuera.indexOf(x.o) < 0) { avisosPieza(x, inv, av); } });
    if (lim.test && lim.test.preguntas.length < 2 && !CS.Quiz.on(p)) { av.push({ c: "test_pocas", ref: { b: "test", n: 0 }, p: { min: 2 } }); }
    if (lim.pretest && p.pretest !== true && lim.pretest.preguntas.length < 3) { av.push({ c: "pre_pocas", ref: { b: "pre", n: 0 }, p: { min: 3 } }); }
    var sinRec = (arre.sinRecoger || 0) + (lim.pretest && p.pretest === true ? lim.pretest.preguntas.length : 0);
    if (sinRec) { av.push({ c: "sin_recoger", ref: null, p: { n: sinRec } }); }
    if (arre.sinLeer && arre.sinLeer.length) { av.push({ c: "sin_leer", ref: null, p: { n: arre.sinLeer.length, l: arre.sinLeer } }); }
    if (lim.duda) { av.push({ c: "duda_rep", ref: null, p: {}, leve: true }); }
    if (lim.copias && lim.copias.length) { av.push({ c: "copia", ref: null, p: { n: lim.copias.length, l: lim.copias.map(function (x) { return { k: x.k, a: inv.by[x.k].texto, b: x.n }; }) }, leve: true }); }
    var durF = p.duration || C.minutos(aj.duracion) || lim.curso.dur || 0, pp = pl.piezas.filter(function (a) { return a.x.b === "portada" && a.accion === "nueva"; })[0];
    if (pp && durF) { [pp.x.o.titulo, pp.x.o.sub, pp.x.o.kick].some(function (v) { var t = textoDe(v, inv), m = minutosEn(t); if (!m.length || m.indexOf(durF) >= 0 || m.reduce(function (a, b) { return a + b; }, 0) === durF) { return false; } av.push({ c: "dur_portada", ref: null, p: { t: una(t, 80), m: durF }, leve: true }); return true; }); }
    arre.quitadas.forEach(function (q) { av.push({ c: "quitada", ref: null, p: q }); });
    if (arre.malas.length) { av.push({ c: "claves", ref: null, p: { ks: arre.malas.filter(function (k, i, a) { return a.indexOf(k) === i; }).slice(0, 12) } }); }
    var cambios = [], porK = Object.create(null), colocadas = Object.create(null);
    todas.concat(lim.secciones.map(function (s) { return { b: "sec", o: { tipo: "portada", titulo: s.nombre } }; }), [{ b: "curso", o: { tipo: "portada", titulo: lim.curso.titulo } }]).forEach(function (x) {
      mapeaPieza(x.o, function (v) {
        if (!isObj(v)) { return v; } var k = v.k || v.de; colocadas[k] = 1;
        if (v.n && !porK[k]) { var u = inv.by[k]; porK[k] = { k: k, orig: u.texto, ia: v.n, oculto: !!v.oculto, ref: refDe(x, inv), legal: LEGAL.test(u.texto), enImagen: !!(u.tipo === "pagina" && u.bloque && pl.sustituidos.indexOf(u.bloque) < 0) }; cambios.push(porK[k]); }
        return v;
      });
    });
    var tc = lim.portada && lim.portada.titulo || lim.curso.titulo;
    var sin = []; pl.sustituidos.forEach(function (b) { b.claves.forEach(function (k) { if (!colocadas[k]) { sin.push(k); } }); });
    var tc0 = [lim.portada && lim.portada.titulo, lim.curso.titulo].filter(isObj)[0];
    if (inv.tituloClave && !colocadas[inv.tituloClave] && tc0 && aj.diseno === "redisenar") { sin.push(inv.tituloClave); }
    if (sin.length) { av.push({ c: "sin_colocar", ref: null, p: { ks: sin, dicho: sin.every(function (k) { return lim.sin_usar.indexOf(k) >= 0; }) } }); }
    var usadas = Object.create(null), huecos = [], sinAlt = 0, invent = 0, bancos = [];
    cadaImagen(lim, function (g, x) {
      if (fuera.indexOf(x.o) >= 0) { return; }
      if (g.curso) { usadas[g.curso] = 1; } if (g.banco && bancos.indexOf(g.banco) < 0) { bancos.push(g.banco); } if (g.inventada) { invent++; }
      if (g.buscar) { huecos.push({ id: g.id, buscar: g.buscar, alt: g.alt, ref: refDe(x, inv), titulo: una(textoDe(x.o.titulo || x.o.enunciado, inv), 60) }); }
      if (!g.alt && !g.dec) { sinAlt++; }
    });
    if (sinAlt) { av.push({ c: "sin_alt", ref: null, p: { n: sinAlt } }); }
    var imgF = []; pl.sustituidos.forEach(function (b) { b.imgs.forEach(function (c) { if (!usadas[c]) { imgF.push(c); } }); });
    var mins = C.minutos(aj.duracion) || lim.curso.dur || 0, pant = C.piezas(lim).filter(function (x) { return x.b !== "portada"; }).length;
    lim.secciones.forEach(function (s) { s.piezas.forEach(function (o) { if (o.tipo === "decision") { pant++; } }); });
    var dur = mins ? (pant > mins * 2.5 && pant - mins > 8 ? "largo" : pant * 4 < mins && mins - pant > 8 ? "corto" : null) : null;
    var rev = { avisos: av, cambios: cambios, plan: pl, huecos: huecos, bancos: bancos, imagenesFuera: imgF, total: inv.textos.length, sinColocar: sin, dudas: lim.dudas, restan: inv.textos.filter(function (u) { return !colocadas[u.k] && sin.indexOf(u.k) < 0; }).map(function (u) { return u.k; }),
      sinUsar: lim.sin_usar.filter(function (k) { return !colocadas[k]; }), disenoIgnorado: aj.diseno !== "redisenar" && (lim.diseno), nuevosFuera: pl.nuevosFuera, omitidos: pl.omitidos.map(function (b) { return b.si[0]; }),
      duracion: dur ? { c: dur, min: mins, n: pant } : null, hecho: arre.hecho, enlaces: arre.enlaces, inventadas: invent, remapa: lim.remapa || 0, codigoOtro: !!lim.codigoOtro, sinCodigo: !!lim.sinCodigo && inv.textos.length > 0, izado: !!lim.izado, viejas: arre.viejas || 0, largos: arre.largos || 0, titulo: textoDe(tc, inv) };
    rev.intactos = function (d) { return rev.total - sin.length - cambios.filter(function (c) { return !c.enImagen && C.usaIA(c.k, aj, d); }).length; };
    var nk = Object.keys(colocadas).length; rev.grave = arre.malas.length > 2 && arre.malas.length > nk * 2 ? "curso" : !todas.length ? "nada" : null;
    return rev;
  };

  C.propuesta = function (p, arre, inv, aj, dec) {
    var lim = arre.lim; if (aj.diseno === "redisenar" || !dias(inv).length) { return null; }
    var a2 = Object.assign({}, aj, { diseno: "redisenar" }), pl = C.plan(p, lim, inv, a2), CEL = { tarjetas: "card", pasos: "steps", infografia: "infographic" };
    var otra = pl.piezas.some(function (a) { return a.accion === "nueva" && a.sus.length && CEL[a.x.o.tipo] && !a.sus.some(function (b) { return (p.slides[b.si[0]].cells || []).some(function (c) { return c && c.kind === CEL[a.x.o.tipo]; }); }); });
    if (!lim.diseno && !otra) { return null; }
    var r = C.construir(p, arre, inv, a2, dec, { banco: {} }), rv = C.revisar(p, arre, inv, a2, dec), n = pl.sustituidos.length; if (!n && !lim.curso.tema) { return null; }
    return { n: n, tema: !!lim.curso.tema, fuera: rv.sinColocar.concat(r.rec.cortados.filter(function (k) { return rv.sinColocar.indexOf(k) < 0; })), imagenes: rv.imagenesFuera.concat(r.rec.imagenesFuera.filter(function (c) { return rv.imagenesFuera.indexOf(c) < 0; })), pierde: r.rec.pierde, aSoloTexto: r.rec.aSoloTexto };
  };

  function hojas(o, inv) {
    var out = Object.create(null);
    (function ve(v, r) {
      if (v == null || v === "" || v === false) { return; }
      if (Array.isArray(v)) { v.forEach(function (x, i) { ve(x, r + "/" + (r === "/letras" && x && x.l ? x.l : i)); }); return; }
      if (isObj(v)) { if (has(v, "k") && Object.keys(v).length === 1) { out[r] = inv.by[v.k] ? inv.by[v.k].texto : ""; return; } if (has(v, "n") && has(v, "de")) { out[r] = v.n; return; } Object.keys(v).forEach(function (f) { if (f !== "id" && f !== "oculto" && f !== "inventada" && f !== "s" && f !== "k" || (f === "k" || f === "s") && typeof v[f] === "number") { ve(v[f], r + "/" + f); } }); return; }
      out[r] = v === true ? "✓" : String(v);
    })(o, "");
    return out;
  }
  function firma(o, inv) { var h = hojas(o, inv); return o.tipo + "\u0001" + llano(h["/titulo"] || h["/enunciado"] || h["/preguntas/0/q"] || ""); }
  var PERMITE = { sin_enunciado: /^\/(enunciado|titulo)/, sin_correcta: /^\/(opciones|correcta|modo)/, todas_correctas: /^\/(opciones|modo|enunciado)/, sin_explicacion: /^\/(bien|mal)/, sin_final: /^\/(respuestas|final|porque)/, huecos: /^\/(texto|forma)/, desliza_lado: /^\/(frases|lados)/, un_lado: /^\/(frases|lados)/, lado_largo: /^\/(frases|lados)/, sin_consecuencia: /^\/opciones\/\d+\/cons/, pareja: /^\/parejas/, lados: /^\/(lados|frases\/\d+\/s$)/ };
  var LISTAS = /^\/(opciones|elementos|parejas|frases|letras|tarjetas|items|preguntas|parrafos)\//;
  C.comparar = function (antes, ahora, av, inv) {
    var out = [], A = C.piezas(antes), B = C.piezas(ahora), hay = Object.create(null), ks = [], idsA = antes.secciones.map(function (s) { return s.id; }), idsB = ahora.secciones.map(function (s) { return s.id; });
    av.forEach(function (w) { if (!w.ref || !w.ref.n) { if (w.p && w.p.dicho) { return; } hay[w.c] = 1; if (w.c === "sin_colocar" || w.c === "cortados") { ks = ks.concat(w.p.ks.map(function (k) { return inv.by[k] ? inv.by[k].texto : ""; })); } } });
    function global(r, h1, h2) { return !!(hay.sin_leer && !h1[r] || hay.sin_alt && /\/imagen\/alt$/.test(r) && !h1[r] || hay.claves && !h1[r] || ks.length && (!h1[r] && ks.indexOf(h2[r]) >= 0 || !h2[r] && ks.indexOf(h1[r]) >= 0)); }
    function nuevaPedida(y) { if (hay.sin_recoger || hay.sin_leer || (hay.test_pocas && y.b === "test") || (hay.pre_pocas && y.b === "pre")) { return true; } var h = ks.length ? hojas(y.o, inv) : null, v = h ? Object.keys(h).filter(function (r) { return r !== "/tipo" && r !== "/dispo" && r !== "/estilo" && !/\/(id|alt)$/.test(r); }) : []; return !!h && v.some(function (r) { return ks.indexOf(h[r]) >= 0; }); }
    ["portada", "pre", "dia", "test"].forEach(function (b) {
      var a = A.filter(function (x) { return x.b === b; }), z = B.filter(function (x) { return x.b === b; }), par = [];
      if (a.length === z.length && a.every(function (x, i) { return x.o.tipo === z[i].o.tipo; })) { par = a.map(function (x, i) { return [x, z[i]]; }); }
      else {
        var fa = a.map(function (x) { return firma(x.o, inv); }), fz = z.map(function (x) { return firma(x.o, inv); }), n = a.length, m = z.length, t = [], i, j;
        for (i = n; i >= 0; i--) { t[i] = []; for (j = m; j >= 0; j--) { t[i][j] = i === n || j === m ? 0 : fa[i] === fz[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]); } }
        i = j = 0; while (i < n || j < m) { if (i < n && j < m && fa[i] === fz[j]) { par.push([a[i++], z[j++]]); } else if (i < n && j < m && a[i].o.tipo === z[j].o.tipo && t[i + 1][j + 1] === t[i][j]) { par.push([a[i++], z[j++]]); } else if (j >= m || (i < n && t[i + 1][j] >= t[i][j + 1])) { par.push([a[i++], null]); } else { par.push([null, z[j++]]); } }
      }
      par.forEach(function (q) {
        var x = q[0], y = q[1];
        if (!x && nuevaPedida(y)) { return; }
        if (!x) { out.push({ c: "nueva", ref: refDe(y, inv), ahora: una(firmaTexto(y.o, inv), 160), y: y.o }); return; }
        if (!y) { out.push({ c: "quitada", ref: refDe(x, inv), antes: una(firmaTexto(x.o, inv), 160), x: x.o }); return; }
        if (b === "dia" && idsA[x.sec] !== idsB[y.sec] && idsB.indexOf(idsA[x.sec]) >= 0 && idsA.indexOf(idsB[y.sec]) >= 0) { out.push({ c: "mueve", ref: refDe(y, inv), antes: textoDe(antes.secciones[x.sec].nombre, inv), ahora: textoDe(ahora.secciones[y.sec].nombre, inv), de: idsA[x.sec], j: antes.secciones[x.sec].piezas.indexOf(x.o), y: y.o }); }
        var mios = av.filter(function (w) { return w.ref && w.ref.b === x.b && w.ref.n === x.n; }), h1 = hojas(x.o, inv), h2 = hojas(y.o, inv), dif = [];
        var letras = []; mios.forEach(function (w) { if (w.c === "rosco") { letras = letras.concat(w.p.letras.map(function (l) { return l.l; })); } if (w.c === "rosco_falta") { letras = letras.concat(w.p.letras); } });
        var libres = {}; mios.forEach(function (w) { if (w.c !== "pocas" && w.c !== "concurso_pocas") { return; } Object.keys(x.o).forEach(function (f) { if (!LISTAS.test("/" + f + "/") || !Array.isArray(y.o[f])) { return; } var sin = function (v) { return JSON.stringify(v, function (k, z) { return k === "id" ? undefined : z; }); }, n = y.o[f].map(sin); if (x.o[f].every(function (v) { var i = n.indexOf(sin(v)); if (i < 0) { return false; } n.splice(i, 1); return true; })) { libres[f] = 1; } }); });
        function pedida(r) { var ca = /^\/(\w+)\//.exec(r); if (ca && libres[ca[1]]) { return true; } return mios.some(function (w) { if (w.c === "rosco" || w.c === "rosco_falta") { var m = /^\/letras\/([^/]+)/.exec(r); return !!m && (letras.indexOf(m[1]) >= 0 || !Object.keys(h1).some(function (z) { return z.indexOf("/letras/" + m[1] + "/") === 0; })); } if (w.c === "concurso_mal") { var nq = /^\/preguntas\/(\d+)\//.exec(r); return !!nq && w.p.ns.indexOf(+nq[1] + 1) >= 0; }
          if (w.c === "pocas" || w.c === "concurso_pocas") { return LISTAS.test(r) && !(r in h1); } if (w.c === "sobran" || w.c === "concurso_n") { return LISTAS.test(r) && (!(r in h1) || !(r in h2)); }
          return !!PERMITE[w.c] && PERMITE[w.c].test(r); }) || global(r, h1, h2); }
        Object.keys(h1).concat(Object.keys(h2).filter(function (r) { return !(r in h1); })).forEach(function (r) { if ((h1[r] || "") !== (h2[r] || "") && !pedida(r)) { dif.push({ r: r, a: h1[r] || "", b: h2[r] || "" }); } });
        if (dif.length) { dif.sort(function (u, v) { return (/imagen|\/(d|c|forma|dispo|estilo)$/.test(u.r) ? 1 : 0) - (/imagen|\/(d|c|forma|dispo|estilo)$/.test(v.r) ? 1 : 0); }); out.push({ c: "cambia", ref: refDe(y, inv), antes: una(dif[0].a, 300), ahora: una(dif[0].b, 300), n: dif.length, x: x.o, y: y.o }); }
      });
    });
    out.slice().forEach(function (q) {
      if (q.c !== "quitada" || q.ref.b !== "dia") { return; } var f = JSON.stringify(hojas(q.x, inv)), m = B.filter(function (z) { return z.b === "dia" && JSON.stringify(hojas(z.o, inv)) === f && !A.some(function (a) { return a.b === "dia" && a.o !== q.x && JSON.stringify(hojas(a.o, inv)) === f; }); })[0]; if (!m) { return; }
      var a = A.filter(function (z) { return z.o === q.x; })[0], sa = antes.secciones[a.sec], i = out.indexOf(q); out = out.filter(function (z) { return z.c !== "nueva" || z.y !== m.o; }); i = out.indexOf(q);
      var sb = ahora.secciones[m.sec], na = textoDe(sa.nombre, inv), nb = textoDe(sb.nombre, inv); out[i] = { c: "mueve", ref: refDe(m, inv), antes: na === nb ? "" : na, ahora: na === nb ? "" : nb, de: sa.id, j: sa.piezas.indexOf(q.x), y: m.o };
    });
    function cur(l) { var o = { titulo: textoDe(l.curso.titulo, inv), estilo: JSON.stringify(l.curso.tema || null), secciones: l.secciones.filter(function (s) { return s.piezas.length; }).map(function (s) { return textoDe(s.nombre, inv); }).join(" · "), duracion: l.curso.dur ? l.curso.dur + " min" : "" }; [["pretest", "pre"], ["test", "test"]].forEach(function (z) { var t = l[z[0]]; if (antes[z[0]] && ahora[z[0]]) { o["nota_" + z[1]] = t.pct + " %"; o["pres_" + z[1]] = [t.titulo, t.texto].filter(Boolean).join(" · "); } }); return o; }
    var c1 = cur(antes), c2 = cur(ahora); Object.keys(c1).forEach(function (q) { if (c1[q] !== c2[q]) { out.push({ c: "curso", q: q, ref: { b: "curso", n: 0 }, antes: q === "estilo" ? "" : una(c1[q], 300), ahora: q === "estilo" ? "" : una(c2[q], 300) }); } });
    return out;
  };
  function firmaTexto(o, inv) { var h = hojas(o, inv); return h["/titulo"] || h["/enunciado"] || h["/parrafos/0"] || h["/lista/0"] || o.tipo; }
  C.restaurar = function (lim, antes, d) {
    function donde(l, o) { var r = null; if (l.portada === o) { r = { l: l, f: "portada" }; } l.secciones.forEach(function (s, i) { var j = s.piezas.indexOf(o); if (j >= 0) { r = { a: s.piezas, j: j, s: i }; } }); ["pretest", "test"].forEach(function (k) { if (l[k]) { var j = l[k].preguntas.indexOf(o); if (j >= 0) { r = { a: l[k].preguntas, j: j, k: k }; } } }); return r; }
    if (d.c === "curso") {
      if (d.q === "titulo") { lim.curso.titulo = antes.curso.titulo; } else if (d.q === "estilo") { lim.curso.tema = antes.curso.tema; } else if (d.q === "duracion") { lim.curso.dur = antes.curso.dur; }
      else if (d.q === "secciones") { lim.secciones.forEach(function (s, i) { var a = antes.secciones.filter(function (z) { return z.id === s.id; })[0] || antes.secciones[i]; if (a) { s.nombre = a.nombre; } }); }
      else { var z = /pre$/.test(d.q) ? "pretest" : "test"; if (!lim[z] || !antes[z]) { return false; } if (/^nota/.test(d.q)) { lim[z].pct = antes[z].pct; } else { lim[z].titulo = antes[z].titulo; lim[z].texto = antes[z].texto; } }
      return true;
    }
    if (d.c === "mueve") { var m = donde(lim, d.y), a = lim.secciones.filter(function (s) { return s.id === d.de; })[0]; if (!m || !m.a || !a) { return false; } m.a.splice(m.j, 1); a.piezas.splice(Math.min(d.j, a.piezas.length), 0, d.y); return true; }
    if (d.c === "cambia") { var w = donde(lim, d.y); if (!w) { return false; } if (w.f) { lim.portada = d.x; } else { w.a[w.j] = d.x; } return true; }
    if (d.c === "nueva") { var v = donde(lim, d.y); if (!v) { return false; } if (v.f) { lim.portada = null; } else { v.a.splice(v.j, 1); if (v.k && !v.a.length) { lim[v.k] = null; } } return true; }
    if (d.c === "quitada") {
      var q = donde(antes, d.x); if (!q) { return false; } if (q.f) { lim.portada = d.x; return true; }
      if (q.k) { if (!lim[q.k]) { lim[q.k] = Object.assign({}, antes[q.k], { preguntas: [] }); } lim[q.k].preguntas.splice(q.j, 0, d.x); return true; }
      var s = lim.secciones[Math.min(q.s, lim.secciones.length - 1)]; if (!s) { lim.secciones.push({ id: "s1", nombre: "", piezas: [d.x] }); } else { s.piezas.splice(q.j, 0, d.x); } return true;
    }
    return false;
  };

  function rutaDe(s, u) { var o = s; (u.ruta || []).forEach(function (r) { o = o && o[r]; }); return o; }
  function pasaFormato(rt, t) {
    if (!rt || !rt.length) { return null; }
    function fmt(r) { var o = {}; ["b", "i", "u", "href"].forEach(function (k) { if (r[k] != null) { o[k] = r[k]; } }); return o; }
    var con = rt.filter(function (r) { return String(r.t).trim(); }), f0 = con[0] && JSON.stringify(fmt(con[0]));
    if (!con.length) { return null; } if (f0 !== "{}" && con.every(function (r) { return JSON.stringify(fmt(r)) === f0; })) { return [Object.assign({ t: t }, fmt(con[0]))]; }
    var out = [{ t: t }], hay = false;
    con.forEach(function (r) {
      var f = fmt(r), w = String(r.t).trim(); if (!Object.keys(f).length || w.length < 2) { return; }
      for (var i = 0; i < out.length; i++) {
        var a = out[i].lib === false ? -1 : out[i].t.indexOf(w); if (a < 0 || /[\p{L}\p{N}]/u.test(out[i].t.charAt(a - 1)) || /[\p{L}\p{N}]/u.test(out[i].t.charAt(a + w.length))) { continue; }
        var x = out[i].t; out.splice.apply(out, [i, 1].concat([{ t: x.slice(0, a) }, Object.assign({ t: w, lib: false }, f), { t: x.slice(a + w.length) }].filter(function (y) { return y.t; }))); hay = true; break;
      }
    });
    out.forEach(function (o) { delete o.lib; }); return hay ? out : null;
  }
  C._pasaFormato = pasaFormato;
  function pierde(p0, p, inv, animas, nombres, fondos, ver) {
    function cada(v, fn) { if (Array.isArray(v)) { v.forEach(function (x) { cada(x, fn); }); } else if (isObj(v)) { fn(v); Object.keys(v).forEach(function (k) { cada(v[k], fn); }); } }
    function enl(q) { var o = Object.create(null); cada(q.slides, function (x) { ["href", "link"].forEach(function (k) { if (typeof x[k] === "string" && x[k]) { o[x[k]] = o[x[k]] || x.t || x.text || ""; } }); if (typeof x.url === "string" && x.url && x.w != null && x.h != null) { o[x.url] = o[x.url] || x.text || ""; } }); return o; }
    function fmt(q) { var s = "\u0001"; cada(q.slides, function (x) { if (typeof x.t === "string" && (x.b || x.i || x.u)) { s += x.t + "\u0001"; } if (typeof x.text === "string" && (x.bold || x.italic)) { s += x.text + "\u0001"; } }); return s; }
    var e0 = enl(p0), e1 = enl(p), f1 = fmt(p), en = Object.keys(e0).filter(function (u) { return !e1[u] && !(u in e1); });
    var fm = inv.textos.filter(function (u) { return u.rt && u.rt.some(function (r) { return (r.b || r.i || r.u) && String(r.t).trim(); }) && u.rt.some(function (r) { return (r.b || r.i || r.u) && String(r.t).trim() && f1.indexOf(String(r.t).trim()) < 0; }); }).length;
    return { enlaces: en.map(function (u) { return { u: u, t: una(e0[u], 80) }; }), formato: fm, animaciones: animas, nombres: nombres, fondos: fondos, ver: ver, n: en.length + fm + animas + nombres + fondos + ver };
  }
  function escribe(s, u, t) {
    var o = rutaDe(s, u); if (!o) { return false; }
    if (u.tipo === "runs") { var best = null; o.runs.forEach(function (r) { if (!best || r.text.trim().length > best.text.trim().length) { best = r; } }); if (!best) { return false; } var v = VINETA.exec(o.runs.map(function (r) { return r.text; }).join("")); best.text = (v ? v[0] : "") + t; o.runs = [best]; return true; }
    if (u.tipo === "campo") { o[u.campo] = t; var fc = pasaFormato(u.rt, t); if (fc) { o[u.campo + "Rt"] = [{ k: "p", r: fc }]; } else { delete o[u.campo + "Rt"]; } return true; }
    if (u.tipo === "linea") {
      var ls = String(o[u.campo]).split("\n"); if (ls[u.linea] == null) { return false; } var m = VINETA.exec(ls[u.linea]), rt = o[u.campo + "Rt"], nv = (m ? m[0] : "") + t;
      if (Array.isArray(rt) && rt.length === ls.length) { rt[u.linea] = { k: rt[u.linea].k, r: (m ? [{ t: m[0] }] : []).concat(pasaFormato(u.rt, t) || [{ t: t }]) }; } else { delete o[u.campo + "Rt"]; }
      ls[u.linea] = nv; o[u.campo] = ls.join("\n"); return true;
    }
    return false;
  }
  C.construir = function (p0, arre, inv, aj, dec, fotos) {
    dec = dec || {}; var p = JSON.parse(JSON.stringify(p0)), lim = arre.lim, lang = CS.cl(p.lang), pl = C.plan(p0, lim, inv, aj), mant = aj.diseno !== "redisenar";
    var rec = { recortes: 0, faltanFotos: [], escritos: 0, aTexto: 0, cortados: [], imagenesFuera: [] }, partidos = Object.create(null), bancoA = (fotos && fotos.banco) || {}, nuevas = [], W = p.size.w, H = p.size.h;
    var idMap = Object.create(null); CS.assets.forEach(function (v, k) { idMap[k] = k; });
    function t0(v) {
      if (typeof v === "string") { return { t: v, rt: null }; } if (!v) { return { t: "", rt: null }; } if (v.lit != null) { return { t: v.lit, rt: null }; }
      var k = v.k || v.de, u = inv.by[k]; if (!u) { return { t: "", rt: null }; }
      return v.n && C.usaIA(k, aj, dec) ? { t: v.n, rt: pasaFormato(u.rt, v.n) } : { t: u.texto, rt: u.rt, k: k };
    }
    function corta(t, n, suyo) { if (t.length > n && !suyo) { rec.recortes++; } return t.slice(0, n); }
    function ct(v, n) { var x = t0(v); return corta(x.t, n, !!x.k); }
    function pasa(v, n) { return t0(v).t.length > n; }
    function pon(o, f, v, n) { var x = t0(v), t = x.t.replace(/\s*\n\s*/g, " "); o[f] = corta(t, n, !!x.k); if (x.rt && o[f] === x.t) { o[f + "Rt"] = [{ k: "p", r: JSON.parse(JSON.stringify(x.rt)) }]; } return o; }
    function cuerpo(o, f, par, li, n) {
      var bl = par.map(function (v) { var x = t0(v); return { k: "p", r: x.rt ? JSON.parse(JSON.stringify(x.rt)) : [{ t: x.t }] }; }).concat(li.map(function (v) { var x = t0(v); return { k: "ul", r: x.rt ? JSON.parse(JSON.stringify(x.rt)) : [{ t: x.t }] }; }));
      bl = bl.filter(function (b) { return b.r.some(function (r) { return r.t.trim(); }); });
      var RT = window.CurioseaScorm.RT, full = RT.plain(bl), c = RT.clean(bl, n) || []; if (full.length > n) { rec.recortes++; }
      o[f] = RT.plain(c); if (RT.rich(c)) { o[f + "Rt"] = c; }
    }
    function foto(g) {
      if (!g) { return null; }
      var bid = g.banco || (g.buscar && dec.fotos && dec.fotos[g.id]) || null;
      if (bid) { var a = bancoA[bid]; if (!a) { if (rec.faltanFotos.indexOf(bid) < 0) { rec.faltanFotos.push(bid); } return { asset: null, alt: g.alt, dec: g.dec }; } var ph = CS.Banco.photo(bid), li = ph && ph.lic; if (li) { CS.Banco.setCredit(p, a, { s: "banco", id: bid, l: li.id, o: li.o, a: li.a, u: li.u }); } return { asset: a, alt: g.buscar && ph ? CS.Banco.txt(ph.d, lang) : g.alt, dec: g.dec, bank: { t: "b", id: bid } }; }
      if (g.curso) { var c = inv.imagenes.filter(function (x) { return x.c === g.curso; })[0]; if (c) { return { asset: c.asset, alt: c.alt || g.alt, dec: g.dec && !c.alt, bank: c.bank, pagina: c.pagina, cel: c.cel }; } }
      return { asset: null, alt: g.alt, dec: g.dec, busca: g.buscar };
    }
    function recortada(f) { return !!(f && f.bank && f.bank.t === "b" && SINFONDO[f.bank.id]); }
    function celdaImg(g) { var f = foto(g), c = CS.newCellElement("image", lang); if (f) { c.asset = f.asset; c.alt = f.alt; if (f.dec) { c.dec = true; } if (f.bank) { c.bank = f.bank; } var as = f.asset && CS.assets.get(f.asset); if (f.pagina || (as && (as.w / as.h > 2 || as.w / as.h < 0.6)) || recortada(f)) { c.fit = "contain"; } if (f.busca && !f.asset) { c.busca = f.busca.slice(0, 100); } if (f.cel) { ["fit", "focus", "zoom", "flip"].forEach(function (k) { if (f.cel[k] != null) { c[k] = f.cel[k]; } }); } } return c; }
    function busca(o, g) { var f = foto(g); if (f && f.busca && !f.asset) { o.busca = f.busca.slice(0, 100); } }
    function refImg(g) { var f = foto(g); if (!f || !f.asset) { return undefined; } var r = CS.Img.make(f.asset); r.alt = f.alt || ""; r.decorative = !!f.dec; if (recortada(f)) { r.fit = "contain"; } return r; }
    function texto(titulo, par, li, o) { var c = CS.newCellElement("text", lang); pon(c, "title", titulo, 300); cuerpo(c, "body", par || [], li || [], 5000); var n = c.body.length; c.size = o && o.s || (n > (o && o.img ? 380 : 800) ? "s" : "m"); return c; }
    function maqueta(id, cells) { var s = CS.newLayoutSlide(id); cells.forEach(function (c, i) { s.cells[i] = c; }); return s; }
    function trozos(l, max) { if (l.length <= max) { return [l]; } var n = Math.ceil(l.length / max), o = [], i = 0; for (var k = 0; k < n; k++) { var t = Math.ceil((l.length - i) / (n - k)); o.push(l.slice(i, i + t)); i += t; } return o; }
    function frases(v, max) { var x = t0(v), o = [], s = ""; if (x.t.length <= max) { return [v]; } (x.t.match(/[^.!?…]*[.!?…]+["»”)]*\s*|[^.!?…]+$/g) || [x.t]).forEach(function (f) { while (f.length > max) { var c = f.lastIndexOf(" ", max - s.length); if (c < 1) { if (s) { o.push(s); s = ""; continue; } c = max; } o.push(s + f.slice(0, c)); s = ""; f = f.slice(c).replace(/^\s+/, ""); } if (s.length + f.length > max) { o.push(s); s = ""; } s += f; }); if (s.trim()) { o.push(s); } if (x.k) { partidos[x.k] = 1; } return o.map(function (f) { return { lit: f.trim() }; }); }
    function aTexto(o) {
      rec.aTexto++; var ps = [];
      if (o.tarjetas) { var sin = o.tarjetas.filter(function (c) { return !c.imagen; }); if (sin.length) { ps.push({ parrafos: sin.reduce(function (a, c) { return a.concat([c.a, c.r]); }, []) }); } o.tarjetas.forEach(function (c) { if (c.imagen) { ps.push({ parrafos: [c.a, c.r], imagen: c.imagen }); } }); }
      else { ps.push({ parrafos: o.items.reduce(function (a, c) { return a.concat([c.titulo, c.texto]); }, []) }); }
      return ps.reduce(function (a, q, i) { return a.concat(diapositivas({ tipo: "contenido", titulo: i ? "" : o.titulo, parrafos: q.parrafos.filter(function (v) { return t0(v).t; }), lista: [], imagen: q.imagen || null, dispo: q.imagen ? "der" : "texto" })); }, []);
    }
    function diapositivas(o, ref) {
      var t = o.tipo;
      if (t === "portada") { var cv = { type: "cover", d: !mant && o.d || (o.imagen ? "side" : "theme") }; pon(cv, "kick", o.kick, 80); pon(cv, "sub", o.sub, 300); delete cv.kickRt; delete cv.subRt; var ci = refImg(o.imagen); busca(cv, o.imagen); if (ci) { cv.img = ci; } else if (!o.imagen && (cv.d === "side" || cv.d === "full" || cv.d === "card")) { cv.d = "theme"; } if (ci && (cv.d === "theme" || cv.d === "center")) { cv.d = "side"; }
        var sob = [[o.titulo, 200], [o.kick, 80], [o.sub, 300]].filter(function (y) { return pasa(y[0], y[1]); }).map(function (y) { return y[0]; }); return [cv].concat(sob.length ? diapositivas({ tipo: "contenido", titulo: "", parrafos: sob, lista: [], imagen: null, dispo: "texto" }) : []); }
      if (t === "contenido") {
        if (pasa(o.titulo, 300)) { return diapositivas(Object.assign({}, o, { titulo: "", parrafos: [o.titulo].concat(o.parrafos) })); }
        var gr = [], g0 = null; o.parrafos.map(function (v) { return ["p", v]; }).concat(o.lista.map(function (v) { return ["l", v]; })).forEach(function (y) { frases(y[1], 4800).forEach(function (v) { var n = t0(v).t.length + 1; if (!g0 || g0.n + n > 4900) { g0 = { n: 0, p: [], l: [] }; gr.push(g0); } g0.n += n; g0[y[0]].push(v); }); });
        if (gr.length > 1) { return gr.reduce(function (a, y, i) { return a.concat(diapositivas(Object.assign({}, o, { titulo: i ? "" : o.titulo, parrafos: y.p, lista: y.l, imagen: i ? null : o.imagen }))); }, []); }
        var ill = !mant && o.fondo && !o.imagen ? CS.fondoIll(o.fondo) : null, pal = o.parrafos.concat(o.lista, [o.titulo]).map(function (v) { return t0(v).t; }).join(" ").split(/\s+/).length;
        if (ill && pal > 45) { ill = null; }
        if (o.dispo === "col" && !o.imagen && o.titulo && o.lista.length >= 2 && o.lista.length <= 12 && o.parrafos.length <= 1) {
          var nc = o.lista.length > 6 ? 3 : 2, cs2 = trozos(o.lista, Math.ceil(o.lista.length / nc)), np = o.parrafos.length ? t0(o.parrafos[0]).t.length : 0, cuanto = np + o.lista.map(function (v) { return t0(v).t.length; }).reduce(function (a, b) { return a + b; }, 0);
          if (cs2.length === nc && np <= 600 && cuanto <= 1400) {
            var pid = !np ? "" : np <= 160 ? "14" : np <= 320 ? "22" : "30", lid = (pid ? (nc + 2) + "-tf" + pid : (nc === 2 ? "3-tf" : "")) || "";
            if (lid) { return [maqueta(lid, [texto(o.titulo, [], [], { s: "m" })].concat(pid ? [texto("", o.parrafos, [], { s: "s" })] : [], cs2.map(function (g) { return texto("", [], g, { s: "s" }); })))]; }
          }
        }
        if (!o.imagen) { var s1 = maqueta("1", [texto(o.titulo, o.parrafos, o.lista)]); if (ill) { s1.bg = { mode: "own", color: null, asset: null, preset: ill.id }; s1.mg = CS.illMg(ill, W, H); } return [s1]; }
        if (!o.titulo && !o.parrafos.length && !o.lista.length) { return [maqueta("1", [celdaImg(o.imagen)])]; }
        var tx = texto(o.titulo, o.parrafos, o.lista, { img: 1 });
        return [o.dispo === "arr" ? maqueta("2h-50", [celdaImg(o.imagen), tx]) : maqueta("2v-50", o.dispo === "izq" ? [celdaImg(o.imagen), tx] : [tx, celdaImg(o.imagen)])];
      }
      if (t === "tarjetas") {
        if (o.tarjetas.length === 1) { return diapositivas({ tipo: "contenido", titulo: o.titulo, parrafos: [o.tarjetas[0].a, o.tarjetas[0].r].filter(function (v) { return t0(v).t; }), lista: [], imagen: o.tarjetas[0].imagen, dispo: "der" }); }
        if (pasa(o.titulo, 300) || o.tarjetas.some(function (c) { return pasa(c.a, 2000) || pasa(c.r, 2000); })) { return aTexto(o); }
        return trozos(o.tarjetas, 4).map(function (g) {
          return maqueta({ 2: "3-t25", 3: "4-t1b3", 4: "5-t1b4" }[g.length] || "3-t25", [texto(o.titulo, [], [], { s: "m" })].concat(g.map(function (c) { var k = CS.newCellElement("card", lang); if (pasa(c.a, 300)) { k.front.title = ""; pon(k.front, "body", c.a, 2000); } else { pon(k.front, "title", c.a, 300); } if (!t0(c.a).t) { k.front.title = ""; } pon(k.back, "body", c.r, 2000); var im = refImg(c.imagen); busca(k.front, c.imagen); if (im) { k.front.img = im; } return k; })));
        });
      }
      if (t === "pasos" && (pasa(o.titulo, 200) || o.items.some(function (x) { return pasa(x.titulo, 120) || pasa(x.texto, 600); })) || t === "infografia" && (pasa(o.titulo, 200) || o.items.some(function (x) { return pasa(x.titulo, 200) || pasa(x.texto, 600); }))) { return aTexto(o); }
      if (t === "pasos") { return trozos(o.items, CS.STEPS_MAX).map(function (g) { var c = CS.newSteps(); c.eyebrow = ""; c.sub = ""; delete c.ej; pon(c, "title", o.titulo, 200); c.items = g.map(function (x) { var it = CS.newStepItem(); pon(it, "title", x.titulo, 120); pon(it, "body", x.texto, 600); return it; }); return maqueta("1", [c]); }); }
      if (t === "infografia") { return trozos(o.items, CS.INFO_MAX).map(function (g) { var c = CS.newInfographic(); delete c.ej; c.type = o.estilo; pon(c, "title", o.titulo, 200); c.items = g.map(function (x) { var it = CS.newInfoItem("chevron-next"); pon(it, "title", x.titulo, 200); pon(it, "body", x.texto, 600); return it; }); return maqueta("1", [c]); }); }
      if (t === "pregunta") { return [preg(o)]; }
      if (t === "conversacion") {
        var L = function (a) { return a.map(function (l) { return [l.w, ct(l.t, 600)]; }); }, ri = function (g) { var r = refImg(g); if (r) { delete r.fit; } return r; }, cut = function (g) { var ph = g && g.banco && CS.Banco.photo(g.banco); return !!(ph && ph.c.indexOf("conversaciones") >= 0); };
        var sl = CS.Conversa.armar({ titulo: ct(o.titulo, 300), img: ri(o.imagen), cut: cut(o.imagen), guion: L(o.guion), pregunta: ct(o.pregunta, 300), v: o.v, y: o.porque ? ct(o.porque, 600) : "",
          resp: o.respuestas.map(function (c) { var g = o.fin && (c.v === "b" ? o.fin.b : c.v ? o.fin.x : null); return { t: ct(c.texto, 300), guion: L(c.guion), v: c.v, y: ct(c.porque, 600), img: g ? ri(g) : null, cut: cut(g) }; }) }, lang);
        return [sl];
      }
      if (t === "decision") {
        var dc = CS.newCellElement("decision", lang); pon(dc, "prompt", o.enunciado, 1000); dc.options = o.opciones.map(function (c) { var y = { id: CS.uid("o"), text: "", correct: c.buena }; return pon(y, "text", c.texto, 300); });
        while (dc.options.length < 2) { dc.options.push(CS.Branches.newOpt()); }
        var ds = [o.imagen ? maqueta("2v-50", [dc, celdaImg(o.imagen)]) : maqueta("1", [dc])];
        dc.options.forEach(function (_, i) { var cs = (o.opciones[i] && o.opciones[i].cons || []).reduce(function (a, y) { return a.concat(diapositivas(y)); }, []).slice(0, 5); if (!cs.length) { cs = [CS.newLayoutSlide("1")]; } cs.forEach(function (s) { s.br = i; ds.push(s); }); });
        return ds;
      }
      var g = { type: "game", title: "", bg: "theme", grade: "practice", pct: 70, game: t }; pon(g, "title", o.titulo, 200); delete g.titleRt; if (!g.title) { g.title = CS.Juegos.make(t, lang).title; }
      if (t === "rosco") { var qs = dec.sinLetras && dec.sinLetras[ref]; g.tries = 2; g.items = o.letras.filter(function (c) { return !c.fuera && !c.repetida && !(qs && C.letraMal(c)); }).map(function (c) { return { l: c.l, c: c.c, d: ct(c.d, 500), a: corta(c.a, 80), alt: c.alt.slice(0, 400), h: c.h }; }); return g.items.length ? [g] : []; }
      if (t === "concurso") { var n = o.preguntas.length, lv = n >= 15 ? 15 : n >= 10 ? 10 : 5; if (n < 5) { return []; } g.levels = lv; g.safe = CS.Juegos.SAFE[lv][0]; g.qs = o.preguntas.slice(0, lv).map(function (c, i) { return { d: c.d == null ? Math.min(2, Math.floor(i * 3 / lv)) : c.d, q: ct(c.q, 500), o: c.o.map(function (z) { return ct(z, 200); }), k: Math.max(0, c.k), e: ct(c.e, 600) }; }); return [g]; }
      if (t === "desliza") { g.shuffle = true; g.tpl = "custom"; g.sides = [0, 1].map(function (i) { return { n: (o.lados[i] || "").slice(0, 24) }; }); g.cards = o.frases.filter(function (c) { return c.s >= 0; }).slice(0, 20).map(function (c) { return { t: ct(c.t, 300), s: c.s }; }); return g.cards.length ? [g] : []; }
      return [];
    }
    function preg(o) {
      var qt = { unica: "single", multiple: "multiple", vf: "truefalse", huecos: "cloze", ordenar: "order", relacionar: "match" }[o.modo], q = CS.newQuestion(qt, lang); delete q.ej; q.prompt = "";
      pon(q, "prompt", o.enunciado, 1000); pon(q, "fbOk", o.bien, 1000); pon(q, "fbKo", o.mal, 1000);
      if (o.opciones) { q.options = o.opciones.map(function (c) { return pon({ id: CS.uid("o"), text: "", correct: c.correcta }, "text", c.texto, 500); }); while (q.options.length < 2) { q.options.push({ id: CS.uid("o"), text: "", correct: false }); } }
      if (o.modo === "vf") { q.options.forEach(function (x, i) { x.correct = o.correcta === null ? false : (i === 0) === o.correcta; }); }
      if (o.modo === "huecos") { q.text = corta(o.texto, 3000); q.mode = o.forma; q.distract = o.distractores.join(", "); }
      if (o.modo === "ordenar") { q.items = o.elementos.slice(0, 8).map(function (v) { return { text: ct(v, 300) }; }); }
      if (o.modo === "relacionar") { q.pairs = o.parejas.slice(0, 8).map(function (c) { return { l: ct(c.a, 300), r: ct(c.b, 300) }; }); q.mode = "lines"; }
      var im = refImg(o.imagen); busca(q, o.imagen); if (im) { q.img = im; } return q;
    }
    function limpia(l) { return l.map(function (s) { var c = CS.cleanSlide(s, W, H, idMap, lang); if (c && typeof s.br === "number") { c.br = s.br; } return c; }).filter(Boolean); }

    var blo = inv.bloques.filter(function (b) { return !b.vacia || (!lim.portada && !C.piezas(lim).length); }), sal = [], puesto = [], secNueva = !(p.sections || []).length && (lim.secciones.filter(function (s) { return s.piezas.length; }).length > 1 || (lim.pretest && p.pretest !== true && lim.pretest.preguntas.length > 2));
    var secIds = Object.create(null), secs = [];
    function secDe(i) { var s = lim.secciones[i]; if (!s) { return null; } if (!secIds[i]) { var id = llano(s.id).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "s" + (i + 1); while (secs.some(function (x) { return x.id === id; })) { id += "-" + (i + 1); } secIds[i] = id; secs.push({ id: id, name: corta(t0(s.nombre).t.replace(/\s+/g, " ").trim(), 80, !!t0(s.nombre).k) || CS.dflt("secUntitled", lang) }); } return secIds[i]; }
    function viejo(b) { return { b: b, ss: b.si.map(function (i) { return p.slides[i]; }) }; }
    var animadas = [], puestas = [], conNombre = [], propios = [], conVer = [], veo = [], nombrePuesto = Object.create(null);
    function hereda(sus, ss) {
      var viejas = sus.map(function (b) { return p0.slides[b.si[0]]; }), por = Object.create(null), idx = Object.create(null); if (!viejas.length || !ss.length) { return; }
      viejas.forEach(function (s) {
        (s.type === "layout" ? s.cells || [] : []).forEach(function (c) { if (!c) { return; } var k = c.kind === "imagetext" ? "image" : c.kind; (por[k] = por[k] || []).push(c); if (c.anim && animadas.indexOf(c) < 0) { animadas.push(c); } if (c.kind === "infographic" && c.mustView && conVer.indexOf(c) < 0) { conVer.push(c); } if (c.kind === "infographic" && c.back && c.back.mode !== "none" && propios.indexOf(c) < 0) { propios.push(c); } });
        if (s.type === "layout" && s.bg && s.bg.mode === "own" && (s.bg.asset || s.bg.color || s.bg.preset) && propios.indexOf(s) < 0) { propios.push(s); }
        if (s.type === "content" && !pagina(s) && s.bg && s.bg.asset && propios.indexOf(s) < 0) { propios.push(s); }
        if (String(s.name || "").trim() && conNombre.indexOf(s) < 0) { conNombre.push(s); if (!ss[0].name) { ss[0].name = s.name; nombrePuesto[s.id] = 1; } }
      });
      ss.forEach(function (s) {
        if (viejas.every(function (v) { return v.hide === true; })) { s.hide = true; }
        (s.cells || []).forEach(function (c) { if (!c) { return; } var i = idx[c.kind] = idx[c.kind] == null ? 0 : idx[c.kind] + 1, v = (por[c.kind] || [])[i]; if (!v) { return; } if (v.anim) { c.anim = JSON.parse(JSON.stringify(v.anim)); puestas.push(v); } if (c.kind === "infographic" && v.mustView) { c.mustView = true; veo.push(v); } });
      });
    }
    var de0 = Object.create(null), hacen = Object.create(null); p0.slides.forEach(function (s, i) { de0[s.id] = i; });
    function activa(c) { return !!c && (c.kind === "card" || c.kind === "steps" || c.kind === "infographic"); }
    function nuevo(a) {
      var o = a.x.o; if (a.con.length) { var quitar = []; a.con.forEach(function (b) { quitar = quitar.concat(b.claves); }); o = JSON.parse(JSON.stringify(o)); mapeaPieza(o, function (v) { return isObj(v) && quitar.indexOf(v.k || v.de) >= 0 ? "" : v; }); ["parrafos", "lista"].forEach(function (f) { if (o[f]) { o[f] = o[f].filter(Boolean); } }); if (o.tarjetas) { o.tarjetas = o.tarjetas.filter(function (c) { return c.a || c.r; }); } if (o.items) { o.items = o.items.filter(function (c) { return c.titulo || c.texto; }); } }
      var ss = limpia(diapositivas(o, C.refk(a.x))), sec0 = a.sus.map(function (b) { return p.slides[b.si[0]].sec; }).filter(Boolean)[0];
      ss.forEach(function (s) { if (secNueva && a.x.sec != null) { s.sec = secDe(a.x.sec); } else if (sec0) { s.sec = sec0; } });
      hereda(a.sus, ss);
      if (ss.length) { nuevas.push({ ref: refDe(a.x, inv), o: a.x.o, ids: ss.map(function (s) { return s.id; }), sus: a.sus.length }); ss.forEach(function (s) { if (a.sus.length) { de0[s.id] = Math.max.apply(null, a.sus.map(function (b) { return b.si[0]; })); } }); }
      a.sus.forEach(function (b) { var k = b.si[0]; if (p0.slides[k].cells && p0.slides[k].cells.some(activa)) { hacen[k] = hacen[k] || ss.some(function (s) { return s.type === "question" || s.type === "game" || (s.cells || []).some(function (c) { return activa(c) || !!c && c.kind === "decision"; }); }); } });
      return { n: a, ss: ss };
    }
    if (mant && dias(inv).length) {
      var detras = Object.create(null), ult = blo.length - 1, salta = function (j) { return blo[j + 1] && blo[j + 1].tipo === "armazon" ? j + 1 : j; };
      pl.piezas.forEach(function (a) {
        if (a.accion === "funde") { if (secNueva && a.x.sec != null) { a.con.forEach(function (b) { b.si.forEach(function (k) { p.slides[k].sec = secDe(a.x.sec); }); }); } return; }
        if (a.accion === "fuera") { return; }
        var y = a.sitio || { f: "fin" }, d = y.f === "fin" ? ult : y.f === "antes" ? y.i - 1 : salta(y.i); (detras[d] = detras[d] || []).push(nuevo(a));
      });
      (detras[-1] || []).forEach(function (x) { sal.push(x); });
      blo.forEach(function (b, i) { sal.push(viejo(b)); (detras[i] || []).forEach(function (x) { sal.push(x); }); });
    } else {
      var orden = pl.piezas.slice(), v0 = orden.findIndex(function (a) { return a.sus.length || a.con.length; }); if (v0 > 0 && orden[v0].x.b !== "portada") { var ant = orden.slice(0, v0).filter(function (a) { return a.sitio && a.sitio.f === "tras"; }); if (ant.length) { orden = orden.filter(function (a) { return ant.indexOf(a) < 0; }); orden.splice.apply(orden, [v0 - ant.length + 1, 0].concat(ant)); } }
      orden.forEach(function (a) {
        if (a.accion === "fuera") { return; }
        if (a.accion === "funde") { a.con.forEach(function (b) { if (puesto.indexOf(b) < 0) { puesto.push(b); var v = viejo(b); if (secNueva && a.x.sec != null) { v.ss.forEach(function (s) { s.sec = secDe(a.x.sec); }); } sal.push(v); } }); return; }
        sal.push(nuevo(a));
      });
      blo.forEach(function (b, i) {
        if (puesto.indexOf(b) >= 0 || pl.sustituidos.indexOf(b) >= 0) { return; }
        var at = -1; for (var j = i - 1; j >= 0 && at < 0; j--) { for (var k = sal.length - 1; k >= 0; k--) { if (sal[k].b === blo[j] || (sal[k].n && sal[k].n.sus.indexOf(blo[j]) >= 0)) { at = k; break; } } }
        if (at < 0 && sal[0] && sal[0].n && sal[0].n.x.b === "portada") { at = 0; }
        if (at >= 0 && b.tipo !== "armazon") { while (sal[at + 1] && sal[at + 1].n && sal[at + 1].n.sitio && sal[at + 1].n.sitio.f === "tras") { at++; } }
        puesto.push(b); sal.splice(at + 1, 0, viejo(b));
      });
    }
    var z0 = CS.Quiz.zone(p), cola = z0.a >= 0 ? p.slides.slice(z0.a) : p.slides.filter(function (s) { return s.type === "result"; });
    var cuerpoN = []; sal.forEach(function (x) { x.ss.forEach(function (s) { if (s && cola.indexOf(s) < 0) { cuerpoN.push(s); } }); });
    var cola0 = Object.create(null); cola.forEach(function (s) { if (s) { cola0[s.id] = 1; } });
    rec.aSoloTexto = Object.keys(hacen).filter(function (k) { return !hacen[k]; }).map(Number);

    var tt = [lim.portada && lim.portada.titulo, lim.curso.titulo].filter(Boolean), tk = tt.filter(isObj)[0];
    if (tk && !(mant && dias(inv).length && !(tk.k === inv.tituloClave || tk.de === inv.tituloClave))) { var nt = t0(tk); if (nt.t) { p.title = corta(nt.t, 200, !!nt.k); } } else if (inv.tituloPorDefecto && tt[0]) { p.title = corta(t0(tt[0]).t, 200) || p.title; }
    if (!mant && lim.curso.tema) {
      var tm = lim.curso.tema, th = p.theme, cb = CS.THEME_COMBOS.filter(function (x) { return x.id === tm.colores; })[0], ty = CS.THEME_TYPES.filter(function (x) { return x.id === tm.letra; })[0], co = CS.THEME_CORNERS.filter(function (x) { return x.id === tm.esquinas; })[0], fo = th.fondo;
      if (cb) { th.primary = cb.primary; th.secondary = cb.secondary; th.text = cb.text; p.accent = cb.primary; } if (ty) { th.fontHead = ty.fontHead; th.fontBody = ty.fontBody; delete th.fbase; } if (co) { th.radius = co.radius; }
      p.theme = CS.cleanTheme(th, p.accent); if (tm.fondo) { if (tm.fondo === "suave") { p.theme.bg = CS.softBg(p.theme); } fo = tm.fondo === "liso" || tm.fondo === "suave" ? null : CS.cleanCourseFondo({ preset: tm.fondo }, function () { return null; }); } if (fo) { p.theme.fondo = fo; }
    }
    if (!p.duration && (lim.curso.dur || C.minutos(aj.duracion))) { var dm = C.minutos(aj.duracion) || lim.curso.dur; if (dm >= 1 && dm <= 600) { p.duration = dm; } }
    if (secNueva && secs.length) { p.sections = secs; var pr = secs[0].id; cuerpoN.forEach(function (s) { if (s.sec && secs.some(function (x) { return x.id === s.sec; })) { pr = s.sec; } else { s.sec = pr; } }); }
    else if ((p.sections || []).length) { var pv = null; cuerpoN.forEach(function (s) { if (s.sec) { pv = s.sec; } else if (pv && s.type !== "cover") { s.sec = pv; } }); }

    function secPre(id) {
      var i = lim.secciones.findIndex(function (s) { return s.id === id; }); if (i < 0) { return null; } if (secNueva) { return secIds[i] || null; }
      var nv = nuevas.filter(function (x) { return x.ref.b === "dia" && lim.secciones[i].piezas.indexOf(x.o) >= 0; })[0], sl = nv && cuerpoN.filter(function (s) { return s.id === nv.ids[0]; })[0];
      if (!sl) { var pz = pl.piezas.filter(function (a) { return lim.secciones[i].piezas.indexOf(a.x.o) >= 0 && a.con.length; })[0]; sl = pz && p.slides[pz.con[0].si[0]]; }
      return sl && sl.sec || null;
    }
    var preQ = [], testQ = [];
    if (lim.pretest && p.pretest !== true && lim.pretest.preguntas.length >= 1 && (p.sections || []).length) {
      preQ = limpia(lim.pretest.preguntas.map(preg)); preQ.forEach(function (q, i) { q.pt = true; var e = secPre(lim.pretest.preguntas[i].seccion); if (e) { q.ev = e; } nuevas.push({ ref: { b: "pre", n: i + 1, tipo: "pregunta" }, o: lim.pretest.preguntas[i], ids: [q.id], sus: 0 }); });
      p.pretest = true; p.pretestPct = lim.pretest.pct; p.ptAfterCover = true; rec.pretest = preQ.length;
      var ix = cuerpoN.findIndex(function (s) { return s.type === "index" && s.fixed; }), at0 = ix >= 0 ? ix + 1 : cuerpoN[0] && CS.Pretest.isCover(cuerpoN[0]) ? 1 : 0;
      cuerpoN.splice.apply(cuerpoN, [at0, 0, { id: CS.uid("s"), type: "ptintro", title: lim.pretest.titulo, text: lim.pretest.texto }].concat(preQ, [CS.Pretest.newItin()]));
    }
    if (lim.test) {
      testQ = limpia(lim.test.preguntas.map(preg)); testQ.forEach(function (q, i) { nuevas.push({ ref: { b: "test", n: i + 1, tipo: "pregunta" }, o: lim.test.preguntas[i], ids: [q.id], sus: 0 }); });
      if (CS.Quiz.on(p0)) { var fi = cola.findIndex(function (s) { return s.fin === true || s.type === "result"; }); cola = cola.slice(0, fi < 0 ? cola.length : fi).concat(testQ, fi < 0 ? [] : cola.slice(fi)); }
      else { p.completion = "quiz"; p.passScore = Math.round(lim.test.pct); cola = [{ id: CS.uid("s"), type: "qintro", title: lim.test.titulo, text: lim.test.texto }].concat(testQ, cola); }
      rec.test = testQ.length;
    }
    p.slides = cuerpoN.concat(cola);
    if (!p.slides.length) { p.slides = p0.slides; }
    var porId = Object.create(null); p.slides.forEach(function (s) { porId[s.id] = s; });
    var hechos = Object.create(null);
    cadaT(lim, function (v) { if (!isObj(v) || !v.n || hechos[v.de] || !C.usaIA(v.de, aj, dec)) { return; } var u = inv.by[v.de]; if (u && u.sid && porId[u.sid] && u.tipo !== "pagina") { hechos[v.de] = 1; if (escribe(porId[u.sid], u, v.n)) { rec.escritos++; } } });
    CS.Branches.norm(p); CS.Quiz.norm(p);
    var lug = p.slides.filter(function (s) { return !cola0[s.id]; });
    if (dias(inv).length) { nuevas.forEach(function (x) {
      if (x.ref.b !== "dia" || x.sus) { return; } var i = lug.findIndex(function (s) { return s.id === x.ids[0]; }), j = i - 1; if (i < 0) { return; }
      while (j >= 0 && (de0[lug[j].id] == null || typeof lug[j].br === "number")) { j--; }
      x.sitio = !lug.slice(i).some(function (s) { return de0[s.id] != null; }) ? { f: "fin" } : j < 0 ? { f: "ini" } : { f: "tras", n: C.num(p0, de0[lug[j].id]) };
    }); }
    if (I && I.multi(p)) { rec.traducciones = traducciones(p0, p); }
    var dichas = Object.create(null), vivas = Object.create(null), tj = []; p.slides.forEach(function (s) { vivas[s.id] = 1; });
    cadaT(lim, function (v) { if (isObj(v)) { var k = v.k || v.de; dichas[k] = v.n && C.usaIA(k, aj, dec) ? "ia" : dichas[k] || "o"; } });
    (function ve(v) { if (typeof v === "string") { tj.push(v); } else if (Array.isArray(v)) { v.forEach(ve); } else if (v && typeof v === "object") { Object.keys(v).forEach(function (k) { if (!/Rt$/.test(k)) { ve(v[k]); } }); } })([p.title, p.slides, p.sections || []]);
    var plano = tj.join("\u0001").replace(/\s+/g, " "), js = JSON.stringify(p.slides);
    inv.textos.forEach(function (u) { if (dichas[u.k] === "o" && !(u.sid && vivas[u.sid]) && !partidos[u.k] && plano.indexOf(u.texto.replace(/\s+/g, " ")) < 0 && (u.sid || !mant || !dias(inv).length)) { rec.cortados.push(u.k); } });
    pl.sustituidos.forEach(function (b) { b.imgs.forEach(function (c) { var y = inv.imagenes.filter(function (x) { return x.c === c; })[0]; if (y && js.indexOf('"' + y.asset + '"') < 0 && rec.imagenesFuera.indexOf(c) < 0) { rec.imagenesFuera.push(c); } }); });
    rec.pierde = pierde(p0, p, inv, animadas.filter(function (c) { return puestas.indexOf(c) < 0; }).length, conNombre.filter(function (s) { return !nombrePuesto[s.id]; }).length, propios.length, conVer.filter(function (c) { return veo.indexOf(c) < 0; }).length);
    return { proyecto: p, nuevas: nuevas, plan: pl, rec: rec };
  };
  function traducciones(a, b) {
    var n = 0;
    I.added(b).forEach(function (l) {
      var M = Object.create(null), lin = Object.create(null);
      I.texts(a, l).forEach(function (x) { var e = I.get(a, l, x.clave); if (!e || typeof e.t !== "string" || !e.t.trim() || e.h !== I.huella(x.valor, x.rt || null, x.max)) { return; } var v = String(x.valor).trim(); if (!M[v]) { M[v] = e; } var o = v.split("\n"), t = e.t.split("\n"); if (o.length === t.length) { o.forEach(function (y, i) { var q = y.replace(VINETA, "").trim(); if (q && !lin[q]) { lin[q] = t[i].replace(VINETA, "").trim(); } }); } });
      I.texts(b, l).forEach(function (x) {
        if (I.get(b, l, x.clave)) { return; } var v = String(x.valor).trim(); if (!v) { return; }
        if (M[v]) { if (I.set(b, l, x.clave, M[v].t)) { n++; } return; }
        var ls = v.split("\n"); if (ls.every(function (y) { return lin[y.replace(VINETA, "").trim()]; })) { var tr = ls.map(function (y) { return lin[y.replace(VINETA, "").trim()]; }), rt = x.rt && x.rt.length === ls.length ? x.rt.map(function (q, i) { return { k: q.k, r: [{ t: tr[i] }] }; }) : undefined; if (I.set(b, l, x.clave, tr.join("\n"), rt)) { n++; } }
      });
    });
    return n;
  }
  C.fotosDe = function (arre, inv, aj, dec, p) { var o = [], pl = C.plan(p, arre.lim, inv, aj), fuera = pl.piezas.filter(function (a) { return a.accion !== "nueva"; }).map(function (a) { return a.x.o; }); cadaImagen(arre.lim, function (g, x) { if (fuera.indexOf(x.o) >= 0) { return; } var b = g.banco || (g.buscar && dec && dec.fotos && dec.fotos[g.id]); if (b && o.indexOf(b) < 0) { o.push(b); } }); return o; };
  var SINFONDO = Object.create(null);
  async function sinFondo(bl) { try { var b = await createImageBitmap(bl, { resizeWidth: 24, resizeHeight: 24 }), c = document.createElement("canvas"); c.width = c.height = 24; var x = c.getContext("2d"); x.drawImage(b, 0, 0); b.close(); var d = x.getImageData(0, 0, 24, 24).data; return [0, 23, 24 * 23].some(function (i) { return d[i * 4 + 3] < 40; }); } catch (e) { return false; } }
  C.cargaFotos = async function (ids) {
    var m = {}; for (var i = 0; i < ids.length; i++) { try { if (!CS.Banco.photo(ids[i])) { continue; } var r = await fetch(CS.Banco.photoFile(ids[i]) + "?v=" + window.CurioseaScorm.version, { credentials: "same-origin" }); if (!r.ok) { continue; } var bl = await r.blob(); if (SINFONDO[ids[i]] == null) { SINFONDO[ids[i]] = await sinFondo(bl); } m[ids[i]] = await CS.Img.addUserImage(bl); } catch (e) {  } } return m;
  };
  C.propone = function (q, cat, n) {
    var raiz = function (w) { return w.length > 5 ? w.slice(0, 5) : w; }, pal = llano(q).split(" ").filter(function (w) { return w.length > 3; }).map(raiz); if (!pal.length) { return []; }
    return (cat && cat.fotos || []).filter(CS.Banco.enFotos).map(function (f) { var pt = 0, en = ["es", "en", "pt", "fr"].map(function (l) { return { a: llano(f.n[l]).split(" ").map(raiz), b: (llano(f.d[l]) + " " + llano(f.k && f.k[l])).split(" ").map(raiz) }; }); pal.forEach(function (w) { if (en.some(function (x) { return x.a.indexOf(w) >= 0; })) { pt += 2; } else if (en.some(function (x) { return x.b.indexOf(w) >= 0; })) { pt += 1; } }); return { f: f, pt: pt }; })
      .filter(function (x) { return x.pt >= 2; }).sort(function (a, b) { return b.pt - a.pt; }).slice(0, n || 4).map(function (x) { return x.f; });
  };
})();
