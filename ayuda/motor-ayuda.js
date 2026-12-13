(function (global) {
  "use strict";
  var UMBRAL = 0.3, LEXMIN = 0.4, SUAVE = 0.4, DESCW = 1;
  var STOP = ("a al algo algun alguna alguno ante como con cual cuál cuando de del desde donde dónde e el ella en entre es esa ese eso esta este esto estoy ha hay haz hacer hago hace la las le les lo los mas más me mi mis muy necesito no nos o os para pero poder por porque puedo puede puedes que qué quiero quisiera se ser si sí sin sobre su sus te tengo tiene tu tus un una uno unos unas va y ya yo hola gracias favor q k xq pq porq cuanto cuanta cuantos cuantas lleva llevan suele suelen pueden podria podemos ayuda ayudame ayúdame duda saber alguien manera forma modo vale bueno" +
    " buenas buenos dias tardes noches saludos perdona perdon disculpa gustaria encantaria intento intentado intentando estaba estuve estado estamos estan" +
    " he has han hemos habia hubo sido era eran fue ahora ayer hoy luego entonces tambien ademas todavia aun solo sola tan tanto tanta tantos tantas" +
    " mucho mucha muchos muchas poco poca pocos pocas otro otra otros otras cada mismo misma esto estos estas esos esas aquel aquella" +
    " eso asi alli aqui alla vez veces cosa cosas algo nadie siempre nunca casi creo pienso parece entiendo sabeis sabes alguno algunos algunas" +
    " porfa porfi plis pliss xfa propio propia propios propias pueda puedan podamos podrian ni hasta haya hayan vaya vayan sea sean pues osea vamos mira oye tal cual cuales usted ustedes vosotros nosotros nosotras ellos ellas mio mia nuestro nuestra nuestros nuestras vuestro").split(" ");
  var STOPSET = {};
  var GENERIC = {};
  STOP.forEach(function (w) { STOPSET[fold(w)] = 1; });
  var GENERIC_W = ["curso", "cursos", "course", "courses", "diapositiva", "diapositivas", "slide", "slides", "alumno", "alumnos", "learner", "learners", "añadir", "añado", "añade", "add", "respuesta", "respuestas", "answer", "answers", "poner", "pongo", "put", "hacer", "hago", "make", "herramienta", "tool"];
  function fold(s) { return String(s || "").toLowerCase().replace(/ñ/g, "nn").normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  var SUF = ["aciones", "iciones", "amientos", "imientos", "amiento", "imiento", "acion", "icion", "iendo", "ando", "adas", "idas", "ados", "idos",
    "aron", "ieron", "amos", "emos", "imos", "ada", "ida", "ado", "ido", "aba", "ian", "ces", "ia", "ar", "er", "ir", "as", "es", "os", "an", "en", "a", "e", "o", "s"];
  var EN = false;
  var IRREG = { conviert: "convert", pierd: "perd", prueb: "prob", muev: "mov", vuelv: "volv", encuentr: "encontr", empiez: "empez", cierr: "cerr", aprueb: "aprob", muestr: "mostr", suel: "sol", cuel: "col", recuerd: "record", eleg: "elig", eli: "elig" };
  function stem(w) {
    if (w === "lienzoo") { return w; }
    if (!EN && w.length > 6 && w.slice(-4) === "enes") { return stem(w.slice(0, -2)); }
    if (EN) { return stem0(w); }
    var r = stem0(w);
    if (r !== w && r.length >= 4) { r = r.replace(/gu$/, "g").replace(/qu$/, "c"); }
    return IRREG[r] || r;
  }
  function stem0(w) {
    if (w.length <= 3 || /\d/.test(w)) { return w; }
    for (var i = 0; i < SUF.length; i++) {
      var x = SUF[i];
    if (w.length - x.length >= (x.length >= 4 ? 4 : 3) && w.slice(-x.length) === x) { return x === "ces" ? w.slice(0, -3) + "z" : x === "ies" || x === "ied" ? w.slice(0, -3) + "y" : w.slice(0, -x.length); }
    }
    return w;
  }
  function words(s) { return fold(s).replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(Boolean); }

  var STOP_EN = ("a an and are as at be can do does for from how i if in is it its me my of on or the to what when where which who why will with you your please help need want anyway so actually just" +
    " hi hello hey thanks thank cheers ok okay would could should shall might may must like wish trying try tried am was were been being has have had having" +
    " this that these those there here them they their theirs we our ours us he she his her him it s t don doesn didn isn aren wasn won wouldn couldn shouldn cannot ll ve re d m" +
    " so but just really very quite also too some any all lot lots much many more most other others such then than into onto about over again still even" +
    " way know knew sure think wonder wondering let get gets got getting go going make made give tell show anyone someone something anything thing things" +
    " one two three yes no not only own same each every by up out off apart hand people given whole kind sort bit").split(" ");
  var SUF_EN = ["ibilities", "ibility", "abilities", "ability", "ations", "ation", "ible", "able", "ings", "ing", "ies", "ied", "es", "ed", "ly", "s"];
  var STOP_PT = ("a o as os ao aos à às da das do dos de e é em no na nos nas num numa um uma uns umas para pra por pelo pela pelos pelas com sem" +
    " que qual quais quando como onde porque por que se não sim já mais muito muita só também eu você vocês ele ela eles elas meu minha seu sua meus minhas seus suas" +
    " isso isto esse essa este esta aquele aquela lhe me te nos há tem ter tenho quero queria preciso posso pode podem consigo fazer faço faz oi olá obrigado obrigada" +
    " ajuda ajudar dúvida saber alguém jeito forma modo ok bom").split(" ");
  var STOP_FR = ("a à au aux le la les l un une des du de d et est en dans sur pour par avec sans ce cet cette ces qui que quoi quel quelle quels quelles quand comment où pourquoi" +
    " si ne pas plus très aussi je j me m tu te t il elle on nous vous ils elles mon ma mes ton ta tes son sa ses notre votre leur leurs y ai as avons avez ont suis es sommes êtes sont" +
    " peux peut pouvez veux voudrais faut dois faire fais bonjour salut merci aide aider question savoir quelqu façon manière ok bien").split(" ");
  function useLang(lang) {
    if (lang === "pt" || lang === "fr") { STOPSET = {}; (lang === "pt" ? STOP_PT : STOP_FR).forEach(function (w) { STOPSET[fold(w)] = 1; }); return; }
    if (lang !== "en") { return; }
    EN = true; STOPSET = {}; STOP_EN.forEach(function (w) { STOPSET[w] = 1; });
    SUF = SUF_EN;
  }
  function Motor(datos) {
    var self = this;
    useLang(datos.idioma);
    this.datos = datos;
    this.sin = datos.sinonimos || {};
    this.sinRaiz = {};
    Object.keys(this.sin).forEach(function (k) { if (k.indexOf(" ") < 0) { self.sinRaiz[stem(k)] = self.sin[k]; } });
    this.frases = Object.keys(this.sin).filter(function (k) { return k.indexOf(" ") > 0; }).sort(function (a, b) { return b.length - a.length; });
    this.porId = {};
    this.vocab = {};
    datos.entradas.forEach(function (e) { self.porId[e.id] = e; });
    this.ms = new global.MiniSearch({
      idField: "id",
      fields: ["titulo", "preguntas", "resumen", "texto"],
      storeFields: ["id"],
      tokenize: function (s) { return words(s); },
      processTerm: function (t) { t = fold(t); if (STOPSET[t] || t.length < 2) { return null; } var st = stem(t); if (self.vocab && !self.vocab[st]) { self.vocab[st] = t; } return st; },
      searchOptions: { boost: { titulo: 3, preguntas: 3, resumen: 1.5, texto: 0.6 }, prefix: function (t) { return t.length > 4; }, fuzzy: function (t) { return t.length > 5 ? 0.3 : t.length > 3 ? 1 : 0; }, combineWith: "OR" }
    });
    this.ms.addAll(datos.entradas.map(function (e) { return { id: e.id, titulo: e.titulo, preguntas: (e.preguntas || []).join(" · "), resumen: e.resumen, texto: e.texto }; }));
    var v = this.vocab; this.vocab = null; this.voc = v; this.vocList = Object.keys(v);
    var df = this.df = {}, n = datos.entradas.length;
    datos.entradas.forEach(function (e) {
      var vistas = {};
      words([e.titulo, (e.preguntas || []).join(" "), e.resumen, e.texto].join(" ")).forEach(function (w) { var st = stem(w); if (!vistas[st]) { vistas[st] = 1; df[st] = (df[st] || 0) + 1; } });
    });
    this.comun = function (st) { return (df[st] || 0) > n * 0.15; };
    this.idf = function (st) { return Math.log((n + 1) / ((df[st] || 0) + 1)); };
    this.frasesEnt = {};
    this.campos = {};
    this.fuerteVoc = {};
    function raices(t) { var o = {}; words(t).forEach(function (w) { if (!STOPSET[w]) { o[stem(w)] = 1; } }); return o; }
    datos.entradas.forEach(function (e) {
      self.campos[e.id] = { f: raices(e.titulo + " " + (e.preguntas || []).join(" ")), r: raices(e.resumen), t: raices(e.texto) };
      Object.keys(self.campos[e.id].f).concat(Object.keys(self.campos[e.id].r)).forEach(function (st) { self.fuerteVoc[st] = 1; });
      self.frasesEnt[e.id] = [e.titulo].concat(e.preguntas || []).map(function (f) { return words(f).filter(function (w) { return !STOPSET[w] && w.length >= 2; }).map(stem); }).filter(function (f) { return f.length; });
    });
  }
  function dist(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) { d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
      }
    }
    return d[a.length][b.length];
  }
  Motor.prototype.corregir = function (w) {
    var st = stem(w);
    if (st.length < 4 || this.voc[st] || STOPSET[w]) { return w; }
    var best = null, bd = st.length >= 7 ? 2 : 1;
    for (var i = 0; i < this.vocList.length; i++) {
      var c = this.vocList[i];
      if (Math.abs(c.length - st.length) > bd || c[0] !== st[0]) { continue; }
      var dd = dist(st, c);
      if (dd <= bd && (!best || dd < best.d)) { best = { d: dd, w: this.voc[c] }; }
    }
    return best ? best.w : w;
  };
  function sinEncliticos(q) { return EN ? q : words(q).map(function (w) { return w.length > 6 ? w.replace(/(ar|er|ir)(se)?(los|las|lo|la|les|le|me|te|nos)$/, "$1").replace(/(ar|er|ir)se$/, "$1") : w; }).join(" "); }
  Motor.prototype.expandir = function (q) {
    q = sinEncliticos(q);
    var t = " " + words(q).join(" ") + " ", extra = [], self = this;
    this.frases.forEach(function (f) { if (t.indexOf(" " + f + " ") >= 0) { extra.push(self.sin[f]); } });
    words(q).forEach(function (w) { var s = self.sin[w] || self.sin[w.replace(/nn/g, "n")] || self.sinRaiz[stem(w)]; if (s) { extra.push(s); } });
    var base = words(q).filter(function (w) { return !STOPSET[w]; }), fix = [];
    base.forEach(function (w) { var c = self.corregir(w); if (c !== w) { fix.push(c); } });
    return { base: base.join(" "), extra: extra.join(" "), fix: fix.join(" ") };
  };
  Motor.prototype.buscar = function (q, opts) {
    opts = opts || {};
    q = " " + words(q).join(" ") + " ";
    q = q.replace(/ (me )?(puedes|podrias|podeis|podriais|puede|podria) (me )?(explicar|decir|contar|ensennar|indicar|aclarar)(me|nos)? /g, " ")
      .replace(/ (explicame|dime|cuentame|ensenname|indicame) /g, " ").replace(/ (escribeme|escribime|apuntame|ponme) (por escrito )?(los pasos|que pasos|como|donde) /g, " $3 ")
      .replace(/ (can|could|would|will) you (please )?(explain|tell me|show me|let me know)( to me)? /g, " ").replace(/ please (explain|tell me) /g, " ").replace(/ write (down )?(for me )?(the steps|how|where) /g, " $3 ");
    var self = this, x = this.expandir(q), A = this.datos.asistente || {}, qf = " " + words(q).join(" ") + " ", i;
    for (i = 0; i < (A.fuera || []).length; i++) { if (new RegExp(A.fuera[i].re).test(qf)) { return { tipo: "fuera", mensaje: A.fuera[i].respuesta, resultados: [] }; } }
    for (i = 0; i < (A.reglas || []).length; i++) { var e0 = this.porId[A.reglas[i].id]; if (e0 && new RegExp(A.reglas[i].re).test(qf)) { return { tipo: "respuesta", resultados: [{ entrada: e0, score: 999 }] }; } }
    if (!x.base && !x.extra) { return { tipo: "nada", resultados: [] }; }
    var scores = {}, terms = {};
    var fuerte = {}, fuerteBase = {};
    var bw = x.base ? x.base.split(" ") : [], largo = bw.length >= 5, sopts = null, pesoQ = {}, descL = 0;
    if (largo) {
      var conoc = bw.filter(function (w) { return self.voc[stem(w)]; });
      descL = bw.filter(function (w) { return w.length >= 4 && !self.voc[stem(w)] && !self.sin[w] && !self.sinRaiz[stem(w)] && self.corregir(w) === w; }).length;
      conoc.forEach(function (w) { var st = stem(w); pesoQ[st] = /^\d+$/.test(st) ? 0.2 : Math.max(0.2, Math.min(2, self.idf(st) / 2)); });
      var trozos = String(q).split(/[¿?,;.:!¡]+/).filter(function (t) { return words(t).some(function (w) { return pesoQ[stem(w)]; }); });
      if (trozos.length > 1) { words(trozos[trozos.length - 1]).forEach(function (w) { var st = stem(w); if (pesoQ[st] && !STOPSET[w]) { pesoQ[st] *= 1.6; } }); }
      x.base = conoc.filter(function (w, i, a) { return a.indexOf(w) === i; }).join(" ");
      (x.extra ? x.extra.split(" ") : []).forEach(function (w) { var st = stem(w); if (w && !STOPSET[w] && self.voc[st] && !pesoQ[st]) { pesoQ[st] = 0.5 * Math.max(0.2, Math.min(2, self.idf(st) / 2)); } });
      sopts = { boostTerm: function (t) { var st = stem(fold(t)); return pesoQ[st] || 0.5; }, fuzzy: function (t) { return t.length > 6 ? 0.2 : 0; }, prefix: function (t) { return t.length > 5; } };
    }
    function srch(q) { return sopts ? self.ms.search(q, sopts) : self.ms.search(q); }
    function add(list, peso) { list.forEach(function (r) {
      scores[r.id] = (scores[r.id] || 0) + r.score * peso; (terms[r.id] = terms[r.id] || {}); r.queryTerms.forEach(function (t) { terms[r.id][t] = 1; });
      Object.keys(r.match || {}).forEach(function (t) {
        if (r.match[t].some(function (f) { return f !== "texto"; })) { (fuerte[r.id] = fuerte[r.id] || {})[t] = 1; if (peso === 1) { (fuerteBase[r.id] = fuerteBase[r.id] || {})[t] = 1; } }
      });
    }); }
    if (x.base) { add(srch(x.base), 1); }
    if (x.extra) { add(srch(x.extra), 0.25); }
    if (x.fix) { add(srch(x.fix), 0.6); }
    var pesoTot = 0; Object.keys(pesoQ).forEach(function (st) { pesoTot += pesoQ[st]; });
    var qst = {}; (x.base + " " + x.fix).split(" ").forEach(function (w) { if (w) { qst[stem(w)] = 1; } });
    function frase(id) {
      var best = 0;
      (self.frasesEnt[id] || []).forEach(function (f) {
        var h = 0; f.forEach(function (st) { if (qst[st]) { h++; } });
        var c = h / f.length; if (f.length === 1) { c = c * 0.5; }
        if (c > best) { best = c; }
      });
      return best;
    }
    var nq = (x.base + " " + x.extra + " " + x.fix).split(/\s+/).map(function (w) { return stem(w); }).filter(function (w, i, a) { return w && !STOPSET[w] && a.indexOf(w) === i; }).length || 1;
    var quiereHacer = / (pon|pong|pegar|pego|pega|an+adir|an+ado|meter|meto|insertar|inserto|incluir|incluyo|agregar|agrego|crear|creo|hacer|hago|cambiar|cambio|ofrecer|organizar|guardar|quiero que|necesito que|me gustaria que|add|put|insert|include|create|make|change|set|offer|organise|organize|save|should not be able|want (the )?(learners|students|people|them)) /.test(qf);
    var hayProblema = / (no (se|me|sale|va|funciona|puedo|deja|carga|aparece|reproduce|encuentra|marca|reconoce|guarda)|error|falla|fallo|aviso|roto|problema|danad|bloque|not (working|marked|recognised|recognized|saved|loading|playing)|doesn t|does not|won t|can t|cannot|isn t|broken|fails|failed|problem|warning)/.test(qf);
    var preguntaLista = /( (que|cuales|cuantos|cuantas) [a-z]+ hay|tipos de|que [a-z]+ (puedo|se pueden)|lista de)/.test(qf);
    var preguntaQue = /^ (que|q|k) es /.test(qf), preguntaPor = / (por que|porque|xq|pq|merece|diferencia|ventaja)/.test(qf);
    var res = Object.keys(scores).map(function (id) {
      var cov = Object.keys(terms[id]).length / nq;
      if (largo && pesoTot) { var pc = 0; Object.keys(terms[id]).forEach(function (t) { pc += pesoQ[t] || 0; }); cov = Math.min(1, pc / pesoTot); }
      var e = self.porId[id];
      var f = e && !e.ancla ? 0.4 : 1;
      if (e && e.art === "problemas-frecuentes" && quiereHacer && !hayProblema) { f *= 0.7; }
      if (e && e.art === "problemas-frecuentes" && hayProblema) { f *= 1.15; }
      var rr = Object.keys(fuerteBase[id] || {}).filter(function (t) { return !self.comun(t); }).length;
      f *= 1 + 0.25 * rr;
      if (e && preguntaQue && /^que-es|^que /.test(e.ancla + " " + fold(e.titulo).replace(/^[^a-z]+/, ""))) { f *= 1.6; }
      if (e && preguntaLista && /lista|tipos|combinaciones|catalogo/.test(e.ancla + " " + fold(e.titulo))) { f *= 1.5; }
      if (e && !preguntaPor && /^[¿]?por que/.test(fold(e.titulo).replace(/^[^a-z]+/, ""))) { f *= 0.5; }
      if (largo) { return { entrada: e, raw: scores[id] * (0.5 + cov), f: f / (1 + 0.25 * rr), id: id }; }
      return { entrada: e, score: scores[id] * (0.5 + cov) * f };
    });
    if (largo && pesoTot) {
      var maxRaw = 0; res.forEach(function (r) { if (r.raw > maxRaw) { maxRaw = r.raw; } });
      res.forEach(function (r) {
        var c = self.campos[r.id], lx = 0; Object.keys(pesoQ).forEach(function (st) { lx += pesoQ[st] * (c.f[st] ? 3 : c.r[st] ? 1.5 : c.t[st] ? 0.4 : 0); });
        var fr = frase(r.id);
        r.lex = lx / (pesoTot * 3); r.score = (0.2 * (maxRaw ? r.raw / maxRaw : 0) + r.lex + (fr >= 1 ? 0.35 : fr >= 0.66 ? 0.12 : 0)) * r.f * 100;
      });
    }
    res.sort(function (a, b) { return b.score - a.score; });
    if (opts.depurar) { return { res: res.slice(0, 8), pesoQ: pesoQ, largo: largo, x: x }; }
    res = res.filter(function (r) { return r.entrada; });
    res = res.filter(function (r) {
      if (r.entrada.ancla) { return true; }
      return !res.some(function (o) { return o.entrada.ancla && o.entrada.art === r.entrada.art && o.score >= r.score * 0.5; });
    });
    var top = res[0];
    if (!top || top.score < (opts.minimo || 30)) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
    function suave(cob) {
      var rb = Object.keys(fuerteBase[top.entrada.id] || {}).filter(function (t) { return !self.comun(t); }).length;
      var kq = Object.keys(pesoQ).length;
      if (!largo || !rb || exactas < 1 || kq < 6 || descL > 1 || cob < SUAVE) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
      return { tipo: "opciones", suave: true, resultados: res.slice(0, 3) };
    }
    var conocidas = {}, alias = {};
    x.base.split(" ").concat(x.fix ? x.fix.split(" ") : []).forEach(function (w) {
      var st = stem(w); if (w && (self.voc[st] || x.fix.split(" ").indexOf(w) >= 0)) { conocidas[st] = 1; }
      var sn = self.sin[w] || self.sin[w.replace(/nn/g, "n")] || self.sinRaiz[stem(w)]; if (sn) { alias[st] = sn.split(" ").map(stem); }
    });
    this.frases.forEach(function (f) { if ((" " + x.base + " ").indexOf(" " + f + " ") >= 0) { f.split(" ").forEach(function (w) { alias[stem(w)] = (alias[stem(w)] || []).concat(self.sin[f].split(" ").map(stem)); }); } });
    var fixed = x.fix ? x.fix.split(" ") : [];
    var desconocidas = x.base.split(" ").filter(function (w) { return w.length >= 4 && !self.voc[stem(w)] && self.corregir(w) === w && !self.sin[w] && !self.sinRaiz[stem(w)]; }).length;
    var utiles = Object.keys(conocidas).filter(function (st) { return !self.comun(st); });
    var exactas = x.base.split(" ").filter(function (w) { return w && self.voc[stem(w)] && !STOPSET[w]; }).length;
    if (!exactas && desconocidas) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
    var nk = utiles.length;
    var fz = fuerte[top.entrada.id] || {};
    var raras = Object.keys(fz).filter(function (t) { return !self.comun(t); });
    var fb = fuerteBase[top.entrada.id] || {};
    var rarasBase = Object.keys(fb).filter(function (t) { return !self.comun(t); });
    if (nk >= 2 && !rarasBase.length && frase(top.entrada.id) < 1 && !Object.keys(alias).some(function (st) { return utiles.indexOf(st) >= 0 && (alias[st] || []).some(function (a) { return fz[a]; }); })) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
    if (nk && !Object.keys(fz).length) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
    if (largo && descL >= Object.keys(pesoQ).length) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
    if (largo && pesoTot) {
      var tq = terms[top.entrada.id] || {}, ph = 0;
      Object.keys(pesoQ).forEach(function (st) { if (tq[st] || (alias[st] || []).some(function (a) { return tq[a]; })) { ph += pesoQ[st]; } });
      var pt2 = pesoTot + DESCW * descL;
      if ((ph / pt2 < UMBRAL || top.lex < LEXMIN) && frase(top.entrada.id) < 1) { return suave(ph / pt2); }
    } else if (nk + desconocidas >= 2) {
      var tt = terms[top.entrada.id] || {};
      var hit = utiles.filter(function (st) { return tt[st] || (alias[st] || []).some(function (a) { return tt[a]; }); }).length;
      if (hit / (nk + desconocidas) < UMBRAL) { return { tipo: "nada", resultados: res.slice(0, 3) }; }
    }
    var vistos = {}, unicos = [];
    res.forEach(function (r) { var k = words(r.entrada.resumen).slice(0, 12).join(" "); if (!vistos[k]) { vistos[k] = 1; unicos.push(r); } });
    var second = unicos[1];
    if (!GENERIC._hecho) { GENERIC_W.forEach(function (w) { GENERIC[stem(fold(w))] = 1; }); GENERIC._hecho = 1; }
    var comparte = function (r) { var c = self.campos[r.entrada.id] || { f: {}, r: {} }; return (x.base + " " + x.fix + " " + x.extra).split(" ").some(function (w) { var st = w && stem(w); return st && !STOPSET[w] && !GENERIC[st] && (c.f[st] || c.r[st]); }); };
    if (!comparte(top)) { return global.__NOSHARE === "opc" && second ? { tipo: "opciones", resultados: unicos.slice(0, 3) } : { tipo: "nada", resultados: res.slice(0, 3) }; }
    var WEAK = {}; ["moodle","lms","canvas","cuenta","account","mi","my","cuanto","cuanta","cuantos","cuantas","que","como","cual","quien","donde","how","much","many","what","which","who","where"].forEach(function (w) { WEAK[stem(w)] = 1; });
    var nShare = function (r) { var c = self.campos[r.entrada.id] || { f: {}, r: {} }, seen = {}, ex = 0; (x.base + " " + x.fix).split(" ").forEach(function (w) { var st = w && stem(w); if (st && !STOPSET[w] && !GENERIC[st] && !WEAK[st] && (c.f[st] || c.r[st])) { seen[st] = 1; } });
      (x.extra || "").split(" ").forEach(function (w) { var st = w && stem(w); if (st && !STOPSET[w] && !GENERIC[st] && !WEAK[st] && (c.f[st] || c.r[st])) { ex = 1; } }); var n = Object.keys(seen).length; return n ? n : ex; };
    var nCont = {}; x.base.split(" ").forEach(function (w) { var st = w && stem(w); if (st && !STOPSET[w] && !GENERIC[st] && !WEAK[st] && w.length >= 3) { nCont[st] = 1; } });
    var need = (largo || desconocidas >= 1 || Object.keys(nCont).length >= 2) ? 2 : 1;
    var flojo = function (r) { return nShare(r) < need && frase(r.entrada.id) < 1; };
    if (!second || top.score >= second.score * 1.35) { return flojo(top) ? { tipo: "opciones", suave: true, resultados: unicos.slice(0, 3) } : { tipo: "respuesta", resultados: unicos.slice(0, 3) }; }
    var opciones = unicos.filter(function (r) { return r.score >= top.score * 0.6; }).slice(0, 3);
    if (!largo && opciones.length > 1) {
      opciones.forEach(function (r) { r.ord = r.score * (1 + 0.6 * frase(r.entrada.id)); });
      opciones.sort(function (a, b) { return b.ord - a.ord; });
    }
    var lista = opciones.length > 1 ? opciones : unicos.slice(0, 2);
    if (flojo(lista[0])) { return { tipo: "opciones", suave: true, resultados: lista }; }
    return { tipo: "opciones", resultados: lista };
  };
  Motor.prototype.fija = function (q) {
    var f = " " + words(q).join(" ") + " ";
    var list = (this.datos.asistente && this.datos.asistente.fijas) || [];
    for (var i = 0; i < list.length; i++) {
      var pats = list[i].patron.split("|");
      for (var j = 0; j < pats.length; j++) {
        var p = pats[j].trim();
        if (p && words(q).length <= p.split(" ").length + 2 && f.indexOf(" " + p + " ") >= 0) { return list[i].respuesta; }
      }
    }
    return null;
  };
  Motor.prototype.entrada = function (id) { return this.porId[id] || null; };
  Motor.prototype.articulo = function (slug) { return (this.datos.articulos || []).filter(function (a) { return a.slug === slug; })[0] || null; };
  Motor.fold = fold; Motor.stem = stem; Motor.words = words;
  global.CurioseaMotorAyuda = Motor;
})(window);
