(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor, X = CS.Estructura;
  var B = CS.Barra = {};
  var bar = $("toolbar"), kindEl = $("ctx-kind"), items = $("ctx-items"), ins = $("insert-tools"), endBox = $("ctx-end"), optBtn = $("btn-opts"), addBox = $("ctx-add");
  $("add-el").addEventListener("click", function (ev) { if (CS.Anadir) { CS.Anadir.openElements(null, ev.currentTarget); } });
  function LE() { return CS.LayoutEditor; }
  function slide() { return E.slideNow(); }
  var NS = "http://www.w3.org/2000/svg";
  function icon(d) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "18"); s.setAttribute("height", "18"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    d.split("|").forEach(function (x) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", x); s.appendChild(p); });
    return s;
  }
  var IC = {
    ul: "M9 6h11|M9 12h11|M9 18h11|M4 6h.01|M4 12h.01|M4 18h.01",
    link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7|M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
    move: "M12 3v18|M3 12h18|M9 6l3-3 3 3|M9 18l3 3 3-3|M6 9l-3 3 3 3|M18 9l3 3-3 3",
    up: "M12 19V5|M6 11l6-6 6 6",
    dup: "M9 9h11v11H9z|M5 15H4V4h11v1",
    del: "M4 7h16|M10 11v6|M14 11v6|M6 7l1 13h10l1-13|M9 7V4h6v3"
  };

  function ctx() {
    var s = slide();
    if (!s) { return null; }
    if (s.type === "layout") {
      var i = E.sel ? s.cells.findIndex(function (e) { return e && e.id === E.sel; }) : -1;
      return i >= 0 ? { s: s, el: s.cells[i], i: i, where: "cell" } : { s: s, where: "slide" };
    }
    if (s.type === "content") { var e = E.elOps && E.elOps.sel(); return e ? { s: s, el: e, where: "free" } : { s: s, where: "slide" }; }
    return { s: s, where: "other" };
  }
  B.ctx = ctx;
  var KIND = { text: "Texto", image: "Imagen", imagetext: "Imagen y texto", video: "Vídeo", audio: "Audio", file: "Archivo", quiz: "Pregunta", card: "Tarjeta",
    link: "Enlace", hotspots: "Zonas", infographic: "Infografía", steps: "Pasos", decision: "Decisión" };
  var PANEL = { text: "Opciones del texto", image: "Opciones de la imagen", imagetext: "Opciones de la imagen con texto", video: "Opciones del vídeo", audio: "Opciones del audio",
    file: "Opciones del archivo", quiz: "Opciones de la pregunta", card: "Opciones de la tarjeta", link: "Opciones del enlace", hotspots: "Opciones de las zonas",
    infographic: "Opciones de la infografía", steps: "Opciones de los pasos", decision: "Opciones de la decisión", shape: "Opciones de la forma" };
  var SLIDE_KIND = { question: "Pregunta", decision: "Decisión", qintro: "Cuestionario final", ptintro: "Cuestionario inicial", itin: "Cuestionario inicial", index: "Índice", result: "Pantalla final", cover: "Portada" };
  function kindOf(c) {
    if (!c) { return "Diapositiva"; }
    if (c.where === "cell") { return c.el.av ? "Avatar" : KIND[c.el.kind] || "Elemento"; }
    if (c.where === "free") { return c.el.kind === "shape" ? (c.el.fill || c.el.stroke ? "Forma" : "Texto") : (KIND[c.el.kind] || "Elemento"); }
    if (c.where === "other") { return SLIDE_KIND[c.s.type] || "Diapositiva"; }
    return c.s.type === "content" ? "Lienzo libre" : "Diapositiva";
  }
  function panelTitle(c) {
    var lm = LE() && LE().mode;
    if (c && c.s.type === "layout" && lm === "layouts") { return "Maquetas"; }
    if (c && c.s.type === "layout" && lm === "catalog") { return "Añadir un elemento"; }
    if (!c || c.where === "slide") { return "Opciones de la diapositiva"; }
    if (c.where === "other") { return c.s.type === "question" ? "Opciones de la pregunta" : "Opciones de la diapositiva"; }
    if (c.where === "free" && c.el.kind === "shape") { return c.el.fill || c.el.stroke ? PANEL.shape : PANEL.text; }
    return PANEL[c.el.kind] || "Opciones del elemento";
  }

  function btn(k, kids, o) {
    o = o || {};
    var b = h("button", { type: "button", class: "ctx-btn" + (o.cls ? " " + o.cls : ""), "data-k": k, "aria-pressed": o.pressed == null ? null : (o.pressed ? "true" : "false"),
      "aria-label": o.label || null, "data-tip": o.tip || null, "aria-haspopup": o.popup ? "true" : null, "aria-expanded": o.popup ? "false" : null, "aria-controls": o.controls || null }, kids);
    b.addEventListener("click", function (ev) { if (o.controls === "props" && k !== "anim" && k !== "nar" && CS.Capas) { CS.Capas.suelta(); } o.on(b, ev); });
    return b;
  }
  var gid = 0;
  function grp(label, kids, cls) {
    var id = "ctx-g" + (++gid);
    return h("div", { class: "ctx-grp" + (cls ? " " + cls : ""), role: "group", "aria-labelledby": id }, [h("span", { class: "ctx-gl", id: id, text: label })].concat(kids));
  }
  function sep() { return h("span", { class: "ctx-sep", "aria-hidden": "true" }); }

  function openAt(opener, target) {
    var t = typeof target === "string" ? $(target) : target;
    if (t && t.classList.contains("psec-tog") && t.getAttribute("aria-expanded") !== "true") { t.click(); }
    var t2 = t && typeof target === "string" ? $(target) : t, sec = t2 && (t2.closest(".psec") || t2.parentNode), reg = t2 && t2.getAttribute("aria-controls") && $(t2.getAttribute("aria-controls"));
    var first = reg && reg.querySelector('button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [role=radio][tabindex="0"]');
    X.openPanel(opener, first || t2 || null);
    if (sec && sec.classList) {
      try { sec.scrollIntoView({ block: "start" }); } catch (e) {  }
      sec.classList.remove("lz-flash"); void sec.offsetWidth; sec.classList.add("lz-flash");
      setTimeout(function () { sec.classList.remove("lz-flash"); }, 1400);
    }
  }
  function firstIn(sel) { return document.querySelector("#props-body " + sel); }

  function chk(k, label, on, fn, o) {
    o = o || {};
    var b = btn(k, [h("span", { class: "ctx-box", "aria-hidden": "true" }), label], { cls: "ctx-chk", tip: o.tip, on: function () {
      if (b.getAttribute("aria-disabled") === "true") { E.toast(o.why); return; }
      fn(!on);
    } });
    b.setAttribute("role", "checkbox"); b.setAttribute("aria-checked", on ? "true" : "false");
    if (o.disabled) { b.setAttribute("aria-disabled", "true"); b.setAttribute("aria-describedby", "ay-tip"); }
    return b;
  }
  function toConfig(id) {
    if (!CS.App || !CS.App.showView) { return; }
    CS.App.showView("config", true);
    var t = $(id); if (t && CS.App.tabFor) { CS.App.tabFor(t); }
    if (t) { t.focus(); if (t.scrollIntoView) { t.scrollIntoView({ block: "center" }); } }
  }
  function pieceItems(c, out) {
    var Pz = CS.Piezas, p = E.project, i = E.cur, s = c.s, key = Pz && Pz.pieceOf(p, i);
    if (!key) { return false; }
    if (key === "cover") {
      out.push(chk("pz-show", "Mostrar la portada", s.hide !== true, function (v) { Pz.setShown("cover", v); }, { tip: "Si la quitas, el curso empieza directamente en la siguiente diapositiva" }));
      out.push(sep());
      if (s.type === "cover") {
        var d = Pz.coverD(s);
        if (d !== "theme" && d !== "center") { out.push(btn("pz-img", ["Cambiar imagen"], { tip: "Imagen de la portada", on: function () { Pz.changeImage(); } })); }
        else { out.push(h("span", { class: "ctx-note", text: "Diseño sin imagen" })); }
      } else {
        out.push(btn("pz-design", ["Elegir un diseño"], { tip: "Pon delante una portada con uno de los 6 diseños (esta se queda como diapositiva normal)", on: function () { Pz.setCoverDesign("full"); } }));
      }
      return true;
    }
    if (key === "ix") {
      out.push(chk("pz-show", "Mostrar el índice", s.hide !== true, function (v) { Pz.setShown("ix", v); }, { tip: "Si lo quitas, el alumno no ve el índice detrás de la portada" }));
      out.push(sep());
      out.push(chk("pz-seen", "Marcar lo ya visto", p.ixSeen !== false, function (v) { Pz.setIxSeen(v); }, { tip: "Las secciones que el alumno ya ha visto salen marcadas «Visto ✓»" }));
      return true;
    }
    if (key === "end") {
      var ed = Pz.endEditable(p), qz = CS.Quiz.on(p);
      out.push(chk("pz-show", "Mostrar la pantalla final", ed ? s.hide !== true : true, function (v) { Pz.setShown("end", v); }, ed ? { tip: "Si la quitas, el curso se da por completado " + Pz.when(p) + (qz ? ". El LMS recibe la nota igual" : "") } : { disabled: true, why: Pz.END_LOCK, tip: Pz.END_LOCK }));
      if (ed) {
        out.push(sep());
        var cur = Pz.endD(s);
        out.push(grp("Maqueta", Pz.END_D.concat([["free", "Lienzo libre"]]).map(function (o) {
          return btn("end-" + o[0], [o[1]], { cls: "ctx-pill" + (o[0] === "free" ? " free" : ""), pressed: cur === o[0], tip: o[0] === "free" ? (qz ? "Una diapositiva detrás del cuestionario, como el lienzo libre, sin la nota (el LMS la recibe igual)" : "Una diapositiva al final, como el lienzo libre, con un texto que puedes cambiar o borrar") : "Diseño «" + o[1] + "»", on: function () { Pz.setEndDesign(o[0]); } });
        }), "ctx-chips ctx-pills"));
        if (qz && cur !== "free" && s.hide !== true) {
          out.push(sep());
          out.push(grp("Ver como", [["pass", "Aprobado"], ["fail", "Suspenso"]].map(function (o) {
            return btn("end-as-" + o[0], [o[1]], { cls: "ctx-pill", pressed: Pz.viewAs === o[0], tip: "Solo cambia la vista en el editor", on: function () { Pz.setViewAs(o[0]); } });
          }), "ctx-chips ctx-pills"));
        }
      }
      return true;
    }
    if (key === "pt") {
      out.push(chk("pz-show", "Mostrar el cuestionario inicial", true, function (v) { Pz.setQuiz("pt", v); }, { tip: "Si lo quitas, sus preguntas pasan a ser de repaso y se quedan en el curso" }));
      out.push(sep());
      out.push(btn("pz-opts", ["% para superar…"], { tip: "Aciertos para dar una sección por superada («Curso»)", on: function () { toConfig("set-pre-pct"); } }));
      return true;
    }
    if (key === "fq") {
      out.push(chk("pz-show", "Mostrar el cuestionario final", true, function (v) { Pz.setQuiz("fq", v); }, { tip: "Si lo quitas, el curso se completa al ver todas las diapositivas" }));
      out.push(sep());
      out.push(btn("pz-opts", ["Nota e intentos…"], { tip: "Nota mínima, intentos y barajar («Curso»)", on: function () { toConfig("set-pass"); } }));
      return true;
    }
    return false;
  }

  var QUICK = ["1", "2v-50", "2v-33", "3v", "4g"];
  function slideItems(c, out) {
    var s = c.s;
    if (s.type === "layout") {
      var cur = s.layout, set = QUICK.indexOf(cur) >= 0 ? QUICK : [cur].concat(QUICK.slice(0, 4));
      var thumbs = set.map(function (id) {
        var L = CS.layout(id), on = id === cur;
        return btn("lay-" + id, [LE().layoutIcon(id)], { cls: "ctx-lay", pressed: on, label: "Maqueta «" + L.name + "»", tip: L.name,
          on: function () { if (s.layout !== id) { LE().applyLayout(id); E.announce("Maqueta «" + L.name + "»."); } } });
      });
      thumbs.push(btn("lay-more", ["Más…"], { tip: "Todas las maquetas", controls: "props", on: function (b) {
        LE().mode = "layouts"; E.renderProps(); openAt(b, firstIn("[role=tab][aria-selected=true]")); } }));
      out.push(grp("Maqueta", thumbs, "ctx-lays"));
      out.push(sep());
      out.push(btn("bg", ["Fondo"], { tip: "Fondo de esta diapositiva", controls: "props", on: function (b) { if (LE().mode !== "slide") { LE().mode = "slide"; E.renderProps(); } openAt(b, "pf-fondo"); } }));
      out.push(btn("mg", ["Márgenes"], { tip: "Márgenes y redondeo de esta diapositiva", controls: "props", on: function (b) { if (LE().mode !== "slide") { LE().mode = "slide"; E.renderProps(); } openAt(b, "pf-margenes"); } }));
    } else if (s.type === "content") {
      out.push(btn("bg", ["Fondo"], { tip: "Fondo de esta diapositiva", controls: "props", on: function (b) { openAt(b, "pf-fondo"); } }));
    }
    if (!E.tplOn && CS.Piezas && CS.Piezas.pieceOf(E.project, E.cur) === "cover") { out.push(sep()); pieceItems(c, out); }
  }

  function fmt(c, cmd) {
    if (cmd === "link" && E.tplOn) { return; }
    var r = E.rtEditing;
    if (r && r.ctl && r.key === "title" && (cmd === "ul" || cmd === "link")) { E.finishEditing(false); r = null; }
    if (!(r && r.ctl)) {
      var ok = c.where === "cell" ? E.startCellText(c.i, "body", { selectAll: true }) : E.elOps.edit(c.el);
      r = E.rtEditing;
      if (!ok || !r || !r.ctl) { return; }
    }
    var ctl = r.ctl;
    if (cmd === "b" || cmd === "i") { ctl.toggle(cmd); }
    else if (cmd === "ul") { ctl.list("ul"); }
    else if (cmd === "link") { ctl.openPop("link"); return; }
    ctl.update();
    E.announce(cmd === "b" ? "Negrita." : cmd === "i" ? "Cursiva." : "Lista con viñetas.");
  }
  function fmtItems(c, out) {
    var f = [
      btn("fb", [h("b", { "aria-hidden": "true", text: "B" })], { cls: "ctx-fmt", label: "Negrita", tip: "Negrita · Ctrl+B", on: function () { fmt(c, "b"); } }),
      btn("fi", [h("i", { "aria-hidden": "true", text: "I" })], { cls: "ctx-fmt", label: "Cursiva", tip: "Cursiva · Ctrl+I", on: function () { fmt(c, "i"); } }),
      btn("fl", [icon(IC.ul)], { cls: "ctx-fmt", label: "Lista", tip: "Lista con viñetas", on: function () { fmt(c, "ul"); } }),
      btn("fk", [icon(IC.link)], { cls: "ctx-fmt", label: "Enlace", tip: "Enlace · Ctrl+K", on: function () { fmt(c, "link"); } })
    ];
    if (E.tplOn) { f.pop(); }
    f.forEach(function (b) { out.push(b); });
  }

  var STY = [["", "Párrafo", "Texto normal, sin caja"], ["line", "Destacado", "Con una línea del color principal a la izquierda"], ["bubble", "Cita", "En un bocadillo, para frases y testimonios"],
    ["note", "Aviso", "En una nota de color claro con la esquina doblada"], ["round", "Tarjeta", "En una tarjeta con las esquinas redondeadas y una sombra suave"]];
  function textItems(c, out) {
    var el = c.el, cur = el.box || "";
    var chips = STY.map(function (o) {
      return btn("st-" + (o[0] || "p"), [o[1]], { cls: "ctx-chip", pressed: cur === o[0], tip: o[2], on: function () {
        if ((el.box || "") === o[0]) { return; }
        CS.History.step(function () { if (o[0]) { el.box = o[0]; } else { delete el.box; delete el.boxc; delete el.bandc; } });
        E.touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps(); E.announce("Estilo «" + o[1] + "».");
      } });
    });
    out.push(grp("Estilo", chips, "ctx-chips"));
    out.push(sep());
    fmtItems(c, out);
  }

  function imageItems(c, out) {
    var el = c.el;
    if (c.where === "cell" && el.kind === "image") {
      var fit = el.fit === "contain" ? "contain" : "cover";
      out.push(grp("Ajuste", [["cover", "Rellenar", "La imagen llena la celda (se recorta)"], ["contain", "Encajar", "Se ve entera, sin recortar"]].map(function (o) {
        return btn("fit-" + o[0], [o[1]], { cls: "ctx-chip", pressed: fit === o[0], tip: o[2], on: function () {
          if ((el.fit === "contain" ? "contain" : "cover") === o[0]) { return; }
          CS.History.step(function () { el.fit = o[0]; }); E.touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps(); E.announce(o[1] + ".");
        } });
      }), "ctx-chips"));
      out.push(sep());
    }
    if (c.where === "cell") {
      var lzl = el.asset && CS.EdIdiomas && CS.EdIdiomas.lang && CS.EdIdiomas.lang();
      out.push(btn("pick", lzl ? ["Cambiar solo en ", CS.EdIdiomas.langShort(lzl)] : [el.asset ? "Cambiar la imagen" : "Elegir una imagen"], { on: function () { CS.App.pickImage(el); } }));
      if (el.asset) { out.push(btn("alt", ["Texto alternativo"], { tip: "Describe la imagen para quien no la ve", controls: "props", on: function (b) { openAt(b, $("p-calt")); } })); }
    } else {
      if (CS.ImgShape && el.kind === "image") {
        var shc = CS.ImgShape.cur(el);
        out.push(grp("Forma", CS.ImgShape.SHAPES.map(function (o) {
          var k = "sh-" + (o[0] || "normal");
          return btn(k, [CS.ImgShape.icon(o[0]), o[1]], { cls: "ctx-chip ctx-shape", pressed: shc === o[0], tip: CS.ImgShape.tipFor ? CS.ImgShape.tipFor(el, o) : o[2], on: function () { if (CS.ImgShape.set(el, o[0])) { B.focusKey(k); } } });
        }), "ctx-chips ctx-shapes"));
        out.push(sep());
        if (el.asset && CS.assets.has(el.asset)) { out.push(btn("enc", ["Encuadre"], { tip: "Ajuste, punto de encuadre y zoom", controls: "props", on: function (b) { openAt(b, $(el.shape === "circle" ? "p-focus" : "p-cfit-" + (el.fit === "contain" || el.fit === "cover" ? el.fit : "stretch"))); } })); }
      }
      out.push(btn("alt", ["Texto alternativo"], { tip: "Describe la imagen para quien no la ve", controls: "props", on: function (b) { openAt(b, $("p-imgalt")); } }));
      out.push(btn("pos", ["Posición"], { tip: "Posición y tamaño exactos", controls: "props", on: function (b) { openAt(b, $("p-x")); } }));
    }
  }

  var QT = [["single", "Una respuesta"], ["multiple", "Varias"], ["truefalse", "Verdadero / falso"], ["cloze", "Huecos"], ["order", "Ordenar"], ["match", "Relacionar"]];
  var MODES = { cloze: ["x-mode", [["drag", "Arrastrar"], ["select", "Elegir"], ["write", "Escribir"]]], match: ["x-mmode", [["lines", "Unir con líneas"], ["box", "A la caja"]]] };
  function questionItems(c, out) {
    var s = c.s;
    out.push(grp("Tipo", QT.map(function (o) {
      return btn("qt-" + o[0], [o[1]], { cls: "ctx-chip", pressed: s.qtype === o[0], on: function () {
        var sel = $("q-type");
        if (!sel || s.qtype === o[0]) { return; }
        var was = X.propsOpen();
        sel.value = o[0]; sel.dispatchEvent(new Event("change"));
        if (!was && X.propsOpen() && !document.querySelector("dialog[open]")) { X.setProps(false); }
        if (!document.querySelector("dialog[open]")) { B.focusKey("qt-" + o[0]); }
      } });
    }), "ctx-chips"));
    var qd = ["right", "left", "top", "card"].indexOf(s.qd) >= 0 ? s.qd : "plain";
    out.push(sep());
    out.push(grp("Maqueta", E.QD.map(function (o) {
      return btn("qd-" + o[0], [h("span", { class: "ctx-qd ctx-qd-" + o[0], "aria-hidden": "true" }, [h("i"), h("b")])], { cls: "ctx-lay ctx-qdb", pressed: qd === o[0], label: "Diseño «" + o[1] + "»", tip: o[1], on: function () {
        if (qd === o[0]) { return; }
        CS.History.commit(); if (o[0] === "plain") { delete s.qd; } else { s.qd = o[0]; } E.dirty = true; CS.History.commit(); if (CS.Autosave) { CS.Autosave.changed(); }
        E.go(E.cur); B.focusKey("qd-" + o[0]);
        E.announce("Diseño de la pregunta: «" + o[1] + "»." + (o[0] !== "plain" && !(s.img && s.img.asset) ? " Elige una imagen con «Cambiar imagen»: sin imagen se ve como «Sencilla»." : ""));
      } });
    }), "ctx-lays ctx-qds"));
    out.push(btn("q-img", [s.img && s.img.asset ? "Cambiar imagen" : "Añadir imagen"], { tip: "Imagen de la pregunta (con texto alternativo o decorativa)", controls: "props", on: function (b) { openAt(b, firstIn(".q-imgbox .imgpick button, .q-imgbox .imgpick [tabindex]")); } }));
    var m = MODES[s.qtype];
    if (m) {
      out.push(sep());
      out.push(grp("Modo", m[1].map(function (o) {
        return btn("qm-" + o[0], [o[1]], { cls: "ctx-chip", pressed: (s.mode || m[1][0][0]) === o[0], on: function () {
          var r = $(m[0] + "-" + o[0]);
          if (!r || r.checked) { return; }
          var was = X.propsOpen();
          r.checked = true; r.dispatchEvent(new Event("change"));
          if (!was && X.propsOpen()) { X.setProps(false); }
          B.render(); B.focusKey("qm-" + o[0]);
        } });
      }), "ctx-chips"));
    }
  }

  var curKey = null;
  function ctrls() { return Array.prototype.filter.call(bar.querySelectorAll("button"), function (b) { return !b.closest(".menu-pop") && !b.closest("[hidden]") && b.getClientRects().length; }); }
  function roving(cur) {
    var cs = ctrls(); if (!cs.length) { return; }
    if (cs.indexOf(cur) < 0) { cur = cs.filter(function (b) { return b.getAttribute("data-k") === curKey || b.id === curKey; })[0] || cs[0]; }
    cs.forEach(function (b) { b.tabIndex = 0; });
  }
  B.focusKey = function (k) {
    var b = ctrls().filter(function (x) { return x.getAttribute("data-k") === k || x.id === k; })[0];
    if (b) { curKey = k; roving(b); b.focus(); }
  };
  B.render = function () {
    var c = ctx();
    if (!c || !bar) { return; }
    if (E.rtEditing || E.editing) { var mbx = $("minibar"); if (mbx) { mbx.remove(); } }
    var a = document.activeElement, had = a && bar.contains(a) ? (a.getAttribute("data-k") || a.id) : null;
    items.textContent = "";
    ins.hidden = c.s.type !== "content";
    addBox.hidden = c.s.type !== "layout";
    var out = [];
    if (c.where === "slide") { slideItems(c, out); if (CS.Narracion) { CS.Narracion.barItems(c, out, btn, sep); } }
    else if (c.where === "other") { if (c.s.type === "question") { questionItems(c, out); } else { pieceItems(c, out); } }
    else {
      var k = c.el.kind;
      if (k === "text" || k === "shape") {
        if (k === "text") { textItems(c, out); }
        else if (c.el.geom !== "line") { fmtItems(c, out); out.push(sep()); out.push(btn("pos", ["Posición"], { tip: "Posición y tamaño exactos", controls: "props", on: function (b) { openAt(b, $("p-x")); } })); }
        else { out.push(btn("pos", ["Posición"], { tip: "Posición y tamaño exactos", controls: "props", on: function (b) { openAt(b, $("p-x")); } })); }
      }
      else if (k === "image" && c.el.av && CS.Narracion) { CS.Narracion.avItems(c, out, btn, grp, sep); }
      else if (k === "image" || k === "imagetext") { imageItems(c, out); }
      else if (k === "card") {
        var back = LE().faces[c.el.id] === "back";
        out.push(btn("flip", [back ? "Ver el anverso" : "Ver el reverso"], { pressed: back, tip: "Qué cara se ve en el editor", on: function () { LE().faces[c.el.id] = back ? "front" : "back"; E.redraw(); E.renderProps(); B.focusKey("flip"); } }));
      }
      else if (k === "video" && c.where === "free") { out.push(btn("pos", ["Posición"], { tip: "Posición y tamaño exactos", controls: "props", on: function (b) { openAt(b, $("p-x")); } })); }
    }
    if (E.tplOn) { CS.Tpl.barItems(c, out, btn, chk, sep); }
    else if (c.where === "cell" && CS.Anim) { if (out.length) { out.push(sep()); } out.push(CS.Anim.button(c.el, btn)); }
    else if (CS.Anim) {
      CS.Anim.close(false);
      if (c.s.type === "content" && CS.Capas && c.el !== null && (c.where === "slide" || c.where === "free" && c.el.kind !== "video")) { if (out.length) { out.push(sep()); } out.push(CS.Capas.button(c, btn, CS.Anim.icon(15))); }
    }
    if (CS.EdIdiomas) { CS.EdIdiomas.barItems(c, out, btn, sep); }
    out.forEach(function (n) { items.appendChild(n); });
    var kd = kindOf(c);
    kindEl.textContent = kd;
    bar.classList.toggle("ctx-el", c.where === "cell" || c.where === "free");
    bar.classList.toggle("nrf-on", c.where === "cell" && !!c.el.av);
    optBtn.setAttribute("data-tip", "Abre a la derecha lo que no cabe en esta barra");
    var pt = (CS.Capas && CS.Capas.title(c)) || (CS.Narracion && CS.Narracion.title(c)) || panelTitle(c), ph = $("props-h"); if (ph && ph.textContent !== pt) { ph.textContent = pt; }
    roving(null);
    if (had && (!document.activeElement || document.activeElement === document.body || !bar.contains(document.activeElement))) { B.focusKey(had); if (!bar.contains(document.activeElement)) { var cs = ctrls(); if (cs[0]) { roving(cs[0]); cs[0].focus(); } } }
  };
  bar.addEventListener("keydown", function (ev) {
    if (ev.target.closest(".menu-pop") || ev.altKey || ev.ctrlKey || ev.metaKey) { return; }
    var cs = ctrls(), i = cs.indexOf(ev.target);
    if (i < 0) { return; }
    var n = ev.key === "ArrowRight" ? i + 1 : ev.key === "ArrowLeft" ? i - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? cs.length - 1 : null;
    if (n == null) { return; }
    ev.preventDefault();
    n = (n + cs.length) % cs.length;
    curKey = cs[n].getAttribute("data-k") || cs[n].id; roving(cs[n]); cs[n].focus();
  });
  bar.addEventListener("focusin", function (ev) { var b = ev.target.closest("button"); if (b && ctrls().indexOf(b) >= 0) { curKey = b.getAttribute("data-k") || b.id; roving(b); } });
  bar.addEventListener("mousedown", function (ev) { if (E.rtEditing && ev.target.closest(".ctx-fmt")) { ev.preventDefault(); } });

  function mini() {
    var old = $("minibar"), a = document.activeElement, had = old && old.contains(a) ? a.getAttribute("data-k") : null;
    if (old) { old.remove(); }
    var c = ctx(), ov = $("overlay");
    if (!c || !c.el || !ov || E.rtEditing || E.editing || $("stage").hidden) { return; }
    var node = c.where === "cell" ? ov.querySelector('.cell[data-cell="' + c.i + '"]') : ov.querySelector('.el[data-id="' + c.el.id + '"]');
    if (!node) { return; }
    var bs = [];
    function mb(k, d, label, on) { var b = h("button", { type: "button", class: "mb-btn" + (k === "del" ? " danger" : ""), "data-k": k, "aria-label": label, "data-tip": label }, [icon(d)]); b.addEventListener("click", function (ev) { on(b, ev); }); bs.push(b); return b; }
    if (c.where === "cell") {
      var s = c.s, i = c.i;
      mb("move", IC.move, "Mover a otra celda", function (b) {
        var its = s.cells.map(function (e, j) { return j === i ? null : { label: "Celda " + (j + 1) + (e ? ": intercambiar con «" + String(CS.cellElementLabel(e)).slice(0, 40) + "»" : " (vacía)"), on: function () { LE().moveCell(i, j); } }; }).filter(Boolean);
        if (!its.length) { E.toast("Esta maqueta tiene una sola celda: elige otra maqueta en la barra de arriba para mover el elemento."); return; }
        CS.contextMenu(its, b, null, "Mover a otra celda");
      });
      mb("dup", IC.dup, "Duplicar el elemento", function () { LE().dupCell(i); });
      mb("del", IC.del, "Quitar el elemento", function () { LE().removeEl(i); });
    } else {
      var e = c.el;
      mb("up", IC.up, "Traer hacia delante", function () { E.elOps.order(e, 1); B.focusMini("up"); });
      mb("dup", IC.dup, "Duplicar el elemento", function () { E.elOps.dup(e); });
      mb("del", IC.del, "Borrar el elemento", function () { E.elOps.del(e); });
    }
    var m = h("div", { id: "minibar", class: "minibar", role: "toolbar", "aria-label": "Acciones del elemento" }, bs);
    ov.insertBefore(m, node.nextSibling);
    var W = ov.clientWidth, mw = m.offsetWidth || 120, mh = m.offsetHeight || 40;
    var x = Math.max(0, Math.min(W - mw, node.offsetLeft + node.offsetWidth - mw)), y = node.offsetTop - mh - 6;
    if (y < 0) { y = node.offsetTop + 6; m.classList.add("inside"); }
    m.style.left = x + "px"; m.style.top = y + "px";
    bs.forEach(function (b, k) { b.tabIndex = k === 0 ? 0 : -1; });
    m.addEventListener("keydown", function (ev) {
      var k = bs.indexOf(ev.target); if (k < 0) { return; }
      if (ev.key === "Escape") { ev.preventDefault(); var t = node.querySelector(".cell-sel") || node; t.focus(); return; }
      var n = ev.key === "ArrowRight" ? k + 1 : ev.key === "ArrowLeft" ? k - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? bs.length - 1 : null;
      if (n == null) { return; }
      ev.preventDefault(); n = (n + bs.length) % bs.length; bs.forEach(function (b, j) { b.tabIndex = j === n ? 0 : -1; }); bs[n].focus();
    });
    if (had) { B.focusMini(had); }
  }
  B.focusMini = function (k) { var m = $("minibar"), b = m && m.querySelector('[data-k="' + k + '"]'); if (b) { m.querySelectorAll("button").forEach(function (x) { x.tabIndex = x === b ? 0 : -1; }); b.focus(); } };

  E.afterProps = function () { if (X.guardPanel) { X.guardPanel(); } B.render(); };
  E.afterOverlay = function () { mini(); };
  document.addEventListener("focusout", function (ev) { if (ev.target && ev.target.closest && ev.target.closest("#rt-layer")) { setTimeout(function () { if (!E.rtEditing && !E.editing && !$("minibar")) { mini(); } }, 0); } });
  B.mini = mini;
})();
