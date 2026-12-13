(function () {
  "use strict";
  var links = [].slice.call(document.querySelectorAll(".toc a[href^='#']"));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  if (!secs.length) { return; }
  function mark(id) { links.forEach(function (a) { if (a.getAttribute("href") === "#" + id) { a.setAttribute("aria-current", "location"); } else { a.removeAttribute("aria-current"); } }); }
  function update() {
    var y = window.scrollY + 120, cur = secs[0].id;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top + window.scrollY <= y) { cur = s.id; } });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) { cur = secs[secs.length - 1].id; }
    mark(cur);
  }
  var t = 0;
  window.addEventListener("scroll", function () { if (!t) { t = requestAnimationFrame(function () { t = 0; update(); }); } }, { passive: true });
  links.forEach(function (a) { a.addEventListener("click", function () { mark(a.getAttribute("href").slice(1)); }); });
  update();
})();
