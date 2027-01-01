(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor, App = CS.App;
  var X = CS.Estructura = {};
  var ed = $("editor");
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) { localStorage.removeItem(k); } else { localStorage.setItem(k, v); } } catch (e) {  } }
  function P() { return E.project; }

  var dEx = $("dlg-export"), btnEx = $("btn-export"), LS_EXP = "lienzoo-exportar";
  function expKind() { var r = dEx.querySelector("input[name=exp-kind]:checked"); return r ? r.value : "scorm"; }
  function paintOpts() { dEx.querySelectorAll(".exp-opt").forEach(function (l) { l.classList.toggle("sel", l.querySelector("input").checked); }); }
  App.openExport = function () {
    if (dEx.open) { var ps = dEx.getAttribute("data-paso"); if (ps === "listo" && App.expPaso) { App.expPaso("elegir"); ps = "elegir"; } if (ps === "elegir" && App.fillExport) { App.fillExport(); } return; }
    var k0 = lsGet(LS_EXP), k = k0 === "pdf" || k0 === "web" ? k0 : "scorm";
    $("exp-opt-" + k).checked = true; paintOpts();
    if (App.expPaso) { App.expPaso("elegir"); }
    if (App.fillExport) { App.fillExport(); }
    X.expCancel();
    dEx.showModal();
    $("exp-opt-" + k).focus();
  };
  X.expCancel = function () { $("exp-cancel").textContent = "Cancelar"; };
  btnEx.addEventListener("click", function () { App.openExport(); });
  function lsKind() { var k = expKind(); return k === "pdf" || k === "web" ? k : null; }
  dEx.addEventListener("change", function (e) { if (e.target.name === "exp-kind") { lsSet(LS_EXP, lsKind()); paintOpts(); if (App.expAvisos) { App.expAvisos(); } } });
  $("exp-go").addEventListener("click", function () {
    lsSet(LS_EXP, lsKind());
    if (App.expHasFix && App.expHasFix()) { App.expFirstFix(); return; }
    var k = expKind();
    if (k === "pdf") { App.exportPdf(true, true, true); } else if (k === "web") { App.exportWeb(true, true); } else { App.exportScorm(true, true); }
  });
  $("exp-x").addEventListener("click", function () { if (dEx.getAttribute("data-paso") === "preparando") { App.expStopNow(); return; } dEx.close(); });
  $("exp-cancel").addEventListener("click", function () { dEx.close(); });
  $("exp-stop").addEventListener("click", function () { App.expStopNow(); });
  $("exp-close").addEventListener("click", function () { dEx.close(); });
  $("exp-copia").addEventListener("click", function () { if (App.saveProject) { App.saveProject(); } });
  dEx.addEventListener("cancel", function (e) { if (dEx.getAttribute("data-paso") === "preparando") { e.preventDefault(); } });
  dEx.addEventListener("close", function () { var dn = $("exp-done"); if (dn) { dn.hidden = true; dn.textContent = ""; } });
  dEx.addEventListener("close", function () { if (!ed.hidden && document.contains(btnEx)) { var a = document.activeElement; if (!a || a === document.body || dEx.contains(a)) { btnEx.focus(); } } });

  var fold = $("btn-fold");
  lsSet("lienzoo-columna-plegada", null);
  function setFold(on) {
    ed.classList.toggle("slides-folded", on);
    fold.setAttribute("aria-expanded", on ? "false" : "true");
    var t = on ? "Desplegar el panel de diapositivas" : "Plegar el panel de diapositivas";
    fold.setAttribute("aria-label", t); fold.setAttribute("data-tip", t); fold.removeAttribute("title");
    window.dispatchEvent(new Event("resize"));
  }
  fold.addEventListener("click", function () { setFold(!ed.classList.contains("slides-folded")); });
  X.fold = setFold;

  var LS_PANEL = "lienzoo-panel", props = $("props"), optBtn = $("btn-opts");
  X.opener = null;
  X.propsOpen = function () { return ed.classList.contains("props-on"); };
  function setProps(on, focusBack) {
    if (X.propsOpen() === on) { return; }
    if (!on && CS.Capas) { CS.Capas.cierraPop(false); CS.Capas.close(); } if (!on && CS.Narracion) { CS.Narracion.close(); }
    ed.classList.toggle("props-on", on); document.body.classList.toggle("props-on", on);
    optBtn.setAttribute("aria-expanded", on ? "true" : "false");
    lsSet(LS_PANEL, on ? "abierto" : null);
    window.dispatchEvent(new Event("resize"));
    if (!on && focusBack) {
      var o = X.opener; X.opener = null;
      if (o && !document.contains(o) && o.getAttribute("data-k")) { o = document.querySelector('#toolbar [data-k="' + o.getAttribute("data-k") + '"], #minibar [data-k="' + o.getAttribute("data-k") + '"]'); }
      if (o && document.contains(o) && o.getClientRects().length && !o.disabled) { o.focus(); } else { optBtn.focus(); }
    }
  }
  X.setProps = setProps;
  X.openPanel = function (opener, to) {
    if (opener) { X.opener = opener; }
    setProps(true);
    var t = to || $("props-h");
    if (t === $("props-h")) { t.tabIndex = -1; }
    if (t) { t.focus(); if (t.scrollIntoView) { try { t.scrollIntoView({ block: "nearest" }); } catch (e) { t.scrollIntoView(false); } } }
  };
  optBtn.addEventListener("click", function () { if (X.propsOpen()) { setProps(false, false); X.opener = null; } else { X.openPanel(optBtn); } });
  $("props-close").addEventListener("click", function () { setProps(false, true); });
  props.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) { return; }
    var t = e.target;
    if (t.closest("textarea,select,[contenteditable=true],[role=menu],[role=listbox],.menu-pop,.rt-pop") || (t.tagName === "INPUT" && !/^(checkbox|radio|button|range|color)$/i.test(t.type))) { return; }
    e.preventDefault(); setProps(false, true);
  });
  function guard(n) {
    if (n.__lzGuard || n === props) { return; }
    n.__lzGuard = true;
    var f0 = n.focus;
    n.focus = function () { if (!X.propsOpen() && ed && !ed.hidden && props.contains(n)) { setProps(true); } return f0.apply(n, arguments); };
  }
  function guardAll(root) {
    if (root.nodeType !== 1) { return; }
    if (root.matches("button,input,select,textarea,a[href],[tabindex],[contenteditable],h2,h3,h4")) { guard(root); }
    root.querySelectorAll("button,input,select,textarea,a[href],[tabindex],[contenteditable],h2,h3,h4").forEach(guard);
  }
  guardAll(props);
  X.guardPanel = function () { guardAll(props); };
  if (window.MutationObserver) { new MutationObserver(function (recs) { recs.forEach(function (r) { r.addedNodes.forEach(guardAll); }); }).observe(props, { childList: true, subtree: true }); }
  if (lsGet(LS_PANEL) === "abierto") { ed.classList.add("props-on"); document.body.classList.add("props-on"); optBtn.setAttribute("aria-expanded", "true"); }

  var LS_CTL = "lienzoo-modo-accesible", ctl = $("pref-ctl"), root = document.documentElement;
  X.ctlOn = function () { return root.classList.contains("lz-ctl"); };
  X.fullBar = function () { return X.ctlOn() || !!(window.matchMedia && window.matchMedia("(pointer:coarse), (max-width:900px)").matches); };
  function setCtl(on) { root.classList.toggle("lz-ctl", on); if (ctl) { ctl.checked = on; } if (CS.Branches && CS.Branches.sync && E.project) { CS.Branches.sync(); } }
  setCtl(lsGet(LS_CTL) === "1");
  if (ctl) { ctl.addEventListener("change", function () { lsSet(LS_CTL, ctl.checked ? "1" : null); setCtl(ctl.checked); }); }

  X.canHideType = function (p, i) {
    var s = p.slides[i];
    if (CS.Piezas && CS.Piezas.isPiece(p, i)) { return true; }
    if (!s || (s.type !== "content" && s.type !== "layout")) { return false; }
    if (CS.isDec(s) || typeof s.br === "number") { return false; }
    if (CS.Quiz.fixed(p, i) || (CS.Pretest.isLead && CS.Pretest.isLead(p, i))) { return false; }
    if (CS.Sections && CS.Sections.groupOf && CS.Sections.groupOf(i)) { return false; }
    return true;
  };
  X.canHide = function (p, i) {
    var s = p.slides[i];
    X.why = "";
    if (s && s.hide === true) { return true; }
    if (!X.canHideType(p, i)) {
      X.why = s && (CS.isDec(s) || typeof s.br === "number") ? "Las decisiones y sus respuestas no se pueden ocultar." : "Solo se pueden ocultar las diapositivas de contenido (no las preguntas, los cuestionarios, el índice, su portada ni la pantalla final).";
      return false;
    }
    var vis = function (x, k) { return k !== i && x.hide !== true && (x.type === "content" || x.type === "layout") && !CS.isDec(x) && typeof x.br !== "number"; };
    if (s.sec && !p.slides.some(function (x, k) { return x.sec === s.sec && vis(x, k); })) { X.why = "Es la única diapositiva que se ve de su sección: una sección no puede quedarse vacía."; return false; }
    if (!p.slides.some(vis)) { X.why = "Es la única diapositiva de contenido que se ve: el curso no puede quedarse sin ninguna."; return false; }
    return true;
  };
  var hideBtn = $("s-hide");
  hideBtn.addEventListener("click", function () {
    var p = P(), i = E.cur, s = p && p.slides[i];
    if (!s) { return; }
    if (!X.canHide(p, i)) { E.toast(X.why); return; }
    CS.History.commit();
    if (s.hide === true) { delete s.hide; } else { s.hide = true; }
    E.dirty = true; CS.History.commit();
    if (CS.Autosave) { CS.Autosave.changed(); }
    E.renderThumbs(); E.go(i); hideBtn.focus();
    E.announce(s.hide ? "Diapositiva " + (i + 1) + " oculta: no sale en el curso. Ctrl+Z para deshacer." : "Diapositiva " + (i + 1) + " visible otra vez en el curso.");
  });

  E.onSlide = function () {
    var p = P(), i = E.cur, s = p && p.slides[i];
    if (!s) { return; }
    $("sl-h-n").textContent = E.place(i);
    var d = $("sl-h-d"); d.textContent = "";
    var nm = CS.slideName(s, i), auth = CS.slideName.author;
    function part(kids) { d.appendChild(h("span", { class: "sl-part" }, [h("span", { class: "sl-sep", "aria-hidden": "true", text: "·" })].concat(kids))); }
    if (s.type === "story") { part([h("span", { text: "Historia de Stories" })]); }
    else if (auth && nm) { part([h("span", { class: "sl-au", translate: "no", text: nm.length > 80 ? nm.slice(0, 80) + "…" : nm })]); }
    if (s.type === "layout") { part([h("span", { text: "Maqueta:" }), h("span", { class: "sl-lay", text: CS.layout(s.layout).name })]); }
    var off = s.hide === true && X.canHideType(p, i), pz = CS.Piezas && CS.Piezas.isPiece(p, i);
    if (off) { part([h("span", { class: "sl-off", text: pz ? (CS.Piezas.pieceOf(p, i) === "cover" ? "Desactivada: el curso empieza en la siguiente diapositiva" : "Desactivada: no sale en el curso") : "Oculta: no sale en el curso" })]); }
    ed.classList.toggle("slide-off", off);
    var can = X.canHide(p, i);
    hideBtn.setAttribute("aria-pressed", s.hide === true ? "true" : "false");
    if (can) { hideBtn.removeAttribute("aria-disabled"); } else { hideBtn.setAttribute("aria-disabled", "true"); }
    var tip = s.hide === true ? "Diapositiva oculta: no sale en el curso. Pulsa para que vuelva a salir" : can ? "Ocultar la diapositiva: no sale en el curso" : "No se puede ocultar: " + X.why;
    hideBtn.setAttribute("data-tip", tip); hideBtn.removeAttribute("title");
    var dt = s.hide === true ? "Diapositiva oculta" : "Ocultar la diapositiva";
    hideBtn.setAttribute("aria-label", dt);
    if (!can) { hideBtn.setAttribute("aria-describedby", "ay-tip"); } else { hideBtn.removeAttribute("aria-describedby"); }
  };

  var UI_EN = /^en/.test(document.documentElement.lang || "");
  var PIECES = {
    cover: { n: "Portada", on: "Activa", off: "Inactiva", en: "Cover" },
    ix: { n: "Índice", on: "Activo", off: "Inactivo" },
    pt: { n: "Cuestionario inicial", on: "Activo", off: "Inactivo" },
    fq: { n: "Cuestionario final", on: "Activo", off: "Inactivo" },
    end: { n: "Pantalla final", on: "Activa", off: "Inactiva" }
  };
  X.coverAt = function (p) {
    if (!p.slides.length) { return -1; }
    if (p.slides[0].type === "cover" || p.slides[0].cover === true) { return 0; }
    if (CS.Pretest.ixPos(p) === 1) { return 0; }
    if (CS.Pretest.on(p) && CS.Pretest.zone(p).a === 1 && p.ptAfterCover) { return 0; }
    var s0 = p.slides[0];
    if (CS.Pretest.ixPos(p) < 0 && !(CS.Pretest.on(p) && CS.Pretest.zone(p).a >= 0 && CS.Pretest.zone(p).a <= 1) && s0.type !== "result" && !s0.sec && CS.Pretest.isCover(s0) && p.slides.length > 1) { return 0; }
    return -1;
  };
  function pzName(d) { return d.en && UI_EN ? h("span", { class: "pz-n", translate: "no", text: d.en }) : h("span", { class: "pz-n", text: d.n }); }
  function badge(txt, on) { return h("span", { class: "pz-badge" + (on ? " on" : ""), "aria-hidden": "true", text: txt }); }
  function offPiece(key) {
    var d = PIECES[key];
    var b = h("button", { type: "button", class: "pz-off", role: "treeitem", "aria-level": "1", tabindex: "-1", "data-pz": key, "aria-label": d.n + ", " + d.off.toLowerCase(), "aria-describedby": "pz-help-" + key }, [
      pzName(d), badge(d.off, false)]);
    b.addEventListener("click", function () { activate(key, b); });
    b.addEventListener("keydown", function (e) { if (CS.Branches) { CS.Branches.treeKey(e, b); } });
    return b;
  }
  function activate(key) { if (CS.Piezas) { CS.Piezas.activate(key); } }
  function helpers() {
    if ($("pz-help-cover")) { return; }
    var box = h("div", { class: "visually-hidden", id: "pz-helps" }, [
      h("span", { id: "pz-help-cover", text: "Pulsa para añadir la portada." }),
      h("span", { id: "pz-help-ix", text: "Pulsa para activarlo." }),
      h("span", { id: "pz-help-pt", text: "Pulsa para activarlo." }),
      h("span", { id: "pz-help-fq", text: "Pulsa para activarlo." })]);
    $("slides-col").appendChild(box);
  }
  function markPiece(li, key, off) {
    var d = PIECES[key], b = li.querySelector(".thumb"), st = off ? d.off : d.on;
    li.classList.add("pz", "pz-" + key);
    li.classList.toggle("pz-dim", !!off);
    if (!b) { return; }
    var nm = pzName(d); nm.setAttribute("aria-hidden", "true"); b.insertBefore(nm, b.firstChild);
    b.appendChild(badge(st, !off));
    b.setAttribute("aria-label", d.n + ", " + st.toLowerCase() + ". " + b.getAttribute("aria-label"));
  }
  function markGroup(key) {
    var t = document.querySelector('#thumbs .grp-tog[data-sec="@' + key + '"]');
    if (!t) { return; }
    t.closest(".sechead").classList.add("pz-grp");
    t.appendChild(badge(PIECES[key].on, true));
    t.setAttribute("aria-label", t.getAttribute("aria-label") + ", " + PIECES[key].on.toLowerCase());
  }
  function has(lab, vis) { var T = window.CuriI18n && window.CuriI18n.t ? window.CuriI18n.t : function (x) { return x; }; var l = String(lab).toLowerCase(); return l.indexOf(String(vis).toLowerCase()) >= 0 || l.indexOf(String(T(vis)).toLowerCase()) >= 0 || String(T(lab)).toLowerCase().indexOf(String(T(vis)).toLowerCase()) >= 0; }
  E.afterThumbs = function () {
    var p = P(), ol = $("thumbs"), lis = ol.children;
    if (!p || !lis.length) { return; }
    helpers();
    var cover = X.coverAt(p), ix = CS.Pretest.ixPos(p), ptOn = CS.Pretest.on(p) && CS.Pretest.zone(p).a >= 0, fqOn = CS.Quiz.on(p), last = p.slides.length - 1;
    Array.prototype.forEach.call(lis, function (li, i) {
      var s = p.slides[i], b = li.querySelector(".thumb");
      if (!b || !s) { return; }
      var nm = CS.slideName(s, i), au = CS.slideName.author;
      if (li.classList.contains("br-in")) {
        var bl = "ABCD".charAt(s.br), show = au && nm && !new RegExp("^(Respuesta|Answer) " + bl + "$", "i").test(nm.trim());
        if (show) {
          b.appendChild(h("span", { class: "tname tname-br", "aria-hidden": "true", translate: "no", text: nm }));
          b.title = "Diapositiva " + (li.getAttribute("data-full") || "") + ": " + CS.au(nm);
          b.setAttribute("aria-label", (b.getAttribute("aria-label") || "").replace(/^(Diapositiva [^,]+, rama [A-D], \d+ de \d+)/, function (m0) { return m0 + ": " + CS.au(nm); }));
        }
        return;
      }
      b.appendChild(h("span", { class: "tname", "aria-hidden": "true", translate: au ? "no" : null, text: nm.length > 120 ? nm.slice(0, 120) + "…" : nm }));
      var lab0 = b.getAttribute("aria-label") || "", vis0 = nm.length > 120 ? nm.slice(0, 120) : nm;
      if (au) { b.setAttribute("aria-label", lab0 + ". " + CS.au(vis0)); }
      else if (!has(lab0, vis0)) { b.setAttribute("aria-label", lab0 + ". " + vis0); }
      if (s.hide === true && X.canHideType(p, i) && !(CS.Piezas && CS.Piezas.isPiece(p, i))) {
        li.classList.add("t-off");
        b.querySelector(".tmini").appendChild(h("span", { class: "toff", "aria-hidden": "true", text: "Oculta" }));
        b.setAttribute("aria-label", b.getAttribute("aria-label") + ", oculta (no sale en el curso)");
      }
    });
    if (!$("row-hint")) { $("slides-col").appendChild(h("p", { id: "row-hint", class: "visually-hidden", text: "Alt + flechas: subir o bajar. «Más acciones» o Mayús + F10: subir, bajar, mover a…, duplicar, ocultar o borrar." })); }
    ol.querySelectorAll("li:not(.pz) > .thumb").forEach(function (b) { var d = b.getAttribute("aria-describedby") || ""; if (d.indexOf("row-hint") < 0) { b.setAttribute("aria-describedby", (d + " row-hint").trim()); } });
    var secs = p.sections || [];
    ol.querySelectorAll(".sec-tog:not(.grp-tog)").forEach(function (t) {
      var k = secs.findIndex(function (x) { return x.id === t.getAttribute("data-sec"); });
      if (k >= 0) { t.insertBefore(h("span", { class: "sec-num", "aria-hidden": "true" }, [h("span", { text: "Sección " + (k + 1) }), " · "]), t.querySelector(".sec-name")); }
    });
    if (cover >= 0) { markPiece(lis[cover], "cover", p.slides[cover].hide === true); }
    if (ix >= 0) { markPiece(lis[ix], "ix", p.slides[ix].hide === true); }
    if (ptOn) { markGroup("pt"); }
    if (fqOn) { markGroup("fq"); }
    if (p.slides[last] && p.slides[last].type === "result") { markPiece(lis[last], "end", !!(CS.Piezas && CS.Piezas.endOff(p))); lis[last].classList.remove("sec-hidden"); }
    var top = [];
    if (cover < 0) { top.push(["cover", 0]); }
    var afterCover = cover >= 0 ? cover + 1 : 0;
    if (ix < 0) { top.push(["ix", afterCover]); }
    if (!ptOn) { top.push(["pt", ix >= 0 ? ix + 1 : afterCover]); }
    var byLi = {};
    top.forEach(function (t) { var k = Math.min(t[1], last); (byLi[k] = byLi[k] || []).push(t[0]); });
    if (!fqOn) { (byLi[last] = byLi[last] || []).push("fq"); }
    Object.keys(byLi).forEach(function (k) {
      var li = lis[+k], first = li.firstChild, box = h("div", { class: "pz-offs" + (+k === last && !fqOn ? " bottom" : "") }, byLi[k].map(offPiece));
      li.insertBefore(box, first);
      li.classList.remove("sec-hidden");
    });
  };

  var touchT = 0;
  document.addEventListener("pointerup", function (e) {
    if (e.pointerType !== "touch") { return; }
    var b = e.target.closest && e.target.closest("#editor button[data-tip], #editor button[title]");
    if (!b || !CS.Help || !CS.Help.tip) { return; }
    clearTimeout(touchT);
    var k = b.getAttribute("data-k");
    setTimeout(function () {
      if (!document.contains(b) && k) { b = document.querySelector('#toolbar [data-k="' + k + '"], #minibar [data-k="' + k + '"]') || b; }
      if (document.contains(b) && !document.querySelector("dialog[open]")) { CS.Help.tip(b); touchT = setTimeout(function () { CS.Help.tipHide(); }, 2500); } }, 60);
  });
})();
