(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor, B = CS.Branches;
  var M = CS.Mover = {};
  function P() { return E.project; }
  function commit() { E.dirty = true; CS.History.commit(); }
  function nm(i, n) { var r = CS.slideName(P().slides[i], i), a = CS.slideName.author; r = B.short(r, n || 40); return a ? CS.au(r) : r; }
  function secName(id) { var x = id && CS.Sections ? CS.Sections.byId(id) : null; return x ? CS.au(x.name) : ""; }
  function hasPre(p) { return !!(CS.Pretest && CS.Pretest.on(p)); }
  M.head = function (p) { return CS.Pretest ? CS.Pretest.headEnd(p) : 0; };
  M.tail = function (p) { return CS.Quiz.tailStart(p); };

  M.kind = function (i) {
    var p = P(), s = p.slides[i];
    if (!s) { return { k: "none" }; }
    if (CS.Quiz.fixed(p, i) || (CS.Pretest && CS.Pretest.isLead && CS.Pretest.isLead(p, i))) { return { k: "fixed", a: i, z: i }; }
    if (s.fin === true && CS.Quiz.on(p) && CS.Quiz.zone(p).e === i) { return { k: "fixed", a: i, z: i }; }
    if (CS.Pretest && CS.Pretest.isPre(p, i)) { var pz = CS.Pretest.zone(p); return { k: "pre", a: i, z: i, lo: pz.a + 1, hi: pz.z - 1 }; }
    if (CS.Quiz.inQuiz(p, i)) { var qz = CS.Quiz.zone(p); return { k: "quiz", a: i, z: i, lo: qz.a + 1, hi: qz.e - 1 }; }
    var x = B.map(p)[i];
    if (x.role === "branch") { var b = x.g.br[x.o]; return { k: "branch", a: i, z: i, g: x.g, o: x.o, lo: b.a, hi: b.z }; }
    if (x.role === "decision") { return { k: "decision", a: x.g.d, z: x.g.end, g: x.g }; }
    return { k: "slide", a: i, z: i };
  };
  M.canUp = function (i) {
    var u = M.kind(i), p = P();
    if (u.k === "fixed" || u.k === "none") { return false; }
    if (u.lo != null) { return i > u.lo; }
    return u.a > M.head(p);
  };
  M.canDown = function (i) {
    var u = M.kind(i), p = P();
    if (u.k === "fixed" || u.k === "none") { return false; }
    if (u.hi != null) { return i < u.hi; }
    return u.z + 1 < M.tail(p);
  };

  var toast = null, toastT = 0;
  M.say = function (msg) {
    E.announce(msg);
    var col = document.querySelector(".ed-slides");
    if (!col) { return; }
    if (!toast || !col.contains(toast)) { toast = h("p", { class: "mv-toast", id: "mv-toast", "aria-hidden": "true" }); col.appendChild(toast); }
    toast.textContent = msg; toast.classList.add("on");
    var sc = document.getElementById("thscroll");
    if (sc && sc.getClientRects().length && getComputedStyle(sc).overflowY !== "visible") {
      var th0 = Math.round(toast.offsetHeight) + 16;
      if (isFinite(th0) && th0 > 0 && th0 < 400) { sc.style.setProperty("padding-bottom", th0 + "px"); }
      var cur = sc.querySelector("li .thumb[aria-current=true]"), li = cur && cur.closest("li");
      if (li) { var tt = toast.getBoundingClientRect().top - 8, lb = li.getBoundingClientRect().bottom; if (lb > tt) { sc.scrollTop += Math.ceil(lb - tt); } }
    }
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove("on"); if (sc) { sc.style.removeProperty("padding-bottom"); } }, 5000);
  };
  function prevOut(m, i) { var k = i - 1; if (k < 0) { return -1; } return m[k].role === "branch" ? m[k].g.d : k; }
  M.where = function (i) {
    var p = P(), m = B.map(p), x = m[i], s = p.slides[i];
    if (!x) { return ""; }
    if (x.role === "branch") {
      var b = x.g.br[x.o];
      return "Movida dentro de la respuesta " + B.letter(x.o) + ": ahora es la " + (i - b.a + 1) + " de " + (b.z - b.a + 1) + ". Ctrl+Z para deshacer.";
    }
    var tot = m.length ? m[m.length - 1].num : 0, k = prevOut(m, i), sec = s.sec, he = M.head(p);
    var at = k < 0 ? "al principio del curso" : k < he ? "al principio del curso, después " + (hasPre(p) ? "del cuestionario inicial" : "del índice") :
      "después de " + (m[k].role === "decision" ? "la decisión «" + nm(k) + "» y sus respuestas" : "«" + nm(k) + "»");
    var tailS = sec ? ", en la sección «" + secName(sec) + "»" : "";
    if (CS.isDec(s)) { return "Decisión movida con sus respuestas: ahora es la diapositiva " + x.num + " de " + tot + ", " + at + tailS + ". Ctrl+Z para deshacer."; }
    return "Diapositiva movida: ahora es la " + x.num + " de " + tot + ", " + at + tailS + ". Ctrl+Z para deshacer.";
  };

  M.step = function (i, dir, ctx) {
    var u = M.kind(i), p = P();
    if (u.k === "fixed") { CS.Quiz.guardMove(i, i + dir, function () {}); return; }
    if (u.k === "pre" || u.k === "quiz") {
      var j = i + dir, inPre = u.k === "pre";
      if (j < u.lo || j > u.hi) {
        M.say((dir < 0 ? "Ya es la primera" : "Ya es la última") + " pregunta " + (inPre ? "del cuestionario inicial" : "del cuestionario final") + ". Para sacarla, usa «Mover a…».");
      } else {
        CS.History.commit();
        var t = p.slides[i]; p.slides[i] = p.slides[j]; p.slides[j] = t;
        E.cur = j; E.sel = null; commit(); E.renderThumbs(); E.go(j);
        M.say("Pregunta movida dentro " + (inPre ? "del cuestionario inicial" : "del cuestionario final") + ": ahora es la " + (j - u.lo + 1) + " de " + (u.hi - u.lo + 1) + ". Ctrl+Z para deshacer.");
      }
    } else {
      E.moveSlide(i, dir, ctx === "thumb");
    }
    if (ctx !== "thumb") { B.refocus(ctx, dir < 0 ? "up" : "down"); }
  };
  M.place = function (i, ins, sec, ctx) {
    var p = P(), u = M.kind(i), a = u.a, len = u.z - u.a + 1;
    if (u.k !== "slide" && u.k !== "decision") { return; }
    if (ins >= a && ins <= u.z + 1 && (sec || null) === (p.slides[a].sec || null)) { M.say(u.k === "decision" ? "La decisión ya está ahí." : "La diapositiva ya está ahí."); B.refocus(ctx, "to"); return; }
    CS.History.commit();
    var part = p.slides.splice(a, len);
    if (ins > a) { ins -= len; }
    ins = Math.max(M.head(p), Math.min(ins, M.tail(p)));
    part.forEach(function (x) { if (sec) { x.sec = sec; } else { delete x.sec; } });
    Array.prototype.splice.apply(p.slides, [ins, 0].concat(part));
    if (CS.Sections) { CS.Sections.norm(); }
    var at = p.slides.indexOf(part[0]);
    E.cur = at; E.sel = null; commit(); E.renderThumbs(); E.go(at);
    M.say(M.where(at));
    if (ctx === "thumb") { E.focusThumb(at); } else { B.refocus(ctx, "to"); }
  };
  function firstSec(p) { var s = p.slides[M.head(p)]; return s ? s.sec : null; }
  M.toStart = function (i, ctx) { var p = P(); M.place(i, M.head(p), firstSec(p), ctx); };
  M.toSection = function (i, id, ctx) { var r = CS.Sections.range(id); if (r[0] >= 0) { M.place(i, r[0], id, ctx); } };
  M.after = function (i, k, ctx) {
    var p = P(), m = B.map(p);
    M.place(i, (m[k].role === "decision" ? m[k].g.end : k) + 1, p.slides[k].sec, ctx);
  };
  M.toBranch = function (i, o, ctx) {
    var u = M.kind(i);
    if (u.k !== "branch") { return; }
    var b = u.g.br[o];
    if (u.hi - u.lo + 1 <= 1) { M.say("Es la única diapositiva de la respuesta " + B.letter(u.o) + ": añade otra antes de moverla."); B.refocus(ctx, "to"); return; }
    if (b.z - b.a + 1 >= B.MAX_SLIDES) { M.say("No cabe: la respuesta " + B.letter(o) + " ya tiene " + B.MAX_SLIDES + " diapositivas, el máximo. " + B.MSG_SOFT); B.refocus(ctx, "to"); return; }
    B.doMove(i, { d: u.g.d, o: o }, ctx);
  };
  M.outOfBranch = function (i, ctx) {
    var u = M.kind(i);
    if (u.k !== "branch") { return; }
    if (u.hi - u.lo + 1 <= 1) { M.say("Es la única diapositiva de la respuesta " + B.letter(u.o) + ": cada respuesta necesita al menos una. Añade otra antes de sacarla."); B.refocus(ctx, "to"); return; }
    B.doMove(i, { out: true }, ctx);
  };

  M.barLabel = function (i) {
    var p = P(), u = M.kind(i), m = B.map(p), x = m[i];
    if (u.k === "fixed") { return "«" + nm(i) + "» es fija: no se puede mover"; }
    if (u.k === "decision") { return "Mover la decisión " + x.num + " con sus respuestas"; }
    if (u.k === "branch") { return "Mover la diapositiva " + (i - u.lo + 1) + " de la respuesta " + B.letter(u.o) + " (dentro de su rama)"; }
    if (u.k === "pre") { return "Mover la pregunta " + (i - u.lo + 1) + " del cuestionario inicial"; }
    if (u.k === "quiz") { return "Mover la pregunta " + (i - u.lo + 1) + " del cuestionario final"; }
    return "Mover la diapositiva " + x.num;
  };
  function what(u) { return u.k === "decision" ? "la decisión con sus respuestas" : u.k === "branch" ? "dentro de la respuesta " + B.letter(u.o) : u.k === "pre" ? "dentro del cuestionario inicial" : u.k === "quiz" ? "dentro del cuestionario final" : "la diapositiva"; }

  M.barButtons = function (i, ctx) {
    var u = M.kind(i), w = what(u), fixed = u.k === "fixed";
    var up = h("button", { type: "button", class: "dmb", "data-act": "up", "aria-keyshortcuts": "Alt+ArrowUp", title: fixed ? "No se puede mover" : "Subir " + w + " (Alt + ↑)" }, [h("span", { "aria-hidden": "true", text: "↑ " }), h("span", { class: "dmw", text: "Subir" })]);
    var dn = h("button", { type: "button", class: "dmb", "data-act": "down", "aria-keyshortcuts": "Alt+ArrowDown", title: fixed ? "No se puede mover" : "Bajar " + w + " (Alt + ↓)" }, [h("span", { "aria-hidden": "true", text: "↓ " }), h("span", { class: "dmw", text: "Bajar" })]);
    var to = h("button", { type: "button", class: "dmb dmto", "data-act": "to", "aria-haspopup": "menu", "aria-expanded": "false", title: fixed ? "No se puede mover" : u.k === "branch" ? "Mover a otra rama o sacarla de la respuesta" : u.k === "pre" ? "Sacar del cuestionario inicial" : u.k === "quiz" ? "Sacar del cuestionario final" : "Colocar en otro sitio del curso" }, ["Mover a…"]);
    function off(b, x) { if (x) { b.setAttribute("aria-disabled", "true"); } }
    off(up, !M.canUp(i)); off(dn, !M.canDown(i)); to.disabled = fixed;
    up.addEventListener("click", function () { M.step(E.cur, -1, ctx); });
    dn.addEventListener("click", function () { M.step(E.cur, 1, ctx); });
    to.addEventListener("click", function () { if (isOpenFor(to)) { close(true); } else { M.openMenu(E.cur, to, ctx); } });
    return [up, h("span", { class: "dmsep", "aria-hidden": "true", text: "·" }), dn, h("span", { class: "dmsep", "aria-hidden": "true", text: "·" }), to];
  };
  M.barKeys = function (bar, ctx) {
    bar.addEventListener("keydown", function (e) {
      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); M.step(E.cur, e.key === "ArrowUp" ? -1 : 1, ctx); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); E.focusThumb(E.cur); }
    });
  };

  var pop = null, sub = null, ret = null, subFrom = null;
  function isOpenFor(a) { return !!pop && ret === a; }
  function enabled(root) { return Array.prototype.slice.call(root.querySelectorAll("[role=menuitem]:not([disabled])")); }
  function closeSub(focusParent) {
    if (!sub) { return; }
    sub.remove(); sub = null;
    if (subFrom) { subFrom.setAttribute("aria-expanded", "false"); if (focusParent && document.contains(subFrom)) { subFrom.focus(); } }
    subFrom = null;
  }
  function close(focusBack) {
    closeSub(false);
    if (pop) { pop.remove(); pop = null; }
    document.removeEventListener("pointerdown", outside, true);
    var r = ret; ret = null;
    if (r && r.hasAttribute("data-title")) { r.setAttribute("title", r.getAttribute("data-title")); r.removeAttribute("data-title"); }
    if (r) { r.setAttribute("aria-expanded", "false"); if (focusBack && document.contains(r)) { r.focus(); } }
  }
  M.close = close;
  M.isOpen = function () { return !!pop; };
  function outside(e) {
    var t = e.target;
    if ((pop && pop.contains(t)) || (sub && sub.contains(t)) || (ret && (ret === t || ret.contains(t)))) { return; }
    close(false);
  }
  function place(el, x, y, alt) {
    document.body.appendChild(el);
    var w = el.offsetWidth, hh = el.offsetHeight;
    if (x + w > window.innerWidth - 8 && alt != null) { x = alt - w; }
    el.style.left = Math.round(Math.max(8, Math.min(x, window.innerWidth - w - 8))) + "px";
    el.style.top = Math.round(Math.max(8, Math.min(y, window.innerHeight - hh - 8))) + "px";
  }
  function navKeys(el, isSub) {
    el.addEventListener("keydown", function (e) {
      var l = enabled(el), k = l.indexOf(document.activeElement), a = document.activeElement;
      if (e.key === "ArrowDown") { e.preventDefault(); if (l.length) { l[(k + 1) % l.length].focus(); } }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (l.length) { l[(k - 1 + l.length) % l.length].focus(); } }
      else if (e.key === "Home") { e.preventDefault(); if (l.length) { l[0].focus(); } }
      else if (e.key === "End") { e.preventDefault(); if (l.length) { l[l.length - 1].focus(); } }
      else if (e.key === "ArrowRight" && !isSub && a && a.getAttribute("aria-haspopup")) { e.preventDefault(); a.click(); }
      else if ((e.key === "ArrowLeft" || e.key === "Escape") && isSub) { e.preventDefault(); e.stopPropagation(); closeSub(true); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "Tab") { e.preventDefault(); close(true); }
      else if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { close(false); }
    });
  }
  function build(el, items, isSub) {
    items.forEach(function (it) {
      if (!it) { return; }
      if (it.sep) { el.appendChild(h("div", { class: "msep", role: "separator" })); return; }
      if (it.note) { return; }
      if (it.group) {
        var g = h("div", { role: "group", "aria-label": it.group, class: "mvgrp" }, [h("div", { class: "mvh", "aria-hidden": "true", text: it.group })]);
        build(g, it.items, isSub); el.appendChild(g); return;
      }
      var b = h("button", { type: "button", role: "menuitem", class: "mvi" + (it.sub ? " mvsub" : "") + (it.here ? " here" : ""), disabled: it.disabled ? "disabled" : null,
        "aria-label": it.full && it.full !== it.label ? it.full : null, "aria-haspopup": it.sub ? "menu" : null, "aria-expanded": it.sub ? "false" : null }, [h("span", { text: it.label })]);
      if (it.sub) {
        var open = function (focus) {
          if (subFrom === b && sub) { if (focus) { var f0 = enabled(sub)[0]; if (f0) { f0.focus(); } } return; }
          closeSub(false);
          sub = h("div", { class: "menu-pop ctxmenu mvmenu mvsubmenu", role: "menu", "aria-label": it.sub.label });
          if (it.sub.head) { sub.appendChild(h("div", { class: "mvh", "aria-hidden": "true", text: it.sub.head })); }
          build(sub, it.sub.items, true); navKeys(sub, true);
          var pr = el.closest(".mvmenu").getBoundingClientRect(), br = b.getBoundingClientRect();
          place(sub, pr.right + 6, br.top - 6, pr.left - 6);
          subFrom = b; b.setAttribute("aria-expanded", "true");
          if (focus) { var f = enabled(sub)[0]; if (f) { f.focus(); } }
        };
        b.addEventListener("click", function () { open(true); });
        b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { open(false); } });
      } else {
        if (!isSub) { b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { closeSub(false); } }); }
        b.addEventListener("click", function () { close(false); it.on(); });
      }
      el.appendChild(b);
    });
  }
  M.menu = function (items, anchor, label, note) {
    if (CS.closeContextMenu) { CS.closeContextMenu(false); }
    close(false);
    ret = anchor;
    if (anchor.getAttribute("aria-haspopup")) { anchor.setAttribute("aria-expanded", "true"); }
    if (anchor.hasAttribute("title")) { anchor.setAttribute("data-title", anchor.getAttribute("title")); anchor.removeAttribute("title"); }
    pop = h("div", { class: "menu-pop ctxmenu mvmenu", role: "menu", "aria-label": label });
    build(pop, items, false);
    if (note) { var nid = "mv-note"; pop.appendChild(h("div", { class: "msep", role: "separator" })); pop.appendChild(h("p", { class: "mvnote", id: nid, role: "none", text: note })); pop.setAttribute("aria-describedby", nid); }
    navKeys(pop, false);
    pop.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest("[role=menuitem][disabled]")) { e.preventDefault(); } });
    var r = anchor.getBoundingClientRect();
    place(pop, r.left, r.bottom + 4, null);
    setTimeout(function () { document.addEventListener("pointerdown", outside, true); }, 0);
    var f = enabled(pop)[0]; if (f) { f.focus(); }
  };

  function fixedItems(p) {
    var out = [];
    if (CS.Quiz.on(p)) { out.push({ label: "Cuestionario final (fijo)", disabled: true, on: function () {} }); }
    else { out.push({ label: "«" + nm(p.slides.length - 1, 26) + "» (fija)", disabled: true, on: function () {} }); }
    return out;
  }
  function afterItems(i, ctx) {
    var p = P(), m = B.map(p), u = M.kind(i), he = M.head(p), ts = M.tail(p), out = [], grp = null, gsec = undefined;
    var before = prevOut(m, u.a), mySec = p.slides[u.a].sec || null, secs = CS.Sections && CS.Sections.has();
    if (hasPre(p)) { out.push({ label: "Cuestionario inicial (fija)", disabled: true, on: function () {} }); }
    for (var k = he; k < ts; k++) {
      var x = m[k], s = p.slides[k];
      if (x.role === "branch") { continue; }
      if (k >= u.a && k <= u.z) { if (x.role === "decision") { k = x.g.end; } continue; }
      (function (k, s, x) {
        var here = k === before && (s.sec || null) === mySec;
        var tail = here ? " (aquí está)" : "", base = x.num + " · " + (CS.isDec(s) ? "Decisión (con sus respuestas)" : nm(k, 34)) + tail;
        var it = { label: base, full: CS.isDec(s) ? x.num + " · Decisión «" + CS.slideNameUI(s, k) + "» (con sus respuestas)" + tail : x.num + " · " + CS.slideNameUI(s, k) + tail, disabled: here, here: here, on: function () { M.after(i, k, ctx); } };
        if (secs && (s.sec || null) !== gsec) { gsec = s.sec || null; grp = { group: secName(s.sec) || "Sin sección", items: [] }; out.push(grp); }
        (secs && grp ? grp.items : out).push(it);
      })(k, s, x);
      if (x.role === "decision") { k = x.g.end; }
    }
    return out.concat(fixedItems(p));
  }
  function branchItems(i, ctx) {
    var p = P(), u = M.kind(i), d = p.slides[u.g.d], out = [];
    CS.decOf(d).options.forEach(function (o, k) {
      var b = u.g.br[k], here = k === u.o, full = !here && b.z - b.a + 1 >= B.MAX_SLIDES;
      var t = o.text && o.text.trim() ? o.text.trim() : "", def = "Opción " + B.letter(k) + " (sin texto)";
      var sfx = here ? " (aquí está)" : full ? " (llena)" : "";
      out.push({ label: B.letter(k) + " · " + (t ? CS.au(B.short(t, 22)) : def) + sfx, full: B.letter(k) + " · " + (t ? CS.au(t) : def) + sfx, disabled: here, here: here, on: function () { M.toBranch(i, k, ctx); } });
    });
    return out;
  }
  M.openMenu = function (i, anchor, ctx) {
    var p = P(), u = M.kind(i), m = B.map(p);
    if (u.k === "fixed" || u.k === "none") { return; }
    if (u.k === "branch") {
      M.menu([
        { label: "Mover a la rama…", sub: { label: "A la rama…", head: "A la rama…", items: branchItems(i, ctx) } },
        { label: "Sacar de la respuesta", on: function () { M.outOfBranch(i, ctx); } }
      ], anchor, "Mover la diapositiva de la respuesta " + B.letter(u.o), "Sube y baja solo dentro de la rama " + B.letter(u.o));
      return;
    }
    if (u.k === "pre" || u.k === "quiz") {
      var pre = u.k === "pre";
      M.menu([{ label: pre ? "Sacar del cuestionario inicial" : "Sacar del cuestionario final", on: function () { if (pre) { CS.Pretest.moveOut(i); } else { CS.Quiz.moveOut(i); } } }],
        anchor, "Mover la pregunta", "Sube y baja solo dentro " + (pre ? "del cuestionario inicial" : "del cuestionario final"));
      return;
    }
    var he = M.head(p), items = [
      { label: "Colocar después de…", sub: { label: "Después de…", head: "Después de…", items: afterItems(i, ctx) } },
      { label: "Al principio del curso" + (u.a === he ? " (aquí está)" : ""), disabled: u.a === he, here: u.a === he, on: function () { M.toStart(i, ctx); } }
    ];
    if (CS.Sections && CS.Sections.has()) {
      var g = { group: "O en una sección", items: [] }, mySec = p.slides[u.a].sec || null;
      CS.Sections.list().forEach(function (sec) {
        var r = CS.Sections.range(sec.id); if (r[0] < 0) { return; }
        var here = r[0] === u.a && mySec === sec.id;
        var sx = here ? " (aquí está)" : "";
        g.items.push({ label: "Al principio de «" + CS.au(B.short(sec.name, 26)) + "»" + sx, full: "Al principio de «" + CS.au(sec.name) + "»" + sx, disabled: here, here: here, on: function () { M.toSection(i, sec.id, ctx); } });
      });
      items.push({ sep: true }, g);
      g.items = g.items.concat(fixedItems(p));
    } else { items.push({ sep: true }); items = items.concat(fixedItems(p)); }
    M.menu(items, anchor, u.k === "decision" ? "Mover la decisión " + m[i].num + " con sus respuestas" : "Mover la diapositiva " + m[i].num);
  };
})();
