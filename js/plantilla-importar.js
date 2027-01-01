(function () {
  "use strict";
  var CS = window.CS, h = CS.h, T = CS.Tpl, I = T.Import = {};
  var TOL = 0.02;

  async function contenidos(raw) {
    var ids = {}, por = {}, out = {};
    raw.forEach(function (r) { r.decor.concat(r.s.elements).forEach(function (e) { if (e.kind === "image" && e.asset) { ids[e.asset] = 1; } }); if (r.base.asset) { ids[r.base.asset] = 1; } });
    Object.keys(ids).forEach(function (id) { var a = CS.assets.get(id); if (a) { var k = a.type + a.w + "x" + a.h + ":" + a.blob.size; (por[k] = por[k] || []).push(id); } });
    var ks = Object.keys(por);
    for (var i = 0; i < ks.length; i++) {
      var l = por[ks[i]]; if (l.length === 1) { out[l[0]] = l[0]; continue; }
      var vistos = {};
      for (var j = 0; j < l.length; j++) {
        var u = new Uint8Array(await CS.assets.get(l[j]).blob.arrayBuffer()), x = 2166136261; for (var n = 0; n < u.length; n++) { x = Math.imul(x ^ u[n], 16777619); }
        out[l[j]] = vistos[x] || (vistos[x] = l[j]);
      }
    }
    return out;
  }
  function pinta(f) { return !f ? "" : f.type === "solid" ? f.color + (f.alpha == null ? 1 : f.alpha) : JSON.stringify([f.type, f.stops, f.angle]); }
  function linea(s) { return s ? s.color + Math.round((s.width || 1) * 2) : ""; }
  var NUM = /^((?:(?:p[áa]g(?:ina)?|page|p|diapositiva|slide|n[.º°]?)\.?\s*)?[-–—|·(<\s]*)(\d{1,3})([-–—|·)>\s]*(?:(?:de|of|sur|\/)\s*\d{1,3})?)$/i;
  function clave(e, cont, H) {
    if (e.kind === "image") { return "i|" + (cont[e.asset] || e.asset) + "|" + JSON.stringify(e.crop || 0); }
    if (e.kind !== "shape" || e.ti || e.tc) { return null; }
    var t = CS.plainText(e).replace(/\s+/g, " ").trim();
    if (t) { var m = NUM.exec(t); return m && (e.y > H * 0.7 || e.y + e.h < H * 0.25) ? "n|" + m[1].trim() + "|" + m[3].trim() : t.length > 300 ? null : "t|" + t; }
    return e.fill || e.stroke ? "s|" + e.geom + "|" + pinta(e.fill) + "|" + linea(e.stroke) : null;
  }
  function cerca(a, b, W, H) { return Math.abs(a.x - b.x) <= W * TOL && Math.abs(a.w - b.w) <= W * TOL && Math.abs(a.y - b.y) <= H * TOL && Math.abs(a.h - b.h) <= H * TOL; }
  function estilo(e) { var r = (e.paras && e.paras[0] && e.paras[0].runs[0]) || e.style || {}; return [r.font, Math.round(r.size || 0), r.color, !!r.bold].join("|"); }
  function columna(b, W, H) { return b.h > H * 0.85 && b.w < W * 0.45 && (b.x < W * 0.02 || b.x + b.w > W * 0.98); }
  function dentro(a, b) { return a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1; }
  function enMedio(b, W, H) {
    if (columna(b, W, H)) { return false; }
    var arr = (b.y + b.h) / H, aba = (H - b.y) / H, izq = (b.x + b.w) / W, der = (W - b.x) / W; if (Math.min(arr, aba) > 0.34 && Math.min(izq, der) > 0.2) { return true; }
    var cx = (b.x + b.w / 2) / W, cy = (b.y + b.h / 2) / H; return cy > 0.22 && cy < 0.78 && cx > 0.12 && cx < 0.88 && !(b.h < H * 0.03 && b.w > W * 0.4);
  }
  function solapa(a, b) { return a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1; }

  I.buscar = async function (raw, p) {
    var W = p.size.w, H = p.size.h, N = raw.length, cont = await contenidos(raw), grupos = {};
    raw.forEach(function (r, i) {
      r.k = new Map();
      r.decor.map(function (e) { return [e, 1]; }).concat(r.s.elements.map(function (e) { return [e, 0]; })).forEach(function (x) {
        var e = x[0], k = clave(e, cont, H); if (!k) { return; } r.k.set(e, k);
        var g = grupos[k] = grupos[k] || [], c = g.filter(function (y) { return cerca(y.ref, e, W, H); })[0];
        if (!c) { c = { ref: e, k: k, m: [] }; g.push(c); }
        if (!c.m[i]) { c.m[i] = { e: e, d: x[1] }; }
      });
    });
    var out = [];
    Object.keys(grupos).forEach(function (k) {
      grupos[k].forEach(function (c) {
        var en = Object.keys(c.m), n = en.length, patron = en.some(function (i) { return c.m[i].d; }); if (n * 2 <= N || (n < 2 && !patron)) { return; }
        var ps = {}; en.forEach(function (i) { var e = c.m[i].e, q = [e.x, e.y, e.w, e.h].map(function (v) { return Math.round(v); }).join(); ps[q] = ps[q] || { n: 0, e: e }; ps[q].n++; });
        c.ref = Object.keys(ps).map(function (q) { return ps[q]; }).sort(function (a, b) { return b.n - a.n; })[0].e; c.n = n; c.patron = patron;
        var b = T.box(c.ref), big = b.w * b.h > W * H * 0.4;
        if (k.charAt(0) === "n") {
          var dif = {}; en.forEach(function (i) { var v = +NUM.exec(CS.plainText(c.m[i].e).replace(/\s+/g, " ").trim())[2] - i; dif[v] = (dif[v] || 0) + 1; });
          if (Math.max.apply(null, Object.keys(dif).map(function (v) { return dif[v]; })) < n * 0.7) {
            var es = {}, vs = {}; en.forEach(function (i) { var e = c.m[i].e, q = estilo(e); es[q] = (es[q] || 0) + 1; vs[CS.plainText(e).trim()] = 1; });
            if (k !== "n||" || Math.max.apply(null, Object.keys(es).map(function (q) { return es[q]; })) * 2 <= N || Object.keys(vs).length * 2 <= n) { return; }
          }
          c.tipo = "num"; c.nombre = "Número de página"; c.on = false;
        } else if (big) {
          if (b.w < W * 0.9 || b.h < H * 0.9 || k.charAt(0) === "t") { return; }
          c.tipo = "fondo"; c.nombre = "Fondo"; c.on = true;
        } else {
          c.on = true; var top = b.y + b.h / 2 < H / 2;
          if (k.charAt(0) === "i") { c.tipo = "img"; c.nombre = b.w * b.h < W * H * 0.12 ? "Logo" : "Imagen"; }
          else if (k.charAt(0) === "t") { c.tipo = "txt"; c.nombre = b.y > H * 0.75 ? "Texto al pie" : top ? "Texto de arriba" : "Texto fijo"; }
          else { c.tipo = "forma"; c.nombre = b.h < H * 0.03 && b.w > W * 0.15 ? (top ? "Línea de arriba" : "Línea de abajo") : b.w < W * 0.03 && b.h > H * 0.15 ? "Línea vertical" : "Forma"; }
          if (enMedio(b, W, H)) { c.medio = true; c.on = false; } else { c.col = columna(b, W, H) && k.charAt(0) === "s"; }
        }
        out.push(c);
      });
    });
    out.forEach(function (c) { if (c.medio && out.some(function (d) { return d.col && dentro(T.box(c.ref), T.box(d.ref)); })) { c.medio = false; c.on = true; } });
    var fs = {}; raw.forEach(function (r) { var q = r.grad ? "" : (r.base.asset ? cont[r.base.asset] : "") + "|" + r.base.color; if (q) { fs[q] = fs[q] || { n: 0, b: r.base }; fs[q].n++; } });
    var fq = Object.keys(fs).sort(function (a, b) { return fs[b].n - fs[a].n; })[0];
    var liso = fq && fs[fq].n * 2 > N && !fs[fq].b.asset ? fs[fq].b.color : null;
    if (fq && fs[fq].n * 2 > N && (fs[fq].b.asset || CS.contrast(fs[fq].b.color, "#ffffff") > 1.02)) { out = out.filter(function (c) { return c.tipo !== "fondo"; }); out.push({ tipo: "fondo", nombre: "Fondo", on: true, n: fs[fq].n, m: [], base: fs[fq].b }); }
    if (!out.some(function (c) { return c.on; })) { return null; }
    var orden = { img: 0, forma: 1, txt: 2, fondo: 3, num: 4 }, hayF = out.some(function (c) { return c.tipo === "fondo"; }); out.sort(function (a, b) { return (a.medio ? 1 : 0) - (b.medio ? 1 : 0) || orden[a.tipo] - orden[b.tipo] || b.n - a.n; });
    return { raw: raw, els: out.slice(0, 14), total: N, p: p, liso: hayF ? null : liso };
  };
  I.recursos = function (c) { var o = []; if (!c) { return o; } c.raw.forEach(function (r) { r.decor.forEach(function (e) { if (e.asset) { o.push(e.asset); } }); if (r.base.asset) { o.push(r.base.asset); } }); return o; };

  function viva(c) { var v = [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v); return mx > 0 && (mx - mn) / mx > 0.35 && mx > 60; }
  function lejos(a, b) { return [1, 3, 5].reduce(function (t, i) { return t + Math.abs(parseInt(a.substr(i, 2), 16) - parseInt(b.substr(i, 2), 16)); }, 0) > 90; }
  async function delLogo(asset) {
    var a = CS.assets.get(asset), cv = document.createElement("canvas"); if (!a) { return []; } cv.width = cv.height = 40;
    try { var bm = await createImageBitmap(a.blob, { resizeWidth: 40, resizeHeight: 40 }), x = cv.getContext("2d"); x.drawImage(bm, 0, 0); bm.close(); var d = x.getImageData(0, 0, 40, 40).data; } catch (e) { return []; }
    var n = {}, tot = 0;
    for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) { continue; } tot++; var q = [d[i] >> 4, d[i + 1] >> 4, d[i + 2] >> 4].join(), o = n[q] = n[q] || { n: 0, s: [0, 0, 0] }; o.n++; for (var j = 0; j < 3; j++) { o.s[j] += d[i + j]; } }
    return Object.keys(n).map(function (q) { return n[q]; }).sort(function (a2, b2) { return b2.n - a2.n; }).filter(function (o) { return o.n > tot * 0.04; }).map(function (o) { return "#" + o.s.map(function (v) { v = Math.round(v / o.n); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }).filter(viva);
  }
  I.colores = async function (els) {
    var l = [];
    els.forEach(function (c) { var e = c.ref; if (!e || c.tipo === "num" || e.kind !== "shape") { return; } if (e.fill && e.fill.type === "solid") { l.push(e.fill.color); } if (e.stroke) { l.push(e.stroke.color); } if (c.tipo === "txt") { var r = e.paras && e.paras[0] && e.paras[0].runs[0]; l.push((r || e.style).color); } });
    for (var i = 0; i < els.length; i++) { if (els[i].tipo === "img") { l = l.concat(await delLogo(els[i].ref.asset)); } }
    l = l.map(function (c) { return CS.color(c, null); }).filter(function (c) { return c && viva(c); });
    var pr = l.filter(function (c) { return CS.contrast(c, "#ffffff") >= 4.5; })[0]; if (!pr) { return null; }
    var ac = l.filter(function (c) { return lejos(c, pr) && CS.contrast(c, CS.onColor(c)) >= 4.5; })[0];
    return ac ? [pr, ac] : [pr];
  };

  I.montar = async function (cand, elegidos, colores, p) {
    var q = JSON.parse(JSON.stringify(p)), W = q.size.w, H = q.size.h, t = T.make(), memo = {};
    var por = {}; q.slides.forEach(function (s) { por[s.id] = s; });
    for (var f = 0; f < elegidos.length; f++) {
      var c = elegidos[f]; if (c.tipo !== "fondo") { continue; }
      var b0 = c.base || (c.ref.kind === "image" ? { color: await media(c.ref.asset), asset: c.ref.asset } : c.ref.fill && c.ref.fill.type === "solid" ? { color: c.ref.fill.color, asset: null } : null); if (!b0) { continue; }
      t.bg = { color: b0.asset ? await media(b0.asset) : b0.color, asset: b0.asset || null };
    }
    if (cand.liso) { t.bg = { color: cand.liso, asset: null }; }
    var puestos = elegidos.filter(function (x) { return x.tipo !== "fondo"; });
    var r0 = cand.raw.filter(function (r, i) { return puestos.every(function (x) { return x.m[i]; }); })[0] || cand.raw[0], todos = r0.decor.concat(r0.s.elements), pos = function (x) { var i = cand.raw.indexOf(r0), j = x.m[i] ? todos.indexOf(x.m[i].e) : -1; return j < 0 ? 1e6 : j; };
    puestos = puestos.slice().sort(function (a, b) { return pos(a) - pos(b); });
    puestos.forEach(function (x) {
      var e = JSON.parse(JSON.stringify(x.ref)); e.id = CS.uid("e"); delete e.ti; delete e.tc; if (T.sinEnlace(e)) { cand.enlace = true; } if (x.tipo === "num") { e.num = true; CS.flatten(e); } if (e.kind === "image") { e.alt = e.alt || ""; delete e.dec; }
      x.id = e.id; t.elements.push(e);
    });
    q.tpl = t;
    for (var i = 0; i < cand.raw.length; i++) {
      var r = cand.raw[i], s = por[r.s.id]; if (!s) { continue; }
      var lista = r.decor.concat(r.s.elements), fuera = [], no = [], sale = T.on(q, s);
      puestos.forEach(function (x) {
        var m = x.m[i], igual = m && m.e;
        if (!sale) { if (igual || lista.some(function (e) { return r.k.get(e) === x.k; })) { no.push(x.id); } return; }
        if (igual) {
          var k = lista.indexOf(igual), tapa = lista.slice(0, k).some(function (e) { return fuera.indexOf(e) < 0 && !puestos.some(function (y) { return y.m[i] && y.m[i].e === e; }) && (e.kind !== "shape" || (e.fill && (e.fill.alpha == null || e.fill.alpha > 0.1))) && solapa(e, igual); });
          if (tapa) { no.push(x.id); } else { fuera.push(igual); }
          return;
        }
        var otro = lista.some(function (e) { return r.k.get(e) === x.k; });
        if (otro || lista.some(function (e) { return solapa(T.box(e), T.box(x.ref)); })) { no.push(x.id); }
      });
      var ids = {}; fuera.forEach(function (e) { ids[e.id] = 1; });
      var quita = function () { s.elements = s.elements.filter(function (e) { return !ids[e.id]; }); }; if (CS.Capas) { CS.Capas.sinMover(s, quita); } else { quita(); }
      if (no.length) { s.tno = no; }
      s.elements.forEach(function (e) { if (e.kind !== "image" || ids[e.id]) { return; } var o = r.s.elements.filter(function (y) { return y.id === e.id; })[0]; if (o && puestos.some(function (x) { return r.k.get(o) === x.k; })) { e.dec = true; } });
      if (r.decor.some(function (e) { return ids[e.id]; })) {
        var resto = r.decor.filter(function (e) { return !ids[e.id]; });
        if (!resto.length && !r.grad) { s.bg = { color: r.base.color, asset: r.base.asset || null }; }
        else {
          var key = JSON.stringify([r.base, r.grad, resto.map(function (e) { var y = Object.assign({}, e); delete y.id; return y; })]);
          if (!memo[key]) { memo[key] = await cand.aplanar({ type: "content", bg: { color: r.base.color, asset: r.base.asset || null }, elements: (r.grad ? [cand.gradRect(r.grad)] : []).concat(resto) }); }
          s.bg = { color: r.base.color, asset: memo[key] };
        }
        if (!s.bg.asset) { delete s.textOnly; delete s.det; delete s.desc; }
      }
    }
    if (colores) { q.theme.primary = colores[0]; if (colores[1]) { q.theme.secondary = colores[1]; } q.accent = q.theme.primary; CS.syncThemeTokens(q); }
    return q;
  };
  async function media(id) {
    var a = CS.assets.get(id), cv = document.createElement("canvas"); cv.width = cv.height = 1;
    try { var b = await createImageBitmap(a.blob, { resizeWidth: 1, resizeHeight: 1, resizeQuality: "high" }), x = cv.getContext("2d"); x.drawImage(b, 0, 0); b.close(); var d = x.getImageData(0, 0, 1, 1).data; return "#" + [0, 1, 2].map(function (i) { return (d[i] < 16 ? "0" : "") + d[i].toString(16); }).join(""); } catch (e) { return "#ffffff"; }
  }

  var dlg = null;
  function dibuja(cv, els, p, w, soloUno) {
    var W = p.size.w, H = p.size.h, dpr = Math.min(2, window.devicePixelRatio || 1), b = soloUno ? T.box(soloUno) : { x: 0, y: 0, w: W, h: H }, hh, k;
    if (soloUno) { k = Math.min(w / b.w, 40 / b.h, 1.2); hh = Math.max(3, b.h * k); if (b.h * k < 3) { dibujaLinea(cv, soloUno, w, dpr); return; } w = b.w * k; } else { k = w / W; hh = H * k; }
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(hh * dpr)); cv.style.width = Math.round(w) + "px"; cv.style.height = Math.round(hh) + "px";
    var x = cv.getContext("2d"), s = k * dpr;
    if (!soloUno) { x.fillStyle = "#ffffff"; x.fillRect(0, 0, cv.width, cv.height); }
    els.forEach(function (c) {
      if (c.tipo === "fondo") { var f = c.base || (c.ref.kind === "image" ? { asset: c.ref.asset, color: "#ffffff" } : { color: c.ref.fill && c.ref.fill.color || "#ffffff" }); x.fillStyle = CS.color(f.color, "#ffffff"); x.fillRect(0, 0, cv.width, cv.height); var im = f.asset && CS.image(f.asset); if (im) { CS.LayoutDraw.drawCover(x, im, 0, 0, cv.width, cv.height, "cover"); } return; }
      x.save(); x.translate(-b.x * s, -b.y * s); CS.Render.drawElement(x, c.ref, s, {}); x.restore();
    });
  }
  function dibujaLinea(cv, e, w, dpr) { var x = cv.getContext("2d"); cv.width = w * dpr; cv.height = 3 * dpr; cv.style.width = w + "px"; cv.style.height = "3px"; x.fillStyle = (e.fill && e.fill.type === "solid" && e.fill.color) || (e.stroke && e.stroke.color) || "#747974"; x.fillRect(0, 0, cv.width, cv.height); }
  function clara(cv) {
    var d; try { d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; } catch (e) { return false; }
    var n = 0, c = 0, tot = Math.ceil(d.length / 12); for (var i = 0; i < d.length; i += 12) { if (d[i + 3] < 128) { continue; } n++; if (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] > 205) { c++; } } return n > 0 && n < tot * 0.9 && c / n > 0.6;
  }
  async function fondoDe(cand) {
    var f = cand.els.filter(function (c) { return c.tipo === "fondo"; })[0], b = (f && (f.base || (f.ref.kind === "image" ? { asset: f.ref.asset } : { color: f.ref.fill && f.ref.fill.color }))) || cand.raw[cand.raw.length > 1 ? 1 : 0].base;
    var c = b.asset ? await media(b.asset) : CS.color(b.color, "#ffffff"); return CS.contrast(c, "#ffffff") >= 2 ? c : "#505650";
  }
  I.preguntar = async function (cand) {
    var E = CS.Editor, p = E.project, els = cand.els, n0 = cand.total, done;
    var fin = new Promise(function (r) { done = r; });
    var pag = { type: "content", bg: {}, elements: els.filter(function (c) { return c.ref; }).map(function (c) { return c.ref; }).concat(els.filter(function (c) { return c.base && c.base.asset; }).map(function (c) { return { kind: "image", asset: c.base.asset }; })) };
    await CS.ensureImages(pag, "plantilla-importar");
    var cols = await I.colores(els.filter(function (c) { return c.on; })), oscuro = await fondoDe(cand);
    if (dlg) { dlg.remove(); }
    dlg = h("dialog", { class: "tpi-dlg", id: "dlg-tpl", "aria-labelledby": "tpi-h" });
    var x = h("button", { type: "button", class: "tpi-x", id: "tpi-x", "aria-label": "Cerrar" }); x.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var pv = h("canvas", { class: "tpi-pv", role: "img", "aria-label": "Así queda la plantilla" }), ul = h("ul", { class: "tpi-l", "aria-labelledby": "tpi-h" }), sols = [], usa;
    function marcados() { return els.filter(function (c) { return c.ck.checked; }); }
    function pinta2() { dibuja(pv, marcados().slice().sort(function (a, b) { return (a.tipo === "fondo" ? 0 : 1) - (b.tipo === "fondo" ? 0 : 1); }), p, 290); usa.disabled = !marcados().length; }
    els.forEach(function (c, i) {
      c.ck = h("input", { type: "checkbox", id: "tpi-" + i, "aria-describedby": "tpi-d" + i }); c.ck.checked = c.on; c.ck.addEventListener("change", pinta2);
      var cv;
      if (c.tipo === "txt") { cv = h("span", { class: "tpi-mt", "aria-hidden": "true", text: CS.plainText(c.ref).replace(/\s+/g, " ").trim() }); }
      else if (c.tipo === "num") { cv = h("b", { "aria-hidden": "true", text: "12" }); }
      else { cv = h("canvas", { "aria-hidden": "true" }); sols.push(function () { if (c.tipo === "fondo") { dibuja(cv, [c], p, 64); } else { dibuja(cv, [c], p, 112, c.ref); if (clara(cv)) { cv.parentNode.style.background = oscuro; cv.parentNode.classList.add("osc"); } } }); }
      var sub = c.tipo === "num" ? "No hace falta: el curso ya lo enseña" : i === 0 ? (c.n === n0 && n0 === 1 ? "En 1 diapositiva" : "En " + c.n + " de " + n0 + " diapositivas") : "En " + c.n + " de " + n0;
      ul.appendChild(h("li", null, [h("label", { class: "tpi-i", for: "tpi-" + i }, [c.ck, h("span", { class: "tpi-m" }, [cv]), h("span", { class: "tpi-t" }, [h("b", { text: c.nombre }), h("span", { class: "tpi-s", id: "tpi-d" + i }, [h("span", { text: sub })].concat(c.medio ? [document.createTextNode(" "), h("span", { class: "tpi-me", text: "Está en medio, donde va el contenido" })] : []))])])]));
    });
    var ckc = null, kids = [h("p", { class: "tpi-p", id: "tpi-p", text: "Esto se repite en casi todas las diapositivas. Lo ponemos una sola vez y saldrá en todo el curso, también en las actividades que añadas o crees con tu IA." }), h("div", { class: "tpi-g" }, [pv, ul])];
    if (cols) {
      ckc = h("input", { type: "checkbox", id: "tpi-col" });
      kids.push(h("label", { class: "tpi-c", for: "tpi-col" }, [ckc, h("span", { text: "Usar también sus colores" }), h("span", { class: "tpi-sw", "aria-hidden": "true" }, cols.map(function (c) { var i = h("i"); i.style.background = c; return i; }))]));
    }
    var deja = h("button", { type: "button", class: "btn ghost", id: "tpi-no", text: "Dejarlo como está" }); usa = h("button", { type: "button", class: "btn", id: "tpi-si", text: "Usar como plantilla" });
    dlg.appendChild(h("div", { class: "tpi-top" }, [h("h2", { id: "tpi-h", text: "Tu PowerPoint tiene una plantilla" }), x]));
    dlg.appendChild(h("div", { class: "tpi-bd" }, kids)); dlg.appendChild(h("div", { class: "tpi-ft" }, [deja, usa]));
    document.body.appendChild(dlg);
    var acabado = false;
    function cierra(si) { if (acabado) { return; } acabado = true; CS.unpin("plantilla-importar"); if (dlg.open) { dlg.close(); } dlg.remove(); if (!si) { I.soltar(cand, p); } done(si); }
    x.addEventListener("click", function () { cierra(false); }); deja.addEventListener("click", function () { cierra(false); }); dlg.addEventListener("close", function () { cierra(false); });
    usa.addEventListener("click", async function () {
      if (usa.disabled || E.project !== p) { return; } usa.disabled = deja.disabled = true;
      var el = marcados(), ty = !!(ckc && ckc.checked), q; try { q = await I.montar(cand, el, ty ? cols : null, p); } catch (e) { usa.disabled = deja.disabled = false; E.toast("No se ha podido poner la plantilla. Vuelve a intentarlo o déjalo como está."); return; }
      acabado = true; CS.unpin("plantilla-importar"); dlg.close(); dlg.remove();
      CS.History.replace(q, E.cur); E.dirty = true;
      E.toast("Plantilla puesta en " + T.count(E.project) + " pantallas. Se cambia en Diseño › Plantilla. Ctrl+Z para deshacer." + (cand.enlace ? " Sin enlaces: en la plantilla no se pueden poner." : "")); done(true);
    });
    dlg.showModal(); pinta2(); sols.forEach(function (f) { f(); }); usa.focus();
    return fin;
  };
  I.soltar = function (cand, p) { if (CS.Editor.project !== p) { return; } var us = CS.usedAssets(p); I.recursos(cand).forEach(function (id) { if (!us.has(id) && CS.assets.has(id)) { CS.removeAsset(id); } }); };
})();
