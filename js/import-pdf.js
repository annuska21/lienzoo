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

  var BUL = /^[•▪◦●○■□‣·➢✓‣▪]\s*/, DASH = /^[–—-]\s+(?=\S)/, NUM = /^(\d{1,2})[.)]\s+(?=\S)/;
  function turn(x, y, q) { return q === 1 ? [y, -x] : q === 2 ? [-x, -y] : q === 3 ? [-y, x] : [x, y]; }
  CS.pdfLayout = function (items, box) {
    var parts = [], bs = [], qs = [0, 0, 0, 0], rot = 0;
    function quarter(t) { var a = Math.atan2(t[1] || 0, t[0] || 0) / (Math.PI / 2), q = Math.round(a); return Math.abs(a - q) < 0.07 ? (q + 4) % 4 : -1; }
    (items || []).forEach(function (it) { var q = quarter(it.transform || []), n = String(it.str || "").trim().length; if (q >= 0) { qs[q] += n; } });
    qs.forEach(function (n, q) { if (n > qs[rot]) { rot = q; } });
    (items || []).forEach(function (it) {
      var t = it.transform || [], str = String(it.str || "").replace(/\s+/g, " "), sz = itemSize(it); if (!str.trim()) { return; }
      if (!sz || quarter(t) !== rot) { parts.push({ s: str.trim(), odd: true }); return; }
      var lead = /^\s*/.exec(str)[0].length, w = it.width || str.length * sz * 0.5, cw = w / str.length, o = turn(t[4], t[5], rot);
      parts.push({ s: str.trim(), x0: o[0] + lead * cw, x1: o[0] + (str.replace(/\s+$/, "").length) * cw, y: o[1], z: sz, f: it.fontName || "" });
    });
    var segs = [], g = null;
    parts.forEach(function (p) {
      if (p.odd) { segs.push(p); g = null; return; }
      var gap = g ? p.x0 - g.x1 : 0, z = g ? Math.max(g.z, p.z) : 0;
      if (g && Math.abs(g.y - p.y) < 0.35 * z && gap > -0.6 * z && (gap < 1.7 * z || (g.ps.length === 1 && /^([•▪◦●○■□‣·➢✓–—-]|\d{1,2}[.)])$/.test(g.s) && gap < 5 * z))) {
        if (gap > 0.12 * z) { g.s += " "; } g.ps.push([p, g.s.length]); g.s += p.s; g.x1 = Math.max(g.x1, p.x1); if (p.z > g.z) { g.z = p.z; g.y = p.y; } if (p.s.length > g.fl) { g.f = p.f; g.fl = p.s.length; } return;
      }
      g = { s: p.s, x0: p.x0, x1: p.x1, y: p.y, z: p.z, f: p.f, fl: p.s.length, ps: [[p, 0]] }; segs.push(g);
    });
    function over(a, b) { return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.3 * Math.min(a.x1 - a.x0, b.x1 - b.x0); }
    var cells = [], c = null;
    segs.forEach(function (s) {
      if (s.odd) { cells.push({ odd: true, ls: [s] }); c = null; return; }
      var l = c && c.ls[c.ls.length - 1], d = l ? l.y - s.y : 0;
      if (l && d > 0.35 * s.z && d < 1.75 * Math.max(l.z, s.z) && Math.abs(l.z - s.z) < 0.12 * l.z && over(c, s)) { c.ls.push(s); c.x0 = Math.min(c.x0, s.x0); c.x1 = Math.max(c.x1, s.x1); c.b = s.y - 0.2 * s.z; return; }
      c = { ls: [s], x0: s.x0, x1: s.x1, z: s.z, t: s.y + 0.8 * s.z, b: s.y - 0.2 * s.z }; cells.push(c);
    });
    var rows = [], r = null;
    cells.forEach(function (k) {
      var a = r && r[r.length - 1]; if (k.odd) { rows.push([k]); r = null; return; }
      if (a && k.x0 > a.x1 - 0.3 * k.z && Math.min(a.t, k.t) - Math.max(a.b, k.b) > 0.4 * Math.min(a.t - a.b, k.t - k.b)) { r.push(k); return; }
      r = [k]; rows.push(r);
    });
    var tbl = false, i, j;
    function ext(row, k, fn) { return fn.apply(null, row.map(function (x) { return x[k]; })); }
    function isTable(run) {
      var all = [].concat.apply([], run), bul = 0, card = 0, zs = run.slice(1).map(function (x) { return ext(x, "z", Math.max); });
      all.forEach(function (k) { if (BUL.test(k.ls[0].s) || DASH.test(k.ls[0].s)) { bul++; } if (k.ls.length > 1 && k.ls[0].f !== k.ls[1].f) { card++; } });
      if (bul || card * 2 >= all.length || Math.max.apply(null, zs) > 1.15 * Math.min.apply(null, zs)) { return false; }
      var near = function (key) { var n = 0, cs = []; all.forEach(function (k) { var v = key(k), o = cs.filter(function (c1) { return Math.abs(c1.v - v) < k.z * 0.9; })[0]; if (o) { o.n++; } else { cs.push({ v: v, n: 1 }); } }); cs.forEach(function (o) { if (o.n >= Math.max(3, run.length * 0.6)) { n++; } }); return n; };
      var L = near(function (k) { return k.x0; }), M = near(function (k) { return (k.x0 + k.x1) / 2; }), R = near(function (k) { return k.x1; });
      return Math.max(L, M, R) >= 2 || (L >= 1 && R >= 1 && all.some(function (k) { return /^[\d.,% €$-]+$/.test(k.ls[0].s); }));
    }
    for (i = 0; i < rows.length; i = j) {
      for (j = i; j < rows.length && rows[j].length > 1 && (j === i || (ext(rows[j], "t", Math.max) < ext(rows[j - 1], "t", Math.max) && ext(rows[j - 1], "b", Math.min) - ext(rows[j], "t", Math.max) < 4 * rows[j][0].z && ext(rows[j], "t", Math.max) - ext(rows[j - 1], "b", Math.min) < rows[j][0].z)); j++) {  }
      if (j - i >= 3 && isTable(rows.slice(i, j))) {
        tbl = true;
        for (var n = i; n < j; n++) { var ts = { s: "", ps: [], row: true, z: rows[n][0].z, y: rows[n][0].ls[0].y, x0: rows[n][0].x0 }; rows[n].forEach(function (k, a) { k.ls.forEach(function (s, b) { if (b || a) { ts.s += b ? " " : " · "; } s.ps.forEach(function (q) { ts.ps.push([q[0], ts.s.length + q[1]]); }); ts.s += s.s; }); }); rows[n] = [{ ls: [ts], x0: ts.x0, row: true }]; }
      }
      j = Math.max(j, i + 1);
    }
    cells = [].concat.apply([], rows);
    var cs = [], cg = null;
    cells.forEach(function (k) {
      var one = !k.odd && !k.row && k.ls.length === 1 && k.ls[0].s.length <= 40 && !BUL.test(k.ls[0].s) && !DASH.test(k.ls[0].s); if (!one) { cg = null; cs.push(null); return; }
      var p0 = cg && cg[cg.length - 1]; if (p0 && p0.ls[0].y - k.ls[0].y > 1.7 * k.z && p0.ls[0].y - k.ls[0].y < 5 * k.z && Math.abs(p0.z - k.z) < 0.12 * k.z && over(p0, k)) { cg.push(k); } else { cg = [k]; cs.push(cg); }
    });
    for (i = 1; i < cs.length; i++) { var A = cs[i - 1], B = cs[i]; if (A && B && A.length >= 3 && A.length === B.length && B[0].x0 > Math.max.apply(null, A.map(function (k) { return k.x1; })) && A.every(function (k, n) { return Math.abs(k.ls[0].y - B[n].ls[0].y) < 0.35 * k.z && Math.abs(k.z - B[n].z) < 0.12 * k.z; })) { tbl = true; } }
    var freq = {}, body = 0, best = 0; segs.forEach(function (s) { if (s.odd) { return; } var k = Math.round(s.z * 2) / 2; freq[k] = (freq[k] || 0) + s.s.length; if (freq[k] > best) { best = freq[k]; body = k; } });
    var col = null, up = null;
    cells.forEach(function (k) {
      if (k.odd || k.row) { up = null; return; }
      if (!up || !(k.t <= up.b + 0.6 * k.z) || !over(up, k)) { col = []; }
      k.w = col; up = k; k.ls.forEach(function (s) { col.push(s); });
    });
    cells.forEach(function (k) {
      var cur = null, prev = null;
      k.ls.forEach(function (s) {
        if (s.odd) { bs.push({ k: "p", s: s.s, odd: true, ps: [] }); return; }
        var t = s.s.replace(/^\|\s*|\s*\|$/g, "").replace(/\|/g, "¦"), cut = s.s.length - s.s.replace(/^\|\s*/, "").length, m, kind = "p", num = 0, word = t.split(" ")[0].length * s.z * 0.5;
        if (!s.row) { if ((m = BUL.exec(t)) && m[0].length < t.length) { kind = "ul"; } else if ((m = NUM.exec(t))) { kind = "ol"; num = +m[1]; } else if ((m = DASH.exec(t))) { kind = "dash"; } else { m = null; } if (m) { t = t.slice(m[0].length); cut += m[0].length; } }
        function add(base) { s.ps.forEach(function (q) { cur.ps.push([q[0], base + q[1] - cut]); }); }
        if (prev && kind === "p") {
          var W = Math.max.apply(null, k.w.filter(function (x) { return Math.abs(x.z - s.z) < 0.12 * s.z; }).map(function (x) { return x.x1 - x.x0; }));
          var title = s.z > body * 1.15, full = (prev.x1 - prev.x0) + word + s.z * 0.25 >= W * 0.97 - (cur.k === "p" ? 0 : prev.x0 - cur.x), hy = /\p{L}-$/u.test(cur.s) && /^\p{Ll}/u.test(t);
          if (cur.k === "p" ? (title || (full && prev.f === s.f) || (full && !/[.!?:…]$/.test(cur.s)) || hy) : s.x0 >= cur.x - s.z * 0.5 && (full || /^\p{Ll}/u.test(t))) {
            if (hy) { cur.s = cur.s.slice(0, -1); } else { cur.s += " "; } add(cur.s.length); cur.s += t; prev = s; return;
          }
        }
        cur = { k: kind, n: num, s: t, x: s.x0, y: s.y, z: s.z, f: s.f, row: s.row, ps: [] }; add(0); bs.push(cur); prev = s;
      });
    });
    bs.forEach(function (b, n) { if (b.k === "ol") { var a = bs[n - 1], z = bs[n + 1]; b.ok = !!((a && a.k === "ol" && a.n === b.n - 1) || (z && z.k === "ol" && z.n === b.n + 1)); } else if (b.k === "dash") { b.ok = !!((bs[n - 1] && bs[n - 1].k === "dash") || (bs[n + 1] && bs[n + 1].k === "dash")); } });
    var rest = bs.filter(function (b) { return !b.odd; }); while (rest.length && bs[0].odd) { bs.push(bs.shift()); }
    if (rest.length) {
      var ys = rest.map(function (b) { return b.y; }), top = !rot && box ? Math.max(box[1], box[3]) : Math.max.apply(null, ys) + rest[0].z, low = !rot && box ? Math.min(box[1], box[3]) : Math.min.apply(null, ys), z0 = bs[0].z;
      var big = rest.filter(function (b) { return b.k === "p" && !b.row && b.y > top - 0.42 * (top - low) && /\p{L}{2}/u.test(b.s) && b.s.length <= 160; }), mx = Math.max.apply(null, [0].concat(big.map(function (b) { return b.z; }))); big = big.filter(function (b) { return b.z > mx * 0.95; });
      if (big.length === 1 && big[0] !== bs[0] && mx >= z0 * 1.15 && mx >= body * 1.15) { bs.splice(bs.indexOf(big[0]), 1); bs.unshift(big[0]); }
    }
    bs = bs.filter(function (b) { b.s = b.s.replace(/\s+$/, ""); return b.s; });
    return { text: CS.pdfText(bs), tbl: tbl, segs: parts.filter(function (p) { return !p.odd; }), rot: rot, lines: bs, body: body };
  };
  CS.pdfText = function (bs) { return bs.map(function (b) { return b.k === "ul" || (b.k === "dash" && b.ok) ? "• " + b.s : b.k === "dash" ? "- " + b.s : b.k === "ol" ? b.n + ". " + b.s : b.s; }).join("\n"); };
  var PAGENO = /^[–—-]?\s*(?:(?:p[áa]g(?:ina|\.)?|page|p\.)\s*)?\d{1,4}(?:\s*(?:\/|\||de|of|sur)\s*\d{1,4})?\s*[–—-]?$/i;
  CS.pdfRepeated = function (pages) {
    var cnt = Object.create(null), has = pages.filter(function (p) { return p.lay && p.lay.lines.length; });
    function key(b) { return PAGENO.test(b.s) ? b.s.replace(/\d+/g, "#") : b.s; }
    function mode(ls, k) { var f = Object.create(null), m = 0, v = 0; ls.forEach(function (b) { if (b.odd) { return; } var x = k(b); f[x] = (f[x] || 0) + b.s.length; if (f[x] > m) { m = f[x]; v = x; } }); return v; }
    var doc = +mode([].concat.apply([], has.map(function (p) { return p.lay.lines; })), function (b) { return Math.round(b.z * 2) / 2; });
    function title(p, b) {
      var ref = Math.min(doc || p.lay.body, p.lay.body || doc), zs = p.lay.lines.filter(function (x) { return !x.odd && x !== b; }).map(function (x) { return x.z; });
      if (b.z > ref * 1.15 || (zs.length && b.z > Math.max.apply(null, zs) * 1.15)) { return true; }
      return !PAGENO.test(b.s) && b.z >= ref * 0.95 && b.f !== mode(p.lay.lines, function (x) { return x.f; });
    }
    function edge(p, b) { if (b.odd || b.row || p.lay.rot || !p.box || b.k !== "p" || title(p, b)) { return 0; } var lo = Math.min(p.box[1], p.box[3]), h = Math.abs(p.box[3] - p.box[1]) || 1, v = (b.y - lo) / h; return v > 0.88 ? 1 : v < 0.12 ? 2 : 0; }
    has.forEach(function (p) { var seen = {}; p.lay.lines.forEach(function (b) { var e = edge(p, b), k = e + key(b); if (e && !seen[k]) { seen[k] = 1; cnt[k] = (cnt[k] || 0) + 1; } }); });
    has.forEach(function (p) {
      if (has.length < 3) { return; }
      var L = p.lay.lines, rep = L.filter(function (b) { var e = edge(p, b); return e && cnt[e + key(b)] * 2 > has.length; }); if (!rep.length || rep.length === L.length) { return; }
      p.lay.lines = L.filter(function (b) { return rep.indexOf(b) < 0; }).concat(rep); p.lay.text = CS.pdfText(p.lay.lines);
    });
  };
  var medir = null;
  CS.pdfLinks = function (ans, lay, vp, W, H) {
    var k = Math.min(W / vp.width, H / vp.height), ox = (W - vp.width * k) / 2, oy = (H - vp.height * k) / 2, out = [], L = lay ? lay.lines : [];
    (ans || []).forEach(function (a) {
      var u = a && a.subtype === "Link" && a.rect ? CS.safeLink(a.url) : null; if (!u || out.length >= 100) { return; }
      var c0 = turn(a.rect[0], a.rect[1], lay ? lay.rot : 0), c1 = turn(a.rect[2], a.rect[3], lay ? lay.rot : 0), x0 = Math.min(c0[0], c1[0]), x1 = Math.max(c0[0], c1[0]), y0 = Math.min(c0[1], c1[1]), y1 = Math.max(c0[1], c1[1]), hit = null;
      var hits = (lay ? lay.segs : []).map(function (g) {
        var c = g.y + g.z * 0.3; if (!(c > y0 && c < y1 && Math.min(g.x1, x1) - Math.max(g.x0, x0) > g.z * 0.3)) { return null; }
        medir = medir || document.createElement("canvas").getContext("2d"); medir.font = "100px Helvetica, Arial, sans-serif"; var tot = medir.measureText(g.s).width || 1;
        var px = function (n) { return g.x0 + (g.x1 - g.x0) * medir.measureText(g.s.slice(0, n)).width / tot; }, i = 0, j = 0, re = /\S+/g, m;
        while ((m = re.exec(g.s))) { if (m.index === 0 || Math.abs(px(m.index) - x0) < Math.abs(px(i) - x0)) { i = m.index; } }
        re.lastIndex = 0; while ((m = re.exec(g.s))) { var e1 = m.index + m[0].length; if (e1 > i && (!j || Math.abs(px(e1) - x1) < Math.abs(px(j) - x1))) { j = e1; } }
        return i < j ? { g: g, i: i, s: g.s.slice(i, j).trim().replace(/[,;:]$/, "") } : null;
      }).filter(function (h) { return h && h.s; });
      var t = hits.map(function (h) { return h.s; }).join(" ").slice(0, 300);
      if (hits.length) { L.forEach(function (b, n) { b.ps.forEach(function (q) { if (!hit && q[0] === hits[0].g) { hit = { ln: b.s, at: q[1] + hits[0].i, li: n }; } }); }); }
      if (hit) { var e = 0; L[hit.li].ps.forEach(function (q) { hits.forEach(function (h) { if (q[0] === h.g) { e = Math.max(e, q[1] + h.i + h.s.length); } }); }); var t1 = hit.ln.slice(hit.at, e).trim(); if (t1 && t1.length <= 300) { t = t1; } }
      var p = vp.convertToViewportPoint(a.rect[0], a.rect[3]), q = vp.convertToViewportPoint(a.rect[2], a.rect[1]), X = Math.min(p[0], q[0]), Y = Math.min(p[1], q[1]);
      var o = { x: ox + X * k, y: oy + Y * k, w: Math.max(1, Math.abs(q[0] - p[0]) * k), h: Math.max(1, Math.abs(q[1] - p[1]) * k), url: u, text: t || u };
      if (hit && t && hit.ln.length <= 2000) { o.ln = hit.ln; o.at = hit.at; o.li = hit.li; o.nl = L.length; o.cx = CurioseaScorm.pageText.ctx(L.map(function (b) { return b.s; }), hit.li); }
      out.push(o);
    });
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
      var project = CS.newProject({ w: W, h: H }), titleHint = "", nTbl = 0, pend = [];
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
        var lay = null, ans = [];
        try {
          var tc = await page.getTextContent();
          if (p === 1) { titleHint = CS.pdfTitleLines(tc.items); }
          lay = CS.pdfLayout(tc.items, base.viewBox);
        } catch (e) { lay = null; }
        var slide = CS.newContentSlide("#ffffff");
        slide.bg = { color: "#ffffff", asset: assetId, fit: "contain" };
        if (lay && lay.tbl) { slide.tbl = true; nTbl++; }
        try { ans = await page.getAnnotations(); } catch (e) {  }
        pend.push({ slide: slide, lay: lay, ans: ans, base: base, box: base.viewBox });
        slide.imp = true;
        if (CS.A11y) { CS.A11y.applyDetected(slide, await CS.A11y.detectPdf(page)); }
        project.slides.push(slide);
        page.cleanup();
      }
      CS.pdfRepeated(pend);
      pend.forEach(function (p) {
        p.slide.alt = p.lay ? p.lay.text.slice(0, 20000) : "";
        try { var lks = CS.pdfLinks(p.ans, p.lay, p.base, W, H); if (lks.length) { p.slide.links = lks; } } catch (e) {  }
      });
      onProgress(1, "Listo: " + n + (n === 1 ? " página." : " páginas."));
      var warnings = [];
      if (project.slides.every(function (s) { return !s.alt; })) {
        warnings.push("Este PDF no tiene texto seleccionable (parece escaneado). El curso funcionará, pero conviene escribir un texto alternativo en cada diapositiva para los lectores de pantalla.");
      }
      if (nTbl) { warnings.push((nTbl === 1 ? "1 página parece tener una tabla" : nTbl + " páginas parecen tener una tabla") + ". El PDF no guarda sus filas y columnas: revisa su texto en «Accesibilidad» para que se entienda con un lector de pantalla."); }
      return { project: project, warnings: warnings, title: titleHint };
    } finally {
      try { pdf.destroy(); } catch (e) {}
    }
  };
})();
