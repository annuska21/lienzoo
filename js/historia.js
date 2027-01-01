(function () {
  "use strict";
  var CS = window.CS, h = CS.h, H = CS.Historia = {};
  var MIME = H.MIME = "application/x-lzstories", EXT = H.EXT = ".lzstories", LENG = ["es", "en", "fr", "pt", "it", "de", "ru", "hi"], MAXG = 60000;
  var MARCO = "/stories/app/marco.html", STORIES = "/stories/", MAX_DENTRO = 400 * 1048576, PESADA = 20 * 1048576;
  function E() { return CS.Editor; }
  function P() { return CS.Editor && CS.Editor.project; }
  function tt(t) { var I = window.CuriI18n; return I && I.t ? I.t(t) : t; }
  function pon(t, o) { t = tt(t); Object.keys(o).forEach(function (k) { t = t.split("{" + k + "}").join(o[k]); }); return t; }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function rico(t, tag, attrs) { return h(tag || "p", attrs || null, tt(t).replace(/ (\S+) (\.lzstories)/, "\u00a0$1\u00a0$2").split("**").map(function (x, i) { return i % 2 ? h("b", { text: x }) : x; })); }
  H.is = function (s) { return !!(s && s.type === "story"); };
  H.antigua = function (f) { var v = String(f && f.sv || "").split(".").map(Number); return !(v[0] > 1 || (v[0] === 1 && v[1] >= 11)); };
  H.falta = function (s) { return H.is(s) && !(s.media && CS.media.has(s.media)); };

  function mal(code) { var e = new Error("historia: " + code); e.code = code; return e; }
  function limpia(v, max) { return CS.str(v, max).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ""); }
  function ent(v, a, b) { return Math.round(CS.num(v, a, b, a)); }
  function ficha(f, corta) {
    f = f && typeof f === "object" ? f : {}; var fin = Array.isArray(corta ? f.fi : f.finales) ? (corta ? f.fi : f.finales) : [], l = corta ? f.l : f.idioma;
    return { n: limpia(corta ? f.n : f.nombre, 200).replace(/\s+/g, " ").trim(), l: LENG.indexOf(l) >= 0 ? l : "es", sv: limpia(corta ? f.sv : f.stories, 20), es: ent(corta ? f.es : f.escenas, 0, 999),
      fi: fin.slice(0, 200).map(function (x) { x = x && typeof x === "object" ? x : {}; var c = corta ? x.c : x.como; return { n: limpia(corta ? x.n : x.nombre, 200), c: ["bien", "medias", "mal"].indexOf(c) >= 0 ? c : "" }; }),
      de: ent(corta ? f.de : f.decisiones, 0, 999), mi: ent(corta ? f.mi : f.minutos, 0, 999), te: (corta ? f.te : f.terminar) === "todos" ? "todos" : "uno", g: limpia(corta ? f.g : f.guion, MAXG).trim() };
  }
  function mala(n) { return typeof n !== "string" || !n || n.length > 300 || /^\/|\\|(^|\/)\.\.?(\/|$)|[\u0000-\u001f:]/.test(n); }
  async function abre(blob) {
    if (blob.size > CS.LIMITS.VIDEO_MB * 1048576) { throw mal("grande"); }
    var u = new Uint8Array(await blob.slice(0, 4).arrayBuffer()), pk = u[0] === 0x50 && u[1] === 0x4B, zip, F = null, n = 0, peor = false;
    if (!pk) { throw mal("ajeno"); }
    try { zip = await window.JSZip.loadAsync(blob); } catch (e) { throw mal("danado"); }
    zip.forEach(function (p, x) { n++; if (!x.dir && (mala(p) || (x.unsafeOriginalName && mala(x.unsafeOriginalName)))) { peor = true; } });
    if (!zip.file("ficha.json")) { throw mal(zip.file("conversacion.json") ? "editable" : "ajeno"); }
    if (peor || n > 2000) { throw mal("danado"); }
    var dicen = 0; zip.forEach(function (p, x) { dicen += (x._data && x._data.uncompressedSize) || 0; }); if (dicen > MAX_DENTRO) { throw mal("grande"); }
    var rd = CS.zipReader(zip, MAX_DENTRO), lee = async function (p, max) { try { return await rd.bytes(p, max); } catch (e) { throw mal(/grande/.test(e.message) ? "grande" : "danado"); } };
    try { F = JSON.parse(new TextDecoder("utf-8").decode(await lee("ficha.json", 4 * 1048576))); } catch (e) { throw e.code ? e : mal("danado"); }
    if (!F || typeof F !== "object" || F.formato !== "lienzoo-stories") { throw mal("ajeno"); }
    if (typeof F.v !== "number" || !(F.v >= 1)) { throw mal("danado"); }
    if (F.v > 1) { throw mal("nuevo"); }
    var A = F.archivos && typeof F.archivos === "object" && !Array.isArray(F.archivos) ? F.archivos : {}, piden = ["reproductor/index.html", "reproductor/reproductor.js", "reproductor/pagina.css", "conversacion.json"];
    if (F.arranque !== "reproductor/index.html" || !F.cartel || typeof F.cartel !== "object" || mala(F.cartel.archivo) || !Array.isArray(F.finales) || !F.finales.length) { throw mal("danado"); }
    Object.keys(A).forEach(function (id) { var a = A[id]; if (!/^[a-z][A-Za-z0-9]{0,40}$/.test(id) || !a || typeof a !== "object" || mala(a.archivo) || !/^reproductor\/archivos\/[A-Za-z0-9._-]+$/.test(a.archivo) || !/^(audio|image)\/[a-z0-9.+-]+$/.test(String(a.tipo))) { throw mal("danado"); } piden.push(a.archivo); });
    var cartel = await lee(F.cartel.archivo, 20 * 1048576); if (!cartel || !CS.imageType(cartel)) { throw mal("danado"); }
    if (piden.some(function (x) { return !zip.file(x); })) { throw mal("danado"); }
    var todos = []; zip.forEach(function (p, x) { if (!x.dir && p !== "ficha.json" && p !== F.cartel.archivo) { todos.push(p); } });
    var ims = Object.keys(A).filter(function (id) { return /^image\//.test(A[id].tipo); }).map(function (id) { return A[id].archivo; });
    for (var i = 0; i < todos.length; i++) {
      var by = await lee(todos[i], MAX_DENTRO); if (!by) { throw mal("danado"); }
      if (ims.indexOf(todos[i]) >= 0) { var ti = CS.imageType(by), sz = ti && await CS.imageDims(new Blob([by], { type: ti }), ti, by.subarray(0, 65536)); if (sz && sz.w * sz.h > CS.LIMITS.MAX_IMG_MP * 1e6) { throw mal("danado"); } }
    }
    return { fi: ficha(F), cartel: cartel, zip: zip, F: F };
  }
  H.trae = async function (blob) {
    var r = await abre(blob), ya = await CS.Medios.igual(blob, MIME, ""), id = ya.id, otros = CS.mediaBytes(P());
    if (!id) { if (otros + blob.size > CS.LIMITS.COURSE_VIDEO_MB * 1048576) { throw mal("curso"); } id = CS.uid("h"); CS.media.set(id, { blob: new Blob([blob], { type: MIME }), type: MIME, h: ya.h, st: r.fi }); }
    var a = await CS.addAsset(new Blob([r.cartel], { type: CS.imageType(r.cartel) })); if (!a) { throw mal("danado"); }
    return { media: id, fi: r.fi, img: Object.assign(CS.Img.make(a), { alt: "", decorative: true }) };
  };
  H.alAbrir = async function (blob) { var r; try { r = await abre(blob); } catch (e) { return null; } var id = CS.uid("h"); CS.media.set(id, { blob: new Blob([blob], { type: MIME }), type: MIME, st: r.fi }); return id; };
  H.clean = function (s, pq, pm) {
    var id = pm(s.media), m = id && CS.media.get(id), o = { id: CS.uid("s"), type: "story" }, im = CS.Img.clean(s.img, pq), at = typeof s.at === "string" && !isNaN(Date.parse(s.at)) ? new Date(s.at).toISOString() : "";
    if (m && m.type === MIME) { o.media = id; } o.fi = o.media && m.st ? JSON.parse(JSON.stringify(m.st)) : ficha(s.fi, true); if (im) { im.alt = ""; im.decorative = true; o.img = im; } if (at) { o.at = at; } if (s.ch === true) { o.ch = true; } if (s.lk === true) { o.lk = true; }
    return o;
  };
  H.media = function (s) { return H.is(s) && s.media ? [s.media] : []; };
  H.text = function (s) { return s.fi ? s.fi.n + "\n" + s.fi.g.replace(/^## /gm, "") : ""; };

  var hay = null;
  function marco() { if (!hay) { hay = /^https?:$/.test(location.protocol) ? fetch(MARCO, { method: "HEAD", credentials: "omit" }).then(function (r) { return r.ok; }, function () { return false; }) : Promise.resolve(false); } return hay; }
  async function huella(t) { return "sha256-" + btoa(String.fromCharCode.apply(null, new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))))); }
  async function pagina(lee0, f) {
    var lee = async function (n) { return new TextDecoder("utf-8", { ignoreBOM: true }).decode(await lee0("reproductor/" + n)); }, js = await lee("reproductor.js"), css = await lee("pagina.css");
    if (/<\/script|<!--/i.test(js) || /<\/style/i.test(css)) { throw mal("danado"); }
    var uni = function (x) { return x.replace(/\r\n?/g, "\n"); }, G = window.CurioseaScorm.STORY_GUARD, hs = [await huella(uni(js)), await huella(uni(css)), await huella(uni(G))];
    var csp = "default-src 'none'; script-src '" + hs[2] + "' '" + hs[0] + "'; style-src '" + hs[1] + "'; img-src data: blob:; media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'", ti = f.n.replace(/&/g, "&amp;").replace(/</g, "&lt;"), t = '<!doctype html>\n<html lang="' + f.l + '">\n<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + ti + "</title>\n<style>" + css + '</style>\n</head>\n<body>\n<main id="conversacion"></main>\n<script>' + G + "<\/script>\n<script>" + js + "<\/script>\n</body>\n</html>\n";
    return { t: uni(t), suelta: { "reproductor.js": js, "pagina.css": css }, hs: hs };
  }
  H.forEngine = async function (s, p, F, prueba) {
    if (H.falta(s)) { var e = new Error("historia"); e.friendly = "Falta el archivo de una historia. Tráelo otra vez con «Cambiar por otra versión»."; throw e; }
    var m = CS.media.get(s.media), zip, rd, f = s.fi, o = { type: "story", key: s.media, t: f.n, lg: f.l, n: f.fi.length, te: f.te, g: f.g, files: [], lk: s.lk === true ? 1 : undefined }, im = CS.Img.forEngine(s.img, F.img), A, i, ks; if (im) { o.img = im; }
    try {
      zip = await window.JSZip.loadAsync(m.blob); rd = CS.zipReader(zip, MAX_DENTRO); var lee = async function (n) { var u = await rd.bytes(n, MAX_DENTRO); if (!u) { throw mal("danado"); } return u; }, json = async function (n) { return JSON.parse(new TextDecoder("utf-8").decode(await lee(n))); };
      if (prueba && await marco()) {
        var c = await json("conversacion.json"), R = c.recursos && typeof c.recursos === "object" ? c.recursos : {}; o.pv = { src: MARCO, historia: c.conversacion, archivos: {}, antes: H.antigua(f) };
        for (i = 0, ks = Object.keys(R); i < ks.length; i++) { var x = R[ks[i]], z = x && !mala(x.n) && zip.file(x.n); if (z && /^(audio|image)\//.test(String(x.type))) { o.pv.archivos[ks[i]] = new Blob([await lee(x.n)], { type: x.type }); } }
        return o;
      }
      var pg = await pagina(lee, f), fch = await json("ficha.json"); o.html = pg.t; o.hs = pg.hs; o.pag = pg.suelta; A = fch.archivos || {}; ks = Object.keys(A);
      if (Array.isArray(fch.primero)) { var pr = ks.filter(function (k) { return fch.primero.indexOf(k) >= 0; }); o.pr = pr.length; ks = pr.concat(ks.filter(function (k) { return pr.indexOf(k) < 0; })); }
      for (i = 0; i < ks.length; i++) {
        var dt = await lee(A[ks[i]].archivo), ty = A[ks[i]].tipo, im = /^image/.test(ty), bl; if (im) { ty = CS.imageType(dt) || ty; }
        bl = new Blob([dt], { type: ty }); o.files.push({ id: ks[i], mime: ty, blob: await (im ? CS.Img.stripMetadata : CS.sinDatos)(bl, ty) });
      }
      if (zip.file("LICENCIAS.txt")) { o.lic = new Blob([await lee("LICENCIAS.txt")], { type: "text/plain" }); }
      return o;
    } catch (err) { if (!err.friendly) { err.friendly = pon("La historia «{n}» no se ha podido leer. Tráela otra vez con «Cambiar por otra versión».", { n: f.n }); } throw err; }
  };

  var IDI = { es: "español", en: "inglés", fr: "francés", pt: "portugués", it: "italiano", de: "alemán", ru: "ruso", hi: "hindi" };
  H.warnings = function (p) {
    var out = [], ls = [p.lang].concat(Array.isArray(p.langs) ? p.langs : []);
    p.slides.forEach(function (s, i) { if (H.is(s) && !H.falta(s) && ls.some(function (l) { return l !== s.fi.l; })) { out.push({ slide: i, text: pon("La historia está solo en {l}", { l: tt(IDI[s.fi.l]) }) }); } });
    return out;
  };

  var SUBE = "M12 16V4M7 9l5-5 5 5M5 20h14", FUERA = "M14 5h5v5M19 5l-8 8M11 7H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5", OK = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M8 12.5l2.7 2.7L16 9.8", AV = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M12 7v6|M12 16.5v.01";
  function svg(d, t) {
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"); [["viewBox", "0 0 24 24"], ["width", t], ["height", t], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { s.setAttribute(a[0], a[1]); });
    d.split("|").forEach(function (x) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", x); s.appendChild(p); }); return s;
  }
  function enlace(t) { var a = h("a", { href: (CS.uiLang && CS.uiLang() !== "es" ? "/en" : "") + STORIES, target: "_blank", rel: "noopener" }, [tt(t), svg(FUERA, 16), h("span", { class: "visually-hidden", text: " " + tt("(se abre en otra pestaña)") })]); return a; }
  var NO = {
    editable: ["«{a}» es el archivo editable de Stories.", "Sirve para seguir trabajando en Stories, pero no trae lo necesario para verse en un curso.", "**Qué hacer:** ábrelo en Stories con «Archivo › Abrir archivo» y descárgalo con **Exportar › Para Lienzoo**."],
    ajeno: ["«{a}» no es una historia de Stories.", "Aquí solo vale el archivo de una historia.", "**Qué hacer:** elige el que descargas en Stories con **Exportar › Para Lienzoo**. Termina en .lzstories."],
    danado: ["«{a}» no se ha podido leer.", "Puede que la descarga se cortara o que el archivo esté incompleto.", "**Qué hacer:** descárgalo otra vez en Stories con **Exportar › Para Lienzoo** y vuelve a traerlo."],
    nuevo: ["«{a}» está hecho con una versión más nueva de Stories.", "Esta página de Lienzoo todavía no sabe leerlo.", "**Qué hacer:** guarda tu curso, recarga la página (Ctrl+F5) y vuelve a traerlo."],
    grande: ["«{a}» pesa demasiado.", "El máximo es {m} MB por historia.", "**Qué hacer:** quita audios o imágenes en Stories y descárgalo otra vez con **Exportar › Para Lienzoo**."],
    curso: ["«{a}» no cabe en este curso.", "Entre vídeos, audios e historias, un curso puede llevar {c} MB.", "**Qué hacer:** quita otro archivo del curso o usa una historia más ligera."]
  };
  function ventana(o) {
    var inp = h("input", { type: "file", id: "st-file", accept: EXT, class: "visually-hidden", tabindex: "-1", "aria-hidden": "true" }), err = h("div", { id: "st-err" }), tx = h("b", { text: "Arrastra aquí el archivo de tu historia" }), ocupado = false, dentro = 0;
    var btn = h("button", { type: "button", class: "btn", id: "st-elige", text: "Elegir archivo", "aria-describedby": "st-ayu", onclick: function () { if (!ocupado) { inp.click(); } } });
    var ay = rico("Es el que descargas en Stories con **Exportar › Para Lienzoo**. Termina en .lzstories", "small", { id: "st-ayu" });
    var zona = h("div", { class: "st-zona" }, [h("span", { class: "st-zi", "aria-hidden": "true" }, [svg(SUBE, 26)]), tx, h("span", { class: "st-zo", text: "o" }), btn, inp, ay]);
    var intro = o.p ? h("p", { class: "st-p", id: "st-p", text: o.p }) : null, aun = o.aun ? h("p", { class: "st-aun" }, [tt("¿Aún no la tienes?") + " ", enlace("Hazla en Stories"), " ", h("span", { text: "Se abre en otra pestaña." })]) : null;
    var dlg = h("dialog", { class: "jg-dlg tka-nc st-tr", id: "st-dlg", "aria-labelledby": "st-h" }, [h("h2", { id: "st-h", text: o.h }), intro, err, zona, aun, h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost", id: "st-no", text: "Cancelar", onclick: function () { dlg.close(); } })])]);
    function sobre(si) { zona.classList.toggle("sobre", si); tx.textContent = tt(si ? "Suéltalo aquí" : "Arrastra aquí el archivo de tu historia"); }
    async function toma(f) {
      if (!f || ocupado) { return; } var p = P(); ocupado = true; sobre(false); err.textContent = ""; tx.textContent = tt("Leyendo la historia…"); btn.setAttribute("aria-disabled", "true"); zona.setAttribute("aria-busy", "true"); E().announce("Leyendo la historia…");
      var r = null, c = ""; try { r = await H.trae(f); } catch (e) { c = NO[e.code] ? e.code : "danado"; if (!e.code && window.console) { console.warn("Historia no leída:", e && e.message); } }
      ocupado = false; zona.removeAttribute("aria-busy"); btn.removeAttribute("aria-disabled"); inp.value = ""; sobre(false);
      if (!dlg.open || P() !== p) { return; }
      if (r) { dlg.close("si"); o.hecho(r); return; }
      var d = NO[c], v = { a: f.name, m: CS.LIMITS.VIDEO_MB, c: CS.LIMITS.COURSE_VIDEO_MB }; if (intro) { intro.hidden = true; } if (aun) { aun.hidden = true; } btn.textContent = tt("Elegir otro archivo");
      err.appendChild(h("div", { class: "st-err", role: "alert" }, [h("b", { text: pon(d[0], v) }), h("span", { text: pon(d[1], v) }), rico(d[2], "span"), c === "editable" ? h("span", null, [enlace("Abrir Stories")]) : null, h("span", { text: "Tu curso no ha cambiado." })])); btn.focus();
    }
    inp.addEventListener("change", function () { toma(inp.files && inp.files[0]); });
    dlg.addEventListener("dragenter", function (e) { e.preventDefault(); dentro++; if (!ocupado) { sobre(true); } });
    dlg.addEventListener("dragover", function (e) { e.preventDefault(); e.stopPropagation(); });
    dlg.addEventListener("dragleave", function () { dentro = Math.max(0, dentro - 1); if (!dentro && !ocupado) { sobre(false); } });
    dlg.addEventListener("drop", function (e) { e.preventDefault(); e.stopPropagation(); dentro = 0; toma(e.dataTransfer && e.dataTransfer.files[0]); });
    dlg.addEventListener("close", function () { var v = dlg.returnValue; dlg.remove(); if (v !== "si" && o.opener && document.contains(o.opener)) { o.opener.focus(); } });
    document.body.appendChild(dlg); dlg.showModal(); btn.focus();
  }
  function pesada(s) { var m = !H.falta(s) && CS.media.get(s.media); return m && m.blob.size > PESADA ? pon("Pesa {m}: con una conexión lenta tardará más en cargarse.", { m: CS.uiLang && CS.uiLang() === "fr" ? CS.mb(m.blob.size).replace("MB", "Mo") : CS.mb(m.blob.size) }) : ""; }
  H.nueva = function (opener, opt) {
    ventana({ h: "Historia de Stories", p: "Pon en el curso una historia que ya tienes hecha en Lienzoo Stories.", aun: true, opener: opener, hecho: function (r) {
      var s = { id: CS.uid("s"), type: "story", media: r.media, img: r.img, fi: r.fi, at: new Date().toISOString(), lk: true }; E().addSlide("story", s, opt);
      E().toast([pon("Historia añadida: es la diapositiva {n}.", { n: P().slides.indexOf(s) + 1 }), pesada(s)].filter(Boolean).join(" "));
    } });
  };
  function cambia(s, c) {
    ventana({ h: "Cambiar por otra versión", p: "Elige el archivo nuevo. Sustituye a la historia de ahora; con Deshacer (Ctrl+Z) vuelve la anterior.", opener: document.activeElement, hecho: function (r) {
      CS.History.step(function () { s.media = r.media; s.img = r.img; s.fi = r.fi; s.at = new Date().toISOString(); s.ch = true; }); c.touch(); c.reprops(); c.rerender("st-cambia"); c.paint(); E().toast([tt("Historia cambiada por la versión nueva. Deshacer (Ctrl+Z) recupera la anterior."), pesada(s)].filter(Boolean).join(" "));
    } });
  }
  function quita(s) {
    var op = document.activeElement, dlg = h("dialog", { class: "jg-dlg st-conf", id: "st-conf", "aria-labelledby": "st-ch", "aria-describedby": "st-cp" }, [h("h2", { id: "st-ch", text: "¿Quitar la historia?" }), h("p", { id: "st-cp", text: "Se borra esta diapositiva del curso. Tu archivo de Stories no cambia. Puedes recuperarla con Deshacer (Ctrl+Z)." }),
      h("div", { class: "pactions" }, [h("button", { type: "button", class: "btn ghost", id: "st-cno", text: "Cancelar", onclick: function () { dlg.close(); } }), h("button", { type: "button", class: "btn", id: "st-csi", text: "Quitar", onclick: function () { dlg.close("si"); } })])]);
    dlg.addEventListener("close", function () { var si = dlg.returnValue === "si", i = P().slides.indexOf(s); dlg.remove(); if (si && i >= 0) { E().deleteNow(i, "Historia quitada. Deshacer (Ctrl+Z) la recupera."); } else if (document.contains(op)) { op.focus(); } });
    document.body.appendChild(dlg); dlg.showModal(); document.getElementById("st-cno").focus();
  }

  function cuando(s) {
    var d = s.at ? new Date(s.at) : null; if (!d) { return tt("Lista."); } var l = CS.uiLang ? CS.uiLang() : "es", hoy = new Date().toDateString() === d.toDateString(), v = { h: d.toLocaleTimeString(l, { hour: "numeric", minute: "2-digit" }), d: d.toLocaleDateString(l, { day: "numeric", month: "long", year: "numeric" }) };
    return pon(s.ch ? (hoy ? "Lista. Cambiada hoy a las {h}." : "Lista. Cambiada el {d} a las {h}.") : hoy ? "Lista. Traída hoy a las {h}." : "Lista. Traída el {d} a las {h}.", v);
  }
  function cuenta(n, uno, mas) { return n === 1 ? tt(uno) : pon(mas, { n: n }); }
  H.editor = function (card, s, c) {
    var falta = H.falta(s), m = !falta && CS.media.get(s.media), f = s.fi, a = s.img && CS.assets.has(s.img.asset); card.className = "qcard tka st-hist";
    var play = h("span", { class: "tka-i pl", "aria-hidden": "true" }), ps = svg("M4 2.5v11l9-5.5z", 16); ps.setAttribute("viewBox", "0 0 16 16"); ps.setAttribute("fill", "currentColor"); ps.setAttribute("stroke", "none"); play.appendChild(ps);
    card.appendChild(h("div", { class: "tka-cab" }, [h("p", { class: "st-k", text: "Historia de Stories" }), h("span", { class: "st-hueco" }), h("button", { type: "button", class: "btn tka-pr", id: "st-probar", disabled: falta ? "disabled" : null, onclick: function () { CS.App.probar(this); } }, [play, tt("Probar")])]));
    var datos = [cuenta(f.es, "1 escena", "{n} escenas"), cuenta(f.fi.length, "1 final", "{n} finales")]; if (m) { datos.push(CS.mb(m.blob.size)); }
    card.appendChild(h("div", { class: "st-cols" }, [
      h("div", { class: "st-post" }, [a ? h("img", { src: CS.ImagePicker.url(s.img.asset), alt: "", width: "960", height: "528" }) : null]),
      h("div", { class: "st-info" }, [h("h2", { text: f.n || tt("Historia sin nombre"), translate: "no" }), h("p", { class: "st-d", text: datos.join(" · ") }),
        h("p", { class: "st-est " + (falta ? "av" : "ok") }, [h("span", { "aria-hidden": "true" }, [svg(falta ? AV : OK, 20)]), h("span", { text: falta ? tt("Falta el archivo de la historia. Tráelo otra vez con «Cambiar por otra versión».") : cuando(s) })]),
        pesada(s) ? h("p", { class: "st-est av", id: "st-pesa" }, [h("span", { "aria-hidden": "true" }, [svg(AV, 20)]), h("span", { text: pesada(s) })]) : null,
        !falta && H.antigua(f) ? h("p", { class: "st-est av", id: "st-antes" }, [h("span", { "aria-hidden": "true" }, [svg(AV, 20)]), h("span", { text: "Esta historia empieza con el botón de antes. Para tener el Play grande, vuelve a exportarla en Stories («Exportar › Para Lienzoo») y ponla aquí otra vez." })]) : null,
        h("div", { class: "st-bot" }, [h("button", { type: "button", class: "btn ghost", id: "st-cambia", "aria-haspopup": "dialog", text: "Cambiar por otra versión", onclick: function () { cambia(s, c); } }), h("button", { type: "button", class: "btn ghost", id: "st-quita", "aria-haspopup": "dialog", text: "Quitar", disabled: P().slides.length <= 1 ? "disabled" : null, onclick: function () { quita(s); } })]),
        h("div", { class: "st-ret" }, [h("b", { text: "Para retocarla" }), h("p", { text: "Aquí no se edita. Cámbiala en Stories, descárgala otra vez con «Exportar › Para Lienzoo» y pulsa «Cambiar por otra versión»." }), h("p", null, [enlace("Abrir Stories")])]),
        CS.Conversa.candado(s, c, "Cerrado hasta terminar la historia", "Si lo apagas, el alumno puede pasar a la diapositiva siguiente cuando quiera. En las historias que ya tenías está apagado.", "Este curso va en orden: siempre hay que terminar la historia.", f.te === "todos" ? "Cuenta como vista cuando el alumno ha llegado a todos los finales. «Siguiente» se abre con el primero." : "Cuenta como vista al llegar al final.")])]));
  };
  H.props = function (body, s, c) { body.appendChild(h("section", { class: "psec" }, [h("h3", { text: "Historia de Stories" }), c.nameField(s, "p-name"), h("p", { class: "hint", text: s.fi.te === "todos" ? "Cuenta como vista cuando el alumno ha llegado a todos los finales. No cambia la nota." : "Cuenta como vista cuando el alumno llega a un final. No cambia la nota." })])); };

  var EJ = null; function ej() { if (!EJ) { EJ = new Image(); EJ.src = "img/historia-ejemplo.webp?v=" + window.CurioseaScorm.version; } return EJ; }
  H.ejemplo = function () { var i = ej(); return (i.decode ? i.decode() : Promise.resolve()).catch(function () {}).then(function () { return { id: "ejemplo", type: "story", ejem: true, fi: ficha({}) }; }); };
  H.draw = function (cx, s, o) {
    var im = s.ejem ? (ej().complete && ej().naturalWidth ? ej() : null) : s.img && CS.image(s.img.asset), W = o.W, HH = o.H, w, a; cx.fillStyle = "#ffffff"; cx.fillRect(0, 0, W, HH);
    if (!im) { cx.fillStyle = "#EDEFEC"; cx.fillRect(0, 0, W, HH); return; } w = im.naturalWidth || im.width; a = im.naturalHeight || im.height; var k = Math.min(W / w, HH / a); cx.drawImage(im, (W - w * k) / 2, (HH - a * k) / 2, w * k, a * k);
  };
  H.partes = function (s) { var out = [], x = null; s.fi.g.split("\n").forEach(function (l) { if (/^## /.test(l)) { x = { t: l.slice(3).trim(), b: [] }; out.push(x); } else if (x) { x.b.push(l); } else if (l.trim() && l.trim() !== s.fi.n) { if (!out.length) { out.push({ t: s.fi.n, b: [] }); } out[0].b.push(l); } }); return out.map(function (y) { return { t: y.t, b: y.b.join("\n").trim() }; }); };
})();
