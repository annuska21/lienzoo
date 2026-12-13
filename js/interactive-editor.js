(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor, LE = CS.LayoutEditor;
  var IE = CS.InteractiveEditor = { sub: null, iconQuery: "" };

  function slide() { return E.project.slides[E.cur]; }
  function theme() { return E.project.theme; }
  function U() { return E.ui; }
  function changed() { E.touch(); E.redraw(); E.renderOverlayOnly(); }
  function step(fn) { CS.History.step(function () { fn(); E.touch(); }); E.redraw(); E.renderOverlayOnly(); E.renderProps(); }
  function focusId(id) { var x = $(id); if (x) { x.focus(); } }

  function swatchBtn(c, label, cur, on) {
    var b = h("button", { type: "button", class: "swatch" + (cur === c ? " on" : ""), "aria-label": label + " " + c, title: label + " " + c, "aria-pressed": cur === c ? "true" : "false" });
    b.style.background = c;
    b.addEventListener("click", function () { on(c); });
    return b;
  }
  IE.colorField = function (label, id, val, def, on, opts) {
    opts = opts || {};
    var th = theme(), useDef = val == null;
    var c = h("input", { type: "color", id: id, "aria-label": label + " (color personalizado)" });
    c.value = val || def; c.disabled = useDef;
    var chk = h("input", { type: "checkbox", id: id + "-t" }); chk.checked = useDef;
    var box = h("div", { class: "field colorfield" });
    function apply(v, keepFocus) {
      on(v); E.touch(); E.redraw(); E.renderOverlayOnly();
      if (opts.rerender !== false) { E.renderProps(); var x = keepFocus && document.querySelector('#props-body [data-cf="' + id + '"] .swatch[aria-pressed="true"]'); if (x) { x.focus(); } else if (keepFocus) { focusId(id + "-t"); } }
    }
    chk.addEventListener("change", function () { c.disabled = chk.checked; apply(chk.checked ? null : c.value, false); focusId(id + "-t"); });
    CS.History.bind(c);
    c.addEventListener("input", function () { on(c.value); E.dirty = true; E.redraw(); });
    c.addEventListener("change", function () { E.touch(); if (opts.rerender !== false) { E.renderProps(); focusId(id); } });
    var cur = val || null;
    var tc = [th.primary, th.secondary, th.text, th.bg, CS.mix(th.primary, "#000000", 0.3), CS.mix(th.primary, "#ffffff", 0.45)].filter(function (x, i, a) { return a.indexOf(x) === i; });
    var row1 = h("div", { class: "swatches", role: "group", "aria-label": "Colores del tema" });
    tc.forEach(function (x) { row1.appendChild(swatchBtn(x, "Color del tema", cur, function (v) { apply(v, true); })); });
    var cc = E.project.customColors || (E.project.customColors = []);
    var row2 = h("div", { class: "swatches", role: "group", "aria-label": "Colores personalizados" });
    cc.forEach(function (x) {
      var b = swatchBtn(x, "Color personalizado", cur, function (v) { apply(v, true); });
      b.addEventListener("keydown", function (ev) {
        if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); removeCustom(x); }
      });
      row2.appendChild(b);
    });
    function removeCustom(x) {
      var i = cc.indexOf(x);
      CS.History.step(function () { cc.splice(i, 1); E.touch(); });
      E.renderProps(); E.announce("Color personalizado " + x + " quitado de la lista (los elementos que lo usan lo conservan).");
      var row = document.querySelector('#props-body [data-cf="' + id + '"] .swatches[aria-label="Colores personalizados"]');
      var n = row && (row.querySelectorAll(".swatch:not(.add)")[Math.max(0, i - 1)] || row.querySelector(".swatch.add")); if (n) { n.focus(); }
    }
    var add = h("button", { type: "button", class: "swatch add", "aria-label": "Guardar el color elegido como color personalizado", title: "Guardar el color elegido como personalizado", text: "+" });
    add.addEventListener("click", function () {
      var v = CS.color(c.value, null);
      if (!v) { return; }
      CS.History.step(function () { var i = cc.indexOf(v); if (i >= 0) { cc.splice(i, 1); } cc.push(v); while (cc.length > 16) { cc.shift(); } if (!useDef || !opts.keepDefault) { on(v); } E.touch(); });
      E.redraw(); E.renderOverlayOnly(); E.renderProps(); E.announce("Color " + v + " guardado en los colores personalizados del curso.");
      var x = document.querySelector('#props-body [data-cf="' + id + '"] .swatches[aria-label="Colores personalizados"] .swatch.on'); if (x) { x.focus(); }
    });
    row2.appendChild(add);
    box.setAttribute("data-cf", id);
    box.appendChild(h("span", { class: "flabel", text: label }));
    box.appendChild(h("p", { class: "cfh", text: "Colores del tema" })); box.appendChild(row1);
    box.appendChild(h("p", { class: "cfh", text: "Colores personalizados" })); box.appendChild(row2);
    box.appendChild(h("div", { class: "row" }, [c, h("label", { class: "check", for: id + "-t" }, [chk, " " + (opts.defLabel || "Usar el del tema")])]));
    if (cur && cc.indexOf(cur) >= 0) {
      box.appendChild(h("button", { type: "button", class: "linkbtn danger", id: id + "-del", text: "Quitar " + cur + " de los colores personalizados", onclick: function () { removeCustom(cur); } }));
    }
    return box;
  };

  IE.colorList = function () {
    var dl = $("cs-colors");
    if (!dl) { dl = h("datalist", { id: "cs-colors" }); document.body.appendChild(dl); }
    dl.innerHTML = "";
    if (!E.project) { return; }
    var th = E.project.theme || {}, all = [th.primary, th.secondary, th.text, th.bg].concat(E.project.customColors || []);
    all.filter(function (c, i, a) { return CS.color(c, null) && a.indexOf(c) === i; }).forEach(function (c) { dl.appendChild(h("option", { value: c })); });
  };
  document.addEventListener("focusin", function (ev) {
    var t = ev.target;
    if (t && t.tagName === "INPUT" && t.type === "color") { IE.colorList(); t.setAttribute("list", "cs-colors"); }
  });

  IE.iconPicker = function (id, cur, on, allowNone) {
    var wrap = h("div", { class: "field iconpick" });
    var q = h("input", { type: "search", id: id + "-q", placeholder: "Buscar: flecha, idea, reloj…", "aria-controls": id + "-grid", autocomplete: "off" });
    q.value = IE.iconQuery;
    var grid = h("div", { class: "icongrid", id: id + "-grid", role: "group", "aria-label": "Iconos" });
    var count = h("p", { class: "hint", "aria-live": "polite" });
    function paint() {
      grid.innerHTML = "";
      var list = CS.searchIcons(q.value);
      if (allowNone && !cur) {
        var nb = h("button", { type: "button", class: "iconbtn none", "aria-pressed": cur ? "false" : "true", "aria-label": "Sin icono (número)", title: "Sin icono (se ve el número)", text: "1" });
        nb.addEventListener("click", function () { on(null); });
        grid.appendChild(nb);
      }
      var used = CS.iconsInUse(CS.Editor && CS.Editor.project);
      var legacy = CS.legacyIcons().filter(function (ic) { return ic.id === cur || used[ic.id]; });
      if (legacy.length && !String(q.value).trim()) { list = list.concat(legacy.filter(function (ic) { return list.indexOf(ic) < 0; })); }
      else if (legacy.length) { list = list.concat(CS.searchIcons(q.value, true).filter(function (ic) { return ic.legacy && legacy.indexOf(ic) >= 0; })); }
      if (cur && CS.icon(cur)) { list = [CS.icon(cur)].concat(list.filter(function (ic) { return ic.id !== cur; })); }
      list.forEach(function (ic) {
        var b = h("button", { type: "button", class: "iconbtn" + (ic.legacy ? " old" : ""), "data-icon": ic.id, "aria-pressed": cur === ic.id ? "true" : "false", "aria-label": ic.n, title: ic.n }, [CS.iconSvg(ic.id, 20), ic.legacy ? h("span", { class: "iconv", "aria-hidden": "true", text: "•" }) : null]);
        b.addEventListener("click", function () { on(ic.id); });
        grid.appendChild(b);
        if (allowNone && cur && ic.id === cur) {
          var nb2 = h("button", { type: "button", class: "iconbtn none", "aria-pressed": "false", "aria-label": "Sin icono (número)", title: "Sin icono (se ve el número)", text: "1" });
          nb2.addEventListener("click", function () { on(null); });
          grid.appendChild(nb2);
        }
      });
      count.textContent = list.length ? (list.length === 1 ? "1 icono" : list.length + " iconos") : "Ningún icono con esa palabra.";
    }
    q.addEventListener("input", function () { IE.iconQuery = q.value; paint(); });
    paint();
    wrap.appendChild(h("label", { for: id + "-q", text: "Icono" })); wrap.appendChild(q); wrap.appendChild(count); wrap.appendChild(grid);
    wrap.appendChild(h("p", { class: "hint", text: "Iconos de Lucide (licencia ISC), incluidos en la herramienta." }));
    return wrap;
  };

  function tfield(label, id, val, max, rows, on, ph) {
    var i = rows ? h("textarea", { rows: String(rows), maxlength: String(max), placeholder: ph || "" }) : h("input", { type: "text", maxlength: String(max), placeholder: ph || "" });
    i.value = val || "";
    i.addEventListener("input", function () { on(i.value); E.dirty = true; E.redraw(); E.scheduleOverlay(); });
    return U().field(label, i, id);
  }
  function rfield(label, id, obj, key, max, rows, ph, o) {
    o = o || {};
    return CS.RichEdit.field({ label: label, id: id, obj: obj, key: key, max: max, rows: rows, ph: ph, link: o.link, lists: o.lists, size: true, pt: o.pt, title: o.title,
      onChange: function () { E.dirty = true; E.redraw(); E.scheduleOverlay(); } });
  }
  function tifield(label, id, obj, key, max, ph, pt, rows) { return rfield(label, id, obj, key, max, rows || 1, ph, { title: true, pt: pt }); }
  function refW(el) { var ci = slide().cells.indexOf(el), rc = ci >= 0 ? CS.cellRects(slide(), E.project)[ci] : null; return rc ? rc.w * 960 / E.project.size.w : 960; }
  function check(label, id, val, on) {
    var c = h("input", { type: "checkbox", id: id }); c.checked = !!val;
    c.addEventListener("change", function () { on(c.checked); E.touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps(); focusId(id); });
    return h("label", { class: "check", for: id }, [c, " " + label]);
  }
  function issuesBox(list) {
    var d = h("div", { class: "issues", "aria-live": "polite" });
    if (list.length) { d.appendChild(h("ul", null, list.map(function (t) { return h("li", { text: t }); }))); } else { d.hidden = true; }
    return d;
  }
  function imgPicker(target, key, id, labelPick, labelChange, altId, altLabel, required) {
    var a0 = target[key] && CS.assets.get(target[key]), th0 = null;
    if (a0) { th0 = h("img", { class: "pthumb", alt: "" }); th0.src = URL.createObjectURL(a0.blob); th0.addEventListener("load", function () { URL.revokeObjectURL(th0.src); }); }
    var kids = [th0, h("div", { class: "pactions" }, [
      h("button", { type: "button", class: "btn ghost sm", id: id, text: target[key] ? labelChange : labelPick, onclick: function () { CS.App.pickImage(target, key === "asset" ? null : key); } }),
      target[key] && !required ? h("button", { type: "button", class: "btn ghost sm", id: id + "-x", text: "Quitar la imagen", onclick: function () { step(function () { target[key] = null; }); focusId(id); } }) : null
    ])];
    if (altId && (target[key] || required)) {
      var a = tfield(altLabel || "Texto alternativo", altId, target.alt, 500, 2, function (v) { target.alt = v; if (CS.Editor.a11yRefresh) { CS.Editor.a11yRefresh(); } });
      if (required) { var inp = a.querySelector("textarea"); inp.setAttribute("aria-required", "true"); }
      kids.push(a);
      if (target[key] && !required && CS.A11y && CS.A11y.on(CS.Editor.project)) {
        var ta = a.querySelector("textarea"); if (ta) { ta.disabled = target.dec === true; }
        kids.push(CS.Editor.decCheck(altId + "-dec", { obj: target, dk: "dec", isDec: function () { return target.dec === true; } }, function (on) { if (ta) { ta.disabled = on; } CS.Editor.a11yRefresh(); }));
      }
    }
    return kids;
  }
  function orderList(listId, arr, labelOf, sel, onSel, minLen, what) {
    var ol = h("ol", { class: "ordlist", id: listId });
    arr.forEach(function (x, i) {
      var row = h("li", { class: x.id === sel ? "on" : "" });
      var b = h("button", { type: "button", class: "ordsel", "aria-pressed": x.id === sel ? "true" : "false", "data-id": x.id }, [h("span", { class: "cnum", text: String(i + 1) }), h("span", { class: "clab", text: labelOf(x, i) })]);
      b.addEventListener("click", function () { if (IE.sub !== x.id) { IE.iconQuery = ""; } onSel(x.id); });
      function mv(d) {
        var j = i + d; if (j < 0 || j >= arr.length) { return; }
        step(function () { var t = arr[i]; arr[i] = arr[j]; arr[j] = t; });
        E.announce(what + " " + (i + 1) + " movido a la posición " + (j + 1) + ".");
        var y = document.querySelector("#" + listId + " li:nth-child(" + (j + 1) + ") .ord-" + (d < 0 ? "up" : "down")); if (y && !y.disabled) { y.focus(); } else { y = document.querySelector("#" + listId + " li:nth-child(" + (j + 1) + ") .ordsel"); if (y) { y.focus(); } }
      }
      var up = h("button", { type: "button", class: "tbtn icon ord-up", "aria-label": "Subir " + what.toLowerCase() + " " + (i + 1), title: "Subir", disabled: i === 0 ? "disabled" : null, text: "↑" });
      up.addEventListener("click", function () { mv(-1); });
      var dn = h("button", { type: "button", class: "tbtn icon ord-down", "aria-label": "Bajar " + what.toLowerCase() + " " + (i + 1), title: "Bajar", disabled: i === arr.length - 1 ? "disabled" : null, text: "↓" });
      dn.addEventListener("click", function () { mv(1); });
      var del = h("button", { type: "button", class: "tbtn icon danger ord-del", "aria-label": "Quitar " + what.toLowerCase() + " " + (i + 1), title: "Quitar", disabled: arr.length <= minLen ? "disabled" : null, text: "×" });
      del.addEventListener("click", function () {
        step(function () { arr.splice(i, 1); if (IE.sub === x.id) { IE.sub = null; } });
        E.announce(what + " " + (i + 1) + " quitado. Ctrl+Z para deshacer.");
        var y = document.querySelector("#" + listId + " li:nth-child(" + Math.max(1, i) + ") .ordsel"); if (y) { y.focus(); }
      });
      row.appendChild(b); row.appendChild(up); row.appendChild(dn); row.appendChild(del);
      ol.appendChild(row);
    });
    return ol;
  }

  IE.renderHotspots = function (box, el) {
    var th = theme();
    if (IE.sub && !el.points.some(function (p) { return p.id === IE.sub; })) { IE.sub = null; }
    box.appendChild(U().section("Imagen", imgPicker(el, "asset", "p-hsimg", "Elegir la imagen", "Cambiar la imagen", "p-hsalt", "Texto alternativo (obligatorio)", true).concat([
      h("p", { class: "hint", text: "Describe la imagen para quien no la ve. Sin él no se puede exportar." })])));
    var op = [IE.colorField("Color de los puntos", "p-hspin", el.pinColor, th.primary, function (v) { el.pinColor = v; })];
    op.push(check("Hay que abrir todos los puntos para avanzar", "p-hsmust", el.mustOpen, function (v) { el.mustOpen = v; }));
    op.push(h("p", { class: "hint", text: "Si lo marcas, «Siguiente» se desbloquea cuando el alumno ha abierto todos los puntos (en navegación libre y, siempre, en la secuencial). Se recuerda al volver al curso." }));
    box.appendChild(U().section("Opciones", op));
    var pk = [];
    pk.push(h("p", { class: "hint", text: el.asset ? "Haz clic en la imagen para añadir un punto; arrástralo para recolocarlo. Con el teclado: selecciona el punto y usa las flechas (Mayús + flechas para moverlo más)." : "Elige primero la imagen." }));
    if (el.points.length) {
      pk.push(orderList("p-hslist", el.points, function (p) { var t = p.title || pointLabel(p); return t ? CS.au(t) : "Punto sin título"; }, IE.sub, function (pid) { IE.sub = pid; E.renderOverlayOnly(); E.renderProps(); focusId("p-pttitle"); }, 0, "Punto"));
      pk.push(h("p", { class: "hint", text: "El orden de la lista es el orden de lectura con el teclado (Tab) y el de la numeración." }));
    }
    pk.push(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-hsadd", disabled: !el.asset || el.points.length >= CS.MAX_POINTS ? "disabled" : null, text: "+ Añadir un punto",
      onclick: function () { var f = IE.freeSpot(el); IE.addPoint(el, f[0], f[1]); focusId("p-pttitle"); } })]));
    if (el.points.length >= CS.MAX_POINTS) { pk.push(h("p", { class: "hint", text: "Máximo " + CS.MAX_POINTS + " puntos." })); }
    box.appendChild(U().section("Puntos (" + el.points.length + ")", pk));
    var p = el.points.filter(function (x) { return x.id === IE.sub; })[0];
    if (p) {
      var n = el.points.indexOf(p) + 1, k = [];
      k.push(tifield("Título", "p-pttitle", p, "title", 200, "Por ejemplo: 2006 · Primer refugio", 16));
      k.push(blockList(p));
      k.push(IE.iconPicker("p-pticon", p.icon, function (v) { step(function () { p.icon = v; }); var b = document.querySelector('#p-pticon-grid [aria-pressed="true"]'); if (b) { b.focus(); } }, true));
      k.push(IE.colorField("Color del punto", "p-ptcolor", p.color, el.pinColor || th.primary, function (v) { p.color = v; }, { defLabel: "Usar el color de los puntos" }));
      var px = U().numInput(p.x, 0, 100, 0.5, function (v) { p.x = v; }), py = U().numInput(p.y, 0, 100, 0.5, function (v) { p.y = v; });
      k.push(h("div", { class: "grid-2" }, [U().field("Posición horizontal (%)", px, "p-ptx"), U().field("Posición vertical (%)", py, "p-pty")]));
      var near = el.points.filter(function (q) { return q !== p && Math.abs(q.x - p.x) < 4 && Math.abs(q.y - p.y) < 6; });
      if (near.length) { k.push(h("p", { class: "msg warn", text: "Este punto está casi encima del punto " + (el.points.indexOf(near[0]) + 1) + ": sepáralos para que se puedan pulsar los dos." })); }
      var ch = CS.pinColor(el, p, th), r = CS.contrast(ch.fg, ch.bg);
      if (r < 3) { k.push(h("p", { class: "msg warn", text: "El número o el icono del punto se ve poco sobre ese color (" + r.toFixed(1).replace(".", ",") + ":1)." })); }
      box.appendChild(U().section("Punto " + n, k));
    }
    box.appendChild(issuesBox(CS.hotspotIssues(el)));
  };
  function pointLabel(p) { var t = (p.blocks || []).filter(function (b) { return b.t === "text" && String(b.body || "").trim(); })[0]; return t ? String(t.body).trim().split(/\n/)[0].slice(0, 80) : ""; }
  function bid(j, x) { return "p-bk" + j + (x ? "-" + x : ""); }
  function focusIn(j, sel) { var li = $(bid(j)); var x = li && li.querySelector(sel); if (x) { x.focus(); } return !!x; }
  function blockList(p) {
    CS.pointBlocks(p);
    var wrap = h("div", { class: "pblocks", id: "p-blocks" }, [h("h4", { class: "cath", id: "p-blocks-h", text: "Contenido de la ventana" })]);
    if (p.blocks.length) {
      var ol = h("ol", { class: "pblist", "aria-labelledby": "p-blocks-h" });
      p.blocks.forEach(function (b, j) { ol.appendChild(blockBox(p, b, j)); });
      wrap.appendChild(ol);
    }
    var full = p.blocks.length >= CS.MAX_BLOCKS, add = h("div", { class: "pbadd", role: "group", "aria-label": "Añadir a la ventana" });
    CS.BLOCK_TYPES.forEach(function (t) {
      add.appendChild(h("button", { type: "button", class: "pbchip", id: "p-bkadd-" + t, disabled: full ? "disabled" : null, text: "+ " + CS.BLOCK_NAMES[t], "aria-label": "Añadir " + CS.BLOCK_NAMES[t].toLowerCase(), onclick: function () { addBlock(p, t); } }));
    });
    wrap.appendChild(add);
    if (full) { wrap.appendChild(h("p", { class: "hint", text: "Máximo " + CS.MAX_BLOCKS + " bloques." })); }
    return wrap;
  }
  function addBlock(p, t) {
    if (p.blocks.length >= CS.MAX_BLOCKS) { return; }
    var n = p.blocks.length, name = CS.BLOCK_NAMES[t];
    if (t === "video") {
      CS.App.openVideo(null, function (o) {
        step(function () { p.blocks.push(CS.newBlock("video", o)); });
        E.announce("Vídeo añadido a la ventana del punto.");
        focusIn(n, "input");
      });
      return;
    }
    var b = CS.newBlock(t);
    if (t === "image") {
      CS.App.pickImage(b, null, function () {
        step(function () { p.blocks.push(b); });
        E.announce(name + " añadida a la ventana del punto (bloque " + (n + 1) + "). Escribe su texto alternativo.");
        focusIn(n, "textarea");
      });
      return;
    }
    step(function () { p.blocks.push(b); });
    E.announce(name + " añadido a la ventana del punto (bloque " + (n + 1) + ").");
    if (t === "text") { focusIn(n, "[contenteditable]"); } else { focusIn(n, "input"); }
  }
  function blockBox(p, b, j) {
    var name = CS.BLOCK_NAMES[b.t], last = p.blocks.length - 1, nid = bid(j, "n");
    var li = h("li", { class: "pblk", id: bid(j), "data-t": b.t, "aria-labelledby": nid });
    function mv(d) {
      var k2 = j + d; if (k2 < 0 || k2 > last) { return; }
      step(function () { var x = p.blocks[j]; p.blocks[j] = p.blocks[k2]; p.blocks[k2] = x; });
      E.announce(name + ": bloque movido a la posición " + (k2 + 1) + ".");
      var y = $(bid(k2)); var bt = y && y.querySelector(d < 0 ? ".bk-up" : ".bk-down"); if (bt && bt.disabled) { bt = y.querySelector(d < 0 ? ".bk-down" : ".bk-up"); } if (bt && !bt.disabled) { bt.focus(); }
    }
    function lab(v) { return v + " el bloque " + (j + 1) + " (" + name.toLowerCase() + ")"; }
    var hd = h("div", { class: "pbh" }, [
      h("span", { class: "pbn", id: nid, text: name }),
      h("button", { type: "button", class: "tbtn icon bk-up", id: bid(j, "up"), "aria-label": lab("Subir"), title: "Subir", disabled: j === 0 ? "disabled" : null, text: "↑", onclick: function () { mv(-1); } }),
      h("button", { type: "button", class: "tbtn icon bk-down", id: bid(j, "down"), "aria-label": lab("Bajar"), title: "Bajar", disabled: j === last ? "disabled" : null, text: "↓", onclick: function () { mv(1); } }),
      h("button", { type: "button", class: "tbtn icon danger bk-del", id: bid(j, "del"), "aria-label": lab("Quitar"), title: "Quitar", text: "✕", onclick: function () {
        step(function () { p.blocks.splice(j, 1); });
        E.announce(name + ": bloque quitado. Ctrl+Z para deshacer.");
        var y = $(bid(Math.min(j, p.blocks.length - 1))); var bt = y && y.querySelector(".bk-del"); if (bt) { bt.focus(); } else { focusId("p-bkadd-text"); }
      } })
    ]);
    li.appendChild(hd);
    var body = h("div", { class: "pbb" });
    if (b.t === "text") {
      body.appendChild(CS.RichEdit.field({ label: "Texto del bloque " + (j + 1), hideLabel: true, id: bid(j, "body"), obj: b, key: "body", max: 3000, rows: 3, ph: "Escribe el texto", size: true, pt: 15,
        onChange: function () { E.dirty = true; } }));
    } else if (b.t === "image") { imageBlock(body, b, j); }
    else if (b.t === "video") { videoBlock(body, b, j); }
    else { linkBlock(body, b, j); }
    li.appendChild(body);
    return li;
  }
  function imageBlock(body, b, j) {
    var a0 = b.asset && CS.assets.get(b.asset);
    if (a0) { var th = h("img", { class: "pthumb", alt: "" }); th.src = URL.createObjectURL(a0.blob); th.addEventListener("load", function () { URL.revokeObjectURL(th.src); }); body.appendChild(th); }
    body.appendChild(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: bid(j, "img"), text: a0 ? "Cambiar la imagen" : "Elegir la imagen",
      onclick: function () { CS.App.pickImage(b, null, function () { focusId(bid(j, "alt")); }); } })]));
    if (!a0) { return; }
    var A = CS.A11y, on = A && A.on(E.project);
    var ta = h("textarea", { id: bid(j, "alt"), rows: "2", maxlength: "500", "aria-required": "true", "aria-describedby": on ? bid(j, "altw") : null });
    ta.value = b.alt || ""; ta.disabled = b.dec === true;
    var warn = h("p", { class: "hint warn-hint", id: bid(j, "altw"), text: "Escribe el texto alternativo o marca «Es decorativa»." });
    function paintWarn() { warn.hidden = !on || b.dec === true || !!String(b.alt || "").trim(); }
    ta.addEventListener("input", function () { b.alt = ta.value; E.dirty = true; paintWarn(); if (E.a11yRefresh) { E.a11yRefresh(); } });
    body.appendChild(U().field("Texto alternativo", ta, bid(j, "alt")));
    if (on) {
      body.appendChild(E.decCheck(bid(j, "dec"), { obj: b, dk: "dec", isDec: function () { return b.dec === true; } }, function (d) { ta.disabled = d; paintWarn(); E.a11yRefresh(); }));
      body.appendChild(warn);
    }
    paintWarn();
  }
  function videoBlock(body, b, j) {
    var vm = b.source === "file" && CS.media.get(b.media);
    var what = [b.source === "embed" ? (b.provider || "YouTube") : vm ? CS.extOfMedia(vm.type).toUpperCase() + " · " + CS.mb(vm.blob.size) : "—"];
    if (b.source === "file") { what.push(b.captions ? "con subtítulos" : "sin subtítulos"); }
    if (b.poster) { what.push("con portada"); }
    body.appendChild(h("div", { class: "pbvid", id: bid(j, "st") }, [h("span", { "aria-hidden": "true", text: "▶ " + (b.title || "Vídeo") }), h("small", { text: what.join(" · ") })]));
    var vt = h("input", { type: "text", id: bid(j, "vt"), maxlength: "200" });
    vt.value = b.title || "";
    vt.addEventListener("input", function () { b.title = vt.value; E.dirty = true; });
    body.appendChild(U().field("Texto alternativo (título del vídeo)", vt, bid(j, "vt")));
    function x(id, label, fn) { return h("button", { type: "button", class: "btn ghost sm pbx", id: id, "aria-label": label, title: label, text: "✕", onclick: fn }); }
    var acts = [h("button", { type: "button", class: "btn ghost sm", id: bid(j, "chg"), text: "Cambiar vídeo", onclick: function () { CS.App.openVideo(b, null, function () { E.renderProps(); focusId(bid(j, "chg")); }); } })];
    if (b.source === "file") {
      acts.push(h("span", { class: "pbpair" }, [h("button", { type: "button", class: "btn ghost sm", id: bid(j, "cap"), text: "Subtítulos", "aria-label": b.captions ? "Cambiar subtítulos" : "Añadir subtítulos (.vtt)", onclick: function () { CS.App.pickCaptions(b); } }),
        b.captions ? x(bid(j, "capx"), "Quitar subtítulos", function () { step(function () { b.captions = null; }); focusId(bid(j, "cap")); }) : null]));
    }
    acts.push(h("span", { class: "pbpair" }, [h("button", { type: "button", class: "btn ghost sm", id: bid(j, "pos"), text: "Portada", "aria-label": b.poster ? "Cambiar la portada" : "Elegir una portada", onclick: function () { CS.App.pickImage(b, "poster", function () { focusId(bid(j, "pos")); }); } }),
      b.poster ? x(bid(j, "posx"), "Quitar la portada", function () { step(function () { b.poster = null; }); focusId(bid(j, "pos")); }) : null]));
    body.appendChild(h("div", { class: "pactions pbvacts" }, acts));
    if (CS.A11y && CS.A11y.on(E.project)) { E.trField(b, bid(j, "tr")).forEach(function (y) { body.appendChild(y); }); }
  }
  function linkBlock(body, b, j) {
    var lt = h("input", { type: "text", id: bid(j, "lt"), maxlength: "200", placeholder: "Por ejemplo: Guía completa (PDF)" });
    lt.value = b.text || "";
    lt.addEventListener("input", function () { b.text = lt.value; E.dirty = true; });
    var lu = h("input", { type: "url", id: bid(j, "lu"), maxlength: "2000", placeholder: "https://", "aria-describedby": bid(j, "luh"), autocomplete: "off", spellcheck: "false" });
    lu.value = b.url || "";
    var msg = h("p", { class: "hint", id: bid(j, "luh"), text: "Se abre en una pestaña nueva." });
    function check(final) {
      var v = lu.value.trim(), bad = !!v && !CS.safeLink(v);
      lu.setAttribute("aria-invalid", bad && final ? "true" : "false");
      msg.className = bad && final ? "msg warn" : "hint";
      msg.textContent = bad && final ? "La dirección tiene que empezar por https:// o http://." : "Se abre en una pestaña nueva.";
    }
    lu.addEventListener("input", function () { b.url = lu.value.trim(); E.dirty = true; check(lu.getAttribute("aria-invalid") === "true"); });
    lu.addEventListener("change", function () { check(true); });
    body.appendChild(U().field("Texto del enlace", lt, bid(j, "lt")));
    body.appendChild(U().field("Dirección", lu, bid(j, "lu")));
    body.appendChild(msg);
    check(!!lu.value.trim());
  }
  IE.freeSpot = function (el) {
    var cand = [[50, 50]];
    for (var yy = 20; yy <= 80; yy += 15) { for (var xx = 15; xx <= 85; xx += 10) { cand.push([xx, yy]); } }
    for (var i = 0; i < cand.length; i++) { var c = cand[i]; if (!el.points.some(function (q) { return Math.abs(q.x - c[0]) < 7 && Math.abs(q.y - c[1]) < 10; })) { return c; } }
    return [50, 50];
  };
  IE.addPoint = function (el, x, y) {
    if (el.points.length >= CS.MAX_POINTS) { E.announce("Máximo " + CS.MAX_POINTS + " puntos."); return null; }
    var p = CS.newPoint(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
    step(function () { el.points.push(p); IE.sub = p.id; });
    E.announce("Punto " + el.points.length + " añadido. Escribe su título.");
    return p;
  };

  var NS = "http://www.w3.org/2000/svg";
  var TYPE_ICONS = {
    hpanels: "M3 5h4v14H3zM10 5h4v14h-4zM17 5h4v14h-4z", vpanels: "M4 3h16v4H4zM4 10h16v4H4zM4 17h16v4H4z",
    pyramid: "M12 3 3 21h18zM7.5 13h9", sectors: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3v9l7.8 4.5M12 12l-7.8 4.5",
    timeline: "M2 18h19M18 15l3 3-3 3M5 18v-2M12 18v-2M5 4a3 3 0 1 1 0 6a3 3 0 1 1 0-6M12 7a3 3 0 1 1 0 6a3 3 0 1 1 0-6",
    puzzle: "M3 3h8v3a2 2 0 1 0 0 3v2H3zM13 3h8v8h-3a2 2 0 1 0-3 0h-2zM3 13h3a2 2 0 1 0 3 0h2v8H3zM13 13h8v8h-8z",
    path: "M5 6h11a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h12M5 3a3 3 0 1 1 0 6M20 19v-4l3 1.5-3 1.5"
  };
  function typeIcon(t) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "30"); s.setAttribute("height", "30");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.8"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(NS, "path"); p.setAttribute("d", TYPE_ICONS[t]); s.appendChild(p); return s;
  }
  IE.renderInfo = function (box, el) {
    var th = theme(), cols = CS.infoColors(el, th);
    if (IE.sub && !el.items.some(function (x) { return x.id === IE.sub; })) { IE.sub = null; }
    var tg = h("div", { class: "typegrid", role: "group", "aria-label": "Tipo de infografía" });
    CS.INFO_TYPES.forEach(function (t) {
      var b = h("button", { type: "button", class: "type-btn", "data-type": t[0], "aria-pressed": el.type === t[0] ? "true" : "false" }, [typeIcon(t[0]), h("span", { text: t[1] })]);
      b.addEventListener("click", function () {
        if (el.type === t[0]) { return; }
        step(function () { el.type = t[0]; });
        E.announce("Infografía cambiada a " + t[1].toLowerCase() + ". El contenido se conserva.");
        var x = document.querySelector('#props-body [data-type="' + t[0] + '"]'); if (x) { x.focus(); }
      });
      tg.appendChild(b);
    });
    var tk = [tg, h("p", { class: "hint", text: "Puedes cambiar de tipo cuando quieras: el contenido se conserva. En el móvil, los paneles horizontales se ven en vertical y la pirámide, los sectores, la línea de tiempo, el puzle y el camino, como lista. La línea de tiempo, el puzle y el camino muestran el número del paso en lugar del icono." })];
    var ci = slide().cells.indexOf(el), rc = ci >= 0 ? CS.cellRects(slide(), E.project)[ci] : null;
    if (rc && CS.infoType(el, rc.w * 960 / E.project.size.w) !== el.type) {
      tk.push(h("p", { class: "msg warn", role: "status", text: "Con " + el.items.length + " elementos esta celda es demasiado estrecha para " + (el.type === "hpanels" ? "paneles horizontales" : el.type === "timeline" ? "una línea de tiempo" : el.type === "puzzle" ? "un puzle" : "un camino") + (el.type === "hpanels" ? ": se ven en vertical." : ": se ven como lista de tarjetas (igual que en el curso).") + " Usa una celda más ancha o menos elementos." }));
    }
    box.appendChild(U().section("Tipo", tk));
    box.appendChild(U().section("Título", [tifield("Título de la infografía (opcional)", "p-igtitle", el, "title", 200, "Por ejemplo: Nuestra metodología", 26)]));
    var ity = rc ? CS.infoType(el, rc.w * 960 / E.project.size.w) : el.type, F0 = ity === "pyramid" || ity === "sectors" ? { t: 20, b: 13 } : ity === "list" ? { t: 16, b: 13 } : CS.infoFont(el.items.length);
    var ik = [orderList("p-iglist", el.items, function (it) { return it.title ? CS.au(it.title) : "Elemento sin título"; }, IE.sub, function (iid) { IE.sub = iid; E.renderOverlayOnly(); E.renderProps(); focusId("p-ittitle"); }, CS.INFO_MIN, "Elemento")];
    ik.push(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-igadd", disabled: el.items.length >= CS.INFO_MAX ? "disabled" : null, text: "+ Añadir un elemento",
      onclick: function () { var it = CS.newInfoItem(el.items.length ? el.items[el.items.length - 1].icon : "chevron-next"); step(function () { el.items.push(it); IE.sub = it.id; }); E.announce("Elemento " + el.items.length + " añadido."); focusId("p-ittitle"); } })]));
    ik.push(h("p", { class: "hint", text: "Entre " + CS.INFO_MIN + " y " + CS.INFO_MAX + " elementos. Haz clic en uno de la diapositiva o de la lista para editarlo." }));
    box.appendChild(U().section("Elementos (" + el.items.length + ")", ik));
    var it = el.items.filter(function (x) { return x.id === IE.sub; })[0];
    if (it) {
      var n = el.items.indexOf(it), k = [];
      k.push(tifield("Título", "p-ittitle", it, "title", 200, "Por ejemplo: Analiza", F0.t, 2));
      k.push(rfield("Texto breve", "p-itbody", it, "body", 600, 3, "Una o dos frases", { link: false, pt: F0.b }));
      k.push(check("Mostrar icono", "p-itshow", it.showIcon, function (v) { it.showIcon = v; }));
      if (it.showIcon) { k.push(IE.iconPicker("p-iticon", it.icon, function (v) { step(function () { it.icon = v || it.icon; }); var b = document.querySelector('#p-iticon-grid [aria-pressed="true"]'); if (b) { b.focus(); } }, false)); }
      k.push(IE.colorField("Color", "p-itcolor", it.color, cols[n].bg, function (v) { it.color = v; delete it.colorT; }, { defLabel: "Automático (tonos del tema)" }));
      var cr = CS.contrast(cols[n].fg, cols[n].bg);
      k.push(h("p", { class: cr < 4.5 ? "msg warn" : "hint", text: cr < 4.5 ? "Poco contraste entre el texto y este color (" + cr.toFixed(1).replace(".", ",") + ":1). Elige un color más claro o más oscuro." : "El texto se pone claro u oscuro solo para que se lea (" + cr.toFixed(1).replace(".", ",") + ":1)." }));
      box.appendChild(U().section("Elemento " + (n + 1), k));
      var m = it.more, mk = [h("p", { class: "hint", text: "Se abre en una ventana al pulsar el elemento. Si lo dejas vacío, la ventana muestra el título y el texto breve." })];
      mk.push(tifield("Título", "p-mtitle", m, "title", 200, "", 28));
      mk.push(rfield("Texto", "p-mbody", m, "body", 3000, 5, "", { pt: 17 }));
      mk = mk.concat(imgPicker(m, "asset", "p-mimg", "Añadir una imagen (opcional)", "Cambiar la imagen", "p-malt", "Texto alternativo de la imagen"));
      box.appendChild(U().section("Contenido ampliado del elemento " + (n + 1), mk));
    }
    var b = el.back, bk = [];
    bk.push(U().field("Fondo", U().selectInput([["none", "Sin fondo"], ["color", "Color"], ["gradient", "Degradado"], ["image", "Imagen"]], b.mode, function (v) {
      b.mode = v; E.renderProps(); focusId("p-igback");
      if (v === "image" && !b.asset) { CS.App.pickImage(b); }
    }), "p-igback"));
    if (b.mode === "color" || b.mode === "gradient") {
      bk.push(IE.colorField(b.mode === "gradient" ? "Color inicial" : "Color", "p-igbg1", b.color, CS.infoBackDefault(th, b.mode === "gradient" ? 1 : 0), function (v) { b.color = v; }));
      if (b.mode === "gradient") { bk.push(IE.colorField("Color final", "p-igbg2", b.color2, CS.infoBackDefault(th, 2), function (v) { b.color2 = v; })); }
    }
    if (b.mode === "image") { bk = bk.concat(imgPicker(b, "asset", "p-igbgimg", "Elegir la imagen de fondo", "Cambiar la imagen de fondo")); }
    if (b.mode !== "none") { bk.push(LE.slider("Opacidad del fondo (%)", "p-igop", b.opacity, 0, 100, function (v) { b.opacity = v; })); }
    box.appendChild(U().section("Fondo del elemento", bk));
    box.appendChild(U().section("Opciones", [check("Hay que ver todos los elementos para avanzar", "p-igmust", el.mustView, function (v) { el.mustView = v; }),
      h("p", { class: "hint", text: "Si lo marcas, «Siguiente» se desbloquea cuando el alumno ha abierto todos los elementos. Se recuerda al volver al curso." }),
      U().field("Animación de entrada", U().selectInput([["none", "Sin animación"], ["appear", "Aparecer"], ["fade", "Desvanecer"], ["slide", "Deslizar"], ["zoom", "Zoom"]], animTypeOf(el), function (v) { el.animType = v; delete el.anim; E.renderProps(); focusId("p-iganim"); }), "p-iganim"),
      animTypeOf(el) !== "none" ? U().field("Duración de cada paso (segundos)", numField(el.animSec == null ? 0.5 : el.animSec, function (v) { el.animSec = v; }), "p-iganimsec") : null,
      h("p", { class: "hint", text: "Los pasos aparecen de uno en uno y, cuando han salido todos, sus textos. Toda la animación dura como máximo 5 segundos (si hay muchos pasos, se acorta el tiempo entre ellos). No se anima si el alumno tiene activado «reducir movimiento» en su sistema o el modo accesible." })]));
    box.appendChild(issuesBox(CS.infoIssues(el)));
  };

  function animTypeOf(el) { return ["none", "appear", "fade", "slide", "zoom"].indexOf(el.animType) >= 0 ? el.animType : (el.anim === false ? "none" : "slide"); }
  function numField(val, on) {
    var i = h("input", { type: "number", min: "0.2", max: "3", step: "0.1" });
    i.value = String(val);
    i.addEventListener("change", function () { var v = parseFloat(i.value); if (isFinite(v)) { v = Math.round(CS.num(v, 0.2, 3, 0.5) * 10) / 10; i.value = String(v); on(v); E.touch(); } });
    return i;
  }

  IE.renderSteps = function (box, el) {
    if (!IE.sub || !el.items.some(function (x) { return x.id === IE.sub; })) { IE.sub = el.items.length ? el.items[0].id : null; E.redraw(); }
    var lg = E.project.lang, sw = CS.stepsCols(refW(el), el.items.length).mode === "w";
    box.appendChild(U().section("Encabezado", [
      tfield("Antetítulo (opcional)", "p-steyebrow", el.eyebrow, 80, 0, function (v) { el.eyebrow = v; }, "Por ejemplo: La conversación"),
      tifield("Título (opcional)", "p-sttitle0", el, "title", 200, "Por ejemplo: Cuatro pasos para dar feedback", sw ? 32 : 26, 2),
      tfield("Subtítulo", "p-stsub", el.sub, 200, 0, function (v) { el.sub = v; }, CS.stepsSub({}, E.project.lang))]));
    var ik = [orderList("p-stlist", el.items, function (it) { return it.title ? CS.au(it.title) : "Paso sin título"; }, IE.sub, function (iid) { IE.sub = iid; E.redraw(); E.renderOverlayOnly(); E.renderProps(); focusId("p-sttitle"); }, CS.STEPS_MIN, "Paso")];
    ik.push(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-stadd", disabled: el.items.length >= CS.STEPS_MAX ? "disabled" : null, text: "+ Añadir un paso",
      onclick: function () {
        var used = el.items.map(function (x) { return x.icon; }), ic = CS.STEP_ICONS.filter(function (x) { return used.indexOf(x) < 0; })[0] || "check", it = CS.newStepItem(ic);
        step(function () { el.items.push(it); IE.sub = it.id; }); E.announce("Paso " + el.items.length + " añadido."); focusId("p-sttitle");
      } })]));
    box.appendChild(U().section("Pasos (" + el.items.length + " de " + CS.STEPS_MAX + ")", ik));
    var it = el.items.filter(function (x) { return x.id === IE.sub; })[0];
    if (it) {
      var n = el.items.indexOf(it), k = [];
      k.push(tifield("Título", "p-sttitle", it, "title", 120, (CS.ct("Paso ", lg)) + (n + 1), sw ? 22 : 19));
      k.push(rfield("Texto breve", "p-stbody", it, "body", 600, 2, CS.ct("Texto breve", lg), { link: false, lists: false, pt: 14 }));
      k.push(IE.iconPicker("p-sticon", it.icon, function (v) { step(function () { it.icon = v; }); var b = document.querySelector('#p-sticon-grid [aria-pressed="true"]'); if (b) { b.focus(); } }, true));
      box.appendChild(U().section("Paso " + CS.stepNum(n), k));
      var dk = [];
      dk.push(tifield("Título del detalle", "p-stdtitle", it, "dtitle", 120, it.title || "Como el título del paso", sw ? 21 : 18));
      dk.push(rfield("Texto de apoyo (opcional)", "p-stlead", it, "lead", 600, 2, "", { link: false, lists: false, pt: 15 }));
      dk.push(rfield("Ejemplo", "p-stex", it, "ex", 1000, 3, CS.ct("Escribe el ejemplo", lg), { pt: sw ? 22 : 18 }));
      box.appendChild(U().section("Al abrir el paso " + CS.stepNum(n), dk));
    }
    box.appendChild(issuesBox(CS.stepsIssues(el)));
  };

  IE.overlay = function (cellDiv, el, i, r, scale) {
    var W = E.project.size.w, k = scale * W / 960, box = { x: 0, y: 0, w: r.w * scale, h: r.h * scale };
    if (el.kind === "hotspots") { overlayHotspots(cellDiv, el, box, k); }
    else if (el.kind === "steps") { overlaySteps(cellDiv, el, k); }
    else { overlayInfo(cellDiv, el, box, k); }
  };
  function overlaySteps(cellDiv, el, k) {
    var kk = k;
    (CS.stepsHits[el.id] || []).forEach(function (r) {
      var it = el.items.filter(function (x) { return x.id === r.id; })[0];
      if (!it) { return; }
      var b = h("button", { type: "button", class: "ig-hit st-hit", "data-step": it.id, "data-kk": String(kk), "aria-pressed": it.id === IE.sub ? "true" : "false", "aria-label": "Editar el paso " + (r.i + 1) + (it.title ? ": " + CS.au(it.title) : "") });
      b.style.left = (r.x * kk) + "px"; b.style.top = (r.y * kk) + "px"; b.style.width = (r.w * kk) + "px"; b.style.height = (r.h * kk) + "px";
      b.addEventListener("click", function () { IE.iconQuery = ""; IE.sub = it.id; E.redraw(); E.renderOverlayOnly(); E.renderProps(); focusId("p-sttitle"); });
      cellDiv.appendChild(b);
    });
  }
  CS.onStepsHits = function (id) {
    var hs = CS.stepsHits[id] || [];
    Array.prototype.forEach.call(document.querySelectorAll("#overlay [data-step]"), function (b) {
      var r = hs.filter(function (x) { return x.id === b.getAttribute("data-step"); })[0], kk = parseFloat(b.getAttribute("data-kk")) || 1;
      if (r) { b.style.left = (r.x * kk) + "px"; b.style.top = (r.y * kk) + "px"; b.style.width = (r.w * kk) + "px"; b.style.height = (r.h * kk) + "px"; }
    });
  };
  function overlayHotspots(cellDiv, el, box, k) {
    if (!el.asset) { return; }
    var ir = CS.hotspotImageRect(el, box);
    var layer = h("div", { class: "hs-layer", title: "Haz clic para añadir un punto" });
    layer.style.left = ir.x + "px"; layer.style.top = ir.y + "px"; layer.style.width = ir.w + "px"; layer.style.height = ir.h + "px";
    layer.addEventListener("click", function (ev) {
      if (ev.target !== layer) { return; }
      var rc = layer.getBoundingClientRect();
      IE.addPoint(el, CS.clamp((ev.clientX - rc.left) / rc.width * 100, 0, 100), CS.clamp((ev.clientY - rc.top) / rc.height * 100, 0, 100));
      focusId("p-pttitle");
    });
    el.points.forEach(function (p, n) {
      var b = h("button", { type: "button", class: "hs-pin" + (p.id === IE.sub ? " on" : ""), "data-point": p.id, "aria-pressed": p.id === IE.sub ? "true" : "false",
        "aria-label": "Punto " + (n + 1) + (p.title ? ": " + CS.au(p.title) : "") + ". Flechas para moverlo, Suprimir para quitarlo." });
      b.style.left = p.x + "%"; b.style.top = p.y + "%";
      var moved = false, key = {};
      b.addEventListener("pointerdown", function (ev) {
        ev.preventDefault(); b.setPointerCapture(ev.pointerId); moved = false; CS.History.hold(key);
        IE.sub = p.id;
        function mv(e2) {
          var rc = layer.getBoundingClientRect();
          p.x = Math.round(CS.clamp((e2.clientX - rc.left) / rc.width * 100, 0, 100) * 10) / 10;
          p.y = Math.round(CS.clamp((e2.clientY - rc.top) / rc.height * 100, 0, 100) * 10) / 10;
          b.style.left = p.x + "%"; b.style.top = p.y + "%"; moved = true; E.dirty = true; E.redraw();
        }
        function up() {
          b.removeEventListener("pointermove", mv); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", up);
          CS.History.release(key);
          if (moved) { E.touch(); E.announce("Punto " + (n + 1) + " recolocado."); }
          E.renderOverlayOnly(); E.renderProps();
          var x = document.querySelector('#overlay [data-point="' + p.id + '"]'); if (x) { x.focus(); }
        }
        b.addEventListener("pointermove", mv); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
      });
      b.addEventListener("keydown", function (ev) {
        var d = ev.shiftKey ? 5 : 1, dx = 0, dy = 0;
        if (ev.key === "ArrowLeft") { dx = -d; } else if (ev.key === "ArrowRight") { dx = d; } else if (ev.key === "ArrowUp") { dy = -d; } else if (ev.key === "ArrowDown") { dy = d; }
        else if (ev.key === "Delete" || ev.key === "Backspace") {
          ev.preventDefault(); step(function () { el.points.splice(el.points.indexOf(p), 1); IE.sub = null; });
          E.announce("Punto " + (n + 1) + " quitado. Ctrl+Z para deshacer."); var nx = document.querySelector("#overlay .hs-pin") || document.querySelector("#overlay .cell.sel .cell-sel"); if (nx) { nx.focus(); } return;
        } else if (ev.key === "Escape") { ev.preventDefault(); IE.sub = null; E.renderOverlayOnly(); E.renderProps(); var c = document.querySelector("#overlay .cell.sel .cell-sel"); if (c) { c.focus(); } return; }
        else { return; }
        ev.preventDefault();
        p.x = Math.round(CS.clamp(p.x + dx, 0, 100) * 10) / 10; p.y = Math.round(CS.clamp(p.y + dy, 0, 100) * 10) / 10;
        b.style.left = p.x + "%"; b.style.top = p.y + "%"; E.dirty = true; E.redraw();
        var px = $("p-ptx"), py = $("p-pty"); if (px && IE.sub === p.id) { px.value = String(p.x); py.value = String(p.y); }
      });
      b.addEventListener("click", function () { if (IE.sub !== p.id) { IE.iconQuery = ""; IE.sub = p.id; E.renderOverlayOnly(); E.renderProps(); var x = document.querySelector('#overlay [data-point="' + p.id + '"]'); if (x) { x.focus(); } } });
      layer.appendChild(b);
    });
    cellDiv.appendChild(layer);
  }
  function overlayInfo(cellDiv, el, box, k) {
    var G = CS.infoGeometry(el, box, k);
    G.items.forEach(function (r, n) {
      var it = el.items[n];
      var b = h("button", { type: "button", class: "ig-hit" + (it.id === IE.sub ? " on" : ""), "data-item": it.id, "aria-pressed": it.id === IE.sub ? "true" : "false", "aria-label": "Editar el elemento " + (n + 1) + (it.title ? ": " + CS.au(it.title) : "") });
      b.style.left = (r.x - 4) + "px"; b.style.top = (r.y - 4) + "px"; b.style.width = (r.w + 8) + "px"; b.style.height = (r.h + 8) + "px";
      b.addEventListener("click", function () { if (IE.sub !== it.id) { IE.iconQuery = ""; } IE.sub = it.id; E.renderOverlayOnly(); E.renderProps(); focusId("p-ittitle"); });
      cellDiv.appendChild(b);
    });
  }
})();
