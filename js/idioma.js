(function () {
  "use strict";
  var KEY = "lienzoo-idioma";
  function wire(box) {
    var btn = box.querySelector(".lang-btn"), list = box.querySelector(".lang-list");
    if (!btn || !list) { return; }
    var links = function () { return [].slice.call(list.querySelectorAll("a")); };
    function open(v, focusFirst) {
      btn.setAttribute("aria-expanded", String(v)); list.hidden = !v;
      if (v && focusFirst) { var cur = list.querySelector('a[aria-current="true"]') || links()[0]; if (cur) { cur.focus(); } }
    }
    btn.addEventListener("click", function () { open(btn.getAttribute("aria-expanded") !== "true", false); });
    btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); open(true, true); } });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { e.preventDefault(); e.stopPropagation(); open(false); btn.focus(); return; }
      var ls = links(), i = ls.indexOf(document.activeElement);
      if (i < 0) { return; }
      if (e.key === "ArrowDown") { e.preventDefault(); ls[(i + 1) % ls.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); ls[(i - 1 + ls.length) % ls.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); ls[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); ls[ls.length - 1].focus(); }
    });
    box.addEventListener("focusout", function (e) { if (!box.contains(e.relatedTarget) && e.relatedTarget) { open(false); } });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) { open(false); } });
    links().forEach(function (a) {
      a.addEventListener("click", function () { var l = a.getAttribute("hreflang"); if (["es", "en", "pt", "fr"].indexOf(l) >= 0) {    try { localStorage.setItem(KEY, l); } catch (x) {  } } });
    });
  }
  function init() { [].forEach.call(document.querySelectorAll(".lang-sel"), wire); }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
