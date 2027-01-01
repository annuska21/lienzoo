(function () {
  "use strict";
  var data = null;
  try { data = window.parent !== window && window.parent.CS && window.parent.CS.App ? window.parent.CS.App.previewData : null; } catch (e) { data = null; }
  if (!data) {
    document.body.textContent = "Abre la vista previa desde el editor.";
    return;
  }
  window.CurioseaScorm.mountPreview(document, window, data);
  if (data.pvA11y) { var ab = document.getElementById("a11y"); if (ab && !document.body.classList.contains("a11y")) { ab.click(); } }
  var lg = data.lang, CS = window.parent.CS;
  function closePreview() { try { window.parent.CS.App.closePreview(); } catch (x) {  } }
  var exit = document.getElementById("exit");
  if (exit) { exit.hidden = true; exit.style.display = "none"; }
  var end = document.getElementById("endscreen");
  var card = end && end.querySelector(".endcard");
  if (card) {
    var msg = card.querySelector("p");
    if (msg) { msg.textContent = CS.ct("Es el final de la vista previa. No se ha registrado nada.", lg); }
    var row = document.createElement("div");
    row.className = "pv-actions";
    var back = document.createElement("button");
    back.type = "button"; back.className = "pv-back"; back.textContent = CS.ct("Volver al editor", lg);
    back.addEventListener("click", closePreview);
    var again = document.createElement("button");
    again.type = "button"; again.className = "pv-again"; again.textContent = CS.ct("Empezar de nuevo", lg);
    again.addEventListener("click", function () { window.location.reload(); });
    row.appendChild(back); row.appendChild(again);
    card.appendChild(row);
    var css = document.createElement("style");
    css.textContent = ".pv-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:16px}" +
      ".pv-actions button{font:inherit;font-size:15px;font-weight:600;border-radius:99px;padding:9px 18px;cursor:pointer;border:1px solid var(--accent)}" +
      ".pv-back{background:var(--accent);color:var(--on-accent)}.pv-again{background:#fff;color:var(--accent-text)}" +
      ".pv-actions button:focus-visible{outline:3px solid var(--accent-text);outline-offset:2px}";
    document.head.appendChild(css);
    end.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || end.hidden) { return; }
      var first = back, last = again, act = document.activeElement;
      if (e.shiftKey && (act === first || !end.contains(act) || act === end.querySelector("h2"))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
    });
  }
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); return; }
    if (e.key === "Escape") { closePreview(); }
  });
})();
