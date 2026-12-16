(function () {
  "use strict";
  var CS = window.CS, h = CS.h;
  var J = CS.Juegos = {};
  function P() { return CS.Editor && CS.Editor.project; }
  J.KINDS = ["rosco", "concurso"];
  J.NAMES = { rosco: "Rosco de palabras", concurso: "Concurso por niveles" };
  J.is = function (s) { return !!(s && s.type === "game" && J.KINDS.indexOf(s.game) >= 0); };
  J.AB = { es: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ", en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", pt: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", fr: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" };
  function lk(l) { return CS.cl(l); }
  function ab(p) { return J.AB[lk(p && p.lang)]; }
  J.LEVELS = [5, 10, 15];
  J.PTS = { 5: [100, 500, 2000, 8000, 32000], 10: [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000], 15: [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000] };
  J.SAFE = { 5: ["2", "3", ""], 10: ["3,7", "5", "3,6,9", ""], 15: ["5,10", "3,7,11", ""] };
  var MAXT = { d: 500, a: 80, alt: 400, h: 300, ia: 400, q: 500, o: 200, e: 600, c: 400, title: 200 };

  var DEF = {
    es: {
      rosco: { title: "Rosco de la oficina sana", items: [["A", 0, "Lo que se ajusta en la silla para apoyar los pies en el suelo.", "altura"], ["B", 0, "Ajuste de la pantalla según la luz de la sala.", "brillo"],
        ["C", 0, "Vértebras del cuello que sufren si miras la pantalla muy abajo.", "cervicales"], ["L", 0, "Zona baja de la espalda que debe apoyarse en el respaldo.", "lumbar"],
        ["M", 0, "Articulación que debe quedar recta, sin doblarse hacia arriba, al teclear.", "muñeca", "muñecas"], ["P", 0, "Descanso breve para moverse y descansar la vista.", "pausa", "pausa activa"],
        ["S", 0, "Mueble que se regula en altura, respaldo y reposabrazos.", "silla"], ["T", 0, "Lo que escribes con las muñecas rectas.", "teclado"]] },
      concurso: { title: "Concurso de las pausas", qs: [
        [0, "¿Qué es una pausa activa?", ["Un descanso con movimiento", "Una siesta", "Un café", "Una reunión"], 0, "Mover el cuerpo unos minutos."],
        [0, "¿Dónde deben apoyarse los pies al sentarse?", ["En la rueda de la silla", "Cruzados bajo el asiento", "En el suelo o en un reposapiés", "Sobre la papelera"], 2, "Así las piernas descansan en ángulo recto."],
        [0, "¿Qué ayuda a descansar la vista?", ["Acercar la pantalla", "Subir el brillo al máximo", "Mirar el móvil", "Mirar a lo lejos un momento"], 3, "Cambiar el enfoque relaja los ojos."],
        [0, "¿A qué altura debe quedar el borde superior de la pantalla?", ["A la altura de los ojos o un poco por debajo", "Por encima de la cabeza", "A la altura del pecho", "Da igual"], 0, "Así el cuello no se dobla."],
        [1, "¿Cómo deben estar las muñecas al teclear?", ["Dobladas hacia arriba", "Rectas", "Apoyadas en el borde de la mesa", "Cruzadas"], 1, "Rectas, para no cargar los tendones."],
        [1, "¿Cada cuánto conviene una pausa breve si trabajas con pantalla?", ["Cada cuatro horas", "Más o menos cada hora", "Solo a la hora de comer", "Cuando empiece a doler la espalda"], 1, "Una pausa corta cada hora reduce la fatiga."],
        [1, "¿Qué es la regla 20-20-20?", ["20 minutos de ejercicio al día", "Cada 20 minutos, mirar a 20 pies durante 20 segundos", "20 pausas en la jornada", "Una pantalla de 20 pulgadas"], 1, "Mirar lejos un momento descansa los ojos."],
        [1, "¿Dónde debe apoyarse la zona lumbar?", ["En el respaldo de la silla", "En el borde del asiento", "En ningún sitio", "En la mesa"], 0, "El respaldo sostiene la curva de la espalda."],
        [2, "¿Cuánto dura más o menos un estiramiento eficaz?", ["2 segundos", "Entre 15 y 30 segundos", "5 minutos", "Una hora"], 1, "Lo justo para que el músculo se relaje."],
        [2, "¿Qué conviene hacer si la luz de la ventana da en la pantalla?", ["Subir el brillo", "Girar la pantalla o usar la cortina", "Cerrar los ojos", "Nada"], 1, "Los reflejos cansan la vista."]] }
    },
    en: {
      rosco: { title: "Healthy office word wheel", items: [["A", 0, "Where your arms rest when you sit at the desk.", "armrest", "armrests"], ["B", 0, "Short rest from the screen to move around.", "break"],
        ["C", 0, "Piece of furniture you adjust in height and backrest.", "chair"], ["E", 0, "Part of the body that gets tired from staring at a screen.", "eyes", "eye"],
        ["K", 0, "What you type on with straight wrists.", "keyboard"], ["L", 0, "Lower part of the back that should rest against the chair.", "lumbar"],
        ["S", 0, "Short exercise to relax a muscle.", "stretch", "stretching"], ["W", 0, "Joint that should stay straight when you type.", "wrist", "wrists"]] },
      concurso: { title: "Break time quiz show", qs: [
        [0, "What is an active break?", ["A break with movement", "A nap", "A coffee", "A meeting"], 0, "Moving your body for a few minutes."],
        [0, "Where should your feet rest when you sit?", ["On the chair wheel", "Crossed under the seat", "On the floor or a footrest", "On the bin"], 2, "That way your legs rest at a right angle."],
        [0, "What helps your eyes rest?", ["Moving the screen closer", "Turning the brightness all the way up", "Looking at your phone", "Looking far away for a moment"], 3, "Changing focus relaxes the eyes."],
        [0, "How high should the top of the screen be?", ["At eye level or slightly below", "Above your head", "At chest height", "It does not matter"], 0, "That way your neck does not bend."],
        [1, "How should your wrists be when you type?", ["Bent upwards", "Straight", "Resting on the edge of the desk", "Crossed"], 1, "Straight, so the tendons are not strained."],
        [1, "How often should you take a short break when working at a screen?", ["Every four hours", "About once an hour", "Only at lunchtime", "When your back starts to hurt"], 1, "A short break every hour reduces fatigue."],
        [1, "What is the 20-20-20 rule?", ["20 minutes of exercise a day", "Every 20 minutes, look 20 feet away for 20 seconds", "20 breaks a day", "A 20-inch screen"], 1, "Looking far away for a moment rests the eyes."],
        [1, "Where should your lower back rest?", ["Against the chair back", "On the edge of the seat", "Nowhere", "On the desk"], 0, "The backrest supports the curve of the spine."],
        [2, "Roughly how long does an effective stretch last?", ["2 seconds", "Between 15 and 30 seconds", "5 minutes", "An hour"], 1, "Just long enough for the muscle to relax."],
        [2, "What should you do if window light falls on the screen?", ["Turn up the brightness", "Turn the screen or use the blind", "Close your eyes", "Nothing"], 1, "Glare tires your eyes."]] }
    },
    pt: {
      rosco: { title: "Roda do escritório saudável", items: [["A", 0, "O que se ajusta na cadeira para apoiar os pés no chão.", "altura"], ["B", 0, "Ajuste da tela de acordo com a luz da sala.", "brilho"],
        ["C", 0, "Vértebras do pescoço que sofrem se você olha para a tela muito para baixo.", "cervicais", "cervical"], ["L", 0, "Parte de baixo das costas que deve se apoiar no encosto.", "lombar"],
        ["M", 0, "Tela do computador que deve ficar na altura dos olhos.", "monitor"], ["P", 0, "Descanso curto para se mexer e descansar a vista.", "pausa", "pausa ativa"],
        ["T", 0, "O que você usa com os pulsos retos para digitar.", "teclado"], ["U", 1, "Articulação que deve ficar reta, sem dobrar para cima, ao digitar.", "pulso", "pulsos"]] },
      concurso: { title: "Quiz das pausas", qs: [
        [0, "O que é uma pausa ativa?", ["Um descanso com movimento", "Um cochilo", "Um café", "Uma reunião"], 0, "Mexer o corpo por alguns minutos."],
        [0, "Onde os pés devem se apoiar quando você se senta?", ["Na roda da cadeira", "Cruzados embaixo do assento", "No chão ou em um apoio para os pés", "Em cima da lixeira"], 2, "Assim as pernas descansam em ângulo reto."],
        [0, "O que ajuda a descansar a vista?", ["Aproximar a tela", "Aumentar o brilho ao máximo", "Olhar o celular", "Olhar para longe por um momento"], 3, "Mudar o foco relaxa os olhos."],
        [0, "Em que altura deve ficar a borda de cima da tela?", ["Na altura dos olhos ou um pouco abaixo", "Acima da cabeça", "Na altura do peito", "Tanto faz"], 0, "Assim o pescoço não se dobra."],
        [1, "Como devem ficar os pulsos ao digitar?", ["Dobrados para cima", "Retos", "Apoiados na borda da mesa", "Cruzados"], 1, "Retos, para não sobrecarregar os tendões."],
        [1, "De quanto em quanto tempo convém fazer uma pausa curta se você trabalha com tela?", ["A cada quatro horas", "Mais ou menos a cada hora", "Só na hora do almoço", "Quando as costas começarem a doer"], 1, "Uma pausa curta a cada hora reduz o cansaço."],
        [1, "O que é a regra 20-20-20?", ["20 minutos de exercício por dia", "A cada 20 minutos, olhar a 6 metros de distância por 20 segundos", "20 pausas no dia", "Uma tela de 20 polegadas"], 1, "Olhar para longe por um momento descansa os olhos."],
        [1, "Onde a parte de baixo das costas deve se apoiar?", ["No encosto da cadeira", "Na borda do assento", "Em lugar nenhum", "Na mesa"], 0, "O encosto sustenta a curva das costas."],
        [2, "Quanto tempo dura, mais ou menos, um alongamento eficaz?", ["2 segundos", "Entre 15 e 30 segundos", "5 minutos", "Uma hora"], 1, "O suficiente para o músculo relaxar."],
        [2, "O que convém fazer se a luz da janela bate na tela?", ["Aumentar o brilho", "Girar a tela ou usar a cortina", "Fechar os olhos", "Nada"], 1, "Os reflexos cansam a vista."]] }
    },
    fr: {
      rosco: { title: "Roue du bureau sain", items: [["C", 0, "Vertèbres du cou qui souffrent si vous regardez l’écran trop bas.", "cervicales", "cervicale"], ["D", 0, "Partie du corps qui doit s’appuyer contre le dossier de la chaise.", "dos"],
        ["H", 0, "Ce que l’on règle sur la chaise pour poser les pieds au sol.", "hauteur"], ["L", 0, "Réglage de l’écran selon la lumière de la pièce.", "luminosité"],
        ["P", 0, "Articulation qui doit rester droite, sans se plier vers le haut, quand vous tapez.", "poignet", "poignets"], ["S", 0, "Meuble réglable en hauteur, avec dossier et accoudoirs.", "siège", "chaise"],
        ["U", 1, "Courte interruption pour bouger et reposer les yeux.", "pause", "pause active"], ["V", 1, "Ce sur quoi vous tapez avec les poignets droits.", "clavier"]] },
      concurso: { title: "Défi des pauses", qs: [
        [0, "Qu’est-ce qu’une pause active\u00a0?", ["Une pause avec du mouvement", "Une sieste", "Un café", "Une réunion"], 0, "Bouger son corps quelques minutes."],
        [0, "Où doivent reposer les pieds quand on est assis\u00a0?", ["Sur la roulette de la chaise", "Croisés sous le siège", "Au sol ou sur un repose-pieds", "Sur la poubelle"], 2, "Ainsi, les jambes reposent à angle droit."],
        [0, "Qu’est-ce qui aide à reposer les yeux\u00a0?", ["Rapprocher l’écran", "Mettre la luminosité au maximum", "Regarder son téléphone", "Regarder au loin un moment"], 3, "Changer de mise au point détend les yeux."],
        [0, "À quelle hauteur doit se trouver le haut de l’écran\u00a0?", ["À hauteur des yeux ou un peu en dessous", "Au-dessus de la tête", "À hauteur de la poitrine", "Peu importe"], 0, "Ainsi, le cou ne se plie pas."],
        [1, "Comment doivent être les poignets quand on tape\u00a0?", ["Pliés vers le haut", "Droits", "Appuyés sur le bord du bureau", "Croisés"], 1, "Droits, pour ne pas surcharger les tendons."],
        [1, "À quelle fréquence faire une courte pause quand on travaille sur écran\u00a0?", ["Toutes les quatre heures", "Environ toutes les heures", "Seulement au déjeuner", "Quand le dos commence à faire mal"], 1, "Une courte pause toutes les heures réduit la fatigue."],
        [1, "Qu’est-ce que la règle 20-20-20\u00a0?", ["20 minutes d’exercice par jour", "Toutes les 20 minutes, regarder à 6 mètres pendant 20 secondes", "20 pauses dans la journée", "Un écran de 20 pouces"], 1, "Regarder au loin un moment repose les yeux."],
        [1, "Où doit s’appuyer le bas du dos\u00a0?", ["Contre le dossier de la chaise", "Sur le bord du siège", "Nulle part", "Sur le bureau"], 0, "Le dossier soutient la courbe du dos."],
        [2, "Combien de temps dure à peu près un étirement efficace\u00a0?", ["2 secondes", "Entre 15 et 30 secondes", "5 minutes", "Une heure"], 1, "Juste assez pour que le muscle se détende."],
        [2, "Que faire si la lumière de la fenêtre se reflète sur l’écran\u00a0?", ["Augmenter la luminosité", "Tourner l’écran ou baisser le store", "Fermer les yeux", "Rien"], 1, "Les reflets fatiguent les yeux."]] }
    }
  };
  function newItem(l, c, d, a, alt) { return { id: CS.uid("o"), l: l, c: !!c, d: d || "", a: a || "", alt: alt || "", h: "" }; }
  function newQ(d, q, o, k, e) { return { id: CS.uid("o"), d: d == null ? 1 : d, q: q || "", o: (o || ["", "", "", ""]).slice(0, 4), k: k == null ? 0 : k, e: e || "", c: "" }; }
  J.newItem = newItem; J.newQ = newQ;
  J.make = function (kind, lang) {
    var L = DEF[lk(lang)] ? lk(lang) : "es", d = DEF[L][kind === "concurso" ? "concurso" : "rosco"];
    var s = { id: CS.uid("s"), type: "game", game: kind === "concurso" ? "concurso" : "rosco", title: d.title, bg: "theme", grade: "practice", pct: 70 };
    if (s.game === "rosco") { s.tries = 2; s.typo = false; s.items = d.items.map(function (x) { return newItem(x[0], x[1], x[2], x[3], x[4]); }); }
    else { s.levels = 10; s.safe = "3,7"; s.onFail = "continue"; s.quit = true; s.l50 = true; s.call = true; s.aud = false; s.qs = d.qs.map(function (x) { return newQ(x[0], x[1], x[2], x[3], x[4]); }); }
    s.ej = J.sig(s);
    return s;
  };
  J.sig = function (s) {
    var t = [s.title].concat(s.game === "rosco" ? (s.items || []).map(function (x) { return x.l + x.d + x.a + x.alt + x.h; }) : (s.qs || []).map(function (x) { return x.q + x.o.join("|") + x.k + x.e + x.c; })).join("\u0001"), hh = 5381;
    for (var i = 0; i < t.length; i++) { hh = ((hh << 5) + hh + t.charCodeAt(i)) >>> 0; }
    return "g" + hh.toString(36);
  };
  J.isSample = function (s) { return J.is(s) && typeof s.ej === "string" && s.ej === J.sig(s); };
  J.safeList = function (s) { return String(s.safe || "").split(",").map(function (x) { return parseInt(x, 10); }).filter(function (n) { return n >= 1 && n < s.levels; }); };

  function cut(v, n) { return CS.str(typeof v === "string" ? v : "", n).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ""); }
  J.clean = function (s, pq, lang) {
    if (!s || typeof s !== "object" || J.KINDS.indexOf(s.game) < 0) { return null; }
    var g = { id: CS.uid("s"), type: "game", game: s.game, title: cut(s.title, MAXT.title), bg: s.bg === "theme" ? "theme" : "dark", grade: s.grade === "count" ? "count" : "practice", pct: Math.round(CS.num(s.pct, 1, 100, 70)) };
    if (s.game === "rosco") {
      var A = J.AB[lk(lang)], seen = {};
      g.tries = Math.round(CS.num(s.tries, 1, 3, 2)); g.typo = s.typo === true;
      g.items = (Array.isArray(s.items) ? s.items : []).slice(0, 27).filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        var l = typeof x.l === "string" && x.l.length === 1 && A.indexOf(x.l) >= 0 && !seen[x.l] ? x.l : null;
        if (!l) { return null; } seen[l] = 1;
        var it = newItem(l, x.c === true, cut(x.d, MAXT.d), cut(x.a, MAXT.a), cut(x.alt, MAXT.alt)); it.h = cut(x.h, MAXT.h);
        var r = CS.Img.clean(x.img, pq); if (r) { it.img = r; }
        var ia = cut(x.ia, MAXT.ia); if (ia) { it.ia = ia; }
        return it;
      }).filter(Boolean);
      sortItems(g, lang);
    } else {
      g.levels = J.LEVELS.indexOf(s.levels) >= 0 ? s.levels : 10;
      g.safe = J.SAFE[g.levels].indexOf(s.safe) >= 0 ? s.safe : J.SAFE[g.levels][0];
      g.onFail = s.onFail === "end" ? "end" : "continue"; g.quit = s.quit !== false; g.l50 = s.l50 !== false; g.call = s.call !== false; g.aud = s.aud === true;
      g.qs = (Array.isArray(s.qs) ? s.qs : []).slice(0, g.levels).filter(function (x) { return x && typeof x === "object"; }).map(function (x) {
        var o = (Array.isArray(x.o) ? x.o : []).slice(0, 4).map(function (t) { return cut(t, MAXT.o); }); while (o.length < 4) { o.push(""); }
        var q = newQ(Math.round(CS.num(x.d, 0, 2, 1)), cut(x.q, MAXT.q), o, Math.round(CS.num(x.k, 0, 3, 0)), cut(x.e, MAXT.e)); q.c = cut(x.c, MAXT.c); var qr = CS.Img.clean(x.img, pq); if (qr) { q.img = qr; }
        if (typeof x.rv === "string" && /^[a-z0-9-]{1,40}$/i.test(x.rv)) { q.rv = x.rv; }
        return q;
      });
      while (g.qs.length < g.levels) { g.qs.push(newQ()); }
    }
    if (typeof s.ej === "string" && /^g[a-z0-9]{1,12}$/.test(s.ej)) { g.ej = s.ej; }
    if (typeof s.name === "string") { g.name = cut(s.name, 300); }
    return g;
  };
  function sortItems(s, lang) { var A = J.AB[lk(lang)]; s.items.sort(function (a, b) { return A.indexOf(a.l) - A.indexOf(b.l); }); }

  function normA(t) { return String(t || "").toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "ñ").trim(); }
  function letterOk(it) { var a = normA(it.a), l = normA(it.l); return !a || (it.c ? a.indexOf(l) >= 0 : a.indexOf(l) === 0); }
  J.issues = function (s) {
    var out = [];
    if (!J.is(s)) { return out; }
    if (s.game === "rosco") {
      if (!s.items.length) { out.push("Añade al menos una letra."); }
      s.items.forEach(function (it) {
        var miss = []; if (!it.d.trim()) { miss.push("la definición"); } if (!it.a.trim()) { miss.push("la respuesta"); }
        if (miss.length) { out.push("A la letra " + it.l + " le falta " + miss.join(" y ") + "."); }
      });
    } else {
      s.qs.forEach(function (q, i) {
        var miss = []; if (!q.q.trim()) { miss.push("la pregunta"); } if (q.o.some(function (t) { return !t.trim(); })) { miss.push("alguna de las 4 respuestas"); }
        if (miss.length) { out.push("Al nivel " + (i + 1) + " le falta " + miss.join(" y ") + "."); }
      });
    }
    return out;
  };
  J.warnings = function (s) {
    if (!J.is(s) || s.game !== "rosco") { return []; }
    return s.items.filter(function (it) { return it.a.trim() && !letterOk(it); }).map(function (it) { return { it: it, text: "Revisa la letra " + it.l + ": la respuesta «" + it.a.trim() + "» " + (it.c ? "no contiene la " + it.l + "." : "no empieza por " + it.l + ". ¿Querías «Contiene»?") }; });
  };

  J.forEngine = function (s, p, F) {
    var o = { type: "game", g: s.game === "concurso" ? "c" : "r", title: String(s.title || "").trim() };
    var th = p.theme || CS.DEFAULT_THEME, fb = CS.bgOf(null, th), fr = fb.preset ? CS.fondoReady(fb.preset, fb.th) : null;
    o.radius = th.radius; o.bgImg = F.img(fb.asset); o.veil = fb.asset ? fb.veil : null; o.fondo = fr ? F.file(fr.blob, { ext: "svg", key: "fondo-" + fb.preset }) : null;
    if (s.grade === "count" && s.br == null) { o.gr = 1; o.gp = Math.round(CS.num(s.pct, 1, 100, 70)); }
    if (o.g === "r") {
      o.tr = s.tries; if (s.typo) { o.ty = 1; }
      o.it = s.items.map(function (it) {
        var x = { l: it.l, d: it.d.trim(), a: it.a.trim() }; if (it.c) { x.c = 1; }
        var v = String(it.alt || "").split(",").map(function (w) { return w.replace(/\s+/g, " ").trim(); }).filter(Boolean).slice(0, 10); if (v.length) { x.v = v; }
        if (String(it.h || "").trim()) { x.h = it.h.trim(); }
        var r = CS.Img.forEngine(it.img, F.img); if (r) { x.img = r; }
        return x;
      });
    } else {
      var secs = p.sections || [];
      o.lv = s.qs.map(function (q) {
        var x = { q: q.q.trim(), o: q.o.map(function (t) { return t.trim(); }), k: q.k, d: q.d };
        var r = CS.Img.forEngine(q.img, F.img); if (r) { x.img = r; }
        if (q.e.trim()) { x.e = q.e.trim(); } if (s.call && q.c.trim()) { x.c = q.c.trim(); }
        var si = q.rv ? secs.findIndex(function (z) { return z.id === q.rv; }) : -1; if (si >= 0) { x.rv = si; x.rvn = String(secs[si].name || "").trim(); }
        return x;
      });
      var sf = J.safeList(s); if (sf.length) { o.sf = sf; }
      if (!o.gr && s.onFail === "end") { o.of = "e"; }
      if (!o.gr && s.quit) { o.pq = 1; }
      if (s.l50) { o.l5 = 1; } if (s.call) { o.lc = 1; } if (s.aud) { o.la = 1; }
    }
    return o;
  };
  J.text = function (s) {
    if (s.game === "rosco") { return [s.title].concat(s.items.map(function (it) { return it.l + ". " + it.d; })).join("\n"); }
    return [s.title].concat(s.qs.map(function (q, i) { return (i + 1) + ". " + q.q; })).join("\n");
  };
  J.counts = function (s) { return J.is(s) && s.grade === "count" && s.br == null; };
  J.anyCount = function (p) { return !!p && (p.slides || []).some(J.counts); };

  J.draw = function (ctx, s, o) {
    var W = o.W, H = o.H, p = P(), th = (p && p.theme) || CS.DEFAULT_THEME, S = window.CurioseaScorm, c = S.gameColors(th), fb = CS.bgOf(null, th), D = CS.LayoutDraw;
    var hf = function (px) { return (th.fontHead === "DM Serif Display" ? "400 " : "700 ") + px + "px " + CS.fontStack(th.fontHead); }, bf = function (px) { return "400 " + px + "px " + CS.fontStack(th.fontBody); };
    function disc(x, y, d, fill, line) { ctx.beginPath(); ctx.arc(x, y, d / 2, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = Math.max(0.75, d * 0.04); ctx.stroke(); } }
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, W, H);
    var fr = fb.preset ? CS.fondoReady(fb.preset, fb.th) : null, im = fr ? fr.img : fb.asset ? CS.image(fb.asset) : null;
    if (fb.preset && !fr && CS.onFondoReady) { CS.loadFondo(fb.preset, fb.th).then(function (r) { if (r && r.img) { CS.onFondoReady(); } }); }
    if (im) { var v = fb.asset && fb.veil && fb.veil.a > 0 ? [fb.veil.dark ? 1 : 0, fb.veil.a] : null; D.drawCover(ctx, im, 0, 0, W, H, "cover"); if (v) { ctx.fillStyle = (v[0] ? "rgba(20,20,20," : "rgba(255,255,255,") + v[1] + ")"; ctx.fillRect(0, 0, W, H); } ctx.globalAlpha = S.gameVeil(th, !!fr, v); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    var x0 = W * 0.05, fz = H * 0.066; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = c.tx; ctx.font = hf(fz);
    var ls = (o.wrap(ctx, s.title || "…", W * 0.4) || []).slice(0, 3), y = H * 0.46 - (ls.length - 1) * fz * 0.6;
    ls.forEach(function (l, i) { ctx.fillText(l, x0, y + i * fz * 1.15); }); y += (ls.length - 1) * fz * 1.15;
    ctx.font = bf(H * 0.033); ctx.fillStyle = im ? c.tx : c.sub; ctx.fillText(s.game === "rosco" ? CS.ct("Rosco de palabras", o.lang) : CS.ct("Concurso por niveles", o.lang), x0, y + H * 0.065);
    var bw = W * 0.095, bh = H * 0.068, by = y + H * 0.105, r = bh / 2; ctx.beginPath(); ctx.arc(x0 + r, by + r, r, Math.PI / 2, Math.PI * 1.5); ctx.arc(x0 + bw - r, by + r, r, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fillStyle = th.primary; ctx.fill();
    ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillStyle = CS.onColor(th.primary); ctx.font = "600 " + H * 0.027 + "px " + CS.fontStack(th.fontBody); ctx.fillText(CS.ct("Empezar", o.lang), x0 + bw / 2, by + r + 1);
    if (s.game === "rosco") {
      var A = ab(p).split(""), has = {}, n = s.items.length, R = H * 0.33, cx = W * 0.745, cy = H * 0.5, d = R * 0.19;
      s.items.forEach(function (it) { has[it.l] = 1; });
      A.forEach(function (l, i) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / A.length, x = cx + R * Math.cos(a), yy = cy + R * Math.sin(a);
        disc(x, yy, d, has[l] ? c.sf : c.no, has[l] ? c.bd : null);
        ctx.fillStyle = has[l] ? c.tx : c.nt; ctx.font = hf(d * 0.44); ctx.fillText(l, x, yy + d * 0.03);
      });
      ctx.fillStyle = c.tx; ctx.font = hf(R * 0.5); ctx.fillText(String(n), cx, cy - R * 0.05); ctx.font = bf(R * 0.1); ctx.fillStyle = im ? c.tx : c.sub; ctx.fillText(CS.ct(n === 1 ? "letra" : "letras", o.lang), cx, cy + R * 0.32);
    } else {
      var L = s.levels, st = Math.min(H * 0.08, H * 0.86 / L), dd = Math.min(H * 0.06, st * 0.76), px = W * 0.645, top = (H - L * st) / 2 + st / 2, sf = J.safeList(s);
      ctx.strokeStyle = c.ln; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, top + (L - 1) * st); ctx.stroke();
      for (var m = L; m >= 1; m--) {
        var ym = top + (L - m) * st, sg = sf.indexOf(m) >= 0 || m === L; disc(px, ym, dd, c.sf, c.bd);
        ctx.textAlign = "center"; ctx.fillStyle = c.tx; ctx.font = hf(dd * 0.44); ctx.fillText(String(m), px, ym + dd * 0.03);
        ctx.textAlign = "left"; ctx.font = (sg ? "700 " : "400 ") + st * 0.36 + "px " + CS.fontStack(th.fontBody); ctx.fillText(String(J.PTS[L][m - 1]).replace(/\B(?=(\d{3})+(?!\d))/g, o.en ? "," : o.lang === "fr" ? "\u202f" : "."), px + dd, ym);
        if (sg) { ctx.font = bf(st * 0.31); ctx.fillStyle = im ? c.tx : c.sub; ctx.fillText(CS.ct(m === L ? "final" : "puntos seguros", o.lang), px + dd + W * 0.095, ym); }
      }
    }
    ctx.textAlign = "left"; ctx.textBaseline = "top";
  };

  function save(blob, name) {
    var plain = function () { var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); };
    if (window.claude && typeof window.claude.use === "function") { window.claude.use("downloads").then(function (dl) { if (dl) { return dl.save({ filename: name, data: blob }); } plain(); }).catch(function () {}); return; }
    plain();
  }

  var COLS = {
    rosco: { es: ["letra", "tipo", "definicion", "respuesta", "otras_validas", "pista", "descripcion_imagen"], en: ["letter", "type", "definition", "answer", "other_answers", "hint", "image_description"],
      pt: ["letra", "tipo", "definicao", "resposta", "outras_validas", "dica", "descricao_imagem"], fr: ["lettre", "type", "definition", "reponse", "autres_reponses", "indice", "description_image"] },
    concurso: { es: ["nivel", "dificultad", "pregunta", "opcion_a", "opcion_b", "opcion_c", "opcion_d", "correcta", "explicacion", "pista"], en: ["level", "difficulty", "question", "option_a", "option_b", "option_c", "option_d", "correct", "explanation", "hint"],
      pt: ["nivel", "dificuldade", "pergunta", "opcao_a", "opcao_b", "opcao_c", "opcao_d", "correta", "explicacao", "dica"], fr: ["niveau", "difficulte", "question", "option_a", "option_b", "option_c", "option_d", "correcte", "explication", "indice"] }
  };
  var CL = ["es", "en", "pt", "fr"];
  var VIEJAS = { llamada: 9, phone_a_friend: 9, ligacao: 9, appel: 9 };
  function colIx(K, x) { if (K === "concurso" && VIEJAS.hasOwnProperty(x)) { return VIEJAS[x]; } for (var i = 0; i < CL.length; i++) { var c = COLS[K][CL[i]].indexOf(x); if (c >= 0) { return c; } } return -1; }
  var TP = { c: ["contiene", "contains", "contem", "contient"], s: ["empieza", "starts", "comeca", "commence"] };
  var DF = [["facil", "easy", "facile"], ["media", "medium", "moyenne"], ["dificil", "hard", "difficile"]];
  var TPL = {
    pt: { rosco: [["A", "começa", "O que se ajusta na cadeira para apoiar os pés no chão", "altura", "", "", ""], ["U", "contém", "Articulação que deve ficar reta ao digitar", "pulso", "pulsos", "Você gira quando dá tchau com a mão", "Mãos sobre um teclado"], ["Z", "contém", "Ela entra pela janela e pode refletir na tela", "luz", "", "", ""]],
      concurso: [["1", "fácil", "O que é uma pausa ativa?", "Um descanso com movimento", "Um cochilo", "Um café", "Uma reunião", "A", "Mexer o corpo por alguns minutos", ""], ["6", "média", "De quanto em quanto tempo convém fazer uma pausa curta?", "A cada quatro horas", "Mais ou menos a cada hora", "Só no almoço", "Quando doer", "B", "Reduz o cansaço", "Pense em quanto tempo os olhos aguentam sem descansar"]],
      file: { rosco: "modelo-roda-de-palavras.csv", concurso: "modelo-quiz-por-niveis.csv" } },
    fr: { rosco: [["H", "commence", "Ce que l’on règle sur la chaise pour poser les pieds au sol", "hauteur", "", "", ""], ["P", "commence", "Articulation qui doit rester droite quand vous tapez", "poignet", "poignets", "Vous le tournez pour dire au revoir de la main", "Mains sur un clavier"], ["X", "contient", "Mouvement du bras ou du genou qui plie l’articulation", "flexion", "", "", ""]],
      concurso: [["1", "facile", "Qu’est-ce qu’une pause active\u00a0?", "Une pause avec du mouvement", "Une sieste", "Un café", "Une réunion", "A", "Bouger son corps quelques minutes", ""], ["6", "moyenne", "À quelle fréquence faire une courte pause\u00a0?", "Toutes les quatre heures", "Environ toutes les heures", "Seulement au déjeuner", "Quand on a mal", "B", "Elle réduit la fatigue", "Pensez au temps que vos yeux tiennent sans repos"]],
      file: { rosco: "modele-roue-des-mots.csv", concurso: "modele-defi-par-niveaux.csv" } }
  };
  J.templateName = function (kind, lang) { var K = kind === "concurso" ? "concurso" : "rosco", L = lk(lang); return TPL[L] ? TPL[L].file[K] : L === "en" ? (K === "rosco" ? "word-wheel" : "quiz-show") + "-template.csv" : "plantilla-" + K + ".csv"; };
  var REQ = { rosco: [0, 2, 3], concurso: [0, 2, 3, 4, 5, 6, 7] };
  J.MAXCSV = 200 * 1024;
  function cell(v) { var t = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(t)) { t = "'" + t; } return /[;"\n\r,]/.test(t) ? "\"" + t.replace(/"/g, "\"\"") + "\"" : t; }
  J.template = function (kind, lang) {
    var en = lang === "en", K = kind === "concurso" ? "concurso" : "rosco", rows = [COLS[K][en ? "en" : "es"]], T2 = TPL[lk(lang)];
    if (T2) { rows = [COLS[K][lk(lang)]].concat(T2[K]); }
    else if (K === "rosco") {
      rows.push(en ? ["A", "starts", "Where your arms rest when you sit at the desk", "armrest", "armrests", "", ""] : ["A", "empieza", "Lo que se ajusta en la silla para apoyar los pies en el suelo", "altura", "", "", ""]);
      rows.push(en ? ["W", "starts", "Joint that should stay straight when you type", "wrist", "wrists", "You wave goodbye with it", "Hands on a keyboard"] : ["M", "empieza", "Articulación que debe quedar recta al teclear", "muñeca", "muñecas", "La giras al decir adiós con la mano", "Manos sobre un teclado"]);
      rows.push(en ? ["Y", "contains", "Part of the body that gets tired from screens", "eyes", "", "", ""] : ["Z", "contiene", "Parte del cuerpo que giramos despacio", "cabeza", "", "", ""]);
    } else {
      rows.push(en ? ["1", "easy", "What is an active break?", "A break with movement", "A nap", "A coffee", "A meeting", "A", "Moving your body for a few minutes", ""] : ["1", "facil", "¿Qué es una pausa activa?", "Un descanso con movimiento", "Una siesta", "Un café", "Una reunión", "A", "Mover el cuerpo unos minutos", ""]);
      rows.push(en ? ["6", "medium", "How often should you take a short break?", "Every four hours", "About once an hour", "Only at lunchtime", "When it hurts", "B", "It reduces fatigue", "Think how long your eyes can go without a rest"] : ["6", "media", "¿Cada cuánto conviene una pausa breve?", "Cada cuatro horas", "Más o menos cada hora", "Solo al comer", "Cuando duela", "B", "Reduce la fatiga", "Piensa en cuánto aguantan los ojos sin descansar"]);
    }
    return new Blob(["﻿" + rows.map(function (r) { return r.map(cell).join(";"); }).join("\r\n") + "\r\n"], { type: "text/csv;charset=utf-8" });
  };
  J.parseCSV = function (text, sep) {
    var t = String(text).replace(/^﻿/, ""), first = t.split(/\r?\n/)[0] || "";
    if (!sep) { var n = { ";": first.split(";").length, "\t": first.split("\t").length, ",": first.split(",").length }; sep = n[";"] >= n["\t"] && n[";"] >= n[","] ? ";" : n["\t"] >= n[","] ? "\t" : ","; if (n[sep] < 2) { sep = ";"; } }
    var rows = [], row = [], f = "", q = false, i = 0;
    while (i < t.length) {
      var ch = t.charAt(i);
      if (q) { if (ch === "\"") { if (t.charAt(i + 1) === "\"") { f += "\""; i += 2; continue; } q = false; i++; continue; } f += ch; i++; continue; }
      if (ch === "\"" && f === "") { q = true; i++; continue; }
      if (ch === sep) { row.push(f); f = ""; i++; continue; }
      if (ch === "\r" || ch === "\n") { row.push(f); f = ""; rows.push(row); row = []; if (ch === "\r" && t.charAt(i + 1) === "\n") { i++; } i++; continue; }
      f += ch; i++;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim(); }); });
  };
  function clean1(v, n) { var t = String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim(); if (/^'[=+\-@]/.test(t)) { t = t.slice(1); } return t.slice(0, n); }
  J.validate = function (kind, rows, s, opts) {
    var K = kind === "concurso" ? "concurso" : "rosco", lang = (P() && P().lang) || "es", out = { rows: [], unknown: [], fatal: null }, map = null, start = 0;
    opts = opts || {};
    var hd = (rows[0] || []).map(function (x) { return clean1(x, 40).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); });
    var known = COLS[K].es.concat(COLS[K].en, COLS[K].pt, COLS[K].fr);
    if (hd.some(function (x) { return known.indexOf(x) >= 0; })) {
      map = {}; start = 1;
      hd.forEach(function (x, i) { var c = colIx(K, x); if (c >= 0 && map[c] == null) { map[c] = i; } else if (x) { out.unknown.push(x); } });
      var miss = REQ[K].filter(function (c) { return map[c] == null; });
      if (miss.length) { out.fatal = "Faltan columnas obligatorias: " + miss.map(function (c) { return "«" + COLS[K][lk(lang)][c] + "»"; }).join(", ") + ". Descarga la plantilla para ver cómo va."; return out; }
    } else if (!opts.noHeader) { out.fatal = "La primera fila tiene que llevar los nombres de las columnas, como en la plantilla."; return out; }
    else { map = {}; COLS[K].es.forEach(function (x, i) { map[i] = i; }); }
    var get = function (r, c, n) { return map[c] == null ? "" : clean1(r[map[c]], n); };
    var data = rows.slice(start), MAXR = K === "rosco" ? 27 : 15;
    if (data.length > MAXR) { out.fatal = (K === "rosco" ? "Hay " + data.length + " filas: como mucho 27 (una por letra)." : "Hay " + data.length + " filas: como mucho 15 (una por nivel)."); return out; }
    var A = J.AB[lk(lang)], seen = {};
    data.forEach(function (r, i) {
      var n = i + start + 1 + (opts.lineBase || 0), row = { n: n, st: "ok", msg: "Lista para importar" };
      if (K === "rosco") {
        var l = get(r, 0, 4).toUpperCase(), tp = normA(get(r, 1, 20)), d = get(r, 2, MAXT.d), a = get(r, 3, MAXT.a);
        row.key = l || "—"; row.what = a || "(vacía)";
        var c = TP.c.indexOf(tp) >= 0 ? true : tp === "" || TP.s.indexOf(tp) >= 0 ? false : null;
        if (l.length !== 1 || A.indexOf(l) < 0) { row.st = "ko"; row.msg = "La letra «" + (l || "") + "» no vale: escribe una sola letra" + (A === J.AB.es ? " (A–Z o Ñ)." : " (A–Z)."); }
        else if (seen[l]) { row.st = "ko"; row.msg = "La letra " + l + " ya está en la fila " + seen[l] + ". Cambia la letra o borra una de las dos filas."; }
        else if (c === null) { row.st = "ko"; row.msg = "El tipo «" + get(r, 1, 20) + "» no se reconoce: escribe «empieza» o «contiene»."; }
        else if (!d) { row.st = "ko"; row.msg = "Falta la definición (columna «definicion»)."; }
        else if (!a) { row.st = "ko"; row.msg = "Falta la respuesta (columna «respuesta»)."; }
        else if (opts.mode === "add" && s.items.some(function (x) { return x.l === l; })) { row.st = "ko"; row.msg = "La letra " + l + " ya está en el rosco. Elige «Reemplazar todo» o cambia la letra."; }
        if (l && A.indexOf(l) >= 0 && !seen[l]) { seen[l] = n; }
        if (row.st === "ok") {
          var it = newItem(l, c, d, a, get(r, 4, MAXT.alt)); it.h = get(r, 5, MAXT.h); var ia = get(r, 6, MAXT.ia); if (ia) { it.ia = ia; }
          if (!letterOk(it)) { if (!c && normA(a).indexOf(normA(l)) >= 0) { it.c = true; row.st = "av"; row.msg = "«" + a + "» no empieza por " + l + ": se importará como «contiene»."; } else { row.st = "av"; row.msg = "«" + a + "» no " + (c ? "contiene la " : "empieza por ") + l + ". Se importa igual: revísala."; } }
          row.data = it;
        }
      } else {
        var lvS = get(r, 0, 4), lv = /^\d{1,2}$/.test(lvS) ? parseInt(lvS, 10) : 0, df = normA(get(r, 1, 20)), q = get(r, 2, MAXT.q), o = [3, 4, 5, 6].map(function (c2) { return get(r, c2, MAXT.o); }), kk = get(r, 7, 4).toUpperCase();
        var di = DF[0].indexOf(df) >= 0 ? 0 : df === "" || DF[1].indexOf(df) >= 0 ? 1 : DF[2].indexOf(df) >= 0 ? 2 : -1;
        row.key = lvS || "—"; row.what = q || "(vacía)";
        if (!lv || lv > s.levels) { row.st = "ko"; row.msg = "El nivel «" + lvS + "» no vale: escribe un número del 1 al " + s.levels + "."; }
        else if (seen[lv]) { row.st = "ko"; row.msg = "El nivel " + lv + " ya está en la fila " + seen[lv] + ". Cada nivel lleva una sola pregunta."; }
        else if (di < 0) { row.st = "ko"; row.msg = "La dificultad «" + get(r, 1, 20) + "» no se reconoce: escribe facil, media o dificil."; }
        else if (!q) { row.st = "ko"; row.msg = "Falta la pregunta."; }
        else if (o.some(function (x) { return !x; })) { row.st = "ko"; row.msg = "Falta la opción " + "ABCD".charAt(o.findIndex(function (x) { return !x; })) + ". Hacen falta las 4 opciones."; }
        else if ("ABCD".indexOf(kk) < 0 || kk.length !== 1) { row.st = "ko"; row.msg = "La correcta es «" + kk + "»: escribe A, B, C o D."; }
        if (lv && !seen[lv]) { seen[lv] = n; }
        if (row.st === "ok") {
          var qq = newQ(di, q, o, "ABCD".indexOf(kk), get(r, 8, MAXT.e)); qq.c = get(r, 9, MAXT.c); qq.lvl = lv;
          if (!qq.e) { row.st = "av"; row.msg = "Sin explicación: se importa, pero el alumno no verá por qué."; }
          row.data = qq;
        }
      }
      out.rows.push(row);
    });
    if (!data.length) { out.fatal = "El archivo no tiene filas con datos."; }
    return out;
  };
  J.parseRoscoList = function (text) {
    var lines = String(text).replace(/^﻿/, "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 60);
    if (lines.some(function (x) { return x.indexOf("\t") >= 0; })) { return { rows: J.parseCSV(lines.join("\n"), "\t"), csv: true }; }
    var A = ab(P());
    return { rows: lines.map(function (ln) {
      var l = "", c = "empieza", ans = "", def = "", m;
      if ((m = /^([^|]{1,14})\|([^|]*)\|(.*)$/.exec(ln))) {
        var hd = m[1].trim(), mm = /^(\S)\s*(?:\((contiene|contains|empieza|starts|contém|contem|começa|comeca|contient|commence)\))?$/i.exec(hd);
        if (mm) { l = mm[1].toUpperCase(); if (mm[2]) { c = mm[2].toLowerCase(); } } else { l = hd; }
        ans = m[2].trim(); def = m[3].trim();
      } else if ((m = /^([^:]{1,120}):(.*)$/.exec(ln))) { ans = m[1].trim(); def = m[2].trim(); }
      else { ans = ln; }
      var parts = ans.split(";"), main = parts[0].trim(), alts = parts.slice(1).map(function (x) { return x.trim(); }).filter(Boolean).join(", ");
      if (!l) { var f = normA(main).charAt(0).toUpperCase(); l = A.indexOf(f) >= 0 ? f : main.charAt(0).toUpperCase(); }
      main = main ? main.charAt(0).toLowerCase() + main.slice(1) : main;
      return [l, c, def, main, alts, "", ""];
    }), csv: false };
  };

  var dlg = null, back = null;
  function win(title, kids, buttons, wide) {
    if (!dlg) {
      dlg = h("dialog", { id: "dlg-jg", class: "jg-dlg", "aria-labelledby": "jg-h" });
      dlg.addEventListener("close", function () { if (back && document.contains(back)) { try { back.focus(); } catch (e) {} } back = null; });
      document.body.appendChild(dlg);
    }
    back = document.activeElement;
    dlg.innerHTML = ""; dlg.classList.toggle("wide", !!wide);
    var hd = h("div", { class: "jg-dh" }, [h("h2", { id: "jg-h", text: title }), h("button", { type: "button", class: "tbtn icon jg-x", "aria-label": "Cerrar", title: "Cerrar", onclick: function () { dlg.close(); } }, ["✕"])]);
    var body = h("div", { class: "jg-db" }, kids), acts = h("div", { class: "row-actions end jg-da" });
    (buttons || []).forEach(function (b) { if (b) { acts.appendChild(h("button", { type: "button", class: "btn" + (b.ghost ? " ghost" : ""), id: b.id || null, text: b.label, disabled: b.disabled ? "disabled" : null, onclick: b.on })); } });
    dlg.appendChild(hd); dlg.appendChild(body); dlg.appendChild(acts);
    if (!dlg.open) { dlg.showModal(); }
    return { dlg: dlg, body: body, acts: acts };
  }
  J.closeWin = function () { if (dlg && dlg.open) { dlg.close(); } };

  function preview(kind, s, rows, name, c, opts) {
    var K = kind, mode = "add";
    function draw() {
      var v = J.validate(K, rows, s, Object.assign({}, opts, { mode: mode }));
      var good = v.rows.filter(function (r) { return r.st !== "ko"; }), bad = v.rows.length - good.length, kids = [];
      if (v.fatal) { kids.push(h("div", { class: "aviso av jg-av", role: "alert" }, [h("b", { text: "No se puede importar. " }), document.createTextNode(v.fatal)])); }
      else {
        if (bad) { kids.push(h("div", { class: "aviso av jg-av" }, [h("b", { text: bad === 1 ? "1 fila tiene errores y no se importará." : bad + " filas tienen errores y no se importarán." }), document.createTextNode(" Corrígelas en el archivo y vuelve a importarlo, o importa ahora solo " + (good.length === 1 ? "la correcta." : "las " + good.length + " correctas."))])); }
        if (v.unknown.length) { kids.push(h("p", { class: "hint", text: "Columnas que no se conocen y se ignoran: " + v.unknown.map(function (x) { return "«" + x + "»"; }).join(", ") + "." })); }
        var tb = h("tbody");
        v.rows.forEach(function (r) {
          var ic = { ok: "✓", ko: "✕", av: "!" }[r.st], lab = { ok: "Lista para importar", ko: "Error", av: "Con aviso" }[r.st];
          tb.appendChild(h("tr", { class: "jg-r-" + r.st }, [h("td", { text: String(r.n) }), h("td", null, [h("b", { text: r.key })]), h("td", { text: r.what }),
            h("td", null, [h("span", { class: "jg-st" }, [h("span", { class: "jg-sti " + r.st, "aria-hidden": "true", text: ic }), h("span", { class: "visually-hidden", text: lab + ": " }), h("span", { text: r.st === "ok" ? "Lista para importar" : r.msg })])])]));
        });
        kids.push(h("div", { class: "jg-tw" }, [h("table", { class: "jg-tab" }, [h("caption", { class: "visually-hidden", text: "Filas del archivo y su estado" }), h("thead", null, [h("tr", null, [h("th", { scope: "col", text: "Fila" }), h("th", { scope: "col", text: K === "rosco" ? "Letra" : "Nivel" }), h("th", { scope: "col", text: K === "rosco" ? "Respuesta" : "Pregunta" }), h("th", { scope: "col", text: "Estado" })])]), tb])]));
        var fs = h("fieldset", { class: "jg-mode" }, [h("legend", { class: "visually-hidden", text: "Qué hacer con lo que ya hay" })]);
        [["add", "Añadir a lo que ya hay"], ["replace", K === "rosco" ? "Reemplazar todo (las letras)" : "Reemplazar todo (las preguntas)"]].forEach(function (o) {
          var r = h("input", { type: "radio", name: "jg-mode", id: "jg-mode-" + o[0], value: o[0] }); r.checked = mode === o[0];
          r.addEventListener("change", function () { if (r.checked) { mode = o[0]; draw(); var f = document.getElementById("jg-mode-" + o[0]); if (f) { f.focus(); } } });
          fs.appendChild(h("label", { class: "check", for: r.id }, [r, " " + o[1]]));
        });
        kids.push(fs);
        kids.push(h("p", { class: "hint", text: "Las filas con «!» se importan con el aviso. Se puede deshacer con Ctrl+Z." }));
      }
      var n = v.fatal ? 0 : good.length;
      win("Importar «" + name + "»", kids, [{ label: "Cancelar", ghost: true, on: function () { dlg.close(); } },
        { label: K === "rosco" ? (n === 1 ? "Importar 1 letra" : "Importar " + n + " letras") : (n === 1 ? "Importar 1 pregunta" : "Importar " + n + " preguntas"), id: "jg-go", disabled: !n, on: function () { apply(K, s, good.map(function (r) { return r.data; }), mode, c); dlg.close(); } }], true);
    }
    draw();
  }
  function apply(K, s, data, mode, c) {
    CS.History.commit();
    if (K === "rosco") {
      if (mode === "replace") { s.items = []; }
      data.forEach(function (it) { s.items = s.items.filter(function (x) { return x.l !== it.l; }); s.items.push(it); });
      sortItems(s, P() && P().lang);
      c.touch(); CS.History.commit(); c.rerender("jg-add");
      c.announce(data.length === 1 ? "1 letra importada." : data.length + " letras importadas.");
    } else {
      if (mode === "replace") { s.qs = s.qs.map(function () { return newQ(); }); }
      data.forEach(function (q) { var i = q.lvl - 1; delete q.lvl; if (i >= 0 && i < s.levels) { s.qs[i] = q; } });
      c.touch(); CS.History.commit(); c.rerender("jg-add");
      c.announce(data.length === 1 ? "1 pregunta importada." : data.length + " preguntas importadas.");
    }
  }
  J.readFile = function (file) {
    return new Promise(function (res) {
      if (!file) { res({ err: "No se ha elegido ningún archivo." }); return; }
      if (!/\.csv$/i.test(file.name || "")) { res({ err: "Solo se pueden importar archivos .csv (texto separado por punto y coma)." }); return; }
      if (file.size > J.MAXCSV) { res({ err: "El archivo ocupa " + Math.ceil(file.size / 1024) + " KB: como mucho 200 KB." }); return; }
      var fr = new FileReader();
      fr.onerror = function () { res({ err: "No se ha podido leer el archivo." }); };
      fr.onload = function () {
        var u8 = new Uint8Array(fr.result), t;
        for (var i = 0; i < Math.min(u8.length, 4096); i++) { if (u8[i] === 0) { res({ err: "No es un archivo de texto: guárdalo desde Excel como «CSV UTF-8»." }); return; } }
        try { t = new TextDecoder("utf-8", { fatal: true }).decode(u8); } catch (e) { try { t = new TextDecoder("windows-1252").decode(u8); } catch (e2) { res({ err: "No se ha podido leer el texto del archivo." }); return; } }
        res({ text: t });
      };
      fr.readAsArrayBuffer(file);
    });
  };
  function importCSV(s, c) {
    var inp = h("input", { type: "file", accept: ".csv,text/csv", class: "visually-hidden", tabindex: "-1", "aria-hidden": "true" });
    document.body.appendChild(inp);
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0]; inp.remove();
      J.readFile(f).then(function (r) {
        if (r.err) { win("No se puede importar", [h("p", { text: r.err })], [{ label: "Entendido", on: function () { dlg.close(); } }]); return; }
        preview(s.game, s, J.parseCSV(r.text), String(f.name).slice(0, 80), c, {});
      });
    });
    inp.click();
    setTimeout(function () { if (document.contains(inp) && !(inp.files && inp.files.length)) {  } }, 0);
    window.addEventListener("focus", function rm() { window.removeEventListener("focus", rm); setTimeout(function () { if (document.contains(inp) && !(inp.files && inp.files.length)) { inp.remove(); } }, 800); });
  }
  function pasteList(s, c) {
    var R = s.game === "rosco", ta = h("textarea", { id: "jg-paste", rows: "8", class: "jg-ta", spellcheck: "false", "aria-describedby": "jg-paste-h" });
    var hint = h("p", { class: "hint", id: "jg-paste-h", text: R ? "Una línea por letra: «Respuesta: definición». La letra se pone sola. Para elegirla: «B | Brillo | Ajuste de la pantalla». Para «Contiene»: «Z (contiene) | Cabeza | …». Lo que va tras un punto y coma se guarda como otra respuesta válida (Muñeca; muñecas: …). También vale pegar desde Excel." : "Una línea por pregunta, con las columnas de la plantilla (nivel, dificultad, pregunta, opciones A a D, correcta, explicación y pista), separadas por tabuladores (al copiar de Excel) o por punto y coma." });
    win("Pegar lista", [h("div", { class: "field" }, [h("label", { for: "jg-paste", text: R ? "Letras" : "Preguntas" }), ta, hint])], [
      { label: "Cancelar", ghost: true, on: function () { dlg.close(); } },
      { label: "Revisar", on: function () {
        var t = ta.value.slice(0, J.MAXCSV);
        if (!t.trim()) { ta.focus(); return; }
        var rows;
        if (R) { var r = J.parseRoscoList(t); rows = r.rows; } else { rows = J.parseCSV(t, t.indexOf("\t") >= 0 ? "\t" : ";"); }
        var hasHd = rows[0] && rows[0].some(function (x) { var y = clean1(x, 40).toLowerCase(); return colIx(s.game, y.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) >= 0; });
        preview(s.game, s, rows, "lista pegada", c, { noHeader: !hasHd });
      } }], true);
    ta.focus();
  }
  function copyQs(s, c) {
    var p = P(), list = [];
    p.slides.forEach(function (x, i) { if (x.type === "question" && x.qtype === "single" && x.options.filter(function (o) { return String(o.text || "").trim(); }).length >= 2 && x.options.filter(function (o) { return o.correct; }).length === 1) { list.push({ s: x, i: i }); } });
    if (!list.length) { win("Copiar preguntas del curso", [h("p", { text: "El curso no tiene preguntas de una respuesta con al menos dos opciones con texto." })], [{ label: "Entendido", on: function () { dlg.close(); } }]); return; }
    var free = s.qs.map(function (q, i) { return !q.q.trim() && !q.o.some(function (t) { return t.trim(); }) ? i : -1; }).filter(function (i) { return i >= 0; });
    var boxes = [], fs = h("fieldset", { class: "jg-copy" }, [h("legend", { text: "Preguntas de una respuesta" })]);
    list.forEach(function (x, n) {
      var cb = h("input", { type: "checkbox", id: "jg-cp-" + n }); boxes.push(cb);
      fs.appendChild(h("label", { class: "check", for: cb.id }, [cb, " " + CS.au(String(x.s.prompt || "").slice(0, 160) || "Pregunta sin enunciado") + " (" + CS.Editor.place(x.i).toLowerCase() + ")"]));
    });
    var msg = h("p", { class: "hint", id: "jg-cp-h", text: free.length ? "Se copian en los niveles vacíos (" + free.length + " libres), en orden. Son copias: cambiar una no cambia la otra. Si una pregunta tiene menos de 4 opciones, completa las que falten; si tiene más, se quedan la correcta y las 3 primeras." : "No hay niveles vacíos: se copiarán encima de los últimos niveles. Son copias: cambiar una no cambia la otra." });
    win("Copiar preguntas del curso", [fs, msg], [{ label: "Cancelar", ghost: true, on: function () { dlg.close(); } }, { label: "Copiar", id: "jg-cp-go", on: function () {
      var pick = list.filter(function (x, n) { return boxes[n].checked; });
      if (!pick.length) { boxes[0].focus(); return; }
      CS.History.commit();
      var slots = free.length ? free : s.qs.map(function (q, i) { return i; }).slice(-pick.length);
      var done = 0;
      pick.slice(0, s.levels).forEach(function (x, n) {
        var at = slots[n] != null ? slots[n] : s.levels - pick.length + n; if (at < 0 || at >= s.levels) { return; }
        var ops = x.s.options.filter(function (o) { return String(o.text || "").trim(); }), ci = ops.findIndex(function (o) { return o.correct; });
        var keep = ops.slice(0, 4); if (ci >= 4) { keep[3] = ops[ci]; ci = 3; }
        var o = keep.map(function (z) { return CS.str(String(z.text).trim(), MAXT.o); }); while (o.length < 4) { o.push(""); }
        s.qs[at] = newQ(1, CS.str(String(x.s.prompt || "").trim(), MAXT.q), o, Math.max(0, ci), CS.str(String(x.s.fbOk || "").trim(), MAXT.e)); done++;
      });
      dlg.close(); c.touch(); CS.History.commit(); c.rerender("jg-add");
      c.announce(done === 1 ? "1 pregunta copiada." : done + " preguntas copiadas.");
    } }], true);
  }

  function ic(d) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "16"); s.setAttribute("height", "16"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); d.split("|").forEach(function (x) { var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", x); s.appendChild(p); }); return s; }
  var IC = { chev: "M6 9l6 6 6-6", chevu: "M18 15l-6-6-6 6", del: "M6 6l12 12|M18 6 6 18", up: "M12 19V5|M5 12l7-7 7 7", down: "M12 5v14|M19 12l-7 7-7-7", shield: "M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" };
  var open = {};
  J.editor = function (card, s, c) {
    var R = s.game === "rosco", p = P();
    card.classList.add("jg-card");
    var top = h("div", { class: "jg-top" }, [h("p", { class: "eyebrow", text: J.NAMES[s.game] }),
      h("span", { class: "jg-count", id: "jg-count", "aria-live": "polite", text: R ? s.items.length + (s.items.length === 1 ? " letra de " : " letras de ") + ab(p).length + " · recomendado entre 8 y 20" : s.levels + " niveles · " + s.qs.filter(function (q) { return q.q.trim(); }).length + " con pregunta" })]);
    card.appendChild(top);
    var ti = h("input", { type: "text", id: "jg-title", maxlength: String(MAXT.title) }); ti.value = s.title || "";
    ti.addEventListener("input", function () { s.title = ti.value; c.touch(); c.paint(); });
    card.appendChild(h("div", { class: "field" }, [h("label", { for: "jg-title", text: "Título" }), ti, h("p", { class: "hint", text: "Sale en el inicio del juego. La letra, los colores y el fondo son los del curso (pestaña Diseño)." })]));
    var bar = h("div", { class: "jg-bar" });
    if (R) {
      var free = ab(p).split("").filter(function (l) { return !s.items.some(function (x) { return x.l === l; }); });
      bar.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "jg-add", disabled: free.length ? null : "disabled", text: "+ Añadir letra", onclick: function () {
        CS.History.commit(); var it = newItem(free[0], false, "", ""); s.items.push(it); sortItems(s, p.lang); open[it.id] = false; c.touch(); CS.History.commit(); c.rerender("jg-d-" + it.id); c.announce("Letra " + it.l + " añadida.");
      } }));
    } else {
      bar.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "jg-add", text: "Copiar preguntas del curso", onclick: function () { copyQs(s, c); } }));
    }
    bar.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "jg-paste-btn", text: "Pegar lista", onclick: function () { pasteList(s, c); } }));
    bar.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "jg-tpl", text: "Plantilla CSV", onclick: function () { save(J.template(s.game, p.lang), J.templateName(s.game, p.lang)); c.announce("Plantilla CSV descargada."); } }));
    bar.appendChild(h("button", { type: "button", class: "btn ghost sm", id: "jg-csv", text: "Importar CSV", onclick: function () { importCSV(s, c); } }));
    card.appendChild(bar);
    if (R) { roscoTable(card, s, c); } else { concTable(card, s, c); }
    var warn = h("div", { class: "jg-warns", id: "jg-warns", "aria-live": "polite" }); card.appendChild(warn);
    J.paintWarnings(s, c);
  };
  J.paintWarnings = function (s, c) {
    var box = document.getElementById("jg-warns"); if (!box) { return; }
    box.innerHTML = "";
    J.warnings(s).slice(0, 3).forEach(function (w) {
      box.appendChild(h("div", { class: "aviso av jg-w" }, [h("span", { "aria-hidden": "true", text: "!" }), h("div", null, [h("b", { text: w.text.split(":")[0] + ":" }), document.createTextNode(w.text.slice(w.text.indexOf(":") + 1) + " "),
        h("button", { type: "button", class: "linklike", text: "Ir a la letra", onclick: function () { var f = document.getElementById("jg-a-" + w.it.id); if (f) { f.focus(); } } })])]));
    });
    var cnt = document.getElementById("jg-count");
    if (cnt && s.game === "rosco") { cnt.textContent = s.items.length + (s.items.length === 1 ? " letra de " : " letras de ") + ab(P()).length + " · recomendado entre 8 y 20"; }
  };
  function tin(id, val, max, label, on, ta) {
    var i = h(ta ? "textarea" : "input", ta ? { id: id, rows: "2", maxlength: String(max), "aria-label": label, class: "jg-in" } : { type: "text", id: id, maxlength: String(max), "aria-label": label, class: "jg-in" });
    i.value = val || ""; i.addEventListener("input", function () { on(i.value); }); return i;
  }
  function iconBtn(d, label, id, on, extra) { var b = h("button", Object.assign({ type: "button", class: "tbtn icon", id: id, "aria-label": label, title: label, onclick: on }, extra || {})); b.appendChild(ic(d)); return b; }
  function cl(t) { return h("span", { class: "jg-cl", "aria-hidden": "true", text: t }); }
  function roscoTable(card, s, c) {
    var p = P(), A = ab(p).split("");
    var tb = h("tbody");
    s.items.forEach(function (it, n) {
      var lsel = h("select", { id: "jg-l-" + it.id, class: "jg-l", "aria-label": "Letra de la fila " + (n + 1) });
      A.forEach(function (l) { if (l !== it.l && s.items.some(function (x) { return x.l === l; })) { return; } var o = h("option", { value: l, text: l }); if (l === it.l) { o.selected = true; } lsel.appendChild(o); });
      lsel.addEventListener("change", function () { if (A.indexOf(lsel.value) < 0) { return; } CS.History.commit(); it.l = lsel.value; sortItems(s, p.lang); c.touch(); CS.History.commit(); c.rerender("jg-l-" + it.id); });
      var tsel = h("select", { id: "jg-t-" + it.id, "aria-label": "Tipo de la letra " + it.l });
      [["0", "Empieza por"], ["1", "Contiene"]].forEach(function (o) { var op = h("option", { value: o[0], text: o[1] }); if ((it.c ? "1" : "0") === o[0]) { op.selected = true; } tsel.appendChild(op); });
      tsel.addEventListener("change", function () { it.c = tsel.value === "1"; c.touch(); J.paintWarnings(s, c); });
      var di = tin("jg-d-" + it.id, it.d, MAXT.d, "Definición de la letra " + it.l, function (v) { it.d = v; c.touch(); c.paint(); }, true);
      var ai = tin("jg-a-" + it.id, it.a, MAXT.a, "Respuesta de la letra " + it.l, function (v) { it.a = v; c.touch(); c.paint(); J.paintWarnings(s, c); });
      var isOpen = !!open[it.id];
      var more = iconBtn(isOpen ? IC.chevu : IC.chev, "Más opciones de la letra " + it.l + " (otras respuestas, pista e imagen)", "jg-m-" + it.id, function () { open[it.id] = !isOpen; c.rerender("jg-m-" + it.id); }, { "aria-expanded": isOpen ? "true" : "false" });
      var del = iconBtn(IC.del, "Quitar la letra " + it.l, "jg-x-" + it.id, function () { CS.History.commit(); var k = s.items.indexOf(it); s.items.splice(k, 1); c.touch(); CS.History.commit(); var nx = s.items[Math.min(k, s.items.length - 1)]; c.rerender(nx ? "jg-x-" + nx.id : "jg-add"); c.announce("Letra " + it.l + " quitada. Ctrl+Z para deshacer."); });
      var hasImg = !!(it.img && it.img.asset && CS.assets.has(it.img.asset));
      tb.appendChild(h("tr", { class: isOpen ? "on" : "" }, [h("td", null, [cl("Letra"), lsel]), h("td", null, [cl("Tipo"), tsel]), h("td", { class: "jg-wide" }, [cl("Definición"), di]), h("td", { class: "jg-wide" }, [cl("Respuesta"), ai]), h("td", { class: "jg-imgc" }, [cl("Imagen"), h("span", { class: hasImg ? "jg-hasimg" : "jg-noimg", text: hasImg ? "Sí" : "—" })]), h("td", { class: "jg-acts" }, [more, del])]));
      if (isOpen) {
        var alt = tin("jg-v-" + it.id, it.alt, MAXT.alt, null, function (v) { it.alt = v; c.touch(); });
        var hi = tin("jg-h-" + it.id, it.h, MAXT.h, null, function (v) { it.h = v; c.touch(); });
        if (it.img && it.ia && !String(it.img.alt || "").trim() && !it.img.decorative) { it.img.alt = it.ia; }
        var sl = CS.Img.slots(s).filter(function (x) { return x.owner === it; })[0];
        var pk = sl ? CS.ImagePicker.field(sl, c.pickerOpts(function () { if (it.img && it.ia && !String(it.img.alt || "").trim()) { it.img.alt = it.ia; } c.paint(); })) : null;
        tb.appendChild(h("tr", { class: "on jg-more" }, [h("td"), h("td", { colspan: "5" }, [h("div", { class: "jg-2" }, [
          h("div", { class: "field" }, [h("label", { for: alt.id }, ["Otras respuestas válidas ", h("span", { class: "hint-in", text: "separadas por comas" })]), alt]),
          h("div", { class: "field" }, [h("label", { for: hi.id }, ["Pista ", h("span", { class: "hint-in", text: "opcional: si la escribes, el alumno verá el botón «Pista»" })]), hi])]),
          pk ? h("div", { class: "jg-pick" }, [pk]) : null, it.ia && !hasImg ? h("p", { class: "hint", text: "Descripción de la imagen (del CSV): «" + it.ia + "». Se usará como texto alternativo al elegir la imagen." }) : null])]));
      }
    });
    var t = h("table", { class: "jg-tab jg-ed jg-r" }, [h("caption", { class: "visually-hidden", text: "Letras del rosco" }), h("thead", null, [h("tr", null, [h("th", { scope: "col", text: "Letra" }), h("th", { scope: "col", text: "Tipo" }), h("th", { scope: "col", text: "Definición" }), h("th", { scope: "col", text: "Respuesta" }), h("th", { scope: "col", text: "Imagen" }), h("th", { scope: "col" }, [h("span", { class: "visually-hidden", text: "Acciones" })])])]), tb]);
    card.appendChild(h("div", { class: "jg-tw" }, [t]));
    card.appendChild(h("p", { class: "hint", text: "Al corregir no cuentan las mayúsculas ni las tildes, y la ñ vale como n. Las letras van siempre en orden; «Pasar» deja la letra para el final." }));
  }
  function concTable(card, s, c) {
    var p = P(), sf = J.safeList(s), secs = p.sections || [];
    var tb = h("tbody");
    s.qs.forEach(function (q, n) {
      var isOpen = !!open[q.id];
      var lv = h("td", { class: "jg-lv" }, [cl("Nivel"), h("b", { text: String(n + 1) })]);
      if (sf.indexOf(n + 1) >= 0) { var sh = h("span", { class: "jg-shield", title: "Puntos seguros" }); sh.appendChild(ic(IC.shield)); lv.appendChild(sh); lv.appendChild(h("span", { class: "visually-hidden", text: " (puntos seguros)" })); }
      var dsel = h("select", { id: "jg-df-" + q.id, "aria-label": "Dificultad del nivel " + (n + 1) });
      [["0", "Fácil"], ["1", "Media"], ["2", "Difícil"]].forEach(function (o) { var op = h("option", { value: o[0], text: o[1] }); if (String(q.d) === o[0]) { op.selected = true; } dsel.appendChild(op); });
      dsel.addEventListener("change", function () { q.d = parseInt(dsel.value, 10) || 0; c.touch(); });
      var qi = tin("jg-q-" + q.id, q.q, MAXT.q, "Pregunta del nivel " + (n + 1), function (v) { q.q = v; c.touch(); c.paint(); }, true);
      var more = iconBtn(isOpen ? IC.chevu : IC.chev, "Respuestas y más opciones del nivel " + (n + 1), "jg-m-" + q.id, function () { open[q.id] = !isOpen; c.rerender("jg-m-" + q.id); }, { "aria-expanded": isOpen ? "true" : "false" });
      var up = iconBtn(IC.up, "Subir la pregunta del nivel " + (n + 1), "jg-up-" + q.id, function () { move(n, -1); }, n === 0 ? { disabled: "disabled" } : null);
      var dn = iconBtn(IC.down, "Bajar la pregunta del nivel " + (n + 1), "jg-dn-" + q.id, function () { move(n, 1); }, n === s.qs.length - 1 ? { disabled: "disabled" } : null);
      tb.appendChild(h("tr", { class: isOpen ? "on" : "" }, [lv, h("td", null, [cl("Dificultad"), dsel]), h("td", { class: "jg-wide" }, [cl("Pregunta"), qi]), h("td", { class: "jg-k" }, [cl("Correcta"), h("b", { text: "ABCD".charAt(q.k) })]), h("td", { class: "jg-acts" }, [up, dn, more])]));
      if (isOpen) {
        var fs = h("fieldset", { class: "jg-opts" }, [h("legend", { text: "Respuestas (marca la correcta)" })]);
        q.o.forEach(function (t, j) {
          var r = h("input", { type: "radio", name: "jg-k-" + q.id, id: "jg-k-" + q.id + "-" + j, "aria-label": "La " + "ABCD".charAt(j) + " es la correcta" }); r.checked = q.k === j;
          r.addEventListener("change", function () { if (r.checked) { q.k = j; c.touch(); var kc = tb.querySelector("#jg-kc-" + q.id); if (kc) { kc.textContent = "ABCD".charAt(j); } } });
          var oi = tin("jg-o-" + q.id + "-" + j, t, MAXT.o, "Respuesta " + "ABCD".charAt(j) + " del nivel " + (n + 1), function (v) { q.o[j] = v; c.touch(); });
          fs.appendChild(h("div", { class: "jg-opt" }, [r, h("b", { "aria-hidden": "true", text: "ABCD".charAt(j) }), oi]));
        });
        var ca = tin("jg-c-" + q.id, q.c, MAXT.c, null, function (v) { q.c = v; c.touch(); });
        var ex = tin("jg-e-" + q.id, q.e, MAXT.e, null, function (v) { q.e = v; c.touch(); });
        var rv = h("select", { id: "jg-rv-" + q.id }); rv.appendChild(h("option", { value: "", text: "Ninguno" }));
        secs.forEach(function (z, i) { var op = h("option", { value: z.id, text: "Sección " + (i + 1) + " · " + CS.au(String(z.name || "").slice(0, 60)) }); if (q.rv === z.id) { op.selected = true; } rv.appendChild(op); });
        rv.addEventListener("change", function () { if (!rv.value) { delete q.rv; } else if (secs.some(function (z) { return z.id === rv.value; })) { q.rv = rv.value; } c.touch(); });
        var sl = CS.Img.slots(s).filter(function (x) { return x.owner === q; })[0], pk = sl ? CS.ImagePicker.field(sl, c.pickerOpts(function () { c.paint(); })) : null;
        tb.appendChild(h("tr", { class: "on jg-more" }, [h("td"), h("td", { colspan: "4" }, [fs, h("div", { class: "jg-2" }, [
          h("div", { class: "field" }, [h("label", { for: ca.id }, ["Pista ", h("span", { class: "hint-in", text: s.call ? "opcional: sin texto, el comodín no sale en esta pregunta" : "(el comodín «Pista» está apagado en los ajustes)" })]), ca]),
          h("div", { class: "field" }, [h("label", { for: ex.id }, ["Explicación ", h("span", { class: "hint-in", text: "se ve tras responder" })]), ex]),
          h("div", { class: "field" }, [h("label", { for: rv.id, text: "Enlace para repasar" }), rv, secs.length ? null : h("p", { class: "hint", text: "Sin secciones en el curso: crea secciones para enlazarlas." })])]),
          pk ? h("div", { class: "jg-pick" }, [pk]) : null])]));
      }
    });
    function move(n, d) { var m = n + d; if (m < 0 || m >= s.qs.length) { return; } CS.History.commit(); var t = s.qs[n]; s.qs[n] = s.qs[m]; s.qs[m] = t; c.touch(); CS.History.commit(); c.rerender((d < 0 ? "jg-up-" : "jg-dn-") + t.id); c.announce("Pregunta movida al nivel " + (m + 1) + "."); }
    var t = h("table", { class: "jg-tab jg-ed" }, [h("caption", { class: "visually-hidden", text: "Preguntas del concurso, de la más fácil a la más difícil" }), h("thead", null, [h("tr", null, [h("th", { scope: "col", text: "Nivel" }), h("th", { scope: "col", text: "Dificultad" }), h("th", { scope: "col", text: "Pregunta" }), h("th", { scope: "col", text: "Correcta" }), h("th", { scope: "col" }, [h("span", { class: "visually-hidden", text: "Acciones" })])])]), tb]);
    [].forEach.call(t.querySelectorAll(".jg-k b"), function (b, i) { b.id = "jg-kc-" + s.qs[i].id; });
    card.appendChild(h("div", { class: "jg-tw" }, [t]));
    card.appendChild(h("p", { class: "hint", text: "«Copiar preguntas del curso» trae copias de preguntas de una respuesta ya hechas: cambiar una no cambia la otra. Ordena las preguntas de la más fácil a la más difícil con ↑ ↓." }));
  }

  function seg(name, legend, opts, val, on, disabled) {
    var fs = h("fieldset", { class: "xseg" }, [h("legend", { text: legend })]), row = h("div", { class: "xseg-row" });
    opts.forEach(function (o) {
      var id = name + "-" + o[0], r = h("input", { type: "radio", name: name, id: id, value: o[0], disabled: disabled ? "disabled" : null }); r.checked = o[0] === val;
      r.addEventListener("change", function () { if (r.checked) { on(o[0]); } });
      row.appendChild(h("label", { class: "xseg-opt", for: id }, [r, h("span", { text: o[1] })]));
    });
    fs.appendChild(row); return fs;
  }
  function chk(id, label, val, on, hint, disabled) {
    var c = h("input", { type: "checkbox", id: id, disabled: disabled ? "disabled" : null, "aria-describedby": hint ? id + "-h" : null }); c.checked = !!val;
    c.addEventListener("change", function () { on(c.checked); });
    return h("div", { class: "jg-chk" }, [h("label", { class: "check", for: id }, [c, " " + label]), hint ? h("p", { class: "hint", id: id + "-h", text: hint }) : null]);
  }
  J.props = function (body, s, c) {
    var R = s.game === "rosco", kids = [], again = function (fid) { c.touch(); c.reprops(fid); };
    kids.push(c.nameField(s, "p-name"));
    if (R) {
      var tr = h("select", { id: "jg-tries" }); [1, 2, 3].forEach(function (n) { var o = h("option", { value: String(n), text: String(n) }); if (s.tries === n) { o.selected = true; } tr.appendChild(o); });
      tr.addEventListener("change", function () { s.tries = Math.max(1, Math.min(3, parseInt(tr.value, 10) || 2)); c.touch(); });
      kids.push(h("div", { class: "field" }, [h("label", { for: "jg-tries", text: "Intentos por letra" }), tr]));
      kids.push(chk("jg-typo", "Aceptar una errata", s.typo, function (v) { s.typo = v; c.touch(); }, "En palabras de 6 letras o más: una letra de más, de menos o cambiada. Nunca cuentan mayúsculas ni tildes, y la ñ vale como n."));
    } else {
      kids.push(seg("jg-lv", "Niveles", J.LEVELS.map(function (n) { return [String(n), String(n)]; }), String(s.levels), function (v) { setLevels(s, parseInt(v, 10), c); }));
      var sfs = h("select", { id: "jg-safe" }); J.SAFE[s.levels].forEach(function (v) { var o = h("option", { value: v, text: v ? v.split(",").join(v.split(",").length > 2 ? ", " : " y ").replace(/, (\d+)$/, " y $1") : "Ninguna" }); if (s.safe === v) { o.selected = true; } sfs.appendChild(o); });
      sfs.addEventListener("change", function () { if (J.SAFE[s.levels].indexOf(sfs.value) >= 0) { s.safe = sfs.value; again("jg-safe"); c.rerender(null, true); } });
      kids.push(h("div", { class: "field" }, [h("label", { for: "jg-safe", text: "Niveles con puntos seguros" }), sfs]));
      var ll = h("fieldset", { class: "jg-ll" }, [h("legend", { text: "Comodines" })]);
      ll.appendChild(chk("jg-l50", "Quitar dos", s.l50, function (v) { s.l50 = v; c.touch(); }));
      var noCall = s.qs.filter(function (q) { return !String(q.c || "").trim(); }).length;
      ll.appendChild(chk("jg-call", "Pista", s.call, function (v) { s.call = v; c.touch(); c.rerender(null, true); c.reprops("jg-call"); }, s.call && noCall ? (noCall === s.levels ? "Ningún nivel tiene el texto de la pista: el comodín no saldrá. Escríbelo en «▾» de cada nivel." : noCall === 1 ? "1 nivel no tiene el texto de la pista: en él no sale este comodín." : noCall + " niveles no tienen el texto de la pista: en ellos no sale este comodín.") : null));
      ll.appendChild(chk("jg-aud", "Público (votos simulados)", s.aud, function (v) { s.aud = v; c.touch(); }));
      kids.push(ll);
      var cnt = s.grade === "count";
      kids.push(seg("jg-of", "Al fallar", [["continue", "Sigue jugando"], ["end", "Se acaba"]], cnt ? "continue" : s.onFail, function (v) { s.onFail = v === "end" ? "end" : "continue"; c.touch(); }, cnt));
      kids.push(chk("jg-quit", "Se puede plantar", cnt ? false : s.quit, function (v) { s.quit = v; c.touch(); }, null, cnt));
    }
    kids.push(seg("jg-grade", "Nota del juego", [["practice", "Práctica"], ["count", "Cuenta para la nota"]], s.grade, function (v) { s.grade = v === "count" ? "count" : "practice"; again("jg-grade-" + s.grade); }));
    if (s.br != null) { kids.push(h("p", { class: "hint", text: "Dentro de una respuesta de una decisión, el juego es siempre de práctica." })); }
    if (s.grade === "count") {
      var pc = h("input", { type: "number", id: "jg-pct", min: "1", max: "100", step: "1", class: "x-num", "aria-describedby": "jg-pct-h" }); pc.value = String(s.pct);
      pc.addEventListener("change", function () { var v = parseInt(pc.value, 10); s.pct = isFinite(v) ? Math.max(1, Math.min(100, v)) : 70; pc.value = String(s.pct); c.touch(); });
      kids.push(h("div", { class: "field" }, [h("label", { for: "jg-pct", text: "Acertado si llega al (%)" }), pc,
        h("p", { class: "hint", id: "jg-pct-h", text: "Con cuestionario final, el juego cuenta como una pregunta más, acertada si el alumno llega a este %. Sin cuestionario, la nota es aciertos/total. Los puntos nunca van al LMS." + (R ? "" : " Si cuenta: siempre «Sigue jugando» y sin «Me planto».") })]));
    } else { kids.push(h("p", { class: "hint", text: "Práctica: no envía nada al LMS; cuenta como diapositiva vista." })); }
    kids.push(h("button", { type: "button", class: "btn ghost sm jg-try", id: "jg-try", text: "Probar como alumno", onclick: function () { CS.App.preview("one"); } }));
    if (R) { kids.push(miniRing(s)); }
    body.appendChild(h("section", { class: "psec jg-props" }, [h("h3", { text: "Ajustes del juego" })].concat(kids)));
  };
  function setLevels(s, n, c) {
    if (J.LEVELS.indexOf(n) < 0 || n === s.levels) { return; }
    var lost = s.qs.slice(n).filter(function (q) { return q.q.trim() || q.o.some(function (t) { return t.trim(); }); }).length;
    var go = function () {
      CS.History.commit();
      s.qs = s.qs.slice(0, n); while (s.qs.length < n) { s.qs.push(newQ()); }
      s.levels = n; s.safe = J.SAFE[n][0]; c.touch(); CS.History.commit(); c.rerender(null, true); c.reprops("jg-lv-" + n);
    };
    if (!lost) { go(); return; }
    CS.App.message("¿Pasar a " + n + " niveles?", "Se quitarán " + (lost === 1 ? "la pregunta del último nivel" : "las preguntas de los " + lost + " últimos niveles") + ". Puedes deshacerlo con Ctrl+Z.", [{ label: "Cancelar", ghost: true, on: function () { c.reprops("jg-lv-" + s.levels); } }, { label: "Pasar a " + n, on: go }]);
  }
  function miniRing(s) {
    var A = ab(P()).split(""), has = {}, box = h("div", { class: "jg-mini", "aria-hidden": "true" });
    s.items.forEach(function (x) { has[x.l] = 1; });
    var first = s.items[0] ? s.items[0].l : "";
    A.forEach(function (l, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / A.length, d = h("span", { class: "jg-mz" + (has[l] ? l === first ? " act" : "" : " no"), text: l }); d.style.left = (50 + 44 * Math.cos(a)).toFixed(1) + "%"; d.style.top = (50 + 44 * Math.sin(a)).toFixed(1) + "%"; box.appendChild(d); });
    box.appendChild(h("b", { class: "jg-mc", text: first }));
    return box;
  }
  J.KINDS.push("desliza"); J.NAMES.desliza = "Desliza";
  var DZ_PAL = [["#DCE7DA", "Salvia"], ["#F1E3D3", "Arena"], ["#DCE6EE", "Cielo"], ["#E6E0EE", "Lavanda"], ["#F2DFE0", "Rosa"], ["#F2ECCF", "Trigo"]];
  var DZ_DARK = { "#DCE7DA": "#C5D8C1", "#F1E3D3": "#E8CFB4", "#DCE6EE": "#C3D5E3", "#E6E0EE": "#D3C9E2", "#F2DFE0": "#E8C7C9", "#F2ECCF": "#E6DBA9" };
  var DZ_TPL = { tf: { es: ["Verdadero", "Falso"], en: ["True", "False"], pt: ["Verdadeiro", "Falso"], fr: ["Vrai", "Faux"] }, yn: { es: ["Sí", "No"], en: ["Yes", "No"], pt: ["Sim", "Não"], fr: ["Oui", "Non"] } };
  var DZ_MAX = 20, DZ_MIN = 4, DZ_T = 300, DZ_S = 24;
  var DZ_DEF = {
    es: ["Pausas activas", [["Cada hora, cinco minutos de pie.", 0], ["Con un café no hace falta levantarse.", 1], ["Estirarse en la silla ya cuenta.", 0], ["Si no duele, la postura es buena.", 1],
      ["La pantalla, a la altura de los ojos.", 0], ["Mirar lejos descansa la vista.", 0], ["Sentarse en el borde es mejor.", 1], ["Las pausas bajan el rendimiento.", 1]]],
    en: ["Active breaks", [["Five minutes on your feet every hour.", 0], ["With a coffee, there is no need to get up.", 1], ["Stretching in your chair counts.", 0], ["If it does not hurt, your posture is fine.", 1],
      ["The screen at eye level.", 0], ["Looking into the distance rests your eyes.", 0], ["Sitting on the edge of the seat is better.", 1], ["Breaks lower your performance.", 1]]],
    pt: ["Pausas ativas", [["A cada hora, cinco minutos em pé.", 0], ["Com um café, não é preciso levantar.", 1], ["Alongar-se na cadeira já conta.", 0], ["Se não dói, a postura está boa.", 1],
      ["A tela na altura dos olhos.", 0], ["Olhar para longe descansa a vista.", 0], ["Sentar na beirada da cadeira é melhor.", 1], ["As pausas diminuem o rendimento.", 1]]],
    fr: ["Pauses actives", [["Toutes les heures, cinq minutes debout.", 0], ["Avec un café, pas besoin de se lever.", 1], ["S’étirer sur sa chaise, ça compte.", 0], ["Si ça ne fait pas mal, la posture est bonne.", 1],
      ["L’écran à hauteur des yeux.", 0], ["Regarder au loin repose les yeux.", 0], ["S’asseoir au bord de la chaise, c’est mieux.", 1], ["Les pauses font baisser le rendement.", 1]]]
  };
  function dzLang(p) { var L = lk(p && p.lang); return DZ_DEF[L] ? L : "es"; }
  function dzCard(t, s) { return { id: CS.uid("o"), t: t || "", s: s === 1 ? 1 : 0 }; }
  J.newCard = dzCard;
  function dzIs(s) { return !!(s && s.type === "game" && s.game === "desliza"); }
  function dzMake(lang) {
    var L = DZ_DEF[lk(lang)] ? lk(lang) : "es", d = DZ_DEF[L], nm = DZ_TPL.tf[L];
    var s = { id: CS.uid("s"), type: "game", game: "desliza", title: d[0], bg: "theme", grade: "practice", pct: 70, shuffle: true, tpl: "tf",
      sides: [{ n: nm[0], c: DZ_PAL[0][0] }, { n: nm[1], c: DZ_PAL[1][0] }], cards: d[1].map(function (x) { return dzCard(x[0], x[1]); }) };
    s.ej = J.sig(s);
    return s;
  }
  var make0 = J.make; J.make = function (kind, lang) { return kind === "desliza" ? dzMake(lang) : make0(kind, lang); };
  var sig0 = J.sig;
  J.sig = function (s) {
    if (!dzIs(s)) { return sig0(s); }
    var t = [s.title].concat((s.sides || []).map(function (x) { return x.n + x.c; }), (s.cards || []).map(function (x) { return x.t + "|" + x.s + (x.img && x.img.asset ? "i" : ""); })).join("\u0001"), hh = 5381;
    for (var i = 0; i < t.length; i++) { hh = ((hh << 5) + hh + t.charCodeAt(i)) >>> 0; }
    return "g" + hh.toString(36);
  };
  var clean0 = J.clean;
  J.clean = function (s, pq, lang) {
    if (!s || typeof s !== "object" || s.game !== "desliza") { return clean0(s, pq, lang); }
    var L = DZ_DEF[lk(lang)] ? lk(lang) : "es", g = { id: CS.uid("s"), type: "game", game: "desliza", title: cut(s.title, MAXT.title), bg: "theme", grade: s.grade === "count" ? "count" : "practice",
      pct: Math.round(CS.num(s.pct, 1, 100, 70)), shuffle: s.shuffle !== false, tpl: ["tf", "yn", "custom"].indexOf(s.tpl) >= 0 ? s.tpl : "custom" };
    var sd = Array.isArray(s.sides) ? s.sides : [];
    g.sides = [0, 1].map(function (i) { var x = sd[i] && typeof sd[i] === "object" ? sd[i] : {}; return { n: cut(x.n, DZ_S) || DZ_TPL.tf[L][i], c: DZ_DARK[x.c] ? x.c : DZ_PAL[i][0] }; });
    g.cards = (Array.isArray(s.cards) ? s.cards : []).filter(function (x) { return x && typeof x === "object"; }).slice(0, DZ_MAX).map(function (x) {
      var c = dzCard(cut(x.t, DZ_T), x.s === 1 ? 1 : 0), r = CS.Img.clean(x.img, pq); if (r) { c.img = r; } return c;
    });
    if (typeof s.ej === "string" && /^g[a-z0-9]{1,12}$/.test(s.ej)) { g.ej = s.ej; }
    if (typeof s.name === "string") { g.name = cut(s.name, 300); }
    return g;
  };
  var issues0 = J.issues;
  J.issues = function (s) {
    if (!dzIs(s)) { return issues0(s); }
    var out = [];
    if (!s.cards.length) { out.push("Añade al menos una tarjeta."); }
    if (!String(s.sides[0].n || "").trim()) { out.push("Falta el nombre del lado izquierdo."); }
    if (!String(s.sides[1].n || "").trim()) { out.push("Falta el nombre del lado derecho."); }
    s.cards.forEach(function (c, i) { if (!c.t.trim()) { out.push("A la tarjeta " + (i + 1) + " le falta la frase."); } });
    return out;
  };
  var warnings0 = J.warnings; J.warnings = function (s) { return dzIs(s) ? [] : warnings0(s); };
  function dzWarns(s) {
    var w = [];
    if (s.cards.length && s.cards.length < DZ_MIN) { w.push("Con menos de 4 tarjetas el juego se queda corto: se recomiendan entre 4 y 20."); }
    if (s.cards.length > 1 && s.cards.every(function (c) { return c.s === s.cards[0].s; })) { w.push("Todas las tarjetas van al mismo lado: el alumno lo adivina enseguida."); }
    if (s.sides[0].n.trim() && s.sides[0].n.trim().toLowerCase() === s.sides[1].n.trim().toLowerCase()) { w.push("Los dos lados se llaman igual: el alumno no podrá distinguirlos."); }
    return w;
  }
  var engine0 = J.forEngine;
  J.forEngine = function (s, p, F) {
    if (!dzIs(s)) { return engine0(s, p, F); }
    var o = { type: "game", g: "d", title: String(s.title || "").trim(), bg: "d", sn: s.sides.map(function (x) { return String(x.n || "").trim(); }), sc: s.sides.map(function (x) { return x.c; }) };
    if (s.grade === "count" && s.br == null) { o.gr = 1; o.gp = Math.round(CS.num(s.pct, 1, 100, 70)); }
    if (s.shuffle) { o.sh = 1; }
    o.it = s.cards.map(function (c) { var x = { t: c.t.trim(), s: c.s === 1 ? 1 : 0 }; var r = CS.Img.forEngine(c.img, F.img); if (r) { x.img = r; } return x; });
    return o;
  };
  var text0 = J.text;
  J.text = function (s) {
    if (!dzIs(s)) { return text0(s); }
    return [s.title, s.sides[0].n + " / " + s.sides[1].n].concat(s.cards.map(function (c, i) { return (i + 1) + ". " + c.t + " (" + s.sides[c.s].n + ")"; })).join("\n");
  };
  var draw0 = J.draw;
  J.draw = function (ctx, s, o) {
    if (!dzIs(s)) { draw0(ctx, s, o); return; }
    var W = o.W, H = o.H, fs = o.fs, font = function (w, px) { return w + " " + fs(px) + "px " + CS.fontStack("Manrope"); };
    ctx.fillStyle = s.sides[0].c; ctx.fillRect(0, 0, W / 2, H); ctx.fillStyle = s.sides[1].c; ctx.fillRect(W / 2, 0, W / 2, H);
    function rr(x, y, w, hh, r, fill, stroke) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
    var cw = W * 0.3, ch = H * 0.62, cx = (W - cw) / 2, cy = (H - ch) / 2 + H * 0.03;
    rr(W / 2 - fs(40), cy - fs(26), fs(80), fs(30), fs(8), "#191919");
    ctx.fillStyle = "#ffffff"; ctx.font = font("700", 13); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("1 / " + s.cards.length, W / 2, cy - fs(12));
    rr(cx, cy, cw, ch, fs(20), "#ffffff");
    ctx.fillStyle = "#191919"; ctx.font = font("700", 22); ctx.textBaseline = "top";
    var lines = (o.wrap(ctx, (s.cards[0] && s.cards[0].t) || s.title || "…", cw - fs(36)) || []).slice(0, 5), lh = fs(29), y0 = cy + ch / 2 - lines.length * lh / 2;
    lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y0 + i * lh); });
    [0, 1].forEach(function (i) {
      ctx.font = font("600", 17); var nm = String(s.sides[i].n || ""), tw = ctx.measureText(nm).width, bw = tw + fs(70), bh = fs(50), bx = i ? W * 0.84 - bw / 2 : W * 0.16 - bw / 2, by = H / 2 - bh / 2 + H * 0.03;
      rr(bx, by, bw, bh, bh / 2, "#ffffff", "#c9cbc4");
      ctx.beginPath(); ctx.arc(i ? bx + bw - bh / 2 : bx + bh / 2, by + bh / 2, bh * 0.36, 0, Math.PI * 2); ctx.fillStyle = "#EEF2C9"; ctx.fill();
      ctx.fillStyle = "#191919"; ctx.textBaseline = "middle"; ctx.fillText(i ? "→" : "←", i ? bx + bw - bh / 2 : bx + bh / 2, by + bh / 2);
      ctx.fillText(nm, i ? bx + (bw - bh) / 2 + fs(6) : bx + bh + (bw - bh) / 2 - fs(6), by + bh / 2);
    });
    ctx.textAlign = "left"; ctx.textBaseline = "top";
  };

  var dzSel = {}, dzTab = "cards", dzOpen = {}, dzUrls = {};
  function dzUrl(ref) {
    var a = ref && ref.asset, as = a && CS.assets.get(a);
    if (!as) { return null; }
    if (!dzUrls[a] || dzUrls[a].b !== as.blob) { if (dzUrls[a]) { URL.revokeObjectURL(dzUrls[a].u); } dzUrls[a] = { b: as.blob, u: URL.createObjectURL(as.blob) }; }
    return dzUrls[a].u;
  }
  function dzCur(s) { var i = s.cards.findIndex(function (c) { return c.id === dzSel[s.id]; }); return i < 0 ? 0 : i; }
  function dzArr(d) { return ic(d === "l" ? "M19 12H5|M11 6l-6 6 6 6" : "M5 12h14|M13 6l6 6-6 6"); }
  function dzPill(s, i) {
    var b = h("span", { class: "dzp-b" + (i ? " r" : "") }), ci = h("span", { class: "dzp-ci" }); ci.appendChild(dzArr(i ? "r" : "l"));
    var nm = h("span", { class: "dzp-nm", text: s.sides[i].n || "…" });
    if (i) { b.appendChild(nm); b.appendChild(ci); } else { b.appendChild(ci); b.appendChild(nm); }
    return h("div", { class: "dzp-s" }, [b]);
  }
  function dzPreview(s) {
    var i = dzCur(s), c = s.cards[i], box = h("div", { class: "dzp", id: "dsl-prev", role: "img", "aria-label": "Vista previa: tarjeta " + (s.cards.length ? i + 1 : 0) + " de " + s.cards.length + (c ? ". " + (c.t || "") + ". Lado correcto: " + (s.sides[c.s].n || "") : "") });
    box.style.setProperty("--dzl", s.sides[0].c); box.style.setProperty("--dzr", s.sides[1].c);
    var card = h("div", { class: "dzp-c" + (c && CS.Img.has(c.img) ? " pic" : "") }, [h("span", { class: "dzp-tb", text: (s.cards.length ? i + 1 : 0) + " / " + s.cards.length })]);
    if (c && CS.Img.has(c.img)) { var u = dzUrl(c.img); if (u) { var im = h("img", { class: "dzp-im", alt: "", src: u }); im.style.objectFit = c.img.fit === "contain" ? "contain" : "cover"; im.style.objectPosition = Math.round((c.img.focus ? c.img.focus.x : 0.5) * 100) + "% " + Math.round((c.img.focus ? c.img.focus.y : 0.5) * 100) + "%"; card.appendChild(im); } }
    card.appendChild(h("p", { class: "dzp-q", id: "dsl-prev-q", text: c ? c.t || "…" : "Añade una tarjeta en el panel." }));
    box.appendChild(dzPill(s, 0)); box.appendChild(h("div", { class: "dzp-m" }, [card])); box.appendChild(dzPill(s, 1));
    return box;
  }
  function dzRepaint(s) { var old = document.getElementById("dsl-prev"); if (old) { old.parentNode.replaceChild(dzPreview(s), old); } }
  var editor0 = J.editor;
  J.editor = function (card, s, c) {
    if (!dzIs(s)) { editor0(card, s, c); return; }
    card.classList.add("jg-card", "dsl-ed");
    card.appendChild(h("div", { class: "jg-top" }, [h("p", { class: "eyebrow", text: J.NAMES.desliza }), h("span", { class: "jg-count", text: s.cards.length + (s.cards.length === 1 ? " tarjeta" : " tarjetas") + " · entre 4 y 20" })]));
    card.appendChild(dzPreview(s));
    card.appendChild(h("p", { class: "hint dsl-cap", text: "Vista previa de la tarjeta elegida en el panel. Las tarjetas, los lados y los ajustes se cambian en «Editar opciones»." }));
  };

  var props0 = J.props;
  J.props = function (body, s, c) {
    if (!dzIs(s)) { props0(body, s, c); return; }
    var p = P(), L = dzLang(p);
    var again = function (fid) { c.touch(); c.reprops(fid); c.paint(); };
    var tabs = [["cards", "Tarjetas"], ["set", "Ajustes del juego"]];
    var tl = h("div", { class: "dsl-tabs", role: "tablist", "aria-label": "Opciones de Desliza" });
    tabs.forEach(function (t, i) {
      var b = h("button", { type: "button", role: "tab", id: "dsl-tab-" + t[0], "aria-selected": dzTab === t[0] ? "true" : "false", "aria-controls": "dsl-panel", tabindex: dzTab === t[0] ? "0" : "-1", text: t[1] });
      b.addEventListener("click", function () { dzTab = t[0]; c.reprops("dsl-tab-" + t[0]); });
      b.addEventListener("keydown", function (ev) { var d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (!d) { return; } ev.preventDefault(); dzTab = tabs[(i + d + 2) % 2][0]; c.reprops("dsl-tab-" + dzTab); });
      tl.appendChild(b);
    });
    var pn = h("div", { class: "dsl-panel", id: "dsl-panel", role: "tabpanel", "aria-labelledby": "dsl-tab-" + dzTab });
    if (dzTab === "set") { dzSettings(pn, s, c, again); } else { dzCards(pn, s, c, L, again); }
    body.appendChild(h("section", { class: "psec jg-props dsl-props" }, [h("h3", { text: "Desliza" }), tl, pn]));
  };
  function dzSettings(pn, s, c, again) {
    var ti = h("input", { type: "text", id: "dsl-title", maxlength: String(MAXT.title) }); ti.value = s.title || "";
    ti.addEventListener("input", function () { s.title = ti.value; c.touch(); c.paint(); });
    pn.appendChild(h("div", { class: "field" }, [h("label", { for: "dsl-title", text: "Título del juego" }), ti, h("p", { class: "hint", text: "Sale en la tarjeta de inicio, con «Empezar»." })]));
    pn.appendChild(c.nameField(s, "p-name"));
    pn.appendChild(h("p", { class: "flabel dsl-lb", text: "Orden" }));
    pn.appendChild(chk("dsl-shuffle", "Barajar las tarjetas", s.shuffle, function (v) { s.shuffle = v; c.touch(); }, "Cada vez que se juega, en otro orden."));
    pn.appendChild(seg("jg-grade", "Nota del juego", [["practice", "Práctica"], ["count", "Cuenta para la nota"]], s.grade, function (v) { s.grade = v === "count" ? "count" : "practice"; again("jg-grade-" + s.grade); }));
    if (s.br != null) { pn.appendChild(h("p", { class: "hint", text: "Dentro de una respuesta de una decisión, el juego es siempre de práctica." })); }
    if (s.grade === "count") {
      var pc = h("input", { type: "number", id: "jg-pct", min: "1", max: "100", step: "1", class: "x-num", "aria-describedby": "jg-pct-h" }); pc.value = String(s.pct);
      pc.addEventListener("change", function () { var v = parseInt(pc.value, 10); s.pct = isFinite(v) ? Math.max(1, Math.min(100, v)) : 70; pc.value = String(s.pct); c.touch(); });
      pn.appendChild(h("div", { class: "field" }, [h("label", { for: "jg-pct", text: "Acertado si llega al (%)" }), pc,
        h("p", { class: "hint", id: "jg-pct-h", text: "Con cuestionario final, el juego cuenta como una pregunta más, acertada si el alumno llega a este %. Sin cuestionario, la nota es aciertos/total. La nota se fija la primera vez: volver a jugar es práctica." })]));
    } else { pn.appendChild(h("p", { class: "hint", text: "Práctica: no envía nada al LMS; cuenta como diapositiva vista." })); }
    var tryB = h("button", { type: "button", class: "btn ghost sm jg-try dsl-try", id: "jg-try", onclick: function () { CS.App.preview("one"); } }, [ic("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z|M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"), h("span", { text: "Vista previa" })]);
    pn.appendChild(tryB);
    var mini = h("div", { class: "dsl-mini", "aria-hidden": "true" }, [h("span"), h("span", { class: "c" }), h("span")]);
    mini.style.setProperty("--dzl", s.sides[0].c); mini.style.setProperty("--dzr", s.sides[1].c);
    pn.appendChild(mini);
  }
  function dzCards(pn, s, c, L, again) {
    pn.appendChild(seg("dsl-tpl", "Plantilla", [["tf", "Verdadero / Falso"], ["yn", "Sí / No"], ["custom", "A tu gusto"]], s.tpl, function (v) {
      CS.History.commit(); s.tpl = v; if (DZ_TPL[v]) { s.sides[0].n = DZ_TPL[v][L][0]; s.sides[1].n = DZ_TPL[v][L][1]; } c.touch(); CS.History.commit(); c.rerender(); again("dsl-tpl-" + v);
    }));
    var sides = h("div", { class: "dsl-sides" });
    [0, 1].forEach(function (i) {
      var x = s.sides[i], lab = i ? "Lado derecho" : "Lado izquierdo";
      var ni = h("input", { type: "text", id: "dsl-sn-" + i, maxlength: String(DZ_S), "aria-describedby": "dsl-sides-h" }); ni.value = x.n;
      ni.addEventListener("input", function () { x.n = ni.value; if (s.tpl !== "custom") { s.tpl = "custom"; var r = document.getElementById("dsl-tpl-custom"); if (r) { r.checked = true; } } c.touch(); dzRepaint(s); c.paint(); });
      var cs = h("select", { id: "dsl-sc-" + i, class: "dsl-col", "aria-label": "Color del " + lab.toLowerCase() });
      DZ_PAL.forEach(function (o) { var op = h("option", { value: o[0], text: o[1] }); if (x.c === o[0]) { op.selected = true; } cs.appendChild(op); });
      var sw = h("span", { class: "dsl-sw", "aria-hidden": "true" }); sw.style.background = x.c;
      cs.addEventListener("change", function () { if (!DZ_DARK[cs.value]) { return; } x.c = cs.value; sw.style.background = x.c; c.touch(); dzRepaint(s); c.paint(); });
      var lb = h("label", { for: "dsl-sn-" + i, class: "dsl-sl" }); if (i) { lb.appendChild(document.createTextNode(lab + " ")); lb.appendChild(dzArr("r")); } else { lb.appendChild(dzArr("l")); lb.appendChild(document.createTextNode(" " + lab)); }
      sides.appendChild(h("div", { class: "dsl-side" }, [lb, ni, h("div", { class: "dsl-cr" }, [sw, cs])]));
    });
    pn.appendChild(sides);
    pn.appendChild(h("p", { class: "hint", id: "dsl-sides-h", text: "Nombres cortos (hasta 24 caracteres). Los tonos tienen el contraste comprobado con el texto." }));
    pn.appendChild(h("div", { class: "dsl-lh" }, [h("p", { class: "flabel", id: "dsl-cards-h", text: "Tarjetas · " + s.cards.length }), h("span", { class: "hint", text: "entre 4 y 20" })]));
    var ul = h("ul", { class: "dsl-cl", "aria-labelledby": "dsl-cards-h" });
    s.cards.forEach(function (cd, n) {
      var on = !!dzOpen[cd.id], side = s.sides[cd.s], hasImg = CS.Img.has(cd.img);
      var tag = h("span", { class: "dsl-tag s" + cd.s }); if (cd.s) { tag.appendChild(document.createTextNode(side.n)); tag.appendChild(dzArr("r")); } else { tag.appendChild(dzArr("l")); tag.appendChild(document.createTextNode(side.n)); }
      var hd = h("button", { type: "button", class: "dsl-rb", id: "dsl-rb-" + cd.id, "aria-expanded": on ? "true" : "false", "aria-label": "Tarjeta " + (n + 1) + ": " + (cd.t || "sin frase") + ". Lado correcto: " + side.n + (hasImg ? ". Con imagen" : "") + ". Alt+↑ / Alt+↓ la mueven" },
        [h("span", { class: "dsl-th", "aria-hidden": "true" }, [hasImg ? ic("M3 5h18v14H3z|M21 16l-5-5-8 8") : document.createTextNode("Aa")]), h("span", { class: "dsl-tx", "aria-hidden": "true", text: cd.t || "…" }), tag]);
      tag.setAttribute("aria-hidden", "true");
      hd.addEventListener("click", function () { dzOpen[cd.id] = !on; dzSel[s.id] = cd.id; c.reprops("dsl-rb-" + cd.id); dzRepaint(s); });
      hd.addEventListener("keydown", function (ev) { if (ev.altKey && (ev.key === "ArrowUp" || ev.key === "ArrowDown")) { ev.preventDefault(); dzMove(s, n, ev.key === "ArrowUp" ? -1 : 1, c, "dsl-rb-"); } });
      var li = h("li", { class: "dsl-crow" + (on ? " open" : "") }, [hd]);
      if (on) {
        var up = iconBtn(IC.up, "Subir la tarjeta " + (n + 1), "dsl-up-" + cd.id, function () { dzMove(s, n, -1, c, "dsl-up-"); }, n === 0 ? { disabled: "disabled" } : null);
        var dn = iconBtn(IC.down, "Bajar la tarjeta " + (n + 1), "dsl-dn-" + cd.id, function () { dzMove(s, n, 1, c, "dsl-dn-"); }, n === s.cards.length - 1 ? { disabled: "disabled" } : null);
        var del = iconBtn(IC.del, "Quitar la tarjeta " + (n + 1), "dsl-x-" + cd.id, function () {
          CS.History.commit(); s.cards.splice(n, 1); delete dzOpen[cd.id]; c.touch(); CS.History.commit(); var nx = s.cards[Math.min(n, s.cards.length - 1)];
          if (nx) { dzSel[s.id] = nx.id; } c.reprops(nx ? "dsl-rb-" + nx.id : "dsl-add"); c.rerender(); c.paint(); c.announce("Tarjeta " + (n + 1) + " quitada. Ctrl+Z para deshacer.");
        });
        var ta = h("textarea", { id: "dsl-t-" + cd.id, rows: "2", maxlength: String(DZ_T), class: "jg-in" }); ta.value = cd.t;
        ta.addEventListener("input", function () { cd.t = ta.value; c.touch(); var q = document.getElementById("dsl-prev-q"); if (q && dzCur(s) === n) { q.textContent = cd.t || "…"; } var tx = hd.querySelector(".dsl-tx"); if (tx) { tx.textContent = cd.t || "…"; } c.paint(); });
        var sl = CS.Img.slots(s).filter(function (x) { return x.owner === cd; })[0];
        var pk = sl && CS.ImagePicker ? CS.ImagePicker.field(sl, c.pickerOpts(function () { c.reprops(); dzRepaint(s); c.paint(); })) : null;
        var sd = h("fieldset", { class: "xseg dsl-side-seg" }, [h("legend", { text: "Lado correcto" })]), row = h("div", { class: "xseg-row" });
        [0, 1].forEach(function (k) {
          var id = "dsl-s-" + cd.id + "-" + k, r = h("input", { type: "radio", name: "dsl-s-" + cd.id, id: id, value: String(k) }); r.checked = cd.s === k;
          r.addEventListener("change", function () { if (!r.checked) { return; } CS.History.commit(); cd.s = k; c.touch(); CS.History.commit(); dzRepaint(s); c.paint(); c.reprops(id); });
          var sp = h("span"); if (k) { sp.appendChild(document.createTextNode(s.sides[1].n + " ")); sp.appendChild(dzArr("r")); } else { sp.appendChild(dzArr("l")); sp.appendChild(document.createTextNode(" " + s.sides[0].n)); }
          row.appendChild(h("label", { class: "xseg-opt", for: id }, [r, sp]));
        });
        sd.appendChild(row);
        li.appendChild(h("div", { class: "dsl-more" }, [
          h("div", { class: "dsl-mh" }, [h("b", { text: "Tarjeta " + (n + 1) }), h("span", { class: "dsl-sp" }), up, dn, del]),
          h("div", { class: "field" }, [h("label", { for: ta.id, text: "Frase" }), ta]),
          h("div", { class: "field dsl-img" }, [h("p", { class: "flabel", text: "Imagen (opcional)" }), pk || h("p", { class: "hint", text: "o solo texto" })]),
          sd]));
      }
      ul.appendChild(li);
    });
    pn.appendChild(ul);
    pn.appendChild(h("div", { class: "jg-bar dsl-bar" }, [
      h("button", { type: "button", class: "btn ghost sm", id: "dsl-add", disabled: s.cards.length >= DZ_MAX ? "disabled" : null, text: "+ Añadir tarjeta", onclick: function () {
        if (s.cards.length >= DZ_MAX) { return; }
        CS.History.commit(); var nc = dzCard("", s.cards.length ? 1 - s.cards[s.cards.length - 1].s : 0); s.cards.push(nc); dzOpen[nc.id] = true; dzSel[s.id] = nc.id; c.touch(); CS.History.commit();
        c.reprops("dsl-t-" + nc.id); c.rerender(); c.paint(); c.announce("Tarjeta " + s.cards.length + " añadida.");
      } }),
      h("button", { type: "button", class: "btn ghost sm", id: "dsl-paste", text: "Pegar lista", disabled: s.cards.length >= DZ_MAX ? "disabled" : null, onclick: function () { dzPasteList(s, c); } })]));
    var ws = dzWarns(s), wb = h("div", { class: "jg-warns", id: "dsl-warns" });
    ws.forEach(function (t) { wb.appendChild(h("div", { class: "aviso av jg-w" }, [h("span", { "aria-hidden": "true", text: "!" }), h("div", { text: t })])); });
    pn.appendChild(wb);
  }
  function dzMove(s, n, d, c, pre) {
    var m = n + d; if (m < 0 || m >= s.cards.length) { return; }
    CS.History.commit(); var t = s.cards[n]; s.cards[n] = s.cards[m]; s.cards[m] = t; c.touch(); CS.History.commit();
    c.reprops(pre + t.id); c.rerender(); c.paint(); c.announce("Tarjeta movida a la posición " + (m + 1) + ".");
  }
  J.parseDzList = function (t, sides) {
    var out = [], n0 = String(sides[0].n || "").trim().toLowerCase(), n1 = String(sides[1].n || "").trim().toLowerCase();
    String(t || "").split(/\r?\n/).forEach(function (ln) {
      ln = ln.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").trim(); if (!ln) { return; }
      var m = /^(.*?)\s*(?:\||\t|;)\s*([^|\t;]*)$/.exec(ln), tx = m ? m[1] : ln, sd = m ? m[2].trim().toLowerCase() : "", s = 0;
      if (sd && (sd === n1 || /^(2|d|r|derecha|right|direita|droite)$/.test(sd))) { s = 1; }
      else if (m && sd && !(sd === n0 || /^(1|i|l|izquierda|left|esquerda|gauche)$/.test(sd))) { tx = ln; }
      tx = tx.replace(/\s+/g, " ").trim().slice(0, DZ_T); if (tx) { out.push([tx, s]); }
    });
    return out;
  };
  function dzPasteList(s, c) {
    var ta = h("textarea", { id: "dsl-paste-t", rows: "8", class: "jg-ta", spellcheck: "false", "aria-describedby": "dsl-paste-h" });
    win("Pegar lista", [h("div", { class: "field" }, [h("label", { for: "dsl-paste-t", text: "Tarjetas" }), ta,
      h("p", { class: "hint", id: "dsl-paste-h", text: "Una tarjeta por línea: «frase | lado». El lado es su nombre («" + s.sides[0].n + "» o «" + s.sides[1].n + "»), 1 o 2. Sin lado, va a la izquierda. También vale pegar dos columnas desde Excel. Como mucho 20 tarjetas." })])], [
      { label: "Cancelar", ghost: true, on: function () { dlg.close(); } },
      { label: "Añadir", on: function () {
        var rows = J.parseDzList(ta.value.slice(0, 20000), s.sides), room = DZ_MAX - s.cards.length;
        if (!rows.length) { ta.focus(); return; }
        CS.History.commit(); rows.slice(0, room).forEach(function (r) { s.cards.push(dzCard(r[0], r[1])); }); c.touch(); CS.History.commit(); dlg.close();
        c.reprops("dsl-add"); c.rerender(); c.paint();
        c.announce(Math.min(rows.length, room) === 1 ? "1 tarjeta añadida." : Math.min(rows.length, room) + " tarjetas añadidas." + (rows.length > room ? " Las demás no caben (máximo 20)." : ""));
      } }]);
    ta.focus();
  }
})();
