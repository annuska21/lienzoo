(function () {
  "use strict";
  var CS = window.CS, E = CS.Editor, h = CS.h, $ = CS.$;
  var Pt = CS.Pretest = {};
  var MIN_PRE = 3, MIN_QUIZ = 2, MAX_PRE = 80;
  Pt.MAX = MAX_PRE;

  Pt.on = function (p) { return !!p && p.pretest === true; };
  Pt.rawPct = function (p) { var n = Math.round(Number(p && p.pretestPct)); return isFinite(n) && n >= 1 && n <= 100 ? n : 80; };
  Pt.minPct = function (p) { return CS.Quiz.on(p) ? Math.max(1, Math.min(100, Math.round(Number(p.passScore) || 0))) : 1; };
  Pt.pct = function (p) { return Math.max(Pt.rawPct(p), Pt.minPct(p)); };
  Pt.fixPct = function (p) { if (!Pt.on(p)) { return false; } var m = Pt.pct(p); if (p.pretestPct !== m) { p.pretestPct = m; return true; } return false; };
  Pt.newIntro = function (p) { var st = (p && p.ptIntro) || {}; return { id: CS.uid("s"), type: "ptintro", title: CS.str(st.title, 200), text: CS.str(st.text, 2000) }; };
  Pt.newItin = function () { return { id: CS.uid("s"), type: "itin" }; };
  Pt.zone = function (p) {
    var a = -1, z = -1;
    if (Pt.on(p)) { p.slides.forEach(function (s, i) { if (s.type === "ptintro" && a < 0) { a = i; } if (s.type === "itin" && z < 0) { z = i; } }); }
    return { a: a, z: z };
  };
  Pt.isIx = function (s) { return !!s && s.type === "index" && s.fixed === true; };
  Pt.ixOn = function (p) { return !!p && p.fixedIndex === true; };
  Pt.newIx = function () { return { id: CS.uid("s"), type: "index", fixed: true }; };
  Pt.ixPos = function (p) { for (var i = 0; i < p.slides.length; i++) { if (Pt.isIx(p.slides[i])) { return i; } } return -1; };
  Pt.AUTO_N = 3;
  Pt.where = function (p) { var a = Pt.zone(p).a; return a > 0 && Pt.isIx(p.slides[a - 1]) ? "detrás del índice" : a > 0 ? "detrás de la portada" : "al principio del curso"; };
  Pt.ixWhere = function (p) { return Pt.ixPos(p) > 0 ? "detrás de la portada" : "al principio del curso"; };
  Pt.ALL = "Quien supere aquí todas las secciones termina el curso sin hacer el cuestionario final.";
  Pt.headEnd = function (p) { var z = Pt.zone(p); return Math.max(z.z >= 0 ? z.z + 1 : 0, Pt.ixPos(p) + 1, p.slides[0] && (p.slides[0].type === "cover" || p.slides[0].cover === true) ? 1 : 0); };
  Pt.isPre = function (p, i) { var z = Pt.zone(p); return z.a >= 0 && i > z.a && i < z.z && p.slides[i].type === "question"; };
  Pt.isPreQ = function (p, s) { return Pt.isPre(p, p.slides.indexOf(s)); };
  Pt.fixed = function (p, i) { var s = p.slides[i]; return !!s && (s.type === "ptintro" || s.type === "itin"); };
  Pt.questions = function (p) { var z = Pt.zone(p), out = []; if (z.a < 0) { return out; } for (var i = z.a + 1; i < z.z; i++) { out.push(p.slides[i]); } return out; };
  Pt.count = function (p) { return Pt.questions(p).length; };

  Pt.extract = function (p) {
    var sl = p.slides, dcv = null;
    sl.forEach(function (s) { if ((s.type === "cover" || s.cover === true) && !dcv) { dcv = s; } else if (s.cover === true) { delete s.cover; } });
    if (dcv) {
      var noCv = sl.filter(function (s) { return s !== dcv && s.type !== "cover"; }); sl.length = 0; Array.prototype.push.apply(sl, noCv);
      delete dcv.sec;
      if (Pt.on(p) || Pt.ixOn(p)) { p.ptAfterCover = true; }
    }
    var head = extract0(p, !!dcv);
    return dcv ? [dcv].concat(head) : head;
  };
  function extract0(p, noLead) {
    var sl = p.slides;
    var ixs = sl.filter(Pt.isIx), ixAt = ixs.length ? sl.indexOf(ixs[0]) : -1, orig = sl.slice();
    var ix = Pt.ixOn(p) ? (ixs[0] || Pt.newIx()) : null;
    if (ixs.length) { var noIx = sl.filter(function (s) { return !Pt.isIx(s); }); sl.length = 0; Array.prototype.push.apply(sl, noIx); }
    function coverOk(c) { return !!c && c.type !== "itin" && c.type !== "ptintro" && c.type !== "result" && c.type !== "qintro" && c.type !== "index" && !c.pt && Pt.isCover(c); }
    var before = ixAt > 0 ? orig.slice(0, ixAt).filter(function (x) { return x.type !== "ptintro" && x.type !== "itin" && !(x.type === "question" && x.pt === true && Pt.on(p)); }) : [];
    var ixLead = !noLead && before.length && p.ptAfterCover && coverOk(before[0]) ? before[0] : null;
    if (ixLead) { delete ixLead.sec; }
    if (!Pt.on(p)) {
      var oldI = sl.filter(function (s) { return s.type === "ptintro"; })[0];
      if (oldI) { p.ptIntro = { title: oldI.title || "", text: oldI.text || "" }; }
      var keep = sl.filter(function (s) { return s.type !== "ptintro" && s.type !== "itin"; });
      keep.forEach(function (s) { if (s.pt) { delete s.pt; s.pt0 = true; } });
      sl.length = 0; Array.prototype.push.apply(sl, keep);
      if (!ix) { return []; }
      var lead0 = noLead ? null : ixAt >= 0 ? ixLead : coverOk(sl[0]) ? sl[0] : null;
      if (ixAt < 0 && !noLead) { if (lead0) { p.ptAfterCover = true; } else { delete p.ptAfterCover; } }
      if (lead0) { sl.splice(sl.indexOf(lead0), 1); }
      return (lead0 ? [lead0] : []).concat([ix]);
    }
    var intro = sl.filter(function (s) { return s.type === "ptintro"; })[0], itin = sl.filter(function (s) { return s.type === "itin"; })[0];
    var fresh = !intro;
    var lead = null;
    if (p.ptAfterCover && !noLead) {
      var ii = intro ? sl.indexOf(intro) : -1;
      var cand = intro ? (ii > 0 ? sl[0] : null) : sl.filter(function (s) { return s.type !== "itin" && !s.pt; })[0];
      if (cand && cand.type !== "itin" && cand.type !== "result" && cand.type !== "qintro" && Pt.isCover(cand) && !(intro && ii > 1)) { lead = cand; }
    }
    if (ixAt >= 0) { lead = ixLead; }
    var qs = sl.filter(function (s) { return s.type === "question" && typeof s.br !== "number" && (s.pt === true || (fresh && s.pt0)); });
    var rest = sl.filter(function (s) { return s.type !== "ptintro" && s.type !== "itin" && qs.indexOf(s) < 0 && s !== lead; });
    rest.forEach(function (s) { delete s.pt; delete s.pt0; });
    qs.forEach(function (s) { s.pt = true; delete s.pt0; delete s.sec; });
    sl.length = 0; Array.prototype.push.apply(sl, rest);
    return (lead ? [lead] : []).concat(ix ? [ix] : [], [intro || Pt.newIntro(p)], qs, [itin || Pt.newItin()]);
  }
  Pt.setIndex = function (p, on, manual) {
    if (manual) { p.fixedIndexManual = true; }
    if (!!on === Pt.ixOn(p)) { if (manual) { p.fixedIndex = !!on; } return false; }
    if (on && !Pt.on(p)) { var f0 = p.slides.filter(function (x) { return !Pt.isIx(x); })[0]; if (f0 && f0.type !== "result" && Pt.isCover(f0)) { p.ptAfterCover = true; } else { delete p.ptAfterCover; } }
    p.fixedIndex = !!on;
    if (!on && !manual) { delete p.fixedIndex; }
    Pt.converted = 0;
    if (on && manual && Pt.ixPos(p) < 0) {
      var mi = p.slides.filter(function (x) { return x.type === "index" && !x.fixed; })[0];
      if (mi) {
        Pt.converted = p.slides.indexOf(mi) + 1;
        p.slides.splice(p.slides.indexOf(mi), 1); mi.fixed = true; delete mi.sec;
        var c0 = p.slides[0], lead = !!c0 && c0.type !== "result" && c0.type !== "ptintro" && c0.type !== "index" && !c0.pt && Pt.isCover(c0) && (!Pt.on(p) || p.ptAfterCover);
        if (lead) { p.ptAfterCover = true; }
        p.slides.splice(lead ? 1 : 0, 0, mi);
      }
    }
    CS.Quiz.norm(p);
    return true;
  };
  Pt.isLead = function (p, i) { return i === 0 && Pt.ixPos(p) === 1; };
  Pt.LEAD_DEL = "El índice queda al principio del curso.";
  Pt.askIndex = function (p) {
    return !!p && !p.fixedIndexManual && !Pt.ixOn(p) && !p.slides.some(function (s) { return s.type === "index"; });
  };
  Pt.setOn = function (p, on) {
    if (!!on === Pt.on(p)) { return; }
    p.pretest = !!on;
    if (on && !p.pretestPct) { p.pretestPct = 80; }
    if (on && Pt.ixPos(p) < 0) { var f0 = p.slides.filter(function (x) { return x.type !== "ptintro" && x.type !== "itin" && !x.pt; })[0]; if (f0 && Pt.isCover(f0)) { p.ptAfterCover = true; } else { delete p.ptAfterCover; } }
    CS.Quiz.norm(p);
  };
  Pt.isCover = function (s) {
    if (!s || typeof s.br === "number") { return false; }
    if (s.type === "cover") { return true; }
    if (s.type === "content") { return !(s.elements || []).some(function (e) { return e && e.kind === "video"; }); }
    if (s.type === "layout") { var cs = (s.cells || []).filter(Boolean); return cs.length > 0 && cs.every(function (e) { return e.kind === "text" || e.kind === "image" || e.kind === "imagetext"; }); }
    return false;
  };

  Pt.secs = function (p) { return Array.isArray(p.sections) ? p.sections : []; };
  function secById(p, id) { return Pt.secs(p).filter(function (x) { return x.id === id; })[0] || null; }
  Pt.secName = function (p, id) { var x = secById(p, id); return x ? CS.au(x.name) : ""; };
  Pt.perSection = function (p) {
    var rows = Pt.secs(p).map(function (x) { return { sec: x, pre: 0, quiz: 0 }; });
    function add(s, k) { var r = rows.filter(function (x) { return x.sec.id === s.ev; })[0]; if (r) { r[k]++; } }
    Pt.questions(p).forEach(function (s) { add(s, "pre"); });
    if (CS.Quiz.on(p)) { CS.Quiz.questions(p).forEach(function (s) { add(s, "quiz"); }); }
    return rows;
  };
  Pt.warnings = function (p) {
    var out = [];
    if (!Pt.on(p)) { return out; }
    var pct = Pt.pct(p);
    if (pct < 60) { out.push({ k: "low", text: "Con menos de un 60 % el alumno puede saltarse secciones que no domina. Se recomienda un 80 %." }); }
    if (!Pt.secs(p).length) { out.push({ k: "nosec", text: "El cuestionario inicial evalúa secciones: organiza el curso en secciones (clic derecho en una diapositiva › «Añadir sección»)." }); return out; }
    var n = Pt.count(p);
    if (!n) { out.push({ k: "empty", text: "El cuestionario inicial está vacío: añade preguntas con «+ Añadir pregunta al cuestionario inicial» y elige en cada una qué sección evalúa." }); }
    var noEv = Pt.questions(p).filter(function (s) { return !secById(p, s.ev); }).length;
    if (noEv) { out.push({ k: "noev", text: (noEv === 1 ? "1 pregunta" : noEv + " preguntas") + " del cuestionario inicial no " + (noEv === 1 ? "tiene" : "tienen") + " sección en «¿Dónde se usa?» › «Sección»." }); }
    Pt.perSection(p).forEach(function (r) {
      if (r.pre > 0 && r.pre < MIN_PRE) { out.push({ k: "few", sec: r.sec.id, text: "«" + CS.au(r.sec.name) + "» tiene " + r.pre + (r.pre === 1 ? " pregunta" : " preguntas") + " en el cuestionario inicial: con menos de 3 la exención no es fiable (se recomiendan de 3 a 5)." }); }
      if (r.pre > 0 && r.sec.noSkip) { out.push({ k: "noskip", sec: r.sec.id, text: "«" + CS.au(r.sec.name) + "» no se puede saltar: sus preguntas del cuestionario inicial no eximen de verla." }); }
      if (r.pre > 0 && !r.sec.noSkip && CS.Quiz.on(p) && r.quiz < MIN_QUIZ) { out.push({ k: "fewq", sec: r.sec.id, text: "«" + CS.au(r.sec.name) + "» tiene " + r.quiz + (r.quiz === 1 ? " pregunta" : " preguntas") + " en el cuestionario final: se recomiendan al menos 2 (elige la sección en «¿Dónde se usa?» de cada pregunta)." }); }
    });
    return out;
  };
  Pt.errors = function (p) {
    if (!Pt.on(p)) { return []; }
    var e = [];
    if (!Pt.secs(p).length) { e.push("El cuestionario inicial necesita que el curso esté organizado en secciones."); }
    else if (!Pt.count(p)) { e.push("El cuestionario inicial está vacío: añade al menos una pregunta o desactívalo en «Curso»."); }
    else if (Pt.questions(p).some(function (s) { return !secById(p, s.ev); })) { e.push("Cada pregunta del cuestionario inicial necesita su «Sección» (en «¿Dónde se usa?»)."); }
    if (Pt.count(p) > MAX_PRE) { e.push("El cuestionario inicial tiene " + Pt.count(p) + " preguntas. El máximo es " + MAX_PRE + "."); }
    return e;
  };

  Pt.badge = function (p, i) {
    var s = p.slides[i];
    if (s.type === "ptintro") { return { t: "Presentación", c: "fqi" }; }
    if (s.type === "itin") { return { t: Pt.ixOn(p) ? "Al índice" : "Itinerario", c: "fqi" }; }
    if (Pt.isPre(p, i)) { return { t: "Inicial · puntúa", c: "pt" }; }
    return null;
  };
  Pt.label = function (p, i) {
    var s = p.slides[i];
    if (s.type === "ptintro") { return " (cuestionario inicial: presentación; fija " + Pt.where(p) + ")"; }
    if (s.type === "itin") { return Pt.ixOn(p) ? " (cuestionario inicial: al terminarlo, el alumno vuelve al índice; se crea sola, no se puede quitar ni mover)" : " (cuestionario inicial: «Tu itinerario», se crea solo; no se puede quitar ni mover)"; }
    if (Pt.isPre(p, i)) { var n = Pt.secName(p, s.ev); return " (cuestionario inicial; si supera la sección, sus aciertos cuentan para la nota" + (n ? "; evalúa «" + n + "»" : "; falta la sección que evalúa") + ")"; }
    return "";
  };
  Pt.decorate = function (li, i) {
    var p = E.project, z = Pt.zone(p);
    li.classList.remove("ptb");
    ["pthead", "ptadd", "grphead"].forEach(function (c) { var o = li.querySelector("." + c); if (o) { o.remove(); } });
    if (z.a < 0 || i < z.a || i > z.z) { return false; }
    li.classList.add("fq", "ptb");
    li.draggable = !Pt.fixed(p, i);
    if (i === z.a) { li.classList.add("fq-first"); li.insertBefore(CS.Sections.groupHead("@pt", z.z - z.a + 1, z.a > 0 ? "Va siempre detrás de la portada" : "Va siempre al principio"), li.firstChild); }
    if (i === z.z) {
      li.classList.add("fq-last");
      var add = h("button", { type: "button", class: "fqadd ptadd", tabindex: "-1", "aria-hidden": "true", text: "+ Añadir pregunta al cuestionario inicial" });
      add.addEventListener("click", function () { Pt.addQuestion(); });
      li.insertBefore(add, li.firstChild);
    }
    CS.Sections.groupFold(li, "@pt", i === z.a);
    return true;
  };

  Pt.addQuestion = function () {
    var p = E.project;
    if (!Pt.on(p)) {
      CS.App.confirm("¿Activar el cuestionario inicial?", "El curso empezará (detrás de la portada, si la hay) con un cuestionario con preguntas de cada sección. Las secciones que el alumno supere quedarán como opcionales. Puedes cambiarlo en «Curso» y deshacerlo con Ctrl+Z.", "Activar el cuestionario", function () {
        CS.History.commit(); Pt.setOn(p, true); E.dirty = true; Pt.addQuestion();
      });
      return;
    }
    CS.History.commit();
    var s = CS.newQuestion("single", p.lang), z = Pt.zone(p), cur = p.slides[E.cur];
    s.pt = true;
    var prev = cur && Pt.isPreQ(p, cur) ? cur : null;
    if (prev && secById(p, prev.ev)) { s.ev = prev.ev; }
    else if (cur && secById(p, cur.sec)) { s.ev = cur.sec; }
    else if (secById(p, Pt.lastEv)) { s.ev = Pt.lastEv; }
    else { var lq = Pt.questions(p).slice(-1)[0]; if (lq && secById(p, lq.ev)) { s.ev = lq.ev; } }
    p.slides.splice(z.z, 0, s);
    CS.Quiz.norm(p);
    E.cur = p.slides.indexOf(s); E.sel = null; E.dirty = true; CS.History.commit();
    CS.Sections.open(E.cur);
    E.renderThumbs(); E.renderSlide();
    E.announce("Pregunta añadida al cuestionario inicial. Ahora tiene " + Pt.count(p) + (Pt.count(p) === 1 ? " pregunta." : " preguntas.") + (s.ev ? " Sección: «" + Pt.secName(p, s.ev) + "»." : " Elige su «Sección» en «¿Dónde se usa?»."));
    var f = $("qeditor").querySelector("textarea, input, select"); if (f) { f.focus(); }
  };
  Pt.guardMove = function (from, to, run) {
    var p = E.project, s = p.slides[from];
    if (!s || !Pt.on(p)) { return false; }
    if (Pt.fixed(p, from)) { E.announce(s.type === "ptintro" ? "La presentación del cuestionario inicial va siempre al principio del curso (detrás de la portada, si la hay): no se puede mover." : "«Tu itinerario» va siempre detrás del cuestionario inicial: no se puede mover."); return true; }
    var z0 = Pt.zone(p), sim = p.slides.slice(); sim.splice(from, 1); sim.splice(to, 0, s);
    var zi = sim.indexOf(p.slides[z0.z]), inside = to < zi, before = Pt.isPre(p, from);
    if (inside && (s.type !== "question" || typeof s.br === "number")) { E.announce("En el cuestionario inicial solo puede haber preguntas."); return true; }
    if (inside === before) { return false; }
    CS.App.message(inside ? "¿Mover la pregunta al cuestionario inicial?" : "¿Sacar la pregunta del cuestionario inicial?",
      inside ? "Servirá para saber si el alumno ya domina una sección: en las secciones que supere, lo que acierte cuenta para la nota final. Elige su «Sección» en «¿Dónde se usa?». Puedes deshacerlo con Ctrl+Z." :
        "Pasará a ser una pregunta de repaso del curso y quedará justo después del cuestionario inicial, o donde la sueltes si la arrastras. Puedes deshacerlo con Ctrl+Z.",
      [{ label: "Cancelar", ghost: true }, { label: inside ? "Mover al cuestionario" : "Sacar del cuestionario", on: function () {
        E.beforeMove = function () { if (inside) { s.pt = true; if (!s.ev && secById(p, s.sec)) { s.ev = s.sec; } } else { delete s.pt; } };
        run(); E.announce(inside ? "La pregunta está en el cuestionario inicial." : "La pregunta ha salido del cuestionario inicial: ahora es de repaso.");
      } }], false, true);
    return true;
  };
  Pt.moveIn = function (i) { E.reorder(i, Pt.zone(E.project).z, false); };
  Pt.moveOut = function (i) { E.reorder(i, Pt.zone(E.project).z, false); };
  Pt.guardDelete = function (i) {
    var p = E.project, s = p.slides[i];
    if (!s || !Pt.fixed(p, i)) { return false; }
    E.announce(s.type === "ptintro" ? "La presentación del cuestionario inicial no se puede eliminar. Para quitar el cuestionario, desactívalo en «Curso»." : "«Tu itinerario» se crea solo después del cuestionario inicial: no se puede eliminar.");
    return true;
  };

  function tf(s, label, key, ph, multi, max, id) {
    var i = multi ? h("textarea", { rows: "3", maxlength: String(max), placeholder: ph }) : h("input", { type: "text", maxlength: String(max), placeholder: ph });
    i.value = s[key] || "";
    i.addEventListener("input", function () { s[key] = i.value; E.touch(); });
    i.id = id;
    return h("div", { class: "field" }, [h("label", { for: id, text: label }), i]);
  }
  Pt.chips = function (p) { var n = Pt.count(p); return [n + (n === 1 ? " pregunta" : " preguntas"), "Superar una sección: " + Pt.pct(p) + " %", "En lo superado, los aciertos cuentan para la nota"]; };
  function need(n, pct) { for (var ok = 1; ok <= n; ok++) { if (Math.floor(ok * 100 / n + 1e-9) >= pct) { return ok; } } return n; }
  Pt.need = need;
  Pt.table = function (p) {
    var quiz = CS.Quiz.on(p), rows = Pt.perSection(p);
    if (!rows.length) { return null; }
    var tb = h("table", { class: "pttable" }), hr = h("tr");
    tb.appendChild(h("caption", { text: "Preguntas por sección" }));
    ["Sección", "Cuestionario inicial"].concat(quiz ? ["Cuestionario final"] : []).concat(["Qué ve el alumno"]).forEach(function (t) { hr.appendChild(h("th", { scope: "col", text: t })); });
    tb.appendChild(h("thead", null, [hr]));
    var bd = h("tbody");
    rows.forEach(function (r, n) {
      var few = r.pre > 0 && r.pre < MIN_PRE, fewq = quiz && r.pre > 0 && !r.sec.noSkip && r.quiz < MIN_QUIZ;
      var what = r.sec.noSkip ? "La ve siempre («No se puede saltar»)" : r.pre ? "Opcional si la supera" : "La ve siempre (sin preguntas en el cuestionario)";
      var tr = h("tr", { "data-sec": r.sec.id }, [h("th", { scope: "row", text: (n + 1) + ". " + CS.au(r.sec.name) }),
        h("td", { class: few ? "warn" : "", text: String(r.pre) + (r.pre && !r.sec.noSkip ? " (acertar " + need(r.pre, Pt.pct(p)) + ")" : "") + (few ? " · pocas" : "") })]
        .concat(quiz ? [h("td", { class: fewq ? "warn" : "", text: String(r.quiz) + (fewq ? " · pocas" : "") })] : [])
        .concat([h("td", { text: what })]));
      bd.appendChild(tr);
    });
    tb.appendChild(bd);
    return tb;
  };
  function warnBox(p) {
    var w = Pt.warnings(p);
    return w.length ? h("div", { class: "fqwarn" }, w.map(function (x) { return h("p", { class: "msg warn", "data-warn": x.k, text: x.text }); })) : null;
  }
  Pt.renderIntroEditor = function (card, s) {
    var p = E.project;
    card.appendChild(h("p", { class: "eyebrow", text: "Cuestionario inicial" }));
    card.appendChild(h("h2", { class: "qh", text: "Presentación del cuestionario inicial" }));
    card.appendChild(h("p", { class: "hint", text: "Es lo primero que ve el alumno. Después responde a las preguntas de cada sección y ve «Tu itinerario»." }));
    var lgC = E.project && E.project.lang;
    card.appendChild(tf(s, "Título", "title", CS.ct("Antes de empezar, comprueba lo que ya sabes", lgC), false, 200, "pti-title"));
    card.appendChild(tf(s, "Texto de introducción", "text", CS.ct("Responde a unas preguntas de cada sección. Las secciones que ya domines quedarán superadas: podrás saltarlas o verlas si quieres.", lgC), true, 2000, "pti-text"));
    card.appendChild(h("ul", { class: "fqchips", "aria-label": "Datos automáticos del cuestionario inicial" }, Pt.chips(p).map(function (t) { return h("li", { text: t }); })));
    var tb = Pt.table(p); if (tb) { card.appendChild(tb); }
    card.appendChild(h("p", { class: "hint", text: "Se recomiendan de 3 a 5 preguntas por sección. Las secciones sin preguntas en el cuestionario (la introducción, el cierre) y las marcadas «No se puede saltar» se ven siempre." }));
    var wb = warnBox(p); if (wb) { card.appendChild(wb); }
    card.appendChild(h("div", { class: "row-actions start" }, [
      h("button", { type: "button", class: "btn sm", id: "pti-add", text: "+ Añadir pregunta al cuestionario inicial", onclick: function () { Pt.addQuestion(); } }),
      h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } })
    ]));
  };
  Pt.renderItinEditor = function (card) {
    var p = E.project, ix = Pt.ixOn(p);
    card.appendChild(h("p", { class: "eyebrow", text: "Cuestionario inicial" }));
    var lgI = E.project && E.project.lang;
    card.appendChild(h("h2", { class: "qh notr", text: ix ? (CS.ct("Vuelta al índice", lgI)) : (CS.ct("Tu itinerario", lgI)) }));
    card.appendChild(h("p", { class: "hint", text: ix ? "Se crea sola. Al terminar el cuestionario inicial, el alumno vuelve al índice, que marca cada sección superada con «✓ Superada · puedes saltarla»; el resto le toca verlas. No se puede quitar ni mover." :
      "Se crea solo. Después del cuestionario inicial, el alumno ve las secciones del curso: las que ha superado quedan como opcionales («Superada · opcional») y puede saltarlas o verlas; el resto le toca verlas. No se puede quitar ni mover." }));
    var tb = Pt.table(p); if (tb) { card.appendChild(tb); }
    var wb = warnBox(p); if (wb) { card.appendChild(wb); }
    card.appendChild(h("div", { class: "row-actions start" }, [
      h("button", { type: "button", class: "btn ghost sm", text: "Vista previa desde el cuestionario", onclick: function () { E.go(Pt.zone(p).a); CS.App.preview("from"); } })
    ]));
  };
  Pt.propsFor = function (s) {
    var p = E.project, sec = E.ui.section;
    if (s.type === "ptintro") {
      return sec("Cuestionario inicial", [E.nameField(s, "p-name"),
        h("p", { class: "hint", id: "p-ptwhere", text: "Presentación del cuestionario inicial. Va siempre " + Pt.where(p) + "." + (CS.Quiz.on(p) ? " " + Pt.ALL : "") }),
        h("p", { class: "kv" }, [h("span", { text: "Preguntas" }), h("b", { text: String(Pt.count(p)) })]),
        h("p", { class: "kv" }, [h("span", { text: "Superar una sección" }), h("b", { text: Pt.pct(p) + " %" })]),
        h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } }),
        CS.Quiz.showOkField(p, "ptShowOk", false, "p-ptshowok", "Al responder, con la explicación «Si falla» de la pregunta.")]);
    }
    return sec("Tu itinerario", [h("p", { class: "hint", text: "Pantalla automática detrás del cuestionario inicial. No tiene nada que configurar." }),
      h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } })]);
  };

  Pt.settingsWarn = function (p) {
    if (!Pt.on(p)) { return ""; }
    return Pt.warnings(p).filter(function (w) { return w.k === "low" || w.k === "nosec"; }).map(function (w) { return w.text; }).join(" ");
  };
})();
