(function () {
  "use strict";
  var CS = window.CS;
  var TARGET = 1600, MAX_SCALE = 3;

  function friendly(msg) { var e = new Error(msg); e.friendly = msg; return e; }

  function itemSize(it) { var t = it.transform || []; return Math.abs(it.height || 0) || Math.hypot(t[2] || 0, t[3] || 0) || 0; }
  CS.pdfTitleLines = function (items) {
    var lines = [], cur = null;
    (items || []).forEach(function (it) {
      var str = String(it.str || "");
      if (str.trim() && !cur) { cur = { s: "", size: 0, y: it.transform ? it.transform[5] : 0 }; }
      if (cur) { cur.s += str + (it.hasEOL ? "" : " "); if (str.trim()) { cur.size = Math.max(cur.size, itemSize(it)); } }
      if (it.hasEOL && cur) { lines.push(cur); cur = null; }
    });
    if (cur) { lines.push(cur); }
    lines.forEach(function (l) { l.s = l.s.replace(/\s+/g, " ").trim(); });
    lines = lines.filter(function (l) { return l.s; });
    if (!lines.length) { return ""; }
    var out = lines[0].s, prev = lines[0], sz0 = lines[0].size;
    if (!sz0) { return out; }
    function mode(arr) { var freq = {}, best = 0, k0 = 0; arr.forEach(function (l) { var k = Math.round(l.size * 2) / 2; freq[k] = (freq[k] || 0) + l.s.length; if (freq[k] > best) { best = freq[k]; k0 = k; } }); return k0; }
    var body = mode(lines.slice(3)) || mode(lines.slice(1, 3).filter(function (l) { return Math.abs(l.size - sz0) > sz0 * 0.15; }));
    if (body ? sz0 < body * 1.2 : lines.length !== 2) { return out; }
    for (var i = 1; i < lines.length && i < 3; i++) {
      var l = lines[i], sz = prev.size;
      if (!l.size || Math.abs(l.size - sz) > sz * 0.15) { break; }
      var gap = prev.y - l.y;
      if (!(gap > 0 && gap <= sz * 1.5)) { break; }
      if (/[.!?…]$/.test(out)) { break; }
      var join = /\p{L}-$/u.test(out) && /^\p{Ll}/u.test(l.s) ? out.slice(0, -1) + l.s : out + " " + l.s;
      if (join.length > 120) { break; }
      out = join; prev = l;
    }
    return out;
  };

  CS.importPdf = async function (buf, onProgress) {
    if (!window.pdfjsLib) { throw friendly("El lector de PDF aún se está cargando. Espera un segundo y vuelve a intentarlo."); }
    var pdf = null;
    try {
      pdf = await window.pdfjsLib.getDocument({
        data: new Uint8Array(buf),
        isEvalSupported: false,
        enableXfa: false,
        disableAutoFetch: true,
        disableStream: true
      }).promise;
    } catch (e) {
      if (e && e.name === "PasswordException") { throw friendly("Este PDF está protegido con contraseña. Quita la protección y vuelve a intentarlo."); }
      throw friendly("El PDF está dañado o no es válido.");
    }
    try {
      var n = pdf.numPages;
      if (n > CS.LIMITS.PAGES) { throw friendly("El PDF tiene " + n + " páginas. El máximo es " + CS.LIMITS.PAGES + "."); }
      var first = (await pdf.getPage(1)).getViewport({ scale: 1 });
      var W = CS.LIMITS.W, H = Math.round(W * first.height / first.width);
      H = CS.clamp(H, 200, 2400);
      var project = CS.newProject({ w: W, h: H }), titleHint = "";
      for (var p = 1; p <= n; p++) {
        onProgress((p - 1) / n, "Convirtiendo página " + p + " de " + n + "…");
        var page = await pdf.getPage(p);
        var base = page.getViewport({ scale: 1 });
        var scale = Math.min(MAX_SCALE, TARGET / Math.max(base.width, base.height * 0.75));
        var vp = page.getViewport({ scale: scale });
        var canvas = document.createElement("canvas");
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        var ctx = canvas.getContext("2d", { alpha: false });
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp, annotationMode: window.pdfjsLib.AnnotationMode.ENABLE }).promise;
        var enc = await CS.Render.encode(canvas);
        canvas.width = canvas.height = 0;
        if (!enc.blob) { throw friendly("No se pudo convertir la página " + p + "."); }
        var assetId = await CS.addAsset(enc.blob, null, { trusted: true });
        if (!assetId) { throw friendly("No se pudo convertir la página " + p + "."); }
        var text = "";
        try {
          var tc = await page.getTextContent();
          if (p === 1) { titleHint = CS.pdfTitleLines(tc.items); }
          text = tc.items.map(function (it) { return (it.str || "") + (it.hasEOL ? "\n" : " "); }).join("")
            .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
        } catch (e) { text = ""; }
        var slide = CS.newContentSlide("#ffffff");
        slide.bg = { color: "#ffffff", asset: assetId, fit: "contain" };
        slide.alt = text.slice(0, 5000);
        slide.imp = true;
        if (CS.A11y) { CS.A11y.applyDetected(slide, await CS.A11y.detectPdf(page)); }
        project.slides.push(slide);
        page.cleanup();
      }
      onProgress(1, "Listo: " + n + (n === 1 ? " página." : " páginas."));
      var warnings = [];
      if (project.slides.every(function (s) { return !s.alt; })) {
        warnings.push("Este PDF no tiene texto seleccionable (parece escaneado). El curso funcionará, pero conviene escribir un texto alternativo en cada diapositiva para los lectores de pantalla.");
      }
      return { project: project, warnings: warnings, title: titleHint };
    } finally {
      try { pdf.destroy(); } catch (e) {}
    }
  };
})();
