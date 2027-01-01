(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$;
  var X = CS.Ex = {};
  X.TYPES = ["cloze", "order", "match"];
  X.NAMES = { cloze: "Huecos", order: "Ordenar", match: "Relacionar" };
  X.is = function (s) { return !!(s && s.type === "question" && X.TYPES.indexOf(s.qtype) >= 0); };
  var MAXB = 20;

  X.parse = function (t) {
    t = String(t == null ? "" : t);
    var segs = [], blanks = [], re = /\[([^\[\]\n]{1,120})\]/g, m, last = 0;
    while ((m = re.exec(t)) && blanks.length < MAXB) {
      var alts = m[1].split("|").map(function (x) { return x.replace(/\s+/g, " ").trim().slice(0, 100); }).filter(Boolean).slice(0, 5);
      if (!alts.length) { continue; }
      segs.push(t.slice(last, m.index)); blanks.push(alts); last = re.lastIndex;
    }
    segs.push(t.slice(last));
    return { segs: segs, blanks: blanks };
  };
  X.BAD_BRACKETS = "Hay corchetes sin hueco: revisa que cada hueco tenga [ y ] y una palabra dentro (como mucho 20 huecos).";
  X.badBrackets = function (t) { return /[\[\]]/.test(X.parse(t).segs.join("")); };
  X.badSpot = function (t) {
    t = String(t == null ? "" : t);
    var ok = [], re = /\[([^\[\]\n]{1,120})\]/g, m, n = 0;
    while ((m = re.exec(t))) {
      var good = n < MAXB && m[1].split("|").some(function (x) { return x.trim(); });
      if (good) { ok.push([m.index, re.lastIndex]); n++; }
    }
    for (var i = 0; i < t.length; i++) {
      if (t[i] !== "[" && t[i] !== "]") { continue; }
      if (ok.some(function (r) { return i >= r[0] && i < r[1]; })) { continue; }
      var a = Math.max(0, i - 18), b = Math.min(t.length, i + 22);
      while (a > 0 && a > i - 30 && /\S/.test(t[a - 1])) { a--; }
      while (b < t.length && b < i + 34 && /\S/.test(t[b])) { b++; }
      return (a > 0 ? "…" : "") + t.slice(a, b).replace(/\s+/g, " ").trim() + (b < t.length ? "…" : "");
    }
    return null;
  };
  X.badMsg = function (t) { if (!X.badBrackets(t)) { return null; } var sp = X.badSpot(t); return X.BAD_BRACKETS + (sp ? " Revisa este trozo: «" + sp + "»." : ""); };
  X.distract = function (s) { return String(s.distract || "").split(",").map(function (x) { return x.replace(/\s+/g, " ").trim().slice(0, 100); }).filter(Boolean).slice(0, 10); };

  var DEF = window.LzCursoTextos.EJERCICIOS;
  X.newItem = function (t) { return { id: CS.uid("o"), text: t || "" }; };
  X.newPair = function (l, r) { return { id: CS.uid("o"), l: l || "", r: r || "" }; };
  X.make = function (qtype, lang) {
    var d = DEF[CS.cl(lang)][qtype];
    var q = { id: CS.uid("s"), type: "question", qtype: qtype, prompt: d.prompt, options: [], fbOk: "", fbKo: "", tries: 2 };
    if (qtype === "cloze") { q.text = d.text; q.mode = "drag"; q.distract = d.distract; q.mix = true; q.loose = false; }
    if (qtype === "order") { q.items = d.items.map(X.newItem); }
    if (qtype === "match") { q.pairs = d.pairs.map(function (p) { return X.newPair(p[0], p[1]); }); q.mode = "lines"; }
    q.ej = X.sig(q);
    return q;
  };
  X.sig = function (q) {
    var t = [q.prompt, q.text || "", q.distract || ""].concat((q.items || []).map(function (x) { return x.text; }), (q.pairs || []).map(function (x) { return x.l + ">" + x.r; })).join("\u0001"), hh = 5381;
    for (var i = 0; i < t.length; i++) { hh = ((hh * 33) ^ t.charCodeAt(i)) >>> 0; }
    return "x" + hh.toString(36);
  };
  X.isSample = function (q) { return X.is(q) && typeof q.ej === "string" && q.ej === X.sig(q); };

  X.retype = function (s, want, lang) {
    var fresh = X.TYPES.indexOf(want) >= 0 ? X.make(want, lang) : CS.newQuestion(want, lang);
    var tr0 = s.tries;
    ["options", "text", "mode", "distract", "mix", "loose", "items", "pairs", "part", "tries", "noShuf", "ej", "prompt", "promptRt", "fbOk", "fbOkRt", "fbKo", "fbKoRt"].forEach(function (k) { delete s[k]; });
    Object.keys(fresh).forEach(function (k) { if (k !== "id" && k !== "type") { s[k] = fresh[k]; } });
    if (tr0 != null && (X.is(s) || tr0 !== 2)) { s.tries = tr0; }
    if (!X.is(s)) { s.prompt = ""; }
  };
  X.filledItem = function (o) { return !!(String(o.text || "").trim() || (o.img && o.img.asset && CS.assets.has(o.img.asset))); };
  function filledSide(t, im) { return !!(String(t || "").trim() || (im && im.asset && CS.assets.has(im.asset))); }

  X.issues = function (q) {
    var out = [];
    if (!String(q.prompt || "").trim()) { out.push("Escribe el enunciado."); }
    if (q.qtype === "cloze") {
      var pc0 = X.parse(q.text), n = pc0.blanks.length;
      if (!n) { out.push("Pon al menos un hueco: escribe la palabra entre [corchetes]."); }
      if (X.badBrackets(q.text)) { out.push(X.badMsg(q.text)); }
    } else if (q.qtype === "order") {
      var ni = (q.items || []).filter(X.filledItem).length;
      if (ni < 3) { out.push("Escribe al menos 3 elementos."); }
      if ((q.items || []).some(function (o) { return !X.filledItem(o); }) && (q.items || []).length > 3) { out.push("Hay elementos vacíos: escríbelos o quítalos."); }
    } else if (q.qtype === "match") {
      var ps = q.pairs || [], full = ps.filter(function (p) { return filledSide(p.l, p.li) && filledSide(p.r, p.ri); }).length;
      if (full < 2) { out.push("Completa al menos 2 parejas (los dos lados)."); }
      if (ps.some(function (p) { return filledSide(p.l, p.li) !== filledSide(p.r, p.ri); })) { out.push("Hay parejas con un solo lado: completa el otro o quítalas."); }
    }
    CS.Img.issues(q).forEach(function (x) { out.push(x.text); });
    return out;
  };

  X.clean = function (s, q, pq) {
    q.options = [];
    q.tries = Math.round(CS.num(s.tries, 1, 10, 2));
    if (q.qtype === "cloze") {
      q.text = CS.str(s.text, 3000); q.mode = ["drag", "select", "write"].indexOf(s.mode) >= 0 ? s.mode : "drag";
      q.distract = CS.str(s.distract, 1000); q.mix = s.mix !== false; q.loose = s.loose === true;
      if (s.part === true) { q.part = true; }
    } else if (q.qtype === "order") {
      q.items = (Array.isArray(s.items) ? s.items : []).slice(0, 8).map(function (o) { var x = X.newItem(CS.str(o && o.text, 300)), r = o && CS.Img.clean(o.img, pq); if (r) { x.img = r; } return x; });
      while (q.items.length < 3) { q.items.push(X.newItem("")); }
      if (s.part === true) { q.part = true; }
    } else {
      q.pairs = (Array.isArray(s.pairs) ? s.pairs : []).slice(0, 8).map(function (o) {
        var x = X.newPair(CS.str(o && o.l, 300), CS.str(o && o.r, 300)), a = o && CS.Img.clean(o.li, pq), b = o && CS.Img.clean(o.ri, pq);
        if (a) { x.li = a; } if (b) { x.ri = b; } return x;
      });
      while (q.pairs.length < 2) { q.pairs.push(X.newPair("", "")); }
      q.mode = s.mode === "box" ? "box" : "lines";
      if (s.part === true) { q.part = true; }
    }
    if (typeof s.ej === "string" && /^x[a-z0-9]{1,12}$/.test(s.ej)) { q.ej = s.ej; }
    return q;
  };

  X.forEngine = function (s, qi, F) {
    qi.tries = s.tries;
    if (s.qtype === "cloze") { qi.text = s.text; qi.mode = s.mode; qi.distract = X.distract(s); qi.mix = s.mix !== false; qi.loose = s.loose === true; if (s.part === true) { qi.part = true; } }
    if (s.qtype === "order") {
      qi.items = s.items.filter(X.filledItem).map(function (o) { var x = { text: String(o.text || "").trim() }, r = CS.Img.forEngine(o.img, F.img); if (r) { x.img = r; } return x; });
      if (s.part === true) { qi.part = true; }
    }
    if (s.qtype === "match") {
      qi.mode = s.mode; if (s.part === true) { qi.part = true; }
      qi.pairs = s.pairs.filter(function (p) { return filledSide(p.l, p.li) && filledSide(p.r, p.ri); }).map(function (p) {
        var x = { l: String(p.l || "").trim(), r: String(p.r || "").trim() }, a = CS.Img.forEngine(p.li, F.img), b = CS.Img.forEngine(p.ri, F.img);
        if (a) { x.li = a; } if (b) { x.ri = b; } return x;
      });
    }
    return qi;
  };
  X.text = function (s) {
    if (s.qtype === "cloze") { return [s.prompt, String(s.text || "").replace(/\[([^\[\]\n]{1,120})\]/g, "____")].join("\n"); }
    if (s.qtype === "order") { return [s.prompt].concat((s.items || []).map(function (o) { return "- " + (o.text || CS.Img.altOf(o.img)); })).join("\n"); }
    return [s.prompt].concat((s.pairs || []).map(function (p) { return "- " + (p.l || CS.Img.altOf(p.li)) + " ↔ " + (p.r || CS.Img.altOf(p.ri)); })).join("\n");
  };

  function xhash(s) { var hh = 2166136261; for (var i = 0; i < s.length; i++) { hh ^= s.charCodeAt(i); hh = Math.imul(hh, 16777619); } return hh >>> 0; }
  function xperm(n, seed) {
    var a = [], i, r = seed || 1;
    for (i = 0; i < n; i++) { a.push(i); }
    for (i = n - 1; i > 0; i--) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; var j = (r >>> 8) % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    if (n > 1 && a.every(function (v, x) { return v === x; })) { a.push(a.shift()); }
    return a;
  }
  X.view = function (eng) {
    var n = eng.qtype === "order" ? eng.items.length : eng.pairs.length;
    var key = eng.qtype + "|" + eng.prompt + "|" + n + "|" + (eng.qtype === "order" ? eng.items.map(function (x) { return x.text; }).join("|") : eng.pairs.map(function (x) { return x.l + ">" + x.r; }).join("|"));
    return xperm(n, xhash(key));
  };

  function clip(ctx, wrap, t, w, n) {
    var ls = wrap(ctx, t, w); if (ls.length <= n) { return ls; }
    var out = ls.slice(0, n), last = out[n - 1];
    while (last && ctx.measureText(last + "…").width > w) { last = last.replace(/\s*\S+$/, ""); if (!/\s/.test(last)) { last = last.slice(0, -1); } }
    out[n - 1] = (last || "") + "…"; return out;
  }
  X.draw = function (ctx, slide, o) {
    var fs = o.fs, pad = o.pad, cw = o.cw, H = o.H, y = o.y, wrap = o.wrap, font = function (w, n) { return w + " " + fs(n) + "px " + CS.fontStack("Manrope"); };
    var box = function (x, yy, w, hh) { ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(x, yy, w, hh, 10 * o.s); } else { ctx.rect(x, yy, w, hh); } ctx.stroke(); };
    ctx.strokeStyle = "#d1d5db"; ctx.lineWidth = Math.max(1, 2 * o.s); ctx.fillStyle = "#111827";
    if (slide.qtype === "cloze") {
      var pc = X.parse(slide.text), t = pc.segs.map(function (sg, i) { return sg + (i < pc.blanks.length ? "__________" : ""); }).join("");
      var ws = slide.mode === "write" ? [] : pc.blanks.map(function (b) { return b[0]; }).concat(X.distract(slide));
      if (slide.mix !== false) { ws = ws.slice().sort(function (a, b) { return a.localeCompare(b); }); }
      var bottom = H - pad * 0.9, room = bottom - y;
      var bank = function (cs, draw) {
        if (!ws.length) { return 0; }
        ctx.font = font("600", cs); var x = pad, yy = y, rowH = fs(cs * 2), gap = fs(cs * 0.45);
        ws.forEach(function (w) { var ww = Math.min(cw, ctx.measureText(w).width + fs(cs * 1.6)); if (x + ww > pad + cw) { x = pad; yy += rowH + gap; } if (draw) { box(x, yy, ww, rowH); ctx.fillText(w, x + fs(cs * 0.8), yy + fs(cs * 0.5)); } x += ww + gap; });
        return yy - y + rowH + fs(16);
      };
      var paras = String(t).split("\n"), lines = function (sz) { ctx.font = font("400", sz); var out = []; paras.forEach(function (par) { out = out.concat(wrap(ctx, par, cw)); }); return out; };
      var pick = null;
      [18, 15, 13, 11].some(function (cs) { var bh = bank(cs, false); for (var sz = 21; sz >= 11; sz--) { var ls = lines(sz); if (bh + ls.length * fs(sz * 1.45) <= room) { pick = { cs: cs, sz: sz, ls: ls }; return true; } } return false; });
      if (!pick) { var ls0 = lines(11), fit = Math.max(1, Math.floor((room - bank(11, false)) / fs(11 * 1.45))); if (ls0.length > fit) { ls0 = ls0.slice(0, fit); ls0[fit - 1] = clip(ctx, wrap, ls0[fit - 1] + " …", cw, 1)[0]; } pick = { cs: 11, sz: 11, ls: ls0 }; }
      y += bank(pick.cs, true);
      ctx.font = font("400", pick.sz); ctx.fillStyle = "#111827";
      pick.ls.forEach(function (l) { ctx.fillText(l, pad, y); y += fs(pick.sz * 1.45); });
      return;
    }
    var D = CS.LayoutDraw, img = function (ref, x, yy, w, hh) { if (ref && ref.asset) { D.drawRef(ctx, ref, { x: x, y: yy, w: w, h: hh }, o.k * o.s, 6 * o.s); ctx.textBaseline = "top"; return true; } return false; };
    if (slide.qtype === "order") {
      var its = (slide.items || []).filter(X.filledItem), v = X.view({ qtype: "order", prompt: slide.prompt, items: its.map(function (x) { return { text: String(x.text || "").trim() }; }) });
      var bh = Math.min(fs(56), (H - pad * 1.2 - y) / Math.max(1, its.length) - fs(10));
      v.forEach(function (ix) {
        var it = its[ix]; if (!it || y > H - pad * 1.2) { return; }
        box(pad, y, cw, bh); box(pad + fs(12), y + bh / 2 - fs(14), fs(28), fs(28));
        var tx = pad + fs(56); if (img(it.img, tx, y + fs(6), fs(56), bh - fs(12))) { tx += fs(66); }
        ctx.fillStyle = "#111827"; ctx.font = font("400", bh > fs(46) ? 18 : 15);
        var ol = clip(ctx, wrap, it.text || CS.Img.altOf(it.img), pad + cw - tx - fs(12), 2), lh = fs(bh > fs(46) ? 21 : 17);
        ol.forEach(function (l, li) { ctx.fillText(l, tx, y + bh / 2 - ol.length * lh / 2 + li * lh); });
        y += bh + fs(10);
      });
      return;
    }
    var ps = (slide.pairs || []).filter(function (p) { return filledSide(p.l, p.li) && filledSide(p.r, p.ri); }), vr = X.view({ qtype: "match", prompt: slide.prompt, pairs: ps.map(function (p) { return { l: String(p.l || "").trim(), r: String(p.r || "").trim() }; }) });
    var colW = (cw - fs(40)) / 2, rh = Math.min(fs(56), (H - pad * 1.2 - y) / Math.max(1, ps.length) - fs(10));
    ps.forEach(function (p, i) {
      if (y > H - pad * 1.2) { return; }
      var r = ps[vr[i]];
      [[pad, (i + 1) + ".", p.l, p.li], [pad + colW + fs(40), String.fromCharCode(65 + i) + ")", r.r, r.ri]].forEach(function (c) {
        box(c[0], y, colW, rh); ctx.fillStyle = "#111827"; ctx.font = font("700", 18); ctx.fillText(c[1], c[0] + fs(12), y + rh / 2 - fs(10));
        var tx = c[0] + fs(48); if (img(c[3], tx, y + fs(6), fs(56), rh - fs(12))) { tx += fs(66); }
        ctx.fillStyle = "#111827"; ctx.font = font("400", rh > fs(46) ? 16 : 14);
        var ml = clip(ctx, wrap, c[2] || CS.Img.altOf(c[3]), c[0] + colW - tx - fs(10), 2), mh = fs(rh > fs(46) ? 19 : 16);
        ml.forEach(function (l, li) { ctx.fillText(l, tx, y + rh / 2 - ml.length * mh / 2 + li * mh); });
      });
      y += rh + fs(10);
    });
  };

  var openImg = {};
  function seg(name, legend, opts, val, on) {
    var fs = h("fieldset", { class: "xseg" }, [h("legend", { text: legend })]), row = h("div", { class: "xseg-row" });
    opts.forEach(function (o) {
      var id = name + "-" + o[0], r = h("input", { type: "radio", name: name, id: id, value: o[0] }); r.checked = o[0] === val;
      r.addEventListener("change", function () { if (r.checked) { on(o[0]); } });
      row.appendChild(h("label", { class: "xseg-opt", for: id }, [r, h("span", { text: o[1] })]));
    });
    fs.appendChild(row); return fs;
  }
  function triesField(s, c, id2) {
    var id = id2 || "x-tries", i = h("input", { type: "number", min: "1", max: "10", step: "1", id: id, class: "x-num", "aria-describedby": id + "-h" }); i.value = String(s.tries || 2);
    i.addEventListener("change", function () { var v = parseInt(i.value, 10); s.tries = isFinite(v) ? Math.max(1, Math.min(10, v)) : 2; i.value = String(s.tries); if (s.tries === 2 && !X.is(s)) { delete s.tries; } c.touch(); });
    return h("div", { class: "field" }, [h("label", { for: id, text: "Intentos" }), i, h("p", { class: "hint", id: id + "-h", text: "Cuántas veces puede comprobar el alumno antes de ver la solución (de 1 a 10)." })]);
  }
  X.triesField = triesField;
  function imgBtn(label, id, open) {
    var b = h("button", { type: "button", class: "tbtn icon x-imgbtn", id: id, "aria-label": label, title: label, "aria-expanded": open ? "true" : "false" });
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg>';
    return b;
  }
  function delBtn(label, id, disabled, on) {
    var b = h("button", { type: "button", class: "tbtn icon danger", id: id, "aria-label": label, title: label, disabled: disabled ? "disabled" : null, onclick: on });
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    return b;
  }
  function picker(s, owner, key, c) {
    var sl = CS.Img.slots(s).filter(function (x) { return x.owner === owner && x.key === key; })[0];
    return sl ? h("div", { class: "x-pick" }, [CS.ImagePicker.field(sl, c.pickerOpts(c.paint))]) : null;
  }

  X.editor = function (card, s, c) {
    if (s.qtype === "cloze") { clozeEd(card, s, c); }
    if (s.qtype === "order") { orderEd(card, s, c); }
    if (s.qtype === "match") { matchEd(card, s, c); }
    card.appendChild(triesField(s, c));
  };

  function clozeEd(card, s, c) {
    var ta = h("textarea", { id: "x-text", rows: "5", maxlength: "3000", class: "x-text", spellcheck: "true", "aria-describedby": "x-text-h x-gaps" }); ta.value = s.text || "";
    var gaps = h("p", { class: "hint x-gaps", id: "x-gaps", "aria-live": "polite" });
    function paintGaps() {
      var b = X.parse(s.text).blanks; gaps.innerHTML = ""; gaps.classList.toggle("warn", X.badBrackets(s.text));
      if (!b.length) { gaps.textContent = "Todavía no hay huecos."; if (X.badBrackets(s.text)) { gaps.appendChild(document.createTextNode(" ")); gaps.appendChild(h("span", { class: "x-gapwarn", text: X.badMsg(s.text) })); } return; }
      gaps.appendChild(document.createTextNode(b.length === 1 ? "1 hueco: " : b.length + " huecos: "));
      b.forEach(function (alts, i) { if (i) { gaps.appendChild(document.createTextNode(" · ")); } gaps.appendChild(h("mark", { class: "x-gap", text: alts.join(" | ") })); });
      if (X.badBrackets(s.text)) { gaps.appendChild(document.createTextNode(" ")); gaps.appendChild(h("span", { class: "x-gapwarn", text: X.badMsg(s.text) })); }
    }
    ta.addEventListener("input", function () { s.text = ta.value; c.touch(); paintGaps(); c.paint(); });
    card.appendChild(h("div", { class: "field" }, [h("label", { for: "x-text", text: "Texto (pon los huecos entre [corchetes])" }), ta,
      h("p", { class: "hint", id: "x-text-h", text: "Por ejemplo: «usa siempre los [guantes] indicados». Para admitir otra forma al escribir, sepárala con una barra: [guantes|guante]." }), gaps]));
    paintGaps();
    card.appendChild(seg("x-mode", "Cómo responde el alumno", [["drag", "Arrastrar palabras"], ["select", "Elegir de una lista"], ["write", "Escribir"]], s.mode || "drag", function (v) { s.mode = v; c.touch(); c.rerender("x-mode-" + v); }));
    if (s.mode !== "write") {
      var di = h("input", { type: "text", id: "x-distract", maxlength: "1000", placeholder: "Separadas por comas" }); di.value = s.distract || "";
      di.addEventListener("input", function () { s.distract = di.value; c.touch(); });
      card.appendChild(h("div", { class: "field" }, [h("label", { for: "x-distract", text: "Palabras de distracción (opcional)" }), di]));
      var mx = h("input", { type: "checkbox", id: "x-mix" }); mx.checked = s.mix !== false;
      mx.addEventListener("change", function () { s.mix = mx.checked; c.touch(); });
      card.appendChild(h("label", { class: "check", for: "x-mix" }, [mx, " Mezclar el orden de las palabras"]));
    } else {
      var lo = h("input", { type: "checkbox", id: "x-loose" }); lo.checked = s.loose === true;
      lo.addEventListener("change", function () { s.loose = lo.checked; c.touch(); });
      card.appendChild(h("label", { class: "check", for: "x-loose" }, [lo, " Escribir: no distinguir mayúsculas ni tildes"]));
    }
    partBox(card, s, c, "todos los huecos son correctos", "cada hueco acertado");
  }

  function moveIn(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) { return false; } var t = arr[i]; arr[i] = arr[j]; arr[j] = t; return true; }

  function orderEd(card, s, c) {
    var fs = h("fieldset", { class: "x-list" }, [h("legend", { text: "Elementos en el orden correcto" })]);
    var dragI = -1;
    s.items.forEach(function (it, i) {
      var inp = h("input", { type: "text", id: "x-item-" + i, maxlength: "300", placeholder: "Elemento " + (i + 1), "aria-describedby": "x-order-h" }); inp.value = it.text || "";
      inp.addEventListener("input", function () { it.text = inp.value; c.touch(); c.paint(); });
      inp.addEventListener("keydown", function (e) {
        if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) { return; }
        e.preventDefault(); var d = e.key === "ArrowUp" ? -1 : 1;
        if (moveIn(s.items, i, d)) { c.touch(); c.rerender("x-item-" + (i + d)); c.announce("Elemento movido a la posición " + (i + d + 1) + " de " + s.items.length + "."); }
      });
      var handle = h("span", { class: "x-handle", "aria-hidden": "true", text: "⋮⋮" });
      var open = !!(it.img || openImg[it.id]);
      var ib = imgBtn("Imagen del elemento " + (i + 1), "x-iimg-" + i, open);
      ib.addEventListener("click", function () { openImg[it.id] = !openImg[it.id]; if (!openImg[it.id] && it.img) { openImg[it.id] = true; } c.rerender("x-iimg-" + i); });
      var del = delBtn("Eliminar el elemento " + (i + 1), "x-idel-" + i, s.items.length <= 3, function () { s.items.splice(i, 1); c.touch(); c.rerender("x-item-" + Math.max(0, i - 1)); c.announce("Elemento eliminado."); });
      var row = h("div", { class: "x-row", draggable: "true" }, [handle, h("label", { class: "visually-hidden", for: "x-item-" + i, text: "Elemento " + (i + 1) }), inp, ib, del]);
      row.addEventListener("dragstart", function (e) { if (e.target !== row) { return; } dragI = i; try { e.dataTransfer.setData("text/plain", "x"); } catch (er) {  } });
      row.addEventListener("dragover", function (e) { if (dragI >= 0) { e.preventDefault(); } });
      row.addEventListener("drop", function (e) { e.preventDefault(); if (dragI < 0 || dragI === i) { return; } var m = s.items.splice(dragI, 1)[0]; s.items.splice(i, 0, m); dragI = -1; c.touch(); c.rerender("x-item-" + i); c.announce("Elemento movido a la posición " + (i + 1) + " de " + s.items.length + "."); });
      fs.appendChild(row);
      if (open) { fs.appendChild(picker(s, it, "img", c)); }
    });
    fs.appendChild(h("p", { class: "hint", id: "x-order-h", text: "Escríbelos en el orden correcto: el curso los desordena. Para mover uno, arrástralo o pulsa Alt + flecha arriba o abajo." }));
    card.appendChild(fs);
    card.appendChild(h("div", { class: "x-addrow" }, [h("button", { type: "button", class: "btn ghost sm", id: "x-add", text: "+ Añadir elemento", disabled: s.items.length >= 8 ? "disabled" : null,
      onclick: function () { s.items.push(X.newItem("")); c.touch(); c.rerender("x-item-" + (s.items.length - 1)); } }), h("span", { class: "hint", text: "(de 3 a 8)" })]));
    partBox(card, s, c, "todo el orden es correcto", "cada elemento en su sitio");
  }
  function partBox(card, s, c, todo, cada) {
    var pt = h("input", { type: "checkbox", id: "x-part", "aria-describedby": "x-part-h" }); pt.checked = s.part !== true;
    pt.addEventListener("change", function () { if (pt.checked) { delete s.part; } else { s.part = true; } c.touch(); });
    card.appendChild(h("label", { class: "check", for: "x-part" }, [pt, " Dar por buena la respuesta solo si " + todo]));
    card.appendChild(h("p", { class: "hint", id: "x-part-h", text: "Si la desmarcas, " + cada + " suma su parte de la nota." }));
  }

  function matchEd(card, s, c) {
    var fs = h("fieldset", { class: "x-list" }, [h("legend", { text: "Parejas" })]);
    s.pairs.forEach(function (p, i) {
      var side = function (k, ik, lbl, ph) {
        var inp = h("input", { type: "text", id: "x-p" + k + "-" + i, maxlength: "300", placeholder: ph }); inp.value = p[k] || "";
        inp.addEventListener("input", function () { p[k] = inp.value; c.touch(); c.paint(); });
        var key = p.id + ik, open = !!(p[ik] || openImg[key]);
        var ib = imgBtn("Imagen de " + lbl, "x-p" + ik + "-" + i, open);
        ib.addEventListener("click", function () { openImg[key] = !openImg[key] || !!p[ik]; c.rerender("x-p" + ik + "-" + i); });
        return { nodes: [h("label", { class: "visually-hidden", for: "x-p" + k + "-" + i, text: lbl.charAt(0).toUpperCase() + lbl.slice(1) }), inp, ib], open: open, ik: ik };
      };
      var L = side("l", "li", "la pareja " + (i + 1) + ", izquierda", "Concepto " + (i + 1)), R = side("r", "ri", "la pareja " + (i + 1) + ", derecha", "Pareja " + (i + 1));
      var del = delBtn("Eliminar la pareja " + (i + 1), "x-pdel-" + i, s.pairs.length <= 2, function () { s.pairs.splice(i, 1); c.touch(); c.rerender("x-pl-" + Math.max(0, i - 1)); c.announce("Pareja eliminada."); });
      fs.appendChild(h("div", { class: "x-row x-pair" }, L.nodes.concat([h("span", { class: "x-arrow", "aria-hidden": "true", text: "⇄" })], R.nodes, [del])));
      if (L.open) { fs.appendChild(picker(s, p, "li", c)); }
      if (R.open) { fs.appendChild(picker(s, p, "ri", c)); }
    });
    fs.appendChild(h("p", { class: "hint", text: "Escribe cada concepto con su pareja: el curso desordena la columna de la derecha. Cada lado puede llevar una imagen." }));
    card.appendChild(fs);
    card.appendChild(h("div", { class: "x-addrow" }, [h("button", { type: "button", class: "btn ghost sm", id: "x-add", text: "+ Añadir pareja", disabled: s.pairs.length >= 8 ? "disabled" : null,
      onclick: function () { s.pairs.push(X.newPair("", "")); c.touch(); c.rerender("x-pl-" + (s.pairs.length - 1)); } }), h("span", { class: "hint", text: "(de 2 a 8)" })]));
    card.appendChild(seg("x-mmode", "Cómo se muestra", [["lines", "Unir con líneas"], ["box", "Arrastrar a la caja"]], s.mode || "lines", function (v) { s.mode = v; c.touch(); c.rerender("x-mmode-" + v); }));
    card.appendChild(h("p", { class: "hint", text: "En el móvil y en el modo accesible, cada concepto se une con una lista desplegable." }));
    partBox(card, s, c, "todas las parejas son correctas", "cada pareja bien unida");
  }
})();
