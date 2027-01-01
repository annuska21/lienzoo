(function () {
  "use strict";
  function lector(blob) {
    var T = 1 << 18, M = new Map(), n = blob.size;
    var trozo = async function (k) { var b = M.get(k); if (!b) { b = new Uint8Array(await blob.slice(k * T, (k + 1) * T).arrayBuffer()); if (M.size > 24) { M.clear(); } M.set(k, b); } return b; };
    return { n: n, lee: async function (a, z) {
      z = Math.min(z, n); if (a < 0 || z < a) { throw new Error("fuera"); }
      if (z - a > 4 * T) { return new Uint8Array(await blob.slice(a, z).arrayBuffer()); }
      var o = new Uint8Array(z - a), i = a; while (i < z) { var k = Math.floor(i / T), b = await trozo(k), d = i - k * T, x = Math.min(b.length - d, z - i); if (x <= 0) { throw new Error("fuera"); } o.set(b.subarray(d, d + x), i - a); i += x; } return o;
    } };
  }
  function nom(b, i) { return String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]); }
  function be(b, i, n) { var v = 0; for (var k = 0; k < n; k++) { v = v * 256 + b[i + k]; } return v; }
  function le(b, i) { return b[i] + b[i + 1] * 256 + b[i + 2] * 65536 + b[i + 3] * 16777216; }
  function parchea(blob, P) {
    if (!P.length) { return null; } P.sort(function (x, y) { return x.a - y.a; }); var o = [], i = 0;
    P.forEach(function (p) { if (p.a < i) { throw new Error("se pisan"); } if (p.a > i) { o.push(blob.slice(i, p.a)); } o.push(p.d); i = p.a + p.d.length; }); if (i > blob.size) { throw new Error("fuera"); } if (i < blob.size) { o.push(blob.slice(i)); } return o;
  }

  var ARRIBA = /^(ftyp|moov|mdat|moof|mfra|sidx|ssix|styp|prft|pdin|emsg|free|skip|wide)$/, PISTA = /^(vide|soun|text|sbtl|subt|clcp|tmcd|hint|auxv|pict)$/;
  async function mp4(blob) {
    var R = lector(blob), P = [], i = 0, moov = null, k, z, h;
    var vacia = async function (a, h, z) { var c = await R.lee(a, a + h), t = nom(c, 4); if (t !== "free") { P.push({ a: a + 4, d: new Uint8Array([102, 114, 101, 101]) }); } if (z > a + h && (await R.lee(a + h, z)).some(function (x) { return x; })) { P.push({ a: a + h, d: new Uint8Array(z - a - h) }); } };
    for (k = 0; i + 8 <= R.n; k++) {
      if (k > 200000) { throw new Error("cajas"); } var c = await R.lee(i, Math.min(i + 16, R.n)), t = nom(c, 4); z = be(c, 0, 4); h = 8; if (z === 1) { z = be(c, 8, 8); h = 16; } else if (z === 0) { z = R.n - i; }
      if (z < h || i + z > R.n) { throw new Error("caja"); }
      if (t === "moov") { if (moov || z > 64 * 1048576) { throw new Error("moov"); } moov = { a: i, h: h, z: z }; }
      else if ((!ARRIBA.test(t) || /^(free|skip|wide)$/.test(t)) && z > h) { if (z > 64 * 1048576) { throw new Error("grande"); } await vacia(i, h, i + z); }
      i += z;
    }
    if (!moov) { throw new Error("sin moov"); }
    var m = await R.lee(moov.a, moov.a + moov.z), antes = m.slice(), fuera = [];
    var hijas = function (a, z, fn) { while (a + 8 <= z) { var t = be(m, a, 4), h = 8; if (t === 1) { t = be(m, a + 8, 8); h = 16; } else if (t === 0) { t = z - a; } if (t < h || a + t > z) { throw new Error("caja"); } fn(nom(m, a + 4), a, h, a + t); a += t; } };
    var borra = function (a, h, z) { m.set([102, 114, 101, 101], a + 4); m.fill(0, a + h, z); }, fecha = function (a, h) { m.fill(0, a + h + 4, a + h + 4 + (m[a + h] === 1 ? 16 : 8)); };
    var muestras = function (a, z) {
      var B = {}; var entra = function (a, z) { hijas(a, z, function (t, a, h, z) { if (/^(mdia|minf|stbl)$/.test(t)) { entra(a + h, z); } else { B[t] = a + h; B[t + "-"] = z; } }); }; entra(a, z);
      var co = B.stco || B.co64, an = B.co64 ? 8 : 4; if (!co || !B.stsz || !B.stsc) { return; }
      var filas = function (t, i, n) { return Math.max(0, Math.min(be(m, B[t] + i - 4, 4), Math.floor((B[t + "-"] - B[t] - i) / n))) || 0; };
      var ct = B.stco ? "stco" : "co64"; if (B.stsz + 12 > B["stsz-"] || co + 8 > B[ct + "-"] || B.stsc + 8 > B["stsc-"]) { throw new Error("tabla"); }
      var fijo = be(m, B.stsz + 4, 4), ns = fijo ? be(m, B.stsz + 8, 4) : filas("stsz", 12, 4), nc = filas(ct, 8, an), nx = filas("stsc", 8, 12), s = 0, x = 0;
      for (var c = 0; c < nc && s < ns; c++) {
        while (x + 1 < nx && be(m, B.stsc + 8 + (x + 1) * 12, 4) <= c + 1) { x++; }
        var por = Math.min(nx ? be(m, B.stsc + 8 + x * 12 + 4, 4) : 1, ns - s), p = be(m, co + 8 + c * an, an), n = 0; if (fijo) { n = fijo * por; s += por; } else { for (var q = 0; q < por; q++, s++) { n += be(m, B.stsz + 12 + s * 4, 4); } }
        if (n) { if (fuera.length >= 300000) { throw new Error("trozos"); } fuera.push([p, n]); }
      }
    };
    hijas(moov.h, m.length, function (t, a, h, z) {
      if (/^(udta|meta|uuid|free|skip)$/.test(t)) { borra(a, h, z); return; } if (t === "mvhd") { fecha(a, h); return; } if (t !== "trak") { return; }
      var tipo = ""; hijas(a + h, z, function (t, a, h, z) { if (t === "mdia") { hijas(a + h, z, function (t, a, h) { if (t === "hdlr") { tipo = nom(m, a + h + 8); } }); } });
      if (!PISTA.test(tipo)) { muestras(a + h, z); borra(a, h, z); return; }
      hijas(a + h, z, function (t, a, h, z) { if (/^(udta|meta|uuid|free|skip)$/.test(t)) { borra(a, h, z); } else if (t === "tkhd") { fecha(a, h); } else if (t === "mdia") { hijas(a + h, z, function (t, a, h, z) { if (t === "mdhd") { fecha(a, h); } else if (/^(udta|meta|uuid)$/.test(t)) { borra(a, h, z); } }); } });
    });
    if (m.some(function (x, i) { return x !== antes[i]; })) { P.push({ a: moov.a, d: m }); }
    fuera.sort(function (x, y) { return x[0] - y[0]; }); var hasta = 0; fuera.forEach(function (f) { var a = Math.max(f[0], hasta), z = f[0] + f[1]; if (z <= a) { return; } if (a < 8 || z > R.n || (a < moov.a + moov.z && z > moov.a)) { throw new Error("muestra"); } P.push({ a: a, d: new Uint8Array(z - a) }); hasta = z; });
    return parchea(blob, P);
  }

  var FUERA_WEBM = { 0x1254C367: 1, 0x1941A469: 1 }, FUERA_INFO = { 0x7BA9: 1, 0x4461: 1, 0x7384: 1, 0x3CB923: 1, 0x3C83AB: 1, 0x3EB923: 1, 0x3E83BB: 1, 0x73A4: 1, 0x4444: 1, 0xBF: 1 }, NIVEL1 = { 0x114D9B74: 1, 0x1549A966: 1, 0x1654AE6B: 1, 0x1F43B675: 1, 0x1C53BB6B: 1, 0x1254C367: 1, 0x1941A469: 1, 0x1043A770: 1 };
  async function webm(blob) {
    var R = lector(blob), P = [], k = 0;
    var elem = async function (i, tope) {
      if (++k > 3000000) { throw new Error("elementos"); } var b = await R.lee(i, Math.min(i + 12, tope)), n = 1, x = b[0]; if (!x) { throw new Error("id"); } while (!(x & 0x80)) { x <<= 1; n++; } if (n > 4) { throw new Error("id"); }
      var id = be(b, 0, n), l = 1, y = b[n]; if (!y) { throw new Error("tamaño"); } while (!(y & 0x80)) { y <<= 1; l++; } var s = b[n] & (0xFF >> l), sin = s === (0xFF >> l); for (var q = 1; q < l; q++) { s = s * 256 + b[n + q]; if (b[n + q] !== 255) { sin = false; } }
      if (n + l > b.length) { throw new Error("corto"); } return { id: id, a: i, d: i + n + l, z: sin ? -1 : i + n + l + s };
    };
    var hueco = function (e) { var n = e.z - e.a, d, l = 1, s; if (n < 2) { throw new Error("hueco"); } while (l < 8 && n - 1 - l > Math.pow(2, 7 * l) - 2) { l++; } s = n - 1 - l; d = new Uint8Array(n); d[0] = 0xEC; for (var q = l; q > 0; q--) { d[q] = s % 256; s = Math.floor(s / 256); } d[1] |= 0x80 >> (l - 1); P.push({ a: e.a, d: d }); };
    var i = 0, seg = null; while (i < R.n) { var e = await elem(i, R.n); if (e.id === 0x18538067) { seg = e; break; } if (e.z < 0) { throw new Error("cabecera"); } i = e.z; } if (!seg) { throw new Error("segmento"); }
    var fin = seg.z < 0 ? R.n : Math.min(seg.z, R.n); i = seg.d;
    while (i < fin) {
      var x = await elem(i, fin);
      if (x.z < 0) { if (x.id !== 0x1F43B675) { throw new Error("sin tamaño"); } i = x.d; while (i < fin) { var h = await elem(i, fin); if (NIVEL1[h.id]) { break; } if (h.z < 0) { throw new Error("sin tamaño"); } i = h.z; } continue; }
      if (x.z > fin) { if (x.id === 0x1F43B675) { break; } throw new Error("cortado"); }
      if (FUERA_WEBM[x.id]) { hueco(x); }
      else if (x.id === 0x1549A966) { for (var j = x.d; j < x.z;) { var f = await elem(j, x.z); if (f.z < 0 || f.z > x.z) { throw new Error("info"); } if (FUERA_INFO[f.id]) { hueco(f); } j = f.z; } }
      else if (x.id === 0x1654AE6B) { for (var a = x.d; a < x.z;) { var t = await elem(a, x.z); if (t.z < 0 || t.z > x.z) { throw new Error("pista"); } if (t.id === 0xAE) { for (var c = t.d; c < t.z;) { var g = await elem(c, t.z); if (g.z < 0 || g.z > t.z) { throw new Error("pista"); } if (g.id === 0x536E || g.id === 0xBF) { hueco(g); } c = g.z; } } else if (t.id === 0xBF) { hueco(t); } a = t.z; } }
      i = x.z;
    }
    if (seg.z >= 0 && seg.z < R.n) { return corta(blob, P, seg.z); }
    return parchea(blob, P);
  }
  function corta(blob, P, z) { var o = parchea(blob, P); return [new Blob(o || [blob]).slice(0, z)]; }

  var CRC = null;
  function crcOgg(b) { if (!CRC) { CRC = new Uint32Array(256); for (var i = 0; i < 256; i++) { var r = i << 24; for (var j = 0; j < 8; j++) { r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; } CRC[i] = r >>> 0; } } var c = 0; for (var k = 0; k < b.length; k++) { c = ((c << 8) ^ CRC[((c >>> 24) ^ b[k]) & 255]) >>> 0; } return c; }
  async function ogg(blob) {
    var R = lector(blob), i = 0, S = {}, P = [], pag = 0;
    while (i + 27 <= R.n && pag++ < 4000) {
      var c = await R.lee(i, i + 27); if (nom(c, 0) !== "OggS") { throw new Error("página"); } var n = c[26], T = await R.lee(i + 27, i + 27 + n), d = 27 + n, l = 0; T.forEach(function (x) { l += x; });
      var b = (await R.lee(i, i + d + l)).slice(), id = le(c, 14), s = S[id] || (S[id] = { n: 0, L: [], t: 0, pag: [] }); if (b.length < d + l) { throw new Error("corta"); }
      if (s.n < 2) { var p = d, usa = false; for (var q = 0; q < n && s.n < 2; q++) { if (s.n === 1) { if (T[q]) { s.L.push({ i: s.t, z: s.t + T[q], g: s.pag.length, p: p }); s.t += T[q]; } if (s.t > 33554432) { throw new Error("comentarios"); } usa = true; } p += T[q]; if (T[q] < 255) { s.n++; } } if (usa) { s.pag.push({ a: i, b: b }); } }
      else if (Object.keys(S).every(function (k) { return S[k].n >= 2; })) { break; }
      i += d + l;
    }
    Object.keys(S).forEach(function (k) {
      var s = S[k], L = s.L, total = s.t, u = 0, en = function (i) { if (!(i >= 0 && i < total)) { throw new Error("fuera"); } while (i < L[u].i) { u--; } while (i >= L[u].z) { u++; } return L[u]; }, v = function (i) { var e = en(i); return s.pag[e.g].b[e.p + i - e.i]; }, pon = function (i, x) { var e = en(i); s.pag[e.g].b[e.p + i - e.i] = x; }, n4 = function (i) { return v(i) + v(i + 1) * 256 + v(i + 2) * 65536 + v(i + 3) * 16777216; }, cab = ""; if (s.n < 2 || total < 16) { throw new Error("comentarios"); }
      for (var i = 0; i < 8; i++) { cab += String.fromCharCode(v(i)); } i = cab === "OpusTags" ? 8 : cab.slice(0, 7) === "\u0003vorbis" ? 7 : 0; if (!i) { throw new Error("códec"); }
      i += 4 + n4(i); var n = n4(i), fin = cab === "OpusTags" ? total : total - 1, cambia = false; i += 4;
      for (var c = 0; c < n; c++) { var t = n4(i); i += 4; if (i + t > total) { throw new Error("comentario"); } for (var y = 0; y < t; y++) { var x = y === 0 && t > 1 ? 88 : y === 1 ? 61 : 32; if (v(i + y) !== x) { pon(i + y, x); cambia = true; } } i += t; }
      if (cab === "OpusTags") { for (; i < fin; i++) { if (v(i)) { pon(i, 0); cambia = true; } } }
      if (cambia) { s.pag.forEach(function (p) { p.b.fill(0, 22, 26); var c = crcOgg(p.b); p.b[22] = c & 255; p.b[23] = c >>> 8 & 255; p.b[24] = c >>> 16 & 255; p.b[25] = c >>> 24; P.push({ a: p.a, d: p.b }); }); }
    });
    return parchea(blob, P);
  }

  async function mp3(blob) {
    var R = lector(blob), a = 0, z = R.n, b; for (var k = 0; k < 20 && a + 10 < z; k++) { b = await R.lee(a, a + 10); if (String.fromCharCode(b[0], b[1], b[2]) !== "ID3") { break; } a += 10 + b[6] * 2097152 + b[7] * 16384 + b[8] * 128 + b[9] + (b[5] & 16 ? 10 : 0); }
    if (a >= z) { throw new Error("vacío"); }
    for (k = 0; k < 4; k++) {
      if (z - a > 128) { b = await R.lee(z - 128, z); if (String.fromCharCode(b[0], b[1], b[2]) === "TAG") { z -= 128; if (z - a > 227 && nom(await R.lee(z - 227, z), 0) === "TAG+") { z -= 227; } continue; } }
      if (z - a > 32) { b = await R.lee(z - 32, z); if (nom(b, 0) + nom(b, 4) === "APETAGEX") { var t = le(b, 12) + (b[23] & 128 ? 32 : 0); if (t >= 32 && t < z - a) { z -= t; continue; } } }
      if (z - a > 15) { b = await R.lee(z - 15, z); if (String.fromCharCode.apply(null, b.subarray(6)) === "LYRICS200") { var y = parseInt(String.fromCharCode.apply(null, b.subarray(0, 6)), 10) + 15; if (y > 15 && y < z - a) { z -= y; continue; } } } break;
    }
    return a || z < R.n ? [blob.slice(a, z)] : null;
  }
  async function wav(blob) {
    var R = lector(blob), c = await R.lee(0, 12), i = 12, S = [], t = 4, quita = 0; if (nom(c, 0) !== "RIFF" || nom(c, 8) !== "WAVE") { throw new Error("wav"); }
    while (i + 8 <= R.n) { if (S.length + quita > 100000) { throw new Error("trozos"); } var b = await R.lee(i, i + 8), n = le(b, 4), k = nom(b, 0), z = i + 8 + n; if (z > R.n) { throw new Error("trozo"); } var f = Math.min(z + (n & 1), R.n); if (/^(fmt |fact|data)$/.test(k)) { S.push(blob.slice(i, f)); t += f - i; } else { quita++; } i = f; }
    if (i < R.n) { quita++; } if (!quita) { return null; } if (S.length < 2) { throw new Error("wav"); } var h = c.slice(); h[4] = t & 255; h[5] = t >>> 8 & 255; h[6] = t >>> 16 & 255; h[7] = t >>> 24; return [h].concat(S);
  }
  async function flac(blob) {
    var R = lector(blob), i = 4, S = [], quita = 0, c = await R.lee(0, 4), u = false; if (nom(c, 0) !== "fLaC") { throw new Error("flac"); }
    while (!u) { if (S.length + quita > 100000) { throw new Error("bloques"); } var b = await R.lee(i, i + 4), z = i + 4 + be(b, 1, 3), t = b[0] & 127; u = !!(b[0] & 128); if (z > R.n) { throw new Error("bloque"); } if (t === 0 || t === 3) { var x = (await R.lee(i, z)).slice(); x[0] = t; S.push(x); } else { quita++; } i = z; }
    if (!quita) { return null; } if (!S.length) { throw new Error("flac"); } S[S.length - 1][0] |= 128; return [c].concat(S, [blob.slice(i)]);
  }
  async function quita(blob, tipo) {
    var o = null, t = String(tipo || blob.type), c;
    try {
      c = await lector(blob).lee(0, Math.min(12, blob.size));
      if (/^(ftyp|moov|mdat|free|skip|wide|pnot)$/.test(nom(c, 4))) { o = await mp4(blob); }
      else if (be(c, 0, 4) === 0x1A45DFA3) { o = await webm(blob); }
      else if (nom(c, 0) === "OggS") { o = await ogg(blob); }
      else if (nom(c, 0) === "RIFF") { o = await wav(blob); }
      else if (nom(c, 0) === "fLaC") { o = await flac(blob); }
      else if (String.fromCharCode(c[0], c[1], c[2]) === "ID3" || (c[0] === 255 && (c[1] & 224) === 224) || /mpeg|mp3|aac/.test(t)) { o = await mp3(blob); if (o && nom(await lector(o[0]).lee(0, 4), 0) === "fLaC") { o = await flac(o[0]) || o; } }
    } catch (e) { o = null; }
    return o ? new Blob(o, { type: blob.type || t }) : blob;
  }
  if (window.CS) { window.CS.sinDatos = quita; } if (window.LzAvatares) { window.LzAvatares.limpio = quita; }
})();
