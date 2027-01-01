(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  function $(id) { return document.getElementById(id); }
  function E() { return CS.Editor; }
  function P() { return CS.Editor && CS.Editor.project; }
  function lgx() { var p = P(); return p ? p.lang : null; }
  function T(es) { return CS.ct(es, lgx()); }

  var PHOTO_TONES = { a: ["#d9d4cb", "#8c8577"], b: ["#cfd9e3", "#56708a"], c: ["#dfe7d5", "#6f8a5a"], d: ["#ead7cf", "#9b6a58"] };
  var photoIds = {}, photoBusy = null;
  function photoBlob(tone) {
    var W = 800, H = 600, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"), t = PHOTO_TONES[tone], g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t[0]); g.addColorStop(1, t[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.arc(W * 0.49, H * 0.42, W * 0.156, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(0,0,0,.15)"; x.beginPath(); x.ellipse(W / 2, H * 1.055, W * 0.344, H * 0.417, 0, Math.PI, 0); x.fill();
    return new Promise(function (res) { c.toBlob(function (b) { c.width = c.height = 0; res(b); }, "image/jpeg", 0.8); });
  }
  function photos() {
    var need = Object.keys(PHOTO_TONES).filter(function (k) { return !(photoIds[k] && CS.assets.has(photoIds[k])); });
    if (!need.length) { return Promise.resolve(photoIds); }
    if (photoBusy) { return photoBusy; }
    photoBusy = Promise.all(need.map(function (k) {
      return photoBlob(k).then(function (b) { return b ? CS.addAsset(b, null, { trusted: true }) : null; }).then(function (id) { if (id) { photoIds[k] = id; } });
    })).then(function () { photoBusy = null; return photoIds; }, function () { photoBusy = null; return photoIds; });
    return photoBusy;
  }
  function photoAlt() { return ""; }

  var L = function () { return T("Texto breve que explica la idea. Sustitúyelo por el tuyo."); };
  function rt(list, k) { return list.map(function (t) { return { k: k, r: [{ t: t }] }; }); }
  function setRt(obj, key, blocks) {
    if (CS.RichEdit && CS.RichEdit.set) { CS.RichEdit.set(obj, key, blocks); }
    else { obj[key] = blocks.map(function (b) { return b.r.map(function (r) { return r.t; }).join(""); }).join("\n"); }
  }
  var X = {
    text: function (o) {
      var e = CS.newCellElement("text", P().lang);
      e.eyebrow = o.kk || ""; e.title = o.t || T("En este curso"); e.body = o.p || T("Una frase que presenta la diapositiva.");
      e.size = o.size || "m"; e.align = o.c ? "center" : "left"; e.valign = o.v || "middle";
      if (o.bg) { e.bgT = o.bg; e.bg = CS.themeToken(o.bg, th()); }
      if (o.white) { e.bg = "#ffffff"; }
      if (o.list) { setRt(e, "body", (o.p ? rt([o.p], "p") : []).concat(rt(o.list, o.ol ? "ol" : "ul"))); }
      if (o.nt) { e.title = ""; }
      if (o.nb) { e.body = ""; }
      if (o.box) { e.box = o.box; if (o.boxc) { e.boxc = o.boxc; } }
      if (o.big) { setRt(e, "title", [{ k: "p", r: [{ t: e.title, s: 96 }] }]); setRt(e, "body", [{ k: "p", r: [{ t: e.body, b: 1, s: 30 }] }]); }
      return e;
    },
    image: function (o, ph) { var e = CS.newCellElement("image", P().lang); e.asset = ph[o.v || "a"] || null; e.alt = photoAlt(); e.dec = true; return e; },
    card: function (o) {
      var e = CS.newCellElement("card", P().lang);
      e.front.title = o.f; e.back.title = o.b; e.back.body = o.bb || ""; if (o.size) { e.front.size = o.size; }
      if (o.bg) { e.bgT = o.bg; e.bg = CS.themeToken(o.bg, th()); }
      return e;
    },
    video: function () { var v = CS.newCellVideo({ source: "file", title: T("Vídeo") }); v.ph = true; return v; },
    audio: function (o) { var a = CS.Medios.newAudio(P().lang); a.title = o.t || T("Título del episodio"); a.ph = true; return a; },
    file: function (o) { var f = CS.Medios.newFile(P().lang); f.name = o.n || T("Nombre del documento"); f.desc = o.d || ""; f.ph = true; return f; },
    link: function (o) { var e = CS.newCellElement("link", P().lang); e.title = o.t; e.body = o.p || ""; e.label = o.l || ""; e.url = ""; return e; },
    quiz: function (o) {
      var e = CS.newCellElement("quiz", P().lang);
      e.prompt = o.q; o.a.forEach(function (t, i) { e.options[i].text = t; e.options[i].correct = i === o.ok; });
      e.fbOk = T("¡Correcto! Explica aquí por qué."); e.fbKo = T("No es la mejor opción. Explica aquí cuál es y por qué.");
      return e;
    },
    decision: function (o) {
      var e = CS.newCellElement("decision", P().lang);
      e.prompt = o.q; e.sub = o.s || ""; o.a.forEach(function (t, i) { e.options[i].text = t; });
      return e;
    },
    info: function (o) {
      var e = CS.newCellElement("infographic", P().lang);
      e.type = o.type; e.title = o.t || "";
      e.items = o.items.map(function (it, i) {
        var x = CS.newInfoItem(it.ic || (i === o.items.length - 1 ? "flag" : "chevron-next")); x.title = it.t; x.body = it.b || "";
        if (o.tones) { x.colorT = "p" + Math.min(3, i); x.color = CS.themeToken(x.colorT, th()); }
        return x;
      });
      return e;
    },
    steps: function (o) {
      var e = CS.newCellElement("steps", P().lang);
      e.eyebrow = o.kk || ""; e.title = o.t || "";
      e.items = o.items.map(function (it, i) { var x = CS.newStepItem(CS.STEP_ICONS[i % CS.STEP_ICONS.length]); x.title = it.t; x.body = it.b; x.dtitle = it.t; x.lead = it.b; x.ex = it.ex; return x; });
      return e;
    },
    hotspots: function (o, ph) {
      var e = CS.newHotspots(); e.asset = ph[o.v || "c"] || null; e.alt = T("Foto de ejemplo con tres puntos que se pueden abrir");
      e.points = o.pts.map(function (q, i) {
        var pt = CS.newPoint(q[0], q[1]); pt.title = T("Punto ") + (i + 1);
        var b = CS.newBlock("text"); b.body = T("Explica qué hay en este punto de la imagen."); pt.blocks = [b];
        return pt;
      });
      return e;
    }
  };
  var TEXTK = { title: 1, body: 1, eyebrow: 1, prompt: 1, sub: 1, text: 1, label: 1, url: 1, alt: 1, dtitle: 1, lead: 1, ex: 1, fbOk: 1, fbKo: 1 };
  function fp(id) { var a = id && CS.assets.get(id); return a ? a.blob.size + "x" + a.w + "x" + a.h : "-"; }
  function collect(o, out, depth) {
    if (!o || typeof o !== "object" || depth > 8) { return; }
    if (Array.isArray(o)) { o.forEach(function (x) { collect(x, out, depth + 1); }); return; }
    Object.keys(o).forEach(function (k) {
      if (k === "id" || k === "ej") { return; }
      var v = o[k];
      if (typeof v === "string") { if (TEXTK[k]) { out.push(k + "=" + v); } else if (k === "asset") { out.push("a=" + fp(v)); } }
      else if (v && typeof v === "object") { collect(v, out, depth + 1); }
    });
  }
  function hash(str) { var h1 = 5381, h2 = 52711; for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c; } return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).slice(0, 16); }
  function sig(el) { var o = []; collect(el, o, 0); o.sort(); return hash(o.join("\u0001")); }
  function bgSig(s) { return "b" + hash(fp(s.bg && s.bg.asset)).slice(0, 15); }
  function lay(layout, cells, ph, bgPhoto) {
    var s = CS.newLayoutSlide(layout);
    cells.forEach(function (c, i) { if (c) { s.cells[i] = X[c[0]](c[1] || {}, ph); s.cells[i].ej = sig(s.cells[i]); } });
    if (bgPhoto) { s.bg = { mode: "own", color: null, asset: ph[bgPhoto] || null, veil: { dark: true, a: 0.55 } }; s.ej = bgSig(s); }
    return s;
  }
  function layIll(layout, cells, ph, fid, mg) {
    var s = lay(layout, cells, ph), f = CS.fondoIll(fid), p = P();
    s.bg = { mode: "own", color: null, asset: null, preset: fid };
    s.mg = mg ? CS.cleanMg(mg) : CS.illMg(f, p.size.w, p.size.h);
    return s;
  }
  function th() { return P().theme; }

  function d(id, es, eng, make, de, den) { return { id: id, es: es, en: eng, make: make, d: de || "", den: den || "" }; }
  function ttl() { var p = P(), x = p && String(p.title || "").trim(); return x && !CS.isDfltTitle(x) ? x : T("Título del curso"); }
  function dk(x, kw, syn) { x.kw = kw; x.syn = syn || ""; return x; }
  function three(a) { return [T("Sección 1"), T("Sección 2"), T("Sección 3"), T("Sección 4")].slice(0, a || 4); }
  var GROUPS = [
    { id: "portada", es: "Portada y títulos", en: "Cover and titles", list: function () { return [
      d("portada-foto", "Portada con foto", "Cover with photo", function (ph) { return { slide: lay("2v-50", [["text", { kk: T("Curso") + (CS.Piezas && CS.Piezas.durText(P()) ? " · " + CS.Piezas.durText(P()) : ""),    t: ttl(), p: T("Una frase que diga qué va a aprender el alumno."), size: "l" }], ["image", { v: "a" }]], ph) }; }),
      d("portada-imagen", "Portada a toda imagen", "Full-image cover", function (ph) { var s = lay("4g", [null, null, ["text", { kk: T("Módulo 1"), t: T("Tu título aquí"), p: T("Una frase de presentación."), v: "bottom", white: 1 }], null], ph, "b"); s.bg.veil = null; return { slide: s }; }),
      d("separador", "Separador de sección", "Section divider", function (ph) { return { slide: lay("2v-50", [["text", { t: "02", p: T("Título de la sección"), v: "bottom", bg: "primary", big: 1 }], ["image", { v: "c" }]], ph) }; })
    ]; } },
    { id: "indice", es: "Índice", en: "Index", list: function () { return [
      d("indice", "Índice numerado", "Numbered contents", function (ph) { return { slide: lay("2v-50", [["text", { kk: T("Índice|contenido"), t: T("Qué vas a aprender"), p: L() }], ["text", { nt: 1, list: three(), ol: 1, size: "l" }]], ph) }; })
    ]; } },
    { id: "texto", es: "Texto", en: "Text", list: function () { return [
      d("texto-foto", "Texto con foto", "Text with photo", function (ph) { return { slide: lay("2v-50", [["text", { kk: T("Por qué importa"), t: T("Una idea clave"), p: L() + " " + L() }], ["image", { v: "d" }]], ph) }; }),
      d("dos-columnas", "Título y dos columnas", "Title and two columns", function (ph) { return { slide: lay("3-t25", [["text", { kk: T("Contexto"), t: T("Dos columnas de texto") }], ["text", { t: T("Primera idea"), p: L(), size: "s" }], ["text", { t: T("Segunda idea"), p: L(), size: "s" }]], ph) }; }),
      d("cifras", "Cifras clave", "Key figures", function (ph) { return { slide: lay("4-t1b3", [["text", { kk: T("En cifras"), t: T("Lo que dicen los datos") }], ["text", { t: "10 %", p: T("Explica el dato."), size: "l" }], ["text", { t: "50 %", p: T("Explica el dato."), size: "l" }], ["text", { t: "3", p: T("Explica el dato."), size: "l" }]], ph) }; })
    ]; } },
    { id: "multimedia", es: "Multimedia", en: "Multimedia", list: function () { return [
      d("video", "Vídeo con texto", "Video with text", function (ph) { return { slide: lay("2v-33", [["text", { kk: T("Vídeo"), t: T("Mira cómo se hace"), p: L() }], ["video"]], ph) }; }),
      d("podcast", "Pódcast", "Podcast", function (ph) { return { slide: lay("2h-33", [["text", { kk: T("Pódcast"), t: T("Escucha la entrevista"), nb: 1, v: "bottom" }], ["audio", { t: T("Título del episodio") }]], ph) }; }),
      d("galeria", "Galería de fotos", "Photo gallery", function (ph) { return { slide: lay("5-l1r4", [["text", { kk: T("Galería"), t: T("Nuestros servicios"), p: L() }], ["image", { v: "a" }], ["image", { v: "b" }], ["image", { v: "c" }], ["image", { v: "d" }]], ph) }; })
    ]; } },
    { id: "descubrir", es: "Descubrir", en: "Discover", list: function () { return [
      d("tarjetas", "Tarjetas que giran", "Flip cards", function (ph) {
        var q = T("¿Sabías que…?"), a = T("La respuesta"), b = T("Explica aquí la respuesta.");
        return { slide: lay("5-l1r4", [["text", { kk: T("Descubre"), t: q, p: T("Pulsa cada tarjeta para darle la vuelta.") }], ["card", { f: "?", b: a, bb: b, size: "xl", bg: "primary" }], ["card", { f: "?", b: a, bb: b, size: "xl", bg: "dark" }], ["card", { f: "?", b: a, bb: b, size: "xl", bg: "dark" }], ["card", { f: "?", b: a, bb: b, size: "xl", bg: "primary" }]], ph) };
      }),
      d("puntos", "Imagen con puntos", "Image with points", function (ph) { return { slide: lay("2v-33", [["text", { kk: T("Explora"), t: T("Pulsa los puntos"), p: T("Cada punto abre una explicación.") }], ["hotspots", { v: "c", pts: [[30, 30], [65, 50], [45, 72]] }]], ph) }; })
    ]; } },
    { id: "pasos", es: "Pasos y procesos", en: "Steps and processes", list: function () {
      function st(n) { return { t: T("Paso ") + n, b: T("Qué se hace en este paso."), ex: T("Un ejemplo del paso.") }; }
      function it(n, w) { return { t: (w || T("Paso ")) + n, b: T("Explícalo en una frase.") }; }
      var stepT = function (n) { return n + " · " + T(["", "Primer paso", "Segundo paso", "Tercer paso", "Cuarto paso"][n]); };
      var stepP = T("Explica qué se hace en este paso y por qué. Sustitúyelo por el tuyo.");
      return [
        d("paso-hoja", "Paso en una hoja", "Step on a sheet", function (ph) { return { slide: layIll("1", [["text", { t: stepT(1), p: stepP, box: "label" }]], ph, "19") }; }),
        d("paso-movil", "Paso en un móvil", "Step on a phone", function (ph) {
          return { slide: layIll("2v-75", [["text", { kk: T("Paso 2"), t: T("Segundo paso"), p: T("Explica el paso en una o dos frases.") }],
            ["text", { kk: T("Aviso"), t: T("¿Lo has hecho hoy?"), nb: 1, size: "s", box: "round", boxc: "white", v: "top" }]], ph, "20", { l: 10, r: 14, t: 14, b: 23 }) };
        }),
        d("paso-tablet", "En la tablet", "On the tablet", function (ph) { return { slide: layIll("1", [["text", { kk: T("Paso 3"), t: T("Revisa la lista"), list: [T("Primer punto"), T("Segundo punto"), T("Tercer punto")], ol: 1 }]], ph, "21") }; }),
        d("paso-portatil", "En el portátil", "On the laptop", function (ph) { return { slide: layIll("1", [["text", { kk: T("Paso 4"), t: T("Hazlo en el ordenador"), p: stepP, box: "line" }]], ph, "22") }; }),
        d("mensaje-cartel", "Mensaje clave en el cartel", "Key message on the sign", function (ph) { return { slide: layIll("1", [["text", { kk: T("Mensaje clave"), t: T("Una frase clave que el alumno tiene que recordar."), nb: 1, size: "l", c: 1 }]], ph, "23") }; }),
        d("pizarra", "Ideas en la pizarra", "Ideas on the whiteboard", function (ph) { return { slide: layIll("1", [["text", { kk: T("En resumen"), t: T("Tres ideas clave"), list: [T("Primera idea"), T("Segunda idea"), T("Tercera idea")] }]], ph, "24") }; }),
        d("libreta", "Apuntes en la libreta", "Notes in the notebook", function (ph) { return { slide: layIll("1", [["text", { kk: T("Apuntes"), t: T("Lo que conviene anotar"), p: T("Un consejo práctico en una o dos frases."), size: "s", v: "top" }]], ph, "25") }; }),
        d("portapapeles", "Lista en el portapapeles", "Checklist on the clipboard", function (ph) { return { slide: layIll("1", [["text", { kk: T("Antes de empezar"), t: T("Comprueba"), list: [T("Primer punto"), T("Segundo punto"), T("Tercer punto")], size: "s", v: "top" }]], ph, "26") }; }),
        d("seis-pasos", "Seis pasos", "Six steps", function (ph) { return { slide: lay("2h-25", [["text", { kk: T("Pasos"), t: T("Cómo hacerlo, paso a paso"), c: 1 }], ["info", { type: "hpanels", items: [1, 2, 3, 4, 5, 6].map(function (n) { return it(n); }) }]], ph) }; }),
        d("piramide", "Pirámide", "Pyramid", function (ph) { return { slide: lay("2v-33", [["text", { kk: T("Estructura"), t: T("De la base a la cima"), p: L() }], ["info", { type: "pyramid", tones: 1, items: [1, 2, 3, 4].map(function (n) { return it(n, T("Nivel ")); }) }]], ph) }; }),
        d("ciclo", "Ciclo", "Cycle", function (ph) { return { slide: lay("2v-33", [["text", { kk: T("Ciclo"), t: T("Un proceso que se repite"), p: L() }], ["info", { type: "sectors", tones: 1, items: [1, 2, 3, 4].map(function (n) { return it(n, T("Fase ")); }) }]], ph) }; }),
        d("camino", "Camino", "Path", function (ph) { return { slide: lay("2h-33", [["text", { kk: T("Recorrido"), t: T("De la idea al resultado"), c: 1 }], ["info", { type: "path", items: [1, 2, 3, 4].map(function (n) { return it(n, T("Etapa ")); }) }]], ph) }; }),
        d("pasos-despliegan", "Pasos que se abren", "Steps that open", function (ph) { return { slide: lay("2h-25", [["text", { kk: T("Procedimiento"), t: T("Tres pasos"), c: 1 }], ["steps", { items: [st(1), st(2), st(3)] }]], ph) }; })
      ];
    } },
    { id: "linea", es: "Línea de tiempo", en: "Timeline", list: function () { return [
      d("hitos", "Hitos por año", "Milestones by year", function (ph) { return { slide: lay("2h-33", [["text", { kk: T("Línea de tiempo"), t: T("Hitos del proyecto"), c: 1 }], ["info", { type: "timeline", items: ["2019", "2021", "2023", "2026"].map(function (y) { return { t: y, b: T("Qué pasó ese año.") }; }) }]], ph) }; })
    ]; } },
    { id: "preguntas", es: "Preguntas y ejercicios", en: "Questions and exercises", list: function () {
      var q = { q: T("¿Qué conviene hacer primero?"), a: [T("Opción incorrecta"), T("Opción correcta"), T("Otra opción incorrecta")], ok: 1 };
      return [
        dk(d("pregunta-blanco", "Pregunta", "Question", function () { return { kind: "single" }; }, "Una o varias respuestas, o verdadero / falso.", "One or several answers, or true / false."), "test quiz examen evaluacion verdadero falso exam true false", "test · quiz · examen"),
        d("pregunta-foto", "Pregunta con foto", "Question with photo", function (ph) { return { slide: lay("2v-50", [["quiz", q], ["image", { v: "d" }]], ph) }; }),
        d("pregunta-sola", "Pregunta a toda diapositiva", "Full-slide question", function (ph) { return { slide: lay("1", [["quiz", q]], ph) }; }),
        dk(d("ej-huecos", "Huecos", "Blanks", function () { return { kind: "cloze" }; }), "rellenar completar palabras cloze fill blanks words", "rellenar · completar · palabras"),
        dk(d("ej-ordenar", "Ordenar", "Put in order", function () { return { kind: "order" }; }), "secuencia orden pasos sequence sort", "secuencia · orden"),
        dk(d("ej-relacionar", "Relacionar", "Match", function () { return { kind: "match" }; }), "parejas unir emparejar pairs connect", "parejas · unir")
      ];
    } },
    { id: "casos", es: "Casos y decisiones", en: "Cases and decisions", list: function () { return [
      d("decision-blanco", "Decisión en blanco (cada opción lleva a su respuesta)", "Blank decision (each option leads to its answer)", function () { return { kind: "decision" }; }),
      dk(d("conversacion", "Conversación", "Conversation", function () { return { talk: 1 }; }, "Dos personas hablan en una foto y el alumno elige qué decir.", "Two people talk in a photo and the learner chooses what to say."), "conversacion dialogo bocadillo personaje cliente escenario ramificado decision branching dialogue speech bubble scenario", "diálogo · bocadillos · decisión"),
      dk(d("historia", "Historia de Stories", "Story from Stories", function () { return { story: 1 }; }, "Personajes dibujados que hablan. La traes ya hecha de Stories.", "Drawn characters who talk. Make it in Stories, then add it here."), "historia stories personajes dibujados avatar ilustrado caso decision story characters scenario", "personajes · caso · decisión"),
      d("que-harias", "¿Qué harías tú?", "What would you do?", function (ph) {
        var s = lay("2v-50", [["decision", { q: T("¿Qué harías tú?"), s: T("Describe la situación en una frase. Elige y mira qué pasa."), a: [T("Primera opción"), T("Segunda opción")] }], ["image", { v: "b" }]], ph);
        var br = ["A", "B"].map(function (x) { return lay("2v-50", [["text", { kk: T("Opción ") + x, t: T("Qué pasa si eliges esta opción"), p: L() }], ["image", { v: x === "A" ? "c" : "d" }]], ph); });
        return { dec: { slide: s, branches: br } };
      })
    ]; } },
    { id: "citas", es: "Citas y testimonios", en: "Quotes and testimonials", list: function () { return [
      d("cita-foto", "Cita con foto", "Quote with photo", function (ph) { return { slide: lay("2v-50", [["text", { t: T("«Una frase que merezca recordarse.»"), p: T("— Nombre de quien la dijo"), size: "l" }], ["image", { v: "d" }]], ph) }; }),
      d("testimonios", "Tres testimonios", "Three testimonials", function (ph) {
        return { slide: lay("3v", [["text", { t: T("«Me cambió la forma de trabajar.»"), p: T("— Nombre, puesto"), size: "s", bg: "tint" }], ["text", { t: T("«Lo aplico cada día.»"), p: T("— Nombre, puesto"), size: "s", bg: "tint" }], ["text", { t: T("«Claro y útil.»"), p: T("— Nombre, puesto"), size: "s", bg: "tint" }]], ph) };
      })
    ]; } },
    { id: "conclusiones", es: "Conclusiones", en: "Conclusions", list: function () { return [
      d("tarjetas-numeradas", "Tarjetas numeradas", "Numbered cards", function (ph) {
        var b = T("Una idea que te llevas"), bb = T("Explícala en una frase.");
        return { slide: lay("5-l1r4", [["text", { kk: T("Conclusiones"), t: T("Lo que te llevas"), p: L() }], ["card", { f: "1", b: b, bb: bb, size: "xl", bg: "primary" }], ["card", { f: "2", b: b, bb: bb, size: "xl", bg: "dark" }], ["card", { f: "3", b: b, bb: bb, size: "xl", bg: "dark" }], ["card", { f: "4", b: b, bb: bb, size: "xl", bg: "primary" }]], ph) };
      }),
      d("resumen", "Resumen con lista", "Summary with list", function (ph) { return { slide: lay("2v-50", [["text", { kk: T("Resumen"), t: T("Tres ideas para hoy"), list: [T("Primera idea"), T("Segunda idea"), T("Tercera idea")] }], ["image", { v: "a" }]], ph) }; })
    ]; } },
    { id: "recursos", es: "Recursos y enlaces", en: "Resources and links", list: function () { return [
      d("descargas", "Descargas", "Downloads", function (ph) { return { slide: lay("3h", [["text", { kk: T("Para llevarte"), t: T("Documentos del curso"), nb: 1, v: "bottom" }], ["file", { n: T("Nombre del documento") }], ["file", { n: T("Plantilla") }]], ph) }; }),
      d("documento-destacado", "Documento destacado", "Featured document", function (ph) { return { slide: lay("3-l1r2", [["image", { v: "a" }], ["text", { kk: T("Recomendado"), t: T("Guárdalo para tenerlo a mano"), nb: 1, v: "bottom" }], ["file", { n: T("Protocolo"), d: T("Para imprimir y tener a mano") }]], ph) }; }),
      d("enlaces", "Documentos y enlaces", "Documents and links", function (ph) { return { slide: lay("3-l1r2", [["text", { kk: T("Recursos"), t: T("Para saber más"), p: L() }], ["link", { t: T("Guía (cambia el enlace)"), l: T("Abrir la guía") }], ["link", { t: T("Web de referencia (cambia el enlace)"), l: T("Ir a la web") }]], ph) }; })
    ]; } },
    { id: "despedida", es: "Despedida", en: "Farewell", list: function () { return [
      d("gracias", "Gracias", "Thank you", function (ph) { return { slide: lay("1", [["text", { t: T("¡Gracias!"), p: T("Has terminado el curso. Escribe aquí un mensaje de despedida."), size: "l", c: 1 }]], ph, "c") }; }),
      d("gracias-foto", "Gracias con foto", "Thank you with photo", function (ph) { return { slide: lay("2v-50", [["text", { kk: T("Fin"), t: T("¡Gracias por llegar hasta aquí!"), p: T("Escribe a quién pueden dirigirse si tienen dudas."), size: "l" }], ["image", { v: "a" }]], ph) }; })
    ]; } }
  ];
  function from(ids) { return function () { var out = []; ids.forEach(function (id) { GROUPS.filter(function (g) { return g.id === id; }).forEach(function (g) { out = out.concat(g.list()); }); }); return out; }; }
  var CATS = [
    { id: "blanco", es: "En blanco", en: "Blank", list: function () { return [
      d("maqueta-vacia", "Con maqueta vacía", "Empty layout", function () { return { slide: CS.newLayoutSlide(CS.LayoutEditor ? CS.LayoutEditor.lastLayout() : "2v-50") }; }, "Eliges las celdas y las rellenas.", "You choose the cells and fill them in."),
      d("libre", "Lienzo libre", "Free canvas", function () { return { kind: "content" }; }, "Colocas cada cosa donde quieras.", "You place everything wherever you like.")
    ]; } },
    { id: "portadas", es: "Portadas y títulos", en: "Covers and titles", list: from(["portada", "indice", "despedida"]) },
    { id: "texto", es: "Texto e imagen", en: "Text and image", list: from(["texto", "citas", "conclusiones", "descubrir"]) },
    { id: "pasos", es: "Pasos y procesos", en: "Steps and processes", list: from(["pasos", "linea"]) },
    { id: "casos", es: "Casos y decisiones", en: "Cases and decisions", list: from(["casos"]) },
    { id: "preguntas", es: "Preguntas y ejercicios", en: "Questions and exercises", list: from(["preguntas"]) },
    { id: "juegos", es: "Juegos", en: "Games", list: function () { return [
      dk(d("juego-rosco", "Rosco de palabras", "Word wheel", function () { return { game: "rosco" }; }, "Una definición por letra.", "One definition per letter."), "juego rosco pasapalabra letras palabras abecedario gamificacion game word wheel letters", "juego · pasapalabra · rosco"),
      dk(d("juego-concurso", "Concurso por niveles", "Quiz show", function () { return { game: "concurso" }; }, "Preguntas que suben de nivel.", "Questions that go up in level."), "juego concurso trivial quiz niveles comodines millonario gamificacion game quiz show levels", "juego · quiz · gamificación"),
      dk(d("juego-desliza", "Desliza", "Swipe", function () { return { game: "desliza" }; }, "Cada tarjeta, a su lado.", "Each card to its side."), "juego desliza tarjetas verdadero falso si no clasificar deslizar gamificacion game swipe cards true false sort", "juego · tarjetas · verdadero o falso")
    ]; } },
    { id: "multimedia", es: "Multimedia", en: "Multimedia", list: from(["multimedia", "recursos"]) }
  ];
  var G = CS.Galeria = { CATS: CATS, GROUPS: GROUPS };
  function nameOf(x) { return x.es; }

  G.isSample = function (el) { return !!(el && el.ej && el.ej === sig(el)); };
  var STARTER = ["Título de tu curso", "Una frase que diga qué va a aprender el alumno."];
  function starter(v) {
    v = typeof v === "string" ? v.trim() : "";
    return !!v && STARTER.some(function (es) { return (CS.COURSE_LANGS || ["es", "en", "pt", "fr"]).some(function (l) { return v === CS.ct(es, l); }); });
  }
  G.samples = function (p) {
    var out = [];
    (p.slides || []).forEach(function (s, i) {
      if (CS.Juegos && CS.Juegos.isSample(s)) { out.push({ slide: i, t: true, f: false, e: false, m: false }); return; }
      if (CS.Conversa && CS.Conversa.isSample(s)) { out.push({ slide: i, t: true, f: false, e: false, m: false }); return; }
      if (CS.Ex && CS.Ex.isSample(s)) { out.push({ slide: i, t: true, f: false, e: false, m: false }); return; }
      if (s.type === "content" && (s.elements || []).some(function (e) { return e && starter(e.text); })) { out.push({ slide: i, t: true, f: false, e: false, m: false }); return; }
      if (s.type !== "layout") { return; }
      var k = { slide: i, t: false, f: false, e: false, m: false };
      if (s.ej && s.bg && s.bg.asset && s.ej === bgSig(s)) { k.f = true; }
      (s.cells || []).forEach(function (c) {
        if (c && c.kind === "text" && (starter(c.title) || starter(c.body))) { k.t = true; }
        if (!c || !c.ej) { return; }
        if (c.kind === "link" && !String(c.url || "").trim()) { k.e = true; }
        if ((c.kind === "audio" || c.kind === "file") && !(c.media && CS.media.has(c.media))) { k.m = true; }
        if (!G.isSample(c)) { return; }
        if (c.kind === "image") { k.f = true; } else if (c.kind === "link") { k.e = true; } else { k.t = true; if (c.kind === "hotspots") { k.f = true; } }
      });
      if (k.t || k.f || k.e || k.m) { out.push(k); }
    });
    return out;
  };
  G.SAMPLE_KINDS = { t: "texto de ejemplo", f: "fotos de ejemplo", e: "enlaces de ejemplo (sin dirección)", tf: "texto y fotos de ejemplo", te: "texto y enlaces de ejemplo (sin dirección)",
    fe: "fotos y enlaces de ejemplo (sin dirección)", tfe: "texto, fotos y enlaces de ejemplo (sin dirección)" };
  G.SAMPLE_M = "falta elegir el audio o el archivo";
  G.sampleKinds = function (k) {
    var key = (k.t ? "t" : "") + (k.f ? "f" : "") + (k.e ? "e" : ""), base = G.SAMPLE_KINDS[key] || "";
    return k.m ? (base ? base + "; " + G.SAMPLE_M : G.SAMPLE_M) : base;
  };

  G.photos = photos;
  G.open = function (from) { if (CS.Anadir) { CS.Anadir.openSlides(from); } };
  G.close = function () { if (CS.Anadir) { CS.Anadir.close(); } };
  G.find = function (id) { for (var i = 0; i < CATS.length; i++) { var l = CATS[i].list(); for (var j = 0; j < l.length; j++) { if (l[j].id === id) { return { cat: CATS[i], x: l[j] }; } } } return null; };

  var queue = Promise.resolve();
  G.paint = function (it, alive) {
    var p = P(), ready = Promise.all([photos(), CS.loadThemeFonts(p.theme)]);
    queue = queue.then(function () { return ready; }).then(function (r) {
      if (!alive()) { return; }
      var ph = r[0], made = it.x.make(ph), s = made.slide || (made.dec && made.dec.slide) || (made.game && CS.Juegos ? CS.Juegos.make(made.game, p.lang) : null) || (made.talk ? CS.Conversa.make(p.lang, true, made.ph) : null) || (made.story ? {} : sampleOf(made.kind)), empty = it.empty || !!made.kind;
      var key = CS.uid("galeria-");
      return (made.story ? CS.Historia.ejemplo().then(function (x) { s = x; }) : CS.ensureImages(s, key)).then(function () {
        try {
          if (!alive()) { return; }
          var w = Math.max(160, it.cv.clientWidth || 300), r2 = Math.min(2, window.devicePixelRatio || 1), sc = w * r2 / p.size.w;
          it.cv.width = Math.round(p.size.w * sc); it.cv.height = Math.round(p.size.h * sc);
          CS.Render.drawSlide(it.cv.getContext("2d"), s, p, sc, empty ? { thumbEmpty: true, emptyCells: true } : {});
          it.b.setAttribute("data-painted", "1");
        } finally { CS.unpin(key); }
      });
    }).catch(function (e) { if (window.console) { console.warn("Miniatura de la galería no dibujada:", e && e.message); } });
    G.ready = queue;
    return queue;
  };
  G.ready = Promise.resolve();
  function sampleOf(kind) {
    if (kind === "content") { var s = CS.newContentSlide("#ffffff"); s.bg.mode = "course"; return s; }
    if (kind === "decision") { return CS.Branches.newDecisionSlide(); }
    return CS.newQuestion(kind, P().lang);
  }

  G.pick = function (x) {
    var ed = E();
    return photos().then(function (ph) {
      var made = x.make(ph);
      if (made.kind) { ed.addSlide(made.kind); return; }
      if (made.game && CS.Juegos && CS.Juegos.KINDS.indexOf(made.game) >= 0) {
        ed.addSlide("game", CS.Juegos.make(made.game, ed.project.lang));
        ed.announce("Juego «" + CS.Juegos.NAMES[made.game] + "» añadido en una diapositiva nueva.");
        return;
      }
      if (made.story) { CS.Historia.nueva(document.activeElement); return; }
      if (made.talk) { CS.Conversa.nueva(document.activeElement); return; }
      if (made.dec) { CS.Branches.addDecision(made.dec); return; }
      ed.addSlide("layout", made.slide);
    });
  };
})();
