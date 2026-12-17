(function () {
  "use strict";
  var CS = window.CS, T = CS.Tpl = {};
  T.GAP = 10;
  T.MIN = { w: 0.8, h: 0.66 };
  T.PLACES = ["d", "q", "g", "r", "c"];
  var ID = /^[a-z][a-z0-9]{3,40}$/;

  T.make = function () { return { id: CS.uid("s"), type: "content", bg: { mode: "course", color: "#ffffff", asset: null }, elements: [], alt: "", zone: null, on: {} }; };
  T.ownBg = function (t) { return !!(t && t.bg && (t.bg.asset || t.bg.mode !== "course")); };
  T.has = function (p) { var t = p && p.tpl; return !!t && ((t.elements || []).length > 0 || T.ownBg(t)); };
  T.ensure = function (p) { if (!p.tpl) { p.tpl = T.make(); } return p.tpl; };
  T.sinEnlace = function (e) {
    var n = 0; if (e.link) { delete e.link; n++; }
    (e.paras || []).forEach(function (p) { (p.runs || []).forEach(function (r) { if (r.link) { delete r.link; n++; } }); });
    (Array.isArray(e.textRt) ? e.textRt : []).forEach(function (b) { (b.r || []).forEach(function (r) { if (r.href) { delete r.href; n++; } }); });
    return n > 0;
  };
  T.sinEnlaces = function (p) { return !!(p && p.tpl) && p.tpl.elements.filter(T.sinEnlace).length > 0; };
  T.is = function (p, s) { return !!s && !!p && p.tpl === s; };

  function owner(p, s) { var q = CS.Editor && CS.Editor.project; return q && q !== p && q.slides.indexOf(s) >= 0 ? q : p; }
  T.place = function (p, s) {
    if (s.type === "cover" || s.cover === true) { return "c"; }
    if (s.type === "result" || s.fin === true) { return "r"; }
    if (s.type === "question") { return "q"; }
    if (s.type === "game") { return "g"; }
    var X = CS.Estructura, o = owner(p, s);
    return X && X.coverAt && o.slides[0] === s && X.coverAt(o) === 0 ? "c" : "d";
  };
  T.flag = function (p, k) { var on = (p.tpl && p.tpl.on) || {}; return on[k] == null ? k !== "c" : on[k] === true; };
  T.on = function (p, s) {
    if (!s || !T.has(p) || T.is(p, s) || CS.isImported(s)) { return false; }
    return typeof s.tpl === "boolean" ? s.tpl : T.flag(p, T.place(p, s));
  };
  T.shown = function (p, s) { return !!p && p.flow !== "vertical" && T.on(p, s); };
  T.els = function (p, s) { var no = (s && s.tno) || []; return ((p.tpl && p.tpl.elements) || []).filter(function (e) { return no.indexOf(e.id) < 0; }); };
  T.count = function (p) { return p.slides.filter(function (s) { return s.hide !== true && T.on(p, s); }).length; };
  T.set = function (p, s, v) { if (v === T.flag(p, T.place(p, s))) { delete s.tpl; } else { s.tpl = v; } };
  T.assets = function (p, s) {
    if (!T.shown(p, s)) { return []; }
    var out = []; T.els(p, s).forEach(function (e) { if (e.kind === "image" && e.asset) { out.push(e.asset); } });
    var b = T.bg(p, s); if (b && b.asset) { out.push(b.asset); }
    return out;
  };
  T.allAssets = function (p) {
    var t = p && p.tpl, out = []; if (!t) { return out; }
    (t.elements || []).forEach(function (e) { if (e.asset) { out.push(e.asset); } }); if (t.bg && t.bg.asset) { out.push(t.bg.asset); }
    return out;
  };
  T.bg = function (p, s) { return p && p.tpl && T.ownBg(p.tpl) && T.on(p, s) ? { color: CS.color(p.tpl.bg.color, "#ffffff"), asset: p.tpl.bg.asset || null } : null; };

  function box(e) {
    if (!e.rot) { return { x: e.x, y: e.y, w: e.w, h: e.h }; }
    var a = e.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a)), w = e.w * c + e.h * n, h = e.w * n + e.h * c;
    return { x: e.x + (e.w - w) / 2, y: e.y + (e.h - h) / 2, w: w, h: h };
  }
  T.box = box;
  T.isBig = function (p, e) { return e.w * e.h > p.size.w * p.size.h * 0.4; };
  T.isTop = function (p, e) { var b = box(e); return b.y + b.h / 2 < p.size.h / 2; };
  T.insets = function (p) {
    var W = p.size.w, H = p.size.h, o = { t: 0, r: 0, b: 0, l: 0 };
    ((p.tpl && p.tpl.elements) || []).forEach(function (e) {
      if (T.isBig(p, e)) { return; }
      var b = box(e), top = T.isTop(p, e), v = top ? b.y + b.h : H - b.y, left = b.x + b.w / 2 < W / 2, hz = left ? b.x + b.w : W - b.x;
      if (v <= 0 || hz <= 0) { return; }
      if (v / H <= 0.3 || v / H <= hz / W) { var k = top ? "t" : "b"; o[k] = Math.max(o[k], Math.min(v, H)); } else { var k2 = left ? "l" : "r"; o[k2] = Math.max(o[k2], Math.min(hz, W)); }
    });
    return o;
  };
  T.minZone = function (p) { return { w: Math.round(p.size.w * T.MIN.w), h: Math.round(p.size.h * T.MIN.h) }; };
  T.autoZone = function (p) {
    var W = p.size.w, H = p.size.h, m = p.theme ? p.theme.margin : 24, i = T.insets(p), g = T.GAP * H / 540, mn = T.minZone(p), z = {};
    var l = i.l ? i.l + g : m, r = i.r ? i.r + g : m, t = i.t ? i.t + g : m, b = i.b ? i.b + g : m, tight = false;
    if (H - t - b < mn.h) { tight = true; var f = (H - mn.h) / (t + b); t *= f; b *= f; }
    if (W - l - r < mn.w) { tight = true; var f2 = (W - mn.w) / (l + r); l *= f2; r *= f2; }
    z.x = Math.round(l); z.y = Math.round(t); z.w = Math.round(W - l - r); z.h = Math.round(H - t - b); z.tight = tight;
    return z;
  };
  T.cleanZone = function (z, p) {
    if (!z || typeof z !== "object") { return null; }
    var W = p.size.w, H = p.size.h, mn = T.minZone(p), w = Math.round(CS.num(z.w, mn.w, W, W)), h = Math.round(CS.num(z.h, mn.h, H, H));
    return { x: Math.round(CS.num(z.x, 0, W - w, 0)), y: Math.round(CS.num(z.y, 0, H - h, 0)), w: w, h: h };
  };
  T.zone = function (p) { var t = p.tpl, z = t && t.zone ? T.cleanZone(t.zone, p) : null; return z || T.autoZone(p); };
  T.choca = function (p) {
    if (!p.tpl) { return false; } var z = T.zone(p);
    return p.tpl.elements.some(function (e) { var b = box(e); return !T.isBig(p, e) && Math.min(b.x + b.w, z.x + z.w) - Math.max(b.x, z.x) > 2 && Math.min(b.y + b.h, z.y + z.h) - Math.max(b.y, z.y) > 2; });
  };
  T.nace = function (p, e) {
    var W = p.size.w, H = p.size.h, k = H / 540, m = Math.round((p.theme ? p.theme.margin : 24)), q = Math.round(12 * k), f = 1;
    if (e.kind === "image") { f = Math.min(1, H * 0.1 / e.h, W * 0.22 / e.w); e.w = Math.max(8, Math.round(e.w * f)); e.h = Math.max(8, Math.round(e.h * f)); }
    else if (!e.fill && !e.stroke) {
      var fo = CS.bgOf({ type: "layout", bg: { mode: "course" }, tpl: true }, p.theme).color; if (CS.contrast(e.style.color, fo) < 4.5) { e.style = Object.assign({}, e.style, { color: CS.onColor(fo) }); }
      e.w = Math.round(W * 0.4); e.h = Math.round(30 * k); e.style = Object.assign({}, e.style, { size: Math.round(14 * k) }); e.inset = { l: 0, t: 2, r: 0, b: 2 }; }
    else { f = H * 0.08 / e.h; e.w = Math.round(e.w * f); e.h = Math.round(e.h * f); }
    var xs = [m, W - m - e.w, Math.round((W - e.w) / 2)], pie = H - q - e.h, sitios = [];
    (e.kind === "image" ? [[q, [1, 0, 2]], [pie, [1, 0, 2]]] : [[pie, [0, 1, 2]], [q, [0, 1, 2]]]).forEach(function (l) { l[1].forEach(function (i) { sitios.push([xs[i], l[0]]); }); });
    var libre = sitios.filter(function (s) { return !p.tpl.elements.some(function (o) { var b = box(o); return !T.isBig(p, o) && s[0] < b.x + b.w && s[0] + e.w > b.x && s[1] < b.y + b.h && s[1] + e.h > b.y; }); })[0] || sitios[0];
    e.x = libre[0]; e.y = libre[1];
  };
  T.sides = function (p, s) {
    if (!T.shown(p, s)) { return null; }
    var z = T.zone(p), W = p.size.w, H = p.size.h;
    if (p.tpl.zone) { return { l: z.x, t: z.y, r: W - z.x - z.w, b: H - z.y - z.h, own: true }; }
    var i = T.insets(p); if (!i.t && !i.b && !i.l && !i.r) { return null; }
    return { l: i.l ? z.x : 0, t: i.t ? z.y : 0, r: i.r ? W - z.x - z.w : 0, b: i.b ? H - z.y - z.h : 0 };
  };
  T.margins = function (p, s, sm) {
    var z = T.sides(p, s); if (!z) { return sm; }
    var mine = s.margin != null || !!sm.side, o = { side: true };
    ["l", "r", "t", "b"].forEach(function (k) { o[k] = z.own && !mine ? z[k] : Math.max(sm[k], z[k]); });
    return o;
  };

  T.otro = function (a, b) { var l = function (c) { return (parseInt(c.substr(1, 2), 16) * 299 + parseInt(c.substr(3, 2), 16) * 587 + parseInt(c.substr(5, 2), 16) * 114) / 255000; }; return Math.abs(l(a) - l(b)) > 0.3; };

  T.llena = function (p) {
    if (!T.ownBg(p.tpl) || p.tpl.bg.asset) { return false; }
    var b = CS.color(p.tpl.bg.color, "#ffffff"), osc = CS.contrast(CS.color(p.theme.bg, "#ffffff"), "#ffffff") > 4.5;
    return CS.contrast(osc ? "#b5b5b5" : "#555555", b) >= 5.2 && (CS.contrast(b, "#ffffff") > 4.5) === osc;
  };

  function numOf(p, s) { var o = owner(p, s), i = o.slides.indexOf(s); return i < 0 ? 1 : CS.Branches && CS.Branches.num ? CS.Branches.num(o, i) : i + 1; }
  T.withNum = function (e, n) { if (!e.num) { return e; } var c = JSON.parse(JSON.stringify(e)); delete c.paras; delete c.textRt; c.text = String(n); return c; };
  T.draw = function (ctx, p, s, k) {
    var n = null;
    CS.Render.drawOrder(T.els(p, s)).forEach(function (e) { if (e.num && n == null) { n = numOf(p, s); } CS.Render.drawElement(ctx, e.num ? T.withNum(e, n) : e, k, {}); });
  };

  async function encode(cv) {
    var png = await CS.Render.canvasToBlob(cv, "image/png"); if (png && png.size < 60000) { return { blob: png, ext: "png" }; }
    var w = await CS.Render.canvasToBlob(cv, "image/webp", 0.92);
    return w && w.type === "image/webp" && w.size < png.size ? { blob: w, ext: "webp" } : { blob: png, ext: "png" };
  }
  T.encodeAlpha = encode;
  T.forEngine = async function (p, F) {
    if (!T.has(p) || !p.slides.some(function (s) { return T.on(p, s); })) { return null; }
    var W = p.size.w, H = p.size.h, K = 2, out = { e: [], z: null, sr: [], ids: [] }, t = p.tpl, th = p.theme || CS.cleanTheme(null);
    t = JSON.parse(JSON.stringify(t)); t.elements.forEach(T.sinEnlace); var page = { type: "content", bg: {}, elements: t.elements };
    await CS.ensureImages(page, "plantilla");
    try {
      for (var i = 0; i < t.elements.length; i++) {
        var e = t.elements[i], b = box(e), pad = e.stroke ? Math.ceil(e.stroke.width / 2) + 1 : 1, txt = e.kind === "shape" ? CS.plainText(e).trim() : "";
        var it = { x: (b.x - pad) / W, y: (b.y - pad) / H, w: (b.w + pad * 2) / W, h: (b.h + pad * 2) / H, b: T.isTop(p, e) ? 0 : 1 };
        if (T.isBig(p, e)) { it.big = 1; } if (e.nomob === true) { it.nm = 1; }
        if (e.num) { it.n = 1; }
        if (txt) {
          it.t = e.num ? "" : txt.slice(0, 600); var r0 = e.paras && e.paras[0] && e.paras[0].runs[0], st = r0 || e.style || {};
          var fb = T.ownBg(t) ? CS.color(t.bg.color, "#ffffff") : th.bg, un = e.fill && e.fill.type === "solid" && (e.fill.alpha == null || e.fill.alpha > 0.5) ? e.fill.color : null, c = CS.color(st.color, "#141414");
          it.c = un ? c : CS.contrast(c, fb) >= 4.5 ? c : CS.onColor(fb); if (un) { it.bg = un; if (CS.contrast(c, un) < 4.5) { it.c = CS.onColor(un); } }
          if (st.bold) { it.bo = 1; } it.fs = Math.round((st.size || 14) * (e.fontScale || 1)) / H; it.al = ((e.paras && e.paras[0] && e.paras[0].align) || (e.style && e.style.align)) === "center" ? "c" : ((e.paras && e.paras[0] && e.paras[0].align) || (e.style && e.style.align)) === "right" ? "r" : "l";
        }
        if (!e.num) {
          var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.min(4000, Math.round((b.w + pad * 2) * K))); cv.height = Math.max(1, Math.min(4000, Math.round((b.h + pad * 2) * K)));
          var x = cv.getContext("2d"); x.translate(-(b.x - pad) * K, -(b.y - pad) * K); CS.Render.drawElement(x, e, K, {});
          var en = await encode(cv); cv.width = cv.height = 0; it.img = F.file(en.blob, { ext: en.ext, key: "tpl-" + i });
        }
        if (!e.num) { var said = e.kind === "image" ? (e.dec === true ? "" : String(e.alt || "").trim()) : txt; if (said) { out.sr.push(said.replace(/\s+/g, " ")); } }
        out.e.push(it); out.ids.push(e.id);
      }
    } finally { CS.unpin("plantilla"); }
    var ss = null; p.slides.some(function (s) { if (T.on(p, s)) { ss = T.sides(Object.assign({}, p, { flow: "slides" }), s); return true; } return false; });
    if (ss) { out.z = [ss.t / H, ss.r / W, ss.b / H, ss.l / W]; }
    var own = T.ownBg(t), fb2 = CS.bgOf({ type: "layout", bg: { mode: "course" }, tpl: true }, th);
    out.bg = { c: fb2.color, img: fb2.asset ? F.img(fb2.asset) : null };
    if (own) { out.own = T.llena(p) ? 2 : 1; }
    return out;
  };
  T.mark = function (p, s, item, tp) {
    if (!tp) { return; }
    var no = (s.tno || []).map(function (id) { return tp.ids.indexOf(id); }).filter(function (i) { return i >= 0; });
    if (!T.on(p, s)) { if (no.length) { item.tc = no; } return; }
    item.tp = 1; if (no.length) { item.tn = no; }
  };

  T.clean = function (d, p, limpia) {
    if (!d || typeof d !== "object" || Array.isArray(d)) { return null; }
    var b = d.bg && typeof d.bg === "object" ? d.bg : {}, base = limpia({ type: "content", bg: b, elements: [] }), t = T.make(), vistos = Object.create(null);
    if (typeof d.id === "string" && ID.test(d.id)) { t.id = d.id; }
    if (base && (base.bg.asset || b.mode !== "course")) { t.bg = { color: base.bg.color, asset: base.bg.asset }; }
    (Array.isArray(d.elements) ? d.elements : []).slice(0, 60).forEach(function (e) {
      if (!e || (e.kind !== "image" && e.kind !== "shape")) { return; }
      var c = limpia({ type: "content", bg: {}, elements: [e] }), x = c && c.elements[0]; if (!x) { return; }
      if (typeof e.id === "string" && ID.test(e.id) && !vistos[e.id]) { x.id = e.id; } vistos[x.id] = 1;
      if (e.nomob === true) { x.nomob = true; } if (e.num === true && x.kind === "shape") { x.num = true; }
      delete x.ti; delete x.tc; T.sinEnlace(x); t.elements.push(x);
    });
    t.zone = T.cleanZone(d.zone, p);
    if (d.on && typeof d.on === "object") { T.PLACES.forEach(function (k) { if (typeof d.on[k] === "boolean" && d.on[k] !== (k !== "c")) { t.on[k] = d.on[k]; } }); }
    return t.elements.length || T.ownBg(t) ? t : null;
  };
  T.cleanMark = function (s, c) {
    if (s && typeof s.tpl === "boolean") { c.tpl = s.tpl; }
    var n = s && Array.isArray(s.tno) ? s.tno.filter(function (x, i, a) { return typeof x === "string" && ID.test(x) && a.indexOf(x) === i; }).slice(0, 60) : []; if (n.length) { c.tno = n; }
  };

  T.missing = function (p) {
    if (!T.has(p)) { return []; }
    return p.tpl.elements.filter(function (e) { return e.kind === "image" && e.dec !== true && CS.A11y.junkAlt(e.alt); }).map(function (e) { return { slide: -1, kind: "img", tpl: e.id, label: "Plantilla del curso · Imagen" }; });
  };
})();
