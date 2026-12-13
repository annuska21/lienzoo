(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  var KEY = "lienzoo.nps", DAYS30 = 30 * 24 * 60 * 60 * 1000;
  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSeMX9pT223tk9PNpgbwXKlBCb9krscl2D-GqX-5xDScPp-O3A/viewform?usp=pp_url&entry.1644817511=";
  var card = null, shownThisPage = false;
  function get() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {  } }
  function due() {
    var v = get();
    if (v === "hecho") { return false; }
    var m = /^cerrado:(\d+)$/.exec(v);
    if (m && Date.now() - (+m[1]) < DAYS30) { return false; }
    return !shownThisPage;
  }
  function live(t) { var l = document.getElementById("nps-live"); if (l) { l.textContent = ""; setTimeout(function () { l.textContent = t; }, 40); } }
  function close(rated) {
    if (!card) { return; }
    var had = card.contains(document.activeElement);
    card.remove(); card = null;
    document.removeEventListener("keydown", onKey, true);
    if (!rated) { set("cerrado:" + Date.now()); }
    if (had) { var b = document.getElementById("exp-go") || document.getElementById("btn-export"); if (b && b.offsetParent) { b.focus(); } }
  }
  function onKey(e) {
    if (!card) { return; }
    if (e.key === "Escape" && card.contains(document.activeElement)) { e.preventDefault(); e.stopPropagation(); close(card.classList.contains("rated")); }
    else if (e.key === "F6" && !card.contains(document.activeElement) && card.getClientRects().length) { e.preventDefault(); var f = card.querySelector(".nps-n, .nps-link"); if (f) { f.focus(); } }
  }
  CS.Nps = {
    maybe: function (exportacion) {
      if (!due() || card || document.querySelector("dialog[open]:not(#dlg-export)")) { return false; }
      var cz = document.getElementById("cz");
      if (cz) { var ob = new MutationObserver(function () { if (!document.contains(cz)) { ob.disconnect(); setTimeout(function () { CS.Nps.maybe(exportacion); }, 400); } }); ob.observe(document.body, { childList: true }); return false; }
      shownThisPage = true;
      var x = h("button", { type: "button", class: "nps-x", "aria-label": "Cerrar la valoración" }, ["×"]);
      x.addEventListener("click", function () { close(card && card.classList.contains("rated")); });
      var scale = h("div", { class: "nps-scale", role: "group", "aria-labelledby": "nps-q" });
      for (var n = 0; n <= 10; n++) {
        (function (v) {
          var b = h("button", { type: "button", class: "nps-n", "aria-label": v === 0 ? "0, nada probable" : v === 10 ? "10, muy probable" : String(v), text: String(v) });
          b.addEventListener("click", function () { rate(v, exportacion); });
          scale.appendChild(b);
        })(n);
      }
      card = h("section", { class: "nps", id: "nps", "aria-labelledby": "nps-h" }, [
        h("h2", { id: "nps-h", class: "nps-h", text: "¿Nos ayudas a mejorar?" }),
        h("p", { id: "nps-q", class: "nps-q", text: "Del 0 al 10, ¿con qué probabilidad recomendarías esta herramienta a un compañero o compañera?" }),
        scale,
        h("p", { class: "nps-ends", id: "nps-ends", "aria-hidden": "true" }, [h("span", { text: "Nada probable" }), h("span", { text: "Muy probable" })]),
        x
      ]);
      var slot = document.getElementById("exp-after");
      if (slot) { slot.appendChild(card); } else { document.body.appendChild(card); card.classList.add("nps-float"); }
      document.addEventListener("keydown", onKey, true);
      live("Pregunta de valoración opcional en la pantalla Exportar: del 0 al 10, ¿recomendarías esta herramienta? Pulsa F6 para ir a ella.");
      return true;
    },
    close: function () { close(false); }
  };
  function rate(v, exportacion) {
    CS.track("nps_herramienta", { nota: v, exportacion: exportacion === "pdf" ? "pdf" : "scorm" });
    set("hecho");
    card.classList.add("rated");
    var x = card.querySelector(".nps-x");
    Array.prototype.slice.call(card.childNodes).forEach(function (c) { if (c !== x) { c.remove(); } });
    var a = h("a", { href: FORM + v, target: "_blank", rel: "noopener", class: "nps-link" }, ["¿Nos cuentas por qué? (opcional)", h("span", { class: "visually-hidden", text: " (se abre en una pestaña nueva)" })]);
    var t = h("p", { class: "nps-h", id: "nps-h", tabindex: "-1", text: "¡Gracias por tu valoración (" + v + ")!" });
    card.insertBefore(t, x); card.insertBefore(h("p", { class: "nps-q" }, [a]), x);
    t.focus();
  }
  if (!document.getElementById("nps-live")) { document.body.appendChild(h("p", { id: "nps-live", class: "visually-hidden", "aria-live": "polite" })); }
})();
