(function () {
  "use strict";
  var v = document.getElementById("pv-v"), links = [].slice.call(document.querySelectorAll(".pv-t"));
  if (!v || !links.length) { return; }
  function seek(t) {
    if (v.readyState >= 1) { v.currentTime = t; return; }
    v.addEventListener("loadedmetadata", function () { v.currentTime = t; }, { once: true });
    if (v.networkState !== 2) { v.load(); }
  }
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { return; }
      e.preventDefault();
      seek(+a.getAttribute("data-t"));
      var quiet = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      v.scrollIntoView({ block: "nearest", behavior: quiet ? "auto" : "smooth" });
      v.focus({ preventScroll: true });
      var p = v.play(); if (p && p.catch) { p.catch(function () { }); }
    });
  });
  v.addEventListener("timeupdate", function () {
    var cur = null;
    links.forEach(function (a) { if (+a.getAttribute("data-t") <= v.currentTime + 0.05) { cur = a; } });
    links.forEach(function (a) { if (a === cur && v.currentTime > 0) { a.setAttribute("aria-current", "true"); } else { a.removeAttribute("aria-current"); } });
  });
  var m = /[?&]t=(\d{1,3})(?:&|$)/.exec(window.location.search);
  if (m) { seek(Math.min(+m[1], 125)); }
})();
