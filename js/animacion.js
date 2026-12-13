(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor;
  var A = CS.Anim = {};
  A.IN = ["fade", "up", "zoom"]; A.TR = ["fade", "slide"]; A.D = [300, 600, 1000];
  var NAME = { none: "Ninguna", fade: "Fundido", up: "Deslizar hacia arriba", zoom: "Zoom" };
  var SHORT = { fade: "Fundido", up: "Deslizar", zoom: "Zoom" };
  function dTxt(d) { return d === 1000 ? "1 s" : "0," + (d / 100) + " s"; }
  A.name = function (t) { return NAME[t] || NAME.none; };

  A.clean = function (a) {
    if (!a || typeof a !== "object" || Array.isArray(a)) { return null; }
    var o = {};
    if (typeof a.t === "string" && A.IN.indexOf(a.t) >= 0) { o.t = a.t; }
    if (typeof a.d === "number" && A.D.indexOf(a.d) >= 0) { o.d = a.d; }
    return o.t || o.d ? o : null;
  };
  A.cleanCourse = function (data, project) {
    if (typeof data.animIn === "string" && A.IN.indexOf(data.animIn) >= 0) { project.animIn = data.animIn; } else { delete project.animIn; }
    if (typeof data.animTr === "string" && A.TR.indexOf(data.animTr) >= 0) { project.animTr = data.animTr; } else { delete project.animTr; }
  };
  A.uses = function (p) {
    return !!(p.animIn || p.animTr) || p.slides.some(function (s) { return s.type === "layout" && (s.cells || []).some(function (c) { return c && !!A.clean(c.anim); }); });
  };
  function reduced() { var I = window.CuriI18n; return I && I.reducedMotion ? I.reducedMotion() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  A.reduced = reduced;
  var RED = "Tienes activado «reducir movimiento»: aquí no se reproduce la animación (y quien lo tenga activado tampoco la verá en el curso).";
  function setAnim(el, o) {
    var c = A.clean(o);
    CS.History.step(function () { if (c) { el.anim = c; } else { delete el.anim; } });
    E.touch(); E.renderOverlayOnly();
  }
  A.label = function (el) {
    var a = A.clean(el && el.anim) || {};
    if (!a.t && !a.d) { return "Animación"; }
    return "Animación: " + (a.t ? NAME[a.t] : "la del curso") + (a.d ? ", " + dTxt(a.d) : "");
  };

  A.badge = function (node, el) {
    var a = A.clean(el && el.anim);
    if (!a) { return; }
    node.appendChild(h("span", { class: "anim-badge", "aria-hidden": "true" }, [icon(12), (a.t ? SHORT[a.t] : "Del curso") + (a.d ? " · " + dTxt(a.d) : "")]));
  };
  var NS = "http://www.w3.org/2000/svg";
  function svg(d, sz) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", String(sz)); s.setAttribute("height", String(sz)); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    d.split("|").forEach(function (x) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", x); s.appendChild(p); });
    return s;
  }
  function icon(sz) { return svg("M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z|M19 3v4|M17 5h4", sz); }
  function play(sz) { return svg("M7 4l13 8-13 8z", sz); }
  function mini(t) { return h("span", { class: "anim-mini t-" + t, "aria-hidden": "true" }, [h("i"), h("i"), h("i")]); }

  A.button = function (el, btn) {
    var b = btn("anim", [icon(15), "Animación", svg("M6 9l6 6 6-6", 13)], { cls: "ctx-anim", popup: true, controls: "anim-pop", label: A.label(el), tip: "Cómo aparece este elemento al llegar a la diapositiva",
      on: function (bb) { if (pop) { close(true); } else { open(el, bb); } } });
    b.setAttribute("aria-haspopup", "dialog");
    if (A.clean(el.anim)) { b.classList.add("on"); }
    return b;
  };

  A.trButton = function (btn) {
    var tip = "Aquí solo hay transición entre diapositivas: se elige en «Curso» › Navegación";
    return btn("anim-tr", [icon(15), "Animación"], { cls: "ctx-anim", label: "Animación: aquí solo la transición entre diapositivas («Curso» › Navegación)", tip: tip, on: function () {
      if (!CS.App || !CS.App.showView) { return; }
      CS.App.showView("config", true);
      var r = document.querySelector("input[name=set-anim-tr]:checked");
      if (r) { r.focus(); if (r.closest("fieldset").scrollIntoView) { r.closest("fieldset").scrollIntoView({ block: "center" }); } }
    } });
  };

  var pop = null, popEl = null, opener = null;
  function curCell() { var s = E.project && E.project.slides[E.cur]; return s && s.type === "layout" && popEl ? s.cells.indexOf(popEl) : -1; }
  function status(m) { var st = $("anim-st"); if (st) { st.textContent = ""; setTimeout(function () { st.textContent = m; }, 30); } }
  function radios(name, items, cur, onPick, cls) {
    return items.map(function (it) {
      var inp = h("input", { type: "radio", name: name, value: String(it[0]), class: "visually-hidden" });
      inp.checked = String(cur) === String(it[0]);
      inp.addEventListener("change", function () { if (inp.checked) { onPick(it[0]); } });
      return h("label", { class: cls }, [inp].concat(it[2] ? [it[2]] : []).concat([h("span", { class: "anim-tx", text: it[1] })]));
    });
  }
  function open(el, b) {
    close(false);
    popEl = el; opener = b;
    var a = A.clean(el.anim) || {}, ci = E.project.animIn;
    var opts = radios("anim-t", ["none"].concat(A.IN).map(function (t) { return [t, NAME[t], mini(t)]; }), a.t || "none", function (t) {
      var o = A.clean(popEl.anim) || {}; if (t === "none") { delete o.t; } else { o.t = t; } setAnim(popEl, o); sync();
      E.announce(t === "none" ? (ci ? "Animación: la del curso (" + NAME[ci] + ")." : "Sin animación propia.") : "Animación: " + NAME[t] + ".");
    }, "anim-opt");
    var dl = radios("anim-d", [[0, "Sin retraso"]].concat(A.D.map(function (d) { return [d, dTxt(d)]; })), a.d || 0, function (d) {
      var o = A.clean(popEl.anim) || {}; if (!d) { delete o.d; } else { o.d = d; } setAnim(popEl, o); sync();
      E.announce(d ? "Retraso: " + dTxt(d) + "." : "Sin retraso.");
    }, "anim-pill");
    var tryB = h("button", { type: "button", class: "btn ghost sm anim-try", id: "anim-try" }, [play(13), "Probar"]);
    tryB.addEventListener("click", function () { test(popEl); });
    var done = h("button", { type: "button", class: "btn sm anim-done", text: "Listo" });
    done.addEventListener("click", function () { close(true); });
    pop = h("div", { id: "anim-pop", class: "anim-pop", role: "dialog", "aria-labelledby": "anim-pop-h" }, [
      h("h2", { id: "anim-pop-h", class: "anim-h", text: "Animación de este elemento" }),
      h("fieldset", { class: "anim-set" }, [h("legend", { class: "visually-hidden", text: "Tipo de entrada" }), h("div", { class: "anim-opts" }, opts)]),
      h("fieldset", { class: "anim-set anim-dset" }, [h("legend", { class: "anim-l", text: "Retraso" }), h("div", { class: "anim-pills" }, dl)]),
      h("div", { class: "anim-foot" }, [h("p", { class: "hint", id: "anim-note", text: "Si eliges «Ninguna», sigue lo que diga «Curso» › Navegación" + (ci ? " (ahora: " + NAME[ci] + ")." : " (ahora: Ninguna).") }), tryB]),
      done,
      h("p", { class: "visually-hidden", id: "anim-st", role: "status" })
    ]);
    pop.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); close(true); } });
    pop.addEventListener("focusout", function (ev) { var t = ev.relatedTarget; if (t && pop && !pop.contains(t) && t !== opener) { close(false); } });
    document.body.appendChild(pop);
    place();
    b.setAttribute("aria-expanded", "true");
    var f = pop.querySelector("input[name=anim-t]:checked") || pop.querySelector("input"); if (f) { f.focus(); }
  }
  function place() {
    if (!pop || !opener) { return; }
    pop.classList.toggle("sheet", window.innerWidth < 600);
    if (pop.classList.contains("sheet")) { pop.style.left = ""; pop.style.top = ""; return; }
    var r = opener.getBoundingClientRect(), w = pop.offsetWidth || 420;
    pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
    var top = r.bottom + 8, hh = pop.offsetHeight || 300;
    if (top + hh > window.innerHeight - 8) { top = Math.max(8, window.innerHeight - hh - 8); }
    pop.style.top = top + "px";
  }
  window.addEventListener("resize", place);
  function sync() {
    var b = document.querySelector('#toolbar [data-k="anim"]');
    if (b && popEl) { b.setAttribute("aria-label", A.label(popEl)); b.classList.toggle("on", !!A.clean(popEl.anim)); }
  }
  function close(focus) {
    if (!pop) { return; }
    pop.remove(); pop = null;
    var b = document.querySelector('#toolbar [data-k="anim"]') || opener;
    if (b) { b.setAttribute("aria-expanded", "false"); }
    if (focus) { if (CS.Barra && CS.Barra.focusKey) { CS.Barra.focusKey("anim"); } else if (b) { b.focus(); } }
    popEl = null; opener = null;
  }
  A.close = close;
  document.addEventListener("mousedown", function (ev) { if (pop && !pop.contains(ev.target) && !(opener && opener.contains(ev.target))) { close(false); } }, true);

  var KF = {
    fade: [{ opacity: 0 }, { opacity: 1 }],
    up: [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }],
    zoom: [{ opacity: 0, transform: "scale(.88)" }, { opacity: 1, transform: "none" }]
  };
  var DUR = { fade: 350, up: 400, zoom: 350 };
  A.KF = KF; A.DUR = DUR;
  function test(el) {
    var a = A.clean(el && el.anim) || {}, t = a.t || E.project.animIn;
    if (reduced()) { status(RED); return; }
    if (!t) { status("Este elemento no tiene animación: elige una aquí o ponla para todo el curso en «Curso» › Navegación."); return; }
    var i = curCell(), cv = $("slidecanvas"), stage = $("stage"), s = E.project.slides[E.cur];
    var node = i >= 0 ? document.querySelector('#overlay .cell[data-cell="' + i + '"]') : null;
    if (!node || !cv || !cv.width || !cv.animate) { return; }
    var old = stage.querySelector(".anim-play"); if (old) { old.remove(); }
    var k = cv.width / E.project.size.w, ratio = cv.width / (cv.clientWidth || cv.width);
    var base = document.createElement("canvas"); base.width = cv.width; base.height = cv.height;
    CS.Render.drawSlide(base.getContext("2d"), s, E.project, k, { emptyCells: true, faces: CS.LayoutEditor.faces, skip: i });
    var cr = cv.getBoundingClientRect(), nr = node.getBoundingClientRect();
    var x = Math.max(0, Math.round((nr.left - cr.left) * ratio)), y = Math.max(0, Math.round((nr.top - cr.top) * ratio));
    var w = Math.min(cv.width - x, Math.round(nr.width * ratio)), hh = Math.min(cv.height - y, Math.round(nr.height * ratio));
    if (w < 2 || hh < 2) { return; }
    var piece = document.createElement("canvas"); piece.width = w; piece.height = hh;
    var pc = piece.getContext("2d"), full = cv.getContext("2d").getImageData(x, y, w, hh), under = base.getContext("2d").getImageData(x, y, w, hh), d = full.data, u = under.data;
    for (var j = 0; j < d.length; j += 4) { if (Math.abs(d[j] - u[j]) + Math.abs(d[j + 1] - u[j + 1]) + Math.abs(d[j + 2] - u[j + 2]) + Math.abs(d[j + 3] - u[j + 3]) < 6) { d[j + 3] = 0; } }
    pc.putImageData(full, 0, 0);
    var layer = h("div", { class: "anim-play", "aria-hidden": "true" });
    layer.style.left = cv.offsetLeft + "px"; layer.style.top = cv.offsetTop + "px"; layer.style.width = cv.clientWidth + "px"; layer.style.height = cv.clientHeight + "px";
    base.className = "anim-base"; piece.className = "anim-piece";
    piece.style.left = (x / ratio) + "px"; piece.style.top = (y / ratio) + "px"; piece.style.width = (w / ratio) + "px"; piece.style.height = (hh / ratio) + "px";
    layer.appendChild(base); layer.appendChild(piece);
    stage.appendChild(layer);
    var an = piece.animate(KF[t], { duration: DUR[t], delay: a.d || 0, easing: t === "fade" ? "ease-out" : "cubic-bezier(.2,.7,.3,1)", fill: "backwards" });
    var end = function () { layer.remove(); };
    an.onfinish = end; an.oncancel = end;
    status("Probando: " + NAME[t] + (a.d ? ", con " + dTxt(a.d) + " de retraso" : "") + ".");
  }

  A.fillSettings = function (p) {
    var i = document.querySelector('input[name=set-anim-in][value="' + (p.animIn || "none") + '"]'), t = document.querySelector('input[name=set-anim-tr][value="' + (p.animTr || "none") + '"]');
    if (i) { i.checked = true; } if (t) { t.checked = true; }
    paintPrev();
  };
  A.readSettings = function (p) {
    var i = document.querySelector("input[name=set-anim-in]:checked"), t = document.querySelector("input[name=set-anim-tr]:checked");
    if (i && A.IN.indexOf(i.value) >= 0) { p.animIn = i.value; } else { delete p.animIn; }
    if (t && A.TR.indexOf(t.value) >= 0) { p.animTr = t.value; } else { delete p.animTr; }
    paintPrev();
  };
  function prevType() { var i = document.querySelector("input[name=set-anim-in]:checked"); return i ? i.value : "none"; }
  function paintPrev() {
    var box = $("anim-prev"), t = prevType(); if (!box) { return; }
    box.setAttribute("data-t", t);
    $("anim-prev-n").textContent = NAME[t] || NAME.none;
  }
  function playPrev() {
    var t = prevType(), st = $("anim-prev-st");
    var say = function (m) { st.textContent = ""; setTimeout(function () { st.textContent = m; }, 30); };
    if (reduced()) { say(RED); return; }
    if (A.IN.indexOf(t) < 0) { say("Con «Ninguna» los elementos aparecen ya colocados: no hay nada que reproducir."); return; }
    var fr = document.querySelector("#anim-prev .anim-fr.f3");
    if (!fr || !fr.animate) { return; }
    [].forEach.call(fr.querySelectorAll("i"), function (x, n) { x.animate(KF[t], { duration: DUR[t], delay: n * 150, easing: "ease-out", fill: "backwards" }); });
    say("Reproduciendo: " + NAME[t] + ".");
  }
  (function initSettings() {
    var pb = $("anim-prev-play");
    if (pb) { pb.addEventListener("click", playPrev); }
    document.querySelectorAll("input[name=set-anim-in]").forEach(function (r) { r.addEventListener("change", paintPrev); });
  })();
})();
