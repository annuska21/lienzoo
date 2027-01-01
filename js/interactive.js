(function () {
  "use strict";
  var CS = window.CS, R = CS.Render;

  var PATH_OK = /^[MmLlHhVvCcSsQqTtAaZz0-9 .,\-e]{1,4000}$/;
  var ICONS = Object.create(null), ICON_LIST = [];
  (window.CURIOSEA_ICONS || []).forEach(function (ic) {
    if (!ic || typeof ic.id !== "string" || !Array.isArray(ic.d) || !ic.d.every(function (d) { return typeof d === "string" && PATH_OK.test(d); })) { return; }
    ICONS[ic.id] = ic; if (!ic.legacy) { ICON_LIST.push(ic); }
  });
  CS.ICONS = ICON_LIST;
  CS.icon = function (id) { return typeof id === "string" && Object.prototype.hasOwnProperty.call(ICONS, id) ? ICONS[id] : null; };
  CS.iconId = function (id) { return CS.icon(id) ? id : null; };
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  var LEGACY = Object.keys(ICONS).map(function (k) { return ICONS[k]; }).filter(function (ic) { return ic.legacy; });
  CS.legacyIcons = function () { return LEGACY.slice(); };
  CS.iconsInUse = function (p) {
    var out = {};
    (function walk(o, d) {
      if (!o || typeof o !== "object" || d > 16) { return; }
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) { walk(o[i], d + 1); } return; }
      Object.keys(o).forEach(function (k) { var v = o[k]; if (k === "icon" && typeof v === "string") { out[v] = 1; } else if (v && typeof v === "object") { walk(v, d + 1); } });
    })(p, 0);
    return out;
  };
  CS.searchIcons = function (q, withLegacy) {
    q = fold(q).trim();
    var src = withLegacy ? ICON_LIST.concat(LEGACY) : ICON_LIST;
    if (!q) { return src.slice(); }
    var words = q.split(/\s+/);
    return src.filter(function (ic) { var hay = fold(ic.n + " " + ic.k + " " + ic.id.replace(/-/g, " ")); return words.every(function (w) { return hay.indexOf(w) >= 0; }); });
  };
  var NS = "http://www.w3.org/2000/svg";
  CS.iconSvg = function (id, size) {
    var ic = CS.icon(id), s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", String(size || 24)); s.setAttribute("height", String(size || 24));
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    if (ic) { ic.d.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); }); }
    return s;
  };
  var pathCache = Object.create(null);
  CS.drawIcon = function (ctx, id, cx, cy, size, color) {
    var ic = CS.icon(id);
    if (!ic || typeof Path2D === "undefined") { return; }
    var ps = pathCache[id] || (pathCache[id] = ic.d.map(function (d) { return new Path2D(d); }));
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ps.forEach(function (p) { ctx.stroke(p); });
    ctx.restore();
  };

  CS.MAX_POINTS = 20;
  CS.INFO_MIN = 2; CS.INFO_MAX = 8;
  CS.INFO_TYPES = [["hpanels", "Paneles horizontales"], ["vpanels", "Paneles verticales"], ["pyramid", "Pirámide"], ["sectors", "Sectores"], ["timeline", "Línea de tiempo"], ["puzzle", "Puzle"], ["path", "Camino"]];
  CS.INFO_TYPE_IDS = CS.INFO_TYPES.map(function (t) { return t[0]; });
  CS.newPoint = function (x, y) { return { id: CS.uid("p"), x: x, y: y, title: "", blocks: [], icon: null, color: null }; };
  CS.MAX_BLOCKS = 12;
  CS.BLOCK_TYPES = ["text", "image", "video", "link"];
  CS.BLOCK_NAMES = { text: "Texto", image: "Imagen", video: "Vídeo", link: "Enlace" };
  CS.newBlock = function (t, o) {
    o = o || {};
    if (t === "image") { return { id: CS.uid("b"), t: "image", asset: o.asset || null, alt: "" }; }
    if (t === "link") { return { id: CS.uid("b"), t: "link", text: "", url: "" }; }
    if (t === "video") {
      return { id: CS.uid("b"), t: "video", source: o.source === "embed" ? "embed" : "file", media: o.media || null, captions: o.captions || null, url: o.url || "", page: o.page || "",
        provider: o.provider || "", poster: o.poster || null, title: o.title || "Vídeo" };
    }
    return { id: CS.uid("b"), t: "text", body: "" };
  };
  CS.pointBlocks = function (p) {
    if (!p || typeof p !== "object") { return p; }
    if (!Array.isArray(p.blocks) || (!p.blocks.length && (String(p.body || "").trim() || p.asset))) {
      var b = [];
      if (String(p.body || "").trim()) { var tb = CS.newBlock("text"); tb.body = p.body; if (p.bodyRt) { tb.bodyRt = p.bodyRt; } b.push(tb); }
      if (p.asset) { var ib = CS.newBlock("image", { asset: p.asset }); ib.alt = p.alt || ""; if (p.dec === true) { ib.dec = true; } b.push(ib); }
      p.blocks = b;
    }
    delete p.body; delete p.bodyRt; delete p.asset; delete p.alt; delete p.dec;
    return p;
  };
  CS.projectPointBlocks = function (project) {
    (project && project.slides || []).forEach(function (s) { (s.cells || []).forEach(function (e) { if (e && e.kind === "hotspots" && Array.isArray(e.points)) { e.points.forEach(CS.pointBlocks); } }); });
  };
  CS.blockFilled = function (b) {
    if (!b) { return false; }
    if (b.t === "text") { return !!String(b.body || "").trim(); }
    if (b.t === "image") { return !!(b.asset && CS.assets.has(b.asset)); }
    if (b.t === "video") { return b.source === "embed" ? !!b.url : !!(b.media && CS.media && CS.media.has(b.media)); }
    if (b.t === "link") { return !!CS.safeLink(b.url); }
    return false;
  };
  CS.pointText = function (p) {
    return (p.blocks || []).map(function (b) {
      if (b.t === "text") { return String(b.body || "").trim(); }
      if (b.t === "video") { return CS.ct("Vídeo: ") + (b.title || "") + (b.source === "embed" && b.page ? " (" + b.page + ")" : ""); }
      if (b.t === "link") { return String(b.text || "").trim() ? b.text.trim() + " (" + b.url + ")" : String(b.url || ""); }
      return "";
    }).filter(Boolean).join("\n");
  };
  CS.pointIssues = function (p, n) {
    var out = [];
    (p.blocks || []).forEach(function (b, j) {
      var w = "Punto " + n + ", bloque " + (j + 1) + " (" + CS.BLOCK_NAMES[b.t].toLowerCase() + "): ";
      if (b.t === "image" && !(b.asset && CS.assets.has(b.asset))) { out.push(w + "elige la imagen o quita el bloque."); }
      if (b.t === "link" && !CS.safeLink(b.url)) { out.push(w + (String(b.url || "").trim() ? "la dirección tiene que empezar por https:// o http://." : "escribe la dirección.")); }
      if (b.t === "video" && !CS.blockFilled(b)) { out.push(w + "el vídeo no está; cámbialo o quita el bloque."); }
    });
    return out;
  };
  CS.newInfoItem = function (icon) { return { id: CS.uid("i"), title: "", body: "", showIcon: true, icon: icon || "chevron-next", color: null, more: { title: "", body: "", asset: null, alt: "" } }; };
  CS.newHotspots = function () { return { id: CS.uid("e"), kind: "hotspots", asset: null, alt: "", mustOpen: false, pinColor: null, points: [], bg: null, color: null }; };
  CS.newInfographic = function () {
    return { id: CS.uid("e"), kind: "infographic", type: "hpanels", title: "", mustView: false,
      back: { mode: "none", color: null, color2: null, asset: null, opacity: 100 },
      items: [CS.newInfoItem("chevron-next"), CS.newInfoItem("chevron-next"), CS.newInfoItem("chevron-next"), CS.newInfoItem("flag")], bg: null, color: null };
  };

  CS.legible = function (bg) {
    var fg = CS.onColor(bg), b = bg, guard = 0;
    while (CS.contrast(fg, b) < 4.5 && guard++ < 30) { b = CS.mix(b, fg === "#ffffff" ? "#000000" : "#ffffff", 0.08); }
    return { bg: b, fg: fg };
  };
  CS.autoTones = function (theme, n, type) {
    if (type && !/^(pyramid|sectors|puzzle)$/.test(type)) { var sf = CS.cardSurface(theme), o2 = []; for (var j = 0; j < n; j++) { o2.push(sf); } return o2; }
    var bg = theme.bg || "#ffffff", dark = CS.hsl(bg)[2] < 0.35, ink = dark ? "#ffffff" : CS.mix(theme.text || "#141414", "#7a6f55", 0.25), out = [];
    for (var i = 0; i < n; i++) { var t = n === 1 ? 0.5 : i / (n - 1); out.push(CS.mix(bg, ink, dark ? 0.07 + 0.06 * t : 0.045 + 0.06 * t)); }
    return out;
  };
  CS.alpha = function (hex, a) { return "rgba(" + [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); }).join(",") + "," + a + ")"; };
  CS.lum = function (hex) { return CS.hsl(hex)[2]; };
  CS.hsl = function (hex) {
    var r = parseInt(hex.substr(1, 2), 16) / 255, g = parseInt(hex.substr(3, 2), 16) / 255, b = parseInt(hex.substr(5, 2), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    return [h, s, l];
  };
  CS.fromHsl = function (h, s, l) {
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, i = Math.floor(h / 60) % 6;
    var rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][i];
    return "#" + rgb.map(function (v) { var t = Math.round((v + m) * 255); return (t < 16 ? "0" : "") + t.toString(16); }).join("");
  };
  CS.infoColors = function (el, theme) {
    var auto = CS.autoTones(theme, el.items.length, el.type);
    return el.items.map(function (it, i) {
      var bg = it.color || auto[i], fg = CS.onColor(bg);
      var b1 = CS.mix(bg, "#ffffff", 0.035), b2 = CS.mix(bg, "#000000", 0.035);
      return { bg: bg, bg1: CS.contrast(b1, fg) >= 4.6 ? b1 : bg, bg2: CS.contrast(b2, fg) >= 4.6 ? b2 : bg, fg: fg, auto: !it.color, ac: it.color ? null : theme.primary };
    });
  };
  CS.infoBackDefault = function (th, which) { return which === 2 ? CS.mix(th.secondary, "#ffffff", 0.8) : which === 1 ? CS.mix(th.primary, "#ffffff", 0.9) : CS.mix(th.secondary, "#ffffff", 0.82); };
  CS.pinColor = function (el, p, theme) { var bg = (p && p.color) || el.pinColor || theme.primary; return { bg: bg, fg: CS.onColor(bg) }; };

  CS.hotspotIssues = function (el) {
    var out = [];
    if (!el.asset) { out.push("Elige la imagen."); }
    if (!String(el.alt || "").trim()) { out.push("Escribe el texto alternativo de la imagen (es obligatorio)."); }
    if (!el.points.length) { out.push("Añade al menos un punto (haz clic sobre la imagen)."); }
    el.points.forEach(function (p, i) {
      if (!String(p.title || "").trim() && !(p.blocks || []).some(CS.blockFilled)) { out.push("El punto " + (i + 1) + " no tiene título ni contenido."); }
      out = out.concat(CS.pointIssues(p, i + 1));
    });
    return out;
  };
  CS.infoIssues = function (el) {
    var out = [];
    if (el.items.length < CS.INFO_MIN) { out.push("Una infografía necesita al menos " + CS.INFO_MIN + " elementos."); }
    el.items.forEach(function (it, i) { if (!String(it.title || "").trim()) { out.push("El elemento " + (i + 1) + " no tiene título."); } });
    if (el.back.mode === "image" && !el.back.asset) { out.push("Elige la imagen de fondo o cambia el tipo de fondo."); }
    return out;
  };

  CS.interactiveText = function (e) {
    var parts = [];
    if (e.kind === "hotspots") {
      if (e.alt) { parts.push(e.alt); }
      e.points.forEach(function (p, i) { parts.push((i + 1) + ". " + [p.title, CS.pointText(p)].filter(Boolean).join(": ")); });
    } else if (e.kind === "infographic") {
      if (e.title) { parts.push(e.title); }
      e.items.forEach(function (it, i) {
        parts.push((i + 1) + ". " + [it.title, it.body].filter(Boolean).join(": "));
        if (it.more && (it.more.title || it.more.body)) { parts.push([it.more.title, it.more.body].filter(Boolean).join("\n")); }
      });
    }
    return parts.join("\n");
  };

  CS.hotspotImageRect = function (el, box) {
    var bmp = el.asset ? CS.image(el.asset) : null, r = bmp ? bmp.width / bmp.height : (el.ratio || 16 / 9);
    var w = box.w, hh = box.w / r;
    if (hh > box.h) { hh = box.h; w = hh * r; }
    return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - hh) / 2, w: w, h: hh };
  };
  CS.infoFont = function (n) { return n >= 7 ? { t: 14, b: 12, g: 3 } : n >= 5 ? { t: 16, b: 13, g: 6 } : { t: 22, b: 14, g: 6 }; };
  CS.infoCols = function (t, n) { return t === "puzzle" && n > 3 ? Math.ceil(n / 2) : Math.max(1, n); };
  CS.infoType = function (el, wDesign) {
    if (el.type === "hpanels") { return wDesign / Math.max(1, el.items.length) < 100 ? "vpanels" : "hpanels"; }
    if (/^(timeline|puzzle|path)$/.test(el.type) && (wDesign < 520 || wDesign / CS.infoCols(el.type, el.items.length) < 100)) { return "list"; }
    if (/^(pyramid|sectors)$/.test(el.type) && wDesign < 540) { return "list"; }
    return el.type;
  };
  function f1(v) { return v.toFixed(1); }
  function jigEdge(x0, y0, x1, y1, bx, by, q) {
    var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, c = L / 2;
    function P(a, h) { return f1(x0 + ux * (c + a * q) + bx * h * q) + " " + f1(y0 + uy * (c + a * q) + by * h * q); }
    return "L" + P(-0.15, 0) + "C" + P(-0.1, 0) + " " + P(-0.08, 0.04) + " " + P(-0.1, 0.09) + "C" + P(-0.13, 0.17) + " " + P(-0.08, 0.24) + " " + P(0, 0.24) +
      "C" + P(0.08, 0.24) + " " + P(0.13, 0.17) + " " + P(0.1, 0.09) + "C" + P(0.08, 0.04) + " " + P(0.1, 0) + " " + P(0.15, 0) + "L" + f1(x1) + " " + f1(y1);
  }
  CS.infoPuzzle = function (R, cols, n, rad, qmax) {
    var q = Math.min(R[0].w, R[0].h) * 0.72, J = "";
    if (qmax) { q = Math.min(q, qmax); }
    function right(j) { var r = Math.floor(j / cols), c = j % cols; return (r + c) % 2 ? -1 : 1; }
    function down(j) { return (j % cols) % 2 ? -1 : 1; }
    var out = R.map(function (b, i) {
      var c = i % cols, r = Math.floor(i / cols), hT = r > 0, hB = i + cols < n, hL = c > 0, hR = c < cols - 1 && i + 1 < n;
      var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
      var tl = !hT && !hL ? rad : 0, tr = !hT && !hR ? rad : 0, br = !hB && !hR ? rad : 0, bl = !hB && !hL ? rad : 0;
      var d = "M" + f1(x0) + " " + f1(y0 + tl) + (tl ? "Q" + f1(x0) + " " + f1(y0) + " " + f1(x0 + tl) + " " + f1(y0) : "");
      d += hT ? jigEdge(x0, y0, x1, y0, 0, down(i - cols), q) : "L" + f1(x1 - tr) + " " + f1(y0);
      if (tr) { d += "Q" + f1(x1) + " " + f1(y0) + " " + f1(x1) + " " + f1(y0 + tr); }
      d += hR ? jigEdge(x1, y0, x1, y1, right(i), 0, q) : "L" + f1(x1) + " " + f1(y1 - br);
      if (br) { d += "Q" + f1(x1) + " " + f1(y1) + " " + f1(x1 - br) + " " + f1(y1); }
      d += hB ? jigEdge(x1, y1, x0, y1, 0, down(i), q) : "L" + f1(x0 + bl) + " " + f1(y1);
      if (bl) { d += "Q" + f1(x0) + " " + f1(y1) + " " + f1(x0) + " " + f1(y1 - bl); }
      d += hL ? jigEdge(x0, y1, x0, y0, right(i - 1), 0, q) : "L" + f1(x0) + " " + f1(y0 + tl);
      if (hR) { J += "M" + f1(x1) + " " + f1(y0) + jigEdge(x1, y0, x1, y1, right(i), 0, q); }
      if (hB) { J += "M" + f1(x1) + " " + f1(y1) + jigEdge(x1, y1, x0, y1, 0, down(i), q); }
      return d + "Z";
    });
    out.j = J;
    return out;
  };
  CS.infoRoad = function (P, x0, W, amp) {
    var a = P[0], z = P[P.length - 1], m = P.length;
    var s0 = m > 1 ? (P[1][1] - a[1]) / ((P[1][0] - a[0]) || 1) : 0, s1 = m > 1 ? (z[1] - P[m - 2][1]) / ((z[0] - P[m - 2][0]) || 1) : 0;
    var base = [[x0, a[1] - s0 * (a[0] - x0) * 0.5]].concat(P, [[x0 + W, z[1] + s1 * (x0 + W - z[0]) * 0.5]]), pts = [base[0]];
    for (var j = 1; j < base.length; j++) { var u = base[j - 1], w = base[j], e = j === 1 || j === base.length - 1 ? 0 : 1; pts.push([(u[0] + w[0]) / 2, (u[1] + w[1]) / 2 + e * (j % 2 ? (amp || 0) : -(amp || 0))]); pts.push(w); }
    var d = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += "C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " + f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
    }
    return d;
  };
  CS.minK = function (k) { return Math.min(1, k / 0.5); };
  CS.infoGeometry = function (el, box, k) {
    var type = CS.infoType(el, box.w / k), pad = Math.min(18 * k, box.w * 0.04, box.h * 0.05), n = el.items.length;
    var area = { x: box.x + pad, y: box.y + pad, w: box.w - pad * 2, h: box.h - pad * 2 }, title = null;
    if (el.title) { var th = Math.min(34 * k, area.h * 0.2); title = { x: area.x, y: area.y, w: area.w, h: th }; area = { x: area.x, y: area.y + th + 8 * k, w: area.w, h: area.h - th - 8 * k }; }
    var items = [], shape = null, i;
    if (type === "vpanels") {
      var g = (n >= 7 ? 8 : 10) * k, ih = (area.h - g * (n - 1)) / n;
      for (i = 0; i < n; i++) { items.push({ x: area.x, y: area.y + i * (ih + g), w: area.w, h: ih }); }
    } else if (type === "pyramid" || type === "sectors") {
      var S = Math.min(area.w * 0.42, area.h), ph0 = Math.min(Math.max(40 * CS.minK(k), 47 * k), S / n - 4 * k), lg = (type === "pyramid" ? 28 : 26) * k;
      if (type === "pyramid") {
        var pw0 = Math.min(172 * k, area.w - S - lg - 10 * k), gx0 = area.x + (area.w - (S + lg + 4 * k + pw0)) / 2;
        shape = { x: gx0, y: area.y + (area.h - S) / 2, w: S, h: S };
        for (i = 0; i < n; i++) { var fq = 0.5 - (i + 0.5) / (2 * n); items.push({ x: gx0 + S + lg + 4 * k - 0.6 * fq * S, y: shape.y + (i + 0.5) * S / n - ph0 / 2, w: pw0, h: ph0, side: 1, lx: gx0 + S / 2 + S * ((i + 0.5) / n) / 2 }); }
      } else {
        var pw1 = Math.min(172 * k, (area.w - S) / 2 - lg - 8 * k);
        shape = { x: area.x + (area.w - S) / 2, y: area.y + (area.h - S) / 2, w: S, h: S };
        for (i = 0; i < n; i++) {
          var md = -Math.PI / 2 + (i + 0.5) * Math.PI * 2 / n, cxm = Math.cos(md), right = cxm > 1e-6 || (Math.abs(cxm) <= 1e-6 && Math.sin(md) < 0);
          var py = shape.y + S / 2 + Math.sin(md) * S * 0.4808, lxs = shape.x + S / 2 + cxm * S * 0.4808;
          var yn = Math.max(0, Math.abs(Math.sin(md)) * 0.4808 - 0.065), sh = Math.min(0.068, Math.max(0, 0.5 - Math.sqrt(Math.max(0, 0.25 - yn * yn)) - 0.02)) * S;
          items.push({ x: right ? shape.x + S + lg - sh : shape.x - lg - pw1 + sh, y: py - ph0 / 2, w: pw1, h: ph0, side: right ? 1 : -1, lx: lxs });
        }
      }
    } else if (type === "timeline") {
      var tg = 14 * k, tw = (area.w - tg * (n - 1)) / n, gh = Math.min(area.h, 242 * k), ty0 = area.y + (area.h - gh) / 2, bh = gh - 36 * k;
      for (i = 0; i < n; i++) { items.push({ x: area.x + i * (tw + tg), y: ty0, w: tw, h: bh }); }
      shape = { axisY: ty0 + gh - 10 * k };
    } else if (type === "list") {
      var lg = 11 * k, lh2 = Math.min((area.h - lg * (n - 1)) / n, (el.items.some(function (it) { return it.body; }) ? 84 : 54) * k);
      for (i = 0; i < n; i++) { items.push({ x: area.x, y: area.y + i * (lh2 + lg), w: area.w, h: lh2 }); }
    } else if (type === "puzzle") {
      var cols = CS.infoCols(type, n), rows = Math.ceil(n / cols), pzw = Math.min(area.w, 860 * k), pzt = Math.min(6 * k, area.h * 0.03), pzh = Math.min(area.h - pzt, 420 * k);
      var pzx = area.x + (area.w - pzw) / 2, cw = pzw / cols, rh = pzh / rows;
      for (i = 0; i < n; i++) {
        var pc = i % cols, pr = Math.floor(i / cols);
        items.push({ x: pzx + pc * cw, y: area.y + pzt + pr * rh, w: cw, h: rh, hT: pr > 0, hB: (pr + 1) * cols < n, hL: cols > 1, hR: cols > 1 });
      }
      shape = { cols: cols, rows: rows };
    } else if (type === "path") {
      var pg = 26 * k, px0 = area.x + 20 * k, slot = (area.w - 40 * k - pg * (n - 1)) / n, rise = Math.min(28 * Math.max(1, n - 1), 120) * k, ph = Math.min(area.h - rise - 56.5 * k, 184 * k), pw = Math.min(slot, 200 * k), dots = [];
      var gb = area.y + (area.h + ph + rise + 56.5 * k) / 2;
      for (i = 0; i < n; i++) { var up = n > 1 ? i / (n - 1) : 0, by = gb - up * rise - 56.5 * k, cxp = px0 + i * (slot + pg) + slot / 2; items.push({ x: cxp - pw / 2, y: by - ph, w: pw, h: ph }); dots.push([cxp, by + 30.5 * k]); }
      shape = { dots: dots };
    } else {
      var gap = 14 * k, iw = (area.w - gap * (n - 1)) / n, hh0 = Math.min(area.h, 280 * k);
      for (i = 0; i < n; i++) { items.push({ x: area.x + i * (iw + gap), y: area.y + (area.h - hh0) / 2, w: iw, h: hh0 }); }
    }
    return { type: type, title: title, area: area, items: items, shape: shape };
  };

  var D = CS.LayoutDraw;
  function fit(ctx, text, font, maxW) { ctx.font = font; return D.lines(ctx, text, maxW); }
  function pinShape(ctx, cx, cy, r, bg, k) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 6 * k; ctx.shadowOffsetY = 2 * k;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.5, 2.5 * k); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  function drawHotspots(ctx, el, box, o, u) {
    var k = o.k, th = o.theme, lg = o.lang;
    var bmp = el.asset ? CS.image(el.asset) : null;
    if (!bmp) {
      D.placeholderImage(ctx, box.x, box.y, box.w, box.h, k, el.asset ? "" : (CS.ct("Elige una imagen y haz clic en ella para añadir puntos", lg)));
      return false;
    }
    var ir = CS.hotspotImageRect(el, box);
    if (ir.w < box.w - 1 || ir.h < box.h - 1) { ctx.fillStyle = u.col.bg || "rgba(20,20,20,.05)"; ctx.fillRect(box.x, box.y, box.w, box.h); }
    ctx.drawImage(bmp, ir.x, ir.y, ir.w, ir.h);
    var r = Math.max(9 * k, Math.min(17 * k, ir.w * 0.035));
    el.points.forEach(function (p, i) {
      var cx = ir.x + p.x / 100 * ir.w, cy = ir.y + p.y / 100 * ir.h, c = CS.pinColor(el, p, th);
      pinShape(ctx, cx, cy, r, c.bg, k);
      if (p.icon && !o.pdf) {
        CS.drawIcon(ctx, p.icon, cx, cy, r * 1.1, c.fg);
      }
      else {
        ctx.fillStyle = c.fg; ctx.font = D.fontCss(700, r * 1.05, th.fontBody); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), cx, cy + r * 0.04); ctx.textAlign = "left";
      }
    });
    return false;
  }
  function drawInfo(ctx, el, box, o, u) {
    var k = o.k, th = o.theme, G = CS.infoGeometry(el, box, k), cols = CS.infoColors(el, th), lg = o.lang, over = false;
    var rf = o.radius == null ? 1 : Math.max(0, +o.radius || 0) / 12;
    var PH = o.ph ? (CS.ct("Título del elemento", lg)) : "";
    var b = el.back;
    if (b.mode !== "none") {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, b.opacity / 100));
      if (b.mode === "color") { ctx.fillStyle = b.color || CS.infoBackDefault(th, 0); ctx.fillRect(box.x, box.y, box.w, box.h); }
      else if (b.mode === "gradient") { var gr = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h); gr.addColorStop(0, b.color || CS.infoBackDefault(th, 1)); gr.addColorStop(1, b.color2 || CS.infoBackDefault(th, 2)); ctx.fillStyle = gr; ctx.fillRect(box.x, box.y, box.w, box.h); }
      else if (b.mode === "image") { var bi = b.asset ? CS.image(b.asset) : null; if (bi) { D.drawCover(ctx, bi, box.x, box.y, box.w, box.h, "cover"); } }
      ctx.restore();
    }
    var under = CS.infoBackdrop(el, th, o.slideBg);
    if (G.title) {
      ctx.save(); ctx.fillStyle = CS.readable(th.text, under); ctx.font = D.fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, Math.min(24 * k, G.title.h * 0.8), th.fontHead);
      ctx.textBaseline = "middle"; ctx.textAlign = "center";
      ctx.beginPath(); ctx.rect(G.title.x, G.title.y, G.title.w, G.title.h); ctx.clip();
      var gtr = CS.rtTi(el, "title", 200);
      if (gtr) {
        var gsz = Math.min(24 * k, G.title.h * 0.8), gl = D.richLines(ctx, { rt: gtr, family: th.fontHead, bold: th.fontHead !== "DM Serif Display", size: gsz, lh: 1.2, color: CS.readable(th.text, under), colors: CS.rtColors(th, under, CS.readable(th.text, under)), k: k * gsz / (24 * k) }, G.title.w);
        var gmax = 0, gacc = 0; gl.forEach(function (l) { if (gacc + l.lh <= G.title.h + 0.5) { gacc += l.lh; gmax++; } else { gacc = 1e9; } });
        if (gl.length > Math.max(1, gmax)) {
          gl = gl.slice(0, Math.max(1, gmax)); var gll = gl[gl.length - 1];
          while (gll.segs.length && gll.segs[gll.segs.length - 1].space) { gll.w -= gll.segs.pop().w; }
          var gsg = gll.segs[gll.segs.length - 1];
          if (gsg) {
            ctx.font = gsg.font; var gew = ctx.measureText("…").width;
            while (gll.segs.length && gll.w + gew > G.title.w) { var gs1 = gll.segs[gll.segs.length - 1]; ctx.font = gs1.font; if (gs1.space || gs1.t.length <= 1) { gll.w -= gll.segs.pop().w; } else { gs1.t = gs1.t.slice(0, -1); var gw1 = ctx.measureText(gs1.t).width; gll.w -= gs1.w - gw1; gs1.w = gw1; } }
            gll.segs.push({ t: "…", font: gsg.font, size: gsg.size, color: gsg.color, w: gew }); gll.w += gew;
          }
        }
        var gh = gl.reduce(function (t, l) { return t + l.lh; }, 0); D.drawRichLines(ctx, gl, G.title.x, G.title.y + Math.max(0, (G.title.h - gh) / 2), G.title.w, "center", null);
      } else {
        var gtt = el.title;
        if (ctx.measureText(gtt).width > G.title.w) { while (gtt.length > 1 && ctx.measureText(gtt + "…").width > G.title.w) { gtt = gtt.slice(0, -1); } gtt = gtt.replace(/\s+$/, "") + "…"; }
        ctx.fillText(gtt, G.title.x + G.title.w / 2, G.title.y + G.title.h / 2);
      }
      ctx.restore();
    }
    var n = el.items.length, F = CS.infoFont(n), bodyFont = D.fontCss(400, F.b * k, th.fontBody), darkBg = CS.contrast(under, "#000000") < 5.5;
    function itemText(it, c, rect, align) {
      var t = it.title || PH, tb = { text: t, font: D.fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, F.t * k, th.fontHead), size: F.t * k, lh: 1.25, color: it.title ? c.fg : CS.mix(c.fg, c.bg, 0.4), gapAfter: F.g * k };
      var trt = it.title ? CS.rtTi(it, "title", 200) : null;
      if (trt) { tb.rt = trt; tb.family = th.fontHead; tb.bold = th.fontHead !== "DM Serif Display"; tb.k = k; tb.colors = CS.rtColors(th, c.bg, c.fg); }
      var bb = { text: it.body, font: bodyFont, size: F.b * k, lh: 1.35, color: c.fg, gapAfter: 0 }, brt = CS.rtOf(it, "body", 600);
      if (brt) { bb.rt = brt; bb.family = th.fontBody; bb.k = k; bb.colors = CS.rtColors(th, c.bg, c.fg); }
      return D.textBlocks(ctx, [tb, bb], rect, k, align, "top", null);
    }
    function hasIc(it) { return it.showIcon && CS.icon(it.icon); }
    function badge(it, i, x, y, r, c) {
      var dd = CS.darkDetail(th);
      disc(ctx, x, y, r, k, dd ? dd.disc : "#fbf9f2");
      var icc = dd ? dd.fg : onWhite(c.ac || c.bg);
      if (hasIc(it)) { CS.drawIcon(ctx, it.icon, x, y, r * 0.93, icc); } else { numLabel(ctx, i + 1, x, y, r * 0.85, icc, th); }
    }
    function softShadow(draw) {
      ctx.save(); if (!darkBg) { ctx.shadowColor = "rgba(0,0,0,.05)"; ctx.shadowBlur = 16 * k; ctx.shadowOffsetY = 3 * k; } draw(); ctx.restore();
    }
    function sheen(clipFn, x, y, w, h) {
      ctx.save(); clipFn(); var gs0 = ctx.createRadialGradient(x + w * 0.22, y, 0, x + w * 0.22, y, Math.max(w, h) * 0.65); gs0.addColorStop(0, "rgba(255,255,255,.06)"); gs0.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gs0; ctx.fillRect(x, y, w, h); ctx.restore();
    }
    function tileBg(r, c, rad) {
      var rr0 = Math.min(rad, r.w / 2, r.h / 2), pth = function () { D.rr(ctx, r.x, r.y, r.w, r.h, rr0); };
      var gr = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h); gr.addColorStop(0, c.bg1 || c.bg); gr.addColorStop(1, c.bg2);
      if (c.auto) { ctx.save(); if (!darkBg) { ctx.shadowColor = "rgba(0,0,0,.04)"; ctx.shadowBlur = 2 * k; ctx.shadowOffsetY = 1 * k; } ctx.fillStyle = c.bg; pth(); ctx.fill(); ctx.restore(); }
      else { softShadow(function () { ctx.fillStyle = gr; pth(); ctx.fill(); }); sheen(function () { pth(); ctx.clip(); }, r.x, r.y, r.w, r.h); }
      if (c.auto) { ctx.save(); ctx.strokeStyle = CS.cardLine(th); ctx.lineWidth = 1; D.rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, Math.max(0, rr0 - 0.5)); ctx.stroke(); ctx.restore(); }
    }
    function tileCol(r, i, padX, padY, g1, g2, dmax) {
      var it = el.items[i], c = cols[i], dr = Math.max(9 * k, Math.min((n >= 7 ? 19 : n >= 5 ? 24 : (dmax || 29)) * k, r.w * 0.2)), iw = r.w - padX * 2, th3 = textHeight(ctx, it, iw, k, th, n);
      var R0 = null, r0 = r;
      if (r.hT != null) { var rT = r.hT ? 46 : 22, rB = r.hB ? 58 : (r.hT ? 14 : 22), rL = r.hL ? 58 : 24, rR = r.hR ? 58 : 24;
        R0 = r; r = { x: r.x + rL * k, y: r.y + rT * k, w: r.w - (rL + rR) * k, h: r.h - (rT + rB) * k }; padX = 0; padY = 0; iw = r.w; th3 = textHeight(ctx, it, iw, k, th, n); }
      g1 = (g1 || 15) * k; g2 = (g2 || 18) * k;
      var gapC = g1, blockH = dr * 2 + gapC + th3 + (o.pdf ? 0 : g2 + 34 * k), top = r.y + Math.max(padY, (r.h - blockH) / 2);
      if (hasIc(it)) { var nb = R0 || r0; ctx.save(); ctx.fillStyle = c.ac ? numOn(onWhite(c.ac), c.bg, c.fg) : c.fg; ctx.globalAlpha = c.ac ? 1 : 0.85; ctx.font = D.fontCss(600, Math.max(9 * CS.minK(k), 12 * k), th.fontBody); ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.fillText((i < 9 ? "0" : "") + (i + 1), nb.x + 16 * k, nb.y + 14 * k); ctx.restore(); }
      if (R0) { top = r.y + (r.h - blockH) / 2; }
      badge(it, i, r.x + r.w / 2, top + dr, dr, c); top += dr * 2 + gapC;
      if (R0) {
        itemText(it, c, { x: r.x, y: top, w: iw, h: R0.y + R0.h - top }, "center");
        if (top - dr * 2 - gapC < R0.y - 0.5 || top - dr * 2 - gapC + blockH > R0.y + R0.h + 0.5) { over = true; }
        if (!o.pdf) { plusMark(ctx, r.x + r.w / 2, top + th3 + g2 + 17 * k, k, false, c); }
        return;
      }
      if (itemText(it, c, { x: r.x + padX, y: top, w: iw, h: r.y + r.h - padY - top }, "center") || blockH > r.h - padY * 2 + 1) { over = true; }
      if (!o.pdf) { plusMark(ctx, r.x + r.w / 2, Math.min(top + th3 + g2 + 17 * k, r.y + r.h - padY - 17 * k), k, false, c); }
    }
    var shc = CS.lum(th.bg) < 0.2 ? "#000000" : CS.mix(th.primary, "#000000", 0.55), axc2 = CS.mix(CS.readable(th.primary, under), under, 0.58);
    if (darkBg) { axc2 = CS.mix(CS.mix(th.primary, "#ffffff", 0.55), "#9b98aa", 0.5); }
    var join = darkBg ? under : "#fbf9f2";
    if (G.type === "hpanels" || G.type === "vpanels") {
      var vert = G.type === "vpanels";
      G.items.forEach(function (r, i) {
        var it = el.items[i], c = cols[i];
        tileBg(r, c, 16 * k * rf);
        if (vert) {
          var ir2 = Math.min(18 * k, r.h * 0.32), icx = r.x + 14 * k + ir2, showB = r.w / k >= 300;
          if (showB) { badge(it, i, icx, r.y + r.h / 2, ir2, c); }
          var tx = showB ? icx + ir2 + 12 * k : r.x + 14 * k, tw = r.x + r.w - (o.pdf ? 14 : 52) * k - tx;
          var th2 = textHeight(ctx, it, tw, k, th, n);
          if (itemText(it, c, { x: tx, y: r.y + Math.max(3 * k, (r.h - th2) / 2), w: tw, h: r.h - 6 * k }, "left") || th2 > r.h - 4 * k) { over = true; }
          if (!o.pdf) { plusMark(ctx, r.x + r.w - 26 * k, r.y + r.h / 2, k, false, c); }
        } else {
          tileCol(r, i, 12 * k, 16 * k);
        }
      });
    } else if (G.type === "list") {
      drawCards();
    } else if (G.type === "timeline" || G.type === "puzzle" || G.type === "path") {
      var S = G.shape, axc = darkBg ? axc2 : CS.mix(CS.readable(th.text, under), under, 0.62);
      var icOf = function (i) { var c = cols[i]; return c.auto ? (darkBg && CS.darkDetail(th) ? CS.darkDetail(th).fg : onWhite(c.ac || th.primary)) : c.bg; };
      if (G.type === "timeline") {
        var needT = 0;
        G.items.forEach(function (r, i) {
          var dr1 = Math.max(9 * k, Math.min((n >= 7 ? 19 : n >= 5 ? 24 : 29) * k, r.w * 0.2));
          needT = Math.max(needT, dr1 * 2 + 15 * k + textHeight(ctx, el.items[i], r.w - 24 * k, k, th, n) + (o.pdf ? 0 : 18 * k + 34 * k) + 32 * k + 2);
        });
        if (needT > G.items[0].h) {
          var upT = Math.max(0, Math.min(G.items[0].y - G.area.y, needT - G.items[0].h)), dnT = Math.max(0, Math.min(G.area.y + G.area.h - (S.axisY + 8 * k), needT - G.items[0].h - upT));
          G.items.forEach(function (r) { r.y -= upT; r.h += upT + dnT; });
          S.axisY += dnT;
        }
        ctx.save(); ctx.fillStyle = axc; ctx.fillRect(G.area.x, S.axisY - (darkBg ? 0.5 : 0.75), G.area.w, darkBg ? 1 : 1.5);
        G.items.forEach(function (r, i) {
          var cx = r.x + r.w / 2; ctx.fillRect(cx - 0.5, r.y + r.h, 1, S.axisY - r.y - r.h);
          ctx.fillStyle = icOf(i); ctx.strokeStyle = under; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, S.axisY, 6.5 * k, 0, Math.PI * 2); ctx.stroke(); ctx.fill(); ctx.fillStyle = axc;
        });
        ctx.restore();
        G.items.forEach(function (r, i) { tileBg(r, cols[i], 16 * k * rf); tileCol(r, i, 12 * k, 16 * k); });
      } else if (G.type === "path") {
        var need = 0;
        G.items.forEach(function (r, i) {
          var it0 = el.items[i], dr0 = Math.max(9 * k, Math.min((n >= 7 ? 19 : n >= 5 ? 24 : 29) * k, r.w * 0.2));
          need = Math.max(need, dr0 * 2 + 15 * k + textHeight(ctx, it0, r.w - 24 * k, k, th, n) + (o.pdf ? 0 : 18 * k + 34 * k) + 32 * k);
        });
        if (need > G.items[0].h) {
          var below = G.area.y + G.area.h - (Math.max.apply(null, S.dots.map(function (d) { return d[1]; })) + 14 * k), dn = Math.max(0, Math.min(below, need - G.items[0].h));
          if (dn > 0) { S.dots.forEach(function (d) { d[1] += dn; }); }
          G.items.forEach(function (r) { var bot = r.y + r.h + dn; r.y = Math.max(G.area.y, bot - need); r.h = bot - r.y; });
        }
        var road = new Path2D(CS.infoRoad(S.dots, G.area.x - (G.area.x - box.x), box.w, 12 * k));
        ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.strokeStyle = CS.mix(icOf(0), under, 0.66); ctx.lineWidth = Math.max(8 * CS.minK(k), 17 * k); ctx.stroke(road);
        G.items.forEach(function (r, i) {
          var cx = r.x + r.w / 2, dy = S.dots[i][1]; ctx.fillStyle = axc; ctx.fillRect(cx - 0.5, r.y + r.h, 1, dy - r.y - r.h);
          ctx.fillStyle = icOf(i); ctx.strokeStyle = under; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, dy, 6.5 * k, 0, Math.PI * 2); ctx.stroke(); ctx.fill();
        });
        ctx.restore();
        G.items.forEach(function (r, i) { tileBg(r, cols[i], 16 * k * rf); tileCol(r, i, 12 * k, 16 * k); });
      } else {
        var PZ = CS.infoPuzzle(G.items, S.cols, n, 16 * k * rf, 140 * k);
        softShadow(function () { PZ.forEach(function (d, i) { ctx.fillStyle = cols[i].bg; ctx.fill(new Path2D(d)); }); });
        ctx.save();
        PZ.forEach(function (d, i) { var r = G.items[i], pp = new Path2D(d), gr = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h); gr.addColorStop(0, cols[i].bg1 || cols[i].bg); gr.addColorStop(1, cols[i].bg2); ctx.fillStyle = gr; ctx.fill(pp);
          sheen(function () { ctx.clip(pp); }, r.x - r.w * 0.2, r.y - r.h * 0.2, r.w * 1.4, r.h * 1.4); });
        if (PZ.j) { ctx.strokeStyle = join; ctx.lineWidth = 1.75; ctx.stroke(new Path2D(PZ.j)); }
        ctx.restore();
        G.items.forEach(function (r, i) { tileCol(r, i, 24 * k, 22 * k, 6, 6, 26); });
      }
    } else {
      var s = G.shape;
      if (G.type === "pyramid") {
        var lh = s.h / n, gp = 0;
        softShadow(function () { ctx.fillStyle = cols[n - 1].bg; ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y); ctx.lineTo(s.x + s.w, s.y + s.h); ctx.lineTo(s.x, s.y + s.h); ctx.closePath(); ctx.fill(); });
        for (var i = 0; i < n; i++) {
          var y0 = s.y + i * lh + (i ? gp / 2 : 0), y1 = s.y + (i + 1) * lh - (i < n - 1 ? gp / 2 : 0), cx = s.x + s.w / 2;
          var w0 = s.w * ((y0 - s.y) / s.h), w1 = s.w * ((y1 - s.y) / s.h);
          var gpy = ctx.createLinearGradient(cx - w1 / 2, y0, cx + w1 / 2, y1); gpy.addColorStop(0, cols[i].bg1 || cols[i].bg); gpy.addColorStop(1, cols[i].bg2);
          ctx.fillStyle = gpy; ctx.beginPath();
          ctx.moveTo(cx - w0 / 2, y0); ctx.lineTo(cx + w0 / 2, y0); ctx.lineTo(cx + w1 / 2, y1); ctx.lineTo(cx - w1 / 2, y1); ctx.closePath(); ctx.fill();
          var hh = y1 - y0, cy2 = i === 0 ? y0 + hh * 0.64 : (y0 + y1) / 2, rr = Math.min(hh * (i === 0 ? 0.21 : 0.25), s.h * 0.075);
          badge(el.items[i], i, cx, cy2, rr, cols[i]);
        }
        sheen(function () { ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y); ctx.lineTo(s.x + s.w, s.y + s.h); ctx.lineTo(s.x, s.y + s.h); ctx.closePath(); ctx.clip(); }, s.x, s.y, s.w, s.h);
        ctx.save(); ctx.strokeStyle = join; ctx.lineWidth = 1.75; for (var q2 = 1; q2 < n; q2++) { var yb = s.y + q2 * lh, hw = s.w * (q2 / n) / 2; ctx.beginPath(); ctx.moveTo(s.x + s.w / 2 - hw, yb); ctx.lineTo(s.x + s.w / 2 + hw, yb); ctx.stroke(); } ctx.restore();
      } else {
        var R0 = s.w / 2 * 0.9615, cxs = s.x + s.w / 2, cys = s.y + s.w / 2, a0 = -Math.PI / 2, step = Math.PI * 2 / n, ri = R0 * 0.48;
        softShadow(function () { ctx.fillStyle = cols[0].bg; ctx.beginPath(); ctx.arc(cxs, cys, R0, 0, Math.PI * 2); ctx.arc(cxs, cys, ri, Math.PI * 2, 0, true); ctx.fill(); });
        for (var j = 0; j < n; j++) {
          var a1 = a0 + j * step, a2 = a0 + (j + 1) * step;
          var gs = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.w); gs.addColorStop(0, cols[j].bg1 || cols[j].bg); gs.addColorStop(1, cols[j].bg2);
          ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(cxs, cys, R0, a1, a2); ctx.arc(cxs, cys, ri, a2, a1, true); ctx.closePath(); ctx.fill();
          var mid = a0 + (j + 0.5) * step;
          badge(el.items[j], j, cxs + Math.cos(mid) * R0 * 0.74, cys + Math.sin(mid) * R0 * 0.74, Math.min(R0 * 0.62 * Math.min(13, 52 / Math.max(3, n)) / 50, 24 * k), cols[j]);
        }
        sheen(function () { ctx.beginPath(); ctx.arc(cxs, cys, R0, 0, Math.PI * 2); ctx.arc(cxs, cys, ri, Math.PI * 2, 0, true); ctx.clip(); }, s.x, s.y, s.w, s.w);
        if (n > 1) { ctx.save(); ctx.strokeStyle = join; ctx.lineWidth = 1.75; for (var q3 = 0; q3 < n; q3++) { var as = a0 + q3 * step; ctx.beginPath(); ctx.moveTo(cxs + Math.cos(as) * ri, cys + Math.sin(as) * ri); ctx.lineTo(cxs + Math.cos(as) * R0, cys + Math.sin(as) * R0); ctx.stroke(); } ctx.restore(); }
        var tcol = CS.readable(th.text, under);
        ctx.save(); ctx.fillStyle = tcol; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
        ctx.font = D.fontCss(700, R0 * 0.172, th.fontBody);
        ctx.fillText(o.pdf ? String(n) : "0 " + (CS.ct("de", lg)) + " " + n, cxs, cys + R0 * 0.05);
        ctx.font = D.fontCss(700, R0 * 0.07, th.fontBody);
        ctx.fillText(o.pdf ? (CS.ct("PARTES", lg)) : (CS.ct("VISTOS", lg)), cxs, cys + R0 * 0.18);
        ctx.restore();
      }
      drawPills();
    }
    CS.pillRects = CS.pillRects || {};
    function drawPills() {
      var tc0 = CS.readable(th.text, under), fs0 = Math.max(15 * CS.minK(k), 20 * k), hw = th.fontHead === "DM Serif Display" ? 400 : 700;
      G.items.forEach(function (r, i) {
        var it = el.items[i], c = cols[i], num = !hasIc(it), h = Math.min(r.h, Math.max(40 * CS.minK(k), 47 * k)), cy = r.y + r.h / 2;
        var soft = darkBg ? CS.mix(under, "#ffffff", 0.07) : CS.mix(under, "#ffffff", 0.5), tc = CS.readable(tc0, soft);
        var lead = num ? 6 * k + 26 * k + 10 * k : 16 * k, tail = (o.pdf ? 8 : 50) * k;
        var maxW = Math.max(r.w, r.side > 0 ? G.area.x + G.area.w - r.x : r.x + r.w - G.area.x);
        var label = it.title || PH, trt = it.title ? CS.rtTi(it, "title", 200) : null, rcols = CS.rtColors(th, soft, tc);
        function lay(fs, tw) {
          if (trt) { return { rich: true, ls: D.richLines(ctx, { rt: trt, family: th.fontHead, bold: hw === 700, size: fs, lh: 1.15, color: tc, colors: rcols, k: k * fs / fs0 }, Math.max(4, tw)) }; }
          ctx.font = D.fontCss(hw, fs, th.fontHead); return { rich: false, ls: D.lines(ctx, label, Math.max(4, tw)), fs: fs };
        }
        function oneW(fs) { if (trt) { return D.richLines(ctx, { rt: trt, family: th.fontHead, bold: hw === 700, size: fs, lh: 1.15, color: tc, colors: rcols, k: k * fs / fs0 }, 1e6).reduce(function (t, l) { return Math.max(t, l.w); }, 0); } ctx.font = D.fontCss(hw, fs, th.fontHead); return ctx.measureText(label).width; }
        var fs = fs0, w = r.w, L = lay(fs, w - lead - tail);
        var maxW2 = L.rich && G.type === "pyramid" ? Math.max(w, Math.min(maxW, 330 * k)) : maxW;
        if (L.ls.length > 1 && maxW2 > w + 1) { w = Math.min(maxW2, Math.max(w, lead + tail + oneW(fs) + 2)); L = lay(fs, w - lead - tail); }
        if (L.ls.length > 1 && !L.rich) { fs = fs0 * 0.85; L = lay(fs, w - lead - tail); }
        var lhOf = function (l) { return L.rich ? l.lh : fs * 1.15; }, maxL = Math.max(1, Math.floor((h - 4 * k) / (fs * 1.15)));
        if (L.rich) {
          var avail = w - lead - tail, wide0 = D.richLines(ctx, { rt: trt, family: th.fontHead, bold: hw === 700, size: fs, lh: 1.15, color: tc, colors: rcols, k: k * fs / fs0 }, 1e6).reduce(function (t, l) { return Math.max(t, l.segs.reduce(function (m, sg) { return sg.space ? m : Math.max(m, sg.w); }, 0)); }, 0);
          var tot0 = L.ls.reduce(function (t, l) { return t + l.lh; }, 0) + (it.body ? Math.max(12 * CS.minK(k), 13 * k) * 1.4 + k : 0);
          var cap = G.type === "pyramid" ? Math.max(h, Math.min(h * 2.4, G.shape.h / n - 2 * k)) : h * 2.4;
          if (wide0 > avail + 0.5 || tot0 > cap - 6 * k) { over = true; L.cut = tot0 > cap - 6 * k; }
          h = Math.min(cap, Math.max(h, tot0 + 6 * k)); maxL = 99;
        }
        if (L.ls.length > maxL) {
          L.ls = L.ls.slice(0, maxL); L.cut = true;
          if (L.rich) { var lastR = L.ls[maxL - 1], sg0 = lastR.segs[lastR.segs.length - 1]; if (sg0) { lastR.segs.push({ t: "…", font: sg0.font, size: sg0.size, color: sg0.color, w: 0 }); } }
          else { ctx.font = D.fontCss(hw, fs, th.fontHead); var lt = L.ls[maxL - 1], tw1 = w - lead - tail; while (lt.length > 1 && ctx.measureText(lt + "…").width > tw1) { lt = lt.slice(0, -1); } L.ls[maxL - 1] = lt.replace(/\s+$/, "") + "…"; }
        }
        var x = r.side > 0 ? r.x : r.x + r.w - w, edge = r.side > 0 ? x : x + w;
        if (o.ph && !o.pdf) { CS.pillRects = CS.pillRects || {}; var pr0 = CS.pillRects[el.id] = i === 0 ? [] : (CS.pillRects[el.id] || []); pr0.push({ x: x, y: cy - h / 2, w: w, h: h, lines: L.ls.length, cut: L.cut || false, box: { x: box.x, y: box.y, w: box.w, h: box.h } }); }
        ctx.save(); ctx.strokeStyle = axc2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r.lx, cy); ctx.lineTo(edge, cy); ctx.stroke();
        ctx.fillStyle = CS.mix(axc2, tc0, 0.4); ctx.beginPath(); ctx.arc(edge - r.side * 4 * k, cy, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        var h00 = Math.min(r.h, Math.max(40 * CS.minK(k), 47 * k));
        var pth = function () { D.rr(ctx, x, cy - h / 2, w, h, rf > 0 ? (L.rich && h > h00 * 1.5 ? Math.min(h / 2, 22 * k * rf) : h / 2) : 0); };
        ctx.fillStyle = soft; pth(); ctx.fill();
        ctx.strokeStyle = CS.mix(under, th.text, 0.13); ctx.lineWidth = 1; pth(); ctx.stroke();
        var tx = x + 16 * k;
        if (num) { var nr = 13 * k; ctx.fillStyle = c.bg; ctx.beginPath(); ctx.arc(x + 6 * k + nr, cy, nr, 0, Math.PI * 2); ctx.fill(); numLabel(ctx, i + 1, x + 6 * k + nr, cy, nr, c.fg, th); tx = x + 6 * k + nr * 2 + 10 * k; }
        ctx.save(); ctx.beginPath(); ctx.rect(tx, cy - h / 2, Math.max(0, x + w - tx - tail), h); ctx.clip();
        var tot = L.ls.reduce(function (t, l) { return t + lhOf(l); }, 0), ty = cy - tot / 2;
        if (L.rich) { D.drawRichLines(ctx, L.ls, tx, ty, Math.max(4, x + w - tx - tail), "left", null); }
        else { ctx.fillStyle = it.title ? tc : CS.mix(tc, soft, 0.4); ctx.font = D.fontCss(hw, fs, th.fontHead); ctx.textBaseline = "middle"; ctx.textAlign = "left"; L.ls.forEach(function (l) { ctx.fillText(l, tx, ty + fs * 1.15 / 2); ty += fs * 1.15; }); }
        ctx.restore();
        if (!o.pdf) { plusMark(ctx, x + w - 6.5 * k - 17 * k, cy, k, false, c); }
      });
    }
    function drawCards() {
      var tc0 = CS.readable(th.text, under), F1 = F;
      F = { t: 16, b: 13, g: 4 };
      G.items.forEach(function (r, i) {
        var it = el.items[i], c = cols[i], d = Math.min(29 * k, r.h - 8 * k), num = true;
        var soft = CS.mix(under, c.bg, 0.12), tc = CS.readable(tc0, soft);
        ctx.fillStyle = soft; D.rr(ctx, r.x, r.y, r.w, r.h, Math.max(12 * CS.minK(k), 12 * k) * rf); ctx.fill();
        ctx.strokeStyle = CS.mix(under, th.text, 0.17); ctx.lineWidth = 1; D.rr(ctx, r.x, r.y, r.w, r.h, Math.max(12 * CS.minK(k), 12 * k) * rf); ctx.stroke();
        var cy3 = r.y + r.h / 2;
        if (num) { ctx.fillStyle = c.bg; ctx.beginPath(); ctx.arc(r.x + 10 * k + d / 2, cy3, d / 2, 0, Math.PI * 2); ctx.fill(); numLabel(ctx, i + 1, r.x + 10 * k + d / 2, cy3, d * 0.5, c.fg, th); }
        var tx3 = r.x + (num ? d + 22 * k : 12 * k), tw3 = r.x + r.w - (o.pdf ? 12 : 52) * k - tx3, th3 = textHeight(ctx, it, tw3, k, th, n, F);
        if (itemText(it, { bg: soft, fg: tc }, { x: tx3, y: r.y + Math.max(3 * k, (r.h - th3) / 2), w: tw3, h: r.h - 6 * k }, "left") || th3 > r.h - 4 * k) { over = true; }
        if (!o.pdf) { plusMark(ctx, r.x + r.w - 26 * k, cy3, k, false, c); }
      });
      F = F1;
    }
    return over;
  }
  function disc(ctx, x, y, r, k, fill) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.08)"; ctx.shadowBlur = 3 * k; ctx.shadowOffsetY = 1 * k;
    ctx.fillStyle = fill || "#ffffff"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function numOn(c, bg, fg) { if (!bg || !fg) { return c; } var g = 0; while (CS.contrast(c, bg) < 4.5 && g++ < 30) { c = CS.mix(c, fg, 0.12); } return CS.contrast(c, bg) < 4.5 ? fg : c; }
  function onWhite(c) { var x = c, g = 0; while (CS.contrast(x, "#fbf9f2") < 4.6 && g++ < 30) { x = CS.mix(x, "#000000", 0.08); } return x; }
  function textHeight(ctx, it, w, k, th, n, F0) {
    var F = F0 || CS.infoFont(n);
    ctx.font = D.fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, F.t * k, th.fontHead); var a = D.lines(ctx, it.title || " ", w).length * F.t * k * 1.25;
    var trt = it.title ? CS.rtTi(it, "title", 200) : null;
    if (trt) { a = D.richLines(ctx, { rt: trt, family: th.fontHead, bold: th.fontHead !== "DM Serif Display", size: F.t * k, lh: 1.25, color: "#000000", k: k }, w).reduce(function (t, l) { return t + l.lh + (l.gap || 0); }, 0); }
    ctx.font = D.fontCss(400, F.b * k, th.fontBody); var b = it.body ? D.lines(ctx, it.body, w).length * F.b * k * 1.35 + F.g * k : 0;
    var brt = it.body ? CS.rtOf(it, "body", 600) : null;
    if (brt) { b = D.richLines(ctx, { rt: brt, family: th.fontBody, size: F.b * k, lh: 1.35, color: "#000000", k: k }, w).reduce(function (t, l) { return t + l.lh + (l.gap || 0); }, 0) + F.g * k; }
    return a + b;
  }
  function numLabel(ctx, n, cx, cy, size, color, th) {
    ctx.fillStyle = color; ctx.font = D.fontCss(700, size, th.fontBody); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n), cx, cy); ctx.textAlign = "left";
  }
  function plusMark(ctx, cx, cy, k, x0, c) {
    var r = 17 * k;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.05)"; ctx.shadowBlur = 2 * k; ctx.shadowOffsetY = 1 * k;
    ctx.fillStyle = "#fbfaf7"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(20,20,20,.12)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = c && c.ac ? onWhite(c.ac) : "#141414";
    ctx.lineWidth = 1.3 * k; ctx.beginPath(); ctx.moveTo(cx - 5.5 * k, cy); ctx.lineTo(cx + 5.5 * k, cy); ctx.moveTo(cx, cy - 5.5 * k); ctx.lineTo(cx, cy + 5.5 * k); ctx.stroke();
  }
  CS.infoBackdrop = function (el, th, slideBg) {
    var base = slideBg || th.bg, b = el.back, a = Math.max(0, Math.min(1, b.opacity / 100));
    if (b.mode === "color") { return CS.mix(base, b.color || CS.infoBackDefault(th, 0), a); }
    if (b.mode === "gradient") { return CS.mix(base, CS.mix(b.color || CS.infoBackDefault(th, 1), b.color2 || CS.infoBackDefault(th, 2), 0.5), a); }
    return base;
  };
  R.drawInteractive = function (ctx, el, box, o, u) {
    return el.kind === "hotspots" ? drawHotspots(ctx, el, box, o, u) : drawInfo(ctx, el, box, o, u);
  };

  R.detailText = function (slide) {
    if (slide.type === "story" && CS.Historia) { return CS.Historia.text(slide); }
    var out = (slide.cells || []).filter(function (e) { return e && (e.kind === "hotspots" || e.kind === "infographic"); }).map(CS.interactiveText);
    (slide.cells || []).forEach(function (e) { if (cardWithImg(e)) { out.push([e.front.title, e.front.body, e.back.title, e.back.body].filter(Boolean).join("\n")); } });
    (slide.cells || []).forEach(function (e) { if (e && e.kind === "audio" && String(e.transcript || "").trim()) { out.push(e.title || "", e.transcript); } });
    (slide.cells || []).forEach(function (e) { if (e && e.kind === "video") { if (String(e.transcript || "").trim()) { out.push(e.title || "", e.transcript); } if (e.source === "file" && e.vx && e.vx.length && CS.VideoIx) { out.push(CS.VideoIx.lines(e, CS.Editor && CS.Editor.project ? CS.Editor.project.lang : "es").join("\n")); } } });
    return out.join("\n");
  };

  var MAX_DETAIL_PAGES = 20, MAX_BLOCK_LINES = 40;
  function cardWithImg(e) { return !!(e && e.kind === "card" && ((e.front && e.front.img) || (e.back && e.back.img))); }
  function tidy(t) { return String(t || "").replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim(); }
  R.detailPages = function (slide, project, width) {
    var hist = slide.type === "story" && CS.Historia;
    if (slide.type !== "layout" && !hist) { return []; }
    var blocks = [], cut = false;
    if (hist) {
      var pc9 = project.theme.primary; CS.Historia.partes(slide).forEach(function (x, i) { if (!i) { blocks.push({ head: true, text: CS.ct("Texto de la historia", project.lang) + (project.lang === "fr" ? "\u00a0" : "") + ": " + slide.fi.n }); } blocks.push({ n: i + 1, color: { bg: pc9, fg: CS.onColor(pc9) }, title: x.t, body: tidy(x.b), max: 600 }); });
    }
    (slide.cells || []).forEach(function (e, ci) {
      if (!e) { return; }
      if (e.kind === "hotspots" && e.points.length) {
        blocks.push({ head: true, text: "Celda " + (ci + 1) + " · Zonas sensibles" + (e.alt ? ": " + e.alt : "") });
        e.points.forEach(function (p, i) {
          var bl = (p.blocks || []).filter(CS.blockFilled), tx = bl.filter(function (b) { return b.t === "text"; }), im = bl.filter(function (b) { return b.t === "image"; })[0];
          var one = tx.length === 1 && bl.every(function (b) { return b.t === "text" || b.t === "image"; }) ? tx[0] : null;
          blocks.push({ n: i + 1, color: CS.pinColor(e, p, project.theme), title: tidy(p.title), body: tidy(one ? one.body : CS.pointText({ blocks: bl })), bodyRt: one ? CS.rtOf(one, "body", 3000) : null, asset: im ? im.asset : null });
        });
      } else if (cardWithImg(e)) {
        var lg0 = project.lang, cc = CS.cellColors(e, project.theme, project.theme.bg), fbg = e.bg || project.theme.primary;
        blocks.push({ head: true, text: "Celda " + (ci + 1) + " · " + (CS.ct("Tarjeta que gira", lg0)) });
        blocks.push({ n: 1, color: { bg: fbg, fg: e.color || CS.onColor(fbg) }, title: tidy((CS.ct("Anverso: ", lg0)) + (e.front.title || "")), body: tidy(e.front.body), bodyRt: CS.rtOf(e.front, "body", 2000), asset: e.front.img && e.front.img.asset });
        blocks.push({ n: 2, color: { bg: cc.back, fg: cc.onBack }, title: tidy((CS.ct("Reverso: ", lg0)) + (e.back.title || "")), body: tidy(e.back.body), bodyRt: CS.rtOf(e.back, "body", 2000), asset: e.back.img && e.back.img.asset });
      } else if (e.kind === "audio" && CS.Medios && CS.Medios.filled(e)) {
        var lg1 = project.lang, pc = project.theme.primary;
        blocks.push({ head: true, text: "Celda " + (ci + 1) + " · " + (CS.ct("Pódcast", lg1)) + (e.title ? ": " + e.title : "") + " (" + CS.Medios.fmtTime(e.dur) + ")" });
        blocks.push({ n: 1, color: { bg: pc, fg: CS.onColor(pc) }, title: CS.ct("Transcripción", lg1), body: tidy(e.transcript) || (CS.ct("(Sin transcripción)", lg1)), max: 600 });
      } else if (e.kind === "video" && (String(e.transcript || "").trim() || (e.source === "file" && e.vx && e.vx.length && CS.VideoIx))) {
        var lg3 = project.lang, pc3 = project.theme.primary, vxl = e.source === "file" && e.vx && e.vx.length && CS.VideoIx ? CS.VideoIx.lines(e, lg3) : [], nb = 0;
        blocks.push({ head: true, text: "Celda " + (ci + 1) + " · " + (CS.ct("Vídeo", lg3)) + (e.title && e.title !== "Vídeo" ? ": " + e.title : "") });
        if (String(e.transcript || "").trim()) { blocks.push({ n: ++nb, color: { bg: pc3, fg: CS.onColor(pc3) }, title: CS.ct("Transcripción", lg3), body: tidy(e.transcript), max: 600 }); }
        if (vxl.length) { blocks.push({ n: ++nb, color: { bg: pc3, fg: CS.onColor(pc3) }, title: CS.ct("Puntos del vídeo", lg3), body: tidy(vxl.join("\n")), max: 600 }); }
      } else if (e.kind === "infographic") {
        var cols = CS.infoColors(e, project.theme);
        blocks.push({ head: true, text: "Celda " + (ci + 1) + " · Infografía" + (e.title ? ": " + e.title : "") });
        e.items.forEach(function (it, i) {
          var m = it.more || {};
          blocks.push({ n: i + 1, color: cols[i], title: tidy(it.title), body: tidy(it.body), bodyRt: CS.rtOf(it, "body", 600), sub: tidy(m.title), more: tidy(m.body), moreRt: CS.rtOf(m, "body", 3000), asset: m.asset });
        });
      }
    });
    if (!blocks.length) { return []; }
    var lg = project.lang, th = project.theme, W = width, H = Math.round(width * project.size.h / project.size.w), k = W / 960;
    var pages = [], c = null, ctx = null, y = 0, M = 48 * k, colW = W - M * 2;
    function newPage(cont) {
      if (pages.length >= (hist ? 80 : MAX_DETAIL_PAGES)) { cut = true; return false; }
      c = document.createElement("canvas"); c.width = W; c.height = H; ctx = c.getContext("2d"); c.rtLinks = []; c.pdfText = [];
     
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#4b5563"; ctx.font = D.fontCss(700, 13 * k, th.fontBody); ctx.textBaseline = "top";
      var idx = project.slides.indexOf(slide) + 1;
      ctx.fillText((CS.ct("DIAPOSITIVA ", lg)) + idx + (CS.ct(" · CONTENIDO", lg)) + (cont ? (CS.ct(" (cont.)", lg)) : ""), M, M * 0.6);
      y = M * 0.6 + 28 * k; pages.push(c);
      return true;
    }
    newPage(false);
    blocks.forEach(function (b) {
      if (cut) { return; }
      if (b.head) {
        ctx.font = D.fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, 20 * k, th.fontHead);
        var hl = D.lines(ctx, b.text, colW);
        if (y + hl.length * 26 * k + 60 * k > H - M * 0.6 && !newPage(true)) { return; }
        ctx.fillStyle = "#141414"; hl.forEach(function (l) { c.pdfText.push(l); ctx.fillText(l, M, y); y += 26 * k; }); y += 8 * k; return;
      }
      var bmp = b.asset ? CS.image(b.asset) : null, iw = bmp ? 150 * k : 0, tw = colW - 40 * k - (bmp ? iw + 16 * k : 0);
      ctx.font = D.fontCss(700, 15 * k, th.fontBody); var tl = b.title ? D.lines(ctx, b.title, tw) : [];
      function rl(rt) { return D.richLines(ctx, { rt: rt, family: th.fontBody, size: 13 * k, lh: 18 / 13, color: "#374151", colors: CS.rtColors(th, "#ffffff", "#374151"), k: k * 13 / 19 }, tw).map(function (l) { return { rich: l, t: "" }; }); }
      ctx.font = D.fontCss(400, 13 * k, th.fontBody); var bl = b.bodyRt ? rl(b.bodyRt) : b.body ? D.lines(ctx, b.body, tw).map(function (l) { return { t: l }; }) : [];
      if (b.sub) { ctx.font = D.fontCss(700, 13 * k, th.fontBody); bl = bl.concat(D.lines(ctx, b.sub, tw).slice(0, 3).map(function (l, j) { return { t: l, bold: true, gap: j === 0 && bl.length > 0 }; })); }
      if (b.more) { ctx.font = D.fontCss(400, 13 * k, th.fontBody); bl = bl.concat((b.moreRt ? rl(b.moreRt) : D.lines(ctx, b.more, tw).map(function (l) { return { t: l }; })).map(function (l, j) { l.gap = j === 0 && !b.sub && bl.length > 0; return l; })); }
      if (tl.length > 6) { tl = tl.slice(0, 6); tl[5] += " …"; }
      var mxl = b.max || MAX_BLOCK_LINES;
      if (bl.length > mxl) { bl = bl.slice(0, mxl); bl[mxl - 1].t += " …"; }
      var hgt = Math.max(tl.length * 20 * k + bl.length * 18 * k + 6 * k, bmp ? iw * bmp.height / bmp.width : 0, 26 * k);
      if (y + Math.min(hgt, tl.length * 20 * k + 2 * 18 * k + 6 * k) > H - M * 0.6 && !newPage(true)) { return; }
      ctx.fillStyle = b.color.bg; ctx.beginPath(); ctx.arc(M + 13 * k, y + 13 * k, 13 * k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = b.color.fg; ctx.font = D.fontCss(700, 13 * k, th.fontBody); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(b.n), M + 13 * k, y + 13.5 * k);
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      var ty = y + 3 * k, x0 = M + 40 * k;
      ctx.fillStyle = "#141414"; ctx.font = D.fontCss(700, 15 * k, th.fontBody);
      tl.forEach(function (l) { c.pdfText.push(l); if (ty < H - M * 0.4) { ctx.fillText(l, x0, ty); } ty += 20 * k; });
      ctx.fillStyle = "#374151"; ctx.font = D.fontCss(400, 13 * k, th.fontBody);
      bl.forEach(function (l) {
        if (cut) { return; }
        if (l.gap) { ty += 8 * k; }
        if (ty > H - M * 0.6) { if (!newPage(true)) { return; } ty = y; }
        if (l.rich) { c.pdfText.push((l.rich.bullet ? l.rich.bullet.t + " " : "") + l.rich.segs.map(function (g) { return g.t; }).join("")); D.drawRichLines(ctx, [l.rich], x0, ty, tw, "left", c.rtLinks); ty += l.rich.lh + (l.rich.gap || 0); return; }
        ctx.fillStyle = l.bold ? "#141414" : "#374151"; ctx.font = D.fontCss(l.bold ? 700 : 400, 13 * k, th.fontBody);
        c.pdfText.push(l.t); ctx.fillText(l.t, x0, ty); ty += 18 * k;
      });
      if (bmp) { var ih = Math.min(iw * bmp.height / bmp.width, H - M - y); ctx.drawImage(bmp, x0 + tw + 16 * k, y, iw, ih); ty = Math.max(ty, y + ih); }
      y = ty + 14 * k;
    });
    if (cut && c) {
      ctx.fillStyle = "#4b5563"; ctx.font = D.fontCss(700, 13 * k, th.fontBody); ctx.textBaseline = "bottom";
      ctx.fillText(CS.ct("(contenido recortado: el texto completo está en el curso)", lg), M, H - M * 0.3);
    }
    return pages;
  };
})();
