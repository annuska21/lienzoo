(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  var M = CS.Medios = {};
  CS.LIMITS.AUDIO_MB = 50; CS.LIMITS.DOC_MB = 25; CS.LIMITS.ATTACH_COURSE_MB = 300;
  M.TR_MAX = 20000;

  var T = M.TYPES = {
    pdf: { x: "PDF", t: "PDF", c: "#b42318", mime: "application/pdf" },
    docx: { x: "DOC", t: "Word", c: "#1d4ed8", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    xlsx: { x: "XLS", t: "Excel", c: "#15803d", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
    pptx: { x: "PPT", t: "PowerPoint", c: "#c2410c", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
    odt: { x: "ODT", t: "OpenDocument (texto)", c: "#1d4ed8", mime: "application/vnd.oasis.opendocument.text" },
    ods: { x: "ODS", t: "OpenDocument (hoja de cálculo)", c: "#15803d", mime: "application/vnd.oasis.opendocument.spreadsheet" },
    odp: { x: "ODP", t: "OpenDocument (presentación)", c: "#c2410c", mime: "application/vnd.oasis.opendocument.presentation" }
  };
  M.ACCEPT = ".pdf,.docx,.xlsx,.pptx,.odt,.ods,.odp";
  var BY_MIME = {};
  Object.keys(T).forEach(function (k) { BY_MIME[T[k].mime] = k; });
  BY_MIME["audio/mpeg"] = "mp3"; BY_MIME["audio/mp4"] = "m4a"; BY_MIME["audio/wav"] = "wav";
  M.extOf = function (mime) { return BY_MIME[mime] || null; };
  M.isDocMime = function (mime) { var x = BY_MIME[mime]; return !!x && !!T[x]; };
  M.isTalkAudio = function (mime) { return M.isAudioMime(mime) || mime === "audio/wav"; };
  M.isAudioMime = function (mime) { return mime === "audio/mpeg" || mime === "audio/mp4"; };
  M.iconColor = function (ext, th) {
    var t = T[ext], c = t && t.c;
    if (c) { return c; }
    c = (th && th.primary) || "#1a73c9"; var g = 0;
    while (CS.contrast(c, "#ffffff") < 4.5 && g++ < 40) { c = CS.mix(c, "#000000", 0.08); }
    return c;
  };
  M.safeName = function (name, ext) {
    var n = String(name || "").replace(/^.*[\\\/]/, "").normalize("NFC");
    n = n.replace(/[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0]/g, "");
    n = n.replace(/[\u0000-\u001f\u007f-\u009f<>:"\/\\|?*\u2028\u2029]/g, " ").replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, " ");
    var dot = n.lastIndexOf("."), base = dot > 0 ? n.slice(0, dot) : n;
    base = base.replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "").slice(0, 80).replace(/[\s.]+$/, "");
    if (!base) { base = "archivo"; }
    if (/^(con|prn|aux|nul|com[0-9\u00b9\u00b2\u00b3]|lpt[0-9\u00b9\u00b2\u00b3])(\.|\s|$)/i.test(base)) { base = "archivo-" + base; }
    return base + (ext ? "." + ext : "");
  };
  M.baseName = function (fname) { var n = String(fname || ""), d = n.lastIndexOf("."); return d > 0 ? n.slice(0, d) : n; };

  function ascii(u8, o, n) { var s = ""; for (var i = 0; i < n && o + i < u8.length; i++) { s += String.fromCharCode(u8[o + i]); } return s; }
  function u16(str) { var a = new Uint8Array(str.length * 2); for (var i = 0; i < str.length; i++) { a[i * 2] = str.charCodeAt(i); a[i * 2 + 1] = 0; } return a; }
  function find(hay, needle, from) {
    var n0 = needle[0], L = needle.length;
    for (var i = from || 0; i + L <= hay.length; i++) {
      if (hay[i] !== n0) { continue; }
      var ok = true; for (var j = 1; j < L; j++) { if (hay[i + j] !== needle[j]) { ok = false; break; } }
      if (ok) { return i; }
    }
    return -1;
  }
  function isExec(u8) {
    var a = ascii(u8, 0, 4);
    if (u8[0] === 0x4d && u8[1] === 0x5a) { return true; }
    if (a === "\u007fELF") { return true; }
    var m = (u8[0] << 24 | u8[1] << 16 | u8[2] << 8 | u8[3]) >>> 0;
    if ([0xfeedface, 0xfeedfacf, 0xcefaedfe, 0xcffaedfe, 0xcafebabe].indexOf(m) >= 0) { return true; }
    if (u8[0] === 0x23 && u8[1] === 0x21) { return true; }
    return false;
  }
  function markup(u8) {
    var s = "", n = Math.min(u8.length, 65536);
    for (var i = 0; i < n; i++) { s += String.fromCharCode(u8[i]); }
    var t = s.replace(/^(\ufeff|ï»¿|\s)+/, "").slice(0, 2048).toLowerCase();
    if (/^<svg[\s>]/.test(t) || /<svg[\s>]/.test(t.slice(0, 1024)) && /^<\?xml|^<!doctype svg/.test(t)) { return "svg"; }
    if (/^(<!doctype html|<html[\s>]|<head[\s>]|<body[\s>]|<script[\s>]|<iframe[\s>]|<\?xml|<!--)/.test(t) || /<script[\s>]/i.test(s) || /<html[\s>]/i.test(s.slice(0, 4096))) { return "html"; }
    return null;
  }
  M.docInfo = async function (blob) {
    if (!blob || !blob.size) { return { err: "empty" }; }
    if (blob.size > CS.LIMITS.DOC_MB * 1048576) { return { err: "size" }; }
    var u8 = new Uint8Array(await blob.arrayBuffer()), h = ascii(u8, 0, 8);
    if (isExec(u8)) { return { err: "exec" }; }
    if (h.slice(0, 5) === "%PDF-") { var e = await CS.MediosSeg.pdf(u8); return e ? { err: e } : { ext: "pdf" }; }
    if (u8[0] === 0x50 && u8[1] === 0x4b && (u8[2] === 0x03 && u8[3] === 0x04 || u8[2] === 0x05 && u8[3] === 0x06)) {
      var r = await CS.MediosSeg.ooxml(blob);
      if (r.err === "type") { r = await CS.MediosSeg.odf(blob); }
      return r;
    }
    if (u8[0] === 0xd0 && u8[1] === 0xcf && u8[2] === 0x11 && u8[3] === 0xe0) { return { err: "old" }; }
    var mk = markup(u8);
    if (mk) { return { err: mk }; }
    return { err: "type" };
  };
  var OK_TYPES = "Se admiten PDF y documentos de Word, Excel y PowerPoint (.docx, .xlsx, .pptx) u OpenDocument (.odt, .ods, .odp).";
  M.docError = function (code) {
    return ({
      exec: "Es un programa o lleva programas dentro. Por seguridad no se puede adjuntar.",
      html: "Es una página web (HTML) o la lleva dentro. Por seguridad no se puede adjuntar: podría ejecutar código en el LMS.",
      svg: "Es una imagen SVG. Por seguridad no se puede adjuntar (puede llevar código).",
      macro: "Lleva macros. Por seguridad no se puede adjuntar: guárdalo sin macros (.docx, .xlsx o .pptx) o como PDF.",
      embed: "Lleva objetos, archivos o elementos que Lienzoo no admite dentro (OLE, ActiveX, otro archivo, vídeo o audio, un gráfico con su hoja de cálculo incrustada…). Por seguridad no se puede adjuntar: guárdalo como PDF.",
      extlink: "Lleva vínculos a archivos externos (plantilla, imagen, marco o datos de otro sitio, DDE o campos que traen contenido). Por seguridad no se puede adjuntar.",
      link: "Tiene enlaces que no son web https (http, mailto, file, rutas de red…). Solo se admiten enlaces https.",
      pdfjs: "El PDF lleva JavaScript, acciones o elementos interactivos (abrir programas o páginas, archivos adjuntos, multimedia, 3D, anotaciones activas…). Por seguridad no se puede adjuntar: guárdalo de nuevo con «Imprimir como PDF».",
      pdfrev: "El PDF tiene partes que no cuadran entre sí (cambios guardados encima, objetos repetidos o escondidos, o una tabla interna que no corresponde) y no se puede revisar con seguridad. Guárdalo de nuevo con «Imprimir como PDF».",
      pdfslow: "Revisar este PDF tarda demasiado (más de 15 segundos), así que por seguridad no se adjunta. Guárdalo de nuevo con «Imprimir como PDF» o divídelo en partes más pequeñas.",
      docslow: "Revisar este documento tarda demasiado (más de 15 segundos), así que por seguridad no se adjunta. Guárdalo de nuevo desde Office o LibreOffice, o como PDF.",
      pdfform: "El PDF es un formulario (campos rellenables o XFA). Por seguridad no se puede adjuntar: guárdalo de nuevo con «Imprimir como PDF».",
      svgin: "Lleva imágenes SVG dentro. Por seguridad no se puede adjuntar (una imagen SVG puede llevar código y Lienzoo, ante la duda, rechaza): cambia esas imágenes por PNG o guárdalo como PDF.",
      xmlbad: "Su estructura interna no es la de un documento normal (XML mal formado, con DOCTYPE o entidades, o partes que no se esperan). Por seguridad no se puede adjuntar: guárdalo de nuevo desde Office o LibreOffice, o como PDF.",
      pdflink: "El PDF tiene enlaces que no son web https (http, mailto, file…). Solo se admiten enlaces https.",
      pdfenc: "El PDF está protegido o cifrado y no se puede revisar. Guárdalo sin protección.",
      pdfbad: "No se ha podido revisar el PDF entero (está dañado o usa una compresión que Lienzoo no lee). Por seguridad no se adjunta: guárdalo de nuevo con «Imprimir como PDF».",
      zippath: "El documento tiene una estructura interna no válida (rutas peligrosas o repetidas). No se puede adjuntar.",
      bomb: "Al descomprimirlo ocuparía demasiado. No se puede adjuntar.",
      zipbad: "El documento está dañado, cifrado o no se puede leer.",
      old: "Es un documento de Office antiguo (.doc, .xls, .ppt). Guárdalo como .docx, .xlsx o .pptx, o como PDF.",
      empty: "El archivo está vacío.",
      size: "Pesa más de " + CS.LIMITS.DOC_MB + " MB, el máximo por archivo.",
      type: "Este tipo de archivo no se admite."
    }[code] || "No se ha podido leer el archivo.") + " " + OK_TYPES;
  };

  var BR = [[0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]];
  var SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  function mp3Frame(u8, o) {
    if (o + 4 > u8.length || u8[o] !== 0xff || (u8[o + 1] & 0xe0) !== 0xe0) { return 0; }
    var ver = (u8[o + 1] >> 3) & 3, layer = (u8[o + 1] >> 1) & 3, bri = (u8[o + 2] >> 4) & 15, sri = (u8[o + 2] >> 2) & 3, pad = (u8[o + 2] >> 1) & 1;
    if (ver === 1 || layer !== 1 || bri === 0 || bri === 15 || sri === 3) { return 0; }
    var br = BR[ver === 3 ? 0 : 1][bri] * 1000, sr = SR[ver][sri];
    return Math.floor((ver === 3 ? 144 : 72) * br / sr) + pad;
  }
  M.audioType = async function (blob) {
    var u8 = new Uint8Array(await blob.slice(0, 262144).arrayBuffer());
    if (u8.length < 12) { return null; }
    if (ascii(u8, 0, 4) === "RIFF" && ascii(u8, 8, 4) === "WAVE") { return "audio/wav"; }
    if (ascii(u8, 4, 4) === "ftyp") {
      var tr = []; try { tr = await CS.videoCodecs(blob, "video/mp4"); } catch (e) { tr = []; }
      var snd = tr.filter(function (t) { return t.h === "soun"; }), vid = tr.filter(function (t) { return t.h === "vide"; });
      return snd.length && !vid.length && snd.every(function (t) { return t.c.length && t.c.every(function (c) { return c === "mp4a"; }); }) ? "audio/mp4" : null;
    }
    var o = 0;
    if (ascii(u8, 0, 3) === "ID3") { o = 10 + ((u8[6] & 127) << 21 | (u8[7] & 127) << 14 | (u8[8] & 127) << 7 | (u8[9] & 127)) + (u8[5] & 16 ? 10 : 0); if (o >= u8.length) { u8 = new Uint8Array(await blob.slice(o, o + 65536).arrayBuffer()); o = 0; } }
    for (var i = o, lim = Math.min(u8.length - 4, o + 4096); i < lim; i++) {
      var n = mp3Frame(u8, i);
      if (n && mp3Frame(u8, i + n)) { return "audio/mpeg"; }
    }
    return null;
  };
  M.probeAudio = function (blob) {
    return new Promise(function (resolve) {
      var a = document.createElement("audio"), url = URL.createObjectURL(blob), done = false;
      a.preload = "metadata"; a.muted = true;
      function fin(v) { if (done) { return; } done = true; clearTimeout(t); a.removeAttribute("src"); try { a.load(); } catch (e) {  } URL.revokeObjectURL(url); resolve(v); }
      var t = setTimeout(function () { fin(null); }, 15000);
      a.addEventListener("loadedmetadata", function () {
        if (isFinite(a.duration) && a.duration > 0) { fin(a.duration); return; }
        a.currentTime = 1e7; a.addEventListener("durationchange", function () { if (isFinite(a.duration) && a.duration > 0) { fin(a.duration); } });
      });
      a.addEventListener("error", function () { fin(null); });
      a.src = url;
    });
  };
  async function digest(blob) { try { return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()))).map(function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join(""); } catch (e) { return null; } }
  async function same(blob, type) {
    var h = await digest(blob), hit = null;
    if (h) { CS.media.forEach(function (m, id) { if (!hit && m.type === type && m.h === h && m.blob.size === blob.size) { hit = id; } }); }
    return { h: h, id: hit };
  }
  M.igual = async function (blob, type, menos) {
    if (CS.sinDatos && /^(audio|video)\//.test(type)) { blob = await CS.sinDatos(new Blob([blob], { type: type }), type); }
    var h = await digest(blob), hit = null, l = Array.from(CS.media.entries()).filter(function (x) { return x[0] !== menos && x[1].type === type && x[1].blob.size === blob.size; });
    for (var i = 0; h && !hit && i < l.length; i++) { if (!l[i][1].h) { l[i][1].h = await digest(l[i][1].blob); } if (l[i][1].h === h) { hit = l[i][0]; } }
    return { h: h, id: hit };
  };
  M.addAudio = async function (blob, id, skipCourse, wav) {
    if (!blob || !blob.size) { return { err: "type" }; }
    if (blob.size > CS.LIMITS.AUDIO_MB * 1048576) { return { err: "size" }; }
    var type = await M.audioType(blob);
    if (!type || (type === "audio/wav" && !wav)) { return { err: "type" }; }
    var dur = await M.probeAudio(new Blob([blob], { type: type }));
    if (!dur) { return { err: "damaged" }; }
    if (CS.sinDatos) { var limpio = await CS.sinDatos(new Blob([blob], { type: type }), type), d2 = limpio.size === blob.size && type !== "audio/mp4" ? dur : await M.probeAudio(limpio); if (d2 && Math.abs(d2 - dur) < 0.2 + dur * 0.02) { blob = limpio; dur = d2; } }
    if (!skipCourse && M.attachBytes() + blob.size > CS.LIMITS.ATTACH_COURSE_MB * 1048576) { return { err: "course" }; }
    var sm = await same(blob, type);
    if (sm.id && !id) { return { id: sm.id, dur: dur }; }
    id = id || CS.uid("a");
    CS.media.set(id, { blob: blob.type === type ? blob : new Blob([blob], { type: type }), type: type, h: sm.h });
    return { id: id, dur: dur };
  };
  M.audioError = function (code, wav) {
    if (wav && code === "type") { return "No es un audio MP3, M4A o WAV."; }
    return { size: "Pesa más de " + CS.LIMITS.AUDIO_MB + " MB, el máximo por audio (unos 50 minutos a 128 kbps). Expórtalo con menos calidad o pártelo.",
      type: "No es un audio MP3 o M4A. Si es otro formato (WAV, OGG…), conviértelo a MP3.",
      damaged: "No se puede reproducir: parece dañado o usa un formato que los navegadores no abren.",
      course: "Con este archivo, los audios y documentos del curso pasarían de " + CS.LIMITS.ATTACH_COURSE_MB + " MB. Quita alguno o usa archivos más ligeros." }[code] || "No se ha podido leer el audio.";
  };
  M.addDoc = async function (blob, name, id, skipCourse) {
    var inf = await M.docInfo(blob);
    if (inf.err) { return inf; }
    if (inf.blob) { blob = inf.blob; }
    if (!skipCourse && M.attachBytes() + blob.size > CS.LIMITS.ATTACH_COURSE_MB * 1048576) { return { err: "course" }; }
    var t = T[inf.ext], given = String(name || "").replace(/^.*[\\\/]/, ""), gext = (/\.([a-z0-9]{1,5})$/i.exec(given) || [])[1];
    var sm = await same(blob, t.mime);
    if (sm.id && !id) { id = sm.id; } else { id = id || CS.uid("d"); CS.media.set(id, { blob: new Blob([blob], { type: t.mime }), type: t.mime, h: sm.h }); }
    var fixed = !!gext && gext.toLowerCase() !== inf.ext;
    return { id: id, ext: inf.ext, fname: M.safeName(given || "archivo", inf.ext), fixed: fixed, was: gext || "" };
  };
  M.attachBytes = function (p) {
    p = p || (CS.Editor && CS.Editor.project); var n = 0, seen = {};
    if (!p) { return 0; }
    (p.slides || []).forEach(function (s) { (s.cells || []).forEach(function (c) {
      if (c && (c.kind === "audio" || c.kind === "file") && c.media && !seen[c.media]) { seen[c.media] = 1; var m = CS.media.get(c.media); if (m) { n += m.blob.size; } }
    });
      (CS.Conversa ? CS.Conversa.audios(s) : []).concat(CS.Narracion ? CS.Narracion.media(s) : []).forEach(function (id) { if (!seen[id]) { seen[id] = 1; var m2 = CS.media.get(id); if (m2) { n += m2.blob.size; } } });
    });
    return n;
  };

  M.fmtTime = function (s) {
    s = Math.max(0, Math.floor(+s || 0));
    var hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    return (hh ? hh + ":" + (mm < 10 ? "0" : "") : "") + mm + ":" + (ss < 10 ? "0" : "") + ss;
  };
  M.fmtSize = function (b, en) { var t = CS.mb(b); return en ? t.replace(",", ".") : t; };
  function group(n, en) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, en ? "," : "\u00a0"); }
  M.group = group;

  M.newAudio = function (lang) {
    return { id: CS.uid("e"), kind: "audio", media: null, title: "", transcript: "", poster: null, trOpen: false, dur: 0, fname: "", bg: null, color: null };
  };
  M.newFile = function (lang) {
    return { id: CS.uid("e"), kind: "file", media: null, name: "", desc: "", fname: "", ext: "", size: 0, bg: null, color: null };
  };
  M.filled = function (el) { return !!(el && el.media && CS.media.has(el.media)); };
  M.trMissing = function (el) { return !!el && el.kind === "audio" && M.filled(el) && !String(el.transcript || "").trim(); };
  M.cellText = function (el) {
    if (el.kind === "audio") { return ["Audio: " + (el.title || ""), el.transcript || ""].filter(Boolean).join("\n"); }
    return ["Archivo para descargar: " + (el.name || M.baseName(el.fname)), el.desc || ""].filter(Boolean).join("\n");
  };

  function lum(c) { return CS.contrast(c, "#000000") * 0.05 - 0.05; }
  function ensure(c, bg, r) { var g = 0, dark = lum(bg) > 0.18; while (CS.contrast(c, bg) < r && g++ < 40) { c = CS.mix(c, dark ? "#000000" : "#ffffff", 0.08); } return c; }
  M.cardColors = function (el, th, slideBg) {
    var under = slideBg || th.bg || "#ffffff", dark = lum(under) < 0.2;
    var card = el.bg || (dark ? (window.CurioseaScorm ? CS.ixColors(under, th.primary).card : CS.mix(under, "#ffffff", 0.1)) : "#ffffff");
    var text = el.color && CS.contrast(el.color, card) >= 4.5 ? el.color : CS.textOn(th.text, card);
    var accent = CS.readable(th.primary, card);
    var btn = CS.contrast(th.primary, card) >= 3 ? th.primary : accent, onBtn = CS.onColor(btn);
    var sub = ensure(CS.mix(text, card, 0.3), card, 4.5);
    var trk = ensure(CS.mix(text, card, 0.6), card, 3);
    return { card: card, text: text, sub: sub, accent: accent, btn: btn, onBtn: onBtn, trk: trk, line: lum(card) < 0.2 ? "rgba(255,255,255,.2)" : "rgba(20,20,20,.14)", dark: lum(card) < 0.2 };
  };

  var MIC = ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M19 11a7 7 0 0 1-14 0", "M12 18v3", "M8 21h8"];
  var DL = ["M12 4v11", "m7 10 5 5 5-5", "M5 20h14"];
  function strokeIcon(ctx, paths, x, y, size, color, lw) {
    if (typeof Path2D !== "function") { return; }
    ctx.save(); ctx.translate(x, y); var s = size / 24; ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.lineCap = "round"; ctx.lineJoin = "round";
    paths.forEach(function (d) { ctx.stroke(new Path2D(d)); }); ctx.restore();
  }
  function ellip(ctx, t, w) { if (ctx.measureText(t).width <= w) { return t; } while (t.length > 1 && ctx.measureText(t + "…").width > w) { t = t.slice(0, -1); } return t.replace(/\s+$/, "") + "…"; }
  function wrap(ctx, D, text, w, max) {
    var ls = D.lines(ctx, text, w).map(function (l) { return ellip(ctx, l, w); });
    if (ls.length > max) { ls = ls.slice(0, max); ls[max - 1] = ellip(ctx, ls[max - 1] + "…", w); }
    return ls;
  }
  function circleBtn(ctx, cx, cy, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
  function skipIcon(ctx, cx, cy, r, color, k, fwd) {
    var rr0 = r * 0.58;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.7 * k; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    if (fwd) { ctx.arc(cx, cy, rr0, -Math.PI / 2 - 0.2, -Math.PI / 2 - 0.2 + Math.PI * 1.75, false); } else { ctx.arc(cx, cy, rr0, -Math.PI / 2 + 0.2, -Math.PI / 2 + 0.2 - Math.PI * 1.75, true); }
    ctx.stroke();
    var ax = cx + (fwd ? -0.2 : 0.2) * rr0, ay = cy - rr0, d = fwd ? 1 : -1;
    ctx.beginPath(); ctx.moveTo(ax - d * 1 * k, ay - 3.2 * k); ctx.lineTo(ax + d * 2.6 * k, ay); ctx.lineTo(ax - d * 1 * k, ay + 3.2 * k); ctx.stroke(); ctx.restore();
    ctx.fillStyle = color; ctx.font = "700 " + (8 * k) + "px Manrope, Arial, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("15", cx, cy + 0.5 * k); ctx.textAlign = "left";
  }
  function drawAudio(ctx, el, box, o, u) {
    var k = u.k, th = u.th, D = u.D, lg = CS.cl(u.lg), C = M.cardColors(el, th, o.slideBg), has = M.filled(el), over = false;
    var pad = Math.min(16 * k, box.w * 0.05, box.h * 0.06), cw = box.w - pad * 2;
    var narrow = cw < 470 * k, pdf = !!o.pdf;
    var ip = (narrow ? 14 : 20) * k, cov = narrow ? 56 * k : Math.min(140 * k, cw * 0.24);
    var tx = narrow ? 0 : cov + 20 * k;
    var hHead = narrow ? Math.max(cov, 52 * k) : 0, hCtl = pdf ? 0 : narrow ? (22 + 14 + 56) * k : (56 + 14 + 22) * k, hTr = (pdf ? 34 : 44) * k;
    var titleSize = (narrow ? 18 : 22) * k;
    ctx.font = D.fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, titleSize, th.fontHead);
    var tw0 = narrow ? cw - ip * 2 - cov - 12 * k : cw - ip * 2 - tx;
    var tl = wrap(ctx, D, el.title || (CS.ct("Título del episodio", lg)), Math.max(20, tw0), 2);
    var hTxt = 14 * k + 6 * k + tl.length * titleSize * 1.25;
    var inner = narrow ? Math.max(hHead, hTxt) + 14 * k + hCtl : Math.max(cov, hTxt + 12 * k + hCtl);
    var ch = Math.min(box.h - pad * 2, inner + ip * 2 + hTr);
    if (inner + ip * 2 + hTr > box.h - pad * 2 + 1) { over = true; }
    var cx = box.x + pad, cy = box.y + Math.max(pad, (box.h - ch) / 2);
    ctx.save();
    ctx.fillStyle = C.card; D.rr(ctx, cx, cy, cw, ch, 16 * k); ctx.fill();
    ctx.strokeStyle = C.dark ? "rgba(255,255,255,.22)" : "#141414"; ctx.lineWidth = 2 * k; D.rr(ctx, cx + k, cy + k, cw - 2 * k, ch - 2 * k, 15 * k); ctx.stroke();
    ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();
    var x0 = cx + ip, y0 = cy + ip;
    var cvx = x0, cvy = y0, bmp = el.poster ? CS.image(el.poster) : null;
    ctx.save(); D.rr(ctx, cvx, cvy, cov, cov, 12 * k); ctx.clip();
    if (bmp) { D.drawCover(ctx, bmp, cvx, cvy, cov, cov, "cover", 0.5, 0.5); }
    else { var g = ctx.createLinearGradient(cvx, cvy, cvx + cov, cvy + cov); g.addColorStop(0, C.btn); g.addColorStop(1, CS.mix(C.btn, C.card, 0.35)); ctx.fillStyle = g; ctx.fillRect(cvx, cvy, cov, cov); strokeIcon(ctx, MIC, cvx + cov * 0.3, cvy + cov * 0.3, cov * 0.4, CS.onColor(C.btn), 2); }
    ctx.restore();
    var mx = narrow ? x0 + cov + 12 * k : x0 + tx, my = narrow ? y0 + Math.max(0, (Math.max(hHead, hTxt) - hTxt) / 2) : y0 + 4 * k;
    ctx.textBaseline = "top"; ctx.fillStyle = C.accent; ctx.font = D.fontCss(700, 12 * k, th.fontBody);
    var ey = (CS.ct("PÓDCAST", lg)) + (has && el.dur ? " · " + M.fmtTime(el.dur) : "");
    if (ctx.letterSpacing !== undefined) { ctx.letterSpacing = (1.2 * k) + "px"; }
    ctx.fillText(ellip(ctx, ey, tw0), mx, my); if (ctx.letterSpacing !== undefined) { ctx.letterSpacing = "0px"; }
    ctx.fillStyle = el.title ? C.text : CS.mix(C.text, C.card, 0.45); ctx.font = D.fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, titleSize, th.fontHead);
    var ty = my + 20 * k; tl.forEach(function (l) { ctx.fillText(l, mx, ty); ty += titleSize * 1.25; });
    var bottomY;
    if (pdf) {
      bottomY = narrow ? y0 + Math.max(hHead, hTxt) + 8 * k : Math.max(ty + 6 * k, y0 + cov - 22 * k);
    } else {
      ctx.globalAlpha = has ? 1 : 0.5;
      var r1 = 20 * k, r2 = 28 * k, row1, barY, bx0, bx1;
      if (narrow) {
        barY = y0 + Math.max(hHead, hTxt) + 14 * k + 11 * k; bx0 = x0; bx1 = cx + cw - ip; row1 = barY + 25 * k + r2;
        var mid = cx + cw / 2;
        drawBtns(mid - (r2 + 14 * k + r1 * 2 + 14 * k + r1) - r1 * 0, row1, true);
      } else {
        row1 = ty + 10 * k + r2; barY = row1 + r2 + 14 * k + 11 * k; bx0 = mx; bx1 = cx + cw - ip;
        drawBtns(mx, row1, false);
      }
      ctx.font = D.fontCss(600, 13 * k, th.fontBody); ctx.fillStyle = C.text; ctx.textBaseline = "middle";
      var t0 = "0:00", t1 = has && el.dur ? M.fmtTime(el.dur) : "--:--", w0 = ctx.measureText(t0).width, w1 = ctx.measureText(t1).width;
      ctx.fillText(t0, bx0, barY); ctx.textAlign = "right"; ctx.fillText(t1, bx1, barY); ctx.textAlign = "left";
      var tbx = bx0 + w0 + 12 * k, tbw = Math.max(10, bx1 - w1 - 12 * k - tbx);
      ctx.fillStyle = C.trk; D.rr(ctx, tbx, barY - 2 * k, tbw, 4 * k, 2 * k); ctx.fill();
      circleBtn(ctx, tbx, barY, 7 * k, C.accent, null, 0);
      ctx.globalAlpha = 1;
      bottomY = barY + 18 * k;
      function drawBtns(sx, cyy, center) {
        var xx = center ? sx : sx;
        if (center) {
          var tot = r1 * 2 + 14 * k + r2 * 2 + 14 * k + r1 * 2 + 14 * k + 44 * k;
          xx = cx + (cw - tot) / 2;
        }
        circleBtn(ctx, xx + r1, cyy, r1 - k, null, C.accent, 1.6 * k); skipIcon(ctx, xx + r1, cyy, r1, C.accent, k, false);
        xx += r1 * 2 + 14 * k;
        circleBtn(ctx, xx + r2, cyy, r2, C.btn, C.btn === C.accent ? null : C.accent, 1.5 * k);
        ctx.fillStyle = C.onBtn; ctx.beginPath(); ctx.moveTo(xx + r2 - 6 * k, cyy - 9 * k); ctx.lineTo(xx + r2 + 10 * k, cyy); ctx.lineTo(xx + r2 - 6 * k, cyy + 9 * k); ctx.closePath(); ctx.fill();
        xx += r2 * 2 + 14 * k;
        circleBtn(ctx, xx + r1, cyy, r1 - k, null, C.accent, 1.6 * k); skipIcon(ctx, xx + r1, cyy, r1, C.accent, k, true);
        xx += r1 * 2 + 14 * k;
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6 * k; D.rr(ctx, xx, cyy - r1 + k, 44 * k, r1 * 2 - 2 * k, r1); ctx.stroke();
        ctx.fillStyle = C.accent; ctx.font = D.fontCss(700, 13 * k, th.fontBody); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("1×", xx + 22 * k, cyy); ctx.textAlign = "left";
        xx += 44 * k + 24 * k;
        var vEnd = cx + cw - ip;
        if (!center && vEnd - xx >= r1 * 2 + 12 * k + 70 * k) {
          var vx = vEnd - 90 * k - 12 * k - r1 * 2;
          circleBtn(ctx, vx + r1, cyy, r1 - k, null, C.accent, 1.6 * k);
          ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(vx + r1 - 7 * k, cyy - 3.5 * k); ctx.lineTo(vx + r1 - 3 * k, cyy - 3.5 * k); ctx.lineTo(vx + r1 + 2 * k, cyy - 8 * k); ctx.lineTo(vx + r1 + 2 * k, cyy + 8 * k); ctx.lineTo(vx + r1 - 3 * k, cyy + 3.5 * k); ctx.lineTo(vx + r1 - 7 * k, cyy + 3.5 * k); ctx.closePath(); ctx.fill();
          var sx0 = vx + r1 * 2 + 12 * k; ctx.fillStyle = C.trk; D.rr(ctx, sx0, cyy - 2 * k, 90 * k, 4 * k, 2 * k); ctx.fill();
          ctx.fillStyle = C.accent; D.rr(ctx, sx0, cyy - 2 * k, 72 * k, 4 * k, 2 * k); ctx.fill(); circleBtn(ctx, sx0 + 72 * k, cyy, 7 * k, C.accent, null, 0);
        }
      }
    }
    var fy = Math.max(bottomY, cy + ch - ip - hTr + 12 * k);
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, fy); ctx.lineTo(cx + cw - ip, fy); ctx.stroke();
    ctx.textBaseline = "top"; ctx.font = D.fontCss(700, 14 * k, th.fontBody); ctx.fillStyle = C.accent;
    var foot = pdf ? (String(el.transcript || "").trim() ? (CS.ct("Transcripción en la página siguiente · se escucha en el curso en línea", lg)) : (CS.ct("Se escucha en el curso en línea", lg)))
      : has ? (CS.ct("Leer la transcripción", lg)) : (CS.ct("Elige el archivo de audio (MP3 o M4A)", lg));
    ctx.fillText(ellip(ctx, foot, cw - ip * 2), x0, fy + 12 * k);
    ctx.restore();
    return over;
  }
  function docIcon(ctx, x, y, w, hh, color, label, k, th) {
    var f = w * 0.3;
    ctx.save(); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x + 4 * k, y); ctx.lineTo(x + w - f, y); ctx.lineTo(x + w, y + f); ctx.lineTo(x + w, y + hh - 4 * k); ctx.quadraticCurveTo(x + w, y + hh, x + w - 4 * k, y + hh);
    ctx.lineTo(x + 4 * k, y + hh); ctx.quadraticCurveTo(x, y + hh, x, y + hh - 4 * k); ctx.lineTo(x, y + 4 * k); ctx.quadraticCurveTo(x, y, x + 4 * k, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.moveTo(x + w - f, y); ctx.lineTo(x + w - f, y + f); ctx.lineTo(x + w, y + f); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff"; var fs = (label.length > 3 ? 9.5 : 11) * k; ctx.font = "700 " + fs + "px " + CS.fontStack(th.fontBody); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(label, x + w / 2, y + hh - 8 * k); ctx.textAlign = "left"; ctx.restore();
  }
  function drawFile(ctx, el, box, o, u) {
    var k = u.k, th = u.th, D = u.D, lg = CS.cl(u.lg), en = lg === "en", C = M.cardColors(el, th, o.slideBg), has = M.filled(el), pdf = !!o.pdf, over = false;
    var pad = Math.min(16 * k, box.w * 0.05, box.h * 0.08), cw = box.w - pad * 2, narrow = cw < 380 * k, ip = (narrow ? 14 : 20) * k;
    var iw = 44 * k, ih = 56 * k, bw = pdf ? 0 : narrow ? 44 * k : 132 * k;
    var tx = ip + iw + 16 * k, tw = Math.max(20, cw - tx - ip - (bw ? bw + 14 * k : 0));
    ctx.font = D.fontCss(700, 17 * k, th.fontBody);
    var nm = has ? (el.name || M.baseName(el.fname)) : (el.name || (CS.ct("Elige el archivo", lg)));
    var nl = wrap(ctx, D, nm, tw, narrow ? 3 : 2);
    ctx.font = D.fontCss(400, 14 * k, th.fontBody);
    var dl = el.desc ? wrap(ctx, D, el.desc, tw, 2) : [];
    var t = T[el.ext] || null, meta = has && t ? CS.ct(t.t, lg) + " · " + M.fmtSize(el.size || CS.media.get(el.media).blob.size, en) : (CS.ct("PDF, Word, Excel, PowerPoint… hasta ", lg)) + CS.LIMITS.DOC_MB + " MB";
    var hTxt = nl.length * 17 * k * 1.3 + dl.length * 14 * k * 1.35 + 14 * k * 1.4 + 4 * k + (pdf ? 20 * k : 0);
    var ch = Math.max(ih, hTxt) + ip * 2;
    if (ch > box.h - pad * 2 + 1) { over = true; ch = box.h - pad * 2; }
    var cx = box.x + pad, cy = box.y + Math.max(pad, (box.h - ch) / 2);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.08)"; ctx.shadowBlur = 6 * k; ctx.shadowOffsetY = 2 * k;
    ctx.fillStyle = C.card; D.rr(ctx, cx, cy, cw, ch, 14 * k); ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 1; D.rr(ctx, cx + 0.5, cy + 0.5, cw - 1, ch - 1, 14 * k); ctx.stroke();
    ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();
    var col = has && t ? M.iconColor(el.ext, th) : CS.mix(C.text, C.card, 0.45);
    docIcon(ctx, cx + ip, cy + (ch - ih) / 2, iw, ih, col, has && t ? t.x : "", k, th);
    var y = cy + (ch - hTxt) / 2; ctx.textBaseline = "top";
    ctx.font = D.fontCss(700, 17 * k, th.fontBody); ctx.fillStyle = has || el.name ? C.text : CS.mix(C.text, C.card, 0.45);
    nl.forEach(function (l) { ctx.fillText(l, cx + tx, y); y += 17 * k * 1.3; });
    ctx.font = D.fontCss(400, 14 * k, th.fontBody); ctx.fillStyle = C.sub;
    dl.forEach(function (l) { ctx.fillText(l, cx + tx, y); y += 14 * k * 1.35; });
    y += 4 * k; ctx.fillText(ellip(ctx, meta, tw), cx + tx, y); y += 14 * k * 1.4;
    if (pdf) { ctx.font = D.fontCss(700, 13 * k, th.fontBody); ctx.fillStyle = C.accent; ctx.fillText(ellip(ctx, CS.ct("Disponible en el curso en línea", lg), tw), cx + tx, y + 4 * k); }
    if (bw) {
      var bh = 40 * k, bx = cx + cw - ip - bw, by = cy + (ch - (narrow ? 44 * k : bh)) / 2;
      ctx.globalAlpha = has ? 1 : 0.5;
      if (narrow) { circleBtn(ctx, bx + 22 * k, by + 22 * k, 22 * k, C.btn, null, 0); strokeIcon(ctx, DL, bx + 12 * k, by + 12 * k, 20 * k, C.onBtn, 2.2); }
      else {
        ctx.fillStyle = C.btn; D.rr(ctx, bx, by, bw, bh, bh / 2); ctx.fill();
        strokeIcon(ctx, DL, bx + 16 * k, by + 11 * k, 18 * k, C.onBtn, 2.2);
        ctx.fillStyle = C.onBtn; ctx.font = D.fontCss(700, 14 * k, th.fontBody); ctx.textBaseline = "middle"; ctx.fillText(CS.ct("Descargar", lg), bx + 42 * k, by + bh / 2);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    return over;
  }
  function enType(ext) { return { odt: "OpenDocument (text)", ods: "OpenDocument (spreadsheet)", odp: "OpenDocument (presentation)" }[ext] || (T[ext] && T[ext].t) || ""; }
  M.enType = enType;
  M.typeLabel = function (ext, en) { return en ? enType(ext) : (T[ext] && T[ext].t) || ""; };
  M.draw = function (ctx, el, box, o, u) { if (el.kind === "audio") { drawAudio(ctx, el, box, o, u); } else { drawFile(ctx, el, box, o, u); } return false; };

  var target = null;
  function E() { return CS.Editor; }
  function App() { return CS.App; }
  function input(id, accept) {
    var i = document.getElementById(id);
    if (!i) { i = h("input", { type: "file", id: id, accept: accept, hidden: true, tabindex: "-1", "aria-hidden": "true" }); document.body.appendChild(i); }
    return i;
  }
  M.pickAudio = function (el) { target = el; input("audiofile", ".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a").click(); };
  M.pickFile = function (el) { target = el; input("docfile", M.ACCEPT).click(); };
  M.pickTranscript = function (el) { target = el; input("trfile", ".txt,.vtt,text/plain,text/vtt").click(); };
  function busy(on, text) {
    if (on) { App().message(text, "Comprobando el archivo…", [], true); } else { var d = document.getElementById("dlg-msg"); if (d && d.open) { d.close(); } }
  }
  function whereOf(el) { var p = E().project; for (var i = 0; i < p.slides.length; i++) { var j = (p.slides[i].cells || []).indexOf(el); if (j >= 0) { return { s: i, c: j }; } } return null; }
  M.placeAudio = async function (file, el) {
    if (!file || !el) { return; }
    busy(true, "Añadiendo el audio");
    var r = await M.addAudio(file);
    busy(false);
    if (r.err) { App().message("No se ha podido añadir el audio", [h("p", null, [h("b", { text: CS.au(file.name) }), document.createTextNode(": " + M.audioError(r.err))])], [{ label: "Entendido" }]); return false; }
    var w = whereOf(el); if (!w) { return false; }
    CS.History.step(function () {
      el.media = r.id; el.dur = Math.round(r.dur); el.fname = M.safeName(file.name, CS.media.get(r.id).type === "audio/mpeg" ? "mp3" : "m4a"); delete el.ph;
      if (!String(el.title || "").trim()) { el.title = M.baseName(el.fname).slice(0, 200); }
    });
    E().touch(); E().redraw(); E().renderProps(); if (E().a11yRefresh) { E().a11yRefresh(); }
    E().announce("Audio añadido: " + CS.au(el.fname) + " (" + M.fmtTime(el.dur) + ")." + (String(el.transcript || "").trim() ? "" : " Escribe su transcripción: es obligatoria."));
    var f = document.getElementById(String(el.transcript || "").trim() ? "p-achange" : "p-atr"); if (f) { f.focus(); }
    return true;
  };
  M.placeDoc = async function (file, el) {
    if (!file || !el) { return; }
    busy(true, "Añadiendo el archivo");
    var r = await M.addDoc(file, file.name);
    busy(false);
    if (r.err) { App().message("No se ha podido añadir el archivo", [h("p", null, [h("b", { text: CS.au(file.name) }), document.createTextNode(": " + (r.err === "course" ? M.audioError("course") : M.docError(r.err)))])], [{ label: "Entendido" }]); return false; }
    var w = whereOf(el); if (!w) { return false; }
    CS.History.step(function () {
      el.media = r.id; el.ext = r.ext; el.fname = r.fname; el.size = CS.media.get(r.id).blob.size; delete el.ph;
      if (!String(el.name || "").trim() || el.ej && CS.Galeria && CS.Galeria.isSample(el)) { el.name = M.baseName(r.fname).slice(0, 200); }
    });
    E().touch(); E().redraw(); E().renderProps();
    E().announce("Archivo añadido: " + CS.au(r.fname) + ", " + M.typeLabel(r.ext) + ", " + CS.mb(el.size) + "." + (r.fixed ? " Era un " + T[r.ext].t + " con la extensión ." + r.was + ": se descargará como ." + r.ext + "." : ""));
    if (r.fixed) { App().message("Extensión corregida", "«" + CS.au(file.name) + "» es en realidad un archivo " + T[r.ext].t + ". El alumno lo descargará como «" + CS.au(r.fname) + "».", [{ label: "Entendido" }]); }
    var f = document.getElementById("p-fname"); if (f && !r.fixed) { f.focus(); }
    return true;
  };
  M.placeTranscript = async function (file, el) {
    if (!file || !el) { return; }
    if (file.size > 2 * 1048576) { App().message("No se ha podido importar", "El archivo de la transcripción pesa más de 2 MB.", [{ label: "Entendido" }]); return; }
    var u8 = new Uint8Array(await file.arrayBuffer()), txt;
    try { txt = new TextDecoder("utf-8", { fatal: true }).decode(u8); } catch (e) { txt = new TextDecoder("windows-1252").decode(u8); }
    if (/\u0000/.test(txt)) { App().message("No se ha podido importar", "No es un archivo de texto (.txt) ni de subtítulos (.vtt).", [{ label: "Entendido" }]); return; }
    txt = /^\ufeff?WEBVTT/.test(txt) ? CS.A11y.vttText(txt) : txt.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();
    if (!txt) { App().message("No se ha podido importar", "El archivo no tiene texto.", [{ label: "Entendido" }]); return; }
    var cut = txt.length > M.TR_MAX;
    CS.History.step(function () { el.transcript = txt.slice(0, M.TR_MAX); });
    E().touch(); E().renderProps(); if (E().a11yRefresh) { E().a11yRefresh(); }
    E().announce("Transcripción importada (" + group(Math.min(txt.length, M.TR_MAX)) + " caracteres)." + (cut ? " Se ha recortado a " + group(M.TR_MAX) + "." : ""));
    var f = document.getElementById("p-atr"); if (f) { f.focus(); }
  };
  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (!t || !/^(audiofile|docfile|trfile)$/.test(t.id)) { return; }
    var f = t.files && t.files[0], el = target; t.value = "";
    if (!f || !el) { return; }
    if (t.id === "audiofile") { M.placeAudio(f, el); } else if (t.id === "docfile") { M.placeDoc(f, el); } else { M.placeTranscript(f, el); }
  });

  function fileRow(icon, name, meta, btnLabel, btnId, on, primary) {
    return h("div", { class: "md-file" }, [icon, h("div", { class: "md-fi" }, [h("p", { class: "md-fn", text: name }), h("p", { class: "md-fm", text: meta })]),
      h("button", { type: "button", class: "btn sm" + (primary ? "" : " ghost"), id: btnId, text: btnLabel, onclick: on })]);
  }
  function noteIcon() { var s = h("span", { class: "md-ic", "aria-hidden": "true" }); s.textContent = "♪"; return s; }
  function docIconEl(ext, th) {
    var t = T[ext], s = h("span", { class: "md-doc", "aria-hidden": "true", text: t ? t.x : "?" });
    s.style.setProperty("--md-c", t ? M.iconColor(ext, th) : "#6b6a64");
    return s;
  }
  M.renderAudioProps = function (box, el, U) {
    var ed = E(), th = ed.project.theme, has = M.filled(el), k = [];
    var m = has ? CS.media.get(el.media) : null;
    k.push(fileRow(noteIcon(), has ? CS.au(el.fname || "audio") : "Sin archivo", has ? M.fmtTime(el.dur) + " · " + CS.mb(m.blob.size) : "MP3 o M4A, hasta " + CS.LIMITS.AUDIO_MB + " MB",
      has ? "Cambiar" : "Elegir el audio", "p-achange", function () { M.pickAudio(el); }, !has));
    if (!has) { k.push(h("p", { class: "hint", id: "p-aempty", text: "Sin archivo, el curso no se puede exportar. Elige un MP3 o M4A, o quita el elemento." })); }
    var ti = h("input", { type: "text", maxlength: "200", placeholder: "Por ejemplo: Lo que aprendimos de un incidente" });
    ti.value = el.title || "";
    ti.addEventListener("input", function () { el.title = ti.value; ed.touch(); ed.redraw(); ed.scheduleOverlay(); });
    k.push(U.field("Título", ti, "p-atitle"));
    box.appendChild(U.section("Audio", k));
    var pk = [], pb = el.poster && CS.assets.has(el.poster);
    var thumb = h("span", { class: "md-cov", "aria-hidden": "true" });
    if (pb && CS.ImagePicker && CS.ImagePicker.url) { thumb.appendChild(h("img", { alt: "", src: CS.ImagePicker.url(el.poster) })); } else { thumb.textContent = "♪"; }
    pk.push(h("div", { class: "md-file" }, [thumb, h("div", { class: "md-fi" }, [h("p", { class: "md-fn", text: pb ? "Decorativa" : "Sin portada" }), h("p", { class: "md-fm", text: pb ? "El título ya dice de qué va." : "Sin ella sale un micrófono con el color del tema." })]),
      h("div", { class: "md-btns" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-apost", text: pb ? "Cambiar" : "Elegir", onclick: function () { App().pickImage(el, "poster"); } }),
        pb ? h("button", { type: "button", class: "btn ghost sm", id: "p-apost-x", text: "Quitar", onclick: function () { CS.History.step(function () { el.poster = null; }); ed.touch(); ed.redraw(); ed.renderProps(); var f = document.getElementById("p-apost"); if (f) { f.focus(); } ed.announce("Portada quitada."); } }) : null])]));
    box.appendChild(h("section", { class: "psec" }, [h("h3", { text: "Portada (opcional)" })].concat(pk)));
    var tk = [], miss = !String(el.transcript || "").trim();
    var ta = h("textarea", { rows: "6", maxlength: String(M.TR_MAX), placeholder: "Escribe o pega lo que se dice en el audio", "aria-describedby": "p-atr-n p-atr-w", "aria-required": "true" });
    ta.value = el.transcript || "";
    var cnt = h("p", { class: "hint", id: "p-atr-n" });
    var warn = h("p", { class: "md-err", id: "p-atr-w", hidden: miss ? null : "" }, [h("span", { "aria-hidden": "true", text: "⚠ " }), document.createTextNode("Falta la transcripción. Sin ella, el curso no se puede exportar.")]);
    function paintCnt() { cnt.textContent = group(ta.value.length) + " de " + group(M.TR_MAX) + " caracteres. Pon entre corchetes los sonidos que importen: [risas], [alarma]."; }
    paintCnt();
    function setInv(on) { if (on) { ta.setAttribute("aria-invalid", "true"); } else { ta.removeAttribute("aria-invalid"); } }
    setInv(miss && has);
    ta.addEventListener("input", function () {
      var v = ta.value; if (v.trim()) { el.transcript = v.slice(0, M.TR_MAX); } else { el.transcript = ""; }
      var now = !v.trim(); warn.hidden = !now; setInv(now && has); paintCnt(); ed.touch(); if (ed.a11yRefresh) { ed.a11yRefresh(); }
    });
    CS.History.bind && CS.History.bind(ta);
    var lab = h("label", { for: "p-atr" }, ["Transcripción ", h("span", { class: "md-req", text: "Obligatorio" })]);
    ta.id = "p-atr";
    tk.push(h("div", { class: "field" }, [lab, ta]), warn,
      h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-atr-imp", text: "Importar .txt o .vtt", onclick: function () { M.pickTranscript(el); } })]), cnt);
    tk.push(h("p", { class: "md-lbl", id: "p-atropen-l", text: "El alumno ve la transcripción" }));
    var chips = U.chipsInput("p-atropen", "El alumno ve la transcripción", [["0", "Plegada"], ["1", "Abierta"]], el.trOpen ? "1" : "0", function (v) { el.trOpen = v === "1"; });
    chips.setAttribute("aria-labelledby", "p-atropen-l");
    tk.push(chips, h("p", { class: "hint", text: "Plegada: el alumno la abre con «Leer la transcripción». En el modo accesible y en el PDF sale siempre entera." }));
    box.appendChild(h("section", { class: "psec md-tr" + (miss ? " miss" : "") }, [h("h3", { class: "visually-hidden", text: "Transcripción" })].concat(tk)));
  };
  M.renderFileProps = function (box, el, U) {
    var ed = E(), th = ed.project.theme, has = M.filled(el), k = [];
    k.push(fileRow(docIconEl(has ? el.ext : null, th), has ? CS.au(el.fname) : "Sin archivo", has ? M.typeLabel(el.ext) + " · " + CS.mb(el.size || CS.media.get(el.media).blob.size) : "Hasta " + CS.LIMITS.DOC_MB + " MB",
      has ? "Cambiar" : "Elegir el archivo", "p-fchange", function () { M.pickFile(el); }, !has));
    if (!has) { k.push(h("p", { class: "hint", id: "p-fempty", text: "Sin archivo, el curso no se puede exportar. Elige el documento o quita el elemento." })); }
    var ni = h("input", { type: "text", maxlength: "200", placeholder: has ? M.baseName(el.fname) : "Por ejemplo: Protocolo de comunicación de incidentes" });
    ni.value = el.name || "";
    ni.addEventListener("input", function () { el.name = ni.value; ed.touch(); ed.redraw(); ed.scheduleOverlay(); });
    k.push(U.field("Nombre que ve el alumno", ni, "p-fname"));
    var di = h("input", { type: "text", maxlength: "200", placeholder: "Por ejemplo: para imprimir y tener a mano" });
    di.value = el.desc || "";
    di.addEventListener("input", function () { el.desc = di.value; ed.touch(); ed.redraw(); });
    var dl = U.field("Descripción", di, "p-fdesc"); dl.querySelector("label").appendChild(h("span", { class: "md-opt", text: " (opcional)" }));
    k.push(dl);
    k.push(h("p", { class: "md-lbl", text: "Tipo y tamaño" }), h("p", { class: "hint", text: "Se ponen solos a partir del archivo. Por seguridad solo se admiten PDF y documentos .docx, .xlsx, .pptx, .odt, .ods y .odp, hasta " + CS.LIMITS.DOC_MB + " MB, sin macros, sin objetos incrustados, sin vínculos externos y sin JavaScript; los enlaces, solo https." }));
    var nm = String(el.name || "").trim() || (has ? M.baseName(el.fname) : "…");
    k.push(h("p", { class: "hint md-sr", text: "El botón dice «Descargar»; para el lector de pantalla: «Descargar " + CS.au(nm) + (has ? ", " + M.typeLabel(el.ext) + ", " + CS.mb(el.size || 0) : "") + "». Se descarga como «" + (has ? CS.au(el.fname) : "…") + "»." }));
    box.appendChild(U.section("Descargar archivo", k));
  };
})();
