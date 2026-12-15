(function () {
  "use strict";
  var CS = window.CS, C = CS.CreaIA, X = window.LzCreaIA, h = CS.h, E = CS.Editor, $ = CS.$;
  if (!C || !X.ui) { return; }
  function t(k, p) { return X.t(CS.uiLang(), k, p); }
  function Q(s) { return X.q(CS.uiLang(), s); }
  var DP = CS.uiLang() === "fr" ? "\u00a0: " : ": ";
  var NS = "http://www.w3.org/2000/svg";
  var IC = { x: "M6 6l12 12M18 6L6 18", ok: "M4 12l5 5L20 6", aviso: "M12 3l10 18H2z|M12 10v5M12 18v.5", baja: "M12 4v11M7 10l5 5 5-5M5 20h14", copia: "M8 8h12v12H8z|M4 16V4h12", sube: "M12 20V9M7 14l5-5 5 5M5 4h14", reloj: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18|M12 7v5l3 2", img: "M3 4h18v16H3z|M9 8a2 2 0 1 0 0 4a2 2 0 0 0 0-4|M21 16l-5-5-9 9", info: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18|M12 11v6M12 7v.5" };
  function ic(n, w, cls) { var s = document.createElementNS(NS, "svg"); [["width", w || 16], ["height", w || 16], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { s.setAttribute(a[0], a[1]); }); if (cls) { s.setAttribute("class", cls); } IC[n].split("|").forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); }); return s; }
  function btn(txt, o) { o = o || {}; return h("button", { type: "button", class: "btn" + (o.pri ? "" : " ghost") + (o.cls ? " " + o.cls : ""), id: o.id, "aria-label": o.label, title: o.label, "aria-describedby": o.desc, onclick: o.on, disabled: o.dis ? "disabled" : null }, [o.ic ? ic(o.ic) : null, txt]); }
  function corta(s, n) { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; }

  var D = null, S = null;
  function nuevo() { return { ses: E.session, paso: 1, aj: { peticion: "", textos: "mantener", diseno: "mantener", publico: "", duracion: "", objetivos: "" }, trozos: [], txt: "", res: null, dec: null, antes: null, corr: false, mano: false, sola: false, cambiado: false }; }
  function proyecto() { return JSON.parse(CS.EdIdiomas ? CS.EdIdiomas.json() : JSON.stringify(E.project)); }

  function construye() {
    if (D) { return; }
    D = {}; D.h = h("h2", { id: "cia-h", text: t("tit") });
    D.pasos = h("ol", { class: "cia-stp", "aria-label": t("pasos") }); D.body = h("div", { class: "cia-body", id: "cia-body" }); D.foot = h("div", { class: "cia-foot" });
    D.live = h("p", { class: "visually-hidden", role: "status", id: "cia-live" });
    D.dlg = h("dialog", { id: "dlg-cia", class: "cia-dlg notr", "aria-labelledby": "cia-h" }, [
      h("div", { class: "cia-top" }, [D.h, h("button", { type: "button", class: "aw-x", id: "cia-x", "aria-label": t("cerrar"), "data-tip": t("cerrar"), onclick: cierra }, [ic("x", 20)])]), D.pasos, D.body, D.live, D.foot]);
    D.dlg.addEventListener("close", function () { clearTimeout(D.timer); var b = $("btn-ia"); if (!D.mudo && b && !b.disabled) { b.focus(); } D.mudo = false; });
    document.body.appendChild(D.dlg);
  }
  function cierra() { if (D && D.dlg.open) { D.dlg.close(); } }
  function di(m) { D.live.textContent = ""; setTimeout(function () { D.live.textContent = m; }, 40); }
  function pinta(foco) {
    D.pasos.textContent = "";
    [t("p1"), t("p2"), t("p3")].forEach(function (n, i) { var k = i + 1, hecho = k < S.paso; D.pasos.appendChild(h("li", { class: hecho ? "dn" : null, "aria-current": k === S.paso ? "step" : null }, [h("i", {}, [hecho ? ic("ok", 12) : String(k)]), n, hecho ? h("span", { class: "visually-hidden", text: " " + t("hecho") }) : null])); });
    D.body.textContent = ""; D.foot.textContent = ""; D.body.scrollTop = 0;
    [null, paso1, paso2, paso3][S.paso]();
    if (foco) { var f = D.body.querySelector("[data-foco]"); if (f) { f.focus(); } }
  }
  function ve(n) { S.paso = n; pinta(true); }
  C.abrir = function () {
    if (!E.project) { return; } if (E.finishEditing) { E.finishEditing(); } CS.History.commit();
    construye();
    if (!S || S.ses !== E.session) { S = nuevo(); var a = C.ultimosAjustes && C.ultimosAjustes(C.inventario(proyecto())); if (a) { S.aj.textos = a.textos; S.aj.diseno = a.diseno; } }
    CS.Banco.loadCat(); var cambio = refresca();
    if (!D.dlg.open) { D.dlg.showModal(); } pinta(true); if (cambio) { di(t("cursoCambia") + " " + t("cursoCambiaT")); }
  };
  function refresca() {
    if (!S || !S.res || S.res.fir === JSON.stringify(proyecto())) { return false; }
    function otra(R, dec) {
      var raro = R.rev, m = C.remapa(C.inventario(proyecto()), C.firma(R.inv)), tx = {}; Object.keys(dec.textos).forEach(function (k) { var q = m ? m.mapa[k] : k; if (q) { tx[q] = dec.textos[k]; } }); dec.textos = tx;
      var x = evalua(R.obj, dec, C.encadena(R.arre.vinculo, m)); x.sinCod = R.sinCod || raro.sinCodigo; x.otroCod = R.otroCod || raro.codigoOtro; return x;
    }
    var hechos = (S.difHecho || []).map(clave), R0 = S.res; S.res = otra(R0, S.dec); S.cambiado = true;
    if (S.antes) {
      var mismo = S.antes.res === R0; S.antes.res = mismo ? S.res : otra(S.antes.res, S.antes.dec); S.antes.pedidos = pedibles(S.antes.res, S.antes.dec);
      if (S.dif) { S.dif = C.comparar(S.antes.res.arre.lim, S.res.arre.lim, S.antes.pedidos, S.res.inv); S.difHecho = S.dif.filter(function (d) { return hechos.indexOf(clave(d)) >= 0 && C.restaurar(S.res.arre.lim, S.antes.res.arre.lim, d); }); reevalua(); }
    }
    if (S.res.rev.grave) { S.res = null; S.paso = 2; S.corr = false; S.antes = null; S.dif = null; S.txt = ""; S.trozos = []; }
    return true;
  }
  function clave(d) { return [d.c, d.q || "", C.refk(d.ref), d.y ? d.y.tipo : d.x ? d.x.tipo : ""].join("|"); }
  C._estado = function () { return S; };

  function paso1() {
    var a = S.aj, ta = h("textarea", { id: "cia-pet", rows: "3", maxlength: "4000", "data-foco": "1", "aria-describedby": "cia-err1" }); ta.value = a.peticion;
    ta.addEventListener("input", function () { a.peticion = ta.value; err.textContent = ""; ta.removeAttribute("aria-invalid"); });
    var err = h("p", { id: "cia-err1", class: "cia-err", role: "alert" });
    function disena(si) { if (S.mano || (si ? a.diseno === "redisenar" : !S.sola)) { return; } a.diseno = si ? "redisenar" : "mantener"; S.sola = si; var r = $("cia-diseno-" + a.diseno); if (r) { r.checked = true; } di(t("diseno") + DP + t(si ? "dred" : "dmant")); }
    function idea(k, txt, ds) { return h("button", { type: "button", class: "cia-idea", text: t(k), onclick: function () { ta.value = a.peticion = txt; err.textContent = ""; ta.removeAttribute("aria-invalid"); ta.focus(); ta.setSelectionRange(txt.length, txt.length); disena(!!ds); } }); }
    function radios(campo, ley, ops, nota) {
      return h("fieldset", { class: "cia-fs" }, [h("legend", { text: ley }), h("div", { class: "cia-ops" }, ops.map(function (o) { var r = h("input", { type: "radio", name: "cia-" + campo, id: "cia-" + campo + "-" + o[0], value: o[0] }); r.checked = a[campo] === o[0]; r.addEventListener("change", function () { if (r.checked) { a[campo] = o[0]; } }); if (campo === "diseno") { var mano = function (e) { if (e.type === "click" || e.key === " ") { S.mano = true; S.sola = false; } }; r.addEventListener("click", mano); r.addEventListener("keydown", mano); }
        return h("label", {}, [r, o[1]]); }).concat(nota ? [h("span", { class: "cia-mu cia-nota", text: nota })] : []))]);
    }
    function campo(k, lab, ph, full) { var i = h("input", { type: "text", id: "cia-" + k, placeholder: ph, maxlength: k === "objetivos" ? "600" : "300", autocomplete: "off" }); i.value = a[k]; i.addEventListener("input", function () { a[k] = i.value; }); return h("div", { class: "cia-campo" + (full ? " full" : "") }, [h("label", { for: "cia-" + k, text: lab }), i]); }
    var det = h("details", { class: "cia-para", id: "cia-para" }, [h("summary", {}, [t("para"), " ", h("span", { class: "cia-mu", text: t("opc") })]), h("div", { class: "cia-grid" }, [campo("publico", t("pub"), t("pubP")), campo("duracion", t("dur"), t("durP")), campo("objetivos", t("obj"), t("objP"), true)])]);
    det.open = !!(a.publico || a.duracion || a.objetivos) || window.innerHeight >= 900;
    function listo() { if (a.peticion.trim()) { return true; } err.textContent = t("falta"); ta.setAttribute("aria-invalid", "true"); ta.focus(); return false; }
    function archivo(fn) { if (!listo()) { return; } CS.Banco.loadCat().then(function (cat) { var r = C.archivo(proyecto(), a, cat); C.recordar(r.inv, a); fn(r); }); }
    D.body.appendChild(h("label", { for: "cia-pet", class: "cia-t", text: t("que") })); D.body.appendChild(ta); D.body.appendChild(err);
    D.body.appendChild(h("div", { class: "cia-ideas", role: "group", "aria-label": t("ideas") }, [idea("i1", t("i1"), true), idea("i2", t("i2t")), idea("i3", t("i3"))]));
    D.body.appendChild(h("div", { class: "cia-ajs" }, [radios("textos", t("textos"), [["mantener", t("tmant")], ["mejorar", t("tmej")]], t("tnota")), radios("diseno", t("diseno"), [["mantener", t("dmant")], ["redisenar", t("dred")]])]));
    D.body.appendChild(det);
    D.body.appendChild(h("div", { class: "cia-lleva" }, [h("span", { class: "ez ez-puzle cia-ez", "aria-hidden": "true" }), h("div", { class: "cia-lleva-b" }, [
      h("div", { class: "cia-fila" }, [btn(t("desc"), { pri: 1, ic: "baja", id: "cia-baja", on: function () { archivo(function (r) { descarga(r.texto, r.nombre); di(t("descargado")); }); } }), btn(t("cop"), { ic: "copia", id: "cia-copia", on: function () { archivo(function (r) { copia(r.texto); }); } }), h("span", { class: "cia-sm", text: t("pega") })]),
      h("div", { class: "cia-fila cia-sm" }, [h("span", { text: t("sube") }), h("code", { text: t("frase") }), btn("", { ic: "copia", cls: "cia-ico", label: t("copFrase"), id: "cia-frase", on: function () { copia(t("frase")); } })]),
      h("p", { class: "cia-sm cia-mu", text: t("nota") })])]));
    D.foot.appendChild(btn(t("cancelar"), { id: "cia-cancel", on: cierra })); D.foot.appendChild(btn(t("sig"), { pri: 1, id: "cia-sig", on: function () { ve(2); } }));
  }
  function descarga(txt, nombre) { var b = new Blob([txt], { type: "text/markdown;charset=utf-8" }), u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = nombre; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  function copia(txt) {
    var si = function () { di(t("copiado")); visto(t("copiado")); }, no = function () { di(t("nocop")); visto(t("nocop")); };
    try { navigator.clipboard.writeText(txt).then(si, no); } catch (e) { no(); }
  }
  function visto(m) { var o = D.foot.querySelector(".cia-visto"); if (o) { o.remove(); } var n = h("span", { class: "cia-visto", "aria-hidden": "true", text: m }); D.foot.insertBefore(n, D.foot.firstChild); setTimeout(function () { n.remove(); }, 4000); }

  var P2 = {};
  function paso2() {
    var ta = P2.ta = h("textarea", { id: "cia-txt", rows: "5", spellcheck: "false", autocomplete: "off", autocapitalize: "off", "aria-describedby": "cia-st", "data-foco": "1" }); ta.value = S.txt;
    P2.file = h("input", { type: "file", class: "visually-hidden", id: "cia-file", accept: ".md,.txt,.json,text/plain,text/markdown,application/json", tabindex: "-1", "aria-hidden": "true" });
    P2.st = h("div", { id: "cia-st", class: "cia-st", role: "status" }); P2.al = h("div", { class: "cia-al" });
    D.body.appendChild(h("h3", { class: "cia-t", text: S.corr ? t("traeC") : t("trae") }));
    D.body.appendChild(h("div", { class: "cia-fila cia-sm" }, [h("label", { for: "cia-txt", class: "cia-b", text: t("pegaA") }), h("span", { class: "cia-mu", text: t("o") }), btn(t("subir"), { ic: "sube", id: "cia-sube", on: function () { P2.file.click(); } }), P2.file]));
    D.body.appendChild(ta); D.body.appendChild(P2.st); D.body.appendChild(P2.al);
    D.foot.appendChild(btn(t("atras"), { id: "cia-atras", cls: "cia-izq", on: function () { if (S.corr) { S.corr = false; S.txt = ""; S.trozos = []; S.res = S.antes.res; ve(3); } else { ve(1); } } }));
    D.foot.appendChild(btn(t("cancelar"), { id: "cia-cancel", on: cierra })); P2.go = btn(t("revisar"), { pri: 1, id: "cia-go", dis: true, on: function () { if (S.lee && S.lee.ok) { acepta(); ve(3); } } }); D.foot.appendChild(P2.go);
    ta.addEventListener("input", function () { S.txt = ta.value; if (!ta.value.trim()) { S.trozos = []; } programa(350); });
    ta.addEventListener("paste", function (ev) { if (!(S.lee && S.lee.falta && ta.value.trim())) { return; } var x = ev.clipboardData && ev.clipboardData.getData("text/plain"); if (!x) { return; } ev.preventDefault(); S.trozos.push(ta.value); S.txt = ta.value = x; programa(0); });
    P2.file.addEventListener("change", function () { var f = P2.file.files && P2.file.files[0]; P2.file.value = ""; if (!f) { return; } if (f.size > 8 * 1048576) { error("grande"); return; } f.text().then(function (x) { if (S.lee && S.lee.falta && ta.value.trim()) { S.trozos.push(ta.value); } S.txt = ta.value = x; programa(0); }); });
    S.lee = null; if (ta.value.trim()) { programa(0); }
  }
  function programa(ms) {
    clearTimeout(D.timer); P2.al.textContent = ""; P2.st.textContent = ""; P2.go.disabled = true; S.lee = null;
    if (!S.txt.trim() && !S.trozos.length) { return; }
    P2.st.appendChild(h("div", { class: "cia-busy" }, [h("span", { class: "cia-spin", "aria-hidden": "true" }), t("comp")]));
    D.timer = setTimeout(lee, Math.max(ms, 30));
  }
  function lee() {
    CS.Banco.loadCat().then(function () {
      if (S.paso !== 2 || !P2.st.isConnected) { return; } P2.st.textContent = "";
      try { revisa(); } catch (e) { error("raro"); }
    });
  }
  function revisa() {
      var r = C.leer(S.trozos.concat(S.txt.trim() ? [S.txt] : [])); if (r.error) { if (r.error !== "vacio") { error(r.error, r); } return; }
      if (r.cortada || r.incompleta) {
        var k = r.obj ? r.obj.secciones.reduce(function (a, s) { return a + s.diapositivas.length; }, 0) : 0; S.lee = { falta: true };
        P2.st.appendChild(h("div", { class: "cia-warn", id: "cia-cortada" }, [ic("aviso", 20, "cia-i"), h("span", { class: "cia-gr" }, [h("b", { text: k ? t(r.cortada ? "cortN" : "incT", { n: k }) : t("cortT") }), " " + t("cort")]), h("button", { type: "button", class: "linkbtn cia-lk", id: "cia-cont", text: t("copCont"), onclick: function () { copia(t("cont")); } })])); ala(P2.st);
        return;
      }
      var x = evalua(r.obj); if (x.rev.grave) { error(x.rev.grave); return; }
      S.lee = { ok: x }; var n = C.piezas(x.arre.lim).length, l = r.obj.lect || {}, f = x.rev.avisos.filter(function (a) { return a.c === "sin_recoger" || a.c === "sin_leer"; });
      P2.st.appendChild(f.length ? h("div", { class: "cia-warn", id: "cia-parcial" }, [ic("aviso", 20, "cia-i"), h("span", { class: "cia-gr" }, [h("b", { text: f.map(faltaT).join(" ") }), " " + t("leidoP", { n: n })])]) : h("div", { class: "cia-ok", id: "cia-leido" }, [ic("ok", 20, "cia-i"), h("span", { text: t("leido", { n: n }) })])); if (l.otra || l.repes || l.duda) { P2.st.appendChild(h("p", { class: "cia-sm", id: "cia-repe", text: t(l.duda ? "dudaRep" : "repe") })); } P2.go.disabled = false; ala(P2.st);
  }
  function faltaT(a) { return t(a.c === "sin_leer" ? "noTx" : "noRec", a.p); }
  function ala(e) { var b = D.body.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.bottom > b.bottom || r.top < b.top) { D.body.scrollTop += r.height > b.height ? r.top - b.top - 8 : r.bottom > b.bottom ? r.bottom - b.bottom + 8 : r.top - b.top - 8; } }
  function evalua(obj, dec, vinculo) { var p = proyecto(), fir = JSON.stringify(p), inv = C.inventario(p), arre = C.arreglar(obj, inv, S.aj, vinculo), rev = C.revisar(p, arre, inv, S.aj, dec || {}); return { p: p, fir: fir, inv: inv, obj: obj, arre: arre, rev: rev }; }
  function error(c, r) {
    var m, e, n = r && r.n;
    if (c === "json") { m = n ? t("eJson", { n: n, t: r.tipo }) : t("eJson0"); e = n ? t("mJson", { n: n, t: r.tipo }) : t("mJson0"); }
    else if (c === "raro") { m = t("eRaro"); e = t("mJson0"); }
    else { m = t({ nojson: "eNo", otro: "eOtro", version: "eVer", grande: "eGrande", curso: "eCurso", nada: "eNada" }[c]); e = c === "grande" ? null : c === "curso" ? t("mCurso") : t("mNo"); }
    P2.st.textContent = ""; P2.al.textContent = "";
    P2.al.appendChild(h("div", { class: "cia-alert", role: "alert", id: "cia-error" }, [h("span", { class: "ez ez-ups cia-ez cia-ez-al", "aria-hidden": "true" }), h("span", { class: "cia-al-t" }, [h("span", {}, [h("b", { text: t("ups") }), " " + m]), e ? h("button", { type: "button", class: "linkbtn cia-lk", id: "cia-coperr", text: t("copErr"), onclick: function () { copia(e); } }) : null]),
      e ? h("details", { class: "cia-esto", open: "" }, [h("summary", { text: t("esto") }), h("span", { class: "cia-mono", text: e })]) : null])); ala(P2.al);
  }
  function acepta() {
    var x = S.lee.ok; S.dec = { textos: {}, fotos: {}, sinLetras: {}, prudente: x.rev.codigoOtro }; if (x.rev.codigoOtro) { x.rev = C.revisar(x.p, x.arre, x.inv, S.aj, S.dec); }
    if (S.corr && S.antes) { S.dec.textos = S.antes.dec.textos; S.dif = C.comparar(S.antes.res.arre.lim, x.arre.lim, S.antes.pedidos, x.inv); S.difHecho = []; } else { S.antes = null; S.dif = null; }
    S.res = x; S.corr = false; S.txt = ""; S.trozos = []; S.cambiado = false;
  }

  var corregible = { sin_enunciado: 1, sin_correcta: 1, todas_correctas: 1, sin_explicacion: 1, pocas: 1, sobran: 1, huecos: 1, pareja: 1, lados: 1, desliza_lado: 1, un_lado: 1, lado_largo: 1, sin_consecuencia: 1, concurso_pocas: 1, concurso_n: 1, concurso_mal: 1, rosco: 1, rosco_falta: 1, test_pocas: 1, pre_pocas: 1, claves: 1, sin_colocar: 1, sin_alt: 1, sin_recoger: 1, sin_leer: 1, cortados: 1 };
  function sitio(r, tit) {
    if (r.b === "test") { return r.n ? t("test", { n: r.n }) : t("testB"); } if (r.b === "pre") { return r.n ? t("pre", { n: r.n }) : t("preB"); } if (r.b === "portada") { return t("portada"); }
    var jg = { rosco: 1, concurso: 1, desliza: 1, decision: 1 }[r.tipo], x = jg ? t(r.tipo) : t("dia", { n: r.n }), q = r.titulo;
    return x + (tit && q ? " (" + Q(q) + ")" : "");
  }
  function sitioArt(r) { var p = { n: r.n }; if (r.b === "test" || r.b === "pre") { return t("l_" + r.b, p); } if (r.b === "portada") { return t("l_portada"); } return t({ rosco: 1, concurso: 1, desliza: 1, decision: 1 }[r.tipo] ? "l_" + r.tipo : "l_dia", p); }
  function rotulo(a) { return a.ref ? sitio(a.ref) + ", " + motivo(a) : a.c === "claves" ? t("claves", { ks: a.p.ks.join(", ") }) : a.c === "sin_alt" ? t("sinAlt", a.p) : a.c === "sin_recoger" || a.c === "sin_leer" ? faltaT(a).replace(/\.$/, "") : t(a.c === "cortados" ? "noEnt" : "sinC", { n: a.p.ks.length }); }
  function avisosDe(R, prev) { var k = prev.rec.cortados; return R.rev.avisos.concat(k.length ? [{ c: "cortados", ref: null, p: { ks: k } }] : []); }
  function pedibles(R, dec) { return avisosDe(R, C.construir(R.p, R.arre, R.inv, S.aj, dec, { banco: {} })).filter(function (a) { return lineas([a], dec).length; }); }
  function motivo(a) { var p = Object.assign({}, a.p); if (p.ns) { p.ns = p.ns.join(", "); } if (p.letras && a.c === "rosco_falta") { p.ls = p.letras.join(", "); } return t("a_" + a.c, p); }
  function letraD(l) { return t(l.fuera ? "roscoF" : l.repetida ? "roscoR" : "roscoD", l); }
  function lineas(av, dec) {
    dec = dec || S.dec; var o = [], varios = av.filter(function (a) { return a.c === "rosco"; }).length > 1; av.forEach(function (a) {
      if (!corregible[a.c] || (a.c === "rosco" && dec.sinLetras[C.refk(a.ref)]) || (a.c === "sin_colocar" && a.p.dicho)) { return; }
      var kk = a.p.ks && a.p.ks.join(", ");
      if (a.c === "rosco") { a.p.letras.forEach(function (l) { o.push(t("rosco") + (varios ? " (" + t("dia", { n: a.ref.n }) + ")" : "") + ", " + t("letra") + " " + letraD(l)); }); }
      else if (a.c === "claves") { o.push(t("mClaves", { ks: kk })); } else if (a.c === "sin_colocar") { o.push(t("mSinC", { ks: kk })); } else if (a.c === "sin_alt") { o.push(t("mSinAlt")); } else if (a.c === "cortados") { o.push(t("mCort", { ks: kk })); } else if (a.c === "sin_recoger") { o.push(t("mNoRec", a.p)); } else if (a.c === "sin_leer") { o.push(t("mNoTx", { l: a.p.l.slice(0, 12).map(function (x) { return Q(corta(x, 80)); }).join(", ") })); }
      else { o.push(sitio(a.ref, true) + (a.ref.tipo && { rosco: 1, concurso: 1, desliza: 1, decision: 1 }[a.ref.tipo] && a.ref.b === "dia" ? " [" + t("dia", { n: a.ref.n }) + "]" : "") + DP + motivo(a) + "."); }
    }); return o;
  }
  function fila(o) {
    return h("li", { class: o.warn ? "w" : null, id: o.id }, [ic(o.ic || (o.warn ? "aviso" : o.ok ? "ok" : "info"), 20, "cia-i" + (o.ok ? " v" : o.warn ? " a" : "")), h("span", { class: "cia-gr" }, [o.b ? h("b", { text: o.b }) : null, o.t ? h("span", { class: o.mu ? "cia-mu" : null, text: (o.b ? " " : "") + o.t }) : null].concat(o.sub || []))].concat(o.bot || []));
  }
  function dif(a, b) { return [["del", "antesL", a], ["ins", "ahoraL", b]].filter(function (x) { return x[2]; }).map(function (x) { return h(x[0], {}, [h("span", { class: "visually-hidden", text: t(x[1]) }), h("span", { translate: "no", text: x[2] })]); }); }
  function repinta(id) { var y = D.body.scrollTop; D.body.textContent = ""; D.foot.textContent = ""; paso3(); D.body.scrollTop = y; var f = id && document.getElementById(id); if (f) { f.focus({ preventScroll: true }); } }
  function reevalua() { var o = S.res; o.rev = C.revisar(o.p, o.arre, o.inv, S.aj, S.dec); }
  function paso3() {
    var R = S.res, rev = R.rev, aj = S.aj, dec = S.dec, mant = aj.textos !== "mejorar", prev = C.construir(R.p, R.arre, R.inv, aj, dec, { banco: {} }), avs = avisosDe(R, prev), cortados = prev.rec.cortados, filas = [], ul = h("ul", { class: "cia-ck" });
    function add(o) { filas.push(o); ul.appendChild(fila(o)); }
    var cab = h("div", { class: "cia-cab" }, [h("h3", { class: "cia-t", tabindex: "-1", "data-foco": "1", text: t("cambia") }), mant ? null : h("span", { class: "cia-sm cia-mu" }, [t("mis") + " ", h("b", { text: t("tmej") })])]);
    if (S.cambiado) { add({ id: "cia-cambio", warn: 1, b: t("cursoCambia"), t: t("cursoCambiaT") }); }
    var nop = 0;
    if (S.antes && S.dif) {
      S.antes.pedidos.forEach(function (a) {
        var sg = function (c) { return avs.filter(function (b) { return b.c === a.c && C.refk(b.ref) === C.refk(a.ref); })[c || 0]; }, s = sg();
        if (a.c === "rosco") { a.p.letras.forEach(function (l) { var m = s && s.p.letras.some(function (z) { return z.l === l.l; }); add({ ok: !m, warn: m, b: t("rosco") + ", " + t("letra") + " " + l.l + DP.trimEnd(), t: t(m ? "sigue" : "corrOk") }); }); return; }
        add({ ok: !s, warn: !!s, b: rotulo(a) + DP.trimEnd(), t: t(s ? "sigue" : "corrOk") });
      });
      S.dif.forEach(function (d, i) {
        var he = S.difHecho.indexOf(d) >= 0, q = d.q ? t("l_" + d.q) : sitioArt(d.ref); if (!he) { nop++; }
        add({ id: "cia-dif" + i, ok: he, warn: !he, b: t({ cambia: "noPed", quitada: "noPedQ", nueva: "noPedN", curso: "noPed", mueve: "noPedM" }[d.c], { d: q }), sub: he ? [h("span", { class: "cia-l cia-mu", text: t("antOk") })] : [h("span", { class: "cia-l" }, dif(corta(d.antes, 200), corta(d.ahora, 200)))],
          bot: he ? [] : [btn(t("ant"), { id: "cia-ant" + i, on: function () { C.restaurar(R.arre.lim, S.antes.res.arre.lim, d); S.difHecho.push(d); reevalua(); repinta("cia-dif" + i); di(t("antOk")); } })] });
      });
    }
    var int = rev.intactos(dec) - cortados.length, todosT = int === rev.total;
    if (rev.total && mant) { add({ id: "cia-textos", ok: todosT, warn: false, b: todosT ? t("okTx", { a: int, n: rev.total }) : t("okTxNo", { a: int, n: rev.total }) }); if (todosT) { filas.pop(); } }
    if (mant && rev.cambios.length) {
      add({ warn: 1, id: "cia-rees", b: t("rees", { n: rev.cambios.length }), sub: rev.cambios.map(function (c) { var ia = C.usaIA(c.k, aj, dec); return h("span", { class: "cia-cam" }, [h("span", { class: "cia-gr" }, [h("span", { class: "cia-l" }, [c.k + DP].concat(dif(corta(c.orig, 400), corta(c.ia, 400)))), h("span", { class: "cia-l cia-mu", text: c.enImg || c.enImagen ? t("enImg") : t(ia ? "suyo" : "tuyo") })]), c.enImagen ? null : conmuta(c, ia)]); }) });
    }
    var pre = S.antes ? S.antes.pedidos : [];
    function yaDicho(a) { return pre.some(function (b) { return b.c === a.c && C.refk(b.ref) === C.refk(a.ref); }) && a.c !== "rosco"; }
    if (cortados.length) { add({ warn: 1, id: "cia-cort", b: t("noEnt", { n: cortados.length }), sub: cortados.slice(0, 12).map(function (z) { return h("span", { class: "cia-l", text: z + DP + Q(corta(R.inv.by[z].texto, 140)) }); }) }); }
    var ex = rev.avisos.filter(function (a) { return a.c === "sin_explicacion"; });
    rev.avisos.forEach(function (a) {
      if (a.c === "sin_explicacion" || yaDicho(a)) { return; }
      if (a.c === "rosco") {
        var k = C.refk(a.ref), q = dec.sinLetras[k], n = a.p.letras.length;
        add({ id: "cia-rosco", warn: !q, ok: q, b: q ? t("quitadas", { n: n }) : t("roscoN", { n: n }), sub: q ? [] : a.p.letras.map(function (l) { return h("span", { class: "cia-l", text: letraD(l) }); }).concat([h("button", { type: "button", class: "linkbtn cia-lk", id: "cia-pide1", text: t("pide1"), onclick: function () { var s = $("cia-pide"); if (s) { s.scrollIntoView({ block: "center" }); $("cia-copmsg").focus(); } } })]),
          bot: [btn(q ? t("dejarL") : t(n === 1 ? "quitaL1" : "quitaL"), { id: "cia-quita", on: function () { if (q) { delete dec.sinLetras[k]; } else { dec.sinLetras[k] = true; } repinta("cia-quita"); } })] });
      } else if (a.c === "quitada") { add({ warn: 1, b: t({ tipo: "quitTipo", vacia: "quitVacia", dentro: "quitDentro" }[a.p.c]) }); }
      else if (a.c === "claves") { add({ warn: 1, b: t("claves", { ks: a.p.ks.join(", ") }) }); }
      else if (a.c === "sin_colocar") { add({ warn: 1, id: "cia-sinc", b: t("sinC", { n: a.p.ks.length }), sub: a.p.ks.slice(0, 12).map(function (z) { return h("span", { class: "cia-l", text: z + DP + Q(corta(R.inv.by[z].texto, 140)) }); }) }); }
      else if (a.c === "sin_alt") { add({ warn: 1, b: t("sinAlt", a.p) }); }
      else if (a.c === "sin_recoger") { add({ warn: 1, id: "cia-norec", b: t("noRec", a.p) }); }
      else if (a.c === "sin_leer") { add({ warn: 1, id: "cia-notx", b: t("noTx", a.p), sub: a.p.l.slice(0, 6).map(function (z) { return h("span", { class: "cia-l", text: Q(corta(z, 140)) }); }) }); }
      else if (a.c === "duda_rep") { add({ warn: 1, id: "cia-duda", b: t("dudaRep") }); }
      else if (a.c === "copia") { add({ warn: 1, id: "cia-copia-tx", b: t("copia", a.p), sub: a.p.l.slice(0, 6).map(function (z) { return h("span", { class: "cia-l" }, [z.k + DP].concat(dif(corta(z.a, 300), corta(z.b, 300)))); }) }); }
      else if (a.c === "dur_portada") { add({ ic: "reloj", id: "cia-durp", b: t("durQ", a.p), t: t("igual") }); }
      else { add({ warn: 1, b: sitio(a.ref) + DP + motivo(a), bot: a.ref.n ? [revisarB(a.ref)] : [] }); }
    });
    if (ex.length) { add({ warn: 1, b: t("explN", { n: ex.length }), bot: [revisarB(ex[0].ref)] }); }
    if (rev.disenoIgnorado) { add({ id: "cia-dis", b: t("disIg") }); } if (rev.nuevosFuera) { add({ b: t("nuevF", { n: rev.nuevosFuera }) }); }
    var he = Object.keys(rev.hecho), NOM = { tipo: "cTipo", modo: "cModo", enunciado: "cEnun", correcta: "cCorr", contiene: "cCont", alt: "cAlt" };
    if (he.length) { add({ id: "cia-compl", ok: 1, b: t("compl"), t: t("complN", { n: he.reduce(function (s, k) { return s + rev.hecho[k]; }, 0), l: he.map(function (k) { return t(NOM[k]); }).join(", ") }) + " " + t("arre") }); }
    if (rev.izado) { add({ id: "cia-izado", ok: 1, b: t("compl"), t: t("izado") + " " + t("arre") }); } if (prev.rec.aTexto) { add({ id: "cia-atexto", b: t("aTxt", { n: prev.rec.aTexto }) }); }
    if (rev.enlaces) { add({ ok: 1, b: t("compl"), t: t("enl", { n: rev.enlaces }) }); } var rcs = prev.rec.recortes + rev.largos; if (rcs) { add({ warn: 1, b: t("reco", { n: rcs }) }); }
    var imF = rev.imagenesFuera.concat(prev.rec.imagenesFuera.filter(function (c) { return rev.imagenesFuera.indexOf(c) < 0; }));
    if (imF.length) { add({ ic: "img", id: "cia-imf", b: t("imF", { n: imF.length }) + DP.trimEnd(), t: imF.map(function (c) { var y = R.inv.imagenes.filter(function (z) { return z.c === c; })[0]; return y.alt ? Q(corta(y.alt, 60)) : t("dia", { n: y.si + 1 }); }).join(", "), mu: 1 }); }
    var pq = prev.rec.pierde; if (pq.n) { add({ warn: 1, id: "cia-pierde", b: t("pierde"), t: [["animaciones", "plAn"], ["fondos", "plFo"], ["formato", "plFm"], ["nombres", "plNo"], ["ver", "plVe"]].reduce(function (l, x) { if (pq[x[0]]) { l.push(t(x[1], { n: pq[x[0]] })); } return l; }, pq.enlaces.length ? [t("plEn", { n: pq.enlaces.length })] : []).join(", ") + ".", sub: pq.enlaces.slice(0, 6).map(function (e) { return h("span", { class: "cia-l cia-mu", translate: "no", text: (e.t && e.t !== e.u ? Q(corta(e.t, 60)) + " · " : "") + corta(e.u, 90) }); }) }); }
    if (rev.omitidos.length) { add({ id: "cia-omi", b: t("omi", { n: rev.omitidos.length }) }); }
    if (rev.duracion) { add({ ic: "reloj", id: "cia-dur", b: t(rev.duracion.c, { m: rev.duracion.min, n: rev.duracion.n }), t: t("igual") }); }
    if (rev.remapa && (!S.cambiado || rev.viejas)) { add({ id: "cia-remap", b: t("remap", { n: rev.remapa }), t: rev.viejas ? t("viejas", { n: rev.viejas }) : null }); } else if (!rev.remapa && (rev.codigoOtro || R.otroCod)) { add({ warn: 1, id: "cia-otro", b: t("otroC") }); } else if (rev.sinCodigo || R.sinCod) { add({ warn: 1, id: "cia-sincod", b: t("sinCod") }); }
    if (rev.huecos.length) { add({ ic: "img", id: "cia-hue", b: t("hue", { n: rev.huecos.length }), t: t("hueB"), mu: 1, sub: S.fotos ? [fotos(rev)] : [], bot: S.fotos ? [] : [btn(t("prop"), { id: "cia-prop", on: function () { CS.Banco.loadCat().then(function (cat) { S.fotos = {}; rev.huecos.forEach(function (g) { S.fotos[g.id] = C.propone(g.buscar + " " + g.alt, cat, 4); }); repinta("cia-hue"); var i = D.body.querySelector("#cia-hue input"); if (i) { i.focus(); } }); } })] }); }
    if (!filas.length) {
      D.body.appendChild(h("div", { class: "cia-bien", id: "cia-bien" }, [h("span", { class: "ez ez-celebrando cia-ez-ok", "aria-hidden": "true" }), h("h3", { class: "cia-t", tabindex: "-1", "data-foco": "1", text: t("encaja") })]));
      D.body.appendChild(h("div", { class: "cia-ok", role: "status" }, [ic("ok", 20, "cia-i"), h("span", {}, [rev.total && mant ? h("b", { text: t("okTx", { a: int, n: rev.total }) }) : null, (rev.total && mant ? " · " : "") + t("diseno") + DP + (aj.diseno === "redisenar" ? estilo(R.arre.lim) || t("dred") : t("dmant"))])]));
      cab.firstChild.removeAttribute("data-foco"); cab.firstChild.className = "cia-t";
    }
    D.body.appendChild(cab);
    if (filas.length) { D.body.appendChild(h("section", { class: "cia-sec", "aria-labelledby": "cia-rv" }, [h("h4", { id: "cia-rv", text: t(S.antes ? "revC" : "rev") }), ul])); }
    if (!mant && rev.cambios.length) {
      D.body.appendChild(h("section", { class: "cia-sec", id: "cia-mejoras", "aria-labelledby": "cia-mj" }, [h("h4", { id: "cia-mj", text: t("camb", { n: rev.cambios.length }) }), h("ul", { class: "cia-ck" }, rev.cambios.map(function (c) { var ia = C.usaIA(c.k, aj, dec) && !c.enImagen; return h("li", { class: ia ? null : "no" }, [h("span", { class: "cia-gr cia-col" }, [h("span", { class: "cia-sm cia-mu" }, [h("b", { text: c.k }), (c.ref.b === "dia" && c.ref.n ? " · " + t("dia", { n: c.ref.n }) : c.ref.b === "portada" && c.ref.n === 0 ? " · " + t("portada") : ""), c.legal ? " · " : null, c.legal ? h("b", { class: "cia-a", text: t("legal") }) : null])].concat(dif(c.orig, c.ia), c.enImagen ? [h("span", { class: "cia-l cia-mu", text: t("enImg") })] : ia ? [] : [h("span", { class: "cia-l cia-mu", text: t("tuyo") })])), c.enImagen ? null : conmuta(c, ia)]); }))]));
    }
    if (rev.dudas.length || rev.sinUsar.length) { D.body.appendChild(h("figure", { class: "cia-com", id: "cia-com" }, [h("figcaption", { text: t("coment") }), h("ul", {}, rev.dudas.map(function (d) { return h("li", { text: Q(d) }); }).concat(rev.sinUsar.length ? [h("li", { text: t("sinU", { t: rev.sinUsar.map(function (k) { return k + " (" + Q(corta(R.inv.by[k].texto, 60)) + ")"; }).join(", ") }) })] : []))])); }
    var gs = grupos(prev, R); D.body.appendChild(h("p", { class: "cia-sm cia-mu", text: gs.length ? t("abre") : t("nada") }));
    D.body.appendChild(h("ul", { class: "cia-gs" }, gs.map(function (g) { return h("li", {}, [g.hijos.length ? h("details", { class: "cia-g" }, [h("summary", {}, cabG(g)), h("div", { class: "cia-gb" }, g.hijos)]) : h("div", { class: "cia-g cia-g0" }, cabG(g))]); })));
    var nq = prev.nuevas.filter(function (x) { return x.ref.tipo === "pregunta"; }).length, hayR = prev.nuevas.some(function (x) { return x.ref.tipo === "rosco"; }), tc = rev.cambios.filter(function (c) { return C.usaIA(c.k, aj, dec) && !c.enImagen; }).length, ch = [];
    if (nq) { ch.push(t("c1", { n: nq }), t("c2")); } if (hayR) { ch.push(t("c3")); } if (rev.bancos.length || rev.huecos.length) { ch.push(t("c4")); } if (tc) { ch.push(t("c5", { n: tc })); } if (rev.dudas.length) { ch.push(t("c6")); }
    if (ch.length) { D.body.appendChild(h("fieldset", { class: "cia-antes", id: "cia-antes" }, [h("legend", { text: t("antes") }), h("ul", {}, ch.map(function (x) { return h("li", {}, [h("label", {}, [h("input", { type: "checkbox" }), x])]); }))])); }
    var ls = lineas(avs);
    if (ls.length) {
      var msg = t("msg0") + "\n" + ls.map(function (l, i) { return (i + 1) + ". " + l; }).join("\n") + "\n" + t("msg9");
      D.body.appendChild(h("section", { class: "cia-pide", id: "cia-pide", "aria-labelledby": "cia-pd" }, [h("h4", { id: "cia-pd", text: t("pide") }), h("p", { class: "cia-mono cia-msg", id: "cia-msg", text: msg }),
        h("div", { class: "cia-fila" }, [btn(t("cop"), { pri: 1, ic: "copia", id: "cia-copmsg", desc: "cia-msg", on: function () { copia(msg); } }), btn(t("pegaC"), { id: "cia-pegac", on: function () { S.antes = { res: R, dec: dec, pedidos: avs.filter(function (a) { return lineas([a]).length; }) }; S.corr = true; S.txt = ""; S.trozos = []; ve(2); } })]), h("p", { class: "cia-sm cia-mu", text: t("pideN") })]));
    }
    D.foot.appendChild(btn(t("atras"), { id: "cia-atras", cls: "cia-izq", on: function () { S.antes = null; S.dif = null; S.fotos = null; ve(2); } })); D.foot.appendChild(btn(t("cancelar"), { id: "cia-cancel", on: cierra }));
    D.foot.appendChild(btn(t("aplicar"), { pri: 1, id: "cia-aplica", dis: !gs.some(function (g) { return g.s !== "="; }) && !tc, on: aplica }));
  }
  function conmuta(c, ia) { return btn(t(ia ? "consO" : "usaIA"), { id: "cia-tx-" + c.k, label: t(ia ? "consO" : "usaIA") + DP + c.k, on: function () { S.dec.textos[c.k] = ia ? "orig" : "ia"; repinta("cia-tx-" + c.k); di(c.k + DP + t(ia ? "tuyo" : "suyo")); } }); }
  function revisarB(ref) { return btn(t("revisarB"), { label: t("revisarB") + DP + sitio(ref), on: function () { var e = document.getElementById("cia-pz-" + C.refk(ref)); if (!e) { return; } var d = e.closest("details"); if (d) { d.open = true; } e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true }); } }); }
  function fotos(rev) {
    return h("span", { class: "cia-fotos" }, rev.huecos.map(function (g) {
      var l = S.fotos[g.id] || []; if (!l.length) { return h("span", { class: "cia-l" }, [Q(corta(g.buscar, 80)) + ". ", h("span", { class: "cia-mu", text: t("sinP") })]); }
      function op(id, cont) { var r = h("input", { type: "radio", name: "cia-f-" + g.id, value: id }); r.checked = (S.dec.fotos[g.id] || "") === id; r.addEventListener("change", function () { if (id) { S.dec.fotos[g.id] = id; } else { delete S.dec.fotos[g.id]; } }); return h("label", { class: "cia-f" + (id ? "" : " cia-f0") }, [r].concat(cont)); }
      return h("fieldset", { class: "cia-ff" }, [h("legend", { text: t("eleg", { q: corta(g.buscar, 80) }) }), h("span", { class: "cia-fl" }, l.map(function (f) { return op(f.id, [h("img", { src: CS.Banco.photoMini(f.id), alt: CS.Banco.txt(f.n, CS.uiLang()), loading: "lazy", width: "120", height: "80" })]); }).concat([op("", [t("dejar")])]))]);
    }));
  }
  function estilo(lim) { var m = lim.curso.tema; if (!m) { return ""; } var n = function (l, id) { var y = l.filter(function (x) { return x.id === id; })[0]; return y && y.name; }, tr = function (x) { return x && window.CuriI18n && window.CuriI18n.t ? window.CuriI18n.t(x) : x; }; return [n(CS.THEME_COMBOS, m.colores), n(CS.THEME_TYPES, m.letra), n(CS.THEME_CORNERS, m.esquinas), m.fondo && n(CS.FONDOS, m.fondo)].filter(Boolean).map(tr).join(" · "); }
  function cabG(g) { return [h("span", { class: "cia-sig" + (g.s === "=" ? " ig" : ""), "aria-hidden": "true", text: g.s }), h("b", { text: g.t }), g.mu ? h("span", { class: "cia-mu", text: g.mu }) : null, g.ia ? h("span", { class: "cia-pil", text: t("nuevo") }) : null]; }
  function grupos(prev, R) {
    var inv = R.inv, q = prev.proyecto, T = function (v) { var k = v && typeof v === "object" ? v.k || v.de : null; return k ? (v.n && C.usaIA(k, S.aj, S.dec) ? v.n : inv.by[k].texto) : v || ""; }, out = [];
    function antesDe(id) { var i = q.slides.findIndex(function (s) { return s.id === id; }) - 1; while (i >= 0 && typeof q.slides[i].br === "number") { i--; } if (i < 0) { return t("alPr"); } var s = q.slides[i], n = s.type === "cover" ? q.title : CS.slideName(s, i); return CS.slideName.author || s.type === "cover" ? t("tras", { t: corta(n, 60) }) : t("tras", { t: t("dia", { n: i + 1 }) }); }
    function tarj(x, donde) {
      var o = x.o, li = [], u = function (a) { return h("ul", {}, a.map(function (z) { return h("li", {}, Array.isArray(z) ? z : [String(z)]); })); };
      function ok(tx, si, w) { return si ? [tx + " ", h("b", { class: "cia-v", text: t(w || "correcta") })] : tx; }
      if (o.opciones) { li.push(u(o.opciones.map(function (c) { return ok(T(c.texto), c.correcta || c.buena, c.buena ? "buena" : "correcta").concat ? ok(T(c.texto), c.correcta || c.buena, c.buena ? "buena" : "correcta") : T(c.texto); }))); }
      if (o.modo === "vf" && o.correcta !== null) { li.push(u([ok(t("vf1"), o.correcta), ok(t("vf0"), !o.correcta)])); }
      if (o.texto) { li.push(h("p", { text: T(o.texto) })); } if (o.elementos) { li.push(h("ol", {}, o.elementos.map(function (z) { return h("li", { text: T(z) }); }))); } if (o.parejas) { li.push(u(o.parejas.map(function (c) { return T(c.a) + " ↔ " + T(c.b); }))); }
      if (o.parrafos || o.lista) { (o.parrafos || []).forEach(function (z) { li.push(h("p", { text: T(z) })); }); if (o.lista && o.lista.length) { li.push(u(o.lista.map(T))); } }
      if (o.tarjetas) { li.push(u(o.tarjetas.map(function (c) { return T(c.a) + " → " + T(c.r); }))); } if (o.items) { li.push(u(o.items.map(function (c) { return [T(c.titulo), T(c.texto)].filter(Boolean).join(DP); }))); }
      if (o.letras) { li.push(u(o.letras.filter(function (c) { return !c.fuera && !c.repetida && !(S.dec.sinLetras[C.refk(x.ref)] && C.letraMal(c)); }).map(function (c) { return c.l + " · " + c.a + DP + T(c.d); }))); }
      if (o.preguntas) { li.push(h("ol", {}, o.preguntas.map(function (c) { return h("li", {}, [T(c.q) + " ", h("b", { class: "cia-v", text: c.k >= 0 && c.o[c.k] ? T(c.o[c.k]) : "" })]); }))); } if (o.frases) { li.push(u(o.frases.map(function (c) { return T(c.t) + " → " + (o.lados[c.s] || "?"); }))); }
      if (o.sub || o.kick) { li.push(h("p", { text: [T(o.kick), T(o.sub)].filter(Boolean).join(" · ") })); }
      if (o.bien || o.mal) { li.push(h("p", { class: "cia-mu", text: "✓ " + T(o.bien) })); li.push(h("p", { class: "cia-mu", text: "✗ " + T(o.mal) })); }
      return h("div", { class: "cia-pz", id: "cia-pz-" + C.refk(x.ref), tabindex: "-1", translate: "no" }, [donde === false ? null : h("span", { class: "cia-mu", text: antesDe(x.ids[0]) }), h("b", { class: "cia-pt", text: T(o.titulo || o.enunciado) || sitio(x.ref) })].concat(li));
    }
    var nv = prev.nuevas, CN = { contenido: 1, tarjetas: 1, pasos: 1, infografia: 1, portada: 1 }, f = function (fn) { return nv.filter(fn); };
    var reh = f(function (x) { return CN[x.ref.tipo] && x.sus; }), dia = f(function (x) { return CN[x.ref.tipo] && !x.sus; });
    if (reh.length) { out.push({ s: "~", t: t("gReh", { n: reh.length }), mu: t("tuyos"), hijos: reh.map(function (x) { return tarj(x); }) }); }
    if (dia.length) { out.push({ s: "+", t: t("gDia", { n: dia.length }), ia: true, hijos: dia.map(function (x) { return tarj(x); }) }); }
    var es = S.aj.diseno === "redisenar" ? estilo(R.arre.lim) : ""; if (es) { out.push({ s: "~", t: t("gEst", { t: es }), hijos: [] }); }
    var bn = R.rev.bancos.concat(Object.keys(S.dec.fotos).map(function (k) { return S.dec.fotos[k]; })).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (bn.length) { out.push({ s: "+", t: t("gImg", { n: bn.length }), hijos: [h("ul", { class: "cia-minis" }, bn.map(function (b) { var ph = CS.Banco.photo(b); return h("li", {}, [h("img", { src: CS.Banco.photoMini(b), alt: "", loading: "lazy", width: "96", height: "64" }), h("span", { text: ph ? CS.Banco.txt(ph.n, CS.uiLang()) : b })]); }))] }); }
    var pq = f(function (x) { return x.ref.tipo === "pregunta" && x.ref.b === "dia"; }); if (pq.length) { out.push({ s: "+", t: t("gPre", { n: pq.length }), ia: true, hijos: pq.map(function (x) { return tarj(x); }) }); }
    [["decision", "gDecision"], ["rosco", "gRosco"], ["concurso", "gConcurso"], ["desliza", "gDesliza"]].forEach(function (g) { var l = f(function (x) { return x.ref.tipo === g[0]; }); if (l.length) { var r = g[0] === "rosco" && l.length === 1 && q.slides.filter(function (s) { return s.id === l[0].ids[0]; })[0]; out.push({ s: "+", t: t(g[1], { n: l.length }), mu: r ? t("letras", { n: r.items.length }) : null, ia: true, hijos: l.map(function (x) { return tarj(x); }) }); } });
    var pr = f(function (x) { return x.ref.b === "pre"; }), te = f(function (x) { return x.ref.b === "test"; });
    if (pr.length) { out.push({ s: "+", t: t("gPret", { n: pr.length }), mu: t("nota80", { n: q.pretestPct }), ia: true, hijos: pr.map(function (x) { return tarj(x, false); }) }); }
    if (te.length) { var ya = CS.Quiz.on(R.p); out.push({ s: "+", t: t(ya ? "gTestM" : "gTest", { n: te.length }), mu: ya ? null : t("nota80", { n: q.passScore }), ia: true, hijos: te.map(function (x) { return tarj(x, false); }) }); }
    var qd = R.p.slides.filter(function (s) { return s.type !== "result" && q.slides.some(function (z) { return z.id === s.id; }); }); if (qd.length) { out.push({ s: "=", t: t("gQued", { n: qd.length }), hijos: [] }); }
    return out;
  }

  function otraVez() { pinta(true); di(t("cursoCambia") + " " + t("cursoCambiaT")); }
  async function aplica() {
    var b = $("cia-aplica"); if (!b || b.disabled) { return; } if (refresca()) { otraVez(); return; } var R = S.res; b.disabled = true; b.textContent = t("aplicando"); di(t("aplicando"));
    var ses = E.session, m = await C.cargaFotos(C.fotosDe(R.arre, R.inv, S.aj, S.dec, R.p)); if (E.session !== ses || !E.project) { return; } if (refresca()) { otraVez(); return; }
    var r = C.construir(R.p, R.arre, R.inv, S.aj, S.dec, { banco: m }), ids = [].concat.apply([], r.nuevas.map(function (x) { return x.ids; })), q = r.proyecto, at = q.slides.findIndex(function (s) { return ids.indexOf(s.id) >= 0; });
    try { await CS.loadThemeFonts(q.theme); } catch (e) {  }
    marca = { ses: ses, ids: Object.create(null) }; ids.forEach(function (i) { marca.ids[i] = 1; });
    D.mudo = true; cierra(); S = null; CS.History.replace(q, Math.max(0, at));
    var th = document.querySelector("#thumbs [aria-current=true]"); if (th) { try { th.focus(); } catch (e) {  } }
    aviso(r.rec.faltanFotos.length ? t("faltaF", { n: r.rec.faltanFotos.length }) : "");
  }
  var ta = null, tt = 0;
  function quita() { clearTimeout(tt); if (ta) { ta.remove(); ta = null; } }
  function aviso(extra) {
    quita(); ta = h("div", { class: "cia-toast notr", id: "cia-toast" }, [h("span", { role: "status", id: "cia-toast-t" }), btn(t("deshacer"), { id: "cia-deshacer", on: function () { quita(); CS.History.undo(); var u = document.querySelector("#thumbs [aria-current=true]") || $("btn-ia"); if (u) { u.focus(); } } })]); document.body.appendChild(ta);
    setTimeout(function () { if (ta) { ta.firstChild.textContent = t("aplicado") + (extra ? ". " + extra : ""); } }, 60);
    var arma = function () { clearTimeout(tt); tt = setTimeout(function () { if (ta && (ta.contains(document.activeElement) || ta.matches(":hover"))) { arma(); } else { quita(); } }, 12000); }; arma();
  }
  var marca = null, prevT = E.afterThumbs;
  E.afterThumbs = function () {
    if (prevT) { prevT.apply(this, arguments); } if (!marca || marca.ses !== E.session || !E.project) { return; }
    Array.prototype.forEach.call($("thumbs").children, function (li, i) { var s = E.project.slides[i], b = li.querySelector(".thumb"); if (!s || !b || !marca.ids[s.id] || li.querySelector(".cia-nueva")) { return; } var pz = b.querySelector(".pz-n"), m = pz || b.querySelector(".tname") || b; m.insertBefore(h("span", { class: "cia-nueva notr" + (pz ? " pzn" : ""), "aria-hidden": "true", text: t("nuevaB") }), pz ? null : m.firstChild); b.setAttribute("aria-label", (b.getAttribute("aria-label") || "") + ". " + CS.au(t("nuevaB"))); });
  };
  var sl0 = E.onSlide; E.onSlide = function () { if (sl0) { sl0.apply(this, arguments); } if (marca && E.project && marca.ses === E.session) { var s = E.project.slides[E.cur]; if (s && marca.ult && marca.ult !== s.id && marca.ids[marca.ult]) { delete marca.ids[marca.ult]; var x = document.querySelectorAll("#thumbs .cia-nueva"), me = marca.ult; x.forEach(function (n) { var li = n.closest("li"), k = Array.prototype.indexOf.call($("thumbs").children, li); if (E.project.slides[k] && E.project.slides[k].id === me) { n.remove(); } }); } marca.ult = s && s.id; } else { if (marca && marca.ses !== E.session) { marca = null; quita(); } } };
  if ($("btn-ia")) { $("btn-ia").addEventListener("click", C.abrir); }
})();
