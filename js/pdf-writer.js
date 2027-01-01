(function () {
  "use strict";
  var CS = window.CS;
  var enc = new TextEncoder();

  function pdfString(s) {
    var hex = "FEFF";
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); hex += (c < 16 ? "000" : c < 256 ? "00" : c < 4096 ? "0" : "") + c.toString(16).toUpperCase(); }
    return "<" + hex + ">";
  }
  function winAnsi(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c === 40 || c === 41 || c === 92) { out += "\\" + s.charAt(i); }
      else if (c >= 32 && c < 127) { out += s.charAt(i); }
      else if (c >= 160 && c <= 255) { out += "\\" + c.toString(8).padStart(3, "0"); }
      else if (c === 8226) { out += "\\225"; }
      else if (c === 8211 || c === 8212) { out += "-"; }
      else if (c === 8216 || c === 8217) { out += "'"; }
      else if (c === 8220 || c === 8221) { out += "\\042"; }
      else { out += " "; }
    }
    return out;
  }

  function encaja(text, w, h) {
    var src = String(text || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean), s = 10, out;
    for (;;) {
      var max = Math.max(20, Math.floor(w / (s * 0.56))); out = [];
      src.forEach(function (l) {
        while (l.length > max) { var c = l.lastIndexOf(" ", max); if (c < max / 2) { c = max; } out.push(l.slice(0, c)); l = l.slice(c).trim(); }
        if (l) { out.push(l); }
      });
      if (out.length * s * 1.2 <= h || s <= 1) { return { l: out, s: s }; } s = Math.max(1, s - 0.5);
    }
  }

  function pdfUri(u) {
    if (!/^https?:\/\//i.test(u || "") || u.length > 2000) { return null; }
    var a;
    try { a = encodeURI(decodeURI(u)); } catch (e) { return null; }
    return "(" + a.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)") + ")";
  }

  CS.buildPdf = function (pages, pageW, pageH, title) {
    var chunks = [], offsets = [], pos = 0;
    function push(x) { var b = typeof x === "string" ? enc.encode(x) : x; chunks.push(b); pos += b.length; }
    var nObj = 0;
    function obj(body) { nObj++; offsets[nObj] = pos; push(nObj + " 0 obj\n"); body(); push("\nendobj\n"); return nObj; }
    push("%PDF-1.4\n%âãÏÓ\n");
    var annBase = 5 + pages.length * 3, annIds = [];
    pages.forEach(function (p) {
      var ids = [];
      (p.links || []).slice(0, 100).forEach(function (l) { if (pdfUri(l.url)) { ids.push(annBase++); } });
      annIds.push(ids);
    });
    var kidsRefs = pages.map(function (p, i) { return (5 + i * 3) + " 0 R"; }).join(" ");
    obj(function () { push("<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >> >>"); });
    obj(function () { push("<< /Type /Pages /Count " + pages.length + " /Kids [" + kidsRefs + "] >>"); });
    obj(function () { push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"); });
    obj(function () { push("<< /Title " + pdfString(title || "Curso") + " /Producer (Lienzoo) /Creator (lienzoo.app) >>"); });
    pages.forEach(function (p, i) {
      var pageId = 5 + i * 3, imgId = pageId + 1, contId = pageId + 2;
      obj(function () {
        push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageW.toFixed(2) + " " + pageH.toFixed(2) + "] " +
          "/Resources << /XObject << /Im0 " + imgId + " 0 R >> /Font << /F1 3 0 R >> >> /Contents " + contId + " 0 R" +
          (annIds[i].length ? " /Annots [" + annIds[i].map(function (n) { return n + " 0 R"; }).join(" ") + "]" : "") + " >>");
      });
      obj(function () {
        push("<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.jpeg.length + " >>\nstream\n");
        push(p.jpeg);
        push("\nendstream");
      });
      var stream = "q " + pageW.toFixed(2) + " 0 0 " + pageH.toFixed(2) + " 0 0 cm /Im0 Do Q\n";
      var tx = encaja(p.text, pageW - 40, pageH - 34), lines = tx.l;
      if (lines.length) {
        stream += "BT 3 Tr /F1 " + tx.s + " Tf " + (tx.s * 1.2).toFixed(2) + " TL " + 20 + " " + (pageH - 24).toFixed(2) + " Td\n";
        lines.forEach(function (l) { stream += "(" + winAnsi(l) + ") Tj T*\n"; });
        stream += "ET\n";
      }
      var sb = enc.encode(stream);
      obj(function () { push("<< /Length " + sb.length + " >>\nstream\n"); push(sb); push("\nendstream"); });
    });
    pages.forEach(function (p) {
      (p.links || []).slice(0, 100).forEach(function (l) {
        var uri = pdfUri(l.url);
        if (!uri) { return; }
        var x1 = l.x * pageW, y2 = pageH - l.y * pageH, x2 = (l.x + l.w) * pageW, y1 = pageH - (l.y + l.h) * pageH;
        obj(function () { push("<< /Type /Annot /Subtype /Link /Rect [" + [x1, y1, x2, y2].map(function (v) { return v.toFixed(2); }).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI " + uri + " >> >>"); });
      });
    });
    var xref = pos;
    push("xref\n0 " + (nObj + 1) + "\n0000000000 65535 f \n");
    for (var k = 1; k <= nObj; k++) { push(String(offsets[k]).padStart(10, "0") + " 00000 n \n"); }
    push("trailer\n<< /Size " + (nObj + 1) + " /Root 1 0 R /Info 4 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
    return new Blob(chunks, { type: "application/pdf" });
  };
})();
