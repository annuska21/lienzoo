(function () {
  "use strict";
  var CS = window.CS;
  var R = CS.Render = {};

  function rgba(hex, a) {
    var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16);
    return "rgba(" + r + "," + g + "," + b + "," + (a == null ? 1 : a) + ")";
  }
  R.rgba = rgba;

  function fontOf(run, s, scaleF) {
    return (run.italic ? "italic " : "") + (run.bold ? "700 " : "400 ") + Math.max(1, run.size * s * scaleF).toFixed(2) + "px " + CS.fontStack(run.font);
  }

  function pathGeom(ctx, geom, w, h, radius) {
    ctx.beginPath();
    switch (geom) {
      case "ellipse":
        ctx.ellipse(w / 2, h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); break;
      case "round":
        var r = Math.min(Math.abs(w), Math.abs(h)) * CS.clamp(radius == null ? 0.12 : radius, 0, 0.5);
        if (ctx.roundRect) { ctx.roundRect(0, 0, w, h, r); } else { ctx.rect(0, 0, w, h); }
        break;
      case "triangle":
        ctx.moveTo(w / 2, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); break;
      case "rtTriangle":
        ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); break;
      case "diamond":
        ctx.moveTo(w / 2, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w / 2, h); ctx.lineTo(0, h / 2); ctx.closePath(); break;
      case "homePlate":
        var t = Math.min(w * 0.3, h / 2);
        ctx.moveTo(0, 0); ctx.lineTo(w - t, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w - t, h); ctx.lineTo(0, h); ctx.closePath(); break;
      case "chevron":
        var c = Math.min(w * 0.3, h / 2);
        ctx.moveTo(0, 0); ctx.lineTo(w - c, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w - c, h); ctx.lineTo(0, h); ctx.lineTo(c, h / 2); ctx.closePath(); break;
      case "line":
        ctx.moveTo(0, 0); ctx.lineTo(w, h); break;
      default:
        ctx.rect(0, 0, w, h);
    }
  }

  function applyFill(ctx, fill, w, h) {
    if (!fill) { return false; }
    if (fill.type === "grad" && fill.stops && fill.stops.length) {
      var a = (fill.angle || 0) * Math.PI / 180, cx = w / 2, cy = h / 2;
      var len = Math.abs(w * Math.cos(a)) / 2 + Math.abs(h * Math.sin(a)) / 2;
      var g = ctx.createLinearGradient(cx - Math.cos(a) * len, cy - Math.sin(a) * len, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      fill.stops.forEach(function (st) { g.addColorStop(CS.clamp(st.pos, 0, 1), rgba(st.color, st.alpha)); });
      ctx.fillStyle = g;
      return true;
    }
    if (fill.color) { ctx.fillStyle = rgba(fill.color, fill.alpha); return true; }
    return false;
  }

  R.paragraphs = function (el) {
    if (el.paras && el.paras.length) { return el.paras; }
    var st = el.style || CS.textStyle();
    var rt = CS.rtOf ? CS.rtOf(el, "text", 10000) : null;
    if (rt) {
      var f = el.fill, under = f && f.type === "solid" && f.color && (f.alpha == null || f.alpha >= 0.5) ? f.color : (R.rtBg || "#ffffff");
      var cols = CS.rtColors(R.rtTheme || (CS.cleanTheme ? CS.cleanTheme(null) : { primary: "#1a73c9", secondary: "#c7d129", text: "#141414" }), under, st.color);
      var olN = 0, prev = null;
      return rt.map(function (b) {
        var list = b.k !== "p"; b = { k: b.k, r: b.r, gap: prev !== null && b.k !== prev }; olN = b.k === "ol" ? (prev === "ol" ? olN + 1 : 1) : 0; prev = b.k;
        var p = { align: st.align, runs: b.r.map(function (r) {
          return { text: r.t, font: st.font, size: r.s || st.size, color: r.c ? cols[r.c] || st.color : (r.href ? cols.primary : st.color), bold: !!(r.b || st.bold), italic: !!(r.i || st.italic), underline: !!r.u, link: r.href || undefined };
        }) };
        if (list) { p.bullet = b.k === "ul" ? "\u2022" : olN + "."; p.indent = Math.round(st.size * 1.2); }
        if (b.gap) { p.spcBef = Math.round(st.size * 0.6); }
        return p;
      });
    }
    return String(el.text || "").split("\n").map(function (line) {
      return { align: st.align, runs: [{ text: line, font: st.font, size: st.size, color: st.color, bold: st.bold, italic: st.italic }] };
    });
  };

  R.layoutText = function (ctx, el, s) {
    var paras = R.paragraphs(el);
    var st = el.style || CS.textStyle();
    var ins = el.inset || { l: 0, t: 0, r: 0, b: 0 };
    var fscale = el.fontScale || 1;
    var boxW = el.w * s, innerW = Math.max(4, (el.w - ins.l - ins.r) * s);
    var wrap = el.wrap !== false;
    var lines = [];
    paras.forEach(function (p, pi) {
      var indent = (p.indent || 0) * s;
      var avail = Math.max(4, innerW - indent);
      var lnSpc = p.lnSpc || 1;
      var runs = p.runs.length ? p.runs : [{ text: "", font: st.font, size: st.size, color: st.color }];
      var maxSize0 = 0;
      runs.forEach(function (r) { maxSize0 = Math.max(maxSize0, r.size); });
      var spcBef = (p.spcBef || 0) * s, spcAft = (p.spcAft || 0) * s;
      var tokens = [];
      if (p.bullet) { var br = runs[0]; tokens.push({ text: p.bullet + " ", run: { font: br.font, size: br.size, color: p.bulletColor || br.color, bold: br.bold, italic: false }, bullet: true }); }
      runs.forEach(function (r) {
        String(r.text).split(/(\n|[ \t]+)/).forEach(function (piece) {
          if (piece === "") { return; }
          if (piece === "\n") { tokens.push({ br: true, run: r }); return; }
          tokens.push({ text: piece.replace(/\t/g, "    "), run: r, space: /^[ \t]+$/.test(piece) });
        });
      });
      var cur = { segs: [], w: 0, maxSize: 0 }, first = true;
      function pushLine(force) {
        while (cur.segs.length && cur.segs[cur.segs.length - 1].space) { cur.w -= cur.segs[cur.segs.length - 1].w; cur.segs.pop(); }
        if (!cur.maxSize) { cur.maxSize = maxSize0; }
        cur.lh = cur.maxSize * 1.2 * lnSpc * s * fscale;
        cur.align = p.align || st.align;
        cur.indent = indent;
        cur.spcBef = first ? spcBef : 0;
        lines.push(cur);
        first = false;
        cur = { segs: [], w: 0, maxSize: 0 };
        return force;
      }
      tokens.forEach(function (t) {
        if (t.br) { pushLine(); return; }
        ctx.font = fontOf(t.run, s, fscale);
        var tw = ctx.measureText(t.text).width;
        if (t.space && !cur.segs.length) { return; }
        if (wrap && !t.space && cur.segs.length && cur.w + tw > avail + 0.5) { pushLine(); }
        if (wrap && !t.space && tw > avail) {
          var chunk = "";
          Array.from(t.text).forEach(function (ch) {
            var cw = ctx.measureText(chunk + ch).width;
            if (chunk && cur.w + cw > avail) {
              var w0 = ctx.measureText(chunk).width;
              cur.segs.push({ text: chunk, run: t.run, w: w0, font: ctx.font }); cur.w += w0; cur.maxSize = Math.max(cur.maxSize, t.run.size);
              pushLine(); ctx.font = fontOf(t.run, s, fscale); chunk = ch;
            } else { chunk += ch; }
          });
          if (chunk) { var w1 = ctx.measureText(chunk).width; cur.segs.push({ text: chunk, run: t.run, w: w1, font: ctx.font }); cur.w += w1; cur.maxSize = Math.max(cur.maxSize, t.run.size); }
          return;
        }
        cur.segs.push({ text: t.text, run: t.run, w: tw, font: ctx.font, space: t.space });
        cur.w += tw;
        cur.maxSize = Math.max(cur.maxSize, t.run.size);
      });
      pushLine();
      lines[lines.length - 1].spcAft = spcAft;
      lines[lines.length - 1].paraEnd = pi;
    });
    var total = 0;
    lines.forEach(function (l) { total += l.lh + (l.spcBef || 0) + (l.spcAft || 0); });
    var innerH = (el.h - ins.t - ins.b) * s;
    var y0 = ins.t * s;
    if (st.valign === "middle") { y0 += (innerH - total) / 2; }
    else if (st.valign === "bottom") { y0 += innerH - total; }
    var y = y0;
    lines.forEach(function (l) {
      y += l.spcBef || 0;
      l.top = y;
      var x0 = ins.l * s + l.indent;
      var avail = innerW - l.indent;
      if (!wrap) { avail = boxW - (ins.l + ins.r) * s - l.indent; }
      if (l.align === "center") { x0 += (avail - l.w) / 2; }
      else if (l.align === "right") { x0 += avail - l.w; }
      l.x = x0;
      y += l.lh + (l.spcAft || 0);
    });
    return { lines: lines, height: total };
  };

  function drawText(ctx, el, s) {
    var hasText = el.paras ? el.paras.some(function (p) { return p.runs.some(function (r) { return r.text; }); }) : !!el.text;
    if (!hasText) { return; }
    var lay = R.layoutText(ctx, el, s);
    var fscale = el.fontScale || 1;
    ctx.textBaseline = "alphabetic";
    lay.lines.forEach(function (l) {
      var maxPx = (l.maxSize || 0) * s * fscale;
      var base = l.top + (l.lh - maxPx * 1.2) / 2 + maxPx * 0.93;
      var x = l.x;
      l.segs.forEach(function (sg) {
        if (!sg.space) {
          ctx.font = sg.font;
          ctx.fillStyle = sg.run.color || "#141414";
          ctx.fillText(sg.text, x, base);
        }
        if (sg.run.link || sg.run.underline) {
          var th = Math.max(1, maxPx * 0.06); ctx.fillStyle = sg.run.color || "#141414";
          ctx.fillRect(x, base + th * 1.5, sg.w, th);
        }
        x += sg.w;
      });
    });
  }

  function drawImage(ctx, el, s) {
    var bmp = CS.image(el.asset);
    var w = el.w * s, h = el.h * s;
    if (!bmp) {
      ctx.fillStyle = "#ecebe4"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#b8b7ad"; ctx.lineWidth = Math.max(1, s); ctx.strokeRect(0, 0, w, h);
      return;
    }
    if (R.imgAdjusted(el)) { drawShaped(ctx, el, s, bmp, w, h); return; }
    var c = el.crop || { l: 0, t: 0, r: 0, b: 0 };
    var sx = bmp.width * c.l, sy = bmp.height * c.t;
    var sw = Math.max(1, bmp.width * (1 - c.l - c.r)), sh = Math.max(1, bmp.height * (1 - c.t - c.b));
    var dx = 0, dy = 0, dw = w, dh = h;
    if (el.fit === "contain" || el.fit === "cover") {
      var r = sw / sh, rb = w / h;
      if ((el.fit === "contain") === (r > rb)) { dh = w / r; dy = (h - dh) / 2; }
      else { dw = h * r; dx = (w - dw) / 2; }
    }
    ctx.save();
    if (el.fit === "cover" || (el.geom && el.geom !== "rect")) { pathGeom(ctx, el.geom || "rect", w, h, el.radius); ctx.clip(); }
    ctx.drawImage(bmp, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.restore();
  }

  R.IMG_SHAPES = ["round", "circle", "frame"];
  R.imgShape = function (el) { return el && R.IMG_SHAPES.indexOf(el.shape) >= 0 ? el.shape : null; };
  R.imgAdjusted = function (el) { return !!R.imgShape(el) || !!CS.cellFocus(el) || CS.cellZoom(el) > 1; };
  var cropCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function cropped(bmp, c) {
    if (!c || !(c.l || c.t || c.r || c.b)) { return bmp; }
    var key = [c.l, c.t, c.r, c.b].join(","), m = cropCache && cropCache.get(bmp);
    if (m && m.k === key) { return m.c; }
    var sx = bmp.width * c.l, sy = bmp.height * c.t, sw = Math.max(1, bmp.width * (1 - c.l - c.r)), sh = Math.max(1, bmp.height * (1 - c.t - c.b));
    var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(sw)); cv.height = Math.max(1, Math.round(sh));
    cv.getContext("2d").drawImage(bmp, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    if (cropCache) { cropCache.set(bmp, { k: key, c: cv }); }
    return cv;
  }
  R.rrPath = function (ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  R.imgRadius = function (s) { var r = R.rtTheme && typeof R.rtTheme.radius === "number" ? R.rtTheme.radius : 12; return (r > 0 ? r : 12) * s; };
  R.frameWidth = function (w, h, s) { return Math.max(4 * s, Math.min(20 * s, Math.min(w, h) * 0.045)); };
  function drawShaped(ctx, el, s, bmp, w, h) {
    var shape = R.imgShape(el), src = cropped(bmp, el.crop), box = { x: 0, y: 0, w: w, h: h };
    if (shape === "circle") { var d = Math.min(w, h); box = { x: (w - d) / 2, y: (h - d) / 2, w: d, h: d }; }
    if (shape === "frame") {
      var b = R.frameWidth(w, h, s);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = 14 * s; ctx.shadowOffsetY = 4 * s; ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); ctx.restore();
      ctx.save(); ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = Math.max(1, s); ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth); ctx.restore();
      box = { x: b, y: b, w: Math.max(1, w - 2 * b), h: Math.max(1, h - 2 * b) };
    }
    ctx.save();
    ctx.beginPath();
    if (shape === "circle") { ctx.arc(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, 0, Math.PI * 2); }
    else if (shape === "round") { R.rrPath(ctx, box.x, box.y, box.w, box.h, Math.min(R.imgRadius(s), box.w / 2, box.h / 2)); }
    else if (!shape && el.geom && el.geom !== "rect") { pathGeom(ctx, el.geom, w, h, el.radius); }
    else { ctx.rect(box.x, box.y, box.w, box.h); }
    ctx.clip();
    var fit = shape === "circle" ? "cover" : el.fit;
    if (fit === "contain" || fit === "cover") { CS.LayoutDraw.drawCellImage(ctx, src, box, { fit: fit, focus: el.focus, zoom: el.zoom }); }
    else {
      var f = CS.cellFocus(el) || { x: 0.5, y: 0.5 }, z = CS.cellZoom(el);
      if (z !== 1) { var ox = box.x + box.w * f.x, oy = box.y + box.h * f.y; ctx.translate(ox, oy); ctx.scale(z, z); ctx.translate(-ox, -oy); }
      ctx.drawImage(src, box.x, box.y, box.w, box.h);
    }
    ctx.restore();
  }

  var scratch = null;
  R.linkRects = function (el) {
    var out = [];
    if (el.kind === "video") { return out; }
    if (el.link) { out.push({ x: el.x, y: el.y, w: el.w, h: el.h, url: el.link, text: (el.kind === "image" ? el.alt : CS.plainText(el)) || el.link }); return out; }
    if (el.kind !== "shape" || (!el.paras && !el.textRt)) { return out; }
    if (!R.paragraphs(el).some(function (p) { return p.runs.some(function (r) { return r.link; }); })) { return out; }
    scratch = scratch || document.createElement("canvas").getContext("2d");
    var lay = R.layoutText(scratch, el, 1);
    lay.lines.forEach(function (l) {
      var x = l.x, cur = null;
      l.segs.forEach(function (sg) {
        var link = sg.run.link;
        if (link && cur && cur.url === link) { cur.w = x + sg.w - cur.x0; cur.text += sg.text; }
        else if (link && !sg.space) { cur = { x0: x, w: sg.w, url: link, text: sg.text, top: l.top, h: l.lh }; out.push(cur); }
        else if (!sg.space) { cur = null; }
        x += sg.w;
      });
    });
    return out.map(function (r) { return { x: el.x + r.x0, y: el.y + r.top, w: r.w, h: r.h, url: r.url, text: r.text.trim() || r.url }; });
  };

  function drawVideo(ctx, el, s, pdfNote) {
    var w = el.w * s, h = el.h * s, bmp = el.poster ? CS.image(el.poster) : null;
    ctx.fillStyle = "#111827"; ctx.fillRect(0, 0, w, h);
    if (bmp) {
      var r = bmp.width / bmp.height, dw = w, dh = h, dx = 0, dy = 0;
      if (r > w / h) { dh = w / r; dy = (h - dh) / 2; } else { dw = h * r; dx = (w - dw) / 2; }
      ctx.drawImage(bmp, dx, dy, dw, dh);
    }
    var rad = Math.max(10, Math.min(w, h) * 0.12);
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.beginPath(); ctx.arc(w / 2, h / 2, rad, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(w / 2 - rad * 0.35, h / 2 - rad * 0.5); ctx.lineTo(w / 2 + rad * 0.55, h / 2); ctx.lineTo(w / 2 - rad * 0.35, h / 2 + rad * 0.5); ctx.closePath(); ctx.fill();
    var kind = el.source === "embed" ? (el.provider || "Vídeo en línea") : "Vídeo";
    var label = !el.title || el.title === "Vídeo" ? kind : (el.title.indexOf(kind) >= 0 ? el.title : kind + " · " + el.title);
    if (el.source === "file" && !el.media && !el.url && !pdfNote) { label = CS.ct("Vídeo · elige el tuyo", CS.Editor && CS.Editor.project ? CS.Editor.project.lang : "es"); }
    var fs = Math.max(9, Math.min(16 * s, h * 0.08));
    ctx.font = "600 " + fs + "px " + CS.fontStack("Manrope");
    var maxW = Math.max(fs, w - fs * 2), lines;
    if (pdfNote) {
      var t = el.title && el.title !== "Vídeo" ? el.title : "";
      lines = wrapChars(ctx, "Vídeo" + (t ? ": " + t : ""), maxW, 2);
      if (el.source === "embed" && el.page) { lines = lines.concat(wrapChars(ctx, el.page, maxW, 3)); }
      var lgN = el.lang || (CS.Editor && CS.Editor.project ? CS.Editor.project.lang : "es"), hasTr = !!String(el.transcript || "").trim(), hasVx = el.source === "file" && !!(el.vx && el.vx.length);
      if (hasTr || hasVx) { lines = lines.concat(wrapChars(ctx, CS.ct(hasTr && hasVx ? "Transcripción y puntos del vídeo en la página siguiente" : hasTr ? "Transcripción en la página siguiente" : "Puntos del vídeo en la página siguiente", lgN), maxW, 2)); }
    } else {
      lines = wrapChars(ctx, label, maxW, 1);
    }
    var lh = fs * 1.3, bh = lines.length * lh + fs * 0.3, top = h - fs * 0.5 - bh;
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, ctx.measureText(l).width); });
    tw = Math.min(maxW, tw);
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(fs * 0.5, top, tw + fs, bh);
    ctx.fillStyle = "#ffffff"; ctx.textBaseline = "middle";
    ctx.save(); ctx.beginPath(); ctx.rect(fs * 0.5, top, tw + fs, bh); ctx.clip();
    lines.forEach(function (l, i) { ctx.fillText(l, fs, top + fs * 0.15 + lh * (i + 0.5)); });
    ctx.restore();
    if (pdfNote && el.source === "file" && CS.VideoIx && false) {
      var lg = el.lang || (CS.Editor && CS.Editor.project ? CS.Editor.project.lang : "es"), vl = CS.VideoIx.lines(el, lg);
      if (vl.length) {
        var room = Math.max(10, top - fs * 1.0), avail = w - fs, fam = CS.fontStack("Manrope"), best = null;
        for (var cols = 1; cols <= 3 && !best; cols++) {
          for (var vf = Math.max(8, fs * 0.85); vf >= 5.5 && !best; vf -= 0.5) {
            var cw = (avail - vf * (cols + 1)) / cols, rows = [];
            if (cw < vf * 8) { break; }
            ctx.font = "400 " + vf + "px " + fam;
            vl.forEach(function (l) { wrapChars(ctx, l, cw, 12).forEach(function (x) { rows.push(x); }); });
            var per = Math.floor((room - vf * 0.6) / (vf * 1.3)) - 1;
            if (per > 0 && Math.ceil(rows.length / per) <= cols) { best = { vf: vf, cols: cols, cw: cw, rows: rows, per: per }; }
          }
        }
        if (!best) { var vf2 = 5.5; ctx.font = "400 " + vf2 + "px " + fam; var r2 = []; vl.forEach(function (l) { wrapChars(ctx, l, (avail - vf2 * 4) / 3, 12).forEach(function (x) { r2.push(x); }); }); var per2 = Math.max(1, Math.floor((room - vf2 * 0.6) / (vf2 * 1.3)) - 1); r2 = r2.slice(0, per2 * 3); r2[r2.length - 1] = r2[r2.length - 1].replace(/.?$/, "…"); best = { vf: vf2, cols: 3, cw: (avail - vf2 * 4) / 3, rows: r2, per: per2 }; }
        var vlh = best.vf * 1.3, nRows = Math.min(best.per, best.rows.length) + 1;
        var ph = nRows * vlh + best.vf * 0.6, pw = best.cols === 1 ? 0 : avail - best.vf;
        if (best.cols === 1) { ctx.font = "700 " + best.vf + "px " + fam; pw = ctx.measureText(CS.ct("Puntos del vídeo", lg) + ":").width; ctx.font = "400 " + best.vf + "px " + fam; best.rows.forEach(function (r) { pw = Math.max(pw, ctx.measureText(r).width); }); pw = Math.min(avail - best.vf, pw); }
        ctx.fillStyle = "rgba(0,0,0,.72)"; ctx.fillRect(fs * 0.5, fs * 0.5, pw + best.vf, ph);
        ctx.fillStyle = "#ffffff"; ctx.textBaseline = "middle";
        ctx.save(); ctx.beginPath(); ctx.rect(fs * 0.5, fs * 0.5, pw + best.vf, ph); ctx.clip();
        var y0 = fs * 0.5 + best.vf * 0.3;
        ctx.font = "700 " + best.vf + "px " + fam; ctx.fillText(CS.ct("Puntos del vídeo", lg) + ":", fs * 0.5 + best.vf * 0.5, y0 + vlh * 0.5);
        ctx.font = "400 " + best.vf + "px " + fam;
        best.rows.forEach(function (r, i) { var c = Math.floor(i / best.per), k = i % best.per; ctx.fillText(r, fs * 0.5 + best.vf * 0.5 + c * (best.cw + best.vf), y0 + vlh * (k + 1.5)); });
        ctx.restore();
      }
    }
  }
  function wrapChars(ctx, text, maxW, maxLines) {
    var out = [], cur = "";
    var tokens = String(text).split(/(\s+)/);
    function push() { out.push(cur); cur = ""; }
    tokens.forEach(function (tok) {
      if (!tok) { return; }
      if (ctx.measureText(cur + tok).width <= maxW) { cur += tok; return; }
      if (/^\s+$/.test(tok)) { if (cur) { push(); } return; }
      if (cur && ctx.measureText(tok).width <= maxW) { push(); cur = tok; return; }
      for (var i = 0; i < tok.length; i++) {
        if (cur && ctx.measureText(cur + tok[i]).width > maxW) { push(); }
        cur += tok[i];
      }
    });
    if (cur) { push(); }
    if (out.length > maxLines) {
      out = out.slice(0, maxLines);
      var last = out[maxLines - 1];
      while (last && ctx.measureText(last + "…").width > maxW) { last = last.slice(0, -1); }
      out[maxLines - 1] = last + "…";
    }
    return out;
  }

  R.drawOrder = function (els) {
    return els.filter(function (e) { return e.kind !== "video"; }).concat(els.filter(function (e) { return e.kind === "video"; }));
  };

  R.drawElement = function (ctx, el, s, opts) {
    ctx.save();
    var w = el.w * s, h = el.h * s;
    ctx.translate(el.x * s + w / 2, el.y * s + h / 2);
    if (el.rot) { ctx.rotate(el.rot * Math.PI / 180); }
    var fx = el.flipH ? -1 : 1, fy = el.flipV ? -1 : 1;
    ctx.translate(-w / 2 * fx, -h / 2 * fy);
    ctx.scale(fx, fy);
    ctx.globalAlpha = CS.clamp(el.opacity == null ? 1 : el.opacity, 0, 1);
    if (el.kind === "image") {
      drawImage(ctx, el, s);
    } else if (el.kind === "video") {
      drawVideo(ctx, el, s, opts && opts.pdfNote);
    } else {
      if (el.geom !== "line" && applyFill(ctx, el.fill, w, h)) { pathGeom(ctx, el.geom, w, h, el.radius); ctx.fill(); }
      if (el.stroke && el.stroke.color) {
        pathGeom(ctx, el.geom, w, h, el.radius);
        ctx.strokeStyle = rgba(el.stroke.color, el.stroke.alpha);
        ctx.lineWidth = Math.max(0.5, (el.stroke.width || 1) * s);
        ctx.stroke();
      }
      if (!(opts && opts.hideText)) {
        if (fx < 0 || fy < 0) { ctx.scale(fx, fy); ctx.translate(fx < 0 ? -w : 0, fy < 0 ? -h : 0); }
        drawText(ctx, el, s);
      }
    }
    ctx.restore();
  };

  function wrapLines(ctx, text, maxW) {
    var out = [];
    String(text || "").split("\n").forEach(function (para) {
      var words = para.split(/\s+/), line = "";
      words.forEach(function (w) {
        var t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else { line = t; }
      });
      out.push(line);
    });
    return out;
  }
  function drawCard(ctx, slide, project, s, plain) {
    var W = project.size.w * s, H = project.size.h * s;
    var accent = CS.color(project.accent, "#1a73c9");
    var L = (window.CurioseaScorm && CurioseaScorm.labels[CS.cl(project.lang)]) || { question: "Pregunta" };
    if (!plain) { ctx.fillStyle = "#f4f5f7"; ctx.fillRect(0, 0, W, H); }
    var pad = W * 0.07, cw = W - pad * 2;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(pad * 0.6, pad * 0.6, W - pad * 1.2, H - pad * 1.2, 18 * s); } else { ctx.rect(pad * 0.6, pad * 0.6, W - pad * 1.2, H - pad * 1.2); }
    if (!plain) { ctx.fill(); }
    var y = pad * 1.3;
    ctx.textBaseline = "top";
    var k = Math.min(project.size.w / 960, project.size.h / 540);
    var fs = function (n) { return n * k * s; };
    var D = CS.LayoutDraw;
    function richPrompt(w, max) {
      var rt = CS.rtOf(slide, "prompt", 1000);
      if (!rt) { return false; }
      var ls = D.richLines(ctx, { rt: rt, family: "Manrope", bold: true, size: fs(30), lh: 38 / 30, color: "#111827", colors: CS.rtColors(project.theme, "#ffffff", "#111827"), k: k * s * 30 / 24 }, w).slice(0, max);
      D.drawRichLines(ctx, ls, pad, y, w, "left", null); y += ls.reduce(function (t, l) { return t + l.lh; }, 0); ctx.textBaseline = "top";
      return true;
    }
    if (slide.type === "game" && CS.Juegos) { CS.Juegos.draw(ctx, slide, { W: W, H: H, fs: fs, pad: pad, wrap: wrapLines, en: project.lang === "en", lang: project.lang }); return; }
    if (slide.type === "story" && CS.Historia) { CS.Historia.draw(ctx, slide, { W: W, H: H }); return; }
    if (slide.type === "talk" && CS.Conversa) { CS.Conversa.draw(ctx, slide, { W: W, H: H, wrap: wrapLines }); return; }
    if (slide.type === "cover") {
      var dz = CS.Piezas ? CS.Piezas.coverD(slide) : "full", hasCi = !!(slide.img && slide.img.asset) && dz !== "theme" && dz !== "center";
      var dark = dz === "full" || dz === "band", onAc = CS.contrast && CS.contrast(accent, "#ffffff") >= 4.5 ? "#ffffff" : "#111827";
      ctx.fillStyle = dz === "theme" ? accent : dark ? "#1f2a1e" : dz === "center" ? "#f6f6f3" : "#ffffff"; ctx.fillRect(0, 0, W, H);
      if (hasCi) {
        var ib = dz === "side" ? { x: W / 2, y: 0, w: W / 2, h: H } : { x: 0, y: 0, w: W, h: H };
        var cbm = CS.image(slide.img.asset); if (cbm && CS.cellZoom(slide.img) > 1) { D.drawCellImage(ctx, cbm, ib, slide.img); } else { D.drawRef(ctx, slide.img, ib, k * s, 0); } ctx.textBaseline = "top";
        if (dz === "full") { ctx.fillStyle = "rgba(12,14,12,.66)"; ctx.fillRect(0, 0, W, H); }
      }
      var tx = pad, tw2 = dz === "side" || dz === "band" ? W * 0.42 - pad : cw, fg = dz === "theme" ? onAc : dark ? "#ffffff" : "#141414";
      if (dz === "band") { ctx.fillStyle = "#191919"; ctx.fillRect(0, 0, W * 0.42, H); }
      if (dz === "card") { ctx.fillStyle = "#ffffff"; ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(W * 0.2, H * 0.22, W * 0.6, H * 0.56, 16 * s); } else { ctx.rect(W * 0.2, H * 0.22, W * 0.6, H * 0.56); } ctx.fill(); tx = W * 0.25; tw2 = W * 0.5; }
      var kk = [String(slide.kick || "").trim(), CS.Piezas ? CS.Piezas.durText(project) : ""].filter(Boolean).join(" · ").toUpperCase();
      var cy = dz === "full" ? H * 0.5 : dz === "card" ? H * 0.3 : H * 0.3;
      ctx.textAlign = dz === "center" ? "center" : "left"; var ax = dz === "center" ? W / 2 : tx;
      if (kk) { ctx.fillStyle = dz === "center" ? accent : fg; ctx.font = "700 " + fs(15) + "px " + CS.fontStack("Manrope"); ctx.fillText(kk, ax, cy); cy += fs(32); }
      ctx.fillStyle = fg; ctx.font = "700 " + fs(44) + "px " + CS.fontStack("Manrope");
      wrapLines(ctx, project.title || "", tw2).slice(0, 3).forEach(function (l) { ctx.fillText(l, ax, cy); cy += fs(52); });
      if (String(slide.sub || "").trim()) { ctx.font = "400 " + fs(20) + "px " + CS.fontStack("Manrope"); wrapLines(ctx, slide.sub, tw2).slice(0, 2).forEach(function (l) { ctx.fillText(l, ax, cy); cy += fs(28); }); }
      ctx.textAlign = "left";
      return;
    }
    if (slide.type === "decision") {
      var BC = CS.branchColors(project.theme);
      ctx.fillStyle = accent; ctx.font = "700 " + fs(16) + "px " + CS.fontStack("Manrope");
      ctx.fillText(CS.ct("DECISIÓN", project.lang), pad, y); y += fs(30);
      ctx.fillStyle = "#111827"; ctx.font = "700 " + fs(30) + "px " + CS.fontStack("Manrope");
      if (!richPrompt(cw, 3)) { wrapLines(ctx, slide.prompt || "…", cw).slice(0, 3).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(38); }); }
      y += fs(14);
      ctx.font = "400 " + fs(21) + "px " + CS.fontStack("Manrope");
      slide.options.forEach(function (o, i) {
        if (y > H - pad * 1.2) { return; }
        var lines = wrapLines(ctx, o.text || "…", cw - fs(80)).slice(0, 2), bh = fs(20) + lines.length * fs(27);
        ctx.strokeStyle = "#d1d5db"; ctx.lineWidth = Math.max(1, 2 * s);
        ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(pad, y, cw, bh, 10 * s); } else { ctx.rect(pad, y, cw, bh); } ctx.stroke();
        ctx.fillStyle = BC[i % 4]; ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(pad + fs(14), y + fs(9), fs(30), fs(30), 7 * s); } else { ctx.rect(pad + fs(14), y + fs(9), fs(30), fs(30)); } ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.font = "800 " + fs(17) + "px " + CS.fontStack("Manrope"); ctx.textAlign = "center";
        ctx.fillText("ABCD".charAt(i), pad + fs(29), y + fs(15)); ctx.textAlign = "left";
        ctx.fillStyle = "#111827"; ctx.font = "400 " + fs(21) + "px " + CS.fontStack("Manrope");
        lines.forEach(function (l, li) { ctx.fillText(l, pad + fs(60), y + fs(11) + li * fs(27)); });
        y += bh + fs(12);
      });
      return;
    }
    if (slide.type === "qintro") {
      var lg0 = project.lang, lw = cw * 0.55, rx = pad + cw * 0.6, rw = cw * 0.4;
      ctx.fillStyle = accent; ctx.font = "800 " + fs(15) + "px " + CS.fontStack("Manrope");
      ctx.fillText(CS.ct("CUESTIONARIO FINAL", lg0), pad, y); y += fs(32);
      ctx.fillStyle = "#111827"; ctx.font = "400 " + fs(38) + "px " + CS.fontStack("DM Serif Display");
      wrapLines(ctx, slide.title || (CS.ct("Comprueba lo que has aprendido", lg0)), lw).slice(0, 3).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(46); });
      y += fs(8); ctx.fillStyle = "#4b5563"; ctx.font = "400 " + fs(19) + "px " + CS.fontStack("Manrope");
      wrapLines(ctx, slide.text || "", lw).slice(0, 4).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(27); });
      y += fs(18); ctx.fillStyle = accent; ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(pad, y, fs(250), fs(50), fs(25)); } else { ctx.rect(pad, y, fs(250), fs(50)); } ctx.fill();
      ctx.fillStyle = CS.contrast ? (CS.contrast(accent, "#ffffff") >= 4.5 ? "#ffffff" : "#141414") : "#ffffff"; ctx.font = "700 " + fs(18) + "px " + CS.fontStack("Manrope");
      ctx.fillText(CS.ct("Empezar el cuestionario →", lg0), pad + fs(20), y + fs(15));
      var chips = CS.Quiz && CS.Editor && CS.Editor.project === project ? CS.Quiz.chips(project) : [];
      var cy = pad * 1.3 + fs(40);
      chips.forEach(function (t, i) {
        ctx.fillStyle = "#e9ecc4"; ctx.beginPath(); ctx.arc(rx + fs(22), cy + fs(22), fs(20), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#141414"; ctx.font = "800 " + fs(16) + "px " + CS.fontStack("Manrope"); ctx.textAlign = "center";
        ctx.fillText(["#", "%", project.attempts ? String(project.attempts) : "∞", "✓"][i], rx + fs(22), cy + fs(13)); ctx.textAlign = "left";
        ctx.font = "600 " + fs(18) + "px " + CS.fontStack("Manrope"); ctx.fillStyle = "#1f2937";
        wrapLines(ctx, t, rw - fs(60)).slice(0, 2).forEach(function (l, li) { ctx.fillText(l, rx + fs(56), cy + fs(11) + li * fs(22)); });
        cy += fs(64);
      });
      return;
    }
    if (slide.type === "ptintro" || slide.type === "itin" || slide.type === "index") {
      var lg2 = project.lang, secs2 = Array.isArray(project.sections) ? project.sections : [];
      ctx.fillStyle = accent; ctx.font = "800 " + fs(15) + "px " + CS.fontStack("Manrope");
      ctx.fillText(slide.type === "index" ? (CS.ct("ÍNDICE", lg2)) : CS.ct("CUESTIONARIO INICIAL", lg2), pad, y); y += fs(32);
      ctx.fillStyle = "#111827"; ctx.font = "400 " + fs(38) + "px " + CS.fontStack("DM Serif Display");
      var t2 = slide.type === "index" ? (CS.ct("Contenidos del curso", lg2)) : slide.type === "itin" ? (project.fixedIndex === true ? (CS.ct("Vuelta al índice", lg2)) : CS.ct("Tu itinerario", lg2)) : (slide.title || (CS.ct("Antes de empezar, comprueba lo que ya sabes", lg2)));
      wrapLines(ctx, t2, cw * 0.8).slice(0, 2).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(46); });
      if (slide.type === "ptintro") {
        y += fs(8); ctx.fillStyle = "#4b5563"; ctx.font = "400 " + fs(19) + "px " + CS.fontStack("Manrope");
        wrapLines(ctx, slide.text || "", cw * 0.6).slice(0, 4).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(27); });
        return;
      }
      y += fs(14);
      var n2 = Math.min(secs2.length, 8), per = n2 > 4 ? Math.ceil(n2 / 2) : Math.max(1, n2), cwid = Math.min(fs(200), (cw - fs(12) * (per - 1)) / per), chgt = fs(96);
      secs2.slice(0, 8).forEach(function (x, k2) {
        var r2 = Math.floor(k2 / per), c2 = k2 % per, inRow = Math.min(per, n2 - r2 * per), x0 = pad + (cw - (inRow * cwid + (inRow - 1) * fs(12))) / 2 + c2 * (cwid + fs(12)), y0 = y + r2 * (chgt + fs(12));
        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#d9dcc4"; ctx.lineWidth = fs(1.5); ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(x0, y0, cwid, chgt, fs(14)); } else { ctx.rect(x0, y0, cwid, chgt); } ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#eef0d2"; ctx.beginPath(); ctx.arc(x0 + fs(26), y0 + fs(26), fs(15), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#111827"; ctx.font = "600 " + fs(15) + "px " + CS.fontStack("Manrope");
        wrapLines(ctx, (k2 + 1) + ". " + x.name, cwid - fs(20)).slice(0, 2).forEach(function (l, li) { ctx.fillText(l, x0 + fs(10), y0 + fs(50) + li * fs(19)); });
      });
      return;
    }
    if (slide.type === "result" && CS.Quiz && project.completion !== "quiz") {
      var lg1 = project.lang, hasI = slide.endImg && slide.endImg.asset, tw1 = hasI ? cw * 0.5 : cw;
      if (hasI) { D.drawRef(ctx, slide.endImg, { x: pad + cw * 0.54, y: y, w: cw * 0.46, h: H - y - pad * 1.3 }, k * s, 12 * s); ctx.textBaseline = "top"; }
      ctx.fillStyle = accent; ctx.font = "800 " + fs(15) + "px " + CS.fontStack("Manrope");
      ctx.fillText(CS.ct("FINAL DEL CURSO", lg1), pad, y); y += fs(34);
      ctx.fillStyle = "#111827"; ctx.font = "400 " + fs(42) + "px " + CS.fontStack("DM Serif Display");
      wrapLines(ctx, slide.endTitle || (CS.ct("Has llegado al final", lg1)), tw1).slice(0, 3).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(50); });
      y += fs(10); ctx.fillStyle = "#4b5563"; ctx.font = "400 " + fs(20) + "px " + CS.fontStack("Manrope");
      wrapLines(ctx, slide.endMsg || "", tw1).slice(0, 6).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(28); });
      return;
    }
    if (slide.type === "question") {
      var tw = cw;
      if (slide.img && slide.img.asset) {
        var iw = cw * 0.36, ih = Math.min(iw * 0.75, H * 0.36);
        tw = cw - iw - fs(24);
        D.drawRef(ctx, slide.img, { x: pad + cw - iw, y: y, w: iw, h: ih }, k * s, 10 * s);
        ctx.textBaseline = "top";
      }
      ctx.fillStyle = accent; ctx.font = "700 " + fs(16) + "px " + CS.fontStack("Manrope");
      ctx.fillText((L.question || "Pregunta").toUpperCase(), pad, y); y += fs(30);
      ctx.fillStyle = "#111827"; ctx.font = "700 " + fs(30) + "px " + CS.fontStack("Manrope");
      if (!richPrompt(tw, 4)) { wrapLines(ctx, slide.prompt || "…", tw).slice(0, 4).forEach(function (l) { ctx.fillText(l, pad, y); y += fs(38); }); }
      y += fs(14);
      if (slide.img && slide.img.asset) { y = Math.max(y, pad * 1.3 + Math.min(cw * 0.36 * 0.75, H * 0.36) + fs(14)); }
      if (CS.Ex && CS.Ex.is(slide)) { CS.Ex.draw(ctx, slide, { fs: fs, pad: pad, cw: cw, H: H, y: y, s: s, k: k, wrap: wrapLines }); return; }
      ctx.font = "400 " + fs(21) + "px " + CS.fontStack("Manrope");
      if (CS.Img && CS.Img.optionsWithImages(slide)) {
        var n = slide.options.length, cols = Math.min(4, n), gap = fs(12), ow = (cw - gap * (cols - 1)) / cols;
        var room = H - pad * 1.1 - y, rowsN = Math.ceil(n / cols), oh = Math.min(ow * 0.75 + fs(60), (room - gap * (rowsN - 1)) / rowsN);
        slide.options.forEach(function (o, i) {
          var cx = pad + (i % cols) * (ow + gap), cy = y + Math.floor(i / cols) * (oh + gap);
          ctx.strokeStyle = "#d1d5db"; ctx.lineWidth = Math.max(1, 2 * s);
          ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(cx, cy, ow, oh, 10 * s); } else { ctx.rect(cx, cy, ow, oh); } ctx.stroke();
          var ibh = Math.max(0, oh - fs(60));
          if (o.img && o.img.asset) { D.drawRef(ctx, o.img, { x: cx + fs(8), y: cy + fs(8), w: ow - fs(16), h: ibh - fs(8) }, k * s, 6 * s); ctx.textBaseline = "top"; }
          ctx.strokeStyle = "#d1d5db"; ctx.beginPath();
          if (slide.qtype === "multiple") { ctx.rect(cx + fs(12), cy + ibh + fs(12), fs(18), fs(18)); } else { ctx.arc(cx + fs(21), cy + ibh + fs(21), fs(9), 0, Math.PI * 2); }
          ctx.stroke();
          ctx.fillStyle = "#111827"; ctx.font = "700 " + fs(16) + "px " + CS.fontStack("Manrope");
          ctx.fillText(String.fromCharCode(65 + i) + ")", cx + fs(36), cy + ibh + fs(13));
          ctx.font = "400 " + fs(16) + "px " + CS.fontStack("Manrope");
          var tl = wrapLines(ctx, o.text || "", ow - fs(70)).slice(0, 2);
          ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, ow, oh); ctx.clip(); tl.forEach(function (t, li) { ctx.fillText(t, cx + fs(60), cy + ibh + fs(13) + li * fs(20)); }); ctx.restore();
        });
        return;
      }
      slide.options.forEach(function (o) {
        if (y > H - pad * 1.2) { return; }
        var lines = wrapLines(ctx, o.text || "…", cw - fs(64)).slice(0, 2);
        var bh = fs(20) + lines.length * fs(27);
        ctx.strokeStyle = "#d1d5db"; ctx.lineWidth = Math.max(1, 2 * s);
        ctx.beginPath();
        if (ctx.roundRect) { ctx.roundRect(pad, y, cw, bh, 10 * s); } else { ctx.rect(pad, y, cw, bh); }
        ctx.stroke();
        ctx.beginPath();
        if (slide.qtype === "multiple") { ctx.rect(pad + fs(18), y + fs(13), fs(18), fs(18)); } else { ctx.arc(pad + fs(27), y + fs(22), fs(9), 0, Math.PI * 2); }
        ctx.stroke();
        ctx.fillStyle = "#111827";
        lines.forEach(function (l, i) { ctx.fillText(l, pad + fs(52), y + fs(11) + i * fs(27)); });
        y += bh + fs(12);
      });
    } else if (CS.Img && CS.Img.refs(slide).length) {
      var lg = project.lang, half = (cw - fs(24)) / 2;
      ctx.fillStyle = accent; ctx.font = "700 " + fs(16) + "px " + CS.fontStack("Manrope");
      ctx.fillText(CS.ct("RESULTADO", lg), pad, y); y += fs(34);
      [["passImg", "passTitle", L.passTitle, CS.ct("Si aprueba", lg), "#065f46"], ["failImg", "failTitle", L.failTitle, CS.ct("Si no aprueba", lg), "#991b1b"]].forEach(function (v, i) {
        var x = pad + i * (half + fs(24)), yy = y;
        ctx.fillStyle = v[4]; ctx.font = "700 " + fs(16) + "px " + CS.fontStack("Manrope"); ctx.fillText(v[3], x, yy); yy += fs(28);
        var ih = Math.min(half * 9 / 16, H * 0.34);
        if (slide[v[0]] && slide[v[0]].asset) { D.drawRef(ctx, slide[v[0]], { x: x, y: yy, w: half, h: ih }, k * s, 10 * s); ctx.textBaseline = "top"; }
        else { ctx.fillStyle = "#f3f4f6"; ctx.fillRect(x, yy, half, ih); }
        yy += ih + fs(14);
        ctx.fillStyle = "#111827"; ctx.font = "700 " + fs(24) + "px " + CS.fontStack("Manrope");
        wrapLines(ctx, slide[v[1]] || v[2] || "", half).slice(0, 2).forEach(function (l) { ctx.fillText(l, x, yy); yy += fs(30); });
        ctx.fillStyle = "#4b5563"; ctx.font = "400 " + fs(17) + "px " + CS.fontStack("Manrope");
        var msg = slide[v[0] === "passImg" ? "passMsg" : "failMsg"] || (v[0] === "passImg" ? L.passMsg : L.failMsg) || "";
        wrapLines(ctx, msg, half).slice(0, Math.max(0, Math.floor((H - pad - yy) / fs(24)))).forEach(function (l) { ctx.fillText(l, x, yy); yy += fs(24); });
      });
    } else {
      ctx.fillStyle = accent; ctx.font = "700 " + fs(16) + "px " + CS.fontStack("Manrope");
      ctx.fillText(CS.ct("RESULTADO", project.lang), pad, y); y += fs(34);
      ctx.fillStyle = "#111827"; ctx.font = "700 " + fs(64) + "px " + CS.fontStack("Manrope");
      ctx.fillText("—" + CS.pct(project.lang), pad, y); y += fs(84);
      ctx.font = "400 " + fs(22) + "px " + CS.fontStack("Manrope"); ctx.fillStyle = "#4b5563";
      var t = CS.ct("Nota mínima: ", project.lang);
      ctx.fillText(t + project.passScore + CS.pct(project.lang), pad, y);
    }
  }

  function tplCard(ctx, slide, project, s) {
    var T = CS.Tpl, W = project.size.w * s, H = project.size.h * s, full = slide.type === "cover" || (slide.type === "result" && slide.d === "image");
    if (full) { drawCard(ctx, slide, project, s); T.draw(ctx, project, slide, s); return; }
    var fb = CS.bgOf({ type: "layout", bg: { mode: "course" }, tpl: true }, project.theme), z = T.zone(project), sd = T.sides(project, slide);
    ctx.fillStyle = fb.color; ctx.fillRect(0, 0, W, H); var im = fb.asset ? CS.image(fb.asset) : null; if (im) { CS.LayoutDraw.drawCover(ctx, im, 0, 0, W, H, "cover"); }
    if (!sd) { z = { x: 0, y: 0, w: project.size.w, h: project.size.h }; }
    var jg = slide.type === "game", llena = T.llena(project), fondo = !jg && !llena && (T.ownBg(project.tpl) || T.otro(fb.color, "#ffffff"));
    if (fondo) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); CS.LayoutDraw.rr(ctx, z.x * s, z.y * s, z.w * s, z.h * s, 12 * s); ctx.fill(); }
    if (jg && !T.ownBg(project.tpl)) { CS.Juegos.draw(ctx, { type: "game", game: slide.game, title: " ", items: [], qs: [], cards: [], sides: [], solo: true }, { W: W, H: H }); }
    T.draw(ctx, project, slide, s);
    var k = Math.min(1, Math.max(z.w / project.size.w, z.h / project.size.h)), p2 = Object.create(project); p2.size = { w: z.w / k, h: z.h / k };
    ctx.save(); ctx.translate(z.x * s, z.y * s); ctx.beginPath(); ctx.rect(0, 0, z.w * s, z.h * s); ctx.clip(); if (jg && (!T.ownBg(project.tpl) || llena)) { slide = Object.assign({}, slide, { sinFondo: true }); } drawCard(ctx, slide, p2, s * k, true); ctx.restore();
  }

  R.drawVideoBox = drawVideo;

  R.drawSlide = function (ctx, slide, project, s, opts) {
    opts = opts || {};
    var W = project.size.w * s, H = project.size.h * s;
    R.rtTheme = project.theme || null; R.rtBg = CS.color(slide.bg && slide.bg.color, "#ffffff");
    if (slide.bg && slide.bg.mode === "course" && CS.bgOf && project.theme) { R.rtBg = CS.bgOf(slide, project.theme).color || R.rtBg; }
    if (slide.type === "content" && slide.bg && slide.bg.mode === "none" && project.theme) { R.rtBg = CS.color(project.theme.bg, "#ffffff"); }
    ctx.save();
    if (!opts.keep) { ctx.clearRect(0, 0, W, H); }
    if (opts.onlyEls) { R.drawOrder(slide.elements || []).forEach(function (el) { R.drawElement(ctx, el, s, {}); }); ctx.restore(); return; }
    if (slide.type === "layout") { var over = R.drawLayoutSlide(ctx, slide, project, s, opts); ctx.restore(); return over; }
    if (slide.type !== "content") { if (CS.Tpl && CS.Tpl.shown(project, slide)) { tplCard(ctx, slide, project, s); } else { drawCard(ctx, slide, project, s); } ctx.restore(); return; }
    if (!opts.noFrame && CS.framed(slide, project)) { drawFramed(ctx, slide, project, s, opts, W, H); ctx.restore(); return; }
    var cf = slide.bg && slide.bg.mode === "course" && CS.bgOf ? CS.bgOf(slide, project.theme) : null;
    if (cf) {
      ctx.fillStyle = cf.color; ctx.fillRect(0, 0, W, H);
      var cb = cf.preset ? CS.fondoReady(cf.preset, cf.th) : null, cimg = cb ? cb.img : (cf.asset ? CS.image(cf.asset) : null);
      if (cimg) { CS.LayoutDraw.drawCover(ctx, cimg, 0, 0, W, H, "cover"); }
      if (cf.asset && cf.veil && cf.veil.a > 0) { ctx.fillStyle = cf.veil.dark ? "rgba(20,20,20," + cf.veil.a + ")" : "rgba(255,255,255," + cf.veil.a + ")"; ctx.fillRect(0, 0, W, H); }
    } else {
    ctx.fillStyle = slide.bg && slide.bg.mode === "none" && project.theme ? CS.color(project.theme.bg, "#ffffff") : CS.color(slide.bg && slide.bg.color, "#ffffff");
    ctx.fillRect(0, 0, W, H);
    }
    if (!cf && slide.bg && slide.bg.asset) {
      var bmp = CS.image(slide.bg.asset);
      if (bmp) {
        var dw = W, dh = H, dx = 0, dy = 0;
        if (slide.bg.fit === "contain") {
          var r = bmp.width / bmp.height;
          if (r > W / H) { dh = W / r; dy = (H - dh) / 2; } else { dw = H * r; dx = (W - dw) / 2; }
        }
        ctx.drawImage(bmp, dx, dy, dw, dh);
      }
    }
    if (CS.Tpl && !opts.noTpl && CS.Tpl.shown(project, slide)) { CS.Tpl.draw(ctx, project, slide, s); }
    R.drawOrder(slide.elements || []).forEach(function (el) {
      if (opts.skip && opts.skip.has(el.id)) { return; }
      R.drawElement(ctx, el, s, { hideText: opts.hideText && opts.hideText.has(el.id), pdfNote: opts.pdfNote });
    });
    ctx.restore();
  };

  CS.FRAME_M = 0.07;
  CS.isImported = function (s) {
    if (!s || s.type !== "content" || !s.bg || !s.bg.asset || s.bg.mode === "course") { return false; }
    if (s.imp === true) { return true; }
    if (s.imp === false) { return false; }
    var trace = s.bg.fit === "contain" || (typeof s.alt === "string" && s.alt.trim() !== "") || s.det === "g" || s.det === "t" || s.textOnly === true;
    return trace && (s.elements || []).every(function (e) { return e && e.kind === "video"; });
  };
  CS.framed = function (s, p) { return !!(p && p.frameImp === true && CS.isImported(s)); };
  CS.frameBox = function () { var m = CS.FRAME_M; return { x: m, y: m, w: 1 - 2 * m, h: 1 - 2 * m }; };
  CS.frameRect = function (r) { var b = CS.frameBox(); return { x: b.x + r.x * b.w, y: b.y + r.y * b.h, w: r.w * b.w, h: r.h * b.h }; };
  CS.frameBgSlide = function () { var f = CS.newLayoutSlide("1"); f.bg = { mode: "course", color: null, asset: null }; return f; };
  function drawFramed(ctx, slide, project, s, opts, W, H) {
    var bgs = CS.frameBgSlide();
    R.drawLayoutSlide(ctx, bgs, project, s, {});
    var b = CS.frameBox(), x = W * b.x, y = H * b.y, w = W * b.w, hh = H * b.h, k = w / project.size.w;
    var rad = Math.max(0, (project.theme && project.theme.radius != null ? project.theme.radius : 12)) * k;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.22)"; ctx.shadowBlur = 36 * s; ctx.shadowOffsetY = 12 * s;
    ctx.fillStyle = "#ffffff"; CS.LayoutDraw.rr(ctx, x, y, w, hh, rad); ctx.fill();
    ctx.restore();
    ctx.save();
    CS.LayoutDraw.rr(ctx, x, y, w, hh, rad); ctx.clip();
    ctx.translate(x, y);
    R.drawSlide(ctx, slide, project, s * b.w, Object.assign({}, opts, { noFrame: true, keep: true }));
    ctx.restore();
  }

  R.toCanvas = function (slide, project, width, opts) {
    var s = width / project.size.w;
    var c = document.createElement("canvas");
    c.width = Math.round(project.size.w * s);
    c.height = Math.round(project.size.h * s);
    R.drawSlide(c.getContext("2d"), slide, project, s, opts);
    return c;
  };

  R.canvasToBlob = function (canvas, type, q) {
    return new Promise(function (resolve) { canvas.toBlob(resolve, type, q); });
  };
  var webpOk = null;
  R.encode = async function (canvas) {
    var blob = null;
    if (webpOk !== false) {
      blob = await R.canvasToBlob(canvas, "image/webp", 0.86);
      webpOk = !!(blob && blob.type === "image/webp");
    }
    if (!webpOk) { return { blob: await R.canvasToBlob(canvas, "image/jpeg", 0.88), ext: "jpg" }; }
    return { blob: blob, ext: "webp" };
  };

  CS.branchColors = function (theme) {
    var def = ["#1d4ed8", "#9d174d", "#6d28d9", "#b45309"], base = theme && /^#[0-9a-fA-F]{6}$/.test(theme.primary || "") ? theme.primary : null;
    if (!base) { return def; }
    function turn(hex, sixths) {
      var rgb = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; }), mx = Math.max.apply(null, rgb), mn = Math.min.apply(null, rgb), l = (mx + mn) / 2, d = mx - mn, h, sat;
      if (!d) { return null; }
      sat = d / (1 - Math.abs(2 * l - 1)); if (sat < 0.2) { return null; }
      h = mx === rgb[0] ? ((rgb[1] - rgb[2]) / d + 6) % 6 : mx === rgb[1] ? (rgb[2] - rgb[0]) / d + 2 : (rgb[0] - rgb[1]) / d + 4;
      h = (h + sixths) % 6; sat = Math.max(sat, 0.55);
      function hsl(L2) { var c = (1 - Math.abs(2 * L2 - 1)) * sat, x = c * (1 - Math.abs(h % 2 - 1)), m = L2 - c / 2, t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6];
        return "#" + t.map(function (v) { var q = Math.max(0, Math.min(255, Math.round((v + m) * 255))); return (q < 16 ? "0" : "") + q.toString(16); }).join(""); }
      var L0 = Math.min(l, 0.42), out = hsl(L0), g = 0;
      while (CS.contrast(out, "#ffffff") < 4.6 && g++ < 40) { L0 = Math.max(0, L0 - 0.02); out = hsl(L0); }
      return out;
    }
    var out = [0, 2, 3.4, 4.6].map(function (t) { return turn(base, t); });
    return out[0] ? out : def;
  };
})();
