(function () {
  "use strict";
  var CS = window.CS, I = CS.Idiomas, h = CS.h;
  if (!I) { return; }
  var T = CS.TraducirIA = {};
  var BCP = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  var NATIVE = { es: "Español", en: "English", pt: "Português (Brasil)", fr: "Français" };
  var EN_NAME = { es: "Spanish", en: "English", pt: "Brazilian Portuguese", fr: "French" };
  var ADDRESS = {
    es: "Address the learner informally as «tú» (Spanish from Spain).",
    en: "Address the learner directly as «you».",
    pt: "Address the learner as «você» (Brazilian Portuguese, not European Portuguese).",
    fr: "Address the learner formally as «vous»."
  };
  var CONT = { es: "continúa", en: "continue", pt: "continue", fr: "continue" };
  var MAX_INPUT = 20 * 1048576, MAX_GLOS = 200, MAX_GLOS_LEN = 100;
  T.FORMATO = 1;
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function RT() { return window.CurioseaScorm && window.CurioseaScorm.RT; }
  function E() { return CS.Editor; }
  function proj() { return E() && E().project; }
  function orig(p) { return CS.cl(p.lang); }
  function normLang(x) { var m = /^([a-z]{2})(?:[-_][a-z]{2,4})?$/i.exec(String(x == null ? "" : x).trim()); return m && I.ok(m[1].toLowerCase()) ? m[1].toLowerCase() : null; }
  T.normLang = normLang;

  function cleanTerm(s) { return typeof s === "string" ? CS.noIso(s).replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_GLOS_LEN) : ""; }
  function cleanGlos(list) {
    var out = [], seen = Object.create(null);
    (Array.isArray(list) ? list : []).forEach(function (x) {
      if (out.length >= MAX_GLOS || !Array.isArray(x)) { return; }
      var a = cleanTerm(x[0]), b = cleanTerm(x[1]);
      if (a && b && !seen[a.toLowerCase()]) { seen[a.toLowerCase()] = 1; out.push([a, b]); }
    });
    return out;
  }
  T.glosario = function (p, lang) { return p && p.glos && has(p.glos, lang) ? cleanGlos(p.glos[lang]) : []; };
  T.setGlosario = function (p, lang, list) {
    if (I.added(p).indexOf(lang) < 0) { return false; }
    var g = cleanGlos(list);
    if (!p.glos || typeof p.glos !== "object") { p.glos = {}; }
    if (g.length) { p.glos[lang] = g; } else { delete p.glos[lang]; }
    if (!Object.keys(p.glos).length) { delete p.glos; }
    return true;
  };
  T.glosarioDeTexto = function (txt) {
    return String(txt || "").split(/\r?\n/).map(function (l) { var i = l.indexOf("="); return i > 0 ? [l.slice(0, i), l.slice(i + 1)] : null; }).filter(Boolean);
  };
  T.glosarioATexto = function (g) { return g.map(function (x) { return x[0] + " = " + x[1]; }).join("\n"); };
  var CID_RX = /^[a-z0-9]{8,24}$/;
  T.cid = function (p) {
    if (!CID_RX.test(p.cid || "")) { var a = new Uint32Array(3); crypto.getRandomValues(a); p.cid = Array.prototype.map.call(a, function (x) { return x.toString(36); }).join("").slice(0, 16); if (p.cid.length < 8) { p.cid += "00000000"; } }
    return p.cid;
  };
  (function hooks() {
    var save = I.toSave, open = I.open, remove = I.remove, add = I.add;
    if (typeof add === "function") {
      I.add = function (p) { var r = add.apply(this, arguments); if (r) { T.cid(p); } return r; };
    }
    if (typeof save === "function") {
      I.toSave = function (p, data) {
        delete data.glos;
        var r = save.apply(this, arguments);
        if (r && CID_RX.test(p.cid || "")) { data.cid = p.cid; }
        if (r && p.glos) { var o = {}; I.added(p).forEach(function (l) { var g = T.glosario(p, l); if (g.length) { o[l] = g; } }); if (Object.keys(o).length) { data.glos = o; } }
        return r;
      };
    }
    if (typeof open === "function") {
      I.open = function (data, project) {
        var r = open.apply(this, arguments);
        delete project.glos; delete project.cid;
        if (I.multi(project) && data && CID_RX.test(data.cid || "")) { project.cid = data.cid; }
        if (I.multi(project) && data && data.glos && typeof data.glos === "object" && !Array.isArray(data.glos)) {
          I.added(project).forEach(function (l) { if (has(data.glos, l)) { var g = cleanGlos(data.glos[l]); if (g.length) { if (!project.glos) { project.glos = {}; } project.glos[l] = g; } } });
        }
        return r;
      };
    }
    if (typeof remove === "function") {
      I.remove = function (p, lang) {
        var r = remove.apply(this, arguments);
        if (r != null && p.glos) { delete p.glos[lang]; if (!Object.keys(p.glos).length || !I.multi(p)) { delete p.glos; } }
        if (r != null && !I.multi(p)) { delete p.cid; }
        return r;
      };
    }
  })();

  function styled(r) { return !!(r.b || r.i || r.u || r.c || r.s || r.href); }
  function styleOf(r) { var o = {}; ["b", "i", "u", "c", "s", "href"].forEach(function (k) { if (r[k] != null) { o[k] = r[k]; } }); return o; }
  function sameStyle(a, b) { return ["b", "i", "u", "c", "s", "href"].every(function (k) { return (a[k] == null ? null : a[k]) === (b[k] == null ? null : b[k]); }); }
  function marked(rt) {
    var used = {}, n = 0, styles = {};
    rt.forEach(function (b) { b.r.forEach(function (r) { String(r.t).replace(MARK_RX, function (m, sl, d) { used[+d] = 1; return m; }); }); });
    function next() { do { n++; } while (used[n]); return n; }
    var lines = rt.map(function (b) {
      return b.r.map(function (r) { if (!styled(r)) { return r.t; } var k = next(); styles[k] = styleOf(r); return "[" + k + "]" + r.t + "[/" + k + "]"; }).join("");
    });
    return { text: lines.join("\n"), styles: styles, kinds: rt.map(function (b) { return b.k; }) };
  }
  function markedLike(rt, styles) {
    var used = {};
    return rt.map(function (b) {
      return b.r.map(function (r) {
        if (!styled(r)) { return r.t; }
        var st = styleOf(r), n = Object.keys(styles).filter(function (k) { return !used[k] && sameStyle(styles[k], st); })[0];
        if (!n) { return r.t; }
        used[n] = 1; return "[" + n + "]" + r.t + "[/" + n + "]";
      }).join("");
    }).join("\n");
  }
  var MARK_RX = /\[(\/?)(\d{1,3})\]/g;
  function marks(s) { var out = []; String(s).replace(MARK_RX, function (m) { out.push(m); return m; }); return out.sort(); }
  function unmark(text, info) {
    var lines = text.split("\n");
    if (lines.length !== info.kinds.length) { return { bad: "parrafos" }; }
    var blocks = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i], runs = [], open = null, buf = "", last = 0, m, rx = new RegExp(MARK_RX.source, "g");
      while ((m = rx.exec(line))) {
        buf += line.slice(last, m.index); last = rx.lastIndex;
        if (!has(info.styles, m[2])) { buf += m[0]; continue; }
        if (!m[1]) {
          if (open) { return { bad: "marcas" }; }
          if (buf) { runs.push({ t: buf }); } buf = "";
          open = m[2];
        } else {
          if (open !== m[2]) { return { bad: "marcas" }; }
          if (buf) { var r = { t: buf }, st = info.styles[open]; Object.keys(st).forEach(function (k) { r[k] = st[k]; }); runs.push(r); }
          buf = ""; open = null;
        }
      }
      if (open) { return { bad: "marcas" }; }
      buf += line.slice(last); if (buf) { runs.push({ t: buf }); }
      blocks.push({ k: info.kinds[i], r: runs });
    }
    return { rt: blocks, plain: blocks.map(function (b) { return b.r.map(function (r) { return r.t; }).join(""); }).join("\n") };
  }

  function stateOf(p, lang, x) {
    if (!String(x.valor || "").trim()) { return "vacio"; }
    var e = I.get(p, lang, x.clave);
    if (!e || typeof e.t !== "string" || !e.t.trim()) { return "falta"; }
    return e.h === I.huella(x.valor, x.rt || null, x.max) ? "listo" : "revisar";
  }
  function clozeKeys(p) {
    var o = Object.create(null);
    (p.slides || []).forEach(function (s) { if (s && s.type === "question" && s.qtype === "cloze" && typeof s.id === "string") { o[s.id + ".text"] = 1; } });
    return o;
  }
  function roscoInfo(p) {
    var o = Object.create(null);
    (p.slides || []).forEach(function (s) {
      if (s && s.type === "game" && s.game === "rosco" && Array.isArray(s.items)) {
        s.items.forEach(function (it) { if (it && typeof it.l === "string") { o[s.id + ".items." + (it.l === "Ñ" ? "ENYE" : it.l) + ".a"] = { l: it.l, c: !!it.c }; } });
      }
    });
    return o;
  }
  T.lista = function (p, lang) {
    var cz = clozeKeys(p);
    return I.texts(p, lang).map(function (x) {
      var e = { clave: x.clave, tipo: x.tipo, valor: x.valor, rt: x.rt || null, max: x.max, diapositiva: x.diapositiva, estado: stateOf(p, lang, x), cloze: !!cz[x.clave] };
      if (e.rt) { e.info = marked(e.rt); e.texto = e.info.text; } else { e.texto = String(x.valor); }
      return e;
    });
  };

  function instrucciones(p, lang, glos) {
    var o = orig(p), L = [
      "Translate every value in \"textos\" from " + EN_NAME[o] + " (" + BCP[o] + ") into " + EN_NAME[lang] + " (" + BCP[lang] + "). They are the texts of an online course.",
      "Reply with ONLY a JSON object inside a ```json code block, with exactly these four fields: \"lienzoo\", \"curso_id\", \"idioma\" and \"textos\". Copy \"lienzoo\", \"curso_id\" and \"idioma\" unchanged.",
      "In \"textos\" keep EXACTLY the same keys (codes such as \"s1abc.elements.e2.text#k3f9a2\"): do not translate, add, remove, rename or reorder them. Translate only the values.",
      ADDRESS[lang],
      "Keep unchanged: the marks [1] … [/1], [2] … [/2] (they mark formatted words such as bold text or links: put each pair around the translated words that correspond), anything in {braces}, and the line breaks (\\n) — same number of lines.",
      "In fill-in-the-blank texts (see \"notas\"), keep each [blank] in square brackets: translate the word inside; | separates accepted alternatives.",
      "Do not add HTML, Markdown, links or web addresses that are not in the original. Product names (Lienzoo, SCORM, LMS) stay as they are.",
      "This is corporate training: translate the meaning precisely; do not add, omit or soften content.",
      "Keep the answer options of a question of similar length to each other; do not make the correct option stand out.",
      "If your reply is too long, stop after a complete text. When the user writes \"continue\" (in any language, for example \"continúa\"), carry on right after the last complete text, without repeating anything."
    ];
    if (glos.length) { L.push("Always use the translations in \"glosario\" (original term → required translation)."); }
    L.push("\"notas\" explains some texts (maximum length, word-game letters). Do not return \"instrucciones\", \"glosario\" or \"notas\".");
    return L;
  }
  function notas(p, lang, list) {
    var R = roscoInfo(p), out = Object.create(null);
    list.forEach(function (x) {
      var n = [];
      if (x.cloze) { n.push("Fill-in-the-blank text: keep each [ ] blank and translate the word inside."); }
      if (has(R, x.clave)) { n.push("Answer of a word game for the letter " + R[x.clave].l + ": the translated answer should " + (R[x.clave].c ? "contain" : "start with") + " the letter " + R[x.clave].l + " (if it cannot, translate it anyway)."); }
      if (/\.tk\.[A-Za-z0-9]+\.w$/.test(x.clave)) { n.push("Name or role of a person in a conversation (who says the line): translate it the same way every time it appears."); }
      if (x.max <= 120) { n.push("At most " + x.max + " characters."); }
      if (n.length) { out[x.clave] = n.join(" "); }
    });
    return out;
  }
  function sinTraducir(v, x) {
    var a = String(v.plain || "").replace(/\s+/g, " ").trim(), b = String(x.texto || "").replace(MARK_RX, "").replace(/\s+/g, " ").trim();
    if (!a || a !== b.replace(/\s+/g, " ")) { return false; }
    var t = a.replace(VAR_RX, " ").replace(URL_RX, " ").replace(TAG_RX, " ");
    return t.split(/[^\p{L}\p{N}]+/u).some(function (w) { return /^\p{Ll}\p{L}{2,}$/u.test(w); });
  }
  function letraOk(v, info) {
    var up = String(v.plain || "").trim().toLocaleUpperCase(), L = info.l;
    if (L !== "Ñ") { up = up.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
    return info.c ? up.indexOf(L) >= 0 : up.indexOf(L) === 0;
  }
  function hcorta(x) { return I.huella(x.valor, x.rt || null, x.max).slice(0, 6); }
  T.json = function (p, lang, o) {
    o = o || {};
    if (I.added(p).indexOf(lang) < 0) { return null; }
    var list = T.lista(p, lang).filter(function (x) { return x.estado !== "vacio" && (o.todos || x.estado !== "listo"); });
    var glos = T.glosario(p, lang);
    var G = Object.create(null), X = Object.create(null);
    glos.forEach(function (g) { G[g[0]] = g[1]; });
    list.forEach(function (x) { X[x.clave + "#" + hcorta(x)] = x.texto; });
    var doc = { lienzoo: T.FORMATO, curso_id: T.cid(p), idioma: BCP[lang], original: BCP[orig(p)], curso: String(p.title || ""), instrucciones: instrucciones(p, lang, glos) };
    if (glos.length) { doc.glosario = G; }
    var N = notas(p, lang, list), NN = Object.create(null); list.forEach(function (x) { if (has(N, x.clave)) { NN[x.clave + "#" + hcorta(x)] = N[x.clave]; } }); if (Object.keys(NN).length) { doc.notas = NN; }
    doc.textos = X;
    return { texto: JSON.stringify(doc, null, 2), n: list.length };
  };

  function xesc(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  T.xliff = function (p, lang) {
    if (I.added(p).indexOf(lang) < 0) { return null; }
    var list = T.lista(p, lang).filter(function (x) { return x.estado !== "vacio"; }), glos = T.glosario(p, lang), R = notas(p, lang, list);
    var out = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2">',
       ' <file original="lienzoo-' + T.cid(p) + '" product-name="' + xesc(String(p.title || "")) + '" source-language="' + BCP[orig(p)] + '" target-language="' + BCP[lang] + '" datatype="plaintext" tool-id="lienzoo">',
      '  <header><tool tool-id="lienzoo" tool-name="Lienzoo"/>'];
    instrucciones(p, lang, glos).forEach(function (t) { out.push('   <note from="lienzoo">' + xesc(t) + '</note>'); });
    glos.forEach(function (g) { out.push('   <note from="glosario">' + xesc(g[0] + " = " + g[1]) + '</note>'); });
    out.push('  </header>', '  <body>');
    list.forEach(function (x) {
      var e = I.get(p, lang, x.clave), tgt = "", st = "needs-translation";
      if (x.estado === "listo" || x.estado === "revisar") { tgt = e.rt && x.info ? markedLike(e.rt, x.info.styles) : e.t; st = x.estado === "listo" ? "translated" : "needs-review-translation"; }
      out.push('   <trans-unit id="' + xesc(x.clave) + '" resname="' + xesc(x.clave) + '" maxwidth="' + x.max + '" size-unit="char" xml:space="preserve">' +
        '<source>' + xesc(x.texto) + '</source><target state="' + st + '">' + xesc(tgt) + '</target>' + (R[x.clave] ? '<note>' + xesc(R[x.clave]) + '</note>' : "") + '</trans-unit>');
    });
    out.push('  </body>', ' </file>', '</xliff>', "");
    return { texto: out.join("\n"), n: list.length };
  };

  function scan(s) {
    var n = s.length, i = 0, stack = [], loose = [], inT = [], meta = {}, sawT = false;
    function str(at) {
      var j = at + 1;
      while (j < n) { var c = s.charCodeAt(j); if (c === 92) { j += 2; continue; } if (c === 34) { break; } if (c < 32 && c !== 9) { return null; } j++; }
      if (j >= n) { return null; }
      try { return [JSON.parse(s.slice(at, j + 1)), j + 1]; } catch (e) { return null; }
    }
    function ws(j) { while (j < n && /\s/.test(s.charAt(j))) { j++; } return j; }
    function resync(from) { var nl = s.indexOf("\n", from); return nl < 0 ? n : nl + 1; }
    while (i < n) {
      var c = s.charAt(i);
      if (c === '"') {
        var a = str(i); if (!a) { i = resync(i + 1); continue; }
        var j = ws(a[1]);
        if (s.charAt(j) === ":") {
          var k = ws(j + 1), ch = s.charAt(k);
          if (ch === '"') {
            var b = str(k); if (!b) { i = resync(k + 1); continue; }
            var nx = ws(b[1]), nc = s.charAt(nx), cmt = nc === "/" && (s.charAt(nx + 1) === "/" || s.charAt(nx + 1) === "*");
            if (nx < n && nc !== "," && nc !== "}" && nc !== "]" && !cmt) { i = b[1]; continue; }
            if (cmt) { var ce = s.charAt(nx + 1) === "/" ? s.indexOf("\n", nx) : s.indexOf("*/", nx + 2); b[1] = ce < 0 ? n : (s.charAt(nx + 1) === "/" ? ce : ce + 2); }
            var ctx = stack.length ? stack[stack.length - 1] : undefined;
            if (ctx === "textos") { inT.push([a[0], b[0]]); }
            else if (ctx === undefined) { loose.push([a[0], b[0]]); }
            else if (ctx === null && stack.length === 1) { if (!has(meta, a[0])) { meta[a[0]] = b[0]; } if (I.KEY_RX.test(baseKey(a[0]))) { loose.push([a[0], b[0]]); } }
            i = b[1]; continue;
          }
          if (ch === "{" || ch === "[") { stack.push(a[0]); if (a[0] === "textos" && ch === "{") { sawT = true; } i = k + 1; continue; }
          i = k; continue;
        }
        i = a[1]; continue;
      }
      if (c === "{" || c === "[") { stack.push(null); }
      else if (c === "}" || c === "]") { stack.pop(); }
      i++;
    }
    return { pairs: sawT ? inT : loose.concat(inT), meta: meta, textos: sawT };
  }
  function baseKey(k) { var i = String(k).indexOf("#"); return i < 0 ? String(k) : String(k).slice(0, i); }
  function blocks(s) {
    var t = s.replace(/^\s+/, "");
    if (t.charAt(0) === "{" || t.charAt(0) === "<") { return [s]; }
    var out = [], rx = /(?:^|\n)[ \t]*```[ \t]*[A-Za-z]*[ \t]*\r?\n/g, m, rest;
    var f0 = /(?:^|\n)[ \t]*```[ \t]*([A-Za-z]*)[ \t]*(?=\r?\n|$)/.exec(s);
    if (f0 && !f0[1] && /"\s*:\s*"/.test(s.slice(0, f0.index))) {
      out.push(s.slice(0, f0.index));
      rx.lastIndex = f0.index + f0[0].length;
    }
    while ((m = rx.exec(s))) {
      rest = s.slice(m.index + m[0].length);
      var end = /(?:^|\r?\n)[ \t]*```/.exec(rest);
      out.push(end ? rest.slice(0, end.index) : rest);
      if (!end) { break; }
      rx.lastIndex = m.index + m[0].length + end.index + end[0].length;
    }
    return out.length ? out : [s];
  }
  function cidOf(o, k) { return !has(o, k) || o[k] == null ? null : CID_RX.test(String(o[k])) ? String(o[k]) : "?"; }
  function leerUno(t) {
    t = t.trim();
    if (!t) { return { error: "leer" }; }
    if (/^<\?xml|^<xliff[\s>]/i.test(t)) { return leerXliff(t); }
    var a = t.indexOf("{"), b = t.lastIndexOf("}"), obj = null;
    if (a >= 0 && b > a) { try { obj = JSON.parse(t.slice(a, b + 1)); } catch (e) { obj = null; } }
    if (obj && typeof obj === "object" && !Array.isArray(obj) && obj.textos && typeof obj.textos === "object" && !Array.isArray(obj.textos)) {
      return { tipo: "json", entradas: Object.keys(obj.textos).map(function (k) { return [k, obj.textos[k]]; }), idioma: obj.idioma, idiomaDado: has(obj, "idioma"), cid: cidOf(obj, "curso_id"), completo: true };
    }
    if (obj) { return { error: "leer" }; }
    var r = scan(t), ents = r.pairs.filter(function (x) { return I.KEY_RX.test(baseKey(x[0])); });
    if (!ents.length) { return { error: "leer" }; }
    return { tipo: "json", entradas: ents, idioma: r.meta.idioma, idiomaDado: has(r.meta, "idioma"), cid: cidOf(r.meta, "curso_id"), completo: false };
  }
  function leerTodo(texts) {
    var parts = [];
    texts.forEach(function (x) { blocks(String(x == null ? "" : x).replace(/^﻿/, "")).forEach(function (b) { parts.push(b); }); });
    var res = parts.map(leerUno), joined = null, last = res[res.length - 1], out = { tipo: null, entradas: [], idioma: null, idiomaDado: false, idiomas: [], cids: [], cid: null, completo: !!(last && last.completo), error: null };
    if (parts.length > 1 && res.every(function (r) { return !r.error || r.error === "leer"; }) && !res.some(function (r) { return r.tipo === "xliff"; })) {
      var j = leerUno(parts.map(function (x) { return x.replace(/^[\r\n]+|[\r\n]+$/g, ""); }).join(""));
      if (!j.error) { joined = j; if (j.completo) { out.completo = true; } }
    }
    var ok = res.filter(function (r) { return !r.error; });
    if (joined) {
      var seen = Object.create(null);
      ok.forEach(function (r) { r.entradas.forEach(function (e) { seen[baseKey(e[0])] = 1; }); });
      joined.entradas = joined.entradas.filter(function (e) { return !seen[baseKey(e[0])]; });
      ok.push(joined);
    }
    if (!ok.length) { out.error = "leer"; return out; }
    ok.forEach(function (r) {
      out.tipo = out.tipo || r.tipo;
      if (r.idiomaDado && !out.idiomaDado) { out.idioma = r.idioma; out.idiomaDado = true; }
      if (r.idiomaDado) { out.idiomas.push(r.idioma); }
      if (r.cid && !out.cid) { out.cid = r.cid; }
      if (r.cid) { out.cids.push(r.cid); }
      out.entradas = out.entradas.concat(r.entradas);
    });
    if (last && last.error && !out.completo) { out.completo = false; }
    return out;
  }
  T.leer = function (raw) {
    var s = String(raw == null ? "" : raw);
    if (s.length > MAX_INPUT) { return { error: "leer" }; }
    return leerTodo([s]);
  };
  function leerXliff(t) {
    if (/<!DOCTYPE|<!ENTITY/i.test(t)) { return { error: "leer" }; }
    var d; try { d = new DOMParser().parseFromString(t, "application/xml"); } catch (e) { return { error: "leer" }; }
    var root = d && d.documentElement;
    if (!root || root.getElementsByTagName("parsererror").length || root.localName !== "xliff" || !/^1\.[0-2]$/.test(root.getAttribute("version") || "")) { return { error: "leer" }; }
    var files = root.getElementsByTagNameNS("*", "file"); if (files.length !== 1) { return { error: "leer" }; }
    var ents = [], units = files[0].getElementsByTagNameNS("*", "trans-unit");
    function textOf(el) { if (!el) { return null; } for (var k = el.firstChild; k; k = k.nextSibling) { if (k.nodeType !== 3 && k.nodeType !== 4) { return { etiquetas: true }; } } return el.textContent; }
    for (var i = 0; i < units.length && i < I.MAX_KEYS + 1000; i++) {
      var u = units[i], id = u.getAttribute("id") || "", tg = null, src = null;
      for (var c = u.firstElementChild; c; c = c.nextElementSibling) { if (c.localName === "target" && !tg) { tg = c; } if (c.localName === "source" && !src) { src = c; } }
      if (!tg) { continue; }
      var v = textOf(tg); if (typeof v === "string" && !v.trim()) { continue; }
      var sv = textOf(src);
      ents.push([id, v, { estado: tg.getAttribute("state") || "", source: typeof sv === "string" ? sv : null }]);
    }
    var m = /^lienzoo-([a-z0-9]{8,24})$/.exec(files[0].getAttribute("original") || "");
    return { tipo: "xliff", entradas: ents, idioma: files[0].getAttribute("target-language"), idiomaDado: files[0].hasAttribute("target-language"), cid: m ? m[1] : null, completo: true };
  }

  var MOTIVOS = {
    sobra: "No es un texto de este curso.",
    notexto: "No es texto.",
    vacio: "Viene vacío.",
    caracteres: "Lleva caracteres no permitidos.",
    html: "Trae HTML que no estaba en el original.",
    enlace: "Trae un enlace que no estaba en el original.",
    variables: "Cambió o quitó una {variable}.",
    marcas: "Cambió las marcas de formato [1]…[/1].",
    parrafos: "Cambió los párrafos o la lista.",
    huecos: "Cambió los [huecos] del ejercicio.",
    largo: "Es demasiado largo para ese campo."
  };
  T.MOTIVOS = MOTIVOS;
  function tokens(s, rx) { var out = []; String(s).replace(rx, function (m) { out.push(m.toLowerCase()); return m; }); return out; }
  var TAG_RX = /<[A-Za-z!\/?][^<>]{0,200}>?|&(?:[a-z]{2,10}|#\d{1,7}|#x[0-9a-f]{1,6});/gi;
  var URL_RX = /\b(?:https?|ftp|file|mailto|javascript|vbscript|data|blob|tel):[^\s"'<>)\]]*|\bwww\.[^\s"'<>)\]]+|\]\(/gi;
  var VAR_RX = /\{[A-Za-z_][A-Za-z0-9_.-]{0,40}\}/g;
  var CTRL_RX = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/;
  var BIDI_RX = /[؜‎‏‪-‮⁦-⁩]/g;
  function subset(a, b) { var c = {}; b.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); return a.every(function (x) { return c[x]-- > 0; }); }
  function same(a, b) { return a.length === b.length && subset(a, b); }
  function blanks(s) { var n = 0, ok = true, depth = 0; for (var i = 0; i < s.length; i++) { if (s[i] === "[") { if (depth) { ok = false; } depth++; } else if (s[i] === "]") { if (!depth) { ok = false; } else { depth--; n++; } } } return ok && !depth ? n : -1; }
  T.validarTexto = function (x, v) {
    if (typeof v !== "string") { return { bad: "notexto" }; }
    v = CS.noIso(v).replace(/\r\n?/g, "\n").replace(/\t/g, " ");
    var src = x.texto;
    if (!v.trim()) { return { bad: "vacio" }; }
    if (CTRL_RX.test(v)) { return { bad: "caracteres" }; }
    if (!subset(tokens(v, BIDI_RX), tokens(src, BIDI_RX))) { return { bad: "caracteres" }; }
    if (!subset(tokens(v, TAG_RX), tokens(src, TAG_RX))) { return { bad: "html" }; }
    if (!subset(tokens(v, URL_RX), tokens(src, URL_RX))) { return { bad: "enlace" }; }
    if (!same(tokens(v, VAR_RX), tokens(src, VAR_RX))) { return { bad: "variables" }; }
    if (x.cloze && blanks(v) !== blanks(src)) { return { bad: "huecos" }; }
    var plain = v, rt = null;
    if (x.info) {
      if (!same(marks(v), marks(src))) { return { bad: "marcas" }; }
      var u = unmark(v, x.info); if (u.bad) { return u; }
      plain = u.plain; rt = u.rt;
    } else {
      if (!x.cloze && !same(marks(v), marks(src))) { return { bad: "marcas" }; }
      if (src.indexOf("\n") < 0) { plain = v.replace(/\s*\n\s*/g, " "); }
    }
    plain = plain.replace(/^[ ]+|[ ]+$/g, "");
    if (!plain.trim()) { return { bad: "vacio" }; }
    if (plain.length > x.max) { return { bad: "largo" }; }
    if (rt) { var r = RT() && RT().clean(rt, x.max); if (!r || RT().plain(r) !== plain) { rt = null; plain = u.plain; } }
    return { plain: plain, rt: rt };
  };

  T.validar = function (p, lang, trozos) {
    var list = T.lista(p, lang), by = Object.create(null), notes = notas(p, lang, list), RO = roscoInfo(p);
    list.forEach(function (x) { by[x.clave] = x; });
    var good = Object.create(null), bad = Object.create(null), kept = Object.create(null), grave = null, otro = null, otraCopia = false;
    var r = leerTodo(trozos), out = function () {
      var pend = list.filter(function (x) { return x.estado === "falta" || x.estado === "revisar"; });
      return {
        grave: grave, otro: otro, idioma: lang, tipo: r.tipo, otraCopia: otraCopia,
        sinHuella: Object.keys(good).filter(function (k) { return good[k].copia; }).length,
        buenos: good, n: Object.keys(good).length,
        cambiados: Object.keys(good).filter(function (k) { return good[k].cambio; }).length,
        iguales: Object.keys(good).filter(function (k) { return good[k].igual; }).length,
        letras: Object.keys(good).filter(function (k) { return good[k].letra; }).map(function (k) { return good[k].letra; }),
        sustituyen: Object.keys(good).filter(function (k) { return by[k].estado === "revisar"; }).length,
        malos: Object.keys(bad).map(function (k) { return bad[k]; }),
        conservados: Object.keys(kept).length,
        yaListos: (function () { var DF = I.defaults ? I.defaults(orig(p), lang) : {}; return list.some(function (x) { if (x.estado !== "listo") { return false; } var e = I.get(p, lang, x.clave); return !(e && has(DF, x.valor) && e.t === DF[x.valor]); }); })(),
        faltan: pend.filter(function (x) { return !has(good, x.clave) && !has(bad, x.clave); }).length,
        cortada: !r.error && !r.completo && pend.some(function (x) { return !has(good, x.clave) && !has(bad, x.clave); }),
        lista: by
      };
    };
    if (r.error) { grave = r.error; return out(); }
    for (var li = 0; li < r.idiomas.length; li++) { var nl = normLang(r.idiomas[li]); if (nl !== lang) { grave = "idioma"; otro = nl || String(r.idiomas[li] || "").slice(0, 12); return out(); } }
    var own = 0, ownSlide = 0, foreign = Object.create(null);
    r.entradas.forEach(function (e) { var k = baseKey(e[0]); if (has(by, k)) { own++; if (k.charAt(0) !== "_") { ownSlide++; } } else { foreign[k] = 1; } });
    var nf = Object.keys(foreign).length;
    if (p.cid && r.cids.some(function (c) { return c !== p.cid; })) {
      if (r.cids.indexOf("?") >= 0 || !ownSlide || own * 5 < r.entradas.length) { grave = "curso"; return out(); }
      otraCopia = true;
    }
    if (nf && !r.cid && !ownSlide) { grave = "curso"; return out(); }
    if (r.entradas.length && !own) { grave = "curso"; return out(); }
    var anon = !r.cids.length;
    r.entradas.forEach(function (e) {
      var k = baseKey(e[0]), hk = String(e[0]).slice(k.length + 1), x = has(by, k) ? by[k] : null, ex = e[2] || null;
      if (!x) { bad[k] = { clave: k, motivo: "sobra" }; return; }
      if (x.estado === "vacio") { return; }
      if (x.estado === "listo") { kept[k] = 1; delete good[k]; delete bad[k]; return; }
      if (typeof e[1] === "string" && has(notes, k) && e[1] === notes[k]) { return; }
      if (ex && /^needs-/.test(ex.estado) && x.estado === "revisar") { var cur = I.get(p, lang, k); if (cur && e[1] === (cur.rt && x.info ? markedLike(cur.rt, x.info.styles) : cur.t)) { return; } }
      var v = e[1] && typeof e[1] === "object" && e[1].etiquetas ? { bad: "html" } : T.validarTexto(x, e[1]);
      if (v.bad) { if (!has(good, k)) { bad[k] = { clave: k, motivo: v.bad, x: x }; } return; }
      var changed = hk ? hk !== hcorta(x) : !!(ex && typeof ex.source === "string" && ex.source !== x.texto);
      if (changed) { v.revisar = true; v.cambio = true; }
      else if ((otraCopia || anon) && !hk && !(ex && typeof ex.source === "string")) { v.revisar = true; v.copia = true; }
      if (sinTraducir(v, x)) { v.revisar = true; v.igual = true; }
      else if (has(RO, k) && !letraOk(v, RO[k])) { v.revisar = true; v.letra = RO[k].l; }
      good[k] = v; delete bad[k];
    });
    return out();
  };
  T.aplicar = function (p, lang, res) {
    if (!res || res.grave || I.added(p).indexOf(lang) < 0) { return 0; }
    var n = 0;
    Object.keys(res.buenos).forEach(function (k) {
      var x = res.lista[k]; if (!x || stateOf(p, lang, x) === "listo") { return; }
      var v = res.buenos[k]; if (!I.set(p, lang, k, v.plain, v.rt || undefined)) { return; }
      if (v.revisar) { var e = I.get(p, lang, k); if (e) { e.h = "r" + e.h.slice(0, 6) + "0"; if (v.cambio) { delete e.o; } } }
      n++;
    });
    return n;
  };

  function download(text, name, type) {
    var blob = new Blob([text], { type: type }), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function baseName(p) { var f = window.CurioseaScorm && window.CurioseaScorm.fileName; return (f ? f(p.title) : "curso"); }
  T.nombreArchivo = function (p, lang, ext, todos) { return baseName(p) + "_" + (CS.fileWord ? CS.fileWord(todos ? "todos" : "textos") : (todos ? "todos-los-textos" : "textos")) + "_" + BCP[lang] + "." + ext; };
  function say(m) { if (E() && E().toast) { E().toast(m); } }
  T.descargarTextos = function (lang, o) {
    var p = proj(); if (!p) { return null; }
    var r = T.json(p, lang, o); if (!r) { return null; }
    if (!r.n) { say("No hay textos pendientes en " + NATIVE[lang] + "."); return r; }
    download(r.texto, T.nombreArchivo(p, lang, "json", o && o.todos), "application/json");
    return r;
  };
  T.exportar = function (lang, fmt) {
    var p = proj(); if (!p) { return null; }
    if (fmt === "xliff") { var x = T.xliff(p, lang); if (x) { download(x.texto, T.nombreArchivo(p, lang, "xlf", true), "application/x-xliff+xml"); } return x; }
    return T.descargarTextos(lang, { todos: true });
  };

  var SVG_NS = "http://www.w3.org/2000/svg";
  function xIcon() {
    var s = document.createElementNS(SVG_NS, "svg"); s.setAttribute("width", "20"); s.setAttribute("height", "20"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    var pa = document.createElementNS(SVG_NS, "path"); pa.setAttribute("d", "M6 6l12 12M18 6L6 18"); s.appendChild(pa); return s;
  }
  function langSpan(l) { return h("span", { lang: BCP[l], text: NATIVE[l] }); }
  var D = null, st = { lang: null, trozos: [], res: null, timer: 0, opener: null };
  function contWord() { var l = CS.uiLang ? CS.uiLang() : "es"; return CONT[l] || CONT.es; }
  function copyCont(btn) {
    var w = contWord(), done = function () { D.live.textContent = ""; setTimeout(function () { D.live.textContent = "Copiado: «" + w + "»."; }, 30); };
    try { navigator.clipboard.writeText(w).then(done, done); } catch (e) { done(); }
    return btn;
  }
  function build() {
    if (D) { return D; }
    D = {};
    D.h = h("h2", { id: "tia-h" });
    D.ta = h("textarea", { id: "tia-txt", rows: "6", spellcheck: "false", autocomplete: "off", autocapitalize: "off", "aria-describedby": "tia-st" });
    D.file = h("input", { type: "file", class: "visually-hidden", accept: ".json,.xlf,.xliff,.xml,.txt,application/json,application/xml", tabindex: "-1", "aria-hidden": "true", id: "tia-file" });
    D.up = h("button", { type: "button", class: "btn ghost tia-up", id: "tia-up", text: "Subir el archivo traducido", onclick: function () { D.file.click(); } });
    D.status = h("div", { id: "tia-st", class: "tia-st", role: "status" });
    D.alerts = h("div", { class: "tia-al", id: "tia-al" });
    D.badSum = h("summary", {}); D.badBody = h("div", { class: "tia-bad-b" });
    D.bad = h("details", { class: "tia-bad", id: "tia-bad", hidden: true }, [D.badSum, D.badBody]);
    D.live = h("p", { class: "visually-hidden", role: "status", id: "tia-live" });
    D.go = h("button", { type: "button", class: "btn", id: "tia-go", disabled: true, text: "Aplicar", onclick: apply });
    D.cancel = h("button", { type: "button", class: "btn ghost", id: "tia-cancel", text: "Cancelar", onclick: close });
    D.dlg = h("dialog", { id: "dlg-tia", class: "tia-dlg", "aria-labelledby": "tia-h" }, [
      h("div", { class: "tia-top" }, [D.h, h("button", { type: "button", class: "aw-x", id: "tia-x", "aria-label": "Cerrar", "data-tip": "Cerrar", onclick: close }, [xIcon()])]),
      h("div", { class: "tia-body" }, [
        h("div", { class: "tia-src" }, [h("label", { for: "tia-txt", text: "Pega aquí lo que te devolvió la IA" }), h("span", { class: "tia-o", text: "o" }), D.up, D.file]),
        D.ta, D.status, D.alerts, D.bad, D.live
      ]),
      h("div", { class: "tia-foot" }, [D.cancel, D.go])
    ]);
    D.dlg.addEventListener("close", reset);
    D.ta.addEventListener("input", function () {
      if (!D.ta.value.trim()) { st.trozos = []; st.cutVal = null; }
      schedule(350);
    });
    D.ta.addEventListener("paste", function (ev) {
      if (!(st.res && st.res.cortada && !st.res.grave && D.ta.value.trim())) { return; }
      var t = ev.clipboardData && ev.clipboardData.getData("text/plain"); if (!t) { return; }
      ev.preventDefault(); st.trozos.push(D.ta.value); st.cutVal = null; D.ta.value = t; schedule(0);
    });
    D.file.addEventListener("change", function () {
      var f = D.file.files && D.file.files[0]; D.file.value = "";
      if (!f) { return; }
      if (f.size > MAX_INPUT) { showGrave("leer"); return; }
      busy();
      f.text().then(function (txt) {
        if (!txt.trim()) { showGrave("leer"); return; }
        if (st.res && st.res.cortada && !st.res.grave && D.ta.value.trim()) { st.trozos.push(D.ta.value); }
        st.cutVal = null; D.ta.value = txt; schedule(0);
      }, function () { showGrave("leer"); });
    });
    document.body.appendChild(D.dlg);
    return D;
  }
  function reset() { clearTimeout(st.timer); st.trozos = []; st.res = null; st.cutVal = null; if (D) { D.ta.value = ""; paint(null); } if (st.opener && document.contains(st.opener)) { try { st.opener.focus(); } catch (e) {  } } st.opener = null; }
  function close() { if (D && D.dlg.open) { D.dlg.close(); } }
  function busy() {
    D.alerts.textContent = ""; D.bad.hidden = true; D.go.disabled = true; D.go.textContent = "Aplicar";
    D.status.textContent = "";
    D.status.appendChild(h("div", { class: "tia-busy" }, [h("span", { class: "tia-spin", "aria-hidden": "true" }), "Comprobando…"]));
  }
  function schedule(ms) {
    clearTimeout(st.timer);
    if (!D.ta.value.trim() && !st.trozos.length) { st.res = null; paint(null); return; }
    busy();
    st.timer = setTimeout(run, Math.max(ms, 30));
  }
  function run() {
    var p = proj(); if (!p || !st.lang) { return; }
    var trozos = st.trozos.concat(D.ta.value.trim() ? [D.ta.value] : []);
    st.res = T.validar(p, st.lang, trozos); paint(st.res);
    st.cutVal = st.res.cortada && !st.res.grave && D.ta.value.trim() ? D.ta.value : null;
  }
  function linkBtn(text, fn, id) { return h("button", { type: "button", class: "linkbtn tia-lk", id: id, text: text, onclick: fn }); }
  function showGrave(kind, otro) {
    var p = proj(), box;
    D.status.textContent = ""; D.alerts.textContent = ""; D.bad.hidden = true; D.go.disabled = true; D.go.textContent = "Aplicar";
    if (kind === "curso") {
      box = [h("span", { class: "tia-al-t" }, [h("b", { text: "Estos textos no son de este curso." }), " Ningún código coincide."]),
        linkBtn("Descargar los textos de este curso", function () { T.descargarTextos(st.lang); }, "tia-dl")];
    } else if (kind === "idioma") {
      var ok = I.ok(otro) && p && I.added(p).indexOf(otro) >= 0;
      var t = h("span", { class: "tia-al-t" }, [h("b", { text: I.ok(otro) ? "Esta traducción es al " + CS.langNameEs(otro) : "Esta traducción es a otro idioma" }), " y estás en ", langSpan(st.lang), "."]);
      box = [t];
      if (ok) { box.push(h("button", { type: "button", class: "btn ghost tia-other", id: "tia-other", onclick: function () { var nl = otro; setLang(nl); D.ta.focus(); schedule(0); } }, ["Aplicarla en ", langSpan(otro)])); }
    } else {
      box = [h("span", { class: "tia-al-t" }, [h("b", { text: "No se puede leer." }), " Parece cortado o con otro formato. Si la IA se quedó a medias, escríbele «continúa» y pega aquí lo que falte."]),
        linkBtn("Copiar «continúa»", function (ev) { copyCont(ev.currentTarget); }, "tia-cont")];
    }
    D.alerts.appendChild(h("div", { class: "tia-alert", role: "alert" }, box));
  }
  function paint(r) {
    if (!D) { return; }
    D.status.textContent = ""; D.alerts.textContent = ""; D.bad.hidden = true; D.badBody.textContent = "";
    D.go.disabled = true; D.go.textContent = "Aplicar";
    if (!r) { return; }
    if (r.grave) { showGrave(r.grave, r.otro); return; }
    if (r.otraCopia) { D.status.appendChild(h("div", { class: "tia-warn", id: "tia-copia" }, [h("b", { text: "Este archivo es de otra copia del curso." }), " Comprueba que es la traducción de este curso antes de aplicarla."])); }
    if (r.n) {
      D.status.appendChild(h("div", { class: "tia-ok" }, [h("b", { text: (r.n === 1 ? "1 texto listo." : r.n + " textos listos.") }),
        r.sustituyen ? " Sustituyen a los que estaban en «Revisar»; lo que ya estaba «Listo» se queda como estaba." : r.yaListos ? " Lo que ya habías traducido tú se queda como estaba." : ""]));
      if (r.cambiados) { D.status.appendChild(h("div", { class: "tia-warn" }, [h("b", { text: (r.cambiados === 1 ? "1 texto quedará en «Revisar»:" : r.cambiados + " textos quedarán en «Revisar»:") }), " cambiaste el original después de descargarlos."])); }
      if (r.sinHuella) { D.status.appendChild(h("div", { class: "tia-warn", id: "tia-sinhuella" }, [h("b", { text: (r.sinHuella === 1 ? "1 texto quedará en «Revisar»:" : r.sinHuella + " textos quedarán en «Revisar»:") }), " el archivo no dice de qué original sale" + (r.sinHuella === 1 ? "." : "n.")])); }
      if (r.iguales) { D.status.appendChild(h("div", { class: "tia-warn", id: "tia-iguales" }, r.iguales === 1 ? [h("b", { text: "1 texto ha vuelto sin traducir:" }), " queda en «Revisar»."] : [h("b", { text: r.iguales + " textos han vuelto sin traducir:" }), " quedan en «Revisar»."])); }
      if (r.letras.length) { D.status.appendChild(h("div", { class: "tia-warn", id: "tia-letras" }, [h("b", { text: r.letras.length === 1 ? "El rosco: 1 respuesta no cumple su letra:" : "El rosco: " + r.letras.length + " respuestas no cumplen su letra:" }), " " + r.letras.join(", ") + (r.letras.length === 1 ? ". Queda en «Revisar»." : ". Quedan en «Revisar».")])); }
      D.go.disabled = false; D.go.textContent = r.n === 1 ? "Aplicar 1 texto" : "Aplicar " + r.n + " textos";
    }
    if (r.faltan) {
      if (r.cortada) {
        D.status.appendChild(h("div", { class: "tia-warn" }, [h("b", { text: (r.faltan === 1 ? "Falta 1 texto" : "Faltan " + r.faltan + " textos") + ": la respuesta llegó cortada." }), " Escribe a la IA «continúa» y pega aquí el resto. ",
          linkBtn("Copiar «continúa»", function (ev) { copyCont(ev.currentTarget); }, "tia-cont")]));
      } else {
        D.status.appendChild(h("div", { class: "tia-warn" }, [h("b", { text: (r.faltan === 1 ? "Falta 1 texto." : "Faltan " + r.faltan + " textos.") }), r.faltan === 1 ? (r.tipo === "xliff" ? " El archivo no lo trae traducido: queda como estaba." : " La IA no lo ha devuelto: queda como estaba.") : r.tipo === "xliff" ? " El archivo no los trae traducidos: quedan como estaban." : " La IA no los ha devuelto: quedan como estaban."]));
      }
    }
    if (!r.n && !r.faltan && !r.malos.length) { D.status.appendChild(h("div", { class: "tia-ok" }, [h("b", { text: "No hay textos nuevos que aplicar." }), r.yaListos ? " Lo que ya habías traducido tú se queda como estaba." : ""])); }
    if (r.malos.length) {
      D.badSum.textContent = r.malos.length === 1 ? "1 texto no se ha podido usar" : r.malos.length + " textos no se han podido usar";
      var groups = {};
      r.malos.forEach(function (m) { (groups[m.motivo] = groups[m.motivo] || []).push(m); });
      var ul = h("ul", {});
      Object.keys(groups).forEach(function (g) {
        var items = groups[g], where = items.filter(function (m) { return m.x; }).slice(0, 8).map(function (m) { return place(m.x); }).filter(Boolean);
        ul.appendChild(h("li", {}, [MOTIVOS[g] + (items.length > 1 ? " (" + items.length + ")" : "") + (where.length ? " " + where.join(" · ") : "")]));
      });
      D.badBody.appendChild(ul);
      var rv = r.malos.filter(function (m) { return m.x && m.x.estado === "revisar"; }).length, fa = r.malos.length - rv;
      D.badBody.appendChild(h("p", { text: !rv ? "Quedan como «Falta»." : !fa ? "Siguen en «Revisar», con la traducción anterior." : "Quedan como estaban: «Falta», o «Revisar» con la traducción anterior." }));
      D.bad.hidden = false;
    }
  }
  function place(x) {
    var s = String(x.valor || "").replace(/\s+/g, " ").trim(), ex = s.length > 40 ? s.slice(0, 39) + "…" : s;
    return (x.diapositiva >= 0 ? "Diapositiva " + (x.diapositiva + 1) + ": " : "") + "«" + (CS.au ? CS.au(ex) : ex) + "»";
  }
  function setLang(lang) {
    st.lang = lang; D.h.textContent = "";
    D.h.appendChild(document.createTextNode("Pegar o subir traducción · ")); D.h.appendChild(langSpan(lang));
  }
  var applied = [];
  T.alAplicar = function (fn) { if (typeof fn === "function") { applied.push(fn); } };
  function apply() {
    var p = proj(); if (!p || !st.res || st.res.grave || !st.res.n) { return; }
    var lang = st.lang;
    if (CS.History && CS.History.commit) { CS.History.commit(); }
    var n = T.aplicar(p, lang, st.res);
    if (E()) { E().dirty = true; if (CS.History && CS.History.commit) { CS.History.commit(); } if (E().renderThumbs) { try { E().renderThumbs(); } catch (e) {  } } if (E().redraw) { try { E().redraw(); } catch (e) {  } } }
    close();
    say(n === 1 ? "1 texto aplicado en " + NATIVE[lang] + "." : n + " textos aplicados en " + NATIVE[lang] + ".");
    applied.forEach(function (fn) { try { fn(lang, n); } catch (e) {  } });
  }
  T.abrirPegar = function (lang) {
    var p = proj(); if (!p || I.added(p).indexOf(lang) < 0) { return false; }
    build(); reset();
    st.opener = document.activeElement; setLang(lang);
    if (!D.dlg.open) { D.dlg.showModal(); }
    D.ta.focus();
    return true;
  };
  T.cerrarPegar = close;

  var G = null;
  function buildG() {
    if (G) { return G; }
    G = {};
    G.h = h("h2", { id: "tig-h" });
    G.ta = h("textarea", { id: "tig-txt", rows: "8", spellcheck: "false", autocomplete: "off", "aria-describedby": "tig-hint", placeholder: "evaluación = avaliação" });
    G.save = h("button", { type: "button", class: "btn", id: "tig-ok", text: "Guardar", onclick: function () {
      var p = proj(); if (p && T.setGlosario(p, G.lang, T.glosarioDeTexto(G.ta.value))) { if (E()) { E().dirty = true; } var ng = T.glosario(p, G.lang).length; say(ng === 1 ? "1 término guardado." : ng + " términos guardados."); }
      G.dlg.close();
    } });
    G.dlg = h("dialog", { id: "dlg-tig", class: "tia-dlg tig-dlg", "aria-labelledby": "tig-h" }, [
      h("div", { class: "tia-top" }, [G.h, h("button", { type: "button", class: "aw-x", "aria-label": "Cerrar", "data-tip": "Cerrar", onclick: function () { G.dlg.close(); } }, [xIcon()])]),
      h("div", { class: "tia-body" }, [
        h("label", { for: "tig-txt", text: "Términos" }),
        h("p", { class: "tia-hint", id: "tig-hint", text: "Uno por línea: original = traducción. Va dentro de los textos que descargas para la IA." }),
        G.ta
      ]),
      h("div", { class: "tia-foot" }, [h("button", { type: "button", class: "btn ghost", text: "Cancelar", onclick: function () { G.dlg.close(); } }), G.save])
    ]);
    G.dlg.addEventListener("close", function () { if (G.opener && document.contains(G.opener)) { try { G.opener.focus(); } catch (e) {  } } G.opener = null; });
    document.body.appendChild(G.dlg);
    return G;
  }
  T.abrirGlosario = function (lang) {
    var p = proj(); if (!p || I.added(p).indexOf(lang) < 0) { return false; }
    buildG(); G.lang = lang; G.opener = document.activeElement;
    G.h.textContent = ""; G.h.appendChild(document.createTextNode("Glosario para la IA · ")); G.h.appendChild(langSpan(lang));
    G.ta.value = T.glosarioATexto(T.glosario(p, lang));
    if (!G.dlg.open) { G.dlg.showModal(); }
    G.ta.focus();
    return true;
  };

  T.avanzadas = function () {
    var p = proj(), langs = p ? I.added(p) : [];
    var rows = langs.map(function (l) {
      var name = NATIVE[l];
      return h("li", { class: "tia-adv-row" }, [
        h("span", { class: "tia-adv-n", lang: BCP[l], text: name }),
        h("span", { class: "tia-adv-b" }, [
          h("button", { type: "button", class: "linkbtn", "aria-label": "Glosario para la IA de " + name, text: "Glosario", onclick: function () { T.abrirGlosario(l); } }),
          h("button", { type: "button", class: "linkbtn", "aria-label": "Exportar textos de " + name + " en .json", text: ".json", onclick: function () { T.exportar(l, "json"); } }),
          h("button", { type: "button", class: "linkbtn", "aria-label": "Exportar textos de " + name + " en XLIFF", text: "XLIFF", onclick: function () { T.exportar(l, "xliff"); } }),
          h("button", { type: "button", class: "linkbtn", "aria-label": "Importar traducción de " + name + " (.json o XLIFF)", text: "Importar", onclick: function () { T.abrirPegar(l); } })
        ])
      ]);
    });
    return h("details", { class: "tia-adv" }, [h("summary", { text: "Opciones avanzadas" }),
      h("p", { class: "tia-hint", text: "Glosario para la IA · Exportar textos (.json o XLIFF para agencias)" }), h("ul", {}, rows)]);
  };
})();
