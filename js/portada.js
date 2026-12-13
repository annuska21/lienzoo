(function () {
  "use strict";
  var d = document, h = d.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduce() { return h.classList.contains("anim-reduce") || !!(mq && mq.matches); }
  var anim = !reduce() && "IntersectionObserver" in window && "classList" in h;
  if (anim) { h.classList.add("lp-anim"); }

  function init() {
    var land = d.getElementById("landing");
    if (!land) { return; }
    var hp = d.getElementById("hero-pick"), drop = d.getElementById("drop");
    if (hp && drop) { hp.addEventListener("click", function () { if (drop.getAttribute("aria-disabled") !== "true") { drop.click(); } }); }
    var he = d.getElementById("hero-example"), es = d.getElementById("example-student");
    if (he && es) { he.addEventListener("click", function (e) { e.preventDefault(); es.click(); }); }
    menu(land);
    var ico = land.querySelector(".drop-icon");
    if (ico && drop) {
      drop.addEventListener("pointerenter", function () { if (!h.classList.contains("lp-anim")) { return; } ico.classList.remove("lp-flota"); void ico.offsetWidth; ico.classList.add("lp-flota"); });
    }
    if (!anim) { return; }
    if (ico) { ico.classList.add("lp-flota"); }

    var grids = land.querySelectorAll(".lp-grid");
    Array.prototype.forEach.call(grids, function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) { c.classList.add("rv"); c.style.setProperty("--i", String(i % 4)); });
    });
    var hero = land.querySelectorAll(".lp-hero .rv");
    Array.prototype.forEach.call(hero, function (e, i) { e.style.setProperty("--i", String(i)); });
    var els = Array.prototype.slice.call(land.querySelectorAll(".rv"));

    function show(e) { e.classList.add("in"); }
    function showAll() { els.forEach(show); h.classList.remove("lp-anim"); if (ico) { ico.classList.remove("lp-flota"); } if (io) { io.disconnect(); } }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } });
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });

    land.addEventListener("focusin", function (e) { var r = e.target.closest && e.target.closest(".rv"); if (r) { show(r); } });
    window.addEventListener("hashchange", function () { var t = location.hash && d.getElementById(location.hash.slice(1)); if (t && t.closest) { var r = t.closest(".rv"); if (r) { show(r); } Array.prototype.forEach.call(t.querySelectorAll(".rv"), show); } });
    window.addEventListener("beforeprint", showAll);
    if (mq) { var onMq = function () { if (reduce()) { showAll(); } }; if (mq.addEventListener) { mq.addEventListener("change", onMq); } else if (mq.addListener) { mq.addListener(onMq); } }
    new MutationObserver(function () { if (reduce()) { showAll(); } }).observe(h, { attributes: true, attributeFilter: ["class"] });
  }
  function menu(land) {
    var btn = d.getElementById("lp-menu-btn"), nav = d.getElementById("lp-nav"), top = land.querySelector("header.lp-top");
    if (!btn || !nav || !top) { return; }
    btn.hidden = false; top.classList.add("lp-js");
    var wide = window.matchMedia ? window.matchMedia("(min-width: 960px)") : null;
    var lang = top.querySelector(".lp-bar > .lang-sel"), home = lang && lang.parentNode, after = lang && lang.nextSibling;
    function place() {
      if (!lang) { return; }
      var inMenu = !(wide && wide.matches);
      if (inMenu && lang.parentNode !== nav) { nav.appendChild(lang); lang.classList.add("lp-lang-m"); }
      else if (!inMenu && lang.parentNode === nav) { home.insertBefore(lang, after); lang.classList.remove("lp-lang-m"); }
    }
    function set(open, back) {
      btn.setAttribute("aria-expanded", open ? "true" : "false"); top.classList.toggle("lp-open", open);
      if (!open && lang) { var lb = lang.querySelector(".lang-btn"), ll = lang.querySelector(".lang-list"); if (lb && ll) { lb.setAttribute("aria-expanded", "false"); ll.hidden = true; } }
      if (!open && back) { btn.focus(); }
    }
    place();
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a") && btn.offsetParent) { set(false); } });
    top.addEventListener("keydown", function (e) { if (e.key === "Escape" && top.classList.contains("lp-open")) { e.preventDefault(); set(false, true); } });
    d.addEventListener("click", function (e) { if (top.classList.contains("lp-open") && !top.contains(e.target)) { set(false); } });
    if (wide) { var onW = function () { if (wide.matches) { set(false); } place(); }; if (wide.addEventListener) { wide.addEventListener("change", onW); } else if (wide.addListener) { wide.addListener(onW); } }
  }
  if (d.readyState === "loading") { d.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
