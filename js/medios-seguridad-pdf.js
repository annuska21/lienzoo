"use strict";
(function () {
  var MAX_INFLATE = 120 * 1048576, MAX_OBJS = 200000, MAX_MS = 14000;
  function latin1(u8, a, b) {
    var out = [], CH = 32768; a = a || 0; b = b == null ? u8.length : b;
    for (var i = a; i < b; i += CH) { out.push(String.fromCharCode.apply(null, u8.subarray(i, Math.min(b, i + CH)))); }
    return out.join("");
  }
  function https(u) { return typeof u === "string" && u.trim() === u && /^https:\/\/[^\s\\"'<>\u0000-\u001f\u007f]+$/i.test(u); }
  function Err(code, why) { this.code = code; this.why = why || code; }

  var WS = { 0: 1, 9: 1, 10: 1, 12: 1, 13: 1, 32: 1 }, DL = { 40: 1, 41: 1, 60: 1, 62: 1, 91: 1, 93: 1, 123: 1, 125: 1, 47: 1, 37: 1 };
  function Lex(s, i, end) { this.s = s; this.i = i || 0; this.n = end == null ? s.length : end; this.buf = []; }
  Lex.prototype.skip = function () {
    var s = this.s, n = this.n;
    for (;;) {
      while (this.i < n && WS[s.charCodeAt(this.i)]) { this.i++; }
      if (this.i < n && s.charCodeAt(this.i) === 37) { while (this.i < n && s[this.i] !== "\n" && s[this.i] !== "\r") { this.i++; } continue; }
      return;
    }
  };
  Lex.prototype.raw = function () {
    this.skip();
    var s = this.s, n = this.n, i = this.i;
    if (i >= n) { return null; }
    var c = s[i], p = i;
    if (c === "<" && s[i + 1] === "<") { this.i += 2; return { t: "<<", p: p }; }
    if (c === ">" && s[i + 1] === ">") { this.i += 2; return { t: ">>", p: p }; }
    if (c === "[" || c === "]" || c === "{" || c === "}") { this.i++; return { t: c, p: p }; }
    if (c === "/") {
      var j = i + 1, nm = "";
      while (j < n && !WS[s.charCodeAt(j)] && !DL[s.charCodeAt(j)]) {
        if (s[j] === "#") { var hx = s.substr(j + 1, 2); if (!/^[0-9a-fA-F]{2}$/.test(hx)) { throw new Err("pdfbad", "nombre"); } nm += String.fromCharCode(parseInt(hx, 16)); j += 3; continue; }
        nm += s[j]; j++;
      }
      this.i = j; return { t: "name", v: nm, p: p };
    }
    if (c === "(") {
      var d = 0, out = [], k = i;
      for (; k < n; k++) {
        var ch = s[k];
        if (ch === "\\") {
          var e = s[k + 1];
          if (e === undefined) { break; }
          if (e >= "0" && e <= "7") { var oc = /^[0-7]{1,3}/.exec(s.substr(k + 1, 3))[0]; out.push(String.fromCharCode(parseInt(oc, 8) & 255)); k += oc.length; continue; }
          if (e === "\r") { k += s[k + 2] === "\n" ? 2 : 1; continue; }
          if (e === "\n") { k++; continue; }
          out.push({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" }[e] || e); k++; continue;
        }
        if (ch === "(") { d++; if (d === 1) { continue; } }
        else if (ch === ")") { d--; if (d === 0) { this.i = k + 1; return { t: "str", v: out.join(""), p: p }; } }
        out.push(ch);
      }
      throw new Err("pdfbad", "cadena sin cerrar");
    }
    if (c === "<") {
      var end = s.indexOf(">", i);
      if (end < 0 || end >= n) { throw new Err("pdfbad", "cadena hex sin cerrar"); }
      var h = s.slice(i + 1, end).replace(/[\u0000\t\n\f\r ]+/g, "");
      if (/[^0-9a-fA-F]/.test(h)) { throw new Err("pdfbad", "cadena hex"); }
      if (h.length % 2) { h += "0"; }
      var o = []; for (var q = 0; q < h.length; q += 2) { o.push(String.fromCharCode(parseInt(h.substr(q, 2), 16))); }
      this.i = end + 1; return { t: "str", v: o.join(""), p: p };
    }
    if (c === ")" || c === ">") { throw new Err("pdfbad", "delimitador suelto"); }
    var m = i; while (m < n && !WS[s.charCodeAt(m)] && !DL[s.charCodeAt(m)]) { m++; }
    var w = s.slice(i, m); this.i = m;
    return /^[+\-]?(\d+\.?\d*|\.\d+)$/.test(w) ? { t: "num", v: +w, p: p, int: /^\d+$/.test(w) } : { t: "kw", v: w, p: p };
  };
  Lex.prototype.next = function () { return this.buf.length ? this.buf.shift() : this.raw(); };
  Lex.prototype.peek = function (k) { while (this.buf.length <= (k || 0)) { this.buf.push(this.raw()); } return this.buf[k || 0]; };
  Lex.prototype.at = function () { return this.buf.length ? (this.buf[0] ? this.buf[0].p : this.n) : this.i; };
  Lex.prototype.value = function (depth) {
    if ((depth = depth || 0) > 200) { throw new Err("pdfbad", "anidado"); }
    var t = this.next();
    if (!t) { throw new Err("pdfbad", "fin inesperado"); }
    if (t.t === "<<") {
      var d = {};
      for (;;) {
        var k = this.peek();
        if (!k) { throw new Err("pdfbad", "diccionario sin cerrar"); }
        if (k.t === ">>") { this.next(); return { d: d }; }
        if (k.t !== "name") { throw new Err("pdfbad", "clave"); }
        this.next();
        if (Object.prototype.hasOwnProperty.call(d, k.v)) { throw new Err("pdfrev", "clave repetida /" + k.v); }
        d[k.v] = this.value(depth + 1);
      }
    }
    if (t.t === "[") { var a = []; for (;;) { var x = this.peek(); if (!x) { throw new Err("pdfbad", "matriz sin cerrar"); } if (x.t === "]") { this.next(); return { a: a }; } a.push(this.value(depth + 1)); } }
    if (t.t === "name") { return { n: t.v }; }
    if (t.t === "str") { return t.v; }
    if (t.t === "num") {
      var a1 = this.peek(), a2 = this.peek(1);
      if (t.int && a1 && a1.t === "num" && a1.int && a2 && a2.t === "kw" && a2.v === "R") { this.next(); this.next(); return { r: t.v, g: a1.v }; }
      return t.int ? t.v : { f: t.v };
    }
    if (t.t === "kw") { if (t.v === "true" || t.v === "false") { return t.v === "true"; } if (t.v === "null") { return null; } }
    throw new Err("pdfbad", "valor");
  };

  async function inflate(bytes, budget) {
    var rd, parts = [], n = 0;
    try {
      rd = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate")).getReader();
      for (;;) {
        var r = await rd.read();
        if (r.done) { break; }
        n += r.value.length; if (n > budget.left) { try { rd.cancel(); } catch (e) {  } throw new Err("bomb", "bomba"); }
        parts.push(r.value);
      }
    } catch (e) { if (e instanceof Err) { throw e; } throw new Err("pdfbad", "flate"); }
    budget.left -= n;
    var out = new Uint8Array(n), o = 0; parts.forEach(function (p) { out.set(p, o); o += p.length; });
    var A = 1, Bs = 0; for (var i = 0; i < n; i += 3800) { for (var j = i, e = Math.min(n, i + 3800); j < e; j++) { A += out[j]; Bs += A; } A %= 65521; Bs %= 65521; }
    var L = bytes.length;
    if (L < 6 || ((bytes[L - 4] << 24 | bytes[L - 3] << 16 | bytes[L - 2] << 8 | bytes[L - 1]) >>> 0) !== ((Bs << 16 | A) >>> 0)) { throw new Err("pdfbad", "flate sin Adler-32"); }
    return out;
  }
  function a85(u8) {
    var raw = latin1(u8), e = raw.indexOf("~>");
    if (e < 0 || !/^[!-uz\t\n\r ]*$/.test(raw.slice(0, e)) || !/^[\t\n\r ]*$/.test(raw.slice(e + 2))) { throw new Err("pdfbad", "a85"); }
    var t = raw.slice(0, e).replace(/[\t\n\r ]+/g, ""), out = [], i = 0;
    while (i < t.length) {
      if (t[i] === "z") { out.push(0, 0, 0, 0); i++; continue; }
      var g = t.slice(i, i + 5), n = g.length; if (n < 2) { throw new Err("pdfbad", "a85"); }
      while (g.length < 5) { g += "u"; }
      var v = 0; for (var k = 0; k < 5; k++) { var c = g.charCodeAt(k) - 33; if (c < 0 || c > 84) { throw new Err("pdfbad", "a85"); } v = v * 85 + c; }
      if (v > 4294967295) { throw new Err("pdfbad", "a85"); }
      var b = [v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255]; for (var q = 0; q < Math.min(4, n - 1); q++) { out.push(b[q]); }
      i += 5;
    }
    return Uint8Array.from(out);
  }
  function ahx(u8) {
    var raw = latin1(u8), e = raw.indexOf(">");
    if (e < 0 || !/^[0-9a-fA-F\t\n\r ]*$/.test(raw.slice(0, e)) || !/^[\t\n\r ]*$/.test(raw.slice(e + 1))) { throw new Err("pdfbad", "ahx"); }
    var t = raw.slice(0, e).replace(/[\t\n\r ]+/g, "");
    if (t.length % 2) { t += "0"; }
    var o = new Uint8Array(t.length / 2); for (var i = 0; i < o.length; i++) { o[i] = parseInt(t.substr(i * 2, 2), 16); } return o;
  }
  function num(v, d) { return typeof v === "number" ? v : d; }
  function predict(u8, p) {
    ["Predictor", "Colors", "BitsPerComponent", "Columns"].forEach(function (k) { if (k in p && typeof p[k] !== "number") { throw new Err("pdfbad", "/" + k + " no es un entero directo"); } });
    var pr = num(p.Predictor, 1); if (pr === 1) { return u8; }
    var colors = num(p.Colors, 1), bpc = num(p.BitsPerComponent, 8), cols = num(p.Columns, 1);
    if (!(colors >= 1 && colors <= 32 && [1, 2, 4, 8, 16].indexOf(bpc) >= 0 && cols >= 1 && cols <= 1e6)) { throw new Err("pdfbad", "predictor"); }
    var bpp = Math.max(1, Math.ceil(colors * bpc / 8)), row = Math.ceil(colors * bpc * cols / 8);
    if (pr === 2) {
      if (bpc !== 8) { throw new Err("pdfbad", "predictor"); }
      var o2 = Uint8Array.from(u8);
      for (var r0 = 0; r0 < o2.length; r0 += row) { for (var j = bpp; j < row && r0 + j < o2.length; j++) { o2[r0 + j] = (o2[r0 + j] + o2[r0 + j - bpp]) & 255; } }
      return o2;
    }
    if (pr < 10 || pr > 15) { throw new Err("pdfbad", "predictor"); }
    var nrows = Math.ceil(u8.length / (row + 1)), out = new Uint8Array(nrows * row), prev = new Uint8Array(row), len = 0;
    for (var r = 0; r < nrows; r++) {
      var f = u8[r * (row + 1)], src = u8.subarray(r * (row + 1) + 1, (r + 1) * (row + 1)), cur = out.subarray(r * row, (r + 1) * row);
      for (var i = 0; i < src.length; i++) {
        var a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0, x = src[i];
        if (f === 0) { cur[i] = x; } else if (f === 1) { cur[i] = (x + a) & 255; } else if (f === 2) { cur[i] = (x + b) & 255; }
        else if (f === 3) { cur[i] = (x + ((a + b) >> 1)) & 255; }
        else if (f === 4) { var pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); cur[i] = (x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255; }
        else { throw new Err("pdfbad", "predictor"); }
      }
      len += src.length; prev = cur;
    }
    return out.subarray(0, len);
  }

  var DANGER = ["JS", "JavaScript", "ECMAScript", "AA", "Launch", "EmbeddedFile", "EmbeddedFiles", "EF", "Filespec", "FileAttachment", "XFA",
    "RichMedia", "RichMediaContent", "RichMediaSettings", "RichMediaExecute", "3D", "3DD", "3DA", "U3D", "PRC", "OnInstantiate", "Movie", "Sound",
    "Rendition", "Screen", "Widget", "SubmitForm", "ResetForm", "ImportData", "GoToR", "GoToE", "GoToDp", "GoTo3DView", "Thread", "Hide", "Named",
    "SetOCGState", "Encrypt"];
  var DSET = {}; DANGER.forEach(function (k) { DSET[k] = 1; });
  var ACTIONS = { GoTo: 1, URI: 1, Trans: 1 }; DANGER.forEach(function (k) { ACTIONS[k] = 1; });
  var NAME_RE = /\/[^\u0000\t\n\f\r \/<>\[\]()%{}]+/g;
  function hexv(c) { return /[0-9a-fA-F]/.test(c) ? parseInt(c, 16) : -1; }
  function nameVariants(nm) {
    var p = "", j = 0; while (j < nm.length) { if (nm[j] === "#" && j + 2 < nm.length) { p += String.fromCharCode(Math.max(hexv(nm[j + 1]), 0) * 16 + Math.max(hexv(nm[j + 2]), 0)); j += 3; } else { p += nm[j]; j++; } }
    var q = "", k = 0; while (k < nm.length) { if (nm[k] === "#" && hexv(nm[k + 1] || "") >= 0) { var x1 = hexv(nm[k + 1]), x2 = hexv(nm[k + 2] || ""); if (x2 >= 0) { q += String.fromCharCode(x1 * 16 + x2); k += 3; } else { q += String.fromCharCode(x1); k += 2; } } else { q += nm[k]; k++; } }
    var r = "", l = 0; while (l < nm.length) { if (nm[l] === "#" && hexv(nm[l + 1] || "") >= 0 && hexv(nm[l + 2] || "") >= 0) { r += String.fromCharCode(parseInt(nm.substr(l + 1, 2), 16)); l += 3; } else { r += nm[l]; l++; } }
    return [r, p, q];
  }
  var SPLIT_RE = /\/([^\u0000\t\n\u000b\f\r \/<>\[\]()%{}]*)((?:[\u0000\t\n\u000b\f\r ]+[^\u0000\t\n\u000b\f\r \/<>\[\]()%{}]+){1,3})/g;
  function scanSplitNames(txt, where) {
    SPLIT_RE.lastIndex = 0; var m;
    while ((m = SPLIT_RE.exec(txt))) {
      var cand = m[1], parts = m[2].split(/[\u0000\t\n\u000b\f\r ]+/).filter(Boolean);
      for (var i = 0; i < parts.length; i++) { cand += parts[i]; var vs = nameVariants(cand); for (var vi = 0; vi < vs.length; vi++) { if (DSET[vs[vi]]) { throw new Err(vs[vi] === "Encrypt" ? "pdfenc" : "pdfjs", "/" + vs[vi] + " partido en " + where); } } }
      SPLIT_RE.lastIndex = m.index + 1;
    }
  }
  function scanBytes(txt, byNum, where) {
    NAME_RE.lastIndex = 0; var m;
    while ((m = NAME_RE.exec(txt))) {
      var nm = m[0].slice(1), vars = nm.indexOf("#") >= 0 ? nameVariants(nm) : [nm];
      for (var vi = 0; vi < vars.length; vi++) { if (DSET[vars[vi]]) { throw new Err(vars[vi] === "Encrypt" ? "pdfenc" : "pdfjs", "/" + vars[vi] + " en " + where); } }
      nm = vars[0];
      if (nm === "URI") {
        var lx = new Lex(txt, NAME_RE.lastIndex, Math.min(txt.length, NAME_RE.lastIndex + 4096)), v;
        try { v = lx.value(0); } catch (e) { throw new Err("pdflink", "/URI ilegible en " + where); }
        if (v && typeof v === "object" && v.n !== undefined) { continue; }
        if (v && typeof v === "object" && "r" in v) { var defs = byNum[v.r] || []; if (defs.length !== 1 || defs[0].g !== v.g) { throw new Err("pdflink", "/URI indirecta sin una sola definición de su generación"); } v = defs[0].v; }
        if (!(typeof v === "string" ? https(v) : v && v.d)) { throw new Err("pdflink", "/URI no https en " + where); }
      }
    }
  }

  async function scan(u8) {
    var t0 = Date.now();
    function tick() { if (Date.now() - t0 > MAX_MS) { throw new Err("pdfslow", "tiempo"); } }
    var head = latin1(u8, 0, Math.min(1024, u8.length));
    if (!/^%PDF-(1\.[0-7]|2\.0)[\u0000\t\n\f\r %]/.test(head)) { return { err: "type" }; }
    var s = latin1(u8);
    if (/<(script|html|body|iframe|svg|object|embed|img|meta|!doctype)[\s>\/]/i.test(head) || /<(script|html|iframe)[\s>\/]/i.test(s)) { return { err: "html" }; }
    if (s.indexOf("%%EOF") < 0) { return { err: "pdfbad", why: "sin %%EOF" }; }
    var tops = [], starts = {}, byNum = {}, streams = [], sections = {}, startxref = null, trailers = [], lex = new Lex(s, 0), nobj = 0;
    var kwAt = {}, sxList = [], objKw = {};
    function def(n, g, v, where) { (byNum[n] = byNum[n] || []).push({ v: v, g: g, where: where }); if (++nobj > MAX_OBJS) { throw new Err("pdfbad", "demasiados objetos"); } }
    for (var guard = 0; ; guard++) {
      if (!(guard & 1023)) { tick(); }
      var t = lex.next();
      if (!t) { break; }
      if (t.t === "num" && t.int) {
        var g = lex.peek(), ob = lex.peek(1);
        if (g && g.t === "num" && g.int && ob && ob.t === "kw" && ob.v === "obj") {
          lex.next(); lex.next(); objKw[ob.p] = 1;
          var v = lex.value(0), nx = lex.peek(), o = { n: t.v, g: g.v, p: t.p, v: v };
          if (nx && nx.t === "kw" && nx.v === "stream") {
            if (!v || !v.d) { throw new Err("pdfbad", "flujo sin diccionario"); }
            var st = nx.p + 6; lex.buf = [];
            if (s[st] === "\r" && s[st + 1] === "\n") { st += 2; } else if (s[st] === "\n" || s[st] === "\r") { st += 1; } else { throw new Err("pdfbad", "stream"); }
            ["F", "FFilter", "FDecodeParms", "DP"].forEach(function (k) { if (k in v.d) { throw new Err("pdfbad", "flujo con /" + k); } });
            var L = v.d.Length, en = -1, es = s.indexOf("endstream", st);
            if (es < 0) { throw new Err("pdfbad", "flujo sin endstream"); }
            if (L && typeof L === "object" && "r" in L) { o.lenRef = L; o.firstEnd = es; en = es; if (s[en - 1] === "\n") { en--; } if (s[en - 1] === "\r") { en--; } }
            else if (typeof L === "number" && L >= 0 && Math.floor(L) === L && st + L <= es && /^[\u0000\t\n\f\r ]*$/.test(s.slice(st + L, es))) { en = st + L; }
            else { throw new Err("pdfbad", "/Length del flujo no cuadra"); }
            o.stream = [st, en]; streams.push(o);
            lex.i = s.indexOf("endstream", en) + 9;
          }
          var eo = lex.next(); if (!eo || eo.t !== "kw" || eo.v !== "endobj") { throw new Err("pdfbad", "objeto sin endobj"); }
          o.end = eo.p + 6; tops.push(o); starts[t.p] = o; def(t.v, g.v, v, "archivo");
          continue;
        }
      }
      if (t.t === "kw" && t.v === "xref") {
        var sec = { p: t.p, e: {}, all: [] }; kwAt[t.p] = "xref";
        var xp = t.p + 4, hm = /^[ ]*(\r\n|\n|\r)/.exec(s.substr(xp, 64)); if (!hm) { throw new Err("pdfrev", "tabla xref no canónica (cabecera)"); }
        xp += hm[0].length;
        for (;;) {
          var sm = /^(\d{1,10}) (\d{1,10})[ ]*(\r\n|\n|\r)/.exec(s.substr(xp, 64));
          if (!sm) { break; }
          var first = +sm[1], cnt = +sm[2]; xp += sm[0].length;
          if (xp + cnt * 20 > s.length) { throw new Err("pdfrev", "tabla xref corta"); }
          for (var k = 0; k < cnt; k++) {
            var em = /^(\d{10}) (\d{5}) ([nf])( \r| \n|\r\n)$/.exec(s.substr(xp, 20)); if (!em) { throw new Err("pdfrev", "tabla xref no canónica (entrada " + (first + k) + ")"); }
            xp += 20;
            if (k === 0 && first === 1 && em[3] === "f") { throw new Err("pdfrev", "subsección «1 n» que empieza libre (pdf.js la renumera desde 0)"); }
            if (first + k === 0 && em[3] !== "f") { throw new Err("pdfrev", "la entrada 0 de la xref no está libre"); }
            var ent = em[3] === "n" ? { t: 1, o: +em[1], g: +em[2] } : { t: 0 };
            sec.all.push([first + k, ent]); if (sec.e[first + k] === undefined) { sec.e[first + k] = ent; }
            if (!(k & 1023)) { tick(); }
          }
        }
        var bl = /^[\u0000\t\n\f\r ]*/.exec(s.substr(xp, 4096))[0]; xp += bl.length;
        if (s.substr(xp, 7) !== "trailer") { throw new Err("pdfrev", "tabla xref no canónica (antes de «trailer»)"); }
        lex.buf = []; lex.i = xp;
        var tk = lex.next(); if (!tk || tk.t !== "kw" || tk.v !== "trailer") { throw new Err("pdfrev", "xref sin trailer"); }
        kwAt[tk.p] = "trailer";
        sec.trailer = lex.value(0); if (!sec.trailer || !sec.trailer.d) { throw new Err("pdfrev", "trailer"); }
        sections[t.p] = sec; trailers.push(sec.trailer);
        continue;
      }
      if (t.t === "kw" && t.v === "trailer") { kwAt[t.p] = "trailer"; var tr = lex.value(0); if (!tr || !tr.d) { throw new Err("pdfrev", "trailer"); } trailers.push(tr); continue; }
      if (t.t === "kw" && t.v === "startxref") { var sx = lex.next(); if (!sx || sx.t !== "num" || !sx.int) { throw new Err("pdfrev", "startxref"); } startxref = sx.v; kwAt[t.p] = "startxref"; sxList.push({ p: t.p, v: sx.v }); continue; }
      throw new Err("pdfbad", "algo suelto fuera de los objetos («" + String(t.v || t.t).slice(0, 20) + "»)");
    }
    if (trailers.some(function (x) { return "Encrypt" in x.d; }) || streams.some(function (x) { return "Encrypt" in x.v.d; })) { throw new Err("pdfenc", "/Encrypt"); }
    function jsWS(c) { return (c >= 9 && c <= 13) || c === 32 || c === 160; }
    function sepC(c) { return c === 0 || (c >= 9 && c <= 13) || c === 32 || c === 160; }
    function numC(c) { return (c >= 48 && c <= 57) || c === 43 || c === 45 || c === 46; }
    var budgetH;
    function sepBack(p, out) {
      if (--budgetH < 0) { throw new Err("pdfrev", "cabecera de objeto dudosa"); }
      var q = p, eol = false, moved = false;
      while (q >= 0 && sepC(s.charCodeAt(q))) { if (s[q] === "\n" || s[q] === "\r") { eol = true; } q--; moved = true; }
      if (moved) { out.push(q); }
      if (eol && q >= 0) {
        var ls = q; while (ls >= 0 && s[ls] !== "\n" && s[ls] !== "\r") { ls--; }
        if (q - ls > 8192) { throw new Err("pdfrev", "cabecera de objeto dudosa"); }
        for (var r = q; r > ls; r--) { if (s[r] === "%") { out.push(r - 1); sepBack(r - 1, out); } }
      }
    }
    function numBack(q) { var k = q, dig = false; while (k >= 0 && numC(s.charCodeAt(k))) { if (isDig(s.charCodeAt(k))) { dig = true; } k--; } return dig ? k : null; }
    function header(oq) {
      budgetH = 256;
      var a1 = []; sepBack(oq - 1, a1);
      for (var i = 0; i < a1.length; i++) {
        var g0 = numBack(a1[i]); if (g0 === null) { continue; }
        var a2 = []; sepBack(g0, a2);
        for (var j = 0; j < a2.length; j++) { if (numBack(a2[j]) !== null) { return true; } }
      }
      return false;
    }
    function isDig(c) { return c >= 48 && c <= 57; }
    for (var oq = s.indexOf("obj"); oq >= 0; oq = s.indexOf("obj", oq + 1)) {
      var nc = s.charCodeAt(oq + 3); if (oq + 3 < s.length && (isDig(nc) || (nc >= 65 && nc <= 90) || (nc >= 97 && nc <= 122) || nc === 95)) { continue; }
      if (objKw[oq]) { continue; }
      if (header(oq)) { throw new Err("pdfrev", "«obj» escondido en " + oq); }
    }
    for (var tq = s.indexOf("trailer"); tq >= 0; tq = s.indexOf("trailer", tq + 1)) {
      if (kwAt[tq] === "trailer") { continue; }
      var tz = tq + 7, tg = 0;
      for (;;) { while (tz < s.length && sepC(s.charCodeAt(tz))) { tz++; } if (s[tz] === "%") { while (tz < s.length && s[tz] !== "\n" && s[tz] !== "\r") { tz++; } if (++tg > 64) { break; } continue; } break; }
      if (s.substr(tz, 2) === "<<" || tg > 64) { throw new Err("pdfrev", "«trailer» escondido en " + tq); }
    }
    for (var xq = s.indexOf("xref"); xq >= 0; xq = s.indexOf("xref", xq + 1)) {
      if (xq >= 5 && s.substr(xq - 5, 5) === "start") { if (kwAt[xq - 5] !== "startxref") { throw new Err("pdfrev", "«startxref» escondido en " + (xq - 5)); } continue; }
      var xc = s.charCodeAt(xq + 4); if (xq + 4 < s.length && !jsWS(xc) && xc !== 60) { continue; }
      if (kwAt[xq] !== "xref") { throw new Err("pdfrev", "«xref» escondido en " + xq); }
    }
    var lastSX = s.lastIndexOf("startxref"), tail = lastSX < 0 ? null : /^startxref[\t\n\r ]+(\d+)[\t\n\r ]+%%EOF[\u0000\t\n\f\r ]*$/.exec(s.slice(lastSX));
    if (!tail || kwAt[lastSX] !== "startxref" || +tail[1] !== startxref) { throw new Err("pdfrev", "el final del archivo no es «startxref n %%EOF»"); }
    function one(r) { var d = byNum[r]; return d && d.length === 1 ? d[0].v : undefined; }
    function res(v) { var k = 0; while (v && typeof v === "object" && "r" in v && k++ < 32) { var d = byNum[v.r]; if (!d) { return undefined; } if (d.length !== 1) { throw new Err("pdfrev", "objeto " + v.r + " con varias definiciones"); } if (d[0].g !== v.g) { throw new Err("pdfrev", "referencia " + v.r + " " + v.g + " R a un objeto de generación " + d[0].g); } v = d[0].v; } return v && typeof v === "object" && "r" in v ? undefined : v; }
    var budget = { left: MAX_INFLATE }, decoded = new Map();
    async function decode(o) {
      if (decoded.has(o)) { return decoded.get(o); }
      var d = o.v.d, data = u8.subarray(o.stream[0], o.stream[1]);
      var fl = res(d.Filter), dp = res(d.DecodeParms), list = fl == null ? [] : fl.n !== undefined ? [fl] : fl.a ? fl.a.map(res) : null;
      if ("Filter" in d && fl == null) { throw new Err("pdfbad", "filtro sin resolver"); }
      var plist = dp == null ? [] : dp.d ? [dp] : dp.a ? dp.a.map(res) : null;
      if (!list || !plist || list.length > 4) { throw new Err("pdfbad", "filtros"); }
      if (dp != null && (fl && fl.n !== undefined ? !dp.d : !(dp.a && dp.a.length === list.length))) { throw new Err("pdfbad", "/DecodeParms no casa con /Filter"); }
      var opaque = false, bin = null;
      for (var fi = 0; fi < list.length; fi++) {
        var before = data, f = list[fi] && list[fi].n, pr = list.length === 1 ? (plist[0] || null) : (plist[fi] || null);
        if (pr && !pr.d) { pr = null; }
        if (f === "ASCII85Decode" || f === "A85") { data = a85(data); }
        else if (f === "ASCIIHexDecode" || f === "AHx") { data = ahx(data); }
        else if (f === "FlateDecode" || f === "Fl") { data = await inflate(data, budget); if (pr) { var P = {}; Object.keys(pr.d).forEach(function (k) { var pv = pr.d[k]; if (/^(Predictor|Colors|BitsPerComponent|Columns|EarlyChange)$/.test(k) && typeof pv !== "number") { throw new Err("pdfbad", "/" + k + " no es un entero directo"); } P[k] = pv; }); data = predict(data, P); } }
        else if (/^(DCTDecode|DCT|JPXDecode|CCITTFaxDecode|CCF|JBIG2Decode)$/.test(f || "") && fi === list.length - 1) { opaque = true; }
        else { throw new Err("pdfbad", "filtro " + f); }
        if (bin === null && !/^(ASCII85Decode|A85|ASCIIHexDecode|AHx)$/.test(f)) { bin = fi === 0 ? false : before; }
        tick();
      }
      if (bin === null && list.length) { bin = data; }
      var r = { data: data, opaque: opaque, bin: bin || null }; decoded.set(o, r); return r;
    }
    if (startxref == null) { throw new Err("pdfrev", "sin startxref"); }
    var startAt = startxref, lin = false, f0 = tops[0], ld = f0 && f0.v && f0.v.d;
    if (ld && "Linearized" in ld) {
      ["Linearized", "L", "O", "E", "N", "T", "P"].forEach(function (k) { if (k in ld && typeof ld[k] !== "number") { throw new Err("pdfrev", "/" + k + " de la linealización no es un entero directo"); } });
      if (!(ld.H && ld.H.a && ld.H.a.every(function (h) { return typeof h === "number"; }))) { throw new Err("pdfrev", "/H de la linealización"); }
      var pint = function (x, z) { return typeof x === "number" && Math.floor(x) === x && (z ? x >= 0 : x > 0); }, H = ld.H;
      lin = typeof ld.Linearized === "number" && ld.Linearized > 0 && ld.L === u8.length && !!(H && H.a && (H.a.length === 2 || H.a.length === 4) && H.a.every(function (h) { return pint(h); })) &&
        pint(ld.O) && pint(ld.E) && pint(ld.N) && pint(ld.T) && (!("P" in ld) || pint(ld.P, true));
      if (lin) {
        var e0 = s.indexOf("endobj");
        var lx0 = new Lex(s, 0); lx0.skip();
        if (e0 !== f0.end - 6 || e0 > 900 || f0.p !== lx0.i) { throw new Err("pdfrev", "linealizado raro"); }
        startAt = e0 + 6; while (/[\t\n\r ]/.test(s[startAt] || "")) { startAt++; }
      }
    }
    if (sxList.length > (lin ? 2 : 1)) { throw new Err("pdfrev", "guardado incremental (varios «startxref»)"); }
    var xref = {}, containers = {}, xrefStreams = new Set(), seen = {}, queue = [startAt], reached = new Set();
    function objAt(off) { var i = off; while (i < s.length && WS[s.charCodeAt(i)]) { i++; } return starts[i] || null; }
    function secAt(off) { var i = off; while (i < s.length && WS[s.charCodeAt(i)]) { i++; } return sections[i] || null; }
    while (queue.length) {
      var at = queue.shift();
      if (typeof at !== "number" || seen[at]) { if (typeof at !== "number") { throw new Err("pdfrev", "/Prev"); } continue; }
      seen[at] = 1; if (Object.keys(seen).length > 1000) { throw new Err("pdfrev", "xref sin fin"); }
      var sct = secAt(at), trd;
      if (sct) {
        reached.add(sct);
        Object.keys(sct.e).forEach(function (k) { if (xref[k] === undefined) { xref[k] = sct.e[k]; } });
        trd = sct.trailer.d;
        if ("XRefStm" in trd) { queue.push(trd.XRefStm); }
      } else {
        var xo = objAt(at), xd = xo && xo.stream && xo.v.d, xt = xd && res(xd.Type);
        if (!xo || !xd || !(xt && xt.n === "XRef")) { throw new Err("pdfrev", "startxref o /Prev no llevan a una xref"); }
        xrefStreams.add(xo);
        var dec = await decode(xo), W = xd.W, sz = xd.Size, idx = xd.Index;
        if (typeof sz !== "number" || (idx !== undefined && !(idx.a && idx.a.every(function (x) { return typeof x === "number"; }))) || !(W && W.a && W.a.every(function (x) { return typeof x === "number"; }))) { throw new Err("pdfrev", "/W, /Index o /Size indirectos"); }
        W = W.a; idx = idx ? idx.a : [0, sz]; xo.all = [];
        if (!W || W.length !== 3 || W.some(function (w) { return typeof w !== "number" || w < 0 || w > 8; }) || idx.length % 2) { throw new Err("pdfrev", "flujo xref"); }
        var rowLen = W[0] + W[1] + W[2], pos = 0, b = dec.data;
        function fld(w) { var x = 0; for (var q = 0; q < w; q++) { x = x * 256 + b[pos++]; } return x; }
        for (var ii = 0; ii < idx.length; ii += 2) {
          for (var nn = 0; nn < idx[ii + 1]; nn++) {
            if (pos + rowLen > b.length) { throw new Err("pdfrev", "flujo xref corto"); }
            var ety = W[0] ? fld(W[0]) : 1, f2 = fld(W[1]), f3 = fld(W[2]), on = idx[ii] + nn;
            if (ety > 2) { throw new Err("pdfrev", "tipo de entrada xref " + ety); }
            var xe = ety === 1 ? { t: 1, o: f2, g: f3 } : ety === 2 ? { t: 2, c: f2, i: f3 } : { t: 0 }; xo.all.push([on, xe]);
            if (xref[on] === undefined) { xref[on] = xe; }
          }
        }
        if (pos !== b.length) { throw new Err("pdfrev", "flujo xref con bytes de más tras sus filas"); }
        if (W[0] + W[1] + W[2] === 0) { throw new Err("pdfrev", "flujo xref"); }
        trd = xd;
      }
      if ("Prev" in trd) { if (typeof trd.Prev !== "number") { throw new Err("pdfrev", "/Prev indirecto"); } queue.push(trd.Prev); }
      tick();
    }
    Object.keys(sections).forEach(function (k) { if (!reached.has(sections[k])) { throw new Err("pdfrev", "tabla xref fuera de la cadena"); } });
    streams.forEach(function (x) { var ty = res(x.v.d.Type); if (ty && ty.n === "XRef" && !xrefStreams.has(x)) { throw new Err("pdfrev", "flujo xref fuera de la cadena"); } });
    var xspans = []; xrefStreams.forEach(function (x) { xspans.push([x.p, x.end]); });
    for (var rq = s.indexOf("/XRef"); rq >= 0; rq = s.indexOf("/XRef", rq + 1)) {
      if (s.charCodeAt(rq + 5) < 64 || rq + 5 >= s.length) { if (!xspans.some(function (z) { return rq > z[0] && rq < z[1]; })) { throw new Err("pdfrev", "«/XRef» fuera de la xref en " + rq); } }
    }
    var allEntries = []; reached.forEach(function (x) { allEntries = allEntries.concat(x.all); }); xrefStreams.forEach(function (x) { allEntries = allEntries.concat(x.all); });
    allEntries.forEach(function (pe) {
      var k = pe[0], e = pe[1];
      if (e.t === 1) { if (k === 0) { throw new Err("pdfrev", "la entrada 0 de la xref está en uso"); } var ob = objAt(e.o); if (!ob || ob.n !== k || ob.g !== e.g) { throw new Err("pdfrev", "la xref del objeto " + k + " no cae en su «obj»"); } }
      if (e.t === 2) { containers[e.c] = 1; }
    });
    for (var si = 0; si < streams.length; si++) {
      var so = streams[si], sd = so.v.d;
      if (!(("N" in sd && "First" in sd) || containers[so.n])) { continue; }
      if (xrefStreams.has(so)) { throw new Err("pdfrev", "una xref que también es flujo de objetos"); }
      var dd = await decode(so); if (dd.opaque) { throw new Err("pdfrev", "flujo de objetos con códec de imagen"); }
      var txt = latin1(dd.data), N = sd.N, First = sd.First;
      if (typeof N !== "number" || typeof First !== "number" || N < 0 || N > 100000 || First < 0 || First > txt.length) { throw new Err("pdfrev", "flujo de objetos"); }
      var hl = new Lex(txt, 0, First), pairs = [];
      if (!new RegExp("^[\\t\\n\\r ]*(\\d+[\\t\\n\\r ]+\\d+[\\t\\n\\r ]+){" + N + "}[\\t\\n\\r ]*$").test(txt.slice(0, First)) || (First > 0 && !/[\t\n\r ]/.test(txt[First - 1]))) { throw new Err("pdfrev", "cabecera del flujo de objetos"); }
      for (var pi = 0; pi < N; pi++) { var a = hl.next(), c = hl.next(); if (!a || !c || a.t !== "num" || c.t !== "num" || !a.int || !c.int) { throw new Err("pdfrev", "flujo de objetos"); } pairs.push([a.v, c.v]); }
      pairs.forEach(function (pq) { var at0 = First + pq[1], ch0 = txt.charCodeAt(at0); if (at0 >= txt.length || WS[ch0] || (pq[1] > 0 && !(WS[txt.charCodeAt(at0 - 1)] || DL[txt.charCodeAt(at0 - 1)] || txt[at0 - 1] === ")" || txt[at0 - 1] === ">" || txt[at0 - 1] === "]"))) { throw new Err("pdfrev", "desplazamiento del flujo de objetos fuera del comienzo de un objeto"); } });
      for (var pj = 0; pj < pairs.length; pj++) {
        var lim = pj + 1 < pairs.length ? First + pairs[pj + 1][1] : txt.length;
        if (First + pairs[pj][1] > lim) { throw new Err("pdfrev", "flujo de objetos desordenado"); }
        var ol = new Lex(txt, First + pairs[pj][1], lim); def(pairs[pj][0], 0, ol.value(0), "flujo " + so.n);
        var nt = ol.peek(); if (nt && nt.t === "kw" && nt.v === "stream") { throw new Err("pdfrev", "flujo dentro de un flujo de objetos"); }
      }
      so.objstm = pairs.map(function (x) { return x[0]; });
      tick();
    }
    allEntries.forEach(function (pe) {
      var k = pe[0], e = pe[1]; if (e.t !== 2) { return; }
      var cs = byNum[e.c], co = cs && cs.length === 1 && streams.filter(function (x) { return x.n === e.c; })[0];
      if (!co || !co.objstm || co.objstm[e.i] !== +k) { throw new Err("pdfrev", "la xref del objeto " + k + " no cae en su flujo de objetos"); }
    });
    Object.keys(byNum).forEach(function (k) {
      var d = byNum[k]; if (d.length < 2) { return; }
      var j0 = JSON.stringify(d[0].v);
      if (d.some(function (x) { return JSON.stringify(x.v) !== j0; })) { throw new Err("pdfrev", "objeto " + k + " definido " + d.length + " veces"); }
    });
    streams.forEach(function (x) {
      if (!x.lenRef) { return; }
      var ld0 = byNum[x.lenRef.r]; if (!ld0 || ld0.length !== 1 || ld0[0].where !== "archivo") { throw new Err("pdfbad", "/Length indirecta fuera de un objeto suelto"); }
      var Lv = res(x.lenRef), st0 = x.stream[0];
      if (!(typeof Lv === "number" && Math.floor(Lv) === Lv && Lv >= 0 && st0 + Lv >= x.stream[1] && st0 + Lv <= x.firstEnd && /^[\u0000\t\n\f\r ]*$/.test(s.slice(st0 + Lv, x.firstEnd)))) { throw new Err("pdfbad", "/Length indirecta no cuadra"); }
    });
    var ranges = streams.map(function (x) { return x.stream; });
    var outside = [], last = 0; ranges.forEach(function (r) { outside.push(s.slice(last, r[0])); last = r[1]; }); outside.push(s.slice(last));
    scanBytes(outside.join("\n"), byNum, "el archivo");
    for (var sj = 0; sj < streams.length; sj++) {
      var sx2 = streams[sj], sub = res(sx2.v.d.Subtype);
      var image = sub && sub.n === "Image" && !sx2.objstm;
      var dc = xrefStreams.has(sx2) ? null : await decode(sx2);
      if (!dc || dc.opaque || image) { scanBytes(dc && dc.bin ? latin1(dc.bin) : latin1(u8, sx2.stream[0], sx2.stream[1]), byNum, "los bytes del flujo " + sx2.n); tick(); continue; }
      var dtx = latin1(dc.data); scanBytes(dtx, byNum, "el flujo " + sx2.n);
      scanSplitNames(dtx, "el flujo " + sx2.n);
      tick();
    }
    function str(v) { v = res(v); return typeof v === "string" ? v : null; }
    function action(v) {
      v = res(v);
      if (!v || !v.d) { return "pdfjs"; }
      var sn = res(v.d.S); sn = sn && sn.n;
      if (sn === "URI") { return https(str(v.d.URI)) ? null : "pdflink"; }
      return sn === "GoTo" ? null : "pdfjs";
    }
    function walk(v, depth) {
      if (v == null || typeof v !== "object") { return; }
      if (depth > 150) { throw new Err("pdfbad", "anidado"); }
      if (v.n !== undefined) { if (DSET[v.n]) { throw new Err(v.n === "Encrypt" ? "pdfenc" : "pdfjs", "nombre /" + v.n); } return; }
      if (v.a) { for (var j = 0; j < v.a.length; j++) { walk(v.a[j], depth + 1); } return; }
      if (!v.d) { return; }
      var d = v.d, keys = Object.keys(d), bad;
      for (var i = 0; i < keys.length; i++) { if (DSET[keys[i]]) { throw new Err(keys[i] === "Encrypt" ? "pdfenc" : "pdfjs", "clave /" + keys[i]); } }
      var sn = res(d.S); sn = sn && sn.n;
      if (sn && ACTIONS[sn]) { bad = action(v); if (bad) { throw new Err(bad, "acción /" + sn); } if ("Next" in d) { throw new Err("pdfjs", "acción encadenada"); } }
      if ("URI" in d) { var uv = res(d.URI); if (uv && uv.d) { if ("Base" in uv.d && !https(str(uv.d.Base))) { throw new Err("pdflink", "/Base"); } } else if (!https(str(d.URI))) { throw new Err("pdflink", "/URI"); } }
      if ("A" in d) {
        var av = res(d.A), dty = res(d.Type), host = !(dty && dty.n === "StructElem") && (d.Subtype || d.Title || (dty && dty.n === "Annot"));
        if (av && av.d && res(av.d.S)) { bad = action(av); if (bad) { throw new Err(bad, "/A"); } } else if (host) { throw new Err("pdfjs", "/A sin acción"); }
      }
      if ("OpenAction" in d) { var oa = res(d.OpenAction); if (!(oa && oa.a)) { if (action(oa)) { throw new Err("pdfjs", "/OpenAction"); } } }
      if ("AcroForm" in d) { var af = res(d.AcroForm), ff = af && af.d ? res(af.d.Fields) : undefined; if (!af || !af.d || (ff != null && !(ff.a && ff.a.length === 0))) { throw new Err("pdfform", "/AcroForm"); } }
      for (var k = 0; k < keys.length; k++) { walk(d[keys[k]], depth + 1); }
    }
    var nums = Object.keys(byNum);
    for (var oi = 0; oi < nums.length; oi++) { byNum[nums[oi]].forEach(function (x) { walk(x.v, 0); }); if (!(oi & 255)) { tick(); } }
    trailers.forEach(function (x) { walk(x, 0); });
    return { err: null };
  }
  self.onmessage = async function (e) {
    var r;
    try { r = await scan(e.data); } catch (x) { r = x instanceof Err ? { err: x.code, why: x.why } : { err: "pdfbad", why: String(x && x.message || x) }; }
    self.postMessage(r);
  };
})();
