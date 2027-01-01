(function () {
  "use strict";
  var CS = window.CS, $ = CS.$, h = CS.h, E = CS.Editor;
  var App = CS.App = {};

  var drop = $("drop"), fileInput = $("file"), pick = $("pick"), progress = $("progress"), barfill = $("barfill"), progtext = $("progtext"), errorBox = $("error");
  var landing = $("landing"), editor = $("editor");
  Array.prototype.forEach.call(document.querySelectorAll(".compare .cgbtn"), function (b) {
    b.addEventListener("click", function () { var on = b.getAttribute("aria-expanded") !== "true", g = document.getElementById(b.getAttribute("aria-controls")); b.setAttribute("aria-expanded", String(on)); if (g) { g.classList.toggle("open", on); } });
  });
  var busy = false, pendingPptx = null;

  function showError(msg) { hideEmpty(); errorBox.classList.remove("ez-err"); errorBox.textContent = msg; errorBox.hidden = false; }
  function showFileError(msg) {
    hideEmpty(); errorBox.textContent = ""; errorBox.classList.add("ez-err");
    errorBox.appendChild(h("p", { class: "ez-err-t", text: "Ups, no he podido abrir el archivo" }));
    errorBox.appendChild(h("p", { class: "ez-err-m", text: msg }));
    var b = h("button", { type: "button", class: "btn ez-err-b", text: "Probar con otro" });
    b.addEventListener("click", function () { if (!busy) { fileInput.click(); } });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!busy) { fileInput.click(); } } });
    errorBox.appendChild(b);
    errorBox.hidden = false;
    var rr = errorBox.getBoundingClientRect();
    if (rr.bottom > window.innerHeight || rr.top < 0) {
      var quieto = window.CuriI18n && window.CuriI18n.reducedMotion ? window.CuriI18n.reducedMotion() : false;
      try { errorBox.scrollIntoView({ block: "nearest", behavior: quieto ? "auto" : "smooth" }); } catch (e) { errorBox.scrollIntoView(false); }
    }
  }
  function clearError() {
    var f = errorBox.contains(document.activeElement);
    errorBox.hidden = true; errorBox.textContent = ""; errorBox.classList.remove("ez-err"); hideEmpty();
    if (f && drop) { drop.focus(); }
  }
  var vacio = $("vacio"), vacioP = $("vacio-p");
  function hideEmpty() { if (vacio) { vacio.hidden = true; vacioP.textContent = ""; } }
  function showEmpty(msg) {
    if (!vacio) { showError(msg); return; }
    errorBox.hidden = true; errorBox.textContent = "";
    vacio.hidden = false; vacioP.textContent = "";
    setTimeout(function () { vacioP.textContent = msg; }, 60);
  }
  if (vacio) { $("vacio-subir").addEventListener("click", function () { if (!busy) { fileInput.click(); } });
    $("vacio-subir").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!busy) { fileInput.click(); } } }); }
  function setProgress(frac, text) {
    progress.hidden = false;
    barfill.style.width = Math.round(frac * 100) + "%";
    if (text) { progtext.textContent = text; }
  }
  function baseName(n) { return n.replace(/\.(pdf|pptx|lienzoo|curiosea)$/i, "").trim(); }
  function niceTitle(n) { var t = String(n || "").replace(/[_]+/g, " ").replace(/(^|\s)-+|-+(\s|$)/g, " ").replace(/-+/g, " ").replace(/\s+/g, " ").trim(); return t ? t.charAt(0).toLocaleUpperCase("es") + t.slice(1) : t; }
  App.niceTitle = niceTitle;

  function download(blob, filename) {
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("downloads").then(function (dl) {
        if (dl) { return dl.save({ filename: filename, data: blob }); }
        plainDownload(blob, filename);
      }).catch(function () {  });
      return;
    }
    plainDownload(blob, filename);
  }
  function plainDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey) { return; }
    var ds = [].slice.call(document.querySelectorAll("dialog[open]")).filter(function (d) { try { return d.matches(":modal"); } catch (x) { return false; } }), d = ds[ds.length - 1];
    if (!d || !d.contains(document.activeElement)) { return; }
    var f = [].slice.call(d.querySelectorAll("button, [href], input:not([type=hidden]), select, textarea, summary, video[controls], audio[controls], [tabindex]:not([tabindex='-1'])")).filter(function (x) { return !x.disabled && x.getClientRects().length && !x.closest("[inert],[hidden]") && getComputedStyle(x).visibility !== "hidden" && x.tabIndex >= 0; });
    if (!f.length) { return; }
    var a = document.activeElement;
    if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    else if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  });

  var dlg = $("dlg-msg"), lastFocus = null;
  function openDialog(d) { lastFocus = document.activeElement; if (!d.open) { d.showModal(); } }
  var closingByCode = false;
  function closeDialog(d) { if (d.open) { if (d === dlg) { closingByCode = true; } d.close(); } if (lastFocus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) {} } }
  var strictMsg = false;
  App.message = function (title, body, buttons, withProgress, focusFirst, strict) {
    strictMsg = !!strict;
    $("msg-h").textContent = title;
    var b = $("msg-body"); b.innerHTML = "";
    (Array.isArray(body) ? body : [body]).forEach(function (x) { if (x) { b.appendChild(typeof x === "string" ? h("p", { text: x }) : x); } });
    $("msg-progress").hidden = !withProgress;
    try { dlg.closedBy = withProgress || strict ? "none" : "any"; } catch (e) {  }
    $("msg-bar").style.width = "0";
    var acts = $("msg-actions"); acts.innerHTML = "";
    (buttons || []).forEach(function (bt) {
      acts.appendChild(h("button", { type: "button", class: "btn" + (bt.ghost ? " ghost" : "") + (bt.danger ? " danger-btn" : ""), text: bt.label,
        onclick: function () { strictMsg = false; closeDialog(dlg); if (bt.on) { bt.on(); } } }));
    });
    openDialog(dlg);
    var target = acts.querySelector(focusFirst ? "button:first-child" : "button:last-child");
    if (target) { target.focus(); }
  };
  App.progress = function (frac, text) {
    if (expInline) { expProgress(frac, text); return; }
    $("msg-bar").style.width = Math.round(frac * 100) + "%";
    if (text) { var b = $("msg-body"); b.innerHTML = ""; b.appendChild(h("p", { text: text, "aria-live": "polite" })); }
  };
  App.confirm = function (title, text, okLabel, onOk) {
    if (working) { return; }
    App.message(title, text, [{ label: "Cancelar", ghost: true }, { label: okLabel, danger: true, on: onOk }], false, true);
  };
  function progressOpen() { return $("msg-progress").hidden === false && !$("msg-actions").children.length; }
  dlg.addEventListener("cancel", function (e) { if (progressOpen() || strictMsg) { e.preventDefault(); } });
  dlg.addEventListener("close", function () {
    if (closingByCode) { closingByCode = false; return; }
    if (progressOpen() && working) { dlg.showModal(); }
  });

  App.openFile = function (file) { return handleFile(file); };
  App.openZip = async function (zip, name) {
    if (busy) { return null; }
    clearError();
    await runImport(name, function (p) { return CS.openProject(zip, p); }, "proyecto");
    return E.project || null;
  };
  App.showError = function (t) { showError(t); };
  App.showEmpty = function (t) { showEmpty(t); };
  App.isBusy = function () { return !!busy; };
  App.HOME_TITLE = document.title;
  async function handleFile(file) {
    if (busy || !file) { return; }
    clearError();
    var isPdfName = /\.pdf$/i.test(file.name);
    var maxMb = isPdfName ? CS.LIMITS.MB : CS.LIMITS.MB_VIDEO;
    if (file.size > maxMb * 1048576) {
      showFileError("El archivo pesa " + CS.mb(file.size) + ". El máximo es " + maxMb + " MB" + (isPdfName ? "." : " (" + CS.LIMITS.MB + " MB si es un PDF)."));
      return;
    }
    var buf;
    try { buf = await file.arrayBuffer(); } catch (e) { showFileError("No se ha podido leer el archivo."); return; }
    var kind = CS.sniff(buf);
    var ext = (file.name.split(".").pop() || "").toLowerCase();
    if (kind === "pdf" && file.size > CS.LIMITS.MB * 1048576) { showFileError("El PDF pesa " + CS.mb(file.size) + ". El máximo es " + CS.LIMITS.MB + " MB."); return; }
    if (kind === "pdf") { return runImport(file.name, function (p) { return CS.importPdf(buf, p); }, "pdf"); }
    if (kind === "ole") {
      showFileError(ext === "ppt" ? "Es un PowerPoint antiguo (.ppt). Ábrelo en PowerPoint y guárdalo como .pptx (o como PDF) para importarlo." : "Ese formato no es compatible. Elige un PDF o un archivo .pptx para continuar.");
      CS.track("pdf_error", { tipo: "ppt_antiguo" }); return;
    }
    if (kind === "zip") {
      var zip;
      try { zip = await window.JSZip.loadAsync(buf); } catch (e) { showFileError("El archivo está dañado o no es válido."); return; }
      if (zip.file("project.json")) { return runImport(file.name, function (p) { return CS.openProject(buf, p); }, "proyecto"); }
      if (zip.file("ppt/presentation.xml")) {
        pendingPptx = { buf: buf, name: file.name };
        pick.hidden = true;
        $("pptxname").textContent = file.name;
        $("pptxmode").hidden = false; if (CS.PptxAnim) { CS.PptxAnim.opciones($("pptxmode"), zip); }
        $("pptxmode").querySelector("input:checked").focus();
        return;
      }
      if (zip.file("ficha.json") && ext === "lzstories") { showFileError("Es una historia de Stories. Abre un curso y tráela con «Añadir diapositiva»."); return; }
      if (zip.file("imsmanifest.xml")) { showFileError("Es un paquete SCORM ya exportado (.zip). La herramienta no puede abrirlo para editarlo: abre el proyecto (.lienzoo) que guardaste o vuelve a importar el PDF o el PowerPoint original."); return; }
      showFileError(zip.file("word/document.xml") ? "Es un documento de Word. Guárdalo como PDF desde Word y arrastra el PDF." : "Ese archivo no es un PDF ni un PowerPoint (.pptx). Elige un PDF o un archivo .pptx para continuar.");
      return;
    }
    showFileError(ext === "pdf" ? "El archivo tiene extensión .pdf pero no es un PDF válido." : ext === "pptx" ? "El archivo tiene extensión .pptx pero no es un PowerPoint válido." : "Ese archivo no es un PDF ni un PowerPoint (.pptx). Elige un PDF o un archivo .pptx para continuar.");
    CS.track("pdf_error", { tipo: "formato" });
  }

  async function runImport(name, fn, kind) {
    busy = true;
    pick.hidden = true; $("pptxmode").hidden = true;
    setProgress(0, "Abriendo el archivo…");
    CS.clearAssets();
    try {
      await CS.loadFonts([]);
      var res = await fn(setProgress);
      var project = res.project;
      if (kind !== "proyecto") {
        var s0 = project.slides[0], t0 = s0 && s0.bg && s0.bg.asset && typeof s0.alt === "string" ? (s0.alt.split(/\n/).map(function (x) { return x.replace(/\s+/g, " ").trim(); }).filter(Boolean)[0] || "") : "";
        if (!t0 && s0 && s0.type === "content" && CS.contentTitle) { t0 = CS.contentTitle(s0).replace(/\s+/g, " ").trim(); }
        if (t0 && res.title && res.title !== t0 && res.title.indexOf(t0.replace(/-$/, "")) === 0) { t0 = res.title; }
        if (t0.length < 3 || t0.length > 120) { t0 = ""; }
        project.title = (t0 || niceTitle(baseName(name))).slice(0, 200) || CS.dflt("course", project.lang);
      }
      CS.track(kind === "pdf" ? "pdf_cargado" : kind === "pptx" ? "pptx_cargado" : "proyecto_abierto", { paginas: project.slides.length });
      openEditor(project);
      var pregunta = function () { if (res.plantilla && E.project === project) { CS.Tpl.Import.preguntar(res.plantilla); } };
      var PA = CS.PptxAnim, an = res.anim; if (an && PA.hay(an) && !(PA.corto(an) && !(res.warnings || []).length)) {
        App.message("Importación terminada", PA.cuerpo(an, res.warnings), (an.cons.length ? [{ label: "Quitar todas las animaciones", ghost: true, on: PA.quitaTodas }] : []).concat([{ label: "Entendido" }]));
        dlg.addEventListener("close", pregunta, { once: true });
      } else if (res.warnings && res.warnings.length) {
        App.message("Importación terminada con avisos", [h("ul", null, res.warnings.map(function (w) { return h("li", { text: w }); }))], [{ label: "Entendido" }]);
        dlg.addEventListener("close", pregunta, { once: true });
      } else { pregunta(); if (an && PA.hay(an)) { E.toast(PA.frase(an)); } }
    } catch (e) {
      if (e && e.vacio) { showEmpty(e.friendly); } else { showFileError((e && e.friendly) || "No se ha podido abrir el archivo. Prueba con otro."); }
      pick.hidden = false;
      CS.track("pdf_error", { tipo: (e && e.friendly) ? "validacion" : "desconocido" });
    } finally {
      progress.hidden = true;
      busy = false;
      fileInput.value = "";
    }
  }

  $("pptxgo").addEventListener("click", function () {
    if (!pendingPptx) { return; }
    var mode = document.querySelector("input[name=pmode]:checked").value;
    var p = pendingPptx; pendingPptx = null;
    runImport(p.name, function (pr) { return CS.importPptx(p.buf, mode, pr); }, "pptx");
  });
  $("pptxcancel").addEventListener("click", function () { pendingPptx = null; $("pptxmode").hidden = true; pick.hidden = false; drop.focus(); });
  var ll = $("losslist"); CS.PPTX_LOSSES.forEach(function (t) { ll.appendChild(h("li", { text: t })); });

  drop.addEventListener("click", function () { fileInput.click(); });
  drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } });
  fileInput.addEventListener("change", function () { handleFile(fileInput.files[0]); });
  ["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; handleFile(f); });
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("drop", function (e) { e.preventDefault(); });
  function blankCanvas() {
    CS.clearAssets();
    var p = CS.newProject({ w: CS.LIMITS.W, h: 540 });
    var s = CS.newContentSlide("#ffffff");
    var t = CS.newText(p, CS.ct("Título de tu curso", p.lang));
    t.y = 200; t.h = 90; t.style = CS.textStyle({ font: "DM Serif Display", size: 54, align: "center", valign: "middle", color: "#141414" });
    s.elements.push(t);
    p.slides.push(s);
    if (CS.Autosave && CS.Autosave.fresh) { CS.Autosave.fresh(p); }
    CS.loadFonts([]).then(function () { openEditor(p); });
  }
  App.blankCanvas = blankCanvas;
  if ($("blank")) { $("blank").addEventListener("click", blankCanvas); }
  $("blank-layout").addEventListener("click", function () {
    CS.clearAssets();
    var p = CS.newProject({ w: CS.LIMITS.W, h: 540 });
    var s = CS.newLayoutSlide("1");
    var t = CS.newCellElement("text", p.lang);
    t.title = CS.ct("Título de tu curso", p.lang); t.body = CS.ct("Una frase que diga qué va a aprender el alumno.", p.lang); t.size = "l"; t.align = "center";
    s.cells[0] = t;
    p.slides.push(s);
    if (CS.Autosave && CS.Autosave.fresh) { CS.Autosave.fresh(p); }
    CS.loadThemeFonts(p.theme).then(function () { openEditor(p); });
  });
  if ($("openproj")) { $("openproj").addEventListener("click", function () { fileInput.click(); }); }

  function openEditor(project) {
    landing.inert = true; landing.setAttribute("aria-hidden", "true"); landing.hidden = true;
    editor.hidden = false;
    document.body.classList.add("editing");
    E.open(project);
    App.showView("edit", true);
    CS.loadThemeFonts(project.theme).then(function () { if (E.project === project) { E.renderThumbs(true); E.redraw(); } });
    document.title = project.title + " · Editor SCORM | Lienzoo";
    $("ed-title").focus();
    if (CS.Autosave) { CS.Autosave.editorOpened(); }
    if (window.CuriI18n) { window.CuriI18n.courseOpened(project); }
  }
  App.courseLangs = CS.COURSE_LANGS.slice();
  App.setCourseLang = function (p, lang) {
    if (!p || E.project !== p || p.lang === lang) { return; }
    if (CS.History) { CS.History.commit(); }
    var old = p.lang; p.lang = CS.cl(lang);
    translateTf(p, old, p.lang);
    E.dirty = true;
    E.renderThumbs(); E.go(E.cur);
    if (CS.History) { CS.History.commit(); }
    if (CS.Autosave) { CS.Autosave.changed(); }
    E.announce("Botones del curso en " + CS.langNameEs(p.lang) + ".");
  };
  function closeEditor() {
    if (CS.Conversa) { CS.Conversa.stop(); }
    E.finishEditing();
    E.close();
    editor.hidden = true;
    landing.hidden = false; landing.inert = false; landing.removeAttribute("aria-hidden");
    document.body.classList.remove("editing");
    if (CS.Autosave) { CS.Autosave.closed(!E.dirty); }
    E.project = null; E.dirty = false;
    if (CS.Autosave) { CS.Autosave.reset(); }
    CS.clearAssets();
    pick.hidden = false;
    document.title = CS.App.HOME_TITLE;
    drop.focus();
  }
  $("btn-close").addEventListener("click", function () {
    if (working) { return; }
    if (E.dirty && CS.Carpeta && CS.Carpeta.active() && CS.Carpeta.state() !== "busy" && !CS.Carpeta.warn()) { CS.Carpeta.flush().then(askClose); return; }
    askClose();
  });
  function askClose() {
    if (!E.project) { return; }
    if (E.dirty) {
      if (CS.Autosave) { CS.Autosave.remind("close"); }
      App.message("¿Cerrar sin guardar copia?", ["Tienes cambios sin guardar en tu equipo. " + (CS.Autosave && CS.Autosave.enabled() && !(CS.Autosave.blocked && CS.Autosave.blocked()) ? "Hay una copia en este navegador, pero es provisional: se pierde si borras el historial o cambias de ordenador." : "Si cierras, se perderán."),
        "Para tenerlo seguro, pulsa «Guardar copia» y guarda el archivo .lienzoo en tu ordenador. Tu archivo se queda en tu equipo."], [
        { label: "Seguir editando", ghost: true },
        { label: "Guardar copia", ghost: true, on: function () { saveProject().then(function (ok) { if (ok) { closeEditor(); } }); } },
        { label: "Cerrar sin guardar copia", danger: true, on: closeEditor }], false, true);
    } else { closeEditor(); }
  }
  window.addEventListener("beforeunload", function (e) { if (E.project && E.dirty) { if (CS.Autosave) { CS.Autosave.saveNow(); CS.Autosave.remind("close"); } e.preventDefault(); e.returnValue = "Tienes cambios sin guardar en tu equipo. Si cierras, solo quedará la copia provisional de este navegador."; return e.returnValue; } });
  App.paintSaveState = function () {
    var b = $("btn-save");
    if (CS.Autosave) { CS.Autosave.paint(); }
    if (b) { b.setAttribute("aria-label", "Guardar copia"); if (E.project && E.dirty) { b.setAttribute("aria-description", "Hay cambios sin guardar"); } else { b.removeAttribute("aria-description"); } }
  };
  var titleTimer = null;
  App.syncCover = function (oldTitle, oldDur) {
    var p = E.project, s0 = p && p.slides[0]; if (!s0 || s0.type === "cover") { return false; }
    var ph = CS.ct("Título de tu curso", p.lang), nt = String(p.title || "").trim() || ph, dur = CS.Piezas ? CS.Piezas.durText(p) : "", ch = false;
    var isT = function (x) { x = String(x == null ? "" : x).trim(); return x === ph || (oldTitle != null && x === String(oldTitle).trim() && x !== ""); };
    if (s0.type === "layout" && s0.cells) {
      var c = s0.cells.find(function (x) { return x && x.kind === "text" && isT(x.title); });
      if (c) {
        if (c.title !== nt) { c.title = nt; ch = true; }
        if (dur !== (oldDur || "") || (dur && !c.eyebrow)) { if (!c.eyebrow || c.eyebrow === oldDur) { if (c.eyebrow !== dur) { c.eyebrow = dur; ch = true; } } }
      }
    } else if (s0.elements) {
      var t = s0.elements.find(function (x) { return x && x.kind === "shape" && typeof x.text === "string" && isT(x.text); });
      if (t) {
        if (t.text !== nt) { t.text = nt; ch = true; }
        var d = oldDur ? s0.elements.find(function (x) { return x && x !== t && x.kind === "shape" && x.text === oldDur; }) : null;
        if (d && dur) { d.text = dur; ch = true; }
        else if (d && !dur) { s0.elements.splice(s0.elements.indexOf(d), 1); ch = true; }
        else if (!d && dur && !s0.elements.some(function (x) { return x && x.kind === "shape" && x.text === dur; })) {
          var e = CS.newText(p, dur); e.y = t.y + t.h + 8; e.h = 40; e.style = CS.textStyle({ font: "Manrope", size: 20, align: "center", valign: "middle", color: "#505650" });
          s0.elements.push(e); ch = true;
        }
      }
    }
    return ch;
  };
  $("ed-title").addEventListener("input", function () {
    var oldT = E.project.title; E.project.title = this.value; if (App.syncCover(oldT, CS.Piezas ? CS.Piezas.durText(E.project) : "")) { titleTimer = titleTimer || 1; } E.dirty = true; document.title = (this.value || "Curso") + " · Editor SCORM | Lienzoo";
    clearTimeout(titleTimer);
    titleTimer = setTimeout(function () { var s = E.project && E.project.slides[E.cur]; if (s && (s.type === "cover" || E.cur === 0)) { E.renderSlide(); } E.renderThumbs(true); }, 300);
  });
  $("ed-title").addEventListener("blur", function () { if (!this.value.trim()) { this.value = E.project.title = CS.dflt("course"); } });

  var imgTarget = null;
  var imgRole = null;
  var imgAfter = null;
  App.pickImage = function (el, role, after, opt) {
    imgTarget = el; imgRole = role || null; imgAfter = after || null;
    if (!CS.Banco) { $("imgfile").click(); return; }
    var tgt = el, rl = imgRole, af = imgAfter;
    CS.Banco.open({ opener: document.activeElement, buscar: tgt && !rl && !tgt.asset ? tgt.busca : null, bank: rl !== "bg", needAlt: rl !== "bg" && rl !== "poster",
      cell: tgt && tgt.kind && E.project ? { slide: E.slideNow(), el: tgt } : null,
      pickFile: function () { imgTarget = tgt; imgRole = rl; imgAfter = af; $("imgfile").click(); },
      onFile: function (f) { imgTarget = tgt; imgRole = rl; imgAfter = af; placeFile(f); },
      onPick: function (res) { return placeRes(tgt, rl, af, res); },
      onPreset: opt && opt.onPreset ? opt.onPreset : null,
      library: opt && opt.library ? opt.library : null });
  };
  $("imgfile").addEventListener("change", async function () {
    var f = this.files[0]; this.value = "";
    if (!f) { return; }
    if (CS.Banco) { CS.Banco.close(); }
    placeFile(f);
  });
  async function placeFile(f) {
    if (f.size > 20 * 1048576) { App.message("Imagen demasiado grande", "La imagen pesa " + CS.mb(f.size) + ". El máximo es 20 MB.", [{ label: "Entendido" }]); return; }
    var id = null; CS.lastAssetError = "format";
    try { id = await CS.Img.addUserImage(f); CS.lastAssetError = null; } catch (e) { CS.lastAssetError = e && e.code === "phone" ? "phone" : e && e.code; id = null; }
    if (!id && CS.lastAssetError === "phone") { App.message("No es una imagen válida", CS.Img.errorText("phone"), [{ label: "Entendido" }]); return; }
    if (!id && CS.lastAssetError === "pixels") { App.message("Imagen demasiado grande", "La imagen tiene demasiados píxeles. El máximo es " + CS.LIMITS.MAX_IMG_MP + " megapíxeles (por ejemplo, 8000 × 5000).", [{ label: "Entendido" }]); return; }
    if (!id && CS.lastAssetError === "broken") { App.message("Imagen dañada", "No se ha podido abrir la imagen: parece incompleta o dañada. Prueba a guardarla de nuevo.", [{ label: "Entendido" }]); return; }
    if (!id) { App.message("No es una imagen válida", "Elige una imagen PNG, JPEG, GIF o WebP.", [{ label: "Entendido" }]); return; }
    if (imgTarget && imgRole === "bg") { imgTarget.asset = id; delete imgTarget.preset; if (!imgTarget.veil) { imgTarget.veil = { dark: false, a: 0.7 }; } E.touch(); E.showImages(); if (imgAfter) { imgAfter(); } }
    else if (imgTarget && imgRole === "poster") { imgTarget.poster = id; E.touch(); E.showImages(); E.renderProps(); if (imgAfter) { imgAfter(); } }
    else if (imgTarget) { imgTarget.asset = id; delete imgTarget.busca; if (imgTarget.ej && imgTarget.dec) { delete imgTarget.dec; }
      CS.Banco && CS.Banco.clearMeta(imgTarget);
      E.touch(); E.showImages(); E.renderProps(); if (imgAfter) { imgAfter(); } }
    else { E.addElement(CS.newImage(E.project, id)); }
  }
  async function placeRes(tgt, rl, af, res) {
    if (res && res.av && CS.Narracion) { return CS.Narracion.place(tgt, res.av); }
    var id = res.assetId || null;
    if (!id) {
      try { id = await CS.Img.addUserImage(res.blob); }
      catch (e) { App.message("No se ha podido añadir la imagen", CS.Img.errorText(e && e.code), [{ label: "Entendido" }]); return; }
    }
    if (!E.project) { return; }
    CS.History.step(function () {
      if (res.credit) { CS.Banco.setCredit(E.project, id, res.credit); }
      if (tgt && rl === "bg") { tgt.asset = id; delete tgt.preset; if (!tgt.veil) { tgt.veil = { dark: false, a: res.bank ? 0 : 0.7 }; } }
      else if (tgt && rl === "poster") { tgt.poster = id; }
      else if (tgt) { tgt.asset = id; delete tgt.busca; CS.Banco.applyMeta(tgt, res); }
      else { var ne = CS.newImage(E.project, id); if (res.alt) { ne.alt = res.alt; } if (res.dec && res.bank && res.bank.t === "b") { ne.dec = true; } if (res.bank && res.bank.t === "i") { ne.bank = JSON.parse(JSON.stringify(res.bank)); } E.addElement(ne); }
    });
    E.touch(); E.showImages();
    if (tgt && rl !== "bg") { E.renderProps(); }
    if (af) { af(); }
    else if (tgt && tgt.kind === "image" && res.credit && !res.dec) { var a = $("p-calt"); if (a) { a.focus(); } }
    E.announce(res.credit && res.credit.s === "banco" ? "Foto del banco añadida al curso. Su licencia y su origen quedan guardados en el proyecto." : res.credit ? "Imagen de Pixabay añadida al curso. Su autor queda en los créditos del curso." : res.bank && res.bank.t === "p" ? "Personaje añadido. Es decorativo: si su gesto importa, escribe su texto alternativo." : "Imagen añadida al curso.");
  }
  var vdlg = $("dlg-video"), videoTarget = null, vRun = 0;
  vdlg.addEventListener("close", function () { vRun++; $("vid-ok").disabled = false; });
  function vErr(msg) { $("vid-err").textContent = msg; $("vid-err").hidden = !msg; }
  function vMode() { var m = document.querySelector("input[name=vsrc]:checked").value; $("vid-file-f").hidden = m !== "file"; $("vid-cap-f").hidden = m !== "file"; $("vid-url-f").hidden = m !== "embed"; return m; }
  document.querySelectorAll("input[name=vsrc]").forEach(function (r) { r.addEventListener("change", function () { vMode(); vErr(""); }); });
  var videoNew = null, videoAfter = null;
  App.openVideo = function (el, onNew, after) {
    videoTarget = el || null; videoNew = !el && typeof onNew === "function" ? onNew : null; videoAfter = el && typeof after === "function" ? after : null;
    $("video-form").reset(); vErr("");
    var ph = !!el && el.source === "file" && !CS.media.has(el.media);
    $("vid-h").textContent = el && !ph ? "Cambiar el vídeo" : "Añadir un vídeo";
    $("vid-ok").textContent = el && !ph ? "Guardar cambios" : "Añadir vídeo";
    if (el) {
      document.querySelector("input[name=vsrc][value=" + el.source + "]").checked = true;
      $("vid-title").value = ph ? "" : el.title || "";
      if (el.source === "embed") { $("vid-url").value = el.page || el.url; }
    }
    vMode();
    openDialog(vdlg);
    document.querySelector("input[name=vsrc]:checked").focus();
  };
  $("add-video").addEventListener("click", function () { App.openVideo(null); });
  $("vid-cancel").addEventListener("click", function () { closeDialog(vdlg); });
  $("video-form").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var run = ++vRun;
    function gone() { return run !== vRun || !vdlg.open; }
    var mode = vMode(), title = $("vid-title").value.trim();
    var o = { source: mode, title: title || "Vídeo" };
    if (mode === "embed") {
      var emb = CS.embedUrl($("vid-url").value);
      if (!emb) { vErr("Ese enlace no es de un vídeo de YouTube o Vimeo. Copia la dirección del vídeo (por ejemplo https://www.youtube.com/watch?v=… o https://vimeo.com/…)."); $("vid-url").focus(); return; }
      o.url = emb.url; o.page = emb.page; o.provider = emb.provider;
      CS.track("video_anadido", { tipo: emb.provider === "YouTube" ? "youtube" : "vimeo" });
      if (!title) { o.title = CS.ct("Vídeo de {x}").replace("{x}", function () { return emb.provider; }); }
    } else {
      var f = $("vid-file").files[0];
      if (!f && !(videoTarget && videoTarget.source === "file" && CS.media.has(videoTarget.media))) { vErr("Elige un archivo de vídeo."); $("vid-file").focus(); return; }
      if (f) {
        var others = CS.mediaBytes(E.project) - (videoTarget && videoTarget.media && CS.media.get(videoTarget.media) ? CS.media.get(videoTarget.media).blob.size : 0);
        if (others + f.size > CS.LIMITS.COURSE_VIDEO_MB * 1048576) { vErr("Con este vídeo el curso pasaría de " + CS.LIMITS.COURSE_VIDEO_MB + " MB de vídeo (ya lleva " + CS.mb(others) + "). Usa un vídeo más ligero o un enlace de YouTube o Vimeo."); return; }
        $("vid-ok").disabled = true; vErr("");
        var id = await CS.addVideo(f);
        if (gone()) { if (id) { CS.media.delete(id); } return; }
        var probe = id ? await CS.probeVideo(CS.media.get(id).blob, true) : null;
        if (gone()) { if (id) { CS.media.delete(id); } return; }
        $("vid-ok").disabled = false;
        if (!id) { vErr(CS.lastAssetError === "size" ? "El vídeo pesa " + CS.mb(f.size) + ". El máximo es " + CS.LIMITS.VIDEO_MB + " MB." : (CS.lastAssetError === "damaged" ? "Este navegador no puede reproducir ese vídeo: parece dañado o incompleto." : CS.lastAssetError === "codec" ? "Ese vídeo usa un códec que no todos los navegadores reproducen. Conviértelo a MP4 con H.264 y AAC (o WebM con VP9 y Opus)." : "Ese archivo no es un vídeo MP4 ni WebM (se comprueba su contenido, no la extensión).")); return; }
        if (!probe) { CS.media.delete(id); vErr("Este navegador no puede reproducir ese vídeo (puede estar dañado o usar un códec no compatible). Conviértelo a MP4 con H.264 y AAC."); return; }
        o.media = id;
        if (probe.poster) { o.poster = await CS.addAsset(probe.poster, null, { trusted: true }); }
        if (gone()) { CS.media.delete(id); if (o.poster) { CS.removeAsset(o.poster); } return; }
        if (CS.Medios) { var ya = await CS.Medios.igual(CS.media.get(id).blob, CS.media.get(id).type, id); CS.media.get(id).h = ya.h; if (ya.id) { CS.media.delete(id); o.media = id = ya.id; } if (gone()) { return; } }
        if (!title) { o.title = f.name.replace(/\.[^.]+$/, "").slice(0, 200) || "Vídeo"; }
        CS.track("video_anadido", { tipo: "archivo", mb: Math.round(f.size / 1048576) });
      } else { o.media = videoTarget.media; o.captions = videoTarget.captions; o.poster = videoTarget.poster; }
      var c = $("vid-cap").files[0];
      if (c) {
        var cid = await CS.addCaptions(c);
        if (gone()) { if (cid) { CS.media.delete(cid); } return; }
        if (!cid) { vErr("Los subtítulos deben ser un archivo WebVTT (.vtt) que empiece por «WEBVTT»."); return; }
        o.captions = cid;
      }
    }
    closeDialog(vdlg);
    if (videoTarget) {
      if (o.source === "embed" && videoTarget.source === "file") { o.poster = null; }
      if (o.source === "file" && !o.poster) { o.poster = videoTarget.poster; }
      ["source", "media", "captions", "url", "page", "provider", "title", "poster"].forEach(function (k) { videoTarget[k] = o[k] != null ? o[k] : (k === "captions" || k === "media" || k === "poster" ? null : ""); });
      delete videoTarget.ph;
      if (videoTarget.source !== "file") { videoTarget.required = false; }
      E.touch(); E.showImages(); E.renderSlide();
      if (videoAfter) { var af = videoAfter; videoAfter = null; af(); }
    } else if (videoNew) {
      var cb = videoNew; videoNew = null; cb(o);
    } else {
      E.addVideo(o);
    }
  });
  var capInput = h("input", { type: "file", accept: ".vtt,text/vtt", hidden: true }), capTarget = null;
  document.body.appendChild(capInput);
  App.pickCaptions = function (el) { capTarget = el; capInput.click(); };
  capInput.addEventListener("change", async function () {
    var f = capInput.files[0]; capInput.value = "";
    if (!f || !capTarget) { return; }
    var id = await CS.addCaptions(f);
    if (!id) { App.message("Subtítulos no válidos", "Elige un archivo WebVTT (.vtt) que empiece por «WEBVTT».", [{ label: "Entendido" }]); return; }
    capTarget.captions = id; E.touch(); E.renderProps();
  });

  var VIEWS = { edit: "view-edit", design: "view-design", config: "view-config" };
  var NAV = { edit: "nav-edit", design: "nav-design", config: "btn-settings" };
  App.view = "edit";
  App.showView = function (name, noFocus) {
    if (name === "export") { if (App.view !== "edit") { App.showView("edit", true); } if (App.openExport) { App.openExport(); } return; }
    var dx = $("dlg-export"); if (dx && dx.open) { dx.close(); }
    if (!VIEWS[name]) { name = "edit"; }
    if (CS.Conversa) { CS.Conversa.calla(); }
    E.finishEditing();
    if (App.view === "design" && name !== "design") { CS.History.commit(); }
    if (App.view === "config" && name !== "config") { CS.History.commit(); if (name !== "edit") { E.renderThumbs(true); } }
    App.view = name;
    Object.keys(VIEWS).forEach(function (k) {
      $(VIEWS[k]).hidden = k !== name;
      var b = $(NAV[k]);
      if (k === name) { b.setAttribute("aria-current", "page"); } else { b.removeAttribute("aria-current"); }
    });
    if (name === "config") { fillSettings(); App.enterSettings(); }
    if (name === "design") { fillDesign(); }
    if (name === "edit") { E.renderSlide(); }
    if (!noFocus) {
      var f = name === "edit" ? null : $(VIEWS[name]).querySelector("h2");
      if (f) { f.tabIndex = -1; f.focus(); }
    }
  };
  App.refreshViews = function () { if (App.view === "design") { fillDesign(); } if (App.view === "config") { fillSettings(); } var dx = $("dlg-export"); if (dx && dx.open) { fillExport(); } };
  $("nav-edit").addEventListener("click", function () { App.showView("edit"); var b = document.querySelector("#thumbs [aria-current=true]"); if (b) { b.focus(); } });
  $("nav-design").addEventListener("click", function () { App.showView("design"); });
  ["view-design", "view-config"].forEach(function (id) {
    $(id).addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || document.querySelector("dialog[open]") || e.defaultPrevented) { return; }
      e.preventDefault();
      var from = App.view;
      if (from === "config") { App.discardSettings(); E.renderThumbs(true); E.announce("Cambios de configuración descartados."); }
      App.showView("edit", true);
      var b = $(NAV[from]); if (b) { b.focus(); }
    });
  });

  var cfgEntry = null;
  function fillSettings() {
    var p = E.project;
    $("set-title").value = p.title; $("set-lang").value = p.lang;
    $("set-dur").value = CS.Piezas && CS.Piezas.dur(p) ? String(p.duration) : ""; $("set-dur").removeAttribute("aria-invalid"); $("set-dur-err").hidden = true;
    $("set-pass").value = String(p.passScore); $("set-attempts").value = String(p.attempts); $("set-credit").checked = p.credit;
    document.querySelector("input[name=set-nav][value=" + (p.nav === "seq" ? "seq" : "free") + "]").checked = true;
    document.querySelector("input[name=set-resume][value=" + (p.resume === "go" ? "go" : "ask") + "]").checked = true;
    $("set-pb").value = CS.PB_MODES.indexOf(p.progressBar) >= 0 ? p.progressBar : "pct";
    $("set-flow").value = p.flow === "vertical" ? "vertical" : "slides";
    if (CS.Anim) { CS.Anim.fillSettings(p); }
    if (CS.EdIdiomas) { CS.EdIdiomas.refresh(); }
    $("set-a11y").checked = p.a11y !== false;
    $("set-a11yreq").checked = p.a11yReq !== false;
    document.querySelector("input[name=set-entry][value=" + (p.entry === "normal" || p.entry === "a11y" ? p.entry : "ask") + "]").checked = true;
    $("set-mobvert").checked = p.mobileVertical !== false;
    var am = $("set-amode") && $("set-amode").querySelector('input[value="' + amodeOf(p) + '"]'); if (am) { am.checked = true; }
    paintFlowExtras();
    $("set-menu").checked = p.menu !== false;
    $("set-ixfix").checked = CS.Pretest.ixOn(p);
    $("set-keep").value = p.keep === "best" ? "best" : "last";
    document.querySelector("input[name=set-comp][value=" + (CS.Quiz.on(p) ? "quiz" : "view") + "]").checked = true;
    $("set-shuffle").checked = p.shuffle === true;
    $("set-inter").checked = p.lmsInter === true;
    $("set-pre").checked = CS.Pretest.on(p); $("set-pre-pct").value = String(CS.Pretest.pct(p));
    fillResultImages();
    paintGradedCount();
  }
  function resultSlide(create) {
    var p = E.project, r = p.slides.filter(function (x) { return x.type === "result"; })[0];
    if (!r && create) { r = CS.newResult(); p.slides.push(r); E.renderThumbs(); }
    return r || null;
  }
  function fillResultImages() {
    var box = $("set-resimg-slots");
    box.innerHTML = "";
    var r = resultSlide(false) || CS.newResult(), live = !!resultSlide(false);
    CS.Img.slots(r).filter(function (sl) { return sl.key !== "endImg"; }).forEach(function (sl) {
      box.appendChild(CS.ImagePicker.field(sl, { detached: !live, onChange: function (kind) {
        if (live) { E.dirty = true; if (kind === "image") { CS.History.commit(); E.renderThumbs(true); } return; }
        if (!live) { var real = resultSlide(true); if (sl.owner[sl.key]) { real[sl.key] = sl.owner[sl.key]; } live = true; r = real; fillResultImages();
          var t = $("set-resimg-slots").querySelector('.imgpick[data-slot="' + sl.id + '"] textarea'); if (t) { t.focus(); } }
        E.dirty = true;
      } }));
    });
  }
  function paintGradedCount() {
    var p = E.project, nq = CS.Quiz.count(p), box = $("set-graded"), on = CS.Quiz.on(p);
    if (!box) { return; }
    $("set-quiz").hidden = !on;
    box.hidden = true;
    box.textContent = on ? "Solo puntúan las preguntas del cuestionario final (ahora: " + nq + (nq === 1 ? " pregunta" : " preguntas") + "). Las preguntas que pongas en el resto del curso son de repaso: ayudan a practicar y no cuentan para la nota." :
      "El curso se completa al ver todas las diapositivas y termina en «Has llegado al final». Las preguntas del curso son de repaso: ayudan a practicar y no cuentan para la nota.";
    var w = CS.Quiz.warnings(p), m = $("set-pass-msg");
    m.textContent = on && w.length ? w.map(function (x) { return x.text; }).join(" ") : "";
    m.className = on && w.length ? "msg warn" : "hint";
    paintPretest();
  }
  var preNote = "";
  function paintPretest() {
    var p = E.project, on = CS.Pretest.on(p), m = $("set-pre-msg");
    $("set-pre-box").hidden = !on;
    if (!m) { return; }
    $("set-pre-pct").min = String(CS.Pretest.minPct(p));
    var w = [preNote, CS.Pretest.settingsWarn(p)].filter(Boolean).join(" ");
    m.textContent = w || "Se recomienda un 80 %. Se puede usar con o sin cuestionario final: sin él, el curso se completa al ver lo que no ha superado.";
    m.className = w ? "msg warn" : "hint";
  }
  function translateTf(p, from, to) {
    if (from === to) { return; }
    var map = {};
    CS.COURSE_LANGS.forEach(function (l) { if (l !== to) { ["Verdadero", "Falso"].forEach(function (k) { var t = CS.ct(k, l); if (t !== CS.ct(k, to)) { map[t] = CS.ct(k, to); } }); } });
    p.slides.forEach(function (s) { if (s.type === "question" && s.qtype === "truefalse") { s.options.forEach(function (o) { if (Object.prototype.hasOwnProperty.call(map, o.text)) { o.text = map[o.text]; } }); } });
  }
  function paintFlowExtras() {
    var vert = $("set-flow").value === "vertical";
    $("set-mobwrap").hidden = vert; $("set-verthint").hidden = !vert;
    var a = $("set-a11y").checked; $("set-entry").hidden = !a; $("set-entry-h").hidden = !a;
  }
  function applySettings(ev) {
    var srcId = ev && ev.target ? ev.target.id || ev.target.name || "" : "";
    if (CS.History && (!(ev && ev.type === "input") || srcId !== lastSetSrc)) { CS.History.commit(); }
    lastSetSrc = ev && ev.type === "input" ? srcId : "";
    var typingPct = !!(ev && ev.type === "input" && ev.target && ev.target.id === "set-pre-pct");
    var p = E.project;
    p.title = $("set-title").value.trim() || CS.dflt("course");
    var oldLang = p.lang;
    p.lang = CS.cl($("set-lang").value);
    if (String($("set-pass").value).trim() !== "" && isFinite(parseFloat($("set-pass").value))) { p.passScore = Math.round(CS.num($("set-pass").value, 0, 100, 80)); }
    p.attempts = Math.round(CS.num($("set-attempts").value, 0, 5, 0));
    p.credit = $("set-credit").checked;
    p.nav = document.querySelector("input[name=set-nav]:checked").value === "seq" ? "seq" : "free";
    p.resume = document.querySelector("input[name=set-resume]:checked").value === "go" ? "go" : "ask";
    p.progressBar = CS.PB_MODES.indexOf($("set-pb").value) >= 0 ? $("set-pb").value : "pct";
    if ($("set-flow").value === "vertical") { p.flow = "vertical"; } else { delete p.flow; }
    if (CS.Anim) { CS.Anim.readSettings(p); }
    p.a11y = $("set-a11y").checked;
    var en = document.querySelector("input[name=set-entry]:checked").value;
    if (en === "normal" || en === "a11y") { p.entry = en; } else { delete p.entry; }
    if ($("set-mobvert").checked) { delete p.mobileVertical; } else { p.mobileVertical = false; }
    paintFlowExtras();
    var reqWas = p.a11yReq !== false;
    p.a11yReq = $("set-a11yreq").checked;
    if (reqWas !== p.a11yReq) { E.renderThumbs(); }
    p.menu = $("set-menu").checked;
    p.keep = $("set-keep").value === "best" ? "best" : "last";
    p.shuffle = $("set-shuffle").checked;
    if ($("set-inter").checked) { p.lmsInter = true; } else { delete p.lmsInter; }
    var pv = $("set-pre-pct").value;
    if (String(pv).trim() !== "" && isFinite(parseFloat(pv)) && (!typingPct || parseFloat(pv) >= CS.Pretest.minPct(p))) { p.pretestPct = Math.round(CS.num(pv, 1, 100, 80)); }
    var preOn = $("set-pre").checked;
    if (preOn !== CS.Pretest.on(p)) {
      CS.Pretest.setOn(p, preOn);
      E.cur = CS.clamp(E.cur, 0, p.slides.length - 1);
      E.renderThumbs();
      E.announce(preOn ? "Cuestionario inicial activado: se ha añadido " + CS.Pretest.where(p) + " la sección «Cuestionario inicial» con «Tu itinerario»." : "Cuestionario inicial desactivado. Sus preguntas pasan a ser de repaso y se conservan.");
    }
    var ixOn = $("set-ixfix").checked;
    if (ixOn !== CS.Pretest.ixOn(p)) {
      CS.Pretest.setIndex(p, ixOn, true);
      E.cur = CS.clamp(E.cur, 0, p.slides.length - 1);
      E.renderThumbs();
      E.announce(ixOn ? (CS.Pretest.converted ? "Tu índice de la diapositiva " + CS.Pretest.converted + " pasa a ser el índice fijo, " + CS.Pretest.ixWhere(p) + ". Se actualiza solo con las secciones." : "Índice añadido " + CS.Pretest.ixWhere(p) + ". Se actualiza solo con las secciones.") : "Índice quitado.");
    }
    var mode = document.querySelector("input[name=set-comp]:checked").value === "quiz" ? "quiz" : "view";
    if (mode !== (CS.Quiz.on(p) ? "quiz" : "view")) {
      CS.Quiz.setMode(p, mode);
      E.cur = CS.clamp(E.cur, 0, p.slides.length - 1);
      E.renderThumbs();
      E.announce(mode === "quiz" ? "El curso se completa al aprobar el cuestionario final. Se ha añadido al final la sección «Cuestionario final»." : "El curso se completa al ver todas las diapositivas. Las preguntas del cuestionario pasan a ser de repaso y se conservan.");
    }
    if (!typingPct && CS.Pretest.fixPct(p)) {
      preNote = "Se ha subido al " + p.pretestPct + " %: con cuestionario final, superar una sección no puede pedir menos que la nota mínima.";
      $("set-pre-pct").value = String(p.pretestPct); E.announce(preNote);
    }
    paintGradedCount();
    translateTf(p, oldLang, p.lang);
    $("ed-title").value = p.title;
    document.title = p.title + " · Editor SCORM | Lienzoo";
    E.dirty = true;
    if (CS.History && !(ev && ev.type === "input")) { CS.History.commit(); }
  }
  var lastSetSrc = "";
  function amodeOf(p) { return p.a11y === false ? "off" : p.entry === "a11y" ? "always" : p.entry === "normal" ? "btn" : "ask"; }
  (function initConfigTabs() {
    lzTabs($("view-config").querySelector('[role="tablist"]'));
    var box = $("set-amode"); if (!box) { return; }
    box.addEventListener("change", function (e) {
      var v = e.target.value, en = v === "always" ? "a11y" : v === "btn" ? "normal" : "ask";
      $("set-a11y").checked = v !== "off";
      var r = document.querySelector("input[name=set-entry][value=" + en + "]"); if (r) { r.checked = true; }
      if (v === "off") { var r2 = document.querySelector("input[name=set-entry][value=ask]"); if (r2) { r2.checked = true; } }
      applySettings(e);
    });
    ["set-dur-h", "set-mobvert-h", "set-pb-h", "set-anim-in-h", "set-anim-tr-h", "set-a11yreq-h", "set-entry-h", "set-ixfix-h", "set-inter-h", "set-pre-help"].forEach(function (id) {
      var x = $(id); if (!x) { return; }
      x.classList.add("lz-tip");
      var ctl = document.querySelector('[aria-describedby~="' + id + '"]'), lab = ctl && (ctl.closest("label") || document.querySelector('label[for="' + ctl.id + '"]') || ctl.closest("fieldset") && ctl.closest("fieldset").querySelector("legend"));
      if (lab && !lab.title) { lab.title = x.textContent.trim(); }
    });
    [].forEach.call($("view-config").querySelectorAll("p.hint:not([role]):not(#set-anim-quita-h), p.msg.info:not([role]), .anim-cfg .msg:not([role])"), function (x) {
      if (x.classList.contains("lz-tip")) { return; }
      x.classList.add("lz-tip");
      var prev = x.previousElementSibling, lab = prev && (prev.matches("label, legend, h3, h4") ? prev : prev.querySelector("label, legend, b"));
      if (lab && !lab.title) { lab.title = x.textContent.trim(); }
    });
    [].forEach.call($("view-config").querySelectorAll(".modes .mode small"), function (s) { var l = s.closest("label"); if (l && !l.title) { l.title = s.textContent.trim(); } s.classList.add("lz-tip"); });
  })();
  App.openSettings = function () { App.showView("config"); };
  var cfgMark = null;
  App.enterSettings = function () {
    if (CS.History) { CS.History.commit(); cfgMark = CS.History.mark(); }
    var p = E.project;
    var rr = resultSlide(false);
    cfgEntry = JSON.stringify({ title: p.title, lang: p.lang, passScore: p.passScore, attempts: p.attempts, credit: p.credit, nav: p.nav, a11y: p.a11y, a11yReq: p.a11yReq !== false, entry: p.entry || "ask", mobileVertical: p.mobileVertical !== false, menu: p.menu, keep: p.keep, resume: p.resume === "go" ? "go" : "ask", progressBar: p.progressBar || "pct", flow: p.flow === "vertical" ? "vertical" : "slides",
      animIn: p.animIn || null, animTr: p.animTr || null,
      lmsInter: p.lmsInter === true,
      completion: p.completion, shuffle: p.shuffle === true, showCorrect: p.showCorrect !== false, quizIntro: p.quizIntro || null, slidesJson: JSON.stringify(p.slides),
      pretest: p.pretest === true, pretestPct: CS.Pretest.pct(p), ptIntro: p.ptIntro || null,
      fixedIndex: p.fixedIndex === undefined ? null : p.fixedIndex, fixedIndexManual: p.fixedIndexManual === true, ptAfterCover: p.ptAfterCover === true,
      res: rr ? { id: rr.id, passImg: rr.passImg || null, failImg: rr.failImg || null } : null, nres: p.slides.length });
  };
  App.discardSettings = function () {
    if (!cfgEntry) { return; }
    if (CS.History) { CS.History.commit(); }
    var o = JSON.parse(cfgEntry), p = E.project, oldLang = p.lang;
    var res = o.res, nres = o.nres; delete o.res; delete o.nres;
    var sj = o.slidesJson; delete o.slidesJson;
    var slidesBack = o.completion !== p.completion || o.pretest !== (p.pretest === true) || o.fixedIndex !== (p.fixedIndex === undefined ? null : p.fixedIndex) || o.fixedIndexManual !== (p.fixedIndexManual === true) || o.ptAfterCover !== (p.ptAfterCover === true);
    Object.keys(o).forEach(function (k) { p[k] = o[k]; });
    if (p.ptIntro == null) { delete p.ptIntro; }
    if (p.quizIntro == null) { delete p.quizIntro; }
    if (p.fixedIndex == null) { delete p.fixedIndex; } if (!p.fixedIndexManual) { delete p.fixedIndexManual; } if (!p.ptAfterCover) { delete p.ptAfterCover; }
    if (p.entry !== "normal" && p.entry !== "a11y") { delete p.entry; }
    if (p.mobileVertical !== false) { delete p.mobileVertical; }
    if (!p.animIn) { delete p.animIn; } if (!p.animTr) { delete p.animTr; }
    if (p.lmsInter !== true) { delete p.lmsInter; }
    if (p.flow !== "vertical") { delete p.flow; }
    if (slidesBack) { p.slides = JSON.parse(sj); E.cur = CS.clamp(E.cur, 0, p.slides.length - 1); E.renderThumbs(); }
    var rr = resultSlide(false);
    if (rr && !res && p.slides.length > nres) { p.slides.splice(p.slides.indexOf(rr), 1); E.renderThumbs(); }
    else if (rr && res && rr.id === res.id) { ["passImg", "failImg"].forEach(function (k) { if (res[k]) { rr[k] = res[k]; } else { delete rr[k]; } }); }
    translateTf(p, oldLang, p.lang);
    $("ed-title").value = p.title;
    E.dirty = true;
    cfgEntry = null;
    if (CS.History && cfgMark) { CS.Quiz.norm(p); if (CS.Sections) { CS.Sections.norm(); } CS.History.rollback(cfgMark); }
    cfgMark = null;
  };
  $("btn-settings").addEventListener("click", App.openSettings);
  ["set-title", "set-pass", "set-pre-pct"].forEach(function (id) { $(id).addEventListener("input", applySettings); });
  $("set-dur").addEventListener("input", function () {
    var v = CS.Piezas.parseDur($("set-dur").value), p = E.project, bad = v === null;
    $("set-dur").setAttribute("aria-invalid", bad ? "true" : "false"); $("set-dur-err").hidden = !bad;
    if (bad || v === CS.Piezas.dur(p)) { return; }
    CS.History.commit();
    var oldD = CS.Piezas.durText(p);
    if (v) { p.duration = v; } else { delete p.duration; }
    var chD = App.syncCover(p.title, oldD), nD = CS.Piezas.durText(p);
    if (oldD) { p.slides.forEach(function (sl) { (sl.cells || []).forEach(function (c) { if (c && c.kind === "text" && typeof c.eyebrow === "string" && c.eyebrow.slice(-(oldD.length + 3)) === " · " + oldD) { c.eyebrow = c.eyebrow.slice(0, -(oldD.length + 3)) + (nD ? " · " + nD : ""); chD = true; } }); }); }
    if (chD) { E.renderThumbs(true); E.renderSlide(); }
    E.dirty = true; CS.History.commit(); if (CS.Autosave) { CS.Autosave.changed(); }
  });
  $("set-dur").addEventListener("change", function () { if (CS.Piezas.parseDur($("set-dur").value) === null) { return; } $("set-dur").value = CS.Piezas.dur(E.project) ? String(E.project.duration) : ""; });
  $("set-pre-pct").addEventListener("change", function () {
    var v = $("set-pre-pct").value, p = E.project, ok = CS.Pretest.pct(p);
    if (String(v) !== String(ok)) {
      var lo = CS.Pretest.minPct(p);
      preNote = String(v).trim() === "" ? "El % no puede quedar vacío: sigue en " + ok + " %." : "El % tiene que estar entre " + lo + " y 100" + (lo > 1 ? " (con cuestionario final, como mínimo la nota mínima)" : "") + ": se queda en " + ok + " %.";
      $("set-pre-pct").value = String(ok); E.announce(preNote); paintPretest();
    }
  });
  $("set-pre-pct").addEventListener("input", function () { preNote = ""; });
  $("set-pass").addEventListener("change", function () {
    var v = $("set-pass").value, p = E.project;
    if (String(v) !== String(p.passScore)) { $("set-pass").value = String(p.passScore); E.announce(String(v).trim() === "" ? "La nota mínima no puede quedar vacía: sigue en " + p.passScore + " %." : "Nota mínima: " + p.passScore + " % (entre 0 y 100, sin decimales)."); paintGradedCount(); }
  });
  ["set-lang", "set-attempts", "set-credit", "set-a11y", "set-a11yreq", "set-mobvert", "set-menu", "set-ixfix", "set-keep", "set-pb", "set-flow", "set-shuffle", "set-inter", "set-pre"].forEach(function (id) { $(id).addEventListener("change", applySettings); });
  document.querySelectorAll("input[name=set-nav], input[name=set-comp], input[name=set-resume], input[name=set-entry], input[name=set-anim-in], input[name=set-anim-tr]").forEach(function (r) { r.addEventListener("change", applySettings); });
  $("set-cancel").addEventListener("click", function () { App.discardSettings(); App.showView("edit", true); E.renderThumbs(true); E.announce("Cambios de configuración descartados."); $("btn-settings").focus(); });
  $("settings-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    applySettings();
    cfgEntry = null;
    App.showView("edit", true);
    E.renderThumbs(true); E.renderSlide();
    E.announce("Configuración guardada.");
    $("btn-settings").focus();
  });

  var designTimer = 0;
  function themeChanged() {
    var p = E.project;
    p.accent = p.theme.primary;
    CS.syncThemeTokens(p);
    E.dirty = true;
    paintDesignPreview();
    clearTimeout(designTimer);
    designTimer = setTimeout(function () { CS.loadThemeFonts(p.theme).then(function () { if (E.project === p) { E.renderThumbs(true); } }); }, 120);
  }
  var softBg = CS.softBg;
  function bgKind(t) {
    if (t.fondo && (t.fondo.asset || t.fondo.preset)) { return "ill"; }
    if (t.bg === "#ffffff") { return "flat"; }
    if (CS.isSoftBg(t)) { return "soft"; }
    return "otro";
  }
  function paintDesignPreview() {
    var p = E.project, box = $("th-live");
    if (!p || !box) { return; }
    var t = p.theme, card = CS.cardFrontDefault(t), tag = CS.mix(t.primary, t.bg, 0.82);
    var v = { "--pv-bg": t.bg, "--pv-text": CS.textOn(t.text, t.bg), "--pv-p": t.primary, "--pv-on": CS.onColor(t.primary), "--pv-ink": CS.readable(t.primary, t.bg),
      "--pv-tag": tag, "--pv-tag-fg": CS.readable(CS.contrast(t.primary, tag) >= 4.5 ? t.primary : t.text, tag), "--pv-card": card, "--pv-card-fg": CS.textOn(t.text, card),
      "--pv-line": CS.mix(CS.textOn(t.text, t.bg), t.bg, 0.8), "--pv-s": t.secondary,
      "--pv-r": Math.min(t.radius, 24) + "px", "--pv-fh": CS.fontStack(t.fontHead), "--pv-fb": CS.fontStack(t.fontBody) };
    [box, $("th-live2")].forEach(function (b) { if (b) { Object.keys(v).forEach(function (k) { b.style.setProperty(k, v[k]); }); } });
    paintContrast();
    paintAsi();
  }
  var asiTimer = null, asiSample = null;
  function asiSlide(p) {
    var ca = CS.Estructura && CS.Estructura.coverAt ? CS.Estructura.coverAt(p) : -1, cv = ca >= 0 ? p.slides[ca] : null;
    if (cv && cv.hide !== true && (cv.type === "cover" || ((cv.type === "layout" || cv.type === "content") && !CS.isImported(cv)))) { return cv; }
    var s = p.slides.filter(function (x) { return x.type === "layout" && !CS.isImported(x) && (x.cells || []).some(Boolean); })[0];
    return s || muestra(p);
  }
  function muestra(p) {
    if (!asiSample) {
      asiSample = CS.newLayoutSlide("1");
      var c0 = CS.newCellElement("text", p.lang); c0.eyebrow = "Módulo 1"; c0.title = "Bienvenida al curso"; c0.body = "Así se ve tu diapositiva con el diseño que eliges."; c0.size = "m"; c0.align = "left"; c0.valign = "middle";
      asiSample.cells[0] = c0;
    }
    return asiSample;
  }
  window.addEventListener("resize", function () { if (App.view === "design" && document.querySelector("#view-design .dz-asi .pzv")) { paintAsi(); } });
  if ($("dz-asi-l1")) { $("dz-asi-l1").textContent = { es: "Portada", en: "Cover", fr: "Couverture", pt: "Capa" }[CS.uiLang()] || "Portada"; }
  function asiAviso(s, p) {
    var sec = document.querySelector("#view-design .dz-asi"), old = $("dz-asi-av"); if (!sec) { return; }
    var b = s.bg || {}, propio = s !== asiSample && s === p.slides[0] && CS.Piezas.coverOn(p) && (s.type === "layout" ? CS.bgOf(s, p.theme).mode === "own" : s.type === "content" && b.mode !== "course" && b.mode !== "none");
    if (!propio) { if (old) { old.remove(); } return; } if (old) { return; }
    sec.insertBefore(h("div", { class: "dz-asi-av", id: "dz-asi-av" }, [h("p", { role: "status" }, [h("b", { text: "La portada tiene su propio fondo." }), " ", h("span", { text: "El del curso no se ve en ella." })]),
      h("button", { type: "button", class: "btn ghost", id: "dz-asi-usa", text: "Usar el del curso", onclick: function () {
        var q = E.project, x = q.slides[0]; CS.History.commit(); if (x.type === "content") { x.bg.asset = null; } x.bg.mode = "course";
        E.touch(); CS.History.commit(); E.renderThumbs(true); $("dz-asi-av").remove(); paintAsi(); var t = $("dz-asi-h"); t.tabIndex = -1; t.focus(); E.announce("La portada usa ahora el fondo del curso.");
      } })]), $("dz-asi-2"));
  }
  var PIEZA = { card: 1, steps: 1, quiz: 1, infographic: 1, decision: 1, hotspots: 1 };
  function asiOtra(p, cv) {
    var l = p.slides.filter(function (x) { return x !== cv && x.type === "layout" && x.hide !== true && typeof x.br !== "number" && !CS.isImported(x) && CS.bgOf(x, p.theme).mode === "course" && (x.cells || []).some(Boolean); });
    return l.filter(function (x) { return x.cells.some(function (c) { return c && PIEZA[c.kind]; }); })[0] || l[0] || muestra(p);
  }
  function pintaAsi(cv, s, p) {
    var key = CS.uid("asi-");
    return Promise.all([CS.loadThemeFonts(p.theme), CS.ensureImages(s, key)]).then(function () {
      try {
        if (E.project !== p) { return; }
        var box = cv.parentNode, old = box.querySelector(".pzv"), es = s.type === "cover" && CS.Piezas; if (old) { old.remove(); } cv.hidden = !!es;
        if (es) {
          var v = CS.Piezas.coverPreview(s, p), an = 800; v.style.width = an + "px"; v.style.transform = "scale(" + (box.clientWidth / an) + ")"; box.appendChild(v); box.style.height = Math.round(box.clientWidth * 9 / 16) + "px"; return;
        }
        box.style.height = "";
        var w = Math.max(200, cv.clientWidth || 360), r2 = Math.min(2, window.devicePixelRatio || 1), sc = w * r2 / p.size.w;
        cv.width = Math.round(p.size.w * sc); cv.height = Math.round(p.size.h * sc);
        CS.Render.drawSlide(cv.getContext("2d"), s, p, sc, {});
      } finally { CS.unpin(key); }
    }).catch(function () {  });
  }
  function paintAsi() {
    clearTimeout(asiTimer);
    asiTimer = setTimeout(function () {
      var cv = $("dz-asi-cv"), p = E.project;
      if (!cv || !p || App.view !== "design") { return; }
      var s = asiSlide(p), dos = s === p.slides[0] && CS.Piezas.coverOn(p); asiAviso(s, p);
      $("dz-asi-l1").hidden = !dos; $("dz-asi-2").hidden = !dos; cv.setAttribute("aria-label", dos ? "La portada con el diseño elegido" : "Diapositiva de muestra con el diseño elegido");
      pintaAsi(cv, s, p).then(function () { if (dos && E.project === p) { return pintaAsi($("dz-asi-cv2"), asiOtra(p, s), p); } });
    }, 80);
  }
  var lastEdited = "text";
  function contrastIssues(t) {
    var out = [], tx = CS.contrast(t.text, t.bg);
    if (tx < 4.5) { out.push({ k: lastEdited === "bg" ? "bg" : "text", r: tx, big: tx >= 3, what: "tb" }); }
    [["primary", "pb"], ["secondary", "sb"]].forEach(function (x) {
      var r = CS.labelContrast(t[x[0]]);
      if (r < 4.5) { out.push({ k: x[0], r: r, big: r >= 3, what: x[1] }); }
    });
    return out;
  }
  function fix(t, is) {
    if (is.what === "tb") { return is.k === "bg" ? CS.nearestReadable(t.bg, t.text, 4.5) : CS.nearestReadable(t.text, t.bg, 4.5); }
    return CS.nearestReadable(t[is.k], null, 4.5);
  }
  var NAMES = { primary: "Color principal", secondary: "Color de acento", text: "Texto", bg: "Fondo" };
  function ratioTxt(r) { return (Math.floor(r * 10) / 10).toFixed(1).replace(".", ",") + ":1"; }
  function issueRow(t, is) {
    var msg = is.what === "tb" ? "cuesta leer el texto sobre el fondo" : is.what === "pb" ? "cuesta leer el texto de los botones" : "cuesta leer el texto de las tarjetas";
    var nv = fix(t, is), row = h("div", { class: "dz-issue" }, [h("span", { class: "dz-msg" }, [h("b", { text: "Poco contraste:" }), " " + msg + (is.big ? " (en títulos se lee; en párrafos, no)" : "") + "."])]);
    var sw = h("i", { class: "dz-sw", "aria-hidden": "true" }); sw.style.background = nv;
    var b = h("button", { type: "button", class: "btn ghost sm dz-use", "data-k": is.k, "data-v": nv, title: nv.toUpperCase() }, [sw, "Usar un tono que se lee"]);
    b.setAttribute("aria-label", "Usar un tono que se lee en «" + NAMES[is.k] + "» (" + nv.toUpperCase() + ")");
    b.addEventListener("click", function () {
      CS.History.step(function () { E.project.theme[is.k] = nv; themeChanged(); });
      fillDesign(); E.announce("«" + NAMES[is.k] + "» cambiado a " + nv.toUpperCase() + ". Ctrl+Z para deshacer.");
      var nx = $("th-contrast").querySelector("button") || $("th-" + is.k + "-hex"); if (nx && nx.offsetParent) { nx.focus(); } else { var nf = $("th-contrast-f").querySelector("button") || $("th-bg-hex"); if (nf) { nf.focus(); } }
    });
    row.appendChild(b);
    return row;
  }
  function paintContrast() {
    var box = $("th-contrast"), boxF = $("th-contrast-f"), t = E.project.theme, list = contrastIssues(t), tb = list.filter(function (x) { return x.what === "tb"; });
    box.textContent = ""; if (boxF) { boxF.textContent = ""; }
    list.forEach(function (is) { box.appendChild(issueRow(t, is)); });
    box.hidden = !list.length;
    var ok = $("th-ok"); if (ok) { ok.hidden = !!list.length; }
    var otro = bgKind(t) === "otro", ff = !!(tb.length && otro);
    if (boxF) { tb.forEach(function (is) { boxF.appendChild(issueRow(t, is)); }); boxF.hidden = !ff; }
    var fc = $("dz-fl-col"), fct = $("dz-fl-col-t"), fo = $("dz-fl-fon"), fot = $("dz-fl-fon-t");
    if (fc) { fc.hidden = !list.length; fct.textContent = list.length ? " (hay un aviso de contraste)" : ""; }
    if (fo) { fo.hidden = !ff; fot.textContent = ff ? " (hay un aviso de contraste)" : ""; }
    var ae = document.activeElement, vis = ae && ae.classList && ae.classList.contains("hex") ? (ae.id === "th-bg-hex" ? boxF : box) : null;
    if (vis && !vis.hidden && vis.scrollIntoView) { try { vis.scrollIntoView({ block: "nearest" }); } catch (e) { vis.scrollIntoView(false); } }
  }
  function radioGroup(box, items, onPick) {
    box.textContent = "";
    items.forEach(function (it, i) {
      var b = h("button", { type: "button", role: "radio", "aria-checked": "false", tabindex: "-1", class: it.cls || "", "data-v": it.v }, it.kids);
      b.addEventListener("click", function () { onPick(it, b); });
      b.addEventListener("keydown", function (e) {
        var bs = [].slice.call(box.querySelectorAll('[role="radio"]')), k = bs.indexOf(b), n = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { n = (k + 1) % bs.length; }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { n = (k - 1 + bs.length) % bs.length; }
        else if (e.key === "Home") { n = 0; } else if (e.key === "End") { n = bs.length - 1; }
        if (n < 0) { return; }
        e.preventDefault(); bs[n].focus(); bs[n].click();
      });
      box.appendChild(b);
    });
  }
  function markGroup(box, val) {
    var bs = [].slice.call(box.querySelectorAll('[role="radio"]')), any = false;
    bs.forEach(function (b) { var on = b.dataset.v === val; any = any || on; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    if (!any && bs[0]) { bs[0].tabIndex = 0; }
  }
  var DEF_COMBO = { id: "defecto", name: "Por defecto", primary: CS.DEFAULT_THEME.primary, secondary: CS.DEFAULT_THEME.secondary, text: CS.DEFAULT_THEME.text };
  var DEF_TYPE = { id: "defecto", name: "Por defecto", desc: "DM Serif Display y Manrope.", fontHead: CS.DEFAULT_THEME.fontHead, fontBody: CS.DEFAULT_THEME.fontBody };
  function combos() { return CS.THEME_COMBOS.concat([DEF_COMBO]); }
  function types() { return [DEF_TYPE].concat(CS.THEME_TYPES); }
  var baseCombo = null, baseType = null;
  function comboOf(t) { var c = combos().filter(function (c) { return ["primary", "secondary", "text"].every(function (k) { return c[k] === t[k]; }); })[0]; return c ? c.id : null; }
  function typeOf(t) { var c = types().filter(function (c) { return c.fontHead === t.fontHead && c.fontBody === t.fontBody; })[0]; return c ? c.id : null; }
  function cornerOf(t) { var c = CS.THEME_CORNERS.filter(function (c) { return c.radius === t.radius; })[0]; return c ? c.id : null; }
  function illName(t) {
    var f = t && t.fondo;
    if (f && f.asset) { return "Imagen propia"; }
    if (f && f.preset) { var x = (CS.FONDOS || []).filter(function (o) { return o.id === f.preset; })[0]; return x ? x.name : "Fondo predefinido"; }
    return "Ondas";
  }
  function fillDesign() {
    var t = E.project.theme;
    var illc = document.querySelector('#th-bgkind [data-v="ill"] .dz-bg-name'); if (illc) { illc.textContent = illName(t); }
    var ci = comboOf(t), ti = typeOf(t), bk = bgKind(t);
    markGroup($("th-presets"), ci); markGroup($("th-types"), ti); markGroup($("th-corners"), cornerOf(t)); markGroup($("th-bgkind"), bk);
    if (ci) { baseCombo = ci; } if (ti) { baseType = ti; }
    var bc = combos().filter(function (c) { return c.id === (baseCombo || "defecto"); })[0] || DEF_COMBO, bt = types().filter(function (c) { return c.id === (baseType || "defecto"); })[0] || DEF_TYPE;
    $("th-custom").hidden = !!ci; $("th-custom-base").textContent = $("th-custom-base2").textContent = bc.name;
    $("th-lcustom").hidden = !!ti; $("th-lcustom-base").textContent = bt.name;
    $("th-bg-box").hidden = bk !== "otro";
    var sw = document.querySelector('#th-bgkind [data-v="soft"] .dz-kind-sw'); if (sw) { sw.style.background = softBg(t); }
    var ow = document.querySelector('#th-bgkind [data-v="otro"] .dz-kind-sw'); if (ow) { ow.style.background = bk === "otro" ? t.bg : ""; ow.classList.toggle("dz-rainbow", bk !== "otro"); }
    var u2 = $("uf-count2"), u1 = $("uf-count"); if (u2 && u1) { u2.textContent = u1.textContent.replace(/[()]/g, ""); }
    ["primary", "secondary", "bg", "text"].forEach(function (k) { $("th-" + k).value = t[k]; var x = $("th-" + k + "-hex"); x.value = t[k].toUpperCase(); x.removeAttribute("aria-invalid"); });
    $("th-hex-err").hidden = true;
    CS.UFonts.fillSelects();
    $("th-margin").value = $("th-margin-r").value = String(t.margin);
    var rmax = String(Math.max(24, t.radius)); $("th-radius-r").max = rmax; $("th-radius").max = rmax;
    $("th-radius").value = $("th-radius-r").value = String(t.radius);
    $("th-frame").checked = E.project.frameImp === true;
    $("th-fondo-box").hidden = bgKind(t) !== "ill";
    renderCourseFondo();
    paintDesignPreview();
  }
  function renderCourseFondo(focusId) {
    var box = $("th-fondo"), target = E.project.theme.fondo || {};
    if (!box || !CS.LayoutEditor.bgControls) { return; }
    box.innerHTML = "";
    CS.LayoutEditor.bgControls(target, { id: "th-bg", live: function () { E.dirty = true; themeChanged(); },
      rebuild: function (f) { E.project.theme.fondo = target.asset || target.preset ? target : null; E.dirty = true; themeChanged(); fillDesign(); var x = f && $(f); if (!x || x.closest("[hidden]")) { x = $("th-bgkind").querySelector('[aria-checked="true"]'); } if (x) { x.focus(); } } })
      .forEach(function (n) { box.appendChild(n); });
    var x = focusId && $(focusId); if (x) { x.focus(); }
  }
  function setHex(k, raw) {
    var v = CS.hexColor(raw), x = $("th-" + k + "-hex"), err = $("th-hex-err");
    if (!v) {
      x.setAttribute("aria-invalid", "true");
      err.textContent = "«" + NAMES[k] + "»: código de color no válido. Escribe # y 6 cifras o letras de la A a la F (por ejemplo #1A73C9). Se mantiene " + E.project.theme[k].toUpperCase() + ".";
      err.hidden = false;
      x.value = E.project.theme[k].toUpperCase();
      return false;
    }
    x.removeAttribute("aria-invalid"); err.hidden = true;
    if (v === E.project.theme[k]) { x.value = v.toUpperCase(); return true; }
    lastEdited = k;
    CS.History.step(function () { E.project.theme[k] = v; themeChanged(); });
    x.value = v.toUpperCase(); $("th-" + k).value = v;
    fillDesign();
    return true;
  }
  App.tabs = lzTabs;
  function lzTabs(list, onShow) {
    if (!list) { return; }
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    function show(tb, focus) {
      tabs.forEach(function (x) {
        var on = x === tb, pn = document.getElementById(x.getAttribute("aria-controls"));
        x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1;
        if (pn) { pn.hidden = !on; }
      });
      if (focus) { tb.focus(); }
      if (onShow) { onShow(tb); }
    }
    tabs.forEach(function (tb, k) {
      tb.addEventListener("click", function () { show(tb, false); });
      tb.addEventListener("keydown", function (e) {
        var n = -1;
        if (e.key === "ArrowRight") { n = (k + 1) % tabs.length; } else if (e.key === "ArrowLeft") { n = (k - 1 + tabs.length) % tabs.length; }
        else if (e.key === "Home") { n = 0; } else if (e.key === "End") { n = tabs.length - 1; }
        if (n < 0) { return; }
        e.preventDefault(); show(tabs[n], true);
      });
    });
    list.lzShow = function (id) { var tb = document.getElementById(id); if (tb && tabs.indexOf(tb) >= 0) { show(tb, false); } };
  }
  App.tabFor = function (el) {
    var pn = el && el.closest && el.closest('[role="tabpanel"]'), tb = pn && document.querySelector('[role="tab"][aria-controls="' + pn.id + '"]');
    if (tb && pn.hidden) { var ls = tb.closest('[role="tablist"]'); if (ls && ls.lzShow) { ls.lzShow(tb.id); } }
  };
  App.designHooks = { changed: function () { themeChanged(); }, refill: function () { fillDesign(); } };
  (function initDesign() {
    radioGroup($("th-presets"), combos().map(function (c) {
      var mini = h("span", { class: "dz-mini", "aria-hidden": "true" }), tl = h("i", { class: "dz-mt" }), ln = h("i", { class: "dz-ml" }), ac = h("i", { class: "dz-ma" }), bt = h("i", { class: "dz-mb" });
      tl.style.background = c.text; ac.style.background = c.secondary; bt.style.background = c.primary;
      mini.appendChild(tl); mini.appendChild(ln); mini.appendChild(h("span", { class: "dz-mrow" }, [ac, bt]));
      return { v: c.id, c: c, cls: "dz-combo", kids: [mini, h("span", { class: "dz-name", text: c.name })] };
    }), function (it) {
      baseCombo = it.c.id;
      CS.History.step(function () {
        var t = E.project.theme, k = bgKind(t);
        ["primary", "secondary", "text"].forEach(function (x) { t[x] = it.c[x]; });
        if (k === "soft") { t.bg = softBg(t); } else if (k !== "ill" || CS.contrast(t.text, t.bg) < 4.5) { t.bg = "#ffffff"; }
        themeChanged();
      });
      fillDesign();
      E.announce("Combinación «" + it.c.name + "» aplicada. Ctrl+Z para deshacer.");
    });
    radioGroup($("th-types"), types().map(function (c) {
      var aa = h("span", { class: "dz-aa", "aria-hidden": "true", text: "Aa" }); aa.style.fontFamily = CS.fontStack(c.fontHead);
      return { v: c.id, c: c, cls: "dz-type", kids: [aa, h("b", { text: c.name }), h("span", { class: "dz-desc", text: c.desc })] };
    }), function (it) {
      baseType = it.c.id;
      CS.History.step(function () { E.project.theme.fontHead = it.c.fontHead; E.project.theme.fontBody = it.c.fontBody; delete E.project.theme.fbase; themeChanged(); });
      fillDesign(); E.announce("Tipografía «" + it.c.name + "» aplicada. Ctrl+Z para deshacer.");
    });
    radioGroup($("th-corners"), CS.THEME_CORNERS.map(function (c) { return { v: c.id, c: c, cls: "dz-chip dz-corner dz-corner-" + c.id, kids: [h("i", { class: "dz-cic", "aria-hidden": "true" }), h("span", { text: c.name })] }; }), function (it) {
      CS.History.step(function () { E.project.theme.radius = it.c.radius; themeChanged(); });
      fillDesign(); E.announce("Esquinas «" + it.c.name + "» (" + it.c.radius + " px). Ctrl+Z para deshacer.");
    });
    radioGroup($("th-bgkind"), [["flat", "Liso"], ["soft", "Suave"], ["ill", "Ondas"], ["otro", "Otro color"]].map(function (x) { return { v: x[0], cls: "dz-kind dz-bg-" + x[0], kids: [h("i", { class: "dz-kind-sw", "aria-hidden": "true" }), h("span", { class: "dz-bg-name", text: x[1] })], name: x[1] }; }), function (it) {
      CS.History.step(function () {
        var t = E.project.theme;
        if (it.v === "otro") {
          t.fondo = null;
          if (bgKind(t) !== "otro") { t.bg = CS.mix(t.secondary, "#ffffff", 0.82); if (t.bg === "#ffffff" || CS.isSoftBg(t)) { t.bg = "#f4f1ea"; } }
          if (CS.contrast(t.text, t.bg) < 4.5) { t.text = CS.nearestReadable(t.text, t.bg, 4.5); }
        } else if (it.v === "ill") { if (!(t.fondo && (t.fondo.asset || t.fondo.preset))) { t.fondo = { preset: "02" }; } }
        else { t.fondo = null; t.bg = it.v === "soft" ? softBg(t) : "#ffffff"; if (CS.contrast(t.text, t.bg) < 4.5) { t.text = CS.nearestReadable(t.text, t.bg, 4.5); } }
        themeChanged();
      });
      fillDesign(); E.renderThumbs(true);
      E.announce("Fondo del curso: " + (it.v === "ill" ? illName(E.project.theme) : it.name) + ". Ctrl+Z para deshacer.");
    });
    $("th-custom-undo").addEventListener("click", function () { var b = $("th-presets").querySelector('[data-v="' + (baseCombo || "defecto") + '"]'); if (b) { b.click(); b.focus(); } });
    $("th-lcustom-undo").addEventListener("click", function () { var b = $("th-types").querySelector('[data-v="' + (baseType || "defecto") + '"]'); if (b) { b.click(); b.focus(); } });
    App.tabs($("view-design").querySelector('[role="tablist"]'), function () { paintAsi(); });
    ["primary", "secondary", "bg", "text"].forEach(function (k) {
      var c = $("th-" + k), x = $("th-" + k + "-hex");
      CS.History.bind(c);
      c.addEventListener("input", function () { var v = CS.hexColor(c.value); if (!v) { return; } lastEdited = k; E.project.theme[k] = v; x.value = v.toUpperCase(); x.removeAttribute("aria-invalid"); $("th-hex-err").hidden = true; themeChanged(); });
      c.addEventListener("change", function () { fillDesign(); });
      x.addEventListener("change", function () { setHex(k, x.value); });
      x.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); setHex(k, x.value); } });
    });
    ["head", "body"].forEach(function (k) {
      $("th-" + k).addEventListener("change", function () {
        var v = this.value, cur = E.project.theme[k === "head" ? "fontHead" : "fontBody"];
        if (v === "__add") { this.value = cur; CS.UFonts.openAdd(this, k); return; }
        if (!CS.themeFont(v)) { this.value = cur; return; }
        CS.UFonts.setFont(k, v);
      });
    });
    ["margin", "radius"].forEach(function (k) {
      var r = $("th-" + k + "-r"), n = $("th-" + k);
      CS.History.bind(r);
      r.addEventListener("input", function () { n.value = r.value; E.project.theme[k] = Math.round(CS.num(r.value, 0, +r.max, E.project.theme[k])); themeChanged(); markGroup($("th-corners"), cornerOf(E.project.theme)); });
      n.addEventListener("change", function () { var v = Math.round(CS.num(n.value, 0, +n.max, E.project.theme[k])); n.value = r.value = String(v); E.project.theme[k] = v; themeChanged(); fillDesign(); });
    });
    $("th-frame").addEventListener("change", function () {
      var on = $("th-frame").checked;
      if (on) { E.project.frameImp = true; } else { delete E.project.frameImp; }
      themeChanged(); E.renderThumbs(true);
      var n = E.project.slides.filter(CS.isImported).length;
      E.announce((on ? "Diapositivas importadas enmarcadas" : "Diapositivas importadas sin marco") + (n ? "" : " (este curso aún no tiene diapositivas importadas de un PDF o un PowerPoint)") + ". Ctrl+Z para deshacer.");
    });
    $("th-reset").addEventListener("click", function () {
      var fondo = E.project.theme.fondo;
      E.project.theme = CS.cleanTheme(null); if (fondo) { E.project.theme.fondo = fondo; }
      baseCombo = baseType = null;
      themeChanged(); fillDesign(); E.announce("Diseño restablecido" + (fondo ? " (el fondo del curso se mantiene)" : "") + ". Ctrl+Z para deshacer.");
    });
  })();

  function expDone(kind, name) {
    var d = $("exp-done"); if (!d) { return; }
    d.textContent = ""; d.appendChild(h("span", { class: "exp-ok", "aria-hidden": "true", text: "✓" })); d.appendChild(document.createTextNode(" " + (kind === "PDF" ? "PDF descargado" : kind === "WEB" ? "Web descargada" : "SCORM descargado") + ": «" + CS.au(name) + "»"));
    d.hidden = false;
    if (CS.Estructura && CS.Estructura.expCancel) { CS.Estructura.expCancel(); }
  }
  function fillExport() {
    var p = E.project, nq = gradedCount(p), nr = questionCount(p) - nq;
    var pills = $("exp-pills"), multiL = !!(CS.Idiomas && CS.Idiomas.multi(p)), est = estimateBytes(p);
    if (pills) {
      pills.textContent = "";
      var nbr = CS.Branches && CS.Branches.has(p) ? CS.Branches.map(p).filter(function (x) { return x.role === "branch"; }).length : 0;
      pills.appendChild(h("li", { class: "exp-pill" }, [h("b", { text: String(p.slides.length) }), p.slides.length === 1 ? " diapositiva" : " diapositivas"].concat(nbr ? [" (", h("b", { text: String(nbr) }), nbr === 1 ? " en la respuesta de una decisión" : " en las respuestas de las decisiones", ")"] : [])));
      pills.appendChild(h("li", { class: "exp-pill" }, ["≈ ", h("b", { text: CS.mb(est) })]));
      var tt = CS.EdIdiomas && CS.EdIdiomas.plain && multiL ? CS.EdIdiomas.plain(function () { return p.title; }) : p.title;
      pills.appendChild(h("li", { class: "exp-pill exp-pill-t" }, ["En la plataforma: ", h("b", { translate: "no", text: CS.isDfltTitle(tt) ? "—" : tt })]));
    }
    var pdfL = $("exp-pdf-lang"); if (pdfL) { pdfL.remove(); }
    expAvisos(p, est);
    var sz = $("exp-size"); if (sz) { sz.remove(); }
    var wb = $("exp-imgwarn"); if (wb) { wb.remove(); }
    var box = $("exp-title");
    if (CS.isDfltTitle(p.title)) {
      if (!box) {
        var inp = h("input", { type: "text", id: "exp-title-in", maxlength: "200", autocomplete: "off" });
        box = h("div", { class: "msg warn exp-title", id: "exp-title", role: "group", "aria-labelledby": "exp-title-l" }, [
          h("label", { id: "exp-title-l", for: "exp-title-in", text: avisoTitulo() }), inp]);
        inp.addEventListener("input", function () {
          var v = inp.value.trim(); if (v) { E.project.title = v.slice(0, 200); $("ed-title").value = E.project.title; E.dirty = true; }
          box.classList.toggle("warn", !v); $("exp-title-l").textContent = v ? "Título del curso (es lo que verá el alumno en el reproductor y el nombre del .zip):" : avisoTitulo();
        });
        $("exp-summary").insertAdjacentElement("afterend", box);
      }
      var sug = firstTitle(p); $("exp-title-in").placeholder = sug ? "Por ejemplo: " + CS.au(sug) : "Título del curso";
    } else if (box && document.activeElement !== $("exp-title-in")) { box.remove(); }
  }
  var AV_KIND = { page: "Sin descripción", img: "Imagen sin descripción", video: "Vídeo sin transcripción" };
  function expKind() { var r = document.querySelector("#dlg-export input[name=exp-kind]:checked"); return r ? r.value : "scorm"; }
  var BIG_WEB = 50 * 1048576;
  var expFix = [];
  function avItem(x, cls) {
    var ic = h("span", { class: "exp-av-ic" + (cls ? " " + cls : ""), "aria-hidden": "true" }, [avSvg(cls ? "M8 3h8l5 5v8l-5 5H8l-5-5V8Z|M12 8v5|M12 16.5v.01" : "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M12 7v6|M12 16.5v.01")]);
    var k = x.place != null ? -1 : x.t.indexOf(" · "), place = x.place != null ? x.place : k > 0 ? x.t.slice(0, k) : "", rest = x.place != null ? x.rest : k > 0 ? x.t.slice(k + 3) : x.t;
    rest = capFrases(window.CuriI18n && CuriI18n.t ? CuriI18n.t(rest) : rest);
    var txt = h("span", { class: "exp-av-t" }, place ? [h("b", { text: place }), h("span", { text: " · " }), h("span", { class: "notr", text: rest })] : [h("span", { class: "notr", text: rest })]);
    return h("li", null, x.go ? [h("button", { type: "button", class: "exp-av-it", onclick: x.go }, [ic, txt, h("span", { class: "exp-av-ir", text: "Ir" })])] : [h("span", { class: "exp-av-it" }, [ic, txt])]);
  }
  function capFrases(t) {
    t = String(t || "");
    var up = function (c) { return c.toLocaleUpperCase(); };
    t = t.replace(/^([\s«"“¿¡(]*)(\p{Ll})/u, function (m, a, c) { return a + up(c); });
    return t.replace(/(\S+)([.!?…]) ([«"“¿¡(]*)(\p{Ll})/gu, function (m, w, pnt, a, c) { return /^(p|ej|e\.g|i\.e|etc|ex|vs|cf|n|nº|núm)$/i.test(w) ? m : w + pnt + " " + a + up(c); });
  }
  function avSvg(d) {
    var NS = "http://www.w3.org/2000/svg", g = document.createElementNS(NS, "svg");
    [["viewBox", "0 0 24 24"], ["width", "20"], ["height", "20"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { g.setAttribute(a[0], a[1]); });
    d.split("|").forEach(function (x) { var q = document.createElementNS(NS, "path"); q.setAttribute("d", x); g.appendChild(q); });
    return g;
  }
  function avList(list) { var n = list.length; return h("ul", null, list.slice(0, 12).map(function (x) { return avItem(x); }).concat(n > 12 ? [h("li", { class: "exp-av-mas", text: "y " + (n - 12) + " más." })] : [])); }
  function expAvisos(p, est) {
    var ax = $("exp-a11y"); if (!ax) { return; }
    ax.textContent = "";
    var kind = expKind(), pdf = kind === "pdf", list = [];
    var col = {}; if (!pdf) { validate(null, null, true, col); } expFix = pdf ? [] : (col.items || []);
    (CS.A11y ? CS.A11y.missing(p) : []).forEach(function (m) {
      list.push({ t: (typeof m.slide === "number" ? E.place(m.slide) : String(m.label).split(" · ")[0]) + " · " + (AV_KIND[m.kind] || AV_KIND.img), go: function () { goToMissing(m); } });
    });
    (CS.A11y && !pdf ? CS.A11y.noCaptions(p) : []).forEach(function (m) { list.push({ t: E.place(m.slide) + " · Vídeo sin subtítulos", go: function () { goToMissing(m); } }); });
    if (CS.A11y && CS.A11y.on(p) && !pdf) { p.slides.forEach(function (s, i) { if (CS.A11y.tableDoubt(s)) { list.push({ t: E.place(i) + " · Parece tener una tabla: revisa su texto", go: function () { goToMissing({ slide: i, kind: "tbl" }); } }); } }); }
    (CS.Galeria && CS.Galeria.samples ? CS.Galeria.samples(p) : []).forEach(function (k) {
      var kinds = String(CS.Galeria.sampleKinds(k) || "");
      list.push({ t: E.place(k.slide) + " · " + (kinds ? kinds.charAt(0).toUpperCase() + kinds.slice(1) : "Contenido de ejemplo"), go: function () { App.showView("edit", true); E.go(k.slide); } });
    });
    (CS.VideoIx ? CS.VideoIx.warnings(p) : []).forEach(function (w) {
      list.push({ t: E.place(w.slide) + " · " + w.text.charAt(0).toUpperCase() + w.text.slice(1), go: function () { App.showView("edit", true); E.go(w.slide); } });
    });
    (CS.Conversa && !pdf ? CS.Conversa.warnings(p) : []).forEach(function (w) { list.push({ t: E.place(w.slide) + " · " + (window.CuriI18n ? CuriI18n.t(w.text) : w.text), go: function () { App.showView("edit", true); E.go(w.slide); } }); });
    (CS.Historia && !pdf ? CS.Historia.warnings(p) : []).forEach(function (w) { list.push({ t: E.place(w.slide) + " · " + w.text, go: function () { App.showView("edit", true); E.go(w.slide); } }); });
    (CS.Narracion && !pdf ? CS.Narracion.warnings(p) : []).concat(CS.PptxAnim ? CS.PptxAnim.warnings(p) : []).forEach(function (w) { list.push({ t: (w.slide != null ? E.place(w.slide) + " · " : "") + w.text, go: w.slide != null ? function () { App.showView("edit", true); E.go(w.slide); } : null }); });
    if (kind === "scorm" && est > BIG_ZIP) { list.push({ t: "Pesa más de 100 MB: algunas plataformas no lo admiten" }); }
    else if (!pdf && est > BIG_WEB) { list.push({ t: "Pesa más de 50 MB: tardará en subirse y en abrirse" }); }
    if (pdf) { overflowCells(p).forEach(function (o) { list.push({ t: E.place(o.slide) + " · Texto que no cabe en el PDF (celda " + (o.cell + 1) + ")", go: function () { App.showView("edit", true); E.go(o.slide); } }); }); }
    var nf = expFix.length, n = list.length;
    var st = $("exp-estado"); if (st) { st.textContent = nf ? "Con fallos" : n ? (n === 1 ? "Se puede exportar · revisa 1 cosa" : "Se puede exportar · revisa " + n + " cosas") : "Todo listo"; st.hidden = false; }
    if (nf) {
      ax.appendChild(h("div", { class: "exp-fix", role: "group", "aria-labelledby": "exp-fix-h" }, [
        h("h3", { id: "exp-fix-h", text: "Hay que arreglar · " + nf }),
        h("p", { class: "exp-fix-p", text: "Sin esto el curso no se puede exportar." }),
        h("ul", null, expFix.slice(0, 12).map(function (x) { return avItem(x, "fix"); }).concat(nf > 12 ? [h("li", { class: "exp-av-mas", text: "y " + (nf - 12) + " más." })] : []))
      ]));
    } else {
      ax.appendChild(h("div", { class: "exp-okbox", id: "exp-okbox" }, [h("span", { class: "exp-okbox-ic", "aria-hidden": "true" }, [avSvg("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M8 12.5l2.7 2.7L16 9.8")]), h("span", null, [h("b", { text: "Nada que arreglar." }), document.createTextNode(" "), h("span", { text: "El curso se puede exportar." })])]));
    }
    if (n) {
      var box = h("div", { class: "exp-av", role: "group", "aria-labelledby": "exp-av-h" }, [h("b", { id: "exp-av-h", text: "Conviene revisar · " + n })]);
      if (nf && n > 1) {
        box.classList.add("plegado");
        var more = h("button", { type: "button", class: "exp-av-ver", id: "exp-av-ver", "aria-expanded": "false", text: "Ver los " + n });
        more.addEventListener("click", function () { box.classList.remove("plegado"); more.remove(); var ul = avList(list); box.appendChild(ul); var f = ul.querySelector("button"); if (f) { f.focus(); } });
        box.appendChild(more);
      } else { box.appendChild(avList(list)); }
      ax.appendChild(box);
    }
    expGoPaint();
  }
  function expGoPaint() {
    var g = $("exp-go"); if (!g) { return; }
    var fail = expFix.length > 0;
    g.classList.toggle("exp-fail", fail); g.setAttribute("data-fallo", fail ? "1" : "0");
    var t = g.querySelector(".exp-go-t"); if (!t) { g.textContent = ""; t = h("span", { class: "exp-go-t" }); g.appendChild(t); g.appendChild(h("span", { class: "exp-flecha", "aria-hidden": "true", text: " →" })); }
    t.textContent = fail ? "Ir al primer fallo" : "Exportar";
  }
  App.expFirstFix = function () { var x = expFix[0]; if (!x) { return false; } if (x.go) { x.go(); } else { $("dlg-export").close(); } return true; };
  App.expHasFix = function () { return expFix.length > 0; };
  App.expAvisos = function () { if (E.project) { expAvisos(E.project, estimateBytes(E.project)); } };
  var expInline = false, expStop = false;
  function expPaso(k) {
    var d = $("dlg-export"); if (!d) { return; }
    d.setAttribute("data-paso", k);
    $("exp-elegir").hidden = k !== "elegir"; $("exp-prep").hidden = k !== "preparando"; $("exp-listo").hidden = k !== "listo";
    try { d.closedBy = k === "preparando" ? "none" : "any"; } catch (e) {  }
  }
  App.expPaso = expPaso;
  function expProgress(frac, text) {
    if (expStop) { var c = new Error("cancelado"); c.cancelado = true; throw c; }
    var v = Math.max(0, Math.min(100, Math.round(frac * 100)));
    $("exp-bar-i").style.width = v + "%"; $("exp-bar").setAttribute("aria-valuenow", String(v));
    if (text) { $("exp-prep-n").textContent = text; }
  }
  function expStart(kind) {
    var d = $("dlg-export");
    if (!d || !d.open) { return false; }
    expInline = true; expStop = false;
    $("exp-prep-t").textContent = kind === "PDF" ? "Preparando el PDF…" : "Preparando el paquete…";
    $("exp-prep-n").textContent = ""; expProgress(0);
    expPaso("preparando"); $("exp-stop").focus();
    return true;
  }
  function expEnd(ok, kind, name, size, extra) {
    expInline = false;
    if (!ok) { expPaso("elegir"); var g = $("exp-go"); if (g) { g.focus(); } return; }
    $("exp-ok-t").textContent = kind === "PDF" ? "¡Tu PDF está listo!" : kind === "WEB" ? "¡Tu web está lista!" : "¡Tu SCORM está listo!";
    $("exp-ok-f").textContent = name + " · " + CS.mb(size);
    var ex = $("exp-ok-extra"), lines = (extra || []).filter(Boolean);
    ex.textContent = lines.join(" "); ex.hidden = !lines.length;
    expPaso("listo"); $("exp-ok-t").focus();
  }
  App.expStopNow = function () { if (expInline) { expStop = true; } };
  function goToSlot(i, slot) {
    App.showView("edit", true);
    E.focusSlot = slot ? slot.id : null;
    E.go(i);
    var s = E.project.slides[i];
    if (s && s.type === "layout" && slot) {
      E.focusSlot = null;
      var ci = s.cells.findIndex(function (c) { return c && (c.front === slot.owner || c.back === slot.owner); });
      if (ci >= 0) {
        CS.LayoutEditor.selectCell(ci);
        var b = document.querySelector('#props-body .imgpick[data-slot="' + slot.id + '"]');
        var t = b && (b.querySelector("textarea:not([disabled])") || b.querySelector("button, select"));
        if (t) { t.focus(); b.scrollIntoView({ block: "center" }); }
      }
    }
  }
  var BIG_ZIP = 100 * 1048576;
  function packageAssets(p) {
    var ids = [];
    p.slides.forEach(function (s) {
      if (s.type === "content") { (s.elements || []).forEach(function (e) { if (e.kind === "video" && e.poster) { ids.push(e.poster); } }); return; }
      if (s.type === "layout") { ids = ids.concat(CS.layoutAssets(s, p.theme)); }
      ids = ids.concat(CS.Img.assetsOf(s, "all"));
    });
    if (CS.Tpl && p.tpl && p.tpl.bg && p.tpl.bg.asset) { ids.push(p.tpl.bg.asset); }
    return ids.filter(function (id, i) { return ids.indexOf(id) === i; });
  }
  function estimateBytes(p) {
    var ids = new Set();
    packageAssets(p).forEach(function (id) { ids.add(id); });
    var n = 0;
    ids.forEach(function (id) { var a = CS.assets.get(id); if (a) { n += a.blob.size; } });
    n += CS.mediaBytes(p);
    n += new Set(p.slides.filter(function (s) { return s.type === "story" && s.media; }).map(function (s) { return s.media; })).size * 256 * 1024;
    n += p.slides.filter(function (s) { return s.type === "content"; }).length * 90 * 1024;
    if (p.slides.some(function (s) { return s.type === "layout"; })) { n += 110 * 1024; }
    return n + 60 * 1024;
  }
  function avisoTitulo() { return "Tu curso aún no tiene título: «" + CS.dflt("course") + "» es lo que verá el alumno en el reproductor y el nombre del .zip. Escríbelo aquí:"; }
  function firstTitle(p) {
    var s = p.slides[0];
    if (s && s.type === "layout") { var t = (s.cells || []).filter(function (c) { return c && c.title; })[0]; return t ? t.title.slice(0, 80) : ""; }
    return "";
  }
  function questionsOf(p) {
    var out = [];
    p.slides.forEach(function (s) { if (s.type === "question") { out.push(s); } if (s.type === "layout") { s.cells.forEach(function (e) { if (e && e.kind === "quiz") { out.push(e); } }); } });
    return out;
  }
  function gradedCount(p) { return questionsOf(p).filter(E.isGraded).length; }
  function questionCount(p) { return questionsOf(p).filter(function (q) { return !(CS.Pretest && CS.Pretest.isPreQ(p, q)); }).length; }
  App.gradedCount = gradedCount; App.questionCount = questionCount;
  App.gradedList = function (p) { return questionsOf(p).filter(E.isGraded); };

  function afterMessage(fn) {
    function on() { if (dlg.open) { dlg.addEventListener("close", on, { once: true }); return; } setTimeout(fn, 300); }
    dlg.addEventListener("close", on, { once: true });
  }
  function validate(only, anyway, exp, col) {
    var p = E.project, bad = -1, L = [], msgs = [], other = false, badSlot = null, emptyBr = {}, badAudio = -1, badEsc = null;
    function add(i, m, x) { L.push({ m: m, i: i, x: x || null }); }
    if (only == null && !col) { CS.Quiz.norm(p); }
    if (CS.Branches && only == null && !col && CS.Branches.has(p)) { CS.Branches.norm(p); }
    var bm = CS.Branches && CS.Branches.has(p) ? CS.Branches.map(p) : null;
    function dn(i) { return bm ? CS.Branches.place(p, i) : "Diapositiva " + (i + 1); }
    p.slides.forEach(function (s, i) {
      if (only != null && i !== only) { return; }
      if (s.type === "question") {
        var is = E.questionIssues(s);
        if (is.length) { if (bad < 0) { bad = i; badSlot = E.imageIssueSlot(s); } add(i, dn(i) + ": " + is.join(" "), { slot: E.imageIssueSlot(s) }); }
      }
      if (s.type === "game" && CS.Juegos) { var gi = CS.Juegos.issues(s); CS.Img.issues(s).forEach(function (x) { gi.push(x.text); }); if (gi.length) { if (bad < 0) { bad = i; } other = true; add(i, dn(i) + ": " + gi.join(" ")); } }
      if (s.type === "talk" && CS.Conversa) { CS.Conversa.sinVideo(s).forEach(function (x) { if (bad < 0) { bad = i; badEsc = x.id; } other = true; add(i, dn(i) + ": falta el vídeo de la escena «" + CS.au(x.n) + "». Súbelo o cambia la escena a foto.", { esc: x.id }); }); }
      if (CS.Historia && CS.Historia.falta(s)) { if (bad < 0) { bad = i; } other = true; add(i, dn(i) + ": falta el archivo de la historia. Tráelo otra vez con «Cambiar por otra versión»."); }
      if (CS.isDec(s)) {
        var di = [], dd = CS.decOf(s);
        if (!String(dd.prompt || "").trim()) { di.push("la decisión no tiene pregunta o situación."); }
        dd.options.forEach(function (o, k) { if (!o.text.trim()) { di.push("la opción " + CS.Branches.letter(k) + " no tiene texto."); } });
        if (di.length) { if (bad < 0) { bad = i; } other = true; add(i, CS.Branches.place(p, i) + ": " + di.join(" ")); }
      }
      if (bm && bm[i].role === "branch" && s.type === "layout" && !(s.cells || []).some(Boolean)) {
        if (bad < 0) { bad = i; } other = true;
        var bx = bm[i], bkey = bx.g.d + "." + bx.o;
        if (!emptyBr[bkey]) { emptyBr[bkey] = { n: 0, at: L.length, lab: "Respuesta " + CS.Branches.letter(bx.o) + " de la decisión " + bm[bx.g.d].num, one: CS.Branches.place(p, i) }; add(i, ""); }
        emptyBr[bkey].n++;
      }
      if (s.type === "layout" || s.type === "result") {
        CS.Img.issues(s).forEach(function (x) { if (bad < 0) { bad = i; } other = true; add(i, dn(i) + ": " + x.text); });
      }
      if (s.type === "layout") {
        s.cells.forEach(function (e, c) {
          if (e && e.kind === "quiz") { var qi = CS.quizIssues(e); if (qi.length) { if (bad < 0) { bad = i; } add(i, dn(i) + ", celda " + (c + 1) + ": " + qi.join(" ")); } }
          if (e && e.kind === "link" && !e.url) { if (bad < 0) { bad = i; } add(i, dn(i) + ", celda " + (c + 1) + ": el enlace no tiene dirección."); }
          if (e && e.kind === "video" && (e.source === "embed" ? !e.url : !CS.media.has(e.media))) { if (bad < 0) { bad = i; } add(i, dn(i) + ", celda " + (c + 1) + ": el vídeo está vacío. Elige el vídeo o quita el elemento."); }
          if (e && e.kind === "audio" && CS.media.has(e.media) && !String(e.transcript || "").trim()) { if (bad < 0) { bad = i; badAudio = c; } other = true; add(i, dn(i) + ", celda " + (c + 1) + ": el audio no tiene transcripción. Escríbela: es obligatoria (sin ella, quien no oye el audio no sabrá qué se dice).", { audio: c }); }
          if (e && e.kind === "audio" && !CS.media.has(e.media)) { if (bad < 0) { bad = i; } add(i, dn(i) + ", celda " + (c + 1) + ": el audio está vacío. Elige el audio o quita el elemento."); }
          if (e && e.kind === "file" && !CS.media.has(e.media)) { if (bad < 0) { bad = i; } add(i, dn(i) + ", celda " + (c + 1) + ": el archivo para descargar está vacío. Elige el archivo o quita el elemento."); }
          if (e && e.kind === "image" && !(e.asset && CS.assets.has(e.asset))) { if (bad < 0) { bad = i; } add(i, dn(i) + ", celda " + (c + 1) + ": la imagen está vacía. Elige una imagen o quita el elemento."); }
          if (e && (e.kind === "hotspots" || e.kind === "infographic" || e.kind === "steps")) {
            var ii = e.kind === "hotspots" ? CS.hotspotIssues(e) : e.kind === "steps" ? CS.stepsIssues(e) : CS.infoIssues(e);
            if (ii.length) { if (bad < 0) { bad = i; } other = true; add(i, dn(i) + ", celda " + (c + 1) + " (" + CS.ELEMENT_NAMES[e.kind].toLowerCase() + "): " + ii.join(" ")); }
          }
        });
      }
    });
    Object.keys(emptyBr).forEach(function (k) { var e = emptyBr[k]; L[e.at].m = e.n === 1 ? e.one + ": la diapositiva está vacía. Añade contenido (si no, el alumno no vería esta respuesta)." : e.lab + ": " + e.n + " diapositivas vacías. Añade contenido o quítalas (si no, el alumno no las vería)."; });
    if (exp && only == null) {
      p.slides.forEach(function (s, i) {
        if (s.hide === true || (bm && bm[i].role === "branch")) { return; }
        var own = !!(s.bg && (s.bg.asset || s.bg.preset) && s.bg.mode !== "course");
        var empty = s.type === "layout" ? !(s.cells || []).some(Boolean) && !own : s.type === "content" ? !CS.isImported(s) && !(s.elements || []).length && !own : false;
        if (empty) { if (bad < 0 || i < bad) { bad = i; badSlot = null; badAudio = -1; } other = true; add(i, dn(i) + ": está vacía. Añade contenido o quítala.", { rest: "Está vacía" }); }
      });
    }
    var seen = {}; L = L.filter(function (x) { if (seen[x.m]) { return false; } seen[x.m] = 1; return true; });
    L.sort(function (a, b) { return a.i - b.i; });
    msgs = L.map(function (x) { return x.m; });
    if (col) {
      col.items = L.map(function (x) {
        var k = x.m.indexOf(": "), it = { slide: x.i, place: k > 0 ? x.m.slice(0, k) : "", rest: x.x && x.x.rest ? x.x.rest : k > 0 ? x.m.slice(k + 2) : x.m };
        it.go = function () { E.focusSlot = x.x && x.x.slot ? x.x.slot : null; if (x.x && x.x.esc) { CS.Conversa.abre(p.slides[x.i], x.x.esc); } App.showView("edit", true); E.go(x.i); if (x.x && x.x.audio != null && CS.LayoutEditor) { CS.LayoutEditor.selectCell(x.x.audio); setTimeout(function () { var t = $("p-atr"); if (t) { t.focus(); } }, 0); }
          else if (!(x.x && x.x.slot)) { setTimeout(function () { var a = document.activeElement; if ((!a || a === document.body || a === $("btn-export")) && E.focusThumb) { E.focusThumb(x.i); } }, 40); } };
        return it;
      });
      var nq0 = only != null ? 0 : questionCount(p);
      if (nq0 > 100) { col.items.push({ place: "", rest: "El curso tiene " + nq0 + " preguntas. El máximo es 100 (es el límite de datos que guarda un LMS con SCORM 1.2)." }); }
      (only == null ? CS.Pretest.errors(p) : []).forEach(function (m) { col.items.push({ place: "", rest: m, go: function () { App.showView("edit", true); var z = CS.Pretest.zone(p); E.go(Math.max(0, z.a)); } }); });
      if (only == null && CS.Quiz.on(p) && !CS.Quiz.count(p)) { col.items.push({ place: "", rest: "El curso se completa al aprobar el cuestionario final, pero no tiene preguntas. Añade al menos una o, en «Curso», elige «Al ver todas las diapositivas».", go: function () { App.showView("edit", true); E.go(CS.Quiz.zone(p).a); } }); }
      return !col.items.length;
    }
    var nq = only != null ? 0 : questionCount(p);
    if (nq > 100) {
      App.message("Demasiadas preguntas", "El curso tiene " + nq + " preguntas. El máximo es 100 (es el límite de datos que guarda un LMS con SCORM 1.2).", [{ label: "Entendido" }]);
      return false;
    }
    if (bad >= 0) {
      var onlyQuestions = !other && msgs.every(function (m) { return !/enlace no tiene|imagen está vacía|vídeo está vacío|audio está vacío|archivo para descargar está vacío|audio no tiene transcripción/.test(m); });
      App.message(onlyQuestions ? "Revisa las preguntas" : "Revisa el curso", [h("ul", null, msgs.map(function (m) { return h("li", { class: "notr", text: capFrases(window.CuriI18n && CuriI18n.t ? CuriI18n.t(m) : m) }); }))],
        (anyway ? [{ label: "Ver igualmente", ghost: true, on: anyway }] : []).concat([{ label: onlyQuestions ? (badSlot && /^opt/.test(badSlot) ? "Ir a la opción" : "Ir a la pregunta") : "Ir a la diapositiva", on: function () { E.focusSlot = badSlot; if (badEsc) { CS.Conversa.abre(p.slides[bad], badEsc); } App.showView("edit", true); E.go(bad); if (badAudio >= 0 && CS.LayoutEditor) { CS.LayoutEditor.selectCell(badAudio); setTimeout(function () { var t = $("p-atr"); if (t) { t.focus(); } }, 0); } } }]));
      return false;
    }
    var pe = only == null ? CS.Pretest.errors(p) : [];
    if (pe.length) {
      App.message("Revisa el cuestionario inicial", [h("ul", null, pe.map(function (m) { return h("li", { text: m }); }))],
        [{ label: "Ir al cuestionario inicial", on: function () { App.showView("edit", true); var z = CS.Pretest.zone(p), bq = CS.Pretest.questions(p).filter(function (q) { return !CS.Pretest.secName(p, q.ev); })[0]; E.go(bq ? p.slides.indexOf(bq) : Math.max(0, z.a)); } }]);
      return false;
    }
    if (only == null && CS.Quiz.on(p) && !CS.Quiz.count(p)) {
      App.message("El cuestionario final está vacío", "El curso se completa al aprobar el cuestionario final, pero no tiene preguntas. Añade al menos una o, en «Curso», elige «Al ver todas las diapositivas».",
        [{ label: "Ir al cuestionario", on: function () { App.showView("edit", true); E.go(CS.Quiz.zone(p).a); } }]);
      return false;
    }
    return true;
  }
  function ensureResult() {
    var p = E.project;
    if ((gradedCount(p) || (CS.Juegos && CS.Juegos.anyCount(p))) && !p.slides.some(function (s) { return s.type === "result"; })) {
      p.slides.push(CS.newResult());
      E.dirty = true;
      E.renderThumbs();
      return true;
    }
    return false;
  }

  var working = false;
  async function exclusive(fn) {
    if (working) { return false; }
    working = true;
    var back = CS.EdIdiomas ? CS.EdIdiomas.suspend() : null;
    try { return await fn(); } finally { working = false; if (back) { back(false); } }
  }
  App.isBusy = function () { return working || busy; };

  async function needFondo(s, p, i) {
    if (CS.framed(s, p)) { await needFondo(CS.frameBgSlide(), p, i); }
    var fb = CS.bgOf(s, p.theme);
    if (!fb.preset || CS.fondoReady(fb.preset, fb.th)) { return; }
    for (var t = 0; t < 2 && !CS.fondoReady(fb.preset, fb.th); t++) { await CS.loadFondo(fb.preset, fb.th); }
    if (!CS.fondoReady(fb.preset, fb.th)) {
      var e = new Error("fondo"); e.friendly = "No se ha podido cargar el fondo predefinido «" + CS.fondo(fb.preset).name + "» de la diapositiva " + (i + 1) + ". Comprueba la conexión y vuelve a intentarlo.";
      throw e;
    }
  }
  function trimRt(rt) {
    if (!Array.isArray(rt) || !rt.length) { return undefined; }
    var b = JSON.parse(JSON.stringify(rt)), plain = function () { return b.map(function (x) { return x.r.map(function (r) { return r.t; }).join(""); }).join("\n"); };
    while (b.length && !plain().slice(0, 1).trim() && plain().length) {
      if (!b[0].r.length || !b[0].r.map(function (r) { return r.t; }).join("")) { b.shift(); continue; }
      var r0 = b[0].r[0]; r0.t = r0.t.replace(/^\s+/, ""); if (!r0.t) { b[0].r.shift(); }
    }
    while (b.length && plain().length && !plain().slice(-1).trim()) {
      var L = b[b.length - 1];
      if (!L.r.length || !L.r.map(function (r) { return r.t; }).join("")) { b.pop(); continue; }
      var r1 = L.r[L.r.length - 1]; r1.t = r1.t.replace(/\s+$/, ""); if (!r1.t) { L.r.pop(); }
    }
    return b.length ? b : undefined;
  }
  async function engineSlides(p, width, asUrl, onStep, urls) {
    var out = [];
    var clean = asUrl ? null : await CS.Img.cleanCopies(packageAssets(p));
    var F = files(asUrl, urls, clean);
    if (CS.Conversa && CS.Conversa.preload) { await CS.Conversa.preload(p); } if (CS.Narracion) { await CS.Narracion.preload(p); }
    var tp = CS.Tpl ? await CS.Tpl.forEngine(p, F) : null, fondos = {};
    var frameFile = null;
    for (var i = 0; i < p.slides.length; i++) {
      var s = p.slides[i];
      onStep(i / p.slides.length, "Preparando la diapositiva " + (i + 1) + " de " + p.slides.length + "…");
      if (s.type === "content" || s.type === "layout" || s.type === "game") { await needFondo(s.type === "game" ? null : s, p, i); }
      if (s.type === "content") {
        var c;
        await CS.ensureImages(s, "exportar");
        var capa = !!tp && CS.Tpl.on(p, s);
        try { c = CS.Render.toCanvas(s, p, width, { noFrame: true, onlyEls: capa }); } finally { CS.unpin("exportar"); }
        var enc = capa ? await CS.Tpl.encodeAlpha(c) : await CS.Render.encode(c);
        c.width = c.height = 0;
        var bks = CS.A11y.pageBlocks(s), item = { ext: enc.ext, text: window.CurioseaScorm.pageText.write(bks), blocks: bks };
        if (capa) { await fondoDe(s, item); }
        if (CS.framed(s, p)) {
          if (!frameFile) {
            var fs0 = CS.frameBgSlide(), fc;
            await CS.ensureImages(fs0, "marco");
            try { fc = CS.Render.toCanvas(fs0, p, Math.min(width, 1280)); } finally { CS.unpin("marco"); }
            var fe = await CS.Render.encode(fc); fc.width = fc.height = 0;
            frameFile = F.file(fe.blob, { ext: fe.ext, key: "marco" });
          }
          item.fr = frameFile; item.frr = Math.round(CS.num(p.theme.radius, 0, 40, 12));
        }
        if (CS.A11y && CS.A11y.on(p) && CS.A11y.isPage(s) && !s.textOnly && String(s.desc || "").trim()) { item.desc = String(s.desc).trim().slice(0, 1000); }
        if (asUrl) { item.url = URL.createObjectURL(enc.blob); if (urls) { urls.push(item.url); } } else { item.blob = enc.blob; }
        item.media = slideMedia(s, p, F);
        item.links = slideLinks(s, p);
        if (CS.Capas && CS.Capas.on(s)) { var cp = await CS.Capas.forEngine(s, p, width, F, capa); if (cp) { item.cp = cp; CS.Capas.enlaces(s, item.links); } }
        out.push(item);
      } else if (s.type === "layout") {
        await CS.ensureImages(s, "exportar");
        try { out.push(layoutItem(s, p, F)); } finally { CS.unpin("exportar"); }
      } else if (s.type === "question") {
        var qi = { type: "question", qtype: s.qtype, prompt: s.prompt.trim(), fbOk: s.fbOk.trim(), fbKo: s.fbKo.trim(),
          graded: s.graded === false ? false : undefined, fq: CS.Quiz.isQuizQ(E.project, s) ? true : undefined,
          tries: s.tries,
          shuffleAnswers: s.noShuf !== true,
          qd: ["right", "left", "top", "card"].indexOf(s.qd) >= 0 ? s.qd : undefined,
          pt: CS.Pretest.isPreQ(E.project, s) ? true : undefined,
          ev: (function () { var k = (p.sections || []).findIndex(function (x) { return x.id === s.ev; }); return k >= 0 && (CS.Pretest.isPreQ(E.project, s) || CS.Quiz.isQuizQ(E.project, s)) ? k : undefined; })(),
          options: s.options.filter(E.optFilled).map(function (o) {
            var oo = { text: o.text.trim(), correct: o.correct };
            if (o.textRt && s.qtype !== "truefalse") { oo.textRt = trimRt(o.textRt); }
            var r = s.qtype !== "truefalse" && CS.Img.forEngine(o.img, F.img);
            if (r) { oo.img = r; }
            return oo;
          }) };
        ["img", "fbOkImg", "fbKoImg"].forEach(function (k) { var r = CS.Img.forEngine(s[k], F.img); if (r) { qi[k] = r; } });
        ["prompt", "fbOk", "fbKo"].forEach(function (k) { if (s[k + "Rt"]) { qi[k + "Rt"] = trimRt(s[k + "Rt"]); } });
        if (CS.Ex.is(s)) { CS.Ex.forEngine(s, qi, F); delete qi.shuffleAnswers; }
        out.push(qi);
      } else if (s.type === "game") {
        out.push(CS.Juegos.forEngine(s, p, F));
      } else if (s.type === "story") {
        out.push(await CS.Historia.forEngine(s, p, F, asUrl));
      } else if (s.type === "talk") {
        out.push(CS.Conversa.forEngine(s, p, F));
      } else if (s.type === "decision") {
        out.push({ type: "decision", prompt: s.prompt.trim(), promptRt: trimRt(s.promptRt), options: s.options.map(function (o) { return { text: o.text.trim(), textRt: trimRt(o.textRt), correct: !!o.correct }; }) });
      } else if (s.type === "qintro") {
        out.push({ type: "qintro", title: (s.title || "").trim(), text: (s.text || "").trim() });
      } else if (s.type === "ptintro") {
        out.push({ type: "ptintro", title: (s.title || "").trim(), text: (s.text || "").trim() });
      } else if (s.type === "itin") {
        out.push({ type: "itin" });
      } else if (s.type === "index") {
        out.push(s.fixed === true ? { type: "index", fx: 1 } : { type: "index" });
      } else if (s.type === "cover") {
        var cvi = { type: "cover", d: CS.Piezas.coverD(s), title: (p.title || "").trim(), kick: String(s.kick || "").trim(), sub: String(s.sub || "").trim() };
        var cvr = CS.Img.forEngine(s.img, F.img); if (cvr) { cvi.img = cvr; }
        out.push(cvi);
      } else if (!CS.Quiz.on(E.project)) {
        var fi = { type: "result", passTitle: (s.endTitle || "").trim(), passMsg: (s.endMsg || "").trim(), failTitle: "", failMsg: "" };
        if (s.d === "image" || s.d === "minimal") { fi.d = s.d; }
        if (s.credit && s.credit.trim()) { fi.credit = s.credit.trim(); }
        var fr = CS.Img.forEngine(s.endImg, F.img); if (fr) { fi.passImg = fr; }
        out.push(fi);
      } else {
        var ri = { type: "result", passTitle: s.passTitle.trim(), passMsg: s.passMsg.trim(), failTitle: s.failTitle.trim(), failMsg: s.failMsg.trim() };
        if (s.d === "image" || s.d === "minimal") { ri.d = s.d; }
        else if (!s.d && E.project.eqv === 2) { ri.e2 = 1; }
        if (s.credit && s.credit.trim()) { ri.credit = s.credit.trim(); }
        ["passImg", "failImg"].forEach(function (k) { var r = CS.Img.forEngine(s[k], F.img); if (r) { ri[k] = r; } });
        out.push(ri);
      }
      var last = out[out.length - 1];
      if (last) {
        if (tp) { CS.Tpl.mark(p, s, last, tp); }
        if (CS.Narracion) { CS.Narracion.forEngine(s, p, F, last); }
        last.name = CS.slideName(s, i);
        var si = (p.sections || []).findIndex(function (x) { return x.id === s.sec; });
        if (si >= 0) { last.secIdx = si; }
        var ei = E.project.slides.indexOf(s);
        if (ei >= 0 && CS.Quiz.on(E.project) && ei >= CS.Quiz.tailStart(E.project)) { last.secIdx = (E.project.sections || []).length; }
        var ptz = CS.Pretest.zone(E.project);
        if (ei >= 0 && ptz.a >= 0 && ei >= ptz.a && ei <= ptz.z) { last.secIdx = (E.project.sections || []).length + (CS.Quiz.on(E.project) ? 1 : 0); }
        if (typeof s.br === "number") { last.bo = s.br; }
        if (s.fin === true && ei >= 0 && CS.Quiz.on(E.project) && CS.Piezas && CS.Piezas.endFree(E.project)) { last.fin = 1; }
      }
      await new Promise(function (r) { setTimeout(r, 0); });
    }
    if (tp) { out.tpl = tp; }
    return out;
    async function fondoDe(s, item) {
      var b = s.bg || {}, fb = b.mode === "course" ? CS.bgOf(s, p.theme) : null, llana = fb ? !fb.asset && !fb.preset : !b.asset;
      item.bc = fb ? fb.color : b.mode === "none" ? CS.color(p.theme.bg, "#ffffff") : CS.color(b.color, "#ffffff"); if (llana) { return; }
      var key = fb ? JSON.stringify([fb.color, fb.asset, fb.preset, fb.veil]) : JSON.stringify(b);
      if (!fondos[key]) {
        var f0 = { id: s.id, type: "content", bg: b, elements: [], tpl: s.tpl }, fc; await CS.ensureImages(f0, "fondo"); try { fc = CS.Render.toCanvas(f0, p, width, { noFrame: true, noTpl: true }); } finally { CS.unpin("fondo"); }
        var fe = await CS.Render.encode(fc); fc.width = fc.height = 0; fondos[key] = { blob: fe.blob, ext: fe.ext, key: "tplfondo-" + Object.keys(fondos).length };
      }
      item.bi = F.file(fondos[key].blob, { ext: fondos[key].ext, key: fondos[key].key });
    }
  }
  function files(asUrl, urls, clean) {
    function file(blob, extra) {
      if (!blob) { return null; }
      var o = extra || {};
      if (asUrl) { o.url = URL.createObjectURL(blob); if (urls) { urls.push(o.url); } } else { o.blob = blob; }
      return o;
    }
    function img(id) { var a = id && CS.assets.get(id); return a ? file((clean && clean.get(id)) || a.blob, { ext: CS.extOf(a.type), key: id }) : null; }
    return { file: file, img: img };
  }
  function layoutItem(s, p, F) {
    var file = F.file, img = F.img;
    var th = p.theme, bg = CS.effectiveBg(s, th), rects = CS.cellRects(s, p);
    var fb = CS.bgOf(s, th), fr = fb.preset ? CS.fondoReady(fb.preset, fb.th) : null;
    var item = { type: "layout", radius: CS.slideRadius(s, th), bg: fb.mode === "tpl" ? fb.color : fb.mode === "own" ? s.bg.color || null : null, bgImg: img(fb.asset), veil: fb.asset ? fb.veil : null,
      fondo: fr ? file(fr.blob, { ext: fb.ill ? "webp" : "svg", key: "fondo-" + fb.preset + (fb.th !== th ? "-" + fb.color.slice(1) : "") }) : null, cells: [] };
    if (fb.mode === "tpl") { item.tb1 = 1; }
    if (fr && fb.ill) { item.fil = { m: fb.ill.m, f: fb.ill.f, r: fb.ill.ir, c: fb.ill.zc, z: [fb.ill.z.l / 100, fb.ill.z.r / 100, fb.ill.z.t / 100, fb.ill.z.b / 100] }; }
    var sinT = CS.Tpl && CS.Tpl.sides(p, s) ? CS.cellRects(s, p, true) : null;
    rects.forEach(function (r, i) {
      var e = s.cells[i], c = { x: r.x / p.size.w, y: r.y / p.size.h, w: r.w / p.size.w, h: r.h / p.size.h };
      if (sinT) { c.f = [sinT[i].x / p.size.w, sinT[i].y / p.size.h, sinT[i].w / p.size.w, sinT[i].h / p.size.h]; }
      if (CS.layout(s.layout).tf) { c.tf = r.tf || 3; if (r.tb) { c.tb = 1; } if (r.pl || r.pr) { c.ti = [Math.round(r.pl * 9600 / p.size.w) / 10, Math.round(r.pr * 9600 / p.size.w) / 10]; } }
      if (e) {
        var el = JSON.parse(JSON.stringify(e)), col = CS.cellColors(e, th, bg); delete el.busca; if (el.front) { delete el.front.busca; }
        if (!(CS.A11y && CS.A11y.on(p)) && !e.bank) { delete el.dec; }
        if (e.kind === "card") {
          col.bg = e.bg || CS.cardFrontDefault(th); col.text = e.color || CS.onColor(col.bg);
          var cfs = { front: CS.cardFace(e, "front", th), back: CS.cardFace(e, "back", th) }, legacyImg = false, bgVeil = false;
          ["front", "back"].forEach(function (f) {
            var cf = cfs[f];
            delete el[f].img;
            if (cf.img) { var r = CS.Img.forEngine(e[f].img, img); if (r) { el[f].img = r; if (cf.legacy) { legacyImg = true; } if (cf.bgImg) { bgVeil = true; } } }
            var fc = e[f];
            if (fc.mode != null || fc.color2 != null || fc.opacity != null || fc.size || fc.align) {
              el[f].fx = { m: cf.mode === "image" && !el[f].img ? "color" : cf.mode, c1: cf.c1, c2: cf.c2, op: Math.round(cf.op * 100), fg: cf.fg, sz: cf.size, al: cf.align };
            }
            delete el[f].mode; delete el[f].color2; delete el[f].opacity; delete el[f].size; delete el[f].align;
          });
          if (legacyImg) { el.imgPos = e.imgPos || "top"; } else { delete el.imgPos; }
          if (bgVeil || (legacyImg && el.imgPos === "bg")) { el.veil = { front: CS.Img.veil(cfs.front.fg, cfs.front.c1), back: CS.Img.veil(cfs.back.fg, cfs.back.c1) }; }
        }
        if (e.kind === "text") {
          delete el.box; delete el.boxc; delete el.bandc;
          if (col.bx) {
            el.bx = { s: col.bx.s, f: col.bx.fill || null, l: col.bx.line || null };
            if (col.bx.s === "label") { var bnd = CS.bandColor(th, CS.bandStep(p, s, e)); el.bx.b = bnd.bg; el.bx.ob = bnd.fg; }
          }
        }
        delete col.bx;
        el.c = col;
        if (e.kind === "image" || e.kind === "imagetext") { el.img = img(e.asset); }
        if (e.kind === "decision") { el.options.forEach(function (o) { if (o.textRt) { o.textRt = trimRt(o.textRt); } }); }
        if (e.kind === "link" && !el.label) { el.label = CS.ct("Abrir el enlace", p.lang); }
        if (e.kind === "video") { el.media = videoItem(e, p, file, img); }
        if (e.kind === "audio" || e.kind === "file") {
          var md = CS.media.get(e.media), mc = CS.Medios.cardColors(e, th, bg);
          el.c = { bg: null, text: mc.text, accent: mc.accent, button: mc.btn, onButton: mc.onBtn, card: mc.card, sub: mc.sub, trk: mc.trk };
          el.media = md ? file(md.blob, { key: e.media, ext: CS.Medios.extOf(md.type) }) : null;
          if (e.kind === "audio") { el.poster = e.poster && CS.assets.get(e.poster) ? img(e.poster) : null; el.btnBd = mc.btn !== mc.accent; }
          else { el.ic = CS.Medios.iconColor(e.ext, th); el.size = md ? md.blob.size : 0; }
        }
        if (e.kind === "hotspots") {
          el.img = img(e.asset);
          var bm = e.asset && CS.image(e.asset); el.ratio = bm ? Math.round(bm.width / bm.height * 10000) / 10000 : 16 / 9;
          el.points = e.points.map(function (pt) {
            var pc = CS.pinColor(e, pt, th);
            var bl = (CS.pointBlocks(pt).blocks || []).filter(CS.blockFilled).map(function (b) {
              if (b.t === "text") { return { t: "text", body: b.body, bodyRt: b.bodyRt }; }
              if (b.t === "image") { return { t: "image", img: img(b.asset), alt: b.alt, dec: b.dec === true && CS.A11y.on(p) }; }
              if (b.t === "link") { return { t: "link", text: b.text, url: CS.safeLink(b.url) }; }
              var vm = videoItem({ source: b.source, media: b.media, captions: b.captions, url: b.url, page: b.page, provider: b.provider, poster: b.poster, title: b.title, transcript: b.transcript }, p, file, img);
              return vm ? { t: "video", media: vm } : null;
            }).filter(Boolean);
            return { x: pt.x, y: pt.y, title: pt.title, titleRt: pt.titleRt, blocks: bl, icon: pt.icon, color: pc.bg };
          });
          delete el.pinColor;
        }
        if (e.kind === "infographic") {
          var ic = CS.infoColors(e, th);
          el.items = e.items.map(function (it, n) {
            return { title: it.title, body: it.body, titleRt: it.titleRt, bodyRt: it.bodyRt, icon: it.showIcon ? it.icon : null, color: ic[n].bg, accent: ic[n].ac || undefined,
              more: { title: it.more.title, body: it.more.body, titleRt: it.more.titleRt, bodyRt: it.more.bodyRt, img: img(it.more.asset), alt: it.more.alt, dec: it.more.dec === true && CS.A11y.on(p) } };
          });
          var bk = e.back;
          el.back = { mode: bk.mode, color: bk.color || CS.infoBackDefault(th, bk.mode === "color" ? 0 : 1), color2: bk.color2 || CS.infoBackDefault(th, 2), img: bk.mode === "image" ? img(bk.asset) : null, opacity: bk.opacity };
          el.c.text = CS.readable(th.text, CS.infoBackdrop(e, th, bg));
        }
        c.el = el;
      }
      item.cells.push(c);
    });
    return item;
  }
  function videoItem(e, p, file, img) {
    var m = { title: e.title || "Vídeo" };
    if (CS.A11y && CS.A11y.on(p) && String(e.transcript || "").trim()) { m.tr = String(e.transcript).trim().slice(0, 20000); }
    if (e.source === "embed") { m.type = "embed"; m.url = CS.embedSrc(e); m.page = e.page; m.provider = e.provider; m.loop = !!e.loop; return m.url ? m : null; }
    var v = CS.media.get(e.media);
    if (!v) { return null; }
    m.type = "video"; m.ext = CS.extOfMedia(v.type); m.key = e.media; m.loop = !!e.loop; m.required = !!e.required;
    var f = file(v.blob); if (f.url) { m.url = f.url; } else { m.blob = f.blob; }
    var c = e.captions && CS.media.get(e.captions);
    if (c) { m.captions = file(c.blob, { key: e.captions }); }
    if (e.poster && CS.assets.get(e.poster)) { m.poster = img(e.poster); }
    vxItem(m, e, p);
    return m;
  }
  function vxItem(m, e, p) {
    var vx = CS.VideoIx && CS.VideoIx.forEngine(e);
    if (!vx) { return; }
    m.vx = vx;
    if (m.tr) { m.tr = (m.tr + "\n\n" + CS.ct("Puntos del vídeo", p.lang) + ":\n" + CS.VideoIx.lines(e, p.lang).join("\n")).slice(0, 20000); }
  }
  function slideMedia(s, p, F) {
    var file = F.file;
    return (s.elements || []).filter(function (e) { return e.kind === "video"; }).map(function (e) {
      var m = { x: e.x / p.size.w, y: e.y / p.size.h, w: e.w / p.size.w, h: e.h / p.size.h, title: e.title || "Vídeo" };
      if (CS.A11y && CS.A11y.on(p) && String(e.transcript || "").trim()) { m.tr = String(e.transcript).trim().slice(0, 20000); }
      if (e.source === "embed") { m.type = "embed"; m.url = CS.embedSrc(e); m.page = e.page; m.provider = e.provider; m.loop = !!e.loop; return m.url ? m : null; }
      var v = CS.media.get(e.media);
      if (!v) { return null; }
      m.type = "video"; m.ext = CS.extOfMedia(v.type); m.key = e.media; m.loop = !!e.loop; m.required = !!e.required;
      var f = file(v.blob); if (f.url) { m.url = f.url; } else { m.blob = f.blob; }
      var c = e.captions && CS.media.get(e.captions);
      if (c) { m.captions = file(c.blob, { key: e.captions }); }
      if (e.poster && CS.assets.get(e.poster)) { m.poster = F.img(e.poster); }
      vxItem(m, e, p);
      return m;
    }).filter(Boolean);
  }
  function slideLinks(s, p) {
    var out = (s.links || []).slice();
    (s.elements || []).forEach(function (e) { out = out.concat(CS.Render.linkRects(e)); });
    return out.map(function (l) { return { x: l.x / p.size.w, y: l.y / p.size.h, w: l.w / p.size.w, h: l.h / p.size.h, url: l.url, text: l.text }; });
  }
  function usedIcons(p) {
    var out = {};
    (p.sections || []).forEach(function (x) { var ic = x.icon && CS.icon(x.icon); if (ic) { out[x.icon] = ic.d.slice(); } });
    p.slides.forEach(function (s) {
      (s.cells || []).forEach(function (e) {
        if (!e) { return; }
        var ids = e.kind === "hotspots" ? e.points.map(function (x) { return x.icon; }) : e.kind === "infographic" ? e.items.map(function (x) { return x.showIcon ? x.icon : null; }) : e.kind === "steps" ? e.items.map(function (x) { return x.icon; }) : [];
        ids.forEach(function (id) { var ic = CS.icon(id); if (ic) { out[id] = ic.d.slice(); } });
      });
    });
    return out;
  }
  function engineOptions(p, slides, fonts) {
    return { tpl: slides.tpl || undefined, credits: CS.Banco ? CS.Banco.credits(p).map(function (x) { return x.c.s === "banco" ? { key: x.id, s: "banco", id: x.c.id, l: x.c.l, o: x.c.o, a: x.c.a, u: x.c.u } : { key: x.id, a: x.c.a, u: x.c.u }; }) : [],
      icons: usedIcons(p), aspect: p.size.w / p.size.h, title: p.title, lang: p.lang, idLang: p.scormLang || undefined,
      accent: p.theme ? p.theme.primary : p.accent, credit: p.credit, passScore: p.passScore, attempts: p.attempts,
      nav: p.nav, a11y: p.a11y !== false, menu: p.menu !== false, keep: p.keep === "best" ? "best" : "last", theme: p.theme, themeOn: conTema(p), fonts: fonts || [], slides: slides,
      ufonts: CS.UFonts.forExport(p).length ? CS.UFonts.forExport(p) : undefined,
      completion: CS.Quiz.on(p) ? "quiz" : "view", shuffle: p.shuffle === true, showCorrect: p.showCorrect !== false,
      sections: (p.sections || []).map(function (x) { return x.name; }).concat(CS.Quiz.on(p) ? [CS.ct("Cuestionario final", p.lang)] : []).concat(CS.Pretest.on(p) ? [CS.ct("Cuestionario inicial", p.lang)] : []),
      authorSections: (p.sections || []).length,
      sectionIcons: (p.sections || []).map(function (x) { return x.icon || null; }), resume: p.resume === "go" ? "go" : "ask", progressBar: CS.PB_MODES.indexOf(p.progressBar) >= 0 ? p.progressBar : "pct",
      flow: p.flow === "vertical" ? "vertical" : "slides",
      animIn: p.animIn || undefined, animTr: p.animTr || undefined,
      lmsInter: p.lmsInter === true && CS.Quiz.on(p) ? true : undefined,
      duration: CS.Piezas ? CS.Piezas.dur(E.project) || undefined : undefined, ixDesign: CS.Piezas ? CS.Piezas.ixD(E.project) : undefined, ixSeen: E.project.ixSeen !== false,
      noEnd: !!(CS.Piezas && CS.Piezas.endOut(E.project)),
      quizEnd: CS.Piezas && CS.Quiz.on(E.project) ? (CS.Piezas.endOff(E.project) ? "off" : CS.Piezas.endFree(E.project) ? "free" : undefined) : undefined,
      mobileVertical: p.mobileVertical !== false, entry: p.entry || "ask",
      pretest: CS.Pretest.on(p) ? { pct: CS.Pretest.pct(p), noSkip: (p.sections || []).map(function (x, k) { return x.noSkip ? k : -1; }).filter(function (k) { return k >= 0; }), icons: (p.sections || []).map(function (x) { return x.icon || null; }), after: !!p.ptAfterCover && !!p.slides[0] && p.slides[0].type !== "ptintro", showOk: p.ptShowOk === true } : null };
  }
  function conTema(p) { return p.slides.some(function (s) { return s.type === "layout" || s.type === "game"; }) || !p.slides.some(function (s) { return s.type === "content"; }); }
  async function themeFonts(p) {
    if (!conTema(p)) { return []; }
    var out = [];
    var list = [p.theme.fontHead, p.theme.fontBody].map(CS.themeFont).filter(function (f) { return f && !f.user; });
    for (var i = 0; i < list.length; i++) {
      var weights = list[i].bold ? ["400", "700"] : ["400"];
      for (var j = 0; j < weights.length; j++) {
        var file = list[i].file + "-" + weights[j] + ".woff2";
        if (out.some(function (x) { return x.file === file; })) { continue; }
        var r = await fetch("lib/fonts/" + file + "?v=" + CurioseaScorm.version);
        if (!r.ok) { throw new Error("No se ha podido leer la tipografía " + list[i].name); }
        out.push({ file: file, blob: await r.blob() });
      }
    }
    var lic = await fetch("lib/fonts/LICENCIAS.txt?v=" + CurioseaScorm.version);
    if (lic.ok) {
      var parts = [await lic.blob()];
      if (list.some(function (f) { return f.extra; })) { var l2 = await fetch("lib/fonts/LICENCIAS-2.txt?v=" + CurioseaScorm.version); if (l2.ok) { parts.push(await l2.blob()); } }
      var uf = CS.UFonts.forExport(p);
      if (uf.length) { parts.push(new Blob(["\n" + (CS.ct("Tipografías añadidas por quien hizo el curso", p.lang)) + " (" + [].concat.apply([], uf.map(function (x) { return ["u-" + CS.UFonts.idOf(x.fam) + "." + x.fmt].concat((x.vs || []).map(function (v) { return "u-" + v.id + "." + v.fmt; })); })).join(", ") + "): " + (CS.ct("la persona que hizo el curso confirmó en Lienzoo que su licencia permite usarlas en cursos y repartirlas dentro del paquete SCORM.", p.lang)) + "\n"])); }
      out.push({ file: "LICENCIAS.txt", blob: new Blob(parts, { type: "text/plain" }) });
    }
    return out;
  }
  function friendlyError(e) {
    if (e && e.friendly) { return e.friendly; }
    if (e && /^(Pregunta incompleta|El curso tiene más de|No hay diapositivas)/.test(e.message || "")) { return e.message; }
    return "Vuelve a intentarlo.";
  }

  function a11yGate(go) {
    var miss = CS.A11y ? CS.A11y.missing(E.project) : [];
    if (!miss.length) { return false; }
    var np = miss.filter(function (m) { return m.kind === "page"; }).length, ni = miss.filter(function (m) { return m.kind === "img"; }).length, nv = miss.filter(function (m) { return m.kind === "video"; }).length, na = miss.filter(function (m) { return m.kind === "audio"; }).length;
    var parts = [];
    if (np) { parts.push([np === 1 ? "1 página" : np + " páginas"]); }
    if (ni) { parts.push([ni === 1 ? "1 imagen" : ni + " imágenes"]); }
    var intro = h("p", null, ["Hay "]);
    parts.forEach(function (x, k) { if (k) { intro.appendChild(document.createTextNode(" y ")); } intro.appendChild(h("b", { text: x[0] })); });
    if (parts.length) { intro.appendChild(document.createTextNode(" sin descripción" + (nv || na ? "" : "."))); }
    if (nv || na) {
      intro.appendChild(document.createTextNode(parts.length ? " y " : ""));
      if (nv) { intro.appendChild(h("b", { text: nv === 1 ? "1 vídeo" : nv + " vídeos" })); }
      if (nv && na) { intro.appendChild(document.createTextNode(" y ")); }
      if (na) { intro.appendChild(h("b", { text: na === 1 ? "1 audio" : na + " audios" })); }
      intro.appendChild(document.createTextNode(" sin transcripción."));
    }
    intro.appendChild(document.createTextNode(na && !np && !ni && !nv ? " Sin ella, quien no puede oír el audio no sabrá qué se dice." : " Sin ellas, las personas que usan lector de pantalla no sabrán qué muestran."));
    var ul = h("ul", { class: "a11y-miss" }, miss.slice(0, 12).map(function (m) {
      return h("li", null, [h("button", { type: "button", class: "linkbtn", text: m.label, onclick: function () { closeDialog(dlg); goToMissing(m); } })]);
    }).concat(miss.length > 12 ? [h("li", { text: "y " + (miss.length - 12) + " más." })] : []));
    App.message("Faltan descripciones", [intro, ul], [{ label: "Exportar igualmente", ghost: true, on: go }, { label: "Ir a la primera", on: function () { goToMissing(miss[0]); } }]);
    return true;
  }
  App.a11yGate = a11yGate;
  function sampleGate(go) {
    var list = CS.Galeria && CS.Galeria.samples ? CS.Galeria.samples(E.project) : [];
    if (!list.length) { return false; }
    var dlg = $("dlg-msg");
    var ul = h("ul", { class: "a11y-miss" }, list.slice(0, 12).map(function (k) {
      return h("li", null, [h("button", { type: "button", class: "linkbtn", onclick: function () { closeDialog(dlg); App.showView("edit", true); E.go(k.slide); } },
        [h("span", { text: E.place(k.slide) }), document.createTextNode(": "), h("span", { text: CS.Galeria.sampleKinds(k) })])]);
    }).concat(list.length > 12 ? [h("li", { text: "y " + (list.length - 12) + " más." })] : []));
    var content = [h("p", { text: list.length === 1 ? "Esta diapositiva de la galería sigue con contenido de ejemplo. Cámbialo por el tuyo antes de publicar el curso:" : "Estas diapositivas de la galería siguen con contenido de ejemplo. Cámbialo por el tuyo antes de publicar el curso:" }), ul];
    if (list.some(function (k) { return k.e; })) { content.push(h("p", { text: "Los enlaces de ejemplo no tienen dirección: escríbela en cada enlace o quítalo (sin dirección, el curso no se puede exportar)." })); }
    if (list.some(function (k) { return k.f; })) { content.push(h("p", { text: "Las fotos de ejemplo van como decorativas (sin texto alternativo): cámbialas por las tuyas y descríbelas." })); }
    if (list.some(function (k) { return k.m; })) { content.push(h("p", { text: "Los audios y archivos de ejemplo no tienen archivo: elige el tuyo en cada uno o quítalo (sin archivo, el curso no se puede exportar)." })); }
    App.message("Hay contenido de ejemplo", content, [{ label: "Exportar igualmente", ghost: true, on: go }, { label: "Ir a la diapositiva", on: function () { App.showView("edit", true); E.go(list[0].slide); } }]);
    return true;
  }
  App.sampleGate = sampleGate;
  function vxGate(go) {
    var list = CS.VideoIx && E.project ? CS.VideoIx.warnings(E.project) : [];
    if (!list.length) { return false; }
    var dlg = $("dlg-msg");
    var ul = h("ul", { class: "a11y-miss" }, list.slice(0, 12).map(function (k) {
      return h("li", null, [h("button", { type: "button", class: "linkbtn", onclick: function () { closeDialog(dlg); App.showView("edit", true); E.go(k.slide); } }, [h("span", { text: E.place(k.slide) }), document.createTextNode(": "), h("span", { text: k.text })])]);
    }).concat(list.length > 12 ? [h("li", { text: "y " + (list.length - 12) + " más." })] : []));
    App.message("Revisa los vídeos interactivos", [h("p", { text: "Lo que se indica no llegará al curso. Puedes exportar igualmente o arreglarlo antes:" }), ul],
      [{ label: "Exportar igualmente", ghost: true, on: go }, { label: "Ir a la diapositiva", on: function () { App.showView("edit", true); E.go(list[0].slide); } }]);
    return true;
  }
  var sampleGate0 = sampleGate;
  sampleGate = function (go) { if (sampleGate0(function () { if (!vxGate(go)) { go(); } })) { return true; } return vxGate(go); };
  App.sampleGate = sampleGate; App.vxGate = vxGate;
  function goToMissing(m) {
    if (m.tpl) { App.goToMissing(m); return; }
    App.showView("edit", true);
    var s = E.project.slides[m.slide];
    if (m.item && m.item.slot) { goToSlot(m.slide, m.item.slot); return; }
    E.go(m.slide);
    if (s && s.type === "layout" && m.item && m.item.cell >= 0) {
      if (m.item.sub && CS.InteractiveEditor) { CS.InteractiveEditor.sub = m.item.sub; }
      CS.LayoutEditor.selectCell(m.item.cell);
      if (m.item.sub && CS.InteractiveEditor && CS.InteractiveEditor.sub !== m.item.sub) { CS.InteractiveEditor.sub = m.item.sub; E.renderProps(); }
      var ck = (s.cells[m.item.cell] || {}).kind, fid = m.item.fid || (ck === "hotspots" ? "p-ptalt" : ck === "infographic" ? "p-malt" : ck === "video" ? "p-vtr" : "p-calt");
      setTimeout(function () { var t = $(fid) || document.querySelector("#props-body textarea:not([disabled])"); if (t) { t.focus(); t.scrollIntoView({ block: "center" }); } }, 0);
      return;
    }
    if ((m.kind === "video" || m.kind === "cc") && m.item && m.item.el && E.select) { E.select(m.item.el); setTimeout(function () { var t = $("p-vtr"); if (t) { t.focus(); t.scrollIntoView({ block: "center" }); } }, 0); return; }
    if (E.select) { E.select(null); }
    setTimeout(function () {
      var id = m.kind === "page" ? "p-desc" : m.kind === "tbl" ? "p-alt" : m.kind === "img" ? "p-ialt-" + CS.A11y.images(s).findIndex(function (x) { return x.obj === m.item.obj; }) : "p-vtr";
      var t = $(id); if (t) { t.focus(); t.scrollIntoView({ block: "center" }); }
    }, 0);
  }
  App.goToMissing = goToMissing;

  function shown(p) {
    var X = CS.Estructura;
    var Pz = CS.Piezas, free = !!(Pz && Pz.endFree(p));
    if (!X || (!free && !p.slides.some(function (s) { return s.hide === true; }))) { return p; }
    var off = p.slides.map(function (s, i) { return (s.hide === true && X.canHideType(p, i)) || (free && s.type === "result"); }), live = {};
    p.slides.forEach(function (s, i) { if (!off[i] && s.sec) { live[s.sec] = true; } });
    var sl = p.slides.filter(function (s, i) { return !off[i] || (s.sec && !live[s.sec]); });
    return sl.length === p.slides.length ? p : Object.assign({}, p, { slides: sl });
  }
  App.shown = shown;
  function exportScorm(force, sampleDone) {
    if (sampleDone !== true && E.project && sampleGate(function () { exportScorm(force === true, true); })) { return Promise.resolve(false); }
    if (force !== true && a11yGate(function () { exportScorm(true, true); })) { return Promise.resolve(false); }
    if (CS.ExpIdiomas && E.project && CS.Idiomas && CS.Idiomas.multi(E.project)) {
      return exclusive(async function () { E.finishEditing(); if (!validate(null, null, true)) { return false; } CS.ExpIdiomas.open(); return true; });
    }
    return exclusive(async function () {
      E.finishEditing();
      if (!validate(null, null, true)) { return; }
      var added = ensureResult();
      var p = shown(E.project);
      var inl = expStart("SCORM");
      if (!inl) { App.message("Creando el paquete SCORM", "Preparando…", [], true); }
      try {
        if (CS.Banco) { CS.Banco.syncIcons(p); }
        var slides = await engineSlides(p, 1600, false, App.progress);
        App.progress(0.95, "Comprimiendo el paquete…");
        var zip = await CurioseaScorm.buildPackage(CS.deepNoIso(engineOptions(p, slides, await themeFonts(p))));
        var name = CurioseaScorm.fileName(p.title) + ".zip";
        if (inl && expStop) { var cx = new Error("cancelado"); cx.cancelado = true; throw cx; }
        download(zip, name);
        var nq = gradedCount(p);
        CS.track("scorm_creado", { paginas: slides.length, preguntas: nq, repaso: questionCount(p) - nq, idioma: p.lang });
        CS.track("scorm_descargado", { paginas: slides.length });
        if (inl) {
          expEnd(true, "SCORM", name, zip.size, [added ? "Como el curso tiene preguntas, se ha añadido una pantalla de resultado al final." : null,
            zip.size > 100 * 1048576 ? "Pesa más de 100 MB: algunas plataformas no lo admiten." : null]);
          if (CS.Autosave) { CS.Autosave.afterExport(); }
          setTimeout(function () { if (CS.Nps) { CS.Nps.maybe("scorm"); } }, 300);
          return;
        }
        expDone("SCORM", name);
        closeDialog(dlg);
        App.showView("export", true);
        App.message("Paquete SCORM listo", [
          "Se ha descargado " + CS.au(name) + " (" + CS.mb(zip.size) + "). Súbelo a tu LMS como paquete SCORM 1.2, sin descomprimirlo.",
          added ? "Como el curso tiene preguntas, se ha añadido una pantalla de resultado al final." : null,
          nq ? "El LMS recibirá la nota y aprobado o suspenso (nota mínima: " + p.passScore + " %)." : p.flow === "vertical" ? "El LMS lo marcará como completado al verlo todo (todas las secciones de la página)." : "El LMS lo marcará como completado cuando se vean todas las diapositivas.",
          h("p", null, [h("a", { href: "ayuda/subir-a-lms/", target: "_blank", rel: "noopener", text: "Cómo subirlo a Moodle u otro LMS" }), h("span", { class: "visually-hidden", text: " (se abre en una pestaña nueva)" })]),
          zip.size > 100 * 1048576 ? "Ojo: el paquete pesa más de 100 MB. Algunos LMS limitan el tamaño de subida (en Moodle lo decide la configuración del sitio): si no te deja subirlo, usa vídeos de YouTube o Vimeo en lugar de archivos." : null
        ], [{ label: "Entendido", on: function () { var d = $("exp-done"); if (d && !d.hidden) { d.tabIndex = -1; d.focus(); } else { $("btn-export").focus(); } } }]);
        afterMessage(function () { if (CS.Autosave) { CS.Autosave.afterExport(); } if (CS.Nps) { CS.Nps.maybe("scorm"); } });
      } catch (e) {
        if (inl) { expEnd(false); if (e && e.cancelado) { E.announce("Exportación cancelada."); return; } }
        closeDialog(dlg);
        App.message("No se ha podido crear el paquete", friendlyError(e), [{ label: "Entendido" }]);
      }
    });
  }

  function isScormOnly(n) { return n === "imsmanifest.xml" || /^[^/]+\.xsd$/i.test(n); }
  async function toWeb(zipBlob) {
    var z = await window.JSZip.loadAsync(zipBlob);
    var ix = z.file("index.html");
    if (ix) { var ht = await ix.async("string"), lg = (/<html lang="([a-z]{2})/.exec(ht) || [])[1] || "es", LB = window.CurioseaScorm && CurioseaScorm.labels, lb = LB && (LB[lg] || LB.es), es = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
      if (lb && lb.endWeb) { var ht2 = ht.replace(/(<h2 id="endtitle" tabindex="-1"><\/h2>\s*<p>)[^<]*(<\/p>)/, function (m0, a1, a2) { return a1 + es(lb.endWeb) + a2; }); if (ht2 !== ht) { z.file("index.html", ht2); } } }
    Object.keys(z.files).forEach(function (n) { if (isScormOnly(n)) { z.remove(n); } });
    z.forEach(function (n, f) { var c = f._data && f._data.compression; f.options.compression = c && c.magic === "\x00\x00" ? "STORE" : "DEFLATE"; });
    return z.generateAsync({ type: "blob", mimeType: "application/zip", compression: "DEFLATE" });
  }
  App.toWeb = toWeb; App.isScormOnly = isScormOnly;
  function webName(title, lang) { return CurioseaScorm.fileName(title) + (lang ? "_" + lang : "") + "_web.zip"; }
  function exportWeb(force, sampleDone) {
    if (sampleDone !== true && E.project && sampleGate(function () { exportWeb(force === true, true); })) { return Promise.resolve(false); }
    if (force !== true && a11yGate(function () { exportWeb(true, true); })) { return Promise.resolve(false); }
    if (CS.ExpIdiomas && E.project && CS.Idiomas && CS.Idiomas.multi(E.project)) {
      return exclusive(async function () { E.finishEditing(); if (!validate(null, null, true)) { return false; } CS.ExpIdiomas.open("web"); return true; });
    }
    return exclusive(async function () {
      E.finishEditing();
      if (!validate(null, null, true)) { return; }
      var added = ensureResult();
      var p = shown(E.project);
      var inl = expStart("WEB");
      if (!inl) { App.message("Creando la web", "Preparando…", [], true); }
      try {
        if (CS.Banco) { CS.Banco.syncIcons(p); }
        var slides = await engineSlides(p, 1600, false, App.progress);
        App.progress(0.95, "Comprimiendo el paquete…");
        var zip = await CurioseaScorm.buildPackage(CS.deepNoIso(engineOptions(p, slides, await themeFonts(p))));
        var web = await toWeb(zip), name = webName(p.title);
        if (inl && expStop) { var cx = new Error("cancelado"); cx.cancelado = true; throw cx; }
        download(web, name);
        CS.track("web_descargado", { paginas: slides.length });
        var extra = [added ? "Como el curso tiene preguntas, se ha añadido una pantalla de resultado al final." : null,
          "Descomprímelo y sube la carpeta entera a tu web: el curso empieza en index.html. Sin plataforma no se guardan la nota ni por dónde va cada alumno."];
        if (inl) { expEnd(true, "WEB", name, web.size, extra); if (CS.Autosave) { CS.Autosave.afterExport(); } setTimeout(function () { if (CS.Nps) { CS.Nps.maybe("scorm"); } }, 300); return; }
        expDone("WEB", name);
        closeDialog(dlg);
        App.message("Web lista", ["Se ha descargado " + CS.au(name) + " (" + CS.mb(web.size) + ")."].concat(extra), [{ label: "Entendido", on: function () { $("btn-export").focus(); } }]);
      } catch (e) {
        if (inl) { expEnd(false); if (e && e.cancelado) { E.announce("Exportación cancelada."); return; } }
        closeDialog(dlg);
        App.message("No se ha podido crear la web", friendlyError(e), [{ label: "Entendido" }]);
      }
    });
  }
  App.exportWeb = function (force, sampleDone) { return exportWeb(force === true, sampleDone === true); };

  function langReady(p, l) { return l === CS.cl(p.lang) || (CS.Idiomas.added(p).indexOf(l) >= 0 && CS.Idiomas.states(p, l).estado === "listo"); }
  async function buildLang(orig, lang, k, n) {
    var L = CS.Idiomas.localized(orig, lang);
    E.project = L;
    try {
      var p = shown(L);
      if (CS.Banco) { CS.Banco.syncIcons(p); }
      var slides = await engineSlides(p, 1600, false, function (f, t) { App.progress((k + f * 0.95) / n, t); });
      App.progress((k + 0.95) / n, "Comprimiendo el paquete…");
      var zip = await CurioseaScorm.buildPackage(CS.deepNoIso(engineOptions(p, slides, await themeFonts(p))));
      var nq = gradedCount(p);
      CS.track("scorm_creado", { paginas: slides.length, preguntas: nq, repaso: questionCount(p) - nq, idioma: p.lang });
      return { zip: zip, name: CS.Idiomas.scormName(L, orig.title), lang: lang };
    } finally { E.project = orig; }
  }
  App.exportLangs = function (langs, all, web) {
    return exclusive(async function () {
      E.finishEditing();
      if (!validate(null, null, true)) { if (CS.ExpIdiomas) { CS.ExpIdiomas.close(); } return false; }
      ensureResult();
      var orig = E.project, list = (langs || []).filter(function (l, i, a) { return a.indexOf(l) === i && langReady(orig, l); });
      if (!list.length) { return false; }
      App.message("Creando el paquete SCORM", "Preparando…", [], true);
      try {
        var out = [];
        for (var k = 0; k < list.length; k++) { out.push(await buildLang(orig, list[k], k, list.length)); }
        if (web) { for (var w = 0; w < out.length; w++) { out[w].zip = await toWeb(out[w].zip); out[w].name = out[w].name.replace(/\.zip$/i, "") + "_web.zip"; } }
        var blob, name;
        if (all) {
          var zz = new window.JSZip();
          out.forEach(function (x) { zz.file(x.name, x.zip, { binary: true, compression: "STORE" }); });
          blob = await zz.generateAsync({ type: "blob", mimeType: "application/zip" });
          name = CurioseaScorm.fileName(orig.title) + "_" + (CS.fileWord ? CS.fileWord("idiomas") : "idiomas") + (web ? "_web" : "") + ".zip";
        } else { blob = out[0].zip; name = out[0].name; }
        download(blob, name);
        CS.track(web ? "web_descargado" : "scorm_descargado", { idiomas: out.length });
        closeDialog(dlg);
        return { name: name, n: out.length, size: blob.size, big: out.some(function (x) { return x.zip.size > 100 * 1048576; }) };
      } catch (e) {
        E.project = orig;
        closeDialog(dlg);
        App.message("No se ha podido crear el paquete", friendlyError(e), [{ label: "Entendido" }]);
        return false;
      }
    });
  };

  App.exportPdfLangs = function (langs, all) {
    return exclusive(async function () {
      E.finishEditing();
      var orig = E.project, list = (langs || []).filter(function (l, i, a) { return a.indexOf(l) === i && langReady(orig, l); });
      if (!list.length) { return false; }
      App.message("Creando el PDF", "Preparando…", [], true);
      try {
        var out = [], base = CurioseaScorm.fileName(orig.title);
        for (var k = 0; k < list.length; k++) {
          var L = CS.Idiomas.localized(orig, list[k]);
          E.project = L;
          try {
            var p = shown(L);
            if (CS.Banco) { CS.Banco.syncIcons(p); }
            var b = await pdfBuild(p, (function (kk) { return function (f, t) { App.progress((kk + f) / list.length, t); }; })(k));
            out.push({ pdf: b.pdf, name: base + "_" + PDF_TAG[list[k]] + ".pdf", n: b.pages.length });
          } finally { E.project = orig; }
        }
        var blob, name;
        if (all) {
          var zz = new window.JSZip();
          out.forEach(function (x) { zz.file(x.name, x.pdf, { binary: true, compression: "STORE" }); });
          blob = await zz.generateAsync({ type: "blob", mimeType: "application/zip" });
          name = base + "_" + (CS.fileWord ? CS.fileWord("idiomas") : "idiomas") + ".zip";
        } else { blob = out[0].pdf; name = out[0].name; }
        download(blob, name);
        out.forEach(function (x) { CS.track("pdf_exportado", { paginas: x.n }); });
        closeDialog(dlg);
        return { name: name, n: out.length, size: blob.size };
      } catch (e) {
        E.project = orig;
        closeDialog(dlg);
        App.message("No se ha podido crear el PDF", friendlyError(e), [{ label: "Entendido" }]);
        return false;
      }
    });
  };
  var PDF_TAG = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  function overflowCells(p) {
    var out = [], c = document.createElement("canvas");
    c.width = 480; c.height = Math.round(480 * p.size.h / p.size.w);
    p.slides.forEach(function (s, i) {
      if (s.type !== "layout") { return; }
      var over = CS.Render.drawSlide(c.getContext("2d"), s, p, 480 / p.size.w, { pdf: true, pdfNote: true }) || [];
      over.forEach(function (ci) { out.push({ slide: i, cell: ci }); });
    });
    c.width = c.height = 0;
    return out;
  }
  async function pdfBuild(p, prog) {
    var pages = [];
    var printable = p.slides.filter(function (s) { return s.type !== "result" || CS.Img.refs(s).length > 0; });
    for (var i = 0; i < printable.length; i++) {
      prog(i / printable.length, "Página " + (i + 1) + " de " + printable.length + "…");
      var c, rtLinks = [];
      await CS.ensureImages(printable[i], "exportar", "pdf");
      try { c = CS.Render.toCanvas(printable[i], p, 1600, { pdfNote: true, pdf: true, links: rtLinks }); } finally { CS.unpin("exportar"); }
      var blob = await CS.Render.canvasToBlob(c, "image/jpeg", 0.9);
      var pl = printable[i].type === "content" ? slideLinks(printable[i], p) : [];
      (printable[i].elements || []).forEach(function (e) {
        if (e.kind === "video" && e.source === "embed" && e.page) { pl.push({ x: e.x / p.size.w, y: e.y / p.size.h, w: e.w / p.size.w, h: e.h / p.size.h, url: e.page }); }
      });
      if (CS.framed(printable[i], p)) { pl = pl.map(function (l) { var r = CS.frameRect(l); r.url = l.url; if (l.text) { r.text = l.text; } return r; }); }
      rtLinks.forEach(function (l) { pl.push({ x: l.x / c.width, y: l.y / c.height, w: l.w / c.width, h: l.h / c.height, url: l.url }); });
      if (printable[i].type === "layout") {
        CS.cellRects(printable[i], p).forEach(function (r, ci) {
          var e = printable[i].cells[ci], u = e && (e.kind === "link" ? e.url : (e.kind === "video" && e.source === "embed" ? e.page : ""));
          if (u) { pl.push({ x: r.x / p.size.w, y: r.y / p.size.h, w: r.w / p.size.w, h: r.h / p.size.h, url: u }); }
        });
      }
      pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height, text: printable[i].type === "story" ? printable[i].fi.n : CS.slideText(printable[i]), links: pl });
      c.width = c.height = 0;
      await CS.ensureImages({ elements: CS.layoutAssets(printable[i]).map(function (a) { return { asset: a }; }) }, "exportar");
      var det;
      try { det = CS.Render.detailPages(printable[i], p, 1600); } finally { CS.unpin("exportar"); }
      for (var dj = 0; dj < det.length; dj++) {
        var db = await CS.Render.canvasToBlob(det[dj], "image/jpeg", 0.9);
        var dl = (det[dj].rtLinks || []).map(function (l) { return { x: l.x / det[dj].width, y: l.y / det[dj].height, w: l.w / det[dj].width, h: l.h / det[dj].height, url: l.url }; });
        pages.push({ jpeg: new Uint8Array(await db.arrayBuffer()), w: det[dj].width, h: det[dj].height, text: (det[dj].pdfText || []).join("\n"), links: dl });
        det[dj].width = det[dj].height = 0;
      }
    }
    return { pdf: CS.buildPdf(pages, 720, 720 * p.size.h / p.size.w, CS.noIso(p.title)), pages: pages };
  }
  function exportPdf(force, a11yDone, sampleDone) {
    if (sampleDone !== true && E.project && sampleGate(function () { exportPdf(force, a11yDone, true); })) { return Promise.resolve(false); }
    if (a11yDone !== true && E.project && a11yGate(function () { exportPdf(force, true, true); })) { return Promise.resolve(false); }
    if (force !== true && E.project) {
      var over = overflowCells(E.project);
      if (over.length) {
        App.message("Hay texto que no cabe", [
          "En el PDF se verá cortado el texto de " + (over.length === 1 ? "esta celda" : "estas celdas") + ":",
          h("ul", null, over.map(function (o) { return h("li", { text: E.place(o.slide) + ", celda " + (o.cell + 1) }); })),
          "En el curso SCORM sí se puede desplazar. Acórtalo, usa un tamaño de texto más pequeño o una celda más grande."
        ], [{ label: "Ir a la diapositiva", ghost: true, on: function () { App.showView("edit", true); E.go(over[0].slide); } }, { label: "Exportar igualmente", on: function () { exportPdf(true, true, true); } }]);
        return Promise.resolve(false);
      }
    }
    if (CS.ExpIdiomas && E.project && CS.Idiomas && CS.Idiomas.multi(E.project)) {
      return exclusive(async function () { E.finishEditing(); CS.ExpIdiomas.open("pdf"); return true; });
    }
    return exclusive(async function () {
      E.finishEditing();
      var p = shown(E.project);
      var inl = expStart("PDF");
      if (!inl) { App.message("Creando el PDF", "Preparando…", [], true); }
      try {
        if (CS.Banco) { CS.Banco.syncIcons(p); }
        var built = await pdfBuild(p, App.progress), pages = built.pages;
        var pdf = built.pdf;
        var name = CurioseaScorm.fileName(p.title) + ".pdf";
        if (inl && expStop) { var cx = new Error("cancelado"); cx.cancelado = true; throw cx; }
        download(pdf, name);
        CS.track("pdf_exportado", { paginas: pages.length });
        if (inl) {
          expEnd(true, "PDF", name, pdf.size, [questionCount(p) ? "Las preguntas aparecen sin la respuesta correcta marcada." : null, p.slides.some(function (s) { return s.type === "layout" && s.cells.some(function (e) { return e && e.kind === "card"; }); }) ? "Las tarjetas que giran aparecen con sus dos caras." : null]);
          setTimeout(function () { if (CS.Nps) { CS.Nps.maybe("pdf"); } }, 300);
          return;
        }
        expDone("PDF", name);
        closeDialog(dlg);
        App.showView("export", true);
        App.message("PDF listo", "Se ha descargado " + CS.au(name) + " (" + CS.mb(pdf.size) + ")." + (questionCount(p) ? " Las preguntas aparecen sin la respuesta correcta marcada." : "") + (p.slides.some(function (s) { return s.type === "layout" && s.cells.some(function (e) { return e && e.kind === "card"; }); }) ? " Las tarjetas que giran aparecen con sus dos caras." : ""), [{ label: "Entendido", on: function () { $("btn-export").focus(); } }]);
        afterMessage(function () { if (CS.Nps) { CS.Nps.maybe("pdf"); } });
      } catch (e) {
        if (inl) { expEnd(false); if (e && e.cancelado) { E.announce("Exportación cancelada."); return; } }
        closeDialog(dlg);
        App.message("No se ha podido crear el PDF", friendlyError(e), [{ label: "Entendido" }]);
      }
    });
  }

  function saveProject() {
    return exclusive(async function () {
      E.finishEditing();
      var p = E.project;
      App.message("Guardando el proyecto", "Preparando…", [], true);
      try {
        var blob = await CS.saveProject(p);
        var name = CurioseaScorm.fileName(p.title) + ".lienzoo";
        download(blob, name);
        if (E.project === p) { E.dirty = false; if (CS.Autosave) { CS.Autosave.downloaded(); } }
        CS.track("proyecto_guardado", { paginas: p.slides.length });
        closeDialog(dlg);
        var seen = false; try { seen = localStorage.getItem("lienzoo-descarga-aviso") === "visto"; localStorage.setItem("lienzoo-descarga-aviso", "visto"); } catch (e2) {  }
        if (seen && E.toast) { E.toast("Copia guardada: " + CS.au(name) + " (" + CS.mb(blob.size) + ").");    }
        else { App.message("Copia guardada", "Se ha descargado " + CS.au(name) + " (" + CS.mb(blob.size) + "). Para seguir otro día, arrástralo a la zona de la portada o elígelo con «Elegir archivo».", [{ label: "Entendido" }]); }
        return true;
      } catch (e) {
        closeDialog(dlg);
        App.message("No se ha podido guardar", friendlyError(e), [{ label: "Entendido" }]);
        return false;
      }
    });
  }

  var pdlg = $("dlg-preview"), frame = $("prev-frame"), previewUrls = [];
  var PV_LABEL = { one: "esta diapositiva", all: "todo el curso desde el principio", from: "todo el curso desde esta diapositiva" };
  var PV_KEYS = { one: " (Ctrl+Mayús+P)", all: " (Ctrl+Alt+P)", from: "" };
  var pvMode = "one", pvReturn = null;
  App.previewData = null;
  var pvDev = "o", pvG = false, PV_AP = { m: [390, 844], t: [1024, 768] }, PV_NOM = { o: "Vista en ordenador.", m: ["Vista en móvil, de pie.", "Vista en móvil, en horizontal."], t: ["Vista en tablet, en horizontal.", "Vista en tablet, de pie."] };
  function pvPinta() {
    var ap = PV_AP[pvDev], box = $("prev-box"), a = $("prev-ap"), tb = $("prev-turn"), w, hh, s; box.classList.toggle("ap", !!ap); tb.hidden = !ap; tb.querySelector("span").textContent = window.CuriI18n && CuriI18n.tc ? CuriI18n.tc("aparato", "Girar") : "Girar";
    document.querySelectorAll("#prev-dev [data-dev]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.dev === pvDev)); });
    if (!ap) { a.style.cssText = frame.style.cssText = ""; return; }
    w = ap[pvG ? 1 : 0]; hh = ap[pvG ? 0 : 1]; s = Math.max(0.1, Math.min(1, (box.clientWidth - 24) / (w + 16), (box.clientHeight - 20) / (hh + 16)));
    a.style.width = w * s + "px"; a.style.height = hh * s + "px"; frame.style.width = w + "px"; frame.style.height = hh + "px"; frame.style.transform = s < 1 ? "scale(" + s + ")" : "";
  }
  function pvCalla() {
    try { var w = frame.contentWindow, d = w.document; d.querySelectorAll("video,audio").forEach(function (m) { m.pause(); }); if (w.LZTALK) { w.LZTALK.stop(); } if (w.speechSynthesis) { w.speechSynthesis.cancel(); } } catch (e) {  }
  }
  function pvPon(dev, g, b) {
    if (!App.previewData || (dev === pvDev && g === pvG)) { return; } var D = App.previewData, d = null, en = null, acc = false;
    try { en = frame.contentWindow.LZPREV; d = frame.contentDocument.body.classList; acc = d.contains("a11y"); } catch (e) { en = null; }
    pvCalla(); if (en) { if (!D.single) { D.start = en.idx() + 1; } if (D.pvEntry && !d.contains("entry")) { delete D.pvEntry; } D.pvA11y = acc; }
    pvDev = dev; pvG = g; D.touch = dev !== "o"; pvPinta();
    frame.addEventListener("load", function () { setTimeout(function () { if (pdlg.open && (document.activeElement === frame || document.activeElement === document.body)) { b.focus(); } }, 60); }, { once: true });
    frame.src = "preview.html"; $("prev-st").textContent = ""; setTimeout(function () { $("prev-st").textContent = dev === "o" ? PV_NOM.o : PV_NOM[dev][g ? 1 : 0]; }, 50);
  }
  document.querySelectorAll("#prev-dev [data-dev]").forEach(function (b) { b.addEventListener("click", function () { pvPon(b.dataset.dev, false, b); }); });
  $("prev-turn").addEventListener("click", function () { pvPon(pvDev, !pvG, this); });
  if (window.ResizeObserver) { new ResizeObserver(function () { if (pdlg.open) { pvPinta(); } }).observe($("prev-box")); } else { window.addEventListener("resize", pvPinta); }
  function paintPreviewButton() {
    $("pv-mode-l").textContent = ": " + { one: "esta diapositiva", all: "todo el curso", from: "desde esta diapositiva" }[pvMode];
    var b = $("btn-preview"); b.setAttribute("aria-label", "Previsualizar"); b.setAttribute("data-tip", "Previsualizar"); b.removeAttribute("title"); b.setAttribute("aria-description", "Vista previa de " + PV_LABEL[pvMode] + PV_KEYS[pvMode]);
    b.setAttribute("aria-keyshortcuts", pvMode === "one" ? "Control+Shift+P" : pvMode === "all" ? "Control+Alt+P" : "");
    if (pvMode === "from") { b.removeAttribute("aria-keyshortcuts"); }
    document.querySelectorAll("#pvmenu [data-pv]").forEach(function (x) { x.classList.toggle("cur", x.dataset.pv === pvMode); });
  }
  function preview(mode, returnTo, force, ent, ap) {
    if (typeof mode !== "string" || !PV_LABEL[mode]) { mode = pvMode; }
    return exclusive(async function () {
      E.finishEditing();
      var p = CS.EdIdiomas ? CS.EdIdiomas.forPreview(E.project) : E.project, cur = E.cur, single = mode === "one";
      if (force !== true && !validate(single ? cur : null, mode === "all" ? function () { setTimeout(function () { preview(mode, returnTo, true, ent, ap); }, 0); } : null)) { return; }
      pvMode = mode; paintPreviewButton();
      pvReturn = returnTo || null;
      App.message("Preparando la vista previa", "…", [], true);
      try {
        var q = single ? Object.assign({}, p, { slides: [p.slides[cur]] }) : p;
        if (force === true && !single) {
          q = Object.assign({}, p, { slides: p.slides.filter(function (s) { return !(s.type === "question" && E.questionIssues(s).length); }).map(function (s) {
            if (s.type !== "layout" || !s.cells.some(function (e) { return e && e.kind === "quiz" && CS.quizIssues(e).length; })) { return s; }
            return Object.assign({}, s, { cells: s.cells.map(function (e) { return e && e.kind === "quiz" && CS.quizIssues(e).length ? null : e; }) });
          }) });
        }
        if (!single) { q = shown(q); }
        var slides = await engineSlides(q, 1280, true, App.progress, previewUrls);
        if (!single && (gradedCount(p) || (CS.Juegos && CS.Juegos.anyCount(p))) && !p.slides.some(function (s) { return s.type === "result"; })) {
          slides.push({ type: "result", passTitle: "", passMsg: "", failTitle: "", failMsg: "" });
        }
        App.previewData = engineOptions(p, slides);
        if (ent === true && !single) { App.previewData.pvEntry = 1; }
        App.previewData.reduce = !!(window.CuriI18n && CuriI18n.reducedMotion && CuriI18n.reducedMotion());
        if (single) {
          App.previewData.single = { n: cur + 1, total: p.slides.length };
          var gq = questionsOf(p).filter(E.isGraded), qi = gq.indexOf(p.slides[cur]);
          if (qi >= 0) { App.previewData.single.q = { num: qi + 1, total: gq.length }; }
          if (p.slides[cur].type === "qintro") { App.previewData.single.qn = CS.Quiz.count(p); }
          if (p.slides[cur].type === "ptintro") { App.previewData.single.pn = CS.Pretest.count(p); }
        }
        if (mode === "from" && cur > 0) {
          var st = -1; for (var k = cur; k < p.slides.length && st < 0; k++) { st = q.slides.indexOf(p.slides[k]); }
          if (st > 0) { App.previewData.start = st + 1; }
        }
        var hd = $("prev-h");
        hd.textContent = "";
        if (single) { hd.appendChild(document.createTextNode("Vista previa · Diapositiva " + (cur + 1) + " de " + p.slides.length)); }
        else { hd.appendChild(document.createTextNode("Vista previa del curso ")); hd.appendChild(h("small", { class: "visually-hidden", text: "(así lo verá el alumno; no se registra nada)" })); }
        $("prev-all").hidden = !single;
        frame.title = single ? "Vista previa de la diapositiva " + (cur + 1) : "Vista previa del curso";
        closeDialog(dlg);
        openDialog(pdlg);
        pvDev = ap ? ap[0] : "o"; pvG = !!(ap && ap[1]); App.previewData.touch = pvDev !== "o"; $("prev-st").textContent = ""; pvPinta();
        frame.src = "preview.html";
        frame.focus();
        CS.track("vista_previa", { modo: mode === "one" ? "diapositiva" : mode === "all" ? "curso" : "desde_aqui" });
      } catch (e) {
        previewUrls.forEach(function (u) { URL.revokeObjectURL(u); }); previewUrls = [];
        closeDialog(dlg);
        App.message("No se ha podido preparar la vista previa", friendlyError(e), [{ label: "Entendido" }]);
      }
    });
  }
  App.preview = preview;
  App.probar = function (b) { var m = pvMode; return Promise.resolve(preview("one", b)).then(function () { pvMode = m; paintPreviewButton(); }); };
  function closePreview(noFocus) {
    pvCalla();
    frame.src = "about:blank";
    previewUrls.forEach(function (u) { URL.revokeObjectURL(u); }); previewUrls = [];
    App.previewData = null;
    lastFocus = null;
    closeDialog(pdlg);
    if (noFocus === true) { return; }
    var b = pvReturn && document.contains(pvReturn) ? pvReturn : $("btn-preview"); pvReturn = null;
    if (b) { b.focus(); }
  }
  App.closePreview = closePreview;
  $("prev-close").addEventListener("click", closePreview);
  $("prev-all").addEventListener("click", function () { var r = pvReturn, d = pvDev, g = pvG; closePreview(true); preview("all", r, false, false, [d, g]); });
  pdlg.addEventListener("cancel", function (e) { e.preventDefault(); closePreview(); });

  $("btn-preview").addEventListener("click", function () { preview(pvMode); });
  App.previewAll = function () { preview("all", null, false, true); };
  E.menu($("btn-preview-more"), $("pvmenu"));
  document.querySelectorAll("#pvmenu [data-pv]").forEach(function (b) { b.addEventListener("click", function () { preview(b.dataset.pv); }); });
  paintPreviewButton();
  document.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey) || !(e.code === "KeyP" || (e.key || "").toLowerCase() === "p") || !(e.shiftKey || e.altKey)) { return; }
    if (!E.project || editor.hidden) { return; }
    e.preventDefault();
    if (working || document.querySelector("dialog[open]")) { return; }
    preview(e.shiftKey && !e.altKey ? "one" : "all", document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
  });
  $("btn-save").addEventListener("click", saveProject);
  App.saveProject = saveProject;
  if (CS.Autosave) { CS.Autosave.init(); }
  App.exportScorm = function (force, sampleDone) { return exportScorm(force === true, sampleDone === true); };
  App.exportPdf = function (force, a11yDone, sampleDone) { return exportPdf(force === true, a11yDone === true, sampleDone === true); };
  App.fillExport = function () { fillExport(); };

  document.addEventListener("keydown", function (e) {
    if (!((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s")) { return; }
    if (!E.project || editor.hidden) { return; }
    e.preventDefault();
    if (working || document.querySelector("dialog[open]")) { return; }
    saveProject();
  });

  E.init();
  (CS.onReady || []).forEach(function (fn) { fn(); });
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.JSZip || !window.CurioseaScorm) {
      showError("No se han podido cargar los componentes de la herramienta. Recarga la página.");
      drop.setAttribute("aria-disabled", "true");
    }
  });
  CS.track("herramienta_vista");
  CS.onConsent = CS.onConsent || []; CS.onConsent.push(function () { CS.track("herramienta_vista"); });
})();
