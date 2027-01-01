(function () {
  "use strict";
  var CS = window.CS;

  CS.PPTX_LOSSES = [
    "Animaciones: con «Editar los textos» se conservan las de entrada. Las demás y las transiciones entre diapositivas, no.",
    "Audio, notas del orador y enlaces a otras diapositivas (los enlaces a páginas web sí se conservan). Los vídeos sí se conservan (incrustados .mp4/.webm y en línea, como YouTube o Vimeo); los de formatos antiguos (.wmv, .avi) quedan como imagen.",
    "Gráficos que no son de columnas ni de barras, SmartArt, ecuaciones y objetos incrustados (Excel, OLE).",
    "Efectos (sombras, reflejos, bordes difuminados) y degradados complejos.",
    "Imágenes en formato EMF/WMF/TIFF y formas personalizadas (se aproximan a rectángulos).",
    "Las tipografías que no estén instaladas en tu ordenador se sustituyen por otras parecidas."
  ];

  var RNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  function friendly(msg) { var e = new Error(msg); e.friendly = msg; return e; }

  function kids(n, name) {
    var out = [];
    if (!n) { return out; }
    for (var c = n.firstElementChild; c; c = c.nextElementSibling) { if (!name || c.localName === name) { out.push(c); } }
    return out;
  }
  function kid(n, name) {
    if (!n) { return null; }
    for (var c = n.firstElementChild; c; c = c.nextElementSibling) { if (c.localName === name) { return c; } }
    return null;
  }
  function path(n, p) { p.split("/").forEach(function (seg) { n = kid(n, seg); }); return n; }
  function attr(n, a) { return n ? n.getAttribute(a) : null; }
  function emu(v, def) { var x = v == null ? NaN : parseInt(v, 10); return isNaN(x) ? def : x; }
  function intAttr(n, a, def) { var v = attr(n, a); var x = v == null ? NaN : parseInt(v, 10); return isNaN(x) ? def : x; }

  function resolvePath(base, target) {
    if (target.charAt(0) === "/") { return target.slice(1); }
    var parts = base.split("/"); parts.pop();
    target.split("/").forEach(function (seg) {
      if (seg === "..") { parts.pop(); } else if (seg !== "." && seg !== "") { parts.push(seg); }
    });
    return parts.join("/");
  }

  var PRESET = { black: "000000", white: "FFFFFF", red: "FF0000", green: "008000", blue: "0000FF", yellow: "FFFF00", gray: "808080", grey: "808080", orange: "FFA500", darkGray: "A9A9A9", lightGray: "D3D3D3" };
  function hexToRgb(h) { return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function rgbToHex(r) { return "#" + r.map(function (v) { v = Math.round(CS.clamp(v, 0, 255)); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function rgbToHsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    function f(p, q, t) { if (t < 0) { t += 1; } if (t > 1) { t -= 1; } if (t < 1 / 6) { return p + (q - p) * 6 * t; } if (t < 1 / 2) { return q; } if (t < 2 / 3) { return p + (q - p) * (2 / 3 - t) * 6; } return p; }
    if (s === 0) { return [l * 255, l * 255, l * 255]; }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }

  function Ctx(theme, clrMap) { this.theme = theme; this.clrMap = clrMap; }
  Ctx.prototype.scheme = function (name, ph) {
    if (name === "phClr") { return ph || "000000"; }
    var m = this.clrMap[name] || name;
    return this.theme.colors[m] || this.theme.colors[name] || "000000";
  };
  Ctx.prototype.color = function (n, ph) {
    if (!n) { return null; }
    var c = null;
    for (var e = n.firstElementChild; e; e = e.nextElementSibling) {
      if (["srgbClr", "schemeClr", "sysClr", "prstClr", "scrgbClr", "hslClr"].indexOf(e.localName) >= 0) { c = e; break; }
    }
    if (!c) { return null; }
    var hex = "000000";
    if (c.localName === "srgbClr") { hex = attr(c, "val") || "000000"; }
    else if (c.localName === "schemeClr") { hex = this.scheme(attr(c, "val"), ph); }
    else if (c.localName === "sysClr") { hex = attr(c, "lastClr") || (attr(c, "val") === "window" ? "FFFFFF" : "000000"); }
    else if (c.localName === "prstClr") { hex = PRESET[attr(c, "val")] || "000000"; }
    else if (c.localName === "scrgbClr") { hex = rgbToHex([intAttr(c, "r", 0), intAttr(c, "g", 0), intAttr(c, "b", 0)].map(function (v) { return Math.pow(v / 100000, 1 / 2.2) * 255; })).slice(1); }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) { hex = "000000"; }
    var rgb = hexToRgb(hex), alpha = 1;
    kids(c).forEach(function (m) {
      var v = intAttr(m, "val", 100000) / 100000, hsl;
      switch (m.localName) {
        case "alpha": alpha = v; break;
        case "lumMod": hsl = rgbToHsl(rgb); rgb = hslToRgb(hsl[0], hsl[1], CS.clamp(hsl[2] * v, 0, 1)); break;
        case "lumOff": hsl = rgbToHsl(rgb); rgb = hslToRgb(hsl[0], hsl[1], CS.clamp(hsl[2] + v, 0, 1)); break;
        case "tint": rgb = rgb.map(function (x) { return 255 - (255 - x) * v; }); break;
        case "shade": rgb = rgb.map(function (x) { return x * v; }); break;
        default: break;
      }
    });
    return { color: rgbToHex(rgb), alpha: CS.clamp(alpha, 0, 1) };
  };
  Ctx.prototype.hex = function (n) { var c = this.color(n); return c ? c.color.slice(1) : null; };

  var XML_MAX = 20 * 1048576, IMG_MAX = 40 * 1048576;
  var ESP = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  function salva(txt, hasta) {
    if (txt.length > 5 * 1048576) { return null; } var tarde = function () { return Date.now() > hasta; };
    var raiz = /<p:sld\b([^>]{0,8000})>/.exec(txt.slice(0, 20000)), otros = raiz ? (raiz[1].match(/xmlns:(?!p=|a=|r=)[A-Za-z0-9]{1,20}="[^"<>]{1,200}"/g) || []).slice(0, 40).join(" ") : "", bien = [], leer = function (x) { var d = new DOMParser().parseFromString("<p:x " + ESP + " " + otros + ">" + x + "</p:x>", "application/xml"); return !d.getElementsByTagName("parsererror").length; };
    var re = /<p:(sp|pic|graphicFrame|cxnSp)(?=[\s>])/g, m, ab = [], fin = {}; while ((m = re.exec(txt))) { ab.push([m[1], m.index]); if (ab.length > 20000) { return null; } }
    var sig = {}; for (var k = ab.length - 1; k >= 0; k--) { ab[k][2] = sig[ab[k][0]] == null ? txt.length : sig[ab[k][0]]; sig[ab[k][0]] = ab[k][1]; }
    for (k = 0; k < ab.length && bien.length < 2000; k++) {
      if (tarde()) { return null; } var t = ab[k][0], a = ab[k][1], c = "</p:" + t + ">"; if (fin[t] == null || (fin[t] >= 0 && fin[t] < a)) { fin[t] = txt.indexOf(c, a); } if (fin[t] < 0 || fin[t] > ab[k][2]) { continue; }
      var x = txt.slice(a, fin[t] + c.length); if (leer(x)) { bien.push(x); }
    }
    if (!bien.length) { return null; } var b0 = txt.search(/<p:bg[\s>]/), b1 = b0 < 0 ? -1 : txt.indexOf("</p:bg>", b0), bg = b1 > 0 && b1 - b0 < 200000 ? txt.slice(b0, b1 + 7) : ""; if (bg && !leer(bg)) { bg = ""; }
    var doc = new DOMParser().parseFromString("<p:sld " + ESP + " " + otros + "><p:cSld>" + bg + "<p:spTree>" + bien.join("") + "</p:spTree></p:cSld></p:sld>", "application/xml"); return doc.getElementsByTagName("parsererror").length ? null : doc.documentElement;
  }
  function Pkg(zip) { this.rescate = 5000; this.roto = Object.create(null); this.posters = Object.create(null); this.videoBytes = 0; this.zip = zip; this.rd = CS.zipReader(zip, CS.LIMITS.MAX_ZIP_MB * 1048576); this.xml = Object.create(null); this.rel = Object.create(null); this.media = Object.create(null); }
  Pkg.prototype.read = async function (p) {
    if (this.xml[p] !== undefined) { return this.xml[p]; }
    var txt = await this.rd.text(p, XML_MAX);
    if (txt == null) { this.xml[p] = null; return null; }
    var doc = new DOMParser().parseFromString(txt, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) { if (/^ppt\/slides\//.test(p)) { var t0 = Date.now(), sal = this.rescate > 0 ? salva(txt, t0 + Math.min(2000, this.rescate)) : null; this.rescate -= Date.now() - t0; if (sal) { this.roto[p] = true; this.xml[p] = sal; return sal; } } this.xml[p] = null; return null; }
    this.xml[p] = doc.documentElement;
    return this.xml[p];
  };
  Pkg.prototype.rels = async function (p) {
    if (this.rel[p]) { return this.rel[p]; }
    var i = p.lastIndexOf("/");
    var rp = p.slice(0, i) + "/_rels/" + p.slice(i + 1) + ".rels";
    var doc = await this.read(rp), map = Object.create(null);
    kids(doc, "Relationship").forEach(function (r) {
      var type = (attr(r, "Type") || "").split("/").pop();
      if (attr(r, "TargetMode") === "External") { map[attr(r, "Id")] = { external: true, target: attr(r, "Target") || "", type: type }; return; }
      map[attr(r, "Id")] = { target: resolvePath(p, attr(r, "Target") || ""), type: type };
    });
    this.rel[p] = map;
    return map;
  };
  Pkg.prototype.video = async function (p, warn) {
    if (this.media["v:" + p] !== undefined) { return this.media["v:" + p]; }
    var u8 = null, id = null;
    try { u8 = await this.rd.bytes(p, CS.LIMITS.VIDEO_MB * 1048576); } catch (e) { warn("bigvideo"); this.media["v:" + p] = null; return null; }
    if (u8 && this.videoBytes + u8.length > CS.LIMITS.COURSE_VIDEO_MB * 1048576) { warn("coursevideo"); this.media["v:" + p] = null; return null; }
    if (u8) { id = await CS.addVideo(new Blob([u8])); }
    if (id) { this.videoBytes += u8.length; }
    if (id) {
      var pr = await CS.probeVideo(CS.media.get(id).blob, true);
      if (!pr) { CS.media.delete(id); id = null; }
      else if (pr.poster) { this.posters[id] = await CS.addAsset(pr.poster, null, { trusted: true }); }
    }
    if (!id) { warn(u8 ? "oldvideo" : "missingvideo"); }
    this.media["v:" + p] = id;
    return id;
  };
  var imgCola = Promise.resolve(null);
  Pkg.prototype.image = async function (p, warn) {
    if (this.media[p] !== undefined) { return this.media[p]; }
    var id = null;
    if (/^https?:/i.test(p)) { this.media[p] = null; return null; }
    var u8 = await this.rd.bytes(p, IMG_MAX);
    if (u8) {
      var type = CS.imageType(u8);
      if (type && CS.Img && CS.Img.addUserImage && CS.Img.TYPES && CS.Img.TYPES.indexOf(type) >= 0) { var q0 = CS.Img.quiet; CS.Img.quiet = true; try { var raw0 = new Blob([u8], { type: type }); id = await (imgCola = imgCola.catch(function () { return null; }).then(async function () { var h0 = await CS.Img.hashBlob(raw0), x0 = await CS.Img.findByHash(h0);
        return x0 || await CS.Img.addUserImage(raw0); })); } catch (e) { id = null; } finally { CS.Img.quiet = q0; } }
      if (type && !id) { id = await CS.addAsset(new Blob([u8], { type: type })); }
      if (!id) { warn(CS.lastAssetError === "pixels" ? "pix" : "img"); }
    }
    this.media[p] = id;
    return id;
  };

  function parseTheme(doc) {
    var t = { colors: {}, major: "Calibri Light", minor: "Calibri" };
    var te = path(doc, "themeElements");
    var cs = kid(te, "clrScheme");
    kids(cs).forEach(function (c) {
      var x = kid(c, "srgbClr"), s = kid(c, "sysClr");
      t.colors[c.localName] = x ? attr(x, "val") : (s ? (attr(s, "lastClr") || "000000") : "000000");
    });
    var fs = kid(te, "fontScheme");
    var mj = attr(path(fs, "majorFont/latin"), "typeface"), mn = attr(path(fs, "minorFont/latin"), "typeface");
    if (mj) { t.major = mj; } if (mn) { t.minor = mn; }
    return t;
  }

  CS.importPptx = async function (buf, mode, onProgress) {
    var JSZip = window.JSZip;
    var zip;
    try { zip = await JSZip.loadAsync(buf); } catch (e) { throw friendly("El archivo .pptx está dañado o no es válido."); }
    var count = 0;
    zip.forEach(function () { count++; });
    if (count > 20000) { throw friendly("El PowerPoint es demasiado grande para abrirlo en el navegador."); }
    if (!zip.file("[Content_Types].xml") || !zip.file("ppt/presentation.xml")) {
      throw friendly("El archivo no es una presentación de PowerPoint (.pptx) válida.");
    }
    var pkg = new Pkg(zip);
    var warnCounts = { img: 0, chart: 0, geom: 0, ole: 0, audio: 0, oldvideo: 0, badlink: 0, localvideo: 0, bigvideo: 0, missingvideo: 0, badtextlink: 0, coursevideo: 0 };
    var videoCount = 0;
    function warn(k) { warnCounts[k] = (warnCounts[k] || 0) + 1; }

    var pres = await pkg.read("ppt/presentation.xml");
    if (!pres) { throw friendly("No se ha podido leer la presentación."); }
    var presRels = await pkg.rels("ppt/presentation.xml");
    var sz = kid(pres, "sldSz");
    var cx = intAttr(sz, "cx", 12192000), cy = intAttr(sz, "cy", 6858000);
    if (cx <= 0 || cy <= 0) { cx = 12192000; cy = 6858000; }
    var W = CS.LIMITS.W, H = CS.clamp(Math.round(W * cy / cx), 200, 2400);
    var k = W / cx;
    var ptk = 12700 * k;
    var defaultTextStyle = kid(pres, "defaultTextStyle");

    var slidePaths = kids(kid(pres, "sldIdLst"), "sldId").map(function (s) {
      var r = presRels[s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") || attr(s, "r:id")];
      return r ? r.target : null;
    }).filter(Boolean);
    if (!slidePaths.length) { var ev = friendly("La presentación no tiene diapositivas."); ev.vacio = true; throw ev; }
    if (slidePaths.length > CS.LIMITS.PAGES) { throw friendly("La presentación tiene " + slidePaths.length + " diapositivas. El máximo es " + CS.LIMITS.PAGES + "."); }

    var project = CS.newProject({ w: W, h: H });
    var fontsUsed = Object.create(null);
    var themes = Object.create(null), masters = Object.create(null);

    async function loadMaster(mp) {
      if (masters[mp]) { return masters[mp]; }
      var mdoc = await pkg.read(mp), mrels = await pkg.rels(mp), theme = { colors: Object.create(null), major: "Calibri Light", minor: "Calibri" };
      var tr = Object.keys(mrels).map(function (id) { return mrels[id]; }).filter(function (r) { return r.type === "theme"; })[0];
      if (tr) { if (!themes[tr.target]) { themes[tr.target] = parseTheme(await pkg.read(tr.target)); } theme = themes[tr.target]; }
      var cm = kid(mdoc, "clrMap"), clrMap = Object.create(null);
      if (cm) { Array.prototype.forEach.call(cm.attributes, function (a) { clrMap[a.name] = a.value; }); }
      else { clrMap = { bg1: "lt1", tx1: "dk1", bg2: "lt2", tx2: "dk2" }; }
      masters[mp] = { doc: mdoc, path: mp, rels: mrels, theme: theme, ctx: new Ctx(theme, clrMap), txStyles: kid(mdoc, "txStyles") };
      return masters[mp];
    }

    function placeholders(doc) {
      var list = [];
      (function walk(n) {
        kids(n).forEach(function (c) {
          if (c.localName === "sp") {
            var ph = path(c, "nvSpPr/nvPr/ph");
            if (ph) { list.push({ type: attr(ph, "type") || "body", idx: attr(ph, "idx"), sp: c }); }
          } else if (c.localName === "grpSp") { walk(c); }
        });
      })(path(doc, "cSld/spTree"));
      return list;
    }
    function findPh(list, type, idx, master) {
      var t = type || "body";
      if (master) { t = { ctrTitle: "title", subTitle: "body", obj: "body", chart: "body", tbl: "body", pic: "body", media: "body", clipArt: "body", dgm: "body" }[t] || t; }
      var m = null;
      if (idx != null && !master) { m = list.filter(function (p) { return p.idx === idx; })[0]; }
      if (!m) { m = list.filter(function (p) { return p.type === t; })[0]; }
      if (!m && (t === "obj" || t === "body") && !master) { m = list.filter(function (p) { return p.type === "body" || p.type === "obj"; })[0]; }
      return m ? m.sp : null;
    }

    function parseFill(spPr, cx_, ph) {
      if (!spPr) { return undefined; }
      for (var e = spPr.firstElementChild; e; e = e.nextElementSibling) {
        if (e.localName === "noFill") { return null; }
        if (e.localName === "solidFill") { var c = cx_.color(e, ph); return c ? { type: "solid", color: c.color, alpha: c.alpha } : null; }
        if (e.localName === "gradFill") {
          var stops = kids(kid(e, "gsLst"), "gs").map(function (g) { var col = cx_.color(g, ph) || { color: "#ffffff", alpha: 1 }; return { pos: intAttr(g, "pos", 0) / 100000, color: col.color, alpha: col.alpha }; });
          stops.sort(function (a, b) { return a.pos - b.pos; });
          var lin = kid(e, "lin");
          return stops.length ? { type: "grad", angle: lin ? intAttr(lin, "ang", 0) / 60000 : 90, stops: stops } : null;
        }
        if (e.localName === "pattFill") { var f = cx_.color(kid(e, "fgClr"), ph); return f ? { type: "solid", color: f.color, alpha: f.alpha } : null; }
        if (e.localName === "blipFill") { return { type: "blip", node: e }; }
        if (e.localName === "grpFill") { return undefined; }
      }
      return undefined;
    }
    function parseLine(spPr, cx_, ph) {
      var ln = kid(spPr, "ln");
      if (!ln) { return undefined; }
      if (kid(ln, "noFill")) { return null; }
      var sf = kid(ln, "solidFill");
      var w = Math.max(0.5, intAttr(ln, "w", 9525) * k);
      if (!sf) { return { width: w, unspecified: true }; }
      var c = cx_.color(sf, ph);
      return c ? { color: c.color, alpha: c.alpha, width: w } : null;
    }
    var GEOMS = { rect: "rect", roundRect: "round", ellipse: "ellipse", triangle: "triangle", rtTriangle: "rtTriangle", diamond: "diamond", homePlate: "homePlate", chevron: "chevron", line: "line", straightConnector1: "line", flowChartProcess: "rect", snip1Rect: "rect", round2SameRect: "round", flowChartAlternateProcess: "round" };
    function parseGeom(spPr) {
      var pg = kid(spPr, "prstGeom");
      if (pg) {
        var prst = attr(pg, "prst");
        var g = GEOMS[prst];
        if (!g) { warn("geom"); g = "rect"; }
        var radius = 0.16667;
        var gd = kids(kid(pg, "avLst"), "gd")[0];
        if (gd && g === "round") { var m = /val\s+(-?\d+)/.exec(attr(gd, "fmla") || ""); if (m) { radius = CS.clamp(parseInt(m[1], 10) / 100000, 0, 0.5); } }
        return { geom: g, radius: radius };
      }
      if (kid(spPr, "custGeom")) { warn("geom"); }
      return { geom: "rect", radius: 0 };
    }
    function xfrmOf(spPr) {
      var x = kid(spPr, "xfrm");
      if (!x) { return null; }
      var off = kid(x, "off"), ext = kid(x, "ext");
      if (!off || !ext) { return null; }
      return { x: intAttr(off, "x", 0), y: intAttr(off, "y", 0), w: intAttr(ext, "cx", 0), h: intAttr(ext, "cy", 0),
        rot: intAttr(x, "rot", 0) / 60000, flipH: attr(x, "flipH") === "1", flipV: attr(x, "flipV") === "1",
        chOff: kid(x, "chOff"), chExt: kid(x, "chExt") };
    }
    function place(el, xf, T) {
      var b = T({ x: xf.x, y: xf.y, w: xf.w, h: xf.h });
      el.x = b.x * k; el.y = b.y * k; el.w = Math.max(1, b.w * k); el.h = Math.max(1, b.h * k);
      el.rot = xf.rot || 0;
      if (xf.flipH) { el.flipH = true; }
      if (xf.flipV) { el.flipV = true; }
      return el;
    }

    function lvlNode(list, lvl) {
      return list.map(function (ls) { return ls ? kid(ls, "lvl" + (lvl + 1) + "pPr") : null; }).filter(Boolean);
    }
    function parseText(txBody, sources, cx_, fontRefColor, isTitle, rels) {
      if (!txBody) { return null; }
      var bodyPrs = sources.bodyPrs.concat([kid(txBody, "bodyPr")]).filter(Boolean);
      function bAttr(a) { for (var i = bodyPrs.length - 1; i >= 0; i--) { var v = attr(bodyPrs[i], a); if (v != null) { return v; } } return null; }
      function bKid(name) { for (var i = bodyPrs.length - 1; i >= 0; i--) { var v = kid(bodyPrs[i], name); if (v) { return v; } } return null; }
      var lstChain = [kid(txBody, "lstStyle")].concat(sources.lstStyles);
      var paras = [], autoNum = 0, any = false;
      kids(txBody, "p").forEach(function (p) {
        var pPr = kid(p, "pPr");
        var lvl = intAttr(pPr, "lvl", 0);
        var lv = lvlNode(lstChain, lvl);
        var chain = [pPr].concat(lv).filter(Boolean);
        function pa(a) { for (var i = 0; i < chain.length; i++) { var v = attr(chain[i], a); if (v != null) { return v; } } return null; }
        function pk(name) { for (var i = 0; i < chain.length; i++) { var v = kid(chain[i], name); if (v) { return v; } } return null; }
        var defR = lv.map(function (n) { return kid(n, "defRPr"); }).filter(Boolean);
        function rr(rPr, a) { var v = attr(rPr, a); if (v != null) { return v; } for (var i = 0; i < defR.length; i++) { v = attr(defR[i], a); if (v != null) { return v; } } return null; }
        function rFill(rPr) {
          var f = kid(rPr, "solidFill"); if (f) { return cx_.color(f); }
          for (var i = 0; i < defR.length; i++) { f = kid(defR[i], "solidFill"); if (f) { return cx_.color(f); } }
          return fontRefColor || { color: "#" + cx_.scheme("tx1"), alpha: 1 };
        }
        function rFont(rPr) {
          var l = kid(rPr, "latin"), tf = attr(l, "typeface");
          for (var i = 0; !tf && i < defR.length; i++) { tf = attr(kid(defR[i], "latin"), "typeface"); }
          if (!tf || tf === "+mn-lt") { tf = cx_.theme.minor; }
          if (tf === "+mj-lt") { tf = cx_.theme.major; }
          return tf;
        }
        function mk(rPr, text) {
          var sz = parseInt(rr(rPr, "sz"), 10);
          if (isNaN(sz)) { sz = isTitle ? 4400 : 1800; }
          var c = rFill(rPr);
          var font = rFont(rPr);
          fontsUsed[font] = true;
          var b = rr(rPr, "b"), it = rr(rPr, "i");
          var run = { text: text, font: font, size: Math.round(sz / 100 * ptk * 100) / 100, color: c.color, bold: b === "1" || b === "true", italic: it === "1" || it === "true" };
          var hl = kid(rPr, "hlinkClick"), hid = hl && hl.getAttributeNS(RNS, "id");
          if (hid && rels && rels[hid] && rels[hid].external) {
            var safe = CS.safeLink(rels[hid].target);
            if (safe) { run.link = safe; run.color = "#" + cx_.scheme("hlink"); } else { warn("badtextlink"); }
          }
          return run;
        }
        var runs = [];
        kids(p).forEach(function (r) {
          if (r.localName === "r" || r.localName === "fld") { var t = kid(r, "t"); runs.push(mk(kid(r, "rPr"), t ? t.textContent : "")); }
          else if (r.localName === "br") { runs.push(mk(kid(r, "rPr"), "\n")); }
        });
        var hasText = runs.some(function (r) { return r.text.replace(/\n/g, "").trim() !== ""; });
        if (hasText) { any = true; }
        if (!runs.length) { runs.push(mk(kid(p, "endParaRPr"), "")); }
        var algn = pa("algn");
        var para = { align: algn === "ctr" ? "center" : algn === "r" ? "right" : algn === "just" ? "justify" : "left", runs: runs };
        var marL = parseInt(pa("marL"), 10);
        if (!isNaN(marL) && marL > 0) { para.indent = marL * k; }
        if (lvl > 0) { para.lv = CS.clamp(lvl, 0, 5); }
        var buAuto = pk("buAutoNum");
        var firstBu = chain.map(function (n) { return kid(n, "buNone") || kid(n, "buChar") || kid(n, "buAutoNum"); }).filter(Boolean)[0];
        if (hasText && firstBu && firstBu.localName !== "buNone") {
          if (firstBu.localName === "buChar") { var ch = attr(firstBu, "char") || "•"; para.bullet = /[-]/.test(ch) ? "•" : ch; }
          else if (firstBu.localName === "buAutoNum") { autoNum++; para.bullet = autoNum + "."; }
          var bc = pk("buClr"); if (bc) { var bcol = cx_.color(bc); if (bcol) { para.bulletColor = bcol.color; } }
          if (para.indent) { var ind = parseInt(pa("indent"), 10); if (!isNaN(ind) && ind < 0) { para.indent = Math.max(0, para.indent + ind * k); } }
        } else if (!buAuto) { autoNum = 0; }
        var ls = pk("lnSpc"); if (ls && kid(ls, "spcPct")) { para.lnSpc = CS.clamp(intAttr(kid(ls, "spcPct"), "val", 100000) / 100000, 0.5, 3); }
        var sb = pk("spcBef"); if (sb && kid(sb, "spcPts")) { para.spcBef = intAttr(kid(sb, "spcPts"), "val", 0) / 100 * ptk; }
        var sa = pk("spcAft"); if (sa && kid(sa, "spcPts")) { para.spcAft = intAttr(kid(sa, "spcPts"), "val", 0) / 100 * ptk; }
        if (sb && kid(sb, "spcPct")) { para.spcBef = intAttr(kid(sb, "spcPct"), "val", 0) / 100000 * runs[0].size; }
        paras.push(para);
      });
      if (!any) { return null; }
      while (paras.length > 1 && !paras[paras.length - 1].runs.some(function (r) { return r.text.trim(); })) { paras.pop(); }
      var anchor = bAttr("anchor");
      var res = {
        paras: paras,
        inset: { l: emu(bAttr("lIns"), 91440) * k, t: emu(bAttr("tIns"), 45720) * k, r: emu(bAttr("rIns"), 91440) * k, b: emu(bAttr("bIns"), 45720) * k },
        valign: anchor === "ctr" ? "middle" : anchor === "b" ? "bottom" : "top",
        wrap: bAttr("wrap") !== "none"
      };
      for (var bi = bodyPrs.length - 1, aj = null; bi >= 0 && !aj; bi--) { aj = kid(bodyPrs[bi], "spAutoFit") || kid(bodyPrs[bi], "normAutofit") || kid(bodyPrs[bi], "noAutofit"); }
      if (aj && aj.localName === "spAutoFit" && res.wrap && paras.length === 1 && !paras[0].bullet && !paras[0].runs.some(function (r) { return /\n/.test(r.text); })) { res.una = true; }
      var na = bKid("normAutofit");
      if (na) {
        var fsc = intAttr(na, "fontScale", 100000) / 100000;
        if (fsc < 1) { res.fontScale = CS.clamp(fsc, 0.2, 1); }
      }
      return res;
    }

    var una = [], medir = document.createElement("canvas").getContext("2d");
    function ensanchar() {
      una.splice(0).forEach(function (e) {
        var sz = 0; e.paras[0].runs.forEach(function (r) { sz = Math.max(sz, r.size); });
        if (e.h - e.inset.t - e.inset.b > sz * 1.2 * (e.paras[0].lnSpc || 1) * 1.6 || CS.Render.layoutText(medir, e, 1).lines.length < 2) { return; }
        e.wrap = false; var tw = CS.Render.layoutText(medir, e, 1).lines[0].w * 1.02 + 1; delete e.wrap;
        var nw = Math.min(W, tw + (e.paras[0].indent || 0) + e.inset.l + e.inset.r), d = nw - e.w, al = e.paras[0].align; if (d <= 0) { return; }
        var c = al === "center" ? 0 : al === "right" ? -d / 2 : d / 2, a = (e.rot || 0) * Math.PI / 180, cx0 = e.x + e.w / 2 + c * Math.cos(a), cy0 = e.y + e.h / 2 + c * Math.sin(a);
        e.w = nw; e.x = cx0 - nw / 2; e.y = cy0 - e.h / 2; if (!e.rot) { e.x = Math.max(0, Math.min(e.x, W - nw)); }
      });
    }
    function textElement(base, t) {
      var dom = null, best = -1;
      t.paras.forEach(function (p) { p.runs.forEach(function (r) { if (r.text.trim().length > best) { best = r.text.trim().length; dom = { r: r, p: p }; } }); });
      base.paras = t.paras;
      base.inset = t.inset;
      base.wrap = t.wrap;
      if (t.fontScale) { base.fontScale = t.fontScale; }
      if (t.una) { una.push(base); }
      base.text = CS.plainText(base);
      base.style = CS.textStyle({ font: dom.r.font, size: dom.r.size, color: dom.r.color, bold: dom.r.bold, italic: dom.r.italic, align: dom.p.align, valign: t.valign });
      return base;
    }

    var chartsDrawn = 0, chartsSkipped = 0, chartIds = new Set(), chartTexts = [];
    function cacheVals(n) { var out = []; kids(path(n, "numRef/numCache") || path(n, "numLit") || null, "pt").forEach(function (pt) { var v = parseFloat((kid(pt, "v") || {}).textContent); out[intAttr(pt, "idx", out.length)] = isFinite(v) ? v : 0; }); return out; }
    function cacheTxt(n) { var out = [], c = path(n, "strRef/strCache") || path(n, "strLit") || path(n, "numRef/numCache") || path(n, "multiLvlStrRef/multiLvlStrCache/lvl"); kids(c, "pt").forEach(function (pt) { out[intAttr(pt, "idx", out.length)] = ((kid(pt, "v") || {}).textContent || "").slice(0, 60); }); return out; }
    function chartLabel(text, x, y, w, h, T, cx_, size, align, color, bold) {
      var base = { id: CS.uid("e"), kind: "shape", geom: "rect", fill: null, opacity: 1, stroke: null, text: "", style: CS.textStyle(), inset: { l: 0, t: 0, r: 0, b: 0 } };
      place(base, { x: x, y: y, w: w, h: h }, T); chartIds.add(base.id);
      return textElement(base, { paras: [{ align: align || "center", runs: [{ text: String(text), font: cx_.theme.minor, size: Math.round(size * ptk * 100) / 100, color: color || "#595959", bold: !!bold, italic: false }] }],
        inset: { l: 0, t: 0, r: 0, b: 0 }, valign: "middle", wrap: false });
    }
    async function drawChart(gd, xf, rels, cx_, T, out) {
      var ch = kid(gd, "chart"), rid = ch && ch.getAttributeNS(RNS, "id");
      if (!rid || !rels[rid] || rels[rid].external) { return false; }
      var doc = await pkg.read(rels[rid].target); if (!doc) { return false; }
      var plot = path(doc, "chart/plotArea"), bar = kid(plot, "barChart") || kid(plot, "bar3DChart");
      if (!bar || kids(plot).some(function (n) { return /Chart$/.test(n.localName) && n !== bar; })) { return false; }
      var horiz = attr(kid(bar, "barDir"), "val") === "bar";
      var sers = kids(bar, "ser").map(function (sr, i) {
        var sf = path(sr, "spPr/solidFill"), c = sf ? cx_.color(sf) : null;
        return { name: (cacheTxt(kid(sr, "tx"))[0] || ("Serie " + (i + 1))), vals: cacheVals(kid(sr, "val")), cats: cacheTxt(kid(sr, "cat")), color: c ? c.color : "#" + cx_.scheme("accent" + ((i % 6) + 1)) };
      }).filter(function (s0) { return s0.vals.length; });
      if (!sers.length || sers.length > 8) { return false; }
      var nCat = Math.max.apply(null, sers.map(function (s0) { return s0.vals.length; })); if (!nCat || nCat > 40) { return false; }
      var cats = sers[0].cats.length ? sers[0].cats : sers[0].vals.map(function (v, i) { return String(i + 1); });
      var all = []; sers.forEach(function (s0) { s0.vals.forEach(function (v) { all.push(v || 0); }); });
      var lo = Math.min(0, Math.min.apply(null, all)), hi = Math.max(0, Math.max.apply(null, all)); if (hi === lo) { hi = lo + 1; }
      var raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), stepV = [1, 2, 2.5, 5, 10].map(function (m) { return m * mag; }).filter(function (v) { return v >= raw; })[0] || raw;
      hi = Math.ceil(hi / stepV) * stepV; lo = Math.floor(lo / stepV) * stepV;
      var titleN = path(doc, "chart/title"), titleTxt = titleN ? Array.prototype.map.call(titleN.getElementsByTagNameNS("*", "t"), function (t) { return t.textContent; }).join("").trim() : "";
      var dsz = parseInt(attr(doc.getElementsByTagNameNS("*", "defRPr")[0] || null, "sz"), 10), fsz = isFinite(dsz) ? CS.clamp(dsz / 100, 8, 20) : 12, lineH = fsz * 12700 * 1.6, top = xf.y + (titleTxt ? lineH * 1.4 : lineH * 0.4), bottom = xf.y + xf.h - lineH * (sers.length > 1 ? 2.4 : 1.3);
      var labW = Math.min(xf.w * 0.28, 12700 * fsz * (horiz ? Math.min(12, Math.max.apply(null, cats.map(function (c) { return String(c).length; }))) * 0.62 + 1 : 5));
      var left = xf.x + labW + 12700 * 6, right = xf.x + xf.w - 12700 * 10;
      if (right - left < 12700 * 40 || bottom - top < 12700 * 40) { return false; }
      var grid = "#d9d9d9", txt = "#595959", gw = 9525;
      var lgL = CS.cl(CS.Editor && CS.Editor.project ? CS.Editor.project.lang : CS.uiLang()), enL = lgL === "en";
      var fmt = function (v) { return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString(CS.ct("es-ES", lgL)) : enL ? String(Math.round(v * 100) / 100) : String(Math.round(v * 100) / 100).replace(".", ","); };
      chartTexts.push((horiz ? CS.ct("Gráfico de barras") : CS.ct("Gráfico de columnas")) + (titleTxt ? " «" + titleTxt + "»" : "") + ". " + sers.map(function (s0) { return (sers.length > 1 || s0.name ? s0.name + ": " : "") + cats.map(function (c, i) { return c + " " + fmt(s0.vals[i] || 0); }).join("; "); }).join(". ") + ".");
      var line = function (x, y, w, h, c) { out.push(place({ id: CS.uid("e"), kind: "shape", geom: "rect", fill: { type: "solid", color: c, alpha: 1 }, stroke: null, opacity: 1, text: "", style: CS.textStyle() }, { x: x, y: y, w: w, h: h }, T)); };
      if (titleTxt) { out.push(chartLabel(titleTxt, xf.x, xf.y, xf.w, lineH * 1.2, T, cx_, 14, "center", "#404040", true)); }
      var nTicks = Math.round((hi - lo) / stepV);
      for (var t = 0; t <= nTicks; t++) {
        var v = lo + t * stepV, f = (v - lo) / (hi - lo);
        if (!horiz) { var yy = bottom - f * (bottom - top); line(left, yy - gw / 2, right - left, gw, grid); out.push(chartLabel(fmt(v), xf.x, yy - lineH / 2, labW, lineH, T, cx_, fsz, "right", txt)); }
        else { var xx = left + f * (right - left); line(xx - gw / 2, top, gw, bottom - top, grid); out.push(chartLabel(fmt(v), xx - 12700 * 30, bottom + lineH * 0.15, 12700 * 60, lineH, T, cx_, fsz, "center", txt)); }
      }
      var zero = (0 - lo) / (hi - lo), span = horiz ? bottom - top : right - left, group = span / nCat, barW = group * 0.7 / sers.length;
      for (var ci = 0; ci < nCat; ci++) {
        var g0 = (horiz ? top : left) + ci * group + group * 0.15;
        sers.forEach(function (s0, si) {
          var v0 = s0.vals[ci] || 0, a = Math.min(zero, (v0 - lo) / (hi - lo)), b = Math.max(zero, (v0 - lo) / (hi - lo));
          if (!horiz) { line(g0 + si * barW, bottom - b * (bottom - top), barW * 0.94, Math.max(gw, (b - a) * (bottom - top)), s0.color); }
          else { line(left + a * (right - left), g0 + si * barW, Math.max(gw, (b - a) * (right - left)), barW * 0.94, s0.color); }
        });
        var cl = cats[ci] == null ? "" : cats[ci];
        if (!horiz) { out.push(chartLabel(cl, left + ci * group, bottom + lineH * 0.15, group, lineH, T, cx_, fsz, "center", txt)); }
        else { out.push(chartLabel(cl, xf.x, top + ci * group, labW, group, T, cx_, fsz, "right", txt)); }
      }
      if (!horiz) { line(left, bottom - zero * (bottom - top) - gw / 2, right - left, gw * 1.5, "#a6a6a6"); } else { line(left + zero * (right - left) - gw / 2, top, gw * 1.5, bottom - top, "#a6a6a6"); }
      if (sers.length > 1) {
        var lw = (xf.w - 12700 * 20) / sers.length, ly = xf.y + xf.h - lineH * 1.1;
        sers.forEach(function (s0, si) { var lx = xf.x + 12700 * 10 + si * lw; line(lx, ly + lineH * 0.3, 12700 * 9, 12700 * 9, s0.color); out.push(chartLabel(s0.name, lx + 12700 * 14, ly, lw - 12700 * 16, lineH, T, cx_, fsz, "left", txt)); });
      }
      return true;
    }

    var regs = null;
    function apunta(id, a, out) { if (regs && id && a < out.length) { regs[id] = (regs[id] || []).concat(out.slice(a)); } }
    async function walkTree(tree, part, master, layoutPh, masterPh, T, out, skipPh) {
      var cx_ = master.ctx, r0 = 0, rid0 = null;
      var rels = await pkg.rels(part.path);
      for (var n = tree.firstElementChild; n; n = n.nextElementSibling) {
        var name = n.localName; apunta(rid0, r0, out); rid0 = null;
        if (name === "AlternateContent") {
          var alt = kid(n, "Fallback") || kid(n, "Choice");
          if (alt) { await walkTree(alt, part, master, layoutPh, masterPh, T, out, skipPh); }
          continue;
        }
        var cNvPr = path(n, (name === "sp" ? "nvSpPr" : name === "pic" ? "nvPicPr" : name === "grpSp" ? "nvGrpSpPr" : name === "cxnSp" ? "nvCxnSpPr" : "nvGraphicFramePr") + "/cNvPr");
        if (attr(cNvPr, "hidden") === "1" || attr(cNvPr, "hidden") === "true") { continue; }
        var descr = (attr(cNvPr, "descr") || "").slice(0, 300); rid0 = attr(cNvPr, "id"); r0 = out.length;
        if (name === "grpSp") {
          var gx = xfrmOf(kid(n, "grpSpPr"));
          var T2 = T;
          if (gx && gx.chOff && gx.chExt) {
            var co = { x: intAttr(gx.chOff, "x", 0), y: intAttr(gx.chOff, "y", 0) }, ce = { w: intAttr(gx.chExt, "cx", 0), h: intAttr(gx.chExt, "cy", 0) };
            var sx = ce.w ? gx.w / ce.w : 1, sy = ce.h ? gx.h / ce.h : 1;
            T2 = (function (gx0, co0, sx0, sy0, Tp) {
              return function (b) { return Tp({ x: gx0.x + (b.x - co0.x) * sx0, y: gx0.y + (b.y - co0.y) * sy0, w: b.w * sx0, h: b.h * sy0 }); };
            })(gx, co, sx, sy, T);
          }
          await walkTree(n, part, master, layoutPh, masterPh, T2, out, skipPh);
          continue;
        }
        if (name === "sp" || name === "cxnSp") {
          var ph = path(n, (name === "sp" ? "nvSpPr" : "nvCxnSpPr") + "/nvPr/ph");
          if (ph && skipPh) { continue; }
          var phType = ph ? (attr(ph, "type") || "body") : null, phIdx = ph ? attr(ph, "idx") : null;
          if (ph && ["dt", "ftr", "sldNum"].indexOf(phType) >= 0 && !kid(n, "txBody")) { continue; }
          var chain = [n];
          if (ph) {
            var lsp = layoutPh ? findPh(layoutPh, phType, phIdx, false) : null;
            var msp = findPh(masterPh, phType, phIdx, true);
            if (lsp) { chain.push(lsp); }
            if (msp) { chain.push(msp); }
          }
          var xf = null;
          for (var i = 0; i < chain.length && !xf; i++) { xf = xfrmOf(kid(chain[i], "spPr")); }
          if (!xf) { continue; }
          var spPr = kid(n, "spPr");
          var style = kid(n, "style");
          var refColor = function (refName) { var r = kid(style, refName); return r && intAttr(r, "idx", 0) > 0 ? cx_.color(r) : null; };
          var fill = parseFill(spPr, cx_);
          if (fill === undefined) { var fr = refColor("fillRef"); fill = fr ? { type: "solid", color: fr.color, alpha: fr.alpha } : null; }
          var line = parseLine(spPr, cx_);
          if (line === undefined || (line && line.unspecified)) {
            var lr = refColor("lnRef");
            line = lr ? { color: lr.color, alpha: lr.alpha, width: line ? line.width : Math.max(0.75, 9525 * k) } : null;
          }
          var geom = parseGeom(spPr);
          if (name === "cxnSp") { geom.geom = "line"; fill = null; }
          var fontRef = kid(style, "fontRef");
          var fontRefColor = fontRef ? cx_.color(fontRef) : null;
          var isTitle = phType === "title" || phType === "ctrTitle";
          var lstStyles = [], bodyPrs = [];
          for (var j = chain.length - 1; j >= 1; j--) { bodyPrs.push(path(chain[j], "txBody/bodyPr")); }
          for (var j2 = 1; j2 < chain.length; j2++) { lstStyles.push(path(chain[j2], "txBody/lstStyle")); }
          if (master.txStyles) {
            lstStyles.push(kid(master.txStyles, ph ? (isTitle ? "titleStyle" : (["dt", "ftr", "sldNum"].indexOf(phType) >= 0 ? "otherStyle" : "bodyStyle")) : "otherStyle"));
          }
          if (!ph) { lstStyles.push(defaultTextStyle); }
          var text = parseText(kid(n, "txBody"), { bodyPrs: bodyPrs.filter(Boolean), lstStyles: lstStyles.filter(Boolean) }, cx_, fontRefColor, isTitle, rels);
          if (fill && fill.type === "blip") {
            var emb = path(fill.node, "blip");
            var rid = emb && emb.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "embed");
            var asset = rid && rels[rid] ? await pkg.image(rels[rid].target, warn) : null;
            if (asset) { out.push(place({ id: CS.uid("e"), kind: "image", asset: asset, fit: "stretch", crop: null, opacity: 1, alt: descr, geom: geom.geom, radius: geom.radius }, xf, T)); }
            fill = null;
          }
          if (!fill && !line && !text) { continue; }
          var el = place({ id: CS.uid("e"), kind: "shape", geom: geom.geom, radius: geom.radius, fill: fill, opacity: 1,
            stroke: line ? { color: line.color, alpha: line.alpha, width: line.width } : null, text: "", style: CS.textStyle(), inset: { l: 7, t: 3.6, r: 7, b: 3.6 } }, xf, T);
          if (text) { textElement(el, text); if (isTitle) { el.ti = true; } }
          if (descr && !text) { el.alt = descr; }
          out.push(el);
          continue;
        }
        if (name === "pic") {
          var pph = path(n, "nvPicPr/nvPr/ph");
          if (pph && skipPh) { continue; }
          var pxf = xfrmOf(kid(n, "spPr"));
          if (!pxf && pph) {
            var ptype = attr(pph, "type") || "body", pidx = attr(pph, "idx");
            var inh = [layoutPh ? findPh(layoutPh, ptype, pidx, false) : null, findPh(masterPh, ptype, pidx, true)];
            for (var q = 0; q < inh.length && !pxf; q++) { if (inh[q]) { pxf = xfrmOf(kid(inh[q], "spPr")); } }
          }
          if (!pxf) { continue; }
          var nvPr = path(n, "nvPicPr/nvPr");
          if (kid(nvPr, "audioFile") || kid(nvPr, "wavAudioFile")) { warn("audio"); }
          var blip = path(n, "blipFill/blip");
          var rid2 = blip && blip.getAttributeNS(RNS, "embed");
          var asset2 = rid2 && rels[rid2] && !rels[rid2].external ? await pkg.image(rels[rid2].target, warn) : null;
          var vf = kid(nvPr, "videoFile");
          if (vf) {
            var p14 = null;
            (nvPr.getElementsByTagName("*") ? Array.prototype.slice.call(nvPr.getElementsByTagName("*")) : []).forEach(function (x) { if (x.localName === "media" && !p14) { p14 = x; } });
            var relIds = [p14 && p14.getAttributeNS(RNS, "embed"), p14 && p14.getAttributeNS(RNS, "link"), vf.getAttributeNS(RNS, "link")].filter(Boolean);
            var vid = null, emb = null, tried = false;
            for (var ri = 0; ri < relIds.length && !vid && !emb && !tried; ri++) {
              var rel = rels[relIds[ri]];
              if (!rel) { continue; }
              tried = true;
              if (rel.external) {
                emb = CS.embedUrl(rel.target);
                if (!emb) { warn(/^(file:|[a-z]:\\|\\\\|\.{0,2}\/)/i.test(rel.target) || !/^https?:/i.test(rel.target) ? "localvideo" : "badlink"); }
              } else { vid = await pkg.video(rel.target, warn); }
            }
            if (vid || emb) {
              videoCount++;
              var poster = asset2 || (vid && pkg.posters[vid]) || null;
              var title = (attr(path(n, "nvPicPr/cNvPr"), "title") || descr || (emb ? CS.ct("Vídeo de {x}").replace("{x}", function () { return emb.provider; }) : CS.ct("Vídeo ") + videoCount)).slice(0, 200);
              var ve = place({ id: CS.uid("e"), kind: "video", source: vid ? "file" : "embed", media: vid, captions: null,
                url: emb ? emb.url : "", page: emb ? emb.page : "", provider: emb ? emb.provider : "", poster: poster, title: title, loop: false, required: false }, pxf, T);
              ve.rot = 0; ve.opacity = 1; delete ve.flipH; delete ve.flipV;
              out.push(ve);
              continue;
            }
          }
          if (!asset2) { continue; }
          var src = path(n, "blipFill/srcRect"), crop = null;
          if (src) {
            crop = { l: intAttr(src, "l", 0) / 100000, t: intAttr(src, "t", 0) / 100000, r: intAttr(src, "r", 0) / 100000, b: intAttr(src, "b", 0) / 100000 };
            if (crop.l + crop.r >= 0.99 || crop.t + crop.b >= 0.99) { crop = null; }
            else if (!crop.l && !crop.t && !crop.r && !crop.b) { crop = null; }
          }
          var pg = parseGeom(kid(n, "spPr"));
          var amod = path(n, "blipFill/blip/alphaModFix");
          out.push(place({ id: CS.uid("e"), kind: "image", asset: asset2, fit: "stretch", crop: crop, alt: descr, geom: pg.geom === "rect" ? undefined : pg.geom, radius: pg.radius,
            opacity: amod ? CS.clamp(intAttr(amod, "amt", 100000) / 100000, 0, 1) : 1 }, pxf, T));
          continue;
        }
        if (name === "graphicFrame") {
          var gxf = (function () {
            var x = kid(n, "xfrm"); if (!x) { return null; }
            var off = kid(x, "off"), ext = kid(x, "ext");
            return off && ext ? { x: intAttr(off, "x", 0), y: intAttr(off, "y", 0), w: intAttr(ext, "cx", 0), h: intAttr(ext, "cy", 0) } : null;
          })();
          var gd = path(n, "graphic/graphicData");
          var tbl = kid(gd, "tbl");
          if (tbl && gxf) {
            var cols = kids(kid(tbl, "tblGrid"), "gridCol").map(function (c) { return intAttr(c, "w", 0); });
            var yy = gxf.y, tid = CS.uid("t"), hdr = /^(1|true)$/.test(attr(kid(tbl, "tblPr"), "firstRow") || "") ? 1 : 0;
            var rowsEl = kids(tbl, "tr"), rowH = rowsEl.map(function (tr) { return intAttr(tr, "h", 370840); });
            rowsEl.forEach(function (tr, ri) {
              var rh = rowH[ri], xx = gxf.x, ci = 0;
              kids(tr, "tc").forEach(function (tc) {
                var span = intAttr(tc, "gridSpan", 1), cw = 0;
                for (var s2 = 0; s2 < span; s2++) { cw += cols[ci + s2] || 0; }
                var merged = attr(tc, "hMerge") === "1" || attr(tc, "vMerge") === "1";
                if (!merged) {
                  var tcPr = kid(tc, "tcPr");
                  var cf = parseFill(tcPr, cx_);
                  var ct = parseText(kid(tc, "txBody"), { bodyPrs: [], lstStyles: [defaultTextStyle].filter(Boolean) }, cx_, null, false, rels);
                  var rspan = intAttr(tc, "rowSpan", 1), ch = 0;
                  for (var r2 = 0; r2 < rspan; r2++) { ch += rowH[ri + r2] || 0; }
                  var cell = place({ id: CS.uid("e"), kind: "shape", geom: "rect", fill: cf && cf.type !== "blip" ? cf : null, opacity: 1,
                    stroke: { color: "#bfbfbf", alpha: 1, width: Math.max(0.5, 12700 * k) }, text: "", style: CS.textStyle(), inset: { l: 7, t: 3.6, r: 7, b: 3.6 } },
                    { x: xx, y: yy, w: cw, h: ch || rh }, T);
                  if (ct) { textElement(cell, ct); }
                  cell.tc = { t: tid, r: ri, c: ci }; if (rspan > 1) { cell.tc.rs = rspan; } if (span > 1) { cell.tc.cs = span; } if (hdr && ri === 0) { cell.tc.h = 1; }
                  out.push(cell);
                }
                xx += cw; ci += span;
              });
              yy += rh;
            });
          } else if (kid(gd, "oleObj") || (gd && /ole/i.test(attr(gd, "uri") || ""))) {
            warn("ole");
          } else if (!(gxf && await drawChart(gd, gxf, rels, cx_, T, out))) {
            warn("chart"); chartsSkipped++;
          } else { chartsDrawn++; }
          continue;
        }
      }
      apunta(rid0, r0, out);
    }

    async function backgroundOf(docs, master) {
      for (var i = 0; i < docs.length; i++) {
        var d = docs[i];
        var bg = path(d.doc, "cSld/bg");
        if (!bg) { continue; }
        var bgPr = kid(bg, "bgPr");
        if (bgPr) {
          var f = parseFill(bgPr, master.ctx);
          if (f && f.type === "blip") {
            var blip = path(f.node, "blip");
            var rid = blip && blip.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "embed");
            var rels = await pkg.rels(d.path);
            var a = rid && rels[rid] ? await pkg.image(rels[rid].target, warn) : null;
            if (a) { return { color: "#ffffff", asset: a }; }
            continue;
          }
          if (f && f.type === "grad") { return { color: f.stops[0].color, grad: f }; }
          if (f && f.type === "solid") { return { color: f.color }; }
          if (f === null) { return { color: "#ffffff" }; }
        }
        var ref = kid(bg, "bgRef");
        if (ref) { var c = master.ctx.color(ref); if (c) { return { color: c.color }; } }
      }
      return { color: "#" + master.ctx.scheme("bg1") };
    }

    var ident = function (b) { return b; };
    var sinLeer = [], rotas = [], crudo = [];
    var warnings = [], anim = mode !== "design" && CS.PptxAnim ? CS.PptxAnim.resumen() : null;
    await CS.loadFonts([]);
    for (var si = 0; si < slidePaths.length; si++) {
      onProgress(si / slidePaths.length, "Leyendo diapositiva " + (si + 1) + " de " + slidePaths.length + "…");
      var sp = slidePaths[si];
      var sdoc = await pkg.read(sp);
      if (!sdoc) { sinLeer.push(si + 1); var hueco = CS.newContentSlide("#ffffff"); if (mode === "design") { hueco.imp = false; } project.slides.push(hueco); continue; }
      if (pkg.roto[sp]) { rotas.push(si + 1); }
      var srels = await pkg.rels(sp);
      var lr = Object.keys(srels).map(function (id) { return srels[id]; }).filter(function (r) { return r.type === "slideLayout"; })[0];
      var ldoc = lr ? await pkg.read(lr.target) : null;
      var lrels = lr ? await pkg.rels(lr.target) : {};
      var mr = Object.keys(lrels).map(function (id) { return lrels[id]; }).filter(function (r) { return r.type === "slideMaster"; })[0];
      var master = await loadMaster(mr ? mr.target : "ppt/slideMasters/slideMaster1.xml");
      var layoutPh = ldoc ? placeholders(ldoc) : [];
      var masterPh = master.doc ? placeholders(master.doc) : [];

      var docs = [{ doc: sdoc, path: sp }];
      if (ldoc) { docs.push({ doc: ldoc, path: lr.target }); }
      if (master.doc) { docs.push({ doc: master.doc, path: master.path }); }
      var bg = await backgroundOf(docs, master);

      var decor = [];
      var showMaster = attr(sdoc, "showMasterSp") !== "0" && (!ldoc || attr(ldoc, "showMasterSp") !== "0");
      if (showMaster && master.doc) { await walkTree(path(master.doc, "cSld/spTree"), { path: master.path }, master, null, masterPh, ident, decor, true); }
      if (ldoc) { await walkTree(path(ldoc, "cSld/spTree"), { path: lr.target }, master, null, masterPh, ident, decor, true); }
      var own = [];
      chartsDrawn = 0; chartsSkipped = 0; chartTexts = [];
      regs = mode !== "design" && CS.PptxAnim ? Object.create(null) : null;
      await walkTree(path(sdoc, "cSld/spTree"), { path: sp }, master, layoutPh, masterPh, ident, own, false); var regs1 = regs; regs = null;

      await CS.loadFonts(Object.keys(fontsUsed)); ensanchar();
      var slide = CS.newContentSlide(bg.color);
      if (mode === "design") {
        var tmp = { type: "content", bg: { color: bg.color, asset: bg.asset || null }, elements: (bg.grad ? [gradRect(bg.grad)] : []).concat(decor, own.filter(function (e) { return e.kind !== "video"; })) };
        var flat = await flatten(tmp);
        slide.bg = { color: "#ffffff", asset: flat };
        slide.imp = true;
        var PT = CurioseaScorm.pageText, tiE = own.filter(function (e) { return e.ti; })[0];
        var bks = CS.A11y.titled(CS.A11y.elsBlocks(CS.A11y.readOrder({ elements: own.filter(function (e) { return e.kind !== "image" && e.kind !== "video" && !chartIds.has(e.id); }) })), tiE ? CS.plainText(tiE) : "");
        slide.alt = (PT.write(bks) + (chartTexts.length ? "\n" + chartTexts.join("\n") : "")).trim().slice(0, 20000);
        var dt = CS.A11y ? CS.A11y.detectPptx(sdoc, { skipCharts: chartsSkipped && !chartsDrawn }) : null;
        if (CS.A11y) { CS.A11y.applyDetected(slide, dt); }
        var lk = [];
        own.forEach(function (e) { lk = lk.concat(CS.Render.linkRects(e)); });
        if (lk.length) { slide.links = PT.anchor(bks, lk, chartTexts.length); }
        slide.elements = own.filter(function (e) { return e.kind === "video"; });
      } else {
        if (decor.length || bg.grad) {
          var tmp2 = { type: "content", bg: { color: bg.color, asset: bg.asset || null }, elements: (bg.grad ? [gradRect(bg.grad)] : []).concat(decor) };
          slide.bg = { color: bg.color, asset: await flatten(tmp2) };
        } else {
          slide.bg = { color: bg.color, asset: bg.asset || null };
        }
        slide.elements = own; crudo.push({ s: slide, base: { color: bg.color, asset: bg.asset || null }, grad: bg.grad || null, decor: decor });
        slide.imp = false;
        if (CS.A11y && slide.bg.asset) { CS.A11y.applyDetected(slide, "t"); }
      }
      project.slides.push(slide);
      if (regs1) { CS.PptxAnim.aplica(slide, CS.PptxAnim.leer(sdoc), regs1, project.slides.length, anim); }
    }

    function gradRect(g) { return { id: CS.uid("e"), kind: "shape", geom: "rect", x: 0, y: 0, w: W, h: H, fill: g, stroke: null, opacity: 1, text: "", style: CS.textStyle() }; }
    async function flatten(tmp) {
      await CS.ensureImages(tmp, "aplanar");
      var canvas = CS.Render.toCanvas(tmp, project, 1600);
      CS.unpin("aplanar");
      var enc = await CS.Render.encode(canvas);
      canvas.width = canvas.height = 0;
      return enc.blob ? await CS.addAsset(enc.blob, null, { trusted: true }) : null;
    }

    var plantilla = null; if (mode !== "design" && CS.Tpl && CS.Tpl.Import) { plantilla = await CS.Tpl.Import.buscar(crudo, project); if (plantilla) { plantilla.aplanar = flatten; plantilla.gradRect = gradRect; } }
    var used = CS.usedAssets(project); if (plantilla) { CS.Tpl.Import.recursos(plantilla).forEach(function (id) { used.add(id); }); }
    Array.from(CS.assets.keys()).forEach(function (id) { if (!used.has(id)) { CS.removeAsset(id); } });
    var usedM = CS.usedMedia(project);
    Array.from(CS.media.keys()).forEach(function (id) { if (!usedM.has(id)) { CS.media.delete(id); } });

    if (sinLeer.length === slidePaths.length) { throw friendly("El archivo .pptx está dañado o no es válido."); }
    if (rotas.length) { warnings.push("Diapositivas dañadas en el PowerPoint: " + rotas.join(", ") + ". Ha entrado lo que se ha podido leer, todo a la vista: compáralas con el original."); }
    if (sinLeer.length) { warnings.push("Diapositivas que no se han podido leer: " + sinLeer.join(", ") + ". Su sitio queda vacío."); }
    onProgress(1, "Listo: " + project.slides.length + (project.slides.length === 1 ? " diapositiva." : " diapositivas."));
    if (warnCounts.chart) { warnings.push(warnCounts.chart + (warnCounts.chart === 1 ? " gráfico o SmartArt no se ha podido mostrar (solo se dibujan los gráficos de columnas y de barras): no se ve en la diapositiva. Añádelo como imagen si lo necesitas." : " gráficos o SmartArt no se han podido mostrar (solo se dibujan los gráficos de columnas y de barras): no se ven en la diapositiva. Añádelos como imagen si los necesitas.")); }
    if (warnCounts.ole) { warnings.push(warnCounts.ole + (warnCounts.ole === 1 ? " objeto incrustado no se ha podido importar." : " objetos incrustados no se han podido importar.")); }
    if (warnCounts.pix) { warnings.push(warnCounts.pix + (warnCounts.pix === 1 ? " imagen demasiado grande (más de " : " imágenes demasiado grandes (más de ") + CS.LIMITS.MAX_IMG_MP + (warnCounts.pix === 1 ? " megapíxeles) se ha omitido." : " megapíxeles) se han omitido.")); }
    if (warnCounts.img) { warnings.push(warnCounts.img + (warnCounts.img === 1 ? " imagen dañada o en un formato no compatible (EMF, WMF o TIFF) se ha omitido." : " imágenes dañadas o en un formato no compatible (EMF, WMF o TIFF) se han omitido.")); }
    if (warnCounts.audio) { warnings.push(warnCounts.audio + (warnCounts.audio === 1 ? " audio no se incluye." : " audios no se incluyen.")); }
    if (warnCounts.oldvideo) { warnings.push(warnCounts.oldvideo + (warnCounts.oldvideo === 1 ? " vídeo en un formato que este navegador no reproduce (por ejemplo .wmv, .avi o algunos .mov) se ha dejado como imagen. Conviértelo a MP4 (H.264) y añádelo con el botón «Vídeo»." : " vídeos en un formato que este navegador no reproduce (por ejemplo .wmv, .avi o algunos .mov) se han dejado como imagen. Conviértelos a MP4 (H.264) y añádelos con el botón «Vídeo».")); }
    if (warnCounts.bigvideo) { warnings.push(warnCounts.bigvideo + (warnCounts.bigvideo === 1 ? " vídeo de más de " : " vídeos de más de ") + CS.LIMITS.VIDEO_MB + (warnCounts.bigvideo === 1 ? " MB se ha dejado como imagen." : " MB se han dejado como imagen.")); }
    if (warnCounts.coursevideo) { warnings.push(warnCounts.coursevideo + (warnCounts.coursevideo === 1 ? " vídeo no cabe en el límite de " : " vídeos no caben en el límite de ") + CS.LIMITS.COURSE_VIDEO_MB + (warnCounts.coursevideo === 1 ? " MB de vídeo por curso y se ha dejado como imagen. Puedes enlazarlo desde YouTube o Vimeo." : " MB de vídeo por curso y se han dejado como imagen. Puedes enlazarlos desde YouTube o Vimeo.")); }
    if (warnCounts.missingvideo) { warnings.push(warnCounts.missingvideo + (warnCounts.missingvideo === 1 ? " vídeo no estaba dentro del archivo y se ha dejado como imagen." : " vídeos no estaban dentro del archivo y se han dejado como imagen.")); }
    if (warnCounts.localvideo) { warnings.push(warnCounts.localvideo + (warnCounts.localvideo === 1 ? " vídeo estaba vinculado a un archivo del ordenador donde se hizo la presentación (no va dentro del .pptx). Se ha dejado su portada: añade el vídeo con el botón «Vídeo»." : " vídeos estaban vinculados a un archivo del ordenador donde se hizo la presentación (no van dentro del .pptx). Se han dejado sus portadas: añade los vídeos con el botón «Vídeo».")); }
    if (warnCounts.badlink) { warnings.push(warnCounts.badlink + (warnCounts.badlink === 1 ? " vídeo en línea de un servicio distinto de YouTube o Vimeo se ha dejado como imagen." : " vídeos en línea de un servicio distinto de YouTube o Vimeo se han dejado como imagen.")); }
    if (warnCounts.badtextlink) { warnings.push(warnCounts.badtextlink + (warnCounts.badtextlink === 1 ? " enlace de texto con una dirección no segura (no http/https) se ha quitado." : " enlaces de texto con una dirección no segura (no http/https) se han quitado.")); }
    if (warnCounts.geom) { warnings.push("Algunas formas especiales se han aproximado a rectángulos."); }
    return { project: project, warnings: warnings, fonts: Object.keys(fontsUsed), plantilla: plantilla, anim: anim };
  };
})();
