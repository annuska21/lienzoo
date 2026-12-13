(function () {
  "use strict";
  var CS = window.CS;
  var S = CS.MediosSeg = {};
  var DOC_MS = 15000, MAX_INFLATE = 150 * 1048576, ZIP_MAX = 100 * 1048576, ZIP_RATIO = 100, ZIP_ENTRIES = 3000, MAX_SECS = 40, MAX_OBJS = 200000;

  function latin1(u8, a, b) {
    var out = [], CH = 32768; a = a || 0; b = b == null ? u8.length : b;
    for (var i = a; i < b; i += CH) { out.push(String.fromCharCode.apply(null, u8.subarray(i, Math.min(b, i + CH)))); }
    return out.join("");
  }
  function sig(u8) {
    if (!u8 || u8.length < 2) { return null; }
    var a = latin1(u8, 0, Math.min(8, u8.length)), m = u8.length >= 4 ? (u8[0] << 24 | u8[1] << 16 | u8[2] << 8 | u8[3]) >>> 0 : 0;
    if (u8[0] === 0x4d && u8[1] === 0x5a) { return "exec"; }
    if (a.slice(0, 4) === "\u007fELF") { return "exec"; }
    if ([0xfeedface, 0xfeedfacf, 0xcefaedfe, 0xcffaedfe, 0xcafebabe].indexOf(m) >= 0) { return "exec"; }
    if (u8[0] === 0x23 && u8[1] === 0x21) { return "exec"; }
    if (m === 0x4c000000 && u8[4] === 0x01 && u8[5] === 0x14) { return "exec"; }
    if (m === 0xd0cf11e0) { return "embed"; }
    if (a.slice(0, 2) === "PK") { return "embed"; }
    if (a.slice(0, 6) === "7z¼¯'\u001c" || a.slice(0, 4) === "Rar!" || a.slice(0, 5) === "%PDF-" || a.slice(0, 4) === "ITSF") { return "embed"; }
    return null;
  }
  function https(u) { return typeof u === "string" && u.trim() === u && /^https:\/\/[^\s\\"'<>\u0000-\u001f\u007f]+$/i.test(u); }
  function pct(t) { t = String(t == null ? "" : t); for (var k = 0; k < 6; k++) { var d; try { d = decodeURIComponent(t); } catch (e) { return null; } if (d === t) { return t; } t = d; } return null; }
  function resolvePart(relsPath, tg) {
    tg = pct(tg);
    if (tg == null || /^[a-z][a-z0-9+.\-]*:/i.test(tg) || /[\u0000-\u001f\\]/.test(tg) || /^\/\//.test(tg)) { return null; }
    var base = tg[0] === "/" ? [] : relsPath.replace(/_rels\/[^\/]*$/, "").split("/").filter(Boolean), parts = tg.split("#")[0].split("/");
    for (var i = 0; i < parts.length; i++) { var p = parts[i]; if (!p || p === ".") { continue; } if (p === "..") { if (!base.length) { return null; } base.pop(); } else { base.push(p); } }
    return base.join("/");
  }
  function inPackage(relsPath, tg) { return resolvePart(relsPath, tg) !== null; }
  function internalRef(u) { u = pct(u); if (u == null) { return false; } return !/^[a-z][a-z0-9+.\-]*:/i.test(u.trim()) && !/^\s*[\\\/]/.test(u) && !/(^|[\\\/])\.\.([\\\/]|$)/.test(u) && !/[\u0000-\u001f\\]/.test(u); }

  var SELF = (document.currentScript && document.currentScript.src) || "js/medios-seguridad.js";
  var APPV = (function () { try { return new URL(SELF, location.href).searchParams.get("v") || "0"; } catch (e) { return "0"; } })();
  S.appVersion = APPV;
  S.limits = { pdfMs: 15000, pdfJsMs: 15000, docMs: 15000 };
  S.pdfRaw = function (u8) {
    return new Promise(function (resolve) {
      var w, done = false, tm;
      function end(r) { if (done) { return; } done = true; clearTimeout(tm); try { w.terminate(); } catch (e) {  } S.why = r.why || ""; resolve(r.err || null); }
      try { w = new Worker(new URL("medios-seguridad-pdf.js?v=" + APPV, SELF)); } catch (e) { resolve("pdfbad"); return; }
      tm = setTimeout(function () { end({ err: "pdfslow", why: "más de " + S.limits.pdfMs + " ms" }); }, S.limits.pdfMs);
      w.onmessage = function (e) { end(e.data || { err: "pdfbad" }); };
      w.onerror = function () { end({ err: "pdfbad", why: "worker" }); };
      var copy = Uint8Array.from(u8); w.postMessage(copy, [copy.buffer]);
    });
  };

  var ANNOT_OK = { Link: 1, Text: 1, FreeText: 1, Line: 1, Square: 1, Circle: 1, Polygon: 1, PolyLine: 1, Highlight: 1, Underline: 1, Squiggly: 1, StrikeOut: 1, Stamp: 1, Caret: 1, Ink: 1, Popup: 1 };
  function notEmpty(x) { if (!x) { return false; } if (x instanceof Map) { return x.size > 0; } if (Array.isArray(x)) { return x.length > 0; } if (typeof x === "object") { return Object.keys(x).length > 0; } return true; }
  async function lib() { for (var i = 0; i < 100 && !window.pdfjsLib; i++) { await new Promise(function (r) { setTimeout(r, 100); }); } return window.pdfjsLib || null; }
  S.pdfJs = function (u8) {
    var box = {}, tm;
    return Promise.race([pdfJsCheck(u8, box), new Promise(function (r) { tm = setTimeout(function () { S.why = "pdf.js: más de " + S.limits.pdfJsMs + " ms"; box.late = true; try { box.task && box.task.destroy(); } catch (e) {  } try { box.w && box.w.terminate(); } catch (e) {  } r("pdfslow"); }, S.limits.pdfJsMs); })])
      .then(function (r) { clearTimeout(tm); return box.late ? "pdfslow" : r; });
  };
  async function pdfJsCheck(u8, box) {
    var L = await lib(); if (!L) { return "pdfbad"; }
    var task, doc, w, avisos = [];
    try {
      w = box.w = new Worker(new URL("pdfjs-vigia.mjs?v=" + APPV, SELF), { type: "module" });
      w.addEventListener("message", function (e) { if (e.data && e.data.lienzooVigia) { avisos.push(e.data.lienzooVigia); } });
      await new Promise(function (res, rej) { var t = setTimeout(function () { rej(new Error("vigía")); }, 10000); w.addEventListener("message", function (e) { if (e.data && e.data.lienzooVigiaListo) { clearTimeout(t); res(); } }); w.addEventListener("error", function () { clearTimeout(t); rej(new Error("vigía")); }); });
    } catch (e) { try { w && w.terminate(); } catch (e2) {  } return "pdfbad"; }
    var pw = box.pw = new L.PDFWorker({ port: w, verbosity: 5 });
    function cierra() { try { pw.destroy(); } catch (e) {  } try { w.terminate(); } catch (e) {  } }
    try { task = box.task = L.getDocument({ data: Uint8Array.from(u8), worker: pw, verbosity: 5, isEvalSupported: false, enableXfa: true, disableAutoFetch: true, disableStream: true, disableFontFace: true }); doc = await task.promise; }
    catch (e) { try { task && task.destroy(); } catch (e2) {  } cierra(); return e && e.name === "PasswordException" ? "pdfenc" : "pdfbad"; }
    var r = await pdfJsDoc(doc, box);
    await new Promise(function (res) { setTimeout(res, 30); });
    try { await task.destroy(); } catch (e) {  } cierra();
    if (!r && avisos.length) { S.why = "pdf.js: " + avisos[0]; return "pdfrev"; }
    return r;
  }
  async function pdfJsDoc(doc, box) {
    try {
      if (doc.isPureXfa || notEmpty(doc.allXfaHtml)) { return "pdfform"; }
      if (notEmpty(await doc.getJSActions())) { return "pdfjs"; }
      var oa = await doc.getOpenAction(); if (oa && (oa.action || Object.keys(oa).some(function (k) { return k !== "dest"; }))) { return "pdfjs"; }
      if (notEmpty(await doc.getAttachments())) { return "pdfjs"; }
      if (notEmpty(await doc.getFieldObjects())) { return "pdfform"; }
      var outline = await doc.getOutline(), stack = (outline || []).slice(), guard = 0;
      while (stack.length) {
        if (guard++ > 20000) { return "pdfbad"; }
        var it = stack.pop();
        if (it.action || it.attachment || it.setOCGState) { return "pdfjs"; }
        if ((it.url || it.unsafeUrl) && !https(it.unsafeUrl || it.url)) { return "pdflink"; }
        (it.items || []).forEach(function (x) { stack.push(x); });
      }
      if (doc.numPages > 3000) { return "pdfbad"; }
      for (var p = 1; p <= doc.numPages; p++) {
        if (box.late) { return "pdfslow"; }
        var pg = await doc.getPage(p);
        if (notEmpty(await pg.getJSActions())) { return "pdfjs"; }
        var an = await pg.getAnnotations({ intent: "display" });
        for (var i = 0; i < an.length; i++) {
          var a = an[i];
          if (!ANNOT_OK[a.subtype]) { return a.subtype === "Widget" ? "pdfform" : "pdfjs"; }
          if (notEmpty(a.actions) || a.action || a.attachment || a.setOCGState || a.resetForm || a.newWindow) { return "pdfjs"; }
          if (a.subtype === "Link") {
            var u = a.unsafeUrl || a.url;
            if (u != null && !https(a.unsafeUrl != null ? a.unsafeUrl : a.url)) { return "pdflink"; }
            if (u == null && a.dest == null) { return "pdfjs"; }
          }
        }
        pg.cleanup();
      }
      return null;
    } catch (e) { return "pdfbad"; }
  }
  S.pdf = async function (u8) { var r = await S.pdfRaw(u8); if (r) { return r; } return S.pdfJs(u8); };

  var BIDI = /[\u0000-\u001f\u007f-\u009f­؜\u200b-\u200f\u202a-\u202e⁠-⁯\ufeff]/;
  function badPath(n) {
    if (!n || n.length > 400 || BIDI.test(n) || n.indexOf("\\") >= 0 || /^\//.test(n) || /^[A-Za-z]:/.test(n) || /(^|\/)\.\.?(\/|$)/.test(n)) { return true; }
    if (/[^ -~]/.test(n) && !/^[\w\-. \/À-ɏ]+$/.test(n)) { return true; }
    return n.replace(/\/$/, "").split("/").some(function (seg) { return !seg || /[ .]$/.test(seg) || /[<>:"|?*]/.test(seg); });
  }
  async function readZip(blob) {
    var zip;
    try { zip = await window.JSZip.loadAsync(blob, { checkCRC32: true }); } catch (e) { return { err: "zipbad" }; }
    var names = Object.keys(zip.files), seen = {}, tot = 0, comp = 0;
    if (!names.length || names.length > ZIP_ENTRIES) { return { err: "zipbad" }; }
    for (var i = 0; i < names.length; i++) {
      var n = names[i], f = zip.files[n];
      if (badPath(n) || (f.unsafeOriginalName && badPath(f.unsafeOriginalName))) { return { err: "zippath" }; }
      var key = n.normalize("NFKC").toLowerCase().replace(/\/$/, "");
      if (seen[key]) { return { err: "zippath" }; } seen[key] = 1;
      if (f.dir) { continue; }
      var d = f._data || {}, us = +d.uncompressedSize || 0, cs = +d.compressedSize || 0;
      tot += us; comp += cs;
      if (us > ZIP_MAX || tot > ZIP_MAX || (cs > 0 && us / cs > ZIP_RATIO && us > 1048576)) { return { err: "bomb" }; }
    }
    if (comp > 0 && tot / comp > ZIP_RATIO && tot > 4 * 1048576) { return { err: "bomb" }; }
    return { zip: zip, names: names.filter(function (n) { return !zip.files[n].dir; }) };
  }
  async function bytesOf(zip, n) { try { return await zip.files[n].async("uint8array"); } catch (e) { return null; } }
  function decode(b) { try { return new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8", { fatal: true }).decode(b); } catch (e) { return null; } }
  function xml(b) {
    var text = b && decode(b);
    if (text == null || /<!DOCTYPE|<!ENTITY/i.test(text)) { return null; }
    var doc; try { doc = new DOMParser().parseFromString(text, "application/xml"); } catch (e) { return null; }
    if (!doc || !doc.documentElement || doc.doctype || doc.getElementsByTagName("parsererror").length || doc.documentElement.localName === "parsererror") { return null; }
    return doc;
  }
  function els(doc) { return doc.getElementsByTagNameNS("*", "*"); }
  function attr(el, local) { for (var i = 0; i < el.attributes.length; i++) { if (el.attributes[i].localName === local) { return el.attributes[i].value; } } return null; }
  var FN_BAD = /(^|[^A-Za-z0-9_.])(_xlfn\.|_xll\.|COM\.MICROSOFT\.)?(WEBSERVICE|FILTERXML|CALL|REGISTER|REGISTER\.ID|RTD|EXEC|EVALUATE|DDE|DDEAUTO|IMAGE|STOCKHISTORY|WEBQUERY)\s*\(/i;
  function badFormula(f) {
    f = String(f || "");
    var g = f.replace(/HYPERLINK\s*\(\s*"https:\/\/[^"\s]*"/gi, "HYPERLINK(\"\"");
    if (FN_BAD.test(f) || /\[\d+\]/.test(f) || f.indexOf("|") >= 0 || /(file|https?|ftp|smb):/i.test(g) || /\\\\[^\\]/.test(f) || /'[^']*\[[^\]]+\][^']*'!/.test(f)) { return true; }
    var re = /(^|[^A-Za-z0-9_.])HYPERLINK\s*\(/gi, m;
    while ((m = re.exec(f))) { var rest = f.slice(m.index + m[0].length).replace(/^\s+/, ""), q = /^"((?:[^"]|"")*)"/.exec(rest); if (!q || !https(q[1].replace(/""/g, "\""))) { return true; } }
    return false;
  }
  var FIELD_OK = /^(PAGE|NUMPAGES|SECTIONPAGES|SECTION|DATE|TIME|CREATEDATE|SAVEDATE|PRINTDATE|EDITTIME|TOC|TC|TOA|TA|INDEX|XE|REF|PAGEREF|NOTEREF|SEQ|STYLEREF|HYPERLINK|AUTHOR|TITLE|SUBJECT|KEYWORDS|COMMENTS|LASTSAVEDBY|NUMWORDS|NUMCHARS|DOCPROPERTY|BIBLIOGRAPHY|CITATION|LISTNUM|SYMBOL|EQ|ADVANCE|AUTONUM|AUTONUMLGL|AUTONUMOUT|=)$/;
  function badField(instr) {
    var t = String(instr || "").replace(/[\u0000- \u00a0]+/g, " ").trim();
    if (!t || String(instr).indexOf("\u0001") >= 0) { return "extlink"; }
    var kw = /^(=|[A-Za-z]+)/.exec(t); kw = kw ? kw[1].toUpperCase() : "";
    if (!FIELD_OK.test(kw)) { return "extlink"; }
    if (kw === "HYPERLINK") {
      var a = t.slice(9).trim();
      if (/^\\l(\s|$)/i.test(a)) { return null; }
      var q = /^"([^"]*)"/.exec(a) || /^(\S+)/.exec(a);
      if (!q || !https(q[1])) { return "link"; }
    }
    if (kw === "=" && badFormula(t.slice(1))) { return "extlink"; }
    if (kw !== "HYPERLINK" && (/"\s*([a-z][a-z0-9+.\-]*:\/\/|(file|mailto|javascript|vbscript|data|ftp|smb):)/i.test(t) || /\\\\\\\\|\/\/[^\s"]/.test(t))) { return "extlink"; }
    return null;
  }
  function wordFields(doc) {
    var all = els(doc), stack = [], out = [];
    for (var i = 0; i < all.length; i++) {
      var e = all[i], ln = e.localName;
      if (ln === "fldSimple") { out.push(attr(e, "instr") || ""); }
      else if (ln === "fldChar") {
        var ty = attr(e, "fldCharType");
        if (ty === "begin") { if (stack.length && !stack[stack.length - 1].done) { stack[stack.length - 1].t += "\u0001"; } stack.push({ t: "", done: false }); }
        else if (ty === "separate") { var top0 = stack[stack.length - 1]; if (top0 && !top0.done) { top0.done = true; out.push(top0.t); } }
        else if (ty === "end") { var top = stack.pop(); if (top && !top.done) { out.push(top.t); } }
      }
      else if (ln === "instrText" || ln === "delInstrText") { var cur = stack[stack.length - 1]; if (cur && !cur.done) { cur.t += e.textContent; } else { out.push(e.textContent); } }
    }
    stack.forEach(function (x) { if (!x.done) { out.push(x.t); } });
    return out;
  }
  var FIELD_WORDS = /(^|[^A-Za-z])(INCLUDEPICTURE|INCLUDETEXT|INCLUDE|DDEAUTO|DDE|LINK|IMPORT|QUOTE|MACROBUTTON|DATABASE|MERGEFIELD|HYPERLINK)(?![A-Za-z])/;
  var CT_OK = [/^application\/xml$/i, /^text\/xml$/i,
    /^application\/vnd\.openxmlformats-package\.(relationships|core-properties)\+xml$/i,
    /^application\/vnd\.openxmlformats-officedocument\.(wordprocessingml|spreadsheetml|presentationml|drawingml|drawing|theme|themeOverride|extended-properties|custom-properties|customXmlProperties)(\.[A-Za-z0-9\-]+)*\+xml$/i,
    /^application\/vnd\.openxmlformats-officedocument\.(vmlDrawing|obfuscatedFont)$/i,
    /^application\/vnd\.ms-(word|excel|powerpoint|office)\.[A-Za-z0-9.\-]+\+xml$/i,
    /^application\/(x-fontdata|x-font-ttf|x-font-otf|font-sfnt|vnd\.ms-fontobject)$/i, /^font\/(ttf|otf|sfnt)$/i,
    /^image\/(png|jpeg|jpg|gif|bmp|tiff|x-emf|x-wmf|emf|wmf|x-png|pjpeg|x-icon|vnd\.ms-photo)$/i];
  var CT_BAD = /macro|vba|activex|oleobject|officedocument\.package|control|dialogsheet|externallink|connections|querytable|webextension|customui|toolbars|keymap|sheet\.binary|template|addin|svg|video|audio|media/i;
  var PART_BAD = /(^|\/)(macrosheets|intlMacrosheets|dialogsheets|externalLinks|embeddings|activeX|ctrlProps|queryTables|customUI|customUI14|webextensions)\/|(^|\/)connections\.xml$|vbaProject|vbaData|oleObject/i;
  var REL_BAD = /\/(attachedTemplate|frame|externalLink|externalLinkPath|externalLinkLong|oleObject|package|control|subDocument|aFChunk|vbaProject|wordVbaData|vbaProjectSignature|activeXControl|activeXControlBinary|ctrlProp|mailMergeSource|mailMergeHeaderSource|recipientData|dataSource|attachedToolbars|keyMapCustomizations|webextension|webextensiontaskpanes|extensibility|connections|queryTable|xlMacrosheet|xlIntlMacrosheet|dialogsheet|video|audio|media)$/i;
  var RELNS = "http://schemas.openxmlformats.org/package/2006/relationships", CTNS = "http://schemas.openxmlformats.org/package/2006/content-types";
  function ctErr(ty) { return /macro|vba|dialogsheet|toolbars|keymap|customui|addin|template/i.test(ty) ? "macro" : /svg/i.test(ty) ? "svgin" : /external|connection|query|webext/i.test(ty) ? "extlink" : "embed"; }
  var RNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  function isPrinter(n, ct) { return /(^|\/)printerSettings[^\/]*$/i.test(n) || /printerSettings$/i.test(ct || ""); }
  function ser(doc) { var t = new XMLSerializer().serializeToString(doc); return /^<\?xml/.test(t) ? t : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + t; }
  async function stripPrinter(zip, names, ctDoc, gone) {
    var set = {}; gone.forEach(function (n) { set[n] = 1; zip.remove(n); });
    for (var i = 0; i < names.length; i++) {
      var n = names[i]; if (set[n] || !/\.rels$/i.test(n)) { continue; }
      var doc = xml(await bytesOf(zip, n)); if (!doc) { continue; }
      var rels = doc.getElementsByTagNameNS(RELNS, "Relationship"), ids = [];
      for (var r = rels.length - 1; r >= 0; r--) {
        var rl = rels[r], tg = resolvePart(n, rl.getAttribute("Target") || "");
        if (!/^external$/i.test(rl.getAttribute("TargetMode") || "") && (/printerSettings\s*$/i.test(rl.getAttribute("Type") || "") || (tg && set[tg]))) { ids.push(rl.getAttribute("Id")); rl.parentNode.removeChild(rl); }
      }
      if (!ids.length) { continue; }
      zip.file(n, ser(doc));
      var src = n.replace(/(^|\/)_rels\/([^\/]+)\.rels$/, "$1$2");
      if (src !== n && zip.files[src] && !zip.files[src].dir) {
        var sd = xml(await bytesOf(zip, src)); if (!sd) { continue; }
        var all = els(sd), ch = false;
        for (var k = 0; k < all.length; k++) { for (var a = all[k].attributes.length - 1; a >= 0; a--) { var at = all[k].attributes[a]; if (at.namespaceURI === RNS && ids.indexOf(at.value) >= 0) { all[k].removeAttributeNode(at); ch = true; } } }
        if (ch) { zip.file(src, ser(sd)); }
      }
    }
    var left = Object.keys(zip.files).filter(function (x) { return !zip.files[x].dir; }), ce = els(ctDoc);
    for (var c = ce.length - 1; c >= 0; c--) {
      var e = ce[c]; if (e === ctDoc.documentElement) { continue; }
      var ty = attr(e, "ContentType") || "", pn = String(attr(e, "PartName") || "").replace(/^\//, ""), ex = String(attr(e, "Extension") || "").toLowerCase();
      if (e.localName === "Override" && set[pn]) { e.parentNode.removeChild(e); }
      else if (e.localName === "Default" && /printerSettings$/i.test(ty) && !left.some(function (x) { return x.toLowerCase().slice(-ex.length - 1) === "." + ex; })) { e.parentNode.removeChild(e); }
    }
    zip.file("[Content_Types].xml", ser(ctDoc));
    return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  }
  S.ooxml = async function (blob, again) {
    var t0 = Date.now();
    var z = await readZip(blob); if (z.err) { return { err: z.err }; }
    var zip = z.zip, names = z.names, ext = null;
    if (names.indexOf("[Content_Types].xml") < 0) { return { err: "type" }; }
    if (names.indexOf("word/document.xml") >= 0) { ext = "docx"; } else if (names.indexOf("xl/workbook.xml") >= 0) { ext = "xlsx"; } else if (names.indexOf("ppt/presentation.xml") >= 0) { ext = "pptx"; } else { return { err: "type" }; }
    var ctDoc = xml(await bytesOf(zip, "[Content_Types].xml"));
    if (!ctDoc || ctDoc.documentElement.namespaceURI !== CTNS || ctDoc.documentElement.localName !== "Types") { return { err: "xmlbad" }; }
    var defs = {}, over = {}, ce = els(ctDoc);
    for (var c = 0; c < ce.length; c++) {
      var e = ce[c], ty = attr(e, "ContentType") || "";
      if (e === ctDoc.documentElement) { continue; }
      if (e.namespaceURI !== CTNS || (e.localName !== "Default" && e.localName !== "Override")) { return { err: "xmlbad" }; }
      if (e.localName === "Default") { defs[String(attr(e, "Extension") || "").toLowerCase()] = ty; } else { over[String(attr(e, "PartName") || "").toLowerCase()] = ty; }
    }
    var ctOf = function (n) { var em = /\.([^.\/]+)$/.exec(n); return over["/" + n.toLowerCase()] || (em ? defs[em[1].toLowerCase()] : null); };
    var gone = names.filter(function (n) { return isPrinter(n, ctOf(n)); });
    if (gone.length) {
      if (again) { return { err: "embed" }; }
      var clean = await stripPrinter(zip, names, ctDoc, gone), r2 = await S.ooxml(clean, true);
      if (r2.err) { return r2; }
      r2.blob = clean; r2.stripped = gone.length; return r2;
    }
    for (c = 0; c < ce.length; c++) {
      e = ce[c]; ty = attr(e, "ContentType") || "";
      if (e === ctDoc.documentElement || /^application\/vnd\.openxmlformats-officedocument\.(spreadsheetml|presentationml|wordprocessingml)\.printerSettings$/i.test(ty)) { continue; }
      if (CT_BAD.test(ty)) { return { err: ctErr(ty) }; }
      if (!CT_OK.some(function (r) { return r.test(ty); })) { return { err: "embed" }; }
    }
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (/\.svgz?$/i.test(n)) { return { err: "svgin" }; }
      if (PART_BAD.test(n)) { return { err: /vba|macrosheets|dialogsheets|customUI/i.test(n) ? "macro" : /externalLinks|connections|queryTables|webext/i.test(n) ? "extlink" : "embed" }; }
      if (n === "[Content_Types].xml") { continue; }
      var em = /\.([^.\/]+)$/.exec(n), ct = over["/" + n.toLowerCase()] || (em ? defs[em[1].toLowerCase()] : null);
      if (!ct) { return { err: "embed" }; }
      var b = await bytesOf(zip, n); if (!b) { return { err: "zipbad" }; }
      if (Date.now() - t0 > S.limits.docMs) { return { err: "docslow" }; }
      var sg = sig(b); if (sg) { return { err: sg }; }
      if (/^(image|font)\/|fontdata|font-|fontobject|obfuscatedFont/i.test(ct)) {
        if (/^image\//i.test(ct) && /^\s*</.test(latin1(b, 0, Math.min(b.length, 256)).replace(/^\ufeff|^ï»¿/, ""))) { return { err: "svgin" }; }
        continue;
      }
      var doc = xml(b); if (!doc) { return { err: "xmlbad" }; }
      var root = doc.documentElement;
      if (root.namespaceURI === "http://www.w3.org/2000/svg" || doc.getElementsByTagNameNS("http://www.w3.org/2000/svg", "*").length) { return { err: "svgin" }; }
      if (/\.rels$/i.test(n)) {
        if (root.namespaceURI !== RELNS || root.localName !== "Relationships") { return { err: "xmlbad" }; }
        var re = els(doc), rid = {};
        for (var r = 0; r < re.length; r++) {
          var rl = re[r]; if (rl === root) { continue; }
          if (rl.localName !== "Relationship" || rl.namespaceURI !== RELNS) { return { err: "xmlbad" }; }
          var rty = rl.getAttribute("Type") || "", tg = rl.getAttribute("Target") || "", mode = rl.getAttribute("TargetMode") || "";
          if (rid[rl.getAttribute("Id")]) { return { err: "xmlbad" }; } rid[rl.getAttribute("Id")] = 1;
          if (REL_BAD.test(rty)) { return { err: /vba|Macrosheet|dialogsheet|extensibility|toolbars|keyMap/i.test(rty) ? "macro" : /oleObject|package|control|activeX|subDocument|aFChunk|video|audio|media|printerSettings/i.test(rty) ? "embed" : "extlink" }; }
          if (/\.svgz?$/i.test(tg)) { return { err: "svgin" }; }
          if (mode && !/^(external|internal)$/i.test(mode)) { return { err: "xmlbad" }; }
          if (/^external$/i.test(mode) || !inPackage(n, tg)) {
            if (!/\/hyperlink$/i.test(rty)) { return { err: "extlink" }; }
            if (!https(tg)) { return { err: "link" }; }
          }
        }
        continue;
      }
      var all = els(doc);
      for (var k = 0; k < all.length; k++) {
        var el = all[k], ln = el.localName;
        if (/^(oleObj|OLEObject|oleObject|control|ocx|object|embed|objectEmbed|objectLink|webExtension|contentPart)$/.test(ln)) { return { err: "embed" }; }
        if (/^(subDoc|altChunk|ddeLink|oleLink|externalReference|externalBook|connection|queryTable|webPublishItem|attachedTemplate|frame)$/.test(ln)) { return { err: "extlink" }; }
        if ((ln === "f" || ln === "formula" || ln === "formula1" || ln === "formula2" || ln === "definedName") && el.namespaceURI !== "urn:schemas-microsoft-com:vml" && badFormula(el.textContent)) { return { err: "extlink" }; }
        for (var ai = 0; ai < el.attributes.length; ai++) {
          var at = el.attributes[ai], al = at.localName, av = at.value;
          if (/^(href|src|imagedata|link|codebase|data|lnk)$/.test(al) && av && !internalRef(av) && !(al === "href" && https(av))) { return { err: /^https?:/i.test(av) || al !== "href" ? "extlink" : "link" }; }
          if (/^(href|src)$/.test(al) && /\.svgz?(\?|#|$)/i.test(av)) { return { err: "svgin" }; }
          if (al === "action" && /^(ppaction:\/\/(program|macro|ole)|macro:)/i.test(av.trim())) { return { err: "macro" }; }
        }
      }
      if (/^docProps\/custom\.xml$/i.test(n) && FIELD_WORDS.test(root.textContent)) { return { err: "extlink" }; }
      var dv = doc.getElementsByTagNameNS("*", "docVar");
      for (var q0 = 0; q0 < dv.length; q0++) { if (FIELD_WORDS.test(attr(dv[q0], "val") || "")) { return { err: "extlink" }; } }
      if (ext === "docx") { var fs = wordFields(doc); for (var q = 0; q < fs.length; q++) { var fb = badField(fs[q]); if (fb) { return { err: fb }; } } }
    }
    return { ext: ext };
  };

  var XLINK = "http://www.w3.org/1999/xlink", ODF_TEXT = "urn:oasis:names:tc:opendocument:xmlns:text:1.0", ODF_DRAW = "urn:oasis:names:tc:opendocument:xmlns:drawing:1.0",
    ODF_OFFICE = "urn:oasis:names:tc:opendocument:xmlns:office:1.0", ODF_SCRIPT = "urn:oasis:names:tc:opendocument:xmlns:script:1.0", ODF_PRES = "urn:oasis:names:tc:opendocument:xmlns:presentation:1.0", ODF_FORM = "urn:oasis:names:tc:opendocument:xmlns:form:1.0";
  var ODF_PART = /^(mimetype|layout-cache|content\.xml|styles\.xml|meta\.xml|settings\.xml|manifest\.rdf|META-INF\/[A-Za-z0-9_\-]+\.xml|Thumbnails\/thumbnail\.png|Pictures\/[A-Za-z0-9_\-.]+\.(png|jpe?g|gif|bmp|tiff?|svm|emf|wmf)|Configurations2\/[A-Za-z0-9_\-\/]+\.xml)$/;
  S.odf = async function (blob) {
    var t0 = Date.now();
    var z = await readZip(blob); if (z.err) { return { err: z.err }; }
    var zip = z.zip, names = z.names;
    if (names.indexOf("mimetype") < 0) { return { err: "type" }; }
    var mb = await bytesOf(zip, "mimetype"), mime = mb ? latin1(mb).trim() : "";
    var ext = { "application/vnd.oasis.opendocument.text": "odt", "application/vnd.oasis.opendocument.spreadsheet": "ods", "application/vnd.oasis.opendocument.presentation": "odp" }[mime];
    if (!ext) { return { err: "type" }; }
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (/\.svgz?$/i.test(n)) { return { err: "svgin" }; }
      if (/^(Basic|Scripts|Configurations2)\//i.test(n)) { return { err: "macro" }; }
      if (/^(Obj|ObjectReplacements\/|Object \d+\/|media\/)/i.test(n)) { return { err: "embed" }; }
      if (!ODF_PART.test(n)) { return { err: /\.(exe|dll|bat|cmd|com|scr|msi|js|vbs|ps1|jar|html?|hta|sh|py|bas)$/i.test(n) ? "exec" : "embed" }; }
      if (n === "mimetype") { continue; }
      if (Date.now() - t0 > S.limits.docMs) { return { err: "docslow" }; }
      var b = await bytesOf(zip, n); if (!b) { return { err: "zipbad" }; }
      var sg = sig(b); if (sg) { return { err: sg }; }
      if (!/\.(xml|rdf)$/i.test(n)) {
        if (/^\s*</.test(latin1(b, 0, Math.min(b.length, 256)).replace(/^ï»¿/, ""))) { return { err: "svgin" }; }
        continue;
      }
      var doc = xml(b); if (!doc) { return { err: "xmlbad" }; }
      if (doc.getElementsByTagNameNS("http://www.w3.org/2000/svg", "svg").length || doc.documentElement.namespaceURI === "http://www.w3.org/2000/svg") { return { err: "svgin" }; }
      if (n === "META-INF/manifest.xml") {
        var fe = els(doc);
        for (var m = 0; m < fe.length; m++) {
          var mt = attr(fe[m], "media-type") || "", fp = attr(fe[m], "full-path") || "";
          if (/svg/i.test(mt) || /\.svgz?$/i.test(fp)) { return { err: "svgin" }; }
          if (/basic|script|java|x-ole|objectreplacement|vnd\.sun\.star\.(oleobject|script)/i.test(mt)) { return { err: /basic|script/i.test(mt) ? "macro" : "embed" }; }
          if (attr(fe[m], "algorithm-name") || fe[m].localName === "encryption-data") { return { err: "zipbad" }; }
        }
        continue;
      }
      var all = els(doc);
      for (var k = 0; k < all.length; k++) {
        var el = all[k], ln = el.localName, ns = el.namespaceURI;
        if (ln === "script" || ln === "scripts" && el.children.length) { return { err: "macro" }; }
        if (ns === ODF_FORM && ln === "connection-resource") { return { err: "extlink" }; }
        if (ns === ODF_OFFICE && (ln === "scripts" || ln === "event-listeners") && el.children.length) { return { err: "macro" }; }
        if (ns === ODF_SCRIPT || (ns === ODF_PRES && ln === "event-listener")) { return { err: "macro" }; }
        if (ns === ODF_DRAW && /^(object|object-ole|applet|plugin|floating-frame)$/.test(ln)) { return { err: "embed" }; }
        if (/^dde-(source|connection|connection-decl|link)$/.test(ln) || /^(table-source|section-source|cell-range-source|database-range|database-source-sql|database-source-table|database-source-query|database-display|database-row-select|database-next|database-name|database-row-number|filter-source)$/.test(ln) && !(ln === "database-range" && !el.children.length)) { return { err: "extlink" }; }
        if (ln === "dde-connection-decls" && el.children.length) { return { err: "extlink" }; }
        for (var ai = 0; ai < el.attributes.length; ai++) {
          var at = el.attributes[ai], al = at.localName, av = at.value;
          if (at.namespaceURI === ODF_SCRIPT || /^\s*(vnd\.sun\.star\.(script|basic|uno)|macro|basic|javascript|vbscript)\s*:/i.test(av)) { return { err: "macro" }; }
          if (at.namespaceURI === ODF_FORM && /^(datasource|command|command-type|list-source|list-source-type|data-field|target-frame|escape-processing|filter|order|ignore-result|master-fields|detail-fields|allow-deletes|allow-inserts|allow-updates|apply-filter|navigation-mode|tab-cycle)$/.test(al) && !(al === "list-source-type" && av === "value-list")) { return { err: "extlink" }; }
          if (at.namespaceURI === XLINK && al === "href") {
            var href = av.trim(), anchor = ln === "a" && (ns === ODF_TEXT || ns === ODF_DRAW);
            if (href === "" || href[0] === "#") { continue; }
            if (/\.svgz?(\?|#|$)/i.test(href)) { return { err: "svgin" }; }
            if (internalRef(href)) { if (/^(\.\/)?(Object|Obj|media\/)/i.test(href)) { return { err: "embed" }; } continue; }
            if (anchor && https(href)) { continue; }
            return { err: anchor ? "link" : "extlink" };
          }
          if (al === "formula" && badFormula(av)) { return { err: "extlink" }; }
          if (/^(href|src|link)$/.test(al) && at.namespaceURI !== XLINK && av && !internalRef(av)) { return { err: "extlink" }; }
          if (ns === ODF_OFFICE && /^(event-listener)$/.test(ln)) { return { err: "macro" }; }
        }
      }
    }
    return { ext: ext };
  };
})();
