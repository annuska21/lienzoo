(function () {
  "use strict";
  var d = document, html = d.documentElement, KEY = "lz-video-tarjeta";
  var LANGS = ["es", "en", "pt", "fr"], NAMES = { es: "Español", en: "English", pt: "Português", fr: "Français" };
  function $(id) { return d.getElementById(id); }
  function pageLang() { var m = /^([a-z]{2})(?:-|$)/i.exec(html.lang || ""), l = m ? m[1].toLowerCase() : "es"; return LANGS.indexOf(l) >= 0 ? l : "es"; }
  function lsGet() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function lsNo() { try { window.localStorage.setItem(KEY, "no"); } catch (e) {  } }
  function reduce() { return html.classList.contains("anim-reduce") || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function track(modo) {
    try {
      if (!(window.CuriMed && window.CuriMed.allowed && window.CuriMed.allowed())) { return; }
      if (window.CS && window.CS.track) { window.CS.track("video_abierto", { modo: modo }); }
      else if (typeof window.gtag === "function") { window.gtag("event", "video_abierto", { modo: modo }); }
    } catch (e) {  }
  }

  function init() {
    var dlg = $("vd"), v = $("vd-v"), btn = $("hero-video");
    if (!dlg || !v || !btn) { return; }
    if (typeof dlg.showModal !== "function") { btn.hidden = true; return; }
    var card = $("vt"), opener = null, cardState = "wait";

    function load() {
      if (v.getAttribute("src")) { return; }
      var src = v.getAttribute("data-src") || "", vl = v.getAttribute("data-lang") || "es", pl = pageLang(), base = src.replace(/\.mp4$/, "");
      if (!/^video\/[a-z0-9-]+\.mp4$/.test(src)) { return; }
      var po = v.getAttribute("data-poster"); if (po) { v.poster = po; }
      LANGS.forEach(function (l) {
        var t = d.createElement("track");
        t.kind = "subtitles"; t.src = base + "." + l + ".vtt"; t.srclang = l; t.label = NAMES[l];
        if (l === pl && pl !== vl) { t.default = true; }
        v.appendChild(t);
      });
      v.src = src;
      LANGS.forEach(function (l) { var n = $("vd-lang-" + l); if (n) { n.hidden = !(l === vl && pl !== vl); } });
    }
    function open(modo) {
      hideCard(true);
      load();
      opener = btn;
      dlg.showModal();
      try { v.focus({ preventScroll: true }); } catch (e) { v.focus(); }
      var p = v.play(); if (p && p.catch) { p.catch(function () {  }); }
      track(modo);
    }
    btn.addEventListener("click", function () { open("boton"); });
    $("vd-x").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) {
      if (e.target !== dlg) { return; }
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { dlg.close(); }
    });
    dlg.addEventListener("close", function () {
      try { v.pause(); } catch (e) {  }
      var o = opener || btn; opener = null;
      if (o && o.isConnected && o.offsetParent !== null) { o.focus(); }
    });

    if (!card) { return; }
    var img = $("vt-img"), live = $("vt-live"), msg = $("vt-msg"), timer = 0;
    function landingOn() { var l = $("landing"); return !!l && !l.hidden && !d.body.classList.contains("editing"); }
    function showCard() {
      clearTimeout(timer); window.removeEventListener("scroll", showCard);
      if (cardState !== "wait" || lsGet() === "no" || dlg.open || !landingOn() || $("cz")) { if (cardState === "wait" && $("cz")) { waitCz(); } return; }
      cardState = "shown";
      if (img && !img.getAttribute("src")) { img.src = img.getAttribute("data-src") || ""; }
      card.hidden = false;
      if (!reduce()) { card.classList.add("vt-in"); }
      d.body.classList.add("vt-on");
      if (live && msg) { setTimeout(function () { if (cardState === "shown") { live.textContent = msg.textContent; } }, 150); }
    }
    function hideCard(persist) {
      if (persist) { lsNo(); }
      clearTimeout(timer); window.removeEventListener("scroll", showCard);
      if (cardState === "shown") {
        var had = card.contains(d.activeElement);
        card.hidden = true; card.classList.remove("vt-in"); d.body.classList.remove("vt-on");
        if (live) { live.textContent = ""; }
        if (had && !dlg.open) { btn.focus(); }
      }
      cardState = "gone";
    }
    function arm(late) {
      if (cardState !== "wait") { return; }
      clearTimeout(timer); timer = setTimeout(showCard, 2000);
      setTimeout(function () { if (cardState === "wait") { window.addEventListener("scroll", showCard, { passive: true }); } }, late ? 600 : 0);
    }
    var czObs = null;
    function waitCz() {
      if (czObs) { return; }
      czObs = new MutationObserver(function () { if (!$("cz")) { czObs.disconnect(); czObs = null; arm(true); } });
      czObs.observe(d.body, { childList: true });
    }
    $("vt-open").addEventListener("click", function () { open("tarjeta"); });
    $("vt-x").addEventListener("click", function () { hideCard(true); });
    var land = $("landing");
    if (land) { new MutationObserver(function () { if (!landingOn()) { hideCard(false); } }).observe(land, { attributes: true, attributeFilter: ["hidden"] }); }
    if (lsGet() === "no" || !landingOn()) { cardState = "gone"; return; }
    if ($("cz")) { waitCz(); } else { arm(); }
  }
  if (d.readyState === "loading") { d.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
