(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor;
  var Pz = CS.Piezas = {};
  Pz.COVER_D = [["full", "A toda imagen"], ["side", "Foto al lado"], ["theme", "Color del tema"], ["center", "Centrada"], ["band", "Banda lateral"], ["card", "Tarjeta sobre imagen"]];
  Pz.IX_D = [["grid", "Cuadraditos"], ["list", "Lista numerada"], ["cards", "Tarjetas con imagen"], ["steps", "Línea de pasos"], ["side", "Menú lateral"]];
  Pz.END_D = [["congrats", "Enhorabuena"], ["image", "Imagen de fondo"], ["minimal", "Minimalista"]];
  function inList(list, v) { return list.some(function (x) { return x[0] === v; }); }
  function nameOf(list, v) { var r = list.filter(function (x) { return x[0] === v; })[0]; return r ? r[1] : ""; }
  Pz.nameOf = nameOf;
  Pz.newCover = function () { return { id: CS.uid("s"), type: "cover", d: "full", kick: "", sub: "" }; };
  Pz.coverD = function (s) { return s && inList(Pz.COVER_D, s.d) ? s.d : "full"; };
  Pz.ixD = function (p) { return p && inList(Pz.IX_D, p.ixDesign) ? p.ixDesign : "grid"; };
  Pz.endD = function (s) { return s && (inList(Pz.END_D, s.d) || s.d === "free") ? s.d : "congrats"; };
  Pz.cleanCover = function (s) { return { id: CS.uid("s"), type: "cover", d: Pz.coverD(s), kick: CS.str(s.kick, 80), sub: CS.str(s.sub, 300) }; };

  Pz.dur = function (p) { var n = p && p.duration; return typeof n === "number" && n >= 1 && n <= 600 && Math.floor(n) === n ? n : 0; };
  Pz.parseDur = function (v) { var t = String(v == null ? "" : v).trim(); if (!t) { return 0; } if (!/^[0-9]{1,3}$/.test(t)) { return null; } var n = parseInt(t, 10); return n >= 1 && n <= 600 ? n : null; };
  Pz.durText = function (p) { var n = Pz.dur(p); if (!n) { return ""; } var hh = Math.floor(n / 60), mm = n % 60; return hh ? hh + " h" + (mm ? " " + mm + " min" : "") : mm + " min"; };

  function X() { return CS.Estructura; }
  function P() { return E.project; }
  function resIdx(p) { for (var i = p.slides.length - 1; i >= 0; i--) { if (p.slides[i].type === "result") { return i; } } return -1; }
  Pz.resIdx = resIdx;
  Pz.endEditable = function () { return true; };
  Pz.endOff = function (p) { var r = p.slides[resIdx(p)]; return !!r && Pz.endEditable(p) && r.hide === true; };
  Pz.endFree = function (p) { var r = p.slides[resIdx(p)]; return !!r && Pz.endEditable(p) && r.d === "free"; };
  Pz.endOut = function (p) { return Pz.endOff(p) || Pz.endFree(p); };
  Pz.coverOn = function (p) { var i = X().coverAt(p); return i >= 0 && p.slides[i].hide !== true; };
  Pz.ixOff = function (p) { var i = CS.Pretest.ixPos(p); return i >= 0 && p.slides[i].hide === true; };
  Pz.isPiece = function (p, i) {
    var s = p.slides[i];
    if (!s) { return false; }
    if (s.type === "cover" || i === X().coverAt(p)) { return true; }
    if (CS.Pretest.isIx(s)) { return true; }
    return s.type === "result" && Pz.endEditable(p);
  };
  Pz.pieceOf = function (p, i) {
    var s = p.slides[i];
    if (!s) { return null; }
    if (s.type === "cover" || i === X().coverAt(p)) { return "cover"; }
    if (CS.Pretest.isIx(s)) { return "ix"; }
    if (s.type === "result") { return "end"; }
    if (s.type === "ptintro" || s.type === "itin") { return "pt"; }
    if (s.type === "qintro") { return "fq"; }
    return null;
  };

  function apply(fn, msg, goTo, focusKey) {
    var p = P();
    CS.History.commit();
    var r = fn(p);
    CS.Quiz.norm(p);
    E.dirty = true; CS.History.commit();
    if (CS.Autosave) { CS.Autosave.changed(); }
    E.renderThumbs();
    var to = typeof goTo === "function" ? goTo(p, r) : goTo;
    E.go(CS.clamp(to == null ? E.cur : to, 0, p.slides.length - 1));
    if (msg) { E.announce(typeof msg === "function" ? msg(p, r) : msg); }
    if (focusKey && CS.Barra) { setTimeout(function () { CS.Barra.focusKey(focusKey); }, 0); }
  }
  Pz.apply = apply;
  function idxOf(p, s) { return p.slides.indexOf(s); }
  Pz.when = function (p) { return CS.Quiz.on(p) ? "al aprobar el cuestionario final" : p && p.nav === "seq" ? "al ver la última diapositiva" : "al ver todas las diapositivas"; };
  Pz.whenFree = function (p) { return CS.Quiz.on(p) ? "al aprobar el cuestionario final" : p && p.nav === "seq" ? "al verla" : "al ver todas las diapositivas"; };
  Pz.QE_OFF = "El LMS recibe la nota igual y el alumno ve en las preguntas del cuestionario si ha aprobado y su nota, con «Volver a intentarlo» si le quedan intentos.";
  Pz.QE_FREE = "La nota no se enseña (el LMS la recibe igual): el alumno ve en las preguntas del cuestionario si ha aprobado, con «Volver a intentarlo» si le quedan intentos.";
  Pz.viewAs = "pass";
  var T = {
    cover: ["La portada se muestra: el curso empieza con ella.", "Portada desactivada: el curso empieza directamente en la primera diapositiva. Ctrl+Z para deshacer."],
    ix: ["El índice se muestra detrás de la portada.", "Índice desactivado: el alumno no lo ve. Ctrl+Z para deshacer."],
    end: ["La pantalla final se muestra al terminar el curso.", null]
  };
  Pz.setShown = function (key, on) {
    var p = P(), i = key === "cover" ? X().coverAt(p) : key === "ix" ? CS.Pretest.ixPos(p) : resIdx(p);
    if (i < 0) { return; }
    if (key === "end" && !Pz.endEditable(p)) { E.toast(Pz.END_LOCK); return; }
    var s = p.slides[i];
    apply(function () { if (on) { delete s.hide; } else { s.hide = true; } }, key === "end" && !on ? "Pantalla final desactivada: el curso se da por completado " + Pz.when(p) + "." + (CS.Quiz.on(p) ? " " + Pz.QE_OFF : "") + " Ctrl+Z para deshacer." : T[key][on ? 0 : 1], function (q) { return idxOf(q, s); }, "pz-show");
  };
  Pz.END_LOCK = "Con cuestionario final, la pantalla final enseña la nota: no se puede quitar ni cambiar de diseño.";
  Pz.setQuiz = function (key, on) {
    var p = P();
    if (key === "pt") {
      apply(function (q) { CS.Pretest.setOn(q, on); }, on ? "Cuestionario inicial activado: se ha añadido " + CS.Pretest.where(p) + " con «Tu itinerario»." : "Cuestionario inicial desactivado. Sus preguntas pasan a ser de repaso y se quedan donde estaban. Ctrl+Z para deshacer.",
        function (q) { var z = CS.Pretest.zone(q); return on && z.a >= 0 ? z.a : Math.min(E.cur, q.slides.length - 1); }, on ? "pz-show" : null);
    } else {
      apply(function (q) { CS.Quiz.setMode(q, on ? "quiz" : "view"); }, on ? "El curso se completa al aprobar el cuestionario final. Se ha añadido al final la sección «Cuestionario final»." : "Cuestionario final desactivado: el curso se completa al ver todas las diapositivas. Sus preguntas pasan a ser de repaso. Ctrl+Z para deshacer.",
        function (q) { var z = CS.Quiz.zone(q); return on && z.a >= 0 ? z.a : Math.min(E.cur, q.slides.length - 1); }, on ? "pz-show" : null);
    }
    if (!on) { setTimeout(function () { var b = document.querySelector('#thumbs [data-pz="' + key + '"]'); if (b) { b.tabIndex = 0; b.focus(); } }, 0); }
  };
  Pz.activate = function (key) {
    var p = P();
    if (key === "cover") {
      apply(function (q) { q.slides.unshift(Pz.newCover()); }, "Portada añadida y activada (diseño «A toda imagen»). Elige otro diseño o «Lienzo libre». Ctrl+Z para deshacer.", function (q) { return X().coverAt(q); }, "pz-show");
    } else if (key === "ix") {
      apply(function (q) { CS.Pretest.setIndex(q, true, true); var j = CS.Pretest.ixPos(q); if (j >= 0) { delete q.slides[j].hide; } }, "Índice activado: va " + CS.Pretest.ixWhere(p) + " y se actualiza solo con las secciones.", function (q) { return CS.Pretest.ixPos(q); }, "pz-show");
    } else if (key === "pt" || key === "fq") { Pz.setQuiz(key, true); }
  };
  Pz.setCoverDesign = function (d) {
    var p = P(), i = X().coverAt(p), s = i >= 0 ? p.slides[i] : null;
    if (d === "free") {
      if (!s || s.type !== "cover") { return; }
      apply(function (q) { var k = q.slides.indexOf(s), n = CS.newContentSlide(); n.cover = true; if (s.hide) { n.hide = true; } q.slides.splice(k, 1, n); return n; }, "Portada en lienzo libre: empiezas con la diapositiva vacía y colocas lo que quieras. Ctrl+Z para deshacer.", function (q, n) { return idxOf(q, n); });
      return;
    }
    if (!inList(Pz.COVER_D, d)) { return; }
    if (s && s.type === "cover") {
      if (s.d === d) { return; }
      apply(function () { s.d = d; }, "Diseño de la portada: «" + nameOf(Pz.COVER_D, d) + "».", function (q) { return idxOf(q, s); });
      return;
    }
    apply(function (q) { var c = Pz.newCover(); c.d = d; if (s && s.hide) { c.hide = true; delete s.hide; } if (s) { delete s.cover; } q.slides.unshift(c); return c; },
      s ? "Diseño de la portada: «" + nameOf(Pz.COVER_D, d) + "». Tu portada de lienzo libre se queda en el curso como una diapositiva más. Ctrl+Z para deshacer." : "Diseño de la portada: «" + nameOf(Pz.COVER_D, d) + "».",
      function (q, c) { return idxOf(q, c); });
  };
  Pz.setIxDesign = function (d) {
    if (!inList(Pz.IX_D, d)) { return; }
    var p = P(); if (Pz.ixD(p) === d) { return; }
    apply(function (q) { if (d === "grid") { delete q.ixDesign; } else { q.ixDesign = d; } }, "Diseño del índice: «" + nameOf(Pz.IX_D, d) + "».");
  };
  Pz.setIxSeen = function (on) {
    apply(function (q) { if (on) { delete q.ixSeen; } else { q.ixSeen = false; } }, on ? "El índice marca las secciones ya vistas." : "El índice ya no marca las secciones vistas.", null, "pz-seen");
  };
  Pz.endFreeText = function (q) {
    var lg = q.lang, th = q.theme || {}, L = (window.CurioseaScorm && CurioseaScorm.labels && CurioseaScorm.labels[CS.cl(lg)]) || {};
    var exit = L.exit || (CS.ct("Salir del curso", lg));
    var title = CS.ct("Has llegado al final del curso", lg);
    var line = CS.ct("Puedes cerrar el curso con el botón ✕ «{x}».", lg).replace("{x}", function () { return exit; });
    var t = CS.newText(q, title + "\n" + line), H = 130;
    t.y = Math.round((q.size.h - H) / 2); t.h = H;
    t.style = CS.textStyle({ font: th.fontHead || "Manrope", size: 20, align: "center", valign: "middle", color: (CS.hexColor && CS.hexColor(th.text)) || "#141414" });
    t.textRt = [{ k: "p", r: [{ t: title, s: 40, b: true }] }, { k: "p", r: [{ t: line }] }];
    return t;
  };
  Pz.setEndDesign = function (d) {
    var p = P(), i = resIdx(p), r = p.slides[i];
    if (!r) { return; }
    if (!Pz.endEditable(p)) { E.toast(Pz.END_LOCK); return; }
    if (d !== "free" && !inList(Pz.END_D, d)) { return; }
    if (Pz.endD(r) === d) {
      if (d === "congrats" && CS.Quiz.on(p) && p.eqv !== 2) { apply(function (q) { q.eqv = 2; }, "Diseño de la pantalla final: «Enhorabuena», el nuevo, con el círculo de la nota. Ctrl+Z para deshacer.", function (q) { return resIdx(q); }, "end-congrats"); }
      return;
    }
    if (d === "free") {
      apply(function (q) {
        var qz = CS.Quiz.on(q), n = CS.newContentSlide(), at = qz ? CS.Quiz.zone(q).r : CS.Quiz.tailStart(q), prev = q.slides[at - 1];
        n.name = CS.ct("Pantalla final", q.lang);
        n.fin = true;
        n.elements.push(Pz.endFreeText(q)); if (q.theme && q.theme.bg && CS.hexColor && CS.hexColor(q.theme.bg)) { n.bg.color = CS.hexColor(q.theme.bg); }
        if (!qz && prev && prev.sec && !CS.Quiz.fixed(q, at - 1)) { n.sec = prev.sec; }
        q.slides.splice(at, 0, n); r.d = "free"; q.eqv = 2; return n;
      }, "Pantalla final en lienzo libre: se ha añadido al final una diapositiva «Pantalla final» con un texto que puedes cambiar o borrar. El curso se da por completado " + Pz.whenFree(p) + "." + (CS.Quiz.on(p) ? " " + Pz.QE_FREE : "") + " Ctrl+Z para deshacer.", function (q, n) { return idxOf(q, n); });
      return;
    }
    apply(function (q) { if (d === "congrats") { delete r.d; } else { r.d = d; } q.eqv = 2; q.slides.forEach(function (x) { delete x.fin; }); }, "Diseño de la pantalla final: «" + nameOf(Pz.END_D, d) + "»." + (Pz.endD(r) === "free" ? "" : ""), function (q) { return resIdx(q); }, "end-" + d);
  };

  function thumbArt(kind, d) {
    var a = h("span", { class: "pzt-art pzt-" + kind + "-" + d, "aria-hidden": "true" });
    var parts = { cover: { full: ["b1"], side: ["l1", "l2", "r"], theme: ["l1", "l2"], center: ["l1", "l2"], band: ["band"], card: ["card"], free: ["plus"] },
      ix: { grid: ["c", "c", "c", "c", "c", "c"], list: ["ln", "ln", "ln", "ln"], cards: ["cd", "cd", "cd", "cd"], steps: ["dt", "dt", "dt", "dt"], side: ["sd", "mn"] } }[kind][d] || [];
    parts.forEach(function (c) { a.appendChild(h("span", { class: "pzt-" + c })); });
    return a;
  }
  Pz.radios = function (o) {
    var g = h("div", { class: "pz-designs pz-" + o.kind, role: "radiogroup", "aria-label": o.label, id: o.id || null });
    o.items.forEach(function (it) {
      var on = it[0] === o.value;
      var b = h("button", { type: "button", role: "radio", class: "pz-dz" + (it[0] === "free" ? " free" : ""), "aria-checked": on ? "true" : "false", tabindex: on ? "0" : "-1", "data-v": it[0] }, [
        thumbArt(o.kind, it[0]), h("span", { class: "pz-dn", text: it[1] })]);
      b.addEventListener("click", function () { o.on(it[0]); });
      g.appendChild(b);
    });
    g.addEventListener("keydown", function (ev) {
      var bs = Array.prototype.slice.call(g.querySelectorAll("[role=radio]")), i = bs.indexOf(document.activeElement), n = -1;
      if (i < 0) { return; }
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { n = (i + 1) % bs.length; }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { n = (i - 1 + bs.length) % bs.length; }
      else if (ev.key === "Home") { n = 0; } else if (ev.key === "End") { n = bs.length - 1; }
      if (n < 0) { return; }
      ev.preventDefault();
      var v = bs[n].getAttribute("data-v");
      o.on(v);
      setTimeout(function () { var nb = document.querySelector("#" + (o.id || "x") + ' [data-v="' + v + '"]'); if (nb) { nb.focus(); } }, 0);
    });
    if (!o.items.some(function (it) { return it[0] === o.value; })) { var f = g.querySelector("[role=radio]"); if (f) { f.tabIndex = 0; } }
    return g;
  };

  function themeVars(el, p) {
    var acc = (p.theme && p.theme.primary) || p.accent || "#a8eb58";
    var on = CS.contrast ? (CS.contrast(acc, "#ffffff") >= 4.5 ? "#ffffff" : "#111827") : "#ffffff";
    var txt = acc, g = 0; while (CS.contrast && CS.contrast(txt, "#ffffff") < 4.5 && g++ < 20) { txt = CS.darken ? CS.darken(txt, 0.88) : "#3f470a"; }
    el.style.setProperty("--accent", acc); el.style.setProperty("--on-accent", on); el.style.setProperty("--accent-text", CS.contrast && CS.contrast(txt, "#ffffff") >= 4.5 ? txt : "#3f470a");
  }
  function imgUrl(ref) { return ref && ref.asset && CS.ImagePicker ? CS.ImagePicker.url(ref.asset) : ""; }
  Pz.coverPreview = function (s, p) {
    var d = Pz.coverD(s), url = imgUrl(s.img), withImg = !!url && d !== "theme" && d !== "center";
    var v = h("div", { class: "pzv cv cv-" + d + (withImg ? " cv-img" : " cv-noimg") + (s.hide ? " pz-dim" : ""), role: "img", "aria-label": "Vista previa de la portada, diseño «" + nameOf(Pz.COVER_D, d) + "»" + (s.hide ? " (desactivada)" : "") });
    themeVars(v, p);
    var th = p.theme || {}, ix = CS.ixColors && th.bg ? CS.ixColors(th.bg, th.primary || p.accent || "#a8eb58") : null;
    if (th.fontBody) { v.style.setProperty("--f-body", CS.fontStack(th.fontBody)); v.style.setProperty("--f-head", CS.fontStack(th.fontHead || th.fontBody)); }
    if (ix && ix.bg) { v.style.setProperty("--ix-bg", ix.bg); v.style.setProperty("--ix-acc", ix.acc); v.style.setProperty("--ix-sub", ix.sub || "#3f3e39"); }
    if (withImg) { var im = h("img", { class: "cvpic", alt: "", src: url }); if (s.img.fit === "contain") { im.classList.add("contain"); } var fo = s.img.focus || {}; im.style.objectPosition = Math.round((fo.x == null ? 0.5 : fo.x) * 100) + "% " + Math.round((fo.y == null ? 0.5 : fo.y) * 100) + "%"; var zz = CS.cellZoom(s.img); if (zz > 1) { im.style.transformOrigin = im.style.objectPosition; im.style.transform = "scale(" + zz + ")"; }  v.appendChild(h("span", { class: "cvmedia" }, [im])); }
    var kk = [String(s.kick || "").trim(), Pz.durText(p)].filter(Boolean).join(" · ");
    v.appendChild(h("span", { class: "cvbody", "aria-hidden": "true" }, [kk ? h("span", { class: "cvkick", translate: "no", text: kk }) : null,
      h("span", { class: "cvtitle", translate: "no", text: p.title || "" }), String(s.sub || "").trim() ? h("span", { class: "cvsub", translate: "no", text: s.sub }) : null,
      h("span", { class: "cvgo", text: CS.ct("Empezar el curso →", p.lang) })]));
    return v;
  };
  Pz.ixPreview = function (p) {
    var d = Pz.ixD(p), seen = p.ixSeen !== false, lg = p.lang, secs = (p.sections || []).slice(0, 3);
    if (!secs.length) { secs = [{ name: CS.ct("Sección 1", lg) }, { name: CS.ct("Sección 2", lg) }, { name: CS.ct("Sección 3", lg) }]; }
    var v = h("div", { class: "pzv ixv ixd-" + d + (Pz.ixOff(p) ? " pz-dim" : ""), role: "img", "aria-label": "Vista previa del índice, diseño «" + nameOf(Pz.IX_D, d) + "»" + (seen ? ", con lo ya visto marcado" : ", sin marcar lo ya visto") });
    themeVars(v, p);
    var head = h("span", { class: "ixv-h", "aria-hidden": "true" }, [h("span", { class: "ixv-k", text: CS.ct("ÍNDICE", lg) })]);
    var list = h("span", { class: "ixv-l", "aria-hidden": "true" });
    secs.forEach(function (x, k) {
      var st = k === 0 ? (seen ? "ok" : "pe") : k === 1 ? "cur" : "pe";
      list.appendChild(h("span", { class: "ixv-c " + st }, [h("span", { class: "ixv-n", text: (k < 9 ? "0" : "") + (k + 1) }), h("span", { class: "ixv-t", translate: "no", text: x.name }),
        h("span", { class: "ixv-s", text: st === "ok" ? (CS.ct("Visto ✓", lg)) : st === "cur" ? (CS.ct("Siguiente", lg)) : (CS.ct("Pendiente", lg)) })]));
    });
    v.appendChild(head); v.appendChild(list);
    return v;
  };
  Pz.endPreview = function (r, p) {
    var d = Pz.endD(r), lg = p.lang, url = imgUrl(r.endImg), off = Pz.endOff(p);
    var v = h("div", { class: "pzv endv end-" + d + (url && d === "image" ? " has-bg" : "") + (off ? " pz-dim" : ""), role: "img", "aria-label": "Vista previa de la pantalla final, diseño «" + nameOf(Pz.END_D, d) + "»" + (off ? " (desactivada)" : "") });
    themeVars(v, p);
    if (url && d === "image") { v.appendChild(h("span", { class: "endv-bg" }, [h("img", { alt: "", src: url })])); }
    else if (url && d === "congrats") { v.appendChild(h("span", { class: "endv-side" }, [h("img", { alt: "", src: url })])); }
    v.appendChild(h("span", { class: "endv-b", "aria-hidden": "true" }, [h("span", { class: "endv-ok", text: "✓" }),
      h("span", { class: "endv-t", translate: "no", text: String(r.endTitle || "").trim() || (CS.ct("Has llegado al final", lg)) }),
      h("span", { class: "endv-m", translate: "no", text: String(r.endMsg || "").trim() || (CS.ct("Has visto todas las páginas del curso. Pulsa «Terminar» para cerrar.", lg)) }),
      h("span", { class: "endv-go", text: CS.ct("Terminar", lg) })]));
    return v;
  };
  var lastId = null;
  Pz.top = function (card, s) {
    if (!s || s.id === lastId) { return; }
    lastId = s.id;
    setTimeout(function () { for (var e = card; e && e !== document.body; e = e.parentElement) { if (e.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) { e.scrollTop = 0; } } }, 0);
  };
  function warn(text, id) {
    return h("div", { class: "pz-warn", role: "status", id: id || null }, [h("span", { class: "pz-warn-i", "aria-hidden": "true", text: "⚠" }), h("span", { text: text })]);
  }
  Pz.warn = warn;

  Pz.coverEditor = function (card, s, ui) {
    var p = P(), d = Pz.coverD(s);
    card.classList.add("pz-card"); Pz.top(card, s);
    card.appendChild(h("p", { class: "eyebrow", text: s.hide ? "Portada · desactivada" : "Portada · activa" }));
    card.appendChild(h("h2", { class: "qh visually-hidden", text: "Portada" }));
    if (s.hide) { card.appendChild(warn("La portada está desactivada: el curso empieza directamente en la primera diapositiva. Actívala para dar la bienvenida al alumno.", "pz-cover-off")); }
    card.appendChild(Pz.radios({ kind: "cover", id: "pz-cover-d", label: "Diseño de la portada", value: d, items: Pz.COVER_D.concat([["free", "Lienzo libre"]]), on: function (v) { Pz.setCoverDesign(v); } }));
    card.appendChild(Pz.coverPreview(s, p));
    var flds = h("div", { class: "pz-fields" });
    var ti = h("input", { type: "text", maxlength: "200", required: "required" }); ti.value = p.title || "";
    ti.addEventListener("input", function () { p.title = ti.value.trim() || CS.dflt("course"); E.touch(); paintPrev(); });
    flds.appendChild(ui.field("Título del curso", ti, "cv-title"));
    var kk = h("input", { type: "text", maxlength: "80", placeholder: "Por ejemplo: Prevención de riesgos", "aria-describedby": "cv-kick-h" }); kk.value = s.kick || "";
    kk.addEventListener("input", function () { s.kick = kk.value; E.touch(); paintPrev(); });
    flds.appendChild(h("div", { class: "field" }, [h("label", { for: "cv-kick", text: "Antetítulo (opcional)" }), kk, h("p", { class: "hint", id: "cv-kick-h", text: Pz.dur(p) ? "Detrás va la duración del curso (" + Pz.durText(p) + "), que se cambia en «Curso» › General." : "La duración del curso solo sale si la escribes en «Curso» › General." })]));
    kk.id = "cv-kick";
    var sb = h("textarea", { rows: "2", maxlength: "300", placeholder: "Por ejemplo: lo básico para cuidarte cada día." }); sb.value = s.sub || "";
    sb.addEventListener("input", function () { s.sub = sb.value; E.touch(); paintPrev(); });
    flds.appendChild(ui.field("Subtítulo (opcional)", sb, "cv-sub"));
    card.appendChild(flds);
    var slot = CS.Img.slots(s)[0];
    var uses = d !== "theme" && d !== "center";
    var pk = CS.ImagePicker.field(slot, { adjust: true, onChange: function () { E.touch(); paintPrev(); } });
    var pw = h("div", { class: "pz-img" + (uses ? "" : " pz-img-off") }, [uses ? null : h("p", { class: "hint", text: "El diseño «" + nameOf(Pz.COVER_D, d) + "» no lleva imagen: si eliges una, se usa en los diseños que sí la llevan." }), pk]);
    pw.id = "cv-imgbox";
    card.appendChild(pw);
    function paintPrev() { var old = card.querySelector(".pzv"); if (old) { old.replaceWith(Pz.coverPreview(s, p)); } }
    if (ui.focusPendingSlot) { ui.focusPendingSlot(card); }
  };
  Pz.changeImage = function () {
    var box = $("cv-imgbox"); if (!box) { return; }
    var b = box.querySelector(".ip-pick, .ip-change, button");
    box.scrollIntoView({ block: "nearest" });
    if (b) { b.focus(); b.click(); }
  };
  Pz.ixEditorTop = function (card, s) {
    var p = P();
    if (!s || !s.fixed) { return; }
    card.classList.add("pz-card"); Pz.top(card, s);
    if (s.hide) { card.appendChild(warn("El índice está desactivado: el alumno pasa de la portada al curso sin verlo. Actívalo para que vea las secciones y su avance.", "pz-ix-off")); }
    var row = h("div", { class: "pz-ixrow" });
    row.appendChild(Pz.radios({ kind: "ix", id: "pz-ix-d", label: "Diseño del índice", value: Pz.ixD(p), items: Pz.IX_D, on: function (v) { Pz.setIxDesign(v); } }));
    row.appendChild(Pz.ixPreview(p));
    card.appendChild(row);
  };
  Pz.endEditorTop = function (card, r) {
    var p = P(), d = Pz.endD(r);
    card.classList.add("pz-card"); Pz.top(card, r);
    if (Pz.endOff(p)) { card.appendChild(warn("La pantalla final está desactivada: el curso se da por completado " + Pz.when(p) + ". Actívala para despedir al alumno con un mensaje.", "pz-end-off")); }
    if (d === "free") {
      var ff = -1; for (var i = p.slides.length - 2; i >= 0; i--) { if (p.slides[i].type === "content") { ff = i; break; } }
      card.appendChild(h("div", { class: "pz-free" }, [h("p", { text: "Pantalla final en «Lienzo libre»: la última diapositiva del curso hace de pantalla final y el curso se da por completado " + Pz.whenFree(p) + ". Esta pantalla no sale en el curso." }),
        ff >= 0 ? h("button", { type: "button", class: "btn ghost sm", text: "Ir a la última diapositiva", onclick: function () { E.go(ff); } }) : null]));
      return;
    }
    card.appendChild(Pz.endPreview(r, p));
  };
  Pz.setViewAs = function (v) {
    if (v !== "pass" && v !== "fail") { return; }
    Pz.viewAs = v; E.renderSlide(); if (CS.Barra) { CS.Barra.render(); setTimeout(function () { CS.Barra.focusKey("end-as-" + v); }, 0); }
    E.announce(v === "pass" ? "Vista: aprobado." : "Vista: suspenso.");
  };
  Pz.endQTitle = function (d, ok, lg) {
    var L = (window.CurioseaScorm && CurioseaScorm.labels && CurioseaScorm.labels[CS.cl(lg)]) || {};
    if (d === "image") { return ok ? (CS.ct("Has llegado al final", lg)) : (CS.ct("Casi lo tienes", lg)); }
    if (d === "minimal") { return ok ? (CS.ct("Curso completado", lg)) : (CS.ct("Cuestionario no superado", lg)); }
    return ok ? (L.passTitle || "") : (CS.ct("Esta vez no has aprobado", lg));
  };
  Pz.endPreviewQ = function (r, p) {
    var d = Pz.endD(r), lg = p.lang, ok = Pz.viewAs !== "fail", ps = p.passScore, sc = ok ? Math.ceil(Math.max(ps, 80) / 10) * 10 : Math.max(0, Math.floor(Math.min(ps - 10, 50) / 10) * 10);
    var img = imgUrl(ok ? (r.passImg || r.failImg) : (r.failImg || r.passImg)), off = Pz.endOff(p), dn = nameOf(Pz.END_D, d);
    var t = String((ok ? r.passTitle : r.failTitle) || "").trim() || Pz.endQTitle(d, ok, lg);
    var v = h("div", { class: "pzv endv endq end-" + d + (off ? " pz-dim" : ""), role: "img", "aria-label": "Vista previa de la pantalla final, diseño «" + dn + "», " + (ok ? "aprobado" : "suspenso") + " (nota de ejemplo: " + sc + " %)" + (off ? " (desactivada)" : "") });
    themeVars(v, p);
    if (img && d === "image") { v.appendChild(h("span", { class: "endv-bg" }, [h("img", { alt: "", src: img })])); }
    var st = ok ? (CS.ct("✓ Aprobado", lg)) : (CS.ct("✕ No aprobado todavía", lg));
    var line = (CS.ct("Tu nota: ", lg)) + sc + CS.pct(lg) + " · " + (CS.ct("necesitabas ", lg)) + ps + CS.pct(lg);
    var b = h("span", { class: "endv-b", "aria-hidden": "true" });
    if (d === "congrats" && p.eqv === 2) {
      b.appendChild(h("span", { class: "endq-ico " + (ok ? "ok" : "ko"), text: ok ? "✓" : "i" }));
      b.appendChild(h("span", { class: "endv-t", translate: "no", text: String((ok ? r.passTitle : r.failTitle) || "").trim() || (ok ? (CS.ct("¡Enhorabuena!", lg)) : (CS.ct("Te ha faltado poco", lg))) }));
      b.appendChild(h("span", { class: "endv-m", text: String((ok ? r.passMsg : r.failMsg) || "").trim() || (ok ? (CS.ct("Has terminado el curso y aprobado el cuestionario final.", lg)) : (CS.ct("Repasa el curso y vuelve a intentarlo.", lg))) }));
      var ring2 = h("span", { class: "endq-ring endq-ring-l " + (ok ? "ok" : "ko") }, [h("span", { class: "endq-rin", text: (sc / 10) + "/10" })]);
      ring2.style.setProperty("--eqp", sc + "%");
      b.appendChild(h("span", { class: "endq-note" }, [ring2, h("span", { class: "endq-tx" }, [h("b", { text: st }), h("span", { text: line })])]));
    } else if (d === "congrats") {
      b.appendChild(h("span", { class: "endq-badge " + (ok ? "ok" : "ko"), text: ok ? (CS.ct("✓ Cuestionario superado", lg)) : (CS.ct("Cuestionario no superado", lg)) }));
      b.appendChild(h("span", { class: "endv-t", translate: "no", text: t }));
      b.appendChild(h("span", { class: "endq-card" }, [h("span", { class: "endq-k", text: CS.ct("Tu nota", lg) }), h("span", { class: "endq-n", text: sc + CS.pct(lg) }), h("span", { class: "endv-m", text: (CS.ct("Nota mínima: ", lg)) + ps + CS.pct(lg) })]));
    } else {
      b.appendChild(h("span", { class: "endq-kick", text: d === "image" ? (CS.ct("Cuestionario final", lg)) : (CS.ct("Fin del curso", lg)) }));
      b.appendChild(h("span", { class: "endv-t", translate: "no", text: t }));
      if (d === "image") {
        var ring = h("span", { class: "endq-ring " + (ok ? "ok" : "ko") }, [h("span", { class: "endq-rin", text: (sc / 10) + "/10" })]);
        ring.style.setProperty("--eqp", sc + "%");
        b.appendChild(h("span", { class: "endq-note" }, [ring, h("span", { class: "endq-tx" }, [h("b", { text: st }), h("span", { text: line })])]));
      } else {
        b.appendChild(h("span", { class: "endq-figs " + (ok ? "ok" : "ko") }, [h("span", { class: "endq-fg you" }, [h("b", { text: sc + CS.pct(lg) }), h("span", { text: CS.ct("tu nota", lg) })]),
          h("span", { class: "endq-fg" }, [h("b", { text: ps + CS.pct(lg) }), h("span", { text: CS.ct("para aprobar", lg) })]), h("span", { class: "endq-st", text: ok ? st : (CS.ct("✕ No aprobado", lg)) })]));
      }
    }
    var go = h("span", { class: "endq-acts" });
    var nw = d !== "congrats" || p.eqv === 2;
    if (ok) { if (nw) { go.appendChild(h("span", { class: "endv-go", text: CS.ct("Terminar el curso", lg) })); } }
    else if (nw) { go.appendChild(h("span", { class: "endv-go", text: CS.ct("Repetir el cuestionario", lg) })); go.appendChild(h("span", { class: "endv-go endq-ghost", text: CS.ct("Volver a hacer el curso", lg) })); }
    else { go.appendChild(h("span", { class: "endv-go", text: CS.ct("Volver a intentarlo", lg) })); }
    if (go.firstChild) { b.appendChild(go); }
    v.appendChild(b);
    return v;
  };
  Pz.endEditorTopQ = function (card, r) {
    var p = P(), d = Pz.endD(r);
    card.classList.add("pz-card"); Pz.top(card, r);
    if (Pz.endOff(p)) { card.appendChild(warn("La pantalla final está desactivada: el curso se da por completado " + Pz.when(p) + ". " + Pz.QE_OFF + " Actívala para enseñar la nota con un diseño.", "pz-end-off")); }
    if (d === "free") {
      var z = CS.Quiz.zone(p), ff = z.e < z.r ? z.e : -1;
      card.appendChild(h("div", { class: "pz-free" }, [h("p", { text: "Pantalla final en «Lienzo libre»: la diapositiva «Pantalla final», detrás de las preguntas del cuestionario, hace de pantalla final. " + Pz.QE_FREE + " Esta pantalla de resultado no sale en el curso." }),
        ff >= 0 ? h("button", { type: "button", class: "btn ghost sm", text: "Ir a la diapositiva «Pantalla final»", onclick: function () { E.go(ff); } }) : null]));
      return;
    }
    if (d === "congrats" && p.eqv !== 2) { card.appendChild(h("p", { class: "pz-note", id: "pz-end-old", text: "Este curso usa la «Enhorabuena» de antes (sin el círculo de la nota ni «Volver a hacer el curso»), para que salga igual que cuando lo hiciste. Pulsa «Enhorabuena» en la barra para usar la nueva." })); }
    card.appendChild(Pz.endPreviewQ(r, p));
  };
  Pz.coverOffNote = "Portada desactivada: el curso empieza directamente en la siguiente diapositiva.";
})();
