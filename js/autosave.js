(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$;
  var AS = CS.Autosave = {};
  var DB = "lienzoo-copia", OLD_DB = "curiosea-copia", ST = "copia", KEY = "actual", DELAY = 3000, REMIND = 30 * 60 * 1000;
  var LS_AUTO = "lienzoo-copia-auto", LS_AVISO = "lienzoo-copia-aviso", LS_DESC = "lienzoo-copia-descarga";
  var db = null, ready = null, state = "off", lastSaved = 0, timer = 0, saving = false, pending = false;
  var hold = false, recovering = false;
  var dirtySince = 0, snoozeUntil = 0, videoWarned = false, chip = null, pop = null, banner = null, bannerKind = "", prevSize = 0;
  var RX_TAB = /^[0-9a-f]{16}$/, SS_TAB = "lienzoo-pestana";
  function rnd() {
    var a = new Uint8Array(8);
    try { window.crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 8; i++) { a[i] = Math.floor(Math.random() * 256); } }
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  var INST = rnd(), TAB0 = (function () { var t = null; try { t = sessionStorage.getItem(SS_TAB); } catch (e) { t = null; } return t && RX_TAB.test(t) ? t : ""; })(), TAB = TAB0 || rnd();
  var settled = false, blocked = null, okOver = 0, chan = null, lsChan = false, waits = {}, nMsg = 0, LS_MSG = "lienzoo-pestanas";

  function E() { return CS.Editor; }
  function rtitle(r) { return r && r.title ? CS.au(r.title) : CS.dflt("course", CS.uiLang()); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) { localStorage.removeItem(k); } else { localStorage.setItem(k, v); } } catch (e) {  } }
  AS.now = function () { return Date.now(); };
  function hhmm(t) { var d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function longDate(t) {
    var d = new Date(t), today = new Date(AS.now());
    var same = d.toDateString() === today.toDateString();
    if (window.CuriI18n && window.CuriI18n.lang === "en") {
      var en;
      try { en = same ? "today" : "on " + new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(d); }
      catch (e) { en = same ? "today" : "on " + d.toDateString(); }
      return CS.au(en + " at " + hhmm(t));
    }
    var FX = { pt: ["pt-BR", "hoje", "em ", " às "], fr: ["fr-FR", "aujourd’hui", "le ", " à "] }[window.CuriI18n && window.CuriI18n.lang];
    if (FX) {
      var o;
      try { o = same ? FX[1] : FX[2] + new Intl.DateTimeFormat(FX[0], { weekday: "long", day: "numeric", month: "long" }).format(d); }
      catch (e) { o = same ? FX[1] : FX[2] + d.toLocaleDateString(); }
      return CS.au(o + FX[3] + hhmm(t));
    }
    var dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return (same ? "hoy" : "el " + dias[d.getDay()] + " " + d.getDate() + " de " + meses[d.getMonth()]) + " a las " + hhmm(t);
  }

  function openDb() {
    return new Promise(function (res) {
      try {
        if (!window.indexedDB) { res(null); return; }
        var r = indexedDB.open(DB, 1), fresh = false;
        r.onupgradeneeded = function (ev) { fresh = !ev.oldVersion; try { r.result.createObjectStore(ST); } catch (e) {  } };
        r.onsuccess = function () { var d = r.result; if (fresh) { migrateOld(d).then(function () { res(d); }); } else { res(d); } };
        r.onerror = function () { res(null); };
        r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function migrateOld(nd) {
    if (window.indexedDB && indexedDB.databases) {
      return indexedDB.databases().then(function (l) { return l.some(function (d) { return d && d.name === OLD_DB; }) ? migrateOld0(nd) : null; }, function () { return migrateOld0(nd); });
    }
    return migrateOld0(nd);
  }
  function migrateOld0(nd) {
    return new Promise(function (res) {
      var t0 = setTimeout(res, 4000);
      function end() { clearTimeout(t0); res(); }
      try {
        var r = indexedDB.open(OLD_DB);
        r.onupgradeneeded = function (ev) { if (!ev.oldVersion) { try { r.transaction.abort(); } catch (e) {  } } };
        r.onerror = function (ev) { if (ev && ev.preventDefault) { ev.preventDefault(); } end(); };
        r.onblocked = end;
        r.onsuccess = function () {
          var od = r.result;
          function drop() { try { od.close(); } catch (e) {  } try { indexedDB.deleteDatabase(OLD_DB); } catch (e) {  } end(); }
          try {
            if (!od.objectStoreNames.contains(ST)) { drop(); return; }
            var g = od.transaction(ST, "readonly").objectStore(ST).get(KEY);
            g.onerror = function () { try { od.close(); } catch (e) {  } end(); };
            g.onsuccess = function () {
              var rec = g.result;
              if (rec == null) { drop(); return; }
              try {
                var t = nd.transaction(ST, "readwrite"); t.objectStore(ST).put(rec, KEY);
                t.oncomplete = drop;
                t.onerror = t.onabort = function () { try { od.close(); } catch (e) {  } end(); };
              } catch (e) { try { od.close(); } catch (e2) {  } end(); }
            };
          } catch (e) { try { od.close(); } catch (e2) {  } end(); }
        };
      } catch (e) { end(); }
    });
  }
  function req(mode, fn) {
    return new Promise(function (res, rej) {
      if (!db) { rej(new Error("sin IndexedDB")); return; }
      try {
        var t = db.transaction(ST, mode), st = t.objectStore(ST), r = fn(st), out;
        if (r) { r.onsuccess = function () { out = r.result; }; }
        t.oncomplete = function () { res(out); };
        t.onerror = function () { rej(t.error || (r && r.error)); };
        t.onabort = function () { rej(t.error || new Error("abort")); };
      } catch (e) { rej(e); }
    });
  }
  AS.get = function () { return req("readonly", function (st) { return st.get(KEY); }).catch(function () { return null; }); };
  function put(rec) { return req("readwrite", function (st) { return st.put(rec, KEY); }); }
  AS.del = function () { return req("readwrite", function (st) { return st.delete(KEY); }).then(function (x) { send("copia"); return x; }).catch(function () { return null; }); };

  AS.available = function () { return !!db; };
  function F() { return CS.Carpeta && CS.Carpeta.active() ? CS.Carpeta : null; }
  AS.enabled = function () { return !!db && (lsGet(LS_AUTO) !== "0" || !!F()); };

  function isQuota(e) { return !!e && (e.name === "QuotaExceededError" || e.code === 22 || /quota/i.test(String(e.message || ""))); }
  function withoutVideos(p) {
    var c = JSON.parse(JSON.stringify(p)), any = false;
    (c.slides || []).forEach(function (s) {
      (s.elements || []).forEach(function (e) { if (e && e.kind === "video" && e.source === "file" && e.media) { e.media = null; any = true; } });
      (s.cells || []).forEach(function (e) { if (e && e.kind === "video" && e.source === "file" && e.media) { e.media = null; any = true; } });
      (s.cells || []).forEach(function (e) { if (e && (e.kind === "audio" || e.kind === "file") && e.media) { e.media = null; e.ph = true; any = true; } });
    });
    (c.slides || []).forEach(function (s) { if (CS.Conversa && CS.Conversa.is(s)) { s.sc.forEach(function (n) { if (n.vi && n.vi.media) { delete n.vi.media; any = true; } }); } });
    (c.slides || []).forEach(function (s) { if (s.type === "story" && s.media) { delete s.media; any = true; } });
    CS.pointVideos(c).forEach(function (b) { if (b.source === "file" && b.media) { b.media = null; any = true; } });
    return any ? c : null;
  }
  function hasFileVideo(p) { return hasAttach(p) || (p.slides || []).some(function (s) { return s.type === "story" && !!s.media; }) || (p.slides || []).some(function (s) { return !!CS.Conversa && CS.Conversa.is(s) && s.sc.some(function (n) { return !!(n.vi && n.vi.media); }); }) || CS.pointVideos(p).some(function (b) { return b.source === "file" && b.media; }) || (p.slides || []).some(function (s) { return (s.elements || []).concat(s.cells || []).some(function (e) { return e && e.kind === "video" && e.source === "file" && e.media; }); }); }
  function hasAttach(p) { return (p.slides || []).some(function (s) { return (s.cells || []).some(function (e) { return e && (e.kind === "audio" || e.kind === "file") && e.media; }); }); }
  AS.saveNow = async function () {
    clearTimeout(timer); timer = 0;
    var ed = E(), p = ed && ed.project;
    if (!p || !AS.enabled()) { pending = false; paint(); return false; }
    if (hold || p.scormLang) { pending = true; return false; }
    if (saving) { pending = true; return false; }
    saving = true; pending = false; paint();
    var ok = false, noVideo = false;
    try {
      var cur = await AS.get(), c = await claim(cur, p);
      if (E() && (E().project !== p || p.scormLang)) { c = "skip"; }
      if (c !== "free") {
        saving = false;
        if (c === "ask") { askReplace(cur); } else if (c !== "skip") { block(c, false); }
        paint(); return false;
      }
      if (CS.EdIdiomas) { p = CS.EdIdiomas.canon(p); }
      var blob = await CS.saveProject(p);
      var big = false;
      try { if (navigator.storage && navigator.storage.estimate) { var est = await navigator.storage.estimate(); big = !!(est && est.quota && Math.max(0, (est.usage || 0) - prevSize) + blob.size > est.quota * 0.95);  } } catch (e) { big = false; }
      if (big && hasFileVideo(p)) { var c0 = withoutVideos(p); if (c0) { blob = await CS.saveProject(c0); noVideo = true; } }
      var rec = { title: p.title || "", savedAt: AS.now(), zip: blob, noVideo: noVideo, downloaded: !ed.dirty, ids: slideIds(p), tab: TAB };
      try { await put(rec); ok = true; }
      catch (e) {
        if (isQuota(e) && !noVideo && hasFileVideo(p)) {
          var c1 = withoutVideos(p);
          rec.zip = await CS.saveProject(c1); rec.noVideo = noVideo = true;
          await put(rec); ok = true;
        } else { throw e; }
      }
      lastSaved = rec.savedAt; prevSize = rec.zip.size;
      if (noVideo) { warnVideo(p); } else { videoWarned = false; }
      unblock(); send("copia");
    } catch (e) { ok = false; }
    saving = false; paint();
    if (pending) { schedule(); }
    return ok;
  };
  function schedule(ms) { if (!AS.enabled() || !E() || !E().project) { return; } clearTimeout(timer); timer = setTimeout(AS.saveNow, ms == null ? DELAY : ms); }
  var gen = 0;
  AS.gen = function () { return gen; };
  AS.changed = function () {
    var ed = E();
    if (!ed || !ed.project) { return; }
    gen++;
    if (!dirtySince) { dirtySince = AS.now(); }
    schedule(); paint();
    if (CS.Carpeta) { CS.Carpeta.changed(); }
  };
  AS.folderSaved = function (g) {
    var ed = E();
    if (!ed || !ed.project || g !== gen) { paint(); return; }
    ed.dirty = false; dirtySince = 0; snoozeUntil = 0;
    if (bannerKind === "time" || bannerKind === "export" || bannerKind === "close") { hideBanner(); }
    var p = ed.project;
    if (db && !saving && !timer) { AS.get().then(function (r) { if (r && !r.downloaded && mine(r, p)) { r.downloaded = true; return put(r).then(function () { send("copia"); }); } }).catch(function () {}); }
    paint();
  };
  function warnVideo(p) {
    if (videoWarned) { return; }
    videoWarned = true;
    var names = [];
    (p.slides || []).forEach(function (s) { (s.elements || []).concat(s.cells || []).forEach(function (e) { if (e && e.kind === "video" && e.source === "file") { names.push("«" + (e.title ? CS.au(e.title) : "Vídeo") + "»"); } }); });
    CS.pointVideos(p).forEach(function (b) { if (b.source === "file") { names.push("«" + (b.title ? CS.au(b.title) : "Vídeo") + "»"); } });
    if (hasAttach(p)) { showBanner("Los vídeos, audios o documentos del curso son demasiado grandes para guardarlos en el navegador. Se ha guardado todo lo demás.", "Guarda una copia para no perderlos.", "video"); return; }
    showBanner(names.length === 1 ? "El vídeo " + names[0] + " es demasiado grande" + " para guardarlo en el navegador. Se ha guardado todo lo demás." : "Los vídeos son demasiado grandes para guardarlos en el navegador. Se ha guardado todo lo demás.", "Guarda una copia para no perder el vídeo.", "video");
  }

  function paint() {
    chip = chip || $("save-chip");
    if (!chip) { return; }
    var ed = E(), on = !!(ed && ed.project);
    chip.hidden = !on;
    if (!on) { return; }
    var st, ic, tx, Fo = F(), fs = Fo ? Fo.state() : "";
    if (Fo && Fo.warn()) { st = "amber"; ic = "●"; tx = "Sin guardar en la carpeta"; }
    else if (Fo && (fs === "saving" || Fo.pending())) { st = "saving"; ic = "↻"; tx = "Guardando…"; }
    else if (Fo && fs === "ok" && Fo.savedAt() && !ed.dirty) { st = "ok"; ic = "✓"; tx = "Guardado en la carpeta · " + hhmm(Fo.savedAt()); }
    else if (Fo) { if (fs === "ok" && !Fo.pending()) { Fo.changed(); } st = "saving"; ic = "↻"; tx = "Guardando…"; }
    else if (!AS.enabled()) { st = "off"; ic = "○"; tx = "Sin copia automática"; }
    else if (blocked) { st = "tabs"; ic = "!"; tx = "Sin copia en el navegador: la usa otra pestaña"; }
    else if (saving || timer) { st = "saving"; ic = "↻"; tx = "Guardando…"; }
    else if (ed.dirty) { st = "amber"; ic = "●"; tx = "Guardado solo en este navegador"; }
    else if (lastSaved) { st = "ok"; ic = "✓"; tx = "Guardado en este navegador · " + hhmm(lastSaved); }
    else { st = "saving"; ic = "↻"; tx = "Guardando…"; }
    var short = st === "off" || st === "tabs" ? "Sin copia" : st === "amber" ? (Fo ? "Sin guardar" : "En este navegador") : st === "ok" ? "Guardado" : "Guardando…";
    chip.setAttribute("data-s", short);
    var vis = st === "amber" || st === "tabs" ? tx : short, aria = (vis === tx ? tx : vis + " (" + tx + ")") + ". ¿Dónde está guardado tu curso?";
    if (st === state && chip.getAttribute("aria-label") === aria) { return; }
    state = st;
    chip.className = "save-chip " + (st === "tabs" ? "amber tabs" : st);
    chip.querySelector(".sc-ic").textContent = ic;
    chip.querySelector(".sc-t").textContent = st === "amber" || st === "tabs" ? tx : short;
    chip.setAttribute("aria-label", aria);
    chip.setAttribute("data-tip", tx); chip.removeAttribute("data-tip-estrecho");
  }
  AS.paint = paint;
  AS.when = function (t) { return longDate(t); };
  AS.state = function () { return state; };

  function closePop(focusChip) {
    if (!pop) { return; }
    pop.remove(); pop = null;
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("keydown", popEsc, true);
    document.removeEventListener("focusin", popFocus, true);
    if (chip) { chip.setAttribute("aria-expanded", "false"); if (focusChip) { chip.focus(); } }
  }
  function popEsc(ev) { if (pop && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closePop(true); } }
  function popFocus(ev) { if (pop && !pop.contains(ev.target) && ev.target !== chip) { closePop(false); } }
  function outside(ev) { if (pop && !pop.contains(ev.target) && ev.target !== chip && !chip.contains(ev.target)) { closePop(false); } }
  function ic(n, sz) { return CS.Carpeta ? CS.Carpeta.icon(n, sz) : null; }
  function fwhen(t) { return AS.now() - t < 60000 ? "Guardado hace un momento" : "Guardado a las " + hhmm(t); }
  function folderSub(Fo) {
    var fs = Fo.state(), nm = CS.au(Fo.name());
    function other() {
      var b = h("button", { type: "button", class: "btn ghost sm", id: "sc-other", text: "Elegir otra carpeta" });
      b.addEventListener("click", function () { choose(); });
      return b;
    }
    function warn(t) { return h("div", { class: "sc-warn", role: "status" }, [ic("warn", 18), h("span", { text: t })]); }
    if (fs === "perm") {
      var pb = h("button", { type: "button", class: "btn sm", id: "sc-perm" }, [ic("lock", 16), "Permitir acceso a la carpeta «" + nm + "»"]);
      pb.addEventListener("click", function () { CS.Carpeta.permit().then(function () { renderPop(); }); });
      return h("div", { class: "sc-sub" }, [pb]);
    }
    if (fs === "lost") { return h("div", { class: "sc-sub" }, [warn("No encontramos la carpeta «" + nm + "». Tu trabajo sigue en este navegador."), other()]); }
    if (fs === "busy") { return h("div", { class: "sc-sub" }, [warn("La carpeta «" + nm + "» está abierta en otra pestaña. Tu trabajo sigue en este navegador."), other()]); }
    if (fs === "conflict") {
      var ov = h("button", { type: "button", class: "btn sm", id: "sc-open", text: "Abrir la versión de la carpeta" });
      ov.addEventListener("click", function () { closePop(false); CS.Carpeta.openFolderVersion(); });
      return h("div", { class: "sc-sub" }, [warn("La carpeta «" + nm + "» ha cambiado fuera de esta pestaña. Tu trabajo sigue en este navegador."), ov, other()]);
    }
    if (fs === "error") { return h("div", { class: "sc-sub" }, [warn("No se ha podido guardar en la carpeta «" + nm + "». Tu trabajo sigue en este navegador."), other()]); }
    var chg = h("button", { type: "button", class: "linkbtn", id: "sc-chg", text: "Cambiar carpeta" });
    chg.addEventListener("click", function () { choose(); });
    var busyNow = fs === "saving" || Fo.pending() || !Fo.savedAt();
    return h("div", { class: "sc-sub ok" }, [h("span", { class: "sc-fn" }, [ic("folder", 16), h("span", { text: nm })]),
      h("span", { class: "sc-when", id: "sc-when", text: busyNow ? "Guardando…" : fwhen(Fo.savedAt()) }), chg]);
  }
  function choose() {
    var keep = pop;
    return CS.Carpeta.choose().then(function (ok) {
      if (ok) { E().announce("Se guarda en la carpeta «" + CS.au(CS.Carpeta.name()) + "»."); }
      if (pop && pop === keep) { renderPop(); }
      paint();
      return ok;
    });
  }
  function opt(val, title, icon, on, dis, tag) {
    var r = h("input", { type: "radio", name: "sc-where", value: val, id: "sc-w-" + val });
    r.checked = on; r.disabled = !!dis;
    return h("label", { class: "sc-opt" + (on ? " on" : "") + (dis ? " dis" : ""), for: "sc-w-" + val }, [r, h("span", { class: "sc-oi", "aria-hidden": "true" }, [ic(icon, 20)]),
      h("span", { class: "sc-ot" }, [h("b", { text: title }), tag ? h("span", { class: "sc-no", text: tag }) : null])]);
  }
  function renderPop() {
    if (!pop) { return; }
    var fid = document.activeElement && pop.contains(document.activeElement) ? document.activeElement.id : "";
    var Fo = F(), sup = !!(CS.Carpeta && CS.Carpeta.supported());
    var last = +(lsGet(LS_DESC) || 0);
    var auto = h("input", { type: "checkbox", id: "sc-auto" }); auto.checked = lsGet(LS_AUTO) !== "0"; auto.disabled = !db;
    auto.addEventListener("change", function () {
      lsSet(LS_AUTO, auto.checked ? null : "0");
      if (auto.checked) { AS.changed(); } else { clearTimeout(timer); timer = 0; }
      paint(); E().announce(auto.checked ? "Copia automática activada." : "Copia automática desactivada.");
    });
    var del = h("button", { type: "button", class: "btn ghost sm", id: "sc-del", text: "Borrar la copia de este navegador" });
    del.disabled = !db;
    del.addEventListener("click", function () { if (CS.Carpeta) { CS.Carpeta.forget(true); } AS.del().then(function () { lastSaved = 0; paint(); E().announce("Copia de este navegador borrada."); }); });
    var dl = h("button", { type: "button", class: "btn sm", id: "sc-dl" }, [ic("download", 16), "Guardar copia"]);
    dl.addEventListener("click", function () { closePop(false); CS.App.saveProject(); });
    var help = h("button", { type: "button", class: "linkbtn", id: "sc-help", text: "Más en la ayuda" });
    help.addEventListener("click", function () { closePop(false); if (CS.Help) { CS.Help.mostrar("donde-se-guarda").then(function (ok) { if (!ok) { CS.Help.abrir(true); } }); } });
    var o1 = opt("nav", "En este navegador", "monitor", !Fo), o2 = opt("dir", "En una carpeta de tu ordenador", "folder", !!Fo, !sup, sup ? "" : "Solo en Chrome y Edge");
    var grp = h("div", { class: "sc-opts", role: "radiogroup", "aria-labelledby": "sc-lbl" }, [o1, o2, Fo ? folderSub(Fo) : null]);
    grp.addEventListener("change", function (ev) {
      var v = ev.target && ev.target.value;
      if (v === "dir" && !F()) {
        choose().then(function (ok) { if (!ok && pop) { var n = $("sc-w-nav"); renderPop(); n = $("sc-w-nav"); if (n) { n.focus(); } } });
      } else if (v === "nav" && F()) {
        CS.Carpeta.detach(true); renderPop(); paint(); E().announce("Se guarda en este navegador.");
        AS.changed();
      }
    });
    pop.textContent = "";
    [h("h2", { id: "sc-h", text: "¿Dónde está guardado tu curso?" }),
      h("p", { class: "sc-lbl", id: "sc-lbl", text: "Mientras trabajas, guarda en" }),
      grp,
      h("div", { class: "sc-acts" }, [dl]),
      h("p", { class: "sc-last", text: (last ? "Última descarga: " + longDate(last) + "." : "Todavía no has descargado este proyecto.") + (db ? "" : " Este navegador no permite la copia automática (por ejemplo, en una ventana de incógnito).") }),
      blocked ? h("p", { class: "sc-last sc-tabs", text: "Ahora esta pestaña no guarda copia en el navegador: la usa otra pestaña con cambios sin guardar. Guarda una copia para no perder lo que hagas aquí." }) : null,
      h("div", { class: "sc-acts" }, [del]),
      Fo ? null : h("label", { class: "check sc-chk", for: "sc-auto" }, [auto, " Guardar automáticamente en este navegador"]),
      h("p", { class: "sc-foot" }, ["¿Ordenador compartido? Borra la copia al terminar. ", help])
    ].forEach(function (x) { if (x) { pop.appendChild(x); } });
    var f = fid && $(fid);
    if (f && !f.disabled) { f.focus(); } else if (fid) { var c = pop.querySelector("input[name=sc-where]:checked"); if (c) { c.focus(); } }
  }
  AS.openPop = function () {
    if (pop) { closePop(true); return; }
    pop = h("div", { class: "save-pop", id: "save-pop", role: "dialog", "aria-labelledby": "sc-h" });
    renderPop();
    chip.parentNode.appendChild(pop);
    var cr = chip.getBoundingClientRect(), hr = chip.parentNode.getBoundingClientRect();
    pop.style.right = "auto"; pop.style.left = Math.max(8, Math.min(cr.left, window.innerWidth - pop.offsetWidth - 8) - hr.left) + "px"; pop.style.top = (cr.bottom - hr.top + 8) + "px";
    chip.setAttribute("aria-expanded", "true");
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", popEsc, true);
    document.addEventListener("focusin", popFocus, true);
    $("sc-dl").focus();
  };
  if (CS.Carpeta) { CS.Carpeta.onChange(function () { if (pop) { var w = $("sc-when"); var Fo = F(); if (w && Fo && Fo.state() === "saving") { w.textContent = "Guardando…"; } else { renderPop(); } } }); }

  function hideBanner() { if (banner) { banner.remove(); banner = null; bannerKind = ""; } }
  function showBanner(text, strong, kind) {
    hideBanner();
    var later = h("button", { type: "button", class: "linkbtn", id: "sb-later", text: "Más tarde" });
    var now = h("button", { type: "button", class: "btn sm", id: "sb-dl", text: "⤓ Guardar copia ahora" });
    now.addEventListener("click", function () { var b = $("btn-save"); if (b) { b.focus(); } hideBanner(); CS.App.saveProject(); });
    later.addEventListener("click", function () { snoozeUntil = AS.now() + REMIND; hideBanner(); var b = $("btn-save"); if (b) { b.focus(); } });
    banner = h("div", { class: "save-banner" + (kind === "video" ? " vid" : ""), id: "save-banner", role: "status" }, [
      h("span", { class: "sb-t" }, (Array.isArray(text) ? text.concat([" "]) : [text ? text + " " : ""]).concat([h("b", { text: strong })])), now, later]);
    bannerKind = kind || "";
    var top = document.querySelector("#editor .ed-top");
    if (top) { top.insertAdjacentElement("afterend", banner); }
  }
  AS.remind = function (why) {
    var ed = E();
    if (!ed || !ed.project || !ed.dirty) { return false; }
    showBanner(why === "export" ? "Has exportado el SCORM, pero no has guardado una copia del proyecto." : why === "close" ? "Vas a cerrar con cambios sin guardar copia." : "Llevas un rato sin guardar una copia del proyecto.", "Guarda una copia en tu equipo para no perder el trabajo.", why);
    return true;
  };
  AS.tick = function () {
    var ed = E();
    if (!ed || !ed.project || !ed.dirty || !dirtySince) { return; }
    var t = AS.now();
    if (t - dirtySince >= REMIND && t >= snoozeUntil && !banner) { AS.remind("time"); }
  };
  AS.downloaded = function () {
    lsSet(LS_DESC, String(AS.now()));
    dirtySince = 0; snoozeUntil = 0; hideBanner();
    var p = E() && E().project;
    if (db) { AS.get().then(function (r) { if (r && mine(r, p)) { r.downloaded = true; return put(r).then(function () { send("copia"); }); } }).catch(function () {}); }
    paint();
  };
  AS.afterExport = function () { var ed = E(); if (ed && ed.project && ed.dirty) { AS.remind("export"); } };
  AS.reset = function () { clearTimeout(timer); timer = 0; dirtySince = 0; snoozeUntil = 0; blocked = null; okOver = 0; hideBanner(); closePop(false); if (CS.Carpeta) { CS.Carpeta.closed(); } paint(); };

  function firstTime() {
    if (lsGet(LS_AVISO) === "visto" || !db || $("save-first")) { return; }
    var how = h("button", { type: "button", class: "linkbtn", id: "sf-how", text: "¿Cómo funciona?" }), ok = h("button", { type: "button", class: "sf-ok", id: "sf-ok", text: "Entendido" });
    var t = h("div", { class: "save-first", id: "save-first", role: "status" }, [
      h("span", null, ["✓ ", h("b", { text: "Tu curso se guarda solo en este navegador" }), " mientras trabajas. Para tener una copia segura, usa «Guardar copia». ", how]), ok]);
    function done() { lsSet(LS_AVISO, "visto"); t.remove(); place(); window.removeEventListener("resize", place); }
    function place() {
      var L = $("ay-launch"); if (!L) { return; }
      L.style.bottom = ""; t.style.marginLeft = "";
      if (!document.contains(t) || L.hidden) { return; }
      var r = t.getBoundingClientRect(), a = L.getBoundingClientRect();
      if (!(a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top)) { return; }
      var shift = r.right - a.left + 10;
      if (r.left - shift >= 12 && !t.classList.contains("up")) { t.style.marginLeft = (-shift) + "px"; }
      else { L.style.bottom = Math.round(window.innerHeight - r.top + 10) + "px"; }
    }
    ok.addEventListener("click", function () { done(); if (chip) { chip.focus(); } });
    function dodge(ev) {
      if (!document.contains(t)) { document.removeEventListener("focusin", dodge, true); return; }
      var a = ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : null, r = t.getBoundingClientRect();
      if (a && !t.contains(ev.target) && a.bottom > r.top && a.top < r.bottom && a.right > r.left && a.left < r.right && ev.target.id !== "ay-launch") { t.classList.toggle("up"); place(); }
    }
    document.addEventListener("focusin", dodge, true);
    how.addEventListener("click", function () { done(); AS.openPop(); });
    document.body.appendChild(t);
    place(); window.addEventListener("resize", place);
  }

  function fileName(t) { return (window.CurioseaScorm ? CurioseaScorm.fileName(t) : "curso") + ".lienzoo"; }
  function downloadBlob(blob, name) {
    var a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
  }
  AS.offerRecovery = async function () {
    var r = await AS.get();
    var sw = window.CuriI18n ? window.CuriI18n.switching() : null;
    if (sw && r && r.zip instanceof Blob && !(E() && E().project)) {
      await AS.recover(r);
      var ed0 = E(); if (ed0 && ed0.project && sw === "clean") { ed0.dirty = false; dirtySince = 0; paint(); }
      return true;
    }
    if (!r || r.downloaded || !(r.zip instanceof Blob)) { return false; }
    if (E() && E().project) { return false; }
    if (typeof r.tab === "string" && RX_TAB.test(r.tab) && r.tab !== TAB && await alive(r.tab)) { return false; }
    var unsure = typeof r.tab === "string" && RX_TAB.test(r.tab) && r.tab !== TAB && !chan && !lsChan;
    var dl = h("button", { type: "button", class: "linkbtn", id: "rc-dl", text: "⤓ Guardar copia antes" });
    dl.addEventListener("click", function () { downloadBlob(r.zip, fileName(r.title)); E().announce("Copia descargada."); });
    CS.App.message("Tienes un curso sin guardar en tu equipo", [
      h("p", null, [h("b", { text: "«" + rtitle(r) + "»" }), ", guardado en este navegador " + longDate(r.savedAt) + "."]),
      r.noVideo ? h("p", { class: "hint", text: "La copia no tiene los vídeos de archivo: no cabían en el navegador." }) : null,
      unsure ? h("p", { class: "hint rc-hint" }, [dl]) : h("p", { class: "hint rc-hint" }, ["Si lo descartas, se borra la copia. ", dl])
    ], [{ label: "Recuperar", on: function () { AS.recover(r); } }].concat(unsure ? [{ label: "Ahora no", ghost: true }] : [{ label: "Descartar", ghost: true, on: function () { AS.del(); } }]),
      false, true, true);
    return true;
  };
  AS.recover = async function (r) {
    r = r || await AS.get();
    if (!r) { return; }
    recovering = true; AS.lastNoVideo = !!r.noVideo;
    try { await CS.App.openFile(new File([r.zip], fileName(r.title))); } finally { recovering = false; }
    okOver = r.savedAt || 0;
    var ed = E();
    if (ed && ed.project) { ed.dirty = true; lastSaved = r.savedAt; dirtySince = AS.now(); paint(); }
    if (ed && ed.project) { try { await AS.saveNow(); } catch (e) {  } }
  };

  AS.init = function () {
    if (ready) { return ready; }
    var tabReady = listen();
    ready = openDb().then(function (d) {
      db = d;
      chip = $("save-chip");
      if (chip) { chip.addEventListener("click", AS.openPop); }
      paint();
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && (timer || pending)) { AS.saveNow(); } });
      var edEl = $("editor");
      if (edEl) { ["input", "change"].forEach(function (t) { edEl.addEventListener(t, function (ev) { if (pop && pop.contains(ev.target)) { return; } setTimeout(AS.changed, 0); }, true); }); }
      setInterval(function () { AS.tick(); }, 15000);
      return tabReady.then(function () { return AS.offerRecovery(); });
    });
    return ready;
  };
  var SS_LEFT = "lienzoo-copia-dejada";
  function leftBehind(r) { var v = null; try { v = sessionStorage.getItem(SS_LEFT); } catch (e) { v = null; } return !!r && !!v && v === String(r.savedAt); }
  AS.closed = function (clean) {
    hold = false; asking = null;
    var p = E() && E().project;
    if (!clean && db) { AS.get().then(function (r) { if (r && !r.downloaded && mine(r, p)) { try { sessionStorage.setItem(SS_LEFT, String(r.savedAt)); } catch (e) {  } } }).catch(function () {}); }
    if (!clean || !db) { return; }
    AS.get().then(function (r) { if (r && !r.downloaded && mine(r, p)) { r.downloaded = true; return put(r).then(function () { send("copia"); }); } }).catch(function () {});
  };
  function slideIds(p) { return (p.slides || []).slice(0, 40).map(function (x) { return x && x.id; }).filter(Boolean); }
  function ownIds(ids) { return ids.filter(function (id) { return typeof id === "string" && id !== "sresult" && id.length >= 9; }); }
  function sameCourse(r, p) {
    if ((r.title || "") === (p.title || "")) { return true; }
    var mine = ownIds(slideIds(p));
    return Array.isArray(r.ids) && ownIds(r.ids).some(function (id) { return mine.indexOf(id) >= 0; });
  }
  function mine(r, p) { return r.tab === TAB || (!r.tab && !!p && sameCourse(r, p)); }
  function claim(cur, p) {
    if (!cur || !(cur.zip instanceof Blob) || cur.downloaded) { return Promise.resolve("free"); }
    var t = typeof cur.tab === "string" && RX_TAB.test(cur.tab) ? cur.tab : "";
    var same = !!p && sameCourse(cur, p), ok = !!okOver && okOver === cur.savedAt;
    if (t === TAB) { return Promise.resolve(ok || (same && !leftBehind(cur)) ? "free" : "ask"); }
    return (t ? alive(t) : Promise.resolve(false)).then(function (a) {
      if (a) { return { tab: t, title: typeof cur.title === "string" ? cur.title : "", same: same }; }
      if (ok) { return "free"; }
      return t ? "ask" : (same ? "free" : "ask");
    });
  }
  var asking = null, askBound = false;
  function reAsk() { setTimeout(function () { var m = $("dlg-msg"), pv = $("dlg-preview"); if (hold && asking && E() && E().project && !(m && m.open) && !(pv && pv.open)) { askReplace(asking); } }, 0); }
  function askReplace(r) {
    hold = true; asking = r;
    if (!askBound) { askBound = true; ["dlg-msg", "dlg-preview"].forEach(function (id) { var d = $(id); if (d) { d.addEventListener("close", reAsk); } }); }
    if ($("dlg-preview") && $("dlg-preview").open) { return; }
    var go = function () { hold = false; asking = null; okOver = r.savedAt || 0; if (pending || AS.enabled()) { schedule(); paint(); } };
    CS.App.message("¿Reemplazar la copia del navegador?", [
      h("p", null, ["Tienes una copia sin guardar en tu equipo de ", h("b", { text: "«" + rtitle(r) + "»" }), " (" + longDate(r.savedAt) + "). ¿Reemplazarla?"]),
      h("p", { class: "hint", text: "El navegador guarda una sola copia. Si la reemplazas, se pierde, salvo que la descargues antes." })
    ], [
      { label: "Guardar copia antes", ghost: true, on: function () { downloadBlob(r.zip, fileName(r.title)); E().announce("Copia de «" + CS.au(r.title) + "» descargada."); go(); } },
      { label: "Reemplazarla", danger: true, on: go }
    ], false, true, true);
  }
  function tabsText(c) {
    return c.same ? ["Este curso también está abierto en otra pestaña, con cambios sin guardar en tu equipo. Para no mezclar las dos versiones, esta pestaña no guarda copia en el navegador."]
      : ["Otra pestaña tiene abierto ", h("b", { text: "«" + rtitle(c) + "»" }), " con cambios sin guardar en tu equipo. Para no borrarlo, esta pestaña no guarda copia en el navegador."];
  }
  function block(c, atOpen) {
    var was = blocked; blocked = c; paint();
    if (was && was.tab === c.tab && was.same === c.same) { return; }
    showBanner(tabsText(c), "Guarda una copia (.lienzoo) y sigue en una sola pestaña.", "tabs");
    if (atOpen) {
      CS.App.message("Este curso no se guardará en el navegador", [
        h("p", null, tabsText(c)),
        h("p", { class: "hint", text: "El navegador guarda una sola copia y Lienzoo no la reemplaza mientras la otra pestaña siga abierta. Qué hacer: descarga este proyecto (.lienzoo) cuando cambies algo y sigue trabajando en una sola pestaña." })
      ], [{ label: "Entendido" }]);
    }
  }
  function unblock() {
    if (!blocked) { return; }
    blocked = null; if (bannerKind === "tabs") { hideBanner(); }
    paint(); if (E() && E().announce) { E().announce("Esta pestaña ya guarda la copia en el navegador."); }
  }
  var MSGS = { quien: 1, soy: 1, adios: 1, copia: 1, curso: 1, tambien: 1 };
  var freshK = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  AS.fresh = function (p) { if (freshK && p && typeof p === "object") { freshK.set(p, Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); } };
  function courseKey(p) {
    var ids = ownIds(slideIds(p)).slice().sort().slice(0, 12).join("|"); if (!ids) { return ""; } ids += "#" + String(p.title || "") + (freshK && freshK.get(p) ? "#" + freshK.get(p) : "");
    var a = 0x811c9dc5, b = 0x01000193 ^ ids.length;
    for (var i = 0; i < ids.length; i++) { var c = ids.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; }
    return ("00000000" + a.toString(16)).slice(-8) + ("00000000" + b.toString(16)).slice(-8);
  }
  var otherWarned = "";
  function otherTab(c) {
    if (otherWarned === c) { return; } otherWarned = c;
    CS.App.message("Este curso ya está abierto en otra pestaña", [h("p", { text: "Si lo cambias en las dos, una versión pisará a la otra. Sigue en una sola pestaña." })], [{ label: "Entendido" }]);
  }
  function send(t, id, c) {
    var m = { t: t, de: INST, id: id || TAB };
    if (c) { m.c = c; }
    if (chan) { try { chan.postMessage(m); } catch (e) {  } }
    else if (lsChan) { m.n = ++nMsg; lsSet(LS_MSG, JSON.stringify(m)); }
  }
  function valid(m) {
    return !!m && typeof m === "object" && typeof m.t === "string" && Object.prototype.hasOwnProperty.call(MSGS, m.t) &&
      typeof m.de === "string" && RX_TAB.test(m.de) && m.de !== INST && typeof m.id === "string" && RX_TAB.test(m.id) &&
      (m.t !== "curso" && m.t !== "tambien" || (typeof m.c === "string" && RX_TAB.test(m.c)));
  }
  function onMsg(m) {
    if (!valid(m)) { return; }
    if (m.t === "quien") { if (m.id === TAB && settled) { send("soy"); } return; }
    if (m.t === "curso" || m.t === "tambien") {
      var ed = E(), mk = ed && ed.project ? courseKey(ed.project) : "";
      if (mk && mk === m.c) { if (m.t === "curso") { send("tambien", TAB, mk); } otherTab(mk); }
      return;
    }
    if (m.t === "soy") { var w = waits[m.id]; if (w) { delete waits[m.id]; w.forEach(function (f) { f(true); }); } return; }
    if (blocked && (m.t === "copia" || m.id === blocked.tab)) { schedule(); }
  }
  function alive(id) {
    if (!chan && !lsChan) { return Promise.resolve(false); }
    return new Promise(function (res) {
      var done = false, tm = 0;
      function f(v) { if (done) { return; } done = true; clearTimeout(tm); res(v); }
      (waits[id] = waits[id] || []).push(f);
      tm = setTimeout(function () { var w = waits[id]; if (w) { waits[id] = w.filter(function (x) { return x !== f; }); if (!waits[id].length) { delete waits[id]; } } f(false); }, 800);
      send("quien", id);
    });
  }
  function listen() {
    try { if (window.BroadcastChannel) { chan = new BroadcastChannel("lienzoo-pestanas"); chan.onmessage = function (ev) { onMsg(ev.data); }; } } catch (e) { chan = null; }
    if (!chan) {
      try { localStorage.setItem(LS_MSG, ""); lsChan = true; } catch (e) { lsChan = false; }
      if (lsChan) { window.addEventListener("storage", function (ev) { if (ev.key !== LS_MSG || !ev.newValue || ev.newValue.length > 300) { return; } var m = null; try { m = JSON.parse(ev.newValue); } catch (e) { return; } onMsg(m); }); }
    }
    window.addEventListener("pagehide", function () { send("adios"); });
    return (TAB0 ? alive(TAB) : Promise.resolve(false)).then(function (dup) {
      if (dup) { TAB = rnd(); }
      settled = true;
      try { sessionStorage.setItem(SS_TAB, TAB); } catch (e) {  }
    });
  }
  AS.tab = function () { return TAB; };
  AS.blocked = function () { return !!blocked; };
  function guardCopy() {
    if (!db || recovering || !AS.enabled()) { return Promise.resolve(); }
    var p0 = E() && E().project;
    hold = true; asking = null;
    return AS.get().then(function (r) {
      return claim(r, p0).then(function (c) {
        if (!E() || E().project !== p0 || c === "free") { hold = false; if (pending && E() && E().project === p0) { schedule(0); } return; }
        if (c === "ask") { askReplace(r); return; }
        hold = false; block(c, true);
      });
    }).catch(function () { hold = false; });
  }
  AS.holding = function () { return hold; };
  AS.editorOpened = function () {
    otherWarned = "";
    if (CS.Carpeta) { CS.Carpeta.editorOpened(); }
    setTimeout(function () { var ed = E(), k = ed && ed.project ? courseKey(ed.project) : ""; if (k) { send("curso", TAB, k); } }, 600);
    blocked = null; okOver = 0; guardCopy();  lastSaved = 0; prevSize = 0; dirtySince = 0; videoWarned = false; hideBanner(); paint(); if (AS.enabled()) { if (E().dirty) { AS.changed(); } else { schedule(0); paint(); } } };
})();
