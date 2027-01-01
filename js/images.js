(function () {
  "use strict";
  var CS = window.CS;
  var Img = CS.Img = {};

  Img.MAX_SIDE = 1600;
  Img.MAX_MB = 20;
  Img.TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  Img.POS = ["top", "left", "right", "bg"];

  function r3(v) { return Math.round(v * 1000) / 1000; }

  Img.make = function (assetId) { return { asset: assetId, alt: "", decorative: false, fit: "cover", focus: { x: 0.5, y: 0.5 } }; };
  Img.clean = function (o, pick) {
    if (!o || typeof o !== "object") { return null; }
    var a = pick(o.asset), as = a && CS.assets.get(a);
    if (!as || Img.TYPES.indexOf(as.type) < 0 || as.blob.size > Img.MAX_MB * 1048576) { return null; }
    var f = o.focus && typeof o.focus === "object" ? o.focus : {};
    return { asset: a, alt: CS.str(o.alt, 500).replace(/\u0000/g, ""), decorative: o.decorative === true, fit: o.fit === "contain" ? "contain" : "cover",
      focus: { x: r3(CS.num(f.x, 0, 1, 0.5)), y: r3(CS.num(f.y, 0, 1, 0.5)) }, zoom: CS.num(o.zoom, 1, 3, 1) > 1 ? r3(CS.num(o.zoom, 1, 3, 1)) : undefined, bank: CS.Banco ? CS.Banco.cleanIconBank(o.bank) || undefined : undefined };
  };
  Img.altOf = function (ref) { return ref && !ref.decorative ? String(ref.alt || "").trim() : ""; };
  Img.has = function (ref) { return !!(ref && ref.asset && CS.assets.has(ref.asset)); };

  Img.slots = function (x) {
    var out = [];
    if (!x || typeof x !== "object") { return out; }
    if (x.kind === "card") {
      var mw = x.imgPos === "bg" || (x.front && x.front.mode === "image") || (x.back && x.back.mode === "image") ? 640 : 400;
      if (x.front) { out.push({ owner: x.front, key: "img", label: "Imagen del anverso", minW: mw, id: "front", drawn: "always" }); }
      if (x.back) { out.push({ owner: x.back, key: "img", label: "Imagen del reverso", minW: mw, id: "back", drawn: "always" }); }
    } else if (x.type === "question") {
      out.push({ owner: x, key: "img", label: "Imagen del enunciado", minW: 480, id: "prompt", drawn: "always" });
      (x.qtype === "order" && Array.isArray(x.items) ? x.items : []).forEach(function (o, i) {
        if (!o || typeof o !== "object") { return; }
        var only = !String(o.text || "").trim();
        out.push({ owner: o, key: "img", label: "Imagen del elemento " + (i + 1), minW: 200, id: "item" + i, req: only, noDec: only, drawn: "always" });
      });
      (x.qtype === "match" && Array.isArray(x.pairs) ? x.pairs : []).forEach(function (o, i) {
        if (!o || typeof o !== "object") { return; }
        var lo = !String(o.l || "").trim(), ro = !String(o.r || "").trim();
        out.push({ owner: o, key: "li", label: "Imagen de la pareja " + (i + 1) + " (izquierda)", minW: 200, id: "pl" + i, req: lo, noDec: lo, drawn: "always" });
        out.push({ owner: o, key: "ri", label: "Imagen de la pareja " + (i + 1) + " (derecha)", minW: 200, id: "pr" + i, req: ro, noDec: ro, drawn: "always" });
      });
      if (x.qtype !== "truefalse" && !(CS.Ex && CS.Ex.is(x))) {
        (x.options || []).forEach(function (o, i) {
          var only = !String(o.text || "").trim();
          out.push({ owner: o, key: "img", label: "Imagen de la opción " + (i + 1), minW: 300, id: "opt" + i, req: only, noDec: only, drawn: "always" });
        });
      }
      out.push({ owner: x, key: "fbOkImg", label: "Imagen si acierta", minW: 300, id: "fbok", drawn: "never" });
      out.push({ owner: x, key: "fbKoImg", label: "Imagen si falla", minW: 300, id: "fbko", drawn: "never" });
    } else if (x.type === "result") {
      out.push({ owner: x, key: "passImg", label: "Imagen de «Superado»", minW: 800, id: "pass", drawn: "always" });
      out.push({ owner: x, key: "failImg", label: "Imagen de «No superado»", minW: 800, id: "fail", drawn: "always" });
      out.push({ owner: x, key: "endImg", label: "Imagen de «Has llegado al final»", minW: 800, id: "end", drawn: "always" });
    } else if (x.type === "game" && x.game === "rosco") {
      (Array.isArray(x.items) ? x.items : []).forEach(function (o) { if (o && typeof o === "object") { out.push({ owner: o, key: "img", label: "Imagen de la letra " + o.l, minW: 520, id: "gl" + o.l, drawn: "never" }); } });
    } else if (x.type === "game" && x.game === "concurso") {
      (Array.isArray(x.qs) ? x.qs : []).forEach(function (o, i) { if (o && typeof o === "object") { out.push({ owner: o, key: "img", label: "Imagen del nivel " + (i + 1), minW: 520, id: "gn" + i, drawn: "never" }); } });
    } else if (x.type === "game" && x.game === "desliza") {
      (Array.isArray(x.cards) ? x.cards : []).forEach(function (o, i) { if (o && typeof o === "object") { out.push({ owner: o, key: "img", label: "Imagen de la tarjeta " + (i + 1), minW: 520, id: "dz" + i, drawn: "never" }); } });
    } else if (x.type === "story") {
      out.push({ owner: x, key: "img", label: "Cartel de la historia", minW: 1, id: "st", drawn: "always", aux: true });
    } else if (x.type === "talk" && CS.Conversa) {
      CS.Conversa.imgs(x).forEach(function (o, i) { out.push({ owner: o.n, key: "img", label: i ? "Foto de la escena «" + CS.au(o.n.n || "") + "»" : "Foto de la conversación", minW: 800, id: "tk" + i, drawn: i ? "never" : "always" }); });
      CS.Conversa.imgs(x).forEach(function (o, i) { (o.n.el || []).forEach(function (e, j) { if (e.t === "o") { out.push({ owner: e, key: "img", label: "Objeto de la escena", minW: 300, id: "tk" + i + "o" + j, drawn: "never" }); } }); });
      (Array.isArray(x.pe) ? x.pe : []).forEach(function (pr, i) { if (pr && pr.im && typeof pr.im === "object") { Object.keys(pr.im).forEach(function (g) { out.push({ owner: pr.im, key: g, label: "Imagen de " + CS.au(pr.n || "una persona"), minW: 300, id: "tkp" + i + g, drawn: "never" }); }); } });
      CS.Conversa.portadas(x).forEach(function (o) { out.push({ owner: { img: { asset: o.id, alt: "", decorative: true } }, key: "img", label: "Portada del vídeo", minW: 1, id: "tkv" + o.i, drawn: o.i ? "never" : "always", aux: true }); });
    } else if (x.type === "cover") {
      out.push({ owner: x, key: "img", label: "Imagen de la portada", minW: 1200, id: "cover", drawn: "always" });
    } else if (x.type === "layout") {
      (x.cells || []).forEach(function (e) { out = out.concat(Img.slots(e)); });
    }
    return out;
  };
  Img.assetsOf = function (x, which) {
    return Img.slots(x).filter(function (s) {
      var r = s.owner[s.key];
      if (!r || !r.asset) { return false; }
      if (!which || which === "all") { return true; }
      return s.drawn === "always" || (which === "pdf" && s.drawn === "pdf");
    }).map(function (s) { return s.owner[s.key].asset; });
  };
  Img.refs = function (x) {
    return Img.slots(x).map(function (s) { return s.owner[s.key]; }).filter(function (r) { return r && r.asset; });
  };
  Img.optionsWithImages = function (q) {
    return q && q.qtype !== "truefalse" && (q.options || []).some(function (o) { return o.img && o.img.asset; });
  };
  Img.uses = function (project) {
    return (project.slides || []).some(function (s) { return Img.refs(s).length > 0; });
  };

  Img.issues = function (x) {
    var out = [];
    Img.slots(x).forEach(function (s) {
      var r = s.owner[s.key];
      if (!r || !r.asset) { return; }
      if (!CS.assets.has(r.asset)) { out.push({ text: s.label + ": la imagen falta. Elige otra o quítala.", slot: s }); return; }
      if (s.req && !Img.altOf(r)) {
        if (r.decorative) { out.push({ text: s.label.replace("Imagen de la opción", "La opción") + " es solo una imagen y no puede ser decorativa: desmarca «Imagen decorativa» y escribe su texto alternativo.", slot: s }); return; }
        out.push({ text: s.label.replace("Imagen de la opción", "La opción") + " es solo una imagen: escribe su texto alternativo (es lo que oye quien usa un lector de pantalla y el nombre de la opción).", slot: s });
      }
    });
    return out;
  };

  Img.warnings = function (x) {
    return Img.slots(x).filter(function (s) { var r = s.owner[s.key]; return r && r.asset && CS.assets.has(r.asset) && !s.req && !r.decorative && (CS.A11y ? CS.A11y.junkAlt(r.alt) : !String(r.alt || "").trim()); })
      .map(function (s) { return { text: s.label + " sin texto alternativo: escríbelo o marca «Imagen decorativa».", slot: s }; });
  };

  Img.forEngine = function (ref, file) {
    if (!Img.has(ref)) { return null; }
    var a = CS.assets.get(ref.asset), f = file(ref.asset);
    if (!f) { return null; }
    var fo = ref.focus || {};
    return { img: f, alt: Img.altOf(ref), dec: !!ref.decorative, fit: ref.fit === "contain" ? "contain" : "cover",
      fx: r3(CS.num(fo.x, 0, 1, 0.5)), fy: r3(CS.num(fo.y, 0, 1, 0.5)), w: a.w, h: a.h, z: CS.num(ref.zoom, 1, 3, 1) > 1 ? r3(CS.num(ref.zoom, 1, 3, 1)) : undefined };
  };

  function lumOf(rgb) {
    var c = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function rgbOf(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); }); }
  Img.veil = function (textColor, tint) {
    var light = lumOf(rgbOf(textColor)) > 0.4;
    var base = light ? [20, 20, 20] : [255, 255, 255], worst = light ? [255, 255, 255] : [0, 0, 0];
    var tc = /^#[0-9a-fA-F]{6}$/.test(tint || "") ? rgbOf(tint) : null;
    var veil = tc && light ? tc.map(function (v) { return Math.round(v * 0.22 + 4); }) : base;
    var lt = lumOf(rgbOf(textColor));
    var hx = function (v) { return "#" + v.map(function (n) { return (n < 16 ? "0" : "") + n.toString(16); }).join(""); };
    for (var a = 0.3; a <= 0.96; a += 0.01) {
      var mix = veil.map(function (v, i) { return Math.round(v * a + worst[i] * (1 - a)); });
      var lm = lumOf(mix), ratio = (Math.max(lt, lm) + 0.05) / (Math.min(lt, lm) + 0.05);
      if (ratio >= 4.5 * 1.08) { return { color: hx(veil), a: Math.round(a * 100) / 100 }; }
    }
    return { color: hx(veil), a: 0.96 };
  };

  async function sha(buf) {
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      try {
        var d = new Uint8Array(await crypto.subtle.digest("SHA-256", buf));
        return Array.prototype.map.call(d, function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join("");
      } catch (e) {  }
    }
    var u = new Uint8Array(buf), h1 = 0x811c9dc5, h2 = 0xcbf29ce4;
    for (var i = 0; i < u.length; i++) { h1 ^= u[i]; h1 = Math.imul(h1, 16777619) >>> 0; h2 ^= u[i] ^ (i & 255); h2 = Math.imul(h2, 1099511) >>> 0; }
    return "fnv" + h1.toString(16) + h2.toString(16) + u.length.toString(16);
  }
  Img.hashBlob = async function (blob) { return sha(await blob.arrayBuffer()); };
  Img.hashOf = async function (id) {
    var a = CS.assets.get(id);
    if (!a) { return null; }
    if (!a.hash) { a.hash = await Img.hashBlob(a.blob); }
    return a.hash;
  };
  Img.findByHash = async function (hash) {
    var ids = Array.from(CS.assets.keys());
    for (var i = 0; i < ids.length; i++) { if ((await Img.hashOf(ids[i])) === hash) { return ids[i]; } }
    return null;
  };
  var byOriginal = new Map();
  var clear0 = CS.clearAssets;
  CS.clearAssets = function () { byOriginal.clear(); return clear0.apply(this, arguments); };

  function u16be(b, i) { return (b[i] << 8) | b[i + 1]; }
  function u32le(b, i) { return (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) + b[i + 3] * 16777216; }
  function u32be(b, i) { return b[i] * 16777216 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]); }
  function ascii(b, i, n) { var s = ""; for (var k = 0; k < n && i + k < b.length; k++) { s += String.fromCharCode(b[i + k]); } return s; }
  function concat(parts) {
    var n = 0; parts.forEach(function (p) { n += p.length; });
    var out = new Uint8Array(n), o = 0;
    parts.forEach(function (p) { out.set(p, o); o += p.length; });
    return out;
  }
  function exifOrientation(seg) {
    if (ascii(seg, 0, 4) !== "Exif") { return 1; }
    var t = 6, le = seg[t] === 0x49;
    function g16(i) { return le ? seg[i] | (seg[i + 1] << 8) : (seg[i] << 8) | seg[i + 1]; }
    function g32(i) { return le ? u32le(seg, i) : u32be(seg, i); }
    var ifd = t + g32(t + 4);
    if (ifd + 2 > seg.length) { return 1; }
    var n = g16(ifd);
    for (var k = 0; k < n && ifd + 2 + k * 12 + 10 <= seg.length; k++) {
      var e = ifd + 2 + k * 12;
      if (g16(e) === 0x0112) { var v = g16(e + 8); return v >= 1 && v <= 8 ? v : 1; }
    }
    return 1;
  }
  function minimalExif(orient) {
    var body = [0x45, 0x78, 0x69, 0x66, 0, 0, 0x4D, 0x4D, 0, 0x2A, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orient, 0, 0, 0, 0, 0, 0];
    var len = body.length + 2;
    return new Uint8Array([0xFF, 0xE1, len >> 8, len & 255].concat(body));
  }
  function stripJpeg(b) {
    if (b[0] !== 0xFF || b[1] !== 0xD8) { return null; }
    var parts = [b.subarray(0, 2)], pos = 2, orient = 1, removed = false, guard = 0;
    while (pos + 2 <= b.length && guard++ < 5000) {
      if (b[pos] !== 0xFF) { return null; }
      var m = b[pos + 1];
      if (m === 0xFF) { pos++; continue; }
      if (m === 0xD9) { parts.push(b.subarray(pos, pos + 2)); if (b.length > pos + 2) { removed = true; } break; }
      if (m === 0xDA) {
        var q = pos + 2 + u16be(b, pos + 2); while (q < b.length && !(b[q] === 0xFF && b[q + 1] && b[q + 1] !== 0xFF && (b[q + 1] < 0xD0 || b[q + 1] > 0xD7))) { q++; }
        parts.push(b.subarray(pos, q)); pos = q; continue;
      }
      if (pos + 4 > b.length) { return null; }
      if ((m >= 0xD0 && m <= 0xD7) || m === 0x01) { parts.push(b.subarray(pos, pos + 2)); pos += 2; continue; }
      var len = u16be(b, pos + 2), end = pos + 2 + len;
      if (len < 2 || end > b.length) { return null; }
      var seg = b.subarray(pos + 4, end), drop = false;
      if (m === 0xE1) { orient = Math.max(orient, exifOrientation(seg)); drop = true; }
      else if (m === 0xE2) { drop = ascii(seg, 0, 11) !== "ICC_PROFILE"; }
      else if ((m >= 0xE3 && m <= 0xED) || m === 0xEF || m === 0xFE) { drop = true; }
      if (drop) { removed = true; } else { parts.push(b.subarray(pos, end)); }
      if (drop && m === 0xE1 && orient > 1 && !parts.some(function (p) { return p.__exif; })) { var mx = minimalExif(orient); mx.__exif = true; parts.push(mx); }
      pos = end;
    }
    return removed ? concat(parts) : null;
  }
  function stripPng(b) {
    if (u32be(b, 0) !== 0x89504E47) { return null; }
    var parts = [b.subarray(0, 8)], pos = 8, removed = false, guard = 0;
    var DROP = { tEXt: 1, zTXt: 1, iTXt: 1, eXIf: 1, tIME: 1 };
    while (pos + 12 <= b.length && guard++ < 100000) {
      var len = u32be(b, pos), type = ascii(b, pos + 4, 4), end = pos + 12 + len;
      if (end > b.length) { return null; }
      if (DROP[type]) { removed = true; } else { parts.push(b.subarray(pos, end)); }
      pos = end;
      if (type === "IEND") { break; }
    }
    return removed ? concat(parts) : null;
  }
  function webpChunks(b) {
    if (ascii(b, 0, 4) !== "RIFF" || ascii(b, 8, 4) !== "WEBP") { return null; }
    var out = [], pos = 12, guard = 0;
    while (pos + 8 <= b.length && guard++ < 10000) {
      var len = u32le(b, pos + 4), end = pos + 8 + len + (len & 1);
      if (pos + 8 + len > b.length) { return null; }
      out.push({ type: ascii(b, pos, 4), start: pos, end: Math.min(end, b.length) });
      pos = end;
    }
    return out;
  }
  var WEBP_KEEP = { "VP8 ": 1, "VP8L": 1, "VP8X": 1, "ALPH": 1, "ANIM": 1, "ANMF": 1, "ICCP": 1 };
  function stripWebp(b) {
    var ch = webpChunks(b);
    if (!ch || !ch.some(function (c) { return !WEBP_KEEP[c.type]; })) { return null; }
    var keep = ch.filter(function (c) { return WEBP_KEEP[c.type]; }).map(function (c) {
      var part = b.slice(c.start, c.end);
      if (c.type === "VP8X") { part[8] = part[8] & ~0x0C; }
      return part;
    });
    var body = concat(keep), head = new Uint8Array(12);
    head.set(b.subarray(0, 12));
    var size = body.length + 4;
    head[4] = size & 255; head[5] = (size >> 8) & 255; head[6] = (size >> 16) & 255; head[7] = (size >>> 24) & 255;
    return concat([head, body]);
  }
  function stripGif(b) {
    if (ascii(b, 0, 3) !== "GIF") { return null; }
    var p = 13, removed = false;
    if (b[10] & 0x80) { p += 3 * (1 << ((b[10] & 7) + 1)); }
    var parts = [b.subarray(0, p)], guard = 0;
    while (p < b.length && guard++ < 200000) {
      var t = b[p], start = p;
      if (t === 0x3B) { parts.push(b.subarray(p, p + 1)); break; }
      if (t === 0x21) {
        var label = b[p + 1], q = p + 2, appId = label === 0xFF && b[q] === 11 ? ascii(b, q + 1, 11) : "";
        while (q < b.length && b[q] !== 0) { q += b[q] + 1; }
        q++;
        var drop = label === 0xFE || (label === 0xFF && appId !== "NETSCAPE2.0" && appId !== "ANIMEXTS1.0");
        if (drop) { removed = true; } else { parts.push(b.subarray(start, q)); }
        p = q;
      } else if (t === 0x2C) {
        var f = b[p + 9], q2 = p + 10;
        if (f & 0x80) { q2 += 3 * (1 << ((f & 7) + 1)); }
        q2++;
        while (q2 < b.length && b[q2] !== 0) { q2 += b[q2] + 1; }
        q2++;
        parts.push(b.subarray(start, q2)); p = q2;
      } else { return null; }
    }
    return removed ? concat(parts) : null;
  }
  Img.stripMetadata = async function (blob, type) {
    var b = new Uint8Array(await blob.arrayBuffer()), out = null;
    try {
      out = type === "image/jpeg" ? stripJpeg(b) : type === "image/png" ? stripPng(b) : type === "image/webp" ? stripWebp(b) : type === "image/gif" ? stripGif(b) : null;
    } catch (e) { out = null; }
    return out ? new Blob([out], { type: type }) : blob;
  };
  Img.hasMetadata = async function (blob, type) {
    var s = await Img.stripMetadata(blob, type);
    return s !== blob;
  };

  function fail(code) { var e = new Error(code); e.code = code; return e; }
  Img.addUserImage = async function (blob) {
    if (!blob || !blob.size) { throw fail("format"); }
    if (blob.size > Img.MAX_MB * 1048576) { throw fail("size"); }
    var head = new Uint8Array(await blob.slice(0, Math.min(blob.size, 65536)).arrayBuffer());
    var type = CS.imageType(head);
    if (Img.TYPES.indexOf(type) < 0) { throw fail(/^....ftyp(heic|heix|hevc|mif1|msf1|avif|avis)/.test(String.fromCharCode.apply(null, head.subarray(0, 12))) ? "phone" : "format"); }
    var sz = await CS.imageDims(blob, type, head);
    if (!sz || !sz.w || !sz.h) { throw fail("broken"); }
    if (sz.w * sz.h > CS.LIMITS.MAX_IMG_MP * 1e6 || sz.w > 30000 || sz.h > 30000) { throw fail("pixels"); }
    var origHash = await Img.hashBlob(blob);
    var known = byOriginal.get(origHash);
    Img.lastReduced = false;
    if (known && CS.assets.has(known)) { return known; }
    var out = await optimize(blob, type, sz);
    Img.lastReduced = !!(out.small || (out.blob !== blob && out.blob.size < blob.size * 0.9));
    if (Img.lastReduced && !Img.quiet && CS.Editor && CS.Editor.toast) { CS.Editor.toast(Img.REDUCED); }
    var hash = await Img.hashBlob(out.blob);
    var same = await Img.findByHash(hash);
    if (same) { byOriginal.set(origHash, same); return same; }
    var id = await CS.addAsset(out.blob, null, { trusted: true });
    if (!id) { throw fail("broken"); }
    CS.assets.get(id).hash = hash;
    byOriginal.set(origHash, id);
    return id;
  };
  Img.REDUCED = "La hemos reducido para que el curso pese menos.";
  async function pngAlpha(blob, sz) {
    try {
      var bm = await createImageBitmap(blob), c = document.createElement("canvas"); c.width = sz.w; c.height = sz.h;
      var x = c.getContext("2d"); x.drawImage(bm, 0, 0); bm.close();
      var px = x.getImageData(0, 0, c.width, c.height).data, a = false;
      for (var i = 3; i < px.length; i += 4) { if (px[i] < 255) { a = true; break; } }
      c.width = c.height = 0; return a;
    } catch (e) { return false; }
  }
  async function optimize(blob, type, sz) {
    var big = Math.max(sz.w, sz.h) > Img.MAX_SIDE;
    if (type === "image/gif" || (type === "image/png" && !big && await pngAlpha(blob, sz))) {
      try { var t0 = await createImageBitmap(blob, { resizeWidth: 8, resizeHeight: 8 }); t0.close(); } catch (e) { throw fail("broken"); }
      return { blob: await Img.stripMetadata(new Blob([blob], { type: type }), type), kept: true };
    }
    if (type === "image/webp" && !big && !(await Img.hasMetadata(blob, type))) {
      try { var t = await createImageBitmap(blob, { resizeWidth: 8, resizeHeight: 8 }); t.close(); } catch (e) { throw fail("broken"); }
      return { blob: new Blob([blob], { type: type }) };
    }
    var k = Math.min(1, Img.MAX_SIDE / Math.max(sz.w, sz.h));
    var tw = Math.max(1, Math.round(sz.w * k)), th = Math.max(1, Math.round(sz.h * k)), bm;
    try { bm = await createImageBitmap(blob, { resizeWidth: tw, resizeHeight: th, resizeQuality: "high" }); } catch (e) { throw fail("broken"); }
    var c = document.createElement("canvas");
    c.width = bm.width; c.height = bm.height;
    var ctx = c.getContext("2d");
    ctx.drawImage(bm, 0, 0);
    bm.close();
    var res = await new Promise(function (r) { c.toBlob(r, "image/webp", 0.85); });
    if (!res || res.type !== "image/webp") {
      var px = ctx.getImageData(0, 0, c.width, c.height).data, alpha = false;
      for (var i = 3; i < px.length; i += 4) { if (px[i] < 255) { alpha = true; break; } }
      res = await new Promise(function (r) { c.toBlob(r, alpha ? "image/png" : "image/jpeg", 0.85); });
    }
    c.width = c.height = 0;
    if (!res) { throw fail("broken"); }
    return { blob: res, small: k < 1 };
  }
  Img.errorText = function (code) {
    return {
      size: "La imagen pesa más de " + Img.MAX_MB + " MB. Redúcela o elige otra.",
      pixels: "La imagen tiene demasiados píxeles. El máximo es " + CS.LIMITS.MAX_IMG_MP + " megapíxeles (por ejemplo, 8000 × 5000).",
      broken: "No se ha podido abrir la imagen: parece incompleta o dañada. Prueba a guardarla de nuevo.",
      phone: "Es una foto en formato HEIC o AVIF (el de muchos móviles), que no se admite. Guárdala o expórtala como JPG o PNG y vuelve a intentarlo.",
      format: "Ese archivo no es una imagen válida. Elige una imagen JPG, PNG, WebP o GIF."
    }[code] || "No se ha podido añadir la imagen.";
  };
  Img.sizeWarning = function (ref, slot) {
    var a = ref && CS.assets.get(ref.asset);
    if (!a || !slot || !slot.minW || a.w >= slot.minW) { return ""; }
    return "La imagen mide " + a.w + " × " + a.h + " px: en esta celda puede verse borrosa. Para que se vea nítida, usa una de al menos " + slot.minW + " px de ancho.";
  };

  Img.cleanCopies = async function (ids) {
    var out = new Map(), list = Array.from(new Set(ids));
    for (var i = 0; i < list.length; i++) {
      var a = CS.assets.get(list[i]);
      if (a) { out.set(list[i], await Img.stripMetadata(a.blob, a.type)); }
    }
    return out;
  };
})();
