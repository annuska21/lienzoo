(function () {
  "use strict";
  var CS = window.CS;
  var A = CS.A11y = {};

  A.DESC_MAX = 1000;
  A.on = function (p) { return !!p && p.a11yReq !== false; };
  A.isPage = function (s) { return !!s && s.type === "content" && !!(s.bg && s.bg.asset); };
  A.pageMissing = function (s) { return A.isPage(s) && !s.textOnly && !String(s.desc || "").trim(); };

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
        if (!r || !has(r.asset) || sl.req) { return; }
        var ci = s.type === "layout" ? (s.cells || []).findIndex(function (c) { return c && (c.front === sl.owner || c.back === sl.owner); }) : -1;
        out.push({ label: sl.label, obj: r, key: "alt", dk: "decorative", cell: ci, slot: sl });
      });
    }
    out.forEach(function (x) {
      x.get = function () { return String(x.obj[x.key] || ""); };
      x.isDec = function () { return x.obj[x.dk] === true; };
      x.missing = function () { return !x.isDec() && !x.get().trim(); };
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
    (p.slides || []).forEach(function (s, i) {
      var pn = "Página " + (CS.Branches && CS.Branches.num ? CS.Branches.num(p, i) : String(i + 1)), own = typeof s.name === "string" ? s.name.trim() : "";
      var sn = own || A.isPage(s) ? nm(own || String(s.alt || "").split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean)[0], "") : String(CS.slideNameUI ? CS.slideNameUI(s, i) : "").trim().slice(0, 60);
      if (A.pageMissing(s)) { out.push({ slide: i, kind: "page", label: pn + (sn ? " · " + sn : "") }); }
      A.images(s).forEach(function (x) { if (x.missing()) { out.push({ slide: i, kind: "img", label: pn + " · " + x.label, item: x }); } });
      if (A.videos) { A.videos(s).forEach(function (x) { if (x.missing()) { out.push({ slide: i, kind: "video", label: pn + " · " + x.label, item: x }); } }); }
    });
    return out;
  };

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
