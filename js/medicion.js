(function () {
  "use strict";
  var ID = "", DAYS = 365, PREFIX = "cmplz_";
  if (!ID) { return; }
  var POLICY = "/cookies/";
  var loaded = false;
  var EN = /^en\b/i.test(document.documentElement.getAttribute("lang") || "");
  var EN_T = {
    "Estadísticas de uso": "Usage statistics",
    "Si lo aceptas, usamos Google Analytics para saber cómo se usa la herramienta (por ejemplo, cuántos cursos se exportan). Tus archivos nunca se envían.": "If you accept, we use Google Analytics to learn how the tool is used (for example, how many courses are exported). Your files are never sent.",
    "Política de cookies": "Cookie policy",
    "(se abre en una pestaña nueva)": "(opens in a new tab)",
    "Aceptar estadísticas": "Accept statistics",
    "Rechazar": "Reject"
  };
  var LG = (/^([a-z]{2})/i.exec(document.documentElement.getAttribute("lang") || "") || [])[1];
  var OT = { pt: {
    "Estadísticas de uso": "Estatísticas de uso",
    "Si lo aceptas, usamos Google Analytics para saber cómo se usa la herramienta (por ejemplo, cuántos cursos se exportan). Tus archivos nunca se envían.": "Se você aceitar, usamos o Google Analytics para saber como a ferramenta é usada (por exemplo, quantos cursos são exportados). Seus arquivos nunca são enviados.",
    "Política de cookies": "Política de cookies",
    "(se abre en una pestaña nueva)": "(abre em uma nova aba)",
    "Aceptar estadísticas": "Aceitar estatísticas",
    "Rechazar": "Recusar"
  }, fr: {
    "Estadísticas de uso": "Statistiques d’utilisation",
    "Si lo aceptas, usamos Google Analytics para saber cómo se usa la herramienta (por ejemplo, cuántos cursos se exportan). Tus archivos nunca se envían.": "Si vous acceptez, nous utilisons Google Analytics pour savoir comment l’outil est utilisé (par exemple, combien de cours sont exportés). Vos fichiers ne sont jamais envoyés.",
    "Política de cookies": "Politique de cookies",
    "(se abre en una pestaña nueva)": "(s’ouvre dans un nouvel onglet)",
    "Aceptar estadísticas": "Accepter les statistiques",
    "Rechazar": "Refuser"
  } }[LG && LG.toLowerCase()];
  if (EN) { POLICY = "/en/cookies/"; } else if (LG && /^(pt|fr)$/i.test(LG)) { POLICY = "/" + LG.toLowerCase() + "/cookies/"; }
  function T(es) { return EN && EN_T[es] ? EN_T[es] : OT && OT[es] ? OT[es] : es; }
  var PAGE_TITLE = document.title, PAGE_LOCATION = location.origin + location.pathname;

  function getC(name) {
    var parts = ("; " + document.cookie).split("; " + PREFIX + name + "=");
    return parts.length > 1 ? decodeURIComponent(parts.pop().split(";")[0]) : "";
  }
  function setC(name, value) {
    var d = new Date(); d.setTime(d.getTime() + DAYS * 24 * 60 * 60 * 1000);
    document.cookie = PREFIX + name + "=" + value + ";SameSite=Lax" + (location.protocol === "https:" ? ";secure" : "") + ";expires=" + d.toGMTString() + ";path=/";
  }
  function decided() { return getC("banner-status") === "dismissed" || getC("statistics") === "allow"; }
  function allowedRaw() { return getC("statistics") === "allow"; }
  function allowed() { return allowedRaw(); }

  function load() {
    if (loaded) { return; }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("set", { page_title: PAGE_TITLE, page_location: PAGE_LOCATION, page_referrer: "" });
    window.gtag("config", ID, { page_title: PAGE_TITLE, page_location: PAGE_LOCATION, page_referrer: "", allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
    if (window.CS && window.CS.onConsent) { window.CS.onConsent.forEach(function (fn) { try { fn(); } catch (e) {  } }); }
  }

  var cssDone = false;
  function banner() {
    if (document.getElementById("cz")) { return; }
    if (cssDone) { return banner2(); }
    cssDone = true;
    var css = document.createElement("style");
    css.textContent = ".cz{position:fixed;left:16px;bottom:16px;z-index:200;box-sizing:border-box;width:min(420px,calc(100vw - 32px));background:#fff;color:#141414;border:1px solid #D9D8CF;border-radius:20px;padding:16px 18px;box-shadow:0 18px 40px -12px rgba(20,20,20,.3);font:14.5px/1.5 Manrope,system-ui,sans-serif}" +
      ".cz h2{margin:0 0 6px;font:700 15.5px/1.3 Manrope,system-ui,sans-serif}.cz p{margin:0 0 12px}.cz a{color:#56610D;font-weight:600}" +
      ".cz .cz-b{display:flex;flex-wrap:wrap;gap:8px}.cz button{font:inherit;font-weight:700;border-radius:99px;padding:9px 16px;cursor:pointer;border:1.5px solid #141414;background:#fff;color:#141414;min-height:44px}" +
      ".cz button.cz-ok{background:#141414;color:#fff}.cz button:focus-visible,.cz a:focus-visible{outline:3px solid #56610D;outline-offset:2px}" +
      ".cz .visually-hidden{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}" +
      ".cz{max-height:calc(100vh - 16px);overflow:auto}@media (max-height:420px){.cz{position:static;width:auto;margin:8px}}" +
      "@media (max-width:600px){.cz{left:8px;bottom:8px;width:calc(100vw - 16px);padding:10px 12px;font-size:13px;line-height:1.4}.cz h2{display:none}.cz p{margin:0 0 8px}.cz button{flex:1;min-height:40px;padding:6px 10px}}" +
      "body.cz-on{padding-bottom:var(--czh,0px)}body.cz-on .ed-view .view-in,body.cz-on .ed-props,body.cz-on .ed-slides .thumbs{padding-bottom:var(--czh,0px)}" +
      "@media (min-width:901px){body.cz-on .ed-nav{padding-bottom:var(--czh,0px)}body.cz-on .ed-slides{padding-bottom:var(--czh,0px)}body.cz-on .ed-slides .thumbs{padding-bottom:0}}";
    document.head.appendChild(css);
    banner2();
  }
  function banner2() {
    var box = document.createElement("section");
    box.className = "cz"; box.id = "cz";
    box.setAttribute("aria-labelledby", "cz-h");
    var h2 = document.createElement("h2"); h2.id = "cz-h"; h2.textContent = T("Estadísticas de uso");
    var p = document.createElement("p"); p.appendChild(document.createTextNode(T("Si lo aceptas, usamos Google Analytics para saber cómo se usa la herramienta (por ejemplo, cuántos cursos se exportan). Tus archivos nunca se envían.") + " "));
    var a = document.createElement("a"); a.href = POLICY; a.target = "_blank"; a.rel = "noopener"; a.textContent = T("Política de cookies");
    var vh = document.createElement("span"); vh.className = "visually-hidden"; vh.textContent = " " + T("(se abre en una pestaña nueva)"); a.appendChild(vh); p.appendChild(a);
    var bb = document.createElement("div"); bb.className = "cz-b";
    var ok = document.createElement("button"); ok.type = "button"; ok.className = "cz-ok"; ok.id = "cz-ok"; ok.textContent = T("Aceptar estadísticas");
    var no = document.createElement("button"); no.type = "button"; no.id = "cz-no"; no.textContent = T("Rechazar");
    bb.appendChild(ok); bb.appendChild(no); box.appendChild(h2); box.appendChild(p); box.appendChild(bb);
    if (window.innerHeight <= 420) { document.body.insertBefore(box, document.body.firstChild); } else { document.body.appendChild(box); }
    function room() { if (document.contains(box)) { document.body.style.setProperty("--czh", (box.offsetHeight + 24) + "px"); } }
    document.body.classList.add("cz-on"); room(); window.addEventListener("resize", room);
    function decide(ok) {
      setC("statistics", ok ? "allow" : "deny");
      if (!getC("functional")) { setC("functional", "allow"); }
      if (!getC("preferences")) { setC("preferences", "deny"); }
      if (!getC("marketing")) { setC("marketing", "deny"); }
      setC("banner-status", "dismissed");
      var had = box.contains(document.activeElement);
      box.remove(); document.body.classList.remove("cz-on"); window.removeEventListener("resize", room);
      if (had) { var m = ["cz-reset", "ed-title", "drop", "q"].map(function (id) { return document.getElementById(id); }).concat([document.querySelector("h1")]).filter(function (x) { return x && x.offsetParent; })[0]; if (m) { if (m.tagName === "H1") { m.tabIndex = -1; } m.focus(); } }
      if (ok) {
        if (loaded) { window["ga-disable-" + ID] = false; if (window.gtag) { window.gtag("consent", "update", { analytics_storage: "granted" }); } }
        load();
      }
    }
    box.querySelector("#cz-ok").addEventListener("click", function () { decide(true); });
    box.querySelector("#cz-no").addEventListener("click", function () { decide(false); });
  }

  function delC(name) {
    var host = location.hostname, doms = [""], parts = host.split(".");
    for (var i = 0; i < parts.length - 1; i++) { var d = parts.slice(i).join("."); doms.push(d, "." + d); }
    doms.forEach(function (d) { document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + (d ? ";domain=" + d : ""); });
  }
  function reset() {
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (n.indexOf(PREFIX) === 0 || /^_ga(_|$)/.test(n)) { delC(n); }
    });
    if (loaded) {
      window["ga-disable-" + ID] = true;
      if (window.gtag) { window.gtag("consent", "update", { analytics_storage: "denied" }); }
    }
    banner();
    var b = document.getElementById("cz-ok"); if (b) { b.focus(); }
  }
  function wireReset() { var r = document.getElementById("cz-reset"); if (r) { r.addEventListener("click", reset); } }
  if (document.body) { wireReset(); } else { document.addEventListener("DOMContentLoaded", wireReset); }

  window.CuriMed = { allowed: allowed, decided: decided };
  if (allowed()) { load(); }
  else if (!decided()) {
    if (document.body) { banner(); } else { document.addEventListener("DOMContentLoaded", banner); }
  }
})();
