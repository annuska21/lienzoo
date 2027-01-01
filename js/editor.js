(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$;
  var E = CS.Editor = { project: null, cur: 0, sel: null, dirty: false, editing: null };

  var thumbsEl, canvas, overlay, stage, stageWrap, qeditor, propsBody, live;
  var scale = 1, dpr = 1, raf = 0;

  function slide() { return E.tplOn && E.project.tpl ? E.project.tpl : E.project.slides[E.cur]; }
  E.slideNow = function () { return E.project && slide(); };
  function selEl() { var s = slide(); return s && s.elements ? s.elements.filter(function (e) { return e.id === E.sel; })[0] || null : null; }
  function announce(msg) { live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 30); }
  E.announce = function (m) { announce(m); };
  var toastEl = null, toastT = 0, toastAt = 0;
  E.toastHide = function () { clearTimeout(toastT); if (toastEl) { toastEl.classList.remove("on"); toastEl.textContent = ""; } };
  ["pointerdown", "keydown"].forEach(function (t) { document.addEventListener(t, function () { if (toastEl && toastEl.classList.contains("on") && Date.now() - toastAt > 1000) { E.toastHide(); } }, true); });
  E.toast = function (m) {
    if (!toastEl) { toastEl = h("p", { class: "ed-toast", id: "ed-toast", role: "status" }); document.body.appendChild(toastEl); }
    clearTimeout(toastT); toastEl.textContent = ""; toastEl.classList.add("on");
    setTimeout(function () { toastEl.textContent = m; }, 30);
    toastT = setTimeout(E.toastHide, 5000); toastAt = Date.now();
  };
  function isCanvasSlide(s) { return s && (s.type === "content" || s.type === "layout"); }
  function LE() { return CS.LayoutEditor; }
  function touch() { E.dirty = true; if (E.tplOn) { CS.Tpl.sinEnlaces(E.project); } if (!E.tplOn) { scheduleThumb(E.cur); } }
  E.touch = touch;

  E.quizKind = function (s) {
    var qs = s.type === "question" ? [s] : s.type === "layout" ? (s.cells || []).filter(function (c) { return c && c.kind === "quiz"; }) : [];
    if (!qs.length) { return ""; }
    return qs.some(function (q) { return q.graded !== false; }) ? "graded" : "review";
  };
  function typeLabel(s) {
    if (s.type === "question") { return { single: "Pregunta · una respuesta", multiple: "Pregunta · varias respuestas", truefalse: "Pregunta · verdadero/falso", cloze: "Ejercicio · huecos", order: "Ejercicio · ordenar", match: "Ejercicio · relacionar" }[s.qtype]; }
    if (s.type === "result") { return CS.Quiz && !CS.Quiz.on(E.project) ? "Has llegado al final" : "Pantalla de resultado"; }
    if (s.type === "qintro") { return "Cuestionario final: presentación"; }
    if (s.type === "ptintro") { return "Cuestionario inicial: presentación"; }
    if (s.type === "itin") { return "Cuestionario inicial: Tu itinerario"; }
    if (s.type === "index") { return "Índice de secciones"; }
    if (s.type === "game") { return s.game === "concurso" ? "Juego · concurso por niveles" : s.game === "desliza" ? "Juego · desliza" : "Juego · rosco de palabras"; }
    if (s.type === "story") { return "Historia de Stories"; }
    if (s.type === "talk") { return "Conversación"; }
    if (CS.isDec(s)) { var dq = CS.decOf(s).prompt; return "Decisión" + (dq ? ": " + CS.au(dq.slice(0, 80)) : ""); }
    if (s.type === "layout") { return "Diapositiva con maqueta (" + CS.layout(s.layout).name.toLowerCase() + ")"; }
    return "Diapositiva";
  }
  function elLabel(e) {
    if (e.kind === "image") { return "Imagen" + (e.alt ? ": " + CS.au(e.alt.slice(0, 60)) : ""); }
    if (e.kind === "video") { return "Vídeo" + (e.source === "embed" ? " en línea" : "") + (e.title ? ": " + CS.au(e.title.slice(0, 60)) : ""); }
    var t = CS.plainText(e).trim();
    var kind = e.fill || e.stroke ? "Forma" : "Texto";
    return kind + (t ? ": " + CS.au(t.slice(0, 60)) : "");
  }

  E.menu = function (btn, pop, onOpen) {
    function items() { return Array.prototype.slice.call(pop.querySelectorAll("[role=menuitem]")); }
    function close(focusBtn) {
      pop.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (focusBtn) { btn.focus(); }
    }
    function open(last) {
      document.querySelectorAll(".menu-pop").forEach(function (m) { if (m !== pop) { m.hidden = true; } });
      if (onOpen) { onOpen(); }
      pop.hidden = false; btn.setAttribute("aria-expanded", "true"); var l0 = items(); l0[last ? l0.length - 1 : 0].focus();
    }
    btn.addEventListener("click", function () { if (pop.hidden) { open(); } else { close(); } });
    btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(e.key === "ArrowUp"); } });
    pop.addEventListener("keydown", function (e) {
      var list = items(), i = list.indexOf(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); list[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); list[list.length - 1].focus(); }
      else if (e.key === "Tab") { close(); }
    });
    pop.addEventListener("click", function (e) { if (e.target.closest("[role=menuitem]")) { close(); } });
    document.addEventListener("pointerdown", function (e) { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) { close(); } });
  };


  var thumbCanvas = new Map(), thumbTimers = {}, thumbQueue = Promise.resolve();
  function idxOfLi(li) { return Array.prototype.indexOf.call(thumbsEl.children, li); }
  function paintThumb(sl, proj, key) {
    if (E.project !== proj || proj.slides.indexOf(sl) < 0) { return Promise.resolve(); }
    return CS.ensureImages(sl, key).then(function () {
      try {
        var c = thumbCanvas.get(sl.id);
        if (E.project !== proj || !c) { return; }
        var w = 168, s = w / proj.size.w, r = Math.min(2, window.devicePixelRatio || 1);
        c.width = Math.round(proj.size.w * s * r); c.height = Math.round(proj.size.h * s * r);
        CS.Render.drawSlide(c.getContext("2d"), sl, proj, s * r, { thumbEmpty: true });
      } finally { CS.unpin(key); }
    });
  }
  function drawThumb(sl, urgent) {
    var proj = E.project;
    if (urgent) { paintThumb(sl, proj, CS.uid("miniatura-")); return; }
    var next = thumbQueue.then(function () { return paintThumb(sl, proj, "miniatura"); });
    thumbQueue = next.catch(function (e) { if (window.console) { console.warn("Miniatura no dibujada:", e && e.message); } });
  }
  function scheduleThumb(i) {
    var sl = E.project && E.project.slides[i];
    if (!sl) { return; }
    clearTimeout(thumbTimers[sl.id]);
    thumbTimers[sl.id] = setTimeout(function () { drawThumb(sl, true); updateThumbLabel(E.project ? E.project.slides.indexOf(sl) : -1); }, 150);
  }
  function updateThumbLabel(i) {
    if (!E.project || i < 0) { return; }
    var li = thumbsEl.children[i], s = E.project.slides[i];
    if (!li || !s) { return; }
    var b = li.querySelector(".thumb");
    var extra = s.type === "question" ? (s.prompt ? ": " + CS.au(s.prompt.slice(0, 80)) : "") : "";
    b.setAttribute("aria-label", (i + 1) + ". " + typeLabel(s) + extra);
    li.querySelector(".tnum").textContent = String(i + 1);
    var qk = E.quizKind(s), bd = CS.Quiz.badge(E.project, i);
    var tk = li.querySelector(".tkind");
    tk.textContent = bd.t;
    tk.className = "tkind" + (bd.c ? " " + bd.c : "");
    var ql = CS.Quiz.label(E.project, i);
    if (ql) { b.setAttribute("aria-label", b.getAttribute("aria-label") + ql); }
    var mk = li.querySelector(".ta11y");
    if (!mk) { mk = h("span", { class: "ta11y", "aria-hidden": "true" }); li.querySelector(".tmini").appendChild(mk); }
    mk.textContent = ""; mk.className = "ta11y"; mk.hidden = true;
    if (qk && !CS.Pretest.isPre(E.project, i)) { b.setAttribute("aria-label", b.getAttribute("aria-label") + (qk === "graded" ? " (puntúa)" : " (pregunta de repaso, no cuenta para la nota)")); }
    if (CS.Branches) { CS.Branches.decorate(li, i); }
    if (CS.EdIdiomas) { CS.EdIdiomas.thumbDot(li, i); }
    var tn = li.querySelector(".tname:not(.tname-br)");
    if (tn) {
      var nm = CS.slideName(s, i), au = CS.slideName.author, vis = nm.length > 120 ? nm.slice(0, 120) : nm;
      tn.textContent = nm.length > 120 ? vis + "…" : nm;
      if (au) { tn.setAttribute("translate", "no"); } else { tn.removeAttribute("translate"); }
      var lab = b.getAttribute("aria-label") || "";
      if (vis && lab.indexOf(vis) < 0) { b.setAttribute("aria-label", lab + ". " + (au ? CS.au(vis) : vis)); }
    }
  }
  var dragFrom = -1;
  function renderThumbs(force) {
    var ord0 = E.project.slides.map(function (x) { return x.id + ":" + (x.sec || ""); }).join();
    var curS = E.project.slides[E.cur], pend = !!(CS.History && CS.History.pending && CS.History.pending());
    if (CS.Quiz) { CS.Quiz.norm(E.project); }
    if (CS.Sections) { CS.Sections.norm(); }
    if (E.project.slides.map(function (x) { return x.id + ":" + (x.sec || ""); }).join() !== ord0) {
      if (curS && E.project.slides.indexOf(curS) >= 0) { E.cur = E.project.slides.indexOf(curS); }
      if (!pend && CS.History && CS.History.amend) { CS.History.amend(); }
    }
    if (CS.Branches) { CS.Branches.norm(E.project); CS.Branches.begin(E.project); }
    thumbsEl.innerHTML = "";
    var alive = new Set();
    E.project.slides.forEach(function (s, i) {
      alive.add(s.id);
      var c = thumbCanvas.get(s.id), fresh = !c || force || s.type === "index" || s.type === "itin";
      if (!c) { c = h("canvas", { "aria-hidden": "true" }); thumbCanvas.set(s.id, c); }
      var b = h("button", { type: "button", class: "thumb", role: "treeitem", "aria-current": i === E.cur ? "true" : null, tabindex: i === E.cur ? "0" : "-1" });
      b.appendChild(h("span", { class: "tmini" }, [c, h("span", { class: "tkind", "aria-hidden": "true" })]));
      b.appendChild(h("span", { class: "tnum", "aria-hidden": "true", text: String(i + 1) }));
      var li = h("li", { draggable: "true", role: "none" }, [b]);
      b.addEventListener("click", function () { go(idxOfLi(li)); });
      b.addEventListener("keydown", function (e) {
        var k = idxOfLi(li);
        if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
          e.preventDefault(); var mk = CS.Mover && CS.Mover.kind(k).k;
          var md = e.key === "ArrowUp" ? -1 : 1;
          if (((mk === "pre" && md < 0) || (mk === "quiz" && md > 0)) && CS.Quiz.fixed(E.project, k + md)) { CS.Mover.step(k, md, "thumb"); } else { moveSlide(k, md, true); }
        }
        else if (CS.Branches && CS.Branches.treeKey(e, b)) { return; }
        else if (e.key === "Delete") { e.preventDefault(); deleteSlide(k); }
        else if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) { e.preventDefault(); CS.Sections.thumbMenu(k, b); }
      });
      b.addEventListener("contextmenu", function (e) { e.preventDefault(); CS.Sections.thumbMenu(idxOfLi(li), b, e); });
      li.addEventListener("dragstart", function (e) { dragFrom = idxOfLi(li); li.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(dragFrom)); });
      li.addEventListener("dragend", function () { li.classList.remove("dragging"); thumbsEl.querySelectorAll(".dropbefore,.dropafter").forEach(function (x) { x.classList.remove("dropbefore", "dropafter"); }); });
      li.addEventListener("dragover", function (e) {
        if (CS.Sections.dragOver(li, idxOfLi(li), e)) { return; }
        if (dragFrom < 0) { return; }
        var r = li.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
        if (CS.Branches && !CS.Branches.dropRule(dragFrom, idxOfLi(li), after)) { li.classList.remove("dropbefore", "dropafter"); return; }
        e.preventDefault();
        li.classList.toggle("dropafter", after); li.classList.toggle("dropbefore", !after);
      });
      li.addEventListener("dragleave", function () { li.classList.remove("dropbefore", "dropafter"); });
      li.addEventListener("drop", function (e) {
        if (CS.Sections.drop(li, idxOfLi(li), e)) { return; }
        e.preventDefault();
        if (dragFrom < 0) { return; }
        var r = li.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
        var to = idxOfLi(li) + (after ? 1 : 0);
        if (to > dragFrom) { to--; }
        var from = dragFrom; dragFrom = -1;
        if (CS.Branches) {
          var rule = CS.Branches.dropRule(from, idxOfLi(li), after);
          if (!rule) { return; }
          if (rule.group) { CS.Branches.moveGroup(from, rule.ins); return; }
          to = rule.to;
        }
        var tsec = E.project.slides[idxOfLi(li)].sec;
        if (to !== from) { reorder(from, to, false, tsec); }
        else if (tsec && E.project.slides[from].sec !== tsec) { CS.History.commit(); E.project.slides[from].sec = tsec; E.dirty = true; CS.History.commit(); renderThumbs(); go(from); }
      });
      thumbsEl.appendChild(li);
      if (fresh) { drawThumb(s); }
      updateThumbLabel(i);
      if (CS.Sections) {
        CS.Sections.decorate(li, i);
        var sn = s.sec && CS.Sections.byId(s.sec);
        if (sn && typeof s.br !== "number" && !(CS.Quiz.on(E.project) && i >= CS.Quiz.tailStart(E.project))) {
          var tb = li.querySelector(".thumb"); tb.setAttribute("aria-label", tb.getAttribute("aria-label") + ", sección «" + CS.au(sn.name) + "»"); }
      }
      CS.Quiz.decorate(li, i);
    });
    var curLi = thumbsEl.children[E.cur];
    if (curLi && (curLi.classList.contains("sec-hidden") || curLi.classList.contains("sec-closed"))) {
      var vis = Array.prototype.filter.call(thumbsEl.querySelectorAll(".thumb,.sec-tog"), function (b) { return b.getClientRects().length > 0; })[0];
      if (vis) { vis.tabIndex = 0; }
    }
    thumbCanvas.forEach(function (c, id) { if (!alive.has(id)) { thumbCanvas.delete(id); } });
    if (CS.Branches) { CS.Branches.end(); CS.Branches.renderMap(); }
    if (E.afterThumbs) { E.afterThumbs(); }
  }
  function resultLast() {
    var arr = E.project.slides, before = arr.map(function (x) { return x.id; }).join();
    CS.Quiz.norm(E.project);
    return arr.map(function (x) { return x.id; }).join() !== before;
  }
  function reorder(from, to, keepFocus, sec, confirmed) {
    var ixp = CS.Pretest && CS.Pretest.ixPos ? CS.Pretest.ixPos(E.project) : -1;
    if (ixp >= 0 && from > ixp && to <= ixp) { to = ixp + 1; }
    if (!confirmed && CS.Quiz.guardMove(from, to, function () { reorder(from, Math.min(to, E.project.slides.length - 2), keepFocus, sec, true); })) { return; }
    CS.History.commit();
    if (E.beforeMove) { var bm = E.beforeMove; E.beforeMove = null; bm(); }
    var arr = E.project.slides, s = arr.splice(from, 1)[0];
    arr.splice(to, 0, s);
    if (sec) { s.sec = sec; }
    var fixed = resultLast();
    if (CS.Sections) { CS.Sections.norm(); }
    to = arr.indexOf(s);
    E.cur = to; E.dirty = true; CS.History.commit();
    renderThumbs(); go(to);
    if (keepFocus) { thumbsEl.children[to].querySelector(".thumb").focus(); }
    if (!confirmed) {
      if (fixed) { announce(CS.Quiz.on(E.project) ? "El cuestionario final va siempre al final." : "«Has llegado al final» es siempre la última diapositiva."); }
      else if (CS.Mover) { CS.Mover.say(CS.Mover.where(to)); }
      else { announce("Diapositiva movida a la posición " + (to + 1) + " de " + arr.length + "."); }
    }
  }
  E.reorder = reorder;
  function moveSlide(i, d, keepFocus) {
    if (CS.Branches && CS.Branches.move(i, d, keepFocus)) { return; }
    var to = i + d, arr = E.project.slides, s = arr[i];
    if (to < 0 || to >= E.project.slides.length) { if (CS.Mover) { CS.Mover.say(to < 0 ? "Ya está al principio del curso." : "Ya está al final del curso."); } return; }
    var nb = arr[to];
    if (s.sec && nb && nb.sec && nb.sec !== s.sec && s.type !== "result" && nb.type !== "result" && nb.type !== "qintro") {
      CS.History.commit();
      s.sec = nb.sec; E.dirty = true; CS.History.commit();
      renderThumbs(); go(i);
      if (keepFocus) { focusThumb(i); }
      var sn = CS.Sections.byId(nb.sec);
      var msg = "La diapositiva " + (i + 1) + " pasa a la sección «" + (sn ? CS.au(sn.name) : "") + "». Ctrl+Z para deshacer.";
      if (CS.Mover) { CS.Mover.say(msg); } else { announce(msg); }
      return;
    }
    reorder(i, to, keepFocus);
  }

  E.moveSlide = moveSlide;
  function focusThumb(i) { var li = thumbsEl.children[i], b = li && li.querySelector(".thumb"); if (b) { b.focus(); } }
  E.focusThumb = focusThumb;
  function go(i) {
    finishEditing();
    if (CS.Sections && CS.Sections.open(CS.clamp(i, 0, E.project.slides.length - 1))) { renderThumbs(); }
    if (CS.Branches && CS.Branches.open(CS.clamp(i, 0, E.project.slides.length - 1))) { renderThumbs(); }
    var was = E.project.slides[E.cur] ? E.project.slides[E.cur].id : null;
    E.cur = CS.clamp(i, 0, E.project.slides.length - 1);
    E.sel = null;
    var changed = was !== (E.project.slides[E.cur] ? E.project.slides[E.cur].id : null);
    if (changed) { if (CS.LayoutEditor) { CS.LayoutEditor.reset(); } if (CS.InteractiveEditor) { CS.InteractiveEditor.sub = null; } }
    Array.prototype.forEach.call(thumbsEl.children, function (li, k) {
      var b = li.querySelector(".thumb");
      if (k === E.cur) { b.setAttribute("aria-current", "true"); b.tabIndex = 0; li.scrollIntoView({ block: "nearest", inline: "nearest" }); } else { b.removeAttribute("aria-current"); b.tabIndex = -1; }
    });
    renderSlide();
    if (changed) { ["props", "props-body"].forEach(function (id) { var pe = $(id); if (pe) { pe.scrollTop = 0; } }); var pp = document.querySelector(".ed-props"); if (pp) { pp.scrollTop = 0; } }
    if (CS.Branches) { CS.Branches.renderMap(); }
  }
  E.go = go;

  function fitStage() {
    var p = E.project;
    var cs = getComputedStyle(stageWrap);
    var aw = stageWrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var ah = stageWrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var sbar = $("slidebar"); if (sbar && stageWrap.contains(sbar) && window.innerWidth > 900) { ah -= sbar.offsetHeight + 12; }
    var vxp = $("vx-tl"); if (vxp && !vxp.hidden && stageWrap.contains(vxp) && window.innerWidth > 900) { ah -= vxp.offsetHeight + 12; }
    ["tpl-here", "tpl-foot"].forEach(function (id) { var x = $(id); if (x && !x.hidden && window.innerWidth > 900) { ah -= x.offsetHeight + 12; } });
    if (window.innerWidth <= 900) { ah = Math.max(ah, Math.min(aw * p.size.h / p.size.w, window.innerHeight * 0.7)); }
    scale = Math.max(0.1, Math.min(aw / p.size.w, ah / p.size.h));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.floor(p.size.w * scale), hh = Math.floor(p.size.h * scale);
    stage.style.width = w + "px"; stage.style.height = hh + "px";
    canvas.style.width = w + "px"; canvas.style.height = hh + "px";
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr);
  }
  function draw() {
    raf = 0;
    if (!E.project) { return; }
    var s = slide();
    if (!isCanvasSlide(s)) { return; }
    var fr = CS.framed(s, E.project);
    if (stage.classList.contains("framed") !== fr) { stage.classList.toggle("framed", fr); if (s.type === "content") { renderOverlay(); } }
    var hide = new Set();
    if (E.editing) { hide.add(E.editing.id); }
    var rte = E.rtEditing && s.type === "layout" ? E.rtEditing : null, ro = { keys: {} };
    var over = CS.Render.drawSlide(canvas.getContext("2d"), s, E.project, scale * dpr, { hideText: hide, emptyCells: true, faces: LE().faces, editing: rte, rectOut: ro });
    E.textRects = ro.keys;
    if (rte) { rte.ro = ro; if (rte.ctl && ro.rect) { rte.ctl.place(layoutRect(rte, ro), layoutBase(rte, ro)); } }
    if (s.type === "layout") {
      var was = LE().overflow.join() + "|" + (LE().fitted || []).join(), now = (over || []).join() + "|" + ((over && over.fitted) || []).join();
      LE().overflow = over || []; LE().fitted = (over && over.fitted) || [];
      if (was !== now) { renderOverlay(); if (!E.sel || LE().overflow.length || was) { if (!(E.sel && LE().syncOverflowNote())) { renderProps(); } } }
    }
  }
  function redraw() { if (!raf) { raf = requestAnimationFrame(draw); } }
  E.redraw = function () { redraw(); if (E.project && E.dirty && !E.tplOn) { scheduleThumb(E.cur); } };
  CS.onFondoReady = function () { if (E.project) { redraw(); scheduleThumb(E.cur); } };
  E.showImages = function () {
    var s = slide(), proj = E.project;
    if (!isCanvasSlide(s)) { return; }
    redraw();
    CS.ensureImages(s, "lienzo").then(function () {
      if (E.project !== proj || slide() !== s) { return; }
      redraw();
      if (s.type === "layout" && s.cells.some(function (e) { return e && e.kind === "hotspots" && e.id === E.sel; })) { E.rerenderOverlayKeepFocus(); }
    });
  };

  function ks() { var s = slide(); return s && E.project && CS.framed(s, E.project) ? scale * CS.frameBox().w : scale; }
  function boxStyle(div, e) {
    var scale = ks();
    div.style.left = (e.x * scale) + "px"; div.style.top = (e.y * scale) + "px";
    div.style.width = Math.max(6, e.w * scale) + "px"; div.style.height = Math.max(6, e.h * scale) + "px";
    div.style.transform = e.rot ? "rotate(" + e.rot + "deg)" : "";
  }
  function renderOverlay() {
    overlay.innerHTML = "";
    var s = slide();
    if (s.type === "layout") { LE().renderOverlay(overlay, scale); if (E.afterOverlay) { E.afterOverlay(); } return; }
    CS.Render.drawOrder(s.elements).forEach(function (e) {
      var d = h("div", { class: "el" + (e.id === E.sel ? " sel" : ""), tabindex: "0", role: "button", "aria-pressed": e.id === E.sel ? "true" : "false",
        "aria-label": elLabel(e), "data-id": e.id, "aria-describedby": "el-help" });
      boxStyle(d, e);
      if (e.id === E.sel) {
        ["nw", "ne", "sw", "se"].forEach(function (c) { d.appendChild(h("span", { class: "handle " + c, "data-h": c, "aria-hidden": "true" })); });
      }
      overlay.appendChild(d);
    });
    if (CS.Capas && s.type === "content") { CS.Capas.numeros(overlay, s, scale); }
    if (!$("el-help")) {
      document.body.appendChild(h("p", { id: "el-help", class: "visually-hidden", text: "Flechas: mover. Mayús más flechas: cambiar el tamaño. Intro: editar el texto. Suprimir: eliminar. Escape: quitar la selección." }));
    }
    if (E.afterOverlay) { E.afterOverlay(); }
  }
  function renderSlide() {
    var s = slide();
    if (CS.Conversa) { CS.Conversa.stop(); }
    if (CS.Capas) { CS.Capas.para(); CS.Capas.cierraPop(false); }
    finishEditing();
    var content = isCanvasSlide(s);
    stage.hidden = !content;
    qeditor.hidden = content;
    $("insert-tools").hidden = s.type !== "content";
    $("toolbar").hidden = false;
    stage.classList.toggle("layout", s.type === "layout");
    stage.classList.toggle("framed", CS.framed(s, E.project));
    if (s.type !== "layout") { LE().reset(); }
    var pos = $("s-pos"); if (pos) { pos.textContent = CS.Branches && CS.Branches.has(E.project) ? String(CS.Branches.pos(E.project, E.cur)).replace(" · ", " / ") : (E.cur + 1) + " / " + E.project.slides.length; }
    var pv = $("s-prev"), nx = $("s-next"); if (pv) { pv.disabled = E.cur === 0; } if (nx) { nx.disabled = E.cur >= E.project.slides.length - 1; }
    var isRes = CS.Quiz.fixed(E.project, E.cur), lastMovable = E.project.slides.length - 2;
    var isLead = CS.Pretest && CS.Pretest.isLead && CS.Pretest.isLead(E.project, E.cur);
    $("s-up").disabled = E.cur === 0 || isRes || isLead;
    $("s-down").disabled = E.cur >= lastMovable || isRes || isLead;
    $("s-dup").disabled = isRes || isLead || (CS.Branches ? !CS.Branches.canDup(E.cur) : false);
    $("s-del").disabled = E.project.slides.length <= 1 || isRes;
    if (E.tplOn && E.project.tpl !== s) { CS.Tpl.ensure(E.project); CS.History.amend(); renderSlide(); return; }
    if (E.onSlide && !E.tplOn) { E.onSlide(); }
    if (content) {
      var proj = E.project;
      CS.ensureImages(s, "lienzo").then(function () {
      if (E.project !== proj || slide() !== s) { return; }
      redraw();
      if (s.type === "layout" && s.cells.some(function (e) { return e && e.kind === "hotspots" && e.id === E.sel; })) { E.rerenderOverlayKeepFocus(); }
    });
      fitStage();
      var cvName = E.tplOn ? "Plantilla del curso" : E.place(E.cur) + (s.type === "layout" ? " con maqueta" : "") + (CS.slideText(s) ? ": " + CS.au(CS.slideText(s).slice(0, 200)) : "");
      canvas.setAttribute("aria-label", window.CuriI18n && window.CuriI18n.t ? window.CuriI18n.t(cvName) : cvName);
      draw();
      renderOverlay();
    } else {
      renderQEditor();
    }
    renderProps();
  }
  E.renderSlide = renderSlide;
  E.renderThumbs = renderThumbs;
  E.updateThumbLabel = updateThumbLabel;
  E.rerenderOverlayKeepFocus = function () {
    var f = document.activeElement, cell = f && f.closest && f.closest("#overlay [data-cell]");
    var fel = f && f.closest && f.closest("#overlay .el, #minibar"), felSel = fel ? (fel.id === "minibar" ? "#minibar [data-k=\"" + f.getAttribute("data-k") + "\"]" : '#overlay .el[data-id="' + fel.getAttribute("data-id") + '"]') : null;
    var sel = felSel || (cell ? '#overlay [data-cell="' + cell.getAttribute("data-cell") + '"] ' + (f.getAttribute("data-point") ? '[data-point="' + f.getAttribute("data-point") + '"]' : "." + String(f.className).split(" ")[0]) : null);
    renderOverlay();
    if (f && document.contains(f)) { f.focus(); } else if (sel) { var n = document.querySelector(sel); if (n) { n.focus(); } }
  };
  E.refitStage = function () { if (E.project && slide() && isCanvasSlide(slide())) { fitStage(); draw(); if (E.rerenderOverlayKeepFocus) { E.rerenderOverlayKeepFocus(); } } };
  E.renderOverlayOnly = function () { if (isCanvasSlide(slide())) { renderOverlay(); } };
  var ovTimer = 0;
  E.scheduleOverlay = function () { clearTimeout(ovTimer); ovTimer = setTimeout(function () { if (E.project && slide() && slide().type === "layout") { var f = document.activeElement; renderOverlay(); if (f && document.contains(f)) { f.focus(); } } }, 250); };

  function paintSelection() {
    overlay.querySelectorAll(".el").forEach(function (d) {
      var on = d.dataset.id === E.sel;
      d.classList.toggle("sel", on);
      d.setAttribute("aria-pressed", on ? "true" : "false");
      var hs = d.querySelectorAll(".handle");
      if (on && !hs.length) { ["nw", "ne", "sw", "se"].forEach(function (c) { d.appendChild(h("span", { class: "handle " + c, "data-h": c, "aria-hidden": "true" })); }); }
      if (!on) { hs.forEach(function (x) { x.remove(); }); }
    });
    if (E.afterOverlay) { E.afterOverlay(); }
  }
  function select(id, focus) {
    if (slide().type === "layout") { var ci = id ? slide().cells.findIndex(function (e) { return e && e.id === id; }) : -1; LE().selectCell(ci, focus); return; }
    if (E.editing && E.editing.id !== id) { finishEditing(); }
    E.sel = id;
    if (overlay.querySelectorAll(".el").length === slide().elements.length) { paintSelection(); } else { renderOverlay(); }
    renderProps();
    if (focus && id) { var d = overlay.querySelector('[data-id="' + id + '"]'); if (d) { d.focus(); } }
  }
  E.select = select;

  var drag = null, lastDown = { id: null, t: 0 };
  function onPointerDown(ev) {
    if (slide().type === "layout") { return; }
    if (ev.button !== 0 && ev.pointerType === "mouse") { return; }
    var d = ev.target.closest(".el");
    if (!d) { if (ev.target === overlay) { finishEditing(); select(null); } return; }
    if (E.editing && E.editing.id === d.dataset.id) { return; }
    var e = slide().elements.filter(function (x) { return x.id === d.dataset.id; })[0];
    if (!e) { return; }
    var now = Date.now();
    if (lastDown.id === e.id && now - lastDown.t < 450 && !ev.target.dataset.h) {
      lastDown = { id: null, t: 0 };
      if (e.kind === "shape" && e.geom !== "line") { ev.preventDefault(); startEditing(e); return; }
    }
    lastDown = { id: e.id, t: now };
    if (E.sel !== e.id) { select(e.id); }
    d.focus({ preventScroll: true });
    var hd = ev.target.dataset.h || null;
    drag = { el: e, div: d, mode: hd, sx: ev.clientX, sy: ev.clientY, ox: e.x, oy: e.y, ow: e.w, oh: e.h, moved: false };
    try { overlay.setPointerCapture(ev.pointerId); } catch (x) {}
    ev.preventDefault();
  }
  function onPointerMove(ev) {
    if (!drag) { return; }
    var dx = (ev.clientX - drag.sx) / ks(), dy = (ev.clientY - drag.sy) / ks(), e = drag.el;
    if (Math.abs(dx) + Math.abs(dy) > 1) { drag.moved = true; }
    if (!drag.mode) { e.x = Math.round(drag.ox + dx); e.y = Math.round(drag.oy + dy); }
    else {
      var m = drag.mode, nx = drag.ox, ny = drag.oy, nw = drag.ow, nh = drag.oh;
      if (m.indexOf("e") >= 0) { nw = drag.ow + dx; }
      if (m.indexOf("s") >= 0) { nh = drag.oh + dy; }
      if (m.indexOf("w") >= 0) { nw = drag.ow - dx; nx = drag.ox + dx; }
      if (m.indexOf("n") >= 0) { nh = drag.oh - dy; ny = drag.oy + dy; }
      if (e.kind === "image" && !ev.shiftKey) {
        var r = drag.ow / drag.oh;
        if (Math.abs(nw - drag.ow) > Math.abs(nh - drag.oh) * r) { nh = nw / r; } else { nw = nh * r; }
        if (m.indexOf("n") >= 0) { ny = drag.oy + drag.oh - nh; }
        if (m.indexOf("w") >= 0) { nx = drag.ox + drag.ow - nw; }
      }
      if (nw >= 8 && nh >= 8) { e.x = Math.round(nx); e.y = Math.round(ny); e.w = Math.round(nw); e.h = Math.round(nh); }
    }
    boxStyle(drag.div, e);
    redraw();
  }
  function onPointerUp() {
    if (!drag) { return; }
    var moved = drag.moved;
    drag = null;
    if (moved) { touch(); renderProps(); if (E.afterOverlay) { E.afterOverlay(); } }
  }
  function onOverlayKey(ev) {
    if (slide().type === "layout") { return; }
    var d = ev.target.closest(".el");
    if (!d || E.editing) { return; }
    var e = selEl();
    if (!e || e.id !== d.dataset.id) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(d.dataset.id, true); }
      return;
    }
    var step = ev.shiftKey ? 10 : 1, k = ev.key, done = true;
    if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
      var dx = k === "ArrowLeft" ? -step : k === "ArrowRight" ? step : 0, dy = k === "ArrowUp" ? -step : k === "ArrowDown" ? step : 0;
      if (ev.shiftKey && !(ev.ctrlKey || ev.metaKey)) { e.w = Math.max(8, e.w + dx); e.h = Math.max(8, e.h + dy); }
      else if (ev.ctrlKey || ev.metaKey) { e.w = Math.max(8, e.w + Math.sign(dx)); e.h = Math.max(8, e.h + Math.sign(dy)); }
      else { e.x += dx; e.y += dy; }
      touch(); redraw(); boxStyle(d, e); renderPropsPosition(); if (E.afterOverlay) { E.afterOverlay(); }
    } else if (k === "Enter") {
      if (e.kind === "shape" && e.geom !== "line") { startEditing(e); }
    } else if (k === "Delete" || k === "Backspace") {
      deleteEl(e);
    } else if (k === "Escape") {
      select(null); canvas.focus();
    } else { done = false; }
    if (done) { ev.preventDefault(); }
  }

  function underOf(e) {
    var f = e.fill, s = slide();
    if (f && f.type === "solid" && f.color && (f.alpha == null || f.alpha >= 0.5)) { return f.color; }
    var bg = CS.color(s.bg && s.bg.color, "#ffffff");
    if (s.bg && s.bg.mode === "course" && CS.bgOf && E.project.theme) { bg = CS.bgOf(s, E.project.theme).color || bg; }
    if (s.bg && s.bg.mode === "none" && E.project.theme) { bg = CS.color(E.project.theme.bg, "#ffffff"); }
    return bg;
  }
  function historyThenReopen(redo, sel, reopen) {
    var at = E.cur;
    if (!(redo ? CS.History.redo() : CS.History.undo())) { return; }
    if (E.cur !== at) { return; }
    var ctl = reopen();
    if (ctl) { var t = ctl.total(); ctl.setSel(Math.min(sel.a, t), Math.min(sel.z, t)); ctl.update(); }
  }
  function startEditing(e) {
    finishEditing();
    if (e.paras) { CS.flatten(e); }
    E.editing = e;
    var scale = ks();
    var st = e.style, ins = e.inset || { l: 0, t: 0, r: 0, b: 0 }, fs = e.fontScale || 1, th = E.project.theme || CS.cleanTheme(null);
    var base = { pt: st.size, px: st.size * scale * fs, family: st.font, color: st.color, lh: 1.2, align: st.align, valign: st.valign, bold: st.bold, italic: st.italic,
      colors: CS.rtColors(th, underOf(e), st.color), k: scale * fs };
    var rect = { x: (e.x + ins.l) * scale, y: (e.y + ins.t) * scale, w: Math.max(8, (e.w - ins.l - ins.r) * scale), h: Math.max(8, (e.h - ins.t - ins.b) * scale), rot: e.rot, frame: true };
    var ed = { id: e.id, obj: e, key: "text" };
    E.rtEditing = ed;
    ed.ctl = CS.RichEdit.inplace({ link: !E.tplOn, layer: $("rt-layer"), rt: CS.RichEdit.get(e, "text", 10000), max: 10000, theme: th, base: base, rect: rect, label: "Texto del cuadro", selectAll: true, noBar: !!CS.Barra, floatBar: true,
      onChange: function (rt) { CS.RichEdit.set(e, "text", rt); touch(); syncPropsText(); redraw(); var d = overlay.querySelector('[data-id="' + e.id + '"]'); if (d) { d.setAttribute("aria-label", elLabel(e)); } },
      onDone: function () { if (E.rtEditing === ed) { finishEditing(false); } },
      onEscape: function () { finishEditing(true); },
      onHistory: function (redo, sel) { var id = e.id; historyThenReopen(redo, sel, function () { var x = slide().elements && slide().elements.filter(function (q) { return q.id === id; })[0]; if (!x || x.kind !== "shape") { return null; } select(id); startEditing(x); return E.rtEditing && E.rtEditing.ctl; }); } });
    redraw();
    if (E.afterProps) { E.afterProps(); }
  }
  function layoutRect(ed, ro) {
    var r = CS.cellRects(slide(), E.project)[ed.cell] || { y: 0 };
    return { x: ro.rect.x / dpr, y: ro.rect.y / dpr, w: ro.rect.w / dpr, h: ro.rect.h / dpr, tbY: r.y * scale };
  }
  function layoutBase(ed, ro) {
    return { pt: ro.size / ro.k, px: ro.size / dpr, family: ro.family, color: ro.color, lh: ro.lh, align: ed.obj.align, colors: ro.colors, k: ro.k / dpr, bold: !!ro.bold };
  }
  E.startCellText = function (i, key, o) {
    var s = slide(), el = s && s.type === "layout" ? s.cells[i] : null;
    if (!el || el.kind !== "text") { return false; }
    key = key === "title" ? "title" : "body";
    o = o || {};
    finishEditing();
    if (E.sel !== el.id) { LE().selectCell(i); }
    var ed = { id: el.id, obj: el, key: key, cell: i };
    E.rtEditing = ed;
    draw();
    if (!ed.ro || !ed.ro.rect) { E.rtEditing = null; redraw(); return false; }
    var ti = key === "title", max = ti ? 300 : 5000;
    ed.ctl = CS.RichEdit.inplace({ layer: $("rt-layer"), rt: ti ? (CurioseaScorm.RT.tget(el, "title", 300) || CS.RichEdit.get(el, "title", 300)) : CS.RichEdit.get(el, "body", 5000), max: max, theme: E.project.theme, base: layoutBase(ed, ed.ro), rect: layoutRect(ed, ed.ro),
      label: (ti ? "Título de la celda " : "Texto de la celda ") + (i + 1), single: ti, selectAll: !!o.selectAll, noBar: !!CS.Barra, floatBar: true,
      onChange: function (rt) { CS.RichEdit.set(el, key, rt); touch(); redraw(); CS.RichEdit.sync(ti ? "p-ttitle" : "p-tbody", el, key, max); },
      onDone: function () { if (E.rtEditing === ed) { finishEditing(false); } },
      onEscape: function () { finishEditing(true); },
      onHistory: function (redo, sel) { historyThenReopen(redo, sel, function () { return E.startCellText(i, key) ? E.rtEditing.ctl : null; }); } });
    if (E.afterProps) { E.afterProps(); }
    return true;
  };
  function finishEditing(refocus) {
    var e = E.editing, r = E.rtEditing;
    if (!e && !r) { return; }
    E.editing = null; E.rtEditing = null;
    if (r && r.ctl) { r.ctl.destroy(); }
    redraw();
    renderOverlay();
    var a = document.activeElement;
    if (!(a && a !== document.body && propsBody.contains(a))) { renderProps(); }
    if (refocus) {
      var d = e ? overlay.querySelector('[data-id="' + e.id + '"]') : (r && r.cell != null ? overlay.querySelector('[data-cell="' + r.cell + '"] .cell-sel') : null);
      if (d) { d.focus(); }
    }
  }
  E.finishEditing = finishEditing;

  E.addVideo = function (o) {
    if (slide().type === "layout") { LE().placeVideo(o); return; }
    E.addElement(CS.newVideo(E.project, o));
  };
  function freeSpot(el, els) {
    var W = E.project.size.w, H = E.project.size.h;
    var obs = els.filter(function (o) { return !(o.w * o.h > W * H * 0.8); });
    function hits(x, y) { return obs.some(function (o) { return x < o.x + o.w && x + el.w > o.x && y < o.y + o.h && y + el.h > o.y; }); }
    var ys = [0.4, 0.1, 0.7, 0.25, 0.55, 0.82];
    for (var i = 0; i < ys.length; i++) { var y = Math.round(Math.min(H - el.h, H * ys[i])); if (!hits(el.x, y)) { el.y = y; return; } }
    var n = obs.length, d = Math.round(Math.min(W, H) * 0.04);
    el.x = Math.min(W - el.w, el.x + d * n % Math.max(1, W - el.w)); el.y = Math.min(H - el.h, el.y + d * n % Math.max(1, H - el.h));
  }
  E.addElement = function (el, igual) {
    var s = slide();
    if (s.type !== "content") { return; }
    if (E.tplOn && !igual) { CS.Tpl.nace(E.project, el); }
    s.elements.push(el);
    touch(); E.showImages();
    select(el.id, true);
    announce(elLabel(el).split(":")[0] + " añadido.");
  };
  function deleteEl(e) {
    var s = slide(), i = s.elements.indexOf(e);
    if (i < 0) { return; }
    var fuera = function () { s.elements.splice(i, 1); }; if (CS.Capas) { CS.Capas.sinMover(s, fuera); } else { fuera(); }
    E.sel = null; touch(); redraw(); renderOverlay(); renderProps();
    announce("Elemento eliminado.");
    var next = overlay.querySelector(".el"); if (next) { next.focus(); } else { canvas.focus(); }
  }
  function orderEl(e, d) {
    var arr = slide().elements, i = arr.indexOf(e);
    var to = d === "front" ? arr.length - 1 : d === "back" ? 0 : CS.clamp(i + d, 0, arr.length - 1);
    arr.splice(i, 1); arr.splice(to, 0, e);
    touch(); redraw(); renderOverlay(); renderProps();
    announce(d === "front" ? "Traído al frente." : d === "back" ? "Enviado al fondo." : d > 0 ? "Traído hacia delante." : "Enviado hacia atrás.");
  }
  function duplicateEl(e) {
    var c = JSON.parse(JSON.stringify(e)), m = CS.Idiomas.renewIds(c); delete c.tc; delete c.ti; c.x += 16; c.y += 16;
    var sl = slide(); if (sl && sl.type === "content") { CS.Idiomas.copyLayer(E.project, e.id, sl.id + ".elements." + c.id, m); }
    E.addElement(c, true);
  }
  E.elOps = { sel: function () { return selEl(); }, del: function (e) { deleteEl(e); }, dup: function (e) { duplicateEl(e); }, order: function (e, d) { orderEl(e, d); },
    edit: function (e) { if (e && e.kind === "shape" && e.geom !== "line") { select(e.id); startEditing(e); return true; } return false; } };

  E.addAtEnd = function () {
    var p = E.project, t = CS.Quiz.tailStart(p) - 1;
    if (t >= 0 && CS.Branches && CS.Branches.has(p)) { var x = CS.Branches.map(p)[t]; if (x && x.role === "branch") { t = x.g.d; } }
    E.cur = Math.max(0, t);
    E.addSlide("layout");
  };
  E.addSlide = function (kind, pre, opt) {
    var s;
    var existing = E.project.slides.findIndex(function (x) { return x.type === "result"; });
    if (kind === "result" && existing >= 0) {
      go(existing);
      announce("El curso ya tiene una pantalla de resultado (diapositiva " + (existing + 1) + ").");
      thumbsEl.children[existing].querySelector(".thumb").focus();
      return;
    }
    if (kind === "decision") { CS.Branches.addDecision(); return; }
    if (kind === "finalquiz") { CS.Quiz.addQuestion(); return; }
    if (kind === "pretest") { CS.Pretest.addQuestion(); return; }
    var ref = slide(), from = E.cur;
    CS.History.commit();
    if (kind === "content") { s = CS.newContentSlide(ref && ref.type === "content" ? ref.bg.color : "#ffffff"); s.bg.mode = "course"; }
    else if (kind === "layout") { s = pre && pre.type === "layout" ? pre : CS.newLayoutSlide(LE().lastLayout()); }
    else if (kind === "result") { s = CS.newResult(); }
    else if (kind === "index") { s = CS.newIndex(); }
    else if (kind === "game") { s = pre && CS.Juegos && CS.Juegos.is(pre) ? pre : CS.Juegos.make("rosco", E.project.lang); }
    else if (kind === "story") { s = pre; }
    else if (kind === "talk") { s = pre && CS.Conversa.is(pre) ? pre : CS.Conversa.make(E.project.lang); }
    else { s = pre && pre.type === "question" ? pre : CS.newQuestion(kind, E.project.lang); }
    var at = kind === "result" ? E.project.slides.length : E.cur + 1;
    if (kind !== "result" && CS.Branches) {
      var bp = CS.Branches.insertPos(E.cur); at = bp.at;
      if (bp.br != null && kind === "index") { at = CS.Branches.map(E.project)[E.cur].g.end + 1; bp = { at: at }; }
      if (bp.br != null) { s.br = bp.br; if (ref && ref.sec) { s.sec = ref.sec; } if (s.type === "question") { s.graded = false; } }
    }
    if (existing >= 0 && at > existing) { at = existing; }
    var ts = CS.Quiz.tailStart(E.project); if (kind !== "result" && at > ts) { at = ts; }
    var he = CS.Pretest.headEnd(E.project); if (kind !== "result" && at < he) { at = he; }
    var repl = !!(opt && opt.replaceEmpty) && ref && ref.type === "layout" && !(ref.cells || []).some(Boolean) && !CS.isDec(ref) && !ref.ej && E.project.slides[from] === ref;
    if (repl) { if (ref.sec) { s.sec = ref.sec; } if (ref.br != null) { s.br = ref.br; if (s.type === "question") { s.graded = false; } } E.project.slides.splice(from, 1, s); at = from; }
    else { E.project.slides.splice(at, 0, s); }
    if (CS.Quiz && CS.Quiz.norm) { CS.Quiz.norm(E.project); at = E.project.slides.indexOf(s); }
    if (CS.Sections) { CS.Sections.norm(); }
    E.cur = at; E.sel = null; E.dirty = true; CS.History.commit(from);
    renderThumbs(); renderSlide();
    var nli = thumbsEl.children[at]; if (nli && nli.scrollIntoView) { try { nli.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { nli.scrollIntoView(false); } }
    announce(typeLabel(s) + (s.br != null ? " añadida a la respuesta " + CS.Branches.letter(s.br) + (s.type === "question" ? " como pregunta de repaso (dentro de una respuesta no cuentan para la nota)" : "") + "." : " añadida en la posición " + (at + 1) + "."));
    var first = s.type === "story" ? $("st-probar") : s.type === "talk" ? qeditor.querySelector("textarea") : s.type === "content" ? $("add-text") : s.type === "layout" ? document.querySelector('#toolbar .ctx-lay[aria-pressed="true"]') : qeditor.querySelector("textarea, input, select");
    if (first) { if (s.type === "talk") { first.focus({ preventScroll: true }); } else { first.focus(); } }
  };
  function duplicateSlide() {
    if (CS.Quiz.fixed(E.project, E.cur)) { return; }
    if (CS.Pretest && CS.Pretest.isLead(E.project, E.cur)) { announce("La portada va siempre delante del índice: no se duplica. Puedes añadir otra diapositiva detrás del índice."); return; }
    if (CS.Branches && !CS.Branches.canDup(E.cur)) { announce(CS.isDec(slide()) ? "La decisión no se puede duplicar." : CS.Branches.MSG_FULL); return; }
    CS.History.commit();
    var c = JSON.parse(JSON.stringify(slide()));
    var idMap = CS.Idiomas.renewIds(c); CS.Idiomas.copyLayer(E.project, slide().id, c.id, idMap);
    if (c.type === "talk" && CS.Conversa) { CS.Conversa.remap(c, idMap); }
    E.project.slides.splice(E.cur + 1, 0, c);
    E.cur++; resultLast(); E.cur = E.project.slides.indexOf(E.project.slides.filter(function (x) { return x.id === c.id; })[0]); E.dirty = true; CS.History.commit(); renderThumbs(); renderSlide();
    announce("Diapositiva duplicada.");
  }
  function deleteSlide(i) {
    if (E.project.slides.length <= 1) { return; }
    var idx = i == null ? E.cur : i;
    if (CS.Quiz.guardDelete(idx)) { return; }
    if (CS.Branches && CS.Branches.del(idx)) { return; }
    var wasLead = CS.Pretest && CS.Pretest.isLead(E.project, idx);
    CS.App.confirm("¿Eliminar la diapositiva " + (CS.Branches ? CS.Branches.num(E.project, idx) : String(idx + 1)) + "?", (wasLead ? CS.Pretest.LEAD_DEL + " " : "") + "Puedes recuperarla con Deshacer (Ctrl+Z).", "Eliminar", function () {
      quitaYa(idx); announce("Diapositiva eliminada." + (wasLead ? " " + CS.Pretest.LEAD_DEL : ""));
    });
  }
  function quitaYa(idx) {
    CS.History.commit();
    E.project.slides.splice(idx, 1);
    E.cur = Math.min(idx, E.project.slides.length - 1); E.sel = null; E.dirty = true; CS.History.commit();
    renderThumbs(); renderSlide();
    thumbsEl.children[E.cur].querySelector(".thumb").focus();
  }
  E.deleteNow = function (i, msg) {
    if (E.project.slides.length <= 1 || (CS.Branches && CS.Branches.del(i))) { return; }
    quitaYa(i); E.toast(msg);
  };

  function field(label, input, id) {
    input.id = id;
    return h("div", { class: "field" }, [h("label", { for: id, text: label }), input]);
  }
  function numInput(val, min, max, step, on) {
    var i = h("input", { type: "number", min: String(min), max: String(max), step: String(step || 1) });
    i.value = String(Math.round(val * 10) / 10);
    i.addEventListener("change", function () { var v = parseFloat(i.value); if (isFinite(v)) { on(CS.clamp(v, min, max)); touch(); redraw(); renderOverlay(); } });
    return i;
  }
  function colorInput(val, on) {
    var i = h("input", { type: "color" });
    i.value = val;
    i.addEventListener("input", function () { on(i.value); touch(); redraw(); });
    return i;
  }
  function checkField(label, checked, on, id) {
    var c = h("input", { type: "checkbox", id: id });
    c.checked = !!checked;
    c.addEventListener("change", function () { on(c.checked); touch(); redraw(); renderOverlay(); renderProps(); });
    return h("label", { class: "check", for: id }, [c, " " + label]);
  }
  function fontSelect(fonts, ufc, val, on) {
    if (!ufc.length) { return selectInput(fonts.map(function (f) { return [f, f]; }), val, on); }
    var s = selectInput([], val, on), g1 = h("optgroup", { label: "Tus tipografías" }), g2 = h("optgroup", { label: "Habituales" });
    ufc.forEach(function (f) { var o = h("option", { value: f.fam }); o.textContent = CS.au(f.name); if (f.fam === val) { o.selected = true; } g1.appendChild(o); });
    fonts.forEach(function (f) { var o = h("option", { value: f, text: f }); if (f === val) { o.selected = true; } g2.appendChild(o); });
    s.appendChild(g1); s.appendChild(g2); s.value = val;
    return s;
  }
  function selectInput(options, val, on) {
    var s = h("select");
    options.forEach(function (o) { var op = h("option", { value: o[0], text: o[1] }); if (o[0] === val) { op.selected = true; } s.appendChild(op); });
    s.addEventListener("change", function () { on(s.value); touch(); redraw(); renderOverlay(); });
    return s;
  }
  function section(title, kids) { return h("section", { class: "psec" }, [title ? h("h3", { text: title }) : null].concat(kids)); }
  var foldOpen = {};
  function foldSection(title, kids, key, openByDefault, o) {
    o = o || {};
    var open = o.open != null ? !!o.open : foldOpen[key] != null ? foldOpen[key] : !!openByDefault, bid = "pf-" + key;
    var body = h("div", { class: "psec-body", id: bid + "-c", hidden: open ? null : "" }, kids);
    var tog = h("button", { type: "button", class: "psec-tog", id: bid, "aria-expanded": open ? "true" : "false", "aria-controls": bid + "-c" }, [
      h("span", { text: title }),
      o.badge ? h("span", { class: "visually-hidden", text: ", " }) : null,
      o.badge ? h("span", { class: "psec-bd " + (o.badge.cls || ""), id: bid + "-bd", text: o.badge.text }) : null,
      h("span", { class: "psec-chev", "aria-hidden": "true" })
    ]);
    tog.addEventListener("click", function () {
      var o = tog.getAttribute("aria-expanded") !== "true";
      foldOpen[key] = o; tog.setAttribute("aria-expanded", o ? "true" : "false"); body.hidden = !o;
    });
    return h("section", { class: "psec fold" }, [h("h3", null, [tog]), body]);
  }
  function chipsInput(id, legend, options, val, on) {
    var fs = h("fieldset", { class: "chips", id: id }, [h("legend", { class: "visually-hidden", text: legend })]);
    options.forEach(function (o) {
      var r = h("input", { type: "radio", name: id + "-r", value: o[0], id: id + "-" + o[0], class: "chip-r" });
      if (o[0] === val) { r.checked = true; }
      r.addEventListener("change", function () { if (r.checked) { on(o[0]); touch(); redraw(); renderOverlay(); } });
      fs.appendChild(h("label", { class: "chip", for: r.id, title: o[2] || null }, [r, h("span", { text: o[1] })]));
    });
    return fs;
  }

  function a11yBadge(s) {
    var st = CS.A11y.status(s);
    return st === "missing" ? { text: CS.A11y.isPage(s) && CS.A11y.pageMissing(s) ? "Falta descripción" : CS.A11y.videos(s).concat(CS.A11y.audios(s)).some(function (v) { return v.missing(); }) && !CS.A11y.images(s).some(function (x) { return x.missing(); }) ? "Falta transcripción" : "Falta alt", cls: "no" } : st === "text" ? { text: "Solo texto", cls: "ok" } : st === "ok" ? { text: "\u2713 Completa", cls: "ok" } : null;
  }
  function a11yRefresh(s) {
    var bd = $("pf-a11y-bd"), b = a11yBadge(s);
    if (bd) {
      var was = bd.textContent;
      bd.textContent = b ? b.text : ""; bd.className = "psec-bd " + (b ? b.cls : ""); bd.hidden = !b;
      if (b && was && was !== b.text) { announce("Accesibilidad: " + b.text.replace("\u2713 ", "") + "."); }
    }
    updateThumbLabel(E.cur);
  }
  var a11yOpen = Object.create(null);
  E.a11yRefresh = function () { var s = slide(); if (s) { a11yRefresh(s); } };
  function decCheck(id, x, after, describedBy) {
    var c = h("input", { type: "checkbox", id: id, "aria-describedby": describedBy || null });
    c.checked = x.isDec ? x.isDec() : false;
    c.addEventListener("change", function () { CS.History.commit(); x.obj[x.dk] = c.checked; if (!c.checked && x.dk === "dec") { delete x.obj.dec; } touch(); CS.History.commit(); if (after) { after(c.checked); } });
    return h("label", { class: "check", for: id }, [c, " Es decorativa"]);
  }
  E.decCheck = decCheck;
  function orderList(s) {
    var its = s.type === "content" ? CS.A11y.pageOrder(s) : []; if (its.length < 2) { return []; }
    var name = function (it) {
      if (it.cells) { return "Tabla"; }
      var t = it.e.kind === "image" ? it.e.alt : it.e.kind === "video" ? it.e.title : CS.plainText(it.e); t = String(t || "").replace(/\s+/g, " ").trim().slice(0, 60);
      return (it.e.kind === "image" ? "Imagen: " : it.e.kind === "video" ? "Vídeo: " : "") + CS.au(t);
    };
    return [h("div", { class: "a11y-ord", role: "group", "aria-labelledby": "p-ord-l" }, [h("p", { class: "lbl", id: "p-ord-l", text: "Orden en que se lee" }), h("ol", { id: "p-ord" }, its.map(function (it) { return h("li", { text: name(it) }); })),
      h("p", { class: "hint", text: "De arriba abajo y de izquierda a derecha; las imágenes, al final. Para cambiarlo, mueve los elementos en la diapositiva." })])];
  }
  function a11ySection(s, altKids) {
    var A = CS.A11y, kids = [];
    if (A.isPage(s)) {
      var d = h("textarea", { id: "p-desc", rows: "4", maxlength: String(A.DESC_MAX), placeholder: "Ej.: Gráfico de barras con las ventas de 2026 por trimestre. El T4 es el más alto, casi el doble que el T1.", "aria-describedby": "p-desc-h" });
      d.value = s.desc || "";
      d.addEventListener("input", function () { if (d.value.trim()) { s.desc = d.value.slice(0, A.DESC_MAX); } else { delete s.desc; } touch(); cif.hidden = !A.looseNumbers(s); a11yRefresh(s); });
      var cif = h("p", { class: "hint", id: "p-cif", hidden: A.looseNumbers(s) ? null : "", text: "Las cifras del gráfico salen sueltas en el texto de la página. Si ya las cuentas aquí, bórralas de «Texto para lectores de pantalla»." });
      var dw = h("div", { class: "a11y-desc", hidden: s.textOnly ? "" : null }, [
        field("Describe lo que se ve (obligatorio)", d, "p-desc"),
        h("p", { class: "hint", id: "p-desc-h", text: "Describe gráficos, fotos y esquemas. No repitas el texto de la página: se lee entero, aparte, y tu descripción se añade detrás." }), cif
      ]);
      var to = h("input", { type: "checkbox", id: "p-textonly" });
      to.checked = !!s.textOnly;
      var det = h("p", { class: "hint", id: "p-det", hidden: s.det === "g" && !s.textOnly ? null : "" }, ["Desmarcada porque ", h("b", { text: "hemos detectado un gráfico o una imagen" }), "."]);
      to.addEventListener("change", function () {
        CS.History.commit(); if (to.checked) { s.textOnly = true; } else { delete s.textOnly; } touch(); CS.History.commit();
        dw.hidden = to.checked; det.hidden = !(s.det === "g" && !to.checked); a11yRefresh(s);
      });
      kids.push(dw, h("label", { class: "check", for: "p-textonly" }, [to, " Esta página solo tiene texto"]), det);
    }
    A.images(s).forEach(function (x, n) {
      var inp = h("input", { type: "text", id: "p-ialt-" + n, maxlength: "500", placeholder: "Describe la imagen" });
      inp.value = x.get(); inp.disabled = x.isDec();
      inp.addEventListener("input", function () { x.obj[x.key] = inp.value; touch(); a11yRefresh(s); });
      var fl = field(x.label, inp, "p-ialt-" + n); fl.querySelector("label").id = "p-ialt-" + n + "-l";
      kids.push(fl, decCheck("p-idec-" + n, x, function (on) { inp.disabled = on; a11yRefresh(s); }, "p-ialt-" + n + "-l"));
    });
    CS.A11y.videos(s).forEach(function (v, n) { kids = kids.concat(trField(v.obj, "p-vtr-" + n)); });
    kids = kids.concat(altKids, orderList(s));
    var miss = A.missing ? A.missing(E.project) : [], otras = miss.filter(function (m) { return m.slide !== E.cur; });
    if (otras.length && CS.App && CS.App.goToMissing) {
      var sig = otras.filter(function (m) { return m.slide > E.cur; })[0] || otras[0];
      var nb = h("button", { type: "button", class: "linkbtn a11y-next", id: "p-a11y-next" }, [document.createTextNode("Siguiente que falta "), h("span", { "aria-hidden": "true", text: "→" })]);
      nb.addEventListener("click", function () {
        CS.App.goToMissing(sig);
        setTimeout(function () { E.announce("Siguiente que falta: " + sig.label + (miss.length === 1 ? ". Es la última que falta." : ". Faltan " + miss.length + " en total.")); }, 60);
      });
      kids.push(h("p", { class: "a11y-nextrow" }, [nb]));
    }
    var b = a11yBadge(s), sec = foldSection("Accesibilidad", kids, "a11y", false, { badge: b || { text: "" }, open: CS.A11y.status(s) === "missing" || a11yOpen[s.id] === true });
    sec.querySelector(".psec-tog").addEventListener("click", function (ev) { a11yOpen[s.id] = ev.currentTarget.getAttribute("aria-expanded") === "true"; });
    return sec;
  }

  function renderPropsPosition() {
    var e = selEl();
    if (!e) { return; }
    ["x", "y", "w", "h"].forEach(function (k) { var i = $("p-" + k); if (i && document.activeElement !== i) { i.value = String(Math.round(e[k])); } });
  }
  function syncPropsText() { var e = selEl(); if (e) { CS.RichEdit.sync("p-text", e, "text", 10000); } }

  function renderProps() {
    renderProps0();
    placeMore();
    if (CS.Branches) { CS.Branches.afterProps(propsBody); }
    if (E.afterProps) { E.afterProps(); }
  }
  function renderProps0() {
    if (CS.Quiz.toastSync) { CS.Quiz.toastSync(); }
    propsBody.innerHTML = "";
    var s = slide();
    if (!s) { return; }
    if (s.type === "decision") { CS.Branches.renderProps(propsBody, s); return; }
    if (CS.Capas && CS.Capas.props(propsBody, s)) { return; }
    if (CS.Narracion && CS.Narracion.props(propsBody, s)) { return; }
    if (s.type === "layout") { LE().renderProps(propsBody); return; }
    if (s.type === "qintro" || s.type === "ptintro" || s.type === "itin") { propsBody.appendChild(CS.Quiz.propsFor(s)); return; }
    if (s.type === "index") { propsBody.appendChild(indexProps(s)); return; }
    if (s.type === "game") { CS.Juegos.props(propsBody, s, gameCtx()); return; }
    if (s.type === "story") { CS.Historia.props(propsBody, s, gameCtx()); return; }
    if (s.type === "talk") { CS.Conversa.props(propsBody, s, gameCtx()); return; }
    if (s.type === "cover") { propsBody.appendChild(section("Portada", [E.nameField(s, "p-name"), h("p", { class: "hint", text: "Va siempre la primera. El diseño, los textos y la imagen se cambian en la diapositiva; la duración, en «Curso» › General." })])); return; }
    if (s.type !== "content") {
      var q = s.type === "question", on = CS.Quiz.on(E.project), inq = q && CS.Quiz.inQuiz(E.project, E.cur);
      if (s.type === "result" && !on) {
        propsBody.appendChild(section("Final del curso", [E.nameField(s, "p-name"),
          h("p", { class: "hint", text: "El curso se completa al ver todas las diapositivas y termina aquí. No se puede mover; se desactiva con «Mostrar la pantalla final», arriba." }),
          h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } })]));
        return;
      }
      propsBody.appendChild(section(q ? "Pregunta" : "Pantalla de resultado", [
        q ? CS.Quiz.whereField(s, "p-where") : null,
        E.nameField(s, "p-name"),
        q ? null : h("p", { class: "hint", text: "Muestra la nota, si ha aprobado y, si quedan intentos, el botón para volver a intentarlo." }),
        !q || inq ? h("p", { class: "kv" }, [h("span", { text: "Nota mínima" }), h("b", { text: E.project.passScore + " %" })]) : null,
        !q || inq ? h("p", { class: "kv" }, [h("span", { text: "Intentos" }), h("b", { text: E.project.attempts ? String(E.project.attempts) : "Sin límite" })]) : null,
        h("button", { type: "button", class: "btn ghost sm", text: "Cambiar en «Curso»", onclick: function () { CS.App.openSettings(); } })
      ]));
      return;
    }
    var e = selEl();
    if (E.tplOn) { if (!e) { CS.Tpl.props(propsBody, section, foldSection, function (lab, v, on) { return field(lab, colorInput(v, on), "p-bg"); }); return; } CS.Tpl.elProps(propsBody, section, e); }
    if (!e) {
      var bgc = colorInput(s.bg.color, function (v) { s.bg.color = v; });
      var alt = h("textarea", { rows: "6", maxlength: "20000" });
      alt.value = s.alt || "";
      alt.addEventListener("input", function () { s.alt = alt.value; touch(); });
      var list = h("ul", { class: "ellist" });
      s.elements.slice().reverse().forEach(function (el) {
        list.appendChild(h("li", null, [h("button", { type: "button", class: "linkbtn", text: elLabel(el), onclick: function () { select(el.id, true); } })]));
      });
      var bmode = s.bg.mode === "course" ? "course" : s.bg.mode === "none" ? "none" : "own";
      var cmode = s.bg.asset ? null : chipsInput("p-bgmode", "Fondo de esta diapositiva", [["course", "Del curso", "Fondo del curso"], ["own", "Solo aquí", "Otro fondo solo aquí"], ["none", "Sin fondo", "Sin fondo (solo el color del tema)"]], bmode, function (v) {
        if (v === "course" || v === "none") { s.bg.mode = v; } else { delete s.bg.mode; } renderProps(); var x = document.querySelector("#p-bgmode input:checked"); if (x) { x.focus(); }
      });
      propsBody.appendChild(section(E.place(E.cur), [E.nameField(s, "p-name")]));
      var fk = [];
      if (cmode) { fk.push(cmode); }
      if (cmode && bmode === "course") { fk.push(h("p", { class: "hint", id: "p-bgcourse", text: "Fondo del curso: " + LE().fondoText(E.project.theme.fondo) + ". Se cambia en Diseño." })); }
      else if (cmode && bmode === "own") { fk.push(field("Color de fondo", bgc, "p-bg")); }
      if (s.bg.asset) { fk.push(h("p", { class: "hint", text: "El fondo es una imagen importada. Puedes añadir textos, imágenes y formas encima." })); }
      propsBody.appendChild(foldSection("Fondo", fk, "fondo", true));
      var altKids = [
        field("Texto para lectores de pantalla", alt, "p-alt"),
        h("p", { class: "hint", text: "Es el texto de la página: lo leen los lectores de pantalla, sale en «Ver texto» y, en el modo accesible, debajo de la imagen. La primera línea es el título. Los textos que añadas se incluyen solos." }),
        s.alt ? h("p", { class: "hint", text: "Para una lista, empieza cada línea con «• » o «1. ». Para una tabla, escribe cada fila así: | Día | Persona | y, debajo de la primera, | --- | --- | si es el encabezado." }) : null
      ].filter(Boolean);
      alt.addEventListener("input", function () { var w = $("p-tbl"); if (w) { w.hidden = !CS.A11y.tableDoubt(s); } });
      if (CS.A11y && s.tbl) { altKids.unshift(h("p", { class: "hint warn-hint", id: "p-tbl", hidden: CS.A11y.tableDoubt(s) ? null : "", text: "Esta página parece tener una tabla. El PDF no guarda sus filas y columnas: revisa el texto y escríbela como tabla." })); }
      if (CS.A11y && CS.A11y.on(E.project)) { propsBody.appendChild(a11ySection(s, altKids)); }
      else { propsBody.appendChild(foldSection("Texto para lectores de pantalla", altKids, "alt", false)); }
      if (s.elements.length) { propsBody.appendChild(section("Elementos", [list])); }
      else { propsBody.appendChild(h("p", { class: "hint", text: "Añade texto, imagen o forma con la barra de herramientas. Haz doble clic en un texto para editarlo." })); }
      return;
    }
    var kids = [];
    if (e.kind === "shape") {
      var st = e.style;
      var tf = CS.RichEdit.field({ label: "Texto", id: "p-text", obj: e, key: "text", max: 10000, rows: 4, size: true, pt: Math.round(st.size * (e.fontScale || 1)),
        onChange: function () { touch(); redraw(); var d = overlay.querySelector('[data-id="' + e.id + '"]'); if (d) { d.setAttribute("aria-label", elLabel(e)); } } });
      if (e.paras) { tf.rte.ed.addEventListener("focus", function () { if (e.paras) { CS.flatten(e); } }); }
      kids.push(tf);
      if (e.paras) { kids.push(h("p", { class: "hint", text: "Este cuadro viene del PowerPoint con formato mixto. Al cambiar el texto o el formato se unifica." })); }
      var fonts = CS.FONTS.slice();
      var ufc = CS.UFonts ? CS.UFonts.choices(E.project) : [];
      var isUf = ufc.some(function (f) { return f.fam === st.font; });
      if (fonts.indexOf(st.font) < 0 && !isUf) { fonts.unshift(st.font); }
      function styled(fn) { return function (v) { if (e.paras) { CS.flatten(e); } fn(v); }; }
      var whole = [];
      whole.push(h("div", { class: "grid-2" }, [
        field("Tipografía", fontSelect(fonts, ufc, st.font, styled(function (v) { e.style.font = v; CS.loadFonts([v]).then(redraw); })), "p-font"),
        field("Tamaño base", numInput(st.size, 6, 200, 1, styled(function (v) { e.style.size = v; e.fontScale = 1; })), "p-size")
      ]));
      var thc = E.project.theme || CS.cleanTheme(null);
      whole.push(CS.InteractiveEditor.colorField("Color del texto", "p-color", st.color, thc.text, styled(function (v) { e.style.color = v || thc.text; })));
      whole.push(h("div", { class: "grid-2" }, [
        field("Alineación", selectInput([["left", "Izquierda"], ["center", "Centro"], ["right", "Derecha"]], st.align, styled(function (v) { e.style.align = v; })), "p-align"),
        field("Vertical", selectInput([["top", "Arriba"], ["middle", "Centro"], ["bottom", "Abajo"]], st.valign, function (v) { e.style.valign = v; }), "p-valign")
      ]));
      whole.push(h("div", { class: "grid-2" }, [
        checkField("Negrita", st.bold, styled(function (v) { e.style.bold = v; }), "p-bold"),
        checkField("Cursiva", st.italic, styled(function (v) { e.style.italic = v; }), "p-italic")
      ]));
      var section1 = section(e.fill || e.stroke ? "Forma con texto" : "Texto", kids);
      propsBody.appendChild(section1);
      boxLink(whole);
      propsBody.appendChild(foldSection("Todo el cuadro", whole, "box-all", false));
      var sk = [];
      if (e.geom !== "line") {
        sk.push(field("Forma", selectInput([["rect", "Rectángulo"], ["round", "Rectángulo redondeado"], ["ellipse", "Elipse"]].concat(["rect", "round", "ellipse"].indexOf(e.geom) < 0 ? [[e.geom, "Forma importada"]] : []), e.geom, function (v) { e.geom = v; }), "p-geom"));
        sk.push(checkField("Relleno", !!e.fill, function (v) { e.fill = v ? { type: "solid", color: "#c7d129", alpha: 1 } : null; }, "p-hasfill"));
        if (e.fill) {
          var fc = e.fill.type === "solid" ? e.fill.color : (e.fill.stops ? e.fill.stops[0].color : "#c7d129");
          sk.push(field("Color de relleno", colorInput(fc, function (v) { e.fill = { type: "solid", color: v, alpha: e.fill && e.fill.alpha != null ? e.fill.alpha : 1 }; }), "p-fill"));
        }
      }
      sk.push(checkField("Borde", !!e.stroke, function (v) { e.stroke = v ? { color: "#141414", alpha: 1, width: 2 } : null; }, "p-hasstroke"));
      if (e.stroke) {
        sk.push(h("div", { class: "grid-2" }, [
          field("Color del borde", colorInput(e.stroke.color, function (v) { e.stroke.color = v; }), "p-stroke"),
          field("Grosor", numInput(e.stroke.width, 0.5, 30, 0.5, function (v) { e.stroke.width = v; }), "p-sw")
        ]));
      }
      propsBody.appendChild(section("Aspecto", sk));
    } else if (e.kind === "video") {
      E.renderVideoProps(propsBody, e);
    } else {
      var alt2 = h("textarea", { rows: "3", maxlength: "500" });
      alt2.value = e.alt || "";
      alt2.addEventListener("input", function () { e.alt = alt2.value; touch(); var d = overlay.querySelector('[data-id="' + e.id + '"]'); if (d) { d.setAttribute("aria-label", elLabel(e)); } });
      var a11yOn = CS.A11y && CS.A11y.on(E.project);
      alt2.disabled = a11yOn && e.dec === true;
      propsBody.appendChild(section("Imagen", [
        field("Texto alternativo", alt2, "p-imgalt"),
        a11yOn ? decCheck("p-imgdec", { obj: e, dk: "dec", isDec: function () { return e.dec === true; } }, function (on) { alt2.disabled = on; updateThumbLabel(E.cur); })
          : h("p", { class: "hint", text: "Describe lo que aporta la imagen. Déjalo vacío si es decorativa." }),
        h("button", { type: "button", class: "btn ghost sm", text: "Reemplazar imagen", onclick: function () { CS.App.pickImage(e); } })
      ]));
      if (CS.ImgShape) { propsBody.appendChild(section("Forma", [CS.ImgShape.field(e)])); }
      if (CS.ImgAdjust && e.asset && CS.assets.has(e.asset)) { propsBody.appendChild(section("Ajuste de la imagen", CS.ImgAdjust.adjustKids(e, { free: true, circle: e.shape === "circle" }))); }
      else { propsBody.appendChild(section("Ajuste de la imagen", [field("Ajuste", selectInput([["stretch", "Estirar a la caja"], ["contain", "Encajar sin recortar"], ["cover", "Rellenar recortando"]], e.fit || "stretch", function (v) { e.fit = v; }), "p-fit")])); }
    }
    if (e.kind !== "video" && e.kind !== "shape" && !E.tplOn) { var lk = []; boxLink(lk); propsBody.appendChild(section("Enlace", lk)); }
    function boxLink(into) {
      if (E.tplOn) { return; }
      var li = h("input", { type: "url", maxlength: "2000", placeholder: "https://…", "aria-describedby": "p-link-hint" });
      li.value = e.link || "";
      var lerr = h("p", { class: "hint", id: "p-link-hint", text: "Opcional. Se abre en una pestaña nueva." });
      li.addEventListener("change", function () {
        var v = li.value.trim();
        if (!v) { delete e.link; lerr.textContent = "Opcional. Se abre en una pestaña nueva."; touch(); return; }
        var ok = CS.safeLink(v);
        if (!ok) { lerr.textContent = "La dirección debe empezar por https:// o http://."; return; }
        e.link = ok; li.value = ok; lerr.textContent = "Enlace guardado. Se abre en una pestaña nueva."; touch();
      });
      into.push(field(e.kind === "shape" ? "Enlace de todo el cuadro" : "Dirección del enlace", li, "p-link")); into.push(lerr);
    }
    var posKids = [
      h("div", { class: "grid-2" }, [field("X", numInput(e.x, -5000, 5000, 1, function (v) { e.x = v; }), "p-x"), field("Y", numInput(e.y, -5000, 5000, 1, function (v) { e.y = v; }), "p-y")]),
      h("div", { class: "grid-2" }, [field("Ancho", numInput(e.w, 4, 5000, 1, function (v) { e.w = v; }), "p-w"), field("Alto", numInput(e.h, 4, 5000, 1, function (v) { e.h = v; }), "p-h")])
    ];
    if (e.kind !== "video") { posKids.push(field("Opacidad (%)", numInput((e.opacity == null ? 1 : e.opacity) * 100, 0, 100, 5, function (v) { e.opacity = v / 100; }), "p-op")); }
    else { posKids.push(h("p", { class: "hint", text: "En el curso, el vídeo se muestra siempre por encima de los demás elementos de la diapositiva." })); }
    propsBody.appendChild(section("Posición y tamaño", posKids));
    propsBody.appendChild(h("div", { class: "pactions" }, (e.kind === "video" ? [] : [
      h("button", { type: "button", class: "btn ghost sm", text: "Traer al frente", onclick: function () { orderEl(e, "front"); } }),
      h("button", { type: "button", class: "btn ghost sm", text: "Enviar al fondo", onclick: function () { orderEl(e, "back"); } })
    ]).concat([
      h("button", { type: "button", class: "btn ghost sm", text: "Duplicar", onclick: function () { duplicateEl(e); } }),
      h("button", { type: "button", class: "btn ghost sm danger", text: "Eliminar", onclick: function () { deleteEl(e); } })
    ])));
  }
  E.renderVideoProps = function (propsBody, e) {
    if (CS.VideoIx && CS.VideoIx.props(propsBody, e)) { return; }
    function relabel() { var d = overlay.querySelector('[data-id="' + e.id + '"]'); if (d) { d.setAttribute("aria-label", elLabel(e)); } E.scheduleOverlay(); }
      var vt = h("input", { type: "text", maxlength: "200" });
      vt.value = e.title || "";
      vt.addEventListener("input", function () { e.title = vt.value; touch(); redraw(); relabel(); });
      var vk = [field("Texto alternativo (título del vídeo)", vt, "p-vtitle")];
      vk.push(checkField("Reproducir en bucle", e.loop, function (v) { e.loop = v; }, "p-vloop"));
      if (e.source === "file") {
        vk.push(checkField("Obligatorio verlo entero para avanzar", e.required, function (v) { e.required = v; }, "p-vreq"));
        if (e.required) { vk.push(h("p", { class: "hint", text: "El botón «Siguiente» queda bloqueado hasta el final del vídeo y no se puede saltar hacia delante. Si el alumno vuelve otro día, se recuerda que ya lo vio." })); }
      }
      if (e.source === "embed") {
        vk.push(h("p", { class: "kv" }, [h("span", { text: "Vídeo en línea" }), h("b", { text: e.provider || "" })]));
        vk.push(h("p", { class: "hint" }, [h("a", { href: e.page || e.url, target: "_blank", rel: "noopener", text: "Abrir el vídeo en una pestaña nueva" })]));
        vk.push(h("p", { class: "hint", text: "Se reproduce dentro del curso cuando el alumno lo abre en el LMS. Si el LMS bloquea los vídeos de otras webs, el alumno tiene el botón «Abrir el vídeo»." }));
      } else {
        var vm = CS.media.get(e.media);
        vk.push(h("p", { class: "kv" }, [h("span", { text: "Archivo de vídeo" }), h("b", { text: vm ? CS.extOfMedia(vm.type).toUpperCase() + " · " + CS.mb(vm.blob.size) : "—" })]));
        vk.push(h("p", { class: "kv" }, [h("span", { text: "Subtítulos" }), h("b", { text: e.captions && CS.media.has(e.captions) ? "Sí" : "No" })]));
        vk.push(h("div", { class: "pactions" }, [
          h("button", { type: "button", class: "btn ghost sm", text: e.captions ? "Cambiar subtítulos" : "Añadir subtítulos (.vtt)", onclick: function () { CS.App.pickCaptions(e); } }),
          e.captions ? h("button", { type: "button", class: "btn ghost sm", text: "Quitar subtítulos", onclick: function () { e.captions = null; touch(); renderProps(); } }) : null
        ]));
        if (!e.captions) { vk.push(h("p", { class: "hint", text: "Si el vídeo tiene voz, añade subtítulos para que sea accesible (norma WCAG AA)." })); }
      }
      vk.push(h("div", { class: "pactions" }, [
        h("button", { type: "button", class: (e.source === "file" && !CS.media.has(e.media) ? "btn sm" : "btn ghost sm"), id: "p-vchange", text: e.source === "file" && !CS.media.has(e.media) ? "Elegir el vídeo" : "Cambiar el vídeo", onclick: function () { CS.App.openVideo(e); } }),
        h("button", { type: "button", class: "btn ghost sm", text: e.poster ? "Cambiar la portada" : "Elegir una portada", onclick: function () { CS.App.pickImage(e, "poster"); } }),
        e.poster ? h("button", { type: "button", class: "btn ghost sm", text: "Quitar la portada", onclick: function () { e.poster = null; touch(); redraw(); renderProps(); } }) : null
      ]));
      if (CS.A11y && CS.A11y.on(E.project)) { vk = vk.concat(trField(e, "p-vtr")); }
      propsBody.appendChild(section("Vídeo", vk));
      if (CS.VideoIx) { CS.VideoIx.videoSection(propsBody, e); }
  };
  function trField(e, id) {
    var A = CS.A11y, ta = h("textarea", { rows: "6", maxlength: String(A.TR_MAX), "aria-describedby": id + "-h", placeholder: "[Una comercial entra en una farmacia y saluda.]\nComercial: Buenos días…" });
    ta.value = e.transcript || "";
    var warn = h("p", { class: "hint warn-hint", id: id + "-w", hidden: String(e.transcript || "").trim() ? "" : null, text: "Si el vídeo no tiene transcripción, saldrá como aviso «Vídeo sin transcripción» al exportar." });
    function set(v) { if (v.trim()) { e.transcript = v.slice(0, A.TR_MAX); } else { delete e.transcript; } warn.hidden = !!v.trim(); touch(); if (E.a11yRefresh) { E.a11yRefresh(); } }
    ta.addEventListener("input", function () { set(ta.value); });
    var cap = e.source === "file" && e.captions && CS.media.get(e.captions), hint = h("p", { class: "hint", id: id + "-h" }, ["Lo que se ve, entre [corchetes]."]);
    if (cap && cap.type === "text/vtt") {
      hint.appendChild(document.createTextNode(" Puedes "));
      hint.appendChild(h("button", { type: "button", class: "linkbtn", id: id + "-vtt", text: "copiarla de los subtítulos", onclick: function () {
        cap.blob.text().then(function (t) {
          var txt = A.vttText(t);
          if (!txt) { announce("Los subtítulos no tienen texto."); return; }
          CS.History.commit();
          ta.value = ta.value.trim() ? (ta.value.replace(/\s+$/, "") + "\n\n" + txt).slice(0, A.TR_MAX) : txt;
          set(ta.value); CS.History.commit(); ta.focus();
          announce("Transcripción copiada de los subtítulos. Añade entre corchetes lo que se ve.");
        });
      } }));
      hint.appendChild(document.createTextNode(" y añadir solo las descripciones."));
    }
    return [field("Transcripción y descripción de lo que se ve", ta, id), hint, warn];
  }
  E.renderProps = renderProps;
  E.trField = trField;
  E.isGraded = function (q) { return !!q && q.graded !== false; };
  E.gradedHint = function (q) {
    var seq = E.project && E.project.nav === "seq";
    return E.isGraded(q) ? "Todas las preguntas que cuentan valen lo mismo. El alumno debe responder para poder avanzar y ve la retroalimentación al comprobar."
      : "Pregunta de repaso: el alumno la responde y ve la retroalimentación, pero no suma a la nota ni hace falta para ver el resultado." + (seq ? " Con la navegación secuencial hay que responderla para avanzar." : " Puede seguir sin responderla.");
  };
  E.nameField = function (s, id) {
    var inp = h("input", { type: "text", maxlength: "300", "aria-describedby": id + "-hint" });
    inp.value = s.name || "";
    var probe = {}; Object.keys(s).forEach(function (k) { probe[k] = s[k]; }); probe.name = "";
    inp.placeholder = CS.slideNameUI(probe, E.project.slides.indexOf(s));
    inp.addEventListener("input", function () { s.name = inp.value; touch(); });
    var f = field("Nombre en el menú del curso", inp, id);
    f.appendChild(h("p", { class: "visually-hidden", id: id + "-hint", text: "Si lo dejas vacío, el menú usa el título de la diapositiva (lo que ves en gris)." }));
    return f;
  };
  E.gradedField = function (q, id) {
    var c = h("input", { type: "checkbox", id: id, "aria-describedby": id + "-hint" });
    c.checked = E.isGraded(q);
    var bm = CS.Branches && CS.Branches.has(E.project) ? CS.Branches.map(E.project)[E.cur] : null;
    if (bm && bm.role === "branch") {
      c.checked = false; c.disabled = true;
      return h("div", { class: "graded-f" }, [h("label", { class: "check", for: id }, [c, " Cuenta para la nota"]), h("p", { class: "hint", id: id + "-hint", text: "Está dentro de una respuesta de una decisión: solo puede ser de repaso (no cuenta para la nota)." })]);
    }
    c.addEventListener("change", function () {
      CS.History.step(function () { if (c.checked) { delete q.graded; } else { q.graded = false; } touch(); });
      var n = E.project.slides.indexOf(slide());
      updateThumbLabel(n);
      var hint = $(id + "-hint"); if (hint) { hint.textContent = E.gradedHint(q); }
      var eb = q.type === "question" && document.querySelector("#qeditor .qcard > .eyebrow");
      if (eb) { var gl = CS.App.gradedList(E.project), gj = gl.indexOf(q); eb.textContent = gj >= 0 ? "Pregunta con nota " + (gj + 1) + " de " + gl.length : "Pregunta de repaso (no cuenta para la nota)"; }
      if (CS.LayoutEditor && slide().type === "layout") { redraw(); }
      announce(c.checked ? "La pregunta cuenta para la nota." : "Pregunta de repaso: no cuenta para la nota.");
    });
    return h("div", { class: "graded-f" }, [h("label", { class: "check", for: id }, [c, " Cuenta para la nota"]), h("p", { class: "hint", id: id + "-hint", text: E.gradedHint(q) })]);
  };
  E.touch = touch;
  E.place = function (i) { return CS.Branches ? CS.Branches.place(E.project, i) : "Diapositiva " + (i + 1); };
  E.ui = { field: field, numInput: numInput, colorInput: colorInput, checkField: checkField, selectInput: selectInput, section: section, foldSection: foldSection, chipsInput: chipsInput };

  function optFilled(o) { return !!(o.text.trim() || (o.img && o.img.asset && CS.assets.has(o.img.asset))); }
  E.optFilled = optFilled;
  E.questionIssues = function (q) {
    if (CS.Ex && CS.Ex.is(q)) { return CS.Ex.issues(q); }
    var issues = [];
    if (!q.prompt.trim()) { issues.push("Escribe el enunciado."); }
    var filled = q.options.filter(optFilled);
    if (filled.length < 2) { issues.push(q.options.some(function (o) { return o.img; }) ? "Añade al menos dos opciones con texto o imagen." : "Añade al menos dos opciones con texto."); }
    var nc = q.options.filter(function (o) { return o.correct && optFilled(o); }).length;
    if (!nc) { issues.push(q.options.some(function (o) { return o.correct; }) ? "Escribe el texto de la opción marcada como «Correcta»." : "Marca cuál es la respuesta correcta."); }
    if (q.qtype !== "multiple" && nc > 1) { issues.push("Solo puede haber una respuesta correcta."); }
    CS.Img.issues(q).forEach(function (x) { issues.push(x.text); });
    return issues;
  };
  E.imageIssueSlot = function (s) { var x = CS.Img.issues(s)[0]; return x ? x.slot.id : null; };
  E.focusSlot = null;
  function pickerOpts(paint) { return { onChange: function () { touch(); if (paint) { paint(); } } }; }
  function focusPendingSlot(card) {
    if (!E.focusSlot) { return; }
    var b = card.querySelector('.imgpick[data-slot="' + E.focusSlot + '"]') || (qMore && card.classList.contains("q-sitio") ? qMore.querySelector('.imgpick[data-slot="' + E.focusSlot + '"]') : null);
    if (b) { E.focusSlot = null; }
    if (b) { var t2 = b.querySelector("textarea:not([disabled])") || b.querySelector("select, button"); if (t2) { setTimeout(function () { t2.focus(); b.scrollIntoView({ block: "center" }); }, 0); } }
  }
  function indexWarn(p, fx) {
    var n = (p.sections || []).length;
    if (n < 3) { return "El índice se muestra a partir de 3 secciones (ahora hay " + n + "). Añade secciones o " + (fx ? "quítalo en «Curso»." : "quita esta diapositiva."); }
    if (n >= 12) { return "Con " + n + " secciones, el índice las agrupa en bloques de 6 a 8 para que se lean mejor."; }
    return "";
  }
  function renderIndexEditor(card, s) {
    var p = E.project, secs = p.sections || [], fx = !!(s && s.fixed);
    card.appendChild(h("p", { class: "eyebrow", text: fx ? "Índice · fijo" : "Índice" }));
    card.appendChild(h("h2", { class: "qh notr", text: CS.ct("Contenidos del curso", E.project.lang) }));
    var w = indexWarn(p, fx); if (w) { card.appendChild(h("div", { class: "fqwarn" }, [h("p", { class: "msg warn", "data-warn": "index", text: w })])); }
    else { card.appendChild(h("p", { class: "hint", text: "Una tarjeta por sección, con su icono y su estado. Se actualiza solo." })); }
    if (fx) { card.appendChild(h("p", { class: "hint", id: "ix-fixed-h", text: "Va siempre " + CS.Pretest.ixWhere(p) + (CS.Pretest.on(p) ? ". Al terminar el cuestionario inicial, el alumno vuelve aquí y ve marcadas las secciones superadas." : ".") + " Se quita en «Curso»." })); }
    if (secs.length) {
      var ol = h("ol", { class: "ixlist" });
      secs.forEach(function (x) { ol.appendChild(h("li", { text: x.name, translate: "no" })); });
      card.appendChild(ol);
    }
    card.appendChild(h("div", { class: "row-actions start" }, [
      h("button", { type: "button", class: "btn ghost sm", text: "Vista previa del índice", onclick: function () { CS.App.preview("from"); } })
    ]));
  }
  function indexProps(s) {
    return section("Índice de secciones", [E.nameField(s, "p-name"), h("p", { class: "hint", text: "El nombre y el icono de cada sección se cambian en su menú «⋯»." }),
      s.fixed ? h("p", { class: "hint", text: "Fijo: no se mueve ni se borra. Se quita desmarcando «Índice detrás de la portada» en «Curso»." }) : null]);
  }
  var openOpt = {};
  function gameCtx() {
    return { touch: touch, announce: announce, pickerOpts: pickerOpts, nameField: E.nameField, paint: function () { updateThumbLabel(E.cur); },
      rerender: function (fid, keep) { var a = document.activeElement, aid = keep && a && a.id; var sc = qeditor.scrollTop; renderQEditor(); qeditor.scrollTop = sc; var f = (fid && $(fid)) || (aid && $(aid)); if (f) { f.focus(); } },
      reprops: function (fid) { renderProps(); var f = fid && $(fid); if (f) { f.focus(); } } };
  }
  function renderQEditor() {
    var s = slide();
    qeditor.innerHTML = "";
    var card = h("div", { class: "qcard" });
    qeditor.appendChild(card);
    qeditor.classList.toggle("tka-q", s.type === "talk" || s.type === "story");
    if (s.type === "story") { CS.Historia.editor(card, s, gameCtx()); return; }
    if (s.type === "talk") { CS.Conversa.editor(card, s, gameCtx()); return; }
    if (s.type === "decision") { CS.Branches.renderEditor(card, s); return; }
    if (s.type === "game") { CS.Juegos.editor(card, s, gameCtx()); return; }
    if (s.type === "qintro") { CS.Quiz.renderIntroEditor(card, s); return; }
    if (s.type === "ptintro") { CS.Pretest.renderIntroEditor(card, s); return; }
    if (s.type === "itin") { CS.Pretest.renderItinEditor(card, s); return; }
    if (s.type === "index") { if (CS.Piezas) { CS.Piezas.ixEditorTop(card, s); } renderIndexEditor(card, s); return; }
    if (s.type === "cover") { CS.Piezas.coverEditor(card, s, { field: field, focusPendingSlot: focusPendingSlot }); return; }
    if (s.type === "result" && !CS.Quiz.on(E.project)) {
      if (CS.Piezas) { CS.Piezas.endEditorTop(card, s); }
      CS.Quiz.renderEndEditor(card, s, field, pickerOpts);
      var cr0 = h("input", { type: "text", maxlength: "300", placeholder: "Por ejemplo: Ilustraciones creadas con…" });
      cr0.value = s.credit || ""; cr0.addEventListener("input", function () { s.credit = cr0.value; touch(); });
      card.appendChild(field("Crédito (opcional)", cr0, "r-credit"));
      focusPendingSlot(card);
      return;
    }
    if (s.type === "result") {
      var L = CurioseaScorm.labels[CS.cl(E.project.lang)];
      function tf(label, key, ph, multi) {
        var i = multi ? h("textarea", { rows: "2", maxlength: "1000", placeholder: ph }) : h("input", { type: "text", maxlength: "200", placeholder: ph });
        i.value = s[key] || "";
        i.addEventListener("input", function () { s[key] = i.value; touch(); });
        return field(label, i, "r-" + key);
      }
      if (CS.Piezas) { CS.Piezas.endEditorTopQ(card, s); }
      card.appendChild(h("p", { class: "eyebrow", text: "Cuestionario final · Resultado" }));
      card.appendChild(h("h2", { class: "qh", text: "Resultado del cuestionario" }));
      card.appendChild(h("p", { class: "hint", text: "Es lo que ve el alumno al terminar el cuestionario final." }));
      card.appendChild(h("p", { class: "hint", text: "Si dejas un campo vacío, se usa el texto que aparece en gris. Nota mínima: " + E.project.passScore + " %. Intentos: " + (E.project.attempts || "sin límite") + "." }));
      var rs = CS.Img.slots(s);
      card.appendChild(h("div", { class: "rgrid" }, [
        h("div", null, [h("h3", { class: "ok", text: "Si aprueba" }), CS.ImagePicker.field(rs[0], pickerOpts()), tf("Título", "passTitle", L.passTitle), tf("Mensaje", "passMsg", CS.ct("Has superado el cuestionario final.", E.project.lang), true)]),
        h("div", null, [h("h3", { class: "ko", text: "Si no aprueba" }), CS.ImagePicker.field(rs[1], pickerOpts()), tf("Título", "failTitle", L.failTitle), tf("Mensaje", "failMsg", L.failMsg, true)])
      ]));
      var cr = h("input", { type: "text", maxlength: "300", placeholder: "Por ejemplo: Ilustraciones creadas con…" });
      cr.value = s.credit || ""; cr.addEventListener("input", function () { s.credit = cr.value; touch(); });
      card.appendChild(field("Crédito (opcional)", cr, "r-credit"));
      card.appendChild(h("p", { class: "hint", text: "El crédito sale aparte, en letra pequeña bajo el resultado (sirve para citar autoría de las ilustraciones). La imagen va al lado del mensaje. Si no eliges ninguna, la pantalla no lleva imagen. En un curso sin preguntas se ve la de «Si aprueba»." }));
      focusPendingSlot(card);
      CS.Quiz.warnings(E.project).forEach(function (w) { card.appendChild(h("p", { class: "msg warn", "data-warn": w.k, text: w.text })); });
      return;
    }
    var multi = s.qtype === "multiple";
    var typeSel = h("select");
    [["single", "Una respuesta correcta"], ["multiple", "Varias respuestas correctas"], ["truefalse", "Verdadero o falso"], ["cloze", "Huecos"], ["order", "Ordenar"], ["match", "Relacionar"]].forEach(function (o) {
      var op = h("option", { value: o[0], text: o[1] }); if (o[0] === s.qtype) { op.selected = true; } typeSel.appendChild(op);
    });
    typeSel.addEventListener("change", function () {
      var was = s.qtype, want = typeSel.value;
      var hasTexts = s.options.some(function (o) { return o.text.trim() || o.img; });
      var exW = CS.Ex.TYPES.indexOf(want) >= 0, exS = CS.Ex.is(s);
      if (exW || exS) {
        var filled = exS ? !CS.Ex.isSample(s) : (hasTexts || !!s.prompt.trim());
        var go2 = function () { CS.History.commit(); CS.Ex.retype(s, want, E.project.lang); touch(); updateThumbLabel(E.cur); renderQEditor(); renderProps(); var t2 = $("q-type"); if (t2) { t2.focus(); } announce("Tipo cambiado a «" + typeSel.options[typeSel.selectedIndex].text + "»."); };
        if (filled) { typeSel.value = was; CS.App.confirm("¿Cambiar el tipo de pregunta?", "Se sustituirá lo que has escrito por un ejemplo del tipo nuevo. Puedes deshacerlo con Ctrl+Z.", "Cambiar", function () { typeSel.value = want; go2(); }); return; }
        go2(); return;
      }
      if (want === "single" && was === "multiple" && s.options.filter(function (o) { return o.correct; }).length > 1) {
        typeSel.value = was;
        CS.App.confirm("¿Cambiar a una sola respuesta correcta?", "Solo se conservará marcada la primera respuesta correcta.", "Cambiar", function () { applyType(was, want); });
        return;
      }
      if (want === "truefalse" && was !== "truefalse" && hasTexts) {
        typeSel.value = was;
        CS.App.confirm("¿Cambiar a verdadero o falso?", "Se sustituirán las opciones que has escrito por «Verdadero» y «Falso».", "Cambiar", function () { applyType(was, want); });
        return;
      }
      applyType(was, want);
    });
    function applyType(was, want) {
      s.qtype = want;
      if (s.qtype === "truefalse") {
        var lg = E.project.lang;
        s.options = [{ id: CS.uid("o"), text: CS.ct("Verdadero", lg), correct: true }, { id: CS.uid("o"), text: CS.ct("Falso", lg), correct: false }];
      } else if (was === "truefalse") {
        s.options = [{ id: CS.uid("o"), text: "", correct: true }, { id: CS.uid("o"), text: "", correct: false }, { id: CS.uid("o"), text: "", correct: false }];
      }
      if (s.qtype !== "multiple") { var first = false; s.options.forEach(function (o) { if (o.correct && !first) { first = true; } else { o.correct = false; } }); if (!first) { s.options[0].correct = true; } }
      touch(); updateThumbLabel(E.cur); renderQEditor(); renderProps();
      var t = $("q-type"); if (t) { t.focus(); }
    }
    var promptF = CS.RichEdit.field({ label: "Enunciado", id: "q-prompt", obj: s, key: "prompt", max: 1000, rows: 3, ph: "Escribe la pregunta", link: false, size: true, pt: 24,
      onChange: function () { touch(); paintIssues(); } });
    var issuesBox = h("div", { class: "issues", "aria-live": "polite" });
    function paintIssues() {
      var is = E.questionIssues(s);
      issuesBox.innerHTML = "";
      var ok = []; s.options.forEach(function (o, k) { if (o.correct && optFilled(o)) { ok.push(k + 1); } });
      var sum = $("q-correctas"); if (sum) { sum.textContent = ok.length ? (ok.length === 1 ? "Correcta: la opción " + ok[0] + "." : "Correctas: las opciones " + ok.slice(0, -1).join(", ") + " y " + ok[ok.length - 1] + ".") : ""; }
      if (is.length) { issuesBox.appendChild(h("ul", null, is.map(function (t) { return h("li", { text: t }); }))); }
      issuesBox.hidden = !is.length;
      if (E.qOkPaint) { E.qOkPaint(); }
      if (E.qOkRows) { E.qOkRows(); }
    }
    var gqs = CS.App.gradedList(E.project), gi = gqs.indexOf(s);
    var pqs = CS.Pretest.questions(E.project), pqi = pqs.indexOf(s);
    card.appendChild(h("p", { class: "eyebrow", text: gi >= 0 ? "Cuestionario final · Pregunta " + (gi + 1) + " de " + gqs.length + " · puntúa" : pqi >= 0 ? "Pregunta " + (pqi + 1) + " de " + pqs.length + " del cuestionario inicial (dice qué secciones domina el alumno; con cuestionario final, sus aciertos en las secciones superadas cuentan para la nota)" : "Pregunta de repaso (no cuenta para la nota)" }));
    card.appendChild(field("Tipo de pregunta", typeSel, "q-type"));
    card.appendChild(promptF);
    var qs = CS.Img.slots(s), slotOf = function (id) { return qs.filter(function (x) { return x.id === id; })[0]; };
    card.appendChild(CS.ImagePicker.field(slotOf("prompt"), pickerOpts(paintIssues)));
    if (CS.Ex.is(s)) {
      CS.Ex.editor(card, s, { touch: touch, paint: paintIssues, announce: announce, pickerOpts: pickerOpts,
        rerender: function (fid) { renderQEditor(); var f = fid && $(fid); if (f) { f.focus(); } } });
    } else {
    var fs = h("fieldset", { class: "qopts-ed" }, [h("legend", { text: multi ? "Opciones (marca todas las correctas)" : "Opciones (marca la correcta)" })]);
    function optionPicker(o, i) {
      var sl = CS.Img.slots(s).filter(function (x) { return x.owner === o; })[0];
      return h("div", { class: "qoimg" }, [CS.ImagePicker.field(sl, pickerOpts(function () { paintIssues(); var t = $("q-o-" + i); if (t) { t.placeholder = o.img ? "Texto (opcional: puede ser solo la imagen)" : "Opción " + (i + 1); } }))]);
    }
    s.options.forEach(function (o, i) {
      var mark = h("input", { type: multi ? "checkbox" : "radio", name: "q-correct", id: "q-c-" + i });
      mark.checked = o.correct;
      mark.addEventListener("change", function () {
        if (multi) { o.correct = mark.checked; } else { s.options.forEach(function (x) { x.correct = x === o; }); }
        touch(); paintIssues();
      });
      var txt, optPick = null, wasEmpty = !o.text.trim();
      function onTxt() {
        var was = wasEmpty; wasEmpty = !o.text.trim(); touch(); paintIssues();
        if (o.img && was !== wasEmpty && optPick) { var np = optionPicker(o, i); optPick.replaceWith(np); optPick = np; }
      }
      if (s.qtype === "truefalse") {
        txt = h("input", { type: "text", maxlength: "500", id: "q-o-" + i, placeholder: "Opción " + (i + 1), readonly: "readonly" }); txt.value = o.text;
        txt = [h("label", { class: "visually-hidden", for: "q-o-" + i, text: "Texto de la opción " + (i + 1) }), txt];
      } else {
        txt = CS.RichEdit.field({ label: "Texto de la opción " + (i + 1), hideLabel: true, cls: "qoptf", id: "q-o-" + i, obj: o, key: "text", max: 500, rows: 1, opt: true, size: true, pt: 16,
          ph: o.img ? "Texto (opcional: puede ser solo la imagen)" : "Opción " + (i + 1), onChange: onTxt });
      }
      var del = s.qtype === "truefalse" ? null : h("button", { type: "button", class: "tbtn icon danger", "aria-label": "Eliminar la opción " + (i + 1), title: "Eliminar la opción", disabled: s.options.length <= 2 ? "disabled" : null,
        onclick: function () { var wasRight = s.options[i].correct; s.options.splice(i, 1); touch(); renderQEditor(); if (wasRight) { announce("Has borrado la respuesta correcta: marca otra."); } var f = $("q-o-" + Math.max(0, i - 1)); if (f) { f.focus(); } } });
      if (del) { del.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; }
      fs.appendChild(h("div", { class: "qrow" }, [
        h("label", { class: "qmark", for: "q-c-" + i }, [mark, h("span", { class: "visually-hidden", text: "La opción " + (i + 1) + " es correcta" }), h("span", { "aria-hidden": "true", text: "Correcta" })])
      ].concat(txt, [del])));
      if (s.qtype !== "truefalse") {
        optPick = o.img || openOpt[o.id] ? optionPicker(o, i) : h("button", { type: "button", class: "btn ghost sm qimg-add", id: "q-oimg-" + i, text: "+ Imagen en la opción " + (i + 1),
          onclick: function () { openOpt[o.id] = true; var np = optionPicker(o, i); this.replaceWith(np); optPick = np; var d = np.querySelector(".ip-drop"); if (d) { d.focus(); } } });
        fs.appendChild(optPick);
      }
    });
    card.appendChild(fs);
    card.appendChild(h("p", { class: "hint q-correctas", id: "q-correctas", "aria-live": "polite" }));
    if (s.qtype !== "truefalse") {
      card.appendChild(h("button", { type: "button", class: "btn ghost sm", text: "+ Añadir opción", disabled: s.options.length >= 8 ? "disabled" : null,
        onclick: function () { s.options.push({ id: CS.uid("o"), text: "", correct: false }); touch(); renderQEditor(); var f = $("q-o-" + (s.options.length - 1)); if (f) { f.focus(); } } }));
      var shf = h("input", { type: "checkbox", id: "q-shuffle" }); shf.checked = s.noShuf !== true;
      shf.addEventListener("change", function () { if (shf.checked) { delete s.noShuf; } else { s.noShuf = true; } touch(); });
      card.appendChild(h("label", { class: "check q-shuffle", for: "q-shuffle" }, [shf, " Barajar las respuestas"]));
    }
    if (!CS.Quiz.isQuizQ(E.project, s) && !CS.Pretest.isPreQ(E.project, s)) { card.appendChild(CS.Ex.triesField(s, { touch: touch })); }
    }
    function fb(label, key) {
      return CS.RichEdit.field({ label: label, id: "q-" + key, obj: s, key: key, max: 1000, rows: 2, ph: "Opcional", size: true, pt: 15, onChange: function () { touch(); } });
    }
    card.appendChild(h("div", { class: "rgrid" }, [
      h("div", null, [fb("Si acierta", "fbOk"), CS.ImagePicker.field(slotOf("fbok"), pickerOpts())]),
      h("div", null, [fb("Si falla", "fbKo"), CS.ImagePicker.field(slotOf("fbko"), pickerOpts())])]));
    card.appendChild(issuesBox);
    sitio(card, s);
    paintIssues();
    focusPendingSlot(card);
  }
  var qMore = null;
  E.qOkPaint = null;
  function placeMore() {
    var s = slide();
    var old = propsBody.querySelector(".q-more"); if (old && old !== qMore) { old.remove(); }
    if (!qMore || !s || s.type !== "question" || qMore.getAttribute("data-qs") !== s.id) { if (qMore && qMore.parentNode) { qMore.remove(); } return; }
    if (qMore.parentNode !== propsBody) { propsBody.appendChild(qMore); if (CS.Estructura && CS.Estructura.guardPanel) { CS.Estructura.guardPanel(); } }
  }
  E.placeMore = placeMore;
  function sitio(card, s) {
    var ex = CS.Ex.is(s), qd = QD.indexOf(s.qd) >= 0 ? s.qd : "plain";
    [].forEach.call(propsBody.querySelectorAll(".q-more"), function (x) { x.remove(); });
    card.classList.add("q-sitio", "qd-" + qd);
    var more = h("section", { class: "psec q-more", "data-qs": s.id, "aria-labelledby": "q-more-h" }, [h("h3", { id: "q-more-h", text: ex ? "Opciones del ejercicio" : "Opciones de la pregunta" })]);
    function grp(title, nodes, cls) { nodes = nodes.filter(Boolean); if (!nodes.length) { return; } more.appendChild(h("div", { class: "q-mgrp" + (cls ? " " + cls : "") }, [h("h4", { text: title })].concat(nodes))); }
    var cq = function (id) { return card.querySelector("#" + id); };
    var tf = cq("q-type") && cq("q-type").closest(".field");
    grp("Tipo", [tf]);
    var rows = [].slice.call(card.querySelectorAll(".qopts-ed .qrow")), okRows = [];
    E.qOkRows = null;
    if (rows.length) {
      var okBox = h("div", { class: "q-okbox", role: "group", "aria-labelledby": "q-ok-h" });
      rows.forEach(function (r, i) {
        var mk = r.querySelector(".qmark");
        if (mk) { mk.appendChild(h("span", { class: "q-okt", "data-i": String(i), translate: "no" })); okBox.appendChild(h("div", { class: "q-okrow" }, [mk])); }
        r.insertBefore(h("span", { class: "q-dot" + (s.qtype === "multiple" ? " sq" : ""), "aria-hidden": "true" }), r.firstChild);
        var o = s.options[i], del = r.querySelector(".tbtn.danger");
        var badge = h("span", { class: "q-okbadge", "aria-hidden": "true" }, [h("span", { class: "q-okic", text: "\u2713" }), "Correcta"]);
        var mkb = h("button", { type: "button", class: "q-mkok", id: "q-mk-" + i, "aria-label": "Marcar la opción " + (i + 1) + " como correcta", text: "Marcar como correcta",
          onclick: function () { var c = $("q-c-" + i); if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); } } });
        r.insertBefore(badge, del || null); r.insertBefore(mkb, del || null);
        okRows.push({ r: r, o: o });
      });
      E.qOkRows = function () {
        okRows.forEach(function (x) { var on = !!(x.o && x.o.correct); x.r.classList.toggle("q-ok", on); });
      };
      more.appendChild(h("div", { class: "q-mgrp" }, [h("h4", { id: "q-ok-h", text: s.qtype === "multiple" ? "Respuestas correctas" : "Respuesta correcta" }), okBox, cq("q-correctas")]));
      E.qOkPaint = function () {
        okBox.querySelectorAll(".q-okt").forEach(function (t) { var o = s.options[+t.getAttribute("data-i")]; t.textContent = o ? (String(o.text || "").trim() || CS.Img.altOf(o.img) || "Opción " + (+t.getAttribute("data-i") + 1)) : ""; });
      };
    } else { E.qOkPaint = null; }
    grp("Imágenes de las respuestas", [].slice.call(card.querySelectorAll(".qopts-ed .qoimg, .qopts-ed .qimg-add")));
    if (ex) {
      var cl = function (id, sel) { var e = cq(id); return e ? e.closest(sel || ".field, label, .check") : null; };
      grp("Modo", [].slice.call(card.querySelectorAll(".xseg")));
      grp("Más opciones", [cl("x-distract", ".field"), cl("x-mix", "label"), cl("x-loose", "label"), cl("x-part", "label, .check, .field")]);
      grp("Intentos", [cl("x-tries", ".field")]);
      grp("Imágenes de los elementos", [].slice.call(card.querySelectorAll(".x-pick")));
    }
    grp("Barajar", [card.querySelector(".q-shuffle")]);
    if (!ex) { grp("Intentos", [cq("x-tries") && cq("x-tries").closest(".field")]); }
    var fbg = [].slice.call(card.querySelectorAll(":scope > .rgrid")).filter(function (g) { return g.querySelector("#q-fbOk"); })[0];
    if (fbg) {
      var fo1 = cq("q-fbOk") && cq("q-fbOk").closest(".rtfield"), fo2 = cq("q-fbKo") && cq("q-fbKo").closest(".rtfield");
      var fbs = h("div", { class: "q-fbs" });
      [[fo1, "q-fbic ok", "\u2713"], [fo2, "q-fbic ko", "\u2715"]].forEach(function (x) {
        if (!x[0]) { return; }
        var lab = x[0].querySelector(":scope > label"); if (lab) { lab.insertBefore(h("span", { class: x[1], "aria-hidden": "true", text: x[2] }), lab.firstChild); }
        fbs.appendChild(h("div", { class: "q-fb" }, [x[0]]));
      });
      var ib = card.querySelector(":scope > .issues");
      card.insertBefore(fbs, ib || null);
    }
    grp("Imágenes de los mensajes", [fbg]);
    var ip = card.querySelector('.imgpick[data-slot="prompt"]');
    grp("Imagen de la pregunta", [ip], "q-imgbox");
    if (s.img && s.img.asset && CS.ImagePicker) {
      var fo = s.img.focus || {}, im = h("img", { class: "q-fimg", alt: "", src: CS.ImagePicker.url(s.img.asset) });
      im.style.objectPosition = Math.round((fo.x == null ? 0.5 : fo.x) * 100) + "% " + Math.round((fo.y == null ? 0.5 : fo.y) * 100) + "%";
      var pf = cq("q-prompt") && cq("q-prompt").closest(".field");
      var fig = h("div", { class: "q-fig", "aria-hidden": "true" }, [im]);
      if (pf) { pf.parentNode.insertBefore(fig, pf.nextSibling); }
    }
    qMore = more;
    placeMore();
  }
  var QD = ["right", "left", "top", "card"];
  E.QD = [["plain", "Sencilla"], ["right", "Imagen a la derecha"], ["left", "Imagen a la izquierda"], ["top", "Imagen arriba"], ["card", "Tarjeta sobre imagen"]];

  function usesAsset(s, id) { return CS.slideAssets(s, "pdf").indexOf(id) >= 0 || (s.elements || []).concat(s.cells || []).some(function (e) { return e && (e.asset === id || e.poster === id); }); }
  CS.onImageReady(function (id) {
    if (!E.project || !thumbsEl) { return; }
    if (slide() && usesAsset(slide(), id)) { redraw(); }
  });
  E.close = function () {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    Object.keys(thumbTimers).forEach(function (k) { clearTimeout(thumbTimers[k]); });
    thumbTimers = {}; thumbCanvas.clear();
    if (CS.EdIdiomas) { CS.EdIdiomas.reset(); }
    E.project = null;
  };

  E.init = function () {
    thumbsEl = $("thumbs"); canvas = $("slidecanvas"); overlay = $("overlay"); stage = $("stage");
    stageWrap = $("stage-wrap"); qeditor = $("qeditor"); propsBody = $("props-body"); live = $("live");
    stageWrap.addEventListener("click", function (ev) {
      var s = slide(); if (!s || s.type !== "layout" || !E.sel || !CS.LayoutEditor) { return; }
      var tg = ev.target;
      if (!tg || !tg.closest || tg.closest('.cell, .cell-sel, button, a, input, select, textarea, label, [contenteditable="true"], [role="toolbar"], [role="menu"], .rt-pop, .menu-pop, #qeditor')) { return; }
      CS.LayoutEditor.selectCell(-1);
    });
    canvas.tabIndex = -1;
    overlay.addEventListener("pointerdown", onPointerDown);
    overlay.addEventListener("pointermove", onPointerMove);
    overlay.addEventListener("pointerup", onPointerUp);
    overlay.addEventListener("pointercancel", onPointerUp);
    overlay.addEventListener("keydown", onOverlayKey);
    $("add-text").addEventListener("click", function () {
      var el = CS.newText(E.project), sl = slide();
      if (sl.type === "content") { freeSpot(el, sl.elements || []); }
      E.addElement(el);
      if (sl.type === "content" && slide().elements.indexOf(el) >= 0) { startEditing(el); }
    });
    $("add-image").addEventListener("click", function () { CS.App.pickImage(null); });
    document.querySelectorAll("[data-shape]").forEach(function (b) { b.addEventListener("click", function () { E.addElement(CS.newShape(E.project, b.dataset.shape)); }); });
    document.querySelectorAll("[data-add]").forEach(function (b) { b.addEventListener("click", function () { E.addSlide(b.dataset.add); }); });
    $("btn-add").addEventListener("click", function () { if (CS.Galeria) { CS.Galeria.open($("btn-add")); } });
    var tadd = $("thumbs-add"); if (tadd) { tadd.addEventListener("click", function () { CS.Sections.addAtEnd(); }); }
    if (CS.Branches) { CS.Branches.init(); }
    E.menu($("add-shape"), $("shapemenu"));
    $("s-up").addEventListener("click", function () { moveSlide(E.cur, -1); });
    $("s-down").addEventListener("click", function () { moveSlide(E.cur, 1); });
    $("s-dup").addEventListener("click", duplicateSlide);
    $("s-del").addEventListener("click", function () { deleteSlide(); });
    $("s-prev").addEventListener("click", function () { if (E.cur > 0) { go(E.cur - 1); } });
    $("s-next").addEventListener("click", function () { if (E.cur < E.project.slides.length - 1) { go(E.cur + 1); } });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { if (E.project && !$("editor").hidden && slide() && isCanvasSlide(slide())) { fitStage(); draw(); E.rerenderOverlayKeepFocus(); } }).observe(stageWrap);
    }
  };

  E.open = function (project) {
    thumbCanvas.clear();
    if (CS.projectPointBlocks) { CS.projectPointBlocks(project); }
    if (CS.EdIdiomas) { CS.EdIdiomas.reset(); }
    E.project = project; E.cur = 0; E.sel = null; E.dirty = false; E.editing = null;
    E.session = (E.session || 0) + 1;
    if (CS.Sections) { CS.Sections.reset(); }
    if (CS.Branches) { CS.Branches.reset(); }
    LE().reset();
    if (CS.Pretest && CS.Pretest.on(project) && project.slides.length) { E.cur = Math.min(CS.Pretest.headEnd(project), project.slides.length - 1); }
    $("ed-title").value = project.title;
    try { renderThumbs(); renderSlide(); } finally { CS.History.reset(); }
  };
})();
