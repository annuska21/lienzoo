(function () {
  "use strict";
  var CS = window.CS, App = CS.App, E = CS.Editor;
  var VER = "1.5.0";
  var $ = function (id) { return document.getElementById(id); };
  function limpiaTexto(t) {
    return String(t == null ? "" : t).replace(/[\u0000-\u001f\u007f]+/g, " ")
      .replace(/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}.\-]+\.\p{L}{2,}/gu, "[correo]")
      .replace(/(^|[^\p{L}\p{N}])\+?\d(?:[\s.\-()]*\d){8,}(?![\p{L}\p{N}])/gu, "$1[teléfono]")
      .replace(/\s+/g, " ").trim().slice(0, 500);
  }
  function enviarPregunta(d) {
    try {
      var p = new URLSearchParams();
      p.set("pagina", "editor");
      Object.keys(d).forEach(function (k) {
        p.set(k, (k === "q" || k === "comentario") ? limpiaTexto(d[k]) : k === "a" ? String(d[k] || "").replace(/#/g, "--").toLowerCase().slice(0, 60) : String(d[k] == null ? "" : d[k]));
      });
      var r = fetch("api/preguntas.php", { method: "POST", credentials: "omit", keepalive: true, headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: p.toString() });
      if (r && r.catch) { r.catch(function () {}); }
    } catch (e) {  }
  }
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) { return; }
      if (k === "text") { e.textContent = v; } else if (k === "class") { e.className = v; } else if (/^on/.test(k)) { e.addEventListener(k.slice(2), v); } else { e.setAttribute(k, v === true ? "" : v); }
    });
    (kids || []).forEach(function (c) { if (c != null) { e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
    return e;
  }
  function store(k, v) { try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  var ICON = {
    chat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M9.5 9a2.5 2.5 0 0 1 4.8 1c0 1.5-2.3 2-2.3 3"/><path d="M12 16h.01"/></svg>',
    min: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    side: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    q: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>'
  };
  function svg(name) { var s = h("span", { class: "ay-ico" }); s.innerHTML = ICON[name]; return s; }

  var cargando = null, motor = null, datos = null;
  var AYDATA = window.CuriI18n && window.CuriI18n.lang !== "es" && window.CuriI18n.dict && window.CuriI18n.dict.help ? window.CuriI18n.dict.help.base : "ayuda/";
  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { ko(new Error("No se ha podido cargar " + src)); }; document.head.appendChild(s); }); }
  function cargar() {
    if (!cargando) {
      cargando = (window.MiniSearch ? Promise.resolve() : script("lib/minisearch/minisearch.js?v=7.2.0"))
        .then(function () { return window.CURIOSEA_AYUDA ? null : script(AYDATA + "ayuda-datos.js?v=" + VER)
          .catch(function (er) { var R = window.CuriI18n && window.CuriI18n.dict && window.CuriI18n.dict.help && window.CuriI18n.dict.help.respaldo; if (!R || R === AYDATA) { throw er; } AYDATA = R; return script(AYDATA + "ayuda-datos.js?v=" + VER); }); })
        .then(function () { return window.CurioseaMotorAyuda ? null : script("ayuda/motor-ayuda.js?v=" + VER); })
        .then(function () { datos = window.CURIOSEA_AYUDA; motor = new window.CurioseaMotorAyuda(datos); return motor; });
      cargando.catch(function () { cargando = null; });
    }
    return cargando;
  }
  function urlDe(e) { return AYDATA + e.art + "/" + (e.ancla ? "#" + e.ancla : ""); }
  function enlaceAyuda(e, texto) { return h("a", { href: urlDe(e), target: "_blank", rel: "noopener", class: "ay-link", text: texto || "Ver el artículo completo" }, [h("span", { class: "visually-hidden", text: " (se abre en otra pestaña)" })]); }

  function editorAbierto() { return !$("editor").hidden && E.project; }
  function contexto() {
    if (!editorAbierto()) { return "landing"; }
    if (App.view === "design") { return "diseno"; }
    if (App.view === "config") { return "configuracion"; }
    if ($("dlg-export") && $("dlg-export").open) { return "exportar"; }
    var s = E.project.slides[E.cur];
    if (!s) { return "diapositiva"; }
    if (s.type === "question") { return CS.Ex && CS.Ex.is(s) ? "ejercicio" : "pregunta"; }
    if (s.type === "story") { return "historia"; }
    if (s.type === "talk") { return "conversacion"; }
    if (s.type === "game") { return "juego"; }
    if (s.type === "result") { return "resultado"; }
    if (s.type === "qintro") { return "resultado"; }
    if (s.type === "layout") {
      var LE = CS.LayoutEditor;
      if (LE && LE.mode === "layouts") { return "maqueta"; }
      if (LE && LE.mode === "catalog") { return "catalogo"; }
      var c = (s.cells || []).filter(function (x) { return x && x.id === E.sel; })[0];
      return c ? "celda-" + c.kind : "maqueta";
    }
    var el = (s.elements || []).filter(function (x) { return x.id === E.sel; })[0];
    if (el && el.kind === "shape") { return el.fill || el.stroke ? "elemento-shape" : "elemento-text"; }
    return el ? "elemento-" + el.kind : "diapositiva";
  }
  function entradaDeContexto(ctx) {
    var m = datos.asistente.contextos || {};
    var id = m[ctx] || m[ctx.replace(/^(celda|elemento)-/, "")] || m[/^celda-/.test(ctx) ? "maqueta" : "diapositiva"];
    return id ? motor.entrada(id) : null;
  }

  var lado = store("lienzoo-ayuda-lado") === "izq" ? "izq" : "der";
  var launcher = h("button", { type: "button", class: "ay-launch", id: "ay-launch", "aria-expanded": "false", "aria-controls": "ay-panel" }, [h("span", { class: "ay-ico ez ez-cabeza ez-ay", "aria-hidden": "true" }), h("span", { text: "¿Te ayudo?" })]);
  launcher.setAttribute("data-tip", "¿Te ayudo?"); launcher.setAttribute("data-tip-estrecho", "1");
  var ultimoPuntero = 0, punteroAbajo = false;
  ["pointerdown", "mousedown", "touchstart"].forEach(function (t) { document.addEventListener(t, function () { ultimoPuntero = Date.now(); punteroAbajo = true; }, true); });
  ["pointerup", "mouseup", "touchend", "touchcancel", "pointercancel"].forEach(function (t) { document.addEventListener(t, function () { ultimoPuntero = Date.now(); punteroAbajo = false; }, true); });
  document.addEventListener("focusin", function (ev) {
    var el = ev.target;
    if (!el || !el.getBoundingClientRect || el === launcher || launcher.contains(el) || el.closest(".ay-panel, dialog")) { return; }
    if (punteroAbajo || Date.now() - ultimoPuntero < 600) { return; }
    try { if (!el.matches(":focus-visible")) { return; } } catch (e) {  }
    function mueve(c, d) { try { c.scrollBy({ top: d, behavior: "instant" }); } catch (e) { c.scrollTop += d; } }
    function aparta() {
      if (document.activeElement !== el || punteroAbajo || Date.now() - ultimoPuntero < 600) { return; }
      if (launcher.hidden || getComputedStyle(launcher).display === "none") { return; }
      var a = el.getBoundingClientRect(), b = launcher.getBoundingClientRect();
      if (!a.width || a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) { return; }
      var falta = a.bottom - b.top + 8;
      for (var p = el.parentElement; p; p = p.parentElement) {
        var cs = getComputedStyle(p);
        if (cs.position === "fixed" && p.id !== "editor") { return; }
        if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight - p.clientHeight - p.scrollTop >= 1) { mueve(p, falta); return; }
      }
      var se = document.scrollingElement; if (se && se.scrollHeight - se.clientHeight - se.scrollTop >= 1) { mueve(se, falta); }
    }
    aparta(); requestAnimationFrame(aparta);
  });
  var log = h("div", { class: "ay-log", id: "ay-log", role: "log", "aria-live": "polite", "aria-relevant": "additions", tabindex: "-1" });
  var input = h("input", { type: "text", id: "ay-q", maxlength: "300", autocomplete: "off", placeholder: "Escribe tu pregunta", "aria-describedby": "ay-priv" });
  var bAsk = h("button", { type: "button", class: "btn sm", id: "ay-ask", text: "Preguntar" });
  var form = h("div", { class: "ay-form", role: "search", "aria-label": "Pregunta al asistente" }, [h("label", { for: "ay-q", class: "visually-hidden", text: "Tu pregunta" }), input, bAsk]);
  var bSide = h("button", { type: "button", class: "ay-hbtn", id: "ay-side", "aria-label": "Mover el asistente al otro lado", title: "Mover al otro lado" }, [svg("side")]);
  var bMin = h("button", { type: "button", class: "ay-hbtn", id: "ay-min", "aria-label": "Minimizar el asistente", title: "Minimizar" }, [svg("min")]);
  var bClose = h("button", { type: "button", class: "ay-hbtn", id: "ay-close", "aria-label": "Cerrar el asistente", title: "Cerrar" }, [svg("close")]);
  var menu = h("div", { class: "ay-tools" }, [
    h("button", { type: "button", class: "ay-chip", id: "ay-tour", text: "Recorrido por el editor", onclick: function () { cerrar(true); Tour.empezar(); } }),
    h("button", { type: "button", class: "ay-chip", id: "ay-keys", text: "Atajos de teclado", onclick: function () { Atajos.abrir(); } }),
    h("a", { class: "ay-chip", href: "ayuda/", target: "_blank", rel: "noopener", text: "Centro de ayuda" }, [h("span", { class: "visually-hidden", text: " (se abre en otra pestaña)" })])
  ]);
  var panel = h("section", { class: "ay-panel", id: "ay-panel", role: "dialog", "aria-modal": "false", "aria-labelledby": "ay-h", hidden: true }, [
    h("header", { class: "ay-head" }, [h("div", { class: "ay-h-ez" }, [h("span", { class: "ez ez-cabeza ez-ay-h", "aria-hidden": "true" }), h("h2", { id: "ay-h", text: "Pregunta a Enzoo" })]), h("div", { class: "ay-hacts" }, [bSide, bMin, bClose])]),
    log,
    h("div", { class: "ay-foot" }, [form, h("div", { class: "ay-avs" }, [h("span", { class: "ez ez-leyendo ez-ay-l", "aria-hidden": "true" }), h("p", { class: "ay-priv", id: "ay-priv" }, ["Respondo con la ayuda de la herramienta, sin IA. Guardamos tus preguntas, sin identificarte, para mejorar la ayuda. No escribas datos personales. ", h("a", { href: "ayuda/privacidad/#asistente", target: "_blank", rel: "noopener", text: "Más información" }), h("span", { class: "visually-hidden", text: " (se abre en otra pestaña)" })])])])
  ]);
  var antes = null, iniciado = false, gid = 0;
  function aplicarLado() { panel.classList.toggle("izq", lado === "izq"); launcher.classList.toggle("izq", lado === "izq"); document.body.classList.toggle("ay-izq", lado === "izq"); acoplar(true); }
  function acoplar(forzar) {
    var antes = document.body.className;
    var w = window.innerWidth, ed = !panel.hidden && !$("editor").hidden;
    document.body.classList.toggle("ay-dock", ed && w >= 1200);
    document.body.classList.toggle("ay-estrecho", ed && w >= 1200 && w < 1360);
    document.body.classList.toggle("ay-dock-abajo", ed && w > 600 && w < 1200);
    if (antes !== document.body.className || forzar) { window.dispatchEvent(new Event("resize")); }
    bajoBarra(ed);
  }
  function bajoBarra(ed) {
    panel.style.top = ""; panel.style.height = ""; panel.style.overflowY = "";
    if (!ed || document.body.classList.contains("ay-dock") || document.body.classList.contains("ay-dock-abajo")) { return; }
    var bar = $("editor").querySelector(".ed-top"); if (!bar) { return; }
    var tb = bar.getBoundingClientRect().bottom, pr = panel.getBoundingClientRect();
    var nav = $("editor").querySelector(".ed-nav"), nr = nav ? nav.getBoundingClientRect() : null;
    if (nr && nr.width > nr.height && nr.top < window.innerHeight / 2 && window.innerHeight - nr.bottom >= 160) { tb = Math.max(tb, nr.bottom); }
    if (pr.top < tb + 4) {
      panel.style.top = Math.round(Math.max(0, tb) + 6) + "px"; panel.style.height = "auto";
      if (panel.scrollHeight > panel.clientHeight + 1) { panel.style.overflowY = "auto"; }
    }
  }
  window.addEventListener("resize", function () { acoplar(false); });
  aplicarLado();
  document.body.appendChild(launcher);
  document.body.appendChild(panel);
  document.body.classList.add("ay-on");

  function abrir(sinFoco) {
    if (panel.hidden) { antes = document.activeElement; }
    panel.hidden = false; launcher.hidden = true; launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("ay-abierto");
    acoplar();
    return cargar().then(function () {
      if (!iniciado) { iniciado = true; saludo(); }
      if (!sinFoco) { input.focus(); }
    }).catch(function () {
      if (!iniciado) { burbuja("asis", [h("p", { text: "No he podido cargar la ayuda. Comprueba la conexión y vuelve a intentarlo, o abre el " }, [enlaceCentro()])]); }
    });
  }
  function enlaceCentro() { return h("a", { href: "ayuda/", target: "_blank", rel: "noopener", text: "centro de ayuda" }); }
  function cerrar(vaciar) {
    if (panel.hidden) { return; }
    panel.hidden = true; launcher.hidden = false; launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("ay-abierto");
    acoplar();
    Muestra.quitar();
    if (vaciar) { log.textContent = ""; iniciado = false; }
    var vuelta = antes && document.contains(antes) && antes.offsetParent !== null ? antes : launcher;
    try { vuelta.focus(); } catch (e) { launcher.focus(); }
  }
  launcher.addEventListener("click", function () { abrir(); });
  bMin.addEventListener("click", function () { cerrar(false); });
  bClose.addEventListener("click", function () { cerrar(true); });
  bSide.addEventListener("click", function () { lado = lado === "izq" ? "der" : "izq"; store("lienzoo-ayuda-lado", lado); aplicarLado(); bSide.focus(); });
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrar(false); } });
  var cid = 0, qActual = "", artActual = "", tecleada = false;
  function preguntar() {
    var q = input.value.trim();
    if (!q) { input.focus(); return; }
    input.value = "";
    burbuja("yo", [h("p", { text: q })]);
    cargar().then(function () {
      qActual = q; artActual = ""; tecleada = true;
      try { responder(q); } finally { tecleada = false; }
      enviarPregunta({ q: q, a: artActual });
    });
  }
  bAsk.addEventListener("click", preguntar);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); preguntar(); } });

  function burbuja(quien, kids, cls) {
    var b = h("div", { class: "ay-msg " + (quien === "yo" ? "yo" : "asis") + (cls ? " " + cls : "") }, [h("span", { class: "visually-hidden", text: quien === "yo" ? "Tú: " : "Asistente: " })].concat(kids));
    log.appendChild(b);
    if (cls === "otras") { return b; }
    log.scrollTop = quien === "yo" ? log.scrollHeight : Math.max(0, b.offsetTop - 8 - (b.previousElementSibling && b.previousElementSibling.classList.contains("yo") ? b.previousElementSibling.offsetHeight + 10 : 0));
    return b;
  }
  function tarjetas(ids, titulo) {
    var list = h("ul", { class: "ay-cards" });
    ids.map(function (id) { return typeof id === "string" ? motor.entrada(id) : id; }).filter(Boolean).forEach(function (e) {
      list.appendChild(h("li", null, [h("button", { type: "button", class: "ay-card", onclick: function () { burbuja("yo", [h("p", { text: e.titulo })]); mostrar(e); } }, [h("b", { text: e.titulo }), h("span", { text: e.resumen })])]));
    });
    return [titulo ? h("p", { class: "ay-sub", text: titulo }) : null, list];
  }
  function saludo() {
    var ctx = contexto(), sug = datos.asistente.sugerencias || {};
    var ids = sug[ctx] || sug[ctx.replace(/^(celda|elemento)-/, "")] || sug[/^celda-/.test(ctx) ? "maqueta" : editorAbierto() ? "diapositiva" : "landing"] || sug.landing || [];
    burbuja("asis", [].concat(tarjetas(ids.slice(0, 4), "Sugerencias para ti"), [h("p", { class: "ay-sub", text: "También puedes" }), menu]));
    log.scrollTop = 0;
  }
  function responder(q) {
    var fija = motor.fija(q);
    if (fija) { burbuja("asis", [h("p", { text: fija })]); return; }
    var qb = String(q).replace(/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}.\-]+\.\p{L}{2,}/gu, " ").replace(/https?:\/\/\S+/gi, " ").replace(/(^|[^\p{L}\p{N}])\+?\d(?:[\s.\-()]*\d){8,}(?![\p{L}\p{N}])/gu, "$1 ").replace(/\s+/g, " ").trim();
    var r = motor.buscar(qb || q);
    if (r.tipo === "fuera") { noEncontrado(q, r.mensaje); return; }
    if (r.tipo === "respuesta") { mostrar(r.resultados[0].entrada); return; }
    if (r.tipo === "opciones" && r.suave) {
      burbuja("asis", [h("p", { text: "No estoy segura de qué buscas, así que no te doy una respuesta directa. ¿Es alguno de estos?" })].concat(tarjetas(r.resultados.map(function (x) { return x.entrada; }), ""),
        [h("p", { class: "ay-sub ay-centro" }, ["Si no es ninguno, búscalo en el ", enlaceCentro(), "."])]), "nada");
      return;
    }
    if (r.tipo === "opciones") {
      mostrar(r.resultados[0].entrada);
      burbuja("asis", tarjetas(r.resultados.slice(1).map(function (x) { return x.entrada; }), "Si no era esto, quizá buscabas"), "otras");
      return;
    }
    noEncontrado(q);
  }
  function noEncontrado(q, mensaje) {
    var temas = h("div", { class: "ay-temas" });
    (datos.asistente.temas || []).slice(0, 6).forEach(function (id) {
      var e = motor.entrada(id); if (!e) { return; }
      temas.appendChild(h("button", { type: "button", class: "ay-chip", text: e.titulo, onclick: function () { burbuja("yo", [h("p", { text: e.titulo })]); mostrar(e); } }));
    });
    burbuja("asis", [
      h("p", { text: mensaje || datos.asistente.noEncontrado.replace("{q}", q) }),
      h("p", { class: "ay-centro" }, ["No me lo invento: si no está en la ayuda, no lo sé. Búscalo en el ", enlaceCentro(), " o elige uno de estos temas."]),
      h("p", { class: "ay-sub", text: "Temas principales" }), temas,
      h("p", null, ["Si no das con ello, ", h("a", { href: datos.asistente.contacto, target: "_blank", rel: "noopener", text: "escríbenos desde la página de contacto" }), " y te respondemos."])
    ], "nada");
  }
  function mostrar(e) {
    if (!tecleada) { qActual = ""; } else if (!artActual) { artActual = e.id; }
    var kids = [h("p", { class: "ay-tit", text: e.titulo }), h("p", { text: e.resumen })];
    var acts = h("div", { class: "ay-acts" });
    if (e.guion && e.guion.length) { acts.appendChild(h("button", { type: "button", class: "btn sm", text: "Guíame paso a paso", onclick: function () { Guia.empezar(e); } })); }
    acts.appendChild(enlaceAyuda(e));
    kids.push(acts);
    kids.push(valoracion(e));
    burbuja("asis", kids, "resp");
  }
  function valoracion(e) {
    var box = h("div", { class: "ay-util", role: "group", "aria-label": "¿Te ha servido esta respuesta?" });
    var qv = qActual;
    function votar(si) {
      if (CS.track) { CS.track("ayuda_util", { articulo: e.id, util: si ? "si" : "no" }); }
      enviarPregunta({ q: qv, a: e.id, util: si ? "si" : "no" });
      box.textContent = "";
      box.appendChild(h("p", { class: "ay-gracias", text: si ? "¡Gracias! Me alegro." : "Gracias por decírmelo." }));
      if (!si) {
        var ta = h("textarea", { class: "ay-coment", id: "ay-coment-" + (++cid), maxlength: "500", rows: "2" });
        var env = h("button", { type: "button", class: "btn sm", text: "Enviar" });
        env.addEventListener("click", function () {
          var c = ta.value.trim();
          if (c) { enviarPregunta({ q: qv, a: e.id, util: "comentario", comentario: c }); }
          cajaC.textContent = ""; cajaC.appendChild(h("p", { class: "ay-gracias", text: c ? "Gracias, lo leeré." : "Vale, sin problema." }));
          input.focus();
        });
        var cajaC = h("div", { class: "ay-coment-box" }, [h("label", { for: ta.id, text: "¿Qué buscabas? (opcional)" }), ta, env]);
        box.appendChild(cajaC);
        box.appendChild(h("p", null, ["Prueba a preguntarlo con otras palabras o mira el ", h("a", { href: "ayuda/", target: "_blank", rel: "noopener", text: "centro de ayuda" }), ". Y si no lo encuentras, ", h("a", { href: datos.asistente.contacto, target: "_blank", rel: "noopener", text: "escríbenos" }), "."]));
      }
      if (si) { input.focus(); }
    }
    box.appendChild(h("span", { text: "¿Te ha servido?" }));
    box.appendChild(h("button", { type: "button", class: "ay-mini", text: "Sí", onclick: function () { votar(true); } }));
    box.appendChild(h("button", { type: "button", class: "ay-mini", text: "No", onclick: function () { votar(false); } }));
    return box;
  }

  var Guia = {
    empezar: function (e) { gid++; this.paso(e, 0, gid); },
    paso: function (e, i, id) {
      var self = this, n = e.guion.length, p = e.guion[i];
      var acts = h("div", { class: "ay-acts" });
      var b = burbuja("asis", [h("p", { class: "ay-paso", text: "Paso " + (i + 1) + " de " + n }), h("p", { text: p.texto }), acts], "guia");
      function cerrarPaso() { acts.querySelectorAll("button").forEach(function (x) { x.disabled = true; }); }
      if (p.muestrame) { acts.appendChild(h("button", { type: "button", class: "btn ghost sm", text: "Muéstramelo", onclick: function () { Muestra.ir(p.muestrame, p.vista); } })); }
      acts.appendChild(h("button", { type: "button", class: "btn sm", text: i + 1 < n ? "Hecho, siguiente" : "Hecho", onclick: function () {
        if (id !== gid) { return; }
        cerrarPaso(); Muestra.quitar();
        if (i + 1 < n) { self.paso(e, i + 1, id); }
        else { burbuja("asis", [h("p", { text: "¡Listo! Ya lo tienes." }), h("div", { class: "ay-acts" }, [enlaceAyuda(e, "Leer el artículo completo")]), valoracion(e)]); }
      } }));
      acts.appendChild(h("button", { type: "button", class: "ay-mini", text: "No me sale", onclick: function () {
        burbuja("asis", [h("p", { text: "Vamos a verlo con calma. En el artículo tienes este paso explicado con capturas de pantalla." }),
          h("div", { class: "ay-acts" }, [enlaceAyuda(e, "Abrir el artículo"), p.muestrame ? h("button", { type: "button", class: "btn ghost sm", text: "Muéstramelo", onclick: function () { Muestra.ir(p.muestrame, p.vista); } }) : null]),
          h("p", null, ["Si aun así no te sale, ", h("a", { href: datos.asistente.contacto, target: "_blank", rel: "noopener", text: "cuéntanos en qué paso te has quedado" }), "."])]);
      } }));
      var first = acts.querySelector("button");
      if (first) { setTimeout(function () { first.focus(); }, 0); }
      return b;
    }
  };

  var Muestra = {
    anillo: null, t: null,
    ir: function (sel, vista) {
      var self = this;
      if (vista && vista !== "landing" && !editorAbierto()) {
        burbuja("asis", [h("p", { text: "Eso está dentro del editor. Abre primero un PDF o un PowerPoint, empieza un curso con maquetas o abre el curso de ejemplo." }),
          h("div", { class: "ay-acts" }, [h("button", { type: "button", class: "btn sm", text: "Abrir el curso de ejemplo", onclick: function () { Ejemplo.abrir(); } })])]);
        return;
      }
      if (vista === "landing" && editorAbierto()) {
        burbuja("asis", [h("p", { text: "Eso está en la página de inicio de la herramienta. Para volver, cierra el editor con la X de arriba a la derecha (guarda antes el proyecto si quieres conservarlo)." })]);
        sel = "#btn-close";
      } else if (vista === "export") {
      } else if (vista && vista !== "landing" && App.view !== vista && document.querySelector("dialog[open]") == null) {
        if (vista === "config") { App.openSettings(); } else { App.showView(vista, true); }
      }
      var el = document.querySelector(sel);
      var dt = el && el.tagName !== "DETAILS" && el.closest("details:not([open])"); if (dt) { dt.open = true; }
      if (el && el.offsetParent === null && !(el.tagName === "DIALOG" && el.open)) {
        var pop = el.closest(".menu-pop"); var opener = pop && document.querySelector('[aria-controls="' + pop.id + '"]');
        if (opener) { el = opener; }
        else if (el.closest("#insert-tools")) {
          burbuja("asis", [h("p", { text: "Esa barra (Texto, Imagen, Forma, Vídeo) solo aparece en las diapositivas de lienzo libre. En una diapositiva con maqueta, usa el «+» de una celda vacía." })]);
          el = $("stage-wrap");
        } else {
          burbuja("asis", [h("p", { text: "Eso aparece en pantalla cuando haces el paso anterior (por ejemplo, al elegir el archivo o al pulsar el botón que abre la ventana). Hazlo y vuelve a pulsar «Muéstramelo»." })]);
          return;
        }
      }
      if (!el) { burbuja("asis", [h("p", { text: "Ahora mismo no está a la vista: puede que dependa de lo que tengas seleccionado. Sigue los pasos del artículo y lo encontrarás." })]); return; }
      this.quitar();
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
      if (!panel.hidden && !document.body.classList.contains("ay-dock")) {
        var pr = panel.getBoundingClientRect(), er = el.getBoundingClientRect();
        var solape = Math.max(0, Math.min(pr.right, er.right) - Math.max(pr.left, er.left)) * Math.max(0, Math.min(pr.bottom, er.bottom) - Math.max(pr.top, er.top));
        if (er.width * er.height && solape / (er.width * er.height) > 0.25 && window.innerWidth > 600) { lado = lado === "izq" ? "der" : "izq"; aplicarLado(); }
      }
      var a = h("div", { class: "ay-anillo", "aria-hidden": "true" });
      document.body.appendChild(a);
      this.anillo = a; this.el = el;
      this.colocar();
      var nombre = el.getAttribute("aria-label") || (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60) || "el elemento";
      anunciar("He resaltado «" + nombre + "».");
      this.t = setTimeout(function () { self.quitar(); }, 6000);
    },
    colocar: function () {
      if (!this.anillo || !this.el) { return; }
      var r = this.el.getBoundingClientRect(), a = this.anillo;
      a.style.left = (r.left - 6) + "px"; a.style.top = (r.top - 6) + "px"; a.style.width = (r.width + 12) + "px"; a.style.height = (r.height + 12) + "px";
    },
    quitar: function () { clearTimeout(this.t); if (this.anillo) { this.anillo.remove(); this.anillo = null; } this.el = null; }
  };
  window.addEventListener("resize", function () { Muestra.colocar(); });
  document.addEventListener("scroll", function () { Muestra.colocar(); }, true);
  var live = h("p", { class: "visually-hidden", "aria-live": "polite", id: "ay-live" });
  document.body.appendChild(live);
  function anunciar(t) { live.textContent = ""; setTimeout(function () { live.textContent = t; }, 30); }

  function botonQ(ctxFn, etiqueta) {
    return h("button", { type: "button", class: "ay-q", "aria-label": "Ayuda: " + etiqueta, title: "Ayuda sobre " + etiqueta.toLowerCase(), "data-ayuda": "1",
      onclick: function () {
        var ctx = typeof ctxFn === "function" ? ctxFn() : ctxFn;
        var dx = this.closest && this.closest("dialog[open]"); if (dx && dx.id === "dlg-export") { dx.close(); }
        abrir(true).then(function () {
          var e = entradaDeContexto(ctx);
          if (e) { burbuja("yo", [h("p", { text: "Ayuda: " + etiqueta })]); mostrar(e); }
          var b = log.lastElementChild && log.lastElementChild.querySelector(".ay-tit");
          if (b) { b.setAttribute("tabindex", "-1"); b.focus(); } else { input.focus(); }
        });
      } }, [svg("q")]);
  }
  [].forEach(function (x) {
    var t = $(x[0]); if (!t) { return; }
    t.classList.add("ay-hq");
    t.appendChild(botonQ(x[1], x[2]));
  });
  var props = $("props-body");
  function ponerQ() {
    if (!props || props.querySelector(".ay-q")) { return; }
    var t = props.querySelector("h3");
    if (!t) { return; }
    var etiqueta = (t.textContent || "Panel").trim();
    t.classList.add("ay-hq");
    t.appendChild(botonQ(contexto, etiqueta));
    props.querySelectorAll(".msg.warn, .msg.err").forEach(decorar);
  }
  if (props) { new MutationObserver(ponerQ).observe(props, { childList: true }); }

  function decorar(box) {
    if (!box || box.hidden || box.querySelector(".ay-fix")) { return; }
    var src = box.querySelector(".ez-err-m") || box;
    var txt = (src.textContent || "").trim();
    if (!txt) { return; }
    cargar().then(function () {
      if (box.querySelector(".ay-fix") || (src.textContent || "").trim() !== txt || !box.contains(src)) { return; }
      var hit = (datos.asistente.errores || []).filter(function (x) { return new RegExp(x.re, "i").test(txt); })[0];
      var e = hit && motor.entrada(hit.id);
      if (!e) { return; }
      src.appendChild(document.createTextNode(" "));
      src.appendChild(h("a", { class: "ay-fix", href: urlDe(e), target: "_blank", rel: "noopener", text: "Cómo solucionarlo" }, [h("span", { class: "visually-hidden", text: " (se abre en otra pestaña)" })]));
    }).catch(function () {  });
  }
  function vigilar(id) {
    var el = $(id); if (!el) { return; }
    new MutationObserver(function () { decorar(el); }).observe(el, { childList: true, attributes: true, attributeFilter: ["hidden"] });
  }
  vigilar("error"); vigilar("vid-err");
  var msgBody = $("msg-body");
  if (msgBody) {
    new MutationObserver(function () {
      var d = $("dlg-msg"); if (!d || !d.open && !msgBody.firstChild) { return; }
      if (msgBody.querySelector(".ay-fix")) { return; }
      var p = msgBody.lastElementChild; var titulo = ($("msg-h").textContent || "");
      if (!p) { return; }
      if (/^¿|listo|guardado|descargado|^Creando|^Guardando|^Preparando/i.test(titulo)) { return; }
      var holder = h("p", { class: "ay-fixp" }); holder.textContent = "";
      cargar().then(function () {
        if (msgBody.querySelector(".ay-fix")) { return; }
        var txt = titulo + " " + msgBody.textContent;
        var hit = (datos.asistente.errores || []).filter(function (x) { return new RegExp(x.re, "i").test(txt); })[0];
        var e = hit && motor.entrada(hit.id);
        if (!e) { return; }
        holder.appendChild(h("a", { class: "ay-fix", href: urlDe(e), target: "_blank", rel: "noopener", text: "Cómo solucionarlo" }, [h("span", { class: "visually-hidden", text: " (se abre en otra pestaña)" })]));
        msgBody.appendChild(holder);
      }).catch(function () {});
    }).observe(msgBody, { childList: true });
  }

  var tip = h("div", { class: "ay-tip", role: "tooltip", id: "ay-tip", hidden: true });
  document.body.appendChild(tip);
  var tipFor = null, tipT = null;
  function nombreAccesible(b) { return (b.getAttribute("aria-label") || b.textContent || "").trim().replace(/\s+/g, " "); }
  function preparar(b) {
    if (b.hasAttribute("data-tip")) { return true; }
    var t = b.getAttribute("title");
    if (!t) { return false; }
    b.setAttribute("data-tip", t);
    b.removeAttribute("title");
    if (t.toLowerCase() !== nombreAccesible(b).toLowerCase()) { b.setAttribute("aria-describedby", ((b.getAttribute("aria-describedby") || "") + " ay-tip").trim()); }
    return true;
  }
  function verTip(b) {
    if (!preparar(b)) { return; }
    if (b.hasAttribute("data-tip-estrecho") && window.innerWidth >= (+b.getAttribute("data-tip-estrecho") > 1 ? +b.getAttribute("data-tip-estrecho") : 1200)) { return; }
    clearTimeout(tipT);
    tipFor = b;
    tip.textContent = b.getAttribute("data-tip");
    tip.hidden = false;
    var r = b.getBoundingClientRect(), w = tip.offsetWidth, hh = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var y = r.bottom + 8; if (y + hh > window.innerHeight - 8) { y = r.top - hh - 8; }
    tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px";
  }
  function ocultarTip() { tip.hidden = true; tipFor = null; }
  var SEL_TIP = "button[title], button[data-tip], [role=button][title], [role=button][data-tip], a.ay-chip[title]";
  function tipOf(t) { var b = t && t.closest ? t.closest(SEL_TIP) : null; return b && b.closest(".rtb") ? null : b; }
  var tipPtr = 0, tipNo = null;
  function tipKey(b) { return b ? (b.getAttribute("data-tip") || b.getAttribute("title") || "") : null; }
  document.addEventListener("focusin", function (e) { var b = tipOf(e.target); if (b && b.matches(":focus-visible") && Date.now() - tipPtr > 800) { verTip(b); } else if (tipFor) { ocultarTip(); } });
  document.addEventListener("focusout", function (e) { if (tipFor && e.target === tipFor) { ocultarTip(); } });
  document.addEventListener("mouseover", function (e) { var b = tipOf(e.target); if (b && tipKey(b) !== tipNo) { clearTimeout(tipT); tipT = setTimeout(function () { if (document.contains(b) && tipKey(b) !== tipNo) { verTip(b); } }, 350); } });
  document.addEventListener("mouseout", function (e) { clearTimeout(tipT); var b = tipOf(e.target); if (b && tipKey(b) === tipNo && !b.contains(e.relatedTarget) && document.contains(b)) { var rt = tipOf(e.relatedTarget); if (!rt || tipKey(rt) !== tipNo) { tipNo = null; } } if (b && b === tipFor && !b.contains(e.relatedTarget)) { ocultarTip(); } });
  document.addEventListener("keydown", function (e) { tipPtr = 0; tipNo = null; if (e.key === "Escape" && !tip.hidden) { ocultarTip(); } }, true);
  document.addEventListener("pointerdown", function (e) { clearTimeout(tipT); tipPtr = Date.now(); tipNo = tipKey(tipOf(e.target)); ocultarTip(); }, true);
  document.addEventListener("click", function () { setTimeout(function () { if (tipFor && !document.contains(tipFor)) { ocultarTip(); } }, 0); }, true);
  document.addEventListener("scroll", function () { if (tipFor) { ocultarTip(); } }, true);
  document.querySelectorAll("button[title]").forEach(preparar);

  var Atajos = {
    dlg: null,
    crear: function () {
      var mod = /Mac|iPhone|iPad/.test(navigator.platform || "") ? "Cmd" : "Ctrl";
      var filas = [
        ["?", "Abrir esta lista de atajos"],
        [mod + " + Z", "Deshacer"], [mod + " + Y  ·  " + mod + " + Mayús + Z", "Rehacer"],
        [mod + " + S", "Guardar el proyecto en tu ordenador"],
        ["↑ ↓ (en la lista de diapositivas)", "Ir a la diapositiva anterior o siguiente"],
        ["Alt + ↑ ↓ (en la lista de diapositivas)", "Mover la diapositiva antes o después"],
        ["Supr (en la lista de diapositivas)", "Eliminar la diapositiva"],
        ["Flechas (elemento seleccionado)", "Mover el elemento; con Mayús, de 10 en 10"],
        [mod + " + flechas (elemento seleccionado)", "Cambiar el tamaño del elemento"],
        ["Intro (forma seleccionada)", "Escribir dentro de la forma"],
        ["Supr o Retroceso (elemento seleccionado)", "Eliminar el elemento"],
        ["Flechas (punto de una zona sensible)", "Mover el punto; con Mayús, más rápido"],
        ["Escape", "Quitar la selección, cerrar menús y paneles"]
      ];
      var tb = h("tbody");
      filas.forEach(function (f) { tb.appendChild(h("tr", null, [h("th", { scope: "row" }, [h("kbd", { text: f[0] })]), h("td", { text: f[1] })])); });
      var d = h("dialog", { id: "dlg-atajos", class: "ay-atajos", "aria-labelledby": "atajos-h" }, [
        h("h2", { id: "atajos-h", text: "Atajos de teclado" }),
        h("table", null, [h("caption", { class: "visually-hidden", text: "Atajos de teclado del editor" }), h("thead", null, [h("tr", null, [h("th", { scope: "col", text: "Teclas" }), h("th", { scope: "col", text: "Qué hace" })])]), tb]),
        h("div", { class: "row-actions end" }, [h("button", { type: "button", class: "btn", text: "Cerrar", onclick: function () { d.close(); } })])
      ]);
      d.addEventListener("close", function () { if (Atajos.antes && document.contains(Atajos.antes)) { try { Atajos.antes.focus(); } catch (e) {} } });
      document.body.appendChild(d);
      this.dlg = d;
    },
    abrir: function () {
      if (!this.dlg) { this.crear(); }
      if (this.dlg.open) { return; }
      this.antes = document.activeElement && document.activeElement !== document.body ? document.activeElement : launcher;
      this.dlg.showModal();
      this.dlg.querySelector(".btn").focus();
    }
  };
  function escribiendo(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "?" || e.ctrlKey || e.metaKey || e.altKey || escribiendo(e.target)) { return; }
    if (document.querySelector("dialog[open]") || !editorAbierto()) { return; }
    e.preventDefault();
    Atajos.abrir();
  });

  var PASOS = [
    { sel: ".ed-slides", t: "Tus diapositivas", d: "Aquí están las diapositivas del curso, por secciones, con las piezas fijas (portada, índice, cuestionarios y pantalla final) que se activan pulsándolas. Para cambiar una de sitio, arrástrala, usa Alt + flechas o «⋯ Más acciones». Para importar otro archivo, cierra el editor con la X de arriba." },
    { sel: "#btn-add", t: "Añadir diapositivas y maquetas", d: "«+ Añadir diapositiva» abre la ventana de diapositivas: en blanco (con maqueta vacía o lienzo libre) y ya diseñadas por categoría (portadas, texto e imagen, pasos, casos, preguntas, multimedia) con los colores de tu curso. Al lado, «+ Añadir sección»." },
    { sel: "#stage-wrap", t: "Elementos", d: "En una diapositiva con maqueta, pulsa «+ Añadir elemento» en una celda vacía y elige qué poner: texto, imagen, vídeo, tarjeta, pregunta, zonas sensibles, infografía… Los textos se escriben directamente en la diapositiva. En el lienzo libre, usa los botones Texto, Imagen, Forma y Vídeo de la barra de arriba." },
    { sel: "#toolbar", t: "Barra de opciones", d: "Sin nada seleccionado, tiene las opciones de la diapositiva (maqueta, fondo y márgenes); con un elemento seleccionado, las suyas. «Editar opciones» abre a la derecha lo que no cabe en la barra; se cierra con «Listo»." },
    { sel: "#nav-design", t: "Diseño", d: "Elige una combinación de colores y tipografías, o pon los colores de tu marca. Se aplica a todo el curso." },
    { sel: "#btn-preview", t: "Vista previa", d: "Prueba el curso tal como lo verá el alumno, con sus preguntas y su nota, sin registrar nada." },
    { sel: "#btn-export", t: "Exportar", d: "Abre la ventana Exportar: el paquete SCORM para tu LMS o un PDF. Para seguir otro día, pulsa «Guardar copia» (Ctrl + S). Si te atascas, pulsa «¿Te ayudo?»." }
  ];
  var Tour = {
    i: 0, box: null, ring: null, antes: null,
    empezar: function () {
      if (!editorAbierto()) {
        abrir(true).then(function () {
          burbuja("asis", [h("p", { text: "El recorrido enseña el editor, así que primero hace falta un curso abierto. Abre tu PDF o PowerPoint, o prueba con el curso de ejemplo." }),
            h("div", { class: "ay-acts" }, [h("button", { type: "button", class: "btn sm", text: "Abrir el curso de ejemplo", onclick: function () { Ejemplo.abrir(true); } })])]);
          var b = log.lastElementChild.querySelector("button"); if (b) { b.focus(); }
        });
        return;
      }
      Oferta.quitar(true);
      if (App.view !== "edit") { App.showView("edit", true); }
      this.antes = document.activeElement;
      this.i = 0; this.pinta();
    },
    pinta: function () {
      var self = this, p = PASOS[this.i], el = document.querySelector(p.sel);
      this.limpiar(true);
      if (!el || el.offsetParent === null) { return this.mover(1); }
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
      var r = el.getBoundingClientRect();
      var ring = h("div", { class: "ay-anillo tour", "aria-hidden": "true" });
      ring.style.left = (r.left - 5) + "px"; ring.style.top = (r.top - 5) + "px"; ring.style.width = (r.width + 10) + "px"; ring.style.height = (r.height + 10) + "px";
      var prev = h("button", { type: "button", class: "btn ghost sm", text: "Anterior", disabled: this.i === 0, onclick: function () { self.mover(-1); } });
      var next = h("button", { type: "button", class: "btn sm", text: this.i === PASOS.length - 1 ? "Terminar" : "Siguiente", onclick: function () { self.mover(1); } });
      var box = h("div", { class: "ay-tour", role: "dialog", "aria-modal": "false", "aria-labelledby": "tour-h", "aria-describedby": "tour-d" }, [
        h("p", { class: "ay-paso", text: "Paso " + (this.i + 1) + " de " + PASOS.length }),
        h("h2", { id: "tour-h", text: p.t }), h("p", { id: "tour-d", text: p.d }),
        h("div", { class: "ay-tour-acts" }, [h("button", { type: "button", class: "ay-mini", text: "Saltar el recorrido", onclick: function () { self.fin(); } }), h("span", { class: "sp" }), prev, next]),
        h("p", { class: "ay-tour-kb", text: "Usa ← y → para avanzar y Escape para salir." })
      ]);
      box.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); self.fin(); }
        else if (e.key === "ArrowRight" && !escribiendo(e.target)) { e.preventDefault(); self.mover(1); }
        else if (e.key === "ArrowLeft" && !escribiendo(e.target)) { e.preventDefault(); if (self.i > 0) { self.mover(-1); } }
        else if (e.key === "Tab") {
          var f = Array.prototype.filter.call(box.querySelectorAll("button"), function (b) { return !b.disabled; });
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
      });
      document.body.appendChild(ring); document.body.appendChild(box);
      this.ring = ring; this.box = box;
      var W = window.innerWidth, H = window.innerHeight, bw = box.offsetWidth, bh = box.offsetHeight, x, y;
      if (W < 640) { box.classList.add("abajo"); }
      else {
        if (r.right + 16 + bw < W) { x = r.right + 16; y = r.top; }
        else if (r.left - 16 - bw > 0) { x = r.left - 16 - bw; y = r.top; }
        else { x = r.left + r.width / 2 - bw / 2; y = r.bottom + 14; if (y + bh > H - 8) { y = r.top - bh - 14; } }
        x = Math.min(Math.max(8, x), W - bw - 8); y = Math.min(Math.max(8, y), H - bh - 8);
        box.style.left = x + "px"; box.style.top = y + "px";
      }
      next.focus();
    },
    mover: function (d) { this.i += d; if (this.i >= PASOS.length) { return this.fin(); } if (this.i < 0) { this.i = 0; } this.pinta(); },
    limpiar: function () { if (this.box) { this.box.remove(); this.box = null; } if (this.ring) { this.ring.remove(); this.ring = null; } },
    fin: function () {
      this.limpiar();
      store("lienzoo-ayuda-recorrido", "visto");
      var v = this.antes && document.contains(this.antes) && this.antes.offsetParent !== null ? this.antes : $("btn-export");
      if (v) { try { v.focus(); } catch (e) {} }
      anunciar("Recorrido terminado. Puedes repetirlo desde «¿Te ayudo?».");
    },
    activo: function () { return !!this.box; }
  };
  window.addEventListener("resize", function () { if (Tour.activo()) { Tour.pinta(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && Tour.activo() && !document.querySelector("dialog[open]")) { e.preventDefault(); Tour.fin(); } });

  var Oferta = {
    box: null,
    poner: function () {
      if (this.box || store("lienzoo-ayuda-recorrido") || !editorAbierto()) { return; }
      var self = this;
      var box = h("section", { class: "ay-oferta", "aria-labelledby": "oferta-h" }, [
        h("h3", { id: "oferta-h", text: "¿Primera vez en el editor?" }),
        h("p", { text: "Te lo enseño en 7 pasos, menos de un minuto." }),
        h("div", { class: "ay-acts" }, [h("button", { type: "button", class: "btn sm", id: "oferta-si", text: "Ver el recorrido", onclick: function () { Tour.empezar(); } }),
          h("button", { type: "button", class: "ay-mini", id: "oferta-no", text: "Ahora no", onclick: function () { self.quitar(true); var t = $("thumbs"); var b = t && t.querySelector("[aria-current=true]"); if (b) { b.focus(); } } })])
      ]);
      var props = $("props");
      props.insertBefore(box, props.firstChild);
      this.box = box;
      anunciar("Si es tu primera vez, tienes un recorrido por el editor en el panel de la derecha.");
    },
    quitar: function (visto) { if (this.box) { this.box.remove(); this.box = null; } if (visto) { store("lienzoo-ayuda-recorrido", "visto"); } }
  };
  new MutationObserver(function () {
    if (editorAbierto()) { setTimeout(function () { Oferta.poner(); }, 400); }
    else { Oferta.quitar(false); Tour.limpiar(); Muestra.quitar(); }
    acoplar();
    if (panel.hidden && !log.querySelector(".yo")) { log.textContent = ""; iniciado = false; }
  }).observe($("editor"), { attributes: true, attributeFilter: ["hidden"] });

  var CURSOS = { a: "curso-por-diapositivas.curiosea", b: "curso-vertical.curiosea" };
  var Ejemplo = {
    cursos: CURSOS,
    abrir: function (luegoTour, luego, cual) {
      if (editorAbierto()) {
        burbuja("asis", [h("p", { text: "Ya tienes un curso abierto. Para abrir un curso de ejemplo, cierra antes el editor (guarda tu proyecto si quieres conservarlo)." })]);
        return;
      }
      cerrar(false);
      var nombre = CURSOS[cual] || CURSOS.a;
      if (window.CuriI18n && CuriI18n.lang !== "es") { var ej = CuriI18n.lang === "en" ? "en" : CuriI18n.dict && CuriI18n.dict.ejemplos; if (ej === "en" || ej === "pt" || ej === "fr") { nombre = ej + "/" + nombre.replace(/\.curiosea$/, ".lienzoo"); } }
      Promise.reject(new Error("sin cursos de ejemplo")).then(function (b) {
        var f = new File([b], nombre.split("/").pop(), { type: "application/octet-stream" });
        return App.openFile(f);
      }).then(function () { if (luegoTour && editorAbierto()) { setTimeout(function () { Tour.empezar(); }, 300); } if (luego && editorAbierto()) { setTimeout(luego, 150); } })
        .catch(function () { var er = $("error"); if (er) { er.textContent = "Esta copia de Lienzoo no incluye los cursos de ejemplo."; er.hidden = false; } });
    }
  };
  [["", "a"], ["-b", "b"]].forEach(function (c) {
    var bEj = $("example" + c[0]);
    if (bEj) { bEj.addEventListener("click", function () { Ejemplo.abrir(false, null, c[1]); }); }
    ["example" + c[0] + "-student", "example" + c[0] + "-pv"].forEach(function (id) { var b = $(id); if (b) { b.addEventListener("click", function () { Ejemplo.abrir(false, function () { if (CS.App.previewAll) { CS.App.previewAll(b); } }, c[1]); }); } });
  });
  var mq = /[?&]ejemplo=([12])\b/.exec(location.search);
  if (mq) {
    try { history.replaceState(null, "", location.pathname); } catch (e) {  }
    document.addEventListener("DOMContentLoaded", function () { setTimeout(function () { Ejemplo.abrir(false, null, mq[1] === "2" ? "b" : "a"); }, 50); });
  }

  CS.Help = { tip: verTip, tipHide: ocultarTip,
    q: botonQ, abrir: abrir, mostrar: function (id) { return abrir(true).then(function () { var e = motor.entrada(id); if (e) { mostrar(e); } return !!e; }); }, cerrar: cerrar, contexto: contexto, cargar: cargar, Tour: Tour, Atajos: Atajos, Muestra: Muestra, Ejemplo: Ejemplo, responder: function (q) { return cargar().then(function () { return motor.buscar(q); }); } };
})();
