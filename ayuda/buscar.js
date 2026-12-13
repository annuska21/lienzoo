(function () {
  "use strict";
  var cab = document.querySelector("form.search");
  if (cab) {
    cab.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = cab.querySelector("input").value.trim();
      location.href = cab.getAttribute("action") + (v ? "#q=" + encodeURIComponent(v) : "");
    });
  }
  var tablas = document.querySelectorAll(".tabla");
  function tablasDesplazables() {
    for (var i = 0; i < tablas.length; i++) {
      var t = tablas[i], th = t.querySelector("th");
      if (t.scrollWidth > t.clientWidth + 1) {
        t.setAttribute("tabindex", "0"); t.setAttribute("role", "region");
        t.setAttribute("aria-label", (document.documentElement.lang === "en" ? "Table: " : "Tabla: ") + (th ? th.textContent.trim() : ""));
      } else { t.removeAttribute("tabindex"); t.removeAttribute("role"); t.removeAttribute("aria-label"); }
    }
  }
  if (tablas.length) { tablasDesplazables(); window.addEventListener("resize", tablasDesplazables); }
  var form = document.getElementById("busca-form"), input = document.getElementById("busca"), out = document.getElementById("resultados");
  if (!form) { return; }
  var VER = "7.0.0", motor = null, cargando = null, timer = null;
  var EN = document.documentElement.lang === "en";
  var ME = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "") || "./";
  var HL = (document.documentElement.lang || "es").slice(0, 2);
  var TXS = { en: { nada: function (q) { return "I have not found anything about «" + q + "» in the help. Try other words (for example «upload to Moodle», «add a video» or «change the colours») or look at the categories below."; }, siSigues: "If you still cannot find it, ", escribeme: "write to us", teAyudo: " and we will help you." },
    pt: { nada: function (q) { return "Não encontrei nada sobre “" + q + "” na ajuda. Tente outras palavras (por exemplo, “enviar para o Moodle”, “colocar um vídeo” ou “mudar as cores”) ou veja as categorias abaixo."; }, siSigues: "Se ainda não encontrar, ", escribeme: "escreva para nós", teAyudo: " e a gente ajuda você." },
    fr: { nada: function (q) { return "Je n’ai rien trouvé sur «\u00a0" + q + "\u00a0» dans l’aide. Essayez d’autres mots (par exemple «\u00a0importer dans Moodle\u00a0», «\u00a0ajouter une vidéo\u00a0» ou «\u00a0changer les couleurs\u00a0») ou consultez les catégories ci-dessous."; }, siSigues: "Si vous ne trouvez toujours pas, ", escribeme: "écrivez-nous", teAyudo: " et nous vous aiderons." },
    es: { nada: function (q) { return "No he encontrado nada sobre «" + q + "» en la ayuda. Prueba con otras palabras (por ejemplo, «subir a Moodle», «poner un vídeo» o «cambiar colores») o mira las categorías de abajo."; }, siSigues: "Si sigues sin encontrarlo, ", escribeme: "escríbenos", teAyudo: " y te ayudamos." } };
  var TX = TXS[HL] || TXS.es;
  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
  function cargar() {
    if (!cargando) {
      cargando = script(ME + "../lib/minisearch/minisearch.js?v=7.2.0").then(function () { return script("ayuda-datos.js?v=" + VER); })
        .then(function () { return script(ME + "motor-ayuda.js?v=" + VER); })
        .then(function () { motor = new window.CurioseaMotorAyuda(window.CURIOSEA_AYUDA); return motor; });
      cargando.catch(function () { cargando = null; });
    }
    return cargando;
  }
  function limpia(t) {
    return String(t == null ? "" : t).replace(/[\u0000-\u001f\u007f]+/g, " ")
      .replace(/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}.\-]+\.\p{L}{2,}/gu, "[correo]")
      .replace(/(^|[^\p{L}\p{N}])\+?\d(?:[\s.\-()]*\d){8,}(?![\p{L}\p{N}])/gu, "$1[teléfono]")
      .replace(/\s+/g, " ").trim().slice(0, 500);
  }
  function enviar(q, id) {
    try {
      var p = new URLSearchParams();
      p.set("pagina", "ayuda"); p.set("q", limpia(q)); p.set("a", String(id || "").replace(/#/g, "--").toLowerCase().slice(0, 60));
      var r = fetch(ME + "../api/preguntas.php", { method: "POST", credentials: "omit", keepalive: true, headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: p.toString() });
      if (r && r.catch) { r.catch(function () {}); }
    } catch (e) {  }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function url(e) { return e.art + "/" + (e.ancla ? "#" + e.ancla : ""); }
  function contacto(p, antes) {
    p.appendChild(document.createTextNode(antes));
    var a = el("a", null, TX.escribeme); a.href = window.CURIOSEA_AYUDA.asistente.contacto; p.appendChild(a);
    p.appendChild(document.createTextNode(TX.teAyudo));
  }
  function pinta(q, final, enviarla) {
    out.textContent = "";
    q = q.trim();
    if (!q || !motor) { return; }
    var r = motor.buscar(q);
    if (enviarla) { enviar(q, r.resultados && r.resultados[0] && r.resultados[0].entrada ? r.resultados[0].entrada.id : ""); }
    if (r.tipo === "nada" || r.tipo === "fuera") {
      if (!final) { return; }
      var box = el("div", "sin-res");
      box.appendChild(el("p", null, r.tipo === "fuera" ? r.mensaje : TX.nada(q)));
      var c = el("p"); contacto(c, TX.siSigues); box.appendChild(c);
      out.appendChild(box);
      return;
    }
    out.appendChild(el("h3", "vh", (EN ? "Results for «" : "Resultados para «") + q + "»"));
    var ul = el("ul", "res");
    r.resultados.forEach(function (x) {
      var e = x.entrada, art = motor.articulo(e.art), li = el("li"), a = el("a");
      a.href = url(e);
      a.appendChild(el("b", null, e.titulo));
      if (art && art.titulo !== e.titulo) { a.appendChild(el("small", null, art.titulo)); }
      a.appendChild(el("span", null, e.resumen));
      li.appendChild(a); ul.appendChild(li);
    });
    out.appendChild(ul);
  }
  input.addEventListener("focus", function () { cargar(); }, { once: true });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var q = input.value;
    cargar().then(function () { pinta(q, true, true); }).catch(function () { out.textContent = EN ? "The search could not be loaded. Reload the page." : "No se ha podido cargar el buscador. Recarga la página."; });
    try { history.replaceState(null, "", "#q=" + encodeURIComponent(q.trim())); } catch (e) {  }
  });
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { cargar().then(function () { pinta(input.value, false); }); }, 220); });
  function desdeDireccion() {
    var q = new URLSearchParams(location.hash.slice(1)).get("q") || new URLSearchParams(location.search).get("q");
    if (q) { input.value = q; cargar().then(function () { pinta(q, true); }); }
  }
  desdeDireccion();
  window.addEventListener("hashchange", desdeDireccion);
})();
