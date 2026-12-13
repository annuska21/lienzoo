(function () {
  "use strict";
  var CS = window.CS, E = CS.Editor, h = CS.h, $ = CS.$;
  var Q = CS.Quiz = {};

  Q.on = function (p) { return !!p && p.completion === "quiz"; };
  Q.newIntro = function (p) {
    var st = (p && p.quizIntro) || {};
    return { id: CS.uid("s"), type: "qintro", title: CS.str(st.title, 200), text: CS.str(st.text, 2000) };
  };
  Q.zone = function (p) {
    var sl = p.slides, r = sl.length - 1, a = -1, e = r;
    if (Q.on(p)) { for (var i = 0; i < sl.length; i++) { if (sl[i].type === "qintro") { a = i; break; } } }
    if (a >= 0) { for (var j = a + 1; j < r; j++) { if (sl[j].fin === true) { e = j; break; } } }
    return { a: a, r: r, e: e };
  };
  Q.inQuiz = function (p, i) { var z = Q.zone(p); return z.a >= 0 && i > z.a && i < z.e && p.slides[i].type === "question"; };
  Q.isQuizQ = function (p, s) { return Q.inQuiz(p, p.slides.indexOf(s)); };
  Q.fixed = function (p, i) { var s = p.slides[i]; return !!s && (s.type === "result" || s.type === "cover" || s.cover === true || s.type === "qintro" || s.type === "ptintro" || s.type === "itin" || (s.type === "index" && s.fixed === true)); };
  function isIx(s) { return !!s && s.type === "index" && s.fixed === true; }
  Q.IX_MOVE = "El índice va siempre detrás de la portada: no se puede mover. Para quitarlo, desmarca «Índice detrás de la portada» en «Curso».";
  Q.LEAD_MOVE = "La portada va siempre delante del índice: no se puede mover. Para cambiar de portada, desmarca «Índice detrás de la portada» en «Curso», coloca la nueva al principio y vuelve a marcarlo.";
  Q.CV_MOVE = "La portada va siempre la primera: no se puede mover.";
  Q.CV_DEL = "La portada no se elimina: se quita con «Mostrar la portada», en la barra de arriba.";
  Q.IX_DEL = "El índice se pone solo detrás de la portada y se actualiza con las secciones. Para quitarlo, desmarca «Índice detrás de la portada» en «Curso».";
  Q.tailStart = function (p) { var z = Q.zone(p); return z.a >= 0 ? z.a : z.r; };
  Q.questions = function (p) { var z = Q.zone(p), out = []; if (z.a < 0) { return out; } for (var i = z.a + 1; i < z.e; i++) { out.push(p.slides[i]); } return out; };
  Q.count = function (p) { return Q.questions(p).length; };

  Q.norm = function (p) {
    if (!p || !Array.isArray(p.slides)) { return; }
    if (p.completion !== "quiz") { p.completion = "view"; }
    var sl = p.slides;
    var head = CS.Pretest ? CS.Pretest.extract(p) : [];
    var res = null;
    for (var i = 0; i < sl.length; i++) { if (sl[i].type === "result") { if (!res) { res = sl[i]; } } }
    var intro = null;
    sl.forEach(function (s) { if (s.type === "qintro" && !intro) { intro = s; } });
    var body = sl.filter(function (s) { return s.type !== "result" && s.type !== "qintro"; });
    if (!res) { res = CS.newResult(); }
    var fins = [];
    if (res.d === "free") { if (Q.on(p)) { fins = body.filter(function (s) { return s.fin === true && (s.type === "content" || s.type === "layout"); }).slice(0, 1); body = body.filter(function (s) { return fins.indexOf(s) < 0; }); } }
    else { body.forEach(function (s) { delete s.fin; }); }
    if (Q.on(p)) {
      if (!intro) { intro = Q.newIntro(p); }
      var ai = sl.indexOf(intro), inq = [];
      if (ai >= 0) { sl.slice(ai + 1).forEach(function (s) { if (s.type === "question" && typeof s.br !== "number") { inq.push(s); } }); }
      else {
        body.forEach(function (x) { if (x.type === "question" && x.fq0 && typeof x.br !== "number") { inq.push(x); } });
      }
      body = body.filter(function (s) { return inq.indexOf(s) < 0; });
      sl.length = 0;
      Array.prototype.push.apply(sl, head.concat(body, [intro], inq, fins, [res]));
    } else {
      if (intro) { p.quizIntro = { title: intro.title || "", text: intro.text || "" }; }
      sl.length = 0;
      Array.prototype.push.apply(sl, head.concat(body, [res]));
    }
    var z = Q.zone(p);
    var onq = Q.on(p);
    sl.forEach(function (s, j) {
      if (onq) { delete s.fq0; }
      if (s.type === "question") { if (z.a >= 0 && j > z.a && j < z.e) { delete s.graded; } else { s.graded = false; } }
      if (s.type === "layout") { (s.cells || []).forEach(function (c) { if (c && c.kind === "quiz") { c.graded = false; } }); }
    });
  };

  Q.setMode = function (p, mode) {
    if (mode === "quiz" && !Q.on(p)) {
      p.completion = "quiz";
      Q.norm(p);
    } else if (mode !== "quiz" && Q.on(p)) {
      p.slides.forEach(function (s) { delete s.fq0; });
      Q.questions(p).forEach(function (s) { s.fq0 = true; });
      p.completion = "view";
      Q.norm(p);
    }
  };

  Q.score = function (ok, n) { return n ? Math.floor(ok * 100 / n + 1e-9) : 0; };
  Q.need = function (p) { var n = Q.count(p); for (var ok = 0; ok <= n; ok++) { if (n && Q.score(ok, n) >= p.passScore) { return ok; } } return n + 1; };
  Q.warnings = function (p) {
    var out = [];
    if (!Q.on(p)) { return out; }
    var n = Q.count(p), need = Q.need(p);
    if (!n) { out.push({ k: "empty", text: "El cuestionario final está vacío: añade al menos una pregunta con «+ Añadir pregunta al cuestionario». Sin preguntas no se puede aprobar y el curso no se puede exportar." }); }
    else if (need > n) { out.push({ k: "unreachable", text: "Con " + n + (n === 1 ? " pregunta" : " preguntas") + " no se puede llegar a la nota mínima (" + p.passScore + " %). Baja la nota mínima o añade preguntas." }); }
    else if (p.passScore === 0) { out.push({ k: "zero", text: "La nota mínima es 0 %: el alumno aprobará siempre, acierte o no." }); }
    return out;
  };
  Q.needText = function (p) {
    var n = Q.count(p), need = Q.need(p);
    if (!n || need > n) { return ""; }
    return "Para aprobar hay que acertar " + (need === n ? (n === 1 ? "la pregunta" : "las " + n + " preguntas") : need + " de " + n) + " (" + Q.score(need, n) + " %; la nota no se redondea hacia arriba).";
  };
  Q.chips = function (p) {
    var n = Q.count(p);
    return [n + (n === 1 ? " pregunta" : " preguntas"), "Nota mínima: " + p.passScore + " %", "Intentos: " + (p.attempts ? p.attempts : "sin límite"), p.keep === "best" ? "Se guarda la mejor nota" : "Se guarda la última nota"];
  };

  Q.badge = function (p, i) {
    var s = p.slides[i], pb = CS.Pretest && CS.Pretest.badge(p, i);
    if (pb) { return pb; }
    if (isIx(s)) { return { t: "Fijo", c: "fqi" }; }
    if (s.type === "qintro") { return { t: "Presentación", c: "fqi" }; }
    if (s.type === "result") { return Q.on(p) ? { t: "Resultado", c: "" } : { t: "Final", c: "fin" }; }
    var qk = E.quizKind(s);
    return qk === "graded" ? { t: "Final · puntúa", c: "graded" } : qk === "review" ? { t: "Repaso", c: "review" } : { t: "", c: "" };
  };
  Q.label = function (p, i) {
    var s = p.slides[i], pl = CS.Pretest ? CS.Pretest.label(p, i) : "";
    if (pl) { return pl; }
    if (isIx(s)) { return " (índice fijo " + CS.Pretest.ixWhere(p) + ": se actualiza solo con las secciones; se quita en «Curso»)"; }
    if (s.type === "qintro") { return " (cuestionario final: presentación; fijo al final del curso, el alumno no se lo puede saltar)"; }
    if (s.type === "result") { return Q.on(p) ? " (cuestionario final: resultado)" : " (final del curso: no se puede quitar ni mover)"; }
    if (Q.inQuiz(p, i)) { return " (cuestionario final: puntúa)"; }
    return "";
  };
  Q.decorate = function (li, i) {
    var p = E.project, s = p.slides[i], z = Q.zone(p);
    li.classList.remove("fq", "fq-first", "fq-last", "fin-li");
    ["fqhead", "fqadd", "grphead"].forEach(function (c) { var o = li.querySelector("." + c); if (o) { o.remove(); } });
    if (CS.Pretest && CS.Pretest.decorate(li, i)) { return; }
    if (isIx(s) || (CS.Pretest && CS.Pretest.isLead(p, i)) || s.type === "cover" || s.cover === true) { li.draggable = false; return; }
    if (!Q.fixed(p, i) && !(z.a >= 0 && i > z.a)) { return; }
    li.draggable = !Q.fixed(p, i) && !(z.e < z.r && i === z.e);
    if (z.a < 0) {
      li.classList.add("fin-li");
      var fh = h("div", { class: "fqhead finhead", "aria-hidden": "true" });
      fh.appendChild(h("b", { text: "Final del curso" })); fh.appendChild(h("small", { text: "Fijo: siempre la última diapositiva" }));
      li.insertBefore(fh, li.firstChild);
      return;
    }
    li.classList.add("fq");
    if (i === z.a) { li.classList.add("fq-first"); li.insertBefore(CS.Sections.groupHead("@fq", z.r - z.a + 1, "Va siempre al final"), li.firstChild); }
    if (i === z.r) {
      li.classList.add("fq-last");
      var add = h("button", { type: "button", class: "fqadd", tabindex: "-1", "aria-hidden": "true", text: "+ Añadir pregunta al cuestionario" });
      add.addEventListener("click", function () { Q.addQuestion(); });
      li.insertBefore(add, li.firstChild);
    }
    CS.Sections.groupFold(li, "@fq", i === z.a);
  };

  Q.addQuestion = function () {
    var p = E.project;
    if (!Q.on(p)) {
      CS.App.confirm("¿Añadir un cuestionario final?", "El curso pasará a completarse al aprobar el cuestionario final y solo puntuarán sus preguntas. Las preguntas del resto del curso seguirán siendo de repaso. Puedes cambiarlo en «Curso» y deshacerlo con Ctrl+Z.", "Añadir el cuestionario", function () {
        CS.History.commit(); Q.setMode(p, "quiz"); E.dirty = true; Q.addQuestion();
      });
      return;
    }
    CS.History.commit();
    var s = CS.newQuestion("single", p.lang), z = Q.zone(p), first = Q.count(p) === 0;
    var cur = p.slides[E.cur], lq = Q.questions(p).slice(-1)[0];
    var ev = cur && Q.inQuiz(p, E.cur) && secIdx(p, cur.ev) >= 0 ? cur.ev : cur && secIdx(p, cur.sec) >= 0 ? cur.sec : lq && secIdx(p, lq.ev) >= 0 ? lq.ev : secList(p).length ? secList(p)[secList(p).length - 1].id : "";
    if (ev) { s.ev = ev; z = { e: blockAt(p, Q.questions(p), z.e, ev) }; }
    p.slides.splice(z.e, 0, s);
    Q.norm(p);
    E.cur = p.slides.indexOf(s); E.sel = null; E.dirty = true; CS.History.commit();
    CS.Sections.open(E.cur);
    E.renderThumbs(); E.renderSlide();
    E.announce("Pregunta añadida al cuestionario final (puntúa). " + (first ? "Es la primera: la nota sale solo de las preguntas del cuestionario." : "Ahora tiene " + Q.count(p) + " preguntas."));
    var f = $("qeditor").querySelector("textarea, input, select"); if (f) { f.focus(); }
  };

  Q.guardMove = function (from, to, run) {
    var p = E.project, s = p.slides[from];
    if (!s) { return false; }
    if (isIx(s)) { if (CS.Mover) { CS.Mover.say(Q.IX_MOVE); } else { E.announce(Q.IX_MOVE); } return true; }
    if (CS.Pretest && CS.Pretest.isLead(p, from)) { if (CS.Mover) { CS.Mover.say(Q.LEAD_MOVE); } else { E.announce(Q.LEAD_MOVE); } return true; }
    if (CS.Pretest && CS.Pretest.guardMove(from, to, run)) { return true; }
    if (s.type === "cover" || s.cover === true) { if (CS.Mover) { CS.Mover.say(Q.CV_MOVE); } else { E.announce(Q.CV_MOVE); } return true; }
    if (s.fin === true && Q.on(p) && Q.zone(p).e === from) { var fm = "La pantalla final en lienzo libre va siempre detrás de las preguntas del cuestionario final: no se puede mover."; if (CS.Mover) { CS.Mover.say(fm); } else { E.announce(fm); } return true; }
    if (Q.fixed(p, from)) {
      E.announce(s.type === "qintro" ? "La presentación del cuestionario final va siempre al final: no se puede mover." : Q.on(p) ? "La pantalla de resultado va siempre al final del cuestionario." : "«Has llegado al final» es siempre la última diapositiva: no se puede mover.");
      return true;
    }
    to = Math.min(to, p.slides.length - 2);
    var sim = p.slides.slice(); sim.splice(from, 1); sim.splice(to, 0, s);
    var z0 = Q.zone(p), ai = z0.a >= 0 ? sim.indexOf(p.slides[z0.a]) : -1, ri = z0.e < z0.r ? sim.indexOf(p.slides[z0.e]) : sim.length - 1;
    var after = ai >= 0 && to > ai && to < ri, before = Q.inQuiz(p, from);
    if (after && (s.type !== "question" || typeof s.br === "number")) { E.announce("En el cuestionario final solo puede haber preguntas."); return true; }
    if (after === before) { return false; }
    CS.App.message(after ? "¿Mover la pregunta al cuestionario final?" : "¿Sacar la pregunta del cuestionario final?",
      after ? "Pasará a puntuar: contará para la nota del curso. Quedará como pregunta " + (to - ai) + " de " + (Q.count(p) + 1) + " del cuestionario. Puedes deshacerlo con Ctrl+Z." : "Pasará a ser de repaso: el alumno la responde para practicar, pero no cuenta para la nota. Quedará justo delante del cuestionario final. Puedes deshacerlo con Ctrl+Z.",
      [{ label: "Cancelar", ghost: true }, { label: after ? "Mover al cuestionario" : "Sacar del cuestionario", on: function () { if (after && !s.ev && s.sec) { E.beforeMove = function () { s.ev = s.sec; }; } run(); E.announce(after ? "La pregunta está en el cuestionario final: ahora puntúa." : "La pregunta ha salido del cuestionario final: ahora es de repaso."); } }], false, true);
    return true;
  };
  Q.guardDelete = function (i) {
    var p = E.project, s = p.slides[i];
    if (isIx(s)) { if (CS.Mover) { CS.Mover.say(Q.IX_DEL); } else { E.announce(Q.IX_DEL); } return true; }
    if (CS.Pretest && CS.Pretest.guardDelete(i)) { return true; }
    if (!s || !Q.fixed(p, i)) { return false; }
    if (s.type === "cover" || s.cover === true) { E.announce(Q.CV_DEL); return true; }
    E.announce(s.type === "qintro" ? "La presentación del cuestionario final no se puede eliminar. Para quitar el cuestionario, en «Curso» elige «Al ver todas las diapositivas»." :
      Q.on(p) ? "La pantalla de resultado del cuestionario final no se puede eliminar." : "«Has llegado al final» no se puede eliminar: el curso termina siempre en ella. Puedes cambiar su texto y su imagen.");
    return true;
  };

  function tf(s, label, key, ph, multi, max, id) {
    var i = multi ? h("textarea", { rows: "3", maxlength: String(max), placeholder: ph }) : h("input", { type: "text", maxlength: String(max), placeholder: ph });
    i.value = s[key] || "";
    i.addEventListener("input", function () { s[key] = i.value; E.touch(); });
    i.id = id;
    return h("div", { class: "field" }, [h("label", { for: id, text: label }), i]);
  }
  function chipsRow(p) {
    return h("ul", { class: "fqchips", "aria-label": "Datos automáticos del cuestionario" }, Q.chips(p).map(function (t) { return h("li", { text: t }); }));
  }
  function warnBox(p) {
    var w = Q.warnings(p);
    return w.length ? h("div", { class: "fqwarn" }, w.map(function (x) { return h("p", { class: "msg warn", "data-warn": x.k, text: x.text }); })) : null;
  }
  Q.renderIntroEditor = function (card, s) {
    var p = E.project;
    card.appendChild(h("p", { class: "eyebrow", text: "Cuestionario final" }));
    card.appendChild(h("h2", { class: "qh", text: "Presentación del cuestionario" }));
    card.appendChild(h("p", { class: "hint", text: "Es lo primero que ve el alumno al llegar al cuestionario final." }));
    card.appendChild(tf(s, "Título", "title", CS.ct("Comprueba lo que has aprendido", E.project ? E.project.lang : "es"), false, 200, "qi-title"));
    card.appendChild(tf(s, "Texto de introducción", "text", "Por ejemplo: Responde a estas preguntas para terminar el curso.", true, 2000, "qi-text"));
    card.appendChild(h("p", { class: "hint", text: "Los datos se ponen solos y el alumno los ve junto al botón «Empezar el cuestionario»:" }));
    card.appendChild(chipsRow(p));
    var nt = Q.needText(p); if (nt) { card.appendChild(h("p", { class: "hint", text: nt })); }
    var wb = warnBox(p); if (wb) { card.appendChild(wb); }
    card.appendChild(h("div", { class: "row-actions start" }, [
      h("button", { type: "button", class: "btn sm", id: "qi-add", text: "+ Añadir pregunta al cuestionario", onclick: function () { Q.addQuestion(); } }),
      h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } })
    ]));
  };
  Q.renderEndEditor = function (card, s, field, pickerOpts) {
    card.appendChild(h("p", { class: "eyebrow", text: "Final del curso" }));
    card.appendChild(h("h2", { class: "qh", text: "Pantalla final" }));
    card.appendChild(h("p", { class: "hint", text: "El curso termina en esta diapositiva: se puede cambiar el texto, la imagen y el diseño, pero no mover. Al verla, el LMS recibe «completado» (si el alumno ha visto todas las diapositivas). No se envía nota." }));
    var slot = CS.Img.slots(s).filter(function (x) { return x.key === "endImg"; })[0];
    if (slot) { card.appendChild(CS.ImagePicker.field(slot, pickerOpts())); }
    card.appendChild(tf(s, "Título", "endTitle", "Has llegado al final", false, 200, "r-endTitle"));
    card.appendChild(tf(s, "Mensaje", "endMsg", "Has visto todas las páginas del curso. Pulsa «Terminar» para cerrar.", true, 1000, "r-endMsg"));
  };
  Q.propsFor = function (s) {
    var p = E.project, sec = E.ui.section;
    if (s.type === "ptintro" || s.type === "itin") { return CS.Pretest.propsFor(s); }
    if (s.type === "qintro") {
      return sec("Cuestionario final", [
        E.nameField(s, "p-name"),
        h("p", { class: "hint", text: "Presentación del cuestionario. Va siempre al final del curso, delante de sus preguntas." }),
        h("p", { class: "kv" }, [h("span", { text: "Preguntas" }), h("b", { text: String(Q.count(p)) })]),
        h("p", { class: "kv" }, [h("span", { text: "Nota mínima" }), h("b", { text: p.passScore + " %" })]),
        h("p", { class: "kv" }, [h("span", { text: "Intentos" }), h("b", { text: p.attempts ? String(p.attempts) : "Sin límite" })]),
        h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } }),
        Q.showOkField(p, "showCorrect", true, "p-showok", "Cuando ya no quedan intentos, con la explicación «Si falla» de la pregunta. Con «Sin límite», nunca se muestra.")
      ]);
    }
    return null;
  };
  Q.showOkField = function (p, key, def, id, hint) {
    var c = h("input", { type: "checkbox", id: id, "aria-describedby": id + "-h" });
    c.checked = def ? p[key] !== false : p[key] === true;
    c.addEventListener("change", function () { p[key] = c.checked; E.touch(); });
    return h("div", { class: "showok-f" }, [h("label", { class: "check", for: id }, [c, " Mostrar la respuesta correcta"]), h("p", { class: "hint", id: id + "-h", text: hint })]);
  };
  Q.gradedInfo = function (q, id) {
    var p = E.project;
    var txt = Q.on(p) ? "Repaso: el alumno la responde para practicar y ve la retroalimentación, pero no cuenta para la nota. Solo puntúan las preguntas del cuestionario final." :
      "Repaso: el alumno la responde para practicar y ve la retroalimentación. Este curso se completa al ver todas las diapositivas y no tiene nota.";
    return h("div", { class: "graded-f", id: id }, [h("p", { class: "fqtag review", text: "Repaso" }), h("p", { class: "hint", id: id + "-hint", text: txt })]);
  };
  function secList(p) { return Array.isArray(p.sections) ? p.sections : []; }
  function secIdx(p, id) { var l = secList(p); for (var k = 0; k < l.length; k++) { if (l[k].id === id) { return k; } } return -1; }
  function secNm(p, id) { var k = secIdx(p, id); return k >= 0 ? CS.au(secList(p)[k].name) : ""; }
  Q.whereOf = function (p, i) { return CS.Pretest && CS.Pretest.isPre(p, i) ? "pre" : Q.inQuiz(p, i) ? "final" : "review"; };
  Q.secOf = function (p, s) { var w = Q.whereOf(p, p.slides.indexOf(s)); var id = w === "review" ? s.sec : s.ev; return secIdx(p, id) >= 0 ? id : ""; };
  function blockAt(p, list, end, ev) {
    var k = secIdx(p, ev), last = -1, next = -1;
    if (k < 0) { return end; }
    list.forEach(function (q) { var j = secIdx(p, q.ev), at = p.slides.indexOf(q); if (j === k) { last = at; } else if (j > k && next < 0) { next = at; } });
    return last >= 0 ? last + 1 : next >= 0 ? next : end;
  }
  var undoInfo = null;
  var FLAGS = ["pt", "pt0", "fq0", "ev", "sec", "graded"];
  function flagsOf(s) { var o = {}; FLAGS.forEach(function (k) { if (Object.prototype.hasOwnProperty.call(s, k)) { o[k] = s[k]; } }); return o; }
  function secCount(p, id) { return p.slides.filter(function (x) { return x.sec === id; }).length; }
  Q.relocate = function (i, to, secId, o) {
    o = o || {};
    var p = E.project, s = p.slides[i], Pt = CS.Pretest, from = Q.whereOf(p, i);
    if (!s || s.type !== "question" || typeof s.br === "number" || (from === to && !o.reseat)) { return; }
    if (secIdx(p, secId) < 0) { secId = ""; }
    if (from === "review" && to !== "review" && s.sec && secIdx(p, s.sec) >= 0 && secCount(p, s.sec) === 1) {
      E.renderProps();
      Q.toast(s, "Es la única diapositiva de «" + secNm(p, s.sec) + "»: añade contenido a la sección antes de moverla.", "", true);
      var r0 = $("p-where-review"); if (r0) { r0.focus(); }
      return;
    }
    CS.History.commit();
    var before = E.cur, on = "", sl = p.slides;
    var info = { id: s.id, prevId: i > 0 ? sl[i - 1].id : null, idx: i, flags: flagsOf(s), from: from };
    var marks0 = sl.filter(function (x) { return x !== s && (x.fq0 || x.pt0); }).map(function (x) { return { id: x.id, fq0: !!x.fq0, pt0: !!x.pt0 }; });
    var pAttr0 = {}; ["ptAfterCover", "pretestPct"].forEach(function (k) { pAttr0[k] = Object.prototype.hasOwnProperty.call(p, k) ? { v: p[k] } : null; });
    if (to === "final" && !Q.on(p)) { sl.forEach(function (x) { if (x !== s) { delete x.fq0; } }); Q.setMode(p, "quiz"); on = "final"; }
    if (to === "pre" && Pt && !Pt.on(p)) { sl.forEach(function (x) { if (x !== s) { delete x.pt0; } }); Pt.setOn(p, true); on = "pre"; }
    info.on = on;
    if (on) {
      info.marks = marks0; info.pAttr = pAttr0;
    }
    sl.splice(sl.indexOf(s), 1);
    delete s.fq0; delete s.pt0; delete s.graded;
    var at;
    if (to === "final") {
      delete s.pt; delete s.sec; if (secId) { s.ev = secId; } else { delete s.ev; }
      var z = Q.zone(p); at = blockAt(p, Q.questions(p), z.e, s.ev);
    } else if (to === "pre") {
      s.pt = true; delete s.sec; if (secId) { s.ev = secId; } else { delete s.ev; }
      var pz = Pt.zone(p); at = blockAt(p, Pt.questions(p), pz.z, s.ev);
    } else {
      delete s.pt; delete s.ev;
      var r = secId ? CS.Sections.range(secId) : [-1, -1];
      at = r[1] >= 0 ? r[1] + 1 : Q.tailStart(p);
      if (secId && r[1] >= 0) { s.sec = secId; } else { delete s.sec; }
    }
    sl.splice(Math.max(0, Math.min(at, sl.length)), 0, s);
    Q.norm(p); if (CS.Sections) { CS.Sections.norm(); } if (CS.Branches) { CS.Branches.norm(p); }
    if (Pt) { Pt.fixPct(p); }
    E.cur = sl.indexOf(s); E.sel = null; E.dirty = true; CS.History.commit(before);
    E.renderThumbs(); E.go(E.cur);
    if (CS.App && CS.App.refreshViews) { CS.App.refreshViews(); }
    info.after = JSON.stringify(E.project);
    var msg = o.reseat ? "Movida junto a las preguntas de «" + secNm(p, s.ev) + "»" : to === "final" ? "Movida al cuestionario final" : to === "pre" ? "Movida al cuestionario inicial" :
      s.sec ? "Movida al final de «" + secNm(p, s.sec) + "»" : "Movida al final del contenido";
    Q.toast(s, msg, on === "final" ? "Cuestionario final activado." : on === "pre" ? "Cuestionario inicial activado." : "");
    undoInfo = info;
    var f = o.reseat ? $("p-where-sec") : document.querySelector("#p-where input[type=radio]:checked"); if (f) { f.focus(); }
  };
  Q.undoMove = function () {
    var u = undoInfo, p = E.project; undoInfo = null;
    if (!u || !p) { return false; }
    if (JSON.stringify(p) === u.after) { CS.History.undo(); return true; }
    var s = p.slides.filter(function (x) { return x.id === u.id; })[0], Pt = CS.Pretest;
    if (!s) { E.announce("No se puede deshacer el movimiento: la pregunta ya no está en el curso."); return false; }
    CS.History.commit();
    var before = E.cur;
    if (u.on === "final" && Q.on(p)) { Q.setMode(p, "view"); }
    if (u.on === "pre" && Pt && Pt.on(p)) { Pt.setOn(p, false); }
    var sl = p.slides;
    if (u.on && u.marks) {
      var mk = {}; u.marks.forEach(function (m) { mk[m.id] = m; });
      sl.forEach(function (x) { if (x === s) { return; } var m = mk[x.id]; if (u.on === "final") { if (m && m.fq0) { x.fq0 = true; } else { delete x.fq0; } } if (u.on === "pre") { if (m && m.pt0 && !x.pt) { x.pt0 = true; } else { delete x.pt0; } } });
      Object.keys(u.pAttr || {}).forEach(function (k) { var a = u.pAttr[k]; if (a) { p[k] = a.v; } else { delete p[k]; } });
    }
    sl.splice(sl.indexOf(s), 1);
    FLAGS.forEach(function (k) { delete s[k]; }); Object.keys(u.flags).forEach(function (k) { s[k] = u.flags[k]; });
    var k = u.prevId ? sl.map(function (x) { return x.id; }).indexOf(u.prevId) : -1;
    var at = u.prevId ? (k >= 0 ? k + 1 : Math.min(u.idx, sl.length)) : 0;
    if (!s.pt && Pt) { at = Math.max(at, Pt.headEnd(p)); }
    sl.splice(Math.min(at, sl.length), 0, s);
    Q.norm(p); if (CS.Sections) { CS.Sections.norm(); } if (CS.Branches) { CS.Branches.norm(p); }
    if (Pt) { Pt.fixPct(p); }
    E.cur = sl.indexOf(s); E.sel = null; E.dirty = true; CS.History.commit(before);
    E.renderThumbs(); E.go(E.cur);
    if (CS.App && CS.App.refreshViews) { CS.App.refreshViews(); }
    E.announce("Movimiento deshecho; lo demás que has cambiado se conserva.");
    return true;
  };

  var tEl = null, tTimer = 0, tSlide = null, tHold = false;
  var WAIT_T = 10000;
  function tArm() { clearTimeout(tTimer); if (!tHold) { tTimer = setTimeout(function () { Q.toastHide(); }, WAIT_T); } }
  function tBuild() {
    var props = $("props"); if (!props) { return null; }
    if (tEl && props.contains(tEl)) { return tEl; }
    tEl = h("div", { class: "qw-toast", id: "qw-toast", role: "status" });
    props.appendChild(tEl);
    tEl.addEventListener("pointerenter", function () { if (tSlide) { tHold = true; clearTimeout(tTimer); } });
    tEl.addEventListener("pointerleave", function () { if (tSlide) { tHold = tEl.contains(document.activeElement); tArm(); } });
    tEl.addEventListener("focusin", function () { tHold = true; clearTimeout(tTimer); });
    tEl.addEventListener("focusout", function (e) { if (tSlide && !tEl.contains(e.relatedTarget)) { tHold = tEl.matches(":hover"); tArm(); } });
    tEl.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); Q.toastHide(true); } });
    return tEl;
  }
  Q.toastRegion = tBuild;
  function backFocus() { var f = document.querySelector("#p-where input[type=radio]:checked") || document.querySelector("#thumbs [aria-current=true]"); if (f) { f.focus(); } }
  Q.toast = function (s, msg, extra, plain) {
    var t = tBuild(); if (!t) { return; }
    tSlide = s.id; tHold = false; undoInfo = null;
    t.textContent = "";
    setTimeout(function () {
      if (tSlide !== s.id) { return; }
      var acts = null;
      if (!plain) {
        var go = h("button", { type: "button", class: "qw-act", id: "qw-go", text: "Ir allí" });
        go.addEventListener("click", function () { var k = E.project.slides.indexOf(s); if (k < 0) { Q.toastHide(); return; } E.go(k); E.focusThumb(k); });
        var un = h("button", { type: "button", class: "qw-act", id: "qw-undo", text: "Deshacer" });
        un.addEventListener("click", function () { var u = undoInfo; Q.toastHide(); undoInfo = u; Q.undoMove(); backFocus(); });
        acts = h("span", { class: "qw-acts" }, [go, un]);
      }
      var x = h("button", { type: "button", class: "qw-x", id: "qw-close", "aria-label": "Cerrar aviso", title: "Cerrar aviso" });
      x.innerHTML = '<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      x.addEventListener("click", function () { Q.toastHide(true); });
      t.appendChild(h("p", { class: "qw-msg" }, [h("span", { class: "qw-t", text: msg }), extra ? h("span", { class: "qw-x2", text: extra }) : null]));
      if (acts) { t.appendChild(acts); }
      t.appendChild(x);
      tArm();
      t.scrollIntoView({ block: "nearest" });
    }, 40);
  };
  Q.toastHide = function (focusBack) {
    clearTimeout(tTimer); tHold = false; undoInfo = null;
    if (!tEl || !tSlide) { return; }
    var had = tEl.contains(document.activeElement);
    tEl.textContent = ""; tSlide = null;
    if (had || focusBack) { if (had) { backFocus(); } }
  };
  Q.toastSync = function () { var s = E.project && E.project.slides[E.cur]; if (tEl && tSlide && (!s || s.id !== tSlide)) { Q.toastHide(); } };

  Q.whereField = function (s, id) {
    var p = E.project, i = p.slides.indexOf(s), w = Q.whereOf(p, i), secs = secList(p), Pt = CS.Pretest;
    var inBranch = typeof s.br === "number";
    var fs = h("fieldset", { class: "qwhere", id: id }, [h("legend", { text: "¿Dónde se usa?" })]);
    function radio(name, val, label, checked, dis) {
      var r = h("input", { type: "radio", name: id + "-" + name, value: val, id: id + "-" + val });
      r.checked = checked; if (dis) { r.disabled = true; }
      return { r: r, l: h("label", { class: "qw-opt", for: r.id }, [r, h("span", { text: label })]) };
    }
    var rv = radio("k", "review", "Repaso", w === "review"), ev = radio("k", "eval", "Evaluación", w !== "review", inBranch);
    fs.appendChild(rv.l); fs.appendChild(ev.l);
    var sub = h("fieldset", { class: "qw-sub", id: id + "-sub" }, [h("legend", { class: "visually-hidden", text: "Evaluación" })]);
    if (w === "review" || inBranch) { sub.disabled = true; }
    var noSec = !secs.length;
    var fin = radio("e", "final", "Cuestionario final", w !== "pre"),
      ini = radio("e", "pre", "Cuestionario inicial", w === "pre", noSec && w !== "pre");
    sub.appendChild(fin.l); sub.appendChild(ini.l);
    var cur = Q.secOf(p, s), sel = null;
    if (!noSec) {
      sel = h("select", { id: id + "-sec" });
      if (w === "pre" || !cur) { sel.appendChild(h("option", { value: "", text: "Elige una sección…" })); }
      secs.forEach(function (x, n) { sel.appendChild(h("option", { value: x.id, text: (n + 1) + " · " + CS.au(x.name) })); });
      sel.value = cur;
      sub.appendChild(h("div", { class: "qw-sec" }, [h("label", { for: sel.id, text: "Sección" }), sel]));
      if (w === "pre" && !cur) { var wid = id + "-warn"; sel.setAttribute("aria-invalid", "true"); sel.setAttribute("aria-describedby", wid); sub.appendChild(h("p", { class: "msg warn", id: wid, text: "Falta elegir la sección: sin ella no se puede exportar." })); }
    } else if (w === "pre") {
      sub.appendChild(h("p", { class: "msg warn", text: "Organiza el curso en secciones para elegir qué sección evalúa." }));
    } else {
      ini.r.setAttribute("aria-describedby", id + "-nosec");
      sub.appendChild(h("p", { class: "hint qw-hint", id: id + "-nosec", text: "El cuestionario inicial necesita secciones." }));
    }
    fs.appendChild(sub);
    tBuild();
    if (inBranch) { fs.appendChild(h("p", { class: "hint", text: "Dentro de una respuesta de una decisión, solo repaso." })); }
    function evTarget() { return ini.r.checked && !ini.r.disabled ? "pre" : "final"; }
    function secVal() { return sel && sel.value ? sel.value : (w === "review" ? (s.sec || "") : ""); }
    function fallbackSec(to) { var v = secVal(); if (v) { return v; } if (!secs.length) { return ""; } return to === "pre" || w === "pre" ? secs[0].id : secs[secs.length - 1].id; }
    rv.r.addEventListener("change", function () { if (rv.r.checked) { Q.relocate(E.project.slides.indexOf(s), "review", fallbackSec("review")); } });
    ev.r.addEventListener("change", function () { if (ev.r.checked) { var t = evTarget(); Q.relocate(E.project.slides.indexOf(s), t, fallbackSec(t)); } });
    fin.r.addEventListener("change", function () { if (fin.r.checked && w !== "review") { Q.relocate(E.project.slides.indexOf(s), "final", fallbackSec("final")); } });
    ini.r.addEventListener("change", function () { if (ini.r.checked && w !== "review") { Q.relocate(E.project.slides.indexOf(s), "pre", fallbackSec("pre")); } });
    if (sel) {
      sel.addEventListener("change", function () {
        if (w === "review") { return; }
        if (sel.value) { if (Pt) { Pt.lastEv = sel.value; } Q.relocate(E.project.slides.indexOf(s), w, sel.value, { reseat: true }); return; }
        CS.History.commit(); delete s.ev; E.dirty = true; CS.History.commit();
        E.renderThumbs(); E.renderProps(); if (CS.App && CS.App.refreshViews) { CS.App.refreshViews(); }
        E.announce(sel.value ? "Sección: «" + secNm(p, sel.value) + "»." : "Sin sección.");
        var again = $(id + "-sec"); if (again) { again.focus(); }
      });
    }
    return fs;
  };

  Q.moveIn = function (i) { var p = E.project; E.reorder(i, Q.zone(p).e - 1, false); };
  Q.moveOut = function (i) { var p = E.project; E.reorder(i, Q.zone(p).a, false); };
})();
