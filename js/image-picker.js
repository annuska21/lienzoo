(function () {
  "use strict";
  var CS = window.CS, h = CS.h, Img = CS.Img;
  var P = CS.ImagePicker = {};
  var ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
  var FOCUS = [["0,0", "Arriba a la izquierda"], ["0.5,0", "Arriba"], ["1,0", "Arriba a la derecha"], ["0,0.5", "Izquierda"], ["0.5,0.5", "Centro"],
    ["1,0.5", "Derecha"], ["0,1", "Abajo a la izquierda"], ["0.5,1", "Abajo"], ["1,1", "Abajo a la derecha"]];
  var seq = 0;

  var urls = new Map();
  P.url = function (id) {
    var a = CS.assets.get(id);
    if (!a) { return ""; }
    if (!urls.has(id)) { urls.set(id, URL.createObjectURL(a.blob)); }
    return urls.get(id);
  };
  var clear0 = CS.clearAssets;
  CS.clearAssets = function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls.clear(); return clear0.apply(this, arguments); };

  function knownAlt(id) {
    var p = CS.Editor && CS.Editor.project, alt = "";
    if (!p) { return ""; }
    p.slides.some(function (s) {
      return Img.slots(s).some(function (sl) { var r = sl.owner[sl.key]; if (r && r.asset === id && Img.altOf(r)) { alt = r.alt; return true; } return false; }) ||
        (s.cells || []).some(function (e) { if (e && e.asset === id && e.alt) { alt = e.alt; return true; } return false; });
    });
    return alt;
  }
  function select(options, val, on) {
    var sl = h("select");
    options.forEach(function (o) { var op = h("option", { value: o[0], text: o[1] }); if (o[0] === val) { op.selected = true; } sl.appendChild(op); });
    sl.addEventListener("change", function () { on(sl.value); });
    return sl;
  }
  function imagesFromEvent(dt) {
    var out = [];
    if (!dt) { return out; }
    Array.prototype.forEach.call(dt.items || [], function (it) { if (it.kind === "file") { var f = it.getAsFile(); if (f) { out.push(f); } } });
    if (!out.length) { Array.prototype.forEach.call(dt.files || [], function (f) { out.push(f); }); }
    return out;
  }

  function ico() {
    var sp = h("span", { class: "ip-ico", "aria-hidden": "true" });
    sp.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>';
    return sp;
  }
  P.field = function (slot, opts) {
    opts = opts || {};
    var n = ++seq, base = "ip-" + (slot.id || "x") + "-" + n;
    var box = h("div", { class: "imgpick", role: "group", "aria-labelledby": base + "-l", "data-slot": slot.id || "" });
    var status = h("p", { class: "ip-status", id: base + "-st", role: "status", "aria-live": "polite" });
    function ref() { return slot.owner[slot.key] || null; }
    function changed(kind) { if (opts.onChange) { opts.onChange(kind); } }
    function say(t, isErr) { status.textContent = t || ""; status.classList.toggle("err", !!isErr); }

    function setAsset(id, how, red) {
      var old = ref(), r = Img.make(id);
      if (old && old.asset === id) { return; }
      if (old) { r.fit = old.fit; }
      r.alt = slot.id && /^opt/.test(slot.id) ? "" : knownAlt(id);
      if (slot.noDec) { r.decorative = false; }
      slot.owner[slot.key] = r; if (slot.key === "img") { delete slot.owner.busca; }
      changed("image");
      render("alt");
      var w = Img.sizeWarning(r, slot);
      say((how === "reuse" ? "Imagen del curso elegida." : "Imagen añadida.") + (red ? " " + Img.REDUCED : "") + (r.alt ? "" : " Escribe su texto alternativo.") + (w ? " " + w : ""), false);
    }
    function alive() { var p = CS.Editor && CS.Editor.project; return !!p && p === proj && inProject(p); }
    function inProject(p) { return p.slides.some(function (s) { return s === slot.owner || Img.slots(s).some(function (x) { return x.owner === slot.owner; }); }) || !!opts.detached; }
    var proj = CS.Editor && CS.Editor.project;
    async function addFile(file) {
      if (!file) { return; }
      say("Preparando la imagen…");
      try { Img.quiet = true; var id = await Img.addUserImage(file), red = Img.lastReduced; Img.quiet = false; if (!alive()) { return; } setAsset(id, "file", red); }
      catch (e) { Img.quiet = false; say(Img.errorText(e && e.code), true); }
    }
    function remove() {
      delete slot.owner[slot.key];
      changed("image");
      render("pick");
      say("Imagen quitada.");
    }
    var input = null;
    function chooseFile() {
      if (!input) {
        input = h("input", { type: "file", accept: ACCEPT, class: "visually-hidden", tabindex: "-1", "aria-hidden": "true" });
        input.addEventListener("change", function () { var f = input.files[0]; input.value = ""; if (f && CS.Banco) { CS.Banco.close(); } addFile(f); });
        box.appendChild(input);
      }
      input.click();
    }
    function openBank(btn) {
      if (!CS.Banco) { return; }
      CS.Banco.open({ opener: btn, tab: "banco", buscar: slot.key === "img" && !ref() ? slot.owner.busca : null, bank: true, needAlt: true, pickFile: chooseFile, onFile: addFile,
        onPick: async function (res) {
          say("Preparando la imagen…");
          try { Img.quiet = true; var id = res.assetId || await Img.addUserImage(res.blob), red = !res.assetId && Img.lastReduced; Img.quiet = false; if (!alive()) { return; }
            if (res.credit && CS.Editor && CS.Editor.project) { CS.Banco.setCredit(CS.Editor.project, id, res.credit); }
            setAsset(id, "file", red);
            var r = ref(); if (r && r.asset === id) { if (res.bank && res.bank.t === "i") { r.bank = JSON.parse(JSON.stringify(res.bank)); } if (res.alt) { r.alt = res.alt; } if (res.dec && !slot.noDec) { r.decorative = true; } changed("text"); render(res.alt || res.dec ? base + "-change" : "alt"); }
          } catch (e) { Img.quiet = false; say(Img.errorText(e && e.code), true); }
        } });
    }
    box.addEventListener("dragover", function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0) { e.preventDefault(); e.stopPropagation(); box.classList.add("over"); } });
    box.addEventListener("dragleave", function () { box.classList.remove("over"); });
    box.addEventListener("drop", function (e) { e.preventDefault(); e.stopPropagation(); box.classList.remove("over"); addFile(imagesFromEvent(e.dataTransfer)[0]); });
    box.addEventListener("paste", function (e) {
      var t = e.target;
      if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type === "text"))) { return; }
      var f = imagesFromEvent(e.clipboardData)[0];
      if (f) { e.preventDefault(); e.stopPropagation(); addFile(f); }
    });

    function btn(text, cls, on, extra) { return h("button", Object.assign({ type: "button", class: "btn ghost sm " + (cls || ""), text: text, onclick: on }, extra || {})); }
    function render(focusOn) {
      Array.prototype.slice.call(box.childNodes).forEach(function (c) { if (c !== input && c !== status) { box.removeChild(c); } });
      var r = ref(), head = h("p", { class: "ip-label", id: base + "-l", text: slot.label + (slot.req ? "" : " (opcional)") });
      var kids = [head];
      if (!r || !CS.assets.has(r.asset)) {
        var drop = h("div", { class: "ip-drop", tabindex: "0", role: "button", id: base + "-drop", "aria-describedby": base + "-dh",
          "aria-label": slot.label + ": elegir, soltar o pegar una imagen", onclick: chooseFile,
          onkeydown: function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); chooseFile(); } } }, [
          ico(),
          h("span", { id: base + "-dh", class: "ip-dh", text: "Arrastra una imagen aquí o pégala con Ctrl+V. JPG, PNG, WebP o GIF." })
        ]);
        kids.push(drop, h("div", { class: "pactions" }, [
          btn("Elegir del ordenador", "", chooseFile, { id: base + "-pick" }),
          CS.Banco ? btn("Banco o Pixabay", "", function () { openBank(this); }, { id: base + "-bank", "aria-label": "Banco de Lienzoo o Pixabay: " + slot.label.toLowerCase() }) : null,
          btn("Imágenes del curso", "", function () { P.library(setAsset, this); }, { id: base + "-lib", "aria-label": "Imágenes del curso: " + slot.label.toLowerCase(), disabled: CS.assets.size ? null : "disabled" })
        ]));
      } else {
        var a = CS.assets.get(r.asset);
        var th = h("img", { class: "ip-thumb" + (r.fit === "contain" ? " contain" : ""), src: P.url(r.asset), alt: "", width: String(a.w), height: String(a.h) });
        th.style.objectPosition = Math.round(r.focus.x * 100) + "% " + Math.round(r.focus.y * 100) + "%";
        th.addEventListener("click", function (ev) {
          if (r.fit === "contain") { return; }
          var b = th.getBoundingClientRect();
          r.focus = { x: Math.round(CS.clamp((ev.clientX - b.left) / b.width, 0, 1) * 100) / 100, y: Math.round(CS.clamp((ev.clientY - b.top) / b.height, 0, 1) * 100) / 100 };
          changed("image"); render(); say("Punto de enfoque cambiado.");
        });
        var altId = base + "-alt", hintId = base + "-ah";
        var alt = h("textarea", { id: altId, rows: "2", maxlength: "500", "aria-describedby": hintId, placeholder: slot.req ? "Obligatorio: es el nombre de la opción" : "Qué muestra la imagen y por qué importa" });
        alt.value = r.alt || "";
        if (r.decorative) { alt.disabled = true; }
        if (slot.req) { alt.setAttribute("aria-required", "true"); }
        var altWarn = h("p", { class: "ip-altwarn", id: base + "-aw" });
        function paintAltWarn() { var miss = !r.decorative && !String(r.alt || "").trim(); altWarn.hidden = !miss; altWarn.textContent = miss ? (slot.req ? "Falta el texto alternativo: sin él no se puede exportar." : "Sin texto alternativo, el lector de pantalla la saltará. Escríbelo o marca «Imagen decorativa».") : ""; }
        paintAltWarn();
        alt.setAttribute("aria-describedby", hintId + " " + base + "-aw");
        alt.addEventListener("input", function () { r.alt = alt.value; changed("text"); paintAltWarn(); if (r.alt.trim() && /texto alternativo/.test(status.textContent)) { say(""); } });
        var q = CS.Help && CS.Help.q ? CS.Help.q("imagen-alt", "Texto alternativo") : null;
        var altField = h("div", { class: "field ip-alt" }, [
          h("div", { class: "ip-altlab" }, [h("label", { for: altId, text: "Texto alternativo" + (slot.req ? " (obligatorio)" : "") }), q]),
          alt, altWarn,
          h("p", { class: "hint", id: hintId, text: slot.req ? "Esta opción no tiene texto: el alumno la elige por la imagen, y quien usa un lector de pantalla oye este texto. Describe lo que la distingue." :
            "Una frase que diga lo que aporta la imagen, sin empezar por «imagen de». Si es solo decoración, marca «Imagen decorativa»." })
        ]);
        var side = [altField];
        if (!slot.noDec) {
          var dec = h("input", { type: "checkbox", id: base + "-dec" });
          dec.checked = !!r.decorative;
          dec.addEventListener("change", function () { r.decorative = dec.checked; alt.disabled = dec.checked; changed("text"); paintAltWarn(); say(dec.checked ? "Imagen decorativa: los lectores de pantalla la saltarán." : ""); });
          side.push(h("div", { class: "field check" }, [dec, h("label", { for: base + "-dec", text: "Imagen decorativa (no aporta información)" })]));
        }
        var adj = opts.adjust && CS.ImgAdjust ? CS.ImgAdjust.adjustKids(r, { cover: true, onChange: function () { changed("text"); }, rerender: function () { render(); } }) : null;
        var fpf = adj ? adj.filter(function (k) { return k.id === "pc-focus-f" || k.id === "pc-focus-no"; }) : [];
        if (adj) { adj = adj.filter(function (k) { return fpf.indexOf(k) < 0; }); adj.forEach(function (k) { side.push(k); }); }
        var fit = adj ? null : select([["cover", "Recortar para llenar la celda"], ["contain", "Mostrar la imagen entera"]], r.fit, function (v) { r.fit = v; changed("image"); render(base + "-fit"); });
        if (fit) { fit.id = base + "-fit"; }
        var grid = adj ? null : [h("div", { class: "field" }, [h("label", { for: base + "-fit", text: "Ajuste" }), fit])];
        if (!adj && r.fit !== "contain") {
          var cur = r.focus.x + "," + r.focus.y, known = FOCUS.some(function (f) { return f[0] === cur; });
          var fo = select((known ? [] : [[cur, "El punto elegido en la miniatura"]]).concat(FOCUS), cur, function (v) {
            var xy = v.split(","); r.focus = { x: +xy[0], y: +xy[1] }; changed("image"); render(base + "-focus");
          });
          fo.id = base + "-focus";
          grid.push(h("div", { class: "field" }, [h("label", { for: base + "-focus", text: "Qué parte no se recorta" }), fo]));
        }
        if (grid) { side.push(h("div", { class: "grid-2" }, grid)); }
        var warn = Img.sizeWarning(r, slot);
        kids.push(h("div", { class: "ip-row" }, [
          h("div", { class: "ip-media" }, (adj ? fpf : [th]).concat([h("div", { class: "ip-acts" }, [
            btn("Cambiar", "", chooseFile, { id: base + "-change", "aria-label": "Cambiar: " + slot.label.toLowerCase() }),
            CS.Banco ? btn("Banco o Pixabay", "", function () { openBank(this); }, { id: base + "-bank", "aria-label": "Banco de Lienzoo o Pixabay: " + slot.label.toLowerCase() }) : null,
            btn("Imágenes del curso", "", function () { P.library(setAsset, this); }, { id: base + "-lib", "aria-label": "Imágenes del curso: " + slot.label.toLowerCase() }),
            btn("Quitar", "danger", remove, { id: base + "-remove", "aria-label": "Quitar: " + slot.label.toLowerCase() })
          ])])),
          h("div", { class: "ip-side" }, side)
        ]));
        if (warn) { kids.push(h("p", { class: "msg warn ip-warn", text: warn })); }
      }
      kids.forEach(function (k) { box.insertBefore(k, status); });
      var f = focusOn === "alt" ? box.querySelector("textarea:not([disabled])") : focusOn === "pick" ? box.querySelector(".ip-drop") : focusOn ? document.getElementById(focusOn) : null;
      if (f) { f.focus(); }
    }
    box.appendChild(status);
    render();
    return box;
  };

  var dlg = null;
  P.library = function (onPick, opener) {
    var p = CS.Editor && CS.Editor.project;
    var ids = Array.from(CS.assets.keys()).filter(function (id) {
      var a = CS.assets.get(id);
      return a && Img.TYPES.indexOf(a.type) >= 0 && a.blob.size <= Img.MAX_MB * 1048576 && (!p || CS.usedAssets(p).has(id));
    });
    if (!dlg) {
      dlg = h("dialog", { class: "ip-lib", "aria-labelledby": "ip-lib-h" });
      document.body.appendChild(dlg);
      dlg.addEventListener("close", function () { var o = dlg.__opener; if (o && document.contains(o)) { o.focus(); } });
    }
    dlg.__opener = opener;
    dlg.innerHTML = "";
    var list = h("ul", { class: "ip-grid" });
    ids.forEach(function (id, i) {
      var a = CS.assets.get(id), alt = knownAlt(id);
      var name = "Imagen " + (i + 1) + (alt ? ": " + CS.au(alt) : " (" + a.w + " × " + a.h + " px, sin texto alternativo)");
      var im = h("img", { src: P.url(id), alt: "", width: String(a.w), height: String(a.h), loading: "lazy" });
      list.appendChild(h("li", null, [h("button", { type: "button", class: "ip-cell", "aria-label": name, title: name, onclick: function () { dlg.close(); onPick(id, "reuse"); } }, [im])]));
    });
    dlg.appendChild(h("h2", { id: "ip-lib-h", text: "Imágenes del curso" }));
    dlg.appendChild(h("p", { class: "hint", text: ids.length ? "Elige una imagen que ya usa el curso. Se guarda una sola vez aunque la pongas en varios sitios." : "El curso aún no tiene imágenes." }));
    dlg.appendChild(list);
    dlg.appendChild(h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost sm", text: "Cancelar", onclick: function () { dlg.close(); } })]));
    dlg.showModal();
    var first = dlg.querySelector(".ip-cell") || dlg.querySelector("button");
    if (first) { first.focus(); }
  };
})();
