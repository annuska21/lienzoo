(function () {
  "use strict";
  var CS = window.CS;

  function cols(ws) { var x = 0; return ws.map(function (w) { var c = [x, 0, w, 1]; x += w; return c; }); }
  function rows(hs) { var y = 0; return hs.map(function (hh) { var c = [0, y, 1, hh]; y += hh; return c; }); }
  var T = 1 / 3;
  var LAYOUTS = [
    { id: "1", n: 1, name: "Una celda", cells: [[0, 0, 1, 1]] },
    { id: "2v-50", n: 2, name: "Dos columnas 50/50", cells: cols([0.5, 0.5]) },
    { id: "2v-33", n: 2, name: "Dos columnas 33/67", cells: cols([T, 1 - T]) },
    { id: "2v-67", n: 2, name: "Dos columnas 67/33", cells: cols([1 - T, T]) },
    { id: "2v-25", n: 2, name: "Dos columnas 25/75", cells: cols([0.25, 0.75]) },
    { id: "2v-75", n: 2, name: "Dos columnas 75/25", cells: cols([0.75, 0.25]) },
    { id: "2h-50", n: 2, name: "Dos filas 50/50", cells: rows([0.5, 0.5]) },
    { id: "2h-33", n: 2, name: "Dos filas 33/67", cells: rows([T, 1 - T]) },
    { id: "2h-67", n: 2, name: "Dos filas 67/33", cells: rows([1 - T, T]) },
    { id: "2h-25", n: 2, name: "Dos filas 25/75", cells: rows([0.25, 0.75]) },
    { id: "3v", n: 3, name: "Tres columnas", cells: cols([T, T, T]) },
    { id: "3v-25", n: 3, name: "Tres columnas 25/50/25", cells: cols([0.25, 0.5, 0.25]) },
    { id: "3h", n: 3, name: "Tres filas", cells: rows([T, T, T]) },
    { id: "3-l1r2", n: 3, name: "Una a la izquierda y dos a la derecha", cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
    { id: "3-l2r1", n: 3, name: "Dos a la izquierda y una a la derecha", cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 1], [0, 0.5, 0.5, 0.5]] },
    { id: "3-t1b2", n: 3, name: "Una arriba y dos abajo", cells: [[0, 0, 1, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
    { id: "3-t2b1", n: 3, name: "Dos arriba y una abajo", cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 1, 0.5]] },
    { id: "3-t25", n: 3, name: "Título arriba y dos columnas", cells: [[0, 0, 1, 0.3], [0, 0.3, 0.5, 0.7], [0.5, 0.3, 0.5, 0.7]] },
    { id: "4g", n: 4, name: "Cuadrícula 2 × 2", cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
    { id: "4v", n: 4, name: "Cuatro columnas", cells: cols([0.25, 0.25, 0.25, 0.25]) },
    { id: "4h", n: 4, name: "Cuatro filas", cells: rows([0.25, 0.25, 0.25, 0.25]) },
    { id: "4-t1b3", n: 4, name: "Una arriba y tres abajo", cells: [[0, 0, 1, 0.4], [0, 0.4, T, 0.6], [T, 0.4, T, 0.6], [2 * T, 0.4, T, 0.6]] },
    { id: "4-l1r3", n: 4, name: "Una a la izquierda y tres a la derecha", cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, T], [0.5, T, 0.5, T], [0.5, 2 * T, 0.5, T]] },
    { id: "5-t2b3", n: 5, name: "Dos arriba y tres abajo", cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, T, 0.5], [T, 0.5, T, 0.5], [2 * T, 0.5, T, 0.5]] },
    { id: "5-l1r4", n: 5, name: "Una a la izquierda y cuatro a la derecha", cells: [[0, 0, 0.5, 1], [0.5, 0, 0.25, 0.5], [0.75, 0, 0.25, 0.5], [0.5, 0.5, 0.25, 0.5], [0.75, 0.5, 0.25, 0.5]] },
    { id: "5-t1b4", n: 5, name: "Título arriba y cuatro abajo", cells: [[0, 0, 1, 0.3], [0, 0.3, 0.25, 0.7], [0.25, 0.3, 0.25, 0.7], [0.5, 0.3, 0.25, 0.7], [0.75, 0.3, 0.25, 0.7]] },
    { id: "6g", n: 6, name: "Cuadrícula 3 × 2", cells: [[0, 0, T, 0.5], [T, 0, T, 0.5], [2 * T, 0, T, 0.5], [0, 0.5, T, 0.5], [T, 0.5, T, 0.5], [2 * T, 0.5, T, 0.5]] },
    { id: "6g2", n: 6, name: "Cuadrícula 2 × 3", cells: [[0, 0, 0.5, T], [0.5, 0, 0.5, T], [0, T, 0.5, T], [0.5, T, 0.5, T], [0, 2 * T, 0.5, T], [0.5, 2 * T, 0.5, T]] },
    { id: "8g", n: 8, name: "Cuadrícula 4 × 2", cells: [[0, 0, 0.25, 0.5], [0.25, 0, 0.25, 0.5], [0.5, 0, 0.25, 0.5], [0.75, 0, 0.25, 0.5], [0, 0.5, 0.25, 0.5], [0.25, 0.5, 0.25, 0.5], [0.5, 0.5, 0.25, 0.5], [0.75, 0.5, 0.25, 0.5]] }
  ];
  CS.TF_H = 0.14;
  function tf(id, nCols, p, name) {
    var H0 = CS.TF_H, top = H0 + p, cells = [[0, 0, 1, H0]];
    if (p) { cells.push([0, H0, 1, p]); }
    for (var i = 0; i < nCols; i++) { cells.push([i / nCols, top, 1 / nCols, 1 - top]); }
    var ip = { 0: 0, 0.14: 5 / 42, 0.22: 10 / 42, 0.3: 15 / 42 }[p], it = 8 / 42, icon = [[0, 0, 1, it]];
    if (p) { icon.push([0, it, 1, ip]); }
    for (var j = 0; j < nCols; j++) { icon.push([j / nCols, it + ip, 1 / nCols, 1 - it - ip]); }
    LAYOUTS.push({ id: id, n: cells.length, name: name, cells: cells, icon: icon, tf: { p: p, cols: nCols } });
  }
  tf("2-tf", 1, 0, "Título fino y un bloque");
  tf("3-tf", 2, 0, "Título fino y dos columnas");
  tf("4-tf14", 2, 0.14, "Título fino, párrafo corto (14 %) y dos columnas");
  tf("4-tf22", 2, 0.22, "Título fino, párrafo medio (22 %) y dos columnas");
  tf("4-tf30", 2, 0.3, "Título fino, párrafo largo (30 %) y dos columnas");
  tf("5-tf14", 3, 0.14, "Título fino, párrafo corto (14 %) y tres columnas");
  tf("5-tf22", 3, 0.22, "Título fino, párrafo medio (22 %) y tres columnas");
  tf("5-tf30", 3, 0.3, "Título fino, párrafo largo (30 %) y tres columnas");
  var BY_ID = Object.create(null);
  LAYOUTS.forEach(function (l) { BY_ID[l.id] = l; });
  CS.LAYOUTS = LAYOUTS;
  CS.layout = function (id) { return BY_ID[id] || BY_ID["1"]; };
  CS.MAX_CELLS = 8;

  CS.THEME_FONTS = [
    { name: "Manrope", file: "manrope", bold: true, serif: false },
    { name: "Inter", file: "inter", bold: true, serif: false },
    { name: "Nunito", file: "nunito", bold: true, serif: false },
    { name: "Montserrat", file: "montserrat", bold: true, serif: false },
    { name: "Atkinson Hyperlegible", file: "atkinson-hyperlegible", bold: true, serif: false },
    { name: "DM Serif Display", file: "dm-serif-display", bold: false, serif: true },
    { name: "Lora", file: "lora", bold: true, serif: true },
    { name: "Merriweather", file: "merriweather", bold: true, serif: true },
    { name: "Source Sans 3", file: "source-sans-3", extra: true, bold: true, serif: false },
    { name: "Figtree", file: "figtree", extra: true, bold: true, serif: false },
    { name: "Lexend", file: "lexend", extra: true, bold: true, serif: false },
    { name: "Fraunces", file: "fraunces", extra: true, bold: true, serif: true },
    { name: "Source Serif 4", file: "source-serif-4", extra: true, bold: true, serif: true }
  ];
  var FONT_BY_NAME = Object.create(null);
  CS.THEME_FONTS.forEach(function (f) { FONT_BY_NAME[f.name] = f; });
  CS.themeFont = function (name) {
    if (FONT_BY_NAME[name]) { return FONT_BY_NAME[name]; }
    return CS.UFonts && CS.UFonts.usable(name) ? { name: name, user: true, bold: true, serif: false } : null;
  };
  CS.THEME_PRESETS = [
    { name: "Azul y lima", primary: "#1a73c9", secondary: "#c7d129", bg: "#ffffff", text: "#141414", fontHead: "DM Serif Display", fontBody: "Manrope" },
    { name: "Lima", id: "curiosea", primary: "#c7d129", secondary: "#c7d129", bg: "#faf9f4", text: "#141414", fontHead: "DM Serif Display", fontBody: "Manrope" },
    { name: "Azul profesional", primary: "#1a5fb4", secondary: "#f6c453", bg: "#ffffff", text: "#1f2937", fontHead: "Montserrat", fontBody: "Inter" },
    { name: "Salud", primary: "#0f766e", secondary: "#99e2d8", bg: "#f6fbfa", text: "#0f172a", fontHead: "Nunito", fontBody: "Nunito" },
    { name: "Editorial", primary: "#9a3412", secondary: "#fcd9a8", bg: "#fffbf5", text: "#1c1917", fontHead: "Merriweather", fontBody: "Lora" },
    { name: "Máxima legibilidad", primary: "#1d4ed8", secondary: "#fde047", bg: "#ffffff", text: "#000000", fontHead: "Atkinson Hyperlegible", fontBody: "Atkinson Hyperlegible" },
    { name: "Noche", primary: "#c4b5fd", secondary: "#f9a8d4", bg: "#111827", text: "#f9fafb", fontHead: "Montserrat", fontBody: "Inter" }
  ];
  CS.THEME_COMBOS = [
    { id: "lima", name: "Lima", primary: "#a8eb58", secondary: "#191919", text: "#191919" },
    { id: "oceano", name: "Océano", primary: "#1f5fad", secondary: "#f2a33a", text: "#1b2430" },
    { id: "bosque", name: "Bosque", primary: "#2e7d4f", secondary: "#e8d27a", text: "#17231c" },
    { id: "terracota", name: "Terracota", primary: "#c2551f", secondary: "#2b3a55", text: "#2a1c15" },
    { id: "grafito", name: "Grafito", primary: "#33363b", secondary: "#a8eb58", text: "#191919" }
  ];
  var LIMA = "#a8eb58", HUESO = "#faf8f4";
  function tinte(t) { return CS.mix(t.primary, "#ffffff", 0.92); }
  CS.softBg = function (t) { return t.primary === LIMA ? HUESO : tinte(t); };
  CS.isSoftBg = function (t) { return t.bg === CS.softBg(t) || t.bg === tinte(t); };
  CS.THEME_TYPES = [
    { id: "moderna", name: "Moderna", desc: "Limpia, como en las aplicaciones.", fontHead: "Source Sans 3", fontBody: "Source Sans 3" },
    { id: "editorial", name: "Editorial", desc: "Títulos elegantes con serifa.", fontHead: "Fraunces", fontBody: "Source Sans 3" },
    { id: "amable", name: "Amable", desc: "Letras suaves y redondeadas.", fontHead: "Nunito", fontBody: "Nunito" }
  ];
  CS.THEME_CORNERS = [{ id: "rectas", name: "Rectas", radius: 0 }, { id: "suaves", name: "Suaves", radius: 12 }, { id: "redondas", name: "Redondas", radius: 24 }];
  CS.DEFAULT_THEME = { primary: "#1a73c9", secondary: "#c7d129", bg: "#ffffff", text: "#141414", fontHead: "DM Serif Display", fontBody: "Manrope", margin: 24, radius: 12 };
  CS.cleanTheme = function (t, accent) {
    t = t && typeof t === "object" ? t : {};
    var d = CS.DEFAULT_THEME;
    var out = {
      primary: CS.color(t.primary, CS.color(accent, d.primary)), secondary: CS.color(t.secondary, d.secondary),
      bg: CS.color(t.bg, d.bg), text: CS.color(t.text, d.text),
      fontHead: okFont(t.fontHead) ? t.fontHead : d.fontHead, fontBody: okFont(t.fontBody) ? t.fontBody : d.fontBody,
      margin: Math.round(CS.num(t.margin, 0, 60, d.margin)), radius: Math.round(CS.num(t.radius, 0, 40, d.radius))
    };
    var fb = t.fbase;
    if (fb && typeof fb === "object" && okFont(fb.h) && okFont(fb.b) && (fb.h !== out.fontHead || fb.b !== out.fontBody)) { out.fbase = { h: fb.h, b: fb.b }; }
    return out;
  };
  function okFont(v) { return typeof v === "string" && (!!FONT_BY_NAME[v] || !!(CS.UFonts && CS.UFonts.allowFam(v))); }
  CS.loadThemeFonts = function (theme) {
    return CS.loadFonts([theme.fontHead, theme.fontBody]);
  };

  function lum(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  CS.contrast = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  CS.onColor = function (bg) { return CS.contrast(bg, "#ffffff") >= CS.contrast(bg, "#141414") ? "#ffffff" : "#141414"; };
  CS.mix = function (a, b, t) {
    return "#" + [1, 3, 5].map(function (i) {
      var v = Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t);
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  };
  CS.readable = function (color, bg) {
    var c = color, guard = 0, dark = lum(bg) > 0.18;
    while (CS.contrast(c, bg) < 4.5 && guard < 24) { c = CS.mix(c, dark ? "#000000" : "#ffffff", 0.12); guard++; }
    return c;
  };

  CS.hexColor = function (raw) {
    if (typeof raw !== "string") { return null; }
    raw = raw.trim(); if (raw.length > 7) { return null; }
    var m = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.exec(raw);
    if (!m) { return null; }
    var x = m[1].length === 3 ? m[1].replace(/(.)/g, "$1$1") : m[1];
    return "#" + x.toLowerCase();
  };
  CS.labelContrast = function (c) { return Math.max(CS.contrast(c, "#ffffff"), CS.contrast(c, "#141414")); };
  function hsl(hex) {
    var r = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; }), mx = Math.max.apply(null, r), mn = Math.min.apply(null, r), l = (mx + mn) / 2, d = mx - mn, hh = 0, sat = 0;
    if (d) { sat = d / (1 - Math.abs(2 * l - 1)); hh = mx === r[0] ? ((r[1] - r[2]) / d + 6) % 6 : mx === r[1] ? (r[2] - r[0]) / d + 2 : (r[0] - r[1]) / d + 4; }
    return [hh, sat, l];
  }
  function fromHsl(hh, sat, l) {
    var c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs(hh % 2 - 1)), m = l - c / 2, t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(hh) % 6];
    return "#" + t.map(function (v) { var q = Math.max(0, Math.min(255, Math.round((v + m) * 255))); return (q < 16 ? "0" : "") + q.toString(16); }).join("");
  }
  CS.nearestReadable = function (color, against, min) {
    var ok = function (c) { return (against ? CS.contrast(c, against) : CS.labelContrast(c)) >= min; };
    if (ok(color)) { return color; }
    var a = hsl(color);
    for (var d = 0.005; d <= 1.0001; d += 0.005) {
      var dn = a[2] - d >= 0 ? fromHsl(a[0], a[1], a[2] - d) : null, up = a[2] + d <= 1 ? fromHsl(a[0], a[1], a[2] + d) : null;
      var okD = dn && ok(dn), okU = up && ok(up);
      if (okD && okU) { return CS.contrast(dn, color) <= CS.contrast(up, color) ? dn : up; }
      if (okD) { return dn; } if (okU) { return up; }
    }
    return against ? CS.onColor(against) : "#141414";
  };

  CS.textOn = function (color, bg) { return !bg || CS.contrast(color, bg) >= 4.5 ? color : CS.onColor(bg); };
  CS.cellColors = function (el, theme, slideBg) {
    var kind = el.kind, bg = null;
    if (el.bg) { bg = el.bg; }
    else if (kind === "link") { bg = CS.mix(theme.primary, "#ffffff", 0.88); }
    else if (kind === "quiz") { bg = slideBg && lum(slideBg) < 0.2 && window.CurioseaScorm ? CS.ixColors(slideBg, theme.primary).card : "#ffffff"; }
    else if (kind === "card") { bg = CS.cardFrontDefault(theme); }
    var under = bg || slideBg;
    var text = el.color || (bg ? CS.onColor(bg) : theme.text);
    if (!el.color && !bg) { text = CS.textOn(theme.text, under); }
    var bx = kind === "text" ? CS.boxColors(el, theme, under || "#ffffff") : null, ey = null;
    if (bx) {
      ey = CS.readable(theme.primary, under || "#ffffff");
      if (bx.fill) { under = bx.fill; text = el.color && CS.contrast(el.color, bx.fill) >= 4.5 ? el.color : CS.textOn(theme.text, bx.fill); }
    }
    return {
      bx: bx, ey: ey,
      bg: bg, text: text,
      tPri: CS.readable(theme.primary, under), tSec: CS.readable(theme.secondary, under),
      accent: CS.readable(theme.primary, under),
      button: theme.primary, onButton: CS.onColor(theme.primary),
      back: el.backBg || CS.cardBackDefault(theme), onBack: el.backColor || CS.onColor(el.backBg || CS.cardBackDefault(theme)),
      flip: CS.darkDetail(theme) ? null : CS.readable(theme.primary, "#fbfaf7")
    };
  };

  CS.BOX_STYLES = ["box", "round", "note", "line", "label", "bubble"];
  CS.BOX_TONES = ["white", "sec"];
  CS.boxColors = function (el, th, under) {
    var st = el && CS.BOX_STYLES.indexOf(el.box) >= 0 ? el.box : null;
    if (!st) { return null; }
    var dark = lum(under) < 0.2, tone = CS.BOX_TONES.indexOf(el.boxc) >= 0 ? el.boxc : null, fill;
    if (st === "line") { return { s: st, fill: null, line: CS.readable(th.primary, under) }; }
    if (tone === "white") { fill = "#ffffff"; }
    else if (tone === "sec") { fill = th.secondary; }
    else if (st === "note") { fill = dark ? CS.mix(under, th.secondary, 0.3) : CS.mix(th.secondary, "#ffffff", 0.62); }
    else { fill = dark ? CS.mix(under, th.primary, 0.16) : CS.mix(th.primary, "#ffffff", 0.93); }
    var fg = CS.textOn(th.text, fill);
    return { s: st, fill: fill, line: st === "box" ? CS.mix(fg, fill, 0.45) : (st === "note" ? CS.mix(fill, fg, 0.25) : null) };
  };
  CS.bandColor = function (th, step) {
    var out = [];
    [th.primary, th.secondary, CS.mix(th.primary, th.text, 0.4), CS.mix(th.secondary, th.text, 0.45)].forEach(function (c) {
      var g = 0; while (out.some(function (o) { return CS.contrast(o, c) < 1.3; }) && g++ < 10) { c = CS.mix(c, lum(c) > 0.25 ? "#141414" : "#ffffff", 0.16); }
      out.push(c);
    });
    var bg = out[(Math.max(1, step || 1) - 1) % out.length], fg = CS.onColor(bg), n = 0;
    while (CS.contrast(fg, bg) < 4.6 && n++ < 40) { bg = CS.mix(bg, "#141414", 0.05); fg = CS.onColor(bg); }
    return { bg: bg, fg: fg };
  };
  CS.bandStep = function (project, slide, el) {
    if (!el || el.box !== "label") { return 0; }
    if (el.bandc === "p") { return 1; }
    var m = /^\s*(\d{1,2})(?!\d)/.exec(el.title || "");
    if (m && +m[1] > 0) { return +m[1]; }
    var hasL = function (s) { return !!s && s.type === "layout" && (s.cells || []).some(function (c) { return c && c.kind === "text" && c.box === "label"; }); };
    var i = project && project.slides ? project.slides.indexOf(slide) : -1, n = 1;
    while (i > 0 && hasL(project.slides[i - 1])) { n++; i--; }
    return n;
  };

  CS.THEME_TOKENS = ["primary", "dark", "tint", "p0", "p1", "p2", "p3"];
  CS.themeToken = function (t, th) {
    if (!th) { return null; }
    if (t === "primary") { return th.primary; }
    if (t === "dark") { return CS.contrast(th.bg, "#ffffff") >= CS.contrast(th.bg, "#141414") ? CS.mix(th.bg, "#ffffff", 0.14) : th.text; }
    if (t === "tint") { return CS.mix(th.primary, th.bg, 0.88); }
    var pm = /^p([0-3])$/.exec(t || ""); if (pm) { return CS.mix(th.primary, th.bg, [0, 0.22, 0.42, 0.6][+pm[1]]); }
    return null;
  };
  CS.syncThemeTokens = function (p) {
    if (!p || !p.theme) { return 0; }
    var n = 0;
    (p.slides || []).forEach(function (s) { (s.cells || []).forEach(function (c) {
      if (c && c.bgT) { var v = CS.themeToken(c.bgT, p.theme); if (v && c.bg !== v) { c.bg = v; n++; } }
      if (c && c.kind === "infographic") { (c.items || []).forEach(function (it) { if (it && it.colorT) { var w = CS.themeToken(it.colorT, p.theme); if (w && it.color !== w) { it.color = w; n++; } } }); }
    }); });
    return n;
  };

  CS.newLayoutSlide = function (layoutId) {
    var l = CS.layout(layoutId || "2v-50");
    var cells = []; for (var i = 0; i < l.n; i++) { cells.push(null); }
    return { id: CS.uid("s"), type: "layout", layout: l.id, cells: cells, bg: { mode: "course", color: null, asset: null }, margin: null, radius: null };
  };
  CS.ELEMENT_KINDS = ["text", "image", "imagetext", "link", "card", "video", "audio", "file", "quiz", "hotspots", "infographic", "decision", "steps"];
  CS.isRequiredKind = function (el) { return el && (el.kind === "card" || el.kind === "quiz" || el.kind === "hotspots" || el.kind === "infographic" || el.kind === "steps" || (el.kind === "video" && el.source === "file")); };
  CS.mustCompleteAll = function (el) { return !!el && ((el.kind === "hotspots" && el.mustOpen) || (el.kind === "infographic" && el.mustView) || el.kind === "steps"); };
  CS.newCellElement = function (kind, lang) {
    var id = CS.uid("e");
    switch (kind) {
      case "text": return { id: id, kind: "text", eyebrow: "", title: "", body: "", align: "left", valign: "middle", size: "m", bg: null, color: null };
      case "image": return { id: id, kind: "image", asset: null, alt: "", fit: "cover", bg: null, color: null };
      case "imagetext": return { id: id, kind: "imagetext", asset: null, alt: "", title: "", body: "", pos: "top", bg: null, color: null };
      case "link": return { id: id, kind: "link", title: "", body: "", label: "", url: "", bg: null, color: null };
      case "card": return { id: id, kind: "card", front: { title: "", body: "" }, back: { title: "", body: "" }, bg: null, color: null, backBg: null, backColor: null };
      case "hotspots": return CS.newHotspots();
      case "infographic": return CS.newInfographic();
      case "steps": return CS.newSteps();
      case "audio": return CS.Medios.newAudio(lang);
      case "file": return CS.Medios.newFile(lang);
      case "decision": return { id: id, kind: "decision", prompt: "", sub: "", options: [{ id: CS.uid("o"), text: "", correct: false }, { id: CS.uid("o"), text: "", correct: false }], bg: null, color: null };
      case "quiz": return { id: id, kind: "quiz", prompt: "", options: [{ id: CS.uid("o"), text: "", correct: true }, { id: CS.uid("o"), text: "", correct: false }, { id: CS.uid("o"), text: "", correct: false }], fbOk: "", fbKo: "", bg: null, color: null };
      default: return null;
    }
  };
  CS.newCellVideo = function (o) {
    return { id: CS.uid("e"), kind: "video", source: o.source, media: o.media || null, captions: o.captions || null, url: o.url || "", page: o.page || "",
      provider: o.provider || "", poster: o.poster || null, title: o.title || CS.ct("Vídeo"), loop: !!o.loop, required: o.source === "file" && !!o.required, bg: null, color: null };
  };
  CS.ELEMENT_NAMES = { text: "Texto", image: "Imagen", imagetext: "Imagen + texto", link: "Enlace", card: "Tarjeta que gira", video: "Vídeo", audio: "Audio", file: "Descargar archivo", quiz: "Pregunta tipo test", hotspots: "Zonas sensibles", infographic: "Infografía", decision: "Decisión", steps: "Pasos" };
  CS.cellElementLabel = function (el) {
    if (!el) { return "Celda vacía"; }
    var n = CS.ELEMENT_NAMES[el.kind] || "Elemento", t = "";
    if (el.kind === "text" || el.kind === "imagetext" || el.kind === "link") { t = el.title || el.body || ""; }
    else if (el.kind === "image") { t = el.alt || ""; }
    else if (el.kind === "card") { t = el.front.title || ""; }
    else if (el.kind === "video" || el.kind === "audio") { t = el.title || ""; }
    else if (el.kind === "file") { t = el.name || (CS.Medios ? CS.Medios.baseName(el.fname) : ""); }
    else if (el.kind === "quiz" || el.kind === "decision") { t = el.prompt || ""; }
    else if (el.kind === "hotspots") { t = el.alt || ""; }
    else if (el.kind === "infographic" || el.kind === "steps") { t = el.title || (el.items[0] && el.items[0].title) || ""; }
    t = String(t).replace(/\s+/g, " ").trim();
    return n + (t ? ": " + CS.au(t.slice(0, 60)) : "");
  };
  CS.quizIssues = function (q) {
    var issues = [];
    if (!String(q.prompt || "").trim()) { issues.push("Escribe el enunciado."); }
    var filled = q.options.filter(function (o) { return o.text.trim(); });
    if (filled.length < 2) { issues.push("Añade al menos dos opciones con texto."); }
    var nc = q.options.filter(function (o) { return o.correct && o.text.trim(); }).length;
    if (nc !== 1) { issues.push(nc ? "Solo puede haber una respuesta correcta." : q.options.some(function (o) { return o.correct; }) ? "Escribe el texto de la opción marcada como «Correcta»." : "Marca cuál es la respuesta correcta."); }
    return issues;
  };
  CS.changeLayout = function (slide, layoutId) {
    var l = CS.layout(layoutId), old = slide.cells || [], cells = [], dropped = [];
    var filled = old.filter(Boolean);
    for (var i = 0; i < l.n; i++) { cells.push(i < old.length ? old[i] : null); }
    for (var j = l.n; j < old.length; j++) { if (old[j]) { dropped.push(old[j]); } }
    var rest = [];
    dropped.forEach(function (e) { var k = cells.indexOf(null); if (k >= 0) { cells[k] = e; } else { rest.push(e); } });
    return { cells: cells, dropped: rest, kept: filled.length - rest.length };
  };
  CS.effectiveBg = function (slide, theme) {
    var f = CS.bgOf(slide, theme), c = f.color, v = f.asset ? f.veil : null;
    if (f.ill) { return f.ill.zc; }
    if (v && v.a >= 0.45) { return CS.mix(c, v.dark ? "#141414" : "#ffffff", Math.min(1, v.a + 0.15)); }
    return c;
  };

  CS.FONDOS = [["01", "hojas", "Hojas"], ["02", "ondas", "Ondas"], ["03", "manchas", "Manchas"], ["04", "circulos", "Círculos"],
    ["05", "geometrico", "Geométrico"], ["06", "camino", "Camino"], ["07", "marco", "Marco"], ["08", "colinas", "Colinas"],
    ["09", "halloween", "Halloween", 1], ["10", "nieve", "Nieve", 1], ["11", "caribe", "Caribe", 1], ["12", "primavera", "Primavera", 1],
    ["13", "otono", "Otoño", 1], ["14", "espacio", "Espacio", 1], ["15", "bandas", "Bandas"], ["16", "ave-del-paraiso", "Ave del paraíso"],
    ["17", "platanera-y-pilea", "Platanera y pilea"], ["18", "monstera-y-pilea", "Monstera y pilea"]]
    .map(function (x) { return { id: x[0], file: "fondo-" + x[0] + "-" + x[1] + ".svg", name: x[2], group: x[3] ? "tematicos" : "basicos" }; });
  CS.FONDOS = CS.FONDOS.concat([
    ["19", "hoja", "Manos con hoja", [17, 16, 9, 9], "#c9c9cb", "c", [0.5, 0.5]],
    ["20", "movil", "Móvil en la mano", [69, 14, 14, 23], "#d6d6d8", [0.676, 0.092, 0.200, 0.705], 60],
    ["21", "tablet", "Tablet en las manos", [20, 20, 14, 22], "#dadada", [0.155, 0.092, 0.686, 0.741]],
    ["22", "portatil", "Portátil", [23, 23, 12, 31], "#e0e0e0", [0.189, 0.067, 0.620, 0.676]],
    ["23", "cartel", "Cartel en las manos", [18, 18, 13, 13], "#fefefe", "c", [0.5, 0.5]],
    ["24", "pizarra", "Pizarra", [8, 8, 9, 14], "#e8e7ea", "c", [0.5, 0.47]],
    ["25", "libreta", "Libreta abierta", [54, 15, 8, 9], "#e0ddd7", [0.540, 0.080, 0.310, 0.830]],
    ["26", "portapapeles", "Portapapeles", [56, 18, 23, 13], "#ece9ea", [0.560, 0.230, 0.260, 0.620]]
  ].map(function (x) {
    return { id: x[0], file: "fondo-" + x[0] + "-" + x[1] + ".webp", mini: "fondo-" + x[0] + "-" + x[1] + "-mini.webp", name: x[2], group: "ilustrados", ill: true,
      z: { l: x[3][0], r: x[3][1], t: x[3][2], b: x[3][3] }, zc: x[4], m: x[5], f: x[5] === "c" ? x[6] : [x[5][0] + x[5][2] / 2, x[5][1] + x[5][3] / 2],
      ir: x[0] === "23" ? 1536 / 864 : 1672 / 940,
      av: typeof x[6] === "number" ? x[6] : null,
      zw: { "19": "la hoja", "20": "la pantalla", "21": "la pantalla", "22": "la pantalla", "23": "el cartel", "24": "la pizarra", "25": "la página", "26": "la hoja" }[x[0]] };
  }));
  CS.FONDOS = [];
  CS.fondoIll = function (id) { var f = CS.fondo(id); return f && f.ill ? f : null; };
  CS.ILL_RATIO = 1672 / 940;
  CS.illMg = function (f, W, H) {
    var ia = f.ir || CS.ILL_RATIO, sa = W / H, z = f.z, o = { l: z.l, r: z.r, t: z.t, b: z.b };
    if (Math.abs(sa - ia) > 0.01) {
      if (sa > ia) { var ih = W / ia, oy = (ih - H) / 2; o.t = (z.t / 100 * ih - oy) / H * 100; o.b = (z.b / 100 * ih - oy) / H * 100; }
      else { var iw = H * ia, ox = (iw - W) / 2; o.l = (z.l / 100 * iw - ox) / W * 100; o.r = (z.r / 100 * iw - ox) / W * 100; }
    }
    return CS.cleanMg(o);
  };
  CS.fondo = function (id) { return typeof id === "string" ? CS.FONDOS.filter(function (f) { return f.id === id; })[0] || null : null; };
  var GRISES = { t0: "#FFFFFF", t1: "#E6E6E6", t2: "#A6A6A6", t3: "#4D4D4D" };
  CS.fondoColors = function (theme) {
    return { t0: theme.bg, t1: CS.mix(theme.bg, theme.secondary, 0.3), t2: theme.secondary, t3: theme.primary };
  };
  var fondoRaw = new Map(), fondoImgs = new Map();
  function fondoKey(id, theme) { if (CS.fondoIll(id)) { return id; } var c = CS.fondoColors(theme); return id + c.t0 + c.t1 + c.t2 + c.t3; }
  CS.fondoSvg = function (id, theme) {
    var f = CS.fondo(id);
    if (!f) { return Promise.reject(new Error("fondo desconocido")); }
    if (!fondoRaw.has(id)) {
      fondoRaw.set(id, fetch("fondos/" + f.file + "?v=" + window.CurioseaScorm.version).then(function (r) { if (!r.ok) { throw new Error("http " + r.status); } return r.text(); })
        .then(function (t) {
          if (!/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*>(<(rect|path) [^<>]*\/>)+<\/svg>\s*$/.test(t) || /script|href|style|url\(|on\w+=/i.test(t)) { throw new Error("fondo no válido"); }
          return t;
        }).catch(function (e) { fondoRaw.delete(id); throw e; }));
    }
    var c = CS.fondoColors(theme);
    return fondoRaw.get(id).then(function (t) {
      return t.replace(/fill="(#[0-9A-F]{6})"/g, function (m, g) { var k = Object.keys(GRISES).filter(function (x) { return GRISES[x] === g; })[0]; return k ? 'fill="' + c[k] + '"' : m; });
    });
  };
  CS.loadFondo = function (id, theme) {
    var key = fondoKey(id, theme);
    if (fondoImgs.has(key)) { var o = fondoImgs.get(key); fondoImgs.delete(key); fondoImgs.set(key, o); return o.p; }
    var rec = { img: null, blob: null, url: null };
    var ill = CS.fondoIll(id);
    var src = ill ? fetch("fondos/" + ill.file + "?v=" + window.CurioseaScorm.version).then(function (r) {
      if (!r.ok) { throw new Error("http " + r.status); } return r.blob();
    }).then(function (b) { if (b.size > 400000) { throw new Error("fondo no válido"); } return new Blob([b], { type: "image/webp" }); }) : null;
    rec.p = (src || CS.fondoSvg(id, theme)).then(function (svg) {
      rec.blob = ill ? svg : new Blob([svg], { type: "image/svg+xml" });
      rec.url = URL.createObjectURL(rec.blob);
      var im = new Image(); im.src = rec.url;
      return im.decode().then(function () { rec.img = im; return rec; });
    }).catch(function () { fondoImgs.delete(key); return null; });
    fondoImgs.set(key, rec);
    if (fondoImgs.size > 40) { var old = fondoImgs.keys().next().value, r0 = fondoImgs.get(old); fondoImgs.delete(old); if (r0.url) { URL.revokeObjectURL(r0.url); } }
    return rec.p;
  };
  CS.fondoReady = function (id, theme) { var o = fondoImgs.get(fondoKey(id, theme)); return o && o.img ? o : null; };
  function curTheme() { var p = CS.Editor && CS.Editor.project; return (p && p.theme) || CS.DEFAULT_THEME; }
  CS.bgOf = function (slide, theme) {
    theme = theme || curTheme();
    var b = (slide && slide.bg) || {}, mode = b.mode === "own" || b.mode === "none" ? b.mode : (b.mode === "course" ? "course" : (b.color || b.asset ? "own" : "course"));
    if (slide && slide.type === "content" && b.mode !== "course") { return { mode: "own", color: b.color || "#ffffff", asset: b.asset || null, veil: null, preset: null, th: theme }; }
    if (mode === "none") { return { mode: mode, color: theme.bg, asset: null, veil: null, preset: null, th: theme }; }
    var tb = mode === "course" && CS.Tpl ? CS.Tpl.bg(CS.Editor && CS.Editor.project, slide) : null; if (tb) { return { mode: "tpl", color: tb.color, asset: tb.asset, veil: null, preset: null, th: theme }; }
    var src = mode === "own" ? b : (theme.fondo || {});
    var preset = !src.asset && CS.fondo(src.preset) ? src.preset : null;
    var color = (mode === "own" && b.color) || theme.bg;
    return { mode: mode, color: color, asset: src.asset || null, veil: src.asset ? src.veil || null : null, preset: preset, ill: preset ? CS.fondoIll(preset) : null,
      th: preset && color !== theme.bg && !CS.fondoIll(preset) ? Object.assign({}, theme, { bg: color }) : theme };
  };
  CS.cleanCourseFondo = function (f, pickAsset) {
    if (!f || typeof f !== "object") { return null; }
    var a = f.asset ? pickAsset(f.asset) : null;
    if (a) { return { asset: a, veil: CS.cleanVeil(f.veil) }; }
    return CS.fondo(f.preset) && !CS.fondoIll(f.preset) ? { preset: f.preset } : null;
  };
  CS.cleanVeil = function (v) {
    if (!v || typeof v !== "object") { return null; }
    return { dark: !!v.dark, a: Math.round(CS.num(v.a, 0, 0.9, 0.7) * 100) / 100 };
  };
  CS.slideMargin = function (slide, theme) { return slide.margin == null ? theme.margin : slide.margin; };
  CS.cleanMg = function (m) {
    if (!m || typeof m !== "object") { return null; }
    var o = {}; ["l", "r", "t", "b"].forEach(function (k) { o[k] = Math.round(CS.num(m[k], 0, 85, 0)); });
    if (o.l + o.r > 85) { o.r = Math.max(0, 85 - o.l); } if (o.t + o.b > 85) { o.b = Math.max(0, 85 - o.t); }
    return o;
  };
  CS.mgEq = function (a, b) { return !!a && !!b && a.l === b.l && a.r === b.r && a.t === b.t && a.b === b.b; };
  CS.slideMg = function (slide, W, H, m) {
    var g = slide && slide.mg;
    if (!g) { return { l: m, r: m, t: m, b: m, side: false }; }
    return { l: g.l / 100 * W, r: g.r / 100 * W, t: g.t / 100 * H, b: g.b / 100 * H, side: true };
  };
  CS.cardInsets = function (r, W, H) {
    var py = Math.max(0, (r.h - 320) / 2);
    return { l: r.x <= 0.5 ? 36 : 11, r: r.x + r.w >= W - 0.5 ? 36 : 11, t: Math.round(Math.max(r.y <= 0.5 ? 36 : 11, py)), b: Math.round(Math.max(r.y + r.h >= H - 0.5 ? 36 : 11, py)) };
  };
  CS.slideRadius = function (slide, theme) { return slide.radius == null ? theme.radius : slide.radius; };
  function avoidHand(slide, rects, W, H, theme) {
    var f = slide ? CS.bgOf(slide, theme).ill : null;
    if (!f || !f.av) { return; }
    var ia = f.ir || CS.ILL_RATIO, sa = W / H, ax = f.av / 100 * W, zl = f.z.l / 100 * W;
    if (sa < ia - 0.01) { var iw = H * ia, ox = (iw - W) / 2; ax = f.av / 100 * iw - ox; zl = f.z.l / 100 * iw - ox; }
    rects.forEach(function (r) { if (r.x < zl - 1 && r.x < ax && r.x + r.w > ax) { r.w = Math.max(0.15 * W, ax - r.x); } });
  }
  function tfRects(slide, spec, W, H, m, sm, aw, theme, z) {
    var own = !!slide.mg, zl = z ? z.l : 0, zr = z ? z.r : 0, zt = z ? z.t : 0;
    var band = CS.TF_H * H, t0 = own ? sm.t : zt, rects = [];
    var e0 = slide.cells && slide.cells[0], bleed = !own && !!e0 && e0.kind === "text" && !!e0.bg;
    rects.push(bleed ? { x: zl, y: t0, w: Math.max(16, W - zl - zr), h: band, tf: 1, pl: Math.max(0, sm.l - zl), pr: Math.max(0, sm.r - zr), tb: 1 } : { x: sm.l, y: t0, w: aw, h: band, tf: 1, pl: 0, pr: 0 });
    var y = t0 + band + m, bot = H - sm.b;
    if (spec.p) { var ph = Math.max(8, spec.p * H); rects.push({ x: sm.l, y: y, w: aw, h: ph, tf: 2 }); y += ph + m; }
    var cw = (aw - m * (spec.cols - 1)) / spec.cols, ch = Math.max(8, bot - y);
    for (var i = 0; i < spec.cols; i++) { rects.push({ x: sm.l + i * (cw + m), y: y, w: Math.max(8, cw), h: ch }); }
    avoidHand(slide, rects, W, H, theme);
    return rects;
  }
  CS.cellRects = function (slide, project, sinTpl) {
    var W = project.size.w, H = project.size.h, theme = project.theme, m = CS.slideMargin(slide, theme), sm = CS.slideMg(slide, W, H, m); if (CS.Tpl && !sinTpl) { sm = CS.Tpl.margins(project, slide, sm); }
    var aw = Math.max(16, W - sm.l - sm.r), ah = Math.max(16, H - sm.t - sm.b);
    if (CS.layout(slide.layout).tf) { return tfRects(slide, CS.layout(slide.layout).tf, W, H, m, sm, aw, theme, CS.Tpl && !sinTpl ? CS.Tpl.sides(project, slide) : null); }
    var rects = CS.layout(slide.layout).cells.map(function (c) {
      return { x: sm.l + c[0] * (aw + m), y: sm.t + c[1] * (ah + m), w: Math.max(8, c[2] * (aw + m) - m), h: Math.max(8, c[3] * (ah + m) - m) };
    });
    avoidHand(slide, rects, W, H, theme);
    if (sm.side) { return rects; }
    var isCard = function (i) { var e = slide.cells && slide.cells[i]; return !!e && e.kind === "card"; };
    var gapEps = Math.max(1, m * 1.6), orig = rects.map(function (r) { return { x: r.x, y: r.y, w: r.w, h: r.h }; });
    var ov = function (a0, a1, b0, b1) { return Math.min(a1, b1) - Math.max(a0, b0) > 1; };
    var mid = [];
    rects.forEach(function (r, i) {
      if (!isCard(i)) { return; }
      var o = orig[i];
      var left = o.x, top = o.y, right = o.x + o.w, bottom = o.y + o.h;
      if (m > 0) {
        if (o.x <= m + 0.5) { left = 0; } if (o.y <= m + 0.5) { top = 0; }
        if (o.x + o.w >= W - m - 0.5) { right = W; } if (o.y + o.h >= H - m - 0.5) { bottom = H; }
      }
      orig.forEach(function (q, j) {
        if (j === i || !isCard(j)) { return; }
        var gr = q.x - (o.x + o.w), gl = o.x - (q.x + q.w), gb = q.y - (o.y + o.h), gt = o.y - (q.y + q.h);
        if (gr >= -0.5 && gr <= gapEps && ov(o.y, o.y + o.h, q.y, q.y + q.h)) { right = o.x + o.w + gr / 2; mid.push(["x", right]); }
        if (gl >= -0.5 && gl <= gapEps && ov(o.y, o.y + o.h, q.y, q.y + q.h)) { left = o.x - gl / 2; mid.push(["x", left]); }
        if (gb >= -0.5 && gb <= gapEps && ov(o.x, o.x + o.w, q.x, q.x + q.w)) { bottom = o.y + o.h + gb / 2; mid.push(["y", bottom]); }
        if (gt >= -0.5 && gt <= gapEps && ov(o.x, o.x + o.w, q.x, q.x + q.w)) { top = o.y - gt / 2; mid.push(["y", top]); }
      });
      r.x = left; r.y = top; r.w = Math.max(8, right - left); r.h = Math.max(8, bottom - top);
    });
    var snap = function (ax, v) {
      var best = null;
      mid.forEach(function (q) { if (q[0] === ax && Math.abs(q[1] - v) <= gapEps && (best === null || Math.abs(q[1] - v) < Math.abs(best - v))) { best = q[1]; } });
      return best;
    };
    var lim = { x: W, y: H };
    rects.forEach(function (r, i) {
      if (!isCard(i)) { return; }
      var l = r.x, t = r.y, rr = r.x + r.w, bb = r.y + r.h, sv;
      if (l > 0.5 && (sv = snap("x", l)) !== null) { l = sv; } if (rr < lim.x - 0.5 && (sv = snap("x", rr)) !== null) { rr = sv; }
      if (t > 0.5 && (sv = snap("y", t)) !== null) { t = sv; } if (bb < lim.y - 0.5 && (sv = snap("y", bb)) !== null) { bb = sv; }
      r.x = l; r.y = t; r.w = Math.max(8, rr - l); r.h = Math.max(8, bb - t);
    });
    rects.forEach(function (r, i) {
      if (isCard(i)) { return; }
      var o = orig[i], right = o.x + o.w, bottom = o.y + o.h, left = o.x, top = o.y;
      rects.forEach(function (c, j) {
        if (j === i || !isCard(j)) { return; }
        var gr = c.x - (o.x + o.w), gb = c.y - (o.y + o.h), gl = o.x - (c.x + c.w), gt = o.y - (c.y + c.h);
        if (gr >= -0.5 && gr <= gapEps && ov(o.y, o.y + o.h, c.y, c.y + c.h)) { right = c.x; }
        if (gb >= -0.5 && gb <= gapEps && ov(o.x, o.x + o.w, c.x, c.x + c.w)) { bottom = c.y; }
        if (gl >= -0.5 && gl <= gapEps && ov(o.y, o.y + o.h, c.y, c.y + c.h)) { left = c.x + c.w; }
        if (gt >= -0.5 && gt <= gapEps && ov(o.x, o.x + o.w, c.x, c.x + c.w)) { top = c.y + c.h; }
      });
      r.x = left; r.y = top; r.w = Math.max(8, right - left); r.h = Math.max(8, bottom - top);
    });
    return rects;
  };
  CS.cardSurface = function (th) { var bg = th.bg || "#ffffff"; if (lum(bg) >= 0.2) { return "#ffffff"; } var c = CS.mix(bg, "#ffffff", 0.1), g = 0; while (CS.contrast(c, bg) < 1.22 && g++ < 10) { c = CS.mix(c, "#ffffff", 0.04); } return c; };
  CS.cardLine = function (th) { return lum(th.bg || "#ffffff") < 0.2 ? "rgba(255,255,255,.2)" : "rgba(20,20,20,.22)"; };
  CS.darkDetail = function (th) { var bg = th.bg || "#ffffff"; if (lum(bg) >= 0.2) { return null; } var disc = CS.mix(bg, th.primary, 0.2), fg = th.primary, g = 0; while (CS.contrast(fg, disc) < 4.6 && g++ < 30) { fg = CS.mix(fg, "#ffffff", 0.12); } return { disc: disc, fg: fg }; };
  CS.cardFrontDefault = function (th) { return CS.cardSurface(th); };
  CS.cardBackDefault = function (th) { return lum(th.bg || "#ffffff") < 0.2 ? CS.mix(th.secondary, th.bg, 0.78) : CS.mix("#faf9f4", th.secondary, 0.04); };
  CS.cardFace = function (el, f, th) {
    var face = el[f] || {}, back = f === "back";
    var c1 = back ? (el.backBg || CS.cardBackDefault(th)) : (el.bg || CS.cardFrontDefault(th));
    var mode = face.mode === "gradient" || face.mode === "image" ? face.mode : "color";
    var op = face.opacity == null ? 100 : Math.max(0, Math.min(100, +face.opacity || 0));
    var c2 = CS.color(face.color2, null) || CS.mix(c1, "#000000", 0.4);
    var e1 = CS.mix(c1, "#ffffff", 1 - op / 100), e2 = CS.mix(c2, "#ffffff", 1 - op / 100);
    var under = mode === "gradient" ? CS.mix(e1, e2, 0.5) : e1;
    var fg = back ? (el.backColor || CS.onColor(under)) : (el.color || CS.onColor(under));
    var hasImg = !!(face.img && face.img.asset), legacy = face.mode == null && hasImg;
    return { mode: mode, c1: c1, c2: c2, op: op / 100, fg: fg, under: under, size: ["l", "xl"].indexOf(face.size) >= 0 ? face.size : "m", align: face.align === "left" || face.align === "center" ? face.align : "auto",
      img: mode === "image" ? hasImg : legacy, bgImg: mode === "image" && hasImg, legacy: legacy,
      dflt: face.mode == null && face.color2 == null && face.opacity == null && !face.size && !face.align };
  };
  CS.elementAssets = function (e, drawOnly) {
    var out = [];
    if (!e) { return out; }
    if (e.asset) { out.push(e.asset); }
    if (e.poster) { out.push(e.poster); }
    if (e.av && e.av.bga) { out.push(e.av.bga); }
    if (CS.Img) { out = out.concat(CS.Img.assetsOf(e, drawOnly === "pdf" ? "pdf" : drawOnly ? "canvas" : "all")); }
    if (drawOnly) { if (e.kind === "infographic" && e.back && e.back.asset) { out.push(e.back.asset); } return out; }
    if (e.kind === "hotspots" && Array.isArray(e.points)) {
      e.points.forEach(function (p) {
        if (p && p.asset) { out.push(p.asset); }
        (p && p.blocks || []).forEach(function (b) { if (b && b.asset) { out.push(b.asset); } if (b && b.poster) { out.push(b.poster); } });
      });
    }
    if (e.kind === "infographic") {
      if (e.back && e.back.asset) { out.push(e.back.asset); }
      (e.items || []).forEach(function (it) { if (it && it.more && it.more.asset) { out.push(it.more.asset); } });
    }
    return out;
  };
  CS.layoutAssets = function (slide, theme) {
    var out = [];
    var f = CS.bgOf(slide, theme);
    if (f.asset) { out.push(f.asset); }
    (slide.cells || []).forEach(function (e) { out = out.concat(CS.elementAssets(e)); });
    return out;
  };
  CS.layoutText = function (slide) {
    var parts = [];
    (slide.cells || []).forEach(function (e) {
      if (!e) { return; }
      if (e.kind === "text") { [e.eyebrow, e.title, e.body].forEach(function (t) { if (t) { parts.push(t); } }); }
      else if (e.kind === "image") { if (e.alt) { parts.push(e.alt); } }
      else if (e.kind === "imagetext") { [e.alt, e.title, e.body].forEach(function (t) { if (t) { parts.push(t); } }); }
      else if (e.kind === "link") { [e.title, e.body].forEach(function (t) { if (t) { parts.push(t); } }); if (e.url) { parts.push(CS.ct("Enlace: ") + (e.label || e.url) + " (" + e.url + ")"); } }
      else if (e.kind === "card") {
        var fa = CS.Img ? CS.Img.altOf(e.front.img) : "", ba = CS.Img ? CS.Img.altOf(e.back.img) : "";
        parts.push([fa, e.front.title, e.front.body].filter(Boolean).join("\n")); parts.push([ba, e.back.title, e.back.body].filter(Boolean).join("\n"));
      }
      else if (e.kind === "video") { parts.push(CS.ct("Vídeo: ") + (e.title || "") + (e.source === "embed" && e.page ? " (" + e.page + ")" : "")); }
      else if ((e.kind === "audio" || e.kind === "file") && CS.Medios) { parts.push(CS.Medios.cellText(e)); }
      else if (e.kind === "quiz") { parts.push([e.prompt].concat(e.options.map(function (o) { return "- " + o.text; })).join("\n")); }
      else if (e.kind === "decision") { parts.push(CS.decText(e)); }
      else if (e.kind === "steps") { parts.push(CS.stepsText(e)); }
      else if (e.kind === "hotspots" || e.kind === "infographic") { var it = CS.interactiveText(e); if (it) { parts.push(it); } }
    });
    return parts.join("\n").trim();
  };

  CS.PLACEHOLDERS = window.LzCursoTextos.PLACEHOLDERS;

  CS.TEXT_SIZES = { s: { title: 26, body: 16 }, m: { title: 34, body: 19 }, l: { title: 46, body: 23 } };
  CS.LAYOUT_METRICS = { pad: 28, eyebrow: 13, gap: 12, lhTitle: 1.15, lhBody: 1.5 };
  CS.TF_PADY = [6, 10];

  var R = CS.Render;
  function rr(ctx, x, y, w, hh, r) {
    ctx.beginPath();
    R.rrPath(ctx, x, y, w, hh, r);
  }
  function lines(ctx, text, maxW) {
    var out = [];
    String(text || "").split("\n").forEach(function (para) {
      var words = para.split(/\s+/).filter(function (w) { return w !== ""; }), line = "";
      if (!words.length) { out.push(""); return; }
      words.forEach(function (w) {
        var t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; }
        else {
          var guard = 0;
          while (ctx.measureText(t).width > maxW && t.length > 1 && guard++ < 2000) {
            var lo = 1, hi = t.length - 1;
            while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (ctx.measureText(t.slice(0, mid)).width <= maxW) { lo = mid; } else { hi = mid - 1; } }
            out.push(t.slice(0, lo)); t = t.slice(lo);
          }
          line = t;
        }
      });
      out.push(line);
    });
    return out;
  }
  CS.rtColors = function (theme, under, text) {
    return { primary: CS.readable(theme.primary, under), secondary: CS.readable(theme.secondary, under), text: text || CS.textOn(theme.text, under), black: "#000000", white: "#ffffff" };
  };
  CS.rtOf = function (obj, key, max) { return window.CurioseaScorm && obj ? CurioseaScorm.RT.get(obj, key, max || 5000) : null; };
  CS.rtTi = function (obj, key, max) { return window.CurioseaScorm && obj && CurioseaScorm.RT.tget ? CurioseaScorm.RT.tget(obj, key, max || 300) : null; };
  CS.rtOp = function (obj, key, max) { return window.CurioseaScorm && obj && CurioseaScorm.RT.oget ? CurioseaScorm.RT.oget(obj, key, max || 500) : null; };
  CS.cellHasSize = function (el) { return !!el && /"s":\d/.test(JSON.stringify(el)); };
  CS.rtFit = 1;
  function richLines(ctx, b, maxW) {
    var out = [], olN = 0, prevK = "p", colors = b.colors || {};
    function fontOf(st, size) { return (st.i ? "italic " : "") + (st.b || b.bold ? "700 " : "400 ") + size + "px " + CS.fontStack(b.family); }
    b.rt.forEach(function (blk, bi) {
      var list = blk.k === "ul" || blk.k === "ol", gap = bi > 0 && blk.k !== prevK ? b.size * 0.6 : 0;
      olN = blk.k === "ol" ? (prevK === "ol" ? olN + 1 : 1) : 0; prevK = blk.k;
      var indent = list ? b.size * 1.35 : 0, avail = Math.max(4, maxW - indent);
      var bullet = list ? { t: blk.k === "ul" ? "\u2022" : olN + ".", font: fontOf({}, b.size), color: b.color, size: b.size } : null;
      var cur = { segs: [], w: 0, size: 0 }, first = true;
      function push() {
        while (cur.segs.length && cur.segs[cur.segs.length - 1].space) { cur.w -= cur.segs.pop().w; }
        cur.size = cur.size || b.size; cur.lh = cur.size * b.lh; cur.indent = indent; cur.bullet = first ? bullet : null; cur.gap = first ? gap : 0;
        out.push(cur); first = false; cur = { segs: [], w: 0, size: 0 };
      }
      blk.r.forEach(function (r) {
        var size = r.s ? r.s * b.k * (CS.rtFit || 1) : b.size, font = fontOf(r, size), color = r.c ? (colors[r.c] || b.color) : (r.href ? (colors.primary || b.color) : b.color);
        String(r.t).split(/(\s+)/).forEach(function (piece) {
          if (!piece) { return; }
          var space = /^\s+$/.test(piece);
          if (space) { piece = " "; if (!cur.segs.length) { return; } }
          ctx.font = font;
          var w = ctx.measureText(piece).width;
          if (!space && cur.segs.length && cur.w + w > avail + 0.5) { push(); }
          if (!space && w > avail) {
            var t = piece, guard = 0;
            while (ctx.measureText(t).width > avail - cur.w && t.length > 1 && guard++ < 2000) {
              var lo = 1, hi = t.length - 1;
              while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (ctx.measureText(t.slice(0, mid)).width <= avail - cur.w) { lo = mid; } else { hi = mid - 1; } }
              var w0 = ctx.measureText(t.slice(0, lo)).width;
              cur.segs.push({ t: t.slice(0, lo), font: font, size: size, color: color, u: !!(r.u || r.href), href: r.href, w: w0 }); cur.w += w0; cur.size = Math.max(cur.size, size);
              push(); t = t.slice(lo);
            }
            piece = t; w = ctx.measureText(t).width;
          }
          cur.segs.push({ t: piece, font: font, size: size, color: color, u: !!(r.u || r.href), href: r.href, w: w, space: space });
          cur.w += w; cur.size = Math.max(cur.size, size);
        });
      });
      push();
    });
    return out;
  }
  function drawRichLines(ctx, ls, x, top, w, align, links) {
    ctx.save(); ctx.textBaseline = "top"; ctx.textAlign = "left";
    ls.forEach(function (l) {
      top += l.gap || 0;
      var lx = x + l.indent + (align === "center" ? Math.max(0, (w - l.indent - l.w) / 2) : 0), base = top + (l.lh - l.size) / 2;
      if (l.bullet) { ctx.font = l.bullet.font; ctx.fillStyle = l.bullet.color; ctx.fillText(l.bullet.t, lx - l.indent + (l.bullet.t.length > 1 ? 0 : l.bullet.size * 0.25), base + (l.size - l.bullet.size) * 0.8); }
      l.segs.forEach(function (sg) {
        var sy = base + (l.size - sg.size) * 0.8;
        if (!sg.space) { ctx.font = sg.font; ctx.fillStyle = sg.color; ctx.fillText(sg.t, lx, sy); }
        if (sg.u) { var th = Math.max(1, sg.size * 0.06); ctx.fillStyle = sg.color; ctx.fillRect(lx, sy + sg.size * 0.98, sg.w, th); }
        if (sg.href && links && !sg.space) {
          var last = links[links.length - 1];
          if (last && last.url === sg.href && Math.abs(last.y - top) < 0.5 && Math.abs(last.x + last.w - lx) < sg.size) { last.w = lx + sg.w - last.x; }
          else { links.push({ x: lx, y: top, w: sg.w, h: l.lh, url: sg.href }); }
        }
        lx += sg.w;
      });
      top += l.lh;
    });
    ctx.restore();
  }
  CS.LayoutRich = { lines: richLines, draw: drawRichLines };
  function textBlocks(ctx, blocks, box, k, align, valign, colors, links) {
    var y = 0, prepared = [];
    blocks.forEach(function (b) {
      if (!b.text) { return; }
      if (b.rt) {
        var rl = richLines(ctx, b, box.w), rh = rl.reduce(function (t, l) { return t + l.lh + (l.gap || 0); }, 0);
        prepared.push({ b: b, rich: rl, lines: rl, lh: 0, h: rh });
        y += rh + (b.gapAfter || 0);
        return;
      }
      ctx.font = b.font;
      var ls = lines(ctx, b.upper ? b.text.toUpperCase() : b.text, box.w);
      var lh = b.size * b.lh;
      prepared.push({ b: b, lines: ls, lh: lh, h: ls.length * lh });
      y += ls.length * lh + (prepared.length > 1 || blocks.length ? b.gapAfter || 0 : 0);
    });
    var total = prepared.reduce(function (t, p) { return t + p.h; }, 0) + prepared.slice(0, -1).reduce(function (t, p) { return t + (p.b.gapAfter || 0); }, 0);
    var top = box.y + (valign === "middle" ? Math.max(0, (box.h - total) / 2) : valign === "bottom" ? Math.max(0, box.h - total) : 0);
    var over = total > box.h + 1;
    ctx.save();
    ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    ctx.textBaseline = "top";
    ctx.textAlign = align === "center" ? "center" : "left";
    var tx = align === "center" ? box.x + box.w / 2 : box.x;
    prepared.forEach(function (p) {
      p.b.at = { x: box.x, y: top, w: box.w, h: p.h };
      if (p.rich) {
        if (!p.b.hide) { drawRichLines(ctx, p.rich, box.x, top, box.w, align, links); }
        top += p.h + (p.b.gapAfter || 0);
        return;
      }
      ctx.font = p.b.font; ctx.fillStyle = p.b.color;
      if (!p.b.hide) { p.lines.forEach(function (l) { ctx.fillText(l, tx, top + (p.lh - p.b.size) / 2); top += p.lh; }); } else { top += p.h; }
      top += p.b.gapAfter || 0;
    });
    ctx.restore();
    return over;
  }
  function blocksHeight(ctx, blocks, w) {
    var hs = [];
    blocks.forEach(function (b) {
      if (!b || !b.text) { return; }
      if (b.rt) { hs.push([richLines(ctx, b, w).reduce(function (t, l) { return t + l.lh + (l.gap || 0); }, 0), b]); return; }
      ctx.font = b.font; hs.push([lines(ctx, b.upper ? b.text.toUpperCase() : b.text, w).length * b.size * b.lh, b]);
    });
    return hs.reduce(function (t, x, i) { return t + x[0] + (i < hs.length - 1 ? x[1].gapAfter || 0 : 0); }, 0);
  }
  function boxedText(ctx, el, tbl, inner, k, col, bnd, radius, links) {
    var bx = col.bx, st = bx.s, ey = tbl[0], ti = tbl[1], bo = tbl[2];
    var bp = 16 * k, lw = 4 * k, cx = st === "line" ? lw + 14 * k : bp, cw = Math.max(4, inner.w - (st === "line" ? cx : 2 * bp));
    var eyH = ey.text ? blocksHeight(ctx, [ey], inner.w) + (ey.gapAfter || 0) : 0;
    var bpx = 14 * k, bpy = 9 * k, bandH = bnd && ti.text ? blocksHeight(ctx, [ti], inner.w - 2 * bpx) + 2 * bpy : 0;
    var cont = bnd ? [bo] : [ti, bo], contH = blocksHeight(ctx, cont, cw), padY = st === "line" ? 4 * k : bp;
    var bodyH = contH ? contH + 2 * padY : (bandH ? 0 : 2 * padY), tail = st === "bubble" ? 14 * k : 0, boxH = bandH + bodyH;
    var total = eyH + boxH + tail, over = total > inner.h + 1;
    var top = inner.y + (el.valign === "middle" ? Math.max(0, (inner.h - total) / 2) : el.valign === "bottom" ? Math.max(0, inner.h - total) : 0);
    if (ey.text) { textBlocks(ctx, [ey], { x: inner.x, y: top, w: inner.w, h: eyH }, k, el.align, "top", col, links); }
    var by = top + eyH, bh = Math.max(4, Math.min(boxH, inner.y + inner.h - by - tail)), r = { x: inner.x, y: by, w: inner.w, h: bh };
    var rad = st === "round" || st === "bubble" ? Math.min(16 * k * Math.max(0.5, radius / 12), r.h / 2) : st === "box" || st === "label" ? 2 * k : 0;
    ctx.save();
    if (st === "line") { ctx.fillStyle = bx.line; ctx.fillRect(r.x, r.y, lw, r.h); }
    else {
      if (st === "round" && lum(bx.fill) >= 0.2) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.10)"; ctx.shadowBlur = 12 * k; ctx.shadowOffsetY = 3 * k; ctx.fillStyle = bx.fill; rr(ctx, r.x, r.y, r.w, r.h, rad); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = bx.fill; rr(ctx, r.x, r.y, r.w, r.h, rad); ctx.fill();
      if (st === "bubble") { ctx.beginPath(); ctx.moveTo(r.x + 24 * k, r.y + r.h - 1); ctx.lineTo(r.x + 24 * k, r.y + r.h + tail); ctx.lineTo(r.x + 24 * k + tail * 1.3, r.y + r.h - 1); ctx.closePath(); ctx.fill(); }
      if (st === "box") { ctx.strokeStyle = bx.line; ctx.lineWidth = Math.max(1, 1.5 * k); rr(ctx, r.x + 0.75 * k, r.y + 0.75 * k, r.w - 1.5 * k, r.h - 1.5 * k, rad); ctx.stroke(); }
      if (st === "note") { var fz = 14 * k; ctx.fillStyle = bx.line; ctx.beginPath(); ctx.moveTo(r.x + r.w - fz, r.y + r.h); ctx.lineTo(r.x + r.w, r.y + r.h - fz); ctx.lineTo(r.x + r.w, r.y + r.h); ctx.closePath(); ctx.fill(); }
      if (bandH) { ctx.fillStyle = bnd.bg; rr(ctx, r.x, r.y, r.w, Math.min(bandH, r.h), rad); ctx.fill(); }
    }
    ctx.restore();
    if (bandH) { textBlocks(ctx, [ti], { x: r.x + bpx, y: r.y + bpy, w: r.w - 2 * bpx, h: Math.max(4, Math.min(bandH, r.h) - 2 * bpy) }, k, el.align, "top", col, links); }
    var cb = { x: r.x + cx, y: r.y + bandH + padY, w: cw, h: Math.max(4, r.h - bandH - 2 * padY) };
    var o2 = contH ? textBlocks(ctx, cont, cb, k, el.align, "top", col, links) : false;
    return over || o2;
  }
  function fontCss(weight, size, family) { return weight + " " + size + "px " + CS.fontStack(family); }
  function drawCover(ctx, bmp, x, y, w, hh, fit, fx, fy) {
    var r = bmp.width / bmp.height, dw = w, dh = hh, dx = x, dy = y;
    fx = fx == null ? 0.5 : fx; fy = fy == null ? 0.5 : fy;
    if (fit === "contain") {
      if (r > w / hh) { dh = w / r; dy = y + (hh - dh) / 2; } else { dw = hh * r; dx = x + (w - dw) / 2; }
      ctx.drawImage(bmp, dx, dy, dw, dh); return;
    }
    var sw = bmp.width, sh = bmp.height, sx = 0, sy = 0;
    if (r > w / hh) { sw = bmp.height * w / hh; sx = (bmp.width - sw) * fx; } else { sh = bmp.width * hh / w; sy = (bmp.height - sh) * fy; }
    ctx.drawImage(bmp, sx, sy, sw, sh, x, y, w, hh);
  }
  CS.cellFocus = function (el) { var f = el && el.focus; return f && typeof f.x === "number" && typeof f.y === "number" ? { x: CS.clamp(f.x, 0, 1), y: CS.clamp(f.y, 0, 1) } : null; };
  CS.cellZoom = function (el) { var z = el && +el.zoom; return z > 1 ? Math.min(3, z) : 1; };
  function drawCellImage(ctx, bmp, box, el) {
    var f = CS.cellFocus(el), z = CS.cellZoom(el);
    if (!f && z === 1) { drawCover(ctx, bmp, box.x, box.y, box.w, box.h, el.fit); return; }
    f = f || { x: 0.5, y: 0.5 };
    ctx.save();
    ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    if (z !== 1) { var ox = box.x + box.w * f.x, oy = box.y + box.h * f.y; ctx.translate(ox, oy); ctx.scale(z, z); ctx.translate(-ox, -oy); }
    if (el.fit === "contain") {
      var r = bmp.width / bmp.height, dw = box.w, dh = box.h;
      if (r > box.w / box.h) { dh = box.w / r; } else { dw = box.h * r; }
      ctx.drawImage(bmp, box.x + (box.w - dw) * f.x, box.y + (box.h - dh) * f.y, dw, dh);
    } else { drawCover(ctx, bmp, box.x, box.y, box.w, box.h, "cover", f.x, f.y); }
    ctx.restore();
  }
  function drawRef(ctx, ref, box, k, radius) {
    var bmp = ref && ref.asset ? CS.image(ref.asset) : null;
    ctx.save();
    if (radius) { rr(ctx, box.x, box.y, box.w, box.h, radius); ctx.clip(); }
    if (bmp) { var f = ref.focus || {}; drawCover(ctx, bmp, box.x, box.y, box.w, box.h, ref.fit === "contain" ? "contain" : "cover", f.x, f.y); }
    else { placeholderImage(ctx, box.x, box.y, box.w, box.h, k, ""); }
    ctx.restore();
  }
  CS.cardImageBox = function (area, pos, gap, share) {
    if (pos === "left" || pos === "right") {
      var iw = area.w * 0.42;
      return { img: { x: pos === "left" ? area.x : area.x + area.w - iw, y: area.y, w: iw, h: area.h },
        text: { x: pos === "left" ? area.x + iw + gap : area.x, y: area.y, w: area.w - iw - gap, h: area.h } };
    }
    var ih = area.h * (share || 0.5);
    return { img: { x: area.x, y: area.y, w: area.w, h: ih }, text: { x: area.x, y: area.y + ih + gap, w: area.w, h: area.h - ih - gap } };
  };
  function placeholderImage(ctx, x, y, w, hh, k, label) {
    ctx.fillStyle = "#eceae2"; ctx.fillRect(x, y, w, hh);
    ctx.strokeStyle = "#b8b6ab"; ctx.lineWidth = Math.max(1, 2 * k);
    var c = Math.min(w, hh) * 0.16, cx = x + w / 2, cy = y + hh / 2 - c * 0.2;
    ctx.beginPath(); ctx.rect(cx - c, cy - c * 0.7, c * 2, c * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - c, cy + c * 0.5); ctx.lineTo(cx - c * 0.2, cy - c * 0.15); ctx.lineTo(cx + c * 0.3, cy + c * 0.25); ctx.lineTo(cx + c, cy - c * 0.3); ctx.stroke();
    if (label && hh > 60 * k) {
      ctx.fillStyle = "#5c5c56"; ctx.font = fontCss(600, 13 * k, "Manrope"); ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(label, cx, cy + c * 0.9); ctx.textAlign = "left";
    }
  }

  R.drawCellElement = function (ctx, el, box, o) {
    var k = o.k, th = o.theme, col = CS.cellColors(el, th, o.slideBg), M = CS.LAYOUT_METRICS;
    var pad = Math.min(M.pad, box.w * 0.08 / k, box.h * 0.08 / k) * k, padX = Math.min(M.pad, box.w * 0.08 / k) * k;
    var rad = (el.kind === "card" || (o.tf && o.tf.b) ? 0 : o.radius) * k, over = false, lg = o.lang, PH = o.ph ? CS.PLACEHOLDERS[CS.cl(lg)] : null;
    function ph(v, key) { return v || (PH ? PH[key] : ""); }
    function ph2(v, key, other) { return v || (other || (key === "body" && el.eyebrow && el.title) ? "" : ph(v, key)); }
    function faint(b, v) { if (!v && PH && b.text) { b.color = CS.mix(b.color, o.slideBg || "#ffffff", 0.55); } return b; }
    ctx.save();
    rr(ctx, box.x, box.y, box.w, box.h, rad); ctx.clip();
    if (col.bg && el.kind !== "card") { ctx.fillStyle = col.bg; ctx.fillRect(box.x, box.y, box.w, box.h); }
    var inner = { x: box.x + padX, y: box.y + pad, w: Math.max(4, box.w - padX * 2), h: Math.max(4, box.h - pad * 2) };
    if (o.tf) {
      var px = M.pad * k, py = o.tf.t === 1 ? CS.TF_PADY[0] * k : o.tf.t === 2 ? CS.TF_PADY[1] * k : pad, pl = px + (o.tf.l || 0), pr = px + (o.tf.r || 0);
      inner = { x: box.x + pl, y: box.y + py, w: Math.max(4, box.w - pl - pr), h: Math.max(4, box.h - py * 2) };
    }
    var sz = CS.TEXT_SIZES[el.size] || CS.TEXT_SIZES.m;
    function head(text, size, color) { return { text: text, font: fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, size * k, th.fontHead), size: size * k, lh: M.lhTitle, color: color, gapAfter: M.gap * k }; }
    function body(text, size, color) { return { text: text, font: fontCss(400, size * k, th.fontBody), size: size * k, lh: M.lhBody, color: color, gapAfter: M.gap * k }; }
    function eyebrow(text, color) { return { text: text, font: fontCss(700, M.eyebrow * k, th.fontBody), size: M.eyebrow * k, lh: 1.4, color: color, upper: true, gapAfter: 6 * k }; }
    function rich(b, obj, key, colors, max) {
      var rt = CS.rtOf(obj, key, max);
      if (rt && b.text === obj[key]) { b.rt = rt; b.family = th.fontBody; b.k = k; b.colors = colors; }
      if (o.editing && o.editing.id === el.id && o.editing.obj === obj && o.editing.key === key) { b.hide = true; if (!b.text) { b.text = " "; } b.edit = true; }
      b.key = key;
      return b;
    }
    function richT(b, obj, key, colors, max) {
      var rt = CS.rtTi(obj, key, max);
      if (rt && b.text === obj[key]) { b.rt = rt; b.family = th.fontHead; b.bold = th.fontHead !== "DM Serif Display"; b.k = k; b.colors = colors; }
      b.key = key;
      if (o.editing && o.editing.id === el.id && o.editing.obj === obj && o.editing.key === key) { b.hide = true; if (!b.text) { b.text = " "; } b.edit = true; b.head = true; }
      return b;
    }
    var cols0 = CS.rtColors(th, col.bg || o.slideBg || "#ffffff", col.text), links = o.links || null;
    function done(blocks) { blocks.forEach(function (b) {
      if (b && b.edit && o.rectOut) { o.rectOut.rect = b.at; o.rectOut.size = b.size; o.rectOut.lh = b.lh; o.rectOut.family = b.head ? th.fontHead : th.fontBody; o.rectOut.bold = !!b.head && th.fontHead !== "DM Serif Display"; o.rectOut.color = b.color; o.rectOut.colors = b.colors || cols0; o.rectOut.k = k; }
      if (b && b.key && b.at && o.rectOut && o.rectOut.keys) { o.rectOut.keys[el.id + ":" + b.key] = b.at; }
    }); }
    if (el.kind === "text" && col.bx) {
      var bnd = col.bx.s === "label" ? CS.bandColor(th, o.step || 1) : null;
      var tTi = bnd ? head(ph2(el.title, "title", el.body), Math.round(sz.title * 0.62), bnd.fg) : head(ph2(el.title, "title", el.body), sz.title, col.text);
      var tblB = [eyebrow(el.eyebrow, col.ey || col.accent), richT(faint(tTi, el.title), el, "title", bnd ? CS.rtColors(th, bnd.bg, bnd.fg) : cols0, 300), rich(faint(body(ph2(el.body, "body", el.title), sz.body, col.text), el.body), el, "body", cols0, 5000)];
      if (bnd && !el.title && PH) { tblB[1].color = CS.mix(bnd.fg, bnd.bg, 0.3); }
      over = boxedText(ctx, el, tblB, inner, k, col, bnd, o.radius == null ? 12 : o.radius, links); done(tblB);
    } else if (el.kind === "text") {
      var tbl = [eyebrow(el.eyebrow, col.accent), richT(faint(head(ph2(el.title, "title", el.body), sz.title, col.text), el.title), el, "title", cols0, 300), rich(faint(body(ph2(el.body, "body", el.title), sz.body, col.text), el.body), el, "body", cols0, 5000)];
      over = textBlocks(ctx, tbl, inner, k, el.align, o.tf && o.tf.t === 1 ? "middle" : el.valign, col, links); done(tbl);
    } else if (el.kind === "image") {
      var bmp = el.asset ? CS.image(el.asset) : null;
      if (bmp) { drawCellImage(ctx, bmp, box, el); } else { placeholderImage(ctx, box.x, box.y, box.w, box.h, k, el.asset ? "" : (CS.ct("Elige una imagen", lg))); }
    } else if (el.kind === "imagetext") {
      var left = (el.pos === "left" && box.w > box.h * 1.1) || box.w > box.h * 2;
      var ib = left ? { x: box.x, y: box.y, w: box.w * 0.45, h: box.h } : { x: box.x, y: box.y, w: box.w, h: box.h * 0.55 };
      var b2 = el.asset ? CS.image(el.asset) : null;
      if (b2) { drawCover(ctx, b2, ib.x, ib.y, ib.w, ib.h, "cover"); } else { placeholderImage(ctx, ib.x, ib.y, ib.w, ib.h, k, el.asset ? "" : (CS.ct("Elige una imagen", lg))); }
      var tb = left ? { x: box.x + box.w * 0.45 + pad, y: box.y + pad, w: box.w * 0.55 - pad * 2, h: box.h - pad * 2 } : { x: box.x + pad, y: box.y + box.h * 0.55 + pad * 0.7, w: box.w - pad * 2, h: box.h * 0.45 - pad * 1.2 };
      over = textBlocks(ctx, [richT(faint(head(ph(el.title, "title"), Math.round(sz.title * 0.7), col.text), el.title), el, "title", cols0, 300), rich(faint(body(ph(el.body, "body"), sz.body * 0.9, col.text), el.body), el, "body", cols0, 3000)], tb, k, "left", left ? "middle" : "top", col, links);
    } else if (el.kind === "link") {
      var bh = 44 * k, lab = el.label || (CS.ct("Abrir el enlace", lg));
      var tbox = { x: inner.x, y: inner.y, w: inner.w, h: Math.max(4, inner.h - bh - M.gap * k) };
      over = textBlocks(ctx, [richT(faint(head(ph(el.title, "link"), Math.round(sz.title * 0.75), col.text), el.title), el, "title", cols0, 300), rich(body(el.body, sz.body * 0.9, col.text), el, "body", cols0, 2000)], tbox, k, "left", "middle", col, links);
      ctx.font = fontCss(700, 16 * k, th.fontBody);
      var bw = Math.min(inner.w, ctx.measureText(lab + "  ↗").width + 36 * k), by = Math.min(inner.y + inner.h - bh, tbox.y + tbox.h + M.gap * k);
      ctx.fillStyle = col.button; rr(ctx, inner.x, by, bw, bh, bh / 2); ctx.fill();
      ctx.fillStyle = col.onButton; ctx.textBaseline = "middle"; ctx.textAlign = "center";
      ctx.save(); ctx.beginPath(); ctx.rect(inner.x, by, bw, bh); ctx.clip();
      ctx.fillText(lab + " ↗", inner.x + bw / 2, by + bh / 2); ctx.restore();
      ctx.textAlign = "left";
    } else if (el.kind === "card") {
      var faces = o.pdf ? ["front", "back"] : [o.face === "back" ? "back" : "front"];
      faces.forEach(function (f, i) {
        var g0 = 6 * k, fb0 = faces.length === 2 ? { x: box.x, y: box.y + i * box.h / 2, w: box.w, h: box.h / 2 } : box, ins = !o.pdf && o.ins ? o.ins : { t: 6, r: 6, b: 6, l: 6 };
        var fb = { x: fb0.x + ins.l * k, y: fb0.y + ins.t * k, w: Math.max(4, fb0.w - (ins.l + ins.r) * k), h: Math.max(4, fb0.h - (ins.t + ins.b) * k) }, frad = Math.min(16 * k * (o.radius == null ? 1 : Math.max(0, +o.radius || 0) / 12), fb.w / 2, fb.h / 2);
        var cf = CS.cardFace(el, f, th), bg = cf.under, fg = cf.fg;
        ctx.save(); if (lum(th.bg || "#ffffff") >= 0.2) { ctx.shadowColor = "rgba(0,0,0,.05)"; ctx.shadowBlur = 16 * k; ctx.shadowOffsetY = 3 * k; } ctx.fillStyle = "#ffffff"; rr(ctx, fb.x, fb.y, fb.w, fb.h, frad); ctx.fill(); ctx.restore();
        ctx.save(); rr(ctx, fb.x, fb.y, fb.w, fb.h, frad); ctx.clip();
        ctx.globalAlpha = cf.op;
        if (cf.mode === "gradient") { var gr = ctx.createLinearGradient(fb.x, fb.y, fb.x + fb.w, fb.y + fb.h); gr.addColorStop(0, cf.c1); gr.addColorStop(1, cf.c2); ctx.fillStyle = gr; }
        else { ctx.fillStyle = cf.c1; }
        ctx.fillRect(fb.x, fb.y, fb.w, fb.h); ctx.globalAlpha = 1;
        ctx.save(); ctx.strokeStyle = lum(cf.under) < 0.2 ? "rgba(255,255,255,.2)" : "rgba(20,20,20,.22)"; ctx.lineWidth = 1; rr(ctx, fb.x + 0.5, fb.y + 0.5, fb.w - 1, fb.h - 1, frad); ctx.stroke(); ctx.restore();
        if (o.hueco && el[f] && el[f].busca && !cf.img) { var hh0 = Math.min(40 * k, fb.h * 0.16); ctx.fillStyle = "#eceae2"; ctx.fillRect(fb.x, fb.y, fb.w, hh0); ctx.fillStyle = "#5c5c56"; ctx.font = fontCss(600, Math.min(13 * k, hh0 * 0.5), "Manrope"); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(CS.ct("Elige una imagen", lg), fb.x + fb.w / 2, fb.y + hh0 / 2); ctx.textAlign = "left"; ctx.textBaseline = "top"; }
        var fpad = Math.min((f === "back" ? 26 : 24) * k, fb.h * 0.12);
        var face = el[f] || {};
        var hint = f === "front" ? (o.pdf ? (CS.ct("ANVERSO", lg)) : (CS.ct("↻ Gira la tarjeta", lg))) : (CS.ct("REVERSO", lg));
        var area = cf.align === "auto" ? (f === "front" ? { x: fb.x + fpad, y: fb.y + Math.min(60 * k, fb.h * 0.18), w: fb.w - fpad * 2, h: fb.h - Math.min(60 * k, fb.h * 0.18) * 2 } : { x: fb.x + fpad, y: fb.y + fpad, w: fb.w - fpad * 2, h: fb.h - fpad - (o.pdf ? fpad * 0.6 + 21 * k : Math.min(68 * k, fb.h * 0.3)) }) : { x: fb.x + fpad, y: fb.y + fpad, w: fb.w - fpad * 2, h: fb.h - fpad * 2 - 44 * k };
        var withImg = cf.img, ipos = cf.bgImg ? "bg" : (el.imgPos || "top");
        if (withImg && faces.length === 2 && ipos !== "bg" && fb.w > fb.h * 1.1) { ipos = ipos === "right" ? "right" : "left"; }
        if (withImg) {
          if (ipos === "bg") {
            drawRef(ctx, face.img, fb, k, 0);
            var vl = CS.Img.veil(fg, cf.c1), vg = ctx.createLinearGradient(0, fb.y + fb.h, 0, fb.y);
            var vrgb = [1, 3, 5].map(function (n) { return parseInt(vl.color.substr(n, 2), 16); }).join(",");
            vg.addColorStop(0, "rgba(" + vrgb + "," + vl.a + ")"); vg.addColorStop(0.32, "rgba(" + vrgb + "," + vl.a + ")"); vg.addColorStop(1, "rgba(" + vrgb + "," + (vl.a * 0.1) + ")");
            ctx.fillStyle = vg; ctx.fillRect(fb.x, fb.y, fb.w, fb.h);
          } else {
            var parts = CS.cardImageBox(area, ipos, 10 * k, faces.length === 2 ? 0.4 : 0.5);
            drawRef(ctx, face.img, parts.img, k, 8 * k);
            area = parts.text;
          }
        }
        var ftitle = face.title || (!face.body && PH ? PH[f] : "");
        var small = withImg && ipos !== "bg";
        var szm = cf.size === "xl" ? 3.2 : cf.size === "l" ? 1.5 : 1;
        var hb = head(ftitle, small ? 22 : szm === 1 ? 26 : Math.round(sz.title * 0.8 * szm), fg); if (f === "back" && !withImg) { hb.gapAfter = 16 * k; }
        hb.font = fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, hb.size, th.fontHead);  if (!face.title && !face.body && PH) { hb.color = CS.mix(fg, bg, 0.4); }
        richT(hb, face, "title", CS.rtColors(th, cf.under, fg), 300);
        var bb = rich(body(face.body, small ? 17 : szm === 1 ? 18 : sz.body, fg), face, "body", CS.rtColors(th, cf.under, fg), 2000); if (szm === 1 && !small) { bb.lh = 1.5; }
        var blocks = [hb, bb];
        var acc = CS.readable(th.primary, cf.under);
        if (f === "front" && cf.align === "auto" && !withImg && szm === 1 && o.cardNo) { ctx.save(); ctx.fillStyle = acc; ctx.font = fontCss(600, Math.max(9, 12.5 * k), th.fontBody); ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.fillText((o.cardNo < 10 ? "0" : "") + o.cardNo, fb.x + fpad, fb.y + 20 * k); ctx.restore(); }
        if (o.pdf && typeof document !== "undefined") {
          var tctx = document.createElement("canvas").getContext("2d"), valn = ipos === "bg" ? "bottom" : cf.align === "auto" && !(withImg && ipos !== "bg") ? (f === "front" ? "middle" : "top") : "middle";
          var base = blocks.map(function (b) { return { size: b.size, font: b.font, gap: b.gapAfter }; });
          for (var sc = 0.95; sc >= 0.69 && textBlocks(tctx, blocks, area, k, cf.align === "auto" ? "left" : cf.align, valn, col); sc -= 0.05) {
            blocks.forEach(function (b, n) { b.size = base[n].size * sc; b.font = String(base[n].font).replace(/([\d.]+)px/, function () { return (base[n].size * sc) + "px"; }); b.gapAfter = base[n].gap * sc; if (b.rt) { b.k = k * sc; } });
          }
        }
        if (textBlocks(ctx, blocks, area, k, cf.align === "auto" ? "left" : cf.align, ipos === "bg" ? "bottom" : cf.align === "auto" && !(withImg && ipos !== "bg") ? (f === "front" ? "middle" : "top") : "middle", col)) { over = true; }
        if (o.pdf) {
          ctx.font = fontCss(700, 12 * k, th.fontBody); ctx.fillStyle = fg; ctx.globalAlpha = 0.85; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
          ctx.fillText(hint, fb.x + fb.w / 2, fb.y + fb.h - fpad * 0.6); ctx.globalAlpha = 1; ctx.textAlign = "left";
        } else {
          var rr0 = 17 * k, cx0 = fb.x + fb.w - 14 * k - rr0, cy0 = fb.y + fb.h - 14 * k - rr0;
          var dd = CS.darkDetail(th);
          ctx.save(); ctx.beginPath(); ctx.arc(cx0, cy0, rr0, 0, Math.PI * 2); ctx.fillStyle = dd ? dd.disc : "#fbfaf7"; ctx.fill(); ctx.restore();
          ctx.save(); ctx.strokeStyle = dd ? "rgba(255,255,255,.2)" : "rgba(20,20,20,.12)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx0, cy0, rr0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = dd ? dd.fg : CS.readable(th.primary, "#fbfaf7"); ctx.lineCap = "round"; ctx.lineJoin = "round";
          var isc = 16 * k / 24; ctx.translate(cx0 - 8 * k, cy0 - 8 * k); ctx.scale(isc, isc); ctx.lineWidth = 2.2;
          if (typeof Path2D === "function") { ctx.stroke(new Path2D("M20 11a8 8 0 1 0-2.3 5.7")); ctx.stroke(new Path2D("M20 4v7h-7")); }
          ctx.restore();
          ctx.textAlign = "left"; ctx.textBaseline = "top";
        }
        ctx.restore();
      });
    } else if (el.kind === "video") {
      ctx.translate(box.x, box.y);
      R.drawVideoBox(ctx, { w: box.w / k, h: box.h / k, poster: el.poster, source: el.source, provider: el.provider, title: el.title, page: el.page, vx: el.vx, lang: lg }, k, o.pdf);
    } else if ((el.kind === "audio" || el.kind === "file") && CS.Medios) {
      over = CS.Medios.draw(ctx, el, box, o, { k: k, th: th, lg: lg, D: CS.LayoutDraw });
    } else if ((el.kind === "hotspots" || el.kind === "infographic") && R.drawInteractive) {
      over = R.drawInteractive(ctx, el, box, o, { pad: pad, rad: rad, col: col, head: head, body: body });
    } else if (el.kind === "decision") {
      over = drawDecision(ctx, el, box, inner, o, k, th, lg, PH);
    } else if (el.kind === "steps") {
      over = drawSteps(ctx, el, box, o, k, th, lg, PH);
    } else if (el.kind === "quiz") {
      var qdk = !!col.bg && lum(col.bg) < 0.2, qix = qdk ? CS.ixColors(col.bg, th.primary) : null;
      ctx.strokeStyle = qdk ? "rgba(255,255,255,.16)" : "#d9d8cf"; ctx.lineWidth = Math.max(1, k); rr(ctx, box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1, rad); ctx.stroke();
      var qp = Math.min(24 * k, box.w * 0.08, box.h * 0.08), qx = box.x + qp, qw = Math.max(4, box.w - qp * 2), y = box.y + qp, bottom = box.y + box.h - qp;
      ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
      ctx.textBaseline = "top"; ctx.textAlign = "left";
      ctx.font = fontCss(700, 13 * k, th.fontBody); ctx.fillStyle = col.accent;
      ctx.fillText((CS.ct("PREGUNTA", lg)), qx, y); y += 13 * k * 1.4 + 4 * k;
      ctx.font = fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, 21 * k, th.fontHead); ctx.fillStyle = col.text;
      var qrt = el.prompt ? CS.rtOf(el, "prompt", 1000) : null;
      if (qrt) { var qrl = richLines(ctx, { rt: qrt, family: th.fontHead, bold: th.fontHead !== "DM Serif Display", size: 21 * k, lh: 1.3, color: col.text, colors: cols0, k: k }, qw); drawRichLines(ctx, qrl, qx, y, qw, "left", links); y += qrl.reduce(function (t, l) { return t + l.lh + (l.gap || 0); }, 0); }
      else { lines(ctx, el.prompt || (CS.ct("Escribe la pregunta", lg)), qw).forEach(function (l) { ctx.fillText(l, qx, y); y += 21 * k * 1.3; }); }
      y += 10 * k;
      ctx.font = fontCss(400, 13 * k, th.fontBody); ctx.fillStyle = qdk ? qix.muted : "#4b5563";
      ctx.fillText(CS.ct("Elige una respuesta.", lg), qx, y); y += 13 * k * 1.4 + 8 * k;
      ctx.font = fontCss(400, 15 * k, th.fontBody);
      el.options.forEach(function (op, j) {
        var ls = lines(ctx, op.text || ((CS.ct("Opción ", lg)) + String.fromCharCode(65 + j)), qw - 46 * k), ohh = 18 * k + ls.length * 15 * k * 1.45 + 3;
        var ort = op.text ? CS.rtOp(op, "text", 500) : null, orl = ort ? richLines(ctx, { rt: ort, family: th.fontBody, size: 15 * k, lh: 1.45, color: col.text, colors: cols0, k: k }, qw - 46 * k) : null;
        if (orl) { ohh = 18 * k + orl.reduce(function (t, l) { return t + l.lh; }, 0) + 3; }
        ctx.strokeStyle = qdk ? "rgba(255,255,255,.22)" : "#e5e7eb"; ctx.lineWidth = Math.max(1, 1.5 * k); rr(ctx, qx, y, qw, ohh, 10 * k); ctx.stroke();
        ctx.strokeStyle = qdk ? qix.muted : "#9ca3af"; ctx.beginPath(); ctx.arc(qx + 20 * k, y + 9 * k + 10 * k, 7 * k, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = col.text;
        if (orl) { drawRichLines(ctx, orl, qx + 38 * k, y + 9 * k + 1, qw - 46 * k, "left", null); ctx.textBaseline = "top"; ctx.font = fontCss(400, 15 * k, th.fontBody); }
        else { ls.forEach(function (l, i) { ctx.fillText(l, qx + 38 * k, y + 9 * k + 1 + i * 15 * k * 1.45 + 2 * k); }); }
        y += ohh + 6 * k;
      });
      y += 4 * k;
      ctx.font = fontCss(700, 15 * k, th.fontBody);
      var cl = CS.ct("Comprobar", lg), cw = ctx.measureText(cl).width + 32 * k;
      ctx.fillStyle = col.button; rr(ctx, qx, y, cw, 40 * k, 10 * k); ctx.fill();
      ctx.fillStyle = col.onButton; ctx.textBaseline = "middle"; ctx.fillText(cl, qx + 16 * k, y + 20 * k);
      y += 40 * k;
      if (y > bottom + 2) { over = true; }
      ctx.restore();
    }
    ctx.restore();
    return over;
  };

  CS.LayoutDraw = { lines: lines, textBlocks: textBlocks, richLines: richLines, drawRichLines: drawRichLines, rr: rr, fontCss: fontCss, drawCover: drawCover, placeholderImage: placeholderImage, drawRef: drawRef, drawCellImage: drawCellImage };

  CS.DEC_WIDE = { 2: 480, 3: 608, 4: 768 };
  var ixMemo = {};
  CS.ixColors = function (bg, acc) { var key = bg + acc; if (!ixMemo[key]) { ixMemo[key] = window.CurioseaScorm.ixColors(bg, acc); } return ixMemo[key]; };
  CS.decWide = function (wRef, n) { return wRef >= (CS.DEC_WIDE[n] || CS.DEC_WIDE[4]); };
  CS.decSub = function (el, lang) { return String(el.sub || "").trim() || (CS.ct("Elige una opción: verás qué pasa.", lang)); };
  function decArrow(ctx, cx, cy, r, k, ix, filled) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = filled ? ix.acc : ix.ico; ctx.fill();
    if (!filled) { ctx.strokeStyle = ix.line; ctx.lineWidth = Math.max(1, k); ctx.stroke(); }
    ctx.strokeStyle = filled ? CS.onColor(ix.acc) : ix.acc; ctx.lineWidth = 1.3 * k; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    var a = r * 0.42; ctx.moveTo(cx - a, cy); ctx.lineTo(cx + a, cy); ctx.moveTo(cx + a * 0.15, cy - a * 0.85); ctx.lineTo(cx + a, cy); ctx.lineTo(cx + a * 0.15, cy + a * 0.85); ctx.stroke(); ctx.restore();
  }
  function decLetter(ctx, cx, cy, r, k, ix, th, ch) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = ix.ico; ctx.fill();
    ctx.fillStyle = ix.acc; ctx.font = fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, 14 * k, th.fontHead); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(ch, cx, cy + 0.5 * k); ctx.restore();
  }
  function drawDecision(ctx, el, box, inner0, o, k, th, lg, PH) {
    var inner = { x: box.x + 9 * k, y: box.y + 9 * k, w: Math.max(4, box.w - 18 * k), h: Math.max(4, box.h - 18 * k) };
    var ix = CS.ixColors(o.ixBg || th.bg, th.primary), n = Math.max(2, Math.min(4, el.options.length)), wide = CS.decWide(box.w / k, n) && !o.a11y;
    var hf = fontCss(th.fontHead === "DM Serif Display" ? 400 : 700, (wide ? 22.7 : 26) * k, th.fontHead), bf = fontCss(400, 12.7 * k, th.fontBody);
    var qs = (wide ? 22.7 : 26) * k, ss = (wide ? 12.2 : 13) * k, qlh = qs * 1.14, x = inner.x, w = inner.w;
    var prompt = el.prompt || (PH ? (CS.ct("Escribe la pregunta o la situación", lg)) : "");
    ctx.font = hf; var ql = lines(ctx, prompt, w);
    var qrt = el.prompt ? CS.rtOf(el, "prompt", 1000) : null, qrl = null;
    if (qrt) { qrl = richLines(ctx, { rt: qrt, family: th.fontHead, bold: th.fontHead !== "DM Serif Display", size: qs, lh: 1.14, color: ix.text, colors: CS.rtColors(th, th.bg, ix.text), k: k }, w); }
    var sub = CS.decSub(el, o.lang), brs = o.decBr || null;
    ctx.font = fontCss(400, ss, th.fontBody); var sl = lines(ctx, sub, w);
    function optText(op, j) { return op.text || (PH ? (CS.ct("Opción ", lg)) + "ABCD".charAt(j) : ""); }
    function optRich(op, tw) { var r = op.text ? CS.rtOp(op, "text", 300) : null; return r ? richLines(ctx, { rt: r, family: th.fontBody, size: 12.7 * k, lh: 1.4, color: ix.text, colors: CS.rtColors(th, ix.card, ix.text), k: k }, tw) : null; }
    function lsH(p) { return p.rl ? p.rl.reduce(function (t, l) { return t + l.lh; }, 0) : p.ls.length * lh; }
    function brLine(j) { return brs && brs[j] ? "→ " + (CS.ct("Respuesta ", lg)) + "ABCD".charAt(j) + " · " + brs[j] + (brs[j] === 1 ? CS.ct(" diapositiva", lg) : CS.ct(" diapositivas", lg)) : ""; }
    var P0 = 13.9 * k, PV = 12.1 * k, R0 = 13 * k, A0 = 12 * k, G = wide ? 10 * k : 9 * k, lh = 12.7 * k * 1.4, blh = 12 * k * 1.4, opts = [];
    ctx.font = bf;
    if (wide) {
      var cw = (w - G * (n - 1)) / n, tw = Math.max(4, cw - P0 * 2), ch = 0;
      el.options.slice(0, 4).forEach(function (op, j) { var ls = lines(ctx, optText(op, j), tw), bl = brLine(j), q0 = { ls: ls, bl: bl, rl: optRich(op, tw) }; ctx.font = bf; var hh = P0 + R0 * 2 + 10 * k + lsH(q0) + (bl ? blh + 4 * k : 0) + 12 * k + A0 * 2 + P0; opts.push(q0); ch = Math.max(ch, hh); });
      ch = Math.max(ch, 105 * k);
    } else {
      var tw2 = Math.max(4, w - P0 - R0 * 2 - 12 * k - 12 * k - A0 * 2 - P0);
      el.options.slice(0, 4).forEach(function (op, j) { var ls = lines(ctx, optText(op, j), tw2), bl = brLine(j), q1 = { ls: ls, bl: bl, rl: optRich(op, tw2) }; ctx.font = bf; q1.h = Math.max(R0 * 2, lsH(q1) + (bl ? blh + 2 * k : 0)) + PV * 2; opts.push(q1); });
    }
    var qH = qrl ? qrl.reduce(function (t, l) { return t + l.lh + (l.gap || 0); }, 0) : ql.length * qlh;
    var hEy = 9.6 * k * 1.4, total = hEy + 8 * k + qH + 6 * k + sl.length * ss * 1.4 + 16 * k;
    total += wide ? ch : opts.reduce(function (t, p) { return t + p.h; }, 0) + G * (opts.length - 1);
    var y = inner.y + (wide ? 0 : Math.max(0, (inner.h - total) / 2));
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    ctx.textBaseline = "top"; ctx.textAlign = "left";
    ctx.font = fontCss(600, 9.6 * k, th.fontBody); ctx.fillStyle = ix.acc;
    var ey = CS.ct("DECISIÓN", lg), ex = x;
    for (var c = 0; c < ey.length; c++) { ctx.fillText(ey.charAt(c), ex, y); ex += ctx.measureText(ey.charAt(c)).width + 1.35 * k; }
    y += hEy + 8 * k;
    ctx.font = hf; ctx.fillStyle = el.prompt ? ix.text : CS.mix(ix.text, th.bg, 0.55);
    if (qrl) { drawRichLines(ctx, qrl, x, y, w, "left", null); y += qH; } else { ql.forEach(function (l) { ctx.fillText(l, x, y + (qlh - qs) / 2); y += qlh; }); }
    y += 6 * k;
    ctx.font = fontCss(400, ss, th.fontBody); ctx.fillStyle = ix.muted;
    sl.forEach(function (l) { ctx.fillText(l, x, y); y += ss * 1.4; });
    y += 16 * k;
    var hov = o.decHover == null ? -1 : o.decHover;
    opts.forEach(function (p, j) {
      var ox = wide ? x + j * (cw + G) : x, ow = wide ? cw : w, oh = wide ? ch : p.h;
      ctx.fillStyle = j === hov ? ix["card-h"] : ix.card; rr(ctx, ox, y, ow, oh, 13.9 * k); ctx.fill();
      var tc = el.options[j].text ? ix.text : CS.mix(ix.text, ix.card, 0.55);
      if (wide) {
        decLetter(ctx, ox + P0 + R0, y + P0 + R0, R0, k, ix, th, "ABCD".charAt(j));
        var ty = y + P0 + R0 * 2 + 10 * k; ctx.font = bf; ctx.fillStyle = tc; ctx.textBaseline = "top";
        if (p.rl) { drawRichLines(ctx, p.rl, ox + P0, ty, cw - P0 * 2, "left", null); ty += lsH(p); ctx.textBaseline = "top"; } else { p.ls.forEach(function (l) { ctx.fillText(l, ox + P0, ty + (lh - 12.7 * k) / 2); ty += lh; }); }
        if (p.bl) { ctx.font = fontCss(600, 12 * k, th.fontBody); ctx.fillStyle = ix.acc; ctx.fillText(p.bl, ox + P0, ty + 4 * k); }
        decArrow(ctx, ox + P0 + A0, y + oh - P0 - A0, A0, k, ix, j === hov);
      } else {
        decLetter(ctx, ox + P0 + R0, y + oh / 2, R0, k, ix, th, "ABCD".charAt(j));
        var th0 = lsH(p) + (p.bl ? blh + 2 * k : 0), ty2 = y + (oh - th0) / 2, tx = ox + P0 + R0 * 2 + 12 * k;
        ctx.font = bf; ctx.fillStyle = tc; ctx.textBaseline = "top";
        if (p.rl) { drawRichLines(ctx, p.rl, tx, ty2, tw2, "left", null); ty2 += lsH(p); ctx.textBaseline = "top"; } else { p.ls.forEach(function (l) { ctx.fillText(l, tx, ty2 + (lh - 12.7 * k) / 2); ty2 += lh; }); }
        if (p.bl) { ctx.font = fontCss(600, 12 * k, th.fontBody); ctx.fillStyle = ix.acc; ctx.fillText(p.bl, tx, ty2 + 2 * k); }
        decArrow(ctx, ox + ow - P0 - A0, y + oh / 2, A0, k, ix, j === hov);
        y += oh + G;
      }
    });
    ctx.restore();
    return total > inner.h + 2;
  }
  CS.STEPS_MIN = 2; CS.STEPS_MAX = 6;
  CS.STEP_ICONS = ["clipboard-list", "message-circle", "headphones", "handshake", "flag", "check"];
  CS.newStepItem = function (icon) { return { id: CS.uid("i"), icon: icon === undefined ? "arrow-right" : icon, title: "", body: "", dtitle: "", lead: "", ex: "" }; };
  CS.newSteps = function () {
    return { id: CS.uid("e"), kind: "steps", eyebrow: "", title: "", sub: "", items: CS.STEP_ICONS.slice(0, 4).map(function (ic) { return CS.newStepItem(ic); }), bg: null, color: null };
  };
  CS.stepsSub = function (el, lang) { return String(el.sub || "").trim() || (CS.ct("Abre cada paso para ver un ejemplo.", lang)); };
  CS.stepsCols = function (wRef, n) {
    n = Math.max(1, Math.min(CS.STEPS_MAX, n));
    if (wRef >= 560) { return { mode: "w", cols: n <= 4 ? n : 3 }; }
    if (wRef >= 368) { return { mode: "m", cols: Math.min(2, n) }; }
    return { mode: "s", cols: 1 };
  };
  CS.stepsIssues = function (el) {
    var out = [];
    if (el.items.length < CS.STEPS_MIN) { out.push("Necesita al menos " + CS.STEPS_MIN + " pasos."); }
    var groups = {}, order = [];
    el.items.forEach(function (it, i) {
      var miss = [];
      if (!String(it.title || "").trim()) { miss.push("título"); }
      if (!String(it.ex || "").trim()) { miss.push("ejemplo"); }
      if (!miss.length) { return; }
      var key = miss.join(" ni ");
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(i + 1);
    });
    var parts = order.map(function (key) {
      var ns = groups[key], list = ns.length === 1 ? String(ns[0]) : ns.slice(0, -1).join(", ") + " y " + ns[ns.length - 1];
      return (ns.length === 1 ? "El paso " + list + " no tiene " : "Los pasos " + list + " no tienen ") + key + ".";
    });
    if (parts.length) { out.push(parts.join(" ")); }
    return out;
  };
  function two(i) { return (i < 9 ? "0" : "") + (i + 1); }
  CS.stepNum = two;
  CS.stepsText = function (e) {
    var parts = [e.eyebrow, e.title].filter(function (t) { return String(t || "").trim(); });
    e.items.forEach(function (it, i) { parts.push([two(i) + ". " + (it.title || ""), it.body, (it.dtitle || it.title || ""), it.lead, it.ex].filter(function (t) { return String(t || "").trim(); }).join("\n")); });
    return parts.join("\n");
  };
  function stArrow(ctx, cx, cy, r, u, ix, filled, down) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = filled ? ix.acc : ix.ico; ctx.fill();
    if (!filled) { ctx.strokeStyle = ix.line; ctx.lineWidth = Math.max(1, u); ctx.stroke(); }
    ctx.translate(cx, cy); if (down) { ctx.rotate(Math.PI / 2); }
    ctx.strokeStyle = filled ? CS.onColor(ix.acc) : ix.acc; ctx.lineWidth = 1.3 * u; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    var a = r * 0.42; ctx.moveTo(-a, 0); ctx.lineTo(a, 0); ctx.moveTo(a * 0.15, -a * 0.85); ctx.lineTo(a, 0); ctx.lineTo(a * 0.15, a * 0.85); ctx.stroke(); ctx.restore();
  }
  function stCheck(ctx, x, cy, s, u, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.5 * u; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    ctx.moveTo(x + s * 0.12, cy + s * 0.02); ctx.lineTo(x + s * 0.4, cy + s * 0.3); ctx.lineTo(x + s * 0.88, cy - s * 0.3); ctx.stroke(); ctx.restore();
  }
  CS.stepsHits = {};
  function drawSteps(ctx, el, box, o, k, th, lg, PH) {
    var items = (el.items || []).slice(0, CS.STEPS_MAX), n = items.length;
    if (!n) { return false; }
    var g = CS.stepsCols(box.w / k, n), mode = g.mode, cols = g.cols, ix = CS.ixColors(o.ixBg || th.bg, th.primary), pdf = !!o.pdf;
    var hw = th.fontHead === "DM Serif Display" ? 400 : 700, P0 = 8.8 * k;
    var x0 = box.x + P0, W = Math.max(8, box.w - P0 * 2), H = box.h - P0 * 2;
    var openIdx = -1, sub = !pdf && o.ph && CS.InteractiveEditor && CS.Editor && CS.Editor.sel === el.id ? CS.InteractiveEditor.sub : null;
    if (sub) { items.forEach(function (it, i) { if (it.id === sub) { openIdx = i; } }); }
    var rtC = CS.rtColors(th, ix.card, ix.text), rtD = CS.rtColors(th, ix.ico, ix.text);
    function faintOn(c, bg) { return CS.mix(c, bg, 0.5); }
    function hf(sz) { return fontCss(hw, sz, th.fontHead); }
    function bf(sz, w) { return fontCss(w || 400, sz, th.fontBody); }
    function textH(ls, lh) { return ls.reduce(function (t, l) { return t + (l.lh != null ? l.lh + (l.gap || 0) : lh); }, 0); }
    function para(obj, key, max, txt, size, lh, w, fam, colors, color, bold, ti, pre) {
      var rt = obj && obj[key] === txt ? (ti ? CS.rtTi(obj, key, max) : CS.rtOf(obj, key, max)) : null;
      if (rt && pre) { rt = [{ k: "p", r: [{ t: pre }].concat(rt[0].r) }]; txt = pre + txt; }
      if (rt) { var rl = richLines(ctx, { rt: rt, family: fam, size: size, lh: lh, color: color, colors: colors, k: curU, bold: bold }, w); return { ls: rl, rich: true, h: textH(rl) }; }
      ctx.font = fam === th.fontHead ? hf(size) : bf(size); var pl = lines(ctx, txt, w); return { ls: pl, rich: false, h: pl.length * size * lh, size: size, lh: lh, font: ctx.font, color: color };
    }
    function drawPara(p, x, y, w, links) {
      if (p.rich) { drawRichLines(ctx, p.ls, x, y, w, "left", links); return; }
      ctx.font = p.font; ctx.fillStyle = p.color; ctx.textBaseline = "top"; ctx.textAlign = "left";
      p.ls.forEach(function (l, j) { ctx.fillText(l, x, y + j * p.size * p.lh + (p.size * p.lh - p.size) / 2); });
    }
    var curU = k;
    function run(f, draw) {
      var u = k * f, y = box.y + P0; curU = u;
      if (draw && o.ph && !pdf) { CS.stepsHits[el.id] = []; }
      var gap = (mode === "s" ? 10 : 14) * u, cw = (W - gap * (cols - 1)) / cols;
      if (String(el.eyebrow || "").trim()) {
        if (draw) {
          ctx.font = bf(11 * u, 700); ctx.fillStyle = ix.acc; ctx.textBaseline = "top"; ctx.textAlign = "left";
          var ex0 = x0, ey = String(el.eyebrow).toUpperCase();
          for (var c = 0; c < ey.length; c++) { ctx.fillText(ey.charAt(c), ex0, y); ex0 += ctx.measureText(ey.charAt(c)).width + 1.6 * u; }
        }
        y += 11 * 1.4 * u + 8 * u;
      }
      if (String(el.title || "").trim()) {
        var tsz = (mode === "w" ? 32 : 26) * u, trt = CS.rtTi(el, "title", 200);
        if (trt) { var tp = para(el, "title", 200, el.title, tsz, 1.12, W, th.fontHead, CS.rtColors(th, th.bg, ix.text), ix.text, hw === 700, true); if (draw) { drawPara(tp, x0, y, W); } y += tp.h + 6 * u; }
        else {
        ctx.font = hf(tsz); var tl = lines(ctx, el.title, W);
        if (draw) { ctx.fillStyle = ix.text; ctx.textBaseline = "top"; tl.forEach(function (l, j) { ctx.fillText(l, x0, y + j * tsz * 1.12 + tsz * 0.06); }); }
        y += tl.length * tsz * 1.12 + 6 * u;
        }
      }
      ctx.font = bf(14.5 * u); var sl = lines(ctx, CS.stepsSub(el, o.lang), W);
      if (draw) { ctx.fillStyle = ix.muted; ctx.textBaseline = "top"; sl.forEach(function (l, j) { ctx.fillText(l, x0, y + j * 14.5 * 1.4 * u + 2 * u); }); }
      var cmp = mode === "w" && !pdf && openIdx >= 0;
      var cmpM = mode === "m" && !pdf && openIdx >= 0;
      y += sl.length * 14.5 * 1.4 * u + (mode === "w" && !cmp ? 20 : cmpM ? 10 : 14) * u;
      var pt = (cmpM ? 12 : mode === "s" || cmp ? 14 : 18) * u, ph = (mode === "s" ? 16 : 18) * u, pb = (cmpM ? 12 : 14) * u, gi = (cmpM ? 6 : mode === "s" || cmp ? 8 : 10) * u, tsz2 = (mode === "w" ? 22 : 19) * u;
      var icS = mode === "s" ? 34 * u : (cmp ? 36 : 42) * u, showIc = mode !== "m";
      var cards = items.map(function (it, i) {
        var iw = cw - ph * 2, hasIc = showIc && !!(it.icon && CS.icon(it.icon)), tw = mode === "s" && hasIc ? iw - icS - 12 * u : iw;
        var tt = it.title || (PH ? (CS.ct("Paso ", lg)) + (i + 1) : "");
        ctx.font = hf(tsz2); var tls = lines(ctx, tt, tw);
        var tpr = it.title ? para(it, "title", 120, it.title, tsz2, 1.15, tw, th.fontHead, rtC, ix.text, hw === 700, true) : null;
        if (tpr && !tpr.rich) { tpr = null; }
        var bt = it.body || (PH ? (CS.ct("Texto breve", lg)) : "");
        var bp = para(it, "body", 600, bt, 14 * u, 1.45, iw, th.fontBody, rtC, it.body ? ix.text : faintOn(ix.text, ix.card));
        var th0 = tpr ? tpr.h : tls.length * tsz2 * 1.15, head = mode === "s" && hasIc ? Math.max(icS, th0) : th0;
        var h = pt + 11.5 * 1.4 * u + gi + (mode === "w" && hasIc ? icS + gi : 0) + 2 * u + head + (cmpM && i !== openIdx ? 0 : gi + bp.h) + (pdf ? 0 : gi + (cmpM ? 4 : 8) * u + 28 * u) + pb;
        return { it: it, i: i, tls: tls, tpr: tpr, tt: tt, bp: bp, th0: th0, head: head, hasIc: hasIc, h: Math.max(h, mode === "w" && !pdf ? (cmp ? 185 : 210) * u : 0), tw: tw };
      });
      function detail(i, w) {
        var it = items[i], dp = (mode === "w" && !cmp ? 18 : cmp ? 12 : 14) * u, dx = (mode === "w" ? 22 : 18) * u, xs = pdf ? 0 : 36 * u, hs = (cmp ? 19 : mode === "w" ? 21 : 18) * u, es = (cmp ? 20 : mode === "w" ? 22 : 18) * u;
        var iw = w - dx * 2 - 3 * u;
        ctx.font = hf(hs); var hl = lines(ctx, two(i) + " · " + (it.dtitle || it.title || (PH ? (CS.ct("Paso ", lg)) + (i + 1) : "")), iw - xs);
        var hk = it.dtitle ? "dtitle" : "title", hpr = it[hk] ? para(it, hk, 120, it[hk], hs, 1.25, iw - xs, th.fontHead, rtD, ix.text, hw === 700, true, two(i) + " · ") : null;
        if (hpr && !hpr.rich) { hpr = null; }
        var lp = it.lead ? para(it, "lead", 600, it.lead, 14.5 * u, 1.45, iw, th.fontBody, rtD, ix.muted) : null;
        var et = it.ex || (PH ? (CS.ct("Escribe el ejemplo", lg)) : "");
        var ep = para(it, "ex", 1000, et, es, 1.35, iw, th.fontHead, rtD, it.ex ? ix.text : faintOn(ix.text, ix.ico), hw === 700);
        var h = dp * 2 + (hpr ? hpr.h : hl.length * hs * 1.25) + 6 * u + (lp ? lp.h + 8 * u : 0) + ep.h;
        return { h: h, hl: hl, hpr: hpr, hs: hs, lp: lp, ep: ep, dp: dp, dx: dx, iw: iw };
      }
      function drawDetail(d, x, y0, w) {
        ctx.save();
        rr(ctx, x, y0, w, d.h, 12 * u); ctx.fillStyle = ix.ico; ctx.fill(); ctx.strokeStyle = ix.line; ctx.lineWidth = Math.max(1, u); ctx.stroke();
        ctx.save(); rr(ctx, x, y0, w, d.h, 12 * u); ctx.clip(); ctx.fillStyle = ix.acc; ctx.fillRect(x, y0, 3 * u, d.h); ctx.restore();
        var tx = x + 3 * u + d.dx, ty = y0 + d.dp;
        ctx.font = hf(d.hs); ctx.fillStyle = ix.text; ctx.textBaseline = "top"; ctx.textAlign = "left";
        if (d.hpr) { drawPara(d.hpr, tx, ty, d.iw); ty += d.hpr.h; } else { d.hl.forEach(function (l) { ctx.fillText(l, tx, ty + d.hs * 0.12); ty += d.hs * 1.25; }); }
        ty += 6 * u;
        if (d.lp) { drawPara(d.lp, tx, ty, d.iw); ty += d.lp.h + 8 * u; }
        drawPara(d.ep, tx, ty, d.iw, o.links || null);
        if (!pdf) {
          var cx = x + w - 14 * u - 14 * u, cy = y0 + 14 * u + 14 * u, r = 14 * u;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = ix.ico; ctx.fill(); ctx.strokeStyle = ix.line; ctx.lineWidth = Math.max(1, u); ctx.stroke();
          ctx.strokeStyle = ix.muted; ctx.lineWidth = 1.3 * u; ctx.lineCap = "round"; ctx.beginPath(); var a = 4 * u;
          ctx.moveTo(cx - a, cy - a); ctx.lineTo(cx + a, cy + a); ctx.moveTo(cx + a, cy - a); ctx.lineTo(cx - a, cy + a); ctx.stroke();
        }
        ctx.restore();
      }
      function drawCard(cd, x, y0, w, hh) {
        var open = cd.i === openIdx, it = cd.it;
        if (o.ph && !pdf) { (CS.stepsHits[el.id] = CS.stepsHits[el.id] || []).push({ id: it.id, i: cd.i, x: (x - box.x) / k, y: (y0 - box.y) / k, w: w / k, h: hh / k }); }
        ctx.save();
        rr(ctx, x, y0, w, hh, 16 * u); ctx.fillStyle = open ? ix.ico : ix.card; ctx.fill();
        if (open) { ctx.strokeStyle = ix.acc; ctx.lineWidth = Math.max(1, u); rr(ctx, x + 0.5, y0 + 0.5, w - 1, hh - 1, 16 * u); ctx.stroke(); }
        var cx = x + ph, cy = y0 + pt, cwi = w - ph * 2;
        ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.font = bf(11.5 * u, 700); ctx.fillStyle = ix.acc;
        ctx.fillText(two(cd.i), cx, cy + 1.6 * u);
        if (open && !o.ph) {
          ctx.font = bf(11.5 * u); var vt = CS.ct("Visto", lg), vw = ctx.measureText(vt).width; ctx.fillStyle = ix.muted;
          ctx.fillText(vt, cx + cwi - vw, cy + 1.6 * u); stCheck(ctx, cx + cwi - vw - 15 * u, cy + 8 * u, 12 * u, u, ix.muted);
        }
        cy += 11.5 * 1.4 * u + gi;
        if (mode === "w" && cd.hasIc) {
          ctx.beginPath(); ctx.arc(cx + icS / 2, cy + icS / 2, icS / 2, 0, Math.PI * 2); ctx.fillStyle = open ? ix.card : ix.ico; ctx.fill();
          if (CS.drawIcon) { CS.drawIcon(ctx, it.icon, cx + icS / 2, cy + icS / 2, 20 * u, ix.acc); }
          cy += icS + gi;
        }
        cy += 2 * u;
        var tx = cx;
        if (mode === "s" && cd.hasIc) {
          ctx.beginPath(); ctx.arc(cx + icS / 2, cy + cd.head / 2, icS / 2, 0, Math.PI * 2); ctx.fillStyle = open ? ix.card : ix.ico; ctx.fill();
          if (CS.drawIcon) { CS.drawIcon(ctx, it.icon, cx + icS / 2, cy + cd.head / 2, 17 * u, ix.acc); }
          tx = cx + icS + 12 * u;
        }
        ctx.font = hf(tsz2); ctx.fillStyle = it.title ? ix.text : faintOn(ix.text, ix.card); ctx.textBaseline = "top";
        var ty = cy + (cd.head - cd.th0) / 2;
        if (cd.tpr) { drawPara(cd.tpr, tx, ty, cd.tw); } else { cd.tls.forEach(function (l) { ctx.fillText(l, tx, ty + tsz2 * 0.07); ty += tsz2 * 1.15; }); }
        cy += cd.head + gi;
        if (!cmpM || open) { drawPara(cd.bp, cx, cy, cwi); }
        if (!pdf) {
          var ay = y0 + hh - pb - 14 * u;
          ctx.font = bf(13 * u, 700); ctx.fillStyle = ix.acc; ctx.textBaseline = "middle";
          ctx.fillText(open ? (CS.ct("Ocultar ejemplo", lg)) : (CS.ct("Ver ejemplo", lg)), cx, ay);
          stArrow(ctx, cx + cwi - 14 * u, ay, 14 * u, u, ix, open, open);
        }
        ctx.restore();
      }
      for (var r0 = 0; r0 < n; r0 += cols) {
        var row = cards.slice(r0, r0 + cols), rh = Math.max.apply(null, row.map(function (c) { return mode === "s" ? 0 : c.h; }).concat([0]));
        if (r0 > 0) { y += gap; }
        if (mode === "s") {
          var cd0 = row[0]; if (draw) { drawCard(cd0, x0, y, cw, cd0.h); } y += cd0.h;
          if (pdf || cd0.i === openIdx) { var d0 = detail(cd0.i, cw); y += gap; if (draw) { drawDetail(d0, x0, y, cw); } y += d0.h; }
          continue;
        }
        if (draw) { row.forEach(function (cd, j) { drawCard(cd, x0 + j * (cw + gap), y, cw, rh); }); }
        y += rh;
        if (pdf) {
          var ds = row.map(function (cd) { return detail(cd.i, cw); }), dh = Math.max.apply(null, ds.map(function (d) { return d.h; }));
          y += gap; if (draw) { ds.forEach(function (d, j) { d.h = dh; drawDetail(d, x0 + j * (cw + gap), y, cw); }); } y += dh;
        } else if (mode === "w" && openIdx >= r0 && openIdx < r0 + cols) {
          var d1 = detail(openIdx, W); y += 14 * u; if (draw) { drawDetail(d1, x0, y, W); } y += d1.h;
        }
      }
      if (draw && o.ph && !pdf && CS.onStepsHits) { CS.onStepsHits(el.id); }
      if (!pdf && mode === "m" && openIdx >= 0) { var d2 = detail(openIdx, W); y += 14 * u; if (draw) { drawDetail(d2, x0, y, W); } y += d2.h; }
      if (!pdf) {
        y += (cmp || cmpM ? 10 : 14) * u;
        if (draw) {
          var seen = openIdx >= 0 ? 1 : 0;
          ctx.font = bf(12.5 * u); ctx.fillStyle = ix.muted; ctx.textBaseline = "top"; ctx.textAlign = "left";
          stCheck(ctx, x0, y + 8 * u, 13 * u, u, ix.muted);
          ctx.fillText(seen + (CS.ct(" de ", lg)) + n + (CS.ct(" pasos vistos", lg)), x0 + 20 * u, y + 1.5 * u);
          var rm = n - seen === 1 ? (CS.ct("Abre el paso que falta para continuar.", lg)) : (CS.ct("Abre los pasos que faltan para continuar.", lg));
          if (ctx.measureText(rm).width + ctx.measureText("0 de 0 pasos vistos").width + 40 * u > W) { ctx.fillText(rm, x0, y + 1.5 * u + 12.5 * 1.4 * u); }
          else { ctx.textAlign = "right"; ctx.fillText(rm, x0 + W, y + 1.5 * u); ctx.textAlign = "left"; }
        }
        ctx.font = bf(12.5 * u);
        y += 12.5 * 1.4 * u * (ctx.measureText("Abre los pasos que faltan para continuar.").width + ctx.measureText("0 de 0 pasos vistos").width + 40 * u > W ? 2 : 1);
      }
      return y - box.y - P0;
    }
    var f = 1;
    if (pdf) { [1, 0.9, 0.8, 0.72, 0.64, 0.56, 0.5, 0.45, 0.4].some(function (x) { f = x; return run(x, false) <= H; }); }
    var keep = openIdx, pdfMin = 0, hasS = !pdf && CS.cellHasSize(el), live = 0;
    if (!pdf) { openIdx = -1; pdf = true; pdfMin = run(0.4, false); pdf = false; openIdx = keep; if (hasS) { live = run(1, false); } }
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    var total = run(f, true);
    ctx.restore();
    return pdf ? total > H + 2 : hasS ? live > H + 2 : pdfMin > H + 2;
  }
  var FIT_MEMO = Object.create(null), FIT_KEYS = [];
  if (typeof document !== "undefined" && document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", function () { FIT_MEMO = Object.create(null); FIT_KEYS = []; if (CS.Editor && CS.Editor.project && CS.Editor.redraw) { CS.Editor.redraw(); } });
  }
  R.drawLayoutSlide = function (ctx, slide, project, s, opts) {
    opts = opts || {};
    var th = project.theme, W = project.size.w * s, H = project.size.h * s, k = s * project.size.w / 960;
    var fb = CS.bgOf(slide, th), bg = fb.color;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (fb.preset) {
      var fr = CS.fondoReady(fb.preset, fb.th); if (fr) { drawCover(ctx, fr.img, 0, 0, W, H, "cover"); }
      else if (!opts.pdf && CS.onFondoReady) { CS.loadFondo(fb.preset, fb.th).then(function (r) { if (r && r.img) { CS.onFondoReady(); } }); }
    } else if (fb.asset) {
      var b = CS.image(fb.asset); if (b) { drawCover(ctx, b, 0, 0, W, H, "cover"); }
      var v = fb.veil;
      if (v && v.a > 0) { ctx.fillStyle = v.dark ? "rgba(20,20,20," + v.a + ")" : "rgba(255,255,255," + v.a + ")"; ctx.fillRect(0, 0, W, H); }
    }
    if (CS.Tpl && !opts.noTpl && CS.Tpl.shown(project, slide)) { CS.Tpl.draw(ctx, project, slide, s); }
    bg = CS.effectiveBg(slide, th);
    var rects = CS.cellRects(slide, project), rad = CS.slideRadius(slide, th), over = [], fitted = [];
    rects.forEach(function (r, i) {
      if (opts.skip === i) { return; }
      var box = { x: r.x * s, y: r.y * s, w: r.w * s, h: r.h * s }, el = slide.cells[i];
      if (!el) {
        if (opts.emptyCells || opts.thumbEmpty) {
          ctx.save(); ctx.fillStyle = "rgba(20,20,20,.04)"; rr(ctx, box.x, box.y, box.w, box.h, rad * k); ctx.fill();
          ctx.setLineDash([6 * k, 5 * k]); ctx.strokeStyle = "#b8b6ab"; ctx.lineWidth = Math.max(1, 1.5 * k); ctx.stroke(); ctx.restore();
        }
        return;
      }
      var ins = el.kind === "card" ? CS.cardInsets(r, project.size.w, project.size.h) : null;
      var cardNo = el.kind === "card" ? slide.cells.slice(0, i + 1).filter(function (x) { return x && x.kind === "card"; }).length : 0;
      var decBr = null;
      if (el.kind === "decision" && opts.pdf && CS.Branches) { var di = project.slides.indexOf(slide), gg = di >= 0 ? CS.Branches.groups(project).filter(function (g) { return g.d === di; })[0] : null; if (gg) { decBr = gg.br.map(function (b) { return b.a < 0 ? 0 : b.z - b.a + 1; }); } }
      var oo = { hueco: !!(opts.emptyCells || opts.thumbEmpty), step: el.kind === "text" && el.box === "label" ? CS.bandStep(project, slide, el) : 0, k: k, theme: th, slideBg: bg, ixBg: fb.mode === "tpl" ? bg : null, radius: rad, pdf: !!opts.pdf, lang: project.lang, face: opts.faces && opts.faces[el.id], ph: !!opts.emptyCells, ins: ins, cardNo: cardNo,
        links: opts.links || null, editing: opts.editing || null, rectOut: opts.rectOut || null, decBr: decBr, decHover: opts.decHover,
        tf: CS.layout(slide.layout).tf ? { t: r.tf || 0, l: (r.pl || 0) * s, r: (r.pr || 0) * s, b: !!r.tb } : null };
      var f = 1, kf = 1;
      var fk = JSON.stringify(el) + "|" + Math.round(box.w) + "x" + Math.round(box.h) + "|" + k + "|" + th.fontHead + "|" + th.fontBody + "|" + rad + "|" + (slide.size || "") + "|" + (oo.face || "") + "|" + (oo.pdf ? 1 : 0) + "|" + (CS.InteractiveEditor && CS.Editor && CS.Editor.sel === el.id ? CS.InteractiveEditor.sub : "");
      if (FIT_MEMO[fk] != null) { f = FIT_MEMO[fk][0]; kf = FIT_MEMO[fk][1]; }
      else {
        var test = function (ff, kk) {
          CS.rtFit = ff; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 0, 0); ctx.clip();
          var hadF = Object.prototype.hasOwnProperty.call(ctx, "fillText"), hadS = Object.prototype.hasOwnProperty.call(ctx, "strokeText"), oF = ctx.fillText, oS = ctx.strokeText, r0;
          ctx.fillText = function () {}; ctx.strokeText = function () {};
          try { r0 = R.drawCellElement(ctx, el, box, Object.assign({}, oo, { k: oo.k * kk, links: null, rectOut: null })); }
          finally { if (hadF) { ctx.fillText = oF; } else { delete ctx.fillText; } if (hadS) { ctx.strokeText = oS; } else { delete ctx.strokeText; } ctx.restore(); CS.rtFit = 1; }
          return r0;
        };
        var step = function (n) { return Math.round((1 - 0.05 * n) * 100) / 100; };
        if (test(1, 1)) {
          var lo, hi, best, mid;
          if (CS.cellHasSize(el)) {
            lo = 1; hi = 10; best = 10;
            while (lo <= hi) { mid = (lo + hi) >> 1; if (!test(step(mid), 1)) { best = mid; hi = mid - 1; } else { lo = mid + 1; } }
            f = step(best);
          }
          if (el.kind !== "steps" && test(f, 1) && !test(f, 0.5)) {
            lo = 1; hi = 9; best = 10;
            while (lo <= hi) { mid = (lo + hi) >> 1; if (!test(f, step(mid))) { best = mid; hi = mid - 1; } else { lo = mid + 1; } }
            kf = step(best);
          }
        }
        FIT_KEYS.push(fk); FIT_MEMO[fk] = [f, kf]; if (FIT_KEYS.length > 300) { delete FIT_MEMO[FIT_KEYS.shift()]; }
      }
      if (kf < 1) { oo.k = oo.k * kf; }
      CS.rtFit = f;
      var ov = R.drawCellElement(ctx, el, box, oo);
      CS.rtFit = 1;
      if (ov) { over.push(i); }
      if (f < 1 || kf < 1) { fitted.push(i); }
    });
    over.fitted = fitted;
    return over;
  };
})();
