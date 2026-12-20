(function () {
  "use strict";
  var CS = window.CS, I = CS.Idiomas, h = CS.h;
  if (!I) { return; }
  var X = CS.ExpIdiomas = {};
  var BCP = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  var NATIVE = { es: "Español", en: "English", pt: "Português (Brasil)", fr: "Français" };
  var NS = "http://www.w3.org/2000/svg";
  function E() { return CS.Editor; }
  function P() { return E() && E().project; }
  function $(id) { return document.getElementById(id); }
  function ED() { return CS.EdIdiomas; }
  function icon(d, size) {
    var s = document.createElementNS(NS, "svg");
    [["width", size], ["height", size], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { s.setAttribute(a[0], String(a[1])); });
    var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); return s;
  }
  var D_DL = "M12 4v11M7 10l5 5 5-5M5 20h14", D_BIN = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", D_X = "M6 6l12 12M18 6L6 18";

  function plain(fn) { var L = ED(); return L && L.plain ? L.plain(fn) : fn(); }
  function rows() {
    var p = P(); if (!p) { return []; }
    return plain(function () {
      var o = CS.cl(p.lang), base = window.CurioseaScorm.fileName(p.title);
      return I.all(p).map(function (l) {
        var st = l === o ? null : I.states(p, l), n = st ? st.faltan + st.revisar + st.mediosRevisar : 0;
        return { l: l, orig: l === o, st: st, n: n, ready: !st || st.estado === "listo", file: base + "_" + BCP[l] + (isPdf() ? ".pdf" : isWeb() ? "_web.zip" : ".zip") };
      });
    });
  }
  function whyText(st) {
    var out = [], f = st ? st.faltan : 0, rv = st ? st.revisar : 0, m = st ? st.mediosRevisar : 0;
    if (f) { out.push(f === 1 ? "Falta 1 texto" : "Faltan " + f + " textos"); }
    if (rv) { out.push(rv === 1 ? "1 texto por revisar" : rv + " textos por revisar"); }
    if (m) { out.push(m === 1 ? "1 medio por revisar" : m + " medios por revisar"); }
    return out.length ? out.join(" · ") : "Falta 1 texto";
  }
  X.whyText = whyText;
  function info(r) {
    if (r.orig || !ED() || !ED().stInfo) { return { cls: "listo", label: "Listo", short: "Listo" }; }
    return ED().stInfo(r.st);
  }

  var dlg = null, list = null, all = null, status = null, adv = null, did = false, mode = "scorm", hH = null, lead = null, note = null, help = null;
  function isPdf() { return mode === "pdf"; }
  function isWeb() { return mode === "web"; }
  function build() {
    if (dlg) { return; }
    var close = h("button", { type: "button", class: "xr-x", id: "xr-x", "aria-label": "Cerrar", "data-tip": "Cerrar (Escape)" }, [icon(D_X, 18)]);
    close.addEventListener("click", function () { X.close(); });
    list = h("ul", { class: "xr-list", id: "xr-list" });
    all = h("button", { type: "button", class: "btn xr-all", id: "xr-all" });
    all.addEventListener("click", function () { if (all.getAttribute("aria-disabled") === "true") { return; } go(rows().filter(function (r) { return r.ready; }).map(function (r) { return r.l; }), true, all); });
    status = h("div", { class: "xr-st", id: "xr-st", role: "status" });
    adv = h("div", { class: "xr-adv", id: "xr-adv" });
    hH = h("h2", { id: "xr-h" }); lead = h("p", { class: "xr-lead" }); note = h("span", { class: "xr-note", id: "xr-note" });
    help = h("p", { class: "xr-help" }, [h("a", { href: "ayuda/subir-a-lms/", target: "_blank", rel: "noopener", text: "Cómo subirlo a Moodle u otro LMS" }), h("span", { class: "visually-hidden", text: " (se abre en una pestaña nueva)" })]);
    dlg = h("dialog", { id: "dlg-xr", class: "xr-dlg", "aria-labelledby": "xr-h" }, [
      h("div", { class: "xr-top" }, [hH, close]),
      lead,
      list, adv,
      h("div", { class: "xr-foot" }, [all, note]),
      status,
      help
    ]);
    dlg.addEventListener("close", onClose);
    document.body.appendChild(dlg);
    if (CS.TraducirIA && CS.TraducirIA.alAplicar) { CS.TraducirIA.alAplicar(function () { if (dlg && dlg.open) { paint(); } }); }
  }
  function onClose() {
    var n = dlg.querySelector(".lzi-note"); if (n) { document.body.appendChild(n); }
    var b = $("btn-export"); if (b && document.contains(b) && b.getClientRects().length) { try { b.focus(); } catch (e) {  } }
    if (did) {
      var k = did; did = false;
      if (k === "scorm" && CS.Autosave) { CS.Autosave.afterExport(); }
      if (CS.Nps) { CS.Nps.maybe(k); }
    }
  }
  function texts() {
    var pdf = isPdf(), web = isWeb();
    dlg.setAttribute("data-modo", mode); dlg.classList.toggle("xr-pdf", pdf || web);
    hH.textContent = pdf ? "Descargar PDF" : web ? "Descargar la web" : "Descargar SCORM";
    lead.textContent = pdf ? "Un PDF por idioma, con las diapositivas del curso." : web ? "Cada idioma es una web aparte, para colgarla en tu web. Sin plataforma no se guarda la nota." : "Cada idioma es un SCORM aparte. Súbelos a tu LMS como cursos distintos o, si tu LMS lo permite, como idiomas del mismo curso.";
    note.textContent = pdf ? "Un .zip con un PDF por idioma." : web ? "Un .zip con una web por idioma dentro." : "Un .zip con un SCORM por idioma dentro. Descomprímelo antes de subirlo.";
    help.hidden = pdf || web;
  }
  function paint() {
    texts();
    var rs = rows(), ready = rs.filter(function (r) { return r.ready; }).length;
    list.textContent = "";
    rs.forEach(function (r) {
      var inf = info(r), name = NATIVE[r.l];
      var nm = h("div", { class: "xr-n", lang: BCP[r.l] }, [document.createTextNode(name)]);
      if (r.orig) { nm.appendChild(document.createTextNode(" ")); nm.appendChild(h("span", { class: "xr-o", text: "(original)" })); }
      var dl = h("button", { type: "button", class: "xr-dl", "data-l": r.l, "aria-label": "Descargar " + name, title: "Descargar" }, [icon(D_DL, 20)]);
      if (!r.ready) {
        var why = whyText(r.st);
        dl.setAttribute("aria-disabled", "true"); dl.setAttribute("title", why); dl.setAttribute("aria-label", "Descargar " + name + ": " + why.charAt(0).toLowerCase() + why.slice(1));
      }
      dl.addEventListener("click", function () { if (dl.getAttribute("aria-disabled") === "true") { status.textContent = ""; status.appendChild(h("p", { class: "xr-why" }, [h("span", { lang: BCP[r.l], text: name }), document.createTextNode(": "), document.createTextNode(whyText(r.st))])); return; } go([r.l], false, dl); });
      var bin = isPdf() || isWeb() ? null : r.orig ? h("span", { class: "xr-sp" }) : h("button", { type: "button", class: "xr-rm", "data-l": r.l, "aria-label": "Quitar " + name, title: "Quitar idioma" }, [icon(D_BIN, 18)]);
      if (bin && !r.orig) { bin.addEventListener("click", function () { remove(r.l, bin); }); }
      var dot = ED() && ED().dot ? ED().dot(inf, false) : null;
      list.appendChild(h("li", { class: "xr-row", "data-l": r.l }, [
        h("div", { class: "xr-c1" }, [nm, h("div", { class: "xr-f", text: r.file })]),
        h("span", { class: "xr-s" }, [dot, h("span", { text: inf.short })]),
        dl, bin
      ]));
    });
    all.textContent = "Descargar todos (" + ready + ")";
    adv.textContent = "";
    if (!isPdf() && !isWeb() && CS.TraducirIA && CS.TraducirIA.avanzadas && I.multi(P())) { adv.appendChild(CS.TraducirIA.avanzadas()); }
  }
  async function go(langs, isAll, btn) {
    var fn = CS.App && (isPdf() ? CS.App.exportPdfLangs : CS.App.exportLangs);
    if (!langs.length || !fn) { return; }
    status.textContent = "";
    var r = await fn(langs, isAll, isWeb());
    if (!dlg.open) { return; }
    if (r) {
      did = isPdf() ? "pdf" : "scorm";
      status.appendChild(h("p", { text: "Se ha descargado «" + r.name + "»." }));
      if (r.big) { status.appendChild(h("p", { class: "xr-big", text: "Ojo: el paquete pesa más de 100 MB. Algunos LMS limitan el tamaño de subida (en Moodle lo decide la configuración del sitio): si no te deja subirlo, usa vídeos de YouTube o Vimeo en lugar de archivos." })); }
    }
    if (btn && document.contains(btn)) { try { btn.focus(); } catch (e) {  } }
  }
  function remove(l, btn) {
    var L = ED(); if (!L || !L.askRemove) { return; }
    L.askRemove(l, btn, {
      host: dlg,
      after: function () { if (!P() || !I.multi(P())) { X.close(); return; } paint(); },
      focus: function () { if (!dlg.open) { return false; } var f = dlg.querySelector(".xr-dl"); if (f) { f.focus(); } return true; },
      undone: function () { if (dlg && dlg.open) { return dlg.querySelector('.xr-rm[data-l="' + l + '"]'); } return null; }
    });
  }
  X.open = function (m) {
    if (!P() || !I.multi(P())) { return false; }
    mode = m === "pdf" || m === "web" ? m : "scorm";
    build(); paint(); status.textContent = "";
    var ex = $("dlg-export"); if (ex && ex.open) { ex.close(); }
    if (!dlg.open) { dlg.showModal(); }
    var first = dlg.querySelector(".xr-dl"); if (first) { first.focus(); }
    return true;
  };
  X.close = function () { if (dlg && dlg.open) { dlg.close(); } };
  X.isOpen = function () { return !!(dlg && dlg.open); };
  X.mode = function () { return mode; };
})();
