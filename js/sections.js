(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor;
  var S = CS.Sections = {};
  var closed = Object.create(null);

  function P() { return E.project; }
  function list() { var p = P(); return p && Array.isArray(p.sections) ? p.sections : []; }
  S.list = list;
  S.has = function () { return list().length > 0; };
  function byId(id) { return list().filter(function (x) { return x.id === id; })[0] || null; }
  S.byId = byId;

  S.norm = function () {
    var p = P();
    if (!p) { return; }
    normCore(p);
    autoIx(p);
  };
  var ixP = null, ixN = 0;
  function autoIx(p) {
    var n = Array.isArray(p.sections) ? p.sections.length : 0;
    if (ixP !== p) { ixP = p; ixN = n; return; }
    if (n === ixN) { return; }
    var was = ixN; ixN = n;
    if (!(was < CS.Pretest.AUTO_N && n >= CS.Pretest.AUTO_N) || !CS.Pretest.askIndex || !CS.Pretest.askIndex(p)) { return; }
    whenFree(p, 0);
  }
  function whenFree(p, n) {
    setTimeout(function () {
      if (P() !== p) { return; }
      if (document.querySelector("#thumbs .sec-input") || document.querySelector("dialog[open]")) { if (n < 240) { whenFree(p, n + 1); } return; }
      setTimeout(function () { askIx(p); }, 350);
    }, 250);
  }
  S.askIx = askIx;
  function askIx(p) {
    if (P() !== p || !CS.Pretest.askIndex(p) || !CS.App || !CS.App.message) { return; }
    if (document.querySelector("dialog[open]") || document.querySelector("#thumbs .sec-input")) { whenFree(p, 0); return; }
    function decide(on) {
      if (P() !== p) { return; }
      if (CS.History) { CS.History.commit(); }
      var cur = p.slides[E.cur];
      CS.Pretest.setIndex(p, on, true);
      normCore(p);
      if (cur && p.slides.indexOf(cur) >= 0) { E.cur = p.slides.indexOf(cur); }
      E.renderThumbs(); E.go(E.cur);
      if (CS.History) { CS.History.commit(); }
      E.dirty = true;
      var msg = on ? "Índice añadido " + CS.Pretest.ixWhere(p) + ". Se actualiza solo con las secciones." : "Sin índice. Puedes añadirlo en «Curso».";
      if (CS.Mover) { CS.Mover.say(msg); } else { E.announce(msg); }
    }
    CS.App.message("¿Añadir un índice al curso?", "Con 3 secciones o más, un índice detrás de la portada ayuda a ver el curso de un vistazo. Puedes cambiarlo en «Curso».",
      [{ label: "No", ghost: true, on: function () { decide(false); } }, { label: "Sí, añadirlo", on: function () { decide(true); } }], false, false);
    var d = document.getElementById("dlg-msg"); if (d) { d.classList.add("ask-ix"); d.addEventListener("close", function rm() { d.classList.remove("ask-ix"); d.removeEventListener("close", rm); }); }
  }
  function normCore(p) {
    if (!Array.isArray(p.sections) || !p.sections.length) {
      if (p.sections) { delete p.sections; }
      p.slides.forEach(function (s) { delete s.sec; });
      return;
    }
    var known = Object.create(null);
    p.sections.forEach(function (x) { known[x.id] = x; });
    var seen = Object.create(null), prev = null;
    var ts = CS.Quiz && CS.Quiz.on(p) ? CS.Quiz.tailStart(p) : p.slides.length;
    var he = CS.Pretest ? CS.Pretest.headEnd(p) : 0;
    p.slides.forEach(function (s, i) {
      if (i >= ts || i < he) { delete s.sec; return; }
      if (!known[s.sec]) { s.sec = prev || p.sections[0].id; }
      if (seen[s.sec] && s.sec !== prev) { s.sec = prev; }
      seen[s.sec] = true; prev = s.sec;
    });
    var order = [];
    p.slides.forEach(function (s) { if (s.sec && order.indexOf(s.sec) < 0) { order.push(s.sec); } });
    p.sections = order.map(function (id) { return known[id]; });
  };

  function range(id) {
    var a = -1, b = -1;
    P().slides.forEach(function (s, i) { if (s.sec === id) { if (a < 0) { a = i; } b = i; } });
    return [a, b];
  }
  S.range = range;
  S.ofSlide = function (i) { var s = P().slides[i]; return s && s.sec ? byId(s.sec) : null; };
  S.isFirst = function (i) { var s = P().slides[i]; return !!(s && s.sec && (i === 0 || P().slides[i - 1].sec !== s.sec)); };
  S.isClosed = function (id) { return !!closed[id]; };

  function count(id) { var r = range(id); return r[0] < 0 ? 0 : r[1] - r[0] + 1; }
  function pl(n) { return n + (n === 1 ? " diapositiva" : " diapositivas"); }
  function commit() { E.dirty = true; CS.History.commit(); }

  S.decorate = function (li, i) {
    var p = P(), s = p.slides[i];
    li.classList.remove("sec-first", "sec-hidden", "sec-closed");
    var old = li.querySelector(".sechead"); if (old) { old.remove(); }
    if (!s.sec) { return; }
    var sec = byId(s.sec), shut = !!closed[s.sec];
    if (!S.isFirst(i)) { li.classList.toggle("sec-hidden", shut); return; }
    li.classList.add("sec-first"); li.classList.toggle("sec-closed", shut);
    var n = count(sec.id);
    var tog = h("button", { type: "button", class: "sec-tog", role: "treeitem", "aria-level": "1", tabindex: "-1", "aria-expanded": shut ? "false" : "true", "data-sec": sec.id,
      "aria-label": "Sección «" + CS.au(sec.name) + "», " + pl(n) + (sec.noSkip ? ", no se puede saltar" : "") + (shut ? ", plegada" : ""), "aria-describedby": "sec-help",
      title: "Doble clic para cambiar el nombre. Alt + flechas: mover la sección. Clic derecho: más opciones." }, [
      h("span", { class: "sec-caret", "aria-hidden": "true" }),
      h("span", { class: "sec-name", text: sec.name, translate: "no" }),
    ]);
    var more = h("span", { class: "sec-more", "aria-hidden": "true", title: "Opciones de la sección" });
    more.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
    tog.setAttribute("draggable", "true");
    var head = h("div", { class: "sechead", "data-sec": sec.id }, [tog, more]);
    var clickTimer = 0;
    tog.addEventListener("click", function (e) {
      if (e.detail > 1) { return; }
      if (e.detail === 0) { S.toggle(sec.id, true); return; }
      clearTimeout(clickTimer); clickTimer = setTimeout(function () { S.toggle(sec.id, true); }, 260);
    });
    tog.addEventListener("dblclick", function (e) { e.preventDefault(); clearTimeout(clickTimer); S.rename(sec.id); });
    tog.addEventListener("keydown", function (e) {
      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); S.move(sec.id, e.key === "ArrowUp" ? -1 : 1, true); }
      else if (e.key === "F2") { e.preventDefault(); S.rename(sec.id); }
      else if (e.key === "Delete") { e.preventDefault(); S.remove(sec.id); }
      else if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) { e.preventDefault(); sectionMenu(sec.id, tog); }
      else if (CS.Branches) { CS.Branches.treeKey(e, tog); }
    });
    tog.addEventListener("contextmenu", function (e) { e.preventDefault(); sectionMenu(sec.id, tog, e); });
    more.addEventListener("click", function () { sectionMenu(sec.id, more); });
    tog.addEventListener("dragstart", function (e) { e.stopPropagation(); dragSec = sec.id; head.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "sec:" + sec.id); });
    tog.addEventListener("dragend", function () { head.classList.remove("dragging"); dragSec = null; clearDrop(); });
    li.insertBefore(head, li.firstChild);
  };
  function focusNextHead(id, d) {
    var i = list().findIndex(function (x) { return x.id === id; }) + d, x = list()[i];
    if (!x) { return; }
    var t = document.querySelector('#thumbs .sec-tog[data-sec="' + x.id + '"]'); if (t) { t.focus(); }
  }

  var dragSec = null;
  S.dragging = function () { return dragSec; };
  function clearDrop() { document.querySelectorAll("#thumbs .dropbefore,#thumbs .dropafter").forEach(function (x) { x.classList.remove("dropbefore", "dropafter"); }); }
  S.dragOver = function (li, i, e) {
    if (!dragSec) { return false; }
    e.preventDefault();
    if (S.groupOf(i)) { clearDrop(); e.dataTransfer.dropEffect = "none"; return true; }
    var target = P().slides[i].sec, r = range(target), lis = $("thumbs").children;
    var after = e.clientY > li.getBoundingClientRect().top + li.getBoundingClientRect().height / 2 || i > r[0];
    clearDrop();
    if (after) { lis[r[1]].classList.add("dropafter"); } else { lis[r[0]].classList.add("dropbefore"); }
    return true;
  };
  S.drop = function (li, i, e) {
    if (!dragSec) { return false; }
    e.preventDefault();
    if (S.groupOf(i)) { dragSec = null; clearDrop(); E.announce("Una sección no puede ir dentro del cuestionario inicial ni del cuestionario final."); return true; }
    var id = dragSec, target = P().slides[i].sec, r = range(target);
    var after = e.clientY > li.getBoundingClientRect().top + li.getBoundingClientRect().height / 2 || i > r[0];
    dragSec = null; clearDrop();
    if (target === id) { return true; }
    var ids = list().map(function (x) { return x.id; });
    var from = ids.indexOf(id), to = ids.indexOf(target) + (after ? 1 : 0);
    if (to > from) { to--; }
    moveTo(id, to);
    return true;
  };

  function moveTo(id, pos) {
    var p = P(), ids = list().map(function (x) { return x.id; }), from = ids.indexOf(id);
    pos = CS.clamp(pos, 0, ids.length - 1);
    if (pos === from) { return false; }
    CS.History.commit();
    var cur = p.slides[E.cur];
    var groups = ids.map(function (sid) { return p.slides.filter(function (s) { return s.sec === sid; }); });
    var g = groups.splice(from, 1)[0]; groups.splice(pos, 0, g);
    var loose = p.slides.filter(function (s) { return !s.sec; }), he = CS.Pretest ? CS.Pretest.headEnd(p) : 0;
    p.slides = loose.filter(function (s) { return p.slides.indexOf(s) < he; }).concat([].concat.apply([], groups), loose.filter(function (s) { return p.slides.indexOf(s) >= he; }));
    var ri = p.slides.findIndex(function (x) { return x.type === "result"; });
    if (ri >= 0 && ri !== p.slides.length - 1) { var rs = p.slides.splice(ri, 1)[0]; rs.sec = p.slides[p.slides.length - 1].sec; p.slides.push(rs); }
    S.norm();
    E.cur = p.slides.indexOf(cur);
    commit();
    E.renderThumbs(); E.go(E.cur);
    var nPos = list().findIndex(function (x) { return x.id === id; });
    E.announce("Sección «" + CS.au(byId(id).name) + "» movida a la posición " + (nPos + 1) + " de " + list().length + ".");
    return true;
  }
  S.move = function (id, d, keepFocus) {
    var i = list().findIndex(function (x) { return x.id === id; });
    if (i + d < 0 || i + d >= list().length) { E.announce(d < 0 ? "Es la primera sección." : "Es la última sección."); return; }
    moveTo(id, i + d);
    if (keepFocus) { var t = document.querySelector('#thumbs .sec-tog[data-sec="' + id + '"]'); if (t) { t.focus(); } }
  };
  S.toggle = function (id, keepFocus) {
    closed[id] = !closed[id];
    var grp = GROUPS[id], r = grp ? [-1, -1] : range(id);
    E.renderThumbs();
    E.announce((grp ? "«" + grp + "»" : "Sección «" + CS.au(byId(id).name) + "»") + " " + (closed[id] ? "plegada" : "desplegada") + ".");
    if (keepFocus) { var t = document.querySelector('#thumbs .sec-tog[data-sec="' + id + '"]'); if (t) { t.focus(); } }
    return r;
  };
  S.open = function (i) {
    var s = P().slides[i], g = S.groupOf(i);
    if (g && closed[g]) { closed[g] = false; return true; }
    if (s && s.sec && closed[s.sec]) { closed[s.sec] = false; return true; } return false;
  };
  S.reset = function () { var p = P(); closed = Object.create(null); if (p && CS.Pretest && CS.Pretest.on(p)) { closed["@pt"] = true; } if (p && CS.Quiz && CS.Quiz.on(p)) { closed["@fq"] = true; } };

  var GROUPS = { "@pt": "Cuestionario inicial", "@fq": "Cuestionario final" };
  S.groupOf = function (i) {
    var p = P();
    if (CS.Pretest && CS.Pretest.on(p)) { var z = CS.Pretest.zone(p); if (z.a >= 0 && i >= z.a && i <= z.z) { return "@pt"; } }
    if (CS.Quiz && CS.Quiz.on(p)) { var q = CS.Quiz.zone(p); if (q.a >= 0 && i >= q.a && i <= q.r) { return "@fq"; } }
    return null;
  };
  S.groupClosed = function (key) { return !!closed[key]; };
  S.groupHead = function (key, n, tip) {
    var name = GROUPS[key], shut = !!closed[key];
    var tog = h("button", { type: "button", class: "sec-tog grp-tog", role: "treeitem", "aria-level": "1", tabindex: "-1", "aria-expanded": shut ? "false" : "true", "data-sec": key,
      "aria-label": "«" + name + "», " + pl(n) + ", " + tip.toLowerCase() + (shut ? ", plegada" : ""), title: tip }, [
      h("span", { class: "sec-caret", "aria-hidden": "true" }), h("span", { class: "sec-name", text: name })]);
    tog.addEventListener("click", function (e) { if (e.detail > 1) { return; } S.toggle(key, true); });
    tog.addEventListener("keydown", function (e) {
      if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) { e.preventDefault(); groupMenu(key, tog); }
      else if (CS.Branches) { CS.Branches.treeKey(e, tog); }
    });
    tog.addEventListener("contextmenu", function (e) { e.preventDefault(); groupMenu(key, tog, e); });
    return h("div", { class: "sechead grphead", "data-sec": key }, [tog]);
  };
  S.groupFold = function (li, key, first) {
    var shut = !!closed[key], o = li.querySelector(".sechead:not(.grphead)"); if (o) { o.remove(); }
    li.classList.remove("sec-first", "sec-hidden", "sec-closed");
    if (first) { li.classList.add("sec-first"); li.classList.toggle("sec-closed", shut); } else { li.classList.toggle("sec-hidden", shut); } };
  function groupMenu(key, anchor, ev) {
    CS.contextMenu([{ label: closed[key] ? "Desplegar" : "Plegar", on: function () { S.toggle(key, true); } }], anchor, ev, "Opciones de «" + GROUPS[key] + "»");
  }

  S.add = function (i, merge) {
    var p = P();
    if (i == null) { i = E.cur; }
    var he0 = CS.Pretest ? CS.Pretest.headEnd(p) : 0;
    if (i < he0) { i = he0; E.announce("El cuestionario inicial es un bloque propio: la sección nueva empieza detrás de «Tu itinerario»."); }
    var ts = CS.Quiz.tailStart(p);
    if (i >= ts && ts > 0) { E.announce(CS.Quiz.on(p) ? "El cuestionario final es una sección propia: la sección nueva se añade en la diapositiva anterior." : "«Has llegado al final» va siempre al final: la sección se añade en la diapositiva anterior."); i = ts - 1; }
    if (CS.Branches && p.slides[i] && typeof p.slides[i].br === "number") { var bx = CS.Branches.map(p)[i]; if (bx.g) { i = bx.g.d; E.announce("Una sección no puede partir una decisión: empieza en la decisión."); } }
    if (S.has() && S.isFirst(i)) {
      var here = S.ofSlide(i);
      E.announce("La sección «" + CS.au(here.name) + "» ya empieza en la diapositiva " + (i + 1) + ". Para añadir otra, elige una diapositiva que no sea la primera de una sección. Ahora puedes cambiarle el nombre.");
      E.go(i); S.rename(here.id); return;
    }
    if (!merge) { CS.History.commit(); }
    var scr = document.getElementById("thscroll"), top0 = scr ? scr.scrollTop : 0;
    var sec = { id: CS.uid("sec"), name: CS.dflt("secUntitled") };
    if (!S.has()) {
      p.sections = [];
      if (i > he0) { var d = { id: CS.uid("sec"), name: CS.dflt("secDefault") }; p.sections.push(d); p.slides.forEach(function (s) { s.sec = d.id; }); }
      p.sections.push(sec);
    } else {
      var at = list().findIndex(function (x) { return x.id === p.slides[i].sec; });
      p.sections.splice(at + 1, 0, sec);
    }
    var old = p.slides[i].sec;
    for (var k = i; k < p.slides.length && (p.slides[k].sec === old || !old); k++) { p.slides[k].sec = sec.id; }
    if (!old) { for (var j = i; j < p.slides.length; j++) { p.slides[j].sec = sec.id; } }
    var atS = p.slides[i];
    S.norm();
    i = Math.max(0, p.slides.indexOf(atS));
    if (merge) { E.dirty = true; CS.History.amend(); } else { commit(); }
    E.renderThumbs(); E.go(i);
    if (scr) { scr.scrollTop = top0; }
    E.announce("Sección añadida en la diapositiva " + (i + 1) + ". Escribe su nombre.");
    S.rename(sec.id, true);
    var hd = document.querySelector('#thumbs .sec-input'), sh = hd && hd.closest(".sechead");
    if (sh) {
      if (scr) { var r = sh.getBoundingClientRect(), sr = scr.getBoundingClientRect(), li = sh.closest("li"), lr = li ? li.getBoundingClientRect() : r;
        if (r.top < sr.top) { scr.scrollTop -= sr.top - r.top + 8; } else if (Math.min(lr.bottom, r.top + 160) > sr.bottom) { scr.scrollTop += Math.min(lr.bottom, r.top + 160) - sr.bottom + 8; } }
      sh.classList.add("sec-new"); setTimeout(function () { sh.classList.remove("sec-new"); }, 1700);
    }
  };

  S.addAtEnd = function () {
    E.addAtEnd();
    var s = P().slides[E.cur];
    if (s && s.type === "layout" && s.cells && s.cells.length && !s.cells[0]) {
      var t = CS.newCellElement("text", P().lang); t.title = CS.ct("Título de la sección", P().lang); t.body = CS.ct("Escribe aquí…", P().lang);
      s.cells[0] = t;
    }
    S.add(E.cur, true);
  };

  S.rename = function (id, fresh) {
    var sec = byId(id), tog = document.querySelector('#thumbs .sec-tog[data-sec="' + id + '"]');
    if (!sec || !tog) { return; }
    var head = tog.parentNode, was = sec.name;
    var inp = h("input", { type: "text", class: "sec-input", maxlength: "80", "aria-label": "Nombre de la sección", value: sec.name });
    inp.value = sec.name;
    head.classList.add("renaming");
    head.setAttribute("role", "treeitem"); head.setAttribute("aria-level", "1"); head.setAttribute("aria-label", "Sección «" + CS.au(sec.name) + "», cambiando el nombre");
    head.insertBefore(inp, tog);
    tog.hidden = true;
    inp.focus({ preventScroll: !!fresh }); inp.select();
    var done = false;
    function finish(save) {
      if (done) { return; } done = true;
      var v = inp.value.trim().slice(0, 80);
      if (save && v && v !== was) {
        if (fresh) { sec.name = v; E.dirty = true; CS.History.amend(); } else { CS.History.commit(); sec.name = v; commit(); }
        E.announce("Sección renombrada: «" + CS.au(v) + "».");
      }
      E.renderThumbs();
      var t = document.querySelector('#thumbs .sec-tog[data-sec="' + id + '"]'); if (t) { t.focus(); }
    }
    inp.addEventListener("keydown", function (e) {
      e.stopPropagation();
      if (e.key === "Enter") { e.preventDefault(); finish(true); }
      else if (e.key === "Tab") {
        done = true; var v = inp.value.trim().slice(0, 80);
        if (v && v !== was) { if (fresh) { sec.name = v; E.dirty = true; CS.History.amend(); } else { CS.History.commit(); sec.name = v; commit(); } E.announce("Sección renombrada: «" + CS.au(v) + "»."); }
        setTimeout(function () {
          var a = document.activeElement, li = a && a.closest && a.closest("#thumbs > li");
          var k = li ? Array.prototype.indexOf.call(li.parentNode.children, li) : -1, cls = a && a.classList.contains("sec-more") ? ".sec-more" : a && a.classList.contains("sec-tog") ? ".sec-tog" : ".thumb";
          E.renderThumbs();
          if (k >= 0) { var n = document.querySelector("#thumbs").children[k].querySelector(cls); if (n) { n.focus(); } }
        }, 0);
      }
      else if (e.key === "Escape") { e.preventDefault(); finish(false); }
    });
    inp.addEventListener("blur", function () { finish(true); });
    inp.addEventListener("dragstart", function (e) { e.preventDefault(); });
  };

  S.remove = function (id) {
    var p = P(), sec = byId(id);
    if (!sec) { return; }
    var r = range(id), n = Math.min(r[1], CS.Quiz.tailStart(p) - 1) - r[0] + 1, all = n >= p.slides.length - (p.slides.length - CS.Quiz.tailStart(p)) || n <= 0;
    var evN = p.slides.filter(function (x) { return x.type === "question" && x.ev === id; }).length;
    var buttons = [{ label: "Cancelar", ghost: true },
      { label: "Eliminar solo la sección", ghost: true, on: function () { drop(id, false); } }];
    if (!all) { buttons.push({ label: "Eliminar la sección y sus " + pl(n), danger: true, on: function () { drop(id, true); } }); }
    CS.App.message("¿Eliminar la sección «" + CS.au(sec.name) + "»?", [
      all ? "Es la única sección con diapositivas: se quita la sección y las diapositivas se quedan." :
        "Puedes quitar solo la sección (" + (n === 1 ? "su diapositiva pasa" : "sus " + pl(n) + " pasan") + " a la sección " + (list()[0].id === id ? "siguiente" : "anterior") + ") o quitarla con " + (n === 1 ? "su diapositiva." : "sus diapositivas."),
      evN ? (evN === 1 ? "1 pregunta del cuestionario inicial o del cuestionario final evalúa esta sección: se quedará sin «Sección»." : evN + " preguntas del cuestionario inicial o del cuestionario final evalúan esta sección: se quedarán sin «Sección».") : null,
      "Si te equivocas, Ctrl + Z lo deshace."], buttons, false, true);
  };
  S.unmark = function (i) {
    if (i == null) { i = E.cur; }
    var sec = S.isFirst(i) ? S.ofSlide(i) : null;
    if (!sec) { return; }
    drop(sec.id, false, true);
  };
  function drop(id, withSlides, unmark) {
    var p = P(), r = range(id), name = byId(id).name, cur = p.slides[E.cur];
    var evN = p.slides.filter(function (x) { return x.type === "question" && x.ev === id; }).length, heirName = "";
    CS.History.commit();
    if (withSlides) {
      var ts = CS.Quiz.tailStart(p), keep = p.slides.filter(function (s, i) { return i < r[0] || i > r[1] || i >= ts; });
      p.slides.length = 0; Array.prototype.push.apply(p.slides, keep);
      p.sections = p.sections.filter(function (x) { return x.id !== id; });
    } else {
      var i = list().findIndex(function (x) { return x.id === id; });
      var heir = i > 0 ? list()[i - 1].id : (list()[1] ? list()[1].id : null); heirName = heir ? byId(heir).name : "";
      p.slides.forEach(function (s) { if (s.sec === id) { s.sec = heir; } });
      p.sections = p.sections.filter(function (x) { return x.id !== id; });
    }
    p.slides.forEach(function (x) { if (x.type === "question" && x.ev === id) { delete x.ev; } });
    S.norm();
    var ni = p.slides.indexOf(cur);
    E.cur = ni >= 0 ? ni : CS.clamp(r[0], 0, p.slides.length - 1);
    E.sel = null;
    commit();
    E.renderThumbs(); E.renderSlide(); E.go(E.cur);
    E.announce(unmark ? "Sección «" + CS.au(name) + "» quitada; sus diapositivas se quedan" + (heirName ? " en «" + CS.au(heirName) + "»" : "") + "." +
        (evN ? (evN === 1 ? " 1 pregunta que la evaluaba se queda sin «Sección»." : " " + evN + " preguntas que la evaluaban se quedan sin «Sección».") : "") + " Ctrl + Z lo deshace." :
      withSlides ? "Sección «" + CS.au(name) + "» eliminada con sus diapositivas." : "Sección «" + CS.au(name) + "» eliminada; sus diapositivas se conservan.");
    E.focusThumb(E.cur);
  }

  var pop = null, popReturn = null, popSel = null;
  function anchorNow() { if (popReturn && document.contains(popReturn)) { return popReturn; } var n = popSel ? document.querySelector(popSel) : null; return n || popReturn; }
  function closeMenu(refocus) {
    if (!pop) { return; }
    pop.remove(); pop = null;
    var back = anchorNow();
    if (back && back.getAttribute("aria-haspopup")) { back.setAttribute("aria-expanded", "false"); }
    document.removeEventListener("pointerdown", outside, true);
    if (refocus && back && document.contains(back)) { back.focus(); }
  }
  function outside(e) { if (pop && !pop.contains(e.target)) { closeMenu(false); } }
  CS.contextMenu = function (items, anchor, ev, label) {
    closeMenu(false);
    var act = anchor.getAttribute("data-act"), bar = anchor.closest ? anchor.closest("[id]") : null;
    popSel = act && bar ? "#" + bar.id + ' [data-act="' + act + '"]' : anchor.id ? "#" + anchor.id : null;
    popReturn = anchor;
    if (anchor.getAttribute("aria-haspopup")) { anchor.setAttribute("aria-expanded", "true"); }
    pop = h("div", { class: "menu-pop ctxmenu", role: "menu", "aria-label": label || "Opciones" });
    items.forEach(function (it) {
      if (!it) { return; }
      if (it.sep) { pop.appendChild(h("div", { class: "msep", role: "separator" })); return; }
      var b = h("button", { type: "button", role: "menuitem", class: it.danger ? "danger" : null, disabled: it.disabled ? "disabled" : null, "aria-keyshortcuts": it.aria || null }, [h("span", { text: it.label })].concat(it.key ? [h("small", { text: it.key, "aria-hidden": "true" })] : []));
      b.addEventListener("click", function () { closeMenu(!it.keepFocus); it.on(); });
      pop.appendChild(b);
    });
    pop.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest("[role=menuitem][disabled]")) { e.preventDefault(); setTimeout(function () { closeMenu(true); }, 0); } });
    document.body.appendChild(pop);
    var r = anchor.getBoundingClientRect(), x = ev && ev.clientX ? ev.clientX : r.left + 8, y = ev && ev.clientY ? ev.clientY : r.bottom + 4;
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(x, window.innerWidth - pw - 8)) + "px";
    pop.style.top = Math.max(8, Math.min(y, window.innerHeight - ph - 8)) + "px";
    var btns = function () { return Array.prototype.slice.call(pop.querySelectorAll("[role=menuitem]:not([disabled])")); };
    pop.addEventListener("keydown", function (e) {
      var l = btns(), i = l.indexOf(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeMenu(true); }
      else if (e.key === "ArrowDown") { e.preventDefault(); l[(i + 1) % l.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); l[(i - 1 + l.length) % l.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); l[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); l[l.length - 1].focus(); }
      else if (e.key === "Tab") { e.preventDefault(); closeMenu(true); }
    });
    setTimeout(function () { document.addEventListener("pointerdown", outside, true); }, 0);
    var f = btns()[0]; if (f) { f.focus(); }
  };
  CS.closeContextMenu = closeMenu;

  function sectionMenu(id, anchor, ev) {
    var i = list().findIndex(function (x) { return x.id === id; }), sec = byId(id);
    CS.contextMenu([
      { label: "Cambiar el nombre", key: "F2 o doble clic", aria: "F2", on: function () { S.rename(id); }, keepFocus: true },
      { label: closed[id] ? "Desplegar la sección" : "Plegar la sección", on: function () { S.toggle(id, true); } },
      { label: "Mover la sección arriba", key: "Alt + ↑", disabled: i <= 0, on: function () { S.move(id, -1, true); } },
      { label: "Mover la sección abajo", key: "Alt + ↓", disabled: i >= list().length - 1, on: function () { S.move(id, 1, true); } },
      { label: "Vista previa desde esta sección", on: function () { var r = range(id); E.go(r[0]); CS.App.preview("from", anchor); } },
      { label: "Icono de la sección…", on: function () { S.iconDialog(id); } },
      { label: sec.noSkip ? "Quitar «No se puede saltar»" : "Marcar «No se puede saltar»", on: function () { S.setNoSkip(id, !sec.noSkip); }, keepFocus: true },
      { sep: true },
      { label: "Eliminar la sección…", key: "Supr", aria: "Delete", danger: true, on: function () { S.remove(id); } }
    ], anchor, ev, "Opciones de la sección «" + CS.au(sec.name) + "»");
  }
  S.setNoSkip = function (id, on) {
    var sec = byId(id); if (!sec) { return; }
    CS.History.commit(); if (on) { sec.noSkip = true; } else { delete sec.noSkip; } commit();
    E.renderThumbs(); E.renderSlide();
    E.announce(on ? "«" + CS.au(sec.name) + "» no se puede saltar: el alumno la verá siempre, aunque la supere en el cuestionario inicial." : "«" + CS.au(sec.name) + "» ya se puede saltar si el alumno la supera en el cuestionario inicial.");
    var t = document.querySelector('#thumbs .sec-tog[data-sec="' + id + '"]'); if (t) { t.focus(); }
  };
  S.iconDialog = function (id) {
    var sec = byId(id); if (!sec || !CS.InteractiveEditor) { return; }
    function open() {
      var pick = CS.InteractiveEditor.iconPicker("sec-icon", sec.icon || null, function (v) {
        CS.History.commit(); if (v) { sec.icon = v; } else { delete sec.icon; } commit(); E.renderThumbs();
        E.announce(v ? "Icono de «" + CS.au(sec.name) + "»: " + (CS.icon(v) ? CS.icon(v).n : v) + "." : "«" + CS.au(sec.name) + "» sin icono propio (se ve el libro).");
        open(); var b = document.querySelector('#sec-icon-grid [aria-pressed="true"]'); if (b) { b.focus(); }
      }, true);
      CS.App.message("Icono de «" + CS.au(sec.name) + "»", [h("p", { class: "hint", text: "Se ve en las tarjetas de «Tu itinerario», del índice y del resultado por secciones. Si eliges «Sin icono», en las tarjetas se ve un libro." }), pick], [{ label: "Hecho" }]);
    }
    open();
  };
  S.thumbMenu = function (i, anchor, ev) {
    var p = P(), s = p.slides[i], res = CS.Quiz.fixed(p, i), inBr = typeof s.br === "number";
    E.go(i);
    if (!document.contains(anchor)) { var act0 = anchor.getAttribute("data-act"), nw = act0 ? document.querySelector('#dm-bar [data-act="' + act0 + '"]') : null; if (nw) { anchor = nw; } }
    var mv = CS.Mover && !CS.isDec(s) && !res ? CS.Mover : null;
    CS.contextMenu([
      mv ? { label: "Subir", key: "Alt + ↑", aria: "Alt+ArrowUp", disabled: !mv.canUp(i), on: function () { mv.step(i, -1, "thumb"); }, keepFocus: true } : null,
      mv ? { label: "Bajar", key: "Alt + ↓", aria: "Alt+ArrowDown", disabled: !mv.canDown(i), on: function () { mv.step(i, 1, "thumb"); }, keepFocus: true } : null,
      mv ? { sep: true } : null,
      { label: "Vista previa de esta diapositiva", key: "Ctrl + Mayús + P", aria: "Control+Shift+P", on: function () { CS.App.preview("one", anchor); } },
      { label: "Vista previa desde esta diapositiva", on: function () { CS.App.preview("from", anchor); } },
      { sep: true },
      S.has() && S.isFirst(i) ? { label: "Quitar sección (sus diapositivas se quedan)", on: function () { S.unmark(i); } } :
      { label: "Añadir sección", disabled: inBr || (CS.Quiz.on(p) && i >= CS.Quiz.tailStart(p)) || (CS.Pretest && i < CS.Pretest.headEnd(p)), on: function () { S.add(i); }, keepFocus: true },
      s.type === "question" && CS.Pretest && CS.Pretest.on(p) && !inBr && !CS.Quiz.inQuiz(p, i) ? (CS.Pretest.isPre(p, i) ? { label: "Sacar del cuestionario inicial", on: function () { CS.Pretest.moveOut(i); } } : { label: "Mover al cuestionario inicial", on: function () { CS.Pretest.moveIn(i); } }) : null,
      s.type === "question" && CS.Quiz.on(p) && !inBr && !(CS.Pretest && CS.Pretest.isPre(p, i)) ? (CS.Quiz.inQuiz(p, i) ? { label: "Sacar del cuestionario final", on: function () { CS.Quiz.moveOut(i); } } : { label: "Mover al cuestionario final", on: function () { CS.Quiz.moveIn(i); } }) : null,
      { label: "Duplicar la diapositiva", disabled: res || (CS.Pretest && CS.Pretest.isLead(p, i)) || (CS.Branches && !CS.Branches.canDup(i)), on: function () { $("s-dup").click(); } },
      CS.Branches && CS.Branches.has(p) ? { label: "Mover a la rama…", disabled: res || CS.isDec(s), on: function () { CS.Branches.moveMenu(i, anchor); }, keepFocus: true } : null,
      CS.isDec(s) ? { label: "Subir la decisión", key: "Alt + ↑", aria: "Alt+ArrowUp", disabled: !CS.Branches.canUp(i), on: function () { CS.Branches.decMove(i, -1, "thumb"); }, keepFocus: true } : null,
      CS.isDec(s) ? { label: "Bajar la decisión", key: "Alt + ↓", aria: "Alt+ArrowDown", disabled: !CS.Branches.canDown(i), on: function () { CS.Branches.decMove(i, 1, "thumb"); }, keepFocus: true } : null,
      CS.isDec(s) ? { label: "Mover la decisión a…", on: function () { CS.Branches.placeMenu(i, anchor, "thumb"); }, keepFocus: true } : null,
      !CS.isDec(s) && !inBr && !res && CS.Mover ? { label: "Mover a…", on: function () { CS.Mover.openMenu(i, anchor, "thumb"); }, keepFocus: true } : null,
      inBr ? { label: "Añadir diapositiva a esta respuesta", disabled: !CS.Branches.canDup(i), on: function () { var bx = CS.Branches.map(p)[i]; CS.Branches.addToBranch(bx.g.d, bx.o, true); } } : null,
      CS.Estructura && CS.Estructura.canHideType && CS.Estructura.canHideType(p, i) ? { label: s.hide === true ? "Mostrar la diapositiva" : "Ocultar la diapositiva", on: function () { $("s-hide").click(); } } : null,
      { label: "Eliminar la diapositiva…", key: "Supr", aria: "Delete", danger: true, disabled: p.slides.length <= 1 || res, on: function () { $("s-del").click(); } }
    ], anchor, ev, "Opciones de la diapositiva " + (i + 1));
  };

  if (!$("sec-help")) { ($("thscroll") || document.body).appendChild(    h("p", { id: "sec-help", class: "visually-hidden", text: "Intro: plegar o desplegar. F2: cambiar el nombre. Alt + flechas: mover la sección. Suprimir: eliminarla. Mayús + F10: más opciones." })); }
})();
