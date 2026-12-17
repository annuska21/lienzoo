(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor, App = CS.App, T = CS.Tpl, B = CS.Barra, ed = $("editor");
  var PORTADA = { es: "Portada", en: "Cover", fr: "Couverture", pt: "Capa" };
  var SITIOS = [["d", "Diapositivas"], ["q", "Preguntas"], ["g", "Juegos"], ["r", "Pantalla final"], ["c", "Portada"]];
  function P() { return E.project; }
  function paso(fn) { CS.History.step(fn); }
  function pantallas(n) { return n === 1 ? "1 pantalla" : n + " pantallas"; }
  function link(id, txt, fn, d) { var b = h("button", { type: "button", class: "linkbtn", id: id, text: txt, "aria-describedby": d || null }); b.addEventListener("click", fn); return b; }

  var desde = null, show0 = App.showView;
  T.open = function (from) {
    if (!P() || E.tplOn) { return; }
    desde = from || document.activeElement;
    var sitio = App.view === "design" ? "design" : "edit";
    App.showView("edit", true);
    T.ensure(P()); CS.History.amend();
    E.tplOn = true; E.tplFrom = sitio; E.sel = null; ed.classList.add("tpl-on");
    $("nav-edit").removeAttribute("aria-current"); $("nav-design").setAttribute("aria-current", "page");
    if (CS.Estructura && CS.Estructura.propsOpen()) { CS.Estructura.setProps(false, false); }
    E.renderSlide(); window.dispatchEvent(new Event("resize"));
    var l = $("tpl-listo"); if (l) { l.focus(); }
    E.announce("Plantilla del curso. Lo que pongas aquí sale en " + pantallas(T.count(P())) + ".");
  };
  function apaga() {
    if (!E.tplOn) { return; }
    E.finishEditing(); E.tplOn = false; E.sel = null; ed.classList.remove("tpl-on");
    if (P()) { CS.History.commit(); if (P().tpl && !T.has(P())) { delete P().tpl; CS.History.amend(); } E.renderThumbs(true); }
  }
  T.close = function () { var v = E.tplFrom || "design"; apaga(); App.showView(v, true); if (v === "design") { pestana(); } var t = v === "design" ? $("tpl-edit") : $("tpl-cambiar"); if (t) { t.focus(); } };
  App.showView = function (name, nf) { apaga(); return show0.call(App, name, nf); };
  var close0 = E.close; E.close = function () { E.tplOn = false; ed.classList.remove("tpl-on"); return close0.apply(E, arguments); };
  var open0 = E.open; E.open = function () { E.tplOn = false; ed.classList.remove("tpl-on"); return open0.apply(E, arguments); };
  ed.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape" || !E.tplOn || ev.defaultPrevented || E.sel || E.rtEditing || document.querySelector("dialog[open],.menu-pop:not([hidden])") || (ev.target.closest && ev.target.closest("#props,input,textarea,select"))) { return; }
    ev.preventDefault(); T.close();
  });

  var listo = h("button", { type: "button", class: "btn tpl-listo", id: "tpl-listo", "data-k": "tpl-listo", text: "Listo" }); listo.addEventListener("click", T.close);
  $("ctx-end").appendChild(listo);
  var after0 = E.afterProps;
  E.afterProps = function () {
    after0.apply(E, arguments);
    listo.hidden = !E.tplOn; $("add-video").hidden = E.tplOn;
    if (E.tplOn) { if (!E.sel) { $("ctx-kind").textContent = "Plantilla del curso"; var ph = $("props-h"); if (ph) { ph.textContent = "Plantilla del curso"; } } }
    franja();
  };
  T.barItems = function (c, out, btn, chk, sep) {
    if (!E.tplOn || !c.el || T.isBig(P(), c.el)) { return; }
    if (out.length) { out.push(sep()); }
    out.push(chk("tplmob", "Ver en página vertical y móvil", c.el.nomob !== true, function (v) { ver(c.el, v); B.focusKey("tplmob"); }, { tip: "Ahí sale una vez: lo de arriba, al principio; lo de abajo, al final. Con lector de pantalla se oye igual." }));
  };
  function ver(e, v) { paso(function () { if (v) { delete e.nomob; } else { e.nomob = true; } E.dirty = true; }); E.renderProps(); }

  T.props = function (box, sec, fold, color) {
    var p = P(), t = p.tpl, own = T.ownBg(t), rs = [["course", "Del curso"], ["own", "Otro fondo"]];
    var fs = h("fieldset", { class: "chips", id: "p-bgmode" }, [h("legend", { class: "visually-hidden", text: "Fondo de la plantilla" })]);
    rs.forEach(function (o) {
      var r = h("input", { type: "radio", name: "p-bgmode-r", value: o[0], id: "p-bgmode-" + o[0], class: "chip-r" }); r.checked = (o[0] === "own") === own;
      r.addEventListener("change", function () { paso(function () { t.bg = o[0] === "own" ? { color: p.theme.bg === "#ffffff" ? "#f4f4f1" : p.theme.bg, asset: null } : { mode: "course", color: "#ffffff", asset: null }; E.dirty = true; }); E.showImages(); E.renderProps(); var y = document.querySelector("#p-bgmode input:checked"); if (y) { y.focus(); } });
      fs.appendChild(h("label", { class: "chip", for: r.id }, [r, h("span", { text: o[1] })]));
    });
    var fk = [fs, h("p", { class: "hint", text: own ? "Sale en las diapositivas que siguen el fondo del curso." : "El fondo del curso se cambia en Diseño › Fondo." })];
    if (own && t.bg.asset) { fk.push(h("p", { class: "hint", text: "El fondo es una imagen de tu PowerPoint." }), link("p-bgimg", "Quitar la imagen", function () { paso(function () { t.bg.asset = null; E.dirty = true; }); E.redraw(); E.renderProps(); })); }
    else if (own) { fk.push(color("Color de fondo", t.bg.color, function (v) { t.bg.color = v; })); }
    box.appendChild(fold("Fondo", fk, "fondo", true));
    var z = [h("p", { class: "hint", text: "Arrastra los bordes del recuadro de rayas, o llega a ellos con el tabulador y usa las flechas (con Mayús, de 10 en 10)." })];
    if (t.zone) { z.push(link("tpl-zauto", "Volver a la zona automática", function () { paso(function () { t.zone = null; E.dirty = true; }); E.renderOverlayOnly(); E.renderProps(); })); }
    else { z.push(h("p", { class: "hint", text: "Se calcula sola con el hueco que dejan los elementos." })); }
    if (T.zone(p).tight || T.choca(p)) { z.push(h("p", { class: "hint warn-hint", id: "tpl-tight", text: "Los elementos dejan poco sitio y pueden quedar detrás del contenido. Hazlos más pequeños o acércalos a los bordes." })); }
    box.appendChild(sec("Zona del contenido", z));
    if (t.elements.length) {
      var l = h("ul", { class: "ellist" });
      t.elements.slice().reverse().forEach(function (e) { l.appendChild(h("li", null, [link("", nombre(e), function () { E.select(e.id, true); })])); });
      box.appendChild(sec("Elementos", [l]));
    } else { box.appendChild(h("p", { class: "hint", text: "Añade tu logo, una línea o un texto con los botones de arriba." })); }
  };
  function nombre(e) { var t = CS.plainText(e).trim(); return e.num ? "Número de página" : e.kind === "image" ? "Imagen" + (e.alt ? ": " + CS.au(e.alt.slice(0, 60)) : "") : (e.fill || e.stroke ? "Forma" : "Texto") + (t ? ": " + CS.au(t.slice(0, 60)) : ""); }
  T.elProps = function (box, sec, e) {
    if (T.isBig(P(), e)) { box.appendChild(sec("En la plantilla", [h("p", { class: "hint", text: "Ocupa media diapositiva o más: es un fondo. No sale en página vertical ni en el móvil." })])); return; }
    var c = h("input", { type: "checkbox", id: "p-tplmob", "aria-describedby": "p-tplmob-h" }); c.checked = e.nomob !== true; c.addEventListener("change", function () { ver(e, c.checked); var y = $("p-tplmob"); if (y) { y.focus(); } });
    box.appendChild(sec("En la plantilla", [h("label", { class: "check", for: "p-tplmob" }, [c, " Ver en página vertical y móvil"]), h("p", { class: "hint", id: "p-tplmob-h", text: "Ahí sale una sola vez, no en cada pantalla. Con lector de pantalla se oye una vez, al empezar, aunque lo quites." })]));
  };

  var LADOS = [["t", "Borde de arriba de la zona del contenido"], ["r", "Borde derecho de la zona del contenido"], ["b", "Borde de abajo de la zona del contenido"], ["l", "Borde izquierdo de la zona del contenido"]];
  var TAPA = "El contenido va a tapar algo: acércalo a un borde.";
  var MINIMO = "La zona del contenido no puede ser más pequeña: los juegos no cabrían.", zd = null;
  function escala() { var ov = $("overlay"); return ov.clientWidth / P().size.w; }
  function colocar(d) {
    var fo = CS.bgOf({ type: "layout", bg: { mode: "course" }, tpl: true }, P().theme).color; d.classList.toggle("osc", CS.contrast("#3F5A1C", fo) < 4.5);
    var z = T.zone(P()), k = escala(); d.style.left = z.x * k + "px"; d.style.top = z.y * k + "px"; d.style.width = z.w * k + "px"; d.style.height = z.h * k + "px";
    LADOS.forEach(function (l) {
      var b = d.querySelector('[data-z="' + l[0] + '"]'), v = l[0] === "t" ? z.y : l[0] === "l" ? z.x : l[0] === "b" ? P().size.h - z.y - z.h : P().size.w - z.x - z.w; if (!b) { return; }
      b.setAttribute("aria-valuenow", String(Math.round(v))); b.setAttribute("aria-valuetext", "a " + Math.round(v) + " del borde");
    });
  }
  function mover(k, v) {
    var p = P(), z = T.zone(p), m = T.minZone(p), W = p.size.w, H = p.size.h, o = { t: z.y, l: z.x, b: H - z.y - z.h, r: W - z.x - z.w }, vert = k === "t" || k === "b", otro = { t: "b", b: "t", l: "r", r: "l" }[k];
    var tope = (vert ? H - m.h : W - m.w) - o[otro], q = Math.max(0, Math.min(v, tope)); o[k] = Math.round(q);
    p.tpl.zone = { x: o.l, y: o.t, w: W - o.l - o.r, h: H - o.t - o.b };
    return v <= tope + 0.5;
  }
  var dijo = 0;
  function aviso() { if (Date.now() - dijo > 2500) { dijo = Date.now(); E.toast(MINIMO); } }
  function zona() {
    var ov = $("overlay"), d = h("div", { class: "tplz", role: "group", "aria-label": "Zona del contenido" });
    d.appendChild(h("div", { class: "tplz-t", "aria-hidden": "true" }, [h("b", { text: "Zona del contenido" }), h("span", { text: "Aquí van los textos, las preguntas y los juegos. Arrastra los bordes para cambiarla." })]));
    LADOS.forEach(function (l) {
      var vert = l[0] === "t" || l[0] === "b";
      var b = h("div", { class: "tplz-b " + l[0], "data-z": l[0], role: "slider", tabindex: "0", "aria-label": l[1], "aria-orientation": vert ? "vertical" : "horizontal", "aria-valuemin": "0", "aria-valuemax": String(vert ? P().size.h : P().size.w) });
      b.addEventListener("keydown", function (ev) {
        var s = ev.shiftKey ? 10 : 1, v = +b.getAttribute("aria-valuenow"), n = { ArrowUp: l[0] === "b" ? s : l[0] === "t" ? -s : null, ArrowDown: l[0] === "b" ? -s : l[0] === "t" ? s : null, ArrowLeft: l[0] === "r" ? s : l[0] === "l" ? -s : null, ArrowRight: l[0] === "r" ? -s : l[0] === "l" ? s : null }[ev.key];
        if (n == null) { return; }
        ev.preventDefault(); ev.stopPropagation(); if (!mover(l[0], v + n)) { aviso(); } E.dirty = true; colocar(d);
      });
      b.addEventListener("pointerdown", function (ev) { if (ev.button) { return; } ev.preventDefault(); ev.stopPropagation(); b.focus({ preventScroll: true }); zd = { k: l[0], x: ev.clientX, y: ev.clientY, v: +b.getAttribute("aria-valuenow"), d: d }; CS.History.hold("tplz"); try { b.setPointerCapture(ev.pointerId); } catch (e) {  } });
      b.addEventListener("pointermove", function (ev) {
        if (!zd || zd.k !== l[0]) { return; } var k = escala(), dv = { t: ev.clientY - zd.y, b: zd.y - ev.clientY, l: ev.clientX - zd.x, r: zd.x - ev.clientX }[l[0]] / k;
        if (Math.abs(dv) < 1 && !zd.m) { return; } zd.m = 1; if (!mover(l[0], zd.v + dv)) { aviso(); } colocar(d);
      });
      var fin = function () { if (!zd) { return; } var m = zd.m; zd = null; if (m) { E.dirty = true; } CS.History.release("tplz"); if (m) { E.renderProps(); } };
      b.addEventListener("pointerup", fin); b.addEventListener("pointercancel", fin);
      d.appendChild(b);
    });
    ov.insertBefore(d, ov.firstChild); colocar(d);
  }
  var over0 = E.afterOverlay;
  E.afterOverlay = function () {
    over0.apply(E, arguments);
    var z = $("overlay").querySelector(".tplz"), a = document.activeElement, f = a && a.getAttribute && a.getAttribute("data-z");
    if (!E.tplOn) { if (z) { z.remove(); } pie(); return; }
    if (z) { colocar(z); } else { zona(); if (T.zfoco) { var b = $("overlay").querySelector('[data-z="' + T.zfoco + '"]'); if (b) { b.focus({ preventScroll: true }); } } }
    T.zfoco = f || null; pie();
  };
  $("overlay").addEventListener("focusin", function (ev) { T.zfoco = ev.target.getAttribute("data-z"); }); $("overlay").addEventListener("focusout", function (ev) { if (ev.relatedTarget) { T.zfoco = null; } });

  var pieEl = h("p", { class: "tpl-foot", id: "tpl-foot", hidden: "" }); $("stage-wrap").insertBefore(pieEl, $("slidebar"));
  var pieN = h("span"), pieA = h("span", { class: "tpl-aviso", id: "tpl-aviso", role: "status" }); pieEl.appendChild(pieN); pieEl.appendChild(document.createTextNode(" ")); pieEl.appendChild(pieA);
  function pie() {
    var on = !!E.tplOn && !!P(); if (pieEl.hidden === on) { pieEl.hidden = !on; } if (!on) { pieA.textContent = ""; return; }
    var av = T.choca(P()); if (!!pieA.textContent !== av) { pieA.textContent = av ? TAPA : ""; }
    var n = T.has(P()) ? T.count(P()) : 0, tx = n ? "Sale en " + pantallas(n) + " del curso." : "Está vacía: no sale en el curso."; if (pieEl.getAttribute("data-n") === tx && pieN.firstChild) { return; }
    pieEl.setAttribute("data-n", tx); pieN.textContent = ""; pieN.appendChild(h("span", { text: tx })); pieN.appendChild(document.createTextNode(" ")); pieN.appendChild(link("tpl-donde", "Elegir dónde", function () { donde(); }));
  }
  function casillas(id, tras, mudo) {
    var p = P(); T.ensure(p);
    return h("fieldset", { class: "tpl-sit", id: id }, [h("legend", { class: mudo ? "visually-hidden" : null, text: "Dónde sale" })].concat(SITIOS.map(function (s) {
      var c = h("input", { type: "checkbox", id: id + "-" + s[0] }); c.checked = T.flag(p, s[0]);
      c.addEventListener("change", function () { paso(function () { var t = P().tpl; t.on = t.on || {}; if (c.checked === (s[0] !== "c")) { delete t.on[s[0]]; } else { t.on[s[0]] = c.checked; } E.dirty = true; }); if (tras) { tras(); } });
      return h("label", { class: "check", for: c.id }, [c, s[0] === "c" ? h("span", { translate: "no", text: PORTADA[CS.uiLang()] || s[1] }) : h("span", { text: s[1] })]);
    })));
  }
  function donde() {
    var nota = h("p", { class: "hint", role: "status" }), pinta = function () { nota.textContent = "Sale en " + pantallas(T.count(P())) + " del curso."; pieEl.removeAttribute("data-n"); pie(); E.renderThumbs(true); };
    var cs = casillas("tpl-s", pinta, true);
    App.message("Dónde sale la plantilla", [cs, h("p", { class: "hint", text: "Las páginas importadas como imagen no la llevan: su logo va dentro de la imagen. En cada diapositiva puedes quitarla o ponerla." }), nota], [{ label: "Listo", on: function () { var b = $("tpl-donde"); if (b) { b.focus(); } } }]);
    pinta(); var f = cs.querySelector("input"); if (f) { f.focus(); }
  }
  T.where = donde;

  var fr = h("div", { class: "tpl-here", id: "tpl-here", role: "group", "aria-label": "Plantilla del curso en esta diapositiva", hidden: "" }); $("stage-wrap").insertBefore(fr, $("slidebar"));
  var tip = h("span", { class: "tpl-tip", "aria-hidden": "true", text: "De la plantilla", hidden: "" }); $("stage").appendChild(tip);
  function franja() {
    var p = P(), s = p && !E.tplOn ? p.slides[E.cur] : null, on = !!s && T.has(p), a = document.activeElement, had = a && fr.contains(a) ? a.id : null, alto = fr.offsetHeight;
    fr.textContent = ""; fr.hidden = !on; tip.hidden = true;
    if (on) {
      var img = CS.isImported(s), si = T.on(p, s);
      if (img) { fr.appendChild(h("span", { text: "Esta página es una imagen: lleva dentro su propio logo, si lo tiene." })); }
      else {
        fr.appendChild(h("span", { text: p.flow === "vertical" ? "Plantilla del curso (en la página vertical sale una vez, al principio y al final)" : "Plantilla del curso en esta diapositiva" })); fr.appendChild(h("b", { id: "tpl-si", text: si ? "Sí" : "No" }));
        fr.appendChild(link("tpl-aqui", si ? "Quitar aquí" : "Ponerla aquí", function () {
          paso(function () { T.set(P(), P().slides[E.cur], !si); E.dirty = true; }); E.renderSlide(); E.renderThumbs(true); var b = $("tpl-aqui"); if (b) { b.focus(); }
          E.announce(si ? "Plantilla quitada de esta diapositiva." : "Plantilla puesta en esta diapositiva.");
        }));
      }
      fr.appendChild(link("tpl-cambiar", "Cambiar plantilla", function () { T.open($("tpl-cambiar")); }));
      if (had && $(had)) { $(had).focus(); }
    }
    if (fr.offsetHeight !== alto && E.refitStage) { E.refitStage(); }
    if ($("ed-toast") && $("ed-toast").classList.contains("on")) { requestAnimationFrame(sube); }
  }
  T.refresh = franja;
  var toast0 = E.toast; E.toast = function () { toast0.apply(E, arguments); sube(); };
  function sube() {
    var t = $("ed-toast"); if (!t) { return; } t.style.bottom = "";
    var l = !pieEl.hidden ? pieEl : !fr.hidden ? fr : null, r = l && l.getClientRects()[0]; if (r && r.bottom > 0 && r.top < window.innerHeight && r.top > 160) { t.style.bottom = Math.round(window.innerHeight - r.top + 10) + "px"; }
  };
  $("stage").addEventListener("pointermove", function (ev) {
    var p = P(), s = p && p.slides[E.cur], el = null; if (E.tplOn || !s || !T.shown(p, s)) { tip.hidden = true; return; }
    var r = $("slidecanvas").getBoundingClientRect(), k = r.width / p.size.w, x = (ev.clientX - r.left) / k, y = (ev.clientY - r.top) / k;
    if (!(ev.target.closest && ev.target.closest(".el,.minibar"))) { T.els(p, s).forEach(function (e) { var b = T.box(e); if (!T.isBig(p, e) && x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 4 && y <= b.y + b.h + 4) { el = b; } }); }
    tip.hidden = !el; if (!el) { return; }
    var w = tip.offsetWidth, hh = tip.offsetHeight, iz = el.x * k - w - 12; tip.style.left = Math.max(4, iz > 4 ? iz : Math.min(r.width - w - 4, (el.x + el.w) * k + 12)) + "px"; tip.style.top = Math.max(4, Math.min(r.height - hh - 4, (el.y + el.h / 2) * k - hh / 2)) + "px";
  });
  $("stage").addEventListener("pointerleave", function () { tip.hidden = true; });

  function pestana() {
    var box = $("tpl-panel"), p = P(); if (!box || !p) { return; }
    var a = document.activeElement, had = a && box.contains(a) ? a.id : null, ya = T.has(p);
    box.textContent = "";
    var b = h("button", { type: "button", class: "btn", id: "tpl-edit", text: ya ? "Cambiar la plantilla" : "Crear la plantilla" }); b.addEventListener("click", function () { T.open(b); });
    var ac = [b];
    if (ya) { var q = h("button", { type: "button", class: "btn ghost", id: "tpl-del", text: "Quitar la plantilla" }); q.addEventListener("click", function () { paso(function () { var x = P(); delete x.tpl; x.slides.forEach(function (s) { delete s.tpl; delete s.tno; }); E.dirty = true; }); pestana(); E.renderThumbs(true); $("tpl-edit").focus(); E.toast("Plantilla quitada: su logo, su pie y lo demás ya no salen en las diapositivas. Ctrl+Z para deshacer."); }); ac.push(q); }
    box.appendChild(h("div", { class: "tpl-acts" }, ac));
    if (ya) { var n = h("p", { class: "dz-foot-n", role: "status" }), pinta = function () { n.textContent = "Sale en " + pantallas(T.count(P())) + " del curso."; E.renderThumbs(true); }; box.appendChild(casillas("tpl-d", pinta)); n.textContent = "Sale en " + pantallas(T.count(p)) + " del curso."; box.appendChild(n); }
    if (had && $(had)) { $(had).focus(); }
  }
  T.paintTab = pestana;
  var rv0 = App.refreshViews; App.refreshViews = function () { rv0.apply(App, arguments); if (App.view === "design") { pestana(); } };
  $("nav-design").addEventListener("click", function () { pestana(); });
  var tb = $("dz-t-plantilla"); if (tb) { tb.addEventListener("click", pestana); tb.addEventListener("focus", pestana); }
  var gm0 = App.goToMissing; App.goToMissing = function (m) { if (!m.tpl) { return gm0(m); } T.open(); E.select(m.tpl); setTimeout(function () { var t = $("p-imgalt"); if (t) { t.focus(); t.scrollIntoView({ block: "center" }); } }, 0); };
})();
