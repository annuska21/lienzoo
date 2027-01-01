(function () {
  "use strict";
  var CS = window.CS;

  CS.PROJECT_VERSION = 29;
  CS.usesV5 = function (project) {
    var tf = project.theme && project.theme.fondo;
    return project.slides.some(function (s) { return s.type === "decision"; }) || !!(tf && (tf.asset || tf.preset)) || project.slides.some(function (s) { return (s.type === "content" && s.bg && s.bg.mode === "course") || s.type === "layout" && s.bg && (s.bg.mode === "none" || !!s.bg.preset || (s.bg.mode === "course" && !!(s.bg.color || s.bg.asset))); });
  };
  CS.usesV7 = function (project) {
    return project.pretest === true || project.resume === "go" || (project.progressBar && project.progressBar !== "pct") || project.slides.some(function (s) { return s.type === "index"; }) || (project.sections || []).some(function (x) { return x.noSkip || x.icon; }) ||
      project.slides.some(function (s) { return s.type === "ptintro" || s.type === "itin" || (s.type === "question" && (s.pt || s.pt0 || s.ev)); });
  };
  function usesV14(project) {
    var optRt = function (x) { return x && Array.isArray(x.options) && x.options.some(function (o) { return o && o.textRt; }); };
    return /"(title|dtitle|lead|prompt|fbOk|fbKo)Rt":\[/.test(JSON.stringify(project.slides)) || project.slides.some(function (s) { return optRt(s) || (s.cells || []).some(optRt); }) || project.a11yReq === false || project.entry === "normal" || project.entry === "a11y" || project.mobileVertical === false || project.ptAfterCover === true || project.slides.some(function (s) { return !!(s.desc || s.textOnly || s.det); }) || /"(dec|transcript)":/.test(JSON.stringify(project.slides));
  }
  function usesV141G(project) {
    return project.slides.some(function (s) { return (s.cells || []).some(function (c) { return c && c.kind === "hotspots" && (c.points || []).some(function (p) {
      var b = p.blocks || [], nt = b.filter(function (x) { return x.t === "text"; }).length, ni = b.filter(function (x) { return x.t === "image"; }).length;
      return nt > 1 || ni > 1 || b.some(function (x) { return x.t !== "text" && x.t !== "image"; }) || (nt === 1 && ni === 1 && b[0].t !== "text");
    }); }); });
  }
  function usesV151B(project) {
    return project.slides.some(function (s) { return s.type === "layout" && (!!s.mg || !!(s.bg && CS.fondoIll(s.bg.preset)) || (s.cells || []).some(function (c) { return c && c.kind === "text" && !!c.box; })); });
  }
  function usesV151C(project) {
    return (CS.Banco && CS.Banco.credits(project).length > 0) || /"bank":\{"t":"[pfi]"/.test(JSON.stringify(project.slides)) || project.slides.some(function (s) { return s.type === "layout" && (s.cells || []).some(function (c) { return c && c.kind === "image" && (!!c.focus || !!c.zoom || !!c.bank); }); });
  }
  function usesV151D(project) { return project.slides.some(function (s) { return s.type === "layout" && (s.cells || []).some(function (c) { return c && (c.kind === "audio" || c.kind === "file"); }); }); }
  function usesV17D(project) {
    return project.slides.some(function (s) { return s.type === "cover" || s.cover === true || (s.type === "result" && (!!s.d || s.hide === true)) || (s.type === "question" && !!s.qd) || (s.type === "index" && s.fixed === true && s.hide === true); }) ||
      !!project.duration || !!project.ixDesign || project.ixSeen === false;
  }
  function usesV18D(project) { return CS.Quiz.on(project) && (project.eqv === 2 || project.slides.some(function (s) { return s.fin === true || (s.type === "result" && (!!s.d || s.hide === true)); })); }
  function usesV18E(project) {
    return project.lmsInter === true || (CS.Banco && CS.Banco.usesPhotos && CS.Banco.usesPhotos(project)) ||
      project.slides.some(function (s) { return s.type === "question" && (s.qtype === "cloze" || s.qtype === "match") && s.part === true; });
  }
  function usesV141(project) { return project.fixedIndex === true || project.fixedIndexManual === true || project.slides.some(function (s) { return s.type === "index" && s.fixed === true; }); }
  CS.usesV8 = function (project) { return project.slides.some(function (s) { return CS.decIdx(s) >= 0 || (s.type === "layout" && (s.cells || []).some(function (c) { return c && c.kind === "steps"; })); }) || /"[a-z]*Rt":\[/.test(JSON.stringify(project.slides)); };
  CS.usesV4 = function (project) {
    return project.menu === false || project.slides.some(function (s) {
      return !!s.name || (s.type === "result" && !!s.credit) || (s.type === "layout" && (s.cells || []).some(function (c) { return c && ((c.kind === "card" && [c.front, c.back].some(function (fc) { return fc && (fc.mode || fc.color2 || fc.opacity != null || fc.size || fc.align); })) || (c.kind === "infographic" && (c.animType || c.animSec != null))); }));
    });
  };
  CS.usesV3 = function (project) {
    if (project.sections && project.sections.length) { return true; }
    return project.slides.some(function (s) { return (s.type === "question" && s.graded === false) || (s.type === "layout" && (s.cells || []).some(function (c) { return c && c.kind === "quiz" && c.graded === false; })); });
  };
  function triesIn(q, s) { var n = Math.round(CS.num(s && s.tries, 1, 10, 2)); if (n !== 2) { q.tries = n; } }
  function legacyPoints(data) {
    (data.slides || []).forEach(function (s) { (s.cells || []).forEach(function (c) { if (c && c.kind === "hotspots") { (c.points || []).forEach(function (p) {
      var b = p.blocks || [], t = b.filter(function (x) { return x.t === "text"; })[0], im = b.filter(function (x) { return x.t === "image"; })[0];
      if (t) { p.body = t.body; if (t.bodyRt) { p.bodyRt = t.bodyRt; } } else { p.body = ""; }
      p.asset = im ? im.asset : null; p.alt = im ? im.alt || "" : ""; if (im && im.dec) { p.dec = true; }
    }); } }); });
  }
  function friendly(msg) { var e = new Error(msg); e.friendly = msg; return e; }
  CS.projectParts = async function (project) {
    if (CS.EdIdiomas) { project = CS.EdIdiomas.canon(project); }
    var files = [], zip = { file: function (name, blob) { files.push({ name: name, blob: blob }); } };
    var used = CS.usedAssets(project), manifest = {};
    used.forEach(function (id) {
      var a = CS.assets.get(id);
      if (!a) { return; }
      var name = "assets/" + id.replace(/[^a-z0-9]/gi, "") + "." + CS.extOf(a.type);
      manifest[id] = name;
      zip.file(name, a.blob, { binary: true, compression: "STORE" });
    });
    var mediaManifest = {};
    CS.usedMedia(project).forEach(function (id) {
      var m = CS.media.get(id);
      if (!m) { return; }
      var name = "media/" + id.replace(/[^a-z0-9]/gi, "") + "." + CS.extOfMedia(m.type);
      mediaManifest[id] = name;
      zip.file(name, m.blob, { binary: true, compression: "STORE" });
    });
    var data = JSON.parse(JSON.stringify(project));
    data.assets = manifest;
    data.cardDesign = 2;
    data.shufAns = 1;
    CS.projectPointBlocks(data); legacyPoints(data);
    var cr = CS.Banco ? CS.Banco.credits(project) : [];
    if (cr.length) { data.credits = {}; cr.forEach(function (x) { if (manifest[x.id]) { data.credits[x.id] = x.c; } }); } else { delete data.credits; }
    var hasUf = CS.UFonts ? CS.UFonts.save(project, zip, data) : false;
    var hasAn = CS.Anim ? CS.Anim.uses(project) : false;
    if (!hasAn) { delete data.animIn; delete data.animTr; }
    if (project.lmsInter !== true) { delete data.lmsInter; }
    if (!CS.Quiz.on(project)) { data.slides.forEach(function (s) { delete s.fin; }); }
    data.version = CS.Juegos && project.slides.some(CS.Juegos.is) ? 22 : usesV18E(project) ? 21 : usesV18D(project) ? 20 : CS.freeImgUses(project) ? 19 : hasAn ? 18 : hasUf ? 17 : usesV17D(project) ? 16 : usesV151D(project) ? 15 : usesV151C(project) ? 14 : usesV151B(project) ? 13 : usesV141G(data) ? 12 : usesV141(project) ? 11 : usesV14(project) ? 10 : project.flow === "vertical" ? 9 : CS.usesV8(project) ? 8 : CS.usesV7(project) ? 7 : 6;
    if (project.flow !== "vertical") { delete data.flow; }
    if (!(data.sections && data.sections.length)) { delete data.sections; }
    data.media = mediaManifest;
    if (CS.Idiomas && CS.Idiomas.toSave(project, data, manifest, mediaManifest)) { data.version = Math.max(data.version, 23); }
    if (CS.Conversa && project.slides.some(CS.Conversa.is)) { data.version = 25; }
    if (CS.Narracion && project.slides.some(function (x) { return CS.Narracion.has(x) || !!CS.Narracion.avCell(x) || (x.cells || []).some(function (c) { return c && c.anim && c.anim.d && [300, 600, 1000].indexOf(c.anim.d) < 0; }); })) { data.version = 26; }
    if (CS.Tpl && CS.Tpl.has(project)) { data.version = Math.max(data.version, 24); } else { delete data.tpl; data.slides.forEach(function (s) { delete s.tpl; delete s.tno; }); }
    if (CS.Conversa) { data.slides.forEach(function (s) { if (CS.Conversa.is(s)) { CS.Conversa.limpiaTmp(s); } }); if (project.slides.some(CS.Conversa.conVideo)) { data.version = 27; } }
    if (CS.Historia && project.slides.some(CS.Historia.is)) { data.version = 28; }
    if ((CS.Capas && CS.Capas.uses(project)) || (CS.Anim && CS.Anim.usesNew(project))) { data.version = 29; }
    data.savedAt = new Date().toISOString();
    return { files: files, data: data, json: JSON.stringify(data).replace(CS.ISO_MARKS, "") };
  };
  CS.saveProject = async function (project) {
    var parts = await CS.projectParts(project), zip = new window.JSZip();
    parts.files.forEach(function (f) { zip.file(f.name, f.blob, { binary: true, compression: "STORE" }); });
    zip.file("project.json", parts.json);
    zip.file("LEEME.txt", "Proyecto de Lienzoo (https://lienzoo.app/).\nÁbrelo en Lienzoo con «abre un proyecto».\n");
    return zip.generateAsync({ type: "blob", mimeType: "application/zip", compression: "DEFLATE", compressionOptions: { level: 6 } });
  };

  var GEOMS = ["rect", "round", "ellipse", "triangle", "rtTriangle", "diamond", "homePlate", "chevron", "line"];
  function cleanFill(f) {
    if (!f || typeof f !== "object") { return null; }
    if (f.type === "grad" && Array.isArray(f.stops)) {
      var stops = f.stops.slice(0, 10).map(function (s) { return { pos: CS.num(s && s.pos, 0, 1, 0), color: CS.color(s && s.color, "#ffffff"), alpha: CS.num(s && s.alpha, 0, 1, 1) }; });
      return stops.length ? { type: "grad", angle: CS.num(f.angle, -360, 360, 0), stops: stops } : null;
    }
    var c = CS.color(f.color, null);
    return c ? { type: "solid", color: c, alpha: CS.num(f.alpha, 0, 1, 1) } : null;
  }
  function cleanRun(r) {
    r = r || {};
    var o = { text: CS.str(r.text, 5000), font: CS.str(r.font, 60).replace(/[^\w \-]/g, "") || "Manrope", size: CS.num(r.size, 1, 300, 18),
      color: CS.color(r.color, "#141414"), bold: !!r.bold, italic: !!r.italic };
    var lk = r.link && CS.safeLink(r.link);
    if (lk) { o.link = lk; }
    return o;
  }
  function pick(map, k) {
    if (typeof k !== "string" || !Object.prototype.hasOwnProperty.call(map, k)) { return null; }
    return typeof map[k] === "string" ? map[k] : null;
  }
  function inUnit(v) { return typeof v === "number" && isFinite(v) && v >= 0 && v <= 1; }
  function freeImgAdjust(base, e) {
    if (typeof e.shape === "string" && ["round", "circle", "frame"].indexOf(e.shape) >= 0) { base.shape = e.shape; }
    var f = e.focus;
    if (f && typeof f === "object" && !Array.isArray(f) && inUnit(f.x) && inUnit(f.y)) { base.focus = { x: Math.round(f.x * 100) / 100, y: Math.round(f.y * 100) / 100 }; }
    if (typeof e.zoom === "number" && isFinite(e.zoom) && e.zoom > 1 && e.zoom <= 3) { base.zoom = Math.round(e.zoom * 100) / 100; }
  }
  CS.freeImgUses = function (project) {
    return project.slides.some(function (s) { return s.type === "content" && (s.elements || []).some(function (e) { return e && e.kind === "image" && (!!e.shape || !!e.focus || !!e.zoom); }); });
  };
  function cleanEl(e, W, H, assetMap, mediaMap, ver) {
    if (!e || typeof e !== "object") { return null; }
    var base = { id: CS.uid("e"), x: CS.num(e.x, -W * 2, W * 3, 0), y: CS.num(e.y, -H * 2, H * 3, 0), w: CS.num(e.w, 1, W * 4, 100), h: CS.num(e.h, 1, H * 4, 60),
      rot: CS.num(e.rot, -360, 360, 0), opacity: CS.num(e.opacity, 0, 1, 1) };
    if (e.flipH) { base.flipH = true; }
    var elLink = e.link && CS.safeLink(e.link);
    if (elLink && e.kind !== "video") { base.link = elLink; }
    if (e.flipV) { base.flipV = true; }
    if (e.kind === "video") {
      base.kind = "video";
      base.rot = 0; base.opacity = 1; delete base.flipH; delete base.flipV;
      base.title = CS.str(e.title, 200) || "Vídeo";
      if (typeof e.transcript === "string" && e.transcript.trim()) { base.transcript = CS.str(e.transcript, 20000); }
      base.loop = !!e.loop;
      base.poster = pick(assetMap, e.poster);
      if (e.source === "embed") {
        var emb = CS.embedUrl(e.page || e.url);
        if (!emb) { return null; }
        base.source = "embed"; base.url = emb.url; base.page = emb.page; base.provider = emb.provider; base.media = null; base.captions = null; base.required = false;
        return base;
      }
      var mv = pick(mediaMap, e.media);
      if (!mv || CS.media.get(mv).type === "text/vtt") { return null; }
      base.source = "file"; base.media = mv; base.url = ""; base.page = ""; base.provider = ""; base.required = !!e.required;
      var cap = pick(mediaMap, e.captions);
      base.captions = cap && CS.media.get(cap).type === "text/vtt" ? cap : null;
      var bvx = CS.VideoIx && CS.VideoIx.clean(e.vx); if (bvx) { base.vx = bvx; } var bvd = CS.VideoIx && CS.VideoIx.cleanDur(e.vxDur); if (bvd) { base.vxDur = bvd; }
      return base;
    }
    if (e.kind === "image") {
      var a = pick(assetMap, e.asset);
      if (!a) { return null; }
      base.kind = "image"; base.asset = a; base.alt = CS.str(e.alt, 500); if (e.dec === true) { base.dec = true; }
      var bki = CS.Banco && CS.Banco.cleanIconBank(e.bank); if (bki) { base.bank = bki; }
      base.fit = ["stretch", "contain", "cover"].indexOf(e.fit) >= 0 ? e.fit : "stretch";
      if (e.crop && typeof e.crop === "object") { base.crop = { l: CS.num(e.crop.l, 0, 0.98, 0), t: CS.num(e.crop.t, 0, 0.98, 0), r: CS.num(e.crop.r, 0, 0.98, 0), b: CS.num(e.crop.b, 0, 0.98, 0) }; }
      if (GEOMS.indexOf(e.geom) > 0) { base.geom = e.geom; base.radius = CS.num(e.radius, 0, 0.5, 0.12); }
      if (ver >= 19) { freeImgAdjust(base, e); }
      return base;
    }
    base.kind = "shape";
    base.geom = GEOMS.indexOf(e.geom) >= 0 ? e.geom : "rect";
    base.radius = CS.num(e.radius, 0, 0.5, 0.12);
    base.fill = cleanFill(e.fill);
    base.stroke = e.stroke && CS.color(e.stroke.color, null) ? { color: CS.color(e.stroke.color, "#000000"), alpha: CS.num(e.stroke.alpha, 0, 1, 1), width: CS.num(e.stroke.width, 0.25, 50, 1) } : null;
    base.text = CS.str(e.text, 10000);
    if (!e.paras) { rtIn(base, e, "text", 10000); }
    base.style = CS.textStyle(e.style);
    var ins = e.inset || {};
    base.inset = { l: CS.num(ins.l, 0, 200, 8), t: CS.num(ins.t, 0, 200, 6), r: CS.num(ins.r, 0, 200, 8), b: CS.num(ins.b, 0, 200, 6) };
    if (e.wrap === false) { base.wrap = false; }
    if (e.fontScale) { base.fontScale = CS.num(e.fontScale, 0.2, 1, 1); }
    if (e.alt) { base.alt = CS.str(e.alt, 500); }
    if (e.ti === true) { base.ti = true; }
    if (e.tc && typeof e.tc === "object" && typeof e.tc.t === "string" && /^[a-z0-9]{1,20}$/i.test(e.tc.t)) { base.tc = { t: e.tc.t, r: Math.floor(CS.num(e.tc.r, 0, 199, 0)), c: Math.floor(CS.num(e.tc.c, 0, 29, 0)) }; ["rs", "cs"].forEach(function (k) { var v = Math.floor(CS.num(e.tc[k], 1, 30, 1)); if (v > 1) { base.tc[k] = v; } }); if (e.tc.h === 1) { base.tc.h = 1; } }
    if (Array.isArray(e.paras) && e.paras.length) {
      base.paras = e.paras.slice(0, 500).map(function (p) {
        p = p || {};
        var o = { align: ["left", "center", "right", "justify"].indexOf(p.align) >= 0 ? p.align : "left",
          runs: (Array.isArray(p.runs) ? p.runs : []).slice(0, 200).map(cleanRun) };
        if (p.bullet) { o.bullet = CS.str(p.bullet, 4); if (p.lv) { o.lv = Math.floor(CS.num(p.lv, 0, 5, 0)); } }
        if (p.bulletColor) { o.bulletColor = CS.color(p.bulletColor, "#141414"); }
        ["indent", "spcBef", "spcAft"].forEach(function (k) { if (p[k]) { o[k] = CS.num(p[k], 0, 500, 0); } });
        if (p.lnSpc) { o.lnSpc = CS.num(p.lnSpc, 0.5, 3, 1); }
        return o;
      });
    }
    return base;
  }
  function txt(v, max) { return CS.str(v, max).replace(/\u0000/g, ""); }
  function rtIn(dst, src, key, max) {
    var raw = src && typeof src === "object" ? src[key + "Rt"] : null;
    var r = raw == null ? null : window.CurioseaScorm.RT.get({ t: dst[key], tRt: raw }, "t", max);
    if (r) { dst[key + "Rt"] = r; }
    return dst;
  }
  function rtTi(dst, src, key, max) {
    var raw = src && typeof src === "object" ? src[key + "Rt"] : null;
    var r = raw == null ? null : window.CurioseaScorm.RT.tget({ t: dst[key], tRt: raw }, "t", max);
    if (r) { dst[key + "Rt"] = r; }
    return dst;
  }
  function rtOp(dst, src, key, max) {
    var raw = src && typeof src === "object" ? src[key + "Rt"] : null;
    var r = raw == null ? null : window.CurioseaScorm.RT.oget({ t: dst[key], tRt: raw }, "t", max);
    if (r) { dst[key + "Rt"] = r; }
    return dst;
  }
  function cleanBlock(b, assetMap, mediaMap) {
    if (!b || typeof b !== "object" || CS.BLOCK_TYPES.indexOf(b.t) < 0) { return null; }
    var o = CS.newBlock(b.t);
    if (b.t === "text") { o.body = txt(b.body, 3000); rtIn(o, b, "body", 3000); return o; }
    if (b.t === "image") { o.asset = pick(assetMap, b.asset); o.alt = txt(b.alt, 500); if (b.dec === true) { o.dec = true; } var bkb = CS.Banco && CS.Banco.cleanIconBank(b.bank); if (bkb) { o.bank = bkb; } return o; }
    if (b.t === "link") { o.text = txt(b.text, 200); o.url = (b.url && CS.safeLink(b.url)) || ""; return o; }
    var v = cleanCell({ kind: "video", title: b.title, loop: false, poster: b.poster, transcript: b.transcript, source: b.source, page: b.page, url: b.url, media: b.media, captions: b.captions }, assetMap, mediaMap);
    if (!v) { return null; }
    ["source", "media", "captions", "url", "page", "provider", "poster", "title", "transcript"].forEach(function (k) { if (v[k] !== undefined) { o[k] = v[k]; } });
    return o;
  }
  var Img_POS = ["top", "left", "right", "bg"];
  function cleanCell(e, assetMap, mediaMap, animOk, ver) {
    var pk = function (k) { return pick(assetMap, k); };
    if (!e || typeof e !== "object" || CS.ELEMENT_KINDS.indexOf(e.kind) < 0) { return null; }
    var o = { id: CS.uid("e"), kind: e.kind, bg: CS.color(e.bg, null), color: CS.color(e.color, null) };
    if (o.bg && CS.THEME_TOKENS.indexOf(e.bgT) >= 0) { o.bgT = e.bgT; }
    if (animOk === true && CS.Anim) { var an = CS.Anim.clean(e.anim); if (an) { o.anim = an; } }
    if (typeof e.ej === "string" && /^[a-z0-9]{1,16}$/.test(e.ej)) { o.ej = e.ej; }
    switch (e.kind) {
      case "text":
        o.eyebrow = txt(e.eyebrow, 120); o.title = txt(e.title, 300); o.body = txt(e.body, 5000); rtIn(o, e, "body", 5000); rtTi(o, e, "title", 300);
        o.align = e.align === "center" ? "center" : "left";
        o.valign = ["top", "middle", "bottom"].indexOf(e.valign) >= 0 ? e.valign : "middle";
        o.size = ["s", "m", "l"].indexOf(e.size) >= 0 ? e.size : "m";
        if (CS.BOX_STYLES.indexOf(e.box) >= 0) { o.box = e.box; if (CS.BOX_TONES.indexOf(e.boxc) >= 0) { o.boxc = e.boxc; } if (e.bandc === "p") { o.bandc = "p"; } }
        return o;
      case "image":
        o.asset = pick(assetMap, e.asset); o.alt = txt(e.alt, 500); o.fit = e.fit === "contain" ? "contain" : "cover"; if (e.dec === true) { o.dec = true; } buscaIn(o, e, o.asset);
        if (e.focus && typeof e.focus === "object" && isFinite(e.focus.x) && isFinite(e.focus.y)) { o.focus = { x: Math.round(CS.num(e.focus.x, 0, 1, 0.5) * 100) / 100, y: Math.round(CS.num(e.focus.y, 0, 1, 0.5) * 100) / 100 }; }
        if (isFinite(e.zoom) && +e.zoom > 1) { o.zoom = Math.round(CS.num(e.zoom, 1, 3, 1) * 100) / 100; }
        var bk = e.bank && typeof e.bank === "object" ? e.bank : null;
        if (bk && CS.Banco && o.asset) {
          if (bk.t === "p" && CS.Banco.pers(bk.p) && CS.Banco.gesto(bk.g)) { o.bank = { t: "p", p: bk.p, g: bk.g }; if (e.flip === true) { o.flip = true; } }
          else if (bk.t === "f" && CS.fondoIll(bk.id)) { o.bank = { t: "f", id: bk.id }; }
          else if (bk.t === "b" && ver >= 21 && typeof bk.id === "string" && CS.Banco.PHOTO_ID.test(bk.id)) { o.bank = { t: "b", id: bk.id }; }
          else if (bk.t === "i" && CS.icon(bk.id)) { o.bank = { t: "i", id: bk.id }; var bc = CS.color(bk.c, null), bl = CS.color(bk.col, null); if (bc) { o.bank.c = bc; } if (bl) { o.bank.col = bl; } }
        }
        if (ver >= 26 && CS.Narracion && e.av && o.asset) { var av0 = CS.Narracion.cleanAv(e.av, pk); if (av0) { o.av = av0; o.fit = "contain"; delete o.bank; } }
        return o;
      case "imagetext":
        if (CS.Banco && CS.Banco.cleanIconBank(e.bank)) { o.bank = CS.Banco.cleanIconBank(e.bank); }
        o.asset = pick(assetMap, e.asset); o.alt = txt(e.alt, 500); if (e.dec === true) { o.dec = true; } o.title = txt(e.title, 300); o.body = txt(e.body, 3000); rtIn(o, e, "body", 3000); rtTi(o, e, "title", 300); o.pos = e.pos === "left" ? "left" : "top";
        return o;
      case "link":
        o.title = txt(e.title, 300); o.body = txt(e.body, 2000); rtIn(o, e, "body", 2000); rtTi(o, e, "title", 300); o.label = txt(e.label, 80); o.url = (e.url && CS.safeLink(e.url)) || "";
        return o;
      case "card":
        var f = e.front && typeof e.front === "object" ? e.front : {}, b = e.back && typeof e.back === "object" ? e.back : {};
        o.front = rtTi(rtIn({ title: txt(f.title, 300), body: txt(f.body, 2000) }, f, "body", 2000), f, "title", 300); o.back = rtTi(rtIn({ title: txt(b.title, 300), body: txt(b.body, 2000) }, b, "body", 2000), b, "title", 300);
        o.backBg = CS.color(e.backBg, null); o.backColor = CS.color(e.backColor, null);
        var fi = CS.Img.clean(f.img, pk), bi = CS.Img.clean(b.img, pk);
        if (fi) { o.front.img = fi; } buscaIn(o.front, f, fi);
        if (bi) { o.back.img = bi; }
        [[f, o.front], [b, o.back]].forEach(function (pr) {
          var src = pr[0], dst = pr[1];
          if (["color", "gradient", "image"].indexOf(src.mode) >= 0) { dst.mode = src.mode; }
          var c2 = CS.color(src.color2, null); if (c2) { dst.color2 = c2; }
          if (typeof src.opacity === "number" && isFinite(src.opacity)) { dst.opacity = Math.round(CS.num(src.opacity, 0, 100, 100)); }
          if (["l", "xl"].indexOf(src.size) >= 0) { dst.size = src.size; }
          if (src.align === "left" || src.align === "center") { dst.align = src.align; }
        });
        if (Img_POS.indexOf(e.imgPos) > 0) { o.imgPos = e.imgPos; }
        return o;
      case "decision":
        o.prompt = txt(e.prompt, 1000); o.sub = txt(e.sub, 200); rtIn(o, e, "prompt", 1000);
        o.options = (Array.isArray(e.options) ? e.options : []).slice(0, 4).map(function (x) { return rtOp({ id: CS.uid("o"), text: txt(x && x.text, 300), correct: !!(x && x.correct) }, x, "text", 300); });
        while (o.options.length < 2) { o.options.push({ id: CS.uid("o"), text: "", correct: false }); }
        return o;
      case "quiz":
        o.prompt = txt(e.prompt, 1000); o.fbOk = txt(e.fbOk, 1000); o.fbKo = txt(e.fbKo, 1000); rtIn(o, e, "prompt", 1000); rtIn(o, e, "fbOk", 1000); rtIn(o, e, "fbKo", 1000);
        o.options = (Array.isArray(e.options) ? e.options : []).slice(0, 6).map(function (x) { return rtOp({ id: CS.uid("o"), text: txt(x && x.text, 500), correct: !!(x && x.correct) }, x, "text", 500); });
        var seenOk = false;
        o.options.forEach(function (x) { if (x.correct && !seenOk) { seenOk = true; } else { x.correct = false; } });
        while (o.options.length < 2) { o.options.push({ id: CS.uid("o"), text: "", correct: !o.options.length }); }
        if (e.graded === false) { o.graded = false; }
        triesIn(o, e);
        return o;
      case "hotspots":
        if (CS.Banco && CS.Banco.cleanIconBank(e.bank)) { o.bank = CS.Banco.cleanIconBank(e.bank); }
        o.asset = pick(assetMap, e.asset); o.alt = txt(e.alt, 500); if (e.dec === true) { o.dec = true; } o.mustOpen = e.mustOpen === true; o.pinColor = CS.color(e.pinColor, null);
        o.points = (Array.isArray(e.points) ? e.points : []).slice(0, CS.MAX_POINTS).filter(function (p) { return p && typeof p === "object"; }).map(function (p) {
          var q = rtTi({ id: CS.uid("p"), x: Math.round(CS.num(p.x, 0, 100, 50) * 100) / 100, y: Math.round(CS.num(p.y, 0, 100, 50) * 100) / 100,
            title: txt(p.title, 200), icon: CS.iconId(p.icon), color: CS.color(p.color, null) }, p, "title", 200);
          if (Array.isArray(p.blocks)) { q.blocks = p.blocks.slice(0, CS.MAX_BLOCKS).map(function (b) { return cleanBlock(b, assetMap, mediaMap); }).filter(Boolean); }
          else {
            var old = rtIn({ body: txt(p.body, 2000) }, p, "body", 2000);
            q.body = old.body; if (old.bodyRt) { q.bodyRt = old.bodyRt; }
            q.asset = pick(assetMap, p.asset); q.alt = txt(p.alt, 500); if (p.dec === true) { q.dec = true; }
            CS.pointBlocks(q);
          }
          return q;
        });
        return o;
      case "infographic":
        o.type = window.CurioseaScorm.INFO_TYPES.indexOf(e.type) >= 0 ? e.type : "hpanels";
        o.title = txt(e.title, 200); rtTi(o, e, "title", 200); o.mustView = e.mustView === true; if (e.anim === false) { o.anim = false; }
        if (["none", "appear", "fade", "slide", "zoom"].indexOf(e.animType) >= 0) { o.animType = e.animType; }
        if (typeof e.animSec === "number" && isFinite(e.animSec)) { o.animSec = Math.round(CS.num(e.animSec, 0.2, 3, 0.5) * 10) / 10; }
        var bk = e.back && typeof e.back === "object" ? e.back : {};
        o.back = { mode: ["none", "color", "gradient", "image"].indexOf(bk.mode) >= 0 ? bk.mode : "none", color: CS.color(bk.color, null), color2: CS.color(bk.color2, null),
          asset: pick(assetMap, bk.asset), opacity: Math.round(CS.num(bk.opacity, 0, 100, 100)) };
        if (o.back.mode === "image" && !o.back.asset) { o.back.mode = "none"; }
        o.items = (Array.isArray(e.items) ? e.items : []).slice(0, CS.INFO_MAX).filter(function (it) { return it && typeof it === "object"; }).map(function (it) {
          var m = it.more && typeof it.more === "object" ? it.more : {};
          var keepT = CS.color(it.color, null) && CS.THEME_TOKENS.indexOf(it.colorT) >= 0 ? it.colorT : null;
          return (function (x) { if (keepT) { x.colorT = keepT; } return x; })(rtTi(rtIn({ id: CS.uid("i"), title: txt(it.title, 200), body: txt(it.body, 600), showIcon: it.showIcon !== false, icon: CS.iconId(it.icon) || "chevron-next", color: CS.color(it.color, null),
            more: rtTi(rtIn({ title: txt(m.title, 200), body: txt(m.body, 3000), asset: pick(assetMap, m.asset), alt: txt(m.alt, 500), dec: m.dec === true ? true : undefined }, m, "body", 3000), m, "title", 200) }, it, "body", 600), it, "title", 200));
        });
        while (o.items.length < CS.INFO_MIN) { o.items.push(CS.newInfoItem("chevron-next")); }
        return o;
      case "steps":
        o.eyebrow = txt(e.eyebrow, 80); o.title = txt(e.title, 200); o.sub = txt(e.sub, 200); rtTi(o, e, "title", 200);
        o.items = (Array.isArray(e.items) ? e.items.slice(0, 200) : []).filter(function (it) { return it && typeof it === "object"; }).slice(0, CS.STEPS_MAX).map(function (it) {
          var ic = it.icon === null ? null : CS.iconId(it.icon);
          var so = rtIn(rtIn({ id: CS.uid("i"), icon: ic, title: txt(it.title, 120), body: txt(it.body, 600), dtitle: txt(it.dtitle, 120), lead: txt(it.lead, 600), ex: txt(it.ex, 1000) }, it, "body", 600), it, "ex", 1000);
          return rtIn(rtTi(rtTi(so, it, "title", 120), it, "dtitle", 120), it, "lead", 600);
        });
        while (o.items.length < CS.STEPS_MIN) { o.items.push(CS.newStepItem(null)); }
        return o;
      case "audio": case "file":
        var fm = pick(mediaMap, e.media), ft = fm && CS.media.get(fm) ? CS.media.get(fm).type : "";
        if (e.kind === "audio") {
          o.title = txt(e.title, 200); o.transcript = typeof e.transcript === "string" ? txt(e.transcript, 20000) : ""; o.trOpen = e.trOpen === true; o.poster = pk(e.poster);
          o.dur = Math.round(CS.num(e.dur, 0, 86400, 0));
          if (fm && CS.Medios.isAudioMime(ft)) { o.media = fm; o.fname = CS.Medios.safeName(typeof e.fname === "string" ? e.fname : "audio", CS.Medios.extOf(ft)); }
          else { o.media = null; o.fname = ""; o.dur = 0; o.ph = true; }
        } else {
          o.name = txt(e.name, 200); o.desc = txt(e.desc, 200);
          if (fm && CS.Medios.isDocMime(ft)) { o.media = fm; o.ext = CS.Medios.extOf(ft); o.fname = CS.Medios.safeName(typeof e.fname === "string" ? e.fname : o.name || "archivo", o.ext); o.size = CS.media.get(fm).blob.size; }
          else { o.media = null; o.ext = ""; o.fname = ""; o.size = 0; o.ph = true; }
        }
        return o;
      case "video":
        o.title = txt(e.title, 200) || "Vídeo"; o.loop = !!e.loop; o.poster = pick(assetMap, e.poster);
        if (typeof e.transcript === "string" && e.transcript.trim()) { o.transcript = txt(e.transcript, 20000); }
        if (e.source === "embed") {
          var emb = CS.embedUrl(e.page || e.url);
          if (!emb) { return null; }
          o.source = "embed"; o.url = emb.url; o.page = emb.page; o.provider = emb.provider; o.media = null; o.captions = null; o.required = false;
          return o;
        }
        var mv = pick(mediaMap, e.media);
        if (!mv && e.ph === true && !e.media) { o.source = "file"; o.media = null; o.captions = null; o.url = ""; o.page = ""; o.provider = ""; o.required = false; o.ph = true; return o; }
        if (!mv || CS.media.get(mv).type === "text/vtt") { return null; }
        o.source = "file"; o.media = mv; o.url = ""; o.page = ""; o.provider = ""; o.required = !!e.required;
        var cap = pick(mediaMap, e.captions);
        o.captions = cap && CS.media.get(cap).type === "text/vtt" ? cap : null;
        var ovx = CS.VideoIx && CS.VideoIx.clean(e.vx); if (ovx) { o.vx = ovx; } var ovd = CS.VideoIx && CS.VideoIx.cleanDur(e.vxDur); if (ovd) { o.vxDur = ovd; }
        return o;
    }
    return null;
  }
  function cleanLayoutSlide(s, assetMap, mediaMap, animOk, ver) {
    var l = CS.layout(typeof s.layout === "string" ? s.layout : "1");
    var src = Array.isArray(s.cells) ? s.cells : [];
    var cells = [];
    for (var i = 0; i < l.n; i++) { cells.push(cleanCell(src[i], assetMap, mediaMap, animOk, ver)); }
    var bg = s.bg && typeof s.bg === "object" ? s.bg : {};
    var asset = pick(assetMap, bg.asset), bgo = { color: CS.color(bg.color, null), asset: asset };
    if (asset) { bgo.veil = CS.cleanVeil(bg.veil); }
    bgo.mode = ["course", "own", "none"].indexOf(bg.mode) >= 0 ? bg.mode : (bgo.color || asset ? "own" : "course");
    if (!asset && CS.fondo(bg.preset)) { bgo.preset = bg.preset; }
    var lo = { id: CS.uid("s"), type: "layout", layout: l.id, cells: cells, bg: bgo,
      margin: s.margin == null ? null : Math.round(CS.num(s.margin, 0, 60, 24)), radius: s.radius == null ? null : Math.round(CS.num(s.radius, 0, 40, 12)) };
    var mg = CS.cleanMg(s.mg); if (mg) { lo.mg = mg; }
    if (typeof s.ej === "string" && /^b[a-z0-9]{1,15}$/.test(s.ej)) { lo.ej = s.ej; }
    return lo;
  }
  function buscaIn(o, src, lleno) { if (!lleno && src && typeof src.busca === "string" && src.busca.trim()) { o.busca = txt(src.busca, 100).replace(/\s+/g, " ").trim(); } return o; }
  var cleanLang = "es";
  function cleanSlide(s, W, H, assetMap, mediaMap, animOk, ver) {
    if (!s || typeof s !== "object") { return null; }
    if (s.type === "layout") { return cleanLayoutSlide(s, assetMap, mediaMap, animOk, ver); }
    if (s.type === "game") { return ver >= 22 && CS.Juegos ? CS.Juegos.clean(s, function (k) { return pick(assetMap, k); }, cleanLang) : null; }
    if (s.type === "story") { return ver >= 28 && CS.Historia ? CS.Historia.clean(s, function (k) { return pick(assetMap, k); }, function (k) { return pick(mediaMap, k); }) : null; }
    if (s.type === "talk") { return ver >= 25 && CS.Conversa ? CS.Conversa.clean(s, function (k) { return pick(assetMap, k); }, function (k) { return pick(mediaMap, k); }) : null; }
    if (s.type === "question") {
      var qtype = ["single", "multiple", "truefalse", "cloze", "order", "match"].indexOf(s.qtype) >= 0 ? s.qtype : "single";
      var pq = function (k) { return pick(assetMap, k); };
      var exq = ["cloze", "order", "match"].indexOf(qtype) >= 0;
      var opts = (exq ? [] : Array.isArray(s.options) ? s.options : []).slice(0, 10).map(function (o) {
        var x = { id: CS.uid("o"), text: CS.str(o && o.text, 500), correct: !!(o && o.correct) };
        if (qtype !== "truefalse") { rtOp(x, o, "text", 500); }
        var oi = qtype !== "truefalse" && o && CS.Img.clean(o.img, pq);
        if (oi) { x.img = oi; }
        return x;
      });
      var q = { id: CS.uid("s"), type: "question", qtype: qtype, prompt: CS.str(s.prompt, 1000), options: opts, fbOk: CS.str(s.fbOk, 1000), fbKo: CS.str(s.fbKo, 1000) };
      rtIn(q, s, "prompt", 1000); rtIn(q, s, "fbOk", 1000); rtIn(q, s, "fbKo", 1000);
      ["img", "fbOkImg", "fbKoImg"].forEach(function (k) { var r = CS.Img.clean(s[k], pq); if (r) { q[k] = r; } }); buscaIn(q, s, q.img);
      if (s.graded === false) { q.graded = false; }
      if (s.noShuf === true) { q.noShuf = true; }
      if (!exq) { triesIn(q, s); }
      if (["right", "left", "top", "card"].indexOf(s.qd) >= 0) { q.qd = s.qd; }
      if (s.pt === true) { q.pt = true; } else if (s.pt0 === true) { q.pt0 = true; }
      if (typeof s.ev === "string" && /^[a-z0-9-]{1,40}$/i.test(s.ev)) { q.ev = s.ev; }
      if (exq) { CS.Ex.clean(s, q, pq); if (q.part === true && q.qtype !== "order" && !(ver >= 21)) { delete q.part; } }
      return q;
    }
    if (s.type === "decision") {
      var dop = (Array.isArray(s.options) ? s.options : []).slice(0, 4).map(function (o) { return rtOp({ id: CS.uid("o"), text: CS.str(o && o.text, 300), correct: !!(o && o.correct) }, o, "text", 300); });
      while (dop.length < 2) { dop.push({ id: CS.uid("o"), text: "", correct: false }); }
      return rtIn({ id: CS.uid("s"), type: "decision", prompt: CS.str(s.prompt, 1000), options: dop }, s, "prompt", 1000);
    }
    if (s.type === "result") {
      var res = { id: CS.uid("s"), type: "result", passTitle: CS.str(s.passTitle, 200), passMsg: CS.str(s.passMsg, 1000), failTitle: CS.str(s.failTitle, 200), failMsg: CS.str(s.failMsg, 1000), credit: CS.str(s.credit, 300) };
      ["passImg", "failImg", "endImg"].forEach(function (k) { var r = CS.Img.clean(s[k], function (x) { return pick(assetMap, x); }); if (r) { res[k] = r; } });
      res.endTitle = CS.str(s.endTitle, 200); res.endMsg = CS.str(s.endMsg, 1000);
      if (["image", "minimal", "free"].indexOf(s.d) >= 0) { res.d = s.d; }
      return res;
    }
    if (s.type === "qintro") { return { id: CS.uid("s"), type: "qintro", title: CS.str(s.title, 200), text: CS.str(s.text, 2000) }; }
    if (s.type === "ptintro") { return { id: CS.uid("s"), type: "ptintro", title: CS.str(s.title, 200), text: CS.str(s.text, 2000) }; }
    if (s.type === "itin") { return { id: CS.uid("s"), type: "itin" }; }
    if (s.type === "cover") {
      var cvo = { id: CS.uid("s"), type: "cover", d: ["full", "side", "theme", "center", "band", "card"].indexOf(s.d) >= 0 ? s.d : "full", kick: CS.str(s.kick, 80), sub: CS.str(s.sub, 300) };
      var cvr = CS.Img.clean(s.img, function (x) { return pick(assetMap, x); }); if (cvr) { cvo.img = cvr; } buscaIn(cvo, s, cvr);
      return cvo;
    }
    if (s.type === "index") { var ixo = { id: CS.uid("s"), type: "index" }; if (s.fixed === true) { ixo.fixed = true; } return ixo; }
    if (s.type !== "content") { return null; }
    var bg = s.bg || {};
    var slide = { id: CS.uid("s"), type: "content", bg: { color: CS.color(bg.color, "#ffffff"), asset: pick(assetMap, bg.asset) }, elements: [], alt: CS.str(s.alt, 20000) };
    if (s.tbl === true) { slide.tbl = true; }
    if (typeof s.desc === "string" && s.desc.trim()) { slide.desc = CS.str(s.desc, 1000); }
    if (s.textOnly === true) { slide.textOnly = true; }
    if (s.det === "g" || s.det === "t") { slide.det = s.det; }
    if (s.imp === true || s.imp === false) { slide.imp = s.imp; }
    if (bg.fit === "contain") { slide.bg.fit = "contain"; }
    if ((bg.mode === "course" || bg.mode === "none") && !slide.bg.asset) { slide.bg.mode = bg.mode; }
    if (Array.isArray(s.links)) {
      var lks = s.links.slice(0, 100).map(function (l) {
        var u = l && CS.safeLink(l.url);
        if (!u) { return null; }
        var o = { x: CS.num(l.x, -W, W * 2, 0), y: CS.num(l.y, -H, H * 2, 0), w: CS.num(l.w, 1, W * 2, 10), h: CS.num(l.h, 1, H * 2, 10), url: u, text: CS.str(l.text, 300) || u };
        if (typeof l.ln === "string" && l.ln) { o.ln = CS.str(l.ln, 2000); o.at = CS.num(l.at, 0, 2000, 0); o.li = CS.num(l.li, 0, 20000, 0); o.nl = CS.num(l.nl, 0, 20000, 0); if (typeof l.cx === "string" && l.cx) { o.cx = CS.str(l.cx, 400); } }
        return o;
      }).filter(Boolean);
      if (lks.length) { slide.links = lks; }
    }
    (Array.isArray(s.elements) ? s.elements : []).slice(0, 400).forEach(function (e) { var c = cleanEl(e, W, H, assetMap, mediaMap, ver); if (c) { if (ver >= 29 && CS.Capas) { CS.Capas.cleanEl(e, c); } slide.elements.push(c); } }); if (ver >= 29 && CS.Capas) { var cap0 = CS.Capas.clean(s.cap); if (cap0) { slide.cap = cap0; } var pp0 = CS.PptxAnim && CS.PptxAnim.clean(s.pp); if (pp0) { slide.pp = pp0; } }
    return slide;
  }
  CS.cleanSlide = function (s, W, H, assetMap, lang) { cleanLang = CS.cl(lang); return cleanSlide(s, W, H, assetMap, Object.create(null), true, CS.PROJECT_VERSION); };

  CS.openProject = async function (buf, onProgress) {
    var zip;
    if (buf instanceof window.JSZip) { zip = buf; } else { try { zip = await window.JSZip.loadAsync(buf); } catch (e) { throw friendly("El archivo de proyecto está dañado."); } }
    var count = 0;
    zip.forEach(function () { count++; });
    if (count > 2000) { throw friendly("El proyecto es demasiado grande."); }
    var rd = CS.zipReader(zip, CS.LIMITS.MAX_ZIP_MB * 1048576);
    var txt = await rd.text("project.json", 20 * 1048576);
    if (txt == null) { throw friendly("Este archivo no es un proyecto de Lienzoo."); }
    var data;
    try { data = JSON.parse(txt); } catch (e) { throw friendly("El proyecto está dañado (project.json no es válido)."); }
    if (data && data.format === "curiosea-editor" && typeof data.version === "number" && Math.floor(data.version) === data.version && data.version > CS.PROJECT_VERSION) {
      throw friendly("Este proyecto se hizo con una versión más nueva de la herramienta. Recarga la página (Ctrl+F5) para usar la última versión y vuelve a abrirlo.");
    }
    if (!data || data.format !== "curiosea-editor" || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29].indexOf(data.version) < 0) { throw friendly("Este archivo no es un proyecto de Lienzoo (o es de una versión no compatible)."); }
    var size = data.size || {};
    var W = CS.LIMITS.W, H = CS.num(Math.round(size.h * W / (size.w || W)), 200, 2400, 540);
    var project = CS.newProject({ w: W, h: H });
    delete project.eqv; if (data.eqv === 2) { project.eqv = 2; }
    var animOk = data.version >= 18;
    project.title = CS.str(data.title, 200) || CS.dflt("course", CS.cl(data.lang));
    project.lang = CS.cl(data.lang);
    project.accent = CS.color(data.accent, "#1a73c9");
    project.passScore = Math.round(CS.num(data.passScore, 0, 100, 80));
    project.attempts = Math.round(CS.num(data.attempts, 0, 5, 0));
    project.credit = data.credit !== false;
    if (data.version >= 21 && data.lmsInter === true) { project.lmsInter = true; }
    if (animOk && CS.Anim) { CS.Anim.cleanCourse(data, project); }
    var ufo = CS.UFonts ? await CS.UFonts.open(data.version >= 17 ? data : { theme: data.theme }, rd, project) : { rejected: 0, theme: data.theme };
    project.theme = CS.cleanTheme(ufo.theme, project.accent);
    if (data.frameImp === true) { project.frameImp = true; }
    project.accent = project.theme.primary;
    project.nav = data.nav === "seq" ? "seq" : "free";
    project.a11y = data.a11y !== false;
    project.a11yReq = data.a11yReq !== false;
    if ((data.entry === "normal" || data.entry === "a11y") && data.a11y !== false) { project.entry = data.entry; }
    if (data.mobileVertical === false) { project.mobileVertical = false; }
    project.menu = data.menu !== false;
    project.keep = data.keep === "best" ? "best" : "last";
    var v12 = data.version >= 6;
    project.completion = v12 && data.completion === "quiz" ? "quiz" : "view";
    project.shuffle = v12 && data.shuffle === true;
    project.showCorrect = !(v12 && data.showCorrect === false);
    if (v12 && data.quizIntro && typeof data.quizIntro === "object") { project.quizIntro = { title: CS.str(data.quizIntro.title, 200), text: CS.str(data.quizIntro.text, 2000) }; }
    var v12b = data.version >= 7;
    project.pretest = v12b && data.pretest === true;
    if (v12b && data.ptShowOk === true) { project.ptShowOk = true; }
    project.resume = v12b && data.resume === "go" ? "go" : "ask";
    project.progressBar = v12b && CS.PB_MODES.indexOf(data.progressBar) >= 0 ? data.progressBar : "pct";
    if (data.version >= 9 && data.flow === "vertical") { project.flow = "vertical"; } else { delete project.flow; }
    project.pretestPct = Math.round(CS.num(v12b ? data.pretestPct : 80, 1, 100, 80));
    if (data.ptAfterCover === true) { project.ptAfterCover = true; }
    var v141 = data.version >= 11;
    if (v141 && typeof data.fixedIndex === "boolean") { project.fixedIndex = data.fixedIndex; }
    if (v141 && data.fixedIndexManual === true) { project.fixedIndexManual = true; }
    if (data.langAsked === true) { project.langAsked = true; }
    if (typeof data.duration === "number" && Math.floor(data.duration) === data.duration && data.duration >= 1 && data.duration <= 600) { project.duration = data.duration; }
    if (["list", "cards", "steps", "side"].indexOf(data.ixDesign) >= 0) { project.ixDesign = data.ixDesign; }
    if (data.ixSeen === false) { project.ixSeen = false; }
    if (v12b && data.ptIntro && typeof data.ptIntro === "object") { project.ptIntro = { title: CS.str(data.ptIntro.title, 200), text: CS.str(data.ptIntro.text, 2000) }; }
    project.customColors = (Array.isArray(data.customColors) ? data.customColors : []).map(function (c) { return CS.color(c, null); })
      .filter(function (c, i, arr) { return c && arr.indexOf(c) === i; }).slice(0, 16);
    var assetMap = Object.create(null), rejected = 0, names = data.assets && typeof data.assets === "object" ? Object.keys(data.assets) : [];
    for (var i = 0; i < names.length && i < 1000; i++) {
      onProgress(i / Math.max(1, names.length), "Cargando imágenes…");
      var u8 = await rd.bytes(String(data.assets[names[i]]), 40 * 1048576);
      if (!u8) { rejected++; continue; }
      var type = CS.imageType(u8);
      if (!type) { rejected++; continue; }
      var id = await CS.addAsset(new Blob([u8], { type: type }));
      if (id) { assetMap[names[i]] = id; } else { rejected++; }
    }
    if (data.credits && typeof data.credits === "object" && CS.Banco) {
      Object.keys(data.credits).slice(0, 1000).forEach(function (k) {
        var nid = pick(assetMap, k), c = data.credits[k];
        if (nid && c && typeof c === "object" && c.s === "banco" && data.version >= 21) { CS.Banco.setCredit(project, nid, { s: "banco", id: c.id, l: c.l, o: CS.str(c.o, 80), a: CS.str(c.a, 80), u: typeof c.u === "string" ? c.u : "" }); return; }
        if (!nid || !c || typeof c !== "object" || c.s !== "pixabay" || typeof c.u !== "string" || !/^https:\/\/pixabay\.com\/[^\s"<>]*$/.test(c.u)) { return; }
        CS.Banco.setCredit(project, nid, { a: CS.str(c.a, 80), u: c.u, i: Math.round(CS.num(c.i, 0, 1e12, 0)) });
      });
    }
    var tf = CS.cleanCourseFondo(data.theme && data.theme.fondo, function (x) { return pick(assetMap, x); });
    if (tf) { project.theme.fondo = tf; }
    var mediaMap = Object.create(null), videoBytes = 0, overLimit = 0, mnames = data.media && typeof data.media === "object" ? Object.keys(data.media) : [];
    for (var j = 0; j < mnames.length && j < 200; j++) {
      onProgress(j / Math.max(1, mnames.length), "Cargando vídeos…");
      var path = String(data.media[mnames[j]]);
      var mu = await rd.bytes(path, CS.LIMITS.VIDEO_MB * 1048576);
      if (!mu) { rejected++; continue; }
      var isVtt = /\.vtt$/i.test(path);
      var mx = /\.([a-z0-9]{2,5})$/i.exec(path), mext = mx ? mx[1].toLowerCase() : "";
      if (CS.Medios && (mext === "mp3" || mext === "m4a" || mext === "wav" || CS.Medios.TYPES[mext])) {
        var ar = mext === "mp3" || mext === "m4a" || mext === "wav" ? await CS.Medios.addAudio(new Blob([mu]), null, true, true) : await CS.Medios.addDoc(new Blob([mu]), "x." + mext, null, true);
        if (ar && ar.id) { mediaMap[mnames[j]] = ar.id; } else { rejected++; }
        continue;
      }
      if (/\.lzstories$/i.test(path)) { var hid = data.version >= 28 && CS.Historia && videoBytes + mu.length <= CS.LIMITS.COURSE_VIDEO_MB * 1048576 ? await CS.Historia.alAbrir(new Blob([mu])) : null; if (hid) { mediaMap[mnames[j]] = hid; videoBytes += mu.length; } else { rejected++; } continue; }
      if (!isVtt && videoBytes + mu.length > CS.LIMITS.COURSE_VIDEO_MB * 1048576) { overLimit++; continue; }
      var mid = isVtt ? await CS.addCaptions(new Blob([mu])) : await CS.addVideo(new Blob([mu]));
      if (mid && !isVtt && !(await CS.probeVideo(CS.media.get(mid).blob, false))) { CS.media.delete(mid); mid = null; }
      if (mid) { mediaMap[mnames[j]] = mid; if (!isVtt) { videoBytes += mu.length; } } else { rejected++; }
    }
    var slides = Array.isArray(data.slides) ? data.slides : [];
    if (slides.length > CS.LIMITS.PAGES + 50) { throw friendly("El proyecto tiene demasiadas diapositivas."); }
    var result = null;
    var secs = [], secIds = Object.create(null);
    (Array.isArray(data.sections) ? data.sections : []).slice(0, 200).forEach(function (x) {
      var id = x && typeof x.id === "string" && /^[a-z0-9-]{1,40}$/i.test(x.id) ? x.id : null;
      if (!id || secIds[id]) { return; }
      secIds[id] = true;
      var sx = { id: id, name: CS.str(x.name, 80).replace(/\u0000/g, "").trim() || CS.dflt("secUntitled", CS.cl(data.lang)) };
      if (v12b && x.noSkip === true) { sx.noSkip = true; }
      if (v12b && typeof x.icon === "string" && CS.icon(x.icon)) { sx.icon = x.icon; }
      secs.push(sx);
    });
    if (secs.length) { project.sections = secs; }
    cleanLang = CS.cl(data.lang);
    var multiOpen = data.version >= 23 && CS.Idiomas && CS.Idiomas.openLangs(data, project.lang).length > 0, keepIds = !!(CS.Idiomas && CS.Idiomas.keepIds), seenIds = Object.create(null), copiedIds = typeof WeakSet !== "undefined" ? new WeakSet() : null;
    var own = function (k) { return !!data.assets && Object.prototype.hasOwnProperty.call(data.assets, k); }, sinImg = [], sinId = Object.create(null);
    var leFalta = function (o, n) { return !!o && typeof o === "object" && n < 12 && Object.keys(o).some(function (k) { var v = o[k]; return typeof v === "string" ? (k === "asset" || k === "poster") && !!v && !own(v) : leFalta(v, n + 1); }); };
    (Array.isArray(data.langs) && data.trm && typeof data.trm === "object" ? data.langs : []).forEach(function (l) {
      var M = typeof l === "string" && Object.prototype.hasOwnProperty.call(data.trm, l) ? data.trm[l] : null;
      Object.keys(M && typeof M === "object" ? M : {}).forEach(function (k) { if (/\.asset$/.test(k) && M[k] && typeof M[k].r === "string" && !own(M[k].r)) { sinId[k.split(".")[0]] = true; } });
    });
    slides.forEach(function (s) {
      var c = cleanSlide(s, W, H, assetMap, mediaMap, animOk, data.version);
      if (!c) { return; }
      if (leFalta(s, 0) || s && typeof s.id === "string" && sinId[s.id]) { sinImg.push(c); }
      if (keepIds) { CS.Idiomas.keepIds(s, c, seenIds, copiedIds); }
      if (secs.length && s && typeof s.sec === "string" && secIds[s.sec]) { c.sec = s.sec; }
      if (c.type === "question" && (!v12b || !secIds[c.ev])) { delete c.ev; }
      if (c.type === "question" && !v12b) { delete c.pt; delete c.pt0; }
      if (c.type === "index" && !v12b) { return; }
      if (c.type === "index" && c.fixed && (!v141 || project.fixedIndex !== true || project.slides.some(function (x) { return x.type === "index" && x.fixed; }))) { return; }
      if ((c.type === "ptintro" || c.type === "itin") && (!v12b || project.slides.some(function (x) { return x.type === c.type; }))) { return; }
      if (s && s.hide === true && (c.type === "content" || c.type === "layout" || c.type === "cover" || c.type === "result" || (c.type === "index" && c.fixed))) { c.hide = true; }
      if (s && s.cover === true && (c.type === "content" || c.type === "layout") && !project.slides.length) { c.cover = true; }
      if (data.version >= 26 && CS.Narracion && s && (c.type === "content" || c.type === "layout")) { var nr0 = CS.Narracion.clean(s.nar, function (x) { return pick(mediaMap, x); }); if (nr0) { c.nar = nr0; } }
      if (data.version >= 20 && s && s.fin === true && (c.type === "content" || c.type === "layout") && !c.cover && !project.slides.some(function (x) { return x.fin === true; })) { c.fin = true; }
      if (data.version >= 24 && CS.Tpl) { CS.Tpl.cleanMark(s, c); }
      if (s && typeof s.name === "string" && s.name.trim()) { c.name = CS.str(s.name, 300).replace(/\u0000/g, "").trim(); }
      if (s && typeof s.br === "number" && s.br >= 0 && s.br <= 3 && s.br === Math.floor(s.br) && !CS.isDec(c) && c.type !== "result") { c.br = s.br; }
      if (c.type === "result") { if (!result) { result = c; } return; }
      if (c.type === "qintro" && project.slides.some(function (x) { return x.type === "qintro"; })) { return; }
      if (c.type === "cover" && project.slides.some(function (x) { return x.type === "cover"; })) { return; }
      project.slides.push(c);
    });
    if (result) { project.slides.push(result); }
    if (keepIds && copiedIds && CS.Idiomas.stableIds) { CS.Idiomas.stableIds(project, copiedIds); }
    if (data.version < 20 && result && project.completion === "quiz") { delete result.d; delete result.hide; }
    if (data.version >= 24 && CS.Tpl) { var tpl = CS.Tpl.clean(data.tpl, project, function (x) { return cleanSlide(x, W, H, assetMap, mediaMap, animOk, data.version); }); if (tpl) { delete tpl.nar; project.tpl = tpl; }    else { project.slides.forEach(function (s) { delete s.tpl; delete s.tno; }); } }
    if (multiOpen) { CS.Idiomas.open(data, project, function (x) { return pick(assetMap, x); }, function (x) { return pick(mediaMap, x); }); }
    if (!project.slides.length) { project.slides.push(CS.newContentSlide()); }
    if (!v12) { project.slides.forEach(function (s) { if (s.type === "question") { s.graded = false; } (s.cells || []).forEach(function (c) { if (c && c.kind === "quiz") { c.graded = false; } }); }); }
    var bst = CS.Branches ? CS.Branches.norm(project) : { converted: 0, added: 0 };
    if (project.slides.length > CS.LIMITS.PAGES + 50) { throw friendly("El proyecto tiene demasiadas diapositivas."); }
    var trT = ufo.trText || function (v) { return typeof v === "string" && /^lzf-/i.test(v) ? "Manrope" : v; };
    project.slides.concat(project.tpl ? [project.tpl] : []).forEach(function (s) { (s.elements || []).forEach(function (e) { if (!e) { return; } if (e.style) { e.style.font = trT(e.style.font); } (e.paras || []).forEach(function (q) { (q.runs || []).forEach(function (r) { if (r) { r.font = trT(r.font); } }); }); }); });
    var fonts = {};
    project.slides.concat(project.tpl ? [project.tpl] : []).forEach(function (s) { (s.elements || []).forEach(function (e) { if (e.style) { fonts[e.style.font] = 1; } (e.paras || []).forEach(function (p) { p.runs.forEach(function (r) { fonts[r.font] = 1; }); }); }); });
    await CS.loadFonts(Object.keys(fonts).concat([project.theme.fontHead, project.theme.fontBody]));
    onProgress(1, "Proyecto abierto.");
    var warnings = [];
    if (ufo.rejected) { warnings.push(ufo.rejected + (ufo.rejected === 1 ? " tipografía del proyecto faltaba, estaba dañada o no se podía usar y se ha quitado (los textos usan la del tema)." : " tipografías del proyecto faltaban, estaban dañadas o no se podían usar y se han quitado (los textos usan la del tema).")); }
    if (rejected) { warnings.push(rejected + (rejected === 1 ? " archivo del proyecto (imagen, vídeo, audio o documento) faltaba, estaba dañado, no era del tipo que dice o era demasiado grande y se ha quitado." : " archivos del proyecto (imágenes, vídeos, audios o documentos) faltaban, estaban dañados, no eran del tipo que dicen o eran demasiado grandes y se han quitado.")); }
    var nums = project.slides.map(function (s, i) { return sinImg.indexOf(s) >= 0 ? CS.Branches ? CS.Branches.num(project, i) : i + 1 : null; }).filter(function (x, i, a) { return x != null && a.indexOf(x) === i; });
    if (nums.length) { warnings.push(nums.length === 1 ? "Falta alguna imagen que no venía en el archivo, en la diapositiva " + nums[0] + ". Vuelve a ponerla." : "Faltan imágenes que no venían en el archivo. Diapositivas: " + nums.slice(0, 30).join(", ") + (nums.length > 30 ? "…" : "") + ". Vuelve a ponerlas."); }
    if (bst.converted) { warnings.push(bst.converted + (bst.converted === 1 ? " pregunta dentro de las respuestas de una decisión se ha convertido en pregunta de repaso (ahí no cuenta para la nota)." : " preguntas dentro de las respuestas de una decisión se han convertido en preguntas de repaso (ahí no cuentan para la nota).")); }
    if (overLimit) { warnings.push(overLimit + (overLimit === 1 ? " vídeo se ha quitado porque el curso pasaba de " : " vídeos se han quitado porque el curso pasaba de ") + CS.LIMITS.COURSE_VIDEO_MB + (overLimit === 1 ? " MB de vídeo. Puedes enlazarlo desde YouTube o Vimeo." : " MB de vídeo. Puedes enlazarlos desde YouTube o Vimeo.")); }
    if (data.cardDesign !== 2) {
      project.slides.forEach(function (sl) {
        (sl.cells || []).forEach(function (c) {
          if (!c || c.kind !== "card") { return; }
          if (c.backColor && !c.backBg) { c.backBg = project.theme.secondary; }
          var has = [c.front, c.back].some(function (fc) { return fc && (fc.mode || fc.color2 || fc.opacity != null || fc.size || fc.align); });
          if (!has) { return; }
          [c.front, c.back].forEach(function (fc) { if (fc && !fc.align) { fc.align = "center"; } });
          if (!c.backBg) { c.backBg = project.theme.secondary; }
        });
      });
    }
    if (data.shufAns !== 1) { project.slides.forEach(function (s) { if (s.type === "question") { if (project.shuffle) { delete s.noShuf; } else { s.noShuf = true; } } }); }
    if (CS.syncThemeTokens) { CS.syncThemeTokens(project); }
    return { project: project, warnings: warnings };
  };
})();
