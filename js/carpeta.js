(function () {
  "use strict";
  var CS = window.CS, h = CS.h, $ = CS.$;
  var C = CS.Carpeta = {};
  var FILE = "lienzoo-proyecto.json", MED = "medios", DELAY = 2000;
  var IDB = "lienzoo-carpetas", ST = "ultima", KEY = "ultima", SS_SIGUE = "lienzoo-carpeta-sigue", SS_HUELLA = "lienzoo-carpeta-sigue-h";
  var MAXJSON = 20 * 1048576, RETRY_MS = 10000, wgen = 0;
  var RX_PATH = /^(assets|media|fonts)\/[A-Za-z0-9._-]{1,120}$/, RX_HEX = /^[0-9a-f]{16}$/;
  var dir = null, st = "none", lzc = "", lastText = null, written = new Map(), savedAt = 0, timer = 0, run = null, again = false, opening = false;
  var listeners = [];

  function E() { return CS.Editor; }
  function AS() { return CS.Autosave; }
  function rnd() {
    var a = new Uint8Array(8);
    try { window.crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 8; i++) { a[i] = Math.floor(Math.random() * 256); } }
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  var INST = rnd();

  C.supported = function () {
    try {
      return typeof window.showDirectoryPicker === "function" && !!window.FileSystemFileHandle && "createWritable" in window.FileSystemFileHandle.prototype &&
        window.isSecureContext !== false && window.self === window.top;
    } catch (e) { return false; }
  };
  C.state = function () { return st; };
  C.active = function () { return !!dir; };
  C.name = function () { return dir ? dir.name : ""; };
  C.savedAt = function () { return savedAt; };
  C.warn = function () { return !!dir && (st === "perm" || st === "lost" || st === "busy" || st === "conflict" || st === "error"); };
  C.onChange = function (f) { listeners.push(f); };
  function setState(s) { st = s; listeners.forEach(function (f) { try { f(s); } catch (e) {  } }); if (AS() && AS().paint) { AS().paint(); } }

  var NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    folder: [["path", "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"]],
    monitor: [["rect", { x: 2, y: 3, width: 20, height: 14, rx: 2 }], ["path", "M8 21h8"], ["path", "M12 17v4"]],
    lock: [["rect", { width: 18, height: 11, x: 3, y: 11, rx: 2 }], ["path", "M7 11V7a5 5 0 0 1 10 0v4"]],
    warn: [["path", "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"], ["path", "M12 9v4"], ["path", "M12 17h.01"]],
    download: [["path", "M12 3v12"], ["path", "m7 10 5 5 5-5"], ["path", "M5 21h14"]],
    arrow: [["path", "M5 12h14"], ["path", "m12 5 7 7-7 7"]],
    check: [["path", "M20 6 9 17l-5-5"]],
    dot: [["circle", { cx: 12, cy: 12, r: 5 }]],
    refresh: [["path", "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"], ["path", "M21 3v5h-5"], ["path", "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"], ["path", "M8 16H3v5"]],
    off: [["circle", { cx: 12, cy: 12, r: 9 }]]
  };
  C.icon = function (name, size) {
    var s = document.createElementNS(NS, "svg");
    [["width", size || 20], ["height", size || 20], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["focusable", "false"]].forEach(function (a) { s.setAttribute(a[0], String(a[1])); });
    (ICONS[name] || []).forEach(function (x) {
      var e = document.createElementNS(NS, x[0]);
      if (typeof x[1] === "string") { e.setAttribute("d", x[1]); } else { Object.keys(x[1]).forEach(function (k) { e.setAttribute(k, String(x[1][k])); }); }
      s.appendChild(e);
    });
    return s;
  };

  function db() {
    return new Promise(function (res) {
      try {
        if (!window.indexedDB) { res(null); return; }
        var r = indexedDB.open(IDB, 1);
        r.onupgradeneeded = function () { try { r.result.createObjectStore(ST); } catch (e) {  } };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
        r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function idb(mode, fn) {
    return db().then(function (d) {
      if (!d) { return null; }
      return new Promise(function (res) {
        try {
          var t = d.transaction(ST, mode), r = fn(t.objectStore(ST)), out = null;
          if (r) { r.onsuccess = function () { out = r.result; }; }
          t.oncomplete = function () { d.close(); res(out); };
          t.onerror = t.onabort = function () { d.close(); res(null); };
        } catch (e) { try { d.close(); } catch (e2) {  } res(null); }
      });
    });
  }
  function okRec(r) { return !!r && typeof r === "object" && r.h && r.h.kind === "directory" && typeof r.h.getFileHandle === "function" && typeof r.title === "string" && typeof r.at === "number" && isFinite(r.at); }
  C.last = function () { return idb("readonly", function (s) { return s.get(KEY); }).then(function (r) { return okRec(r) ? r : null; }); };
  function byCourse(k) { return RX_HEX.test(k) ? idb("readonly", function (s) { return s.get("c-" + k); }).then(function (r) { return okRec(r) ? r : null; }) : Promise.resolve(null); }
  function remember(title) {
    if (!dir) { return Promise.resolve(); }
    var rec = { h: dir, title: String(title || "").slice(0, 200), at: Date.now(), lzc: lzc }, k = lzc;
    return idb("readwrite", function (s) { s.put(rec, "c-" + k); return s.put(rec, KEY); });
  }
  C.forget = function (todo) {
    var k = lzc;
    return idb("readwrite", function (s) { if (todo) { return s.clear(); } if (RX_HEX.test(k)) { s.delete("c-" + k); } return s.delete(KEY); }).then(function () { paintRow(); });
  };

  async function perm(hd, ask) {
    if (typeof hd.queryPermission !== "function") { return true; }
    var o = { mode: "readwrite" };
    try {
      if ((await hd.queryPermission(o)) === "granted") { return true; }
      if (!ask || typeof hd.requestPermission !== "function") { return false; }
      return (await hd.requestPermission(o)) === "granted";
    } catch (e) { return false; }
  }
  C.permission = function (hd) { return perm(hd, false); };
  async function readText(hd, n) {
    var fh;
    try { fh = await hd.getFileHandle(n); } catch (e) { if (e && (e.name === "NotFoundError" || e.name === "TypeMismatchError")) { return null; } throw e; }
    return (await fh.getFile()).text();
  }
  async function sizeOf(hd, n) {
    try { return (await (await hd.getFileHandle(n)).getFile()).size; } catch (e) { if (e && e.name === "NotFoundError") { return -1; } throw e; }
  }
  async function writeFile(hd, n, data) {
    var fh = await hd.getFileHandle(n, { create: true }), w = await fh.createWritable();
    try { await w.write(data); await w.close(); } catch (e) { try { await w.abort(); } catch (e2) {  } throw e; }
  }
  var RX_FILE = /^[0-9a-f]{32}\.[a-z0-9]{2,5}$/, RX_OLD = /^(assets|media|fonts)-[A-Za-z0-9._-]{1,120}$/, hashes = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  function medName(p) { return p.replace(/\//g, "-"); }
  var K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function shaBlocks(H, u8, off, end, W) {
    for (var p = off; p < end; p += 64) {
      for (var t = 0; t < 16; t++) { W[t] = (u8[p + 4 * t] << 24) | (u8[p + 4 * t + 1] << 16) | (u8[p + 4 * t + 2] << 8) | u8[p + 4 * t + 3]; }
      for (t = 16; t < 64; t++) { var x = W[t - 15], y = W[t - 2]; W[t] = (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)) + W[t - 7] + W[t - 16] | 0; }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], hh = H[7];
      for (t = 0; t < 64; t++) {
        var t1 = hh + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K256[t] + W[t] | 0;
        var t2 = (((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c)) | 0;
        hh = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
      }
      H[0] = H[0] + a | 0; H[1] = H[1] + b | 0; H[2] = H[2] + c | 0; H[3] = H[3] + d | 0; H[4] = H[4] + e | 0; H[5] = H[5] + f | 0; H[6] = H[6] + g | 0; H[7] = H[7] + hh | 0;
    }
  }
  async function sha256Chunked(blob) {
    var H = new Int32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]), W = new Int32Array(64);
    var CH = 4 * 1048576, n = blob.size, rest = new Uint8Array(0);
    for (var o = 0; o < n; o += CH) {
      var part = new Uint8Array(await blob.slice(o, Math.min(n, o + CH)).arrayBuffer()), u8 = part;
      if (rest.length) { u8 = new Uint8Array(rest.length + part.length); u8.set(rest); u8.set(part, rest.length); }
      var full = u8.length - (u8.length % 64);
      shaBlocks(H, u8, 0, full, W);
      rest = u8.slice(full);
    }
    var padLen = ((rest.length + 9 + 63) >> 6) << 6, fin = new Uint8Array(padLen), bits = n * 8;
    fin.set(rest); fin[rest.length] = 0x80;
    var hi = Math.floor(bits / 4294967296), lo = bits >>> 0;
    fin[padLen - 8] = hi >>> 24; fin[padLen - 7] = hi >>> 16 & 255; fin[padLen - 6] = hi >>> 8 & 255; fin[padLen - 5] = hi & 255;
    fin[padLen - 4] = lo >>> 24; fin[padLen - 3] = lo >>> 16 & 255; fin[padLen - 2] = lo >>> 8 & 255; fin[padLen - 1] = lo & 255;
    shaBlocks(H, fin, 0, padLen, W);
    var out = new Uint8Array(32);
    for (var i = 0; i < 8; i++) { out[4 * i] = H[i] >>> 24; out[4 * i + 1] = H[i] >>> 16 & 255; out[4 * i + 2] = H[i] >>> 8 & 255; out[4 * i + 3] = H[i] & 255; }
    return out;
  }
  async function huella(t) { var d = new Uint8Array(await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))), hx = ""; for (var i = 0; i < d.length; i++) { hx += (d[i] < 16 ? "0" : "") + d[i].toString(16); } return hx; }
  C._sha = sha256Chunked;
  async function hashName(path, blob) {
    var c = hashes && hashes.get(blob); if (c) { return c; }
    var d = blob.size > 16 * 1048576 ? await sha256Chunked(blob) : new Uint8Array(await window.crypto.subtle.digest("SHA-256", await blob.arrayBuffer())), hx = "";
    for (var i = 0; i < 16; i++) { hx += ("0" + d[i].toString(16)).slice(-2); }
    var m = /\.([a-z0-9]{2,5})$/i.exec(path), n = hx + "." + (m ? m[1].toLowerCase() : "bin");
    if (hashes) { hashes.set(blob, n); }
    return n;
  }
  async function medDir(hd) { return hd.getDirectoryHandle(MED, { create: true }); }
  function errState(e) { var n = e && e.name; return n === "NotFoundError" ? "lost" : (n === "NotAllowedError" || n === "SecurityError") ? "perm" : "error"; }

  var chan = null, waits = {};
  try { if (window.BroadcastChannel) { chan = new BroadcastChannel("lienzoo-carpetas"); chan.onmessage = function (ev) { onMsg(ev.data); }; } } catch (e) { chan = null; }
  function isDir(x) { return !!x && typeof x === "object" && x.kind === "directory" && typeof x.isSameEntry === "function"; }
  function onMsg(m) {
    if (!m || typeof m !== "object" || typeof m.de !== "string" || !RX_HEX.test(m.de) || m.de === INST) { return; }
    if (m.t === "quien" && isDir(m.h) && typeof m.q === "string" && RX_HEX.test(m.q)) {
      if (!dir || st === "busy" || st === "none") { return; }
      Promise.resolve(dir.isSameEntry(m.h)).then(function (same) { if (same) { try { chan.postMessage({ t: "mia", de: INST, q: m.q }); } catch (e) {  } } }, function () {});
      return;
    }
    if (m.t === "mia" && typeof m.q === "string" && waits[m.q]) { var f = waits[m.q]; delete waits[m.q]; f(true); }
  }
  function taken(hd) {
    if (!chan) { return Promise.resolve(false); }
    return new Promise(function (res) {
      var q = rnd(), tm = setTimeout(function () { delete waits[q]; res(false); }, 700);
      waits[q] = function (v) { clearTimeout(tm); res(v); };
      try { chan.postMessage({ t: "quien", de: INST, q: q, h: hd }); } catch (e) { clearTimeout(tm); delete waits[q]; res(false); }
    });
  }

  function schedule(ms) { if (!dir || (st !== "ok" && st !== "saving")) { return; } clearTimeout(timer); timer = setTimeout(function () { timer = 0; C.save(); }, ms == null ? DELAY : ms); if (AS() && AS().paint) { AS().paint(); } }
  C.pending = function () { return !!timer || !!run; };
  C.changed = function () { if (dir && !opening) { if (st === "error") { st = "ok"; retries = 0; } schedule(); } };
  C.save = function () {
    if (run) { again = true; return run; }
    clearTimeout(timer); timer = 0;
    function done(ok) { run = null; if (again) { again = false; schedule(300); } if (AS() && AS().paint) { AS().paint(); } listeners.forEach(function (f) { try { f(st); } catch (e) {  } }); return ok; }
    run = write().then(done, function () { return done(false); });
    return run;
  };
  C.flush = async function () {
    if (!dir) { return false; }
    if (timer || again) { clearTimeout(timer); timer = 0; again = false; await C.save(); }
    else if (run) { await run; if (again) { again = false; await C.save(); } }
    return st === "ok" && !timer && !run;
  };
  async function write() {
    var ed = E(), p = ed && ed.project, hd = dir;
    if (!p || !hd || (st !== "ok" && st !== "saving")) { return false; }
    if (p.scormLang || (AS() && AS().holding && AS().holding())) { schedule(); return false; }
    var g = AS() && AS().gen ? AS().gen() : 0;
    wgen++;
    setState("saving");
    try {
      if (!(await perm(hd, false))) { if (dir === hd) { setState("perm"); } return false; }
      var md = await medDir(hd);
      var cur = await readText(hd, FILE);
      if (lastText !== null && cur !== null && cur !== lastText) { if (dir === hd) { setState("conflict"); } return false; }
      var parts = await CS.projectParts(p);
      if (dir !== hd || !E() || E().project !== p) { if (dir === hd) { setState("ok"); schedule(); } return false; }
      var lzm = {}, keep = {};
      for (var i = 0; i < parts.files.length; i++) {
        var f = parts.files[i], n = await hashName(f.name, f.blob);
        lzm[f.name] = n; keep[n] = true;
        if (written.get(n) === f.blob) { continue; }
        if (!written.has(n) && (await sizeOf(md, n)) === f.blob.size) { written.set(n, f.blob); continue; }
        await writeFile(md, n, f.blob);
        written.set(n, f.blob);
      }
      var txt = parts.json.replace(/^\{/, '{"lzc":"' + lzc + '","lzm":' + JSON.stringify(lzm) + ',');
      if (txt.length > MAXJSON) { if (dir === hd) { setState("error"); } return false; }
      var cur2 = await readText(hd, FILE);
      if (lastText !== null && cur2 !== null && cur2 !== lastText) { if (dir === hd) { setState("conflict"); } return false; }
      await writeFile(hd, FILE, txt);
      if (dir !== hd) { return false; }
      lastText = txt; savedAt = Date.now(); retries = 0;
      setState("ok");
      remember(p.title);
      await clean(md, keep, wgen, hd);
      if (AS() && AS().folderSaved) { AS().folderSaved(g); }
      return true;
    } catch (e) {
      if (dir === hd) { setState(errState(e)); if (st === "error") { retry(); } }
      return false;
    }
  }
  async function clean(md, keep, g, hd) {
    try {
      var del = [];
      for await (var ent of md.entries()) { var n = ent[0]; if (ent[1].kind === "file" && !keep[n] && (RX_FILE.test(n) || RX_OLD.test(n))) { del.push(n); } }
      for (var i = 0; i < del.length && st === "ok" && g === wgen && dir === hd; i++) { try { await md.removeEntry(del[i]); written.delete(del[i]); } catch (e) {  } }
    } catch (e) {  }
  }
  var retries = 0, rtimer = 0;
  function retry() {
    if (retries >= 3) { return; }
    retries++; clearTimeout(rtimer);
    rtimer = setTimeout(function () { if (dir && st === "error") { st = "ok"; C.save(); } }, RETRY_MS);
  }
  C._retryMs = function (ms) { RETRY_MS = ms; };

  C.choose = async function () {
    if (!C.supported() || !E() || !E().project) { return false; }
    var hd;
    try { hd = await window.showDirectoryPicker({ id: "lienzoo", mode: "readwrite", startIn: "documents" }); }
    catch (e) { return false; }
    if (!(await perm(hd, true))) { return false; }
    if (await taken(hd)) { await attach(hd, null); setState("busy"); return true; }
    var cur = null;
    try { cur = await readText(hd, FILE); } catch (e) { cur = null; }
    var newer = cur !== null && sameCourseText(cur) && lastText !== null && cur !== lastText;
    var other = cur !== null && !sameCourseText(cur);
    if (newer) {
      var what = await askNewer(cur);
      if (what === "abrir") { return openHere(hd); }
      if (what !== "pisar") { return false; }
    } else if (other) {
      var yes = await new Promise(function (res) {
        var t = titleOf(cur);
        CS.App.message("Esta carpeta ya tiene un curso", [h("p", { text: "En «" + CS.au(hd.name) + "» está guardado «" + (t ? CS.au(t) : CS.dflt("course", CS.uiLang())) + "». Si guardas aquí, se reemplaza." }),
          h("p", { class: "hint", text: "Para tener los dos, elige otra carpeta (una por curso)." })],
          [{ label: "Elegir otra carpeta", ghost: true, on: function () { res(false); } }, { label: "Reemplazarlo", danger: true, on: function () { res(true); } }], false, true, true);
      });
      if (!yes) { return false; }
    }
    await attach(hd, cur);
    await C.save();
    return true;
  };
  function askNewer(cur) {
    var at = 0; try { at = Date.parse(JSON.parse(cur).savedAt) || 0; } catch (e) { at = 0; }
    return new Promise(function (res) {
      CS.App.message("La carpeta tiene cambios más nuevos de este curso", [
        h("p", { text: at && AS() && AS().when ? "Se guardaron " + AS().when(at) + " en otra pestaña u otro ordenador." : "Se guardaron en otra pestaña u otro ordenador." }),
        h("p", { class: "hint", text: "Si guardas aquí lo de esta pestaña, esos cambios se pierden. Si abres la versión de la carpeta, se pierde lo que no esté guardado en esta pestaña." })],
        [{ label: "Abrir la versión de la carpeta", on: function () { res("abrir"); } }, { label: "Guardar aquí lo de esta pestaña", danger: true, on: function () { res("pisar"); } }], false, true, true);
    });
  }
  async function openHere(hd) {
    if (!(await perm(hd, true))) { return false; }
    clearTimeout(timer); timer = 0;
    return openFrom(hd);
  }
  C.openFolderVersion = function () { return dir ? openHere(dir) : Promise.resolve(false); };
  function titleOf(txt) { try { var d = JSON.parse(txt); return d && typeof d.title === "string" ? d.title.slice(0, 200) : ""; } catch (e) { return ""; } }
  function sameCourseText(txt) { try { var d = JSON.parse(txt); return !!lzc && d && d.lzc === lzc; } catch (e) { return false; } }
  async function attach(hd, base) {
    dir = hd; written = new Map(); lastText = base; savedAt = 0;
    if (!lzc) { lzc = rnd(); }
    st = "ok";
    try { sessionStorage.removeItem(SS_SIGUE); } catch (e) {  }
  }
  C.detach = function (forget) {
    clearTimeout(timer); timer = 0; clearTimeout(rtimer); reopen = false;
    dir = null; lastText = null; written = new Map(); savedAt = 0;
    setState("none");
    if (forget) { C.forget(); }
  };
  C.permit = async function () {
    if (!dir) { return false; }
    if (!(await perm(dir, true))) { return false; }
    if (reopen) {
      reopen = false; var hd0 = dir;
      if (!AS() || AS().gen() === reopenGen) { return openFrom(hd0); }
      if (AS().lastNoVideo) {
        var what = await new Promise(function (res) {
          CS.App.message("Has cambiado el curso sin acceso a la carpeta", [h("p", { text: "La copia de este navegador no tiene los vídeos del curso: si guardas estos cambios en la carpeta, los vídeos se quitan del curso." })],
            [{ label: "Guardar copia y abrir la versión de la carpeta", on: function () { res("abrir"); } }, { label: "Guardar los cambios sin los vídeos", danger: true, on: function () { res("pisar"); } }], false, true, true);
        });
        if (what === "abrir") { if (CS.App.saveProject) { await CS.App.saveProject(); } return openFrom(hd0); }
      }
      var cur0; try { cur0 = await readText(hd0, FILE); } catch (e) { setState(errState(e)); return false; }
      if (cur0 !== null && reopenFp && (await huella(cur0)) !== reopenFp) { reopenFp = ""; setState("conflict"); return false; }
      lastText = cur0; reopenFp = "";
      setState("ok"); await C.save(); return st === "ok";
    }
    setState("ok");
    try { var cur = await readText(dir, FILE); if (lastText !== null && cur !== null && cur !== lastText) { setState("conflict"); return false; } } catch (e) { setState(errState(e)); return false; }
    await C.save();
    return st === "ok";
  };

  async function probe(hd) { var it = hd.values(); await it.next(); if (it.return) { try { await it.return(); } catch (e) {  } } }
  async function readFolder(hd) {
    await probe(hd);
    var txt = await readText(hd, FILE);
    if (txt == null) { var e0 = new Error("vacía"); e0.vacia = true; throw e0; }
    if (txt.length > MAXJSON) { var e1 = new Error("grande"); e1.friendly = "El proyecto es demasiado grande."; throw e1; }
    var data;
    try { data = JSON.parse(txt); } catch (e) { var e2 = new Error("json"); e2.friendly = "El proyecto está dañado (lienzoo-proyecto.json no es válido)."; throw e2; }
    var zip = new window.JSZip(), paths = [];
    zip.file("project.json", txt);
    function add(v) { if (typeof v === "string" && RX_PATH.test(v) && paths.indexOf(v) < 0 && paths.length < 2000) { paths.push(v); } }
    if (data && typeof data === "object") {
      if (data.assets && typeof data.assets === "object") { Object.keys(data.assets).forEach(function (k) { add(data.assets[k]); }); }
      if (data.media && typeof data.media === "object") { Object.keys(data.media).forEach(function (k) { add(data.media[k]); }); }
      if (Array.isArray(data.ufonts)) { data.ufonts.forEach(function (f) { if (f && typeof f.id === "string" && typeof f.fmt === "string") { add("fonts/" + f.id + "." + f.fmt); if (f.v && typeof f.v === "object") { ["b", "i", "bi"].forEach(function (k) { var x = f.v[k]; if (x && typeof x.id === "string" && typeof x.fmt === "string") { add("fonts/" + x.id + "." + x.fmt); } }); } } }); }
    }
    var md = null;
    try { md = await hd.getDirectoryHandle(MED); } catch (e) { md = null; }
    var lzm = data && data.lzm && typeof data.lzm === "object" ? data.lzm : {};
    for (var i = 0; md && i < paths.length; i++) {
      var fn = typeof lzm[paths[i]] === "string" && RX_FILE.test(lzm[paths[i]]) ? lzm[paths[i]] : medName(paths[i]);
      try { var f = await (await md.getFileHandle(fn)).getFile(); zip.file(paths[i], f, { binary: true }); } catch (e) {  }
    }
    return { zip: zip, txt: txt, lzc: data && typeof data.lzc === "string" && RX_HEX.test(data.lzc) ? data.lzc : "", title: data && typeof data.title === "string" ? data.title.slice(0, 200) : "" };
  }
  async function openFrom(hd) {
    var r;
    try { r = await readFolder(hd); }
    catch (e) {
      if (e && e.vacia && CS.App.showEmpty) { CS.App.showEmpty("En la carpeta «" + CS.au(hd.name) + "» no hay ningún curso de Lienzoo."); return false; }
      CS.App.showError(e && e.vacia ? "En la carpeta «" + CS.au(hd.name) + "» no hay ningún curso de Lienzoo." : e && e.name === "NotFoundError" ? "No encontramos la carpeta «" + CS.au(hd.name) + "»." : (e && e.friendly) || "No se ha podido abrir la carpeta.");
      return false;
    }
    var busy = await taken(hd);
    opening = true;
    var p;
    try {
      for (var w = 0; w < 50 && CS.App.isBusy && CS.App.isBusy(); w++) { await new Promise(function (ok) { setTimeout(ok, 100); }); }
      p = await CS.App.openZip(r.zip, (r.title || hd.name) + ".lienzoo");
    } finally { opening = false; }
    if (!p) { return false; }
    dir = hd; lzc = r.lzc || rnd(); lastText = r.txt; written = new Map(); savedAt = Date.now();
    setState(busy ? "busy" : "ok");
    if (!busy) { remember(p.title); }
    if (CS.track) { CS.track("carpeta_abierta", { paginas: p.slides.length }); }
    return true;
  }
  C.openPicker = async function () {
    if (!C.supported()) { return false; }
    var hd;
    try { hd = await window.showDirectoryPicker({ id: "lienzoo", mode: "readwrite", startIn: "documents" }); } catch (e) { return false; }
    if (!(await perm(hd, true))) { CS.App.showError("Lienzoo necesita permiso para guardar en la carpeta «" + CS.au(hd.name) + "»."); return false; }
    return openFrom(hd);
  };
  C.resume = async function () {
    var r = await C.last();
    if (!r) { paintRow(); return false; }
    if (!(await perm(r.h, true))) { CS.App.showError("Lienzoo necesita permiso para abrir la carpeta «" + CS.au(r.h.name) + "»."); return false; }
    var ok = await openFrom(r.h);
    if (!ok) {
      var gone = false;
      try { await probe(r.h); } catch (e) { gone = !!e && e.name === "NotFoundError"; }
      if (gone || !(await readText(r.h, FILE).catch(function () { return null; }))) { await C.forget(); paintRow(); }
    }
    return ok;
  };

  C.editorOpened = function () {
    if (opening) { return; }
    var sigue = null;
    try { sigue = sessionStorage.getItem(SS_SIGUE); sessionStorage.removeItem(SS_SIGUE); reopenFp = sessionStorage.getItem(SS_HUELLA) || ""; sessionStorage.removeItem(SS_HUELLA); } catch (e) { sigue = null; reopenFp = ""; }
    if (!/^[0-9a-f]{64}$/.test(reopenFp)) { reopenFp = ""; }
    C.detach(false); lzc = "";
    if (sigue && RX_HEX.test(sigue)) {
      byCourse(sigue).then(function (r) {
        if (!E() || !E().project) { return; }
        if (!r) { lost(); return; }
        perm(r.h, false).then(function (ok) {
          if (!ok) { dir = r.h; lzc = sigue; written = new Map(); savedAt = r.at; lastText = null; reopen = true; reopenGen = AS() ? AS().gen() : 0; setState("perm"); return; }
          openFrom(r.h).then(function (done) { if (!done) { lost(); } });
        });
      });
    }
  };
  var reopen = false, reopenGen = 0, reopenFp = "";
  function lost() {
    CS.App.message("Este curso ya no se guarda en su carpeta", [h("p", { text: "No se ha podido volver a la carpeta del curso. Tu trabajo sigue en este navegador: elige la carpeta otra vez en el estado de guardado (junto al título)." })], [{ label: "Entendido" }]);
  }
  C.closed = function () { C.detach(false); lzc = ""; paintRow(); };
  C.beforeSwitch = async function () {
    if (!dir || st === "busy") { return true; }
    var ok = await C.flush();
    if (ok) { try { sessionStorage.setItem(SS_SIGUE, lzc); if (lastText !== null) { sessionStorage.setItem(SS_HUELLA, await huella(lastText)); } else { sessionStorage.removeItem(SS_HUELLA); } } catch (e) {  } }
    return ok;
  };
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && timer) { C.save(); } });

  var row = null;
  function paintRow() {
    var pick = $("pick"), drop = $("drop");
    if (!pick || !drop || !C.supported()) { return; }
    C.last().then(function (r) {
      if (row) { row.remove(); row = null; }
      if (!r || (E() && E().project)) { return; }
      var when = AS() && AS().when ? AS().when(r.at) : new Date(r.at).toLocaleString();
      var go = h("button", { type: "button", class: "sg", id: "cr-go" }, [
        h("span", { class: "sg-ic", "aria-hidden": "true" }, [C.icon("folder", 18)]),
        h("span", { class: "sg-t" }, ["Seguir con ", h("b", { class: "cr-t", id: "cr-t", text: r.title ? CS.au(r.title) : CS.dflt("course", CS.uiLang()) }), " ", h("small", { class: "cr-w", id: "cr-w", text: "· " + when })]),
        h("span", { class: "sg-ar", "aria-hidden": "true" }, [C.icon("arrow", 16)])
      ]);
      go.addEventListener("click", function () { go.disabled = true; C.resume().then(function () { go.disabled = false; }, function () { go.disabled = false; }); });
      row = h("div", { class: "cr-row-wv", id: "cr-row" }, [go]);
      var alt = pick.querySelector(".alt-start");
      if (alt && alt.parentNode === pick) { alt.after(row); } else { pick.appendChild(row); }
    });
  }
  C.paintRow = paintRow;
  function initStart() {
    if (!C.supported()) { return; }
    var alt = document.querySelector("#pick .alt-start");
    if (alt && !$("opendir")) {
      var b = h("button", { type: "button", class: "linkbtn", id: "opendir", text: "abre la carpeta de un curso" });
      b.addEventListener("click", function () { C.openPicker(); });
      alt.appendChild(h("span", { class: "sep", "aria-hidden": "true", text: "·" }));
      alt.appendChild(b);
    }
    paintRow();
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initStart); } else { initStart(); }
})();
