(function () {
  "use strict";
  var figs = [].slice.call(document.querySelectorAll("figure.lz-gif"));
  if (!figs.length) { return; }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function label(f, playing) { var b = f.querySelector(".lz-gif-b"); f.classList.toggle("play", playing); b.querySelector(".lz-gif-t").textContent = b.getAttribute(playing ? "data-pause" : "data-play"); }
  function load(v) { if (!v.getAttribute("src")) { v.src = v.getAttribute("data-src"); } }
  function play(f) { var v = f.querySelector("video"); load(v); var p = v.play(); label(f, true); if (p && p.catch) { p.catch(function () { label(f, false); }); } }
  function stop(f) { f.querySelector("video").pause(); label(f, false); }
  figs.forEach(function (f) {
    var v = f.querySelector("video"), b = f.querySelector(".lz-gif-b");
    f.paused = !!(reduce && reduce.matches);
    b.hidden = false; label(f, false);
    b.addEventListener("click", function () { if (v.paused) { f.paused = false; play(f); } else { f.paused = true; stop(f); } });
  });
  if (!("IntersectionObserver" in window)) { figs.forEach(function (f) { if (!f.paused) { play(f); } }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var f = e.target; if (e.isIntersecting) { if (!f.paused) { play(f); } } else if (!f.querySelector("video").paused) { f.querySelector("video").pause(); label(f, false); } });
  }, { threshold: 0.4 });
  figs.forEach(function (f) { io.observe(f); });
})();
