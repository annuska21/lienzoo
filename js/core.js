(function () {
  "use strict";
  var CS = window.CS = window.CS || {};

  CS.LIMITS = { MB: 50, MB_VIDEO: 500, PAGES: 150, W: 960, MAX_ZIP_MB: 700, MAX_IMG_MP: 40, VIDEO_MB: 200, COURSE_VIDEO_MB: 500 };

  var counter = 0;
  CS.uid = function (p) { counter++; return (p || "i") + Date.now().toString(36) + counter.toString(36) + Math.floor(Math.random() * 1e6).toString(36); };
  CS.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  CS.num = function (v, lo, hi, def) { var n = Number(v); return isFinite(n) ? CS.clamp(n, lo, hi) : def; };
  CS.ISO_MARKS = /\u2068\u2060|\u2060\u2069/g;
  CS.noIso = function (v) { return typeof v === "string" ? v.replace(CS.ISO_MARKS, "") : v; };
  CS.deepNoIso = function (o, d) {
    if (typeof o === "string") { return CS.noIso(o); }
    if (!o || typeof o !== "object" || (d || 0) > 30 || (typeof Blob !== "undefined" && o instanceof Blob) || ArrayBuffer.isView(o) || o instanceof ArrayBuffer) { return o; }
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) { o[i] = CS.deepNoIso(o[i], (d || 0) + 1); } return o; }
    if (Object.getPrototypeOf(o) !== Object.prototype) { return o; }
    Object.keys(o).forEach(function (k) { o[k] = CS.deepNoIso(o[k], (d || 0) + 1); });
    return o;
  };
  CS.str = function (v, max) { return typeof v === "string" ? CS.noIso(v).slice(0, max || 5000) : ""; };
  CS.color = function (c, def) { return typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c) ? c.toLowerCase() : def; };
  CS.mb = function (bytes) { if (bytes < 1048576) { return Math.max(1, Math.round(bytes / 1024)) + " KB"; } return (bytes / 1048576).toFixed(bytes < 10485760 ? 1 : 0).replace(".", CS.uiLang && CS.uiLang() === "en" ? "." : ",") + " MB"; };
  CS.$ = function (id) { return document.getElementById(id); };
  CS.h = function (tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) { return; }
        if (k === "text") { e.textContent = v; }
        else if (k === "class") { e.className = v; }
        else if (k.indexOf("on") === 0 && typeof v === "function") { e.addEventListener(k.slice(2), v); }
        else if (v === true) { e.setAttribute(k, ""); }
        else { e.setAttribute(k, v); }
      });
    }
    (children || []).forEach(function (c) { if (c != null) { e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
    if (CS.hHook) { CS.hHook(e, tag, attrs); }
    return e;
  };

  var TRACK_KEYS = { paginas: 1, preguntas: 1, repaso: 1, tipo: 1, exportacion: 1, nota: 1, idioma: 1, mb: 1, modo: 1, articulo: 1, util: 1 };
  CS.trackParams = function (props) {
    var out = {};
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (!TRACK_KEYS[k]) { return; }
      if (typeof v === "number" && isFinite(v)) { out[k] = Math.round(v); }
      else if (typeof v === "string" && /^[a-z0-9_#-]{1,48}$/.test(v)) { out[k] = v; }
    });
    return out;
  };
  CS.track = function (name, props) {
    try {
      if (!/^[a-z_]{1,40}$/.test(name)) { return; }
      props = CS.trackParams(props);
      if (typeof window.gtag === "function") { window.gtag("event", name, props); }
      if (typeof window.plausible === "function") { window.plausible(name, { props: props || {} }); }
    } catch (e) {  }
  };

  CS.sniff = function (buf) {
    var b = new Uint8Array(buf, 0, Math.min(1024, buf.byteLength));
    function at(i, arr) { for (var j = 0; j < arr.length; j++) { if (b[i + j] !== arr[j]) { return false; } } return true; }
    if (at(0, [0x50, 0x4B, 0x03, 0x04])) { return "zip"; }
    if (at(0, [0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1])) { return "ole"; }
    for (var i = 0; i + 4 < b.length; i++) {
      if (b[i] === 0x25 && b[i + 1] === 0x50 && b[i + 2] === 0x44 && b[i + 3] === 0x46 && b[i + 4] === 0x2D) { return "pdf"; }
    }
    return "unknown";
  };
  CS.imageType = function (u8) {
    if (u8.length < 12) { return null; }
    if (u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4E && u8[3] === 0x47) { return "image/png"; }
    if (u8[0] === 0xFF && u8[1] === 0xD8 && u8[2] === 0xFF) { return "image/jpeg"; }
    if (u8[0] === 0x47 && u8[1] === 0x49 && u8[2] === 0x46) { return "image/gif"; }
    if (u8[0] === 0x42 && u8[1] === 0x4D) { return "image/bmp"; }
    if (u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46 && u8[8] === 0x57 && u8[9] === 0x45 && u8[10] === 0x42 && u8[11] === 0x50) { return "image/webp"; }
    return null;
  };
  CS.extOf = function (type) { return { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/bmp": "bmp", "image/webp": "webp" }[type] || "bin"; };

  CS.zipReader = function (zip, totalMax) {
    var used = 0;
    function tooBig() { var e = new Error("El archivo es demasiado grande para abrirlo en el navegador."); e.friendly = e.message; return e; }
    function bytes(p, max) {
      var f = zip.file(p);
      if (!f) { return Promise.resolve(null); }
      return new Promise(function (resolve, reject) {
        var chunks = [], n = 0, stopped = false;
        var st = f.internalStream("uint8array");
        st.on("data", function (c) {
          if (stopped) { return; }
          n += c.length; used += c.length;
          if (n > max || used > totalMax) { stopped = true; st.pause(); reject(tooBig()); return; }
          chunks.push(c);
        }).on("error", function () { if (!stopped) { stopped = true; var e = new Error("El archivo está dañado."); e.friendly = e.message; reject(e); } })
          .on("end", function () {
            if (stopped) { return; }
            var out = new Uint8Array(n), o = 0;
            chunks.forEach(function (c) { out.set(c, o); o += c.length; });
            resolve(out);
          }).resume();
      });
    }
    return {
      bytes: bytes,
      text: function (p, max) { return bytes(p, max).then(function (u8) { return u8 ? new TextDecoder("utf-8").decode(u8) : null; }); }
    };
  };

  CS.assets = new Map();
  var decoded = new Map();
  var pending = new Map();
  var decodedPx = 0;
  var MAX_SIDE = 2000;
  var BUDGET_PX = 120e6;
  var listeners = [];
  CS.lastAssetError = null;
  CS.stats = { decodes: 0 };

  function u16(b, i, le) { return le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1]; }
  function u32(b, i, le) { return le ? (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) + b[i + 3] * 16777216 : b[i] * 16777216 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]); }
  CS.imageSize = function (b, type) {
    try {
      if (type === "image/png") { return { w: u32(b, 16), h: u32(b, 20) }; }
      if (type === "image/gif") { return { w: u16(b, 6, true), h: u16(b, 8, true) }; }
      if (type === "image/bmp") { return { w: Math.abs(u32(b, 18, true) | 0), h: Math.abs(u32(b, 22, true) | 0) }; }
      if (type === "image/webp") {
        var c = String.fromCharCode(b[12], b[13], b[14], b[15]);
        if (c === "VP8 ") { return { w: u16(b, 26, true) & 0x3fff, h: u16(b, 28, true) & 0x3fff }; }
        if (c === "VP8L") { var v = u32(b, 21, true); return { w: (v & 0x3fff) + 1, h: ((v >>> 14) & 0x3fff) + 1 }; }
        if (c === "VP8X") { return { w: (b[24] | (b[25] << 8) | (b[26] << 16)) + 1, h: (b[27] | (b[28] << 8) | (b[29] << 16)) + 1 }; }
        return null;
      }
      if (type === "image/jpeg") {
        var i = 2;
        while (i + 9 < b.length) {
          if (b[i] !== 0xFF) { i++; continue; }
          var m = b[i + 1];
          if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7) || m === 0xFF) { i++; continue; }
          if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { return { w: u16(b, i + 7), h: u16(b, i + 5) }; }
          i += 2 + u16(b, i + 2);
        }
      }
    } catch (e) { return null; }
    return null;
  };

  async function jpegInfo(blob) {
    var pos = 2, orient = 1, guard = 0;
    while (pos + 10 < blob.size && guard++ < 2000) {
      var h = new Uint8Array(await blob.slice(pos, pos + 10).arrayBuffer());
      if (h[0] !== 0xFF) { return null; }
      var m = h[1];
      if (m === 0xFF) { pos++; continue; }
      if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { pos += 2; continue; }
      var len = u16(h, 2);
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
        var w = u16(h, 7), hh = u16(h, 5);
        return orient >= 5 && orient <= 8 ? { w: hh, h: w } : { w: w, h: hh };
      }
      if (m === 0xE1 && len > 16) {
        var ex = new Uint8Array(await blob.slice(pos + 4, pos + 2 + Math.min(len, 65535)).arrayBuffer());
        if (ex[0] === 0x45 && ex[1] === 0x78 && ex[2] === 0x69 && ex[3] === 0x66) {
          var t = 6, le = ex[t] === 0x49;
          var ifd = t + u32(ex, t + 4, le), n = u16(ex, ifd, le);
          for (var k = 0; k < n && ifd + 2 + k * 12 + 10 <= ex.length; k++) {
            var e = ifd + 2 + k * 12;
            if (u16(ex, e, le) === 0x0112) { orient = u16(ex, e + 8, le); }
          }
        }
      }
      pos += 2 + len;
    }
    return null;
  }

  async function gifInfo(blob) {
    if (blob.size > 40 * 1048576) { return null; }
    var b = new Uint8Array(await blob.arrayBuffer());
    if (b.length < 13) { return null; }
    var w = u16(b, 6, true), h = u16(b, 8, true), p = 13, frames = 0;
    if (b[10] & 0x80) { p += 3 * (1 << ((b[10] & 7) + 1)); }
    while (p < b.length && frames < 100000) {
      var t = b[p];
      if (t === 0x3B) { break; }
      if (t === 0x21) {
        p += 2;
        while (p < b.length && b[p] !== 0) { p += b[p] + 1; }
        p++;
      } else if (t === 0x2C) {
        if (p + 10 > b.length) { break; }
        frames++;
        w = Math.max(w, u16(b, p + 1, true) + u16(b, p + 5, true));
        h = Math.max(h, u16(b, p + 3, true) + u16(b, p + 7, true));
        var f = b[p + 9]; p += 10;
        if (f & 0x80) { p += 3 * (1 << ((f & 7) + 1)); }
        p++;
        while (p < b.length && b[p] !== 0) { p += b[p] + 1; }
        p++;
      } else { break; }
    }
    return frames ? { w: w, h: h } : null;
  }

  CS.imageDims = function (blob, type, head) {
    if (type === "image/jpeg") { return jpegInfo(blob); }
    if (type === "image/gif") { return gifInfo(blob); }
    return Promise.resolve(CS.imageSize(head, type));
  };
  CS.addAsset = async function (blob, id, opts) {
    CS.lastAssetError = "format";
    var head = new Uint8Array(await blob.slice(0, Math.min(blob.size, 65536)).arrayBuffer());
    var type = CS.imageType(head);
    if (!type) { return null; }
    var sz = type === "image/jpeg" ? await jpegInfo(blob) : type === "image/gif" ? await gifInfo(blob) : CS.imageSize(head, type);
    if (!sz || !sz.w || !sz.h) { return null; }
    if (sz.w * sz.h > CS.LIMITS.MAX_IMG_MP * 1e6 || sz.w > 30000 || sz.h > 30000) { CS.lastAssetError = "pixels"; return null; }
    var typed = blob.type === type ? blob : new Blob([blob], { type: type });
    if (!(opts && opts.trusted)) {
      try { var test = await createImageBitmap(typed, { resizeWidth: 8, resizeHeight: 8 }); test.close(); }
      catch (e) { CS.lastAssetError = "broken"; return null; }
    }
    id = id || CS.uid("a");
    CS.assets.set(id, { blob: typed, type: type, w: sz.w, h: sz.h });
    CS.lastAssetError = null;
    return id;
  };

  var pins = new Map();
  function pinned(id) { var p = false; pins.forEach(function (set) { if (set.has(id)) { p = true; } }); return p; }
  function evict() {
    var ids = Array.from(decoded.keys());
    for (var i = 0; i < ids.length && decodedPx > BUDGET_PX; i++) {
      if (pinned(ids[i])) { continue; }
      var bm = decoded.get(ids[i]);
      decodedPx -= bm.width * bm.height;
      try { bm.close(); } catch (e) {}
      decoded.delete(ids[i]);
    }
  }
  var queue = Promise.resolve();
  function decode(id) {
    if (decoded.has(id)) { return Promise.resolve(decoded.get(id)); }
    if (pending.has(id)) { return pending.get(id); }
    var a = CS.assets.get(id);
    if (!a) { return Promise.resolve(null); }
    var p = queue.then(function () {
      if (!CS.assets.has(id)) { return null; }
      var k = Math.min(1, MAX_SIDE / Math.max(a.w, a.h));
      var opt = k < 1 ? { resizeWidth: Math.max(1, Math.round(a.w * k)), resizeHeight: Math.max(1, Math.round(a.h * k)), resizeQuality: "high" } : undefined;
      return createImageBitmap(a.blob, opt).then(function (bm) {
        pending.delete(id);
        if (!CS.assets.has(id)) { bm.close(); return null; }
        if (bm.width * bm.height > Math.max(a.w * a.h * 1.01, 1) && bm.width * bm.height > MAX_SIDE * MAX_SIDE) { bm.close(); return null; }
        decoded.set(id, bm); decodedPx += bm.width * bm.height; CS.stats.decodes++;
        evict();
        listeners.forEach(function (fn) { try { fn(id); } catch (e) {} });
        return bm;
      }, function () { pending.delete(id); return null; });
    });
    queue = p.then(function () {}, function () {});
    pending.set(id, p);
    return p;
  }
  CS.image = function (id) {
    var bm = decoded.get(id);
    if (bm) { decoded.delete(id); decoded.set(id, bm); }
    return bm || null;
  };
  CS.onImageReady = function (fn) { listeners.push(fn); };
  CS.slideAssets = function (slide, which) {
    var ids = [];
    var fa = slide && (slide.type === "layout" || slide.type === "content") && CS.bgOf ? CS.bgOf(slide).asset : slide && slide.bg && slide.bg.asset;
    if (fa) { ids.push(fa); }
    var fp = CS.framed && CS.Editor && CS.Editor.project && CS.framed(slide, CS.Editor.project) ? CS.bgOf(CS.frameBgSlide(), CS.Editor.project.theme) : null;
    if (fp && fp.asset) { ids.push(fp.asset); }
    ((slide && slide.elements) || []).concat((slide && slide.cells) || []).forEach(function (e) { ids = ids.concat(CS.elementAssets ? CS.elementAssets(e, which === "pdf" ? "pdf" : true) : []); });
    if (slide && CS.Img && slide.type !== "layout") { ids = ids.concat(CS.Img.assetsOf(slide, which === "pdf" ? "pdf" : "canvas")); }
    if (CS.Tpl && CS.Editor && CS.Editor.project) { ids = ids.concat(CS.Tpl.assets(CS.Editor.project, slide)); }
    return ids;
  };
  CS.ensureImages = function (slide, key, which) {
    var ids = CS.slideAssets(slide, which);
    pins.set(key || "default", new Set(ids));
    var fb = slide && (slide.type === "layout" || slide.type === "content") && CS.bgOf ? CS.bgOf(slide) : null;
    var extra = fb && fb.preset ? [CS.loadFondo(fb.preset, fb.th)] : [];
    var ff = CS.framed && CS.Editor && CS.Editor.project && CS.framed(slide, CS.Editor.project) ? CS.bgOf(CS.frameBgSlide(), CS.Editor.project.theme) : null;
    if (ff && ff.preset) { extra.push(CS.loadFondo(ff.preset, ff.th)); }
    return Promise.all(ids.map(decode).concat(extra)).then(function () { ids.forEach(function (i) { CS.image(i); }); });
  };
  CS.unpin = function (key) { pins.delete(key || "default"); evict(); };
  CS.removeAsset = function (id) {
    var b = decoded.get(id);
    if (b) { decodedPx -= b.width * b.height; try { b.close(); } catch (e) {} }
    decoded.delete(id); CS.assets.delete(id);
  };
  CS.clearAssets = function () {
    decoded.forEach(function (b) { try { b.close(); } catch (e) {} });
    decoded.clear(); CS.assets.clear(); pins.clear(); decodedPx = 0;
    CS.media.clear();
  };

  CS.media = new Map();
  CS.videoType = function (u8) {
    if (u8.length < 12) { return null; }
    if (u8[4] === 0x66 && u8[5] === 0x74 && u8[6] === 0x79 && u8[7] === 0x70) { return "video/mp4"; }
    if (u8[0] === 0x1A && u8[1] === 0x45 && u8[2] === 0xDF && u8[3] === 0xA3) { return "video/webm"; }
    return null;
  };
  CS.addVideo = async function (blob, id) {
    CS.lastAssetError = "format";
    if (blob.size > CS.LIMITS.VIDEO_MB * 1048576) { CS.lastAssetError = "size"; return null; }
    var type = CS.videoType(new Uint8Array(await blob.slice(0, 16).arrayBuffer()));
    if (!type) { return null; }
    var ok = null;
    try { ok = await CS.videoCodecsOk(blob, type); } catch (e) { ok = null; }
    if (!ok) { CS.lastAssetError = ok === null ? "damaged" : "codec"; return null; }
    if (CS.sinDatos) { var limpio = await CS.sinDatos(blob.type === type ? blob : new Blob([blob], { type: type }), type), sigue = null; try { sigue = await CS.videoCodecsOk(limpio, type); } catch (e) { sigue = null; } if (sigue) { blob = limpio; } }
    id = id || CS.uid("v");
    CS.media.set(id, { blob: blob.type === type ? blob : new Blob([blob], { type: type }), type: type });
    CS.lastAssetError = null;
    return id;
  };
  var MP4_VIDEO = ["avc1", "avc3"], MP4_AUDIO = ["mp4a"];
  var WEBM_VIDEO = ["V_VP8", "V_VP9"], WEBM_AUDIO = ["A_OPUS", "A_VORBIS"];
  function fourcc(u8, o) { return String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]); }
  function u32be(u8, o) { return ((u8[o] << 24) >>> 0) + (u8[o + 1] << 16) + (u8[o + 2] << 8) + u8[o + 3]; }
  function mp4Tracks(u8, start, end, out, handler, depth) {
    if (depth > 8) { return; }
    var o = start, n = 0;
    while (o + 8 <= end && n++ < 4000) {
      var len = u32be(u8, o), t = fourcc(u8, o + 4), hdr = 8;
      if (len === 1) { if (o + 16 > end) { return; } len = u32be(u8, o + 8) * 4294967296 + u32be(u8, o + 12); hdr = 16; }
      else if (len === 0) { len = end - o; }
      if (len < hdr || o + len > end) { return; }
      if (t === "trak") { var tr = { h: "", c: [] }; out.push(tr); mp4Tracks(u8, o + hdr, o + len, out, tr, depth + 1); }
      else if (t === "mdia" || t === "minf" || t === "stbl") { mp4Tracks(u8, o + hdr, o + len, out, handler, depth + 1); }
      else if (t === "hdlr" && handler && !handler.h && o + hdr + 12 <= end) { handler.h = fourcc(u8, o + hdr + 8); }
      else if (t === "stsd" && handler) {
        var e = o + hdr + 8, m = 0;
        while (e + 8 <= o + len && m++ < 16) { var el = u32be(u8, e); handler.c.push(fourcc(u8, e + 4)); if (el < 8) { break; } e += el; }
      }
      o += len;
    }
  }
  CS.videoCodecs = async function (blob, type) {
    var tracks = [];
    if (type === "video/webm") {
      var s = new Uint8Array(await blob.slice(0, 4 * 1048576).arrayBuffer());
      for (var i = 0; i + 2 < s.length; i++) {
        if (s[i] !== 0x86 || (s[i + 1] & 0xF0) !== 0x80) { continue; }
        var l = s[i + 1] & 0x0F, id = "";
        if (!l || i + 2 + l > s.length) { continue; }
        for (var k = 0; k < l; k++) { var ch = s[i + 2 + k]; if (ch < 0x21 || ch > 0x7E) { id = ""; break; } id += String.fromCharCode(ch); }
        if (/^[VA]_[A-Z0-9_\/]+$/.test(id)) { tracks.push({ h: id[0] === "V" ? "vide" : "soun", c: [id.split("/")[0]] }); }
      }
      return tracks;
    }
    var off = 0, size = blob.size, guard = 0;
    while (off + 8 <= size && guard++ < 2000) {
      var h = new Uint8Array(await blob.slice(off, off + 16).arrayBuffer());
      var len = u32be(h, 0), t = fourcc(h, 4), hdr = 8;
      if (len === 1) { len = u32be(h, 8) * 4294967296 + u32be(h, 12); hdr = 16; } else if (len === 0) { len = size - off; }
      if (len < hdr) { break; }
      if (t === "moov") {
        if (len > 64 * 1048576 || off + len > size) { break; }
        var mv = new Uint8Array(await blob.slice(off + hdr, off + len).arrayBuffer());
        mp4Tracks(mv, 0, mv.length, tracks, null, 0);
        break;
      }
      off += len;
    }
    return tracks;
  };
  CS.videoCodecsOk = async function (blob, type) {
    var tracks = await CS.videoCodecs(blob, type), vids = 0;
    if (!tracks.length) { return null; }
    var V = type === "video/webm" ? WEBM_VIDEO : MP4_VIDEO, A = type === "video/webm" ? WEBM_AUDIO : MP4_AUDIO;
    for (var i = 0; i < tracks.length; i++) {
      var tr = tracks[i];
      if (tr.h === "vide") { vids++; if (!tr.c.length || tr.c.some(function (c) { return V.indexOf(c) < 0; })) { return false; } }
      else if (tr.h === "soun") { if (tr.c.some(function (c) { return A.indexOf(c) < 0; })) { return false; } }
    }
    return vids > 0;
  };
  CS.addCaptions = async function (blob, id) {
    CS.lastAssetError = "format";
    if (blob.size > 2 * 1048576) { CS.lastAssetError = "size"; return null; }
    var u8 = new Uint8Array(await blob.arrayBuffer()), txt, u16 = u8[0] === 0xFF && u8[1] === 0xFE ? "utf-16le" : u8[0] === 0xFE && u8[1] === 0xFF ? "utf-16be" : "";
    try { txt = new TextDecoder(u16 || "utf-8", { fatal: !u16 }).decode(u8); } catch (e) { txt = new TextDecoder("windows-1252").decode(u8); }
    if (!/^\uFEFF?WEBVTT/.test(txt)) { return null; }
    id = id || CS.uid("t");
    CS.media.set(id, { blob: new Blob([txt], { type: "text/vtt" }), type: "text/vtt" });
    CS.lastAssetError = null;
    return id;
  };
  CS.extOfMedia = function (type) { return { "video/mp4": "mp4", "video/webm": "webm", "text/vtt": "vtt", "application/x-lzstories": "lzstories" }[type] || (CS.Medios && CS.Medios.extOf(type)) || "bin"; };

  var YT_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com", "youtu.be"];
  var VM_HOSTS = ["vimeo.com", "www.vimeo.com", "player.vimeo.com"];
  function parseStart(t) {
    var m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(String(t || "").trim());
    if (!m) { return 0; }
    var n = (parseInt(m[1] || 0, 10) * 3600) + (parseInt(m[2] || 0, 10) * 60) + parseInt(m[3] || 0, 10);
    return Math.max(0, Math.min(86400, n || 0));
  }
  CS.embedUrl = function (input) {
    var raw = String(input || "").trim();
    if (raw.length > 3000) { return null; }
    var m = /^<iframe\b[^>]*?\ssrc\s*=\s*(["'])([^"'<>]+)\1[^>]*>\s*(<\/iframe>)?\s*$/i.exec(raw);
    if (m) { raw = m[2].replace(/&amp;/g, "&"); }
    if (/^\/\//.test(raw)) { raw = "https:" + raw; }
    if (!/^https?:\/\//i.test(raw)) { return null; }
    var u;
    try { u = new URL(raw); } catch (e) { return null; }
    if (u.username || u.password || u.port) { return null; }
    var host = u.hostname.toLowerCase();
    var start = parseStart(u.searchParams.get("start") || u.searchParams.get("t") || (/^t=(.+)$/.exec(u.hash.slice(1)) || [])[1] || "");
    if (YT_HOSTS.indexOf(host) >= 0) {
      var id = host === "youtu.be" ? u.pathname.split("/")[1] :
        (u.pathname === "/watch" ? u.searchParams.get("v") : (/^\/(embed|shorts|live|v)\/([^/]+)\/?$/.exec(u.pathname) || [])[2]);
      if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) { return null; }
      return { provider: "YouTube", id: id, start: start,
        url: "https://www.youtube-nocookie.com/embed/" + id + "?rel=0" + (start ? "&start=" + start : ""),
        page: "https://www.youtube.com/watch?v=" + id };
    }
    if (VM_HOSTS.indexOf(host) >= 0) {
      var vm = host === "player.vimeo.com" ? /^\/video\/(\d{3,12})\/?$/.exec(u.pathname) : /^\/(?:channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d{3,12})(?:\/([0-9a-f]{6,20}))?\/?$/.exec(u.pathname);
      if (!vm) { return null; }
      var hash = vm[2] || u.searchParams.get("h");
      if (hash && !/^[0-9a-f]{6,20}$/.test(hash)) { hash = null; }
      return { provider: "Vimeo", id: vm[1], hash: hash || "", start: start,
        url: "https://player.vimeo.com/video/" + vm[1] + "?dnt=1" + (hash ? "&h=" + hash : "") + (start ? "#t=" + start + "s" : ""),
        page: "https://vimeo.com/" + vm[1] + (hash ? "/" + hash : "") };
    }
    return null;
  };
  CS.embedSrc = function (el) {
    var e = CS.embedUrl(el.page || el.url);
    if (!e) { return null; }
    if (!el.loop) { return e.url; }
    if (e.provider === "YouTube") { return e.url.replace("?rel=0", "?rel=0&loop=1&playlist=" + e.id); }
    return e.url.replace("?dnt=1", "?dnt=1&loop=1");
  };
  CS.safeLink = function (input) {
    var raw = String(input || "").trim();
    if (raw.length > 2000 || !/^https?:\/\//i.test(raw)) { return null; }
    var u;
    try { u = new URL(raw); } catch (e) { return null; }
    if (u.username || u.password || (u.protocol !== "https:" && u.protocol !== "http:")) { return null; }
    var href = u.href.replace(/'/g, "%27");
    return /^https?:\/\/[^\s"'<>\\]+$/i.test(href) && href.length <= 2000 ? href : null;
  };

  CS.probeVideo = function (blob, wantPoster) {
    return new Promise(function (resolve) {
      var v = document.createElement("video"), url = URL.createObjectURL(blob), done = false;
      v.muted = true; v.preload = "auto"; v.playsInline = true;
      function finish(res) { if (done) { return; } done = true; v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url); resolve(res); }
      var timer = setTimeout(function () { finish(null); }, 8000);
      v.onerror = function () { clearTimeout(timer); finish(null); };
      v.onloadedmetadata = function () {
        if (!v.videoWidth || !v.videoHeight || !isFinite(v.duration) || v.duration <= 0) { clearTimeout(timer); finish(null); return; }
        if (!wantPoster) { clearTimeout(timer); finish({ w: v.videoWidth, h: v.videoHeight, duration: v.duration }); return; }
        v.currentTime = Math.min(1, v.duration / 2);
      };
      v.onseeked = function () {
        clearTimeout(timer);
        var k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
        var c = document.createElement("canvas");
        c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
        try { c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); } catch (e) { finish({ w: v.videoWidth, h: v.videoHeight, duration: v.duration }); return; }
        c.toBlob(function (pb) { finish({ w: v.videoWidth, h: v.videoHeight, duration: v.duration, poster: pb }); }, "image/jpeg", 0.85);
      };
      v.src = url;
    });
  };
  CS.mediaBytes = function (project) {
    var n = 0;
    CS.usedMedia(project).forEach(function (id) { var m = CS.media.get(id); if (m) { n += m.blob.size; } });
    return n;
  };

  CS.usedAssets = function (project) {
    var used = new Set();
    if (project.theme && project.theme.fondo && project.theme.fondo.asset) { used.add(project.theme.fondo.asset); }
    project.slides.forEach(function (s) {
      if (s.bg && s.bg.asset) { used.add(s.bg.asset); }
      (s.elements || []).concat(s.cells || []).forEach(function (e) { CS.elementAssets(e).forEach(function (id) { used.add(id); }); });
      if (CS.Img) { CS.Img.assetsOf(s, "all").forEach(function (id) { used.add(id); }); }
    });
    if (CS.Tpl) { CS.Tpl.allAssets(project).forEach(function (id) { used.add(id); }); }
    if (project.trm && CS.Idiomas) { CS.Idiomas.layerResources(project).assets.forEach(function (id) { used.add(id); }); }
    return used;
  };
  CS.usedMedia = function (project) {
    var used = new Set();
    project.slides.forEach(function (s) {
      (s.elements || []).concat(s.cells || []).forEach(function (e) { if (e && e.media) { used.add(e.media); } if (e && e.captions) { used.add(e.captions); } });
      if (CS.Conversa) { CS.Conversa.media(s).forEach(function (id) { used.add(id); }); }
      if (CS.Historia) { CS.Historia.media(s).forEach(function (id) { used.add(id); }); }
      if (CS.Narracion) { CS.Narracion.media(s).forEach(function (id) { used.add(id); }); }
    });
    CS.pointVideos(project).forEach(function (b) { if (b.media) { used.add(b.media); } if (b.captions) { used.add(b.captions); } });
    if (project.trm && CS.Idiomas) { CS.Idiomas.layerResources(project).media.forEach(function (id) { used.add(id); }); }
    return used;
  };
  CS.pointVideos = function (project) {
    var out = [];
    (project && project.slides || []).forEach(function (s) {
      (s.cells || []).forEach(function (e) { if (e && e.kind === "hotspots") { (e.points || []).forEach(function (p) { (p && p.blocks || []).forEach(function (b) { if (b && b.t === "video") { out.push(b); } }); }); } });
    });
    return out;
  };

  var SERIF = /(serif display|fraunces|source serif|cambria|times|georgia|garamond|book antiqua|palatino|constantia|baskerville|bodoni|didot|minion|rockwell)/i;
  var MONO = /(courier|consolas|mono)/i;
  CS.FONTS = ["Manrope", "DM Serif Display", "Arial", "Verdana", "Georgia", "Times New Roman", "Courier New"];
  CS.fontStack = function (name) {
    var n = String(name || "Manrope").replace(/[^\w \-]/g, "").trim() || "Manrope";
    var fb = MONO.test(n) ? '"Courier New", monospace' : (SERIF.test(n) ? 'Georgia, "Times New Roman", serif' : 'Manrope, Arial, "Helvetica Neue", sans-serif');
    if (/^calibri/i.test(n)) { fb = 'Carlito, ' + fb; }
    return '"' + n + '", ' + fb;
  };
  CS.loadFonts = function (names) {
    if (!document.fonts || !document.fonts.load) { return Promise.resolve(); }
    var list = ["Manrope", "DM Serif Display"].concat(names || []);
    return Promise.all(list.map(function (n) {
      return Promise.all(["400", "700"].map(function (w) { return document.fonts.load(w + " 16px " + CS.fontStack(n)).catch(function () {}); }));
    })).then(function () {}, function () {});
  };

  CS.textStyle = function (o) {
    o = o || {};
    return {
      font: CS.str(o.font, 60).replace(/[^\w \-]/g, "") || "Manrope",
      size: CS.num(o.size, 4, 300, 28),
      color: CS.color(o.color, "#141414"),
      bold: !!o.bold, italic: !!o.italic,
      align: ["left", "center", "right", "justify"].indexOf(o.align) >= 0 ? o.align : "left",
      valign: ["top", "middle", "bottom"].indexOf(o.valign) >= 0 ? o.valign : "top"
    };
  };

  var CT = window.LzCursoTextos;
  CS.COURSE_LANGS = CT ? CT.LANGS.slice() : ["es", "en"];
  CS.cl = function (l) { return CT ? CT.norm(l) : (l === "en" ? "en" : "es"); };
  CS.langNameEs = function (l) { return { es: "español", en: "inglés", pt: "portugués (Brasil)", fr: "francés" }[CS.cl(l)]; };
  CS.uiLang = function () { return CS.cl(window.CuriI18n && window.CuriI18n.lang); };
  var FW = { textos: { es: "textos", en: "texts", pt: "textos", fr: "textes" }, todos: { es: "todos-los-textos", en: "all-texts", pt: "todos-os-textos", fr: "tous-les-textes" },
    idiomas: { es: "idiomas", en: "languages", pt: "idiomas", fr: "langues" } };
  CS.fileWord = function (k) { var w = FW[k] || {}; return w[CS.uiLang()] || w.es || k; };
  CS.ct = function (es, lang) {
    if (arguments.length < 2) { var p0 = CS.Editor && CS.Editor.project; lang = p0 ? p0.lang : CS.uiLang(); }
    return CT ? CT.t(es, lang) : es;
  };
  CS.pct = function (lang) { var l = CS.cl(lang); return l === "en" || l === "pt" ? "%" : " %"; };
  var DFLT = { course: "Curso sin título", secUntitled: "Sección sin título", secDefault: "Sección predeterminada" };
  CS.dflt = function (k, lang) { if (!lang) { lang = CS.Editor && CS.Editor.project ? CS.Editor.project.lang : CS.uiLang(); } return CS.ct(DFLT[k], lang); };
  CS.isDfltTitle = function (t) { return CS.COURSE_LANGS.some(function (l) { return t === CS.ct(DFLT.course, l); }); };
  CS.newProject = function (size) {
    var th = CS.cleanTheme ? CS.cleanTheme(null) : null, lima = CS.THEME_COMBOS && CS.THEME_COMBOS.filter(function (c) { return c.id === "lima"; })[0];
    if (th && lima) { th.primary = lima.primary; th.secondary = lima.secondary; th.text = lima.text; }
    return {
      format: "curiosea-editor", version: 1,
      title: CS.dflt("course", CS.uiLang()), lang: CS.uiLang(), accent: th ? th.primary : "#1a73c9",
      passScore: 80, attempts: 0, credit: false,
      theme: th, nav: "free", a11y: true, a11yReq: true, menu: true, keep: "last", customColors: [],
      completion: "view", shuffle: false, showCorrect: true,
      resume: "ask", progressBar: "pct",
      pretest: false, pretestPct: 80,
      size: size || { w: CS.LIMITS.W, h: 540 },
      eqv: 2,
      slides: []
    };
  };
  CS.newContentSlide = function (bgColor) {
    return { id: CS.uid("s"), type: "content", bg: { color: bgColor || "#ffffff", asset: null }, elements: [], alt: "" };
  };
  CS.newQuestion = function (qtype, lang) {
    if (CS.Ex && CS.Ex.TYPES.indexOf(qtype) >= 0) { return CS.Ex.make(qtype, lang); }
    var lg = lang;
    var q = { id: CS.uid("s"), type: "question", qtype: qtype || "single", prompt: "", options: [], fbOk: "", fbKo: "" };
    if (q.qtype === "truefalse") {
      q.options = [{ id: CS.uid("o"), text: CS.ct("Verdadero", lg), correct: true }, { id: CS.uid("o"), text: CS.ct("Falso", lg), correct: false }];
    } else {
      q.options = [{ id: CS.uid("o"), text: "", correct: true }, { id: CS.uid("o"), text: "", correct: false }, { id: CS.uid("o"), text: "", correct: false }];
    }
    return q;
  };
  CS.PB_MODES = ["full", "pct", "line", "ring", "none"];
  CS.newIndex = function () { return { id: CS.uid("s"), type: "index" }; };
  CS.newResult = function () { return { id: "sresult", type: "result", passTitle: "", passMsg: "", failTitle: "", failMsg: "", credit: "", endTitle: "", endMsg: "" }; };

  CS.newText = function (project, text) {
    var W = project.size.w, H = project.size.h;
    return { id: CS.uid("e"), kind: "shape", geom: "rect", x: Math.round(W * 0.1), y: Math.round(H * 0.4), w: Math.round(W * 0.8), h: Math.round(H * 0.16),
      fill: null, stroke: null, opacity: 1, rot: 0, radius: 0.12, inset: { l: 8, t: 6, r: 8, b: 6 },
      text: text || CS.ct("Escribe tu texto", project ? project.lang : "es"),
      style: CS.textStyle({ size: 32, font: "Manrope", color: "#141414" }) };
  };
  CS.newShape = function (project, geom) {
    var W = project.size.w, H = project.size.h, s = Math.round(Math.min(W, H) * 0.3);
    return { id: CS.uid("e"), kind: "shape", geom: geom || "rect", x: Math.round((W - s * 1.4) / 2), y: Math.round((H - s) / 2), w: Math.round(s * 1.4), h: s,
      fill: { type: "solid", color: "#c7d129", alpha: 1 }, stroke: null, opacity: 1, rot: 0, radius: 0.12, inset: { l: 10, t: 8, r: 10, b: 8 },
      text: "", style: CS.textStyle({ size: 24, align: "center", valign: "middle" }) };
  };
  CS.newImage = function (project, assetId) {
    var a = CS.assets.get(assetId), W = project.size.w, H = project.size.h;
    var r = a ? a.w / a.h : 1.5, w = W * 0.5, h = w / r;
    if (h > H * 0.7) { h = H * 0.7; w = h * r; }
    return { id: CS.uid("e"), kind: "image", asset: assetId, x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w: Math.round(w), h: Math.round(h),
      fit: "stretch", crop: null, opacity: 1, rot: 0, alt: "" };
  };

  CS.newVideo = function (project, o) {
    var W = project.size.w, H = project.size.h, w = W * 0.6, h = w * 9 / 16;
    if (h > H * 0.7) { h = H * 0.7; w = h * 16 / 9; }
    return { id: CS.uid("e"), kind: "video", x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w: Math.round(w), h: Math.round(h),
      rot: 0, opacity: 1, source: o.source, media: o.media || null, captions: o.captions || null, url: o.url || "", page: o.page || "",
      provider: o.provider || "", poster: o.poster || null, title: o.title || CS.ct("Vídeo", project ? project.lang : "es"),
      loop: !!o.loop, required: o.source === "file" && !!o.required };
  };

  CS.plainText = function (el) {
    if (el.paras && el.paras.length) {
      return el.paras.map(function (p) { return (p.bullet ? p.bullet + " " : "") + p.runs.map(function (r) { return r.text; }).join(""); }).join("\n");
    }
    return el.text || "";
  };
  CS.flatten = function (el) {
    if (!el.paras || !el.paras.length) { return; }
    var best = null, bestLen = -1;
    el.paras.forEach(function (p) { p.runs.forEach(function (r) { var l = r.text.trim().length; if (l > bestLen) { bestLen = l; best = { r: r, p: p }; } }); });
    var text = CS.plainText(el);
    var links = [];
    el.paras.forEach(function (p) { p.runs.forEach(function (r) { if (r.link && links.indexOf(r.link) < 0) { links.push(r.link); } }); });
    if (links.length === 1 && !el.link) { el.link = links[0]; }
    if (best) {
      el.style = CS.textStyle({ font: best.r.font, size: best.r.size, color: best.r.color, bold: best.r.bold, italic: best.r.italic,
        align: best.p.align, valign: el.style ? el.style.valign : "top" });
    }
    el.text = text;
    delete el.paras;
  };

  CS.decIdx = function (s) {
    if (!s || s.type !== "layout" || !Array.isArray(s.cells)) { return -1; }
    for (var i = 0; i < s.cells.length; i++) { if (s.cells[i] && s.cells[i].kind === "decision") { return i; } }
    return -1;
  };
  CS.isDec = function (s) { return !!s && (s.type === "decision" || CS.decIdx(s) >= 0); };
  CS.decOf = function (s) { if (!s) { return null; } if (s.type === "decision") { return s; } var i = CS.decIdx(s); return i >= 0 ? s.cells[i] : null; };
  CS.au = function (x) { return window.CuriI18n && window.CuriI18n.au ? window.CuriI18n.au(x) : x == null ? "" : String(x); };
  CS.slideNameUI = function (s, i) { var r = CS.slideName(s, i); return CS.slideName.author ? CS.au(r) : r; };
  CS.contentTitle = function (s) {
    var els = (s && s.elements) || [], first = function (e) { return (CS.plainText(e).split("\n").map(function (x) { return x.trim(); }).filter(Boolean)[0]) || ""; };
    var t = els.map(function (e) { return e.kind === "text" ? first(e) : ""; }).filter(Boolean)[0] || "";
    if (!t) { t = els.filter(function (e) { return e.kind === "shape" && first(e); }).sort(function (a, b) { return ((a.y || 0) - (b.y || 0)) || ((a.x || 0) - (b.x || 0)); }).map(first)[0] || ""; }
    return t;
  };
  CS.slideName = function (s, i) {
    var n = s && typeof s.name === "string" ? s.name.trim() : "";
    CS.slideName.author = true;
    if (n) { return n; }
    var t = "", dn = false;
    var lgN = CS.Editor && CS.Editor.project ? CS.Editor.project.lang : "es", DN = { end: CS.ct("Has llegado al final", lgN), res: CS.ct("Resultado", lgN), qi: CS.ct("Presentación del cuestionario", lgN), pt: CS.ct("Cuestionario inicial", lgN), it: CS.ct("Tu itinerario", lgN), ix: CS.ct("Índice", lgN), dec: CS.ct("Decisión", lgN), cv: CS.ct("Portada", lgN) };
    if (s.type === "question") { t = s.prompt || ""; }
    else if (s.type === "result") { t = CS.Quiz && CS.Editor && CS.Editor.project && !CS.Quiz.on(CS.Editor.project) ? s.endTitle : ""; if (!t) { dn = true; t = CS.Quiz && CS.Editor && CS.Editor.project && !CS.Quiz.on(CS.Editor.project) ? DN.end : DN.res; } }
    else if (s.type === "qintro") { t = s.title || (dn = true, DN.qi); }
    else if (s.type === "ptintro") { t = s.title || (dn = true, DN.pt); }
    else if (s.type === "itin") { dn = true; t = DN.it; }
    else if (s.type === "index") { dn = true; t = DN.ix; }
    else if (s.type === "cover") { dn = true; t = DN.cv; }
    else if (s.type === "decision") { t = s.prompt || (dn = true, DN.dec); }
    else if (s.type === "game") { t = s.title || ""; }
    else if (s.type === "story") { t = (s.fi && s.fi.n) || ""; }
    else if (s.type === "talk") { t = (s.sc && s.sc[0] && s.sc[0].n) || ""; }
    else if (s.type === "layout") {
      var cells = (s.cells || []).filter(Boolean), f = null, dc = CS.decOf(s);
      if (dc && String(dc.prompt || "").trim()) { f = dc.prompt; }
      cells.some(function (c) {
        if (f) { return true; }
        var x = c.kind === "text" || c.kind === "imagetext" || c.kind === "link" ? (c.title || c.eyebrow || "") : c.kind === "card" ? (c.front && c.front.title) || "" : c.kind === "infographic" || c.kind === "steps" ? c.title || "" : c.kind === "quiz" ? c.prompt || "" : c.kind === "hotspots" ? c.alt || "" : c.kind === "video" || c.kind === "audio" ? c.title || "" : c.kind === "file" ? c.name || "" : "";
        if (String(x).trim()) { f = x; return true; } return false;
      });
      t = f || (dc ? (dn = true, DN.dec) : "");
    } else if (s.type === "content") {
      t = CS.contentTitle(s);
      if (!t && s.bg && s.bg.asset && typeof s.alt === "string") { t = s.alt.split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean)[0] || ""; if (t.length > 80) { t = t.slice(0, 80).replace(/\s+\S*$/, "") + "…"; } }
    }
    t = String(t).replace(/\s+/g, " ").trim();
    if (t.length > 300) { t = t.slice(0, 300).trim(); }
    if (t) { CS.slideName.author = !dn; return t; }
    CS.slideName.author = false;
    var nn = (i == null ? 0 : i) + 1, pj = CS.Editor && CS.Editor.project;
    if (i != null && pj && CS.Branches && pj.slides.length > i && CS.Branches.has(pj)) {
      var mx = CS.Branches.map(pj)[i];
      if (mx && mx.role === "branch") { return pj.scormLang && CS.Idiomas ? CS.Idiomas.branchName(CS.Branches.place(pj, i), pj.lang) : CS.Branches.place(pj, i); }
      if (mx && mx.num) { nn = mx.num; }
    }
    return (CS.ct("Diapositiva ", lgN)) + nn;
  };
  CS.decText = function (d) { return [d.prompt].concat(d.options.map(function (o, i) { return "ABCD".charAt(i) + ") " + o.text; })).join("\n"); };
  CS.lbl = function (es) { return CS.ct(es); };
  CS.slideText = function (slide) {
    if (slide.type === "question" && CS.Ex && CS.Ex.is(slide)) { return CS.Ex.text(slide); }
    if (slide.type === "question") {
      var alt0 = CS.Img ? CS.Img.altOf(slide.img) : "";
      return [slide.prompt].concat(alt0 ? ["(" + alt0 + ")"] : []).concat(slide.options.map(function (o) { var t = o.text || (CS.Img ? CS.Img.altOf(o.img) : ""); return "- " + t; })).join("\n");
    }
    if (slide.type === "result" || slide.type === "qintro" || slide.type === "ptintro" || slide.type === "itin" || slide.type === "index" || slide.type === "cover") { return ""; }
    if (slide.type === "decision") { return CS.decText(slide); }
    if (slide.type === "game") { return CS.Juegos ? CS.Juegos.text(slide) : ""; }
    if (slide.type === "story") { return CS.Historia ? CS.Historia.text(slide) : ""; }
    if (slide.type === "talk") { return CS.Conversa ? CS.Conversa.text(slide) : ""; }
    if (slide.type === "layout") { return CS.layoutText(slide); }
    var parts = [];
    if (slide.alt) { parts.push(slide.alt); }
    var linkLines = [];
    (slide.links || []).forEach(function (l) { linkLines.push(CS.ct("Enlace: ") + l.text + " (" + l.url + ")"); });
    var els = slide.elements || [], C = CS.Capas; if (C && C.on(slide) && C.pasos(slide).length) { els = [].concat.apply([], C.piezas(slide).map(function (q) { return q.els; })); }
    els.forEach(function (e) {
      if (e.kind === "image") { if (e.alt && !(e.dec === true && CS.A11y && CS.A11y.on(CS.Editor && CS.Editor.project))) { parts.push(e.alt); } }
      else if (e.kind === "video") { parts.push(CS.ct("Vídeo: ") + (e.title || "") + (e.source === "embed" && e.page ? " (" + e.page + ")" : "")); }
      else { var t = CS.plainText(e).trim(); if (t && parts.join("\n").indexOf(t) < 0) { parts.push(t); } }
      if (e.link) { linkLines.push(CS.ct("Enlace: ") + e.link); }
      (e.paras || []).forEach(function (p) { p.runs.forEach(function (r) { if (r.link) { linkLines.push(CS.ct("Enlace: ") + r.text.trim() + " (" + r.link + ")"); } }); });
    });
    linkLines.forEach(function (l) { if (parts.indexOf(l) < 0) { parts.push(l); } });
    return parts.join("\n").trim();
  };
})();
