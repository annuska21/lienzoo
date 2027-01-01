(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor;
  var LE = CS.LayoutEditor = { mode: "slide", target: -1, faces: Object.create(null), overflow: [], fitted: [] };

  function slide() { return E.project.slides[E.cur]; }
  function theme() { return E.project.theme; }
  function cellIndexOf(id) { var s = slide(); return s.cells.findIndex(function (e) { return e && e.id === id; }); }
  function selEl() { var s = slide(); if (!s || s.type !== "layout" || !E.sel) { return null; } var i = cellIndexOf(E.sel); return i >= 0 ? s.cells[i] : null; }
  function changed() { E.touch(); E.redraw(); }
  LE.reset = function () { LE.mode = "slide"; LE.target = -1; };

  var recent = [];
  try { recent = JSON.parse(localStorage.getItem("lienzoo.maquetas") || "[]").filter(function (x) { return typeof x === "string" && CS.LAYOUTS.some(function (l) { return l.id === x; }); }).slice(0, 6); } catch (e) { recent = []; }
  function remember(id) {
    recent = [id].concat(recent.filter(function (x) { return x !== id; })).slice(0, 6);
    try { localStorage.setItem("lienzoo.maquetas", JSON.stringify(recent)); } catch (e) {  }
  }
  LE.lastLayout = function () { return recent[0] || "2v-50"; };

  var NS = "http://www.w3.org/2000/svg";
  function svg(w, hh) { var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 " + w + " " + hh); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); return s; }
  function layoutIcon(id, hl) {
    var l = CS.layout(id), s = svg(48, 27), g = 1.6;
    (l.icon || l.cells).forEach(function (c, i) {
      var r = document.createElementNS(NS, "rect");
      r.setAttribute("x", (c[0] * 48 + g / 2).toFixed(2)); r.setAttribute("y", (c[1] * 27 + g / 2).toFixed(2));
      r.setAttribute("width", Math.max(1, c[2] * 48 - g).toFixed(2)); r.setAttribute("height", Math.max(1, c[3] * 27 - g).toFixed(2));
      r.setAttribute("rx", "1.5"); r.setAttribute("class", i === hl ? "hl" : "");
      s.appendChild(r);
    });
    return s;
  }
  var ICONS = {
    text: '<path d="M4 6h16M4 10h16M4 14h10M4 18h12"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    imagetext: '<rect x="3" y="3" width="18" height="10" rx="2"/><path d="m21 11-4-4-7 6"/><path d="M4 17h16M4 21h10"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    card: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3z"/>',
    audio: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M19 11a7 7 0 0 1-14 0"/><path d="M12 18v3M8 21h8"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6m-3-3 3 3 3-3"/>',
    quiz: '<path d="M4 6h10M4 12h8M4 18h8"/><path d="m15 17 2 2 4-5"/>',
    hotspots: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M9 9.5a2 2 0 1 1 4 0c0 1.6-2 3.5-2 3.5s-2-1.9-2-3.5z"/><circle cx="17" cy="15" r="1.5"/>',
    infographic: '<rect x="2" y="5" width="5.5" height="14" rx="1.5"/><rect x="9.25" y="5" width="5.5" height="14" rx="1.5"/><rect x="16.5" y="5" width="5.5" height="14" rx="1.5"/>',
    steps: '<rect x="2" y="4" width="9" height="7" rx="2"/><rect x="13" y="4" width="9" height="7" rx="2"/><path d="M3 14h18v6H3z"/>',
    decision: '<path d="M6 3v12"/><path d="M18 9a9 9 0 0 1-9 9"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/>'
  };
  function kindIcon(kind) {
    var s = svg(24, 24);
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    s.innerHTML = ICONS[kind] || "";
    return s;
  }

  LE.renderOverlay = function (overlay, scale) {
    overlay.innerHTML = "";
    var s = slide(), rects = CS.cellRects(s, E.project);
    if (s.mg) {
      var W = E.project.size.w * scale, H = E.project.size.h * scale, g = s.mg, L = g.l / 100 * W, R = g.r / 100 * W, T = g.t / 100 * H, Bm = g.b / 100 * H;
      [[0, 0, L, H], [W - R, 0, R, H], [L, 0, W - L - R, T], [L, H - Bm, W - L - R, Bm]].forEach(function (q) {
        if (q[2] < 1 || q[3] < 1) { return; }
        var m = h("div", { class: "mgzone", "aria-hidden": "true" });
        m.style.left = q[0] + "px"; m.style.top = q[1] + "px"; m.style.width = q[2] + "px"; m.style.height = q[3] + "px";
        overlay.appendChild(m);
      });
      var zr = h("div", { class: "mgzone-in", "aria-hidden": "true" });
      zr.style.left = L + "px"; zr.style.top = T + "px"; zr.style.width = Math.max(0, W - L - R) + "px"; zr.style.height = Math.max(0, H - T - Bm) + "px";
      overlay.appendChild(zr);
    }
    rects.forEach(function (r, i) {
      var el = s.cells[i];
      var d = h("div", { class: "cell" + (el ? " full" : " empty") + (el && el.id === E.sel ? " sel" : "") + (LE.target === i && LE.mode === "catalog" ? " target" : "") + (LE.overflow.indexOf(i) >= 0 ? " over" : ""), "data-cell": String(i) });
      d.style.left = (r.x * scale) + "px"; d.style.top = (r.y * scale) + "px";
      d.style.width = (r.w * scale) + "px"; d.style.height = (r.h * scale) + "px";
      if (!el) {
        var small = r.w * scale < 190 || r.h * scale < 110;
        var b = h("button", { type: "button", class: "cell-add" + (small ? " small" : ""), "aria-label": "Añadir elemento en la celda " + (i + 1), "data-tip": "Añadir un elemento en esta celda" }, [
          h("span", { class: "ca-pill" }, [h("span", { "aria-hidden": "true", text: "+" }), h("span", { text: "Añadir elemento" })]),
          small ? null : h("span", { class: "ca-sub", "aria-hidden": "true", text: "Imagen, vídeo, pregunta, tarjetas…" })]);
        b.addEventListener("click", function () { LE.openCatalog(i); });
        b.addEventListener("keydown", function (ev) {
          if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === "v" && LE.clip) { ev.preventDefault(); LE.paste(i, false); }
          else if ((ev.shiftKey && ev.key === "F10") || ev.key === "ContextMenu") { ev.preventDefault(); cellMenu(i, b, null); }
        });
        b.addEventListener("contextmenu", function (ev) { ev.preventDefault(); cellMenu(i, b, ev); });
        d.appendChild(b);
      } else {
        var sb = h("button", { type: "button", class: "cell-sel", "aria-pressed": el.id === E.sel ? "true" : "false",
          "aria-label": "Celda " + (i + 1) + ". " + CS.cellElementLabel(el) + (LE.overflow.indexOf(i) >= 0 ? ". El texto no cabe" : "") });
        if (el.kind === "card" && CS.cardInsets) { var ci = CS.cardInsets(r, E.project.size.w, E.project.size.h); sb.style.inset = (ci.t * scale) + "px " + (ci.r * scale) + "px " + (ci.b * scale) + "px " + (ci.l * scale) + "px"; sb.style.width = "auto"; sb.style.height = "auto"; }
        var mediaPick = (el.kind === "audio" || el.kind === "file") && CS.Medios ? function () { if (el.kind === "audio") { CS.Medios.pickAudio(el); } else { CS.Medios.pickFile(el); } } : null;
        sb.addEventListener("click", function (ev) { if (el.kind === "text" && el.id === E.sel && E.startCellText) { E.startCellText(i, LE.keyAt(el, ev)); } else if (mediaPick && el.id === E.sel) { mediaPick(); } else { LE.selectCell(i, true); } });
        if (mediaPick && el.id === E.sel) {
          var hasM = !!(el.media && CS.media && CS.media.has && CS.media.has(el.media));
          d.appendChild(h("button", { type: "button", class: "cell-media-pick", text: hasM ? (el.kind === "audio" ? "Cambiar el audio" : "Cambiar el archivo") : (el.kind === "audio" ? "Elegir el audio" : "Elegir el archivo"), onclick: function (ev) { ev.stopPropagation(); mediaPick(); } }));
        }
        sb.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" && ev.shiftKey && el.kind === "text" && E.startCellText) { ev.preventDefault(); if (el.id !== E.sel) { LE.selectCell(i, true); } E.startCellText(i, "title"); }
          else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); removeEl(i); }
          else if (ev.key === "Escape") { ev.preventDefault(); LE.selectCell(-1); }
          else if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === "c") { ev.preventDefault(); LE.copy(i); }
          else if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === "v" && LE.clip) { ev.preventDefault(); LE.paste(i, true); }
          else if ((ev.shiftKey && ev.key === "F10") || ev.key === "ContextMenu") { ev.preventDefault(); cellMenu(i, sb, null); }
        });
        sb.addEventListener("contextmenu", function (ev) { ev.preventDefault(); cellMenu(i, sb, ev); });
        d.appendChild(sb);
        if (LE.overflow.indexOf(i) >= 0) { d.appendChild(h("span", { class: "cell-warn", "aria-hidden": "true", text: "El texto no cabe" })); }
        if (CS.Anim) { CS.Anim.badge(d, el); }
        if (el.id === E.sel && (el.kind === "hotspots" || el.kind === "infographic" || el.kind === "steps") && CS.InteractiveEditor) { CS.InteractiveEditor.overlay(d, el, i, r, scale); }
      }
      overlay.appendChild(d);
    });
  };
  LE.keyAt = function (el, ev) {
    if (!ev || !ev.detail || !E.textRects) { return "body"; }
    var t = E.textRects[el.id + ":title"], cv = $("slidecanvas"), r = cv.getBoundingClientRect(), k = cv.width / Math.max(1, r.width);
    if (!t) { return "body"; }
    var y = (ev.clientY - r.top) * k;
    return y >= t.y - 6 * k && y <= t.y + t.h + 4 * k ? "title" : "body";
  };
  LE.selectCell = function (i, keepFocus) {
    var s = slide(), el = i >= 0 ? s.cells[i] : null;
    if (!el || el.id !== E.sel) { CS.InteractiveEditor.sub = null; }
    E.sel = el ? el.id : null;
    LE.mode = el ? "element" : "slide";
    E.renderOverlayOnly();
    E.renderProps();
    if (keepFocus && el) { var b = document.querySelector('#overlay [data-cell="' + i + '"] .cell-sel'); if (b) { b.focus(); } }
  };

  var U;
  function back(label, to) {
    var b = h("button", { type: "button", class: "pback" }, [h("span", { "aria-hidden": "true", text: "‹" }), document.createTextNode(" " + label)]);
    b.addEventListener("click", function () { LE.mode = to || "slide"; LE.target = -1; if (LE.mode === "slide") { E.sel = null; CS.InteractiveEditor.sub = null; } E.renderOverlayOnly(); E.renderProps(); var f = $("props-body").querySelector("button, input, select, textarea"); if (f) { f.focus(); } });
    return b;
  }
  LE.renderProps = function (box) {
    U = E.ui;
    if (LE.mode === "layouts") { return renderLayouts(box); }
    if (LE.mode === "catalog") { return renderCatalog(box); }
    var el = selEl();
    if (el) { return renderElement(box, el); }
    LE.mode = "slide";
    renderSlidePanel(box);
  };

  function slider(label, id, val, min, max, on, hint) {
    var r = h("input", { type: "range", min: String(min), max: String(max), step: "1", id: id + "-r", "aria-label": label + " (deslizador)" });
    var n = h("input", { type: "number", min: String(min), max: String(max), step: "1", id: id, class: "num" });
    r.value = n.value = String(val);
    CS.History.bind(r);
    r.addEventListener("input", function () { n.value = r.value; on(+r.value); E.dirty = true; E.redraw(); E.renderOverlayOnly(); });
    r.addEventListener("change", function () { E.touch(); });
    n.addEventListener("change", function () { var v = Math.round(CS.num(n.value, min, max, val)); n.value = r.value = String(v); on(v); E.touch(); E.redraw(); E.renderOverlayOnly(); });
    return h("div", { class: "field" }, [h("label", { for: id, text: label }), h("div", { class: "slider" }, [r, n]), hint ? h("p", { class: "hint", text: hint }) : null]);
  }
  LE.slider = slider;
  function themeColor(label, id, val, def, on) {
    if (CS.InteractiveEditor) { return CS.InteractiveEditor.colorField(label, id, val, def, on); }
    var useTheme = val == null;
    var c = h("input", { type: "color", id: id, "aria-label": label });
    c.value = val || def; c.disabled = useTheme;
    var chk = h("input", { type: "checkbox", id: id + "-t" }); chk.checked = useTheme;
    chk.addEventListener("change", function () { c.disabled = chk.checked; on(chk.checked ? null : c.value); changed(); E.renderOverlayOnly(); });
    CS.History.bind(c);
    c.addEventListener("input", function () { on(c.value); E.dirty = true; E.redraw(); });
    c.addEventListener("change", function () { E.touch(); });
    return h("div", { class: "field" }, [h("span", { class: "flabel", text: label }), h("div", { class: "row" }, [c, h("label", { class: "check", for: id + "-t" }, [chk, " Usar el del tema"])])]);
  }

  function renderSlidePanel(box) {
    var s = slide(), th = theme(), L = CS.layout(s.layout);
    box.appendChild(h("h3", { class: "ptitle", text: E.place ? E.place(E.cur) : "Diapositiva " + (E.cur + 1) }));
    var lb = h("button", { type: "button", class: "lpick", id: "p-layout", "aria-label": "Maqueta: " + L.name + ". Cambiar la maqueta" }, [layoutIcon(L.id), h("span", null, [h("b", { text: L.name })]), h("span", { class: "chev", "aria-hidden": "true", text: "›" })]);
    lb.addEventListener("click", function () { LE.mode = "layouts"; layoutTab = L.n >= 6 ? "6" : String(L.n); E.renderProps(); var t = document.querySelector("#props-body [role=tab][aria-selected=true]"); if (t) { t.focus(); } });
    box.appendChild(U.section(null, [E.nameField(s, "p-name")]));
    lb.setAttribute("aria-describedby", "p-layout-hint");
    box.appendChild(U.section("Maqueta", [h("p", { class: "visually-hidden", id: "p-layout-hint", text: "En cuántas celdas se divide la diapositiva. En el móvil las celdas se apilan en este orden." }), lb]));
    var list = h("ol", { class: "celllist", id: "p-cells" });
    s.cells.forEach(function (el, i) {
      var b = h("button", { type: "button", class: "cellrow" + (el ? "" : " add"), "data-cell": String(i), title: el ? CS.cellElementLabel(el) : null }, [
        h("span", { class: "cnum", text: String(i + 1) }), layoutIcon(s.layout, i),
        el ? kindIcon(el.kind) : h("span", { class: "plus", "aria-hidden": "true", text: "+" }),
        h("span", { class: "clab", text: el ? CS.cellElementLabel(el) : "Nuevo elemento" }),
        el && ((CS.isRequiredKind(el) && E.project.nav === "seq") || (CS.mustCompleteAll(el) && (el.kind !== "steps" || E.project.nav === "seq"))) ? h("span", { class: "req", title: "Obligatorio en la navegación secuencial", text: "Obligatorio" }) : null
      ]);
      b.addEventListener("click", function () { if (el) { LE.selectCell(i); var f = $("props-body").querySelector("input, textarea, select, button.pback"); if (f) { f.focus(); } } else { LE.openCatalog(i); } });
      list.appendChild(h("li", null, [b]));
    });
    box.appendChild(U.section("Elementos", [list]));
    var fb = CS.bgOf(s, th);
    var modeSel = U.chipsInput("p-bgmode", "Fondo de esta diapositiva", [["course", "Del curso", "Fondo del curso"], ["own", "Solo aquí", "Otro fondo solo aquí"], ["none", "Sin fondo", "Sin fondo (solo el color del tema)"]], fb.mode, function (v) {
      s.bg.mode = v; changed(); E.renderProps(); var x = document.querySelector("#p-bgmode input:checked"); if (x) { x.focus(); }
    });
    var bgKids = [modeSel];
    if (fb.mode === "course") {
      bgKids.push(h("p", { class: "hint", id: "p-bgcourse", text: "Fondo del curso: " + LE.fondoText(th.fondo) + ". Se cambia en Diseño y vale para todas las diapositivas que lo usan." }));
      bgKids.push(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", text: "Cambiar el fondo del curso", onclick: function () { CS.App.showView("design"); var t = $("th-fondo-h"); if (t) { t.scrollIntoView({ block: "start" }); } } })]));
    } else if (fb.mode === "own") {
      if (!fb.asset && !fb.ill) { bgKids.push(themeColor(fb.preset ? "Color bajo el dibujo" : "Color de fondo", "p-lbg", s.bg.color, th.bg, function (v) { s.bg.color = v; })); }
      bgKids = bgKids.concat(LE.bgControls(s.bg, { id: "p-bg", slide: s, live: function () { E.dirty = true; E.redraw(); },
        rebuild: function (f) { changed(); E.renderOverlayOnly(); E.renderProps(); var x = f && $(f); if (x) { x.focus(); } } }));
    }
    box.appendChild(U.foldSection("Fondo", bgKids, "fondo", true));
    var illF = fb.ill, illMg = illF ? CS.illMg(illF, E.project.size.w, E.project.size.h) : null;
    var mk = [
      slider(s.mg ? "Hueco entre celdas" : "Márgenes (tamaño)", "p-margin", CS.slideMargin(s, th), 0, 60, function (v) { s.margin = v; }, s.mg ? "Espacio entre las celdas (los bordes van por lado, abajo)." : "Espacio entre las celdas y alrededor."),
      slider("Redondeo", "p-radius", CS.slideRadius(s, th), 0, 40, function (v) { s.radius = v; })
    ];
    var side = h("input", { type: "checkbox", id: "p-mgside" }); side.checked = !!s.mg;
    side.addEventListener("change", function () {
      CS.History.step(function () { s.mg = side.checked ? (illMg ? Object.assign({}, illMg) : (function (m) { var px = { l: m / E.project.size.w * 100, r: m / E.project.size.w * 100, t: m / E.project.size.h * 100, b: m / E.project.size.h * 100 }; return CS.cleanMg(px); })(CS.slideMargin(s, th))) : null; });
      changed(); E.renderOverlayOnly(); E.renderProps(); var x = $("p-mgside"); if (x) { x.focus(); }
    });
    mk.push(h("label", { class: "check", for: "p-mgside" }, [side, " Márgenes distintos por lado"]));
    if (s.mg) {
      var sideField = function (k, label) {
        var n = h("input", { type: "number", min: "0", max: "85", step: "1", id: "p-mg-" + k, class: "num" });
        n.value = String(s.mg[k]);
        n.addEventListener("change", function () {
          var v = Math.round(CS.num(n.value, 0, 85, s.mg[k])), o = s.mg[k === "l" ? "r" : k === "r" ? "l" : k === "t" ? "b" : "t"];
          if (v + o > 85) { v = Math.max(0, 85 - o); }
          n.value = String(v);
          if (v !== s.mg[k]) { CS.History.step(function () { s.mg[k] = v; }); changed(); E.renderOverlayOnly(); E.renderProps(); var x = $("p-mg-" + k); if (x) { x.focus(); } }
        });
        return h("div", { class: "field" }, [h("label", { for: n.id, text: label }), n]);
      };
      mk.push(h("div", { class: "grid-2 mgside", role: "group", "aria-label": "Márgenes por lado (%)" }, [sideField("l", "Izquierda (%)"), sideField("r", "Derecha (%)"), sideField("t", "Arriba (%)"), sideField("b", "Abajo (%)")]));
    }
    if (illMg && !CS.mgEq(s.mg, illMg)) {
      mk.push(h("button", { type: "button", class: "btn ghost sm", id: "p-mgback", text: "Volver a los del fondo",
        onclick: function () { CS.History.step(function () { s.mg = Object.assign({}, illMg); }); changed(); E.renderOverlayOnly(); E.renderProps(); var x = $("p-mgside"); if (x) { x.focus(); } } }));
    }
    if (s.margin != null || s.radius != null) {
      mk.push(h("button", { type: "button", class: "btn ghost sm", text: "Usar los del tema", onclick: function () { s.margin = null; s.radius = null; changed(); E.renderOverlayOnly(); E.renderProps(); } }));
    }
    box.appendChild(U.foldSection("Márgenes y redondeo", mk, "margenes", false, s.mg || illMg ? { open: true } : null));
    if (E.project.nav === "seq") {
      box.appendChild(h("p", { class: "hint", text: "Navegación secuencial: para avanzar, el alumno tiene que girar las tarjetas, abrir todos los puntos y elementos de las zonas sensibles e infografías, ver enteros los vídeos de archivo y responder las preguntas de esta diapositiva." }));
    }
  }

  var BOX_OPTS = [["", "Sin caja", "El texto va directamente sobre el fondo."], ["box", "Caja", "Un recuadro con borde fino alrededor del título y el texto."],
    ["round", "Redondeada", "Una tarjeta con las esquinas redondeadas y una sombra suave."], ["note", "Nota", "Una nota de color claro con la esquina doblada."],
    ["line", "Línea lateral", "Una línea del color principal a la izquierda, sin fondo."], ["label", "Etiqueta", "El título va en una banda de color; el color cambia en cada paso (1, 2, 3…), como en una secuencia."],
    ["bubble", "Bocadillo", "Un bocadillo de diálogo, para frases o avisos."]];
  var SVGNS = "http://www.w3.org/2000/svg";
  function boxIcon(st) {
    var sv = document.createElementNS(SVGNS, "svg"); sv.setAttribute("viewBox", "0 0 28 20"); sv.setAttribute("width", "28"); sv.setAttribute("height", "20"); sv.setAttribute("aria-hidden", "true"); sv.setAttribute("focusable", "false");
    function add(tag, at) { var e = document.createElementNS(SVGNS, tag); Object.keys(at).forEach(function (a) { e.setAttribute(a, at[a]); }); sv.appendChild(e); return e; }
    var line = { fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round" };
    if (st === "box") { add("rect", Object.assign({ x: "2", y: "2", width: "24", height: "16" }, line)); }
    if (st === "round") { add("rect", Object.assign({ x: "2", y: "2", width: "24", height: "16", rx: "5" }, line)); }
    if (st === "note") { add("path", Object.assign({ d: "M2 2h24v11l-5 5H2z M21 18v-5h5" }, line)); }
    if (st === "line") { add("path", { d: "M3 2v16", stroke: "currentColor", "stroke-width": "3", "stroke-linecap": "round" }); }
    if (st === "label") { add("rect", Object.assign({ x: "2", y: "2", width: "24", height: "16" }, line)); add("rect", { x: "2", y: "2", width: "24", height: "6", fill: "currentColor" }); }
    if (st === "bubble") { add("path", Object.assign({ d: "M6 2h16a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H11l-5 3v-3a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" }, line)); }
    var y0 = st === "label" ? 12 : 8;
    add("path", Object.assign({ d: (st === "line" ? "M8 " : "M7 ") + y0 + "h13 " + (st === "line" ? "M8 " : "M7 ") + (y0 + 4) + "h9" }, line));
    return sv;
  }
  LE.boxControls = function (el) {
    var out = [], cur = CS.BOX_STYLES.indexOf(el.box) >= 0 ? el.box : "";
    var fs = h("fieldset", { class: "boxopts", id: "p-tbox" }, [h("legend", { class: "visually-hidden", text: "Caja del texto" })]);
    BOX_OPTS.forEach(function (o) {
      var r = h("input", { type: "radio", name: "p-tbox-r", value: o[0] || "none", id: "p-tbox-" + (o[0] || "none"), class: "boxopt-r", "aria-describedby": "p-tbox-hint" });
      if (o[0] === cur) { r.checked = true; }
      r.addEventListener("change", function () {
        if (!r.checked) { return; }
        CS.History.step(function () { if (o[0]) { el.box = o[0]; } else { delete el.box; delete el.boxc; delete el.bandc; } });
        E.touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps(); var x = $("p-tbox-" + (o[0] || "none")); if (x) { x.focus(); }
      });
      fs.appendChild(h("label", { class: "boxopt", for: r.id }, [r, boxIcon(o[0]), h("span", { text: o[1] })]));
    });
    out.push(fs);
    var cd = BOX_OPTS.filter(function (o) { return o[0] === cur; })[0];
    out.push(h("p", { class: "hint", id: "p-tbox-hint", text: cd[1] + ": " + cd[2].charAt(0).toLowerCase() + cd[2].slice(1) }));
    if (cur && cur !== "line") {
      out.push(h("div", { class: "field" }, [h("p", { class: "flabel", "aria-hidden": "true", text: "Color de la caja" }), U.chipsInput("p-tboxc", "Color de la caja", [["", "Del tema", "Un tono claro del color principal (o del de acento en la nota)"], ["white", "Blanco", "Caja blanca"], ["sec", "Acento", "El color de acento del tema"]], el.boxc || "", function (v) {
        if (v) { el.boxc = v; } else { delete el.boxc; }
        E.renderOverlayOnly(); var x = document.querySelector("#p-tboxc input:checked"); if (x) { x.focus(); }
      })]));
    }
    if (cur === "label") {
      out.push(h("div", { class: "field" }, [h("p", { class: "flabel", "aria-hidden": "true", text: "Color de la banda" }), U.chipsInput("p-tband", "Color de la banda", [["", "Según el paso", "Un color del tema distinto en cada paso (el número del título o el orden de las diapositivas seguidas con etiqueta)"], ["p", "Principal", "Siempre el color principal"]], el.bandc || "", function (v) {
        if (v) { el.bandc = v; } else { delete el.bandc; }
        E.renderOverlayOnly(); var x = document.querySelector("#p-tband input:checked"); if (x) { x.focus(); }
      })]));
      out.push(h("p", { class: "hint", text: "El color se oscurece solo si hace falta para que el título se lea (contraste AA)." }));
    }
    return out;
  };

  LE.fondoText = function (f) {
    if (f && f.asset) { return "una imagen" + (f.veil && f.veil.a > 0 ? " con velo" : ""); }
    var d = f && CS.fondo(f.preset);
    return d ? "el fondo predefinido «" + d.name + "»" : "el color de fondo del tema";
  };
  LE.bgControls = function (target, o) {
    U = E.ui;
    var out = [], id = o.id, pre = !target.asset && CS.fondo(target.preset), sl = o.slide || null;
    function illMgOf(fid) { var f = CS.fondoIll(fid); return f && CS.Editor && CS.Editor.project ? CS.illMg(f, CS.Editor.project.size.w, CS.Editor.project.size.h) : null; }
    function leaveIll() { if (sl && pre && pre.ill && CS.mgEq(sl.mg, illMgOf(pre.id))) { sl.mg = null; } }
    function setAsset(aid) { leaveIll(); target.asset = aid; delete target.preset; if (!target.veil) { target.veil = { dark: false, a: 0.7 }; } o.rebuild(id + "-lib"); }
    function setPreset(fid, focusId) {
      CS.History.step(function () {
        leaveIll(); target.asset = null; target.veil = null; target.preset = fid;
        var m = sl ? illMgOf(fid) : null; if (m) { sl.mg = m; }
      });
      o.rebuild(focusId || id + "-pre");
    }
    function openFondos(btn) { LE.fondoDialog(pre ? target.preset : null, function (fid) { setPreset(fid); }, btn, { ill: !!sl }); }
    function pickBg() { CS.App.pickImage(target, "bg", function () { o.rebuild(id + "-up"); }, { onPreset: sl ? function (fid) { setPreset(fid, id + "-pre"); } : null }); }
    function delBtn(label) {
      return h("button", { type: "button", class: "btn ghost sm", id: id + "-del", text: "Quitar el fondo", "aria-label": label, onclick: function () {
        leaveIll(); target.asset = null; target.veil = null; delete target.preset; o.rebuild(id + "-up");
      } });
    }
    if (pre && pre.ill && sl) {
      var zm = illMgOf(pre.id);
      var thumb = h("img", { alt: "", width: "96", height: "54", class: "fcard-img", src: "fondos/" + pre.mini + "?v=" + window.CurioseaScorm.version });
      out.push(h("div", { class: "fcard", id: id + "-card" }, [thumb, h("span", { class: "fcard-t" }, [h("b", { text: pre.name }), h("span", { text: "Fondo ilustrado" })]),
        h("button", { type: "button", class: "btn ghost sm", id: id + "-pre", text: "Cambiar", "aria-describedby": id + "-card-d", onclick: function () { openFondos(this); } })]));
      out.push(h("p", { class: "visually-hidden", id: id + "-card-d", text: "Elegir otro fondo predefinido" }));
      var inZ = h("input", { type: "checkbox", id: id + "-inzone", "aria-describedby": id + "-inzone-h" }); inZ.checked = CS.mgEq(sl.mg, zm);
      inZ.addEventListener("change", function () { CS.History.step(function () { sl.mg = inZ.checked ? Object.assign({}, zm) : null; }); o.rebuild(id + "-inzone"); });
      out.push(h("label", { class: "check", for: id + "-inzone" }, [inZ, " Poner el texto dentro " + (/^el /.test(pre.zw) ? "del " + pre.zw.slice(3) : "de " + pre.zw)]));
      out.push(h("p", { class: "hint", id: id + "-inzone-h", text: "Usa los márgenes que trae el fondo." }));
      out.push(h("div", { class: "pactions" }, [delBtn("Quitar el fondo (la foto ilustrada)")]));
      return out;
    }
    out.push(h("p", { class: "hint", id: id + "-now", text: "Ahora: " + LE.fondoText(target) + "." }));
    out.push(h("div", { class: "pactions" }, [
      h("button", { type: "button", class: "btn ghost sm", id: id + "-up", text: target.asset ? "Cambiar la imagen" : "Subir una imagen", onclick: pickBg }),
      h("button", { type: "button", class: "btn ghost sm", id: id + "-lib", text: "Imágenes del curso", onclick: function () { CS.ImagePicker.library(setAsset, this); } }),
      h("button", { type: "button", class: "btn ghost sm", id: id + "-pre", text: "Fondos predefinidos", onclick: function () { openFondos(this); } }),
      target.asset || pre ? delBtn(target.asset ? "Quitar el fondo (la imagen)" : "Quitar el fondo (el dibujo predefinido)") : null
    ]));
    if (pre && ["16", "17", "18"].indexOf(target.preset) >= 0) {
      out.push(h("p", { class: "hint", id: id + "-side", text: "La planta queda a la " + (target.preset === "18" ? "derecha: pon el contenido a la izquierda" : "izquierda: pon el contenido a la derecha") + " para que se lea bien. En el móvil y en el modo accesible no se muestra." }));
    } else if (pre) {
      out.push(h("p", { class: "hint", id: id + "-side", text: "Es decorativo: en el móvil y en el modo accesible no se muestra." }));
    }
    if (target.asset) {
      var vOn = !!(target.veil && target.veil.a > 0);
      var vc = h("input", { type: "checkbox", id: id + "-veil" }); vc.checked = vOn;
      vc.addEventListener("change", function () { target.veil = vc.checked ? { dark: target.veil ? target.veil.dark : false, a: 0.7 } : null; o.rebuild(id + "-veil"); });
      out.push(h("label", { class: "check", for: id + "-veil" }, [vc, " Velo para que se lea el texto"]));
      if (vOn) {
        out.push(U.field("Tono del velo", U.selectInput([["light", "Claro (texto oscuro)"], ["dark", "Oscuro (texto claro)"]], target.veil.dark ? "dark" : "light", function (v) { target.veil.dark = v === "dark"; o.rebuild(id + "-veil-tone"); }), id + "-veil-tone"));
        var r = h("input", { type: "range", min: "0", max: "90", step: "1", id: id + "-veil-a-r", "aria-label": "Intensidad del velo (%) (deslizador)" });
        var n = h("input", { type: "number", min: "0", max: "90", step: "1", id: id + "-veil-a", class: "num" });
        r.value = n.value = String(Math.round(target.veil.a * 100));
        CS.History.bind(r);
        r.addEventListener("input", function () { n.value = r.value; target.veil.a = +r.value / 100; o.live(); });
        n.addEventListener("change", function () { var v = Math.round(CS.num(n.value, 0, 90, 70)); n.value = r.value = String(v); target.veil.a = v / 100; o.live(); });
        out.push(h("div", { class: "field" }, [h("label", { for: id + "-veil-a", text: "Intensidad del velo (%)" }), h("div", { class: "slider" }, [r, n])]));
      } else {
        out.push(h("p", { class: "msg warn", role: "status", text: "Sin velo, el texto encima de la foto puede no leerse bien (WCAG AA pide un contraste de 4,5:1)." }));
      }
    }
    return out;
  };
  var fdlg = null;
  LE.fondoDialog = function (cur, onPick, opener, opt) {
    var th = theme(), withIll = !!(opt && opt.ill);
    if (!fdlg) {
      fdlg = h("dialog", { class: "ip-lib fondos-dlg", "aria-labelledby": "fondos-h" });
      document.body.appendChild(fdlg);
      fdlg.addEventListener("close", function () { var op = fdlg.__opener; if (op && document.contains(op)) { op.focus(); } });
    }
    fdlg.__opener = opener;
    fdlg.innerHTML = "";
    fdlg.appendChild(h("h2", { id: "fondos-h", text: "Fondos predefinidos" }));
    fdlg.appendChild(h("p", { class: "hint", text: withIll ? "Los básicos y temáticos se pintan con los colores del tema. Los ilustrados son fotos y no cambian; traen su zona de texto. Al curso solo va el fondo que uses." : "Se pintan con los colores del tema y cambian con él. Al curso solo va el fondo que uses." }));
    [["basicos", "Básicos"]].concat(withIll ? [["ilustrados", "Ilustrados"]] : []).concat([["tematicos", "Temáticos"]]).forEach(function (g) {
      var list = h("ul", { class: "ip-grid", "aria-labelledby": "fondos-g-" + g[0] });
      CS.FONDOS.filter(function (f) { return f.group === g[0]; }).forEach(function (f) {
        var im = h("img", { alt: "", width: "192", height: "108" });
        if (f.ill) { im.src = "fondos/" + f.mini + "?v=" + window.CurioseaScorm.version; im.decoding = "async"; }
        else { CS.loadFondo(f.id, th).then(function (rec) { if (rec) { im.src = rec.url; } }); }
        list.appendChild(h("li", null, [h("button", { type: "button", class: "ip-cell fondo-cell", "data-fondo": f.id, "aria-pressed": String(f.id === cur),
          onclick: function () { fdlg.close(); onPick(f.id); } }, [im, h("span", { text: f.name })])]));
      });
      fdlg.appendChild(h("h3", { id: "fondos-g-" + g[0] }, [g[1]]));
      fdlg.appendChild(list);
    });
    fdlg.appendChild(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", text: "Cancelar", onclick: function () { fdlg.close(); } })]));
    fdlg.showModal();
    var first = fdlg.querySelector('[aria-pressed="true"]') || fdlg.querySelector(".ip-cell");
    if (first) { first.focus(); }
  };

  var layoutTab = "all";
  function renderLayouts(box) {
    var s = slide();
    box.appendChild(back("Diapositiva"));
    box.appendChild(h("h3", { class: "ptitle", id: "lay-h", text: "Maqueta" }));
    box.appendChild(h("p", { class: "flabel", id: "lay-n", text: "Número de celdas" }));
    var tabs = [["all", "Todas"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6+"]];
    var tl = h("div", { class: "segtabs", role: "tablist", "aria-labelledby": "lay-n" });
    var panel = h("div", { class: "laygrid-wrap", role: "tabpanel", id: "lay-panel", tabindex: "-1" });
    tabs.forEach(function (t, i) {
      var b = h("button", { type: "button", role: "tab", id: "lay-tab-" + t[0], "aria-selected": layoutTab === t[0] ? "true" : "false", "aria-controls": "lay-panel", tabindex: layoutTab === t[0] ? "0" : "-1", text: t[1],
        "aria-label": t[0] === "all" ? "Todas las maquetas" : (t[0] === "6" ? "6 o más celdas" : t[1] + (t[0] === "1" ? " celda" : " celdas")) });
      b.addEventListener("click", function () { layoutTab = t[0]; E.renderProps(); var x = $("lay-tab-" + t[0]); if (x) { x.focus(); } });
      b.addEventListener("keydown", function (ev) {
        var d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
        if (!d) { return; }
        ev.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length][0]; layoutTab = n; E.renderProps(); var x = $("lay-tab-" + n); if (x) { x.focus(); }
      });
      tl.appendChild(b);
    });
    panel.setAttribute("aria-labelledby", "lay-tab-" + layoutTab);
    box.appendChild(tl);
    function grid(list, label) {
      var g = h("div", { class: "laygrid", role: "group", "aria-label": label });
      list.forEach(function (l) {
        var b = h("button", { type: "button", class: "layout-btn", "data-layout": l.id, "aria-pressed": l.id === s.layout ? "true" : "false", "aria-label": l.name, title: l.name }, [layoutIcon(l.id)]);
        b.addEventListener("click", function () { LE.applyLayout(l.id); });
        g.appendChild(b);
      });
      return g;
    }
    var shown = CS.LAYOUTS.filter(function (l) { return layoutTab === "all" || (layoutTab === "6" ? l.n >= 6 : String(l.n) === layoutTab); });
    var rec = recent.map(function (id) { return CS.layout(id); }).filter(function (l) { return shown.indexOf(l) >= 0; });
    if (rec.length) { panel.appendChild(h("p", { class: "flabel", text: "Usadas recientemente" })); panel.appendChild(grid(rec, "Maquetas usadas recientemente")); }
    panel.appendChild(h("p", { class: "flabel", text: layoutTab === "all" ? "Todas las maquetas" : "Maquetas" }));
    panel.appendChild(grid(shown, "Maquetas"));
    box.appendChild(panel);
  }
  LE.applyLayout = function (id) {
    var s = slide();
    if (id === s.layout) { return; }
    var res = CS.changeLayout(s, id);
    function go() { CS.History.step(apply); }
    function apply() {
      s.layout = CS.layout(id).id; s.cells = res.cells;
      if (CS.layout(id).tf) { var th0 = E.project.theme; if (s.mg && !CS.bgOf(s, th0).ill) { delete s.mg; } if (CS.slideMargin(s, th0) < 12) { s.margin = CS.DEFAULT_THEME.margin; } }
      var avm = CS.Narracion ? CS.Narracion.afterLayout(s) : "";
      if (res.dropped.some(function (e) { return e.kind === "decision"; }) && CS.Branches) { CS.Branches.norm(E.project); E.cur = E.project.slides.indexOf(s); E.renderThumbs(); }
      remember(s.layout);
      if (E.onSlide && !E.tplOn) { E.onSlide(); }
      if (E.sel && cellIndexOf(E.sel) < 0) { E.sel = null; }
      E.touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps();
      E.announce("Maqueta cambiada: " + CS.layout(id).name + "." + (res.kept ? (res.kept === 1 ? " Se conserva 1 elemento." : " Se conservan " + res.kept + " elementos.") : "") + avm);
      var b = document.querySelector('#props-body [data-layout="' + s.layout + '"]'); if (b) { b.focus(); }
    }
    var avq = CS.Narracion ? CS.Narracion.beforeLayout(s, id, res) : "";
    if (res.dropped.length) {
      CS.App.confirm("¿Cambiar de maqueta?", (res.dropped.length === 1 ? "La nueva maqueta tiene menos celdas: se eliminará 1 elemento: " : "La nueva maqueta tiene menos celdas: se eliminarán " + res.dropped.length + " elementos: ") +
        res.dropped.map(function (e) { return CS.cellElementLabel(e); }).join("; ") + "." + (avq ? " " + avq : "") + " Puedes deshacerlo con Ctrl+Z.", "Cambiar y eliminar", go);
    } else if (avq) { CS.App.confirm("¿Cambiar de maqueta?", avq + " Puedes deshacerlo con Ctrl+Z.", "Cambiar de maqueta", go); }
    else { go(); }
  };

  var CATALOG = [
    ["Básicos", ["text", "image", "imagetext", "link", "card", "file"]],
    ["Multimedia", ["video", "audio"]],
    ["Interactivos", ["hotspots", "infographic", "steps"]],
    ["Ejercicios", ["quiz", "decision"]]
  ];
  LE.openCatalog = function (i, from) {
    if (CS.Anadir) { var s0 = slide(); if (s0 && s0.type === "layout" && i >= 0 && i < s0.cells.length && !s0.cells[i]) { from = from || document.activeElement; E.sel = null; LE.mode = "slide"; LE.target = -1; E.renderOverlayOnly(); CS.Anadir.openElements({ cell: i }, from || document.activeElement); } return; }
    LE.mode = "catalog"; LE.target = i; E.sel = null;
    E.renderOverlayOnly(); E.renderProps();
    var f = $("props-body").querySelector("#p-paste") || $("props-body").querySelector(".cat-btn"); if (f) { f.focus(); }
  };
  document.addEventListener("keydown", function (ev) {
    if (!(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.altKey || String(ev.key).toLowerCase() !== "v" || ev.defaultPrevented) { return; }
    if (LE.mode !== "catalog" || LE.target < 0 || !clipOk()) { return; }
    var a = document.activeElement, tg = a && a.tagName;
    if (a && (a.isContentEditable || tg === "TEXTAREA" || (tg === "INPUT" && !/^(button|checkbox|radio|range|color|file|submit|reset)$/i.test(a.type)))) { return; }
    var ed = $("editor"); if (!ed || ed.hidden || (a && a.closest && a.closest("dialog[open]"))) { return; }
    ev.preventDefault(); LE.paste(LE.target, false);
  });
  LE.clip = null;
  function clipOk() {
    if (!LE.clip || LE.clip.session !== E.session) { LE.clip = null; return false; }
    return true;
  }
  LE.copy = function (i) {
    var el = slide().cells[i];
    if (!el) { return; }
    LE.clip = { session: E.session, json: JSON.stringify(el), label: CS.cellElementLabel(el) };
    E.toast("Copiado. Pulsa una celda vacía y elige «Pegar», o usa Ctrl+V.");
    if (LE.mode === "element") { E.renderProps(); }
  };
  function cellMenu(i, anchor, ev) {
    var s = slide(), el = s.cells[i], has = clipOk();
    var items = el ? [
      { label: "Copiar el elemento", aria: "Control+C", on: function () { LE.copy(i); } },
      { label: "Reemplazar por lo copiado", aria: "Control+V", disabled: !has, on: function () { LE.paste(i, true); } },
      { sep: true },
      { label: "Quitar el elemento", danger: true, on: function () { removeEl(i); } }
    ] : [
      { label: "Pegar", aria: "Control+V", disabled: !has, on: function () { LE.paste(i, false); } },
      { label: "Añadir un elemento", on: function () { LE.openCatalog(i); } }
    ];
    CS.contextMenu(items, anchor, ev, "Celda " + (i + 1));
  }
  LE.paste = function (i, replace) {
    var s = slide();
    if (!clipOk() || s.type !== "layout" || i < 0 || i >= s.cells.length) { return; }
    if (s.cells[i] && !replace) { return; }
    var el = JSON.parse(LE.clip.json);
    var noDec = el.kind === "decision" && CS.Branches ? CS.Branches.cellBlock(E.cur, i) : "";
    if (noDec) { E.announce(noDec); return; }
    var wasDec = !!(s.cells[i] && s.cells[i].kind === "decision");
    var oldId = el.id, idMap = CS.Idiomas.renewIds(el);
    CS.History.commit();
    s.cells[i] = el; CS.Idiomas.copyLayer(E.project, oldId, s.id + ".cells." + el.id, idMap);
    LE.target = -1;
    if (wasDec || el.kind === "decision") { CS.Branches.norm(E.project); E.cur = E.project.slides.indexOf(s); }
    E.touch(); CS.History.commit(); E.showImages();
    if (wasDec || el.kind === "decision") { E.renderThumbs(); }
    LE.selectCell(i, true);
    if (E.toastHide) { E.toastHide(); }
    E.announce("Pegado en la celda " + (i + 1) + ": " + LE.clip.label + ".");
  };
  function renderCatalog(box) {
    box.appendChild(back("Diapositiva"));
    box.appendChild(h("h3", { class: "ptitle", text: "Nuevo elemento" }));
    box.appendChild(h("p", { class: "hint", text: "Para la celda " + (LE.target + 1) + "." }));
    if (clipOk()) {
      box.appendChild(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm wrap", id: "p-paste", title: "Ctrl+V", text: "Pegar: " + LE.clip.label.slice(0, 50), onclick: function () { LE.paste(LE.target, false); } })]));
    }
    CATALOG.forEach(function (grp) {
      var g = h("div", { class: "catgrid", role: "group", "aria-label": grp[0] });
      var why = "";
      grp[1].forEach(function (kind) {
        var no = kind === "decision" && CS.Branches ? CS.Branches.cellBlock(E.cur, LE.target) : "";
        var b = h("button", { type: "button", class: "cat-btn", "data-kind": kind, "aria-disabled": no ? "true" : null, "aria-describedby": no ? "cat-why" : null, title: no || null }, [kindIcon(kind), h("span", { text: CS.ELEMENT_NAMES[kind] })]);
        b.addEventListener("click", function () { if (no) { E.announce(no); return; } LE.addToCell(LE.target, kind); });
        g.appendChild(b);
        if (no) { why = CS.ELEMENT_NAMES[kind] + ": " + no; }
      });
      box.appendChild(h("section", { class: "psec" }, [h("h4", { class: "cath", text: grp[0] }), g, why ? h("p", { class: "hint", id: "cat-why", text: why }) : null]));
    });
  }
  LE.addToCell = function (i, kind) {
    var s = slide();
    if (i < 0 || i >= s.cells.length) { return; }
    if (kind === "video") { LE.videoCell = i; CS.App.openVideo(null); return; }
    if (kind === "decision" && CS.Branches && CS.Branches.cellBlock(E.cur, i)) { E.announce(CS.Branches.cellBlock(E.cur, i)); return; }
    var el = CS.newCellElement(kind, E.project.lang);
    CS.History.commit();
    s.cells[i] = el;
    LE.target = -1;
    if (kind === "decision") { CS.Branches.norm(E.project); E.cur = E.project.slides.indexOf(s); }
    E.touch(); CS.History.commit(); E.showImages();
    if (kind === "decision") { E.renderThumbs(); }
    LE.selectCell(i);
    E.announce(kind === "decision" ? "Decisión añadida en la celda " + (i + 1) + ", con dos opciones y una diapositiva de respuesta para cada una." : kind === "file" ? "Elemento «Descargar archivo» añadido en la celda " + (i + 1) + ". Elige el archivo." : kind === "audio" ? "Audio añadido en la celda " + (i + 1) + ". Elige el archivo de audio." : CS.ELEMENT_NAMES[kind] + " añadido en la celda " + (i + 1) + ".");
    if (kind === "image" || kind === "imagetext" || kind === "hotspots") { CS.App.pickImage(el); }
    if (kind === "audio" || kind === "file") { var fb = $(kind === "audio" ? "p-achange" : "p-fchange"); if (fb) { fb.focus(); } if (kind === "audio") { CS.Medios.pickAudio(el); } else { CS.Medios.pickFile(el); } return; }
    var f = $("props-body").querySelector("textarea, input[type=text], button.btn"); if (f && kind !== "image" && kind !== "imagetext" && kind !== "hotspots") { f.focus(); }
  };
  LE.placeVideo = function (o) {
    var s = slide(), i = LE.videoCell;
    LE.videoCell = -1;
    if (s.type !== "layout" || i == null || i < 0 || i >= s.cells.length) { return false; }
    CS.History.commit();
    s.cells[i] = CS.newCellVideo(o);
    LE.target = -1;
    E.touch(); CS.History.commit(); E.showImages();
    LE.selectCell(i, true);
    E.announce("Vídeo añadido en la celda " + (i + 1) + ".");
    return true;
  };
  LE.removeEl = function (i) { removeEl(i); };
  LE.layoutIcon = function (id, hl) { return layoutIcon(id, hl); };
  LE.cellMenu = function (i, anchor) { cellMenu(i, anchor, null); };
  LE.moveCell = function (i, j) {
    var s = slide();
    if (i === j || i < 0 || j < 0 || i >= s.cells.length || j >= s.cells.length) { return; }
    CS.History.commit();
    var tmp = s.cells[j]; s.cells[j] = s.cells[i]; s.cells[i] = tmp;
    E.touch(); CS.History.commit(); E.redraw(); LE.selectCell(j, true); E.announce("Elemento movido a la celda " + (j + 1) + ".");
  };
  LE.dupCell = function (i) {
    var s = slide(), el = s.cells[i], j = s.cells.indexOf(null);
    if (!el) { return false; }
    if (el.kind === "decision") { E.toast("La decisión no se puede duplicar: va una por diapositiva."); return false; }
    if (j < 0) { E.toast("No hay ninguna celda vacía: elige una maqueta con más celdas (barra de arriba, «Maqueta») o copia el elemento con Ctrl+C."); return false; }
    var c = JSON.parse(JSON.stringify(el)), idMap = CS.Idiomas.renewIds(c);
    CS.History.commit(); s.cells[j] = c; CS.Idiomas.copyLayer(E.project, el.id, s.id + ".cells." + c.id, idMap); E.touch(); CS.History.commit(); E.showImages(); E.redraw();
    LE.selectCell(j, true);
    E.announce("Elemento duplicado en la celda " + (j + 1) + ".");
    return true;
  };
  function removeEl(i) {
    var s = slide(), el = s.cells[i];
    if (!el) { return; }
    CS.History.commit();
    s.cells[i] = null;
    E.sel = null; LE.mode = "slide";
    if (el.kind === "decision") { CS.Branches.norm(E.project); E.cur = E.project.slides.indexOf(s); }
    E.touch(); CS.History.commit(); if (el.kind === "decision") { E.renderThumbs(); } E.redraw(); E.renderOverlayOnly(); E.renderProps();
    E.announce((el.kind === "decision" ? "Decisión quitada de la celda " + (i + 1) + ": sus respuestas quedan como diapositivas normales." : CS.ELEMENT_NAMES[el.kind] + " quitado de la celda " + (i + 1) + ".") + " Ctrl+Z para deshacer.");
    var b = document.querySelector('#overlay [data-cell="' + i + '"] .cell-add'); if (b) { b.focus(); }
  }

  function tfield(label, id, val, max, rows, on, ph) {
    var i = rows ? h("textarea", { rows: String(rows), maxlength: String(max), placeholder: ph || "" }) : h("input", { type: "text", maxlength: String(max), placeholder: ph || "" });
    i.value = val || "";
    i.addEventListener("input", function () { on(i.value); E.touch(); E.redraw(); E.scheduleOverlay(); });
    return U.field(label, i, id);
  }
  function rfield(label, id, obj, key, max, rows, ph, o) {
    o = o || {};
    return CS.RichEdit.field({ label: label, id: id, obj: obj, key: key, max: max, rows: rows, ph: ph, link: o.link, lists: o.lists, size: true, pt: o.pt, title: o.title,
      onChange: function () { if (o.on) { o.on(); } E.touch(); E.redraw(); E.scheduleOverlay(); } });
  }
  function tifield(label, id, obj, key, max, ph, pt, rows) { return rfield(label, id, obj, key, max, rows || 1, ph, { title: true, pt: pt }); }
  LE.rfield = rfield; LE.tifield = tifield;
  function sel(label, id, opts, val, on) { return U.field(label, U.selectInput(opts, val, function (v) { on(v); E.renderOverlayOnly(); }), id); }
  function overflowNote(el) {
    return h("p", { class: "msg warn", role: "status", id: "p-overflow", text: el.kind === "card" ?
      "El texto no cabe en la tarjeta: acórtalo, pon la imagen a un lado o de fondo, o elige una maqueta con celdas más grandes. En el curso se podrá desplazar, pero se verá cortado en el PDF." :
      "El texto no cabe en la celda: acórtalo, elige un tamaño más pequeño o una maqueta con celdas más grandes. En el curso se podrá desplazar, pero se verá cortado en el PDF." });
  }
  function fitNote() { return h("p", { class: "msg fitnote", role: "status", id: "p-fit", text: "El texto se ha reducido para que quepa." }); }
  LE.syncOverflowNote = function () {
    var el = selEl(), body = $("props-body"), sub = body && body.querySelector(".psub");
    if (!el || LE.mode !== "element" || !sub) { return false; }
    var i = cellIndexOf(el.id), note = $("p-overflow"), want = LE.overflow.indexOf(i) >= 0;
    if (want && !note) { sub.insertAdjacentElement("afterend", overflowNote(el)); }
    if (!want && note) { note.remove(); }
    var fn = $("p-fit"), wantF = (LE.fitted || []).indexOf(i) >= 0;
    if (wantF && !fn) { sub.insertAdjacentElement("afterend", fitNote()); }
    if (!wantF && fn) { fn.remove(); }
    return true;
  };
  function renderElement(box, el) {
    var s = slide(), i = cellIndexOf(el.id), th = theme();
    box.appendChild(back("Diapositiva"));
    box.appendChild(h("h3", { class: "ptitle" }, [kindIcon(el.kind), h("span", { text: CS.ELEMENT_NAMES[el.kind] })]));
    box.appendChild(h("p", { class: "psub", text: "Celda " + (i + 1) + " de " + s.cells.length }));
    if (LE.overflow.indexOf(i) >= 0) { box.appendChild(overflowNote(el)); }
    if ((LE.fitted || []).indexOf(i) >= 0) { box.appendChild(fitNote()); }
    var k = [];
    if (el.kind === "text") {
      k.push(tfield("Antetítulo (opcional)", "p-eyebrow", el.eyebrow, 120, 0, function (v) { el.eyebrow = v; }, "Por ejemplo: MÓDULO 1"));
      var tsz = CS.TEXT_SIZES[el.size] || CS.TEXT_SIZES.m;
      k.push(tifield("Título", "p-ttitle", el, "title", 300, "Escribe el título", tsz.title, 2));
      k.push(rfield("Texto", "p-tbody", el, "body", 5000, 6, "Escribe el texto", { pt: tsz.body }));
      k.push(h("div", { class: "grid-2" }, [sel("Tamaño base del título", "p-tsize", [["s", "Pequeño"], ["m", "Mediano"], ["l", "Grande"]], el.size, function (v) {
        var was = (CS.TEXT_SIZES[el.size] || CS.TEXT_SIZES.m).body, now = (CS.TEXT_SIZES[v] || CS.TEXT_SIZES.m).body;
        if (was !== now && el.body) {
          var rt = CS.RichEdit.get(el, "body", 5000);
          rt.forEach(function (b) { b.r.forEach(function (r) { if (!r.s) { r.s = was; } if (r.s === now) { delete r.s; } }); });
          CS.RichEdit.set(el, "body", CurioseaScorm.RT.clean(rt, 5000) || rt);
        }
        el.size = v; E.touch(); E.redraw();
        E.renderProps(); var xs = $("p-tsize"); if (xs) { xs.focus(); }
      }),
        sel("Alineación", "p-talign", [["left", "Izquierda"], ["center", "Centro"]], el.align, function (v) { el.align = v; })]));
      k.push(h("p", { class: "hint tsize-hint", id: "p-tsize-hint", text: "Si eliges un tamaño en la barra del título, ese tamaño manda sobre este." }));
      k.push(sel("Posición vertical", "p-tvalign", [["top", "Arriba"], ["middle", "Centro"], ["bottom", "Abajo"]], el.valign, function (v) { el.valign = v; }));
      box.appendChild(U.section("Contenido", k));
      box.appendChild(U.section("Caja", LE.boxControls(el)));
    } else if (el.kind === "image" && CS.ImgAdjust) {
      box.appendChild(U.section("Contenido", CS.ImgAdjust.contentKids(el)));
      if (el.asset && CS.assets.has(el.asset)) { box.appendChild(U.section("Ajuste de la imagen", CS.ImgAdjust.adjustKids(el))); }
    } else if (el.kind === "image" || el.kind === "imagetext") {
      k.push(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-pickimg", text: el.asset ? "Cambiar la imagen" : "Elegir una imagen", onclick: function () { CS.App.pickImage(el); } })]));
      var cAlt = tfield("Texto alternativo", "p-calt", el.alt, 500, 2, function (v) { el.alt = v; if (CS.Editor.a11yRefresh) { CS.Editor.a11yRefresh(); } });
      k.push(cAlt);
      if (CS.A11y && CS.A11y.on(CS.Editor.project) && el.asset) {
        var cTa = cAlt.querySelector("textarea"); if (cTa) { cTa.disabled = el.dec === true; }
        k.push(CS.Editor.decCheck("p-cdec", { obj: el, dk: "dec", isDec: function () { return el.dec === true; } }, function (on) { if (cTa) { cTa.disabled = on; } CS.Editor.a11yRefresh(); }));
      } else { k.push(h("p", { class: "hint", text: "Describe lo que aporta la imagen. Déjalo vacío si es decorativa." })); }
      if (el.kind === "image") {
        k.push(sel("Ajuste", "p-cfit", [["cover", "Rellenar la celda (recorta)"], ["contain", "Encajar sin recortar"]], el.fit, function (v) { el.fit = v; }));
      } else {
        k.push(sel("Posición de la imagen", "p-cpos", [["top", "Arriba"], ["left", "A la izquierda"]], el.pos, function (v) { el.pos = v; }));
        k.push(tifield("Título", "p-ctitle", el, "title", 300, "", 24, 2));
        k.push(rfield("Texto", "p-cbody", el, "body", 3000, 4, "", { pt: 17 }));
      }
      box.appendChild(U.section("Contenido", k));
    } else if (el.kind === "link") {
      k.push(tifield("Título", "p-ktitle", el, "title", 300, "", 24, 2));
      k.push(rfield("Texto (opcional)", "p-kbody", el, "body", 2000, 3, "", { pt: 17 }));
      k.push(tfield("Texto del botón", "p-klabel", el.label, 80, 0, function (v) { el.label = v; }, CS.ct("Abrir el enlace", E.project ? E.project.lang : "es")));
      var u = h("input", { type: "url", maxlength: "2000", placeholder: "https://…", "aria-describedby": "p-kurl-hint" });
      u.value = el.url || "";
      var uh = h("p", { class: "hint", id: "p-kurl-hint", text: el.url ? "Se abre en una pestaña nueva." : "Escribe la dirección (https://…). Se abre en una pestaña nueva." });
      u.addEventListener("change", function () {
        var v = u.value.trim();
        if (!v) { el.url = ""; uh.textContent = "Escribe la dirección (https://…)."; changed(); return; }
        var ok = CS.safeLink(v);
        if (!ok) { uh.textContent = "La dirección debe empezar por https:// o http://."; u.setAttribute("aria-invalid", "true"); return; }
        u.removeAttribute("aria-invalid"); el.url = ok; u.value = ok; uh.textContent = "Enlace guardado. Se abre en una pestaña nueva."; changed();
      });
      k.push(U.field("Dirección del enlace", u, "p-kurl")); k.push(uh);
      box.appendChild(U.section("Contenido", k));
    } else if (el.kind === "card") {
      var slots = CS.Img.slots(el), th2 = theme();
      function onImg(face) { return function (kind) { if (kind === "image") { LE.faces[el.id] = face; E.touch(); E.showImages(); E.redraw(); E.scheduleOverlay(); } else { E.touch(); E.redraw(); } }; }
      function faceBlock(f, name, slot, ids) {
        var fa = el[f], fk = [], legacy = fa.mode == null && fa.img && fa.img.asset;
        var fimg = fa.img && fa.img.asset && fa.mode !== "image" && el.imgPos !== "bg", fpt = fa.size === "xl" ? [120, 24] : fa.size === "l" ? [46, 22] : fimg ? [22, 17] : [26, 18];
        fk.push(tifield("Título " + name, ids[0], fa, "title", 300, "", fpt[0], 2));
        fk.push(rfield("Texto " + name, ids[1], fa, "body", 2000, 3, "", { link: false, pt: fpt[1] }));
        if (!legacy && fa.mode == null && fa.busca && !fa.img) { fk.push(CS.ImagePicker.field(slot, { onChange: onImg(f) })); }
        if (legacy) {
          fk.push(CS.ImagePicker.field(slot, { onChange: onImg(f) }));
          fk.push(sel("Posición de la imagen (en las dos caras)", "p-imgpos", [["top", "Arriba"], ["left", "A la izquierda"], ["right", "A la derecha"], ["bg", "De fondo, con el texto encima"]], el.imgPos || "top", function (v) {
            if (v === "top") { delete el.imgPos; } else { el.imgPos = v; }
          }));
          fk.push(h("button", { type: "button", class: "btn ghost sm", id: ids[2] + "-new", text: "Usar la imagen como fondo (diseño nuevo)", onclick: function () { fa.mode = "image"; changed(); E.renderProps(); } }));
        } else {
          fk.push(sel("Fondo " + name, ids[2], [["color", "Color"], ["gradient", "Degradado"], ["image", "Imagen"]], fa.mode || "color", function (v) {
            if (v === "color") { delete fa.mode; } else { fa.mode = v; }
            if (v === "color" && fa.img && fa.img.asset) { fa.mode = "color"; }
            changed(); E.renderProps(); var x = $(ids[2]); if (x) { x.focus(); }
          }));
          var c1 = f === "back" ? (el.backBg || CS.cardBackDefault(th2)) : (el.bg || th2.primary);
          if (fa.mode === "gradient") { fk.push(themeColor("Segundo color del degradado " + name, ids[2] + "-c2", fa.color2 || null, CS.mix(c1, "#000000", 0.4), function (v) { fa.color2 = v; })); }
          if (fa.mode === "image") { fk.push(CS.ImagePicker.field(slot, { onChange: onImg(f) })); fk.push(h("p", { class: "hint", text: "La imagen llena la cara y lleva un velo para que el texto se lea bien (contraste WCAG AA)." })); }
          fk.push(slider("Opacidad del fondo " + name + " (%)", ids[2] + "-op", fa.opacity == null ? 100 : fa.opacity, 0, 100, function (v) { fa.opacity = v; }));
        }
        fk.push(sel("Tamaño del texto " + name, ids[3], [["m", "Normal"], ["l", "Grande"], ["xl", "Muy grande (un número o una palabra)"]], fa.size || "m", function (v) { if (v === "m") { delete fa.size; } else { fa.size = v; } E.redraw(); }));
        fk.push(sel("Alineación del texto " + name, ids[4], [["auto", "Automática (a la izquierda, como en el diseño por defecto)"], ["left", "A la izquierda"], ["center", "Centrado"]], fa.align || "auto", function (v) { if (v === "auto") { delete fa.align; } else { fa.align = v; } E.redraw(); }));
        return U.section("Cara: " + name, fk);
      }
      box.appendChild(U.section("Contenido", [h("p", { class: "hint", text: "Cada cara lleva un fondo (color, degradado o imagen) y, encima, un texto opcional. Gira en horizontal con el botón circular de abajo a la derecha." })]));
      box.appendChild(faceBlock("front", "del anverso", slots[0], ["p-ftitle", "p-fbody", "p-ffill", "p-fsize", "p-falign"]));
      box.appendChild(faceBlock("back", "del reverso", slots[1], ["p-btitle", "p-bbody", "p-bfill", "p-bsize", "p-balign"]));
      k = [];
      k.push(h("p", { class: "hint", text: "Todas las tarjetas de una fila usan el mismo espacio para la imagen, así quedan alineadas. Las tarjetas se pegan entre sí y con el borde de la diapositiva, formando un bloque a sangre." }));
      var showBack = LE.faces[el.id] === "back";
      var fb = h("button", { type: "button", class: "btn ghost sm", id: "p-flip", "aria-pressed": showBack ? "true" : "false", text: showBack ? "Ver el anverso en el editor" : "Ver el reverso en el editor" });
      fb.addEventListener("click", function () { LE.faces[el.id] = showBack ? "front" : "back"; E.redraw(); E.renderProps(); var x = $("p-flip"); if (x) { x.focus(); } });
      k.push(fb);
      k.push(h("p", { class: "hint", text: "El alumno la gira con un clic o con Intro. En el PDF se ven las dos caras." }));
      box.appendChild(U.section("Vista", k));
    } else if (el.kind === "video") {
      E.renderVideoProps(box, el);
    } else if (el.kind === "audio") {
      CS.Medios.renderAudioProps(box, el, U);
    } else if (el.kind === "file") {
      CS.Medios.renderFileProps(box, el, U);
    } else if (el.kind === "quiz") {
      renderQuiz(box, el);
    } else if (el.kind === "decision") {
      box.appendChild(U.section("Contenido", CS.Branches.cellPanel(el, function () { E.touch(); E.redraw(); E.scheduleOverlay(); })));
    } else if (el.kind === "hotspots") {
      CS.InteractiveEditor.renderHotspots(box, el);
    } else if (el.kind === "infographic") {
      CS.InteractiveEditor.renderInfo(box, el);
    } else if (el.kind === "steps") {
      CS.InteractiveEditor.renderSteps(box, el);
    }
    if (el.kind !== "image" && el.kind !== "video" && el.kind !== "audio" && el.kind !== "file" && el.kind !== "hotspots" && el.kind !== "infographic" && el.kind !== "decision" && el.kind !== "steps") {
      var st = [];
      var bgDef = el.kind === "card" ? th.primary : (el.kind === "link" ? CS.mix(th.primary, "#ffffff", 0.88) : "#ffffff");
      st.push(themeColor(el.kind === "card" ? "Fondo del anverso" : "Color de fondo", "p-ebg", el.bg, bgDef, function (v) { el.bg = v; delete el.bgT; }));
      st.push(themeColor(el.kind === "card" ? "Texto del anverso" : "Color del texto", "p-ecolor", el.color, th.text, function (v) { el.color = v; }));
      if (el.kind === "card") {
        st.push(themeColor("Fondo del reverso", "p-ebackbg", el.backBg, CS.cardBackDefault(th), function (v) { el.backBg = v; }));
        st.push(themeColor("Texto del reverso", "p-ebackcolor", el.backColor, CS.onColor(CS.cardBackDefault(th)), function (v) { el.backColor = v; }));
      }
      var under = CS.effectiveBg(slide(), th), cc = CS.cellColors(el, th, under);
      var ratio = CS.contrast(cc.text, cc.bg || under);
      if (ratio < 4.5) { st.push(h("p", { class: "msg warn", text: "Poco contraste entre el texto y el fondo (" + ratio.toFixed(1).replace(".", ",") + ":1). WCAG AA pide al menos 4,5:1." })); }
      box.appendChild(U.section("Estilo", st));
    }
    function shortWords(t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); if (t.length <= n) { return t; } var c = t.slice(0, n), sp = c.lastIndexOf(" "); return (sp > n * 0.5 ? c.slice(0, sp) : c).replace(/[\s,.:;·-]+$/, "") + "…"; }
    var opts = s.cells.map(function (e, j) { return [String(j), "Celda " + (j + 1) + (j === i ? " (esta)" : e ? " · intercambiar con: " + shortWords(CS.cellElementLabel(e), 30) : " · vacía")]; });
    var mv = U.selectInput(opts, String(i), function (v) {
      var j = +v; if (j === i) { return; }
      CS.History.commit();
      var tmp = s.cells[j]; s.cells[j] = s.cells[i]; s.cells[i] = tmp;
      E.touch(); CS.History.commit(); E.redraw(); LE.selectCell(j); E.announce("Elemento movido a la celda " + (j + 1) + ".");
      var x = $("p-move"); if (x) { x.focus(); }
    });
    box.appendChild(U.section("Celda", [U.field("Mover a la celda", mv, "p-move"),
      h("div", { class: "pactions" }, [
        h("button", { type: "button", class: "btn ghost sm", id: "p-copy", text: "Copiar el elemento", title: "Ctrl+C en la celda", onclick: function () { LE.copy(i); } }),
        clipOk() ? h("button", { type: "button", class: "btn ghost sm", id: "p-paste-here", text: "Pegar aquí (reemplaza)", title: "Ctrl+V en la celda", onclick: function () { LE.paste(i, true); } }) : null,
        h("button", { type: "button", class: "btn ghost sm danger", id: "p-remove", text: "Quitar el elemento", onclick: function () { removeEl(i); } })])]));
  }

  function renderQuiz(box, q) {
    var k = [];
    k.push(CS.Quiz.gradedInfo(q, "pq-graded"));
    k.push(rfield("Enunciado", "p-qprompt", q, "prompt", 1000, 3, "Escribe la pregunta", { link: false, pt: 21, on: function () { paint(); } }));
    var fs = h("fieldset", { class: "qopts-ed" }, [h("legend", { text: "Opciones (marca la correcta)" })]);
    q.options.forEach(function (o, j) {
      var mark = h("input", { type: "radio", name: "pq-correct", id: "pq-c-" + j });
      mark.checked = o.correct;
      mark.addEventListener("change", function () { q.options.forEach(function (x) { x.correct = x === o; }); changed(); paint(); });
      var t = CS.RichEdit.field({ label: "Texto de la opción " + String.fromCharCode(65 + j), hideLabel: true, cls: "qoptf", id: "pq-o-" + j, obj: o, key: "text", max: 500, rows: 1, opt: true, size: true, pt: 15,
        ph: "Opción " + String.fromCharCode(65 + j), onChange: function () { E.dirty = true; E.redraw(); paint(); } });
      var del = h("button", { type: "button", class: "tbtn icon danger", "aria-label": "Eliminar la opción " + String.fromCharCode(65 + j), title: "Eliminar la opción", disabled: q.options.length <= 2 ? "disabled" : null,
        onclick: function () { var wasRight = o.correct; q.options.splice(j, 1); if (wasRight && q.options.length) { q.options[0].correct = true; } changed(); E.renderProps(); var f = $("pq-o-" + Math.max(0, j - 1)); if (f) { f.focus(); } } });
      del.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      fs.appendChild(h("div", { class: "qrow" }, [
        h("label", { class: "qmark", for: "pq-c-" + j }, [mark, h("span", { class: "visually-hidden", text: "La opción " + String.fromCharCode(65 + j) + " es la correcta" }), h("span", { "aria-hidden": "true", text: String.fromCharCode(65 + j) })]),
        t, del
      ]));
    });
    k.push(fs);
    k.push(h("button", { type: "button", class: "btn ghost sm", id: "pq-add", text: "+ Añadir opción", disabled: q.options.length >= 6 ? "disabled" : null,
      onclick: function () { q.options.push({ id: CS.uid("o"), text: "", correct: false }); changed(); E.renderProps(); var f = $("pq-o-" + (q.options.length - 1)); if (f) { f.focus(); } } }));
    k.push(rfield("Retroalimentación si acierta", "p-qfbok", q, "fbOk", 1000, 2, "Opcional", { pt: 14 }));
    k.push(rfield("Retroalimentación si falla", "p-qfbko", q, "fbKo", 1000, 2, "Opcional", { pt: 14 }));
    k.push(CS.Ex.triesField(q, { touch: changed }, "pq-tries"));
    var issues = h("div", { class: "issues", "aria-live": "polite" });
    function paint() {
      var is = CS.quizIssues(q);
      issues.innerHTML = "";
      if (is.length) { issues.appendChild(h("ul", null, is.map(function (t) { return h("li", { text: t }); }))); }
      issues.hidden = !is.length;
    }
    k.push(issues); paint();
    k.push(h("p", { class: "hint", text: "Para que una pregunta puntúe, añádela al cuestionario final («Curso» › «Cómo se completa el curso»)." }));
    box.appendChild(U.section("Contenido", k));
  }
})();
