(function () {
  "use strict";
  function TT(s) { var I = window.CuriI18n; return I && I.t ? I.t(s) : s; }
  var CS = window.CS, h = CS.h;
  function RT() { return window.CurioseaScorm.RT; }
  var RE = CS.RichEdit = {};
  RE.SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64];
  var KEYS = ["b", "i", "u", "c", "s", "href"];
  var COLOR_NAMES = { primary: "Color principal", secondary: "Color de acento", text: "Color del texto del tema", black: "Negro", white: "Blanco" };

  RE.set = function (obj, key, rt) {
    obj[key] = RT().plain(rt);
    if (RT().rich(rt)) { obj[key + "Rt"] = rt; } else { delete obj[key + "Rt"]; }
  };
  RE.get = function (obj, key, max) { return RT().get(obj, key, max) || RT().fromPlain(obj[key] || ""); };
  RE.domain = function (u) { try { return new URL(u).hostname; } catch (e) { return u; } };

  function stKey(st) { return KEYS.map(function (k) { return st[k] == null ? "" : st[k]; }).join("|"); }
  function fromRt(rt) {
    return rt.map(function (b) {
      var ch = [];
      b.r.forEach(function (r) { var st = RT().style(r); for (var i = 0; i < r.t.length; i++) { ch.push({ c: r.t.charAt(i), st: st }); } });
      return { k: b.k, ch: ch };
    });
  }
  function toRt(m) {
    return m.map(function (b) {
      var r = [], cur = null, key = null;
      b.ch.forEach(function (x) {
        var kk = stKey(x.st);
        if (cur && kk === key) { cur.t += x.c; } else { cur = { t: x.c }; KEYS.forEach(function (k) { if (x.st[k] != null) { cur[k] = x.st[k]; } }); r.push(cur); key = kk; }
      });
      return { k: b.k, r: r };
    });
  }
  function loc(m, g) {
    g = Math.max(0, g);
    for (var b = 0; b < m.length; b++) { if (g <= m[b].ch.length) { return { b: b, i: g }; } g -= m[b].ch.length + 1; }
    var L = m.length - 1; return { b: L, i: m[L].ch.length };
  }
  function glob(m, b, i) { var g = 0; for (var j = 0; j < b; j++) { g += m[j].ch.length + 1; } return g + i; }
  function total(m) { return glob(m, m.length - 1, m[m.length - 1].ch.length); }
  function eachChar(m, a, z, fn) {
    var p = loc(m, a), b = p.b, i = p.i, g = a;
    while (g < z && b < m.length) { if (i < m[b].ch.length) { fn(m[b].ch[i], b, i); i++; } else { b++; i = 0; } g++; }
  }
  function blockRange(m, a, z) {
    var A = loc(m, a).b, pz = loc(m, z), Z = pz.b;
    if (z > a && pz.i === 0 && Z > A) { Z--; }
    return [A, Z];
  }
  function delRange(m, a, z) {
    if (z <= a) { return; }
    var pa = loc(m, a), pz = loc(m, z), first = m[pa.b], last = m[pz.b];
    first.ch = first.ch.slice(0, pa.i).concat(last.ch.slice(pz.i));
    m.splice(pa.b + 1, pz.b - pa.b);
  }
  function safePlain(rt) { try { return rt.map(function (b) { return (b && Array.isArray(b.r) ? b.r : []).map(function (r) { return r && typeof r.t === "string" ? r.t : ""; }).join(""); }).join("\n"); } catch (e) { return ""; } }
  function chars(t, st) { var out = []; for (var i = 0; i < t.length; i++) { out.push({ c: t.charAt(i), st: st }); } return out; }
  function insText(m, g, text, st) {
    var p = loc(m, g), lines = text.split("\n"), blk = m[p.b], tail = blk.ch.slice(p.i), at = p.b;
    blk.ch = blk.ch.slice(0, p.i).concat(chars(lines[0], st));
    for (var j = 1; j < lines.length; j++) { var nb = { k: blk.k, ch: chars(lines[j], st) }; m.splice(++at, 0, nb); }
    m[at].ch = m[at].ch.concat(tail);
    return g + text.length;
  }
  function styleAt(m, g) {
    var p = loc(m, g), blk = m[p.b], before = p.i > 0 ? blk.ch[p.i - 1] : null, after = blk.ch[p.i] || null;
    var st = before ? before.st : after ? after.st : {};
    var o = {}; KEYS.forEach(function (k) { if (st[k] != null) { o[k] = st[k]; } });
    if (o.href && !(after && after.st.href === o.href && before && before.st.href === o.href)) { delete o.href; }
    return o;
  }
  function oneLine(m, keepU) {
    var ch = [];
    m.forEach(function (b, j) { if (j > 0 && ch.length) { ch.push({ c: " ", st: {} }); } b.ch.forEach(function (x) { ch.push(x); }); });
    ch.forEach(function (x) { if ((x.st.u && !keepU) || x.st.href) { var o = {}; KEYS.forEach(function (k) { if (x.st[k] != null && (k !== "u" || keepU) && k !== "href") { o[k] = x.st[k]; } }); x.st = o; } });
    return [{ k: "p", ch: ch }];
  }
  function withStyle(st, k, v) { var o = {}; KEYS.forEach(function (x) { if (st[x] != null) { o[x] = st[x]; } }); if (v == null) { delete o[k]; } else { o[k] = v; } return o; }

  var BLOCK = { P: 1, DIV: 1, LI: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, BLOCKQUOTE: 1, PRE: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, TEMPLATE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, SVG: 1, IMG: 1, VIDEO: 1, AUDIO: 1, CANVAS: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, BUTTON: 1 };
  function inlineSt(el, st) {
    var o = withStyle(st, "x", null), tag = el.tagName, cl = el.classList;
    if (tag === "B" || tag === "STRONG") { o.b = 1; }
    if (tag === "I" || tag === "EM") { o.i = 1; }
    if (tag === "U") { o.u = 1; }
    if (cl) {
      if (cl.contains("rt-b")) { o.b = 1; } if (cl.contains("rt-i")) { o.i = 1; } if (cl.contains("rt-u")) { o.u = 1; }
      RT().COLORS.forEach(function (c) { if (cl.contains("rtc-" + c)) { o.c = c; } });
      if (cl.contains("rts")) { var n = parseInt(el.style.getPropertyValue("--fs"), 10); if (n >= 8 && n <= 96) { o.s = n; } }
    }
    if (tag === "A") { var hr = RT().href(el.getAttribute("href")); if (hr) { o.href = hr; } }
    return o;
  }
  function parse(root, max) {
    var blocks = [], cur = null;
    function nb(k) { cur = { k: k, r: [] }; blocks.push(cur); }
    function lastMeaningful(node) { for (var n = node.nextSibling; n; n = n.nextSibling) { if (n.nodeType === 3 ? n.nodeValue !== "" : n.nodeType === 1) { return false; } } return true; }
    function walk(node, k, st) {
      for (var c = node.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) {
          var t = c.nodeValue.replace(/ /g, " ").replace(/​/g, "");
          if (!t) { continue; }
          if (!cur) { nb(k === "ul" || k === "ol" ? "p" : k); }
          var r = { t: t }; KEYS.forEach(function (x) { if (st[x] != null) { r[x] = st[x]; } }); cur.r.push(r);
          continue;
        }
        if (c.nodeType !== 1 || SKIP[c.tagName]) { continue; }
        var tag = c.tagName;
        if (tag === "BR") { if (!cur) { nb(k === "ul" || k === "ol" ? "p" : k); } if (!lastMeaningful(c)) { nb(cur.k); } continue; }
        if (tag === "UL" || tag === "OL") { cur = null; walk(c, tag.toLowerCase(), st); cur = null; continue; }
        if (BLOCK[tag]) {
          var k2 = tag === "LI" ? (k === "ol" ? "ol" : "ul") : "p";
          nb(k2); walk(c, k2, st); cur = null; continue;
        }
        walk(c, k, inlineSt(c, st));
      }
    }
    walk(root, "p", {});
    if (!blocks.length) { blocks.push({ k: "p", r: [] }); }
    return RT().clean(blocks, max) || RT().fromPlain(String(root.textContent || "").slice(0, max));
  }

  function blockEls(root) {
    var out = [];
    for (var c = root.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 1) { continue; }
      if (c.tagName === "UL" || c.tagName === "OL") { for (var li = c.firstChild; li; li = li.nextSibling) { if (li.nodeType === 1) { out.push(li); } } }
      else { out.push(c); }
    }
    return out;
  }
  function textLen(el) { return String(el.textContent || "").replace(/​/g, "").length; }
  function pointToG(root, node, off) {
    var bl = blockEls(root);
    if (!bl.length) { return 0; }
    var be = null;
    if (node === root || (node.parentNode === root && (node.tagName === "UL" || node.tagName === "OL"))) {
      var kids = node === root ? root.childNodes : node.childNodes, target = kids[off];
      if (!target) { return glob0(bl, bl.length - 1) + textLen(bl[bl.length - 1]); }
      be = bl.indexOf(target) >= 0 ? target : (target.firstElementChild && bl.indexOf(target.firstElementChild) >= 0 ? target.firstElementChild : null);
      if (!be) { return 0; }
      return glob0(bl, bl.indexOf(be));
    }
    for (var n = node; n && n !== root; n = n.parentNode) { if (bl.indexOf(n) >= 0) { be = n; break; } }
    if (!be) { return 0; }
    var r = document.createRange(); r.setStart(be, 0);
    try { r.setEnd(node, off); } catch (e) { return glob0(bl, bl.indexOf(be)); }
    return glob0(bl, bl.indexOf(be)) + r.toString().replace(/​/g, "").length;
  }
  function glob0(bl, idx) { var g = 0; for (var j = 0; j < idx; j++) { g += textLen(bl[j]) + 1; } return g; }
  function gToPoint(root, g) {
    var bl = blockEls(root);
    for (var b = 0; b < bl.length; b++) {
      var L = textLen(bl[b]);
      if (g <= L || b === bl.length - 1) {
        g = Math.min(g, L);
        var w = document.createTreeWalker(bl[b], NodeFilter.SHOW_TEXT), t, last = null;
        while ((t = w.nextNode())) { var n = t.nodeValue.length; last = t; if (g <= n) { return { node: t, off: g }; } g -= n; }
        return last ? { node: last, off: last.nodeValue.length } : { node: bl[b], off: 0 };
      }
      g -= L + 1;
    }
    return { node: root, off: 0 };
  }

  var NS = "http://www.w3.org/2000/svg";
  function icon(paths, extra) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); s.setAttribute("class", "rtb-ic");
    paths.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    (extra || []).forEach(function (c) { var e = document.createElementNS(NS, "circle"); e.setAttribute("cx", c[0]); e.setAttribute("cy", c[1]); e.setAttribute("r", "1"); e.setAttribute("class", "rtb-dot"); s.appendChild(e); });
    return s;
  }
  var IC = {
    ul: function () { return icon(["M9 6h11M9 12h11M9 18h11"], [[4.5, 6], [4.5, 12], [4.5, 18]]); },
    ol: function () { return icon(["M10 6h10M10 12h10M10 18h10", "M4 5h1.5v4M4 9h3", "M4 15.5c0-1 .8-1.5 1.5-1.5s1.5.5 1.5 1.3c0 1.2-3 2-3 3.7h3"]); },
    link: function () { return icon(["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"]); },
    down: function () { var s = icon(["M6 9l6 6 6-6"]); s.setAttribute("class", "rtb-ic sm"); return s; }
  };

  function Editor(o) {
    var self = this;
    this.o = o; this.max = o.max || 5000;
    this.m = fromRt(RT().clean(o.rt, this.max) || RT().fromPlain(String(o.plain != null ? o.plain : (Array.isArray(o.rt) ? safePlain(o.rt) : "")).slice(0, this.max)));
    if (o.single) { this.m = oneLine(this.m, o.und); }
    this.pending = null; this.lastSel = null;
    var ed = this.ed = h("div", { class: "rte" + (o.single ? " single" : ""), contenteditable: "true", role: "textbox", "aria-multiline": o.single ? "false" : "true", spellcheck: "true", id: o.id || null,
      "aria-label": o.label ? TT(o.label) : null, "aria-labelledby": o.labelledby || null, "data-ph": o.ph ? TT(o.ph) : null });
    this.tb = buildToolbar(this);
    this.wrap = h("div", { class: "rtw" + (o.inField ? " infield" : " floating") + (o.floatBar ? " fbar" : "") }, [this.tb.el, ed]);
    if (o.floatBar) {
      this.fbUser = false; this.fbHid = null;
      ed.addEventListener("mousedown", function () { self.fbUser = true; self.fbHid = null; });
      ed.addEventListener("keydown", function (ev) { if (ev.shiftKey || (ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === "a") { self.fbUser = true; } });
    }
    this.render(null);
    ed.addEventListener("beforeinput", function (ev) { self.beforeInput(ev); });
    ed.addEventListener("input", function (ev) { if (ev.isComposing) { return; } self.fromDom(); });
    ed.addEventListener("compositionstart", function () { self.comp = { a: self.sel().a, st: self.pending }; });
    ed.addEventListener("compositionend", function () {
      setTimeout(function () {
        var c = self.comp; self.comp = null;
        self.fromDom(true);
        if (c && c.st) {
          var z = self.sel().a;
          eachChar(self.m, c.a, z, function (ch) { ch.st = withStyle(c.st, "x", null); });
          self.pending = null;
          self.commit({ a: z, z: z });
        }
      }, 0);
    });
    ed.addEventListener("curi-cut", function () { var s = self.sel(); if (s.a !== s.z) { self.clip(); self.replace(s.a, s.z, ""); } });
    ed.addEventListener("dragstart", function () { self.dragging = true; });
    ed.addEventListener("dragend", function () { self.dragging = false; });
    ["copy", "cut"].forEach(function (n) { ed.addEventListener(n, function () { self.clip(); }, true); });
    ed.addEventListener("paste", function (ev) { ev.preventDefault(); var t = ev.clipboardData ? ev.clipboardData.getData("text/plain") : ""; if (!self.pasteList(t)) { self.insertPlain(t); } });
    ed.addEventListener("drop", function (ev) {
      ev.preventDefault();
      if (self.dragging) { self.dragging = false; return; }
      var t = ev.dataTransfer ? ev.dataTransfer.getData("text/plain") : "";
      if (!t) { return; }
      var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(ev.clientX, ev.clientY) : null;
      if (!r && document.caretPositionFromPoint) { var cp = document.caretPositionFromPoint(ev.clientX, ev.clientY); if (cp) { r = { startContainer: cp.offsetNode, startOffset: cp.offset }; } }
      if (r && self.ed.contains(r.startContainer)) { var g = pointToG(self.ed, r.startContainer, r.startOffset); self.lastSel = { a: g, z: g }; self.ed.focus(); self.setSel(g, g); }
      self.insertPlain(t);
    });
    ed.addEventListener("dragover", function (ev) { if (ev.dataTransfer && Array.prototype.indexOf.call(ev.dataTransfer.types || [], "text/html") >= 0) { ev.dataTransfer.dropEffect = "copy"; } });
    ed.addEventListener("keydown", function (ev) { self.key(ev); });
    ed.addEventListener("click", function (ev) { var a = ev.target.closest && ev.target.closest("a"); if (a) { ev.preventDefault(); } });
    ed.addEventListener("mouseover", function (ev) { var a = ev.target.closest && ev.target.closest("a.rta"); if (a) { self.tip(a); } });
    ed.addEventListener("mouseout", function (ev) { var a = ev.target.closest && ev.target.closest("a.rta"); if (a && !(ev.relatedTarget && a.contains(ev.relatedTarget))) { self.tip(null); } });
    ed.addEventListener("focus", function () { self.wrap.classList.add("on"); self.update(); });
    this.onSel = function () { if (!document.contains(ed)) { document.removeEventListener("selectionchange", self.onSel); return; } if (document.activeElement === ed) { self.lastSel = self.sel(); self.update(); } };
    ed.addEventListener("focus", function () { document.addEventListener("selectionchange", self.onSel); });
    ed.addEventListener("blur", function () { document.removeEventListener("selectionchange", self.onSel); });
    this.wrap.addEventListener("focusout", function () {
      setTimeout(function () {
        var a = document.activeElement;
        if (self.wrap.contains(a)) { return; }
        self.closePop(); self.wrap.classList.remove("on"); self.tip(null);
        if (o.onDone) { o.onDone(); }
      }, 0);
    });
  }
  Editor.prototype.destroy = function () { if (this.o.floatBar) { document.documentElement.classList.remove("lz-fbar-on"); } document.removeEventListener("selectionchange", this.onSel); this.tip(null); if (this.wrap.parentNode) { this.wrap.parentNode.removeChild(this.wrap); } };
  Editor.prototype.rt = function () { return toRt(this.m); };
  Editor.prototype.render = function (sel) {
    var ed = this.ed;
    while (ed.firstChild) { ed.removeChild(ed.firstChild); }
    ed.appendChild(RT().nodes(this.rt(), {}));
    ed.classList.toggle("empty", total(this.m) === 0 && this.m.length === 1 && this.m[0].k === "p");
    if (sel) { this.setSel(sel.a, sel.z); }
  };
  Editor.prototype.sel = function () {
    var s = window.getSelection();
    if (!s || !s.rangeCount || !this.ed.contains(s.anchorNode)) { return this.lastSel || { a: total(this.m), z: total(this.m) }; }
    var a = pointToG(this.ed, s.anchorNode, s.anchorOffset), f = pointToG(this.ed, s.focusNode, s.focusOffset);
    return { a: Math.min(a, f), z: Math.max(a, f) };
  };
  Editor.prototype.setSel = function (a, z) {
    var pa = gToPoint(this.ed, a), pz = gToPoint(this.ed, z), r = document.createRange();
    try { r.setStart(pa.node, pa.off); r.setEnd(pz.node, pz.off); } catch (e) { return; }
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    this.lastSel = { a: a, z: z };
  };
  Editor.prototype.commit = function (sel, keepPending) {
    if (!keepPending) { this.pending = null; }
    var focused = document.activeElement === this.ed;
    this.render(focused ? sel : null);
    this.lastSel = sel;
    var rt0 = this.rt(), rt = RT().clean(rt0, this.max) || RT().fromPlain(RT().plain(rt0).slice(0, this.max));
    if (this.o.single && rt.length === 1) { rt = (this.o.und ? RT().opt(rt) : RT().title(rt)) || RT().fromPlain(RT().plain(rt)); }
    if (this.o.onChange) { this.o.onChange(rt); }
    this.update();
  };
  Editor.prototype.fromDom = function (keepPending) {
    var sel = this.sel();
    this.m = fromRt(parse(this.ed, this.max));
    if (this.o.single) { this.m = oneLine(this.m, this.o.und); }
    this.commit({ a: Math.min(sel.a, total(this.m)), z: Math.min(sel.z, total(this.m)) }, keepPending);
  };
  Editor.prototype.room = function (a, z) { return Math.max(0, this.max - (total(this.m) - (z - a))); };
  Editor.prototype.replace = function (a, z, text, st) {
    text = (CS.noIso ? CS.noIso(String(text || "")) : String(text || "")).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\t/g, " ");
    if (this.o.single) { text = text.replace(/\s*\n\s*/g, " "); if (st) { st = withStyle(this.o.und ? st : withStyle(st, "u", null), "href", null); } }
    text = text.slice(0, this.room(a, z));
    delRange(this.m, a, z);
    var g = insText(this.m, a, text, st || styleAt(this.m, a));
    this.commit({ a: g, z: g });
  };
  var CLIP = null;
  function llano(t) { return String(t || "").replace(/[\s\u200b]+/g, " ").trim(); }
  Editor.prototype.clip = function () {
    var s = this.sel(), a = loc(this.m, s.a), z = loc(this.m, s.z), ls = []; if (s.a === s.z) { return; } CLIP = null;
    for (var b = a.b; b <= z.b; b++) { var ch = this.m[b].ch; ls.push({ k: this.m[b].k, t: ch.slice(b === a.b ? a.i : 0, b === z.b ? z.i : ch.length).map(function (x) { return x.c; }).join("") }); }
    if (ls.length > 1 && !ls[ls.length - 1].t) { ls.pop(); }
    if (ls.some(function (x) { return x.k !== "p"; })) { CLIP = { t: llano(ls.map(function (x) { return x.t; }).join("\n")), ls: ls }; }
  };
  Editor.prototype.pasteList = function (t) {
    if (!CLIP || this.o.single || this.o.lists === false || llano(t) !== CLIP.t) { return false; }
    var s = this.sel(), ls = CLIP.ls, st = withStyle(this.pending || styleAt(this.m, s.a), "href", null), n = ls.reduce(function (x, l) { return x + l.t.length + 1; }, 1), p, blk, tail, nb;
    if (n > this.room(s.a, s.z)) { return false; }
    delRange(this.m, s.a, s.z); p = loc(this.m, s.a); blk = this.m[p.b];
    if (ls.length < 2 && blk.ch.length) { return false; }
    nb = ls.map(function (l) { return { k: l.k, ch: chars(l.t, st) }; }); tail = blk.ch.slice(p.i); blk.ch = blk.ch.slice(0, p.i);
    var at = blk.ch.length ? p.b + 1 : p.b; if (tail.length) { nb.push({ k: blk.k, ch: tail }); }
    this.m.splice.apply(this.m, [at, blk.ch.length ? 0 : 1].concat(nb)); var g = glob(this.m, at + ls.length - 1, ls[ls.length - 1].t.length);
    this.commit({ a: g, z: g }); return true;
  };
  Editor.prototype.insertPlain = function (t) {
    var s = this.sel(), st = this.pending ? this.pending : styleAt(this.m, s.a);
    var o = withStyle(st, "href", null);
    this.replace(s.a, s.z, t, o);
  };
  Editor.prototype.beforeInput = function (ev) {
    var t = ev.inputType, s = this.sel();
    if (t === "insertCompositionText") { return; }
    if (t === "historyUndo" || t === "historyRedo") { ev.preventDefault(); this.history(t === "historyRedo"); return; }
    if (t === "formatBold" || t === "formatItalic" || t === "formatUnderline") { ev.preventDefault(); if (t === "formatUnderline" && this.o.single && !this.o.und) { return; } this.toggle(t === "formatBold" ? "b" : t === "formatItalic" ? "i" : "u"); return; }
    if (t === "insertFromPaste" || t === "insertFromDrop" || t === "insertFromPasteAsQuotation") { ev.preventDefault(); return; }
    if (t === "insertText" || t === "insertReplacementText") {
      ev.preventDefault();
      var data = ev.data != null ? ev.data : (ev.dataTransfer ? ev.dataTransfer.getData("text/plain") : "");
      var rng = ev.getTargetRanges ? ev.getTargetRanges() : [];
      if (t === "insertReplacementText" && rng.length) { s = { a: pointToG(this.ed, rng[0].startContainer, rng[0].startOffset), z: pointToG(this.ed, rng[0].endContainer, rng[0].endOffset) }; }
      this.replace(s.a, s.z, data, this.pending || styleAt(this.m, s.a));
      return;
    }
    if (t === "insertParagraph" || t === "insertLineBreak") {
      ev.preventDefault();
      if (this.o.single) { return; }
      var p = loc(this.m, s.a), blk = this.m[p.b];
      if (s.a === s.z && blk.k !== "p" && !blk.ch.length) { blk.k = "p"; this.commit({ a: s.a, z: s.a }); return; }
      if (this.room(s.a, s.z) < 1) { return; }
      delRange(this.m, s.a, s.z);
      var g = insText(this.m, s.a, "\n", styleAt(this.m, s.a));
      this.commit({ a: g, z: g }, true);
      return;
    }
    if (t.indexOf("delete") === 0) {
      ev.preventDefault();
      var a = s.a, z = s.z;
      if (a === z) {
        var pb = loc(this.m, a);
        if (/Backward/.test(t) && pb.i === 0 && this.m[pb.b].k !== "p") { this.m[pb.b].k = "p"; this.commit({ a: a, z: a }); return; }
        var tr = ev.getTargetRanges ? ev.getTargetRanges() : [];
        if (tr.length && !tr[0].collapsed) { a = pointToG(this.ed, tr[0].startContainer, tr[0].startOffset); z = pointToG(this.ed, tr[0].endContainer, tr[0].endOffset); if (z < a) { var tmp = a; a = z; z = tmp; } }
        else if (/Backward/.test(t)) { a = Math.max(0, a - 1); }
        else { z = Math.min(total(this.m), z + 1); }
      }
      if (z <= a) { return; }
      delRange(this.m, a, z);
      this.commit({ a: a, z: a });
      return;
    }
    if (ev.cancelable) { ev.preventDefault(); }
  };
  Editor.prototype.key = function (ev) {
    var k = String(ev.key).toLowerCase(), mod = (ev.ctrlKey || ev.metaKey) && !ev.altKey;
    if (mod && (k === "b" || k === "i" || k === "u") && !ev.shiftKey) { ev.preventDefault(); ev.stopPropagation(); if (k === "u" && this.o.single && !this.o.und) { return; } this.toggle(k === "b" ? "b" : k === "i" ? "i" : "u"); return; }
    if (this.o.single && ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); return; }
    if (mod && k === "k" && this.o.link !== false) { ev.preventDefault(); ev.stopPropagation(); this.openPop("link"); return; }
    if (mod && (k === "z" || k === "y")) { ev.preventDefault(); ev.stopPropagation(); this.history(k === "y" || ev.shiftKey); return; }
    if (mod && k === "s") { return; }
    if (ev.altKey && ev.key === "F10") { ev.preventDefault(); ev.stopPropagation(); this.lastSel = this.sel(); if (this.o.floatBar) { this.fbUser = true; this.fbHid = null; this.fbForce = true; this.fbShow(true); } var f = this.tb.el.querySelector(".rtb-size button, .rtb-size input, button:not([disabled])"); f = [].filter.call(this.tb.el.querySelectorAll("button:not([disabled]), input"), function (b) { return b.tabIndex === 0 && b.getClientRects().length; })[0] || f; if (f) { f.focus(); } return; }
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); if (this.pop) { this.closePop(); return; } if (this.o.floatBar && this.wrap.classList.contains("fb-show")) { var cs = this.sel(); this.fbHid = cs.a + ":" + cs.z; this.fbForce = false; this.fbShow(false); return; } if (this.o.onEscape) { this.o.onEscape(); } return; }
    ev.stopPropagation();
  };
  Editor.prototype.history = function (redo) {
    var s = this.sel();
    if (this.o.onHistory) { this.o.onHistory(redo, s); return; }
    if (CS.History) { if (redo) { CS.History.redo(); } else { CS.History.undo(); } }
  };
  Editor.prototype.total = function () { return total(this.m); };
  Editor.prototype.cur = function () { return document.activeElement === this.ed ? this.sel() : (this.lastSel || this.sel()); };
  Editor.prototype.state = function () {
    var s = this.cur(), m = this.m, st = { b: true, i: true, u: true, c: undefined, s: undefined, href: undefined, k: "p", n: 0 }, first = true;
    if (s.a === s.z) {
      var x = this.pending || styleAt(m, s.a), p = loc(m, s.a), blk = m[p.b];
      var after = blk.ch[p.i], before = p.i > 0 ? blk.ch[p.i - 1] : null;
      st = { b: !!x.b, i: !!x.i, u: !!x.u, c: x.c, s: x.s, href: (before && before.st.href) || (after && after.st.href) || undefined, k: blk.k };
    } else {
      eachChar(m, s.a, s.z, function (ch) {
        st.n++;
        if (!ch.st.b) { st.b = false; } if (!ch.st.i) { st.i = false; } if (!ch.st.u) { st.u = false; }
        if (first) { st.c = ch.st.c; st.s = ch.st.s; st.href = ch.st.href; first = false; }
        else { if (st.c !== ch.st.c) { st.c = null; } if (st.s !== ch.st.s) { st.s = null; } if (st.href !== ch.st.href) { st.href = null; } }
      });
      if (!st.n) { st.b = st.i = st.u = false; }
      st.k = m[blockRange(m, s.a, s.z)[0]].k;
    }
    return st;
  };
  Editor.prototype.apply = function (k, v, toggle) {
    var s = this.cur(), m = this.m;
    if (s.a === s.z) {
      var base = this.pending || styleAt(m, s.a), now = toggle ? (base[k] ? null : 1) : v;
      this.pending = withStyle(base, k, now);
      this.update();
      if (document.activeElement !== this.ed) { this.ed.focus(); this.setSel(s.a, s.z); }
      return;
    }
    var all = true;
    if (toggle) { eachChar(m, s.a, s.z, function (ch) { if (!ch.st[k]) { all = false; } }); }
    var val = toggle ? (all ? null : 1) : v;
    eachChar(m, s.a, s.z, function (ch) { ch.st = withStyle(ch.st, k, val); });
    this.commit(s);
    if (document.activeElement !== this.ed && this.o.refocus !== false) { this.ed.focus(); this.setSel(s.a, s.z); }
  };
  Editor.prototype.toggle = function (k) { this.apply(k, 1, true); };
  Editor.prototype.list = function (kind) {
    var s = this.cur(), m = this.m, br = blockRange(m, s.a, s.z), all = true;
    for (var b = br[0]; b <= br[1]; b++) { if (m[b].k !== kind) { all = false; } }
    for (var j = br[0]; j <= br[1]; j++) { m[j].k = all ? "p" : kind; }
    this.commit(s, true);
    if (document.activeElement !== this.ed) { this.ed.focus(); this.setSel(s.a, s.z); }
  };
  Editor.prototype.link = function (url) {
    var s = this.cur(), m = this.m, a = s.a, z = s.z;
    if (a === z) {
      var p = loc(m, a), blk = m[p.b], hr = (blk.ch[p.i] && blk.ch[p.i].st.href) || (p.i > 0 && blk.ch[p.i - 1].st.href);
      if (hr) {
        var i0 = p.i, i1 = p.i;
        while (i0 > 0 && blk.ch[i0 - 1].st.href === hr) { i0--; }
        while (i1 < blk.ch.length && blk.ch[i1].st.href === hr) { i1++; }
        a = glob(m, p.b, i0); z = glob(m, p.b, i1);
      } else if (url) {
        var g = insText(m, a, url.slice(0, this.room(a, a)), withStyle(styleAt(m, a), "href", url));
        this.commit({ a: g, z: g }); this.ed.focus(); this.setSel(g, g); return;
      } else { return; }
    }
    eachChar(m, a, z, function (ch) { ch.st = withStyle(ch.st, "href", url || null); });
    this.commit({ a: a, z: z });
    this.ed.focus(); this.setSel(a, z);
  };
  Editor.prototype.basePt = function () { return this.o.base && this.o.base.pt ? Math.round(this.o.base.pt) : 16; };
  Editor.prototype.setSize = function (n) {
    n = Math.round(CS.num(n, 8, 96, this.basePt()));
    this.apply("s", n === this.basePt() ? null : n, false);
  };
  Editor.prototype.tip = function (a) {
    if (this.tipEl) { this.tipEl.remove(); this.tipEl = null; this.tipFor = null; }
    if (!a) { return; }
    var u = RT().href(a.getAttribute("href"));
    if (!u) { return; }
    var t = this.tipEl = h("span", { class: "rt-tip", role: "tooltip" }, ["Va a: ", h("b", { text: RE.domain(u) })]); this.tipFor = a;
    document.body.appendChild(t);
    var r = a.getBoundingClientRect();
    t.style.left = Math.max(4, r.left + window.scrollX) + "px"; t.style.top = Math.max(4, r.top + window.scrollY - t.offsetHeight - 6) + "px";
  };

  function btn(cls, label, tip, kids, on) {
    var b = h("button", { type: "button", class: "rtb-b " + cls, "aria-label": label, "data-tip": tip || label }, kids);
    b.addEventListener("click", on);
    return b;
  }
  function buildToolbar(E) {
    var o = E.o, el = h("div", { class: "rtb", role: "toolbar", "aria-label": "Formato del texto" }), T = { el: el };
    el.addEventListener("mousedown", function (ev) { if (!ev.target.closest("input")) { ev.preventDefault(); } });
    if (o.size) {
      var minus = h("button", { type: "button", class: "rtb-sz-b", "aria-label": "Reducir el tamaño de letra", "data-tip": "Reducir tamaño", text: "−" });
      var plus = h("button", { type: "button", class: "rtb-sz-b", "aria-label": "Aumentar el tamaño de letra", "data-tip": "Aumentar tamaño", text: "+" });
      var num = T.num = h("input", { type: "text", class: "rtb-sz-in", inputmode: "numeric", maxlength: "2", "aria-label": "Tamaño de letra en puntos (de 8 a 96)", "data-tip": "Tamaño de letra" });
      var dd = T.sizeBtn = h("button", { type: "button", class: "rtb-sz-dd", "aria-label": "Elegir el tamaño de letra", "aria-haspopup": "true", "aria-expanded": "false", "data-tip": "Tamaño de letra" }, [IC.down()]);
      minus.addEventListener("click", function () { var c = curSize(E); if (c <= 8) { return; } var n = c > 96 ? 96 : RE.SIZES.filter(function (x) { return x < c; }).pop(); E.setSize(n || Math.max(8, c - 1)); });
      plus.addEventListener("click", function () { var c = curSize(E); if (c >= 96) { return; } var n = RE.SIZES.filter(function (x) { return x > c; })[0]; E.setSize(n || Math.min(96, c + 8)); });
      num.addEventListener("focus", function () { E.lastSel = E.lastSel || E.sel(); num.select(); });
      num.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); var v = parseInt(num.value, 10); if (isFinite(v)) { E.setSize(v); } else { E.update(); } }
        else if (ev.key === "Escape") { ev.preventDefault(); num.value = String(curSize(E)); E.ed.focus(); if (E.lastSel) { E.setSel(E.lastSel.a, E.lastSel.z); } }
        if ((ev.key === "ArrowLeft" && num.selectionStart === 0 && num.selectionEnd === 0) || (ev.key === "ArrowRight" && num.selectionStart === num.value.length && num.selectionEnd === num.value.length)) { return; }
        ev.stopPropagation();
      });
      num.addEventListener("change", function () { var v = parseInt(num.value, 10); if (isFinite(v) && v !== curSize(E)) { E.setSize(v); } });
      dd.addEventListener("click", function () { E.openPop("size"); });
      el.appendChild(h("span", { class: "rtb-size" }, [minus, h("span", { class: "rtb-sz-mid" }, [num, dd]), plus]));
      el.appendChild(h("span", { class: "rtb-sep", "aria-hidden": "true" }));
    }
    var LET = ["B", "I", "U"];
    T.b = btn("rtb-bold", "Negrita (Ctrl+B)", "Negrita · Ctrl+B", [h("span", { class: "rtb-l b", text: LET[0], "aria-hidden": "true" })], function () { E.toggle("b"); });
    T.i = btn("rtb-ital", "Cursiva (Ctrl+I)", "Cursiva · Ctrl+I", [h("span", { class: "rtb-l i", text: LET[1], "aria-hidden": "true" })], function () { E.toggle("i"); });
    T.u = o.single && !o.und ? null : btn("rtb-und", "Subrayado (Ctrl+U)", "Subrayado · Ctrl+U", [h("span", { class: "rtb-l u", text: LET[2], "aria-hidden": "true" })], function () { E.toggle("u"); });
    [T.b, T.i, T.u].forEach(function (b) { if (!b) { return; } b.setAttribute("aria-pressed", "false"); el.appendChild(b); });
    el.appendChild(h("span", { class: "rtb-sep", "aria-hidden": "true" }));
    T.sw = h("span", { class: "rtb-sw", "aria-hidden": "true" });
    T.color = btn("rtb-color", "Color del texto", "Color del texto", [h("span", { class: "rtb-a", "aria-hidden": "true" }, [h("span", { class: "rtb-l", text: "A" }), T.sw]), IC.down()], function () { E.openPop("color"); });
    T.color.setAttribute("aria-haspopup", "true"); T.color.setAttribute("aria-expanded", "false");
    el.appendChild(T.color);
    if (o.lists !== false) {
      el.appendChild(h("span", { class: "rtb-sep", "aria-hidden": "true" }));
      T.ul = btn("rtb-ul", "Lista con viñetas", "Viñetas", [IC.ul()], function () { E.list("ul"); });
      T.ol = btn("rtb-ol", "Lista numerada", "Lista numerada", [IC.ol()], function () { E.list("ol"); });
      [T.ul, T.ol].forEach(function (b) { b.setAttribute("aria-pressed", "false"); el.appendChild(b); });
    }
    if (o.link !== false) {
      T.link = btn("rtb-link", "Enlace (Ctrl+K)", "Enlace · Ctrl+K", [IC.link()], function () { E.openPop("link"); });
      T.link.setAttribute("aria-pressed", "false"); T.link.setAttribute("aria-haspopup", "true"); T.link.setAttribute("aria-expanded", "false");
      el.appendChild(T.link);
    }
    function ctrls() { return [].filter.call(el.querySelectorAll("button, input"), function (b) { return !b.closest(".rt-pop") && !b.disabled && !(o.floatBar && b === T.link); }); }
    function roving(cur) { ctrls().forEach(function (b) { b.tabIndex = b === cur ? 0 : -1; }); }
    roving(ctrls()[0]);
    el.addEventListener("focusin", function (ev) { if (ctrls().indexOf(ev.target) >= 0) { roving(ev.target); } });
    el.addEventListener("keydown", function (ev) {
      if (ev.target.closest(".rt-pop")) { return; }
      if (ev.key === "Escape" && E.o.floatBar) { ev.preventDefault(); ev.stopPropagation(); var ls = E.lastSel; E.fbForce = false; E.ed.focus(); if (ls) { E.setSel(Math.min(ls.a, E.total()), Math.min(ls.z, E.total())); } E.update(); return; }
      var list = ctrls(), i = list.indexOf(ev.target), k = ev.key;
      if (i < 0 || ["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(k) < 0) { return; }
      var j = k === "ArrowRight" ? (i + 1) % list.length : k === "ArrowLeft" ? (i - 1 + list.length) % list.length : k === "Home" ? 0 : list.length - 1;
      ev.preventDefault(); ev.stopPropagation(); list[j].focus();
    });
    return T;
  }
  function curSize(E) { return E.state().s || E.basePt(); }
  Editor.prototype.fbShow = function (on) {
    var w = this.wrap, was = w.classList.contains("fb-show");
    w.classList.toggle("fb-show", !!on);
    document.documentElement.classList.toggle("lz-fbar-on", !!on);
    if (on && !was) { this.fbFit(); }
    if (on) { this.fbClear(); }
  };
  Editor.prototype.fbClear = function () {
    var tb = this.tb.el, self = this;
    if (getComputedStyle(tb).position !== "fixed") { return; }
    var s = window.getSelection(); if (!s || !s.rangeCount || !this.ed.contains(s.anchorNode)) { return; }
    var rr = s.getRangeAt(0).getBoundingClientRect(), br = tb.getBoundingClientRect();
    if (!rr || (!rr.width && !rr.height) || rr.bottom <= br.top - 8) { return; }
    var dy = rr.bottom - br.top + 16, sc = this.ed.parentElement;
    while (sc && sc !== document.body) { var o = getComputedStyle(sc).overflowY; if ((o === "auto" || o === "scroll") && sc.scrollHeight > sc.clientHeight) { break; } sc = sc.parentElement; }
    if (sc && sc !== document.body) { sc.scrollTop += dy; } else { window.scrollBy(0, dy); }
    void self;
  };
  Editor.prototype.fbFit = function () {
    var tb = this.tb.el; tb.style.marginLeft = "";
    var r = tb.getBoundingClientRect(), vw = document.documentElement.clientWidth || window.innerWidth;
    if (!r.width) { return; }
    var dx = r.right > vw - 8 ? vw - 8 - r.right : 0;
    if (r.left + dx < 8) { dx = 8 - r.left; }
    if (dx) { tb.style.marginLeft = Math.round(dx) + "px"; }
  };
  Editor.prototype.fbState = function () {
    if (!this.o.floatBar) { return; }
    var a = document.activeElement, inBar = this.tb.el.contains(a), s = this.cur(), key = s.a + ":" + s.z;
    if (this.fbHid && this.fbHid !== key) { this.fbHid = null; }
    var pop = this.pop && this.pop.kind !== "link";
    var on = inBar || pop || (!this.fbHid && (this.fbForce || (this.fbUser && a === this.ed && s.a !== s.z)));
    if (a === this.ed && s.a === s.z && !this.fbHid) { this.fbForce = false; on = !!pop; }
    this.fbShow(on);
  };
  Editor.prototype.update = function () {
    var T = this.tb, st = this.state(), cols = (this.o.base && this.o.base.colors) || {};
    this.fbState();
    function pr(b, on) { if (b) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("on", !!on); } }
    pr(T.b, st.b); pr(T.i, st.i); pr(T.u, st.u); pr(T.ul, st.k === "ul"); pr(T.ol, st.k === "ol"); pr(T.link, !!st.href);
    if (T.num && document.activeElement !== T.num) { T.num.value = st.s === null && st.n ? "" : String(st.s || this.basePt()); }
    var cc = st.c ? cols[st.c] : (cols.text || "#141414");
    if (T.sw) { T.sw.style.backgroundColor = cc || "#141414"; }
    if (T.color) { T.color.setAttribute("aria-label", "Color del texto: " + (st.c ? COLOR_NAMES[st.c] : st.c === null ? "varios" : "el del texto")); }
    if (document.activeElement === this.ed) {
      var s0 = window.getSelection(), n0 = s0 && s0.rangeCount ? s0.anchorNode : null, a0 = n0 && (n0.nodeType === 1 ? n0 : n0.parentNode).closest ? (n0.nodeType === 1 ? n0 : n0.parentNode).closest("a.rta") : null;
      if (a0 && this.ed.contains(a0)) { if (!this.tipEl || this.tipFor !== a0) { this.tip(a0); } } else if (this.tipEl && this.tipKbd) { this.tip(null); }
      if (this.tipEl) { this.tipKbd = !!a0; }
    }
  };
  Editor.prototype.closePop = function (focusBack) {
    if (!this.pop) { return; }
    var p = this.pop; this.pop = null;
    p.el.remove();
    if (p.btn) { p.btn.setAttribute("aria-expanded", "false"); }
    if (!focusBack) { return; }
    if (p.btn && p.btn.getClientRects().length) { p.btn.focus(); return; }
    var sel = this.lastSel; this.ed.focus(); if (sel) { this.setSel(Math.min(sel.a, this.total()), Math.min(sel.z, this.total())); } this.update();
  };
  Editor.prototype.openPop = function (kind) {
    var E = this, was = this.pop && this.pop.kind;
    this.closePop();
    if (was === kind) { return; }
    var s = this.cur(); this.lastSel = s;
    var anchor = kind === "size" ? this.tb.sizeBtn : kind === "color" ? this.tb.color : this.tb.link;
    if (!anchor) { return; }
    var box = h("div", { class: "rt-pop rt-pop-" + kind, role: "dialog", "aria-label": kind === "size" ? "Tamaño de letra" : kind === "color" ? "Color del texto" : "Enlace" });
    box.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); E.closePop(true); } else { ev.stopPropagation(); } });
    box.addEventListener("mousedown", function (ev) { if (!ev.target.closest("input")) { ev.preventDefault(); } });
    var st = this.state(), first = null;
    if (kind === "size") {
      var cur = curSize(this);
      box.appendChild(h("p", { class: "rt-pop-h", text: "TAMAÑO (pt)" }));
      var big = [];
      RE.SIZES.forEach(function (n) {
        var b = h("button", { type: "button", class: "rt-sz" + (n === cur ? " on" : ""), "aria-pressed": n === cur ? "true" : "false", text: String(n) + (n === cur ? " ✓" : "") });
        b.addEventListener("click", function () { E.closePop(); E.setSize(n); });
        if (n <= 28) { box.appendChild(b); } else { if (big.length) { big.push(h("span", { class: "rt-sz-dot", "aria-hidden": "true", text: "\u00b7" })); } big.push(b); }
        if (n === cur || (!first && n >= cur)) { first = b; }
      });
      box.appendChild(h("div", { class: "rt-sz-row" }, big));
      box.appendChild(h("p", { class: "rt-pop-n" }, ["O escribe el número ", h("span", { class: "rt-nw", text: "(8–96)" })]));
    } else if (kind === "color") {
      var th = this.o.theme || {}, cols = (this.o.base && this.o.base.colors) || {};
      function sw(key, hex) {
        var on = st.c === key, b = h("button", { type: "button", class: "rt-swc" + (on ? " on" : "") + (key === "white" ? " white" : ""), "aria-label": COLOR_NAMES[key], "aria-pressed": on ? "true" : "false", "data-tip": COLOR_NAMES[key] });
        b.style.backgroundColor = hex;
        if (on) { b.appendChild(h("span", { class: "rt-ok", "aria-hidden": "true", text: "✓" })); b.classList.add(CS.contrast(hex, "#ffffff") >= 3 ? "dk" : "lt"); }
        b.addEventListener("click", function () { E.closePop(); E.apply("c", key, false); });
        if (!first) { first = b; }
        return b;
      }
      box.appendChild(h("p", { class: "rt-pop-h", text: "Colores del tema" }));
      box.appendChild(h("div", { class: "rt-swr" }, [sw("primary", th.primary || cols.primary || "#1a73c9"), sw("secondary", th.secondary || cols.secondary || "#c7d129"), sw("text", th.text || cols.text || "#141414")]));
      box.appendChild(h("p", { class: "rt-pop-h", text: "Blanco y negro" }));
      box.appendChild(h("div", { class: "rt-swr" }, [sw("black", "#000000"), sw("white", "#ffffff")]));
      var rm = h("button", { type: "button", class: "rt-rm", text: "Quitar color" });
      rm.addEventListener("click", function () { E.closePop(); E.apply("c", null, false); });
      box.appendChild(rm);
    } else {
      var inId = "rtl-" + Math.random().toString(36).slice(2, 8);
      var inp = h("input", { type: "url", id: inId, class: "rt-url", maxlength: "2000", placeholder: "https://", spellcheck: "false", autocomplete: "off" });
      inp.value = st.href || "";
      var err = h("p", { class: "rt-err", role: "status", hidden: true });
      function ok() {
        var v = inp.value.trim();
        if (!v) { E.closePop(); E.link(null); return; }
        var u = CS.safeLink(v) || CS.safeLink("https://" + v.replace(/^\/+/, ""));
        if (!u || !/^https?:\/\//i.test(v) && /^[a-z][a-z0-9+.-]*:/i.test(v)) { err.textContent = "La dirección debe empezar por https:// o http://."; err.hidden = false; inp.setAttribute("aria-invalid", "true"); inp.focus(); return; }
        E.closePop(); E.link(u);
      }
      inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); ok(); } });
      var apply = h("button", { type: "button", class: "rt-apply", text: "Aplicar" }); apply.addEventListener("click", ok);
      var rm2 = h("button", { type: "button", class: "rt-unlink", text: "Quitar enlace", disabled: !st.href }); rm2.addEventListener("click", function () { E.closePop(); E.link(null); });
      box.appendChild(h("p", { class: "rt-pop-h", text: "Enlace" }));
      box.appendChild(h("label", { for: inId, class: "rt-lab", text: "Dirección (empieza por https://)" }));
      box.appendChild(inp); box.appendChild(err);
      box.appendChild(h("div", { class: "rt-pop-act" }, [rm2, apply]));
      box.appendChild(h("p", { class: "rt-pop-n", text: "Se abre en una pestaña nueva." }));
      first = inp;
    }
    this.tb.el.appendChild(box);
    var tbr = this.tb.el.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
    var left = ar.left - tbr.left - (kind === "color" ? 8 : 0);
    box.style.left = Math.max(0, Math.min(left, Math.max(0, (this.o.inField ? tbr.width : window.innerWidth - tbr.left - 8) - box.offsetWidth))) + "px";
    anchor.setAttribute("aria-expanded", "true");
    this.pop = { kind: kind, el: box, btn: anchor };
    if (first) { first.focus(); }
  };

  RE.field = function (o) {
    var th = (CS.Editor.project && CS.Editor.project.theme) || CS.cleanTheme(null);
    var labId = o.id + "-lab", single = !!(o.title || o.opt), pt = Math.round(CS.num(o.pt, 8, 200, 16));
    var ed = new Editor({ rt: single ? ((o.opt ? RT().oget(o.obj, o.key, o.max) : RT().tget(o.obj, o.key, o.max)) || RT().fromPlain(String(o.obj[o.key] || "").slice(0, o.max))) : RE.get(o.obj, o.key, o.max), max: o.max, size: !!o.size,
      link: !single && o.link !== false, lists: !single && o.lists !== false, single: single, und: !!o.opt, inField: true, id: o.id, labelledby: labId, ph: o.ph,
      theme: th, base: { pt: pt, colors: CS.rtColors(th, "#ffffff", "#141414") },
      onChange: function (rt) { RE.set(o.obj, o.key, rt); if (o.onChange) { o.onChange(rt); } } });
    ed.wrap.classList.add("rows-" + Math.min(8, Math.max(1, o.rows || (single ? 1 : 3))));
    if (single) { ed.wrap.classList.add("title"); }
    ed.wrap.style.setProperty("--rt-base", String(pt));
    ed.wrap.style.setProperty("--rt-p", CS.readable(th.primary, "#ffffff")); ed.wrap.style.setProperty("--rt-s", CS.readable(th.secondary, "#ffffff")); ed.wrap.style.setProperty("--c-text", CS.readable(th.text, "#ffffff"));
    var f = h("div", { class: "field rtfield" + (o.cls ? " " + o.cls : "") }, [h("label", { id: labId, for: o.id, text: o.label, class: o.hideLabel ? "visually-hidden" : null }), ed.wrap]);
    f.firstChild.addEventListener("click", function (ev) { ev.preventDefault(); ed.ed.focus(); });
    f.rte = ed;
    return f;
  };

  RE.inplace = function (o) {
    var ed = new Editor({ rt: o.rt, max: o.max, size: true, link: !o.single && o.link !== false, lists: !o.single, single: !!o.single, inField: false, label: o.label || "Texto", theme: o.theme, base: o.base,
      onChange: o.onChange, onDone: o.onDone, onEscape: o.onEscape, onHistory: o.onHistory, plain: o.plain, floatBar: !!o.floatBar });
    ed.wrap.classList.add("inplace"); ed.ed.classList.add("inline-edit");
    if (o.noBar && !o.floatBar) { ed.tb.el.classList.add("rtb-off"); }
    o.layer.appendChild(ed.wrap);
    ed.place = function (rect, base) {
      var b = base || o.base, w = ed.wrap, e = ed.ed;
      if (base) { ed.o.base = base; }
      w.style.left = rect.x + "px"; w.style.top = rect.y + "px"; w.style.width = rect.w + "px";
      e.style.minHeight = Math.max(8, rect.h) + "px";
      e.style.fontFamily = CS.fontStack(b.family); e.style.fontSize = b.px + "px"; e.style.lineHeight = String(b.lh || 1.5); e.style.color = b.color;
      e.style.fontWeight = b.bold ? "700" : ""; e.style.fontStyle = b.italic ? "italic" : "";
      e.style.textAlign = b.align === "center" ? "center" : b.align === "right" ? "right" : "left";
      e.style.setProperty("--k", b.k + "px");
      var c = b.colors || {};
      e.style.setProperty("--rt-p", c.primary || ""); e.style.setProperty("--rt-s", c.secondary || ""); e.style.setProperty("--c-text", c.text || "");
      w.style.transform = rect.rot ? "rotate(" + rect.rot + "deg)" : "";
      w.classList.toggle("frame", !!rect.frame);
      w.classList.remove("va-top", "va-middle", "va-bottom");
      if (b.valign) { w.classList.add("va-" + b.valign); w.style.height = Math.max(8, rect.h) + "px"; e.style.minHeight = ""; } else { w.style.height = ""; }
      var tb = ed.tb.el;
      if (rect.tbY != null) { tb.style.bottom = "auto"; tb.style.top = (rect.tbY - rect.y - tb.offsetHeight - 8) + "px"; } else { tb.style.top = ""; tb.style.bottom = ""; }
      ed.update();
    };
    ed.place(o.rect, o.base);
    ed.ed.focus();
    if (o.selectAll) { ed.setSel(0, total(ed.m)); } else { ed.setSel(total(ed.m), total(ed.m)); }
    ed.update();
    return ed;
  };
  RE.sync = function (id, obj, key, max) {
    var t = document.getElementById(id), f = t && t.closest(".rtfield");
    if (!f || !f.rte || document.activeElement === t) { return; }
    f.rte.m = fromRt(RE.get(obj, key, max)); if (f.rte.o.single) { f.rte.m = oneLine(f.rte.m); } f.rte.render(null);
  };
  RE._test = { parse: parse, fromRt: fromRt, toRt: toRt };
})();
