(function () {
  "use strict";
  var CS = window.CS, E = CS.Editor, $ = CS.$;
  var Hs = CS.History = {};
  var undo = [], redo = [], lastJson = null, lastCur = 0, timer = 0, held = new Set();
  var MAX = 200, WAIT = 450, BUDGET = 64 * 1048576;

  function snap() { return CS.EdIdiomas ? CS.EdIdiomas.json() : JSON.stringify(E.project); }
  function paint(quiet) {
    if (!quiet && CS.Autosave && E.project) { CS.Autosave.changed(); }
    var u = $("btn-undo"), r = $("btn-redo");
    if (u) { u.disabled = !undo.length; }
    if (r) { r.disabled = !redo.length; }
  }
  var dirty = !!E.dirty, cleanJson = null;
  Object.defineProperty(E, "dirty", {
    get: function () { return dirty; },
    set: function (v) { dirty = !!v; if (v) { Hs.schedule(); } else { cleanJson = E.project && lastJson != null ? snap() : null; } if (CS.App && CS.App.paintSaveState) { CS.App.paintSaveState(); } },
    configurable: true
  });

  Hs.reset = function () {
    clearTimeout(timer); timer = 0; held.clear();
    undo = []; redo = [];
    lastJson = E.project ? snap() : null; lastCur = E.cur || 0;
    if (!dirty) { cleanJson = lastJson; }
    paint(true);
  };
  Hs.schedule = function () {
    if (!E.project || held.size) { return; }
    clearTimeout(timer);
    timer = setTimeout(Hs.commit, WAIT);
  };
  Hs.hold = function (key) { held.add(key || "x"); clearTimeout(timer); };
  Hs.release = function (key) { held.delete(key || "x"); if (!held.size) { Hs.commit(); } };
  Hs.bind = function (el) {
    var key = {};
    function on() { Hs.hold(key); }
    function off() { Hs.release(key); }
    if (el.type === "color") { el.addEventListener("focus", on); el.addEventListener("input", on); }
    else { el.addEventListener("pointerdown", on); el.addEventListener("keydown", on); }
    ["change", "blur", "pointerup", "pointercancel", "keyup"].forEach(function (t) { el.addEventListener(t, off); });
  };
  Hs.step = function (fn) { Hs.commit(); lastCur = E.cur; var before = E.cur, r = fn(); Hs.commit(before); return r; };
  Hs.pending = function () { return !!E.project && lastJson != null && snap() !== lastJson; };
  Hs.mark = function () { clearTimeout(timer); return { n: undo.length, json: lastJson, redo: redo.slice() }; };
  Hs.rollback = function (m) {
    clearTimeout(timer); timer = 0;
    if (!m || !E.project || snap() !== m.json || undo.length < m.n) { return false; }
    undo.length = m.n; redo = m.redo; lastJson = m.json; paint();
    return true;
  };
  Hs.amend = function () { if (!E.project || lastJson == null) { return; } lastJson = snap(); paint(); };
  Hs.commit = function (at) {
    clearTimeout(timer); timer = 0;
    if (!E.project || lastJson == null) { return; }
    var j = snap();
    if (j === lastJson) { return; }
    undo.push({ json: lastJson, cur: typeof at === "number" ? at : E.cur, sel: E.sel || null });
    if (undo.length > MAX) { undo.shift(); }
    redo = [];
    trim(j.length);
    lastJson = j; lastCur = E.cur;
    paint();
  };
  function focusInfo() {
    var a = document.activeElement, cell = a && a.closest ? a.closest("#overlay [data-cell]") : null;
    return { id: a && a.id && a.id !== "btn-undo" && a.id !== "btn-redo" ? a.id : null, btn: a && (a.id === "btn-undo" || a.id === "btn-redo") ? a.id : null,
      cell: cell ? +cell.getAttribute("data-cell") : -1, sel: E.sel, slide: E.cur, sub: CS.InteractiveEditor ? CS.InteractiveEditor.sub : null };
  }
  function els(sl) { return sl ? (sl.cells || []).concat(sl.elements || []).filter(Boolean) : []; }
  function affected(prev, s, hint) {
    if (!s) { return null; }
    var old = prev && prev.slides ? prev.slides.filter(function (x) { return x && x.id === s.id; })[0] : null;
    if (!old) { return null; }
    var rest = function (p) { return JSON.stringify(Object.assign({}, p, { slides: p.slides.filter(function (x) { return x !== s && x !== old; }) })); };
    if (rest(prev) !== rest(E.project)) { return null; }
    var byId = {}; els(old).forEach(function (e) { byId[e.id] = JSON.stringify(e); });
    var ch = els(s).filter(function (e) { return byId[e.id] !== JSON.stringify(e); }).map(function (e) { return e.id; });
    return !ch.length ? null : hint && ch.indexOf(hint) >= 0 ? hint : ch[0];
  }
  function subAffected(prev, s, el) {
    if (!el || !(el.points || el.items)) { return null; }
    var os = prev && prev.slides ? prev.slides.filter(function (x) { return x && x.id === s.id; })[0] : null;
    var oe = os ? els(os).filter(function (e) { return e.id === el.id; })[0] : null;
    if (!oe) { return null; }
    var byId = {}; (oe.points || oe.items || []).forEach(function (x) { byId[x.id] = JSON.stringify(x); });
    var ch = (el.points || el.items).filter(function (x) { return byId[x.id] !== JSON.stringify(x); });
    return ch.length ? ch[0].id : null;
  }
  function restoreFocus(f, prev, entry) {
    var s = E.slideNow();
    var has = function (id) { return !!id && els(s).some(function (e) { return e.id === id; }); };
    var keep = f.sel && E.cur === f.slide && has(f.sel), want = keep ? f.sel : affected(prev, s, entry && entry.sel);
    if (!keep && !want && entry && has(entry.sel)) { want = entry.sel; }
    if (want && !keep) {
      var IE0 = CS.InteractiveEditor, we = els(s).filter(function (e) { return e.id === want; })[0], ws0 = subAffected(prev, s, we);
      E.select(want);
      if (IE0 && ws0) { IE0.sub = ws0; E.renderOverlayOnly(); E.renderProps(); }
      var cb = document.querySelector('#overlay .cell-sel[aria-pressed="true"]') || document.querySelector('#overlay .el[data-id="' + want + '"]');
      if (!f.btn && cb) { try { cb.focus(); } catch (e0) {  } return; }
    }
    if (keep) {
      E.select(f.sel);
      var IE = CS.InteractiveEditor, el = (s.cells || []).filter(function (e) { return e && e.id === f.sel; })[0];
      var subs = el ? (el.points || el.items || []) : [], inSub = function (id) { return !!id && subs.some(function (x) { return x.id === id; }); };
      var ws = inSub(f.sub) ? f.sub : subAffected(prev, s, el);
      if (IE && ws && IE.sub !== ws) { IE.sub = ws; E.renderOverlayOnly(); E.renderProps(); }
    }
    var t = (f.btn && !$(f.btn).disabled && $(f.btn)) || (f.id && $(f.id) && $(f.id).offsetParent !== null && $(f.id));
    if (!t && f.cell >= 0) { var c = document.querySelector('#overlay [data-cell="' + f.cell + '"]'); t = c && c.querySelector("button"); }
    if (!t && E.sel) { t = document.querySelector('#overlay .cell-sel[aria-pressed="true"]') || document.querySelector('#overlay .el[data-id="' + E.sel + '"]'); }
    if (!t) { t = document.querySelector("#thumbs [aria-current=true]"); }
    if (t) { try { t.focus(); } catch (e) {  } }
    if (!document.activeElement || document.activeElement === document.body) { var th = document.querySelector("#thumbs [aria-current=true]") || $("btn-undo"); if (th) { try { th.focus(); } catch (e1) {  } } }
  }
  function trim(current) {
    var total = current * 2;
    undo.forEach(function (e) { total += e.json.length * 2; });
    redo.forEach(function (e) { total += e.json.length * 2; });
    while (total > BUDGET && undo.length > 1) { total -= undo.shift().json.length * 2; }
    while (total > BUDGET && redo.length > 1) { total -= redo.shift().json.length * 2; }
  }
  Hs.bytes = function () { var t = lastJson ? lastJson.length * 2 : 0; undo.concat(redo).forEach(function (e) { t += e.json.length * 2; }); return t; };
  function apply(entry) {
    var f = focusInfo(), prev = E.project;
    if (E.finishEditing) { E.finishEditing(); }
    if (CS.Quiz && CS.Quiz.toastHide) { CS.Quiz.toastHide(); }
    E.project = JSON.parse(entry.json);
    if (CS.EdIdiomas) { CS.EdIdiomas.rebind(); }
    lastJson = entry.json; lastCur = entry.cur;
    E.cur = CS.clamp(entry.cur, 0, E.project.slides.length - 1);
    E.sel = null;
    dirty = true;
    if (CS.LayoutEditor) { CS.LayoutEditor.reset(); }
    $("ed-title").value = E.project.title;
    E.renderThumbs(true);
    E.go(E.cur);
    if (CS.App && CS.App.refreshViews) { CS.App.refreshViews(); }
    lastJson = snap();
    dirty = lastJson !== cleanJson;
    paint();
    if (!dirty && CS.App && CS.App.paintSaveState) { CS.App.paintSaveState(); }
    if (!CS.App || CS.App.view === "edit") { restoreFocus(f, prev, entry); }
  }
  Hs.replace = function (project, cur) {
    held.clear(); Hs.commit(); if (!E.project || lastJson == null) { return false; }
    undo.push({ json: lastJson, cur: E.cur, sel: E.sel || null }); if (undo.length > MAX) { undo.shift(); } redo = [];
    var j = JSON.stringify(project); trim(j.length); apply({ json: j, cur: cur || 0, sel: null });
    return true;
  };
  Hs.undo = function () {
    held.clear(); Hs.commit();
    if (!undo.length) { return false; }
    redo.push({ json: lastJson, cur: E.cur, sel: E.sel || null });
    apply(undo.pop());
    E.announce("Cambio deshecho.");
    return true;
  };
  Hs.redo = function () {
    held.clear(); Hs.commit();
    if (!redo.length) { return false; }
    undo.push({ json: lastJson, cur: E.cur, sel: E.sel || null });
    apply(redo.pop());
    E.announce("Cambio rehecho.");
    return true;
  };
  Hs.canUndo = function () { return undo.length > 0 || (lastJson != null && E.project && snap() !== lastJson); };

  document.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) { return; }
    var k = e.key.toLowerCase();
    if (k !== "z" && k !== "y") { return; }
    if (!E.project || $("editor").hidden || document.querySelector("dialog[open]")) { return; }
    e.preventDefault();
    if (k === "y" || (k === "z" && e.shiftKey)) { Hs.redo(); } else { Hs.undo(); }
  });
  CS.onReady = CS.onReady || [];
  CS.onReady.push(function () {
    var u = $("btn-undo"), r = $("btn-redo");
    if (u) { u.addEventListener("click", Hs.undo); }
    if (r) { r.addEventListener("click", Hs.redo); }
    paint();
  });
})();
