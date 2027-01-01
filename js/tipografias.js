(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$;
  var UF = CS.UFonts = {};
  UF.MAX_BYTES = 2 * 1048576;
  UF.MAX_FONTS = 8;
  UF.EXTS = { woff2: "woff2", woff: "woff", ttf: "ttf", otf: "otf" };
  UF.data = new Map();
  var FAM_RE = /^lzf-[0-9a-f]{16}$/;
  UF.isFam = function (v) { return typeof v === "string" && FAM_RE.test(v); };
  UF.fam = function (id) { return "lzf-" + id; };
  UF.idOf = function (fam) { return UF.isFam(fam) ? fam.slice(4) : null; };

  var ALLOWED = {};
  ("cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  CFF2 VORG gasp hdmx kern LTSH PCLT VDMX vhea vmtx " +
    "BASE GDEF GPOS GSUB JSTF MATH DSIG meta STAT fvar gvar avar cvar HVAR VVAR MVAR FFTM").match(/.{4}( |$)/g).forEach(function (t) { ALLOWED[t.slice(0, 4)] = 1; });
  var REQUIRED = ["cmap", "head", "hhea", "hmtx", "maxp", "name", "OS/2", "post"];
  var W2TAGS = ("cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill ").match(/.{4} /g).map(function (t) { return t.slice(0, 4); });
  function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
  function u32(b, o) { return ((b[o] << 24) >>> 0) + ((b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]); }
  function tag(b, o) { var s = ""; for (var i = 0; i < 4; i++) { var c = b[o + i]; if (c < 0x20 || c > 0x7e) { return null; } s += String.fromCharCode(c); } return s; }
  var SFNT_TT = 0x00010000, SFNT_TRUE = 0x74727565, SFNT_OTTO = 0x4f54544f, TTCF = 0x74746366;
  function okFlavor(f) { return f === SFNT_TT || f === SFNT_TRUE || f === SFNT_OTTO; }
  function looksLike(b) {
    var s = String.fromCharCode.apply(null, Array.prototype.slice.call(b, 0, 16));
    if (/^\x89PNG|^\xff\xd8\xff|^GIF8|^RIFF....WEBP|^BM/.test(s)) { return "img"; }
    if (/^%PDF/.test(s)) { return "pdf"; }
    if (/^PK\x03\x04/.test(s)) { return "zip"; }
    if (/^\s*<(\?xml|svg|!doctype|html)/i.test(s)) { return "web"; }
    return "other";
  }
  function checkTags(tags, flavor) {
    var seen = {};
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i];
      if (t == null || seen[t]) { return "tables"; }
      seen[t] = 1;
      if (!ALLOWED[t]) { return "tables"; }
    }
    for (var j = 0; j < REQUIRED.length; j++) { if (!seen[REQUIRED[j]]) { return "broken"; } }
    var tt = seen.glyf && seen.loca, cff = seen["CFF "] || seen.CFF2;
    if (flavor === SFNT_OTTO ? !cff || seen.glyf : !tt || cff) { return "broken"; }
    return null;
  }
  function checkRanges(list, start, len) {
    var r = list.slice().sort(function (a, b) { return a[0] - b[0]; }), end = start;
    for (var i = 0; i < r.length; i++) {
      var o = r[i][0], l = r[i][1];
      if (o % 4 || o < end || l > len || o + l > len) { return false; }
      end = o + l;
    }
    return true;
  }
  function base128(b, p) {
    var v = 0;
    for (var i = 0; i < 5; i++) {
      if (p.i >= b.length) { return -1; }
      var c = b[p.i++];
      if (i === 0 && c === 0x80) { return -1; }
      if (v & 0xfe000000) { return -1; }
      v = (v * 128) + (c & 0x7f);
      if (!(c & 0x80)) { return v; }
    }
    return -1;
  }
  UF.inspect = function (b, fileName) {
    var m = /\.([a-z0-9]{2,5})$/i.exec(String(fileName || "")), ext = m ? m[1].toLowerCase() : "";
    if (!UF.EXTS[ext]) { return { code: "ext" }; }
    if (b.length > UF.MAX_BYTES) { return { code: "size" }; }
    if (b.length < 64) { return { code: b.length ? "broken" : "empty" }; }
    var sig = u32(b, 0), fmt = sig === 0x774f4632 ? "woff2" : sig === 0x774f4646 ? "woff" : okFlavor(sig) ? (sig === SFNT_OTTO ? "otf" : "ttf") : sig === TTCF ? "ttc" : null;
    if (fmt === "ttc") { return { code: "ttc" }; }
    if (!fmt) { return { code: "notfont", like: looksLike(b) }; }
    var famExt = ext === "otf" || ext === "ttf" ? "sfnt" : ext, famFmt = fmt === "otf" || fmt === "ttf" ? "sfnt" : fmt;
    if (famExt !== famFmt) { return { code: "mismatch", real: fmt }; }
    var tables = {}, list = [], tags = [], n, i, flavor, err;
    if (famFmt === "sfnt") {
      flavor = sig; n = u16(b, 4);
      if (n < 1 || n > 64 || 12 + 16 * n > b.length) { return { code: "broken" }; }
      for (i = 0; i < n; i++) {
        var q = 12 + 16 * i, t = tag(b, q), off = u32(b, q + 8), len = u32(b, q + 12);
        tags.push(t); list.push([off, len]);
        if (t) { tables[t] = { off: off, len: len, comp: len }; }
      }
      err = checkTags(tags, flavor); if (err) { return { code: err }; }
      if (!checkRanges(list, 12 + 16 * n, b.length)) { return { code: "broken" }; }
    } else if (fmt === "woff") {
      flavor = u32(b, 4); n = u16(b, 12);
      if (flavor === TTCF) { return { code: "ttc" }; }
      if (!okFlavor(flavor) || u32(b, 8) !== b.length || u16(b, 14) !== 0 || u32(b, 16) > 16 * 1048576) { return { code: "broken" }; }
      if (n < 1 || n > 64 || 44 + 20 * n > b.length) { return { code: "broken" }; }
      var metaOff = u32(b, 24), metaLen = u32(b, 28), privLen = u32(b, 40);
      if (privLen !== 0) { return { code: "tables" }; }
      for (i = 0; i < n; i++) {
        var p = 44 + 20 * i, t2 = tag(b, p), o2 = u32(b, p + 4), cl = u32(b, p + 8), ol = u32(b, p + 12);
        tags.push(t2); list.push([o2, cl]);
        if (cl > ol || ol > 16 * 1048576) { return { code: "broken" }; }
        if (t2) { tables[t2] = { off: o2, len: ol, comp: cl }; }
      }
      if (metaLen) { list.push([metaOff, metaLen]); }
      err = checkTags(tags, flavor); if (err) { return { code: err }; }
      if (!checkRanges(list, 44 + 20 * n, b.length)) { return { code: "broken" }; }
    } else {
      flavor = u32(b, 4); n = u16(b, 12);
      if (flavor === TTCF) { return { code: "ttc" }; }
      if (!okFlavor(flavor) || u32(b, 8) !== b.length || u16(b, 14) !== 0 || u32(b, 16) > 16 * 1048576) { return { code: "broken" }; }
      if (n < 1 || n > 64) { return { code: "broken" }; }
      if (u32(b, 40) !== 0 || u32(b, 44) !== 0) { return { code: "tables" }; }
      var pz = { i: 48 };
      for (i = 0; i < n; i++) {
        if (pz.i >= b.length) { return { code: "broken" }; }
        var fl = b[pz.i++], ti = fl & 0x3f, tv = (fl >> 6) & 3, t3;
        if (ti === 63) { if (pz.i + 4 > b.length) { return { code: "broken" }; } t3 = tag(b, pz.i); pz.i += 4; } else { t3 = W2TAGS[ti]; }
        var ol2 = base128(b, pz); if (ol2 < 0 || ol2 > 16 * 1048576) { return { code: "broken" }; }
        var transformed = t3 === "glyf" || t3 === "loca" ? tv === 0 : tv !== 0;
        if (transformed) { var tl = base128(b, pz); if (tl < 0 || tl > 16 * 1048576) { return { code: "broken" }; } }
        tags.push(t3); if (t3) { tables[t3] = { len: ol2 }; }
      }
      err = checkTags(tags, flavor); if (err) { return { code: err }; }
      var comp = u32(b, 20), mo = u32(b, 28), ml = u32(b, 32);
      if (pz.i + comp > b.length) { return { code: "broken" }; }
      if (ml && (mo < pz.i + comp || mo + ml > b.length)) { return { code: "broken" }; }
    }
    return { fmt: fmt, ext: ext, tables: tables, flavor: flavor };
  };
  async function tableBytes(b, info, t) {
    var x = info.tables[t];
    if (!x || info.fmt === "woff2" || x.len > 4 * 1048576) { return null; }
    var raw = b.subarray(x.off, x.off + x.comp);
    if (info.fmt !== "woff" || x.comp === x.len) { return raw; }
    if (typeof DecompressionStream === "undefined") { return null; }
    try {
      var ds = new DecompressionStream("deflate"), out = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(ds)).arrayBuffer());
      return out.length === x.len ? out : null;
    } catch (e) { return null; }
  }
  function familyName(nb) {
    if (!nb || nb.length < 6) { return ""; }
    var count = u16(nb, 2), so = u16(nb, 4), best = { s: "", r: 0 };
    for (var i = 0; i < count && 6 + 12 * i + 12 <= nb.length; i++) {
      var r = 6 + 12 * i, pid = u16(nb, r), eid = u16(nb, r + 2), lid = u16(nb, r + 4), nid = u16(nb, r + 6), len = u16(nb, r + 8), off = u16(nb, r + 10);
      if (nid !== 16 && nid !== 1) { continue; }
      var st = so + off; if (st + len > nb.length || len > 400) { continue; }
      var s = "", rank;
      if (pid === 3 && (eid === 1 || eid === 0)) { for (var k = 0; k + 1 < len; k += 2) { s += String.fromCharCode(u16(nb, st + k)); } rank = (nid === 16 ? 4 : 2) + (lid === 0x409 ? 1 : 0); }
      else if (pid === 1 && eid === 0) { for (var k2 = 0; k2 < len; k2++) { var c = nb[st + k2]; s += c < 128 ? String.fromCharCode(c) : ""; } rank = nid === 16 ? 3 : 1; }
      else { continue; }
      if (rank > best.r && UF.cleanName(s)) { best = { s: s, r: rank }; }
    }
    return UF.cleanName(best.s);
  }
  UF.cleanName = function (s) {
    return String(s || "").normalize("NFC").replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿￰-￿]/g, "").replace(/\s+/g, " ").trim().slice(0, 60).trim();
  };
  var NOISE = /^(regular|normal|book|roman|italic|oblique|bold|bolditalic|semibold|demibold|extrabold|ultrabold|black|heavy|light|extralight|ultralight|thin|hairline|medium|variable|vf|var|wght|ital|latin|ext|subset|webfont|web|font|v\d+|\d{3})$/i;
  function nameFromFile(fileName) {
    var s = String(fileName || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/\[[^\]]*\]/g, " ").replace(/[-_.,+]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2");
    var w = s.split(/\s+/).filter(Boolean), keep = w.slice();
    while (keep.length > 1 && NOISE.test(keep[keep.length - 1])) { keep.pop(); }
    keep = keep.filter(function (x, i) { return i === 0 || !NOISE.test(x); });
    s = UF.cleanName(keep.join(" ") || w.join(" "));
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }
  UF._nameFromFile = nameFromFile;
  async function idOf(u8) {
    try { var d = new Uint8Array(await crypto.subtle.digest("SHA-256", u8)); return Array.prototype.map.call(d.subarray(0, 8), function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join(""); }
    catch (e) { var r = new Uint8Array(8); crypto.getRandomValues(r); return Array.prototype.map.call(r, function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join(""); }
  }
  UF.MIME = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" };
  UF.check = async function (u8, fileName) {
    var info = UF.inspect(u8, fileName);
    if (info.code) { info.ok = false; info.size = u8.length; return info; }
    var meta = { w: 0, it: false, name: "" };
    if (info.fmt !== "woff2") {
      var hd = await tableBytes(u8, info, "head");
      if (!hd || hd.length < 54 || u32(hd, 12) !== 0x5f0f3cf5) { return { ok: false, code: "broken" }; }
      var os2 = await tableBytes(u8, info, "OS/2");
      if (!os2 || os2.length < 64) { return { ok: false, code: "broken" }; }
      if ((u16(os2, 8) & 0x000f) === 0x0002) { return { ok: false, code: "noembed" }; }
      var wc = u16(os2, 4); meta.w = wc >= 1 && wc <= 1000 ? wc : 0; meta.it = !!(u16(os2, 62) & 1);
      meta.name = familyName(await tableBytes(u8, info, "name"));
    }
    var id = await idOf(u8), buf = u8.slice().buffer;
    var ff;
    try { ff = new FontFace("lzf-prueba-" + id, buf.slice(0), { weight: "1 1000" }); await ff.load(); }
    catch (e) { return { ok: false, code: "broken" }; }
    return { ok: true, id: id, fmt: info.fmt, size: u8.length, name: meta.name || nameFromFile(fileName) || "Tipografía", w: meta.w, it: meta.it, buf: buf, face: ff };
  };

  var faces = {};
  UF.register = function (id) {
    var d = UF.data.get(id); if (!d || faces[id] || !window.FontFace || !document.fonts) { return Promise.resolve(); }
    var ff = new FontFace(UF.fam(id), d.buf.slice(0), { weight: "1 1000", display: "swap" });
    faces[id] = ff; document.fonts.add(ff);
    return ff.load().catch(function () {});
  };
  UF.SLOTS = [{ k: "n", w: "400", st: "normal" }, { k: "b", w: "700", st: "normal" }, { k: "i", w: "400", st: "italic" }, { k: "bi", w: "700", st: "italic" }];
  UF.VKEYS = ["b", "i", "bi"];
  UF.faces = function (f) {
    if (!f) { return []; }
    if (!f.v) { return [{ k: "n", id: f.id, fmt: f.fmt, w: "1 1000", st: "normal" }]; }
    return UF.SLOTS.map(function (sl) { var x = sl.k === "n" ? f : f.v[sl.k]; return x ? { k: sl.k, id: x.id, fmt: x.fmt, w: sl.w, st: sl.st } : null; }).filter(Boolean);
  };
  UF.registerEntry = function (f) {
    if (!f || !window.FontFace || !document.fonts) { return Promise.resolve(); }
    var fam = UF.fam(f.id), want = UF.faces(f), ps = [];
    Object.keys(faces).forEach(function (key) {
      var x = faces[key]; if (x.family !== fam && x.family !== '"' + fam + '"') { return; }
      var ok = want.some(function (c) { return key === fam + "|" + c.k + "|" + c.id + "|" + c.w; }) || (key === f.id && !f.v);
      if (!ok) { try { document.fonts.delete(x); } catch (e) {} delete faces[key]; }
    });
    if (!f.v) { return UF.register(f.id); }
    want.forEach(function (c) {
      var key = fam + "|" + c.k + "|" + c.id + "|" + c.w, d = UF.data.get(c.id); if (faces[key] || !d) { return; }
      var ff = new FontFace(fam, d.buf.slice(0), { weight: c.w, style: c.st, display: "swap" });
      faces[key] = ff; document.fonts.add(ff); ps.push(ff.load().catch(function () {}));
    });
    return Promise.all(ps);
  };
  UF.clear = function () {
    Object.keys(faces).forEach(function (id) { try { document.fonts.delete(faces[id]); } catch (e) {} delete faces[id]; });
    UF.data.clear();
  };
  var clear0 = CS.clearAssets;
  CS.clearAssets = function () { UF.clear(); return clear0.apply(this, arguments); };
  UF.put = function (id, buf, fmt, noReg) { if (!UF.data.has(id)) { UF.data.set(id, { buf: buf, blob: new Blob([buf], { type: UF.MIME[fmt] || "application/octet-stream" }) }); } return noReg ? Promise.resolve() : UF.register(id); };

  function P() { return CS.Editor && CS.Editor.project; }
  UF.list = function (p) { p = p || P(); return p && Array.isArray(p.ufonts) ? p.ufonts : []; };
  UF.get = function (fam, p) { var id = UF.idOf(fam); return id ? UF.list(p).filter(function (f) { return f.id === id; })[0] || null : null; };
  UF.label = function (fam, p) { var f = UF.get(fam, p); return f ? f.name : fam; };
  UF.usable = function (fam, p) { var f = UF.get(fam, p); return !!(f && UF.data.has(f.id)); };
  UF.freeUses = function (p, f) {
    var fam = UF.fam(f.id), n = 0;
    (p.slides || []).forEach(function (s) {
      (s.elements || []).forEach(function (e) {
        if (!e) { return; }
        var u = !!(e.style && e.style.font === fam);
        (e.paras || []).forEach(function (q) { (q.runs || []).forEach(function (r) { if (r && r.font === fam) { u = true; } }); });
        if (u) { n++; }
      });
    });
    return n;
  };
  UF.choices = function (p) { return UF.list(p).map(function (f) { return { fam: UF.fam(f.id), name: f.name }; }); };
  UF.usedIn = function (p, f) { var t = p.theme || {}, fam = UF.fam(f.id), u = []; if (t.fontHead === fam) { u.push("head"); } if (t.fontBody === fam) { u.push("body"); } return u; };
  UF.forExport = function (p) {
    var t = p.theme || {}, out = [];
    [t.fontHead, t.fontBody].forEach(function (fam) {
      var f = UF.get(fam, p), d = f && UF.data.get(f.id);
      if (d && !out.some(function (x) { return x.fam === fam; })) {
        var o = { fam: fam, fmt: f.fmt, blob: d.blob, buf: d.buf };
        if (f.v) { o.nw = 1; o.vs = UF.faces(f).filter(function (c) { return c.k !== "n" && UF.data.has(c.id); }).map(function (c) { var dv = UF.data.get(c.id); return { k: c.k, id: c.id, fmt: c.fmt, blob: dv.blob, buf: dv.buf }; }); }
        out.push(o);
      }
    });
    return out;
  };
  UF.save = function (p, zip, data) {
    var L = UF.list(p).filter(function (f) { return UF.data.has(f.id); });
    if (!L.length) { delete data.ufonts; return false; }
    data.ufonts = L.map(function (f) {
      var o = { id: f.id, name: f.name, fmt: f.fmt, size: f.size, file: "fonts/" + f.id + "." + f.fmt }; if (f.w) { o.w = f.w; } if (f.it) { o.it = true; }
      if (f.fn) { o.fn = f.fn; }
      if (f.v) { o.v = {}; UF.VKEYS.forEach(function (k) { var x = f.v[k]; if (x && UF.data.has(x.id)) { o.v[k] = { id: x.id, fmt: x.fmt, size: x.size, file: "fonts/" + x.id + "." + x.fmt }; if (x.fn) { o.v[k].fn = x.fn; } } }); }
      return o;
    });
    L.forEach(function (f) {
      zip.file("fonts/" + f.id + "." + f.fmt, UF.data.get(f.id).blob, { binary: true, compression: "STORE" });
      if (f.v) { UF.VKEYS.forEach(function (k) { var x = f.v[k]; if (x && UF.data.has(x.id)) { zip.file("fonts/" + x.id + "." + x.fmt, UF.data.get(x.id).blob, { binary: true, compression: "STORE" }); } }); }
    });
    return true;
  };
  UF.open = async function (data, rd, project) {
    var src = Array.isArray(data.ufonts) ? data.ufonts.slice(0, UF.MAX_FONTS) : [], out = [], rej = 0, map = {};
    for (var i = 0; i < src.length; i++) {
      var x = src[i];
      if (!x || typeof x !== "object" || typeof x.id !== "string" || !/^[0-9a-f]{16}$/.test(x.id) || !UF.EXTS[x.fmt]) { rej++; continue; }
      var u8 = await rd.bytes("fonts/" + x.id + "." + x.fmt, UF.MAX_BYTES + 1);
      if (!u8) { rej++; continue; }
      var r = await UF.check(u8, "f." + x.fmt);
      if (!r.ok) { rej++; continue; }
      map[x.id] = r.id;
      if (out.some(function (o) { return o.id === r.id; })) { continue; }
      await UF.put(r.id, r.buf, r.fmt, true);
      var e = { id: r.id, name: UF.cleanName(x.name) || r.name, fmt: r.fmt, size: r.size, w: r.w, it: r.it };
      if (typeof x.fn === "string" && UF.cleanName(x.fn)) { e.fn = UF.cleanName(x.fn).slice(0, 80); }
      if (x.v && typeof x.v === "object") {
        e.v = {};
        for (var j = 0; j < UF.VKEYS.length; j++) {
          var k = UF.VKEYS[j], y = x.v[k];
          if (y == null) { continue; }
          if (typeof y !== "object" || typeof y.id !== "string" || !/^[0-9a-f]{16}$/.test(y.id) || !UF.EXTS[y.fmt]) { rej++; continue; }
          var u8v = await rd.bytes("fonts/" + y.id + "." + y.fmt, UF.MAX_BYTES + 1), rv = u8v ? await UF.check(u8v, "f." + y.fmt) : null;
          if (!rv || !rv.ok) { rej++; continue; }
          UF.put(rv.id, rv.buf, rv.fmt, true);
          e.v[k] = { id: rv.id, fmt: rv.fmt, size: rv.size }; if (typeof y.fn === "string" && UF.cleanName(y.fn)) { e.v[k].fn = UF.cleanName(y.fn).slice(0, 80); }
        }
      }
      await UF.registerEntry(e);
      out.push(e);
    }
    if (out.length) { project.ufonts = out; }
    var th = data.theme && typeof data.theme === "object" ? Object.assign({}, data.theme) : data.theme;
    function tr(v) { var id = UF.idOf(v); return id ? (map[id] ? UF.fam(map[id]) : null) : v; }
    if (th) { th.fontHead = tr(th.fontHead); th.fontBody = tr(th.fontBody); if (th.fbase && typeof th.fbase === "object") { th.fbase = { h: tr(th.fbase.h), b: tr(th.fbase.b) }; } }
    function trText(v) { if (typeof v !== "string" || !/^lzf-/i.test(v)) { return v; } var w = tr(v); return w && UF.isFam(w) ? w : "Manrope"; }
    return { rejected: rej, theme: th, trText: trText };
  };
  UF.allowFam = function (fam) { return UF.isFam(fam) && !!UF.data.get(UF.idOf(fam)); };

  var LIKE = { img: "parece una imagen con la extensión cambiada", pdf: "parece un PDF con la extensión cambiada", zip: "parece un archivo comprimido con la extensión cambiada", web: "parece una página web o un SVG con la extensión cambiada", other: "no se reconoce como .woff2, .woff, .ttf ni .otf" };
  UF.reason = function (r) {
    switch (r.code) {
      case "ext": return "Solo admitimos archivos .woff2, .woff, .ttf u .otf.";
      case "size": return "Pesa " + CS.mb(r.size) + " y el máximo es 2 MB. Prueba con una versión más ligera del archivo (por ejemplo, solo con los caracteres latinos).";
      case "empty": return "El archivo está vacío.";
      case "notfont": return "Por dentro no es una tipografía (" + (LIKE[r.like] || LIKE.other) + "). Prueba con el archivo original que te dio quien diseñó la marca.";
      case "mismatch": return "Por dentro es una tipografía ." + r.real + ", pero el nombre del archivo dice otra cosa. Usa el archivo original, sin cambiarle la extensión.";
      case "ttc": return "Es una colección con varias tipografías en un solo archivo. Usa el archivo de una sola (.woff2, .woff, .ttf u .otf).";
      case "tables": return "Lleva partes que Lienzoo no admite por seguridad. Prueba con otra versión del archivo.";
      case "noembed": return "Esta tipografía no deja incluirla en otros documentos (lo dice su propio archivo).";
      case "many": return "Arrastra un solo archivo cada vez.";
      case "dup": return "Ya la tienes en «Tus tipografías».";
      case "max": return "Ya tienes " + UF.MAX_FONTS + " tipografías en este curso, el máximo. Quita una que no uses para añadir otra.";
      default: return "El archivo está dañado o incompleto: tu navegador no puede leerlo como tipografía.";
    }
  };
  function fmtLabel(f) { return "." + f.fmt + " · " + CS.mb(f.size); }
  function weightLabel(w) { return w >= 700 ? "negrita" : w && w <= 300 ? "fina" : w >= 500 && w < 700 ? "seminegrita" : ""; }

  var hooks = null;
  UF.init = function (o) { hooks = o; };
  function H() { return hooks || CS.App.designHooks; }
  function themeBase(t) { return t.fbase || { h: t.fontHead, b: t.fontBody }; }
  UF.themeBase = themeBase;
  function typeName(base) { var c = CS.THEME_TYPES.filter(function (c) { return c.fontHead === base.h && c.fontBody === base.b; })[0]; return c ? c.name : ""; }
  UF.fontName = function (fam) { return UF.isFam(fam) ? UF.label(fam) : fam; };
  UF.fillSelects = function () {
    var p = P(); if (!p) { return; }
    var t = p.theme, base = themeBase(t), tn = typeName(base);
    [["head", "fontHead", "h"], ["body", "fontBody", "b"]].forEach(function (k) {
      var sel = $("th-" + k[0]), cur = t[k[1]], bf = base[k[2]];
      sel.textContent = "";
      var g1 = h("optgroup", { label: tn ? "Del tema «" + tn + "»" : "Del tema" });
      var o1 = h("option", { value: bf }); o1.textContent = UF.isFam(bf) ? CS.au(UF.label(bf)) : bf; g1.appendChild(o1);
      sel.appendChild(g1);
      var mine = UF.list(p).filter(function (f) { return UF.data.has(f.id) && UF.fam(f.id) !== bf; });
      if (mine.length) { var g2 = h("optgroup", { label: "Tus tipografías" }); mine.forEach(function (f) { var o = h("option", { value: UF.fam(f.id) }); o.textContent = CS.au(f.name); g2.appendChild(o); }); sel.appendChild(g2); }
      var g3 = h("optgroup", { label: "Incluidas en Lienzoo" });
      CS.THEME_FONTS.forEach(function (f) { if (f.name !== bf) { g3.appendChild(h("option", { value: f.name, text: f.name })); } });
      sel.appendChild(g3);
      sel.appendChild(h("option", { value: "__add", text: "+ Añadir tipografía…" }));
      sel.value = cur;
      var isBase = cur === bf, tagEl = $("th-" + k[0] + "-tag"), back = $("th-" + k[0] + "-back");
      tagEl.hidden = !isBase;
      back.hidden = isBase;
      if (!isBase) { back.textContent = ""; back.appendChild(document.createTextNode("↺ Volver a la del tema (")); back.appendChild(h("span", { text: UF.isFam(bf) ? CS.au(UF.label(bf)) : bf })); back.appendChild(document.createTextNode(")")); }
    });
    UF.paintList();
  };
  UF.paintList = function () {
    var p = P(), box = $("uf-list"); if (!p || !box) { return; }
    var L = UF.list(p);
    $("uf-count").textContent = "(" + L.length + ")";
    box.textContent = "";
    $("uf-empty").hidden = L.length > 0;
    L.forEach(function (f) {
      var u = UF.usedIn(p, f), aa = h("span", { class: "uf-aa", "aria-hidden": "true", text: "Aa" });
      aa.style.fontFamily = CS.fontStack(UF.fam(f.id));
      var use = u.length === 2 ? "en uso en los títulos y en el texto" : u[0] === "head" ? "en uso en los títulos" : u[0] === "body" ? "en uso en el texto" : "sin usar";
      if (UF.freeUses(p, f)) { use = u.length === 2 ? "en uso en los títulos, en el texto y en el lienzo libre" : u[0] === "head" ? "en uso en los títulos y en el lienzo libre" : u[0] === "body" ? "en uso en el texto y en el lienzo libre" : "en uso en el lienzo libre"; }
      var nm = h("b", { class: "uf-n" }); nm.textContent = CS.au(f.name);
      var del = h("button", { type: "button", class: "btn ghost sm uf-del", text: "Quitar", "data-id": f.id });
      del.setAttribute("aria-label", "Quitar la tipografía «" + CS.au(f.name) + "»");
      del.addEventListener("click", function () { askRemove(f, del); });
      box.appendChild(h("li", { class: "uf-it" }, [aa, h("span", { class: "uf-tx" }, [nm, h("span", { class: "uf-meta", text: fmtLabel(f) + " · " + use })]), del, variants(f)]));
    });
    paintPreview(p, L);
    $("uf-add").disabled = false;
  };
  var VROWS = [["n", "Normal", "la normal"], ["b", "Negrita", "la negrita"], ["i", "Cursiva", "la cursiva"], ["bi", "Negrita cursiva", "la negrita cursiva"]];
  function variants(f) {
    var nm = CS.au(f.name), rows = VROWS.map(function (r) {
      var x = r[0] === "n" ? f : f.v && f.v[r[0]], kids = [h("span", { class: "uf-vk", text: r[1] }), h("span", { class: "uf-vsp" })], b;
      if (x) {
        kids.push(h("span", { class: "uf-vf", text: x.fn ? CS.au(x.fn) : fmtLabel(x) }));
        b = h("button", { type: "button", class: "linkbtn uf-vch", "data-k": r[0], text: "Cambiar", "aria-label": "Cambiar " + r[2] + " de «" + nm + "»" });
      } else {
        b = h("button", { type: "button", class: "btn ghost sm uf-vup", "data-k": r[0], text: r[0] === "b" ? "Subir la negrita" : r[0] === "i" ? "Subir la cursiva" : r[0] === "bi" ? "Subir la negrita cursiva" : "Subir la normal",    "aria-label": "Subir " + r[2] + " de «" + nm + "»" });
      }
      b.addEventListener("click", function () { pickVariant(f, r[0], b); });
      kids.push(b);
      if (r[0] === "b" && !x && !f.v) { kids.push(h("span", { class: "uf-vwarn", text: "Hasta que la subas, la negrita de esta tipografía no se ve." })); }
      return h("li", { class: "uf-vr", "data-k": r[0] }, kids);
    });
    return h("ul", { class: "uf-vs", "data-uf": f.id, "aria-label": "Archivos de «" + nm + "»" }, rows);
  }
  function paintPreview(p, L) {
    var box = $("uf-vprev"), note = $("uf-vnote"), mine = $("uf-list");
    if (!box && mine) {
      note = h("p", { class: "hint uf-vnote", id: "uf-vnote", text: "Si no subes negrita o cursiva, el navegador las imita." });
      box = h("p", { class: "uf-vprev", id: "uf-vprev" }, [h("span", { text: "Así se ve:" }), document.createTextNode(" "), h("span", { text: "texto normal," }), document.createTextNode(" "), h("strong", { text: "negrita" }), document.createTextNode(" "), h("span", { text: "y" }), document.createTextNode(" "), h("em", { text: "cursiva" }), document.createTextNode(".")]);
      mine.parentNode.insertBefore(box, mine.nextSibling); mine.parentNode.insertBefore(note, mine.nextSibling);
    }
    if (!box) { return; }
    var uf = L.filter(function (f) { return UF.fam(f.id) === p.theme.fontBody; })[0] || L[0];
    box.hidden = note.hidden = !uf;
    if (uf) { note.hidden = !L.some(function (f) { return !!f.v && UF.VKEYS.some(function (k) { return !f.v[k]; }); }); }
    if (uf) { box.style.fontFamily = CS.fontStack(UF.fam(uf.id)); }
  }
  var vInput = null, vPend = null;
  function pickVariant(f, k, from) {
    if (!vInput) {
      vInput = h("input", { type: "file", id: "uf-vfile", accept: ".woff2,.woff,.ttf,.otf", hidden: true, tabindex: "-1", "aria-hidden": "true" });
      document.body.appendChild(vInput);
      vInput.addEventListener("change", function () { var file = vInput.files && vInput.files[0], q = vPend; vPend = null; if (file && q) { takeVariant(q.f, q.k, file, q.from); } });
    }
    vPend = { f: f, k: k, from: from }; vInput.value = ""; vInput.click();
  }
  UF._takeVariant = function (f, k, file) { return takeVariant(f, k, file, null); };
  async function takeVariant(f0, k, file, from) {
    var p = P(), name = String(file.name || "").slice(0, 120), r;
    if (file.size > UF.MAX_BYTES) { r = { ok: false, code: "size", size: file.size }; }
    else { try { r = await UF.check(new Uint8Array(await file.arrayBuffer()), name); } catch (e) { r = { ok: false, code: "broken" }; } }
    var f = UF.list(p).filter(function (x) { return x.id === f0.id; })[0];
    if (r.ok && f) {
      var used = UF.faces(f).some(function (c) { return c.id === r.id && c.k !== k; }) || (k === "n" && UF.list(p).some(function (x) { return x !== f && x.id === r.id; }));
      if (used) { r = { ok: false, code: "dup" }; }
    }
    if (!f) { return false; }
    var lab = VROWS.filter(function (x) { return x[0] === k; })[0];
    if (!r.ok) {
      CS.App.message("No podemos usar «" + CS.au(name) + "».", [UF.reason(r)], [{ label: "Cerrar" }], false, true);
      return false;
    }
    UF.put(r.id, r.buf, r.fmt, true);
    var fn = UF.cleanName(name).slice(0, 80), oldFam = UF.fam(f.id), newFam = UF.fam(r.id);
    CS.History.step(function () {
      var e = UF.list(p).filter(function (x) { return x.id === f0.id; })[0]; if (!e) { return; }
      if (!e.v) { e.v = {}; }
      if (k === "n") {
        e.id = r.id; e.fmt = r.fmt; e.size = r.size; e.w = r.w; e.it = r.it; e.fn = fn;
        var t = p.theme; ["fontHead", "fontBody"].forEach(function (key) { if (t[key] === oldFam) { t[key] = newFam; } });
        if (t.fbase) { if (t.fbase.h === oldFam) { t.fbase.h = newFam; } if (t.fbase.b === oldFam) { t.fbase.b = newFam; } }
        (p.slides || []).forEach(function (s) { (s.elements || []).forEach(function (el) {
          if (!el) { return; }
          if (el.style && el.style.font === oldFam) { el.style.font = newFam; }
          (el.paras || []).forEach(function (q) { (q.runs || []).forEach(function (ru) { if (ru && ru.font === oldFam) { ru.font = newFam; } }); });
        }); });
      } else { e.v[k] = { id: r.id, fmt: r.fmt, size: r.size, fn: fn }; }
      UF.registerEntry(e).then(function () { if (E().redraw) { E().redraw(); } if (E().renderThumbs) { E().renderThumbs(true); } });
      H().changed();
    });
    H().refill();
    E().announce(lab[1] + " de «" + CS.au(f.name) + "»: " + CS.au(fn) + ". Ctrl+Z para deshacer.");
    var back = document.querySelector('#uf-list .uf-vs[data-uf="' + (k === "n" ? r.id : f.id) + '"] [data-k="' + k + '"] button') || $("uf-add"); if (back) { back.focus(); }
    return true;
  }
  function setFont(k, v) {
    var p = P(), t = p.theme, key = k === "head" ? "fontHead" : "fontBody";
    if (t[key] === v) { return; }
    CS.History.step(function () {
      if (!t.fbase) { t.fbase = { h: t.fontHead, b: t.fontBody }; }
      t[key] = v;
      if (t.fontHead === t.fbase.h && t.fontBody === t.fbase.b) { delete t.fbase; }
      H().changed();
    });
    H().refill();
  }
  UF.setFont = setFont;
  function backToTheme(k) {
    var t = P().theme, base = themeBase(t), v = k === "head" ? base.h : base.b;
    setFont(k, v);
    E().announce((k === "head" ? "Títulos" : "Texto") + ": vuelve la tipografía del tema (" + (UF.isFam(v) ? CS.au(UF.label(v)) : v) + "). Ctrl+Z para deshacer.");
    $("th-" + k).focus();
  }
  function E() { return CS.Editor; }
  function askRemove(f, btn) {
    var p = P(), u = UF.usedIn(p, f), nf = UF.freeUses(p, f);
    function go() {
      CS.History.step(function () {
        var t = p.theme, fam = UF.fam(f.id), b = themeBase(t), D = CS.DEFAULT_THEME;
        var bh = b.h === fam ? D.fontHead : b.h, bb = b.b === fam ? D.fontBody : b.b;
        if (t.fontHead === fam) { t.fontHead = bh; }
        if (t.fontBody === fam) { t.fontBody = bb; }
        if (t.fbase) { t.fbase = { h: bh, b: bb }; if (t.fontHead === bh && t.fontBody === bb) { delete t.fbase; } }
        (p.slides || []).forEach(function (s) { (s.elements || []).forEach(function (e) {
          if (!e) { return; }
          if (e.style && e.style.font === fam) { e.style.font = t.fontBody; }
          (e.paras || []).forEach(function (q) { (q.runs || []).forEach(function (r) { if (r && r.font === fam) { r.font = t.fontBody; } }); });
        }); });
        p.ufonts = UF.list(p).filter(function (x) { return x.id !== f.id; });
        if (!p.ufonts.length) { delete p.ufonts; }
        H().changed();
      });
      H().refill();
      E().announce("Tipografía «" + CS.au(f.name) + "» quitada" + (u.length || nf ? "; los textos vuelven a la tipografía del tema" : "") + ". Ctrl+Z para deshacer.");
      var nx = document.querySelector("#uf-list .uf-del") || $("uf-add"); if (nx) { nx.focus(); }
    }
    if (!u.length && !nf) { go(); return; }
    CS.App.message("¿Quitar «" + CS.au(f.name) + "»?", [nf ? (u.length === 2 ? "La usan los títulos, el texto del curso y textos del lienzo libre. Si la quitas, vuelven a la tipografía del tema." : u[0] === "head" ? "La usan los títulos del curso y textos del lienzo libre. Si la quitas, vuelven a la tipografía del tema." : u[0] === "body" ? "La usan el texto del curso y textos del lienzo libre. Si la quitas, vuelven a la tipografía del tema." : "La usan textos del lienzo libre. Si la quitas, vuelven a la tipografía del texto del tema.") : u.length === 2 ? "La usan los títulos y el texto del curso. Si la quitas, vuelven a la tipografía del tema." : u[0] === "head" ? "La usan los títulos del curso. Si la quitas, vuelven a la tipografía del tema." : "La usa el texto del curso. Si la quitas, vuelve a la tipografía del tema.", "Se deshace con Ctrl+Z."],
      [{ label: "Cancelar", ghost: true }, { label: "Quitar", danger: true, on: function () { setTimeout(go, 0); } }], false, true);
  }

  var dlg = null, state = null, opener = null, forK = null;
  function el(id) { return document.getElementById(id); }
  UF.openAdd = function (from, k) {
    dlg = el("dlg-uf"); opener = from || null; forK = k || null; state = null;
    if (UF.list().length >= UF.MAX_FONTS) { paint({ ok: false, code: "max" }, ""); }
    else { paint(null); }
    if (!dlg.open) { dlg.showModal(); }
    el("uf-pick").focus();
  };
  var testFace = null;
  function dropTest() { if (testFace && document.fonts) { try { document.fonts.delete(testFace); } catch (e) {} } testFace = null; }
  function paint(r, fileName) {
    state = r;
    if (!(r && r.ok)) { dropTest(); }
    var ok = r && r.ok, bad = r && r.ok === false, busy = r === "busy";
    el("uf-busy").hidden = !busy;
    el("uf-ok").hidden = !ok; el("uf-prev").hidden = !ok; el("uf-thin").hidden = !(ok && r.w && r.w <= 300);
    el("uf-name-f").hidden = !ok; el("uf-lic-f").hidden = !ok; el("uf-w2").hidden = !(ok && r.fmt === "woff2"); el("uf-name-h").hidden = !(ok && r.fmt === "woff2");
    el("uf-bad").hidden = !bad; el("uf-other").hidden = !bad;
    el("uf-checks").hidden = !!(ok || bad);
    el("uf-drop").hidden = !!ok;
    el("uf-cancel").textContent = bad ? "Cerrar" : "Cancelar";
    if (busy) { el("uf-busy-f").textContent = CS.au(fileName); }
    if (ok) {
      dropTest(); if (r.face && document.fonts) { testFace = r.face; document.fonts.add(testFace); }
      var wl = weightLabel(r.w);
      el("uf-ok-t").textContent = ""; el("uf-ok-t").appendChild(h("b", { text: "Lista para usar." })); el("uf-ok-t").appendChild(document.createTextNode(" "));
      el("uf-ok-t").appendChild(h("span", { text: CS.au(r.name) })); el("uf-ok-t").appendChild(document.createTextNode(" · " + (wl ? wl + " · " : "") + CS.mb(r.size)));
      var pv = el("uf-prev-t"), p = P(), title = p && String(p.title || "").trim();
      pv.textContent = CS.au(title || "Tres pausas que te cambian el día");
      [pv, el("uf-prev-s")].forEach(function (x) { x.style.fontFamily = CS.fontStack("lzf-prueba-" + r.id); });
      el("uf-name").value = r.name;
      el("uf-lic").checked = false;
    }
    if (bad) {
      el("uf-bad-h").textContent = fileName ? "No podemos usar «" + CS.au(fileName) + "»." : "No podemos añadir otra tipografía.";
      el("uf-bad-t").textContent = UF.reason(r);
    }
    syncOk();
  }
  function syncOk() { el("uf-go").disabled = !(state && state.ok && el("uf-lic").checked && UF.cleanName(el("uf-name").value)); }
  async function take(file) {
    if (!file) { return; }
    if (UF.list().length >= UF.MAX_FONTS) { paint({ ok: false, code: "max" }, file.name); el("uf-pick").focus(); return; }
    var name = String(file.name || "").slice(0, 120);
    if (file.size > UF.MAX_BYTES) { paint({ ok: false, code: "size", size: file.size }, name); el("uf-pick").focus(); return; }
    paint("busy", name);
    var r;
    try { r = await UF.check(new Uint8Array(await file.arrayBuffer()), name); } catch (e) { r = { ok: false, code: "broken" }; }
    if (r.ok && UF.list().some(function (f) { return f.id === r.id; })) { r = { ok: false, code: "dup" }; }
    if (r.ok) { r.fn = UF.cleanName(name).slice(0, 80); }
    if (!dlg.open) { return; }
    paint(r, name);
    if (r.ok) { el("uf-lic").focus(); } else { el("uf-pick").focus(); }
  }
  function add() {
    if (!(state && state.ok) || !el("uf-lic").checked) { return; }
    var r = state, nm = UF.cleanName(el("uf-name").value) || r.name, p = P();
    if (UF.list(p).length >= UF.MAX_FONTS) { return; }
    UF.put(r.id, r.buf, r.fmt, true);
    var fam = UF.fam(r.id), ent = { id: r.id, name: nm, fmt: r.fmt, size: r.size, w: r.w, it: r.it, v: {} };
    if (r.fn) { ent.fn = r.fn; }
    UF.registerEntry(ent).then(function () { E().renderThumbs && E().renderThumbs(true); });
    CS.History.step(function () {
      p.ufonts = UF.list(p).concat([ent]);
      if (forK) { var t = p.theme, key = forK === "head" ? "fontHead" : "fontBody"; if (!t.fbase) { t.fbase = { h: t.fontHead, b: t.fontBody }; } t[key] = fam; }
      H().changed();
    });
    dlg.close();
    H().refill();
    E().announce("Tipografía «" + CS.au(nm) + "» añadida" + (forK ? " y aplicada a " + (forK === "head" ? "los títulos" : "el texto") : "") + ". Ctrl+Z para deshacer.");
    var back = forK ? $("th-" + forK) : $("uf-add"); if (back) { back.focus(); }
  }
  (function initDlg() {
    var d = el("dlg-uf"); if (!d) { return; }
    var input = el("uf-file"), drop = el("uf-drop");
    el("uf-pick").addEventListener("click", function () { input.value = ""; input.click(); });
    input.addEventListener("change", function () { take(input.files && input.files[0]); });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); drop.classList.add("over"); }); });
    drop.addEventListener("dragleave", function (e) { e.stopPropagation(); drop.classList.remove("over"); });
    drop.addEventListener("drop", function (e) { e.preventDefault(); e.stopPropagation(); drop.classList.remove("over"); var f = e.dataTransfer && e.dataTransfer.files; if (f && f.length === 1) { take(f[0]); } else if (f && f.length > 1) { paint({ ok: false, code: "many" }, ""); el("uf-pick").focus(); } });
    d.addEventListener("dragover", function (e) { e.preventDefault(); e.stopPropagation(); });
    d.addEventListener("drop", function (e) { e.preventDefault(); e.stopPropagation(); });
    el("uf-lic").addEventListener("change", syncOk);
    el("uf-name").addEventListener("input", syncOk);
    el("uf-form").addEventListener("submit", function (e) { e.preventDefault(); add(); });
    el("uf-cancel").addEventListener("click", function () { d.close(); });
    el("uf-x").addEventListener("click", function () { d.close(); });
    d.addEventListener("close", function () { state = null; dropTest(); var o = opener; opener = null; if (o && document.contains(o) && !o.closest("[hidden]")) { o.focus(); } });
  })();
  (function initPanel() {
    if (!$("uf-add")) { return; }
    $("uf-add").addEventListener("click", function () { UF.openAdd(this, null); });
    ["head", "body"].forEach(function (k) { $("th-" + k + "-back").addEventListener("click", function () { backToTheme(k); }); });
  })();
})();
