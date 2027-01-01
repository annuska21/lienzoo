(function () {
  "use strict";
  var CS = window.CS;
  var A = CS.A11y = {};

  A.DESC_MAX = 1000;
  A.on = function (p) { return !!p && p.a11yReq !== false; };
  A.isPage = function (s) { return !!s && s.type === "content" && !!(s.bg && s.bg.asset); };
  A.pageMissing = function (s) { return A.isPage(s) && !s.textOnly && A.junkAlt(s.desc); };

  function has(asset) { return !!asset && CS.assets.has(asset); }
  function nm(x, def) { var r = String(x || "").trim().slice(0, 60); return r ? CS.au(r) : def; }
  A.images = function (s) {
    var out = [];
    if (!s) { return out; }
    if (s.type === "content") {
      var n = 0;
      (s.elements || []).forEach(function (e) {
        if (e.kind !== "image" || !has(e.asset)) { return; }
        n++;
        out.push({ label: "Imagen " + n, obj: e, key: "alt", dk: "dec", el: e.id, cell: -1 });
      });
    }
    if (s.type === "layout") {
      (s.cells || []).forEach(function (c, ci) {
        if (!c) { return; }
        if ((c.kind === "image" || c.kind === "imagetext") && has(c.asset)) { out.push({ label: c.kind === "imagetext" ? nm(c.title, "Imagen con texto") : "Imagen", obj: c, key: "alt", dk: "dec", cell: ci }); }
        if (c.kind === "hotspots") {
          (c.points || []).forEach(function (p, pi) {
            var pn = "del punto " + (pi + 1) + (String(p.title || "").trim() ? " («" + nm(p.title) + "»)" : "");
            if (has(p.asset)) { out.push({ label: "Imagen " + pn, obj: p, key: "alt", dk: "dec", cell: ci, sub: p.id }); }
            var ims = (p.blocks || []).filter(function (b) { return b && b.t === "image" && has(b.asset); });
            (p.blocks || []).forEach(function (b, bj) { if (b && b.t === "image" && has(b.asset)) { out.push({ label: "Imagen" + (ims.length > 1 ? " " + (ims.indexOf(b) + 1) : "") + " " + pn, obj: b, key: "alt", dk: "dec", cell: ci, sub: p.id, fid: "p-bk" + bj + "-alt" }); } });
          });
        }
        if (c.kind === "infographic") {
          (c.items || []).forEach(function (it, ii) { var m = it.more; if (m && has(m.asset)) { out.push({ label: "Imagen del detalle " + (ii + 1) + (String(it.title || "").trim() ? " («" + nm(it.title) + "»)" : ""), obj: m, key: "alt", dk: "dec", cell: ci, sub: it.id }); } });
        }
      });
    }
    if (CS.Img) {
      CS.Img.slots(s).forEach(function (sl) {
        var r = sl.owner[sl.key];
        if (!r || !has(r.asset) || sl.req || sl.aux) { return; }
        var ci = s.type === "layout" ? (s.cells || []).findIndex(function (c) { return c && (c.front === sl.owner || c.back === sl.owner); }) : -1;
        out.push({ label: sl.label, obj: r, key: "alt", dk: "decorative", cell: ci, slot: sl });
      });
    }
    out.forEach(function (x) {
      x.get = function () { return String(x.obj[x.key] || ""); };
      x.isDec = function () { return x.obj[x.dk] === true; };
      x.missing = function () { return !x.isDec() && A.junkAlt(x.get()); };
    });
    return out;
  };

  A.TR_MAX = 20000;
  A.videos = function (s) {
    var out = [], list = s && s.type === "content" ? (s.elements || []) : s && s.type === "layout" ? (s.cells || []) : [];
    list.forEach(function (e, i) {
      if (e && e.kind === "hotspots" && s.type === "layout") {
        (e.points || []).forEach(function (p, pi) {
          (p.blocks || []).forEach(function (b, bj) {
            if (!b || b.t !== "video" || !(b.source === "embed" ? !!b.url : !!(b.media && CS.media && CS.media.has(b.media)))) { return; }
            out.push({ label: "Vídeo «" + nm(b.title, "Vídeo") + "» del punto " + (pi + 1), obj: b, cell: i, el: null, sub: p.id, fid: "p-bk" + bj + "-tr",
              missing: function () { return !String(b.transcript || "").trim(); } });
          });
        });
      }
      if (!e || e.kind !== "video") { return; }
      var ok = e.source === "embed" ? !!e.url : !!(e.media && CS.media && CS.media.has(e.media));
      if (!ok) { return; }
      out.push({ label: "Vídeo «" + nm(e.title, "Vídeo") + "»", obj: e, cell: s.type === "layout" ? i : -1, el: s.type === "content" ? e.id : null,
        missing: function () { return !String(e.transcript || "").trim(); } });
    });
    return out;
  };
  A.audios = function (s) {
    var out = [];
    if (!s || s.type !== "layout") { return out; }
    (s.cells || []).forEach(function (e, i) {
      if (!e || e.kind !== "audio" || !(e.media && CS.media && CS.media.has(e.media))) { return; }
      out.push({ label: "Audio «" + nm(e.title, "Audio") + "»", obj: e, cell: i, el: null, fid: "p-atr", audio: true,
        missing: function () { return !String(e.transcript || "").trim(); } });
    });
    return out;
  };
  A.vttText = function (txt) {
    var out = [], last = "";
    String(txt || "").replace(/\r\n?/g, "\n").split(/\n\n+/).forEach(function (blk) {
      var lines = blk.split("\n").filter(function (l) { return l.trim(); });
      if (!lines.length || /^WEBVTT/.test(lines[0]) || /^(NOTE|STYLE|REGION)\b/.test(lines[0])) { return; }
      var ti = lines.findIndex(function (l) { return l.indexOf("-->") >= 0; });
      if (ti < 0) { return; }
      lines.slice(ti + 1).forEach(function (l) {
        var t = l.replace(/<[^>]*>/g, "").replace(/&#x([0-9a-f]{1,6});/gi, function (m, x) { var c = parseInt(x, 16); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ""; })
          .replace(/&#(\d{1,7});/g, function (m, d) { var c = +d; return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ""; })
          .replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
        if (t && t !== last) { out.push(t); last = t; }
      });
    });
    return out.join("\n").slice(0, A.TR_MAX);
  };

  A.status = function (s) {
    if (!s) { return ""; }
    var page = A.isPage(s), imgs = A.images(s), vids = (A.videos ? A.videos(s) : []).concat(A.audios(s));
    if (!page && !imgs.length && !vids.length) { return ""; }
    if (A.pageMissing(s) || imgs.some(function (x) { return x.missing(); }) || vids.some(function (x) { return x.missing(); })) { return "missing"; }
    return page && s.textOnly && !imgs.length && !vids.length ? "text" : "ok";
  };

  A.audioStatus = function (s) { var au = A.audios(s); return au.some(function (x) { return x.missing(); }) ? "missing" : ""; };
  A.missing = function (p) {
    var out = [];
    if (!A.on(p)) { return out; }
    if (CS.Tpl) { out = out.concat(CS.Tpl.missing(p)); }
    (p.slides || []).forEach(function (s, i) {
      var pn = "Página " + (CS.Branches && CS.Branches.num ? CS.Branches.num(p, i) : String(i + 1)), own = typeof s.name === "string" ? s.name.trim() : "";
      var sn = own || A.isPage(s) ? nm(own || String(s.alt || "").split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean)[0], "") : String(CS.slideNameUI ? CS.slideNameUI(s, i) : "").trim().slice(0, 60);
      if (A.pageMissing(s)) { out.push({ slide: i, kind: "page", label: pn + (sn ? " · " + sn : "") }); }
      A.images(s).forEach(function (x) { if (x.missing()) { out.push({ slide: i, kind: "img", label: pn + " · " + x.label, item: x }); } });
      if (A.videos) { A.videos(s).forEach(function (x) { if (x.missing()) { out.push({ slide: i, kind: "video", label: pn + " · " + x.label, item: x }); } }); }
    });
    return out;
  };

  A.readOrder = function (s, all, fotos) {
    var P = window.CurioseaScorm && CurioseaScorm.pageText, tabs = Object.create(null), its = [];
    ((s && s.elements) || []).forEach(function (e, i) {
      if (!e) { return; }
      if (e.kind === "image") { if (!all && (e.dec === true || A.junkAlt(e.alt))) { return; } }
      else if (e.kind !== "video" && !String(CS.plainText(e)).trim() && !(e.tc && e.tc.t)) { return; }
      if (e.tc && e.tc.t && P) { var t = tabs[e.tc.t]; if (!t) { t = tabs[e.tc.t] = { x: e.x, y: e.y, w: e.w, h: e.h, i: i, cells: [] }; its.push(t); } var x2 = Math.max(t.x + t.w, e.x + e.w), y2 = Math.max(t.y + t.h, e.y + e.h); t.x = Math.min(t.x, e.x); t.y = Math.min(t.y, e.y); t.w = x2 - t.x; t.h = y2 - t.y; t.cells.push(e); return; }
      its.push({ x: e.x, y: e.y, w: e.w, h: e.h, i: i, e: e });
    });
    var im = function (x) { return !!x.e && x.e.kind === "image"; }; var no = function (x) { return !im(x); };
    if (fotos) { return filasDe(its.filter(no)).concat(filasDe(its.filter(im))); } var out = filasDe(its); return out.filter(no).concat(out.filter(im));
  };
  A.pageOrder = function (s, all) {
    var C = CS.Capas; if (!C || !C.on(s) || !C.pasos(s).length) { return A.readOrder(s, all); } var o = A.readOrder(s, all, true);
    var n = new Map(), k = 0; C.piezas(s).forEach(function (q) { q.els.forEach(function (e) { n.set(e, k); }); k++; }); var de = function (x) { var v = n.get(x.e || x.cells[0]); return v == null ? k : v; };
    return o.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return de(a[0]) - de(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  };
  function filasDe(its) {
    its.sort(function (a, b) { return a.y - b.y || a.x - b.x || a.i - b.i; });
    var out = [];
    while (its.length) {
      var f = its.shift(), row = [f], rest = [];
      its.forEach(function (x) { var ov = Math.min(f.y + f.h, x.y + x.h) - Math.max(f.y, x.y); if (ov > Math.min(f.h, x.h) / 2 && x.y < f.y + f.h / 2) { row.push(x); } else { rest.push(x); } });
      row.sort(function (a, b) { return a.x - b.x || a.y - b.y; }); out = out.concat(row); its = rest;
    }
    return out;
  }
  A.elBlocks = function (e) {
    var P = CurioseaScorm.pageText, out = [], one = function (runs) { var r = runs.filter(function (x) { return x !== ""; }); return r.length === 1 && typeof r[0] === "string" ? r[0] : r; };
    var li = function (lv, n, r) { var l = out[out.length - 1]; if (!l || l.k !== "l") { l = { k: "l", x: [] }; out.push(l); } l.x.push([lv, n, r]); };
    if (e.paras && e.paras.length) {
      var ind = []; e.paras.forEach(function (p) { if (p.bullet) { var v = Math.round(p.indent || 0); if (ind.indexOf(v) < 0) { ind.push(v); } } }); ind.sort(function (a, b) { return a - b; });
      e.paras.forEach(function (p) {
        var runs = []; p.runs.forEach(function (r) { var t = String(r.text || "").replace(/\s+/g, " "); if (t && r.link) { runs.push([t, r.link]); } else if (t) { if (typeof runs[runs.length - 1] === "string") { runs[runs.length - 1] += t; } else { runs.push(t); } } });
        if (!P.text(runs).trim()) { return; }
        if (p.bullet) { li(p.lv != null ? p.lv : Math.min(5, ind.indexOf(Math.round(p.indent || 0))), /^\d+[.)]$/.test(p.bullet) ? parseInt(p.bullet, 10) : 0, one(runs)); } else { out.push({ k: "p", x: one(runs) }); }
      });
      return out;
    }
    var rt = e.textRt && CurioseaScorm.RT ? CurioseaScorm.RT.get(e, "text", 10000) : null;
    if (rt) {
      var num = 0;
      rt.forEach(function (b) {
        var runs = b.r.map(function (r) { return r.href ? [r.t, r.href] : r.t; }); if (!P.text(runs).trim()) { num = 0; return; }
        num = b.k === "ol" ? num + 1 : 0; if (b.k === "p") { out.push({ k: "p", x: one(runs) }); } else { li(0, num, one(runs)); }
      });
      return out;
    }
    out = P.parse(e.text); out.forEach(function (b) { if (b.k === "h") { b.k = "p"; } }); return out;
  };
  A.tableBlock = function (cells) {
    var P = CurioseaScorm.pageText, x = [], h = 0;
    cells.forEach(function (e) {
      var tc = e.tc, v = [], bs = A.elBlocks(e);
      bs.forEach(function (b, i) { if (i) { v.push(" "); } if (b.k === "l") { v.push(b.x.map(function (y) { return P.text(y[2]); }).join("; ")); } else { v = v.concat(Array.isArray(b.x) ? b.x : [b.x]); } });
      if (tc.h) { h = 1; }
      for (var r = tc.r; r < tc.r + (tc.rs || 1); r++) { for (var c = tc.c; c < tc.c + (tc.cs || 1); c++) { (x[r] = x[r] || [])[c] = v.length === 1 && typeof v[0] === "string" ? v[0] : v.length ? v : ""; } }
    });
    x = Array.from(x, function (r) { return Array.from(r || [], function (c) { return c == null ? "" : c; }); }).filter(function (r) { return r.length; });
    return { k: "t", h: h, x: x };
  };
  A.elsBlocks = function (its) {
    var out = [];
    its.forEach(function (it) {
      if (it.cells) { out.push(A.tableBlock(it.cells)); return; }
      if (it.e.kind === "image") { out.push({ k: "i", x: String(it.e.alt).trim() }); return; }
      if (it.e.kind === "video") { return; }
      var bs = A.elBlocks(it.e); if (it.e.link) { var b0 = bs.filter(function (b) { return b.k === "p"; })[0]; if (b0 && typeof b0.x === "string") { b0.x = [[b0.x, it.e.link]]; } }
      out = out.concat(bs);
    });
    return out;
  };
  A.titled = function (bs, title) {
    var P = CurioseaScorm.pageText, t = String(title || "").replace(/\s+/g, " ").trim(), j = -1;
    if (t) { bs.forEach(function (b, i) { if (j < 0 && b.k === "p" && P.text(b.x).trim() === t) { j = i; } }); }
    if (j < 0 && bs[0] && bs[0].k === "p" && P.text(bs[0].x).trim().length <= 160) { j = 0; }
    if (j >= 0 && typeof bs[j].x === "string") { var b1 = bs.splice(j, 1)[0]; b1.k = "h"; bs.unshift(b1); }
    return bs;
  };
  A.pageBlocks = function (s) {
    var P = CurioseaScorm.pageText, bs = P.links(P.parse(s.alt), s.links), els = A.elsBlocks(A.pageOrder(s)), ti = (s.elements || []).filter(function (e) { return e && e.ti && e.kind === "shape"; })[0];
    if (bs.length) { var have = P.write(bs); return bs.concat(els.filter(function (b) { return have.indexOf(P.write([b])) < 0; })); }
    return A.titled(els, ti ? CS.plainText(ti) : "");
  };
  A.junkAlt = function (t) {
    var x = String(t || "").replace(/\s+/g, " ").trim(); if (!x) { return true; }
    if (/^[^\n]{1,200}\.(png|jpe?g|jfif|gif|webp|svg|bmp|tiff?|emf|wmf|heic|avif|ico)$/i.test(x)) { return true; }
    if (/^(imagen|image|imagem|picture|figura|figure|foto|photo|fotografía|photographie|gráfico|graphic|gr[aá]fico|captura( de pantalla)?|screenshot|content placeholder|marcador de contenido|espaço reservado para conteúdo|espace réservé du contenu)[\s_#-]*\(?\d*\)?\.?$/i.test(x)) { return true; }
    if (/^(img|dsc|dscn|pxl|screenshot|captura|whatsapp image|wa)[\s_-]*\d[\d\s_.:-]*(a las|at)?[\d\s_.:-]*$/i.test(x)) { return true; }
    return false;
  };
  var AUTO = /\b(descripci[oó]n generada autom[aá]ticamente|automatically generated|alt[- ]?text generated|descriç[aã]o gerada automaticamente|description (g[eé]n[eé]r[eé]e) automatiquement|généré automatiquement)\b/i;
  var junk0 = A.junkAlt; A.junkAlt = function (t) { return junk0(t) || AUTO.test(String(t)); };

  A.noCaptions = function (p) {
    var out = []; if (!A.on(p)) { return out; }
    (p.slides || []).forEach(function (s, i) { A.videos(s).forEach(function (v) { if (v.obj.source !== "embed" && !v.obj.captions) { out.push({ slide: i, kind: "cc", item: v, label: v.label }); } }); });
    return out;
  };
  A.looseNumbers = function (s) {
    if (!s || !s.bg || !s.bg.asset || !String(s.desc || "").trim()) { return false; } var n = 0;
    return String(s.alt || "").split("\n").some(function (l) { n = /^[\s\d.,%€$+–-]*\d[\s\d.,%€$+–-]*$/.test(l) ? n + l.trim().split(/\s+/).length : 0; return n >= 4; });
  };
  A.tableDoubt = function (s) { return !!s && s.tbl === true && !CurioseaScorm.pageText.parse(s.alt).some(function (b) { return b.k === "t"; }); };

  A.detectPdf = async function (page) {
    try {
      var OPS = window.pdfjsLib && window.pdfjsLib.OPS;
      if (!OPS || !page.getOperatorList) { return null; }
      var ol = await page.getOperatorList();
      var vb = page.view || [0, 0, 1, 1], area = Math.abs((vb[2] - vb[0]) * (vb[3] - vb[1])) || 1;
      var img = [OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintInlineImageXObjectGroup, OPS.paintImageXObjectRepeat, OPS.paintImageMaskXObject, OPS.paintImageMaskXObjectGroup, OPS.paintImageMaskXObjectRepeat];
      var fills = [OPS.fill, OPS.eoFill, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke];
      var drawn = 0, ctm = [1, 0, 0, 1, 0, 0], stack = [], fillNeutral = false, fstack = [];
      var neutral = function (hx) { var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hx || "")); if (!m) { return false; } var r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16); return Math.max(r, g, b) - Math.min(r, g, b) < 28; };
      var mul = function (m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; };
      var isM = function (m) { return m && m.length === 6 && isFinite(m[0]); };
      for (var i = 0; i < ol.fnArray.length; i++) {
        var fn = ol.fnArray[i], args = ol.argsArray[i] || [];
        if (img.indexOf(fn) >= 0) { return "g"; }
        if (fn === OPS.save) { stack.push(ctm); fstack.push(fillNeutral); continue; }
        if (fn === OPS.restore) { ctm = stack.pop() || [1, 0, 0, 1, 0, 0]; fillNeutral = fstack.length ? fstack.pop() : false; continue; }
        if (fn === OPS.setFillRGBColor) { fillNeutral = neutral(args[0]); continue; }
        if (fn === OPS.setFillGray) { fillNeutral = true; continue; }
        if (fn === OPS.setFillColorN || fn === OPS.setFillColor || fn === OPS.setFillCMYKColor) { fillNeutral = false; continue; }
        if (fn === OPS.transform) { if (isM(args)) { ctm = mul(ctm, args); } continue; }
        if (fn === OPS.paintFormXObjectBegin) { stack.push(ctm); if (isM(args[0])) { ctm = mul(ctm, args[0]); } continue; }
        if (fn === OPS.paintFormXObjectEnd) { ctm = stack.pop() || [1, 0, 0, 1, 0, 0]; continue; }
        if (fn === OPS.constructPath) {
          var a = args, mm = a[a.length - 1], op = a[0];
          if (typeof op === "number" && fills.indexOf(op) < 0) { continue; }
          if (fillNeutral) { continue; }
          if (mm && mm.length === 4 && isFinite(mm[0])) {
            var xs = [], ys = [];
            [[mm[0], mm[1]], [mm[2], mm[1]], [mm[0], mm[3]], [mm[2], mm[3]]].forEach(function (pt) { xs.push(ctm[0] * pt[0] + ctm[2] * pt[1] + ctm[4]); ys.push(ctm[1] * pt[0] + ctm[3] * pt[1] + ctm[5]); });
            var r = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) * (Math.max.apply(null, ys) - Math.min.apply(null, ys)) / area;
            if (r > 0.9) { continue; }
            drawn += r;
            if (drawn > 0.05) { return "g"; }
          }
        }
      }
      return "t";
    } catch (e) { return null; }
  };
  A.detectPptx = function (doc, opts) {
    try {
      var root = doc && (doc.documentElement || doc);
      if (!root || !root.getElementsByTagNameNS) { return null; }
      var any = function (ln) { return root.getElementsByTagNameNS("*", ln); };
      if (any("pic").length) { return "g"; }
      var gd = any("graphicData");
      for (var i = 0; i < gd.length; i++) { if (/chart|diagram/i.test(gd[i].getAttribute("uri") || "") && !(opts && opts.skipCharts)) { return "g"; } }
      var bf = any("blipFill");
      for (var j = 0; j < bf.length; j++) { var p = bf[j].parentNode; if (p && p.localName === "spPr") { return "g"; } }
      return "t";
    } catch (e) { return null; }
  };
  A.applyDetected = function (s, det) {
    if (det !== "g" && det !== "t") { return; }
    s.det = det; s.textOnly = det === "t";
  };
})();
