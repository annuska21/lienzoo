(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$, E = CS.Editor;
  var N = CS.Narracion = { open: false };
  var AVB = [-62, 18, 724, 724];
  var FO = [["sin", "Sin marco"], ["circ", "Círculo"], ["rect", "Recuadro"], ["voz", "Solo voz"]];
  var FD = [["no", "Ninguno"], ["tema", "Color"], ["banco", "Del banco"], ["img", "Subir imagen"]];
  var MAXT = 2000;
  function LT() { return window.CurioseaScorm.talk(); }
  function P() { return E.project; }
  function lang() { return CS.cl(P().lang); }
  function tt(x) { return x; }
  function touch() { E.touch(); }

  N.can = function (s) { return !!s && (s.type === "layout" || s.type === "content") && s.cover !== true && !CS.Editor.tplOn && !(CS.Editor.project && CS.Editor.project.tpl === s) && !(CS.Editor.project && CS.Estructura && CS.Estructura.coverAt && CS.Editor.project.slides[CS.Estructura.coverAt(CS.Editor.project)] === s); };
  N.avCell = function (s) { return s && s.type === "layout" ? (s.cells || []).filter(function (c) { return c && c.kind === "image" && c.av; })[0] || null : null; };
  N.avOk = function (s) { return !!s && s.type === "layout" && CS.layout(s.layout).n <= 2; };
  N.has = function (s) { return !!(s && s.nar && (s.nar.m === "lee" || String(s.nar.t || "").trim() || s.nar.au || s.nar.sv)); };
  N.avTab = function (cell) { var s = cell && cell.slide, c = N.avCell(s); return N.avOk(s) && (!c || c === cell.el); };
  N.media = function (s) { return s && s.nar && s.nar.au ? [s.nar.au] : []; };
  N.isAv = function (e) { return !!(e && e.kind === "image" && e.av); };
  function nar(s) { if (!s.nar) { s.nar = { m: N.avCell(s) ? "otro" : "lee", t: "" }; } return s.nar; }
  function limpia(s) { if (s.nar && !s.nar.m && !String(s.nar.t || "").trim() && !s.nar.au && !s.nar.vn && !s.nar.sv) { delete s.nar; } }
  N.clean = function (src, mediaOf) {
    if (!src || typeof src !== "object" || Array.isArray(src)) { return null; }
    var o = { t: CS.str(typeof src.t === "string" ? src.t : "", MAXT).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "") }, au = mediaOf(src.au), m = au && CS.media.get(au);
    if (m && CS.Medios.isTalkAudio(m.type)) { o.au = au; o.an = CS.str(typeof src.an === "string" ? src.an : "", 120); }
    if (Array.isArray(src.vn) && typeof src.vn[0] === "string" && typeof src.vn[1] === "string" && /^[a-z]{2,3}([-_][A-Za-z0-9]{2,8}){0,3}$/i.test(src.vn[1])) { var n0 = CS.str(src.vn[0], 120).trim(); if (n0) { o.vn = [n0, src.vn[1].slice(0, 35)]; } }
    if (src.sv === true) { o.sv = true; } if (src.nx === true) { o.nx = true; }
    if (src.m === "lee" || src.m === "otro" || src.m === "audio") { o.m = src.m; }
    return o.m || o.t.trim() || o.au || o.vn || o.sv ? o : null;
  };
  N.cleanAv = function (src, assetOf) {
    if (!src || typeof src !== "object" || Array.isArray(src) || !/^[a-z][a-z0-9-]{1,30}$/.test(String(src.i || ""))) { return null; }
    if (CS.Banco && CS.Banco.loadCat && !(CS.Banco.avatares && CS.Banco.avatares().length)) { try { CS.Banco.loadCat(); } catch (e) {  } }
    var o = { i: src.i, a: LT().avAspect(src.a), fo: ["circ", "rect"].indexOf(src.fo) >= 0 ? src.fo : "sin", fd: ["tema", "banco", "img"].indexOf(src.fd) >= 0 ? src.fd : "no" };
    if (o.fd === "banco" || o.fd === "img") { var b = assetOf(src.bga); if (b) { o.bga = b; } else { o.fd = "no"; } }
    if (src.fl === true) { o.fl = true; }
    if (CS.Conversa) { CS.Conversa.avLoad(o.i).then(function () { if (CS.Conversa.avFix) { CS.Conversa.avFix(o); } }); }
    return o;
  };

  function mix(a, b, k) { var x = CS.color(a, "#2e7d32"), y = CS.color(b, "#ffffff"), f = function (s, i) { return parseInt(s.substr(i, 2), 16); }; return "#" + [1, 3, 5].map(function (i) { var v = Math.round(f(x, i) * (1 - k) + f(y, i) * k).toString(16); return v.length < 2 ? "0" + v : v; }).join(""); }
  N.temaColor = function (p) { var th = (p || P()).theme || {}; return mix(th.accent || th.primary, "#ffffff", 0.84); };
  async function bitmap(blob) { var u = URL.createObjectURL(blob), im = new Image(); try { im.src = u; await im.decode(); return im; } finally { setTimeout(function () { URL.revokeObjectURL(u); }, 0); } }
  N.compose = async function (av) {
    var src = CS.Conversa && await CS.Conversa.avLoad(av.i); if (!src) { throw Object.assign(new Error("avatar"), { code: "broken" }); }
    var A = LT().avatar(src, av.a || {}, ""); if (!A) { throw Object.assign(new Error("avatar"), { code: "broken" }); } A.kill();
    var S = 900, sv = A.el; sv.setAttribute("viewBox", AVB.join(" ")); sv.setAttribute("width", String(S)); sv.setAttribute("height", String(S)); sv.removeAttribute("style"); sv.setAttribute("xmlns", "http://www.w3.org/2000/svg"); sv.setAttribute("preserveAspectRatio", "xMidYMid meet");
    var img = await bitmap(new Blob([new XMLSerializer().serializeToString(sv)], { type: "image/svg+xml" }));
    var c = document.createElement("canvas"); c.width = c.height = S; var g = c.getContext("2d");
    g.save(); g.beginPath();
    if (av.fo === "circ") { g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); } else if (av.fo === "rect") { var r = 48; g.moveTo(r, 0); g.arcTo(S, 0, S, S, r); g.arcTo(S, S, 0, S, r); g.arcTo(0, S, 0, 0, r); g.arcTo(0, 0, S, 0, r); } else { g.rect(0, 0, S, S); }
    g.closePath(); g.clip();
    if (av.fd === "tema") { g.fillStyle = N.temaColor(); g.fillRect(0, 0, S, S); }
    else if ((av.fd === "banco" || av.fd === "img") && av.bga && CS.assets.get(av.bga)) { var bi = await bitmap(CS.assets.get(av.bga).blob), k = Math.max(S / bi.naturalWidth, S / bi.naturalHeight); g.drawImage(bi, (S - bi.naturalWidth * k) / 2, (S - bi.naturalHeight * k) / 2, bi.naturalWidth * k, bi.naturalHeight * k); }
    if (av.fl) { g.translate(S, 0); g.scale(-1, 1); }
    g.drawImage(img, 0, 0, S, S); g.restore();
    return await new Promise(function (ok, ko) { c.toBlob(function (b) { c.width = c.height = 0; if (b) { ok(b); } else { ko(new Error("canvas")); } }, "image/webp", 0.9); });
  };
  N.redo = async function (s, c, msg) {
    var id; try { var q0 = CS.Img.quiet; CS.Img.quiet = true; try { id = await CS.Img.addUserImage(await N.compose(c.av)); } finally { CS.Img.quiet = q0; } }
    catch (e) { CS.App.message("No se ha podido preparar el avatar", "Vuelve a probar. Si sigue sin salir, recarga la página.", [{ label: "Entendido" }]); return; }
    if (!P() || P().slides.indexOf(s) < 0 || s.cells.indexOf(c) < 0) { return; }
    c.asset = id; touch(); E.showImages ? E.showImages() : E.redraw(); E.redraw(); if (msg) { E.announce(msg); }
  };

  N.place = async function (tgt, id) {
    var s = E.slideNow(); if (!s || s.type !== "layout" || s.cells.indexOf(tgt) < 0) { return; }
    if (!N.avOk(s)) { CS.App.message("El avatar no cabe aquí", "El avatar solo se puede poner en diapositivas de 1 o 2 bloques. Aquí puedes añadir una narración con el botón «Narración».", [{ label: "Entendido" }]); return; }
    var otro = N.avCell(s); if (otro && otro !== tgt) { CS.App.message("Ya hay un avatar", "Solo puede hablar un avatar por diapositiva.", [{ label: "Entendido" }]); return; }
    var av = { i: id, a: CS.Banco.avatarNuevo ? CS.Banco.avatarNuevo(id) : {}, fo: "circ", fd: "tema" }, b;
    try { var q0 = CS.Img.quiet; CS.Img.quiet = true; try { b = await CS.Img.addUserImage(await N.compose(av)); } finally { CS.Img.quiet = q0; } }
    catch (e) { CS.App.message("No se ha podido añadir el avatar", "Vuelve a probar. Si sigue sin salir, recarga la página.", [{ label: "Entendido" }]); return; }
    var cat = CS.Banco.avatar(id), nm = cat ? CS.Banco.txt(cat.n, CS.cl(P().lang)) || id : id;
    CS.History.step(function () { tgt.asset = b; tgt.av = av; tgt.fit = "contain"; tgt.alt = nm; delete tgt.dec; delete tgt.bank; delete tgt.focus; delete tgt.zoom; delete tgt.busca; });
    E.sel = tgt.id; N.open = false; touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps();
    E.announce("Avatar añadido. Escribe a la derecha qué dice.");
    var ta = $("nr-t"); if (ta && CS.Estructura) { CS.Estructura.openPanel(null, ta); }
  };
  N.afterLayout = function (s) {
    if (!s || s.type !== "layout" || N.avOk(s)) { return ""; }
    var hay = false; s.cells = s.cells.map(function (c) { if (N.isAv(c)) { hay = true; return null; } return c; });
    return hay ? (N.has(s) ? " El avatar no cabe con 3 bloques: se queda solo su voz (la narración)." : " El avatar no cabe con 3 bloques: se ha quitado.") : "";
  };
  N.beforeLayout = function (s, id, res) {
    if (!s || s.type !== "layout" || CS.layout(id).n <= 2 || !N.avCell(s)) { return ""; }
    if (res && res.dropped && res.dropped.some(N.isAv)) { return ""; }
    return N.has(s) ? "El avatar no cabe con 3 bloques: se quitará y se quedará solo su voz (la narración)." : "El avatar no cabe con 3 bloques: se quitará (no tiene «Qué dice», así que no queda ninguna voz).";
  };
  function soloVoz(s, c) {
    CS.History.step(function () { var i = s.cells.indexOf(c); if (i >= 0) { s.cells[i] = null; } nar(s); });
    E.sel = null; N.open = true; touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps(); E.toast("Solo voz: el avatar se quita y queda la narración. Ctrl+Z para deshacer.");
    var ta = $("nr-t"); if (ta && CS.Estructura) { CS.Estructura.openPanel(null, ta); }
  }

  var NS = "http://www.w3.org/2000/svg";
  function icon(d, w) { var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", String(w || 18)); s.setAttribute("height", String(w || 18)); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); d.split("|").forEach(function (x) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", x); s.appendChild(p); }); return s; }
  var IC = { nar: "M4 9v6h4l5 4V5L8 9z|M16.5 8.5a5 5 0 0 1 0 7", play: "M7 4l13 8-13 8z", up: "M12 16V4|M7 9l5-5 5 5|M5 20h14", x: "M6 6l12 12|M18 6L6 18", img: "M4 5h16v14H4z|M4 16l5-5 4 4 3-3 4 4" };
  N.IC = IC; N.icon = icon;
  N.barItems = function (c, out, btn, sep) {
    if (!c || c.where !== "slide" || !N.can(c.s)) { return; }
    var s = c.s, on = s.type === "content" ? N.open : N.has(s) || !!N.avCell(s);
    out.push(sep());
    out.push(btn("nar", [icon(IC.nar), "Narración"], { pressed: on, tip: N.avCell(s) ? "Lo que dice el avatar (una sola voz por diapositiva)" : "Audio de la diapositiva: tu voz o la del navegador", controls: "props", on: function (b) { N.abre(b); } }));
  };
  N.abre = function (opener) {
    if (CS.Capas) { CS.Capas.cierraPop(false); CS.Capas.para(); CS.Capas.open = false; CS.Capas.sel = null; }
    var s = E.slideNow(), c = N.avCell(s); if (!N.can(s)) { return; }
    if (c) { E.sel = c.id; E.renderOverlayOnly(); } else { N.open = true; if (!s.nar) { CS.History.step(function () { nar(s); }); touch(); } if (s.type === "content") { E.renderOverlayOnly(); if (CS.Barra) { CS.Barra.render(); } } }
    E.renderProps(); var ta = $("nr-t"); if (CS.Estructura) { CS.Estructura.openPanel(opener || null, ta || null); }
  };
  function mini(fo, fd) {
    var b = h("span", { class: "nrf-mi", "aria-hidden": "true" });
    if (fo) { if (fo === "voz") { b.appendChild(icon(IC.nar, 22)); return b; } var f = h("span", { class: "nrf-fr nrf-" + fo }); f.appendChild(h("span", { class: "nrf-av" })); b.appendChild(f); return b; }
    var x = h("span", { class: "nrf-bg nrf-" + fd }); if (fd === "img") { b.appendChild(icon(IC.up, 22)); return b; } b.appendChild(x); return b;
  }
  N.avItems = function (c, out, btn, grp, sep) {
    var s = c.s, e = c.el, av = e.av;
    out.push(grp("Forma", FO.map(function (o) { return btn("nfo-" + o[0], [mini(o[0]), o[1]], { cls: "nrf-op", pressed: o[0] !== "voz" && av.fo === o[0], tip: o[0] === "voz" ? "Quita el dibujo y deja la narración" : "Forma «" + o[1] + "»",
      on: function () { if (o[0] === "voz") { soloVoz(s, e); return; } if (av.fo === o[0]) { return; } CS.History.step(function () { av.fo = o[0]; }); N.redo(s, e, "Forma: " + o[1] + "."); CS.Barra.render(); CS.Barra.focusKey("nfo-" + o[0]); } }); }), "nrf-g"));
    out.push(grp("Fondo", FD.map(function (o) { return btn("nfd-" + o[0], [mini(null, o[0]), o[1]], { cls: "nrf-op", pressed: av.fd === o[0], tip: { no: "Sin fondo", tema: "Un color del tema del curso", banco: "Un fondo del banco de Lienzoo", img: "Una imagen tuya" }[o[0]],
      on: function (b) { fondo(s, e, o[0], b); } }); }), "nrf-g"));
    out.push(h("span", { class: "nrf-br", "aria-hidden": "true" }));
    requestAnimationFrame(N.fitBar);
  };
  N.fitBar = function () {
    var tb = document.getElementById("toolbar"); if (!tb || !tb.classList.contains("nrf-on")) { return; }
    tb.classList.remove("nrf-2f"); var g = tb.querySelectorAll(".nrf-g"); if (g.length < 2) { return; }
    if (g[1].getBoundingClientRect().top > g[0].getBoundingClientRect().top + 4) { tb.classList.add("nrf-2f"); }
  };
  window.addEventListener("resize", function () { N.fitBar(); });
  function fondo(s, e, k, opener) {
    var av = e.av, pon = function (id) { CS.History.step(function () { av.fd = k; if (id) { av.bga = id; } else { delete av.bga; } }); N.redo(s, e, "Fondo: " + FD.filter(function (o) { return o[0] === k; })[0][1] + "."); CS.Barra.render(); CS.Barra.focusKey("nfd-" + k); };
    if (k === "no" || k === "tema") { if (av.fd !== k) { pon(null); } return; }
    if (k === "img") { subeImagen(function (id) { pon(id); }); return; }
    CS.Banco.open({ opener: opener || document.activeElement, tab: "banco", bank: false, needAlt: false,
      pickFile: function () { subeImagen(function (id) { k = "img"; pon(id); }); }, onFile: function (f) { addFile(f, function (id) { k = "img"; pon(id); }); },
      onPick: async function (res) { var id = res.assetId || null; if (!id && res.blob) { try { id = await CS.Img.addUserImage(res.blob); } catch (x) { CS.App.message("No se ha podido añadir la imagen", CS.Img.errorText(x && x.code), [{ label: "Entendido" }]); return; } } if (id) { pon(id); } } });
  }
  var fImg = null;
  function subeImagen(fn) {
    if (!fImg) { fImg = h("input", { type: "file", id: "nr-img", accept: "image/png,image/jpeg,image/gif,image/webp", hidden: true }); document.body.appendChild(fImg); }
    fImg.onchange = function () { var f = fImg.files[0]; fImg.value = ""; if (f) { addFile(f, fn); } }; fImg.click();
  }
  async function addFile(f, fn) {
    if (CS.Banco && CS.Banco.close) { CS.Banco.close(); }
    var id = null; try { id = await CS.Img.addUserImage(f); } catch (e) { CS.App.message("No es una imagen válida", CS.Img.errorText(e && e.code), [{ label: "Entendido" }]); return; }
    if (id) { fn(id); }
  }
  N.title = function (c) {
    if (!c) { return ""; }
    if ((c.where === "cell") && N.isAv(c.el)) { var a = CS.Banco.avatar(c.el.av.i); return "Avatar · " + (a ? CS.Banco.txt(a.n, CS.cl(P().lang)) || a.id : ""); }
    if (c.where === "slide" && N.open && N.can(c.s)) { return "Narración"; }
    return "";
  };

  var urls = {};
  function url(id) { if (!urls[id]) { var m = CS.media.get(id); if (!m) { return ""; } urls[id] = URL.createObjectURL(m.blob); } return urls[id]; }
  function vozAuto(s) { var c = N.avCell(s), a = c && CS.Banco.avatar(c.av.i); return a && a.sexo === "m" ? 2 : 1; }
  N.vozAuto = vozAuto;
  function oye(s) {
    var n = s.nar || {}, m = N.modo(n), t = m === "lee" ? leeTexto(s) : String(n.t || ""), au = m === "audio" && n.au ? url(n.au) : "";
    if (!au && !t.trim()) { E.announce("Escribe primero qué se oye."); return; }
    var ok = LT().say({ au: au, t: t, l: lang(), v: vozAuto(s), vn: n.vn });
    if (!ok) { CS.App.message("Sin voz en este equipo", "Este equipo no tiene instalada ninguna voz en el idioma del curso. Puedes subir tu audio.", [{ label: "Entendido" }]); }
  }
  var fAudio = null;
  function subeAudio(s) {
    if (!fAudio) { fAudio = h("input", { type: "file", id: "nr-audio", accept: ".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav", hidden: true }); document.body.appendChild(fAudio); }
    fAudio.onchange = async function () {
      var f = fAudio.files[0]; fAudio.value = ""; if (!f) { return; } var p = P(), A = CS.App; A.message("Añadiendo el audio", "Comprobando el archivo…", [], true);
      var r = await CS.Medios.addAudio(f, null, false, true), d = document.getElementById("dlg-msg"); if (d && d.open) { d.close(); } if (P() !== p) { return; }
      if (r.err) { A.message("No se ha podido añadir el audio", [h("p", null, [h("b", { text: CS.au(f.name) }), ": " + CS.Medios.audioError(r.err, true)])], [{ label: "Entendido" }]); return; }
      CS.History.step(function () { var n = nar(s); n.au = r.id; n.an = String(f.name).slice(0, 120); n.m = "audio"; }); touch(); E.renderProps(); E.announce("Audio añadido. El audio manda sobre la voz del navegador.");
      var b = $("nr-au"); if (b) { b.focus(); }
    }; fAudio.click();
  }
  function selVoz(s) {
    var lg = lang(), api = !!(window.speechSynthesis && window.SpeechSynthesisUtterance), vs = api ? LT().voices(lg) : [], n = s.nar || {}, cur = n.vn || null, dn = null;
    try { dn = new Intl.DisplayNames([CS.uiLang()], { type: "language" }); } catch (e) { dn = null; }
    var nom = function (v) { var l = v.l || v[1] || "", t = ""; try { t = dn ? dn.of(String(l).replace("_", "-")) : l; } catch (e) { t = l; } return (v.n || v[0]) + (t ? " (" + t + ")" : ""); };
    var op = [["auto", "Automática"]], val = "auto";
    vs.forEach(function (v, i) { op.push(["v" + i, nom(v)]); if (cur && v.n === cur[0] && v.l === cur[1]) { val = "v" + i; } });
    if (cur && val === "auto") { op.push(["x", nom(cur) + " · no está en este equipo"]); val = "x"; }
    var se = h("select", { id: "nr-v", class: "nr-in" }, op.map(function (o) { return h("option", { value: o[0], text: o[1] }); })); se.value = val;
    se.addEventListener("change", function () { var v = se.value; if (v === "x") { return; } CS.History.step(function () { var q = nar(s); if (v === "auto") { delete q.vn; } else { var x = vs[+v.slice(1)]; q.vn = [x.n, x.l]; } limpia(s); }); touch(); });
    return h("label", { class: "nr-l", for: "nr-v" }, ["Voz", se]);
  }
  function sw(id, txt, on, dis, fn) {
    var i = h("input", { type: "checkbox", role: "switch", id: id, class: "nr-swi" }); i.checked = !!on; i.disabled = !!dis; i.addEventListener("change", function () { fn(i.checked); });
    return h("label", { class: "nr-sw2" + (dis ? " dis" : ""), for: id }, [i, h("span", { class: "nr-swt", "aria-hidden": "true" }, [h("span")]), h("span", { class: "nr-swl", text: txt })]);
  }

  function aspecto(s, c) {
    return CS.Narracion.aspectoBloque(c.av, function (a, msg) { CS.History.step(function () { c.av.a = a; }); E.renderProps(); N.redo(s, c, msg); }, "nr");
  }
  var verAsp = false;
  N.modo = function (n) { return !n ? "lee" : n.m === "lee" || n.m === "otro" || n.m === "audio" ? n.m : n.au ? "audio" : "otro"; };
  N.completa = function (s) { var n = s && s.nar, m = N.modo(n); return !!n && (m === "lee" ? true : m === "otro" ? !!String(n.t || "").trim() : !!n.au); };
  function radio(name, val, cur, tit, ayuda, fn) {
    var id = "nr-" + name + "-" + val, i = h("input", { type: "radio", name: "nr-" + name, id: id, value: val, class: "nr-ri" }); i.checked = cur === val; i.addEventListener("change", function () { if (i.checked) { fn(val); } });
    return h("label", { class: "nr-rad" + (cur === val ? " on" : ""), for: id }, [i, h("span", { class: "nr-rdot", "aria-hidden": "true" }), h("span", { class: "nr-rtx" }, [h("b", { text: tit }), ayuda ? h("span", { class: "nr-rh", text: ayuda }) : null])]);
  }
  function dura(s, m) {
    var t = m === "lee" ? leeTexto(s) : String((s.nar || {}).t || "").trim(), g = Math.max(5, Math.round(t.length * 0.062 / 5) * 5), I = window.CuriI18n, tx = function (x) { return I && I.t ? I.t(x) : x; }, sg = g % 60, mi = Math.floor(g / 60);
    if (!t || m === "audio") { return []; }
    var out = [h("p", { class: "nr-dura" }, [icon("M12 7v5l3 2|M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0", 16), h("span", { text: tx("La voz dura alrededor de {t}.").replace("{t}", mi ? mi + " min" + (sg ? " " + sg + " s" : "") : g + " s") })])];
    if (t.split(/\s+/).length > 150 || (m === "lee" && s.nar && s.nar.sv && CS.Capas && CS.Capas.voz(s).filter(function (v) { return v[0]; }).length > 6)) { out.push(h("p", { class: "cap-nota av", text: m === "lee" ? "Es mucho texto para escucharlo seguido. Prueba a repartirlo en dos diapositivas o a quitar el altavoz de lo que no haga falta oír." : "Es mucho texto para escucharlo seguido. Prueba a repartirlo en dos diapositivas." })); out.push(h("p", { class: "hint nr-h", text: "Solo avisa: puedes dejarlo así." })); }
    return out;
  }
  function panel(s, c) {
    var n = s.nar || {}, m = s.nar ? N.modo(s.nar) : N.avCell(s) ? "otro" : "lee", lay = s.type === "layout", box = h("div", { class: "nr-pan", id: "nr-pan" });
    var cambia = function (fn, foco) { CS.History.step(function () { fn(nar(s)); }); touch(); E.renderProps(); var x = $(foco); if (x) { x.focus(); } };
    if (c) { box.appendChild(h("p", { class: "hint nr-h", text: "Es la narración de esta diapositiva: una sola voz. Mientras falte su texto o su audio, el avatar solo parpadea y no habla." })); }
    var g1 = h("div", { class: "nr-q", role: "radiogroup", "aria-labelledby": "nr-q1" }, [h("div", { class: "nr-qh", id: "nr-q1", text: "1 · Qué dice la voz" })]);
    g1.appendChild(radio("m", "lee", m, "Lee el texto de la diapositiva", lay ? "Título y viñetas, en orden." : "El texto de la página, en orden.", function (v) { cambia(function (q) { q.m = v; }, "nr-m-lee"); }));
    if (lay) { g1.appendChild(h("p", { class: "nr-tip", text: "Consejo: si la voz lee lo mismo que se ve, mejor que el texto aparezca con la voz." })); }
    g1.appendChild(radio("m", "otro", m, "Lee otro texto que escribo yo", "Sale una casilla para escribirlo.", function (v) { cambia(function (q) { q.m = v; }, "nr-t"); }));
    if (m === "otro") {
      var ta = h("textarea", { id: "nr-t", rows: "4", maxlength: String(MAXT), class: "nr-ta", placeholder: "Escribe lo que dirá la voz", "aria-describedby": "nr-th" }); ta.value = n.t || "";
      ta.addEventListener("input", function () { var q = nar(s); q.t = ta.value.slice(0, MAXT); touch(); aviso(); });
      g1.appendChild(h("label", { class: "nr-l nr-sub", for: "nr-t" }, [c ? "Qué dice" : lay ? "Qué se oye" : "Lo que dice la voz", ta]));
    }
    if (!lay) { g1.appendChild(h("p", { class: "nr-tip", text: "Consejo: funciona mejor poco texto en pantalla y que la voz lo explique." })); }
    g1.appendChild(radio("m", "audio", m, "Uso un audio que subo yo", "Y escribes su texto, para quien no oye.", function (v) { cambia(function (q) { q.m = v; }, n.au ? "nr-t" : "nr-au"); }));
    if (m === "audio") {
      var sub = h("div", { class: "nr-sub" });
      sub.appendChild(n.au ? h("div", { class: "nr-row" }, [h("span", { class: "nr-an", translate: "no", text: n.an || "audio" }), h("button", { type: "button", class: "btn ghost sm nr-bt", id: "nr-au", onclick: function () { cambia(function (q) { delete q.au; delete q.an; }, "nr-au"); E.announce("Audio quitado."); } }, [icon(IC.x), "Quitar el audio"])])
        : h("button", { type: "button", class: "btn ghost sm nr-bt", id: "nr-au", onclick: function () { subeAudio(s); } }, [icon(IC.up), "Subir audio"]));
      var ta2 = h("textarea", { id: "nr-t", rows: "3", maxlength: String(MAXT), class: "nr-ta", "aria-describedby": "nr-th" }); ta2.value = n.t || "";
      ta2.addEventListener("input", function () { var q = nar(s); q.t = ta2.value.slice(0, MAXT); touch(); aviso(); });
      sub.appendChild(h("label", { class: "nr-l", for: "nr-t" }, ["Texto del audio, para quien no oye", ta2]));
      g1.appendChild(sub);
    }
    box.appendChild(g1);
    var th = h("p", { class: "hint nr-h nr-falta", id: "nr-th", role: "status" }); box.appendChild(th);
    function aviso() { var q = s.nar || {}, mm = N.modo(q); th.textContent = mm === "otro" && !String(q.t || "").trim() ? "Falta el texto." : mm === "audio" && !q.au ? "Sin audio todavía." : mm === "audio" && !String(q.t || "").trim() ? "Escribe lo que dice el audio: el alumno tiene que poder leerlo." : ""; th.hidden = !th.textContent; var b = $("nr-oir"); if (b) { b.disabled = !N.completa(s) || (mm === "lee" && !textoDiapo(s)); } }
    var oir = h("button", { type: "button", class: "btn ghost sm nr-bt", id: "nr-oir", onclick: function () { oye(s); } }, [icon(IC.play), "Escuchar"]);
    var fila = h("div", { class: "nr-row" }, [oir]); if (m !== "audio") { fila.appendChild(selVoz(s)); } box.appendChild(fila);
    if (lay) {
      var g2 = h("div", { class: "nr-q", role: "radiogroup", "aria-labelledby": "nr-q2" }, [h("div", { class: "nr-qh", id: "nr-q2", text: "2 · Cómo aparece el texto" })]);
      g2.appendChild(radio("sv", "no", n.sv ? "si" : "no", "Todo a la vista desde el principio", "Como hoy.", function () { cambia(function (q) { delete q.sv; }, "nr-sv-no"); }));
      g2.appendChild(radio("sv", "si", n.sv ? "si" : "no", "Cada viñeta aparece cuando la voz la lee", "El ritmo lo marca la voz. Recomendado.", function () { cambia(function (q) { q.sv = true; }, "nr-sv-si"); }));
      if (n.sv && m !== "lee") { g2.appendChild(h("p", { class: "hint nr-h", text: "Con otro texto o con audio, las viñetas aparecen repartidas a lo largo de la locución según su longitud: es aproximado." })); }
      box.appendChild(g2);
      box.appendChild(sw("nr-nx", "Esperar a que acabe la voz para pasar a la siguiente", n.nx, false, function (v) { CS.History.step(function () { var q = nar(s); if (v) { q.nx = true; } else { delete q.nx; } }); touch(); var x = $("nr-nx"); if (x) { x.focus(); } }));
      box.appendChild(h("p", { class: "hint nr-h", text: "«Mostrar todo» también deja pasar. En modo accesible nunca espera." }));
    } else {
      dura(s, m).forEach(function (x) { box.appendChild(x); });
      if (CS.Capas && CS.Capas.can(s) && CS.Capas.hayTexto(s)) {
        var ir = function (on) { return function () { cambia(function (q) { if (on) { q.sv = true; } else { delete q.sv; } CS.Capas.conVoz(s, on); }, on ? "nr-sv-si" : "nr-sv-no"); E.renderOverlayOnly(); if (CS.Barra) { CS.Barra.render(); } }; };
        var g3 = h("div", { class: "nr-q", role: "radiogroup", "aria-labelledby": "nr-q2" }, [h("div", { class: "nr-qh", id: "nr-q2", text: "2 · Cómo aparece el texto" })]);
        g3.appendChild(radio("sv", "no", n.sv ? "si" : "no", "Todo a la vista desde el principio", "", ir(false)));
        g3.appendChild(radio("sv", "si", n.sv ? "si" : "no", m === "lee" ? "Cada texto aparece cuando la voz lo lee" : "Los textos aparecen poco a poco, mientras suena la voz", m === "lee" ? "El ritmo lo marca la voz." : m === "audio" ? "Con tu audio, los textos aparecen en un momento aproximado." : "Con otro texto, los textos aparecen en un momento aproximado.", ir(true)));
        box.appendChild(g3); if (n.sv) { box.appendChild(CS.Capas.lista(s, m)); }
      } else if (CS.A11y.isPage(s)) { box.appendChild(h("p", { class: "hint nr-h", text: "Esta página es una sola imagen: está entera a la vista mientras suena la voz." })); }
      if (CS.Capas && CS.Capas.can(s)) {
        box.appendChild(sw("nr-nx", "Esperar a que acabe la voz para pasar a la diapositiva siguiente", n.nx, false, function (v) { CS.History.step(function () { var q = nar(s); if (v) { q.nx = true; s.cap = s.cap || {}; } else { delete q.nx; CS.Capas.repasa(s); } }); touch(); var x = $("nr-nx"); if (x) { x.focus(); } }));
        box.appendChild(h("p", { class: "hint nr-h", text: "«Mostrar todo» también deja pasar. En modo accesible nunca espera. Cuenta como vista al abrirla, aunque la voz no termine." }));
      }
    }
    if (c) {
      var asp = h("button", { type: "button", class: "btn ghost sm nr-bt", id: "nr-asp", "aria-expanded": verAsp ? "true" : "false", "aria-controls": "nr-aspb", onclick: function () { verAsp = !verAsp; E.renderProps(); var b = $("nr-asp"); if (b) { b.focus(); } } }, ["Aspecto"]);
      var gir = h("button", { type: "button", class: "btn ghost sm nr-bt", id: "nr-gir", "aria-pressed": c.av.fl ? "true" : "false", onclick: function () { CS.History.step(function () { if (c.av.fl) { delete c.av.fl; } else { c.av.fl = true; } }); N.redo(s, c, c.av.fl ? "Avatar girado." : "Avatar sin girar."); E.renderProps(); var b = $("nr-gir"); if (b) { b.focus(); } } }, ["Girar"]);
      box.appendChild(h("div", { class: "nr-row" }, [asp, gir]));
      if (verAsp) { var ab = aspecto(s, c); ab.id = "nr-aspb"; box.appendChild(ab); }
    }
    box.appendChild(h("button", { type: "button", class: "nr-quita", id: "nr-quita", onclick: function () { quita(s, c); } }, [c ? "Quitar el avatar" : "Quitar la narración"]));
    setTimeout(aviso, 0);
    return box;
  }
  function leeTexto(s) { return s.type === "content" && s.nar && s.nar.sv && CS.Capas && CS.Capas.on(s) ? CS.Capas.voz(s).map(function (v) { return v[0]; }).filter(Boolean).reduce(function (a, b) { return a ? a + (/[.!?:;…]$/.test(a) ? " " : ". ") + b : b; }, "") : textoDiapo(s); }
  function textoDiapo(s) { if (s.type === "layout") { return CS.layoutText ? String(CS.layoutText(s) || "").trim() : ""; } try { return String(window.CurioseaScorm.pageText.write(CS.A11y.pageBlocks(s)) || "").replace(/\s+/g, " ").trim(); } catch (e) { return String(s.alt || "").trim(); } }
  function quita(s, c) {
    CS.History.step(function () { if (c) { var i = s.cells.indexOf(c); if (i >= 0) { s.cells[i] = null; } } delete s.nar; if (CS.Capas && s.type === "content") { CS.Capas.conVoz(s, false); } });
    if (c) { E.sel = null; } N.open = false; touch(); E.redraw(); E.renderOverlayOnly(); E.renderProps();
    E.toast((c ? "Avatar quitado." : "Narración quitada.") + " Ctrl+Z para deshacer."); if (CS.Barra) { CS.Barra.focusKey("nar"); }
  };
  N.props = function (body, s) {
    if (!N.can(s)) { N.open = false; return false; }
    var c = N.avCell(s), sel = !!c && E.sel === c.id;
    if (!sel && !(N.open && !E.sel)) { if (E.sel) { N.open = false; } return false; }
    body.appendChild(panel(s, sel ? c : null)); return true;
  };
  N.close = function () { var ov = N.open; N.open = false; verAsp = false; if (ov && E.project && E.slideNow() && E.slideNow().type === "content") { E.renderOverlayOnly(); if (CS.Capas) { setTimeout(CS.Capas.barra, 0); } } };

  var ASP = [["pe", "Peinado", [["coleta", "Coleta"], ["recogido", "Recogido"]]],
    ["pelo", "Pelo", [["cobrizo", "Cobrizo", "#c4581f"], ["castano", "Castaño", "#5a3a22"], ["rubio", "Rubio", "#d9b45f"], ["negro", "Negro", "#1e1a19"]]],
    ["am", "Americana", [["marengo", "Marengo", "#3d3a3c"], ["marino", "Marino", "#243763"], ["burdeos", "Burdeos", "#5e2032"]]]];
  var DEF = { ro: "oficina", pe: "coleta", pelo: "cobrizo", am: "marengo" };
  N.aspectoBloque = function (av, cambia, pre) {
    var a = av.a || {}, box = h("div", { class: "nr-asp", role: "group", "aria-labelledby": pre + "-asph" }, [h("h3", { class: "nr-asph", id: pre + "-asph", text: "Aspecto" })]);
    var cat = CS.Banco && CS.Banco.avatar ? CS.Banco.avatar(av.i) : null, ui = CS.uiLang ? CS.uiLang() : "es", filas = ASP.slice();
    if (cat && cat.ropas && cat.ropas.length > 1) { filas.unshift(["ro", "Ropa", cat.ropas.map(function (r) { return [r.id, CS.Banco.txt(r.n, ui) || r.id]; })]); }
    if ((a.ro || "oficina") !== "oficina") { filas = filas.filter(function (g) { return g[0] !== "am"; }); }
    filas.forEach(function (g) {
      var cur = a[g[0]] || DEF[g[0]], hid = pre + "-asp-" + g[0];
      var fila = h("div", { class: "nr-aspf", role: "group", "aria-labelledby": hid }, g[2].map(function (o) {
        var on = cur === o[0], b = h("button", { type: "button", class: "nr-sw" + (o[2] ? " col" : ""), id: pre + "-a-" + g[0] + "-" + o[0], "aria-pressed": on ? "true" : "false", onclick: function () {
          if (on) { return; } var x = {}; Object.keys(a).forEach(function (k) { x[k] = a[k]; }); if (o[0] === DEF[g[0]]) { delete x[g[0]]; } else { x[g[0]] = o[0]; } cambia(LT().avAspect(x), g[1] + ": " + o[1] + ".");
          setTimeout(function () { var y = document.getElementById(pre + "-a-" + g[0] + "-" + o[0]); if (y) { y.focus(); } }, 0); } });
        if (o[2]) { var d = h("span", { class: "nr-dot", "aria-hidden": "true" }); d.style.backgroundColor = o[2]; b.appendChild(d); }
        b.appendChild(document.createTextNode(o[1])); return b;
      }));
      box.appendChild(h("div", { class: "nr-aspg" }, [h("b", { id: hid, text: g[1] }), fila]));
    });
    return box;
  };

  N.forEngine = function (s, p, F, last) {
    if (!last || (last.type !== "layout" && last.type !== "image" && last.type !== undefined)) { return; }
    var n = s.nar, c = N.avCell(s);
    if (n && N.completa(s)) {
      var md = N.modo(n), o = { m: md, t: md === "lee" ? "" : String(n.t || "").trim() }, m = md === "audio" && n.au && CS.media.get(n.au);
      if (s.type === "layout" || (CS.Capas && CS.Capas.on(s))) { if (n.sv && (s.type === "layout" || last.cp)) { o.sv = 1; } if (n.nx) { o.nx = 1; } }
      if (m) { o.au = F.file(m.blob, { key: n.au, ext: CS.Medios.extOf(m.type) }); } else if (md !== "audio") { o.v = vozAuto(s); if (n.vn) { o.vn = n.vn; } }
      if (md === "lee" && s.type !== "layout") { o.t = leeTexto(s); }
      if (md !== "audio" || o.au) { last.nar = o; }
    }
    if (c && s.type === "layout" && Array.isArray(last.cells)) {
      var src = CS.Conversa && CS.Conversa.avSrc(c.av.i), i = s.cells.indexOf(c), x = last.cells[i];
      if (src && x && x.el) { var av = { i: c.av.i, a: JSON.parse(JSON.stringify(c.av.a || {})), fo: c.av.fo }; if (CS.Conversa.avFix) { CS.Conversa.avFix(av); } if (c.av.fl) { av.fl = 1; } if (c.av.fd === "tema") { av.bg = N.temaColor(p); } else if ((c.av.fd === "banco" || c.av.fd === "img") && c.av.bga) { var b = F.img(c.av.bga); if (b) { av.bgi = b; } } x.el.av = av; last.avs = {}; last.avs[c.av.i] = src; }
      else if (x && x.el) { delete x.el.av; }
    }
  };
  N.AV_KB = 300;
  N.warnings = function (p) {
    var out = [], ids = {};
    p.slides.forEach(function (s, i) {
      if (s.nar && N.modo(s.nar) === "audio" && s.nar.au && !String(s.nar.t || "").trim()) { out.push({ slide: i, text: "Audio de la narración sin su texto: escríbelo para que el alumno pueda leerlo" }); }
      var c = N.avCell(s); if (c) { ids[c.av.i] = 1; }
      if (CS.Conversa && CS.Conversa.is && CS.Conversa.is(s)) { (s.pe || []).forEach(function (x) { if (x.av && x.av.i) { ids[x.av.i] = 1; } }); }
    });
    var kb = Object.keys(ids).reduce(function (n, id) { var a = CS.Banco && CS.Banco.avatar(id), t = CS.Conversa && CS.Conversa.avSrc(id); return n + (t ? t.length / 1024 : a && a.kb ? a.kb : 80); }, 0);
    if (kb > N.AV_KB) { out.push({ text: "Los avatares añaden unos " + Math.round(kb) + " KB al curso: en un móvil lento tardará más en abrirse" }); }
    return out;
  };
  N.preload = async function (p) { if (CS.Banco && CS.Banco.loadCat) { try { await CS.Banco.loadCat(); } catch (e) {  } } var ids = {}; ((p && p.slides) || []).forEach(function (s) { var c = N.avCell(s); if (c) { ids[c.av.i] = 1; } }); return Promise.all(Object.keys(ids).map(function (id) { return CS.Conversa.avLoad(id); })); };
})();
