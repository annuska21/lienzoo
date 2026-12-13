(function () {
  "use strict";
  var CS = window.CS, h = CS.h, E = CS.Editor;
  var IA = CS.ImgAdjust = {};
  function $(id) { return document.getElementById(id); }
  function U() { return E.ui; }
  function r2(v) { return Math.round(v * 100) / 100; }
  IA.focusOf = function (el) { var f = el && el.focus; return f && typeof f.x === "number" && typeof f.y === "number" ? { x: CS.clamp(f.x, 0, 1), y: CS.clamp(f.y, 0, 1) } : { x: 0.5, y: 0.5 }; };
  IA.zoomOf = function (el) { var z = el && +el.zoom; return z > 1 ? Math.min(3, z) : 1; };
  function changed() { E.touch(); E.redraw(); }

  IA.contentKids = function (el) {
    var kids = [], a = el.asset && CS.assets.get(el.asset), bank = el.bank || null, cred = el.asset && CS.Banco.credit(E.project, el.asset);
    if (!a) {
      kids.push(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", id: "p-pickimg", text: "Elegir una imagen", onclick: function () { CS.App.pickImage(el, null, function () { focusId("p-pickimg"); }); } })]));
      kids.push(h("p", { class: "hint", text: "Sube una imagen o elige una del Banco de Lienzoo o de Pixabay." }));
      return kids;
    }
    var name = bank ? CS.Banco.bankName(bank) : "Imagen", sub = [];
    sub.push(h("span", { text: a.w + " × " + a.h + " px" }));
    if (bank || (cred && cred.s === "banco")) { sub.push(h("span", { text: "Banco de Lienzoo" })); if (cred && cred.s === "banco") { sub.push(h("span", { class: "imcard-lic", text: CS.Banco.licShort(cred) })); } }
    else if (cred) {
      var lk = h("a", { href: cred.u, target: "_blank", rel: "noopener", text: "Pixabay" }); lk.appendChild(h("span", { class: "visually-hidden", text: " (se abre en una pestaña nueva)" }));
      sub.push(h("span", null, [CS.Banco.L("Foto de ", "Photo by "), h("bdi", { text: CS.au(cred.a) }), CS.Banco.L(" en ", " on "), lk]));
      sub.push(h("span", { text: "Licencia de Pixabay: uso libre, también comercial" }));
    }
    var th = h("img", { class: "imcard-img", alt: "", src: CS.ImagePicker.url(el.asset), width: "64", height: "64" });
    kids.push(h("div", { class: "imcard", id: "p-imcard" }, [th, h("span", { class: "imcard-t" }, [h("b", { text: name })].concat(sub)),
      h("button", { type: "button", class: "btn ghost sm", id: "p-pickimg", text: "Cambiar", "aria-label": "Cambiar la imagen", onclick: function () { CS.App.pickImage(el, null, function () { focusId("p-pickimg"); }); } })]));
    var ta = h("textarea", { rows: "2", maxlength: "500", "aria-describedby": "p-calt-h" });
    ta.value = el.alt || "";
    ta.addEventListener("input", function () { el.alt = ta.value; E.touch(); if (E.a11yRefresh) { E.a11yRefresh(); } });
    kids.push(U().field("Texto alternativo", ta, "p-calt"));
    var A11yOn = CS.A11y && CS.A11y.on(E.project);
    if (bank || A11yOn) {
      var isDec = bank ? el.dec === true : el.dec === true;
      ta.disabled = isDec;
      var dc = h("input", { type: "checkbox", id: "p-cdec", "aria-describedby": "p-calt-h" }); dc.checked = isDec;
      dc.addEventListener("change", function () {
        CS.History.commit();
        if (dc.checked) { el.dec = true; } else { delete el.dec; if (bank && bank.t === "p" && !String(el.alt || "").trim()) { el.alt = CS.Banco.poseAlt(bank.p, bank.g, E.project.lang); ta.value = el.alt; } }
        ta.disabled = dc.checked; E.touch(); CS.History.commit(); if (E.a11yRefresh) { E.a11yRefresh(); }
        hint.textContent = hintText();
        if (!dc.checked) { ta.focus(); }
      });
      kids.push(h("label", { class: "check", for: "p-cdec" }, [dc, bank ? " Decorativa (sin texto alternativo)" : " Es decorativa"]));
    }
    var hint = h("p", { class: "hint", id: "p-calt-h" });
    function hintText() {
      if (bank && el.dec === true) { return bank.t === "p" ? "Decorativa: el lector de pantalla la salta. Si el gesto importa, quita la marca y descríbelo." : "Decorativa: el lector de pantalla la salta."; }
      return cred ? "Obligatorio: di lo que aporta la foto (no la describas como «imagen de»)." : "Describe lo que aporta la imagen. Déjalo vacío si es decorativa.";
    }
    hint.textContent = hintText();
    kids.push(hint);
    if (bank && bank.t === "i") {
      var own = !!bank.c;
      kids.push(h("div", { class: "field" }, [h("p", { class: "flabel", "aria-hidden": "true", text: "Color del icono" }),
        U().chipsInput("p-icol", "Color del icono", [["tema", "Del tema", "El color principal del tema (cambia con él)"], ["mano", "Elegido a mano", "Un color fijo"]], own ? "mano" : "tema", function (v) {
          setIconColor(el, v === "mano" ? (bank.col || "#191919") : null, "p-icol-" + v);
        })]));
      if (own) {
        var ci = h("input", { type: "color", id: "p-icolv", "aria-describedby": "p-icol-h" }); ci.value = bank.c;
        ci.addEventListener("change", function () { setIconColor(el, ci.value, "p-icolv"); });
        kids.push(U().field("Color", ci, "p-icolv"));
      }
      kids.push(h("p", { class: "hint", id: "p-icol-h", text: own ? "Color fijo: no cambia con el tema. Comprueba que se vea bien sobre el fondo." : "Sigue al tema: si cambias el tema en Diseño, el icono cambia de color (siempre legible sobre su fondo)." }));
    }
    if (bank && bank.t === "p" && CS.Banco.pers(bank.p)) {
      kids.push(h("div", { class: "field" }, [h("p", { class: "flabel", "aria-hidden": "true", text: "Gesto" }),
        U().chipsInput("p-gesto", "Gesto", CS.Banco.GESTOS.map(function (g) { return [g[0], g[1]]; }), bank.g, function (v) { setPose(el, bank.p, v, !!el.flip, "p-gesto-" + v); })]));
      kids.push(h("p", { class: "hint", id: "p-gesto-h", text: "Cambia el gesto sin volver al banco." }));
      kids.push(h("div", { class: "field" }, [h("p", { class: "flabel", id: "p-flip-l", text: "Voltear" }),
        h("button", { type: "button", class: "btn ghost sm", id: "p-flip", "aria-pressed": el.flip ? "true" : "false", "aria-describedby": "p-flip-l", text: "Mirar al otro lado",
          onclick: function () { setPose(el, bank.p, bank.g, !el.flip, "p-flip"); } })]));
    }
    return kids;
  };
  async function setPose(el, pid, gid, flip, focusAfter) {
    var bank = el.bank, oldAlt = bank ? CS.Banco.poseAlt(bank.p, bank.g, E.project.lang) : "";
    var id;
    try { id = await CS.Img.addUserImage(await CS.Banco.poseBlob(pid, gid, flip)); }
    catch (e) { E.announce("No se ha podido cambiar el gesto. Vuelve a probar."); return; }
    CS.History.step(function () {
      el.asset = id; el.bank = { t: "p", p: pid, g: gid }; if (flip) { el.flip = true; } else { delete el.flip; }
      if (el.alt && el.alt === oldAlt) { el.alt = CS.Banco.poseAlt(pid, gid, E.project.lang); }
    });
    E.touch(); E.showImages(); E.redraw(); E.renderProps();
    focusId(focusAfter);
    E.announce("Gesto: " + CS.Banco.gestoName(gid).toLowerCase() + (flip ? " (volteado)." : "."));
  }
  async function setIconColor(el, col, focusAfter) {
    var p = E.project, s = p.slides[E.cur], want = col || CS.Banco.iconColor(p, s, { kind: "image", bank: { t: "i", id: el.bank.id }, bg: el.bg });
    var id = CS.Banco.iconAsset(el.bank.id, want);
    CS.History.step(function () { el.asset = id; if (col) { el.bank.c = col; } else { delete el.bank.c; } el.bank.col = want; });
    E.touch(); E.showImages(); E.redraw(); E.renderProps(); focusId(focusAfter);
  }
  function focusId(id) { setTimeout(function () { var x = $(id); if (x) { x.focus(); } }, 0); }

  var SH = CS.ImgShape = {};
  SH.SHAPES = [["", "Normal", "Tal cual, esquinas rectas"], ["round", "Redondeada", "Esquinas redondeadas, como el «Redondeo de los objetos» del Diseño"],
    ["circle", "Círculo", "En un círculo; con el punto de encuadre eliges qué parte se ve"], ["frame", "Con marco", "Borde blanco y sombra suave, como una foto impresa"]];
  SH.cur = function (el) { return CS.Render.imgShape(el) || (el.geom && el.geom !== "rect" ? "pptx" : ""); };
  SH.nameOf = function (v) { var o = SH.SHAPES.filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : ""; };
  SH.icon = function (v) { return h("span", { class: "shape-ic shape-ic-" + (v || "normal"), "aria-hidden": "true" }); };
  SH.tipFor = function (el, o) { return o[2] + (SH.cur(el) === "pptx" ? (o[0] ? ". Sustituye la forma que traía del PowerPoint" : ". Quita la forma que traía del PowerPoint") : ""); };
  SH.set = function (el, v) {
    var was = SH.cur(el);
    if (was === v) { return false; }
    CS.History.step(function () { if (v) { el.shape = v; } else { delete el.shape; delete el.geom; delete el.radius; } });
    E.touch(); E.redraw(); if (E.renderOverlayOnly) { E.renderOverlayOnly(); } E.renderProps();
    E.announce("Forma: " + SH.nameOf(v).toLowerCase() + "." + (was === "pptx" ? " Ya no tiene la forma que traía del PowerPoint (Ctrl+Z para deshacer)." : ""));
    return true;
  };
  SH.field = function (el) {
    var cur = SH.cur(el), fs = h("fieldset", { class: "imshape", id: "p-shape" }, [h("legend", { class: "visually-hidden", text: "Forma de la imagen" })]);
    SH.SHAPES.forEach(function (o) {
      var id = "p-shape-" + (o[0] || "normal"), r = h("input", { type: "radio", name: "p-shape-r", value: o[0], id: id, "aria-describedby": "p-shape-h" });
      if (o[0] === cur) { r.checked = true; }
      r.addEventListener("change", function () { if (r.checked && SH.set(el, o[0])) { focusId(id); } });
      fs.appendChild(h("label", { for: id }, [r, SH.icon(o[0]), h("span", { text: o[1] })]));
    });
    var hint = cur === "pptx" ? "Ahora tiene la forma que traía del PowerPoint. Elige otra para cambiarla." : (SH.SHAPES.filter(function (x) { return x[0] === cur; })[0] || SH.SHAPES[0])[2] + ".";
    return h("div", { class: "field" }, [fs, h("p", { class: "hint", id: "p-shape-h", text: hint })]);
  };

  IA.adjustKids = function (el, o) {
    o = o || {}; var O = o;
    var P = o.cover ? "pc-" : "p-";
    function changed() { E.touch(); E.redraw(); if (o.onChange) { o.onChange(); } }
    var kids = [], a = CS.assets.get(el.asset);
    if (!a) { return kids; }
    var fit = o.free ? (el.fit === "contain" || el.fit === "cover" ? el.fit : "stretch") : el.fit === "contain" ? "contain" : "cover";
    var seg = h("fieldset", { class: "imseg" + (o.free ? " imseg3" : ""), id: P + "cfit" }, [h("legend", { class: "visually-hidden", text: "Ajuste" })]);
    [["contain", "Encajar"], ["cover", "Rellenar"]].concat(o.free ? [["stretch", "Estirar"]] : []).forEach(function (o) {
      var r = h("input", { type: "radio", name: P + "cfit-r", value: o[0], id: P + "cfit-" + o[0] }); if (o[0] === fit) { r.checked = true; }
      r.addEventListener("change", function () { if (!r.checked) { return; } CS.History.step(function () { el.fit = o[0]; }); changed(); if (O.rerender) { O.rerender(); } else { E.renderProps(); } focusId(P + "cfit-" + o[0]); });
      seg.appendChild(h("label", { for: r.id }, [r, h("span", { text: o[1] })]));
    });
    if (o.circle) {
      kids.push(h("p", { class: "hint", id: P + "cfit-h", text: "Círculo: la foto llena siempre el círculo, sin deformarse. Con el punto de encuadre eliges qué parte queda dentro." }));
    } else {
      kids.push(h("div", { class: "field" }, [h("p", { class: "flabel", "aria-hidden": "true", text: "Ajuste" }), seg]));
      kids.push(h("p", { class: "hint", id: P + "cfit-h", text: fit === "stretch" ? "Estirar: la imagen ocupa toda la caja (si cambias su proporción, se deforma)." : o.cover ? (fit === "cover" ? "Rellenar: la imagen llena su espacio y se recorta por el punto de encuadre." : "Encajar: se ve entera; el punto de encuadre decide hacia dónde se apoya.") : o.free ? (fit === "cover" ? "Rellenar: la imagen llena la caja y se recorta por el punto de encuadre." : "Encajar: se ve entera; el punto de encuadre decide hacia dónde se apoya.") : fit === "cover" ? "Rellenar: la imagen llena la celda y se recorta por el punto de encuadre." : "Encajar: se ve entera; el punto de encuadre decide hacia dónde se apoya (un personaje, abajo)." }));
    }
    var f = IA.focusOf(el);
    var bx = h("div", { class: "fpbox", id: P + "fpbox" });
    var im = h("img", { alt: "", src: CS.ImagePicker.url(el.asset) });
    var vx = h("span", { class: "fpx", "aria-hidden": "true" }), vy = h("span", { class: "fpy", "aria-hidden": "true" });
    var dot = h("button", { type: "button", class: "fpdot", id: P + "focus", "aria-label": "Punto de encuadre", "aria-describedby": P + "focus-h" });
    bx.appendChild(im); bx.appendChild(vx); bx.appendChild(vy); bx.appendChild(dot);
    var fh = h("p", { class: "hint", id: P + "focus-h" });
    var live = h("p", { class: "visually-hidden", id: P + "focus-live", role: "status", "aria-live": "polite" });
    function rect() {
      var W = bx.clientWidth || 280, H = bx.clientHeight || 175, r = a.w / a.h, w = W, hh = H;
      if (r > W / H) { hh = W / r; } else { w = H * r; }
      return { x: (W - w) / 2, y: (H - hh) / 2, w: w, h: hh };
    }
    function paint() {
      var R = rect(), px = R.x + f.x * R.w, py = R.y + f.y * R.h;
      dot.style.left = px + "px"; dot.style.top = py + "px"; vx.style.left = px + "px"; vy.style.top = py + "px";
      fh.textContent = "Arrástralo o usa las flechas (Mayús + flecha: de 10 en 10). Horizontal " + Math.round(f.x * 100) + " %, vertical " + Math.round(f.y * 100) + " %.";
    }
    var tAnn = 0;
    function set(x, y, announce) {
      f = { x: r2(CS.clamp(x, 0, 1)), y: r2(CS.clamp(y, 0, 1)) };
      if (o.free && f.x === 0.5 && f.y === 0.5) { delete el.focus; } else { el.focus = { x: f.x, y: f.y }; }
      paint(); changed();
      if (announce) { clearTimeout(tAnn); tAnn = setTimeout(function () { live.textContent = "Horizontal " + Math.round(f.x * 100) + " %, vertical " + Math.round(f.y * 100) + " %."; }, 250); }
    }
    dot.addEventListener("keydown", function (e) {
      var s = e.shiftKey ? 0.1 : 0.01, x = f.x, y = f.y;
      if (e.key === "ArrowLeft") { x -= s; } else if (e.key === "ArrowRight") { x += s; } else if (e.key === "ArrowUp") { y -= s; } else if (e.key === "ArrowDown") { y += s; }
      else if (e.key === "Home") { x = 0.5; y = 0.5; } else { return; }
      e.preventDefault(); set(x, y, true);
    });
    var key = {};
    function fromEv(e) { var b = bx.getBoundingClientRect(), R = rect(); return { x: (e.clientX - b.left - R.x) / R.w, y: (e.clientY - b.top - R.y) / R.h }; }
    bx.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) { return; }
      e.preventDefault(); CS.History.hold(key); bx.setPointerCapture(e.pointerId); dot.focus();
      var p = fromEv(e); set(p.x, p.y, false);
      function mv(ev) { var q = fromEv(ev); set(q.x, q.y, false); }
      function up() { bx.removeEventListener("pointermove", mv); bx.removeEventListener("pointerup", up); bx.removeEventListener("pointercancel", up); CS.History.release(key); set(f.x, f.y, true); }
      bx.addEventListener("pointermove", mv); bx.addEventListener("pointerup", up); bx.addEventListener("pointercancel", up);
    });
    if (typeof ResizeObserver === "function") { new ResizeObserver(paint).observe(bx); }
    im.addEventListener("load", paint);
    var ff = h("div", { class: "field", id: P + "focus-f" }, [h("p", { class: "flabel", id: P + "focus-l", text: "Punto de encuadre" }), bx, fh, live]);
    var fNo = h("p", { class: "hint", id: P + "focus-no", text: "Con «Estirar» la imagen ocupa toda la caja: el punto de encuadre solo cuenta si subes el zoom." });
    function syncFocus() { var off = !!(o.free && fit === "stretch" && IA.zoomOf(el) <= 1); ff.hidden = off; fNo.hidden = !off; if (!off) { setTimeout(paint, 0); } }
    kids.push(ff); kids.push(fNo);
    setTimeout(paint, 0);
    var z = Math.round(IA.zoomOf(el) * 100);
    var rg = h("input", { type: "range", min: "100", max: "300", step: "5", id: P + "czoom-r", "aria-label": "Zoom (%) (deslizador)", "aria-describedby": P + "czoom-h" });
    var nb = h("input", { type: "number", min: "100", max: "300", step: "5", id: P + "czoom", class: "num", "aria-describedby": P + "czoom-h" });
    rg.value = nb.value = String(z);
    CS.History.bind(rg);
    function setZ(v) { v = Math.round(CS.num(v, 100, 300, 100)); rg.value = nb.value = String(v); if (v > 100) { el.zoom = v / 100; } else { delete el.zoom; } changed(); syncFocus(); }
    rg.addEventListener("input", function () { setZ(rg.value); });
    nb.addEventListener("change", function () { setZ(nb.value); });
    kids.push(h("div", { class: "field" }, [h("label", { for: P + "czoom", text: "Zoom (%)" }), h("div", { class: "zoomrow" }, [rg, nb])]));
    syncFocus();
    kids.push(h("p", { class: "hint", id: P + "czoom-h", text: o.cover ? "El zoom amplía la imagen desde el punto de encuadre." : o.free ? "El zoom amplía la imagen desde el punto de encuadre (lo que sobra se recorta en su forma)." : "El zoom amplía la imagen desde el punto de encuadre (lo que sobra se recorta en la celda)." }));
    return kids;
  };
})();
