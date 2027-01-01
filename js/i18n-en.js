(function (root) {
  "use strict";
  var D = root.CuriI18nEN = { exact: {}, patterns: [], frags: [], help: {} };
  D.patterns = [
    [/^Puedes quitar solo la sección \(su diapositiva pasa a la sección (siguiente|anterior)\) o quitarla con su diapositiva\.$/, "You can remove only the section (its slide moves to the $1 section) or remove it together with its slide."],
    [/^Puedes quitar solo la sección \(sus (\d+) diapositivas pasan a la sección (siguiente|anterior)\) o quitarla con sus diapositivas\.$/, "You can remove only the section (its %1 slides move to the $2 section) or remove it together with its slides."],
    [/^1 pregunta del cuestionario inicial no tiene sección en «¿Dónde se usa\?» › «Sección»\.$/, "1 initial quiz question has no section in «Where is it used?» › «Section»."],
    [/^(\d+) preguntas del cuestionario inicial no tienen sección en «¿Dónde se usa\?» › «Sección»\.$/, "%1 initial quiz questions have no section in «Where is it used?» › «Section»."],
    [/^Con 1 pregunta no se puede llegar a la nota mínima \((\d+) %\)\. Baja la nota mínima o añade preguntas\.$/, "With 1 question the passing score (%1%) cannot be reached. Lower the passing score or add questions."],
    [/^Con (\d+) preguntas no se puede llegar a la nota mínima \((\d+) %\)\. Baja la nota mínima o añade preguntas\.$/, "With %1 questions the passing score (%2%) cannot be reached. Lower the passing score or add questions."],
    [/^Para aprobar hay que acertar la pregunta \((\d+) %; la nota no se redondea hacia arriba\)\.$/, "To pass, the learner must answer the question correctly (%1%; the score is not rounded up)."],
    [/^Para aprobar hay que acertar las (\d+) preguntas \((\d+) %; la nota no se redondea hacia arriba\)\.$/, "To pass, the learner must answer all %1 questions correctly (%2%; the score is not rounded up)."],
    [/^Para aprobar hay que acertar (\d+) de (\d+) \((\d+) %; la nota no se redondea hacia arriba\)\.$/, "To pass, the learner must answer %1 of %2 questions correctly (%3%; the score is not rounded up)."],
    [/^Correcta: la opción ([A-Z0-9]+)\.$/, "Correct: option %1."],
    [/^Correctas: las opciones ([A-Z0-9, ]+) y ([A-Z0-9]+)\.$/, "Correct: options %1 and %2."],
    [/^Listo: 1 diapositiva\.$/, "Done: 1 slide."], [/^Listo: (\d+) diapositivas\.$/, "Done: %1 slides."],
    [/^Listo: 1 página\.$/, "Done: 1 page."], [/^Listo: (\d+) páginas\.$/, "Done: %1 pages."],
    [/^(.+) · Editor SCORM \| Lienzoo$/, "%1 · SCORM editor | Lienzoo"],
    [/^[Dd]iapositiva (\d+)$/, "Slide %1"],
    [/^Diapositiva (\d+) de (\d+)$/, "Slide %1 of %2"],
    [/^Ayuda sobre (.+)$/, "Help about $1"],
    [/^(Imagen|Opción|Opciones|Paso|Pasos|Punto|Puntos|Elemento|Elementos|Celda|Pregunta|Respuesta|Sección|Bloque|Decisión|Vídeo|Título|Texto|Fondo|Color|Cara|Página|Diapositivas) (\d+|[A-E])$/, "$1 %2"],
    [/^(.+) \(opcional\)$/, "$1 (optional)"],
    [/^(.+) \(deslizador\)$/, "$1 (slider)"],
    [/^(.+) \(color personalizado\)$/, "$1 (custom colour)"],
    [/^Celda (\d+) \(esta\)$/, "Cell %1 (this one)"],
    [/^Ayuda: (.+)$/, "Help: $1"],
    [/^(\d+) y (\d+)$/, "%1 and %2"],
    [/^«([^»]+)» tiene (.+)$/, "«%1» has $2"],
    [/^Opción ([A-E]) \(sin texto\)$/, "Option %1 (no text)"],
    [/^Color del tema (#[0-9a-fA-F]{3,8})$/, "Theme colour %1"],
    [/^Color personalizado (#[0-9a-fA-F]{3,8})$/, "Custom colour %1"],
    [/^Editar (el )?(elemento|paso|punto|bloque|opción) (\d+|[A-E])$/, "Edit $2 %3"],
    [/^Subir (el )?(elemento|paso|punto|bloque|opción) (\d+|[A-E])$/, "Move $2 %3 up"],
    [/^Bajar (el )?(elemento|paso|punto|bloque|opción) (\d+|[A-E])$/, "Move $2 %3 down"],
    [/^Quitar (el )?(elemento|paso|punto|bloque|opción) (\d+|[A-E])$/, "Remove $2 %3"],
    [/^Duplicar (el )?(elemento|paso|punto|bloque|opción) (\d+|[A-E])$/, "Duplicate $2 %3"],
    [/^Subir (.+) \(Alt \+ ↑\)$/, "Up: $1 (Alt + ↑)"],
    [/^Bajar (.+) \(Alt \+ ↓\)$/, "Down: $1 (Alt + ↓)"],
    [/^(Paso|Pregunta|Celda|Diapositiva|Página|Bloque|Elemento|Punto|Opción) (\d+) de (\d+)(.*)$/, "$1 %2 of %3$4"],
    [/^(\d+) \(acertar (\d+)\)(.*)$/, "%1 (%2 right)$3"],
    [/^Entre (\d+) y (\d+)(.*)$/, "Between %1 and %2$3"],
    [/^Con (\d+)(.*)$/, "With %1$2"],
    [/^Copia de «(.+)» descargada\.$/, "Copy of «%1» downloaded."],
    [/^El % tiene que estar entre (\d+) y (\d+)(.*)$/, "The % must be between %1 and %2$3"],
    [/^Diapositiva ([\dA-Z·]+) \(respuesta ([A-Z]) de la decisión (\d+)\)(.*)$/, "Slide %1 (answer %2 of decision %3)$4"],
    [/^Diapositiva (\d+[A-D]·\d+), rama ([A-D]), (\d+) de (\d+)(.*)$/, "Slide %1, branch %2, %3 of %4$5"],
    [/^Diapositiva (\d+[A-D]·\d+)(: .*)?$/, "Slide %1$2"],
    [/^(El paso|Los pasos) ([^.]+) (no tiene|no tienen) ([^.]+)\.$/, "$1 $2 $3 $4."],
    [/^(El punto|El elemento) (\d+) no tiene ([^.]+)\.$/, "$1 %2 has no $3."],
    [/^(.+) añadid[ao] en la posición (\d+)\.$/, "$1 added at position %2."],
    [/^Audio añadido en la celda (\d+)\. Elige el archivo de audio\.$/, "Audio added in cell %1. Choose the audio file."],
    [/^Elemento «Descargar archivo» añadido en la celda (\d+)\. Elige el archivo\.$/, "«Download file» element added in cell %1. Choose the file."],
    [/^(.+) añadid[ao] en la celda (\d+)\.(.*)$/, "$1 added in cell %2.$3"],
    [/^(.+) quitad[ao] de la celda (\d+)\.(.*)$/, "$1 removed from cell %2.$3"],
    [/^Diapositiva movida a la posición (\d+)\.(.*)$/, "Slide moved to position %1.$2"],
    [/^Vista previa · Diapositiva (\d+)$/, "Preview · Slide %1"],
    [/^Ir a la diapositiva (\d+)$/, "Go to slide %1"],
    [/^Diapositiva (\d+), celda (\d+) \(([^)]+)\): (.+)$/, "Slide %1, cell %2 ($3): $4"],
    [/^Diapositiva (\d+), celda (\d+): (.+)$/, "Slide %1, cell %2: $3"],
    [/^Diapositiva (\d+): (.+)$/, "Slide %1: $2"],
    [/^Diapositiva (\d+), celda (\d+)(.*)$/, "Slide %1, cell %2$3"],
    [/^Diapositiva (\d+) con maqueta$/, "Slide %1 with layout"],
    [/^Diapositiva (\d+) con maqueta: (.+)$/, "Slide %1 with layout: $2"],
    [/^([^:()]{2,60}): (.+)$/, "$1: $2", "gen"]
  ];
  D.nouns = { iconos: "icons", icono: "icon", diapositivas: "slides", diapositiva: "slide", preguntas: "questions", pregunta: "question", secciones: "sections", "sección": "section", "imágenes": "images", imagen: "image", "vídeos": "videos", "vídeo": "video", elementos: "elements", elemento: "element", puntos: "hotspots", punto: "hotspot", pasos: "steps", paso: "step", opciones: "options", "opción": "option", intentos: "attempts", intento: "attempt", respuestas: "answers", respuesta: "answer", "páginas": "pages", "página": "page", celdas: "cells", celda: "cell", bloques: "blocks", bloque: "block", tarjetas: "cards", tarjeta: "card", minutos: "minutes", segundos: "seconds", decisiones: "decisions" };
  D.quoted = ["Opción A (sin texto)", "Opción B (sin texto)", "Opción C (sin texto)", "Opción D (sin texto)", "Opción E (sin texto)", "Opción F (sin texto)"];
  D.exact = {
"Estadísticas de uso": "Usage statistics",
"Si lo aceptas, usamos Google Analytics para saber cómo se usa la herramienta (por ejemplo, cuántos cursos se exportan). Tus archivos nunca se envían.": "If you accept, we use Google Analytics to learn how the tool is used (for example, how many courses are exported). Your files are never sent.",
"Política de cookies": "Cookie policy",
"Aceptar estadísticas": "Accept statistics",
"Rechazar": "Reject",
"% (entre 0 y 100, sin decimales).": "% (between 0 and 100, no decimals).",
"%). Baja la nota mínima o añade preguntas.": "%). Lower the passing score or add questions.",
"%. Intentos:": "%. Attempts:",
"%: con cuestionario final, superar una sección no puede pedir menos que la nota mínima.": "%: with a final quiz, passing a section cannot require less than the passing score.",
"%; la nota no se redondea hacia arriba).": "%; the score is not rounded up).",
"(Ctrl+Mayús+P)": "(Ctrl+Shift+P)",
"(aquí está)": "(it is here)",
"(así lo verá el alumno; no se registra nada)": "(this is how learners will see it; nothing is recorded)",
"(buena opción)": "(good option)",
"(color personalizado)": "(custom colour)",
"(con cuestionario final, como mínimo la nota mínima)": "(with a final quiz, at least the passing score)",
"(cuestionario final: presentación; fijo al final del curso, el alumno no se lo puede saltar)": "(final quiz: introduction; fixed at the end of the course, the learner cannot skip it)",
"(cuestionario final: puntúa)": "(final quiz: graded)",
"(cuestionario final: resultado)": "(final quiz: result)",
"(cuestionario inicial: al terminarlo, el alumno vuelve al índice; se crea sola, no se puede quitar ni mover)": "(initial quiz: when it is finished, the learner goes back to the index; it is created automatically and cannot be removed or moved)",
"(cuestionario inicial: presentación; fija": "(initial quiz: introduction; fixed",
"(cuestionario inicial: «Tu itinerario», se crea solo; no se puede quitar ni mover)": "(initial quiz: «Your learning path», created automatically; it cannot be removed or moved)",
"(cuestionario inicial; si supera la sección, sus aciertos cuentan para la nota": "(initial quiz; if the learner passes the section, the correct answers count towards the score",
"(dentro de su rama)": "(within its branch)",
"(el fondo del curso se mantiene)": "(the course background is kept)",
"(final del curso: no se puede quitar ni mover)": "(end of the course: it cannot be removed or moved)",
"(pregunta de repaso, no cuenta para la nota)": "(practice question, does not count towards the score)",
"(puntúa)": "(graded)",
"(se abre en otra pestaña)": "(opens in another tab)",
"(se abre en una pestaña nueva)": "(opens in a new tab)",
"(sin texto)": "(no text)",
"(suele quedar por debajo).": "(it is usually smaller).",
"(índice fijo": "(fixed index",
") o quitarla con sus diapositivas.": ") or remove it with its slides.",
"). Aquí solo puedes añadir preguntas de repaso (no cuentan para la nota).": "). Here you can only add practice questions (they do not count towards the score).",
"). Añade secciones o": "). Add sections or",
"). Escribe su texto alternativo.": "). Write its alternative text.",
"). Las preguntas que pongas en el resto del curso son de repaso: ayudan a practicar y no cuentan para la nota.": "). The questions you put in the rest of the course are for practice: they help learners practise and do not count towards the score.",
"). Para seguir otro día, ábrelo desde esta página con «abre un proyecto» (debajo de la zona para arrastrar el archivo).": "). To continue another day, open it from this page with «open a project» (below the area for dragging the file).",
"). Puedes recuperarla con Deshacer (Ctrl+Z).": "). You can recover it with Undo (Ctrl+Z).",
"). Súbelo a tu LMS como paquete SCORM 1.2, sin descomprimirlo.": "). Upload it to your LMS as a SCORM 1.2 package, without unzipping it.",
"). También con Alt + flechas en la columna. Ctrl+Z deshace.": "). Also with Alt + arrows in the column. Ctrl+Z undoes it.",
"). Usa un vídeo más ligero o un enlace de YouTube o Vimeo.": "). Use a lighter video or a YouTube or Vimeo link.",
"). ¿Reemplazarla?": "). Replace it?",
"+ Añadir diapositiva": "+ Add slide",
"+ Añadir diapositiva a esta respuesta": "+ Add a slide to this answer",
"+ Añadir opción": "+ Add option",
"+ Añadir pregunta al cuestionario": "+ Add question to the quiz",
"+ Añadir pregunta al cuestionario inicial": "+ Add question to the initial quiz",
"+ Añadir un elemento": "+ Add an element",
"+ Añadir un paso": "+ Add a step",
"+ Añadir un punto": "+ Add a hotspot",
"+ Imagen en la opción": "+ Image in option",
"+ Mayús + Z": "+ Shift + Z",
"+ flechas (elemento seleccionado)": "+ arrows (selected element)",
", al final. Ctrl+Z para deshacer.": ", at the end. Ctrl+Z to undo.",
", bloque": ", block",
", buena opción (✓)": ", good option (✓)",
", celda": ", cell",
", con dos opciones y una diapositiva de respuesta para cada una.": ", with two options and an answer slide for each one.",
", diapositiva": ", slide",
", en la sección «": ", in section «",
", guardado en este navegador": ", saved in this browser",
", justo después de la decisión y sus respuestas. Ctrl+Z para deshacer.": ", right after the decision and its answers. Ctrl+Z to undo.",
", no se puede saltar": ", cannot be skipped",
", nota mínima": ", passing score",
", plegada": ", collapsed",
", sección «": ", section «",
", todo en tu navegador": ", everything in your browser",
". Ctrl+Z para deshacer.": ". Ctrl+Z to undo.",
". Para sacarla, usa «Mover a…».": ". To take it out, use «Move to…».",
". Puedes deshacerlo con Ctrl+Z.": ". You can undo it with Ctrl+Z.",
". Puedes recuperarlo todo con Deshacer (Ctrl+Z).": ". You can recover everything with Undo (Ctrl+Z).",
". ¿Dónde está guardado tu curso?": ". Where is your course saved?",
".pdf hasta 50 MB y 150 páginas · .pptx hasta 500 MB": ".pdf up to 50 MB and 150 pages · .pptx up to 500 MB",
"Descarga tu curso SCORM: un .zip para tu plataforma de formación (Moodle, Cornerstone, SAP…)": "Download your SCORM course: a .zip for your LMS (Moodle, Cornerstone, SAP…)",
"0, nada probable": "0, not at all likely",
"1 imagen": "1 image",
"1 pregunta": "1 question",
"1 pregunta del cuestionario inicial o del cuestionario final evalúa esta sección: se quedará sin «Sección».": "1 question of the initial quiz or the final quiz assesses this section: it will be left without a «Section».",
"1 pregunta que la evaluaba se queda sin «Sección».": "1 question that assessed it is left without a «Section».",
"1 página": "1 page",
"1 vídeo": "1 video",
"10, muy probable": "10, very likely",
"6 o más celdas": "6 or more cells",
"7 tipos: paneles horizontales y verticales, pirámide, sectores, línea de tiempo, puzle y camino.": "7 types: horizontal and vertical panels, pyramid, pie, timeline, puzzle and path.",
": ahora es la": ": it is now number",
": ahora es la diapositiva": ": it is now slide",
": añade otra antes de moverla.": ": add another one before moving it.",
": bloque movido a la posición": ": block moved to position",
": bloque quitado. Ctrl+Z para deshacer.": ": block removed. Ctrl+Z to undo.",
": cada respuesta necesita al menos una. Añade otra antes de sacarla.": ": each answer needs at least one. Add another one before taking it out.",
": el enlace no tiene dirección.": ": the link has no address.",
": elegir, soltar o pegar una imagen": ": choose, drop or paste an image",
": esta diapositiva": ": this slide",
": la diapositiva está vacía. Añade contenido (si no, el alumno no vería esta respuesta).": ": the slide is empty. Add content (otherwise learners would not see this answer).",
": la imagen está vacía. Elige una imagen o quita el elemento.": ": the image is empty. Choose an image or remove the element.",
": la imagen falta. Elige otra o quítala.": ": the image is missing. Choose another one or remove it.",
": se actualiza solo con las secciones; se quita en «Curso»)": ": it updates by itself with the sections; it is removed in «Course»)",
": se queda en": ": it stays at",
": se ven como lista de tarjetas (igual que en el curso).": ": they are shown as a list of cards (as in the course).",
": se ven en vertical.": ": they are shown vertically.",
": sepáralos para que se puedan pulsar los dos.": ": separate them so both can be clicked.",
": sube y baja solo dentro de su rama. Para sacarla o llevarla a otra rama, usa «Mover a…» («Mover a la rama…» o «Sacar de la respuesta»).": ": it moves up and down only within its branch. To take it out or move it to another branch, use «Move to…» («Move to the branch…» or «Take out of the answer»).",
": sus respuestas quedan como diapositivas normales.": ": its answers remain as normal slides.",
":1). Elige un color más claro o más oscuro.": ":1). Choose a lighter or darker colour.",
":1; WCAG AA pide 4,5:1).": ":1; WCAG AA requires 4.5:1).",
"; evalúa «": "; assesses «",
"; falta la sección que evalúa": "; the section it assesses is missing",
"; supera una sección con el": "; a section is passed with",
"A la derecha": "On the right",
"A la izquierda": "On the left",
"A la rama…": "To the branch…",
"A veces": "Sometimes",
"A veces, en la versión gratuita": "Sometimes, in the free version",
"Abajo": "Bottom",
"Abajo a la derecha": "Bottom right",
"Abajo a la izquierda": "Bottom left",
"Abierto": "Open",
"Abriendo el archivo…": "Opening the file…",
"Abrir el artículo": "Open the article",
"Abrir el curso de ejemplo": "Open the sample course",
"Abrir el vídeo en una pestaña nueva": "Open the video in a new tab",
"Abrir en el editor": "Open in the editor",
"Abrir esta lista de atajos": "Open this list of shortcuts",
"Abrir la versión en inglés": "Open the English version",
"Abrir siempre el curso normal": "Always open the normal course",
"Abrir siempre la versión accesible": "Always open the accessible version",
"Accesibilidad": "Accessibility",
"Accesibilidad:": "Accessibility:",
"Accesible, y te contamos hasta dónde": "Accessible, and we tell you how far",
"Aciertos para dar una sección por superada (%)": "Correct answers to pass a section (%)",
"Activar el cuestionario": "Turn on the quiz",
"Activar el cuestionario inicial": "Turn on the initial quiz",
"Actividad": "Activity",
"Actividades": "Activities",
"Acuerdo": "Agreement",
"Ahora": "Now",
"Ahora mismo no está a la vista: puede que dependa de lo que tengas seleccionado. Sigue los pasos del artículo y lo encontrarás.": "It is not visible right now: it may depend on what you have selected. Follow the steps in the article and you will find it.",
"Ahora no": "Not now",
"Ahora tiene": "It now has",
"Ahora:": "Now:",
"Ajuste": "Fit",
"Ajustes": "Settings",
"Al abrir el paso": "When step is opened",
"Al aprobar el cuestionario final": "When the final quiz is passed",
"Al empezar el curso": "When the course starts",
"Al empezar el curso, el alumno hace un cuestionario con preguntas de cada sección. Las secciones en las que llega al % que indiques quedan superadas: puede saltarlas o verlas si quiere, y sus preguntas no le saldrán en el cuestionario final. Las secciones marcadas «No se puede saltar», la introducción y el cierre se ven siempre.": "When the course starts, learners take a quiz with questions about each section. The sections where they reach the % you set are passed: they can skip them or view them if they want, and their questions will not appear in the final quiz. Sections marked «Cannot be skipped», the introduction and the closing are always shown.",
"Al principio de «": "At the beginning of «",
"Al principio del curso": "At the beginning of the course",
"Al ver todas las diapositivas": "When all slides have been viewed",
"Al volver a entrar en el curso": "When re-entering the course",
"Al índice": "To the index",
"Alerta": "Alert",
"Algunas formas especiales se han aproximado a rectángulos.": "Some special shapes have been approximated as rectangles.",
"Alineación": "Alignment",
"Alineación del texto": "Text alignment",
"Alt + ↑ ↓ (en la lista de diapositivas)": "Alt + ↑ ↓ (in the slide list)",
"Alto": "Height",
"Ancho": "Width",
"Ancho de la columna de diapositivas": "Width of the slides column",
"Anillo con el porcentaje": "Ring with the percentage",
"Animaciones": "Animations",
"Animaciones como en tu sistema.": "Animations as in your system.",
"Animaciones reducidas.": "Animations reduced.",
"Aspecto Noche.": "Night appearance.",
"Aspecto claro.": "Light appearance.",
"Claro": "Light",
"No cambia los colores de tu curso.": "It does not change the colours of your course.",
"Animaciones con línea de tiempo y disparadores": "Timeline animations and triggers",
"Animaciones, transiciones, audio, notas del orador y enlaces a otras diapositivas (los enlaces a páginas web sí se conservan). Los vídeos sí se conservan (incrustados .mp4/.webm y en línea, como YouTube o Vimeo); los de formatos antiguos (.wmv, .avi) quedan como imagen.": "Animations, transitions, audio, speaker notes and links to other slides (links to web pages are kept). Videos are kept (embedded .mp4/.webm and online ones, such as YouTube or Vimeo); those in old formats (.wmv, .avi) stay as an image.",
"Animación de entrada": "Entrance animation",
"Anterior": "Previous",
"Antetítulo (opcional)": "Eyebrow (optional)",
"Aparecer": "Appear",
"Aplicar": "Apply",
"Aquí cambias lo que tengas seleccionado. Sin nada seleccionado, en una diapositiva con maqueta verás el botón para cambiar la maqueta. El «?» junto al título del panel te explica sus opciones.": "Here you change whatever you have selected. With nothing selected, on a slide with a layout you will see the button to change the layout. The «?» next to the panel title explains its options.",
"Aquí están las diapositivas del curso. Si has importado un PDF o un PowerPoint, cada página es una. Al seleccionar cualquier diapositiva aparece encima la barrita «Subir · Bajar · Mover a…» para cambiarla de sitio (también puedes arrastrarla o usar Alt + flechas). Para importar otro archivo, cierra el editor con la X de arriba.": "Here are the course slides. If you imported a PDF or a PowerPoint, each page is one slide. When you select any slide, the little «Up · Down · Move to…» bar appears above it to move it (you can also drag it or use Alt + arrows). To import another file, close the editor with the X at the top.",
"Archivo (.mp4 o .webm)": "File (.mp4 or .webm)",
"Archivo .lienzoo": ".lienzoo file",
"Archivo MP4 o WebM con subtítulos, o enlace de YouTube o Vimeo.": "MP4 or WebM file with subtitles, or a YouTube or Vimeo link.",
"Archivo de vídeo": "Video file",
"Arrastra aquí tu PDF o PowerPoint": "Drag your PDF or PowerPoint here",
"Arrastra para ensanchar la columna (doble clic: ancho normal)": "Drag to widen the column (double-click: normal width)",
"Arrastra para reordenar, o usa Alt + flechas. Clic derecho (o Mayús + F10): más opciones. En la diapositiva seleccionada, Tab lleva a «Subir · Bajar · Mover a…» (una decisión se mueve con sus respuestas).": "Drag to reorder, or use Alt + arrows. Right-click (or Shift + F10): more options. On the selected slide, Tab goes to «Up · Down · Move to…» (a decision moves with its answers).",
"Arrastra una imagen aquí o pégala con Ctrl+V. JPG, PNG, WebP o GIF.": "Drag an image here or paste it with Ctrl+V. JPG, PNG, WebP or GIF.",
"Arriba": "Top",
"Arriba a la derecha": "Top right",
"Arriba a la izquierda": "Top left",
"Asistente:": "Assistant:",
"Aspecto": "Appearance",
"Así se verá": "This is how it will look",
"Atajos de teclado": "Keyboard shortcuts",
"Atajos de teclado del editor": "Editor keyboard shortcuts",
"Atención": "Attention",
"Aumentar el tamaño de letra": "Increase the font size",
"Aumentar tamaño": "Increase size",
"Auriculares": "Headphones",
"Automática (a la izquierda, como en el diseño por defecto)": "Automatic (left, as in the default design)",
"Automático (tonos del tema)": "Automatic (theme tones)",
"Avanzar": "Forward",
"Avanzar (icono antiguo)": "Forward (old icon)",
"Ave del paraíso": "Bird of paradise",
"Aviso legal": "Legal notice",
"(en español)": "(in Spanish)",
"Ayuda": "Help",
"Ayuda sobre": "Help about",
"Ayuda:": "Help:",
"Azul profesional": "Professional blue",
"Azul y lima": "Blue and lime",
"Añade al final una sección con una diapositiva con maqueta": "Adds a section at the end with a slide with a layout",
"Añade al menos dos opciones con texto o imagen.": "Add at least two options with text or an image.",
"Añade al menos dos opciones con texto.": "Add at least two options with text.",
"Añade al menos un punto (haz clic sobre la imagen).": "Add at least one hotspot (click on the image).",
"Añade al reproductor el botón «Modo accesible»: texto más grande, más contraste, sin animaciones y celdas en una sola columna.": "Adds the «Accessible mode» button to the player: larger text, more contrast, no animations and cells in a single column.",
"Añade texto, imagen o forma con la barra de herramientas. Haz doble clic en un texto para editarlo.": "Add text, image or shape with the toolbar. Double-click a text to edit it.",
"Añadir": "Add",
"Añadir a la ventana": "Add to the window",
"Añadir diapositiva a esta respuesta": "Add a slide to this answer",
"Añadir diapositiva a esta respuesta (": "Add a slide to this answer (",
"Añadir diapositivas y maquetas": "Add slides and layouts",
"Añadir el cuestionario": "Add the quiz",
"Añadir persona": "Add person",
"Añadir sección": "Add section",
"Añadir subtítulos (.vtt)": "Add subtitles (.vtt)",
"Añadir un elemento": "Add an element",
"Añadir un elemento en la celda": "Add an element to cell",
"Añadir un texto": "Add a text",
"Añadir un vídeo": "Add a video",
"Añadir una forma": "Add a shape",
"Añadir una imagen": "Add an image",
"Añadir una imagen (opcional)": "Add an image (optional)",
"Añadir vídeo": "Add video",
"Bajar": "Move down",
"Bajar la decisión": "Move the decision down",
"Balanza": "Scales",
"Bandas": "Stripes",
"Bandera": "Flag",
"Barajar el orden de las preguntas": "Shuffle the order of the questions",
"Barajar las respuestas": "Shuffle the answers",
"Base de datos": "Database",
"Blanco": "White",
"Blanco y negro": "Black and white",
"Bloque": "Block",
"Borde": "Border",
"Borrar la copia de este navegador": "Delete the copy in this browser",
"Botones del curso en español.": "Course buttons in Spanish.",
"Botones del curso en inglés.": "Course buttons in English.",
"Botones, antetítulos y anverso de las tarjetas.": "Buttons, eyebrows and the front of the cards.",
"Brillo": "Sparkle",
"Brote": "Sprout",
"Brújula": "Compass",
"Buena opción": "Good option",
"Buscar": "Search",
"Buscar: flecha, idea, reloj…": "Search: arrow, idea, clock…",
"Básicos": "Basic",
"Cada cara lleva un fondo (color, degradado o imagen) y, encima, un texto opcional. Gira en horizontal con el botón circular de abajo a la derecha.": "Each side has a background (colour, gradient or image) and, on top, an optional text. It flips horizontally with the round button at the bottom right.",
"Cada diapositiva entra como una imagen. Se ve casi igual, pero los textos no se pueden editar (sí añadir encima).": "Each slide comes in as an image. It looks almost the same, but the texts cannot be edited (you can add things on top).",
"Cada diapositiva puede tener los suyos (panel derecho, sin nada seleccionado).": "Each slide can have its own (right panel, with nothing selected).",
"Cada opción lleva a su propia respuesta: escenarios y casos.": "Each option leads to its own answer: scenarios and cases.",
"Cada pregunta del cuestionario inicial necesita su «Sección» (en «¿Dónde se usa?»).": "Each initial quiz question needs its «Section» (in «Where is it used?»).",
"Cada respuesta necesita al menos una diapositiva": "Each answer needs at least one slide",
"Cada respuesta puede tener como máximo": "Each answer can have at most",
"Café": "Coffee",
"Calendario": "Calendar",
"Cambiar": "Change",
"Cambiar el fondo del curso": "Change the course background",
"Cambiar el nombre": "Rename",
"Cambiar el tamaño del elemento": "Resize the element",
"Cambiar el vídeo": "Change the video",
"Cambiar en «Curso»": "Change in «Course»",
"Cambiar la imagen": "Change the image",
"Cambiar la imagen de fondo": "Change the background image",
"Cambiar la maqueta": "Change the layout",
"Cambiar la portada": "Change the poster",
"Cambiar sin guardar copia": "Change without saving a copy",
"Cambiar subtítulos": "Change subtitles",
"Cambiar vídeo": "Change video",
"Cambiar y eliminar": "Change and delete",
"Cambiar:": "Change:",
"Cambio deshecho.": "Change undone.",
"Cambio rehecho.": "Change redone.",
"Cambios de configuración descartados.": "Settings changes discarded.",
"Camino": "Path",
"Camión": "Truck",
"Campana": "Bell",
"Cancelar": "Cancel",
"Candado": "Padlock",
"Capas": "Layers",
"Cara": "Side",
"Cara:": "Side:",
"Característica": "Feature",
"Características": "Features",
"Cargando imágenes…": "Loading images…",
"Cargando vídeos…": "Loading videos…",
"Caribe": "Caribbean",
"Carpeta": "Folder",
"Carrito": "Cart",
"Casa": "House",
"Celda": "Cell",
"Celda vacía": "Empty cell",
"Centrado": "Centred",
"Centro": "Centre",
"Centro de ayuda": "Help centre",
"Cerebro": "Brain",
"Cerrar": "Close",
"Cerrar aviso": "Close notice",
"Cerrar el asistente": "Close the assistant",
"Cerrar el editor": "Close the editor",
"Cerrar la valoración": "Close the rating",
"Cerrar la vista previa": "Close the preview",
"Cerrar sin guardar copia": "Close without saving a copy",
"Ciclo": "Cycle",
"Claro (texto oscuro)": "Light (dark text)",
"Cohete": "Rocket",
"Colinas": "Hills",
"Colocar después de…": "Put it after…",
"Colocar en otro sitio del curso": "Put it somewhere else in the course",
"Color": "Colour",
"Color bajo el dibujo": "Colour under the drawing",
"Color de fondo": "Background colour",
"Color de los puntos": "Hotspot colour",
"Color de relleno": "Fill colour",
"Color del borde": "Border colour",
"Color del punto": "Hotspot colour",
"Color del tema": "Theme colour",
"Color del texto": "Text colour",
"Color del texto del tema": "Theme text colour",
"Color del texto:": "Text colour:",
"Color final": "End colour",
"Color inicial": "Start colour",
"Color personalizado": "Custom colour",
"Color principal": "Primary colour",
"Color secundario": "Secondary colour",
"Colores": "Colours",
"Colores con contraste AA en las combinaciones de Diseño.": "AA contrast colours in the Design combinations.",
"Colores del tema": "Theme colours",
"Colores personalizados": "Custom colours",
"Colores, tipografías, redondeo, márgenes y fondos, o una combinación lista (también «Noche», oscura).": "Colours, fonts, corner radius, margins and backgrounds, or a ready-made combination (including «Night», a dark one).",
"Combinaciones listas": "Ready-made combinations",
"Como el curso tiene preguntas, se ha añadido una pantalla de resultado al final.": "As the course has questions, a result screen has been added at the end.",
"Como el título del paso": "Like the step title",
"Como en tu sistema": "As in your system",
"Comparación general con los tipos de herramienta que se suelen usar para lo mismo. No compara productos concretos.": "A general comparison with the types of tool usually used for the same job. It does not compare specific products.",
"Comparativa": "Comparison",
"Compartir": "Share",
"Comprimiendo el paquete…": "Compressing the package…",
"Comprobaciones": "Checks",
"Comprobado en cada versión.": "Checked in every version.",
"Comprobado en el editor y en el curso.": "Checked in the editor and in the course.",
"Con": "With",
"Con 3 secciones o más, un índice detrás de la portada ayuda a ver el curso de un vistazo. Puedes cambiarlo en «Curso».": "With 3 sections or more, an index after the cover helps learners see the course at a glance. You can change it in «Course».",
"Con este vídeo el curso pasaría de": "With this video the course would go over",
"Con la navegación secuencial hay que responderla para avanzar.": "With sequential navigation it must be answered to move on.",
"Con menos de un 60 % el alumno puede saltarse secciones que no domina. Se recomienda un 80 %.": "Below 60%, learners can skip sections they do not master. 80% is recommended.",
"Con «+ Añadir» creas secciones, diapositivas con maqueta (celdas para texto, imagen, vídeo, tarjetas, pasos…), lienzos libres, preguntas y decisiones. En cada pregunta, «¿Dónde se usa?» dice si es de repaso o de evaluación.": "With «+ Add» you create sections, slides with layouts (cells for text, image, video, cards, steps…), free canvases, questions and decisions. On each question, «Where is it used?» says whether it is for practice or assessment.",
"Curso": "Course",   
"Configuración": "Settings",
"Configuración del curso": "Course settings",
"Configuración guardada.": "Settings saved.",
"Conservar las respuestas": "Keep the answers",
"Contenido": "Content",
"Contenido ampliado del elemento": "Extended content of element",
"Contenido de la ventana": "Window content",
"Contento": "Happy",
"Conversación": "Conversation",
"Conversores en línea": "Online converters",
"Lienzoo · De PDF y PowerPoint a SCORM, gratis y sin registro": "Lienzoo · Turn PDF and PowerPoint into SCORM for free, no sign-up",
"Convierte tu PDF o PowerPoint en un curso SCORM gratis, sin registro y sin marcas de agua": "Turn your PDF or PowerPoint into a SCORM course for free, with no sign-up and no watermarks",
"Convertir y mover": "Convert and move",
"Convirtiendo página": "Converting page",
"Copia automática activada.": "Automatic copy turned on.",
"Copia automática desactivada.": "Automatic copy turned off.",
"Copia de este navegador borrada.": "Copy in this browser deleted.",
"Copia de «": "Copy of «",
"Copia descargada.": "Copy downloaded.",
"Copia segura": "Safe copy",
"Copiado. Pulsa una celda vacía y elige «Pegar», o usa Ctrl+V.": "Copied. Click an empty cell and choose «Paste», or use Ctrl+V.",
"Copiar el elemento": "Copy the element",
"Corazón": "Heart",
"Correcta": "Correct",
"Correcta: la opción": "Correct: option",
"Correctas: las opciones": "Correct: options",
"Correcto": "Correct",
"Correo": "Mail",
"Corta": "Short",
"Creada por": "Created by",
"Creado con Lienzoo": "Made with Lienzoo",
"Creando el PDF": "Creating the PDF",
"Creando el paquete SCORM": "Creating the SCORM package",
"Cronómetro": "Stopwatch",
"Cruz": "Cross",
"Crédito (opcional)": "Credit (optional)",
"Ctrl + Alt + P · como lo verá el alumno": "Ctrl + Alt + P · as the learner will see it",
"Ctrl + Mayús + P": "Ctrl + Shift + P",
"Ctrl + Mayús + P · solo la que estás editando": "Ctrl + Shift + P · only the one you are editing",
"Ctrl + Z lo deshace.": "Ctrl + Z undoes it.",
"Ctrl+C en la celda": "Ctrl+C in the cell",
"Ctrl+V en la celda": "Ctrl+V in the cell",
"Ctrl+Z para deshacer.": "Ctrl+Z to undo.",
"Cuaderno": "Notebook",
"Cuadrícula": "Grid",
"Cuadrícula 2 × 2": "2 × 2 grid",
"Cuadrícula 2 × 3": "2 × 3 grid",
"Cuadrícula 3 × 2": "3 × 2 grid",
"Cuadrícula 4 × 2": "4 × 2 grid",
"Cuatro columnas": "Four columns",
"Cuatro filas": "Four rows",
"Cuenta para la nota": "Counts towards the score",
"Cuestionario final": "Final quiz",
"Cuestionario final (fijo)": "Final quiz (fixed)",
"Cuestionario final activado.": "Final quiz turned on.",
"Cuestionario final · Pregunta": "Final quiz · Question",
"Cuestionario final · Resultado": "Final quiz · Result",
"Cuestionario final: presentación": "Final quiz: introduction",
"Cuestionario inicial": "Initial quiz",
"Cuestionario inicial (fija)": "Initial quiz (fixed)",
"Cuestionario inicial activado.": "Initial quiz turned on.",
"Cuestionario inicial activado: se ha añadido": "Initial quiz turned on: added",
"Cuestionario inicial desactivado. Sus preguntas pasan a ser de repaso y se conservan.": "Initial quiz turned off. Its questions become practice questions and are kept.",
"Cuestionario inicial e itinerario": "Initial quiz and learning path",
"Cuestionario inicial para eximir": "Initial quiz to exempt sections",
"Cuestionario inicial para saltar secciones": "Initial quiz to skip sections",
"Cuestionario inicial: Tu itinerario": "Initial quiz: Your learning path",
"Cuestionario inicial: presentación": "Initial quiz: introduction",
"Cursiva": "Italics",
"Cursiva (Ctrl+I)": "Italics (Ctrl+I)",
"Cursiva · Ctrl+I": "Italics · Ctrl+I",
"Cursos de ejemplo": "Sample courses",
"Curva de aprendizaje": "Learning curve",
"Cuéntanoslo": "Tell us",
"Cámara": "Camera",
"Círculos": "Circles",
"Código de color no válido: escribe #rrggbb (por ejemplo #1a73c9). Se mantiene": "Invalid colour code: type #rrggbb (for example #1a73c9). Keeping",
"Cómo avanza el alumno": "How the learner moves forward",
"Cómo se completa el curso": "How the course is completed",
"Cómo se recorre el curso": "How the course is navigated",
"Cómo solucionarlo": "How to fix it",
"Cómo subirlo a Moodle u otro LMS": "How to upload it to Moodle or another LMS",
"Cómo ve el alumno su avance en la barra de arriba. El lector de pantalla siempre lo anuncia («Progreso: 71 %»), también con «No mostrar».": "How learners see their progress in the top bar. The screen reader always announces it («Progress: 71%»), also with «Do not show».",
"Datos automáticos del cuestionario": "Automatic quiz details",
"Datos automáticos del cuestionario inicial": "Automatic initial quiz details",
"De fondo, con el texto encima": "As background, with the text on top",
"Decisiones con ramas": "Branching decisions",
"Decisión": "Decision",
"Decisión (con sus respuestas)": "Decision (with its answers)",
"Decisión añadida con dos opciones y una diapositiva de respuesta para cada una.": "Decision added with two options and an answer slide for each one.",
"Decisión añadida en la celda": "Decision added in cell",
"Decisión con": "Decision with",
"Decisión con respuestas": "Decision with answers",
"Decisión eliminada con sus respuestas.": "Decision deleted with its answers.",
"Decisión eliminada; sus respuestas quedan como diapositivas normales.": "Decision deleted; its answers remain as normal slides.",
"Decisión movida con sus respuestas: ahora es la diapositiva": "Decision moved with its answers: it is now slide",
"Decisión quitada de la celda": "Decision removed from cell",
"Degradado": "Gradient",
"Del 0 al 10, ¿con qué probabilidad recomendarías esta herramienta a un compañero o compañera?": "From 0 to 10, how likely are you to recommend this tool to a colleague?",
"Del archivo al lienzo libre, las diapositivas con maqueta y las preguntas. Empieza con un cuestionario inicial y termina con un cuestionario final.": "From the file to the free canvas, slides with layouts and questions. It starts with an initial quiz and ends with a final quiz.",
"Del curso": "Course",
"Del editor al LMS": "From the editor to the LMS",
"Demasiadas preguntas": "Too many questions",
"Dentro de una respuesta de una decisión, solo repaso.": "Inside a decision answer, practice only.",
"Dentro de una respuesta solo puede haber preguntas de repaso: se responden, pero no cuentan para la nota. Puedes deshacerlo con Ctrl+Z.": "Inside an answer there can only be practice questions: they are answered, but do not count towards the score. You can undo it with Ctrl+Z.",
"Depende": "It depends",
"Depende de la herramienta": "Depends on the tool",
"Derecha": "Right",
"Descarga el paquete SCORM para tu LMS o un PDF. Y guarda el proyecto (Ctrl + S) para seguir otro día. Si te atascas, pulsa «¿Te ayudo?».": "Download the SCORM package for your LMS or a PDF. And save the project (Ctrl + S) to continue another day. If you get stuck, press «Can I help?».",
"Descarga el proyecto para no perder el vídeo.": "Download the project so you do not lose the video.",
"Descarga una copia para guardarla de verdad.": "Download a copy to really keep it.",
"Descargar": "Download",
"Descargar proyecto": "Download project",
"Descargar proyecto (hay cambios sin descargar)": "Download project (there are changes not downloaded)",
"Guardar copia antes": "Save a copy first",
"Descartar": "Discard",
"Descartar cambios": "Discard changes",
"Describe gráficos, fotos y esquemas. No repitas el texto de la página: se lee entero, aparte, y tu descripción se añade detrás.": "Describe charts, photos and diagrams. Do not repeat the text of the page: it is read in full, separately, and your description is added after it.",
"Describe la imagen": "Describe the image",
"Describe la imagen para quien no la ve. Sin él no se puede exportar.": "Describe the image for people who cannot see it. Without it the course cannot be exported.",
"Describe lo que aporta la imagen. Déjalo vacío si es decorativa.": "Describe what the image adds. Leave it empty if it is decorative.",
"Describe lo que se ve (obligatorio)": "Describe what is shown (required)",
"Deshacer": "Undo",
"Deshacer (Ctrl+Z)": "Undo (Ctrl+Z)",
"Deshacer y rehacer": "Undo and redo",
"Desmarcada porque": "Unticked because",
"Desplegar": "Expand",
"Desplegar la sección": "Expand the section",
"Después de…": "After…",
"Desvanecer": "Fade",
"Diana": "Target",
"Diapositiva": "Slide",
"Diapositiva actual": "Current slide",
"Diapositiva anterior": "Previous slide",
"Diapositiva añadida a la respuesta": "Slide added to answer",
"Diapositiva con maqueta": "Slide with layout",
"Diapositiva con maqueta (": "Slide with layout (",
"Diapositiva duplicada.": "Slide duplicated.",
"Diapositiva eliminada.": "Slide deleted.",
"Diapositiva movida a la posición": "Slide moved to position",
"Diapositiva movida: ahora es la": "Slide moved: it is now number",
"Diapositiva siguiente": "Next slide",
"Diapositivas": "Slides",
"Dirección": "Address",
"Dirección (empieza por https://)": "Address (starts with https://)",
"Dirección del enlace": "Link address",
"Diseñada para cumplir WCAG 2.2 AA": "Designed to meet WCAG 2.2 AA",
"Diseño": "Design",
"Diseño configurable": "Configurable design",
"Diseño del curso": "Course design",
"Disponible en inglés": "Available in English",
"Doble clic para cambiar el nombre. Alt + flechas: mover la sección. Clic derecho: más opciones.": "Double-click to rename. Alt + arrows: move the section. Right-click: more options.",
"Documento": "Document",
"Dos a la izquierda y una a la derecha": "Two on the left and one on the right",
"Dos arriba y tres abajo": "Two on top and three below",
"Dos arriba y una abajo": "Two on top and one below",
"Dos columnas 25/75": "Two columns 25/75",
"Dos columnas 33/67": "Two columns 33/67",
"Dos columnas 50/50": "Two columns 50/50",
"Dos columnas 67/33": "Two columns 67/33",
"Dos columnas 75/25": "Two columns 75/25",
"Dos cursos cortos que explican cómo funciona Lienzoo. Ábrelos como los verá tu alumno, o en el editor para ver cómo están hechos.": "Two short courses that explain how Lienzoo works. Open them as your learners will see them, or in the editor to see how they are made.",
"Dos filas 25/75": "Two rows 25/75",
"Dos filas 33/67": "Two rows 33/67",
"Dos filas 50/50": "Two rows 50/50",
"Dos filas 67/33": "Two rows 67/33",
"Duplicar": "Duplicate",
"Duplicar la diapositiva": "Duplicate the slide",
"Duración de cada paso (segundos)": "Duration of each step (seconds)",
"Edificio": "Building",
"Editar": "Edit",
"Editar el elemento": "Edit element",
"Editar el paso": "Edit step",
"Editar los textos": "Edit the texts",
"Efectos (sombras, reflejos, bordes difuminados) y degradados complejos.": "Effects (shadows, reflections, soft edges) and complex gradients.",
"Ej.: Gráfico de barras con las ventas de 2026 por trimestre. El T4 es el más alto, casi el doble que el T1.": "E.g.: Bar chart with 2026 sales by quarter. Q4 is the highest, almost double Q1.",
"Ejemplo": "Example",
"Ejercicios": "Exercises",
"El % no puede quedar vacío: sigue en": "The % cannot be empty: it stays at",
"El % tiene que estar entre": "The % must be between",
"El LMS lo marcará como completado al verlo todo (todas las secciones de la página).": "The LMS will mark it as completed when everything has been viewed (all the sections on the page).",
"El LMS lo marcará como completado cuando se vean todas las diapositivas.": "The LMS will mark it as completed when all slides have been viewed.",
"El LMS recibe «aprobado» o «suspendido» y la nota. Al final del curso se añade la sección «Cuestionario final».": "The LMS receives «passed» or «failed» and the score. A «Final quiz» section is added at the end of the course.",
"El LMS recibe «completado». No hay nota: las preguntas del curso son de repaso. El curso termina siempre en «Has llegado al final».": "The LMS receives «completed». There is no score: the course questions are for practice. The course always ends at «You have reached the end».",
"El LMS recibirá la nota y aprobado o suspenso (nota mínima:": "The LMS will receive the score and pass or fail (passing score:",
"El PDF está dañado o no es válido.": "The PDF is damaged or not valid.",
"El PDF o el PowerPoint se abre y se convierte en tu navegador. No hay servidor que lo reciba: útil para normativas internas, compliance o RR. HH.": "The PDF or PowerPoint is opened and converted in your browser. There is no server receiving it: useful for internal policies, compliance or HR.",
"El PDF pesa": "The PDF is",
"El PDF tiene": "The PDF has",
"El PowerPoint es demasiado grande para abrirlo en el navegador.": "The PowerPoint is too large to open in the browser.",
"El alumno avanza cuando quiere. Solo se detiene en las preguntas de diapositiva, en las decisiones (hay que elegir una opción) y donde tú lo pidas: vídeos obligatorios, conversaciones e historias con «Siguiente» cerrado, narraciones con espera…": "Learners move forward whenever they want. They only stop at slide questions, at decisions (they have to choose an option) and wherever you ask them to: required videos, conversations and stories with “Next” locked, narrations that make them wait…",
"El alumno elige una opción y ve su respuesta (de 1 a 5 diapositivas). Después puede volver y probar otra. Todas las respuestas desembocan en la misma diapositiva siguiente.": "The learner chooses an option and sees its answer (1 to 5 slides). Then they can go back and try another one. All answers lead to the same next slide.",
"El alumno la gira con un clic o con Intro. En el PDF se ven las dos caras.": "The learner flips it with a click or with Enter. In the PDF both sides are shown.",
"El alumno lo abre con el botón ☰ de la barra superior y salta a otra diapositiva. Con la navegación secuencial solo puede saltar a las ya vistas y a la siguiente. El nombre de cada diapositiva se cambia en su panel («Nombre en el menú»); por defecto es su título.": "Learners open it with the ☰ button in the top bar and jump to another slide. With sequential navigation they can only jump to slides already seen and to the next one. Each slide's name is changed in its panel («Name in the menu»); by default it is its title.",
"El alumno sigue siempre donde lo dejó.": "Learners always continue where they left off.",
"El archivo .pptx está dañado o no es válido.": "The .pptx file is damaged or not valid.",
"El archivo de proyecto está dañado.": "The project file is damaged.",
"El archivo es demasiado grande para abrirlo en el navegador.": "The file is too large to open in the browser.",
"El archivo está dañado o no es válido.": "The file is damaged or not valid.",
"El archivo está dañado.": "The file is damaged.",
"El archivo no es una presentación de PowerPoint (.pptx) válida.": "The file is not a valid PowerPoint presentation (.pptx).",
"El archivo pesa": "The file is",
"El archivo tiene extensión .pdf pero no es un PDF válido.": "The file has a .pdf extension but it is not a valid PDF.",
"El archivo tiene extensión .pptx pero no es un PowerPoint válido.": "The file has a .pptx extension but it is not a valid PowerPoint.",
"El botón «Siguiente» queda bloqueado hasta el final del vídeo y no se puede saltar hacia delante. Si el alumno vuelve otro día, se recuerda que ya lo vio.": "The «Next» button stays locked until the end of the video and it cannot be skipped forward. If the learner comes back another day, it remembers they already watched it.",
"El color principal deja poco contraste con el texto de los botones.": "The primary colour has low contrast with the button text.",
"El crédito sale aparte, en letra pequeña bajo el resultado (sirve para citar autoría de las ilustraciones). La imagen va al lado del mensaje. Si no eliges ninguna, la pantalla no lleva imagen. En un curso sin preguntas se ve la de «Si aprueba».": "The credit appears separately, in small print below the result (it is used to credit the illustrations). The image goes next to the message. If you choose none, the screen has no image. In a course without questions, the «If they pass» one is shown.",
"El cuestionario final es una sección propia: la sección nueva se añade en la diapositiva anterior.": "The final quiz is a section of its own: the new section is added on the previous slide.",
"El cuestionario final está vacío": "The final quiz is empty",
"El cuestionario final está vacío: añade al menos una pregunta con «+ Añadir pregunta al cuestionario». Sin preguntas no se puede aprobar y el curso no se puede exportar.": "The final quiz is empty: add at least one question with «+ Add question to the quiz». Without questions it cannot be passed and the course cannot be exported.",
"El cuestionario final va siempre al final.": "The final quiz always goes at the end.",
"El cuestionario inicial es un bloque propio: la sección nueva empieza detrás de «Tu itinerario».": "The initial quiz is a block of its own: the new section starts after «Your learning path».",
"El cuestionario inicial está vacío: añade al menos una pregunta o desactívalo en «Curso».": "The initial quiz is empty: add at least one question or turn it off in «Course».",
"El cuestionario inicial está vacío: añade preguntas con «+ Añadir pregunta al cuestionario inicial» y elige en cada una qué sección evalúa.": "The initial quiz is empty: add questions with «+ Add question to the initial quiz» and choose for each one which section it assesses.",
"El cuestionario inicial evalúa secciones: organiza el curso en secciones (clic derecho en una diapositiva › «Añadir sección»).": "The initial quiz assesses sections: organise the course in sections (right-click on a slide › «Add section»).",
"El cuestionario inicial necesita que el curso esté organizado en secciones.": "The initial quiz needs the course to be organised in sections.",
"El cuestionario inicial necesita secciones.": "The initial quiz needs sections.",
"El cuestionario inicial tiene": "The initial quiz has",
"El curso aún no tiene imágenes.": "The course has no images yet.",
"El curso empezará (detrás de la portada, si la hay) con un cuestionario con preguntas de cada sección. Las secciones que el alumno supere quedarán como opcionales. Puedes cambiarlo en «Curso» y deshacerlo con Ctrl+Z.": "The course will start (after the cover, if there is one) with a quiz with questions about each section. The sections the learner passes will become optional. You can change it in «Course» and undo it with Ctrl+Z.",
"El curso pasará a completarse al aprobar el cuestionario final y solo puntuarán sus preguntas. Las preguntas del resto del curso seguirán siendo de repaso. Puedes cambiarlo en «Curso» y deshacerlo con Ctrl+Z.": "The course will be completed by passing the final quiz and only its questions will be graded. The questions in the rest of the course will remain practice questions. You can change it in «Course» and undo it with Ctrl+Z.",
"El curso se completa al aprobar el cuestionario final, pero no tiene preguntas. Añade al menos una o, en «Curso», elige «Al ver todas las diapositivas».": "The course is completed by passing the final quiz, but it has no questions. Add at least one or, in «Course», choose «When all slides have been viewed».",
"El curso se completa al aprobar el cuestionario final. Se ha añadido al final la sección «Cuestionario final».": "The course is completed by passing the final quiz. The «Final quiz» section has been added at the end.",
"El curso se completa al ver todas las diapositivas y termina en «Has llegado al final». Las preguntas del curso son de repaso: ayudan a practicar y no cuentan para la nota.": "The course is completed when all slides have been viewed and ends at «You have reached the end». The course questions are for practice: they help learners practise and do not count towards the score.",
"El curso se completa al ver todas las diapositivas y termina aquí. No se puede mover; se desactiva con «Mostrar la pantalla final», arriba.": "The course is completed by viewing all slides and ends here. It cannot be moved; it is turned off with «Show the end screen», above.",
"El curso se completa al ver todas las diapositivas. Las preguntas del cuestionario pasan a ser de repaso y se conservan.": "The course is completed by viewing all slides. The quiz questions become practice questions and are kept.",
"El curso se ve en una página que se desplaza en el ordenador, la tablet y el móvil.": "The course is shown on a scrolling page on computers, tablets and phones.",
"El curso termina en esta diapositiva: se puede cambiar el texto, la imagen y el diseño, pero no mover. Al verla, el LMS recibe «completado» (si el alumno ha visto todas las diapositivas). No se envía nota.": "The course ends on this slide: you can change the text, the image and the design, but not move it. When it is viewed, the LMS receives «completed» (if the learner has viewed all the slides). No score is sent.",
"El curso tiene": "The course has",
"El curso ya tiene una pantalla de resultado (diapositiva": "The course already has a result screen (slide",
"El editor está en español y en inglés, con su ayuda. Los botones y mensajes del curso que ve el alumno pueden ir en español o en inglés.": "The editor is available in English and Spanish, with its help. The course buttons and messages your learners see can be in English or Spanish.",
"El editor y la ayuda están en español. Los botones y mensajes del curso que ve el alumno pueden ir en español o en inglés.": "The editor and its help are available in English and Spanish. The course buttons and messages your learners see can be in English or Spanish.",
"El elemento": "Element",
"El fondo es una imagen importada. Puedes añadir textos, imágenes y formas encima.": "The background is an imported image. You can add texts, images and shapes on top.",
"El lector de PDF aún se está cargando. Espera un segundo y vuelve a intentarlo.": "The PDF reader is still loading. Wait a second and try again.",
"El navegador guarda una sola copia. Si la reemplazas, se pierde, salvo que la descargues antes.": "The browser keeps only one copy. If you replace it, it is lost, unless you download it first.",
"El nombre y el icono de cada sección se cambian en su menú «⋯».": "The name and icon of each section are changed in its «⋯» menu.",
"El número o el icono del punto se ve poco sobre ese color (": "The hotspot number or icon is hard to see on that colour (",
"El orden de la lista es el orden de lectura con el teclado (Tab) y el de la numeración.": "The order of the list is the keyboard reading order (Tab) and the numbering order.",
"El paso": "Step",
"El proyecto es demasiado grande.": "The project is too large.",
"El proyecto está dañado (project.json no es válido).": "The project is damaged (project.json is not valid).",
"El proyecto tiene demasiadas diapositivas.": "The project has too many slides.",
"El punto": "Hotspot",
"El punto elegido en la miniatura": "The point chosen on the thumbnail",
"El recorrido enseña el editor, así que primero hace falta un curso abierto. Abre tu PDF o PowerPoint, o prueba con el curso de ejemplo.": "The tour shows the editor, so first you need an open course. Open your PDF or PowerPoint, or try the sample course.",
"El tema se aplica al momento a todas las diapositivas con maqueta. Los elementos usan estos colores salvo que les cambies el color a mano. Ctrl+Z deshace cada cambio.": "The theme is applied at once to all slides with a layout. Elements use these colours unless you change their colour by hand. Ctrl+Z undoes each change.",
"El texto no cabe": "The text does not fit",
"El texto no cabe en la celda: acórtalo, elige un tamaño más pequeño o una maqueta con celdas más grandes. En el curso se podrá desplazar, pero se verá cortado en el PDF.": "The text does not fit in the cell: shorten it, choose a smaller size or a layout with bigger cells. In the course it can be scrolled, but it will look cut off in the PDF.",
"El texto no cabe en la tarjeta: acórtalo, pon la imagen a un lado o de fondo, o elige una maqueta con celdas más grandes. En el curso se podrá desplazar, pero se verá cortado en el PDF.": "The text does not fit in the card: shorten it, put the image at the side or as a background, or choose a layout with bigger cells. In the course it can be scrolled, but it will look cut off in the PDF.",
"El texto se ha reducido para que quepa.": "The text has been reduced so that it fits.",
"El texto se pone claro u oscuro solo para que se lea (": "The text turns light or dark automatically so that it can be read (",
"El texto y el fondo tienen poco contraste (": "Text and background have low contrast (",
"El vídeo": "The video",
"El vídeo pesa": "The video is",
"El índice queda al principio del curso.": "The index stays at the beginning of the course.",
"El índice se muestra a partir de 3 secciones (ahora hay": "The index is shown from 3 sections on (now there are",
"El índice se pone solo detrás de la portada y se actualiza con las secciones. Para quitarlo, desmarca «Índice detrás de la portada» en «Curso».": "The index goes after the cover by itself and updates with the sections. To remove it, untick «Index after the cover» in «Course».",
"El índice va siempre detrás de la portada: no se puede mover. Para quitarlo, desmarca «Índice detrás de la portada» en «Curso».": "The index always goes after the cover: it cannot be moved. To remove it, untick «Index after the cover» in «Course».",
"Elegir archivo": "Choose a file",
"Elegir del ordenador": "Choose from the computer",
"Elegir el tamaño de letra": "Choose the font size",
"Elegir la imagen": "Choose the image",
"Elegir la imagen de fondo": "Choose the background image",
"Elegir otro archivo": "Choose another file",
"Elegir una imagen": "Choose an image",
"Elegir una portada": "Choose a poster",
"Elemento": "Element",
"Elemento movido a la celda": "Element moved to cell",
"Elemento sin título": "Untitled element",
"Elementos": "Elements",
"Elementos (": "Elements (",
"Elige cómo se recorre: diapositiva a diapositiva o en una página que se desplaza.": "Choose how it is navigated: slide by slide or on a scrolling page.",
"Elige entre «Ver el curso» y «Ver la versión accesible».": "Choose between «View the course» and «View the accessible version».",
"Elige la imagen de fondo o cambia el tipo de fondo.": "Choose the background image or change the background type.",
"Elige la imagen.": "Choose the image.",
"Elige primero la imagen.": "Choose the image first.",
"Elige su «Sección» en «¿Dónde se usa?».": "Choose its «Section» in «Where is it used?».",
"Elige un archivo WebVTT (.vtt) que empiece por «WEBVTT».": "Choose a WebVTT file (.vtt) starting with «WEBVTT».",
"Elige un archivo de vídeo.": "Choose a video file.",
"Elige una combinación de colores y tipografías, o pon los colores de tu marca. Se aplica a todo el curso.": "Choose a combination of colours and fonts, or use your brand colours. It applies to the whole course.",
"Elige una imagen PNG, JPEG, GIF o WebP.": "Choose a PNG, JPEG, GIF or WebP image.",
"Elige una imagen que ya usa el curso. Se guarda una sola vez aunque la pongas en varios sitios.": "Choose an image the course already uses. It is stored only once even if you put it in several places.",
"Elige una sección…": "Choose a section…",
"Eliminar": "Delete",
"Eliminar el elemento": "Delete the element",
"Eliminar la diapositiva": "Delete the slide",
"Eliminar la diapositiva…": "Delete the slide…",
"Eliminar la opción": "Delete option",
"Eliminar la sección y sus": "Delete the section and its",
"Eliminar la sección…": "Delete the section…",
"Eliminar solo la sección": "Delete only the section",
"Eliminar todo": "Delete everything",
"Elipse": "Ellipse",
"Empieza tu curso": "Start your course",
"En cada intento, las preguntas del cuestionario y sus opciones salen en otro orden (las de verdadero o falso mantienen el suyo).": "In each attempt, the quiz questions and their options appear in a different order (true or false questions keep theirs).",
"En cuántas celdas se divide la diapositiva. En el móvil las celdas se apilan en este orden.": "How many cells the slide is divided into. On phones, cells are stacked in this order.",
"En el PDF se verá cortado el texto de": "In the PDF the text will be cut off in",
"En el cuestionario final solo puede haber preguntas.": "Only questions can go in the final quiz.",
"En el cuestionario inicial solo puede haber preguntas.": "Only questions can go in the initial quiz.",
"En el curso SCORM sí se puede desplazar. Acórtalo, usa un tamaño de texto más pequeño o una celda más grande.": "In the SCORM course it can be scrolled. Shorten it, use a smaller text size or a bigger cell.",
"En el curso, el vídeo se muestra siempre por encima de los demás elementos de la diapositiva.": "In the course, the video is always shown above the other elements of the slide.",
"En el móvil puedes revisar el curso, verlo en la vista previa y exportarlo. Para editar con comodidad, usa un ordenador o una tablet.": "On a phone you can review the course, see it in the preview and export it. To edit comfortably, use a computer or a tablet.",
"En este navegador": "In this browser",
"En lo superado, los aciertos cuentan para la nota": "In what is passed, correct answers count towards the score",
"En los tres casos, el alumno puede cambiar con el botón «Modo accesible» dentro del curso.": "In all three cases, learners can switch with the «Accessible mode» button inside the course.",
"En móvil y tablet, abrir en página vertical": "On phones and tablets, open as a vertical page",
"En qué se diferencia de otras opciones": "How it differs from other options",
"En una diapositiva con maqueta, pulsa el «+» de una celda vacía y elige qué poner: texto, imagen, vídeo, tarjeta, pregunta, zonas sensibles, infografía, decisión o pasos. En el lienzo libre tienes encima la barra Texto, Imagen, Forma y Vídeo.": "On a slide with a layout, press the «+» of an empty cell and choose what to put: text, image, video, card, question, hotspots, infographic, decision or steps. On the free canvas you have the Text, Image, Shape and Video bar at the top.",
"En una página que se desplaza": "On a single scrolling page",
"Encabezado": "Heading",
"Encajar sin recortar": "Fit without cropping",
"Enlace": "Link",
"Enlace (Ctrl+K)": "Link (Ctrl+K)",
"Enlace de YouTube o Vimeo": "YouTube or Vimeo link",
"Enlace de todo el cuadro": "Link for the whole box",
"Enlace guardado. Se abre en una pestaña nueva.": "Link saved. It opens in a new tab.",
"Enlace · Ctrl+K": "Link · Ctrl+K",
"Enlace:": "Link:",
"Entendido": "Got it",
"Entre": "Between",
"Enunciado": "Question text",
"Enviado al fondo.": "Sent to back.",
"Enviar": "Send",
"Enviar al fondo": "Send to back",
"Es decorativa": "It is decorative",
"Es decorativo: en el móvil y en el modo accesible no se muestra.": "It is decorative: it is not shown on phones or in accessible mode.",
"Es el nombre que leen los lectores de pantalla.": "It is the name screen readers read out.",
"Es la primera sección.": "It is the first section.",
"Es la primera: la nota sale solo de las preguntas del cuestionario.": "It is the first one: the score comes only from the quiz questions.",
"Es la última sección.": "It is the last section.",
"Es la única diapositiva de la respuesta": "It is the only slide of answer",
"Es la única diapositiva de su respuesta: añade otra antes de moverla": "It is the only slide of its answer: add another one before moving it",
"Es la única diapositiva de «": "It is the only slide in «",
"Es la única sección con diapositivas: se quita la sección y las diapositivas se quedan.": "It is the only section with slides: the section is removed and the slides stay.",
"Es lo primero que ve el alumno al llegar al cuestionario final.": "It is the first thing the learner sees when reaching the final quiz.",
"Es lo primero que ve el alumno. Después responde a las preguntas de cada sección y ve «Tu itinerario».": "It is the first thing the learner sees. Then they answer the questions about each section and see «Your learning path».",
"Es lo que ve el alumno al terminar el cuestionario final.": "It is what the learner sees after finishing the final quiz.",
"Es un PowerPoint antiguo (.ppt). Ábrelo en PowerPoint y guárdalo como .pptx (o como PDF) para importarlo.": "It is an old PowerPoint (.ppt). Open it in PowerPoint and save it as .pptx (or as PDF) to import it.",
"Es un documento de Word. Guárdalo como PDF desde Word y arrastra el PDF.": "It is a Word document. Save it as PDF from Word and drag the PDF here.",
"Es un paquete SCORM ya exportado (.zip). La herramienta no puede abrirlo para editarlo: abre el proyecto (.lienzoo) que guardaste o vuelve a importar el PDF o el PowerPoint original.": "It is an already exported SCORM package (.zip). The tool cannot open it for editing: open the project (.lienzoo) you saved or import the original PDF or PowerPoint again.",
"Es una foto en formato HEIC o AVIF (el de muchos móviles), que no se admite. Guárdala o expórtala como JPG o PNG y vuelve a intentarlo.": "It is a HEIC or AVIF photo (the format of many phones), which is not supported. Save or export it as JPG or PNG and try again.",
"Esa barra (Texto, Imagen, Forma, Vídeo) solo aparece en las diapositivas de lienzo libre. En una diapositiva con maqueta, usa el «+» de una celda vacía.": "That bar (Text, Image, Shape, Video) only appears on free canvas slides. On a slide with a layout, use the «+» of an empty cell.",
"Escribe el enunciado.": "Write the question text.",
"Escribe el título": "Write the title",
"Escribe el texto": "Write the text",
"Has visto todas las páginas del curso. Pulsa «Terminar» para cerrar.": "You have viewed all the pages of the course. Press «Finish» to close.",
"Escribe el texto alternativo de la imagen (es obligatorio).": "Write the alternative text of the image (it is required).",
"Escribe el texto alternativo o marca «Es decorativa».": "Write the alternative text or tick «It is decorative».",
"Escribe el texto de la opción marcada como «Correcta».": "Write the text of the option marked as «Correct».",
"Escribe la dirección (https://…).": "Type the address (https://…).",
"Escribe la dirección (https://…). Se abre en una pestaña nueva.": "Type the address (https://…). It opens in a new tab.",
"Escribe su texto alternativo.": "Write its alternative text.",
"Escribe tu pregunta": "Type your question",
"Escribir dentro de la forma": "Type inside the shape",
"Escribir los textos alternativos y subtítulos de tu contenido.": "Writing the alternative texts and subtitles of your content.",
"Escudo": "Shield",
"Escuela": "School",
"Ese archivo no es un PDF ni un PowerPoint (.pptx).": "That file is not a PDF or a PowerPoint (.pptx).",
"Ese archivo no es un PDF ni un PowerPoint (.pptx). Elige un PDF o un archivo .pptx para continuar.": "That file is not a PDF or a PowerPoint (.pptx). Choose a PDF or .pptx file to continue.",
"Ese archivo no es un vídeo MP4 ni WebM (se comprueba su contenido, no la extensión).": "That file is not an MP4 or WebM video (its content is checked, not the extension).",
"Ese archivo no es una imagen válida. Elige una imagen JPG, PNG, WebP o GIF.": "That file is not a valid image. Choose a JPG, PNG, WebP or GIF image.",
"Ese enlace no es de un vídeo de YouTube o Vimeo. Copia la dirección del vídeo (por ejemplo https://www.youtube.com/watch?v=… o https://vimeo.com/…).": "That link is not a YouTube or Vimeo video. Copy the video address (for example https://www.youtube.com/watch?v=… or https://vimeo.com/…).",
"Ese formato no es compatible. Elige un PDF o un archivo .pptx para continuar.": "That format is not supported. Choose a PDF or .pptx file to continue.",
"Ese vídeo usa un códec que no todos los navegadores reproducen. Conviértelo a MP4 con H.264 y AAC (o WebM con VP9 y Opus).": "That video uses a codec that not all browsers play. Convert it to MP4 with H.264 and AAC (or WebM with VP9 and Opus).",
"Eso aparece en pantalla cuando haces el paso anterior (por ejemplo, al elegir el archivo o al pulsar el botón que abre la ventana). Hazlo y vuelve a pulsar «Muéstramelo».": "That appears on screen when you do the previous step (for example, when choosing the file or pressing the button that opens the window). Do it and press «Show me» again.",
"Eso está dentro del editor. Abre primero un PDF o un PowerPoint, empieza un curso con maquetas o abre el curso de ejemplo.": "That is inside the editor. First open a PDF or a PowerPoint, start a course with layouts or open the sample course.",
"Eso está en la página de inicio de la herramienta. Para volver, cierra el editor con la X de arriba a la derecha (guarda antes el proyecto si quieres conservarlo).": "That is on the tool's home page. To go back, close the editor with the X at the top right (save the project first if you want to keep it).",
"Espacio": "Space",
"Espacio entre las celdas y alrededor.": "Space between cells and around them.",
"Español o inglés": "English or Spanish",
"Esta diapositiva": "This slide",
"Esta diapositiva ya tiene una decisión (una por diapositiva).": "This slide already has a decision (one per slide).",
"Esta opción no tiene texto: el alumno la elige por la imagen, y quien usa un lector de pantalla oye este texto. Describe lo que la distingue.": "This option has no text: the learner chooses it by the image, and screen reader users hear this text. Describe what makes it different.",
"Esta página solo tiene texto": "This page only has text",
"Estas imágenes no tienen texto alternativo y se exportarán como decorativas (quien usa un lector de pantalla no sabrá qué muestran):": "These images have no alternative text and will be exported as decorative (screen reader users will not know what they show):",
"Este PDF está protegido con contraseña. Quita la protección y vuelve a intentarlo.": "This PDF is password-protected. Remove the protection and try again.",
"Este PDF no tiene texto seleccionable (parece escaneado). El curso funcionará, pero conviene escribir un texto alternativo en cada diapositiva para los lectores de pantalla.": "This PDF has no selectable text (it seems scanned). The course will work, but you should write an alternative text on each slide for screen readers.",
"Este archivo no es un proyecto de Lienzoo (o es de una versión no compatible).": "This file is not a Lienzoo project (or it is from an unsupported version).",
"Este archivo no es un proyecto de Lienzoo.": "This file is not a Lienzoo project.",
"Este cuadro viene del PowerPoint con formato mixto. Al cambiar el texto o el formato se unifica.": "This box comes from PowerPoint with mixed formatting. Changing the text or the format unifies it.",
"Este curso tiene que ser accesible": "This course must be accessible",
"Este navegador no permite la copia automática (por ejemplo, en una ventana de incógnito).": "This browser does not allow the automatic copy (for example, in an incognito window).",
"Este navegador no puede reproducir ese vídeo (puede estar dañado o usar un códec no compatible). Conviértelo a MP4 con H.264 y AAC.": "This browser cannot play that video (it may be damaged or use an unsupported codec). Convert it to MP4 with H.264 and AAC.",
"Este navegador no puede reproducir ese vídeo: parece dañado o incompleto.": "This browser cannot play that video: it seems damaged or incomplete.",
"Este proyecto se hizo con una versión más nueva de la herramienta. Recarga la página (Ctrl+F5) para usar la última versión y vuelve a abrirlo.": "This project was made with a newer version of the tool. Reload the page (Ctrl+F5) to use the latest version and open it again.",
"Este punto está casi encima del punto": "This hotspot is almost on top of hotspot",
"Estilo": "Style",
"Estirar a la caja": "Stretch to the box",
"Estrella": "Star",
"Estructura": "Structure",
"Está dentro de una respuesta de una decisión: solo puede ser de repaso (no cuenta para la nota).": "It is inside a decision answer: it can only be a practice question (it does not count towards the score).",
"Euro": "Euro",
"Evaluación": "Assessment",
"Exportar": "Export",
"Exportar igualmente": "Export anyway",
"F2 o doble clic": "F2 or double-click",
"Falta alt": "Alt missing",
"Falta descripción": "Description missing",
"Falta el texto alternativo: sin él no se puede exportar.": "The alternative text is missing: without it the course cannot be exported.",
"Falta elegir la sección: sin ella no se puede exportar.": "The section is missing: without it the course cannot be exported.",
"Falta transcripción": "Transcript missing",
"Faltan descripciones": "Descriptions missing",
"Fijo": "Fixed",
"Fijo: no se mueve ni se borra. Se quita desmarcando «Índice detrás de la portada» en «Curso».": "Fixed: it does not move and cannot be deleted. It is removed by unticking «Index after the cover» in «Course».",
"Fijo: siempre la última diapositiva": "Fixed: always the last slide",
"Filtro": "Filter",
"Final del curso": "End of the course",
"Final · puntúa": "Final · graded",
"Flecha abajo": "Down arrow",
"Flecha arriba": "Up arrow",
"Flecha derecha": "Right arrow",
"Flecha diagonal": "Diagonal arrow",
"Flecha diagonal abajo": "Diagonal down arrow",
"Flecha izquierda": "Left arrow",
"Flechas (elemento seleccionado)": "Arrows (selected element)",
"Flechas (punto de una zona sensible)": "Arrows (hotspot point)",
"Flechas: mover. Ctrl más flechas: cambiar tamaño. Intro: editar el texto. Suprimir: eliminar. Escape: quitar la selección.": "Arrows: move. Ctrl plus arrows: resize. Enter: edit the text. Delete: remove. Escape: clear the selection.",
"Fondo": "Background",
"Fondo (código)": "Background (code)",
"Fondo de esta diapositiva": "Background of this slide",
"Fondo del anverso": "Front background",
"Fondo del curso": "Course background",
"Fondo del curso:": "Course background:",
"Fondo del elemento": "Element background",
"Fondo del reverso": "Back background",
"Fondos predefinidos": "Preset backgrounds",
"Fonendo": "Stethoscope",
"Forma": "Shape",
"Forma con texto": "Shape with text",
"Forma importada": "Imported shape",
"Formato del texto": "Text format",
"Formatos de exportación": "Export formats",
"Geométrico": "Geometric",
"Gracias por decírmelo.": "Thank you for telling me.",
"Gracias, lo leeré.": "Thank you, I will read it.",
"Graduación": "Graduation",
"Grande": "Large",
"Gratis": "Free",
"Gratis con límites o de pago": "Free with limits or paid",
"Gratis o de pago": "Free or paid",
"Gratis, sin registro y sin marcas de agua": "Free, no sign-up and no watermarks",
"Grosor": "Thickness",
"Gráfico circular": "Pie chart",
"Gráfico de barras": "Bar chart",
"Gráfico de líneas": "Line chart",
"Gráficos que no son de columnas ni de barras, SmartArt, ecuaciones y objetos incrustados (Excel, OLE).": "Charts other than column and bar charts, SmartArt, equations and embedded objects (Excel, OLE).",
"Guarda el archivo .lienzoo en tu ordenador": "Saves the .lienzoo file on your computer",
"Guarda la página y las respuestas: al volver, el alumno sigue en el mismo punto.": "It saves the page and the answers: when learners come back, they continue at the same point.",
"Guardado": "Saved",
"Guardado en este navegador ·": "Saved in this browser ·",
"Guardado solo en este navegador": "Saved only in this browser",
"Guardando el proyecto": "Saving the project",
"Guardando…": "Saving…",
"Guardar ajustes": "Save settings",
"Guardar automáticamente en este navegador": "Save automatically in this browser",
"Guardar cambios": "Save changes",
"Guardar el color elegido como color personalizado": "Save the chosen colour as a custom colour",
"Guardar el color elegido como personalizado": "Save the chosen colour as custom",
"Guardar el proyecto en tu ordenador": "Save the project on your computer",
"Guíame paso a paso": "Guide me step by step",
"Has borrado la respuesta correcta: marca otra.": "You have deleted the correct answer: mark another one.",
"Has exportado el SCORM, pero el proyecto no está descargado.": "You have exported the SCORM, but the project is not downloaded.",
"Hay": "There are",
"Hay que abrir todos los puntos para avanzar": "All hotspots must be opened to move on",
"Hay que ver todos los elementos para avanzar": "All elements must be viewed to move on",
"Hay texto que no cabe": "There is text that does not fit",
"Hay una copia en este navegador, pero es provisional: se pierde si borras el historial o cambias de ordenador.": "There is a copy in this browser, but it is temporary: it is lost if you clear your history or change computers.",
"Haz clic en la imagen para añadir un punto; arrástralo para recolocarlo. Con el teclado: selecciona el punto y usa las flechas (Mayús + flechas para moverlo más).": "Click on the image to add a hotspot; drag it to reposition it. With the keyboard: select the hotspot and use the arrows (Shift + arrows to move it further).",
"Haz clic para añadir un punto": "Click to add a hotspot",
"He resaltado «": "I have highlighted «",
"Hecho": "Done",
"Hecho, siguiente": "Done, next",
"Herramienta": "Tool",
"Herramienta de uso gratuito. Lienzoo no garantiza su compatibilidad con todas las plataformas de formación ni se responsabiliza del contenido que cada persona crea con ella.": "Free-to-use tool. Lienzoo does not guarantee compatibility with every learning platform and is not responsible for the content each person creates with it.",
"Herramienta gratuita": "Free tool",
"Herramientas automáticas": "Automated tools",
"Herramientas de autor de escritorio": "Desktop authoring tools",
"Herramientas de la diapositiva": "Slide tools",
"Hoja": "Leaf",
"Hojas": "Leaves", "Imagen propia": "Own image", "Fondo predefinido": "Ready-made background",
"IA y aprendizaje con mirada humana": "AI and learning with a human touch",
"Icono": "Icon",
"Icono de la sección…": "Section icon…",
"Icono de «": "Icon for «",
"Iconos": "Icons",
"Iconos de Lucide (licencia ISC), incluidos en la herramienta.": "Lucide icons (ISC licence), included in the tool.",
"Idea": "Idea",
"Idioma": "Language",
"Idioma de esta herramienta": "Language of this tool",
"Idioma de los botones": "Button language",
"Idioma de los botones del curso": "Course button language",
"Idiomas": "Languages",
"Imagen": "Image",
"Imagen + texto": "Image + text",
"Imagen añadida.": "Image added.",
"Imagen con texto": "Image with text",
"Imagen dañada": "Damaged image",
"Imagen de la opción": "Image of option",
"Imagen de «Has llegado al final»": "«You have reached the end» image",
"Imagen de «No superado»": "«Not passed» image",
"Imagen de «Superado»": "«Passed» image",
"Imagen decorativa (no aporta información)": "Decorative image (it adds no information)",
"Imagen decorativa: los lectores de pantalla la saltarán.": "Decorative image: screen readers will skip it.",
"Imagen del anverso": "Front image",
"Imagen del curso elegida.": "Course image chosen.",
"Imagen del detalle": "Detail image",
"Imagen del enunciado": "Question image",
"Imagen del reverso": "Back image",
"Imagen demasiado grande": "Image too large",
"Imagen quitada.": "Image removed.",
"Imagen si acierta": "Image if correct",
"Imagen si falla": "Image if wrong",
"Importa PDF y PowerPoint": "Imports PDF and PowerPoint",
"Importa un PDF o un PowerPoint, añade preguntas con nota y descarga un paquete SCORM 1.2 listo para Moodle, Chamilo, Canvas o TalentLMS. Todo ocurre en tu navegador: tu documento no sale de tu ordenador.": "Import a PDF or a PowerPoint, add graded questions and download a SCORM 1.2 package ready for Moodle, Chamilo, Canvas or TalentLMS. Everything happens in your browser: your document never leaves your computer.",
"Importa un PDF o un PowerPoint, añade preguntas con nota y descarga un paquete SCORM 1.2 listo para Moodle, Chamilo, Canvas o TalentLMS.": "Import a PDF or a PowerPoint, add graded questions and download a SCORM 1.2 package ready for Moodle, Chamilo, Canvas or TalentLMS.",
"Importación terminada con avisos": "Import finished with warnings",
"Importar": "Import",
"Imágenes de la pantalla de resultado": "Result screen images",
"Imágenes del curso": "Course images",
"Imágenes del curso:": "Course images:",
"Imágenes en formato EMF/WMF/TIFF y formas personalizadas (se aproximan a rectángulos).": "Images in EMF/WMF/TIFF format and custom shapes (they are approximated as rectangles).",
"Incorrecto": "Incorrect",
"Infografía": "Infographic",
"Infografía cambiada a": "Infographic changed to",
"Infografías": "Infographics",
"Información": "Information",
"Inicial · puntúa": "Initial · graded",
"Instalación": "Installation",
"Intensidad del velo (%)": "Overlay intensity (%)",
"Intensidad del velo (%) (deslizador)": "Overlay intensity (%) (slider)",
"Intentos": "Attempts",
"Intentos:": "Attempts:",
"Interacciones (tarjetas, zonas sensibles, infografías, pasos)": "Interactions (cards, hotspots, infographics, steps)",
"Interactivos": "Interactive",
"Intro (forma seleccionada)": "Enter (selected shape)",
"Intro: plegar o desplegar. F2: cambiar el nombre. Alt + flechas: mover la sección. Suprimir: eliminarla. Mayús + F10: más opciones.": "Enter: collapse or expand. F2: rename. Alt + arrows: move the section. Delete: delete it. Shift + F10: more options.",
"Ir a la decisión": "Go to the decision",
"Ir a la diapositiva": "Go to slide",
"Ir a la diapositiva anterior o siguiente": "Go to the previous or next slide",
"Ir a la herramienta": "Skip to the tool",
"Ir a la opción": "Go to the option",
"Ir a la pregunta": "Go to the question",
"Ir a la primera": "Go to the first one",
"Ir al cuestionario": "Go to the quiz",
"Ir al cuestionario inicial": "Go to the initial quiz",
"Ir allí": "Go there",
"Itinerario": "Learning path",
"Izquierda": "Left",
"La copia no tiene los vídeos de archivo: no cabían en el navegador.": "The copy does not have the file videos: they did not fit in the browser.",
"La decisión no cuenta para la nota. El alumno solo recorre la respuesta que elige (y las que quiera probar después).": "The decision does not count towards the score. The learner only goes through the answer they choose (and the ones they want to try afterwards).",
"La decisión no se puede duplicar.": "The decision cannot be duplicated.",
"La decisión ya está ahí.": "The decision is already there.",
"La decisión ya está al final del curso.": "The decision is already at the end of the course.",
"La decisión ya está al principio del curso.": "The decision is already at the beginning of the course.",
"La diapositiva": "Slide",
"La diapositiva ya está ahí.": "The slide is already there.",
"La dirección debe empezar por https:// o http://.": "The address must start with https:// or http://.",
"La dirección tiene que empezar por https:// o http://.": "The address must start with https:// or http://.",
"Lienzoo se mejora cada semana, así que algo puede fallar. Revisa tu curso en la vista previa y en tu plataforma antes de publicarlo. ¿Ves un fallo?": "Lienzoo is improved every week, so something may go wrong. Check your course in the preview and in your platform before publishing it. Found a bug?",
"La guardas donde quieras, la abres en otro ordenador o se la envías a alguien.": "You keep it wherever you want, open it on another computer or send it to someone.",
"La imagen llena la cara y lleva un velo para que el texto se lea bien (contraste WCAG AA).": "The image fills the side and has an overlay so that the text reads well (WCAG AA contrast).",
"La imagen mide": "The image is",
"La imagen pesa": "The image is",
"La imagen pesa más de": "The image is larger than",
"La imagen tiene demasiados píxeles. El máximo es": "The image has too many pixels. The maximum is",
"La mejor": "The best one",
"La nota mínima es 0 %: el alumno aprobará siempre, acierte o no.": "The passing score is 0%: the learner will always pass, right or wrong.",
"La nota mínima no puede quedar vacía: sigue en": "The passing score cannot be empty: it stays at",
"La nueva maqueta tiene menos celdas: se eliminarán": "The new layout has fewer cells: this will delete",
"La opción": "Option",
"La pantalla de resultado del cuestionario final no se puede eliminar.": "The final quiz result screen cannot be deleted.",
"La pantalla de resultado va siempre al final del cuestionario.": "The result screen always goes at the end of the quiz.",
"La planta queda a la": "The plant is on the",
"La portada va siempre delante del índice: no se duplica. Puedes añadir otra diapositiva detrás del índice.": "The cover always goes before the index: it is not duplicated. You can add another slide after the index.",
"La portada va siempre delante del índice: no se puede mover. Para cambiar de portada, desmarca «Índice detrás de la portada» en «Curso», coloca la nueva al principio y vuelve a marcarlo.": "The cover always goes before the index: it cannot be moved. To change the cover, untick «Index after the cover» in «Course», put the new one at the beginning and tick it again.",
"La pregunta cuenta para la nota.": "The question counts towards the score.",
"La pregunta está en el cuestionario final: ahora puntúa.": "The question is in the final quiz: it is now graded.",
"La pregunta está en el cuestionario inicial.": "The question is in the initial quiz.",
"La pregunta ha salido del cuestionario final: ahora es de repaso.": "The question has left the final quiz: it is now a practice question.",
"La pregunta ha salido del cuestionario inicial: ahora es de repaso.": "The question has left the initial quiz: it is now a practice question.",
"La presentación del cuestionario final no se puede eliminar. Para quitar el cuestionario, en «Curso» elige «Al ver todas las diapositivas».": "The final quiz introduction cannot be deleted. To remove the quiz, choose «When all slides have been viewed» in «Course».",
"La presentación del cuestionario final va siempre al final: no se puede mover.": "The final quiz introduction always goes at the end: it cannot be moved.",
"La presentación del cuestionario inicial no se puede eliminar. Para quitar el cuestionario, desactívalo en «Curso».": "The initial quiz introduction cannot be deleted. To remove the quiz, turn it off in «Course».",
"La presentación del cuestionario inicial va siempre al principio del curso (detrás de la portada, si la hay): no se puede mover.": "The initial quiz introduction always goes at the beginning of the course (after the cover, if there is one): it cannot be moved.",
"La presentación no tiene diapositivas.": "The presentation has no slides.",
"La presentación tiene": "The presentation has",
"La sección «": "Section «",
"La segunda vez y siguientes, el alumno elige si empieza desde el principio o sigue donde lo dejó. Si empieza desde el principio, se borra su avance y vuelve a tener todos los intentos; la plataforma conserva su nota hasta que termine otra vez.": "The second time and after, learners choose whether to start from the beginning or continue where they left off. If they start from the beginning, their progress is deleted and they get all their attempts back; the platform keeps their score until they finish again.",
"La ve siempre (sin preguntas en el cuestionario)": "Always sees it (no questions in the quiz)",
"La ve siempre («No se puede saltar»)": "Always sees it («Cannot be skipped»)",
"La última": "The last one",
"Larga": "Long",
"Las dos": "Both",
"Las preguntas aparecen sin la respuesta correcta marcada.": "Questions appear without the correct answer marked.",
"Las preguntas del cuestionario van en la sección «Cuestionario inicial», al principio del curso; cada una dice qué sección evalúa. Para que una sección se vea siempre, márcala «No se puede saltar» (clic derecho en el nombre de la sección).": "The quiz questions go in the «Initial quiz» section, at the beginning of the course; each one says which section it assesses. To make a section always visible, mark it «Cannot be skipped» (right-click on the section name).",
"Las respuestas cortas funcionan mejor: el alumno vuelve antes al curso y le apetece probar otras opciones.": "Short answers work better: the learner gets back to the course sooner and feels like trying other options.",
"Las respuestas tienen longitudes muy distintas (de": "The answers have very different lengths (from",
"Las secciones como tarjetas, cada una con su icono.": "Sections as cards, each with its own icon.",
"Las tarjetas que giran aparecen con sus dos caras.": "Flip cards appear with both sides.",
"Las tipografías que no estén instaladas en tu ordenador se sustituyen por otras parecidas.": "Fonts that are not installed on your computer are replaced by similar ones.",
"Leer el artículo completo": "Read the full article",
"Leyendo diapositiva": "Reading slide",
"Libre": "Free",
"Libro": "Book",
"Libro abierto": "Open book",
"Lienzo libre": "Free canvas",
"Lista": "List",
"Lista con viñetas": "Bulleted list",
"Lista numerada": "Numbered list",
"Lista revisada": "Checked list",
"Listo:": "Done:",
"Llave": "Key",
"Llevas un rato sin descargar el proyecto.": "You have not downloaded the project for a while.",
"Lo comprobamos con herramientas automáticas (axe) y recorriendo los cursos solo con teclado. Todavía no la han revisado personas usuarias de lectores de pantalla: lo haremos y lo contaremos aquí. No tiene ninguna certificación.": "We check it with automated tools (axe) and by going through the courses with the keyboard only. It has not yet been reviewed by screen reader users: we will do it and report it here. It has no certification.",
"Lo de Lienzoo está comprobado en la herramienta. Las otras columnas describen lo habitual en cada tipo de herramienta y pueden variar.": "The Lienzoo column has been checked in the tool. The other columns describe what is usual for each type of tool and may vary.",
"Es el texto de la página: lo leen los lectores de pantalla, sale en «Ver texto» y, en el modo accesible, debajo de la imagen. La primera línea es el título. Los textos que añadas se incluyen solos.": "This is the text of the page: screen readers read it, it appears in «View text» and, in accessible mode, below the image. The first line is the title. Any text you add is included automatically.",
"Para una lista, empieza cada línea con «• » o «1. ». Para una tabla, escribe cada fila así: | Día | Persona | y, debajo de la primera, | --- | --- | si es el encabezado.": "For a list, start each line with «• » or «1. ». For a table, write each row like this: | Day | Person | and, below the first one, | --- | --- | if it is the header.",
"Esta página parece tener una tabla. El PDF no guarda sus filas y columnas: revisa el texto y escríbela como tabla.": "This page seems to have a table. The PDF does not store its rows and columns: check the text and write it as a table.",
"Tabla": "Table",
"Orden en que se lee": "Reading order",
"De arriba abajo y de izquierda a derecha; las imágenes, al final. Para cambiarlo, mueve los elementos en la diapositiva.": "From top to bottom and from left to right; images, at the end. To change it, move the elements on the slide.",
"Las cifras del gráfico salen sueltas en el texto de la página. Si ya las cuentas aquí, bórralas de «Texto para lectores de pantalla».": "The figures of the chart appear loose in the text of the page. If you already give them here, delete them from «Text for screen readers».",
"1 página parece tener una tabla. El PDF no guarda sus filas y columnas: revisa su texto en «Accesibilidad» para que se entienda con un lector de pantalla.": "1 page seems to have a table. The PDF does not store its rows and columns: check its text in «Accessibility» so that it makes sense with a screen reader.",
"Vídeo sin subtítulos": "Video without subtitles",
"Parece tener una tabla: revisa su texto": "It seems to have a table: check its text",
"Lo que depende de ti": "What depends on you",
"Lo que se ve, entre [corchetes].": "What is shown, in [square brackets].",
"Los botones y mensajes que ve el alumno están en español («Siguiente», «Anterior»…). No cambia el texto que has escrito. Puedes cambiarlo después en «Curso» › «Idiomas del curso» › «Idioma original».": "The buttons and messages your learners see are in Spanish («Siguiente», «Anterior»…). This does not change the text you wrote. You can change it later in «Course» › «Course languages» › «Original language».",
"Los datos se ponen solos y el alumno los ve junto al botón «Empezar el cuestionario»:": "The details are filled in automatically and the learner sees them next to the «Start the quiz» button:",
"Los pasos": "Steps",
"Los pasos aparecen de uno en uno y, cuando han salido todos, sus textos. Toda la animación dura como máximo 5 segundos (si hay muchos pasos, se acorta el tiempo entre ellos). No se anima si el alumno tiene activado «reducir movimiento» en su sistema o el modo accesible.": "Steps appear one by one and, when all have appeared, their texts. The whole animation lasts at most 5 seconds (if there are many steps, the time between them is shortened). It is not animated if the learner has «reduce motion» turned on in their system or accessible mode.",
"Los reintentos dependen también del LMS: algunas plataformas abren un intento nuevo cada vez que el alumno entra, o no dejan repetir un curso ya aprobado. Revisa la configuración de la actividad en tu plataforma.": "Retakes also depend on the LMS: some platforms open a new attempt every time the learner enters, or do not allow repeating a course already passed. Check the activity settings in your platform.",
"Los subtítulos deben ser un archivo WebVTT (.vtt) que empiece por «WEBVTT».": "Subtitles must be a WebVTT file (.vtt) starting with «WEBVTT».",
"Los subtítulos no tienen texto.": "The subtitles have no text.",
"Los vídeos son demasiado grandes": "The videos are too large",
"Luna": "Moon",
"Lápiz": "Pencil",
"Línea a todo el ancho": "Full-width line",
"Línea de tiempo": "Timeline",
"Línea y porcentaje": "Line and percentage",
"MB de vídeo (ya lleva": "MB of video (it already has",
"MB de vídeo por curso y se han dejado como imagen. Puedes enlazarlos desde YouTube o Vimeo.": "MB of video per course and have been left as an image. You can link them from YouTube or Vimeo.",
"MB de vídeo. Puedes enlazarlos desde YouTube o Vimeo.": "MB of video. You can link them from YouTube or Vimeo.",
"MB se han dejado como imagen.": "MB have been left as an image.",
"MB si es un PDF).": "MB if it is a PDF).",
"MB. Redúcela o elige otra.": "MB. Reduce it or choose another one.",
"MP4 o WebM de tu ordenador (el MP4 normal, H.264 y AAC, que sacan casi todos los móviles y editores), hasta 200 MB (500 MB en todo el curso). Va dentro del paquete SCORM y funciona sin internet.": "MP4 or WebM from your computer (the usual MP4, H.264 and AAC, that almost all phones and editors produce), up to 200 MB (500 MB for the whole course). It goes inside the SCORM package and works offline.",
"Maletín": "Briefcase",
"Manchas": "Blots",
"Mano": "Hand",
"Mantener el diseño": "Keep the design",
"Mapa": "Map",
"Maqueta": "Layout",
"Maqueta cambiada:": "Layout changed:",
"Maqueta:": "Layout:",
"Maquetas": "Layouts",
"Maquetas usadas recientemente": "Recently used layouts",
"Marca cuál es la respuesta correcta.": "Mark which answer is correct.",
"Marcador": "Bookmark",
"Marcar «No se puede saltar»": "Mark «Cannot be skipped»",
"Marcas de agua": "Watermarks",
"Marco": "Frame",
"Martillo": "Hammer",
"Me gusta": "Like",
"Medalla": "Medal",
"Mediano": "Medium",
"Megáfono": "Megaphone",
"Menos": "Minus",
"Mensaje": "Message",
"Menú del curso": "Course menu",
"Micrófono": "Microphone",
"Miniatura no dibujada:": "Thumbnail not drawn:",
"Minimizar": "Minimise",
"Minimizar el asistente": "Minimise the assistant",
"Mira cómo queda un curso hecho con la herramienta": "See what a course made with the tool looks like",
"Modo accesible en el curso: orden de lectura lineal y botón «Ver texto».": "Accessible mode in the course: linear reading order and a «View text» button.",
"Monstera y pilea": "Monstera and pilea",
"Mostrar el menú ☰ con las secciones y las diapositivas": "Show the ☰ menu with sections and slides",
"Mostrar icono": "Show icon",
"Mostrar la imagen entera": "Show the whole image",
"Mostrar la respuesta correcta al corregir": "Show the correct answer when checking",
"Mostrar “Creado con Lienzoo” en el pie": "Show “Made with Lienzoo” in the footer",
"Mover a la celda": "Move to cell",
"Mover a la rama": "Move to the branch",
"Mover a la rama…": "Move to the branch…",
"Mover a otra rama o sacarla de la respuesta": "Move to another branch or take it out of the answer",
"Mover al cuestionario": "Move to the quiz",
"Mover al cuestionario final": "Move to the final quiz",
"Mover al cuestionario inicial": "Move to the initial quiz",
"Mover al otro lado": "Move to the other side",
"Mover a…": "Move to…",
"Mover el asistente al otro lado": "Move the assistant to the other side",
"Mover el elemento; con Mayús, de 10 en 10": "Move the element; with Shift, 10 at a time",
"Mover el punto; con Mayús, más rápido": "Move the hotspot; with Shift, faster",
"Mover la decisión": "Move decision",
"Mover la decisión a…": "Move the decision to…",
"Mover la decisión con sus respuestas": "Move the decision with its answers",
"Mover la diapositiva": "Move the slide",
"Mover la diapositiva antes": "Move the slide earlier",
"Mover la diapositiva antes o después": "Move the slide earlier or later",
"Mover la diapositiva de la respuesta": "Move the slide of answer",
"Mover la diapositiva después": "Move the slide later",
"Mover la pregunta": "Move question",
"Mover la sección abajo": "Move the section down",
"Mover la sección arriba": "Move the section up",
"Movida a la rama": "Moved to branch",
"Movida al cuestionario final": "Moved to the final quiz",
"Movida al cuestionario inicial": "Moved to the initial quiz",
"Movida al final de «": "Moved to the end of «",
"Movida al final del contenido": "Moved to the end of the content",
"Movida dentro de la respuesta": "Moved inside answer",
"Movida junto a las preguntas de «": "Moved next to the questions of «",
"Movimiento deshecho; lo demás que has cambiado se conserva.": "Move undone; everything else you changed is kept.",
"Muchos idiomas": "Many languages",
"Muestra la nota, si ha aprobado y, si quedan intentos, el botón para volver a intentarlo.": "It shows the score, whether the learner passed and, if there are attempts left, the button to try again.",
"Mundo": "World",
"Muy corta": "Very short",
"Muy grande (un número o una palabra)": "Very large (a number or a word)",
"Muy probable": "Very likely",
"Muéstramelo": "Show me",
"Márgenes": "Margins",
"Márgenes (deslizador)": "Margins (slider)",
"Márgenes (tamaño)": "Margins (size)",
"Márgenes y redondeo": "Margins and corner radius",
"Márgenes y redondeo por defecto": "Default margins and corner radius",
"Más": "Plus",
"Más en la ayuda": "More in the help",
"Más información": "More information",
"Más opciones de vista previa": "More preview options",
"Más que un PDF pasado a SCORM": "More than a PDF turned into SCORM",
"Más tarde": "Later",
"Máxima legibilidad": "Maximum legibility",
"Máximo": "Maximum",
"Móvil": "Mobile phone",
"Nada probable": "Not at all likely",
"Nada se sube a ningún servidor.": "Nothing is uploaded to any server.",
"Navegación": "Navigation",
"Navegación por diapositivas o vertical": "Slide-by-slide or vertical navigation",
"Navegación secuencial: para avanzar, el alumno tiene que girar las tarjetas, abrir todos los puntos y elementos de las zonas sensibles e infografías, ver enteros los vídeos de archivo y responder las preguntas de esta diapositiva.": "Sequential navigation: to move on, the learner has to flip the cards, open all the hotspots and items of the infographics, watch file videos to the end and answer the questions on this slide.",
"Necesita al menos": "It needs at least",
"Negrita": "Bold",
"Negrita (Ctrl+B)": "Bold (Ctrl+B)",
"Negrita · Ctrl+B": "Bold · Ctrl+B",
"Negrita, cursiva, listas y enlaces desde la barra de formato.": "Bold, italics, lists and links from the formatting bar.",
"Negro": "Black",
"Neutral": "Neutral",
"Nieve": "Snow",
"Ninguna": "None",
"Ningún icono con esa palabra.": "No icon with that word.",
"No cabe: la respuesta": "It does not fit: answer",
"No cambia el idioma de tu curso.": "It does not change the language of your course.",
"No es una imagen válida": "Not a valid image",
"No hay ninguna decisión en el curso": "There are no decisions in the course",
"No he podido cargar la ayuda. Comprueba la conexión y vuelve a intentarlo, o abre el": "I could not load the help. Check your connection and try again, or open the",
"No me gusta": "Dislike",
"No me sale": "I can't do it",
"No mostrar": "Do not show",
"No preguntar": "Do not ask",
"No se ha podido abrir el archivo. Prueba con otro.": "The file could not be opened. Try another one.",
"Esta copia de Lienzoo no incluye los cursos de ejemplo.": "This copy of Lienzoo does not include the sample courses.",
"No se ha podido abrir la imagen: parece incompleta o dañada. Prueba a guardarla de nuevo.": "The image could not be opened: it seems incomplete or damaged. Try saving it again.",
"No se ha podido añadir la imagen.": "The image could not be added.",
"No se ha podido cargar el fondo predefinido «": "The preset background could not be loaded «",
"No se ha podido crear el PDF": "The PDF could not be created",
"No se ha podido crear el paquete": "The package could not be created",
"No se ha podido guardar": "It could not be saved",
"No se ha podido leer el archivo.": "The file could not be read.",
"No se ha podido leer la presentación.": "The presentation could not be read.",
"No se ha podido leer la tipografía": "The font could not be read",
"No se ha podido preparar la vista previa": "The preview could not be prepared",
"No se han podido cargar los componentes de la herramienta. Recarga la página.": "The tool components could not be loaded. Reload the page.",
"No se pudo convertir la página": "Page could not be converted",
"No se puede deshacer el movimiento: la pregunta ya no está en el curso.": "The move cannot be undone: the question is no longer in the course.",
"No se puede mover": "It cannot be moved",
"No se puede poner en el cuestionario final.": "It cannot go in the final quiz.",
"No se puede poner en el cuestionario inicial.": "It cannot go in the initial quiz.",
"No se puede poner en la portada del índice.": "It cannot go on the index cover.",
"No se puede saltar": "Cannot be skipped",
"Noche": "Night",
"Nombre de la sección": "Section name",
"Nombre en el menú del curso": "Name in the course menu",
"Nota mínima": "Passing score",
"Nota mínima para aprobar (%)": "Passing score (%)",
"Nota mínima, intentos, respuestas barajadas y resultado por secciones.": "Passing score, attempts, shuffled answers and results by section.",
"Nota que se guarda": "Score that is kept",
"Nube": "Cloud",
"Nuevo": "New",
"Nuevo elemento": "New element",
"Número": "Number",
"Número de celdas": "Number of cells",
"O en una sección": "Or in a section",
"O escribe el número": "Or type the number",
"Obligatorio": "Required",
"Obligatorio en la navegación secuencial": "Required in sequential navigation",
"Obligatorio verlo entero para avanzar": "Must be watched to the end to move on",
"Obligatorio: es el nombre de la opción": "Required: it is the name of the option",
"Ojo": "Eye",
"Ojo: el paquete pesa más de 100 MB. Algunos LMS limitan el tamaño de subida (en Moodle lo decide la configuración del sitio): si no te deja subirlo, usa vídeos de YouTube o Vimeo en lugar de archivos.": "Careful: the package is over 100 MB. Some LMSs limit the upload size (in Moodle it depends on the site settings): if it does not let you upload it, use YouTube or Vimeo videos instead of files.",
"Ojo: pasa de 100 MB y algunos LMS no dejan subir paquetes tan grandes (en Moodle lo decide la configuración del sitio). Usa vídeos de YouTube o Vimeo en lugar de archivos, audios y documentos más ligeros, o divide el curso.": "Careful: it is over 100 MB and some LMSs do not allow uploading packages that large (in Moodle it depends on the site settings). Use YouTube or Vimeo videos instead of files, lighter audio and documents, or split the course.",
"Ondas": "Waves",
"Opacidad (%)": "Opacity (%)",
"Opacidad del fondo": "Background opacity",
"Opacidad del fondo (%)": "Background opacity (%)",
"Opcional": "Optional",
"Opcional si la supera": "Optional if passed",
"Opcional. Se abre en una pestaña nueva.": "Optional. Opens in a new tab.",
"Opcionales. Van encima del mensaje: una si aprueba y otra si no aprueba.": "Optional. They go above the message: one if the learner passes and another one if not.",
"Opciones": "Options",
"Opciones (de 2 a": "Options (2 to",
"Opciones (marca la correcta)": "Options (mark the correct one)",
"Opciones (marca todas las correctas)": "Options (mark all the correct ones)",
"Opciones de la decisión": "Decision options",
"Opciones de la sección": "Section options",
"Opciones de la sección «": "Options for section «",
"Opciones de «": "Options for «",
"Opciones y su respuesta": "Options and their answer",
"Opción": "Option",
"Opción A (sin texto)": "Option A (no text)",
"Opción B (sin texto)": "Option B (no text)",
"Opción C (sin texto)": "Option C (no text)",
"Opción D (sin texto)": "Option D (no text)",
"Opción E (sin texto)": "Option E (no text)",
"Opción F (sin texto)": "Option F (no text)",
"Opción quitada. Las demás se han vuelto a ordenar (A, B…).": "Option removed. The others have been reordered (A, B…).",
"Organiza el curso en secciones para elegir qué sección evalúa.": "Organise the course in sections to choose which section it assesses.",
"Oscuro (texto claro)": "Dark (light text)",
"Otoño": "Autumn",
"Otras formas de empezar": "Other ways to start",
"Otro fondo solo aquí": "Another background only here",
"PDF de las diapositivas": "PDF of the slides",
"PDF descargado": "PDF downloaded",
"PDF listo": "PDF ready",
"Panel de propiedades": "Properties panel",
"Paneles horizontales": "Horizontal panels",
"Paneles verticales": "Vertical panels",
"Pantalla": "Screen",
"Pantalla automática detrás del cuestionario inicial. No tiene nada que configurar.": "Automatic screen after the initial quiz. There is nothing to configure.",
"Pantalla de resultado": "Result screen",
"Pantalla final": "End screen",
"Paquete": "Package",
"Paquete SCORM 1.2": "SCORM 1.2 package",
"Paquete SCORM listo": "SCORM package ready",
"Para aprender": "For learning",
"Para aprobar hay que acertar": "To pass, the learner must get right",
"Para cursos dirigidos a personas que usan lector de pantalla.": "For courses aimed at people who use a screen reader.",
"Para la celda": "For cell",
"Para pasar de una diapositiva con maqueta hay que completar sus elementos obligatorios: girar las tarjetas, ver enteros los vídeos de archivo y responder las preguntas.": "To move on from a slide with a layout, its required elements must be completed: flipping the cards, watching file videos to the end and answering the questions.",
"Para que sea accesible (norma WCAG AA), un vídeo con voz necesita subtítulos.": "To be accessible (WCAG AA), a video with speech needs subtitles.",
"Para que una pregunta puntúe, añádela al cuestionario final («Curso» › «Cómo se completa el curso»).": "For a question to be graded, add it to the final quiz («Course» › «How the course is completed»).",
"Para quitar la respuesta": "To remove answer",
"Para seguir otro día, guarda también el proyecto (botón «Descargar proyecto», arriba). Nada se sube a ningún servidor.": "To continue another day, also save the project («Download project» button, at the top). Nothing is uploaded to any server.",
"Para seguir otro día, guarda también el proyecto (botón «Descargar proyecto», arriba). Tu archivo se queda en tu equipo.": "To continue another day, also save the project («Download project» button, at the top). Your file stays on your device.",
"Para tenerlo seguro, pulsa «Guardar copia» y guarda el archivo .lienzoo en tu ordenador. Nada se sube a ningún servidor.": "To keep it safe, press «Save a copy» and keep the .lienzoo file on your computer. Nothing is uploaded to any server.",
"Para tenerlo seguro, pulsa «Guardar copia» y guarda el archivo .lienzoo en tu ordenador. Tu archivo se queda en tu equipo.": "To keep it safe, press «Save a copy» and keep the .lienzoo file on your computer. Your file stays on your device.",
"Para todas las diapositivas con maqueta: el color de fondo del tema, una imagen o un fondo predefinido. En cada diapositiva puedes cambiarlo o quitarlo.": "For all slides with a layout: the theme background colour, an image or a preset background. On each slide you can change it or remove it.",
"Para trabajar": "For working",
"Parte de tu PDF o PowerPoint, o de un curso en blanco, y añade maquetas con estos elementos.": "Start from your PDF or PowerPoint, or from a blank course, and add layouts with these elements.",
"Pasará a puntuar: contará para la nota del curso. Quedará como pregunta": "It will be graded: it will count towards the course score. It will be question",
"Pasará a ser de repaso: el alumno la responde para practicar, pero no cuenta para la nota. Quedará justo delante del cuestionario final. Puedes deshacerlo con Ctrl+Z.": "It will become a practice question: the learner answers it to practise, but it does not count towards the score. It will go right before the final quiz. You can undo it with Ctrl+Z.",
"Pasará a ser una pregunta de repaso del curso y quedará justo después del cuestionario inicial, o donde la sueltes si la arrastras. Puedes deshacerlo con Ctrl+Z.": "It will become a practice question of the course and will go right after the initial quiz, or wherever you drop it if you drag it. You can undo it with Ctrl+Z.",
"Paso": "Step",
"Paso sin título": "Untitled step",
"Pasos": "Steps",
"Pasos (": "Steps (",
"Pega el enlace del vídeo (o su código <iframe>). Se inserta con el reproductor de menos rastreo de cada servicio.": "Paste the video link (or its <iframe> code). It is embedded with each service's lowest-tracking player.",
"Pegado en la celda": "Pasted in cell",
"Pegar": "Paste",
"Pegar aquí (reemplaza)": "Paste here (replaces)",
"Pegar:": "Paste:",
"Pendiente.": "Pending.",
"Pensada para quien crea formación": "Made for people who create training",
"Pequeño": "Small",
"Permitir que el alumno active el modo accesible": "Let the learner turn on accessible mode",
"Persona": "Person",
"Persona validada": "Verified person",
"Personas": "People",
"Personas usuarias de lectores de pantalla": "Screen reader users",
"Pide describir las páginas, las imágenes y los vídeos, y avisa al exportar si falta algo. Si lo desmarcas, no sale ningún aviso y las páginas se describen solo con su número y su texto, como hasta ahora.": "Asks you to describe pages, images and videos, and warns you when exporting if something is missing. If you untick it, no warning appears and pages are described only by their number and text, as before.",
"Pie del curso": "Course footer",
"Pirámide": "Pyramid",
"Platanera y pilea": "Banana plant and pilea",
"Plegar": "Collapse",
"Plegar la sección": "Collapse the section",
"Pocas veces": "Seldom",
"Poco contraste entre el texto y el fondo (": "Low contrast between text and background (",
"Poco contraste entre el texto y este color (": "Low contrast between the text and this colour (",
"Por diapositivas": "Slide by slide",
"Por diapositivas o vertical": "Slide by slide or vertical",
"Por ejemplo:": "For example:",
"Por ejemplo: 2006 · Primer refugio": "For example: 2006 · First shelter",
"Por ejemplo: Analiza": "For example: Analyse",
"Por ejemplo: Cuatro pasos para dar feedback": "For example: Four steps to give feedback",
"Por ejemplo: Cómo registrar una incidencia": "For example: How to report an incident",
"Por ejemplo: Guía completa (PDF)": "For example: Full guide (PDF)",
"Por ejemplo: Ilustraciones creadas con…": "For example: Illustrations created with…",
"Por ejemplo: La conversación": "For example: The conversation",
"Por ejemplo: MÓDULO 1": "For example: MODULE 1",
"Por ejemplo: Nuestra metodología": "For example: Our methodology",
"Por ejemplo: Responde a estas preguntas para terminar el curso.": "For example: Answer these questions to finish the course.",
"Por ejemplo: Un cliente se queja del retraso. ¿Qué haces?": "For example: A customer complains about the delay. What do you do?",
"Portátil": "Laptop",
"Posición de la imagen": "Image position",
"Posición de la imagen (en las dos caras)": "Image position (on both sides)",
"Posición horizontal (%)": "Horizontal position (%)",
"Posición vertical": "Vertical position",
"Posición vertical (%)": "Vertical position (%)",
"Posición y tamaño": "Position and size",
"PowerPoint detectado": "PowerPoint detected",
"PowerPoint, a veces": "PowerPoint, sometimes",
"Precio": "Price",
"Preferencias": "Preferences",
"Pregunta": "Question",
"Pregunta al asistente": "Ask the assistant",
"Pregunta añadida al cuestionario final (puntúa).": "Question added to the final quiz (graded).",
"Pregunta añadida al cuestionario inicial. Ahora tiene": "Question added to the initial quiz. It now has",
"Pregunta con nota": "Graded question",
"Pregunta de repaso (no cuenta para la nota)": "Practice question (does not count towards the score)",
"Pregunta de repaso: el alumno la responde y ve la retroalimentación, pero no suma a la nota ni hace falta para ver el resultado.": "Practice question: the learner answers it and sees the feedback, but it does not add to the score and is not needed to see the result.",
"Pregunta de repaso: no cuenta para la nota.": "Practice question: it does not count towards the score.",
"Pregunta de valoración opcional en la pantalla Exportar: del 0 al 10, ¿recomendarías esta herramienta? Pulsa F6 para ir a ella.": "Optional rating question on the Export screen: from 0 to 10, would you recommend this tool? Press F6 to go to it.",
"Pregunta movida dentro": "Question moved inside",
"Pregunta o concepto delante, respuesta detrás.": "Question or concept on the front, answer on the back.",
"Pregunta o situación": "Question or situation",
"Pregunta tipo test": "Multiple-choice question",
"Pregunta · una respuesta": "Question · single answer",
"Pregunta · varias respuestas": "Question · multiple answers",
"Pregunta · verdadero/falso": "Question · true/false",
"Preguntar": "Ask",
"Preguntar al alumno": "Ask the learner",
"Preguntas": "Questions",
"Preguntas con nota": "Graded questions",
"Preguntas por sección": "Questions per section",
"Premio": "Award",
"Preparando la diapositiva": "Preparing slide",
"Preparando la imagen…": "Preparing the image…",
"Preparando la vista previa": "Preparing the preview",
"Preparando…": "Preparing…",
"Presentación": "Introduction",
"Presentación del cuestionario": "Quiz introduction",
"Presentación del cuestionario inicial": "Initial quiz introduction",
"Presentación del cuestionario inicial. Va siempre": "Initial quiz introduction. It always goes",
"Presentación del cuestionario. Va siempre al final del curso, delante de sus preguntas.": "Quiz introduction. It always goes at the end of the course, before its questions.",
"Primavera": "Spring",
"Principal": "Main",
"Principal (código)": "Primary (code)",
"Privacidad": "Privacy",
"Privacidad y precio": "Privacy and price",
"Programa en el ordenador": "Desktop program",
"Progreso en la barra superior": "Progress in the top bar",
"Propiedades": "Properties",
"Provisional": "Temporary",
"Proyecto abierto.": "Project opened.",
"Proyecto descargado": "Project downloaded",
"Proyecto descargado:": "Project downloaded:",
"Prueba a preguntarlo con otras palabras o mira el": "Try asking it in other words or look at the",
"Prueba el curso tal como lo verá el alumno, con sus preguntas y su nota, sin registrar nada.": "Try the course just as the learner will see it, with its questions and score, without recording anything.",
"Puede seguir sin responderla.": "The learner can carry on without answering it.",
"Puedes": "You can",
"Puedes cambiar de tipo cuando quieras: el contenido se conserva. En el móvil, los paneles horizontales se ven en vertical y la pirámide, los sectores, la línea de tiempo, el puzle y el camino, como lista. La línea de tiempo, el puzle y el camino muestran el número del paso en lugar del icono.": "You can change the type whenever you want: the content is kept. On phones, horizontal panels are shown vertically and the pyramid, pie, timeline, puzzle and path as a list. The timeline, puzzle and path show the step number instead of the icon.",
"Puedes quitar solo la sección (": "You can remove only the section (",
"Puedes recuperarla con Deshacer (Ctrl+Z).": "You can recover it with Undo (Ctrl+Z).",
"Punto": "Hotspot",
"Punto de enfoque cambiado.": "Focus point changed.",
"Punto sin título": "Untitled hotspot",
"Puntos (": "Hotspots (",
"Puntos sobre una imagen que se abren al pulsarlos.": "Hotspots on an image that open when clicked.",
"Puzle": "Puzzle",
"Página": "Page",
"Quien supere aquí todas las secciones termina el curso sin hacer el cuestionario final.": "Anyone who passes all the sections here finishes the course without taking the final quiz.",
"Quien ya domina una sección puede saltársela.": "Anyone who already masters a section can skip it.",
"Quitar": "Remove",
"Quitar color": "Remove colour",
"Quitar el elemento": "Remove the element",
"Quitar el fondo": "Remove the background",
"Quitar el fondo (el dibujo predefinido)": "Remove the background (the preset drawing)",
"Quitar el fondo (la imagen)": "Remove the background (the image)",
"Quitar enlace": "Remove link",
"Quitar la imagen": "Remove the image",
"Quitar la opción": "Remove the option",
"Quitar la portada": "Remove the poster",
"Quitar la selección, cerrar menús y paneles": "Clear the selection, close menus and panels",
"Quitar sección": "Remove section",
"Quitar subtítulos": "Remove subtitles",
"Quitar «No se puede saltar»": "Remove «Cannot be skipped»",
"Quitar:": "Remove:",
"Qué enseña": "What it teaches",
"Qué hace": "What it does",
"Qué muestra la imagen y por qué importa": "What the image shows and why it matters",
"Qué parte no se recorta": "Which part is not cropped",
"Qué pasa cuando el alumno vuelve a entrar en el curso": "What happens when the learner re-enters the course",
"Qué puedes hacer": "What you can do",
"Qué se pierde al importar un PowerPoint": "What is lost when importing a PowerPoint",
"Qué se puede crear": "What you can create",
"Qué tiene que decidir el alumno": "What the learner has to decide",
"Qué ve el alumno": "What the learner sees",
"Rara vez": "Rarely",
"Rayo": "Lightning",
"Reciclar": "Recycle",
"Recomendado. En pantallas pequeñas las diapositivas se ven muy pequeñas; la página vertical se adapta a la pantalla y es más accesible. El contenido, las preguntas y el progreso son los mismos.": "Recommended. On small screens slides look very small; the vertical page adapts to the screen and is more accessible. The content, questions and progress are the same.",
"Recorrido por el editor": "Editor tour",
"Recorrido terminado. Puedes repetirlo desde «¿Te ayudo?».": "Tour finished. You can repeat it from «Can I help?».",
"Recortar para llenar el hueco": "Crop to fill the space",
"Rectángulo": "Rectangle",
"Rectángulo redondeado": "Rounded rectangle",
"Recuperar": "Recover",
"Redondeo": "Corner radius",
"Redondeo (deslizador)": "Corner radius (slider)",
"Reducidas": "Reduced",
"Reducir el tamaño de letra": "Decrease the font size",
"Reducir tamaño": "Decrease size",
"Reemplazar imagen": "Replace image",
"Reemplazar por lo copiado": "Replace with what was copied",
"Reemplazarla": "Replace it",
"Regalo": "Gift",
"Registro": "Sign-up",
"Rehacer": "Redo",
"Rehacer (Ctrl+Y)": "Redo (Ctrl+Y)",
"Rellenar la celda (recorta)": "Fill the cell (crops)",
"Rellenar recortando": "Fill by cropping",
"Relleno": "Fill",
"Reloj": "Clock",
"Reloj de arena": "Hourglass",
"Repaso": "Practice",
"Repaso: el alumno la responde para practicar y ve la retroalimentación, pero no cuenta para la nota. Solo puntúan las preguntas del cuestionario final.": "Practice: the learner answers it to practise and sees the feedback, but it does not count towards the score. Only final quiz questions are graded.",
"Repaso: el alumno la responde para practicar y ve la retroalimentación. Este curso se completa al ver todas las diapositivas y no tiene nota.": "Practice: the learner answers it to practise and sees the feedback. This course is completed by viewing all slides and has no score.",
"Repetir": "Repeat",
"Reproducir en bucle": "Play in a loop",
"Respeta «reducir movimiento» del sistema.": "It respects the system's «reduce motion» setting.",
"Responde a unas preguntas de cada sección. Las secciones que ya domines quedarán superadas: podrás saltarlas o verlas si quieres.": "Answer a few questions about each section. The sections you already master will be passed: you can skip them or view them if you want.",
"Respondo con la ayuda de la herramienta, sin IA. Guardamos tus preguntas, sin identificarte, para mejorar la ayuda. No escribas datos personales.": "I answer with the tool's help, without AI. We keep your questions, without identifying you, to improve the help. Do not type personal data.",
"Respuesta": "Answer",
"Restablecer el tema por defecto": "Reset the default theme",
"Resultado": "Result",
"Resultado del cuestionario": "Quiz result",
"Retoma donde lo dejó": "Picks up where they left off",
"Retroalimentación si acierta": "Feedback if correct",
"Retroalimentación si falla": "Feedback if wrong",
"Reverso de las tarjetas.": "Back of the cards.",
"Revisa el cuestionario inicial": "Check the initial quiz",
"Revisa el curso": "Check the course",
"Revisa las preguntas": "Check the questions",
"SCORM (versión según el servicio)": "SCORM (version depends on the service)",
"SCORM 1.2 y PDF": "SCORM 1.2 and PDF",
"SCORM descargado": "SCORM downloaded",
"Saber más": "Learn more",
"Saber más sobre la herramienta": "Learn more about the tool",
"Saber más sobre Lienzoo": "Learn more about Lienzoo",
"Creado por": "Created by",
"Lima": "Lime",
"Saber más: funciones, privacidad, límites y preguntas": "Learn more: features, privacy, limits and questions",
"Sacada de la respuesta": "Taken out of the answer",
"Sacar de la respuesta": "Take out of the answer",
"Sacar de la respuesta (después de la decisión)": "Take out of the answer (after the decision)",
"Sacar del cuestionario": "Take out of the quiz",
"Sacar del cuestionario final": "Take out of the final quiz",
"Sacar del cuestionario inicial": "Take out of the initial quiz",
"Saltar el recorrido": "Skip the tour",
"Salud": "Health",
"Se abre en una pestaña nueva.": "It opens in a new tab.",
"Se abre en una ventana al pulsar el elemento. Si lo dejas vacío, la ventana muestra el título y el texto breve.": "It opens in a window when the element is clicked. If you leave it empty, the window shows the title and the short text.",
"Se actualiza solo al añadir, quitar o renombrar secciones. Al llegar a 3 secciones, el editor te pregunta.": "It updates by itself when you add, remove or rename sections. When you reach 3 sections, the editor asks you.",
"Se cierra el editor y se abre la herramienta en el otro idioma. Este navegador no tiene copia automática de tu curso: guarda una copia antes («Guardar copia») si no quieres perder cambios.": "The editor closes and the tool opens in the other language. This browser has no automatic copy of your course: save a copy first («Save a copy») if you do not want to lose changes.",
"Se conservan": "Kept:",
"Se crea sola. Al terminar el cuestionario inicial, el alumno vuelve al índice, que marca cada sección superada con «✓ Superada · puedes saltarla»; el resto le toca verlas. No se puede quitar ni mover.": "It is created automatically. When the initial quiz is finished, the learner goes back to the index, which marks each passed section with «✓ Passed · you can skip it»; the learner has to view the rest. It cannot be removed or moved.",
"Se crea solo. Después del cuestionario inicial, el alumno ve las secciones del curso: las que ha superado quedan como opcionales («Superada · opcional») y puede saltarlas o verlas; el resto le toca verlas. No se puede quitar ni mover.": "It is created automatically. After the initial quiz, the learner sees the course sections: the passed ones become optional («Passed · optional») and can be skipped or viewed; the learner has to view the rest. It cannot be removed or moved.",
"Se elimina también su respuesta (": "Its answer is deleted too (",
"Se guarda la mejor nota": "The best score is kept",
"Se guarda la última nota": "The last score is kept",
"Se guarda solo en este navegador.": "It is saved only in this browser.",
"Se guarda solo mientras trabajas. Se pierde si borras el historial, usas incógnito o cambias de ordenador.": "It is only saved while you work. It is lost if you clear your history, use incognito mode or change computers.",
"Se ha descargado": "Downloaded",
"Se ha subido al": "Raised to",
"Se maneja entera con teclado, con foco visible.": "It can be used entirely with the keyboard, with visible focus.",
"Se mueve entera, con sus respuestas (": "It moves as a whole, with its answers (",
"Se pintan con los colores del tema y cambian con él. Al curso solo va el fondo que uses.": "They are painted with the theme colours and change with it. Only the background you use goes into the course.",
"Se quita en «Curso».": "It is removed in «Course».",
"Se recomienda un 80 %. Se puede usar con o sin cuestionario final: sin él, el curso se completa al ver lo que no ha superado.": "80% is recommended. It can be used with or without a final quiz: without it, the course is completed by viewing what was not passed.",
"Se recomiendan de 3 a 5 preguntas por sección. Las secciones sin preguntas en el cuestionario (la introducción, el cierre) y las marcadas «No se puede saltar» se ven siempre.": "3 to 5 questions per section are recommended. Sections without questions in the quiz (the introduction, the closing) and those marked «Cannot be skipped» are always shown.",
"Se reproduce dentro del curso cuando el alumno lo abre en el LMS. Si el LMS bloquea los vídeos de otras webs, el alumno tiene el botón «Abrir el vídeo».": "It plays inside the course when the learner opens it in the LMS. If the LMS blocks videos from other websites, the learner has the «Open the video» button.",
"Se sustituirán las opciones que has escrito por «Verdadero» y «Falso».": "The options you have written will be replaced by «True» and «False».",
"Se ve en las tarjetas de «Tu itinerario», del índice y del resultado por secciones. Si eliges «Sin icono», en las tarjetas se ve un libro.": "It is shown on the cards of «Your learning path», the index and the results by section. If you choose «No icon», the cards show a book.",
"Secciones del editor": "Editor sections",
"Secciones e índice, diseño y navegación, y cómo exportar y subir el curso. Con un rosco a mitad y un concurso al final.": "Sections and index, design and navigation, and how to export and upload the course. With a word wheel halfway through and a quiz show at the end.",
"Sección": "Section",
"Sección añadida en la diapositiva": "Section added on slide",
"Sección predeterminada": "Default section",
"Sección renombrada: «": "Section renamed: «",
"Sección sin título": "Untitled section",
"Sección «": "Section «",
"Sección: «": "Section: «",
"Sectores": "Pie",
"Secuencial": "Sequential",
"Secundario": "Secondary",
"Secundario (código)": "Secondary (code)",
"Seguir editando": "Keep editing",
"Segundo color del degradado": "Second gradient colour",
"Seguro": "Safe",
"Según el servicio": "Depends on the service",
"Servirá para saber si el alumno ya domina una sección: en las secciones que supere, lo que acierte cuenta para la nota final. Elige su «Sección» en «¿Dónde se usa?». Puedes deshacerlo con Ctrl+Z.": "It will be used to find out whether the learner already masters a section: in the sections they pass, correct answers count towards the final score. Choose its «Section» in «Where is it used?». You can undo it with Ctrl+Z.",
"Si aprueba": "If they pass",
"Si aun así no te sale,": "If you still cannot do it,",
"Si cierras, se perderán.": "If you close, they will be lost.",
"Si dejas un campo vacío, se usa el texto que aparece en gris. Nota mínima:": "If you leave a field empty, the text in grey is used. Passing score:",
"Si el alumno vuelve a intentar el cuestionario: «La última» guarda siempre la nota del último intento, aunque sea más baja. «La mejor» solo guarda la nueva si supera a la que ya había (un «aprobado» no pasa a «suspendido»).": "If the learner retakes the quiz: «The last one» always keeps the score of the last attempt, even if it is lower. «The best one» only keeps the new one if it beats the previous one (a «passed» never becomes «failed»).",
"Si el vídeo no tiene transcripción, saldrá en el aviso de «Faltan descripciones» al exportar.": "If the video has no transcript, it will appear in the «Descriptions missing» warning when exporting.",
"Si el vídeo tiene voz, añade subtítulos para que sea accesible (norma WCAG AA).": "If the video has speech, add subtitles so it is accessible (WCAG AA).",
"Si eliges un tamaño en la barra del título, ese tamaño manda sobre este.": "If you choose a size in the title bar, that size takes precedence over this one.",
"Si es tu primera vez, tienes un recorrido por el editor en el panel de la derecha.": "If it is your first time, there is an editor tour in the right-hand panel.",
"Si lo dejas vacío, el menú usa el título de la diapositiva (lo que ves en gris).": "If you leave it empty, the menu uses the slide title (what you see in grey).",
"Si lo desactivas, al comprobar solo se dice si ha acertado. La retroalimentación que escribas en una pregunta se muestra siempre.": "If you turn it off, checking only says whether the answer is right. The feedback you write for a question is always shown.",
"Si lo descartas, se borra la copia.": "If you discard it, the copy is deleted.",
"Si lo marcas, «Siguiente» se desbloquea cuando el alumno ha abierto todos los elementos. Se recuerda al volver al curso.": "If you tick it, «Next» unlocks when the learner has opened all the elements. It is remembered when returning to the course.",
"Si lo marcas, «Siguiente» se desbloquea cuando el alumno ha abierto todos los puntos (en navegación libre y, siempre, en la secuencial). Se recuerda al volver al curso.": "If you tick it, «Next» unlocks when the learner has opened all the hotspots (in free navigation and, always, in sequential). It is remembered when returning to the course.",
"Si necesitas un resultado idéntico, guarda la presentación como PDF desde PowerPoint e impórtala aquí.": "If you need an identical result, save the presentation as a PDF from PowerPoint and import it here.",
"Si no aprueba": "If they do not pass",
"Si no das con ello,": "If you cannot find it,",
"Si no era esto, quizá buscabas": "If that was not it, maybe you were looking for",
"Si te equivocas, Ctrl + Z lo deshace.": "If you make a mistake, Ctrl + Z undoes it.",
"Siguiente": "Next",
"Siguiente que falta": "Next missing",
"Siguiente que falta:": "Next missing:",
"Sin animación": "No animation",
"Sin copia": "No copy",
"Sin copia automática": "No automatic copy",
"Sin copia automática. ¿Dónde está guardado tu curso?": "No automatic copy. Where is your course saved?",
"Sin cuenta y sin límite de cursos (cada archivo, hasta 50 MB y 150 páginas). El pie lleva un pequeño «Creado con Lienzoo» que puedes quitar en «Curso».": "No account and no limit on courses (each file up to 50 MB and 150 pages). The footer carries a small «Made with Lienzoo» that you can remove in «Course».",
"Sin ellas, las personas que usan lector de pantalla no sabrán qué muestran.": "Without them, people who use a screen reader will not know what they show.",
"Sin fondo": "No background",
"Sin fondo (solo el color del tema)": "No background (only the theme colour)",
"Sin icono (número)": "No icon (number)",
"Sin icono (se ve el número)": "No icon (the number is shown)",
"Sin límite": "Unlimited",
"Sin marcas de agua": "No watermarks",
"Sin marcas de agua: puedes quitarlo cuando quieras.": "No watermarks: you can remove it whenever you want.",
"Sin registro": "No sign-up",
"Sin sección": "No section",
"Sin sección.": "No section.",
"Sin texto alternativo, el lector de pantalla la saltará. Escríbelo o marca «Imagen decorativa».": "Without alternative text, the screen reader will skip it. Write it or tick «Decorative image».",
"Sin velo, el texto encima de la foto puede no leerse bien (WCAG AA pide un contraste de 4,5:1).": "Without an overlay, the text over the photo may be hard to read (WCAG AA requires a contrast of 4.5:1).",
"Sin índice. Puedes añadirlo en «Curso».": "No index. You can add it in «Course».",
"Sobre mí": "About me",
"Sol": "Sun",
"Solo YouTube y Vimeo. Hasta que añades el vídeo, la herramienta no se conecta con ninguno de los dos.": "Only YouTube and Vimeo. Until you add the video, the tool does not connect to either of them.",
"Solo aquí": "Only here",
"Solo con teclado": "Keyboard only",
"Solo en diapositivas con maqueta.": "Only on slides with a layout.",
"Solo línea": "Line only",
"Solo puede haber una respuesta correcta.": "There can only be one correct answer.",
"Solo puntúan las preguntas del cuestionario final (ahora:": "Only final quiz questions are graded (now:",
"Solo se conservará marcada la primera respuesta correcta.": "Only the first correct answer will stay marked.",
"Solo texto": "Text only",
"Su respuesta lleva ✓ verde (no cuenta para la nota)": "Its answer gets a green ✓ (it does not count towards the score)",
"Sube y baja solo dentro": "It moves up and down only within",
"Sube y baja solo dentro de la rama": "It moves up and down only within branch",
"Sube y baja solo dentro del cuestionario final": "It moves up and down only inside the final quiz",
"Sube y baja solo dentro del cuestionario inicial": "It moves up and down only inside the initial quiz",
"Subir": "Move up",
"Subir la decisión": "Move the decision up",
"Subir una imagen": "Upload an image",
"Subrayado (Ctrl+U)": "Underline (Ctrl+U)",
"Subrayado · Ctrl+U": "Underline · Ctrl+U",
"Subtítulo": "Subtitle",
"Subtítulos": "Subtitles",
"Subtítulos (.vtt, opcional)": "Subtitles (.vtt, optional)",
"Subtítulos no válidos": "Invalid subtitles",
"Sugerencias para ti": "Suggestions for you",
"Superar una sección": "Passing a section",
"Superar una sección:": "Passing a section:",
"Supr": "Del",
"Supr (en la lista de diapositivas)": "Del (in the slide list)",
"Supr o Retroceso (elemento seleccionado)": "Del or Backspace (selected element)",
"Sus respuestas tienen": "Its answers have",
"Sí": "Yes",
"Sí (3 tipos)": "Yes (3 types)",
"Sí, añadirlo": "Yes, add it",
"Sí, con itinerario": "Yes, with a learning path",
"Sí, en inglés": "Yes, in English",
"Sí, muchos tipos": "Yes, many types",
"Sí, normalmente": "Yes, usually",
"TAMAÑO (pt)": "SIZE (pt)",
"Tabla comparativa (se desplaza en horizontal)": "Comparison table (scrolls horizontally)",
"Tamaño base": "Base size",
"Tamaño base del título": "Base title size",
"Tamaño de letra": "Font size",
"Tamaño de letra en puntos (de 8 a 96)": "Font size in points (8 to 96)",
"Tamaño del texto": "Text size",
"Tamaño estimado del paquete SCORM: como mucho, unos": "Estimated SCORM package size: at most about",
"También puedes": "You can also",
"Tarjeta que gira": "Flip card",
"Tarjetas e infografías": "Cards and infographics",
"Rosco y concurso": "Word wheel and quiz show",
"Tarjetas que giran": "Flip cards",
"Te lo enseño en 7 pasos, menos de un minuto.": "I will show you in 7 steps, in less than a minute.",
"Teclas": "Keys",
"Teléfono": "Phone",
"Tema restablecido": "Theme reset",
"Tema «": "Theme «",
"Temas principales": "Main topics",
"No me lo invento: si no está en la ayuda, no lo sé. Búscalo en el": "I do not make things up: if it is not in the help, I do not know. Look for it in the",
"Si no es ninguno, búscalo en el": "If it is none of them, look for it in the",
"No estoy segura de qué buscas, así que no te doy una respuesta directa. ¿Es alguno de estos?": "I am not sure what you are looking for, so I will not give you a direct answer. Is it one of these?",
"Temáticos": "Themed",
"Tendencia a la baja": "Downward trend",
"Tendencia al alza": "Upward trend",
"Terminar": "Finish",
"Texto": "Text",
"Texto (código)": "Text (code)",
"Texto (opcional)": "Text (optional)",
"Texto (opcional: puede ser solo la imagen)": "Text (optional: it can be just the image)",
"Texto alternativo": "Alternative text",
"Texto alternativo (obligatorio)": "Alternative text (required)",
"Texto alternativo (título del vídeo)": "Alternative text (video title)",
"Texto alternativo de la imagen": "Alternative text of the image",
"Texto breve": "Short text",
"Texto con formato": "Formatted text",
"Texto de apoyo (opcional)": "Supporting text (optional)",
"Texto de introducción": "Introduction text",
"Texto de la celda": "Cell text",
"Texto de la opción": "Text of option",
"Texto del anverso": "Front text",
"Texto del bloque": "Text of block",
"Texto del botón": "Button text",
"Texto del cuadro": "Box text",
"Texto del enlace": "Link text",
"Texto del reverso": "Back text",
"Texto para lectores de pantalla": "Text for screen readers",
"Textos alternativos en imágenes y subtítulos .vtt en los vídeos.": "Alternative text for images and .vtt subtitles for videos.",
"Textos, imágenes y formas quedan como elementos editables. El resultado es aproximado.": "Texts, images and shapes become editable elements. The result is approximate.",
"Tienes cambios sin guardar en tu equipo.": "You have changes not saved on your device.",
"Tienes cambios sin guardar en tu equipo. Si cierras, solo quedará la copia provisional de este navegador.": "You have changes not saved on your device. If you close, only the temporary copy in this browser will remain.",
"Tienes un curso sin guardar en tu equipo": "You have a course not saved on your device",
"Tienes una copia sin descargar de": "You have a copy that is not downloaded of",
"Tipo": "Type",
"Tipo de infografía": "Infographic type",
"Tipo de pregunta": "Question type",
"Tipografía": "Font",
"Tipografías": "Fonts",
"Todas": "All",
"Todas las maquetas": "All layouts",
"Todas las preguntas que cuentan valen lo mismo. El alumno debe responder para poder avanzar y ve la retroalimentación al comprobar.": "All graded questions are worth the same. The learner must answer to move on and sees the feedback when checking.",
"Todas las tarjetas de una fila usan el mismo hueco para la imagen, así quedan alineadas. Las tarjetas se pegan entre sí y con el borde de la diapositiva, formando un bloque a sangre.": "All cards in a row use the same space for the image, so they stay aligned. Cards sit next to each other and against the edge of the slide, forming a full-bleed block.",
"Todavía no has descargado este proyecto.": "You have not downloaded this project yet.",
"Todo el cuadro": "Whole box",
"Todo el curso desde el principio": "The whole course from the beginning",
"Todo el curso desde esta diapositiva": "The whole course from this slide",
"Tono del velo": "Overlay tone",
"Traer al frente": "Bring to front",
"Transcripción copiada de los subtítulos. Añade entre corchetes lo que se ve.": "Transcript copied from the subtitles. Add what is shown in square brackets.",
"Transcripción y descripción de lo que se ve": "Transcript and description of what is shown",
"Traído al frente.": "Brought to front.",
"Tres columnas": "Three columns",
"Tres columnas 25/50/25": "Three columns 25/50/25",
"Tres filas": "Three rows",
"Triste": "Sad",
"Trofeo": "Trophy",
"Tu archivo no sale de tu equipo": "Your file never leaves your device",
"Tu archivo se queda en tu equipo": "Your file stays on your device",
"Datos sensibles": "Sensitive data",
"Tu archivo se queda en tu equipo.": "Your file stays on your device.",
"Tu curso aún no tiene título: «Curso sin título» es lo que verá el alumno en el reproductor y el nombre del .zip. Escríbelo aquí:": "Your course has no title yet: «Curso sin título» is what learners will see in the player and the name of the .zip. Type it here:",
"Para seguir otro día, usa «Descargar proyecto»: el curso solo se guarda en este navegador.": "To continue another day, use «Download project»: the course is only saved in this browser.",
"Tu curso se crea en tu navegador y no se guarda en ningún servidor. Usa «Descargar proyecto» para seguir otro día.": "Your course is created in your browser and is not saved on any server. Use «Download project» to continue another day.",
"Tu curso se guarda solo en este navegador": "Your course is saved only in this browser",
"Tu itinerario": "Your learning path",
"Tu pregunta": "Your question",
"Tu primer curso con Lienzoo": "Your first course with Lienzoo",
"Tu índice de la diapositiva": "Your index on slide",
"Tus diapositivas": "Your slides",
"Título": "Title",
"Título (opcional)": "Title (optional)",
"Título fino y un bloque": "Thin title and one block",
"Título fino y dos columnas": "Thin title and two columns",
"Título fino, párrafo corto (14 %) y dos columnas": "Thin title, short paragraph (14%) and two columns",
"Título fino, párrafo corto (14 %) y tres columnas": "Thin title, short paragraph (14%) and three columns",
"Título fino, párrafo medio (22 %) y dos columnas": "Thin title, medium paragraph (22%) and two columns",
"Título fino, párrafo medio (22 %) y tres columnas": "Thin title, medium paragraph (22%) and three columns",
"Título fino, párrafo largo (30 %) y dos columnas": "Thin title, long paragraph (30%) and two columns",
"Título fino, párrafo largo (30 %) y tres columnas": "Thin title, long paragraph (30%) and three columns",
"Título arriba y cuatro abajo": "Title on top and four below",
"Título arriba y dos columnas": "Title on top and two columns",
"Título de la infografía (opcional)": "Infographic title (optional)",
"Título del anverso": "Front title",
"Título del curso": "Course title",
"Título del curso (es lo que verá el alumno en el reproductor y el nombre del .zip):": "Course title (it is what learners will see in the player and the name of the .zip):",
"Título del detalle": "Detail title",
"Título del reverso": "Back title",
"Títulos": "Headings",
"Tú:": "You:",
"Ubicación": "Location",
"Un .zip para Moodle, Chamilo, Canvas, TalentLMS o cualquier LMS compatible con SCORM 1.2. Envía compleción, nota y aprobado o suspenso. También exporta las diapositivas a PDF.": "A .zip for Moodle, Chamilo, Canvas, TalentLMS or any SCORM 1.2 compatible LMS. It sends completion, score and pass or fail. It also exports the slides to PDF.",
"Un clic aplica colores y tipografías que combinan bien y cumplen el contraste. Después puedes ajustar lo que quieras.": "One click applies colours and fonts that go well together and meet contrast requirements. Then you can adjust whatever you want.",
"Un proceso que se recorre paso a paso.": "A process that is followed step by step.",
"Una a la izquierda y cuatro a la derecha": "One on the left and four on the right",
"Una a la izquierda y dos a la derecha": "One on the left and two on the right",
"Una a la izquierda y tres a la derecha": "One on the left and three on the right",
"Una arriba y dos abajo": "One on top and two below",
"Una arriba y tres abajo": "One on top and three below",
"Una celda": "One cell",
"Una frase que diga lo que aporta la imagen, sin empezar por «imagen de». Si es solo decoración, marca «Imagen decorativa».": "A sentence saying what the image adds, without starting with «image of». If it is just decoration, tick «Decorative image».",
"Una infografía necesita al menos": "An infographic needs at least",
"Una o dos frases": "One or two sentences",
"Una respuesta correcta": "One correct answer",
"Una respuesta no puede tener otra decisión dentro.": "An answer cannot contain another decision.",
"Una respuesta, varias o verdadero/falso, con retroalimentación.": "Single answer, multiple answers or true/false, with feedback.",
"Una sección no puede ir dentro del cuestionario inicial ni del cuestionario final.": "A section cannot go inside the initial quiz or the final quiz.",
"Una sección no puede partir una decisión: empieza en la decisión.": "A section cannot split a decision: it starts at the decision.",
"Una tarjeta por sección, con su icono y su estado. Se actualiza solo.": "One card per section, with its icon and its status. It updates by itself.",
"Uno u otro": "One or the other",
"Usa una celda más ancha o menos elementos.": "Use a wider cell or fewer elements.",
"Usa ← y → para avanzar y Escape para salir.": "Use ← and → to move and Escape to exit.",
"Usadas recientemente": "Recently used",
"Usar el color de los puntos": "Use the hotspots colour",
"Usar el del tema": "Use the theme one",
"Usar la imagen como fondo (diseño nuevo)": "Use the image as background (new design)",
"Usar los del tema": "Use the theme ones",
"Va a:": "Goes to:",
"Va siempre": "It always goes",
"Va siempre al final": "Always goes at the end",
"Va siempre al principio": "Always goes at the beginning",
"Va siempre detrás de la portada": "Always goes after the cover",
"Vale, sin problema.": "OK, no problem.",
"Vamos a verlo con calma. En el artículo tienes este paso explicado con capturas de pantalla.": "Let's look at it calmly. The article explains this step with screenshots.",
"Van incluidas en la herramienta y en el paquete SCORM (licencia SIL Open Font License). No se carga nada de otras webs.": "They are included in the tool and in the SCORM package (SIL Open Font License). Nothing is loaded from other websites.",
"Varias respuestas correctas": "Several correct answers",
"Varios (SCORM, xAPI…)": "Several (SCORM, xAPI…)",
"Vas a cerrar con cambios sin guardar en tu equipo.": "You are about to close with changes not saved on your device.",
"Velo para que se lea el texto": "Overlay to make the text readable",
"Ventajas": "Advantages",
"Ver como alumno": "View as a learner",
"Ver el anverso en el editor": "See the front in the editor",
"Ver el artículo completo": "Read the full article",
"Ver el recorrido": "Take the tour",
"Ver el reverso en el editor": "See the back in the editor",
"Ver igualmente": "View anyway",
"Ver la respuesta": "See the answer",
"Ver todo el curso": "See the whole course",
"Ver «Del editor al LMS» como alumno": "View «From the editor to the LMS» as a learner",
"Ver «Tu primer curso con Lienzoo» como alumno": "View «Your first course with Lienzoo» as a learner",
"Verdadero o falso": "True or false",
"Vista": "View",
"Vista previa": "Preview",
"Vista previa de": "Preview of",
"Vista previa de esta diapositiva": "Preview of this slide",
"Vista previa de esta diapositiva (Ctrl+Mayús+P)": "Preview of this slide (Ctrl+Shift+P)",
"Vista previa de la diapositiva": "Preview of slide",
"Vista previa del curso": "Course preview",
"Vista previa del índice": "Index preview",
"Vista previa desde el cuestionario": "Preview from the quiz",
"Vista previa desde esta diapositiva": "Preview from this slide",
"Vista previa desde esta sección": "Preview from this section",
"Vista previa · Diapositiva": "Preview · Slide",
"Viñetas": "Bullets",
"Vuelve a intentarlo.": "Try again.",
"Vídeo": "Video",
"Vídeo (archivo, YouTube o Vimeo)": "Video (file, YouTube or Vimeo)",
"Vídeo añadido a la ventana del punto.": "Video added to the hotspot window.",
"Vídeo añadido en la celda": "Video added in cell",
"Vídeo con subtítulos": "Video with subtitles",
"Vídeo de YouTube o Vimeo": "YouTube or Vimeo video",
"Vídeo en línea": "Inline video",
"Vídeo «": "Video «",
"Vídeo:": "Video:",
"Vídeos": "Videos",
"Wifi": "Wi-Fi",
"Ya es la primera": "It is already the first one",
"Ya es la última": "It is already the last one",
"Ya está al final del curso.": "It is already at the end of the course.",
"Ya está al principio del curso.": "It is already at the beginning of the course.",
"Ya tienes un curso abierto. Para abrir un curso de ejemplo, cierra antes el editor (guarda tu proyecto si quieres conservarlo).": "You already have a course open. To open a sample course, close the editor first (save your project if you want to keep it).",
"Zonas sensibles": "Hotspots",
"[Una comercial entra en una farmacia y saluda.]\nComercial: Buenos días…": "[A sales rep walks into a pharmacy and says hello.]\nSales rep: Good morning…",
"a la sección": "to section",
"a las": "at",
"abre un proyecto": "open a project",
"al principio del curso": "at the beginning of the course",
"al principio del curso, después": "at the beginning of the course, after",
"anterior": "previous",
"añadida a la respuesta": "added to answer",
"añadida a la ventana del punto (bloque": "added to the hotspot window (block",
"añadida en la posición": "added at position",
"añadida, con una diapositiva de respuesta.": "added, with an answer slide.",
"añadido a la ventana del punto (bloque": "added to the hotspot window (block",
"añadido en la celda": "added in cell",
"añadido.": "added.",
"añadido. Escribe su título.": "added. Write its title.",
"cada opción lleva a su respuesta": "each option leads to its answer",
"centro de ayuda": "help centre",
"centro de ayuda de la herramienta": "tool's help centre",
"como pregunta de repaso (dentro de una respuesta no cuentan para la nota)": "as a practice question (inside an answer they do not count towards the score)",
"con maqueta": "with layout",
"con portada": "with poster",
"con subtítulos": "with subtitles",
"con sus respuestas": "with its answers",
"con velo": "with an overlay",
"copiarla de los subtítulos": "copy it from the subtitles",
"cuéntanos en qué paso te has quedado": "tell us which step you got stuck on",
"de esta respuesta (máximo": "in this answer (maximum",
"de la decisión": "of decision",
"de la respuesta": "of answer",
"de los colores personalizados": "from the custom colours",
"del anverso": "of the front",
"del cuestionario final": "the final quiz",
"del cuestionario inicial": "the initial quiz",
"del cuestionario inicial (dice qué secciones domina el alumno; con cuestionario final, sus aciertos en las secciones superadas cuentan para la nota)": "of the initial quiz (it tells which sections the learner masters; with a final quiz, correct answers in the passed sections count towards the score)",
"del cuestionario inicial no": "of the initial quiz do not",
"del cuestionario. Puedes deshacerlo con Ctrl+Z.": "of the quiz. You can undo it with Ctrl+Z.",
"del punto": "of hotspot",
"del reverso": "of the back",
"del índice": "the index",
"dentro de la respuesta": "inside answer",
"dentro del cuestionario final": "inside the final quiz",
"dentro del cuestionario inicial": "inside the initial quiz",
"derecha: pon el contenido a la izquierda": "right: put the content on the left",
"descargado: «": "downloaded: «",
"descripción completa": "full description",
"desde esta diapositiva": "from this slide",
"después de": "after",
"detrás de la portada": "after the cover",
"detrás del índice": "after the index",
"diapositiva de la respuesta": "slide of answer",
"diapositivas vacías. Añade contenido o quítalas (si no, el alumno no las vería).": "empty slides. Add content or remove them (otherwise learners would not see them).",
"diapositivas). Se puede, pero la barra de progreso del alumno cambiará bastante según lo que elija.": "slides). It is allowed, but the learner's progress bar will change quite a lot depending on what they choose.",
"diapositivas, el máximo.": "slides, the maximum.",
"diapositivas. El máximo es": "slides. The maximum is",
"ejemplo": "example",
"el bloque": "block",
"el color de fondo del tema": "the theme background colour",
"el del texto": "the text colour",
"el elemento": "the element",
"el fondo predefinido «": "the preset background «",
"el vídeo no está; cámbialo o quita el bloque.": "the video is missing; change it or remove the block.",
"elementos esta celda es demasiado estrecha para": "elements this cell is too narrow for",
"elementos. Haz clic en uno de la diapositiva o de la lista para editarlo.": "elements. Click one on the slide or in the list to edit it.",
"elige la imagen o quita el bloque.": "choose the image or remove the block.",
"empieza en la diapositiva seleccionada": "starts at the selected slide",
"empieza un curso en blanco": "start a blank course",
"en blanco, sin maqueta": "blank, no layout",
"en el cuestionario final: se recomiendan al menos 2 (elige la sección en «¿Dónde se usa?» de cada pregunta).": "in the final quiz: at least 2 are recommended (choose the section in «Where is it used?» for each question).",
"en el cuestionario inicial: con menos de 3 la exención no es fiable (se recomiendan de 3 a 5).": "in the initial quiz: with fewer than 3 the exemption is not reliable (3 to 5 are recommended).",
"en línea": "inline",
"en total.": "in total.",
"en un lienzo libre": "on a free canvas",
"en una página que se desplaza (vertical),": "on a scrolling page (vertical),",
"en «": "in «",
"entera, quita su opción en la diapositiva de la decisión.": "completely, remove its option on the decision slide.",
"es correcta": "is correct",
"es demasiado grande": "is too large",
"es la correcta": "is the correct one",
"es solo una imagen y no puede ser decorativa: desmarca «Imagen decorativa» y escribe su texto alternativo.": "is only an image and cannot be decorative: untick «Decorative image» and write its alternative text.",
"es solo una imagen: escribe su texto alternativo (es lo que oye quien usa un lector de pantalla y el nombre de la opción).": "is only an image: write its alternative text (it is what screen reader users hear and the name of the option).",
"escribe la dirección.": "type the address.",
"escríbenos desde la página de contacto": "write to us from the contact page",
"español": "Spanish",
"esta celda": "this cell",
"esta diapositiva": "this slide",
"estas celdas": "these cells",
"falta descripción": "description missing",
"falta texto alternativo": "alternative text missing",
"guardado en los colores personalizados del curso.": "saved in the course's custom colours.",
"hemos detectado un gráfico o una imagen": "we have detected a chart or an image",
"imágenes": "images",
"inglés": "English",
"izquierda: pon el contenido a la derecha": "left: put the content on the right",
"la decisión con sus respuestas": "the decision with its answers",
"la decisión no tiene pregunta o situación.": "the decision has no question or situation.",
"la decisión «": "the decision «",
"la diapositiva": "the slide",
"la dirección tiene que empezar por https:// o http://.": "the address must start with https:// or http://.",
"la opción": "option",
"la pregunta": "the question",
"la sección «Cuestionario inicial» con «Tu itinerario».": "the «Initial quiz» section with «Your learning path».",
"libre": "free",
"megapíxeles (por ejemplo, 8000 × 5000).": "megapixels (for example, 8000 × 5000).",
"megapíxeles) se han omitido.": "megapixels) have been left out.",
"mientras trabajas. Para tener una copia segura, usa «Guardar copia».": "while you work. To have a safe copy, use «Save a copy».",
"miércoles": "Wednesday",
"movido a la posición": "moved to position",
"más.": "more.",
"navegación": "navigation",
"no cuenta para la nota": "does not count towards the score",
"no se puede llegar a la nota mínima (": "the passing score cannot be reached (",
"no tiene": "has no",
"no tiene texto.": "has no text.",
"no tiene título ni contenido.": "has no title or content.",
"no tiene título.": "has no title.",
"no tienen": "have no",
"paneles horizontales": "horizontal panels",
"para guardarlo en el navegador. Se ha guardado todo lo demás.": "to save it in the browser. Everything else has been saved.",
"para imprimir o compartir; las tarjetas salen con sus dos caras": "to print or share; cards appear with both sides",
"para que se lea bien. En el móvil y en el modo accesible no se muestra.": "so that it reads well. It is not shown on phones or in accessible mode.",
"pasa a la sección «": "moves to section «",
"pasa a ser el índice fijo,": "becomes the fixed index,",
"por diapositivas,": "slide by slide,",
"pregunta de repaso": "practice question",
"preguntas de repaso": "practice questions",
"preguntas del cuestionario inicial o del cuestionario final evalúan esta sección: se quedarán sin «Sección».": "questions of the initial quiz or the final quiz assess this section: they will be left without a «Section».",
"preguntas que la evaluaban se quedan sin «Sección».": "questions that assessed it are left without a «Section».",
"preguntas. El máximo es": "questions. The maximum is",
"preguntas. El máximo es 100 (es el límite de datos que guarda un LMS con SCORM 1.2).": "questions. The maximum is 100 (it is the data limit an LMS stores with SCORM 1.2).",
"puntúa": "graded",
"px de ancho.": "px wide.",
"px, sin texto alternativo)": "px, no alternative text)",
"px: en este hueco puede verse borrosa. Para que se vea nítida, usa una de al menos": "px: in this space it may look blurry. To make it sharp, use one at least",
"página.": "page.",
"páginas": "pages",
"páginas.": "pages.",
"páginas. El máximo es": "pages. The maximum is",
"píxeles": "pixels",
"quita esta diapositiva.": "remove this slide.",
"quitado de la celda": "removed from cell",
"quitado de la lista (los elementos que lo usan lo conservan).": "removed from the list (elements that use it keep it).",
"quitado. Ctrl+Z para deshacer.": "removed. Ctrl+Z to undo.",
"quítalo en «Curso».": "remove it in «Course».",
"recomendado": "recommended",
"repaso o evaluación": "practice or assessment",
"secciones, el índice las agrupa en bloques de 6 a 8 para que se lean mejor.": "sections, the index groups them in blocks of 6 to 8 so they are easier to read.",
"sección en «¿Dónde se usa?» › «Sección».": "section in «Where is it used?» › «Section».",
"secuencial": "sequential",
"sigue hasta el final del curso": "continues to the end of the course",
"siguiente": "next",
"sin IndexedDB": "no IndexedDB",
"sin descripción": "without a description",
"sin límite": "unlimited",
"sin subtítulos": "without subtitles",
"sin texto alternativo: escríbelo o marca «Imagen decorativa».": "without alternative text: write it or tick «Decorative image».",
"sin transcripción.": "without a transcript.",
"solo texto": "text only",
"su diapositiva pasa": "its slide moves",
"sus diapositivas se quedan": "its slides stay",
"sábado": "Saturday",
"texto": "text",
"texto, imagen, vídeo, infografía…": "text, image, video, infographic…",
"todo el curso": "the whole course",
"todo el curso desde el principio": "the whole course from the beginning",
"todo el curso desde esta diapositiva": "the whole course from this slide",
"título": "title",
"título ni ejemplo": "title or example",
"título ni texto": "title or text",
"un camino": "a path",
"un puzle": "a puzzle",
"una imagen": "an image",
"una línea de tiempo": "a timeline",
"una respuesta": "single answer",
"varias respuestas": "multiple answers",
"verdadero/falso": "true/false",
"vídeos": "videos",
"y 100": "and 100",
"y añadir solo las descripciones.": "and add only the descriptions.",
"y te respondemos.": "and we will answer you.",
"ya tiene": "already has",
"¡Gracias por tu valoración (": "Thank you for your rating (",
"¡Gracias! Me alegro.": "Thank you! I am glad.",
"¡Listo! Ya lo tienes.": "All set! You have it.",
"«Buena opción» es opcional (una o varias): su respuesta lleva ✓ verde y las demás un aviso suave. No cuenta para la nota. Dentro de las respuestas solo puede haber preguntas de repaso.": "«Good option» is optional (one or several): its answer gets a green ✓ and the others a gentle notice. It does not count towards the score. Inside the answers there can only be practice questions.",
"«Has llegado al final» es siempre la última diapositiva.": "«You have reached the end» is always the last slide.",
"«Has llegado al final» es siempre la última diapositiva: no se puede mover.": "«You have reached the end» is always the last slide: it cannot be moved.",
"«Has llegado al final» no se puede eliminar: el curso termina siempre en ella. Puedes cambiar su texto y su imagen.": "«You have reached the end» cannot be deleted: the course always ends there. You can change its text and its image.",
"«Has llegado al final» va siempre al final: la sección se añade en la diapositiva anterior.": "«You have reached the end» always goes at the end: the section is added on the previous slide.",
"«Tu itinerario» se crea solo después del cuestionario inicial: no se puede eliminar.": "«Your learning path» is created automatically after the initial quiz: it cannot be deleted.",
"«Tu itinerario» va siempre detrás del cuestionario inicial: no se puede mover.": "«Your learning path» always goes after the initial quiz: it cannot be moved.",
"· Decisión «": "· Decision «",
"· Editor SCORM | Lienzoo": "· SCORM editor | Lienzoo",
"· Infografía": "· Infographic",
"· Zonas sensibles": "· Hotspots",
"· con cuestionario inicial (": "· with an initial quiz (",
"· idioma de los botones:": "· button language:",
"· intercambiar con:": "· swap with:",
"· pocas": "· few",
"· puntúa": "· graded",
"· se completa al aprobar el cuestionario final (": "· completed by passing the final quiz (",
"· se completa al ver todas las diapositivas (sin nota)": "· completed by viewing all slides (no score)",
"· vacía": "· empty",
"» (con sus respuestas)": "» (with its answers)",
"» (fija)": "» (fixed)",
"» aplicado. Ctrl+Z para deshacer.": "» applied. Ctrl+Z to undo.",
"» de la diapositiva": "» on slide",
"» del punto": "» of hotspot",
"» descargada.": "» downloaded.",
"» eliminada con sus diapositivas.": "» deleted with its slides.",
"» eliminada; sus diapositivas se conservan.": "» deleted; its slides are kept.",
"» es fija: no se puede mover": "» is fixed: it cannot be moved",
"» movida a la posición": "» moved to position",
"» no se puede saltar: el alumno la verá siempre, aunque la supere en el cuestionario inicial.": "» cannot be skipped: the learner will always see it, even if they pass it in the initial quiz.",
"» no se puede saltar: sus preguntas del cuestionario inicial no eximen de verla.": "» cannot be skipped: its initial quiz questions do not exempt from viewing it.",
"» quitada; sus diapositivas se quedan": "» removed; its slides stay",
"» sin icono propio (se ve el libro).": "» without its own icon (the book is shown).",
"» tiene": "» has",
"» y sus respuestas": "» and its answers",
"» ya empieza en la diapositiva": "» already starts on slide",
"» ya se puede saltar si el alumno la supera en el cuestionario inicial.": "» can now be skipped if the learner passes it in the initial quiz.",
"», cambiando el nombre": "», renaming",
"». Ctrl+Z para deshacer.": "». Ctrl+Z to undo.",
"»: añade contenido a la sección antes de moverla.": "»: add content to the section before moving it.",
"¿Activar el cuestionario inicial?": "Turn on the initial quiz?",
"¿Añadir un cuestionario final?": "Add a final quiz?",
"¿Añadir un índice al curso?": "Add an index to the course?",
"¿Buscas el paso a paso? Mira el": "Looking for step-by-step guidance? See the",
"¿Cambiar a una sola respuesta correcta?": "Change to a single correct answer?",
"¿Cambiar a verdadero o falso?": "Change to true or false?",
"¿Cambiar de maqueta?": "Change layout?",
"¿Cambiar el idioma ahora?": "Change the language now?",
"¿Cambiar también los botones del curso a inglés?": "Change the course buttons to English too?",
"¿Cerrar sin guardar copia?": "Close without saving a copy?",
"¿Convertirla en pregunta de repaso?": "Turn it into a practice question?",
"¿Cómo funciona?": "How does it work?",
"¿Cómo quieres importarlo?": "How do you want to import it?",
"¿De dónde sale el vídeo?": "Where does the video come from?",
"¿Dónde está guardado tu curso?": "Where is your course saved?",
"¿Dónde se usa?": "Where is it used?",
"¿Eliminar la decisión": "Delete decision",
"¿Eliminar la diapositiva": "Delete slide",
"¿Eliminar la sección «": "Delete section «",
"¿Mover la pregunta al cuestionario final?": "Move the question to the final quiz?",
"¿Mover la pregunta al cuestionario inicial?": "Move the question to the initial quiz?",
"¿Nos ayudas a mejorar?": "Will you help us improve?",
"¿Nos cuentas por qué? (opcional)": "Will you tell us why? (optional)",
"¿Ordenador compartido? Borra la copia al terminar.": "Shared computer? Delete the copy when you finish.",
"¿Primera vez en el editor?": "First time in the editor?",
"¿Quitar la opción": "Remove option",
"¿Qué buscabas? (opcional)": "What were you looking for? (optional)",
"¿Reemplazar la copia del navegador?": "Replace the copy in the browser?",
"¿Sacar la pregunta del cuestionario final?": "Take the question out of the final quiz?",
"¿Sacar la pregunta del cuestionario inicial?": "Take the question out of the initial quiz?",
"¿Te ayudo?": "Can I help?",
"¿Te ha servido esta respuesta?": "Was this answer useful?",
"¿Te ha servido?": "Was it useful?",
"¿Tu archivo se sube a un servidor?": "Is your file uploaded to a server?",
"Árbol de decisión": "Decision tree",
"Índice": "Index",
"Índice añadido": "Index added",
"Índice de secciones": "Section index",
"Índice detrás de la portada": "Index after the cover",
"Índice quitado.": "Index removed.",
"Índice visual": "Visual index",
"Índice · fijo": "Index · fixed",
"Última descarga:": "Last download:",
"↑ Subir": "↑ Up",
"↑ ↓ (en la lista de diapositivas)": "↑ ↓ (in the slide list)",
"↓ Bajar": "↓ Down",
"✓ Completa": "✓ Complete",
"✓ buena opción": "✓ good option",
"⤓ Descargar ahora": "⤓ Download now",
"⤓ Descargar proyecto": "⤓ Download project",
"⤓ Guardar copia antes": "⤓ Save a copy first"
};
  D.frags = [
[
" gráfico o SmartArt no se ha podido mostrar (solo se dibujan los gráficos de columnas y de barras): no se ve en la diapositiva. Añádelo como imagen si lo necesitas.",
" chart or SmartArt could not be shown (only column and bar charts are drawn): it is not visible on the slide. Add it as an image if you need it."
],
[
" gráficos o SmartArt no se han podido mostrar (solo se dibujan los gráficos de columnas y de barras): no se ven en la diapositiva. Añádelos como imagen si los necesitas.",
" charts or SmartArt could not be shown (only column and bar charts are drawn): they are not visible on the slide. Add them as an image if you need them."
],
[
" objeto incrustado no se ha podido importar.",
" embedded object could not be imported."
],
[
" objetos incrustados no se han podido importar.",
" embedded objects could not be imported."
],
[
" imagen dañada o en un formato no compatible (EMF, WMF o TIFF) se ha omitido.",
" damaged image or image in an unsupported format (EMF, WMF or TIFF) has been left out."
],
[
" imágenes dañadas o en un formato no compatible (EMF, WMF o TIFF) se han omitido.",
" damaged images or images in an unsupported format (EMF, WMF or TIFF) have been left out."
],
[
" audio no se incluye.",
" audio file is not included."
],
[
" audios no se incluyen.",
" audio files are not included."
],
[
" vídeo en un formato que este navegador no reproduce (por ejemplo .wmv, .avi o algunos .mov) se ha dejado como imagen. Conviértelo a MP4 (H.264) y añádelo con el botón «Vídeo».",
" video in a format this browser does not play (for example .wmv, .avi or some .mov) has been left as an image. Convert it to MP4 (H.264) and add it with the «Video» button."
],
[
" vídeos en un formato que este navegador no reproduce (por ejemplo .wmv, .avi o algunos .mov) se han dejado como imagen. Conviértelos a MP4 (H.264) y añádelos con el botón «Vídeo».",
" videos in a format this browser does not play (for example .wmv, .avi or some .mov) have been left as an image. Convert them to MP4 (H.264) and add them with the «Video» button."
],
[
" vídeo no estaba dentro del archivo y se ha dejado como imagen.",
" video was not inside the file and has been left as an image."
],
[
" vídeos no estaban dentro del archivo y se han dejado como imagen.",
" videos were not inside the file and have been left as an image."
],
[
" vídeo estaba vinculado a un archivo del ordenador donde se hizo la presentación (no va dentro del .pptx). Se ha dejado su portada: añade el vídeo con el botón «Vídeo».",
" video was linked to a file on the computer where the presentation was made (it is not inside the .pptx). Its poster has been kept: add the video with the «Video» button."
],
[
" vídeos estaban vinculados a un archivo del ordenador donde se hizo la presentación (no van dentro del .pptx). Se han dejado sus portadas: añade los vídeos con el botón «Vídeo».",
" videos were linked to a file on the computer where the presentation was made (they are not inside the .pptx). Their posters have been kept: add the videos with the «Video» button."
],
[
" vídeo en línea de un servicio distinto de YouTube o Vimeo se ha dejado como imagen.",
" online video from a service other than YouTube or Vimeo has been left as an image."
],
[
" vídeos en línea de un servicio distinto de YouTube o Vimeo se han dejado como imagen.",
" online videos from a service other than YouTube or Vimeo have been left as an image."
],
[
" enlace de texto con una dirección no segura (no http/https) se ha quitado.",
" text link with an unsafe address (not http/https) has been removed."
],
[
" enlaces de texto con una dirección no segura (no http/https) se han quitado.",
" text links with an unsafe address (not http/https) have been removed."
],
[
" archivo del proyecto (imagen, vídeo, audio o documento) faltaba, estaba dañado, no era del tipo que dice o era demasiado grande y se ha quitado.",
" project file (image, video, audio or document) was missing, damaged, not the type it claimed or too large and has been removed."
],
[
" archivos del proyecto (imágenes, vídeos, audios o documentos) faltaban, estaban dañados, no eran del tipo que dicen o eran demasiado grandes y se han quitado.",
" project files (images, videos, audio or documents) were missing, damaged, not the type they claimed or too large and have been removed."
],
[
" pregunta dentro de las respuestas de una decisión se ha convertido en pregunta de repaso (ahí no cuenta para la nota).",
" question inside decision answers has been turned into a practice question (it does not count towards the score there)."
],
[
" preguntas dentro de las respuestas de una decisión se han convertido en preguntas de repaso (ahí no cuentan para la nota).",
" questions inside decision answers have been turned into practice questions (they do not count towards the score there)."
],
[
" imagen demasiado grande (más de ",
" image that was too large (over "
],
[
" imágenes demasiado grandes (más de ",
" images that were too large (over "
],
[
" megapíxeles) se ha omitido.",
" megapixels) has been left out."
],
[
" vídeo de más de ",
" video over "
],
[
" vídeos de más de ",
" videos over "
],
[
" MB se ha dejado como imagen.",
" MB has been left as an image."
],
[
" vídeo no cabe en el límite de ",
" video does not fit in the limit of "
],
[
" vídeos no caben en el límite de ",
" videos do not fit in the limit of "
],
[
" MB de vídeo por curso y se ha dejado como imagen. Puedes enlazarlo desde YouTube o Vimeo.",
" MB of video per course and has been left as an image. You can link it from YouTube or Vimeo."
],
[
" vídeo se ha quitado porque el curso pasaba de ",
" video has been removed because the course went over "
],
[
" vídeos se han quitado porque el curso pasaba de ",
" videos have been removed because the course went over "
],
[
" MB de vídeo. Puedes enlazarlo desde YouTube o Vimeo.",
" MB of video. You can link it from YouTube or Vimeo."
],
[
"La nueva maqueta tiene menos celdas: se eliminará 1 elemento: ",
"The new layout has fewer cells: this will delete 1 element: "
],
[
" elementos: ",
" elements: "
],
[
" Se conserva 1 elemento.",
" Kept: 1 element."
],
[
" elementos.",
" elements."
],
[
". Es la última que falta.",
". It is the last one missing."
],
[
". Faltan ",
". Missing: "
],
[
"(se abre en una pestaña nueva)",
"(opens in a new tab)"
],
[
".pdf hasta 50 MB y 150 páginas · .pptx hasta 500 MB",
".pdf up to 50 MB and 150 pages · .pptx up to 500 MB"
],
[
"empieza un curso en blanco",
"start a blank course"
],
[
"en un lienzo libre",
"on a free canvas"
],
[
"abre un proyecto",
"open a project"
],
[
", todo en tu navegador",
", everything in your browser"
],
[
"centro de ayuda de la herramienta",
"tool's help centre"
],
[
": esta diapositiva",
": this slide"
],
[
"sigue hasta el final del curso",
"continues to the end of the course"
],
[
"texto, imagen, vídeo, infografía…",
"text, image, video, infographic…"
],
[
"en blanco, sin maqueta",
"blank, no layout"
],
[
"repaso o evaluación",
"practice or assessment"
],
[
"cada opción lleva a su respuesta",
"each option leads to its answer"
],
[
"Descarga tu curso SCORM: un .zip para tu plataforma de formación (Moodle, Cornerstone, SAP…)",
"Download your SCORM course: a .zip for your LMS (Moodle, Cornerstone, SAP…)"
],
[
"para imprimir o compartir; las tarjetas salen con sus dos caras",
"to print or share; cards appear with both sides"
],
[
"una imagen",
"an image"
],
[
" con velo",
" with an overlay"
],
[
"el fondo predefinido «",
"the preset background «"
],
[
"el color de fondo del tema",
"the theme background colour"
],
[
"Ahora: ",
"Now: "
],
[
"La planta queda a la ",
"The plant is on the "
],
[
"derecha: pon el contenido a la izquierda",
"right: put the content on the left"
],
[
"izquierda: pon el contenido a la derecha",
"left: put the content on the right"
],
[
" para que se lea bien. En el móvil y en el modo accesible no se muestra.",
" so that it reads well. It is not shown on phones or in accessible mode."
],
[
" Velo para que se lea el texto",
" Overlay to make the text readable"
],
[
"Maqueta cambiada: ",
"Layout changed: "
],
[
" Se conservan ",
" Kept: "
],
[
"La nueva maqueta tiene menos celdas: se eliminarán ",
"The new layout has fewer cells: this will delete "
],
[
". Puedes deshacerlo con Ctrl+Z.",
". You can undo it with Ctrl+Z."
],
[
"Pegado en la celda ",
"Pasted in cell "
],
[
"Para la celda ",
"For cell "
],
[
"Pegar: ",
"Paste: "
],
[
"Decisión añadida en la celda ",
"Decision added in cell "
],
[
", con dos opciones y una diapositiva de respuesta para cada una.",
", with two options and an answer slide for each one."
],
[
" añadido en la celda ",
" added in cell "
],
[
"Vídeo añadido en la celda ",
"Video added in cell "
],
[
"Decisión quitada de la celda ",
"Decision removed from cell "
],
[
": sus respuestas quedan como diapositivas normales.",
": its answers remain as normal slides."
],
[
" quitado de la celda ",
" removed from cell "
],
[
" Ctrl+Z para deshacer.",
" Ctrl+Z to undo."
],
[
"Título ",
"Title "
],
[
"Texto ",
"Text "
],
[
"Fondo ",
"Background "
],
[
"Segundo color del degradado ",
"Second gradient colour "
],
[
"Opacidad del fondo ",
"Background opacity "
],
[
"Tamaño del texto ",
"Text size "
],
[
"Alineación del texto ",
"Text alignment "
],
[
"Cara: ",
"Side: "
],
[
"del anverso",
"of the front"
],
[
"del reverso",
"of the back"
],
[
"Poco contraste entre el texto y el fondo (",
"Low contrast between text and background ("
],
[
" · intercambiar con: ",
" · swap with: "
],
[
" · vacía",
" · empty"
],
[
"Elemento movido a la celda ",
"Element moved to cell "
],
[
" es la correcta",
" is the correct one"
],
[
" (color personalizado)",
" (custom colour)"
],
[
"Color personalizado ",
"Custom colour "
],
[
" quitado de la lista (los elementos que lo usan lo conservan).",
" removed from the list (elements that use it keep it)."
],
[
"Color ",
"Colour "
],
[
" guardado en los colores personalizados del curso.",
" saved in the course's custom colours."
],
[
"Quitar ",
"Remove "
],
[
" de los colores personalizados",
" from the custom colours"
],
[
" movido a la posición ",
" moved to position "
],
[
" quitado. Ctrl+Z para deshacer.",
" removed. Ctrl+Z to undo."
],
[
"Máximo ",
"Maximum "
],
[
"Puntos (",
"Hotspots ("
],
[
"Este punto está casi encima del punto ",
"This hotspot is almost on top of hotspot "
],
[
": sepáralos para que se puedan pulsar los dos.",
": separate them so both can be clicked."
],
[
"El número o el icono del punto se ve poco sobre ese color (",
"The hotspot number or icon is hard to see on that colour ("
],
[
"Añadir ",
"Add "
],
[
" añadida a la ventana del punto (bloque ",
" added to the hotspot window (block "
],
[
"). Escribe su texto alternativo.",
"). Write its alternative text."
],
[
" añadido a la ventana del punto (bloque ",
" added to the hotspot window (block "
],
[
": bloque movido a la posición ",
": block moved to position "
],
[
" el bloque ",
" block "
],
[
": bloque quitado. Ctrl+Z para deshacer.",
": block removed. Ctrl+Z to undo."
],
[
"Texto del bloque ",
"Text of block "
],
[
"con subtítulos",
"with subtitles"
],
[
"sin subtítulos",
"without subtitles"
],
[
"con portada",
"with poster"
],
[
" añadido. Escribe su título.",
" added. Write its title."
],
[
"Infografía cambiada a ",
"Infographic changed to "
],
[
" elementos esta celda es demasiado estrecha para ",
" elements this cell is too narrow for "
],
[
"paneles horizontales",
"horizontal panels"
],
[
"una línea de tiempo",
"a timeline"
],
[
"un puzle",
"a puzzle"
],
[
"un camino",
"a path"
],
[
": se ven en vertical.",
": they are shown vertically."
],
[
": se ven como lista de tarjetas (igual que en el curso).",
": they are shown as a list of cards (as in the course)."
],
[
" Usa una celda más ancha o menos elementos.",
" Use a wider cell or fewer elements."
],
[
"Elemento ",
"Element "
],
[
"Entre ",
"Between "
],
[
" elementos. Haz clic en uno de la diapositiva o de la lista para editarlo.",
" elements. Click one on the slide or in the list to edit it."
],
[
"Elementos (",
"Elements ("
],
[
"Poco contraste entre el texto y este color (",
"Low contrast between the text and this colour ("
],
[
":1). Elige un color más claro o más oscuro.",
":1). Choose a lighter or darker colour."
],
[
"El texto se pone claro u oscuro solo para que se lea (",
"The text turns light or dark automatically so that it can be read ("
],
[
"Contenido ampliado del elemento ",
"Extended content of element "
],
[
"Pasos (",
"Steps ("
],
[
"Al abrir el paso ",
"When step is opened "
],
[
"Editar el paso ",
"Edit step "
],
[
"Editar el elemento ",
"Edit element "
],
[
"Va a: ",
"Goes to: "
],
[
"Color del texto: ",
"Text colour: "
],
[
"el del texto",
"the text colour"
],
[
"O escribe el número ",
"Or type the number "
],
[
" Escribe su texto alternativo.",
" Write its alternative text."
],
[
": elegir, soltar o pegar una imagen",
": choose, drop or paste an image"
],
[
"Imágenes del curso: ",
"Course images: "
],
[
"Cambiar: ",
"Change: "
],
[
"Quitar: ",
"Remove: "
],
[
" px, sin texto alternativo)",
" px, no alternative text)"
],
[
"Imagen de la opción ",
"Image of option "
],
[
": la imagen falta. Elige otra o quítala.",
": the image is missing. Choose another one or remove it."
],
[
" es solo una imagen y no puede ser decorativa: desmarca «Imagen decorativa» y escribe su texto alternativo.",
" is only an image and cannot be decorative: untick «Decorative image» and write its alternative text."
],
[
" es solo una imagen: escribe su texto alternativo (es lo que oye quien usa un lector de pantalla y el nombre de la opción).",
" is only an image: write its alternative text (it is what screen reader users hear and the name of the option)."
],
[
" sin texto alternativo: escríbelo o marca «Imagen decorativa».",
" without alternative text: write it or tick «Decorative image»."
],
[
"La imagen pesa más de ",
"The image is larger than "
],
[
" MB. Redúcela o elige otra.",
" MB. Reduce it or choose another one."
],
[
"La imagen tiene demasiados píxeles. El máximo es ",
"The image has too many pixels. The maximum is "
],
[
" megapíxeles (por ejemplo, 8000 × 5000).",
" megapixels (for example, 8000 × 5000)."
],
[
"La imagen mide ",
"The image is "
],
[
" px: en este hueco puede verse borrosa. Para que se vea nítida, usa una de al menos ",
" px: in this space it may look blurry. To make it sharp, use one at least "
],
[
" px de ancho.",
" px wide."
],
[
"Imagen ",
"Image "
],
[
"del punto ",
"of hotspot "
],
[
"Imagen del detalle ",
"Detail image "
],
[
"Vídeo «",
"Video «"
],
[
"» del punto ",
"» of hotspot "
],
[
"Página ",
"Page "
],
[
"miércoles",
"Wednesday"
],
[
"sábado",
"Saturday"
],
[
" a las ",
" at "
],
[
"sin IndexedDB",
"no IndexedDB"
],
[
"El vídeo ",
"The video "
],
[
" es demasiado grande",
" is too large"
],
[
" para guardarlo en el navegador. Se ha guardado todo lo demás.",
" to save it in the browser. Everything else has been saved."
],
[
"Guardado en este navegador · ",
"Saved in this browser · "
],
[
". ¿Dónde está guardado tu curso?",
". Where is your course saved?"
],
[
"Última descarga: ",
"Last download: "
],
[
" Nada se sube a ningún servidor.",
" Nothing is uploaded to any server."
],
[
" Tu archivo se queda en tu equipo.",
" Your file stays on your device."
],
[
" Este navegador no permite la copia automática (por ejemplo, en una ventana de incógnito).",
" This browser does not allow the automatic copy (for example, in an incognito window)."
],
[
" Guardar automáticamente en este navegador",
" Save automatically in this browser"
],
[
"¿Ordenador compartido? Borra la copia al terminar. ",
"Shared computer? Delete the copy when you finish. "
],
[
" mientras trabajas. Para tener una copia segura, usa «Guardar copia». ",
" while you work. To have a safe copy, use «Save a copy». "
],
[
", guardado en este navegador ",
", saved in this browser "
],
[
"Si lo descartas, se borra la copia. ",
"If you discard it, the copy is deleted. "
],
[
"Tienes una copia sin guardar en tu equipo de ",
"You have an unsaved copy of "
],
[
"). ¿Reemplazarla?",
"). Replace it?"
],
[
"Copia de «",
"Copy of «"
],
[
"» descargada.",
"» downloaded."
],
[
" (se abre en una pestaña nueva)",
" (opens in a new tab)"
],
[
"¡Gracias por tu valoración (",
"Thank you for your rating ("
],
[
"No se ha podido cargar ",
"Could not load "
],
[
" (se abre en otra pestaña)",
" (opens in another tab)"
],
[
"Respondo con la ayuda de la herramienta, sin IA. Guardamos tus preguntas, sin identificarte, para mejorar la ayuda. No escribas datos personales. ",
"I answer with the tool's help, without AI. We keep your questions, without identifying you, to improve the help. Do not type personal data. "
],
[
"No he podido cargar la ayuda. Comprueba la conexión y vuelve a intentarlo, o abre el ",
"I could not load the help. Check your connection and try again, or open the "
],
[
"centro de ayuda",
"help centre"
],
[
"No me lo invento: si no está en la ayuda, no lo sé. Búscalo en el ",
"I do not make things up: if it is not in the help, I do not know. Look for it in the "
],
[
" o elige uno de estos temas.",
" or choose one of these topics."
],
[
"Si no es ninguno, búscalo en el ",
"If it is none of them, look for it in the "
],
[
"Tú: ",
"You: "
],
[
"Asistente: ",
"Assistant: "
],
[
"Si no das con ello, ",
"If you cannot find it, "
],
[
"escríbenos desde la página de contacto",
"write to us from the contact page"
],
[
" y te respondemos.",
" and we will answer you."
],
[
"Prueba a preguntarlo con otras palabras o mira el ",
"Try asking it in other words or look at the "
],
[
"Si aun así no te sale, ",
"If you still cannot do it, "
],
[
"cuéntanos en qué paso te has quedado",
"tell us which step you got stuck on"
],
[
"el elemento",
"the element"
],
[
"He resaltado «",
"I have highlighted «"
],
[
"Ayuda: ",
"Help: "
],
[
"Ayuda sobre ",
"Help about "
],
[
" + Mayús + Z",
" + Shift + Z"
],
[
" + flechas (elemento seleccionado)",
" + arrows (selected element)"
],
[
"Necesita al menos ",
"It needs at least "
],
[
"título",
"title"
],
[
"El paso ",
"Step "
],
[
" no tiene ",
" has no "
],
[
"Los pasos ",
"Steps "
],
[
" no tienen ",
" have no "
],
[
"Punto ",
"Hotspot "
],
[
", bloque ",
", block "
],
[
"elige la imagen o quita el bloque.",
"choose the image or remove the block."
],
[
"la dirección tiene que empezar por https:// o http://.",
"the address must start with https:// or http://."
],
[
"escribe la dirección.",
"type the address."
],
[
"el vídeo no está; cámbialo o quita el bloque.",
"the video is missing; change it or remove the block."
],
[
"El punto ",
"Hotspot "
],
[
" no tiene título ni contenido.",
" has no title or content."
],
[
"Una infografía necesita al menos ",
"An infographic needs at least "
],
[
"El elemento ",
"Element "
],
[
" no tiene título.",
" has no title."
],
[
"Celda ",
"Cell "
],
[
" · Zonas sensibles",
" · Hotspots"
],
[
" · Infografía",
" · Infographic"
],
[
" MB de vídeo. Puedes enlazarlos desde YouTube o Vimeo.",
" MB of video. You can link them from YouTube or Vimeo."
],
[
"El PDF tiene ",
"The PDF has "
],
[
" páginas. El máximo es ",
" pages. The maximum is "
],
[
"Convirtiendo página ",
"Converting page "
],
[
"No se pudo convertir la página ",
"Page could not be converted "
],
[
"Listo: ",
"Done: "
],
[
" página.",
" page."
],
[
" páginas.",
" pages."
],
[
"La presentación tiene ",
"The presentation has "
],
[
" diapositivas. El máximo es ",
" slides. The maximum is "
],
[
"Leyendo diapositiva ",
"Reading slide "
],
[
" megapíxeles) se han omitido.",
" megapixels) have been left out."
],
[
" MB se han dejado como imagen.",
" MB have been left as an image."
],
[
" MB de vídeo por curso y se han dejado como imagen. Puedes enlazarlos desde YouTube o Vimeo.",
" MB of video per course and have been left as an image. You can link them from YouTube or Vimeo."
],
[
"El archivo pesa ",
"The file is "
],
[
" MB si es un PDF).",
" MB if it is a PDF)."
],
[
"El PDF pesa ",
"The PDF is "
],
[
" · Editor SCORM | Lienzoo",
" · SCORM editor | Lienzoo"
],
[
"Tienes cambios sin guardar en tu equipo. ",
"You have changes not saved on your device. "
],
[
"La imagen pesa ",
"The image is "
],
[
"Con este vídeo el curso pasaría de ",
"With this video the course would go over "
],
[
" MB de vídeo (ya lleva ",
" MB of video (it already has "
],
[
"). Usa un vídeo más ligero o un enlace de YouTube o Vimeo.",
"). Use a lighter video or a YouTube or Vimeo link."
],
[
"El vídeo pesa ",
"The video is "
],
[
"Solo puntúan las preguntas del cuestionario final (ahora: ",
"Only final quiz questions are graded (now: "
],
[
"). Las preguntas que pongas en el resto del curso son de repaso: ayudan a practicar y no cuentan para la nota.",
"). The questions you put in the rest of the course are for practice: they help learners practise and do not count towards the score."
],
[
"Cuestionario inicial activado: se ha añadido ",
"Initial quiz turned on: added "
],
[
" la sección «Cuestionario inicial» con «Tu itinerario».",
" the «Initial quiz» section with «Your learning path»."
],
[
"Tu índice de la diapositiva ",
"Your index on slide "
],
[
" pasa a ser el índice fijo, ",
" becomes the fixed index, "
],
[
"Se ha subido al ",
"Raised to "
],
[
" %: con cuestionario final, superar una sección no puede pedir menos que la nota mínima.",
" %: with a final quiz, passing a section cannot require less than the passing score."
],
[
"El % no puede quedar vacío: sigue en ",
"The % cannot be empty: it stays at "
],
[
"El % tiene que estar entre ",
"The % must be between "
],
[
" y 100",
" and 100"
],
[
" (con cuestionario final, como mínimo la nota mínima)",
" (with a final quiz, at least the passing score)"
],
[
": se queda en ",
": it stays at "
],
[
"La nota mínima no puede quedar vacía: sigue en ",
"The passing score cannot be empty: it stays at "
],
[
" % (entre 0 y 100, sin decimales).",
" % (between 0 and 100, no decimals)."
],
[
"El texto y el fondo tienen poco contraste (",
"Text and background have low contrast ("
],
[
":1; WCAG AA pide 4,5:1).",
":1; WCAG AA requires 4.5:1)."
],
[
"Tema «",
"Theme «"
],
[
"» aplicado. Ctrl+Z para deshacer.",
"» applied. Ctrl+Z to undo."
],
[
"Código de color no válido: escribe #rrggbb (por ejemplo #1a73c9). Se mantiene ",
"Invalid colour code: type #rrggbb (for example #1a73c9). Keeping "
],
[
" (el fondo del curso se mantiene)",
" (the course background is kept)"
],
[
" descargado: «",
" downloaded: «"
],
[
" · se completa al aprobar el cuestionario final (",
" · completed by passing the final quiz ("
],
[
", nota mínima ",
", passing score "
],
[
" · se completa al ver todas las diapositivas (sin nota)",
" · completed by viewing all slides (no score)"
],
[
"pregunta de repaso",
"practice question"
],
[
"preguntas de repaso",
"practice questions"
],
[
" · con cuestionario inicial (",
" · with an initial quiz ("
],
[
"; supera una sección con el ",
"; a section is passed with "
],
[
"en una página que se desplaza (vertical), ",
"on a scrolling page (vertical), "
],
[
"por diapositivas, ",
"slide by slide, "
],
[
"navegación ",
"navigation "
],
[
" · idioma de los botones: ",
" · button language: "
],
[
"inglés",
"English"
],
[
"español",
"Spanish"
],
[
"Tamaño estimado del paquete SCORM: como mucho, unos ",
"Estimated SCORM package size: at most about "
],
[
" (suele quedar por debajo).",
" (it is usually smaller)."
],
[
" Ojo: pasa de 100 MB y algunos LMS no dejan subir paquetes tan grandes (en Moodle lo decide la configuración del sitio). Usa vídeos de YouTube o Vimeo en lugar de archivos, audios y documentos más ligeros, o divide el curso.",
" Careful: it is over 100 MB and some LMSs do not allow uploading packages that large (in Moodle it depends on the site settings). Use YouTube or Vimeo videos instead of files, lighter audio and documents, or split the course."
],
[
"Estas imágenes no tienen texto alternativo y se exportarán como decorativas (quien usa un lector de pantalla no sabrá qué muestran):",
"These images have no alternative text and will be exported as decorative (screen reader users will not know what they show):"
],
[
" más.",
" more."
],
[
"Ir a la diapositiva ",
"Go to slide "
],
[
"Título del curso (es lo que verá el alumno en el reproductor y el nombre del .zip):",
"Course title (it is what learners will see in the player and the name of the .zip):"
],
[
"Por ejemplo: ",
"For example: "
],
[
"Tu curso aún no tiene título: «Curso sin título» es lo que verá el alumno en el reproductor y el nombre del .zip. Escríbelo aquí:",
"Your course has no title yet: «Curso sin título» is what learners will see in the player and the name of the .zip. Type it here:"
],
[
"la decisión no tiene pregunta o situación.",
"the decision has no question or situation."
],
[
"la opción ",
"option "
],
[
" no tiene texto.",
" has no text."
],
[
", celda ",
", cell "
],
[
": el enlace no tiene dirección.",
": the link has no address."
],
[
": la imagen está vacía. Elige una imagen o quita el elemento.",
": the image is empty. Choose an image or remove the element."
],
[
": la diapositiva está vacía. Añade contenido (si no, el alumno no vería esta respuesta).",
": the slide is empty. Add content (otherwise learners would not see this answer)."
],
[
" diapositivas vacías. Añade contenido o quítalas (si no, el alumno no las vería).",
" empty slides. Add content or remove them (otherwise learners would not see them)."
],
[
"El curso tiene ",
"The course has "
],
[
" preguntas. El máximo es 100 (es el límite de datos que guarda un LMS con SCORM 1.2).",
" questions. The maximum is 100 (it is the data limit an LMS stores with SCORM 1.2)."
],
[
"No se ha podido cargar el fondo predefinido «",
"The preset background could not be loaded «"
],
[
"» de la diapositiva ",
"» on slide "
],
[
"Preparando la diapositiva ",
"Preparing slide "
],
[
"No se ha podido leer la tipografía ",
"The font could not be read "
],
[
" páginas",
" pages"
],
[
" imágenes",
" images"
],
[
"Hay ",
"There are "
],
[
" sin descripción",
" without a description"
],
[
" vídeos",
" videos"
],
[
" sin transcripción.",
" without a transcript."
],
[
" Sin ellas, las personas que usan lector de pantalla no sabrán qué muestran.",
" Without them, people who use a screen reader will not know what they show."
],
[
"Se ha descargado ",
"Downloaded "
],
[
"). Súbelo a tu LMS como paquete SCORM 1.2, sin descomprimirlo.",
"). Upload it to your LMS as a SCORM 1.2 package, without unzipping it."
],
[
"El LMS recibirá la nota y aprobado o suspenso (nota mínima: ",
"The LMS will receive the score and pass or fail (passing score: "
],
[
"En el PDF se verá cortado el texto de ",
"In the PDF the text will be cut off in "
],
[
"esta celda",
"this cell"
],
[
"estas celdas",
"these cells"
],
[
" Las preguntas aparecen sin la respuesta correcta marcada.",
" Questions appear without the correct answer marked."
],
[
" Las tarjetas que giran aparecen con sus dos caras.",
" Flip cards appear with both sides."
],
[
"Proyecto descargado: ",
"Project downloaded: "
],
[
"). Para seguir otro día, ábrelo desde esta página con «abre un proyecto» (debajo de la zona para arrastrar el archivo).",
"). To continue another day, open it from this page with «open a project» (below the area for dragging the file)."
],
[
"esta diapositiva",
"this slide"
],
[
"todo el curso desde el principio",
"the whole course from the beginning"
],
[
"todo el curso desde esta diapositiva",
"the whole course from this slide"
],
[
" (Ctrl+Mayús+P)",
" (Ctrl+Shift+P)"
],
[
"todo el curso",
"the whole course"
],
[
"desde esta diapositiva",
"from this slide"
],
[
"Vista previa de ",
"Preview of "
],
[
"Vista previa · Diapositiva ",
"Preview · Slide "
],
[
"Vista previa del curso ",
"Course preview "
],
[
"(así lo verá el alumno; no se registra nada)",
"(this is how learners will see it; nothing is recorded)"
],
[
"Vista previa de la diapositiva ",
"Preview of slide "
],
[
"Diapositiva con maqueta (",
"Slide with layout ("
],
[
" en línea",
" inline"
],
[
"sus diapositivas se quedan",
"its slides stay"
],
[
"empieza en la diapositiva seleccionada",
"starts at the selected slide"
],
[
"Miniatura no dibujada:",
"Thumbnail not drawn:"
],
[
"falta descripción",
"description missing"
],
[
"falta texto alternativo",
"alternative text missing"
],
[
"solo texto",
"text only"
],
[
"descripción completa",
"full description"
],
[
" (puntúa)",
" (graded)"
],
[
" (pregunta de repaso, no cuenta para la nota)",
" (practice question, does not count towards the score)"
],
[
", sección «",
", section «"
],
[
"Diapositiva movida a la posición ",
"Slide moved to position "
],
[
"La diapositiva ",
"Slide "
],
[
" pasa a la sección «",
" moves to section «"
],
[
"». Ctrl+Z para deshacer.",
"». Ctrl+Z to undo."
],
[
" con maqueta",
" with layout"
],
[
"Texto de la celda ",
"Cell text "
],
[
" añadido.",
" added."
],
[
"El curso ya tiene una pantalla de resultado (diapositiva ",
"The course already has a result screen (slide "
],
[
" añadida a la respuesta ",
" added to answer "
],
[
" como pregunta de repaso (dentro de una respuesta no cuentan para la nota)",
" as a practice question (inside an answer they do not count towards the score)"
],
[
" añadida en la posición ",
" added at position "
],
[
"¿Eliminar la diapositiva ",
"Delete slide "
],
[
"Accesibilidad: ",
"Accessibility: "
],
[
" Es decorativa",
" It is decorative"
],
[
"Desmarcada porque ",
"Unticked because "
],
[
"hemos detectado un gráfico o una imagen",
"we have detected a chart or an image"
],
[
" Esta página solo tiene texto",
" This page only has text"
],
[
"Siguiente que falta ",
"Next missing "
],
[
"Siguiente que falta: ",
"Next missing: "
],
[
" en total.",
" in total."
],
[
"Fondo del curso: ",
"Course background: "
],
[
" Puedes ",
" You can "
],
[
"copiarla de los subtítulos",
"copy it from the subtitles"
],
[
" y añadir solo las descripciones.",
" and add only the descriptions."
],
[
" Con la navegación secuencial hay que responderla para avanzar.",
" With sequential navigation it must be answered to move on."
],
[
" Puede seguir sin responderla.",
" The learner can carry on without answering it."
],
[
" Cuenta para la nota",
" Counts towards the score"
],
[
"Pregunta con nota ",
"Graded question "
],
[
"El índice se muestra a partir de 3 secciones (ahora hay ",
"The index is shown from 3 sections on (now there are "
],
[
"). Añade secciones o ",
"). Add sections or "
],
[
"quítalo en «Curso».",
"remove it in «Course»."
],
[
"quita esta diapositiva.",
"remove this slide."
],
[
"Con ",
"With "
],
[
" secciones, el índice las agrupa en bloques de 6 a 8 para que se lean mejor.",
" sections, the index groups them in blocks of 6 to 8 so they are easier to read."
],
[
"Va siempre ",
"It always goes "
],
[
" Se quita en «Curso».",
" It is removed in «Course»."
],
[
"Si dejas un campo vacío, se usa el texto que aparece en gris. Nota mínima: ",
"If you leave a field empty, the text in grey is used. Passing score: "
],
[
" %. Intentos: ",
" %. Attempts: "
],
[
"sin límite",
"unlimited"
],
[
"Correcta: la opción ",
"Correct: option "
],
[
"Correctas: las opciones ",
"Correct: options "
],
[
"Cuestionario final · Pregunta ",
"Final quiz · Question "
],
[
" · puntúa",
" · graded"
],
[
"Pregunta ",
"Question "
],
[
" del cuestionario inicial (dice qué secciones domina el alumno; con cuestionario final, sus aciertos en las secciones superadas cuentan para la nota)",
" of the initial quiz (it tells which sections the learner masters; with a final quiz, correct answers in the passed sections count towards the score)"
],
[
"Texto de la opción ",
"Text of option "
],
[
"Eliminar la opción ",
"Delete option "
],
[
"La opción ",
"Option "
],
[
" es correcta",
" is correct"
],
[
"+ Imagen en la opción ",
"+ Image in option "
],
[
" Barajar las respuestas",
" Shuffle the answers"
],
[
"Diapositiva ",
"Slide "
],
[
"Enlace: ",
"Link: "
],
[
"Vídeo: ",
"Video: "
],
[
"Índice añadido ",
"Index added "
],
[
"Sección «",
"Section «"
],
[
", no se puede saltar",
", cannot be skipped"
],
[
", plegada",
", collapsed"
],
[
"» movida a la posición ",
"» moved to position "
],
[
"Opciones de «",
"Options for «"
],
[
"La sección «",
"Section «"
],
[
"» ya empieza en la diapositiva ",
"» already starts on slide "
],
[
"Sección añadida en la diapositiva ",
"Section added on slide "
],
[
"», cambiando el nombre",
"», renaming"
],
[
"Sección renombrada: «",
"Section renamed: «"
],
[
"Eliminar la sección y sus ",
"Delete the section and its "
],
[
"¿Eliminar la sección «",
"Delete section «"
],
[
"Puedes quitar solo la sección (",
"You can remove only the section ("
],
[
"su diapositiva pasa",
"its slide moves"
],
[
" a la sección ",
" to section "
],
[
") o quitarla con sus diapositivas.",
") or remove it with its slides."
],
[
" preguntas del cuestionario inicial o del cuestionario final evalúan esta sección: se quedarán sin «Sección».",
" questions of the initial quiz or the final quiz assess this section: they will be left without a «Section»."
],
[
"» quitada; sus diapositivas se quedan",
"» removed; its slides stay"
],
[
" en «",
" in «"
],
[
" 1 pregunta que la evaluaba se queda sin «Sección».",
" 1 question that assessed it is left without a «Section»."
],
[
" preguntas que la evaluaban se quedan sin «Sección».",
" questions that assessed it are left without a «Section»."
],
[
" Ctrl + Z lo deshace.",
" Ctrl + Z undoes it."
],
[
"» eliminada con sus diapositivas.",
"» deleted with its slides."
],
[
"» eliminada; sus diapositivas se conservan.",
"» deleted; its slides are kept."
],
[
"Opciones de la sección «",
"Options for section «"
],
[
"» no se puede saltar: el alumno la verá siempre, aunque la supere en el cuestionario inicial.",
"» cannot be skipped: the learner will always see it, even if they pass it in the initial quiz."
],
[
"» ya se puede saltar si el alumno la supera en el cuestionario inicial.",
"» can now be skipped if the learner passes it in the initial quiz."
],
[
"Icono de «",
"Icon for «"
],
[
"» sin icono propio (se ve el libro).",
"» without its own icon (the book is shown)."
],
[
"Opciones de la diapositiva ",
"Options for slide "
],
[
"detrás del índice",
"after the index"
],
[
"detrás de la portada",
"after the cover"
],
[
"al principio del curso",
"at the beginning of the course"
],
[
" del cuestionario inicial no ",
" of the initial quiz do not "
],
[
" sección en «¿Dónde se usa?» › «Sección».",
" section in «Where is it used?» › «Section»."
],
[
"» tiene ",
"» has"
],
[
" en el cuestionario inicial: con menos de 3 la exención no es fiable (se recomiendan de 3 a 5).",
" in the initial quiz: with fewer than 3 the exemption is not reliable (3 to 5 are recommended)."
],
[
"» no se puede saltar: sus preguntas del cuestionario inicial no eximen de verla.",
"» cannot be skipped: its initial quiz questions do not exempt from viewing it."
],
[
" en el cuestionario final: se recomiendan al menos 2 (elige la sección en «¿Dónde se usa?» de cada pregunta).",
" in the final quiz: at least 2 are recommended (choose the section in «Where is it used?» for each question)."
],
[
"El cuestionario inicial tiene ",
"The initial quiz has "
],
[
" preguntas. El máximo es ",
" questions. The maximum is "
],
[
" (cuestionario inicial: presentación; fija ",
" (initial quiz: introduction; fixed "
],
[
" (cuestionario inicial: al terminarlo, el alumno vuelve al índice; se crea sola, no se puede quitar ni mover)",
" (initial quiz: when it is finished, the learner goes back to the index; it is created automatically and cannot be removed or moved)"
],
[
" (cuestionario inicial: «Tu itinerario», se crea solo; no se puede quitar ni mover)",
" (initial quiz: «Your learning path», created automatically; it cannot be removed or moved)"
],
[
" (cuestionario inicial; si supera la sección, sus aciertos cuentan para la nota",
" (initial quiz; if the learner passes the section, the correct answers count towards the score"
],
[
"; evalúa «",
"; assesses «"
],
[
"; falta la sección que evalúa",
"; the section it assesses is missing"
],
[
"Pregunta añadida al cuestionario inicial. Ahora tiene ",
"Question added to the initial quiz. It now has "
],
[
" Sección: «",
" Section: «"
],
[
" Elige su «Sección» en «¿Dónde se usa?».",
" Choose its «Section» in «Where is it used?»."
],
[
"Superar una sección: ",
"Passing a section: "
],
[
" · pocas",
" · few"
],
[
"Presentación del cuestionario inicial. Va siempre ",
"Initial quiz introduction. It always goes "
],
[
" no se puede llegar a la nota mínima (",
" the passing score cannot be reached ("
],
[
" %). Baja la nota mínima o añade preguntas.",
" %). Lower the passing score or add questions."
],
[
"Para aprobar hay que acertar ",
"To pass, the learner must get right "
],
[
"la pregunta",
"the question"
],
[
" %; la nota no se redondea hacia arriba).",
" %; the score is not rounded up)."
],
[
"Intentos: ",
"Attempts: "
],
[
" (índice fijo ",
" (fixed index "
],
[
": se actualiza solo con las secciones; se quita en «Curso»)",
": it updates by itself with the sections; it is removed in «Course»)"
],
[
" (cuestionario final: presentación; fijo al final del curso, el alumno no se lo puede saltar)",
" (final quiz: introduction; fixed at the end of the course, the learner cannot skip it)"
],
[
" (cuestionario final: resultado)",
" (final quiz: result)"
],
[
" (final del curso: no se puede quitar ni mover)",
" (end of the course: it cannot be removed or moved)"
],
[
" (cuestionario final: puntúa)",
" (final quiz: graded)"
],
[
"Pregunta añadida al cuestionario final (puntúa). ",
"Question added to the final quiz (graded). "
],
[
"Ahora tiene ",
"It now has "
],
[
"Pasará a puntuar: contará para la nota del curso. Quedará como pregunta ",
"It will be graded: it will count towards the course score. It will be question "
],
[
" del cuestionario. Puedes deshacerlo con Ctrl+Z.",
" of the quiz. You can undo it with Ctrl+Z."
],
[
"Los datos se ponen solos y el alumno los ve junto al botón «Empezar el cuestionario»:",
"The details are filled in automatically and the learner sees them next to the «Start the quiz» button:"
],
[
"Es la única diapositiva de «",
"It is the only slide in «"
],
[
"»: añade contenido a la sección antes de moverla.",
"»: add content to the section before moving it."
],
[
"Movida junto a las preguntas de «",
"Moved next to the questions of «"
],
[
"Movida al final de «",
"Moved to the end of «"
],
[
"Sección: «",
"Section: «"
],
[
"Movida dentro de la respuesta ",
"Moved inside answer "
],
[
": ahora es la ",
": it is now number "
],
[
". Ctrl+Z para deshacer.",
". Ctrl+Z to undo."
],
[
"al principio del curso, después ",
"at the beginning of the course, after "
],
[
"del cuestionario inicial",
"the initial quiz"
],
[
"del índice",
"the index"
],
[
"después de ",
"after "
],
[
"la decisión «",
"the decision «"
],
[
"» y sus respuestas",
"» and its answers"
],
[
", en la sección «",
", in section «"
],
[
"Decisión movida con sus respuestas: ahora es la diapositiva ",
"Decision moved with its answers: it is now slide "
],
[
"Diapositiva movida: ahora es la ",
"Slide moved: it is now number "
],
[
"del cuestionario final",
"the final quiz"
],
[
". Para sacarla, usa «Mover a…».",
". To take it out, use «Move to…»."
],
[
"Pregunta movida dentro ",
"Question moved inside "
],
[
"Es la única diapositiva de la respuesta ",
"It is the only slide of answer "
],
[
": añade otra antes de moverla.",
": add another one before moving it."
],
[
"No cabe: la respuesta ",
"It does not fit: answer "
],
[
" ya tiene ",
" already has "
],
[
" diapositivas, el máximo. ",
" slides, the maximum. "
],
[
": cada respuesta necesita al menos una. Añade otra antes de sacarla.",
": each answer needs at least one. Add another one before taking it out."
],
[
"» es fija: no se puede mover",
"» is fixed: it cannot be moved"
],
[
"Mover la decisión ",
"Move decision "
],
[
" con sus respuestas",
" with its answers"
],
[
"Mover la diapositiva ",
"Move slide "
],
[
" de la respuesta ",
" of answer "
],
[
" (dentro de su rama)",
" (within its branch)"
],
[
"Mover la pregunta ",
"Move question "
],
[
" del cuestionario inicial",
" of the initial quiz"
],
[
" del cuestionario final",
" of the final quiz"
],
[
"la decisión con sus respuestas",
"the decision with its answers"
],
[
"dentro de la respuesta ",
"inside answer "
],
[
"dentro del cuestionario inicial",
"inside the initial quiz"
],
[
"dentro del cuestionario final",
"inside the final quiz"
],
[
"la diapositiva",
"the slide"
],
[
"Subir ",
"Move up "
],
[
"Bajar ",
"Move down "
],
[
"» (fija)",
"» (fixed)"
],
[
" (aquí está)",
" (it is here)"
],
[
" · Decisión «",
" · Decision «"
],
[
"» (con sus respuestas)",
"» (with its answers)"
],
[
"Mover la diapositiva de la respuesta ",
"Move the slide of answer "
],
[
"Sube y baja solo dentro de la rama ",
"It moves up and down only within branch "
],
[
"Sube y baja solo dentro ",
"It moves up and down only within "
],
[
"Al principio de «",
"At the beginning of «"
],
[
"Cada respuesta puede tener como máximo ",
"Each answer can have at most "
],
[
" (sin texto)",
" (no text)"
],
[
" de la decisión ",
" of decision "
],
[
"Diapositiva añadida a la respuesta ",
"Slide added to answer "
],
[
" añadida, con una diapositiva de respuesta.",
" added, with an answer slide."
],
[
"¿Quitar la opción ",
"Remove option "
],
[
"Se elimina también su respuesta (",
"Its answer is deleted too ("
],
[
"). Puedes recuperarla con Deshacer (Ctrl+Z).",
"). You can recover it with Undo (Ctrl+Z)."
],
[
" diapositiva de la respuesta ",
" slide of answer "
],
[
": sube y baja solo dentro de su rama. Para sacarla o llevarla a otra rama, usa «Mover a…» («Mover a la rama…» o «Sacar de la respuesta»).",
": it moves up and down only within its branch. To take it out or move it to another branch, use «Move to…» («Move to the branch…» or «Take out of the answer»)."
],
[
"Para quitar la respuesta ",
"To remove answer "
],
[
" entera, quita su opción en la diapositiva de la decisión.",
" completely, remove its option on the decision slide."
],
[
"¿Eliminar la decisión ",
"Delete decision "
],
[
"Sus respuestas tienen ",
"Its answers have "
],
[
". Puedes recuperarlo todo con Deshacer (Ctrl+Z).",
". You can recover everything with Undo (Ctrl+Z)."
],
[
": ahora es la diapositiva ",
": it is now slide "
],
[
", justo después de la decisión y sus respuestas. Ctrl+Z para deshacer.",
", right after the decision and its answers. Ctrl+Z to undo."
],
[
"Movida a la rama ",
"Moved to branch "
],
[
", al final. Ctrl+Z para deshacer.",
", at the end. Ctrl+Z to undo."
],
[
"Decisión ",
"Decision "
],
[
", diapositiva ",
", slide "
],
[
"Decisión con ",
"Decision with "
],
[
" (buena opción)",
" (good option)"
],
[
", buena opción (✓)",
", good option (✓)"
],
[
"Añadir diapositiva a esta respuesta (",
"Add a slide to this answer ("
],
[
" Decisión con respuestas",
" Decision with answers"
],
[
"Opciones (de 2 a ",
"Options (2 to "
],
[
"Ver la respuesta ",
"See answer "
],
[
"Quitar la opción ",
"Remove option "
],
[
"Las respuestas tienen longitudes muy distintas (de ",
"The answers have very different lengths (from "
],
[
" diapositivas). Se puede, pero la barra de progreso del alumno cambiará bastante según lo que elija.",
" slides). It is allowed, but the learner's progress bar will change quite a lot depending on what they choose."
],
[
"Se mueve entera, con sus respuestas (",
"It moves as a whole, with its answers ("
],
[
"). También con Alt + flechas en la columna. Ctrl+Z deshace.",
"). Also with Alt + arrows in the column. Ctrl+Z undoes it."
],
[
" de esta respuesta (máximo ",
" in this answer (maximum "
],
[
"). Aquí solo puedes añadir preguntas de repaso (no cuentan para la nota).",
"). Here you can only add practice questions (they do not count towards the score)."
],
[
" píxeles",
" pixels"
],
[
"Añadir un elemento en la celda ",
"Add an element to cell "
],
[
" Usar el del tema",
" Use the theme one"
],
[
"Maqueta: ",
"Layout: "
],
[
"navegación libre",
"free navigation"
],
[
"navegación secuencial",
"sequential navigation"
],
[
"va siempre al final",
"always goes at the end"
],
[
". Se cambia en Diseño.",
". It is changed in Design."
],
[
". Al terminar el cuestionario inicial, el alumno vuelve aquí y ve marcadas las secciones superadas.",
". After the initial quiz, the learner comes back here and sees the passed sections marked."
],
[
". Se actualiza solo con las secciones.",
". It updates by itself with the sections."
],
[
". Para añadir otra, elige una diapositiva que no sea la primera de una sección. Ahora puedes cambiarle el nombre.",
". To add another one, choose a slide that is not the first one of a section. Now you can rename it."
],
[
". Escribe su nombre.",
". Type its name."
],
[
". El texto no cabe",
". The text does not fit"
],
[
". Cambiar la maqueta",
". Change the layout"
],
[
". Se cambia en Diseño y vale para todas las diapositivas que lo usan.",
". It is changed in Design and applies to all the slides that use it."
],
[
":1). WCAG AA pide al menos 4,5:1.",
":1). WCAG AA requires at least 4.5:1."
],
[
". El contenido se conserva.",
". The content is kept."
],
[
". Flechas para moverlo, Suprimir para quitarlo.",
". Arrows to move it, Delete to remove it."
],
[
". El máximo es ",
". The maximum is "
],
[
". El máximo es 20 MB.",
". The maximum is 20 MB."
],
[
". Comprueba la conexión y vuelve a intentarlo.",
". Check your connection and try again."
],
[
". Y si no lo encuentras, ",
". And if you cannot find it, "
],
[
" (practice question, no cuenta para la nota)",
" (practice question, does not count towards the score)"
],
[
", va siempre ",
", always goes "
],
[
"Tu curso aún no tiene título: «",
"Your course has no title yet: «"
],
[
"» es lo que verá el alumno en el reproductor y el nombre del .zip. Escríbelo aquí:",
"» is what learners will see in the player and the name of the .zip. Type it here:"
],
[
"Copia de «",
"Copy of «"
],
[
"» descargada.",
"» downloaded."
]
];
  Object.assign(D.exact, {
    "o": "or",
    "Funcionalidades": "Features",
    "Cómo funciona": "How it works",
    "Qué puedes crear": "What you can create",
    "Abrir el editor": "Open the editor",
    "Gratis · Sin registro · Tu archivo se queda en tu equipo": "Free · No sign-up · Your file stays on your device",
    "Crea cursos SCORM profesionales. Gratis, sin licencias.": "Create professional SCORM courses. Free, no licences.",
    "Convierte tu PDF o PowerPoint en un curso interactivo y descarga tu SCORM. Sin saber diseñar, sin instalar nada y sin que tus archivos salgan de tu ordenador.": "Turn your PDF or PowerPoint into an interactive course and download your SCORM package. No design skills, nothing to install, and your files never leave your computer.",
    "Ver el curso de ejemplo": "Explore the sample course",
    "Código abierto": "Open source",
    "Del documento al curso en tres pasos": "From document to course in three steps",
    "Elige tu archivo": "Choose your file",
    "Menú": "Menu",
    "Declaración de accesibilidad": "Accessibility statement",
    "Un PDF o un PowerPoint. Cada página se convierte en una diapositiva del curso.": "A PDF or a PowerPoint. Each page becomes a slide of the course.",
    "Añade actividades": "Add activities",
    "Preguntas con nota, tarjetas que giran, zonas sensibles, vídeos y más.": "Graded questions, flip cards, hotspots, videos and more.",
    "Descarga tu curso SCORM": "Download your SCORM course",
    "Un .zip SCORM 1.2 para Moodle, Chamilo, Canvas, TalentLMS u otra plataforma.": "A SCORM 1.2 .zip for Moodle, Chamilo, Canvas, TalentLMS or another platform.",
    "Para quién es": "Who it is for",
    "Para quien crea formación y no quiere pelearse con el software": "For people who create training and don't want to fight the software",
    "Diseño instruccional": "Instructional design",
    "Prototipos y cursos rápidos a partir del material que ya existe.": "Prototypes and quick courses from the material that already exists.",
    "Docentes y Moodle": "Teachers and Moodle",
    "Tus presentaciones, convertidas en actividades con nota.": "Your slide decks, turned into graded activities.",
    "Equipos de formación": "Training teams",
    "Compliance y formación interna sin licencias ni instalaciones.": "Compliance and internal training with no licences or installs.",
    "El documento se abre y se convierte en tu navegador: no hay servidor que lo reciba.": "The document is opened and converted in your browser: there is no server that receives it.",
    "Parte de tu documento o de un curso en blanco y añade estos elementos.": "Start from your document or from a blank course and add these elements.",
    "De repaso o de evaluación: una respuesta, varias o verdadero/falso, con retroalimentación.": "For practice or assessment: single answer, multiple answers or true/false, with feedback.",
    "Cuestionario inicial": "Initial quiz",
    "Puntos sobre una imagen que abren texto, imagen, vídeo o enlaces.": "Points on an image that open text, an image, a video or links.",
    "Siete tipos: paneles horizontales, paneles verticales, pirámide, sectores, línea de tiempo, puzle y camino.": "Seven types: horizontal panels, vertical panels, pyramid, pie, timeline, puzzle and path.",
    "Diapositiva a diapositiva o en una página que se desplaza.": "Slide by slide or on a single scrolling page.",
    "Diseño a tu gusto": "Your own design",
    "Colores, tipografías, márgenes y fondos, o una combinación lista.": "Colours, fonts, margins and backgrounds, or a ready-made combination.",
    "Mira cómo queda un curso hecho con Lienzoo": "See what a course made with Lienzoo looks like",
    "En qué se diferencia": "What makes it different",
    "Empiezas con lo que ya tienes": "You start with what you already have",
    "Muchas herramientas parten de una página en blanco. Lienzoo parte de tu PDF o tu PowerPoint y te deja convertirlo en actividades.": "Many tools start from a blank page. Lienzoo starts from your PDF or your PowerPoint and lets you turn it into activities.",
    "Tu material, editable": "Your material, editable",
    "Subes tu PDF o tu PowerPoint y sale un curso que puedes ordenar, completar y convertir en actividades.": "You open your PDF or your PowerPoint and get a course you can reorder, complete and turn into activities.",
    "Actividades interactivas": "Interactive activities",
    "Preguntas de repaso y de evaluación, cuestionario inicial y final, tarjetas que giran, infografías, zonas sensibles y vídeo con subtítulos.": "Practice and assessment questions, initial and final quizzes, flip cards, infographics, hotspots and video with subtitles.",
    "Accesibilidad trabajada": "Accessibility done properly",
    "Revisada en cada versión, con modo accesible para el alumno.": "Checked in every version, with an accessible mode for learners.",
    "Gratis y en tu equipo": "Free and on your device",
    "Sin cuentas y sin marcas de agua. Tu curso no sale de tu equipo: no se sube a ningún servidor. En español, inglés, portugués y francés.": "No accounts and no watermarks. Your course never leaves your device: it is not uploaded to any server. In Spanish, English, Portuguese and French.",
    "Lienzoo es un proyecto independiente · Hecho por": "Lienzoo is an independent project · Made by",
    "· Código abierto": "· Open source",
    "¿Quieres colaborar? Escríbenos a": "Want to collaborate? Write to us at",
    "Lo básico": "The basics",
    "Parte de tu PDF o PowerPoint": "Starts from your PDF or PowerPoint",
    "Sí, de los dos, y lo editas": "Yes, from both, and you edit it",
    "De uno u otro, casi sin editar": "From one or the other, with little editing",
    "Cursos que todo el mundo puede hacer": "Courses everyone can take",
    "Diseñada para cumplir WCAG 2.2 AA. Lo comprobamos con herramientas automáticas (axe) y recorriendo los cursos solo con teclado. Todavía no la han revisado personas usuarias de lectores de pantalla: lo haremos y lo contaremos aquí. No tiene ninguna certificación.": "Designed to meet WCAG 2.2 AA. We check it with automated tools (axe) and by going through the courses with the keyboard only. It has not yet been reviewed by screen reader users: we will do it and report it here. It has no certification.",
    "Preguntas frecuentes": "Frequently asked questions",
    "Lo que suele preguntarse": "What people usually ask",
    "¿Es gratis de verdad?": "Is it really free?",
    "Sí. No hace falta cuenta ni registro y no hay límite de cursos. Tampoco hay marcas de agua: el pie del curso lleva un pequeño «Creado con Lienzoo» que puedes quitar en «Curso» antes de descargarlo.": "Yes. You don't need an account or to sign up, and there is no limit on courses. There are no watermarks either: the course footer has a small «Made with Lienzoo» that you can remove in «Course» before downloading it.",
    "¿Se sube mi archivo a algún servidor?": "Is my file uploaded to a server?",
    "No. Lienzoo abre tu PDF o tu PowerPoint en tu navegador y monta el paquete SCORM en tu propio ordenador. Solo se conecta con otros servicios si aceptas las estadísticas, si insertas un vídeo de YouTube o Vimeo o si buscas imágenes gratis en Pixabay: entonces a Pixabay solo le llega, a través de lienzoo.app, la palabra que buscas. El curso exportado no se conecta con nadie.": "No. Lienzoo opens your PDF or PowerPoint in your browser and builds the SCORM package on your own computer. It only connects to other services if you accept the statistics, insert a YouTube or Vimeo video or search for free images on Pixabay: then Pixabay only receives, through lienzoo.app, the word you search for. The exported course connects to nobody.",
    "¿Qué archivos puedo usar?": "Which files can I use?",
    "PDF de hasta 50 MB y 150 páginas, y PowerPoint (.pptx) de hasta 500 MB. Del PowerPoint eliges si mantienes el diseño (cada diapositiva entra como imagen) o si editas los textos (el resultado es aproximado). Los PDF protegidos con contraseña no se abren. También puedes empezar un curso en blanco.": "PDFs up to 50 MB and 150 pages, and PowerPoint (.pptx) files up to 500 MB. For a PowerPoint you choose whether to keep the design (each slide comes in as an image) or edit the texts (the result is approximate). Password-protected PDFs cannot be opened. You can also start a blank course.",
    "¿Funciona con Moodle, Chamilo, Canvas o TalentLMS?": "Does it work with Moodle, Chamilo, Canvas or TalentLMS?",
    "Sí, y con cualquier plataforma de formación compatible con SCORM 1.2. Sube el .zip tal cual, sin descomprimirlo. La plataforma recibe si el curso está completado y, si tiene cuestionario final, la nota y el aprobado o suspenso. Lienzoo exporta solo SCORM 1.2 (no SCORM 2004 ni xAPI).": "Yes, and with any learning platform that supports SCORM 1.2. Upload the .zip as it is, without unzipping it. The platform receives whether the course is completed and, if it has a final quiz, the score and pass or fail. Lienzoo only exports SCORM 1.2 (not SCORM 2004 or xAPI).",
    "¿Qué actividades puedo añadir?": "What activities can I add?",
    "Preguntas de una respuesta, de varias o de verdadero/falso; cuestionario inicial y cuestionario final; tarjetas que giran; siete tipos de infografía; zonas sensibles con texto, imagen, vídeo y enlaces; pasos; decisiones con ramas y vídeos con subtítulos.": "Single answer, multiple answer or true/false questions; an initial quiz and a final quiz; flip cards; seven types of infographic; hotspots with text, images, video and links; steps; branching decisions and videos with subtitles.",
    "Diapositivas ya diseñadas de una galería por tipos (portada, pasos y procesos, preguntas, decisiones…); preguntas de una respuesta, de varias o de verdadero/falso; ejercicios de rellenar huecos, ordenar y relacionar; cuestionario inicial y cuestionario final; juegos (rosco de palabras y concurso por niveles); tarjetas que giran; siete tipos de infografía; zonas sensibles con texto, imagen, vídeo y enlaces; pasos; decisiones con ramas; vídeos con subtítulos; audio o pódcast con transcripción; documentos para descargar (PDF y Office); fondos ilustrados e imágenes del Banco de Lienzoo.": "Ready-made slides from a gallery by type (cover, steps and processes, questions, decisions…); single answer, multiple answer or true/false questions; fill-in-the-blanks, put-in-order and matching exercises; an initial quiz and a final quiz; games (word wheel and quiz show); flip cards; seven types of infographic; hotspots with text, images, video and links; steps; branching decisions; videos with subtitles; audio or podcasts with a transcript; documents to download (PDF and Office); illustrated backgrounds and images from the Lienzoo library.",
    "¿Puedo seguir otro día con mi curso?": "Can I carry on with my course another day?",
    "Sí. «Descargar» guarda un archivo .lienzoo en tu ordenador, y lo vuelves a abrir con «abre un proyecto». Mientras trabajas queda además una copia provisional en este navegador, por si lo cierras sin descargar. Los proyectos guardados con versiones anteriores también se abren.": "Yes. «Download» saves a .lienzoo file on your computer, and you open it again with «open a project». While you work there is also a temporary copy in this browser, in case you close it without downloading. Projects saved with earlier versions open too.",
    "Para seguir otro día, usa «Descargar»: el curso solo se guarda en este navegador.": "To continue another day, use «Download»: the course is only saved in this browser.",
    "Sí. «Descargar proyecto» guarda un archivo .lienzoo en tu ordenador, y lo vuelves a abrir con «abre un proyecto». Mientras trabajas queda además una copia provisional en este navegador, por si lo cierras sin descargar. Los proyectos guardados con versiones anteriores también se abren.": "Yes. «Download project» saves a .lienzoo file on your computer, and you open it again with «open a project». While you work there is also a temporary copy in this browser, in case you close it without downloading. Projects saved with earlier versions open too.",
    "¿En qué se diferencia de Articulate Storyline o iSpring Suite?": "How is it different from Articulate Storyline or iSpring Suite?",
    "Lienzoo es gratis, funciona en el navegador sin instalar nada y parte de tu PDF o tu PowerPoint. Esas herramientas de autor son de pago y hacen más cosas: animaciones con línea de tiempo, disparadores, más tipos de pregunta y otros formatos como SCORM 2004 o xAPI. Lienzoo no hace nada de eso: es un editor sencillo, sin líneas de tiempo, con animaciones sencillas de entrada y de transición.": "Lienzoo is free, works in the browser without installing anything and starts from your PDF or your PowerPoint. Those authoring tools are paid and do more: timeline animations, triggers, more question types and other formats such as SCORM 2004 or xAPI. Lienzoo does none of that: it is a simple editor, with no timelines, with simple entrance and transition animations.",
    "¿En qué idiomas está?": "Which languages is it in?",
    "El editor y su ayuda están en español, inglés, portugués de Brasil y francés. Los botones y mensajes del curso que ve el alumno pueden ir en esos cuatro idiomas, y el contenido lo escribes tú en el idioma que quieras. Un mismo curso puede estar en varios idiomas (lo traduces tú o con la IA que uses) y sale un SCORM por idioma.": "The editor and its help are in Spanish, English, Brazilian Portuguese and French. The course buttons and messages the learner sees can be in those four languages, and you write the content yourself in any language you like. One course can be in several languages (you translate it yourself or with the AI you use), with one SCORM per language.",
    "¿Es accesible el curso que creo?": "Is the course I create accessible?",
    "Lienzoo está diseñada para WCAG 2.2 AA y la comprobamos con herramientas automáticas y solo con teclado. El curso tiene un modo accesible para el alumno. Falta la revisión con personas usuarias de lectores de pantalla y no tiene ninguna certificación. Los textos alternativos y los subtítulos de tu contenido los escribes tú.": "Lienzoo is designed for WCAG 2.2 AA and we check it with automated tools and with the keyboard only. The course has an accessible mode for learners. A review with screen reader users is still pending and it has no certification. You write the alternative text and subtitles for your content.",
    "¿Puedo usarlo en el móvil?": "Can I use it on my phone?",
    "En el móvil puedes revisar el curso, verlo en la vista previa y exportarlo. Para editar con comodidad, usa un ordenador o una tablet. El curso que descargas se ve bien en el móvil: allí se abre, si quieres, en una página que se desplaza.": "On a phone you can review the course, see it in the preview and export it. To edit comfortably, use a computer or a tablet. The course you download works well on phones: there it opens, if you want, on a single scrolling page.",
    "¿Necesito conexión a internet?": "Do I need an internet connection?",
    "Sí, mientras la usas: el navegador descarga los componentes de la propia herramienta. Tu archivo no viaja.": "Yes, while you use it: the browser downloads the tool's own components. Your file does not travel.",
    "Novedades": "What's new",
    "Juegos: rosco y concurso.": "Games: word wheel and quiz show.",
    "Un rosco de palabras de la A a la Z y un concurso por niveles con comodines, sin tiempo y fáciles de usar con teclado. Pueden ser práctica o contar para la nota.": "A word wheel from A to Z and a quiz show with levels and lifelines, with no time limit and easy to use with the keyboard. They can be practice or count towards the score.",
    "Imagen en cada letra o pregunta.": "An image for each letter or question.",
    "Cada letra del rosco y cada pregunta del concurso pueden llevar su imagen, y las preguntas se importan desde una hoja de cálculo (CSV).": "Each letter of the word wheel and each quiz show question can have its own image, and questions can be imported from a spreadsheet (CSV).",
    "Tus tipografías en el lienzo libre.": "Your fonts on the free canvas.",
    "La letra que subes en Diseño también se puede usar en el texto suelto del lienzo libre.": "The font you upload in Design can also be used for loose text on the free canvas.",
    "Dos pestañas, sin sustos.": "Two tabs, no surprises.",
    "Si abres Lienzoo en dos pestañas, te avisa y una no borra la copia del curso de la otra.": "If you open Lienzoo in two tabs, it warns you and one tab does not wipe out the other's course copy.",
    "Qué hay de nuevo": "What's new", "Un curso, varios idiomas.": "One course, several languages.",
    "Añade idiomas en «Curso», traduce los textos tú o con la IA que uses y descarga un SCORM por idioma.": "Add languages in «Course», translate the texts yourself or with the AI you use, and download one SCORM per language.",
    "Lienzoo en portugués y en francés.": "Lienzoo in Portuguese and French.",
    "El editor, la ayuda y el asistente también están en portugués de Brasil y en francés.": "The editor, the help and the assistant are now also in Brazilian Portuguese and French.",
    "Cursos en cuatro idiomas.": "Courses in four languages.",
    "Los botones y mensajes que ve el alumno pueden ir en español, inglés, portugués o francés, y el Banco de Lienzoo describe y busca sus fotos en el idioma del curso.": "The buttons and messages the learner sees can be in Spanish, English, Portuguese or French, and the Lienzoo library describes and searches its photos in the course language.",
    "Juegos en los cuatro idiomas.": "Games in all four languages.",
    "El rosco y el concurso por niveles también hablan portugués y francés, con su ejemplo y su plantilla CSV.": "The word wheel and the quiz show also speak Portuguese and French, with their sample and their CSV template.",
    "Corregido:": "Fixed:",
    "pegar una traducción después de volver a abrir el curso.": "pasting a translation after reopening the course.",
    "Tu propia tipografía.": "Your own font.",
    "Sube tu letra (.woff2, .woff, .ttf u .otf) en Diseño › Opciones avanzadas. Se comprueba en tu navegador y solo va en el curso si la usas.": "Upload your font (.woff2, .woff, .ttf or .otf) in Design › Advanced options. It is checked in your browser and only goes into the course if you use it.",
    "Animaciones sencillas.": "Simple animations.",
    "Entrada suave de los elementos y transición entre diapositivas, también elemento a elemento. Nada se mueve si quien aprende lo prefiere así.": "Elements fade in gently and slides change with a transition, element by element too. Nothing moves if the learner prefers it that way.",
    "Imágenes con forma.": "Images with a shape.",
    "En el lienzo libre, una imagen puede ser redondeada, un círculo o llevar marco, con su punto de encuadre y su zoom.": "On the free canvas, an image can be rounded, a circle or have a frame, with its focal point and zoom.",
    "Final con cuestionario.": "Ending with a quiz.",
    "Los diseños de la pantalla final también con cuestionario final, con la nota, y «Volver a hacer el curso» para repasarlo desde el principio.": "The end-screen designs also work with a final quiz, showing the score, and «Take the course again» to review it from the start.",
    "Banco de fotos.": "Photo library.",
    "Más de 150 fotos de Lienzoo con su descripción ya escrita en español y en inglés, para usarlas en tus cursos.": "More than 150 Lienzoo photos with their description already written in Spanish and English, ready to use in your courses.",
    "Más detalle en tu plataforma.": "More detail in your platform.",
    "Nota parcial en rellenar huecos y en relacionar y, si quieres, cada respuesta enviada al LMS.": "Partial scoring in fill-in-the-blanks and matching and, if you want, every answer sent to the LMS.",
    "Un editor más despejado.": "A cleaner editor.",
    "El menú de la izquierda se pliega, «Exportar» está arriba y ya no hay un panel fijo a la derecha: la diapositiva gana espacio.": "The left-hand menu folds away, «Export» is at the top and there is no longer a fixed panel on the right: the slide gets more room.",
    "Se edita en la diapositiva.": "Edit right on the slide.",
    "Escribes encima del texto y la barra de arriba cambia según lo que eliges. Las preguntas y los ejercicios también se editan ahí.": "You type over the text and the bar at the top changes with what you select. Questions and exercises are edited there too.",
    "Añadir es más fácil.": "Adding is easier.",
    "«+ Añadir diapositiva» abre diapositivas ya diseñadas y «+ Añadir elemento» los elementos sueltos, con buscador y categorías.": "«+ Add slide» opens ready-made slides and «+ Add element» the single elements, with a search box and categories.",
    "Portada y final a tu gusto.": "Cover and ending your way.",
    "Seis diseños de portada, tres de pantalla final, y los cuestionarios inicial y final se activan desde la lista de diapositivas.": "Six cover designs, three end-screen designs, and the initial and final quizzes are turned on from the slide list.",
    "Diseño en un clic.": "Design in one click.",
    "Cinco combinaciones de color con vista previa al momento, más tipografías libres y un aviso si un color no se lee bien.": "Five colour combinations with an instant preview, more free fonts and a warning when a colour is hard to read.",
    "Tres ejercicios nuevos.": "Three new exercises.",
    "Rellenar huecos, ordenar y relacionar: cuentan para la nota y se hacen también solo con el teclado.": "Fill in the blanks, put in order and match: they count towards the score and can also be done with the keyboard only.",
    "PDF para descargar.": "PDFs to download.",
    "«Descargar archivo» vuelve a admitir PDF, con una revisión de seguridad más estricta.": "«Download file» accepts PDFs again, with a stricter security check.",
    "Todo en inglés.": "Everything in English.",
    "El editor y la ayuda completa, con sus capturas, también en inglés.": "The editor and the full help, with its screenshots, also in English.",
    "«¿Te ayudo?» más útil.": "A more useful «Can I help?».",
    "Si no está seguro, el asistente te ofrece dos o tres apartados para elegir.": "When it is not sure, the assistant offers you two or three sections to choose from.",
    "Diapositivas ya diseñadas.": "Ready-made slides.",
    "«+ Añadir» abre una galería por tipos (portada, pasos y procesos, preguntas, decisiones…): eliges una y solo cambias el texto.": "«+ Add» opens a gallery by type (cover, steps and processes, questions, decisions…): pick one and just change the text.",
    "Fondos ilustrados y cajas.": "Illustrated backgrounds and boxes.",
    "Pizarra, libreta, cartel o móvil de fondo, y estilos de caja para que el texto destaque.": "A whiteboard, notebook, sign or phone as the background, and box styles that make the text stand out.",
    "Imágenes gratis.": "Free images.",
    "Fotos de Pixabay y el Banco de Lienzoo (fondos, personajes e iconos), con encuadre, zoom y volteo.": "Pixabay photos and the Lienzoo library (backgrounds, characters and icons), with framing, zoom and flip.",
    "Audio y descargas.": "Audio and downloads.",
    "Pódcast con transcripción y documentos para descargar dentro del curso.": "Podcasts with a transcript and documents to download inside the course.",
    "Nuevo nombre y casa propia.": "A new name and a home of its own.",
    "La herramienta se llama Lienzoo y vive en lienzoo.app.": "The tool is called Lienzoo and lives at lienzoo.app.",
    "Aspecto «Noche».": "«Night» appearance.",
    "El editor, en oscuro: en Preferencias › Aspecto.": "The editor in dark mode: in Preferences › Appearance.",
    "Proyectos .lienzoo.": ".lienzoo projects.",
    "«Descargar proyecto» guarda un archivo .lienzoo; los proyectos guardados con versiones anteriores se siguen abriendo.": "«Download project» saves a .lienzoo file; projects saved with earlier versions still open.",
    "Cursos de ejemplo en inglés.": "Sample courses in English.",
    "En la portada inglesa, con textos alternativos y subtítulos en inglés.": "On this English page, with alternative text and subtitles in English.",
    "Gratis, sin registro y en tu navegador.": "Free, no sign-up and in your browser.",
    "Producto": "Product",
    "Depende del servicio": "Depends on the service",
    "Precio y registro": "Price and sign-up",
    "Gratis, sin registro": "Free, no sign-up",
    "Interacciones (tarjetas, zonas sensibles, infografías, pasos, decisiones)": "Interactions (cards, hotspots, infographics, steps, decisions)"
  });
  Object.assign(D.exact, {
    "Lienzo libre (en blanco, sin maqueta)": "Free canvas (blank, no layout)",
    "Portada con foto": "Cover with photo",
    "Portada a toda imagen": "Full-image cover",
    "Separador de sección": "Section divider",
    "Índice numerado": "Numbered contents",
    "Texto con foto": "Text with photo",
    "Título y dos columnas": "Title and two columns",
    "Cifras clave": "Key figures",
    "Galería de fotos": "Photo gallery",
    "Imagen con puntos": "Image with points",
    "Seis pasos": "Six steps",
    "Pasos que se abren": "Steps that open",
    "Hitos por año": "Milestones by year",
    "Pregunta en blanco (una o varias respuestas, verdadero o falso)": "Blank question (one or several answers, true or false)",
    "Pregunta con foto": "Question with photo",
    "Pregunta a toda diapositiva": "Full-slide question",
    "Decisión en blanco (cada opción lleva a su respuesta)": "Blank decision (each option leads to its answer)",
    "¿Qué harías tú?": "What would you do?",
    "Cita con foto": "Quote with photo",
    "Tres testimonios": "Three testimonials",
    "Tarjetas numeradas": "Numbered cards",
    "Resumen con lista": "Summary with list",
    "Documentos y enlaces": "Documents and links",
    "Gracias": "Thank you",
    "Gracias con foto": "Thank you with photo",
    "Maquetas vacías": "Empty layouts",
    "Portada y títulos": "Cover and titles",
    "Multimedia": "Multimedia",
    "Descubrir": "Discover",
    "Pasos y procesos": "Steps and processes",
    "Casos y decisiones": "Cases and decisions",
    "Citas y testimonios": "Quotes and testimonials",
    "Conclusiones": "Conclusions",
    "Recursos y enlaces": "Resources and links",
    "Despedida": "Farewell",
    "Añadir diapositiva": "Add slide",
    "Con los colores y la letra de tu curso (se cambian en Diseño)": "With your course colours and fonts (you change them in Design)",
    "Tipos de diapositiva": "Slide types",
    "Flechas para moverte por todos los diseños; Intro para añadir el elegido detrás de la diapositiva actual.": "Arrow keys to move through all the designs; Enter to add the chosen one after the current slide.",
    "Quitar sección (sus diapositivas se quedan)": "Remove section (its slides stay)"
  });
  Object.assign(D.exact, {
    "Diapositivas importadas enmarcadas. Ctrl+Z para deshacer.": "Imported slides framed. Ctrl+Z to undo.",
    "Diapositivas importadas enmarcadas (este curso aún no tiene diapositivas importadas de un PDF o un PowerPoint). Ctrl+Z para deshacer.": "Imported slides framed (this course has no slides imported from a PDF or PowerPoint yet). Ctrl+Z to undo.",
    "Diapositivas importadas sin marco. Ctrl+Z para deshacer.": "Imported slides without frame. Ctrl+Z to undo.",
    "Diapositivas importadas sin marco (este curso aún no tiene diapositivas importadas de un PDF o un PowerPoint). Ctrl+Z para deshacer.": "Imported slides without frame (this course has no slides imported from a PDF or PowerPoint yet). Ctrl+Z to undo.",
    "Enmarcar las diapositivas importadas": "Frame imported slides",
    "Las páginas que vienen de un PDF o de un PowerPoint se ven sobre este fondo, con margen, esquinas redondeadas y sombra. No cambia su contenido ni su texto alternativo.": "Pages that come from a PDF or a PowerPoint are shown on this background, with a margin, rounded corners and a shadow. Their content and alternative text do not change."
  });
  Object.assign(D.exact, { "«+ Añadir» abre la galería de diapositivas: maquetas vacías, lienzo libre y diapositivas ya diseñadas por tipo (portada, texto, pasos, preguntas, decisiones…) con los colores de tu curso. Las secciones se añaden con el botón derecho sobre una miniatura.": "«+ Add» opens the slide gallery: empty layouts, free canvas and ready-made slides by type (cover, text, steps, questions, decisions…) in your course colours. Sections are added by right-clicking a thumbnail." });
  Object.assign(D.exact, { "Elegir el vídeo": "Choose the video", ": el vídeo está vacío. Elige el vídeo o quita el elemento.": ": the video is empty. Choose the video or remove the element." });
  D.frags.push([": el vídeo está vacío. Elige el vídeo o quita el elemento.", ": the video is empty. Choose the video or remove the element."]);
  Object.assign(D.exact, { "Vídeo con texto": "Video with text" });
  Object.assign(D.exact, {
    "Hay contenido de ejemplo": "There is sample content",
    "Esta diapositiva de la galería sigue con contenido de ejemplo. Cámbialo por el tuyo antes de publicar el curso:": "This gallery slide still has sample content. Replace it with your own before you publish the course:",
    "Estas diapositivas de la galería siguen con contenido de ejemplo. Cámbialo por el tuyo antes de publicar el curso:": "These gallery slides still have sample content. Replace it with your own before you publish the course:",
    "Los enlaces de ejemplo no tienen dirección: escríbela en cada enlace o quítalo (sin dirección, el curso no se puede exportar).": "Sample links have no address: type it in each link or remove it (without an address, the course cannot be exported).",
    "Las fotos de ejemplo van como decorativas (sin texto alternativo): cámbialas por las tuyas y descríbelas.": "Sample photos are marked as decorative (no alternative text): replace them with your own and describe them.",
    "texto de ejemplo": "sample text",
    "fotos de ejemplo": "sample photos",
    "enlaces de ejemplo (sin dirección)": "sample links (no address)",
    "texto y fotos de ejemplo": "sample text and photos",
    "texto y enlaces de ejemplo (sin dirección)": "sample text and links (no address)",
    "fotos y enlaces de ejemplo (sin dirección)": "sample photos and links (no address)",
    "texto, fotos y enlaces de ejemplo (sin dirección)": "sample text, photos and links (no address)"
  });
  Object.assign(D.exact, {
    "Paso en una hoja": "Step on a sheet",
    "Paso en un móvil": "Step on a phone",
    "En la tablet": "On the tablet",
    "En el portátil": "On the laptop",
    "Mensaje clave en el cartel": "Key message on the sign",
    "Ideas en la pizarra": "Ideas on the whiteboard",
    "Apuntes en la libreta": "Notes in the notebook",
    "Lista en el portapapeles": "Checklist on the clipboard",
    "Manos con hoja": "Hands holding a sheet",
    "Móvil en la mano": "Phone in hand",
    "Tablet en las manos": "Tablet in hands",
    "Portátil": "Laptop",
    "Cartel en las manos": "Sign in hands",
    "Pizarra": "Whiteboard",
    "Libreta abierta": "Open notebook",
    "Portapapeles": "Clipboard",
    "Ilustrados": "Illustrated",
    "Nuevo": "New",
    "Los básicos y temáticos se pintan con los colores del tema. Los ilustrados son fotos y no cambian; traen su zona de texto. Al curso solo va el fondo que uses.": "Basic and seasonal backgrounds are painted with the theme colours. Illustrated ones are photos and do not change; they bring their own text area. Only the background you use goes into the course.",
    "Quitar el fondo (la foto ilustrada)": "Remove the background (the illustrated photo)",
    "Poner el texto dentro de la pantalla": "Put the text inside the screen",
    "Poner el texto dentro de la hoja": "Put the text inside the sheet",
    "Poner el texto dentro de la pizarra": "Put the text inside the whiteboard",
    "Poner el texto dentro del cartel": "Put the text inside the sign",
    "Poner el texto dentro de la página": "Put the text inside the page",
    "Fondo ilustrado": "Illustrated background",
    "Cambiar": "Change",
    "Elegir otro fondo predefinido": "Choose another preset background",
    "Usa los márgenes que trae el fondo.": "Uses the margins that come with the background.",
    "Usa los márgenes que trae el fondo (en «Márgenes y redondeo» se pueden cambiar).": "Uses the margins that come with the background (you can change them in «Margins and corner radius»).",
    "Es una foto decorativa (sin texto alternativo) y no cambia con el tema. En el móvil se amplía y el texto queda dentro de la pantalla; en el modo accesible no se muestra.": "It is a decorative photo (no alternative text) and does not change with the theme. On phones it is enlarged and the text stays inside the screen; in accessible mode it is not shown.",
    "Es una foto decorativa (sin texto alternativo) y no cambia con el tema. En el móvil se amplía y el texto queda dentro de la hoja; en el modo accesible no se muestra.": "It is a decorative photo (no alternative text) and does not change with the theme. On phones it is enlarged and the text stays inside the sheet; in accessible mode it is not shown.",
    "Hueco entre celdas": "Gap between cells",
    "Espacio entre las celdas (los bordes van por lado, abajo).": "Space between the cells (the edges are set per side, below).",
    "Márgenes distintos por lado": "Different margins per side",
    "Márgenes por lado (%)": "Margins per side (%)",
    "Izquierda (%)": "Left (%)",
    "Derecha (%)": "Right (%)",
    "Arriba (%)": "Top (%)",
    "Abajo (%)": "Bottom (%)",
    "Volver a los del fondo": "Back to the background ones",
    "Caja": "Box",
    "Caja del texto": "Text box",
    "Sin caja": "No box",
    "Redondeada": "Rounded",
    "Nota": "Note",
    "Línea lateral": "Side line",
    "Etiqueta": "Label",
    "Bocadillo": "Speech bubble",
    "Sin caja: el texto va directamente sobre el fondo.": "No box: the text sits directly on the background.",
    "Caja: un recuadro con borde fino alrededor del título y el texto.": "Box: a frame with a thin border around the title and the text.",
    "Redondeada: una tarjeta con las esquinas redondeadas y una sombra suave.": "Rounded: a card with rounded corners and a soft shadow.",
    "Nota: una nota de color claro con la esquina doblada.": "Note: a light-coloured note with a folded corner.",
    "Línea lateral: una línea del color principal a la izquierda, sin fondo.": "Side line: a line in the main colour on the left, with no background.",
    "Etiqueta: el título va en una banda de color; el color cambia en cada paso (1, 2, 3…), como en una secuencia.": "Label: the title goes in a coloured band; the colour changes at each step (1, 2, 3…), as in a sequence.",
    "Bocadillo: un bocadillo de diálogo, para frases o avisos.": "Speech bubble: a dialogue bubble, for quotes or notes.",
    "Color de la caja": "Box colour",
    "Del tema": "From the theme",
    "Secundario": "Secondary",
    "Un tono claro del color principal (o del secundario en la nota)": "A light tone of the main colour (or of the secondary one in the note)",
    "Caja blanca": "White box",
    "El color secundario del tema": "The theme's secondary colour",
    "Color de la banda": "Band colour",
    "Según el paso": "By step",
    "Un color del tema distinto en cada paso (el número del título o el orden de las diapositivas seguidas con etiqueta)": "A different theme colour at each step (the number in the title or the order of consecutive slides with a label)",
    "Siempre el color principal": "Always the main colour",
    "El color se oscurece solo si hace falta para que el título se lea (contraste AA).": "The colour is darkened only if needed so the title can be read (AA contrast)."
  });
  D.patterns.push(
    [/^(Mujer con chaqueta mostaza|Mujer con americana coral|Hombre con jersey verde|Hombre con cazadora azul), (señalar|explicar|pensar|saludar|ok|dudar)$/, "$1, $2"],
    [/^(Mujer con chaqueta mostaza|Mujer con americana coral|Hombre con jersey verde|Hombre con cazadora azul) \(6 poses\)$/, "$1 (6 poses)"],
    [/^Poses de (Mujer con chaqueta mostaza|Mujer con americana coral|Hombre con jersey verde|Hombre con cazadora azul)$/, "Poses of the $1"],
    [/^1 fondo · fotos decorativas$/, "1 background · decorative photos"],
    [/^(\d+) fondos · fotos decorativas$/, "%1 backgrounds · decorative photos"],
    [/^1 persona · pulsa una para ver sus poses$/, "1 person · press it to see the poses"],
    [/^(\d+) personas · pulsa una para ver sus poses$/, "%1 people · press one to see their poses"],
    [/^1 pose · sin fondo$/, "1 pose · no background"],
    [/^(\d+) poses · sin fondo$/, "%1 poses · no background"],
    [/^1 icono · toman el color del tema$/, "1 icon · in the theme colour"],
    [/^(\d+) iconos · toman el color del tema$/, "%1 icons · in the theme colour"],
    [/^Gesto: (señalar|explicar|pensar|saludar|ok|dudar)\.$/, "Gesture: $1."],
    [/^Gesto: (señalar|explicar|pensar|saludar|ok|dudar) \(volteado\)\.$/, "Gesture: $1 (flipped)."],
    [/^Arrástralo o usa las flechas \(Mayús \+ flecha: de 10 en 10\)\. Horizontal (\d+) %, vertical (\d+) %\.$/, "Drag it or use the arrow keys (Shift + arrow: in steps of 10). Horizontal %1%, vertical %2%."],
    [/^Horizontal (\d+) %, vertical (\d+) %\.$/, "Horizontal %1%, vertical %2%."],
    [/^Banco de Lienzoo o Pixabay: (.+)$/, "Lienzoo library or Pixabay: $1"]
  );
  Object.assign(D.exact, {
    "Elegir imagen": "Choose an image",
    "Origen de la imagen": "Image source",
    "Banco de Lienzoo": "Lienzoo library",
    "Buscar gratis (Pixabay)": "Free search (Pixabay)",
    "Elegir, soltar o pegar una imagen": "Choose, drop or paste an image",
    "Arrastra una imagen aquí o pégala con Ctrl+V. JPG, PNG, WebP o GIF (20 MB como mucho).": "Drag an image here or paste it with Ctrl+V. JPG, PNG, WebP or GIF (20 MB at most).",
    "La imagen se queda en tu equipo: se guarda dentro del curso.": "The image stays on your computer: it is saved inside the course.",
    "Fondos": "Backgrounds",
    "Personajes": "Characters",
    "Iconos": "Icons",
    "Buscar en el banco": "Search the library",
    "Filtrar los fondos": "Filter the backgrounds",
    "Filtrar las fotos": "Filter the photos",
    "Oficina y trabajo": "Office and work",
    "Salud y bienestar": "Health and wellbeing",
    "Nueva": "New",
    "Elige una foto para ver su descripción y su licencia.": "Choose a photo to see its description and licence.",
    "Descripción para quien no ve la imagen": "Description for people who cannot see the image",
    "Escrita automáticamente en español, el idioma del curso. Revísala y cámbiala si hace falta.": "Written automatically in Spanish, the course language. Check it and change it if needed.",
    "Escrita automáticamente en inglés, el idioma del curso. Revísala y cámbiala si hace falta.": "Written automatically in English, the course language. Check it and change it if needed.",
    "Es decorativa (no necesita descripción)": "It is decorative (no description needed)",
    "Esta foto no tiene descripción ni está marcada como decorativa. Escríbela o márcala; si pulsas «Insertar» otra vez, se inserta así.": "This photo has no description and is not marked as decorative. Write one or tick the box; if you press «Insert» again, it is inserted as it is.",
    "Foto del banco": "Library photo",
    "Foto del banco añadida al curso. Su licencia y su origen quedan guardados en el proyecto.": "Library photo added to the course. Its licence and source are saved in the project.",
    "Con manos": "With hands",
    "Dispositivos": "Devices",
    "Papel": "Paper",
    "Para títulos": "For titles",
    "Filtrar los iconos": "Filter the icons",
    "Flechas": "Arrows",
    "Comunicación": "Communication",
    "Tiempo": "Time",
    "Ideas": "Ideas",
    "Seguridad": "Safety",
    "Documentos": "Documents",
    "Formación": "Training",
    "Datos": "Data",
    "Salud": "Health",
    "Empresa": "Business",
    "Filtrar los personajes": "Filter the characters",
    "Filtrar las poses": "Filter the poses",
    "Las 6 poses": "All 6 poses",
    "Mujer": "Woman",
    "Hombre": "Man",
    "Personas": "People",
    "Poses": "Poses",
    "‹ Volver": "‹ Back",
    "Volver a las personas": "Back to the people",
    "Mujer con chaqueta mostaza": "Woman in a mustard cardigan",
    "Mujer con americana coral": "Woman in a coral blazer",
    "Hombre con jersey verde": "Man in a green jumper",
    "Hombre con cazadora azul": "Man in a blue jacket",
    "Señalar": "Point",
    "Explicar": "Explain",
    "Pensar": "Think",
    "Saludar": "Wave",
    "OK": "OK",
    "Dudar": "Doubt",
    "Popular": "Popular",
    "Negocios": "Business",
    "Naturaleza": "Nature",
    "Tecnología": "Technology",
    "Educación": "Education",
    "Texturas": "Textures",
    "Comida": "Food",
    "Viajes": "Travel",
    "Antes de buscar:": "Before you search:",
    "para buscar, Lienzoo envía la palabra que escribes (y los filtros) a Pixabay a través de lienzoo.app. Tu archivo y tu curso no salen de tu equipo. Lienzoo solo contacta con Pixabay cuando buscas.": "to search, Lienzoo sends the word you type (and the filters) to Pixabay through lienzoo.app. Your file and your course never leave your computer. Lienzoo only contacts Pixabay when you search.",
    "Buscar imágenes en Pixabay": "Search images on Pixabay",
    "Por ejemplo: reunión de equipo": "For example: team meeting",
    "Busca una imagen": "Search for an image",
    "Buscar": "Search",
    "Categorías": "Categories",
    "Filtros": "Filters",
    "Fotos": "Photos",
    "Ilustraciones": "Illustrations",
    "Horizontal": "Landscape",
    "Imágenes de": "Images from",
    "· uso libre, también comercial (licencia de Pixabay). ¿No encuentras nada?": "· free to use, also commercially (Pixabay licence). Can't find anything?",
    "Buscar en Unsplash": "Search on Unsplash",
    "(se abre en otra pestaña; descarga la foto y súbela en «Subir»).": "(opens in another tab; download the photo and upload it in «Upload»).",
    "La búsqueda de imágenes no está configurada. Mientras tanto, puedes subir tus imágenes o usar el Banco de Lienzoo.": "Image search is not set up. In the meantime, you can upload your own images or use the Lienzoo library.",
    "Has hecho muchas búsquedas seguidas. Espera unos minutos y vuelve a probar.": "You have made many searches in a row. Wait a few minutes and try again.",
    "Pixabay no responde ahora mismo. Vuelve a probar dentro de un rato.": "Pixabay is not responding right now. Try again in a while.",
    "La búsqueda no es válida. Prueba con otra palabra.": "The search is not valid. Try another word.",
    "No se ha podido conectar con la búsqueda de imágenes. Comprueba la conexión a internet.": "Could not connect to the image search. Check your internet connection.",
    "No se ha podido buscar ahora mismo. Vuelve a probar dentro de un rato.": "The search could not be done right now. Try again in a while.",
    "Buscando…": "Searching…",
    "Escribe una palabra o elige una categoría para buscar.": "Type a word or choose a category to search.",
    "No hay imágenes en esta categoría.": "There are no images in this category.",
    "Resultados de Pixabay": "Pixabay results",
    "Ver más imágenes": "See more images",
    "Cargando…": "Loading…",
    "Obligatorio": "Required",
    "Es decorativa (sin texto alternativo)": "It is decorative (no alt text)",
    "Elegida:": "Selected:",
    "Nada elegido": "Nothing selected",
    "Insertar": "Insert",
    "Escribe el texto alternativo o marca que es decorativa.": "Write the alt text or mark it as decorative.",
    "Preparando…": "Preparing…",
    "La imagen descargada no es válida. Prueba con otra.": "The downloaded image is not valid. Try another one.",
    "No se ha podido preparar la imagen. Vuelve a probar.": "The image could not be prepared. Try again.",
    "Fondo": "Background",
    "Icono": "Icon",
    "Sube una imagen o elige una del Banco de Lienzoo o de Pixabay.": "Upload an image or choose one from the Lienzoo library or Pixabay.",
    "Licencia de Pixabay: uso libre, también comercial": "Pixabay licence: free to use, also commercially",
    "Cambiar la imagen": "Change the image",
    "Decorativa (sin texto alternativo)": "Decorative (no alt text)",
    "Decorativa: el lector de pantalla la salta. Si el gesto importa, quita la marca y descríbelo.": "Decorative: screen readers skip it. If the gesture matters, untick it and describe it.",
    "Decorativa: el lector de pantalla la salta.": "Decorative: screen readers skip it.",
    "Obligatorio: di lo que aporta la foto (no la describas como «imagen de»).": "Required: say what the photo adds (do not start with «image of»).",
    "Describe lo que aporta la imagen. Déjalo vacío si es decorativa.": "Describe what the image adds. Leave it empty if it is decorative.",
    "Gesto": "Gesture",
    "Cambia el gesto sin volver al banco.": "Change the gesture without going back to the library.",
    "Voltear": "Flip",
    "Mirar al otro lado": "Face the other way",
    "No se ha podido cambiar el gesto. Vuelve a probar.": "The gesture could not be changed. Try again.",
    "Encajar": "Fit",
    "Rellenar": "Fill",
    "Rellenar: la imagen llena la celda y se recorta por el punto de encuadre.": "Fill: the image fills the cell and is cropped around the focal point.",
    "Encajar: se ve entera; el punto de encuadre decide hacia dónde se apoya (un personaje, abajo).": "Fit: the whole image is shown; the focal point decides where it rests (a character, at the bottom).",
    "Punto de encuadre": "Focal point",
    "Zoom (%)": "Zoom (%)",
    "Zoom (%) (deslizador)": "Zoom (%) (slider)",
    "El zoom amplía la imagen desde el punto de encuadre (lo que sobra se recorta en la celda).": "Zoom enlarges the image from the focal point (whatever is left over is cropped in the cell).",
    "Ajuste de la imagen": "Image adjustment",
    "Banco o Pixabay": "Library or Pixabay",
    "No se ha podido añadir la imagen": "The image could not be added",
    "Imagen de Pixabay añadida al curso. Su autor queda en los créditos del curso.": "Pixabay image added to the course. Its author is listed in the course credits.",
    "Personaje añadido. Es decorativo: si su gesto importa, escribe su texto alternativo.": "Character added. It is decorative: if the gesture matters, write its alt text.",
    "Imagen añadida al curso.": "Image added to the course.",
    "Todos": "All",
    "Volver a cargar las miniaturas": "Reload the thumbnails",
    "No se ha podido cargar": "Could not be loaded",
    "Hay muchas búsquedas en Lienzoo ahora mismo (el cupo de Pixabay se comparte entre todos). Vuelve a probar en un minuto.": "There are many searches on Lienzoo right now (the Pixabay quota is shared by everyone). Try again in a minute.",
    "Color del icono": "Icon colour",
    "Elegido a mano": "Chosen by hand",
    "El color principal del tema (cambia con él)": "The theme's main colour (changes with it)",
    "Un color fijo": "A fixed colour",
    "Color fijo: no cambia con el tema. Comprueba que se vea bien sobre el fondo.": "Fixed colour: it does not change with the theme. Check that it can be seen well on the background.",
    "Sigue al tema: si cambias el tema en Diseño, el icono cambia de color (siempre legible sobre su fondo).": "Follows the theme: if you change the theme in Design, the icon changes colour (always readable on its background)."
  });
  D.patterns.push(
    [/^(\d[\d\u00a0 ]*) de (\d[\d\u00a0 ]*) caracteres\. Pon entre corchetes los sonidos que importen: \[risas\], \[alarma\]\.$/, "%1 of %2 characters. Put the sounds that matter in square brackets: [laughter], [alarm]."],
    [/^MP3 o M4A, hasta (\d+) MB$/, "MP3 or M4A, up to %1 MB"],
    [/^Hasta (\d+) MB$/, "Up to %1 MB"],
    [/^Audio añadido: (.+) \((\d[\d:]*)\)\.$/, "Audio added: %1 (%2)."],
    [/^Audio añadido: (.+) \((\d[\d:]*)\)\. Escribe su transcripción: es obligatoria\.$/, "Audio added: %1 (%2). Write its transcript: it is required."],
    [/^Archivo añadido: (.+), (PDF|Word|Excel|PowerPoint|ZIP|Texto|Imagen PNG|Imagen JPEG|Imagen GIF|Imagen WebP|OpenDocument \(texto\)|OpenDocument \(hoja de cálculo\)|OpenDocument \(presentación\)), ([\d,]+ [KM]B)\.$/, "File added: %1, $2, %3."],
    [/^Archivo añadido: (.+), (PDF|Word|Excel|PowerPoint|ZIP|Texto|Imagen PNG|Imagen JPEG|Imagen GIF|Imagen WebP|OpenDocument \(texto\)|OpenDocument \(hoja de cálculo\)|OpenDocument \(presentación\)), ([\d,]+ [KM]B)\. Era un (.+) con la extensión \.(\w+): se descargará como \.(\w+)\.$/, "File added: %1, $2, %3. It was a $4 file with the extension .%5: it will download as .%6."],
    [/^«(.+)» es en realidad un archivo (.+)\. El alumno lo descargará como «(.+)»\.$/, "«%1» is actually a $2 file. Learners will download it as «%3»."],
    [/^Transcripción importada \((\d[\d\u00a0 ]*) caracteres\)\.$/, "Transcript imported (%1 characters)."],
    [/^Transcripción importada \((\d[\d\u00a0 ]*) caracteres\)\. Se ha recortado a (\d[\d\u00a0 ]*)\.$/, "Transcript imported (%1 characters). It has been cut to %2."],
    [/^El botón dice «Descargar»; para el lector de pantalla: «Descargar (.+)»\. Se descarga como «(.+)»\.$/, "The button says «Download»; for screen readers: «Download %1». It downloads as «%2»."],
    [/^(PDF|Word|Excel|PowerPoint|ZIP|Texto|Imagen PNG|Imagen JPEG|Imagen GIF|Imagen WebP|OpenDocument \(texto\)|OpenDocument \(hoja de cálculo\)|OpenDocument \(presentación\)) · ([\d,]+ [KM]B)$/, "$1 · %2"],
    [/^Audio «(.+)»$/, "Audio «%1»"],
    [/^Audio: (.+)$/, "Audio: %1"],
    [/^Descargar archivo: (.+)$/, "Download file: %1"],
    [/^1 audio$/, "1 audio file"],
    [/^(\d+) audios$/, "%1 audio files"]
  );
  D.frags.push(
    [": el audio está vacío. Elige el audio o quita el elemento.", ": the audio is empty. Choose the audio or remove the element."],
    [": el archivo para descargar está vacío. Elige el archivo o quita el elemento.", ": the download file is empty. Choose the file or remove the element."],
    [" Sin ella, quien no puede oír el audio no sabrá qué se dice.", " Without it, people who cannot hear the audio will not know what is said."]
  );
  Object.assign(D.exact, {
    "Audio": "Audio",
    "Descargar archivo": "Download file",
    "Pódcast": "Podcast",
    "Descargas": "Downloads",
    "Documento destacado": "Featured document",
    "Sin archivo": "No file",
    "Cambiar": "Change",
    "Elegir el audio": "Choose the audio",
    "Elegir el archivo": "Choose the file",
    "Elegir": "Choose",
    "Quitar": "Remove",
    "Sin archivo, el curso no se puede exportar. Elige un MP3 o M4A, o quita el elemento.": "Without a file, the course cannot be exported. Choose an MP3 or M4A, or remove the element.",
    "Sin archivo, el curso no se puede exportar. Elige el documento o quita el elemento.": "Without a file, the course cannot be exported. Choose the document or remove the element.",
    "Por ejemplo: Lo que aprendimos de un incidente": "For example: What we learnt from an incident",
    "(opcional)": "(optional)",
    "Decorativa": "Decorative",
    "Sin portada": "No cover image",
    "El título ya dice de qué va.": "The title already says what it is about.",
    "Sin ella sale un micrófono con el color del tema.": "Without it, a microphone in the theme colour is shown.",
    "Portada quitada.": "Cover image removed.",
    "Transcripción": "Transcript",
    "Obligatorio": "Required",
    "Escribe o pega lo que se dice en el audio": "Type or paste what is said in the audio",
    "Falta la transcripción. Sin ella, el audio sale en «Faltan descripciones» al exportar.": "The transcript is missing. Without it, the audio appears in «Descriptions missing» when exporting.",
    "Importar .txt o .vtt": "Import .txt or .vtt",
    "El alumno ve la transcripción": "Learners see the transcript",
    "Plegada": "Collapsed",
    "Abierta": "Open",
    "Plegada: el alumno la abre con «Leer la transcripción». En el modo accesible y en el PDF sale siempre entera.": "Collapsed: learners open it with «Read the transcript». In accessible mode and in the PDF it is always shown in full.",
    "Nombre que ve el alumno": "Name learners see",
    "Por ejemplo: Protocolo de comunicación de incidentes": "For example: Incident reporting protocol",
    "Descripción": "Description",
    "Por ejemplo: para imprimir y tener a mano": "For example: to print and keep to hand",
    "Tipo y tamaño": "Type and size",
    "Se ponen solos a partir del archivo. Admite PDF, Word, Excel, PowerPoint, OpenDocument, TXT, ZIP e imágenes, hasta 25 MB. Por seguridad, no se admiten programas, páginas web (HTML), SVG ni documentos con macros.": "They are set from the file. PDF, Word, Excel, PowerPoint, OpenDocument, TXT, ZIP and images are accepted, up to 25 MB. For security, programs, web pages (HTML), SVG and documents with macros are not accepted.",
    "Añadiendo el audio": "Adding the audio",
    "Añadiendo el archivo": "Adding the file",
    "Comprobando el archivo…": "Checking the file…",
    "No se ha podido añadir el audio": "The audio could not be added",
    "No se ha podido añadir el archivo": "The file could not be added",
    "No se ha podido importar": "It could not be imported",
    "El archivo de la transcripción pesa más de 2 MB.": "The transcript file is larger than 2 MB.",
    "No es un archivo de texto (.txt) ni de subtítulos (.vtt).": "It is not a text (.txt) or subtitle (.vtt) file.",
    "El archivo no tiene texto.": "The file has no text.",
    "Extensión corregida": "Extension corrected",
    "Falta transcripción": "Transcript missing",
    "falta transcripción": "transcript missing",
    "Los audios y archivos de ejemplo no tienen archivo: elige el tuyo en cada uno o quítalo (sin archivo, el curso no se puede exportar).": "Sample audio and files have no file: choose yours in each one or remove it (without a file, the course cannot be exported).",
    "falta elegir el audio o el archivo": "the audio or file still has to be chosen",
    "Es un programa o lleva programas dentro (.exe, .bat, .js…). Por seguridad no se puede adjuntar.": "It is a program or contains programs (.exe, .bat, .js…). For security it cannot be attached.",
    "Es una página web (HTML). Por seguridad no se puede adjuntar: podría ejecutar código en el LMS. Guárdala como PDF.": "It is a web page (HTML). For security it cannot be attached: it could run code in the LMS. Save it as PDF.",
    "Es una imagen SVG. Por seguridad no se puede adjuntar (puede llevar código). Guárdala como PNG o PDF.": "It is an SVG image. For security it cannot be attached (it can contain code). Save it as PNG or PDF.",
    "Lleva macros. Por seguridad no se puede adjuntar: guárdalo sin macros (.docx, .xlsx o .pptx) o como PDF.": "It contains macros. For security it cannot be attached: save it without macros (.docx, .xlsx or .pptx) or as PDF.",
    "El ZIP está dañado o no se puede leer.": "The ZIP is damaged or cannot be read.",
    "El archivo está vacío.": "The file is empty.",
    "Pesa más de 25 MB, el máximo por archivo.": "It is larger than 25 MB, the maximum per file.",
    "No es un tipo admitido. Se admiten PDF, Word, Excel, PowerPoint, OpenDocument, TXT, ZIP e imágenes (PNG, JPEG, GIF, WebP).": "It is not an accepted type. PDF, Word, Excel, PowerPoint, OpenDocument, TXT, ZIP and images (PNG, JPEG, GIF, WebP) are accepted.",
    "No se ha podido leer el archivo.": "The file could not be read.",
    "Pesa más de 50 MB, el máximo por audio (unos 50 minutos a 128 kbps). Expórtalo con menos calidad o pártelo.": "It is larger than 50 MB, the maximum per audio file (about 50 minutes at 128 kbps). Export it at a lower quality or split it.",
    "No es un audio MP3 o M4A. Si es otro formato (WAV, OGG…), conviértelo a MP3.": "It is not an MP3 or M4A audio file. If it is another format (WAV, OGG…), convert it to MP3.",
    "No se puede reproducir: parece dañado o usa un formato que los navegadores no abren.": "It cannot be played: it seems damaged or uses a format that browsers do not open.",
    "Con este archivo, los audios y documentos del curso pasarían de 300 MB. Quita alguno o usa archivos más ligeros.": "With this file, the course audio and documents would exceed 300 MB. Remove some or use lighter files.",
    "No se ha podido leer el audio.": "The audio could not be read.",
    "Texto": "Text",
    "Imagen PNG": "PNG image",
    "Imagen JPEG": "JPEG image",
    "Imagen GIF": "GIF image",
    "Imagen WebP": "WebP image",
    "OpenDocument (texto)": "OpenDocument (text)",
    "OpenDocument (hoja de cálculo)": "OpenDocument (spreadsheet)",
    "OpenDocument (presentación)": "OpenDocument (presentation)"
  });
  D.frags.push(
    [": el audio no tiene transcripción. Escríbela: es obligatoria (sin ella, quien no oye el audio no sabrá qué se dice).", ": the audio has no transcript. Write it: it is required (without it, people who cannot hear the audio will not know what is said)."],
    ["Se admiten PDF y documentos de Word, Excel y PowerPoint (.docx, .xlsx, .pptx) u OpenDocument (.odt, .ods, .odp).", "PDF and Word, Excel and PowerPoint (.docx, .xlsx, .pptx) or OpenDocument (.odt, .ods, .odp) documents are accepted."],
    ["Es un programa o lleva programas dentro. Por seguridad no se puede adjuntar.", "It is a program or contains programs. For security it cannot be attached."],
    ["Es una página web (HTML) o la lleva dentro. Por seguridad no se puede adjuntar: podría ejecutar código en el LMS.", "It is a web page (HTML) or contains one. For security it cannot be attached: it could run code in the LMS."],
    ["Es una imagen SVG. Por seguridad no se puede adjuntar (puede llevar código).", "It is an SVG image. For security it cannot be attached (it can contain code)."],
    ["Lleva objetos, archivos o elementos que Lienzoo no admite dentro (OLE, ActiveX, otro archivo, vídeo o audio, un gráfico con su hoja de cálculo incrustada…). Por seguridad no se puede adjuntar: guárdalo como PDF.", "It contains objects, files or elements that Lienzoo does not accept (OLE, ActiveX, another file, video or audio, a chart with its embedded spreadsheet…). For security it cannot be attached: save it as PDF."],
    ["El PDF tiene partes que no cuadran entre sí (cambios guardados encima, objetos repetidos o escondidos, o una tabla interna que no corresponde) y no se puede revisar con seguridad. Guárdalo de nuevo con «Imprimir como PDF».", "The PDF has parts that do not match each other (changes saved on top, repeated or hidden objects, or an internal table that does not fit) and it cannot be checked safely. Save it again with «Print to PDF»."],
    ["Revisar este PDF tarda demasiado (más de 15 segundos), así que por seguridad no se adjunta. Guárdalo de nuevo con «Imprimir como PDF» o divídelo en partes más pequeñas.", "Checking this PDF takes too long (more than 15 seconds), so for security it is not attached. Save it again with «Print to PDF» or split it into smaller parts."],
    ["Revisar este documento tarda demasiado (más de 15 segundos), así que por seguridad no se adjunta. Guárdalo de nuevo desde Office o LibreOffice, o como PDF.", "Checking this document takes too long (more than 15 seconds), so for security it is not attached. Save it again from Office or LibreOffice, or as PDF."],
    ["El PDF es un formulario (campos rellenables o XFA). Por seguridad no se puede adjuntar: guárdalo de nuevo con «Imprimir como PDF».", "The PDF is a form (fillable fields or XFA). For security it cannot be attached: save it again with «Print to PDF»."],
    ["Lleva imágenes SVG dentro. Por seguridad no se puede adjuntar (una imagen SVG puede llevar código y Lienzoo, ante la duda, rechaza): cambia esas imágenes por PNG o guárdalo como PDF.", "It contains SVG images. For security it cannot be attached (an SVG image can contain code and, when in doubt, Lienzoo rejects): replace those images with PNG or save it as PDF."],
    ["Su estructura interna no es la de un documento normal (XML mal formado, con DOCTYPE o entidades, o partes que no se esperan). Por seguridad no se puede adjuntar: guárdalo de nuevo desde Office o LibreOffice, o como PDF.", "Its internal structure is not that of a normal document (malformed XML, with DOCTYPE or entities, or unexpected parts). For security it cannot be attached: save it again from Office or LibreOffice, or as PDF."],
    ["Lleva vínculos a archivos externos (plantilla, imagen, marco o datos de otro sitio, DDE o campos que traen contenido). Por seguridad no se puede adjuntar.", "It links to external files (a template, image, frame or data from elsewhere, DDE or fields that fetch content). For security it cannot be attached."],
    ["Tiene enlaces que no son web https (http, mailto, file, rutas de red…). Solo se admiten enlaces https.", "It has links that are not https web links (http, mailto, file, network paths…). Only https links are accepted."],
    ["El PDF lleva JavaScript, acciones o elementos interactivos (abrir programas o páginas, archivos adjuntos, multimedia, 3D, anotaciones activas…). Por seguridad no se puede adjuntar: guárdalo de nuevo con «Imprimir como PDF».", "The PDF contains JavaScript, actions or interactive elements (opening programs or pages, attachments, multimedia, 3D, active annotations…). For security it cannot be attached: save it again with «Print to PDF»."],
    ["El PDF tiene enlaces que no son web https (http, mailto, file…). Solo se admiten enlaces https.", "The PDF has links that are not https web links (http, mailto, file…). Only https links are accepted."],
    ["El PDF está protegido o cifrado y no se puede revisar. Guárdalo sin protección.", "The PDF is protected or encrypted and cannot be checked. Save it without protection."],
    ["No se ha podido revisar el PDF entero (está dañado o usa una compresión que Lienzoo no lee). Por seguridad no se adjunta: guárdalo de nuevo con «Imprimir como PDF».", "The whole PDF could not be checked (it is damaged or uses a compression Lienzoo cannot read). For security it is not attached: save it again with «Print to PDF»."],
    ["El documento tiene una estructura interna no válida (rutas peligrosas o repetidas). No se puede adjuntar.", "The document has an invalid internal structure (dangerous or repeated paths). It cannot be attached."],
    ["Al descomprimirlo ocuparía demasiado. No se puede adjuntar.", "It would take up too much space once decompressed. It cannot be attached."],
    ["El documento está dañado, cifrado o no se puede leer.", "The document is damaged, encrypted or cannot be read."],
    ["Es un documento de Office antiguo (.doc, .xls, .ppt). Guárdalo como .docx, .xlsx o .pptx, o como PDF.", "It is an old Office document (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx, or as PDF."],
    ["Este tipo de archivo no se admite.", "This type of file is not accepted."],
    ["Lleva macros. Por seguridad no se puede adjuntar: guárdalo sin macros (.docx, .xlsx o .pptx) o como PDF.", "It contains macros. For security it cannot be attached: save it without macros (.docx, .xlsx or .pptx) or as PDF."],
    ["El archivo está vacío.", "The file is empty."],
    ["Pesa más de 25 MB, el máximo por archivo.", "It is larger than 25 MB, the maximum per file."]
  );
  Object.assign(D.exact, {
    "Falta la transcripción. Sin ella, el curso no se puede exportar.": "The transcript is missing. Without it, the course cannot be exported.",
    "Portada (opcional)": "Cover image (optional)",
    "Se ponen solos a partir del archivo. Por seguridad solo se admiten PDF y documentos .docx, .xlsx, .pptx, .odt, .ods y .odp, hasta 25 MB, sin macros, sin objetos incrustados, sin vínculos externos y sin JavaScript; los enlaces, solo https.": "They are set from the file. For security only PDF and .docx, .xlsx, .pptx, .odt, .ods and .odp documents are accepted, up to 25 MB, without macros, embedded objects, external links or JavaScript; links must be https.",
    "Los vídeos, audios o documentos del curso son demasiado grandes para guardarlos en el navegador. Se ha guardado todo lo demás.": "The course videos, audio or documents are too large to save in the browser. Everything else has been saved.",
    "Descarga el proyecto para no perderlos.": "Download the project so you do not lose them."
  });
  Object.assign(D.exact, {
    "Rellenar huecos": "Fill in the blanks", "Ordenar": "Put in order", "Relacionar": "Match", "Preguntas y ejercicios": "Questions and exercises",
    "Ejercicio · rellenar huecos": "Exercise · fill in the blanks", "Ejercicio · ordenar": "Exercise · put in order", "Ejercicio · relacionar": "Exercise · match",
    "Pon al menos un hueco: escribe la palabra entre [corchetes].": "Add at least one gap: write the word between [square brackets].",
    "Escribe al menos 3 elementos.": "Write at least 3 items.", "Hay elementos vacíos: escríbelos o quítalos.": "Some items are empty: fill them in or remove them.",
    "Completa al menos 2 parejas (los dos lados).": "Complete at least 2 pairs (both sides).", "Hay parejas con un solo lado: completa el otro o quítalas.": "Some pairs have only one side: complete the other side or remove them.",
    "Cuántas veces puede comprobar el alumno antes de ver la solución (de 1 a 10).": "How many times the learner can check before seeing the solution (1 to 10).",
    "Texto (pon los huecos entre [corchetes])": "Text (put the gaps between [square brackets])",
    "Por ejemplo: «usa siempre los [guantes] indicados». Para admitir otra forma al escribir, sepárala con una barra: [guantes|guante].": "For example: «always wear the [gloves] indicated». To accept another form when typing, separate it with a bar: [gloves|glove].",
    "Todavía no hay huecos.": "There are no gaps yet.", "Cómo responde el alumno": "How the learner answers",
    "Arrastrar palabras": "Drag words", "Elegir de una lista": "Choose from a list", "Escribir": "Type",
    "Palabras de distracción (opcional)": "Distractor words (optional)", "Separadas por comas": "Separated by commas", "Mezclar el orden de las palabras": "Shuffle the words",
    "Escribir: no distinguir mayúsculas ni tildes": "Typing: ignore capital letters and accents", "Elementos en el orden correcto": "Items in the correct order",
    "Elemento eliminado.": "Item deleted.", "Escríbelos en el orden correcto: el curso los desordena. Para mover uno, arrástralo o pulsa Alt + flecha arriba o abajo.": "Write them in the correct order: the course shuffles them. To move one, drag it or press Alt + up or down arrow.",
    "+ Añadir elemento": "+ Add item", "(de 3 a 8)": "(3 to 8)", "(de 2 a 8)": "(2 to 8)",
    "Dar por buena la respuesta solo si todo el orden es correcto": "Accept the answer only if the whole order is correct",
    "Si la desmarcas, cada elemento en su sitio suma su parte de la nota.": "If you untick it, each item in the right place adds its share of the score.",
    "Dar por buena la respuesta solo si todos los huecos son correctos": "Accept the answer only if every gap is correct",
    "Si la desmarcas, cada hueco acertado suma su parte de la nota.": "If you untick it, each correct gap adds its share of the score.",
    "Dar por buena la respuesta solo si todas las parejas son correctas": "Accept the answer only if every pair is correct",
    "Si la desmarcas, cada pareja bien unida suma su parte de la nota.": "If you untick it, each correctly matched pair adds its share of the score.",
    "Enviar al LMS el detalle de cada respuesta": "Send the details of each answer to the LMS",
    "Para los informes de tu plataforma: qué ha respondido el alumno en cada pregunta, si ha acertado y cuánto ha tardado (cmi.interactions de SCORM 1.2). Si tu LMS no lo admite, el curso funciona igual.": "For your platform’s reports: what the learner answered in each question, whether it was right and how long it took (SCORM 1.2 cmi.interactions). If your LMS does not support it, the course works the same.",
    "Parejas": "Pairs", "Pareja eliminada.": "Pair deleted.", "+ Añadir pareja": "+ Add pair",
    "Escribe cada concepto con su pareja: el curso desordena la columna de la derecha. Cada lado puede llevar una imagen.": "Write each concept with its match: the course shuffles the right-hand column. Each side can have an image.",
    "Cómo se muestra": "How it is shown", "Unir con líneas": "Connect with lines", "Arrastrar a la caja": "Drag to the box",
    "En el móvil y en el modo accesible, cada concepto se une con una lista desplegable.": "On mobile and in accessible mode, each concept is matched with a drop-down list.",
    "¿Cambiar el tipo de pregunta?": "Change the question type?",
    "Se sustituirá lo que has escrito por un ejemplo del tipo nuevo. Puedes deshacerlo con Ctrl+Z.": "What you have written will be replaced by an example of the new type. You can undo it with Ctrl+Z.",
    "Rellenar huecos incompleto: pon al menos un hueco entre [corchetes].": "Incomplete fill in the blanks: add at least one gap between [square brackets].",
    "Ordenar incompleto: necesita de 3 a 8 elementos con texto o imagen.": "Incomplete put in order: it needs 3 to 8 items with text or an image.",
    "Ordenar incompleto: un elemento que es solo una imagen necesita su texto alternativo.": "Incomplete put in order: an item that is only an image needs its alternative text.",
    "Hay corchetes sin hueco: revisa que cada hueco tenga [ y ] y una palabra dentro (como mucho 20 huecos).": "There are brackets without a gap: check that each gap has [ and ] and a word inside (20 gaps at most).",
    "Relacionar incompleto: necesita de 2 a 8 parejas.": "Incomplete match: it needs 2 to 8 pairs.",
    "Relacionar incompleto: cada lado de cada pareja necesita texto o una imagen con texto alternativo.": "Incomplete match: each side of each pair needs text or an image with alternative text."
  });
  D.patterns.push(
    [/^1 hueco:$/, "1 gap:"], [/^(\d+) huecos:$/, "%1 gaps:"],
    [/^Imagen del elemento (\d+)$/, "Image for item %1"], [/^Eliminar el elemento (\d+)$/, "Delete item %1"],
    [/^Elemento movido a la posición (\d+) de (\d+)\.$/, "Item moved to position %1 of %2."],
    [/^Imagen de la pareja (\d+), (izquierda|derecha)$/, "Image for pair %1, $2"], [/^La pareja (\d+), (izquierda|derecha)$/, "Pair %1, $2"],
    [/^Imagen de la pareja (\d+) \((izquierda|derecha)\)$/, "Image for pair %1 ($2)"],
    [/^Concepto (\d+)$/, "Concept %1"], [/^Pareja (\d+)$/, "Match %1"], [/^Eliminar la pareja (\d+)$/, "Delete pair %1"],
    [/^Tipo cambiado a «(.+)»\.$/, "Type changed to «$1»."]
  );
  Object.assign(D.exact, { "izquierda": "left", "derecha": "right" });
  D.frags.push(["Imagen del elemento ", "Image for item "], ["Imagen de la pareja ", "Image for pair "], [" (izquierda)", " (left)"], [" (derecha)", " (right)"]);
  D.patterns.unshift(
    [/^imagen del elemento (\d+)$/, "image for item %1"],
    [/^imagen de la pareja (\d+) \((izquierda|derecha)\)$/, "image for pair %1 ($2)"],
    [/^imagen de la opción (\d+)$/, "image of option %1"],
    [/^(Imágenes del curso|Cambiar|Quitar): ([Ii]magen .+)$/, "$1: $2"],
    [/^([Ii]magen .+): elegir, soltar o pegar una imagen$/, "$1: choose, drop or paste an image"],
    [/^([Ii]magen .+) \(opcional\)$/, "$1 (optional)"]
  );
  Object.assign(D.exact, { "Has llegado al final": "You have reached the end" });
  Object.assign(D.exact, {
    "Vista previa: ver el curso como el alumno": "Preview: see the course as the learner",
    "Vista previa: ver esta diapositiva como el alumno (Ctrl+Mayús+P)": "Preview: see this slide as the learner (Ctrl+Shift+P)",
    "Vista previa: ver todo el curso desde el principio como el alumno (Ctrl+Alt+P)": "Preview: see the whole course from the start as the learner (Ctrl+Alt+P)",
    "Vista previa: ver todo el curso desde esta diapositiva como el alumno": "Preview: see the whole course from this slide as the learner",
    "Descargar el proyecto (.lienzoo) para seguir otro día": "Download the project (.lienzoo) to continue another day",
    "Un .zip para tu plataforma de formación (Moodle, Cornerstone, SAP…)": "A .zip for your learning platform (Moodle, Cornerstone, SAP…)",
    "Para imprimir o compartir": "To print or share",
    "Para seguir otro día, guarda también el proyecto (botón «Descargar», arriba). Tu archivo se queda en tu equipo.": "To continue another day, also save the project («Download» button, at the top). Your file stays on your device.",
    "Resumen antes de exportar": "Summary before exporting",
    "Diapositivas, nota, tamaño y título del curso": "Slides, score, size and course title",
    "Plegar el panel de diapositivas": "Collapse the slides panel",
    "Desplegar el panel de diapositivas": "Expand the slides panel",
    "Añadir diapositiva": "Add slide",
    "Acciones de la diapositiva": "Slide actions",
    "Ocultar la diapositiva": "Hide the slide",
    "Ocultar la diapositiva: no sale en el curso": "Hide the slide: it is left out of the course",
    "Diapositiva oculta": "Hidden slide",
    "Diapositiva oculta: no sale en el curso. Pulsa para que vuelva a salir": "Hidden slide: it is left out of the course. Press to show it again",
    "Borrar la diapositiva": "Delete the slide",
    "Cerrar las opciones": "Close the options",
    "Maqueta:": "Layout:",
    "Oculta: no sale en el curso": "Hidden: left out of the course",
    "Oculta": "Hidden",
    "Activa": "Active", "Activo": "Active", "Inactiva": "Inactive", "Inactivo": "Inactive",
    "Portada, inactiva": "Cover, inactive", "Índice, inactivo": "Index, inactive", "Cuestionario inicial, inactivo": "Initial quiz, inactive", "Cuestionario final, inactivo": "Final quiz, inactive",
    "Pulsa para saber cómo tener portada.": "Press to find out how to have a cover.",
    "Pulsa para activarlo en «Curso».": "Press to turn it on in «Course».",
    "Sin portada: el curso empieza directamente en la primera diapositiva. La portada es la primera diapositiva de título, fuera de las secciones.": "No cover: the course starts straight on the first slide. The cover is the first title slide, outside the sections.",
    "Las decisiones y sus respuestas no se pueden ocultar.": "Decisions and their answers cannot be hidden.",
    "Solo se pueden ocultar las diapositivas de contenido (no las preguntas, los cuestionarios, el índice, su portada ni la pantalla final).": "Only content slides can be hidden (not questions, quizzes, the index, its cover or the final screen).",
    "Es la única diapositiva que se ve de su sección: una sección no puede quedarse vacía.": "It is the only visible slide in its section: a section cannot be left empty.",
    "Es la única diapositiva de contenido que se ve: el curso no puede quedarse sin ninguna.": "It is the only visible content slide: the course cannot be left without any."
  });
  D.patterns.push(
    [/^No se puede ocultar: (.+)$/, "It cannot be hidden: $1"],
    [/^Diapositiva (\d+) oculta: no sale en el curso\. Ctrl\+Z para deshacer\.$/, "Slide %1 hidden: it is left out of the course. Ctrl+Z to undo."],
    [/^Diapositiva (\d+) visible otra vez en el curso\.$/, "Slide %1 is shown in the course again."]
  );
  D.frags.push(["Portada, activa. ", "Cover, active. "], ["Índice, activo. ", "Index, active. "], ["Pantalla final, activa. ", "End screen, active. "],
    [", oculta (no sale en el curso)", ", hidden (left out of the course)"], [", activo", ", active"]);
  Object.assign(D.exact, {
    "Editar opciones": "Edit options", "Listo": "Done", "Abre a la derecha lo que no cabe en esta barra": "Opens on the right what does not fit in this bar",
    "Diapositiva": "Slide", "Lienzo libre": "Free canvas", "Elemento": "Element", "Forma": "Shape", "Texto": "Text", "Imagen": "Image", "Imagen y texto": "Image and text", "Vídeo": "Video", "Audio": "Audio",
    "Archivo": "File", "Pregunta": "Question", "Tarjeta": "Card", "Enlace": "Link", "Zonas": "Hotspots", "Infografía": "Infographic", "Pasos": "Steps", "Decisión": "Decision",
    "Cuestionario final": "Final quiz", "Cuestionario inicial": "Initial quiz", "Índice": "Index", "Pantalla final": "End screen",
    "Opciones de la diapositiva": "Slide options", "Opciones del texto": "Text options", "Opciones de la imagen": "Image options", "Opciones de la imagen con texto": "Image and text options",
    "Opciones del vídeo": "Video options", "Opciones del audio": "Audio options", "Opciones del archivo": "File options", "Opciones de la pregunta": "Question options", "Opciones de la tarjeta": "Card options",
    "Opciones del enlace": "Link options", "Opciones de las zonas": "Hotspot options", "Opciones de la infografía": "Infographic options", "Opciones de los pasos": "Steps options",
    "Opciones de la decisión": "Decision options", "Opciones de la forma": "Shape options", "Opciones del elemento": "Element options", "Maquetas": "Layouts", "Añadir un elemento": "Add an element",
    "Maqueta": "Layout", "Más…": "More…", "Más maquetas…": "More layouts…", "Todas las maquetas": "All layouts", "Fondo": "Background", "Fondo de esta diapositiva": "Background of this slide",
    "Márgenes": "Margins", "Márgenes y redondeo de esta diapositiva": "Margins and rounding of this slide", "Añadir": "Add",
    "Estilo": "Style", "Párrafo": "Paragraph", "Destacado": "Highlight", "Cita": "Quote", "Aviso": "Notice",
    "Texto normal, sin caja": "Plain text, no box", "Con una línea del color principal a la izquierda": "With a line in the main colour on the left",
    "En un bocadillo, para frases y testimonios": "In a speech bubble, for sayings and testimonials", "En una nota de color claro con la esquina doblada": "In a light-coloured note with a folded corner",
    "En una tarjeta con las esquinas redondeadas y una sombra suave": "In a card with rounded corners and a soft shadow",
    "Negrita": "Bold", "Lista": "List", "Negrita · Ctrl+B": "Bold · Ctrl+B", "Lista con viñetas": "Bulleted list", "Enlace · Ctrl+K": "Link · Ctrl+K",
    "Negrita.": "Bold.", "Cursiva.": "Italic.", "Lista con viñetas.": "Bulleted list.",
    "Ajuste": "Fit", "Rellenar": "Fill", "Rellenar.": "Fill.", "Encajar.": "Fit.", "La imagen llena la celda (se recorta)": "The image fills the cell (it is cropped)", "Se ve entera, sin recortar": "Shown whole, not cropped",
    "Cambiar la imagen": "Change the image", "Elegir una imagen": "Choose an image", "Texto alternativo": "Alternative text", "Describe la imagen para quien no la ve": "Describe the image for people who cannot see it",
    "Posición": "Position", "Posición y tamaño exactos": "Exact position and size",
    "Tipo": "Type", "Una respuesta": "One answer", "Varias": "Several", "Verdadero / falso": "True / false", "Huecos": "Blanks", 
    "Modo": "Mode", "Arrastrar": "Drag", "Elegir": "Choose", "Escribir": "Type", "A la caja": "Into the box",
    "Ver el anverso": "Show the front", "Ver el reverso": "Show the back", "Qué cara se ve en el editor": "Which side is shown in the editor",
    "Acciones del elemento": "Element actions", "Mover a otra celda": "Move to another cell", "Duplicar el elemento": "Duplicate the element", "Quitar el elemento": "Remove the element",
    "Traer hacia delante": "Bring forward", "Borrar el elemento": "Delete the element", "Traído hacia delante.": "Brought forward.", "Enviado hacia atrás.": "Sent backward.",
    "Esta maqueta tiene una sola celda: elige otra maqueta en la barra de arriba para mover el elemento.": "This layout has a single cell: choose another layout in the bar above to move the element.",
    "Añadir elemento": "Add element", "Añadir un elemento en esta celda": "Add an element to this cell", "Imagen, vídeo, pregunta, tarjetas…": "Image, video, question, cards…",
    "No hay ninguna celda vacía: elige una maqueta con más celdas (barra de arriba, «Maqueta») o copia el elemento con Ctrl+C.": "There is no empty cell: choose a layout with more cells (bar above, «Layout») or copy the element with Ctrl+C.",
    "La decisión no se puede duplicar: va una por diapositiva.": "The decision cannot be duplicated: there is one per slide.",
    "Flechas: mover. Mayús más flechas: cambiar el tamaño. Intro: editar el texto. Suprimir: eliminar. Escape: quitar la selección.": "Arrows: move. Shift plus arrows: resize. Enter: edit the text. Delete: remove. Escape: clear the selection."
  });
  D.patterns.push(
    [/^Maqueta «(.+)»\.?$/, "Layout «$1»"],
    [/^Estilo «(.+)»\.$/, "Style «$1»."],
    [/^Añadir elemento en la celda (\d+)$/, "Add element to cell %1"],
    [/^Celda (\d+) \(vacía\)$/, "Cell %1 (empty)"],
    [/^Celda (\d+): intercambiar con «(.+)»$/, "Cell %1: swap with «%2»"],
    [/^Elemento duplicado en la celda (\d+)\.$/, "Element duplicated in cell %1."],
    [/^Título de la celda (\d+)$/, "Title of cell %1"]
  );
  Object.assign(D.exact, {
    "Exportar el curso": "Export the course", "Cerrar (Escape)": "Close (Escape)", "Qué quieres exportar": "What do you want to export",
    "Un .zip para tu plataforma de formación (Moodle, Cornerstone, SAP…).": "A .zip for your learning platform (Moodle, Cornerstone, SAP…).",
    "Para imprimir o compartir. Las tarjetas salen con sus dos caras.": "To print or share. Cards come out with both sides.",
    "Para seguir otro día, guarda también el proyecto con «Descargar». Tu archivo se queda en tu equipo.": "To continue another day, also save the project with «Download». Your file stays on your computer.",
    "Nota para aprobar": "Passing score", "Tamaño aprox.": "Approx. size", "Nota para aprobar:": "Passing score:", "Tamaño aprox.:": "Approx. size:", "Título en la plataforma: ": "Title on the platform: ", "Título en la plataforma:": "Title on the platform:",
    "Se puede exportar igual, pero el curso no será del todo accesible.": "You can still export, but the course will not be fully accessible.",
    "Modo accesible: controles siempre visibles": "Accessible mode: controls always visible",
    "En la lista de diapositivas se ve siempre la barra «Subir · Bajar · Mover a…» y el título del curso lleva borde. Sin él, las diapositivas se mueven arrastrándolas, con Alt + flechas o con «⋯ Más acciones».": "The slide list always shows the «Up · Down · Move to…» bar and the course title has a border. Without it, slides are moved by dragging them, with Alt + arrows or with «⋯ More actions».",
    "Más acciones": "More actions", "Más acciones: subir, bajar, mover a…, duplicar, ocultar, borrar": "More actions: up, down, move to…, duplicate, hide, delete",
    "Alt + flechas: subir o bajar. «Más acciones» o Mayús + F10: subir, bajar, mover a…, duplicar, ocultar o borrar.": "Alt + arrows: move up or down. «More actions» or Shift + F10: up, down, move to…, duplicate, hide or delete.",
    "Subir": "Move up", "Bajar": "Move down", "Mostrar la diapositiva": "Show the slide"
  });
  D.patterns.push(
    [/^(\d+) diapositivas$/, "%1 slides"], [/^1 diapositiva$/, "1 slide"],
    [/^1 elemento sin descripción\.$/, "1 element without a description."], [/^(\d+) elementos sin descripción\.$/, "%1 elements without a description."]
  );
  Object.assign(D.exact, {
    "Añadir diapositiva": "Add slide", "Añadir elemento": "Add element", "Cerrar": "Close", "Categorías": "Categories", "Categorías de diapositivas": "Slide categories",
    "Buscar diapositivas": "Search slides", "Buscar diapositivas y elementos": "Search slides and elements", "Buscar elementos": "Search elements", "Buscar elementos… (p. ej. «vídeo», «huecos», «pasos»)": "Search elements… (e.g. “video”, “blanks”, “steps”)",
    "Buscar diapositivas… (p. ej. «pasos», «portada»)": "Search slides… (e.g. “steps”, “cover”)",
    "Buscar diapositivas y elementos… (p. ej. «pasos», «vídeo», «huecos»)": "Search slides and elements… (e.g. “steps”, “video”, “blanks”)",
    "Con los colores y la letra de tu curso (se cambian en Diseño). Se añade detrás de la diapositiva actual.": "In your course colours and font (change them in Design). It is added after the current slide.",
    "Escribe para buscar en español o en inglés. Flechas para moverte por las categorías y por las diapositivas; Intro para añadir la elegida detrás de la diapositiva actual.": "Type to search in English or Spanish. Arrows move through the categories and the slides; Enter adds the chosen one after the current slide.",
    "Escribe para buscar en español o en inglés. Flechas para moverte por las categorías y por las tarjetas; Intro para añadir. En las tarjetas con modos, Tab lleva a los modos.": "Type to search in English or Spanish. Arrows move through the categories and the cards; Enter adds. On cards with modes, Tab goes to the modes.",
    "En blanco": "Blank", "Portadas y títulos": "Covers and titles", "Texto e imagen": "Text and image", "Pasos y procesos": "Steps and processes", "Casos y decisiones": "Cases and decisions",
    "Preguntas y ejercicios": "Questions and exercises", "Multimedia": "Multimedia", "Con maqueta vacía": "Empty layout", "Lienzo libre": "Free canvas",
    "Eliges las celdas y las rellenas.": "You choose the cells and fill them in.", "Colocas cada cosa donde quieras.": "You place everything wherever you like.",
    "Diapositivas prediseñadas": "Ready-made slides", "Elementos básicos": "Basic elements", "Interactivos": "Interactive", "Evaluación de conocimientos": "Knowledge check",
    "Título y párrafo, con estilos a un clic.": "Title and paragraph, with one-click styles.", "Una imagen con su título y su texto.": "A picture with its title and text.",
    "Tarjeta que gira": "Flip card", "Delante, una idea o pregunta; detrás, la respuesta.": "An idea or question on the front; the answer on the back.",
    "Un botón que abre una web.": "A button that opens a website.", "Un rectángulo o una elipse, con texto si quieres.": "A rectangle or an ellipse, with text if you like.",
    "Rectángulo": "Rectangle", "Redondeado": "Rounded", "Elipse": "Ellipse",
    "Una foto o una ilustración, con su texto alternativo.": "A photo or an illustration, with its alt text.", "Un archivo de vídeo o un enlace de YouTube o Vimeo.": "A video file or a YouTube or Vimeo link.",
    "Un pódcast o una locución, con su transcripción.": "A podcast or a voice-over, with its transcript.", "Descargar archivo": "Download file",
    "Un documento que el alumno se lleva (PDF, Word…).": "A document the learner can take away (PDF, Word…).", "Zonas sensibles": "Hotspots",
    "Puntos en una imagen que se abren al pulsarlos.": "Points on a picture that open when clicked.", "Paneles, pirámide, ciclo, línea de tiempo o camino.": "Panels, pyramid, cycle, timeline or path.",
    "Un proceso paso a paso que se va abriendo.": "A step-by-step process that opens as you go.", "Cada opción lleva a su respuesta.": "Each option leads to its own answer.",
    "Una o varias respuestas, o verdadero/falso, en su propia diapositiva.": "One or several answers, or true/false, on its own slide.",
    "Pregunta en el hueco": "Question in the cell", "Una respuesta correcta, junto a otros elementos.": "One correct answer, next to other elements.",
    "Rellenar huecos": "Fill in the blanks", "Arrastrar, elegir de una lista o escribir las palabras que faltan.": "Drag, pick from a list or type the missing words.",
    "Ordenar": "Put in order", "Poner pasos o elementos en el orden correcto.": "Put steps or items in the right order.", "Relacionar": "Match",
    "Unir cada concepto con su pareja, con líneas o arrastrando a la caja.": "Join each concept with its pair, with lines or by dragging into the box.",
    "Verdadero o falso": "True or false", "Con líneas": "With lines",
    "Se añade como diapositiva nueva, detrás de esta.": "It is added as a new slide, after this one.",
    "Las preguntas y los ejercicios ocupan su propia diapositiva: se añaden detrás de esta.": "Questions and exercises take up their own slide: they are added after this one.",
    "El cuestionario inicial y el final no están aquí: se activan en la lista de diapositivas, como la portada.": "The initial and final quizzes are not here: you turn them on in the slide list, like the cover.",
    "En el lienzo libre se añaden texto, forma, imagen y vídeo; lo demás va en una diapositiva con maqueta. El cuestionario inicial y el final no están aquí: se activan en la lista de diapositivas, como la portada.": "On the free canvas you can add text, shapes, images and video; everything else goes on a slide with a layout. The initial and final quizzes are not here: you turn them on in the slide list, like the cover.",
    "Resultados para": "Results for", "Resultados": "Results", "Sugerencias": "Suggestions", "Ver todas las categorías": "See all categories",
    "No hay nada que se llame así.": "Nothing is called that.", "Prueba con otra palabra o elige una categoría de la izquierda. Por ejemplo:": "Try another word or choose a category on the left. For example:",
    "Se ven otra vez las categorías.": "The categories are shown again.", "1 resultado.": "1 result.", "Pregunta añadida en una diapositiva nueva.": "Question added on a new slide.",
    "Maquetas con más huecos": "Layouts with more cells",
    "Esta maqueta está llena. Para añadir un elemento, cámbiala por una con más huecos (lo que ya hay se queda):": "This layout is full. To add an element, change it to one with more cells (what is already there stays):",
    "Esta maqueta está llena y no hay otra con más huecos. Añade una diapositiva nueva o quita un elemento.": "This layout is full and there is no other with more cells. Add a new slide or remove an element.",
    "El elemento entra en el centro del lienzo libre; luego lo mueves donde quieras.": "The element goes in the centre of the free canvas; then you move it wherever you like.",
    "Ese hueco ya no está libre.": "That cell is no longer available.", "La maqueta está llena: elige arriba una maqueta con más huecos.": "The layout is full: choose a layout with more cells above.", "La maqueta está llena: añade una diapositiva nueva o quita un elemento.": "The layout is full: add a new slide or remove an element.", "Texto, imagen, vídeo, pregunta, tarjetas…": "Text, image, video, question, cards…",
    "texto": "text", "vídeo": "video", "pregunta": "question", "huecos": "blanks", "portada": "cover", "pasos": "steps"
  });
  D.patterns.push(
    [/^(\d+) modos$/, "%1 modes"], [/^(\d+) resultados\.$/, "%1 results."],
    [/^Modos de (.+)$/, "Modes of $1"],
    [/^Sin resultados para «([\s\S]*)»\. Prueba con otra palabra o elige una categoría\.$/, "No results for “%1”. Try another word or choose a category."],
    [/^El elemento entra en el hueco (\d+) de esta diapositiva\.$/, "The element goes in cell %1 of this slide."],
    [/^Maqueta cambiada\. El elemento entra en el hueco (\d+)\.$/, "Layout changed. The element goes in cell %1."],
    [/^Maqueta cambiada: (.+)\. El elemento entra en el hueco (\d+)\.$/, "Layout changed: $1. The element goes in cell %2."],
    [/^Pegar: ([\s\S]+)$/, "Paste: %1"],
    [/^«Pregunta en el hueco» entra en el hueco (\d+); lo demás ocupa su propia diapositiva, detrás de esta\.$/, "“Question in the cell” goes in cell %1; the rest take up their own slide, after this one."],
    [/^Ejercicio «(Rellenar huecos|Huecos|Ordenar|Relacionar)» añadido en una diapositiva nueva\.$/, "Exercise “$1” added on a new slide."]
  );
  Object.assign(D.exact, {
    "A toda imagen": "Full image", "Foto al lado": "Photo beside", "Color del tema": "Theme colour", "Centrada": "Centred", "Banda lateral": "Side band", "Tarjeta sobre imagen": "Card over image",
    "Lienzo libre": "Free canvas", "Cuadraditos": "Tiles", "Lista numerada": "Numbered list", "Tarjetas con imagen": "Cards with picture", "Línea de pasos": "Step line", "Menú lateral": "Side menu",
    "Enhorabuena": "Congratulations", "Imagen de fondo": "Background image", "Minimalista": "Minimalist",
    "Mostrar la portada": "Show the cover", "Mostrar el índice": "Show the index", "Marcar lo ya visto": "Mark what has been seen", "Mostrar la pantalla final": "Show the end screen",
    "Mostrar el cuestionario inicial": "Show the initial quiz", "Mostrar el cuestionario final": "Show the final quiz", "% para superar…": "% to pass…", "Nota e intentos…": "Score and attempts…",
    "Cambiar imagen": "Change picture", "Diseño sin imagen": "Design without picture", "Usar un diseño": "Use a design", "Diseño": "Design", "Imagen de la portada": "Cover picture",
    "Si la quitas, el curso empieza directamente en la siguiente diapositiva": "If you remove it, the course starts directly on the next slide",
    "Pon delante una portada con uno de los 6 diseños (esta se queda como diapositiva normal)": "Put a cover with one of the 6 designs in front (this one stays as a normal slide)",
    "Si lo quitas, el alumno no ve el índice detrás de la portada": "If you remove it, the learner does not see the index after the cover",
    "Las secciones que el alumno ya ha visto salen marcadas «Visto ✓»": "The sections the learner has already seen are marked «Seen ✓»",
    "Si la quitas, el curso se da por completado al ver la última diapositiva": "If you remove it, the course is marked as completed when the last slide is viewed",
    "Una diapositiva vacía al final, como el lienzo libre": "An empty slide at the end, like the free canvas",
    "Una diapositiva al final, como el lienzo libre, con un texto que puedes cambiar o borrar": "A slide at the end, like the free canvas, with a text you can change or delete",
    "Si lo quitas, sus preguntas pasan a ser de repaso y se quedan en el curso": "If you remove it, its questions become practice questions and stay in the course",
    "Aciertos para dar una sección por superada («Curso»)": "Correct answers needed to pass a section («Course»)",
    "Si lo quitas, el curso se completa al ver todas las diapositivas": "If you remove it, the course is completed by viewing all the slides",
    "Nota mínima, intentos y barajar («Curso»)": "Passing score, attempts and shuffling («Course»)",
    "Con cuestionario final, la pantalla final enseña la nota: no se puede quitar ni cambiar de diseño.": "With a final quiz, the end screen shows the score: it cannot be removed or redesigned.",
    "Pulsa para añadir la portada.": "Press to add the cover.", "Pulsa para activarlo.": "Press to turn it on.",
    "Desactivada: el curso empieza en la siguiente diapositiva": "Off: the course starts on the next slide", "Desactivada: no sale en el curso": "Off: not shown in the course",
    "Portada · activa": "Cover · on", "Portada · desactivada": "Cover · off", "Diseño de la portada": "Cover design", "Diseño del índice": "Index design",
    "La portada está desactivada: el curso empieza directamente en la primera diapositiva. Actívala para dar la bienvenida al alumno.": "The cover is off: the course starts directly on the first slide. Turn it on to welcome the learner.",
    "El índice está desactivado: el alumno pasa de la portada al curso sin verlo. Actívalo para que vea las secciones y su avance.": "The index is off: the learner goes from the cover to the course without seeing it. Turn it on so they can see the sections and their progress.",
    "La pantalla final está desactivada: el curso se da por completado al ver la última diapositiva. Actívala para despedir al alumno con un mensaje.": "The end screen is off: the course is marked as completed when the last slide is viewed. Turn it on to say goodbye to the learner with a message.",
    "Pantalla final en «Lienzo libre»: la última diapositiva del curso hace de pantalla final y el curso se da por completado al verla. Esta pantalla no sale en el curso.": "End screen as «Free canvas»: the last slide of the course works as the end screen and the course is marked as completed when it is viewed. This screen is not shown in the course.",
    "Ir a la última diapositiva": "Go to the last slide",
    "Título del curso": "Course title", "Antetítulo (opcional)": "Eyebrow (optional)", "Subtítulo (opcional)": "Subtitle (optional)",
    "Por ejemplo: Prevención de riesgos": "For example: Health and safety", "Por ejemplo: lo básico para cuidarte cada día.": "For example: the basics to look after yourself every day.",
    "La duración del curso solo sale si la escribes en «Curso» › General.": "The course duration only shows if you type it in «Course» › General.",
    "Va siempre la primera. El diseño, los textos y la imagen se cambian en la diapositiva; la duración, en «Curso» › General.": "It always goes first. The design, texts and picture are changed on the slide; the duration, in «Course» › General.",
    "Duración del curso en minutos (opcional)": "Course duration in minutes (optional)",
    "Sale en la portada (por ejemplo, «15 min» o «1 h 30 min»). Si la dejas vacía, no se muestra.": "It shows on the cover (for example, «15 min» or «1 h 30 min»). If you leave it empty, it is not shown.",
    "Escribe solo cifras: un número de minutos del 1 al 600.": "Type digits only: a number of minutes from 1 to 600.",
    "La portada se muestra: el curso empieza con ella.": "The cover is shown: the course starts with it.",
    "Portada desactivada: el curso empieza directamente en la primera diapositiva. Ctrl+Z para deshacer.": "Cover off: the course starts directly on the first slide. Ctrl+Z to undo.",
    "El índice se muestra detrás de la portada.": "The index is shown after the cover.", "Índice desactivado: el alumno no lo ve. Ctrl+Z para deshacer.": "Index off: the learner does not see it. Ctrl+Z to undo.",
    "La pantalla final se muestra al terminar el curso.": "The end screen is shown at the end of the course.",
    "Pantalla final desactivada: el curso se da por completado al ver la última diapositiva. Ctrl+Z para deshacer.": "End screen off: the course is marked as completed when the last slide is viewed. Ctrl+Z to undo.",
    "Cuestionario inicial desactivado. Sus preguntas pasan a ser de repaso y se quedan donde estaban. Ctrl+Z para deshacer.": "Initial quiz off. Its questions become practice questions and stay where they were. Ctrl+Z to undo.",
    "Cuestionario final desactivado: el curso se completa al ver todas las diapositivas. Sus preguntas pasan a ser de repaso. Ctrl+Z para deshacer.": "Final quiz off: the course is completed by viewing all the slides. Its questions become practice questions. Ctrl+Z to undo.",
    "Portada añadida y activada (diseño «A toda imagen»). Elige otro diseño o «Lienzo libre». Ctrl+Z para deshacer.": "Cover added and turned on (design «Full image»). Choose another design or «Free canvas». Ctrl+Z to undo.",
    "Portada en lienzo libre: empiezas con la diapositiva vacía y colocas lo que quieras. Ctrl+Z para deshacer.": "Cover as free canvas: you start with the empty slide and place whatever you like. Ctrl+Z to undo.",
    "Pantalla final en lienzo libre: se ha añadido al final una diapositiva vacía «Pantalla final». El curso se da por completado al verla. Ctrl+Z para deshacer.": "End screen as free canvas: an empty «End screen» slide has been added at the end. The course is marked as completed when it is viewed. Ctrl+Z to undo.",
    "Pantalla final en lienzo libre: se ha añadido al final una diapositiva «Pantalla final» con un texto que puedes cambiar o borrar. El curso se da por completado al verla. Ctrl+Z para deshacer.": "End screen as free canvas: an «End screen» slide with a text you can change or delete has been added at the end. The course is marked as completed when it is viewed. Ctrl+Z to undo.",
    "El índice marca las secciones ya vistas.": "The index marks the sections already seen.", "El índice ya no marca las secciones vistas.": "The index no longer marks the sections seen.",
    "El curso se completa al ver todas las diapositivas y termina aquí. No se puede mover; se desactiva con «Mostrar la pantalla final», arriba.": "The course is completed by viewing all slides and ends here. It cannot be moved; it is turned off with «Show the end screen», above.",
    "Opciones del ejercicio": "Exercise options", "Respuestas correctas": "Correct answers", "Respuesta correcta": "Correct answer", "Imágenes de las respuestas": "Answer pictures",
    "Barajar": "Shuffle", "Mensajes": "Messages", "Imagen de la pregunta": "Question picture", "Más opciones": "More options", "Imágenes de los elementos": "Item pictures",
    "Sencilla": "Simple", "Imagen a la derecha": "Picture on the right", "Imagen a la izquierda": "Picture on the left", "Imagen arriba": "Picture on top", "Añadir imagen": "Add picture",
    "Imagen de la pregunta (con texto alternativo o decorativa)": "Question picture (with alternative text or decorative)",
    "Pantalla final desactivada: el curso se da por completado al ver todas las diapositivas. Ctrl+Z para deshacer.": "End screen off: the course is marked as completed when all the slides have been viewed. Ctrl+Z to undo.",
    "La pantalla final está desactivada: el curso se da por completado al ver todas las diapositivas. Actívala para despedir al alumno con un mensaje.": "The end screen is off: the course is marked as completed when all the slides have been viewed. Turn it on to say goodbye to the learner with a message.",
    "Si la quitas, el curso se da por completado al ver todas las diapositivas": "If you remove it, the course is marked as completed when all the slides have been viewed",
    "Pantalla final en «Lienzo libre»: la última diapositiva del curso hace de pantalla final y el curso se da por completado al ver todas las diapositivas. Esta pantalla no sale en el curso.": "End screen as «Free canvas»: the last slide of the course works as the end screen and the course is marked as completed when all the slides have been viewed. This screen is not shown in the course.",
    "Pantalla final en lienzo libre: se ha añadido al final una diapositiva vacía «Pantalla final». El curso se da por completado al ver todas las diapositivas. Ctrl+Z para deshacer.": "End screen as free canvas: an empty «End screen» slide has been added at the end. The course is marked as completed when all the slides have been viewed. Ctrl+Z to undo.",
    "Pantalla final en lienzo libre: se ha añadido al final una diapositiva «Pantalla final» con un texto que puedes cambiar o borrar. El curso se da por completado al ver todas las diapositivas. Ctrl+Z para deshacer.": "End screen as free canvas: an «End screen» slide with a text you can change or delete has been added at the end. The course is marked as completed when all the slides have been viewed. Ctrl+Z to undo.",
    "Portada": "Cover", "La portada va siempre la primera: no se puede mover.": "The cover always goes first: it cannot be moved.",
    "La portada no se elimina: se quita con «Mostrar la portada», en la barra de arriba.": "The cover is not deleted: you remove it with «Show the cover», in the bar above."
  });
  D.patterns.push(
    [/^Diseño de la portada: «(.+)»\.$/, "Cover design: “$1”."], [/^Diseño del índice: «(.+)»\.$/, "Index design: “$1”."], [/^Diseño de la pantalla final: «(.+)»\.$/, "End screen design: “$1”."],
    [/^Diseño de la portada: «(.+)»\. Tu portada de lienzo libre se queda en el curso como una diapositiva más\. Ctrl\+Z para deshacer\.$/, "Cover design: “$1”. Your free-canvas cover stays in the course as one more slide. Ctrl+Z to undo."],
    [/^Diseño «(.+)»$/, "Design “$1”"],
    [/^Diseño de la pregunta: «([^»]+)»\.$/, "Question design: “$1”."],
    [/^Diseño de la pregunta: «(.+)»\. Elige una imagen con «Cambiar imagen»: sin imagen se ve como «Sencilla»\.$/, "Question design: “$1”. Choose a picture with “Change picture”: without a picture it looks like “Simple”."],
    [/^Vista previa de la portada, diseño «(.+)»$/, "Preview of the cover, design “$1”"], [/^Vista previa de la portada, diseño «(.+)» \(desactivada\)$/, "Preview of the cover, design “$1” (off)"],
    [/^Vista previa de la pantalla final, diseño «(.+)»$/, "Preview of the end screen, design “$1”"], [/^Vista previa de la pantalla final, diseño «(.+)» \(desactivada\)$/, "Preview of the end screen, design “$1” (off)"],
    [/^Vista previa del índice, diseño «(.+)», con lo ya visto marcado$/, "Preview of the index, design “$1”, with what has been seen marked"],
    [/^Vista previa del índice, diseño «(.+)», sin marcar lo ya visto$/, "Preview of the index, design “$1”, without marking what has been seen"],
    [/^El diseño «(.+)» no lleva imagen: si eliges una, se usa en los diseños que sí la llevan\.$/, "The “$1” design has no picture: if you choose one, it is used in the designs that do."],
    [/^Detrás va la duración del curso \((.+)\), que se cambia en «Curso» › General\.$/, "The course duration (%1) goes after it; you change it in «Course» › General."],
    [/^Cuestionario inicial activado: se ha añadido (detrás del índice|detrás de la portada|al principio del curso) con «Tu itinerario»\.$/, "Initial quiz turned on: it has been added $1 with “Your learning path”."],
    [/^Índice activado: va (detrás de la portada|al principio del curso) y se actualiza solo con las secciones\.$/, "Index turned on: it goes $1 and updates itself with the sections."]
  );
  Object.assign(D.exact, {
    "Un solo tema para todo el curso: colores, botones y tarjetas. Se aplica al momento; Ctrl+Z deshace cada cambio.": "One theme for the whole course: colours, buttons and cards. It applies straight away; Ctrl+Z undoes each change.",
    "Esquinas": "Corners", "Opciones avanzadas": "Advanced options", "Color de acento": "Accent colour", "Texto:": "Text:", "Títulos:": "Headings:",
    "Redondeo de los objetos": "Rounding of objects", "Océano": "Ocean", "Bosque": "Forest", "Terracota": "Terracotta", "Grafito": "Graphite",
    "Moderna": "Modern", "Editorial": "Editorial", "Amable": "Friendly", "Rectas": "Square", "Suaves": "Soft", "Redondas": "Round",
    "Liso": "Plain", "Suave": "Soft", "Ilustrado": "Illustrated", "Botón": "Button",
    "Limpia, como en las aplicaciones.": "Clean, like in apps.", "Títulos elegantes con serifa.": "Elegant serif headings.", "Letras suaves y redondeadas.": "Soft, rounded letters.",
    "Para todas las diapositivas con maqueta: un fondo predefinido o una imagen. En cada diapositiva puedes cambiarlo o quitarlo.": "For all slides with a layout: a ready-made background or an image. You can change or remove it on each slide.",
    "Las páginas que vienen de un PDF o de un PowerPoint se ven sobre el fondo del curso, con margen, esquinas redondeadas y sombra. No cambia su contenido ni su texto alternativo.": "Pages that come from a PDF or a PowerPoint are shown on the course background, with a margin, rounded corners and a shadow. Their content and alternative text do not change.",
    "Código de color de 6 cifras, como #1A73C9.": "6-digit colour code, such as #1A73C9.",
    "Márgenes de las diapositivas": "Slide margins", "Márgenes de las diapositivas (deslizador)": "Slide margins (slider)", "Redondeo de los objetos (deslizador)": "Rounding of objects (slider)",
    "Cada diapositiva puede tener los suyos (barra de arriba › «Márgenes», sin nada seleccionado).": "Each slide can have its own (top bar › “Margins”, with nothing selected).",
    "Si una combinación de colores no se lee bien, Lienzoo avisa y propone el tono más cercano que sí se lee.": "If a colour combination is hard to read, Lienzoo warns you and suggests the closest shade that is easy to read.",
    "Las tipografías van incluidas en la herramienta y en el paquete SCORM (licencia SIL Open Font License). No se carga nada de otras webs.": "The fonts are included in the tool and in the SCORM package (SIL Open Font License). Nothing is loaded from other websites.",
    "Color principal (selector)": "Main colour (picker)", "Color de acento (selector)": "Accent colour (picker)", "Texto (selector)": "Text (picker)", "Fondo (selector)": "Background (picker)",
    "Vale para títulos grandes (3:1), pero el texto normal necesita 4,5:1 (WCAG AA).": "It is fine for large headings (3:1), but normal text needs 4.5:1 (WCAG AA).",
    "WCAG AA pide 4,5:1 (3:1 en títulos grandes).": "WCAG AA asks for 4.5:1 (3:1 for large headings).",
    "Barra de opciones": "Options bar",
    "Aquí están las diapositivas del curso, por secciones, con las piezas fijas (portada, índice, cuestionarios y pantalla final) que se activan pulsándolas. Para cambiar una de sitio, arrástrala, usa Alt + flechas o «⋯ Más acciones». Para importar otro archivo, cierra el editor con la X de arriba.": "Here are the slides of the course, by sections, with the fixed items (cover, index, quizzes and end screen) that you turn on by clicking them. To move one, drag it, use Alt + arrows or “⋯ More actions”. To import another file, close the editor with the X at the top.",
    "«+ Añadir diapositiva» abre la ventana de diapositivas: en blanco (con maqueta vacía o lienzo libre) y ya diseñadas por categoría (portadas, texto e imagen, pasos, casos, preguntas, multimedia) con los colores de tu curso. Al lado, «+ Añadir sección».": "“+ Add slide” opens the slides window: blank (empty layout or free canvas) and ready-designed by category (covers, text and image, steps, cases, questions, multimedia) in your course's colours. Next to it, “+ Add section”.",
    "En una diapositiva con maqueta, pulsa «+ Añadir elemento» en una celda vacía y elige qué poner: texto, imagen, vídeo, tarjeta, pregunta, zonas sensibles, infografía… Los textos se escriben directamente en la diapositiva. En el lienzo libre, usa los botones Texto, Imagen, Forma y Vídeo de la barra de arriba.": "On a slide with a layout, press “+ Add element” in an empty cell and choose what to put there: text, image, video, card, question, hotspots, infographic… You type texts directly on the slide. On the free canvas, use the Text, Image, Shape and Video buttons in the top bar.",
    "Sin nada seleccionado, tiene las opciones de la diapositiva (maqueta, fondo y márgenes); con un elemento seleccionado, las suyas. «Editar opciones» abre a la derecha lo que no cabe en la barra; se cierra con «Listo».": "With nothing selected, it has the slide options (layout, background and margins); with an element selected, its own. “Edit options” opens on the right whatever does not fit in the bar; close it with “Done”.",
    "Abre la ventana Exportar: el paquete SCORM para tu LMS o un PDF. Para seguir otro día, pulsa «Descargar» (Ctrl + S). Si te atascas, pulsa «¿Te ayudo?».": "Opens the Export window: the SCORM package for your LMS or a PDF. To carry on another day, press “Download” (Ctrl + S). If you get stuck, press “Can I help?”.",
    "Acento": "Accent", "Un tono claro del color principal (o del de acento en la nota)": "A light tone of the main colour (or of the accent one in the note)", "El color de acento del tema": "The theme's accent colour",
    "Idioma: Español": "Language: Spanish", "Idioma: English": "Language: English", "Elige el idioma": "Choose the language"
  });
  D.patterns.push(
    [/^Hay corchetes sin hueco: revisa que cada hueco tenga \[ y \] y una palabra dentro \(como mucho 20 huecos\)\. Revisa este trozo: «([\s\S]+)»\.$/, "There are brackets without a gap: check that each gap has [ and ] and a word inside (20 gaps at most). Check this part: “%1”."],
    [/^El texto y el fondo tienen poco contraste \((\d+),(\d):1\)\.$/, "The text and the background have low contrast (%1.%2:1)."],
    [/^El texto de los botones no se lee bien sobre el color principal \((\d+),(\d):1\)\.$/, "Button text is hard to read on the main colour (%1.%2:1)."],
    [/^El texto de las tarjetas no se lee bien sobre el color de acento \((\d+),(\d):1\)\.$/, "Card text is hard to read on the accent colour (%1.%2:1)."],
    [/^Propuesta para «(Color principal|Color de acento|Texto|Fondo)»: el tono más cercano que sí se lee, (#[0-9A-F]{6})\.$/, "Suggestion for “$1”: the closest shade that is easy to read, %2."],
    [/^Usar (#[0-9A-F]{6})$/, "Use %1"],
    [/^Usar (#[0-9A-F]{6}) en «(Color principal|Color de acento|Texto|Fondo)»$/, "Use %1 for “$2”"],
    [/^«(Color principal|Color de acento|Texto|Fondo)» cambiado a (#[0-9A-F]{6})\. Ctrl\+Z para deshacer\.$/, "“$1” changed to %2. Ctrl+Z to undo."],
    [/^«(Color principal|Color de acento|Texto|Fondo)»: código de color no válido\. Escribe # y 6 cifras o letras de la A a la F \(por ejemplo #1A73C9\)\. Se mantiene (#[0-9A-F]{6})\.$/, "“$1”: colour code not valid. Type # and 6 digits or letters from A to F (for example #1A73C9). %2 is kept."],
    [/^Combinación «(Lima|Océano|Bosque|Terracota|Grafito)» aplicada\. Ctrl\+Z para deshacer\.$/, "“$1” combination applied. Ctrl+Z to undo."],
    [/^Tipografía «(Moderna|Editorial|Amable)» aplicada\. Ctrl\+Z para deshacer\.$/, "“$1” typography applied. Ctrl+Z to undo."],
    [/^Esquinas «(Rectas|Suaves|Redondas)» \((\d+) px\)\. Ctrl\+Z para deshacer\.$/, "“$1” corners (%2 px). Ctrl+Z to undo."],
    [/^Fondo del curso: (Liso|Suave|Ilustrado|Ondas)\. Ctrl\+Z para deshacer\.$/, "Course background: $1. Ctrl+Z to undo."],
    [/^Fondo del curso: Ilustrado \(puedes cambiarlo debajo\)\. Ctrl\+Z para deshacer\.$/, "Course background: Illustrated (you can change it below). Ctrl+Z to undo."],
    [/^Fondo del curso: Ondas \(puedes cambiarlo debajo\)\. Ctrl\+Z para deshacer\.$/, "Course background: Waves (you can change it below). Ctrl+Z to undo."],
    [/^Fondo del curso: (.+) \(puedes cambiarlo debajo\)\. Ctrl\+Z para deshacer\.$/, "Course background: $1 (you can change it below). Ctrl+Z to undo."]
  );
  Object.assign(D.exact, {
    "Tus tipografías": "Your fonts", "Añadir tipografía": "Add font", "+ Añadir tipografía…": "+ Add font…", "Incluidas en Lienzoo": "Included in Lienzoo",
    "Cada tipografía del tema lleva la etiqueta «Del tema». Si eliges otra, aparece «Volver a la del tema». Al elegir otra tarjeta de «Tipografía», vuelven las suyas.": "Each theme font has the “From the theme” tag. If you choose another one, “Back to the theme font” appears. If you choose another “Font” card, its fonts come back.",
    "Todavía no has añadido ninguna. Puedes subir la de tu marca en .woff2, .woff, .ttf u .otf (hasta 2 MB).": "You have not added any yet. You can upload your brand font as .woff2, .woff, .ttf or .otf (up to 2 MB).",
    "Se guardan en este proyecto. Solo viajan en el SCORM las que estén en uso. Si quitas una que está en uso, los textos vuelven a la tipografía del tema (te lo avisamos antes).": "They are saved in this project. Only the ones in use travel in the SCORM. If you remove one that is in use, the texts go back to the theme font (we warn you first).",
    "Las tipografías incluidas van en la herramienta y en el paquete SCORM (licencia SIL Open Font License). Las tuyas se comprueban en tu navegador y no se suben a ningún sitio. No se carga nada de otras webs.": "The included fonts are in the tool and in the SCORM package (SIL Open Font License). Yours are checked in your browser and are not uploaded anywhere. Nothing is loaded from other websites.",
    "Arrastra aquí el archivo o": "Drag the file here or", ".woff2, .woff, .ttf u .otf · hasta 2 MB": ".woff2, .woff, .ttf or .otf · up to 2 MB",
    "Comprobando el archivo en tu equipo… No se sube a ningún sitio.": "Checking the file on your device… It is not uploaded anywhere.",
    "Es de verdad una tipografía": "It really is a font", "No pesa demasiado": "It is not too big", "No lleva nada raro dentro": "It has nothing odd inside",
    "Otros motivos que verás": "Other reasons you may see",
    "«Pesa 6 MB y el máximo es 2 MB. Prueba con una versión más ligera del archivo (por ejemplo, solo con los caracteres latinos).»": "“It is 6 MB and the maximum is 2 MB. Try a lighter version of the file (for example, with Latin characters only).”", "En los .woff2 el nombre sale del nombre del archivo: cámbialo si no es el que quieres ver en la lista.": "In .woff2 files the name comes from the file name: change it if it is not the one you want to see in the list.",
    "En los archivos .woff2 Lienzoo no puede leer si la tipografía deja incluirla en otros documentos: cuenta lo que confirmes en esta casilla.": "In .woff2 files Lienzoo cannot read whether the font allows being embedded in other documents: what you confirm in this box is what counts.",
    "«Lleva partes que Lienzoo no admite por seguridad. Prueba con otra versión del archivo.»": "“It has parts that Lienzoo does not accept for security reasons. Try another version of the file.”",
    "«Esta tipografía no deja incluirla en otros documentos (lo dice su propio archivo).»": "“This font does not allow being embedded in other documents (its own file says so).”",
    "Nombre en Lienzoo": "Name in Lienzoo", "Confirmo que puedo usar esta tipografía": "I confirm I can use this font", "en cursos y repartirla dentro del paquete SCORM.": "in courses and distribute it inside the SCORM package.",
    "Muchas tipografías de pago no lo permiten. Si es de Google Fonts o tiene licencia SIL Open Font, puedes usarla.": "Many paid fonts do not allow this. If it is from Google Fonts or has the SIL Open Font licence, you can use it.",
    "Lista para usar.": "Ready to use.", "Es una letra fina: en textos pequeños se lee peor. Mejor úsala en los títulos.": "It is a thin typeface: it is harder to read in small text. Better use it for headings.", "Tres pausas que te cambian el día": "Three breaks that change your day", "No podemos añadir otra tipografía.": "We cannot add another font.",
    "Solo admitimos archivos .woff2, .woff, .ttf u .otf.": "We only accept .woff2, .woff, .ttf or .otf files.", "El archivo está vacío.": "The file is empty.",
    "Es una colección con varias tipografías en un solo archivo. Usa el archivo de una sola (.woff2, .woff, .ttf u .otf).": "It is a collection with several fonts in one file. Use the file of a single font (.woff2, .woff, .ttf or .otf).",
    "Lleva partes que Lienzoo no admite por seguridad. Prueba con otra versión del archivo.": "It has parts that Lienzoo does not accept for security reasons. Try another version of the file.",
    "Esta tipografía no deja incluirla en otros documentos (lo dice su propio archivo).": "This font does not allow being embedded in other documents (its own file says so).",
    "Ya la tienes en «Tus tipografías».": "You already have it in “Your fonts”.", "Arrastra un solo archivo cada vez.": "Drag one file at a time.",
    "El archivo está dañado o incompleto: tu navegador no puede leerlo como tipografía.": "The file is damaged or incomplete: your browser cannot read it as a font.",
    "↺ Volver a la del tema (": "↺ Back to the theme font (", "ÁÉÍÓÚ Ññ ¿? ¡! 0123456789": "Aa Bb Cc Éé Ññ ?! 0123456789", "Tipografías añadidas por quien hizo el curso": "Fonts added by the course author", "Se deshace con Ctrl+Z.": "Ctrl+Z undoes it."
  });
  D.patterns.push(
    [/^Del tema «(Moderna|Editorial|Amable)»$/, "From the theme “$1”"],
    [/^(.+) \(del tema\)$/, "%1 (from the theme)"],
    [/^\.(woff2|woff|ttf|otf) · ([\d,]+ [KM]B) · (en uso en los títulos, en el texto y en el lienzo libre|en uso en los títulos y en el lienzo libre|en uso en el texto y en el lienzo libre|en uso en el lienzo libre|en uso en los títulos y en el texto|en uso en los títulos|en uso en el texto|sin usar)$/, ".%1 · %2 · $3"],
    [/^en uso en los títulos y en el texto$/, "used in headings and text"], [/^en uso en los títulos$/, "used in headings"], [/^en uso en el texto$/, "used in text"], [/^sin usar$/, "not used"],
    [/^Quitar la tipografía «(.+)»$/, "Remove the font “%1”"],
    [/^¿Quitar «(.+)»\?$/, "Remove “%1”?"],
    [/^La usan los títulos y el texto del curso\. Si la quitas, vuelven a la tipografía del tema\.$/, "The course headings and text use it. If you remove it, they go back to the theme font."],
    [/^La usan los títulos del curso\. Si la quitas, vuelven a la tipografía del tema\.$/, "The course headings use it. If you remove it, they go back to the theme font."],
    [/^La usa el texto del curso\. Si la quitas, vuelve a la tipografía del tema\.$/, "The course text uses it. If you remove it, it goes back to the theme font."],
    [/^No podemos usar «(.+)»\.$/, "We cannot use “%1”."],
    [/^· (negrita|fina|seminegrita) · ([\d,]+ [KM]B)$/, "· $1 · %2"], [/^· ([\d,]+ [KM]B)$/, "· %1"], [/^negrita$/, "bold"], [/^fina$/, "light"], [/^seminegrita$/, "semibold"],
    [/^Pesa ([\d,]+ [KM]B) y el máximo es 2 MB\. Prueba con una versión más ligera del archivo \(por ejemplo, solo con los caracteres latinos\)\.$/, "It is %1 and the maximum is 2 MB. Try a lighter version of the file (for example, with Latin characters only)."],
    [/^Por dentro no es una tipografía \((parece una imagen con la extensión cambiada|parece un PDF con la extensión cambiada|parece un archivo comprimido con la extensión cambiada|parece una página web o un SVG con la extensión cambiada|no se reconoce como \.woff2, \.woff, \.ttf ni \.otf)\)\. Prueba con el archivo original que te dio quien diseñó la marca\.$/, "Inside, it is not a font ($1). Try the original file you got from whoever designed the brand."],
    [/^parece una imagen con la extensión cambiada$/, "it looks like an image with the extension changed"], [/^parece un PDF con la extensión cambiada$/, "it looks like a PDF with the extension changed"],
    [/^parece un archivo comprimido con la extensión cambiada$/, "it looks like a compressed file with the extension changed"], [/^parece una página web o un SVG con la extensión cambiada$/, "it looks like a web page or an SVG with the extension changed"],
    [/^no se reconoce como \.woff2, \.woff, \.ttf ni \.otf$/, "it is not recognised as .woff2, .woff, .ttf or .otf"],
    [/^Por dentro es una tipografía \.(woff2|woff|ttf|otf), pero el nombre del archivo dice otra cosa\. Usa el archivo original, sin cambiarle la extensión\.$/, "Inside, it is a .%1 font, but the file name says something else. Use the original file, without changing its extension."],
    [/^Ya tienes (\d+) tipografías en este curso, el máximo\. Quita una que no uses para añadir otra\.$/, "You already have %1 fonts in this course, the maximum. Remove one you do not use to add another."],
    [/^(Títulos|Texto): vuelve la tipografía del tema \((.+)\)\. Ctrl\+Z para deshacer\.$/, "$1: the theme font is back (%2). Ctrl+Z to undo."],
    [/^Tipografía «(.+)» quitada; los textos vuelven a la tipografía del tema\. Ctrl\+Z para deshacer\.$/, "Font “%1” removed; the texts go back to the theme font. Ctrl+Z to undo."],
    [/^Tipografía «(.+)» quitada\. Ctrl\+Z para deshacer\.$/, "Font “%1” removed. Ctrl+Z to undo."],
    [/^Tipografía «(.+)» añadida y aplicada a (los títulos|el texto)\. Ctrl\+Z para deshacer\.$/, "Font “%1” added and applied to $2. Ctrl+Z to undo."],
    [/^los títulos$/, "the headings"], [/^el texto$/, "the text"],
    [/^Tipografía «(.+)» añadida\. Ctrl\+Z para deshacer\.$/, "Font “%1” added. Ctrl+Z to undo."],
    [/^1 tipografía del proyecto faltaba, estaba dañada o no se podía usar y se ha quitado \(los textos usan la del tema\)\.$/, "1 project font was missing, damaged or could not be used and has been removed (the texts use the theme font)."],
    [/^(\d+) tipografías del proyecto faltaban, estaban dañadas o no se podían usar y se han quitado \(los textos usan la del tema\)\.$/, "%1 project fonts were missing, damaged or could not be used and have been removed (the texts use the theme font)."]
  );
  Object.assign(D.exact, {
    "Animación": "Animation", "Cómo aparece este elemento al llegar a la diapositiva": "How this element appears when the slide opens", "Animación de este elemento": "Animation of this element",
    "Tipo de entrada": "Entrance type", "Fundido": "Fade", "Deslizar hacia arriba": "Slide up", "Deslizar": "Slide", "Del curso": "Course", "Retraso": "Delay", "Sin retraso": "No delay",
    "0,3 s": "0.3 s", "0,6 s": "0.6 s", "Otro": "Other", "Retraso en segundos, de 0 a 3": "Delay in seconds, from 0 to 3", "De 0 a 3 segundos. Puedes poner decimales, por ejemplo 1,6.": "From 0 to 3 seconds. You can use decimals, for example 1.6.", "Probar": "Try it", "Reproducir": "Play", "Deslizamiento": "Slide", "Vista previa ·": "Preview ·",
    "Entrada de los elementos": "Element entrance", "Transición entre diapositivas": "Transition between slides",
    "Cómo aparecen el texto, las imágenes y los bloques al llegar a una diapositiva con maqueta. Cada elemento puede tener la suya (botón «Animación» de su barra).": "How text, images and blocks appear when a slide with a layout opens. Each element can have its own (the “Animation” button in its bar).",
    "Se mueve una vez al pulsar «Reproducir»; nunca en bucle.": "It moves once when you press “Play”; never in a loop.",
    "Qué pasa al pulsar «Siguiente» o «Anterior».": "What happens when you press “Next” or “Previous”.",
    "Por defecto,": "By default,", ": el curso se ve sin animaciones.": ": the course has no animations.",
    "Quien tenga activado «reducir movimiento»": "Anyone who has “reduce motion” turned on",
    "en su ordenador o móvil no verá ninguna animación: los elementos aparecen ya colocados. Tampoco en el «Modo accesible» del curso ni en la página que se desplaza.": "on their computer or phone will not see any animation: the elements appear already in place. Nor in the course’s “Accessible mode” or in the scrolling page.",
    "Sin animación propia.": "No animation of its own.", "Sin retraso.": "No delay.",
    "Tienes activado «reducir movimiento»: aquí no se reproduce la animación (y quien lo tenga activado tampoco la verá en el curso).": "You have “reduce motion” turned on: the animation is not played here (and anyone who has it on will not see it in the course either).",
    "Este elemento no tiene animación: elige una aquí o ponla para todo el curso en «Curso» › Navegación.": "This element has no animation: choose one here or set one for the whole course in «Course» › Navigation.",
    "Con «Ninguna» los elementos aparecen ya colocados: no hay nada que reproducir.": "With “None” the elements appear already in place: there is nothing to play.",
    "Aquí solo hay transición entre diapositivas: se elige en «Curso» › Navegación": "Here there is only the transition between slides: choose it in «Course» › Navigation",
    "Animación: aquí solo la transición entre diapositivas («Curso» › Navegación)": "Animation: here only the transition between slides («Course» › Navigation)"
  });
  D.patterns.push(
    [/^Si eliges «Ninguna», sigue lo que diga «Curso» › Navegación \(ahora: (Ninguna|Fundido|Deslizar hacia arriba|Zoom)\)\.$/, "If you choose “None”, it follows «Course» › Navigation (now: $1)."],
    [/^Animación: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom|la del curso)$/, "Animation: $1"],
    [/^Animación: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom|la del curso), (\d),(\d) s$/, "Animation: $1, %2.%3 s"],
    [/^Animación: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom|la del curso), (\d s)$/, "Animation: $1, $2"],
    [/^la del curso$/, "the course one"],
    [/^Animación: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom)\.$/, "Animation: $1."],
    [/^Animación: la del curso \((Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom)\)\.$/, "Animation: the course one ($1)."],
    [/^Retraso: (\d),(\d) s\.$/, "Delay: %1.%2 s."],
    [/^Retraso: (\d s)\.$/, "Delay: $1."],
    [/^(Fundido|Deslizar|Hacia arriba|Hacia abajo|Desde la izquierda|Desde la derecha|Zoom|Del curso) · (\d),(\d) s$/, "$1 · %2.%3 s"],
    [/^(Fundido|Deslizar|Hacia arriba|Hacia abajo|Desde la izquierda|Desde la derecha|Zoom|Del curso) · (\d s)$/, "$1 · $2"],
    [/^Probando: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom)\.$/, "Trying: $1."],
    [/^Probando: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom), con (\d),(\d) s de retraso\.$/, "Trying: $1, with a %2.%3 s delay."],
    [/^Probando: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom), con (\d s) de retraso\.$/, "Trying: $1, with a $2 delay."],
    [/^Reproduciendo: (Fundido|Deslizar hacia arriba|Deslizar hacia abajo|Desde la izquierda|Desde la derecha|Zoom)\.$/, "Playing: $1."]
  );
  Object.assign(D.exact, {
    "Normal": "Normal", "Círculo": "Circle", "Con marco": "Framed", "Forma de la imagen": "Image shape", "Estirar": "Stretch", "Encuadre": "Framing",
    "Ajuste, punto de encuadre y zoom": "Fit, focal point and zoom",
    "Tal cual, esquinas rectas": "As it is, square corners", "Tal cual, esquinas rectas.": "As it is, square corners.",
    "Esquinas redondeadas, como el «Redondeo de los objetos» del Diseño": "Rounded corners, like “Object rounding” in Design",
    "Esquinas redondeadas, como el «Redondeo de los objetos» del Diseño.": "Rounded corners, like “Object rounding” in Design.",
    "En un círculo; con el punto de encuadre eliges qué parte se ve": "In a circle; the focal point decides which part is shown",
    "En un círculo; con el punto de encuadre eliges qué parte se ve.": "In a circle; the focal point decides which part is shown.",
    "Borde blanco y sombra suave, como una foto impresa": "White border and soft shadow, like a printed photo",
    "Borde blanco y sombra suave, como una foto impresa.": "White border and soft shadow, like a printed photo.",
    "Ahora tiene la forma que traía del PowerPoint. Elige otra para cambiarla.": "It now has the shape it brought from PowerPoint. Choose another one to change it.",
    "Círculo: la foto llena siempre el círculo, sin deformarse. Con el punto de encuadre eliges qué parte queda dentro.": "Circle: the photo always fills the circle, without being distorted. The focal point decides which part stays inside.",
    "Estirar: la imagen ocupa toda la caja (si cambias su proporción, se deforma).": "Stretch: the image takes up the whole box (if you change its proportions, it is distorted).",
    "Rellenar: la imagen llena la caja y se recorta por el punto de encuadre.": "Fill: the image fills the box and is cropped around the focal point.",
    "Rellenar: la imagen llena su espacio y se recorta por el punto de encuadre.": "Fill: the image fills its space and is cropped around the focal point.",
    "El zoom amplía la imagen desde el punto de encuadre.": "Zoom enlarges the image from the focal point.",
    "Encajar: se ve entera; el punto de encuadre decide hacia dónde se apoya.": "Fit: the whole image is shown; the focal point decides where it rests.",
    "El zoom amplía la imagen desde el punto de encuadre (lo que sobra se recorta en su forma).": "Zoom enlarges the image from the focal point (whatever is left over is cropped by its shape)."
  });
  D.patterns.push([/^Forma: (normal|redondeada|círculo|con marco)\.$/, "Shape: $1."], [/^normal$/, "normal"], [/^redondeada$/, "rounded"], [/^círculo$/, "circle"], [/^con marco$/, "framed"]);
  Object.assign(D.exact, {
    "Con «Estirar» la imagen ocupa toda la caja: el punto de encuadre solo cuenta si subes el zoom.": "With “Stretch” the image fills the whole box: the focal point only matters if you zoom in."
  });
  D.patterns.push([/^Forma: (normal|redondeada|círculo|con marco)\. Ya no tiene la forma que traía del PowerPoint \(Ctrl\+Z para deshacer\)\.$/, "Shape: $1. It no longer has the shape it brought from PowerPoint (Ctrl+Z to undo)."],
    [/^(.+)\. Sustituye la forma que traía del PowerPoint$/, "$1. Replaces the shape it brought from PowerPoint"], [/^(.+)\. Quita la forma que traía del PowerPoint$/, "$1. Removes the shape it brought from PowerPoint"]);
  Object.assign(D.exact, {
    "Pantalla final desactivada: el curso se da por completado al aprobar el cuestionario final. El LMS recibe la nota igual y el alumno ve en las preguntas del cuestionario si ha aprobado y su nota, con «Volver a intentarlo» si le quedan intentos. Ctrl+Z para deshacer.": "End screen off: the course is marked as completed when the final quiz is passed. The LMS still receives the score, and the learner sees in the quiz questions whether they have passed and their score, with «Try again» if they have attempts left. Ctrl+Z to undo.",
    "Pantalla final en lienzo libre: se ha añadido al final una diapositiva «Pantalla final» con un texto que puedes cambiar o borrar. El curso se da por completado al aprobar el cuestionario final. La nota no se enseña (el LMS la recibe igual): el alumno ve en las preguntas del cuestionario si ha aprobado, con «Volver a intentarlo» si le quedan intentos. Ctrl+Z para deshacer.": "End screen as free canvas: an «End screen» slide has been added at the end with a text you can change or delete. The course is marked as completed when the final quiz is passed. The score is not shown (the LMS still receives it): the learner sees in the quiz questions whether they have passed, with «Try again» if they have attempts left. Ctrl+Z to undo.",
    "Si la quitas, el curso se da por completado al aprobar el cuestionario final. El LMS recibe la nota igual": "If you remove it, the course is marked as completed when the final quiz is passed. The LMS still receives the score",
    "Una diapositiva detrás del cuestionario, como el lienzo libre, sin la nota (el LMS la recibe igual)": "A slide after the quiz, like the free canvas, without the score (the LMS still receives it)",
    "Ver como": "View as",
    "Aprobado": "Passed",
    "Suspenso": "Not passed",
    "Solo cambia la vista en el editor": "Only changes the view in the editor",
    "Vista: aprobado.": "View: passed.",
    "Vista: suspenso.": "View: not passed.",
    "La pantalla final está desactivada: el curso se da por completado al aprobar el cuestionario final. El LMS recibe la nota igual y el alumno ve en las preguntas del cuestionario si ha aprobado y su nota, con «Volver a intentarlo» si le quedan intentos. Actívala para enseñar la nota con un diseño.": "The end screen is off: the course is marked as completed when the final quiz is passed. The LMS still receives the score, and the learner sees in the quiz questions whether they have passed and their score, with «Try again» if they have attempts left. Turn it on to show the score with a design.",
    "Pantalla final en «Lienzo libre»: la diapositiva «Pantalla final», detrás de las preguntas del cuestionario, hace de pantalla final. La nota no se enseña (el LMS la recibe igual): el alumno ve en las preguntas del cuestionario si ha aprobado, con «Volver a intentarlo» si le quedan intentos. Esta pantalla de resultado no sale en el curso.": "End screen as «Free canvas»: the «End screen» slide, after the quiz questions, works as the end screen. The score is not shown (the LMS still receives it): the learner sees in the quiz questions whether they have passed, with «Try again» if they have attempts left. This result screen is not shown in the course.",
    "Ir a la diapositiva «Pantalla final»": "Go to the «End screen» slide",
    "La pantalla final en lienzo libre va siempre detrás de las preguntas del cuestionario final: no se puede mover.": "The free-canvas end screen always goes after the final quiz questions: it cannot be moved."
  });
  Object.assign(D.exact, {
    "Diseño de la pantalla final: «Enhorabuena», el nuevo, con el círculo de la nota. Ctrl+Z para deshacer.": "End screen design: «Congratulations», the new one, with the score circle. Ctrl+Z to undo.",
    "Este curso usa la «Enhorabuena» de antes (sin el círculo de la nota ni «Volver a hacer el curso»), para que salga igual que cuando lo hiciste. Pulsa «Enhorabuena» en la barra para usar la nueva.": "This course uses the previous «Congratulations» (without the score circle or «Take the course again»), so it comes out the same as when you made it. Click «Congratulations» in the bar to use the new one."
  });
  D.patterns.push([/^Vista previa de la pantalla final, diseño «(.+)», (aprobado|suspenso) \(nota de ejemplo: (\d+) %\)$/, "Preview of the end screen, design “$1”, $2 (sample score: %3%)"],
    [/^Vista previa de la pantalla final, diseño «(.+)», (aprobado|suspenso) \(nota de ejemplo: (\d+) %\) \(desactivada\)$/, "Preview of the end screen, design “$1”, $2 (sample score: %3%) (off)"], [/^aprobado$/, "passed"], [/^suspenso$/, "not passed"]);
  Object.assign(D.exact, {
    "Sin copia en el navegador: la usa otra pestaña": "No copy in the browser: another tab is using it",
    "Este curso también está abierto en otra pestaña, con cambios sin guardar en tu equipo. Para no mezclar las dos versiones, esta pestaña no guarda copia en el navegador.": "This course is also open in another tab, with changes not saved on your device. So as not to mix the two versions, this tab does not save a copy in the browser.",
    "Otra pestaña tiene abierto": "Another tab has",
    "con cambios sin guardar en tu equipo. Para no borrarlo, esta pestaña no guarda copia en el navegador.": "open, with changes not saved on your device. So as not to delete it, this tab does not save a copy in the browser.",
    "Descarga el proyecto (.lienzoo) y sigue en una sola pestaña.": "Download the project (.lienzoo) and keep working in a single tab.",
    "Este curso no se guardará en el navegador": "This course will not be saved in the browser",
    "El navegador guarda una sola copia y Lienzoo no la reemplaza mientras la otra pestaña siga abierta. Qué hacer: descarga este proyecto (.lienzoo) cuando cambies algo y sigue trabajando en una sola pestaña.": "The browser keeps only one copy, and Lienzoo does not replace it while the other tab is still open. What to do: download this project (.lienzoo) when you change something, and keep working in a single tab.",
    "Esta pestaña ya guarda la copia en el navegador.": "This tab now saves the copy in the browser.",
    "Ahora esta pestaña no guarda copia en el navegador: la usa otra pestaña con cambios sin guardar en tu equipo. Descarga el proyecto para no perder lo que hagas aquí.": "Right now this tab does not save a copy in the browser: another tab with changes not saved on your device is using it. Save a copy so you do not lose what you do here."
  });
  Object.assign(D.exact, {
    "Habituales": "Common"
  });
  D.patterns.push([/^en uso en los títulos, en el texto y en el lienzo libre$/, "used in headings, text and free canvas"], [/^en uso en los títulos y en el lienzo libre$/, "used in headings and free canvas"],
    [/^en uso en el texto y en el lienzo libre$/, "used in text and free canvas"], [/^en uso en el lienzo libre$/, "used in free canvas"],
    [/^La usan los títulos, el texto del curso y textos del lienzo libre\. Si la quitas, vuelven a la tipografía del tema\.$/, "The course headings and text and some free canvas texts use it. If you remove it, they go back to the theme font."],
    [/^La usan los títulos del curso y textos del lienzo libre\. Si la quitas, vuelven a la tipografía del tema\.$/, "The course headings and some free canvas texts use it. If you remove it, they go back to the theme font."],
    [/^La usan el texto del curso y textos del lienzo libre\. Si la quitas, vuelven a la tipografía del tema\.$/, "The course text and some free canvas texts use it. If you remove it, they go back to the theme font."],
    [/^La usan textos del lienzo libre\. Si la quitas, vuelven a la tipografía del texto del tema\.$/, "Some free canvas texts use it. If you remove it, they go back to the theme text font."]);
  Object.assign(D.exact, {
    "Juegos": "Games",
    "Rosco de palabras": "Word wheel",
    "Concurso por niveles": "Quiz show",
    "Una definición por letra: el alumno escribe la palabra.": "One definition per letter: the learner types the word.",
    "Preguntas de fácil a difícil, con puntos y comodines.": "Questions from easy to hard, with points and lifelines.",
    "Juego · rosco de palabras": "Game · word wheel",
    "Juego · concurso por niveles": "Game · quiz show",
    "+ Añadir letra": "+ Add letter",
    "Copiar preguntas del curso": "Copy questions from the course",
    "Pegar lista": "Paste list",
    "Plantilla CSV": "CSV template",
    "Importar CSV": "Import CSV",
    "Letra": "Letter",
    "Definición": "Definition",
    "Respuesta": "Answer",
    "Acciones": "Actions",
    "Empieza por": "Starts with",
    "Contiene": "Contains",
    "Letras del rosco": "Word wheel letters",
    "Otras respuestas válidas": "Other valid answers",
    "separadas por comas": "separated by commas",
    "Pista": "Hint",
    "opcional: si la escribes, el alumno verá el botón «Pista»": "optional: if you write one, the learner will see the «Hint» button",
    "Al corregir no cuentan las mayúsculas ni las tildes, y la ñ vale como n. Las letras van siempre en orden; «Pasar» deja la letra para el final.": "When marking, capitals and accents never count, and ñ counts as n. Letters always go in order; «Skip» leaves the letter for the end.",
    "Sí": "Yes",
    "Nivel": "Level",
    "Dificultad": "Difficulty",
    "Correcta": "Correct",
    "Fácil": "Easy",
    "Media": "Medium",
    "Difícil": "Hard",
    "Puntos seguros": "Secured points",
    "(puntos seguros)": "(secured points)",
    "Respuestas (marca la correcta)": "Answers (mark the correct one)",
    "Sale en el inicio del juego. La letra, los colores y el fondo son los del curso (pestaña Diseño).": "It appears on the game’s start screen. The fonts, colours and background are the course’s own (Design tab).",
    "opcional: sin texto, el comodín no sale en esta pregunta": "optional: without text, the lifeline does not appear in this question",
    "(el comodín «Pista» está apagado en los ajustes)": "(the “Hint” lifeline is off in the settings)",
    "Explicación": "Explanation",
    "se ve tras responder": "shown after answering",
    "Enlace para repasar": "Review link",
    "Ninguno": "None",
    "Sin secciones en el curso: crea secciones para enlazarlas.": "No sections in the course: create sections to link them.",
    "Preguntas del concurso, de la más fácil a la más difícil": "Quiz show questions, from easiest to hardest",
    "«Copiar preguntas del curso» trae copias de preguntas de una respuesta ya hechas: cambiar una no cambia la otra. Ordena las preguntas de la más fácil a la más difícil con ↑ ↓.": "«Copy questions from the course» brings copies of existing one-answer questions: changing one does not change the other. Order the questions from easiest to hardest with ↑ ↓.",
    "Ajustes del juego": "Game settings",
    "Intentos por letra": "Tries per letter",
    "Aceptar una errata": "Accept one typo",
    "En palabras de 6 letras o más: una letra de más, de menos o cambiada. Nunca cuentan mayúsculas ni tildes, y la ñ vale como n.": "In words of 6 letters or more: one letter too many, too few or swapped. Capitals and accents never count, and ñ counts as n.",
    "Niveles": "Levels",
    "Niveles con puntos seguros": "Levels with secured points",
    "Ninguna": "None",
    "Comodines": "Lifelines",
    "Quitar dos": "Remove two",
    "Público (votos simulados)": "Audience vote (simulated)",
    "Al fallar": "On a wrong answer",
    "Sigue jugando": "Keep playing",
    "Se acaba": "Game over",
    "Se puede plantar": "Can walk away",
    "Nota del juego": "Game score",
    "Práctica": "Practice",
    "Cuenta para la nota": "Counts towards the score",
    "Dentro de una respuesta de una decisión, el juego es siempre de práctica.": "Inside a decision answer, the game is always practice.",
    "Acertado si llega al (%)": "Correct if it reaches (%)",
    "Con cuestionario final, el juego cuenta como una pregunta más, acertada si el alumno llega a este %. Sin cuestionario, la nota es aciertos/total. Los puntos nunca van al LMS.": "With a final quiz, the game counts as one more question, correct if the learner reaches this %. Without a quiz, the score is correct/total. Points never go to the LMS.",
    "Con cuestionario final, el juego cuenta como una pregunta más, acertada si el alumno llega a este %. Sin cuestionario, la nota es aciertos/total. Los puntos nunca van al LMS. Si cuenta: siempre «Sigue jugando» y sin «Me planto».": "With a final quiz, the game counts as one more question, correct if the learner reaches this %. Without a quiz, the score is correct/total. Points never go to the LMS. If it counts: always “Keep playing” and no “Walk away”.",
    "Práctica: no envía nada al LMS; cuenta como diapositiva vista.": "Practice: nothing is sent to the LMS; it counts as a viewed slide.",
    "Probar como alumno": "Try it as a learner",
    "Ir a la letra": "Go to the letter",
    "No se puede importar": "Cannot import",
    "No se puede importar.": "Cannot import.",
    "Lista para importar": "Ready to import",
    "Error": "Error",
    "Con aviso": "With a warning",
    "Fila": "Row",
    "Estado": "Status",
    "Filas del archivo y su estado": "Rows of the file and their status",
    "Qué hacer con lo que ya hay": "What to do with what is already there",
    "Añadir a lo que ya hay": "Add to what is already there",
    "Reemplazar todo (las letras)": "Replace everything (the letters)",
    "Reemplazar todo (las preguntas)": "Replace everything (the questions)",
    "Las filas con «!» se importan con el aviso. Se puede deshacer con Ctrl+Z.": "Rows with «!» are imported with the warning. You can undo with Ctrl+Z.",
    "Importar 1 letra": "Import 1 letter",
    "Importar 1 pregunta": "Import 1 question",
    "1 fila tiene errores y no se importará.": "1 row has errors and will not be imported.",
    "Corrígelas en el archivo y vuelve a importarlo, o importa ahora solo la correcta.": "Fix them in the file and import it again, or import only the correct one now.",
    "Revisar": "Check",
    "Letras": "Letters",
    "Preguntas": "Questions",
    "Una línea por letra: «Respuesta: definición». La letra se pone sola. Para elegirla: «B | Brillo | Ajuste de la pantalla». Para «Contiene»: «Z (contiene) | Cabeza | …». Lo que va tras un punto y coma se guarda como otra respuesta válida (Muñeca; muñecas: …). También vale pegar desde Excel.": "One line per letter: «Answer: definition». The letter is set automatically. To choose it: «B | Brightness | Screen setting». For «Contains»: «Z (contains) | Head | …». Anything after a semicolon is saved as another valid answer (Wrist; wrists: …). You can also paste from Excel.",
    "Una línea por pregunta, con las columnas de la plantilla (nivel, dificultad, pregunta, opciones A a D, correcta, explicación y pista), separadas por tabuladores (al copiar de Excel) o por punto y coma.": "One line per question, with the template columns (level, difficulty, question, options A to D, correct, explanation and hint), separated by tabs (when copying from Excel) or by semicolons.",
    "Preguntas de una respuesta": "One-answer questions",
    "Copiar": "Copy",
    "El curso no tiene preguntas de una respuesta con al menos dos opciones con texto.": "The course has no one-answer questions with at least two options with text.",
    "No hay niveles vacíos: se copiarán encima de los últimos niveles. Son copias: cambiar una no cambia la otra.": "There are no empty levels: they will be copied over the last levels. They are copies: changing one does not change the other.",
    "Pregunta sin enunciado": "Question without a prompt",
    "1 pregunta copiada.": "1 question copied.",
    "1 letra importada.": "1 letter imported.",
    "1 pregunta importada.": "1 question imported.",
    "Plantilla CSV descargada.": "CSV template downloaded.",
    "No se ha elegido ningún archivo.": "No file was chosen.",
    "Solo se pueden importar archivos .csv (texto separado por punto y coma).": "Only .csv files can be imported (text separated by semicolons).",
    "No se ha podido leer el archivo.": "The file could not be read.",
    "No es un archivo de texto: guárdalo desde Excel como «CSV UTF-8».": "It is not a text file: save it from Excel as «CSV UTF-8».",
    "No se ha podido leer el texto del archivo.": "The text of the file could not be read.",
    "La primera fila tiene que llevar los nombres de las columnas, como en la plantilla.": "The first row must have the column names, as in the template.",
    "El archivo no tiene filas con datos.": "The file has no rows with data.",
    "Falta la definición (columna «definicion»).": "The definition is missing («definition» column).",
    "Falta la respuesta (columna «respuesta»).": "The answer is missing («answer» column).",
    "Falta la pregunta.": "The question is missing.",
    "Sin explicación: se importa, pero el alumno no verá por qué.": "No explanation: it is imported, but the learner will not see why.",
    "Añade al menos una letra.": "Add at least one letter.",
    "la definición y la respuesta": "the definition and the answer",
    "la definición": "the definition",
    "la respuesta": "the answer",
    "la pregunta y alguna de las 4 respuestas": "the question and one of the 4 answers",
    "la pregunta": "the question",
    "alguna de las 4 respuestas": "one of the 4 answers"
  });
  D.patterns.push(
    [/^Juego «(.+)» añadido en una diapositiva nueva\.$/, "Game “$1” added on a new slide."],
    [/^(\d+) letras? de (\d+) · recomendado entre 8 y 20$/, "%1 of %2 letters · 8 to 20 recommended"],
    [/^(\d+) niveles · (\d+) con pregunta$/, "%1 levels · %2 with a question"],
    [/^Letra de la fila (\d+)$/, "Letter in row %1"],
    [/^Tipo de la letra (.)$/, "Type of letter %1"],
    [/^Definición de la letra (.)$/, "Definition of letter %1"],
    [/^Respuesta de la letra (.)$/, "Answer for letter %1"],
    [/^Más opciones de la letra (.) \(otras respuestas, pista e imagen\)$/, "More options for letter %1 (other answers, hint and image)"],
    [/^Quitar la letra (.)$/, "Remove letter %1"],
    [/^Imagen del nivel (\d+)$/, "Image for level %1"],
    [/^Falta alguna imagen que no venía en el archivo, en la diapositiva (\S+)\. Vuelve a ponerla\.$/, "An image is missing on slide %1: it was not in the file. Add it again."],
    [/^Faltan imágenes que no venían en el archivo\. Diapositivas: (.+)\. Vuelve a ponerlas\.$/, "Images are missing: they were not in the file. Slides: %1. Add them again."],
    [/^Imagen de la letra (.)$/, "Image for letter %1"],
    [/^Letra (.) añadida\.$/, "Letter %1 added."],
    [/^Letra (.) quitada\. Ctrl\+Z para deshacer\.$/, "Letter %1 removed. Ctrl+Z to undo."],
    [/^Dificultad del nivel (\d+)$/, "Difficulty of level %1"],
    [/^Pregunta del nivel (\d+)$/, "Question for level %1"],
    [/^Respuestas y más opciones del nivel (\d+)$/, "Answers and more options for level %1"],
    [/^Subir la pregunta del nivel (\d+)$/, "Move the level %1 question up"],
    [/^Bajar la pregunta del nivel (\d+)$/, "Move the level %1 question down"],
    [/^La ([ABCD]) es la correcta$/, "%1 is the correct one"],
    [/^Respuesta ([ABCD]) del nivel (\d+)$/, "Answer %1 for level %2"],
    [/^Sección (\d+) · (.+)$/, "Section %1 · %2"],
    [/^Pregunta movida al nivel (\d+)\.$/, "Question moved to level %1."],
    [/^(\d+), (\d+) y (\d+)$/, "%1, %2 and %3"],
    [/^¿Pasar a (\d+) niveles\?$/, "Change to %1 levels?"],
    [/^Se quitarán las preguntas de los (\d+) últimos niveles\. Puedes deshacerlo con Ctrl\+Z\.$/, "The questions of the last %1 levels will be removed. You can undo it with Ctrl+Z."],
    [/^Se quitarán la pregunta del último nivel\. Puedes deshacerlo con Ctrl\+Z\.$/, "The question of the last level will be removed. You can undo it with Ctrl+Z."],
    [/^Pasar a (\d+)$/, "Change to %1"],
    [/^Importar «(.+)»$/, "Import “%1”"],
    [/^Importar (\d+) letras$/, "Import %1 letters"],
    [/^Importar (\d+) preguntas$/, "Import %1 questions"],
    [/^(\d+) filas tienen errores y no se importarán\.$/, "%1 rows have errors and will not be imported."],
    [/^Corrígelas en el archivo y vuelve a importarlo, o importa ahora solo las (\d+) correctas\.$/, "Fix them in the file and import it again, or import only the %1 correct ones now."],
    [/^Columnas que no se conocen y se ignoran: (.+)\.$/, "Unknown columns, ignored: %1."],
    [/^Faltan columnas obligatorias: (.+)\. Descarga la plantilla para ver cómo va\.$/, "Required columns are missing: %1. Download the template to see how it works."],
    [/^Hay (\d+) filas: como mucho 27 \(una por letra\)\.$/, "There are %1 rows: 27 at most (one per letter)."],
    [/^Hay (\d+) filas: como mucho 15 \(una por nivel\)\.$/, "There are %1 rows: 15 at most (one per level)."],
    [/^El archivo ocupa (\d+) KB: como mucho 200 KB\.$/, "The file is %1 KB: 200 KB at most."],
    [/^La letra «(.*)» no vale: escribe una sola letra \(A–Z o Ñ\)\.$/, "The letter “%1” is not valid: type a single letter (A–Z or Ñ)."],
    [/^La letra «(.*)» no vale: escribe una sola letra \(A–Z\)\.$/, "The letter “%1” is not valid: type a single letter (A–Z)."],
    [/^La letra (.) ya está en la fila (\d+)\. Cambia la letra o borra una de las dos filas\.$/, "Letter %1 is already in row %2. Change the letter or delete one of the two rows."],
    [/^El tipo «(.*)» no se reconoce: escribe «empieza» o «contiene»\.$/, "The type “%1” is not recognised: write «starts» or «contains»."],
    [/^La letra (.) ya está en el rosco\. Elige «Reemplazar todo» o cambia la letra\.$/, "Letter %1 is already in the word wheel. Choose «Replace everything» or change the letter."],
    [/^«(.+)» no empieza por (.): se importará como «contiene»\.$/, "“%1” does not start with %2: it will be imported as «contains»."],
    [/^«(.+)» no (?:contiene la|empieza por) (.)\. Se importa igual: revísala\.$/, "“%1” does not match the letter %2. It is imported anyway: check it."],
    [/^El nivel «(.*)» no vale: escribe un número del 1 al (\d+)\.$/, "The level “%1” is not valid: type a number from 1 to %2."],
    [/^El nivel (\d+) ya está en la fila (\d+)\. Cada nivel lleva una sola pregunta\.$/, "Level %1 is already in row %2. Each level has one question."],
    [/^La dificultad «(.*)» no se reconoce: escribe facil, media o dificil\.$/, "The difficulty “%1” is not recognised: write easy, medium or hard."],
    [/^Falta la opción ([ABCD])\. Hacen falta las 4 opciones\.$/, "Option %1 is missing. All 4 options are needed."],
    [/^La correcta es «(.*)»: escribe A, B, C o D\.$/, "The correct one is “%1”: write A, B, C or D."],
    [/^(\d+) letras importadas\.$/, "%1 letters imported."],
    [/^(\d+) preguntas importadas\.$/, "%1 questions imported."],
    [/^(\d+) preguntas copiadas\.$/, "%1 questions copied."],
    [/^Se copian en los niveles vacíos \((\d+) libres\), en orden\. Son copias: cambiar una no cambia la otra\. Si una pregunta tiene menos de 4 opciones, completa las que falten; si tiene más, se quedan la correcta y las 3 primeras\.$/, "They are copied into the empty levels (%1 free), in order. They are copies: changing one does not change the other. If a question has fewer than 4 options, fill in the missing ones; if it has more, the correct one and the first 3 are kept."],
    [/^A la letra (.) le falta (la definición|la respuesta|la definición y la respuesta)\.$/, "Letter %1 is missing $2."],
    [/^Al nivel (\d+) le falta (la pregunta|alguna de las 4 respuestas|la pregunta y alguna de las 4 respuestas)\.$/, "Level %1 is missing $2."],
    [/^Revisa la letra (.):$/, "Check letter %1:"],
    [/^la respuesta «(.+)» no empieza por (.)\. ¿Querías «Contiene»\?$/, "the answer “%1” does not start with %2. Did you mean «Contains»?"],
    [/^la respuesta «(.+)» no contiene la (.)\.$/, "the answer “%1” does not contain %2."],
    [/^Descripción de la imagen \(del CSV\): «(.+)»\. Se usará como texto alternativo al elegir la imagen\.$/, "Image description (from the CSV): “%1”. It will be used as alt text when you choose the image."]
  );
  Object.assign(D.exact, {
    "Ningún nivel tiene el texto de la pista: el comodín no saldrá. Escríbelo en «▾» de cada nivel.": "No level has the hint text: the lifeline will not appear. Write it in each level’s “▾”.",
    "1 nivel no tiene el texto de la pista: en él no sale este comodín.": "1 level has no hint text: this lifeline does not appear in it."
  });
  Object.assign(D.exact, {
    "(vacía)": "(empty)",
    "Importar «lista pegada»": "Import “pasted list”",
    "Lista para importar:": "Ready to import:",
    "Error:": "Error:",
    "Con aviso:": "With a warning:"
  });
  D.patterns.push([/^(\d+) niveles no tienen el texto de la pista: en ellos no sale este comodín\.$/, "%1 levels have no hint text: this lifeline does not appear in them."]);
  D.patterns.push(
    [/^Ya es la primera pregunta del cuestionario inicial\. Para sacarla, usa «Mover a…»\.$/, "It is already the first question of the initial quiz. To take it out, use «Move to…»."],
    [/^Ya es la última pregunta del cuestionario inicial\. Para sacarla, usa «Mover a…»\.$/, "It is already the last question of the initial quiz. To take it out, use «Move to…»."],
    [/^Ya es la primera pregunta del cuestionario final\. Para sacarla, usa «Mover a…»\.$/, "It is already the first question of the final quiz. To take it out, use «Move to…»."],
    [/^Ya es la última pregunta del cuestionario final\. Para sacarla, usa «Mover a…»\.$/, "It is already the last question of the final quiz. To take it out, use «Move to…»."],
    [/^Ya es la primera diapositiva de la respuesta ([A-Z]): sube y baja solo dentro de su rama\. Para sacarla o llevarla a otra rama, usa «Mover a…» \(«Mover a la rama…» o «Sacar de la respuesta»\)\.$/, "It is already the first slide of answer %1: it moves up and down only within its branch. To take it out or move it to another branch, use «Move to…» («Move to the branch…» or «Take out of the answer»)."],
    [/^Ya es la última diapositiva de la respuesta ([A-Z]): sube y baja solo dentro de su rama\. Para sacarla o llevarla a otra rama, usa «Mover a…» \(«Mover a la rama…» o «Sacar de la respuesta»\)\.$/, "It is already the last slide of answer %1: it moves up and down only within its branch. To take it out or move it to another branch, use «Move to…» («Move to the branch…» or «Take out of the answer»)."],
    [/^«(.+)» \(fija\)$/, "«$1» (fixed)"]);
  Object.assign(D.exact, {
    "Botones del curso en portugués (Brasil).": "Course buttons in Portuguese (Brazil).",
    "Botones del curso en francés.": "Course buttons in French.",
    "portugués (Brasil)": "Portuguese (Brazil)",
    "portugués": "Portuguese",
    "francés": "French",
    "Brasil": "Brazil",
    "Escríbela en portugués (Brasil), el idioma del curso: el banco no tiene descripciones en ese idioma.": "Write it in Portuguese (Brazil), the course language: the library has no descriptions in that language.",
    "Escríbela en francés, el idioma del curso: el banco no tiene descripciones en ese idioma.": "Write it in French, the course language: the library has no descriptions in that language.",
    "Escrita automáticamente en portugués (Brasil), el idioma del curso. Revísala y cámbiala si hace falta.": "Written automatically in Portuguese (Brazil), the course language. Check it and change it if needed.",
    "Escrita automáticamente en francés, el idioma del curso. Revísala y cámbiala si hace falta.": "Written automatically in French, the course language. Check it and change it if needed.",
    "¿Cambiar también los botones del curso a francés?": "Also change the course buttons to French?",
    "Sí, en francés": "Yes, in French"
  });
  Object.assign(D.exact, {
    "Traducción": "Translation", "Editando en": "Editing in", "Descargar textos": "Download texts", "Pegar o subir traducción": "Paste or upload translation",
    "Idiomas del curso": "Course languages", "Idioma original": "Original language", "+ Añadir idioma": "+ Add language",
    "listo": "done", "revisar": "check", "Revisar: cambió el original": "Review: the original changed",
    "Traducir": "Translate", "Textos para la IA": "Texts for the AI", "Glosario": "Glossary", "Quitar idioma": "Remove language",
    "¿Quitar": "Remove", ") para que puedas recuperarlos con «Pegar o subir traducción».": ") so you can get them back with «Paste or upload translation».",
    "quitado · copia descargada": "removed · copy downloaded", "Original: «": "Original: «", "Dejar como el original": "Keep as the original",
    "La estructura se cambia en": "The structure is changed in", "y vale para todos los idiomas.": "and applies to all languages.", "Ir a": "Go to",
    "Imagen propia de": "Own image for", "Vídeo propio de": "Own video for", "Audio propio de": "Own audio for", "Archivo propio de": "Own file for",
    "Volver a la del original": "Back to the original", "Volver al del original": "Back to the original",
    "Más opciones de la imagen": "More options for the image", "Más opciones del vídeo": "More options for the video", "Más opciones del audio": "More options for the audio", "Más opciones del archivo": "More options for the file",
    "Escribe aquí la traducción…": "Write the translation here…",
    "Queda como el original.": "Kept as the original.", "Vuelve a ser la del original.": "It is the original one again."
  });
  D.patterns.push(
    [/^(Español|English|Português \(Brasil\)|Français) \(original\)$/, "%1 (original)"],
    [/^(Español|English|Português \(Brasil\)|Français) · faltan (\d+)$/, "%1 · %2 missing"], [/^(Español|English|Português \(Brasil\)|Français) · falta 1$/, "%1 · 1 missing"],
    [/^(Español|English|Português \(Brasil\)|Français) · listo$/, "%1 · done"], [/^(Español|English|Português \(Brasil\)|Français) · revisar$/, "%1 · check"],
    [/^Faltan (\d+)$/, "%1 missing"], [/^Falta 1$/, "1 missing"], [/^faltan (\d+)$/, "%1 missing"], [/^falta 1$/, "1 missing"],
    [/^Opciones de (Español|English|Português \(Brasil\)|Français)$/, "Options for %1"],
    [/^Se borran sus (\d+) textos traducidos y su glosario\. Antes se descarga una copia \($/, "Its %1 translated texts and its glossary are deleted. A copy is downloaded first ("],
    [/^Se borra su texto traducido y su glosario\. Antes se descarga una copia \($/, "Its translated text and its glossary are deleted. A copy is downloaded first ("],
    [/^Usar otra solo en (English|Español|Português|Français)…$/, "Use another one only in %1…"], [/^Usar otro solo en (English|Español|Português|Français)…$/, "Use another one only in %1…"],
    [/^Editando en (Español|English|Português \(Brasil\)|Français)\.$/, "Editing in %1."], [/^Editando en (Español|English|Português \(Brasil\)|Français) \(original\)\.$/, "Editing in %1 (original)."],
    [/^(Español|English|Português \(Brasil\)|Français) añadido\. Editando en (Español|English|Português \(Brasil\)|Français)\.$/, "%1 added. Editing in %2."],
    [/^(Español|English|Português \(Brasil\)|Français) recuperado\.$/, "%1 restored."],
    [/^En (English|Español|Português|Français) solo se puede usar otro del mismo tipo que el del original\.$/, "In %1 you can only use another one of the same type as the original."]
  );
  Object.assign(D.exact, {
    "Descargar SCORM": "Download SCORM", "Cada idioma es un SCORM aparte. Súbelos a tu LMS como cursos distintos.": "Each language is a separate SCORM. Upload them to your LMS as separate courses.",
    "(original)": "(original)", "Falta 1 texto": "1 text missing",
    "El PDF sale en el idioma original.": "The PDF comes out in the original language.",
    "Un .zip con un SCORM por idioma dentro. Descomprímelo antes de subirlo.": "One .zip with one SCORM per language inside. Unzip it before uploading."
  });
  D.patterns.push(
    [/^Descargar (Español|English|Português \(Brasil\)|Français)$/, "Download %1"],
    [/^Descargar (Español|English|Português \(Brasil\)|Français): faltan (\d+) textos$/, "Download %1: %2 texts missing"],
    [/^Descargar (Español|English|Português \(Brasil\)|Français): falta 1 texto$/, "Download %1: 1 text missing"],
    [/^Faltan (\d+) textos$/, "%1 texts missing"], [/^Quitar (English|Português \(Brasil\)|Français|Español)$/, "Remove %1"],
    [/^Descargar todos \((\d+)\)$/, "Download all (%1)"], [/^Se ha descargado «([^«»]+)»\.$/, "Downloaded “%1”."],
    [/^1 texto por revisar$/, "1 text to check"], [/^(\d+) textos por revisar$/, "%1 texts to check"], [/^1 medio por revisar$/, "1 media item to check"], [/^(\d+) medios por revisar$/, "%1 media items to check"],
    [/^([Ff]altan \d+ textos|[Ff]alta 1 texto) · (.+)$/, "$1 · $2"], [/^Descargar (Español|English|Português \(Brasil\)|Français): (.+ por revisar)$/, "Download %1: $2"],
    [/^faltan (\d+) textos$/, "%1 texts missing"]
  );
  D.frags.push([", faltan ", ", missing "], [", falta ", ", missing "], [", listo", ", done"], [", revisar: cambió el original", ", review: the original changed"]);
  Object.assign(D.exact, {
    "escríbenos": "write to us", "Pegar o subir traducción ·": "Paste or upload translation ·", "Glosario para la IA ·": "Glossary for the AI ·",
    "Pega aquí lo que te devolvió la IA": "Paste here what the AI gave you back", "o": "or", "Subir el archivo traducido": "Upload the translated file",
    "Comprobando…": "Checking…", "1 texto listo.": "1 text ready.",
    "Lo que ya habías traducido tú se queda como estaba.": "Anything you had already translated stays as it was.",
    "Sustituyen a los que estaban en «Revisar»; lo que ya estaba «Listo» se queda como estaba.": "They replace the ones marked “Check”; anything already “Done” stays as it was.",
    "1 texto quedará en «Revisar»:": "1 text will stay in “Check”:", "cambiaste el original después de descargarlos.": "you changed the original after downloading the texts.",
    "Falta 1 texto: la respuesta llegó cortada.": "1 text missing: the reply was cut off.",
    "Escribe a la IA «continúa» y pega aquí el resto.": "Write “continue” to the AI and paste the rest here.",
    "Copiar «continúa»": "Copy “continue”", "Copiado: «continue».": "Copied: “continue”.", "Copiado: «continúa».": "Copied: “continue”.",
    "Falta 1 texto.": "1 text missing.",
    "La IA no los ha devuelto: quedan como estaban.": "The AI did not return them: they stay as they were.",
    "La IA no lo ha devuelto: queda como estaba.": "The AI did not return it: it stays as it was.",
    "El archivo no los trae traducidos: quedan como estaban.": "The file doesn’t have them translated: they stay as they were.",
    "El archivo no lo trae traducido: queda como estaba.": "The file doesn’t have it translated: it stays as it was.",
    "No hay textos nuevos que aplicar.": "There are no new texts to apply.", "1 texto no se ha podido usar": "1 text could not be used",
    "Quedan como «Falta».": "They stay as “Missing”.", "Siguen en «Revisar», con la traducción anterior.": "They stay in “Check”, with the previous translation.",
    "Quedan como estaban: «Falta», o «Revisar» con la traducción anterior.": "They stay as they were: “Missing”, or “Check” with the previous translation.",
    "No es un texto de este curso.": "Not a text from this course.", "No es texto.": "Not text.", "Viene vacío.": "It is empty.",
    "Lleva caracteres no permitidos.": "It has characters that are not allowed.", "Trae HTML que no estaba en el original.": "It has HTML that was not in the original.",
    "Trae un enlace que no estaba en el original.": "It has a link that was not in the original.", "Cambió o quitó una {variable}.": "A {variable} was changed or removed.",
    "Cambió las marcas de formato [1]…[/1].": "The formatting marks [1]…[/1] were changed.", "Cambió los párrafos o la lista.": "The paragraphs or the list were changed.",
    "Cambió los [huecos] del ejercicio.": "The [blanks] of the exercise were changed.", "Es demasiado largo para ese campo.": "It is too long for that field.",
    "Estos textos no son de este curso.": "These texts are not from this course.", "Ningún código coincide.": "No code matches.",
    "Descargar los textos de este curso": "Download this course’s texts", "Esta traducción es a otro idioma": "This translation is into another language",
    "y estás en": "and you are working in", "Aplicarla en": "Apply it to", "No se puede leer.": "It can’t be read.",
    "Parece cortado o con otro formato. Si la IA se quedó a medias, escríbele «continúa» y pega aquí lo que falte.": "It looks cut off or in another format. If the AI stopped halfway, write “continue” to it and paste here what is missing.",
    "Aplicar 1 texto": "Apply 1 text", "Glosario para la IA": "Glossary for the AI", "Términos": "Terms", "Guardar": "Save",
    "Uno por línea: original = traducción. Va dentro de los textos que descargas para la IA.": "One per line: original = translation. It goes inside the texts you download for the AI.",
    "evaluación = avaliação": "assessment = avaliação", "1 término guardado.": "1 term saved.",
    "Glosario para la IA · Exportar textos (.json o XLIFF para agencias)": "Glossary for the AI · Export texts (.json or XLIFF for agencies)"
  });
  D.patterns.push(
    [/^(\d+) textos listos\.$/, "%1 texts ready."], [/^(\d+) textos quedarán en «Revisar»:$/, "%1 texts will stay in “Check”:"],
    [/^Faltan (\d+) textos: la respuesta llegó cortada\.$/, "%1 texts missing: the reply was cut off."], [/^Faltan (\d+) textos\.$/, "%1 texts missing."],
    [/^(\d+) textos no se han podido usar$/, "%1 texts could not be used"], [/^Diapositiva (\d+)$/, "Slide %1"],
    [/^Esta traducción es al (español|inglés|portugués \(Brasil\)|francés)$/, "This translation is into $1"],
    [/^Aplicar (\d+) textos$/, "Apply %1 texts"],
    [/^1 texto aplicado en (Español|English|Português \(Brasil\)|Français)\.$/, "1 text applied in %1."], [/^(\d+) textos aplicados en (Español|English|Português \(Brasil\)|Français)\.$/, "%1 texts applied in %2."],
    [/^No hay textos pendientes en (Español|English|Português \(Brasil\)|Français)\.$/, "There are no pending texts in %1."],
    [/^(\d+) términos guardados\.$/, "%1 terms saved."],
    [/^Glosario para la IA de (Español|English|Português \(Brasil\)|Français)$/, "Glossary for the AI for %1"],
    [/^Exportar textos de (Español|English|Português \(Brasil\)|Français) en \.json$/, "Export %1 texts as .json"],
    [/^Exportar textos de (Español|English|Português \(Brasil\)|Français) en XLIFF$/, "Export %1 texts as XLIFF"],
    [/^Importar traducción de (Español|English|Português \(Brasil\)|Français) \(\.json o XLIFF\)$/, "Import %1 translation (.json or XLIFF)"]
  );
  Object.assign(D.exact, {
    "1 texto ha vuelto sin traducir:": "1 text came back untranslated:", "queda en «Revisar».": "it stays in “Check”.", "quedan en «Revisar».": "they stay in “Check”.",
    "El rosco: 1 respuesta no cumple su letra:": "Word wheel: 1 answer does not match its letter:",
    "Describe la nueva imagen.": "Describe the new image.", "(sin traducir)": "(not translated)",
    "Cambiar solo en": "Change only in", "Elegir imagen · solo": "Choose image · only in",
    "El original es en el que escribes. Cada idioma lleva los botones del curso en ese idioma.": "The original is the language you write in. Each language has the course buttons in that language.",
    "Añadir idioma": "Add language",
    "Cada idioma es un SCORM aparte. Súbelos a tu LMS como cursos distintos o, si tu LMS lo permite, como idiomas del mismo curso.": "Each language is a separate SCORM. Upload them to your LMS as separate courses or, if your LMS allows it, as languages of the same course."
  });
  D.patterns.push(
    [/^(\d+) textos han vuelto sin traducir:$/, "%1 texts came back untranslated:"],
    [/^El rosco: (\d+) respuestas no cumplen su letra:$/, "Word wheel: %1 answers do not match their letter:"],
    [/^([A-ZÑ](?:, [A-ZÑ])*)\. Queda en «Revisar»\.$/, "%1. It stays in “Check”."], [/^([A-ZÑ](?:, [A-ZÑ])*)\. Quedan en «Revisar»\.$/, "%1. They stay in “Check”."],
    [/^(Español|English|Português \(Brasil\)|Français) · (\d+) por revisar$/, "%1 · %2 to check"], [/^(Español|English|Português \(Brasil\)|Français) · (\d+) por revisar · faltan (\d+)$/, "%1 · %2 to check · %3 missing"], [/^(Español|English|Português \(Brasil\)|Français) · (\d+) por revisar · falta 1$/, "%1 · %2 to check · 1 missing"]
  );
  D.frags.push([" idiomas: un SCORM por cada uno.", " languages: one SCORM for each."]);
  Object.assign(D.exact, {
    "Revisar: comprueba la traducción": "Check: review the translation", "Antes:": "Before:", "Ahora:": "Now:",
    "Sigue valiendo": "Still valid", "o cambia la traducción aquí abajo": "or change the translation below",
    "Sigue valiendo: queda como «Listo».": "Still valid: marked as “Done”.", "Siguiente pendiente": "Next pending",
    "¿Cambiar el idioma original a": "Change the original language to", "Cambiar a": "Change to",
    "Los textos del curso no se traducen solos: tendrás que escribirlos en": "The course texts are not translated by themselves: you will have to write them in",
    ". Las traducciones que ya tienes se conservan, pero las que dependan de textos que cambies pasarán a «Revisar».": ". The translations you already have are kept, but those that depend on texts you change will go to “Check”."
  });
  D.patterns.push(
    [/^Faltan (\d+) · Revisar (\d+)$/, "%1 missing · Check %2"], [/^Falta 1 · Revisar (\d+)$/, "1 missing · Check %1"], [/^Revisar (\d+)$/, "Check %1"],
    [/^Idioma original: (Español|English|Português \(Brasil\)|Français)\.$/, "Original language: %1."]
  );
  Object.assign(D.exact, {
    "Guardar copia": "Save a copy",
    "⤓ Guardar copia": "⤓ Save a copy",
    "⤓ Guardar copia ahora": "⤓ Save a copy now",
    "Previsualizar": "Preview",
    "Hay cambios sin guardar": "There are unsaved changes",
    "Guardar copia (hay cambios sin guardar)": "Save a copy (there are unsaved changes)",
    "Guarda una copia del proyecto (.lienzoo) en tu equipo para seguir otro día": "Save a copy of the project (.lienzoo) on your device to continue another day",
    "Para seguir otro día, usa «Guardar copia»: el curso solo se guarda en este navegador.": "To continue another day, use «Save a copy»: the course is only saved in this browser.",
    "Sí. «Guardar copia» guarda un archivo .lienzoo en tu ordenador, y lo vuelves a abrir con «abre un proyecto». Mientras trabajas queda además una copia provisional en este navegador, por si lo cierras sin descargar. Los proyectos guardados con versiones anteriores también se abren.": "Yes. «Save a copy» saves a .lienzoo file on your computer, and you open it again with «open a project». While you work there is also a temporary copy in this browser, in case you close it without saving. Projects saved with earlier versions open too.",
    "Abre la ventana Exportar: el paquete SCORM para tu LMS o un PDF. Para seguir otro día, pulsa «Guardar copia» (Ctrl + S). Si te atascas, pulsa «¿Te ayudo?».": "Opens the Export window: the SCORM package for your LMS or a PDF. To carry on another day, press «Save a copy» (Ctrl + S). If you get stuck, press «Can I help?».",
    "Tienes una copia sin guardar en tu equipo de": "You have an unsaved copy of",
    "Guarda una copia para no perderlos.": "Save a copy so you do not lose them.",
    "Guarda una copia para no perder el vídeo.": "Save a copy so you do not lose the video.",
    "Los vídeos son demasiado grandes para guardarlo en el navegador. Se ha guardado todo lo demás.": "The videos are too large to save in the browser. Everything else has been saved.",
    "Ahora esta pestaña no guarda copia en el navegador: la usa otra pestaña con cambios sin guardar. Guarda una copia para no perder lo que hagas aquí.": "Right now this tab does not save a copy in the browser: another tab with unsaved changes is using it. Save a copy so you do not lose what you do here.",
    "Has exportado el SCORM, pero no has guardado una copia del proyecto.": "You have exported the SCORM, but you have not saved a copy of the project.",
    "Vas a cerrar con cambios sin guardar copia.": "You are about to close without saving a copy of your changes.",
    "Llevas un rato sin guardar una copia del proyecto.": "You have not saved a copy of the project for a while.",
    "Guarda una copia (.lienzoo) y sigue en una sola pestaña.": "Save a copy (.lienzoo) and keep working in a single tab.",
    "Este curso ya está abierto en otra pestaña": "This course is already open in another tab",
    "Si lo cambias en las dos, una versión pisará a la otra. Sigue en una sola pestaña.": "If you change it in both, one version will overwrite the other. Keep working in a single tab.",
    ".zip para tu plataforma": ".zip for your platform",
    "En la plataforma:": "On the platform:",
    "1 aviso": "1 warning",
    "se puede exportar igual": "you can still export",
    "Ir": "Go",
    "Sin descripción": "No description",
    "Imagen sin descripción": "Image without a description",
    "Vídeo sin transcripción": "Video without a transcript",
    "Contenido de ejemplo": "Sample content",
    "Pesa más de 100 MB: algunas plataformas no lo admiten": "It is over 100 MB: some platforms do not accept it",
    "Texto que no cabe en el PDF": "Text that does not fit in the PDF",
    "Preparando el paquete…": "Preparing the package…",
    "Preparando el PDF…": "Preparing the PDF…",
    "Paquete descargado": "Package downloaded",
    "Exportación cancelada.": "Export cancelled.",
    "Marcar como correcta": "Mark as correct",
    "Si acierta": "If correct",
    "Si falla": "If wrong",
    "Una definición por letra.": "One definition per letter.",
    "Preguntas que suben de nivel.": "Questions that get harder level by level.",
    "juego · pasapalabra · rosco": "game · word wheel · letters",
    "juego · quiz · gamificación": "game · quiz · gamification",
    "test · quiz · examen": "test · quiz · exam",
    "rellenar · completar · palabras": "fill in · complete · words",
    "secuencia · orden": "sequence · order",
    "parejas · unir": "pairs · connect",
    "Pregunta en la celda": "Question in the cell",
    "Maquetas con más celdas": "Layouts with more cells",
    "Esta maqueta está llena. Para añadir un elemento, cámbiala por una con más celdas (lo que ya hay se queda):": "This layout is full. To add an element, change it to one with more cells (what is already there stays):",
    "Esta maqueta está llena y no hay otra con más celdas. Añade una diapositiva nueva o quita un elemento.": "This layout is full and there is no other with more cells. Add a new slide or remove an element.",
    "La maqueta está llena: elige arriba una maqueta con más celdas.": "The layout is full: choose a layout with more cells above.",
    "Esa celda ya no está libre.": "That cell is no longer available.",
    "Recortar para llenar la celda": "Crop to fill the cell",
    "px: en esta celda puede verse borrosa. Para que se vea nítida, usa una de al menos": "px: in this cell it may look blurry. To make it sharp, use one at least",
    "Elegir un diseño": "Choose a design",
    "Todas las tarjetas de una fila usan el mismo espacio para la imagen, así quedan alineadas. Las tarjetas se pegan entre sí y con el borde de la diapositiva, formando un bloque a sangre.": "All the cards in a row use the same space for the image, so they line up. The cards touch each other and the edge of the slide, forming a full-bleed block.",
    "Cambiar el audio": "Change the audio",
    "Cambiar el archivo": "Change the file",
    "Partes del diseño": "Design sections",
    "Formas": "Shapes",
    "Personalizado": "Custom",
    "· partiste de": "· based on",
    "Volver a": "Back to",
    "Por defecto": "Default",
    "DM Serif Display y Manrope.": "DM Serif Display and Manrope.",
    "Tus colores": "Your colours",
    "Botones, enlaces y etiquetas": "Buttons, links and labels",
    "Tarjetas y detalles": "Cards and details",
    "Títulos y párrafos": "Headings and paragraphs",
    "# y 6 cifras o letras de la A a la F, como #1A73C9": "# and 6 digits or letters from A to F, like #1A73C9",
    "Todo se lee bien.": "Everything is easy to read.",
    "Muestra": "Sample",
    "Poco contraste:": "Low contrast:",
    "cuesta leer el texto sobre el fondo": "the text on the background is hard to read",
    "cuesta leer el texto de los botones": "the button text is hard to read",
    "cuesta leer el texto de las tarjetas": "the card text is hard to read",
    "cuesta leer el texto sobre el fondo (en títulos se lee; en párrafos, no)": "the text on the background is hard to read (fine in headings, not in paragraphs)",
    "cuesta leer el texto de los botones (en títulos se lee; en párrafos, no)": "the button text is hard to read (fine in headings, not in paragraphs)",
    "cuesta leer el texto de las tarjetas (en títulos se lee; en párrafos, no)": "the card text is hard to read (fine in headings, not in paragraphs)",
    "Usar un tono que se lee": "Use a readable shade",
    "(hay un aviso de contraste)": "(there is a contrast warning)",
    "Estilo de letra": "Font style",
    "· tipografías elegidas a mano": "· fonts chosen by hand",
    "Elegir cada tipografía": "Choose each font",
    "Ninguna todavía.": "None yet.",
    "Tipo de fondo": "Background type",
    "Otro color": "Another colour",
    "Código": "Code",
    "Redondeo exacto (px)": "Exact rounding (px)",
    "Cada diapositiva puede tener los suyos (barra de arriba › «Márgenes»)": "Each slide can have its own (top bar › «Margins»)",
    "Páginas importadas (PDF o PowerPoint)": "Imported pages (PDF or PowerPoint)",
    "Se ven sobre el fondo del curso, con margen, esquinas redondeadas y sombra. No cambia su contenido ni su texto alternativo.": "They are shown on the course background, with a margin, rounded corners and a shadow. Their content and alternative text do not change.",
    "Enmarcarlas": "Frame them",
    "Restablecer el diseño por defecto": "Reset to the default design",
    "Conserva el dibujo o la imagen de fondo y tus tipografías.": "Keeps the background illustration or image and your fonts.",
    "Así queda": "How it looks",
    "Diapositiva de muestra con el diseño elegido": "Sample slide with the chosen design",
    "Módulo 1": "Module 1",
    "Bienvenida al curso": "Welcome to the course",
    "Así se ve tu diapositiva con el diseño que eliges.": "This is how your slide looks with the design you choose.",
    "Diseño restablecido": "Design reset",
    "Partes de la configuración": "Settings sections",
    "Curso accesible": "Accessible course",
    "Pide describir imágenes, vídeos y páginas y avisa al exportar": "Asks you to describe images, videos and pages, and warns you when exporting",
    "Modo accesible": "Accessible mode",
    "No ofrecer": "Do not offer",
    "Botón en el curso": "Button in the course",
    "Botón y preguntar al empezar": "Button, and ask at the start",
    "Siempre accesible": "Always accessible",
    "Este archivo es de otra copia del curso.": "This file is from another copy of the course.",
    "Comprueba que es la traducción de este curso antes de aplicarla.": "Check that it is the translation of this course before applying it.",
    "el archivo no dice de qué original sale.": "the file does not say which original it comes from.",
    "el archivo no dice de qué original salen.": "the file does not say which originals they come from.",
    "Qué es SCORM": "What is SCORM",
    "Pregunta añadida.": "Question added.",
    "respuesta a": "answer A",
    "respuesta b": "answer B",
    "respuesta c": "answer C",
    "respuesta d": "answer D",
    "respuesta e": "answer E",
    "respuesta f": "answer F",
    "Texto de ejemplo": "Sample text",
    "Fotos de ejemplo": "Sample photos",
    "Enlaces de ejemplo (sin dirección)": "Sample links (no address)",
    "Texto y fotos de ejemplo": "Sample text and photos",
    "Texto y enlaces de ejemplo (sin dirección)": "Sample text and links (no address)",
    "Fotos y enlaces de ejemplo (sin dirección)": "Sample photos and links (no address)",
    "Texto, fotos y enlaces de ejemplo (sin dirección)": "Sample text, photos and links (no address)",
    "Falta elegir el audio o el archivo": "The audio or file still has to be chosen"
  });
  D.patterns.push(
    [/^(\d+) avisos$/, "%1 warnings"],
    [/^y (\d+) más\.$/, "and %1 more."],
    [/^(.+) · Texto que no cabe en el PDF \(celda (\d+)\)$/, "$1 · Text that does not fit in the PDF (cell %2)"],
    [/^Marcar la opción (\d+) como correcta$/, "Mark option %1 as correct"],
    [/^Usar un tono que se lee en «(.+)» \((#[0-9A-Fa-f]{6})\)$/, "Use a readable shade for «$1» (%2)"],
    [/^«(.+)» cambiado a (#[0-9A-Fa-f]{6})$/, "«$1» changed to %2"],
    [/^El elemento entra en la celda (\d+) de esta diapositiva\.$/, "The element goes in cell %1 of this slide."],
    [/^Maqueta cambiada\. El elemento entra en la celda (\d+)\.$/, "Layout changed. The element goes in cell %1."],
    [/^Maqueta cambiada: (.+)\. El elemento entra en la celda (\d+)\.$/, "Layout changed: $1. The element goes in cell %2."],
    [/^«Pregunta en la celda» entra en la celda (\d+); lo demás ocupa su propia diapositiva, detrás de esta\.$/, "«Question in the cell» goes in cell %1; the rest take up their own slide, after this one."],
    [/^(.+) · (Sin descripción|Imagen sin descripción|Vídeo sin transcripción|Vídeo sin subtítulos|Parece tener una tabla: revisa su texto|Contenido de ejemplo)$/, "$1 · $2"],
    [/^Imagen: (.+)$/, "Image: %1"],
    [/^(\d+) páginas parecen tener una tabla. El PDF no guarda sus filas y columnas: revisa su texto en «Accesibilidad» para que se entienda con un lector de pantalla\.$/, "%1 pages seem to have a table. The PDF does not store their rows and columns: check their text in «Accessibility» so that it makes sense with a screen reader."]
  );
  D.frags.push(
    [" px: en esta celda puede verse borrosa. Para que se vea nítida, usa una de al menos ", " px: in this cell it may look blurry. To make it sharp, use one at least "]
  );
  D.porId = {"dz-t-letras":["Letras","Fonts"],"cfg-t-nota":["Nota","Score"]};
  Object.assign(D.exact, {
      "Guarda una copia en tu equipo para no perder el trabajo.": "Save a copy on your device so you don't lose your work.",
      "Ejercicio · huecos": "Exercise · blanks",
      "Si el vídeo no tiene transcripción, saldrá como aviso «Vídeo sin transcripción» al exportar.": "If the video has no transcript, it will appear as a «Video without a transcript» warning when exporting.",
      "Copia guardada": "Copy saved",
      "Copia guardada:": "Copy saved:",
      "Esa celda ya no está libre.": "That cell is no longer available.",
      "Preguntas que suben de nivel.": "Questions that get harder level by level.",
      "Imágenes de los mensajes": "Feedback images",
      "Una o varias respuestas, o verdadero / falso.": "One or several correct answers, or true / false.",
      "Los vídeos son demasiado grandes para guardarlos en el navegador. Se ha guardado todo lo demás.": "The videos are too large to save in the browser. Everything else has been saved.",
      "Sí. «Guardar copia» guarda un archivo .lienzoo en tu ordenador, y lo vuelves a abrir con «abre un proyecto». Mientras trabajas queda además una copia provisional en este navegador, por si lo cierras sin guardar copia. Los proyectos guardados con versiones anteriores también se abren.": "Yes. «Save a copy» saves a .lienzoo file on your computer, and you open it again with «open a project». While you work there is also a temporary copy in this browser, in case you close it without saving. Projects saved with earlier versions open too.",
      "Más fácil de usar.": "Easier to use.",
      "Diseño y «Curso» van por pestañas, y Exportar reúne en una sola ventana todo lo que conviene revisar antes.": "Design and «Course» now have tabs, and Export gathers everything worth checking in a single window.",
      "Preguntas más claras.": "Clearer questions.",
      "En el editor ves cuál es la respuesta correcta y escribes en la misma diapositiva qué se dice si acierta y si falla. En el repaso, el alumno puede intentarlo otra vez antes de ver la respuesta, y cada cuestionario decide si muestra la correcta.": "In the editor you can see which answer is correct, and you write what to say for a right or wrong answer on the slide itself. In practice questions, learners can try again before seeing the answer, and each quiz decides whether to show the correct one.",
      "Juegos más a mano.": "Games within reach.",
      "El rosco y el concurso tienen su propio apartado al añadir una diapositiva, y el buscador entiende otras palabras para encontrarlos.": "The word wheel and the quiz show have their own section when you add a slide, and the search understands other words to find them.",
      "Botones nuevos en el curso.": "New buttons in the course.",
      "Más visibles y con la flecha que se mueve; al llegar al final hay un botón «Terminar», y el rosco enseña sus instrucciones.": "Easier to see, with an arrow that moves; at the end there is a «Finish» button, and the word wheel shows its instructions.",
      "«Guardar copia».": "«Save a copy».",
      "Así se llama ahora el botón que guarda tu proyecto en el ordenador, y Lienzoo te avisa si tienes el curso abierto en otra pestaña.": "That is the new name of the button that saves your project on your computer, and Lienzoo tells you if the course is open in another tab."
  });
  D.frags.push(["Copia guardada: ", "Copy saved: "]);
  Object.assign(D.exact, {
      "Mostrar la respuesta correcta": "Show the correct answer",
      "Cuando ya no quedan intentos, con la explicación «Si falla» de la pregunta. Con «Sin límite», nunca se muestra.": "When no attempts are left, with the question’s “If wrong” explanation. With “Unlimited”, it is never shown.",
      "Al responder, con la explicación «Si falla» de la pregunta.": "After answering, with the question’s “If wrong” explanation."
  });
  Object.assign(D.exact, {
      "en la respuesta de una decisión": "in a decision answer",
      "en las respuestas de las decisiones": "in decision answers"
  });
  Object.assign(D.exact, {
      "Descargar PDF": "Download PDF",
      "Un PDF por idioma, con las diapositivas del curso.": "One PDF per language, with the course slides.",
      "Un .zip con un PDF por idioma.": "One .zip with one PDF per language.",
      "Mientras trabajas, guarda en": "While you work, save to",
      "En una carpeta de tu ordenador": "In a folder on your computer",
      "Solo en Chrome y Edge": "Chrome and Edge only",
      "Guardado hace un momento": "Saved a moment ago",
      "Cambiar carpeta": "Change folder",
      "Elegir otra carpeta": "Choose another folder",
      "Sin guardar en la carpeta": "Not saved to the folder",
      "Sin guardar": "Not saved",
      "Sin guardar en la carpeta. ¿Dónde está guardado tu curso?": "Not saved to the folder. Where is your course saved?",
      "Se guarda en este navegador.": "Now saving in this browser.",
      "Esta carpeta ya tiene un curso": "This folder already has a course",
      "Para tener los dos, elige otra carpeta (una por curso).": "To keep both, choose another folder (one per course).",
      "Reemplazarlo": "Replace it",
      "Seguir": "Continue",
      "Seguir donde lo dejaste": "Pick up where you left off",
      "abre la carpeta de un curso": "open a course folder",
      "No se ha podido abrir la carpeta.": "The folder could not be opened.",
      "La carpeta tiene cambios más nuevos de este curso": "The folder has newer changes to this course",
      "Se guardaron en otra pestaña u otro ordenador.": "They were saved in another tab or on another computer.",
      "Si guardas aquí lo de esta pestaña, esos cambios se pierden. Si abres la versión de la carpeta, se pierde lo que no esté guardado en esta pestaña.": "If you save this tab’s work here, those changes are lost. If you open the folder’s version, anything not saved in this tab is lost.",
      "Abrir la versión de la carpeta": "Open the folder’s version",
      "Guardar aquí lo de esta pestaña": "Save this tab’s work here",
      "Este curso ya no se guarda en su carpeta": "This course is no longer saved to its folder",
      "No se ha podido volver a la carpeta del curso. Tu trabajo sigue en este navegador: elige la carpeta otra vez en el estado de guardado (junto al título).": "Lienzoo could not get back to the course folder. Your work is still in this browser: choose the folder again from the save status (next to the title).",
      "Para seguir otro día, guárdalo en una carpeta de tu ordenador o usa «Guardar copia».": "To continue another day, save it to a folder on your computer or use “Save a copy”.",
      "Has cambiado el curso sin acceso a la carpeta": "You changed the course without access to the folder",
      "La copia de este navegador no tiene los vídeos del curso: si guardas estos cambios en la carpeta, los vídeos se quitan del curso.": "The copy in this browser does not have the course videos: if you save these changes to the folder, the videos are removed from the course.",
      "Guardar copia y abrir la versión de la carpeta": "Save a copy and open the folder’s version",
      "Guardar los cambios sin los vídeos": "Save the changes without the videos",
      "El proyecto está dañado (lienzoo-proyecto.json no es válido).": "The project is damaged (lienzoo-proyecto.json is not valid)."
  });
  D.patterns.push(
    [/^Guardado a las (\d\d:\d\d)$/, "Saved at %1"],
    [/^Guardado en la carpeta · (\d\d:\d\d)$/, "Saved to the folder · %1"],
    [/^Permitir acceso a la carpeta «(.+)»$/, "Allow access to the folder “%1”"],
    [/^No encontramos la carpeta «(.+)»\. Tu trabajo sigue en este navegador\.$/, "We can’t find the folder “%1”. Your work is still in this browser."],
    [/^La carpeta «(.+)» está abierta en otra pestaña\. Tu trabajo sigue en este navegador\.$/, "The folder “%1” is open in another tab. Your work is still in this browser."],
    [/^La carpeta «(.+)» ha cambiado fuera de esta pestaña\. Tu trabajo sigue en este navegador\.$/, "The folder “%1” has changed outside this tab. Your work is still in this browser."],
    [/^No se ha podido guardar en la carpeta «(.+)»\. Tu trabajo sigue en este navegador\.$/, "Could not save to the folder “%1”. Your work is still in this browser."],
    [/^Se guarda en la carpeta «(.+)»\.$/, "Now saving to the folder “%1”."],
    [/^En «(.+)» está guardado «(.+)»\. Si guardas aquí, se reemplaza\.$/, "The folder “%1” contains “%2”. If you save here, it will be replaced."],
    [/^Se guardaron (.+) en otra pestaña u otro ordenador\.$/, "They were saved %1 in another tab or on another computer."],
    [/^Carpeta · (.+)$/, "Folder · %1"],
    [/^En la carpeta «(.+)» no hay ningún curso de Lienzoo\.$/, "There is no Lienzoo course in the folder “%1”."],
    [/^No encontramos la carpeta «(.+)»\.$/, "We can’t find the folder “%1”."],
    [/^Lienzoo necesita permiso para abrir la carpeta «(.+)»\.$/, "Lienzoo needs permission to open the folder “%1”."],
    [/^Lienzoo necesita permiso para guardar en la carpeta «(.+)»\.$/, "Lienzoo needs permission to save to the folder “%1”."]
  );
  D.frags.push(["Guardado en la carpeta · ", "Saved to the folder · "]);
  Object.assign(D.exact, {
    "Vídeo interactivo": "Interactive video",
    "Pregunta en el vídeo": "Question in the video",
    "Dato en el vídeo": "Fact in the video",
    "Capítulo del vídeo": "Video chapter",
    "Un segundo antes": "One second earlier",
    "Un segundo después": "One second later",
    "Momento": "Time",
    "Minutos y segundos, por ejemplo 0:52. «Usar» pone el momento de la línea de tiempo.": "Minutes and seconds, for example 0:52. “Use” takes the time from the timeline.",
    "Respuestas · marca la correcta": "Answers · mark the correct one",
    "+ Respuesta": "+ Answer",
    "Por ejemplo: Ahí ves si está abierta o resuelta.": "For example: That’s where you see whether it’s open or resolved.",
    "Si lo dejas vacío: «Se explica entre 0:24 y 0:52.»": "If you leave it empty: “This is explained between 0:24 and 0:52.”",
    "Si acierta": "If correct",
    "Si falla": "If wrong",
    "Si falla: «Volver a ver» o «Continuar»": "If wrong: “Watch again” or “Continue”",
    "«Volver a ver» lleva al alumno a lo más cercano que haya antes: un capítulo, una pregunta o un dato. No se le dice cuál es la correcta. Es de práctica: no cuenta para la nota.": "“Watch again” takes the learner back to the nearest point before it: a chapter, a question or a fact. The correct answer is not shown. It is practice: it does not count toward the score.",
    "Nombre del capítulo": "Chapter name",
    "El vídeo se para aquí y enseña el dato hasta que el alumno pulsa «Continuar».": "The video stops here and shows the fact until the learner presses “Continue”.",
    "El capítulo empieza aquí. El alumno los ve en el menú de capítulos del reproductor y salta de uno a otro.": "The chapter starts here. The learner sees them in the player’s chapter menu and jumps between them.",
    "Quitar la pregunta": "Remove the question",
    "Quitar el dato": "Remove the fact",
    "Quitar el capítulo": "Remove the chapter",
    "Quitar los puntos": "Remove the points",
    "Quitar los puntos después del final": "Remove the points after the end",
    "Revisa los vídeos interactivos": "Check the interactive videos",
    "Lo que se indica no llegará al curso. Puedes exportar igualmente o arreglarlo antes:": "The items below won’t be included in the course. You can export anyway or fix them first:",
    "1 punto quitado": "1 point removed",
    "Las preguntas, los datos y los capítulos dentro del vídeo solo funcionan con vídeos subidos (no con YouTube o Vimeo).": "Questions, facts and chapters inside the video only work with uploaded videos (not with YouTube or Vimeo).",
    "Este vídeo tiene puntos que no se exportan.": "This video has points that are not exported.",
    "Para el vídeo con una pregunta o un dato, o divídelo en capítulos: mueve la línea de la línea de tiempo (debajo de la diapositiva) al momento y pulsa «+ Pregunta aquí», «+ Dato aquí» o «+ Capítulo aquí». Las preguntas son de práctica: no cuentan para la nota.": "Stop the video with a question or a fact, or split it into chapters: move the line on the timeline (below the slide) to the moment and press “+ Question here”, “+ Fact here” or “+ Chapter here”. Questions are practice: they do not count toward the score.",
    "Puntos": "Points",
    "Puntos del vídeo": "Points in the video",
    "Línea de tiempo del vídeo": "Video timeline",
    "+ Pregunta aquí": "+ Question here",
    "+ Dato aquí": "+ Fact here",
    "+ Capítulo aquí": "+ Chapter here",
    "Línea de tiempo: momento del vídeo": "Timeline: video time",
    "Marcas del vídeo": "Video markers",
    "Línea de tiempo: ← → 1 s · Mayús 5 s · Marca con Tab; − / + la mueve 1 s; Supr la quita": "Timeline: ← → 1 s · Shift 5 s · Marker with Tab; − / + moves it 1 s; Delete removes it",
    "Escribe la pregunta": "Type the question",
    "Escribe el dato": "Type the fact",
    "Pausa": "Pause",
    "Reproducir": "Play",
    "Capítulo": "Chapter",
    "Dato": "Fact"
  });
  D.patterns.push(
    [/^Usar (\d+(?::\d\d){1,2})$/, "Use %1"],
    [/^Respuesta correcta: respuesta (\d+)$/, "Correct answer: answer %1"],
    [/^Quitar la respuesta (\d+)$/, "Remove answer %1"],
    [/^1 pausa · 1 capítulo$/, "1 pause · 1 chapter"],
    [/^1 pausa · (\d+) capítulos$/, "1 pause · %1 chapters"],
    [/^(\d+) pausas · 1 capítulo$/, "%1 pauses · 1 chapter"],
    [/^(\d+) pausas · (\d+) capítulos$/, "%1 pauses · %2 chapters"],
    [/^(\d+(?::\d\d){1,2}) · Pregunta: ([\s\S]*)$/, "%1 · Question: %2"],
    [/^(\d+(?::\d\d){1,2}) · Dato: ([\s\S]*)$/, "%1 · Fact: %2"],
    [/^(\d+(?::\d\d){1,2}) · Capítulo: ([\s\S]*)$/, "%1 · Chapter: %2"],
    [/^(\d+(?::\d\d){1,2}) de (\d+(?::\d\d){1,2})$/, "%1 of %2"],
    [/^Pregunta en (\d+(?::\d\d){1,2})([\s\S]*)\. Supr la quita; − \/ \+ la mueve un segundo$/, "Question at %1%2. Delete removes it; − / + moves it one second"],
    [/^Dato en (\d+(?::\d\d){1,2})([\s\S]*)\. Supr la quita; − \/ \+ la mueve un segundo$/, "Fact at %1%2. Delete removes it; − / + moves it one second"],
    [/^Capítulo (\d+), desde (\d+(?::\d\d){1,2})([\s\S]*)\. Supr lo quita; − \/ \+ lo mueve un segundo$/, "Chapter %1, from %2%3. Delete removes it; − / + moves it one second"],
    [/^Pregunta en (\d+(?::\d\d){1,2})$/, "Question at %1"],
    [/^Dato en (\d+(?::\d\d){1,2})$/, "Fact at %1"],
    [/^Capítulo en (\d+(?::\d\d){1,2})$/, "Chapter at %1"],
    [/^Pregunta · (\d+(?::\d\d){1,2})$/, "Question · %1"],
    [/^Dato · (\d+(?::\d\d){1,2})$/, "Fact · %1"],
    [/^Pregunta añadida · (\d+(?::\d\d){1,2})$/, "Question added · %1"],
    [/^Dato añadido · (\d+(?::\d\d){1,2})$/, "Fact added · %1"],
    [/^Capítulo añadido · (\d+(?::\d\d){1,2})$/, "Chapter added · %1"],
    [/^Pregunta quitada · (\d+(?::\d\d){1,2})$/, "Question removed · %1"],
    [/^Dato quitado · (\d+(?::\d\d){1,2})$/, "Fact removed · %1"],
    [/^Capítulo quitado · (\d+(?::\d\d){1,2})$/, "Chapter removed · %1"],
    [/^(\d+) puntos quitados$/, "%1 points removed"],
    [/^1 punto queda después del final del vídeo \((\d+(?::\d\d){1,2})\)\.$/, "1 point is after the end of the video (%1)."],
    [/^(\d+) puntos quedan después del final del vídeo \((\d+(?::\d\d){1,2})\)\.$/, "%1 points are after the end of the video (%2)."],
    [/^1 punto del vídeo queda después del final \((\d+(?::\d\d){1,2})\): el alumno no llegará a él\.$/, "1 video point is after the end (%1): the learner will not reach it."],
    [/^(\d+) puntos del vídeo quedan después del final \((\d+(?::\d\d){1,2})\): el alumno no llegará a ellos\.$/, "%1 video points are after the end (%2): the learner will not reach them."],
    [/^(\d+) respuestas$/, "%1 answers"],
    [/^(\d+) · Capítulo$/, "%1 · Chapter"],
    [/^Un vídeo admite como mucho (\d+) puntos\.$/, "A video can have at most %1 points."]
  );
  D.frags.push(
    ["las preguntas, datos y capítulos solo funcionan con vídeos subidos (no con YouTube o Vimeo): no se exportan.", "questions, facts and chapters only work with uploaded videos (not with YouTube or Vimeo): they are not exported."],
    ["la pregunta del vídeo en ", "the video question at "],
    [" necesita el enunciado, al menos dos respuestas y la correcta marcada.", " needs the question, at least two answers and the correct one marked."],
    ["el dato del vídeo en ", "the video fact at "],
    ["el capítulo del vídeo en ", "the video chapter at "],
    [" está vacío.", " is empty."]
  );
  Object.assign(D.exact, {
    "Desliza": "Swipe",
    "Tarjetas": "Cards",
    "Opciones de Desliza": "Swipe options",
    "Título del juego": "Game title",
    "Orden": "Order",
    "Barajar las tarjetas": "Shuffle the cards",
    "Cada vez que se juega, en otro orden.": "A different order each time it is played.",
    "Con cuestionario final, el juego cuenta como una pregunta más, acertada si el alumno llega a este %. Sin cuestionario, la nota es aciertos/total. La nota se fija la primera vez: volver a jugar es práctica.": "With a final quiz, the game counts as one more question, correct if the learner reaches this %. Without a quiz, the score is correct answers/total. The score is set the first time: playing again is practice.",
    "Plantilla": "Template",
    "Verdadero / Falso": "True / False",
    "Sí / No": "Yes / No",
    "A tu gusto": "Your own",
    "Lado izquierdo": "Left side",
    "Lado derecho": "Right side",
    "Nombres cortos (hasta 24 caracteres).": "Short names (up to 24 characters).",
    "entre 4 y 20": "between 4 and 20",
    "Frase": "Statement",
    "Imagen (opcional)": "Image (optional)",
    "o solo texto": "or text only",
    "Lado correcto": "Correct side",
    "+ Añadir tarjeta": "+ Add card",
    "Pegar lista": "Paste list",
    "Añadir": "Add",
    "Con menos de 4 tarjetas el juego se queda corto: se recomiendan entre 4 y 20.": "With fewer than 4 cards the game is too short: between 4 and 20 are recommended.",
    "Todas las tarjetas van al mismo lado: el alumno lo adivina enseguida.": "All the cards go to the same side: the learner will guess it straight away.",
    "Los dos lados se llaman igual: el alumno no podrá distinguirlos.": "Both sides have the same name: the learner will not be able to tell them apart.",
    "Añade al menos una tarjeta.": "Add at least one card.",
    "Falta el nombre del lado izquierdo.": "The name of the left side is missing.",
    "Falta el nombre del lado derecho.": "The name of the right side is missing.",
    "Añade una tarjeta en el panel.": "Add a card in the panel.",
    "Vista previa de la tarjeta elegida en el panel. Las tarjetas, los lados y los ajustes se cambian en «Editar opciones».": "Preview of the card chosen in the panel. Cards, sides and settings are changed in “Edit options”.",
    "Juego · desliza": "Game · swipe",
    "Una frase por tarjeta: el alumno la manda a un lado o al otro.": "One statement per card: the learner sends it to one side or the other.",
    "Cada tarjeta, a su lado.": "Each card to its side.",
    "Vista previa: tarjeta 0 de 0": "Preview: card 0 of 0",
    "1 tarjeta añadida.": "1 card added."
  });
  D.patterns.push(
    [/^(\d+) tarjetas · entre 4 y 20$/, "%1 cards · between 4 and 20"],
    [/^1 tarjeta · entre 4 y 20$/, "1 card · between 4 and 20"],
    [/^Tarjetas · (\d+)$/, "Cards · %1"],
    [/^Tarjeta (\d+)$/, "Card %1"],
    [/^Tarjeta (\d+): ([\s\S]*)\. Lado correcto: ([\s\S]*?)\. Con imagen\. Alt\+↑ \/ Alt\+↓ la mueven$/, "Card %1: %2. Correct side: %3. With image. Alt+↑ / Alt+↓ move it"],
    [/^Tarjeta (\d+): ([\s\S]*)\. Lado correcto: ([\s\S]*?)\. Alt\+↑ \/ Alt\+↓ la mueven$/, "Card %1: %2. Correct side: %3. Alt+↑ / Alt+↓ move it"],
    [/^Vista previa: tarjeta (\d+) de (\d+)\. ([\s\S]*)\. Lado correcto: ([\s\S]*)$/, "Preview: card %1 of %2. %3. Correct side: %4"],
    [/^Subir la tarjeta (\d+)$/, "Move card %1 up"],
    [/^Bajar la tarjeta (\d+)$/, "Move card %1 down"],
    [/^Quitar la tarjeta (\d+)$/, "Remove card %1"],
    [/^Imagen de la tarjeta (\d+)$/, "Image for card %1"],
    [/^Imagen de la tarjeta (\d+) \(opcional\)$/, "Image for card %1 (optional)"],
    [/^A la tarjeta (\d+) le falta la frase\.$/, "Card %1 is missing its statement."],
    [/^Tarjeta (\d+) quitada\. Ctrl\+Z para deshacer\.$/, "Card %1 removed. Ctrl+Z to undo."],
    [/^Tarjeta (\d+) añadida\.$/, "Card %1 added."],
    [/^Tarjeta movida a la posición (\d+)\.$/, "Card moved to position %1."],
    [/^(\d+) tarjetas añadidas\.$/, "%1 cards added."],
    [/^(\d+) tarjetas añadidas\. Las demás no caben \(máximo 20\)\.$/, "%1 cards added. The rest do not fit (20 at most)."],
    [/^Una tarjeta por línea: «frase \| lado»\. El lado es su nombre \(«([\s\S]*)» o «([\s\S]*)»\), 1 o 2\. Sin lado, va a la izquierda\. También vale pegar dos columnas desde Excel\. Como mucho 20 tarjetas\.$/, "One card per line: “statement | side”. The side is its name (“%1” or “%2”), 1 or 2. With no side, it goes on the left. You can also paste two columns from Excel. 20 cards at most."]
  );
  Object.assign(D.exact, {
      "Ver el vídeo": "Watch the video",
      "Vídeo de presentación": "Introduction video",
      "Cerrar y no volver a mostrar": "Close and don’t show again",
      "Arrastra aquí tu PDF, PowerPoint o proyecto": "Drag your PDF, PowerPoint or project here",
      ".pdf hasta 50 MB y 150 páginas · .pptx hasta 500 MB · proyecto .lienzoo": ".pdf up to 50 MB and 150 pages · .pptx up to 500 MB · .lienzoo project",
      "Sí. «Guardar copia» guarda un archivo .lienzoo en tu ordenador, y lo vuelves a abrir arrastrándolo a la zona de arriba o eligiéndolo con «Elegir archivo». Mientras trabajas queda además una copia provisional en este navegador, por si lo cierras sin guardar copia. Los proyectos guardados con versiones anteriores también se abren.": "Yes. «Save a copy» saves a .lienzoo file on your computer, and you open it again by dragging it onto the area above or choosing it with «Choose a file». While you work there is also a temporary copy in this browser, in case you close it without saving a copy. Projects saved with earlier versions open too.",
      "Cerrar el vídeo": "Close the video",
      "Vídeo de presentación de Lienzoo": "Lienzoo introduction video",
      "Leer la transcripción": "Read the transcript",
      "Seguir con": "Continue with",
      "(2 min)": "(2 min)",
      "Mira Lienzoo en 2 minutos": "Watch Lienzoo in 2 minutes",
      "2 min · con voz y subtítulos": "2 min · with voice-over and subtitles",
      "Hay un vídeo de presentación de 2 minutos en la parte de abajo de la pantalla.": "There is a 2-minute introduction video at the bottom of the screen.",
      "Lienzoo en 2 minutos": "Lienzoo in 2 minutes",
      "Con voz y subtítulos · Esc o ✕ para cerrar": "With voice-over and subtitles · Esc or ✕ to close",
      "La voz y los textos del vídeo están en inglés: los subtítulos en tu idioma ya están activados.": "The voice-over and the text in the video are in English: subtitles in your language are already on.",
      "[Enzoo, la mascota de Lienzoo, junto a un calendario con la entrega el lunes, un archivo de PowerPoint y «0 €».] ¿Tienes que crear un curso para el lunes? Tienes un PowerPoint, pero no tienes presupuesto.": "[Enzoo, Lienzoo’s mascot, next to a calendar with the course due on Monday, a PowerPoint file and «€0».] Need to create a course by Monday? You’ve got a PowerPoint, but no budget.",
      "[El logotipo de Lienzoo y su portada, donde se arrastra la presentación.] Con Lienzoo, empieza en segundos. Importa tu presentación o un PDF. Gratis, sin registro y sin saber de diseño ni de programación.": "[The Lienzoo logo and its home page, where the presentation is dropped.] With Lienzoo, you can get started in seconds. Import your slides or a PDF. It’s free, no sign-up, no design or coding skills needed.",
      "[La ventana para crear con tu IA: se copian las instrucciones, se trae la respuesta y se aplica.] ¿Quieres añadir interactividad? Dile a tu inteligencia artificial qué necesitas. Trae la respuesta a Lienzoo, revisa la propuesta y aplícala.": "[The window to create with your AI: the instructions are copied, the response is pasted and applied.] Want to make it interactive? Tell your favorite AI tool what you need. Paste the response into Lienzoo, review the suggestions and apply them.",
      "[Una diapositiva se convierte en una pregunta: ¿qué harías tú?] Mira cómo una diapositiva se convierte en una decisión que tomar.": "[A slide turns into a question: what would you do?] Watch a slide turn into a real decision for your learners.",
      "[El banco de imágenes y el diseño del curso; la portada cambia.] Personaliza la portada. Elige una imagen del banco y aplica tus colores a todo el curso.": "[The image library and the course design; the cover changes.] Customize your cover. Pick an image from the library and apply your brand colors across the course.",
      "[En el curso: un vídeo, un mensaje de voz y una guía para descargar.] Añade un vídeo, un mensaje de voz o una guía para descargar.": "[In the course: a video, a voice message and a guide to download.] Add a video, a voice message or a downloadable guide.",
      "[El vídeo del curso se detiene y aparece una pregunta con tres respuestas.] ¿Y si paras el vídeo justo cuando entra un cliente? Pregunta qué harían, deja que elijan y explícales por qué.": "[The course video pauses and a question with three answers appears.] What if the video pauses just as a customer walks in? Ask what they’d do, let them choose and explain why.",
      "[Tarjetas que se giran, un rosco, un concurso de repaso y un juego de deslizar para responder.] También puedes usar tarjetas, un rosco, un concurso o un juego de deslizar.": "[Flip cards, a word wheel, a review quiz show and a swipe game to answer.] Try flip cards, a word wheel, a quiz show or a swipe game.",
      "[El mismo curso por diapositivas, en una página vertical, en el móvil y en el ordenador.] Elige cómo se recorre el curso. Por diapositivas o en una página vertical. En el móvil o en el ordenador.": "[The same course slide by slide, as one scrolling page, on a phone and on a computer.] Choose how learners move through the course. Slide by slide or one scrolling page. On mobile or desktop.",
      "[Avance libre o paso a paso; con la prueba inicial se salta lo que ya se domina.] Deja avanzar libremente o pide que completen cada actividad. Con una prueba inicial, quienes ya dominan una sección pueden saltársela.": "[Free navigation or step by step; with the pre-test, learners skip what they already know.] Let them explore freely or ask them to complete each activity in order. With a pre-test, learners can skip sections they’ve already mastered.",
      "[La configuración del curso: se completa al aprobar el cuestionario final, con nota mínima e intentos; después, el examen superado.] Tú decides si basta con verlo todo o hay que aprobar un examen. Configura la nota mínima y los intentos.": "[The course settings: completion by passing the final quiz, with a passing score and attempts; then the “Passed” status.] You decide whether they need to view every slide or pass a final test. Set the passing score and the number of attempts.",
      "[Al entrar en el curso se elige la vista normal o la versión accesible; el modo accesible pone el contenido en una sola columna.] Al entrar, cada persona elige cómo quiere ver el curso. Puede activar el modo accesible en cualquier momento.": "[When the course starts, the learner chooses the normal view or the accessible version; accessible mode puts the content in a single column.] Right from the start, learners choose how to view the course. They can switch to accessible mode at any time.",
      "[Subtítulos y transcripción del vídeo; una actividad hecha con el teclado: Tab, las flechas e Intro.] Leer la transcripción del vídeo. Y recorrer las actividades con el tabulador, sin usar el ratón.": "[Subtitles and transcript of the video; an activity done with the keyboard: Tab, the arrow keys and Enter.] They can read the video transcript and use the Tab key to move through activities without a mouse.",
      "[El concurso y el rosco en la versión accesible.] El mismo contenido, con letras más grandes y sin animaciones. [Música]": "[The quiz show and the word wheel in the accessible version.] The same course, with larger text and no animations. [Music]",
      "[Se pega la traducción hecha con la IA y el curso aparece en inglés.] ¿Lo necesitas en otros idiomas? Descarga los textos, tradúcelos con tu inteligencia artificial e importa la traducción.": "[The translation made with the AI is pasted and the course appears in English.] Need it in another language? Download the text, translate it with your AI tool and import the translation.",
      "[La ventana para descargar el SCORM: un paquete por idioma.] Exporta un paquete SCORM por idioma y súbelo a tu plataforma de formación. [Enzoo lo celebra con confeti.] ¡Curso listo!": "[The window to download the SCORM package: one package per language.] Export a SCORM package for each language and upload it to your learning platform. [Enzoo celebrates with confetti.] Your course is ready!",
      "[Enzoo, el logotipo de Lienzoo y el botón lienzoo.app.] Lienzoo. De presentación a formación. Crea tu primer curso hoy.": "[Enzoo, the Lienzoo logo and the lienzoo.app button.] Lienzoo. From presentation to training. Create your first course today."
  });
  D.frags.push(["). Para seguir otro día, arrástralo a la zona de la portada o elígelo con «Elegir archivo».", "). To continue another day, drag it onto the area on the home page or choose it with «Choose a file»."]);
  Object.assign(D.exact, {
    "Pregunta a Enzoo": "Ask Enzoo",
    "¡Tu SCORM está listo!": "Your SCORM is ready!",
    "¡Tu PDF está listo!": "Your PDF is ready!",
    "Preparando tu curso": "Preparing your course",
    "Aún no hay nada aquí": "Nothing here yet",
    "Sube tu PDF o PowerPoint": "Upload your PDF or PowerPoint",
    "Tu navegador no puede abrir Lienzoo": "Your browser can’t open Lienzoo",
    "Lienzoo necesita JavaScript y un navegador actualizado.": "Lienzoo needs JavaScript and an up-to-date browser.",
    "Prueba con Chrome, Edge, Firefox o Safari.": "Try Chrome, Edge, Firefox or Safari.",
    "Cómo activar JavaScript": "How to turn on JavaScript",
    "Conoce a Enzoo.": "Meet Enzoo.",
    "La mascota de Lienzoo te acompaña al terminar de exportar, en la ayuda («Pregunta a Enzoo»), en los avisos y mientras se prepara tu curso. Además, logo nuevo y títulos con una letra más redondeada.": "Lienzoo’s mascot keeps you company when your export is done, in the help window («Ask Enzoo»), in messages and while your course is being prepared. Plus, a new logo and rounder lettering in the headings.",
    "Ups, no he podido abrir el archivo": "Oops, I couldn’t open the file",
    "Probar con otro": "Try another file",
    "Sí. No hace falta cuenta ni registro y no hay límite de cursos. Tampoco hay marcas de agua, y el pie del curso no lleva «Creado con Lienzoo» salvo que lo actives en «Curso».": "Yes. You don’t need an account or to sign up, and there is no limit on courses. There are no watermarks either, and the course footer doesn’t show «Made with Lienzoo» unless you turn it on in «Course».",
    "Sin «Creado con Lienzoo» por defecto.": "No «Made with Lienzoo» by default.",
    "En los cursos nuevos, el pie del curso ya no lleva la mención; si la quieres, márcala en «Curso». Tus proyectos guardados no cambian.": "In new courses, the course footer no longer shows it; if you want it, tick it in «Course». Your saved projects don’t change.",
    "Ver tutoriales paso a paso": "Watch step-by-step tutorials"
  });
  Object.assign(D.exact, {
    "Crea con tu IA": "Create with your AI",
    "Crea con tu IA.": "Create with your AI.",
    "Lleva tu curso a ChatGPT, Claude o Gemini y trae preguntas, juegos y diseño, sin clave de API. Lienzoo revisa la respuesta, tus textos no cambian sin que lo veas y todo se puede deshacer.": "Take your course to ChatGPT, Claude or Gemini and bring back questions, games and design, with no API key. Lienzoo checks the reply, your texts never change without you seeing it, and everything can be undone."
  });
  Object.assign(D.exact, {
    "Una diapositiva": "Slide",
    "La portada con el diseño elegido": "The cover with the design you chose",
    "La portada tiene su propio fondo.": "The cover has its own background.",
    "El del curso no se ve en ella.": "The course background does not show on it.",
    "Usar el del curso": "Use the course background",
    "La portada usa ahora el fondo del curso.": "The cover now uses the course background."
  });
  D.pct = true;
  D.q = ["\u201c", "\u201d", "\u2018", "\u2019"];
  Object.assign(D.exact, {
    "Tu PowerPoint tiene una plantilla": "Your PowerPoint has a template",
    "Esto se repite en casi todas las diapositivas. Lo ponemos una sola vez y saldrá en todo el curso, también en las actividades que añadas o crees con tu IA.": "These items are repeated on almost all the slides. We place them just once and they will appear throughout the course, including the activities you add or create with your AI.",
    "Logo": "Logo",
    "Línea de arriba": "Top line",
    "Línea de abajo": "Bottom line",
    "Línea vertical": "Vertical line",
    "Texto al pie": "Footer text",
    "Texto de arriba": "Top text",
    "Texto fijo": "Fixed text",
    "Número de página": "Page number",
    "No hace falta: el curso ya lo enseña": "Not needed: the course already shows it",
    "En 1 diapositiva": "On 1 slide",
    "Usar también sus colores": "Also use its colours",
    "Así queda la plantilla": "This is how the template looks",
    "Dejarlo como está": "Leave it as it is",
    "Usar como plantilla": "Use as the template",
    "No se ha podido poner la plantilla. Vuelve a intentarlo o déjalo como está.": "The template could not be applied. Try again or leave it as it is.",
    "Plantilla del curso": "Course template",
    "Fondo de la plantilla": "Template background",
    "Otro fondo": "Another background",
    "Sale en las diapositivas que siguen el fondo del curso.": "It appears on the slides that use the course background.",
    "El fondo del curso se cambia en Diseño › Fondo.": "The course background is changed in Design › Background.",
    "El fondo es una imagen de tu PowerPoint.": "The background is an image from your PowerPoint.",
    "Quitar la imagen": "Remove the image",
    "Zona del contenido": "Content area",
    "Aquí van los textos, las preguntas y los juegos. Arrastra los bordes para cambiarla.": "Text, questions and games go here. Drag the edges to change it.",
    "Arrastra los bordes del recuadro de rayas, o llega a ellos con el tabulador y usa las flechas (con Mayús, de 10 en 10).": "Drag the edges of the dashed box, or reach them with the Tab key and use the arrow keys (with Shift, in steps of 10).",
    "Se calcula sola con el hueco que dejan los elementos.": "It is worked out automatically from the space the elements leave.",
    "Volver a la zona automática": "Go back to the automatic area",
    "Los elementos dejan poco sitio y pueden quedar detrás del contenido. Hazlos más pequeños o acércalos a los bordes.": "The elements leave little room and may end up behind the content. Make them smaller or move them closer to the edges.",
    "La zona del contenido no puede ser más pequeña: los juegos no cabrían.": "The content area cannot be any smaller: the games would not fit.",
    "Borde de arriba de la zona del contenido": "Top edge of the content area",
    "Borde de abajo de la zona del contenido": "Bottom edge of the content area",
    "Borde izquierdo de la zona del contenido": "Left edge of the content area",
    "Borde derecho de la zona del contenido": "Right edge of the content area",
    "Añade tu logo, una línea o un texto con los botones de arriba.": "Add your logo, a line or some text with the buttons above.",
    "En la plantilla": "In the template",
    "Ver en página vertical y móvil": "Show on the vertical page and on phones",
    "Ahí sale una vez: lo de arriba, al principio; lo de abajo, al final. Con lector de pantalla se oye igual.": "It appears there once: what is at the top, at the start; what is at the bottom, at the end. Screen readers still read it.",
    "Ahí sale una sola vez, no en cada pantalla. Con lector de pantalla se oye una vez, al empezar, aunque lo quites.": "It appears there just once, not on every screen. Screen readers read it once, at the start, even if you turn it off.",
    "Ocupa media diapositiva o más: es un fondo. No sale en página vertical ni en el móvil.": "It takes up half the slide or more: it is a background. It does not appear on the vertical page or on phones.",
    "Está vacía: no sale en el curso.": "It is empty: it does not appear in the course.",
    "Elegir dónde": "Choose where",
    "Dónde sale": "Where it appears",
    "Dónde sale la plantilla": "Where the template appears",
    "Las páginas importadas como imagen no la llevan: su logo va dentro de la imagen. En cada diapositiva puedes quitarla o ponerla.": "Pages imported as an image do not have it: their logo is inside the image. You can remove it or add it on each slide.",
    "Plantilla del curso en esta diapositiva": "Course template on this slide",
    "Plantilla del curso (en la página vertical sale una vez, al principio y al final)": "Course template (on the vertical page it appears once, at the start and at the end)",
    "Esta página es una imagen: lleva dentro su propio logo, si lo tiene.": "This page is an image: its own logo, if it has one, is inside it.",
    "Quitar aquí": "Remove here",
    "Ponerla aquí": "Add it here",
    "Cambiar plantilla": "Change template",
    "Cambiar la plantilla": "Change the template",
    "Crear la plantilla": "Create the template",
    "Quitar la plantilla": "Remove the template",
    "De la plantilla": "From the template",
    "Plantilla quitada de esta diapositiva.": "Template removed from this slide.",
    "Plantilla puesta en esta diapositiva.": "Template added to this slide.",
    "Plantilla quitada: su logo, su pie y lo demás ya no salen en las diapositivas. Ctrl+Z para deshacer.": "Template removed: its logo, footer and everything else no longer appear on the slides. Ctrl+Z to undo.",
    "Está en medio, donde va el contenido": "It is in the middle, where the content goes",
    "Plantilla del curso · Imagen": "Course template · Image",
    "Tu logo, una línea o un texto que salen en todo el curso, también en las actividades que crees con tu IA. La plantilla va por detrás y el contenido se ajusta solo a su sitio.": "Your logo, a line or some text that appear throughout the course, including the activities you create with your AI. The template sits behind and the content adjusts to its area automatically.",
    "Tu logo en todo el curso, tus colores, tipografías y fondos, o una combinación lista.": "Your logo on the whole course, your colours, fonts and backgrounds, or a ready-made combination.",
    "Tu logo en todo el curso.": "Your logo on the whole course.",
    "Al importar un PowerPoint, Lienzoo encuentra lo que se repite (logo, líneas, textos fijos) y lo pone una sola vez en todo el curso, también en las preguntas, los juegos y lo que crees con tu IA. Se cambia en «Diseño» › «Plantilla».": "When you import a PowerPoint, Lienzoo finds what is repeated (logo, lines, fixed texts) and places it just once for the whole course, including questions, games and whatever you create with your AI. Change it in “Design” › “Template”.",
    "El contenido va a tapar algo: acércalo a un borde.": "The content will cover something: move it closer to an edge."
  });
  D.patterns.unshift(
    [/^En (\d+) de (\d+) diapositivas$/, "On %1 of %2 slides"],
    [/^En (\d+) de (\d+)$/, "On %1 of %2"],
    [/^Sale en 1 pantalla del curso\.$/, "It appears on 1 screen of the course."],
    [/^Sale en (\d+) pantallas del curso\.$/, "It appears on %1 screens of the course."],
    [/^Plantilla puesta en 1 pantalla\. Se cambia en Diseño › Plantilla\. Ctrl\+Z para deshacer\.$/, "Template added to 1 screen. Change it in Design › Template. Ctrl+Z to undo."],
    [/^Plantilla puesta en 1 pantalla\. Se cambia en Diseño › Plantilla\. Ctrl\+Z para deshacer\. Sin enlaces: en la plantilla no se pueden poner\.$/, "Template added to 1 screen. Change it in Design › Template. Ctrl+Z to undo. Without links: they cannot be added to the template."],
    [/^Plantilla puesta en (\d+) pantallas\. Se cambia en Diseño › Plantilla\. Ctrl\+Z para deshacer\.$/, "Template added to %1 screens. Change it in Design › Template. Ctrl+Z to undo."],
    [/^Plantilla puesta en (\d+) pantallas\. Se cambia en Diseño › Plantilla\. Ctrl\+Z para deshacer\. Sin enlaces: en la plantilla no se pueden poner\.$/, "Template added to %1 screens. Change it in Design › Template. Ctrl+Z to undo. Without links: they cannot be added to the template."],
    [/^Plantilla del curso\. Lo que pongas aquí sale en 1 pantalla\.$/, "Course template. What you place here appears on 1 screen."],
    [/^Plantilla del curso\. Lo que pongas aquí sale en (\d+) pantallas\.$/, "Course template. What you place here appears on %1 screens."],
    [/^a (-?\d+) del borde$/, "%1 from the edge"]
  );
  Object.assign(D.exact, {
    "Si responde": "If they answer",
    "Nueva conversación": "New conversation",
    "Sale montada con un ejemplo. Solo tienes que cambiar los textos.": "It comes ready with an example. You only need to change the texts.",
    "Con una decisión": "With a decision",
    "El alumno elige qué decir y ve lo que pasa. También la puedes añadir después.": "The learner chooses what to say and sees what happens. You can also add it later.",
    "Conversación añadida en una diapositiva nueva.": "Conversation added on a new slide.",
    "Dos personas hablan en una foto y el alumno elige qué decir.": "Two people talk in a photo and the learner chooses what to say.",
    "Cuenta como vista cuando el alumno llega a un final. No cambia la nota.": "It counts as viewed when the learner reaches an ending. It does not change the score.",
    "Recorrido": "Path",
    "Volver a la pregunta anterior": "Back to the previous question",
    "Ver todo": "See all",
    "Volver a editar": "Back to editing",
    "Con pregunta": "With a question",
    "Sigue": "Continues",
    "Final: buena": "Ending: good",
    "Final: mejorable": "Ending: could be better",
    "Final: mala": "Ending: poor",
    "Falta el final": "The ending is missing",
    "Guion": "Script",
    "Elegir voces": "Choose voices",
    "Con voz": "With voice",
    "Quién habla": "Who is speaking",
    "Qué dice": "What they say",
    "Escuchar": "Listen",
    "Borrar": "Delete",
    "Quitar audio": "Remove audio",
    "Subir audio": "Upload audio",
    "Añadir aquí una frase o una pregunta": "Add a line or a question here",
    "Añadir aquí": "Add here",
    "Siguiente frase": "Next line",
    "Nombre: lo que dice": "Name: what they say",
    "Intro para añadirla. También puedes pegar el diálogo entero.": "Press Enter to add it. You can also paste the whole dialogue.",
    "También se quita lo que hay escrito dentro. Puedes recuperarlo con Deshacer (Ctrl+Z).": "What is written inside is removed too. You can get it back with Undo (Ctrl+Z).",
    "Y entonces, el alumno elige": "And then the learner chooses",
    "¿Quitar la pregunta?": "Remove the question?",
    "Por ejemplo: ¿Qué le dices?": "For example: What do you say?",
    "Ninguna respuesta sigue la conversación: las frases de debajo no se verán.": "No answer continues the conversation: the lines below will not be seen.",
    "+ Otra respuesta": "+ Another answer",
    "Otra pregunta": "Another question",
    "Falta qué le contestan": "What they reply is missing",
    "Falta cómo acaba": "How it ends is missing",
    "Falta la respuesta": "The answer is missing",
    "Qué puede decir el alumno": "What the learner can say",
    "Qué le contestan": "What they reply",
    "Abrir su guion": "Open its script",
    "Después": "Then",
    "¿Quitar la otra pregunta?": "Remove the other question?",
    "Sigue la conversación": "The conversation continues",
    "Acaba aquí": "It ends here",
    "Cómo acaba": "How it ends",
    "Buena": "Good",
    "Mejorable": "Could be better",
    "Mala": "Poor",
    "Por qué": "Why",
    "Lo lee el alumno al acabar": "The learner reads it at the end",
    "Y aquí acaba": "And it ends here",
    "+ Poner otra pregunta": "+ Add another question",
    "Más grave": "Lower",
    "Más aguda": "Higher",
    "Si una frase lleva tu audio, suena tu audio.": "If a line has your audio, your audio plays.",
    "Este equipo no tiene instalada ninguna voz en el idioma del curso. Puedes subir tu audio.": "This device has no voice installed in the course language. You can upload your audio.",
    "Audio añadido a la frase.": "Audio added to the line.",
    "No es un audio MP3, M4A o WAV.": "It is not an MP3, M4A or WAV audio file.",
    "Has cambiado el texto: comprueba que el audio dice lo mismo.": "You changed the text: check that the audio says the same.",
    "Solo se mueve esta frase.": "Only this line moves.",
    "Mover solo esta": "Move only this one",
    "Punta del bocadillo": "Bubble tail",
    "Arrástralo o muévelo con las flechas del teclado.": "Drag it or move it with the arrow keys.",
    "Púlsalo para ponerlo delante o detrás. Arrástralo o muévelo con las flechas; + y − cambian el tamaño.": "Press it to bring it forward or send it back. Drag it or move it with the arrow keys; + and − change the size.",
    "Arrástralo hacia arriba o hacia abajo, o usa las flechas.": "Drag it up or down, or use the arrow keys.",
    "Falta la foto": "The photo is missing",
    "Escena": "Scene",
    "Objetos": "Objects",
    "Elegir del banco": "Choose from the library",
    "Las de la foto": "The ones in the photo",
    "Para cambiar la postura de alguien en cada frase, elige un fondo vacío y añade las personas.": "To change someone’s pose in each line, choose a plain background and add the people.",
    "Pulsa una persona, un objeto o el bocadillo en la escena para moverlo o ponerlo delante o detrás. La postura de cada frase se elige en el guion.": "Press a person, an object or the speech bubble in the scene to move it or bring it forward or back. Each line’s pose is chosen in the script.",
    "Banco de imágenes": "Image library",
    "Banco": "Library",
    "Todo el banco…": "The whole library…",
    "Cargando el banco…": "Loading the library…",
    "Aún no hay objetos en el banco. Puedes subir uno.": "There are no objects in the library yet. You can upload one.",
    "Fondo liso.": "Plain background.",
    "Fondo cambiado.": "Background changed.",
    "Foto cambiada.": "Photo changed.",
    "Detrás": "Behind",
    "Delante": "In front",
    "Una capa más atrás.": "One layer further back.",
    "Una capa más adelante.": "One layer further forward.",
    "Ya está detrás de todo.": "It is already behind everything.",
    "Ya está delante de todo.": "It is already in front of everything.",
    "Capa del bocadillo": "Bubble layer",
    "Capa del objeto": "Object layer",
    "Objeto": "Object",
    "Objeto de la escena": "Object in the scene",
    "Persona de la escena": "Person in the scene",
    "Postura": "Pose",
    "Duda": "Unsure",
    "Enfadado": "Angry",
    "Explica": "Explains",
    "Saluda": "Greets",
    "Pulgar arriba": "Thumbs up",
    "Con cartel": "With a sign",
    "Con megáfono": "With a megaphone",
    "Piensa": "Thinks",
    "Con tableta": "With a tablet",
    "Señala": "Points",
    "Esta foto trae sus finales": "This photo comes with its endings",
    "En el banco hay dos fotos de la misma escena: cómo acaba si va bien y si va mal.": "The library has two photos of the same scene: how it ends if it goes well and if it goes badly.",
    "Ponerlas": "Use them",
    "Foto puesta en el final.": "Photo added to the ending.",
    "Fotos puestas en los finales.": "Photos added to the endings.",
    "Nombre y descripción": "Name and description",
    "Nombre en el recorrido": "Name in the path",
    "Descripción de la foto": "Photo description",
    "Es decorativa (no aporta información)": "It is decorative (it adds no information)",
    "No recortar: entera": "Do not crop: whole",
    "Usar la misma foto de antes": "Use the same photo as before",
    "Se dibuja solo. Pulsa una foto para ir a su guion.": "It draws itself. Press a photo to go to its script.",
    "El guion está vacío": "The script is empty",
    "Falta el texto de una pregunta": "A question’s text is missing",
    "Hay respuestas sin texto": "Some answers have no text",
    "Falta decir cómo acaba un final": "An answer does not say how it ends",
    "Hay finales sin «Por qué»": "Some endings have no “Why”",
    "Frase añadida.": "Line added.",
    "Persona 1": "Person 1",
    "Persona 2": "Person 2",
    "Conversaciones": "Conversations",
    "diálogo · bocadillos · decisión": "dialogue · speech bubbles · decision",
    "Previsualizar": "Preview",
    "Hay cambios sin guardar": "There are unsaved changes",
    "Subir un fondo": "Upload a background",
    "Subir una persona": "Upload a person",
    "Subir un objeto": "Upload an object",
    "Historias de Lienzoo Stories en tu curso.": "Add stories from Lienzoo Stories to your course.",
    "Crea la historia en": "Create the story in",
    ", con personajes dibujados, y descárgala con «Exportar › Para Lienzoo». Después, ponla en tu curso con «+ Añadir diapositiva» › «Historia de Stories». El alumno elige qué hacer sin salir del curso. Cuando llega a un final, la diapositiva cuenta como vista.": ", with drawn characters, and download it with “Export › For Lienzoo”. Then add it to your course with “+ Add slide” › “Story from Stories”. Learners choose what to do without leaving the course. When they reach an ending, the slide counts as viewed.",
    "Vídeo dentro de las conversaciones.": "Video inside conversations.",
    "Cada escena puede ser una foto con bocadillos o un vídeo. Cuando acaba el vídeo, el alumno elige y su respuesta le lleva a otra escena. Además, puedes decir si un final es bueno, se puede mejorar o no ha salido bien, y cuántos intentos tiene cada pregunta de repaso.": "Each scene can be a photo with speech bubbles or a video. When the video ends, the learner makes a choice and their answer leads to another scene. You can also say whether an ending is good, could be better or didn’t go well, and how many attempts each practice question allows.",
    "Repetir una decisión o una conversación.": "Repeat a decision or a conversation.",
    "Al final de cada respuesta de una decisión, el alumno lee el mensaje y, con «↺ Repetir», junto a «Siguiente», puede hacerla otra vez. En las conversaciones, lo hace con «Repetir la conversación», sobre la foto (menos en un buen final). Además, en el modo accesible el logo y las líneas de la plantilla quedan dentro de la diapositiva, y el lector de pantalla oye una sola vez que el navegador no tiene voz.": "At the end of each answer to a decision, the learner reads the message and can try again with “↺ Redo”, next to “Next”. In conversations, they use “Repeat the conversation”, on the photo (except on a good ending). Also, in accessible mode the template’s logo and lines stay inside the slide, and the screen reader hears only once that the browser has no voice.",
    "Avatares que hablan y narración en tus diapositivas.": "Talking avatars and narration on your slides.",
    "Clara, una presentadora dibujada, habla con la voz que elijas, mueve la boca y parpadea, en las conversaciones o en una diapositiva. Las diapositivas con maqueta o de lienzo libre pueden llevar su narración (la voz del navegador o tu audio) y, con maqueta, el texto puede aparecer a la vez que la voz. Además, maquetas de título fino, tipografías propias con negrita y cursiva, y mejoras del curso para teclado y lector de pantalla.": "Clara, a drawn presenter, speaks with the voice you choose, moves her lips and blinks, in conversations or on a slide. Slides with a layout or a free canvas can have their own narration (the browser’s voice or your audio), and on layout slides the text can appear along with the voice. Also: thin title layouts, your own fonts with bold and italics, and course improvements for keyboard and screen reader users.",
    "Cursos más accesibles y un final que dice qué falta.": "More accessible courses and an ending that says what is missing.",
    "Toda la letra del curso tiene 14 px como mínimo y todo lo que se pulsa, 44 px, también en el móvil. Si al alumno le falta alguna página, la pantalla final le dice cuáles son y le lleva a cada una. En las conversaciones, cada persona puede tener su voz y aparece con un fundido suave.": "All the text in the course is at least 14 px and everything you tap or click is at least 44 px, on mobile too. If the learner has pages left, the final screen says which ones and takes them to each one. In conversations, each person can have their own voice and fades in softly.",
    "Conversaciones con foto.": "Conversations with a photo.",
    "Dos o más personas hablan en bocadillos sobre una foto y el alumno elige qué decir: cada opción lleva a otra escena, hasta un final que explica qué ha pasado y por qué. Pon el fondo, las personas con su postura en cada frase y los objetos. Con voz si quieres.": "Two or more people talk in speech bubbles over a photo and the learner chooses what to say: each option leads to another scene, up to an ending that explains what happened and why. Add the background, the people with their pose on each line and the objects. With voice if you like.",
    "Si responde: ": "If they answer: "
  });
  D.patterns.unshift(
    [/^Se mueven todas las de (.+)\.$/, "All of %1’s lines move."],
    [/^Escena de la respuesta ([A-D])$/, "Scene for answer %1"],
    [/^Respuesta ([A-D])$/, "Answer %1"],
    [/^¿Quitar la respuesta ([A-D])\?$/, "Remove answer %1?"],
    [/^Quitar la respuesta ([A-D])$/, "Remove answer %1"],
    [/^Voz de (.+)$/, "Voice of %1"],
    [/^Escuchar a (.+)$/, "Listen to %1"],
    [/^Postura de (.+)$/, "Pose of %1"],
    [/^Capa de (.+)$/, "Layer of %1"],
    [/^Agrandar o reducir el objeto$/, "Enlarge or shrink the object"],
    [/^Agrandar o reducir (.+)$/, "Enlarge or shrink %1"],
    [/^(.+): quitado de la escena\.$/, "%1: removed from the scene."],
    [/^(.+): en la escena\. Arrástralo a su sitio\.$/, "%1: in the scene. Drag it into place."],
    [/^(\d+) frases añadidas\.$/, "%1 lines added."],
    [/^(.+), (Duda|Contento|Enfadado|Explica|Saluda|Pulgar arriba|Con cartel|Con megáfono|Piensa|Con tableta|Señala)$/, "%1, $2"],
    [/^(.+)\. (Con pregunta|Sigue|Final: buena|Final: mejorable|Final: mala|Falta el final)$/, "%1. $2"],
    [/^¿Las pongo en la respuesta que acaba\? (.+)$/, "Shall I put them in the answer that ends the conversation? %1"],
    [/^¿Las pongo en las respuestas que acaban\? (.+)$/, "Shall I put them in the answers that end the conversation? %1"]
  );
  D.frags.push([" · Falta el «Por qué»", " · The “Why” is missing"], [" · con audio", " · with audio"]);
  Object.assign(D.exact, {
    "Mejor una imagen sin fondo (PNG o WebP): la persona se pone encima del fondo de la escena.": "Use an image without a background (PNG or WebP) if you can: the person is placed on top of the scene background.",
    "Nombre de la escena": "Scene name",
    "Borrar la escena": "Delete the scene",
    "Escena sin nombre": "Unnamed scene",
    "Escenas": "Scenes",
    "Se llega desde": "Comes from",
    "Sin enlazar: ninguna opción lleva a esta escena y no se exporta.": "Not linked: no option leads to this scene, so it is not exported.",
    "Sin enlazar": "Not linked",
    "Falta un destino": "A destination is missing",
    "Final": "Ending",
    "+ Añadir frase": "+ Add line",
    "Añadir aquí una frase": "Add a line here",
    "Intro añade otra frase. Puedes pegar el diálogo entero, una línea por frase («Nombre: texto»).": "Enter adds another line. You can paste the whole dialogue, one line each (“Name: text”).",
    "Quién habla": "Who is speaking",
    "+ Añadir persona…": "+ Add person…",
    "Esta escena acaba con:": "This scene ends with:",
    "Pregunta quitada: la escena acaba con un final.": "Question removed: the scene now ends with an ending.",
    "Lleva a": "Leads to",
    "lleva a": "leads to",
    "Elige escena…": "Choose a scene…",
    "+ Nueva escena": "+ New scene",
    "Ir a la escena": "Go to the scene",
    "+ Otra opción": "+ Another option",
    "Falta elegir la escena": "No scene chosen yet",
    "Qué ha pasado y por qué": "What happened and why",
    "Lo lee el alumno al terminar. No se califica.": "Learners read it at the end. It is not scored.",
    "Di qué ha pasado, por qué, y qué probar la próxima vez.": "Say what happened, why, and what to try next time.",
    "Esta opción todavía no lleva a ninguna escena.": "This option does not lead to any scene yet.",
    "Escena borrada.": "Scene deleted.",
    "Se borra su frase.": "Its line is deleted.",
    "Las opciones que llevaban a ella quedan sin escena.": "The options that led to it are left without a scene.",
    "Puedes recuperarlo con Deshacer (Ctrl+Z).": "You can recover it with Undo (Ctrl+Z).",
    "Falta el fondo": "The background is missing",
    "Objetos": "Objects",
    "Foto con personas": "Photo with people",
    "Tu imagen": "Your image",
    "Fondo quitado. Puedes recuperarlo con Deshacer (Ctrl+Z).": "Background removed. You can recover it with Undo (Ctrl+Z).",
    "Fondo liso.": "Plain background.",
    "en la foto": "in the photo",
    "+ Añadir a la escena": "+ Add to the scene",
    "Falta la imagen · Elegir": "Image missing · Choose image",
    "+ Añadir persona": "+ Add person",
    "+ Añadir objeto": "+ Add object",
    "Las personas de la foto hablan desde la foto. Para cambiar su emoción en cada frase, elige un fondo sin personas y añádelas.": "The people in the photo speak from the photo. To change their emotion in each line, choose a background without people and add them.",
    "Pulsa una persona, un objeto o el bocadillo en la escena para moverlo o ponerlo delante o detrás. La emoción de cada frase se elige en el guion.": "Press a person, an object or the speech bubble in the scene to move it or bring it forward or back. Each line’s emotion is chosen in the script.",
    "Nombre": "Name",
    "Voz": "Voice",
    "Automática · voz grave": "Automatic · lower voice",
    "Automática · voz aguda": "Automatic · higher voice",
    "no está en este equipo": "not on this computer",
    "Salen las voces de tu navegador en el idioma del curso. Si el alumno no tiene esa voz en su equipo, suena la más parecida (mismo idioma). Si subes un audio a una frase, manda el audio.": "These are your browser’s voices in the course language. If the learner does not have that voice on their device, the closest one (same language) plays. If you upload audio to a line, the audio is used.",
    "Este navegador no tiene voces instaladas en el idioma del curso: suena la voz automática del equipo del alumno, si la tiene. Puedes subir un audio a cada frase.": "This browser has no voices installed in the course language: the automatic voice on the learner’s device plays, if there is one. You can upload audio to each line.",
    "Voz grave (hombre)": "Lower voice (male)",
    "Voz aguda (mujer)": "Higher voice (female)",
    "El navegador no siempre tiene una voz de hombre y otra de mujer: a veces es la misma, más grave o más aguda.": "The browser does not always have a male and a female voice: sometimes it is the same voice, lower or higher.",
    "Quitar de esta escena": "Remove from this scene",
    "Borrar de toda la conversación": "Delete from the whole conversation",
    "Ya hay una persona con ese nombre.": "There is already a person with that name.",
    "El nombre no puede quedar vacío.": "The name cannot be empty.",
    "Nombre cambiado en todas sus frases.": "Name changed in all their lines.",
    "Imagen cambiada.": "Image changed.",
    "Emoción": "Emotion",
    "Alegría": "Happy",
    "Enfado": "Angry",
    "Preocupación": "Worried",
    "Borrar su frase": "Delete their line",
    "Borrar sus frases": "Delete their lines",
    "Frases añadidas.": "Lines added.",
    "Se dibuja solo. Pulsa una escena para ir a su guion.": "It draws itself. Press a scene to go to its script.",
    "Falta la foto o el fondo de la primera escena": "The first scene has no photo or background",
    "Hay una escena sin frases": "One scene has no lines",
    "Hay escenas sin frases": "Some scenes have no lines",
    "Hay opciones sin texto": "Some options have no text",
    "Hay opciones sin escena": "Some options lead to no scene",
    "Falta el final de una escena": "A scene has no ending",
    "Hay una escena sin enlazar: no se exporta": "One scene is not linked: it is not exported",
    "Hay escenas sin enlazar: no se exportan": "Some scenes are not linked: they are not exported",
    "Falta la imagen de más personas": "Other people have no image either",
    "Ver todo": "See all",
    "Elegir fondo": "Choose background",
    "Elegir persona": "Choose person",
    "Elegir objeto": "Choose object",
    "Filtrar las personas": "Filter people",
    "Más de 55": "Over 55",
    "Liso (sin foto)": "Plain (no photo)",
    "con personas": "with people",
    "Elige una persona para ver sus emociones.": "Choose a person to see their emotions.",
    "Banco de Lienzoo. Licencia libre: puedes usarla en tus cursos.": "Lienzoo library. Free licence: you can use it in your courses.",
    "Sin imagen": "No image",
    "Poner de fondo": "Set as background",
    "Añadir a la escena": "Add to the scene",
    "Usar esta imagen": "Use this image",
    "Ya está en la conversación": "Already in the conversation",
    "Esta persona ya está en la conversación: elige otra.": "This person is already in the conversation: choose another one.",
    "Emociones": "Emotions",
    "Girar": "Flip",
    "Imagen girada.": "Image flipped.",
    "Postura": "Pose",
    "De pie": "Standing",
    "De frente": "Facing front",
    "Sentada": "Sitting",
    "Con objeto": "With an object",
    "Escribiendo": "Writing",
    "Mirando el móvil": "Looking at the phone",
    "Al teléfono": "On the phone",
    "Con la tableta": "With the tablet",
    "Elige una persona para ver sus posturas.": "Choose a person to see their poses.",
    "Pulsa una persona para ver sus posturas y elegir una.": "Select a person to see their poses and choose one.",
    "← Todas las personas": "← All people",
    "Filtrar los objetos": "Filter objects",
    "Tienda": "Shop",
    "Oficina": "Office",
    "Sanidad": "Healthcare",
    "Almacén": "Warehouse",
    "Formación": "Training",
    "Hostelería": "Hospitality",
    "Compliance": "Compliance",
    "Imagen sin girar.": "Image back to normal.",
    "En una silla": "Sitting",
    "Las personas de la foto hablan desde la foto. Para cambiar su postura en cada frase, elige un fondo sin personas y añádelas.": "The people in the photo speak from the photo. To change their pose in each line, choose a background without people and add them.",
    "Elige una imagen para ver su descripción y su licencia.": "Choose an image to see its description and licence.",
    "Realistas": "Realistic",
    "Ilustradas": "Illustrated",
    "Filtrar por estilo": "Filter by style",
    "De lado": "Side view",
    "En la mesa": "At the table",
    "Con fallos": "With errors",
    "Todo listo": "All set",
    "Sin esto el curso no se puede exportar.": "The course can’t be exported until this is fixed.",
    "Nada que arreglar.": "Nothing to fix.",
    "El curso se puede exportar.": "The course can be exported.",
    "está vacía": "is empty",
    "la diapositiva está vacía. Añade contenido o quítala.": "the slide is empty. Add content or remove it.",
    "está vacía. Añade contenido o quítala.": "it is empty. Add content or remove it.",
    "Está vacía": "It is empty",
    "Ir al primer fallo": "Go to the first error",
    "Pesa más de 50 MB: tardará en subirse y en abrirse": "The course is over 50 MB: it will take a while to upload and to open",
    "Web (HTML5)": "Web (HTML5)",
    "Para colgar en tu web. Sin plataforma: no recoge la nota.": "To publish on your own website. Without a platform, scores aren’t recorded.",
    "Web descargada": "Web version downloaded",
    "¡Tu web está lista!": "Your web version is ready!",
    "Descomprímelo y sube la carpeta entera a tu web: el curso empieza en index.html. Sin plataforma no se guardan la nota ni por dónde va cada alumno.": "Unzip it and upload the whole folder to your website: the course starts at index.html. Without a platform, scores and each learner’s progress aren’t saved.",
    "Creando la web": "Creating the web version",
    "Web lista": "Web version ready",
    "No se ha podido crear la web": "The web version could not be created",
    "Descargar la web": "Download the web version",
    "Cada idioma es una web aparte, para colgarla en tu web. Sin plataforma no se guarda la nota.": "Each language is a separate web version to publish on your own website. Without a platform, scores aren’t recorded.",
    "Un .zip con una web por idioma dentro.": "A .zip with one web version per language inside.",
    "La hemos reducido para que el curso pese menos.": "We’ve shrunk it so the course file stays small.",
    "Para empezar": "Get started",
    "Tus últimas": "Recently used",
    "Recomendadas para empezar": "Recommended to get started",
    "Una idea y su imagen.": "An idea and its picture.",
    "Un proceso, paso a paso.": "A process, step by step.",
    "De repaso o con nota.": "For review or graded.",
    "El alumno elige qué decir.": "The learner chooses what to say.",
    "Pregunta delante, respuesta detrás.": "Question on the front, answer on the back.",
    "Lo que hay que recordar.": "What to remember.",
    "Tu vídeo, con subtítulos.": "Your video, with subtitles."
  });
  D.patterns.unshift(
    [/^(\d+) imágenes · (.+)$/, "%1 images · %2"],
    [/^(\d+) imágenes$/, "%1 images"],
    [/^1 imagen$/, "1 image"],
    [/^(\d+) fondos$/, "%1 backgrounds"],
    [/^(\d+) objetos$/, "%1 objects"],
    [/^(.+), (\d+) posturas · ya está en la conversación$/, "%1, %2 poses · already in the conversation"],
    [/^(.+), 1 postura · ya está en la conversación$/, "%1, 1 pose · already in the conversation"],
    [/^(.+), (\d+) posturas$/, "%1, %2 poses"],
    [/^(.+), 1 postura$/, "%1, 1 pose"],
    [/^(\d+) posturas$/, "%1 poses"],
    [/^1 postura$/, "1 pose"],
    [/^(\d+) personas · pulsa una para ver sus posturas$/, "%1 people · select one to see their poses"],
    [/^Postura de (.+)$/, "Pose of %1"],
    [/^Falta la imagen de (.+) en la escena «(.+)»$/, "%1 has no image in the scene «%2»"],
    [/^(.+) · con personas$/, "$1 · with people"],
    [/^Ficha de (.+)$/, "%1’s card"],
    [/^Emoción de (.+)$/, "Emotion of %1"],
    [/^Opción ([A-D])$/, "Option %1"],
    [/^Opción ([A-D]): lleva a$/, "Option %1: leads to"],
    [/^Quitar la opción ([A-D])$/, "Remove option %1"],
    [/^¿Quitar la opción ([A-D])\?$/, "Remove option %1?"],
    [/^Fondo: (.+)\. Cambiar$/, "Background: $1. Change"],
    [/^(.+), en la foto\. Abrir su ficha$/, "%1, in the photo. Open their card"],
    [/^(.+), no está en esta escena\. Abrir su ficha$/, "%1, not in this scene. Open their card"],
    [/^(.+)\. Abrir su ficha$/, "%1. Open their card"],
    [/^Quitar a (.+) de esta escena$/, "Remove %1 from this scene"],
    [/^Quitar (.+) de esta escena$/, "Remove %1 from this scene"],
    [/^(.+): quitado de esta escena\. Sus frases se quedan\.$/, "%1: removed from this scene. Their lines stay."],
    [/^(.+): borrada de la conversación\.$/, "%1: deleted from the conversation."],
    [/^(.+): en la escena\. Escribe su nombre\.$/, "%1: in the scene. Type their name."],
    [/^(.+), (Normal|Alegría|Duda|Enfado|Preocupación|Explica|Saluda)$/, "%1, $2"],
    [/^¿Borrar la escena «(.+)»\?$/, "Delete the scene “%1”?"],
    [/^Se borran sus (\d+) frases\.$/, "Its %1 lines are deleted."],
    [/^¿Borrar a (.+)\?$/, "Delete %1?"],
    [/^(.+) tiene 1 frase\. Pásala a otra persona o bórrala\.$/, "%1 has 1 line. Give it to another person or delete it."],
    [/^(.+) tiene (\d+) frases\. Pásalas a otra persona o bórralas\.$/, "%1 has %2 lines. Give them to another person or delete them."],
    [/^Pasarla a (.+)$/, "Give it to %1"],
    [/^Pasarlas a (.+)$/, "Give them to %1"],
    [/^Escena nueva: (.+)\. Escribe qué contestan\.$/, "New scene: %1. Type the reply."],
    [/^Como mucho, (\d+) escenas\.$/, "Up to %1 scenes."],
    [/^Imagen de (.+)$/, "Image of %1"],
    [/^Foto de la escena «(.*)»$/, "Photo of the scene “%1”"],
    [/^(.+)\. (Con pregunta|Falta un destino|Final|Final · bien|Final · a medias|Final · mal|Falta el final|Sin enlazar)\. Se llega desde (.+)$/, "%1. $2. Comes from %3"],
    [/^(.+)\. (Con pregunta|Falta un destino|Final|Final · bien|Final · a medias|Final · mal|Falta el final|Sin enlazar)$/, "%1. $2"],
    [/^(.+), (\d+) emociones · ya está en la conversación$/, "%1, %2 emotions · already in the conversation"],
    [/^(.+), 1 emoción · ya está en la conversación$/, "%1, 1 emotion · already in the conversation"],
    [/^(.+), (\d+) emociones$/, "%1, %2 emotions"],
    [/^(.+), 1 emoción$/, "%1, 1 emotion"],
    [/^(\d+) emociones$/, "%1 emotions"],
    [/^1 emoción$/, "1 emotion"],
    [/^(\d+) personas · pulsa una para ver sus emociones$/, "%1 people · select one to see their emotions"],
    [/^(\d+) fondos · y el fondo liso$/, "%1 backgrounds, plus the plain background"],
    [/^(\d+) objetos · sin fondo$/, "%1 objects · transparent background"],
    [/^1 fondo · y el fondo liso$/, "1 background, plus the plain background"],
    [/^1 fondo$/, "1 background"],
    [/^1 objeto · sin fondo$/, "1 object · transparent background"],
    [/^1 objeto$/, "1 object"],
    [/^1 imagen · (.+)$/, "1 image · %1"],
    [/^1 persona · pulsa una para ver sus posturas$/, "1 person · select it to see their poses"],
    [/^Hay que arreglar · (\d+)$/, "To fix · %1"],
    [/^Conviene revisar · (\d+)$/, "Worth checking · %1"],
    [/^Ver los (\d+)$/, "See all %1"],
    [/^El curso tiene (\d+) preguntas\. El máximo es 100 \(es el límite de datos que guarda un LMS con SCORM 1\.2\)\.$/, "The course has %1 questions. The maximum is 100 (it is the most data an LMS can store with SCORM 1.2)."]
  );
  D.ctx = D.ctx || {};
  D.ctx["conversa"] = Object.assign(D.ctx["conversa"] || {}, { "Frase": "Line" });
  D.ctx["emocion"] = Object.assign(D.ctx["emocion"] || {}, { "Normal": "Neutral" });
  D.ctx["emocion"] = Object.assign(D.ctx["emocion"] || {}, { "Explica": "Explaining", "Saluda": "Greeting" });
  D.ctx["figura"] = Object.assign(D.ctx["figura"] || {}, { "Detrás": "Behind", "Delante": "In front" });
  D.ctx["sit"] = Object.assign(D.ctx["sit"] || {}, { "Casa": "Home", "Oficina": "Office", "Hostelería": "Hospitality" });
  D.ctx["edad"] = Object.assign(D.ctx["edad"] || {}, { "20–35": "20–35", "35–55": "35–55" });
  Object.assign(D.exact, {
    "Avatares": "Avatars",
    "Expresión": "Expression",
    "Este avatar ya está en la conversación: elige otro.": "This avatar is already in the conversation: choose another one.",
    "Elige un avatar para ver cómo es.": "Choose an avatar to see what it looks like.",
    "Habla con la voz que elijas en su ficha: mueve la boca, parpadea y hace gestos suaves. En el modo accesible se queda quieto.": "The avatar speaks with the voice you choose on its card: its lips move, it blinks and it makes gentle gestures. In accessible mode it stays still."
  });
  D.patterns.push(
    [/^(\d+) avatares · hablan y mueven la boca$/, "%1 avatars · they talk and move their lips"],
    [/^1 avatar · habla y mueve la boca$/, "1 avatar · it talks and moves its lips"],
    [/^(.+) · ya está en la conversación$/, "%1 · already in the conversation"],
    [/^Expresión de (.+)$/, "Expression of %1"]
  );
  D.help = { base: "/en/help/", slugs: { "primeros-pasos": "getting-started", "importar-pdf": "import-pdf", "importar-powerpoint": "import-powerpoint", "elementos": "elements", "exportar": "export", "subir-a-lms": "upload-to-lms", "privacidad": "privacy", "configuracion": "settings", "maquetas": "layouts", "diseno": "design", "problemas-frecuentes": "troubleshooting", "que-hace-la-herramienta": "what-the-tool-does", "plantilla-del-curso": "course-template", "curso-en-varios-idiomas": "course-in-several-languages" },
    anchors: { "configuracion#recorrido": "how-navigated", "privacidad#asistente": "assistant" } };
  Object.assign(D.exact, {"Narración": "Narration", "Qué se oye": "What you hear", "Quitar el audio": "Remove the audio", "Quitar la narración": "Remove the narration", "Quitar el avatar": "Remove the avatar", "Automática": "Automatic", "Avatar": "Avatar", "Sin marco": "No frame", "Recuadro": "Rectangle", "Solo voz": "Voice only", "Del banco": "From the library", "Subir imagen": "Upload image", "Peinado": "Hairstyle", "Pelo": "Hair colour", "Americana": "Jacket colour", "Coleta": "Ponytail", "Recogido": "Updo", "Cobrizo": "Copper", "Castaño": "Brown", "Rubio": "Blonde", "Marengo": "Charcoal", "Marino": "Navy", "Burdeos": "Burgundy", "Cambiar de avatar": "Change avatar", "Cambiar de maqueta": "Change layout", "Un color del tema del curso": "A colour from the course theme", "Un fondo del banco de Lienzoo": "A background from the Lienzoo library", "Una imagen tuya": "An image of your own", "Quita el dibujo y deja la narración": "Removes the drawing and keeps the narration", "Audio de la diapositiva: tu voz o la del navegador": "Slide audio: your voice or the browser’s", "Lo que dice el avatar (una sola voz por diapositiva)": "What the avatar says (one voice per slide)", "Es la narración de esta diapositiva: una sola voz. Mientras falte su texto o su audio, el avatar solo parpadea y no habla.": "It is this slide’s narration: a single voice. While its text or audio is missing, the avatar only blinks and does not speak.", "Escribe lo que dice el audio: el alumno tiene que poder leerlo.": "Write what the audio says: learners must be able to read it.", "Escribe primero qué se oye.": "First write what you hear.", "Sin voz en este equipo": "No voice on this device", "Audio añadido. El audio manda sobre la voz del navegador.": "Audio added. The audio takes priority over the browser voice.", "Audio quitado: suena la voz del navegador.": "Audio removed: the browser voice plays.", "Avatar añadido. Escribe a la derecha qué dice.": "Avatar added. On the right, write what it says.", "Avatar girado.": "Avatar flipped.", "Avatar sin girar.": "Avatar not flipped.", "Avatar quitado. Ctrl+Z para deshacer.": "Avatar removed. Ctrl+Z to undo.", "Narración quitada. Ctrl+Z para deshacer.": "Narration removed. Ctrl+Z to undo.", "Solo voz: el avatar se quita y queda la narración. Ctrl+Z para deshacer.": "Voice only: the avatar is removed and the narration stays. Ctrl+Z to undo.", "El avatar no cabe aquí": "The avatar doesn’t fit here", "El avatar solo se puede poner en diapositivas de 1 o 2 bloques. Aquí puedes añadir una narración con el botón «Narración».": "The avatar can only go on slides with 1 or 2 blocks. Here you can add a narration with the “Narration” button.", "Ya hay un avatar": "There is already an avatar", "Solo puede hablar un avatar por diapositiva.": "Only one avatar can speak per slide.", "No se ha podido añadir el avatar": "The avatar could not be added", "No se ha podido preparar el avatar": "The avatar could not be prepared", "Vuelve a probar. Si sigue sin salir, recarga la página.": "Try again. If it still doesn’t work, reload the page.", "No se ha podido preparar el avatar. Vuelve a probar.": "The avatar could not be prepared. Try again.", "El avatar no cabe con 3 bloques: se quitará y se quedará solo su voz (la narración). Puedes deshacerlo con Ctrl+Z.": "The avatar doesn’t fit on a slide with 3 blocks: it will be removed and only its voice (the narration) will stay. You can undo it with Ctrl+Z.", "El avatar no cabe con 3 bloques: se quitará (no tiene «Qué dice», así que no queda ninguna voz). Puedes deshacerlo con Ctrl+Z.": "The avatar doesn’t fit on a slide with 3 blocks: it will be removed (it has no “What they say”, so no voice is left). You can undo it with Ctrl+Z.", "Audio de la narración sin su texto: escríbelo para que el alumno pueda leerlo": "Narration audio without its text: write it so learners can read it"});
  D.patterns.push([/^Avatar · (.+)$/, "Avatar · %1"]);
  D.patterns.push([/^Forma «(Sin marco|Círculo|Recuadro|Solo voz)»$/, "Shape “$1”"]);
  D.patterns.push([/^Forma: (Sin marco|Círculo|Recuadro)\.$/, "Shape: $1."]);
  D.patterns.push([/^Fondo: (Ninguno|Color|Del banco|Subir imagen)\.$/, "Background: $1."]);
  D.patterns.push([/^(Peinado|Pelo|Americana): (Coleta|Recogido|Cobrizo|Castaño|Rubio|Negro|Marengo|Marino|Burdeos)\.$/, "$1: $2."]);
  Object.assign(D.exact, { "Ropa": "Clothes" });
  D.patterns.push([/^Ropa: (.+)\.$/, "Clothes: %1."]);
  D.patterns.push([/^Audio: (.+)\. Manda sobre la voz del navegador\.$/, "Audio: %1. It takes priority over the browser voice."]);
  D.patterns.push([/^Los avatares añaden unos (\d+) KB al curso: en un móvil lento tardará más en abrirse$/, "The avatars add about %1 KB to the course: it will take longer to open on a slow phone"]);
  D.patterns.push([/^Maqueta cambiada: (.+)\. El avatar no cabe con 3 bloques: se queda solo su voz \(la narración\)\.$/, "Layout changed: $1. The avatar doesn’t fit on a slide with 3 blocks: only its voice (the narration) stays."]);
  Object.assign(D.exact, {"Mostrar el texto a la vez que la voz": "Show the text along with the voice", "«Siguiente» al terminar la voz": "“Next” when the voice ends", "La voz lee la diapositiva trozo a trozo y cada viñeta o párrafo aparece al empezar a leerlo. Con el audio subido, el reparto del tiempo es aproximado (según lo largo de cada trozo).": "The voice reads the slide piece by piece and each bullet or paragraph appears when it starts reading it. With uploaded audio, the timing is approximate (based on the length of each piece).", "La voz lee la diapositiva trozo a trozo y cada viñeta o párrafo aparece al empezar a leerlo. Si escribes «Qué se oye», se dice antes, con solo el título a la vista.": "The voice reads the slide piece by piece and each bullet or paragraph appears when it starts reading it. If you write “What you hear”, it is said first, with only the title showing.", "Manda sobre la voz del navegador.": "It takes priority over the browser voice.", "Audio:": "Audio:"});
  Object.assign(D.exact, {"1 · Qué dice la voz": "1 · What the voice says", "Lee el texto de la diapositiva": "Reads the slide text", "Título y viñetas, en orden.": "Title and bullets, in order.", "El texto de la página, en orden.": "The page text, in order.", "Consejo: si la voz lee lo mismo que se ve, mejor que el texto aparezca con la voz.": "Tip: if the voice reads what is on screen, it is better for the text to appear with the voice.", "Lee otro texto que escribo yo": "Reads a different text that I write", "Sale una casilla para escribirlo.": "A box appears where you can type it.", "Escribe lo que dirá la voz": "Write what the voice will say", "Uso un audio que subo yo": "I use an audio file I upload", "Y escribes su texto, para quien no oye.": "And you write its text for people who can’t hear it.", "Texto del audio, para quien no oye": "Text of the audio, for people who can’t hear it", "Falta el texto.": "The text is missing.", "Sin audio todavía.": "No audio yet.", "Audio quitado.": "Audio removed.", "2 · Cómo aparece el texto": "2 · How the text appears", "Todo a la vista desde el principio": "Everything visible from the start", "Como hoy.": "As it works now.", "Cada viñeta aparece cuando la voz la lee": "Each bullet appears when the voice reads it", "El ritmo lo marca la voz. Recomendado.": "The voice sets the pace. Recommended.", "Con otro texto o con audio, las viñetas aparecen repartidas a lo largo de la locución según su longitud: es aproximado.": "With another text or with audio, the bullets appear spread across the narration according to their length: it is approximate.", "Esperar a que acabe la voz para pasar a la siguiente": "Wait for the voice to finish before moving on", "«Mostrar todo» también deja pasar. En modo accesible nunca espera.": "“Show all” also lets you move on. In accessible mode it never waits.", "En el lienzo libre el texto no puede aparecer con la voz. Usa una diapositiva con maqueta.": "On the free canvas the text cannot appear with the voice. Use a slide with a layout."});
  Object.assign(D.exact, {
    "Negrita cursiva": "Bold italic",
    "Subir la negrita": "Upload bold",
    "Subir la cursiva": "Upload italic",
    "Si no subes negrita o cursiva, el navegador las imita.": "If you don’t upload bold or italic, the browser imitates them.",
    "Así se ve:": "This is how it looks:",
    "texto normal,": "normal text,",
    "negrita": "bold",
    "y": "and",
    "cursiva": "italic"
  });
  D.patterns.push([/^Cambiar la normal de «(.+)»$/, "Change regular for “%1”"]);
  D.patterns.push([/^Cambiar la negrita de «(.+)»$/, "Change bold for “%1”"]);
  D.patterns.push([/^Cambiar la cursiva de «(.+)»$/, "Change italic for “%1”"]);
  D.patterns.push([/^Cambiar la negrita cursiva de «(.+)»$/, "Change bold italic for “%1”"]);
  D.patterns.push([/^Subir la negrita de «(.+)»$/, "Upload bold for “%1”"]);
  D.patterns.push([/^Subir la cursiva de «(.+)»$/, "Upload italic for “%1”"]);
  D.patterns.push([/^Subir la negrita cursiva de «(.+)»$/, "Upload bold italic for “%1”"]);
  D.patterns.push([/^Archivos de «(.+)»$/, "Files of “%1”"]);
  D.patterns.push([/^Normal de «(.+)»: (.+)\. Ctrl\+Z para deshacer\.$/, "Regular uploaded for “%1”: %2. Ctrl+Z to undo."]);
  D.patterns.push([/^(Normal|Negrita|Cursiva|Negrita cursiva) de «(.+)»: (.+)\. Ctrl\+Z para deshacer\.$/, "$1 uploaded for “%2”: %3. Ctrl+Z to undo."]);
  D.exact["Hasta que la subas, la negrita de esta tipografía no se ve."] = "Until you upload it, this font’s bold doesn’t show.";
  D.frags.push.apply(D.frags, [["título fino y un bloque", "thin title and one block"], ["título fino y dos columnas", "thin title and two columns"], ["título fino, párrafo corto (14 %) y dos columnas", "thin title, short paragraph (14%) and two columns"], ["título fino, párrafo corto (14%) y dos columnas", "thin title, short paragraph (14%) and two columns"], ["título fino, párrafo corto (14 %) y tres columnas", "thin title, short paragraph (14%) and three columns"], ["título fino, párrafo corto (14%) y tres columnas", "thin title, short paragraph (14%) and three columns"], ["título fino, párrafo medio (22 %) y dos columnas", "thin title, medium paragraph (22%) and two columns"], ["título fino, párrafo medio (22%) y dos columnas", "thin title, medium paragraph (22%) and two columns"], ["título fino, párrafo medio (22 %) y tres columnas", "thin title, medium paragraph (22%) and three columns"], ["título fino, párrafo medio (22%) y tres columnas", "thin title, medium paragraph (22%) and three columns"], ["título fino, párrafo largo (30 %) y dos columnas", "thin title, long paragraph (30%) and two columns"], ["título fino, párrafo largo (30%) y dos columnas", "thin title, long paragraph (30%) and two columns"], ["título fino, párrafo largo (30 %) y tres columnas", "thin title, long paragraph (30%) and three columns"], ["título fino, párrafo largo (30%) y tres columnas", "thin title, long paragraph (30%) and three columns"]]);
  D.frags.push(["El avatar no cabe con 3 bloques: se ha quitado.", "The avatar doesn’t fit on a slide with 3 blocks: it has been removed."], ["El avatar no cabe con 3 bloques: se quitará y se quedará solo su voz (la narración).", "The avatar doesn’t fit on a slide with 3 blocks: it will be removed and only its voice (the narration) will stay."], ["El avatar no cabe con 3 bloques: se quitará (no tiene «Qué dice», así que no queda ninguna voz).", "The avatar doesn’t fit on a slide with 3 blocks: it will be removed (it has no “What they say”, so no voice is left)."]);
  D.exact["Se puede exportar · revisa 1 cosa"] = "Ready to export · check 1 thing";
  D.patterns.push([/^Se puede exportar · revisa (\d+) cosas$/, "Ready to export · check %1 things"]);
  D.exact["Subir la negrita cursiva"] = "Upload bold italic"; D.exact["Subir la normal"] = "Upload regular";
  D.patterns.push([/^Subir la normal de «(.+)»$/, "Upload regular for “%1”"]);
  Object.assign(D.exact, {
    "¿Cómo acaba?": "How does it end?",
    "Sin valorar (no sale nada)": "Not rated (nothing is shown)",
    "Bien (sale «Buen final»)": "Good (shows “Good ending”)",
    "A medias (sale «Se puede mejorar»)": "Mixed (shows “Could be better”)",
    "Mal (sale «No ha salido bien»)": "Bad (shows “It didn’t go well”)",
    "Final · bien": "Ending · good",
    "Final · a medias": "Ending · mixed",
    "Final · mal": "Ending · bad",
    "Final: bien.": "Ending: good.",
    "Final: a medias.": "Ending: mixed.",
    "Final: mal.": "Ending: bad.",
    "Final: sin valorar.": "Ending: not rated.",
    "En la foto": "In the photo",
    "Bocadillo a la izquierda.": "Bubble on the left.",
    "Bocadillo en el centro.": "Bubble in the middle.",
    "Bocadillo a la derecha.": "Bubble on the right."
  });
  D.ctx = Object.assign(D.ctx || {}, { foto: { "Centro": "Middle" } });
  Object.assign(D.exact, {
    "En esta escena hay:": "In this scene:",
    "Foto con bocadillos": "Photo with speech bubbles",
    "Otra escena": "Another scene",
    "Sigue en": "Continues in",
    "Sigue en otra": "Continues in another",
    "Falta el vídeo": "Video missing",
    "Subir un vídeo": "Upload a video",
    "Subir los subtítulos": "Upload the subtitles",
    "Sin subtítulos": "No subtitles",
    "Quitar los subtítulos": "Remove the subtitles",
    "Escrito": "Written",
    "Sin escribir": "Not written yet",
    "Cerrar el texto del vídeo": "Close the video text",
    "Editar el texto del vídeo": "Edit the video text",
    "Escribir el texto del vídeo": "Write the video text",
    "Lo que se dice en el vídeo": "What is said in the video",
    "Lo lee quien no puede ver u oír el vídeo.": "For anyone who can’t see or hear the video.",
    "Copiar de los subtítulos": "Copy from the subtitles",
    "Vídeo de la escena": "Scene video",
    "Escena de vídeo.": "Video scene.",
    "Escena de foto con bocadillos.": "Photo scene with speech bubbles.",
    "Al acabar, sigue en otra escena. Elige cuál.": "When it ends, it continues in another scene. Choose which one.",
    "Falta elegir la escena siguiente": "Next scene not chosen yet",
    "Falta elegir la escena siguiente.": "Next scene not chosen yet.",
    "No se ha podido añadir el vídeo": "The video couldn’t be added",
    "Añadiendo el vídeo": "Adding the video",
    "No es un vídeo MP4 ni WebM.": "It isn’t an MP4 or WebM video.",
    "Vídeo cambiado. Los subtítulos y el texto eran del anterior y se han quitado.": "Video replaced. The subtitles and the text belonged to the previous one and have been removed.",
    "Vídeo añadido a la escena.": "Video added to the scene.",
    "Subtítulos añadidos.": "Subtitles added.",
    "Subtítulos añadidos. Su texto se ha copiado en «Texto».": "Subtitles added. Their text has been copied to “Text”.",
    "Subtítulos quitados.": "Subtitles removed.",
    "Texto copiado de los subtítulos.": "Text copied from the subtitles.",
    "Portada del vídeo": "Video poster"
  });
  D.patterns.unshift(
    [/^MP4 o WebM, hasta (\d+) MB$/, "MP4 or WebM, up to %1 MB"],
    [/^Escena nueva: (.+)\. Sube su vídeo\.$/, "New scene: %1. Upload its video."],
    [/^«(.+)» no tiene subtítulos$/, "“%1” has no subtitles"],
    [/^(.+): falta el vídeo de la escena «(.+)»\. Súbelo o cambia la escena a foto\.$/, "$1: the video for the scene “%2” is missing. Upload it or change the scene to a photo."],
    [/^falta el vídeo de la escena «(.+)»\. Súbelo o cambia la escena a foto\.$/, "the video for the scene “%1” is missing. Upload it or change the scene to a photo."],
    [/^Con este vídeo el curso pasaría de (\d+) MB de vídeo \(ya lleva (.+)\)\. Usa un vídeo más ligero\.$/, "With this video the course would go over %1 MB of video (it already has %2). Use a lighter video."],
    [/^(.+)\. (Falta el vídeo|Sigue en otra)\. Se llega desde (.+)$/, "%1. $2. Comes from %3"],
    [/^(.+)\. (Falta el vídeo|Sigue en otra)$/, "%1. $2"]);
  D.ctx = Object.assign(D.ctx || {}, { video: { "Escribir": "Write" } });
  D.ctx = Object.assign(D.ctx || {}, { aparato: { "Girar": "Rotate" } });
  Object.assign(D.exact, {"Mira tu curso como en un móvil.": "See your course as it looks on a phone.", "La vista previa enseña el curso en ordenador, tablet o móvil, también girados, sin salir del editor.": "The preview shows the course on a computer, tablet or phone, in portrait or landscape, without leaving the editor."});
  Object.assign(D.exact, {"Ordenador": "Computer", "Tablet": "Tablet", "Ver en": "View on", "Vista en ordenador.": "Computer view.", "Vista en móvil, de pie.": "Phone view, portrait.", "Vista en móvil, en horizontal.": "Phone view, landscape.", "Vista en tablet, en horizontal.": "Tablet view, landscape.", "Vista en tablet, de pie.": "Tablet view, portrait."});
  Object.assign(D.exact, {
    "Historia de Stories": "Story from Stories",
    "Historia de Stories. Nuevo": "Story from Stories. New",
    "Personajes dibujados que hablan. La traes ya hecha de Stories.": "Drawn characters who talk. Make it in Stories, then add it here.",
    "personajes · caso · decisión": "characters · case · decision",
    "Pon en el curso una historia que ya tienes hecha en Lienzoo Stories.": "Add to the course a story you have already made in Lienzoo Stories.",
    "Arrastra aquí el archivo de tu historia": "Drag your story file here",
    "Suéltalo aquí": "Drop it here",
    "Leyendo la historia…": "Reading the story…",
    "Es el que descargas en Stories con **Exportar › Para Lienzoo**. Termina en .lzstories": "It’s the one you download in Stories with **Export › For Lienzoo**. It ends in .lzstories",
    "¿Aún no la tienes?": "Don’t have it yet?",
    "Hazla en Stories": "Make it in Stories",
    "Se abre en otra pestaña.": "Opens in another tab.",
    "Abrir Stories": "Open Stories",
    "«{a}» es el archivo editable de Stories.": "“{a}” is the editable Stories file.",
    "Sirve para seguir trabajando en Stories, pero no trae lo necesario para verse en un curso.": "It lets you keep working in Stories, but it doesn’t include what a course needs to show it.",
    "**Qué hacer:** ábrelo en Stories con «Archivo › Abrir archivo» y descárgalo con **Exportar › Para Lienzoo**.": "**What to do:** open it in Stories with “File › Open file” and download it with **Export › For Lienzoo**.",
    "«{a}» no es una historia de Stories.": "“{a}” isn’t a story from Stories.",
    "Aquí solo vale el archivo de una historia.": "Only a story file works here.",
    "**Qué hacer:** elige el que descargas en Stories con **Exportar › Para Lienzoo**. Termina en .lzstories.": "**What to do:** choose the one you download in Stories with **Export › For Lienzoo**. It ends in .lzstories.",
    "«{a}» no se ha podido leer.": "“{a}” couldn’t be read.",
    "Puede que la descarga se cortara o que el archivo esté incompleto.": "The download may have been cut off, or the file may be incomplete.",
    "**Qué hacer:** descárgalo otra vez en Stories con **Exportar › Para Lienzoo** y vuelve a traerlo.": "**What to do:** download it again in Stories with **Export › For Lienzoo** and add it here.",
    "«{a}» está hecho con una versión más nueva de Stories.": "“{a}” was made with a newer version of Stories.",
    "Esta página de Lienzoo todavía no sabe leerlo.": "This Lienzoo page can’t read it yet.",
    "**Qué hacer:** guarda tu curso, recarga la página (Ctrl+F5) y vuelve a traerlo.": "**What to do:** save your course, reload the page (Ctrl+F5) and add it again.",
    "«{a}» pesa demasiado.": "“{a}” is too big.",
    "El máximo es {m} MB por historia.": "The maximum is {m} MB per story.",
    "**Qué hacer:** quita audios o imágenes en Stories y descárgalo otra vez con **Exportar › Para Lienzoo**.": "**What to do:** remove audio or images in Stories and download it again with **Export › For Lienzoo**.",
    "«{a}» no cabe en este curso.": "“{a}” doesn’t fit in this course.",
    "Entre vídeos, audios e historias, un curso puede llevar {c} MB.": "A course can hold {c} MB of videos, audio and stories.",
    "**Qué hacer:** quita otro archivo del curso o usa una historia más ligera.": "**What to do:** remove another file from the course or use a lighter story.",
    "Tu curso no ha cambiado.": "Your course hasn’t changed.",
    "Cambiar por otra versión": "Replace with another version",
    "Elige el archivo nuevo. Sustituye a la historia de ahora; con Deshacer (Ctrl+Z) vuelve la anterior.": "Choose the new file. It replaces the current story; Undo (Ctrl+Z) brings the previous one back.",
    "Historia añadida: es la diapositiva {n}.": "Story added: it’s slide {n}.",
    "Historia cambiada por la versión nueva. Deshacer (Ctrl+Z) recupera la anterior.": "Story replaced with the new version. Undo (Ctrl+Z) brings the previous one back.",
    "Historia quitada. Deshacer (Ctrl+Z) la recupera.": "Story removed. Undo (Ctrl+Z) brings it back.",
    "¿Quitar la historia?": "Remove the story?",
    "Se borra esta diapositiva del curso. Tu archivo de Stories no cambia. Puedes recuperarla con Deshacer (Ctrl+Z).": "This slide is deleted from the course. Your Stories file doesn’t change. You can get it back with Undo (Ctrl+Z).",
    "Lista.": "Ready.",
    "Lista. Traída hoy a las {h}.": "Ready. Added today at {h}.",
    "Lista. Traída el {d} a las {h}.": "Ready. Added on {d} at {h}.",
    "Lista. Cambiada hoy a las {h}.": "Ready. Replaced today at {h}.",
    "Lista. Cambiada el {d} a las {h}.": "Ready. Replaced on {d} at {h}.",
    "1 escena": "1 scene",
    "{n} escenas": "{n} scenes",
    "1 final": "1 ending",
    "{n} finales": "{n} endings",
    "Historia sin nombre": "Untitled story",
    "Falta el archivo de la historia. Tráelo otra vez con «Cambiar por otra versión».": "The story file is missing. Add it again with “Replace with another version”.",
    "Falta el archivo de una historia. Tráelo otra vez con «Cambiar por otra versión».": "A story file is missing. Add it again with “Replace with another version”.",
    "La historia «{n}» no se ha podido leer. Tráela otra vez con «Cambiar por otra versión».": "The story “{n}” couldn’t be read. Add it again with “Replace with another version”.",
    "Para retocarla": "To edit it",
    "Aquí no se edita. Cámbiala en Stories, descárgala otra vez con «Exportar › Para Lienzoo» y pulsa «Cambiar por otra versión».": "You can’t edit it here. Change it in Stories, download it again with “Export › For Lienzoo” and click “Replace with another version”.",
    "Cuenta como vista cuando el alumno ha llegado a todos los finales. No cambia la nota.": "It counts as viewed when the learner has reached every ending. It does not change the score.",
    "Botón «Siguiente» del curso": "The course’s “Next” button",
    "Cerrado hasta terminar la conversación": "Locked until the conversation ends",
    "Si lo apagas, el alumno puede pasar a la diapositiva siguiente cuando quiera. En las conversaciones que ya tenías está apagado.": "If you turn it off, learners can move to the next slide whenever they like. It’s off in the conversations you already had.",
    "Este curso va en orden: siempre hay que terminar la conversación.": "This course goes in order: learners always have to finish the conversation.",
    "Cuenta como vista al llegar al final.": "It counts as viewed when learners reach the end.",
    "Cerrado hasta terminar la historia": "Locked until the story ends",
    "Si lo apagas, el alumno puede pasar a la diapositiva siguiente cuando quiera. En las historias que ya tenías está apagado.": "If you turn it off, learners can move to the next slide whenever they like. It’s off in the stories you already had.",
    "Este curso va en orden: siempre hay que terminar la historia.": "This course goes in order: learners always have to finish the story.",
    "Cuenta como vista cuando el alumno ha llegado a todos los finales. «Siguiente» se abre con el primero.": "It counts as viewed when learners have reached every ending. “Next” unlocks with the first one.",
    "Esta historia empieza con el botón de antes. Para tener el Play grande, vuelve a exportarla en Stories («Exportar › Para Lienzoo») y ponla aquí otra vez.": "This story starts with the old button. To get the big Play button, export it again in Stories (“Export › For Lienzoo”) and add it here again.",
    "A la vista desde el principio": "In view from the start",
    "Anima solo lo que quieras explicar por pasos. Lo demás, mejor a la vista.": "Animate only what you want to explain step by step. Leave everything else in view.",
    "Aquí no hay altavoces: la voz lee lo que has escrito.": "There are no speakers here: the voice reads what you have written.",
    "Aquí no hay altavoces: suena tu audio entero.": "There are no speakers here: your whole audio plays.",
    "Aquí no hay piezas que animar. Añade un texto o una imagen.": "There are no items to animate here. Add some text or an image.",
    "Arrastra o usa las flechas para cambiar el orden.": "Drag or use the arrows to change the order.",
    "Arrastra o usa las flechas para cambiar el orden. La voz sigue este mismo orden.": "Drag or use the arrows to change the order. The voice follows this same order.",
    "Arrastra o usa las flechas para cambiar el orden. Pulsa el altavoz de un texto para que aparezca sin que la voz lo lea.": "Drag or use the arrows to change the order. Press a text’s speaker to make it appear without the voice reading it.",
    "Cada pieza entra por separado.": "Each item comes in separately.",
    "Caja {t} ({n} viñetas)": "Box {t} ({n} bullets)",
    "{a} y su rótulo": "{a} and caption",
    "la voz lee {n} de {m}": "the voice reads {n} of {m}",
    "Lo que dice la voz": "What the voice says",
    "No hay nada que quitar: los textos que aparecen con la voz siguen igual.": "There is nothing to remove: texts that appear with the voice stay the same.",
    "Caja {t} ({n} líneas)": "Box {t} ({n} lines)",
    "Cómo entra esta pieza": "How this item comes in",
    "Cómo entran las piezas": "How the items come in",
    "Cómo entran las piezas de esta diapositiva y en qué orden": "How the items on this slide come in, and in what order",
    "Entra cuando la voz empieza a leerlo.": "It comes in when the voice starts reading it.",
    "Entran a la vez.": "They come in together.",
    "Esta caja entra entera. Para que sus líneas entren una a una, ponlas en cajas distintas.": "This box comes in all at once. To bring its lines in one by one, put them in separate boxes.",
    "Esta pieza está a la vista desde el principio.": "This item is in view from the start.",
    "Esta página es una sola imagen: entra entera. Si viene de un PowerPoint, impórtalo con «Editar los textos» para animarlo por partes.": "This page is a single image: it comes in as a whole. If it comes from a PowerPoint, import it with “Edit the texts” to animate it in parts.",
    "Grupo": "Group",
    "Hay {n} pasos. Junta los que vayan a la vez para que no se haga largo.": "There are {n} steps. Join the ones that go together so it doesn’t drag on.",
    "Juntar con la anterior": "Join with the previous one",
    "La voz lo lee": "The voice reads it",
    "La voz no lo lee": "The voice doesn’t read it",
    "la voz lo lee": "the voice reads it",
    "la voz no lo lee": "the voice doesn’t read it",
    "La voz sí puede leerla, con el botón «Narración». Lo que añadas encima sí se anima.": "The voice can read it, with the “Narration” button. Whatever you add on top can be animated.",
    "Línea": "Line",
    "No hay nada que entre: todo está a la vista.": "Nothing comes in: everything is in view.",
    "Orden en que aparece": "Order of appearance",
    "Parar": "Stop",
    "Probar esta pieza": "Try this item",
    "Probar la diapositiva": "Try the slide",
    "Página (una sola imagen)": "Page (a single image)",
    "Separar": "Separate",
    "Siempre a la vista": "Always in view",
    "Solo esta pieza": "This item only",
    "Todo a la vista": "Everything in view",
    "Todo a la vista.": "Everything in view.",
    "Una sola pieza": "A single item",
    "{a} y {b}": "{a} and {b}",
    "{a} y {n} más": "{a} and {n} more",
    "{n} piezas juntas": "{n} items together",
    "{p}, ahora la {n} de {m}.": "{p}, now {n} of {m}.",
    "Bajar": "Move down",
    "Cada texto aparece cuando la voz lo lee": "Each text appears when the voice reads it",
    "Con otro texto, los textos aparecen en un momento aproximado.": "With different text, the timing is approximate.",
    "Con tu audio, los textos aparecen en un momento aproximado.": "With your audio, the timing is approximate.",
    "Consejo: funciona mejor poco texto en pantalla y que la voz lo explique.": "Tip: it works better with little text on screen and the voice explaining it.",
    "El ritmo lo marca la voz.": "The voice sets the pace.",
    "Es mucho texto para escucharlo seguido. Prueba a repartirlo en dos diapositivas o a quitar el altavoz de lo que no haga falta oír.": "That’s a lot of text to listen to in one go. Try splitting it across two slides, or turn off the speaker for whatever doesn’t need to be heard.",
    "Es mucho texto para escucharlo seguido. Prueba a repartirlo en dos diapositivas.": "That’s a lot of text to listen to in one go. Try splitting it across two slides.",
    "Esperar a que acabe la voz para pasar a la diapositiva siguiente": "Wait for the voice to finish before moving to the next slide",
    "Esta página es una sola imagen: está entera a la vista mientras suena la voz.": "This page is a single image: it is fully in view while the voice plays.",
    "La voz dura alrededor de {t}.": "The voice lasts about {t}.",
    "Los textos aparecen poco a poco, mientras suena la voz": "The text appears gradually while the voice plays",
    "Solo avisa: puedes dejarlo así.": "This is just a warning: you can leave it as it is.",
    "«Mostrar todo» también deja pasar. En modo accesible nunca espera. Cuenta como vista al abrirla, aunque la voz no termine.": "“Show all” also lets learners move on. In accessible mode it never waits. The slide counts as seen when it is opened, even if the voice hasn’t finished.",
    "Desde la derecha": "From the right",
    "Desde la izquierda": "From the left",
    "Deslizar hacia abajo": "Slide down",
    "Hacia abajo": "Down",
    "Hacia arriba": "Up",
    "Zoom": "Zoom",
    "Deslizar": "Slide",
    "hacia arriba": "up",
    "hacia abajo": "down",
    "desde la izquierda": "from the left",
    "desde la derecha": "from the right",
    "Animaciones: con «Editar los textos» se conservan las de entrada. Las demás y las transiciones entre diapositivas, no.": "Animations: with “Edit the texts”, entrance animations are kept. The others, and the transitions between slides, are not.",
    "Audio, notas del orador y enlaces a otras diapositivas (los enlaces a páginas web sí se conservan). Los vídeos sí se conservan (incrustados .mp4/.webm y en línea, como YouTube o Vimeo); los de formatos antiguos (.wmv, .avi) quedan como imagen.": "Audio, speaker notes and links to other slides (links to web pages are kept). Videos are kept (embedded .mp4/.webm and online ones, such as YouTube or Vimeo); those in old formats (.wmv, .avi) stay as an image.",
    "Sin las animaciones: cada diapositiva es una imagen.": "Without the animations: each slide is an image.",
    "Conserva cómo entran las piezas, pero solas, sin clics.": "Keeps how the items come in, but on their own, without clicks.",
    "Quitar las animaciones de todas las diapositivas": "Remove the animations from all slides",
    "También las que has puesto tú. Los textos que aparecen con la voz siguen igual.": "Including the ones you added yourself. Texts that appear with the voice stay as they are.",
    "Importación terminada": "Import finished",
    "Animaciones conservadas en 1 diapositiva.": "Animations kept on 1 slide.",
    "Animaciones conservadas en {n} diapositivas.": "Animations kept on {n} slides.",
    "Lo que entraba al hacer clic ahora entra solo, una pieza detrás de otra.": "What used to come in on a click now comes in on its own, one item after another.",
    "¿Un clic descubría una respuesta? Ponla en la diapositiva siguiente o usa una pregunta de Lienzoo.": "Did a click reveal an answer? Put it on the next slide or use a Lienzoo question.",
    "Otra se ha quedado con todo a la vista": "Another one now has everything in view",
    "Otras {n} se han quedado con todo a la vista": "Another {n} now have everything in view",
    "1 diapositiva se ha quedado con todo a la vista": "1 slide now has everything in view",
    "{n} diapositivas se han quedado con todo a la vista": "{n} slides now have everything in view",
    "({l}): tenía 7 pasos o más, demasiados para que entren solos.": "({l}): it had 7 steps or more, too many to come in on their own.",
    "({l}): tenían 7 pasos o más, demasiados para que entren solos.": "({l}): they had 7 steps or more, too many to come in on their own.",
    "No se han podido leer las animaciones de la diapositiva {l}: está todo a la vista.": "The animations on slide {l} could not be read: everything is in view.",
    "No se han podido leer las animaciones de las diapositivas {l}: está todo a la vista.": "The animations on slides {l} could not be read: everything is in view.",
    "Mira la diapositiva {l}.": "Check slide {l}.",
    "Mira las diapositivas {l}.": "Check slides {l}.",
    "En PowerPoint desaparecían piezas. Ahora se quedan y pueden taparse. Si se tapan, duplica la diapositiva y deja en cada una lo que toca.": "In PowerPoint, some items disappeared. Now they stay and may cover each other. If they do, duplicate the slide and leave what belongs on each one.",
    "En PowerPoint, aquí desaparecían piezas. Ahora se quedan y pueden taparse. Si se tapan, duplica la diapositiva y deja en cada una lo que toca.": "In PowerPoint, some items disappeared here. Now they stay and may cover each other. If they do, duplicate the slide and leave what belongs on each one.",
    "1 entrada se ha cambiado por Fundido.": "1 entrance has been changed to Fade.",
    "{n} entradas se han cambiado por Fundido.": "{n} entrances have been changed to Fade.",
    "1 caja que entraba línea a línea ahora entra entera.": "1 box that came in line by line now comes in all at once.",
    "{n} cajas que entraban línea a línea ahora entran enteras.": "{n} boxes that came in line by line now come in all at once.",
    "No se conservan: {l}.": "Not kept: {l}.",
    "1 salida": "1 exit",
    "{n} salidas": "{n} exits",
    "1 efecto de énfasis (girar, crecer…)": "1 emphasis effect (spin, grow…)",
    "{n} efectos de énfasis (girar, crecer…)": "{n} emphasis effects (spin, grow…)",
    "1 recorrido": "1 motion path",
    "{n} recorridos": "{n} motion paths",
    "1 que empezaba al pulsar un objeto": "1 that played when an object was clicked",
    "{n} que empezaban al pulsar un objeto": "{n} that played when an object was clicked",
    "1 transición": "1 transition",
    "{n} transiciones": "{n} transitions",
    "Qué ha cambiado": "What has changed",
    "Otros avisos": "Other warnings",
    "Quitar todas las animaciones": "Remove all animations",
    "Animaciones quitadas en 1 diapositiva. Ctrl+Z para deshacer.": "Animations removed from 1 slide. Ctrl+Z to undo.",
    "Animaciones quitadas en {n} diapositivas. Ctrl+Z para deshacer.": "Animations removed from {n} slides. Ctrl+Z to undo.",
    "No hay ninguna animación que quitar.": "There are no animations to remove.",
    "En PowerPoint desaparecían piezas: mira si ahora alguna queda tapada": "In PowerPoint, some items disappeared: check whether any are now covered",
    "Esta diapositiva tenía {n} pasos, demasiados para que entren solos: está toda a la vista. Para animarla, elige «Fundido» u otra entrada: se usará el orden de PowerPoint.": "This slide had {n} steps, too many to come in on their own: everything is in view. To animate it, choose “Fade” or another entrance: the PowerPoint order will be used.",
    "En PowerPoint entraban al hacer clic. Aquí entran solas, una detrás de otra. Si quieres dar tiempo a leer, pon «Narración».": "In PowerPoint they came in on a click. Here they come in on their own, one after another. If you want to give time to read, add “Narration”.",
    "{n} piezas": "{n} items",
    "Las piezas entran por pasos.": "Items come in step by step.",
    "En el lienzo libre, los textos y las imágenes entran uno detrás de otro, en el orden que elijas, o a la vez que la voz. Hay tres entradas nuevas: hacia abajo, desde la izquierda y desde la derecha. Y si importas un PowerPoint con «Editar los textos», se conserva cómo entraban sus piezas. En las diapositivas con maqueta, el primer bloque ahora también entra con la animación que hayas elegido.": "On the free canvas, texts and images come in one after another, in the order you choose, or along with the voice. There are three new entrances: down, from the left and from the right. And if you import a PowerPoint with “Edit the texts”, the way its items came in is kept. On slides with a layout, the first block now also comes in with the animation you have chosen.",
    "Conversaciones e historias hasta el final.": "Conversations and stories, right to the end.",
    "Empiezan con un botón grande, se avanza con «Siguiente frase» y puedes cerrar «Siguiente» hasta que el alumno llegue al final.": "They start with a big button, learners move on with “Next line”, and you can lock “Next” until they reach the end.",
    "Pesa {m}: con una conexión lenta tardará más en cargarse.": "It’s {m}: on a slow connection it will take longer to load.",
    "Es una historia de Stories. Abre un curso y tráela con «Añadir diapositiva».": "It’s a story from Stories. Open a course and add it with “Add slide”.",
    "La historia está solo en {l}": "The story is only in {l}",
    "italiano": "Italian",
    "alemán": "German",
    "ruso": "Russian",
    "hindi": "Hindi"
  });
  D.patterns.unshift(
    [/^Diapositivas dañadas en el PowerPoint: ([\d, ]+)\. Ha entrado lo que se ha podido leer, todo a la vista: compáralas con el original\.$/, "Damaged slides in the PowerPoint: $1. Everything that could be read has been imported and is in view: compare them with the original."],
    [/^Diapositivas que no se han podido leer: ([\d, ]+)\. Su sitio queda vacío\.$/, "Slides that could not be read: $1. Their place is left empty."],
    [/^(.+): falta el archivo de la historia\. Tráelo otra vez con «Cambiar por otra versión»\.$/, "$1: the story file is missing. Add it again with “Replace with another version”."],
    [/^falta el archivo de la historia\. Tráelo otra vez con «Cambiar por otra versión»\.$/, "the story file is missing. Add it again with “Replace with another version”."]);
  if (typeof module === "object" && module.exports) { module.exports = D; }
})(typeof window !== "undefined" ? window : globalThis);
