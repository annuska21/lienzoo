(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  var list = document.querySelector(".fn-tabs");
  var tabs = list ? [].slice.call(list.querySelectorAll("[role=tab]")) : [];
  function show(tab, focus, push) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) { tab.focus(); }
    if (push && history.replaceState) { history.replaceState(null, "", "#" + tab.getAttribute("aria-controls")); }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t, false, true); });
    t.addEventListener("keydown", function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) { return; }
      e.preventDefault(); show(tabs[(n + tabs.length) % tabs.length], true, true);
    });
  });
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1)).replace(/^tab-/, "");
    var t = id && $("tab-" + id);
    if (t && t.getAttribute("role") === "tab") {
      show(t, false, false);
      list.scrollIntoView({ block: "start" });
      return;
    }
    var card = id && $(id);
    var panel = card && card.closest && card.closest("[role=tabpanel]");
    if (panel) { show($("tab-" + panel.id), false, false); card.scrollIntoView({ block: "center" }); }
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();

  var dlg = $("fc");
  if (!dlg || typeof dlg.showModal !== "function") {
    [].forEach.call(document.querySelectorAll(".fn-play"), function (b) { b.hidden = true; });
    return;
  }
  var v = $("fc-v"), bar = $("fc-bar"), still = $("fc-still"), pp = $("fc-pp"), prog = $("fc-prog-i"), time = $("fc-time");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var cur = null, opener = null;
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function btns(panel) { return [].slice.call(panel.querySelectorAll(".fn-play")); }
  function title(b) { var h = b.closest(".fn-card").querySelector("h3"); return h ? h.textContent : ""; }
  function setPaused(p) {
    bar.classList.toggle("pausa", p);
    pp.setAttribute("aria-label", p ? dlg.getAttribute("data-play") : dlg.getAttribute("data-pause"));
  }
  function load(b) {
    cur = b;
    var card = b.closest(".fn-card"), panel = b.closest("[role=tabpanel]"), all = btns(panel), i = all.indexOf(b);
    $("fc-h").textContent = title(b);
    var steps = $("fc-steps"); steps.innerHTML = "";
    var src = card.querySelector(".fn-steps");
    if (src) { [].forEach.call(src.children, function (li) { var x = document.createElement("li"); x.textContent = li.textContent; steps.appendChild(x); }); }
    $("fc-help").href = card.querySelector(".fn-help").href;
    var tab = $("tab-" + panel.id);
    $("fc-n").textContent = dlg.getAttribute("data-n").replace("{i}", i + 1).replace("{n}", all.length) + " · " + (tab ? tab.textContent : "");
    var prev = all[i - 1], next = all[i + 1];
    $("fc-prev").disabled = !prev; $("fc-prev-t").textContent = prev ? "· " + title(prev) : "";
    $("fc-next").disabled = !next; $("fc-next-t").textContent = next ? "· " + title(next) : "";
    v.pause();
    v.setAttribute("aria-label", title(b));
    v.poster = b.getAttribute("data-poster");
    v.src = b.getAttribute("data-src");
    prog.style.width = "0"; time.textContent = "0:00";
    if (reduce && reduce.matches) {
      still.hidden = false; bar.hidden = true; v.preload = "none"; setPaused(true);
    } else {
      still.hidden = true; bar.hidden = false; setPaused(false);
      var p = v.play(); if (p && p.catch) { p.catch(function () { setPaused(true); }); }
    }
  }
  function open(b) {
    opener = b; load(b);
    dlg.showModal();
    $("fc-x").focus();
  }
  [].forEach.call(document.querySelectorAll(".fn-play"), function (b) { b.addEventListener("click", function () { open(b); }); });
  $("fc-x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) {
    if (e.target !== dlg) { return; }
    var r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { dlg.close(); }
  });
  dlg.addEventListener("close", function () {
    v.pause(); v.removeAttribute("src"); v.load();
    if (opener && opener.isConnected && opener.offsetParent !== null) { opener.focus(); }
  });
  pp.addEventListener("click", function () {
    if (v.paused) { var p = v.play(); if (p && p.catch) { p.catch(function () {}); } setPaused(false); } else { v.pause(); setPaused(true); }
  });
  $("fc-re").addEventListener("click", function () { v.currentTime = 0; if (v.paused) { var p = v.play(); if (p && p.catch) { p.catch(function () {}); } setPaused(false); } });
  $("fc-still-b").addEventListener("click", function () {
    still.hidden = true; bar.hidden = false; setPaused(false);
    var p = v.play(); if (p && p.catch) { p.catch(function () { setPaused(true); }); }
    pp.focus();
  });
  v.addEventListener("timeupdate", function () {
    if (v.duration) { prog.style.width = (100 * v.currentTime / v.duration).toFixed(1) + "%"; time.textContent = fmt(v.currentTime) + " / " + fmt(v.duration); }
  });
  function step(d) {
    if (!cur) { return; }
    var all = btns(cur.closest("[role=tabpanel]")), n = all[all.indexOf(cur) + d];
    if (n) { opener = n; load(n); ($(d < 0 ? "fc-prev" : "fc-next").disabled ? $("fc-x") : $(d < 0 ? "fc-prev" : "fc-next")).focus(); }
  }
  $("fc-prev").addEventListener("click", function () { step(-1); });
  $("fc-next").addEventListener("click", function () { step(1); });
})();
