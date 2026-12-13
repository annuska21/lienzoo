(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$;
  var B = CS.Branches = {};
  var MAX_OPTS = 4, MAX_SLIDES = 5, SOFT_SLIDES = 3, LET = "ABCD";
  var MSG_FULL = "Cada respuesta puede tener como máximo " + MAX_SLIDES + " diapositivas.", MSG_SOFT = "Las respuestas cortas funcionan mejor: el alumno vuelve antes al curso y le apetece probar otras opciones.";
  var brNote = null;
  B.MAX_OPTS = MAX_OPTS; B.MAX_SLIDES = MAX_SLIDES; B.MSG_FULL = MSG_FULL; B.MSG_SOFT = MSG_SOFT;
  B.letter = function (o) { return LET.charAt(o) || "?"; };
  function E() { return CS.Editor; }
  function P() { return E().project; }
  function isBr(s) { return !!s && typeof s.br === "number"; }
  function newOpt() { return { id: CS.uid("o"), text: "", correct: false }; }
  function pl(n) { return n + (n === 1 ? " diapositiva" : " diapositivas"); }
  function commit() { E().dirty = true; CS.History.commit(); }
  B.short = function (t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); n = n || 26; return t.length > n ? t.slice(0, n - 1).trim() + "…" : t; };
  function optText(s, o, n) { var dd = CS.decOf(s), x = dd && dd.options[o], t = x && x.text.trim(); return t ? CS.au(n ? B.short(t, n) : t) : "Opción " + B.letter(o) + " (sin texto)"; }
  function newBranchSlide(o) {
    var LE = CS.LayoutEditor, s = CS.newLayoutSlide(LE && LE.lastLayout ? LE.lastLayout() : "1");
    s.br = o; return s;
  }
  B.newDecision = function () { return { id: CS.uid("s"), type: "decision", prompt: "", options: [newOpt(), newOpt()] }; };
  B.newDecisionSlide = function () { var s = CS.newLayoutSlide("1"); s.cells[0] = CS.newCellElement("decision", P() && P().lang); return s; };
  B.newOpt = newOpt;
  B.cellBlock = function (i, cell) {
    var p = P(), s = p.slides[i];
    if (!s || s.type !== "layout") { return "Solo en diapositivas con maqueta."; }
    var di = CS.decIdx(s);
    if (di >= 0 && di !== cell) { return "Esta diapositiva ya tiene una decisión (una por diapositiva)."; }
    if (typeof s.br === "number") { return "Una respuesta no puede tener otra decisión dentro."; }
    if (CS.Quiz && (CS.Quiz.fixed(p, i) || CS.Quiz.inQuiz(p, i))) { return "No se puede poner en el cuestionario final."; }
    if (CS.Pretest && CS.Pretest.headEnd && i < CS.Pretest.headEnd(p)) { return CS.Pretest.on(p) ? "No se puede poner en el cuestionario inicial." : "No se puede poner en la portada del índice."; }
    return "";
  };

  function reviewOnly(s) {
    var n = 0;
    if (s.type === "question" && s.graded !== false) { s.graded = false; n++; }
    if (s.type === "layout") { (s.cells || []).forEach(function (c) { if (c && c.kind === "quiz" && c.graded !== false) { c.graded = false; n++; } }); }
    return n;
  }
  B.gradedInside = function (s) {
    return (s.type === "question" && s.graded !== false) || (s.type === "layout" && (s.cells || []).some(function (c) { return c && c.kind === "quiz" && c.graded !== false; }));
  };

  B.norm = function (p) {
    var sl = p.slides, i = 0, st = { converted: 0, added: 0 };
    while (i < sl.length) {
      var s = sl[i];
      if (!CS.isDec(s)) { if (isBr(s)) { delete s.br; } i++; continue; }
      delete s.br;
      if (s.type === "layout") { var di0 = CS.decIdx(s); s.cells.forEach(function (c, ci) { if (c && c.kind === "decision" && ci !== di0) { s.cells[ci] = null; } }); }
      var dc = CS.decOf(s);
      if (!Array.isArray(dc.options)) { dc.options = []; }
      dc.options = dc.options.filter(function (o) { return o && typeof o === "object"; }).slice(0, MAX_OPTS);
      while (dc.options.length < 2) { dc.options.push(newOpt()); }
      var n = dc.options.length, j = i + 1;
      while (j < sl.length && isBr(sl[j]) && !CS.isDec(sl[j]) && sl[j].type !== "result") { j++; }
      var run = sl.slice(i + 1, j), buckets = [], over = [];
      for (var o = 0; o < n; o++) { buckets.push([]); }
      run.forEach(function (x) { var b = x.br; if (b === Math.floor(b) && b >= 0 && b < n) { buckets[b].push(x); } else { over.push(x); } });
      buckets.forEach(function (bk, o2) {
        if (bk.length > MAX_SLIDES) { over = over.concat(bk.splice(MAX_SLIDES)); }
        if (!bk.length) { bk.push(newBranchSlide(o2)); st.added++; }
        bk.forEach(function (x) { x.br = o2; if (s.sec) { x.sec = s.sec; } st.converted += reviewOnly(x); });
      });
      over.forEach(function (x) { delete x.br; });
      var flat = [].concat.apply([], buckets);
      sl.splice.apply(sl, [i + 1, run.length].concat(flat).concat(over));
      i = i + 1 + flat.length;
    }
    return st;
  };

  B.groups = function (p) {
    var out = [], sl = p.slides;
    for (var i = 0; i < sl.length; i++) {
      if (!CS.isDec(sl[i])) { continue; }
      var g = { d: i, end: i, br: CS.decOf(sl[i]).options.map(function () { return { a: -1, z: -1 }; }) }, j = i + 1;
      while (j < sl.length && isBr(sl[j])) { var b = g.br[sl[j].br]; if (b) { if (b.a < 0) { b.a = j; } b.z = j; } j++; }
      g.end = j - 1; out.push(g); i = j - 1;
    }
    return out;
  };
  B.map = function (p) {
    var m = p.slides.map(function () { return { role: null }; }), num = 0;
    B.groups(p).forEach(function (g) { m[g.d] = { role: "decision", g: g }; for (var j = g.d + 1; j <= g.end; j++) { m[j] = { role: "branch", g: g, o: p.slides[j].br }; } });
    p.slides.forEach(function (s, i) { if (m[i].role !== "branch") { num++; } m[i].num = num; });
    return m;
  };
  B.has = function (p) { return (p || P()).slides.some(CS.isDec); };
  B.num = function (p, i) {
    if (!B.has(p)) { return String(i + 1); }
    var m = B.map(p), x = m[i]; if (!x) { return String(i + 1); }
    if (x.role !== "branch") { return String(x.num); }
    var b = x.g.br[x.o]; return m[x.g.d].num + B.letter(x.o) + "·" + (i - b.a + 1);
  };
  B.goDecision = function (d) {
    var ed = CS.Editor; ed.go(d);
    var s = P().slides[d], ci = s && s.cells ? s.cells.findIndex(function (c) { return c && c.kind === "decision"; }) : -1;
    if (ci >= 0 && CS.LayoutEditor && CS.LayoutEditor.selectCell) { CS.LayoutEditor.selectCell(ci, true); }
    ed.focusThumb(d);
  };
  B.place = function (p, i) {
    if (!B.has(p)) { return "Diapositiva " + (i + 1); }
    var m = B.map(p), x = m[i];
    if (!x) { return "Diapositiva " + (i + 1); }
    if (x.role !== "branch") { return "Diapositiva " + x.num; }
    var b = x.g.br[x.o];
    return "Diapositiva " + m[x.g.d].num + B.letter(x.o) + "·" + (i - b.a + 1) + " (respuesta " + B.letter(x.o) + " de la decisión " + m[x.g.d].num + ")";
  };
  B.pos = function (p, i) {
    var m = B.map(p), x = m[i], tot = m.length ? m[m.length - 1].num : 0;
    if (!x) { return ""; }
    if (x.role !== "branch") { return x.num + " · " + tot; }
    var b = x.g.br[x.o]; return B.letter(x.o) + " · " + (i - b.a + 1) + " de " + (b.z - b.a + 1);
  };
  B.insertPos = function (i) {
    var p = P(), m = B.map(p), x = m[i];
    if (!x || !x.role) { return { at: i + 1 }; }
    if (x.role === "branch") { var b = x.g.br[x.o]; if (b.z - b.a + 1 < MAX_SLIDES) { return { at: i + 1, br: x.o }; } }
    return { at: x.g.end + 1 };
  };
  B.canDup = function (i) {
    var p = P(), x = B.map(p)[i];
    if (!x || x.role === "decision") { return false; }
    if (x.role === "branch") { var b = x.g.br[x.o]; return b.z - b.a + 1 < MAX_SLIDES; }
    return true;
  };

  B.addDecision = function (pre) {
    var p = P(), ed = E();
    var pos = B.insertPos(ed.cur), at = pos.br != null ? B.map(p)[ed.cur].g.end + 1 : pos.at;
    var res = p.slides.findIndex(function (x) { return x.type === "result"; });
    if (res >= 0 && at > res) { at = res; }
    CS.History.commit();
    var d = pre && pre.slide ? pre.slide : B.newDecisionSlide(), cur = p.slides[ed.cur];
    var bs = [0, 1].map(function (o) { var x = pre && pre.branches && pre.branches[o]; if (x) { x.br = o; return x; } return newBranchSlide(o); });
    if (cur && cur.sec) { d.sec = cur.sec; }
    p.slides.splice(at, 0, d, bs[0], bs[1]);
    var dc = CS.decIdx ? CS.decIdx(d) : 0;
    ed.cur = at; ed.sel = d.cells[dc >= 0 ? dc : 0].id; if (CS.LayoutEditor) { CS.LayoutEditor.mode = "element"; } commit();
    ed.renderThumbs(); ed.renderSlide();
    ed.announce("Decisión añadida con dos opciones y una diapositiva de respuesta para cada una.");
    var f = $("d-prompt"); if (f) { f.focus(); }
  };
  B.addToBranch = function (d, o, focusThumb) {
    var p = P(), m = B.map(p), g = m[d] && m[d].g, b = g && g.br[o];
    if (!b) { return; }
    if (b.z - b.a + 1 >= MAX_SLIDES) {
      brNote = { d: d, o: o, full: true };
      if (E().cur < b.a || E().cur > b.z) { E().cur = b.z; E().sel = null; E().renderThumbs(); E().go(b.z); } else { E().renderSlide(); }
      E().announce(MSG_FULL); if (focusThumb) { E().focusThumb(E().cur); }
      return;
    }
    CS.History.commit();
    var s = newBranchSlide(o); if (p.slides[d].sec) { s.sec = p.slides[d].sec; }
    p.slides.splice(b.z + 1, 0, s);
    E().cur = b.z + 1; E().sel = null; commit();
    E().renderThumbs(); E().go(b.z + 1);
    var nn = b.z - b.a + 2;
    E().announce("Diapositiva añadida a la respuesta " + B.letter(o) + " (" + nn + " de " + MAX_SLIDES + ")." + (nn === SOFT_SLIDES + 1 ? " " + MSG_SOFT : ""));
    if (focusThumb) { E().focusThumb(b.z + 1); }
  };
  B.addOption = function (d) {
    var p = P(), sl0 = p.slides[d], s = CS.decOf(sl0), g = B.map(p)[d].g;
    if (s.options.length >= MAX_OPTS) { return; }
    CS.History.commit();
    s.options.push(newOpt());
    var ns = newBranchSlide(s.options.length - 1); if (sl0.sec) { ns.sec = sl0.sec; }
    p.slides.splice(g.end + 1, 0, ns);
    commit(); E().renderThumbs(); E().renderSlide();
    var f = $("d-opt-" + (s.options.length - 1)); if (f) { f.focus(); }
    E().announce("Opción " + B.letter(s.options.length - 1) + " añadida, con una diapositiva de respuesta.");
  };
  B.removeOption = function (d, o) {
    var p = P(), s = CS.decOf(p.slides[d]), g = B.map(p)[d].g, b = g.br[o], n = b.z - b.a + 1;
    if (s.options.length <= 2) { return; }
    CS.App.confirm("¿Quitar la opción " + B.letter(o) + "?", "Se elimina también su respuesta (" + pl(n) + "). Puedes recuperarla con Deshacer (Ctrl+Z).", "Quitar la opción", function () {
      CS.History.commit();
      p.slides.splice(b.a, n);
      s.options.splice(o, 1);
      for (var j = d + 1; j < p.slides.length && isBr(p.slides[j]); j++) { if (p.slides[j].br > o) { p.slides[j].br--; } }
      E().cur = d; commit(); E().renderThumbs(); E().renderSlide();
      E().announce("Opción quitada. Las demás se han vuelto a ordenar (A, B…).");
      var f = $("d-opt-0"); if (f) { f.focus(); }
    });
  };
  B.moveGroup = function (d, ins, keepFocus) {
    var p = P(), g = B.map(p)[d].g, len = g.end - g.d + 1;
    if (ins >= g.d && ins <= g.end + 1) { return; }
    CS.History.commit();
    var part = p.slides.splice(g.d, len);
    if (ins > g.d) { ins -= len; }
    var ts = CS.Quiz.tailStart(p), he = CS.Mover.head(p);
    ins = Math.max(he, Math.min(ins, ts));
    p.slides.splice.apply(p.slides, [ins, 0].concat(part));
    E().cur = ins; commit(); E().renderThumbs(); E().go(ins);
    if (keepFocus) { E().focusThumb(ins); }
    CS.Mover.say(B.where(ins));
  };
  B.move = function (i, dir, keepFocus) {
    var p = P(), sl = p.slides, m = B.map(p), x = m[i], ed = E();
    if (!x) { return false; }
    if (x.role === "branch") {
      var b = x.g.br[x.o], j = i + dir;
      if (j < b.a || j > b.z) {
        CS.Mover.say((dir < 0 ? "Ya es la primera" : "Ya es la última") + " diapositiva de la respuesta " + B.letter(x.o) + ": sube y baja solo dentro de su rama. Para sacarla o llevarla a otra rama, usa «Mover a…» («Mover a la rama…» o «Sacar de la respuesta»).");
        return true;
      }
      CS.History.commit();
      var t = sl[i]; sl[i] = sl[j]; sl[j] = t;
      ed.cur = j; commit(); ed.renderThumbs(); ed.go(j);
      if (keepFocus) { ed.focusThumb(j); }
      CS.Mover.say(CS.Mover.where(j));
      return true;
    }
    if (x.role === "decision") {
      var g = x.g, s = sl[g.d];
      if (dir < 0) {
        if (g.d <= CS.Mover.head(p)) { CS.Mover.say("La decisión ya está al principio del curso."); return true; }
        var pk = g.d - 1, pu = m[pk].role ? m[pk].g.d : pk;
        if ((sl[pu].sec || null) !== (s.sec || null)) { changeSec(g, sl[pu].sec, keepFocus); return true; }
        B.moveGroup(g.d, pu, keepFocus);
      } else {
        var nk = g.end + 1;
        if (nk >= CS.Quiz.tailStart(p)) { CS.Mover.say("La decisión ya está al final del curso."); return true; }
        var ne = m[nk].role ? m[nk].g.end : nk;
        if ((sl[nk].sec || null) !== (s.sec || null)) { changeSec(g, sl[nk].sec, keepFocus); return true; }
        B.moveGroup(g.d, ne + 1, keepFocus);
      }
      return true;
    }
    var k = i + dir, y = m[k];
    if (!y || !y.role || sl[i].type === "result") { return false; }
    if ((sl[y.g.d].sec || null) !== (sl[i].sec || null)) { return false; }
    ed.reorder(i, dir < 0 ? y.g.d : y.g.end, keepFocus);
    return true;
  };
  function changeSec(g, sec, keepFocus) {
    var p = P(); CS.History.commit();
    for (var j = g.d; j <= g.end; j++) { if (sec) { p.slides[j].sec = sec; } else { delete p.slides[j].sec; } }
    commit(); E().renderThumbs(); E().go(g.d); if (keepFocus) { E().focusThumb(g.d); }
    CS.Mover.say(B.where(g.d));
  }
  function nm(i) { var r = CS.slideName(P().slides[i], i), a = CS.slideName.author; r = B.short(r, 40); return a ? CS.au(r) : r; }
  function secName(id) { var x = id && CS.Sections ? CS.Sections.byId(id) : null; return x ? CS.au(x.name) : ""; }
  function prevOut(m, i) { var k = i - 1; if (k < 0) { return -1; } return m[k].role === "branch" ? m[k].g.d : k; }
  B.where = function (d) { return CS.Mover.where(d); };
  B.canUp = function (d) { return CS.Mover.canUp(d); };
  B.canDown = function (d) { return CS.Mover.canDown(d); };
  function refocus(ctx, act) {
    var ed = E(), root = ctx === "list" ? $("dm-bar") : null, t = null;
    if (ctx === "thumb") { ed.focusThumb(ed.cur); return; }
    if (ctx === "panel") { t = $("p-dm-" + act); if (t && t.disabled) { t = $("p-dm-" + (act === "up" ? "down" : act === "down" ? "up" : "to")); } }
    else if (root) {
      t = root.querySelector('[data-act="' + act + '"]');
      if (t && t.disabled) { t = root.querySelector('[data-act="' + (act === "up" ? "down" : "up") + '"]:not([disabled])') || root.querySelector('[data-act="to"]:not([disabled])'); }
    }
    if (t && !t.disabled) { t.focus(); } else { ed.focusThumb(ed.cur); }
  }
  B.refocus = refocus;
  B.decMove = function (d, dir, ctx) { CS.Mover.step(d, dir, ctx); };
  B.moveTo = function (d, after, ctx) { if (after < 0) { CS.Mover.toStart(d, ctx); } else { CS.Mover.after(d, after, ctx); } };
  B.placeMenu = function (d, anchor, ctx) { CS.Mover.openMenu(d, anchor, ctx); };
  B.barButtons = function (d, ctx) { return CS.Mover.barButtons(d, ctx); };
  var BAR_H = 34, GAP = 6;
  B.sync = function () {
    var th = $("thumbs"), pane = $("pane-list"), ed = E(), bar = $("dm-bar");
    if (!th || !pane || !ed.project) { return; }
    Array.prototype.forEach.call(th.querySelectorAll(".dmframe"), function (x) { x.remove(); });
    Array.prototype.forEach.call(th.children, function (li) { li.classList.remove("dm-grp", "dm-top", "dm-end"); });
    var p = P(), d = ed.cur, s = p.slides[d];
    if (!s || !th.children[d] || !th.children[d].getClientRects().length) { if (bar) { bar.hidden = true; bar.innerHTML = ""; } return; }
    var u = CS.Mover.kind(d), last = d, first = d;
    if (u.k === "fixed") { if (bar) { if (bar.contains(document.activeElement)) { ed.focusThumb(d); } bar.hidden = true; bar.innerHTML = ""; } return; }
    if (u.k === "decision") { for (var j = u.a; j <= u.z; j++) { var lj = th.children[j]; if (lj && lj.getClientRects().length) { last = j; } } }
    var top = th.children[d];
    for (var k = first; k <= last; k++) {
      var li = th.children[k]; if (!li || !li.getClientRects().length) { continue; }
      li.classList.add("dm-grp"); if (k === first) { li.classList.add("dm-top"); } if (k === last) { li.classList.add("dm-end"); }
      li.appendChild(h("span", { class: "dmframe", "aria-hidden": "true" }));
    }
    var tb = top.querySelector(".thumb");
    top.style.setProperty("--dmt", (tb.offsetTop - BAR_H - GAP - 4) + "px");
    if (!bar) {
      bar = h("div", { id: "dm-bar", class: "dmbar", role: "group" });
      CS.Mover.barKeys(bar, "list");
      th.insertAdjacentElement("beforebegin", bar);
    }
    var keep = bar.contains(document.activeElement) ? document.activeElement.getAttribute("data-act") : null;
    bar.innerHTML = ""; bar.setAttribute("aria-label", CS.Mover.barLabel(d));
    bar.classList.toggle("fixed", u.k === "fixed");
    CS.Mover.barButtons(d, "list").forEach(function (x) { bar.appendChild(x); });
    var full = !CS.Estructura || !CS.Estructura.fullBar || CS.Estructura.fullBar();
    if (!full) {
      var more = h("button", { type: "button", class: "dm-more", "data-act": "more", "aria-label": "Más acciones", "aria-haspopup": "menu", "aria-expanded": "false", "data-tip": "Más acciones: subir, bajar, mover a…, duplicar, ocultar, borrar" }, [h("span", { "aria-hidden": "true", text: "⋯" })]);
      more.addEventListener("click", function () { if (CS.Sections && CS.Sections.thumbMenu) { CS.Sections.thumbMenu(ed.cur, more, null); } });
      bar.appendChild(more);
    }
    bar.classList.toggle("compact", !full);
    bar.hidden = false;
    if (keep) { var kb = bar.querySelector('[data-act="' + keep + '"]'); if (kb) { kb.focus(); } }
    B.placeBar();
  };
  B.placeBar = function () {
    var bar = $("dm-bar"), th = $("thumbs"), pane = $("pane-list"), ed = E();
    if (!bar || bar.hidden || !th || !ed.project) { return; }
    var li = th.children[ed.cur], tb = li && li.querySelector(".thumb");
    if (!tb || !tb.getClientRects().length) { bar.classList.add("off"); return; }
    var pr = pane.getBoundingClientRect(), r = tb.getBoundingClientRect(), tr = th.getBoundingClientRect();
    var sc = $("thscroll");
    if (sc) { var sr = sc.getBoundingClientRect(); tr = { top: Math.max(tr.top, sr.top), bottom: Math.min(tr.bottom, sr.bottom), left: Math.max(tr.left, sr.left), right: Math.min(tr.right, sr.right) }; }
    bar.classList.remove("tight", "tighter");
    if (window.matchMedia && window.matchMedia("(max-width:900px)").matches) { bar.classList.add("tight", "tighter"); }
    if (bar.offsetWidth > pane.clientWidth - 8) { bar.classList.add("tight"); }
    if (bar.offsetWidth > pane.clientWidth - 8) { bar.classList.add("tighter"); }
    if (bar.classList.contains("compact")) {
      var cw = bar.offsetWidth || 32, ch = bar.offsetHeight || 32;
      var low = !li.classList.contains("pz");
      var vy = low ? r.bottom - ch - 3 : r.top + (r.height - ch) / 2;
      vy = Math.max(Math.min(vy, tr.bottom - ch - 2), tr.top + 2);
      bar.style.left = Math.round(r.right - pr.left - cw - 4) + "px"; bar.style.top = Math.round(vy - pr.top) + "px";
      bar.classList.toggle("off", !(r.bottom > tr.top && r.top < tr.bottom) || vy < r.top - 2 || vy + ch > r.bottom + 2); return;
    }
    var w = Math.max(bar.offsetWidth, 10), left = r.left - pr.left + (r.width - w) / 2;
    left = Math.max(4, Math.min(left, pr.width - w - 4));
    var y = r.top - pr.top - BAR_H - GAP;
    bar.style.left = Math.round(left) + "px"; bar.style.top = Math.round(y) + "px";
    var inside = r.top - BAR_H - GAP >= tr.top - 2 && r.top <= tr.bottom && r.right >= tr.left && r.left <= tr.right;
    bar.classList.toggle("off", !inside);
  };
  B.dropRule = function (from, over, after) {
    var p = P(), m = B.map(p), F = m[from], T = m[over];
    if (!F || !T) { return null; }
    var ins = over + (after ? 1 : 0);
    if (F.role === "branch") {
      if (T.role !== "branch" || T.g.d !== F.g.d || T.o !== F.o) { return null; }
      return { to: ins > from ? ins - 1 : ins };
    }
    var gs = B.groups(p);
    for (var k = 0; k < gs.length; k++) { if (ins > gs[k].d && ins <= gs[k].end) { return null; } }
    if (F.role === "decision") { return ins >= F.g.d && ins <= F.g.end + 1 ? null : { group: true, ins: ins }; }
    return { to: ins > from ? ins - 1 : ins };
  };
  B.del = function (i) {
    var p = P(), m = B.map(p), x = m[i], ed = E();
    if (!x || !x.role) { return false; }
    if (x.role === "branch") {
      var b = x.g.br[x.o];
      if (b.z - b.a + 1 > 1) { return false; }
      CS.App.message("Cada respuesta necesita al menos una diapositiva", "Para quitar la respuesta " + B.letter(x.o) + " entera, quita su opción en la diapositiva de la decisión.",
        [{ label: "Ir a la decisión", ghost: true, on: function () { B.goDecision(x.g.d); } }, { label: "Entendido" }]);
      return true;
    }
    var g = x.g, n = g.end - g.d;
    CS.App.message("¿Eliminar la decisión " + x.num + "?", "Sus respuestas tienen " + pl(n) + ". Puedes recuperarlo todo con Deshacer (Ctrl+Z).", [
      { label: "Cancelar", ghost: true },
      { label: "Conservar las respuestas", on: function () {
        CS.History.commit();
        for (var j = g.d + 1; j <= g.end; j++) { delete p.slides[j].br; }
        p.slides.splice(g.d, 1);
        ed.cur = Math.min(g.d, p.slides.length - 1); ed.sel = null; commit(); ed.renderThumbs(); ed.renderSlide(); ed.focusThumb(ed.cur);
        ed.announce("Decisión eliminada; sus respuestas quedan como diapositivas normales.");
      } },
      { label: "Eliminar todo", danger: true, on: function () {
        CS.History.commit();
        if (p.slides.length <= n + 1) { p.slides.push(CS.newContentSlide()); }
        p.slides.splice(g.d, n + 1);
        ed.cur = Math.min(g.d, p.slides.length - 1); ed.sel = null; commit(); ed.renderThumbs(); ed.renderSlide(); ed.focusThumb(ed.cur);
        ed.announce("Decisión eliminada con sus respuestas.");
      } }
    ], false, true);
    return true;
  };
  function doMove(i, dest, ctx) {
    var p = P(), ed = E(), s = p.slides[i], from = B.map(p)[i];
    function run() {
      CS.History.commit();
      if (dest.out) {
        var m0 = B.map(p), g0 = m0[i].g;
        p.slides.splice(i, 1); delete s.br; p.slides.splice(g0.end, 0, s);
        ed.cur = g0.end;
      } else {
        var m1 = B.map(p), b1 = m1[dest.d].g.br[dest.o], at = b1.z + 1, dsl = p.slides[dest.d];
        p.slides.splice(i, 1); if (i < at) { at--; }
        s.br = dest.o; if (dsl.sec) { s.sec = dsl.sec; } else { delete s.sec; }
        reviewOnly(s);
        p.slides.splice(at, 0, s); ed.cur = at;
      }
      commit(); ed.renderThumbs(); ed.go(ed.cur);
      var m2 = B.map(p), x2 = m2[ed.cur];
      CS.Mover.say(dest.out ? "Sacada de la respuesta" + (from && from.role === "branch" ? " " + B.letter(from.o) : "") + ": ahora es la diapositiva " + x2.num + ", justo después de la decisión y sus respuestas. Ctrl+Z para deshacer."
        : "Movida a la rama " + B.letter(dest.o) + ", al final. Ctrl+Z para deshacer.");
      if (ctx && ctx !== "thumb") { refocus(ctx, "to"); } else { ed.focusThumb(ed.cur); }
    }
    if (!dest.out && B.gradedInside(s)) {
      CS.App.message("¿Convertirla en pregunta de repaso?", "Dentro de una respuesta solo puede haber preguntas de repaso: se responden, pero no cuentan para la nota. Puedes deshacerlo con Ctrl+Z.",
        [{ label: "Cancelar", ghost: true }, { label: "Convertir y mover", on: run }], false, true);
      return;
    }
    run();
  }
  B.doMove = doMove;
  B.moveMenu = function (i, anchor) {
    var p = P(), m = B.map(p), x = m[i], items = [], alone = false;
    if (x && x.role === "branch") {
      var bb = x.g.br[x.o]; alone = bb.z - bb.a + 1 <= 1;
      items.push({ label: "Sacar de la respuesta (después de la decisión)", disabled: alone, on: function () { doMove(i, { out: true }); } });
    }
    B.groups(p).forEach(function (g) {
      var s = p.slides[g.d];
      CS.decOf(s).options.forEach(function (o, k) {
        if (x && x.role === "branch" && x.g.d === g.d && x.o === k) { return; }
        var b = g.br[k], full = b.z - b.a + 1 >= MAX_SLIDES;
        items.push({ label: "Decisión " + m[g.d].num + " · " + B.letter(k) + ": " + optText(s, k, 34) + (full ? " (llena)" : ""), disabled: full || alone, on: function () { doMove(i, { d: g.d, o: k }); } });
      });
    });
    if (!items.length) { items.push({ label: "No hay ninguna decisión en el curso", disabled: true, on: function () {} }); }
    if (alone) { items.push({ label: "Es la única diapositiva de su respuesta: añade otra antes de moverla", disabled: true, on: function () {} }); }
    CS.contextMenu(items, anchor, null, "Mover a la rama");
  };

  var closedDec = Object.create(null), closedBr = Object.create(null);
  B.reset = function () { closedDec = Object.create(null); closedBr = Object.create(null); };
  B.open = function (i) {
    var p = P(), x = B.map(p)[i], ch = false;
    if (!x || x.role !== "branch") { return false; }
    var dk = p.slides[x.g.d].id;
    if (closedDec[dk]) { closedDec[dk] = false; ch = true; }
    if (closedBr[dk + ":" + x.o]) { closedBr[dk + ":" + x.o] = false; ch = true; }
    return ch;
  };
  function svgFork() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "14"); s.setAttribute("height", "14"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    ["M6 3v12", "M18 9a9 9 0 0 1-9 9", "M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"].forEach(function (d) {
      var pa = document.createElementNS("http://www.w3.org/2000/svg", "path"); pa.setAttribute("d", d); pa.setAttribute("fill", "none"); pa.setAttribute("stroke", "currentColor"); pa.setAttribute("stroke-width", "2.2"); pa.setAttribute("stroke-linecap", "round"); s.appendChild(pa);
    });
    return s;
  }
  B.svgFork = svgFork;
  function badge(o, cls) { return h("span", { class: (cls || "brlet") + " b" + o, "aria-hidden": "true", text: B.letter(o) }); }
  function okMark() { return h("span", { class: "brok", "aria-hidden": "true", title: "Buena opción", text: "✓" }); }
  var memo = null;
  B.begin = function (p) { memo = { p: p, m: B.map(p) }; };
  B.end = function () { memo = null; };
  function mapOf(p, m) { return m || (memo && memo.p === p ? memo.m : B.map(p)); }

  B.label = function (li, i, m) {
    var p = P(), s = p.slides[i], b = li.querySelector(".thumb");
    if (!b || !s) { return; }
    var lvl = (s.sec || (CS.Sections && CS.Sections.groupOf && CS.Sections.groupOf(i))) ? 2 : 1;
    if (!B.has(p)) { b.setAttribute("aria-level", String(lvl)); return; }
    m = mapOf(p, m);
    var x = m[i], num = li.querySelector(".tnum");
    var base = b.getAttribute("aria-label") || "", rest = base.replace(/^\d+\.\s*/, "");
    if (x.role === "branch") {
      var bb = x.g.br[x.o];
      var full = m[x.g.d].num + B.letter(x.o) + "·" + (i - bb.a + 1);
      num.textContent = B.letter(x.o) + "·" + (i - bb.a + 1);
      li.setAttribute("data-full", full);
      b.title = "Diapositiva " + full;
      var tail = rest.replace(/, sección «[^»]*»$/, "").replace(/^Diapositiva(?: con maqueta \([^)]*\))?(?=$|,\s)/, "").replace(/^,\s*/, "");
      b.setAttribute("aria-label", "Diapositiva " + full + ", rama " + B.letter(x.o) + ", " + (i - bb.a + 1) + " de " + (bb.z - bb.a + 1) + (tail ? ". " + tail : ""));
      b.setAttribute("aria-level", String(lvl + 2));
    } else {
      num.textContent = String(x.num);
      b.setAttribute("aria-label", x.num + ". " + rest);
      b.setAttribute("aria-level", String(lvl));
    }
  };
  B.decorate = function (li, i, m) {
    var p = P(), s = p.slides[i];
    li.classList.remove("br-dec", "br-in", "br-first", "br-last", "br-hidden", "br-closed", "b0", "b1", "b2", "b3");
    li.querySelectorAll(".brhead,.bradd,.tfork,.tmore").forEach(function (x) { x.remove(); });
    var b = li.querySelector(".thumb");
    b.removeAttribute("aria-expanded");
    if (!B.has(p)) { B.label(li, i, m); return; }
    m = mapOf(p, m);
    var x = m[i], lvl = s.sec ? 2 : 1;
    B.label(li, i, m);
    if (x.role === "decision") {
      var shut = !!closedDec[s.id];
      li.classList.add("br-dec");
      b.setAttribute("aria-expanded", shut ? "false" : "true");
      var tk = li.querySelector(".tkind"); tk.textContent = "Decisión"; tk.className = "tkind dec";
      var fk = h("span", { class: "tfork", title: "Decisión con " + CS.decOf(s).options.length + " respuestas" }, [svgFork()]);
      (b.querySelector(".tmini") || b).appendChild(fk);
      var more = h("span", { class: "tmore", "aria-hidden": "true", title: "Opciones de la decisión", text: "⋯" });
      more.addEventListener("click", function (e) { e.stopPropagation(); CS.Sections.thumbMenu(Array.prototype.indexOf.call(li.parentNode.children, li), b, null); });
      li.appendChild(more);
      b.setAttribute("aria-label", b.getAttribute("aria-label").replace(/^(\d+\.\s*)/, "$1") + ", " + CS.decOf(s).options.length + " respuestas" + (shut ? ", plegada" : ""));
      return;
    }
    if (x.role !== "branch") { return; }
    var g = x.g, d = p.slides[g.d], bb = g.br[x.o], key = d.id + ":" + x.o, o = CS.decOf(d).options[x.o];
    var decShut = !!closedDec[d.id], brShut = !!closedBr[key];
    li.classList.add("br-in", "b" + x.o);
    if (decShut) { li.classList.add("br-hidden"); }
    if (i === bb.a) {
      li.classList.add("br-first");
      if (brShut && !decShut) { li.classList.add("br-closed"); }
      var n = bb.z - bb.a + 1, full = optText(d, x.o);
      var tog = h("button", { type: "button", class: "br-tog", role: "treeitem", tabindex: "-1", "aria-level": String(lvl + 1), "aria-expanded": brShut ? "false" : "true",
        "data-d": String(g.d), "data-o": String(x.o), title: full + (o.correct ? " (buena opción)" : ""),
        "aria-label": "Respuesta " + B.letter(x.o) + ": «" + full + "»" + (o.correct ? ", buena opción (✓)" : "") + ", " + pl(n) + (brShut ? ", plegada" : "") }, [
        badge(x.o), h("span", { class: "br-name", text: optText(d, x.o, 26) }), o.correct ? okMark() : null, h("span", { class: "br-n", "aria-hidden": "true", text: String(n) })
      ]);
      tog.addEventListener("click", function () { closedBr[key] = !closedBr[key]; E().renderThumbs(); focusTog(g.d, x.o); });
      tog.addEventListener("keydown", function (e) { B.treeKey(e, tog); });
      li.insertBefore(h("div", { class: "brhead" }, [tog]), b);
    }
    if (i === bb.z) {
      li.classList.add("br-last");
      {
        var add = h("span", { class: "bradd", "aria-hidden": "true", "data-d": String(g.d), "data-o": String(x.o), title: "Añadir diapositiva a esta respuesta (" + B.letter(x.o) + ")", text: "+ Añadir diapositiva" });
        add.addEventListener("click", function () { B.addToBranch(g.d, x.o, true); });
        li.appendChild(add);
      }
    }
  };
  function focusTog(d, o) { var t = document.querySelector('#thumbs .br-tog[data-d="' + d + '"][data-o="' + o + '"]'); if (t) { t.focus(); } }

  function items() {
    return Array.prototype.filter.call(document.querySelectorAll("#thumbs [role=treeitem]"), function (x) { return x.getClientRects().length > 0; });
  }
  function liIndex(el) { var li = el.closest("li"); return Array.prototype.indexOf.call($("thumbs").children, li); }
  function focusItem(t) {
    if (t.classList.contains("thumb")) { var i = liIndex(t); E().go(i); var nb = $("thumbs").children[i].querySelector(".thumb"); if (nb) { nb.focus(); } return; }
    t.focus();
  }
  function expandState(el, open) {
    var p = P();
    if (el.classList.contains("sec-tog")) { if ((el.getAttribute("aria-expanded") === "true") !== open) { CS.Sections.toggle(el.getAttribute("data-sec"), true); } return; }
    if (el.classList.contains("br-tog")) { var d = +el.getAttribute("data-d"), o = +el.getAttribute("data-o"); closedBr[p.slides[d].id + ":" + o] = !open; E().renderThumbs(); focusTog(d, o); return; }
    if (el.classList.contains("thumb")) { var i = liIndex(el); closedDec[p.slides[i].id] = !open; E().renderThumbs(); E().focusThumb(i); }
  }
  function parentOf(el) {
    var p = P(), i = liIndex(el), x = B.has(p) ? B.map(p)[i] : null;
    if (el.classList.contains("sec-tog")) { return null; }
    if (x && el.classList.contains("thumb") && x.role === "branch") { return document.querySelector('#thumbs .br-tog[data-d="' + x.g.d + '"][data-o="' + x.o + '"]'); }
    if (el.classList.contains("br-tog")) { return $("thumbs").children[+el.getAttribute("data-d")].querySelector(".thumb"); }
    var s = p.slides[i], g = CS.Sections && CS.Sections.groupOf ? CS.Sections.groupOf(i) : null;
    if (g) { return document.querySelector('#thumbs .sec-tog[data-sec="' + g + '"]'); }
    return s && s.sec ? document.querySelector('#thumbs .sec-tog[data-sec="' + s.sec + '"]') : null;
  }
  B.treeKey = function (e, el) {
    if (e.altKey || e.ctrlKey || e.metaKey) { return false; }
    var list = items(), i = list.indexOf(el), k = e.key, t = null, ex = el.getAttribute("aria-expanded");
    if (k === "ArrowDown") { t = list[i + 1]; }
    else if (k === "ArrowUp") { t = list[i - 1]; }
    else if (k === "Home") { t = list[0]; }
    else if (k === "End") { t = list[list.length - 1]; }
    else if (k === "ArrowRight") { if (ex === "false") { e.preventDefault(); expandState(el, true); return true; } if (ex === "true") { t = list[i + 1]; } }
    else if (k === "ArrowLeft") { if (ex === "true") { e.preventDefault(); expandState(el, false); return true; } t = parentOf(el); }
    else { return false; }
    e.preventDefault();
    if (t) { focusItem(t); }
    return true;
  };

  var thumbsTimer = 0;
  function softRefresh() { clearTimeout(thumbsTimer); thumbsTimer = setTimeout(function () { if (E().project) { var f = document.activeElement; E().renderThumbs(); B.renderMap(); if (f && document.contains(f)) { f.focus(); } } }, 350); }
  function optField(o, k, on) {
    var f = CS.RichEdit.field({ label: "Opción " + B.letter(k), hideLabel: true, cls: "doptf", id: "d-opt-" + k, obj: o, key: "text", max: 300, rows: 1, opt: true, size: true, pt: 13,
      ph: "Texto de la opción " + B.letter(k), onChange: on });
    f.rte.ed.setAttribute("aria-describedby", "d-info-" + k);
    return f;
  }
  B.renderEditor = function (card, s) {
    var p = P(), ed = E(), i = p.slides.indexOf(s), m = B.map(p), g = m[i].g, U = ed.ui;
    card.classList.add("dcard");
    card.appendChild(h("p", { class: "eyebrow" }, [svgFork(), " Decisión con respuestas"]));
    card.appendChild(h("h2", { class: "qh", text: "Qué tiene que decidir el alumno" }));
    var prf = CS.RichEdit.field({ label: "Pregunta o situación", id: "d-prompt", obj: s, key: "prompt", max: 1000, rows: 3, ph: "Por ejemplo: Un cliente se queja del retraso. ¿Qué haces?", link: false, size: true, pt: 24,
      onChange: function () { ed.touch(); softRefresh(); } });
    prf.rte.ed.setAttribute("aria-describedby", "d-prompt-hint");
    card.appendChild(prf);
    card.appendChild(h("p", { class: "hint", id: "d-prompt-hint", text: "El alumno elige una opción y ve su respuesta (de 1 a 5 diapositivas). Después puede volver y probar otra. Todas las respuestas desembocan en la misma diapositiva siguiente." }));
    var fs = h("fieldset", { class: "dopts" }, [h("legend", { text: "Opciones (de 2 a " + MAX_OPTS + ")" })]);
    s.options.forEach(function (o, k) {
      var b = g.br[k], n = b.z - b.a + 1;
      var inp = optField(o, k, function () { ed.touch(); softRefresh(); });
      var ok = h("input", { type: "checkbox", id: "d-ok-" + k });
      ok.checked = !!o.correct;
      ok.addEventListener("change", function () { CS.History.commit(); o.correct = ok.checked; commit(); softRefresh(); });
      var row = h("div", { class: "dorow" }, [
        badge(k),
        inp,
        h("label", { class: "check dok", for: "d-ok-" + k }, [ok, h("span", { text: "Buena opción" }), h("span", { class: "brok", "aria-hidden": "true", title: "Buena opción", text: "✓" })]),
        h("span", { class: "dinfo", id: "d-info-" + k, text: "Respuesta " + B.letter(k) + ": " + pl(n) }),
        h("button", { type: "button", class: "linkbtn", text: "Ver la respuesta", "aria-label": "Ver la respuesta " + B.letter(k), onclick: function () { ed.go(b.a); ed.focusThumb(b.a); } }),
        s.options.length > 2 ? h("button", { type: "button", class: "linkbtn danger-link", text: "Quitar", "aria-label": "Quitar la opción " + B.letter(k), onclick: function () { B.removeOption(i, k); } }) : null
      ]);
      fs.appendChild(row);
    });
    card.appendChild(fs);
    if (s.options.length < MAX_OPTS) { card.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "d-addopt", text: "+ Añadir opción", onclick: function () { B.addOption(i); } })); }
    card.appendChild(h("p", { class: "hint", text: "«Buena opción» es opcional (una o varias): su respuesta lleva ✓ verde y las demás un aviso suave. No cuenta para la nota. Dentro de las respuestas solo puede haber preguntas de repaso." }));
    var lens = g.br.map(function (b) { return b.z - b.a + 1; }), mn = Math.min.apply(null, lens), mx = Math.max.apply(null, lens);
    if (mx - mn >= 2) { card.appendChild(h("p", { class: "msg warn", text: "Las respuestas tienen longitudes muy distintas (de " + mn + " a " + mx + " diapositivas). Se puede, pero la barra de progreso del alumno cambiará bastante según lo que elija." })); }
  };
  B.softRefresh = softRefresh;
  B.cellPanel = function (el, on) {
    var p = P(), ed = E(), i = ed.cur, x = B.map(p)[i], g = x && x.g, U = ed.ui, out = [];
    var ci = (p.slides[i] && p.slides[i].cells || []).indexOf(el), rc = ci >= 0 ? CS.cellRects(p.slides[i], p)[ci] : null, wide = rc && CS.decWide(rc.w * 960 / p.size.w, el.options.length);
    out.push(CS.RichEdit.field({ label: "Pregunta o situación", id: "d-prompt", obj: el, key: "prompt", max: 1000, rows: 3, ph: "Por ejemplo: Un cliente se queja del retraso. ¿Qué haces?", link: false, size: true, pt: wide ? 23 : 26,
      onChange: function () { on(); softRefresh(); } }));
    var sb = h("input", { type: "text", maxlength: "200", placeholder: CS.decSub({}, p.lang) });
    sb.value = el.sub || "";
    sb.addEventListener("input", function () { el.sub = sb.value; on(); });
    out.push(U.field("Subtítulo", sb, "d-sub"));
    var fs = h("fieldset", { class: "dopts dcell" }, [h("legend", { text: "Opciones y su respuesta" })]);
    el.options.forEach(function (o, k) {
      var b = g ? g.br[k] : null, n = b && b.a >= 0 ? b.z - b.a + 1 : 0;
      var inp = optField(o, k, function () { on(); softRefresh(); });
      var ok = h("input", { type: "checkbox", id: "d-ok-" + k });
      ok.checked = !!o.correct;
      ok.addEventListener("change", function () { CS.History.commit(); o.correct = ok.checked; commit(); softRefresh(); });
      fs.appendChild(h("div", { class: "dorow" }, [
        badge(k),
        inp,
        h("label", { class: "check dok", for: "d-ok-" + k, title: "Su respuesta lleva ✓ verde (no cuenta para la nota)" }, [ok, h("span", { text: "Buena opción" })]),
        h("span", { class: "dinfo", id: "d-info-" + k, text: "Respuesta " + B.letter(k) + ": " + pl(n) }),
        h("span", { class: "dacts" }, [
          b && b.a >= 0 ? h("button", { type: "button", class: "linkbtn", text: "Ver la respuesta", "aria-label": "Ver la respuesta " + B.letter(k), onclick: function () { ed.go(b.a); ed.focusThumb(b.a); } }) : null,
          el.options.length > 2 ? h("button", { type: "button", class: "linkbtn danger-link", text: "Quitar", "aria-label": "Quitar la opción " + B.letter(k), onclick: function () { B.removeOption(i, k); } }) : null])
      ]));
    });
    out.push(fs);
    if (el.options.length < MAX_OPTS) { out.push(h("button", { type: "button", class: "btn ghost sm", id: "d-addopt", text: "+ Añadir opción", onclick: function () { B.addOption(i); } })); }
    return out;
  };
  B.renderProps = function (body, s) {
    var p = P(), ed = E(), i = p.slides.indexOf(s), g = B.map(p)[i].g;
    var ul = h("ul", { class: "dlist" });
    s.options.forEach(function (o, k) {
      var b = g.br[k];
      ul.appendChild(h("li", null, [badge(k), h("span", { class: "dl-tx", text: optText(s, k) }), o.correct ? h("span", { class: "brok", text: "✓ buena opción" }) : null, h("span", { class: "dl-n", text: pl(b.z - b.a + 1) })]));
    });
    body.appendChild(ed.ui.section("Decisión", [
      ed.nameField(s, "p-name"),
      ul,
      h("p", { class: "hint", text: "La decisión no cuenta para la nota. El alumno solo recorre la respuesta que elige (y las que quiera probar después)." })
    ]));
    var up = h("button", { type: "button", class: "btn ghost sm", id: "p-dm-up", "aria-keyshortcuts": "Alt+ArrowUp", text: "↑ Subir" });
    var dn = h("button", { type: "button", class: "btn ghost sm", id: "p-dm-down", "aria-keyshortcuts": "Alt+ArrowDown", text: "↓ Bajar" });
    var to = h("button", { type: "button", class: "btn ghost sm", id: "p-dm-to", "aria-haspopup": "menu", "aria-expanded": "false", text: "Mover a…" });
    up.disabled = !B.canUp(i); dn.disabled = !B.canDown(i);
    up.addEventListener("click", function () { B.decMove(i, -1, "panel"); });
    dn.addEventListener("click", function () { B.decMove(i, 1, "panel"); });
    to.addEventListener("click", function () { B.placeMenu(i, to, "panel"); });
    body.appendChild(ed.ui.section("Mover la decisión", [
      h("div", { class: "bracts dmprops", role: "group", "aria-label": "Mover la decisión con sus respuestas", "aria-describedby": "p-dm-hint" }, [up, dn, to]),
      h("p", { class: "hint", id: "p-dm-hint", text: "Se mueve entera, con sus respuestas (" + pl(g.end - g.d) + "). También con Alt + flechas en la columna. Ctrl+Z deshace." })
    ]));
  };
  B.afterProps = function (body) {
    var p = P(), ed = E(), i = ed.cur;
    if (!B.has(p)) { return; }
    var x = B.map(p)[i];
    if (!x || x.role !== "branch") { return; }
    var d = p.slides[x.g.d], o = CS.decOf(d).options[x.o], b = x.g.br[x.o], n = b.z - b.a + 1;
    if (reviewOnly(p.slides[i])) { ed.touch(); }
    var sec = ed.ui.section("Respuesta " + B.letter(x.o), [
      h("p", { class: "brfull" }, [badge(x.o), h("span", { text: optText(d, x.o) }), o.correct ? h("span", { class: "brok", text: "✓ buena opción" }) : null]),
      h("p", { class: "hint", text: "Diapositiva " + (i - b.a + 1) + " de " + n + " de esta respuesta (máximo " + MAX_SLIDES + "). Aquí solo puedes añadir preguntas de repaso (no cuentan para la nota)." }),
      h("div", { class: "bracts" }, [
        h("button", { type: "button", class: "btn ghost sm", text: "Ir a la decisión", onclick: function () { B.goDecision(x.g.d); } }),
        h("button", { type: "button", class: "btn ghost sm", id: "br-add", text: "+ Añadir diapositiva a esta respuesta", onclick: function () { B.addToBranch(x.g.d, x.o, false); } })
      ]),
      (function () {
        var full = brNote && brNote.full && brNote.d === x.g.d && brNote.o === x.o; brNote = null;
        if (full) { return h("p", { class: "msg warn", id: "br-limit", role: "status", text: MSG_FULL }); }
        if (n > SOFT_SLIDES) { return h("p", { class: "msg info", id: "br-limit", role: "status", text: MSG_SOFT }); }
        return null;
      })()
    ]);
    sec.classList.add("brprops");
    body.insertBefore(sec, body.firstChild);
  };

  B.renderMap = function () { B.sync(); };

  var COLMIN = 160, COLMAX = 560;
  function setCol(w, save) {
    w = Math.round(CS.clamp(w, COLMIN, COLMAX));
    var body = $("view-edit"), sep = $("col-resize");
    if (!body || !sep) { return; }
    body.style.setProperty("--colw", w + "px");
    var edr = $("editor"); if (edr) { edr.style.setProperty("--colw", w + "px"); }
    sep.setAttribute("aria-valuenow", String(w)); sep.setAttribute("aria-valuetext", w + " píxeles");
    B.placeBar();
    if (save) { try { localStorage.setItem("lienzoo-columna", String(w)); } catch (e) {  } }
  }
  B.init = function () {
    var th = $("thumbs"), raf = 0;
    function later() { if (!raf) { raf = requestAnimationFrame(function () { raf = 0; B.placeBar(); }); } }
    if (th) {
      th.addEventListener("scroll", later, { passive: true });
      if ($("thscroll")) { $("thscroll").addEventListener("scroll", later, { passive: true }); }
      window.addEventListener("resize", later);
      if (window.ResizeObserver) { new ResizeObserver(later).observe(th); }
      $("pane-list").addEventListener("focusin", function (e) {
        var bar = $("dm-bar");
        if (bar && bar.contains(e.target) && bar.classList.contains("off")) { var li = th.children[E().cur]; if (li) { li.scrollIntoView({ block: "nearest", inline: "nearest" }); } B.placeBar(); }
      });
    }
    var sep = $("col-resize");
    if (sep) {
      var saved = 0; try { saved = parseInt(localStorage.getItem("lienzoo-columna"), 10) || 0; } catch (e) { saved = 0; }
      if (saved) { setCol(saved, false); }
      sep.addEventListener("keydown", function (e) {
        var w = +sep.getAttribute("aria-valuenow") || 212;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setCol(w + 20, true); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setCol(w - 20, true); }
        else if (e.key === "Home") { e.preventDefault(); setCol(COLMIN, true); }
        else if (e.key === "End") { e.preventDefault(); setCol(COLMAX, true); }
      });
      sep.addEventListener("pointerdown", function (e) {
        e.preventDefault(); sep.setPointerCapture(e.pointerId); sep.classList.add("drag");
        var left = sep.parentNode.getBoundingClientRect().left;
        function mv(ev) { setCol(ev.clientX - left, false); }
        function up(ev) { sep.classList.remove("drag"); sep.removeEventListener("pointermove", mv); sep.removeEventListener("pointerup", up); sep.removeEventListener("pointercancel", up); setCol(+sep.getAttribute("aria-valuenow"), true); try { sep.releasePointerCapture(ev.pointerId); } catch (x) {  } }
        sep.addEventListener("pointermove", mv); sep.addEventListener("pointerup", up); sep.addEventListener("pointercancel", up);
      });
      sep.addEventListener("dblclick", function () { setCol(212, true); });
    }
  };
})();
