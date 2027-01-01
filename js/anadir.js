(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  function $(id) { return document.getElementById(id); }
  function E() { return CS.Editor; }
  function LE() { return CS.LayoutEditor; }
  function P() { return CS.Editor && CS.Editor.project; }
  function G() { return CS.Galeria; }
  var EN = /^en\b/i.test(document.documentElement.lang || "");

  var NS = "http://www.w3.org/2000/svg";
  function svg(d, sz) {
    var s = document.createElementNS(NS, "svg");
    [["viewBox", "0 0 24 24"], ["width", String(sz || 20)], ["height", String(sz || 20)], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"],
      ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
    d.split("|").forEach(function (x) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", x); s.appendChild(p); });
    return s;
  }
  var IC = {
    slides: "M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|M8 21h8",
    grid: "M4.5 3h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 8.5 10h-4A1.5 1.5 0 0 1 3 8.5v-4A1.5 1.5 0 0 1 4.5 3z|M15.5 3h4A1.5 1.5 0 0 1 21 4.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 14 8.5v-4A1.5 1.5 0 0 1 15.5 3z|M4.5 14h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 8.5 21h-4A1.5 1.5 0 0 1 3 19.5v-4A1.5 1.5 0 0 1 4.5 14z|M15.5 14h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z|M20 20l-4-4",
    close: "M6 6l12 12|M18 6L6 18",
    info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M12 8h.01|M11 12h1v5h1",
    text: "M4 7V5h16v2|M12 5v14|M9 19h6",
    imagetext: "M3 4h8v8H3z|M14 6h7|M14 10h7|M3 16h18|M3 20h12",
    card: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z|M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4|M12 17h.01",
    link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7|M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
    shape: "M4 10h10v10H4z|M16 3a5 5 0 1 1 0 10",
    image: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z|M9 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z|M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21",
    video: "M4 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z|M17 10l5-3v10l-5-3z",
    audio: "M9 18V5l12-2v13|M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z|M18 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    file: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z|M14 3v5h5|M12 11v6|M9 14l3 3 3-3",
    hotspots: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z|M9 8h.01|M15 12h.01|M10 16h.01",
    infographic: "M4 20V10|M10 20V4|M16 20v-7|M22 20H2",
    steps: "M4 6h4v4H4z|M10 8h10|M4 14h4v4H4z|M10 16h10",
    decision: "M6 3v6a6 6 0 0 0 6 6h0a6 6 0 0 1 6 6|M18 3v6a6 6 0 0 1-6 6|M3 6l3-3 3 3|M15 6l3-3 3 3",
    quiz: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M8 12l3 3 5-6",
    question: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M8 12l3 3 5-6",
    cloze: "M4 8h5|M15 8h5|M4 16h16|M10 8h4",
    order: "M8 4v16|M4 8l4-4 4 4|M16 20V4|M12 16l4 4 4-4",
    conversacion: "M3.5 5.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v3.5a2 2 0 0 1-2 2H8.5l-3 2.5V11a2 2 0 0 1-2-2z|M17.5 9h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2v2.8L15.2 17h-3.7a2 2 0 0 1-1.9-1.4",
    rosco: "M12 2.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z|M18.7 5.3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z|M20 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z|M17.2 18.2a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z|M10.5 20a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z|M3.8 17.2a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z|M1 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z|M3.8 6.8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z|M10 10h4v4h-4z",
    concurso: "M6 20h12|M8 16h8|M10 12h4|M12 4v4|M9.5 6.5L12 4l2.5 2.5",
    desliza: "M8 5h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z|M2 12h2|M20 12h2|M2.5 10.5L1 12l1.5 1.5|M21.5 10.5L23 12l-1.5 1.5",
    match: "M5 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z|M5 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z|M19 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z|M19 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z|M7 7l10 10|M7 17L17 7"
  };

  function it(id, es, en, d, den, w, kw, modes) { return { id: id, es: es, en: en, d: d, den: den, w: w, kw: kw || "", modes: modes || null }; }
  var EL_CATS = [
    { id: "texto", es: "Texto", en: "Text", items: [
      it("text", "Texto", "Text", "Título y párrafo, con estilos a un clic.", "Title and paragraph, with one-click styles.", "cf", "parrafo titulo cita aviso destacado paragraph heading quote callout"),
      it("imagetext", "Imagen y texto", "Image and text", "Una imagen con su título y su texto.", "A picture with its title and text.", "c", "foto picture photo"),
      it("card", "Tarjeta que gira", "Flip card", "Delante, una idea o pregunta; detrás, la respuesta.", "An idea or question on the front; the answer on the back.", "c", "voltear flip tarjetas cards"),
      it("link", "Enlace", "Link", "Un botón que abre una web.", "A button that opens a website.", "c", "url web boton button"),
      it("shape", "Forma", "Shape", "Un rectángulo o una elipse, con texto si quieres.", "A rectangle or an ellipse, with text if you like.", "f", "rectangulo elipse circulo rectangle ellipse circle",
        [["rect", "Rectángulo", "Rectangle"], ["round", "Redondeado", "Rounded"], ["ellipse", "Elipse", "Ellipse"]])
    ] },
    { id: "multimedia", es: "Multimedia", en: "Multimedia", items: [
      it("image", "Imagen", "Image", "Una foto o una ilustración, con su texto alternativo.", "A photo or an illustration, with its alt text.", "cf", "foto ilustracion picture photo illustration banco"),
      it("video", "Vídeo", "Video", "Un archivo de vídeo o un enlace de YouTube o Vimeo.", "A video file or a YouTube or Vimeo link.", "cf", "youtube vimeo pelicula movie"),
      it("audio", "Audio", "Audio", "Un pódcast o una locución, con su transcripción.", "A podcast or a voice-over, with its transcript.", "c", "podcast sonido sound mp3 voz voice"),
      it("file", "Descargar archivo", "Download file", "Un documento que el alumno se lleva (PDF, Word…).", "A document the learner can take away (PDF, Word…).", "c", "documento pdf word descarga document download")
    ] },
    { id: "interactivos", es: "Interactivos", en: "Interactive", items: [
      it("hotspots", "Zonas sensibles", "Hotspots", "Puntos en una imagen que se abren al pulsarlos.", "Points on a picture that open when clicked.", "c", "puntos imagen hotspots points"),
      it("infographic", "Infografía", "Infographic", "Paneles, pirámide, ciclo, línea de tiempo o camino.", "Panels, pyramid, cycle, timeline or path.", "c", "piramide ciclo linea tiempo camino paneles pyramid cycle timeline path"),
      it("steps", "Pasos", "Steps", "Un proceso paso a paso que se va abriendo.", "A step-by-step process that opens as you go.", "c", "proceso pasos process"),
      it("conversacion", "Conversación", "Conversation", "Dos personas hablan en una foto y el alumno elige qué decir.", "Two people talk in a photo and the learner chooses what to say.", "s", "conversacion dialogo bocadillo personaje cliente escenario decision dialogue speech bubble scenario branching"),
      it("decision", "Decisión", "Decision", "Cada opción lleva a su respuesta.", "Each option leads to its own answer.", "c", "caso ramas escenario case branches scenario")
    ] },
    { id: "evaluacion", es: "Preguntas y ejercicios", en: "Questions and exercises", items: [
      it("question", "Pregunta", "Question", "Una o varias respuestas, o verdadero/falso, en su propia diapositiva.", "One or several answers, or true/false, on its own slide.", "s", "test quiz pregunta examen evaluacion verdadero falso exam true false",
        [["single", "Una respuesta", "One answer"], ["multiple", "Varias", "Several"], ["truefalse", "Verdadero / falso", "True / false"]]),
      it("quiz", "Pregunta en la celda", "Question in the cell", "Una respuesta correcta, junto a otros elementos.", "One correct answer, next to other elements.", "c", "test quiz pregunta celda cell"),
      it("cloze", "Huecos", "Blanks", "Arrastrar, elegir de una lista o escribir las palabras que faltan.", "Drag, pick from a list or type the missing words.", "s", "huecos rellenar completar cloze blanks fill palabras words",
        [["drag", "Arrastrar", "Drag"], ["select", "Elegir", "Choose"], ["write", "Escribir", "Type"]]),
      it("order", "Ordenar", "Put in order", "Poner pasos o elementos en el orden correcto.", "Put steps or items in the right order.", "s", "orden secuencia order sequence sort"),
      it("match", "Relacionar", "Match", "Unir cada concepto con su pareja, con líneas o arrastrando a la caja.", "Join each concept with its pair, with lines or by dragging into the box.", "s", "parejas unir pairs connect",
        [["lines", "Con líneas", "With lines"], ["box", "A la caja", "Into the box"]])
    ] },
    { id: "juegos", es: "Juegos", en: "Games", items: [
      it("rosco", "Rosco de palabras", "Word wheel", "Una definición por letra: el alumno escribe la palabra.", "One definition per letter: the learner types the word.", "s", "rosco pasapalabra letras palabras abecedario word wheel letters alphabet juego game"),
      it("concurso", "Concurso por niveles", "Quiz show", "Preguntas de fácil a difícil, con puntos y comodines.", "Questions from easy to hard, with points and lifelines.", "s", "concurso trivial niveles comodines millonario quiz show levels lifelines juego game"),
      it("desliza", "Desliza", "Swipe", "Una frase por tarjeta: el alumno la manda a un lado o al otro.", "One statement per card: the learner sends it to one side or the other.", "s", "desliza tarjetas verdadero falso si no clasificar deslizar swipe cards true false yes no sort tinder juego game")
    ] }
  ];
  var KINDS = { text: 1, imagetext: 1, card: 1, link: 1, image: 1, video: 1, audio: 1, file: 1, hotspots: 1, infographic: 1, steps: 1, decision: 1, quiz: 1 };
  var FREE = { text: 1, shape: 1, image: 1, video: 1 };
  var SLIDE_Q = { question: 1, cloze: 1, order: 1, match: 1 };
  var SLIDE_G = { rosco: 1, concurso: 1, desliza: 1 };
  var MODES = {}; EL_CATS.forEach(function (c) { c.items.forEach(function (x) { if (x.modes) { MODES[x.id] = x.modes.map(function (m) { return m[0]; }); } }); });
  var PRE_CATS = [];

  function norm(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9ñ%]+/g, " ").trim(); }
  function matches(hay, q) { var ws = q.split(" ").filter(Boolean); return ws.length > 0 && ws.every(function (w) { return hay.indexOf(w) >= 0; }); }
  var MAXQ = 80;

  function T(es, en) { return EN ? en : OTRO() ? window.CuriI18n.t(es) : es; }
  function OTRO() { var I = window.CuriI18n; return !!(I && I.lang !== "es" && I.lang !== "en" && I.t); }
  function TR(a) { return OTRO() ? a.map(function (s) { return s ? window.CuriI18n.t(s) : ""; }) : []; }
  var W = {};

  function make(o) {
    var w = { o: o, dlg: $(o.dlg), q: $(o.q), nav: $(o.nav), panel: $(o.panel), status: $(o.status), cur: null, opener: null, done: false, token: 0, io: null, ctx: null };
    w.dlg.addEventListener("close", function () {
      w.token++;
      if (w.io) { w.io.disconnect(); w.io = null; }
      w.panel.textContent = "";
      var op = w.opener;
      if (!w.done && op) {
        var back = function () { var o = typeof op === "function" ? op() : op; if (o && document.contains(o)) { o.focus(); } };
        back();
        setTimeout(function () { var a = document.activeElement; if (!a || a === document.body) { back(); } }, 60);
      }
      w.done = false;
    });
    w.dlg.addEventListener("click", function (e) { if (e.target === w.dlg) { var r = w.dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { w.dlg.close(); } } });
    $(o.close).addEventListener("click", function () { w.dlg.close(); });
    var timer = 0;
    w.q.setAttribute("maxlength", String(MAXQ));
    w.q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { search(w, true); }, 200); });
    w.q.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && w.q.value) { e.preventDefault(); e.stopPropagation(); w.q.value = ""; search(w, true); }
      else if (e.key === "ArrowDown" || (e.key === "Enter" && w.q.value.trim())) { var f = cells(w)[0]; if (f) { e.preventDefault(); rove(w, f); f.focus(); } }
    });
    w.nav.addEventListener("keydown", function (e) { navKey(w, e); });
    w.dlg.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey) {
        var fs = [].filter.call(w.dlg.querySelectorAll("button, input, [tabindex]"), function (x) { return x.tabIndex >= 0 && !x.disabled && x.getClientRects().length && getComputedStyle(x).visibility !== "hidden"; });
        if (fs.length) {
          var first = fs[0], last = fs[fs.length - 1], a = document.activeElement;
          if (!e.shiftKey && (a === last || !w.dlg.contains(a))) { e.preventDefault(); first.focus(); }
          else if (e.shiftKey && (a === first || !w.dlg.contains(a))) { e.preventDefault(); last.focus(); }
        }
      }
      if (o.el && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === "v" && e.target !== w.q && w.ctx && w.ctx.cell != null && clipOk()) { e.preventDefault(); paste(w); }
    });
    return w;
  }

  var START = [["texto-foto", "Una idea y su imagen."], ["seis-pasos", "Un proceso, paso a paso."], ["pregunta-blanco", "De repaso o con nota."], ["conversacion", "El alumno elige qué decir."],
    ["tarjetas", "Pregunta delante, respuesta detrás."], ["juego-rosco", "Una definición por letra."], ["resumen", "Lo que hay que recordar."], ["video", "Tu vídeo, con subtítulos."]];
  var LS_LAST = "lienzoo-ultimas-diapositivas", MAX_LAST = 4;
  function lastIds() {
    var v = null; try { v = JSON.parse(window.localStorage.getItem(LS_LAST) || "[]"); } catch (e) { v = null; }
    return Array.isArray(v) ? v.filter(function (id, i) { return typeof id === "string" && v.indexOf(id) === i && !!G().find(id); }).slice(0, MAX_LAST) : [];
  }
  function remember(id) {
    if (!G().find(id)) { return; }
    var l = lastIds().filter(function (x) { return x !== id; }); l.unshift(id);
    try { window.localStorage.setItem(LS_LAST, JSON.stringify(l.slice(0, MAX_LAST))); } catch (e) {  }
  }
  function startList() { return START.map(function (r) { var f = G().find(r[0]); return f ? Object.assign({}, f.x, { d: r[1], den: "" }) : null; }).filter(Boolean); }
  function startPanel(w) {
    var ids = lastIds();
    if (ids.length) {
      w.panel.appendChild(h("h3", { class: "aw-sub aw-start-h", id: "gal-last-h", text: "Tus últimas" }));
      var row = h("div", { class: "aw-lasts", role: "group", "aria-labelledby": "gal-last-h" });
      ids.forEach(function (id) {
        var x = G().find(id).x, b = h("button", { type: "button", class: "aw-cell aw-last", "data-design": id, tabindex: "-1", text: x.es });
        b.addEventListener("click", function () { pickDesign(w, x); });
        b.addEventListener("keydown", function (e) { gridKey(w, e); });
        b.addEventListener("focus", function () { rove(w, b); });
        row.appendChild(b);
      });
      w.panel.appendChild(row);
    }
    w.panel.appendChild(h("h3", { class: "aw-sub aw-start-h", id: "gal-rec-h", text: "Recomendadas para empezar" }));
    var g = designGrid(w, startList(), "empezar", "Recomendadas para empezar");
    g.removeAttribute("aria-label"); g.setAttribute("aria-labelledby", "gal-rec-h"); g.classList.add("aw-rec");
    w.panel.appendChild(g);
  }

  function cats(w) {
    var out = [];
    if (w.o.el) {
      if (PRE_CATS.length) { out.push({ head: "Diapositivas prediseñadas", hic: IC.slides, id: "pre" }); }
      PRE_CATS.forEach(function (id) { var c = G().CATS.filter(function (x) { return x.id === id; })[0]; if (c) { out.push({ id: "p-" + c.id, es: c.es, kind: "design", cat: c, n: c.list().length }); } });
      out.push({ head: "Elementos básicos", hic: IC.grid, id: "basic" });
      EL_CATS.forEach(function (c) { out.push({ id: c.id, es: c.es, kind: "el", cat: c, n: elItems(w, c).length }); });
    } else {
      out.push({ id: "empezar", es: "Para empezar", kind: "start" });
      G().CATS.forEach(function (c) { if (c.id !== "blanco") { out.push({ id: c.id, es: c.es, kind: "design", cat: c }); } });
      G().CATS.forEach(function (c) { if (c.id === "blanco") { out.push({ sep: true, id: "sep" }); out.push({ id: c.id, es: c.es, kind: "design", cat: c }); } });
    }
    return out;
  }
  function elItems(w, c) {
    var where = w.ctx && w.ctx.free ? "f" : "c";
    return c.items.filter(function (x) { return x.w.indexOf(where) >= 0 || x.w.indexOf("s") >= 0; });
  }
  function navBtns(w) { return [].slice.call(w.nav.querySelectorAll(".aw-cat")); }
  function buildNav(w) {
    w.nav.textContent = "";
    var grp = null;
    cats(w).forEach(function (c) {
      if (c.sep) { (grp || w.nav).appendChild(h("div", { class: "aw-sep", "aria-hidden": "true" })); return; }
      if (c.head) {
        var hid = w.o.pre + "-g-" + c.id;
        w.nav.appendChild(h("p", { class: "aw-head", id: hid }, [svg(c.hic, 18), h("span", { text: c.head })]));
        grp = h("div", { role: "group", "aria-labelledby": hid, class: "aw-grp" });
        w.nav.appendChild(grp);
        return;
      }
      var b = h("button", { type: "button", class: "aw-cat", id: w.o.pre + "-t-" + c.id, "data-cat": c.id, tabindex: "-1" }, [h("span", { class: "aw-cn", text: c.es })].concat(c.n != null ? [h("span", { class: "aw-num", text: String(c.n) })] : []));
      if (c.n === 0) { b.setAttribute("aria-disabled", "true"); }
      b.addEventListener("click", function () { if (c.n === 0) { return; } show(w, c.id, true); });
      (grp || w.nav).appendChild(b);
    });
  }
  function navKey(w, e) {
    var bs = navBtns(w).filter(function (b) { return b.getAttribute("aria-disabled") !== "true"; }), k = bs.indexOf(e.target), to = null;
    if (k < 0) { return; }
    var horiz = getComputedStyle(w.nav).flexDirection === "row";
    if (e.key === (horiz ? "ArrowRight" : "ArrowDown")) { to = Math.min(bs.length - 1, k + 1); }
    else if (e.key === (horiz ? "ArrowLeft" : "ArrowUp")) { to = Math.max(0, k - 1); }
    else if (e.key === "Home") { to = 0; } else if (e.key === "End") { to = bs.length - 1; }
    if (to == null) { return; }
    e.preventDefault();
    var b = bs[to]; show(w, b.getAttribute("data-cat"), false); b.focus();
  }
  function markNav(w, id) {
    navBtns(w).forEach(function (b) {
      var on = b.getAttribute("data-cat") === id;
      if (on) { b.setAttribute("aria-current", "true"); } else { b.removeAttribute("aria-current"); }
    });
    var cur = navBtns(w).filter(function (b) { return b.getAttribute("data-cat") === id; })[0] || navBtns(w).filter(function (b) { return b.getAttribute("aria-disabled") !== "true"; })[0];
    navBtns(w).forEach(function (b) { b.tabIndex = b === cur ? 0 : -1; });
    if (cur) {
      var nr = w.nav.getBoundingClientRect(), ar = cur.getBoundingClientRect();
      if (ar.top < nr.top) { w.nav.scrollTop -= nr.top - ar.top + 4; } else if (ar.bottom > nr.bottom) { w.nav.scrollTop += ar.bottom - nr.bottom + 4; }
      if (ar.left < nr.left) { w.nav.scrollLeft -= nr.left - ar.left + 8; } else if (ar.right > nr.right) { w.nav.scrollLeft += ar.right - nr.right + 8; }
    }
  }

  function cells(w) { return [].slice.call(w.panel.querySelectorAll(".aw-cell")); }
  function rove(w, b) { cells(w).forEach(function (o) { o.tabIndex = o === b ? 0 : -1; }); }
  function reset(w) {
    w.token++;
    if (w.io) { w.io.disconnect(); w.io = null; }
    w.panel.textContent = "";
    w.thumbs = [];
  }
  function crumb(parts) {
    return h("p", { class: "aw-crumb" }, parts.length > 1 ? [h("span", { text: parts[0] }), document.createTextNode(" / "), h("span", { class: "aw-crumb-cur", text: parts[1] })] : [h("span", { class: "aw-crumb-cur", text: parts[0] })]);
  }
  function show(w, id, focus) {
    var c = cats(w).filter(function (x) { return x.id === id && !x.head && !x.sep; })[0];
    if (!c || c.n === 0) { c = cats(w).filter(function (x) { return !x.head && !x.sep && x.n !== 0; })[0]; }
    w.cur = c.id; w.o.last = c.id;
    if (w.q.value) { w.q.value = ""; }
    reset(w);
    markNav(w, c.id);
    var list0 = c.kind === "el" ? elItems(w, c.cat) : null;
    if (w.o.el) { notice(w, list0, c.kind === "design"); }
    var title = w.o.el ? [c.kind === "design" ? "Diapositivas prediseñadas" : "Elementos básicos", c.es] : [c.es];
    if (c.kind !== "start") { w.panel.appendChild(crumb(title)); }
    if (c.kind === "start") { startPanel(w); }
    else if (c.kind === "design") {
      if (w.o.el) { w.panel.appendChild(h("p", { class: "aw-note", text: "Se añade como diapositiva nueva, detrás de esta." })); }
      w.panel.appendChild(designGrid(w, c.cat.list(), c.cat.id, c.es));
    } else {
      var list = elItems(w, c.cat);
      w.panel.appendChild(elGrid(w, list, c.es));
    }
    foot(w);
    paintThumbs(w);
    var first = cells(w)[0], lay = w.panel.querySelector(".aw-lay");
    if (first) { rove(w, first); }
    if (focus) { if (lay && focus === "open") { lay.focus({ preventScroll: true }); } else if (first) { first.focus({ preventScroll: true }); } }
    w.panel.scrollTop = 0;
  }
  function foot(w) {
    var t = w.o.el
      ? (w.ctx && w.ctx.free ? "En el lienzo libre se añaden texto, forma, imagen y vídeo; lo demás va en una diapositiva con maqueta. " : "") + "El cuestionario inicial y el final no están aquí: se activan en la lista de diapositivas, como la portada."
      : "El cuestionario inicial y el final no están aquí: se activan en la lista de diapositivas, como la portada.";
    w.panel.appendChild(h("p", { class: "aw-foot" }, [svg(IC.info, 18), h("span", { text: t })]));
  }

  function designGrid(w, list, catId, label, syn) {
    var p = P(), ratio = p.size.w + " / " + p.size.h;
    var g = h("div", { class: "aw-grid aw-thumbs", role: "group", "aria-label": label });
    list.forEach(function (x) {
      var cv = h("canvas", { class: "gal-cv", "aria-hidden": "true" }); cv.style.aspectRatio = ratio;
      var did = w.o.pre + "-d-" + x.id;
      var b = h("button", { type: "button", class: "aw-cell gal-item" + (catId === "blanco" ? " aw-blank" : ""), "data-design": x.id, "data-cat": catId, "aria-label": x.es + (x.id === "historia" ? ". Nuevo" : ""), "aria-describedby": x.d ? did : null, tabindex: "-1" }, [
        h("span", { class: "aw-cv" }, [cv, x.id === "historia" ? h("span", { class: "aw-nuevo", "aria-hidden": "true", text: "Nuevo" }) : null, x.id === "libre" ? h("span", { class: "aw-plus", "aria-hidden": "true", text: "+" }) : null]), h("strong", { class: "aw-name", "aria-hidden": "true", text: x.es }), syn && x.syn ? h("span", { class: "aw-syn", "aria-hidden": "true", text: x.syn }) : null, x.d ? h("span", { class: "aw-desc", id: did, text: x.d }) : null]);
      b.addEventListener("click", function () { pickDesign(w, x); });
      b.addEventListener("keydown", function (e) { gridKey(w, e); });
      b.addEventListener("focus", function () { rove(w, b); });
      g.appendChild(b);
      w.thumbs.push({ x: x, cv: cv, b: b, empty: catId === "blanco" });
    });
    return g;
  }
  function elGrid(w, list, label) {
    var g = h("div", { class: "aw-grid aw-els", role: "group", "aria-label": label });
    list.forEach(function (x) { g.appendChild(elCard(w, x)); });
    return g;
  }
  function blockOf(w, x) {
    if (x.id === "decision" && w.ctx && w.ctx.cell != null && CS.Branches) { return CS.Branches.cellBlock(E().cur, w.ctx.cell) || ""; }
    if (x.w.indexOf("s") < 0 && w.ctx && w.ctx.full) { return w.panel.querySelector(".aw-lay") ? FULL : FULL0; }
    return "";
  }
  var FULL = "La maqueta está llena: elige arriba una maqueta con más celdas.", FULL0 = "La maqueta está llena: añade una diapositiva nueva o quita un elemento.";
  function elCard(w, x) {
    var id = w.o.pre + "-e-" + x.id, why = blockOf(w, x);
    var nm = h("strong", { class: "aw-name", id: id + "-n", text: x.es });
    var ds = h("span", { class: "aw-desc", id: id + "-d", text: x.d });
    var bd = x.modes ? h("span", { class: "aw-badge", id: id + "-b", text: x.modes.length + " modos" }) : null;
    var wy = why ? h("span", { class: "aw-why", id: id + "-w", text: why }) : null;
    var b = h("button", { type: "button", class: "aw-cell aw-main", "data-kind": x.id, tabindex: "-1", "aria-labelledby": id + "-n",
      "aria-describedby": [id + "-d", bd ? id + "-b" : "", wy ? id + "-w" : ""].filter(Boolean).join(" "), "aria-disabled": why ? "true" : null }, [
      h("span", { class: "aw-ic", "aria-hidden": "true" }, [svg(IC[x.id] || IC.text)]),
      h("span", { class: "aw-txt" }, [nm, ds, wy]), bd]);
    var card = h("div", { class: "aw-card" + (x.modes ? " has-modes" : "") + (why ? " off" : ""), "data-item": x.id }, [b]);
    b.addEventListener("click", function () { if (why) { say(w, why); var l = w.panel.querySelector(".aw-lay"); if (why === FULL && l) { l.focus(); } return; } insert(w, x, x.modes ? x.modes[0][0] : null); });
    b.addEventListener("keydown", function (e) { gridKey(w, e); });
    b.addEventListener("focus", function () { rove(w, b); select(w, card); });
    card.addEventListener("pointerenter", function () { select(w, card); });
    if (x.modes && !why) {
      var mg = h("div", { class: "aw-modes", role: "group", "aria-label": "Modos de " + x.es });
      x.modes.forEach(function (m, i) {
        var mb = h("button", { type: "button", class: "aw-mode" + (i === 0 ? " first" : ""), "data-mode": m[0], text: m[1] });
        mb.addEventListener("click", function () { insert(w, x, m[0]); });
        mb.addEventListener("keydown", function (e) {
          var ms = [].slice.call(mg.children), k = ms.indexOf(mb), to = e.key === "ArrowRight" ? k + 1 : e.key === "ArrowLeft" ? k - 1 : null;
          if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); b.focus(); return; }
          if (to == null) { return; }
          e.preventDefault(); ms[(to + ms.length) % ms.length].focus();
        });
        mg.appendChild(mb);
      });
      card.appendChild(mg);
    }
    return card;
  }
  function select(w, card) { [].forEach.call(w.panel.querySelectorAll(".aw-card.sel"), function (c) { if (c !== card) { c.classList.remove("sel"); } }); card.classList.add("sel"); }

  function paintThumbs(w) {
    var tk = w.token, list = w.thumbs || [];
    if (!list.length) { return; }
    var alive = function () { return tk === w.token && w.dlg.open; };
    var byCv = new Map(list.map(function (t) { return [t.cv, t]; }));
    if ("IntersectionObserver" in window) {
      w.io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { w.io.unobserve(en.target); var t = byCv.get(en.target); if (t) { G().paint(t, alive); } } }); }, { root: w.panel, rootMargin: "300px 0px" });
      list.forEach(function (t) { w.io.observe(t.cv); });
    } else { list.forEach(function (t) { G().paint(t, alive); }); }
  }

  function gridKey(w, e) {
    if (e.target !== e.currentTarget) { return; }
    var bs = cells(w), k = bs.indexOf(e.currentTarget), to = null;
    if (e.key === "ArrowRight") { to = Math.min(bs.length - 1, k + 1); }
    else if (e.key === "ArrowLeft") { to = Math.max(0, k - 1); }
    else if (e.key === "Home") { to = 0; } else if (e.key === "End") { to = bs.length - 1; }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var down = e.key === "ArrowDown", r = bs[k].getBoundingClientRect(), cx = r.left + r.width / 2, best = null, bestRow = null;
      bs.forEach(function (o, j) {
        if (j === k) { return; }
        var q = o.getBoundingClientRect(), row = q.top;
        if (down ? q.top < r.bottom - 1 : q.bottom > r.top + 1) { return; }
        if (bestRow === null || (down ? row < bestRow - 1 : row > bestRow + 1)) { bestRow = row; best = j; }
        else if (Math.abs(row - bestRow) <= 1) { var bq = bs[best].getBoundingClientRect(); if (Math.abs(q.left + q.width / 2 - cx) < Math.abs(bq.left + bq.width / 2 - cx)) { best = j; } }
      });
      if (best === null && !down && w.q) { e.preventDefault(); w.q.focus(); return; }
      to = best === null ? k : best;
    }
    if (to == null) { return; }
    e.preventDefault();
    var t = bs[to]; rove(w, t); t.focus({ preventScroll: true });
    var pr = w.panel.getBoundingClientRect(), tr = t.getBoundingClientRect();
    if (tr.top < pr.top + 8) { w.panel.scrollTop -= pr.top + 8 - tr.top + 40; } else if (tr.bottom > pr.bottom - 8) { w.panel.scrollTop += tr.bottom - pr.bottom + 8; }
  }

  function say(w, msg) { w.status.textContent = ""; setTimeout(function () { w.status.textContent = msg; }, 30); }
  function hayDesign(x, c) { return norm([x.es, x.en, x.d, x.den, x.kw || "", c.es, c.en].concat(TR([x.es, x.d, c.es, x.syn || ""])).join(" ")); }
  function hayEl(x, c) { return norm([x.es, x.en, x.d, x.den, x.kw, c.es, c.en].concat((x.modes || []).map(function (m) { return m[1] + " " + m[2]; })).concat(TR([x.es, x.d, c.es].concat((x.modes || []).map(function (m) { return m[1]; })))).join(" ")); }
  function search(w, announce) {
    var raw = String(w.q.value || "").slice(0, MAXQ), q = norm(raw);
    if (!q) { show(w, w.cur || w.o.last, false); if (announce) { say(w, "Se ven otra vez las categorías."); } return; }
    reset(w);
    markNav(w, null);
    navBtns(w).forEach(function (b) { b.removeAttribute("aria-current"); });
    if (w.o.el) { notice(w); }
    var des = [], els = [], seen = {};
    var dcats = w.o.el ? G().CATS.filter(function (c) { return PRE_CATS.indexOf(c.id) >= 0; }) : G().CATS;
    dcats.forEach(function (c) { c.list().forEach(function (x) { if (!seen[x.id] && matches(hayDesign(x, c), q)) { seen[x.id] = 1; des.push({ x: x, c: c }); } }); });
    if (w.o.el) { EL_CATS.forEach(function (c) { elItems(w, c).forEach(function (x) { if (matches(hayEl(x, c), q)) { els.push(x); } }); }); }
    function first(a, x0) { return a.map(function (y, i) { var x = x0(y), t = norm([x.es, x.en].concat(TR([x.es])).join(" ")); return { y: y, k: matches(t, q) ? 0 : 1, i: i }; }).sort(function (m, o) { return m.k - o.k || m.i - o.i; }).map(function (m) { return m.y; }); }
    des = first(des, function (d) { return d.x; }); els = first(els, function (x) { return x; });
    var n = des.length + els.length;
    w.panel.appendChild(h("p", { class: "aw-crumb" }, [h("span", { class: "aw-crumb-cur", text: "Resultados para" }), document.createTextNode(" "), h("span", { class: "aw-qt", text: raw.trim() })]));
    if (!n) {
      var sug = h("div", { class: "aw-sug", role: "group", "aria-label": "Sugerencias" });
      (w.o.el ? [["texto", "text"], ["vídeo", "video"], ["pregunta", "question"], ["huecos", "blanks"]] : [["portada", "cover"], ["pasos", "steps"], ["pregunta", "question"], ["vídeo", "video"]]).forEach(function (s) {
        var b = h("button", { type: "button", class: "aw-chip", text: T(s[0], s[1]) });
        b.addEventListener("click", function () { w.q.value = T(s[0], s[1]); search(w, true); w.q.focus(); });
        sug.appendChild(b);
      });
      var clr = h("button", { type: "button", class: "aw-chip aw-clear", text: "Ver todas las categorías" });
      clr.addEventListener("click", function () { w.q.value = ""; show(w, w.cur || w.o.last, true); say(w, "Se ven otra vez las categorías."); });
      w.panel.appendChild(h("div", { class: "aw-empty" }, [
        h("p", { class: "aw-empty-t", text: "No hay nada que se llame así." }),
        h("p", { text: "Prueba con otra palabra o elige una categoría de la izquierda. Por ejemplo:" }), sug, clr]));
      if (announce) { say(w, "Sin resultados para «\u2068" + raw.trim() + "\u2069». Prueba con otra palabra o elige una categoría."); }
      foot(w);
      return;
    }
    if (w.o.el && des.length) { w.panel.appendChild(h("h3", { class: "aw-sub", text: "Diapositivas prediseñadas" })); }
    if (des.length) {
      var g = h("div", { class: "aw-grid aw-thumbs", role: "group", "aria-label": w.o.el ? "Diapositivas prediseñadas" : "Resultados" });
      des.forEach(function (d) { var one = designGrid(w, [d.x], d.c.id, "", true); g.appendChild(one.firstChild); });
      w.panel.appendChild(g);
    }
    if (els.length) {
      w.panel.appendChild(h("h3", { class: "aw-sub", text: "Elementos básicos" }));
      w.panel.appendChild(elGrid(w, els, "Elementos básicos"));
    }
    foot(w);
    paintThumbs(w);
    var first = cells(w)[0]; if (first) { rove(w, first); }
    if (announce) { say(w, n === 1 ? "1 resultado." : n + " resultados."); }
  }

  function clipOk() { var L = LE(); return !!(L && L.clip && L.clip.session === E().session); }
  function notice(w, list, design) {
    var c = w.ctx; if (!c) { return; }
    var box, own = list && list.some(function (x) { return x.w === "s"; }), here = !list || list.some(function (x) { return x.w !== "s"; });
    if (design && !c.full) { return; }
    if (c.full) {
      var s = E().project.slides[E().cur], n = CS.layout(s.layout).n;
      var more = CS.LAYOUTS.filter(function (l) { return l.n === n + 1; }).slice(0, 4);
      if (!more.length) { more = CS.LAYOUTS.filter(function (l) { return l.n > n; }).slice(0, 4); }
      var row = h("div", { class: "aw-lays", role: "group", "aria-label": "Maquetas con más celdas" });
      more.forEach(function (l) {
        var b = h("button", { type: "button", class: "aw-lay", "data-layout": l.id }, [LE().layoutIcon(l.id), h("span", { text: l.name })]);
        b.addEventListener("click", function () { grow(w, l.id); });
        row.appendChild(b);
      });
      box = h("div", { class: "aw-notice warn", id: w.o.pre + "-full" }, [h("p", { text: more.length ? "Esta maqueta está llena. Para añadir un elemento, cámbiala por una con más celdas (lo que ya hay se queda):" : "Esta maqueta está llena y no hay otra con más celdas. Añade una diapositiva nueva o quita un elemento." }), more.length ? row : null]);
    } else if (c.cell != null) {
      var kids = [h("p", { text: !here ? "Las preguntas y los ejercicios ocupan su propia diapositiva: se añaden detrás de esta." : own ? "«Pregunta en la celda» entra en la celda " + (c.cell + 1) + "; lo demás ocupa su propia diapositiva, detrás de esta." : c.grown ? "Maqueta cambiada. El elemento entra en la celda " + (c.cell + 1) + "." : "El elemento entra en la celda " + (c.cell + 1) + " de esta diapositiva." })];
      if (clipOk()) {
        var pb = h("button", { type: "button", class: "aw-chip", id: "ae-paste", title: "Ctrl+V", text: "Pegar: " + LE().clip.label.slice(0, 50) });
        pb.addEventListener("click", function () { paste(w); });
        kids.push(pb);
      }
      box = h("div", { class: "aw-notice" + (kids.length > 1 ? "" : " line") }, kids);
    } else if (c.free) {
      box = h("div", { class: "aw-notice line" }, [h("p", { text: !here ? "Las preguntas y los ejercicios ocupan su propia diapositiva: se añaden detrás de esta." : "El elemento entra en el centro del lienzo libre; luego lo mueves donde quieras." })]);
    }
    if (box) { w.panel.appendChild(box); }
  }
  function grow(w, id) {
    var s = E().project.slides[E().cur];
    LE().applyLayout(id);
    if (s.layout !== id) { return; }
    var i = s.cells.findIndex(function (e) { return !e; });
    w.ctx = { cell: i, grown: true };
    buildNav(w);
    show(w, w.cur, false);
    say(w, "Maqueta cambiada: " + CS.layout(id).name + ". El elemento entra en la celda " + (i + 1) + ".");
    var f = cells(w)[0]; if (f) { f.focus(); }
  }
  function paste(w) {
    var i = w.ctx.cell;
    w.done = true; w.dlg.close();
    LE().paste(i, false);
  }

  function pickDesign(w, x) {
    if (!G().find(x.id)) { return; }
    if (!w.o.el) { remember(x.id); }
    w.done = true; w.dlg.close();
    G().pick(x);
  }
  function insert(w, x, mode) {
    if (!x || !(KINDS[x.id] || FREE[x.id] || SLIDE_Q[x.id] || SLIDE_G[x.id] || x.id === "conversacion")) { return; }
    if (mode != null && !(MODES[x.id] && MODES[x.id].indexOf(mode) >= 0)) { return; }
    var ed = E(), c = w.ctx || {}, lang = ed.project.lang;
    if (x.id === "conversacion") { w.done = true; w.dlg.close(); CS.Conversa.nueva(document.activeElement, { replaceEmpty: c.cell != null }); return; }
    if (SLIDE_G[x.id]) {
      w.done = true; w.dlg.close();
      ed.addSlide("game", CS.Juegos.make(x.id, lang), { replaceEmpty: c.cell != null });
      ed.announce("Juego «" + CS.Juegos.NAMES[x.id] + "» añadido en una diapositiva nueva.");
      return;
    }
    if (SLIDE_Q[x.id]) {
      var qt = x.id === "question" ? mode || "single" : x.id, q = CS.newQuestion(qt, lang);
      if ((x.id === "cloze" || x.id === "match") && mode) { q.mode = mode; }
      w.done = true; w.dlg.close();
      ed.addSlide(qt, q, { replaceEmpty: c.cell != null });
      ed.announce(x.id === "question" ? "Pregunta añadida en una diapositiva nueva." : "Ejercicio «" + CS.Ex.NAMES[x.id] + "» añadido en una diapositiva nueva.");
      return;
    }
    if (c.free) {
      if (!FREE[x.id]) { return; }
      w.done = true; w.dlg.close();
      if (x.id === "text") {
        var el = CS.newText(ed.project), W0 = ed.project.size.w, H0 = ed.project.size.h;
        el.x = Math.round((W0 - el.w) / 2); el.y = Math.round((H0 - el.h) / 2);
        ed.addElement(el);
        if (ed.elOps && ed.project.slides[ed.cur].elements.indexOf(el) >= 0) { ed.elOps.edit(el); }
      } else if (x.id === "shape") { ed.addElement(CS.newShape(ed.project, mode || "rect")); }
      else if (x.id === "image") { CS.App.pickImage(null); }
      else if (x.id === "video") { CS.App.openVideo(null); }
      return;
    }
    if (c.cell == null || !KINDS[x.id]) { return; }
    var s = ed.project.slides[ed.cur];
    if (!s || s.type !== "layout" || c.cell < 0 || c.cell >= s.cells.length || s.cells[c.cell]) { say(w, "Esa celda ya no está libre."); return; }
    w.done = true; w.dlg.close();
    LE().addToCell(c.cell, x.id);
  }

  function open(w, ctx, from) {
    if (!P()) { return; }
    w.ctx = ctx; w.opener = from || null; w.done = false;
    G().photos();
    buildNav(w);
    w.q.value = ""; w.status.textContent = "";
    if (!w.dlg.open) { w.dlg.showModal(); }
    show(w, w.o.el ? w.o.last : "empezar", "open");
  }
  var A = CS.Anadir = { EL_CATS: EL_CATS, norm: norm, START: START, LS_LAST: LS_LAST };
  function slidesWin() { if (!W.slides) { W.slides = make({ dlg: "dlg-gal", q: "gal-q", nav: "gal-cats", panel: "gal-panel", status: "gal-status", close: "gal-close", pre: "gal", last: "empezar" }); } return W.slides; }
  function elWin() { if (!W.el) { W.el = make({ dlg: "dlg-el", q: "ae-q", nav: "ae-cats", panel: "ae-panel", status: "ae-status", close: "ae-close", pre: "ae", el: true, last: "texto" }); } return W.el; }
  A.openSlides = function (from) { open(slidesWin(), null, from || $("btn-add")); };
  A.openElements = function (ctx, from) {
    var ed = E(), s = ed.project && ed.project.slides[ed.cur];
    if (!s) { return; }
    if (!ctx) {
      if (s.type === "content") { ctx = { free: true }; }
      else if (s.type === "layout") { var i = s.cells.findIndex(function (e) { return !e; }); ctx = i >= 0 ? { cell: i } : { full: true }; }
      else { return; }
    }
    var cellFrom = ctx.cell != null ? function () { return document.querySelector('#overlay [data-cell="' + ctx.cell + '"] .cell-add, #overlay [data-cell="' + ctx.cell + '"] .cell-sel'); } : null;
    var op = from && from !== document.body ? from : null;
    open(elWin(), ctx, op && document.contains(op) && !op.closest("#overlay") ? op : (cellFrom || op));
  };
  A.close = function () { [W.slides, W.el].forEach(function (w) { if (w && w.dlg.open) { w.dlg.close(); } }); };
  A.isOpen = function () { return !!((W.slides && W.slides.dlg.open) || (W.el && W.el.dlg.open)); };
})();
