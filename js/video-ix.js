(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor;
  var VX = CS.VideoIx = { pt: null };
  var MAXP = 60, MAXO = 6;
  var cur = null, seenPass = false, url = null, urlKey = null, vid = null, panel = null, thumbsFor = null, card = null;

  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); var hh = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return (hh ? hh + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s; }
  function parseT(v) {
    var m = String(v || "").trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d))?$|^(\d+(?:[.,]\d)?)$/);
    if (!m) { return null; }
    if (m[5] != null) { return parseFloat(m[5].replace(",", ".")); }
    return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[4] ? +m[4] / 10 : 0);
  }
  function str(v, n) { return typeof v === "string" ? v.slice(0, n) : ""; }
  function idOk(v) { return typeof v === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : CS.uid("x"); }
  VX.fmt = fmt;
  VX.cleanDur = function (v) { var n = Number(v); return isFinite(n) && n > 0 && n < 86400 ? Math.round(n * 10) / 10 : null; };

  VX.clean = function (a) {
    if (!Array.isArray(a)) { return null; }
    var out = [], ids = {};
    a.slice(0, MAXP).forEach(function (p) {
      if (!p || typeof p !== "object" || ["q", "i", "c"].indexOf(p.k) < 0) { return; }
      var t = Number(p.t);
      if (!isFinite(t) || t < 0 || t > 86400) { return; }
      var id = idOk(p.id); if (ids[id]) { id = CS.uid("x"); } ids[id] = 1;
      var o = { id: id, t: Math.round(t * 10) / 10, k: p.k };
      if (p.k === "q") {
        var one = false;
        o.q = str(p.q, 600); o.ok = str(p.ok, 600); o.ko = str(p.ko, 600); o.rw = p.rw === 0 ? 0 : 1;
        o.o = (Array.isArray(p.o) ? p.o : []).slice(0, MAXO).filter(function (x) { return x && typeof x === "object"; }).map(function (x) { var c = x.c === true && !one; if (c) { one = true; } return { id: idOk(x.id), x: str(x.x, 300), c: c }; });
        while (o.o.length < 2) { o.o.push({ id: CS.uid("o"), x: "", c: false }); }
      } else {
        o.ti = str(p.ti, 200); if (p.k === "i") { o.b = str(p.b, 1500); }
      }
      out.push(o);
    });
    out.sort(function (x, y) { return x.t - y.t; });
    return out.length ? out : null;
  };
  function filled(p) {
    if (p.k === "q") { return !!String(p.q || "").trim() && p.o.filter(function (o) { return String(o.x || "").trim(); }).length >= 2 && p.o.some(function (o) { return o.c && String(o.x || "").trim(); }); }
    return !!String(p.ti || "").trim() || (p.k === "i" && !!String(p.b || "").trim());
  }
  VX.forEngine = function (e) {
    if (!e || e.source !== "file" || !Array.isArray(e.vx)) { return null; }
    var out = e.vx.filter(function (p) { return p.k === "c" || filled(p); }).slice().sort(
      function (a, b) { return a.t - b.t; }).map(function (p) {
      if (p.k === "q") { return { id: p.id, t: p.t, k: "q", q: p.q.trim(), o: p.o.filter(function (o) { return String(o.x || "").trim(); }).map(function (o) { return { x: o.x.trim(), c: o.c ? 1 : 0 }; }), ok: String(p.ok || "").trim(), ko: String(p.ko || "").trim(), rw: p.rw === 0 ? 0 : 1 }; }
      var r = { id: p.id, t: p.t, k: p.k, ti: String(p.ti || "").trim() }; if (p.k === "i" && String(p.b || "").trim()) { r.b = p.b.trim(); } return r;
    });
    return out.length ? out : null;
  };
  VX.lines = function (e, lang) {
    var L = function (t) { return CS.ct(t, lang); };
    var nc = 0;
    return (VX.forEngine(e) || []).map(function (p) {
      if (p.k === "c") { nc++; }
      if (p.k === "q") { return fmt(p.t) + " · " + L("Pregunta") + ": " + p.q + " (" + p.o.map(function (o) { return o.x; }).join(" / ") + ")"; }
      if (p.k === "i") { return fmt(p.t) + " · " + L("Dato") + ": " + [p.ti, p.b].filter(Boolean).join(". "); }
      return fmt(p.t) + " · " + (p.ti ? L("Capítulo") + ": " + p.ti : p.t < 0.5 ? L("Inicio") : L("Capítulo") + " " + nc);
    });
  };
  VX.issues = function (e) {
    if (!e || !Array.isArray(e.vx) || !e.vx.length) { return []; }
    var out = [];
    if (e.source !== "file") { out.push("las preguntas, datos y capítulos solo funcionan con vídeos subidos (no con YouTube o Vimeo): no se exportan."); return out; }
    var d = typeof e.vxDur === "number" && e.vxDur > 0 ? e.vxDur : 0, past = d ? e.vx.filter(function (p) { return p.t > d + 0.05; }) : [];
    if (past.length) { out.push((past.length === 1 ? "1 punto del vídeo queda" : past.length + " puntos del vídeo quedan") + " después del final (" + fmt(d) + "): el alumno no llegará a " + (past.length === 1 ? "él" : "ellos") + "."); }
    e.vx.forEach(function (p) {
      if (p.k === "q" && !filled(p)) { out.push("la pregunta del vídeo en " + fmt(p.t) + " necesita el enunciado, al menos dos respuestas y la correcta marcada."); }
      if (p.k !== "q" && !filled(p)) { out.push((p.k === "i" ? "el dato" : "el capítulo") + " del vídeo en " + fmt(p.t) + " está vacío."); }
    });
    return out;
  };

  VX.warnings = function (proj) {
    var out = [];
    (proj && proj.slides || []).forEach(function (s, i) {
      (s.cells || []).concat(s.elements || []).forEach(function (e) { if (e && e.kind === "video") { VX.issues(e).forEach(function (x) { out.push({ slide: i, text: x }); }); } });
    });
    return out;
  };

  function touch() { E.dirty = true; if (E.touch) { E.touch(); } }
  function list(e) { if (!Array.isArray(e.vx)) { e.vx = []; } return e.vx; }
  function sortPts(e) { list(e).sort(function (a, b) { return a.t - b.t; }); }
  function ptOf(e) { return e && Array.isArray(e.vx) && VX.pt ? e.vx.filter(function (p) { return p.id === VX.pt; })[0] || null : null; }
  function dur() { return vid && isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0; }
  function kindName(k) { return k === "q" ? "Pregunta" : k === "i" ? "Dato" : "Capítulo"; }
  function usable(e) { return e && e.kind === "video" && e.source === "file" && e.media && CS.media.has(e.media); }

  VX.props = function (box, e) {
    seenPass = true; cur = e;
    var p = usable(e) ? ptOf(e) : null;
    if (!p) { VX.pt = null; return false; }
    var U = E.ui, kids = [];
    var back = h("button", { type: "button", class: "pback", id: "vx-back" }, [h("span", { "aria-hidden": "true", text: "‹" }), document.createTextNode(" Vídeo")]);
    back.addEventListener("click", function () { VX.pt = null; E.renderProps(); var f = $("vx-tl-list") || $("p-vtitle"); if (f) { f.focus(); } });
    box.appendChild(back);
    box.appendChild(h("h3", { class: "ptitle", text: p.k === "q" ? "Pregunta en el vídeo" : p.k === "i" ? "Dato en el vídeo" : "Capítulo del vídeo" }));
    var ti = h("input", { type: "text", class: "vx-tin", inputmode: "decimal", "aria-describedby": "vx-t-h" });
    ti.value = fmt(p.t);
    function setT(t) { var d = dur(); p.t = Math.round(Math.max(0, d ? Math.min(d, t) : t) * 10) / 10; ti.value = fmt(p.t); sortPts(e); touch(); VX.paint(); }
    ti.addEventListener("change", function () { var t = parseT(ti.value); if (t == null) { ti.value = fmt(p.t); return; } setT(t); });
    var minus = h("button", { type: "button", class: "btn ghost sm vx-sq", "aria-label": "Un segundo antes", text: "−" }), plus = h("button", { type: "button", class: "btn ghost sm vx-sq", "aria-label": "Un segundo después", text: "+" });
    minus.addEventListener("click", function () { setT(p.t - 1); }); plus.addEventListener("click", function () { setT(p.t + 1); });
    var use = h("button", { type: "button", class: "btn ghost sm", id: "vx-use", text: "Usar " + fmt(vid ? vid.currentTime : 0) });
    use.addEventListener("click", function () { if (vid) { setT(vid.currentTime); } });
    kids.push(h("div", { class: "field" }, [h("label", { for: "vx-t", text: "Momento" }), h("div", { class: "vx-trow" }, [minus, ti, plus, use]), h("p", { class: "hint", id: "vx-t-h", text: "Minutos y segundos, por ejemplo 0:52. «Usar» pone el momento de la línea de tiempo." })]));
    ti.id = "vx-t";
    box.appendChild(U.section(null, kids));
    if (p.k === "q") {
      var q = h("input", { type: "text", maxlength: "600" }); q.value = p.q || "";
      q.addEventListener("input", function () { p.q = q.value; touch(); VX.paint(); });
      var ok = [U.field("Pregunta", q, "vx-q")];
      var rows = h("div", { class: "field vx-ops", role: "group", "aria-labelledby": "vx-ops-h" });
      var name = "vx-c-" + p.id;
      p.o.forEach(function (o, j) {
        var r = h("input", { type: "radio", name: name, id: "vx-oc-" + j, "aria-label": "Respuesta correcta: respuesta " + (j + 1) }); r.checked = !!o.c;
        r.addEventListener("change", function () { p.o.forEach(function (x) { x.c = x === o; }); touch(); });
        var tx = h("input", { type: "text", maxlength: "300", id: "vx-ot-" + j, "aria-label": "Respuesta " + (j + 1) }); tx.value = o.x || "";
        tx.addEventListener("input", function () { o.x = tx.value; touch(); });
        var del = p.o.length > 2 ? h("button", { type: "button", class: "btn ghost sm vx-sq", "aria-label": "Quitar la respuesta " + (j + 1), text: "×" }) : null;
        if (del) { del.addEventListener("click", function () { var wasC = o.c; p.o.splice(j, 1); if (wasC && p.o[0]) { p.o[0].c = true; } touch(); E.renderProps(); var f = $("vx-ot-" + Math.max(0, j - 1)); if (f) { f.focus(); } }); }
        rows.appendChild(h("div", { class: "vx-orow" }, [r, tx, del]));
      });
      ok.push(h("p", { class: "flabel", id: "vx-ops-h", text: "Respuestas · marca la correcta" }));
      ok.push(rows);
      if (p.o.length < MAXO) {
        var add = h("button", { type: "button", class: "btn ghost sm", id: "vx-oadd", text: "+ Respuesta" });
        add.addEventListener("click", function () { p.o.push({ id: CS.uid("o"), x: "", c: false }); touch(); E.renderProps(); var f = $("vx-ot-" + (p.o.length - 1)); if (f) { f.focus(); } });
        ok.push(add);
      }
      box.appendChild(U.section(null, ok));
      var fo = h("input", { type: "text", maxlength: "600", placeholder: "Por ejemplo: Ahí ves si está abierta o resuelta." }); fo.value = p.ok || "";
      fo.addEventListener("input", function () { p.ok = fo.value; touch(); });
      var fk = h("input", { type: "text", maxlength: "600", placeholder: "Si lo dejas vacío: «Se explica entre 0:24 y 0:52.»" }); fk.value = p.ko || "";
      fk.addEventListener("input", function () { p.ko = fk.value; touch(); });
      box.appendChild(U.section(null, [U.field("Si acierta", fo, "vx-fok"), U.field("Si falla", fk, "vx-fko"),
        U.checkField("Si falla: «Volver a ver» o «Continuar»", p.rw !== 0, function (v) { p.rw = v ? 1 : 0; }, "vx-rw"),
        h("p", { class: "hint", text: "«Volver a ver» lleva al alumno a lo más cercano que haya antes: un capítulo, una pregunta o un dato. No se le dice cuál es la correcta. Es de práctica: no cuenta para la nota." })]));
    } else {
      var t1 = h("input", { type: "text", maxlength: "200" }); t1.value = p.ti || "";
      t1.addEventListener("input", function () { p.ti = t1.value; touch(); VX.paint(); });
      var k2 = [U.field(p.k === "i" ? "Título" : "Nombre del capítulo", t1, "vx-ti")];
      if (p.k === "i") {
        var b = h("textarea", { rows: "4", maxlength: "1500" }); b.value = p.b || "";
        b.addEventListener("input", function () { p.b = b.value; touch(); });
        k2.push(U.field("Texto", b, "vx-tb"));
        k2.push(h("p", { class: "hint", text: "El vídeo se para aquí y enseña el dato hasta que el alumno pulsa «Continuar»." }));
      } else {
        k2.push(h("p", { class: "hint", text: "El capítulo empieza aquí. El alumno los ve en el menú de capítulos del reproductor y salta de uno a otro." }));
      }
      box.appendChild(U.section(null, k2));
    }
    var rm = h("button", { type: "button", class: "btn ghost sm danger", id: "vx-del", text: p.k === "q" ? "Quitar la pregunta" : p.k === "i" ? "Quitar el dato" : "Quitar el capítulo" });
    rm.addEventListener("click", function () { removePt(e, p); });
    box.appendChild(h("div", { class: "pactions" }, [rm]));
    return true;
  };
  function removePt(e, p) {
    var i = e.vx.indexOf(p); if (i < 0) { return; }
    e.vx.splice(i, 1); if (!e.vx.length) { delete e.vx; }
    VX.pt = null; touch(); E.renderProps();
    if (E.announce) { E.announce((p.k === "q" ? "Pregunta quitada" : p.k === "i" ? "Dato quitado" : "Capítulo quitado") + " · " + fmt(p.t)); }
    var m = document.querySelector("#vx-tl .vx-tm"); (m || $("vx-tl-sl") || document.body).focus();
  }
  VX.videoSection = function (box, e) {
    seenPass = true; cur = e;
    var U = E.ui, k = [];
    if (e.source !== "file") {
      k.push(h("p", { class: "hint", text: "Las preguntas, los datos y los capítulos dentro del vídeo solo funcionan con vídeos subidos (no con YouTube o Vimeo)." }));
      if (Array.isArray(e.vx) && e.vx.length) {
        k.push(h("p", { class: "hint warn-hint", text: "Este vídeo tiene puntos que no se exportan." }));
        var rmAll = h("button", { type: "button", class: "btn ghost sm danger", id: "vx-rm-all", text: "Quitar los puntos" });
        rmAll.addEventListener("click", function () { var n = e.vx.length; delete e.vx; touch(); E.renderProps(); if (E.announce) { E.announce(n === 1 ? "1 punto quitado" : n + " puntos quitados"); } var f = $("p-vchange") || $("p-vtitle"); if (f) { f.focus(); } });
        k.push(h("div", { class: "pactions" }, [rmAll]));
      }
      box.appendChild(U.section("Vídeo interactivo", k));
      return;
    }
    if (!usable(e)) { return; }
    var pts = list(e), nq = pts.filter(function (p) { return p.k !== "c"; }).length, nc = pts.filter(function (p) { return p.k === "c"; }).length;
    if (!pts.length) { delete e.vx; }
    k.push(h("p", { class: "hint", text: "Para el vídeo con una pregunta o un dato, o divídelo en capítulos: mueve la línea de la línea de tiempo (debajo de la diapositiva) al momento y pulsa «+ Pregunta aquí», «+ Dato aquí» o «+ Capítulo aquí». Las preguntas son de práctica: no cuentan para la nota." }));
    var dd = typeof e.vxDur === "number" ? e.vxDur : 0, past = dd ? pts.filter(function (p) { return p.t > dd + 0.05; }) : [];
    if (past.length) {
      k.push(h("p", { class: "hint warn-hint", id: "vx-past", text: (past.length === 1 ? "1 punto queda" : past.length + " puntos quedan") + " después del final del vídeo (" + fmt(dd) + ")." }));
      var rp = h("button", { type: "button", class: "btn ghost sm danger", id: "vx-rm-past", text: "Quitar los puntos después del final" });
      rp.addEventListener("click", function () { e.vx = e.vx.filter(function (p) { return p.t <= dd + 0.05; }); if (!e.vx.length) { delete e.vx; } touch(); E.renderProps(); var f = $("vx-tl-list") || $("p-vtitle"); if (f) { f.focus(); } });
      k.push(h("div", { class: "pactions" }, [rp]));
    }
    if (pts.length) {
      k.push(h("p", { class: "kv" }, [h("span", { text: "Puntos" }), h("b", { text: (nq === 1 ? "1 pausa" : nq + " pausas") + " · " + (nc === 1 ? "1 capítulo" : nc + " capítulos") })]));
      var ul = h("ul", { class: "vx-plist", id: "vx-tl-list", "aria-label": "Puntos del vídeo" });
      pts.forEach(function (p) {
        var b = h("button", { type: "button", class: "vx-pli" }, [glyph(p.k), h("span", { text: fmt(p.t) + " · " + kindName(p.k) + ": " + CS.au((p.k === "q" ? p.q : p.ti) || "") })]);
        b.addEventListener("click", function () { select(p); });
        ul.appendChild(h("li", null, [b]));
      });
      k.push(ul);
    }
    box.appendChild(U.section("Vídeo interactivo", k));
  };
  function glyph(k) { return h("span", { class: "vx-g" + (k === "i" ? " i" : k === "c" ? " c" : ""), "aria-hidden": "true", text: k === "i" ? "i" : k === "c" ? "" : "?" }); }
  function select(p) {
    VX.pt = p ? p.id : null;
    if (p && vid) { try { vid.currentTime = p.t; } catch (x) {  } }
    E.renderProps();
    var f = p ? (p.k === "q" ? $("vx-q") : $("vx-ti")) : null; if (f) { f.focus(); }
  }

  function ensurePanel() {
    if (panel) { return panel; }
    var wrap = $("stage-wrap"), st = $("stage");
    if (!wrap || !st) { return null; }
    panel = h("section", { class: "vx-tl", id: "vx-tl", "aria-label": "Línea de tiempo del vídeo", hidden: true });
    st.parentNode.insertBefore(panel, st.nextSibling);
    return panel;
  }
  function srcFor(e) {
    var m = CS.media.get(e.media);
    if (!m) { return null; }
    if (urlKey !== e.media) { if (url) { URL.revokeObjectURL(url); } url = URL.createObjectURL(m.blob); urlKey = e.media; thumbsFor = null; }
    return url;
  }
  function hide() {
    if (panel && !panel.hidden) { panel.hidden = true; if (vid) { vid.pause(); } if (E.refitStage) { E.refitStage(); } }
    if (vid && vid.parentNode) { vid.parentNode.removeChild(vid); }
    if (card && card.parentNode) { card.parentNode.removeChild(card); }
  }
  function build(e) {
    var pn = ensurePanel(); if (!pn) { return; }
    var wasHidden = pn.hidden, focusId = document.activeElement && pn.contains(document.activeElement) ? document.activeElement.getAttribute("data-f") : null;
    pn.textContent = "";
    if (!vid) {
      vid = h("video", { class: "vx-prev", preload: "metadata", playsinline: "", muted: "", "aria-hidden": "true", tabindex: "-1" });
      vid.muted = true;
      vid.addEventListener("loadedmetadata", function () {
        var d0 = VX.cleanDur(vid.duration);
        if (cur && d0 && cur.vxDur !== d0 && cur.media === urlKey) { var had = typeof cur.vxDur === "number"; cur.vxDur = d0; if (had) { E.dirty = true; } if (cur.vx && cur.vx.some(function (p) { return p.t > d0 + 0.05; })) { E.renderProps(); return; } }
        VX.paint(); thumbs();
      });
      vid.addEventListener("timeupdate", function () { VX.paintHead(); });
      vid.addEventListener("play", VX.paintHead); vid.addEventListener("pause", VX.paintHead);
    }
    var src = srcFor(e);
    if (vid.getAttribute("src") !== src) { vid.setAttribute("src", src); }
    var st = $("stage"); if (vid.parentNode !== st) { st.insertBefore(vid, $("overlay")); }
    var play = h("button", { type: "button", class: "vx-play", id: "vx-tl-play", "data-f": "play", "aria-label": "Reproducir" }, [svgPlay()]);
    play.addEventListener("click", function () { if (vid.paused) { vid.play().catch(function () {}); } else { vid.pause(); } });
    var tm = h("span", { class: "vx-tlt", id: "vx-tl-time", text: "0:00 / 0:00" });
    var adds = h("div", { class: "vx-adds" }, [["q", "+ Pregunta aquí"], ["i", "+ Dato aquí"], ["c", "+ Capítulo aquí"]].map(function (x) {
      var b = h("button", { type: "button", class: "btn ghost sm vx-add", id: "vx-add-" + x[0], "data-f": "add-" + x[0] }, [x[0] === "c" ? null : glyph(x[0]), document.createTextNode(" " + x[1])]);
      b.addEventListener("click", function () { addPt(e, x[0]); });
      return b;
    }));
    pn.appendChild(h("div", { class: "vx-tlrow" }, [play, tm, adds]));
    var body = h("div", { class: "vx-tlb" });
    var ruler = h("div", { class: "vx-ruler", "aria-hidden": "true" }), chaps = h("div", { class: "vx-chs" }), strip = h("div", { class: "vx-strip", id: "vx-strip" });
    var sl = h("div", { class: "vx-tlsl", id: "vx-tl-sl", "data-f": "sl", tabindex: "0", role: "slider", "aria-label": "Línea de tiempo: momento del vídeo", "aria-valuemin": "0" });
    var headL = h("div", { class: "vx-headl", "aria-hidden": "true" }), marks = h("div", { class: "vx-tms", role: "group", "aria-label": "Marcas del vídeo" });
    strip.appendChild(sl); strip.appendChild(headL);
    body.appendChild(ruler); body.appendChild(chaps); body.appendChild(strip); body.appendChild(marks);
    pn.appendChild(body);
    pn.appendChild(h("p", { class: "vx-keys", text: "Línea de tiempo: ← → 1 s · Mayús 5 s · Marca con Tab; − / + la mueve 1 s; Supr la quita" }));
    function seekX(x) { var r = strip.getBoundingClientRect(), d = dur(); if (!d || !r.width) { return; } vid.currentTime = CS.clamp((x - r.left) / r.width, 0, 1) * d; VX.paintHead(); }
    var drag = false;
    sl.addEventListener("pointerdown", function (ev) { drag = true; try { sl.setPointerCapture(ev.pointerId); } catch (x) {  } seekX(ev.clientX); sl.focus(); });
    sl.addEventListener("pointermove", function (ev) { if (drag) { seekX(ev.clientX); } });
    sl.addEventListener("pointerup", function () { drag = false; }); sl.addEventListener("pointercancel", function () { drag = false; });
    sl.addEventListener("keydown", function (ev) {
      var t = vid.currentTime || 0, st2 = ev.shiftKey ? 5 : 1, to = null;
      if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { to = t + st2; } else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { to = t - st2; }
      else if (ev.key === "Home") { to = 0; } else if (ev.key === "End") { to = dur(); } else if (ev.key === " " || ev.key === "k") { ev.preventDefault(); play.click(); return; }
      if (to == null) { return; }
      ev.preventDefault(); ev.stopPropagation(); vid.currentTime = CS.clamp(to, 0, dur() || 0); VX.paintHead();
    });
    list(e).forEach(function (p) {
      if (p.k === "c") { return; }
      var b = h("button", { type: "button", class: "vx-tm" + (p.k === "i" ? " i" : "") + (p.id === VX.pt ? " on" : ""), "data-id": p.id, "data-f": "m-" + p.id, "aria-pressed": p.id === VX.pt ? "true" : "false" }, [glyph(p.k)]);
      markEvents(e, p, b, strip);
      marks.appendChild(b);
    });
    list(e).forEach(function (p, i) {
      if (p.k !== "c") { return; }
      var b = h("button", { type: "button", class: "vx-ch" + (p.id === VX.pt ? " on" : ""), "data-id": p.id, "data-f": "m-" + p.id, "aria-pressed": p.id === VX.pt ? "true" : "false" }, [h("span", { text: (chapIndex(e, p) + 1) + " · " + (p.ti ? CS.au(p.ti) : "Capítulo") })]);
      markEvents(e, p, b, strip);
      chaps.appendChild(b);
    });
    pn.hidden = false;
    if (wasHidden && E.refitStage) { E.refitStage(); }
    if (focusId) { var f = pn.querySelector('[data-f="' + focusId + '"]'); if (f) { f.focus(); } }
    thumbs();
    VX.paint();
  }
  function chapIndex(e, p) { return list(e).filter(function (x) { return x.k === "c"; }).indexOf(p); }
  function markEvents(e, p, b, strip) {
    var down = null;
    b.addEventListener("click", function () { if (down && down.moved) { return; } select(p); });
    b.addEventListener("keydown", function (ev) {
      if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); ev.stopPropagation(); removePt(e, p); return; }
      if (ev.key === "-" || ev.key === "+" || ev.key === "ArrowLeft" && ev.altKey || ev.key === "ArrowRight" && ev.altKey) {
        ev.preventDefault(); ev.stopPropagation();
        var d = ev.key === "-" || ev.key === "ArrowLeft" ? -1 : 1, dd = dur();
        p.t = Math.round(CS.clamp(p.t + d, 0, dd || p.t + 1) * 10) / 10; sortPts(e); touch();
        if (E.announce) { E.announce(kindName(p.k) + " en " + fmt(p.t)); }
        if (VX.pt === p.id) { E.renderProps(); } else { build(e); }
        var f = document.querySelector('#vx-tl [data-id="' + p.id + '"]'); if (f) { f.focus(); }
      }
    });
    b.addEventListener("pointerdown", function (ev) { down = { x: ev.clientX, t: p.t, moved: false }; try { b.setPointerCapture(ev.pointerId); } catch (x) {  } });
    b.addEventListener("pointermove", function (ev) {
      if (!down) { return; }
      var r = strip.getBoundingClientRect(), d = dur(); if (!d || !r.width) { return; }
      if (Math.abs(ev.clientX - down.x) > 4) { down.moved = true; }
      if (!down.moved) { return; }
      p.t = Math.round(CS.clamp(down.t + (ev.clientX - down.x) / r.width * d, 0, d) * 10) / 10;
      b.style.left = (p.t / d * 100) + "%";
    });
    b.addEventListener("pointerup", function () { if (down && down.moved) { sortPts(e); touch(); VX.pt = p.id; E.renderProps(); } setTimeout(function () { down = null; }, 0); });
  }
  function addPt(e, k) {
    var t = Math.round((vid ? vid.currentTime : 0) * 10) / 10, pts = list(e);
    if (pts.length >= MAXP) { if (E.announce) { E.announce("Un vídeo admite como mucho " + MAXP + " puntos."); } return; }
    var p = { id: CS.uid("x"), t: t, k: k };
    if (k === "q") { p.q = ""; p.o = [{ id: CS.uid("o"), x: "", c: true }, { id: CS.uid("o"), x: "", c: false }, { id: CS.uid("o"), x: "", c: false }]; p.ok = ""; p.ko = ""; p.rw = 1; }
    else { p.ti = ""; if (k === "i") { p.b = ""; } }
    if (k === "c" && !pts.some(function (x) { return x.k === "c"; }) && t > 0.5) { pts.push({ id: CS.uid("x"), t: 0, k: "c", ti: "" }); }
    pts.push(p); sortPts(e); touch();
    if (E.announce) { E.announce((k === "q" ? "Pregunta añadida" : k === "i" ? "Dato añadido" : "Capítulo añadido") + " · " + fmt(t)); }
    select(p);
  }
  function svgPlay() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), pa = document.createElementNS("http://www.w3.org/2000/svg", "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "18"); s.setAttribute("height", "18"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    pa.setAttribute("fill", "currentColor"); s.appendChild(pa); return s;
  }
  VX.paintHead = function () {
    if (!panel || panel.hidden || !vid) { return; }
    var d = dur(), t = vid.currentTime || 0, f = d ? t / d : 0;
    var hl = panel.querySelector(".vx-headl"); if (hl) { hl.style.left = (f * 100) + "%"; }
    var tm = $("vx-tl-time"); if (tm) { tm.textContent = fmt(t) + " / " + fmt(d); }
    var sl = $("vx-tl-sl"); if (sl) { sl.setAttribute("aria-valuemax", String(Math.round(d))); sl.setAttribute("aria-valuenow", String(Math.round(t))); sl.setAttribute("aria-valuetext", fmt(t) + " de " + fmt(d)); }
    var pl = $("vx-tl-play"); if (pl) { pl.setAttribute("aria-label", vid.paused ? "Reproducir" : "Pausa"); pl.firstChild.firstChild.setAttribute("d", vid.paused ? "M7 4.5v15l12-7.5z" : "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"); }
    var u = $("vx-use"); if (u) { u.textContent = "Usar " + fmt(t); }
  };
  VX.paint = function () {
    if (!panel || panel.hidden || !cur) { return; }
    var d = dur(), e = cur;
    var ruler = panel.querySelector(".vx-ruler");
    if (ruler) {
      ruler.textContent = "";
      if (d) { var step = [5, 10, 15, 30, 60, 120, 300, 600].filter(function (s) { return d / s <= 8; })[0] || 900; for (var t = 0; t <= d + 0.01; t += step) { var sp = h("span", { text: fmt(t) }); sp.style.left = (t / d * 100) + "%"; ruler.appendChild(sp); } }
    }
    panel.querySelectorAll(".vx-tm").forEach(function (b) {
      var p = list(e).filter(function (x) { return x.id === b.getAttribute("data-id"); })[0]; if (!p) { return; }
      b.style.left = (d ? p.t / d * 100 : 0) + "%";
      b.setAttribute("aria-label", kindName(p.k) + " en " + fmt(p.t) + (p.k === "q" ? (p.q ? ": " + CS.au(p.q) : "") : (p.ti ? ": " + CS.au(p.ti) : "")) + ". Supr la quita; − / + la mueve un segundo");
    });
    var chs = list(e).filter(function (x) { return x.k === "c"; });
    panel.querySelectorAll(".vx-ch").forEach(function (b) {
      var p = chs.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0]; if (!p) { return; }
      var i = chs.indexOf(p), end = i + 1 < chs.length ? chs[i + 1].t : d;
      b.style.left = (d ? p.t / d * 100 : 0) + "%"; b.style.width = (d ? Math.max(0, end - p.t) / d * 100 : 0) + "%";
      b.firstChild.textContent = (i + 1) + " · " + (p.ti ? CS.au(p.ti) : "Capítulo");
      b.setAttribute("aria-label", "Capítulo " + (i + 1) + ", desde " + fmt(p.t) + (p.ti ? ": " + CS.au(p.ti) : "") + ". Supr lo quita; − / + lo mueve un segundo");
    });
    VX.paintHead();
    placeVideo();
  };
  function thumbs() {
    var strip = $("vx-strip"); if (!strip || !cur || !dur()) { return; }
    if (strip.querySelector("canvas")) { return; }
    var N = 12, key = cur.media, src = url;
    if (thumbsFor && thumbsFor.key === key && thumbsFor.c.length === N) { thumbsFor.c.forEach(function (c) { strip.insertBefore(c, strip.firstChild); }); return; }
    var tv = document.createElement("video"); tv.muted = true; tv.preload = "auto"; tv.src = src;
    var cs = [], i = 0, d = dur();
    thumbsFor = { key: key, c: cs };
    function next() {
      if (i >= N || thumbsFor.key !== key) { tv.removeAttribute("src"); tv.load(); return; }
      try { tv.currentTime = (i + 0.5) / N * d; } catch (x) { return; }
    }
    tv.addEventListener("seeked", function () {
      var c = document.createElement("canvas"); c.width = 64; c.height = 36; c.className = "vx-th"; c.setAttribute("aria-hidden", "true");
      try { c.getContext("2d").drawImage(tv, 0, 0, 64, 36); } catch (x) {  }
      cs.push(c); var s2 = $("vx-strip"); if (s2 && thumbsFor.key === key) { var ths = s2.querySelectorAll("canvas"); s2.insertBefore(c, ths.length ? ths[ths.length - 1].nextSibling : s2.firstChild); }
      i++; next();
    });
    tv.addEventListener("loadedmetadata", next);
    tv.addEventListener("error", function () { thumbsFor = null; });
  }
  function placeVideo() {
    if (!vid || !cur || !vid.parentNode) { return; }
    var ov = $("overlay"), s = E.project.slides[E.cur], node = null;
    if (s && s.type === "layout") { var ci = (s.cells || []).indexOf(cur); if (ci >= 0) { node = ov.querySelector('[data-cell="' + ci + '"]'); } }
    else { node = ov.querySelector('[data-id="' + cur.id + '"]'); }
    if (!node) { vid.hidden = true; return; }
    var st = $("stage").getBoundingClientRect(), r = node.getBoundingClientRect();
    vid.hidden = false;
    vid.style.left = (r.left - st.left) + "px"; vid.style.top = (r.top - st.top) + "px"; vid.style.width = r.width + "px"; vid.style.height = r.height + "px";
    var p = ptOf(cur);
    if (card && card.parentNode) { card.parentNode.removeChild(card); }
    if (p && p.k !== "c") {
      card = h("div", { class: "vx-card", "aria-hidden": "true" }, [h("p", { class: "vx-ck" }, [glyph(p.k), h("span", { text: (p.k === "q" ? "Pregunta" : "Dato") + " · " + fmt(p.t) })]),
        h("p", { class: "vx-cq", text: (p.k === "q" ? p.q : p.ti) ? CS.au(p.k === "q" ? p.q : p.ti) : (p.k === "q" ? "Escribe la pregunta" : "Escribe el dato") }),
        p.k === "q" ? h("p", { class: "vx-cn", text: p.o.length + " respuestas" }) : null]);
      card.style.left = (r.left - st.left + r.width / 2) + "px"; card.style.top = (r.top - st.top + r.height / 2) + "px";
      $("stage").insertBefore(card, $("overlay"));
    }
  }
  VX.sync = function () {
    var e = seenPass ? cur : null; seenPass = false;
    if (!e || !usable(e) || $("editor") && $("editor").hidden) { cur = null; VX.pt = null; hide(); return; }
    if (VX.pt && !ptOf(e)) { VX.pt = null; }
    build(e);
  };
  var prev = E.afterProps;
  E.afterProps = function () { if (prev) { prev.apply(this, arguments); } VX.sync(); };
  window.addEventListener("resize", function () { if (panel && !panel.hidden) { placeVideo(); } });
  if (E.afterOverlay) { var prevO = E.afterOverlay; E.afterOverlay = function () { prevO.apply(this, arguments); if (panel && !panel.hidden) { placeVideo(); } }; }
  else { E.afterOverlay = function () { if (panel && !panel.hidden) { placeVideo(); } }; }
})();
