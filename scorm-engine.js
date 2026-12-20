/*!
 * Lienzoo · Motor de exportación SCORM 1.2 — v2
 * Construye en el navegador un paquete SCORM 1.2 (.zip) a partir de una lista
 * de pantallas: diapositivas (imagen + texto), preguntas y pantalla de resultado.
 * No envía nada a ningún servidor.
 *
 * Uso (compatible con la v1):
 *   const zipBlob = await CurioseaScorm.buildPackage({
 *     title: "Mi curso",
 *     lang: "es",                 // "es" | "en" | "pt" (portugués de Brasil) | "fr" (idioma del reproductor; otro valor: "es")
 *     accent: "#1a73c9",          // color de los botones y la barra de progreso
 *     credit: true,               // muestra "Creado con Lienzoo"
 *     passScore: 80,              // nota mínima (0-100) si hay preguntas
 *     attempts: 0,                // intentos permitidos (0 = sin límite)
 *     slides: [
 *       { blob, ext: "webp", text: "texto de la página" },
 *       { type: "question", qtype: "single"|"multiple"|"truefalse", prompt: "…",
 *         options: [{ text: "…", correct: true }, …], fbOk: "…", fbKo: "…" },
 *       { type: "result", passTitle, passMsg, failTitle, failMsg }
 *     ]
 *   });
 *
 * Requiere JSZip (window.JSZip).
 * Novedades v4: diapositivas con maqueta ({ type: "layout", cells: [...] }) que se reproducen
 * como HTML real (texto seleccionable, adaptado al móvil), tema del curso (colores y tipografías
 * incluidas en el paquete), navegación libre o secuencial y modo accesible para el alumno.
 * Novedades v2: preguntas con nota (cmi.core.score), aprobado/suspenso, intentos,
 * datos del curso en course.js y color en player.css (sin scripts ni estilos en línea,
 * compatible con LMS que aplican Content-Security-Policy) y vista previa sin LMS.
 */
(function (global) {
  "use strict";

  var VERSION = "1.3.7";

  var LABELS = {
    es: {
      prev: "Anterior", next: "Siguiente", finish: "Terminar", exit: "Salir del curso",
      page: "Página", of: "de", progress: "Progreso", progressCourse: "Progreso del curso", loading: "Cargando el curso…",
      showText: "Ver texto", hideText: "Ocultar texto", filScr: "Contenido de la pantalla",
      filBlk: "bloque",
      completed: "Has visto todas las páginas", credit: "Creado con Lienzoo",
      endDone: "¡Curso terminado!", endSaved: "Tu avance se ha guardado",
      endClose: "Ya puedes cerrar esta ventana.",
      endWeb: "Ya puedes salir de esta página. En la web no se guarda tu avance: si vuelves a entrar, el curso empieza de nuevo.",
      question: "Pregunta", chooseOne: "Elige una respuesta.", chooseMany: "Elige todas las respuestas correctas.",
      chooseTf: "¿Verdadero o falso?", tTrue: "Verdadero", tFalse: "Falso",
      skip: "Saltar al contenido", pageH: "Página", trTitle: "Transcripción del vídeo",
      enKick: "Curso", enQ: "¿Cómo prefieres hacer el curso?", enNormal: "Ver el curso", enNormalD: "Diapositivas, animaciones e imágenes interactivas.", enNormalV: "Página que se desplaza, con animaciones e imágenes interactivas.", enNormalM: "En el móvil se abre en página vertical.",
      enA11y: "Ver la versión accesible", enA11yD: "Para lector de pantalla, teclado o ampliación. Mismo contenido y mismas preguntas.", enA11yM: "Para lector de pantalla, teclado o ampliación.", enRem: "Recordar mi elección",
      check: "Comprobar", correct: "¡Correcto!", incorrect: "No es correcto.",
      xh_cloze_drag: "Arrastra cada palabra a su hueco, o pulsa una palabra y después el hueco.", xh_cloze_select: "Elige la palabra de cada hueco en su lista.",
      xh_cloze_write: "Escribe la palabra que falta en cada hueco.", xh_order_list: "Arrastra los elementos o usa los botones Subir y Bajar.", xh_order_acc: "Usa los botones Subir y Bajar.",
      xh_match_lines: "Pulsa un elemento de la izquierda y después su pareja de la derecha.", xh_match_box: "Arrastra cada definición a la caja de su concepto, o pulsa la definición y después la caja.",
      xh_match_dd: "Elige en cada lista la pareja de cada concepto.", xWords: "Palabras", xDefs: "Definiciones", xGap: "Hueco {1} de {2}", xEmpty: "vacío", xChoose: "Elige…",
      xPicked: "«{1}» elegida. Ahora pulsa un hueco.", xUnpicked: "«{1}» ya no está elegida.", xPickedL: "«{1}» elegido. Ahora pulsa su pareja de la derecha.", xPickedR: "«{1}» elegido. Ahora pulsa dónde va.",
      xPlaced: "«{1}» en el hueco {2} de {3}.", xRemoved: "«{1}» quitada.", xPickFirst: "Elige primero una palabra.", xPickFirstR: "Elige primero una definición.",
      xOk: "correcto", xKo: "incorrecto", xUp: "Subir «{1}»", xDown: "Bajar «{1}»", xMoved: "«{1}»: movido a la posición {2} de {3}.",
      xLinked: "«{1}» unida con «{2}».", xUnlinked: "«{1}» ya no está unida con «{2}».", xWith: "unida con «{1}»", xBoxFor: "Caja de «{1}»",
      xReset: "Reiniciar", xResetDone: "Ejercicio reiniciado.", xComplete: "Completa el ejercicio antes de comprobar.", xLeft1: "Te queda 1 intento.", xLeftN: "Te quedan {1} intentos.",
      answerFirst: "Responde a la pregunta para continuar.", selectFirst: "Elige al menos una respuesta.",
      yourAnswer: "Tu respuesta", rightAnswer: "Respuesta correcta",
      score: "Tu nota", passMark: "Nota mínima", retry: "Volver a intentarlo",
      attemptsLeft: "Intentos restantes", noAttempts: "Has agotado los intentos.",
      passTitle: "¡Enhorabuena, has aprobado!", passMsg: "Has superado la evaluación.",
      failTitle: "Esta vez no ha sido", failMsg: "No has llegado a la nota mínima.",
      correctOf: "aciertos de", correctOf1: "acierto de", passedDone: "Evaluación aprobada", failedDone: "Evaluación no superada",
      completedDone: "Has completado el curso", video: "Vídeo", captions: "Subtítulos", openVideo: "Abrir el vídeo",
      newTab: "se abre en una pestaña nueva", offline: "Este vídeo necesita conexión a internet y ahora no la hay.", offlineTry: "Cuando vuelva la conexión aparecerá aquí.", videoError: "No se ha podido reproducir este vídeo en este dispositivo. Puedes continuar.",
      watchFirst: "Mira el vídeo hasta el final para continuar.", watched: "Vídeo visto", answerAll: "Responde a todas las preguntas para ver tu resultado.", left1: "falta 1 pregunta", leftN: "faltan {n} preguntas",
      goToQuestion: "Ir a la pregunta pendiente", endLeft: "Has salido del curso",
      a11y: "Modo accesible", flip: "Gira la tarjeta", flipBack: "Volver al anverso", front: "Anverso", back: "Reverso",
      completeFirst: "Completa esta diapositiva para seguir.", image: "Imagen",
      point: "Punto", seen: "visto", igOpen: "Abre una ficha", close: "Cerrar", prevItem: "Anterior", nextItem: "Siguiente",
      hsHint: "Imagen con puntos: pulsa cada punto para ver su contenido.", openPoints: "Abre todos los puntos de la imagen para seguir.", openItems: "Abre todos los elementos de la infografía para seguir.", infoHint: "Pulsa cada elemento para ver más.",
      podcast: "Pódcast", auPlay: "Reproducir", auPause: "Pausar", auBack: "Retroceder 15 segundos", auFwd: "Avanzar 15 segundos", auRate: "Velocidad", auVol: "Volumen", auMute: "Silenciar", auPos: "Posición del audio", auReadTr: "Leer la transcripción", auPlaying: "Reproduciendo", auPaused: "En pausa", auEnded: "Fin del audio", auErr: "No se ha podido reproducir este audio en este dispositivo. Puedes leer la transcripción.", download: "Descargar", dlA11y: "Descargar el archivo", dec: ",", kb: "KB", mb: "MB"
    },
    en: {
      prev: "Previous", next: "Next", finish: "Finish", exit: "Exit course",
      page: "Page", of: "of", progress: "Progress", progressCourse: "Course progress", loading: "Loading course…",
      showText: "Show text", hideText: "Hide text", filScr: "Screen content",
      filBlk: "block",
      completed: "You have viewed all pages", credit: "Made with Lienzoo",
      endDone: "Course completed!", endSaved: "Your progress has been saved",
      endClose: "You can now close this window.",
      endWeb: "You can now leave this page. Your progress is not saved on the web: if you come back, the course starts again.",
      question: "Question", chooseOne: "Choose one answer.", chooseMany: "Choose all the correct answers.",
      chooseTf: "True or false?", tTrue: "True", tFalse: "False",
      skip: "Skip to content", pageH: "Page", trTitle: "Video transcript",
      enKick: "Course", enQ: "How would you like to take the course?", enNormal: "View the course", enNormalD: "Slides, animations and interactive images.", enNormalV: "A scrolling page with animations and interactive images.", enNormalM: "On a phone it opens as a scrolling page.",
      enA11y: "View the accessible version", enA11yD: "For screen readers, keyboard or magnification. Same content and same questions.", enA11yM: "For screen readers, keyboard or magnification.", enRem: "Remember my choice",
      check: "Check", correct: "Correct!", incorrect: "That's not right.",
      xh_cloze_drag: "Drag each word to its gap, or press a word and then the gap.", xh_cloze_select: "Choose the word for each gap from its list.",
      xh_cloze_write: "Type the missing word in each gap.", xh_order_list: "Drag the items or use the Move up and Move down buttons.", xh_order_acc: "Use the Move up and Move down buttons.",
      xh_match_lines: "Press an item on the left and then its match on the right.", xh_match_box: "Drag each definition to the box of its concept, or press the definition and then the box.",
      xh_match_dd: "In each list, choose the match for each concept.", xWords: "Words", xDefs: "Definitions", xGap: "Gap {1} of {2}", xEmpty: "empty", xChoose: "Choose…",
      xPicked: "“{1}” selected. Now press a gap.", xUnpicked: "“{1}” is no longer selected.", xPickedL: "“{1}” selected. Now press its match on the right.", xPickedR: "“{1}” selected. Now press where it goes.",
      xPlaced: "“{1}” in gap {2} of {3}.", xRemoved: "“{1}” removed.", xPickFirst: "First choose a word.", xPickFirstR: "First choose a definition.",
      xOk: "correct", xKo: "incorrect", xUp: "Move “{1}” up", xDown: "Move “{1}” down", xMoved: "“{1}”: moved to position {2} of {3}.",
      xLinked: "“{1}” matched with “{2}”.", xUnlinked: "“{1}” is no longer matched with “{2}”.", xWith: "matched with “{1}”", xBoxFor: "Box for “{1}”",
      xReset: "Reset", xResetDone: "Exercise reset.", xComplete: "Complete the exercise before checking.", xLeft1: "You have 1 attempt left.", xLeftN: "You have {1} attempts left.",
      answerFirst: "Answer the question to continue.", selectFirst: "Choose at least one answer.",
      yourAnswer: "Your answer", rightAnswer: "Correct answer",
      score: "Your score", passMark: "Passing score", retry: "Try again",
      attemptsLeft: "Attempts left", noAttempts: "You have no attempts left.",
      passTitle: "Well done, you passed!", passMsg: "You have passed the assessment.",
      failTitle: "Not this time", failMsg: "You did not reach the passing score.",
      correctOf: "correct out of", correctOf1: "correct out of", passedDone: "Assessment passed", failedDone: "Assessment not passed",
      completedDone: "You have completed the course", video: "Video", captions: "Captions", openVideo: "Open the video",
      newTab: "opens in a new tab", offline: "This video needs an internet connection and there is none right now.", offlineTry: "It will appear here when the connection is back.", videoError: "This video cannot be played on this device. You can continue.",
      watchFirst: "Watch the video to the end to continue.", watched: "Video watched", answerAll: "Answer all the questions to see your result.", left1: "1 question left", leftN: "{n} questions left",
      goToQuestion: "Go to the pending question", endLeft: "You have left the course",
      a11y: "Accessible mode", flip: "Flip the card", flipBack: "Back to the front", front: "Front", back: "Back",
      completeFirst: "Complete this slide to continue.", image: "Image",
      point: "Point", seen: "viewed", igOpen: "Opens a card", close: "Close", prevItem: "Previous", nextItem: "Next",
      hsHint: "Image with points: press each point to see its content.", openPoints: "Open all the points on the image to continue.", openItems: "Open all the infographic items to continue.", infoHint: "Press each item to see more.",
      podcast: "Podcast", auPlay: "Play", auPause: "Pause", auBack: "Back 15 seconds", auFwd: "Forward 15 seconds", auRate: "Speed", auVol: "Volume", auMute: "Mute", auPos: "Audio position", auReadTr: "Read the transcript", auPlaying: "Playing", auPaused: "Paused", auEnded: "End of the audio", auErr: "This audio cannot be played on this device. You can read the transcript.", download: "Download", dlA11y: "Download the file", dec: ".", kb: "KB", mb: "MB"
    },
    pt: {
      prev: "Anterior",
      next: "Próximo",
      finish: "Concluir",
      exit: "Sair do curso",
      page: "Página",
      of: "de",
      progress: "Progresso",
      progressCourse: "Progresso do curso",
      loading: "Carregando o curso…",
      showText: "Ver texto",
      hideText: "Ocultar texto",
      filScr: "Conteúdo da tela",
      filBlk: "bloco",
      completed: "Você viu todas as páginas",
      credit: "Criado com o Lienzoo",
      endDone: "Curso concluído!",
      endSaved: "Seu progresso foi salvo",
      endClose: "Você já pode fechar esta janela.",
      endWeb: "Você já pode sair desta página. Na web, seu progresso não é salvo: se voltar, o curso começa de novo.",
      question: "Pergunta",
      chooseOne: "Escolha uma resposta.",
      chooseMany: "Escolha todas as respostas corretas.",
      chooseTf: "Verdadeiro ou falso?",
      tTrue: "Verdadeiro",
      tFalse: "Falso",
      skip: "Pular para o conteúdo",
      pageH: "Página",
      trTitle: "Transcrição do vídeo",
      enKick: "Curso",
      enQ: "Como você prefere fazer o curso?",
      enNormal: "Ver o curso",
      enNormalD: "Slides, animações e imagens interativas.",
      enNormalV: "Página com rolagem, animações e imagens interativas.",
      enNormalM: "No celular, abre como página com rolagem.",
      enA11y: "Ver a versão acessível",
      enA11yD: "Para leitor de tela, teclado ou ampliação. Mesmo conteúdo e mesmas perguntas.",
      enA11yM: "Para leitor de tela, teclado ou ampliação.",
      enRem: "Lembrar minha escolha",
      check: "Verificar",
      correct: "Correto!",
      incorrect: "Não está correto.",
      xh_cloze_drag: "Arraste cada palavra para sua lacuna, ou toque em uma palavra e depois na lacuna.",
      xh_cloze_select: "Escolha a palavra de cada lacuna na lista.",
      xh_cloze_write: "Digite a palavra que falta em cada lacuna.",
      xh_order_list: "Arraste os itens ou use os botões Subir e Descer.", xh_order_acc: "Use os botões Subir e Descer.",
      xh_match_lines: "Toque em um item da esquerda e depois no par dele à direita.",
      xh_match_box: "Arraste cada definição para a caixa do seu conceito, ou toque na definição e depois na caixa.",
      xh_match_dd: "Escolha em cada lista o par de cada conceito.",
      xWords: "Palavras",
      xDefs: "Definições",
      xGap: "Lacuna {1} de {2}",
      xEmpty: "vazia",
      xChoose: "Escolha…",
      xPicked: "“{1}” selecionada. Agora toque em uma lacuna.",
      xUnpicked: "“{1}” não está mais selecionada.",
      xPickedL: "“{1}” selecionado. Agora toque no par dele à direita.",
      xPickedR: "“{1}” selecionado. Agora toque onde ele vai.",
      xPlaced: "“{1}” na lacuna {2} de {3}.",
      xRemoved: "“{1}” removida.",
      xPickFirst: "Primeiro escolha uma palavra.",
      xPickFirstR: "Primeiro escolha uma definição.",
      xOk: "correto",
      xKo: "incorreto",
      xUp: "Subir “{1}”",
      xDown: "Descer “{1}”",
      xMoved: "“{1}”: movido para a posição {2} de {3}.",
      xLinked: "“{1}” associado a “{2}”.",
      xUnlinked: "“{1}” não está mais associado a “{2}”.",
      xWith: "associado a “{1}”",
      xBoxFor: "Caixa de “{1}”",
      xReset: "Reiniciar",
      xResetDone: "Exercício reiniciado.",
      xComplete: "Complete o exercício antes de verificar.",
      xLeft1: "Você tem 1 tentativa restante.",
      xLeftN: "Você tem {1} tentativas restantes.",
      answerFirst: "Responda à pergunta para continuar.",
      selectFirst: "Escolha pelo menos uma resposta.",
      yourAnswer: "Sua resposta",
      rightAnswer: "Resposta correta",
      score: "Sua nota",
      passMark: "Nota mínima",
      retry: "Tentar de novo",
      attemptsLeft: "Tentativas restantes",
      noAttempts: "Você esgotou as tentativas.",
      passTitle: "Parabéns, você foi aprovado!",
      passMsg: "Você foi aprovado na avaliação.",
      failTitle: "Não foi desta vez",
      failMsg: "Você não atingiu a nota mínima.",
      correctOf: "acertos de",
      correctOf1: "acerto de",
      passedDone: "Avaliação aprovada",
      failedDone: "Avaliação reprovada",
      completedDone: "Você concluiu o curso",
      video: "Vídeo",
      captions: "Legendas",
      openVideo: "Abrir o vídeo",
      newTab: "abre em uma nova aba",
      offline: "Este vídeo precisa de conexão com a internet e agora não há conexão.",
      offlineTry: "Quando a conexão voltar, ele aparecerá aqui.",
      videoError: "Não foi possível reproduzir este vídeo neste dispositivo. Você pode continuar.",
      watchFirst: "Assista ao vídeo até o fim para continuar.",
      watched: "Vídeo assistido",
      answerAll: "Responda a todas as perguntas para ver seu resultado.",
      left1: "falta 1 pergunta",
      leftN: "faltam {n} perguntas",
      goToQuestion: "Ir para a pergunta pendente",
      endLeft: "Você saiu do curso",
      a11y: "Modo acessível",
      flip: "Vire o cartão",
      flipBack: "Voltar para a frente",
      front: "Frente",
      back: "Verso",
      completeFirst: "Complete este slide para continuar.",
      image: "Imagem",
      point: "Ponto",
      seen: "visto", igOpen: "Abre uma ficha",
      close: "Fechar",
      prevItem: "Anterior",
      nextItem: "Próximo",
      hsHint: "Imagem com pontos: toque em cada ponto para ver o conteúdo.",
      openPoints: "Abra todos os pontos da imagem para continuar.",
      openItems: "Abra todos os elementos do infográfico para continuar.",
      infoHint: "Toque em cada elemento para ver mais.",
      podcast: "Podcast",
      auPlay: "Reproduzir",
      auPause: "Pausar",
      auBack: "Voltar 15 segundos",
      auFwd: "Avançar 15 segundos",
      auRate: "Velocidade",
      auVol: "Volume",
      auMute: "Silenciar",
      auPos: "Posição do áudio",
      auReadTr: "Ler a transcrição",
      auPlaying: "Reproduzindo",
      auPaused: "Pausado",
      auEnded: "Fim do áudio",
      auErr: "Não foi possível reproduzir este áudio neste dispositivo. Você pode ler a transcrição.",
      download: "Baixar",
      dlA11y: "Baixar o arquivo",
      dec: ",",
      kb: "KB",
      mb: "MB"
    },
    fr: {
      prev: "Précédent",
      next: "Suivant",
      finish: "Terminer",
      exit: "Quitter le cours",
      page: "Page",
      of: "sur",
      progress: "Progression",
      progressCourse: "Progression du cours",
      loading: "Chargement du cours…",
      showText: "Afficher le texte",
      hideText: "Masquer le texte",
      filScr: "Contenu de l’écran",
      filBlk: "bloc",
      completed: "Vous avez vu toutes les pages",
      credit: "Créé avec Lienzoo",
      endDone: "Cours terminé\u00a0!",
      endSaved: "Votre progression a été enregistrée",
      endClose: "Vous pouvez maintenant fermer cette fenêtre.",
      endWeb: "Vous pouvez maintenant quitter cette page. Votre progression n\u2019est pas enregistrée sur le web\u00a0: si vous revenez, le cours recommence depuis le début.",
      question: "Question",
      chooseOne: "Choisissez une réponse.",
      chooseMany: "Choisissez toutes les bonnes réponses.",
      chooseTf: "Vrai ou faux\u00a0?",
      tTrue: "Vrai",
      tFalse: "Faux",
      skip: "Aller au contenu",
      pageH: "Page",
      trTitle: "Transcription de la vidéo",
      enKick: "Cours",
      enQ: "Comment préférez-vous suivre le cours\u00a0?",
      enNormal: "Voir le cours",
      enNormalD: "Diapositives, animations et images interactives.",
      enNormalV: "Page à faire défiler, avec animations et images interactives.",
      enNormalM: "Sur mobile, il s’ouvre en page à faire défiler.",
      enA11y: "Voir la version accessible",
      enA11yD: "Pour lecteur d’écran, clavier ou agrandissement. Même contenu et mêmes questions.",
      enA11yM: "Pour lecteur d’écran, clavier ou agrandissement.",
      enRem: "Mémoriser mon choix",
      check: "Vérifier",
      correct: "Correct\u00a0!",
      incorrect: "Ce n’est pas correct.",
      xh_cloze_drag: "Faites glisser chaque mot dans son trou, ou appuyez sur un mot puis sur le trou.",
      xh_cloze_select: "Choisissez le mot de chaque trou dans sa liste.",
      xh_cloze_write: "Écrivez le mot manquant dans chaque trou.",
      xh_order_list: "Faites glisser les éléments ou utilisez les boutons Monter et Descendre.", xh_order_acc: "Utilisez les boutons Monter et Descendre.",
      xh_match_lines: "Appuyez sur un élément à gauche puis sur son associé à droite.",
      xh_match_box: "Faites glisser chaque définition dans la case de son concept, ou appuyez sur la définition puis sur la case.",
      xh_match_dd: "Dans chaque liste, choisissez l’associé de chaque concept.",
      xWords: "Mots",
      xDefs: "Définitions",
      xGap: "Trou {1} sur {2}",
      xEmpty: "vide",
      xChoose: "Choisir…",
      xPicked: "«\u00a0{1}\u00a0» sélectionné. Appuyez maintenant sur un trou.",
      xUnpicked: "«\u00a0{1}\u00a0» n’est plus sélectionné.",
      xPickedL: "«\u00a0{1}\u00a0» sélectionné. Appuyez maintenant sur son associé à droite.",
      xPickedR: "«\u00a0{1}\u00a0» sélectionné. Appuyez maintenant là où il va.",
      xPlaced: "«\u00a0{1}\u00a0» dans le trou {2} sur {3}.",
      xRemoved: "«\u00a0{1}\u00a0» retiré.",
      xPickFirst: "Choisissez d’abord un mot.",
      xPickFirstR: "Choisissez d’abord une définition.",
      xOk: "correct",
      xKo: "incorrect",
      xUp: "Monter «\u00a0{1}\u00a0»",
      xDown: "Descendre «\u00a0{1}\u00a0»",
      xMoved: "«\u00a0{1}\u00a0»\u00a0: déplacé en position {2} sur {3}.",
      xLinked: "«\u00a0{1}\u00a0» associé à «\u00a0{2}\u00a0».",
      xUnlinked: "«\u00a0{1}\u00a0» n’est plus associé à «\u00a0{2}\u00a0».",
      xWith: "associé à «\u00a0{1}\u00a0»",
      xBoxFor: "Case de «\u00a0{1}\u00a0»",
      xReset: "Recommencer",
      xResetDone: "Exercice réinitialisé.",
      xComplete: "Complétez l’exercice avant de vérifier.",
      xLeft1: "Il vous reste 1 tentative.",
      xLeftN: "Il vous reste {1} tentatives.",
      answerFirst: "Répondez à la question pour continuer.",
      selectFirst: "Choisissez au moins une réponse.",
      yourAnswer: "Votre réponse",
      rightAnswer: "Bonne réponse",
      score: "Votre score",
      passMark: "Score minimum",
      retry: "Réessayer",
      attemptsLeft: "Tentatives restantes",
      noAttempts: "Vous avez épuisé vos tentatives.",
      passTitle: "Félicitations, vous avez réussi\u00a0!",
      passMsg: "Vous avez réussi l’évaluation.",
      failTitle: "Ce n’est pas pour cette fois",
      failMsg: "Vous n’avez pas atteint le score minimum.",
      correctOf: "bonnes réponses sur",
      correctOf1: "bonne réponse sur",
      passedDone: "Évaluation réussie",
      failedDone: "Évaluation échouée",
      completedDone: "Vous avez terminé le cours",
      video: "Vidéo",
      captions: "Sous-titres",
      openVideo: "Ouvrir la vidéo",
      newTab: "s’ouvre dans un nouvel onglet",
      offline: "Cette vidéo a besoin d’une connexion Internet et il n’y en a pas pour le moment.",
      offlineTry: "Elle apparaîtra ici quand la connexion reviendra.",
      videoError: "Impossible de lire cette vidéo sur cet appareil. Vous pouvez continuer.",
      watchFirst: "Regardez la vidéo jusqu’à la fin pour continuer.",
      watched: "Vidéo vue",
      answerAll: "Répondez à toutes les questions pour voir votre résultat.",
      left1: "il reste 1 question",
      leftN: "il reste {n} questions",
      goToQuestion: "Aller à la question en attente",
      endLeft: "Vous avez quitté le cours",
      a11y: "Mode accessible",
      flip: "Retournez la carte",
      flipBack: "Revenir au recto",
      front: "Recto",
      back: "Verso",
      completeFirst: "Complétez cette diapositive pour continuer.",
      image: "Image",
      point: "Point",
      seen: "vu", igOpen: "Ouvre une fiche",
      close: "Fermer",
      prevItem: "Précédent",
      nextItem: "Suivant",
      hsHint: "Image avec des points\u00a0: appuyez sur chaque point pour voir son contenu.",
      openPoints: "Ouvrez tous les points de l’image pour continuer.",
      openItems: "Ouvrez tous les éléments de l’infographie pour continuer.",
      infoHint: "Appuyez sur chaque élément pour en savoir plus.",
      podcast: "Podcast",
      auPlay: "Lire",
      auPause: "Pause",
      auBack: "Reculer de 15 secondes",
      auFwd: "Avancer de 15 secondes",
      auRate: "Vitesse",
      auVol: "Volume",
      auMute: "Couper le son",
      auPos: "Position de l’audio",
      auReadTr: "Lire la transcription",
      auPlaying: "Lecture en cours",
      auPaused: "En pause",
      auEnded: "Fin de l’audio",
      auErr: "Impossible de lire cet audio sur cet appareil. Vous pouvez lire la transcription.",
      download: "Télécharger",
      dlA11y: "Télécharger le fichier",
      dec: ",",
      kb: "Ko",
      mb: "Mo"
    }
  };
  var LANGS = ["es", "en", "pt", "fr"];
  function okLang(l) { return LANGS.indexOf(l) >= 0 ? l : "es"; }
  var HTML_LANG = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  var PTX = {
    pt: { PL: {
        on: "ativado",
        off: "desativado",
        onShort: "sim",
        offShort: "não",
        a11yOnLbl: "Modo acessível ativado",
        a11yNote: "Você está no modo acessível: texto maior e sem animações.",
        a11yOff: "Desativar", pgTx: "Texto da página", pgTb: "Tabela com rolagem lateral", pgAlt0: "Imagem desta página, sem descrição.", pgTxOf: " de: {t}", pgIn: "Na imagem:", pgAlt: "Imagem desta página. O texto vem a seguir.", pgAltD: "Imagem desta página. A descrição vem a seguir.", gImg: "Imagem:", xUsed: "já escolhida", endNo: "Não conseguimos confirmar que seu progresso foi salvo. Avise quem administra o curso.", xChange: "Mude sua resposta antes de verificar de novo.",
        review: "Pergunta de revisão",
        reviewHint: "Não conta para a nota",
        seenN: "vistos",
        previewOne: "Pré-visualização de um slide",
        needSteps: "Abra todos os passos para continuar ({n} de {t} vistos).",
        stSub: "Abra cada passo para ver um exemplo.",
        stSee: "Ver exemplo",
        stHide: "Ocultar exemplo",
        stSeen: "Visto",
        stStep: "Passo {n}",
        stCount: "{n} de {t} passos vistos",
        stLeft1: "Abra o passo que falta para continuar.",
        stLeftN: "Abra os passos que faltam para continuar.",
        stClose: "Fechar o exemplo",
        needCards: "Abra todos os cartões para continuar ({n} de {t} vistos).",
        needPoints: "Abra todos os pontos da imagem para continuar ({n} de {t} vistos).",
        needItems: "Abra todos os elementos do infográfico para continuar ({n} de {t} vistos).",
        needVideo: "Assista ao vídeo até o fim para continuar.",
        needAnswer: "Responda e toque em Verificar para continuar.",
        missing1: "Falta 1 página",
        missingN: "Faltam {n} páginas",
        missingBody: "Você ainda não viu todo o curso. Toque em uma página para ir até ela:",
        goFirst: "Ir para a primeira",
        missHint: "Toque em “Concluir” para ver quais são e voltar a elas.",
        missHint1: "Toque em “Concluir” para ver o que falta e voltar lá.",
        missList: "Páginas que faltam",
        goTo: "Ir para a página {n}: {k}, {t}",
        kTalk: "Conversa", kVideo: "Vídeo", kQ: "Pergunta", kDec: "Decisão", kGame: "Jogo", kPage: "Página",
        stay: "Continuar no curso",
        resumeTitle: "Continuar de onde parou ou começar de novo?",
        resumeBody: "Se você começar de novo, suas respostas e seu progresso serão apagados. Sua última nota fica guardada na plataforma até você concluir outra vez.",
        resumeGo: "Continuar de onde parei",
        resumeNew: "Começar de novo",
        stepOf: "Passo {n} de {t}",
        menuTitle: "Menu do curso",
        menuSlides: "Slides",
        mnCur: "slide atual",
        mnSeen: "visto",
        mnPend: "pendente",
        mnLock: "bloqueado até concluir os anteriores",
        mnLocked: "Você ainda não pode ir para esse slide: conclua antes os anteriores.",
        mnGo: "Ir para",
        redoTitle: "Você já concluiu este curso",
        redoBody: "Quer repeti-lo inteiro? Suas respostas e seu progresso serão apagados. Sua última nota fica guardada na plataforma até você concluir outra vez.",
        redoGo: "Repetir o curso",
        redoKeep: "Continuar de onde parei",
        dialog: "Aviso",
        decision: "Decisão",
        decHint: "Escolha uma opção. Depois você pode voltar e testar as outras.",
        decTry: "Você pode testar outra opção ou seguir com a que escolheu.",
        decChosen: "Sua escolha",
        decSeen: "Vista",
        decSub: "Escolha uma opção: veja o que acontece.",
        needChoice: "Escolha uma opção para continuar.",
        option: "Opção",
        yourChoice: "Você escolheu",
        goodChoice: "Boa escolha",
        betterChoice: "Há uma opção mais adequada: você pode testar outra.",
        tryOther: "Testar outra opção",
        endTitle: "Você chegou ao final",
        qiEyebrow: "Questionário final",
        qiTitle: "Verifique o que você aprendeu",
        qiStart: "Começar o questionário",
        qiN1: "1 pergunta",
        qiN: "{n} perguntas",
        qiPass: "Nota mínima: {n}%",
        qiAtt: "Tentativas: {n}",
        qiAttInf: "Tentativas: sem limite",
        qiKeepLast: "Fica guardada a última nota",
        qiKeepBest: "Fica guardada a melhor nota",
        qiTry: "Tentativa {n} de {t}",
        qiTryN: "Tentativa {n}",
        qiNoMore: "Você esgotou as tentativas do questionário. Sua nota já está salva.",
        qiList: "Dados do questionário",
        qPassed: "Questionário aprovado",
        qFailed: "Questionário reprovado",
        qPassMsg: "Você foi aprovado no questionário final.",
        qFailTitle: "Desta vez você não foi aprovado",
        keptBest: "Fica guardada sua melhor nota",
        thisTry: "Nesta tentativa: {n}%",
        keptNote: "Sua nota salva não muda: vale a melhor.",
        endMsg: "Você viu todas as páginas do curso. Toque em “Concluir” para fechar.",
        doneTitle: "Você já concluiu este curso",
        doneBody: "Você esgotou as tentativas do questionário e sua nota já está salva. Você pode revisar o conteúdo quando quiser: a nota não muda.",
        reviewGo: "Revisar o conteúdo",
        freshGo: "Começar do zero",
        freshNote: "“Começar do zero”: seu progresso é apagado e você recupera todas as tentativas.",
        ptEyebrow: "Questionário inicial",
        ptTitle: "Antes de começar, verifique o que você já sabe",
        ptText: "Responda a algumas perguntas de cada seção. As seções que você já domina ficarão aprovadas: você poderá pulá-las ou vê-las se quiser.",
        ptStart: "Começar o questionário",
        ptPct: "Você é aprovado em uma seção com {n}% de acertos",
        ptNoScore: "Nas seções em que você for aprovado, seus acertos contam para a nota final",
        ptNeed: "Responda e toque em “Responder” para continuar.",
        ptOpt: "O que você já sabe será opcional",
        ptList: "Dados do questionário inicial",
        ptDone: "Você já fez o questionário inicial.",
        ptSeeItin: "Ver sua trilha",
        ptKick: "Questionário inicial · Pergunta {n} de {t}",
        ptAnswer: "Responder",
        ptSaved: "Resposta salva.",
        ptSavedHint: "Toque em “Próximo” para continuar. No final, você verá quais seções já domina.",
        itTitle: "Sua trilha",
        itNone: "No questionário inicial você não foi aprovado em nenhuma seção: você precisa ver todas.",
        itOne: "No questionário inicial você foi aprovado em {x}. É opcional: você pode revisá-la se quiser.",
        itMany: "No questionário inicial você foi aprovado em {x}. São opcionais: você pode revisá-las se quiser.",
        itAnd: " e ",
        itSeq: "Ao terminar cada seção, a seguinte é aberta.",
        itStart: "Começar",
        itGo: "Continuar",
        itStartBy: "Começar por “{x}”",
        itContBy: "Continuar por “{x}”",
        itCur: "Você está aqui",
        itSup: "Aprovada · opcional",
        itSupSr: "aprovada no questionário inicial, opcional",
        itOk: "Revisar",
        itOkSr: "vista, revisar",
        itPend: "Começar",
        itLockSr: "bloqueada, abre ao terminar as anteriores",
        itLocked: "“{x}” será aberta quando você terminar as seções anteriores. Siga com “{y}”!",
        itLockedEnd: "“{x}” será aberta quando você terminar as seções anteriores.",
        itToca: "Sua vez",
        ixSup: "Aprovada · você pode pulá-la",
        ixSupSr: "aprovada no questionário inicial, você pode pulá-la",
        ixBack: "Você terminou o questionário inicial.",
        ixOne: "No questionário inicial você foi aprovado em {x}: você pode pulá-la ou revisá-la.",
        ixMany: "No questionário inicial você foi aprovado em {x}: você pode pulá-las ou revisá-las.",
        ptSeeIx: "Ver o índice",
        ptFirst: "Antes, faça o questionário inicial.",
        ptCont: "Continuar o questionário",
        ixContPt: " · Continue o questionário inicial",
        ixAfterPt: "Depois do questionário",
        ixAfterPtSr: "abre depois do questionário inicial",
        ixStartPt: " · Comece pelo questionário inicial",
        gateBack: "Antes, complete o que falta: vamos levar você até lá.",
        itYa: "Já aprovadas (opcional)",
        itAcur: "Você está aqui",
        itAlk: "Bloqueada até terminar a anterior",
        itApe: "Pendente",
        itAok: "Vista",
        itAsup: "Aprovada no questionário · opcional",
        itList: "Seções do curso",
        mnSup: "Aprovada no questionário inicial",
        mnSeenTag: "Vista",
        mnSupTag: "Aprovada",
        mnSupSr: "aprovada no questionário inicial, opcional",
        cbTitle: "Detalhamento da nota",
        cbPre: "Seções aprovadas no questionário inicial ({n})",
        cbQuiz: "Questionário final (demais seções)",
        cbTot: "Total",
        cbOf: "{a} de {b}",
        allBadge: "Curso aprovado com o questionário inicial",
        allMsg: "Você foi aprovado no curso com o questionário inicial: você já dominava todas as seções e sua nota é a do questionário.",
        allMiss1: "Você foi aprovado no curso com o questionário inicial. Você não foi aprovado em {x}, que não tem perguntas no questionário final: recomendamos revisá-la.",
        allMissN: "Você foi aprovado no curso com o questionário inicial. Você não foi aprovado em {x}, que não têm perguntas no questionário final: recomendamos revisá-las.",
        cbScore: "Sua nota · {a} de {b} perguntas (questionário inicial e questionário)",
        rvLow: "Você não atingiu a nota mínima: você tem {a}% e precisa de {b}%.",
        rvNear: " Você está perto.",
        rvRec: " Recomendamos revisar:",
        rvRow: "{a} de {b} erradas",
        rvSkipped: "Você a pulou no questionário inicial",
        rvSup: "Aprovada no questionário inicial",
        rvGo: "Revisar",
        rvGoSr: "Revisar “{x}”",
        rvAll: "Revisar seções",
        rvLater: "Quando quiser, você pode tentar de novo.",
        rvLeft1: " Você tem 1 tentativa restante.",
        rvLeftN: " Você tem {n} tentativas restantes.",
        rvNone: "Você não tem mais tentativas: pode revisar o conteúdo quando quiser.",
        rvList: "Seções para revisar",
        passedBody: "Você já foi aprovado no questionário e sua nota está salva. Você pode revisar o conteúdo quando quiser: a nota não muda.",
        rsTitle: "Quer começar desde o início?",
        rsBodyQ: "Sim: seu progresso é apagado e você recupera todas as tentativas.\nNão: você continua de onde parou.",
        rsBody: "Sim: seu progresso é apagado.\nNão: você continua de onde parou.",
        rsKeep: "\nSua nota fica guardada na plataforma até você concluir outra vez.",
        rsLast: " Se você repetir, vale a nota que tirar nessa vez.",
        rsYes: "Sim",
        rsNo: "Não, continuar",
        ixTitle: "Conteúdo do curso",
        ixSeen: "{p}% do curso visto",
        ixAt: " · Você está em “{x}”",
        ixGo: "Continuar",
        ixMenu: "Índice de seções",
        ixList: "Seções do curso",
        ixBlock: "Bloco {n} · Seções {a} a {b}",
        pgOf: "Página {n} de {t}",
        pgPrev: "Página anterior",
        pgNext: "Próxima página",
        itLockGo: "Conclua {y} para desbloquear “{x}”.",
        itLockMany: "Conclua as seções anteriores para desbloquear “{x}”.",
        itSeen: "Vista",
        itLockLbl: "Bloqueada",
        itLockShort: "Conclua as anteriores",
        itLockNow: "Abre quando você terminar “{y}”.",
        rsSec: "Seu resultado por seção",
        rsOk1: "Correta",
        rsKo1: "Para revisar",
        rsOkN: "{a} de {b} corretas",
        rsSecGo: "Ver seu resultado por seção",
        rvListGo: "Ver as seções para revisar",
        rsBack: "Voltar para sua nota",
        rsSub: "Sua nota: {n}%",
        rsSubKo: "nota mínima: {n}%",
        rvRec2: " Recomendamos revisar as seções com erros.",
        tryAgain: "Tente de novo", tryAgainSr: "Escolha sua resposta de novo.", seeAns: "Ver a resposta", qNext: "Próxima pergunta", qSeeRes: "Ver o resultado", noneTitle: "Você não atingiu a nota mínima", noneMsg: "Você não tem mais tentativas. O conteúdo continua aberto para revisar.", rvSecs: "Revisar as seções",
        rsOk: "{a} de {b} acertadas",
        rsKo: "{a} de {b} erradas",
        rsSupd: "Aprovada no questionário inicial",
        rsAll: "Resultado das seções",
        rnNote: "{a} de {b} respostas corretas",
        rnMin: "Nota mínima: {n}%",
        rnHow: "Como sua nota é calculada",
        rnPre: "Questionário inicial",
        rnPreN: "({n} seções aprovadas)",
        rnPre1: "(1 seção aprovada)",
        rnQuiz: "Questionário final",
        rnQuizN: "(demais seções)",
        rnFoot: "A nota combina as seções aprovadas no questionário inicial e o questionário final.",
        ctPre: "Questionário",
        ctOpt: "Opcional",
        ctPreSr: "Questionário inicial: não conta para o progresso",
        ctOptSr: "Seção opcional: não conta para o progresso",
        rsNoPt: "Reprovada no questionário inicial",
        rsNoPtSr: "Reprovada no questionário inicial. Não tem perguntas próprias no questionário final: recomendamos revisá-la",
        rsNoPtSr2: "Reprovada no questionário inicial. Nesta tentativa do questionário final não apareceu nenhuma pergunta dela: recomendamos revisá-la",
        rsNsOk: "Acertada; é preciso vê-la mesmo assim",
        rsNsOkSr: "Acertada no questionário inicial; esta seção não pode ser pulada, então é preciso vê-la mesmo assim",
        cvStart: "Começar o curso"
      },
      EQ: {
        kq: "Questionário final",
        ke: "Fim do curso",
        ok: "Aprovado",
        ko: "Ainda não aprovado",
        ko0: "Reprovado",
        line: "Sua nota: {a}% · você precisava de {b}%",
        you: "sua nota",
        need: "para ser aprovado",
        fin: "Concluir o curso",
        tI: "Você chegou ao final",
        fI: "Quase lá",
        tM: "Curso concluído",
        fM: "Questionário reprovado",
        tC: "Parabéns!",
        fC: "Faltou pouco",
        sC: "Você concluiu o curso e foi aprovado no questionário final.",
        sCf: "Revise o curso e tente de novo.",
        rq: "Repetir o questionário",
        rv: "Fazer o curso de novo",
        rvh: "Com “Fazer o curso de novo” você começa do primeiro slide e recupera as tentativas do questionário.",
        dt: "Fazer o curso de novo do zero?",
        db: "Você começará do primeiro slide e terá de novo todas as tentativas do questionário. Sua nota atual se mantém até você terminar a nova tentativa.",
        dbB: "Você começará do primeiro slide e terá de novo todas as tentativas do questionário. Sua nota atual se mantém até você terminar a nova tentativa; ficará guardada a melhor nota.",
        go: "Começar do zero",
        no: "Cancelar",
        done: "Você terminou o questionário final.",
        doneOk: "Você terminou o questionário final e foi aprovado.",
        doneKo: "Você terminou o questionário final, mas ainda não foi aprovado (precisava de {b}%).",
        see: "Resultado do questionário final"
      },
      VPL: {
        secOf: "Seção {n} de {t}",
        opens: "Abre ao continuar",
        cont: "Continuar com “{x}”",
        contPlain: "Continuar",
        cards: "Vire os cartões que faltam para continuar ({n} de {t}).",
        locked: "Você ainda não pode ir para essa seção: conclua antes as anteriores.",
        cur: "você está aqui",
        seen: "vista",
        lock: "bloqueada",
        sup: "aprovada",
        quiz: "Questionário final"
      },
      GL: {
        ab: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", st: "Começa com", ct: "Contém", ans: "Sua resposta", send: "Enviar", pass: "Pular", hint: "Dica",
        fin: "Terminar", okN: "certas", koN: "erradas", leftN: "por jogar", okN1: "certa", koN1: "errada", leftN1: "por jogar",
        last: "Última letra", yAns: "Sua resposta: “{a}”.", rg1: "{h} de {t} acertos no jogo", rgN: "{h} de {t} acertos nos jogos",
        rsOk: "Curso aprovado", rsKo: "Curso reprovado", rsMsg: "Você foi aprovado no curso.",
        okM: "Correto: {a}.", try1: "Não está correto. Você tem mais 1 tentativa.",
        tryN: "Não está correto. Você tem mais {n} tentativas.", koM: "A resposta era: {a}.", psM: "Pulada.", psB: "A {l} volta no final.", hintT: "Dica:",
        hintB: "Não gasta tentativas.", empty: "Escreva uma resposta ou toque em “Pular”.", lt: "Letra {l}, {n} de {t}.", endT: "Você terminou a roda",
        endL: "{h} acertos de {t}.", endL1: "1 acerto de {t}.", revB: "Revisar as {n}", revB1: "Revisar a errada", again: "Jogar de novo",
        stopT: "Terminar a roda agora?", stopB: "Faltam {n} letras sem resposta, e elas vão contar como erradas.", stopB1: "Falta 1 letra sem resposta, e ela vai contar como errada.",
        keep: "Continuar jogando", stop: "Terminar", list: "Letras e seu status", sn: ["certa", "errada", "por jogar", "atual"],
        intro: "{t} letras. Em cada uma, você lê uma definição e escreve a palavra. Se não souber, pule: ela volta no final.",
        ltc: "letra {n} de {t}", letN: "letras", let1: "letra", okB: "Isso mesmo!", koB: "Era {a}.", psC: "Ela volta no final.", intro1: "1 letra. Você lê a definição e escreve a palavra.", counts: "Conta para a nota.", nog: "Não conta para a nota.", endG: "Muito bem!", endN: "Você terminou.", missN: "Faltam {n} para revisar.", miss1: "Falta 1 para revisar.", miss0: "Você acertou todas.", ofW: "de {t} palavras", ofW1: "de 1 palavra", stopTC: "Terminar o quiz agora?", stopQ: "Faltam {n} perguntas sem resposta, e elas vão contar como erradas. Você leva {p} pontos.", stopQ1: "Falta 1 pergunta sem resposta, e ela vai contar como errada. Você leva {p} pontos.", stopA: "Terminar o jogo", barM: "O botão da barra agora é “{b}”.", resp: "Responder", stake: "Valendo {p}", sure: "{s} garantidos", rungKo: "errado", gotIt: "certa", notIt: "errada", practice: "Prática: não conta para a nota.", kept: "Sua nota deste jogo já está salva: {h} de {t}. Jogar de novo é só para praticar.",
        lvl: "Nível", lvlN: "Nível {n} de {t}", secd: "{p} garantidos", 
        right: "Correta", yours: "Sua resposta",
        l50: "Eliminar duas", call: "Dica", aud: "Plateia", used: "usado", nextQ: "Próxima pergunta", seeRes: "Ver o resultado",
        okUp: "Correto! Você sobe para o nível {n}.", okSafe: "Correto! Nível {n} concluído: você já tem {p} pontos garantidos.", okLast: "Correto! Você concluiu o último nível.",
        ckoM: "Não está correta. A correta é a {l}: {t}.", koBack: "Você volta para {p} pontos e continua no nível {n}.", koEnd: "O quiz acabou: você leva {p} pontos.",
        revTo: "Revisar “{s}”", l50M: "Restam as respostas {a} e {b}.", audT: "Votos simulados da plateia.", pick: "Escolha uma resposta.",
        introN: "{n} perguntas, da mais fácil à mais difícil.", safe1: "No nível {a} você garante os pontos.", safeN: "Nos níveis {a} você garante os pontos.", ll1: "Você tem um coringa.", llN: "Você tem {n} coringas.",
        noTime: "Sem limite de tempo.", onC: "Se errar, você continua jogando.", onE: "Se errar, o quiz acaba.", start: "Começar", ladder: "Níveis", 
        safe: "pontos garantidos", safeS: "garantidos", topS: "nível final", top: "final", quitT: "Parar com {p} pontos?",
        quitBd: "As perguntas que faltam não serão jogadas.", quitBk: "Se continuar e errar, você volta para {s} pontos.", quitGo: "Parar", reached: "Você chegou ao nível {n}",
        planted: "Você parou no nível {n}", take: "Você leva {p} pontos", line: "{h} acertos de {t} ({p}%).", line1: "1 acerto de {t} ({p}%).", usedL: "Você usou: {x}.", 
        toRev: "Para revisar", seeA: "Ver as respostas", hideA: "Ocultar as respostas", pts: "pontos", and: " e ", lvlSr: "Nível {n} de {t}, {p} pontos.",
        rungDone: "concluído", rungHere: "você está aqui", noAns: "Sem resposta", pend: "Termine o jogo “{t}” para ver sua nota.", goG: "Ir para o jogo", game: "Jogo"
      },
      DZ: {
        t0: "Verdadeiro", t1: "Falso", inT: "{n} cartões. Decida se cada frase é verdadeira ou falsa", inT1: "1 cartão. Decida se a frase é verdadeira ou falsa", inS: "{n} cartões. Decida para que lado vai cada um, “{a}” ou “{b}”", inS1: "1 cartão. Decida para que lado ele vai, “{a}” ou “{b}”", how: ": toque em um dos dois botões, use as setas esquerda e direita ou deslize o cartão.",
        cN: "cartões", c1: "cartão", ofC: "de {t} cartões", ofC1: "de 1 cartão", q: "“{s}”", okS: "Correto: {s}.", koS: "Era {s}.", okC: "Correto", drop: "Solte o cartão para responder.", ans: "Respostas", okN: "certos", okN1: "certo", koN: "errados", koN1: "errado", now: "atual", revB: "Revisar os {n} cartões", revB1: "Revisar o cartão errado", miss0: "Você acertou todos.",
        card: "Cartão {n} de {t}", role: "cartão", key: "{s} (tecla {k})", ok: "Correto: {s}.", ko: "Não. Era {s}.", score: "Acertos: {h}. Faltam: {n}.",
        end: "Você terminou. {h} acertos de {t}.", end1: "Você terminou. 1 acerto de {t}.",
        stopT: "Terminar agora?", stopB: "Faltam {n} cartões sem resposta, e eles vão contar como errados.", stopB1: "Falta 1 cartão sem resposta, e ele vai contar como errado.",
        ask: "Escolha {a} ou {b}.", done: "{a} de {t} respondidos"
      } },
    fr: { PL: {
        on: "activé",
        off: "désactivé",
        onShort: "oui",
        offShort: "non",
        a11yOnLbl: "Mode accessible activé",
        a11yNote: "Vous êtes en mode accessible\u00a0: texte plus grand et sans animations.",
        a11yOff: "Désactiver", pgTx: "Texte de la page", pgTb: "Tableau. Il défile horizontalement", pgAlt0: "Image de cette page, sans description.", pgTxOf: " de\u00a0: {t}", pgIn: "Sur l’image\u00a0:", pgAlt: "Image de cette page. Son texte suit.", pgAltD: "Image de cette page. Sa description suit.", gImg: "Image\u00a0:", xUsed: "déjà associé", endNo: "Nous n’avons pas pu confirmer l’enregistrement de votre progression. Prévenez la personne qui gère le cours.", xChange: "Modifiez votre réponse avant de vérifier à nouveau.",
        review: "Question de révision",
        reviewHint: "Ne compte pas dans le score",
        seenN: "vus",
        previewOne: "Aperçu d’une diapositive",
        needSteps: "Ouvrez toutes les étapes pour continuer ({n} sur {t} vues).",
        stSub: "Ouvrez chaque étape pour voir un exemple.",
        stSee: "Voir l’exemple",
        stHide: "Masquer l’exemple",
        stSeen: "Vue",
        stStep: "Étape {n}",
        stCount: "{n} étapes vues sur {t}",
        stLeft1: "Ouvrez l’étape restante pour continuer.",
        stLeftN: "Ouvrez les étapes restantes pour continuer.",
        stClose: "Fermer l’exemple",
        needCards: "Ouvrez toutes les cartes pour continuer ({n} sur {t} vues).",
        needPoints: "Ouvrez tous les points de l’image pour continuer ({n} sur {t} vus).",
        needItems: "Ouvrez tous les éléments de l’infographie pour continuer ({n} sur {t} vus).",
        needVideo: "Regardez la vidéo jusqu’à la fin pour continuer.",
        needAnswer: "Répondez et appuyez sur Vérifier pour continuer.",
        missing1: "Il vous reste 1 page",
        missingN: "Il vous reste {n} pages",
        missingBody: "Vous n’avez pas encore vu tout le cours. Appuyez sur une page pour y aller\u00a0:",
        goFirst: "Aller à la première",
        missHint: "Appuyez sur «\u00a0Terminer\u00a0» pour voir lesquelles et y revenir.",
        missHint1: "Appuyez sur «\u00a0Terminer\u00a0» pour voir laquelle et y revenir.",
        missList: "Pages qu’il vous reste à voir",
        goTo: "Aller à la page {n}\u00a0: {k}, {t}",
        kTalk: "Conversation", kVideo: "Vidéo", kQ: "Question", kDec: "Décision", kGame: "Jeu", kPage: "Page",
        stay: "Rester dans le cours",
        resumeTitle: "Reprendre là où vous vous êtes arrêté ou recommencer\u00a0?",
        resumeBody: "Si vous recommencez, vos réponses et votre progression sont effacées. Votre dernier score reste dans la plateforme jusqu’à ce que vous terminiez à nouveau.",
        resumeGo: "Reprendre là où je me suis arrêté",
        resumeNew: "Recommencer",
        stepOf: "Étape {n} sur {t}",
        menuTitle: "Menu du cours",
        menuSlides: "Diapositives",
        mnCur: "diapositive actuelle",
        mnSeen: "vue",
        mnPend: "pas encore vue",
        mnLock: "verrouillée jusqu’à ce que vous terminiez les précédentes",
        mnLocked: "Vous ne pouvez pas encore aller à cette diapositive\u00a0: terminez d’abord les précédentes.",
        mnGo: "Aller à",
        redoTitle: "Vous avez déjà terminé ce cours",
        redoBody: "Voulez-vous le refaire en entier\u00a0? Vos réponses et votre progression seront effacées. Votre dernier score reste dans la plateforme jusqu’à ce que vous terminiez à nouveau.",
        redoGo: "Refaire le cours",
        redoKeep: "Reprendre là où je me suis arrêté",
        dialog: "Avis",
        decision: "Décision",
        decHint: "Choisissez une option. Ensuite, vous pourrez revenir et essayer les autres.",
        decTry: "Vous pouvez essayer une autre option ou continuer avec celle que vous avez choisie.",
        decChosen: "Votre choix",
        decSeen: "Vue",
        decSub: "Choisissez une option\u00a0: voyez ce qui se passe.",
        needChoice: "Choisissez une option pour continuer.",
        option: "Option",
        yourChoice: "Vous avez choisi",
        goodChoice: "Bon choix",
        betterChoice: "Il existe une option plus adaptée\u00a0: vous pouvez en essayer une autre.",
        tryOther: "Essayer une autre option",
        endTitle: "Vous êtes arrivé à la fin",
        qiEyebrow: "Quiz final",
        qiTitle: "Vérifiez ce que vous avez appris",
        qiStart: "Commencer le quiz",
        qiN1: "1 question",
        qiN: "{n} questions",
        qiPass: "Score minimum\u00a0: {n}\u00a0%",
        qiAtt: "Tentatives\u00a0: {n}",
        qiAttInf: "Tentatives\u00a0: illimitées",
        qiKeepLast: "Le dernier score est conservé",
        qiKeepBest: "Le meilleur score est conservé",
        qiTry: "Tentative {n} sur {t}",
        qiTryN: "Tentative {n}",
        qiNoMore: "Vous avez épuisé les tentatives du quiz. Votre score est déjà enregistré.",
        qiList: "Informations sur le quiz",
        qPassed: "Quiz réussi",
        qFailed: "Quiz échoué",
        qPassMsg: "Vous avez réussi le quiz final.",
        qFailTitle: "Vous n’avez pas réussi cette fois",
        keptBest: "Votre meilleur score est conservé",
        thisTry: "Pour cette tentative\u00a0: {n}\u00a0%",
        keptNote: "Votre score enregistré ne change pas\u00a0: c’est le meilleur qui compte.",
        endMsg: "Vous avez vu toutes les pages du cours. Appuyez sur «\u00a0Terminer\u00a0» pour fermer.",
        doneTitle: "Vous avez déjà terminé ce cours",
        doneBody: "Vous avez épuisé les tentatives du quiz et votre score est déjà enregistré. Vous pouvez revoir le contenu quand vous voulez\u00a0: cela ne change pas votre score.",
        reviewGo: "Revoir le contenu",
        freshGo: "Repartir de zéro",
        freshNote: "«\u00a0Repartir de zéro\u00a0»\u00a0: votre progression est effacée et vous récupérez toutes vos tentatives.",
        ptEyebrow: "Quiz initial",
        ptTitle: "Avant de commencer, vérifiez ce que vous savez déjà",
        ptText: "Répondez à quelques questions sur chaque section. Les sections que vous maîtrisez déjà seront validées\u00a0: vous pourrez les sauter ou les voir si vous le souhaitez.",
        ptStart: "Commencer le quiz",
        ptPct: "Vous validez une section avec {n}\u00a0% de bonnes réponses",
        ptNoScore: "Dans les sections que vous validez, vos bonnes réponses comptent dans le score final",
        ptNeed: "Répondez et appuyez sur «\u00a0Répondre\u00a0» pour continuer.",
        ptOpt: "Ce que vous savez déjà sera facultatif",
        ptList: "Informations sur le quiz initial",
        ptDone: "Vous avez déjà fait le quiz initial.",
        ptSeeItin: "Voir votre parcours",
        ptKick: "Quiz initial · Question {n} sur {t}",
        ptAnswer: "Répondre",
        ptSaved: "Réponse enregistrée.",
        ptSavedHint: "Appuyez sur «\u00a0Suivant\u00a0» pour continuer. À la fin, vous verrez quelles sections vous maîtrisez déjà.",
        itTitle: "Votre parcours",
        itNone: "Dans le quiz initial, vous n’avez validé aucune section\u00a0: vous devez toutes les voir.",
        itOne: "Dans le quiz initial, vous avez validé {x}. Elle est facultative\u00a0: vous pouvez la revoir si vous le souhaitez.",
        itMany: "Dans le quiz initial, vous avez validé {x}. Elles sont facultatives\u00a0: vous pouvez les revoir si vous le souhaitez.",
        itAnd: " et ",
        itSeq: "Chaque section s’ouvre quand vous terminez la précédente.",
        itStart: "Commencer",
        itGo: "Continuer",
        itStartBy: "Commencer par «\u00a0{x}\u00a0»",
        itContBy: "Continuer avec «\u00a0{x}\u00a0»",
        itCur: "Vous êtes ici",
        itSup: "Validée · facultative",
        itSupSr: "validée dans le quiz initial, facultative",
        itOk: "Revoir",
        itOkSr: "vue, revoir",
        itPend: "Commencer",
        itLockSr: "verrouillée, s’ouvre quand vous terminez les précédentes",
        itLocked: "«\u00a0{x}\u00a0» s’ouvrira quand vous aurez terminé les sections précédentes. Continuez avec «\u00a0{y}\u00a0»\u00a0!",
        itLockedEnd: "«\u00a0{x}\u00a0» s’ouvrira quand vous aurez terminé les sections précédentes.",
        itToca: "À vous",
        ixSup: "Validée · vous pouvez la sauter",
        ixSupSr: "validée dans le quiz initial, vous pouvez la sauter",
        ixBack: "Vous avez terminé le quiz initial.",
        ixOne: "Dans le quiz initial, vous avez validé {x}\u00a0: vous pouvez la sauter ou la revoir.",
        ixMany: "Dans le quiz initial, vous avez validé {x}\u00a0: vous pouvez les sauter ou les revoir.",
        ptSeeIx: "Voir le sommaire",
        ptFirst: "Faites d’abord le quiz initial.",
        ptCont: "Continuer le quiz",
        ixContPt: " · Continuez le quiz initial",
        ixAfterPt: "Après le quiz",
        ixAfterPtSr: "s’ouvre après le quiz initial",
        ixStartPt: " · Commencez par le quiz initial",
        gateBack: "D’abord, terminez ce qui manque\u00a0: nous vous y emmenons.",
        itYa: "Déjà validées (facultatives)",
        itAcur: "Vous êtes ici",
        itAlk: "Verrouillée jusqu’à ce que vous terminiez la précédente",
        itApe: "À faire",
        itAok: "Vue",
        itAsup: "Validée dans le quiz · facultative",
        itList: "Sections du cours",
        mnSup: "Validée dans le quiz initial",
        mnSeenTag: "Vue",
        mnSupTag: "Validée",
        mnSupSr: "validée dans le quiz initial, facultative",
        cbTitle: "Détail du score",
        cbPre: "Sections validées dans le quiz initial ({n})",
        cbQuiz: "Quiz final (autres sections)",
        cbTot: "Total",
        cbOf: "{a} sur {b}",
        allBadge: "Cours réussi avec le quiz initial",
        allMsg: "Vous avez réussi le cours avec le quiz initial\u00a0: vous maîtrisiez déjà toutes les sections et votre score est celui du quiz.",
        allMiss1: "Vous avez réussi le cours avec le quiz initial. Vous n’avez pas validé {x}, qui n’a pas de questions dans le quiz final\u00a0: nous vous conseillons de la revoir.",
        allMissN: "Vous avez réussi le cours avec le quiz initial. Vous n’avez pas validé {x}, qui n’ont pas de questions dans le quiz final\u00a0: nous vous conseillons de les revoir.",
        cbScore: "Votre score · {a} questions sur {b} (quiz initial et quiz)",
        rvLow: "Vous n’avez pas atteint le score minimum\u00a0: vous avez {a}\u00a0% et il vous faut {b}\u00a0%.",
        rvNear: " Vous y êtes presque.",
        rvRec: " Nous vous conseillons de revoir\u00a0:",
        rvRow: "{a} sur {b} fausses",
        rvSkipped: "Vous l’avez sautée grâce au quiz initial",
        rvSup: "Validée dans le quiz initial",
        rvGo: "Revoir",
        rvGoSr: "Revoir «\u00a0{x}\u00a0»",
        rvAll: "Revoir les sections",
        rvLater: "Quand vous voulez, vous pouvez réessayer.",
        rvLeft1: " Il vous reste 1 tentative.",
        rvLeftN: " Il vous reste {n} tentatives.",
        rvNone: "Il ne vous reste plus de tentatives\u00a0: vous pouvez revoir le contenu quand vous voulez.",
        rvList: "Sections à revoir",
        passedBody: "Vous avez déjà réussi le quiz et votre score est enregistré. Vous pouvez revoir le contenu quand vous voulez\u00a0: cela ne change pas votre score.",
        rsTitle: "Voulez-vous recommencer depuis le début\u00a0?",
        rsBodyQ: "Oui\u00a0: votre progression est effacée et vous récupérez toutes vos tentatives.\nNon\u00a0: vous reprenez là où vous vous êtes arrêté.",
        rsBody: "Oui\u00a0: votre progression est effacée.\nNon\u00a0: vous reprenez là où vous vous êtes arrêté.",
        rsKeep: "\nVotre score reste dans la plateforme jusqu’à ce que vous terminiez à nouveau.",
        rsLast: " Si vous recommencez, c’est le score obtenu alors qui compte.",
        rsYes: "Oui",
        rsNo: "Non, continuer",
        ixTitle: "Contenu du cours",
        ixSeen: "{p}\u00a0% du cours vu",
        ixAt: " · Vous êtes dans «\u00a0{x}\u00a0»",
        ixGo: "Continuer",
        ixMenu: "Sommaire des sections",
        ixList: "Sections du cours",
        ixBlock: "Bloc {n} · Sections {a} à {b}",
        pgOf: "Page {n} sur {t}",
        pgPrev: "Page précédente",
        pgNext: "Page suivante",
        itLockGo: "Terminez {y} pour déverrouiller «\u00a0{x}\u00a0».",
        itLockMany: "Terminez les sections précédentes pour déverrouiller «\u00a0{x}\u00a0».",
        itSeen: "Vue",
        itLockLbl: "Verrouillée",
        itLockShort: "Terminez les précédentes",
        itLockNow: "S’ouvre quand vous aurez terminé «\u00a0{y}\u00a0».",
        rsSec: "Votre résultat par section",
        rsOk1: "Correcte",
        rsKo1: "À revoir",
        rsOkN: "{a} sur {b} correctes",
        rsSecGo: "Voir votre résultat par section",
        rvListGo: "Voir les sections à revoir",
        rsBack: "Revenir à votre score",
        rsSub: "Votre score\u00a0: {n}\u00a0%",
        rsSubKo: "score minimum\u00a0: {n}\u00a0%",
        rvRec2: " Nous vous conseillons de revoir les sections avec des erreurs.",
        tryAgain: "Réessayez", tryAgainSr: "Choisissez à nouveau votre réponse.", seeAns: "Voir la réponse", qNext: "Question suivante", qSeeRes: "Voir le résultat", noneTitle: "Vous n’avez pas atteint le score minimum", noneMsg: "Il ne vous reste plus de tentatives. Le contenu reste accessible pour le revoir.", rvSecs: "Revoir les sections",
        rsOk: "{a} sur {b} justes",
        rsKo: "{a} sur {b} fausses",
        rsSupd: "Validée dans le quiz initial",
        rsAll: "Résultat des sections",
        rnNote: "{a} bonnes réponses sur {b}",
        rnMin: "Score minimum\u00a0: {n}\u00a0%",
        rnHow: "Comment votre score est calculé",
        rnPre: "Quiz initial",
        rnPreN: "({n} sections validées)",
        rnPre1: "(1 section validée)",
        rnQuiz: "Quiz final",
        rnQuizN: "(autres sections)",
        rnFoot: "Le score combine les sections validées dans le quiz initial et le quiz final.",
        ctPre: "Quiz",
        ctOpt: "Facultative",
        ctPreSr: "Quiz initial\u00a0: ne compte pas dans la progression",
        ctOptSr: "Section facultative\u00a0: ne compte pas dans la progression",
        rsNoPt: "Non validée dans le quiz initial",
        rsNoPtSr: "Non validée dans le quiz initial. Elle n’a pas de questions propres dans le quiz final\u00a0: nous vous conseillons de la revoir",
        rsNoPtSr2: "Non validée dans le quiz initial. Aucune de ses questions n’est sortie dans cette tentative du quiz final\u00a0: nous vous conseillons de la revoir",
        rsNsOk: "Correcte\u00a0; vous devez quand même la voir",
        rsNsOkSr: "Correcte dans le quiz initial\u00a0; cette section ne peut pas être sautée, vous devez donc quand même la voir",
        cvStart: "Commencer le cours"
      },
      EQ: {
        kq: "Quiz final",
        ke: "Fin du cours",
        ok: "Réussi",
        ko: "Pas encore réussi",
        ko0: "Échoué",
        line: "Votre score\u00a0: {a}\u00a0% · il vous fallait {b}\u00a0%",
        you: "votre score",
        need: "pour réussir",
        fin: "Terminer le cours",
        tI: "Vous êtes arrivé à la fin",
        fI: "Vous y êtes presque",
        tM: "Cours terminé",
        fM: "Quiz échoué",
        tC: "Félicitations\u00a0!",
        fC: "C’était presque ça",
        sC: "Vous avez terminé le cours et réussi le quiz final.",
        sCf: "Revoyez le cours et réessayez.",
        rq: "Refaire le quiz",
        rv: "Refaire le cours",
        rvh: "Avec «\u00a0Refaire le cours\u00a0», vous repartez de la première diapositive et récupérez vos tentatives du quiz.",
        dt: "Refaire le cours depuis le début\u00a0?",
        db: "Vous repartirez de la première diapositive et aurez de nouveau toutes vos tentatives du quiz. Votre score actuel est conservé jusqu’à ce que vous terminiez la nouvelle tentative.",
        dbB: "Vous repartirez de la première diapositive et aurez de nouveau toutes vos tentatives du quiz. Votre score actuel est conservé jusqu’à ce que vous terminiez la nouvelle tentative\u00a0; votre meilleur score sera conservé.",
        go: "Repartir de zéro",
        no: "Annuler",
        done: "Vous avez terminé le quiz final.",
        doneOk: "Vous avez terminé et réussi le quiz final.",
        doneKo: "Vous avez terminé le quiz final, mais vous ne l’avez pas encore réussi (il vous fallait {b}\u00a0%).",
        see: "Résultat du quiz final"
      },
      VPL: {
        secOf: "Section {n} sur {t}",
        opens: "S’ouvre quand vous continuez",
        cont: "Continuer avec «\u00a0{x}\u00a0»",
        contPlain: "Continuer",
        cards: "Retournez les cartes restantes pour continuer ({n} sur {t}).",
        locked: "Vous ne pouvez pas encore aller à cette section\u00a0: terminez d’abord les précédentes.",
        cur: "vous êtes ici",
        seen: "vue",
        lock: "verrouillée",
        sup: "validée",
        quiz: "Quiz final"
      },
      GL: {
        ab: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", st: "Commence par", ct: "Contient", ans: "Votre réponse", send: "Envoyer", pass: "Passer", hint: "Indice",
        fin: "Terminer", okN: "trouvées", koN: "ratées", leftN: "à jouer", okN1: "trouvée", koN1: "ratée", leftN1: "à jouer",
        last: "Dernière lettre", yAns: "Votre réponse\u00a0: «\u00a0{a}\u00a0».", rg1: "{h} sur {t} bonnes réponses dans le jeu", rgN: "{h} sur {t} bonnes réponses dans les jeux",
        rsOk: "Cours réussi", rsKo: "Cours non réussi", rsMsg: "Vous avez réussi le cours.",
        okM: "Correct\u00a0: {a}.", try1: "Ce n’est pas correct. Il vous reste 1 tentative.",
        tryN: "Ce n’est pas correct. Il vous reste {n} tentatives.", koM: "La réponse était\u00a0: {a}.", psM: "Passée.", psB: "Le {l} reviendra à la fin.", hintT: "Indice\u00a0:",
        hintB: "Ne coûte pas de tentative.", empty: "Écrivez une réponse ou appuyez sur «\u00a0Passer\u00a0».", lt: "Lettre {l}, {n} sur {t}.", endT: "Vous avez terminé la roue",
        endL: "Bonnes réponses\u00a0: {h} sur {t}.", endL1: "Bonnes réponses\u00a0: 1 sur {t}.", revB: "Réviser les {n} lettres", revB1: "Réviser la lettre ratée", again: "Rejouer",
        stopT: "Terminer la roue maintenant\u00a0?", stopB: "{n} lettres sont sans réponse et compteront comme ratées.", stopB1: "1 lettre est sans réponse et comptera comme ratée.",
        keep: "Continuer à jouer", stop: "Terminer", list: "Lettres et leur état", sn: ["trouvée", "ratée", "à jouer", "en cours"],
        intro: "{t} lettres. Pour chacune, lisez la définition et écrivez le mot. Si vous ne savez pas, passez\u00a0: la lettre reviendra à la fin.",
        ltc: "lettre {n} sur {t}", letN: "lettres", let1: "lettre", okB: "C’est ça\u00a0!", koB: "La réponse était\u00a0: {a}.", psC: "Elle reviendra à la fin.", intro1: "1 lettre. Lisez sa définition et écrivez le mot.", counts: "Compte dans le score.", nog: "Ne compte pas dans le score.", endG: "Très bien\u00a0!", endN: "Vous avez terminé.", missN: "Il vous en reste {n} à réviser.", miss1: "Il vous en reste 1 à réviser.", miss0: "Vous les avez toutes trouvées.", ofW: "sur {t} mots", ofW1: "sur 1 mot", stopTC: "Terminer le défi maintenant\u00a0?", stopQ: "{n} questions sont sans réponse et compteront comme ratées. Vous repartez avec {p} points.", stopQ1: "1 question est sans réponse et comptera comme ratée. Vous repartez avec {p} points.", stopA: "Terminer le jeu", barM: "Le bouton de la barre du haut est maintenant «\u00a0{b}\u00a0».", resp: "Répondre", stake: "Vous jouez pour {p} points", sure: "{s} points assurés", rungKo: "raté", gotIt: "réussie", notIt: "ratée", practice: "Entraînement\u00a0: ne compte pas dans le score.", kept: "Votre score pour ce jeu est déjà enregistré\u00a0: {h} sur {t}. Rejouer sert seulement à vous entraîner.",
        lvl: "Niveau", lvlN: "Niveau {n} sur {t}", secd: "{p} points assurés", 
        right: "Correcte", yours: "Votre réponse",
        l50: "Retirer deux réponses", call: "Indice", aud: "Vote du public", used: "utilisé", nextQ: "Question suivante", seeRes: "Voir le résultat",
        okUp: "Correct\u00a0! Vous passez au niveau {n}.", okSafe: "Correct\u00a0! Niveau {n} réussi\u00a0: vous avez maintenant {p} points assurés.", okLast: "Correct\u00a0! Vous avez réussi le dernier niveau.",
        ckoM: "Ce n’est pas la bonne réponse. La bonne réponse est la {l}\u00a0: {t}.", koBack: "Vous revenez à {p} points et continuez au niveau {n}.", koEnd: "Le défi est terminé\u00a0: vous repartez avec {p} points.",
        revTo: "Réviser «\u00a0{s}\u00a0»", l50M: "Il reste les réponses {a} et {b}.", audT: "Votes simulés du public.", pick: "Choisissez une réponse.",
        introN: "{n} questions, de la plus facile à la plus difficile.", safe1: "Au niveau {a}, vos points sont assurés.", safeN: "Aux niveaux {a}, vos points sont assurés.", ll1: "Vous avez un joker.", llN: "Vous avez {n} jokers.",
        noTime: "Sans limite de temps.", onC: "En cas d’erreur, vous continuez à jouer.", onE: "En cas d’erreur, le défi s’arrête.", start: "Commencer", ladder: "Niveaux", 
        safe: "points assurés", safeS: "assurés", topS: "niveau final", top: "final", quitT: "Vous arrêter avec {p} points\u00a0?",
        quitBd: "Les questions restantes ne seront pas jouées.", quitBk: "Si vous continuez et que vous vous trompez, vous revenez à {s} points.", quitGo: "Je m’arrête", reached: "Niveau {n} atteint",
        planted: "Arrêt au niveau {n}", take: "Vous repartez avec {p} points", line: "Bonnes réponses\u00a0: {h} sur {t} ({p}\u00a0%).", line1: "Bonnes réponses\u00a0: 1 sur {t} ({p}\u00a0%).", usedL: "Jokers utilisés\u00a0: {x}.", 
        toRev: "À réviser", seeA: "Voir les réponses", hideA: "Masquer les réponses", pts: "points", and: " et ", lvlSr: "Niveau {n} sur {t}, {p} points.",
        rungDone: "réussi", rungHere: "vous êtes ici", noAns: "Sans réponse", pend: "Terminez le jeu «\u00a0{t}\u00a0» pour voir votre score.", goG: "Aller au jeu", game: "Jeu"
      },
      DZ: {
        t0: "Vrai", t1: "Faux", inT: "{n} cartes. Décidez si chaque phrase est vraie ou fausse", inT1: "1 carte. Décidez si la phrase est vraie ou fausse", inS: "{n} cartes. Décidez de quel côté va chacune, «\u00a0{a}\u00a0» ou «\u00a0{b}\u00a0»", inS1: "1 carte. Décidez de quel côté elle va, «\u00a0{a}\u00a0» ou «\u00a0{b}\u00a0»", how: "\u00a0: appuyez sur l’un des deux boutons, utilisez les flèches gauche et droite ou faites glisser la carte.",
        cN: "cartes", c1: "carte", ofC: "sur {t} cartes", ofC1: "sur 1 carte", q: "«\u00a0{s}\u00a0»", okS: "Correct\u00a0: {s}.", koS: "C’était {s}.", okC: "Correcte", drop: "Relâchez la carte pour répondre.", ans: "Réponses", okN: "réussies", okN1: "réussie", koN: "ratées", koN1: "ratée", now: "en cours", revB: "Réviser les {n} cartes", revB1: "Réviser la carte ratée", miss0: "Vous les avez toutes réussies.",
        card: "Carte {n} sur {t}", role: "carte", key: "{s} (touche {k})", ok: "Correct\u00a0: {s}.", ko: "Non. C’était {s}.", score: "Bonnes réponses\u00a0: {h}. Restantes\u00a0: {n}.",
        end: "Vous avez terminé. {h} bonnes réponses sur {t}.", end1: "Vous avez terminé. 1 bonne réponse sur {t}.",
        stopT: "Terminer maintenant\u00a0?", stopB: "{n} cartes sont encore sans réponse et compteront comme ratées.", stopB1: "1 carte est encore sans réponse et comptera comme ratée.",
        ask: "Choisissez {a} ou {b}.", done: "Réponses données\u00a0: {a} sur {t}"
      } }
  };
  var HTX = {
    es: { menu: "Menú", sections: "Secciones", crTitle: "Créditos de las imágenes", crBy: "Imagen de ", crOn: " en Pixabay: ", crPixLic: "Licencia de Pixabay (uso libre, también comercial): ", crBank: "Banco de imágenes de Lienzoo", crSource: "Origen: ", crLic: "Licencia: " },
    en: { menu: "Menu", sections: "Sections", crTitle: "Image credits", crBy: "Image by ", crOn: " on Pixabay: ", crPixLic: "Pixabay licence (free to use, also commercially): ", crBank: "Lienzoo image bank", crSource: "Source: ", crLic: "Licence: " },
    pt: {
      menu: "Menu",
      sections: "Seções",
      crTitle: "Créditos das imagens",
      crBy: "Imagem de ",
      crOn: " no Pixabay: ",
      crPixLic: "Licença do Pixabay (uso livre, inclusive comercial): ",
      crBank: "Banco de imagens do Lienzoo",
      crSource: "Origem: ",
      crLic: "Licença: ",
      ft_odt: "OpenDocument (texto)",
      ft_ods: "OpenDocument (planilha)",
      ft_odp: "OpenDocument (apresentação)",
      bl_cc0: "CC0 1.0 (domínio público)",
      bl_pdm: "Marca de Domínio Público 1.0",
      bl_ia: "Imagem gerada com IA"
    },
    fr: {
      menu: "Menu",
      sections: "Sections",
      crTitle: "Crédits des images",
      crBy: "Image de ",
      crOn: " sur Pixabay\u00a0: ",
      crPixLic: "Licence Pixabay (utilisation libre, y compris commerciale)\u00a0: ",
      crBank: "Banque d’images de Lienzoo",
      crSource: "Source\u00a0: ",
      crLic: "Licence\u00a0: ",
      ft_odt: "OpenDocument (texte)",
      ft_ods: "OpenDocument (feuille de calcul)",
      ft_odp: "OpenDocument (présentation)",
      bl_cc0: "CC0 1.0 (domaine public)",
      bl_pdm: "Marque du domaine public 1.0",
      bl_ia: "Image générée par IA"
    }
  };

  function escXml(s) {
    return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  }
  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function safeJson(obj) {
    return JSON.stringify(obj).replace(/</g, "\\u003c")
      .replace(new RegExp("\\u2028", "g"), "\\u2028").replace(new RegExp("\\u2029", "g"), "\\u2029");
  }
  function slugify(s) {
    return String(s || "curso").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 60) || "curso";
  }
  function fileName(s) {
    var n = String(s || "").replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim()
      .replace(/^\.+/, "").slice(0, 120).trim();
    return n || "curso";
  }
  function validColor(c) {
    return /^#[0-9a-fA-F]{6}$/.test(c || "") ? c : "#1a73c9";
  }
  function clampInt(v, lo, hi, def) {
    var n = parseInt(v, 10);
    if (isNaN(n)) { return def; }
    return Math.max(lo, Math.min(hi, n));
  }
  function pad(n) { return String(n).padStart(3, "0"); }
  function str(s, max) { return String(s == null ? "" : s).slice(0, max || 2000); }

  var PG_MAX = 20000;
  function pgParse(text) {
    var ls = str(text, PG_MAX).split(/\n/), out = [], first = true, i = 0, UL = /^(\s*)[•▪◦●○■□‣·–—►✓➢-]\s+(\S.*)$/, OL = /^(\s*)(\d{1,3})[.)]\s+(\S.*)$/, TR = /^\s*\|.*\|\s*$/;
    function row(l) { return l.trim().slice(1, -1).split(/\s*\|\s*/).map(function (c) { return c.trim(); }); }
    function lvl(m) { return Math.min(5, Math.floor(m[1].replace(/\t/g, "  ").length / 2)); }
    while (i < ls.length) {
      var l = ls[i]; if (!l.trim()) { i++; continue; }
      if (TR.test(l) && l.trim().length > 2) {
        var t = { k: "t", h: 0, x: [] };
        while (i < ls.length && TR.test(ls[i])) { var c = row(ls[i]); if (t.x.length === 1 && c.every(function (y) { return /^:?-{2,}:?$/.test(y); })) { t.h = 1; } else { t.x.push(c); } i++; }
        out.push(t); first = false; continue;
      }
      var it = [], j = i, m, n = 0, last = [], dash = 0;
      for (; j < ls.length; j++) {
        if (!ls[j].trim()) { break; }
        if ((m = OL.exec(ls[j]))) { var v = +m[2], lo = lvl(m); if (last[lo] != null ? v !== last[lo] + 1 : v > 1 && it.length > 0) { break; } last[lo] = v; last.length = lo + 1; it.push([lo, v, m[3].trim()]); n++; }
        else if ((m = UL.exec(ls[j]))) { if (/^[–—-]$/.test(ls[j].trim().charAt(0))) { dash++; } last.length = Math.min(last.length, lvl(m)); it.push([lvl(m), 0, m[2].trim()]); }
        else { break; }
      }
      if (it.length && (it.length > 1 || (!n && !dash))) { var lo0 = Math.min.apply(null, it.map(function (y) { return y[0]; })); it.forEach(function (y) { y[0] -= lo0; }); out.push({ k: "l", x: it }); i = j; first = false; continue; }
      l = l.replace(/\s+/g, " ").trim();
      if (first && l.length <= 160) { out.push({ k: "h", x: l }); } else { out.push({ k: "p", x: l }); }
      first = false; i++;
    }
    return out;
  }
  function pgTxt(r) { return (Array.isArray(r) ? r : [r]).map(function (x) { return Array.isArray(x) ? x[0] : x; }).join(""); }
  function pgWrite(bs) {
    var cel = function (c) { return pgTxt(c).replace(/\s+/g, " ").replace(/\|/g, "/").trim(); };
    return (bs || []).map(function (b) {
      if (b.k === "l") { return b.x.map(function (y) { return new Array(y[0] + 1).join("  ") + (y[1] ? y[1] + "." : "•") + " " + pgTxt(y[2]); }).join("\n"); }
      if (b.k === "t") { var rows = b.x.map(function (c) { return "| " + c.map(cel).join(" | ") + " |"; }); if (b.h && b.x[0]) { rows.splice(1, 0, "| " + b.x[0].map(function () { return "---"; }).join(" | ") + " |"); } return rows.join("\n"); }
      return pgTxt(b.x);
    }).filter(Boolean).join("\n");
  }
  function pgCtx(ls, i) {
    var T = ls.map(function (s) { return String(s).replace(/\s+/g, " ").trim().replace(/^([•▪◦●○■□‣·–—►✓➢-]|\d{1,3}[.)])\s+/, ""); }), a = i, z = i;
    while (a > 0 && (T[a - 1] === T[i] || !T[a - 1])) { a--; } while (z < T.length - 1 && T[z + 1] === T[i]) { z++; }
    return T.filter(function (s) { return s === T[i]; }).length + "|" + (i - a) + "/" + (z - a) + "|" + (a ? T[a - 1].slice(0, 300) : "");
  }
  function pgLinks(bs, links, keep) {
    var us = [], rows = [], nr = 0, tail = [];
    function unit(o, k, no) { us.push({ o: o, k: k, s: pgTxt(o[k]), li: nr, no: no, put: [] }); }
    bs.forEach(function (b) {
      if (b.k === "l") { b.x.forEach(function (y) { unit(y, 2); nr++; }); }
      else if (b.k === "t") { b.x.forEach(function (c, n) { var u0 = us.length; c.forEach(function (z, m) { unit(c, m); }); rows.push(us.slice(u0)); nr++; if (b.h && !n) { nr++; } }); }
      else { unit(b, "x", b.k === "h"); nr++; }
    });
    function word(s, p, t) { return !(/[\p{L}\p{N}]/u.test(s.charAt(p - 1)) && /^[\p{L}\p{N}]/u.test(t)) && !(/[\p{L}\p{N}]/u.test(s.charAt(p + t.length)) && /[\p{L}\p{N}]$/u.test(t)); }
    function find(list, t) { var o = []; list.forEach(function (u) { for (var p = u.s.indexOf(t); p >= 0; p = u.s.indexOf(t, p + t.length)) { if (word(u.s, p, t)) { o.push([u, p]); } } }); return o; }
    function bare(s) { return String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""); }
    var wset = Object.create(null); us.forEach(function (u) { (u.s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).forEach(function (w) { wset[w] = 1; }); });
    function known(s) { var w = s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; return w.length > 0 && w.filter(function (x) { return wset[x]; }).length >= w.length * 0.7; }
    var ls = (links || []).filter(function (l) { return l && l.text && l.url; }).map(function (l) { return { t: String(l.text).replace(/\s+/g, " ").trim(), u: l.url, ln: typeof l.ln === "string" ? l.ln : "", at: +l.at || 0, li: typeof l.li === "number" ? l.li : -1, nl: l.nl, cx: typeof l.cx === "string" ? l.cx : "", tr: l.tr, o: l }; }).filter(function (l) { return l.t; });
    var all = us.map(function (u) { return u.s; });
    function mine(h, l) { var f = function (s) { return s.slice(s.indexOf("|")); }; return l.cx ? f(pgCtx(all, us.indexOf(h[0]))) === f(l.cx) : l.nl === nr && h[0].li === l.li; }
    ls.forEach(function (l) {
      var c = [], own = [], twin = parseInt(l.cx, 10) > 1 || ls.some(function (z) { return l.ln && z.ln === l.ln && z.li !== l.li; });
      if (l.tr === 1 && l.nl === nr) {
        c = find(us.filter(function (u) { return u.li === l.li; }), l.t); if (c.length > 1) { c = c.filter(function (h) { return h[0].s === l.ln && h[1] === l.at; }); }
      } else if (l.ln) {
        own = us.filter(function (u) { return u.s === l.ln || (u.s.length - l.ln.length < 5 && u.s.slice(-l.ln.length) === l.ln && !/\p{L}/u.test(u.s.slice(0, -l.ln.length))); });
        c = own.map(function (u) { return [u, l.at + u.s.length - l.ln.length]; }).filter(function (h) { return h[0].s.substr(h[1], l.t.length) === l.t; });
        if (c.length > 1 || twin) { c = c.filter(function (h) { return mine(h, l); }); }
        if (!own.length) {
          var rw = rows.filter(function (r) { return bare(r.map(function (u) { return u.s; }).join(" ")) === bare(l.ln); });
          if (rw.length === 1 && !twin) { own = [{ s: l.ln }]; var nth = find([{ s: l.ln }], l.t).filter(function (h) { return h[1] < l.at; }).length, hs = find(rw[0], l.t); c = hs.length > nth && find([{ s: l.ln }], l.t).length === hs.length ? [hs[nth]] : []; }
          else if (rw.length) { own = [{ s: l.ln }]; }
        }
      }
      if (l.tr === 2 || (c.length !== 1 && l.ln && !l.tr)) { c = []; }
      else if (c.length !== 1) {
        c = find(us, l.t); var same = ls.filter(function (z) { return z.t === l.t; });
        if (c.length && same.length === c.length && same.every(function (z) { return z.u === l.u; })) { c = [c[same.indexOf(l)]]; }
        else if (same.length > 1 || own.length) { c = []; }
      }
      var h = c.length === 1 ? c[0] : null, e = h && h[1] + l.t.length;
      if (h && !h[0].no && !h[0].put.some(function (z) { return z[0] < e && h[1] < z[0] + z[1].length; })) { h[0].put.push([h[1], l.t, l.u]); if (keep) { l.o.ln = h[0].s; l.o.at = h[1]; l.o.li = h[0].li; l.o.nl = nr; l.o.cx = pgCtx(all, us.indexOf(h[0])); l.o.tr = 1; } } else { l.own = h ? h[0] : own[0] || (l.ln && (!l.tr || known(l.ln)) ? { s: l.ln } : null); tail.push(l); if (keep) { l.o.tr = 2; } }
    });
    us.forEach(function (u) {
      if (!u.put.length) { return; }
      var a = [], p = 0; u.put.sort(function (x, y) { return x[0] - y[0]; }).forEach(function (z) { a.push(u.s.slice(p, z[0]), [z[1], z[2]]); p = z[0] + z[1].length; }); a.push(u.s.slice(p));
      u.o[u.k] = a.filter(function (z) { return z !== ""; });
    });
    var seen = {}; tail.forEach(function (l) {
      var k = l.u + " " + l.t; if (seen[k] || us.some(function (u) { return u.put.some(function (z) { return z[2] === l.u && z[1] === l.t; }); })) { return; } seen[k] = 1;
      bs.push({ k: "p", x: l.own && l.own.s !== l.t ? [[l.t, l.u], " (" + l.own.s + ")"] : [[l.t, l.u]] });
    });
    return bs;
  }
  function pgKeep(text, links) { pgLinks(pgParse(text), links, true); }
  function pgAnchor(bs, links, extra) {
    var as = [], nr = 0, all = [];
    function walk(r) { var s = pgTxt(r), p = 0, i = all.push(s) - 1; (Array.isArray(r) ? r : [r]).forEach(function (x) { if (Array.isArray(x)) { as.push({ ln: s.replace(/\s+/g, " ").trim(), t: x[0], u: x[1], at: p, p: 0, li: nr, i: i }); p += x[0].length; } else { p += String(x).length; } }); }
    (bs || []).forEach(function (b) { if (b.k === "l") { b.x.forEach(function (y) { walk(y[2]); nr++; }); } else if (b.k === "t") { b.x.forEach(function (c, n) { c.forEach(walk); nr++; if (b.h && !n) { nr++; } }); } else { walk(b.x); nr++; } });
    (links || []).forEach(function (l) { as.some(function (a) { var q = a.u === l.url ? a.t.indexOf(l.text, a.p) : -1; if (q < 0 || a.ln.length > 2000) { return false; } a.p = q + l.text.length; l.ln = a.ln; l.at = a.at + q; l.li = a.li; l.nl = nr + (extra || 0); l.cx = pgCtx(all, a.i); return true; }); });
    return links;
  }
  function pgClean(a) {
    if (!Array.isArray(a)) { return null; }
    var left = PG_MAX, T = function (x) { var v = str(x, left).replace(/\s+/g, " "); left -= v.length; return v; };
    var R = function (r) { var o = (Array.isArray(r) ? r : [r]).slice(0, 400).map(function (x) { if (!Array.isArray(x)) { return T(x); } var u = safeUrl(x[1]); return u ? [T(x[0]), u] : T(x[0]); }).filter(function (x) { return x !== ""; }); return o.length === 1 && typeof o[0] === "string" ? o[0] : o.length ? o : ""; };
    return a.slice(0, 600).map(function (b) {
      if (!b || typeof b !== "object") { return null; }
      if (b.k === "h" || b.k === "p" || b.k === "i") { var x = b.k === "p" ? R(b.x) : T(pgTxt(b.x)); return pgTxt(x).trim() ? { k: b.k, x: x } : null; }
      if (b.k === "l" && Array.isArray(b.x)) { var li = b.x.slice(0, 400).map(function (y) { return Array.isArray(y) ? [clampInt(y[0], 0, 5, 0), clampInt(y[1], 0, 999, 0), R(y[2])] : null; }).filter(function (y) { return y && pgTxt(y[2]).trim(); }); return li.length ? { k: "l", x: li } : null; }
      if (b.k === "t" && Array.isArray(b.x)) { var rows = b.x.slice(0, 200).filter(Array.isArray).map(function (c) { return c.slice(0, 30).map(R); }); var n = Math.max.apply(null, [0].concat(rows.map(function (c) { return c.length; }))); rows.forEach(function (c) { while (c.length < n) { c.push(""); } }); return n ? { k: "t", h: b.h === 1 && rows.length > 1 ? 1 : 0, x: rows } : null; }
      return null;
    }).filter(Boolean);
  }

  function buildManifest(title, id, files, mastery) {
    var t = escXml(title.slice(0, 200));
    var fileTags = files.map(function (f) { return '      <file href="' + escXml(f) + '" />'; }).join("\n");
    return '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Generado con Lienzoo ' + VERSION + ' (https://lienzoo.app/) -->\n' +
      '<manifest identifier="' + escXml(id) + '" version="1.0"\n' +
      '          xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"\n' +
      '          xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"\n' +
      '          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n' +
      '          xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">\n' +
      '  <metadata>\n    <schema>ADL SCORM</schema>\n    <schemaversion>1.2</schemaversion>\n  </metadata>\n' +
      '  <organizations default="org_1">\n' +
      '    <organization identifier="org_1">\n' +
      '      <title>' + t + '</title>\n' +
      '      <item identifier="item_1" identifierref="res_1" isvisible="true">\n' +
      '        <title>' + t + '</title>\n' +
      (mastery != null ? '        <adlcp:masteryscore>' + mastery + '</adlcp:masteryscore>\n' : '') +
      '      </item>\n' +
      '    </organization>\n' +
      '  </organizations>\n' +
      '  <resources>\n' +
      '    <resource identifier="res_1" type="webcontent" adlcp:scormtype="sco" href="index.html">\n' +
      fileTags + '\n' +
      '    </resource>\n' +
      '  </resources>\n' +
      '</manifest>\n';
  }

  function buildPlayerBody(opts, L, data) {
    var t = escHtml(opts.title), n = data.slides.length;
    var entryHtml = data.a11y && !data.en ? '<section id="entry" hidden aria-labelledby="etitle"><div class="ecard">\n' +
      '  <p class="ekick">' + escHtml(L.enKick) + '</p>\n  <h1 id="etitle" class="etitle">' + t + '</h1>\n  <p class="eq" id="eq">' + escHtml(L.enQ) + '</p>\n' +
      '  <div role="group" aria-labelledby="eq">\n' +
      '  <button type="button" id="e-normal" class="eopt def"><b>' + escHtml(L.enNormal) + '</b> <span id="e-normal-d">' + escHtml(data.vt && !data.vt.m ? L.enNormalV : L.enNormalD) + '</span></button>\n' +
      '  <button type="button" id="e-a11y" class="eopt"><b>' + escHtml(L.enA11y) + '</b> <span id="e-a11y-d">' + escHtml(L.enA11yD) + '</span></button>\n  </div>\n' +
      '  <label class="erem"><input type="checkbox" id="e-rem" checked> ' + escHtml(L.enRem) + '</label>\n</div></section>\n' : '';
    return '<a id="skip" class="skip" href="#stage">' + escHtml(L.skip) + '</a>\n' + entryHtml +
      '<div id="loader" role="status" aria-live="polite">\n' +
      '  <div class="ring" aria-hidden="true"></div>\n' +
      '  <p class="ltitle">' + t + '</p>\n' +
      '  <p class="lmsg">' + escHtml(L.loading) + '</p>\n' +
      '  <div class="lbar" aria-hidden="true"><i id="lfill"></i></div>\n' +
      '</div>\n' +
      '<header id="bar">\n' +
      (data.menu ? '  <button id="menubtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="mnpanel"><span aria-hidden="true">&#9776;</span> <span class="lbl">' + HTX[okLang(opts.lang)].menu + '</span></button>\n' : '') +
      '  <h1 id="title">' + t + '</h1>\n' +
      '  <div id="pctw" class="pb-' + (/^(full|line|ring|none)$/.test(data.pb || '') ? data.pb : 'pct') + '"><span class="vh">' + escHtml(L.progress) + (okLang(opts.lang) === "fr" ? "&nbsp;" : "") + ': </span><b id="pct">0&nbsp;%</b><span class="pbar" aria-hidden="true"><i id="pctfill"></i></span><span class="pring" aria-hidden="true"><svg viewBox="0 0 36 36" focusable="false"><circle class="rt" cx="18" cy="18" r="14"/><circle class="rv" id="pctring" cx="18" cy="18" r="14"/></svg><span id="pctr">0</span></span></div>\n' +
      (data.a11y ? '  <button id="a11y" type="button" aria-pressed="false">' + escHtml(L.a11y) + '</button>\n' : '') +
      '  <nav id="controls" aria-label="' + escHtml(L.page) + '">\n' +
      '    <button id="prev" type="button"><span class="arw arwb" aria-hidden="true">&#8592;</span> <span class="lbl">' + escHtml(L.prev) + '</span></button>\n' +
      '    <span id="counter" aria-live="polite">1 / ' + n + '</span>\n' +
      '    <button id="next" type="button">' + escHtml(L.next) + ' <span class="arw arwf" aria-hidden="true">&#8594;</span></button>\n' +
      '    <button id="exit" type="button" title="' + escHtml(L.exit) + '" aria-label="' + escHtml(L.exit) + '">&#10005;</button>\n' +
      '  </nav>\n</header>\n' +
      '<div id="progress" role="progressbar" aria-label="' + escHtml(L.progress) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>\n' +
      (data.vt ? '<nav id="vsecs" aria-label="' + escHtml(HTX[okLang(opts.lang)].sections) + '" hidden><ol id="vpills"></ol><p id="vpmsg" class="vh" role="status" aria-live="polite"></p></nav>\n' : '') +
      '<main id="stage">\n  <div id="slidewrap"><h2 id="slh" class="vh"></h2><img id="slide" alt="" decoding="async"><div id="media"></div></div>\n  <div id="lslide" hidden></div>\n  <div id="qpanel" hidden></div>\n  <section id="vtrs" hidden aria-label="' + escHtml(L.trTitle) + '"></section>\n</main>\n' +
      (data.vt ? '<main id="vpage" hidden></main>\n' : '') +
      '<footer id="foot">\n' +
      (data.hasText ? '  <button id="texttoggle" type="button" aria-expanded="false" aria-controls="textpanel">' + escHtml(L.showText) + '</button>\n' : '  <span></span>\n') +
      '<section id="textpanel" hidden aria-label="' + escHtml(L.showText) + '"><div id="textbody"></div></section>\n' +
      '  <span id="status" role="status" aria-live="polite"></span>\n' +
      (opts.credit ? '  <a id="credit" href="https://lienzoo.app/" target="_blank" rel="noopener">' + MARCA_IMG + escHtml(L.credit) + '</a>\n' : '  <span></span>\n') +
      '</footer>\n' +
      '<div id="endscreen" hidden role="dialog" aria-modal="true" aria-labelledby="endtitle">\n' +
      '  <div class="endcard">\n    <div class="endicon" aria-hidden="true">&#10003;</div>\n' +
      '    <h2 id="endtitle" tabindex="-1"></h2>\n    <p>' + escHtml(L.endClose) + '</p>\n  </div>\n</div>\n';
  }

  var MARCA_IMG = '<img class="cgt" alt="" width="22" height="22" src="data:image/webp;base64,UklGRiYGAABXRUJQVlA4TBkGAAAvX8AXEMfCOJJsJe993OVK/qmQCFzd4VkarCNJVnK4ayzknwYJ8OXu7J7jRpIUqWuZ7vw36azA5zJzTbmNbVtV9nf/H3f3FmiEiL6ox6nAISTT0OEGfVfct//m2CRsy6Bc56YYL38eWwGx577PoMqeluEJ/x0e+6zScZoksr97+ZoytW3LRXGXjC7DZEnV7qo6+jz8H96GwRaKJYUsCVml5xrRd/dBVTLRTMCBYL8KggfjPBtcWVVFAfPvvZ+ErkvfVfz1jhC2A0oH0ZIMDvF1K/r23qvPMf930Z6m05Ui8UHiQqkTk8Kn4juRVJFoY1+JLSCWkfuiCCFFAAI3VJqIVDEkdaAEvkfopKTeIZ4TUwZQgLsEPkA3UvrqBQm5n4GhfrM2Jds28k0z17mwty3PMnMeCwwFbdswCX/Y+0MQERPAV/NgnaBUOS35L93a3rZt6G1naaVDUivFGVSITJyD68hevP878SIAseNnRP8ZuG2kKN1j6vFe7weya+0N22aMnj71qQOwIUWFUkNapBm0hPbfxwJ/QJ4gov8M3LaN455Ih0FNz+0J/v9M++VJmRhdo3mpabTscC2wudqYxm0abWcqzC3SltCp9MzbHT4JcgUOHO0U2gMxDQZ8NmKG60bT6YHFoE1x75LCQishR4ZNEC5QIHHk9iSzcWRFjIB4goTJGdMkphJa4goyXoNck52AKZBmafkeMRd1BWWft4R2ZwgSyJnghmTHgEuFO5Bfj4nQYsulI1Jza4BkAJMUN5FdL8PJYmK8t2KHCXduscDdw1quIzE1D0f6Ul74AGMCxqyle0H31rYUldq4pig9vBcYF47ziooMGDHeUZGBB7y7Ou4FLyODvik+VJ275Z7gzGp01uVSqf37+1lzCgbFXDsR9ZpXk36FuWewHsQg0BEVpTYQVN+druUGojdJrC/ggQKP4iCUxnTS9nbtgy/gKwD6vnpp2F5QWmB+vFmFL1YpaEyyz8KqV1p4p7mKJGtKuKr7OWyBu7uV7WOgf/K4oXFEvwIM3a3Vw5CHhnety/k0sYrHqbU+AD1X1xnUqNVGsJsZ73wL/lPJESJ/rJc/w9YA/BN0uggmlxrqNV6Bll+N2nmaltwjWmfTVAVvapCJrhmom7BiPzQ6QHcz4ukFRZLdtTD9+oj/ZqJoPPyrwBNhZqQZ/XplcPCxCulM9xf8n3V2RTEezje7OWbGTz9p4wD/8I8TRE5+ixNxI/RlYiKHTaPtLmuYn37WxofKT7/8B2X3s36LaeOd7WFqWNMDsT7JL7aqNQ2URWP6fe0EUsr+B4bzxo/I9Qg+SSxe7rwZmDKbGrDkVLji3BIxIK2VT+R9PexI6tobYYg77AXo06BsFI7XF2TIymzeVUmznakChQcvOO7lHqArDIY76Lu8cRF+4aNYQgJyUfUX7ubR0GIdTbd+IYSUTqtzAuFtSXUp2k+Cx3P+HSmobtxkXFNO+qwzscA5fJCs4V3izHqMT3SC6kyh8Y0JXXHqo66jg2FzkjyjN4BjOFmYmtd1zqqPJoYXnpq/SkUHJ23oUKZDYxpjNWjJq+9mOINYO/g3v7PKpE8Gbedg1ncP7eIDySWUEYurt+iSW18vbE3aycRaMv7luiWmdotveOxg3HiyQaqH9QNzSVzFqrqFK7xJdB2KNvP3wTnxlSrDUJOydr76nImLezZ/f2BVIgm0bKXRK7Rji14P64vpeoZaSTfY8SiRpzUh3KFeYlxucqMxjhR1BZu60/2+t4p9z0/betOjUc1T3h928LQjN9MIuPb0+HrcwTMqxhOqg6/bnYcvvWHlxAOfHzabd730Y7aVCCmXhxfF9Ek/srl7fnjQbGDcR6T18frZR3iWIPUnrSS7jbJgyomkI44WF7BJxNFuFt0omMeeK+5z/kbGlRv/9D7qApnnKYtmZW6f/4u0i2IkWk5o3/sNrvpnNXF993WJl//ohT5ngMpryNTQW1879Eoa1a6HGdDVQ6+p3OquGsHmxmtrXCwB1cYUC9+PTFp3IMzVEbo2HfpeZfaL1nYAuCmiLQMAnW2LA+MjkZkepnlZHdd1fXxclXmaTI3/P5QHAA==">';
  function packageCsp(hasEmbed) {
    return "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; " +
      "connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; " +
      "frame-src " + (hasEmbed ? "https://www.youtube-nocookie.com https://player.vimeo.com" : "'none'");
  }
  function buildPlayerHtml(opts, L, data, hasEmbed, vx, tk) {
    return '<!DOCTYPE html>\n<html lang="' + HTML_LANG[okLang(opts.lang)] + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + packageCsp(hasEmbed) + '">\n' +
      '<meta name="referrer" content="strict-origin-when-cross-origin">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + escHtml(opts.title) + '</title>\n<link rel="stylesheet" href="player.css">\n</head>\n<body>\n' +
      buildPlayerBody(opts, L, data) +
      '<script src="course.js"></script>\n' +
      '<script src="scorm12.js"></script>\n' + (tk ? '<script src="conversa.js"></script>\n' : '') + '<script src="player.js"></script>\n' + (vx ? '<script src="video-ix.js"></script>\n' : '') + '</body>\n</html>\n';
  }

  var IG_SH = "0 calc(3 * var(--k)) calc(16 * var(--k)) var(--ig-shadow,rgba(0,0,0,.05))", IG_DSH = "drop-shadow(0 calc(3 * var(--k)) calc(8 * var(--k)) var(--ig-shadow,rgba(0,0,0,.05)))";
  var IG_SHEEN = "radial-gradient(70% 60% at 22% 0%,rgba(255,255,255,.06),rgba(255,255,255,0) 100%)";
  var IG_OUT = "outline:2px solid var(--ig-act,var(--accent-text,#141414));outline-offset:3px";
  function igCardsCss(pre, imp) {
    var I = imp ? "!important" : "";
    function s(x) { return pre.map(function (a) { return a + x; }).join(","); }
    return [
      s(" .igbody") + "{display:flex" + I + ";container-type:normal" + I + ";min-height:0" + I + ";flex-basis:auto" + I + "}",
      s(" .igshape") + "{display:none" + I + "}",
      s(" .igl") + "{display:flex" + I + ";flex:1 1 auto" + I + ";width:100%" + I + ";flex-direction:column" + I + ";gap:max(10px,calc(11 * var(--k)))" + I + ";padding:0" + I + ";border-radius:0" + I + ";overflow:visible" + I + ";height:auto" + I + ";max-height:none" + I + ";position:static" + I + "}",
      s(" .igl li") + "{flex:0 0 auto" + I + ";display:flex" + I + ";flex-direction:row" + I + ";padding:0" + I + ";margin:0" + I + ";grid-area:auto" + I + ";position:relative" + I + ";left:auto" + I + ";right:auto" + I + ";top:auto" + I + ";height:auto" + I + ";max-width:none" + I + "}",
      s(" .igi") + "{flex:1 1 auto" + I + ";max-width:none" + I + ";flex-direction:row" + I + ";justify-content:flex-start" + I + ";align-items:center" + I + ";text-align:left" + I + ";gap:calc(12 * var(--k))" + I + ";margin:0" + I + ";padding:calc(6 * var(--k)) max(14px,calc(15 * var(--k)))" + I + ";min-height:max(52px,calc(54 * var(--k)))" + I + ";background:color-mix(in srgb,var(--ic) 12%,var(--t-bg,#fff))" + I + ";color:var(--t-text,#141414)" + I + ";border:1px solid color-mix(in srgb,var(--t-text,#141414) 17%,transparent)" + I + ";border-radius:max(calc(12px * var(--rf,1)),calc(12 * var(--rf,1) * var(--k)))" + I + ";box-shadow:none" + I + ";transform:none" + I + "}",
      s(" .igi:hover") + "{background:color-mix(in srgb,var(--ic) 20%,var(--t-bg,#fff))" + I + "}",
      s(" .igi.cur") + "{" + IG_OUT.replace(";", I + ";") + I + ";border-color:transparent" + I + "}",
      s(" .igt") + "{font-size:max(16px,calc(16 * var(--k)))" + I + "}",
      s(" .igplus") + "{width:max(32px,calc(34 * var(--k)))" + I + ";height:max(32px,calc(34 * var(--k)))" + I + "}",
      s(" .ign") + "{display:grid" + I + ";width:max(28px,calc(29 * var(--k)))" + I + ";height:max(28px,calc(29 * var(--k)))" + I + ";min-width:28px;min-height:28px;background:var(--ic)" + I + ";color:var(--if)" + I + ";box-shadow:none" + I + ";font-size:max(14px,calc(15 * var(--k)))" + I + "}",
      s(" .igic") + "{display:none" + I + "}",
      s(" .igtx") + "{flex:1 1 auto" + I + "}",
      s(" .igplus") + "{position:static" + I + ";margin:0 0 0 auto" + I + ";transform:none" + I + "}",
      s(" .igl::before") + "," + s(" .igl::after") + "," + s(" .igl li::before") + "," + s(" .igl li::after") + "," + s(" .igroad") + "," + s(" .igpz") + "{display:none" + I + "}"
    ].join("");
  }
  var IG_NEW = ["#lslide .t-timeline", "#lslide .t-puzzle", "#lslide .t-path"], IG_SHAPES = ["#lslide .t-pyramid", "#lslide .t-sectors"];
  var IG_V11_CSS = [
    "#lslide .ig{--ig-tx:var(--c-text,var(--t-text,#141414));position:relative;box-sizing:border-box;height:100%;padding:calc(18 * var(--k));display:flex;flex-direction:column;container:ig / inline-size;color:var(--ig-tx);border-radius:inherit;font-family:var(--f-body)}",
    "#lslide .ig,#lslide .ig *{hyphens:manual;-webkit-hyphens:manual}",
    "#lslide .igbg{position:absolute;inset:0;border-radius:inherit;background-size:cover;background-position:center;pointer-events:none}",
    "#lslide .igti{position:relative;margin:0 0 calc(14 * var(--k));text-align:center;font-family:var(--f-head,var(--f-body,system-ui,sans-serif));font-weight:var(--f-head-w);font-size:max(14px,calc(26 * var(--k)));line-height:1.2;overflow-wrap:break-word}",
    "#lslide .igbody{position:relative;flex:1 0 auto;display:flex;gap:calc(20 * var(--k))}",
    "#lslide .igl{list-style:none;margin:0;padding:0;flex:1;min-width:0;display:flex;gap:calc(14 * var(--k))}",
    "#lslide .igl li{flex:1 1 0;min-width:0;position:relative;display:flex}",
    "#lslide .igi{all:unset;box-sizing:border-box;flex:1;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:calc(12 * var(--k));padding:calc(16 * var(--k)) calc(12 * var(--k));border-radius:calc(16 * var(--rf,1) * var(--k));background:" + IG_SHEEN + ",linear-gradient(135deg,var(--ic1,var(--ic)),var(--ic2,var(--ic)));color:var(--if);cursor:pointer;overflow-wrap:break-word;box-shadow:" + IG_SH + ";transition:box-shadow .15s ease,transform .15s ease}",
    "#lslide .igi:hover{transform:translateY(-1px)}",
    "#lslide .igi.cur{" + IG_OUT + "}",
    "#lslide .igi:focus-visible{outline:2px dashed var(--ig-tx);outline-offset:calc(5px + 2 * var(--k))}#lslide .igi.cur:focus-visible{" + IG_OUT + "}",
    "#lslide .igi.cur:focus-visible::after{content:'';position:absolute;inset:-10px;border:2px dashed var(--ig-tx);border-radius:inherit;pointer-events:none}",
    "#lslide .ign,#lslide .igic{flex:none;display:grid;place-items:center;width:calc(58 * var(--k));height:calc(58 * var(--k));min-width:26px;min-height:26px;border-radius:50%;background:var(--ig-disc,#fbf9f2);color:var(--tc,#141414);font-weight:700;font-size:max(14px,calc(18 * var(--k)));line-height:1;box-shadow:0 1px 3px rgba(0,0,0,.08)}",
    "#lslide .igi.hasic .ign{display:none}#lslide .igic svg{width:calc(27 * var(--k));height:calc(27 * var(--k));min-width:13px;min-height:13px;stroke-width:2}#lslide .dz-3 .igic svg{width:50%;height:50%}#lslide .igi{gap:calc(15 * var(--k))}#lslide .igi > .igplus{margin-top:calc(3 * var(--k))}",
    "#lslide .igtx{display:block;min-width:0;max-width:100%}#lslide .igt{display:block;font-weight:650;font-size:max(14px,calc(22 * var(--k)));line-height:1.25}",
    "#lslide .igb{display:block;margin-top:calc(5 * var(--k));font-size:max(14px,calc(14 * var(--k)));line-height:1.4;white-space:pre-line}",
    "#lslide .igplus{position:relative;flex:none;display:grid;place-items:center;width:calc(34 * var(--k));height:calc(34 * var(--k));min-width:28px;min-height:28px;box-sizing:border-box;border-radius:50%;background:#fff;color:#141414;border:1px solid rgba(20,20,20,.3);font:500 max(16px,calc(20 * var(--k)))/1 system-ui,sans-serif;box-shadow:0 1px 2px rgba(0,0,0,.08)}",
    "#lslide .igi.seen .igplus{background:var(--ig-ok,#3f4a10);color:#fff;border:0;box-shadow:none}",   
    "#lslide .igplus .igck{display:none;width:max(14px,calc(16 * var(--k)));height:max(14px,calc(16 * var(--k)))}#lslide .igi.seen .igplus .igpl{display:none}#lslide .igi.seen .igplus .igck{display:block}",
    "#lslide .dz-2 .igt{font-size:max(14px,calc(16 * var(--k)))}#lslide .dz-2 .igb{font-size:max(14px,calc(13 * var(--k)))}#lslide .dz-2 .igic,#lslide .dz-2 .ign{width:calc(48 * var(--k));height:calc(48 * var(--k))}#lslide .dz-2 .igplus{width:calc(34 * var(--k));height:calc(34 * var(--k))}",
    "#lslide .dz-3 .igt{font-size:max(14px,calc(14 * var(--k)))}#lslide .dz-3 .igb{font-size:max(14px,calc(12 * var(--k)));margin-top:calc(3 * var(--k))}#lslide .dz-3 .igl{gap:calc(8 * var(--k))}#lslide .dz-3 .igic,#lslide .dz-3 .ign{width:calc(38 * var(--k));height:calc(38 * var(--k))}#lslide .dz-3 .igplus{width:calc(34 * var(--k));height:calc(34 * var(--k))}#lslide .dz-3 .igi{gap:calc(10 * var(--k))}",
    "#lslide .t-hpanels .igl{height:100%;max-height:calc(280 * var(--k));align-self:center}",
    "#lslide .t-vpanels .igl{flex-direction:column;gap:calc(10 * var(--k))}#lslide .t-vpanels .igl li{flex:1 0 auto}",
    "#lslide .t-vpanels .igi{flex-direction:row;justify-content:flex-start;align-items:center;text-align:left;gap:calc(12 * var(--k));padding:calc(10 * var(--k)) calc(14 * var(--k))}#lslide .t-vpanels .igtx{flex:1 1 auto}#lslide .t-vpanels .igic,#lslide .t-vpanels .ign{width:calc(40 * var(--k));height:calc(40 * var(--k))}#lslide .t-vpanels .igi > .igplus{margin-top:0}",
    "@container ig (max-width:520px){#lslide .t-hpanels .igl{flex-direction:column;gap:calc(10 * var(--k));height:auto;max-height:none}#lslide .t-hpanels .igl li{flex:1 0 auto}#lslide .t-hpanels .igi{flex-direction:row;justify-content:flex-start;align-items:center;text-align:left;gap:12px;padding:10px 14px}#lslide .t-hpanels .igtx{flex:1 1 auto}}",
    "@media (max-width:640px){#lslide .t-hpanels .igi.hasic,#lslide .t-vpanels .igi.hasic{padding-left:34px}}",
    "@container ig (max-width:320px){#lslide .t-vpanels .igic,#lslide .t-hpanels .igic,#lslide .t-vpanels .ign,#lslide .t-hpanels .ign{display:none}}",
    "#lslide .t-pyramid .igbody,#lslide .t-sectors .igbody{flex:1 1 auto;min-height:calc(240 * var(--k));container-type:size;gap:0;align-items:center;justify-content:center;--S:min(42cqw,100cqh);--lg:calc(28 * var(--k))}#lslide .t-sectors .igbody{--lg:calc(26 * var(--k))}",
    "#lslide .igshape{flex:none;width:var(--S);height:var(--S);position:relative;display:block;overflow:visible;filter:" + IG_DSH + "}",
    "#lslide .igshape [data-n]{cursor:pointer;stroke:none}#lslide .igshape .igseg:hover [data-n]{opacity:.92}#lslide .igshape .igsep{stroke:var(--ig-join,var(--ig-disc,#fbf9f2));stroke-width:1.75;stroke-linecap:butt;fill:none;pointer-events:none}#lslide .ig.anim .igsep{animation:igFade var(--dur,.5s) ease both;animation-delay:var(--tb,0s)}",
    "#lslide .igshape .igsheen{pointer-events:none}#lslide .ig.anim .igsheen{animation:igFade var(--dur,.5s) ease both;animation-delay:var(--tb,0s)}",
    
    "#lslide .igshape text,#lslide .igshape svg{font-family:var(--f-body);font-weight:700;pointer-events:none}",
    "#lslide .igshape .igdisc{fill:var(--ig-disc,#fbf9f2);pointer-events:none}#lslide .igshape .igok{display:none}",
    "#lslide .igshape .igprog{font-family:var(--f-body,system-ui,sans-serif);font-weight:700;font-size:8.6px;fill:var(--ig-tx)}#lslide .igshape .igprogl{font-family:var(--f-body);font-size:5px;font-weight:700;fill:var(--ig-tx);letter-spacing:.06em;text-transform:uppercase}",
    "#lslide .t-pyramid .igl,#lslide .t-sectors .igl{flex:0 1 auto;flex-direction:column;gap:0}",
    "#lslide .t-pyramid .igl{height:var(--S)}#lslide .t-pyramid .igl li{flex:1 1 0;align-items:center;padding-left:calc(var(--lg) + 4px);margin-left:calc(-.6 * var(--f,0) * var(--S))}",
    "#lslide .t-sectors .igshape{position:absolute;left:50%;top:50%;margin:calc(var(--S) / -2) 0 0 calc(var(--S) / -2)}#lslide .t-sectors .igl{position:static}",
    "#lslide .t-sectors .igl li{position:absolute;height:0;align-items:center;top:calc(50% + var(--sy,0) * var(--S) * .4808);max-width:calc(50% - var(--S) / 2 - var(--lg) + var(--sh,0) * var(--S) - 8px)}",
    "#lslide .t-sectors .igl li.sr{left:calc(50% + var(--S) / 2 + var(--lg) - var(--sh,0) * var(--S))}#lslide .t-sectors .igl li.sl{right:calc(50% + var(--S) / 2 + var(--lg) - var(--sh,0) * var(--S));justify-content:flex-end}",
    "#lslide .t-pyramid .igl li::before,#lslide .t-sectors .igl li::before{content:'';position:absolute;top:50%;height:1px;background:var(--ig-line,color-mix(in srgb,var(--ig-act,var(--ig-tx)) 42%,transparent));pointer-events:none}",
    "#lslide .t-pyramid .igl li::after,#lslide .t-sectors .igl li::after{content:'';position:absolute;top:50%;width:3px;height:3px;margin-top:-1.5px;border-radius:50%;background:color-mix(in srgb,var(--ig-act,var(--ig-tx)) 75%,transparent);pointer-events:none}",
    "#lslide .t-pyramid .igl li::before{left:calc(-.4 * var(--f,0) * var(--S));width:calc(.4 * var(--f,0) * var(--S) + var(--lg))}#lslide .t-pyramid .igl li::after{left:calc(var(--lg) - 2px)}",
    "#lslide .t-sectors .igl li.sr::before{right:100%;width:calc(var(--lg) + var(--S) * (.5 - .4808 * var(--cx,0) - var(--sh,0)))}#lslide .t-sectors .igl li.sr::after{left:-2px}",
    "#lslide .t-sectors .igl li.sl::before{left:100%;width:calc(var(--lg) + var(--S) * (.5 - .4808 * var(--cx,0) - var(--sh,0)))}#lslide .t-sectors .igl li.sl::after{right:-2px}",
    "#lslide .t-pyramid .igi,#lslide .t-sectors .igi{flex:0 1 auto;box-sizing:border-box;width:calc(172 * var(--k));max-width:100%;flex-direction:row;align-items:center;justify-content:flex-start;text-align:left;gap:calc(10 * var(--k));padding:calc(4 * var(--k)) calc(6.5 * var(--k)) calc(4 * var(--k)) calc(16 * var(--k));min-height:max(40px,calc(47 * var(--k)));border-radius:calc(999px * var(--rf,1));background:var(--ig-cream,#fdfcf8);color:var(--t-text,#141414);border:1px solid color-mix(in srgb,var(--t-text,#141414) 13%,transparent);box-shadow:none}",
    "#lslide .t-pyramid .igi:hover,#lslide .t-sectors .igi:hover{transform:none;background:color-mix(in srgb,var(--ic) 16%,var(--t-bg,#fff))}",
    "#lslide .t-pyramid .igi.cur,#lslide .t-sectors .igi.cur{border-color:transparent}",   
    "#lslide .t-pyramid .ign,#lslide .t-sectors .ign{width:calc(26 * var(--k));height:calc(26 * var(--k));min-width:22px;min-height:22px;margin-left:calc(-10 * var(--k));background:var(--ic);color:var(--if);font-size:max(14px,calc(13 * var(--k)));box-shadow:none}",
    "#lslide .t-pyramid .igic,#lslide .t-sectors .igic{display:none}#lslide .t-pyramid .igt,#lslide .t-sectors .igt{font-size:max(15px,calc(20 * var(--k)));font-weight:600}#lslide .t-pyramid .igb,#lslide .t-sectors .igb{font-size:max(14px,calc(13 * var(--k)));margin-top:1px}",
    "#lslide .t-pyramid .igtx,#lslide .t-sectors .igtx{flex:1 1 auto}",
    "#lslide .t-pyramid .igt.rt,#lslide .t-sectors .igt.rt{overflow-wrap:normal}#lslide .t-sectors .igi.wide{width:auto;max-width:100%}#lslide .t-pyramid .igi.wide{width:calc(330 * var(--k));max-width:100%}#lslide .t-pyramid .igi.lg:has(.rts),#lslide .t-sectors .igi.lg:has(.rts){border-radius:calc(22px * var(--rf,1))}#lslide .t-pyramid .igi.lg .igt,#lslide .t-sectors .igi.lg .igt{font-size:max(14px,calc(17 * var(--k)));line-height:1.15}#lslide .t-pyramid .igi.lg,#lslide .t-sectors .igi.lg{padding-top:calc(3 * var(--k));padding-bottom:calc(3 * var(--k))}",
    "@container ig (max-width:600px){" + igCardsCss(IG_SHAPES, true) + "}",
    "#lslide .t-timeline .igl{height:100%;max-height:calc(242 * var(--k));align-self:center;align-items:stretch;gap:calc(14 * var(--k));position:relative}",
    "#lslide .t-timeline .igl::before{content:'';position:absolute;left:0;right:0;bottom:calc(10 * var(--k));height:var(--ig-axis,1.5px);margin-bottom:calc(var(--ig-axis,1.5px) / -2);background:var(--ig-line,color-mix(in srgb,var(--ig-tx) 35%,transparent))}",
    "#lslide .t-timeline .igl li{flex-direction:column;padding-bottom:calc(36 * var(--k))}",
    "#lslide .t-timeline .igl li::before{content:'';position:absolute;left:50%;bottom:calc(10 * var(--k));height:calc(26 * var(--k));width:1px;margin-left:-.5px;background:var(--ig-line,color-mix(in srgb,var(--ig-tx) 35%,transparent))}",
    "#lslide .t-timeline .igl li::after{content:'';position:absolute;left:50%;bottom:calc(3.5 * var(--k));width:calc(13 * var(--k));height:calc(13 * var(--k));min-width:9px;min-height:9px;box-sizing:border-box;transform:translate(-50%,0);border-radius:50%;background:var(--ic);box-shadow:0 0 0 2px var(--t-bg,#fff)}",
    "#lslide .t-timeline .igi{flex:1 1 auto;min-height:calc(110 * var(--k))}",
    "#lslide .t-puzzle .igl .igi{justify-content:safe center}#lslide .t-puzzle .igl.tight .igi{gap:calc(3 * var(--k));padding-top:calc(10 * var(--k));padding-bottom:calc(8 * var(--k))}#lslide .t-puzzle .igl.tight .igic,#lslide .t-puzzle .igl.tight .ign,#lslide .t-path .igl.tight .igic,#lslide .t-path .igl.tight .ign{width:calc(36 * var(--k));height:calc(36 * var(--k))}#lslide .t-puzzle .igl.tight li.pzRT .igi{padding-top:calc(30 * var(--k))}#lslide .t-puzzle .igl.tight li.pzRB .igi{padding-bottom:calc(44 * var(--k))}#lslide .t-path .igl.tight .igi{gap:calc(6 * var(--k))}",
    "#lslide .t-timeline .igl.grow{height:auto;max-height:none}#lslide .t-timeline .igl li:has(>.igi.au)::after,#lslide .t-path .igl li:has(>.igi.au)::after{background:var(--tc)}",
    "#lslide .t-puzzle .igbody{align-items:flex-start;justify-content:center}#lslide .t-puzzle .igl{flex:0 1 calc(860 * var(--k));height:calc(420 * var(--k));max-height:calc(100% - 6 * var(--k));margin-top:calc(6 * var(--k));display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:0;position:relative;z-index:1}",
    "#lslide .t-puzzle .igl li{display:flex;min-height:0}",
    "#lslide .t-puzzle .igi{background:transparent;box-shadow:none;border-radius:0;transform:none;justify-content:center;gap:calc(6 * var(--k));padding:calc(22 * var(--k)) calc(24 * var(--k))}#lslide .t-puzzle .igi > .igplus{margin-top:0}#lslide .t-puzzle .igic,#lslide .t-puzzle .ign{width:calc(52 * var(--k));height:calc(52 * var(--k))}",
    "#lslide .t-puzzle li.pzRT .igi{padding-top:calc(46 * var(--k));padding-bottom:calc(14 * var(--k))}#lslide .t-puzzle li.pzRB .igi{padding-bottom:calc(58 * var(--k))}#lslide .t-puzzle li.pzH .igi{padding-left:calc(58 * var(--k));padding-right:calc(58 * var(--k))}",
    "#lslide .t-puzzle .igi:hover{box-shadow:none;transform:none}#lslide .t-puzzle .igi.cur{box-shadow:none;outline:none}",
    "#lslide .t-puzzle .igi:focus-visible,#lslide .t-puzzle .igi.cur:focus-visible{outline:2px dashed var(--if);outline-offset:calc(-20 * var(--k))}#lslide .t-puzzle .igi.cur:focus-visible::after{content:none}",
    "#lslide .igpz{position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;overflow:visible;pointer-events:none;filter:" + IG_DSH + "}",
    "#lslide .igpz path[data-p]{stroke:none}#lslide .igpz path[data-s]{stroke:none;pointer-events:none}#lslide .igpz .pzj{fill:none;stroke:var(--ig-join,var(--ig-disc,#fbf9f2));stroke-width:1.75;stroke-linecap:butt;pointer-events:none}",
    "#lslide .igpz .pzo{fill:none;stroke:var(--if,#141414);stroke-width:2;stroke-linejoin:round;animation:none}#lslide .igpz .pzo2{display:none}",
    "#lslide .t-path .igbody{align-items:center}#lslide .t-path .igl{--rise:calc(min(28 * var(--pn,3), 120) * var(--k));align-self:center;align-items:stretch;gap:calc(26 * var(--k));position:relative;z-index:1;padding:0 calc(20 * var(--k))}",
    "#lslide .t-path .igl li{flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:calc(var(--up,0) * var(--rise) + 56.5 * var(--k))}",
    "#lslide .t-path .igl li::before{content:'';position:absolute;left:50%;bottom:calc(var(--up,0) * var(--rise) + 32.5 * var(--k));height:calc(24 * var(--k));width:1px;margin-left:-.5px;background:var(--ig-line,color-mix(in srgb,var(--ig-tx) 35%,transparent))}",
    "#lslide .t-path .igl li::after{content:'';position:absolute;left:50%;bottom:calc(var(--up,0) * var(--rise) + 19.5 * var(--k));width:calc(13 * var(--k));height:calc(13 * var(--k));min-width:9px;min-height:9px;box-sizing:border-box;transform:translate(-50%,0);border-radius:50%;background:var(--ic);box-shadow:0 0 0 2px var(--t-bg,#fff)}",
    "#lslide .t-path .igi{flex:0 0 auto;width:100%;max-width:calc(200 * var(--k));min-height:calc(170 * var(--k))}",
    "#lslide .t-path .igroad{position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;overflow:visible;pointer-events:none}",
    "#lslide .t-path .igroad .rd{fill:none;stroke:color-mix(in srgb,var(--ic) 34%,var(--t-bg,#fff));stroke-linecap:round;stroke-linejoin:round}",
    "#lslide .t-path .igroad .ln{display:none}",
    "#lslide .ig.anim .igpz .pzj{animation:igFade var(--dur,.5s) ease both;animation-delay:var(--tb,0s)}#lslide .ig.anim .igpz path[data-p],#lslide .ig.anim .igpz path[data-s]{animation:igFade var(--dur,.5s) ease both;animation-delay:calc(var(--d,0) * var(--st,.35s))}#lslide .ig.an-appear .igpz path[data-p],#lslide .ig.an-appear .igpz path[data-s]{animation-duration:.01s}",
    "#lslide .ig.anim .igroad{animation:igFade var(--dur,.5s) ease both}",
    igCardsCss(["#lslide .ig.aslist"], true),
    "@media (max-width:640px){" + igCardsCss(IG_NEW.concat(IG_SHAPES), true) + "}",
    igCardsCss(IG_NEW.concat(IG_SHAPES, ["#lslide .t-hpanels"]).map(function (x) { return "body.a11y " + x; }), true),
    "@media (forced-colors:active){#lslide .igpz path[data-p]{fill:Canvas!important;stroke:CanvasText!important;stroke-width:2}#lslide .igpz path[data-s]{fill:none!important}#lslide .t-puzzle .igi:focus-visible{outline:3px solid CanvasText!important;outline-offset:-4px}}@media (prefers-reduced-motion:reduce){#lslide .ig.anim .igroad,#lslide .ig.anim .igpz path{animation:none}#lslide .igi{transition:none}#lslide .igi:hover{transform:none}}",
    "#lslide .igt{font-family:var(--f-head,var(--f-body));font-weight:var(--f-head-w,700)}",
    "#lslide .igplus{background:#fbfaf7;color:var(--tc,#141414);border-color:rgba(20,20,20,.12);font-weight:400;box-shadow:0 1px 2px rgba(0,0,0,.05)}",
    "#lslide .igl{counter-reset:ign}#lslide .igl>li{counter-increment:ign}",
    "#lslide .t-hpanels .igi.hasic::before,#lslide .t-timeline .igi.hasic::before,#lslide .t-path .igi.hasic::before,#lslide .t-puzzle .igi.hasic::before{content:counter(ign,decimal-leading-zero);position:absolute;left:calc(16 * var(--k));top:calc(14 * var(--k));font-size:max(14px,calc(12 * var(--k)));font-weight:600;line-height:1;color:var(--tn,var(--tc,currentColor))}",
    "@container ig (max-width:520px){#lslide .igi.hasic::before{content:none}}@media (max-width:640px){#lslide .igi.hasic::before{content:none}}body.a11y #lslide .igi::before,body.a11y #lslide .ig .igi.hasic::before{content:none}body.a11y #lslide .ig:not(.hasbg)>.igti{color:#000}body.a11y #lslide .ig.nw :is(.igti,.igt,.igb){overflow-wrap:normal;word-break:normal}body.a11y #lslide .ig.nw .igcut{overflow-wrap:anywhere}body.a11y #lslide .ig.wr .igi{flex-wrap:wrap}body.a11y #lslide .ig.wr .igi>.igtx{order:3;flex:1 0 100%;width:100%}body.a11y #lslide .ig.wr .igi>.igplus{order:2;margin-left:auto}",
    ".igov{position:fixed;inset:0;z-index:100;background:rgba(15,20,12,.5);display:grid;place-items:center;padding:16px;font-family:var(--f-body,system-ui,sans-serif)}",
    ".igdlg{position:relative;box-sizing:border-box;width:min(640px,100%);max-height:calc(100vh - 56px);margin-top:24px;display:flex;flex-direction:column;background:var(--t-bg,#fff);color:var(--t-text,#141414);border-radius:calc(24px * var(--rf,1));border:0;box-shadow:0 2px 4px rgba(0,0,0,.04),0 24px 60px -12px rgba(0,0,0,.28)}",
    ".igdlg *{hyphens:manual;-webkit-hyphens:manual}",
    ".igband{flex:none;align-self:center;display:flex;align-items:center;gap:10px;max-width:calc(100% - 120px);margin-top:-22px;padding:7px 20px 7px 8px;border-radius:999px;background:var(--ix-card,#eeefec);color:var(--ix-text,#1d1d1b);line-height:1.2;box-shadow:0 2px 4px rgba(0,0,0,.03),0 9px 22px rgba(0,0,0,.08)}",
    ".igbi{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b);font-weight:700;font-size:15px}.igbi svg{width:58%;height:58%}",
    ".igbn{font-weight:600;font-size:18px;overflow-wrap:break-word}.igbs{font-weight:600;font-size:14px;white-space:nowrap}",
    ".igin{display:flex;align-items:center;gap:26px;padding:28px 34px 26px;overflow:auto;min-height:0}",
    ".igbig{flex:none;display:grid;place-items:center;width:96px;height:96px;border-radius:50%;background:var(--ix-card,#eeefec);color:var(--ix-acc,#3f4a0b);font-size:34px;font-weight:600}.igbig svg{width:46%;height:46%;stroke-width:1.6}",
    ".igtxt>:first-child{margin-top:auto}.igtxt>:last-child{margin-bottom:auto}.igtxt{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column;padding-left:26px;border-left:1px solid color-mix(in srgb,var(--t-text,#141414) 16%,transparent)}",
    ".igdt{margin:0 0 8px;font-family:var(--f-head,var(--f-body));font-weight:var(--f-head-w,700);font-size:28px;line-height:1.2;color:var(--t-text,#141414);outline:none;overflow-wrap:break-word}",
    ".igdb{margin:0;font-size:17px;line-height:1.6;white-space:pre-line;overflow-wrap:break-word}.igdlg img{display:block;max-width:100%;max-height:260px;margin-top:14px;border-radius:calc(12px * var(--rf,1))}",
    ".igx{position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:50%;border:1px solid color-mix(in srgb,var(--t-text,#141414) 30%,transparent);background:var(--t-bg,#fff);color:var(--t-text,#141414);font-size:22px;line-height:1;cursor:pointer}",
    ".ignav{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-radius:0 0 calc(24px * var(--rf,1)) calc(24px * var(--rf,1));background:var(--ix-bg,#f4f3ef);border-top:1px solid var(--ix-line,rgba(0,0,0,.08));color:var(--t-text,#141414);font-weight:600}",
    ".ignav button{width:44px;height:44px;border-radius:50%;border:1px solid color-mix(in srgb,var(--t-text,#141414) 30%,transparent);background:var(--t-bg,#fff);color:var(--t-text,#141414);display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.06)}.ignav button svg{display:block;width:18px;height:18px}",
    ".ignav button:last-child{background:var(--ix-acc,#3f4a0b);border-color:var(--ix-acc,#3f4a0b);color:var(--ix-ico,#fbfaf7)}.ignav button:disabled{opacity:.4;cursor:default}",
    ".igov button:hover:not(:disabled){box-shadow:0 0 0 2px color-mix(in srgb,var(--t-text,#141414) 40%,transparent)}.igov button:focus-visible{outline:2px solid var(--t-text,#141414);outline-offset:3px}",
    "@media (max-width:640px){.igin{flex-direction:column;gap:14px;padding:24px 20px}.igbig{width:60px;height:60px;font-size:24px}.igtxt{padding-left:0;border-left:0}.igband{max-width:calc(100% - 96px)}}",
    "body.a11y .igbig{display:none}body.a11y .igtxt{padding-left:0;border-left:0}"
  ];

  var INFO_TYPES = ["hpanels", "vpanels", "pyramid", "sectors", "timeline", "puzzle", "path"];
  var PLAYER_CSS = [
    "*{box-sizing:border-box}",
    "html,body{height:100%}",
    "body{margin:0;display:flex;flex-direction:column;background:var(--stg,#0f172a);color:#111827;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}",
    "[hidden]{display:none!important}",
    "#loader{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#fff;transition:opacity .35s ease}",
    "#loader.out{opacity:0;pointer-events:none}",
    "#loader .ring{width:64px;height:64px;border-radius:50%;background:color-mix(in srgb,var(--accent) 12%,#fff);display:grid;place-items:center}",
    "#loader .ring::after{content:'';width:32px;height:32px;border-radius:50%;border:3px solid color-mix(in srgb,var(--accent) 25%,#fff);border-top-color:var(--accent);animation:spin .8s linear infinite}",
    "@keyframes spin{to{transform:rotate(360deg)}}",
    "#loader .ltitle{margin:8px 0 0;font-size:20px;font-weight:700;color:#111827;text-align:center;padding:0 20px}",
    "#loader .lmsg{margin:0;font-size:14px;color:#4b5563}",
    "#loader .lbar{width:220px;height:6px;border-radius:99px;background:#e5e7eb;overflow:hidden;margin-top:4px}",
    "#loader .lbar i{display:block;height:100%;width:0;background:var(--accent);border-radius:99px;transition:width .2s}",
    "#bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 14px 10px 18px;background:#fff}",
    "#title{margin:0;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}",
    "#controls{display:flex;align-items:center;gap:10px;flex-shrink:0}",
    ":is(#controls,#navb) button{white-space:nowrap;font:inherit;font-size:14px;font-weight:600;border:1px solid var(--accent);border-radius:10px;padding:8px 14px;cursor:pointer;background:var(--accent);color:var(--on-accent);transition:filter .15s,background .15s}",
    ":is(#controls,#navb) button:hover:not(:disabled):not([aria-disabled=\"true\"]){filter:brightness(1.08)}",
    ":is(#controls,#navb) #prev{background:#fff;color:var(--accent-text)}",
    "#controls #exit{background:#fff;color:#4b5563;border-color:#d1d5db;padding:8px 11px;line-height:1}",
    "#controls #exit:hover{background:#f3f4f6}",
    ":is(#controls,#navb) button:disabled,:is(#controls,#navb) button[aria-disabled=\"true\"]{opacity:.5;cursor:not-allowed}",
    "button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid var(--accent-text);outline-offset:2px}",
    ":focus:not(:focus-visible){outline:none}[tabindex=\"-1\"]:focus:not(:focus-visible){outline:none;box-shadow:none}",
    "#counter{white-space:nowrap;min-width:56px;text-align:center;font-variant-numeric:tabular-nums;font-size:14px;color:#374151;font-weight:600}",
    "#counter.tag{font-size:14px;font-weight:700;color:#4b5563}",
    "#counter{display:none!important}#progress.thin:not(.full){display:none!important}",
    "#pctw{flex:0 0 auto;display:flex;align-items:center;gap:8px;margin-right:6px;font-variant-numeric:tabular-nums}",
    "#pct{order:2;font-size:14px;font-weight:600;color:#4b5563;white-space:nowrap}#pctw .pbar{display:block;width:120px;height:4px;border-radius:99px;background:#e5e7eb;overflow:hidden}#pctfill{display:block;height:100%;width:0;background:var(--accent-text);border-radius:99px;transition:width .3s ease}",
    "#pctw .pring{display:none;position:relative;width:34px;height:34px}#pctw .pring svg{width:34px;height:34px;transform:rotate(-90deg)}#pctw .pring circle{fill:none;stroke-width:3}#pctw .pring .rt{stroke:#e5e7eb}#pctw .pring .rv{stroke:var(--accent-text);stroke-linecap:round;stroke-dasharray:87.96;stroke-dashoffset:87.96;transition:stroke-dashoffset .3s ease}",
    "#pctr{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;color:#141414;letter-spacing:-.02em}#pctr small{font-size:max(14px,.72em);font-weight:600;margin-left:.5px}",
    "#pctw.pb-ring .pring{display:inline-block}#pctw.pb-ring .pbar{display:none}#pctw.pb-line #pct,#pctw.pb-ring #pct{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;padding:0!important;margin:0!important}",
    "#pctw.pb-full,#pctw.pb-none{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;padding:0!important;margin:0!important}",
    "#progress.continuous.thin.full{display:block!important;height:3px;background:#e5e7eb;border:0}#progress.full .fill{background:var(--accent-text)}",
    "@media (min-width:601px) and (max-width:1000px){#pctw .pbar{width:72px}}",
    "body.a11y #pctw .pbar{background:#d1d5db;outline:1px solid #141414}body.a11y #pctw .plbl{color:#141414}",
    "body.pv-single #pctw{display:none}",
    "#progress{display:flex;gap:3px;height:7px;background:#fff;border-bottom:1px solid #e5e7eb}",
    "#progress .seg{flex:1;background:#e3e8ef;transition:background .3s ease}",
    "#progress .seg.seen{background:color-mix(in srgb,var(--accent) 55%,#fff)}",
    "#progress .seg.now{background:var(--accent)}",
    "#progress.continuous{display:block;gap:0}",
    "#progress.continuous .fill{height:100%;width:0;background:var(--accent);transition:width .3s ease}",
    "#stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}",
    "#slidewrap{position:relative;flex:none;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 14px 34px color-mix(in srgb,var(--accent) 22%,transparent);transition:opacity .15s linear}",
    "#slidewrap.swap{opacity:0}",
    "#slide{display:block;width:100%;height:100%}",
    "#slidewrap.fr,#vpage .vimg.fr{container-type:inline-size;background:#fff center/cover no-repeat;--fm:7%}",
    "#slidewrap.fr>#slide,#vpage .vimg.fr>img{position:absolute;left:var(--fm);top:var(--fm);width:calc(100% - 2 * var(--fm));height:calc(100% - 2 * var(--fm));border-radius:calc(var(--frr,12) * 100cqw / 960);box-shadow:0 1.2cqw 3.6cqw rgba(0,0,0,.22)}",
    "#slidewrap.fr>#media,#vpage .vimg.fr>.vmed{inset:var(--fm)}",
    "@media (max-width:640px){#slidewrap.fr,#vpage .vimg.fr{--fm:3%}#slidewrap.fr>#slide,#vpage .vimg.fr>img{box-shadow:0 .8cqw 2cqw rgba(0,0,0,.2)}}",
    "#media{position:absolute;inset:0;pointer-events:none}",
    ".mv{position:absolute;pointer-events:auto;background:#000}",
    ".mv video,.mv iframe{display:block;width:100%;height:100%;border:0;background:#000}",
    ".mv .open{position:absolute;right:6px;top:6px;font-size:14px;font-weight:600;color:#fff;background:rgba(0,0,0,.7);border-radius:6px;padding:4px 8px;text-decoration:none}",
    ".mv .open:hover{background:rgba(0,0,0,.9)}",
    ".mv .ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;height:100%;padding:10px;text-align:center;color:#fff;background:rgba(17,24,39,.82);font-size:14px;line-height:1.4}",
    ".mv .ph a{color:#fff;font-weight:700}",
    ".mv .ph.err{position:absolute;left:0;top:0}",
    ".mv .open:focus-visible,.mv .ph a:focus-visible{outline:3px solid #fff;outline-offset:2px}",
    "a.lk{position:absolute;pointer-events:auto;border-radius:3px}",
    "a.lk:hover{background:color-mix(in srgb,var(--accent) 14%,transparent)}",
    "a.lk:focus-visible{outline:3px solid var(--accent-text);outline-offset:1px;background:color-mix(in srgb,var(--accent) 14%,transparent)}",
    "#status.wait{color:#92400e;font-weight:600}",
    "#status.nudge:not(:empty){outline:2px solid #92400e;outline-offset:3px;border-radius:6px}",
    ".cvov{position:fixed;inset:0;z-index:100;background:rgba(17,24,39,.6);display:grid;place-items:center;padding:16px}",
    ".cvdlg{box-sizing:border-box;width:min(480px,100%);background:#fff;color:#141414;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:var(--f-body,inherit);padding:24px 26px}",
    ".cvdlg p{white-space:pre-line}.cvdlg p .cvl{display:block}.cvdlg p .cvnl{display:none}.cvdlg p b{font-weight:600;color:var(--ix-text,#1d1d1b)}body.a11y .cvdlg p b{color:inherit}",
    ".cvdlg h2{margin:0 0 8px;font-size:21px;line-height:1.25;font-family:var(--f-head,inherit)}.cvdlg h2:focus{outline:none}.cvdlg p{margin:0 0 16px;font-size:16px;line-height:1.5;color:#374151}",
    ".cvbtns{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}.cvbtns button{font:inherit;font-weight:600;min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid #6b7280;background:#fff;color:#141414;cursor:pointer}.cvbtns button.main{background:var(--accent,#1a73c9);border-color:var(--accent,#1a73c9);color:var(--on-accent,#fff)}.cvbtns button:focus-visible{outline:3px solid #141414;outline-offset:2px}",
    "#qpanel>:first-child{margin-top:auto}#qpanel>:last-child{margin-bottom:auto}",
    "#qpanel{width:min(900px,100%);display:flex;flex-direction:column;max-height:100%;overflow:auto;background:#fff;color:#111827;font-family:var(--f-body,inherit);border-radius:14px;padding:40px 48px;box-shadow:0 14px 34px color-mix(in srgb,var(--accent) 22%,transparent)}",
    ".qkicker{margin:0 0 6px;font-size:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--accent-text)}",
    ".qprompt{margin:0 0 6px;font-size:24px;line-height:1.3;color:#111827;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700)}",
    ".qhint{margin:0 0 18px;font-size:14px;color:#4b5563}",
    "fieldset.qopts{border:0;margin:0;padding:0;display:grid;gap:10px}",
    ".qopt{display:flex;align-items:flex-start;gap:12px;padding:13px 16px;border:2px solid #e5e7eb;border-radius:12px;cursor:pointer;font-size:16px;line-height:1.45;background:#fff;transition:border-color .15s,background .15s}",
    ".qopt:hover{border-color:color-mix(in srgb,var(--accent) 60%,#fff)}",
    ".qopt input{margin:3px 0 0;width:18px;height:18px;flex-shrink:0;accent-color:var(--accent)}",
    ".qopt.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,#fff)}",
    ".qopt.ok{border-color:#047857;background:#ecfdf5}",
    ".qopt.ko{border-color:#b91c1c;background:#fef2f2}",
    ".qopt .tag{margin-left:auto;font-size:14px;font-weight:700;white-space:nowrap;padding-left:8px}",
    ".qopt.ok .tag{color:#047857}.qopt.ko .tag{color:#b91c1c}",
    ".qopt.locked{cursor:default}",
    ".qactions{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:18px}",
    ".qbtn{font:inherit;font-size:15px;font-weight:700;border:1px solid var(--accent);border-radius:10px;padding:10px 20px;cursor:pointer;background:var(--accent);color:var(--on-accent)}",
    ".qbtn:disabled,.qbtn[aria-disabled=true]{opacity:.4;cursor:not-allowed}",
    ".qbtn.ghost{background:#fff;color:var(--accent-text)}",
    ".qmsg{font-size:14px;color:#4b5563}",
    ".qfb{margin-top:16px;padding:14px 16px;border-radius:12px;font-size:15px;line-height:1.5}",
    ".qfb b{display:block;margin-bottom:2px;font-size:16px}",
    ".qfb.ok{background:#ecfdf5;color:#065f46}",
    ".qfb.ko{background:#fef2f2;color:#991b1b}",
    ".rscore{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:14px 0 4px}",
    ".rscore strong{font-size:52px;line-height:1;color:#111827;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".rscore span{font-size:15px;color:#4b5563}",
    ".rbadge{align-self:flex-start;display:inline-block;margin:0 0 10px;padding:5px 12px;border-radius:99px;font-size:14px;font-weight:700}",
    ".rbadge.ok{background:#d1fae5;color:#065f46}.rbadge.ko{background:#fee2e2;color:#991b1b}",
    ".rmeta{margin:6px 0 0;font-size:14px;color:#4b5563;white-space:pre-line}",
    "#qpanel.res{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:1fr auto;gap:20px clamp(28px,4vw,48px);align-items:center;align-content:stretch;padding:clamp(28px,5vh,56px) clamp(28px,4vw,64px);box-sizing:border-box}",
    "#qpanel.res.has-img{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}",
    "#qpanel.res>*{margin:0!important}",
    "#qpanel.res .rimgcol{align-self:stretch;display:flex;min-height:0}",
    "#qpanel.res .rpic{width:100%;max-width:none;height:100%;max-height:min(56vh,440px);min-height:220px;aspect-ratio:4/3;margin:0;border-radius:16px;object-fit:cover}",
    "#qpanel.res .rbody{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;align-self:center;min-width:0}",
    "#qpanel.res .rscore{align-self:stretch;margin:16px 0 8px;padding:16px 20px;border-radius:16px;border:2px solid transparent}",
    "#qpanel.res .rscore.ok{background:#ecfdf5;border-color:#6ee7b7}#qpanel.res .rscore.ko{background:#fef2f2;border-color:#fca5a5}",
    "#qpanel.res .rscore strong{font-size:64px}#qpanel.res .rscore span{font-size:16px;color:#374151}",
    "#qpanel.res .rmeta{font-size:16px;color:#374151}",
    "#qpanel.res .qactions{margin-top:18px;align-self:stretch}#qpanel.res .qbtn.retry{min-height:48px;padding:12px 26px;font-size:17px}",
    ".rcredit{grid-column:1/-1;align-self:end;margin:clamp(16px,3vh,32px) 0 0;padding-top:14px;border-top:1px solid #e5e7eb;font-size:14px;color:#4b5563;text-align:center}",
    "@media (max-width:700px){#qpanel.res.has-img{grid-template-columns:minmax(0,1fr)}#qpanel.res{grid-template-rows:none;padding:20px 18px;gap:14px}#qpanel.res .rpic{height:auto;max-height:26vh;min-height:0;aspect-ratio:16/9}#qpanel.res .rscore{padding:10px 16px;margin:8px 0 4px}#qpanel.res .rscore strong{font-size:44px}#qpanel.res .qbtn.retry{width:100%}.rcredit{margin-top:20px}}",
    "body.a11y #qpanel.res.has-img{grid-template-columns:minmax(0,1fr)}body.a11y #qpanel.res{grid-template-rows:none}",
    "#qpanel.qi{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center;align-content:center;padding:clamp(28px,5vh,56px) clamp(28px,4vw,64px)}",
    "#qpanel.qi .qicol{display:flex;flex-direction:column;align-items:flex-start;min-width:0}",
    ".qikick{margin:0 0 10px;font-size:14px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent-text)}",
    "#qpanel .qititle{margin:0;font-family:var(--f-head,Georgia,'Times New Roman',serif);font-weight:400;font-size:clamp(28px,3.4vw,40px);line-height:1.12}",
    ".qitext{margin:14px 0 0;font-size:16px;line-height:1.55;color:#374151;white-space:pre-line}",
    "#qpanel.qi .qactions{margin-top:24px}.qbtn.qistart{min-height:48px;padding:12px 26px;font-size:17px;border-radius:99px}",
    ".qilist{list-style:none;margin:0;padding:clamp(16px,2.4vw,24px);display:grid;gap:14px;border-radius:16px;background:color-mix(in srgb,var(--accent) 6%,#fff);border:1px solid color-mix(in srgb,var(--accent) 22%,#fff)}",
    ".qilist li{display:flex;align-items:center;gap:14px;font-size:16px;font-weight:600;color:#1f2937;line-height:1.35}",
    ".qidot{flex:0 0 auto;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,var(--accent) 24%,#fff);color:#141414;font-weight:800;font-size:16px}",
    "@media (max-width:700px){#qpanel.qi{grid-template-columns:minmax(0,1fr);padding:22px 18px;gap:18px}#qpanel.qi .qactions{order:3;width:100%}.qbtn.qistart{width:100%}}",
    "body.a11y #qpanel.qi{grid-template-columns:minmax(0,1fr)}body.a11y .qilist li{font-size:19px}",
    "#qpanel.res.fin .qprompt{font-family:var(--f-head,inherit);font-size:clamp(28px,3.4vw,40px)}",
    "#qpanel.res.fin:not(.has-img) .rbody{align-items:center;text-align:center;justify-self:center}",
    ".rfinok{display:grid;place-items:center;width:64px;height:64px;margin:0 0 16px;border-radius:50%;background:#d1fae5;color:#065f46;font-size:32px;font-weight:800}",
    ":is(#controls,#navb) #next.finish.soft{background:#fff;color:var(--accent-text);border-color:var(--accent)}body:not(.a11y) :is(#controls,#navb) #next.finish.soft{background:transparent;color:var(--chr-ac,var(--accent-text));border-color:var(--chr-ac,var(--accent))}",
    "#qpanel.it{display:flex;flex-direction:column;justify-content:flex-start;background:var(--ix-bg,#f3f2ee);color:var(--ix-text,#1d1d1b);padding:clamp(24px,5vh,52px) clamp(22px,4.6vw,60px)}",
    ".ithd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px 24px;margin-bottom:clamp(16px,3.4vh,30px);flex-wrap:wrap}.ittx{flex:1 1 360px;min-width:0}",
    "#qpanel .ittitle{margin:0;font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:clamp(28px,3.4vw,44px);line-height:1.05;letter-spacing:-.2px;color:var(--ix-text,#1d1d1b)}#qpanel .ittitle:focus{outline:none}#qpanel .ittitle:focus-visible{outline:2px solid var(--ix-acc,var(--accent-text));outline-offset:4px;border-radius:6px}",
    ".itsub{margin:12px 0 0;font-size:15px;line-height:1.5;color:var(--ix-sub,#3f3e39);max-width:62ch}",
    ".qbtn.itgo{display:inline-flex;align-items:center;gap:12px;border-radius:999px;min-height:48px;padding:10px 12px 10px 24px;font-size:15px;font-weight:600}.qbtn.itgo .arr{background:rgba(255,255,255,.2);border:0}.qbtn.itgo.noarr{padding:10px 24px}",
    ".arr{width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;transition:background .2s ease,border-color .2s ease,color .2s ease}.arr svg{width:15px;height:15px;transition:transform .2s ease}",
    ".itgrid{--gap:22px;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:flex-start;gap:var(--gap)}",
    ".itlist{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:1fr;gap:var(--gap);max-height:calc(var(--rows,1) * 232px + (var(--rows,1) - 1) * var(--gap))}",
    ".itrow{display:flex;justify-content:center;gap:var(--gap);min-height:0}.itgrid.rsfew .itrow{justify-content:flex-start}.itgrid.rsfew .itlist{flex:none}",
    ".itgrid.paged .itlist{flex:none;grid-auto-rows:190px;max-height:none}.itgrid.paged .itpage:not(.on){display:none}",
    ".itpager{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:18px}.itpgt{font-size:14px;color:var(--ix-sub,#3f3e39);font-variant-numeric:tabular-nums}",
    ".itpg{width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--ix-line,rgba(0,0,0,.12));background:var(--ix-ico,#fbfaf7);color:var(--ix-muted,#5f5e58);cursor:pointer;padding:0}.itpg svg{width:16px;height:16px}",
    ".itpg.more{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.itpg:disabled{opacity:.45;cursor:default}.itpg:focus-visible{outline:none;box-shadow:0 0 0 3px var(--ix-bg,#f3f2ee),0 0 0 5px var(--ix-acc,var(--accent-text))}",
    ".itli0{display:flex;flex:0 0 calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));min-width:0}.itgrid.big .itli0{max-width:340px}.itli0>.itcd{height:100%}",
    ".itblk{margin:4px 0 0;text-align:center;font-size:14px;font-weight:600;letter-spacing:.02em;color:var(--ix-muted,#5f5e58)}",
    ".itcd{position:relative;flex:1 1 auto;width:100%;min-width:0;box-sizing:border-box;background:var(--ix-card,#e7e6e1);border:0;border-radius:22px;padding:20px 22px 18px;display:flex;flex-direction:column;box-shadow:0 1px 2px rgba(0,0,0,.03);text-align:left;font:inherit;color:var(--ix-text,#1d1d1b);cursor:pointer;transition:background-color .2s ease}",
    ".itcd:not(.lk):hover{background:var(--ix-card-h,#e1e0da)}.itcd:not(.lk):hover .itfoot.act .arr{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.itcd:not(.lk):hover .itfoot.act .arr svg{transform:translateX(2px)}",
    ".itcd:focus{outline:none}.itcd:focus-visible{outline:none;box-shadow:0 0 0 3px var(--ix-bg,#f3f2ee),0 0 0 5px var(--ix-acc,var(--accent-text))}.itcd.cur:focus-visible{box-shadow:inset 0 0 0 1.5px var(--ix-acc,#3f4a0b),0 0 0 3px var(--ix-bg,#f3f2ee),0 0 0 5px var(--ix-acc,var(--accent-text))}",
    ".ittop{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}",
    ".itn{width:46px;height:46px;flex:0 0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b)}.itn svg{width:20px;height:20px;stroke-width:1.5}",
    ".itnum{display:flex;align-items:center;gap:5px;font-size:14px;letter-spacing:.5px;font-variant-numeric:tabular-nums;color:var(--ix-muted,#5f5e58)}.itlock{width:13px;height:13px;color:var(--ix-muted,#5f5e58)}",
    ".itt{font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:23px;line-height:1.15;margin-top:14px;overflow-wrap:break-word;hyphens:auto}.itgrid.big .itt{font-size:25px}.itgrid.n9 .itt,.itgrid.n10 .itt{font-size:20px}",
    ".itst{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:14px;color:var(--ix-ok,#2a6347)}.itst svg{width:13px;height:13px;flex:0 0 auto;stroke-width:1.6}.itst.todo{color:var(--ix-muted,#5f5e58)}.itst.sk{font-weight:700}.itst.warn{color:var(--ix-warn,#8a3510)}",
    ".itfoot{margin-top:auto;padding-top:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;font-size:14px;font-weight:500}",
    ".itfoot.act{color:var(--ix-acc,#3f4a0b)}.itfoot.act .arr{border:1px solid var(--ix-line,rgba(0,0,0,.12));background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b)}",
    ".itfoot.lab{justify-content:flex-start}.itfoot.lab>span{font-size:14px;font-weight:600;padding:4px 10px;border-radius:999px}.itfoot.lab.cur>span{color:var(--ix-acc,#3f4a0b);background:var(--ix-tag,rgba(86,97,13,.1))}.itfoot.lab.lk>span{color:var(--ix-muted,#5f5e58);background:var(--ix-tag-lk,rgba(0,0,0,.06))}.itfoot .pin{display:none}",
    ".itcd.cur{background:var(--ix-card-act,#eceee0);box-shadow:inset 0 0 0 1.5px var(--ix-acc,#3f4a0b)}.itcd.cur:hover{background:var(--ix-card-act,#eceee0)}",
    ".itcd.lk{background:var(--ix-card-lk,#edece8);box-shadow:none;cursor:default}.itcd.lk .itn{background:transparent;box-shadow:inset 0 0 0 1px var(--ix-line,rgba(0,0,0,.12));color:var(--ix-muted,#5f5e58)}.itcd.lk .itt{color:var(--ix-sub,#3f3e39)}",
    ".ithd{position:relative}",
    ".itfoot.lab.lk.flash>span,.itfoot.lab.pa.flash>span{color:var(--ix-acc,#3f4a0b);background:var(--ix-tag,rgba(86,97,13,.1));transition:background-color .2s ease,color .2s ease}body.a11y .itli .es{transition:none}@media (prefers-reduced-motion:reduce){.itfoot.lab.lk.flash>span{transition:none}}",
    "@keyframes ixin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
    "#qpanel.it .ittx,#qpanel.it .itgo,#qpanel.it .itcd,#qpanel.it .itpager{animation:ixin .34s ease-out both;animation-delay:var(--d,0ms)}",
    "@media (prefers-reduced-motion:reduce){#qpanel.it .ittx,#qpanel.it .itgo,#qpanel.it .itcd,#qpanel.it .itpager{animation:none}.itcd,.arr,.arr svg{transition:none}}",
    "body.a11y #qpanel.it *{animation:none!important}",
    "@media (max-width:640px){#qpanel.it{padding:24px 16px}.ithd{flex-direction:column;align-items:stretch;margin-bottom:18px}.ittx{flex:0 0 auto}#qpanel .ittitle{font-size:32px}.itsub{font-size:14px}",
    "  .itgrid{--gap:12px;flex:none}.itgrid.paged .itpage:not(.on){display:flex}.itpager{display:none}.itlist,.itgrid.paged .itlist{flex:none;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;gap:var(--gap);max-height:none}.itgrid.paged{gap:var(--gap)}.itrow{display:contents;min-height:0;max-height:none}.itli0,.itgrid.big .itli0{flex:0 0 calc(50% - var(--gap) / 2);max-width:none}.itgrid.n3 .itli0{flex-basis:100%}",
    "  .itcd{min-height:176px;padding:16px;border-radius:18px}.itn{width:38px;height:38px}.itn svg{width:18px;height:18px}.itt{font-size:18px;margin-top:12px}.itst{font-size:14px}.itfoot{font-size:14px}",
    "  .qbtn.itgo{width:100%;justify-content:space-between}}",
    ".qbtn.ita11ygo{align-self:flex-start;margin:0 0 6px;font-size:18px;min-height:48px}",
    ".itgh{margin:18px 0 8px;font-size:19px;font-weight:700;color:#141414}.itl{list-style:none;margin:0;padding:0}.itl li{margin-bottom:8px}",
    ".itli{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;background:#fff;border:2px solid #141414;border-radius:10px;padding:12px 14px;font:inherit;color:#141414;text-align:left;cursor:pointer}",
    ".itli .es .esck{width:16px;height:16px;vertical-align:-3px;margin-right:5px;stroke-width:2.4}.itli .nn{font-weight:700;min-width:26px}.itli .ti2{flex:1;font-size:18px}.itli .es{font-size:15px;font-weight:700;text-align:right}",
    ".itli.cur{background:#141414;color:#fff}.itli.lk{border-style:dashed}.itli:focus-visible{outline:3px dashed #141414;outline-offset:3px}",
    "body.a11y #qpanel.it{background:#fff;color:#141414}body.a11y .itsub,body.a11y #qpanel .ittitle{color:#141414}",
    "#qpanel.res.rn{display:flex;flex-direction:column;align-items:stretch;justify-content:safe center;gap:18px;width:min(1040px,100%)}",
    "#qpanel.rn .rbody{display:flex;flex-direction:column;align-items:stretch;gap:0;justify-content:flex-start}",
    ".rnhead{text-align:center;display:flex;flex-direction:column;align-items:center}",
    "#qpanel.rn .rbadge{align-self:center;display:inline-flex;align-items:center;gap:6px;font-size:14px;padding:6px 14px}#qpanel.rn .rbadge svg{width:16px;height:16px}",
    "#qpanel.rn .qprompt{margin:4px 0 4px;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:clamp(26px,3vw,38px);line-height:1.15;text-align:center}",
    ".rnsub{margin:0;font-size:17px;color:#4b5563;max-width:60ch}",
    "#qpanel.res.rn.has-img{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-template-rows:auto;align-items:stretch;column-gap:clamp(20px,3vw,40px)}#qpanel.rn.has-img>.rnsec,#qpanel.rn.has-img>.rcredit{grid-column:1/-1}",
    "#qpanel.rn .rimgcol{display:flex;min-height:0;align-self:stretch}#qpanel.rn .rnpic{width:100%;height:100%;max-height:min(60vh,520px);min-height:220px;aspect-ratio:auto;margin:0;border-radius:16px;object-fit:cover}",
    "#qpanel.rn.has-img .rbody{justify-content:center}#qpanel.rn.has-img .rnhead{align-items:flex-start;text-align:left}#qpanel.rn.has-img .rbadge{align-self:flex-start}#qpanel.rn.has-img .qprompt{text-align:left}#qpanel.rn.has-img .rngrid,#qpanel.rn.has-img .rngrid.two{grid-template-columns:minmax(0,1fr);justify-content:stretch;margin-top:14px;gap:12px}#qpanel.rn.has-img .rmeta,#qpanel.rn.has-img .rnfoot{text-align:left;align-self:flex-start}#qpanel.rn.has-img .qactions{justify-content:flex-start}",
    ".rngrid{display:grid;grid-template-columns:minmax(0,420px);justify-content:center;gap:18px;margin-top:20px}.rngrid.two{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}",
    "#qpanel.rn .rscore{margin:0;padding:18px 22px;border-radius:16px;border:1px solid transparent;display:flex;flex-direction:column;align-items:flex-start;gap:2px}",
    "#qpanel.rn .rscore.ok{background:#ecfdf5;border-color:#a7f3d0}#qpanel.rn .rscore.ko{background:#fef2f2;border-color:#fecaca}",
    ".rnh{margin:0 0 4px;font-size:18px;font-weight:700;color:#141414}",
    "#qpanel.rn .rscore strong{font-size:clamp(48px,6vw,72px);line-height:1.05;letter-spacing:-.02em;color:#141414}#qpanel.rn .rscore span{font-size:16px;color:#1f2937}",
    "#qpanel.rn .rscore .rnmin{margin-top:10px;padding:4px 10px;border-radius:8px;background:rgba(17,24,39,.07);font-size:14px;font-weight:700;color:#1f2937}",
    ".rnhow.rnfold{padding:12px 20px}.rnhow.rnfold summary{cursor:pointer;list-style-position:inside;min-height:24px}.rnhow.rnfold summary:focus-visible{outline:3px solid var(--accent-text);outline-offset:3px;border-radius:6px}.rnhow.rnfold[open] summary{margin-bottom:8px}.rnhow.rnfold .rnfoot{margin:10px 0 0}",
    ".rnhow{padding:16px 20px;border-radius:16px;border:1px solid #e5e7eb;background:#fff;box-shadow:0 2px 8px rgba(17,24,39,.05)}",
    ".rnhow .rtbl{max-width:none;margin:0;font-size:16px}.rnhow .rtbl th{padding:9px 10px 9px 0}.rnhow .rtbl th b{display:block;font-weight:700}.rnhow .rtbl .rnsm{display:block;font-size:14px;color:#4b5563;font-weight:400}",
    ".rnhow .rtbl td{font-size:17px;vertical-align:middle}.rnhow .rtbl tr.tot th,.rnhow .rtbl tr.tot td{background:color-mix(in srgb,var(--accent) 12%,#fff);padding:10px 12px;font-size:17px}.rnhow .rtbl tr.tot th{border-radius:10px 0 0 10px}.rnhow .rtbl tr.tot td{border-radius:0 10px 10px 0}",
    ".rnfoot{margin:14px 0 0;text-align:center;font-size:15px;color:#4b5563}",
    ".rnsecact{justify-content:center}.qbtn.rnsecgo{min-height:44px}",
    "#qpanel.rn .rmeta{text-align:center;align-self:center;max-width:62ch;margin:12px 0 0}#qpanel.rn .qactions{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:14px}",
    ".rnsec{margin-top:6px;padding-top:16px;border-top:1px solid #e5e7eb}#qpanel .rnsec .ittitle{font-size:clamp(20px,2.2vw,24px);text-align:left}.rnsec .ithd{margin-bottom:10px}",
    "@media (max-width:700px){#qpanel.res.rn.has-img{display:flex}#qpanel.rn .rnpic{height:auto;max-height:22vh;min-height:0;aspect-ratio:16/9}#qpanel.rn .rscore strong{font-size:44px}#qpanel.res.rn{padding:18px 14px;gap:12px}.rngrid,.rngrid.two{grid-template-columns:minmax(0,1fr);margin-top:14px;gap:12px}#qpanel.rn .rscore{padding:14px 16px}.rnsub{font-size:15px}.rnhow{padding:12px 14px}.rnhow .rtbl{font-size:15px}}",
    "body.a11y #qpanel.res.rn.has-img{display:flex}body.a11y #qpanel.rn .rnpic{height:auto;max-height:30vh;min-height:0;aspect-ratio:16/9}body.a11y .rngrid.two{grid-template-columns:minmax(0,1fr)}body.a11y .rnsub,body.a11y .rnfoot,body.a11y .rnhow .rtbl .rnsm{color:#141414}",
    ".rtbl{width:100%;max-width:520px;border-collapse:collapse;margin:6px 0 10px;font-size:15px}.rtbl th{text-align:left;font-weight:500;padding:6px 10px 6px 0;border-bottom:1px solid #e5e7eb}.rtbl td{text-align:right;padding:6px 0;border-bottom:1px solid #e5e7eb;white-space:nowrap;font-variant-numeric:tabular-nums}.rtbl tr.tot th,.rtbl tr.tot td{font-weight:800;border-bottom:0}",
    ".rrev{list-style:none;margin:4px 0 10px;padding:0;display:grid;gap:8px;max-width:620px}.rrev li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;border:1px solid #e5e7eb;border-radius:10px;background:#fff;font-size:15px;line-height:1.4}",
    ".rvpt{color:#5c4a12}.qbtn.rvgo{flex:0 0 auto;padding:6px 14px;font-size:14px;min-height:36px}.rvacts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}",
    "@media (max-width:700px){.rrev li{flex-wrap:wrap}.rvacts .qbtn{flex:1 1 100%}}",
    ".cvbtns.three{flex-direction:column;align-items:stretch}.cvbtns.three button{width:100%;margin:0}",
    ".mnixl{position:sticky;top:-8px;z-index:2;background:#fff;margin:-8px 0 6px;padding:8px 0;border-bottom:1px solid #e5e7eb}.mni.mnix{font-weight:700;color:var(--accent-text)}.mni.mnix .mnm svg{width:16px;height:16px}",
    ".mntag{margin-left:auto;flex:0 0 auto;font-size:14px;font-weight:700;padding:1px 7px;border-radius:99px;background:#ecfdf5;color:#065f46}.mntag.sup{background:color-mix(in srgb,var(--accent) 14%,#fff);color:#141414}",
    ".qfb.pt{background:#f3f4f6;border-color:#d1d5db}.qopt.ptsel{border-color:#141414;box-shadow:0 0 0 1px #141414}",
    "#qpanel.it,#qpanel.res{padding-bottom:clamp(32px,6vh,56px)}#qpanel.it>*{flex-shrink:0}#qpanel.it>.itgrid{flex-shrink:1}.arr svg{stroke-width:1.8}",
    ".mnsup{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:99px;background:color-mix(in srgb,var(--accent) 14%,#fff);color:#141414;font-size:14px;letter-spacing:0;text-transform:none;font-weight:600}.mni.sup .mnm{color:var(--accent-text);font-size:15px}",
    "#textpanel{max-height:35vh;overflow:auto;background:#fff;color:#111827;padding:14px 18px;font-size:15px;line-height:1.55}#foot>#textpanel{grid-column:1/-1;order:-1;margin:-8px -18px 0;border-bottom:1px solid #e5e7eb}",
    "#foot{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;padding:8px 18px;background:#fff;border-top:1px solid #e5e7eb;font-size:14px;color:#4b5563}",
    "#foot > :last-child{justify-self:end}",
    "#foot>button{font:inherit;background:none;border:1px solid #d1d5db;border-radius:8px;padding:5px 10px;cursor:pointer;color:#374151;justify-self:start}",
    "#foot>button:disabled{opacity:.4;cursor:default}",
    "#status{font-variant-numeric:tabular-nums}",
    "#status.done{color:#047857;font-weight:600}",
    "#credit{color:#4b5563;text-decoration:none;display:inline-flex;align-items:center;gap:6px}#credit .cgt{flex:none}",
    "#credit:hover{text-decoration:underline}",
    "@keyframes dsin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
    "body:not(.a11y) #qpanel:not(.it){background:var(--ix-bg,#f3f2ee);color:var(--ix-text,#1d1d1b);box-shadow:0 1px 2px rgba(0,0,0,.04);border-radius:18px}",
    "body:not(.a11y) #qpanel:not(.it)>*{animation:dsin .34s ease-out both}",
    "@media (prefers-reduced-motion:reduce){body:not(.a11y) #qpanel:not(.it)>*{animation:none}}",
    "body:not(.a11y) #qpanel .qkicker,body:not(.a11y) #qpanel .qikick{font-size:14px;font-weight:600;letter-spacing:.12em;color:var(--ix-acc,#3f4a0b)}",
    "body:not(.a11y) #qpanel .qprompt{color:var(--ix-text,#1d1d1b);font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400)}",
    "body:not(.a11y) #qpanel .qhint,body:not(.a11y) #qpanel .qmsg,body:not(.a11y) #qpanel .qitext,body:not(.a11y) #qpanel .rmeta,body:not(.a11y) #qpanel .rnsub,body:not(.a11y) #qpanel .rnfoot{color:var(--ix-sub,#3f3e39)}",
    "body:not(.a11y) #qpanel .qopt{background:var(--ix-card,#e7e6e1);border:1px solid transparent;border-radius:14px;transition:background-color .2s ease,border-color .2s ease}",
    "body:not(.a11y) #qpanel .qopt:not(.locked):hover{background:var(--ix-card-h,#e1e0da);border-color:transparent}",
    "body:not(.a11y) #qpanel .qopt.sel{background:var(--ix-card-act,#eceee0);border-color:var(--ix-acc,#3f4a0b)}",
    "body:not(.a11y) #qpanel .qopt.ok{background:color-mix(in srgb,#34a46a 15%,var(--ix-card,#e7e6e1));border-color:color-mix(in srgb,#2f8a59 45%,var(--ix-card,#e7e6e1))}",
    "body:not(.a11y) #qpanel .qopt.ko{background:color-mix(in srgb,#e0574f 14%,var(--ix-card,#e7e6e1));border-color:color-mix(in srgb,#c2453d 42%,var(--ix-card,#e7e6e1))}",
    "body:not(.a11y) #qpanel .qopt .tag{font-weight:600;font-size:max(14px,.8em)}body:not(.a11y) #qpanel .qopt.ok .tag{color:var(--ix-ok,#2f6b4f)}body:not(.a11y) #qpanel .qopt.ko .tag{color:var(--ix-warn,#8a3510)}",
    "body:not(.a11y) #qpanel .qfb{background:transparent;color:var(--ix-text,#1d1d1b);border-radius:0;border-left:2px solid var(--ix-line,rgba(0,0,0,.12));padding:4px 0 4px 14px}",
    "body:not(.a11y) #qpanel .qfb b{display:inline;margin-right:.35em;font-size:inherit;font-weight:600}body:not(.a11y) #qpanel .qfb.ok{border-left-color:var(--ix-ok,#2f6b4f)}body:not(.a11y) #qpanel .qfb.ok b{color:var(--ix-ok,#2f6b4f)}",
    "body:not(.a11y) #qpanel .qfb.ko{border-left-color:var(--ix-warn,#8a3510)}body:not(.a11y) #qpanel .qfb.ko b{color:var(--ix-warn,#8a3510)}body:not(.a11y) #qpanel .qfb.pt{border-left-color:var(--ix-line,rgba(0,0,0,.2))}",
    "body:not(.a11y) #qpanel .qbtn{border-radius:999px;font-weight:600}body:not(.a11y) #qpanel .qbtn.ghost{background:var(--ix-ico,#fbfaf7);border-color:var(--ix-line,rgba(0,0,0,.12));color:var(--ix-acc,#3f4a0b)}",
    "body:not(.a11y) #qpanel .qbtn:not(:disabled):not([aria-disabled=true]):hover{filter:brightness(1.06)}",
    ".qbtn.qistart .arr{width:26px;height:26px;margin-left:10px;background:rgba(255,255,255,.2);vertical-align:middle}.qbtn.qistart{display:inline-flex;align-items:center;padding-right:12px!important}.qbtn.qistart:hover .arr svg{transform:translateX(2px)}",
    "body.a11y .qbtn.qistart .arr{display:none}body.a11y .qbtn.qistart{padding-right:26px!important}",
    "body:not(.a11y) #qpanel .qilist{background:transparent;border:0;padding:0;gap:10px}",
    "body:not(.a11y) #qpanel .qilist li{background:var(--ix-card,#e7e6e1);border-radius:14px;padding:12px 16px;font-weight:500;color:var(--ix-text,#1d1d1b)}",
    "body:not(.a11y) #qpanel .qidot{background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b);font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400)}",
    "#qpanel .rfinbtn{margin-top:18px}" +
    "body:not(.a11y) #qpanel .rfinok{background:var(--ix-card,#e7e6e1);color:var(--ix-ok,#2f6b4f);font-weight:400;font-size:28px}",
    "body:not(.a11y) #qpanel .rbadge.ok{background:color-mix(in srgb,var(--ix-ok,#2f6b4f) 12%,var(--ix-bg,#f3f2ee));color:var(--ix-ok,#2f6b4f);font-weight:500}",
    "body:not(.a11y) #qpanel .rbadge.ko{background:color-mix(in srgb,var(--ix-warn,#8a3510) 10%,var(--ix-bg,#f3f2ee));color:var(--ix-warn,#8a3510);font-weight:500}",
    "body:not(.a11y) #qpanel.rn .rscore,body:not(.a11y) #qpanel.rn .rscore.ok,body:not(.a11y) #qpanel.rn .rscore.ko{background:var(--ix-card,#e7e6e1);border-color:transparent;border-radius:18px}",
    "body:not(.a11y) #qpanel.rn .rnh{font-weight:500;font-size:15px;color:var(--ix-sub,#3f3e39)}body:not(.a11y) #qpanel.rn .rscore strong{font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);color:var(--ix-text,#1d1d1b)}",
    "body:not(.a11y) #qpanel.rn .rscore span{color:var(--ix-sub,#3f3e39)}body:not(.a11y) #qpanel.rn .rscore .rnmin{background:var(--ix-ico,#fbfaf7);color:var(--ix-sub,#3f3e39);font-weight:500;border-radius:999px}",
    "body:not(.a11y) #qpanel .rnhow{background:var(--ix-ico,#fbfaf7);border:0;box-shadow:none;border-radius:18px;color:var(--ix-text,#1d1d1b)}body:not(.a11y) #qpanel .rnhow .rnh{font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:19px;color:var(--ix-text,#1d1d1b)}",
    "body:not(.a11y) #qpanel .rnhow .rtbl th,body:not(.a11y) #qpanel .rnhow .rtbl td{border-bottom-color:var(--ix-line,rgba(0,0,0,.12));color:var(--ix-text,#1d1d1b)}body:not(.a11y) #qpanel .rnhow .rtbl .rnsm{color:var(--ix-sub,#3f3e39)}",
    "body:not(.a11y) #qpanel .rnhow .rtbl tr.tot th,body:not(.a11y) #qpanel .rnhow .rtbl tr.tot td{background:var(--ix-card,#e7e6e1);color:var(--ix-text,#1d1d1b)}",
    "body:not(.a11y) #qpanel .rnsec{border-top-color:var(--ix-line,rgba(0,0,0,.12))}body:not(.a11y) #qpanel .rcredit{border-top-color:var(--ix-line,rgba(0,0,0,.12));color:var(--ix-sub,#3f3e39)}",
    "body:not(.a11y) #qpanel .rtbl th,body:not(.a11y) #qpanel .rtbl td{border-bottom-color:var(--ix-line,rgba(0,0,0,.12));color:var(--ix-text,#1d1d1b)}",
    "body:not(.a11y) .cvov{background:rgba(29,29,27,.35)}body:not(.a11y) .cvdlg{background:var(--ix-ico,#fbfaf7);color:var(--ix-text,#1d1d1b);border-radius:20px;box-shadow:0 8px 30px rgba(0,0,0,.1);padding:26px 28px}",
    "body:not(.a11y) .cvdlg h2{font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:24px;color:var(--ix-text,#1d1d1b)}body:not(.a11y) .cvdlg p{color:var(--ix-sub,#3f3e39)}",
    ".cvdlg.cvfin{display:flex;flex-direction:column;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px)}.cvfin>h2,.cvfin>p,.cvfin>.cvbtns{flex:none}",
    ".cvmiss{list-style:none;margin:0 0 16px;padding:3px;display:flex;flex-direction:column;gap:8px;overflow:auto;min-height:0;flex:0 1 auto}.cvmiss li{margin:0;padding:0}",
    ".cvlk{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:6px 12px;border:1px solid #9ca3af;border-radius:10px;background:#fff;color:#141414;font:inherit;font-size:15px;font-weight:600;line-height:1.3;text-align:left;cursor:pointer;box-sizing:border-box}",
    ".cvlk .cvn{flex:none;min-width:30px;height:30px;padding:0 4px;box-sizing:border-box;border-radius:8px;background:#fff7ed;border:1px solid #c2410c;color:#7c2d12;display:grid;place-items:center;font-size:14px;font-weight:800}.cvlk .cvt{flex:1;min-width:0;overflow-wrap:anywhere}.cvlk .arw{flex:none}",
    ".cvlk:hover{border-color:#141414}.cvlk:focus-visible{outline:3px solid #141414;outline-offset:2px}",
    "body:not(.a11y) .cvlk{background:var(--ix-ico,#fbfaf7);color:var(--ix-text,#1d1d1b);border-color:var(--ix-line,rgba(0,0,0,.25))}body:not(.a11y) .cvlk:hover{border-color:var(--ix-text,#1d1d1b)}",
    "@media (max-width:600px){.cvdlg.cvfin{padding:18px 16px}.cvfin .cvbtns{flex-direction:column;align-items:stretch}.cvfin .cvbtns button{width:100%;margin:0}}",
    "body.a11y .cvfin h2{font-size:24px}body.a11y .cvfin p,body.a11y .cvlk,body.a11y .cvfin .cvbtns button{font-size:18px}body.a11y .cvlk,body.a11y .cvfin .cvbtns button{min-height:48px}body.a11y .cvfin .cvbtns{flex-direction:column;align-items:stretch}body.a11y .cvlk{border:2px solid #000}body.a11y .cvlk .cvn{font-size:18px;min-width:34px;height:34px}",
    ".rmiss{display:flex;align-items:center;gap:12px;margin:14px 0 0;padding:12px 14px;border-radius:12px;background:#fffbeb;border:1px solid #d97706;color:#191919;text-align:left}.rmissi{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#fff7ed;border:2px solid #c2410c;box-sizing:border-box;color:#7c2d12;font-weight:800;font-size:18px}.rmisst{flex:1;min-width:0}",
    "#qpanel .rmiss p{margin:0;color:#191919}#qpanel .rmiss .rmissh{font-size:16px;font-weight:700}#qpanel .rmiss .rmissb{font-size:14px;color:#374151}body.a11y #qpanel .rmiss .rmissh{font-size:20px}body.a11y #qpanel .rmiss .rmissb{font-size:18px;color:#000}body.a11y .rmiss{border:2px solid #000}",
    ".cvic{display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0 0 14px;border-radius:50%;background:var(--ix-card,#e7e6e1);color:var(--ix-acc,#3f4a0b)}.cvic svg{width:20px;height:20px;stroke-width:1.6}body.a11y .cvic{display:none}",
    "body:not(.a11y) .cvbtns button{border-radius:999px;border-color:var(--ix-line,rgba(0,0,0,.18));background:var(--ix-ico,#fbfaf7);color:var(--ix-text,#1d1d1b);padding:8px 20px}",
    "body:not(.a11y) .cvbtns button.main{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}body:not(.a11y) .cvbtns button:focus-visible{outline:none;box-shadow:0 0 0 3px var(--ix-ico,#fbfaf7),0 0 0 5px var(--ix-acc,var(--accent-text))}",
    ".itcd{border:1px solid var(--ix-bd,transparent);box-shadow:0 1px 2px rgba(0,0,0,.03)}.itcd.cur{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.itcd.lk{box-shadow:none}" +
    ".itcd.lk:focus-visible{box-shadow:0 0 0 3px var(--ix-bg,#f3f2ee),0 0 0 5px var(--ix-acc,var(--accent-text))}",
    ".itfoot.lab.cur>span{color:var(--on-accent);background:var(--accent)}",
    ".itn,.cvic,.igbi,.igbig{background:var(--ix-icb,var(--ix-ico,#fbfaf7))}#lslide .ldec .dk,#lslide .lstp .sic{background:var(--ix-icb,var(--ix-ico,#fbfaf7))}body:not(.a11y) #qpanel .qidot{background:var(--ix-icb,var(--ix-ico,#fbfaf7))}#qpanel .qidot.qidash{font-family:var(--f-body,system-ui,sans-serif);font-weight:800;font-size:20px}",
    ".igband{box-shadow:inset 0 0 0 1px var(--ix-bd,transparent),0 2px 4px rgba(0,0,0,.03)}",
    "body:not(.a11y) #qpanel .qopt{border-color:var(--ix-bd,transparent)}body:not(.a11y) #qpanel .qopt:not(.locked):hover{border-color:var(--ix-bd,transparent)}",
    "body:not(.a11y) #qpanel .qilist li,body:not(.a11y) #qpanel .rfinok{box-shadow:inset 0 0 0 1px var(--ix-bd,transparent)}",
    "body:not(.a11y) #qpanel.rn .rscore,body:not(.a11y) #qpanel.rn .rscore.ok,body:not(.a11y) #qpanel.rn .rscore.ko{border-color:var(--ix-bd,transparent)}",
    "body:not(.a11y) #qpanel .rnhow .rtbl tr.tot th,body:not(.a11y) #qpanel .rnhow .rtbl tr.tot td{background:var(--ix-bg,#f3f2ee)}",
    "#endscreen{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(15,23,42,.72);padding:20px}",
    ".endcard{font-family:var(--f-body,inherit);background:#fff;border-radius:16px;padding:32px 36px;text-align:center;max-width:420px;box-shadow:0 20px 50px rgba(0,0,0,.35)}",
    ".endicon{width:64px;height:64px;margin:0 auto 12px;border-radius:50%;background:#d1fae5;color:#047857;display:grid;place-items:center;font-size:30px;font-weight:700}.endicon.av{background:#fff7ed;color:#7c2d12;border:2px solid #fdba74;box-sizing:border-box;font-weight:800}",
    ".endcard h2{margin:0 0 6px;font-size:22px;color:#111827;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700)}",
    ".endcard h2:focus{outline:none}",
    ".endcard p{margin:0;color:#4b5563}.endcard .endno{margin:0 0 10px;color:#191919}",
    "@media (max-width:600px){#bar{flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 8px;padding:8px 10px}#title{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}#a11y{padding:5px 9px;font-size:14px}#controls{flex:1 1 auto;justify-content:flex-end!important}#controls{justify-content:space-between}:is(#controls,#navb) button{padding:8px 10px}#stage{padding:10px}#qpanel{padding:20px 18px}.qprompt{font-size:19px}.rscore strong{font-size:40px}.qopt{flex-wrap:wrap}.qopt span:not(.tag){flex:1;min-width:0}.qopt .tag{flex-basis:100%;margin-left:30px;padding-left:0;white-space:normal}#foot{grid-template-columns:1fr 1fr}#status:not(.wait){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}#status.wait{text-align:center}}",
    "@media (max-width:420px){#menubtn{padding:3px 8px;line-height:16px;height:24px}#a11y{padding:3px 7px!important}:is(#controls,#navb) button{padding:5px 8px!important}#bar{padding:4px 8px!important;gap:3px 6px!important}#prev .lbl{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}#bar{gap:4px 6px;padding:6px 8px}#a11y{padding:4px 7px;font-size:14px}#controls{gap:3px}:is(#controls,#navb) button{padding:7px 7px}#prev{padding-left:10px!important;padding-right:10px!important}#exit{padding:7px 9px!important}#counter{min-width:30px;font-size:14px}}",
    "@media (max-width:380px){#controls{gap:6px}:is(#controls,#navb) button{padding:7px 9px;font-size:14px}#counter{min-width:40px;font-size:14px}}",
    "#menubtn{font:inherit;font-size:14px;font-weight:600;border:1px solid #d1d5db;border-radius:99px;padding:6px 12px;background:#fff;color:#374151;cursor:pointer;white-space:nowrap;flex-shrink:0}#menubtn:focus-visible{outline:3px solid #141414;outline-offset:2px}",
    ".mnov{position:fixed;inset:0;z-index:100;background:rgba(17,24,39,.55);display:flex;justify-content:flex-start}",
    ".mnpanel{box-sizing:border-box;width:min(400px,100%);height:100%;max-height:100%;min-height:0;overflow:hidden;background:#fff;color:#141414;display:flex;flex-direction:column;font-family:var(--f-body,inherit);box-shadow:8px 0 30px rgba(0,0,0,.3)}",
    ".mnhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;border-bottom:1px solid #e5e7eb}.mnhead h2{margin:0;font-size:20px;font-family:var(--f-head,inherit)}.mnhead h2:focus{outline:none}",
    ".mnx{width:44px;height:44px;border-radius:50%;border:0;background:#374151;color:#fff;font-size:26px;line-height:1;cursor:pointer}.mnx:focus-visible,.mni:focus-visible{outline:3px solid #141414;outline-offset:2px}",
    ".mnmsg{margin:0;padding:0 18px;font-size:14px;color:#92400e;font-weight:600}.mnmsg:not(:empty){padding-top:10px}",
    ".mnnav{overflow-y:auto;padding:8px 12px 72px;flex:1 1 0;min-height:0;box-sizing:border-box;scroll-padding-bottom:72px}.mnsec{margin:18px 6px 6px;font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:#4b5563}.mnlist{list-style:none;margin:0;padding:0}",
    ".mni{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:44px;text-align:left;font:inherit;font-size:15px;line-height:1.35;padding:9px 12px;border:0;border-radius:10px;background:transparent;color:#141414;cursor:pointer}",
    ".mni:hover{background:#f3f4f6}.mni .mnm{flex:0 0 18px;text-align:center;font-weight:700;color:#6b7280}.mni.seen .mnm{color:#047857}.mni.cur{background:color-mix(in srgb,var(--accent) 14%,#fff);font-weight:700}.mni.cur .mnm{color:var(--accent-text,#141414)}",
    ".mni.lock{color:#4b5563;cursor:not-allowed}.mni.lock .mnn{opacity:.8}.mni .mnn{min-width:0;flex:1 1 auto;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}",
    ".mni .mnm{display:inline-flex;align-items:center;justify-content:center;height:1.35em}.mni .mnm svg{width:15px;height:15px;display:block}.mni.seen .mnm{font-size:17px}.mni.cur .mnm{font-size:17px}.mni.pend .mnm{font-size:17px}.mni.lock .mnm{color:#4b5563}",
    "@media (max-width:600px){.mnpanel{width:100%}#menubtn{padding:5px 9px;font-size:14px}#menubtn .lbl{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}}",
    "#title{flex:1 1 auto}",
    "#a11y{display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;height:var(--bh,38px);font:inherit;font-size:14px;font-weight:600;line-height:1;border:1px solid #d1d5db;border-radius:10px;padding:0 12px;background:#fff;color:#374151;cursor:pointer;white-space:nowrap;flex-shrink:0;margin-left:auto;margin-right:-6px}",
    "#a11y .a11yic{flex:none;display:block}#a11y:hover{background:#f3f4f6}",
    "#a11y[aria-pressed=true]{background:var(--accent-text,#141414);color:#fff;border-color:var(--accent-text,#141414)}#a11y[aria-pressed=true]:hover{filter:brightness(1.08)}",
    ":is(#controls,#navb) button,#menubtn{box-sizing:border-box;height:var(--bh,38px);line-height:1}:is(#controls,#navb) button{display:inline-flex;align-items:center;justify-content:center;gap:4px}#menubtn{display:inline-flex;align-items:center;gap:4px}",
    "body.pv-single #status,body.pv-single #progress{visibility:hidden}",
    "@media (max-width:600px){#bar{--bh:34px}#bar #controls{flex:1 1 100%}#a11y{padding:0 10px;font-size:14px;margin-right:0}#bar #a11y,#bar #menubtn{order:0}#bar #controls{order:1}}",
    "@media (max-width:420px){#bar{--bh:28px}#bar #a11y{padding:0 9px!important;font-size:14px}#bar #menubtn{padding:0 9px!important;height:var(--bh)}}",
    "@media (max-width:600px){#bar{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:'menu title prog acc' 'nav nav nav nav';gap:8px 10px!important;padding:8px 10px!important}",
    "  #bar #menubtn{grid-area:menu}#bar #title{grid-area:title;position:static;width:auto;height:auto;margin:0;clip:auto;overflow:hidden;font-size:15px;white-space:nowrap;text-overflow:ellipsis}#bar #a11y{grid-area:acc}",
    "  #bar #pctw{grid-area:prog;flex:none;margin:0}#pctw .pbar{width:56px}#pctw .pring,#pctw .pring svg{width:28px;height:28px}#pctr{font-size:14px}#bar #controls{grid-area:nav;display:flex;gap:8px;width:100%}#bar #controls #prev,#bar #controls #next{flex:1 1 0;height:40px}#bar #controls #exit{flex:0 0 44px;height:44px}",
    "  #a11y .a11yt{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}#bar #a11y{width:var(--bh);padding:0!important}",
    "  #prev .lbl{position:static!important;width:auto!important;height:auto!important;margin:0!important;clip:auto!important;overflow:visible!important}}",
    "@media (max-width:320px){body:not(.flow) #bar #pctw .pbar{display:none}}@media (max-width:640px){html #lslide :is(.t-timeline,.t-path,.t-puzzle) .igi.hasic::before{content:none}}",
    "@media (max-width:320px){#bar #title{white-space:normal;overflow:visible;overflow-wrap:anywhere;line-height:1.2;text-overflow:clip}}",
    "@media (max-width:279px){#a11y .a11yt{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}#bar #a11y{width:var(--bh);padding:0!important}}",
    ".a11ynote{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;padding:7px 14px;background:#111827;color:#fff;font-size:14px;line-height:1.4;text-align:center}.a11ynote[hidden]{display:none}",
    "ul.dopts{list-style:none;margin:0;padding:0;display:grid;gap:10px}",
    ".dopt{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;font:inherit;font-size:16px;line-height:1.45;padding:13px 16px;border:2px solid #e5e7eb;border-radius:12px;background:#fff;color:#111827;cursor:pointer}",
    ".dopt:hover{border-color:color-mix(in srgb,var(--accent) 60%,#fff)}.dopt:focus-visible{outline:3px solid var(--accent-text);outline-offset:2px}",
    ".dopt.cur{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,#fff)}",
    ".dopt .dtx{flex:1;min-width:0;overflow-wrap:anywhere}",
    ".dopt .dtag{flex:none;font-size:14px;font-weight:700;white-space:nowrap;color:#374151;border:1px solid #6b7280;border-radius:99px;padding:1px 9px}.dopt.cur .dtag{color:#111827;background:#fff;border-color:var(--accent)}",
    ".dlet{display:inline-grid;place-items:center;flex:none;min-width:28px;height:28px;border-radius:8px;font-weight:800;font-size:14px;color:#fff;line-height:1}",
    ".dlet.b0{background:var(--dl0,#1d4ed8)}.dlet.b1{background:var(--dl1,#9d174d)}.dlet.b2{background:var(--dl2,#6d28d9)}.dlet.b3{background:var(--dl3,#b45309)}",   
    "#brnote{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:7px 14px;background:#fff;color:#111827;border-bottom:1px solid #e5e7eb;font-size:14px;line-height:1.4}#brnote[hidden]{display:none}",
    "#brnote .brtx{flex:1 1 0;min-width:0;overflow-wrap:anywhere}",
    "#brnote .brok{color:#065f46;background:#ecfdf5;border:1px solid #6ee7b7;border-radius:99px;padding:2px 10px;font-weight:700}#brnote .brmk{font-weight:800}",
    "#brnote .brko{color:#7c2d12;background:#fff7ed;border:1px solid #fdba74;border-radius:99px;padding:2px 10px}",
    "#brnote .brtry{flex:none;font:inherit;font-weight:700;min-height:36px;padding:6px 14px;border-radius:10px;border:1px solid var(--accent-text);background:#fff;color:var(--accent-text);cursor:pointer;white-space:nowrap}#brnote .brtry:focus-visible{outline:3px solid var(--accent-text);outline-offset:2px}",
    "#lslide .lchip{display:flex;width:fit-content;max-width:100%;align-self:flex-start;align-items:center;gap:6px;margin:0 0 calc(8 * var(--k));padding:max(2px,calc(3 * var(--k))) max(9px,calc(11 * var(--k)));border-radius:99px;border:1px solid;font-family:var(--f-body);font-weight:700;font-size:max(14px,calc(14 * var(--k)));line-height:1.3;letter-spacing:0;text-transform:none}",
    "#lslide .lchip.ok{color:#065f46;background:#ecfdf5;border-color:#6ee7b7}#lslide .lchip.ko{color:#7c2d12;background:#fff7ed;border-color:#fdba74;font-weight:600}#lslide .lchip .brmk{font-weight:800}",
    "#lslide .center>.lchip{align-self:center;margin-left:auto;margin-right:auto}body.a11y #lslide .lchip{color:#000;background:#fff;border-color:#000}",
    ".mni.mnbr .mnn{padding-left:12px}",
    "@media (max-width:600px){#brnote{gap:6px 8px;font-size:14px;padding:6px 10px}#brnote .brtx{flex:1 1 calc(100% - 44px)}#brnote .brok,#brnote .brko{flex:none;padding:1px 8px}#brnote .brtry{min-height:32px;padding:4px 10px}}",
    ".a11ynote .a11yoff{font:inherit;font-weight:700;background:#fff;color:#111827;border:0;border-radius:99px;padding:4px 12px;cursor:pointer;text-decoration:underline}.a11ynote .a11yoff:focus-visible{outline:3px solid #fde047;outline-offset:2px}",
    "#lslide{position:relative;flex:none;container-type:inline-size;border-radius:8px;overflow:hidden;box-shadow:0 10px 28px rgba(0,0,0,.14);background:var(--t-bg);background-size:cover;background-position:center;color:var(--t-text);font-family:var(--f-body)}",
    "#lslide .lc{--k:calc(100cqw / 960 * var(--lc-fit,1));position:absolute;overflow:auto;border-radius:calc(var(--r) * var(--k));background:var(--c-bg,transparent);color:var(--c-text,var(--t-text))}",
    "#lslide .lpad{padding:calc(28 * var(--k));min-height:100%;display:flex;flex-direction:column}",
    "#lslide .lpad.top{justify-content:flex-start}#lslide .lpad.middle{justify-content:center}#lslide .lpad.bottom{justify-content:flex-end}",
    "#lslide .lpad.center{text-align:center}",
    "#lslide .ley{margin:0 0 calc(6 * var(--k));font-family:var(--f-body);font-weight:700;font-size:max(14px,calc(13 * var(--k)));letter-spacing:.06em;text-transform:uppercase;color:var(--c-accent)}",
    "#lslide .lti{margin:0 0 calc(12 * var(--k));font-family:var(--f-head);font-weight:var(--f-head-w);line-height:1.15;color:inherit;overflow-wrap:break-word;hyphens:auto}",
    "#lslide .lbo{margin:0;font-size:max(14px,calc(19 * var(--k)));line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}",
    "#lslide .s-s .lti{font-size:max(14px,calc(26 * var(--k)))}#lslide .s-s .lbo{font-size:max(14px,calc(16 * var(--k)))}",
    "#lslide .s-m .lti{font-size:max(14px,calc(34 * var(--k)))}#lslide .s-m .lbo{font-size:max(14px,calc(19 * var(--k)))}",
    "#lslide .s-l .lti{font-size:max(14px,calc(46 * var(--k)))}#lslide .s-l .lbo{font-size:max(14px,calc(23 * var(--k)))}",
    "#lslide .limg{display:block;width:100%;height:100%;object-fit:cover}",
    "#lslide .limg.contain{object-fit:contain}",
    "#lslide .lit{display:flex;flex-direction:column;height:100%}#lslide .lit .limg{height:55%;flex:none}",
    "#lslide .lit.left{flex-direction:row}#lslide .lit.left .limg{width:45%;height:100%}#lslide .lit.left .lpad{justify-content:center;flex:1;min-width:0}",
    "#lslide .lit .lpad{padding-top:calc(20 * var(--k));min-height:0}",
    "#lslide .lit .lti,#lslide .llink .lti{font-size:max(14px,calc(24 * var(--k)))}#lslide .lit .lbo,#lslide .llink .lbo{font-size:max(14px,calc(17 * var(--k)))}",
    "#lslide .lbtn{display:inline-flex;align-self:flex-start;align-items:center;gap:.4em;margin-top:calc(12 * var(--k));padding:calc(11 * var(--k)) calc(20 * var(--k));min-height:44px;border-radius:99px;background:var(--c-btn);color:var(--c-onbtn);font-weight:700;font-size:max(14px,calc(16 * var(--k)));text-decoration:none}",
    "#lslide .lbtn:hover{filter:brightness(1.08)}",
    "#lslide .lcard{all:unset;box-sizing:border-box;display:block;width:100%;height:100%;cursor:pointer;perspective:1200px;border-radius:inherit}",
    "#lslide .lcard:focus-visible{outline:3px solid var(--accent-text);outline-offset:-3px}",
    "#lslide .lcard{position:relative}body:not(.a11y) #lslide .lcard:focus-visible{outline:none;box-shadow:0 0 0 3px var(--t-bg,#fff),0 0 0 5px var(--ix-acc,var(--accent-text))}",
    "body.a11y #lslide .lcard:focus-visible::after{content:\"\";position:absolute;inset:4px;z-index:5;border:3px solid #fff;outline:3px solid #141414;border-radius:inherit;pointer-events:none}",
    "#lslide .lcard-in{display:block;position:relative;width:100%;height:100%;transition:transform .5s ease;transform-style:preserve-3d}",
    "#lslide .lcard[aria-pressed=true] .lcard-in{transform:rotateY(180deg)}",
    "#lslide .face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:calc(28 * var(--k));overflow:hidden;border-radius:inherit}",
    "#lslide .face.front{background:var(--c-front);color:var(--c-onfront)}",
    "#lslide .face.back{background:var(--c-back);color:var(--c-onback);transform:rotateY(180deg)}",
    "#lslide .face .lti{font-size:max(14px,calc(27 * var(--k)))}",
    "#lslide .lcard[aria-pressed=false] .face.back,#lslide .lcard[aria-pressed=true] .face.front{visibility:hidden;transition:visibility 0s .25s}",
    "#lslide .face{padding-bottom:calc(44 * var(--k))}",
    "#lslide .lc.k-card,#lslide .lc.k-card .lcard,#lslide .face{border-radius:0}",
    "#lslide .lc.k-card{overflow:visible}#lslide .face.back{inset:-2px}#lslide .fbk{position:absolute;inset:0;pointer-events:none}#lslide .fbk[hidden]{display:none}body.a11y #lslide .fbk{display:none}",
    "#lslide .fhint{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    "#lslide .fbtn{position:absolute;right:calc(14 * var(--k));bottom:calc(14 * var(--k));z-index:3;width:calc(40 * var(--k));height:calc(40 * var(--k));min-width:34px;min-height:34px;display:grid;place-items:center;border-radius:50%;border:2px solid currentColor;background:color-mix(in srgb,currentColor 14%,transparent);font-size:max(18px,calc(20 * var(--k)));line-height:1;pointer-events:none}",
    "#lslide .face.fx.front,#lslide .face.fx.back{background:#fff}#lslide .fbgl{position:absolute;inset:0;z-index:0}#lslide .face.fx .ftxt,#lslide .face.fx>.lti,#lslide .face.fx>.lbo{position:relative;z-index:1}",
    "#lslide .face.al-left{align-items:flex-start;text-align:left}#lslide .face.al-left .ftxt{align-items:flex-start}",
    "#lslide .face.sz-l .lti{font-size:max(14px,calc(46 * var(--k)))}#lslide .face.sz-l .lbo{font-size:max(14px,calc(22 * var(--k)))}#lslide .face.sz-xl .lti{font-size:max(14px,calc(120 * var(--k)));line-height:1}#lslide .face.sz-xl .lbo{font-size:max(14px,calc(24 * var(--k)))}",
    "@media (prefers-reduced-motion:reduce){#lslide .lcard-in{transition:none}#lslide .lcard[aria-pressed=false] .face.back,#lslide .lcard[aria-pressed=true] .face.front{transition:none}}",
    "#lslide .lc .mv{position:relative;width:100%;height:100%}",
    "#lslide .lquiz{padding:calc(24 * var(--k));min-height:100%}#lslide .lc.qdk{box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}#lslide .lquiz.dk,#lslide .lquiz.dk .qprompt{color:var(--c-text,#f3f4f6)}#lslide .lquiz.dk .qkicker{color:var(--ix-acc,var(--c-accent))}#lslide .lquiz.dk .qhint{color:var(--ix-muted,#b4b2c2)}#lslide .lquiz.dk .qopt{background:transparent;border-color:rgba(255,255,255,.22);color:var(--c-text,#f3f4f6)}#lslide .lquiz.dk .qopt:hover{border-color:color-mix(in srgb,var(--accent) 70%,transparent)}#lslide .lquiz.dk .qopt.sel{border-color:var(--ix-acc,var(--accent));background:color-mix(in srgb,var(--accent) 16%,transparent)}#lslide .lquiz.dk .qopt.ok{border-color:var(--ix-ok,#6fd6a6);background:color-mix(in srgb,var(--ix-ok,#6fd6a6) 14%,transparent)}#lslide .lquiz.dk .qopt.ko{border-color:var(--ix-warn,#fdba74);background:color-mix(in srgb,var(--ix-warn,#fdba74) 14%,transparent)}#lslide .lquiz.dk .qopt.ok .tag{color:var(--ix-ok,#6fd6a6)}#lslide .lquiz.dk .qopt.ko .tag{color:var(--ix-warn,#fdba74)}#lslide .lquiz.dk .qmsg{color:var(--ix-muted,#b4b2c2)}",
    "#lslide .lquiz .qprompt{font-family:var(--f-head);font-weight:var(--f-head-w);font-size:max(14px,calc(21 * var(--k)));margin:0 0 calc(10 * var(--k))}",
    "#lslide .lquiz .qkicker,#lslide .lquiz .qhint{font-size:max(14px,calc(13 * var(--k)))}",
    "#lslide .lquiz .qopt{font-size:max(14px,calc(15 * var(--k)));padding:calc(9 * var(--k)) calc(12 * var(--k))}",
    "#lslide .lquiz .qbtn{font-size:max(14px,calc(15 * var(--k)));padding:calc(8 * var(--k)) calc(16 * var(--k));min-height:40px}",
    "#lslide .lquiz .qkicker{margin-bottom:calc(4 * var(--k))}#lslide .lquiz .qhint{margin-bottom:calc(8 * var(--k))}",
    "#lslide .lquiz fieldset.qopts{gap:calc(6 * var(--k))}#lslide .lquiz .qopt{border-width:1.5px;border-radius:calc(10 * var(--k));gap:calc(8 * var(--k))}",
    "#lslide .lquiz .qopt input{width:calc(16 * var(--k));height:calc(16 * var(--k));min-width:14px;min-height:14px;margin-top:calc(2 * var(--k))}",
    "#lslide .lquiz fieldset.qopts{min-width:0}#lslide .lquiz .qopt{flex-wrap:wrap}#lslide .lquiz .qopt span:not(.tag){flex:1;min-width:0;overflow-wrap:anywhere}#lslide .lquiz .qopt .tag{flex-basis:100%;margin-left:calc(24 * var(--k));padding-left:0;white-space:normal}",
    "#lslide .lquiz .qactions{margin-top:calc(10 * var(--k))}#lslide .lquiz .qfb{margin-top:calc(10 * var(--k));padding:calc(10 * var(--k)) calc(12 * var(--k))}#lslide .lquiz .qopt .tag{font-size:max(14px,calc(11 * var(--k)))}",
    "#lslide .ldec{container:ldec / inline-size;font-size:max(14px,calc(16 * var(--k)));height:100%;color:var(--ix-text,#1d1d1b)}",
    "#lslide .ldin{box-sizing:border-box;min-height:100%;padding:.55em;display:flex;flex-direction:column;justify-content:safe center}",
    "@container ldec (min-width:30em){#lslide .ldec.n2 .ldin{justify-content:flex-start}}@container ldec (min-width:38em){#lslide .ldec.n3 .ldin{justify-content:flex-start}}@container ldec (min-width:48em){#lslide .ldec.n4 .ldin{justify-content:flex-start}}",
    "#lslide .ldec .dey{margin:0;font-family:var(--f-body);font-weight:600;font-size:max(14px,.6em);letter-spacing:.14em;text-transform:uppercase;color:var(--ix-acc,#3f4a0b)}",
    "#lslide .ldec .dq{margin:.31em 0 .23em;font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:1.625em;line-height:1.14;color:var(--ix-text,#1d1d1b);overflow-wrap:break-word}",
    "#lslide .ldec .dq:focus{outline:none}#lslide .ldec .dq:focus-visible{outline:2px solid var(--ix-acc,#3f4a0b);outline-offset:3px}",
    "#lslide .ldec .dsub{margin:0 0 1.23em;font-size:max(14px,.8125em);line-height:1.4;color:var(--ix-muted,#6b6a64)}",
    "#lslide .ldec .dls{list-style:none;margin:0;padding:0;display:grid;gap:.5625em}#lslide .ldec .dls li{display:flex;min-width:0}",
    "#lslide .ldec .dop{all:unset;box-sizing:border-box;flex:1;min-width:0;display:flex;align-items:center;gap:.95em;padding:.96em 1.1em;border-radius:1.1em;background:var(--ix-card,#e7e6e1);color:var(--ix-text,#1d1d1b);font-family:var(--f-body);font-size:max(14px,.79em);line-height:1.4;cursor:pointer;transition:background-color .2s ease}",
    "#lslide .ldec .dop:hover{background:var(--ix-card-h,#dedcd6)}#lslide .ldec .dop:focus-visible{outline:2px solid var(--ix-acc,#3f4a0b);outline-offset:2px}",
    "#lslide .ldec .dop.cur{background:var(--ix-card-act,#eceee0);box-shadow:inset 0 0 0 1px var(--ix-acc,#3f4a0b)}",
    "#lslide .ldec .dop{box-shadow:inset 0 0 0 1px var(--ix-bd,transparent)}#lslide .ldec .dop.cur{box-shadow:inset 0 0 0 1px var(--accent),inset 0 0 0 2px var(--accent)}",
    "#lslide .ldec .dk{flex:none;display:grid;place-items:center;width:2.06em;height:2.06em;border-radius:50%;background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b);font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:1.1em;line-height:1}",
    "#lslide .ldec .dtx{flex:1;min-width:0;overflow-wrap:anywhere}#lslide .ldec .dk::before{content:attr(data-l)}",
    "#lslide .ldec .dtag{display:inline-block;margin-left:.6em;padding:0 .6em;border-radius:99px;background:var(--ix-tag,#e2e4d2);color:var(--ix-acc,#3f4a0b);font-size:max(14px,.8em);font-weight:600;white-space:nowrap;vertical-align:.08em}",
    "#lslide .ldec .darr{flex:none;display:grid;place-items:center;width:1.9em;height:1.9em;box-sizing:border-box;margin-left:auto;border-radius:50%;border:1px solid var(--ix-line,rgba(0,0,0,.12));background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b);transition:background-color .2s ease,color .2s ease}",
    "#lslide .ldec .darr svg{width:1.03em;height:1.03em}#lslide .ldec .dop:hover .darr,#lslide .ldec .dop:focus-visible .darr{background:var(--ix-acc,#3f4a0b);border-color:var(--ix-acc,#3f4a0b);color:var(--ix-ico,#fbfaf7)}",
    "@container ldec (min-width:30em){#lslide .ldec.n2 .dls{grid-template-columns:repeat(2,minmax(0,1fr))}}",
    "@container ldec (min-width:38em){#lslide .ldec.n3 .dls{grid-template-columns:repeat(3,minmax(0,1fr))}}",
    "@container ldec (min-width:48em){#lslide .ldec.n4 .dls{grid-template-columns:repeat(4,minmax(0,1fr))}}",
    "@container ldec (min-width:30em){#lslide .ldec.n2 .dq{font-size:1.42em}#lslide .ldec.n2 .dsub{font-size:max(14px,.76em)}#lslide .ldec.n2 .dop{flex-direction:column;align-items:flex-start;gap:.8em;min-height:8.3em;padding:1.1em}#lslide .ldec.n2 .darr{margin:auto 0 0}}",
    "@container ldec (min-width:38em){#lslide .ldec.n3 .dq{font-size:1.42em}#lslide .ldec.n3 .dsub{font-size:max(14px,.76em)}#lslide .ldec.n3 .dop{flex-direction:column;align-items:flex-start;gap:.8em;min-height:8.3em;padding:1.1em}#lslide .ldec.n3 .darr{margin:auto 0 0}}",
    "@container ldec (min-width:48em){#lslide .ldec.n4 .dq{font-size:1.42em}#lslide .ldec.n4 .dsub{font-size:max(14px,.76em)}#lslide .ldec.n4 .dop{flex-direction:column;align-items:flex-start;gap:.8em;min-height:8.3em;padding:1.1em}#lslide .ldec.n4 .darr{margin:auto 0 0}}",
    "#lslide .ldec .dls li{align-items:stretch}",
    "@media (max-width:640px){#lslide .ldec{font-size:14px}#lslide .ldec{height:auto}#lslide .ldin{padding:.5em .25em}#lslide .ldec .dop{min-height:44px}}",
    "@media (prefers-reduced-motion:reduce){#lslide .ldec .dop,#lslide .ldec .darr{transition:none}}",
    "body.a11y #lslide .ldec{font-size:18px;color:#000;container-type:normal;height:auto}body.a11y #lslide .ldin{padding:.75em}body.a11y #lslide .ldec .dls{grid-template-columns:none!important}body.a11y #lslide .ldec .dey,body.a11y #lslide .ldec .dq,body.a11y #lslide .ldec .dsub{color:#000}",
    "body.a11y #lslide .ldec .dop{flex-direction:row!important;align-items:center!important;min-height:0!important;background:#fff;color:#000;border:2px solid #000;padding:.96em 1.1em!important}body.a11y #lslide .ldec .dop:hover{background:#f3f4f6}body.a11y #lslide .ldec .dop:focus-visible{outline:3px solid #000;outline-offset:3px}",
    "body.a11y #lslide .ldec .dop.cur{box-shadow:inset 0 0 0 2px #000;background:#fff}body.a11y #lslide .ldec .dk{background:#000;color:#fff}body.a11y #lslide .ldec .darr{display:none}body.a11y #lslide .ldec .dtag{background:#fff;color:#000;border:1px solid #000}",
    "body.a11y #lslide .lquiz.dk,body.a11y #lslide .lquiz.dk .qprompt,body.a11y #lslide .lquiz.dk .qkicker,body.a11y #lslide .lquiz.dk .qhint,body.a11y #lslide .lquiz.dk .qmsg{color:#000}body.a11y #lslide .lquiz.dk .qopt{background:#fff;border-color:#000;color:#000}body.a11y #lslide .lquiz.dk .qopt:hover{background:#f3f4f6;border-color:#000}body.a11y #lslide .lquiz.dk .qopt.sel{border-color:#000;background:#f3f4f6;box-shadow:inset 0 0 0 1px #000}body.a11y #lslide .lquiz.dk .qopt.ok{border-color:#166534;background:#f0fdf4}body.a11y #lslide .lquiz.dk .qopt.ko{border-color:#9a3412;background:#fff7ed}body.a11y #lslide .lquiz.dk .qopt.ok .tag{color:#166534}body.a11y #lslide .lquiz.dk .qopt.ko .tag{color:#9a3412}",
    "#lslide .lstp{container:lstp / inline-size;font-size:max(14px,calc(16 * var(--k)));min-height:100%;color:var(--ix-text,#1d1d1b)}#lslide .lsin{box-sizing:border-box;padding:calc(8.8 * var(--k))}",
    "#lslide .lstp .sey{margin:0 0 calc(8 * var(--k));font-family:var(--f-body);font-weight:700;font-size:max(14px,calc(11 * var(--k)));line-height:1.4;letter-spacing:calc(1.6 * var(--k));text-transform:uppercase;color:var(--ix-acc,#3f4a0b)}",
    "#lslide .lstp .sti{margin:0 0 calc(6 * var(--k));font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:max(14px,calc(26 * var(--k)));line-height:1.12;color:var(--ix-text,#1d1d1b);overflow-wrap:break-word}",
    "#lslide .lstp .ssub{margin:0 0 calc(14 * var(--k));font-size:max(14px,calc(14.5 * var(--k)));line-height:1.4;color:var(--ix-muted,#6b6a64)}",
    "#lslide .lstp .sgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:calc(10 * var(--k))}",
    "#lslide .lstp .stc{all:unset;box-sizing:border-box;min-width:0;display:flex;flex-direction:column;gap:calc(8 * var(--k));padding:calc(14 * var(--k)) calc(16 * var(--k)) calc(14 * var(--k));border-radius:calc(16 * var(--k));border:1px solid transparent;background:var(--ix-card,#e7e6e1);color:var(--ix-text,#1d1d1b);font-family:var(--f-body);text-align:left;cursor:pointer;transition:background-color .2s ease,border-color .2s ease}",
    "#lslide .lstp .stc:hover{background:var(--ix-card-h,#dedcd6)}#lslide .lstp .stc:focus-visible{outline:2px solid var(--ix-acc,#3f4a0b);outline-offset:2px}",
    "#lslide .lstp .stc{border-color:var(--ix-bd,transparent)}",
    "#lslide .lstp .stc[aria-expanded=true]{background:var(--ix-ico,#fbfaf7);border-color:var(--ix-acc,#3f4a0b)}",
    "#lslide .lstp .stop{display:flex;justify-content:space-between;align-items:center;gap:calc(6 * var(--k));font-size:max(14px,calc(11.5 * var(--k)));line-height:1.4;font-weight:700;letter-spacing:calc(0.5 * var(--k));color:var(--ix-acc,#3f4a0b)}",
    "#lslide .lstp .sok{display:inline-flex;align-items:center;gap:calc(4 * var(--k));font-weight:400;letter-spacing:0;color:var(--ix-muted,#6b6a64)}#lslide .lstp .sok[hidden]{display:none}#lslide .lstp .sok svg{width:calc(13 * var(--k));height:calc(13 * var(--k))}",
    "#lslide .lstp .shd{display:flex;flex-direction:row;align-items:center;gap:calc(12 * var(--k));margin-top:calc(2 * var(--k))}",
    "#lslide .lstp .sic{flex:none;display:flex;align-items:center;justify-content:center;width:calc(34 * var(--k));height:calc(34 * var(--k));border-radius:50%;background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b)}#lslide .lstp .sic svg{width:calc(17 * var(--k));height:calc(17 * var(--k))}",
    "#lslide .lstp .stc[aria-expanded=true] .sic{background:var(--ix-card,#e7e6e1)}",
    "#lslide .lstp .stt{min-width:0;font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:max(14px,calc(19 * var(--k)));line-height:1.15;overflow-wrap:anywhere}",
    "#lslide .lstp .stb{display:block;font-size:max(14px,calc(14 * var(--k)));line-height:1.45;overflow-wrap:anywhere}#lslide .lstp .stb .rtp{display:block}",
    "#lslide .lstp .sact{margin-top:auto;padding-top:calc(8 * var(--k));display:flex;justify-content:space-between;align-items:center;gap:calc(8 * var(--k));font-size:max(14px,calc(13 * var(--k)));font-weight:700;color:var(--ix-acc,#3f4a0b)}",
    "#lslide .lstp .sarr{flex:none;display:grid;place-items:center;box-sizing:border-box;width:calc(28 * var(--k));height:calc(28 * var(--k));border-radius:50%;border:1px solid var(--ix-line,rgba(0,0,0,.12));background:var(--ix-ico,#fbfaf7);color:var(--ix-acc,#3f4a0b);transition:transform .2s ease,background-color .2s ease}#lslide .lstp .sarr svg{width:calc(13 * var(--k));height:calc(13 * var(--k))}",
    "#lslide .lstp .stc[aria-expanded=true] .sarr{background:var(--ix-acc,#3f4a0b);border-color:var(--ix-acc,#3f4a0b);color:var(--ix-ico,#fbfaf7);transform:rotate(90deg)}",
    "#lslide .lstp .sdet{grid-column:1/-1;position:relative;box-sizing:border-box;min-width:0;padding:calc(14 * var(--k)) calc(18 * var(--k));border:1px solid var(--ix-line,rgba(0,0,0,.12));border-left:calc(3 * var(--k)) solid var(--ix-acc,#3f4a0b);border-radius:calc(12 * var(--k));background:var(--ix-ico,#fbfaf7)}#lslide .lstp .sdet[hidden]{display:none}",
    "#lslide .lstp .sdh{margin:0 0 calc(6 * var(--k));padding-right:calc(36 * var(--k));font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:max(14px,calc(18 * var(--k)));line-height:1.25;color:var(--ix-text,#1d1d1b);overflow-wrap:anywhere}#lslide .lstp .sdh:focus{outline:none}",
    "#lslide .lstp .sld{margin:0 0 calc(8 * var(--k));font-size:max(14px,calc(14.5 * var(--k)));line-height:1.45;color:var(--ix-muted,#6b6a64)}",
    "#lslide .lstp .sex{margin:0;font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:max(14px,calc(18 * var(--k)));line-height:1.35;color:var(--ix-text,#1d1d1b);overflow-wrap:anywhere}#lslide .lstp .sex .rtp{margin:0}#lslide .lstp .sex .rtl{margin:0;padding-left:1.2em}",
    "#lslide .lstp .sx{all:unset;position:absolute;right:calc(14 * var(--k));top:calc(14 * var(--k));box-sizing:border-box;display:grid;place-items:center;width:calc(28 * var(--k));height:calc(28 * var(--k));min-width:24px;min-height:24px;border-radius:50%;border:1px solid var(--ix-line,rgba(0,0,0,.12));background:var(--ix-ico,#fbfaf7);color:var(--ix-muted,#6b6a64);cursor:pointer}#lslide .lstp .sx svg{width:calc(12 * var(--k));height:calc(12 * var(--k))}#lslide .lstp .sx:hover{background:var(--ix-card,#e7e6e1)}#lslide .lstp .sx:focus-visible{outline:2px solid var(--ix-acc,#3f4a0b);outline-offset:2px}",
    "#lslide .lstp .sft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:calc(2 * var(--k)) calc(16 * var(--k));margin-top:calc(14 * var(--k));font-size:max(14px,calc(12.5 * var(--k)));line-height:1.4;color:var(--ix-muted,#6b6a64)}#lslide .lstp .scnt{display:inline-flex;align-items:center;gap:calc(6 * var(--k))}#lslide .lstp .scnt svg{width:calc(14 * var(--k));height:calc(14 * var(--k))}#lslide .lstp .sleft[hidden]{display:none}",
    "@container lstp (min-width:23em){#lslide .lstp .sgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(14 * var(--k))}#lslide .lstp .stc{gap:calc(10 * var(--k));padding:calc(18 * var(--k)) calc(18 * var(--k)) calc(14 * var(--k))}#lslide .lstp .sic{display:none}#lslide .lstp .shd{flex-direction:column;align-items:flex-start;gap:calc(10 * var(--k))}#lslide .lstp .sdet{padding:calc(14 * var(--k)) calc(18 * var(--k))}}",
    "@container lstp (min-width:35em){#lslide .lstp.w3 .sgrid{grid-template-columns:repeat(3,minmax(0,1fr))}#lslide .lstp.w4 .sgrid{grid-template-columns:repeat(4,minmax(0,1fr))}#lslide .lstp .sti{font-size:max(14px,calc(32 * var(--k)))}#lslide .lstp .ssub{margin-bottom:calc(20 * var(--k))}#lslide .lstp .stc{min-height:calc(210 * var(--k))}#lslide .lstp .sic{display:flex;width:calc(42 * var(--k));height:calc(42 * var(--k))}#lslide .lstp .sic svg{width:calc(20 * var(--k));height:calc(20 * var(--k))}#lslide .lstp .stt{font-size:max(14px,calc(22 * var(--k)))}#lslide .lstp .sdet{padding:calc(18 * var(--k)) calc(22 * var(--k))}#lslide .lstp .sdh{font-size:max(14px,calc(21 * var(--k)))}#lslide .lstp .sex{font-size:max(14px,calc(22 * var(--k)))}}",
    "@container lstp (min-width:35em){#lslide .lstp.op .stc{min-height:calc(185 * var(--k))}#lslide .lstp.op .ssub{margin-bottom:calc(14 * var(--k))}#lslide .lstp.op .sdet{padding:calc(12 * var(--k)) calc(22 * var(--k))}#lslide .lstp.op .stc{gap:calc(8 * var(--k));padding-top:calc(14 * var(--k))}#lslide .lstp.op .shd{gap:calc(8 * var(--k))}#lslide .lstp.op .sic{width:calc(36 * var(--k));height:calc(36 * var(--k))}#lslide .lstp.op .sic svg{width:calc(18 * var(--k));height:calc(18 * var(--k))}#lslide .lstp.op .sdh{font-size:max(14px,calc(19 * var(--k)))}#lslide .lstp.op .sex{font-size:max(14px,calc(20 * var(--k)))}#lslide .lstp.op .sft{margin-top:calc(10 * var(--k))}}",
    "@container lstp (min-width:23em) and (max-width:34.99em){#lslide .lstp.op .stc:not([aria-expanded=true]) .stb{display:none}#lslide .lstp.op .stc{gap:calc(6 * var(--k));padding-top:calc(12 * var(--k));padding-bottom:calc(12 * var(--k))}#lslide .lstp.op .shd{gap:calc(6 * var(--k))}#lslide .lstp.op .sact{padding-top:calc(4 * var(--k))}#lslide .lstp.op .ssub{margin-bottom:calc(10 * var(--k))}#lslide .lstp.op .sft{margin-top:calc(10 * var(--k))}}",
    "#lslide .lstp{--ks:var(--k)}body:not(.a11y) #lslide .lstp>.lsin{--k:calc(var(--ks) * var(--st-fit,1))}",
    "body:not(.a11y) #lslide .lstp.cp .lsin{padding-top:calc(4 * var(--k));padding-bottom:calc(4 * var(--k))}body:not(.a11y) #lslide .lstp.cp .ssub{margin-bottom:calc(10 * var(--k))}body:not(.a11y) #lslide .lstp.cp .sgrid{gap:calc(10 * var(--k))}body:not(.a11y) #lslide .lstp.cp .stc{min-height:0;gap:calc(6 * var(--k));padding-top:calc(10 * var(--k));padding-bottom:calc(10 * var(--k))}body:not(.a11y) #lslide .lstp.cp .shd{gap:calc(6 * var(--k));margin-top:0}body:not(.a11y) #lslide .lstp.cp .sic{width:calc(32 * var(--k));height:calc(32 * var(--k))}body:not(.a11y) #lslide .lstp.cp .sact{padding-top:calc(2 * var(--k))}body:not(.a11y) #lslide .lstp.cp .stb{line-height:1.35}body:not(.a11y) #lslide .lstp.cp .sdet{padding-top:calc(10 * var(--k));padding-bottom:calc(10 * var(--k))}body:not(.a11y) #lslide .lstp.cp .sdh{margin-bottom:calc(3 * var(--k))}body:not(.a11y) #lslide .lstp.cp .sld{margin-bottom:calc(5 * var(--k))}body:not(.a11y) #lslide .lstp.cp .sx{top:calc(10 * var(--k))}body:not(.a11y) #lslide .lstp.cp .sft{margin-top:calc(8 * var(--k))}",
    "body:not(.a11y) #lslide .lstp.cp2 .sic{display:none}",
    "#lslide .lc{scrollbar-width:thin}#lslide .lc.justa{overflow:hidden}",
    "@media (max-width:640px){#lslide .lstp{--k:1px;container-type:normal;min-height:0}#lslide .lstp .stc{min-height:44px}}",
    "@media (prefers-reduced-motion:reduce){#lslide .lstp .stc,#lslide .lstp .sarr{transition:none}}",
    "body.a11y #lslide .lstp{--k:1.15px;container-type:normal;color:#000}body.a11y #lslide .lstp .sey,body.a11y #lslide .lstp .sti,body.a11y #lslide .lstp .ssub,body.a11y #lslide .lstp .sft,body.a11y #lslide .lstp .stop,body.a11y #lslide .lstp .sok,body.a11y #lslide .lstp .sact{color:#000}",
    "body.a11y #lslide .lstp .stc{background:#fff;color:#000;border:2px solid #000}body.a11y #lslide .lstp .stc:hover{background:#f3f4f6}body.a11y #lslide .lstp .stc:focus-visible{outline:3px solid #000;outline-offset:3px}body.a11y #lslide .lstp .stc[aria-expanded=true]{box-shadow:inset 0 0 0 2px #000}",
    "body.a11y #lslide .lstp .sic,body.a11y #lslide .lstp .stc[aria-expanded=true] .sic{background:#000;color:#fff}body.a11y #lslide .lstp .sarr{background:#fff;color:#000;border-color:#000}body.a11y #lslide .lstp .stc[aria-expanded=true] .sarr{background:#000;color:#fff}",
    "body.a11y #lslide .lstp .sdet{background:#fff;color:#000;border:2px solid #000;border-left-width:6px}body.a11y #lslide .lstp .sdh,body.a11y #lslide .lstp .sld,body.a11y #lslide .lstp .sex{color:#000}body.a11y #lslide .lstp .sx{background:#fff;color:#000;border:2px solid #000}",
    "#lslide .lquiz .qfb{font-size:max(14px,calc(14 * var(--k)))}",
    "@property --k{syntax:'<length>';inherits:true;initial-value:1px}",
    "#lslide .lc.k-hotspots{overflow:visible}",
    "#lslide .hsw{width:100%;height:100%;container-type:size;display:flex;align-items:center;justify-content:center}",
    "#lslide .hsbox{position:relative;aspect-ratio:var(--ar);width:min(100cqw,calc(100cqh * var(--ar)))}",
    "#lslide .hsimg{display:block;width:100%;height:100%;border-radius:calc(var(--r) * var(--k))}",
    "#lslide .hspin{--s:clamp(30px,5cqw,46px);position:absolute;box-sizing:border-box;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);padding:0;border-radius:50%;border:3px solid #fff;background:var(--pc);color:var(--pf);display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4);font:700 max(14px,calc(var(--s) * .4))/1 var(--f-body);transition:transform .15s}",
    "#lslide .hspin:hover,#lslide .hspin[aria-expanded=true]{transform:scale(1.12)}",
    "#lslide .hspin:focus-visible{outline:3px solid #141414;outline-offset:3px;box-shadow:0 0 0 6px #fff}",
    "#lslide .hspin svg{width:55%;height:55%}",
    "#lslide .hsnum{position:absolute;left:-7px;bottom:-7px;min-width:18px;height:18px;padding:0 3px;box-sizing:border-box;border-radius:9px;background:#fff;color:#141414;font:800 14px/18px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 1.5px #141414}",
    "#lslide .hspin.seen::after{content:'\\2713';position:absolute;right:-7px;top:-7px;width:18px;height:18px;border-radius:50%;background:#fff;color:#14532d;font:800 14px/18px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #14532d}",
    ".hsbub{position:absolute;z-index:30;box-sizing:border-box;border-radius:12px;background:#1f2328;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35);font-family:var(--f-body);font-size:15px;line-height:1.5;outline:none}",
    ".hsbub::after{content:'';position:absolute;left:var(--ax,50%);bottom:-9px;margin-left:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#1f2328}",
    ".hsbub.below::after{bottom:auto;top:-9px;border-top:0;border-bottom:9px solid #1f2328}",
    ".hsbub .hsin{max-height:min(320px,60vh);overflow:auto;padding:16px 50px 16px 18px}",
    ".hsbub .hst{margin:0 0 6px;font-size:16px;font-weight:700;line-height:1.3;outline:none}",
    ".hsbub p{margin:0;white-space:pre-line;overflow-wrap:anywhere}",
    ".rt{white-space:normal}.rt .rtp{margin:0;white-space:pre-line}.rt .rtl{margin:0;padding-left:1.35em;white-space:pre-line}.rt .rtli{margin:0}",
    ".rt>.rtp+.rtl,.rt>.rtl+.rtp,.rt>.rtl+.rtl{margin-top:.6em}.rt span.rtp,.rt span.rtl,.rt span.rtli{display:block}.rt span.rtl{padding-left:1.35em}.rt span.rtli{position:relative}.rt span.rtul>.rtli::before{content:'\\2022';position:absolute;left:-1em}",
    ".rt .rtli.rtla>a{display:inline-block;min-height:24px;line-height:24px}",
    ".rt span.rtol{counter-reset:rtn}.rt span.rtol>.rtli{counter-increment:rtn}.rt span.rtol>.rtli::before{content:counter(rtn) '.';position:absolute;left:-1.35em}",
    ".rt-b{font-weight:700}.rt-i{font-style:italic}.rt-u{text-decoration:underline;text-underline-offset:.16em}",
    ".rta{color:var(--rt-p,inherit);text-decoration:underline;text-underline-offset:.18em}.rta:focus-visible{outline:2px solid currentColor;outline-offset:2px}",
    ".rtc-primary{color:var(--rt-p,inherit)}.rtc-secondary{color:var(--rt-s,inherit)}.rtc-text{color:var(--c-text,var(--t-text,inherit))}.rtc-black{color:#000}.rtc-white{color:#fff}",
    "#lslide .lc .rts{font-size:max(14px,calc(var(--fs) * var(--k) * var(--rt-fit,1)))}",
    ".hsbub .rts,.igdlg .rts,#qpanel .rts{font-size:max(14px,calc(var(--fs) * 1px))}",
    "body.a11y #lslide .lc .rts{font-size:max(14px,1em,calc(var(--fs) * var(--k)))}body.a11y .hsbub .rts,body.a11y .igdlg .rts,body.a11y #qpanel .rts{font-size:max(14px,1em,calc(var(--fs) * 1px))}",
    "body.a11y .rtc-primary,body.a11y .rtc-secondary,body.a11y .rtc-text,body.a11y .rtc-black,body.a11y .rta{color:inherit}body.a11y .rtc-white{color:inherit}",
    ".hsbub img{display:block;max-width:100%;max-height:180px;margin-top:10px;border-radius:8px}",
    ".hsx{position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:22px;line-height:1;cursor:pointer}",
    ".hsx:hover{background:rgba(255,255,255,.28)}.hsx:focus-visible{outline:3px solid #fff;outline-offset:2px}",
    ".hsbub.fixed{position:fixed;z-index:90}",
    ".hsbub.sheet{position:fixed;left:0;right:0;bottom:0;top:auto!important;width:auto!important;border-radius:16px 16px 0 0;z-index:90}.hsbub.sheet::after{display:none}",
    ".hsbub .hsin>:not(.hst)+*{margin-top:10px}.hsbub .hsp{margin:0}.hsbub .hsin{max-height:min(560px,calc(100vh - 48px))}.hsbub.rich .hsin{padding-right:18px}.hsbub.rich .hst{padding-right:34px}",
    ".hsbub .hsin:focus-visible{outline:3px solid #fff;outline-offset:-3px}",
    ".hsbub.rich img{max-height:260px}.hsbub .hsi{display:block;max-width:100%;border-radius:8px}",
    ".hsbub .hsv,#lslide .lc .hslst .hsv{position:relative;width:100%;max-width:640px;height:auto;aspect-ratio:16/9;border-radius:8px;overflow:hidden}",
    ".hsbub .hsv .open{top:auto;bottom:6px}.hsbub .vtr{margin:10px 0 0;max-width:none}.hsbub .vtr>summary{min-height:24px}",
    ".hslp{margin:0}.hsl{display:inline-block;min-height:24px;line-height:24px;font-weight:600;text-decoration:underline;text-underline-offset:.18em;overflow-wrap:anywhere}.hsbub .hsl{color:#fff}.hsbub .hsl:focus-visible{outline:3px solid #fff;outline-offset:2px}",
    ".hsbub.sheet .hsin{max-height:85vh}.hsbub.sheet .hsv,.hsbub.sheet .hsi{max-width:min(640px,100%)}",
    ".hsbub.side::after{display:none}",
    ".hsbub.full{top:0!important;bottom:0;border-radius:0;display:flex;flex-direction:column}.hsbub.full .hsin{flex:1;min-height:0;max-height:none}",
    ".hslst{display:none}body.a11y #lslide .hslst{display:block;list-style:none;margin:14px 0 0;padding:0;font-family:var(--f-body);font-size:16px;line-height:1.5}",
    ".hsli{margin:0 0 12px;padding:12px 16px;border-radius:12px;border:1px solid var(--ix-line,rgba(0,0,0,.12));background:var(--t-bg,#fff);color:var(--t-text,#141414)}.hslc>*{margin-top:8px}.hsle{display:block;height:1px}",
    ".hslst .hsp{white-space:pre-line;overflow-wrap:anywhere}",
    ".hslt{margin:0;font-size:17px;font-weight:700;line-height:1.3}.hslst .hsp{margin:0}.hslst .hsi{display:block;max-width:100%;max-height:320px;border-radius:8px}.hslst .hsl{color:inherit}.hslst .hsl:focus-visible{outline:2px solid currentColor;outline-offset:2px}.hslst .vtr{margin:8px 0 0}",
    "body.a11y .hsli{border:2px solid #000;background:#fff;color:#000}",
    "@media (max-width:640px){#lslide.fpre:not(.fil){background-image:none!important}}body.a11y #lslide.fpre{background-image:none!important}",
    "#lslide.fil,#vpage .vsl.fil{background-size:cover;background-position:50% 50%;background-repeat:no-repeat}#lslide .filz{position:absolute;inset:0}",
    "@media (min-width:641px){body:not(.a11y) #vpage .vsl.fil{display:block;position:relative;aspect-ratio:var(--vasp,16/9);padding:0;overflow:hidden}body:not(.a11y) #vpage .vsl.fil .filz{position:absolute;inset:0}",
    "body:not(.a11y) #vpage .vsl.fil .filz .lc,body:not(.a11y) #vpage .vsl.fil .filz .lc.k-text{position:absolute!important;left:var(--cx)!important;top:var(--cy)!important;width:var(--cw)!important;height:var(--ch)!important;min-height:0!important;margin:0!important;overflow:auto!important}}",
    "@media (max-width:640px){body:not(.a11y) #lslide.fil,body:not(.a11y) #vpage .vsl.fil{position:relative;height:var(--fil-h,auto)!important;background-color:#fff}",
    "body:not(.a11y) #lslide.filc,body:not(.a11y) #vpage .vsl.filc{display:block;height:var(--fil-h,auto)!important;min-height:0;background-size:cover;background-position:var(--fil-bp,50% 50%);padding:0;overflow:hidden}",
    "body:not(.a11y) #lslide.filc .filz,body:not(.a11y) #vpage .vsl.filc .filz{position:relative;inset:auto;padding:24px 6%}",
    "body:not(.a11y) #lslide.fild,body:not(.a11y) #vpage .vsl.fild{display:block;padding:0;background-size:var(--fil-bs,cover);background-position:var(--fil-bp,50% 50%)}",
    "body:not(.a11y) #lslide.fild .filz,body:not(.a11y) #vpage .vsl.fild .filz{position:absolute;inset:auto;left:var(--fil-x,0);top:var(--fil-y,0);width:var(--fil-w,100%);height:var(--fil-hh,100%);overflow:auto;overscroll-behavior:contain;border-radius:6px}",
    "body:not(.a11y) #lslide.fild .filz:focus-visible,body:not(.a11y) #vpage .vsl.fild .filz:focus-visible{outline:3px solid #141414;outline-offset:2px;box-shadow:0 0 0 5px #fff}",
    "body:not(.a11y) #lslide.fil .filz .lc,body:not(.a11y) #vpage .vsl.fil .filz .lc{--k:.86px;margin:6px 4px;height:auto!important}",
    "body:not(.a11y) #lslide.fil .filz .lpad,body:not(.a11y) #vpage .vsl.fil .filz .lpad{padding:10px 8px}",
    "body:not(.a11y) #lslide.fil .filz .lbo,body:not(.a11y) #vpage .vsl.fil .filz .lbo{font-size:max(16px,calc(19 * var(--k)))}body:not(.a11y) #lslide.fil .filz .lc .rts,body:not(.a11y) #vpage .vsl.fil .filz .lc .rts{font-size:max(16px,calc(var(--fs) * var(--k)))}",
    "body:not(.a11y) #lslide.fil .filz .lti,body:not(.a11y) #vpage .vsl.fil .filz .lti{font-size:clamp(18px,calc(30 * var(--k)),26px)}body:not(.a11y) #lslide.fil .filz .lband .lti,body:not(.a11y) #vpage .vsl.fil .filz .lband .lti{font-size:max(17px,calc(21 * var(--k)))}}",
    "body.a11y #lslide .filz,body.a11y #vpage .vsl .filz{display:contents}body.a11y #vpage .vsl.fil{background-image:none!important}",
    "body:not(.a11y) #vpage .vsl.fil .filz .lc[data-filr]:focus-visible{outline:3px solid #141414;outline-offset:-3px;box-shadow:inset 0 0 0 5px #fff}",
    "@media (forced-colors:active){#lslide.fil,#vpage .vsl.fil{background-image:none!important}}",
    "#lslide .lbx{position:relative;padding:calc(16 * var(--k));background:var(--bx-f,transparent);color:inherit}",
    "#lslide .hasbx>.ley{color:var(--c-ey,var(--c-accent))}#lslide .lbx .lti:last-child,#lslide .lbx .lbo:last-child{margin-bottom:0}",
    "#lslide .bx-box{border:calc(1.5 * var(--k)) solid var(--bx-l,currentColor);border-radius:calc(2 * var(--k))}",
    "#lslide .bx-round{border-radius:calc(16 * var(--k) * var(--rf,1));box-shadow:0 calc(3 * var(--k)) calc(12 * var(--k)) rgba(0,0,0,.10)}",
    "#lslide .bx-note{clip-path:polygon(0 0,100% 0,100% calc(100% - 14 * var(--k)),calc(100% - 14 * var(--k)) 100%,0 100%)}",
    "#lslide .bx-note::after{content:\"\";position:absolute;right:0;bottom:0;width:calc(14 * var(--k));height:calc(14 * var(--k));background:linear-gradient(135deg,var(--bx-l,rgba(0,0,0,.2)) 50%,transparent 50%);forced-color-adjust:none}",
    "#lslide .bx-line{background:transparent;padding:calc(4 * var(--k)) 0 calc(4 * var(--k)) calc(18 * var(--k));border-left:calc(4 * var(--k)) solid var(--bx-l,currentColor)}",
    "#lslide .bx-label{padding:0;border-radius:calc(2 * var(--k))}#lslide .lband{background:var(--bx-b);color:var(--bx-ob);padding:calc(9 * var(--k)) calc(14 * var(--k));border-radius:calc(2 * var(--k)) calc(2 * var(--k)) 0 0}",
    "#lslide .lband .lti{margin:0;color:var(--bx-ob)}#lslide .s-s .lband .lti{font-size:max(14px,calc(16 * var(--k)))}#lslide .s-m .lband .lti{font-size:max(14px,calc(21 * var(--k)))}#lslide .s-l .lband .lti{font-size:max(14px,calc(28 * var(--k)))}",
    "#lslide .lbxb{padding:calc(16 * var(--k))}",
    "#lslide .bx-bubble{border-radius:calc(16 * var(--k) * var(--rf,1));margin-bottom:calc(14 * var(--k))}#lslide .bx-bubble::after{content:\"\";position:absolute;left:calc(24 * var(--k));bottom:calc(-14 * var(--k));border-left:calc(18 * var(--k)) solid var(--bx-f);border-bottom:calc(14 * var(--k)) solid transparent}",
    "body.a11y #lslide .lbx{background:#fff;color:#000;box-shadow:none;clip-path:none}body.a11y #lslide .bx-line{border-left-color:#000}body.a11y #lslide .bx-box{border-color:#000}body.a11y #lslide .lband{background:#000;color:#fff}body.a11y #lslide .lband .lti{color:#fff}body.a11y #lslide .bx-bubble::after,body.a11y #lslide .bx-note::after{display:none}body.a11y #lslide .hasbx>.ley{color:#000}",
    "@media (forced-colors:active){#lslide .lbx{border:2px solid CanvasText;clip-path:none}#lslide .bx-line{border-width:0 0 0 4px}#lslide .lband{border-bottom:2px solid CanvasText}#lslide .bx-bubble::after,#lslide .bx-note::after{display:none}}",
    "@keyframes igIn{from{opacity:0;transform:translateY(calc(12 * var(--k)))}to{opacity:1;transform:none}}",
    "@keyframes igPop{from{opacity:0;transform:scale(.8) rotate(-8deg)}to{opacity:1;transform:none}}",
    "@keyframes igDrop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}",
    "@keyframes igFade{from{opacity:0}to{opacity:1}}",
    "@keyframes igZoom{from{opacity:0;transform:scale(.78)}to{opacity:1;transform:none}}",
    "@keyframes igSlideX{from{opacity:0;transform:translateX(calc(-28 * var(--k)))}to{opacity:1;transform:none}}",
    "#lslide .ig.anim .igl li,#lslide .ig.anim .igseg{animation-duration:var(--dur,.5s);animation-delay:calc(var(--d,0) * var(--st,.35s));animation-fill-mode:both;animation-timing-function:cubic-bezier(.2,.7,.3,1)}",
    "#lslide .t-puzzle.an-slide .igl{overflow:clip}",
    "#lslide .ig.an-slide .igl li{animation-name:igIn}#lslide .ig.an-fade .igl li{animation-name:igFade}#lslide .ig.an-zoom .igl li{animation-name:igZoom}#lslide .ig.an-appear .igl li{animation-name:igFade;animation-duration:.01s}",
    "#lslide .ig.anim .igseg{animation-name:igPop;transform-box:view-box;transform-origin:0 0}#lslide .ig.an-fade .igseg{animation-name:igFade}#lslide .ig.an-appear .igseg{animation-name:igFade;animation-duration:.01s}#lslide .ig.anim.t-pyramid .igseg{animation-name:igDrop;transform-origin:50% 0}#lslide .ig.an-fade.t-pyramid .igseg{animation-name:igFade}#lslide .ig.an-appear.t-pyramid .igseg{animation-name:igFade}",
    "#lslide .ig.anim .igtx{animation:igFade var(--dur,.5s) ease both;animation-delay:calc(var(--tb,0s) + var(--d,0) * var(--st2,.17s))}#lslide .ig.an-appear .igtx{animation-duration:.01s}",
    "@media (prefers-reduced-motion:reduce){#lslide .ig.anim .igl li,#lslide .ig.anim .igseg,#lslide .ig.anim .igtx{animation:none}}",
    "@media (max-width:640px){#lslide .lc.k-hotspots{height:auto!important}#lslide .hsw{height:auto;container-type:inline-size}#lslide .hsbox{width:100%}#lslide .lc.k-infographic{height:auto!important}}",
    "body.a11y #lslide .hsw{height:auto;container-type:inline-size}body.a11y #lslide .hsbox{width:100%}body.a11y #lslide .igshape{display:none}",
    IG_V11_CSS.join(""),
    ".vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    "@media (max-width:640px){#lslide{width:100%!important;height:auto!important;border-radius:6px}#stage.lay{align-items:flex-start}#lslide .lc{--k:.8px;position:relative;left:auto!important;top:auto!important;width:auto!important;height:auto!important;margin:10px;overflow:visible}#lslide .lc.k-image{height:220px!important}#lslide .lc.k-video{aspect-ratio:16/9;height:auto!important}#lslide .lc.k-card{min-height:220px}#lslide .lit .limg{height:200px}#lslide .lit.left{flex-direction:column}#lslide .lit.left .limg{width:100%;height:200px}#lslide .lcard{min-height:220px}#lslide .lpad{min-height:0}#lslide .lcard-in{transform:none!important}#lslide .face{position:relative;inset:auto;min-height:220px;transform:none!important}#lslide .lcard[aria-pressed=false] .face.back,#lslide .lcard[aria-pressed=true] .face.front{display:none}}",
    "body.a11y #lslide{width:100%!important;max-width:900px;height:auto!important;background:#fff!important;color:#000}#stage.lay{align-items:flex-start}",
    "body.a11y #lslide .lc{--k:1.15px;position:relative;left:auto!important;top:auto!important;width:auto!important;height:auto!important;margin:14px;overflow:visible;border:2px solid #000;background:#fff!important;color:#000!important}",
    "body.a11y #lslide .lc.k-image{height:300px!important}body.a11y #lslide .lc.k-video{aspect-ratio:16/9;height:auto!important}body.a11y #lslide .lcard{min-height:240px}body.a11y #lslide .lpad{min-height:0}",
    ".limg.fp{object-position:var(--ofp,50% 50%)}.limg.fz{transform:scale(var(--oz,1));transform-origin:var(--ofp,50% 50%)}.lc.zm{overflow:hidden!important}",
    "@media (max-width:640px){#lslide .lc.k-image.chr,body:not(.a11y) #vpage .vsl .lc.k-image.chr{height:230px!important}}",
    "@media (max-width:640px){body:not(.a11y) #vpage .vsl:has(>.vrow.chr2),body:not(.a11y) #stage:has(>#lslide.chr2){container:chrs / inline-size}body:not(.a11y) #vpage .vrow.chr2 .lti,body:not(.a11y) #lslide.chr2 .lti,body:not(.a11y) #vpage .vrow.chr2 .ley,body:not(.a11y) #lslide.chr2 .ley{hyphens:manual;-webkit-hyphens:manual;overflow-wrap:break-word}body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .lbo,body:not(.a11y) #lslide.chr2:not(.chrstack) .lbo{hyphens:manual;-webkit-hyphens:manual;overflow-wrap:anywhere}body:not(.a11y) #vpage .vrow.chr2.chrmeasure .lti,body:not(.a11y) #lslide.chr2.chrmeasure .lti,body:not(.a11y) #vpage .vrow.chr2.chrmeasure .ley,body:not(.a11y) #lslide.chr2.chrmeasure .ley,body:not(.a11y) #vpage .vrow.chr2.chrmeasure .lbo,body:not(.a11y) #lslide.chr2.chrmeasure .lbo{overflow-wrap:normal!important;word-break:normal!important}}",
    "@media (max-width:640px){@container chrs (min-width:304px){body:not(.a11y) #vpage .vrow.chr2:not(.chrstack),body:not(.a11y) #lslide.chr2:not(.chrstack){display:grid!important;grid-template-columns:minmax(180px,1fr) clamp(96px,30%,130px)!important;grid-template-areas:'ey ey' 'ti ti' 'bo ch'!important;column-gap:12px;align-items:end;padding:6px 8px}body:not(.a11y) #vpage .vrow.chr2.chrl:not(.chrstack),body:not(.a11y) #lslide.chr2.chrl:not(.chrstack){grid-template-columns:clamp(96px,30%,130px) minmax(180px,1fr)!important;grid-template-areas:'ey ey' 'ti ti' 'ch bo'!important}body:not(.a11y) #vpage .vrow.chr2:not(.chrstack)>.vcol,body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .lc.k-text,body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .lc.k-text>.lpad,body:not(.a11y) #lslide.chr2:not(.chrstack) .lc.k-text,body:not(.a11y) #lslide.chr2:not(.chrstack) .lc.k-text>.lpad{display:contents}body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .ley,body:not(.a11y) #lslide.chr2:not(.chrstack) .ley{grid-area:ey}body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .lti,body:not(.a11y) #lslide.chr2:not(.chrstack) .lti{grid-area:ti}body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .lbo,body:not(.a11y) #lslide.chr2:not(.chrstack) .lbo{grid-area:bo;align-self:center;min-width:0}body:not(.a11y) #vpage .vrow.chr2:not(.chrstack) .lc.k-image.chr,body:not(.a11y) #lslide.chr2:not(.chrstack) .lc.k-image.chr{grid-area:ch;width:auto!important;height:230px!important;margin:0!important}}}",
    "@media (max-width:640px){@container chrs (max-width:303.98px){#lslide .lc.k-image.chr,body:not(.a11y) #vpage .vsl .lc.k-image.chr{height:160px!important}}body:not(.a11y) #vpage .vrow.chr2.chrstack .lc.k-image.chr,body:not(.a11y) #lslide.chr2.chrstack .lc.k-image.chr{height:160px!important}}",
    "body.a11y #lslide .lcard-in{transform:none!important}body.a11y #lslide .face{position:relative;inset:auto;min-height:240px;transform:none!important}body.a11y #lslide .lcard[aria-pressed=false] .face.back,body.a11y #lslide .lcard[aria-pressed=true] .face.front{display:none}",
    "body.a11y #lslide .ley{color:#000}body.a11y #lslide .lbtn{background:#000;color:#fff;text-decoration:underline}",
    "body.a11y #lslide .face.front,body.a11y #lslide .face.back{background:#fff;color:#000}",
    "body.a11y #lslide .lit .limg{height:240px}body.a11y #lslide .lit.left{flex-direction:column}body.a11y #lslide .lit.left .limg{width:100%;height:240px}",
    "body.a11y,body.a11y #qpanel,body.a11y #textpanel{font-size:118%}body.a11y .qprompt{font-size:clamp(20px,6vw,26px);hyphens:auto;overflow-wrap:break-word}body.a11y .qopt{font-size:19px;border-color:#000}",
    "body.a11y a{text-decoration:underline}body.a11y button:focus-visible,body.a11y a:focus-visible{outline:4px solid #000;outline-offset:3px}",
    "body.a11y *{transition:none!important;animation:none!important}",
    ".qhead{display:flex;gap:24px;align-items:flex-start}.qhead .qtext{flex:1;min-width:0}",
    ".qpic{flex:0 0 38%;max-width:38%;margin:0 0 14px}",
    ".qimg,.rpic,.fbimg,.oimg,.fimg{display:block;max-width:100%;object-fit:cover}",
    ".qimg.contain,.rpic.contain,.fbimg.contain,.oimg.contain,.fimg.contain{object-fit:contain}",
    ".qimg{width:100%;height:auto;max-height:min(30vh,240px);border-radius:12px}",
    "fieldset.qopts.qgrid{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}",
    ".qopt.has-img{flex-direction:column;align-items:stretch;gap:8px;padding:10px}",
    ".qopt .oimg{width:100%;height:auto;aspect-ratio:4/3;border-radius:8px}",
    ".qopt .orow{display:flex;align-items:flex-start;gap:10px;min-width:0}.qopt .orow span{flex:1;min-width:0;overflow-wrap:anywhere}",
    ".qopt.has-img .tag{margin-left:0;padding-left:0;white-space:normal}",
    ".qfb .fbimg{width:100%;max-width:240px;height:auto;max-height:150px;margin-top:10px;border-radius:8px}",
    ".qfb.has-img{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:16px;align-items:start}.qfb.has-img .fbimg{grid-column:2;grid-row:1 / span 3;width:150px;max-height:112px;margin:0}.qfb.has-img b,.qfb.has-img span{grid-column:1}",
    "@media (max-width:640px){.qfb.has-img{grid-template-columns:1fr}.qfb.has-img .fbimg{grid-column:1;grid-row:auto;margin-top:8px}}",
    ".rpic{width:100%;max-width:560px;height:auto;max-height:min(34vh,315px);border-radius:12px;margin:0 0 14px}",
    "@media (max-width:640px){.qhead{flex-direction:column-reverse;gap:10px}.qpic{flex-basis:auto;max-width:100%;width:100%;margin:0}fieldset.qopts.qgrid{grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr))}}",
    "#lslide .face.has-img{justify-content:flex-start}#lslide .lc.k-card.has-img{overflow:hidden}",
    "#lslide .face.has-img:not(.ip-bg) .lti{font-size:max(14px,calc(22 * var(--k)))}#lslide .face.has-img:not(.ip-bg) .lbo{font-size:max(14px,calc(17 * var(--k)))}",
    "#lslide .face .ftxt{display:flex;flex-direction:column;justify-content:center;align-items:center;flex:1 1 auto;min-height:0;min-width:0;width:100%;overflow:hidden}",
    "#lslide .face .fimg{border-radius:calc(8 * var(--rf,1) * var(--k));min-height:0}",
    "#lslide .face.ip-top .fimg{width:100%;height:50%;flex:none;margin-bottom:calc(10 * var(--k))}",
    "#lslide .face.ip-left,#lslide .face.ip-right{flex-direction:row;align-items:stretch;gap:calc(10 * var(--k))}",
    "#lslide .face.ip-left .fimg,#lslide .face.ip-right .fimg{width:42%;height:100%;flex:none}#lslide .face.ip-right .fimg{order:2}",
    "#lslide .face.ip-bg .fimg{position:absolute;inset:0;width:100%;height:100%;max-width:none;border-radius:0}",
    "#lslide .face.ip-bg .fveil{position:absolute;inset:0}#lslide .face.ip-bg .ftxt{position:relative;z-index:1;justify-content:flex-end;text-shadow:0 1px 3px rgba(0,0,0,.35)}#lslide .face.ip-bg .fhint{z-index:1}",
    "@media (max-width:640px){#lslide .face.has-img .fimg{position:relative;z-index:1;width:100%;height:150px;flex:none;order:0;margin:0 0 10px;border-radius:8px}#lslide .face.ip-left,#lslide .face.ip-right{flex-direction:column;align-items:center}#lslide .face.ip-bg .fveil{display:none}#lslide .face.ip-bg .ftxt{text-shadow:none}}",
    "body.a11y #lslide .face.has-img .fimg{position:relative;z-index:1;width:100%;height:160px;flex:none;order:0;margin:0 0 10px;border-radius:8px}body.a11y #lslide .face.ip-left,body.a11y #lslide .face.ip-right{flex-direction:column;align-items:center}body.a11y #lslide .face.ip-bg .fveil{display:none}body.a11y #lslide .face.ip-bg .ftxt{text-shadow:none}",
    "#lslide .lc.k-card{padding:calc(var(--pt,6) * var(--k)) calc(var(--pr,6) * var(--k)) calc(var(--pb,6) * var(--k)) calc(var(--pl,6) * var(--k));background:transparent}#lslide .lc.k-card .lcard,#lslide .lc.k-card .face,#lslide .lc.k-card .fbk{border-radius:calc(16 * var(--rf,1) * var(--k))}",
    "#lslide .lc.k-card .fbk{inset:calc(var(--pt,6) * var(--k)) calc(var(--pr,6) * var(--k)) calc(var(--pb,6) * var(--k)) calc(var(--pl,6) * var(--k))}@media (max-width:640px){#lslide .lc.k-card{padding:calc(6 * var(--k))}#lslide .lc.k-card .fbk{inset:calc(6 * var(--k))}}body.a11y #lslide .lc.k-card{padding:calc(6 * var(--k))}body.a11y #lslide .lc.k-card .fbk{inset:calc(6 * var(--k))}#lslide .lc.k-card .face.back{inset:0}",
    "#lslide .lc.k-card .face{padding:calc(24 * var(--k));border:1px solid color-mix(in srgb,var(--t-text,#141414) 7%,transparent);box-shadow:" + IG_SH + ";overflow-wrap:break-word;hyphens:manual;-webkit-hyphens:manual}",
    "#lslide .lc.k-card .face::before{content:'';position:absolute;inset:0;border-radius:inherit;background:" + IG_SHEEN + ";pointer-events:none;z-index:2}",
    "#lslide .lc.k-card :is(.face:not(.fx),.face.al-auto){align-items:flex-start;text-align:left;padding-bottom:calc(68 * var(--k))}#lslide .lc.k-card :is(.face:not(.fx),.face.al-auto) .ftxt{align-items:flex-start}",
    "#lslide .lc.k-card .face.front:not(.fx){background:linear-gradient(150deg,color-mix(in srgb,var(--c-front) 88%,#fff) 0%,var(--c-front) 60%)}",
    "#lslide .lc.k-card .face.front:is(:not(.fx),.al-auto){justify-content:center;padding-top:calc(60 * var(--k));padding-bottom:calc(60 * var(--k))}#lslide .lc.k-card .face.back:is(:not(.fx),.al-auto){justify-content:flex-start}",
    "#lslide .lc.k-card .face.has-img.ip-bg:is(.front,.back){justify-content:flex-end;padding-top:calc(24 * var(--k));padding-bottom:calc(60 * var(--k))}",
    "#lslide .lc.k-card .face.front .lti{margin-bottom:0}#lslide .lc.k-card .fno{display:block;position:relative;z-index:1;margin:0 0 calc(10 * var(--k));font-family:var(--f-head,var(--f-body));font-weight:var(--f-head-w,700);font-size:max(14px,calc(58 * var(--k)));line-height:1}",
    "#lslide .lc.k-card .face.back:is(:not(.fx),.sz-m):not(.has-img) .lti{font-size:max(14px,calc(26 * var(--k)))}#lslide .lc.k-card .face:is(:not(.fx),.sz-m):not(.has-img) .lbo{font-size:max(14px,calc(18 * var(--k)));line-height:1.5}#lslide .lc.k-card .face.back:not(.has-img) .lti{margin-bottom:0}#lslide .lc.k-card .face.back:not(.has-img) .lbo{margin-top:calc(16 * var(--k))}#lslide .lc.k-card .face.back:not(.has-img){padding-top:calc(26 * var(--k));padding-left:calc(26 * var(--k));padding-right:calc(26 * var(--k))}",
    "#lslide .lc.k-card .face.front:is(:not(.fx),.sz-m):not(.has-img) .lti{font-size:max(14px,calc(26 * var(--k)))}#lslide .lc.k-card .face .lbo{margin-top:calc(10 * var(--k));line-height:1.47}",
    "#lslide .lc.k-card .face .lti{font-family:var(--f-body);font-weight:700;line-height:1.15}#lslide .lc.k-card .face *{hyphens:manual;-webkit-hyphens:manual}",
    "#lslide .fbtn{right:calc(14 * var(--k));bottom:calc(14 * var(--k));width:calc(34 * var(--k));height:calc(34 * var(--k));min-width:30px;min-height:30px;z-index:3;border:1px solid rgba(20,20,20,.14);background:#fff;color:#141414;font:500 max(16px,calc(18 * var(--k)))/1 system-ui,sans-serif;box-shadow:0 1px 2px rgba(0,0,0,.08),0 4px 10px -2px rgba(0,0,0,.14)}",
    "#lslide .lc.k-card .face.has-img.ip-top{padding:0}#lslide .lc.k-card .face.ip-top .fimg{width:100%;height:62%;margin:0;border-radius:0}",
    "#lslide .lc.k-card .face.ip-top .ftxt{padding:calc(12 * var(--k)) calc(60 * var(--k)) calc(12 * var(--k)) calc(20 * var(--k))}#lslide .lc.k-card .face.ip-top:not(.al-center) .ftxt{align-items:flex-start;text-align:left}",
    "#lslide .lc.k-card .face.ip-left,#lslide .lc.k-card .face.ip-right{padding-right:calc(22 * var(--k));padding-bottom:calc(58 * var(--k))}",
    "@media (max-width:640px){#lslide .lc.k-card .face.has-img.ip-top{padding:0 0 calc(10 * var(--k))}#lslide .lc.k-card .face.ip-top .fimg{border-radius:0;margin:0 0 10px}}",
    "#lslide .lc.k-card .face.front:not(.fx){background:var(--c-front)}#lslide .lc.k-card .face::before{content:none}",
    "#lslide .lc.k-card .face{border-color:color-mix(in srgb,var(--t-text,#141414) 22%,transparent)}",
    "#lslide :is(.t-hpanels,.t-vpanels,.t-timeline,.t-path) .igi.au{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--t-text,#141414) 22%,transparent),0 1px 2px var(--ig-shadow,rgba(0,0,0,.04))}",
    "#lslide .lc.k-card .face .lti{font-family:var(--f-head,var(--f-body));font-weight:var(--f-head-w,700)}",
    "#lslide .lc.k-card .fno{position:absolute;left:calc(24 * var(--k));top:calc(20 * var(--k));margin:0;font-family:var(--f-body);font-weight:600;font-size:max(14px,calc(12.5 * var(--k)));letter-spacing:.04em;color:var(--c-accent,currentColor)}",
    "#lslide .fbtn{background:#fbfaf7;border-color:rgba(20,20,20,.12);color:var(--c-accent,#141414);font-weight:400;box-shadow:none;transition:transform .2s ease,background-color .2s ease}",
    "#lslide .fbtn{background:var(--fbtn-bg,#fbfaf7);border-color:var(--fbtn-bd,rgba(20,20,20,.12));color:var(--fbtn-fg,var(--c-accent,#141414))}#lslide .igic,#lslide .ign{color:var(--ig-dtc,var(--tc,#141414))}",
    "#lslide :is(.t-hpanels,.t-vpanels,.t-timeline,.t-path) .igi.au{background:var(--ic)}",
    "#lslide .lcard:hover .face.front:not(.fx){background:color-mix(in srgb,var(--c-front) 96%,#000)}",
    "#lslide .lcard:hover .face.front:not(.fx) .fno{color:color-mix(in srgb,var(--c-accent,currentColor) 88%,#000)}",
    "#lslide .fbtn svg{display:block;width:max(14px,calc(16 * var(--k)));height:max(14px,calc(16 * var(--k)));transition:transform .25s ease}#lslide .fbtn svg path{vector-effect:non-scaling-stroke;stroke-width:1.8px}#lslide .igplus .igck path{vector-effect:non-scaling-stroke;stroke-width:2px}#lslide .lcard:hover .fbtn svg{transform:rotate(30deg)}",
    "@media (prefers-reduced-motion:reduce){#lslide .lcard:hover .fbtn,#lslide .lcard:hover .fbtn svg{transform:none}#lslide .fbtn svg{transition:none}}",
    "body.a11y #lslide .lc.k-card .face{box-shadow:none;border:2px solid #000}body.a11y #lslide .lc.k-card .face.front:not(.fx){background:#fff}body.a11y #lslide .lc.k-card .fno{position:static;color:#000}",
    "@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}",
    "video:focus-visible{outline:3px solid var(--accent-text,#141414);outline-offset:2px}",   
    ".skip{position:absolute;left:8px;top:-200px;z-index:200;padding:10px 16px;border-radius:8px;background:#141414;color:#fff;font-weight:600;text-decoration:none}.skip:focus{top:8px;outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px #141414}",
    "#entry{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:28px;overflow:auto;background:var(--ix-bg,#e3e2da);font-family:var(--f-body,system-ui,sans-serif)}#entry[hidden]{display:none}" +
      "#entry .ecard{box-sizing:border-box;background:var(--ix-ico,#fff);color:var(--ix-text,#141414);border:1px solid var(--ix-line,#d9d8cf);border-radius:14px;max-width:560px;width:100%;padding:28px;box-shadow:0 4px 16px rgba(0,0,0,.08);margin:auto}" +
      "#entry .ekick{font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--ix-acc,#56610d);font-weight:800;margin:0}#entry .etitle{font-family:var(--f-head,'DM Serif Display',Georgia,serif);font-weight:var(--f-head-w,400);font-size:30px;line-height:1.15;margin:6px 0 8px;overflow-wrap:anywhere}" +
      "#entry .eq{color:var(--ix-sub,#5c5c56);margin:0 0 18px}#entry .eopt{display:block;width:100%;box-sizing:border-box;text-align:left;border:2px solid var(--ix-line,#d9d8cf);background:var(--ix-bg,#faf9f4);color:inherit;border-radius:10px;padding:14px 16px;margin:10px 0;font:inherit;cursor:pointer}" +
      "#entry .eopt b{display:block;font-size:17px}#entry .eopt span{display:block;font-size:14px;color:var(--ix-sub,#5c5c56);margin-top:2px}#entry .eopt.def{border-color:var(--ix-acc,#56610d);background:var(--ix-card-act,#f1f3d2)}#entry .eopt:hover{filter:brightness(.98)}" +
      ".pfoc:focus{outline:none}#entry .eopt:focus-visible{outline:3px solid currentColor;outline-offset:2px}#entry .erem{display:flex;gap:8px;align-items:center;font-size:14px;margin-top:8px;min-height:24px}#entry .erem input{width:18px;height:18px;margin:0;accent-color:var(--ix-acc,#56610d)}" +
      "@media (max-width:600px){#entry{padding:14px}#entry .ecard{padding:18px}#entry .etitle{font-size:24px}}" +
      "@media (forced-colors:active){#entry .ecard,#entry .eopt{border:2px solid CanvasText}#entry .eopt.def{border-width:3px}}",
    "#stage.hastr{flex-direction:column;justify-content:safe center;align-items:center!important}#vtrs{flex:none;width:min(900px,100%);margin:0 auto;padding:0}#vtrs[hidden]{display:none}.vtr{max-width:900px;margin:10px auto 0;background:var(--ix-ico,#fff);color:var(--ix-text,#1d1d1b);border:1px solid var(--ix-line,rgba(0,0,0,.12));border-radius:12px;padding:0 14px;font-size:15px;line-height:1.55}" +
      ".vtr>summary{cursor:pointer;font-weight:600;padding:10px 0;min-height:24px}.vtr>summary:focus-visible{outline:3px solid currentColor;outline-offset:2px}.vtr .vtrb{padding:0 0 12px}.vtr p{margin:0 0 6px;white-space:pre-wrap;overflow-wrap:anywhere}" +
      ".vtr .ad{font-style:italic;color:var(--ix-sub,#4b5563)}body.a11y .vtr{background:#fff;color:#141414;border:2px solid #000}body.a11y .vtr .ad{color:#374151}.vblk .vtr{margin:10px 0 0}",
    ".qok,.qko{font-weight:700;margin-right:.3em}.qfb.ok .qok{color:var(--ix-ok,#2f6b4f)}.qfb.ko .qko{color:var(--ix-warn,#8a3510)}",
    "body.a11y #qpanel{max-height:none;overflow:visible;flex:0 0 auto}body.a11y #stage:has(> #qpanel:not([hidden])){align-items:flex-start}",
    "@media (max-height:500px){#qpanel{max-height:none;overflow:visible;flex:0 0 auto}}",
    "html:has(body.flow:not(.vpg)){height:auto}body.flow:not(.vpg){height:auto;min-height:100vh}body.flow:not(.vpg) #stage{flex:1 0 auto;min-height:0;overflow:visible;flex-direction:column;align-items:center!important;justify-content:flex-start!important}body.flow:not(.vpg) #stage>*{flex:0 0 auto}",
    "body.flow #qpanel{max-height:none;overflow:visible}body.flow:not(.a11y) #lslide .lc:focus-visible{outline-offset:-3px}",
    "body.amp:not(.vpg) #stage{padding:12px 18px}@media (max-width:420px){body.amp:not(.vpg) #stage{padding:12px 14px}}",
    "#navb{--bh:44px;display:flex;gap:12px}body.pv-single #navb,body.vpg #navb{display:none}body.flow:has(#navb #next.finish) #qpanel .eqfin{display:none}body.a11y #navb{padding:0 20px 24px var(--nx,20px)}@media (max-width:420px){#navb{--bh:44px;gap:10px}#navb>button{flex:1 1 0}body.a11y #navb{padding:0 var(--nx,14px) 14px}}",
    "body.a11y #foot:not(:has(>#credit,>#status:not(:empty))){padding:0;border:0;gap:0;min-height:0;background:none}body.flow #texttoggle{justify-self:end}body.a11y #texttoggle{display:none}body.flow #textpanel{max-height:none}",
    "body.amp:not(.a11y) #foot:has(>#textpanel:not([hidden])){grid-template-areas:'tp tp tp' 'nav st tx' 'cr cr cr'!important}body.amp:not(.a11y) #foot>#textpanel{grid-area:tp;margin:-14px -18px 0}body.amp:not(.a11y) #foot{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:'nav st tx' 'cr cr cr';gap:10px 12px;padding:14px 18px}body.amp:not(.a11y) #foot>#navb{grid-area:nav}body.amp:not(.a11y) #foot>#status{grid-area:st;text-align:center}body.amp:not(.a11y) #foot>#texttoggle{grid-area:tx}body.amp:not(.a11y) #foot>#credit{grid-area:cr}body.amp:not(.a11y) #foot>span:not([id]){display:none}",
    "@media (max-width:420px){body.amp:not(.a11y) #foot{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'nav nav' 'st tx' 'cr cr';padding:14px}body.amp:not(.a11y) #foot:has(>#textpanel:not([hidden])){grid-template-areas:'tp tp' 'nav nav' 'st tx' 'cr cr'!important}body.amp:not(.a11y) #foot>#textpanel{margin:-14px -14px 0}}",
    "@media (max-width:600px){body.flow:not(.vpg) #bar{grid-template-columns:auto minmax(0,1fr) auto auto!important;grid-template-areas:'menu title acc nav' 'prog prog prog prog'!important}body.flow:not(.vpg) #bar #controls{width:auto}body.flow:not(.vpg) #bar #pctw{width:100%}body.flow:not(.vpg) #pctw .pbar{flex:1;width:auto}}",
    "@media (min-width:601px) and (max-width:720px){body.flow #bar{flex-wrap:nowrap}body.flow #bar #controls{flex:0 0 auto;order:0}}",
    "body:not(.a11y) .pgt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}body:not(.a11y) .pgt .pgl{display:none}body:not(.a11y) .pgt .pgtb{overflow:visible}",
    "body.a11y .pgt{box-sizing:border-box;width:100%;margin:18px 0 0;background:#fff;color:#141414;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.08);padding:30px 40px 34px;font-family:var(--f-body,inherit);font-size:22px;line-height:1.55}body.a11y .vblk .pgt{margin:12px 0 0}body.a11y #vpage :is(.vtxt,.vtxp){display:none}",
    ".pgt .pgl{margin:0 0 14px;font-size:16px;font-weight:700;line-height:1.4;color:var(--accent-text,#141414)}.pgh{margin:0;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:1.36em;line-height:1.2;overflow-wrap:break-word}",
    ".pgx{white-space:normal;overflow-wrap:break-word}.pgx>*+*{margin-top:.72em}.pgx p,.pgx ul,.pgx ol{margin-bottom:0}.pgx>p:first-child{margin-top:0}.pgx ul,.pgx ol{padding-left:1.35em}.pgx>ul:first-child,.pgx>ol:first-child{margin-top:0}.pgx li>ul,.pgx li>ol{margin-top:0}.pgx a{color:inherit;text-decoration:underline}",
    ".pgtb{max-width:100%;overflow-x:auto;background:linear-gradient(90deg,#fff 40%,rgba(255,255,255,0)) 0 0/36px 100% no-repeat local,linear-gradient(270deg,#fff 40%,rgba(255,255,255,0)) 100% 0/36px 100% no-repeat local,linear-gradient(90deg,rgba(0,0,0,.34),rgba(0,0,0,0)) 0 0/16px 100% no-repeat scroll,linear-gradient(270deg,rgba(0,0,0,.34),rgba(0,0,0,0)) 100% 0/16px 100% no-repeat scroll}.pgtb::-webkit-scrollbar{height:14px}.pgtb::-webkit-scrollbar-track{background:#e6e8e2;border-radius:7px}.pgtb::-webkit-scrollbar-thumb{background:#5d625a;border:3px solid #e6e8e2;border-radius:7px}.pgtb:focus-visible{outline:3px solid var(--accent-text,#141414);outline-offset:2px}.pgx table{border-collapse:collapse;width:100%}.pgx :is(th,td){border:1.5px solid #747974;padding:.45em .72em;text-align:left;vertical-align:top;font-weight:400}.pgx th{background:rgba(55,84,12,.07);color:#141414;font-weight:700}",
    "@media (max-width:640px){body.a11y #stage .pgt{margin-top:12px}body.a11y .pgt{padding:12px 14px;font-size:20px;line-height:1.4}.pgt .pgl{margin-bottom:6px;font-size:14px}.pgh{font-size:1.1em}}",
    "@media (min-width:601px) and (max-width:720px){#bar{flex-wrap:wrap;gap:6px 10px}#title{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bar #controls{flex:1 1 100%;order:1;justify-content:space-between}}",
    "#lslide .lc.k-audio,#lslide .lc.k-file{display:flex;flex-direction:column;padding:calc(14 * var(--k)) calc(16 * var(--k))}#lslide .lc.k-audio>*,#lslide .lc.k-file>*{margin-top:auto;margin-bottom:auto}",
    "#lslide .aud{container-type:inline-size;flex:none;width:100%;box-sizing:border-box;background:var(--c-card,#fff);color:var(--c-text,#141414);border:2px solid var(--c-text,#141414);border-radius:calc(16 * var(--k));padding:calc(20 * var(--k)) calc(20 * var(--k)) calc(4 * var(--k));text-align:left}",
    "#lslide .aucard{display:flex;gap:calc(20 * var(--k));align-items:flex-start}#lslide .aum{flex:1;min-width:0}",
    "#lslide .aucov{flex:none;width:clamp(64px,calc(140 * var(--k)),140px);aspect-ratio:1;border-radius:calc(12 * var(--k));overflow:hidden;background-color:var(--c-btn,#1a5fb4);background-image:linear-gradient(135deg,transparent,rgba(255,255,255,.28))}#lslide .aucov img{display:block;width:100%;height:100%;object-fit:cover}#lslide .aucov svg{display:block;width:40%;height:40%;margin:30%;color:var(--c-onbtn,#fff)}",
    "#lslide .auey{margin:0 0 calc(4 * var(--k));font-size:max(14px,calc(12 * var(--k)));font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--c-accent);font-variant-numeric:tabular-nums}#lslide .aut{margin:0 0 calc(12 * var(--k));font-family:var(--f-head);font-weight:var(--f-head-w);font-size:max(18px,calc(24 * var(--k)));line-height:1.2;overflow-wrap:anywhere}",
    "#lslide .auctl{display:flex;flex-wrap:wrap;align-items:center;gap:calc(12 * var(--k))}#lslide .auvw{display:flex;align-items:center;gap:calc(10 * var(--k));margin-left:auto}",
    "#lslide .aub{flex:none;display:inline-grid;place-items:center;box-sizing:border-box;width:max(36px,calc(42 * var(--k)));height:max(36px,calc(42 * var(--k)));padding:0;border:2px solid var(--c-accent);border-radius:50%;background:transparent;color:var(--c-accent);cursor:pointer}#lslide .aub svg{width:64%;height:64%}#lslide .aub:disabled{opacity:.45;cursor:default}",
    "#lslide .aub.aup{width:max(48px,calc(58 * var(--k)));height:max(48px,calc(58 * var(--k)));background:var(--c-btn);border-color:var(--c-btn);color:var(--c-onbtn)}#lslide .aub.aup svg{width:46%;height:46%}",
    "#lslide .aurate{flex:none;-webkit-appearance:none;appearance:none;box-sizing:border-box;min-width:max(48px,calc(54 * var(--k)));height:max(36px,calc(42 * var(--k)));padding:0 12px;border:2px solid var(--c-accent);border-radius:999px;background:var(--c-card,#fff);color:var(--c-accent);font:700 max(14px,calc(14 * var(--k)))/1 var(--f-body);text-align:center;text-align-last:center;cursor:pointer}#lslide .aurate option{color:#141414;background:#fff}",
    "#lslide .aud input[type=range]{-webkit-appearance:none;appearance:none;height:24px;margin:0;padding:0;background:transparent;cursor:pointer;--p:0%}#lslide .aud input[type=range]:disabled{opacity:.45;cursor:default}",
    "#lslide .aud input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(to right,var(--c-accent) var(--p),var(--c-trk) var(--p))}#lslide .aud input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-6px;border-radius:50%;background:var(--c-accent);border:2px solid var(--c-card,#fff);box-sizing:border-box}",
    "#lslide .aud input[type=range]::-moz-range-track{height:4px;border-radius:2px;background:var(--c-trk)}#lslide .aud input[type=range]::-moz-range-progress{height:4px;border-radius:2px;background:var(--c-accent)}#lslide .aud input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--c-accent);border:2px solid var(--c-card,#fff)}",
    "#lslide .auvol{width:calc(96 * var(--k));min-width:72px}#lslide .aubar{display:flex;align-items:center;gap:calc(12 * var(--k));margin-top:calc(12 * var(--k));font-size:max(14px,calc(14 * var(--k)));font-weight:600;font-variant-numeric:tabular-nums}#lslide .aupos{flex:1;min-width:60px}",
    "#lslide .aud button:focus-visible,#lslide .aud select:focus-visible,#lslide .aud input:focus-visible,#lslide .autr>summary:focus-visible,#lslide .fdb:focus-visible{outline:3px solid var(--c-text,#141414);outline-offset:2px}",
    "#lslide .autr{margin-top:calc(14 * var(--k));border-top:1px solid var(--c-trk,#8a8a8a)}#lslide .autr>summary{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;list-style:none;font-weight:700;font-size:max(15px,calc(16 * var(--k)));color:var(--c-accent)}#lslide .autr>summary::-webkit-details-marker{display:none}",
    "#lslide .autr>summary::after{content:'';width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg)}#lslide .autr[open]>summary::after{transform:translateY(2px) rotate(-135deg)}#lslide .autr>summary:hover{text-decoration:underline}",
    "#lslide .autrb{padding:0 0 calc(12 * var(--k));font-size:max(15px,calc(16 * var(--k)));line-height:1.55}#lslide .autrb p{margin:0 0 .5em;overflow-wrap:anywhere}#lslide .autrb .ad{font-style:italic;color:var(--c-sub,#4b5563)}#lslide .auerr{margin:10px 0 0;font-weight:600;color:var(--c-text)}",
    "@container (max-width:470px){#lslide .aucard{display:grid;grid-template-columns:56px minmax(0,1fr);grid-template-areas:'c e' 'c t' 'b b' 'k k';column-gap:12px;row-gap:2px;align-items:center}#lslide .aum{display:contents}#lslide .aucov{grid-area:c;width:56px;align-self:start}#lslide .auey{grid-area:e;margin:0;align-self:end}#lslide .aut{grid-area:t;margin:0;font-size:18px;align-self:start}#lslide .aubar{grid-area:b;margin-top:14px}#lslide .auctl{grid-area:k;justify-content:center;margin-top:10px;gap:14px}#lslide .auvw{margin-left:0;flex-basis:100%;justify-content:center}#lslide .aub{width:44px;height:44px}#lslide .aub.aup{width:56px;height:56px}#lslide .aurate{height:44px;min-width:52px}}",
    "#lslide .fdl{container-type:inline-size;flex:none;display:flex;align-items:center;gap:calc(16 * var(--k));width:100%;box-sizing:border-box;background:var(--c-card,#fff);color:var(--c-text,#141414);border:1px solid rgba(127,127,127,.35);border-radius:calc(14 * var(--k));padding:calc(16 * var(--k)) calc(20 * var(--k));box-shadow:0 2px 6px rgba(0,0,0,.08);text-align:left}",
    "#lslide .fdi{flex:none;position:relative;box-sizing:border-box;width:clamp(36px,calc(44 * var(--k)),44px);aspect-ratio:44/56;border-radius:4px 12px 4px 4px;background:var(--fi);display:flex;align-items:flex-end;justify-content:center;overflow:hidden}#lslide .fdi::after{content:'';position:absolute;top:0;right:0;width:30%;aspect-ratio:1;background:rgba(255,255,255,.45);border-radius:0 0 0 3px}",
    "#lslide .fdx{color:#fff;font:700 max(14px,calc(11 * var(--k)))/1 var(--f-body);padding-bottom:6px;letter-spacing:.02em}#lslide .fdm{flex:1;min-width:0}#lslide .fdn{margin:0;font-family:var(--f-body);font-size:max(16px,calc(18 * var(--k)));font-weight:700;line-height:1.3;overflow-wrap:anywhere}#lslide .fdd,#lslide .fdt{margin:3px 0 0;font-size:max(14px,calc(15 * var(--k)));line-height:1.4;color:var(--c-sub,#4b5563);overflow-wrap:anywhere}",
    "#lslide .fdb{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;min-height:44px;padding:0 calc(20 * var(--k));border-radius:999px;background:var(--c-btn);color:var(--c-onbtn);font-weight:700;font-size:max(14px,calc(16 * var(--k)));text-decoration:none;white-space:nowrap}#lslide .fdb svg{flex:none;width:18px;height:18px}#lslide .fdb:hover .fdbl{text-decoration:underline}#lslide .fdba{display:none}",
    "@container (max-width:380px){#lslide .fdb{width:44px;height:44px;padding:0;border-radius:50%}#lslide .fdb svg{width:20px;height:20px}#lslide .fdbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}",
    "body.a11y #lslide .aud,body.a11y #lslide .fdl{--c-card:#fff;--c-text:#000;--c-accent:#000;--c-btn:#000;--c-onbtn:#fff;--c-trk:#595959;--c-sub:#333;border:2px solid #000;box-shadow:none}body.a11y #lslide .fdl{flex-wrap:wrap}body.a11y #lslide .fdb{background:none;color:#000;padding:0;border-radius:0;width:auto;height:auto;white-space:normal;text-decoration:underline;text-align:left}body.a11y #lslide .fdb svg,body.a11y #lslide .fdbl{display:none}body.a11y #lslide .fdba{display:inline;white-space:normal;overflow-wrap:break-word;min-width:0}body.a11y #lslide .fdb{flex:0 1 auto;max-width:100%}",
    "@media (max-width:640px){#lslide .lc.k-audio,#lslide .lc.k-file{padding:0}#lslide .auvw{display:none}}",   
    "#lslide .aucov.has-img{background:none}",   
    "@media (forced-colors:active){#lslide .aud,#lslide .fdl{border:2px solid CanvasText}#lslide .aub,#lslide .aurate,#lslide .fdb{border:2px solid ButtonText!important;background:ButtonFace!important;color:ButtonText!important}#lslide .aud input[type=range]{-webkit-appearance:auto;appearance:auto;accent-color:Highlight;background:none}#lslide .aucov,#lslide .fdi{forced-color-adjust:none}#lslide .autr>summary{color:LinkText}}",
    "@media (forced-colors:active){button,a.lbtn,#a11y,#menubtn,.qbtn,.qopt,.mni,.igi,.lcard,.vtxt{border:1px solid ButtonText!important;forced-color-adjust:auto}svg{forced-color-adjust:auto}svg [fill]:not([fill=none]){fill:currentColor}svg [stroke]:not([stroke=none]){stroke:currentColor}" +
      "#lslide .igplus svg,#lslide .fbtn svg,.ignav button svg{forced-color-adjust:none;color:ButtonText}.ignav button:disabled svg{color:GrayText}" +
      ".hspin{forced-color-adjust:none;background:ButtonFace!important;color:ButtonText!important;border:2px solid ButtonText!important}.hspin.seen{background:Highlight!important;color:HighlightText!important}.hspin svg [fill]:not([fill=none]){fill:currentColor}" +
      "#progress{border-bottom:1px solid CanvasText}#progress .seg{forced-color-adjust:none;background:Canvas;border:1px solid CanvasText}#progress .seg.seen,#progress .seg.now{background:Highlight}" +
      "#pctw .pbar,.lbar{forced-color-adjust:none;background:Canvas;border:1px solid CanvasText}#pctfill,#lfill{forced-color-adjust:none;background:Highlight}.pring .rt{stroke:GrayText}.pring .rv{stroke:Highlight}" +
      ":focus-visible{outline:3px solid Highlight!important;outline-offset:2px}.skip:focus{outline:3px solid Highlight}.mnpanel,.igdlg,.cvdlg,.hsbub,.endcard{border:2px solid CanvasText}" +
      "[aria-pressed=true],[aria-current=page]{outline:2px solid Highlight;outline-offset:1px}.qopt.ok,.qopt.ko,.qfb{border:2px solid CanvasText!important}button[aria-disabled=true],button:disabled{color:GrayText;border-color:GrayText!important}}",
    ".xbody{display:grid;gap:14px;margin:4px 0 0;min-width:0}",
    ".xbank{display:flex;flex-wrap:wrap;gap:8px;padding:12px;border:2px dashed #9ca3af;border-radius:12px;min-height:60px}",
    ".xchip{font:inherit;font-size:15px;min-height:44px;padding:8px 16px;border:2px solid #4b5563;border-radius:999px;background:#fff;color:#111827;cursor:pointer;display:inline-flex;align-items:center;gap:8px;max-width:100%;text-align:left}",
    ".xchip[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,#fff);box-shadow:0 0 0 2px var(--accent);font-weight:700}",
    ".xchip.used{border-style:dashed;border-color:#9ca3af;color:#6b7280;cursor:default}",
    ".xchip .ximg,.xbox .ximg,.xl .ximg,.xr .ximg,.xcon .ximg{width:48px;height:48px;border-radius:6px;object-fit:cover;flex:0 0 auto}",
    ".xtext{margin:0;font-size:17px;line-height:2.4;white-space:pre-line;overflow-wrap:anywhere}",
    ".xgap{font:inherit;font-size:16px;line-height:1.3;min-width:7em;min-height:36px;padding:4px 12px;margin:0 2px;border:0;border-bottom:2px solid #374151;background:color-mix(in srgb,var(--accent) 6%,#fff);border-radius:6px 6px 0 0;color:#111827;cursor:pointer;vertical-align:baseline;display:inline-flex;align-items:center;gap:6px;max-width:100%}",
    ".xgap.full{font-weight:700}",
    ".xgapw{display:inline-flex;align-items:center;gap:6px;max-width:100%;vertical-align:baseline;border-radius:6px}",
    ".xsel,.xin{font:inherit;font-size:16px;min-height:40px;padding:4px 10px;border:2px solid #4b5563;border-radius:8px;background:#fff;color:#111827;max-width:100%}",
    ".xsel:focus-visible,.xin:focus-visible,.xchip:focus-visible,.xgap:focus-visible,.xarr:focus-visible,.xl:focus-visible,.xr:focus-visible,.xbox:focus-visible{outline:3px solid var(--accent-text);outline-offset:2px}",
    ".xmk{font-weight:800;margin-left:4px}.xmk.qok{color:#047857}.xmk.qko{color:#b91c1c}",
    ".xgap.ok,.xgapw.ok .xsel,.xgapw.ok .xin{border-color:#047857;background:#ecfdf5}.xgap.ko,.xgapw.ko .xsel,.xgapw.ko .xin{border-color:#b91c1c;background:#fef2f2}",
    ".xorder{list-style:none;margin:0;padding:0;display:grid;gap:10px}",
    ".xitem{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 10px 8px 12px;border:2px solid #d1d5db;border-radius:12px;background:#fff;font-size:16px;line-height:1.4}",
    ".xitem[draggable=true]{cursor:grab}.xitem.over,.xgap.over,.xbox.over,.xbank.over{box-shadow:0 0 0 3px var(--accent)}",
    ".xnum{flex:0 0 auto;width:28px;height:28px;border-radius:50%;background:#111827;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:700}",
    ".xitem .ximg{width:56px;height:42px;border-radius:6px;object-fit:cover;flex:0 0 auto}",
    ".xtx{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}",
    ".xarrs{display:flex;gap:6px;flex:0 0 auto;margin-left:auto}",
    ".xarr{font:inherit;width:32px;height:32px;min-width:32px;border:2px solid #374151;border-radius:8px;background:#fff;color:#111827;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:14px;padding:0}",
    ".xarr[aria-disabled=true]{opacity:.35;cursor:not-allowed}",
    ".xitem.ok{border-color:#047857;background:#ecfdf5}.xitem.ko{border-color:#b91c1c;background:#fef2f2}",
    ".xlines{display:grid;grid-template-columns:minmax(0,1fr) minmax(40px,90px) minmax(0,1fr);align-items:stretch}",
    ".xcol{display:grid;gap:10px;align-content:start}",
    ".xsvg{width:100%;height:100%;overflow:visible}.xsvg path{fill:none;stroke-width:3;stroke-linecap:round}",
    ".xl,.xr,.xbox{font:inherit;font-size:16px;line-height:1.35;min-height:52px;padding:8px 14px;border:2px solid #d1d5db;border-radius:12px;background:#fff;color:#111827;cursor:pointer;display:flex;align-items:center;gap:10px;text-align:left;width:100%}",
    ".xl[aria-pressed=true],.xr[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent);background:color-mix(in srgb,var(--accent) 10%,#fff)}",
    ".xbadge{flex:0 0 auto;width:26px;height:26px;border-radius:50%;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:800}",
    ".xc0{--xc:#1d4ed8}.xc1{--xc:#b45309}.xc2{--xc:#047857}.xc3{--xc:#7e22ce}.xc4{--xc:#be123c}.xc5{--xc:#0e7490}.xc6{--xc:#4d7c0f}.xc7{--xc:#a21caf}",
    ".xbadge{background:var(--xc)}.xsvg path{stroke:var(--xc)}.xl.paired,.xr.paired{border-color:var(--xc)}",
    ".xl.ok,.xbox.ok{border-color:#047857;background:#ecfdf5}.xl.ko,.xbox.ko{border-color:#b91c1c;background:#fef2f2}",
    ".xboxes{display:grid;gap:10px}.xbrow,.xddrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:center}",
    ".xcon{display:flex;align-items:center;gap:10px;font-size:16px;line-height:1.35;font-weight:600;min-width:0;overflow-wrap:anywhere}",
    ".xbox{border-style:dashed;border-color:#6b7280;min-height:52px}.xbox.full{border-style:solid}",
    ".xdd{display:grid;gap:12px}.xddrow .xsel{width:100%}.xddrow .xgapw{display:flex}",
    ".xsol{margin-top:12px;padding:12px 16px;border-radius:12px;border:2px solid #d1d5db;background:#fff;font-size:15px;line-height:1.5}.xsolh{margin:0 0 6px;font-weight:700}.xsol .xtext{font-size:15px;line-height:1.6}.xsol ol,.xsol ul{margin:0;padding-left:22px}",
    ".xleft{display:block;margin-top:4px;font-weight:600}",
    "@media (max-width:640px){.xbrow,.xddrow{grid-template-columns:minmax(0,1fr)}.xtext{line-height:2.2}.xitem{flex-wrap:wrap}.xgap{min-width:5em}}",
    "body:not(.a11y) #qpanel .xitem,body:not(.a11y) #qpanel .xl,body:not(.a11y) #qpanel .xr,body:not(.a11y) #qpanel .xchip:not(.used),body:not(.a11y) #qpanel .xsol{background:var(--ix-card,#e7e6e1);border-color:var(--ix-bd,transparent);color:var(--ix-text,#1d1d1b)}",
    "body:not(.a11y) #qpanel .xbox,body:not(.a11y) #qpanel .xgap{background:var(--ix-ico,#fbfaf7);color:var(--ix-text,#1d1d1b)}body:not(.a11y) #qpanel .xbank{border-color:var(--ix-line,rgba(0,0,0,.25))}",
    "body:not(.a11y) #qpanel .xchip[aria-pressed=true],body:not(.a11y) #qpanel .xl[aria-pressed=true],body:not(.a11y) #qpanel .xr[aria-pressed=true]{background:var(--ix-card-act,#eceee0);border-color:var(--ix-acc,#3f4a0b);box-shadow:0 0 0 2px var(--ix-acc,#3f4a0b)}",
    "body:not(.a11y) #qpanel .xnum{background:var(--ix-acc,#3f4a0b);color:var(--ix-ico,#fbfaf7)}body:not(.a11y) #qpanel .xarr{background:var(--ix-ico,#fbfaf7);color:var(--ix-text,#1d1d1b);border-color:var(--ix-sub,#3f3e39)}",
    "body:not(.a11y) #qpanel .xl.paired,body:not(.a11y) #qpanel .xr.paired{border-color:color-mix(in srgb,var(--xc) 55%,var(--ix-text,#1d1d1b))}",
    "body:not(.a11y) #qpanel .xsvg path{stroke:color-mix(in srgb,var(--xc) 55%,var(--ix-text,#1d1d1b));stroke-width:4}",
    "body:not(.a11y) #qpanel .xitem.ok,body:not(.a11y) #qpanel .xl.ok,body:not(.a11y) #qpanel .xbox.ok,body:not(.a11y) #qpanel .xgap.ok{background:color-mix(in srgb,#34a46a 15%,var(--ix-card,#e7e6e1));border-color:var(--ix-ok,#2f6b4f)}",
    "body:not(.a11y) #qpanel .xitem.ko,body:not(.a11y) #qpanel .xl.ko,body:not(.a11y) #qpanel .xbox.ko,body:not(.a11y) #qpanel .xgap.ko{background:color-mix(in srgb,#e0574f 14%,var(--ix-card,#e7e6e1));border-color:var(--ix-warn,#8a3510)}",
    "body:not(.a11y) #qpanel .xmk.qok{color:var(--ix-ok,#2f6b4f)}body:not(.a11y) #qpanel .xmk.qko{color:var(--ix-warn,#8a3510)}",
    "body.a11y .xtext,body.a11y .xitem,body.a11y .xl,body.a11y .xr,body.a11y .xcon{font-size:19px}",
    "@media (forced-colors:active){.xchip,.xgap,.xitem,.xl,.xr,.xbox,.xarr,.xsel,.xin{border:2px solid ButtonText}.xchip[aria-pressed=true],.xl[aria-pressed=true],.xr[aria-pressed=true]{outline:3px solid Highlight}.xbadge,.xnum{forced-color-adjust:none;background:CanvasText;color:Canvas}.xsvg path{stroke:CanvasText}.xitem.ko,.xl.ko,.xbox.ko,.xgap.ko{border-style:dashed}}",
    "@media (prefers-reduced-motion:reduce){.xchip,.xitem{transition:none}}",
    "#qpanel.cv.cv.cv{position:relative;overflow:hidden;width:100%;max-width:none;height:100%;min-height:100%;box-sizing:border-box;padding:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);border-radius:14px;background:#fff;color:#141414}",
    "#qpanel.cv.cv.cv .cvbody{margin:0;position:relative;z-index:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:12px;min-width:0;padding:clamp(24px,5vw,56px)}",
    "#qpanel.cv.cv.cv .cvkick{margin:0;font-size:14px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--accent-text)}",
    "#qpanel.cv.cv.cv .cvtitle{color:inherit;margin:0;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:clamp(28px,4.2vw,46px);line-height:1.08;overflow-wrap:break-word;max-width:22ch}",
    "#qpanel.cv.cv.cv .cvsub{margin:0;font-size:clamp(16px,1.6vw,19px);line-height:1.45;max-width:46ch;color:#3f3e39}",
    "#qpanel.cv.cv.cv .cvact{margin-top:10px}#qpanel.cv.cv.cv .cvgo{min-height:48px;padding:12px 24px;font-size:17px;border-radius:999px;display:inline-flex;align-items:center;gap:8px}",
    "#qpanel.cv.cv.cv .cvmedia{margin:0;position:relative;min-height:0;min-width:0;overflow:hidden}#qpanel.cv.cv.cv .cvpic{display:block;width:100%;height:100%;object-fit:cover}#qpanel.cv.cv.cv .cvpic.contain{object-fit:contain}",
    "#qpanel.cv.cv.cv-full,#qpanel.cv.cv.cv-band,#qpanel.cv.cv.cv-card{background:linear-gradient(135deg,#1f2a1e,color-mix(in srgb,var(--accent) 28%,#1f2a1e))}",
    "#qpanel.cv.cv.cv-full .cvmedia,#qpanel.cv.cv.cv-band .cvmedia,#qpanel.cv.cv.cv-card .cvmedia{position:absolute;inset:0}",
    "#qpanel.cv.cv.cv-full .cvmedia::after{content:\"\";position:absolute;inset:0;background:linear-gradient(to top,rgba(12,14,12,.86),rgba(12,14,12,.62) 60%,rgba(12,14,12,.62))}",
    "#qpanel.cv.cv.cv-full .cvbody{justify-content:flex-end;color:#fff}#qpanel.cv.cv.cv-full .cvkick,#qpanel.cv.cv.cv-band .cvkick{color:#f3f6e8}#qpanel.cv.cv.cv-full .cvsub,#qpanel.cv.cv.cv-band .cvsub{color:#ecece6}",
    "#qpanel.cv.cv.cv-full .cvgo,#qpanel.cv.cv.cv-band .cvgo{background:#fff;color:#141414;border-color:#fff}#qpanel.cv.cv.cv-full .cvgo:focus-visible,#qpanel.cv.cv.cv-band .cvgo:focus-visible{outline:3px solid #fff;outline-offset:3px}",
    "#qpanel.cv.cv.cv-side{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#qpanel.cv.cv.cv-side .cvbody{grid-column:1;grid-row:1}#qpanel.cv.cv.cv-side .cvmedia{grid-column:2;grid-row:1}#qpanel.cv.cv.cv-side.cv-noimg::after{content:\"\";order:2;background:color-mix(in srgb,var(--accent) 24%,#fff)}",
    "#qpanel.cv.cv.cv-theme{background:var(--accent);color:var(--on-accent)}#qpanel.cv.cv.cv-theme .cvkick,#qpanel.cv.cv.cv-theme .cvsub{color:var(--on-accent)}#qpanel.cv.cv.cv-theme .cvsub{opacity:1}",
    "#qpanel.cv.cv.cv-theme .cvgo{background:var(--on-accent);color:var(--accent);border-color:var(--on-accent)}#qpanel.cv.cv.cv-theme .cvgo:focus-visible{outline:3px solid var(--on-accent);outline-offset:3px}",
    "#qpanel.cv.cv.cv-center{background:var(--ix-bg,#f6f6f3)}#qpanel.cv.cv.cv-center .cvkick{color:var(--ix-acc,var(--accent-text))}#qpanel.cv.cv.cv-center .cvsub{color:var(--ix-sub,#3f3e39)}#qpanel.cv.cv.cv-center .cvbody{align-items:center;text-align:center}#qpanel.cv.cv.cv-center .cvtitle{max-width:24ch}#qpanel.cv.cv.cv-center .cvbody::after{content:\"\";order:-1;width:56px;height:4px;border-radius:2px;background:var(--accent)}",
    "#qpanel.cv.cv.cv-band{grid-template-columns:minmax(0,42%) minmax(0,1fr)}#qpanel.cv.cv.cv-band.cv-noimg{background:color-mix(in srgb,var(--accent) 30%,#fff)}#qpanel.cv.cv.cv-band .cvbody{background:#191919;color:#fff;grid-column:1;grid-row:1}",
    "#qpanel.cv.cv.cv-card{place-items:center}#qpanel.cv.cv.cv-card.cv-noimg{background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 45%,#fff),color-mix(in srgb,var(--accent) 22%,#fff))}#qpanel.cv.cv.cv-card .cvbody{background:#fff;color:#141414;border-radius:16px;margin:clamp(16px,6vw,64px);max-width:560px;box-shadow:0 14px 40px rgba(0,0,0,.22)}",
    "@media (max-width:640px){#qpanel.cv.cv.cv{height:auto;min-height:100%}#qpanel.cv.cv.cv-side,#qpanel.cv.cv.cv-band{grid-template-columns:minmax(0,1fr)}#qpanel.cv.cv.cv-side .cvmedia{grid-column:1;grid-row:1;height:34vh}#qpanel.cv.cv.cv-side .cvbody{grid-row:2}#qpanel.cv.cv.cv-side.cv-img{grid-template-rows:auto auto;align-content:center}#qpanel.cv.cv.cv-side.cv-noimg::after{display:none}#qpanel.cv.cv.cv-band .cvbody{grid-column:auto;margin-bottom:auto}#qpanel.cv.cv.cv .cvbody{padding:24px 20px}#qpanel.cv.cv.cv-card .cvbody{margin:20px 14px}}",
    "body.a11y #qpanel.cv.cv.cv{display:block;height:auto;background:#fff;color:#141414}body.a11y #qpanel.cv.cv.cv .cvmedia{position:static;max-height:40vh}body.a11y #qpanel.cv.cv.cv .cvmedia::after{display:none}body.a11y #qpanel.cv.cv.cv .cvbody{background:#fff;color:#141414;margin:0;box-shadow:none}body.a11y #qpanel.cv.cv.cv .cvkick,body.a11y #qpanel.cv.cv.cv .cvsub{color:#141414}body.a11y #qpanel.cv.cv.cv .cvbody::after{display:none}body.a11y #qpanel.cv.cv.cv .cvgo{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}",
    "@media (forced-colors:active){#qpanel.cv.cv.cv .cvbody{background:Canvas;color:CanvasText;border:2px solid CanvasText}#qpanel.cv.cv.cv .cvmedia::after{display:none}#qpanel.cv.cv.cv .cvgo{border:2px solid ButtonText}}",
    "body:not(.a11y) #qpanel.ixd-list .itlist,body:not(.a11y) #qpanel.ixd-side .itlist{display:flex;flex-direction:column;gap:8px;max-height:none;flex:none}body:not(.a11y) #qpanel.ixd-list .itrow,body:not(.a11y) #qpanel.ixd-side .itrow{display:contents}",
    "body:not(.a11y) #qpanel.ixd-list .itli0,body:not(.a11y) #qpanel.ixd-side .itli0{flex:none;max-width:none;width:100%}body:not(.a11y) #qpanel.ixd-list .itcd,body:not(.a11y) #qpanel.ixd-side .itcd{flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:12px 18px;border-radius:14px;min-height:0}",
    "body:not(.a11y) #qpanel.ixd-list .itn,body:not(.a11y) #qpanel.ixd-side .itn{display:none}body:not(.a11y) #qpanel.ixd-list .itt,body:not(.a11y) #qpanel.ixd-side .itt{margin:0;flex:1 1 12em;font-size:19px}body:not(.a11y) #qpanel.ixd-list .itst,body:not(.a11y) #qpanel.ixd-list .itfoot,body:not(.a11y) #qpanel.ixd-side .itst,body:not(.a11y) #qpanel.ixd-side .itfoot{margin:0}",
    "body:not(.a11y) #qpanel.ixd-cards .ittop{flex-direction:column;align-items:stretch;gap:10px}body:not(.a11y) #qpanel.ixd-cards .itn{width:100%;height:clamp(56px,9vh,96px);border-radius:14px;background:var(--ix-icb,#eef0d2)}body:not(.a11y) #qpanel.ixd-cards .itn svg{width:34px;height:34px}",
    "body:not(.a11y) #qpanel.ixd-steps .itlist{max-height:none}body:not(.a11y) #qpanel.ixd-steps .itrow{position:relative}body:not(.a11y) #qpanel.ixd-steps .itrow::before{content:\"\";position:absolute;left:6%;right:6%;top:30px;height:2px;background:var(--ix-line,rgba(0,0,0,.2))}",
    "body:not(.a11y) #qpanel.ixd-steps .itlist{grid-auto-rows:auto}body:not(.a11y) #qpanel.ixd-steps .itli0>.itcd{height:auto}body:not(.a11y) #qpanel.ixd-steps .itfoot{margin-top:8px}body:not(.a11y) #qpanel.ixd-steps .itcd{background:transparent;border-color:transparent;box-shadow:none;align-items:center;text-align:center;padding:8px 6px}body:not(.a11y) #qpanel.ixd-steps .itn{display:none}body:not(.a11y) #qpanel.ixd-steps .ittop{justify-content:center}",
    "body:not(.a11y) #qpanel.ixd-steps .itnum{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--ix-card,#fff);border:2px solid var(--ix-text,#1d1d1b);font-weight:700}body:not(.a11y) #qpanel.ixd-steps .itcd.cur .itnum{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}body:not(.a11y) #qpanel.ixd-steps .itcd.cur{box-shadow:none}body:not(.a11y) #qpanel.ixd-steps .itt{font-size:18px}",
    "body:not(.a11y) #qpanel.ixd-side{display:grid;grid-template-columns:minmax(200px,34%) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;padding:0;overflow:auto}body:not(.a11y) #qpanel.ixd-side .ithd{grid-row:1 / span 2;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:18px;margin:0;padding:clamp(22px,4vh,40px) clamp(18px,2.6vw,32px);background:#191919;color:#fff}",
    "body:not(.a11y) #qpanel.ixd-side .ittitle,body:not(.a11y) #qpanel.ixd-side .itsub{color:#fff}body:not(.a11y) #qpanel.ixd-side .itgo{background:#fff;color:#141414;border-color:#fff}body:not(.a11y) #qpanel.ixd-side .itgo:focus-visible{outline:3px solid #fff;outline-offset:3px}body:not(.a11y) #qpanel.ixd-side .itgrid,body:not(.a11y) #qpanel.ixd-side .itpager{padding:clamp(18px,3vh,32px) clamp(16px,2.4vw,28px)}",
    "@media (max-width:640px){body:not(.a11y) #qpanel.ixd-side{display:flex;flex-direction:column}body:not(.a11y) #qpanel.ixd-steps .itrow::before{display:none}body:not(.a11y) #qpanel.ixd-steps .itcd{flex-direction:row;text-align:left;gap:12px}}",
    "#qpanel.res.res.end-image{position:relative;overflow:hidden;background:#1f2a1e;color:#fff}#qpanel.res.res.end-image .rbgimg{position:absolute;inset:0;z-index:0}#qpanel.res.res.end-image .rbgpic{display:block;width:100%;height:100%;object-fit:cover}",
    "#qpanel.res.res.end-image .rbgimg::after{content:\"\";position:absolute;inset:0;background:rgba(12,14,12,.66)}#qpanel.res.res.end-image .rbody,#qpanel.res.res.end-image .rcredit{position:relative;z-index:1;color:#fff}#qpanel.res.res.end-image .qprompt,#qpanel.res.res.end-image .rmeta{color:#fff}#qpanel.res.res.end-image .rbody{align-items:center;text-align:center;justify-self:center}",
    "body:not(.a11y) #qpanel.res.res.end-image .rfinok{background:rgba(255,255,255,.16);color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.5)}",
    "#qpanel.res.res.end-minimal .rbody{align-items:center;text-align:center;justify-self:center}body:not(.a11y) #qpanel.res.res.end-minimal .rfinok{width:auto;height:auto;background:transparent;box-shadow:none;color:var(--ix-sub,#3f3e39);font-size:28px;margin-bottom:8px}#qpanel.res.res.end-minimal .qprompt{font-size:clamp(24px,2.8vw,32px)}#qpanel.res.res.end-minimal .rmeta{color:var(--ix-muted,#55554f)}",
    "body.a11y #qpanel.res.res.end-image{background:#fff;color:#141414}body.a11y #qpanel.res.res.end-image .rbgimg{position:static;max-height:30vh;overflow:hidden}body.a11y #qpanel.res.res.end-image .rbgimg::after{display:none}body.a11y #qpanel.res.res.end-image .rbody,body.a11y #qpanel.res.res.end-image .qprompt,body.a11y #qpanel.res.res.end-image .rmeta,body.a11y #qpanel.res.res.end-image .rcredit{color:#141414}",
    "@media (forced-colors:active){#qpanel.res.res.end-image .rbody{background:Canvas;color:CanvasText;border:2px solid CanvasText;padding:16px}#qpanel.res.res.end-image .rbgimg::after{display:none}}",
    "#qpanel.qd.qd{display:grid;gap:clamp(18px,3vw,36px);align-items:stretch;width:min(1100px,100%)}#qpanel.qd .qdcol{min-width:0;display:flex;flex-direction:column}",
    "#qpanel.qd .qdpic{min-height:0;border-radius:12px;overflow:hidden;max-width:none;width:100%;margin:0;align-self:stretch;flex:none}#qpanel.qd.qd-right,#qpanel.qd.qd-left{grid-template-rows:minmax(0,1fr);align-content:stretch}#qpanel.qd .qdpic .qimg{width:100%;height:100%;max-height:none;min-height:180px;object-fit:cover;border-radius:12px}#qpanel.qd .qdpic .qimg.contain{object-fit:contain}",
    "#qpanel.qd.qd-right{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}#qpanel.qd.qd-right .qdpic{grid-column:2;grid-row:1}#qpanel.qd.qd-right .qdcol{grid-column:1;grid-row:1}",
    "#qpanel.qd.qd-left{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}#qpanel.qd.qd-left .qdpic{grid-column:1;grid-row:1}#qpanel.qd.qd-left .qdcol{grid-column:2;grid-row:1}",
    "#qpanel.qd.qd-top{grid-template-columns:minmax(0,1fr)}#qpanel.qd.qd-top .qdpic .qimg{max-height:min(32vh,260px);min-height:0}",
    "#qpanel.qd.qd-card{position:relative;overflow:hidden;grid-template-columns:minmax(0,1fr);padding:clamp(18px,5vw,56px)}#qpanel.qd.qd-card .qdpic{position:absolute;inset:0;border-radius:0}#qpanel.qd.qd-card .qdpic .qimg{border-radius:0}",
    "#qpanel.qd.qd-card .qdcol{position:relative;z-index:1;background:#fff;color:#141414;border-radius:16px;padding:clamp(18px,3vw,32px);max-width:720px;width:100%;justify-self:center;box-shadow:0 14px 40px rgba(0,0,0,.22)}",
    "@media (max-width:640px){#qpanel.qd.qd-right,#qpanel.qd.qd-left{grid-template-columns:minmax(0,1fr)}#qpanel.qd.qd-right .qdpic,#qpanel.qd.qd-left .qdpic{grid-column:1;grid-row:1}#qpanel.qd.qd-right .qdcol,#qpanel.qd.qd-left .qdcol{grid-column:1;grid-row:2}#qpanel.qd .qdpic .qimg{min-height:0;max-height:30vh}}",
    "body.a11y #qpanel.qd.qd{display:block}body.a11y #qpanel.qd .qdpic{position:static;margin-bottom:14px}body.a11y #qpanel.qd .qdpic .qimg{max-height:30vh}body.a11y #qpanel.qd.qd-card .qdcol{box-shadow:none;padding:0}",
    "@media (forced-colors:active){#qpanel.qd.qd-card .qdcol{border:2px solid CanvasText}}",
  ].join("\n") + "\n";
  var M1_ICDOC = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7 3h7l4 4v14H7z'/%3E%3Cpath d='M14 3v4h4'/%3E%3Cpath d='M10 12h5M10 16h5'/%3E%3C/svg%3E\")", M1_ICLNK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1'/%3E%3Cpath d='M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'/%3E%3C/svg%3E\")", M1_ICRPL = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 11a8 8 0 1 0-2.3 5.7'/%3E%3Cpath d='M20 4v7h-7'/%3E%3C/svg%3E\")";
  var C4_ICEYE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E\")", C4_ICBOOK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z'/%3E%3C/svg%3E\")";
  var M1_CSS = [
    "@keyframes lz-luz{0%{background-position:160% 0}22%,100%{background-position:-60% 0}}",
    "#bar{--bh:44px}@media (max-width:600px){#bar{--bh:40px}}@media (max-width:420px){#bar{--bh:36px}}",
    ":is(#controls,#navb) #prev,:is(#controls,#navb) #next,#a11y{border-radius:999px}#controls #exit{border-radius:50%;min-width:var(--bh,44px);padding:0}",
    "#qpanel .qbtn,#lslide .lbtn,#lslide .fdb{min-height:44px}",
    ":where(.arw,.arr){display:inline-block}.arw,.arr{transition:transform .18s ease-out}",
    ":is(button,a):is(:hover,:focus-visible) .arwf,:is(button,a):is(:hover,:focus-visible) .arr{transform:translateX(4px)}:is(button,a):is(:hover,:focus-visible) .arwb{transform:translateX(-4px)}",
    "body:not(.a11y) :is(:is(#controls,#navb) #next:not(.soft),#qpanel .qbtn.cvgo,#qpanel .qbtn.rfinbtn,#qpanel .qbtn:not(.ghost):has(>.arwf),#qpanel .qbtn:not(.ghost):has(>.arr)){position:relative;isolation:isolate;overflow:hidden;transition:box-shadow .2s ease-out,border-color .14s,filter .15s}",
    "body:not(.a11y) :is(:is(#controls,#navb) #next:not(.soft),#qpanel .qbtn.cvgo,#qpanel .qbtn.rfinbtn,#qpanel .qbtn:not(.ghost):has(>.arwf),#qpanel .qbtn:not(.ghost):has(>.arr))::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(110deg,transparent 42%,rgba(255,255,255,.26) 50%,transparent 58%) no-repeat;background-size:220% 100%;background-position:160% 0;animation:lz-luz 10s ease-in-out .6s infinite}",
    "body:not(.a11y) :is(:is(#controls,#navb) #next:not(.soft),#qpanel .qbtn.cvgo,#qpanel .qbtn.rfinbtn,#qpanel .qbtn:not(.ghost):has(>.arwf),#qpanel .qbtn:not(.ghost):has(>.arr)):hover:not(:disabled):not([aria-disabled=\"true\"]){filter:none;border-color:transparent;background-image:linear-gradient(var(--lz-hv,rgba(0,0,0,.1)),var(--lz-hv,rgba(0,0,0,.1)));box-shadow:0 6px 16px -10px color-mix(in srgb,var(--accent,#3f4a0b) 70%,transparent)}",
    "body:not(.a11y) :is(.vtr,.autr)>summary{display:inline-flex;align-items:center;position:relative;list-style:none;box-sizing:border-box;min-height:44px;padding:6px 18px 6px 48px;margin:6px 0;border:1px solid #dcdddc;border-radius:999px;background:#fff;color:#191919;box-shadow:0 1px 2px rgba(25,25,25,.06);transition:transform .16s ease-out,border-color .16s,box-shadow .16s}",
    "body:not(.a11y) :is(.vtr,.autr)>summary::-webkit-details-marker{display:none}",
    "body:not(.a11y) :is(.vtr,.autr)>summary::before,body:not(.a11y) #lslide a.lbtn::before,body:not(.a11y) #qpanel .gb.gagain::before{content:'';position:absolute;left:6px;top:50%;width:32px;height:32px;margin-top:-16px;border-radius:50%;background:color-mix(in srgb,var(--accent,#3f4a0b) 22%,#fff)}",
    "body:not(.a11y) :is(.vtr,.autr)>summary::after,body:not(.a11y) #lslide a.lbtn::after,body:not(.a11y) #qpanel .gb.gagain::after{content:'';position:absolute;left:14px;top:50%;width:16px;height:16px;margin-top:-8px;background:var(--accent-text,#23633d);-webkit-mask:" + M1_ICDOC + " center/contain no-repeat;mask:" + M1_ICDOC + " center/contain no-repeat}",
    "body:not(.a11y) #lslide a.lbtn::after{-webkit-mask-image:" + M1_ICLNK + ";mask-image:" + M1_ICLNK + "}body:not(.a11y) #qpanel .gb.gagain::after{-webkit-mask-image:" + M1_ICRPL + ";mask-image:" + M1_ICRPL + "}",
    "body:not(.a11y) #lslide a.lbtn{position:relative;padding:calc(8 * var(--k)) calc(18 * var(--k)) calc(8 * var(--k)) 48px;border:1px solid #dcdddc;background:#fff;color:#191919;font-weight:600;box-shadow:0 1px 2px rgba(25,25,25,.06);transition:transform .16s ease-out,border-color .16s,box-shadow .16s}body:not(.a11y) #lslide a.lbtn .arwf{color:#505650}",
    "body:not(.a11y) #qpanel .gb.gagain{position:relative;padding-left:48px}",
    "body:not(.a11y) #lslide .fdb{border:1px solid #dcdddc;background:#fff;color:#191919;font-weight:600;padding-left:6px;box-shadow:0 1px 2px rgba(25,25,25,.06);transition:transform .16s ease-out,border-color .16s,box-shadow .16s}body:not(.a11y) #lslide .fdb svg{box-sizing:border-box;width:32px;height:32px;padding:8px;border-radius:50%;background:color-mix(in srgb,var(--accent,#3f4a0b) 22%,#fff);color:var(--accent-text,#23633d)}",
    "@container (max-width:380px){body:not(.a11y) #lslide .fdb{padding:0}}",
    "body:not(.a11y) #lslide .autr>summary{display:inline-flex;width:auto;color:#191919}",
    "body:not(.a11y) #lslide .autr>summary::after,body:not(.a11y) #lslide .autr[open]>summary::after{width:16px;height:16px;border:0;transform:none}",
    "body:not(.a11y) #menubtn>span[aria-hidden],body:not(.a11y) #a11y .a11yic{display:inline-grid;place-items:center;box-sizing:border-box;width:26px;height:26px;padding:5px;border-radius:50%;background:color-mix(in srgb,var(--accent,#3f4a0b) 22%,#fff);color:var(--accent-text,#23633d);line-height:1}",
    "body:not(.vpg):has(:is(#controls,#navb) #next.finish:not([hidden])) #qpanel .rfinbtn{display:none}",
    "#texttoggle,#lslide .vtxt{min-height:44px}",
    "body:not(.a11y) :is(:is(.vtr,.autr)>summary,#lslide a.lbtn,#lslide .fdb):hover{transform:translateY(-1px);border-color:#747974;box-shadow:0 8px 20px -10px rgba(25,25,25,.4)}",
    "#qpanel .rvtry,#qpanel .qnext{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:14px}#qpanel .qatt{margin-left:auto;font-size:max(14px,.875em);color:#4b5563}",
    "#qpanel :is(.rvsee,.rvsecs){display:inline-flex;align-items:center;gap:10px}#qpanel :is(.rvseeic,.rvsecsic){display:inline-block;flex:none;width:16px;height:16px;background:currentColor;-webkit-mask:" + C4_ICEYE + " center/contain no-repeat;mask:" + C4_ICEYE + " center/contain no-repeat}#qpanel .rvsecsic{-webkit-mask-image:" + C4_ICBOOK + ";mask-image:" + C4_ICBOOK + "}",
    "body:not(.a11y) #qpanel :is(.rvsee,.rvsecs){position:relative;padding-left:48px;background:#fff;color:#191919;border:1px solid #dcdddc}body:not(.a11y) #qpanel :is(.rvsee,.rvsecs)::before{content:'';position:absolute;left:6px;top:50%;width:32px;height:32px;margin-top:-16px;border-radius:50%;background:color-mix(in srgb,var(--accent,#3f4a0b) 22%,#fff)}body:not(.a11y) #qpanel :is(.rvseeic,.rvsecsic){position:absolute;left:14px;top:50%;margin-top:-8px;background:var(--accent-text,#23633d)}",
    "@media (forced-colors:active){#qpanel :is(.rvseeic,.rvsecsic){forced-color-adjust:none;background:ButtonText!important}#qpanel :is(.rvsee,.rvsecs)::before{background:Canvas!important}}",
    "@media (prefers-reduced-motion:reduce){.arw,.arr,:is(button,a,summary),:is(button,a)::before,:is(button,a)::after{transition:none!important;animation:none!important}:is(button,a,summary):hover,:is(button,a):focus-visible,:is(button,a):is(:hover,:focus-visible) :is(.arwf,.arwb,.arr){transform:none!important}}",
    "body.a11y .arw,body.a11y .arr{transition:none}body.a11y :is(button,a):is(:hover,:focus-visible) :is(.arwf,.arwb,.arr){transform:none}",
    "@media (forced-colors:active){"+"body:not(.a11y) :is(:is(#controls,#navb) #next:not(.soft),#qpanel .qbtn.cvgo,#qpanel .qbtn.rfinbtn,#qpanel .qbtn:not(.ghost):has(>.arwf),#qpanel .qbtn:not(.ghost):has(>.arr))::after{display:none}"+"body:not(.a11y) :is(:is(#controls,#navb) #next:not(.soft),#qpanel .qbtn.cvgo,#qpanel .qbtn.rfinbtn,#qpanel .qbtn:not(.ghost):has(>.arwf),#qpanel .qbtn:not(.ghost):has(>.arr)):hover{background-image:none}}",
    "@media (forced-colors:active){:is(.vtr,.autr)>summary::before,:is(.vtr,.autr)>summary::after,#lslide a.lbtn::before,#qpanel .gb.gagain::before{forced-color-adjust:none;background:Canvas}:is(.vtr,.autr)>summary::after,#lslide a.lbtn::after,#qpanel .gb.gagain::after{background:ButtonText}}",
    ":is(#controls,#navb) button,#bar #menubtn,#bar #a11y,#menubtn,#a11y,#foot>button,#brnote .brtry{min-height:44px!important;min-width:44px}",
    ".hspin::before{content:'';position:absolute;left:50%;top:50%;width:max(46px,100%);height:max(46px,100%);transform:translate(-50%,-50%)}",
    ".xarr{width:44px;height:44px;min-width:44px}.xgap{min-height:44px}.xsel,.xin{min-height:44px}",
    "#lslide .lstp .sx{min-width:44px!important;min-height:44px!important}.hsx{width:44px;height:44px}.igx{width:44px;height:44px}",
    ".mv .open{display:inline-flex;align-items:center;box-sizing:border-box;min-height:44px;padding:4px 12px}",
    "#lslide .aud input[type=range]{height:44px}",
    ".qbtn,#lslide .lquiz .qbtn,.qopt,#lslide .lquiz .qopt{min-height:44px;box-sizing:border-box}",
    ".vpill{min-height:44px;box-sizing:border-box}",
    ":is(.vtr,.autr)>summary{min-height:44px!important;box-sizing:border-box}.a11yoff{min-height:44px;box-sizing:border-box}"
  ].join("\n") + "\n";
  var LZA_OFF = ".lza-f,.lza-s,#lslide .lc.lza-fade,#lslide .lc.lza-up,#lslide .lc.lza-zoom{animation:none!important}";
  var ANIM_CSS = [
    "@keyframes lza-fade{from{opacity:0}}@keyframes lza-up{from{opacity:0;transform:translateY(28px)}}@keyframes lza-zoom{from{opacity:0;transform:scale(.88)}}",
    "@keyframes lza-sl{from{opacity:0;transform:translateX(32px)}}@keyframes lza-slb{from{opacity:0;transform:translateX(-32px)}}",
    "#lslide .lc.lza-fade{animation:lza-fade .35s ease-out backwards}#lslide .lc.lza-up{animation:lza-up .4s cubic-bezier(.2,.7,.3,1) backwards}#lslide .lc.lza-zoom{animation:lza-zoom .35s cubic-bezier(.2,.7,.3,1) backwards}",
    "#lslide .lc.lza-fade:focus-within,#lslide .lc.lza-up:focus-within,#lslide .lc.lza-zoom:focus-within{animation:none}",
    ".lza-f{animation:lza-fade .3s ease-out}.lza-s{animation:lza-sl .3s cubic-bezier(.2,.7,.3,1)}.lza-s.lza-b{animation-name:lza-slb}#stage.lza-clip{overflow-x:hidden}",
    "body.a11y " + LZA_OFF.replace(/,/g, ",body.a11y "),
    "@media (prefers-reduced-motion:reduce){" + LZA_OFF + "}",
    "@media (forced-colors:active){" + LZA_OFF + "}"
  ].join("\n") + "\n";
  function gameCols(theme, accent) {
    var bg = theme ? theme.bg.toLowerCase() : "#ffffff", dark = luminance(bg) < 0.2 && contrast(bg, "#ffffff") >= 4.5, pr = (theme ? theme.primary : accent).toLowerCase(), g;
    function fit(c, against, min) { g = 0; while (against.some(function (x) { return contrast(c, x) < min; }) && g++ < 40) { c = dark ? lighten(c, 0.12) : darken(c, 0.9); } return against.some(function (x) { return contrast(c, x) < min; }) ? dark ? "#ffffff" : "#000000" : c; }
    var up = 0.12, w7 = 0.07; while (dark && up > 0.005 && contrast(lighten(bg, up), "#ffffff") < 4.6) { up -= 0.01; } while (dark && w7 > 0.005 && contrast(mixHex(bg, "#ffffff", w7), "#ffffff") < 4.6) { w7 -= 0.01; }
    var sf = dark ? lighten(bg, Math.max(0, up)) : "#ffffff", tx = fit(theme ? theme.text.toLowerCase() : "#1d1d1b", [bg, sf], 7), no = mixHex(bg, tx, Math.max(0, w7));
    var bd = fit(mixHex(bg, tx, 0.45), [bg, sf], 3.2), sub = fit(mixHex(tx, bg, 0.26), [bg, sf], 4.7), nt = fit(mixHex(tx, bg, 0.5), [bg, no], 4.5);
    var ko = "#77756e", best = 0;
    for (var i = 0; i <= 12; i++) { var c = mixHex("#77756e", "#24231f", i / 12), m = Math.min(contrast(c, pr), contrast(c, tx), contrast(c, bg)); if (m > best + 0.01) { best = m; ko = c; } }
    return { bg: bg, sf: sf, tx: tx, sub: sub, bd: bd, no: no, nt: nt, ln: mixHex(bg, tx, 0.2), ko: ko, kt: "#ffffff" };
  }
  function gameVeil(theme, fpre, veil) {
    var c = gameCols(theme, theme.primary), ov = veil ? [veil[0] ? "#141414" : "#ffffff", veil[1]] : ["#ffffff", 0], a = 0;
    var worst = fpre ? [mixHex(c.bg, theme.secondary, 0.3), theme.secondary, theme.primary] : [mixHex("#000000", ov[0], ov[1]), mixHex("#ffffff", ov[0], ov[1])];
    while (a < 0.95 && worst.some(function (w) { return contrast(c.tx, mixHex(w, c.bg, a)) < (fpre ? 5.5 : 8); })) { a += 0.05; }
    return a;
  }
  function gameVars(theme, accent, data) {
    var c = gameCols(theme, accent), v = ":root{" + Object.keys(c).map(function (k) { return "--g-" + k + ":" + c[k]; }).join(";") + "}\n";
    if (c.sf !== "#ffffff" && contrast(lighten(c.bg, 0.28), "#ffffff") < 4.6) { v += "body:not(.a11y) #qpanel.gm .qbtn.ghost{background:var(--g-sf);color:var(--g-tx);border-color:var(--g-bd)}\n"; }
    var s = theme && data && data.slides.filter(function (x) { return x.type === "game" && x.bgSrc; })[0];
    if (s) { v += "body:not(.a11y) #qpanel.gbg{--g-sub:" + c.tx + ";--g-vl:" + c.bg + ("0" + Math.round(gameVeil(theme, !!s.fpre, Array.isArray(s.veil) ? s.veil : null) * 255).toString(16)).slice(-2) + "}\n"; }
    return v;
  }
  var GS_OUT = ":is(#controls,#navb) #next.gstop{background:#fff;color:var(--accent-text);border-color:var(--accent-text);box-shadow:inset 0 0 0 1px var(--accent-text)}body:not(.a11y) :is(#controls,#navb) #next.gstop{color:var(--chr-ac,var(--accent-text));border-color:var(--chr-ac,var(--accent-text));box-shadow:inset 0 0 0 1px var(--chr-ac,var(--accent-text));background:var(--chr-bg,#fff)}body:not(.a11y) :is(#controls,#navb) #next.gstop::after{display:none}body:not(.a11y) :is(#controls,#navb) #next.gstop:hover{background-image:linear-gradient(rgba(127,127,127,.12),rgba(127,127,127,.12))}body :is(#controls,#navb) #next.gstop.gstop:hover{box-shadow:inset 0 0 0 1px var(--chr-ac,var(--accent-text));border-color:var(--chr-ac,var(--accent-text))}";
  var GAME_CSS = [
    "html body #qpanel.gm.gm{container-type:inline-size;box-shadow:none;border-radius:14px;padding:clamp(14px,3vw,32px) clamp(12px,3.2vw,36px);gap:0;justify-content:flex-start}",
    "html body #qpanel.gm.gm.gm{--gu:1;--gf:1;container-type:normal;margin:auto;max-height:none;overflow:visible;overflow:clip;flex:none;background:var(--g-bg) center/cover no-repeat;color:var(--g-tx);font-family:var(--f-body,inherit);font-size:16px;padding:calc(44px * var(--gu)) calc(56px * var(--gu));border-radius:8px}",
    "body:not(.a11y) #qpanel.gm:not(.it)>*{animation:none}",
    "html body.a11y #qpanel.gm.gm.gm{background-image:none!important;--g-bg:#fff;--g-sf:#fff;--g-tx:#000;--g-sub:#1f1f1f;--g-bd:#000;--g-no:#f0f0f0;--g-nt:#595959;--g-ln:#767676;--g-ko:#4d4d4d;--g-kt:#fff}",
    "#qpanel.gm .grow{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;margin:auto 0;width:100%}",
    "#qpanel.gm.gw .grow{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:calc(88px * var(--gu));align-items:center}",
    "#qpanel.gm.gw .gpi{align-self:stretch}",
    "#qpanel.gm .gtx{display:flex;flex-direction:column;min-width:0}",
    "#qpanel.gm .gtx>*{flex:none}",
    "#qpanel.gm :is(p,h2,h3){margin:0;line-height:1.45;overflow-wrap:break-word}",
    "#qpanel.gm .gti{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(26px,calc(40px * var(--gu) * var(--gf)));line-height:1.12;margin-bottom:16px}",
    "#qpanel.gm .gin{font-size:max(16px,calc(19px * var(--gu) * var(--gf)));margin-bottom:14px;max-width:44ch}",
    "#qpanel.gm .gno{font-size:15px;color:var(--g-sub)}",
    "#qpanel.gm .gimg{flex:none;height:var(--gih,170px);margin-bottom:16px;border-radius:calc(var(--gr,12) * 1px);overflow:hidden;background:var(--g-no)}",
    "#qpanel.gm.gw .gimg{flex:1 1 0;height:auto;min-height:var(--gim,110px);position:relative}",
    "#qpanel.gm .gimg img{display:block;width:100%;height:100%;object-fit:cover}#qpanel.gm.gw .gimg img{position:absolute;inset:0;height:100%}#qpanel.gm .gimg img.contain{object-fit:contain}",
    "#qpanel.gm .gkk{font-size:max(15px,calc(18px * var(--gu) * var(--gf)));color:var(--g-sub);margin-bottom:calc(12px * var(--gf))}#qpanel.gm .gkk b{color:var(--g-tx)}",
    "#qpanel.gm .gdef{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(16px,calc(30px * var(--gu) * var(--gf)));line-height:1.25}",
    "#qpanel.gm-c .gdef{font-size:max(16px,calc(27px * var(--gu) * var(--gf)))}#qpanel.gm .gpi .gdef{font-size:max(16px,calc(25px * var(--gu) * var(--gf)))}",
    "#qpanel.gm .qactions{gap:12px;margin-top:calc(18px * var(--gf))}",
    "#qpanel.gm-r .gfo{margin-top:calc(22px * var(--gf))}#qpanel.gm-r .glb{display:block;font-size:15px;font-weight:600;margin-bottom:6px}",
    "#qpanel.gm-r .ginp{display:block;width:100%;box-sizing:border-box;min-height:52px;border:1.5px solid var(--g-bd);border-radius:calc(min(var(--gr,12),16) * 1px);background:var(--g-sf);color:var(--g-tx);font:inherit;font-size:18px;padding:10px 16px}",
    "#qpanel.gm-r .ginp[aria-invalid=true]{border-color:var(--g-tx);box-shadow:inset 0 0 0 1.5px var(--g-tx)}",
    "#qpanel.gm :focus-visible{outline:3px solid var(--g-tx);outline-offset:3px}#qpanel.gm [tabindex='-1']:focus-visible{outline-offset:6px}",
    "#qpanel.gm .gms{display:flex;flex-direction:column;gap:6px;margin-top:14px}#qpanel.gm .gms:empty{display:none}#qpanel.gm .gmsg{font-size:max(15px,calc(17px * var(--gf)));line-height:1.4}",
    "#qpanel.gm .glink{background:none;border:0;padding:0;min-height:24px;color:inherit;text-decoration:underline;text-underline-offset:3px;font:inherit;font-weight:600;cursor:pointer;text-align:left}",
    "#qpanel.gm-r .gside{display:flex;flex-direction:column;align-items:center;gap:calc(20px * var(--gu));min-width:0}",
    "#qpanel.gm-r .gring{position:relative;width:var(--gb,min(100%,340px));aspect-ratio:1;container-type:inline-size;flex:none;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700)}",
    "#qpanel.gm-r .gz,#qpanel.gm-r .gzl{position:absolute;width:8.4%;aspect-ratio:1;margin:-4.2% 0 0 -4.2%;display:grid;place-items:center;font-size:max(14px,3.5cqw);line-height:1}",
    "#qpanel.gm-r .gz b,#qpanel.gm-r .gzl b{font-weight:inherit;position:relative;top:calc(var(--gcy,0) * 1em)}",
    "#qpanel.gm-r .gz{z-index:1;border-radius:50%;box-sizing:border-box;background:var(--g-sf);color:var(--g-tx)}",
    "#qpanel.gm-r .gz.pe{border:1.5px solid var(--g-bd)}#qpanel.gm-r .gz.no{background:var(--g-no);color:var(--g-nt);font-weight:400}",
    "#qpanel.gm-r .gz.ok,#qpanel.gm .gdot.ok{background:var(--accent);color:var(--on-accent)}#qpanel.gm-r .gz.ko,#qpanel.gm .gdot.ko{background:var(--g-ko);color:var(--g-kt)}",
    "#qpanel.gm-r .gmark{position:absolute;inset:0;z-index:2}#qpanel.gm-r .gmark i{position:absolute;left:50%;top:5.8%;width:11.6%;aspect-ratio:1;margin:-5.8% 0 0 -5.8%;border-radius:50%;background:var(--g-tx)}",
    "#qpanel.gm-r .gzl{z-index:3;color:var(--g-bg);font-size:max(14px,4cqw)}",
    "#qpanel.gm-r .ghub{position:absolute;left:50%;top:50%;width:60%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;text-align:center;z-index:1}",
    "#qpanel.gm-r .ghub b{display:block;height:calc(var(--gch,.7) * 1em);line-height:calc(var(--gch,.7) * 1em);font-size:max(14px,22cqw);font-weight:inherit;white-space:nowrap}#qpanel.gm-r .ghub b span{position:relative;top:calc(var(--gcy,0) * 1em)}",
    "#qpanel.gm-r .ghub p{font-family:var(--f-body,inherit);font-weight:400;font-size:max(14px,3.4cqw);line-height:1.2;color:var(--g-sub);margin-top:5cqw}#qpanel.gm-r .gendr .ghub p{font-size:max(14px,4cqw);color:var(--g-tx)}",
    "#qpanel.gm .glg{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 22px;justify-content:center;font-size:16px;line-height:1.35}",
    "#qpanel.gm .glg li{display:inline-flex;align-items:center;gap:8px}#qpanel.gm .gdot{flex:none;width:18px;height:18px;border-radius:50%;box-sizing:border-box}#qpanel.gm .gdot.pe{background:var(--g-sf);border:1.5px solid var(--g-bd)}#qpanel.gm .glg b{display:inline-block}",
    "#qpanel.gm .gend{display:flex;flex-direction:column;align-items:center;text-align:center;margin:auto 0;gap:calc(16px * var(--gu))}#qpanel.gm .gend .qactions{justify-content:center;margin-top:0}#qpanel.gm .gendt{font-size:max(17px,calc(20px * var(--gu)));line-height:1.35}#qpanel.gm .gendt:focus{outline:none}",
    "#qpanel.gm-c .gtx .gendt{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(26px,calc(42px * var(--gu) * var(--gf)));line-height:1.12;margin-bottom:14px}",
    "#qpanel.gm .glist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:calc(8px * var(--gf));text-align:left;font-size:max(14px,calc(16px * var(--gf)));line-height:1.35}#qpanel.gm .glist li span{color:var(--g-sub)}#qpanel.gm .gans{margin-top:4px;width:100%}",
    "#qpanel.gm .gh4{font-size:max(17px,calc(20px * var(--gu)));font-weight:700;margin-bottom:10px;text-align:left}",
    "#qpanel.gm-c .gopts{display:flex;flex-direction:column;gap:calc(8px * var(--gf));margin-top:calc(20px * var(--gf))}",
    "#qpanel.gm-c .gopt{position:relative;display:flex;align-items:center;gap:14px;min-height:max(44px,calc(52px * var(--gf)));box-sizing:border-box;border-radius:calc(min(var(--gr,12),16) * 1px);background:var(--g-sf);box-shadow:inset 0 0 0 1.5px var(--g-bd);padding:6px 18px;font-size:max(16px,calc(17px * var(--gf)));line-height:1.3;cursor:pointer}",
    "#qpanel.gm-c .gol{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);flex:none}#qpanel.gm-c .got{flex:1;min-width:0;overflow-wrap:anywhere}#qpanel.gm-c .gotag{flex:none;font-size:14px;font-weight:600}",
    "#qpanel.gm-c .gopt:not([aria-disabled]):hover{box-shadow:inset 0 0 0 1.5px var(--g-tx)}#qpanel.gm-c .gopt.sel,#qpanel.gm-c .gopt.sel:hover{box-shadow:inset 0 0 0 3px var(--g-tx);font-weight:700}",
    "#qpanel.gm-c .gopt[aria-disabled]{cursor:default}#qpanel.gm-c .gopt.off{background:none;box-shadow:inset 0 0 0 1px var(--g-ln)}#qpanel.gm-c .gopt.off>*{visibility:hidden}#qpanel.gm-c .gopt.ok{background:var(--accent);color:var(--on-accent);box-shadow:inset 0 0 0 3px var(--g-tx);font-weight:700}#qpanel.gm-c .gopt.ko{background:var(--g-ko);color:var(--g-kt);box-shadow:none;font-weight:700}",
    "#qpanel.gm-c .gbl{position:absolute;inset:0;display:flex;align-items:center;gap:14px;padding:6px 18px;border-radius:inherit;background:var(--accent);color:var(--on-accent);box-shadow:inset 0 0 0 3px var(--g-tx);font-weight:700}",
    "#qpanel.gm-c .gside{min-width:0}#qpanel.gm-c .gpath{position:relative;width:max-content;max-width:100%;margin:0 auto;font-size:max(14px,min(18px,calc(var(--gst,48px) * .42)))}",
    "#qpanel.gm-c .gpath>i{position:absolute;left:calc(var(--gd,40px) * .7);margin-left:-1px;width:2px;top:calc(var(--gst,48px) / 2);bottom:calc(var(--gst,48px) / 2);background:var(--g-ln)}#qpanel.gm-c .gpath>i.gfil{width:4px;margin-left:-2px;background:var(--accent);transform-origin:bottom}",
    "#qpanel.gm-c .gsteps{list-style:none;margin:0;padding:0;position:relative}#qpanel.gm-c .gst{display:flex;align-items:center;height:var(--gst,48px);line-height:1.2}",
    "#qpanel.gm-c .gnc{flex:none;width:calc(var(--gd,40px) * 1.4);display:grid;place-items:center;position:relative;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700)}",
    "#qpanel.gm .gn{width:var(--gd,40px);height:var(--gd,40px);border-radius:50%;box-sizing:border-box;display:grid;place-items:center;background:var(--g-sf);border:1.5px solid var(--g-bd);color:var(--g-tx);font-size:max(14px,calc(var(--gd,40px) * .42));line-height:1;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-style:normal}",
    "#qpanel.gm .gn.ok{background:var(--accent);color:var(--on-accent);border-color:transparent;background-clip:border-box}#qpanel.gm .gn.ko{background:var(--g-ko);color:var(--g-kt);border-color:transparent}",
    "#qpanel.gm-c .gcur{position:absolute;z-index:2;left:0;width:calc(var(--gd,40px) * 1.4);height:calc(var(--gd,40px) * 1.4);margin-top:calc((var(--gst,48px) - var(--gd,40px) * 1.4) / 2);border-radius:50%;background:var(--g-tx);color:var(--g-bg);display:grid;place-items:center;font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(14px,calc(var(--gd,40px) * .54));line-height:1}",
    "#qpanel.gm-c .gcur.gq{display:none}#qpanel.gm-c .gp{position:relative;min-width:var(--gpw,5.2em);margin-left:12px;font-variant-numeric:tabular-nums}#qpanel.gm-c .gst.sg .gp,#qpanel.gm-c .gst.cur .gp{font-weight:700}#qpanel.gm-c .gst.cur .gp{font-size:1.15em;min-width:calc(var(--gpw,5.2em) / 1.15)}",
    "#qpanel.gm-c .gexw{flex:none;width:7em;margin-left:10px;white-space:nowrap;font-size:max(14px,.88em)}#qpanel.gm-c .gex{color:var(--g-sub)}#qpanel.gm-c .gsec{display:inline-block;padding:5px 12px;border-radius:999px;background:var(--accent);color:var(--on-accent);font-weight:700}",
    "#qpanel.gm-c .gp .gbl{inset:-7px auto -7px -10px;padding:0 10px;border-radius:10px;box-shadow:none}",
    "#qpanel.gm-c .gmb{display:none;flex-wrap:wrap;gap:6px 4px;align-items:center;justify-content:space-between;--gd:26px}#qpanel.gm-c .gmb .gn.act{width:38px;height:38px;font-size:16px;background:var(--g-tx);border-color:var(--g-tx);color:var(--g-bg)}#qpanel.gm-c .gstk{display:none;margin-top:10px;font-size:15px;color:var(--g-sub)}#qpanel.gm-c .gstk b{position:relative;color:var(--g-tx)}#qpanel.gm-c .gstk .gbl{inset:-3px -6px;padding:0 6px;border-radius:8px;box-shadow:none;justify-content:center}",
    "#qpanel.gm .gfx{position:absolute;z-index:4;pointer-events:none;opacity:0}#qpanel.gm .gfx.w{border-radius:50%;border:5px solid var(--accent);box-sizing:border-box}",
    "html body #qpanel.gm.gm.gm:not(.gw){padding:18px 16px calc(22px + var(--gpb,0px));margin:0 auto;align-self:flex-start}body:not(.a11y) #qpanel.gm:not(.gw) .gside,#qpanel.gm-c:not(.gw) .gside{order:-1}#qpanel.gm.gm:not(.gw) .gi0 .gside{order:0}#qpanel.gm-r:not(.gw) .gside{gap:12px}#qpanel.gm:not(.gw) .glg{font-size:14px;gap:4px 14px}#qpanel.gm:not(.gw) .gdot{width:15px;height:15px}",
    "#qpanel.gm:not(.gw) .gdef{font-size:20px}#qpanel.gm-c:not(.gw) .gpath{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#qpanel.gm-c:not(.gw) .gmb{display:flex}#qpanel.gm-c:not(.gw) .gstk{display:block}#qpanel.gm-c:not(.gw) .gopt.off{display:none}#qpanel.gm:not(.gw) .grow{align-content:start;margin:0 0 auto}",
    "body.a11y #qpanel.gm:not(.gw) .gdef{font-size:24px}body.a11y #qpanel.gm :is(.gkk,.gmsg,.gopt,.glist,.gin,.gno,.gstk,.glg){font-size:19px}",
    "body.a11y #qpanel.gm .gimg{height:auto;overflow:visible;background:none;border-radius:0}body.a11y #qpanel.gm .gimg img{width:auto;max-width:100%;height:auto;max-height:min(340px,max(45vh,180px));margin:0 auto;object-fit:contain;border-radius:calc(min(var(--gr,12),16) * 1px)}",
    "body.a11y #qpanel.gm-r .gz{font-size:max(14px,4.6cqw)}body.a11y #qpanel.gm-r .gz:not(.no){font-weight:700}body.a11y #qpanel.gm-r .gzl{font-size:max(14px,5cqw)}body.a11y #qpanel.gm-r .ghub p{font-size:max(15px,4cqw)}",
    "body.a11y #qpanel.gm-c .gmb{--gd:48px;gap:8px}body.a11y #qpanel.gm-c .gmb .gn{font-size:22px}body.a11y #qpanel.gm-c .gmb .gn.act{width:60px;height:60px;font-size:28px}body.a11y #qpanel.gm-c .gstk{font-size:24px;margin-top:12px}@media (forced-colors:none){body.a11y #qpanel.gm-c .gmb .gn{border-width:2px}}",
    "@media (max-width:639px){body.a11y #qpanel.gm-c .gmb{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));justify-items:center;gap:10px 4px}body.a11y #qpanel.gm-c .gmb .gn{width:min(48px,100%);height:auto;aspect-ratio:1}body.a11y #qpanel.gm-c .gmb .gn.act{width:min(52px,108%);height:auto;font-size:26px;margin:0 -4%}}",
    "@media (min-width:640px) and (max-width:999px){body.a11y #qpanel.gm-c .gmb:has(.gn:nth-child(11)){display:grid;grid-template-columns:repeat(8,minmax(0,1fr));justify-items:center}}",
    "@media (min-width:1000px) and (min-height:600px){body.a11y #qpanel.gm-r .grow:not(.gi0){grid-template-columns:minmax(0,1fr) 440px;gap:36px;align-items:start}body.a11y #qpanel.gm-r .grow:not(.gi0) .gring{width:440px}" +
      "body.a11y #qpanel.gm-c .gpi{display:grid;grid-template-columns:minmax(0,1fr) 400px;grid-template-rows:auto auto 1fr;column-gap:32px;align-items:start}body.a11y #qpanel.gm-c .gpi>*{grid-column:1}body.a11y #qpanel.gm-c .gpi>.gimg{grid-column:2;grid-row:1/span 3;align-self:center;margin:0}body.a11y #qpanel.gm-c .gpi>:is(.qactions,.gms){grid-column:1/-1}}",
    "#qpanel.gm :focus{scroll-margin:8px}#qpanel.gm-c .qactions.j1{gap:8px}#qpanel.gm-c .qactions.j1 .qbtn{padding-left:14px;padding-right:14px}#qpanel.gm-c .qactions.j2{gap:6px}#qpanel.gm-c .qactions.j2 .qbtn{padding-left:9px;padding-right:9px}#qpanel.gm-c .qactions.j3{display:grid;grid-template-columns:repeat(2,minmax(0,max-content));align-items:stretch;gap:10px}#qpanel.gm-c .qactions.j3.t{grid-template-columns:minmax(0,1fr)}#qpanel.gm-c .qactions.j3 .qbtn{width:100%;justify-content:center;text-align:center}",
    "@media (forced-colors:active){#qpanel.gm-r .gz,#qpanel.gm .gn{border:1px solid CanvasText;forced-color-adjust:auto}#qpanel.gm-r .gz.no{border:0;color:GrayText}#qpanel.gm :is(.gz,.gdot,.gn).ok{border:4px double CanvasText}#qpanel.gm :is(.gz,.gdot,.gn).ko{border:2px dashed CanvasText}#qpanel.gm-r .gmark i,#qpanel.gm-c .gcur,#qpanel.gm-c .gmb .gn.act{background:Canvas;border:4px solid Highlight;box-sizing:border-box;color:CanvasText}#qpanel.gm-r .gzl{color:CanvasText}#qpanel.gm-c .gopt{border:1px solid CanvasText}#qpanel.gm-c .gopt.off{border:1px dotted GrayText}#qpanel.gm-c .gopt.sel{border:4px solid Highlight}#qpanel.gm-c .gopt.ok{border:5px double CanvasText}#qpanel.gm-c .gopt.ko{border:3px dashed CanvasText}#qpanel.gm-c .gpath>i{background:CanvasText}#qpanel.gm-c .gsec{border:1px solid CanvasText}html body #qpanel.gm.gm.gm{background-image:none!important;border:1px solid CanvasText}}",
    GS_OUT
  ].join("\n") + "\n";
  var DZ_CSS = [
    "#qpanel.gm-d{position:relative}#qpanel.gm-d .dzp{display:flex;flex-direction:column;align-items:center;width:100%;margin:auto 0;gap:calc(14px * var(--gu))}",
    "#qpanel.gm-d .dzn{font-size:max(15px,calc(18px * var(--gu)));color:var(--g-sub)}#qpanel.gm-d .dzn b{color:var(--g-tx)}",
    "#qpanel.gm-d .dzr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:calc(24px * var(--gu));width:100%}",
    "#qpanel.gm-d .dzs{grid-row:1;width:min(100%,calc(230px * var(--gu)))}#qpanel.gm-d .dzs.l{grid-column:1;justify-self:start}#qpanel.gm-d .dzs.r{grid-column:3;justify-self:end}",
    "#qpanel.gm-d .dzs .qbtn{width:100%;display:flex;align-items:center;justify-content:center;gap:10px}#qpanel.gm-d .dzs .qbtn span{min-width:0}#qpanel.gm-d .dzr.sm .qbtn{gap:6px;font-size:14px;padding-left:6px;padding-right:6px}#qpanel.gm-d .dzr.sm svg{width:16px;height:16px}#qpanel.gm.gm-d:not(.gw) .dzr.col .dzs{grid-column:1/3}#qpanel.gm.gm-d:not(.gw) .dzr.col .dzs.r{grid-row:3}#qpanel.gm-d .dzr.col .qbtn span{overflow-wrap:break-word}#qpanel.gm-d :is(.dzs,.dzw) svg{width:20px;height:20px;flex:none}",
    "#qpanel.gm-d .dzk{position:relative;grid-column:2;grid-row:1;width:var(--dzw,330px);max-width:100%;padding-bottom:18px;box-sizing:border-box}",
    "#qpanel.gm-d :is(.dzc,.dzk>i){box-sizing:border-box;background:var(--g-sf);color:var(--g-tx);border:1.5px solid var(--g-ln);border-radius:calc(min(var(--gr,12) * 1.5,28) * 1px)}",
    "#qpanel.gm-d .dzk>i{position:absolute;inset:9px 12px}#qpanel.gm-d .dzk>i.d2{inset:18px 24px 0}#qpanel.gm-d .dzk>i.d3{inset:27px 36px -9px}",
    "#qpanel.gm-d .dzc{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:var(--dzh,340px);text-align:center;box-shadow:0 14px 30px -14px rgba(25,25,25,.35)}",
    "#qpanel.gm-d .dzc.dzm{touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;z-index:1}#qpanel.gm-d .dzc.drag{cursor:grabbing}#qpanel.gm-d .dzc.dzm:not(.drag){transition:transform .2s}",
    "#qpanel.gm-d .dzq{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(16px,calc(29px * var(--gu) * var(--dzf,1)));line-height:1.28;padding:18px calc(30px * var(--gu))}#qpanel.gm-d:not(.gw) .dzq{font-size:max(16px,calc(26px * var(--dzf,1)));padding:14px 22px}#qpanel.gm-d .dzc.dzm .dzq{max-width:100%;box-sizing:border-box}#qpanel.gm-d .dzfr:focus-visible{outline:2px solid currentColor;outline-offset:1px;border-radius:4px}#qpanel.gm-d .dzq.brk{hyphens:auto;-webkit-hyphens:auto;overflow-wrap:anywhere}",
    "#qpanel.gm-d .dzim{order:-1;align-self:stretch;flex:none;height:calc(var(--dzh,340px) * var(--dzi,.56));overflow:hidden;border-radius:calc(min(var(--gr,12) * 1.5,28) * 1px - 1.5px) calc(min(var(--gr,12) * 1.5,28) * 1px - 1.5px) 0 0;background:var(--g-no)}",
    "#qpanel.gm-d .dzim img{display:block;width:100%;height:100%;object-fit:cover}#qpanel.gm-d .dzim img.contain{object-fit:contain}#qpanel.gm-d .dzc.pic .dzq{flex:1;display:flex;align-items:center;padding-top:10px;padding-bottom:10px}#qpanel.gm-d .dzc.pic .dzq{font-size:max(16px,calc(25px * var(--gu) * var(--dzf,1)))}",
    "#qpanel.gm-d .dzl{min-height:var(--dzl,1.45em);font-size:max(15px,calc(18px * var(--gu)));color:var(--g-sub);text-align:center;width:100%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}#qpanel.gm-d .dzl b{color:var(--g-tx)}",
    "#qpanel.gm-d .dzb{display:flex;align-items:center;justify-content:center;gap:var(--dzg,12px);height:calc(var(--gd,34px) + 10px)}#qpanel.gm-d .dzb .gn{flex:none;font-size:max(14px,calc(var(--gd,34px) * .42))}#qpanel.gm-d .dzb .gn b{position:relative;top:calc(var(--gcy,0) * 1em)}#qpanel.gm-d .dzb .gn.act{width:calc(var(--gd,34px) + 10px);height:calc(var(--gd,34px) + 10px);font-size:max(14px,calc(var(--gd,34px) * .54));background:var(--g-tx);border-color:var(--g-tx);color:var(--g-bg)}",
    "#qpanel.gm-d .dzbar{display:flex;width:min(100%,calc(560px * var(--gu)));height:16px;box-sizing:border-box;overflow:hidden;border-radius:99px;border:1.5px solid var(--g-bd);background:var(--g-sf)}#qpanel.gm-d .dzbar .ok{background:var(--accent)}#qpanel.gm-d .dzbar .ko{background:var(--g-ko)}",
    "#qpanel.gm-d .dzf{position:absolute;z-index:3;min-height:0;margin:0;pointer-events:none;overflow:hidden;opacity:0;gap:6px}#qpanel.gm-d .dzf.ok{background:var(--accent);color:var(--on-accent);border:2px solid var(--g-tx)}#qpanel.gm-d .dzf.ko{background:var(--g-ko);color:var(--g-kt);border-color:var(--g-ko)}#qpanel.gm-d .dzf>b{font-size:max(19px,calc(24px * var(--gu)))}#qpanel.gm-d .dzf .dzq{padding-bottom:0;flex:0 1 auto;min-height:0;overflow:hidden;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}#qpanel.gm-d .dzf>b{flex:none}",
    "#qpanel.gm-d .dzst{display:flex;flex-direction:column;align-items:center;gap:calc(40px * var(--gu))}#qpanel.gm-d .dzst .dzk{width:calc(300px * var(--gu))}#qpanel.gm-d .dzst .dzc{min-height:calc(290px * var(--gu))}#qpanel.gm-d .dzst p{font-size:max(16px,calc(18px * var(--gu)));color:var(--g-sub);margin-top:10px}",
    "#qpanel.gm-d .dzbig{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(14px,calc(84px * var(--gu)));line-height:1}#qpanel.gm-d .dzres .dzbig{font-size:max(14px,calc(112px * var(--gu)))}#qpanel.gm-d .dzbig span{display:inline-block}#qpanel.gm-d .dzres{display:flex;flex-direction:column;align-items:center}#qpanel.gm-d .dzres p{font-size:max(16px,calc(18px * var(--gu)));color:var(--g-sub);margin-top:4px}",
    "#qpanel.gm-d .dzw{display:flex;flex-wrap:wrap;justify-content:center;gap:8px calc(26px * var(--gu));font-size:max(16px,calc(18px * var(--gu)));font-weight:600}#qpanel.gm-d .dzw span{display:inline-flex;align-items:center;gap:10px;overflow-wrap:anywhere}#qpanel.gm-d .dzw span+span::before{content:'';width:2px;height:22px;background:var(--g-ln);margin-right:calc(16px * var(--gu))}",
    "#qpanel.gm-d .gendt{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700);font-size:max(22px,calc(28px * var(--gu)));line-height:1.25}#qpanel.gm-d .gendt b{font-weight:inherit}",
    "#qpanel.gm-d .dzrs .gend{margin:0}#qpanel.gm-d.gw .dzrs{align-items:start;gap:calc(48px * var(--gu))}#qpanel.gm-d.gw .dzrs .qactions{flex-wrap:wrap}",
    "#qpanel.gm-d .dza li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 12px;align-items:start;--gd:26px}#qpanel.gm-d .dza .gn{font-size:14px}#qpanel.gm-d .dza li p{line-height:1.4}#qpanel.gm-d .dza .dzth{width:64px;height:44px;border-radius:6px;overflow:hidden}#qpanel.gm-d .dzth img{display:block;width:100%;height:100%;object-fit:cover}#qpanel.gm-d .dzth img.contain{object-fit:contain}",
    "#qpanel.gm-d:not(.gw) .dzp{gap:12px;margin:0 0 auto}#qpanel.gm-d:not(.gw) .dzr{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;max-width:520px}#qpanel.gm-d:not(.gw) .dzk{grid-column:1/3;justify-self:center}#qpanel.gm-d:not(.gw) .dzs{grid-row:2;width:100%}#qpanel.gm-d:not(.gw) .dzs.l{grid-column:1}#qpanel.gm-d:not(.gw) .dzs.r{grid-column:2}#qpanel.gm-d:not(.gw) .dzs .qbtn{height:100%;min-height:52px;padding-left:10px;padding-right:10px}",
    "#qpanel.gm-d:not(.gw) .dzst{margin-top:14px;gap:26px}#qpanel.gm-d:not(.gw) .dzw span+span::before{display:none}#qpanel.gm-d:not(.gw) .dzst .dzk{width:220px}#qpanel.gm-d:not(.gw) .dzst .dzc{min-height:180px}#qpanel.gm-d:not(.gw) .dzbig{font-size:72px}#qpanel.gm-d:not(.gw) .dzres .dzbig{font-size:88px}#qpanel.gm-d:not(.gw) .gend{padding-top:16px}#qpanel.gm-d:not(.gw) .gend .qactions{flex-direction:column;align-items:stretch;width:100%;max-width:420px}#qpanel.gm-d:not(.gw) .gendt span{display:block}",
    "body.a11y #qpanel.gm-d .dzst{display:none}#qpanel.gm-d .dzax{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}#qpanel.gm-d .dzai{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding:14px 16px;border:2px solid var(--g-bd);border-radius:12px;background:var(--g-sf);font-size:19px}#qpanel.gm-d .dzai.ok{border:6px double var(--g-tx);padding:10px 12px}#qpanel.gm-d .dzai.ko{border:3px dashed var(--g-tx);padding:13px 15px}",
    "#qpanel.gm-d .dzai .dzn{font-size:17px}#qpanel.gm-d .dzai .dzim{order:0;height:160px;max-width:280px;border-radius:8px}#qpanel.gm-d .dzab{display:flex;flex-wrap:wrap;gap:10px}#qpanel.gm-d .dzab .qbtn{flex:1 1 130px;min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:17px;max-width:100%;overflow-wrap:break-word}#qpanel.gm-d .dzab .qbtn span{max-width:calc(100% - 28px)}#qpanel.gm-d .dzab svg{width:20px;height:20px;flex:none}#qpanel.gm-d .dzab [aria-disabled]{cursor:default}#qpanel.gm-d .dzab .qbtn.no{background:var(--g-ko);border-color:var(--g-ko);color:var(--g-kt)}#qpanel.gm-d .dzax+.glg{margin-top:16px}",
    "@media (prefers-reduced-motion:reduce){#qpanel.gm-d .dzc.dzm:not(.drag){transition:none}}",
    "@media (forced-colors:active){#qpanel.gm-d :is(.dzc,.dzk>i,.dzbar){border-color:CanvasText}#qpanel.gm-d .dzb .gn.act{border:4px solid Highlight;background:Canvas;color:CanvasText}#qpanel.gm-d .dzbar i{forced-color-adjust:none}#qpanel.gm-d .dzbar .ok{background:CanvasText}#qpanel.gm-d .dzbar .ko{background:repeating-linear-gradient(45deg,CanvasText 0 3px,Canvas 3px 7px)}#qpanel.gm-d .dzs .qbtn:not(.ghost),#qpanel.gm-d .dzab [aria-pressed=true]{border:4px solid Highlight!important}}"
  ].join("\n");
  var TPL_CSS = [
    "body.tpl #stage>#lslide,body.tpl #stage>#slidewrap,body.tpl #stage>#qpanel{isolation:isolate}body.tpl #stage>#qpanel{position:relative;max-height:none;flex:0 0 auto}body.tpl #stage{align-items:safe center}",
    ".tpll{position:absolute;inset:0;z-index:-1;pointer-events:none;container-type:inline-size;border-radius:inherit;overflow:hidden;background:center/cover no-repeat}.tpll.tpo{z-index:3}.tplc{position:absolute;border-radius:12px}",
    ".tpll img,.tpll .tpn{position:absolute;display:block;max-width:none}.tpll .tpn{line-height:1.2;font-family:var(--f-body,system-ui,sans-serif)}",
    "#slidewrap.tpbg,#vpage .vimg.tpbg{background-size:100% 100%}#slidewrap.tpbg>#slide{position:relative}",
    ".tps{flex:none;width:min(900px,100%);display:flex;flex-direction:column;gap:8px;margin:0 auto 12px;box-sizing:border-box}.tps.b{margin:12px auto 0}.tps.tpbx{padding:10px 12px;border-radius:10px}.tpr{display:flex;align-items:center;gap:14px;min-width:0}.tps img{display:block;max-width:100%;flex:none;height:auto}.tpt{font-family:var(--f-body,system-ui,sans-serif);font-size:14px;line-height:1.4;white-space:pre-line;min-width:0;overflow-wrap:anywhere;border-radius:6px}body.a11y .tpt{font-size:17px}",
    "body.tpls:not(.flow) #stage{flex-direction:column;justify-content:safe center;align-items:center}body.tpls:not(.flow) #stage>*{flex:0 0 auto}body.tpls:not(.flow) #stage>#qpanel{max-height:none}body.tpls:not(.flow) .tps{margin:0 auto auto;padding-bottom:12px}body.tpls:not(.flow) .tps.b{margin:auto auto 0;padding:12px 0 0}body.tpls:not(.flow) .tps.tpbx{padding:10px 12px}",
    "body.tplq #qpanel,body:not(.a11y) #vpage .vqp.tpq{background:var(--tpq)!important}",
    "@media (min-width:641px){body.tpls:not(.a11y) #lslide .lc.tpf{left:var(--fx)!important;top:var(--fy)!important;width:var(--fw)!important;height:var(--fh)!important}}",
    "#vpage .tps{width:auto;margin:0 0 18px}#vpage .tps.b{margin:24px 0 12px}"
  ].join("\n") + "\n";
  var VX_CSS = [
    ".mv.vx{overflow:hidden;container-type:inline-size;font-family:var(--f-body,system-ui,Arial,sans-serif)}",
    ".mv.vx video{cursor:pointer}",
    ".vx-bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:2px;padding:20px 6px 4px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.78) 55%);color:#fff;z-index:3}",
    ".vx-b{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:44px;padding:0 6px;border:0;border-radius:8px;background:transparent;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}",
    ".vx-b:hover{background:rgba(255,255,255,.14)}",
    ".vx-b:focus-visible,.vx-sl:focus-visible,.vx-mk:focus-visible{outline:2px solid #fff;outline-offset:2px;box-shadow:0 0 0 4px #111}",
    ".vx-ico{display:block;flex:none}",
    ".vx-time{flex:none;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;padding:0 4px;white-space:nowrap}",
    ".vx-trk{position:relative;flex:1 1 auto;min-width:60px;height:44px;margin:0 22px}",
    ".vx-rail{position:absolute;left:0;right:0;top:50%;height:4px;margin-top:-2px;border-radius:2px;background:rgba(255,255,255,.35)}",
    ".vx-played{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:var(--accent,#c8d42a)}",
    ".vx-cut{position:absolute;top:-1px;bottom:-1px;width:3px;margin-left:-1px;background:#000}",
    ".vx-sl{position:absolute;inset:0;cursor:pointer;border-radius:6px;touch-action:none}",
    ".vx-head{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--accent,#c8d42a);border:2px solid #fff;pointer-events:none}",
    ".vx-mk{position:absolute;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:1}",
    ".vx-g{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#fff;color:#141414;border:2px solid #141414;font:700 14px/1 system-ui,Arial,sans-serif;box-sizing:border-box;flex:none}",
    ".vx-g.i{font-style:italic;font-family:Georgia,serif}",
    ".vx-mk.ok .vx-g{background:#0f7a4a;color:#fff;border-color:#fff}",
    ".vx-mk.now .vx-g{box-shadow:0 0 0 3px var(--accent,#c8d42a),0 0 0 5px #141414}",
    ".vx-mk[hidden]{display:none}",
    ".vx-mk[data-more]::after{content:attr(data-more);position:absolute;top:0;right:0;min-width:14px;height:14px;padding:0 2px;border-radius:7px;background:#141414;color:#fff;font:700 14px/20px system-ui,Arial,sans-serif}",
    ".vx-tc,.vx-td{white-space:nowrap}",
    ".vx-sum{display:none;margin:8px 0 0;font-size:14px;color:var(--t-text,#3d3d38)}",
    "@media (max-width:600px){.vx-sum{display:block}}",
    ".mv.vx.vx-pop{container-type:normal;overflow:visible}",
    ".mv.vx.vx-pop .vx-dim{position:fixed;inset:0}",
    ".mv.vx.vx-pop .vx-dlg{position:fixed;width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 32px)}",
    ".vx-chap{max-width:34%;min-width:44px}",
    ".vx-more{display:none}",
    ".vx-popl .vx-chi{font-size:14px}",
    ".vx-chl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".vx-rate{min-width:44px;font-variant-numeric:tabular-nums}",
    ".vx-cc[aria-pressed=false]{opacity:.6}",
    ".vx-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    ".vx-dim{position:absolute;inset:0;background:rgba(20,20,20,.58);z-index:4}",
    ".vx-dlg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;box-sizing:border-box;width:min(440px,calc(100% - 32px));max-height:calc(100% - 24px);overflow:auto;padding:18px 18px 16px;border-radius:12px;background:#fff;color:#141414;box-shadow:0 12px 40px rgba(0,0,0,.35);text-align:left}",
    ".vx-dlg:focus{outline:none}",
    ".vx-dlg:focus-visible{outline:3px solid var(--accent-text,#4d5a00);outline-offset:2px}",
    ".vx-kick{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:14px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--accent-text,#4d5a00)}",
    ".vx-kick .vx-g{width:22px;height:22px}",
    ".vx-qh{margin:0 0 12px;font-family:var(--f-head,Georgia,serif);font-weight:var(--f-head-w,700);font-size:19px;line-height:1.3;color:#141414}",
    ".vx-body{margin:0 0 12px;font-size:15px;line-height:1.5}",
    ".vx-ops{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}",
    ".vx-op{display:flex;align-items:center;gap:10px;min-height:44px;box-sizing:border-box;padding:8px 12px;border:1px solid #d9d8cf;border-radius:8px;font-size:15px;line-height:1.35;cursor:pointer;background:#fff}",
    ".vx-op input{flex:none;width:18px;height:18px;margin:0;accent-color:#141414}",
    ".vx-op:hover{border-color:#8a8a80}",
    ".vx-op:focus-within{outline:2px solid #141414;outline-offset:2px}",
    ".vx-op.sel{border-color:#141414;background:#f7f8e6}",
    ".vx-op.off{cursor:default}",
    ".vx-op.ok{border-color:#0f7a4a;background:#e8f6ee}",
    ".vx-op.ko{border-color:#b42318;background:#fdecec}",
    ".vx-ot{flex:1 1 auto}",
    ".vx-tag{display:inline-flex;align-items:center;gap:4px;flex:none;font-size:14px;font-weight:800}",
    ".vx-tag .vx-ico{width:14px;height:14px}",
    ".vx-op.ok .vx-tag{color:#0b5c37}.vx-op.ko .vx-tag{color:#a01b12}",
    ".vx-fb:empty{display:none}",
    ".vx-fb{margin:0 0 12px;padding:10px 12px;border-radius:8px;font-size:14px;line-height:1.45}",
    ".vx-fb strong{display:flex;align-items:center;gap:6px}",
    ".vx-fb strong .vx-ico{width:16px;height:16px}",
    ".vx-fb.ok{background:#e8f6ee;color:#0b5c37}.vx-fb.ko{background:#fdecec;color:#a01b12}.vx-fb.warn{background:#fff6dd;color:#6b4a00}",
    ".vx-fbt{display:block;margin-top:2px}",
    ".vx-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}",
    ".vx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:10px;font:inherit;font-size:15px;font-weight:800;cursor:pointer}",
    ".vx-btn .vx-ico{width:18px;height:18px}",
    ".vx-btn.pri{border:0;background:var(--accent,#c8d42a);color:var(--on-accent,#141414)}",
    ".vx-btn.sec{border:2px solid #141414;background:#fff;color:#141414}",
    ".vx-btn:focus-visible{outline:3px solid #141414;outline-offset:2px}",
    ".vx-chm{position:absolute;top:10px;right:10px;bottom:56px;z-index:4;width:min(300px,calc(100% - 20px));box-sizing:border-box;overflow:auto;padding:12px;border-radius:10px;background:rgba(28,28,26,.96);color:#fff}",
    ".vx-chh{display:flex;align-items:center;justify-content:space-between;margin:0 0 6px}",
    ".vx-chm .vx-kick{color:var(--accent,#c8d42a);margin:0 0 0 6px}",
    ".vx-chm ul,.vx-list ul{list-style:none;margin:0;padding:0}",
    ".vx-chi{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin:0 0 4px;padding:6px 10px;border:2px solid transparent;border-radius:8px;background:transparent;color:#fff;font:inherit;text-align:left;cursor:pointer}",
    ".vx-chi:hover{background:rgba(255,255,255,.08)}",
    ".vx-chi:focus-visible{outline:none;border-color:#fff}",
    ".vx-chi.now{background:rgba(200,212,42,.22);box-shadow:inset 4px 0 0 var(--accent,#c8d42a)}",
    ".vx-chn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;border:2px solid #fff;font-size:14px;font-weight:800;box-sizing:border-box}",
    ".vx-chi.seen .vx-chn{background:var(--accent,#c8d42a);border-color:var(--accent,#c8d42a);color:var(--on-accent,#141414)}",
    ".vx-chn .vx-ico{width:14px;height:14px}",
    ".vx-cht{flex:1 1 auto;display:flex;flex-direction:column;font-size:14px;line-height:1.3}",
    ".vx-cht small{font-size:14px;opacity:.85}",
    ".vx-chtm{flex:none;font-size:14px;font-variant-numeric:tabular-nums}",
    ".vx-list{display:none}",
    "body.a11y .vx-list{display:block;margin:12px 0 0;padding:12px 14px;border:1px solid #d9d8cf;border-radius:10px;background:#fff;color:#141414}",
    ".vx-lh{margin:0 0 6px;font-weight:800}",
    ".vx-li{display:block;width:100%;min-height:44px;margin:0 0 4px;padding:8px 10px;border:1px solid #d9d8cf;border-radius:8px;background:#fff;color:#141414;font:inherit;text-align:left;cursor:pointer}",
    ".vx-li:focus-visible{outline:3px solid #141414;outline-offset:2px}",
    ".vx-top{position:absolute;left:0;right:0;top:0;z-index:5;padding:14px 16px;color:#fff;font-weight:700;font-size:14px}",
    "html.vx-lock,html.vx-lock body{overflow:hidden}",
    ".mv.vx.vx-fullv{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;z-index:2147483000;background:#111}",
    ".mv.vx.vx-fullv .vx-dlg{top:auto;bottom:64px;transform:translateX(-50%);width:calc(100% - 24px);max-height:calc(100% - 128px)}",
    ".mv.vx.vx-fullv .vx-acts .vx-btn{flex:1 1 0}",
    ".mv.vx:fullscreen{width:100%;height:100%}",
    "@container (max-width:720px){.vx-back,.vx-rate,.vx-cc,.vx-mute,.vx-full-b{display:none}.vx-more{display:inline-flex}.vx-chl{display:none}.vx-chap{max-width:none}}",
    "@container (max-width:340px){.vx-td,.vx-chap{display:none}.vx-bar{padding-left:2px;padding-right:2px}}",
        "@media (prefers-reduced-motion:reduce){.vx-dlg,.vx-dim,.vx-chm,.vx-played,.vx-head{transition:none!important;animation:none!important}}",
    "@media (forced-colors:active){.vx-bar{background:Canvas;color:CanvasText}.vx-b{color:ButtonText;border:1px solid ButtonText}.vx-rail{background:CanvasText}.vx-played,.vx-head{background:Highlight}.vx-g{forced-color-adjust:none}.vx-dlg,.vx-chm{border:2px solid CanvasText}.vx-op.ok,.vx-op.ko,.vx-op.sel{border-width:3px}}"
  ].join("\n");
  var ENDQ_CSS = [
    ".eqkick{margin:0 0 6px;font-size:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}",
    "#qpanel.eq .eqnote{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:14px 18px;margin:18px 0 4px}",
    ".eqst{margin:0;font-weight:700;font-size:17px}.eqln{margin:4px 0 0;font-size:15px}",
    ".eqring{flex:none;width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--eqc,#2f6b4f) var(--eqp,0%),var(--eqt,#e2e2dc) 0)}",
    ".eqrin{width:66px;height:66px;border-radius:50%;display:flex;align-items:baseline;justify-content:center;padding-top:20px;box-sizing:border-box;background:var(--eqi,#fff);font-size:22px;line-height:1}.eqrin b{font-weight:700}.eqrin small{font-size:14px;font-weight:400;margin-left:1px}",
    "#qpanel.eq.end-image .rnhead,#qpanel.eq.end-image .rmeta,#qpanel.eq.end-image .rnsub{color:#fff}#qpanel.eq.end-image .eqkick{color:rgba(255,255,255,.92)}#qpanel.eq.end-image .eqtx{text-align:left;color:#fff}",
    "#qpanel.eq.end-image .eqring{--eqi:rgba(16,22,18,.92);--eqt:rgba(255,255,255,.28);--eqc:#b8e58c;color:#fff}#qpanel.eq.end-image .eqnote.ko .eqring{--eqc:#ffc2b8}",
    "body:not(.a11y) #qpanel.eq.end-image .qbtn{background:#fff;color:#141414;border:2px solid #fff}body:not(.a11y) #qpanel.eq.end-image .qbtn.ghost{background:transparent;color:#fff}body:not(.a11y) #qpanel.eq.end-image .qbtn:focus-visible{outline:3px solid #fff;outline-offset:3px}",
    "#qpanel.res.res.eq.end-minimal .rbody{width:min(640px,100%);align-self:center;align-items:stretch;text-align:left}#qpanel.eq.end-minimal .rnhead{align-items:flex-start;text-align:left;align-self:stretch}#qpanel.eq.end-minimal .rngrid{grid-template-columns:minmax(0,1fr);justify-content:stretch}#qpanel.eq.end-minimal .qprompt{text-align:left}#qpanel.eq.end-minimal .eqkick{color:var(--ix-sub,#3f3e39)}",
    "#qpanel.eq.end-minimal .eqnote{justify-content:flex-start;align-items:baseline;gap:10px 32px;border-top:1px solid var(--ix-bd,#d6d4cc);border-bottom:1px solid var(--ix-bd,#d6d4cc);padding:14px 0;margin:18px 0 6px}",
    ".eqfg{margin:0;display:flex;flex-direction:column}.eqfg b{font-size:clamp(34px,4.4vw,48px);line-height:1.05;font-weight:700}.eqfg span{font-size:15px;color:var(--ix-sub,#3f3e39)}.eqfg.need b{color:var(--ix-sub,#3f3e39)}",
    "#qpanel.eq.end-minimal .eqnote.ok .eqfg.you b,#qpanel.eq.end-minimal .eqnote.ok .eqst{color:var(--ix-ok,#2f6b4f)}#qpanel.eq.end-minimal .eqnote.ko .eqfg.you b,#qpanel.eq.end-minimal .eqnote.ko .eqst{color:#a23330}#qpanel.eq.end-minimal .eqst{margin-left:auto}",
    "#qpanel.eq.end-minimal .rmeta,#qpanel.eq.end-minimal .rnfoot{text-align:left;align-self:flex-start}#qpanel.eq.end-minimal .qactions{justify-content:flex-start}",
    "#qpanel.eq .qactions .qbtn{min-height:44px}",
    ".eqico{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;margin:0 auto 10px;font-size:22px;font-weight:700;background:color-mix(in srgb,var(--ix-ok,#2f6b4f) 14%,#fff);color:var(--ix-ok,#2f6b4f)}.eqico.ko{background:#f4f1ea;color:#6b5a2a;font-family:Georgia,serif;font-style:italic}",
    "#qpanel.eq.end-congrats .eqnote{margin:16px 0 4px}#qpanel.eq.end-congrats .eqtx{text-align:left}#qpanel.eq.end-congrats .eqnote.ko .eqring{--eqc:#a23330}#qpanel.eq.end-congrats .eqnote.ok .eqring{--eqc:var(--ix-ok,#2f6b4f)}",
    "#qpanel.eq.end-congrats .eqnote.ok .eqst{color:var(--ix-ok,#2f6b4f)}#qpanel.eq.end-congrats .eqnote.ko .eqst{color:#a23330}.eqrvh{text-align:center;font-size:14px;margin-top:8px}#qpanel.eq.end-minimal .eqrvh{text-align:left}body:not(.a11y) #qpanel.eq.end-image .eqrvh{color:#fff}.qenote .eqrvh{text-align:left}",
    ".qenote{margin-top:16px;padding:14px 16px;border-radius:12px;border:2px solid #2f6b4f;background:#fff;color:#141414}.qenote.ko{border-color:#a23330}.qenote .eqic{font-weight:700}.qenote.ok .eqic{color:#2f6b4f}.qenote.ko .eqic{color:#a23330}.qenote .qactions{margin-top:10px}.qenote .qbtn{min-height:44px}",
    "@media (max-width:640px){#qpanel.eq .qactions{flex-direction:column;align-items:stretch}#qpanel.eq .qactions .qbtn{width:100%;justify-content:center}#qpanel.eq.end-minimal .eqst{margin-left:0;flex-basis:100%}#qpanel.eq.end-image .rbgimg::after{background:rgba(12,14,12,.76)}.qenote .qactions .qbtn{width:100%;justify-content:center}}",
    "body.a11y #qpanel.eq .eqring{display:none}body.a11y #qpanel.eq.end-image .rnhead,body.a11y #qpanel.eq.end-image .eqtx,body.a11y #qpanel.eq.end-image .eqkick,body.a11y #qpanel.eq.end-image .rnsub{color:#141414}body.a11y #qpanel.eq .eqnote{justify-content:flex-start}",
    "@media (forced-colors:active){#qpanel.eq .eqring{display:none}#qpanel.eq.end-image .rnhead,#qpanel.eq.end-image .eqtx,#qpanel.eq.end-image .eqkick{color:CanvasText}.qenote,.qenote.ko{border-color:CanvasText;background:Canvas;color:CanvasText}#qpanel.eq.end-minimal .eqnote{border-color:CanvasText}}"
  ].join("\n") + "\n";
  var ANIM_IN = ["fade", "up", "zoom"], ANIM_TR = ["fade", "slide"], ANIM_D = [300, 600, 1000];
  function animOf(e) {
    var a = e && e.anim && typeof e.anim === "object" && !Array.isArray(e.anim) ? e.anim : null, o = {};
    if (!a) { return o; }
    if (typeof a.t === "string" && ANIM_IN.indexOf(a.t) >= 0) { o.t = a.t; }
    if (typeof a.d === "number" && ANIM_D.indexOf(a.d) >= 0) { o.d = a.d; }
    return o;
  }
  var VERT_CSS = [
    "#vpage .cgt{flex:none}",
    "body.vt #vpage{flex:1;min-height:0;overflow:auto;background:var(--vpg);color:var(--t-text,#1d1d1b);font-family:var(--f-body,system-ui,sans-serif)}",
    "body.vpg{background:var(--vpg)}body.vpg #bar{background:var(--vbk);border-bottom:1px solid var(--ix-line);color:var(--t-text,#141414)}body.vpg #title{color:inherit}body.vpg #pct{color:var(--ix-muted)}body.vpg #pctw .pbar{background:var(--ix-bd,var(--ix-card))}body.vt #title{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,600)}",
    "body.vpg #prev,body.vpg #next{display:none!important}body.vpg #texttoggle{visibility:hidden}body.vpg #foot{position:absolute!important;width:1px;height:1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
    "body.vpg #status{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}body.vt #pctfill{transition:width .5s ease}body.vt #pctw .pring .rv{transition:stroke-dashoffset .5s ease}",
    "#vpage .vin{max-width:1240px;margin:0 auto;padding:28px clamp(24px,4vw,56px) 40px}@media (min-width:1700px){#vpage .vin{max-width:1400px}}#vpage .vsp{height:0}",
    "#vpage .vcred{margin:8px 0 0;display:flex;justify-content:flex-end;font-size:14px}#vpage .vcred a{display:inline-flex;align-items:center;gap:6px;color:var(--ix-muted);text-decoration:none}#vpage .vcred a:hover{text-decoration:underline}",
    "#vpage .vsec,#vpage .vsh,#vpage .vblk{scroll-margin-top:24px}",
    "#vpage .vsh{display:flex;gap:18px;align-items:stretch;margin:8px 0 22px}#vpage .vst{min-width:0;display:flex;flex-direction:column;justify-content:center}",
    "#vpage .vnum{flex:none;font-family:var(--f-head,Georgia,serif);font-weight:var(--f-head-w,400);font-size:68px;line-height:.82;display:flex;align-items:center;letter-spacing:-.02em;color:var(--ix-acc)}",
    "#vpage .vey{display:flex;flex-wrap:wrap;align-items:center;gap:0 4px;margin:0 0 4px;font-size:14px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--ix-acc)}#vpage .vey svg{width:13px;height:13px;flex:none}",
    "#vpage .vh2{margin:0;font-family:var(--f-head,Georgia,serif);font-weight:var(--f-head-w,400);font-size:30px;line-height:1.12;color:var(--t-text,#1d1d1b);overflow-wrap:break-word}#vpage .vh2:focus{outline:none}#vpage .vh2:focus-visible{outline:2px solid color-mix(in srgb,var(--ix-acc) 55%,transparent);outline-offset:6px;border-radius:6px}",
    "#vpage .vblk{position:relative;margin:0 0 16px;transition:opacity .35s ease,transform .35s ease}#vpage .vblk:focus{outline:none}#vpage .vblk.vpre{opacity:0;transform:translateY(16px)}",
    "#vpage .vsl{width:auto!important;height:auto!important;display:flex;flex-direction:column;gap:12px;padding:12px;border-radius:18px;overflow:visible;box-shadow:0 1px 3px rgba(0,0,0,.06);border:1px solid var(--vbd,transparent);background-color:var(--t-bg,var(--vbk))}",
    "#vpage .vsl.fpre:not(.fil){background-image:none!important}",   
    "#vpage .vrow{display:grid;gap:12px;align-items:stretch;min-width:0}#vpage .vcol{display:flex;flex-direction:column;justify-content:center;gap:12px;min-width:0}",
    "@media (min-width:641px){body:not(.a11y) #vpage .vsl .lc{position:relative!important;left:auto!important;top:auto!important;width:auto!important;height:var(--vh)!important;min-height:110px;margin:0!important}",
    "  body:not(.a11y) #vpage .vsl .lc.k-text,body:not(.a11y) #vpage .vsl .lc.k-link,body:not(.a11y) #vpage .vsl .lc.k-quiz,body:not(.a11y) #vpage .vsl .lc.k-dec,body:not(.a11y) #vpage .vsl .lc.k-steps,body:not(.a11y) #vpage .vsl .lc.k-hotspots{height:auto!important;min-height:0;overflow:visible}",
    "  body:not(.a11y) #vpage .vsl .lc.k-video{height:auto!important;aspect-ratio:16/9;min-height:0}body:not(.a11y) #vpage .vsl .lc.k-card{height:clamp(150px,var(--vh),max(340px,43cqw))!important}",
    "  body:not(.a11y) #vpage .vsl .lc.k-image{height:clamp(160px,calc(var(--vh) * .72),max(380px,48cqw))!important}body:not(.a11y) #vpage .vsl .lc.k-imagetext{height:clamp(200px,calc(var(--vh) * .8),max(420px,53cqw))!important}body:not(.a11y) #vpage .vsl .lc.k-infographic{height:auto!important;min-height:max(260px,calc(var(--vh) * .82));overflow:visible}body:not(.a11y) #vpage .vsl .lc.k-infographic>.ig{height:auto;min-height:inherit}",
    "  body:not(.a11y) #vpage .vsl .t-sectors .igbody,body:not(.a11y) #vpage .vsl .t-pyramid .igbody{flex-basis:0}",
    "  #vpage .vsl .hsw{height:auto;container-type:inline-size}#vpage .vsl .hsbox{width:100%}}",
    "#vpage .hslst{display:block;list-style:none;margin:14px 0 0;padding:0;font-family:var(--f-body);font-size:16px;line-height:1.5}",
    "#vpage .vimg{position:relative;width:100%;border-radius:14px;overflow:hidden;background:#000}#vpage .vimg>img{display:block;width:100%;height:100%;object-fit:contain}#vpage .vmed{position:absolute;inset:0;pointer-events:none}",
    "#vpage .vtxt{margin-top:10px;font:inherit;font-size:14px;font-weight:600;background:var(--vbk);border:1px solid var(--ix-line);border-radius:999px;padding:6px 14px;cursor:pointer;color:var(--t-text,#1d1d1b);min-height:44px}",
    "#vpage .vtxp{margin-top:8px;padding:14px 16px;border-radius:12px;background:var(--vbk);font-size:15px;line-height:1.55}",
    "#vpage .vqp{width:auto!important;min-height:0!important;max-height:none;overflow:visible;box-shadow:none;border:1px solid var(--vbd,transparent);border-radius:18px;padding:26px 30px;background:var(--vbk)}",
    "#vpage .vix .ittitle{font-size:24px;line-height:1.2}#vpage .vix .ithd{margin-bottom:14px}",   
    "#vpage .vbr{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 10px;padding:8px 14px;border-radius:14px;border:1px solid var(--ix-line);background:var(--vbk);color:var(--t-text,#111827)}",
    "#vpage .vfoot{display:flex;flex-direction:column;align-items:center;gap:10px;margin:22px 0 26px}",
    "#vpage .vcont{display:inline-flex;align-items:center;gap:10px;font:inherit;font-family:var(--f-body,inherit);font-size:14px;font-weight:600;line-height:1.3;border:0;border-radius:999px;padding:11px 12px 11px 22px;background:var(--accent);color:var(--on-accent);cursor:pointer;transition:filter .2s ease,background-color .3s ease}",
    "#vpage .vcont:hover:not([aria-disabled=true]){filter:brightness(1.08)}#vpage .vcont[aria-disabled=true]{background:var(--vdis);color:#fff;cursor:not-allowed}#vpage .vcont:focus-visible{outline:3px solid var(--accent-text);outline-offset:3px}",
    "#vpage .varr{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.18)}#vpage .varr svg{width:13px;height:13px}",
    "#vpage .vhint{margin:0;max-width:520px;font-size:14px;line-height:1.45;color:var(--ix-muted);text-align:center}#vpage .vhint.nudge{color:var(--ix-warn);font-weight:600}",
    "#vpage .vnext{margin:0 calc(-1 * clamp(24px,4vw,56px));padding:22px clamp(24px,4vw,56px) 30px;border-top:1px solid var(--ix-line)}#vpage .vnext .vsh{margin:0}#vpage .vnext .vnum,#vpage .vnext .vey,#vpage .vnext .vh2{color:var(--ix-muted)}",
    "#vpage .vsec.vlit .vsh{animation:vLit .4s ease both}@keyframes vLit{from{opacity:.5}to{opacity:1}}",
    "body.vt #vsecs{background:var(--vbk);border-bottom:1px solid var(--ix-line);padding:10px 18px}",
    "#vpills{list-style:none;margin:0;padding:0;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}#vpills li{flex:none}",
    ".vpill{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;font:inherit;font-family:var(--f-body,inherit);font-size:14px;line-height:1.3;padding:5px 10px;border-radius:999px;border:0;background:var(--ix-card);color:var(--ix-muted);cursor:pointer;transition:background-color .3s ease,color .3s ease}",
    ".vpill svg{width:13px;height:13px;flex:none}.vpill:hover{background:var(--ix-card-h)}.vpill.cur{background:var(--accent);color:var(--on-accent)}.vpill.ok,.vpill.sup{color:var(--ix-ok)}.vpill.lk{cursor:not-allowed}",
    ".vpill{box-shadow:inset 0 0 0 1px var(--ix-bd,transparent)}.vpill.cur{box-shadow:none}",
    ".vpill.flash{outline:2px solid var(--ix-warn);outline-offset:1px}.vpill:focus-visible{outline:3px solid var(--accent-text);outline-offset:2px}",
    "#vpmsg:not(:empty){position:static;width:auto;height:auto;overflow:visible;clip:auto;white-space:normal;margin:6px 0 0;font-size:14px;font-weight:600;color:var(--ix-warn)}",
    "@media (max-width:640px){body.vt #vsecs{display:none!important}#vpage .vin{padding:20px 16px 8px}#vpage .vh2{font-size:24px}#vpage .vnum{font-size:56px}#vpage .vnext{margin:0 -16px;padding:18px 16px 24px}#vpage .vsl{padding:4px}#vpage .vqp{padding:20px 18px}}",
    "@media (max-width:600px){body.vpg #bar{grid-template-columns:auto minmax(0,1fr) auto auto!important;grid-template-areas:'menu title acc nav' 'prog prog prog prog'!important}body.vpg #bar #controls{grid-area:nav;width:auto}body.vpg #bar #controls #exit{flex:0 0 44px;height:44px}body.vpg #bar #pctw{grid-area:prog;width:100%}body.vpg #pctw .pbar{flex:1;width:auto}}",
    "body.a11y #vpage .vsl{padding:0;background:transparent}body.a11y #vpage .vrow,body.a11y #vpage .vcol{display:block}@media (max-width:640px){#vpage .vrow,#vpage .vcol{display:block}body:not(.a11y) #vpage .vrow.vcards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0}body:not(.a11y) #vpage .vrow.vcards .lc.k-card,body:not(.a11y) #vpage .vrow.vcards .lcard,body:not(.a11y) #vpage .vrow.vcards .face{min-height:150px}body:not(.a11y) #vpage .vrow.vcards .lc{--k:.56px;margin:6px}body:not(.a11y) #vpage .vrow.vcards .lti{hyphens:manual;overflow-wrap:normal;word-break:normal}}",
    "body.a11y #vpage .vblk{transition:none}body.a11y #vpage .vblk.vpre{opacity:1;transform:none}body.a11y #vpage .vsec.vlit .vsh{animation:none}",
    "@media (prefers-reduced-motion:reduce){#vpage .vblk{transition:none}#vpage .vblk.vpre{opacity:1;transform:none}#vpage .vsec.vlit .vsh{animation:none}.vpill,#vpage .vcont{transition:none}body.vt #pctfill,body.vt #pctw .pring .rv{transition:none}}"
  ];

  var FONT_FILES = { "Manrope": "manrope", "Inter": "inter", "Nunito": "nunito", "Montserrat": "montserrat", "Atkinson Hyperlegible": "atkinson-hyperlegible",
    "DM Serif Display": "dm-serif-display", "Lora": "lora", "Merriweather": "merriweather",
    "Source Sans 3": "source-sans-3", "Figtree": "figtree", "Lexend": "lexend", "Fraunces": "fraunces", "Source Serif 4": "source-serif-4" };
  var FONT_SERIF = { "DM Serif Display": 1, "Lora": 1, "Merriweather": 1, "Fraunces": 1, "Source Serif 4": 1 };
  var FONT_NOBOLD = { "DM Serif Display": 1 };
  var UF_FMT = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" };
  function cleanUfonts(list, t) {
    t = t && typeof t === "object" ? t : {};
    var out = [];
    (Array.isArray(list) ? list : []).slice(0, 8).forEach(function (x) {
      if (!x || typeof x.fam !== "string" || !/^lzf-[0-9a-f]{16}$/.test(x.fam) || !Object.prototype.hasOwnProperty.call(UF_FMT, x.fmt)) { return; }
      if (!(x.blob || x.buf) || (x.fam !== t.fontHead && x.fam !== t.fontBody) || out.some(function (y) { return y.fam === x.fam; })) { return; }
      out.push({ fam: x.fam, fmt: x.fmt, blob: x.blob || null, buf: x.buf || null, file: "u-" + x.fam.slice(4) + "." + x.fmt });
    });
    return out;
  }
  function ufOf(uf, n) { return (uf || []).filter(function (x) { return x.fam === n; })[0] || null; }
  function cleanThemeOpt(t, uf) {
    t = t && typeof t === "object" ? t : {};
    function c(v, d) { return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d; }
    function f(v, d) { return typeof v === "string" && (Object.prototype.hasOwnProperty.call(FONT_FILES, v) || !!ufOf(uf, v)) ? v : d; }
    return { primary: c(t.primary, "#1a73c9"), secondary: c(t.secondary, "#c7d129"), bg: c(t.bg, "#ffffff"), text: c(t.text, "#141414"),
      fontHead: f(t.fontHead, "DM Serif Display"), fontBody: f(t.fontBody, "Manrope") };
  }
  function fontStack(n) { return '"' + n + '", ' + (FONT_SERIF[n] ? 'Georgia, "Times New Roman", serif' : 'system-ui, Arial, sans-serif'); }
  function themeFontFiles(theme, uf) {
    var out = [];
    [theme.fontHead, theme.fontBody].forEach(function (n, i) {
      var u = ufOf(uf, n);
      if (u) { if (!out.some(function (x) { return x.file === u.file; })) { out.push({ name: n, weight: "1 1000", file: u.file, user: u }); } return; }
      var f = FONT_FILES[n];
      ["400", "700"].forEach(function (w) {
        if (w === "700" && FONT_NOBOLD[n]) { return; }
        var file = f + "-" + w + ".woff2";
        if (!out.some(function (x) { return x.file === file; })) { out.push({ name: n, weight: w, file: file }); }
      });
    });
    return out;
  }
  function themeCss(theme, fontBase, uf, preview) {
    var css = themeFontFiles(theme, uf).filter(function (f) { return !(preview && f.user); }).map(function (f) {
      return "@font-face{font-family:\"" + f.name + "\";font-style:normal;font-weight:" + f.weight + ";font-display:swap;src:url(\"" + fontBase + f.file + "\") format(\"" + (f.user ? UF_FMT[f.user.fmt] : "woff2") + "\")}";
    }).join("\n");
    return css + "\n:root{--t-bg:" + theme.bg + ";--t-text:" + theme.text + ";--rt-p:" + readableOn(theme.primary, theme.bg) + ";--rt-s:" + readableOn(theme.secondary, theme.bg) + ";--f-head:" + fontStack(theme.fontHead) + ";--f-body:" + fontStack(theme.fontBody) +
      ";--f-head-w:" + (FONT_NOBOLD[theme.fontHead] ? "400" : "700") + ixVars(theme.bg, theme.primary) + ";--ig-act:" + igActive(theme) + ";--ig-shc:" + (luminance(theme.bg) < 0.2 ? "#000000" : darken(theme.primary, 0.45)) + igVars(theme) + darkDetailVars(theme) + themeChromeVars(theme) + "}\n" + (luminance(theme.bg) < 0.2 ? DARK_CHROME_CSS : "") + (luminance(theme.bg) < 0.2 ? "#lslide .igshape .igdisc + svg{stroke:var(--ig-dtc)}#lslide .igshape .igdisc + text{fill:var(--ig-dtc)}\n" : "");
  }
  function hueTurn(hex, sixths) {
    var rgb = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; }), mx = Math.max.apply(null, rgb), mn = Math.min.apply(null, rgb), l = (mx + mn) / 2, d = mx - mn, h = 0, sat = 0;
    if (!d) { return null; }
    sat = d / (1 - Math.abs(2 * l - 1)); if (sat < 0.2) { return null; }
    h = mx === rgb[0] ? ((rgb[1] - rgb[2]) / d + 6) % 6 : mx === rgb[1] ? (rgb[2] - rgb[0]) / d + 2 : (rgb[0] - rgb[1]) / d + 4;
    h = (h + sixths) % 6; sat = Math.max(sat, 0.55);
    function hsl(L2) { var c = (1 - Math.abs(2 * L2 - 1)) * sat, x = c * (1 - Math.abs(h % 2 - 1)), m = L2 - c / 2, t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6];
      return "#" + t.map(function (v) { var q = Math.max(0, Math.min(255, Math.round((v + m) * 255))); return (q < 16 ? "0" : "") + q.toString(16); }).join(""); }
    var L0 = Math.min(l, 0.42), out = hsl(L0), g = 0;
    while (contrast(out, "#ffffff") < 4.6 && g++ < 40) { L0 = Math.max(0, L0 - 0.02); out = hsl(L0); }
    return out;
  }
  function themeChromeVars(theme) {
    var v = "", dark = luminance(theme.bg) < 0.2, base = theme.primary;
    var ls = [0, 2, 3.4, 4.6].map(function (t) { return hueTurn(base, t); });
    if (ls[0]) { ls.forEach(function (c, i) { v += ";--dl" + i + ":" + c; }); }
    v += ";--stg:" + (dark ? mixHex(theme.bg, "#000000", 0.45) : darken(ixObj(theme.bg, theme.primary).bg, 0.93));
    if (dark) {
      var bar = mixHex(theme.bg, "#ffffff", 0.06), mut = "#cbd5e1", g = 0;
      while (contrast(mut, bar) < 4.6 && g++ < 20) { mut = lighten(mut, 0.1); }
      var acc = theme.primary; g = 0; while (contrast(acc, bar) < 4.6 && g++ < 30) { acc = lighten(acc, 0.12); }
      v += ";--chr-bg:" + bar + ";--chr-tx:#f3f4f6;--chr-mu:" + mut + ";--chr-ac:" + acc + ";--chr-bd:rgba(255,255,255,.14);--chr-bt:rgba(255,255,255,.3)";
    }
    return v;
  }
  var DARK_CHROME_CSS = "body:not(.a11y) #qpanel .qatt{color:var(--ix-sub,#d1d5db)}#qpanel.eq:not(.end-image) .eqrin{color:#191919}body:not(.a11y) #qpanel.eq:is(.end-minimal,.end-congrats) .eqnote.ko :is(.eqst,.eqfg.you b){color:var(--ix-warn,#fdba74)}body:not(.a11y) .vtr>summary:focus-visible{outline-color:var(--ix-text,#fff)}" +
    "body:not(.a11y) #bar,body:not(.a11y) #foot,body:not(.a11y) #brnote,body:not(.a11y) #progress{background:var(--chr-bg);color:var(--chr-tx);border-color:var(--chr-bd)}" +
    "body:not(.a11y) #title,body:not(.a11y) #counter,body:not(.a11y) #counter.tag,body:not(.a11y) #pctr{color:var(--chr-tx)}body:not(.a11y) #pct,body:not(.a11y) #foot,body:not(.a11y) #credit,body:not(.a11y) #status{color:var(--chr-mu)}" +
    "body:not(.a11y) .cgt{box-sizing:border-box;width:26px;height:26px;padding:2px;border-radius:8px;background:#F6F7F6}" +
    "body:not(.a11y) #menubtn,body:not(.a11y) #a11y,body:not(.a11y) #controls #exit,body:not(.a11y) #foot>button,body:not(.a11y) #brnote .brtry{background:transparent;color:var(--chr-tx);border-color:var(--chr-bt)}" +
    "body:not(.a11y) :is(#controls,#navb) #prev{background:transparent;color:var(--chr-ac);border-color:var(--chr-ac)}body:not(.a11y) #brnote .brtry{color:var(--chr-ac);border-color:var(--chr-ac)}" +
    "body:not(.a11y) #menubtn:hover,body:not(.a11y) #a11y:hover,body:not(.a11y) #controls #exit:hover{background:rgba(255,255,255,.08)}" +
    "body:not(.a11y) #pctw .pbar{background:rgba(255,255,255,.16)}body:not(.a11y) #pctfill{background:var(--chr-ac)}body:not(.a11y) #pctw .pring .rt{stroke:rgba(255,255,255,.16)}body:not(.a11y) #pctw .pring .rv{stroke:var(--chr-ac)}" +
    "body:not(.a11y) #bar :focus-visible,body:not(.a11y) #foot :focus-visible,body:not(.a11y) #brnote :focus-visible{outline-color:var(--chr-ac)}body:not(.a11y) #lslide{box-shadow:0 0 0 1px rgba(255,255,255,.1),0 10px 28px rgba(0,0,0,.3)}\n";
  function igVars(theme) {
    var dark = luminance(theme.bg) < 0.2, ok = theme.primary, g = 0;
    var rgb = [1, 3, 5].map(function (i) { return parseInt(ok.substr(i, 2), 16) / 255; }), mx = Math.max.apply(null, rgb), mn = Math.min.apply(null, rgb), l = (mx + mn) / 2, d = mx - mn, h = 0, sat = 0;
    if (d) { sat = d / (1 - Math.abs(2 * l - 1)); h = mx === rgb[0] ? ((rgb[1] - rgb[2]) / d + 6) % 6 : mx === rgb[1] ? (rgb[2] - rgb[0]) / d + 2 : (rgb[0] - rgb[1]) / d + 4; }
    function fromHsl(L2) { var c = (1 - Math.abs(2 * L2 - 1)) * sat, x = c * (1 - Math.abs(h % 2 - 1)), m = L2 - c / 2, t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6];
      return "#" + t.map(function (v) { var q = Math.round((v + m) * 255); return (q < 16 ? "0" : "") + q.toString(16); }).join(""); }
    while (contrast(ok, "#ffffff") < 4.6 && g++ < 40) { l = Math.max(0, l - 0.025); ok = fromHsl(l); }
    var v = ";--ig-ok:" + ok + ";--ig-disc:#fbf9f2;--ig-cream:" + (dark ? lighten(theme.bg, 0.07) : lighten(theme.bg, 0.5));
    if (dark) { var a = lighten(theme.primary, 0.55), b = "#9b98aa"; v += ";--ig-shadow:transparent;--ig-axis:1px;--ig-join:" + theme.bg + ";--ig-line:#" + [1, 3, 5].map(function (i) { var x = Math.round((parseInt(a.substr(i, 2), 16) + parseInt(b.substr(i, 2), 16)) / 2); return (x < 16 ? "0" : "") + x.toString(16); }).join(""); }
    return v;
  }
  function darkDetailVars(theme) {
    if (luminance(theme.bg) >= 0.2) { return ""; }
    var disc = mixHex(theme.bg, theme.primary, 0.2), fg = theme.primary, g = 0;
    while (contrast(fg, disc) < 4.6 && g++ < 30) { fg = lighten(fg, 0.12); }
    return ";--fbtn-bg:" + disc + ";--fbtn-bd:rgba(255,255,255,.2);--fbtn-fg:" + fg + ";--ig-disc:" + disc + ";--ig-dtc:" + fg;
  }
  function readableOn(c, bg) { var g = 0, dark = luminance(bg) > 0.18; while (contrast(c, bg) < 4.5 && g++ < 24) { c = mixHex(c, dark ? "#000000" : "#ffffff", 0.12); } return c; }
  function igActive(theme) {
    var c = theme.primary, dark = luminance(theme.bg) < 0.2, g = 0;
    while (contrast(c, theme.bg) < 3.5 && g++ < 30) { c = dark ? lighten(c, 0.12) : darken(c, 0.88); }
    return c;
  }

  function luminance(hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function darken(hex, f) {
    return "#" + [1, 3, 5].map(function (i) {
      var v = Math.round(parseInt(hex.substr(i, 2), 16) * f);
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function mixHex(a, b, t) { return "#" + [1, 3, 5].map(function (i) { var v = Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function ixVars(bg, accent) { var v = ixObj(bg, accent); return Object.keys(v).map(function (k) { return ";--ix-" + k + ":" + v[k]; }).join(""); }
  function ixObj(bg, accent) {
    var dark = luminance(bg) < 0.2, v = {}, g;
    function fit(c, against, toLight) { g = 0; while (against.some(function (x) { return contrast(c, x) < 4.6; }) && g++ < 40) { c = toLight ? lighten(c, 0.12) : darken(c, 0.9); } return c; }
    if (!dark) {
      v.bg = mixHex(bg, "#d9d6cc", 0.9);
      v.card = "#ffffff"; v["card-h"] = mixHex("#ffffff", v.bg, 0.35); v["card-lk"] = mixHex("#ffffff", v.bg, 0.5); v["card-act"] = mixHex("#ffffff", accent, 0.09);
      v.bd = darken(v.bg, 0.9); v.icb = mixHex("#ffffff", accent, 0.16);
      var on = [v.card, v["card-h"], v["card-act"], v["card-lk"], v.icb, v.bg];
      v.text = "#1d1d1b"; v.sub = fit("#3f3e39", on); v.muted = fit("#6b6a64", on); v.ok = fit("#2f6b4f", on); v.warn = fit("#8a3510", on); v.acc = fit(accent, on.concat(["#fbfaf7"]));
      v["msg-bg"] = "#fdf3d7"; v["msg-tx"] = "#5c4a12";
      v.ico = "#fbfaf7"; v.line = "rgba(0,0,0,.12)"; v.tag = mixHex(v["card-act"], v.acc, 0.1); v.acc = fit(v.acc, on.concat(["#fbfaf7", v.tag])); v["tag-lk"] = darken(v["card-lk"], 0.94);
      v.ok = fit(v.ok, on.concat([mixHex(v.bg, v.ok, 0.12)])); v.ok = fit(v.ok, on.concat([mixHex(v.bg, v.ok, 0.12)])); v.warn = fit(v.warn, on.concat([mixHex(v.bg, v.warn, 0.1)])); v.warn = fit(v.warn, on.concat([mixHex(v.bg, v.warn, 0.1)]));
    } else {
      v.bg = lighten(bg, 0.05); v.card = lighten(bg, 0.11); v["card-h"] = lighten(bg, 0.15); v["card-lk"] = lighten(bg, 0.07); v["card-act"] = mixHex(v.card, accent, 0.14);
      var g1 = 0; while (contrast(v.card, v.bg) < 1.22 && g1++ < 10) { v.card = lighten(v.card, 0.03); }
      v.bd = "rgba(255,255,255,.16)"; v.icb = mixHex(v.card, accent, 0.18);
      var on2 = [v.card, v["card-h"], v["card-act"], v["card-lk"], v.icb, v.bg];
      v.ico = lighten(v.card, 0.1);
      v.text = "#f3f4f6"; v.sub = fit("#d1d5db", on2, true); v.muted = fit("#b4b2c2", on2, true); v.ok = fit("#6fd6a6", on2, true); v.warn = fit("#fdba74", on2, true); v.acc = fit(accent, on2.concat([v.ico]), true);
      v["msg-bg"] = mixHex(v.card, "#f59e0b", 0.2); v["msg-tx"] = fit("#fde68a", [v["msg-bg"]], true);
      v.line = "rgba(255,255,255,.16)"; v.tag = mixHex(v["card-act"], v.acc, 0.14); v.acc = fit(v.acc, on2.concat([v.ico, v.tag]), true); v["tag-lk"] = lighten(v["card-lk"], 0.08);
    }
    return v;
  }
  function accentVars(accent) {
    var onAccent = contrast(accent, "#ffffff") >= 4.5 ? "#ffffff" : "#111827";
    var text = accent, guard = 0;
    while (contrast(text, "#ffffff") < 4.5 && guard < 20) { text = darken(text, 0.88); guard++; }
    var hv = contrast(darken(accent, 0.9), onAccent) >= Math.min(4.5, contrast(accent, onAccent)) ? "" : ";--lz-hv:rgba(255,255,255,.16)";
    return ":root{--accent:" + accent + ";--on-accent:" + onAccent + ";--accent-text:" + text + hv + ixVars("#ffffff", accent) + "}\n";
  }
  function playerCss(accent, theme, fontBase, vt, uf, preview) { var css = accentVars(accent) + (theme ? themeCss(theme, fontBase || "fonts/", uf, preview) : "") + PLAYER_CSS + M1_CSS; return vt ? vertCss(css, theme, accent) : css; }
  function vertCss(css, theme, accent) {
    var bg = theme && /^#[0-9a-fA-F]{6}$/.test(theme.bg || "") ? theme.bg.toLowerCase() : "#ffffff", dk = luminance(bg) < 0.2;
    var vpg = dk ? bg : ixObj(bg, accent).bg, vbk = dk ? lighten(bg, 0.12) : bg, vdis = dk ? lighten(bg, 0.24) : mixHex(vpg, "#6b6a64", 0.45);
    var g0 = 0; while (dk && contrast(vbk, vpg) < 1.25 && g0++ < 10) { vbk = lighten(vbk, 0.05); }
    return ":root{--vpg:" + vpg + ";--vbk:" + vbk + ";--vdis:" + vdis + (dk ? ";--vbd:rgba(255,255,255,.16)" : ";--vbd:rgba(0,0,0,.09)") + "}\n" + css.replace(/#lslide(?![\w-])/g, ":is(#lslide,.vsl)").replace(/#qpanel(?![\w-])/g, ":is(#qpanel,.vqp)").replace(/#brnote(?![\w-])/g, ":is(#brnote,.vbr)") + "\n" + VERT_CSS.join("\n") + "\n";
  }


  function scorm12Source() {
    var api = null, active = false;
    function find(w) {
      var n = 0;
      try {
        while (w && !w.API && w.parent && w.parent !== w && n < 500) { n++; w = w.parent; }
        return (w && w.API) ? w.API : null;
      } catch (e) { return null; }
    }
    function locate() {
      if (window.CURIOSEA_PREVIEW) { return null; }
      var a = find(window);
      if (!a) { try { if (window.opener) { a = find(window.opener); } } catch (e) {} }
      return a;
    }
    function ok(v) { return String(v) === "true"; }
    return {
      init: function () { api = locate(); if (!api) { return false; } try { active = ok(api.LMSInitialize("")); } catch (e) { active = false; } return active; },
      get: function (k) { if (!active) { return ""; } try { return String(api.LMSGetValue(k)); } catch (e) { return ""; } },
      set: function (k, v) { if (!active) { return false; } try { return ok(api.LMSSetValue(k, String(v))); } catch (e) { return false; } },
      commit: function () { if (!active) { return false; } try { return ok(api.LMSCommit("")); } catch (e) { return false; } },
      finish: function () { if (!active) { return false; } active = false; try { return ok(api.LMSFinish("")); } catch (e) { return false; } },
      active: function () { return active; }
    };
  }

  function richTextSource() {
    var COLORS = ["primary", "secondary", "text", "black", "white"];
    var MAX_RUNS = 600, MAX_SCAN = 50000;
    function href(u) {
      if (typeof u !== "string" || u.length > 2000 || !/^https?:\/\/[^\s"'<>\\]+$/i.test(u)) { return null; }
      if (/[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/.test(u) || /^https?:\/\/[^\/?#]*@/i.test(u)) { return null; }
      try { var x = new URL(u); if ((x.protocol !== "https:" && x.protocol !== "http:") || x.username || x.password || !x.hostname) { return null; } } catch (e) { return null; }
      return u;
    }
    function style(r) {
      var o = {};
      if (r.b === 1 || r.b === true) { o.b = 1; }
      if (r.i === 1 || r.i === true) { o.i = 1; }
      if (r.u === 1 || r.u === true) { o.u = 1; }
      if (typeof r.c === "string" && COLORS.indexOf(r.c) >= 0) { o.c = r.c; }
      if (typeof r.s === "number" && r.s === Math.round(r.s) && r.s >= 8 && r.s <= 96) { o.s = r.s; }
      var h = href(r.href); if (h) { o.href = h; }
      return o;
    }
    function same(a, b) { return a.b === b.b && a.i === b.i && a.u === b.u && a.c === b.c && a.s === b.s && a.href === b.href; }
    function run(t, st) { var o = { t: t }; ["b", "i", "u", "c", "s", "href"].forEach(function (k) { if (st[k] != null) { o[k] = st[k]; } }); return o; }
    function clean(rt, maxLen) {
      maxLen = maxLen || 5000;
      if (!Array.isArray(rt) || !rt.length) { return null; }
      var out = [], runs = 0, len = 0, stop = false;
      for (var i = 0; i < rt.length && !stop; i++) {
        var b = rt[i];
        if (!b || typeof b !== "object" || !Array.isArray(b.r)) { return null; }
        if ((out.length && len + 1 > maxLen) || i > MAX_SCAN || runs > MAX_SCAN) { break; }
        var k = b.k === "ul" || b.k === "ol" ? b.k : "p", blk = { k: k, r: [] };
        if (out.length) { len++; }
        out.push(blk);
        for (var j = 0; j < b.r.length && !stop; j++) {
          var r = b.r[j];
          if (!r || typeof r !== "object" || typeof r.t !== "string") { return null; }
          if (runs > MAX_SCAN) { stop = true; break; }
          var st = ++runs > MAX_RUNS ? {} : style(r), parts = r.t.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\t/g, " ").split("\n");
          for (var q = 0; q < parts.length && !stop; q++) {
            if (q > 0) { if (len + 1 > maxLen) { stop = true; break; } blk = { k: k, r: [] }; out.push(blk); len++; }
            var t = parts[q];
            if (len + t.length > maxLen) { t = t.slice(0, Math.max(0, maxLen - len)); stop = true; }
            len += t.length;
            if (!t) { continue; }
            var last = blk.r[blk.r.length - 1];
            if (last && same(last, st)) { last.t += t; } else { blk.r.push(run(t, st)); }
          }
        }
      }
      return out;
    }
    function plain(rt) { return rt.map(function (b) { return b.r.map(function (r) { return r.t; }).join(""); }).join("\n"); }
    function fromPlain(text) { return String(text || "").split("\n").map(function (l) { return { k: "p", r: l ? [{ t: l }] : [] }; }); }
    function rich(rt) { return rt.some(function (b) { return b.k !== "p" || b.r.some(function (r) { return r.b || r.i || r.u || r.c || r.s || r.href; }); }); }
    function get(obj, key, maxLen) {
      if (!obj || typeof obj !== "object" || obj[key + "Rt"] == null) { return null; }
      var rt = clean(obj[key + "Rt"], maxLen);
      return rt && rich(rt) && plain(rt) === String(obj[key] == null ? "" : obj[key]) ? rt : null;
    }
    function title(rt) {
      if (!rt || rt.length !== 1 || rt[0].k !== "p") { return null; }
      var r = rt[0].r.map(function (x) { var o = run(x.t, style(x)); delete o.href; delete o.u; return o; }), out = [];
      r.forEach(function (x) { var last = out[out.length - 1]; if (last && same(last, style(x))) { last.t += x.t; } else { out.push(x); } });
      var t = [{ k: "p", r: out }];
      return rich(t) ? t : null;
    }
    function tget(obj, key, maxLen) { var r = get(obj, key, maxLen); return r ? title(r) : null; }
    function opt(rt) {
      if (!rt || rt.length !== 1 || rt[0].k !== "p") { return null; }
      var out = [];
      rt[0].r.forEach(function (x) { var o = run(x.t, style(x)); delete o.href; var last = out[out.length - 1]; if (last && same(last, style(o))) { last.t += o.t; } else { out.push(o); } });
      var t = [{ k: "p", r: out }];
      return rich(t) ? t : null;
    }
    function oget(obj, key, maxLen) { var r = get(obj, key, maxLen); return r ? opt(r) : null; }
    function nodes(rt, o) {
      o = o || {};
      var d = document, frag = d.createDocumentFragment(), list = null, lk = null;
      function fill(parent, runs) {
        if (!runs.length) { parent.appendChild(d.createElement("br")); return; }
        runs.forEach(function (r) {
          var st = style(r), cls = [];
          if (st.b) { cls.push("rt-b"); } if (st.i) { cls.push("rt-i"); } if (st.u) { cls.push("rt-u"); }
          if (st.href) { cls.push("rta"); } if (st.c) { cls.push("rtc-" + st.c); } if (st.s) { cls.push("rts"); }
          if (!cls.length) { parent.appendChild(d.createTextNode(r.t)); return; }
          var e = d.createElement(st.href && !o.inline ? "a" : "span");
          e.className = cls.join(" ");
          if (st.s) { e.style.setProperty("--fs", String(st.s)); }
          if (st.href && !o.inline) { e.href = st.href; e.target = "_blank"; e.rel = "noopener noreferrer"; if (o.hrefTitle) { e.title = o.hrefTitle(st.href); } }
          e.textContent = r.t;
          parent.appendChild(e);
        });
      }
      rt.forEach(function (b) {
        if (b.k === "p") { list = null; var p = d.createElement(o.inline ? "span" : "p"); p.className = "rtp"; fill(p, b.r); frag.appendChild(p); return; }
        if (!list || lk !== b.k) { list = d.createElement(o.inline ? "span" : b.k); list.className = "rtl rt" + b.k; lk = b.k; frag.appendChild(list); }
        var li = d.createElement(o.inline ? "span" : "li"); li.className = "rtli"; fill(li, b.r); if (li.childNodes.length === 1 && li.firstChild.nodeName === "A") { li.className += " rtla"; } list.appendChild(li);
      });
      return frag;
    }
    return { COLORS: COLORS, clean: clean, plain: plain, fromPlain: fromPlain, rich: rich, get: get, nodes: nodes, style: style, href: href, title: title, tget: tget, opt: opt, oget: oget };
  }
  var CRT = richTextSource();

  function playerSource() {
    "use strict";
    var C = window.COURSE, S = C.slides, N = S.length, L = C.labels;
    S.forEach(function (s0) { if (s0 && s0.type === "layout" && !Array.isArray(s0.cells)) { s0.cells = []; } });
    S.forEach(function (s0) {
      if (!s0 || s0.type !== "layout") { return; }
      s0.cells.forEach(function (c0) {
        if (!c0 || typeof c0 !== "object" || c0.k !== "steps") { return; }
        c0.items = (Array.isArray(c0.items) ? c0.items : []).filter(function (x) { return x && typeof x === "object"; }).slice(0, 6);
        if (c0.items.length < 2) { delete c0.k; }
      });
    });
    var idx = 0, viewed = [], i, started = Date.now(), done = false, closed = false;
    var answers = {};
    var watched = {};
    var vpos = {};
    var attempt = 1;
    var resultState = null;
    var qIdx = [];
    var cdone = {};
    var seenMask = {};
    var ICO = C.icons || {};
    var seq = C.nav === "seq";
    var vMobile = function () { try { return window.matchMedia("(max-width: 1024px) and (pointer: coarse)").matches || window.innerWidth < 700; } catch (e) { return window.innerWidth < 700; } };
    var VT = C.vt && typeof C.vt === "object" && !C.single && (!C.vt.m || vMobile()) ? C.vt : null, VN = VT ? Math.max(0, Math.min(200, VT.n | 0)) : 0, vMaxK = 0;
    var repeating = false;
    var pcS = C.lang === "en" || C.lang === "pt" ? "%" : " %", pcN = pcS.replace(" ", "\u00a0");
    var PL = ({
      es: { pgTx: "Texto de la página", pgTb: "Tabla. Se desplaza hacia los lados", pgAlt0: "Imagen de esta página, sin descripción.", pgTxOf: " de: {t}", pgIn: "En la imagen:", pgAlt: "Imagen de esta página. Su texto está a continuación.", pgAltD: "Imagen de esta página. Su descripción está a continuación.", gImg: "Imagen:", xUsed: "ya elegida", endNo: "No hemos podido confirmar que tu avance se haya guardado. Avisa a quien gestiona el curso.", xChange: "Cambia tu respuesta antes de volver a comprobar.", on: "activado", off: "desactivado", onShort: "sí", offShort: "no", a11yOnLbl: "Modo accesible activado", a11yNote: "Estás viendo el modo accesible: texto más grande y sin animaciones.", a11yOff: "Desactivar",
        review: "Pregunta de repaso", reviewHint: "No cuenta para la nota", seenN: "vistos", previewOne: "Vista previa de una diapositiva",
        needSteps: "Abre todos los pasos para continuar ({n} de {t} vistos).", stSub: "Abre cada paso para ver un ejemplo.", stSee: "Ver ejemplo", stHide: "Ocultar ejemplo", stSeen: "Visto", stStep: "Paso {n}", stCount: "{n} de {t} pasos vistos", stLeft1: "Abre el paso que falta para continuar.", stLeftN: "Abre los pasos que faltan para continuar.", stClose: "Cerrar el ejemplo",
        needCards: "Abre todas las tarjetas para continuar ({n} de {t} vistas).", needPoints: "Abre todos los puntos de la imagen para continuar ({n} de {t} vistos).", needItems: "Abre todos los elementos de la infografía para continuar ({n} de {t} vistos).",
        needVideo: "Mira el vídeo hasta el final para continuar.", needAnswer: "Responde y pulsa Comprobar para continuar.",
        missing1: "Te falta 1 página", missingN: "Te faltan {n} páginas", missingBody: "Todavía no has visto todo el curso. Pulsa una para ir a ella:", goFirst: "Ir a la primera", stay: "Seguir en el curso", missHint: "Pulsa «Terminar» para ver cuáles y volver a ellas.", missHint1: "Pulsa «Terminar» para ver cuál es y volver a ella.", missList: "Páginas que te faltan", goTo: "Ir a la página {n}: {k}, {t}", kTalk: "Conversación", kVideo: "Vídeo", kQ: "Pregunta", kDec: "Decisión", kGame: "Juego", kPage: "Página",
        resumeTitle: "¿Continuar donde lo dejaste o empezar de nuevo?", resumeBody: "Si empiezas de nuevo se borran tus respuestas y tu avance. Tu última nota se conserva en la plataforma hasta que termines otra vez.", resumeGo: "Continuar donde lo dejé", resumeNew: "Empezar de nuevo",
        stepOf: "Paso {n} de {t}", menuTitle: "Menú del curso", menuSlides: "Diapositivas", mnCur: "diapositiva actual", mnSeen: "vista", mnPend: "pendiente", mnLock: "bloqueada hasta completar las anteriores", mnLocked: "Todavía no puedes ir a esa diapositiva: completa antes las anteriores.", mnGo: "Ir a",
        redoTitle: "Ya has terminado este curso", redoBody: "¿Quieres repetirlo entero? Se borrarán tus respuestas y tu avance. Tu última nota se conserva en la plataforma hasta que termines otra vez.", redoGo: "Repetir el curso", redoKeep: "Seguir donde lo dejé", dialog: "Aviso",
        decision: "Decisión", decHint: "Elige una opción. Después podrás volver y probar las demás.", decTry: "Puedes probar otra opción o seguir con la que elegiste.", decChosen: "Tu elección", decSeen: "Vista", decSub: "Elige una opción: verás qué pasa.",
        needChoice: "Elige una opción para continuar.", option: "Opción", yourChoice: "Has elegido", goodChoice: "Buena elección", betterChoice: "Hay una opción más adecuada: puedes probar otra.", tryOther: "Probar otra opción",
        endTitle: "Has llegado al final", qiEyebrow: "Cuestionario final", qiTitle: "Comprueba lo que has aprendido", qiStart: "Empezar el cuestionario", qiN1: "1 pregunta", qiN: "{n} preguntas", qiPass: "Nota mínima: {n} %", qiAtt: "Intentos: {n}", qiAttInf: "Intentos: sin límite", qiKeepLast: "Se guarda la última nota", qiKeepBest: "Se guarda la mejor nota", qiTry: "Intento {n} de {t}", qiTryN: "Intento {n}", qiNoMore: "Has agotado los intentos del cuestionario. Tu nota ya está guardada.", qiList: "Datos del cuestionario", qPassed: "Cuestionario superado", qFailed: "Cuestionario no superado", qPassMsg: "Has superado el cuestionario final.", qFailTitle: "Esta vez no has aprobado", keptBest: "Se conserva tu mejor nota", thisTry: "En este intento: {n} %", keptNote: "Tu nota guardada no cambia: cuenta la mejor.",
        endMsg: "Has visto todas las páginas del curso. Pulsa «Terminar» para cerrar.", doneTitle: "Ya has terminado este curso", doneBody: "Has agotado los intentos del cuestionario y tu nota ya está guardada. Puedes repasar los contenidos cuando quieras: no cambia la nota.", reviewGo: "Repasar el contenido", freshGo: "Empezar desde cero", freshNote: "«Empezar desde cero»: se borra tu avance y vuelves a tener todos los intentos.", ptEyebrow: "Cuestionario inicial", ptTitle: "Antes de empezar, comprueba lo que ya sabes", ptText: "Responde a unas preguntas de cada sección. Las secciones que ya domines quedarán superadas: podrás saltarlas o verlas si quieres.", ptStart: "Empezar el cuestionario", ptPct: "Superas una sección con el {n}\u00a0% de aciertos", ptNoScore: "En las secciones que superes, lo que aciertes cuenta para la nota final", ptNeed: "Responde y pulsa «Responder» para continuar.", ptOpt: "Lo que ya sabes será opcional", ptList: "Datos del cuestionario inicial", ptDone: "Ya has hecho el cuestionario inicial.", ptSeeItin: "Ver tu itinerario", ptKick: "Cuestionario inicial · Pregunta {n} de {t}", ptAnswer: "Responder", ptSaved: "Respuesta guardada.", ptSavedHint: "Pulsa «Siguiente» para continuar. Al final verás qué secciones ya dominas.", itTitle: "Tu itinerario", itNone: "En el cuestionario inicial no has superado ninguna sección: te toca verlas todas.", itOne: "En el cuestionario inicial has superado {x}. Es opcional: puedes repasarla si quieres.", itMany: "En el cuestionario inicial has superado {x}. Son opcionales: puedes repasarlas si quieres.", itAnd: " y ", itSeq: "Al terminar cada sección se abre la siguiente.", itStart: "Empezar", itGo: "Continuar", itStartBy: "Empezar por «{x}»", itContBy: "Continuar por «{x}»", itCur: "Estás aquí", itSup: "Superada · opcional", itSupSr: "superada en el cuestionario inicial, opcional", itOk: "Repasar", itOkSr: "vista, repasar", itPend: "Empezar", itLockSr: "bloqueada, se abre al terminar las anteriores", itLocked: "«{x}» se abrirá cuando termines las secciones anteriores. ¡Sigue con «{y}»!", itLockedEnd: "«{x}» se abrirá cuando termines las secciones anteriores.", itToca: "Te toca", ixSup: "Superada · puedes saltarla", ixSupSr: "superada en el cuestionario inicial, puedes saltarla", ixBack: "Has terminado el cuestionario inicial.", ixOne: "En el cuestionario inicial has superado {x}: puedes saltarla o repasarla.", ixMany: "En el cuestionario inicial has superado {x}: puedes saltarlas o repasarlas.", ptSeeIx: "Ver el índice", ptFirst: "Antes, haz el cuestionario inicial.", ptCont: "Continuar el cuestionario", ixContPt: " · Continúa el cuestionario inicial", ixAfterPt: "Después del cuestionario", ixAfterPtSr: "se abre después del cuestionario inicial", ixStartPt: " · Empieza por el cuestionario inicial", gateBack: "Antes, completa lo que falta: te llevamos allí.", itYa: "Ya superadas (opcional)", itAcur: "Estás aquí", itAlk: "Bloqueada hasta terminar la anterior", itApe: "Pendiente", itAok: "Vista", itAsup: "Superada en el cuestionario · opcional", itList: "Secciones del curso", mnSup: "Superada en el cuestionario inicial", mnSeenTag: "Vista", mnSupTag: "Superada", mnSupSr: "superada en el cuestionario inicial, opcional", cbTitle: "Desglose de la nota", cbPre: "Secciones superadas en el cuestionario inicial ({n})", cbQuiz: "Cuestionario final (resto de secciones)", cbTot: "Total", cbOf: "{a} de {b}", allBadge: "Curso superado con el cuestionario inicial", allMsg: "Has superado el curso con el cuestionario inicial: ya dominabas todas las secciones y tu nota es la del cuestionario.", allMiss1: "Has superado el curso con el cuestionario inicial. No superaste {x}, que no tiene preguntas en el cuestionario final: te recomendamos repasarla.", allMissN: "Has superado el curso con el cuestionario inicial. No superaste {x}, que no tienen preguntas en el cuestionario final: te recomendamos repasarlas.", cbScore: "Tu nota · {a} de {b} preguntas (cuestionario inicial y cuestionario)", rvLow: "No has llegado a la nota mínima: tienes un {a}\u00a0% y necesitas un {b}\u00a0%.", rvNear: " Estás cerca.", rvRec: " Te recomendamos repasar:", rvRow: "{a} de {b} falladas", rvSkipped: "Te la saltaste en el cuestionario inicial", rvSup: "Superada en el cuestionario inicial", rvGo: "Repasar", rvGoSr: "Repasar «{x}»", rvAll: "Repasar secciones", rvLater: "Cuando quieras, puedes volver a intentarlo.", rvLeft1: " Te queda 1 intento.", rvLeftN: " Te quedan {n} intentos.", rvNone: "Ya no te quedan intentos: puedes repasar el contenido cuando quieras.", rvList: "Secciones para repasar", passedBody: "Ya has aprobado el cuestionario y tu nota está guardada. Puedes repasar los contenidos cuando quieras: no cambia la nota.", rsTitle: "¿Quieres empezar desde el principio?", rsBodyQ: "Sí: se borra tu avance y vuelves a tener todos los intentos.\nNo: sigues donde lo dejaste.", rsBody: "Sí: se borra tu avance.\nNo: sigues donde lo dejaste.", rsKeep: "\nTu nota se conserva en la plataforma hasta que termines otra vez.", rsLast: " Si repites, cuenta la nota que saques entonces.", rsYes: "Sí", rsNo: "No, seguir", ixTitle: "Contenidos del curso", ixSeen: "{p}\u00a0% del curso visto", ixAt: " · Estás en «{x}»", ixGo: "Continuar", ixMenu: "Índice de secciones", ixList: "Secciones del curso", ixBlock: "Bloque {n} · Secciones {a} a {b}", pgOf: "Página {n} de {t}", pgPrev: "Página anterior", pgNext: "Página siguiente", itLockGo: "Completa {y} para desbloquear «{x}».", itLockMany: "Completa las secciones anteriores para desbloquear «{x}».", itSeen: "Vista", itLockLbl: "Bloqueada", itLockShort: "Completa las anteriores", itLockNow: "Se abre cuando termines «{y}».", rsSec: "Tu resultado por secciones", rsOk1: "Correcta", rsKo1: "Para repasar", rsOkN: "{a} de {b} correctas", rsSecGo: "Ver tu resultado por secciones", rvListGo: "Ver las secciones para repasar", rsBack: "Volver a tu nota", rsSub: "Tu nota: {n}\u00a0%", rsSubKo: "nota mínima: {n}\u00a0%", rvRec2: " Te recomendamos repasar las secciones con fallos.", rsOk: "{a} de {b} acertadas", rsKo: "{a} de {b} falladas", rsSupd: "Superada en el cuestionario inicial", rsAll: "Resultado de las secciones", rnNote: "{a} de {b} respuestas correctas", rnMin: "Nota mínima: {n}\u00a0%", rnHow: "Cómo se calcula tu nota", rnPre: "Cuestionario inicial", rnPreN: "({n} secciones superadas)", rnPre1: "(1 sección superada)", rnQuiz: "Cuestionario final", rnQuizN: "(resto de secciones)", rnFoot: "La nota combina las secciones superadas en el cuestionario inicial y el cuestionario final.", ctPre: "Cuestionario", ctOpt: "Opcional", ctPreSr: "Cuestionario inicial: no cuenta para el progreso", ctOptSr: "Sección opcional: no cuenta para el progreso", tryAgain: "Inténtalo otra vez", tryAgainSr: "Vuelve a elegir tu respuesta.", seeAns: "Ver la respuesta", qNext: "Siguiente pregunta", qSeeRes: "Ver el resultado", noneTitle: "No has llegado a la nota mínima", noneMsg: "Ya no te quedan intentos. El contenido sigue abierto para repasar.", rvSecs: "Repasar las secciones" },
      en: { pgTx: "Page text", pgTb: "Table. It scrolls sideways", pgAlt0: "Image of this page, without a description.", pgTxOf: " for: {t}", pgIn: "In the image:", pgAlt: "Image of this page. Its text follows.", pgAltD: "Image of this page. Its description follows.", gImg: "Image:", xUsed: "already chosen", endNo: "We could not confirm that your progress was saved. Please tell the person who manages the course.", xChange: "Change your answer before checking again.", on: "on", off: "off", onShort: "on", offShort: "off", a11yOnLbl: "Accessible mode on", a11yNote: "You are viewing the accessible mode: larger text and no animations.", a11yOff: "Turn off",
        review: "Practice question", reviewHint: "It does not count towards your score", seenN: "viewed", previewOne: "Preview of one slide",
        needSteps: "Open all the steps to continue ({n} of {t} seen).", stSub: "Open each step to see an example.", stSee: "See example", stHide: "Hide example", stSeen: "Seen", stStep: "Step {n}", stCount: "{n} of {t} steps seen", stLeft1: "Open the remaining step to continue.", stLeftN: "Open the remaining steps to continue.", stClose: "Close the example",
        needCards: "Open all the cards to continue ({n} of {t} seen).", needPoints: "Open all the points on the image to continue ({n} of {t} seen).", needItems: "Open all the infographic items to continue ({n} of {t} seen).",
        needVideo: "Watch the video to the end to continue.", needAnswer: "Answer and press Check to continue.",
        missing1: "You have 1 page left to see", missingN: "You have {n} pages left to see", missingBody: "You have not seen the whole course yet. Choose a page below to go to it:", goFirst: "Go to the first page", stay: "Stay in the course", missHint: "Press “Finish” to see which ones and go back to them.", missHint1: "Press “Finish” to see what is left and go back to it.", missList: "Pages you have left to see", goTo: "Go to page {n}: {k}, {t}", kTalk: "Conversation", kVideo: "Video", kQ: "Question", kDec: "Decision", kGame: "Game", kPage: "Page",
        resumeTitle: "Continue where you left off or start again?", resumeBody: "If you start again your answers and progress are deleted. Your last score stays in the platform until you finish again.", resumeGo: "Continue where I left off", resumeNew: "Start again",
        stepOf: "Step {n} of {t}", menuTitle: "Course menu", menuSlides: "Slides", mnCur: "current slide", mnSeen: "seen", mnPend: "not seen yet", mnLock: "locked until you complete the previous ones", mnLocked: "You cannot go to that slide yet: complete the previous ones first.", mnGo: "Go to",
        redoTitle: "You have already finished this course", redoBody: "Do you want to repeat the whole course? Your answers and progress will be deleted. Your last score stays in the platform until you finish again.", redoGo: "Repeat the course", redoKeep: "Stay where I left off", dialog: "Notice",
        decision: "Decision", decHint: "Choose an option. Afterwards you can come back and try the others.", decTry: "You can try another option or carry on with the one you chose.", decChosen: "Your choice", decSeen: "Seen", decSub: "Choose an option: see what happens.",
        needChoice: "Choose an option to continue.", option: "Option", yourChoice: "You chose", goodChoice: "Good choice", betterChoice: "There is a better option: you can try another one.", tryOther: "Try another option",
        endTitle: "You have reached the end", qiEyebrow: "Final quiz", qiTitle: "Check what you have learned", qiStart: "Start the quiz", qiN1: "1 question", qiN: "{n} questions", qiPass: "Passing score: {n}%", qiAtt: "Attempts: {n}", qiAttInf: "Attempts: unlimited", qiKeepLast: "Your last score is kept", qiKeepBest: "Your best score is kept", qiTry: "Attempt {n} of {t}", qiTryN: "Attempt {n}", qiNoMore: "You have used all the attempts of the quiz. Your score is already saved.", qiList: "Quiz details", qPassed: "Quiz passed", qFailed: "Quiz not passed", qPassMsg: "You have passed the final quiz.", qFailTitle: "You have not passed this time", keptBest: "Your best score is kept", thisTry: "In this attempt: {n}%", keptNote: "Your saved score does not change: the best one counts.",
        endMsg: "You have seen all the pages of the course. Press “Finish” to close.", doneTitle: "You have already finished this course", doneBody: "You have used all the attempts of the quiz and your score is saved. You can review the content whenever you want: it does not change your score.", reviewGo: "Review the content", freshGo: "Start from scratch", freshNote: "“Start from scratch”: your progress is deleted and you get all your attempts back.", ptEyebrow: "Initial quiz", ptTitle: "Before you start, check what you already know", ptText: "Answer a few questions about each section. The sections you already master will be passed: you can skip them or view them if you want.", ptStart: "Start the initial quiz", ptPct: "You pass a section with {n}% correct answers", ptNoScore: "In the sections you pass, your correct answers count towards your final score", ptNeed: "Answer and press “Answer” to continue.", ptOpt: "What you already know will be optional", ptList: "Initial quiz details", ptDone: "You have already done the initial quiz.", ptSeeItin: "See your learning path", ptKick: "Initial quiz · Question {n} of {t}", ptAnswer: "Answer", ptSaved: "Answer saved.", ptSavedHint: "Press “Next” to continue. At the end you will see which sections you already master.", itTitle: "Your learning path", itNone: "In the initial quiz you have not passed any section: you need to view them all.", itOne: "In the initial quiz you have passed {x}. It is optional: you can review it if you want.", itMany: "In the initial quiz you have passed {x}. They are optional: you can review them if you want.", itAnd: " and ", itSeq: "Each section opens when you finish the previous one.", itStart: "Start", itGo: "Continue", itStartBy: "Start with “{x}”", itContBy: "Continue with “{x}”", itCur: "You are here", itSup: "Passed · optional", itSupSr: "passed in the initial quiz, optional", itOk: "Review", itOkSr: "seen, review", itPend: "Start", itLockSr: "locked, opens when you finish the previous ones", itLocked: "“{x}” will open when you finish the previous sections. Carry on with “{y}”!", itLockedEnd: "“{x}” will open when you finish the previous sections.", itToca: "Your turn", ixSup: "Passed · you can skip it", ixSupSr: "passed in the initial quiz, you can skip it", ixBack: "You have finished the initial quiz.", ixOne: "In the initial quiz you have passed {x}: you can skip it or review it.", ixMany: "In the initial quiz you have passed {x}: you can skip them or review them.", ptSeeIx: "See the index", ptFirst: "First, do the initial quiz.", ptCont: "Continue the initial quiz", ixContPt: " · Continue the initial quiz", ixAfterPt: "After the initial quiz", ixAfterPtSr: "opens after the initial quiz", ixStartPt: " · Start with the initial quiz", gateBack: "First, complete what is missing: we are taking you there.", itYa: "Already passed (optional)", itAcur: "You are here", itAlk: "Locked until you finish the previous one", itApe: "Pending", itAok: "Seen", itAsup: "Passed in the initial quiz · optional", itList: "Course sections", mnSup: "Passed in the initial quiz", mnSeenTag: "Seen", mnSupTag: "Passed", mnSupSr: "passed in the initial quiz, optional", cbTitle: "Score breakdown", cbPre: "Sections passed in the initial quiz ({n})", cbQuiz: "Final quiz (other sections)", cbTot: "Total", cbOf: "{a} of {b}", allBadge: "Course passed with the initial quiz", allMsg: "You have passed the course with the initial quiz: you already mastered every section and your score is the initial quiz score.", allMiss1: "You have passed the course with the initial quiz. You did not pass {x}, which has no questions in the final quiz: we recommend reviewing it.", allMissN: "You have passed the course with the initial quiz. You did not pass {x}, which have no questions in the final quiz: we recommend reviewing them.", cbScore: "Your score · {a} of {b} questions (initial quiz and quiz)", rvLow: "You have not reached the passing score: you have {a}% and you need {b}%.", rvNear: " You are close.", rvRec: " We recommend reviewing:", rvRow: "{a} of {b} wrong", rvSkipped: "You skipped it in the initial quiz", rvSup: "Passed in the initial quiz", rvGo: "Review", rvGoSr: "Review “{x}”", rvAll: "Review sections", rvLater: "Whenever you want, you can try again.", rvLeft1: " You have 1 attempt left.", rvLeftN: " You have {n} attempts left.", rvNone: "You have no attempts left: you can review the content whenever you want.", rvList: "Sections to review", passedBody: "You have already passed the quiz and your score is saved. You can review the content whenever you want: it does not change your score.", rsTitle: "Do you want to start from the beginning?", rsBodyQ: "Yes: your progress is deleted and you get all your attempts back.\nNo: you carry on where you left off.", rsBody: "Yes: your progress is deleted.\nNo: you carry on where you left off.", rsKeep: "\nYour score stays in the platform until you finish again.", rsLast: " If you repeat, the score you get then is the one that counts.", rsYes: "Yes", rsNo: "No, carry on", ixTitle: "Course contents", ixSeen: "{p}% of the course seen", ixAt: " · You are in “{x}”", ixGo: "Continue", ixMenu: "Section index", ixList: "Course sections", ixBlock: "Block {n} · Sections {a} to {b}", pgOf: "Page {n} of {t}", pgPrev: "Previous page", pgNext: "Next page", itLockGo: "Complete {y} to unlock “{x}”.", itLockMany: "Complete the previous sections to unlock “{x}”.", itSeen: "Seen", itLockLbl: "Locked", itLockShort: "Finish the previous ones", itLockNow: "It opens when you finish “{y}”.", rsSec: "Your result by section", rsOk1: "Correct", rsKo1: "To review", rsOkN: "{a} of {b} correct", rsSecGo: "See your result by section", rvListGo: "See the sections to review", rsBack: "Back to your score", rsSub: "Your score: {n}%", rsSubKo: "passing score: {n}%", rvRec2: " We recommend reviewing the sections with mistakes.", rsOk: "{a} of {b} right", rsKo: "{a} of {b} wrong", rsSupd: "Passed in the initial quiz", rsAll: "Section results", rnNote: "{a} of {b} correct answers", rnMin: "Passing score: {n}%", rnHow: "How your score is calculated", rnPre: "Initial quiz", rnPreN: "({n} sections passed)", rnPre1: "(1 section passed)", rnQuiz: "Final quiz", rnQuizN: "(other sections)", rnFoot: "The score combines the sections passed in the initial quiz and the final quiz.", ctPre: "Initial quiz", ctOpt: "Optional", ctPreSr: "Initial quiz: does not count towards progress", ctOptSr: "Optional section: does not count towards progress", tryAgain: "Try again", tryAgainSr: "Choose your answer again.", seeAns: "See the answer", qNext: "Next question", qSeeRes: "See the result", noneTitle: "You have not reached the passing score", noneMsg: "You have no attempts left. The content is still open for review.", rvSecs: "Review the sections" }
    })[C.lang === "en" ? "en" : "es"];
    PL.rsNoPt = C.lang === "en" ? "Not passed in the initial quiz" : "No superada en el cuestionario inicial";
    PL.rsNoPtSr = C.lang === "en" ? "Not passed in the initial quiz. It has no questions of its own in the final quiz: we recommend reviewing it" : "No superada en el cuestionario inicial. No tiene preguntas propias en el cuestionario final: te recomendamos repasarla";
    PL.rsNoPtSr2 = C.lang === "en" ? "Not passed in the initial quiz. None of its questions came up in this attempt of the final quiz: we recommend reviewing it" : "No superada en el cuestionario inicial. En este intento del cuestionario final no te ha salido ninguna pregunta suya: te recomendamos repasarla";
    PL.rsNsOk = C.lang === "en" ? "Correct; you still need to view it" : "Acertada; hay que verla igualmente";
    PL.rsNsOkSr = C.lang === "en" ? "Correct in the initial quiz; this section cannot be skipped, so you still need to view it" : "Acertada en el cuestionario inicial; esta sección no se puede saltar, así que hay que verla igualmente";
    PL.cvStart = C.lang === "en" ? "Start the course" : "Empezar el curso";/*LZT{*/
    function txIn(o, t) { if (t && typeof t === "object") { for (var k in o) { if (Object.prototype.hasOwnProperty.call(o, k) && Object.prototype.hasOwnProperty.call(t, k) && typeof t[k] === "string") { o[k] = t[k]; } } } return o; }
    var TX = C.tx && typeof C.tx === "object" ? C.tx : null;
    if (TX) { txIn(PL, TX.PL); }/*}LZT*/
    var DUR = typeof C.dur === "number" && C.dur >= 1 && C.dur <= 600 ? Math.floor(C.dur) : 0;
    var IXD = typeof C.ixd === "string" && /^(list|cards|steps|side)$/.test(C.ixd) ? C.ixd : "";
    var IXS = C.ixs !== 0;
    function durText() {
      if (!DUR) { return ""; }
      var hh = Math.floor(DUR / 60), mm = DUR % 60;
      return hh ? hh + " h" + (mm ? " " + mm + " min" : "") : mm + " min";
    }
    function renderCover(k) {
      var q = S[k], d = /^(full|side|theme|center|band|card)$/.test(q.d) ? q.d : "full";
      var withImg = !!q.img && d !== "theme" && d !== "center";
      qpanel.innerHTML = ""; qpanel.className = "cv cv-" + d + (withImg ? " cv-img" : " cv-noimg");
      if (withImg) { var md = el("div", "cvmedia"); var im = pic(q.img, "cvpic"); if (q.img.z > 1) { im.style.transformOrigin = im.style.objectPosition; im.style.transform = "scale(" + q.img.z + ")"; } md.appendChild(im); qpanel.appendChild(md); }
      var b = el("div", "cvbody");
      var kk = [q.kick || "", durText()].filter(Boolean).join(" \u00b7 ");
      if (kk) { b.appendChild(el("p", "cvkick", kk)); }
      var h = el("h2", "qprompt cvtitle", q.title || document.title || ""); h.tabIndex = -1; b.appendChild(h);
      if (q.sub) { b.appendChild(el("p", "cvsub", q.sub)); }
      var act = el("div", "qactions cvact"), bt = arrBtn("qbtn cvgo", PL.cvStart); bt.type = "button";
      bt.addEventListener("click", function () { go(1); });
      act.appendChild(bt); b.appendChild(act);
      qpanel.appendChild(b);
    }
    ///*LZD{*/
    var QE = C.cm === "quiz" && (C.qe === 1 || C.qe === 2) ? C.qe : 0, qeSay = "", eqRvN = 0, eqRev = false;
    var EQ = C.lang === "en" ? { kq: "Final quiz", ke: "End of the course", ok: "Passed", ko: "Not passed yet", ko0: "Not passed", line: "Your score: {a}% · you needed {b}%",
      you: "your score", need: "to pass", fin: "Finish the course", tI: "You have reached the end", fI: "Almost there", tM: "Course completed", fM: "Quiz not passed", tC: "Congratulations!", fC: "You nearly made it", sC: "You have finished the course and passed the final quiz.", sCf: "Review the course and try again.",
      rq: "Retake the quiz", rv: "Take the course again", rvh: "With “Take the course again” you start from the first slide and get your quiz attempts back.",
      dt: "Take the course again from scratch?", db: "You will start from the first slide and have all your quiz attempts again. Your current score stays until you finish the new attempt.", dbB: "You will start from the first slide and have all your quiz attempts again. Your current score stays until you finish the new attempt; your best score will be kept.", go: "Start from scratch", no: "Cancel",
      done: "You have finished the final quiz.", doneOk: "You have finished and passed the final quiz.", doneKo: "You have finished the final quiz but have not passed yet (you needed {b}%).", see: "Final quiz result" } :
      { kq: "Cuestionario final", ke: "Fin del curso", ok: "Aprobado", ko: "No aprobado todavía", ko0: "No aprobado", line: "Tu nota: {a} % · necesitabas {b} %",
      you: "tu nota", need: "para aprobar", fin: "Terminar el curso", tI: "Has llegado al final", fI: "Casi lo tienes", tM: "Curso completado", fM: "Cuestionario no superado", tC: "¡Enhorabuena!", fC: "Te ha faltado poco", sC: "Has terminado el curso y aprobado el cuestionario final.", sCf: "Repasa el curso y vuelve a intentarlo.",
      rq: "Repetir el cuestionario", rv: "Volver a hacer el curso", rvh: "Con «Volver a hacer el curso» empiezas desde la primera diapositiva y recuperas los intentos del cuestionario.",
      dt: "¿Volver a hacer el curso desde cero?", db: "Empezarás desde la primera diapositiva y tendrás de nuevo todos los intentos del cuestionario. Tu nota actual se mantiene hasta que termines el nuevo intento.", dbB: "Empezarás desde la primera diapositiva y tendrás de nuevo todos los intentos del cuestionario. Tu nota actual se mantiene hasta que termines el nuevo intento; se guardará la mejor de tus notas.", go: "Empezar desde cero", no: "Cancelar",
      done: "Has terminado el cuestionario final.", doneOk: "Has terminado el cuestionario final y lo has aprobado.", doneKo: "Has terminado el cuestionario final, pero todavía no lo has aprobado (necesitabas {b} %).", see: "Resultado del cuestionario final" };/*LZT{*/
    if (TX) { txIn(EQ, TX.EQ); }/*}LZT*/
    /*}LZD*/
    for (i = 0; i < N; i++) {
      viewed.push(false);
      if (S[i].type === "question" && !S[i].ng) { qIdx.push(i); }
      if (S[i].type === "layout") { for (var c0 = 0; c0 < S[i].cells.length; c0++) { if (S[i].cells[c0] && S[i].cells[c0].k === "quiz" && !S[i].cells[c0].ng) { qIdx.push(i + "." + c0); } } }
    }/*LZC{*/
    var cst = {}, cMute = 0, cM = null;   ///*}LZC*//*LZG{*/
    var gIdx = [], gst = {}, gres = {};
    var gQz = qIdx.length > 0;
    for (i = 0; i < N; i++) { if (S[i].type === "game" && S[i].gr === 1) { gIdx.push(i); } }/*}LZG*/
    var LETTERS = "ABCD", D = {}, BR = [], choice = {}, tried = {};
    function isDec(s) { if (!s || typeof s !== "object") { return false; } if (s.type === "decision") { return true; } var c = s.type === "layout" && typeof s.dc === "number" && Array.isArray(s.cells) ? s.cells[s.dc] : null; return !!c && typeof c === "object" && c.k === "dec" && Array.isArray(c.options); }
    function decOf(s) { return s.type === "decision" ? s : s.cells[s.dc]; }
    for (i = 0; i < N; i++) { BR.push(null); }
    for (i = 0; i < N; i++) {
      if (!isDec(S[i]) || !Array.isArray(decOf(S[i]).options)) { continue; }
      var dn = Math.min(4, decOf(S[i]).options.length), dd = { n: dn, a: [], z: [], m: N }, j0 = i + 1, lastO = 0, cnt0 = [0, 0, 0, 0];
      for (var o0 = 0; o0 < dn; o0++) { dd.a.push(-1); dd.z.push(-1); }
      while (j0 < N && !isDec(S[j0]) && S[j0].type !== "result" && typeof S[j0].bo === "number" && S[j0].bo === Math.floor(S[j0].bo) && S[j0].bo >= lastO && S[j0].bo < dn && ++cnt0[S[j0].bo] <= 5) {
        var bo0 = S[j0].bo; lastO = bo0; if (dd.a[bo0] < 0) { dd.a[bo0] = j0; } dd.z[bo0] = j0; BR[j0] = [i, bo0]; j0++;
      }
      dd.m = j0; D[i] = dd; i = j0 - 1;
    }
    function branchOk(k) { var b = BR[k]; return !b || choice[b[0]] === b[1]; }
    function onPath(k) { return branchOk(k) && !(PRE && (ptHidden(k) || (optional(k) && !seeSec[secOf(k)]))); }
    function pathSlides() { var out = []; for (var k = 0; k < N; k++) { if (onPath(k)) { out.push(k); } } return out; }
    function menuSlides() { var out = []; for (var k = 0; k < N; k++) { if (branchOk(k) && !(PRE && ptHidden(k)) && !(S[k].type === "itin" && ixRet())) { out.push(k); } } return out; }
    function preBlock(k) { var t = S[k].type; return !!PRE && (t === "ptintro" || t === "itin" || (t === "question" && S[k].pt === 1)); }
    function counts(k) { return k >= 0 && k < N && !(PRE && (optional(k) || preBlock(k))); }
    function countedSlides() { return pathSlides().filter(counts); }
    function brMore() {
      var n = 0;
      Object.keys(D).forEach(function (d) {
        var x = D[d], mx = 0; if (!onPath(+d) || choice[d] != null) { return; }
        for (var o = 0; o < x.n; o++) { var c = 0; if (x.a[o] >= 0) { for (var j = x.a[o]; j <= x.z[o]; j++) { if (counts(j)) { c++; } } } mx = Math.max(mx, c); }
        n += mx;
      });
      return n;
    }
    function pno(k) { var cs = countedSlides(), p = cs.indexOf(k); if (p >= 0) { return p + 1; } var ps = pathSlides(); p = ps.indexOf(k); return p < 0 ? k + 1 : p + 1; }
    function ptot() { return countedSlides().length + brMore(); }
    function progPct() { var cs = countedSlides(), n = 0; cs.forEach(function (k) { if (viewed[k]) { n++; } }); var p = cs.length ? Math.floor(n * 100 / cs.length + 1e-9) : 100; return p === 100 && ((typeof explorePending === "function" && explorePending()) || quizOpen()) ? 99 : p; }
    function quizOpen() { return QUIZ && !done && !(resultState && resultState.passed); }
    function lastOfPath() { var ps = pathSlides(); return ps[ps.length - 1]; }
    function entryOf(k) { var b = BR[k]; return b && choice[b[0]] !== b[1] ? b[0] : k; }
    function slideOf(item) { return typeof item === "number" ? item : parseInt(item, 10); }
    var hasQuiz = qIdx.length > 0/*LZG{*/ || gIdx.length > 0/*}LZG*/;
    var maxAttempts = C.attempts > 0 ? C.attempts : 0;
    var passScore = C.passScore;
    var CM = C.cm === "quiz" || C.cm === "view" ? C.cm : null;
    var QUIZ = CM === "quiz" && hasQuiz;
    var hideOk = QUIZ && C.hideOk === 1;
    function okNow() { return !hideOk && maxAttempts > 0 && attempt >= maxAttempts; }
    var rvHold = {}, rvTried = {};
    var xs = {}, xt = {}, xmk = {}, xtx = {};
    var xnarrow = window.matchMedia ? window.matchMedia("(max-width: 640px)") : null;
    var SHUF = QUIZ && C.shuf === 1 && qIdx.every(function (q) { return typeof q === "number"; });
    var SAQ = []; for (i = 0; i < N; i++) { if (S[i].type === "question" && S[i].sa === 1 && S[i].qtype !== "truefalse" && S[i].options.length > 1) { SAQ.push(i); } }
    var SEEDED = SHUF || SAQ.length > 0;
    var qseed = 0, qmap = {}, operm = {};
    function rngOf(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function shuffled(arr, rnd) { var a = arr.slice(); for (var i2 = a.length - 1; i2 > 0; i2--) { var j2 = Math.floor(rnd() * (i2 + 1)), t = a[i2]; a[i2] = a[j2]; a[j2] = t; } return a; }
    function applySeed(seed) {
      qseed = seed; qmap = {}; operm = {};
      if (!SEEDED) { return; }
      var rnd = rngOf(seed);
      if (SHUF) { var real = typeof activeReal === "function" && qAll ? activeReal() : qIdx, order = shuffled(real, rnd); qIdx.forEach(function (pos, n) { qmap[pos] = order[n]; }); }
      SAQ.forEach(function (q) { var n2 = S[q].options.length, base = []; for (var o = 0; o < n2; o++) { base.push(o); } operm[q] = shuffled(base, rnd); });
    }
    function orderKey() { return qIdx.map(function (p2) { return qmap[p2]; }).join(",") + "|" + Object.keys(operm).map(function (q) { return (operm[q] || []).join(""); }).join(","); }
    function newSeed() {
      var before = SEEDED && qseed ? orderKey() : null, s0;
      for (var t2 = 0; t2 < 12; t2++) { s0 = 1 + Math.floor(Math.random() * 2147483646); applySeed(s0); if (before === null || orderKey() !== before) { break; } }
    }
    function isRight(q, sel) { var r = sel.length > 0; q.options.forEach(function (o, j) { if (!!o.correct !== (sel.indexOf(j) >= 0)) { r = false; } }); return r; }
    function realQ(k) { return SHUF && qmap[k] != null ? qmap[k] : k; }
    function exhausted() { return QUIZ && maxAttempts > 0 && (attempt > maxAttempts || (attempt === maxAttempts && !!resultState && resultState.attempt === attempt && !resultState.passed)); }
    var PRE = CM && C.pre && typeof C.pre === "object" ? C.pre : null;
    var NSEC = C.pre && typeof C.pre === "object" ? Math.max(0, Math.min(200, C.pre.n | 0)) : C.six && typeof C.six === "object" ? Math.max(0, Math.min(200, C.six.n | 0)) : 0;
    var ptQ = [], itinK = -1;
    for (i = 0; i < N; i++) { if (S[i].type === "question" && S[i].pt === 1) { ptQ.push(i); } if (S[i].type === "itin" && itinK < 0) { itinK = i; } }
    if (PRE && (!ptQ.length || itinK < 0)) { PRE = null; }
    var IXF = -1;
    for (i = 0; i < N; i++) { if (S[i].type === "index" && S[i].fx === 1) { IXF = i; break; } }
    var ptBack = false, ptBackSaid = false;
    function ixRet() { return !!PRE && IXF >= 0 && itinK > IXF; }
    var PCT = PRE ? Math.max(1, Math.min(100, PRE.p | 0)) : 100, NOSKIP = PRE && Array.isArray(PRE.x) ? PRE.x : [];
    var ptRes = null;
    var seeSec = {};
    var qAll = qIdx.slice();
    function ptTally() { var t = []; ptQ.forEach(function (k) { var ev = S[k].ev; if (typeof ev !== "number" || ev >= NSEC) { return; } if (!t[ev]) { t[ev] = [0, 0]; } t[ev][1]++; if (answers[k] && answers[k].ok) { t[ev][0]++; } }); return t; }
    function ptCount(sc) { return ptQ.filter(function (k) { return S[k].ev === sc; }).length; }
    function effPct() { return QUIZ ? Math.max(PCT, Math.min(100, Math.ceil(passScore))) : PCT; }
    function superada(sc) { var r = PRE && ptRes ? ptRes[sc] : null; return !!r && r[1] > 0 && sc < NSEC && NOSKIP.indexOf(sc) < 0 && Math.floor(r[0] * 100 / r[1] + 1e-9) >= effPct(); }
    function ptScorePass(sc) { var r = PRE && ptRes ? ptRes[sc] : null; return !!r && r[1] > 0 && Math.floor(r[0] * 100 / r[1] + 1e-9) >= effPct(); }
    function secOf(k) { var sc = S[k] && S[k].type !== "result" ? S[k].sc : null; return typeof sc === "number" && sc >= 0 && sc < NSEC ? sc : -1; }
    function optional(k) { var sc = secOf(k); return sc >= 0 && superada(sc); }
    function activeReal() { return qAll.filter(function (q) { return !(typeof q === "number" && typeof S[q].ev === "number" && superada(S[q].ev)); }); }
    function setActiveQuiz() { var R = activeReal(); qIdx = SHUF ? qAll.slice(0, R.length) : R; }
    function ptHidden(k) { if (!PRE || !ptRes) { return false; } var t = S[k].type; if (t === "qintro") { return QUIZ && qIdx.length === 0; } return t === "question" && qAll.indexOf(k) >= 0 && qIdx.indexOf(k) < 0; }
    function freezePt() {
      if (!PRE || ptRes || !ptQ.every(function (k) { return !!answers[k]; })) { return false; }
      ptRes = ptTally(); setActiveQuiz(); if (SHUF) { newSeed(); }
      return true;
    }
    if (SEEDED) { newSeed(); }

    function $(id) { return document.getElementById(id); }
    var img = $("slide"), wrap = $("slidewrap"), mediaLayer = $("media"), qpanel = $("qpanel"), prev = $("prev"), next = $("next"), exitBtn = $("exit");
    var lslide = $("lslide"), a11yBtn = $("a11y");
    Object.defineProperty(next, "disabled", { configurable: true,
      get: function () { return next.getAttribute("aria-disabled") === "true"; },
      set: function (v) { if (v) { next.setAttribute("aria-disabled", "true"); } else { next.removeAttribute("aria-disabled"); } } });
    next.setAttribute("aria-describedby", "status");
    var counter = $("counter"), progress = $("progress"), status = $("status"), pctEl = $("pct"), pctFill = $("pctfill"), pctRing = $("pctring"), pctR = $("pctr");
    var panel = $("textpanel"), body = $("textbody"), toggle = $("texttoggle"), stage = $("stage");
    var loader = $("loader"), lfill = $("lfill"), endscreen = $("endscreen");

    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) { e.className = cls; }
      if (text != null) { e.textContent = text; }
      return e;
    }
    function inertAround(node) {
      var done = [];
      for (var n = node; n && n.parentNode && n !== document.body; n = n.parentNode) {
        var sib = n.parentNode.children;
        for (var i = 0; i < sib.length; i++) {
          var x = sib[i];
          if (x === n || x.hasAttribute("inert") || /^(SCRIPT|STYLE|LINK)$/.test(x.tagName)) { continue; }
          x.setAttribute("inert", ""); done.push(x);
        }
      }
      return function () { done.forEach(function (x) { x.removeAttribute("inert"); }); done = []; };
    }
    var srLive = el("div", "vh"); srLive.id = "srlive"; srLive.setAttribute("role", "status"); srLive.setAttribute("aria-live", "polite"); document.body.appendChild(srLive);
    var srT = 0;
    var srC = 0;
    function announce(t) { clearTimeout(srC); srC = setTimeout(function () { srLive.textContent = ""; }, 12000);
/*LZD{*/ if (qeSay) { t = (t ? t + " " : "") + qeSay; qeSay = ""; }/*}LZD*/ srLive.textContent = ""; clearTimeout(srT); if (t) { srT = setTimeout(function () { srLive.textContent = String(t).trim(); }, 50); } }
    function trNode(m) {
      var d = el("details", "vtr"), sm = el("summary", null, L.trTitle + (m.title ? /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + m.title : "")), b = el("div", "vtrb");
      String(m.tr).split(/\n/).forEach(function (ln) {
        if (!ln.trim()) { return; }
        var p = el("p"), sp = /^([^:\[\]]{1,40}):\s/.exec(ln), rest = ln;
        if (/^\s*\[[^\]]*\]\s*$/.test(ln)) { p.className = "ad"; p.textContent = ln.trim(); b.appendChild(p); return; }
        if (sp) { p.appendChild(el("b", null, sp[1] + ":")); p.appendChild(document.createTextNode(" ")); rest = ln.slice(sp[0].length); }
        rest.split(/(\[[^\]]*\])/).forEach(function (seg) { if (!seg) { return; } if (/^\[[^\]]*\]$/.test(seg)) { p.appendChild(el("span", "ad", seg)); } else { p.appendChild(document.createTextNode(seg)); } });
        b.appendChild(p);
      });
      d.appendChild(sm); d.appendChild(b);
      d.open = document.body.classList.contains("a11y");
      var byUser = false;
      sm.addEventListener("click", function () { byUser = true; });
      d.addEventListener("toggle", function () { if (byUser && d.open) { try { d.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) { d.scrollIntoView(false); } } byUser = false; });
      return d;
    }
    function trList(sl) {
      var out = [];
      (sl.media || []).forEach(function (m) { if (m.tr) { out.push(m); } });
      (sl.cells || []).forEach(function (c) { if (c && c.k === "video" && c.m && c.m.tr) { out.push(c.m); } });
      return out;
    }
    var auN = 0;
    function fmtT(x) { x = Math.max(0, Math.floor(+x || 0)); var hh = Math.floor(x / 3600), mm = Math.floor(x % 3600 / 60), ss = x % 60; return (hh ? hh + ":" + (mm < 10 ? "0" : "") : "") + mm + ":" + (ss < 10 ? "0" : "") + ss; }
    function fmtSize(b) { b = +b || 0; return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + " " + L.kb : (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace(".", L.dec) + " " + L.mb; }
    function trParas(b, text) {
      String(text).split(/\n/).forEach(function (ln) {
        if (!ln.trim()) { return; }
        var p = el("p"), sp = /^([^:\[\]]{1,40}):\s/.exec(ln), rest = ln;
        if (/^\s*\[[^\]]*\]\s*$/.test(ln)) { p.className = "ad"; p.textContent = ln.trim(); b.appendChild(p); return; }
        if (sp) { p.appendChild(el("b", null, sp[1] + ":")); p.appendChild(document.createTextNode(" ")); rest = ln.slice(sp[0].length); }
        rest.split(/(\[[^\]]*\])/).forEach(function (seg) { if (!seg) { return; } if (/^\[[^\]]*\]$/.test(seg)) { p.appendChild(el("span", "ad", seg)); } else { p.appendChild(document.createTextNode(seg)); } });
        b.appendChild(p);
      });
    }
    function auSvg(name) {
      var s2 = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" });
      var P = { play: [["path", { d: "M8 5.2v13.6L19 12z", fill: "currentColor", stroke: "none" }]], pause: [["path", { d: "M8.5 5v14M15.5 5v14", "stroke-width": "3" }]],
        back: [["path", { d: "M5.6 8.2A8 8 0 1 1 4.2 13" }], ["path", { d: "M5 3.5v5h5" }], ["text", { x: "12.6", y: "15.6", "text-anchor": "middle", "font-size": "7.4", "font-weight": "700", fill: "currentColor", stroke: "none", "font-family": "Arial, sans-serif" }, "15"]],
        fwd: [["path", { d: "M18.4 8.2A8 8 0 1 0 19.8 13" }], ["path", { d: "M19 3.5v5h-5" }], ["text", { x: "11.4", y: "15.6", "text-anchor": "middle", "font-size": "7.4", "font-weight": "700", fill: "currentColor", stroke: "none", "font-family": "Arial, sans-serif" }, "15"]],
        vol: [["path", { d: "M4 9.5h3.5L12 5.5v13l-4.5-4H4z", fill: "currentColor" }], ["path", { d: "M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" }]],
        mute: [["path", { d: "M4 9.5h3.5L12 5.5v13l-4.5-4H4z", fill: "currentColor" }], ["path", { d: "m16 9.5 5 5m0-5-5 5" }]],
        mic: [["path", { d: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" }], ["path", { d: "M19 11a7 7 0 0 1-14 0M12 18v3M8 21h8" }]],
        dl: [["path", { d: "M12 4v11M7 10l5 5 5-5M5 20h14", "stroke-width": "2.4" }]] }[name] || [];
      P.forEach(function (x) { var n = svgEl(x[0], x[1]); if (x[2]) { n.textContent = x[2]; } s2.appendChild(n); });
      return s2;
    }
    function buildAudio(c) {
      var n = ++auN, w = el("div", "aud"), title = c.title || L.podcast, D0 = c.dur || 0;
      w.setAttribute("role", "group"); w.setAttribute("aria-label", L.podcast + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + title);
      var a = document.createElement("audio"); a.preload = "metadata"; a.src = c.src;
      var card = el("div", "aucard"), cov = el("div", "aucov"); cov.setAttribute("aria-hidden", "true");
      if (c.cov) { var im = el("img"); im.src = c.cov; im.alt = ""; im.decoding = "async"; cov.appendChild(im); cov.classList.add("has-img"); } else { cov.classList.add("mic"); cov.appendChild(auSvg("mic")); }
      var m = el("div", "aum"), ey = el("p", "auey"), sep = el("span", null, " · "), dur = el("span", "audt", D0 ? fmtT(D0) : "");
      ey.appendChild(document.createTextNode(L.podcast)); ey.appendChild(sep); ey.appendChild(dur); sep.hidden = !D0;
      var t = el("h3", "aut", title);
      function btn(cls, label, icon) { var b = el("button", "aub " + cls); b.type = "button"; b.setAttribute("aria-label", label); b.appendChild(auSvg(icon)); return b; }
      var ctl = el("div", "auctl"), bBack = btn("ausk", L.auBack, "back"), bPlay = btn("aup", L.auPlay, "play"), bFwd = btn("ausk", L.auFwd, "fwd");
      var rate = el("select", "aurate"); rate.setAttribute("aria-label", L.auRate);
      [0.75, 1, 1.25, 1.5, 2].forEach(function (v) { var op = el("option", null, String(v).replace(".", L.dec) + "×"); op.value = String(v); if (v === 1) { op.selected = true; } rate.appendChild(op); });
      var vw = el("span", "auvw"), bMute = btn("aumu", L.auMute, "vol"), vol = el("input", "auvol");
      bMute.setAttribute("aria-pressed", "false");
      vol.type = "range"; vol.min = "0"; vol.max = "100"; vol.step = "5"; vol.value = "100"; vol.setAttribute("aria-label", L.auVol); vol.setAttribute("aria-valuetext", "100" + pcS); vol.style.setProperty("--p", "100%");
      vw.appendChild(bMute); vw.appendChild(vol);
      [bBack, bPlay, bFwd, rate, vw].forEach(function (x) { ctl.appendChild(x); });
      var bar = el("div", "aubar"), cur = el("span", "aucur", "0:00"), tot = el("span", "autot", D0 ? fmtT(D0) : "--:--"), pos = el("input", "aupos");
      cur.setAttribute("aria-hidden", "true"); tot.setAttribute("aria-hidden", "true");
      pos.type = "range"; pos.min = "0"; pos.max = String(Math.max(1, D0)); pos.step = "1"; pos.value = "0"; pos.setAttribute("aria-label", L.auPos); pos.setAttribute("aria-valuetext", "0:00 " + L.of + " " + fmtT(D0)); pos.style.setProperty("--p", "0%");
      bar.appendChild(cur); bar.appendChild(pos); bar.appendChild(tot);
      [ey, t, ctl, bar].forEach(function (x) { m.appendChild(x); });
      card.appendChild(cov); card.appendChild(m); w.appendChild(card);
      if (c.tr) {
        var d = el("details", "autr"), sm = el("summary", null, L.auReadTr), bd = el("div", "autrb"); bd.id = "autr" + n + vSfx;
        trParas(bd, c.tr); d.appendChild(sm); d.appendChild(bd);
        if (c.tro) { d.setAttribute("data-open", "1"); }
        d.open = !!c.tro || document.body.classList.contains("a11y");
        w.appendChild(d);
      }
      w.appendChild(a);
      function Dur() { return isFinite(a.duration) && a.duration > 0 ? a.duration : D0; }
      function paint(force) {
        var dd = Dur(), ct = a.currentTime || 0;
        cur.textContent = fmtT(ct);
        pos.style.setProperty("--p", (dd ? Math.min(100, ct / dd * 100) : 0) + "%");
        if (force || document.activeElement !== pos || a.paused || Math.floor(ct) % 5 === 0) { pos.max = String(Math.max(1, Math.round(dd))); pos.value = String(Math.floor(ct)); pos.setAttribute("aria-valuetext", fmtT(ct) + " " + L.of + " " + fmtT(dd)); }
      }
      function setPlay(on) { bPlay.setAttribute("aria-label", on ? L.auPause : L.auPlay); bPlay.replaceChild(auSvg(on ? "pause" : "play"), bPlay.firstChild); w.classList.toggle("on", on); }
      function seek(x) { var dd = Dur(); try { a.currentTime = Math.max(0, Math.min(dd || 0, x)); } catch (e) {  } paint(true); }
      a.addEventListener("loadedmetadata", function () { var dd = Dur(); tot.textContent = fmtT(dd); dur.textContent = fmtT(dd); sep.hidden = false; paint(true); });
      a.addEventListener("timeupdate", function () { paint(false); });
      a.addEventListener("play", function () { setPlay(true); announce(L.auPlaying); });
      a.addEventListener("pause", function () { setPlay(false); if (!a.ended && document.contains(a)) { announce(L.auPaused + ", " + fmtT(a.currentTime)); } });
      a.addEventListener("ended", function () { setPlay(false); paint(true); announce(L.auEnded); });
      a.addEventListener("error", function () {
        if (w.querySelector(".auerr")) { return; }
        var er = el("p", "auerr", L.auErr); er.setAttribute("role", "alert"); card.insertAdjacentElement("afterend", er);
        [bBack, bPlay, bFwd, rate, bMute, vol, pos].forEach(function (x) { x.disabled = true; });
        var dt = w.querySelector("details.autr"); if (dt) { dt.open = true; }
      });
      bPlay.addEventListener("click", function () { if (a.paused) { var pr = a.play(); if (pr && pr.catch) { pr.catch(function () {  }); } } else { a.pause(); } });
      bBack.addEventListener("click", function () { seek(a.currentTime - 15); });
      bFwd.addEventListener("click", function () { seek(a.currentTime + 15); });
      rate.addEventListener("change", function () { a.playbackRate = +rate.value || 1; a.defaultPlaybackRate = a.playbackRate; });
      bMute.addEventListener("click", function () { a.muted = !a.muted; bMute.setAttribute("aria-pressed", String(a.muted)); bMute.replaceChild(auSvg(a.muted ? "mute" : "vol"), bMute.firstChild); });
      vol.addEventListener("input", function () { a.volume = Math.max(0, Math.min(1, +vol.value / 100)); vol.setAttribute("aria-valuetext", vol.value + pcS); vol.style.setProperty("--p", vol.value + "%"); });
      pos.addEventListener("input", function () { seek(+pos.value); });
      pos.addEventListener("keydown", function (e) {
        var dt = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -15, PageUp: 15 }[e.key];
        if (e.key === "Home") { e.preventDefault(); seek(0); } else if (e.key === "End") { e.preventDefault(); seek(Dur()); } else if (dt) { e.preventDefault(); seek((a.currentTime || 0) + dt); }
      });
      return w;
    }
    function buildFile(c) {
      var w = el("div", "fdl"), ic = el("span", "fdi"), meta = (c.tl || "") + " · " + fmtSize(c.size);
      ic.setAttribute("aria-hidden", "true"); ic.style.setProperty("--fi", c.ic || "#1a5fb4"); ic.appendChild(el("span", "fdx", c.ix || ""));
      var m = el("div", "fdm"); m.appendChild(el("h3", "fdn", c.name || c.fname));
      if (c.desc) { m.appendChild(el("p", "fdd", c.desc)); }
      m.appendChild(el("p", "fdt", meta));
      var full = L.download + " " + (c.name || c.fname) + ", " + (c.tl || "") + ", " + fmtSize(c.size);
      var a = el("a", "fdb"); a.href = c.src; a.setAttribute("download", c.fname || ""); a.target = "_blank"; a.rel = "noopener"; if (c.mt) { a.type = c.mt; }
      a.setAttribute("aria-label", full);
      a.appendChild(auSvg("dl")); a.appendChild(el("span", "fdbl", L.download)); a.appendChild(el("span", "fdba", full));
      w.appendChild(ic); w.appendChild(m); w.appendChild(a);
      return w;
    }
    function stopAudio(root, keep) { [].forEach.call((root || document).querySelectorAll("audio"), function (x) { if (x !== keep && !(keep && keep.contains && keep.contains(x)) && !x.paused) { try { x.pause(); } catch (e) {  } } }); }
    document.addEventListener("play", function (e) {
      var tg = e.target;
      if (!tg || (tg.tagName !== "AUDIO" && tg.tagName !== "VIDEO")) { return; }
      [].forEach.call(document.querySelectorAll("audio,video"), function (x) { if (x !== tg && !x.paused) { try { x.pause(); } catch (er) {  } } });
    }, true);
    function paintTr(sl) {
      var box = $("vtrs"); if (!box) { return; }
      var list = sl ? trList(sl) : [], was = !box.hidden;
      box.innerHTML = "";
      list.forEach(function (m) { box.appendChild(trNode(m)); });
      box.hidden = !list.length;
      stage.classList.toggle("hastr", !!list.length);
      if (was !== !box.hidden || list.length) { fit(); }
    }
    function pageAlt(k) {
      var sl = S[k];
      return (sl.tb || []).length ? PL.pgAlt : sl.desc ? PL.pgAltD : !(sl.media || []).length ? PL.pgAlt0 : L.page + " " + pno(k) + " " + L.of + " " + ptot();
    }
    function pgRuns(to, r, how) {
      (Array.isArray(r) ? r : [r]).forEach(function (x) {
        var u = Array.isArray(x) && how !== "sr" ? CRT.href(x[1]) : null;
        if (!u) { to.appendChild(document.createTextNode(String(Array.isArray(x) ? x[0] : x))); return; }
        var a = el("a", null, String(x[0])); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; a.appendChild(el("span", "vh", " (" + L.newTab + ")")); to.appendChild(a);
      });
      return to;
    }
    function pgList(b, how) {
      var root = null, st = [];
      b.x.forEach(function (it) {
        var lv = Math.min(it[0] | 0, st.length), tag = it[1] ? "ol" : "ul";
        while (st.length > lv + 1) { st.pop(); }
        var top = st[lv];
        if (!top || top.nodeName.toLowerCase() !== tag) {
          st.length = lv; top = el(tag);
          if (it[1] > 1) { top.start = it[1]; }
          var up = st[lv - 1];
          if (up && up.lastChild) { up.lastChild.appendChild(top); } else if (!root) { root = document.createDocumentFragment(); root.appendChild(top); } else { root.appendChild(top); }
          st.push(top);
        }
        top.appendChild(pgRuns(el("li"), it[2], how));
      });
      return root || document.createDocumentFragment();
    }
    function pgTable(b, how) {
      var w = el("div", "pgtb"), t = el("table"), body = el("tbody");
      b.x.forEach(function (row, n) {
        var tr = el("tr"), head = n === 0 && b.h === 1;
        row.forEach(function (c) { var td = pgRuns(el(head ? "th" : "td"), c, how); if (head) { td.scope = "col"; } tr.appendChild(td); });
        if (head) { var th = el("thead"); th.appendChild(tr); t.appendChild(th); } else { body.appendChild(tr); }
      });
      t.appendChild(body); w.appendChild(t);
      if (how !== "sr") {
        var mira = function () {
          if (w.scrollWidth > w.clientWidth + 2) { w.tabIndex = 0; w.setAttribute("role", "region"); w.setAttribute("aria-label", PL.pgTb); }
          else if (w.hasAttribute("tabindex") && document.activeElement !== w) { w.removeAttribute("tabindex"); w.removeAttribute("role"); w.removeAttribute("aria-label"); }
        };
        if (window.ResizeObserver) { var tro = new ResizeObserver(mira); tro.observe(w); tro.observe(t); } else { requestAnimationFrame(mira); }
        w.addEventListener("blur", function () { setTimeout(mira, 0); });
        w.addEventListener("keydown", function (e) { if (/^Arrow(Left|Right)$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey && w.hasAttribute("tabindex")) { e.preventDefault(); e.stopPropagation(); w.scrollLeft += e.key === "ArrowRight" ? 60 : -60; } });
      }
      return w;
    }
    function pgBlocks(k, how) {
      var sl = S[k], x = el("div", "pgx");
      (sl.tb || []).forEach(function (b) {
        if (b.k === "h") {
          if (how === "sr") { return; }
          var h = el(how === "ver" ? "h3" : "p", "pgh", b.x); if (how !== "ver") { h.setAttribute("aria-hidden", "true"); } x.appendChild(h); return;
        }
        if (b.k === "l") { x.appendChild(pgList(b, how)); return; }
        if (b.k === "t") { x.appendChild(pgTable(b, how)); return; }
        var p = el("p"); if (b.k === "i") { p.appendChild(el("b", null, PL.pgIn)); p.appendChild(document.createTextNode(" ")); }
        x.appendChild(pgRuns(p, b.x, how));
      });
      if (sl.desc) { var d = el("p"); d.appendChild(el("b", null, PL.pgIn)); d.appendChild(document.createTextNode(" " + sl.desc)); x.appendChild(d); }
      return x;
    }
    function paintPgt(box, k) {
      var sl = S[k], acc = document.body.classList.contains("a11y"), has = !!sl && !!sl.src && ((sl.tb || []).length > 0 || !!sl.desc);
      box.innerHTML = ""; box.hidden = !has; box.setAttribute("data-k", String(k)); if (!has) { return; }
      box.appendChild(el("p", "pgl", PL.pgTx)); box.appendChild(pgBlocks(k, acc ? "acc" : "sr"));
      var lay = box.previousElementSibling; [].forEach.call(lay ? lay.querySelectorAll("a.lk") : [], function (a) { if (acc) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); } else { a.removeAttribute("tabindex"); a.removeAttribute("aria-hidden"); } });
    }
    var pgt = el("div", "pgt"); pgt.hidden = true; wrap.parentNode.insertBefore(pgt, wrap.nextSibling);
    function paintPgts() { [].forEach.call(document.querySelectorAll(".pgt"), function (b) { var k = b.getAttribute("data-k"); if (k != null && !b.hidden) { paintPgt(b, +k); } }); }
    function decor(im, on) { if (on) { im.alt = ""; im.setAttribute("aria-hidden", "true"); } return im; }
    function pageHeading(k) {
      var b = (S[k].tb || [])[0], ln = b && b.k === "h" ? b.x : "";
      if (!ln && typeof S[k].nm === "string" && !/^\S+ \d+$/.test(S[k].nm.trim())) { ln = S[k].nm.trim(); }
      return ln ? ln.slice(0, 120) : L.pageH + " " + pno(k);
    }
    var skipA = $("skip");
    if (skipA) {
      skipA.addEventListener("click", function (ev) {
        ev.preventDefault();
        var en0 = $("entry"), vp = $("vpage"), t = en0 && !en0.hidden ? en0.querySelector(".ecard") : vp && !vp.hidden ? vp : stage;
        if (!t.hasAttribute("tabindex")) { t.tabIndex = -1; }
        try { t.focus({ preventScroll: false }); } catch (e) { t.focus(); }
      });
    }
    function stageTab() {
      if (!stage) { return; }
      if (typeof navPad === "function" && flow) { navPad(); }
      var over = !flow && (stage.scrollHeight > stage.clientHeight + 2 || stage.scrollWidth > stage.clientWidth + 2);
      if (over && stage.tabIndex !== 0) { stage.tabIndex = 0; }
      else if (!over && stage.tabIndex === 0) { stage.tabIndex = -1; }
    }
    if (stage && window.ResizeObserver) { var stRo = new ResizeObserver(stageTab); stRo.observe(stage); ["slidewrap", "lslide", "qpanel"].forEach(function (id) { var x = $(id); if (x) { stRo.observe(x); } }); }
    function pic(r, cls) {
      var im = el("img", cls + (r.fit === "contain" ? " contain" : ""));
      if (r.w && r.h) { im.width = r.w; im.height = r.h; }
      im.alt = r.alt || "";
      if (r.dec) { im.setAttribute("aria-hidden", "true"); }
      im.decoding = "async";
      im.src = r.src;
      im.style.objectPosition = Math.round((r.fx == null ? 0.5 : r.fx) * 100) + "% " + Math.round((r.fy == null ? 0.5 : r.fy) * 100) + "%";
      return im;
    }

    var segs = [], fill = null, segN = -1;
    function buildSegs() {
      var n = countedSlides().length;
      if (n === segN) { return; }
      segN = n; progress.innerHTML = ""; segs = []; fill = null;
      if (CM) { progress.className = "continuous thin" + (C.pb === "full" ? " full" : ""); fill = document.createElement("div"); fill.className = "fill"; progress.appendChild(fill); return; }
      if (n <= 60) {
        progress.className = "";
        for (var k = 0; k < n; k++) { var s = document.createElement("span"); s.className = "seg"; progress.appendChild(s); segs.push(s); }
      } else {
        progress.className = "continuous";
        fill = document.createElement("div"); fill.className = "fill"; progress.appendChild(fill);
      }
    }
    buildSegs();

    function packState() {
      var a = {};
      Object.keys(answers).forEach(function (k) { a[k] = [answers[k].sel, answers[k].ok ? 1 : 0]; });
      var o = { v: 2, s: viewed.map(function (v) { return v ? "1" : "0"; }).join(""), a: a, t: attempt };
      if (amChoice === 0 || amChoice === 1) { o.am = amChoice; }
      var w = Object.keys(watched);
      if (w.length) { o.w = w; }
      var vp = Object.keys(vpos).filter(function (k9) { return !watched[k9] && vpos[k9] > 0; }); if (vp.length) { o.vp = {}; vp.forEach(function (k9) { o.vp[k9] = vpos[k9]; }); }
      var d = Object.keys(cdone);
      if (d.length) { o.d = d; }
      var hk = Object.keys(seenMask);
      if (hk.length) { o.h = {}; hk.forEach(function (k2) { o.h[k2] = seenMask[k2]; }); }
      if (resultState) { o.r = [resultState.score, resultState.passed ? 1 : 0]; if (resultState.kept) { o.r.push(1); } }
      if (repeating && !done) { o.z = 1; }/*LZD{*/
      if (eqRev) { o.rv = 1; }   ///*}LZD*/
      if (SEEDED && qseed) { o.q = qseed; }
      if (PRE && ptRes) { var pp = []; for (var sx = 0; sx < NSEC; sx++) { pp.push(ptRes[sx] ? ptRes[sx][0] + "." + ptRes[sx][1] : ""); } o.p = pp.join(",").replace(/,+$/, ""); if (!o.p) { o.p = "-"; } }
      var sk = Object.keys(seeSec);
      if (PRE && sk.length) { o.k = sk.join(","); }
      var bk = Object.keys(choice);
      if (bk.length) { o.b = bk.map(function (k5) { return k5 + "." + choice[k5] + "." + (tried[k5] || 0); }).join(","); }
      var xk = Object.keys(xt);
      if (xk.length) { o.e = xk.map(function (k6) { return k6 + "." + xt[k6]; }).join(","); }   ///*LZG{*/
      var gk = gPack(), grk = Object.keys(gres); if (Object.keys(gk).length) { o.g = gk; } if (grk.length) { o.gr = grk.map(function (k7) { return [+k7, gres[k7][0], gres[k7][1]]; }); }   ///*}LZG*/
/*LZC{*/      if (Object.keys(cst).length) { o.c = {}; Object.keys(cst).forEach(function (k8) { o.c[k8] = LZTALK.pack(cst[k8]); }); } if (cMute) { o.mu = 1; }
/*}LZC*/      if (VT && vMaxK > 0) { o.x = vMaxK; }
      var out = JSON.stringify(o), LIM = VT ? 3900 : 4096;   ///*LZG{*/
      if (out.length > LIM && o.g) { delete o.g; out = JSON.stringify(o); }   ///*}LZG*/
/*LZC{*/      if (out.length > LIM && o.c) { delete o.c; out = JSON.stringify(o); }
/*}LZC*/      while (out.length > LIM && o.h) { var hs0 = Object.keys(o.h); hs0.slice(Math.floor(hs0.length / 2)).forEach(function (k4) { delete o.h[k4]; }); if (hs0.length <= 1) { delete o.h; } out = JSON.stringify(o); }
      if (out.length > LIM && o.a && PRE && ptRes) { ptQ.forEach(function (q) { delete o.a[q]; }); out = JSON.stringify(o); }
      if (out.length > LIM && o.a) { Object.keys(o.a).forEach(function (q) { var sq = S[parseInt(q, 10)]; if (/\./.test(q) || (sq && sq.ng && !sq.pt)) { delete o.a[q]; } }); out = JSON.stringify(o); }
      if (out.length > LIM) { delete o.a; out = JSON.stringify(o); }
      while (out.length > LIM && o.d && o.d.length) { o.d = o.d.slice(0, Math.floor(o.d.length / 2)); if (!o.d.length) { delete o.d; } out = JSON.stringify(o); }
      while (out.length > LIM && o.w && o.w.length) { o.w = o.w.slice(0, Math.floor(o.w.length / 2)); if (!o.w.length) { delete o.w; } out = JSON.stringify(o); }
      while (out.length > LIM && o.h) { var hs = Object.keys(o.h); hs.slice(Math.floor(hs.length / 2)).forEach(function (k3) { delete o.h[k3]; }); if (hs.length <= 1) { delete o.h; } out = JSON.stringify(o); }
      return out;
    }
    function cellKind(key) {
      if (typeof key !== "string" || !/^\d{1,3}\.\d$/.test(key)) { return null; }
      var p = key.split("."), s = S[+p[0]], c = s && s.type === "layout" ? s.cells[+p[1]] : null;
      return c && c.k ? c.k : null;
    }
    function isVideoKey(key) {
      if (typeof key !== "string" || !/^\d{1,3}\.\d{1,2}$/.test(key)) { return false; }
      var p = key.split("."), s = S[+p[0]];
      if (!s) { return false; }
      if (s.type === "layout") { var c = s.cells[+p[1]]; return !!(c && c.k === "video" && c.m && c.m.t === "v"); }
      var m = (s.media || [])[+p[1]]; return !!(m && m.t === "v");
    }
    function countOf(key) { var p = key.split("."), c = S[+p[0]].cells[+p[1]]; return c.k === "hotspots" ? c.points.length : c.items.length; }
    function allBits(n) { return n >= 30 ? 0x3fffffff : (1 << n) - 1; }
    function isSeen(key, n) { return !!((seenMask[key] || 0) & (1 << n)); }
    function allSeen(key, n) { return n === 0 || ((seenMask[key] || 0) & allBits(n)) === allBits(n); }
    function unpackState(sd) {
      if (!sd) { return; }
      if (sd.length === N && /^[01]+$/.test(sd)) { for (var k = 0; k < N; k++) { viewed[k] = sd.charAt(k) === "1"; } return; }
      try {
        var o = JSON.parse(sd);
        if (o && (o.am === 0 || o.am === 1)) { amChoice = o.am; }
        if (!o || o.v !== 2 || typeof o.s !== "string" || o.s.length !== N) { return; }
        for (var j = 0; j < N; j++) { viewed[j] = o.s.charAt(j) === "1"; }
        var ptA = o.a && typeof o.a === "object" && PRE ? ptQ.every(function (q) { var v = o.a[q]; return Array.isArray(v) && Array.isArray(v[0]); }) : false;
        if (ptA && typeof o.p === "string") {
          var tl = [];
          ptQ.forEach(function (q) { var ev = S[q].ev; if (typeof ev !== "number" || ev >= NSEC) { return; } var sel = isEx(S[q]) ? (xclean(S[q], o.a[q][0]) || []) : o.a[q][0].filter(function (x, n3, all) { return typeof x === "number" && x >= 0 && x < S[q].options.length && x === Math.floor(x) && all.indexOf(x) === n3; });  if (!tl[ev]) { tl[ev] = [0, 0]; } tl[ev][1]++; if (isEx(S[q]) ? xok(S[q], sel) : isRight(S[q], sel)) { tl[ev][0]++; } });
          ptRes = tl; setActiveQuiz();
        } else if (PRE && typeof o.p === "string" && o.p.length <= 2000) {
          var pr = [], pok = true, parts = o.p === "-" ? [] : o.p.split(",");
          if (parts.length > NSEC) { pok = false; }
          parts.forEach(function (t, sx) {
            if (t === "") { if (ptCount(sx)) { pok = false; } return; }
            var m = /^(\d{1,3})\.(\d{1,3})$/.exec(t);
            if (!m || +m[2] !== ptCount(sx) || +m[1] > +m[2]) { pok = false; return; }
            pr[sx] = [+m[1], +m[2]];
          });
          for (var sy = parts.length; sy < NSEC; sy++) { if (ptCount(sy)) { pok = false; } }
          if (pok) { ptRes = pr; setActiveQuiz(); }
        }
        if (PRE && ptRes && typeof o.k === "string" && o.k.length <= 1000) { o.k.split(",").slice(0, 200).forEach(function (t) { if (/^\d{1,3}$/.test(t) && superada(+t)) { seeSec[+t] = 1; } }); }
        var seedOk = SEEDED && typeof o.q === "number" && o.q >= 1 && o.q <= 2147483647 && o.q === Math.floor(o.q);
        if (seedOk) { applySeed(o.q); } else if (SHUF && ptRes) { newSeed(); }
        if (o.a && typeof o.a === "object") {
          Object.keys(o.a).forEach(function (key) {
            var q = parseInt(key, 10), v = o.a[key];
            if (!Array.isArray(v) || !Array.isArray(v[0])) { return; }
            if (/^\d{1,3}\.\d$/.test(key)) {
              var cq = q >= 0 && q < N && S[q].type === "layout" ? S[q].cells[+key.split(".")[1]] : null;
              if (cq && cq.k === "quiz") { answers[key] = { sel: v[0].filter(function (x) { return typeof x === "number" && x >= 0 && x < cq.options.length; }).slice(0, 1), ok: v[1] === 1 }; }
              return;
            }
            if (/^\d{1,3}$/.test(key) && q >= 0 && q < N && S[q].type === "question") {
              if (SHUF && !seedOk && !S[q].ng) { return; }
              var rq = S[realQ(q)];
              if (isEx(rq)) { var xc0 = xclean(rq, v[0]); if (xc0) { answers[q] = xans(rq, xc0); } return; }
              var sel0 = v[0].filter(function (x, n3, all) { return typeof x === "number" && x >= 0 && x < rq.options.length && x === Math.floor(x) && all.indexOf(x) === n3; });
              answers[q] = { sel: sel0, ok: (QUIZ && !S[q].ng) || S[q].pt === 1 ? isRight(rq, sel0) : v[1] === 1 };
            }
          });
        }
        if (typeof o.t === "number" && o.t === Math.floor(o.t) && o.t >= 1 && o.t <= 100) { attempt = o.t; }
        if (typeof o.e === "string" && o.e.length <= 2000) { o.e.split(",").slice(0, 300).forEach(function (t) { var m = /^(\d{1,3})\.(\d{1,2})$/.exec(t), q = m ? +m[1] : -1; if (m && q < N && S[q].type === "question" && !answers[q] && isEx(S[realQ(q)]) && +m[2] >= 1 && +m[2] < (S[realQ(q)].tries || 1)) { xt[q] = +m[2]; } }); }
        if (o.z === 1) { repeating = true; }/*LZC{*/
        cRead(o.c); cMute = o.mu === 1 ? 1 : 0;/*}LZC*//*LZG{*/
        gUnpack(o.g, o.gr);   ///*}LZG*/
        if (typeof o.b === "string" && o.b.length <= 3000) {
          o.b.split(",").slice(0, 200).forEach(function (t) {
            var m = /^(\d{1,3})\.(\d)\.(\d{1,2})$/.exec(t), dk = m ? +m[1] : -1, c = m ? +m[2] : -1;
            if (!m || !D[dk] || c >= D[dk].n) { return; }
            choice[dk] = c; tried[dk] = ((+m[3]) & ((1 << D[dk].n) - 1)) | (1 << c);
          });
        }
        Object.keys(D).forEach(function (dk2) { if (choice[dk2] == null) { viewed[+dk2] = false; } });
        if (Array.isArray(o.w)) { o.w.slice(0, 2000).forEach(function (key) { if (isVideoKey(key)) { watched[key] = true; } }); }
        if (o.vp && typeof o.vp === "object" && !Array.isArray(o.vp)) { Object.keys(o.vp).slice(0, 200).forEach(function (key) { var t9 = o.vp[key]; if (isVideoKey(key) && !watched[key] && typeof t9 === "number" && t9 > 0 && t9 < 86400) { vpos[key] = Math.floor(t9); } }); }
        if (VT && typeof o.x === "number" && o.x === Math.floor(o.x) && o.x > 0 && o.x < N) { vMaxK = o.x; }
        if (Array.isArray(o.d)) { o.d.slice(0, 2000).forEach(function (key) { if (cellKind(key) === "card") { cdone[key] = true; } }); }
        if (o.h && typeof o.h === "object" && !Array.isArray(o.h)) {
          Object.keys(o.h).slice(0, 2000).forEach(function (key) {
            var kd = cellKind(key), v = o.h[key];
            if ((kd === "hotspots" || kd === "infographic" || kd === "steps") && typeof v === "number" && v >= 0 && v === Math.floor(v)) { seenMask[key] = v & allBits(countOf(key)); }
          });
        }
        /*LZD{*/if (o.rv === 1) { eqRev = true; }/*}LZD*/if (Array.isArray(o.r)) { resultState = { score: Math.max(0, Math.min(100, Math.round(+o.r[0]) || 0)), passed: o.r[1] === 1, attempt: attempt }; if (QUIZ && o.r[2] === 1) { resultState.kept = true; } }
      } catch (e) {  }
    }

    var amChoice = null, AM_KEY = "lienzoo.entrada." + (function (x) { var hh = 0; for (var q = 0; q < x.length; q++) { hh = (hh * 31 + x.charCodeAt(q)) | 0; } return (hh >>> 0).toString(36); })(document.title + "|" + N + "|" + JSON.stringify(S.map(function (x) { return [x.type, x.nm || "", x.src || "", (x.text || "").slice(0, 40)]; })));
    var resumeAsk = null;
    function hasProgressAtLoad() { return idx > 0 || Object.keys(choice).length > 0 || countViewed() >= 2 || done || !!resultState || Object.keys(answers).length > 0 || Object.keys(cdone).length > 0 || Object.keys(seenMask).length > 0 || Object.keys(watched).length > 0; }
    var keepBest = C.keep === "best", bestPrev = null, prevPassed = false;
    var lmsGrade = false;
    var lms = SCORM12.init();
    if (lms) {
      var st = SCORM12.get("cmi.core.lesson_status");
      lmsGrade = /^\d{1,3}(\.\d+)?$/.test(String(SCORM12.get("cmi.core.score.raw") == null ? "" : SCORM12.get("cmi.core.score.raw")).trim()) || /^(passed|failed)$/i.test(String(st || ""));
      if (keepBest) { var rawS = String(SCORM12.get("cmi.core.score.raw") == null ? "" : SCORM12.get("cmi.core.score.raw")).trim(); var nS = /^\d{1,3}(\.\d+)?$/.test(rawS) ? parseFloat(rawS) : NaN; var stP = String(st == null ? "" : st).toLowerCase(); prevPassed = stP === "passed"; bestPrev = (isFinite(nS) && nS >= 0 && nS <= 100 && (stP === "passed" || stP === "failed")) ? nS : null; }
      var ms = parseFloat(SCORM12.get("cmi.student_data.mastery_score"));
      if (!isNaN(ms) && ms >= 0 && ms <= 100) { passScore = ms; }
      unpackState(SCORM12.get("cmi.suspend_data"));
      if (hasQuiz) {
        done = st === "passed" || (st === "failed" && maxAttempts > 0 && attempt >= maxAttempts && !!resultState);
      } else {
        done = (st === "completed" || st === "passed");
      }
      if (st === "not attempted" || st === "" || st === "browsed") { SCORM12.set("cmi.core.lesson_status", "incomplete"); }
      var loc = parseInt(SCORM12.get("cmi.core.lesson_location"), 10);
      if (loc >= 1 && loc <= N) { idx = entryOf(loc - 1); }
      if (repeating) { done = false; }
      var entry = SCORM12.get("cmi.core.entry");
      resumeAsk = hasProgressAtLoad() ? { done: done, entry: entry } : null;
      SCORM12.commit();
    }

    var cache = [], ready = [], loaded = 0, revealed = false, imgCount = 0;
    for (i = 0; i < N; i++) { if (S[i].src) { imgCount++; } }
    function hideLoader() {
      if (revealed) { return; }
      revealed = true;
      loader.classList.add("out");
      setTimeout(function () { loader.hidden = true; }, 400);
    }
    function preload(k) {
      if (cache[k]) { return cache[k]; }
      if (!S[k].src) { cache[k] = Promise.resolve(); return cache[k]; }
      var im = new Image();
      cache[k] = new Promise(function (resolve) {
        function end() { if (!ready[k]) { ready[k] = true; loaded++; lfill.style.width = Math.round(loaded / Math.max(1, imgCount) * 100) + "%"; } resolve(); }
        im.onload = function () { if (im.decode) { im.decode().then(end, end); } else { end(); } };
        im.onerror = end;
        im.src = S[k].src;
      });
      return cache[k];
    }
    var firstBatch = [idx, idx + 1, idx + 2].filter(function (k) { return k < N; }).map(preload);
    Promise.all(firstBatch).then(function () {
      setTimeout(hideLoader, 250);
      for (var k = 0; k < N; k++) { preload(k); }
    });
    setTimeout(hideLoader, 8000);

    function countViewed() { var c = 0; countedSlides().forEach(function (k) { if (viewed[k]) { c++; } }); return c; }

    function pendingVideo(k) {
      return (S[k].media || []).some(function (m, j) { return m.t === "v" && (m.req || seq) && !watched[k + "." + j]; });
    }
    function cellPending(k, j) {
      var c = S[k].cells[j], key = k + "." + j;
      if (!c) { return null; }
      if (c.k === "video" && c.m.t === "v" && (c.m.req || seq) && !watched[key]) { return "video"; }
      if ((c.k === "hotspots" || c.k === "infographic") && (c.must || seq) && !allSeen(key, c.k === "hotspots" ? c.points.length : c.items.length)) { return c.k === "hotspots" ? "points" : "items"; }
      if (c.k === "steps" && !allSeen(key, c.items.length)) { return "steps"; }
      if (!seq) { return null; }
      if (c.k === "card" && !cdone[key]) { return "card"; }
      if (c.k === "quiz" && !answers[key]) { return "quiz"; }
      return null;
    }
    function pendingLayout(k) {
      if (!S[k] || S[k].type !== "layout") { return null; }
      var v = null, o = null;
      for (var j = 0; j < S[k].cells.length; j++) { var p = cellPending(k, j); if (p === "video") { v = v || p; } else if (p) { o = o || p; } }
      return v || o;
    }
    function bitCount(n) { var c = 0; while (n) { c += n & 1; n >>>= 1; } return c; }
    function fillMsg(t, n, tot) { return t.replace("{n}", String(n)).replace("{t}", String(tot)); }
    function blockMsg(k, vm) {
      var sl = S[k];
      if (!sl) { return ""; }
      if (sl.type === "question") { return !answers[k] && (sl.pt === 1 ? !ptRes : (!sl.ng || seq)) && !(exhausted() && !sl.ng) ? (sl.pt === 1 ? PL.ptNeed : PL.needAnswer) : ""; }
      if (isDec(sl) && choice[k] == null) { return PL.needChoice; }/*LZC{*/
      if (sl.type === "talk") { return seq && !viewed[k] ? cTxt().need : ""; }/*}LZC*/
      if (sl.type === "decision") { return ""; }
      if (sl.media && pendingVideo(k)) { return PL.needVideo; }
      if (sl.type !== "layout") { return ""; }
      var first = null, cards = 0, cardsDone = 0;
      for (var j = 0; j < sl.cells.length; j++) {
        var p = cellPending(k, j), key = k + "." + j, c = sl.cells[j];
        if (c && c.k === "card") { cards++; if (cdone[key]) { cardsDone++; } }
        if (p && !first) { first = { p: p, j: j }; }
      }
      if (!first) { return ""; }
      var pv = pendingLayout(k), c2 = sl.cells[first.j], key2 = k + "." + first.j;
      if (pv === "video") { return PL.needVideo; }
      if (pv === "points") { var np = c2.points.length; return fillMsg(PL.needPoints, bitCount((seenMask[key2] || 0) & allBits(np)), np); }
      if (pv === "items") { var ni = c2.items.length; return fillMsg(PL.needItems, bitCount((seenMask[key2] || 0) & allBits(ni)), ni); }
      if (pv === "steps") { var ns = c2.items.length; return fillMsg(PL.needSteps, bitCount((seenMask[key2] || 0) & allBits(ns)), ns); }
      if (pv === "card") { return fillMsg(vm ? VPL.cards : PL.needCards, cardsDone, cards); }
      return PL.needAnswer;
    }
    function reqVideo(k) {
      var sl = S[k]; if (!sl) { return false; }
      if ((sl.media || []).some(function (m, j) { return m.t === "v" && m.req && !m.noReq && !watched[k + "." + j]; })) { return true; }
      return sl.type === "layout" && (sl.cells || []).some(function (c, j) { return c && c.k === "video" && c.m && c.m.t === "v" && c.m.req && !watched[k + "." + j]; });
    }
    function softNav(k) { return VT && !seq && !!S[k] && S[k].type !== "question" && !isDec(S[k]) && !reqVideo(k); }
    function navBlocked(k) {
      if (!blockMsg(k) || softNav(k)) { return false; }
      if (k === lastOfPath() && !seq && !isDec(S[k])) { var pl = pendingLayout(k); return pl === "points" || pl === "items" || pl === "steps" || reqVideo(k); }
      return true;
    }
    function gate() {
      var ps = pathSlides();
      for (var p0 = 0; p0 < ps.length; p0++) {
        var k = ps[p0];
        if (PRE && optional(k)) { continue; }
        if (isDec(S[k]) && choice[k] == null) { return k; }/*LZC{*/
        if (seq && S[k].type === "talk" && !viewed[k]) { return k; }/*}LZC*/
        if (S[k].type === "question" && !answers[k] && (S[k].pt === 1 ? !ptRes : (!S[k].ng || seq)) && !(exhausted() && !S[k].ng)) { return k; }
        if (softNav(k)) { continue; }
        if (S[k].media && pendingVideo(k)) { return k; }
        if (S[k].type === "layout" && pendingLayout(k)) { return k; }
      }
      return ps[ps.length - 1];
    }

    function paintProgress() {
      buildSegs();
      var cs = countedSlides(), pct = progPct();
      if (segs.length) {
        for (var k = 0; k < segs.length; k++) { segs[k].className = "seg" + (cs[k] === idx ? " now" : (viewed[cs[k]] ? " seen" : "")); }
      } else if (fill) { fill.style.width = pct + "%"; }
      progress.setAttribute("aria-valuenow", String(pct));
      if (pctEl) { pctEl.textContent = pct + pcN; }
      if (pctFill) { pctFill.style.width = pct + "%"; }
      if (pctRing) { pctRing.style.strokeDashoffset = (87.96 * (1 - pct / 100)).toFixed(2); }
      if (pctR) { pctR.textContent = String(pct); var ps = document.createElement("small"); ps.textContent = "%"; pctR.appendChild(ps); }
      var bm = blockMsg(idx);
      if (bm) {
        status.textContent = bm; status.className = "wait";
      } else if (CM) {
        status.textContent = ""; status.className = "";
      } else if (hasQuiz && resultState) {
        status.textContent = (resultState.passed ? "✓ " + (QUIZ ? (PRE && computeScore().all ? PL.allBadge : PL.qPassed) : L.passedDone) : (QUIZ ? PL.qFailed : L.failedDone)) + " · " + resultState.score + pcS;
        status.className = resultState.passed ? "done" : "";
      } else if (done) { status.textContent = "✓ " + (hasQuiz ? (QUIZ ? PL.qPassed : L.passedDone) : L.completed); status.className = "done"; }
      else {
        var open = hasQuiz ? qIdx.filter(function (q) { return !answers[q]; }).length : 0;
        status.textContent = L.progress + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + pct + pcS + (open && pct === 100 ? " · " + (open === 1 ? L.left1 : L.leftN.replace("{n}", String(open))) : "");
        status.className = open && pct === 100 ? "wait" : "";
      }
    }

    function save() {
      if (!lms) { return; }
      SCORM12.set("cmi.core.lesson_location", String(idx + 1));
      SCORM12.set("cmi.suspend_data", packState());
      SCORM12.commit();
    }

    function computeScore() {
      var ok = 0;
      qIdx.forEach(function (q) { if (answers[q] && answers[q].ok) { ok++; } });
      qIdx.forEach(function (q) { if (answers[q] && !answers[q].ok && answers[q].pc > 0) { ok += answers[q].pc; } });   ///*LZG{*/
      gIdx.forEach(function (g) { if (gres[g]) { ok += QUIZ && gQz ? (gPass(g) ? 1 : 0) : gres[g][0] / gres[g][1]; } });   ///*}LZG*/
      var pOk = 0, pN = 0, ns = 0;
      if (QUIZ && PRE && ptRes) { for (var sc = 0; sc < NSEC; sc++) { if (superada(sc)) { pOk += ptRes[sc][0]; pN += ptRes[sc][1]; ns++; } } }
      var O = ok + pOk, T = qIdx.length + pN/*LZG{*/ + gIdx.length/*}LZG*/;
      var miss = [];
      if (QUIZ && PRE && ptRes) { for (var sm = 0; sm < NSEC; sm++) { if (ptRes[sm] && ptRes[sm][1] > 0 && !superada(sm)) { miss.push(sm); } } }
      miss = miss.filter(function (sm) { return !ptScorePass(sm); });
      return { ok: O, total: T, score: T ? (QUIZ/*LZG{*/ || gIdx.length > 0/*}LZG*/ ? Math.floor(O * 100 / T + 1e-9) : Math.round(O / T * 100)) : 0, qOk: ok, qN: qIdx.length, pOk: pOk, pN: pN, ns: ns, all: ns > 0 && qIdx.length === 0, miss: miss };
    }
    function attemptsLeft() { return maxAttempts ? Math.max(0, maxAttempts - attempt) : Infinity; }

    function reachResult() {
      if (!hasQuiz) { return; }
      var allAnswered = qIdx.every(function (q) { return !!answers[q]; })/*LZG{*/ && gIdx.every(function (g) { return !!gres[g]; })/*}LZG*/;
      if (!allAnswered) { return; }
      if (resultState && resultState.attempt === attempt) { return; }
      if (exhausted()) { return; }
      var r = computeScore();
      var passed = r.score >= passScore;
      var sendIt = !keepBest || (passed ? (!prevPassed || bestPrev === null || r.score > bestPrev) : (!prevPassed && (bestPrev === null || r.score > bestPrev)));
      var kept = QUIZ && keepBest && !sendIt;
      resultState = kept ? { score: bestPrev != null ? bestPrev : r.score, passed: prevPassed, attempt: attempt, kept: true, cur: r.score } : { score: r.score, passed: passed, attempt: attempt };
      if (resultState.passed || attemptsLeft() === 0) { done = true; }
      if (sendIt) {
        if (lms) {
          SCORM12.set("cmi.core.score.min", "0");
          SCORM12.set("cmi.core.score.max", "100");
          SCORM12.set("cmi.core.score.raw", String(r.score));
          SCORM12.set("cmi.core.lesson_status", passed ? "passed" : "failed");
          SCORM12.commit();
        }
        if (keepBest && (lms || QUIZ)) { bestPrev = r.score; if (passed) { prevPassed = true; } }
      }/*LZD{*/
      else if (eqRev && lms) { SCORM12.set("cmi.core.lesson_status", prevPassed ? "passed" : "failed"); SCORM12.commit(); }
      eqRev = false;/*}LZD*/
    }

    function retry() {
      qIdx.forEach(function (q) { delete answers[q]; });
      qIdx.forEach(function (q) { delete xt[q]; delete xs[q]; delete xmk[q]; delete xtx[q]; });
      attempt++;
      resultState = null;
      done = false;
      if (SEEDED) { newSeed(); }
      var first = slideOf(qIdx[0]), qi = -1;/*LZG{*/
      gIdx.forEach(function (g) { delete gres[g]; delete gst[g]; });
      if (gIdx.length && (!qIdx.length || gIdx[0] < first)) { first = gIdx[0]; }/*}LZG*/
      for (var k = first - 1; k >= 0; k--) { if (S[k].type === "qintro") { qi = k; break; } }
      show(QUIZ && qi >= 0 ? qi : first);
      save();
    }

/*LZC{*/
    function cTxt() { return LZTALK.txt(C.lang); }
    function cData(q) { if (!q.ss) { return q; } var o = {}; Object.keys(q).forEach(function (key) { o[key] = q[key]; }); o.sc = q.ss; return o; }
    function cGo(k) {
      var q = S[k], h = el("h2", "vh", q.nm || cTxt().def), host = el("div"); h.tabIndex = -1; cStop();
      qpanel.innerHTML = ""; qpanel.className = "tkp"; qpanel.appendChild(h); qpanel.appendChild(host);
      cM = LZTALK.mount(host, cData(q), {
 lang: C.lang, cls: ["qbtn", "qbtn ghost"], st: cst[k], 
        mode: function () { return document.body.classList.contains("a11y") ? "a" : host.clientWidth < 620 ? "n" : "w"; },
        calm: function () { return C.still === 1 || document.body.classList.contains("a11y") || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); },
        mute: function (v) { if (v != null) { cMute = v ? 1 : 0; save(); } return cMute === 1; }, say: announce,
        change: function (st) { cst[k] = st; save(); }, end: function () { if (!viewed[k]) { viewed[k] = true; if (cM) { checkDone(); updateNav(); paintProgress(); } save(); } } });
      requestAnimationFrame(function () { if (cM && S[idx] === q) { cSize(); cM.refit(); } });
    }
    function cStop() { if (cM) { cM.stop(); cM = null; } }
    function cSize() {
      var hs = qpanel.querySelector(".tk"), mh = parseFloat(qpanel.style.minHeight) || 0, qs, ih, ar; if (!hs) { return; } hs.style.maxWidth = hs.style.marginLeft = hs.style.marginRight = ""; if (!mh || document.body.classList.contains("a11y")) { return; }
      qs = getComputedStyle(qpanel); ih = mh - parseFloat(qs.paddingTop) - parseFloat(qs.paddingBottom); ar = S[idx] && S[idx].ar || 16 / 9;
      if (ih > 80 && hs.offsetWidth / ar > ih + 1) { hs.style.maxWidth = Math.floor(ih * ar) + "px"; hs.style.marginLeft = hs.style.marginRight = "auto"; }
    }
    function cRead(o) { if (!o || typeof o !== "object" || Array.isArray(o)) { return; } Object.keys(o).forEach(function (key) { var st = /^\d{1,4}$/.test(key) && S[+key] && S[+key].type === "talk" ? LZTALK.unpack(o[key]) : null; if (st) { cst[+key] = st; } }); }
/*}LZC*//*LZG{*/
    var GL = C.lang === "en" ? {
      ab: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", st: "Starts with", ct: "Contains", ans: "Your answer", send: "Send", pass: "Skip", hint: "Hint",
      fin: "Finish", okN: "correct", koN: "wrong", leftN: "to go", okN1: "correct", koN1: "wrong", leftN1: "to go", last: "Last letter", yAns: "Your answer: “{a}”.", rg1: "{h} of {t} correct in the game", rgN: "{h} of {t} correct in the games", rsOk: "Course passed", rsKo: "Course not passed", rsMsg: "You have passed the course.",
      okM: "Correct: {a}.", try1: "Not correct. You have 1 try left.",
      tryN: "Not correct. You have {n} tries left.", koM: "The answer was: {a}.", psM: "Skipped.", psB: "{l} will come back at the end.", hintT: "Hint:",
      hintB: "It does not use up a try.", empty: "Type an answer or press “Skip”.", lt: "Letter {l}, {n} of {t}.", endT: "You have finished the word wheel",
      endL: "{h} correct out of {t}.", endL1: "1 correct out of {t}.", revB: "Review the {n} you missed", revB1: "Review the one you missed", again: "Play again",
      stopT: "Finish the word wheel now?", stopB: "{n} letters are still unanswered and will count as not correct.", stopB1: "1 letter is still unanswered and will count as not correct.",
      keep: "Keep playing", stop: "Finish", list: "Letters and their status", sn: ["correct", "wrong", "to go", "current"],
      intro: "{t} letters. For each one, read the definition and type the word. If you do not know it, skip it: it will come back at the end.",
      ltc: "letter {n} of {t}", letN: "letters", let1: "letter", okB: "That’s it!", koB: "It was {a}.", psC: "It will come back at the end.", intro1: "1 letter. Read its definition and type the word.", counts: "It counts towards your score.", nog: "It does not count towards your score.", endG: "Well done!", endN: "You have finished.", missN: "You have {n} left to review.", miss1: "You have 1 left to review.", miss0: "You got them all right.", ofW: "of {t} words", ofW1: "of 1 word", stopTC: "Finish the quiz show now?", stopQ: "{n} questions are still unanswered and will count as not correct. You take {p} points.", stopQ1: "1 question is still unanswered and will count as not correct. You take {p} points.", stopA: "Finish the game", barM: "The button in the top bar is now “{b}”.", resp: "Answer", stake: "Playing for {p}", sure: "{s} secured", rungKo: "missed", gotIt: "correct", notIt: "wrong", practice: "Practice: it does not count towards your score.", kept: "Your score for this game is already saved: {h} of {t}. Playing again is just for practice.",
      lvl: "Level", lvlN: "Level {n} of {t}", secd: "{p} secured", 
      right: "Correct", yours: "Your answer",
      l50: "Remove two", call: "Hint", aud: "Audience vote", used: "used", nextQ: "Next question", seeRes: "See the result",
      okUp: "Correct! You move up to level {n}.", okSafe: "Correct! Level {n} done: you now have {p} points secured.", okLast: "Correct! You have completed the last level.",
      ckoM: "Not correct. The correct answer is {l}: {t}.", koBack: "You go back to {p} points and carry on to level {n}.", koEnd: "The game is over: you take {p} points.",
      revTo: "Review “{s}”", l50M: "Answers {a} and {b} remain.", audT: "Simulated audience votes.", pick: "Choose an answer.",
      introN: "{n} questions, from easy to hard.", safe1: "At level {a} you secure your points.", safeN: "At levels {a} you secure your points.", ll1: "You have one lifeline.", llN: "You have {n} lifelines.",
      noTime: "No time limit.", onC: "If you get one wrong, you keep playing.", onE: "If you get one wrong, the game is over.", start: "Start", ladder: "Levels", 
      safe: "secured points", safeS: "secured", topS: "final level", top: "final", quitT: "Walk away with {p} points?",
      quitBd: "The remaining questions will not be played.", quitBk: "If you carry on and get one wrong, you go back to {s} points.", quitGo: "Walk away", reached: "You reached level {n}",
      planted: "You walked away at level {n}", take: "You take {p} points", line: "{h} correct out of {t} ({p}%).", line1: "1 correct out of {t} ({p}%).", usedL: "You used: {x}.", 
      toRev: "To review", seeA: "See the answers", hideA: "Hide the answers", pts: "points", and: " and ", lvlSr: "Level {n} of {t}, {p} points.",
      rungDone: "done", rungHere: "you are here", noAns: "No answer", pend: "Finish the game “{t}” to see your score.", goG: "Go to the game"
    } : {
      ab: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ", st: "Empieza por", ct: "Contiene", ans: "Tu respuesta", send: "Enviar", pass: "Pasar", hint: "Pista",
      fin: "Terminar", okN: "acertadas", koN: "falladas", leftN: "por jugar", okN1: "acertada", koN1: "fallada", leftN1: "por jugar", last: "Última letra", yAns: "Tu respuesta: «{a}».", rg1: "{h} de {t} aciertos en el juego", rgN: "{h} de {t} aciertos en los juegos", rsOk: "Curso superado", rsKo: "Curso no superado", rsMsg: "Has superado el curso.",
      okM: "Correcto: {a}.", try1: "No es correcto. Te queda 1 intento.",
      tryN: "No es correcto. Te quedan {n} intentos.", koM: "La respuesta era: {a}.", psM: "Pasada.", psB: "La {l} volverá al final.", hintT: "Pista:",
      hintB: "No gasta intentos.", empty: "Escribe una respuesta o pulsa «Pasar».", lt: "Letra {l}, {n} de {t}.", endT: "Has terminado el rosco",
      endL: "{h} aciertos de {t}.", endL1: "1 acierto de {t}.", revB: "Repasar las {n}", revB1: "Repasar la fallada", again: "Volver a jugar",
      stopT: "¿Terminar el rosco ahora?", stopB: "Quedan {n} letras sin responder y contarán como no acertadas.", stopB1: "Queda 1 letra sin responder y contará como no acertada.",
      keep: "Seguir jugando", stop: "Terminar", list: "Letras y su estado", sn: ["acertada", "fallada", "por jugar", "actual"],
      intro: "{t} letras. En cada una lees una definición y escribes la palabra. Si no la sabes, pasa: volverá al final.",
      ltc: "letra {n} de {t}", letN: "letras", let1: "letra", okB: "¡Eso es!", koB: "Era {a}.", psC: "Volverá al final.", intro1: "1 letra. Lees su definición y escribes la palabra.", counts: "Cuenta para la nota.", nog: "No cuenta para la nota.", endG: "¡Muy bien!", endN: "Has terminado.", missN: "Te faltan {n} por repasar.", miss1: "Te falta 1 por repasar.", miss0: "Las has acertado todas.", ofW: "de {t} palabras", ofW1: "de 1 palabra", stopTC: "¿Terminar el concurso ahora?", stopQ: "Quedan {n} preguntas sin responder y contarán como no acertadas. Te llevas {p} puntos.", stopQ1: "Queda 1 pregunta sin responder y contará como no acertada. Te llevas {p} puntos.", stopA: "Terminar el juego", barM: "El botón de la barra es ahora «{b}».", resp: "Responder", stake: "Juegas por {p}", sure: "aseguras {s}", rungKo: "fallado", gotIt: "acertada", notIt: "fallada", practice: "Práctica: no cuenta para la nota.", kept: "Tu nota de este juego ya está guardada: {h} de {t}. Jugar otra vez es solo para practicar.",
      lvl: "Nivel", lvlN: "Nivel {n} de {t}", secd: "{p} asegurados", 
      right: "Correcta", yours: "Tu respuesta",
      l50: "Quitar dos", call: "Pista", aud: "Público", used: "usado", nextQ: "Siguiente pregunta", seeRes: "Ver el resultado",
      okUp: "¡Correcto! Subes al nivel {n}.", okSafe: "¡Correcto! Nivel {n} superado: ya tienes {p} puntos asegurados.", okLast: "¡Correcto! Has superado el último nivel.",
      ckoM: "No es correcta. La correcta es la {l}: {t}.", koBack: "Vuelves a {p} puntos y sigues en el nivel {n}.", koEnd: "Se acaba el concurso: te llevas {p} puntos.",
      revTo: "Repasar «{s}»", l50M: "Quedan las respuestas {a} y {b}.", audT: "Votos simulados del público.", pick: "Elige una respuesta.",
      introN: "{n} preguntas, de fácil a difícil.", safe1: "En el nivel {a} aseguras los puntos.", safeN: "En los niveles {a} aseguras los puntos.", ll1: "Tienes un comodín.", llN: "Tienes {n} comodines.",
      noTime: "Sin límite de tiempo.", onC: "Si fallas, sigues jugando.", onE: "Si fallas, se acaba el concurso.", start: "Empezar", ladder: "Niveles", 
      safe: "puntos seguros", safeS: "seguros", topS: "nivel final", top: "final", quitT: "¿Te plantas con {p} puntos?",
      quitBd: "Las preguntas que quedan no se juegan.", quitBk: "Si sigues y fallas, vuelves a {s} puntos.", quitGo: "Me planto", reached: "Has llegado al nivel {n}",
      planted: "Te has plantado en el nivel {n}", take: "Te llevas {p} puntos", line: "{h} aciertos de {t} ({p} %).", line1: "1 acierto de {t} ({p} %).", usedL: "Usaste: {x}.", 
      toRev: "Para repasar", seeA: "Ver las respuestas", hideA: "Ocultar las respuestas", pts: "puntos", and: " y ", lvlSr: "Nivel {n} de {t}, {p} puntos.",
      rungDone: "superado", rungHere: "estás aquí", noAns: "Sin responder", pend: "Termina el juego «{t}» para ver tu nota.", goG: "Ir al juego"
    };/*LZT{*/
    if (TX) { GL.ab = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; txIn(GL, TX.GL); ["sn"].forEach(function (k) { var a = TX.GL && TX.GL[k]; if (Array.isArray(a) && a.length === GL[k].length && a.every(function (x) { return typeof x === "string"; })) { GL[k] = a.slice(); } }); }/*}LZT*/
    function gPts(L) { return ({ 5: [100, 500, 2000, 8000, 32000], 10: [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000],
      15: [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000] })[L] || []; }
    function gf(t, o) { return String(t).replace(/\{(\w)\}/g, function (m, c) { return o && o[c] != null ? String(o[c]) : m; }); }
    function gnum(n) { var s = String(Math.round(n)), sep = C.lang === "en" ? "," : /*LZT{*/C.lang === "fr" ? "\u202f" : /*}LZT*/"."; return s.replace(/\B(?=(\d{3})+(?!\d))/g, sep); }
    function gjoin(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + GL.and + a[a.length - 1]; }
    function gcalm() { return C.still === 1 || document.body.classList.contains("a11y") || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
    function gnorm(t) {
      return String(t == null ? "" : t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/\s+/g, " ").replace(/^[\s.,;:!?¡¿"'«»()\-]+|[\s.,;:!?¡¿"'«»()\-]+$/g, "");
    }
    function g1typo(a, b) {
      if (a === b) { return true; }
      var la = a.length, lb = b.length;
      if (Math.abs(la - lb) > 1) { return false; }
      var i = 0; while (i < la && i < lb && a.charAt(i) === b.charAt(i)) { i++; }
      if (la === lb) { return a.slice(i + 1) === b.slice(i + 1) || (a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2)); }
      return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
    }
    function grOk(it, typed, typo) {
      var t = gnorm(typed); if (!t) { return false; }
      var all = [it.a].concat(it.v || []);
      for (var j = 0; j < all.length; j++) { var w = gnorm(all[j]); if (w && (w === t || (typo && w.length >= 6 && g1typo(w, t)))) { return true; } }
      return false;
    }
    function gNew(q) {/*LZS{*/
      if (q.g === "d") { return dzNew(q); }/*}LZS*/
      if (q.g === "r") { var s = ""; for (var j = 0; j < q.it.length; j++) { s += "."; } return { st: s, cur: 0, u: 0, ph: 3, hs: 0, rv: 0, an: q.it.map(function () { return null; }) }; }
      var r = ""; for (var j2 = 0; j2 < q.lv.length; j2++) { r += "."; }
      return { lv: 0, res: r, pts: 0, sec: 0, used: 0, rm: 0, sh: 0, ph: 0, sel: -1, pl: 0, ln: 0 };
    }
    function gS(k) { if (!gst[k]) { gst[k] = gNew(S[k]); } return gst[k]; }
    function gCount(st, c) { var n = 0; for (var j = 0; j < st.length; j++) { if (c.indexOf(st.charAt(j)) >= 0) { n++; } } return n; }
    function gHits(k) { var q = S[k], g = gS(k);/*LZS{*/ if (q.g === "d") { return gCount(g.st, "o"); }/*}LZS*/ return q.g === "r" ? gCount(g.st, "o") : gCount(g.res, "o"); }
    function gTotal(k) { var q = S[k]; return /*LZS{*/q.g === "d" ? q.it.length : /*}LZS*/q.g === "r" ? q.it.length : q.lv.length; }
    function gNoteTxt(r) {
      if (QUIZ && gQz) { return ""; }
      var h = 0, t = 0, n = 0, fr = 0;
      gIdx.forEach(function (g) { if (gres[g]) { h += gres[g][0]; t += gres[g][1]; n++; fr += gres[g][0] / gres[g][1]; } });
      if (!n) { return ""; }
      var gs = gf(n === 1 ? GL.rg1 : GL.rgN, { h: h, t: t }), qn = r.total - gIdx.length;
      return qn > 0 ? PL.rnNote.replace("{a}", fmtN(r.ok - fr)).replace("{b}", String(qn)) + " · " + gs : gs;
    }
    function gPass(k) { var r = gres[k]; return !!r && r[1] > 0 && Math.floor(r[0] * 100 / r[1] + 1e-9) >= S[k].gp; }
    function gFinish(k) {
      if (S[k].gr !== 1 || gres[k]) { return; }
      gres[k] = [gHits(k), gTotal(k)];/*LZE{*/
      lzeGame(k);/*}LZE*/
      save();
      if (lms && qIdx.every(function (q) { return !!answers[q]; }) && gIdx.every(function (g) { return !!gres[g]; }) && !S.some(function (x) { return x.type === "result"; })) { reachResult(); save(); }
    }/*LZE{*/
    function lzeGame(k) {
      if (!lms || lzeOff || !gres[k]) { return; }
      if (lzeN < 0) {
        lzeCh = "," + String(SCORM12.get("cmi.interactions._children")).replace(/\s+/g, "") + ",";
        var cn = String(SCORM12.get("cmi.interactions._count")).trim();
        if (lzeCh.indexOf(",id,") < 0 || !/^\d{1,4}$/.test(cn)) { lzeOff = true; return; }
        lzeN = +cn;
      }
      if (lzeN >= 500) { return; }
      var r = gres[k], pre = "cmi.interactions." + lzeN + ".", now = new Date(), has = function (e) { return lzeCh.indexOf("," + e + ",") >= 0; };
      function p2(x) { return (x < 10 ? "0" : "") + x; }
      if (!SCORM12.set(pre + "id", "g" + (gIdx.indexOf(k) + 1) + "_" + (/*LZS{*/S[k].g === "d" ? "desliza" : /*}LZS*/S[k].g === "r" ? "rosco" : "concurso"))) { lzeOff = true; return; }
      lzeN++;
      if (has("type")) { SCORM12.set(pre + "type", "numeric"); }
      if (has("correct_responses")) { SCORM12.set(pre + "correct_responses.0.pattern", String(r[1])); }
      if (has("weighting")) { SCORM12.set(pre + "weighting", "1"); }
      if (has("student_response")) { SCORM12.set(pre + "student_response", String(r[0])); }
      if (has("result")) { var gq = QUIZ && gQz, fr = gq ? "" : String(Math.round(r[0] / r[1] * 100) / 100); if (!fr || r[0] === r[1] || r[0] === 0 || !SCORM12.set(pre + "result", fr)) { SCORM12.set(pre + "result", (gq ? gPass(k) : r[0] === r[1]) ? "correct" : "wrong"); } }
      if (has("time")) { SCORM12.set(pre + "time", p2(now.getHours()) + ":" + p2(now.getMinutes()) + ":" + p2(now.getSeconds())); }
    }/*}LZE*/
    function gPack() {
      var o = {};
      Object.keys(gst).forEach(function (k) { var g = gst[k]; o[k] = /*LZS{*/S[k].g === "d" ? [g.st, g.ord.join(","), g.cur, g.ph, g.pn, g.an] : /*}LZS*/S[k].g === "r" ? [g.st, g.cur, g.u, g.ph, g.hs, g.rv, g.an] : [g.res, g.lv, g.pts, g.sec, g.used, g.rm, g.sh, g.ph, g.sel, g.pl, g.ln]; });
      return o;
    }
    function gInt(v, a, b) { return typeof v === "number" && v === Math.floor(v) && v >= a && v <= b; }
    function gUnpack(o, gr) { try { gUnpack0(o, gr); } catch (e) { gst = {}; } }
    function gUnpack0(o, gr) {
      if (gr && Array.isArray(gr)) { gr.forEach(function (x) { if (Array.isArray(x) && gInt(x[0], 0, N - 1) && S[x[0]].type === "game" && S[x[0]].gr === 1 && gInt(x[2], 1, 99) && x[2] === gTotal(x[0]) && gInt(x[1], 0, x[2])) { gres[x[0]] = [x[1], x[2]]; } }); }
      if (!o || typeof o !== "object" || Array.isArray(o)) { return; }
      Object.keys(o).forEach(function (key) {
        if (!/^\d{1,4}$/.test(key)) { return; }
        var k = +key, q = S[k], a = o[key];
        if (!q || q.type !== "game" || !Array.isArray(a)) { return; }/*LZS{*/
        if (q.g === "d") { dzUnpack(k, q, a); return; }/*}LZS*/
        if (q.g === "r") {
          if (typeof a[0] !== "string" || a[0].length !== q.it.length || !/^[.oxp]*$/.test(a[0]) || !gInt(a[1], 0, q.it.length - 1) || !gInt(a[2], 0, 3) || !gInt(a[3], 0, 3) || !gInt(a[4], 0, 1) || !gInt(a[5], 0, 1)) { return; }
          var an = Array.isArray(a[6]) && a[6].length === q.it.length && a[6].every(function (x) { return x === null || x === 0 || (typeof x === "string" && x.length <= 30); }) ? a[6] : q.it.map(function () { return null; });
          gst[k] = { st: a[0], cur: a[1], u: Math.min(a[2], q.tr - 1), ph: a[3], hs: a[4], rv: a[5], an: an };
        } else {
          var L = q.lv.length, P = gPts(L);
          if (typeof a[0] !== "string" || a[0].length !== L || !/^[.ox]*$/.test(a[0]) || !gInt(a[1], 0, L - 1) || P.concat([0]).indexOf(a[2]) < 0 || P.concat([0]).indexOf(a[3]) < 0 || !gInt(a[4], 0, 7) || !gInt(a[5], 0, 15) || !gInt(a[6], 0, 6) || !gInt(a[7], 0, 3) || !gInt(a[8], -1, 3) || !gInt(a[9], 0, 1) || !gInt(a[10], 0, L)) { return; }
          gst[k] = { res: a[0], lv: a[1], pts: a[2], sec: a[3], used: a[4], rm: a[5], sh: a[6], ph: a[7], sel: a[8], pl: a[9], ln: a[10] };
        }
      });
    }

    var gA = null, gFx = null, gIn = {};
    function renderGame(k) {
      var q = S[k];
      gStop0(); qpanel.style.removeProperty("--gpb");
      qpanel.className = "gm gm-" + q.g;
      qpanel.innerHTML = "";
      var h = el("h2", "vh", q.title || (C.lang === "en" ? "Game" : /*LZT{*/TX && TX.GL && typeof TX.GL.game === "string" ? TX.GL.game : /*}LZT*/"Juego")); h.tabIndex = -1; qpanel.appendChild(h);
      var bgOn = !!q.bgSrc;
      qpanel.classList.toggle("gbg", bgOn); qpanel.style.setProperty("--gr", String(q.r == null ? 12 : q.r));
      if (bgOn) { var vl = Array.isArray(q.veil) ? (q.veil[0] ? "rgba(20,20,20," : "rgba(255,255,255,") + q.veil[1] + ")" : ""; qpanel.style.backgroundImage = "linear-gradient(var(--g-vl),var(--g-vl))" + (vl ? ",linear-gradient(" + vl + "," + vl + ")" : "") + ",url(\"" + q.bgSrc + "\")"; }
      if (q.g === "r") { gRosco(k, q, h); }/*LZS{*/ else if (q.g === "d") { gDz(k, q, h); }/*}LZS*/ else { gConc(k, q, h); }
      if (document.body.classList.contains("pv-single") && gPlaying(k)) { var pb = el("div", "qactions"); pb.style.justifyContent = "center"; pb.appendChild(gBtn("ghost gfin", GL.fin, function () { gStopAsk(k); })); qpanel.appendChild(pb); }
      gFit(); gNav();
      var fx = gFx; gFx = null; if (!gIn[k]) { gIn[k] = 1; gLoad(k); if (!fx) { fx = { t: "in" }; } }
      if (fx && !gcalm()) { gEnter(k, q, fx); }
    }
    function gBtn(cls, label, on) { var b = el("button", ("qbtn " + cls).trim(), label); b.type = "button"; b.addEventListener("click", on); return b; }
    function gFocus(node) { if (node) { var m = S[idx] && S[idx].type === "game" && !qpanel.classList.contains("gw"); try { node.focus({ preventScroll: m }); } catch (e) { node.focus(); } if (m) { gSee(); node.scrollIntoView({ block: "nearest" }); } } }
    function gHere() { return qpanel.querySelector("[data-gfoco],.dzai:not(.ok):not(.ko) .dzfr,.dzc.dzm") || qpanel.querySelector(".ginp") || qpanel.querySelector("h3[tabindex]"); }
    function gBack() { var f = gHere(); if (f) { gFocus(f); } }
    qpanel.addEventListener("keydown", function (e) { if (e.repeat && S[idx] && S[idx].type === "game" && (e.key === "Enter" || (e.key === " " && e.target.tagName !== "INPUT"))) { e.preventDefault(); } }, true);
    function gInside() { var a = document.activeElement; return !a || a === document.body || qpanel.contains(a); }
    function gSay(cls, strong, rest) { var p = el("p", "gmsg " + cls); if (strong) { p.appendChild(el("b", null, strong)); } if (rest) { p.appendChild(document.createTextNode((strong ? " " : "") + rest)); } return p; }
    function gMid(text) { var b = el("b", null), s = el("span", null, text); b.appendChild(s); return b; }
    function gPic(r) { var im = pic(r, "gpic"); im.decoding = "sync"; im.draggable = false; return im; }
    function gSrImg(box, r, id) { var a = r && !r.dec ? String(r.alt || "").trim() : ""; if (!a) { return ""; } var x = el("span", null, PL.gImg + " " + a); x.id = id; x.hidden = true; box.appendChild(x); return id; }
    function gLoad(k) { (S[k].it || S[k].lv).forEach(function (x) { if (x.img) { var im = new Image(); im.src = x.img.src; } }); }
    function gColon(a, b) { return a + /*LZT{*/(C.lang === "fr" ? " " : "") + /*}LZT*/": " + b; }

    var gCap = {};
    function gCapOf(fam, w) {
      var key = fam + w, c = gCap[key]; if (c) { return c; }
      c = { h: 0.7, y: 0 };
      try { var x = document.createElement("canvas").getContext("2d"); x.font = w + " 100px " + fam; var m = x.measureText("H"); if (m.fontBoundingBoxAscent) { c = { h: m.actualBoundingBoxAscent / 100, y: (m.actualBoundingBoxAscent - m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 200 }; } } catch (e) {  }
      gCap[key] = c; return c;
    }
    function gRowFit() {
      var a = qpanel.querySelector(".gtx>.qactions"), b = a ? a.children : []; if (b.length < 3) { return; }
      for (var n = 0; n < 4; n++) { a.className = "qactions" + (n ? " j" + n : "") + (n === 3 && b.length === 3 ? " t" : ""); if (n === 3 || Math.abs(b[b.length - 1].offsetTop - b[0].offsetTop) < 4) { return; } }
    }
    function gFit() {
      var q = S[idx]; if (!q || q.type !== "game" || qpanel.hidden) { return; }/*LZS{*/
      if (q.g === "d" && (qpanel.getAttribute("data-l") === "1") !== dzList0()) { renderGame(idx); return; }   ///*}LZS*/
      var big = !!qpanel.style.minHeight, st = qpanel.style, set = function (n, v) { st.setProperty(n, v); }, W = qpanel.clientWidth, calm = document.body.classList.contains("a11y");
      var wide = !calm && W > (/*LZS{*/q.g === "d" && gPlaying(idx) ? 820 : /*}LZS*/700), u = Math.max(0.8, Math.min(1.5, W / 1180)), one = qpanel.querySelector(".gend"), row = /*LZS{*/qpanel.querySelector(".dzp,.dzrs") || /*}LZS*/one || qpanel.querySelector(".grow"); if (!row) { return; }
      qpanel.classList.toggle("gw", wide);
      set("--gu", wide ? String(Math.round(u * 1000) / 1000) : "1"); set("--gf", "1"); ["--gb", "--gst", "--gd", "--gim", "--gih"].forEach(function (n) { st.removeProperty(n); });
      var cs = getComputedStyle(qpanel), any = qpanel.querySelector(".gring,.gnc,.gn"), fs = getComputedStyle(any || qpanel), cp = gCapOf(fs.fontFamily, fs.fontWeight);
      set("--gcy", cp.y.toFixed(3)); set("--gch", cp.h.toFixed(3));/*LZS{*/
      if (q.g === "d") { dzBallFit(); if (row.classList.contains("dzp")) { dzFit(row, wide, u, cs, big); return; } }/*}LZS*/
      if (q.g === "c") { gRowFit(); }
      if (!wide) {
        var fo = qpanel.querySelector(".gfo"), rg = qpanel.querySelector(".gring"), ig = qpanel.querySelector(".gimg"); if (calm || !rg || !fo) { return; }
        var sp = getComputedStyle(stage), ah = viewH() - parseFloat(sp.paddingTop) - parseFloat(sp.paddingBottom), b0 = rg.offsetWidth, bz = b0, hz = 170, pb = st.getPropertyValue("--gpb"), cabe = function () { return qpanel.offsetHeight <= ah; }; set("--gpb", "0px");
        if (!cabe()) { set("--gf", "0.7"); } while (!cabe() && bz > 230) { bz = Math.max(230, bz - 10); set("--gb", bz + "px"); } while (ig && !cabe() && hz > 90) { hz -= 10; set("--gih", hz + "px"); } while (!cabe() && bz > 190) { bz -= 10; set("--gb", bz + "px"); }
        if (!cabe()) { set("--gf", "1"); st.removeProperty("--gb"); st.removeProperty("--gih"); if (pb) { set("--gpb", pb); } } return;
      }
      var pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), extra = 0;
      [].forEach.call(qpanel.children, function (c) { if (c !== row && !c.classList.contains("vh")/*LZP{*/ && c !== tpL/*}LZP*/) { extra += c.offsetHeight + parseFloat(getComputedStyle(c).marginTop || 0); } });
      var H = (big ? parseFloat(st.minHeight) : Math.max(420, Math.min(viewH() - 40, W * 9 / 16))) - pad - extra, ring = qpanel.querySelector(".gring"), steps = qpanel.querySelector(".gsteps");
      if (one) {
        set("--gb", "0px"); var rest = one.offsetHeight; set("--gb", Math.floor(Math.max(200, Math.min(470 * u, H - rest))) + "px"); return;
      }
      if (ring) { var side = ring.parentNode, lg = side.querySelector(".glg"), gap = parseFloat(getComputedStyle(side).rowGap) || 0; set("--gb", Math.floor(Math.max(220, Math.min(side.clientWidth, H - (lg ? lg.offsetHeight + gap : 0)))) + "px"); }
      if (steps) { var n = steps.children.length, h = Math.min(56 * u, H / n); set("--gst", h.toFixed(2) + "px"); set("--gd", Math.min(40 * u, h * 0.76).toFixed(2) + "px"); }
      var f = 1, im = qpanel.querySelector(".gimg"), fits = function () { return row.offsetHeight <= H + 1; };
      while (!fits() && f > 0.76) { f -= 0.04; set("--gf", f.toFixed(2)); }
      if (!fits() && im) { set("--gim", "64px"); }
      while (!fits() && f > 0.54) { f -= 0.04; set("--gf", f.toFixed(2)); }
    }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { gCap = {}; gFit(); }); }

    var gNavOn = false, gNavT = 0;
    function gPlaying(k) { var q = S[k], g; if (!q || q.type !== "game") { return false; } g = gS(k); return q.g === "r" ? g.ph === 0 : g.ph === 1 || g.ph === 2; }
    function gNav() {
      var on = gPlaying(idx);
      if (on !== gNavOn) { gNavOn = on; gNavT = Date.now(); if (!on) { next.classList.remove("gstop"); next.removeAttribute("aria-label"); updateNav(); return; } }
      if (!on) { return; }
      next.disabled = false; next.title = ""; next.textContent = GL.fin; next.setAttribute("aria-label", GL.stopA);
      next.classList.remove("finish", "soft"); next.classList.add("gstop");
    }
    function gBar() { return document.body.classList.contains("pv-single") ? "" : " " + gf(GL.barM, { b: gPlaying(idx) ? GL.stopA : idx === lastOfPath() ? L.finish : L.next }); }
    function gNext(ev) {
      if (S[idx] && S[idx].type === "game" && Date.now() - gNavT < 600) { return true; }
      if (!gPlaying(idx)) { return false; }
      if (!ev || !(ev.detail > 1)) { gStopAsk(idx); }
      return true;
    }
    function gStopAsk(k) { if (S[k].g === "r") { gRStop(k); }/*LZS{*/ else if (S[k].g === "d") { dzStop(k); }/*}LZS*/ else { gCStop(k); } }

    function gStop0() { if (!gA) { return null; } var a = gA; gA = null; clearTimeout(a.t); document.removeEventListener("keydown", a.on, true); document.removeEventListener("pointerdown", a.on, true); return a; }
    function gSkip() { var a = gStop0(); if (a && idx === a.k) { a.run(); } }
    function gWait(k, ms, run) {
      gStop0();
      var a = { k: k, run: run };
      a.on = function (ev) {
        if (ev.type === "keydown") { if (/^(Shift|Control|Alt|AltGraph|Meta|CapsLock)$/.test(ev.key)) { return; } if ((ev.key === "Enter" || ev.key === " ") && qpanel.contains(document.activeElement)) { ev.preventDefault(); } }
        gSkip();
        if (ev.type === "pointerdown" && qpanel.contains(document.activeElement)) { var f = document.activeElement; setTimeout(function () { if (document.contains(f) && (!document.activeElement || document.activeElement === document.body)) { gFocus(f); } }, 0); }
      };
      a.t = setTimeout(gSkip, ms); gA = a;
      document.addEventListener("keydown", a.on, true); document.addEventListener("pointerdown", a.on, true);
    }
    function gAni(n, fr, ms, delay, ease, it) { if (n && n.animate) { try { return n.animate(fr, { duration: ms, delay: delay || 0, easing: ease || "ease-out", iterations: it || 1, fill: "backwards" }); } catch (e) {  } } return null; }
    var G_POP = [{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.7 }, { transform: "scale(1)", opacity: 1 }];
    function gBump(n, delay) { gAni(n, [{ transform: "scale(.6)", opacity: 0.2 }, { transform: "scale(1.5)", opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], 350, delay); }
    function gSlide(n, delay) { gAni(n, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], 350, delay); }
    function gSpark(box, x, y, d, n) {
      var w = el("i", "gfx w"); w.setAttribute("aria-hidden", "true"); w.style.width = w.style.height = d + "px"; w.style.left = (x - d / 2) + "px"; w.style.top = (y - d / 2) + "px"; box.appendChild(w);
      gAni(w, [{ transform: "scale(.7)", opacity: 0.9 }, { transform: "scale(2.2)", opacity: 0 }], 750);
      for (var j = 0; j < n; j++) {
        var s = el("i", "gfx"), a = 2 * Math.PI * j / n + 0.2, r = d * (j % 2 ? 1 : 0.8); s.setAttribute("aria-hidden", "true");
        s.style.cssText = ""; s.style.width = s.style.height = "10px"; s.style.left = (x - 5) + "px"; s.style.top = (y - 5) + "px"; s.style.borderRadius = j % 2 ? "50%" : "3px"; s.style.background = j % 2 ? "var(--accent)" : "var(--g-tx)"; box.appendChild(s);
        gAni(s, [{ transform: "translate(0,0) scale(.6)", opacity: 1 }, { transform: "translate(" + (r * Math.cos(a)).toFixed(0) + "px," + (r * Math.sin(a)).toFixed(0) + "px) scale(1)", opacity: 1, offset: 0.6 }, { transform: "translate(" + (r * 1.2 * Math.cos(a)).toFixed(0) + "px," + (r * 1.2 * Math.sin(a)).toFixed(0) + "px) scale(0)", opacity: 0 }], 900);
      }
    }
    function gParty() {
      var W = qpanel.clientWidth, H = qpanel.clientHeight, col = ["var(--accent)", "var(--g-tx)", "var(--g-ko)"];
      for (var j = 0; j < 14; j++) {
        var s = el("i", "gfx"), x = W * (0.12 + 0.76 * ((j * 37) % 14) / 13), dx = (j % 2 ? 1 : -1) * (12 + j * 2); s.setAttribute("aria-hidden", "true");
        s.style.width = "9px"; s.style.height = j % 3 ? "14px" : "9px"; s.style.borderRadius = j % 3 ? "2px" : "50%"; s.style.left = x + "px"; s.style.top = "0"; s.style.background = col[j % 3]; qpanel.appendChild(s);
        gAni(s, [{ transform: "translate(0,-20px) rotate(0)", opacity: 0 }, { transform: "translate(" + dx / 2 + "px," + H * 0.2 + "px) rotate(120deg)", opacity: 1, offset: 0.2 }, { transform: "translate(" + dx + "px," + H * 0.8 + "px) rotate(400deg)", opacity: 0 }], 1900, 900 + j * 60, "ease-in");
      }
    }
    function gCountUp(n, to, fmt) { var j = 0, N3 = 9; if (to < 1) { return; } (function step() { if (!document.contains(n)) { return; } j++; n.textContent = fmt(j >= N3 ? to : Math.floor(to * j / N3)); if (j < N3) { setTimeout(step, 120); } else { gBump(n.parentNode); } })(); }
    function gEnter(k, q, fx) {
      var A = function (s) { return [].slice.call(qpanel.querySelectorAll(s)); }, n = 0;
      if (fx.t === "in") { A(".gz").forEach(function (z, j) { gAni(z, G_POP, 420, j * 22); }); n = A(".gst").length; A(".gst").forEach(function (z, j) { gAni(z, G_POP, 420, (n - 1 - j) * 40); }); gAni(qpanel.querySelector(".gmark") || qpanel.querySelector(".gcur"), [{ opacity: 0 }, { opacity: 1 }], 300, 900); }
      if (fx.t === "go" || fx.t === "up" || fx.t === "q") { A(".gkk,.gdef,.gimg,.ghub,.gopt").forEach(function (z, j) { if (fx.t !== "up") { if (z.className === "ghub") { gAni(z.firstChild, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], 350, 150); } else { gSlide(z, 60 + (z.className === "gopt" ? j * 40 : 0)); } } }); }
      if (fx.t === "go") {
        var mk = qpanel.querySelector(".gmark"), lz = qpanel.querySelector(".gzl"), a = gAng(q, fx.from), b = gAng(q, gS(k).cur); if (b < a) { b += 360; }
        gAni(mk, [{ transform: "rotate(" + a + "deg)" }, { transform: "rotate(" + b + "deg)" }], 600, 0, "cubic-bezier(.5,0,.2,1)"); gAni(lz, [{ opacity: 0 }, { opacity: 1 }], 200, 450);
      }
      if (fx.t === "up") {
        var c = qpanel.querySelector(".gcur"), st = parseFloat(qpanel.style.getPropertyValue("--gst")) || 0, fl = qpanel.querySelector(".gfil"), opt = qpanel.querySelector(".gopt.ok");
        gAni(opt, [{ transform: "scale(1)" }, { transform: "scale(1.035)", offset: 0.4 }, { transform: "none" }], 350);
        if (st && c) { gAni(c, [{ transform: "translateY(" + st * (gCCur(q, gS(k)) - fx.n) + "px)" }, { transform: "none" }], 600, 200, "cubic-bezier(.5,0,.2,1)"); }
        if (fl && fx.f != null) { gAni(fl, [{ transform: "scaleY(" + fx.f + ")" }, { transform: fl.style.transform }], 600, 200); }
        var sec = qpanel.querySelector(".gsec"); if (sec) { gAni(sec, [{ transform: "scale(.8)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], 450, 450); }
      }
      if (fx.t === "end") {
        var big = qpanel.querySelector(".gcount"); if (big) { gCountUp(big, +big.getAttribute("data-n"), big.getAttribute("data-f") ? gnum : String); }
        A(".gz").forEach(function (z, j) { gAni(z, [{ transform: "none" }, { transform: "scale(1.28)", offset: 0.4 }, { transform: "none" }], 450, 1200 + j * 30); });
        A(".gst").forEach(function (z, j, all) { gAni(z, [{ transform: "none" }, { transform: "translateX(6px)", offset: 0.4 }, { transform: "none" }], 400, 1200 + (all.length - 1 - j) * 45); });
        if (fx.ok) { gParty(); }/*LZS{*/
        A(".dzb .gn").forEach(function (z, j) { gAni(z, [{ transform: "none" }, { transform: "scale(1.28)", offset: 0.4 }, { transform: "none" }], 450, 1200 + j * 30); });/*}LZS*/
      }/*LZS{*/
      if (q.g === "d" && fx.t === "in") { A(".dzst .dzk>*").reverse().forEach(function (z, j) { gAni(z, [{ transform: "translateY(30px)", opacity: 0 }, { transform: "none", opacity: 1 }], 420, j * 90); }); }
      if (fx.t === "card") { dzMove(k, q, fx); }/*}LZS*/
      if (fx.t === "half") { A(".gopt.off>*").forEach(function (z) { gAni(z, [{ visibility: "visible", transform: "none", opacity: 1 }, { visibility: "visible", transform: "scale(.92)", opacity: 0 }], 450); }); }
    }
    function gWell(k) { var h = gHits(k), t = gTotal(k); return h * 2 > t || (S[k].gr === 1 && Math.floor(h * 100 / t + 1e-9) >= S[k].gp); }

    function gAng(q, j) { return 360 * GL.ab.indexOf(q.it[j].l) / GL.ab.length; }
    function gRosco(k, q, h) {
      var g = gS(k), N2 = q.it.length;
      if (g.ph === 1 || (g.ph === 0 && "ox".indexOf(g.st.charAt(g.cur)) >= 0)) { var n0 = gRNext(g); if (n0 < 0) { g.ph = 2; gFinish(k); } else { if (g.st.charAt(n0) === "p") { gSet(g, n0, "."); } g.cur = n0; g.ph = 0; g.u = 0; g.hs = 0; } }
      var ok = gCount(g.st, "o"), ko = gCount(g.st, "x"), left = gCount(g.st, ".p");
      var ring = el("div", "gring"), AB = GL.ab.split(""), byL = {}; ring.setAttribute("aria-hidden", "true"); q.it.forEach(function (x, j) { byL[x.l] = j; });
      AB.forEach(function (l, j) {
        var a = -Math.PI / 2 + j * 2 * Math.PI / AB.length, ix = byL[l], act = g.ph === 0 && ix === g.cur, d = el("span", "gz " + (ix == null ? "no" : { o: "ok", x: "ko" }[g.st.charAt(ix)] || "pe") + (act ? " act" : ""));
        d.appendChild(gMid(l)); d.style.left = (50 + 44.2 * Math.cos(a)).toFixed(2) + "%"; d.style.top = (50 + 44.2 * Math.sin(a)).toFixed(2) + "%"; ring.appendChild(d);
        if (act) { var z = el("span", "gzl"); z.appendChild(gMid(l)); z.style.left = d.style.left; z.style.top = d.style.top; ring.appendChild(z); var mk = el("span", "gmark"); mk.appendChild(el("i")); mk.style.transform = "rotate(" + gAng(q, g.cur).toFixed(2) + "deg)"; ring.appendChild(mk); }
      });
      var hub = el("div", "ghub"); ring.appendChild(hub);
      if (g.ph === 2) { gREnd(k, q, g, ring, hub, ok); return; }
      hub.appendChild(gMid(g.ph === 3 ? String(N2) : q.it[g.cur].l)); hub.appendChild(el("p", null, g.ph === 3 ? (N2 === 1 ? GL.let1 : GL.letN) : gf(GL.ltc, { n: g.cur + 1, t: N2 })));
      var row = el("div", "grow" + (g.ph === 3 ? " gi0" : "")), tx = el("div", "gtx");
      if (g.ph === 3) {
        h.className = "gti"; h.textContent = q.title || h.textContent; tx.appendChild(h);
        tx.appendChild(el("p", "gin", gf(N2 === 1 ? GL.intro1 : GL.intro, { t: N2 }))); tx.appendChild(el("p", "gno", GL.noTime + " " + (q.gr === 1 ? GL.counts : GL.nog)));
        var ac = el("div", "qactions"); ac.appendChild(gBtn("gstart", GL.start, function () { g.ph = 0; gRepaint(k); announce(gRLt(q, g) + gBar()); })); tx.appendChild(ac);
      } else { gRPlay(k, q, g, tx); }
      row.appendChild(tx);
      var side = el("div", "gside"); side.appendChild(ring);
      var lg = el("ul", "glg"); [["ok", ok, GL.okN1, GL.okN], ["ko", ko, GL.koN1, GL.koN], ["pe", left, GL.leftN1, GL.leftN]].forEach(function (c) { var li = el("li"), dt = el("i", "gdot " + c[0]), sp = el("span"); dt.setAttribute("aria-hidden", "true"); li.appendChild(dt); sp.appendChild(el("b", null, String(c[1]))); sp.appendChild(document.createTextNode(" ")); sp.appendChild(el("span", null, c[1] === 1 ? c[2] : c[3])); li.appendChild(sp); lg.appendChild(li); });
      side.appendChild(lg); side.appendChild(gRList(q, g)); row.appendChild(side); qpanel.appendChild(row);
    }
    function gRList(q, g) {
      var sl = el("ul", "vh"); sl.setAttribute("aria-label", GL.list);
      q.it.forEach(function (x, j) { var c = g.st.charAt(j); sl.appendChild(el("li", null, gColon(x.l, g.ph === 0 && j === g.cur ? GL.sn[3] : c === "o" ? GL.sn[0] : c === "x" ? GL.sn[1] : GL.sn[2]))); });
      return sl;
    }
    function gRLt(q, g) { return (gCount(g.st, ".p") === 1 && q.it.length > 1 ? GL.last + ". " : "") + gf(GL.lt, { l: q.it[g.cur].l, n: g.cur + 1, t: q.it.length }); }
    function gWord(a) { a = String(a); return a.charAt(0).toUpperCase() + a.slice(1); }
    function gRLast(q, g) {
      var m = g.lm; if (!m) { return null; }
      var x = q.it[m[0]], an = g.an && g.an[m[0]];
      if (m[1] === "o") { return gSay("ok", x.l + " · " + GL.okB, gWord(x.a) + "."); }
      if (m[1] === "x") { return gSay("ko", x.l + " · " + gf(GL.koB, { a: gWord(x.a) }), typeof an === "string" ? gf(GL.yAns, { a: an }) : ""); }
      return gSay("ps", x.l + " · " + GL.psM, GL.psC);
    }
    function gRPlay(k, q, g, tx) {
      var it = q.it[g.cur];
      if (it.img) { tx.classList.add("gpi"); var fg = el("div", "gimg"); fg.appendChild(gPic(it.img)); tx.appendChild(fg); }
      var kk = el("p", "gkk"); kk.appendChild(document.createTextNode((it.c ? GL.ct : GL.st) + " ")); kk.appendChild(el("b", null, it.l)); tx.appendChild(kk);
      var df = el("p", "gdef", it.d); df.id = "gdef-" + k; kk.id = "gkk-" + k; tx.appendChild(df); var gi = gSrImg(tx, it.img, "gim-" + k); gi = gi ? " " + gi : "";
      var fo = el("form", "gfo"), lb = el("label", "glb", GL.ans), inp = el("input", "ginp"), ms = el("div", "gms"); fo.setAttribute("novalidate", ""); inp.id = "ginp-" + k; ms.id = "gms-" + k; lb.htmlFor = inp.id;
      inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocapitalize", "off"); inp.maxLength = 80; inp.setAttribute("aria-describedby", kk.id + " " + df.id + gi);
      inp.addEventListener("input", function () { if (inp.getAttribute("aria-invalid")) { inp.removeAttribute("aria-invalid"); inp.setAttribute("aria-describedby", kk.id + " " + df.id + gi); var e = ms.querySelector(".em"); if (e) { ms.removeChild(e); } } });
      var rw = el("div", "qactions"), sb = el("button", "qbtn", GL.send); sb.type = "submit"; rw.appendChild(sb); rw.appendChild(gBtn("ghost gpass", GL.pass, function () { gRPass(k); }));
      if (it.h) { var hb = gBtn("ghost ghint", GL.hint, function () { g.hs = 1; save(); hb.disabled = true; ms.appendChild(gSay("hi", GL.hintT, it.h)); gFit(); gFocus(inp); announce(GL.hintT + " " + it.h + " " + GL.hintB); }); hb.disabled = !!g.hs; rw.appendChild(hb); }
      fo.appendChild(lb); fo.appendChild(inp); fo.appendChild(rw); fo.appendChild(ms);
      if (g.u > 0) { ms.appendChild(gRTry(q, g)); } else { var lm = gRLast(q, g); if (lm) { ms.appendChild(lm); } }
      if (g.hs && it.h) { ms.appendChild(gSay("hi", GL.hintT, it.h)); }
      fo.addEventListener("submit", function (ev) { ev.preventDefault(); gRSend(k, inp.value, inp, ms); });
      tx.appendChild(fo);
    }
    function gRTry(q, g) { var m = q.tr - g.u === 1 ? GL.try1 : gf(GL.tryN, { n: q.tr - g.u }), i = m.indexOf(". "); return gSay("tr", i > 0 ? m.slice(0, i + 1) : m, i > 0 ? m.slice(i + 2) : ""); }
    function gRNext(g) {
      for (var j = g.cur + 1; j < g.st.length; j++) { if (g.st.charAt(j) === ".") { return j; } }
      for (var j2 = 0; j2 < g.st.length; j2++) { var c = g.st.charAt(j2); if (c === "." || c === "p") { return j2; } }
      return -1;
    }
    function gSet(g, j, c) { g.st = g.st.slice(0, j) + c + g.st.slice(j + 1); }
    function gShake(inp) { if (!gcalm()) { gAni(inp, [{ transform: "none" }, { transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-4px)" }, { transform: "none" }], 340, 0, "linear"); } }
    function gRSend(k, val, inp, ms) {
      var q = S[k], g = gS(k), it = q.it[g.cur], was = g.cur;
      if (!gnorm(val)) {
        if (!ms.querySelector(".em")) { ms.insertBefore(gSay("em", "", GL.empty), ms.firstChild); gFit(); }
        inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", "gkk-" + k + " gdef-" + k + (document.getElementById("gim-" + k) ? " gim-" + k : "") + " " + ms.id);
        announce(GL.empty); gFocus(inp); return;
      }
      var right = grOk(it, val, q.ty === 1), say;
      if (!right) {
        g.u++; gShake(inp);
        if (g.u < q.tr) {
          save(); var m = gRTry(q, g); [].slice.call(ms.querySelectorAll(".tr,.ok,.ko,.ps,.em")).forEach(function (x) { ms.removeChild(x); });
          ms.insertBefore(m, ms.firstChild); gFit(); announce(m.textContent); inp.select(); gFocus(inp); return;
        }
        if (!g.an) { g.an = q.it.map(function () { return null; }); }
        g.an[was] = String(val).replace(/\s+/g, " ").trim().slice(0, 30); say = gf(GL.koM, { a: it.a }) + " " + gf(GL.yAns, { a: g.an[was] });
      } else { say = gf(GL.okM, { a: it.a }); }
      gSet(g, was, right ? "o" : "x"); g.lm = [was, right ? "o" : "x"];
      var end = gRStep(k), well = end && gWell(k); save();
      announce(say + " " + (end ? gREndSay(k) + gBar() : gRLt(q, g)));
      if (gcalm()) { gRepaint(k, end); return; }
      ms.textContent = ""; ms.appendChild(gRLast(q, g)); gSlide(ms.firstChild); gFit();
      var lis = qpanel.querySelectorAll(".glg li"), cnt = [gCount(g.st, "o"), gCount(g.st, "x"), gCount(g.st, ".p")], wd = [[GL.okN1, GL.okN], [GL.koN1, GL.koN], [GL.leftN1, GL.leftN]];
      [right ? 0 : 1, 2].forEach(function (j) { var b = lis[j].querySelector("b"); b.textContent = String(cnt[j]); b.parentNode.lastChild.textContent = wd[j][cnt[j] === 1 ? 0 : 1]; gBump(b, 250); });
      if (right) { var rg = qpanel.querySelector(".gring"), z = rg.querySelector(".gz.act"), d = z.offsetWidth * 1.4; gSpark(rg, z.offsetLeft + z.offsetWidth / 2, z.offsetTop + z.offsetHeight / 2, d, 6); }
      gWait(k, right ? 1000 : 1300, function () { gFx = end ? { t: "end", ok: well } : { t: "go", from: was }; gRepaint(k, end); });
    }
    function gRPass(k) {
      var q = S[k], g = gS(k), it = q.it[g.cur], was = g.cur; gSet(g, was, "p"); gRStep(k); g.lm = g.cur === was ? null : [was, "p"];
      gFx = g.cur === was ? null : { t: "go", from: was }; gRepaint(k);
      announce((g.cur === was ? "" : GL.psM + " " + gf(GL.psB, { l: it.l }) + " ") + gRLt(q, g));
    }
    function gRStep(k) {
      var g = gS(k), n = gRNext(g); g.u = 0; g.hs = 0;
      if (n < 0) { g.ph = 2; gFinish(k); return true; }
      if (g.st.charAt(n) === "p") { gSet(g, n, "."); }
      g.cur = n; g.ph = 0; return false;
    }
    function gREndSay(k) { var h = gHits(k), t = gTotal(k); return GL.endT + ". " + gf(h === 1 ? GL.endL1 : GL.endL, { h: h, t: t }); }
    function gRStop(k) {
      var g = gS(k), left = gCount(g.st, ".p");
      askDialog(GL.stopT, left === 1 ? GL.stopB1 : gf(GL.stopB, { n: left }), [{ label: GL.keep, main: true, focus: true, run: gBack }, { label: GL.stop, run: function () {
        if (!g.an) { g.an = S[k].it.map(function () { return null; }); }
        for (var j = 0; j < g.st.length; j++) { var c = g.st.charAt(j); if (c === "." || c === "p") { gSet(g, j, "x"); g.an[j] = 0; } }
        g.ph = 2; gFinish(k); gFx = { t: "end", ok: gWell(k) }; gRepaint(k, true); announce(gREndSay(k) + gBar());
      } }], gBack);
    }
    function gREnd(k, q, g, ring, hub, ok) {
      var N2 = q.it.length, miss = []; q.it.forEach(function (x, j) { if (g.st.charAt(j) !== "o") { miss.push(j); } });
      var b = gMid(String(ok)), n = b.firstChild; n.className = "gcount"; n.setAttribute("data-n", String(ok)); hub.appendChild(b); hub.appendChild(el("p", null, N2 === 1 ? GL.ofW1 : gf(GL.ofW, { t: N2 })));
      var t = el("h3", "gendt"), m = miss.length; t.tabIndex = -1; t.appendChild(el("span", "vh", gREndSay(k) + " ")); t.appendChild(el("b", null, gWell(k) ? GL.endG : GL.endN)); t.appendChild(document.createTextNode(" " + (!m ? GL.miss0 : m === 1 ? GL.miss1 : gf(GL.missN, { n: m }))));
      var acts = el("div", "qactions");
      var go = function (st) { return function () { gst[k] = st(); gIn[k] = 1; gRepaint(k); announce(gRLt(q, gS(k)) + gBar()); }; };
      if (m) { acts.appendChild(gBtn("grevw", m === 1 ? GL.revB1 : gf(GL.revB, { n: m }), go(function () { miss.forEach(function (j) { gSet(g, j, "."); if (g.an) { g.an[j] = null; } }); g.cur = miss[0]; g.ph = 0; g.u = 0; g.hs = 0; g.rv = 1; g.lm = null; return g; }))); }
      acts.appendChild(gBtn((m ? "ghost " : "") + "gre", GL.again, go(function () { var x = gNew(q); x.ph = 0; return x; })));
      var note = el("p", "gno", q.gr === 1 && gres[k] ? gf(GL.kept, { h: gres[k][0], t: gres[k][1] }) : q.gr === 1 ? GL.counts : GL.nog);
      if (g.sa && m) {
        var row = el("div", "grow"), tx = el("div", "gtx"), side = el("div", "gside"); tx.appendChild(t); t.style.marginBottom = "14px"; tx.appendChild(gRAns(k, q, g, miss)); tx.appendChild(acts); note.style.marginTop = "12px"; tx.appendChild(note);
        row.appendChild(tx); side.appendChild(ring); side.appendChild(gRList(q, g)); row.appendChild(side); ring.parentNode.className = "gside gendr"; qpanel.appendChild(row);
      } else { var e = el("div", "gend gendr"); [ring, t, acts, note, gRList(q, g)].forEach(function (x) { e.appendChild(x); }); qpanel.appendChild(e); }
      if (m) { acts.appendChild(gSeeA(k, g)); }
    }
    function gRAns(k, q, g, miss) {
      var d = el("div", "gans"), ul = el("ul", "glist"); d.id = "gans-" + k; d.appendChild(el("p", "gh4", GL.toRev));
      miss.forEach(function (j) { var x = q.it[j], an = g.an && g.an[j], li = el("li"); li.appendChild(el("b", null, x.l + " · " + gWord(x.a) + ".")); if (an === 0) { li.appendChild(el("span", null, " " + GL.noAns + ".")); } else if (typeof an === "string") { li.appendChild(el("span", null, " " + gf(GL.yAns, { a: an }))); } ul.appendChild(li); });
      d.appendChild(ul); return d;
    }
    function gSeeA(k, g) {
      var b = gBtn("ghost gsee", g.sa ? GL.hideA : GL.seeA, function () { g.sa = g.sa ? 0 : 1; renderGame(k); if (g.sa) { gTop(qpanel.querySelector(".gans")); } else { gFocus(qpanel.querySelector(".gsee")); } });
      b.setAttribute("aria-expanded", g.sa ? "true" : "false"); if (g.sa) { b.setAttribute("aria-controls", "gans-" + k); } return b;
    }
    function gTop(d) {
      d.tabIndex = -1; d.setAttribute("role", "group"); d.setAttribute("aria-label", S[idx].g === "r" ? GL.toRev : GL.seeA); try { d.focus({ preventScroll: true }); } catch (e) { d.focus(); }
      var sc = getComputedStyle(stage).overflowY === "visible" ? document.scrollingElement : stage, vt = sc === stage ? stage.getBoundingClientRect().top : Math.max(0, $("bar").getBoundingClientRect().bottom), vh = sc === stage ? stage.clientHeight : window.innerHeight - vt, r = d.getBoundingClientRect();
      if (r.top < vt + 8 || r.bottom > vt + vh) { sc.scrollTop += r.top - vt - 16; }
    }
    function gRepaint(k, end) { var f = gInside(); save(); renderGame(k); if (f) { gFocus(qpanel.querySelector(end ? ".gendt" : ".ginp") || qpanel.querySelector(".gendt")); } }
    function gSee() {
      if (qpanel.classList.contains("gw")) { return; }
      var sc = getComputedStyle(stage).overflowY === "visible" ? document.scrollingElement : stage, R = function (n) { return n.getBoundingClientRect(); }, vt = sc === stage ? R(stage).top : 0, vh = sc === stage ? stage.clientHeight : window.innerHeight;
      var all = [].slice.call(qpanel.querySelectorAll(".gfo>.qactions,.gtx>.qactions,.gms,.gend>.qactions"/*LZS{*/ + ",.dzs,.dzl"/*}LZS*/)).filter(function (n) { return n.offsetHeight; }); if (!all.length) { return; }
      var bot = Math.max.apply(null, all.map(function (n) { return R(n).bottom; })), tops = [qpanel].concat([].slice.call(qpanel.querySelectorAll(".gimg,.gkk"/*LZS{*/ + ",.dzk"/*}LZS*/))).map(function (n) { return R(n).top; }), t = tops.filter(function (y) { return bot - y <= vh - 16; })[0];
      var d = (t == null ? tops[tops.length - 1] : t) - vt - 8, falta = d - (sc.scrollHeight - sc.clientHeight - sc.scrollTop);
      if (d > 0 && falta > 0 && !document.body.classList.contains("a11y")) { qpanel.style.setProperty("--gpb", Math.ceil(falta + (parseFloat(qpanel.style.getPropertyValue("--gpb")) || 0)) + "px"); }
      sc.scrollTop += d;
    }

    function gCState(g, L, n) {
      var c = g.res.charAt(n); return c === "o" ? "ok" : c === "x" ? "ko" : "pe";
    }
    function gCCur(q, g) {
      if (g.ph === 0 || g.ph === 3) { return -1; }
      if (g.ph === 2) { return g.lv + 1 >= q.lv.length || (q.of === "e" && g.res.charAt(g.lv) === "x") ? -1 : g.lv + 1; }
      return g.lv;
    }
    function gConc(k, q, h) {
      var g = gS(k), row = el("div", "grow" + (g.ph === 0 ? " gi0" : "")), tx = el("div", "gtx");
      if (g.ph === 0) { gCIntro(k, q, g, tx, h); } else if (g.ph === 3) { gCEnd(k, q, g, tx); } else { gCPlay(k, q, g, tx); }
      row.appendChild(tx); row.appendChild(gPath(q, g)); qpanel.appendChild(row);
    }
    function gPath(q, g) {
      var L = q.lv.length, P = gPts(L), SF = q.sf || [], cur = gCCur(q, g), side = el("div", "gside"), box = el("div", "gpath"), mb = el("div", "gmb"), j;
      var ln = el("i", "gln"), fl = el("i", "gfil"), top = cur >= 0 ? cur : gCount(g.res, "ox") - 1; ln.setAttribute("aria-hidden", "true"); fl.setAttribute("aria-hidden", "true");
      fl.style.transform = "scaleY(" + (Math.max(0, top) / (L - 1)).toFixed(4) + ")"; fl._f = Math.max(0, top) / (L - 1); box.appendChild(ln); box.appendChild(fl);
      var ol = el("ol", "gsteps"); ol.setAttribute("aria-label", GL.ladder); ol.setAttribute("reversed", ""); if (L === 15) { box.style.setProperty("--gpw", "6.4em"); }
      for (j = L - 1; j >= 0; j--) {
        var n = j + 1, safe = SF.indexOf(n) >= 0, stt = j === cur ? "pe" : gCState(g, L, j), li = el("li", "gst" + (j === cur ? " cur" : "") + (safe || n === L ? " sg" : "")), nc = el("span", "gnc"), a = el("span", "gn " + stt), pt = el("span", "gp", gnum(P[j]));
        var sr = [GL.lvl + " " + n, gnum(P[j]) + " " + GL.pts]; if (safe) { sr.push(GL.safeS); } if (n === L) { sr.push(GL.topS); } if (j === cur) { sr.push(GL.rungHere); } else if (stt === "ok") { sr.push(GL.rungDone); } else if (stt === "ko") { sr.push(GL.rungKo); }
        li.appendChild(el("span", "vh", sr.join(", ")));
        a.appendChild(gMid(String(n))); nc.appendChild(a); nc.setAttribute("aria-hidden", "true"); li.appendChild(nc); pt.setAttribute("aria-hidden", "true"); li.appendChild(pt);
        var ex = safe ? (g.ph === 2 && j === g.lv && g.res.charAt(j) === "o" ? "*" : GL.safe) : n === L ? GL.top : "";
        var xw = el("span", "gexw"); xw.setAttribute("aria-hidden", "true"); li.appendChild(xw); if (ex) { xw.appendChild(el("span", ex === "*" ? "gsec" : "gex", ex === "*" ? gf(GL.secd, { p: gnum(P[j]) }) : ex)); }
        ol.appendChild(li);
      }
      box.appendChild(ol);
      if (cur >= 0) { var m = el("span", "gcur"); m.setAttribute("aria-hidden", "true"); m.appendChild(gMid(String(cur + 1))); m.style.top = "calc(var(--gst,48px) * " + (L - 1 - cur) + ")"; box.appendChild(m); }
      mb.setAttribute("aria-hidden", "true"); for (j = 0; j < L; j++) { var c = el("span", "gn " + (j === cur ? "act" : gCState(g, L, j))); c.appendChild(gMid(String(j + 1))); mb.appendChild(c); }
      side.appendChild(mb);
      if (g.ph === 1) { var sk = el("p", "gstk"), p1 = GL.stake.split("{p}"); sk.appendChild(document.createTextNode(p1[0])); sk.appendChild(el("b", "gstp", gnum(P[g.lv]))); sk.appendChild(document.createTextNode(p1[1] || "")); if (SF.length && g.sec) { var p2 = GL.sure.split("{s}"); sk.appendChild(document.createTextNode(" · " + p2[0])); sk.appendChild(el("b", null, gnum(g.sec))); sk.appendChild(document.createTextNode(p2[1] || "")); } side.appendChild(sk); }
      side.appendChild(box); return side;
    }
    function gCIntro(k, q, g, tx, h) {
      h.className = "gti"; h.textContent = q.title || h.textContent; tx.appendChild(h);
      var t = [gf(GL.introN, { n: q.lv.length })], SF = q.sf || [];
      if (SF.length) { t.push(gf(SF.length === 1 ? GL.safe1 : GL.safeN, { a: gjoin(SF.map(String)) })); }
      var nl = (q.l5 ? 1 : 0) + (q.lc && q.lv.some(function (x) { return !!x.c; }) ? 1 : 0) + (q.la ? 1 : 0);    if (nl) { t.push(nl === 1 ? GL.ll1 : gf(GL.llN, { n: nl })); }
      tx.appendChild(el("p", "gin", t.join(" ")));
      tx.appendChild(el("p", "gno", GL.noTime + " " + (q.of === "e" ? GL.onE : GL.onC) + " " + (q.gr === 1 ? GL.counts : GL.nog)));
      var ac = el("div", "qactions"); ac.appendChild(gBtn("gstart", GL.start, function () { g.ph = 1; gCRepaint(k, ".gdef"); announce(gCLt(q, g) + gBar()); })); tx.appendChild(ac);
    }
    function gCLt(q, g) { return gf(GL.lvlSr, { n: g.lv + 1, t: q.lv.length, p: gnum(gPts(q.lv.length)[g.lv]) }); }
    function gCPlay(k, q, g, tx) {
      var L = q.lv.length, P = gPts(L), it = q.lv[g.lv], fbm = g.ph === 2, gave = g.res.charAt(g.lv), AL = "ABCD", aud = !fbm && (g.sh & 4) ? gVotes(k, g, it) : null;
      if (it.img) { tx.classList.add("gpi"); var fg = el("div", "gimg"); fg.appendChild(gPic(it.img)); tx.appendChild(fg); }
      var kk = el("p", "gkk"), t0 = GL.lvlN.split("{n}"); kk.appendChild(document.createTextNode(t0[0])); kk.appendChild(el("b", null, String(g.lv + 1))); kk.appendChild(document.createTextNode(gf(t0[1], { t: L }))); tx.appendChild(kk);
      var h3 = el("h3", "gdef", it.q); h3.tabIndex = -1; h3.id = "gq-" + k; tx.appendChild(h3); if (gSrImg(tx, it.img, "gim-" + k)) { h3.setAttribute("aria-describedby", "gim-" + k); }
      var rg = el("div", "gopts"), bts = []; rg.setAttribute("role", "radiogroup"); rg.setAttribute("aria-labelledby", h3.id);
      it.o.forEach(function (t, j) {
        var off = !!(g.rm & (1 << j)), o = el("div", "gopt"), b = el("b", "gol", AL.charAt(j)); b.setAttribute("aria-hidden", "true");
        o.setAttribute("role", "radio"); o.setAttribute("aria-checked", g.sel === j ? "true" : "false"); o.appendChild(b); o.appendChild(el("span", "got", t));
        var tag = fbm ? (j === it.k ? GL.right : j === g.sel ? GL.yours : "") : aud && !off ? aud[j] + pcS : ""; if (tag) { o.appendChild(el("span", "gotag", tag)); }
        o.setAttribute("aria-label", AL.charAt(j) + ". " + t + (tag ? ". " + tag : ""));
        if (off) { o.classList.add("off"); o.setAttribute("aria-disabled", "true"); o.setAttribute("aria-hidden", "true"); }
        if (g.sel === j && !fbm) { o.classList.add("sel"); }
        if (fbm) { o.setAttribute("aria-disabled", "true"); if (j === it.k) { o.classList.add("ok"); } else if (j === g.sel) { o.classList.add("ko"); } }
        o.tabIndex = -1; bts.push(o); rg.appendChild(o);
      });
      var live = bts.filter(function (x, j) { return !(g.rm & (1 << j)); }), tabAt = g.sel >= 0 && !(g.rm & (1 << g.sel)) ? bts[g.sel] : live[0];
      if (!fbm && tabAt) { tabAt.tabIndex = 0; }
      function choose(j) {
        if (g.rm & (1 << j)) { return; }
        g.sel = j; save(); bts.forEach(function (x, i2) { var on = i2 === j; x.classList.toggle("sel", on); x.setAttribute("aria-checked", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; });
        var em = ms.querySelector(".em"); if (em) { ms.removeChild(em); } gFit(); gFocus(bts[j]);
      }
      if (!fbm) {
        bts.forEach(function (x, j) {
          x.addEventListener("click", function () { choose(j); });
          x.addEventListener("keydown", function (ev) {
            var dir = ev.key === "ArrowDown" || ev.key === "ArrowRight" ? 1 : ev.key === "ArrowUp" || ev.key === "ArrowLeft" ? -1 : 0;
            if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); choose(j); return; }
            if (!dir) { return; }
            ev.preventDefault(); var i2 = j; for (var t2 = 0; t2 < 4; t2++) { i2 = (i2 + dir + 4) % 4; if (!(g.rm & (1 << i2))) { break; } }
            choose(i2);
          });
        });
      }
      tx.appendChild(rg);
      var rw = el("div", "qactions"), ms = el("div", "gms"); ms.id = "gcm-" + k; tx.appendChild(rw); tx.appendChild(ms);
      if (fbm) {
        var right = gave === "o", lvN = g.lv + 1, SF = q.sf || [], last = lvN === L, endNow = last || (!right && q.of === "e");
        var m1 = right ? (last ? GL.okLast : SF.indexOf(lvN) >= 0 ? gf(GL.okSafe, { n: lvN, p: gnum(P[g.lv]) }) : gf(GL.okUp, { n: lvN + 1 })) : gf(GL.ckoM, { l: AL.charAt(it.k), t: it.o[it.k] });
        var m2 = right ? "" : endNow ? gf(GL.koEnd, { p: gnum(g.sec) }) : gf(GL.koBack, { p: gnum(g.sec), n: lvN + 1 }), p = gSay(right ? "ok" : "ko", m1, m2 + (it.e ? (m2 ? " " : "") + it.e : ""));
        if (!right && typeof it.rv === "number" && gSecK(it.rv) >= 0) { p.appendChild(document.createTextNode(" ")); p.appendChild(gLink(it)); }
        ms.appendChild(p);
        rw.appendChild(gBtn("gnx", endNow ? GL.seeRes : GL.nextQ, function () {
          if (endNow) { gCFinish(k); gCRepaint(k, ".gendt"); announce(gCEndSay(q, g) + gBar()); return; }
          g.lv++; g.sel = -1; g.rm = 0; g.sh = 0; g.ph = 1; gFx = { t: "q" }; gCRepaint(k, ".gdef"); announce(gCLt(q, g));
        }));
        return;
      }
      rw.appendChild(gBtn("gresp", GL.resp, function () { gCAnswer(k); }));
      if (q.l5) { rw.appendChild(gLL(GL.l50, g.used & 1, function () { gC50(k); })); }
      if (q.lc && it.c) { rw.appendChild(gLL(GL.call, g.used & 2, function () { g.used |= 2; g.sh |= 2; gCRepaint(k, ".gcall"); announce(gColon(GL.call, it.c)); })); }
      if (q.la) { rw.appendChild(gLL(GL.aud, g.used & 4, function () { g.used |= 4; g.sh |= 4; gCRepaint(k, ".gaud"); announce(qpanel.querySelector(".gaud").textContent); })); }
      if (g.rm) { var a2 = [0, 1, 2, 3].filter(function (j) { return !(g.rm & (1 << j)); }); ms.appendChild(gSay("hf", "", gf(GL.l50M, { a: AL.charAt(a2[0]), b: AL.charAt(a2[1]) }))); }
      if (g.sh & 2 && it.c) { var cb = gSay("gcall", gColon(GL.call, "").trim(), it.c); cb.tabIndex = -1; ms.appendChild(cb); }
      if (aud) { var au = gSay("gaud", "", GL.audT); au.tabIndex = -1; au.appendChild(el("span", "vh", " " + aud.map(function (v, j) { return g.rm & (1 << j) ? "" : AL.charAt(j) + (C.lang === "en" ? ": " : " ") + v + pcS; }).filter(Boolean).join(", ") + ".")); ms.appendChild(au); }
    }
    function gLink(x) { var b = el("button", "glink", gf(GL.revTo, { s: x.rvn || "" })); b.type = "button"; b.addEventListener("click", function () { gToSec(x.rv); }); return b; }
    function gLL(t, used, on) { var b = gBtn("ghost gll", t, on); if (used) { b.disabled = true; b.appendChild(el("span", "vh", ", " + GL.used)); } return b; }
    function gVotes(k, g, it) {
      var seed = (k + 1) * 7919 + g.lv * 104729, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      var live = [0, 1, 2, 3].filter(function (j) { return !(g.rm & (1 << j)); }), v = [0, 0, 0, 0];
      var base = [64, 50, 38][it.d] + Math.floor(rnd() * 12); v[it.k] = live.length === 2 ? base + 15 : base;
      var rest = 100 - v[it.k], others = live.filter(function (j) { return j !== it.k; }), wts = others.map(function () { return 0.4 + rnd(); }), sw = wts.reduce(function (a, b) { return a + b; }, 0);
      others.forEach(function (j, n) { v[j] = n === others.length - 1 ? rest - others.slice(0, -1).reduce(function (a, o) { return a + v[o]; }, 0) : Math.round(rest * wts[n] / sw); });
      return v;
    }
    function gC50(k) {
      var q = S[k], g = gS(k), it = q.lv[g.lv], wrong = [0, 1, 2, 3].filter(function (j) { return j !== it.k; });
      var seed = (k + 3) * 31 + g.lv * 17, keep = wrong[seed % 3];
      g.used |= 1; g.rm = 0; wrong.forEach(function (j) { if (j !== keep) { g.rm |= 1 << j; } });
      if (g.sel >= 0 && (g.rm & (1 << g.sel))) { g.sel = -1; }
      var left = [0, 1, 2, 3].filter(function (j) { return !(g.rm & (1 << j)); }).map(function (j) { return "ABCD".charAt(j); });
      gFx = { t: "half" }; gCRepaint(k, ".gopt[tabindex='0']"); announce(gColon(GL.l50, gf(GL.l50M, { a: left[0], b: left[1] })));
    }
    function gCAnswer(k) {
      var q = S[k], g = gS(k), it = q.lv[g.lv], P = gPts(q.lv.length);
      if (g.sel < 0) { var mm = document.getElementById("gcm-" + k); if (mm && !mm.querySelector(".em")) { mm.insertBefore(gSay("em", "", GL.pick), mm.firstChild); gFit(); } announce(GL.pick); gFocus(qpanel.querySelector(".gopt[tabindex='0']")); return; }
      var right = g.sel === it.k, f0 = qpanel.querySelector(".gfil"), from = { f: f0 ? f0._f : null, n: g.lv };
      g.res = g.res.slice(0, g.lv) + (right ? "o" : "x") + g.res.slice(g.lv + 1); g.ln = g.lv + 1;
      if (right) { g.pts = P[g.lv]; if ((q.sf || []).indexOf(g.lv + 1) >= 0) { g.sec = P[g.lv]; } } else { g.pts = g.sec; }
      g.ph = 2; save();
      var done = function () { gFx = { t: "up", f: from.f, n: from.n }; gCRepaint(k, ".gnx"); };
      if (gcalm()) { done(); announce(gCSay()); return; }
      var tmp = el("div"); gCPlay(k, q, g, tmp); announce(tmp.querySelector(".gmsg").textContent);
      var o = qpanel.querySelector(".gopt.sel"), ov = []; if (o) { var c = el("span", "gbl"); c.appendChild(o.querySelector(".gol").cloneNode(true)); c.appendChild(el("span", "got", it.o[g.sel])); ov.push([o, c]); }
      [].forEach.call(qpanel.querySelectorAll(".gst.cur .gp,.gstp"), function (x) { ov.push([x, el("span", "gbl", gnum(P[g.lv]))]); });
      ov.forEach(function (x) { x[1].setAttribute("aria-hidden", "true"); x[0].appendChild(x[1]); gAni(x[1], [{ opacity: 0.08 }, { opacity: 1, offset: 0.45 }, { opacity: 1, offset: 0.6 }, { opacity: 0.08 }], 500, 0, "ease-in-out", 3); });
      gWait(k, 1500, done);
    }
    function gCSay() { var t = qpanel.querySelector(".gmsg"); return t ? t.textContent : ""; }
    function gCFinish(k) { var g = gS(k); g.ph = 3; gFinish(k); gFx = { t: "end", ok: gWell(k) }; }
    function gCStop(k) {
      var q = S[k], g = gS(k), L = q.lv.length, quit = q.pq === 1 && q.gr !== 1 && g.pts > 0, left = gCount(g.res, ".");
      if (g.ph === 2 && (!left || (q.of === "e" && g.res.charAt(g.lv) === "x"))) { gCFinish(k); gCRepaint(k, ".gendt"); announce(gCEndSay(q, g) + gBar()); return; }
      var end = function () { if (quit) { g.pl = 1; if (g.ph === 2) { g.lv = Math.min(L - 1, g.lv + 1); } } else { g.pts = g.sec; } g.sel = -1; gCFinish(k); gCRepaint(k, ".gendt"); announce(gCEndSay(q, g) + gBar()); };
      if (quit) { askDialog(gf(GL.quitT, { p: gnum(g.pts) }), GL.quitBd + (g.pts > g.sec ? " " + gf(GL.quitBk, { s: gnum(g.sec) }) : ""), [{ label: GL.keep, main: true, focus: true, run: gBack }, { label: GL.quitGo, run: end }], gBack); return; }
      askDialog(GL.stopTC, gf(left === 1 ? GL.stopQ1 : GL.stopQ, { n: left, p: gnum(g.sec) }), [{ label: GL.keep, main: true, focus: true, run: gBack }, { label: GL.stop, run: end }], gBack);
    }
    function gCHead(q, g) { return gf(g.pl ? GL.planted : GL.reached, { n: g.pl ? g.lv + 1 : Math.max(1, g.ln) }); }
    function gCLine(q, g) { var L = q.lv.length, ok = gCount(g.res, "o"); return gf(ok === 1 ? GL.line1 : GL.line, { h: ok, t: L, p: Math.floor(ok * 100 / L + 1e-9) }); }
    function gCEndSay(q, g) { return gCHead(q, g) + ". " + gf(GL.take, { p: gnum(g.pts) }) + ". " + gCLine(q, g); }
    function gCEnd(k, q, g, tx) {
      var L = q.lv.length;
      tx.appendChild(el("p", "gkk", gCHead(q, g)));
      var h0 = el("h3", "gendt"), h3 = el("span"), t = GL.take.split("{p}"), v = el("span", null), n = el("span", "gcount", gnum(g.pts)); h0.tabIndex = -1; h0.appendChild(el("span", "vh", gf(GL.take, { p: gnum(g.pts) }))); h3.setAttribute("aria-hidden", "true"); h0.appendChild(h3); h3.appendChild(document.createTextNode(t[0])); n.setAttribute("data-n", String(g.pts)); n.setAttribute("data-f", "1"); v.style.display = "inline-block"; v.appendChild(n); h3.appendChild(v); h3.appendChild(document.createTextNode(t[1] || "")); tx.appendChild(h0);
      var us = [[1, GL.l50], [2, GL.call], [4, GL.aud]].filter(function (x) { return g.used & x[0]; }).map(function (x) { return x[1]; });
      tx.appendChild(el("p", "gin", gCLine(q, g) + (us.length ? " " + gf(GL.usedL, { x: gjoin(us) }) : "")));
      if (g.sa && g.ln > 0) { tx.appendChild(gCAns(k, q, g)); }
      tx.appendChild(el("p", "gno", q.gr === 1 && gres[k] ? gf(GL.kept, { h: gres[k][0], t: gres[k][1] }) : q.gr === 1 ? GL.counts : GL.nog));
      var acts = el("div", "qactions"); acts.appendChild(gBtn("gre", GL.again, function () { gst[k] = gNew(q); gst[k].ph = 1; gCRepaint(k, ".gdef"); announce(gCLt(q, gst[k]) + gBar()); }));
      if (g.ln > 0) { acts.appendChild(gSeeA(k, g)); } tx.appendChild(acts);
    }
    function gCAns(k, q, g) {
      var d = el("div", "gans"), ol = el("ol", "glist"); d.id = "gans-" + k; d.style.marginBottom = "14px";
      q.lv.forEach(function (x, j) { var c = g.res.charAt(j); if (c === ".") { return; } var li = el("li"); li.appendChild(el("b", null, (j + 1) + ". " + x.q)); li.appendChild(el("span", null, " " + gColon(GL.right, "ABCD".charAt(x.k) + ". " + x.o[x.k]) + " · " + (c === "o" ? GL.gotIt : GL.notIt))); if (c === "x" && typeof x.rv === "number" && gSecK(x.rv) >= 0) { li.appendChild(document.createTextNode(" ")); li.appendChild(gLink(x)); } ol.appendChild(li); });
      d.appendChild(ol); return d;
    }
    function gSecK(sc) { for (var j = 0; j < N; j++) { if (S[j].sc === sc && S[j].type !== "game" && branchOk(j)) { return j; } } return -1; }
    function gToSec(sc) { var j = gSecK(sc); if (j >= 0) { show(j); } }
    function gCRepaint(k, sel) { var f = gInside(); save(); renderGame(k); if (f) { gFocus((sel ? qpanel.querySelector(sel) : null) || qpanel.querySelector("h3")); } }
/*LZS{*/
    var DZ = C.lang === "en" ? {
      t0: "True", t1: "False", inT: "{n} cards. Decide whether each statement is true or false", inT1: "1 card. Decide whether the statement is true or false", inS: "{n} cards. Decide which side each one goes to, “{a}” or “{b}”", inS1: "1 card. Decide which side it goes to, “{a}” or “{b}”", how: ": press one of the two buttons, use the left and right arrow keys or swipe the card.",
      cN: "cards", c1: "card", ofC: "of {t} cards", ofC1: "of 1 card", q: "“{s}”", okS: "Correct: {s}.", koS: "It was {s}.", okC: "Correct", drop: "Let go of the card to answer.", ans: "Answers", okN: "correct", okN1: "correct", koN: "wrong", koN1: "wrong", now: "current", revB: "Review the {n} you missed", revB1: "Review the one you missed", miss0: "You got them all right.",
      card: "Card {n} of {t}", role: "card", key: "{s} ({k} key)", ok: "Correct: {s}.", ko: "No. It was {s}.", score: "{h} correct. {n} to go.", you: "Your answer: {s}.",
      end: "You have finished. {h} correct out of {t}.", end1: "You have finished. 1 correct out of {t}.",
      stopT: "Finish now?", stopB: "{n} cards are still unanswered and will count as not correct.", stopB1: "1 card is still unanswered and will count as not correct.",
      ask: "Choose {a} or {b}.", done: "{a} of {t} answered"
    } : {
      t0: "Verdadero", t1: "Falso", inT: "{n} tarjetas. Decide si cada frase es verdadera o falsa", inT1: "1 tarjeta. Decide si la frase es verdadera o falsa", inS: "{n} tarjetas. Decide a qué lado va cada una, «{a}» o «{b}»", inS1: "1 tarjeta. Decide a qué lado va, «{a}» o «{b}»", how: ": pulsa uno de los dos botones, usa las flechas izquierda y derecha o desliza la tarjeta.",
      cN: "tarjetas", c1: "tarjeta", ofC: "de {t} tarjetas", ofC1: "de 1 tarjeta", q: "«{s}»", okS: "Correcto: {s}.", koS: "Era {s}.", okC: "Correcta", drop: "Suelta la tarjeta para responder.", ans: "Respuestas", okN: "acertadas", okN1: "acertada", koN: "falladas", koN1: "fallada", now: "actual", revB: "Repasar las {n}", revB1: "Repasar la fallada", miss0: "Las has acertado todas.",
      card: "Tarjeta {n} de {t}", role: "tarjeta", key: "{s} (tecla {k})", ok: "Correcto: {s}.", ko: "No. Era {s}.", score: "Aciertos: {h}. Quedan: {n}.", you: "",
      end: "Has terminado. {h} aciertos de {t}.", end1: "Has terminado. 1 acierto de {t}.",
      stopT: "¿Terminar ahora?", stopB: "Quedan {n} tarjetas sin responder y contarán como no acertadas.", stopB1: "Queda 1 tarjeta sin responder y contará como no acertada.",
      ask: "Elige {a} o {b}.", done: "{a} de {t} respondidas"
    };/*LZT{*/
    if (TX) { txIn(DZ, TX.DZ); }/*}LZT*/
    function dzOrd(q) {
      var a = q.it.map(function (x, j) { return j; });
      if (q.sh === 1) { for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } }
      return a;
    }
    function dzNew(q) { var s = ""; for (var j = 0; j < q.it.length; j++) { s += "."; } return { st: s, an: s, ord: dzOrd(q), cur: 0, ph: 0, pn: q.it.length }; }
    function dzUnpack(k, q, a) {
      var N2 = q.it.length, ord = typeof a[1] === "string" && a[1] ? a[1].split(",").map(Number) : [];
      var okOrd = ord.length === N2 && ord.every(function (x, j) { return gInt(x, 0, N2 - 1) && ord.indexOf(x) === j; });
      if (typeof a[0] !== "string" || a[0].length !== N2 || !/^[.ox]*$/.test(a[0]) || typeof a[5] !== "string" || a[5].length !== N2 || !/^[.01]*$/.test(a[5]) || !okOrd || !gInt(a[2], 0, N2 - 1) || !gInt(a[3], 0, 3) || !gInt(a[4], 1, N2)) { return; }
      gst[k] = { st: a[0], ord: ord, cur: a[2], ph: a[3], pn: a[4], an: a[5] };
    }
    function dzNext(g, from) {
      for (var p = from + 1; p < g.ord.length; p++) { if (g.st.charAt(g.ord[p]) === ".") { return p; } }
      for (var p2 = 0; p2 < g.ord.length; p2++) { if (g.st.charAt(g.ord[p2]) === ".") { return p2; } }
      return -1;
    }
    function dzList0() { return document.body.classList.contains("a11y"); }
    function dzArw(j) { return pathIcon(j ? ["M5 12h14", "M13 6l6 6-6 6"] : ["M19 12H5", "M11 6l-6 6 6 6"]); }
    function dzTf(q) { return q.sn[0] === DZ.t0 && q.sn[1] === DZ.t1; }
    function dzNm(q, j) { return dzTf(q) ? q.sn[j].toLowerCase() : gf(DZ.q, { s: q.sn[j] }); }
    function dzSr(q, j) { return DZ.you ? dzNm(q, j) : q.sn[j]; }
    function dzWas(q, j, ok) { return gf(ok ? DZ.okS : DZ.koS, { s: dzNm(q, q.it[j].s) }); }
    function dzLeg(q, g) {
      var lg = el("ul", "glg");
      [["ok", gCount(g.st, "o"), DZ.okN1, DZ.okN], ["ko", gCount(g.st, "x"), DZ.koN1, DZ.koN], ["pe", gCount(g.st, "."), GL.leftN1, GL.leftN]].forEach(function (c) {
        var li = el("li"), dt = el("i", "gdot " + c[0]), sp = el("span"); dt.setAttribute("aria-hidden", "true"); li.appendChild(dt); sp.appendChild(el("b", null, String(c[1]))); sp.appendChild(document.createTextNode(" ")); sp.appendChild(el("span", null, c[1] === 1 ? c[2] : c[3])); li.appendChild(sp); lg.appendChild(li);
      });
      return lg;
    }
    function dzBalls(q, g, play) {
      var w = el("div", "dzbs"), b = el("div", "dzb"), N2 = q.it.length; w.style.width = "100%"; b.setAttribute("aria-hidden", "true");
      g.ord.forEach(function (j, p) { var s = g.st.charAt(j), n = el("span", "gn " + (play && p === g.cur && s === "." ? "act" : s === "o" ? "ok" : s === "x" ? "ko" : "pe")), t = el("b", null, String(p + 1)); t.style.fontWeight = "inherit"; n.appendChild(t); b.appendChild(n); });
      w.appendChild(b);
      var r = el("div", "dzbar"); r.setAttribute("aria-hidden", "true"); r.hidden = true; r.style.margin = "0 auto";
      ["o", "x"].forEach(function (c) { var i = el("i", c === "o" ? "ok" : "ko"); i.style.width = (gCount(g.st, c) * 100 / N2) + "%"; r.appendChild(i); });
      w.appendChild(r);
      var sl = el("ul", "vh"); sl.setAttribute("aria-label", DZ.ans);
      g.ord.forEach(function (j, p) { var c = g.st.charAt(j); sl.appendChild(el("li", null, gColon(gf(DZ.card, { n: p + 1, t: N2 }), play && p === g.cur && c === "." ? DZ.now : c === "o" ? DZ.okN1 : c === "x" ? DZ.koN1 : GL.leftN1))); });
      w.appendChild(sl); return w;
    }
    function dzBallFit() {
      var b = qpanel.querySelector(".dzb"); if (!b) { return; }
      var n = b.children.length, r = b.parentNode.querySelector(".dzbar"), W = b.parentNode.clientWidth, w = qpanel.classList.contains("gw"), u = parseFloat(qpanel.style.getPropertyValue("--gu")) || 1;
      var d = [[(w ? 34 * u : 28), (w ? 12 * u : 9)], [26, 5]].filter(function (x) { return n * x[0] + (n - 1) * x[1] + 10 <= W; })[0];
      b.style.display = d ? "" : "none"; r.hidden = !!d; r.style.display = d ? "none" : "";
      if (d) { b.style.setProperty("--gd", d[0].toFixed(1) + "px"); b.style.setProperty("--dzg", d[1].toFixed(1) + "px"); }
    }
    function dzFit(p, wide, u, cs, big) {
      var st = qpanel.style, set = function (n, v) { st.setProperty(n, v); }, card = p.querySelector(".dzc.dzm"), dk = p.querySelector(".dzk"), ln = p.querySelector(".dzl"), q = S[idx], g = gS(idx); if (!dk) { return; }
      ["--dzf", "--dzi"].forEach(function (n) { st.removeProperty(n); });
      var rw = p.querySelector(".dzr"), cut = function () { return [].some.call(rw.querySelectorAll(".dzsb span"), function (x) { return x.scrollWidth > x.clientWidth + 1 || x.parentNode.scrollWidth > x.parentNode.clientWidth + 1; }); };
      rw.classList.remove("sm", "col"); if (cut()) { rw.classList.add("sm"); if (!wide && cut()) { rw.classList.remove("sm"); rw.classList.add("col"); } }
      var fs = parseFloat(getComputedStyle(ln).fontSize), most = q.it.reduce(function (m, x, j) { return Math.max(m, x.t.length + Math.max(dzWas(q, j, 1).length, dzWas(q, j, 0).length) + 3); }, 0);
      set("--dzl", (most * fs * 0.56 > ln.clientWidth ? 2.9 : 1.45) + "em");
      var sp = getComputedStyle(stage), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), W = p.clientWidth, ah = viewH() - parseFloat(sp.paddingTop) - parseFloat(sp.paddingBottom), extra = 0;
      [].forEach.call(qpanel.children, function (c) { if (c !== p && !c.classList.contains("vh") && getComputedStyle(c).position !== "absolute") { extra += c.offsetHeight + parseFloat(getComputedStyle(c).marginTop || 0); } });
      var H = (big && wide ? parseFloat(st.minHeight) : wide ? Math.max(420, Math.min(ah, qpanel.clientWidth * 9 / 16)) : ah - 3) - pad - extra, max = wide ? 374 * u : 372, min = wide ? 200 : 150;
      set("--dzw", Math.floor(wide ? Math.min(420 * u, W * 0.46) : Math.min(330, W)) + "px"); set("--dzh", "0px");
      var im = card && card.querySelector(".dzim"); if (im) { im.style.display = "none"; }
      var qh = card && card.querySelector(".dzq"); if (qh) { qh.style.display = "none"; }
      var rest = p.offsetHeight - (card ? card.offsetHeight : 0); if (im) { im.style.display = ""; } if (qh) { qh.style.display = ""; }
      var h = Math.floor(H - rest < min ? (wide ? min : 240) : Math.min(max, H - rest));
      set("--dzh", h + "px"); if (!card) { return; }
      var f = 1, iz = 0.56, base = wide ? (im ? 25 * u : 29 * u) : im ? 25 : 26, cabe = function () { return !qh || qh.scrollWidth <= qh.clientWidth + 1; }, fits = function () { return card.offsetHeight <= h + 1 && cabe(); };
      if (qh) { qh.classList.remove("brk"); }
      while (!fits() && f > 0.86) { f -= 0.04; set("--dzf", f.toFixed(2)); }
      while (im && !fits() && iz > 0.3) { iz -= 0.04; set("--dzi", iz.toFixed(2)); }
      while (!fits() && base * f > 16) { f -= 0.04; set("--dzf", f.toFixed(2)); }
      if (!cabe()) { qh.classList.add("brk"); }
    }
    function dzSideB(k, q, j) {
      var w = el("div", "dzs " + (j ? "r" : "l")), b = gBtn("ghost dzsb", "", function () { dzAnswer(k, j, 0); }), n = el("span", null, q.sn[j]);
      if (j) { b.appendChild(n); b.appendChild(dzArw(1)); } else { b.appendChild(dzArw(0)); b.appendChild(n); }
      b.setAttribute("aria-keyshortcuts", j ? "ArrowRight" : "ArrowLeft"); b.title = gf(DZ.key, { s: q.sn[j], k: j ? "→" : "←" }); w.appendChild(b); return w;
    }
    function dzDeck(c, n) { var d = el("div", "dzk"); for (var i = Math.min(3, n); i > 0; i--) { var x = el("i", i > 1 ? "d" + i : null); x.setAttribute("aria-hidden", "true"); d.appendChild(x); } d.appendChild(c); return d; }
    function dzNum(n, t) { var p = el("p", "dzn"), a = DZ.card.split("{n}"); p.appendChild(document.createTextNode(a[0])); p.appendChild(el("b", null, String(n))); p.appendChild(document.createTextNode(gf(a[1] || "", { t: t }))); return p; }
    function dzLast(q, g) {
      var p = el("p", "dzl"), m = g.lm; if (!m) { return p; }
      p.appendChild(el("b", null, dzWas(q, m[0], m[1]))); p.appendChild(document.createTextNode(" " + gf(DZ.q, { s: q.it[m[0]].t }))); return p;
    }
    function gDz(k, q, h) {
      var g = gS(k), N2 = q.it.length, left = gCount(g.st, "."), list = dzList0(); qpanel.setAttribute("data-l", list ? "1" : "0");
      if (g.ph !== 3 && (g.ph > 0 || !left) && g.st.charAt(g.ord[g.cur]) !== ".") { var n0 = dzNext(g, g.cur); if (n0 < 0) { g.ph = 3; gFinish(k); } else { g.cur = n0; } }
      if (g.ph === 2) { g.ph = 1; }
      if (g.ph === 0) { dzIntro(k, q, g, h, N2, list); } else if (g.ph === 3) { dzEnd(k, q, g, list); } else if (list) { dzList(k, q, g, N2); } else { dzPlay(k, q, g, N2, left); }
    }
    function dzIntro(k, q, g, h, N2, list) {
      var row = el("div", "grow gi0"), tx = el("div", "gtx"), one = N2 === 1, tf = dzTf(q);
      h.className = "gti"; h.textContent = q.title || h.textContent; tx.appendChild(h);
      tx.appendChild(el("p", "gin", gf(tf ? one ? DZ.inT1 : DZ.inT : one ? DZ.inS1 : DZ.inS, { n: N2, a: q.sn[0], b: q.sn[1] }) + (list ? "." : DZ.how))); tx.appendChild(el("p", "gno", GL.noTime + " " + (q.gr === 1 ? GL.counts : GL.nog)));
      var ac = el("div", "qactions"); ac.appendChild(gBtn("gstart", GL.start, function () { g.ph = 1; g.cur = Math.max(0, dzNext(g, -1)); gFx = { t: "card" }; dzPaint(k); announce(dzSaid(q, g) + gBar()); })); tx.appendChild(ac); row.appendChild(tx);
      var sd = el("div", "gside dzst"), c = el("div", "dzc"); sd.setAttribute("aria-hidden", "true"); c.appendChild(el("b", "dzbig", String(N2))); c.appendChild(el("p", null, one ? DZ.c1 : DZ.cN)); sd.appendChild(dzDeck(c, Math.min(3, N2 - 1)));
      var w = el("div", "dzw"); [0, 1].forEach(function (j) { var s = el("span"); if (j) { s.appendChild(document.createTextNode(q.sn[1])); s.appendChild(dzArw(1)); } else { s.appendChild(dzArw(0)); s.appendChild(document.createTextNode(q.sn[0])); } w.appendChild(s); }); sd.appendChild(w);
      row.appendChild(sd); qpanel.appendChild(row);
    }
    function dzPlay(k, q, g, N2, left) {
      var p = el("div", "dzp"), row = el("div", "dzr"), j = g.ord[g.cur], it = q.it[j], c = el("div", "dzc dzm" + (it.img ? " pic" : ""));
      var num = dzNum(g.cur + 1, N2); num.setAttribute("aria-hidden", "true"); p.appendChild(num);
      c.setAttribute("role", "group"); c.setAttribute("aria-roledescription", DZ.role); c.setAttribute("aria-label", gf(DZ.card, { n: g.cur + 1, t: N2 })); c.tabIndex = -1;
      var dq = el("p", "dzq", it.t), ak = el("span", "vh", gf(DZ.ask, { a: q.sn[0], b: q.sn[1] })); dq.id = "dzq-" + k; ak.id = "dza-" + k; c.appendChild(dq);
      if (it.img) { var f = el("div", "dzim"); f.appendChild(gPic(it.img)); c.appendChild(f); }
      c.appendChild(ak); var gi = gSrImg(c, it.img, "dzi-" + k); c.setAttribute("aria-describedby", dq.id + (gi ? " " + gi : "") + " " + ak.id); dzDrag(k, c, row, p);
      row.appendChild(dzDeck(c, Math.min(2, left - 1))); row.appendChild(dzSideB(k, q, 0)); row.appendChild(dzSideB(k, q, 1)); p.appendChild(row);
      p.appendChild(dzLast(q, g)); p.appendChild(dzBalls(q, g, 1)); p.appendChild(dzLeg(q, g));
      p.addEventListener("keydown", function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) { return; }
        e.preventDefault(); e.stopPropagation(); if (e.repeat) { return; } dzAnswer(k, e.key === "ArrowRight" ? 1 : 0, 0);
      });
      qpanel.appendChild(p);
    }
    function dzPaint(k, end) { var f = gInside(); save(); renderGame(k); if (f) { gFocus(qpanel.querySelector(end ? ".gendt" : dzList0() ? ".dzai:not(.ok):not(.ko) .dzfr" : ".dzc.dzm") || qpanel.querySelector(".gendt")); } }
    function dzEndMsg(k) { var h = gHits(k), t = gTotal(k); return gf(h === 1 ? DZ.end1 : DZ.end, { h: h, t: t }); }
    function dzSay(q, g) { var t = q.it[g.ord[g.cur]].t; return gf(DZ.card, { n: g.cur + 1, t: q.it.length }) + ". " + t + (/[.!?…»”]$/.test(t) ? "" : ".") + " " + gf(DZ.ask, { a: q.sn[0], b: q.sn[1] }); }
    function dzSaid(q, g) { var a = document.activeElement, on = a && a.matches && a.matches(".dzc.dzm,.dzfr"); return dzList0() ? gf(DZ.ask, { a: q.sn[0], b: q.sn[1] }) : on ? "" : dzSay(q, g); }
    function dzAnswer(k, side, dx) {
      var q = S[k], g = gS(k); if (g.ph !== 1 || gA) { return; }
      var j = g.ord[g.cur], was = g.cur, ok = q.it[j].s === side; gSet(g, j, ok ? "o" : "x"); g.an = g.an.slice(0, j) + side + g.an.slice(j + 1); g.lm = [j, ok ? 1 : 0];
      var left = gCount(g.st, "."), msg = gf(ok ? DZ.ok : DZ.ko, { s: dzSr(q, q.it[j].s) }) + " " + gf(DZ.score, { h: gCount(g.st, "o"), n: left }), n = dzNext(g, was), end = n < 0;
      if (end) { g.ph = 3; gFinish(k); } else { g.cur = n; }
      var well = end && gWell(k), fx = { t: "card", j: j, was: was, side: side, ok: ok, dx: dx || 0 }; save();
      var say = function () { announce(msg + " " + (end ? dzEndMsg(k) + gBar() : dzSaid(q, g))); };
      if (gcalm()) { dzPaint(k, end); say(); return; }
      if (!end) { gFx = fx; dzPaint(k); say(); return; }
      say();
      var P0 = qpanel.querySelector(".dzp"), sw = function (s, x) { var o = P0.querySelector(s); o.parentNode.replaceChild(x, o); }; sw(".dzl", dzLast(q, g)); sw(".dzbs", dzBalls(q, g)); sw(".glg", dzLeg(q, g)); dzBallFit(); dzMove(k, q, fx); P0.querySelector(".dzc.dzm").style.visibility = "hidden";
      gWait(k, 1150, function () { gFx = { t: "end", ok: well }; dzPaint(k, true); });
    }
    function dzMove(k, q, fx) {
      var c = qpanel.querySelector(".dzc.dzm"); if (!c) { return; }
      if (gS(k).ph === 1) { gAni(c, [{ transform: "translateY(9px) scale(.95)", opacity: fx.j == null ? 0 : 1 }, { transform: "none", opacity: 1 }], 260); }
      if (fx.j == null) { return; }
      var b = qpanel.querySelectorAll(".dzb .gn")[fx.was], lis = qpanel.querySelectorAll(".glg li b"); gAni(b, G_POP, 420, 120); gBump(lis[fx.ok ? 0 : 1], 250); gBump(lis[2], 250);
      var f = el("div", "dzc dzf " + (fx.ok ? "ok" : "ko")), P0 = qpanel.getBoundingClientRect(), r = c.parentNode.getBoundingClientRect(), wide = qpanel.classList.contains("gw"), s = fx.side ? 1 : -1; f.setAttribute("aria-hidden", "true");
      f.appendChild(el("p", "dzq", q.it[fx.j].t)); f.appendChild(el("b", null, fx.ok ? DZ.okC : dzWas(q, fx.j, 0).replace(/\.$/, "")));
      f.style.left = (r.left - P0.left) + "px"; f.style.top = (r.top - P0.top) + "px"; f.style.width = r.width + "px"; f.style.height = (r.height - 18) + "px"; qpanel.appendChild(f);
      for (var z = 1; f.scrollHeight > f.clientHeight + 1 && z > 0.4; z -= 0.06) { f.style.setProperty("--dzf", z.toFixed(2)); }
      var x = wide ? Math.min(P0.width / 2 - r.width * 0.36 - 50, r.width * 0.9) : r.width * 0.22, at = "translateX(" + s * x + "px) rotate(" + s * (wide ? 9 : 6) + "deg) scale(" + (wide ? 0.714 : 0.62) + ")";
      gAni(f, [{ transform: "translateX(" + fx.dx + "px) rotate(" + Math.max(-7, Math.min(7, fx.dx / 22)) + "deg)", opacity: 1 }, { transform: at, opacity: 1, offset: 0.3 }, { transform: at, opacity: 1, offset: 0.78 }, { transform: "translateX(" + s * (x + r.width * 0.5) + "px) rotate(" + s * 12 + "deg) scale(" + (wide ? 0.68 : 0.58) + ")", opacity: 0 }], 1150, 0, "ease-in-out");
      setTimeout(function () { if (f.parentNode) { f.parentNode.removeChild(f); } }, 1200);
    }
    function dzStop(k) {
      var g = gS(k), left = gCount(g.st, "."), end = function () { g.st = g.st.replace(/\./g, "x"); g.ph = 3; gFinish(k); gFx = { t: "end", ok: gWell(k) }; dzPaint(k, true); announce(dzEndMsg(k) + gBar()); };
      if (!left) { end(); return; }
      askDialog(DZ.stopT, left === 1 ? DZ.stopB1 : gf(DZ.stopB, { n: left }), [{ label: GL.keep, main: true, focus: true, run: gBack }, { label: GL.stop, run: end }], gBack);
    }
    function dzEnd(k, q, g, list) {
      var N2 = q.it.length, ok = gCount(g.st, "o"), m = N2 - ok; if (g.sa == null && list) { g.sa = 1; }
      var e = el("div", "gend"), b = el("div", "dzres"), big = el("b", "dzbig"), n = el("span", "gcount", String(ok)); n.setAttribute("data-n", String(ok)); b.setAttribute("aria-hidden", "true"); big.appendChild(n); b.appendChild(big); b.appendChild(el("p", null, N2 === 1 ? DZ.ofC1 : gf(DZ.ofC, { t: N2 })));
      e.appendChild(b); e.appendChild(dzBalls(q, g));
      var t = el("h3", "gendt"); t.tabIndex = -1; t.appendChild(el("span", "vh", gf(ok === 1 ? GL.endL1 : GL.endL, { h: ok, t: N2 }) + " ")); t.appendChild(el("b", null, gWell(k) ? GL.endG : GL.endN)); t.appendChild(document.createTextNode(" ")); t.appendChild(el("span", null, !m ? DZ.miss0 : m === 1 ? GL.miss1 : gf(GL.missN, { n: m }))); e.appendChild(t);
      var ac = el("div", "qactions"), go = function () { gIn[k] = 1; gFx = { t: "card" }; dzPaint(k); announce(dzSaid(q, gS(k)) + gBar()); };
      if (m) { ac.appendChild(gBtn("grevw", m === 1 ? DZ.revB1 : gf(DZ.revB, { n: m }), function () { for (var j = 0; j < N2; j++) { if (g.st.charAt(j) !== "o") { gSet(g, j, "."); g.an = g.an.slice(0, j) + "." + g.an.slice(j + 1); } } g.pn = m; g.ph = 1; g.cur = Math.max(0, dzNext(g, -1)); g.lm = null; g.sa = null; go(); })); }
      ac.appendChild(gBtn((m ? "ghost " : "") + "gre", GL.again, function () { gst[k] = dzNew(q); gst[k].ph = 1; go(); })); ac.appendChild(gSeeA(k, g)); e.appendChild(ac);
      e.appendChild(el("p", "gno", q.gr === 1 && gres[k] ? gf(GL.kept, { h: gres[k][0], t: gres[k][1] }) : q.gr === 1 ? GL.counts : GL.nog));
      if (!g.sa) { qpanel.appendChild(e); return; }
      var row = el("div", "grow dzrs"), d = el("div", "gans"), ul = el("ol", "glist dza"); d.id = "gans-" + k; d.appendChild(el("p", "gh4", DZ.ans));
      g.ord.forEach(function (j, p) {
        var it = q.it[j], o = g.st.charAt(j) === "o", an = g.an.charAt(j), li = el("li"), nb = el("i", "gn " + (o ? "ok" : "ko"), String(p + 1)), x = el("p"); nb.setAttribute("aria-hidden", "true"); li.appendChild(nb);
        x.appendChild(el("b", null, it.t + (/[.!?…]$/.test(it.t) ? "" : "."))); x.appendChild(el("span", null, " " + dzWas(q, j, o) + (o ? "" : " " + (an === "." ? GL.noAns + "." : DZ.you ? gf(DZ.you, { s: dzNm(q, +an) }) : gf(GL.yAns, { a: q.sn[+an] }))))); li.appendChild(x);
        if (it.img) { var th = el("div", "dzth"); th.appendChild(gPic(it.img)); li.appendChild(th); } ul.appendChild(li);
      });
      d.appendChild(ul); row.appendChild(e); row.appendChild(d); qpanel.appendChild(row);
    }
    function dzList(k, q, g, N2) {
      var ol = el("ol", "dzax");
      g.ord.forEach(function (j, p) {
        var it = q.it[j], st = g.st.charAt(j), an = g.an.charAt(j), done = st !== ".", li = el("li", "dzai" + (st === "o" ? " ok" : st === "x" ? " ko" : "")), nm = dzNum(p + 1, N2); nm.id = "dzn-" + k + "-" + j; li.appendChild(nm);
        var fr = el("p", "dzfr pfoc", it.t); fr.id = "dzt-" + k + "-" + j; fr.tabIndex = -1; li.appendChild(fr); if (it.img) { var fi = el("div", "dzim"); fi.appendChild(gPic(it.img)); li.appendChild(fi); }
        var bg = el("div", "dzab"); bg.setAttribute("role", "group"); bg.setAttribute("aria-labelledby", fr.id); if (gSrImg(li, it.img, "dzi-" + k + "-" + j)) { bg.setAttribute("aria-describedby", "dzi-" + k + "-" + j); }
        [0, 1].forEach(function (s) {
          var on = an === String(s), b = gBtn(on ? st === "o" ? "" : "no" : "ghost", "", function () { dzListAnswer(k, j, s); }), n = el("span", null, q.sn[s]); b.id = "dz-" + k + "-" + j + "-" + s;
          if (s) { b.appendChild(n); b.appendChild(dzArw(1)); } else { b.appendChild(dzArw(0)); b.appendChild(n); }
          b.setAttribute("aria-pressed", on ? "true" : "false"); if (done) { b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; } bg.appendChild(b);
        });
        li.appendChild(bg); if (done) { li.appendChild(el("p", "dzaf", dzWas(q, j, st === "o"))).style.fontWeight = "700"; } ol.appendChild(li);
      });
      qpanel.appendChild(ol); qpanel.appendChild(dzLeg(q, g));
    }
    function dzListAnswer(k, j, side) {
      var q = S[k], g = gS(k); if (g.st.charAt(j) !== "." || g.ph !== 1) { return; }
      var ok = q.it[j].s === side; gSet(g, j, ok ? "o" : "x"); g.an = g.an.slice(0, j) + side + g.an.slice(j + 1); g.lm = [j, ok ? 1 : 0];
      var left = gCount(g.st, "."), msg = gf(ok ? DZ.ok : DZ.ko, { s: dzSr(q, q.it[j].s) }); if (!left) { g.ph = 3; gFinish(k); }
      save();
      if (!left) { dzPaint(k, true); announce(msg + " " + dzEndMsg(k) + gBar()); return; }
      renderGame(k); var fl = [].slice.call(qpanel.querySelectorAll(".dzai")), at = g.ord.indexOf(j), nx = fl.slice(at + 1).concat(fl.slice(0, at)).filter(function (x) { return !x.classList.contains("ok") && !x.classList.contains("ko"); })[0];
      if (nx) { nx.querySelector(".dzfr").focus({ preventScroll: true }); try { nx.scrollIntoView({ block: "nearest" }); } catch (e) {  } }
      announce(msg + " " + gf(DZ.done, { a: q.it.length - left, t: q.it.length }) + ".");
    }
    function dzDrag(k, c, row, p) {
      var sx = 0, sy = 0, on = 0, dx = 0, id = null, was = -1, keep = null;
      function hot(s) {
        if (s === was) { return; } was = s; [].forEach.call(row.querySelectorAll(".dzsb"), function (b, i) { b.classList.toggle("ghost", s !== i); });
        var l = p.querySelector(".dzl"); if (!keep) { keep = [].slice.call(l.childNodes); } l.textContent = ""; if (s >= 0) { l.appendChild(el("b", null, DZ.drop)); } else { keep.forEach(function (n) { l.appendChild(n); }); }
      }
      function reset() { on = 0; c.classList.remove("drag"); c.style.transform = ""; hot(-1); }
      c.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.button !== 0) { return; } sx = e.clientX; sy = e.clientY; on = 1; dx = 0; id = e.pointerId; });
      c.addEventListener("pointermove", function (e) {
        if (!on || e.pointerId !== id) { return; }
        dx = e.clientX - sx; var dy = e.clientY - sy;
        if (on === 1) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { on = 0; return; } if (Math.abs(dx) < 10) { return; } on = 2; c.classList.add("drag"); try { c.setPointerCapture(id); } catch (er) {  } }
        var lim = Math.min(110, c.offsetWidth * 0.32);
        c.style.transform = "translateX(" + dx + "px) rotate(" + Math.max(-7, Math.min(7, dx / 22)).toFixed(1) + "deg)"; hot(dx <= -lim ? 0 : dx >= lim ? 1 : -1);
      });
      c.addEventListener("pointerup", function (e) { if (on !== 2 || e.pointerId !== id) { on = 0; return; } var lim = Math.min(110, c.offsetWidth * 0.32), d = dx; reset(); if (Math.abs(d) >= lim) { dzAnswer(k, d > 0 ? 1 : 0, d); } });
      c.addEventListener("pointercancel", reset);
    }
/*}LZS*//*}LZG*/    function qNextActs(k) {
      var ps = pathSlides(), p = ps.indexOf(k), n = p >= 0 && p + 1 < ps.length ? ps[p + 1] : -1;
      if (n < 0) { return null; }
      var lbl = qIdx.indexOf(n) >= 0 ? PL.qNext : S[n].type === "result" ? PL.qSeeRes : "";
      var cnt = maxAttempts > 1 ? fillMsg(PL.qiTry, Math.min(attempt, maxAttempts), maxAttempts) : "";
      if (!lbl && !cnt) { return null; }
      var d = el("div", "qactions qnext");
      if (lbl) { var b = arwBtn("qbtn qnextgo", lbl, "\u2192"); b.type = "button"; b.addEventListener("click", function () { var nx = $("next"); if (nx && !nx.disabled && !nx.hidden) { nx.click(); } else { go(1); } }); d.appendChild(b); }
      if (cnt) { d.appendChild(el("span", "qatt", cnt)); }
      return d;
    }
    function renderQuestion(k) { var rq = realQ(k); qpanel.className = ""; buildQuiz(qpanel, S[rq], k, "h2", "", operm[rq] || null); }
    function qdCol(box, q, k) {
      if (typeof k !== "number" || !q.img || ["right", "left", "top", "card"].indexOf(q.qd) < 0) { return null; }
      box.classList.add("qd", "qd-" + q.qd);
      var fig = el("div", "qpic qdpic"); fig.appendChild(pic(q.img, "qimg")); box.appendChild(fig);
      var col = el("div", "qdcol"); box.appendChild(col);
      return col;
    }
    function buildQuiz(box, q, k, htag, sfx, perm) {
      if (isEx(q)) { buildEx(box, q, k, htag, sfx); return; }
      var a = answers[k], locked = !!a;/*LZE{*/ lzeShow(k);/*}LZE*/
      var graded = qIdx.indexOf(k) >= 0, noMore = graded && !locked && exhausted();
      var multi = q.qtype === "multiple", isPt = q.pt === 1 && typeof k === "number";
      var box0 = box, ptN = isPt && !(PRE && PRE.ok === 1), hid = QUIZ && graded && !okNow(), rvq = !graded && !isPt, hold = rvq && locked && !!rvHold[k];
      box.innerHTML = "";
      var num = qIdx.indexOf(k) + 1;
      var sq = window.CURIOSEA_PREVIEW && C.single && C.single.q;
      var ptn = typeof k === "number" && q.pt === 1 ? ptQ.indexOf(k) + 1 : 0;
      var kick = el("p", "qkicker", num > 0 ? L.question + " " + (sq ? sq.num + " " + L.of + " " + sq.total : num + " " + L.of + " " + qIdx.length) : ptn > 0 ? fillMsg(PL.ptKick, ptn, ptQ.length) : PL.review + " · " + PL.reviewHint);
      var h = el(htag, "qprompt", q.prompt); h.id = "qprompt" + sfx; h.tabIndex = -1;
      var hpr = q.promptRt ? CRT.get({ t: q.prompt, tRt: q.promptRt }, "t", 1000) : null;
      if (hpr) { h.textContent = ""; h.className += " rt"; h.appendChild(CRT.nodes(hpr, { inline: true })); }
      var hint = el("p", "qhint", q.qtype === "truefalse" ? L.chooseTf : (multi ? L.chooseMany : L.chooseOne));
      hint.id = "qhint" + sfx;
      var fs = el("fieldset", "qopts");
      var grid = q.options.some(function (o) { return !!o.img; });
      if (grid) { fs.className = "qopts qgrid"; }
      fs.setAttribute("aria-labelledby", "qprompt" + sfx);
      fs.setAttribute("aria-describedby", "qhint" + sfx);
      var inputs = [];
      (perm || q.options.map(function (o2, j2) { return j2; })).forEach(function (j) {
        var o = q.options[j];
        var lab = el("label", "qopt");
        var inp = document.createElement("input");
        inp.type = multi ? "checkbox" : "radio";
        inp.name = "q" + String(k).replace(".", "_");
        inp.value = String(j);
        var chosen = locked && a.sel.indexOf(j) >= 0;
        inp.checked = chosen;
        inp.disabled = locked || noMore;
        if (o.img) {
          lab.className = "qopt has-img";
          var oim = pic(o.img, "oimg"); oim.alt = ""; oim.setAttribute("aria-hidden", "true");
          lab.appendChild(oim);
          if (o.img.alt) { lab.appendChild(el("span", "vh", o.img.alt + (o.text ? ". " : ""))); }
          var row = el("span", "orow");
          row.appendChild(inp);
          if (o.text) { row.appendChild(o.textRt ? optEl(null, o.text, o.textRt) : el("span", null, o.text)); }
          lab.appendChild(row);
        } else {
          lab.appendChild(inp);
          lab.appendChild(o.textRt ? optEl(null, o.text, o.textRt) : el("span", null, o.text));
        }
        if (locked && ptN) {
          lab.classList.add("locked"); if (chosen) { lab.classList.add("sel", "ptsel"); lab.appendChild(el("span", "tag", L.yourAnswer)); }
        } else if (locked) {
          lab.classList.add("locked");
          var tagIc = function (ok, txt) { var tg = el("span", "tag"), ic = el("span", ok ? "qok" : "qko", ok ? "\u2713" : "\u2717"); ic.setAttribute("aria-hidden", "true"); tg.appendChild(ic); tg.appendChild(document.createTextNode(txt)); return tg; };
          if (hid || hold) { if (chosen) { lab.classList.add(a.ok ? "ok" : "ko"); lab.appendChild(tagIc(a.ok, L.yourAnswer)); } }
          else if (o.correct) { lab.classList.add("ok"); lab.appendChild(tagIc(true, (chosen ? L.yourAnswer + " · " : "") + L.rightAnswer)); }
          else if (chosen) { lab.classList.add("ko"); lab.appendChild(tagIc(false, L.yourAnswer)); }
        }
        inp.addEventListener("change", function () {
          inputs.forEach(function (x) { x.closest(".qopt").classList.toggle("sel", x.checked); });
          checkBtn.disabled = !inputs.some(function (x) { return x.checked; });
          msg.textContent = "";
        });
        if (chosen && !locked) { lab.classList.add("sel"); }
        inputs.push(inp);
        fs.appendChild(lab);
      });
      var actions = el("div", "qactions");
      var checkBtn = softDis(el("button", "qbtn", isPt ? PL.ptAnswer : L.check), function () { sayIn(msg, L.selectFirst); }); checkBtn.type = "button"; checkBtn.disabled = true;
      var msg = el("span", "qmsg"); msg.setAttribute("aria-live", "polite");
      if (!locked && !noMore) { actions.appendChild(checkBtn); }
      if (noMore) { msg.textContent = PL.qiNoMore; }
      actions.appendChild(msg);
      var fbBox = el("div");
      function paintFeedback() {
        fbBox.innerHTML = "";
        var ans = answers[k];
        if (!ans) { return; }
        if (ptN) { var pb = el("div", "qfb pt"); pb.appendChild(el("b", null, PL.ptSaved)); pb.appendChild(el("span", null, PL.ptSavedHint)); fbBox.appendChild(pb); return; }
        var box = el("div", "qfb " + (ans.ok ? "ok" : "ko"));
        var bi = el("span", ans.ok ? "qok" : "qko", ans.ok ? "\u2713" : "\u2717"); bi.setAttribute("aria-hidden", "true");
        var bt = el("b", null, ans.ok ? L.correct : L.incorrect); bt.insertBefore(bi, bt.firstChild); box.appendChild(bt);
        var txt = ans.ok ? q.fbOk : hid ? "" : q.fbKo;
        if (txt) { box.appendChild(rtEl("span", null, txt, ans.ok ? q.fbOkRt : q.fbKoRt)); }
        var fim = ans.ok ? q.fbOkImg : hid ? null : q.fbKoImg;
        if (fim) { box.className += " has-img"; box.appendChild(pic(fim, "fbimg")); }
        fbBox.appendChild(box);
        if (hold) { fbBox.appendChild(rvActs()); }
        else if (QUIZ && graded && typeof k === "number" && !VT && !C.single) { var na = qNextActs(k); if (na) { fbBox.appendChild(na); } }
      }
      function rvActs() {
        var ra = el("div", "qactions rvtry");
        var b1 = el("button", "qbtn rvagain", PL.tryAgain); b1.type = "button";
        b1.addEventListener("click", function () {
          delete answers[k]; delete rvHold[k]; rvTried[k] = 1;
          rebuild(); save();
          var f1 = box0.querySelector("input:not([disabled])"); if (f1) { f1.focus(); }
          announce(PL.tryAgainSr);
        });
        var b2 = el("button", "qbtn ghost rvsee"); b2.type = "button";
        var ei = el("span", "rvseeic"); ei.setAttribute("aria-hidden", "true"); b2.appendChild(ei); b2.appendChild(document.createTextNode(PL.seeAns));
        b2.addEventListener("click", function () {
          delete rvHold[k]; rebuild();
          var f2 = box0.querySelector(".qfb");
          var cs = q.options.filter(function (o) { return o.correct; }).map(function (o) { return o.text || (o.img && o.img.alt) || ""; }).filter(Boolean).join(", ");
          announce(L.rightAnswer + ": " + cs + "." + (q.fbKo ? " " + q.fbKo : ""));
          if (f2) { f2.setAttribute("tabindex", "-1"); f2.focus(); }
        });
        ra.appendChild(b1); ra.appendChild(b2);
        return ra;
      }
      function rebuild() { buildQuiz(box0, q, k, htag, sfx, perm); var lc0 = box0.closest ? box0.closest(".lc") : null; if (lc0) { fitCell(lc0, document.body.classList.contains("a11y")); } updateNav(); paintProgress(); }
      checkBtn.addEventListener("click", function () {
        var sel = [];
        inputs.forEach(function (x) { if (x.checked) { sel.push(+x.value); } });
        sel.sort(function (x1, x2) { return x1 - x2; });
        if (!sel.length) { msg.textContent = L.selectFirst; return; }
        var right = true;
        q.options.forEach(function (o, j) { if (!!o.correct !== (sel.indexOf(j) >= 0)) { right = false; } });
        answers[k] = { sel: sel, ok: right };/*LZE{*/ lzeRec(q, k, answers[k]);/*}LZE*/
        if (rvq && !right && !rvTried[k]) { rvHold[k] = 1; }
        buildQuiz(box, q, k, htag, sfx, perm);
        var lcq = box.closest ? box.closest(".lc") : null; if (lcq) { fitCell(lcq, document.body.classList.contains("a11y")); }
        updateNav(); paintProgress();
        save();
        var f = box.querySelector(".qfb");
        announce(f ? [].map.call(f.querySelectorAll("b,.qfb > span:not(.qok):not(.qko)"), function (n) { return n.textContent.replace(/^[\u2713\u2717]\s*/, "").trim(); }).filter(Boolean).join(" ") : "");
        if (f) { f.setAttribute("tabindex", "-1"); f.focus(); }
      });
      var qdc = qdCol(box, q, k);
      if (qdc) { qdc.appendChild(kick); qdc.appendChild(h); qdc.appendChild(hint); qdc.appendChild(fs); box = qdc; }
      else if (q.img) {
        var head = el("div", "qhead"), qt = el("div", "qtext"), fig = el("div", "qpic");
        qt.appendChild(kick); qt.appendChild(h); qt.appendChild(hint);
        fig.appendChild(pic(q.img, "qimg"));
        head.appendChild(qt); head.appendChild(fig);
        box.appendChild(head); box.appendChild(fs);
      } else { box.appendChild(kick); box.appendChild(h); box.appendChild(hint); box.appendChild(fs); }
      box.appendChild(actions); box.appendChild(fbBox);
      paintFeedback();/*LZD{*/
      if (QE) { qeNote(box, k); }/*}LZD*/
    }

    function fmtN(x) { var v = Math.round(x * 100) / 100; return C.lang === "en" ? String(v) : String(v).replace(".", ","); }
    function isEx(q) { return !!(q && (q.qtype === "cloze" || q.qtype === "order" || q.qtype === "match")); }
    function xhash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function xperm(n, seed, notId) {
      var a = [], i, r = seed || 1;
      for (i = 0; i < n; i++) { a.push(i); }
      for (i = n - 1; i > 0; i--) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; var j = (r >>> 8) % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
      if (notId && n > 1 && a.every(function (v, x) { return v === x; })) { a.push(a.shift()); }
      return a;
    }
    function xseed(q) { return xhash(q.qtype + "|" + q.prompt + "|" + xcount(q) + "|" + (q.qtype === "cloze" ? q.words.join("|") : q.qtype === "order" ? q.items.map(function (x) { return x.text; }).join("|") : q.pairs.map(function (x) { return x.l + ">" + x.r; }).join("|"))); }
    function xview(q) {
      if (!q._xv) {
        var n = q.qtype === "cloze" ? q.words.length : xcount(q); q._xv = q.qtype === "cloze" && !q.mix ? xperm(n, 0).sort(function (a, b) { return a - b; }) : xperm(n, xseed(q), true);
        if (q.qtype !== "cloze") { for (var t = 1; t < n && xsolved(q, q._xv); t++) { q._xv.push(q._xv.shift()); } }
      }
      return q._xv;
    }
    function xsolved(q, v) {
      for (var i = 0; i < v.length; i++) {
        var a = q.qtype === "order" ? q.items[v[i]] : q.pairs[v[i]], b = q.qtype === "order" ? q.items[i] : q.pairs[i];
        if (q.qtype === "order" ? !xsame(a.text, a.img, b.text, b.img) : !xsame(a.r, a.ri, b.r, b.ri)) { return false; }
      }
      return true;
    }
    function xnorm(t, loose) {
      var s = String(t == null ? "" : t).replace(/\s+/g, " ").trim();
      if (loose) { s = s.toLowerCase().replace(/ñ/g, "\u0001"); if (s.normalize) { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } s = s.replace(/\u0001/g, "ñ"); }
      return s;
    }
    function xcount(q) { return q.qtype === "cloze" ? q.blanks.length : q.qtype === "order" ? q.items.length : q.pairs.length; }
    function xwrite(q) { return q.qtype === "cloze" && q.mode === "write"; }
    function xclean(q, v) {
      var n = xcount(q);
      if (!Array.isArray(v) || v.length !== n) { return null; }
      var seen = {};
      for (var i = 0; i < n; i++) {
        var x = v[i];
        if (typeof x !== "number" || x !== Math.floor(x) || x < -1) { return null; }
        var max = q.qtype === "cloze" ? (xwrite(q) ? q.blanks[i].length : q.words.length) : n;
        if (x >= max) { return null; }
        if (q.qtype === "order" && x < 0) { return null; }
        var uniq = q.qtype !== "cloze" || q.mode === "drag";
        if (x >= 0 && uniq) { if (seen[x]) { return null; } seen[x] = 1; }
      }
      return v.slice();
    }
    function xright(q, sel, i) {
      var x = sel[i];
      if (q.qtype === "cloze") {
        if (x < 0) { return false; }
        if (xwrite(q)) { return true; }
        var w = xnorm(q.words[x], false);
        return q.blanks[i].some(function (b) { return xnorm(b, false) === w; });
      }
      if (x < 0) { return false; }
      if (q.qtype === "order") { return xsame(q.items[x].text, q.items[x].img, q.items[i].text, q.items[i].img); }
      return xsame(q.pairs[x].r, q.pairs[x].ri, q.pairs[i].r, q.pairs[i].ri);
    }
    function xsame(t1, i1, t2, i2) { return xnorm(t1, false) === xnorm(t2, false) && ((i1 && i1.src) || "") === ((i2 && i2.src) || "") && ((i1 && i1.alt) || "") === ((i2 && i2.alt) || ""); }
    function xpart(q, sel) { var n = 0; for (var i = 0; i < xcount(q); i++) { if (xright(q, sel, i)) { n++; } } return n; }
    function xok(q, sel) { return xpart(q, sel) === xcount(q); }
    function xans(q, sel) { var ok = xok(q, sel); return { sel: sel, ok: ok, pc: !ok && q.part === 1 ? xpart(q, sel) / xcount(q) : 0 }; }
/*LZE{*/
    var lzeT0 = {}, lzeOff = false, lzeN = -1, lzeCh = "";
    function lzeShow(k) { if (lzeT0[k] == null && !answers[k]) { lzeT0[k] = Date.now(); } }
    function lzeAbc(i) { return "abcdefghijklmnopqrstuvwxyz".charAt(i) || "z"; }
    function lzeTxt(t) { return String(t == null ? "" : t).replace(/[\u0000-\u001f\u007f-\u009f,]/g, " ").replace(/\s+/g, " ").trim(); }
    function lzeCut(t) { if (t.length <= 255) { return t; } var a = Array.from(t); while (a.join("").length > 255) { a.pop(); } return a.join(""); }
    function lzeData(q, k, a) {
      var i, n, r = [], c = [];
      if (isEx(q)) {
        n = xcount(q);
        if (q.qtype === "cloze") {
          for (i = 0; i < n; i++) { var x = a.sel[i]; r.push(xwrite(q) ? lzeTxt((xtx[k] || [])[i]) : x >= 0 ? lzeTxt(q.words[x]) : ""); c.push(lzeTxt(q.blanks[i][0])); }
          return { t: "fill-in", r: lzeCut(r.join(",")), c: lzeCut(c.join(",")) };
        }
        for (i = 0; i < n; i++) {
          if (q.qtype === "order") { r.push(lzeAbc(a.sel[i])); c.push(lzeAbc(i)); }
          else { if (a.sel[i] >= 0) { r.push((i + 1) + "." + lzeAbc(a.sel[i])); } c.push((i + 1) + "." + lzeAbc(i)); }
        }
        return { t: q.qtype === "order" ? "sequencing" : "matching", r: r.join(","), c: c.join(",") };
      }
      if (q.qtype === "truefalse") { return { t: "true-false", r: a.sel[0] === 0 ? "t" : "f", c: q.options[0] && q.options[0].correct ? "t" : "f" }; }
      q.options.forEach(function (o, j) { if (o.correct) { c.push(lzeAbc(j)); } });
      return { t: "choice", r: a.sel.map(lzeAbc).join(","), c: c.join(",") };
    }
    function lzeRec(q, k, a) {
      if (!lms || lzeOff || !a || qIdx.indexOf(k) < 0) { return; }
      if (lzeN < 0) {
        lzeCh = "," + String(SCORM12.get("cmi.interactions._children")).replace(/\s+/g, "") + ",";
        var cn = String(SCORM12.get("cmi.interactions._count")).trim();
        if (lzeCh.indexOf(",id,") < 0 || !/^\d{1,4}$/.test(cn)) { lzeOff = true; return; }
        lzeN = +cn;
      }
      if (lzeN >= 500) { return; }
      var d = lzeData(q, k, a), pre = "cmi.interactions." + lzeN + ".", t0 = lzeT0[k], now = new Date();
      delete lzeT0[k];
      function p2(x) { return (x < 10 ? "0" : "") + x; }
      if (!SCORM12.set(pre + "id", "q" + (qIdx.indexOf(k) + 1) + "_" + d.t.replace("-", ""))) { lzeOff = true; return; }
      lzeN++;
      var has = function (e) { return lzeCh.indexOf("," + e + ",") >= 0; };
      if (has("type")) { SCORM12.set(pre + "type", d.t); }
      if (has("correct_responses") && d.c) { SCORM12.set(pre + "correct_responses.0.pattern", d.c); }
      if (has("weighting")) { SCORM12.set(pre + "weighting", "1"); }
      if (has("student_response")) { SCORM12.set(pre + "student_response", d.r); }
      if (has("result")) { var pr = !a.ok && q.part === 1 && a.pc > 0 ? String(Math.round(a.pc * 100) / 100) : ""; if (!pr || !SCORM12.set(pre + "result", pr)) { SCORM12.set(pre + "result", a.ok ? "correct" : "wrong"); } }
      if (has("time")) { SCORM12.set(pre + "time", p2(now.getHours()) + ":" + p2(now.getMinutes()) + ":" + p2(now.getSeconds())); }
      if (has("latency") && t0 != null) { SCORM12.set(pre + "latency", timespan(Date.now() - t0)); }
    }
/*}LZE*/    function xinit(q) {
      var n = xcount(q), st = { v: [], sel: null };
      if (q.qtype === "order") { st.v = xview(q).slice(); } else { for (var i = 0; i < n; i++) { st.v.push(-1); } }
      return st;
    }
    function xtyped(q, txt) {
      return q.blanks.map(function (alts, i) { var t = xnorm(txt[i], q.loose === 1); if (!t) { return -1; } for (var j = 0; j < alts.length; j++) { if (xnorm(alts[j], q.loose === 1) === t) { return j; } } return -1; });
    }
    function xlabel(it) { return it.text || (it.img && it.img.alt) || ""; }
    function xmatchText(q, side, i) { var p = q.pairs[i]; return side === "l" ? (p.l || (p.li && p.li.alt) || "") : (p.r || (p.ri && p.ri.alt) || ""); }
    function xfill(t) { var a = arguments; return String(t).replace(/\{(\d)\}/g, function (m, d) { return a[+d] == null ? "" : String(a[+d]); }); }
    function xmarkIc(ok) { var s = el("span", "xmk " + (ok ? "qok" : "qko"), ok ? "✓" : "✗"); s.setAttribute("aria-hidden", "true"); return s; }
    function xvh(t) { return el("span", "vh", t); }

    function softDis(b, say) {
      Object.defineProperty(b, "disabled", { configurable: true, get: function () { return b.getAttribute("aria-disabled") === "true"; },
        set: function (v) { if (v) { b.setAttribute("aria-disabled", "true"); } else { b.removeAttribute("aria-disabled"); } } });
      b.addEventListener("click", function (ev) { if (b.disabled) { ev.stopImmediatePropagation(); say(); } });
      return b;
    }
    function sayIn(m, t) { m.textContent = ""; setTimeout(function () { m.textContent = t; }, 40); }
    function buildEx(box, q, k, htag, sfx) {
      var a = answers[k], locked = !!a, graded = qIdx.indexOf(k) >= 0, noMore = graded && !locked && exhausted();/*LZE{*/ lzeShow(k);/*}LZE*/
      var isPt = q.pt === 1 && typeof k === "number";
      var a11y = document.body.classList.contains("a11y"), narrow = !!(xnarrow && xnarrow.matches);
      var st = xs[k];
      if (locked) { st = { v: a.sel.slice(), sel: null }; } else if (!st || st.v.length !== xcount(q)) { st = xs[k] = xinit(q); }
      var txt = xtx[k] || (xtx[k] = []);
      var boxM = box; boxM.setAttribute("data-ex", "1"); boxM.exRe = function () { if (boxM.querySelector(".xbody")) { buildEx(boxM, q, k, htag, sfx); } };
      var maxT = isPt ? 1 : Math.max(1, q.tries || 1), used = xt[k] || 0;
      var ptN = isPt && !(PRE && PRE.ok === 1), hid = QUIZ && graded && !okNow();
      var marked = !ptN && (locked || !!xmk[k]), showMarks = marked && !hid;
      var dis = locked || noMore, n = xcount(q);
      box.innerHTML = "";
      var num = qIdx.indexOf(k) + 1, sq = window.CURIOSEA_PREVIEW && C.single && C.single.q;
      var ptn = typeof k === "number" && q.pt === 1 ? ptQ.indexOf(k) + 1 : 0;
      var kick = el("p", "qkicker", num > 0 ? L.question + " " + (sq ? sq.num + " " + L.of + " " + sq.total : num + " " + L.of + " " + qIdx.length) : ptn > 0 ? fillMsg(PL.ptKick, ptn, ptQ.length) : PL.review + " · " + PL.reviewHint);
      var h = el(htag, "qprompt", q.prompt); h.id = "qprompt" + sfx; h.tabIndex = -1;
      var hpr = q.promptRt ? CRT.get({ t: q.prompt, tRt: q.promptRt }, "t", 1000) : null;
      if (hpr) { h.textContent = ""; h.className += " rt"; h.appendChild(CRT.nodes(hpr, { inline: true })); }
      var mode = q.qtype === "cloze" ? (q.mode === "drag" && a11y ? "select" : q.mode) : q.qtype === "match" ? (a11y || narrow ? "dd" : q.mode) : "list";
      var hint = el("p", "qhint", L["xh_" + q.qtype + "_" + (a11y && mode === "list" ? "acc" : mode)] || "");
      hint.id = "qhint" + sfx;
      var body = el("div", "xbody x-" + q.qtype + " xm-" + mode + (dis ? " locked" : ""));
      body.setAttribute("role", "group"); body.setAttribute("aria-labelledby", "qprompt" + sfx); body.setAttribute("aria-describedby", "qhint" + sfx);
      function changed() { if (xmk[k]) { delete xmk[k]; } }
      function redo(fk) {
        var cur = fk || (document.activeElement && box.contains(document.activeElement) ? document.activeElement.getAttribute("data-xf") : null);
        buildEx(box, q, k, htag, sfx);
        if (cur) { var f = box.querySelector('[data-xf="' + cur + '"]'); if (f) { f.focus(); } else { var b0 = box.querySelector(".xbody [data-xf]:not([disabled])"); if (b0) { b0.focus(); } } }
      }
      function complete() {
        if (q.qtype === "order") { return true; }
        if (xwrite(q)) { for (var i = 0; i < n; i++) { if (!xnorm(txt[i], false)) { return false; } } return true; }
        return st.v.every(function (x) { return x >= 0; });
      }
      function selNow() { return xwrite(q) && !locked ? xtyped(q, txt) : st.v.slice(); }
      function mark(node, i, sel) {
        if (!showMarks) { return ""; }
        var ok = xright(q, sel || st.v, i); node.classList.add(ok ? "ok" : "ko"); node.appendChild(xmarkIc(ok));
        return ", " + (ok ? L.xOk : L.xKo);
      }
      var lastSel = locked ? a.sel : (xmk[k] ? xmk[k] : null);
      var drag = null;
      function dnd(node, data) { if (dis) { return; } node.draggable = true; node.addEventListener("dragstart", function (e) { drag = data; try { e.dataTransfer.setData("text/plain", "x"); e.dataTransfer.effectAllowed = "move"; } catch (er) {  } }); node.addEventListener("dragend", function () { drag = null; }); }
      function drop(node, fn) { if (dis) { return; } node.addEventListener("dragover", function (e) { if (drag) { e.preventDefault(); node.classList.add("over"); } }); node.addEventListener("dragleave", function () { node.classList.remove("over"); }); node.addEventListener("drop", function (e) { e.preventDefault(); node.classList.remove("over"); if (drag) { var d = drag; drag = null; fn(d); } }); }

      if (q.qtype === "cloze") {
        var words = q.words, order = xview(q), usedW = {};
        if (mode === "drag") { st.v.forEach(function (x) { if (x >= 0) { usedW[x] = 1; } }); }
        var place = function (wi, i) {
          var j = st.v.indexOf(wi); if (j >= 0) { st.v[j] = -1; }
          st.v[i] = wi; st.sel = null; changed();
          redo("g" + i); announce(xfill(L.xPlaced, words[wi], i + 1, n));
        };
        if (mode === "drag" && !locked) {
          var bank = el("div", "xbank"); bank.setAttribute("role", "group"); bank.setAttribute("aria-label", L.xWords);
          order.forEach(function (wi) {
            if (usedW[wi]) { var ph = el("span", "xchip used", words[wi]); ph.setAttribute("aria-hidden", "true"); bank.appendChild(ph); return; }
            var b = el("button", "xchip", words[wi]); b.type = "button"; b.setAttribute("data-xf", "w" + wi);
            b.setAttribute("aria-pressed", st.sel && st.sel.w === wi ? "true" : "false"); b.disabled = dis;
            b.addEventListener("click", function () { st.sel = st.sel && st.sel.w === wi ? null : { w: wi }; redo("w" + wi); announce(st.sel ? xfill(L.xPicked, words[wi]) : xfill(L.xUnpicked, words[wi])); });
            dnd(b, { w: wi, from: -1 });
            bank.appendChild(b);
          });
          drop(bank, function (d) { if (d.from >= 0) { st.v[d.from] = -1; changed(); redo(); announce(xfill(L.xRemoved, words[d.w])); } });
          body.appendChild(bank);
        }
        var p = el("p", "xtext");
        q.segs.forEach(function (seg, i) {
          if (seg) { p.appendChild(document.createTextNode(seg)); }
          if (i >= n) { return; }
          var lbl = xfill(L.xGap, i + 1, n), g;
          var b4 = seg.replace(/\s+/g, " ").replace(/^[\s\S]*[.!?…]\s+(?=\S)/, ""), af = String(q.segs[i + 1] || "").replace(/\s+/g, " ").replace(/([.!?])\s[\s\S]*$/, "$1"); if (b4.length > 70) { b4 = "…" + b4.slice(-70).replace(/^\S*\s/, ""); } if (af.length > 50) { af = af.slice(0, 50).replace(/\s\S*$/, "") + "…"; }
          var ctx = (b4.trim() + " … " + af.trim()).trim(), cid = "xcx" + sfx + "-" + i, gctx = function (c) { if (ctx.length > 3) { var cs = el("span", null, ctx); cs.id = cid; cs.hidden = true; body.appendChild(cs); c.setAttribute("aria-describedby", cid); } };
          if (mode === "drag") {
            var wv = st.v[i];
            g = el("button", "xgap" + (wv >= 0 ? " full" : "")); g.type = "button"; g.setAttribute("data-xf", "g" + i); g.disabled = dis; gctx(g);
            var gt = el("span", "xgt", wv >= 0 ? words[wv] : ""); g.appendChild(gt);
            var ms = locked || xmk[k] ? mark(g, i, lastSel) : "";
            g.setAttribute("aria-label", lbl + ", " + (wv >= 0 ? words[wv] : L.xEmpty) + ms);
            g.addEventListener("click", function () {
              if (st.sel && st.sel.w != null) { place(st.sel.w, i); return; }
              if (st.v[i] >= 0) { var w0 = st.v[i]; st.v[i] = -1; changed(); redo("g" + i); announce(xfill(L.xRemoved, words[w0])); return; }
              announce(L.xPickFirst);
            });
            if (wv >= 0) { dnd(g, { w: wv, from: i }); }
            drop(g, function (d) { if (d.from >= 0) { var o = st.v[i]; st.v[i] = d.w; st.v[d.from] = o; changed(); redo(); announce(xfill(L.xPlaced, words[d.w], i + 1, n)); } else { place(d.w, i); } });
          } else if (mode === "select") {
            g = el("span", "xgapw");
            var s = el("select", "xsel"); s.setAttribute("aria-label", lbl); s.setAttribute("data-xf", "g" + i); s.disabled = dis; gctx(s);
            var o0 = el("option", null, L.xChoose); o0.value = "-1"; s.appendChild(o0);
            order.forEach(function (wi) { var o = el("option", null, words[wi]); o.value = String(wi); if (st.v[i] === wi) { o.selected = true; } s.appendChild(o); });
            s.addEventListener("change", function () { st.v[i] = +s.value; if (xmk[k]) { changed(); redo("g" + i); } else { checkBtn.disabled = !complete(); } });
            g.appendChild(s);
            if (locked || xmk[k]) { var ms2 = mark(g, i, lastSel); if (ms2) { s.setAttribute("aria-label", lbl + ms2); } }
          } else {
            g = el("span", "xgapw");
            var inp = el("input", "xin"); inp.type = "text"; inp.setAttribute("aria-label", lbl); inp.setAttribute("data-xf", "g" + i); gctx(inp);
            inp.autocomplete = "off"; inp.spellcheck = false; inp.maxLength = 100; inp.disabled = dis;
            inp.size = Math.min(30, Math.max(6, q.blanks[i].reduce(function (m, b) { return Math.max(m, b.length); }, 0) + 2));
            inp.value = locked ? (txt[i] != null && txt[i] !== "" ? txt[i] : (a.sel[i] >= 0 ? q.blanks[i][a.sel[i]] : "")) : (txt[i] || "");
            inp.addEventListener("input", function () { txt[i] = inp.value; if (xmk[k]) { delete xmk[k]; g.classList.remove("ok", "ko"); var mk = g.querySelector(".xmk"); if (mk) { mk.remove(); } inp.setAttribute("aria-label", lbl); } checkBtn.disabled = !complete(); });
            inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !checkBtn.disabled) { e.preventDefault(); checkBtn.click(); } });
            g.appendChild(inp);
            if (locked || xmk[k]) { var ms3 = mark(g, i, lastSel); if (ms3) { inp.setAttribute("aria-label", lbl + ms3); } }
          }
          p.appendChild(g);
        });
        body.appendChild(p);
      }

      if (q.qtype === "order") {
        var ol = el("ol", "xorder");
        var move = function (from, to) {
          if (to < 0 || to >= n || from === to) { return; }
          var it = st.v.splice(from, 1)[0]; st.v.splice(to, 0, it); changed();
          return it;
        };
        st.v.forEach(function (it, pos) {
          var item = q.items[it], li = el("li", "xitem");
          var nb = el("span", "xnum", String(pos + 1)); nb.setAttribute("aria-hidden", "true"); li.appendChild(nb);
          if (item.img) { li.appendChild(pic(item.img, "ximg")); }
          li.appendChild(el("span", "xtx", item.text));
          var ms = locked || xmk[k] ? mark(li, pos, lastSel) : "";
          if (ms) { li.appendChild(xvh(ms.replace(/^, /, ". "))); }
          if (!locked) {
            var ar = el("span", "xarrs");
            [["up", -1, "▲", L.xUp], ["down", 1, "▼", L.xDown]].forEach(function (d) {
              var b = el("button", "xarr " + d[0]); b.type = "button"; b.setAttribute("data-xf", d[0] + it);
              var gl = el("span", null, d[2]); gl.setAttribute("aria-hidden", "true"); b.appendChild(gl);
              b.setAttribute("aria-label", xfill(d[3], xlabel(item)));
              var off = dis || pos + d[1] < 0 || pos + d[1] >= n; if (off) { b.setAttribute("aria-disabled", "true"); }
              b.addEventListener("click", function () {
                if (b.getAttribute("aria-disabled") === "true") { return; }
                var to = st.v.indexOf(it) + d[1]; move(st.v.indexOf(it), to);
                redo(d[0] + it); announce(xfill(L.xMoved, xlabel(item), to + 1, n));
              });
              ar.appendChild(b);
            });
            li.appendChild(ar);
            dnd(li, { it: it });
            drop(li, function (d) { if (d.it == null) { return; } var to = st.v.indexOf(it); move(st.v.indexOf(d.it), to); redo(); announce(xfill(L.xMoved, xlabel(q.items[d.it]), to + 1, n)); });
          }
          ol.appendChild(li);
        });
        body.appendChild(ol);
      }

      if (q.qtype === "match") {
        var ro = xview(q);
        var pairOf = function (j) { return st.v.indexOf(j); };
        var link = function (i, j) {
          var o = pairOf(j); if (o >= 0) { st.v[o] = -1; }
          st.v[i] = j; st.sel = null; changed();
          return xfill(L.xLinked, xmatchText(q, "l", i), xmatchText(q, "r", j));
        };
        var badge = function (i) { var b = el("span", "xbadge xc" + (i % 8), String(i + 1)); b.setAttribute("aria-hidden", "true"); return b; };
        var face = function (node, side, i) { var pr = q.pairs[i], im = side === "l" ? pr.li : pr.ri, t = side === "l" ? pr.l : pr.r; if (im) { node.appendChild(pic(im, "ximg")); } if (t) { node.appendChild(el("span", "xtx", t)); } };
        if (mode === "dd") {
          var rows = el("div", "xdd");
          var ddUsed = function () {
            [].forEach.call(rows.querySelectorAll("select"), function (s1, i) { [].forEach.call(s1.options, function (o) { var j = +o.value; if (j < 0) { return; } var ow = pairOf(j), u = ow >= 0 && ow !== i; o.disabled = u; o.textContent = xmatchText(q, "r", j) + (u ? " (" + PL.xUsed + ")" : ""); }); });
          };
          for (var i0 = 0; i0 < n; i0++) {
            (function (i) {
              var row = el("div", "xddrow"), lab = el("label", "xcon"); lab.setAttribute("for", "xdd" + sfx + "-" + i);
              face(lab, "l", i); row.appendChild(lab);
              var w = el("span", "xgapw"), s = el("select", "xsel"); s.id = "xdd" + sfx + "-" + i; s.setAttribute("data-xf", "d" + i); s.disabled = dis;
              var o0 = el("option", null, L.xChoose); o0.value = "-1"; s.appendChild(o0);
              ro.forEach(function (j) { var o = el("option", null, xmatchText(q, "r", j)); o.value = String(j); if (st.v[i] === j) { o.selected = true; } s.appendChild(o); });
              s.addEventListener("change", function () {
                var j = +s.value, o2 = j >= 0 ? pairOf(j) : -1, was = !!xmk[k];
                if (o2 >= 0 && o2 !== i) { s.value = String(st.v[i]); return; }
                st.v[i] = j; changed();
                if (was) { redo("d" + i); } else { ddUsed(); checkBtn.disabled = !complete(); msg.textContent = ""; }
              });
              w.appendChild(s); row.appendChild(w);
              if (locked || xmk[k]) { var ms = mark(w, i, lastSel); if (ms) { s.setAttribute("aria-describedby", "xdm" + sfx + "-" + i); var vh = xvh(ms.replace(/^, /, "")); vh.id = "xdm" + sfx + "-" + i; w.appendChild(vh); } }
              rows.appendChild(row);
            })(i0);
          }
          if (!dis) { ddUsed(); }
          body.appendChild(rows);
        } else if (mode === "box") {
          var grid = el("div", "xboxes");
          for (var i1 = 0; i1 < n; i1++) {
            (function (i) {
              var row = el("div", "xbrow"), con = el("div", "xcon"); face(con, "l", i); row.appendChild(con);
              var j = st.v[i], bx = el("button", "xbox" + (j >= 0 ? " full" : "")); bx.type = "button"; bx.setAttribute("data-xf", "b" + i); bx.disabled = dis;
              if (j >= 0) { face(bx, "r", j); }
              var ms = locked || xmk[k] ? mark(bx, i, lastSel) : "";
              bx.setAttribute("aria-label", xfill(L.xBoxFor, xmatchText(q, "l", i)) + ", " + (j >= 0 ? xmatchText(q, "r", j) : L.xEmpty) + ms);
              bx.addEventListener("click", function () {
                if (st.sel && st.sel.r != null) { var t = link(i, st.sel.r); redo("b" + i); announce(t); return; }
                if (st.v[i] >= 0) { var r0 = st.v[i]; st.v[i] = -1; changed(); redo("b" + i); announce(xfill(L.xRemoved, xmatchText(q, "r", r0))); return; }
                announce(L.xPickFirstR);
              });
              if (j >= 0) { dnd(bx, { r: j, from: i }); }
              drop(bx, function (d) { if (d.r == null) { return; } var o = st.v[i]; if (d.from >= 0) { st.v[d.from] = o; st.v[i] = d.r; changed(); redo(); announce(xfill(L.xLinked, xmatchText(q, "l", i), xmatchText(q, "r", d.r))); } else { var t2 = link(i, d.r); redo(); announce(t2); } });
              row.appendChild(bx); grid.appendChild(row);
            })(i1);
          }
          body.appendChild(grid);
          if (!locked) {
            var rb = el("div", "xbank"); rb.setAttribute("role", "group"); rb.setAttribute("aria-label", L.xDefs);
            ro.forEach(function (j) {
              if (pairOf(j) >= 0) { return; }
              var c = el("button", "xchip"); c.type = "button"; c.setAttribute("data-xf", "r" + j); c.disabled = dis; face(c, "r", j);
              c.setAttribute("aria-pressed", st.sel && st.sel.r === j ? "true" : "false");
              c.addEventListener("click", function () { st.sel = st.sel && st.sel.r === j ? null : { r: j }; redo("r" + j); announce(st.sel ? xfill(L.xPickedR, xmatchText(q, "r", j)) : xfill(L.xUnpicked, xmatchText(q, "r", j))); });
              dnd(c, { r: j, from: -1 });
              rb.appendChild(c);
            });
            drop(rb, function (d) { if (d.from >= 0) { st.v[d.from] = -1; changed(); redo(); announce(xfill(L.xRemoved, xmatchText(q, "r", d.r))); } });
            if (rb.children.length) { body.appendChild(rb); }
          }
        } else {
          var wrap = el("div", "xlines"), colL = el("div", "xcol l"), colR = el("div", "xcol r");
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "xsvg"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
          var btnL = [], btnR = [];
          var pick = function (side, i) {
            var other = side === "l" ? "r" : "l";
            if (st.sel && st.sel[other] != null) { var t = side === "l" ? link(i, st.sel.r) : link(st.sel.l, i); redo(side + i); announce(t); return; }
            var paired = side === "l" ? st.v[i] >= 0 : pairOf(i) >= 0;
            if (paired && !(st.sel && st.sel[side] === i)) { var li2 = side === "l" ? i : pairOf(i), rj = st.v[li2]; st.v[li2] = -1; st.sel = null; changed(); redo(side + i); announce(xfill(L.xUnlinked, xmatchText(q, "l", li2), xmatchText(q, "r", rj))); return; }
            if (st.sel && st.sel[side] === i) { st.sel = null; redo(side + i); announce(xfill(L.xUnpicked, xmatchText(q, side, i))); return; }
            st.sel = {}; st.sel[side] = i; redo(side + i); announce(xfill(side === "l" ? L.xPickedL : L.xPickedR, xmatchText(q, side, i)));
          };
          for (var i2 = 0; i2 < n; i2++) {
            (function (i) {
              var b = el("button", "xl"); b.type = "button"; b.setAttribute("data-xf", "l" + i); b.disabled = dis;
              var j = st.v[i]; if (j >= 0) { b.appendChild(badge(i)); b.classList.add("paired", "xc" + (i % 8)); }
              face(b, "l", i);
              b.setAttribute("aria-pressed", st.sel && st.sel.l === i ? "true" : "false");
              var ms = locked || xmk[k] ? mark(b, i, lastSel) : "";
              if (j >= 0) { b.appendChild(xvh(", " + xfill(L.xWith, xmatchText(q, "r", j)) + ms)); }
              b.addEventListener("click", function () { pick("l", i); });
              colL.appendChild(b); btnL[i] = b;
            })(i2);
          }
          ro.forEach(function (j) {
            var b = el("button", "xr"); b.type = "button"; b.setAttribute("data-xf", "r" + j); b.disabled = dis;
            var i = pairOf(j); if (i >= 0) { b.appendChild(badge(i)); b.classList.add("paired", "xc" + (i % 8)); }
            face(b, "r", j);
            b.setAttribute("aria-pressed", st.sel && st.sel.r === j ? "true" : "false");
            if (i >= 0) { b.appendChild(xvh(", " + xfill(L.xWith, xmatchText(q, "l", i)))); }
            b.addEventListener("click", function () { pick("r", j); });
            colR.appendChild(b); btnR[j] = b;
          });
          wrap.appendChild(colL); wrap.appendChild(svg); wrap.appendChild(colR);
          body.appendChild(wrap);
          var drawLines = function () {
            while (svg.firstChild) { svg.removeChild(svg.firstChild); }
            var wr = svg.getBoundingClientRect(); if (!wr.width) { return; }
            svg.setAttribute("viewBox", "0 0 " + Math.round(wr.width) + " " + Math.round(wr.height));
            st.v.forEach(function (j, i) {
              if (j < 0 || !btnL[i] || !btnR[j]) { return; }
              var a1 = btnL[i].getBoundingClientRect(), b1 = btnR[j].getBoundingClientRect();
              var y1 = a1.top + a1.height / 2 - wr.top, y2 = b1.top + b1.height / 2 - wr.top, x2 = wr.width;
              var pth = document.createElementNS("http://www.w3.org/2000/svg", "path");
              pth.setAttribute("d", "M0 " + y1.toFixed(1) + " C" + (x2 / 2).toFixed(1) + " " + y1.toFixed(1) + " " + (x2 / 2).toFixed(1) + " " + y2.toFixed(1) + " " + x2.toFixed(1) + " " + y2.toFixed(1));
              pth.setAttribute("class", "xc" + (i % 8)); svg.appendChild(pth);
            });
          };
          requestAnimationFrame(drawLines);
          if (window.ResizeObserver) { new ResizeObserver(function () { if (wrap.isConnected) { drawLines(); } }).observe(wrap); }
        }
        if (xnarrow && xnarrow.addEventListener && !box._xmq) {
          box._xmq = function () { if (!box.isConnected || !box.querySelector(".x-match")) { return; } var had = box.contains(document.activeElement); redo();
            if (had && !box.contains(document.activeElement)) { var ht = box.querySelector("h2,h3"); if (ht) { if (!ht.hasAttribute("tabindex")) { ht.tabIndex = -1; } ht.classList.add("pfoc"); ht.focus({ preventScroll: true }); } } };
          xnarrow.addEventListener("change", box._xmq);
        }
      }

      var actions = el("div", "qactions");
      var checkBtn = softDis(el("button", "qbtn", isPt ? PL.ptAnswer : L.check), function () { sayIn(msg, complete() ? PL.xChange : L.xComplete); }); checkBtn.type = "button"; checkBtn.disabled = !complete() || !!xmk[k];
      var resetBtn = el("button", "qbtn ghost xreset", L.xReset); resetBtn.type = "button";
      var msg = el("span", "qmsg"); msg.setAttribute("aria-live", "polite");
      if (!locked && !noMore) { actions.appendChild(checkBtn); actions.appendChild(resetBtn); }
      if (noMore) { msg.textContent = PL.qiNoMore; }
      actions.appendChild(msg);
      resetBtn.addEventListener("click", function () {
        xs[k] = xinit(q); xtx[k] = []; delete xmk[k];
        redo(); var f = box.querySelector(".xbody [data-xf]:not([disabled])"); if (f) { f.focus(); }
        announce(L.xResetDone);
      });
      checkBtn.addEventListener("click", function () {
        if (!complete()) { msg.textContent = L.xComplete; return; }
        var sel = selNow();
        var ok = xok(q, sel);
        if (ok || used + 1 >= maxT) { answers[k] = xans(q, sel);/*LZE{*/ lzeRec(q, k, answers[k]);/*}LZE*/ delete xt[k]; delete xmk[k]; delete xs[k]; }
        else { xt[k] = used + 1; xmk[k] = sel; }
        buildEx(box, q, k, htag, sfx);
        updateNav(); paintProgress(); save();
        var f = box.querySelector(".qfb");
        announce(f ? [].map.call(f.querySelectorAll("b,.qfb > span:not(.qok):not(.qko),.xleft"), function (nn) { return nn.textContent.replace(/^[✓✗]\s*/, "").trim(); }).filter(Boolean).join(" ") : "");
        if (f) { f.setAttribute("tabindex", "-1"); f.focus(); }
      });
      var fbBox = el("div");
      (function paintFb() {
        if (locked && ptN) { var pb = el("div", "qfb pt"); pb.appendChild(el("b", null, PL.ptSaved)); pb.appendChild(el("span", null, PL.ptSavedHint)); fbBox.appendChild(pb); return; }
        var wrong = !locked && xmk[k];
        if (!locked && !wrong) { return; }
        var ok = locked && a.ok, fb = el("div", "qfb " + (ok ? "ok" : "ko"));
        var bi = el("span", ok ? "qok" : "qko", ok ? "✓" : "✗"); bi.setAttribute("aria-hidden", "true");
        var bt = el("b", null, ok ? L.correct : L.incorrect); bt.insertBefore(bi, bt.firstChild); fb.appendChild(bt);
        var t = ok ? q.fbOk : hid ? "" : q.fbKo;
        if (t) { fb.appendChild(rtEl("span", null, t, ok ? q.fbOkRt : q.fbKoRt)); }
        if (wrong) { var left = maxT - used; fb.appendChild(el("span", "xleft", left === 1 ? L.xLeft1 : xfill(L.xLeftN, left))); }
        var fim = ok ? q.fbOkImg : hid ? null : q.fbKoImg;
        if (fim && (locked || wrong)) { fb.className += " has-img"; fb.appendChild(pic(fim, "fbimg")); }
        fbBox.appendChild(fb);
        if (locked && !ok && !hid) {
          var sol = el("div", "xsol"); sol.appendChild(el("p", "xsolh", L.rightAnswer));
          if (q.qtype === "cloze") {
            var sp = el("p", "xtext");
            q.segs.forEach(function (seg, i) { if (seg) { sp.appendChild(document.createTextNode(seg)); } if (i < n) { sp.appendChild(el("b", null, q.blanks[i][0])); } });
            sol.appendChild(sp);
          } else if (q.qtype === "order") {
            var so = el("ol"); q.items.forEach(function (it) { so.appendChild(el("li", null, xlabel(it))); }); sol.appendChild(so);
          } else {
            var su = el("ul"); q.pairs.forEach(function (pr, i) { su.appendChild(el("li", null, xmatchText(q, "l", i) + " → " + xmatchText(q, "r", i))); }); sol.appendChild(su);
          }
          fbBox.appendChild(sol);
        }
      })();
      var qdx = qdCol(box, q, k);
      if (qdx) { qdx.appendChild(kick); qdx.appendChild(h); qdx.appendChild(hint); box = qdx; }
      else if (q.img) {
        var head = el("div", "qhead"), qt = el("div", "qtext"), fig = el("div", "qpic");
        qt.appendChild(kick); qt.appendChild(h); qt.appendChild(hint);
        fig.appendChild(pic(q.img, "qimg"));
        head.appendChild(qt); head.appendChild(fig);
        box.appendChild(head);
      } else { box.appendChild(kick); box.appendChild(h); box.appendChild(hint); }
      box.appendChild(body); box.appendChild(actions); box.appendChild(fbBox);/*LZD{*/
      if (QE) { qeNote(box, k); }/*}LZD*/
    }

    function renderIntro(k) {
      var q = S[k];
      qpanel.innerHTML = "";
      qpanel.className = "qi";
      var col = el("div", "qicol");
      var eb = PL.qiEyebrow;
      if (QUIZ && attempt > 1 && !exhausted()) { eb += " · " + (maxAttempts ? fillMsg(PL.qiTry, attempt, maxAttempts) : PL.qiTryN.replace("{n}", String(attempt))); }
      col.appendChild(el("p", "qikick", eb));
      var h = el("h2", "qprompt qititle", q.title || PL.qiTitle); h.tabIndex = -1;
      col.appendChild(h);
      if (q.text) { col.appendChild(el("p", "qitext", q.text)); }
      var act = el("div", "qactions");
      if (exhausted()) { act.appendChild(el("p", "qmsg", PL.qiNoMore)); }
      else {
        var b = arrBtn("qbtn qistart", PL.qiStart); b.type = "button";
        b.addEventListener("click", function () { go(1); });
        act.appendChild(b);
      }
      col.appendChild(act);
      var n = window.CURIOSEA_PREVIEW && C.single && C.single.qn != null ? C.single.qn : qIdx.length;
      var ul = el("ul", "qilist"); ul.setAttribute("aria-label", PL.qiList);
      [["#", n === 1 ? PL.qiN1 : PL.qiN.replace("{n}", String(n))], ["%", PL.qiPass.replace("{n}", String(passScore))],
        [maxAttempts ? String(maxAttempts) : "\u221e", maxAttempts ? PL.qiAtt.replace("{n}", String(maxAttempts)) : PL.qiAttInf],
        ["\u2713", keepBest ? PL.qiKeepBest : PL.qiKeepLast]].forEach(function (r) {
        var li = el("li"); var dot = el("span", "qidot" + (r[0] === "\u2013" ? " qidash" : ""), r[0]); dot.setAttribute("aria-hidden", "true");
        li.appendChild(dot); li.appendChild(el("span", null, r[1])); ul.appendChild(li);
      });
      qpanel.appendChild(col); qpanel.appendChild(ul);
    }

    function firstPending() { var cs = countedSlides(); for (var j = 0; j < cs.length; j++) { if (!viewed[cs[j]]) { return Math.min(cs[j], gate()); } } return -1; }
    function secFirst(sc) { for (var k = 0; k < N; k++) { if (secOf(k) === sc && branchOk(k)) { return k; } } return -1; }
    function secSeen(sc) { var any = false; for (var k = 0; k < N; k++) { if (secOf(k) === sc && branchOk(k)) { any = true; if (!viewed[k]) { return false; } } } return any; }
    function curSec() { var cs = countedSlides(); for (var j = 0; j < cs.length; j++) { if (!viewed[cs[j]] && secOf(cs[j]) >= 0) { return secOf(cs[j]); } } return -1; }
    function allMsgOf(r) {
      if (!r.miss || !r.miss.length) { return PL.allMsg; }
      var n = r.miss.map(function (sc) { return quoted(secName(sc)); }), x = n.length > 1 ? n.slice(0, -1).join(", ") + PL.itAnd + n[n.length - 1] : n[0];
      return (n.length > 1 ? PL.allMissN : PL.allMiss1).replace("{x}", x);
    }
    function secName(sc) { return C.secs && C.secs[sc] != null ? String(C.secs[sc]) : L.page + " " + (sc + 1); }
    function quoted(x) { return C.lang === "en" ? "\u201c" + x + "\u201d" : "«" + x + "»"; }
    function fx(t, x, y) { return t.replace(/\{([xy])\}/g, function (m0, c) { return c === "x" ? x : (y == null ? m0 : y); }); }
    function joinNames(list) { var q = list.map(quoted); return q.length < 2 ? q.join("") : q.slice(0, -1).join(", ") + PL.itAnd + q[q.length - 1]; }
    function secState(sc, cur) {
      if (superada(sc)) { return "sup"; }
      if (sc === cur) { return "cur"; }
      if (secSeen(sc)) { return "ok"; }
      if (seq && cur >= 0 && sc > cur) { return "lk"; }
      return "pe";
    }
    var IC_BOOK = ["M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0", "M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0", "M3 6v13", "M12 6v13", "M21 6v13"], IC_CHECK = ["M5 12l5 5l10 -10"], IC_LOCK = ["M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z", "M8 11v-4a4 4 0 1 1 8 0v4"];
    function uiIcon(name, cls) {
      var D = { chk: [["M5 12.5l4.5 4.5L19 7.5"], "3"], chl: [["M14 6l-6 6 6 6"], "2.4"], chr: [["M10 6l6 6-6 6"], "2.4"], flip: [["M20 11a8 8 0 1 0-2.3 5.7", "M20 4v7h-7"], "2.2"] }[name];
      var s2 = pathIcon(D[0], cls); s2.setAttribute("stroke-width", D[1]); return s2;
    }
    function arw(ch) { var a = el("span", "arw" + (ch === "\u2192" || ch === "\u2197" ? " arwf" : ch === "\u2190" ? " arwb" : ""), ch); a.setAttribute("aria-hidden", "true"); return a; }
    function arwBtn(cls, label, ch, before) {
      var b = el("button", cls); b.type = "button";
      if (before) { b.appendChild(arw(ch)); b.appendChild(document.createTextNode(" " + label)); } else { b.appendChild(document.createTextNode(label + " ")); b.appendChild(arw(ch)); }
      return b;
    }
    function pathIcon(d, cls) {
      var s2 = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" });
      if (cls) { s2.setAttribute("class", cls); }
      d.forEach(function (x) { s2.appendChild(svgEl("path", { d: x })); });
      return s2;
    }
    function secIcon(sc) { var o = C.pre && typeof C.pre === "object" ? C.pre : C.six && typeof C.six === "object" ? C.six : null, n = o && Array.isArray(o.ic) ? o.ic[sc] : null; return (n && svgIcon(n)) || pathIcon(IC_BOOK); }
    var SPLIT = { 1: [1], 2: [2], 3: [3], 4: [4], 5: [5], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [5, 4], 10: [5, 5] };
    function splitRows(n) { if (SPLIT[n]) { return SPLIT[n]; } var r = []; for (var t = n; t > 0; t -= 4) { r.push(Math.min(4, t)); } return r; }
    function two(n) { return (n < 10 ? "0" : "") + n; }
    function cardText(st) {
      if (st === "sup") { return { stat: PL.itSup, act: PL.itOk, sr: PL.itSupSr }; }
      if (st === "ok") { return { stat: PL.itSeen, act: PL.itOk, sr: PL.itOkSr }; }
      if (st === "cur") { return { lab: PL.itCur, sr: PL.itCur }; }
      if (st === "lk") { return { lab: PL.itLockLbl, sr: PL.itLockSr }; }
      return { act: PL.itPend, sr: PL.itPend };
    }
    var IC_ARROW = ["M5 12h14", "M13 6l6 6l-6 6"], IC_PIN = ["M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"];
    var IC_REDO = ["M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4", "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"];
    function arrBtn(cls, label) { var b = el("button", cls, label), a = el("span", "arr"); a.setAttribute("aria-hidden", "true"); a.appendChild(pathIcon(IC_ARROW)); b.appendChild(a); return b; }
    function buildSecIndex(box, m) {
      var a11y = document.body.classList.contains("a11y");
      var hd = el("div", "ithd"), tx = el("div", "ittx");
      var h = el(m.h3 ? "h3" : "h2", "qprompt ittitle", m.title); h.tabIndex = -1; tx.appendChild(h);
      if (m.sub) { tx.appendChild(el("p", "itsub", m.sub)); }
      hd.appendChild(tx);
      var go = null;
      if (m.btn) {
        go = m.btn.back ? arwBtn("qbtn itgo", a11y ? m.btn.a11yLabel : m.btn.label, "\u2190", true) : el("button", "qbtn itgo", a11y ? m.btn.a11yLabel : m.btn.label); go.type = "button";
        go.addEventListener("click", m.btn.run);
        if (!a11y && m.btn.noArrow) { go.classList.add("noarr"); hd.appendChild(go); }
        else if (!a11y) { var ga = el("span", "arr"); ga.setAttribute("aria-hidden", "true"); ga.appendChild(pathIcon(IC_ARROW)); go.appendChild(ga); hd.appendChild(go); }
      }
      box.appendChild(hd);
      var msg = el("p", "vh itmsg"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
      if (m.say) { setTimeout(function () { if (document.contains(msg)) { msg.textContent = m.say; } }, 350); }
      var msgT = 0, lkT = 0, lkEl = null;
      function lockBack() { if (lkEl) { lkEl.textContent = lkEl.getAttribute("data-lab") || PL.itLockLbl; lkEl.parentNode.classList.remove("flash"); lkEl = null; } }
      function click(it, b) {
        if (it.st === "lk") {
          var miss = m.items.slice(0, m.items.indexOf(it)).filter(function (x) { return !superada(x.sc) && !secSeen(x.sc); }).map(function (x) { return secName(x.sc); });
          msg.textContent = ""; clearTimeout(msgT); clearTimeout(lkT); lockBack();
          var me = document.activeElement;
          setTimeout(function () { if (me && me.focus && document.contains(me)) { try { me.focus({ preventScroll: true }); } catch (e) {  } } }, 80);
          var tag = b && b.querySelector(a11y ? ".es" : ".itfoot.lab > span");
          if (tag) { tag.setAttribute("data-lab", tag.textContent); tag.textContent = PL.itLockShort; tag.parentNode.classList.add("flash"); lkEl = tag; lkT = setTimeout(lockBack, 4000); }
          msgT = setTimeout(function () { msg.textContent = miss.length ? fx(PL.itLockNow, secName(it.sc), miss[0]) : fx(PL.itLockedEnd, secName(it.sc)); }, 30);
          return;
        }
        var r0 = m.go(it.sc);
        if (typeof r0 === "string") {
          msg.textContent = ""; clearTimeout(msgT); msgT = setTimeout(function () { msg.textContent = r0; }, 30);
          clearTimeout(lkT); lockBack();
          var tg0 = b && b.querySelector(a11y ? ".es" : ".itfoot.lab > span");
          if (tg0) { tg0.setAttribute("data-lab", tg0.textContent); tg0.textContent = r0.replace(/\.$/, ""); tg0.parentNode.classList.add("flash"); lkEl = tg0; lkT = setTimeout(lockBack, 4000); }
          var tgo = go && document.contains(go) ? go : document.querySelector("#vpage .vcont");
          if (tgo) { setTimeout(function () { try { tgo.focus(); } catch (e) {  } }, 60); }
        }
      }

      if (a11y) {
        if (go) { go.classList.add("ita11ygo"); box.appendChild(go); }
        box.appendChild(msg);
        m.a11yLists.forEach(function (g) {
          var its = m.items.filter(function (it) { return g.sts.indexOf(it.st) >= 0; });
          if (!its.length) { return; }
          var gh = el(m.h3 ? "h4" : "h3", "itgh", g.title), ul = el("ul", "itl");
          box.appendChild(gh); box.appendChild(ul);
          its.forEach(function (it) {
            var li = el("li"), b = el("button", "itli " + it.st); b.type = "button";
            if (it.st === "cur") { b.setAttribute("aria-current", "step"); }
            if (it.st === "lk") { b.setAttribute("aria-disabled", "true"); }
            b.appendChild(el("span", "nn", (it.sc + 1) + ".")); b.appendChild(el("span", "ti2", secName(it.sc)));
            b.appendChild(el("span", "vh", ": "));
            var es0 = el("span", "es"); if (it.st === "sup" && it.stat === PL.ixSup) { es0.appendChild(pathIcon(IC_CHECK, "esck")); } es0.appendChild(document.createTextNode(m.a11yState(it))); b.appendChild(es0);
            b.addEventListener("click", function () { click(it, b); });
            li.appendChild(b); ul.appendChild(li);
          });
        });
        return;
      }
      hd.appendChild(msg);
      var n = m.items.length, k0 = 0, big = n <= 3, cols = 1, pages = [];
      for (var pg0 = 0; pg0 < n; pg0 += 8) { pages.push(Math.min(8, n - pg0)); }
      if (n <= 8) { pages = [n]; }
      var paged = pages.length > 1;
      function rowsOf(cnt) { return paged ? (cnt <= 4 ? [cnt] : [4, cnt - 4]) : splitRows(cnt); }
      pages.forEach(function (bn) { rowsOf(bn).forEach(function (c) { cols = Math.max(cols, c); }); });
      var curPos = 0; m.items.forEach(function (it, i9) { if (it.st === "cur") { curPos = i9; } });
      var page = paged ? Math.floor(curPos / 8) : 0, lists = [];
      var grid = el("div", "itgrid n" + Math.min(n, 13) + (big ? " big" : "") + (paged ? " paged" : "") + (m.listLabel === PL.rsAll && n <= 3 ? " rsfew" : ""));
      grid.style.setProperty("--cols", String(cols));
      pages.forEach(function (bn, bi) {
        var list = el("div", "itlist" + (paged ? " itpage" + (bi === page ? " on" : "") : "")); list.setAttribute("role", "list");
        list.setAttribute("aria-label", (m.listLabel || PL.itList) + (paged ? " · " + PL.pgOf.replace("{n}", String(bi + 1)).replace("{t}", String(pages.length)) : ""));
        list.style.setProperty("--rows", String(rowsOf(bn).length)); lists.push(list);
        rowsOf(bn).forEach(function (cnt) {
          var row = el("div", "itrow"); row.setAttribute("role", "presentation");
          for (var j = 0; j < cnt; j++) {
            (function (it) {
              var tt = cardText(it.st), stat = it.stat !== undefined ? it.stat : tt.stat, act = it.act !== undefined ? it.act : tt.act, lab = it.lab !== undefined ? it.lab : tt.lab;
              var wrapLi = el("div", "itli0"), b = el("button", "itcd " + it.st); b.type = "button";
              wrapLi.setAttribute("role", "listitem");
              if (it.st === "cur") { b.setAttribute("aria-current", "step"); }
              if (it.st === "lk") { b.setAttribute("aria-disabled", "true"); }
              b.style.setProperty("--d", Math.min(80 + (k0 - 1) * 35, 420) + "ms");
              var top = el("span", "ittop"), ic = el("span", "itn"); ic.setAttribute("aria-hidden", "true");
              ic.appendChild(secIcon(it.sc)); top.appendChild(ic);
              var num = el("span", "itnum"); num.setAttribute("aria-hidden", "true");
              num.appendChild(document.createTextNode(two(it.sc + 1)));
              if (it.st === "lk") { num.appendChild(pathIcon(IC_LOCK, "itlock")); }
              top.appendChild(num); b.appendChild(top);
              b.appendChild(el("span", "itt", secName(it.sc)));
              if (stat) { var sl = el("span", "itst " + (it.statCls || "good")); sl.setAttribute("aria-hidden", "true"); if (/^good\b/.test(it.statCls || "good")) { sl.appendChild(pathIcon(IC_CHECK)); } sl.appendChild(el("span", null, stat)); b.appendChild(sl); }
              var foot = el("span", "itfoot"); foot.setAttribute("aria-hidden", "true");
              if (act) { foot.className = "itfoot act"; foot.appendChild(el("span", null, act)); var fa = el("span", "arr"); fa.appendChild(pathIcon(IC_ARROW)); foot.appendChild(fa); }
              else if (lab) { foot.className = "itfoot lab " + it.st; if (it.st === "cur") { foot.appendChild(pathIcon(IC_PIN, "pin")); } foot.appendChild(el("span", null, lab)); }
              b.appendChild(foot);
              b.appendChild(el("span", "vh", (it.sc + 1) + ". " + secName(it.sc) + ", " + (it.sr || tt.sr)));
              b.querySelector(".itt").setAttribute("aria-hidden", "true");
              b.addEventListener("click", function () { click(it, b); });
              wrapLi.appendChild(b); row.appendChild(wrapLi);
            })(m.items[k0++]);
          }
          list.appendChild(row);
        });
        grid.appendChild(list);
      });
      box.appendChild(grid);
      if (paged) {
        var pager = el("div", "itpager"), pv = el("button", "itpg prev"), pt = el("span", "itpgt"), nx = el("button", "itpg next");
        pv.type = nx.type = "button"; pv.setAttribute("aria-label", PL.pgPrev); nx.setAttribute("aria-label", PL.pgNext);
        pv.appendChild(pathIcon(["M19 12h-14", "M11 6l-6 6l6 6"])); nx.appendChild(pathIcon(IC_ARROW));
        pt.setAttribute("role", "status"); pt.setAttribute("aria-live", "polite");
        pager.appendChild(pv); pager.appendChild(pt); pager.appendChild(nx); box.appendChild(pager);
        var setPage = function (p2, byUser) {
          page = Math.max(0, Math.min(pages.length - 1, p2));
          lists.forEach(function (l, i8) { l.classList.toggle("on", i8 === page); });
          pt.textContent = PL.pgOf.replace("{n}", String(page + 1)).replace("{t}", String(pages.length));
          pv.disabled = page === 0; nx.disabled = page === pages.length - 1;
          pv.classList.toggle("more", !pv.disabled); nx.classList.toggle("more", !nx.disabled);
          if (byUser && document.activeElement && document.activeElement.disabled) { (pv.disabled ? nx : pv).focus(); }
        };
        pv.addEventListener("click", function () { setPage(page - 1, true); });
        nx.addEventListener("click", function () { setPage(page + 1, true); });
        setPage(page, false);
      }
    }
    var uidN = 0;
    function goSection(sc) {
      var k = secFirst(sc);
      if (k < 0) { return; }
      if (sc === curSec()) { var fp = firstPending(); if (fp >= 0 && secOf(fp) === sc) { k = fp; } }
      var g = gate();
      if (k > g && !(PRE && optional(k))) {
        if (PRE && !ptRes && S[g] && S[g].type === "question" && S[g].pt === 1) { return PL.ptFirst; }
        show(g); sayStatus(blockMsg(g) || PL.gateBack); return true;
      }
      show(k);
    }
    function sayStatus(m) { if (!m) { return; } status.textContent = ""; status.className = "wait nudge"; setTimeout(function () { status.textContent = m; }, 60); clearTimeout(nudgeT); nudgeT = setTimeout(function () { status.classList.remove("nudge"); }, 2500); }
    function focusMain() {
      setTimeout(function () {
        var a = document.activeElement; if (a && a !== document.body && document.contains(a)) { return; }
        var t0 = VT && !$("vpage").hidden ? $("vpage") : stage; if (!t0) { return; }
        if (!t0.hasAttribute("tabindex")) { t0.tabIndex = -1; }
        t0.classList.add("pfoc"); t0.addEventListener("blur", function unP() { t0.classList.remove("pfoc"); t0.removeEventListener("blur", unP); });
        try { t0.focus({ preventScroll: true }); } catch (e) { t0.focus(); }
      }, 120);
    }
    function renderItin(k) {
      qpanel.innerHTML = ""; qpanel.className = "it";
      var cur = curSec(), items = [], sup = [];
      for (var sc = 0; sc < NSEC; sc++) { if (secFirst(sc) >= 0 || !PRE) { var st = secState(sc, cur); items.push({ sc: sc, st: st }); if (st === "sup") { sup.push(secName(sc)); } } }
      var sub = (!sup.length ? PL.itNone : fx(sup.length === 1 ? PL.itOne : PL.itMany, joinNames(sup))) + (seq ? " " + PL.itSeq : "");
      var fp = firstPending(), started = items.some(function (it) { return it.st === "ok"; });
      buildSecIndex(qpanel, { title: PL.itTitle, sub: sub, cur: cur,
        btn: { label: started ? PL.itGo : PL.itStart, a11yLabel: cur >= 0 ? fx(started ? PL.itContBy : PL.itStartBy, secName(cur)) : PL.itGo,
          run: function () { if (cur >= 0 && fp > k) { show(fp); } else { go(1); } focusMain(); } },
        items: items, go: goSection,
        a11yLists: [{ title: PL.itToca, sts: ["cur", "pe", "lk", "ok"] }, { title: PL.itYa, sts: ["sup"] }],
        a11yState: a11yState });
    }
    function a11yState(it) { var st2 = it.st; return st2 === "cur" ? PL.itAcur : st2 === "lk" ? PL.itAlk : st2 === "ok" ? PL.itAok : st2 === "sup" ? PL.itAsup : PL.itApe; }
    function secItems(cur) { var items = []; for (var sc = 0; sc < NSEC; sc++) { if (secFirst(sc) >= 0) { items.push({ sc: sc, st: secState(sc, cur) }); } } return items; }
    var fromIdx = -1;
    function renderIndex(k, inPage) {
      qpanel.innerHTML = ""; qpanel.className = "it ix" + (IXD ? " ixd-" + IXD : "");
      var pend = curSec(), here = fromIdx >= 0 && fromIdx !== k && secOf(fromIdx) >= 0 && fromIdx < N ? secOf(fromIdx) : pend;
      if (here < 0) { here = secOf(k) >= 0 ? secOf(k) : pend; }
      var items = secItems(pend).map(function (it) { if (it.sc === here) { it.st = "cur"; } else if (it.st === "cur") { it.st = secSeen(it.sc) ? "ok" : "pe"; } return it; });
      if (!IXS) { items.forEach(function (it) { if (it.st === "ok") { it.st = "pe"; } }); }
      var cur = here;
      var wasV = viewed[k]; viewed[k] = true; var pNow = progPct(); viewed[k] = wasV;
      var sub = PL.ixSeen.replace("{p}", String(pNow)) + (cur >= 0 ? fx(PL.ixAt, secName(cur)) : "") + (seq ? " · " + PL.itSeq.replace(/\.$/, "") : "");
      var fp = firstPending();
      var fixPre = ixRet() && k === IXF, done = fixPre && !!ptRes, say = "";
      if (done) {
        var supN = [];
        items.forEach(function (it) {
          if (it.st === "sup") { it.stat = PL.ixSup; it.statCls = "good sk"; it.sr = PL.ixSupSr; supN.push(secName(it.sc)); }
          else if (it.st !== "ok") { it.stat = PL.itToca; it.statCls = "todo"; it.sr = PL.itToca.toLowerCase() + ", " + (it.st === "cur" ? PL.itCur.toLowerCase() : it.st === "lk" ? PL.itLockSr : PL.itPend.toLowerCase()); }
        });
        if (ptBack) {
          sub = !supN.length ? PL.itNone : fx(supN.length === 1 ? PL.ixOne : PL.ixMany, joinNames(supN));
          if (!ptBackSaid) { ptBackSaid = true; say = PL.ixBack + " " + sub; }
        }
      }
      if (fixPre && !done) {
        var ptMid = ptQ.some(function (q5) { return !!answers[q5]; }), ptNext = -1;
        if (ptMid) { for (var q6 = 0; q6 < ptQ.length; q6++) { if (!answers[ptQ[q6]]) { ptNext = ptQ[q6]; break; } } }
        sub = PL.ixSeen.replace("{p}", String(pNow)) + (ptMid ? PL.ixContPt : PL.ixStartPt);
        items.forEach(function (it) { if (it.st !== "sup" && it.st !== "ok") { it.st = "pa"; it.lab = PL.ixAfterPt; it.act = ""; it.sr = PL.ixAfterPtSr; } });
      }
      var ptiK = -1; if (fixPre && !done) { for (var q3 = 0; q3 < N; q3++) { if (S[q3].type === "ptintro") { ptiK = q3; break; } } }
      var ptLbl = fixPre && !done && ptMid ? PL.ptCont : PL.ptStart;
      var btn = inPage ? (fixPre && !done && ptMid && ptNext >= 0 ? { label: PL.ptCont, a11yLabel: PL.ptCont, run: function () { show(ptNext); } } : null) : ptiK >= 0 ?    { label: ptLbl, a11yLabel: ptLbl, run: function () { show(ptMid && ptNext >= 0 ? ptNext : ptiK); } } :
        { label: PL.ixGo, a11yLabel: cur >= 0 ? fx(PL.itContBy, secName(cur)) : PL.ixGo, run: function () { if (fp >= 0 && fp !== k) { show(fp); } else { go(1); } } };
      buildSecIndex(qpanel, { title: PL.ixTitle, sub: sub, cur: cur, listLabel: PL.ixList, say: say,
        btn: btn,
        items: items, go: goSection,
        a11yLists: [{ title: PL.ixList, sts: ["cur", "pe", "lk", "ok", "sup", "pa"] }], a11yState: fixPre && !done ? function (it) { return it.st === "pa" ? PL.ixAfterPt : a11yState(it); } : done ? function (it) { return it.st === "sup" ? PL.ixSup : it.st === "ok" ? a11yState(it) : PL.itToca + " · " + a11yState(it).toLowerCase(); } : a11yState });
    }
    function renderPtIntro(k) {
      var q = S[k];
      qpanel.innerHTML = ""; qpanel.className = "qi pti";
      var col = el("div", "qicol");
      col.appendChild(el("p", "qikick", PL.ptEyebrow));
      var h = el("h2", "qprompt qititle", q.title || PL.ptTitle); h.tabIndex = -1; col.appendChild(h);
      col.appendChild(el("p", "qitext", q.text || PL.ptText));
      var act = el("div", "qactions");
      if (ptRes && itinK >= 0) {
        act.appendChild(el("p", "qmsg", PL.ptDone));
        var b2 = arrBtn("qbtn qistart", ixRet() ? PL.ptSeeIx : PL.ptSeeItin); b2.type = "button";
        b2.addEventListener("click", function () { show(ixRet() ? IXF : itinK); }); act.appendChild(b2);
      } else {
        var nx0 = -1; if (ptQ.some(function (q7) { return !!answers[q7]; })) { for (var q8 = 0; q8 < ptQ.length; q8++) { if (!answers[ptQ[q8]]) { nx0 = ptQ[q8]; break; } } }
        var b = arrBtn("qbtn qistart", nx0 >= 0 ? PL.ptCont : PL.ptStart); b.type = "button";
        b.addEventListener("click", function () { if (nx0 >= 0) { show(nx0); } else { go(1); } }); act.appendChild(b);
      }
      col.appendChild(act);
      var n = ptQ.length || (window.CURIOSEA_PREVIEW && C.single && C.single.pn) || 0;
      var ul = el("ul", "qilist"); ul.setAttribute("aria-label", PL.ptList);
      [["#", n === 1 ? PL.qiN1 : PL.qiN.replace("{n}", String(n))], ["%", PL.ptPct.replace("{n}", String(PRE ? effPct() : (C.pre && C.pre.p) || 80))], ["\u2013", PL.ptNoScore], ["✓", PL.ptOpt]].forEach(function (r) {
        var li = el("li"); var dot = el("span", "qidot" + (r[0] === "\u2013" ? " qidash" : ""), r[0]); dot.setAttribute("aria-hidden", "true");
        li.appendChild(dot); li.appendChild(el("span", null, r[1])); ul.appendChild(li);
      });
      qpanel.appendChild(col); qpanel.appendChild(ul);
    }
    function failRows() {
      var t = {};
      qIdx.forEach(function (pos) { var rq = realQ(pos), ev = S[rq] ? S[rq].ev : null; if (typeof ev !== "number" || ev >= NSEC) { return; } t[ev] = t[ev] || { sc: ev, n: 0, miss: 0 }; t[ev].n++; if (!(answers[pos] && answers[pos].ok)) { t[ev].miss += 1 - ((answers[pos] && answers[pos].pc) || 0); } });
      return Object.keys(t).map(function (x) { return t[x]; }).filter(function (r) { return r.miss > 0 && secFirst(r.sc) >= 0; }).sort(function (a, b) { return a.sc - b.sc; });
    }
    function cbTable(r) {
      var tb = el("table", "rtbl"), cap = el("caption", "vh", PL.cbTitle); tb.appendChild(cap);
      function row(a, b, cls, sm) { var tr = el("tr", cls || null), th = el("th", null); th.scope = "row"; th.appendChild(el("b", null, a)); if (sm) { th.appendChild(el("span", "rnsm", sm)); } tr.appendChild(th); tr.appendChild(el("td", null, b)); tb.appendChild(tr); }
      row(PL.rnPre, PL.cbOf.replace("{a}", String(r.pOk)).replace("{b}", String(r.pN)), null, r.ns === 1 ? PL.rnPre1 : PL.rnPreN.replace("{n}", String(r.ns)));
      if (r.qN) { row(PL.rnQuiz, PL.cbOf.replace("{a}", fmtN(r.qOk)).replace("{b}", String(r.qN)), null, PL.rnQuizN); }
      row(PL.cbTot, PL.cbOf.replace("{a}", fmtN(r.ok)).replace("{b}", String(r.total)) + " · " + r.score + pcS, "tot");
      return tb;
    }

    /*LZD{*/
    function eqDesign(d, q, r, rs, head, badge, h, grid, sc, rbody) {
      qpanel.classList.add("eq", "end-" + d);
      if (d === "image") {
        var bi = rs.passed ? (q.passImg || q.failImg) : (q.failImg || q.passImg);
        if (bi) { var bg = el("div", "rbgimg"); bg.appendChild(pic(bi, "rbgpic")); qpanel.insertBefore(bg, qpanel.firstChild); }
      }
      var ring0 = d === "image" || d === "congrats";
      if (d === "congrats") { var hi = el("span", "eqico " + (rs.passed ? "ok" : "ko"), rs.passed ? "\u2713" : "i"); hi.setAttribute("aria-hidden", "true"); head.insertBefore(hi, head.firstChild); }
      else { head.insertBefore(el("p", "eqkick", d === "image" ? EQ.kq : EQ.ke), head.firstChild); }
      if (badge.parentNode) { badge.parentNode.removeChild(badge); }
      var none = QUIZ && !rs.passed && attemptsLeft() === 0;
      if (!none && !(rs.passed ? q.passTitle : attemptsLeft() > 0 ? "" : q.failTitle)) { h.textContent = rs.passed ? (d === "image" ? EQ.tI : d === "congrats" ? EQ.tC : EQ.tM) : (d === "image" ? EQ.fI : d === "congrats" ? EQ.fC : EQ.fM); }
      var sub = head.querySelector(".rnsub"); if (sub && !r.all && !(rs.passed ? q.passMsg : q.failMsg)) { sub.parentNode.removeChild(sub); sub = null; }
      if (d === "congrats" && !sub && !none && !(rs.passed ? q.passMsg : q.failMsg)) { head.appendChild(el("p", "rnsub", rs.passed ? EQ.sC : EQ.sCf)); }
      var left = attemptsLeft(), stT = rs.passed ? EQ.ok : left > 0 ? EQ.ko : EQ.ko0;
      var nb = el("div", "eqnote " + (rs.passed ? "ok" : "ko")); nb.id = "eqnote";
      var st = el("p", "eqst"), ic = el("span", "eqic", rs.passed ? "\u2713" : "\u2715"); ic.setAttribute("aria-hidden", "true"); st.id = "eqst";
      st.appendChild(ic); st.appendChild(document.createTextNode(" " + stT));
      if (ring0) {
        var ring = el("span", "eqring"); ring.setAttribute("aria-hidden", "true"); ring.style.setProperty("--eqp", Math.max(0, Math.min(100, rs.score)) + "%");
        var rin = el("span", "eqrin"); rin.appendChild(el("b", null, rs.kept ? String(rs.score) : fmtN(r.ok))); rin.appendChild(el("small", null, rs.kept ? "%" : "/" + r.total)); ring.appendChild(rin);
        var tx = el("div", "eqtx"); tx.appendChild(st); var ln = el("p", "eqln", EQ.line.replace("{a}", String(rs.score)).replace("{b}", String(passScore))); ln.id = "eqln"; tx.appendChild(ln);
        nb.appendChild(ring); nb.appendChild(tx);
      } else {
        var fg = function (v, t, c) { var f = el("p", "eqfg " + c); f.id = "eqfg-" + c; f.appendChild(el("b", null, v + pcN)); f.appendChild(document.createTextNode(" ")); f.appendChild(el("span", null, t)); return f; };
        nb.appendChild(fg(rs.score, EQ.you, "you")); nb.appendChild(fg(passScore, EQ.need, "need")); nb.appendChild(st);
      }
      if (sc.parentNode) { sc.parentNode.replaceChild(nb, sc); }
      h.setAttribute("aria-describedby", ring0 ? "eqst eqln" : "eqst eqfg-you eqfg-need");
      if (rs.passed || (left === 0 && !rbody.querySelector(".rvfin"))) {
        var acts = rbody.querySelector(".rvacts");
        if (!acts) { acts = el("div", "qactions eqacts"); if (rs.passed) { var ref = grid.nextSibling; rbody.insertBefore(acts, ref); } else { rbody.appendChild(acts); } }
        var fb = arwBtn("qbtn eqfin", EQ.fin, "\u2713"); fb.addEventListener("click", tryFinish);
        acts.insertBefore(fb, acts.firstChild);
        var other = acts.querySelector(".rvall"); if (other) { other.classList.add("ghost"); }
      }
      if (!rs.passed) {
        var rb = rbody.querySelector(".retry"); if (rb && rb.lastChild && rb.lastChild.nodeType === 3) { rb.lastChild.nodeValue = " " + EQ.rq; }
        var acts2 = rbody.querySelector(".rvacts") || rbody.querySelector(".eqacts");
        if (!acts2) { acts2 = el("div", "qactions eqacts"); rbody.appendChild(acts2); }
        if (!(none && C.rs === "go")) { eqReviewBtn(acts2, rbody); }
      }
    }
    function eqReviewBtn(acts, box) {
      var b = el("button", "qbtn ghost eqrv", EQ.rv); b.type = "button";
      var hp = el("p", "eqln eqrvh", EQ.rvh); hp.id = "eqrvh" + (++eqRvN); b.setAttribute("aria-describedby", hp.id);
      b.addEventListener("click", function () { if (document.activeElement !== b) { try { b.focus({ preventScroll: true }); } catch (e) { } } askDialog(EQ.dt, keepBest ? EQ.dbB : EQ.db, [{ label: EQ.go, main: true, focus: true, run: eqReview }, { label: EQ.no }], null, IC_REDO); }); acts.appendChild(b);
      if (acts.nextSibling) { box.insertBefore(hp, acts.nextSibling); } else { box.appendChild(hp); }
    }
    function eqReview() {
      qIdx.forEach(function (q) { delete answers[q]; delete xt[q]; delete xs[q]; delete xmk[q]; delete xtx[q]; });
      attempt = 1; resultState = null; done = false;
      if (SEEDED) { newSeed(); }
      if (lms) { SCORM12.set("cmi.core.lesson_status", "incomplete"); SCORM12.commit(); }
      eqRev = true;
      if (VT) { vReset(); }
      show(0); save();
    }
    function qeNote(box, k) {
      if (typeof k !== "number" || qIdx.indexOf(k) < 0) { return; }
      var had = !!(resultState && resultState.attempt === attempt);
      reachResult();
      var rs = resultState; if (!rs) { return; }
      var left = attemptsLeft(), ln = EQ.line.replace("{a}", String(rs.score)).replace("{b}", String(passScore));
      var stT = rs.passed ? EQ.doneOk : EQ.doneKo.replace("{b}", String(passScore));
      if (!had) { qeSay = stT + (QE === 1 ? " " + ln + "." : ""); }
      var nb = el("div", "qenote " + (rs.passed ? "ok" : "ko")); nb.setAttribute("role", "group"); nb.setAttribute("aria-label", EQ.see);
      var st = el("p", "eqst"), ic = el("span", "eqic", rs.passed ? "\u2713" : "\u2715"); ic.setAttribute("aria-hidden", "true");
      st.appendChild(ic); st.appendChild(document.createTextNode(" " + stT)); nb.appendChild(st);
      if (QE === 1) { nb.appendChild(el("p", "eqln", ln)); }
      if (!rs.passed && left > 0) {
        var act = el("div", "qactions"), b = arwBtn("qbtn retry", L.retry, "\u21bb", true); b.type = "button";
        b.addEventListener("click", retry); act.appendChild(b); nb.appendChild(act);
        if (left !== Infinity) { nb.appendChild(el("p", "eqln", (left === 1 ? PL.rvLeft1 : PL.rvLeftN.replace("{n}", String(left))).trim())); }
      } else if (!rs.passed) { nb.appendChild(el("p", "eqln", L.noAttempts)); }
      if (!rs.passed && !(left === 0 && C.rs === "go")) { var a2 = nb.querySelector(".qactions"); if (!a2) { a2 = el("div", "qactions"); nb.appendChild(a2); } eqReviewBtn(a2, nb); }
      box.appendChild(nb);
    }
    /*}LZD*/function renderResultV12(k, q, r, rs) {
      qpanel.className = "res rn";/*LZD{*/ var eqd = QUIZ ? (q.d === "image" || q.d === "minimal" ? q.d : q.e2 === 1 ? "congrats" : "") : "";/*}LZD*/
      var how = QUIZ && r.ns > 0 && !rs.kept, rimg = rs.passed ? q.passImg : q.failImg;
      var none = QUIZ && !rs.passed && attemptsLeft() === 0;
      var rbody = el("div", "rbody"), head = el("div", "rnhead");
      var badge = el("p", "rbadge " + (rs.passed ? "ok" : "ko"));
      if (rs.passed) { badge.appendChild(pathIcon(IC_CHECK)); }
      badge.appendChild(el("span", null, /*LZG{*/(!QUIZ || !gQz) && gIdx.length ? (rs.passed ? GL.rsOk : GL.rsKo) : /*}LZG*/rs.passed ? (r.all ? PL.allBadge : PL.qPassed) : PL.qFailed));
      var h = el("h2", "qprompt", rs.passed ? (q.passTitle || L.passTitle) : none ? (q.failTitle || PL.noneTitle) : QUIZ && attemptsLeft() > 0 ? PL.qFailTitle : (q.failTitle || PL.qFailTitle));
      h.tabIndex = -1; h.id = "rtitle";
      head.appendChild(badge); head.appendChild(h);
      var m = rs.passed ? (r.all ? allMsgOf(r) : (q.passMsg || /*LZG{*/((!QUIZ || !gQz) && gIdx.length ? GL.rsMsg : /*}LZG*/PL.qPassMsg/*LZG{*/)/*}LZG*/)) : (q.failMsg || "");
      if (m) { head.appendChild(el("p", "rnsub", m)); }
      rbody.appendChild(head);
      if (rimg/*LZD{*/ && (!eqd || eqd === "congrats")/*}LZD*/) { var rc = el("div", "rimgcol"); rc.appendChild(pic(rimg, "rpic rnpic")); qpanel.appendChild(rc); qpanel.classList.add("has-img"); }
      var grid = el("div", "rngrid" + (how ? " two" : ""));
      var sc = el("div", "rscore " + (rs.passed ? "ok" : "ko"));
      sc.appendChild(el("h3", "rnh", L.score));
      sc.appendChild(el("strong", null, rs.score + pcS));
      sc.appendChild(el("span", null, rs.kept ? PL.keptBest : /*LZG{*/gNoteTxt(r) || /*}LZG*/PL.rnNote.replace("{a}", fmtN(r.ok)).replace("{b}", String(r.total))));
      sc.appendChild(el("span", "rnmin", PL.rnMin.replace("{n}", String(passScore))));
      grid.appendChild(sc);
      var fold = how && !rs.passed;
      if (how) {
        var hw = el(fold ? "details" : "div", "rnhow" + (fold ? " rnfold" : ""));
        if (fold) { var sm = el("summary", "rnh", PL.rnHow); hw.appendChild(sm); } else { hw.appendChild(el("h3", "rnh", PL.rnHow)); }
        hw.appendChild(cbTable(r)); if (fold) { hw.appendChild(el("p", "rnfoot", PL.rnFoot)); }
        grid.appendChild(hw);
      }
      rbody.appendChild(grid);
      if (how && !fold) { rbody.appendChild(el("p", "rnfoot", PL.rnFoot)); }
      if (rs.kept) { rbody.appendChild(el("p", "rmeta", (rs.cur != null ? PL.thisTry.replace("{n}", String(rs.cur)) + " (" + /*LZG{*/(gNoteTxt(r) || /*}LZG*/PL.rnNote.replace("{a}", fmtN(r.ok)).replace("{b}", String(r.total))/*LZG{*/)/*}LZG*/ + "). " : "") + PL.keptNote)); }
      if (!rs.passed) {
        var left = attemptsLeft(), rows = QUIZ && !rs.kept ? failRows() : [], miss = 0;
        rows.forEach(function (x) { miss += x.miss; });
        if (rows.length && !none) { rbody.appendChild(el("p", "rmeta rvlow", PL.rvLow.replace("{a}", String(rs.score)).replace("{b}", String(passScore)) + (passScore - rs.score <= 15 ? PL.rvNear : "") + PL.rvRec2)); }
        var leftP = el("p", "rmeta" + (none ? " rvnone" : ""), none ? PL.noneMsg : left > 0 ? PL.rvLater + (left === Infinity ? "" : left === 1 ? PL.rvLeft1 : PL.rvLeftN.replace("{n}", String(left))) : (rows.length ? PL.rvNone : L.noAttempts));
        var actions = el("div", "qactions rvacts");
        var fitems = secResults(rs).filter(function (it) { return it.statCls === "warn"; });
        var rev = fitems.length ? arwBtn("qbtn rvall rnsecgo", PL.rvListGo, "\u2192") : rows.length ? el("button", "qbtn rvall", PL.rvAll) : null;
        if (rev) { rev.type = "button"; rev.addEventListener("click", function () { if (fitems.length) { renderSecView(k, rs, fitems); } else { goSection(rows[0].sc); } }); }
        if (left > 0) {
          var b2 = arwBtn("qbtn retry", L.retry, "\u21bb", true); b2.type = "button";
          b2.addEventListener("click", retry);
          if (rev && miss > 1) { b2.classList.add("ghost"); actions.appendChild(rev); actions.appendChild(b2); } else { if (rev) { rev.classList.add("ghost"); } actions.appendChild(b2); if (rev) { actions.appendChild(rev); } }
        } else if (none) {
          var rs2 = el("button", "qbtn ghost rvsecs"); rs2.type = "button";
          var bk = el("span", "rvsecsic"); bk.setAttribute("aria-hidden", "true"); rs2.appendChild(bk); rs2.appendChild(document.createTextNode(PL.rvSecs));
          rs2.addEventListener("click", function () { if (fitems.length) { renderSecView(k, rs, fitems); } else if (rows.length) { goSection(rows[0].sc); } else { var c0 = countedSlides()[0]; show(c0 != null ? c0 : 0); } });
          var fn = arwBtn("qbtn rvfin", L.finish, "\u2713"); fn.addEventListener("click", function () { if (typeof tryFinish === "function") { tryFinish(); } else { var nx = $("next"); if (nx) { nx.click(); } } });
          actions.appendChild(rs2); actions.appendChild(fn);
        } else if (rev) { actions.appendChild(rev); }
        if (actions.children.length) { rbody.appendChild(actions); }
        rbody.appendChild(leftP);
      }/*LZD{*/
      if (eqd) { eqDesign(eqd, q, r, rs, head, badge, h, grid, sc, rbody); }/*}LZD*/
      qpanel.appendChild(rbody);
      var items = secResults(rs).filter(function (it) { return rs.passed || it.statCls === "warn"; });
      if (items.length && rs.passed) {
        var sa = el("div", "qactions rnsecact"), sg = arwBtn("qbtn" + (rs.passed ? "" : " ghost") + " rnsecgo", rs.passed ? PL.rsSecGo : PL.rvListGo, "\u2192"); sg.type = "button";
        sg.addEventListener("click", function () { renderSecView(k, rs, items); });
        sa.appendChild(sg); rbody.appendChild(sa);
      }
      if (q.credit) { qpanel.appendChild(el("p", "rcredit", q.credit)); }
    }
    function renderSecView(k, rs, items) {
      qpanel.innerHTML = ""; qpanel.className = "it rsv";
      buildSecIndex(qpanel, { title: rs.passed ? PL.rsSec : PL.rvList, sub: PL.rsSub.replace("{n}", String(rs.score)) + (rs.passed ? "" : " · " + PL.rsSubKo.replace("{n}", String(passScore))), cur: -1, items: items, go: goSection, listLabel: PL.rsAll,
        btn: { noArrow: true, back: true, label: PL.rsBack, a11yLabel: PL.rsBack, run: function () { renderResult(k); var h2 = qpanel.querySelector("h2"); if (h2) { h2.focus(); } } },
        a11yLists: [{ title: PL.rsAll, sts: ["pe", "ok", "sup"] }], a11yState: function (it) { return it.stat; } });
      var h = qpanel.querySelector("h2"); if (h) { h.focus(); }
    }
    function secResults(rs) {
      if (!QUIZ || !NSEC || rs.kept) { return []; }
      var nsOk = function (sc) { return NOSKIP.indexOf(sc) >= 0 && ptScorePass(sc); }, nsRow = function (sc) { return { sc: sc, st: "ok", stat: PL.rsNsOk, statCls: "good", act: PL.itOk, sr: PL.rsNsOkSr + ", " + PL.itOk }; };
      var ptMiss = computeScore().miss || [], ptRow = function (sc) { var inBank = qAll.some(function (q) { return typeof q === "number" && S[q].ev === sc; }); return { sc: sc, st: "pe", stat: PL.rsNoPt, statCls: "warn", act: PL.itOk, sr: (inBank ? PL.rsNoPtSr2 : PL.rsNoPtSr) + ", " + PL.itOk }; };
      if (ptMiss.length && !qAll.some(function (q) { return typeof q === "number" && typeof S[q].ev === "number"; })) { var o2 = []; for (var s2 = 0; s2 < NSEC; s2++) { if (secFirst(s2) < 0) { continue; } if (superada(s2)) { o2.push({ sc: s2, st: "sup", stat: PL.rsSupd, act: PL.itOk, sr: PL.rsSupd + ", " + PL.itOk }); } else if (ptMiss.indexOf(s2) >= 0) { o2.push(ptRow(s2)); } else if (nsOk(s2)) { o2.push(nsRow(s2)); } } return o2; }
      if (!qAll.some(function (q) { return typeof q === "number" && typeof S[q].ev === "number"; })) { return []; }
      var t = {}, out = [];
      qIdx.forEach(function (pos) { var rq = realQ(pos), ev = S[rq] ? S[rq].ev : null; if (typeof ev !== "number" || ev >= NSEC) { return; } t[ev] = t[ev] || { n: 0, miss: 0 }; t[ev].n++; if (!(answers[pos] && answers[pos].ok)) { t[ev].miss += 1 - ((answers[pos] && answers[pos].pc) || 0); } });
      for (var sc = 0; sc < NSEC; sc++) {
        if (secFirst(sc) < 0) { continue; }
        if (superada(sc)) { out.push({ sc: sc, st: "sup", stat: PL.rsSupd, act: PL.itOk, sr: PL.rsSupd + ", " + PL.itOk }); continue; }
        if (!t[sc] && ptMiss.indexOf(sc) >= 0) { out.push(ptRow(sc)); continue; }
        if (!t[sc] && nsOk(sc)) { out.push(nsRow(sc)); continue; }
        var x = t[sc]; if (!x) { continue; }
        var good = x.miss === 0, txt = x.n === 1 ? (good ? PL.rsOk1 : PL.rsKo1) : PL.rsOkN.replace("{a}", fmtN(x.n - x.miss)).replace("{b}", String(x.n));
        out.push({ sc: sc, st: good ? "ok" : "pe", stat: txt, statCls: good ? "good" : "warn", act: PL.itOk, sr: txt + ", " + PL.itOk });
      }
      return out;
    }
    function failReview(rbody, q, r, rs, rows) {
      var left = attemptsLeft(), miss = 0;
      rows.forEach(function (x) { miss += x.miss; });
      rbody.appendChild(el("p", "rmeta rvlow", PL.rvLow.replace("{a}", String(rs.score)).replace("{b}", String(passScore)) + (passScore - rs.score <= 15 ? PL.rvNear : "") + PL.rvRec));
      var ul = el("ul", "rrev"); ul.setAttribute("aria-label", PL.rvList);
      rows.forEach(function (x) {
        var li = el("li"), t = el("span", "rvt");
        t.appendChild(el("b", null, (x.sc + 1) + ". " + secName(x.sc)));
        t.appendChild(document.createTextNode(/*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + PL.rvRow.replace("{a}", String(x.miss)).replace("{b}", String(x.n))));
        li.appendChild(t);
        var b = el("button", "qbtn ghost rvgo", PL.rvGo); b.type = "button"; b.setAttribute("aria-label", fx(PL.rvGoSr, secName(x.sc)));
        b.addEventListener("click", function () { goSection(x.sc); });
        li.appendChild(b); ul.appendChild(li);
      });
      rbody.appendChild(ul);
      if (q.failMsg) { rbody.appendChild(el("p", "rmeta", q.failMsg)); }
      rbody.appendChild(el("p", "rmeta", left > 0 ? PL.rvLater + (left === Infinity ? "" : left === 1 ? PL.rvLeft1 : PL.rvLeftN.replace("{n}", String(left))) : PL.rvNone));
      var actions = el("div", "qactions rvacts");
      var rev = el("button", "qbtn rvall", PL.rvAll); rev.type = "button";
      rev.addEventListener("click", function () { goSection(rows[0].sc); });
      if (left > 0) {
        var b2 = arwBtn("qbtn retry", L.retry, "\u21bb", true); b2.type = "button";
        b2.addEventListener("click", retry);
        if (miss > 1) { b2.classList.add("ghost"); actions.appendChild(rev); actions.appendChild(b2); } else { rev.classList.add("ghost"); actions.appendChild(b2); actions.appendChild(rev); }
      } else { actions.appendChild(rev); }
      rbody.appendChild(actions);
    }
    function renderResult(k) {
      var q = S[k];
      qpanel.innerHTML = "";
      qpanel.className = "res";
      if (!hasQuiz) {
        var nb = el("div", "rbody");
        var ed = q.d === "image" && q.passImg ? "image" : q.d === "minimal" ? "minimal" : "";
        if (ed) { qpanel.classList.add("end-" + ed); }
        if (ed === "image") { var nbg = el("div", "rbgimg"); nbg.appendChild(pic(q.passImg, "rbgpic")); qpanel.appendChild(nbg); }
        else if (q.passImg && ed !== "minimal") { var nc = el("div", "rimgcol"); nc.appendChild(pic(q.passImg, "rpic")); qpanel.appendChild(nc); qpanel.classList.add("has-img"); }
        if (CM) { qpanel.classList.add("fin"); }
        var mis = CM ? missPages(k).length : 0;
        if (CM && !mis) { var ck = el("span", "rfinok", "\u2713"); ck.setAttribute("aria-hidden", "true"); nb.appendChild(ck); }
        nb.appendChild(el("h2", "qprompt", q.passTitle || (CM ? PL.endTitle : L.completedDone)));
        if (q.passMsg || (CM && !mis)) { nb.appendChild(el("p", "rmeta", q.passMsg || PL.endMsg)); }
        if (mis) { var mb = el("div", "rmiss"), mi = el("span", "rmissi", "!"), mt = el("div", "rmisst"); mi.setAttribute("aria-hidden", "true"); mb.appendChild(mi); mb.appendChild(mt); mt.appendChild(el("p", "rmissh", mis === 1 ? PL.missing1 : PL.missingN.replace("{n}", String(mis)))); mt.appendChild(el("p", "rmissb", mis === 1 ? PL.missHint1 : PL.missHint)); nb.appendChild(mb); }
        if (CM) {
          var fbtn = el("button", "qbtn rfinbtn"); fbtn.type = "button"; fbtn.appendChild(document.createTextNode(L.finish + " ")); fbtn.appendChild(arw("\u2713"));
          fbtn.addEventListener("click", function () { if (typeof tryFinish === "function") { tryFinish(); } else { var nx = $("next"); if (nx) { nx.click(); } } });
          nb.appendChild(fbtn);
        }
        qpanel.appendChild(nb);
        if (q.credit) { qpanel.appendChild(el("p", "rcredit", q.credit)); }
        return;
      }
      if (exhausted() && !resultState) {
        qpanel.className = "";
        qpanel.appendChild(el("h2", "qprompt", PL.qiNoMore));
        return;
      }
      var firstOpen = qIdx.filter(function (q2) { return !answers[q2]; })[0];/*LZG{*/
      if (firstOpen === undefined) { firstOpen = gIdx.filter(function (g) { return !gres[g]; })[0]; }/*}LZG*/
      var pending = firstOpen === undefined ? -1 : slideOf(firstOpen);
      if (pending >= 0 && pending < k) {
        qpanel.className = "";
        qpanel.appendChild(el("h2", "qprompt", L.answerAll));
        var go2 = el("button", "qbtn", L.goToQuestion); go2.type = "button";/*LZG{*/
        if (S[pending].type === "game") { qpanel.lastChild.textContent = gf(GL.pend, { t: S[pending].title || "" }); go2.textContent = GL.goG; }/*}LZG*/
        go2.addEventListener("click", function () { show(pending); });
        var act = el("div", "qactions"); act.appendChild(go2); qpanel.appendChild(act);
        return;
      }
      reachResult();
      var r = computeScore(), rs = resultState || { score: r.score, passed: r.score >= passScore };
      if (CM) { renderResultV12(k, q, r, rs); return; }
      var rimg = rs.passed ? q.passImg : q.failImg;
      if (rimg) { var rc = el("div", "rimgcol"); rc.appendChild(pic(rimg, "rpic")); qpanel.appendChild(rc); qpanel.classList.add("has-img"); }
      var rbody = el("div", "rbody");
      var badge = el("p", "rbadge " + (rs.passed ? "ok" : "ko"), QUIZ ? (rs.passed ? (r.all ? PL.allBadge : PL.qPassed) : PL.qFailed) : (rs.passed ? L.passedDone : L.failedDone));
      var h = el("h2", "qprompt", rs.passed ? (q.passTitle || L.passTitle) : (q.failTitle || (QUIZ ? PL.qFailTitle : L.failTitle)));
      h.tabIndex = -1; h.id = "rtitle";
      var sc = el("div", "rscore");
      sc.appendChild(el("strong", null, rs.score + pcS));
      sc.appendChild(el("span", null, rs.kept ? PL.keptBest : QUIZ && r.ns > 0 ? PL.cbScore.replace("{a}", fmtN(r.ok)).replace("{b}", String(r.total)) : L.score + " · " + fmtN(r.ok) + " " + (r.ok === 1 && L.correctOf1 ? L.correctOf1 : L.correctOf) + " " + r.total));
      sc.className = "rscore " + (rs.passed ? "ok" : "ko");
      rbody.appendChild(badge); rbody.appendChild(h); rbody.appendChild(sc);
      if (QUIZ && r.ns > 0 && !rs.kept) { rbody.appendChild(cbTable(r)); }
      if (r.all && rs.passed) { rbody.appendChild(el("p", "rmeta", allMsgOf(r))); }
      var rows = QUIZ && !rs.passed && !rs.kept ? failRows() : [];
      if (rows.length) { failReview(rbody, q, r, rs, rows); qpanel.appendChild(rbody); if (q.credit) { qpanel.appendChild(el("p", "rcredit", q.credit)); } return; }
      if (rs.kept) { rbody.appendChild(el("p", "rmeta", (rs.cur != null ? PL.thisTry.replace("{n}", String(rs.cur)) + " (" + fmtN(r.ok) + " " + (r.ok === 1 && L.correctOf1 ? L.correctOf1 : L.correctOf) + " " + r.total + "). " : "") + PL.keptNote)); }
      rbody.appendChild(el("p", "rmeta", L.passMark + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + passScore + pcS));
      var m = rs.passed ? (r.all ? "" : (q.passMsg || (QUIZ ? PL.qPassMsg : L.passMsg))) : (q.failMsg || L.failMsg);
      if (m) { rbody.appendChild(el("p", "rmeta", m)); }
      if (!rs.passed) {
        var left = attemptsLeft();
        var actions = el("div", "qactions");
        if (left > 0) {
          var b = arwBtn("qbtn retry", L.retry, "\u21bb", true); b.type = "button";
          b.addEventListener("click", retry);
          actions.appendChild(b);
          if (left !== Infinity) { actions.appendChild(el("span", "qmsg", L.attemptsLeft + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + left)); }
        } else {
          actions.appendChild(el("span", "qmsg", L.noAttempts));
        }
        rbody.appendChild(actions);
      }
      qpanel.appendChild(rbody);
      if (q.credit) { qpanel.appendChild(el("p", "rcredit", q.credit)); }
    }

    function updateNav() {
      var last = idx === lastOfPath();
      prev.disabled = pathSlides().indexOf(idx) <= 0;
      var bmsg = blockMsg(idx);
      next.disabled = navBlocked(idx);
      next.title = bmsg;
      next.textContent = ""; next.appendChild(document.createTextNode((last ? L.finish : L.next) + " ")); next.appendChild(arw(last ? "\u2713" : "\u2192"));
      next.classList.toggle("finish", last);
      next.classList.toggle("soft", last && QUIZ && S[idx].type === "result" && !!resultState && !resultState.passed && attemptsLeft() > 0);
      if (toggle) {
        var hasT = !!(S[idx].text);
        toggle.disabled = !hasT;
        if (!hasT && !panel.hidden) { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.textContent = L.showText; }
      }
      if (vOn) { vFoot(); vPills(); vGate(); }   ///*LZG{*/
      gNav();   ///*}LZG*//*LZC{*/
      var tk1 = S[idx].type === "talk"; next.classList.toggle("tkout", tk1 && !viewed[idx]); if (toggle) { toggle.hidden = tk1; }
      if (tk1 && !last) { next.setAttribute("aria-label", cTxt().pg); next.setAttribute("data-tk", "1"); } else if (next.getAttribute("data-tk")) { next.removeAttribute("data-tk"); next.removeAttribute("aria-label"); }/*}LZC*/
    }

    var firstShow = true, dzHold = 0;
    var aspect = C.aspect > 0 ? C.aspect : 16 / 9;
    var flow = false, amp = false, navb = el("nav", ""); navb.id = "navb"; navb.setAttribute("aria-label", L.page); navb.removeAttribute("class");
    function ampNow() {
      var H = window.innerHeight, coarse = false;
      try { coarse = window.matchMedia("(pointer: coarse)").matches; } catch (e) {  }
      return H > 0 && H <= 480 && !(coarse && window.innerWidth < 600);
    }
    function setFlow() {
      var bd = document.body, acc = bd.classList.contains("a11y"), was = document.activeElement, ctl = $("controls"), foot = $("foot"), bar = $("bar");
      amp = ampNow(); flow = amp || acc;
      bd.classList.toggle("amp", amp); bd.classList.toggle("flow", flow);
      if (flow) {
        if (navb.firstChild !== prev) { navb.appendChild(prev); navb.appendChild(next); ctl.setAttribute("role", "none"); ctl.removeAttribute("aria-label"); }
        if (acc) { if (navb.nextSibling !== foot) { foot.parentNode.insertBefore(navb, foot); } } else if (foot.firstChild !== navb) { foot.insertBefore(navb, foot.firstChild); }
      } else if (navb.parentNode) {
        ctl.insertBefore(prev, ctl.firstChild); ctl.insertBefore(next, exitBtn); ctl.removeAttribute("role"); ctl.setAttribute("aria-label", L.page); navb.parentNode.removeChild(navb);
      }
      if (VT) {
        var vp = $("vpage"), inn = vOn && amp, parts = [bar, $("a11ynote"), progress, $("vsecs")].filter(Boolean);
        if (inn !== vp.contains(bar)) { parts.forEach(function (x) { if (inn) { vp.insertBefore(x, vp.querySelector(".vin")); } else { stage.parentNode.insertBefore(x, $("brnote") || stage); } }); }
      }
      if (was && was !== bd && was !== document.activeElement && document.contains(was) && !was.hidden) { try { was.focus({ preventScroll: true }); } catch (e) { was.focus(); } }
    }
    function viewH() { return flow && !vOn ? window.innerHeight/*LZP{*/ - tpH()/*}LZP*/ : stage.clientHeight/*LZP{*/ - (vOn ? 0 : tpH())/*}LZP*/; }
    function navPad() {
      if (!navb.parentNode || !document.body.classList.contains("a11y")) { return; }
      var b = !wrap.hidden ? wrap : !lslide.hidden ? lslide : qpanel, x = Math.max(0, Math.round(b.getBoundingClientRect().left)) + "px";
      if (navb.style.getPropertyValue("--nx") !== x) { navb.style.setProperty("--nx", x); }
    }
    function toContent(again) {
      if (!flow || vOn) { stage.scrollTop = 0; return; }
      var sc = document.scrollingElement || document.documentElement, t = brnote0 && !brnote0.hidden ? brnote0 : stage, y = Math.round(t.getBoundingClientRect().top + sc.scrollTop);
      sc.scrollTop = sc.scrollHeight - window.innerHeight >= y - 1 ? y : 0;
      var y0 = sc.scrollTop; clearTimeout(toT); if (!again) { toT = setTimeout(function () { if (flow && !vOn && Math.abs(sc.scrollTop - y0) < 2) { toContent(1); } }, 300); }
    }
    var toT = 0;
    function pgWhere(k) {
      if (countedSlides().indexOf(k) >= 0 || !PRE) { return L.page + " " + pno(k) + " " + L.of + " " + ptot(); }
      return preBlock(k) ? PL.ctPreSr : PL.ctOptSr;
    }
    function pgName(h, k) {
      var t = h.textContent.replace(/\s+/g, " ").trim(), o = el("span", "vh pgn", pgWhere(k) + (t === L.pageH + " " + pno(k) ? "" : ". ")); o.setAttribute("data-k", String(k));
      if (t === L.pageH + " " + pno(k)) { h.textContent = ""; }
      h.insertBefore(o, h.firstChild);
    }
    function pgRe() {
      [].forEach.call(document.querySelectorAll(".pgn[data-k]"), function (o) { o.textContent = pgWhere(+o.getAttribute("data-k")) + (/\. $/.test(o.textContent) ? ". " : ""); });
      [].forEach.call(document.querySelectorAll("[data-pgl]"), function (x) { x.setAttribute("aria-label", pgWhere(+x.getAttribute("data-pgl"))); });
    }
    function pgHead(root, k) {
      var h = root.querySelector("h2,h3"), cell = h && h.closest(".lc"), c0 = null;
      if (cell) { [].forEach.call(root.querySelectorAll(".lc"), function (c) { if (!c0 && c.getAttribute("aria-hidden") !== "true") { c0 = c; } }); if (c0 !== cell || (function (f) { return f && (f.compareDocumentPosition(h) & 4); })(cell.querySelector("img:not([aria-hidden]),video,button,a"))) { h = null; } }
      if (h) { return h; }
      var t0 = root.querySelector("h2,h3"), p = el("p", "vh", t0 ? t0.textContent : S[k].nm || ""); root.insertBefore(p, root.firstChild); return p;
    }
    function pgHere() {
/*LZP{*/      tpD = 1;
/*}LZP*/      var b = vOn ? $("vb" + idx) : null;
      if (vOn) { var sh = b && b.parentNode.querySelector("h2"), f1 = b && b.parentNode.querySelector(".vblk") === b; if (b && !f1 && b.querySelector("h2,h3")) { pgFocus(idx, b); } else if (sh) {/*LZP{*/ tpDesc(sh);/*}LZP*/ sh.focus({ preventScroll: true }); } return; }
      pgFocus(idx); var f = document.activeElement; if (f && /^H[23]$/.test(f.tagName) && !f.classList.contains("pfoc")) { f.classList.add("pfoc"); f.addEventListener("blur", function unF() { f.classList.remove("pfoc"); f.removeEventListener("blur", unF); }); }
    }
    function pgFocus(k, root) {
      var h = pgHead(root || (!wrap.hidden ? wrap : !lslide.hidden ? lslide : qpanel), k), o = h.querySelector(".pgn"); if (o) { o.parentNode.removeChild(o); }
      pgName(h, k);/*LZP{*/ if (tpD) { tpDesc(h); }/*}LZP*/ if (!h.hasAttribute("tabindex")) { h.tabIndex = -1; h.classList.add("pfoc"); }
      try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
    }
/*LZP{*/
    var TP = C.tp || { e: [], sr: "", bg: { c: "#ffffff" } }, tpL = null, tpK = -1, tpT = null, tpB = null, tpSk = -1, tpS0 = -1, tpSr = null, tpD = 0, tpOb = 0;
    function tpOn(k) { return !VT && !!S[k] && S[k].tp === 1; }
    function tpLm(c) { var v = /^#/.test(c) ? [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }) : (c.match(/[\d.]+/g) || [255, 255, 255]).map(Number); return (v[0] * 299 + v[1] * 587 + v[2] * 114) / 255000; }
    function tpOf(k) { var no = S[k] && S[k].tn || []; return TP.e.filter(function (e, i) { return no.indexOf(i) < 0; }); }
    function tpCq(v) { return (v * 100 / aspect).toFixed(3) + "cqw"; }
    function tpBg(box, sl) { box.classList.toggle("tpbg", !!sl.bc); box.style.backgroundColor = sl.bc || ""; if (sl.bc) { box.style.backgroundImage = sl.bi ? "url(\"" + sl.bi.replace(/["\\]/g, "") + "\")" : ""; } }
    function tpLayer(k, host) {
      var d = el("div", "tpll"), q = S[k], over = q.type === "cover" || (q.type === "result" && q.d === "image"), z = TP.z || [0, 0, 0, 0]; d.setAttribute("aria-hidden", "true");
      if (over) { d.classList.add("tpo"); }
      var pb = host === qpanel && !over ? getComputedStyle(qpanel).backgroundColor : null;
      var lis = TP.own === 2;
      if (pb && (TP.own || Math.abs(tpLm(pb) - tpLm(TP.bg.c)) > 0.3)) {
        d.style.backgroundColor = TP.bg.c; if (TP.bg.src) { d.style.backgroundImage = "url(\"" + TP.bg.src.replace(/["\\]/g, "") + "\")"; }
        if (!lis) { var c = el("div", "tplc"); c.style.top = tpCq(z[0]); c.style.right = z[1] * 100 + "%"; c.style.bottom = tpCq(z[2]); c.style.left = z[3] * 100 + "%"; c.style.backgroundColor = pb; d.appendChild(c); }
      }
      tpOf(k).forEach(function (e) {
        var n = e.n ? el("span", "tpn", String(pno(k))) : el("img"); if (!e.n) { n.src = e.s; n.alt = ""; n.decoding = "async"; } else { n.style.fontSize = tpCq(e.fs); n.style.color = e.c; n.style.textAlign = e.al === "c" ? "center" : e.al === "r" ? "right" : "left"; if (e.bo) { n.style.fontWeight = "700"; } }
        n.style.left = e.x * 100 + "%"; n.style.width = e.w * 100 + "%"; n.style.height = tpCq(e.h); if (e.b && !e.g) { n.style.bottom = tpCq(1 - e.y - e.h); } else { n.style.top = tpCq(e.y); }
        d.appendChild(n);
      });
      return d;
    }
    function tpStrip(els, b, page) {
      var its = els.filter(function (e) { return (e.b ? 1 : 0) === b && !e.g && !e.nm && !e.n; }).sort(function (x, y) { return x.y + x.h / 2 - y.y - y.h / 2; }), rows = [];
      if (!its.length) { return null; }
      its.forEach(function (e) { var r = rows[rows.length - 1], m = e.y + e.h / 2; if (r && m < r.z && e.w < 0.6 && r.w < 0.6) { r.i.push(e); r.z = Math.max(r.z, e.y + e.h); } else { rows.push({ z: e.y + e.h, w: e.w, i: [e] }); } });
      var d = el("div", "tps" + (b ? " b" : "")); d.setAttribute("aria-hidden", "true");
      rows.forEach(function (r) {
        var w = el("div", "tpr"), m = r.i[0].x + r.i[0].w / 2; r.i.sort(function (x, y) { return x.x - y.x; });
        w.style.justifyContent = r.i.length > 1 ? "space-between" : r.i[0].t && r.i[0].al === "l" ? "flex-start" : m < 0.4 ? "flex-start" : m > 0.6 ? "flex-end" : "center";
        r.i.forEach(function (e) {
          var n, W = e.w * 960, H = e.h * 960 / aspect, f;
          if (e.t) { n = el("span", "tpt", e.t); n.style.color = e.c; n.style.textAlign = e.al === "c" ? "center" : e.al === "r" ? "right" : "left"; if (e.bo) { n.style.fontWeight = "700"; } if (e.bg) { n.style.backgroundColor = e.bg; n.style.padding = "4px 10px"; } }
          else { n = el("img"); n.src = e.s; n.alt = ""; if (H < 9) { n.style.width = e.w * 100 + "%"; n.style.height = Math.max(4, Math.round(H)) + "px"; n.style.objectFit = "fill"; } else if (e.w > 0.6) { n.style.width = e.w * 100 + "%"; } else { f = Math.min(1, 52 / H, 260 / W); n.style.width = Math.round(W * f) + "px"; } }
          w.appendChild(n);
        });
        d.appendChild(w);
      });
      var pg = getComputedStyle(page || document.body).backgroundColor; if (/^rgba\(.*, ?0\)$/.test(pg)) { pg = getComputedStyle(document.body).backgroundColor; }
      if (Math.abs(tpLm(pg) - tpLm(TP.bg.c)) > (TP.own ? 0.01 : 0.28)) { d.classList.add("tpbx"); d.style.backgroundColor = TP.bg.c; }
      return d;
    }
    function tpOut(n) { if (n && n.parentNode) { n.parentNode.removeChild(n); } }
    function tpSay() { var p = el("p", "vh", TP.sr); p.id = "tpsr"; return p; }
    function tpDesc(h) { tpD = 0; if ($("tpsr")) { h.setAttribute("aria-describedby", "tpsr"); } }
    function tpSync() {
      var k = idx, on = tpOn(k) && !vOn, bd = document.body, host = !wrap.hidden ? wrap : !lslide.hidden ? lslide : qpanel, q = host === qpanel, sm = on && (flow || window.innerWidth <= 640 || (q && !(aspect >= 1.2))), P = qpanel.style;
      if (TP.sr && !vOn) { if (tpS0 < 0) { tpS0 = k; tpSr = tpSay(); stage.insertBefore(tpSr, stage.firstChild); } else if (tpS0 !== k) { tpOut(tpSr); } }
      bd.classList.toggle("tpl", on && !sm); bd.classList.toggle("tpls", sm); bd.classList.remove("tplq");
      if (sm && q && TP.own === 2 && !bd.classList.contains("a11y")) { bd.style.setProperty("--tpq", TP.bg.c); bd.classList.add("tplq"); }
      if (!on || sm || tpK !== k || (tpL && tpL.parentNode && tpL.parentNode !== host)) { tpOut(tpL); tpL = null; }
      if (!sm || tpSk !== k) { tpOut(tpT); tpOut(tpB); tpT = tpB = null; tpSk = -1; }
      ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].forEach(function (p) { P[p] = ""; });
      if (!on) { return; }
      if (sm) {
        if (tpSk !== k) { tpSk = k; tpT = tpStrip(tpOf(k), 0); tpB = tpStrip(tpOf(k), 1); if (tpT) { stage.insertBefore(tpT, stage.firstChild); } if (tpB) { stage.appendChild(tpB); } }
        requestAnimationFrame(function () { var w = host.offsetWidth; [tpT, tpB].forEach(function (n) { if (n && w) { n.style.width = w + "px"; } }); });
        return;
      }
      if (!tpL) { tpL = tpLayer(k, host); tpK = k; }
      if (host.firstChild !== tpL) { host.insertBefore(tpL, host.firstChild); }
      if (q && TP.z && !tpL.classList.contains("tpo")) {
        var w = parseFloat(P.width) || qpanel.offsetWidth, band = tpL.querySelector(".tplc") ? 22 : 8, z = TP.z;
        if (z[0]) { P.paddingTop = Math.round(z[0] * w / aspect + band) + "px"; } if (z[2]) { P.paddingBottom = Math.round(z[2] * w / aspect + band) + "px"; }
        tpQ = requestAnimationFrame(tpFitQ);
        var cs = getComputedStyle(qpanel); if (z[1]) { P.paddingRight = Math.round(Math.max(z[1] * w + band, Math.min(48, parseFloat(cs.paddingRight)))) + "px"; } if (z[3]) { P.paddingLeft = Math.round(Math.max(z[3] * w + band, Math.min(48, parseFloat(cs.paddingLeft)))) + "px"; }
      }
      if (!tpOb && window.MutationObserver) { tpOb = new MutationObserver(function () { if (tpL && !tpL.parentNode) { tpSync(); } }); tpOb.observe(qpanel, { childList: true }); tpOb.observe(lslide, { childList: true }); }
    }
    var tpQ = 0;
    function tpFitQ() {
      var im = qpanel.querySelector(".qpic:not(.qdpic) .qimg"), mn = parseFloat(qpanel.style.minHeight) || 0, h; if (!im || !mn || !document.body.classList.contains("tpl") || qpanel.hidden) { return; }
      var st = im.style; st.maxHeight = st.width = st.marginLeft = ""; h = im.offsetHeight; if (qpanel.offsetHeight <= mn + 1) { return; }
      st.width = "auto"; st.marginLeft = "auto"; while (qpanel.offsetHeight > mn + 1 && h > 110) { h -= 10; st.maxHeight = h + "px"; }
    }
    function tpH() { var h = 0; [tpT, tpB].forEach(function (n) { if (n && n.parentNode) { h += n.offsetHeight + 12; } }); return h; }
    function tpPage(box, first, open) {
      if (!S.some(function (s) { return s.tp === 1; })) { return; }
      if (!tpT && tpSk < 0) { tpSk = 0; var k1 = first ? +((first.querySelector(".vblk") || box).getAttribute("data-k") || 0) : 0, ya = S[k1] && S[k1].tc || [];
        var ar = TP.e.filter(function (e, i) { return ya.indexOf(i) < 0; }); if (ya.length && ar.every(function (e) { return e.b || e.g || e.nm || e.n || (!e.t && e.h * 960 / aspect < 9); })) { ar = []; }
        tpT = tpStrip(ar, 0, vpage); tpB = tpStrip(TP.e, 1, vpage); if (TP.sr && tpS0 < 0) { tpS0 = idx; tpSr = tpSay(); } else { tpSr = null; } }
      if (first) { if (tpT && tpT.parentNode !== first) { first.insertBefore(tpT, first.firstChild); } if (tpSr && tpSr.parentNode !== first) { first.insertBefore(tpSr, first.firstChild); } }
      if (tpB && open) { box.insertBefore(tpB, box.querySelector(".vcred")); }
      if (TP.own === 2) { document.body.style.setProperty("--tpq", TP.bg.c); [].forEach.call(box.querySelectorAll(".vqp:not(.tpq)"), function (q) { var b = q.closest(".vblk"), k = b ? +b.getAttribute("data-k") : -1; if (S[k] && S[k].tp === 1) { q.classList.add("tpq"); } }); }
    }
/*}LZP*/    function fit() {/*LZP{*/
      tpSync();/*}LZP*/
      var cs = getComputedStyle(stage);
      var aw = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var ah = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var trb = $("vtrs");
      if (trb && !trb.hidden) { [].forEach.call(trb.querySelectorAll("summary"), function (sm) { ah -= sm.offsetHeight + 12; }); ah = Math.max(120, ah); }
      var w = Math.max(50, flow ? (document.body.classList.contains("a11y") ? Math.min(aw, 1000) : aw) : Math.min(aw, ah * aspect)), h = w / aspect;
      pgt.style.width = document.body.classList.contains("a11y") ? Math.floor(w) + "px" : "";
      wrap.style.width = Math.floor(w) + "px"; wrap.style.height = Math.floor(h) + "px";
      lslide.style.width = Math.floor(w) + "px"; lslide.style.height = Math.floor(h) + "px";
      var big = aspect >= 1.2 && window.innerWidth > 640 && !document.body.classList.contains("a11y");
      qpanel.style.width = big ? Math.floor(w) + "px" : ""; qpanel.style.minHeight = big ? Math.floor(h) + "px" : "";
      if (!lslide.hidden) { requestAnimationFrame(markScrollable); }/*LZG{*/
      gFit();/*}LZG*//*LZC{*/
      if (cM) { cSize(); cM.refit(); }/*}LZC*/
      navPad(); requestAnimationFrame(navPad);
    }
    window.addEventListener("resize", function () { setFlow(); fit(); });

    function frameOn(box, sl) {
      var on = !!(sl && typeof sl.fr === "string" && sl.fr);
      box.classList.toggle("fr", on);
      box.style.backgroundImage = on ? "url(\"" + sl.fr.replace(/["\\]/g, "") + "\")" : "";
      if (on) { box.style.setProperty("--frr", String(Math.max(0, Math.min(40, +sl.frr || 0)))); } else { box.style.removeProperty("--frr"); }/*LZP{*/
      tpBg(box, sl);/*}LZP*/
    }
    function embedNode(box, m) {
      box.innerHTML = "";
      if (navigator.onLine === false) {
        var ph = el("div", "ph");
        ph.setAttribute("role", "note");
        ph.appendChild(el("strong", null, m.title || L.video));
        ph.appendChild(el("span", null, L.offline));
        ph.appendChild(el("span", null, L.offlineTry));
        box.appendChild(ph);
        return;
      }
      var f = document.createElement("iframe");
      f.src = m.url; f.title = m.title || L.video; f.loading = "lazy";
      f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox");
      f.setAttribute("allow", "encrypted-media; picture-in-picture; fullscreen");
      f.setAttribute("allowfullscreen", ""); f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      box.appendChild(f);
      var a = el("a", "open", L.openVideo + " \u2197"); a.href = m.page; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", L.openVideo + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + (m.title || "") + " (" + L.newTab + ")");
      box.appendChild(a);
    }
    function videoFailed(box, v, k, key) {
      if (box.getAttribute("data-failed")) { return; }
      box.setAttribute("data-failed", "1");
      var ph = el("div", "ph err");
      ph.setAttribute("role", "alert");
      ph.appendChild(el("span", null, L.videoError));
      box.appendChild(ph);
      if (v.hasAttribute("data-req")) { markWatched(k, key, true); }
    }
    function renderMedia(sl, k) {
      mediaLayer.innerHTML = "";
      (sl.media || []).forEach(function (m, j) {
        var box = el("div", "mv");
        box.setAttribute("data-j", String(j));
        box.style.left = (m.x * 100) + "%"; box.style.top = (m.y * 100) + "%";
        box.style.width = (m.w * 100) + "%"; box.style.height = (m.h * 100) + "%";
        if (m.t === "v") {
          makeVideo(box, m, k, k + "." + j);
        } else {
          box.className = "mv emb";
          embedNode(box, m);
        }
        mediaLayer.appendChild(box);
      });
      (sl.links || []).forEach(function (l) {
        var a = el("a", "lk"); if (document.body.classList.contains("a11y") && (sl.tb || []).length) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
        a.href = l.url; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.setAttribute("aria-label", l.text + " (" + L.newTab + ")");
        a.style.left = (l.x * 100) + "%"; a.style.top = (l.y * 100) + "%"; a.style.width = (l.w * 100) + "%"; a.style.height = (l.h * 100) + "%";
        mediaLayer.appendChild(a);
      });
    }
    function makeVideo(box, m, k, key) {
          var v = document.createElement("video");
          v.controls = true; v.preload = "metadata"; v.setAttribute("playsinline", "");
          v.loop = !!m.loop;
          v.setAttribute("aria-label", m.title || L.video); if (m.vx) { v.vxm = m.of || m; }
          if (m.poster) { v.poster = m.poster; }
          var src = document.createElement("source"); src.src = m.src; src.type = m.type; v.appendChild(src);
          src.addEventListener("error", function () { videoFailed(box, v, k, key); });
          v.addEventListener("error", function () { videoFailed(box, v, k, key); });
          if (m.track) {
            var tr = document.createElement("track"); tr.kind = "captions"; tr.src = m.track; tr.srclang = C.lang || "es"; tr.label = L.captions; tr.default = true;
            v.appendChild(tr);
          }
          if (!m.noReq && (m.req || m.seqReq || seq) && !watched[key]) {
            v.setAttribute("data-req", "1");
            var maxT = vpos[key] || 0, vpSaved = maxT;
            if (maxT > 0) {
              v.setAttribute("data-vfrom", String(maxT));
              v.addEventListener("loadedmetadata", function () { if ((v.currentTime || 0) < 0.5 && !watched[key]) { try { v.currentTime = Math.min(maxT, Math.max(0, (v.duration || maxT) - 1)); } catch (e) {  } } }, { once: true });
            }
            var vpKeep = function () { var f = Math.floor(maxT); if (!watched[key] && f > 0 && f !== vpSaved) { vpos[key] = vpSaved = f; save(); } };
            v.addEventListener("pause", vpKeep);
            v.addEventListener("timeupdate", function () {
              if (!v.seeking && v.currentTime > maxT && v.currentTime - maxT < 1.5) { maxT = v.currentTime; if (maxT - vpSaved >= 10) { vpKeep(); } }
              if (isFinite(v.duration) && v.duration > 0 && (maxT >= v.duration * 0.95 || maxT >= v.duration - 0.35)) { markWatched(k, key); }
            });
            v.addEventListener("seeking", function () { if (!watched[key] && v.currentTime > maxT + 0.5) { v.currentTime = maxT; } });
            v.addEventListener("ended", function () { markWatched(k, key); });
          }
          box.appendChild(v);
    }
    function markWatched(k, key, failed) {
      if (watched[key]) { return; }
      watched[key] = true; delete vpos[key];
      if (vOn && idx !== k) { vFoot(); vPills(); vGate(); paintProgress(); }
      if (idx === k) {
        updateNav(); paintProgress();
        if (!failed && !pendingVideo(k) && !pendingLayout(k)) { status.textContent = "\u2713 " + L.watched; status.className = "done"; }
      }
      save();
    }
    function refreshEmbeds() {
      var sl = S[idx];
      if (!sl) { return; }
      var boxes = (sl.type === "layout" ? lslide : mediaLayer).querySelectorAll(".mv.emb");
      for (var i = 0; i < boxes.length; i++) {
        var m = sl.type === "layout" ? (sl.cells[+boxes[i].getAttribute("data-c")] || {}).m : (sl.media || [])[+boxes[i].getAttribute("data-j")];
        if (m && m.t !== "v") { embedNode(boxes[i], m); }
      }
    }

    function setVars(node, map) { Object.keys(map).forEach(function (k2) { if (map[k2]) { node.style.setProperty(k2, map[k2]); } }); }
    function rtEl(tag, cls, text, rt, inline) {
      var r = rt ? CRT.get({ t: text, tRt: rt }, "t", 5000) : null;
      if (!r) { return el(tag, cls, text); }
      var d = el(inline ? "span" : "div", (cls ? cls + " " : "") + "rt");
      d.appendChild(CRT.nodes(r, { inline: !!inline }));
      return d;
    }
    function optNodes(text, rt, max) {
      var r = rt ? CRT.oget({ t: text, tRt: rt }, "t", max || 500) : null;
      if (!r) { return document.createTextNode(text); }
      var fr = CRT.nodes(r, { inline: true }), p = fr.firstChild, out = document.createDocumentFragment();
      while (p && p.firstChild) { out.appendChild(p.firstChild); }
      return out;
    }
    function optEl(cls, text, rt, max) { var e = el("span", cls); if (rt) { e.className = (cls ? cls + " " : "") + "rt"; } e.appendChild(optNodes(text, rt, max)); return e; }
    function rtTitle(tag, cls, text, rt, max) {
      var r = rt ? CRT.tget({ t: text, tRt: rt }, "t", max || 300) : null;
      if (!r) { return el(tag, cls, text); }
      var e = el(tag, (cls ? cls + " " : "") + "rt");
      e.appendChild(tNodes(r));
      return e;
    }
    function tNodes(r) {
      var fr = CRT.nodes(r, { inline: true }), p = fr.firstChild, out = document.createDocumentFragment();
      while (p && p.firstChild) { out.appendChild(p.firstChild); }
      return out;
    }
    function textBlock(cls, c, eyebrowCls) {
      var d = el("div", "lpad " + (c.valign || "middle") + (c.align === "center" ? " center" : "") + (cls ? " " + cls : ""));
      if (c.eyebrow) { d.appendChild(el("p", eyebrowCls || "ley", c.eyebrow)); }
      var t = d, bx = c.bx;
      if (bx) {
        d.classList.add("hasbx"); t = el("div", "lbx bx-" + bx.s); d.appendChild(t);
        setVars(t, { "--bx-f": bx.f, "--bx-l": bx.l, "--bx-b": bx.b, "--bx-ob": bx.ob });
      }
      if (c.title) {
        var ti = rtTitle("h2", "lti", c.title, c.titleRt, 300);
        if (bx && bx.s === "label") { var bd = el("div", "lband"); bd.appendChild(ti); t.appendChild(bd); } else { t.appendChild(ti); }
      }
      if (c.body) { var bo = rtEl("p", "lbo", c.body, c.bodyRt); if (bx && bx.s === "label") { var bw = el("div", "lbxb"); bw.appendChild(bo); t.appendChild(bw); } else { t.appendChild(bo); } }
      return d;
    }
    /*LZA{*/
    var lzaFrom, lzaPend = null;
    function lzaCell(box, c) {
      if (VT || lzaFrom === idx || !c || ["fade", "up", "zoom"].indexOf(c.an) < 0) { return; }
      box.classList.add("lza-" + c.an);
      var d = { 300: ".3s", 600: ".6s", 1000: "1s" }[c.ad]; if (d) { box.style.animationDelay = d; }
    }
    function lzaShow(sl) {
      [lslide, wrap, qpanel].forEach(function (x) { if (x) { x.classList.remove("lza-f", "lza-s", "lza-b"); } }); stage.classList.remove("lza-clip");
      lzaPend = null;
      if (VT || firstShow || lzaFrom === idx || (C.atr !== "fade" && C.atr !== "slide")) { return; }
      lzaPend = { t: sl.type === "layout" ? lslide : sl.src ? wrap : qpanel, c: C.atr === "slide" ? "lza-s" : "lza-f", b: typeof lzaFrom === "number" && lzaFrom > idx };
      if (sl.type === "layout" || !sl.src) { lzaGo(); }
    }
    function lzaReplay() {
      if (VT) { return; }
      [].forEach.call(lslide.querySelectorAll(".lc.lza-fade,.lc.lza-up,.lc.lza-zoom"), function (b) { var cl = [].filter.call(b.classList, function (x) { return /^lza-/.test(x); }); cl.forEach(function (x) { b.classList.remove(x); }); void b.offsetWidth; cl.forEach(function (x) { b.classList.add(x); }); });
    }
    function lzaGo() {
      var p = lzaPend; lzaPend = null;
      if (!p || !p.t) { return; }
      void p.t.offsetWidth;
      p.t.classList.add(p.c); if (p.b) { p.t.classList.add("lza-b"); }
      if (p.c === "lza-s") { stage.classList.add("lza-clip"); }
      p.t.addEventListener("animationend", function z(ev) { if (ev.target !== p.t) { return; } p.t.removeEventListener("animationend", z); p.t.classList.remove("lza-f", "lza-s", "lza-b"); stage.classList.remove("lza-clip"); });
    }
    /*}LZA*/function renderLayout(k) {
      var sl = S[k];
      lslide.innerHTML = "";
      var veil = Array.isArray(sl.veil) ? (sl.veil[0] ? "rgba(20,20,20," : "rgba(255,255,255,") + Math.max(0, Math.min(0.9, +sl.veil[1] || 0)) + ")" : null;
      lslide.style.backgroundImage = sl.bgSrc ? (veil ? "linear-gradient(" + veil + "," + veil + "), " : "") + "url(\"" + sl.bgSrc + "\")" : "";
      if (sl.bg) { lslide.style.setProperty("--t-bg", sl.bg); } else { lslide.style.removeProperty("--t-bg"); }
/*LZP{*/      if (TP.ix) { Object.keys(TP.ix).forEach(function (n) { if (sl.tb1) { lslide.style.setProperty("--" + n, TP.ix[n]); } else { lslide.style.removeProperty("--" + n); } }); }
/*}LZP*/      lslide.classList.toggle("fpre", !!sl.fpre);
      if (lslide.id !== "lslide") { lslide.setAttribute("aria-label", L.page + " " + pno(k) + " " + L.of + " " + ptot()); lslide.setAttribute("role", "region"); lslide.setAttribute("data-pgl", String(k)); }
      var host = lslide, filOn = !!(sl.fil && lslide.id === "lslide");
      lslide.classList.toggle("fil", !!sl.fil);
      if (!filOn) { FIL_VARS.forEach(function (v) { lslide.style.removeProperty(v); }); }
      if (filOn) { host = el("div", "filz"); lslide.appendChild(host); }
      sl.cells.forEach(function (c, j) {
        var box = el("div", "lc"), key = k + "." + j;
        box.style.left = (c.x * 100) + "%"; box.style.top = (c.y * 100) + "%"; box.style.width = (c.w * 100) + "%"; box.style.height = (c.h * 100) + "%";
/*LZP{*/        if (c.f) { setVars(box, { "--fx": c.f[0] * 100 + "%", "--fy": c.f[1] * 100 + "%", "--fw": c.f[2] * 100 + "%", "--fh": c.f[3] * 100 + "%" }); box.classList.add("tpf"); }
/*}LZP*/        box.style.setProperty("--r", String(sl.r)); box.style.setProperty("--rf", String(Math.round(sl.r / 12 * 1000) / 1000));
        host.appendChild(box);/*LZA{*/lzaCell(box, c);/*}LZA*/
        if (sl.fil) { setVars(box, { "--cx": box.style.left, "--cy": box.style.top, "--cw": box.style.width, "--ch": box.style.height }); }
        if (!c.k) { box.setAttribute("aria-hidden", "true"); return; }
        box.classList.add("k-" + c.k);
        if (c.k === "card") { box.style.left = "calc(" + (c.x * 100) + "% - 1px)"; box.style.top = "calc(" + (c.y * 100) + "% - 1px)"; box.style.width = "calc(" + (c.w * 100) + "% + 2px)"; box.style.height = "calc(" + (c.h * 100) + "% + 2px)"; }
        if (c.k === "card" && (c.front.img || c.back.img)) { box.classList.add("has-img"); }
        if (c.k === "card") {
          var hd = c.h * 960 / (C.aspect > 0 ? C.aspect : 16 / 9), py = Math.max(0, (hd - 320) / 2);
          setVars(box, { "--pl": String(c.x < 0.005 ? 36 : 11), "--pr": String(c.x + c.w > 0.995 ? 36 : 11),
            "--pt": String(Math.round(Math.max(c.y < 0.005 ? 36 : 11, py))), "--pb": String(Math.round(Math.max(c.y + c.h > 0.995 ? 36 : 11, py))) });
        }
        var col = c.c || {};
        setVars(box, { "--c-bg": col.bg, "--c-text": col.text, "--c-accent": col.accent, "--c-btn": col.button, "--c-onbtn": col.onButton,
          "--c-front": col.bg, "--c-onfront": col.text, "--c-back": col.back, "--c-onback": col.onBack, "--rt-p": col.tPri, "--rt-s": col.tSec, "--fbtn-fg": col.flip, "--c-ey": col.ey });
        if (c.k === "audio" || c.k === "file") { setVars(box, { "--c-card": col.card, "--c-sub": col.sub, "--c-trk": col.trk }); }
        if (c.k === "text") {
          var tb = textBlock("s-" + (c.size || "m"), c);
          if (j === chipCell(k)) { var ey0 = tb.querySelector(".ley"), chp = verdictChip(k); if (ey0) { tb.replaceChild(chp, ey0); } else { tb.insertBefore(chp, tb.firstChild); } }
          box.appendChild(tb);
        } else if (c.k === "image") {
          var im = el("img", "limg" + (c.fit === "contain" ? " contain" : "")); im.src = c.src; im.alt = c.alt || ""; im.decoding = "async"; decor(im, c.dec);
          if (c.fp) { im.classList.add("fp"); im.style.setProperty("--ofp", c.fp[0] + "% " + c.fp[1] + "%"); }
          if (c.z > 1) { im.classList.add("fz"); im.style.setProperty("--oz", String(c.z)); box.classList.add("zm"); }
          if (c.chr) { box.classList.add("chr"); }
          box.appendChild(im);
        } else if (c.k === "imagetext") {
          var itWide = c.w * (C.aspect > 0 ? C.aspect : 16 / 9) > c.h * 2;
          var it = el("div", "lit" + (c.pos === "left" || itWide ? " left" : ""));
          if (c.src) { var im2 = el("img", "limg"); im2.src = c.src; im2.alt = c.alt || ""; decor(im2, c.dec); it.appendChild(im2); }
          var tp = el("div", "lpad top");
          if (c.title) { tp.appendChild(rtTitle("h2", "lti", c.title, c.titleRt, 300)); }
          if (c.body) { tp.appendChild(rtEl("p", "lbo", c.body, c.bodyRt)); }
          it.appendChild(tp); box.appendChild(it);
        } else if (c.k === "link") {
          var lk = el("div", "lpad middle llink");
          if (c.title) { lk.appendChild(rtTitle("h2", "lti", c.title, c.titleRt, 300)); }
          if (c.body) { lk.appendChild(rtEl("p", "lbo", c.body, c.bodyRt)); }
          var a = el("a", "lbtn", (c.label || c.url) + " "); a.appendChild(arw("\u2197")); a.href = c.url; a.target = "_blank"; a.rel = "noopener noreferrer";
          a.setAttribute("aria-label", (c.label || c.url) + " (" + L.newTab + ")");
          lk.appendChild(a); box.appendChild(lk);
        } else if (c.k === "card") {
          var b = el("button", "lcard"); b.type = "button";
          var flipped = false, cardNo = sl.cells.slice(0, j + 1).filter(function (x) { return x && x.k === "card"; }).length;
          b.setAttribute("aria-pressed", "false");
          var inner = el("span", "lcard-in");
          function face(cls, f, hint) {
            var fc = el("span", "face " + cls), tx = fc, fx = f.fx;
            if (fx) {
              fc.className += " fx sz-" + fx.sz + " al-" + fx.al;
              var bgl = el("span", "fbgl"); bgl.setAttribute("aria-hidden", "true");
              bgl.style.background = fx.m === "gradient" ? "linear-gradient(135deg," + fx.c1 + "," + fx.c2 + ")" : fx.c1;
              bgl.style.opacity = String(fx.op / 100);
              fc.appendChild(bgl); fc.style.color = fx.fg;
            }
            if (f.img) {
              var pos = fx && fx.m === "image" ? "bg" : (c.imgPos || "top");
              fc.className = "face " + cls + (fx ? " fx sz-" + fx.sz + " al-" + fx.al : "") + " has-img ip-" + pos;
              var fi9 = pic(f.img, "fimg"); fi9.alt = ""; fi9.setAttribute("aria-hidden", "true"); fc.appendChild(fi9);
              var vl = pos === "bg" && c.veil && c.veil[cls];
              if (vl) {
                var ve = el("span", "fveil"), rgb = [1, 3, 5].map(function (n2) { return parseInt(vl.color.substr(n2, 2), 16); });
                var rg = "rgba(" + rgb.join(",") + ",";
                ve.style.backgroundImage = "linear-gradient(to top," + rg + vl.a + ") 0," + rg + vl.a + ") 62%," + rg + (Math.round(vl.a * 10) / 100) + ") 100%)";
                fc.appendChild(ve);
              }
              tx = el("span", "ftxt"); fc.appendChild(tx);
            }
            if (cls === "front" && !f.img && (!fx || (fx.al === "auto" && fx.sz === "m"))) { var no = el("span", "fno", (cardNo < 10 ? "0" : "") + cardNo);  no.setAttribute("aria-hidden", "true"); tx.appendChild(no); }
            if (f.title) { var t = rtTitle("span", "lti", f.title, f.titleRt, 300); tx.appendChild(t); }
            if (f.body) { tx.appendChild(rtEl("span", "lbo", f.body, f.bodyRt, true)); }
            if (f.img && f.img.alt && !f.img.dec) { tx.appendChild(el("span", "vh", " " + PL.gImg + " " + f.img.alt + " ")); }
            var fh = el("span", "fhint"), mt = /^([\u21bb\u21ba]) (.+)$/.exec(hint);
            if (mt) { fh.appendChild(arw(mt[1])); fh.appendChild(document.createTextNode(" " + mt[2])); } else { fh.textContent = hint; }
            fc.appendChild(fh);
            var fb = el("span", "fbtn"); fb.setAttribute("aria-hidden", "true"); fb.appendChild(uiIcon("flip")); fc.appendChild(fb);
            return fc;
          }
          var fFront = face("front", c.front, "\u21bb " + L.flip), fBack = face("back", c.back, "\u21ba " + L.flipBack);
          fFront.setAttribute("aria-hidden", "false"); fBack.setAttribute("aria-hidden", "true");
          inner.appendChild(fFront); inner.appendChild(fBack);
          var said = function (f) { return [f.title, f.body, f.img && !f.img.dec && f.img.alt ? PL.gImg + " " + f.img.alt : ""].filter(Boolean).join(". "); };
          b.appendChild(inner);
          var fbk = el("span", "fbk"), bfx = c.back && c.back.fx; fbk.setAttribute("aria-hidden", "true"); fbk.hidden = true;
          if (bfx && bfx.m !== "image") { fbk.style.background = bfx.m === "gradient" ? "linear-gradient(135deg," + bfx.c1 + "," + bfx.c2 + ")" : bfx.c1; fbk.style.opacity = String(bfx.op / 100); } else { fbk.style.background = "var(--c-back)"; }
          box.appendChild(fbk);
          var live = el("span", "vh"); live.setAttribute("aria-live", "polite");
          b.addEventListener("click", function () {
            flipped = !flipped;
            b.setAttribute("aria-pressed", String(flipped)); fbk.hidden = !flipped;
            fFront.setAttribute("aria-hidden", String(flipped)); fBack.setAttribute("aria-hidden", String(!flipped));
            live.textContent = flipped ? L.back + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + said(c.back) : L.front + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + said(c.front);
            if (flipped && !cdone[key]) { cdone[key] = true; updateNav(); paintProgress(); save(); }
          });
          box.appendChild(b); box.appendChild(live);
        } else if (c.k === "video") {
          var vb = el("div", "mv");
          vb.setAttribute("data-c", String(j));
          if (c.m.t === "v") { var mm = {}; Object.keys(c.m).forEach(function (x) { mm[x] = c.m[x]; }); mm.of = c.m; if (seq) { mm.seqReq = 1; } makeVideo(vb, mm, k, key); }
          else { vb.className = "mv emb"; embedNode(vb, c.m); }
          box.appendChild(vb);
        } else if (c.k === "audio") {
          box.appendChild(buildAudio(c));
        } else if (c.k === "file") {
          box.appendChild(buildFile(c));
        } else if (c.k === "hotspots") {
          renderHotspots(box, c, k, key);
        } else if (c.k === "infographic") {
          renderInfographic(box, c, k, key);
        } else if (c.k === "dec") {
          box.appendChild(buildDecCell(c, k, j));
        } else if (c.k === "steps") {
          box.appendChild(buildSteps(c, k, j, key));
        } else if (c.k === "quiz") {
          var qb = el("div", "lquiz"); if (/^#[0-9a-f]{6}$/i.test(col.bg || "") && [1, 3, 5].reduce(function (t, i, j) { var v = parseInt(col.bg.substr(i, 2), 16) / 255; return t + [0.2126, 0.7152, 0.0722][j] * (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0) < 0.2) { qb.classList.add("dk"); box.classList.add("qdk"); }
          buildQuiz(qb, { qtype: "single", prompt: c.prompt, options: c.options, fbOk: c.fbOk, fbKo: c.fbKo, promptRt: c.promptRt, fbOkRt: c.fbOkRt, fbKoRt: c.fbKoRt }, key, "h3", "-" + k + "-" + j);
          box.appendChild(qb);
        }
      });
      var fitRoot = lslide;
      if (filOn) { fitFil(lslide, sl); }
      var cf = sl.cells.filter(function (c) { return c && c.k; }); lslide.classList.toggle("chr2", !filOn && cf.length === 2 && cf.some(function (c) { return c.chr; }) && cf.some(function (c) { return c.k === "text" && !c.bx; })); lslide.classList.toggle("chrl", !!cf[0] && !!cf[0].chr); if (lslide.classList.contains("chr2")) { requestAnimationFrame(function () { fitChr(lslide); }); }
      requestAnimationFrame(function () { fitRich(fitRoot); if (filOn) { fitFil(fitRoot, sl); } markScrollable(); });
    }
    var filMq = window.matchMedia ? window.matchMedia("(max-width: 640px)") : null;
    var FIL_VARS = ["--fil-h", "--fil-bs", "--fil-bp", "--fil-x", "--fil-y", "--fil-w", "--fil-hh"];
    function filWrap(x, sl) {
      var z = el("div", "filz"), cells = [].slice.call(x.querySelectorAll(".lc"));
      cells.forEach(function (n) { z.appendChild(n); });
      [].slice.call(x.children).forEach(function (n) { if (!n.classList.contains("vh")) { x.removeChild(n); } });
      x.appendChild(z);
      fitFil(x, sl);
    }
    function filPad(z, t, r, b, l) { z.style.padding = (t == null ? "" : Math.round(t) + "px " + Math.round(r) + "px " + Math.round(b) + "px " + Math.round(l) + "px"); }
    function fitFil(box, sl) {
      var z = box && box.querySelector(".filz");
      if (!z || !sl || !sl.fil) { return; }
      var narrow = filMq ? filMq.matches : window.innerWidth <= 640, a11y = document.body.classList.contains("a11y"), vert = box.id !== "lslide";
      FIL_VARS.forEach(function (v) { box.style.removeProperty(v); });
      z.removeAttribute("role"); z.removeAttribute("aria-label"); z.removeAttribute("tabindex"); filPad(z, null);
      box.classList.remove("filc", "fild", "filv");
      if (a11y) { return; }
      filCells(box, false);
      if (!narrow) { if (vert) { box.classList.add("filv"); filCells(box, true); } return; }
      var f = sl.fil, ir = f.r || 16 / 9, W = box.clientWidth || window.innerWidth, zz = f.z || [0.1, 0.1, 0.1, 0.1];
      var H;
      if (vert) { H = Math.round(Math.max(360, Math.min(640, window.innerHeight * 0.78))); }
      else {
        var top = box.getBoundingClientRect().top + (window.pageYOffset || 0), ctl = $("controls"), cb = window.innerHeight;
        if (ctl) { var cr = ctl.getBoundingClientRect(); if (getComputedStyle(ctl).position === "fixed" && cr.top > window.innerHeight / 2) { cb = cr.top; } }
        H = Math.max(360, Math.round(cb - Math.max(0, top) - 12));
      }
      if (f.m === "c") {
        box.classList.add("filc");
        box.style.setProperty("--fil-bp", Math.round(f.f[0] * 100) + "% 50%");
        var bh = H, k2, P, ox, side = function () { P = bh * ir; ox = (P - W) * f.f[0]; return [Math.max(12, W - ((1 - zz[1]) * P - ox) + 6), Math.max(12, zz[0] * P - ox + 6)]; };
        for (k2 = 0; k2 < 8; k2++) {
          var sd = side(); filPad(z, 0, sd[0], 0, sd[1]);
          var nb = Math.max(H, Math.ceil(z.scrollHeight / Math.max(0.3, 1 - zz[2] - zz[3])) + 4, Math.ceil(W * 1.05 / ((1 - zz[0] - zz[1]) * ir)));
          if (nb <= bh && k2) { break; }
          bh = Math.max(bh, nb);
        }
        var sd2 = side(); filPad(z, zz[2] * bh, sd2[0], zz[3] * bh, sd2[1]);
        box.style.setProperty("--fil-h", bh + "px");
        if (!z.__roc && typeof ResizeObserver === "function") {
          var last = 0;
          z.__roc = new ResizeObserver(function () { var hh = 0; [].forEach.call(z.children, function (c) { hh += c.offsetHeight; }); if (Math.abs(hh - last) > 1 && box.classList.contains("filc")) { last = hh; requestAnimationFrame(function () { fitFil(box, sl); }); } });
          [].forEach.call(z.children, function (c) { z.__roc.observe(c); });
        }
        return;
      }
      box.classList.add("fild");
      var r = f.m, iw = 1000, ih = iw / ir;
      var place = function (sc) {
        var sw = r[2] * iw * sc, sh = r[3] * ih * sc, sx = (W - sw) / 2, sy = (H - sh) / 2, ins = 6;
        box.style.setProperty("--fil-h", H + "px");
        box.style.setProperty("--fil-bs", Math.round(iw * sc) + "px auto");
        box.style.setProperty("--fil-bp", Math.round(sx - r[0] * iw * sc) + "px " + Math.round(sy - r[1] * ih * sc) + "px");
        var vx = Math.max(sx, 4) + ins, vw = Math.min(sx + sw, W - 4) - ins - vx;
        box.style.setProperty("--fil-x", Math.round(vx) + "px"); box.style.setProperty("--fil-y", Math.round(sy + ins) + "px");
        box.style.setProperty("--fil-w", Math.max(40, Math.round(vw)) + "px"); box.style.setProperty("--fil-hh", Math.max(40, Math.round(sh - 2 * ins)) + "px");
        return sh;
      };
      var sc0 = Math.min(0.9 * W / (r[2] * iw), 0.92 * H / (r[3] * ih)), sh0 = place(sc0);
      var want = Math.min(0.62 * H, 280);
      if (z.scrollHeight > z.clientHeight + 1 && sh0 < want) { place(sc0 * want / sh0); }
      filRole(z); filWatch(z);
    }
    function filRole(z) {
      var box = z.parentNode, on = !!box && box.classList.contains("fild") && z.scrollHeight > z.clientHeight + 1;
      if (on) { z.setAttribute("role", "region"); z.setAttribute("aria-label", filName(z, box, -1)); z.setAttribute("tabindex", "0"); }
      else { z.removeAttribute("role"); z.removeAttribute("aria-label"); z.removeAttribute("tabindex"); }
    }
    function filName(c, box, n) {
      var k = box && box.getAttribute ? box.getAttribute("data-k") : null, pg = k != null && k !== "" && isFinite(+k) ? +k + 1 : (box && box.id === "lslide" ? idx + 1 : null);
      var hd = c ? c.querySelector(".lti, h2, h3") : null, ht = hd ? String(hd.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80) : "";
      return (L.filScr || "Contenido de la pantalla") + (pg ? ", " + String(L.page || "Página").toLowerCase() + " " + pg : "") + (ht ? /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + ht : n >= 0 ? ", " + (L.filBlk || "bloque") + " " + (n + 1) : "");
    }
    function filCells(box, on) {
      [].forEach.call(box.querySelectorAll(".filz > .lc"), function (c, n) {
        var over = on && c.scrollHeight > c.clientHeight + 1;
        if (over) { c.setAttribute("role", "region"); c.setAttribute("aria-label", filName(c, box, n)); c.setAttribute("tabindex", "0"); }
        else if (c.getAttribute("data-filr") || on === false) { if (c.getAttribute("data-filr")) { c.removeAttribute("role"); c.removeAttribute("aria-label"); c.removeAttribute("tabindex"); } }
        if (over) { c.setAttribute("data-filr", "1"); } else { c.removeAttribute("data-filr"); }
        if (on && !c.__ro && typeof ResizeObserver === "function") { c.__ro = new ResizeObserver(function () { if (box.classList.contains("filv")) { filCells(box, true); } }); c.__ro.observe(c); if (c.firstChild) { c.__ro.observe(c.firstChild); } }
      });
    }
    function filWatch(z) {
      if (z.__ro || typeof ResizeObserver !== "function") { return; }
      z.__ro = new ResizeObserver(function () { filRole(z); });
      z.__ro.observe(z); [].forEach.call(z.querySelectorAll(".lc"), function (c) { z.__ro.observe(c); });
    }
    function fitFilAll() {
      if (lslide && !lslide.hidden && lslide.id === "lslide" && lslide.classList.contains("fil")) { fitFil(lslide, S[idx]); }
      var vp = $("vpage");
      if (vp && !vp.hidden) { [].forEach.call(vp.querySelectorAll(".vsl.fil"), function (x) { var k2 = +x.getAttribute("data-k"); if (S[k2]) { fitFil(x, S[k2]); } }); }
    }
    var filT = 0;
    window.addEventListener("resize", function () { clearTimeout(filT); filT = setTimeout(fitFilAll, 80); });
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { fitFilAll(); }); }
    var FIT_MIN = 0.5;
    function overAmt(c) {
      var d = Math.max(0, c.scrollHeight - c.clientHeight - 1) + Math.max(0, c.scrollWidth - c.clientWidth - 1);
      var fs = c.querySelectorAll(".face,.igi,.stc");
      for (var i = 0; i < fs.length; i++) {
        var f = fs[i]; if (!f.getClientRects().length) { continue; }
        if (getComputedStyle(f).overflow === "visible") { if (f.classList.contains("igi") && f.querySelector(".rts")) { d += Math.max(0, f.scrollHeight - f.clientHeight - 1); } continue; }
        d += Math.max(0, f.scrollHeight - f.clientHeight - 1) + Math.max(0, f.scrollWidth - f.clientWidth - 1);
      }
      var sh = c.querySelector(".igshape");
      if (sh && sh.getClientRects().length) {
        var ps = c.querySelectorAll(".t-sectors .igi,.t-pyramid .igi");
        for (var j = 0; j < ps.length; j++) {
          var p = ps[j]; if (!p.querySelector(".rts")) { continue; }
          var mh = parseFloat(getComputedStyle(p).minHeight) || 40;
          var pt = p.querySelector(".igt");
          var cap = p.closest(".t-sectors") ? mh * 3.4 : mh * 2.4, li = p.parentNode; if (p.closest(".t-pyramid") && li && li.clientHeight) { cap = Math.max(mh, Math.min(cap, li.clientHeight)); }
          d += Math.max(0, p.offsetHeight - cap - 1) + Math.max(0, p.scrollWidth - p.clientWidth - 1) + (pt ? Math.max(0, pt.scrollWidth - pt.clientWidth - 1) : 0);
        }
        if (c.querySelector(".igi .rts")) {
          var cr = c.getBoundingClientRect(), ti = c.querySelector(".igti"), tr = ti ? ti.getBoundingClientRect() : null, rs = [];
          for (var q = 0; q < ps.length; q++) {
            var r = ps[q].getBoundingClientRect(); rs.push(r);
            if (tr && r.top < tr.bottom - 1 && r.right > tr.left && r.left < tr.right) { d += tr.bottom - r.top; }
            d += Math.max(0, r.bottom - cr.bottom - 1) + Math.max(0, cr.top - r.top - 1);
          }
          for (var a = 0; a < rs.length; a++) { for (var bq = a + 1; bq < rs.length; bq++) {
            var A = rs[a], Bq = rs[bq], ov = Math.min(A.bottom, Bq.bottom) - Math.max(A.top, Bq.top), oh = Math.min(A.right, Bq.right) - Math.max(A.left, Bq.left);
            if (ov > 1 && oh > 1) { d += ov; }
          } }
        }
      }
      return d;
    }
    function compactPills(c) {
      var sh = c.querySelector(".igshape");
      var ps = c.querySelectorAll(".t-sectors .igi,.t-pyramid .igi"), i, p;
      for (i = 0; i < ps.length; i++) { ps[i].classList.remove("wide", "lg"); }
      if (!ps.length || !sh || !sh.getClientRects().length) { return; }
      function tall(x) {
        var mh = parseFloat(getComputedStyle(x).minHeight) || 40, t = x.querySelector(".igt"), lh = t ? parseFloat(getComputedStyle(t).lineHeight) : 0;
        return (t && lh > 0 && t.offsetHeight > lh * 1.5) || x.offsetHeight > mh * 2.4;
      }
      var big = [];
      for (i = 0; i < ps.length; i++) { if (tall(ps[i])) { big.push(ps[i]); } }
      big.forEach(function (x) { x.classList.add("wide"); });
      big.forEach(function (x) { if (tall(x)) { x.classList.add("lg"); } });
    }
    function growTimeline(c) {
      var l = c.querySelector(".t-timeline .igl"); if (!l) { return; }
      l.classList.remove("grow");
      var it = l.querySelectorAll(".igi");
      for (var i = 0; i < it.length; i++) { if (it[i].scrollHeight > it[i].clientHeight + 1) { l.classList.add("grow"); return; } }
    }
    function fitSteps(c) {
      var w = c.querySelector(".lstp"), tb = w.querySelector(".stb") || w.querySelector(".ssub"); if (getComputedStyle(c).overflowY === "visible") { return; }
      function sobra() { return Math.max(c.scrollHeight - c.clientHeight, c.scrollWidth - c.clientWidth); }
      function pon(g, f) { w.classList.toggle("cp", g > 0); w.classList.toggle("cp2", g > 1); if (f < 1) { w.style.setProperty("--st-fit", String(f)); } else { w.style.removeProperty("--st-fit"); } }
      function cabe(g, f) { pon(g, f); return sobra() <= 0; }
      if (cabe(0, 1) || cabe(1, 1) || cabe(1, 0.95) || cabe(2, 1) || cabe(2, 0.95)) { return; }
      pon(2, 1); var px = tb ? parseFloat(getComputedStyle(tb).fontSize) || 14 : 14, min = Math.max(0.8, Math.min(1, 12 / px)), ult = 1;
      for (var f = 0.9; f >= min - 0.001; f = Math.round((f - 0.05) * 100) / 100) { ult = f; if (cabe(2, f)) { return; } }
      pon(2, ult); if (sobra() === 1) { c.classList.add("justa"); }
    }
    function fitWhole(c) {
      if (c.querySelector(".lstp")) { fitSteps(c); return; } if (overAmt(c) <= 0) { return; }
      var lo = 1, hi = 10, best = 10;
      function at(k) { c.style.setProperty("--lc-fit", String(Math.round((1 - 0.05 * k) * 100) / 100)); return overAmt(c) <= 0; }
      if (!at(hi)) { c.style.removeProperty("--lc-fit"); return; }
      hi--;
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (at(mid)) { best = mid; hi = mid - 1; } else { lo = mid + 1; } }
      c.style.setProperty("--lc-fit", String(Math.round((1 - 0.05 * best) * 100) / 100));
      c.classList.add("rtfit");
    }
    function igWords(c, a11y) {
      var ig = c.querySelector(".ig"); if (!ig) { return; }
      var ts = [].slice.call(ig.querySelectorAll(".igti,.igt,.igb"));
      ig.classList.remove("wr", "nw"); ts.forEach(function (t) { if (t.igf) { t.style.fontSize = ""; t.igf = 0; } t.classList.remove("igcut"); }); if (!a11y) { return; }
      var largo = function (t) { return t.scrollWidth > t.clientWidth + 1; };
      ig.classList.add("nw"); if (!ts.some(largo)) { return; }
      ig.classList.add("wr");
      ts.forEach(function (t) { if (!largo(t)) { return; } var f = parseFloat(getComputedStyle(t).fontSize) || 16; while (f > 14 && largo(t)) { f = Math.max(14, f - 1); t.style.fontSize = f + "px"; t.igf = 1; } if (largo(t)) { t.classList.add("igcut"); } });
    }
    function fitCell(c, a11y) {
      if (c.closest && c.closest(".vsl.fil")) { return; }
      c.style.removeProperty("--rt-fit"); c.style.removeProperty("--lc-fit"); c.classList.remove("rtfit");
      var tg = c.querySelector(".igl.tight"); if (tg) { tg.classList.remove("tight"); }
      if (!a11y) { compactPills(c); growTimeline(c); }
      var st = c.querySelector(".lstp"); if (st) { st.classList.remove("cp", "cp2"); st.style.removeProperty("--st-fit"); c.classList.remove("justa"); }
      igWords(c, a11y); if (a11y) { return; }
      if (overAmt(c) <= 0) { if (st) { fitSteps(c); } return; }
      if (!c.querySelector(".rts")) { fitWhole(c); return; }
      var lo = 1, hi = 10, best = 10;
      function at(k) { c.style.setProperty("--rt-fit", String(Math.round((1 - 0.05 * k) * 100) / 100)); return overAmt(c) <= 0; }
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (at(mid)) { best = mid; hi = mid - 1; } else { lo = mid + 1; } }
      c.style.setProperty("--rt-fit", String(Math.round((1 - 0.05 * best) * 100) / 100));
      c.classList.add("rtfit");
      var pz = c.querySelector(".t-puzzle .igl,.t-path .igl");
      if (pz && best === 10 && overAmt(c) > 0) {
        pz.classList.add("tight"); lo = 1; hi = 10; best = 10;
        if (at(0)) { best = 0; } else { while (lo <= hi) { var m2 = (lo + hi) >> 1; if (at(m2)) { best = m2; hi = m2 - 1; } else { lo = m2 + 1; } } }
        c.style.setProperty("--rt-fit", String(Math.round((1 - 0.05 * best) * 100) / 100));
      }
      fitWhole(c);
    }
    function fitRich(root) {
      root = root || lslide;
      if (!root || !root.querySelectorAll) { return; }
      var cells = root.querySelectorAll(".lc"), a11y = document.body.classList.contains("a11y");
      for (var i = 0; i < cells.length; i++) { fitCell(cells[i], a11y); }
    }
    function fitAll() { var v = document.getElementById("vpage"); if (v && !v.hidden) { fitRich(v); } if (lslide && !lslide.hidden) { fitRich(lslide); } }
    var fitT = 0;
    window.addEventListener("resize", function () { clearTimeout(fitT); fitT = setTimeout(fitAll, 120); });
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitAll); }
    var SVGNS = "http://www.w3.org/2000/svg";
    function svgEl(tag, attrs) { var e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(function (a) { e.setAttribute(a, attrs[a]); }); return e; }
    function svgIcon(name) {
      var d = Object.prototype.hasOwnProperty.call(ICO, name) ? ICO[name] : null;
      if (!Array.isArray(d)) { return null; }
      var s2 = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" });
      d.forEach(function (x) { s2.appendChild(svgEl("path", { d: String(x) })); });
      return s2;
    }
    function explorePending() { return countedSlides().some(slidePend); }
    function slidePend(k) {
      return (function () {
        if (softNav(k) && ((S[k].media && pendingVideo(k)) || pendingLayout(k) === "video")) { return true; }
        if (S[k].type !== "layout") { return false; } for (var j = 0; j < S[k].cells.length; j++) { var p = cellPending(k, j); if (p === "points" || p === "items" || p === "steps") { return true; } } return false; })();
    }
    function checkDone() {
      if (!hasQuiz && countViewed() === countedSlides().length && !done && !explorePending()) { done = true; if (lms) { SCORM12.set("cmi.core.lesson_status", "completed"); } }
    }
    function markSeen(key, n) {
      var m = seenMask[key] || 0;
      if (m & (1 << n)) { return false; }
      seenMask[key] = m | (1 << n);
      checkDone(); updateNav(); paintProgress(); save();
      return true;
    }

    var bubble = null;
    function closeBubble(focusPin) {
      if (!bubble) { return; }
      var b = bubble; bubble = null;
      if (b.unInert) { b.unInert(); }
      stopMedia(b.node);
      if (b.node.parentNode) { b.node.parentNode.removeChild(b.node); }
      document.removeEventListener("pointerdown", b.outside, true);
      if (b.onEsc) { document.removeEventListener("keydown", b.onEsc, true); }
      b.pin.setAttribute("aria-expanded", "false");
      if (focusPin) { b.pin.focus(); }
    }
    function stopMedia(node) {
      [].forEach.call(node.querySelectorAll("video"), function (v) { try { v.pause(); } catch (e) {  } });
      [].forEach.call(node.querySelectorAll("iframe"), function (f) { if (f.parentNode) { f.parentNode.removeChild(f); } });
    }
    function pointContent(box, p, k, key) {
      var media = false;
      (p.b || []).forEach(function (b) {
        if (b.t === "t") { box.appendChild(rtEl("p", "hsp", b.body, b.bodyRt)); }
        else if (b.t === "i") {
          var im = el("img", "hsi"); im.src = b.src; im.alt = b.alt || ""; im.decoding = "async"; decor(im, b.dec); box.appendChild(im); media = true;
          im.addEventListener("load", function () { if (bubble && bubble.node.contains(im)) { placeBub(bubble.node, bubble.pin); } });
        } else if (b.t === "l") {
          var a = el("a", "hsl"); a.href = b.url; a.target = "_blank"; a.rel = "noopener noreferrer";
          a.appendChild(document.createTextNode(b.text || b.url));
          var ar = el("span", "hsla", " \u2197"); ar.setAttribute("aria-hidden", "true"); a.appendChild(ar);
          a.appendChild(el("span", "vh", " (" + L.newTab + ")"));
          var lp = el("p", "hslp"); lp.appendChild(a); box.appendChild(lp);
        } else if (b.t === "v" && b.m) {
          var vb = el("div", "mv hsv"), mm = {};
          Object.keys(b.m).forEach(function (x) { mm[x] = b.m[x]; }); mm.noReq = 1;
          if (mm.t === "v") { makeVideo(vb, mm, k, key + ".v"); } else { vb.className = "mv hsv emb"; embedNode(vb, mm); }
          box.appendChild(vb); media = true;
          if (mm.tr) { box.appendChild(trNode(mm)); }
        }
      });
      return media;
    }
    function renderHotspots(box, c, k, key) {
      var hw = el("div", "hsw"), hb = el("div", "hsbox"), pins = [], relabels = [];
      hb.style.setProperty("--ar", String(c.ratio));
      var im = el("img", "hsimg"); im.src = c.src; im.alt = c.alt || ""; im.decoding = "async";
      hb.appendChild(im);
      hw.appendChild(el("p", "vh", L.hsHint));
      c.points.forEach(function (p, n) {
        var pb = el("button", "hspin" + (isSeen(key, n) ? " seen" : ""));
        pb.type = "button";
        pb.style.left = p.x + "%"; pb.style.top = p.y + "%";
        setVars(pb, { "--pc": p.color, "--pf": p.fg });
        function label() { pb.setAttribute("aria-label", L.point + " " + (n + 1) + " / " + c.points.length + (p.title ? /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": " + p.title : "") + (isSeen(key, n) && !document.body.classList.contains("a11y") ? " (" + L.seen + ")" : "")); }
        label();
        pb.setAttribute("aria-expanded", "false"); pb.setAttribute("aria-haspopup", "dialog");
        var ic = p.icon ? svgIcon(p.icon) : null;
        pb.appendChild(ic || el("span", "hsn", String(n + 1)));
        pb.addEventListener("click", function () { openBubble(c, key, n, pb, pins, label, k); });
        pb.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && bubble && bubble.pin === pb) { ev.preventDefault(); ev.stopPropagation(); closeBubble(true); } });
        pins.push(pb); relabels.push(label); hb.appendChild(pb);
      });
      hw.appendChild(hb); box.appendChild(hw); hw.relab = function () { relabels.forEach(function (f) { f(); }); };
      var ol = el("ol", "hslst"), items = [], wraps = [], ends = [], filled = false;
      c.points.forEach(function (p, n) {
        var li = el("li", "hsli"), hd = el("h3", "hslt"), wr = el("div", "hslc"), en = el("span", "hsle");
        hd.appendChild(el("span", "hsln", (n + 1) + ". "));
        var tt = p.title ? rtTitle("span", null, p.title, p.titleRt, 200) : el("span", null, L.point + " " + (n + 1));
        hd.appendChild(tt); li.appendChild(hd); li.appendChild(wr); en.setAttribute("aria-hidden", "true"); li.appendChild(en);
        ol.appendChild(li); items.push(li); wraps.push(wr); ends.push(en);
      });
      box.appendChild(ol);
      function seenAt(n2) { if (n2 >= 0 && markSeen(key, n2)) { pins[n2].classList.add("seen"); relabels[n2](); } }
      var io = typeof IntersectionObserver === "function" ? new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          var n2 = items.indexOf(en.target); if (n2 < 0) { n2 = ends.indexOf(en.target); }
          var vh = en.rootBounds ? en.rootBounds.height : window.innerHeight;
          if (ends.indexOf(en.target) >= 0 || en.intersectionRatio >= 0.5 || en.intersectionRect.height >= vh * 0.5) { seenAt(n2); io.unobserve(items[n2]); io.unobserve(ends[n2]); }
        });
      }, { threshold: [0, 0.25, 0.5, 0.75, 1] }) : null;
      function fill(on) {
        if (on === filled) { return; }
        filled = on;
        wraps.forEach(function (wr, n) {
          while (wr.lastChild) { if (wr.lastChild.nodeType === 1) { stopMedia(wr.lastChild); } wr.removeChild(wr.lastChild); }
          if (on) { pointContent(wr, c.points[n], k, key + ".l" + n); }
        });
        if (io && on) { items.forEach(function (li, n) { if (!isSeen(key, n)) { whenImgs(wraps[n], function () { if (filled && !isSeen(key, n)) { io.observe(li); io.observe(ends[n]); } }); } }); }
      }
      function whenImgs(node, cb) {
        var imgs = [].filter.call(node.querySelectorAll("img"), function (im) { return !(im.complete && im.naturalWidth > 0) && !(im.complete && im.getAttribute("src") === ""); });
        var left = imgs.length; if (!left) { cb(); return; }
        imgs.forEach(function (im) { var once = false; function dn() { if (once) { return; } once = true; if (--left === 0) { requestAnimationFrame(cb); } } im.addEventListener("load", dn); im.addEventListener("error", dn); if (im.complete) { dn(); } });
      }
      if (typeof ResizeObserver === "function") { new ResizeObserver(function () { fill(ol.offsetHeight > 0); }).observe(ol); }
      else { fill(true); }
    }
    function openBubble(c, key, n, pin, pins, relabel, k) {
      var again = bubble && bubble.pin === pin;
      closeBubble(false);
      if (again) { return; }
      var p = c.points[n], uid = "hsb-" + key.replace(".", "-") + "-" + n;
      var d = el("div", "hsbub"), inner = el("div", "hsin");
      d.setAttribute("role", "dialog"); d.setAttribute("aria-labelledby", uid);
      var t = p.title ? rtTitle("h3", "hst", p.title, p.titleRt, 200) : el("h3", "hst", L.point + " " + (n + 1)); t.id = uid; t.tabIndex = -1;
      inner.appendChild(t);
      var media = pointContent(inner, p, k, key + "." + n);
      var vid = (p.b || []).some(function (b) { return b.t === "v"; });
      if (media) { d.classList.add("rich"); } if (vid) { d.classList.add("hasv"); }
      var x = el("button", "hsx", "×"); x.type = "button"; x.setAttribute("aria-label", L.close);
      x.addEventListener("click", function () { closeBubble(true); });
      d.appendChild(x); d.appendChild(inner);
      inner.setAttribute("aria-labelledby", uid);
      function focusables() { return [].filter.call(d.querySelectorAll("button,a[href],video[controls],iframe,summary,[tabindex]:not([tabindex='-1'])"), function (z) { return z.getClientRects().length && !z.closest("[inert]"); }); }
      d.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeBubble(true); return; }
        if (ev.key !== "Tab") { return; }
        var fs = focusables(), first = fs[0], last = fs[fs.length - 1], a = document.activeElement;
        if (!ev.shiftKey && (a === last || a === d || fs.indexOf(a) < 0 && !d.contains(a))) { ev.preventDefault(); first.focus(); }
        else if (ev.shiftKey && (a === first || a === t || a === d)) { ev.preventDefault(); last.focus(); }
      });
      var outside = function (ev) {
        if (d.contains(ev.target)) { return; }
        closeBubble(false);
        if (ev.button !== 0) { return; }
        var t0 = document.elementFromPoint(ev.clientX, ev.clientY), tgt = t0 && t0.closest ? t0.closest("button,a[href],input,label,select,textarea,summary") : null;
        if (!tgt || tgt === pin) { return; }
        var until = Date.now() + 600;
        var block = function (e3) { if (e3.isTrusted && Date.now() < until) { e3.preventDefault(); e3.stopPropagation(); } };
        var up = function (e2) {
          document.removeEventListener("pointerup", up, true);
          var t1 = document.elementFromPoint(e2.clientX, e2.clientY);
          if (t1 && tgt.contains(t1)) { document.addEventListener("click", block, true); setTimeout(function () { document.removeEventListener("click", block, true); tgt.click(); }, 0); }
        };
        document.addEventListener("pointerup", up, true);
      };
      document.addEventListener("pointerdown", outside, true);
      var onEsc = function (ev) { if (ev.key === "Escape" && bubble && bubble.node === d) { ev.preventDefault(); ev.stopPropagation(); closeBubble(true); } };
      document.addEventListener("keydown", onEsc, true);
      bubble = { node: d, pin: pin, outside: outside, onEsc: onEsc, x: x };
      placeBub(d, pin);
      pin.setAttribute("aria-expanded", "true");
      if (markSeen(key, n)) { pin.classList.add("seen"); relabel(); }
      try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
    }
    function placeBub(d, pin) {
      var had = d.contains(document.activeElement);
      if (bubble && bubble.unInert) { bubble.unInert(); bubble.unInert = null; }
      place(d, pin);
      var inn = d.querySelector(".hsin");
      if (inn) {
        var over = inn.scrollHeight > inn.clientHeight + 2;
        if (over) { inn.tabIndex = 0; inn.setAttribute("role", "region"); } else { inn.removeAttribute("tabindex"); inn.removeAttribute("role"); }
      }
      if (bubble && bubble.node === d) {
        bubble.unInert = inertAround(d);
        if (had && !d.contains(document.activeElement) && bubble.x) { try { bubble.x.focus({ preventScroll: true }); } catch (e) { bubble.x.focus(); } }
      }
    }
    function place(d, pin) {
      var sr = lslide.getBoundingClientRect(), pr = pin.getBoundingClientRect();
      var sheet = sr.width < 520 || document.body.classList.contains("a11y") || window.innerWidth <= 640;
      var BW = d.classList.contains("rich") ? 460 : 340;
      d.classList.remove("sheet", "below", "fixed", "full", "side");
      if (!sheet && d.classList.contains("hasv")) { sheet = false; }
      else if (!sheet) {
        if (d.parentNode !== lslide) { lslide.appendChild(d); }
        var w = Math.min(BW, sr.width - 24);
        d.style.width = w + "px"; d.style.left = "0px"; d.style.top = "0px";
        var dh = d.offsetHeight, top = pr.top - sr.top - dh - 14, below = false;
        if (top < 6) { top = pr.bottom - sr.top + 14; below = true; if (top + dh > sr.height - 6) { sheet = true; } }
        if (!sheet) {
          var cx = pr.left - sr.left + pr.width / 2, left = Math.max(8, Math.min(sr.width - w - 8, cx - w / 2));
          d.style.left = left + "px"; d.style.top = top + "px";
          d.style.setProperty("--ax", Math.max(14, Math.min(w - 14, cx - left)) + "px");
          d.classList.toggle("below", below);
          return;
        }
      }
      if (window.innerWidth > 640 && !document.body.classList.contains("a11y")) {
        if (d.parentNode !== document.body) { document.body.appendChild(d); }
        d.classList.add("fixed");
        var vw = window.innerWidth, vh = window.innerHeight, w2 = Math.min(BW, vw - 24);
        d.style.width = w2 + "px"; d.style.left = "0px"; d.style.top = "0px";
        var h2 = d.offsetHeight, t2 = pr.top - h2 - 14, below2 = false;
        if (t2 < 6) { t2 = pr.bottom + 14; below2 = true; }
        if (t2 + h2 <= vh - 6) {
          var cx2 = pr.left + pr.width / 2, l2 = Math.max(8, Math.min(vw - w2 - 8, cx2 - w2 / 2));
          d.style.left = l2 + "px"; d.style.top = t2 + "px"; d.style.setProperty("--ax", Math.max(14, Math.min(w2 - 14, cx2 - l2)) + "px");
          d.classList.toggle("below", below2);
          return;
        }
        if (d.classList.contains("rich") || h2 > 200) {
          var side = pr.right + 14 + w2 <= vw - 8 ? pr.right + 14 : Math.max(8, pr.left - 14 - w2);
          d.style.left = side + "px"; d.style.top = Math.max(8, Math.min(vh - h2 - 8, pr.top + pr.height / 2 - h2 / 2)) + "px";
          d.classList.add("side");
          return;
        }
        d.classList.remove("fixed");
      }
      d.classList.add("sheet"); d.style.left = ""; d.style.top = ""; d.style.width = "";
      if (window.innerWidth <= 640) { d.classList.add("full"); }
      if (d.parentNode !== document.body) { document.body.appendChild(d); }
    }
    window.addEventListener("resize", function () { if (bubble) { placeBub(bubble.node, bubble.pin); } });

    function infoCols(t, n) { return t === "puzzle" && n > 3 ? Math.ceil(n / 2) : Math.max(1, n); }
    function boxOf(e, body) {
      var x = 0, y = 0, w = e.offsetWidth, h = e.offsetHeight;
      while (e && e !== body) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      return { x: x, y: y, w: w, h: h };
    }
    function f1(v) { return v.toFixed(1); }
    function sheenGrad(id) {
      var g = svgEl("radialGradient", { id: id, cx: "0.22", cy: "0", r: "0.65" });
      g.appendChild(svgEl("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.06" }));
      g.appendChild(svgEl("stop", { offset: "1", "stop-color": "#ffffff", "stop-opacity": "0" }));
      return g;
    }
    function jigEdge(x0, y0, x1, y1, bx, by, q) {
      var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, c = L / 2;
      function P(a, h) { return f1(x0 + ux * (c + a * q) + bx * h * q) + " " + f1(y0 + uy * (c + a * q) + by * h * q); }
      return "L" + P(-0.15, 0) + "C" + P(-0.1, 0) + " " + P(-0.08, 0.04) + " " + P(-0.1, 0.09) + "C" + P(-0.13, 0.17) + " " + P(-0.08, 0.24) + " " + P(0, 0.24) +
        "C" + P(0.08, 0.24) + " " + P(0.13, 0.17) + " " + P(0.1, 0.09) + "C" + P(0.08, 0.04) + " " + P(0.1, 0) + " " + P(0.15, 0) + "L" + f1(x1) + " " + f1(y1);
    }
    function puzzlePaths(R, cols, n, rad, qmax) {
      var cw = R[0].w, chh = R[0].h, q = Math.min(cw, chh) * 0.72, J = "";
      if (qmax) { q = Math.min(q, qmax); }
      function right(j) { var r = Math.floor(j / cols), c = j % cols; return (r + c) % 2 ? -1 : 1; }
      function down(j) { return (j % cols) % 2 ? -1 : 1; }
      var out = R.map(function (b, i) {
        var c = i % cols, r = Math.floor(i / cols), hT = r > 0, hB = i + cols < n, hL = c > 0, hR = c < cols - 1 && i + 1 < n;
        var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
        var tl = !hT && !hL ? rad : 0, tr = !hT && !hR ? rad : 0, br = !hB && !hR ? rad : 0, bl = !hB && !hL ? rad : 0;
        var d = "M" + f1(x0) + " " + f1(y0 + tl) + (tl ? "Q" + f1(x0) + " " + f1(y0) + " " + f1(x0 + tl) + " " + f1(y0) : "");
        d += hT ? jigEdge(x0, y0, x1, y0, 0, down(i - cols), q) : "L" + f1(x1 - tr) + " " + f1(y0);
        if (tr) { d += "Q" + f1(x1) + " " + f1(y0) + " " + f1(x1) + " " + f1(y0 + tr); }
        d += hR ? jigEdge(x1, y0, x1, y1, right(i), 0, q) : "L" + f1(x1) + " " + f1(y1 - br);
        if (br) { d += "Q" + f1(x1) + " " + f1(y1) + " " + f1(x1 - br) + " " + f1(y1); }
        d += hB ? jigEdge(x1, y1, x0, y1, 0, down(i), q) : "L" + f1(x0 + bl) + " " + f1(y1);
        if (bl) { d += "Q" + f1(x0) + " " + f1(y1) + " " + f1(x0) + " " + f1(y1 - bl); }
        d += hL ? jigEdge(x0, y1, x0, y0, right(i - 1), 0, q) : "L" + f1(x0) + " " + f1(y0 + tl);
        if (hR) { J += "M" + f1(x1) + " " + f1(y0) + jigEdge(x1, y0, x1, y1, right(i), 0, q); }
        if (hB) { J += "M" + f1(x1) + " " + f1(y1) + jigEdge(x1, y1, x0, y1, 0, down(i), q); }
        return d + "Z";
      });
      out.j = J;
      return out;
    }
    function pzRect(b, k) {
      var x0 = b.x + 11 * k, y0 = b.y + 11 * k, x1 = b.x + b.w - 11 * k, y1 = b.y + b.h - 11 * k, r = 12 * k;
      return "M" + f1(x0 + r) + " " + f1(y0) + "H" + f1(x1 - r) + "Q" + f1(x1) + " " + f1(y0) + " " + f1(x1) + " " + f1(y0 + r) + "V" + f1(y1 - r) + "Q" + f1(x1) + " " + f1(y1) + " " + f1(x1 - r) + " " + f1(y1) +
        "H" + f1(x0 + r) + "Q" + f1(x0) + " " + f1(y1) + " " + f1(x0) + " " + f1(y1 - r) + "V" + f1(y0 + r) + "Q" + f1(x0) + " " + f1(y0) + " " + f1(x0 + r) + " " + f1(y0) + "Z";
    }
    function roadD(P, W, amp) {
      var a = P[0], z = P[P.length - 1], m = P.length;
      var s0 = m > 1 ? (P[1][1] - a[1]) / ((P[1][0] - a[0]) || 1) : 0, s1 = m > 1 ? (z[1] - P[m - 2][1]) / ((z[0] - P[m - 2][0]) || 1) : 0;
      var base = [[0, a[1] - s0 * a[0] * 0.5]].concat(P, [[W, z[1] + s1 * (W - z[0]) * 0.5]]), pts = [base[0]];
      for (var j = 1; j < base.length; j++) { var u = base[j - 1], w = base[j], e = j === 1 || j === base.length - 1 ? 0 : 1; pts.push([(u[0] + w[0]) / 2, (u[1] + w[1]) / 2 + e * (j % 2 ? amp : -amp)]); pts.push(w); }
      var d = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        d += "C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " + f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
      }
      return d;
    }
    function watchFigure(ig, body, ol, type, fig, n, cols) {
      function draw() {
        var W = body.clientWidth, H = body.clientHeight;
        if (!W || !H || !fig.isConnected || getComputedStyle(fig).display === "none") { return; }
        var k = parseFloat(getComputedStyle(ig).getPropertyValue("--k")) || W / 960, bs = ol.querySelectorAll(".igi");
        fig.setAttribute("viewBox", "0 0 " + W + " " + H);
        if (type === "path") {
          var P = [].map.call(bs, function (b) { var r = boxOf(b, body); return [r.x + r.w / 2, r.y + r.h + 30.5 * k]; });
          var D = roadD(P, W, 12 * k), rd = fig.querySelector(".rd"), ln = fig.querySelector(".ln");
          rd.setAttribute("d", D); rd.setAttribute("stroke-width", f1(Math.max(8, 17 * k)));
          ln.setAttribute("d", D); ln.setAttribute("stroke-width", f1(Math.max(1.5, 3 * k))); ln.setAttribute("stroke-dasharray", f1(10 * k) + " " + f1(9 * k));
        } else {
          var R = [].map.call(ol.children, function (li) { return boxOf(li, body); }), D2 = puzzlePaths(R, cols, n, 16 * k * (parseFloat(getComputedStyle(ig).getPropertyValue("--rf")) >= 0 ? parseFloat(getComputedStyle(ig).getPropertyValue("--rf")) : 1), 140 * k);
          [].forEach.call(fig.querySelectorAll("path[data-p]"), function (pth) { pth.setAttribute("d", D2[+pth.getAttribute("data-p")] || ""); });
          [].forEach.call(fig.querySelectorAll("path[data-s]"), function (pth) { pth.setAttribute("d", D2[+pth.getAttribute("data-s")] || ""); });
          fig.querySelector(".pzj").setAttribute("d", D2.j || "");
          var po = fig.querySelector(".pzo"), of = po.getAttribute("data-of");
          po.setAttribute("d", of == null || !R[+of] ? "" : pzRect(R[+of], k)); fig.querySelector(".pzc").setAttribute("d", of == null ? "" : D2[+of] || "");
        }
      }
      requestAnimationFrame(draw);
      if (typeof ResizeObserver === "function") { new ResizeObserver(draw).observe(body); } else { window.addEventListener("resize", draw); }
    }
    function renderInfographic(box, c, k, key) {
      var n0 = c.items.length, cols0 = infoCols(c.type, n0), cw0 = c.w * 960, type = c.type === "hpanels" && cw0 / Math.max(1, n0) < 100 ? "vpanels" : c.type;
      var asList = /^(timeline|puzzle|path)$/.test(type) && (cw0 < 520 || cw0 / cols0 < 100);
      var ig = el("div", "ig t-" + type + " dz-" + (n0 >= 7 ? 3 : n0 >= 5 ? 2 : 1) + (c.noanim ? "" : " anim an-" + (c.at || "slide")) + (asList ? " aslist" : "")), btns = [];
      var dur = Math.min(2.2, c.as > 0 ? c.as : 0.5), nn = Math.max(1, n0), stp = dur * 0.7;
      var budget = Math.max(0.1, 5 - 2 * dur);
      if ((nn - 1) * stp * 1.5 > budget) { stp = nn > 1 ? budget / ((nn - 1) * 1.5) : 0; }
      ig.style.setProperty("--dur", dur.toFixed(3) + "s"); ig.style.setProperty("--st", stp.toFixed(3) + "s");
      ig.style.setProperty("--tb", ((nn - 1) * stp + dur).toFixed(3) + "s"); ig.style.setProperty("--st2", (stp / 2).toFixed(3) + "s");
      var bk = c.back || { mode: "none" };
      if (bk.mode !== "none") {
        var bg = el("div", "igbg"); ig.classList.add("hasbg");
        if (bk.mode === "color") { bg.style.background = bk.color; }
        else if (bk.mode === "gradient") { bg.style.background = "linear-gradient(135deg," + bk.color + "," + bk.color2 + ")"; }
        else if (bk.src) { bg.style.backgroundImage = "url(\"" + bk.src + "\")"; }
        bg.style.opacity = String(Math.max(0, Math.min(100, bk.opacity)) / 100);
        ig.appendChild(bg);
      }
      if (c.title) { ig.appendChild(rtTitle("h3", "igti", c.title, c.titleRt, 200)); }
      var body = el("div", "igbody"), n = c.items.length, shape = null, road = null;
      if (type === "timeline" || type === "puzzle" || type === "path") { ig.style.setProperty("--cols", String(cols0)); }
      if (type === "path") { ig.style.setProperty("--pn", String(Math.max(1, n0 - 1))); }
      if (type === "path") {
        road = svgEl("svg", { "class": "igroad", "aria-hidden": "true", focusable: "false" });
        road.appendChild(svgEl("path", { "class": "rd" })); road.appendChild(svgEl("path", { "class": "ln" }));
        setVars(road, { "--ic": c.items[0].color });
        body.appendChild(road);
      } else if (type === "puzzle") {
        road = svgEl("svg", { "class": "igpz", "aria-hidden": "true", focusable: "false" });
        var pdefs = svgEl("defs"), puid = "igp" + String(key).replace(".", "-");
        road.appendChild(pdefs);
        pdefs.appendChild(sheenGrad(puid + "-sh"));
        c.items.forEach(function (it, i) {
          var g = svgEl("linearGradient", { id: puid + "-" + i, x1: "0", y1: "0", x2: "1", y2: "1" });
          g.appendChild(svgEl("stop", { offset: "0", "stop-color": it.color1 || it.color })); g.appendChild(svgEl("stop", { offset: "1", "stop-color": it.color2 || it.color }));
          pdefs.appendChild(g);
          var pp = svgEl("path", { "data-p": String(i), fill: "url(#" + puid + "-" + i + ")" }); pp.style.setProperty("--d", String(i));
          road.appendChild(pp);
          var ps = svgEl("path", { "data-s": String(i), fill: "url(#" + puid + "-sh)" }); ps.style.setProperty("--d", String(i));
          road.appendChild(ps);
        });
        road.appendChild(svgEl("path", { "class": "pzj" }));
        var pclip = svgEl("clipPath", { id: puid + "-clip" }); pclip.appendChild(svgEl("path", { "class": "pzc" })); pdefs.appendChild(pclip);
        var pg = svgEl("g", { "clip-path": "url(#" + puid + "-clip)" });
        pg.appendChild(svgEl("path", { "class": "pzo", fill: "none" })); pg.appendChild(svgEl("path", { "class": "pzo2", fill: "none" }));
        road.appendChild(pg);
        body.appendChild(road);
      }
      if (type === "pyramid" || type === "sectors") { shape = shapeSvg(c, type, key, function (i) { openInfo(c, key, i, btns); }); body.appendChild(shape); }
      var ol = el("ol", "igl");
      ol.setAttribute("aria-label", L.infoHint);
      c.items.forEach(function (it, i) {
        var li = el("li");
        setVars(li, { "--ic": it.color, "--ic1": it.color1, "--ic2": it.color2, "--if": it.fg, "--tc": it.tc, "--tn": it.tn });
        li.style.setProperty("--d", String(i));
        if (type === "puzzle") {
          if (i % cols0 < cols0 - 1 && i + 1 < n0) { li.classList.add("kr"); }
          if (i + cols0 < n0) { li.classList.add("kb"); }
          var pr = Math.floor(i / cols0);
          if (pr > 0) { li.classList.add("pzRT"); }
          if ((pr + 1) * cols0 < n0) { li.classList.add("pzRB"); }
          if (cols0 > 1) { li.classList.add("pzH"); }
        } else if (type === "pyramid") {
          li.style.setProperty("--f", (0.5 - (i + 0.5) / (2 * n0)).toFixed(4));
        } else if (type === "sectors") {
          var mid = -Math.PI / 2 + (i + 0.5) * Math.PI * 2 / n0, cx = Math.cos(mid), sy = Math.sin(mid);
          li.classList.add(cx > 1e-6 || (Math.abs(cx) <= 1e-6 && sy < 0) ? "sr" : "sl");
          li.style.setProperty("--sy", sy.toFixed(4)); li.style.setProperty("--cx", Math.abs(cx).toFixed(4));
          var yn = Math.max(0, Math.abs(sy) * 0.4808 - 0.065);
          li.style.setProperty("--sh", Math.min(0.068, Math.max(0, 0.5 - Math.sqrt(Math.max(0, 0.25 - yn * yn)) - 0.02)).toFixed(4));
        } else if (type === "path") {
          li.style.setProperty("--up", (n0 > 1 ? i / (n0 - 1) : 0).toFixed(3));
        }
        var icn = it.icon ? svgIcon(it.icon) : null;
        var b = el("button", "igi" + (isSeen(key, i) ? " seen" : "") + (icn ? " hasic" : "") + (it.au ? " au" : "")); b.type = "button"; b.setAttribute("aria-haspopup", "dialog");
        var nm = el("span", "ign", String(i + 1)); nm.setAttribute("aria-hidden", "true"); b.appendChild(nm);
        if (icn) { var ics = el("span", "igic"); ics.appendChild(icn); b.appendChild(ics); }
        var tx = el("span", "igtx"); tx.appendChild(rtTitle("span", "igt", it.title, it.titleRt, 200)); if (it.body) { tx.appendChild(rtEl("span", "igb", it.body, it.bodyRt, true)); }
        b.appendChild(tx);
        var plus = el("span", "igplus"); plus.setAttribute("aria-hidden", "true"); plus.appendChild(el("span", "igpl", "+")); plus.appendChild(uiIcon("chk", "igck")); b.appendChild(plus);
        b.appendChild(el("span", "vh igseen", isSeen(key, i) ? " (" + L.seen + ")" : ""));
        if (L.igOpen) { b.appendChild(el("span", "vh igop", ". " + L.igOpen)); }
        b.addEventListener("click", function () { openInfo(c, key, i, btns); });
        btns.push(b); li.appendChild(b); ol.appendChild(li);
      });
      body.appendChild(ol); ig.appendChild(body); box.appendChild(ig);
      if (road) { watchFigure(ig, body, ol, type, road, n0, cols0); }
      btns.shape = shape; btns.pz = type === "puzzle" ? road : null;
      paintInfoProgress(btns, key, n);
    }
    function paintInfoProgress(btns, key, n) {
      var sv = btns.shape;
      if (!sv) { return; }
      var seen = 0;
      for (var i = 0; i < n; i++) {
        var on = isSeen(key, i); if (on) { seen++; }
        var g = sv.querySelector('[data-seg="' + i + '"]'); if (g) { g.classList.toggle("seen", on); }
      }
      var t1 = sv.querySelector(".igprog"), t2 = sv.querySelector(".igprogl");
      if (t1) { t1.textContent = seen + " " + L.of + " " + n; }
      if (t2) { t2.textContent = PL.seenN; }
      igProgFit(sv);
    }
    function igProgFit(sv) {
      var t1 = sv.querySelector(".igprog"), t2 = sv.querySelector(".igprogl"); if (!t1 && !t2) { return; }
      var w = sv.getBoundingClientRect().width, k = w / 104, small = !w || k * 5 < 14;
      [t1, t2].forEach(function (t) { if (t) { t.style.display = small ? "none" : ""; } });
      if (!sv.igRo && window.ResizeObserver) { sv.igRo = new ResizeObserver(function () { igProgFit(sv); }); sv.igRo.observe(sv); }
    }
    function shapeSvg(c, type, key, open) {
      var n = c.items.length, sv, uid = "igg" + String(key).replace(".", "-");
      var defs = svgEl("defs");
      var dsh = svgEl("filter", { id: uid + "-ds", x: "-50%", y: "-50%", width: "200%", height: "200%" });
      dsh.appendChild(svgEl("feDropShadow", { dx: "0", dy: "0.25", stdDeviation: "0.375", "flood-color": "#000000", "flood-opacity": "0.08" }));
      defs.appendChild(dsh);
      function grad(i, vertical) {
        var g = svgEl("linearGradient", { id: uid + "-" + i, x1: "0", y1: "0", x2: "1", y2: "1" });
        g.appendChild(svgEl("stop", { offset: "0", "stop-color": c.items[i].color1 || c.items[i].color }));
        g.appendChild(svgEl("stop", { offset: "1", "stop-color": c.items[i].color2 || c.items[i].color }));
        defs.appendChild(g);
        return "url(#" + uid + "-" + i + ")";
      }
      if (type === "pyramid") {
        sv = svgEl("svg", { "class": "igshape", viewBox: "0 0 100 100", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true", focusable: "false" });
        sv.appendChild(defs);
        var gap = 0;
        for (var i = 0; i < n; i++) {
          var y0 = i * 100 / n + (i ? gap / 2 : 0), y1 = (i + 1) * 100 / n - (i < n - 1 ? gap / 2 : 0);
          var wa = 100 * (y0 / 100), wb = 100 * (y1 / 100);
          var g0 = svgEl("g", { "class": "igseg", "data-seg": String(i) }); g0.style.setProperty("--d", String(i));
          g0.appendChild(svgEl("polygon", { points: (50 - wa / 2).toFixed(2) + "," + y0.toFixed(2) + " " + (50 + wa / 2).toFixed(2) + "," + y0.toFixed(2) + " " + (50 + wb / 2).toFixed(2) + "," + y1.toFixed(2) + " " + (50 - wb / 2).toFixed(2) + "," + y1.toFixed(2), fill: grad(i, true), "data-n": String(i), "stroke-linejoin": "round" }));
          var hh = y1 - y0, cy = i === 0 ? y0 + hh * 0.64 : (y0 + y1) / 2, size = Math.min(hh * (i === 0 ? 0.42 : 0.5), 12);
          shapeMark(g0, c.items[i], i, 50, cy, size, uid);
          sv.appendChild(g0);
        }
        defs.appendChild(sheenGrad(uid + "-sh"));
        sv.appendChild(svgEl("polygon", { "class": "igsheen", points: "50,0 100,100 0,100", fill: "url(#" + uid + "-sh)" }));
        for (var q2 = 1; q2 < n; q2++) { var yb = q2 * 100 / n; sv.appendChild(svgEl("line", { "class": "igsep", x1: (50 - yb / 2).toFixed(2), y1: yb.toFixed(2), x2: (50 + yb / 2).toFixed(2), y2: yb.toFixed(2), "vector-effect": "non-scaling-stroke" })); }
      } else {
        sv = svgEl("svg", { "class": "igshape", viewBox: "-52 -52 104 104", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true", focusable: "false" });
        sv.appendChild(defs);
        var a0 = -Math.PI / 2, st = Math.PI * 2 / n, R = 50, r0 = 24, pad = 0;
        for (var j = 0; j < n; j++) {
          var a1 = a0 + j * st + pad, a2 = a0 + (j + 1) * st - pad, big = a2 - a1 > Math.PI ? 1 : 0;
          var P = function (r, a) { return (r * Math.cos(a)).toFixed(3) + " " + (r * Math.sin(a)).toFixed(3); };
          var d = n === 1 ? "M0 -50A50 50 0 1 1 0 50A50 50 0 1 1 0 -50ZM0 -24A24 24 0 1 0 0 24A24 24 0 1 0 0 -24Z" :
            "M" + P(R, a1) + "A" + R + " " + R + " 0 " + big + " 1 " + P(R, a2) + "L" + P(r0, a2) + "A" + r0 + " " + r0 + " 0 " + big + " 0 " + P(r0, a1) + "Z";
          var g1 = svgEl("g", { "class": "igseg", "data-seg": String(j) }); g1.style.setProperty("--d", String(j));
          g1.appendChild(svgEl("path", { d: d, fill: grad(j, false), "fill-rule": "evenodd", "data-n": String(j) }));
          var mid = a0 + (j + 0.5) * st;
          shapeMark(g1, c.items[j], j, 37 * Math.cos(mid), 37 * Math.sin(mid), Math.min(13, 52 / Math.max(3, n)), uid);
          sv.appendChild(g1);
        }
        defs.appendChild(sheenGrad(uid + "-sh"));
        sv.appendChild(svgEl("path", { "class": "igsheen", d: "M0 -50A50 50 0 1 1 0 50A50 50 0 1 1 0 -50ZM0 -24A24 24 0 1 0 0 24A24 24 0 1 0 0 -24Z", "fill-rule": "evenodd", fill: "url(#" + uid + "-sh)" }));
        if (n > 1) { for (var q3 = 0; q3 < n; q3++) { var as = a0 + q3 * st; sv.appendChild(svgEl("line", { "class": "igsep", x1: (r0 * Math.cos(as)).toFixed(3), y1: (r0 * Math.sin(as)).toFixed(3), x2: (R * Math.cos(as)).toFixed(3), y2: (R * Math.sin(as)).toFixed(3), "vector-effect": "non-scaling-stroke" })); } }
        var t1 = svgEl("text", { "class": "igprog", x: "0", y: "2.6", "text-anchor": "middle" }), t2 = svgEl("text", { "class": "igprogl", x: "0", y: "8.8", "text-anchor": "middle" });
        sv.appendChild(t1); sv.appendChild(t2);
      }
      sv.addEventListener("click", function (ev) { var t = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-n"); if (t != null) { open(+t); } });
      return sv;
    }
    function shapeMark(g, it, i, cx, cy, size, uid) {
      var r = size * 0.62;
      g.appendChild(svgEl("circle", { "class": "igdisc", cx: cx.toFixed(2), cy: cy.toFixed(2), r: r.toFixed(2), filter: "url(#" + uid + "-ds)" }));
      var d = it.icon && Object.prototype.hasOwnProperty.call(ICO, it.icon) ? ICO[it.icon] : null;
      if (Array.isArray(d)) {
        var s0 = size * 0.62, ic = svgEl("svg", { x: (cx - s0 / 2).toFixed(2), y: (cy - s0 / 2).toFixed(2), width: s0.toFixed(2), height: s0.toFixed(2), viewBox: "0 0 24 24", fill: "none", stroke: it.tc || it.color, "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" });
        d.forEach(function (x) { ic.appendChild(svgEl("path", { d: String(x) })); });
        g.appendChild(ic);
      } else {
        var t = svgEl("text", { x: cx.toFixed(2), y: (cy + size * 0.22).toFixed(2), "text-anchor": "middle", "font-size": (size * 0.62).toFixed(2), fill: it.tc || it.color });
        t.textContent = String(i + 1); g.appendChild(t);
      }
    }
    var modal = null;
    function closeInfo(focusItem) {
      if (!modal) { return; }
      var m = modal; modal = null;
      if (m.unInert) { m.unInert(); }
      if (m.node.parentNode) { m.node.parentNode.removeChild(m.node); }
      document.removeEventListener("keydown", m.onKey, true);
      if (focusItem && m.btns[m.cur]) { m.btns[m.cur].focus(); }
    }
    function openInfo(c, key, start, btns) {
      closeBubble(false); closeInfo(false);
      var n = c.items.length, ov = el("div", "igov"), dlg = el("div", "igdlg"), uid = "igd-" + key.replace(".", "-");
      var rf0 = btns && btns[start] ? getComputedStyle(btns[start]).getPropertyValue("--rf").trim() : ""; if (rf0) { dlg.style.setProperty("--rf", rf0); }
      dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", uid);
      var band = el("div", "igband"), x = el("button", "igx", "×"), inner = el("div", "igin");
      x.type = "button"; x.setAttribute("aria-label", L.close);
      var t = el("h3", "igdt"); t.id = uid; t.tabIndex = -1;
      var bd = el("div", "igdb"), imgBox = el("div"), big = el("span", "igbig"), col = el("div", "igtxt");
      big.setAttribute("aria-hidden", "true");
      col.appendChild(t); col.appendChild(bd); col.appendChild(imgBox); inner.appendChild(big); inner.appendChild(col);
      var nav = el("div", "ignav"), pv = el("button"), cnt = el("span", null, ""), nx = el("button");
      pv.appendChild(uiIcon("chl")); nx.appendChild(uiIcon("chr"));
      pv.type = nx.type = "button"; pv.setAttribute("aria-label", L.prevItem); nx.setAttribute("aria-label", L.nextItem);
      cnt.setAttribute("aria-live", "polite"); cnt.className = "vh";
      nav.appendChild(pv); nav.appendChild(cnt); nav.appendChild(nx);
      dlg.appendChild(band); dlg.appendChild(inner); dlg.appendChild(nav); dlg.appendChild(x);
      ov.appendChild(dlg);
      var state = { node: ov, btns: btns, cur: start, onKey: null };
      function paint(i, focusTitle) {
        state.cur = i;
        var it = c.items[i], m = it.more || {};
        setVars(dlg, { "--ic": it.color, "--if": it.fg, "--tc": it.tc });
        band.innerHTML = "";
        var icn = it.icon ? svgIcon(it.icon) : null, disc = el("span", "igbi");
        if (icn) { disc.appendChild(icn); } else { disc.textContent = String(i + 1); }
        disc.setAttribute("aria-hidden", "true");
        band.appendChild(disc); band.appendChild(el("span", "igbs", PL.stepOf.replace("{n}", String(i + 1)).replace("{t}", String(n))));
        big.innerHTML = ""; var icn2 = it.icon ? svgIcon(it.icon) : null; if (icn2) { big.appendChild(icn2); } else { big.textContent = String(i + 1); }
        t.textContent = m.title || it.title;
        var trt = m.title ? CRT.tget({ t: m.title, tRt: m.titleRt }, "t", 200) : CRT.tget({ t: it.title, tRt: it.titleRt }, "t", 200);
        if (trt) { t.textContent = ""; t.appendChild(tNodes(trt)); t.classList.add("rt"); } else { t.classList.remove("rt"); }
        bd.textContent = m.body || it.body || "";
        bd.hidden = !bd.textContent;
        var brt = m.body ? CRT.get({ t: m.body, tRt: m.bodyRt }, "t", 3000) : (it.body ? CRT.get({ t: it.body, tRt: it.bodyRt }, "t", 600) : null);
        if (brt) { bd.textContent = ""; bd.appendChild(CRT.nodes(brt)); bd.classList.add("rt"); } else { bd.classList.remove("rt"); }
        imgBox.innerHTML = "";
        if (m.src) { var im2 = el("img"); im2.src = m.src; im2.alt = m.alt || ""; decor(im2, m.dec); imgBox.appendChild(im2); }
        cnt.textContent = PL.stepOf.replace("{n}", String(i + 1)).replace("{t}", String(n));
        pv.disabled = i === 0; nx.disabled = i === n - 1;
        btns.forEach(function (b2, j) { b2.classList.toggle("cur", j === i); });
        if (btns.shape) { [].forEach.call(btns.shape.querySelectorAll("[data-seg]"), function (g2) { g2.classList.toggle("cur", g2.getAttribute("data-seg") === String(i)); }); }
        if (btns.pz) {
          var po = btns.pz.querySelector(".pzo"), pc = btns.pz.querySelector('[data-p="' + i + '"]'), pd = pc.getAttribute("d") || "", pbody = btns.pz.parentNode;
          var pk = parseFloat(getComputedStyle(pbody).getPropertyValue("--k")) || pbody.clientWidth / 960;
          po.setAttribute("data-of", String(i)); po.setAttribute("d", pzRect(boxOf(btns[i].parentNode, pbody), pk)); po.style.setProperty("--if", it.fg || "#141414");
          btns.pz.querySelector(".pzc").setAttribute("d", pd);
        }
        if (markSeen(key, i) && btns[i]) {
          btns[i].classList.add("seen");
          var sv = btns[i].querySelector(".igseen"); if (sv) { sv.textContent = " (" + L.seen + ")"; }
          paintInfoProgress(btns, key, n);
        }
        if (focusTitle) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
      }
      pv.addEventListener("click", function () { if (state.cur > 0) { paint(state.cur - 1); if (pv.disabled) { nx.focus(); } } });
      nx.addEventListener("click", function () { if (state.cur < n - 1) { paint(state.cur + 1); if (nx.disabled) { pv.focus(); } } });
      x.addEventListener("click", function () { closeInfo(true); });
      ov.addEventListener("click", function (ev) { if (ev.target === ov) { closeInfo(true); } });
      state.onKey = function (ev) {
        if (!modal || modal !== state) { return; }
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeInfo(true); return; }
        if ((ev.key === "ArrowRight" || ev.key === "ArrowLeft") && !/^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) {
          ev.preventDefault(); ev.stopPropagation(); var j = state.cur + (ev.key === "ArrowRight" ? 1 : -1); if (j >= 0 && j < n) { paint(j, true); } return;
        }
        if (ev.key === "Tab") {
          var f = [pv, nx, x].filter(function (b) { return !b.disabled; });
          var i2 = f.indexOf(document.activeElement);
          ev.preventDefault();
          var nxt = ev.shiftKey ? (i2 <= 0 ? f[f.length - 1] : f[i2 - 1]) : (i2 < 0 || i2 === f.length - 1 ? f[0] : f[i2 + 1]);
          nxt.focus();
        }
      };
      document.addEventListener("keydown", state.onKey, true);
      modal = state;
      document.body.appendChild(ov);
      state.unInert = inertAround(ov);
      paint(start, false);
      x.focus();
    }

    function markScrollable() {
      var cells = lslide.querySelectorAll(".lc");
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i], over = c.scrollHeight > c.clientHeight + 2 && getComputedStyle(c).overflowY !== "visible";
        if (over && !c.hasAttribute("tabindex")) { c.tabIndex = 0; c.setAttribute("role", "region"); c.setAttribute("aria-label", L.page + " " + pno(idx) + " · " + (i + 1)); }
        else if (!over && c.getAttribute("role") === "region") { c.removeAttribute("tabindex"); c.removeAttribute("role"); c.removeAttribute("aria-label"); }
      }
    }
    window.addEventListener("online", refreshEmbeds);
    window.addEventListener("offline", refreshEmbeds);

    function show(k) {
      if (ixRet() && S[k] && S[k].type === "itin") { freezePt(); ptBack = !!ptRes; ptBackSaid = false; k = IXF; if (VT) { vCache = {}; } }
      else if (k !== IXF) { ptBack = false; }
      if (VT && ixRet() && !ptRes && S[idx] && preBlock(idx)) { vCache = {}; }
      var deV = !!VT && vOn;
      if (VT) { if (vBlock(k)) { paintTr(null); vShow(k); return; } vLeave(); }
      closeBubble(false); closeInfo(false);
      if (PRE && S[k] && S[k].type === "itin") { freezePt(); }
      if (PRE && optional(k)) { seeSec[secOf(k)] = 1; }
      if (S[idx] && S[idx].type !== "index" && idx !== k) { fromIdx = idx; }
      /*LZA{*/lzaFrom = firstShow ? -1 : idx;/*}LZA*/
      var firstOne = firstShow, idx0 = idx; idx = k;
      if (!firstOne && idx0 !== k) { srLive.textContent = ""; }
      var sl = S[k];
      paintTr(sl.type === "layout" || sl.src ? sl : null);
      stopAudio(document);
/*LZC{*/      cStop();
/*}LZC*/      lslide.hidden = true;
      if (sl.type !== "layout") { lslide.innerHTML = ""; }
      stage.classList.toggle("lay", sl.type === "layout");
      if (sl.type === "layout") {
        mediaLayer.innerHTML = "";
        wrap.hidden = true; qpanel.hidden = true; lslide.hidden = false;
        fit();
        renderLayout(k);
        var h30 = lslide.querySelector("h3"), nm0 = typeof sl.nm === "string" ? sl.nm.trim() : "";
        if (h30 && !lslide.querySelector("h2") && nm0 && h30.textContent.replace(/\s+/g, " ").trim() === nm0 && h30.closest(".lc") === lslide.querySelector(".lc:not([aria-hidden=true])")) { var h20 = document.createElement("h2"); [].forEach.call(h30.attributes, function (a) { h20.setAttribute(a.name, a.value); }); while (h30.firstChild) { h20.appendChild(h30.firstChild); } h30.parentNode.replaceChild(h20, h30); }
        if (!lslide.querySelector("h2")) { lslide.insertBefore(el("h2", "vh", (typeof sl.nm === "string" && sl.nm.trim() ? sl.nm.trim().slice(0, 120) : L.pageH + " " + pno(k))), lslide.firstChild); }
        if (!firstShow) { pgFocus(k); }
      } else if (sl.src) {
        qpanel.hidden = true;
        wrap.hidden = false;
        var slh0 = $("slh"); if (slh0) { slh0.textContent = pageHeading(k); if (!firstShow) { pgFocus(k); } }
        fit();
        img.alt = pageAlt(k);
        wrap.classList.add("swap");
        mediaLayer.innerHTML = "";
        var swapIn = function () {
          if (idx !== k) { return; }
          frameOn(wrap, sl);
          img.src = sl.src;
          renderMedia(sl, k);
          requestAnimationFrame(function () { wrap.classList.remove("swap");/*LZA{*/ if (idx === k) { lzaGo(); }/*}LZA*/ });
        };
        preload(k).then(swapIn);
      } else {
        mediaLayer.innerHTML = "";
        wrap.hidden = true;
        qpanel.hidden = false;/*LZG{*/
        qpanel.style.backgroundImage = "";/*}LZG*/
        fit();
        if (sl.type === "question") { renderQuestion(k); } else if (sl.type === "decision") { renderDecision(k); } else if (sl.type === "qintro") { renderIntro(k); } else if (sl.type === "ptintro") { renderPtIntro(k); } else if (sl.type === "itin") { renderItin(k); } else if (sl.type === "index") { renderIndex(k); } else if (sl.type === "cover") { renderCover(k); }/*LZG{*/ else if (sl.type === "game") { renderGame(k); }/*}LZG*//*LZC{*/ else if (sl.type === "talk") { cGo(k); }/*}LZC*/ else { renderResult(k); }
        if (!firstShow) {
          var h = qpanel.querySelector("h2");
          var dzf = null;/*LZG{*//*LZS{*/ if (sl.g === "d" && gPlaying(k)) { dzf = gHere(); }/*}LZS*//*}LZG*/
          if (dzf) { gFocus(dzf); announce(pgWhere(k) + ". " + (sl.title || "")); dzHold = 1; }
          else if (h) { pgFocus(k); }
          if (VT && (!document.activeElement || document.activeElement === document.body)) { qpanel.tabIndex = -1; try { qpanel.focus({ preventScroll: true }); } catch (e) { qpanel.focus(); } }
        }
      }
      /*LZP{*/tpK = -1; tpSync();/*}LZP*//*LZA{*/lzaShow(sl);/*}LZA*/firstShow = false;
      paintCounter(k);
      if (body) { body.innerHTML = ""; if (sl.src && sl.text) { body.appendChild(pgBlocks(k, "ver")); } else { body.textContent = sl.text || ""; } }
      if (!pgt.hidden && panel && !panel.hidden && !document.body.classList.contains("a11y")) { pgt.hidden = true; }
      var brH0 = brnote0.hidden ? 0 : brnote0.offsetHeight;
      paintBranch(k);
      paintPgt(pgt, k);
      if (!firstOne && idx0 !== k && $("a11ynote")) { $("a11ynote").hidden = true; }
      if ((brnote0.hidden ? 0 : brnote0.offsetHeight) !== brH0) { fit(); }
      /*LZC{*/if (sl.type !== "talk") /*}LZC*/if (!isDec(sl) || choice[k] != null) { viewed[k] = true; }
      checkDone();
      updateNav();
      if (deV && !qpanel.hidden) { fit(); }
      paintProgress();
      save();
      if (!firstOne && !dzHold) { toContent(); } dzHold = 0;
    }
    function paintCounter(k) {
      var cs = countedSlides(), p = cs.indexOf(k);
      counter.removeAttribute("aria-label"); counter.classList.remove("tag");
      if (p >= 0 || !PRE) { counter.textContent = pno(k) + " / " + ptot(); return; }
      counter.textContent = preBlock(k) ? PL.ctPre : PL.ctOpt; counter.classList.add("tag");
      counter.setAttribute("aria-label", preBlock(k) ? PL.ctPreSr : PL.ctOptSr);
    }
    function go(d) {
      var ps = pathSlides(), p = ps.indexOf(idx);
      if (p < 0) { show(entryOf(idx)); return; }
      if (p + d < 0 || p + d >= ps.length) { return; }
      var n = ps[p + d];
      if (ixRet() && ptRes && preBlock(n)) { var q2 = p + d; while (q2 >= 0 && q2 < ps.length && preBlock(ps[q2])) { q2 += d; } if (q2 < 0 || q2 >= ps.length) { return; } n = ps[q2]; }
      if (d > 0 && seq && PRE && optional(idx) && secOf(n) !== secOf(idx)) { var fu = firstPending(); if (fu >= 0 && fu < idx) { n = fu; } }
      if (d > 0 && n > gate()) { var g0 = gate(); if (g0 <= idx && !(PRE && optional(idx) && g0 < idx)) {
        if (!announceBlock() && g0 < idx) { var preG = PRE && !ptRes && S[g0].type === "question" && S[g0].pt === 1, t0 = g0; if (preG) { for (var q4 = g0; q4 >= 0; q4--) { if (S[q4].type === "ptintro") { t0 = q4; break; } } } show(t0); sayStatus(preG ? PL.ptFirst : (blockMsg(g0) || PL.gateBack)); }
        return; } n = g0; }
      show(n);
    }
    function choose(k, o) {
      if (!D[k] || o < 0 || o >= D[k].n) { return; }
      choice[k] = o; tried[k] = (tried[k] || 0) | (1 << o); viewed[k] = true; pgRe();
      var t = D[k].a[o] >= 0 ? D[k].a[o] : (D[k].m < N ? D[k].m : -1);
      checkDone(); save();
      if (t >= 0) { show(t); } else if (S[k].type === "layout") { show(k); } else { renderDecision(k); updateNav(); paintProgress(); save(); }
    }
    function buildDecCell(c, k, j) {
      var tx0 = function (x) { return typeof x === "string" ? x : ""; };
      if (!Array.isArray(c.options)) { return el("div", "ldec"); }
      var opts = c.options.slice(0, 4);
      var tk = tried[k] || 0, n = Math.max(2, Math.min(4, opts.length)), sfx = "-" + k + "-" + j;
      var w = el("div", "ldec n" + n), inn = el("div", "ldin");
      inn.appendChild(el("p", "dey", PL.decision));
      var hd = el("h3", "dq", tx0(c.prompt)); hd.id = "dq" + sfx; hd.tabIndex = -1; inn.appendChild(hd);
      var dqr = c.promptRt ? CRT.get({ t: tx0(c.prompt), tRt: c.promptRt }, "t", 1000) : null;
      if (dqr) { hd.textContent = ""; hd.className += " rt"; hd.appendChild(CRT.nodes(dqr, { inline: true })); }
      var sub = el("p", "dsub", tk ? PL.decTry : (tx0(c.sub) || PL.decSub)); sub.id = "ds" + sfx; inn.appendChild(sub);
      var ul = el("ul", "dls"); ul.setAttribute("aria-labelledby", "dq" + sfx);
      opts.forEach(function (o, i2) {
        if (!o || typeof o !== "object") { return; }
        var li = el("li"), b = el("button", "dop"), cur = choice[k] === i2, seen = !!(tk & (1 << i2));
        b.type = "button"; b.setAttribute("aria-describedby", "ds" + sfx);
        if (cur) { b.classList.add("cur"); b.setAttribute("aria-current", "true"); }
        var kk = el("span", "dk"); kk.setAttribute("data-l", LETTERS.charAt(i2)); kk.setAttribute("aria-hidden", "true"); b.appendChild(kk);
        var tx = el("span", "dtx");
        tx.appendChild(el("span", "vh", PL.option + " " + LETTERS.charAt(i2) + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": "));
        tx.appendChild(optNodes(tx0(o.text), o.textRt, 300));
        if (o.textRt) { tx.classList.add("rt"); }
        if (cur || seen) { tx.appendChild(el("span", "dtag", cur ? PL.decChosen : PL.decSeen)); }
        if (cur && seen) { tx.appendChild(el("span", "vh", " (" + PL.decSeen.toLowerCase() + ")")); }
        b.appendChild(tx);
        var ar = el("span", "darr"); ar.setAttribute("aria-hidden", "true");
        var sv = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", focusable: "false" });
        sv.appendChild(svgEl("path", { d: "M5 12h14M13 6l6 6-6 6" })); ar.appendChild(sv); b.appendChild(ar);
        b.addEventListener("click", function () { choose(k, i2); });
        li.appendChild(b); ul.appendChild(li);
      });
      inn.appendChild(ul); w.appendChild(inn);
      return w;
    }
    function buildSteps(c, k, j, key) {
      var tx0 = function (x) { return typeof x === "string" ? x : ""; };
      var items = c.items, n = items.length, sfx = "-" + k + "-" + j, cur = -1, btns = [];
      var w = el("div", "lstp w" + (n <= 4 ? n : 3)), inn = el("div", "lsin");
      function two(i) { return (i < 9 ? "0" : "") + (i + 1); }
      function svgPath(d, sw) {
        var sv = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": sw || "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" });
        d.forEach(function (x) { sv.appendChild(svgEl("path", { d: x })); }); return sv;
      }
      if (tx0(c.ey)) { inn.appendChild(el("p", "sey", tx0(c.ey))); }
      if (tx0(c.ti)) { var ht = rtTitle("h3", "sti", tx0(c.ti), c.tiRt, 200); ht.id = "st" + sfx; inn.appendChild(ht); }
      inn.appendChild(el("p", "ssub", tx0(c.sub) || PL.stSub));
      var grid = el("div", "sgrid"), det = el("div", "sdet"), dh = el(tx0(c.ti) ? "h4" : "h3", "sdh"), dl = el("p", "sld"), dx = el("div", "sexw"), xb = el("button", "sx");
      det.id = "sd" + sfx; det.hidden = true; det.setAttribute("role", "region"); dh.id = "sdh" + sfx; dh.tabIndex = -1; det.setAttribute("aria-labelledby", dh.id);
      xb.type = "button"; xb.setAttribute("aria-label", PL.stClose); xb.appendChild(svgPath(["M6 6l12 12M18 6L6 18"], "2"));
      det.appendChild(xb); det.appendChild(dh); det.appendChild(dl); det.appendChild(dx);
      items.forEach(function (it, i) {
        var b = el("button", "stc"); b.type = "button"; b.id = "sb" + sfx + "-" + i;
        b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", det.id);
        var top = el("span", "stop"), num = el("span", "snum", two(i)); num.setAttribute("aria-hidden", "true"); top.appendChild(num);
        var ok = el("span", "sok"); ok.setAttribute("aria-hidden", "true"); ok.appendChild(svgPath(["M5 12.5l4.5 4.5L19 7.5"], "1.8")); ok.appendChild(document.createTextNode(PL.stSeen)); top.appendChild(ok);
        b.appendChild(top);
        var hd = el("span", "shd"), icn = it.ic ? svgIcon(it.ic) : null;
        if (icn) { var ics = el("span", "sic"); ics.appendChild(icn); hd.appendChild(ics); }
        var tt = el("span", "stt"); tt.appendChild(el("span", "vh", PL.stStep.replace("{n}", String(i + 1)) + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": "));
        var ttr = it.tRt ? CRT.tget({ t: tx0(it.t), tRt: it.tRt }, "t", 120) : null;
        if (ttr) { tt.className += " rt"; tt.appendChild(tNodes(ttr)); } else { tt.appendChild(document.createTextNode(tx0(it.t))); } hd.appendChild(tt);
        b.appendChild(hd);
        if (tx0(it.b)) { var bb = rtEl("span", "stb", tx0(it.b), it.bRt, true); if (bb.className.indexOf("stb") < 0) { bb.className = "stb " + bb.className; } b.appendChild(bb); }
        var act = el("span", "sact"), al = el("span", "slab", PL.stSee), ar = el("span", "sarr"); ar.setAttribute("aria-hidden", "true");
        ar.appendChild(svgPath(["M5 12h14M13 6l6 6-6 6"], "1.8")); act.appendChild(al); act.appendChild(ar); b.appendChild(act);
        b.appendChild(el("span", "vh sseen", ""));
        b.addEventListener("click", function () { toggle(i); });
        b.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && cur === i) { ev.preventDefault(); close(true); } });
        btns.push({ b: b, ok: ok, al: al, sv: b.lastChild }); grid.appendChild(b);
      });
      grid.appendChild(det);
      inn.appendChild(grid);
      var ft = el("div", "sft"), cnt = el("span", "scnt"), cntT = el("span", "scntt"), left = el("span", "sleft");
      cnt.appendChild(svgPath(["M5 12.5l4.5 4.5L19 7.5"], "1.8")); cnt.appendChild(cntT);
      ft.appendChild(cnt); ft.appendChild(left); inn.appendChild(ft);
      w.appendChild(inn);
      function paint() {
        var seen = 0;
        btns.forEach(function (x, i) {
          var on = isSeen(key, i), op = i === cur; if (on) { seen++; }
          x.b.setAttribute("aria-expanded", String(op)); x.ok.hidden = !on; x.al.textContent = op ? PL.stHide : PL.stSee;
          x.sv.textContent = on ? " (" + L.seen + ")" : "";
        });
        cntT.textContent = PL.stCount.replace("{n}", String(seen)).replace("{t}", String(n));
        left.textContent = n - seen === 1 ? PL.stLeft1 : PL.stLeftN; left.hidden = seen >= n;
      }
      function colsNow() { var t = getComputedStyle(grid).gridTemplateColumns; return Math.max(1, t && t !== "none" ? t.split(" ").filter(Boolean).length : 1); }
      function place() {
        if (cur < 0) { return; }
        var cs = colsNow(), em = parseFloat(getComputedStyle(w).fontSize) || 16, mid = cs > 1 && w.clientWidth / em < 35;
        var end = mid ? n - 1 : Math.min(n - 1, Math.floor(cur / cs) * cs + cs - 1);
        if (btns[cur].b.nextSibling !== det) { grid.insertBefore(det, btns[cur].b.nextSibling); }
        btns.forEach(function (x, i5) { x.b.style.order = i5 <= end ? "0" : "2"; }); det.style.order = "1";
      }
      function fill(i) {
        var it = items[i];
        dh.textContent = two(i) + " · " + (tx0(it.dt) || tx0(it.t));
        var dhr = tx0(it.dt) ? (it.dtRt ? CRT.tget({ t: tx0(it.dt), tRt: it.dtRt }, "t", 120) : null) : (it.tRt ? CRT.tget({ t: tx0(it.t), tRt: it.tRt }, "t", 120) : null);
        dh.classList.toggle("rt", !!dhr); if (dhr) { dh.textContent = two(i) + " · "; dh.appendChild(tNodes(dhr)); }
        dl.textContent = tx0(it.ld); dl.hidden = !tx0(it.ld);
        var ldr = it.ldRt ? CRT.get({ t: tx0(it.ld), tRt: it.ldRt }, "t", 600) : null;
        dl.classList.toggle("rt", !!ldr); if (ldr) { dl.textContent = ""; dl.appendChild(CRT.nodes(ldr, { inline: true })); }
        dx.textContent = ""; dx.appendChild(rtEl("p", "sex", tx0(it.ex), it.exRt));
      }
      function refit() { var lc0 = w.closest(".lc"); if (lc0) { fitCell(lc0, document.body.classList.contains("a11y")); } }
      function open(i) {
        cur = i; fill(i); det.hidden = false; w.classList.add("op"); place(); paint(); refit();
        var nv = markSeen(key, i); paint();
        if (nv && !blockMsg(idx)) { announce(cntT.textContent + "."); }
        requestAnimationFrame(function () { markScrollable(); try { var lc = w.closest(".lc"); if (lc && det.getBoundingClientRect().bottom > lc.getBoundingClientRect().bottom) { lc.scrollTop += Math.min(det.getBoundingClientRect().bottom - lc.getBoundingClientRect().bottom + 8, Math.max(0, det.getBoundingClientRect().top - lc.getBoundingClientRect().top - 8)); } else if (!lc) { det.scrollIntoView({ block: "nearest" }); } } catch (e0) {  } });
      }
      function close(focusBtn) {
        var was = cur; cur = -1; det.hidden = true; w.classList.remove("op"); paint(); refit();
        if (focusBtn && was >= 0) { btns[was].b.focus(); }
        requestAnimationFrame(markScrollable);
      }
      function toggle(i) { if (cur === i) { close(false); } else { open(i); } }
      xb.addEventListener("click", function () { close(true); });
      det.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { ev.preventDefault(); close(true); } });
      if (typeof ResizeObserver === "function") { new ResizeObserver(function () { place(); }).observe(grid); }
      paint();
      return w;
    }
    function renderDecision(k) {
      var q = S[k], tk = tried[k] || 0;
      qpanel.className = "dec"; qpanel.innerHTML = "";
      qpanel.appendChild(el("p", "qkicker", PL.decision));
      var hd = el("h2", "qprompt", typeof q.prompt === "string" ? q.prompt : ""); hd.id = "dprompt" + vSfx; hd.tabIndex = -1; qpanel.appendChild(hd);
      var hdr = q.promptRt && typeof q.prompt === "string" ? CRT.get({ t: q.prompt, tRt: q.promptRt }, "t", 1000) : null;
      if (hdr) { hd.textContent = ""; hd.className += " rt"; hd.appendChild(CRT.nodes(hdr, { inline: true })); }
      var hint = el("p", "qhint", tk ? PL.decTry : PL.decHint); hint.id = "dhint" + vSfx; qpanel.appendChild(hint);
      var ul = el("ul", "dopts"); ul.setAttribute("aria-labelledby", "dprompt" + vSfx);
      (Array.isArray(q.options) ? q.options : []).slice(0, 4).forEach(function (o, j) {
        if (!o || typeof o !== "object") { return; }
        var li = el("li"), b = el("button", "dopt"), cur = choice[k] === j, seen = !!(tk & (1 << j));
        b.type = "button"; b.setAttribute("aria-describedby", "dhint" + vSfx);
        if (cur) { b.classList.add("cur"); b.setAttribute("aria-current", "true"); }
        var badge = el("span", "dlet b" + j, LETTERS.charAt(j)); badge.setAttribute("aria-hidden", "true");
        b.appendChild(badge);
        b.appendChild(el("span", "vh", PL.option + " " + LETTERS.charAt(j) + /*LZT{*/(C.lang === "fr" ? "\u00a0" : "") + /*}LZT*/": "));
        b.appendChild(optEl("dtx", typeof o.text === "string" ? o.text : "", o.textRt, 300));
        if (cur || seen) { b.appendChild(el("span", "dtag", cur ? PL.decChosen : PL.decSeen)); }
        if (cur && seen) { b.appendChild(el("span", "vh", " (" + PL.decSeen.toLowerCase() + ")")); }
        b.addEventListener("click", function () { choose(k, j); });
        li.appendChild(b); ul.appendChild(li);
      });
      qpanel.appendChild(ul);
    }
    var brnote = el("div"), brnote0 = brnote; brnote.id = "brnote"; brnote.hidden = true; brnote.setAttribute("role", "status"); brnote.setAttribute("aria-live", "polite");
    if (progress.parentNode) { progress.parentNode.insertBefore(brnote, progress.nextSibling); }
    function brVerdict(k) {
      var b = BR[k]; if (!b) { return null; }
      var q = decOf(S[b[0]]); if (!q.options.some(function (x) { return x && x.correct === true; })) { return null; }
      var o = q.options[b[1]]; return !!(o && typeof o === "object" && o.correct === true);
    }
    function chipCell(k) {
      var b = BR[k]; if (!b || brVerdict(k) === null || D[b[0]].a[b[1]] !== k || !S[k] || S[k].type !== "layout") { return -1; }
      for (var j = 0; j < S[k].cells.length; j++) { var c = S[k].cells[j]; if (c && c.k === "text" && (c.eyebrow || c.title)) { return j; } }
      return -1;
    }
    function verdictChip(k) {
      var ok = brVerdict(k), ch = el("p", "lchip " + (ok ? "ok" : "ko"));
      ch.appendChild(el("span", "brmk", ok ? "\u2713" : "!")); ch.lastChild.setAttribute("aria-hidden", "true");
      ch.appendChild(el("span", null, ok ? PL.goodChoice : PL.betterChoice));
      return ch;
    }
    function paintBranch(k, box) {
      var b = BR[k], brnote = box || brnote0;
      if (VT && !box) { brnote.innerHTML = ""; brnote.hidden = true; return; }
      brnote.innerHTML = ""; brnote.hidden = !b;
      if (!b) { return; }
      var q = decOf(S[b[0]]), o = q.options[b[1]] && typeof q.options[b[1]] === "object" ? q.options[b[1]] : {}, anyOk = brVerdict(k) !== null;
      var badge = el("span", "dlet b" + b[1], LETTERS.charAt(b[1])); badge.setAttribute("aria-hidden", "true");
      brnote.appendChild(badge);
      var tx = el("span", "brtx");
      tx.appendChild(el("span", "vh", PL.option + " " + LETTERS.charAt(b[1]) + ". "));
      tx.appendChild(document.createTextNode(PL.yourChoice + " \u00ab" + (typeof o.text === "string" ? o.text : "") + "\u00bb"));
      if (anyOk) {
        var inCard = chipCell(D[b[0]].a[b[1]]) >= 0;
        if (inCard) { tx.appendChild(el("span", "vh", ". " + (o.correct ? PL.goodChoice : PL.betterChoice))); }
        brnote.appendChild(tx);
        if (!inCard) {
          var vd = el("span", o.correct ? "brok" : "brko"); vd.title = o.correct ? PL.goodChoice : PL.betterChoice;
          vd.appendChild(el("span", "brmk", o.correct ? "\u2713" : "!")); vd.appendChild(el("span", "brw", " " + (o.correct ? PL.goodChoice : PL.betterChoice)));
          brnote.appendChild(vd);
        }
      } else { brnote.appendChild(tx); }
      if (k === D[b[0]].z[b[1]]) {
        var t = el("button", "brtry"); t.type = "button";
        t.appendChild(el("span", null, "\u21ba ")); t.appendChild(el("span", null, PL.tryOther));
        t.addEventListener("click", function () { show(b[0]); });
        brnote.appendChild(t);
      }
    }
    var nudgeT = 0;
    function announceBlock() {
      var m = blockMsg(idx);
      if (!m) { return false; }
      status.textContent = ""; status.className = "wait nudge";
      setTimeout(function () { status.textContent = m; }, 40);
      clearTimeout(nudgeT); nudgeT = setTimeout(function () { status.classList.remove("nudge"); }, 2500);
      return true;
    }
    function askDialog(title, body, buttons, onEsc, ic, ex) {
      closeBubble(false); closeInfo(false);
      var back = document.activeElement, ov = el("div", "cvov"), dlg = el("div", "cvdlg"), id = "cvt-" + Date.now();
      dlg.setAttribute("role", "alertdialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", id); dlg.setAttribute("aria-describedby", id + "b");
      var h = el("h2", null, title); h.id = id; h.tabIndex = -1;
      var p = el("p", null, body); p.id = id + "b";
      if (body.indexOf("\n") >= 0) {
        p.textContent = "";
        body.split("\n").forEach(function (ln, k) {
          if (k) { p.appendChild(el("span", "cvnl", "\n")); }
          var sp = el("span", "cvl"), mm = /^([^:\s]{1,12}:)(.*)$/.exec(ln);
          if (mm) { sp.appendChild(el("b", null, mm[1])); sp.appendChild(document.createTextNode(mm[2])); } else { sp.textContent = ln; }
          p.appendChild(sp);
        });
      }
      var row = el("div", "cvbtns" + (buttons.length > 2 ? " three" : "")), btns = [];
      if (ex && ex.cls) { dlg.className += " " + ex.cls; }
      var state = { node: ov, btns: btns, cur: 0, onKey: null };
      function close(cb) { closeInfo(false); if (back && back.focus && document.contains(back)) { try { back.focus({ preventScroll: true }); } catch (e) {  } } if (cb) { cb(); } }
      buttons.forEach(function (b, i) {
        var bt = el("button", b.main ? "main" : "", b.label); bt.type = "button";
        bt.addEventListener("click", function () { close(b.run); });
        row.appendChild(bt); btns.push(bt);
      });
      if (ic) { var ci = el("span", "cvic"); ci.setAttribute("aria-hidden", "true"); ci.appendChild(pathIcon(ic)); dlg.appendChild(ci); }
      dlg.appendChild(h); dlg.appendChild(p); if (ex && ex.list) { dlg.appendChild(ex.list); [].forEach.call(ex.list.querySelectorAll("button"), function (lb) { lb.addEventListener("click", function () { close(lb._go); }); }); } dlg.appendChild(row); ov.appendChild(dlg);
      state.onKey = function (ev) {
        if (!modal || modal !== state) { return; }
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); close(onEsc); return; }
        if (ev.key === "Tab") {
          var fb = ex && ex.list ? [].slice.call(dlg.querySelectorAll("button")) : btns, i2 = fb.indexOf(document.activeElement); ev.preventDefault();
          (ev.shiftKey ? fb[i2 <= 0 ? fb.length - 1 : i2 - 1] : fb[i2 < 0 || i2 === fb.length - 1 ? 0 : i2 + 1]).focus();
        }
      };
      document.addEventListener("keydown", state.onKey, true);
      modal = state; document.body.appendChild(ov); state.unInert = inertAround(ov);
      if (ex && ex.head) { h.focus(); } else { (btns[buttons.map(function (b) { return !!b.focus; }).indexOf(true)] || btns[0]).focus(); }
      return state;
    }
    function tryFinish() {
      if (hasQuiz && done) { exitCourse(); return; }
      var miss = missPages(-1);
      if (!miss.length) { exitCourse(); return; }
      var ul = el("ul", "cvmiss"); ul.setAttribute("aria-label", PL.missList);
      miss.forEach(function (k2) {
        var li = el("li"), b = el("button", "cvlk"), n = pno(k2), kd = kindName(k2), num = el("span", "cvn", String(n)), tx = el("span", "cvt", missText(k2, kd, n)), to = goable(k2); b.type = "button";
        num.setAttribute("aria-hidden", "true"); b.appendChild(el("span", "vh", PL.goTo.split("{k}")[0].replace("{n}", String(n))));
        b.appendChild(num); b.appendChild(tx); b.appendChild(arw("\u2192")); if (to !== k2) { b.appendChild(el("span", "vh", ". " + PL.mnLock)); }
        b._go = function () { goPend(k2); };
        li.appendChild(b); ul.appendChild(li);
      });
      askDialog(miss.length === 1 ? PL.missing1 : PL.missingN.replace("{n}", String(miss.length)), PL.missingBody, [
        { label: PL.stay, run: null },
        { label: PL.goFirst + " (" + L.page.toLowerCase() + " " + pno(miss[0]) + ")", main: true, run: function () { goPend(miss[0]); } }
      ], null, null, { list: ul, head: true, cls: "cvfin" });
    }
    function missPages(sk) { return countedSlides().filter(function (k2) { return k2 !== sk && (!viewed[k2] || (!hasQuiz && slidePend(k2))); }); }
    function goable(k2) { return PRE && optional(k2) ? k2 : Math.min(k2, gate()); }
    function goPend(k2) { var to = goable(k2); show(to); if (to !== k2) { setTimeout(function () { announce(PL.gateBack); }, 600); } }
    function missName(k2) { return S[k2].nm || L.page + " " + pno(k2); }
    function missText(k2, kd, n) {
      var t = S[k2].nm, lg = C.lang;
      if (t && /^(Diapositiva|Diapositive|Slide) \d+$/.test(t)) { t = ""; }
      if (!t) { return kd === PL.kPage ? L.page + " " + n : kd + ", " + L.page.toLowerCase() + " " + n; }
      return lg === "fr" ? kd + "\u00a0: «\u00a0" + t + "\u00a0»" : lg === "en" || lg === "pt" ? kd + ": \u201c" + t + "\u201d" : kd + ": «" + t + "»";
    }
    function kindName(k2) {
      var sl = S[k2], t = sl.type;
      if (t === "talk") { return PL.kTalk; } if (t === "question") { return PL.kQ; } if (isDec(sl)) { return PL.kDec; } if (t === "game") { return PL.kGame; }
      if (sl.media || (t === "layout" && (sl.cells || []).some(function (c) { return c && c.k === "video"; }))) { return PL.kVideo; }
      return PL.kPage;
    }
    function restartCourse() {
      var wasDone = done;
      answers = {}; watched = {}; vpos = {}; cdone = {}; seenMask = {}; resultState = null; attempt = 1; choice = {}; tried = {};
      xs = {}; xt = {}; xmk = {}; xtx = {};   ///*LZC{*/
      cst = {};/*}LZC*//*LZG{*/
      gst = {}; gres = {};   ///*}LZG*/
      ptRes = null; seeSec = {};
      setActiveQuiz();
      if (SEEDED) { newSeed(); }
      for (var k = 0; k < N; k++) { viewed[k] = false; }
      done = false; repeating = wasDone || repeating;
      if (VT) { vReset(); }
      show(0);
    }

    var menuBtn = $("menubtn");
    function menuAllowed(k) {
      if (PRE && optional(k)) { return true; }
      if (k > gate()) { return false; }
      if (!seq || viewed[k]) { return true; }
      var ps = pathSlides().filter(function (k3) { return !(PRE && optional(k3)); });
      for (var j = 0; j < ps.length; j++) { if (!viewed[ps[j]]) { return ps[j] === k; } }
      return true;
    }
    function openMenu() {
      closeBubble(false); closeInfo(false);
      var ov = el("div", "mnov"), pan = el("aside", "mnpanel");
      pan.id = "mnpanel"; pan.setAttribute("role", "dialog"); pan.setAttribute("aria-modal", "true"); pan.setAttribute("aria-labelledby", "mnt");
      var head = el("div", "mnhead"), h = el("h2", null, PL.menuTitle), x = el("button", "mnx", "\u00d7");
      h.id = "mnt"; h.tabIndex = -1; x.type = "button"; x.setAttribute("aria-label", L.close);
      head.appendChild(h); head.appendChild(x);
      var msg = el("p", "mnmsg"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
      var navEl = el("nav", "mnnav"); navEl.setAttribute("aria-label", PL.menuSlides);
      var items = [], list = null, lastSc = -2, mps = menuSlides(), mcs = countedSlides();
      var ixK = -1; for (var x0 = 0; x0 < mps.length; x0++) { if (S[mps[x0]].type === "index") { ixK = mps[x0]; break; } }
      if (ixK >= 0) {
        var ixLk = !menuAllowed(ixK) && ixK !== idx, ixb = el("button", "mni mnix" + (ixLk ? " lock" : "")); ixb.type = "button"; ixb.setAttribute("data-k", String(ixK));
        var ixm = el("span", "mnm"); ixm.setAttribute("aria-hidden", "true"); ixm.appendChild(pathIcon(["M4 4h6v6h-6z", "M14 4h6v6h-6z", "M4 14h6v6h-6z", "M14 14h6v6h-6z"]));
        ixb.appendChild(ixm); ixb.appendChild(el("span", "mnn", PL.ixMenu));
        if (ixLk) { ixb.setAttribute("aria-disabled", "true"); ixb.appendChild(el("span", "vh", " \u2014 " + PL.mnLock)); }
        if (ixK === idx) { ixb.setAttribute("aria-current", "page"); }
        var ixl = el("ul", "mnlist mnixl"), ixli = el("li"); ixli.appendChild(ixb); ixl.appendChild(ixli); navEl.appendChild(ixl); items.push(ixb);
      }
      for (var mp = 0; mp < mps.length; mp++) {
        var k = mps[mp];
        var sc = S[k].sc != null && C.secs && C.secs[S[k].sc] != null ? S[k].sc : -1;
        if (sc !== lastSc || !list) {
          lastSc = sc;
          if (sc >= 0) {
            var h3 = el("h3", "mnsec", C.secs[sc]);
            if (PRE && sc < NSEC && superada(sc)) { h3.appendChild(document.createTextNode(" ")); h3.appendChild(el("span", "mnsup", PL.mnSup)); }
            navEl.appendChild(h3);
          }
          list = el("ul", "mnlist"); navEl.appendChild(list);
        }
        var cur = k === idx, seen = viewed[k], locked = !menuAllowed(k) && !cur, sup = PRE && optional(k);
        var li = el("li"), b = el("button", "mni " + (cur ? "cur" : seen ? "seen" : sup ? "sup" : "pend") + (locked ? " lock" : "") + (BR[k] ? " mnbr" : "")); b.type = "button";
        b.setAttribute("data-k", String(k));
        var mark = el("span", "mnm", cur ? "\u25cf" : locked ? "" : seen || sup ? "\u2713" : "\u25cb"); mark.setAttribute("aria-hidden", "true");
        if (locked) {
          var NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg"), pa = document.createElementNS(NS, "path");
          sv.setAttribute("viewBox", "0 0 16 16"); sv.setAttribute("focusable", "false");
          pa.setAttribute("d", "M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.5 0h3V5a1.5 1.5 0 0 0-3 0z"); pa.setAttribute("fill", "currentColor"); pa.setAttribute("fill-rule", "evenodd");
          sv.appendChild(pa); mark.appendChild(sv);
        }
        b.appendChild(mark); var mnum = mcs.indexOf(k) >= 0 ? pno(k) : 0;
        b.appendChild(el("span", "mnn", (mnum > 0 ? mnum + ". " : "") + (BR[k] ? LETTERS.charAt(BR[k][1]) + " \u00b7 " : "") + ((SHUF && qmap[k] != null ? L.question + " " + (qIdx.indexOf(k) + 1) : S[k].nm) || (L.page + " " + (mnum || mp + 1)))));
        if (PRE && (seen || sup) && !cur) { var tg = el("span", "mntag" + (seen ? "" : " sup"), seen ? PL.mnSeenTag : PL.mnSupTag); tg.setAttribute("aria-hidden", "true"); b.appendChild(tg); }
        b.appendChild(el("span", "vh", " \u2014 " + (cur ? PL.mnCur : seen ? PL.mnSeen : sup ? PL.mnSupSr : PL.mnPend) + (sup && (cur || seen) ? ", " + PL.mnSupSr : "") + (locked ? ", " + PL.mnLock : "")));
        if (cur) { b.setAttribute("aria-current", "page"); }
        if (locked) { b.setAttribute("aria-disabled", "true"); }
        li.appendChild(b); list.appendChild(li); items.push(b);
      }
      pan.appendChild(head); pan.appendChild(msg); pan.appendChild(navEl); ov.appendChild(pan);
      var state = { node: ov, btns: items, cur: 0, onKey: null };
      function close() { closeInfo(false); if (menuBtn) { menuBtn.setAttribute("aria-expanded", "false"); try { menuBtn.focus({ preventScroll: true }); } catch (e) {  } } }
      function choose(b) {
        var k2 = +b.getAttribute("data-k");
        if (b.getAttribute("aria-disabled") === "true") { msg.textContent = ""; setTimeout(function () { msg.textContent = PL.mnLocked; }, 30); return; }
        closeInfo(false); if (menuBtn) { menuBtn.setAttribute("aria-expanded", "false"); }
        if (k2 !== idx) { show(k2); return; }
        if (menuBtn) { try { menuBtn.focus({ preventScroll: true }); } catch (e) {  } }
      }
      items.forEach(function (b) { b.addEventListener("click", function () { choose(b); }); });
      x.addEventListener("click", close);
      ov.addEventListener("click", function (ev) { if (ev.target === ov) { close(); } });
      state.onKey = function (ev) {
        if (!modal || modal !== state) { return; }
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); close(); return; }
        var all = [x].concat(items), i2 = all.indexOf(document.activeElement);
        if (ev.key === "Tab") { ev.preventDefault(); all[ev.shiftKey ? (i2 <= 0 ? all.length - 1 : i2 - 1) : (i2 < 0 || i2 === all.length - 1 ? 0 : i2 + 1)].focus(); }
        else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); var j2 = items.indexOf(document.activeElement); items[Math.max(0, Math.min(items.length - 1, j2 < 0 ? 0 : j2 + (ev.key === "ArrowDown" ? 1 : -1)))].focus(); }
        else if (ev.key === "Home" && items.indexOf(document.activeElement) >= 0) { ev.preventDefault(); items[0].focus(); }
        else if (ev.key === "End" && items.indexOf(document.activeElement) >= 0) { ev.preventDefault(); items[items.length - 1].focus(); }
      };
      document.addEventListener("keydown", state.onKey, true);
      modal = state; document.body.appendChild(ov); state.unInert = inertAround(ov);
      if (menuBtn) { menuBtn.setAttribute("aria-expanded", "true"); }
      var focusB = items[mps.indexOf(idx) + (ixK >= 0 ? 1 : 0)] || x; focusB.focus();
      try { focusB.scrollIntoView({ block: "center" }); } catch (e) {  }
    }
    if (menuBtn) { menuBtn.addEventListener("click", function () { if (!modal) { openMenu(); } }); }

    function timespan(ms) {
      var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
      function p(x) { return (x < 10 ? "0" : "") + x; }
      return (h > 9999 ? 9999 : p(h)) + ":" + p(m) + ":" + p(r);
    }
    function closeSession() {
      if (closed) { return; }
      closed = true;
      if (!lms) { return; }
      SCORM12.set("cmi.core.session_time", timespan(Date.now() - started));
      SCORM12.set("cmi.core.exit", done ? "" : "suspend");
      var okC = SCORM12.commit(), okF = SCORM12.finish();
      saved = okC && okF;
    }
    var saved = true;
    function exitCourse() {
      closeSession();
      var bad = lms && !saved, t = done ? L.endDone : (lms && !bad ? L.endSaved : L.endLeft);
      $("endtitle").textContent = t;
      if (bad) { var eic = endscreen.querySelector(".endicon"); eic.textContent = "!"; eic.classList.add("av");
        var ep = el("p", "endno", PL.endNo); ep.id = "endno"; $("endtitle").insertAdjacentElement("afterend", ep); $("endtitle").setAttribute("aria-describedby", "endno"); }
      endscreen.hidden = false;
      inertAround(endscreen);
      $("endtitle").focus();
      setTimeout(function () {
        try { if (window.top === window && window.opener) { window.close(); } } catch (e) {}
      }, 1200);
    }

    var vpage = VT ? $("vpage") : null, vsecs = VT ? $("vsecs") : null, vpills = VT ? $("vpills") : null, vpmsg = VT ? $("vpmsg") : null;
    var LS0 = lslide, QP0 = qpanel, ML0 = mediaLayer, vOn = false, vCache = {}, vio = null, vSaveT = 0, vRaf = 0, vNext = false, vTry = 0, vStag = 0, vStagT = 0;
    var QI = -1; for (i = 0; i < N; i++) { if (S[i].type === "qintro") { QI = i; break; } }
    var VPL = ({
      es: { secOf: "Sección {n} de {t}", opens: "Se abre al continuar", cont: "Continuar con «{x}»", contPlain: "Continuar", cards: "Gira las tarjetas que faltan para continuar ({n} de {t}).",
        locked: "Todavía no puedes ir a esa sección: completa antes las anteriores.", cur: "estás aquí", seen: "vista", lock: "bloqueada", sup: "superada", quiz: "Cuestionario final" },
      en: { secOf: "Section {n} of {t}", opens: "Opens when you continue", cont: "Continue with “{x}”", contPlain: "Continue", cards: "Flip the remaining cards to continue ({n} of {t}).",
        locked: "You cannot go to that section yet: complete the previous ones first.", cur: "you are here", seen: "seen", lock: "locked", sup: "passed", quiz: "Final quiz" }
    })[C.lang === "en" ? "en" : "es"];/*LZT{*/
    if (TX) { txIn(VPL, TX.VPL); }/*}LZT*/
    function vsec(k) { var sc = S[k] ? S[k].sc : null; return typeof sc === "number" && sc >= 0 && sc < VN ? sc : -1; }
    function vBlock(k) {
      var t = S[k] && S[k].type;
      if (t === "index" && vMidIndex(k)) { return true; }
      if (!t || t === "index" || t === "itin" || t === "ptintro" || t === "qintro" || t === "result" || t === "cover"/*LZG{*/ || t === "game"/*}LZG*//*LZC{*/ || t === "talk"/*}LZC*/) { return false; }
      return !(t === "question" && (S[k].pt === 1 || (QI >= 0 && k > QI)));
    }
    function vMidIndex(k) {
      var ps = pathSlides(), p = ps.indexOf(k), q = p - 1;
      if (p < 0) { return false; }
      while (q >= 0 && S[ps[q]] && S[ps[q]].type === "index") { q--; }
      return q >= 0 && vBlockBase(ps[q]) && vsec(ps[q]) === vsec(k);
    }
    function vBlockBase(k) { var t = S[k] && S[k].type; return !!t && t !== "index" && vBlock(k); }
    function vCalm() { return document.body.classList.contains("a11y") || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
    function vTramos() {
      var ps = pathSlides(), out = [], cur = null, stop = false;
      ps.forEach(function (k) {
        if (!vBlock(k)) { cur = null; return; }
        var sc = vsec(k);
        if (!cur || cur.sc !== sc) { cur = { sc: sc, ks: [] }; out.push(cur); stop = false; }
        if (stop) { return; }
        cur.ks.push(k);
        if (isDec(S[k]) && choice[k] == null) { stop = true; }
      });
      return out;
    }
    function vTitle(t) { return t.sc >= 0 ? secName(t.sc) : $("title").textContent; }
    function vQuizName() { return C.secs && C.secs[VN] != null ? String(C.secs[VN]) : VPL.quiz; }
    function vReach(T) { var r = 0; T.forEach(function (t, n) { if (t.ks.indexOf(idx) >= 0 || t.ks[0] <= vMaxK || t.ks.some(function (k) { return viewed[k]; })) { r = n; } }); if (T[r] && T[r].ks[0] > vMaxK) { vMaxK = T[r].ks[0]; } return r; }
    function vKey(t) { return t.sc + ":" + t.ks.join(","); }
    function vAfter(t) { var ps = pathSlides(), p = ps.indexOf(t.ks[t.ks.length - 1]); return p >= 0 && p + 1 < ps.length ? ps[p + 1] : -1; }
    function vBlocked(t) { for (var n = 0; n < t.ks.length; n++) { var k = t.ks[n]; if (!(PRE && optional(k)) && navBlocked(k)) { return k; } } return -1; }
    function two0(n) { return (n < 10 ? "0" : "") + n; }
    function vIcon(d) { var s2 = svgEl("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" }); d.forEach(function (x) { s2.appendChild(svgEl("path", { d: x })); }); return s2; }
    var VI_LOCK = ["M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2z", "M8 11v-4a4 4 0 0 1 8 0v4"], VI_OK = ["M4 12l5 5l11 -11"], VI_DOWN = ["M12 5v14", "M6 13l6 6l6 -6"];
    function vHead(t, n, next) {
      var hd = el("div", "vsh"), tx = el("div", "vst");
      if (t.sc >= 0) { var nm = el("span", "vnum", two0(t.sc + 1)); nm.setAttribute("aria-hidden", "true"); hd.appendChild(nm); }
      var ey = el("p", "vey", t.sc >= 0 ? VPL.secOf.replace("{n}", String(t.sc + 1)).replace("{t}", String(VN)) : "");
      if (next) { if (t.sc >= 0) { ey.appendChild(document.createTextNode(" · ")); } if (seq) { ey.appendChild(vIcon(VI_LOCK)); ey.appendChild(document.createTextNode(" ")); } ey.appendChild(document.createTextNode(VPL.opens)); }
      if (ey.textContent) { tx.appendChild(ey); }
      var h = el(next ? "p" : "h2", "vh2", t.title || vTitle(t)); if (!next) { h.id = "vh" + n; h.tabIndex = -1; }
      tx.appendChild(h); hd.appendChild(tx);
      return hd;
    }
    var vSfx = "";
    function vBuildBlock(k) {
      var sl = S[k], b = el("div", "vblk"), L0 = lslide, Q0 = qpanel, M0 = mediaLayer;
      b.setAttribute("data-k", String(k)); b.id = "vb" + k; b.tabIndex = -1;
      var br = BR[k];
      if (br && (D[br[0]].a[br[1]] === k || D[br[0]].z[br[1]] === k)) { var nb = el("div", "vbr"); paintBranch(k, nb); b.appendChild(nb); }
      vSfx = "-" + k;
      try {
        if (sl.type === "layout") {
          var x = el("div", "vsl"); b.appendChild(x); lslide = x; renderLayout(k); vFlow(x, sl);
          if (sl.fil) { x.setAttribute("data-k", String(k)); x.style.setProperty("--vasp", String(aspect)); filWrap(x, sl); requestAnimationFrame(function () { fitFil(x, sl); }); }
          trList(sl).forEach(function (m) { b.appendChild(trNode(m)); });
          if (sl.fil && sl.fil.c) { x.style.setProperty("--t-bg", sl.fil.c); }
          else if (!sl.bg) { x.style.setProperty("--t-bg", "var(--vbk)"); }
        } else if (sl.src) {
          b.appendChild(el("h2", "vh", pageHeading(k)));
          var w = el("div", "vimg"), im = el("img"); im.src = sl.src; im.decoding = "async"; frameOn(w, sl);
          im.alt = pageAlt(k);
          w.style.aspectRatio = String(aspect); w.appendChild(im);
          var ml = el("div", "vmed"); w.appendChild(ml); b.appendChild(w); mediaLayer = ml; renderMedia(sl, k);
          var pv = el("div", "pgt"); b.appendChild(pv); paintPgt(pv, k);
          trList(sl).forEach(function (m) { b.appendChild(trNode(m)); });
          if (sl.text) {
            var tb = el("button", "vtxt"), tp = el("div", "vtxp"); tp.appendChild(pgBlocks(k, "ver")); tb.type = "button"; tp.id = "vtx" + k; tp.hidden = true;
            var tbN = function (t) { tb.textContent = t; tb.appendChild(el("span", "vh", PL.pgTxOf.replace("{t}", pageHeading(k)))); }; tbN(L.showText);
            tb.setAttribute("aria-expanded", "false"); tb.setAttribute("aria-controls", tp.id);
            tb.addEventListener("click", function () { var o = tp.hidden; tp.hidden = !o; tb.setAttribute("aria-expanded", String(o)); tbN(o ? L.hideText : L.showText); pv.hidden = o && !document.body.classList.contains("a11y"); });
            b.appendChild(tb); b.appendChild(tp);
          }
        } else if (sl.type === "question") {
          var q = el("div", "vqp vq"), rq = realQ(k); b.appendChild(q); buildQuiz(q, S[rq], k, "h3", "-v" + k, operm[rq] || null);
        } else if (sl.type === "decision") {
          var d = el("div"); b.appendChild(d); qpanel = d; renderDecision(k); d.classList.add("vqp");
        } else if (sl.type === "index") {
          var ix = el("div"); b.appendChild(ix); qpanel = ix; renderIndex(k, true); ix.classList.add("vqp", "vix");
        }
      } finally { lslide = L0; qpanel = Q0; mediaLayer = M0; vSfx = ""; }
      vHeads(b);
      return b;
    }
    function vHeads(b) {
      var hs = b.querySelectorAll("h2");
      for (var n = 0; n < hs.length; n++) {
        var h = hs[n], h3 = document.createElement("h3");
        for (var a = 0; a < h.attributes.length; a++) { h3.setAttribute(h.attributes[a].name, h.attributes[a].value); }
        while (h.firstChild) { h3.appendChild(h.firstChild); }
        h.parentNode.replaceChild(h3, h);
      }
    }
    function fitChr(box) {
      if (!box || !box.classList || !box.classList.contains("chr2")) { return; }
      box.classList.remove("chrstack");
      box.classList.add("chrmeasure");
      function titles() {
        [].forEach.call(box.querySelectorAll(".lti"), function (t) {
          t.style.removeProperty("font-size");
          var f = parseFloat(getComputedStyle(t).fontSize) || 20, n = 0;
          while (t.scrollWidth > t.clientWidth && f > 18 && n < 40) { f = Math.max(18, Math.ceil(f) - 1); n++; t.style.fontSize = f + "px"; }
        });
      }
      titles();
      var b = box.querySelector(".lbo");
      if (b && getComputedStyle(box).display === "grid" && (b.scrollWidth > b.clientWidth || b.clientWidth < 179)) { box.classList.add("chrstack"); titles(); }
      box.classList.remove("chrmeasure");
      if (!box.__chrF && document.fonts && document.fonts.ready) { box.__chrF = 1; document.fonts.ready.then(function () { fitChr(box); }); }
      if (!box.__chrRo && typeof ResizeObserver === "function") { var w0 = 0; box.__chrRo = new ResizeObserver(function (en) { var w = Math.round(en[0].contentRect.width); if (w !== w0) { w0 = w; fitChr(box); } }); box.__chrRo.observe(box.parentNode || box); }
    }
    function vFlow(x, sl) {
      var boxes = [], ch = x.children;
      for (var n = 0; n < ch.length; n++) { if (ch[n].classList.contains("lc")) { boxes.push(ch[n]); } }
      var items = [];
      sl.cells.forEach(function (c, j) { var bx = boxes[j]; if (!bx) { return; } if (!c || !c.k) { x.removeChild(bx); return; } items.push({ c: c, b: bx }); });
      items.sort(function (a, b) { return a.c.y - b.c.y || a.c.x - b.c.x; });
      var rows = [], E = 0.02;
      items.forEach(function (it) {
        var r = rows[rows.length - 1];
        if (r && it.c.y < r.y1 - E) { r.its.push(it); r.y1 = Math.max(r.y1, it.c.y + it.c.h); } else { rows.push({ y1: it.c.y + it.c.h, its: [it] }); }
      });
      rows.forEach(function (r) {
        var cols = [], row = el("div", "vrow");
        r.its.sort(function (a, b) { return a.c.x - b.c.x || a.c.y - b.c.y; }).forEach(function (it) {
          var cl = null; cols.forEach(function (c2) { if (it.c.x < c2.x1 - E && it.c.x + it.c.w > c2.x0 + E) { cl = c2; } });
          if (!cl) { cl = { x0: it.c.x, x1: it.c.x + it.c.w, its: [] }; cols.push(cl); }
          cl.x1 = Math.max(cl.x1, it.c.x + it.c.w); cl.its.push(it);
        });
        cols.sort(function (a, b) { return a.x0 - b.x0; });
        if (cols.length > 1 && r.its.every(function (it) { return it.c.k === "card"; })) { row.classList.add("vcards"); }
        var chr2 = cols.length === 2 && r.its.length === 2 && r.its.some(function (it) { return it.c.chr; }) && r.its.some(function (it) { return it.c.k === "text" && !it.c.bx; }); if (chr2) { row.classList.add("chr2"); if (cols[0].its[0].c.chr) { row.classList.add("chrl"); } }
        row.style.gridTemplateColumns = cols.map(function (c2) { return Math.max(0.05, c2.x1 - c2.x0).toFixed(3) + "fr"; }).join(" ");
        cols.forEach(function (c2) {
          var col = el("div", "vcol");
          if (chr2 && c2.its[0].c.chr) { col.classList.add("chrcol"); }
          c2.its.sort(function (a, b) { return a.c.y - b.c.y; }).forEach(function (it) { it.b.style.setProperty("--vh", (it.c.h / aspect * 100).toFixed(2) + "cqw"); col.appendChild(it.b); });
          row.appendChild(col);
        });
        x.appendChild(row);
      });
      var bub = x.querySelector(".hsbub"); if (bub) { x.appendChild(bub); }
      [].forEach.call(x.querySelectorAll(".vrow.chr2"), function (rw) { requestAnimationFrame(function () { fitChr(rw); }); });
    }
    function vBuildTramo(t, n) {
      var s = el("section", "vsec"); s.setAttribute("aria-labelledby", "vh" + n); s.setAttribute("data-t", vKey(t));
      s.appendChild(vHead(t, n, false));
      t.ks.forEach(function (k) { s.appendChild(vBuildBlock(k)); });
      return s;
    }
    var vLast = null, vLastN = -1;
    function vRender(lit) {
      var T = vTramos(), r = vReach(T), keep = {}, nodes = [];
      if (!vpage.querySelector(".vin")) { vpage.appendChild(el("div", "vin")); }
      var box = vpage.querySelector(".vin");
      for (var n = 0; n <= r && n < T.length; n++) {
        var key = vKey(T[n]) + "@" + n, s = vCache[key];
        if (!s) { s = vBuildTramo(T[n], n); s.setAttribute("data-new", "1"); if (lit && n === r) { s.classList.add("vlit"); } }
        keep[key] = s; nodes.push(s);
      }
      var old = box.children;
      for (var o = old.length - 1; o >= 0; o--) { if (nodes.indexOf(old[o]) < 0) { box.removeChild(old[o]); } }
      nodes.forEach(function (s2) { box.appendChild(s2); });
      vCache = keep; vLast = T[r] || null; vLastN = r;
      var nx = null;
      if (vLast) { var af = vAfter(vLast); if (r + 1 < T.length) { nx = T[r + 1]; } else if (af >= 0 && S[af].type === "qintro") { nx = { sc: -1, ks: [af], title: vQuizName() }; } }
      if (nx) { var ns = el("div", "vsec vnext"); ns.appendChild(vHead(nx, r + 1, true)); box.appendChild(ns); }
      var sp = el("div", "vsp"); sp.setAttribute("aria-hidden", "true"); box.appendChild(sp);
      var cr = $("credit"); if (cr) { var cp = el("p", "vcred"), ca = cr.cloneNode(true); ca.removeAttribute("id"); ca.removeAttribute("tabindex"); ca.removeAttribute("aria-hidden");  cp.appendChild(ca); box.appendChild(cp); }/*LZP{*/
      tpPage(box, nodes[0], !nx);/*}LZP*/
      nodes.forEach(function (s3) {
        if (s3.getAttribute("data-new") !== "1") { return; }
        s3.removeAttribute("data-new");
        var bl = s3.querySelectorAll(".vblk");
        for (var b = 0; b < bl.length; b++) { if (!vCalm()) { bl[b].classList.add("vpre"); } if (vio) { vio.observe(bl[b]); } }
      });
      vFoot(); vPills(); vGate(); vSpace();
      if (!vio) { vSeeAll(); }
    }
    function vGate() {
      if (!vpage) { return; }
      var g = gate(), bl = vpage.querySelectorAll(".vblk"), ch = false;
      for (var n = 0; n < bl.length; n++) {
        var k = +bl[n].getAttribute("data-k"), lk = k > g && !(PRE && optional(k));
        if (lk !== bl[n].hidden) { ch = true; bl[n].hidden = lk; if (!lk && vio && !viewed[k]) { vio.observe(bl[n]); } }
      }
      if (ch) { vSpace(); }
    }
    function vSpace() {
      var sp = vpage && vpage.querySelector(".vsp"), sec = sp && vLast ? vpage.querySelector(".vin").children[vLastN] : null;
      if (!sp) { return; }
      if (!sec) { sp.style.height = "0px"; return; }
      var end = sp.getBoundingClientRect().top - sec.getBoundingClientRect().top, cr = vpage.querySelector(".vcred");
      sp.style.height = Math.max(0, vpage.clientHeight - end - (cr ? cr.offsetHeight : 0)/*LZP{*/ - (tpB && tpB.parentNode ? tpB.offsetHeight + 24 : 0)/*}LZP*/ - 40) + "px";
    }
    function vFoot() {
      if (!vpage) { return; }
      var box = vpage.querySelector(".vin"), sec = box && vLast ? box.children[vLastN] : null, f = box && box.querySelector(".vfoot");
      if (!sec) { if (f) { f.parentNode.removeChild(f); } return; }
      var af = vAfter(vLast), bk = vBlocked(vLast), lab;
      if (af < 0) { lab = L.finish; }
      else if (vBlock(af)) { var nt = null; vTramos().forEach(function (t) { if (t.ks.indexOf(af) >= 0) { nt = t; } }); lab = nt ? fx(VPL.cont, vTitle(nt)) : VPL.contPlain; }
      else if (S[af].type === "qintro") { lab = fx(VPL.cont, vQuizName()); }
      else { lab = VPL.contPlain; }
      if (f && (f.parentNode !== sec || f.getAttribute("data-l") !== lab + (af < 0))) { f.parentNode.removeChild(f); f = null; }
      if (!f) {
        f = el("div", "vfoot"); f.setAttribute("data-l", lab + (af < 0));
        var btn0 = el("button", "vcont" + (af < 0 ? " fin" : "")), hint0 = el("p", "vhint");
        btn0.type = "button"; btn0.appendChild(el("span", null, lab));
        var ar = el("span", "varr"); ar.setAttribute("aria-hidden", "true"); ar.appendChild(vIcon(af < 0 ? VI_OK : VI_DOWN)); btn0.appendChild(ar);
        hint0.id = "vhint"; btn0.setAttribute("aria-describedby", "vhint");
        btn0.addEventListener("click", vContinue);
        f.appendChild(btn0); f.appendChild(hint0); sec.appendChild(f);
      }
      var btn = f.querySelector(".vcont"), hint = f.querySelector(".vhint");
      if (bk >= 0) { btn.setAttribute("aria-disabled", "true"); hint.hidden = false; var m = blockMsg(bk, true); if (hint.textContent !== m) { hint.textContent = m; } }
      else { btn.removeAttribute("aria-disabled"); hint.hidden = true; hint.textContent = ""; }
    }
    function vContinue() {
      var t = vLast; if (!t) { return; }
      var bk = vBlocked(t), hint = $("vhint");
      if (bk >= 0) {
        if (hint) { hint.hidden = false; hint.classList.remove("nudge"); hint.textContent = ""; setTimeout(function () { hint.textContent = blockMsg(bk, true); hint.classList.add("nudge"); }, 40); clearTimeout(vTry); vTry = setTimeout(function () { hint.classList.remove("nudge"); }, 2500); }
        var be = $("vb" + bk); if (be && be.getBoundingClientRect().bottom < vpage.getBoundingClientRect().top + 40) { vScrollTo(be, false); }
        return;
      }
      var last = t.ks[t.ks.length - 1];
      if (last === lastOfPath()) { idx = last; tryFinish(); return; }
      idx = last; vNext = true;
      try { go(1); } finally { vNext = false; }
    }
    function vPills() {
      if (!vpills) { return; }
      vpills.innerHTML = "";
      var mps = menuSlides(), cs = vOn ? vsec(idx) : -1;
      for (var sc = 0; sc < VN; sc++) {
        var first = -1, any = false, all = true;
        for (var p = 0; p < mps.length; p++) { var k = mps[p]; if (vsec(k) !== sc || !vBlock(k)) { continue; } if (first < 0) { first = k; } if (onPath(k)) { any = true; if (!viewed[k]) { all = false; } } }
        if (first < 0) { continue; }
        var st = sc === cs ? "cur" : PRE && superada(sc) ? "sup" : any && all ? "ok" : !menuAllowed(first) ? "lk" : "pe";
        vPill(st, (sc + 1) + ". " + secName(sc), sc);
      }
      if (QI >= 0 && !ptHidden(QI)) { vPill(!vOn && idx >= QI ? "cur" : resultState ? "ok" : !menuAllowed(QI) ? "lk" : "pe", vQuizName(), -1); }
    }
    function vPill(st, name, sc) {
      var li = el("li"), b = el("button", "vpill " + st); b.type = "button";
      if (st === "ok" || st === "sup") { b.appendChild(vIcon(VI_OK)); } else if (st === "lk") { b.appendChild(vIcon(VI_LOCK)); }
      b.appendChild(el("span", null, name));
      b.appendChild(el("span", "vh", " — " + (st === "cur" ? VPL.cur : st === "ok" ? VPL.seen : st === "sup" ? VPL.sup : st === "lk" ? VPL.lock : PL.mnPend)));
      if (st === "cur") { b.setAttribute("aria-current", "step"); }
      if (st === "lk") { b.setAttribute("aria-disabled", "true"); }
      b.addEventListener("click", function () {
        if (st === "lk") { vpmsg.textContent = ""; b.classList.add("flash"); setTimeout(function () { var g5 = gate(); vpmsg.textContent = PRE && !ptRes && S[g5] && S[g5].type === "question" && S[g5].pt === 1 ? PL.ptFirst : VPL.locked; }, 30);  setTimeout(function () { b.classList.remove("flash"); vpmsg.textContent = ""; }, 3500); return; }
        if (sc < 0) { show(QI); return; }
        var ps = pathSlides(), k2 = -1, fp = -1;
        ps.forEach(function (k3) { if (vsec(k3) === sc && vBlock(k3)) { if (k2 < 0) { k2 = k3; } if (fp < 0 && !viewed[k3] && counts(k3)) { fp = k3; } } });
        if (k2 < 0) { menuSlides().forEach(function (k3) { if (k2 < 0 && vsec(k3) === sc && vBlock(k3)) { k2 = k3; } }); }
        if (k2 >= 0) { show(fp >= 0 && fp <= gate() ? fp : k2); }
      });
      li.appendChild(b); vpills.appendChild(li);
    }
    var vAnim = 0, vUser = false, vExp = -1;
    function vScrollTo(node, smooth, done) {
      cancelAnimationFrame(vAnim);
      var mg = parseFloat(getComputedStyle(node).scrollMarginTop) || 16;
      var y0 = vpage.scrollTop, y1 = Math.max(0, Math.min(vpage.scrollHeight - vpage.clientHeight, y0 + node.getBoundingClientRect().top - vpage.getBoundingClientRect().top - mg));
/*LZP{*/      if (tpT && node.contains(tpT)) { y1 = 0; }
/*}LZP*/      vExp = y1;
      if (!smooth || vCalm() || Math.abs(y1 - y0) < 2) { vpage.scrollTop = y1; if (done) { done(); } return; }
      var t0 = 0, D0 = 500;
      var step = function (ts) { if (!t0) { t0 = ts; } var p = Math.min(1, (ts - t0) / D0), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; vpage.scrollTop = y0 + (y1 - y0) * e; vExp = vpage.scrollTop; if (p < 1) { vAnim = requestAnimationFrame(step); } else if (done) { done(); } };
      vAnim = requestAnimationFrame(step);
    }
    function vEnter() {
      if (vOn) { return; }
      vOn = true; stage.hidden = true; vpage.hidden = false; if (vsecs) { vsecs.hidden = false; }
      document.body.classList.add("vpg"); if (!vpage.querySelector(".vin")) { vpage.appendChild(el("div", "vin")); } setFlow(); brnote.hidden = true; brnote.innerHTML = "";
      if (body) { body.textContent = ""; } if (panel && !panel.hidden) { panel.hidden = true; if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.textContent = L.showText; } }
    }
    function vLeave() {
      if (!vOn) { return; }
      vOn = false; stage.hidden = false; vpage.hidden = true; if (vsecs) { vsecs.hidden = true; }
      document.body.classList.remove("vpg"); setFlow();
      lslide = LS0; qpanel = QP0; mediaLayer = ML0;
      var vs = vpage.querySelectorAll("video"); for (var n = 0; n < vs.length; n++) { try { vs[n].pause(); } catch (e) {  } }
      stopAudio(vpage);
    }
    function vReset() { vCache = {}; vMaxK = 0; var vi = vpage && vpage.querySelector(".vin"); if (vi) { vi.parentNode.removeChild(vi); } }
    function vShow(k) {
      closeBubble(false); closeInfo(false);
      if (PRE && optional(k)) { seeSec[secOf(k)] = 1; }
      if (S[idx] && S[idx].type !== "index" && idx !== k) { fromIdx = idx; }
      var cont = vNext, was = vOn ? vsec(idx) + ":" + vLastN : null;
      idx = k; vEnter();
      if (!isDec(S[k]) || choice[k] != null) { viewed[k] = true; }
      vRender(cont);
      var blk = $("vb" + k), sec = blk && blk.parentNode, h = sec && sec.querySelector("h2");
      stopAudio(vpage, blk);
      var first = sec && sec.querySelector(".vblk") === blk, target = (cont || first) && sec ? sec : blk;
      var focusIt = !firstShow, fo = cont || first ? h : blk, bh = fo === blk && blk && blk.querySelector("h2,h3") ? blk : null;
      firstShow = false;
      if (target) {
        vScrollTo(target, cont && was !== null, function () {
          if (focusIt && bh) { pgFocus(k, bh); } else if (focusIt && fo) { try { fo.focus({ preventScroll: true }); } catch (e) { fo.focus(); } }
          vUser = false;
          [350, 1000].forEach(function (ms) { setTimeout(function () { if (vOn) { vSpace(); } if (!vUser && vOn && document.contains(target)) { vScrollTo(target, false); } }, ms); });
        });
      }
      lslide = (blk && blk.querySelector(".vsl")) || LS0; qpanel = (blk && blk.querySelector(".vqp")) || QP0; mediaLayer = (blk && blk.querySelector(".vmed")) || ML0;
      paintCounter(k); checkDone(); updateNav(); paintProgress(); save();
    }
    function vSee(k) {
      if (viewed[k]) { return true; }
      if ((isDec(S[k]) && choice[k] == null) || (k > gate() && !(PRE && optional(k)))) { return false; }
      viewed[k] = true; checkDone(); paintProgress(); vPills(); vFoot(); vGate(); save();
      return true;
    }
    function vSeeAll() { var bl = vpage.querySelectorAll(".vblk"), sc = vsec(idx); for (var n = 0; n < bl.length; n++) { var k = +bl[n].getAttribute("data-k"); bl[n].classList.remove("vpre"); if (!bl[n].hidden && vsec(k) === sc) { vSee(k); } } }
    var vAnc = null, vHold = 0, vHoldT = [], vW = window.innerWidth;
    function vBack() {
      var b = vOn && vAnc && $("vb" + vAnc.k); if (!b || b.hidden) { return; }
      var r = b.getBoundingClientRect(), y = vAnc.top <= 0 ? vAnc.top / Math.max(1, vAnc.h) * r.height : Math.min(vAnc.top, vpage.clientHeight * 0.3), d = r.top - vpage.getBoundingClientRect().top - y;
      if (Math.abs(d) > 2) { vpage.scrollTop += d; vExp = vpage.scrollTop; }
    }
    function vKeep() {
      if (!vOn || !vAnc) { return; }
      cancelAnimationFrame(vAnim); vHold = 1; vUser = false; vHoldT.forEach(clearTimeout); vBack();
      vHoldT = [60, 250, 700].map(function (ms) { return setTimeout(function () { if (!vUser) { vBack(); } if (ms === 700 || vUser) { vHold = 0; vTrack(); } }, ms); });
    }
    function vTrack() {
      vRaf = 0;
      if (!vOn || (vHold && !vUser)) { return; }
      var bl = vpage.querySelectorAll(".vblk"), vt = vpage.getBoundingClientRect().top, line = vt + vpage.clientHeight * 0.35, cur = -1, nxt = -1;
      for (var n = 0; n < bl.length; n++) {
        var r = bl[n].getBoundingClientRect(); if (r.bottom <= vt + 8) { continue; }
        if (r.top <= line) { cur = +bl[n].getAttribute("data-k"); } else if (nxt < 0) { nxt = +bl[n].getAttribute("data-k"); }
      }
      if (cur < 0) { cur = nxt; }
      var vb0 = cur >= 0 ? $("vb" + cur).getBoundingClientRect() : null; vAnc = vb0 ? { k: cur, top: vb0.top - vt, h: vb0.height } : null;
      if (vpage.scrollTop + vpage.clientHeight >= vpage.scrollHeight - 4) { for (var m = bl.length - 1; m >= 0; m--) { var r2 = bl[m].getBoundingClientRect(); if (!bl[m].hidden && r2.height && r2.top < vpage.getBoundingClientRect().bottom - 40) { cur = +bl[m].getAttribute("data-k"); break; } } }
      if (cur >= 0 && cur !== idx) { var sc0 = vsec(idx); idx = cur; paintCounter(idx); updateNav(); paintProgress(); if (vsec(idx) !== sc0) { vPills(); } clearTimeout(vSaveT); vSaveT = setTimeout(save, 400); }
    }
    function vFocusBlock(ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest(".vblk") : null;
      if (!b || !vpage.contains(b)) { return; }
      var k = +b.getAttribute("data-k");
      lslide = b.querySelector(".vsl") || LS0; qpanel = b.querySelector(".vqp") || QP0; mediaLayer = b.querySelector(".vmed") || ML0;
      if (idx !== k) { var sc0 = vsec(idx); idx = k; paintCounter(idx); if (vsec(idx) !== sc0) { vPills(); } }
    }
    if (VT) {
      document.body.classList.add("vt");
      var cr0 = $("credit"); if (cr0) { cr0.tabIndex = -1; cr0.setAttribute("aria-hidden", "true"); }
      ["pointerdown", "focusin", "click"].forEach(function (ev) { vpage.addEventListener(ev, vFocusBlock, true); });
      vpage.addEventListener("scroll", function () { if (!vHold && Math.abs(vpage.scrollTop - vExp) > 2) { vUser = true; } if (!vRaf) { vRaf = requestAnimationFrame(vTrack); } }, { passive: true });
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (ev) { vpage.addEventListener(ev, function () { vUser = true; }, { passive: true }); });
      window.addEventListener("resize", function () { if (vOn) { vSpace(); } if (vW !== window.innerWidth) { vW = window.innerWidth; vKeep(); } });
      if (window.IntersectionObserver) {
        vio = new IntersectionObserver(function (ents) {
          ents.forEach(function (e) {
            if (!e.isIntersecting) { return; }
            var b = e.target, k = +b.getAttribute("data-k");
            if (b.hidden) { return; }
            if (b.classList.contains("vpre")) { var d = vStag++; b.style.transitionDelay = (d * 90) + "ms"; requestAnimationFrame(function () { b.classList.remove("vpre"); }); clearTimeout(vStagT); vStagT = setTimeout(function () { vStag = 0; }, 120); setTimeout(function () { b.style.transitionDelay = ""; }, 600 + d * 90); }
            if (vSee(k)) { vio.unobserve(b); }
          });
        }, { root: vpage, rootMargin: "-8% 0px -8% 0px", threshold: 0 });
      }
    }

    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function (/*LZG{*/ev/*}LZG*/) {/*LZG{*/ if (gNext(ev)) { return; }/*}LZG*/ if (navBlocked(idx) && announceBlock()) { return; } if (idx === lastOfPath()) { tryFinish(); } else { go(1); } });
    exitBtn.addEventListener("click", exitCourse);
    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || closed || modal || e.defaultPrevented || vOn) { return; }
      if (bubble && (bubble.node.contains(e.target) || e.target === bubble.pin)) { return; }
      var t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || t === "VIDEO" || t === "IFRAME") { return; }
      if (/^(PageUp|PageDown|Home|End)$/.test(e.key) && e.target && e.target.classList && e.target.classList.contains("filz") && e.target.getAttribute("tabindex") === "0") { return; }
      ///*LZG{*//*LZS{*/
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && S[idx].g === "d") {
        if (gPlaying(idx)) { e.preventDefault(); if (!e.repeat && !dzList0() && qpanel.contains(document.activeElement)) { dzAnswer(idx, e.key === "ArrowRight" ? 1 : 0, 0); } return; }
        if (e.repeat || gA || Date.now() - gNavT < 600) { e.preventDefault(); return; }
      }/*}LZS*//*}LZG*/
      if (/^(PageUp|PageDown|Home|End)$/.test(e.key)) {
        if (flow) { return; }
        var ov = function (x) { return !!x && x.clientHeight > 0 && x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY); };
        for (var up = e.target; up && up !== document.body && up.nodeType === 1; up = up.parentNode) { if (ov(up)) { return; } }
        var sb = [panel && !panel.hidden ? panel : null, stage, qpanel.hidden ? null : qpanel].concat(lslide.hidden ? [] : [].slice.call(lslide.querySelectorAll(".lc"))).filter(ov)[0];
        if (sb) { e.preventDefault(); sb.scrollTop = e.key === "Home" ? 0 : e.key === "End" ? sb.scrollHeight : sb.scrollTop + (e.key === "PageDown" ? 0.9 : -0.9) * sb.clientHeight; return; }
        if (document.scrollingElement && document.scrollingElement.scrollHeight > window.innerHeight + 2) { return; }
      }
      if (e.repeat && /^(Arrow(Left|Right)|Page(Up|Down))$/.test(e.key)) { e.preventDefault(); return; }
      if (e.key === "ArrowLeft" || e.key === "PageUp") { go(-1); e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "PageDown") { go(1); e.preventDefault(); }
      else if (e.key === "Home") { show(0); e.preventDefault(); }
      else if (e.key === "End") { var g = gate(); if (g > idx || g === lastOfPath()) { show(g); } e.preventDefault(); }
    });
    var tx = 0;
    stage.addEventListener("touchstart", function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (!(S[idx].src || S[idx].type === "layout") || (e.target.closest && e.target.closest(".mv, .lquiz, .lcard, a, .hsw, .ig, .pgtb[tabindex]"))) { return; }
      var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); }
    }, { passive: true });
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = panel.hidden; panel.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? L.hideText : L.showText;
        if (S[idx] && S[idx].src) { paintPgt(pgt, idx); if (open) { pgt.hidden = true; } }
      });
    }
    if (a11yBtn) {
      var a11yOn = false, inPreview = !!window.CURIOSEA_PREVIEW;
      if (!inPreview) { try { var a11yS = localStorage.getItem("lienzoo.a11y"); if (a11yS == null) { a11yS = localStorage.getItem("curiosea.a11y"); } a11yOn = a11yS === "1"; } catch (e) { a11yOn = false; } }
      if (!lms && amChoice == null && !inPreview) { try { var amS = localStorage.getItem(AM_KEY); if (amS == null) { amS = localStorage.getItem(AM_KEY.replace(/^lienzoo\./, "curiosea.")); } if (amS === "0" || amS === "1") { amChoice = +amS; } } catch (e) {  } }
      if (!inPreview) { if (amChoice === 0 || amChoice === 1) { a11yOn = amChoice === 1; } else if (C.en === "a") { a11yOn = true; } else if (C.en === "n") { a11yOn = false; } }
      var a11yNote = el("div", "a11ynote"); a11yNote.id = "a11ynote"; a11yNote.hidden = true;
      var a11yNt = el("span", null, PL.a11yNote + " "); a11yNt.id = "a11ynote-t"; a11yNote.setAttribute("role", "region"); a11yNote.setAttribute("aria-label", L.a11y);
      a11yNote.appendChild(a11yNt);
      var a11yOff = el("button", "a11yoff", PL.a11yOff); a11yOff.type = "button";
      a11yNote.appendChild(a11yOff);
      var barEl = $("bar"); if (barEl && barEl.parentNode) { barEl.parentNode.insertBefore(a11yNote, barEl.nextSibling); }
      var setA11y = function (on) {
        a11yOn = on; document.body.classList.toggle("a11y", on); a11yBtn.setAttribute("aria-pressed", String(on));
        requestAnimationFrame(fitFilAll);
        a11yBtn.textContent = "";
        var NS = "http://www.w3.org/2000/svg", ic = document.createElementNS(NS, "svg");
        ic.setAttribute("viewBox", "0 0 24 24"); ic.setAttribute("width", "16"); ic.setAttribute("height", "16"); ic.setAttribute("aria-hidden", "true"); ic.setAttribute("focusable", "false"); ic.setAttribute("class", "a11yic");
        [["circle", { cx: "12", cy: "4.5", r: "2" }], ["path", { d: "M4.5 8.5 12 10l7.5-1.5M12 10v4.5M12 14.5 8.5 21M12 14.5l3.5 6.5" }]].forEach(function (d) {
          var n = document.createElementNS(NS, d[0]); Object.keys(d[1]).forEach(function (a) { n.setAttribute(a, d[1][a]); });
          n.setAttribute("fill", d[0] === "circle" ? "currentColor" : "none"); n.setAttribute("stroke", "currentColor"); n.setAttribute("stroke-width", d[0] === "circle" ? "0" : "2.2"); n.setAttribute("stroke-linecap", "round"); n.setAttribute("stroke-linejoin", "round");
          ic.appendChild(n);
        });
        a11yBtn.appendChild(ic);
        a11yBtn.appendChild(el("span", "a11yt", on ? PL.a11yOnLbl : L.a11y));
        a11yNote.hidden = !on;
        [].forEach.call(document.querySelectorAll(".hsw"), function (x) { if (x.relab) { x.relab(); } });
        setFlow(); paintPgts(); if (on && panel && !panel.hidden && toggle) { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.textContent = L.showText; }
        [].forEach.call(document.querySelectorAll("details.vtr"), function (d) { d.open = on; });
        [].forEach.call(document.querySelectorAll("details.autr"), function (d) { d.open = on || d.hasAttribute("data-open"); });
        if (!inPreview) { try { localStorage.setItem("lienzoo.a11y", on ? "1" : "0"); } catch (e) {  } }
      };
      setA11y(a11yOn);
      var reItin = function () { if (S[idx] && S[idx].type === "itin") { renderItin(idx); } else if (S[idx] && S[idx].type === "index") { renderIndex(idx); } else if (S[idx] && S[idx].type === "result" && hasQuiz) { renderResult(idx); }
        [].forEach.call(document.querySelectorAll("[data-ex]"), function (b) { if (b.exRe && b.isConnected) { b.exRe(); } });/*LZG{*/
        if (S[idx] && S[idx].type === "game" && !qpanel.hidden) { var gi = qpanel.querySelector(".ginp"), gv = gi ? gi.value : ""; gIn[idx] = 1; renderGame(idx); gi = qpanel.querySelector(".ginp"); if (gi && gv) { gi.value = gv; } }/*}LZG*/ };
      var modo = function (on) { if (vOn) { vTrack(); } setA11y(on); fit(); reItin(); if (vOn) { vSpace(); vKeep(); } };
      a11yBtn.addEventListener("click", function () { modo(!a11yOn); rememberMode(a11yOn); });
      a11yOff.addEventListener("click", function () { modo(false); a11yBtn.focus(); });
    }
/*LZC{*/    window.addEventListener("pagehide", cStop);
/*}LZC*/    window.addEventListener("pagehide", closeSession);
    window.addEventListener("beforeunload", closeSession);
    function rememberMode(on) {
      if (window.CURIOSEA_PREVIEW) { return; }
      amChoice = on ? 1 : 0;
      if (lms) { save(); } else { try { localStorage.setItem(AM_KEY, String(amChoice)); } catch (e) {  } }
    }
    var entryEl = $("entry");
    if (entryEl && a11yBtn && N > 0 && !window.CURIOSEA_PREVIEW && amChoice == null && !resumeAsk) {
      if (VT && C.vt.m) { $("e-normal-d").textContent = L.enNormalM; $("e-a11y-d").textContent = L.enA11yM; }
      entryEl.hidden = false; document.body.classList.add("entry");
      var unEntry = inertAround(entryEl), skipEl = $("skip");
      if (skipEl) { skipEl.removeAttribute("inert"); }
      var pick = function (on) {
        if (a11yOn !== on) { setA11y(on); fit(); reItin(); }
        if ($("e-rem").checked) { rememberMode(on); }
        unEntry(); entryEl.hidden = true; document.body.classList.remove("entry");/*LZA{*/ if (!on) { lzaReplay(); }/*}LZA*/
        announce(on ? PL.a11yOnLbl + "." : L.enNormal + ".");
        if (entryEl.parentNode) { entryEl.parentNode.removeChild(entryEl); }
        pgHere();
      };
      $("e-normal").addEventListener("click", function () { pick(false); });
      $("e-a11y").addEventListener("click", function () { pick(true); });
      setTimeout(function () { try { $("e-normal").focus({ preventScroll: true }); } catch (e) { $("e-normal").focus(); } }, 0);
    }

    if (idx > gate()) { idx = gate(); }
    if (window.CURIOSEA_PREVIEW && C.start) {
      idx = Math.max(0, Math.min(N - 1, C.start - 1));
      if (BR[idx]) { choice[BR[idx][0]] = BR[idx][1]; tried[BR[idx][0]] = 1 << BR[idx][1]; viewed[BR[idx][0]] = true; }
    }
    if (window.CURIOSEA_PREVIEW && C.single) {
      document.body.classList.add("pv-single");
      [prev, next, counter, menuBtn].forEach(function (x) { if (x) { x.hidden = true; x.style.display = "none"; } });
      progress.hidden = true;
    }
    setFlow();
    if (N > 0) { show(idx); }
    if (lms && N > 0 && resumeAsk && !CM) {
      if (resumeAsk.done) { askDialog(PL.redoTitle, PL.redoBody, [{ label: PL.redoKeep, main: true, run: pgHere }, { label: PL.redoGo, run: restartCourse }], null, IC_REDO); }
      else { askDialog(PL.resumeTitle, PL.resumeBody, [{ label: PL.resumeGo, main: true, run: pgHere }, { label: PL.resumeNew, run: restartCourse }], null, IC_REDO); }
    } else if (lms && N > 0 && resumeAsk && C.rs !== "go") {
      askDialog(PL.rsTitle, QUIZ ? PL.rsBodyQ : PL.rsBody, [{ label: PL.rsYes, run: restartCourse }, { label: PL.rsNo, main: true, focus: true, run: pgHere }], pgHere, IC_REDO);
    } else if (lms && N > 0 && resumeAsk) { pgHere(); }
  }

  function videoIxSource() {
    var C = window.COURSE;
    if (!C || !C.slides || !window.MutationObserver) { return; }
    var LX = {
      es: { controls: "Controles del vídeo", play: "Reproducir", pause: "Pausa", back: "Retroceder 10 segundos", more: "Más opciones", pts: "Puntos", yes: "sí", no: "no",  p1: "1 pausa", pn: "%1 pausas", c1: "1 capítulo", cn: "%1 capítulos", more1: "y 1 punto más justo después", moren: "y %1 puntos más justo después", pos: "Posición del vídeo", of: "de",
        chapters: "Capítulos", chapter: "Capítulo", cc: "Subtítulos", mute: "Silenciar", unmute: "Activar el sonido", full: "Pantalla completa", exitFull: "Salir de pantalla completa",
        close: "Cerrar", q: "Pregunta", i: "Dato", paused: "Vídeo en pausa", check: "Comprobar", cont: "Continuar", rewatch: "Volver a ver",
        ok: "Correcto.", ko: "No es correcto.", yours: "Tu respuesta", right: "Correcta", between: "Se explica entre %1 y %2.", choose: "Elige una respuesta.",
        seen: "Visto", now: "Ahora", q1: "1 pregunta", qn: "%1 preguntas", done: "acertada", viewed: "visto", rate: "Velocidad", list: "Puntos de este vídeo", start: "Inicio", at: "en" },
      en: { controls: "Video controls", play: "Play", pause: "Pause", back: "Rewind 10 seconds", more: "More options", pts: "Points", yes: "on", no: "off",  p1: "1 pause", pn: "%1 pauses", c1: "1 chapter", cn: "%1 chapters", more1: "and 1 more point right after", moren: "and %1 more points right after", pos: "Video position", of: "of",
        chapters: "Chapters", chapter: "Chapter", cc: "Captions", mute: "Mute", unmute: "Unmute", full: "Full screen", exitFull: "Exit full screen",
        close: "Close", q: "Question", i: "Fact", paused: "Video paused", check: "Check", cont: "Continue", rewatch: "Watch again",
        ok: "Correct.", ko: "That\u2019s not correct.", yours: "Your answer", right: "Correct", between: "This is explained between %1 and %2.", choose: "Choose an answer.",
        seen: "Watched", now: "Now", q1: "1 question", qn: "%1 questions", done: "answered correctly", viewed: "seen", rate: "Speed", list: "Points in this video", start: "Start", at: "at" },
      pt: { controls: "Controles do vídeo", play: "Reproduzir", pause: "Pausar", back: "Voltar 10 segundos", more: "Mais opções", pts: "Pontos", yes: "sim", no: "não",  p1: "1 pausa", pn: "%1 pausas", c1: "1 capítulo", cn: "%1 capítulos", more1: "e mais 1 ponto logo depois", moren: "e mais %1 pontos logo depois", pos: "Posição do vídeo", of: "de",
        chapters: "Capítulos", chapter: "Capítulo", cc: "Legendas", mute: "Silenciar", unmute: "Ativar o som", full: "Tela cheia", exitFull: "Sair da tela cheia",
        close: "Fechar", q: "Pergunta", i: "Info", paused: "Vídeo pausado", check: "Verificar", cont: "Continuar", rewatch: "Ver de novo",
        ok: "Correto.", ko: "Não está correto.", yours: "Sua resposta", right: "Correta", between: "Isso é explicado entre %1 e %2.", choose: "Escolha uma resposta.",
        seen: "Visto", now: "Agora", q1: "1 pergunta", qn: "%1 perguntas", done: "acertada", viewed: "vista", rate: "Velocidade", list: "Pontos deste vídeo", start: "Início", at: "em" },
      fr: { controls: "Commandes de la vidéo", play: "Lire", pause: "Pause", back: "Reculer de 10 secondes", more: "Plus d\u2019options", pts: "Points", yes: "oui", no: "non",  p1: "1 pause", pn: "%1 pauses", c1: "1 chapitre", cn: "%1 chapitres", more1: "et 1 autre point juste après", moren: "et %1 autres points juste après", pos: "Position dans la vidéo", of: "sur",
        chapters: "Chapitres", chapter: "Chapitre", cc: "Sous-titres", mute: "Couper le son", unmute: "Activer le son", full: "Plein écran", exitFull: "Quitter le plein écran",
        close: "Fermer", q: "Question", i: "Info", paused: "Vidéo en pause", check: "Vérifier", cont: "Continuer", rewatch: "Revoir",
        ok: "Correct.", ko: "Ce n’est pas correct.", yours: "Votre réponse", right: "Correcte", between: "C’est expliqué entre %1 et %2.", choose: "Choisissez une réponse.",
        seen: "Vu", now: "En cours", q1: "1 question", qn: "%1 questions", done: "réussie", viewed: "vue", rate: "Vitesse", list: "Points de cette vidéo", start: "Début", at: "à" }
    };
    var lg = String(document.documentElement.lang || "es").slice(0, 2), T = LX[lg] || LX.es, FR = lg === "fr";
    var COL = FR ? " :" : ":";
    var list = [];
    C.slides.forEach(function (s) {
      (s.media || []).forEach(add);
      (s.cells || []).forEach(function (c) { if (c && c.m) { add(c.m); } });
    });
    function add(m) { if (m && m.t === "v" && m.vx && m.vx.length) { list.push(m); } }
    if (!list.length) { return; }
    var state = {}, uid = 0;
    var SVGNS = "http://www.w3.org/2000/svg";
    var IC = {
      play: ["M7 4.5v15l12-7.5z"], pause: ["M7 5h3.5v14H7z", "M13.5 5H17v14h-3.5z"], back: ["M4 12a8 8 0 1 0 2.3-5.7", "M4 4v5h5"],
      list: ["M9 6h11", "M9 12h11", "M9 18h11", "M4 6h.01", "M4 12h.01", "M4 18h.01"], cc: ["M3 6h18v12H3z", "M10 10.5a2 2 0 1 0 0 3", "M16 10.5a2 2 0 1 0 0 3"],
      vol: ["M4 9.5h3.5L12 6v12l-4.5-3.5H4z", "M15.5 9a4 4 0 0 1 0 6"], mute: ["M4 9.5h3.5L12 6v12l-4.5-3.5H4z", "M16 10l4 4", "M20 10l-4 4"],
      full: ["M4 9V4h5", "M20 9V4h-5", "M4 15v5h5", "M20 15v5h-5"], exit: ["M9 4v5H4", "M15 4v5h5", "M9 20v-5H4", "M15 20v-5h5"],
      x: ["M6 6l12 12", "M18 6L6 18"], dots: ["M3.5 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0", "M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0", "M16.5 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0"], arrow: ["M5 12h14", "M13 6l6 6-6 6"], check: ["M5 12.5l4.5 4.5L19 7.5"], retry: ["M4 12a8 8 0 1 0 2.3-5.7", "M4 4v5h5"]
    };
    function svg(n, fill) {
      var s = document.createElementNS(SVGNS, "svg");
      s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "20"); s.setAttribute("height", "20"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
      s.setAttribute("class", "vx-ico");
      IC[n].forEach(function (d) {
        var p = document.createElementNS(SVGNS, "path"); p.setAttribute("d", d);
        if (fill) { p.setAttribute("fill", "currentColor"); } else { p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "2"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); }
        s.appendChild(p);
      });
      return s;
    }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
    function btn(cls, label, icon, fill) { var b = el("button", "vx-b " + (cls || "")); b.type = "button"; b.setAttribute("aria-label", label); if (icon) { b.appendChild(svg(icon, fill)); } return b; }
    function fmt(t) { t = Math.max(0, Math.floor(t || 0)); var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s; }
    function sub(s, a, b) { return s.replace("%1", a).replace("%2", b == null ? "" : b); }
    function glyph(k) { return el("span", "vx-g" + (k === "i" ? " i" : ""), k === "i" ? "i" : "?"); }
    function find(v) {
      var so = v.querySelector("source"), src = so ? so.getAttribute("src") : null;
      if (!src) { return null; }
      return v.vxm && list.indexOf(v.vxm) >= 0 ? v.vxm : null;
    }
    function setup(v) {
      if (v.vxOn || !v.parentNode || !v.parentNode.classList || !v.parentNode.classList.contains("mv")) { return; }
      var m = find(v);
      if (!m) { return; }
      v.vxOn = true;
      var box = v.parentNode, pts = m.vx.slice().sort(function (a, b) { return a.t - b.t; });
      var stops = pts.filter(function (p) { return p.k !== "c"; }), chs = pts.filter(function (p) { return p.k === "c"; });
      var key = String(list.indexOf(m)), st = state[key] || (state[key] = { ok: {}, seen: {}, max: 0, pl: {}, past: {} });
      var lastT = -1, open = null, chOpen = null, dur = 0, n = ++uid, pass = {};
      chs.forEach(function (c, i) { if (!c.ti) { c.ti = c.t < 0.5 ? T.start : T.chapter + " " + (i + 1); } });
      var vfrom = +v.getAttribute("data-vfrom") || 0;
      if (vfrom > 0) { stops.forEach(function (p) { if (p.t <= vfrom) { st.past[p.id] = 1; } }); chs.forEach(function (c, i) { var e = i + 1 < chs.length ? chs[i + 1].t : 1e9; st.pl[i] = Math.max(st.pl[i] || 0, Math.min(vfrom, e) - c.t); }); if (vfrom > st.max) { st.max = vfrom; } }
      v.controls = false; v.removeAttribute("controls");
      box.classList.add("vx");
      function lift() { var tt = v.textTracks && v.textTracks[0]; if (!tt || !tt.cues) { return; } for (var i = 0; i < tt.cues.length; i++) { if (tt.cues[i].line === "auto") { try { tt.cues[i].line = -3; } catch (e) {  } } } }
      var trEl = v.querySelector("track");
      if (trEl) { trEl.addEventListener("load", lift); }
      v.addEventListener("loadedmetadata", function () { dur = isFinite(v.duration) ? v.duration : 0; lift(); paint(); });
      var bar = el("div", "vx-bar"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", T.controls);
      var bPlay = btn("vx-play", T.play, "play", true), bBack = btn("vx-back", T.back, "back");
      var time = el("span", "vx-time"), tCur = el("span", "vx-tc", "0:00"), tDur = el("span", "vx-td", " / 0:00"); time.appendChild(tCur); time.appendChild(tDur); time.setAttribute("aria-hidden", "true");
      var trk = el("div", "vx-trk"), rail = el("div", "vx-rail"), played = el("div", "vx-played"), head = el("div", "vx-head");
      var sl = el("div", "vx-sl"); sl.tabIndex = 0; sl.setAttribute("role", "slider"); sl.setAttribute("aria-label", T.pos); sl.setAttribute("aria-valuemin", "0");
      rail.appendChild(played); trk.appendChild(rail); trk.appendChild(sl); trk.appendChild(head);
      var cuts = [];
      chs.forEach(function (c) { if (c.t > 0) { var x = el("span", "vx-cut"); x.setAttribute("aria-hidden", "true"); rail.appendChild(x); cuts.push({ c: c, n: x }); } });
      var marks = stops.map(function (p) {
        var b = el("button", "vx-mk" + (p.k === "i" ? " i" : "")), o = { p: p, b: b }; b.type = "button";
        b.appendChild(glyph(p.k));
        b.addEventListener("click", function () {
          if (o.more && o.more.x === o && o.more.n) { openPop(b, T.pts, o.more.list.map(function (x) { return { label: fmt(x.p.t) + " \u00b7 " + (x.p.k === "q" ? T.q + COL + " " + x.p.q : T.i + COL + " " + x.p.ti), on: function () { jump(x.p.t); openCard(x.p); } }; })); return; }
          jump(p.t); openCard(p);
        });
        trk.appendChild(b);
        return o;
      });
      bar.appendChild(bPlay); bar.appendChild(bBack); bar.appendChild(time); bar.appendChild(trk);
      var bChap = null;
      if (chs.length) {
        bChap = el("button", "vx-b vx-chap"); bChap.type = "button"; bChap.setAttribute("aria-haspopup", "dialog"); bChap.setAttribute("aria-expanded", "false");
        bChap.appendChild(svg("list")); bChap.appendChild(el("span", "vx-chl", ""));
        bChap.addEventListener("click", function () { if (chOpen) { closeChapters(true); } else { openChapters(); } });
        bar.appendChild(bChap);
      }
      var bCC = null;
      if (trEl) {
        bCC = btn("vx-cc", T.cc, "cc"); bCC.setAttribute("aria-pressed", "true");
        bCC.addEventListener("click", function () { var tt = v.textTracks[0]; if (!tt) { return; } var on = tt.mode !== "showing"; tt.mode = on ? "showing" : "hidden"; bCC.setAttribute("aria-pressed", String(on)); });
        bar.appendChild(bCC);
      }
      var RATES = [0.75, 1, 1.25, 1.5, 2], bRate = el("button", "vx-b vx-rate"); bRate.type = "button";
      function rl(r) { return String(r).replace(".", lg === "en" ? "." : ",") + "\u00d7"; }
      function paintRate() { bRate.textContent = rl(v.playbackRate || 1); bRate.setAttribute("aria-label", T.rate + COL + " " + rl(v.playbackRate || 1)); }
      bRate.addEventListener("click", function () { var i = RATES.indexOf(v.playbackRate); v.playbackRate = RATES[(i + 1) % RATES.length] || 1; paintRate(); say(bRate.getAttribute("aria-label")); });
      v.addEventListener("ratechange", paintRate);
      bar.appendChild(bRate); paintRate();
      var bMute = btn("vx-mute", T.mute, "vol");
      bMute.addEventListener("click", function () { v.muted = !v.muted; paintMute(); });
      bar.appendChild(bMute);
      var bFull = null;
      if (box.requestFullscreen) {
        bFull = btn("vx-full-b", T.full, "full");
        bFull.addEventListener("click", function () { if (document.fullscreenElement === box) { document.exitFullscreen(); } else { box.requestFullscreen().catch(function () {}); } });
        bar.appendChild(bFull);
      }
      var bMore = btn("vx-more", T.more, "dots", true); bMore.setAttribute("aria-haspopup", "dialog"); bMore.setAttribute("aria-expanded", "false");
      bMore.addEventListener("click", function () {
        if (pl && pl.a === bMore) { closePop(true); return; }
        var hid = function (b) { return b && getComputedStyle(b).display === "none"; };
        var it = [bBack, bChap, bRate, bCC, bMute, bFull].filter(hid).map(function (b) {
          var keep = b === bRate || b === bCC || b === bMute;
          return { b: b, keep: keep, label: function () { var pr = b.getAttribute("aria-pressed"); return b.getAttribute("aria-label") + (pr ? COL + " " + (pr === "true" ? T.yes : T.no) : ""); }, on: function () { b.click(); } };
        });
        openPop(bMore, T.more, it);
      });
      bar.appendChild(bMore);
      var live = el("div", "vx-live"); live.setAttribute("role", "status");
      box.appendChild(bar); box.appendChild(live);
      var lst = el("div", "vx-list"), lh = el("p", "vx-lh", T.list), ul = el("ul");
      lst.appendChild(lh); lst.appendChild(ul);
      pts.forEach(function (p) {
        var li = el("li"), b = el("button", "vx-li"); b.type = "button";
        var what = p.k === "q" ? T.q + COL + " " + p.q : p.k === "i" ? T.i + COL + " " + p.ti : T.chapter + " " + (chs.indexOf(p) + 1) + COL + " " + p.ti;
        b.textContent = fmt(p.t) + " · " + what;
        b.addEventListener("click", function () { jump(p.t); if (p.k !== "c") { openCard(p); } else { bPlay.focus(); } });
        li.appendChild(b); ul.appendChild(li);
      });
      if (box.nextSibling) { box.parentNode.insertBefore(lst, box.nextSibling); } else { box.parentNode.appendChild(lst); }
      var sumT = [stops.length ? (stops.length === 1 ? T.p1 : sub(T.pn, stops.length)) : "", chs.length ? (chs.length === 1 ? T.c1 : sub(T.cn, chs.length)) : ""].filter(Boolean).join(" \u00b7 ");
      if (sumT) { var sumEl = el("p", "vx-sum", sumT); box.parentNode.insertBefore(sumEl, lst); }
      if (window.ResizeObserver) { new ResizeObserver(function () { paint(); }).observe(rail); }
      function paintMute() { bMute.setAttribute("aria-label", v.muted ? T.unmute : T.mute); bMute.replaceChild(svg(v.muted ? "mute" : "vol"), bMute.firstChild); }
      function curChap(t) { var c = -1; chs.forEach(function (x, i) { if (x.t <= t + 0.05) { c = i; } }); return c; }
      function paint() {
        var t = v.currentTime || 0, d = dur || 0, f = d ? Math.min(1, t / d) : 0;
        if (t > st.max) { st.max = t; }
        played.style.width = (f * 100) + "%"; head.style.left = (f * 100) + "%";
        tCur.textContent = fmt(t); tDur.textContent = " / " + fmt(d);
        sl.setAttribute("aria-valuemax", String(Math.round(d))); sl.setAttribute("aria-valuenow", String(Math.round(t)));
        sl.setAttribute("aria-valuetext", fmt(t) + " " + T.of + " " + fmt(d));
        var pl = !v.paused && !v.ended;
        bPlay.setAttribute("aria-label", pl ? T.pause : T.play); bPlay.replaceChild(svg(pl ? "pause" : "play", true), bPlay.firstChild);
        marks.forEach(function (x) {
          var p = x.p, good = p.k === "q" ? !!(st.ok[p.id] || st.past[p.id]) : !!(st.seen[p.id] || st.past[p.id]);
          x.b.style.left = (d ? Math.min(100, p.t / d * 100) : 0) + "%";
          x.b.classList.toggle("now", !!(open && open.p === p));
          x.b.classList.toggle("ok", good);
          x.b.setAttribute("aria-label", (p.k === "q" ? T.q : T.i) + " " + T.at + " " + fmt(p.t) + COL + " " + (p.k === "q" ? p.q : p.ti) + (good ? " (" + (p.k === "q" && st.ok[p.id] ? T.done : T.viewed) + ")" : ""));
        });
        var tw = rail.getBoundingClientRect().width, lastX = -1e9, lead = null;
        marks.forEach(function (x) {
          var px = d ? x.p.t / d * tw : 0;
          if (tw && px - lastX < 44 && lead) { x.b.hidden = true; lead.n++; lead.list.push(x); x.more = null; } else { x.b.hidden = false; lead = { x: x, n: 0, list: [x] }; lastX = px; x.more = lead; }
        });
        marks.forEach(function (x) { if (!x.b.hidden && x.more && x.more.x === x && x.more.n) { x.b.setAttribute("aria-label", x.b.getAttribute("aria-label") + ", " + (x.more.n === 1 ? T.more1 : sub(T.moren, x.more.n))); x.b.setAttribute("data-more", "+" + x.more.n); x.b.setAttribute("aria-haspopup", "dialog"); } else { x.b.removeAttribute("data-more"); x.b.removeAttribute("aria-haspopup"); } });
        cuts.forEach(function (x) { x.n.style.left = (d ? x.c.t / d * 100 : 0) + "%"; });
        if (bChap) {
          var ci = curChap(t), lab = ci >= 0 ? (ci + 1) + " · " + chs[ci].ti : T.chapters;
          bChap.lastChild.textContent = lab; bChap.setAttribute("aria-label", ci >= 0 ? T.chapters + COL + " " + lab : T.chapters);
        }
      }
      function say(m) { live.textContent = ""; setTimeout(function () { live.textContent = m; }, 40); }
      function jump(t) { lastT = t; pass = {}; try { v.currentTime = t; } catch (e) {  } paint(); }
      v.addEventListener("timeupdate", function () {
        var c = v.currentTime;
        if (open) { return; }
        if (!v.paused && !v.seeking && c >= lastT && c - lastT < 1.6) {
          var ci0 = curChap(Math.max(0, lastT)); if (ci0 >= 0 && c > lastT && lastT >= 0) { st.pl[ci0] = (st.pl[ci0] || 0) + (c - lastT); }
          for (var i = 0; i < stops.length; i++) { var p = stops[i]; if ((p.t > lastT || (Math.abs(p.t - lastT) < 0.01 && !pass[p.id])) && p.t <= c + 0.05) { if (Math.abs(p.t - lastT) >= 0.01) { pass = {}; } pass[p.id] = 1; lastT = p.t; v.pause(); try { v.currentTime = p.t; } catch (e) {  } openCard(p); return; } }
        }
        if (Math.abs(c - lastT) >= 0.01) { pass = {}; } lastT = c; paint();
      });
      v.addEventListener("seeked", function () { if (!open && Math.abs(v.currentTime - lastT) > 0.3) { lastT = v.currentTime; pass = {}; } paint(); });
      v.addEventListener("play", paint); v.addEventListener("pause", paint); v.addEventListener("ended", paint); v.addEventListener("volumechange", paintMute);
      v.addEventListener("click", function () { if (open) { return; } if (v.paused) { v.play().catch(function () {}); } else { v.pause(); } });
      bPlay.addEventListener("click", function () { if (v.paused || v.ended) { v.play().catch(function () {}); } else { v.pause(); } });
      bBack.addEventListener("click", function () { jump(Math.max(0, (v.currentTime || 0) - 10)); });
      function seekX(x) { var r = rail.getBoundingClientRect(); if (!dur || !r.width) { return; } jump(Math.max(0, Math.min(1, (x - r.left) / r.width)) * dur); }
      var dragging = false;
      sl.addEventListener("pointerdown", function (e) { dragging = true; try { sl.setPointerCapture(e.pointerId); } catch (x) {  } seekX(e.clientX); });
      sl.addEventListener("pointermove", function (e) { if (dragging) { seekX(e.clientX); } });
      sl.addEventListener("pointerup", function () { dragging = false; });
      sl.addEventListener("pointercancel", function () { dragging = false; });
      sl.addEventListener("keydown", function (e) {
        var t = v.currentTime || 0, k = e.key, to = null;
        if (k === " " || k === "Spacebar" || k === "k") { e.preventDefault(); e.stopPropagation(); bPlay.click(); return; }
        if (k === "ArrowRight" || k === "ArrowUp") { to = t + 5; } else if (k === "ArrowLeft" || k === "ArrowDown") { to = t - 5; }
        else if (k === "PageUp") { to = t + 30; } else if (k === "PageDown") { to = t - 30; } else if (k === "Home") { to = 0; } else if (k === "End") { to = dur; }
        if (to == null) { return; }
        e.preventDefault(); e.stopPropagation(); jump(Math.max(0, Math.min(dur || 0, to)));
      });
      bar.addEventListener("keydown", function (e) { if (/^Arrow|^Page|^Home$|^End$/.test(e.key)) { e.stopPropagation(); } });
      var prevStop = function (p) { var t = 0; pts.forEach(function (x) { if (x.t < p.t - 0.05 && x.t > t) { t = x.t; } }); return t; };
      function openCard(p) {
        if (open) { return; }
        closeChapters(false); closePop(false);
        v.pause();
        var full = window.innerWidth <= 600 && document.fullscreenElement !== box;
        var pop = !full && document.fullscreenElement !== box && (box.clientWidth < 380 || box.clientHeight < 300);
        var dim = el("div", "vx-dim"), dlg = el("div", "vx-dlg " + (p.k === "q" ? "q" : "i"));
        dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.tabIndex = -1;
        var hid = "vx" + n + "-" + p.id;
        dlg.setAttribute("aria-label", T.paused + ". " + (p.k === "q" ? T.q : T.i) + " · " + fmt(p.t));
        var kick = el("p", "vx-kick"); kick.appendChild(glyph(p.k)); kick.appendChild(el("span", null, (p.k === "q" ? T.q : T.i) + " · " + fmt(p.t)));
        dlg.appendChild(kick);
        var h = el("h3", "vx-qh", p.k === "q" ? p.q : p.ti); h.id = hid; dlg.appendChild(h);
        dlg.setAttribute("aria-describedby", hid);
        var fb = el("div", "vx-fb"); fb.setAttribute("role", "status");
        var acts = el("div", "vx-acts");
        var top = null;
        if (full) { top = el("div", "vx-top", T.paused + " · " + fmt(p.t)); top.setAttribute("aria-hidden", "true"); }
        function cont() { close(); lastT = p.t; v.play().catch(function () {}); }
        function primary(label, on, arrow) { var b = el("button", "vx-btn pri"); b.type = "button"; b.appendChild(el("span", null, label)); if (arrow) { b.appendChild(svg("arrow")); } b.addEventListener("click", on); return b; }
        if (p.k === "q") {
          var grp = el("div", "vx-ops"); grp.setAttribute("role", "radiogroup"); grp.setAttribute("aria-labelledby", hid);
          var name = "vxq" + n + "-" + p.id, rows = [];
          p.o.forEach(function (o, j) {
            var lab = el("label", "vx-op"), r = el("input"); r.type = "radio"; r.name = name; r.value = String(j);
            r.addEventListener("change", function () { rows.forEach(function (x) { x.l.classList.toggle("sel", x.r.checked); }); fb.textContent = ""; fb.className = "vx-fb"; });
            lab.appendChild(r); lab.appendChild(el("span", "vx-ot", o.x)); var tag = el("span", "vx-tag"); lab.appendChild(tag);
            grp.appendChild(lab); rows.push({ l: lab, r: r, o: o, tag: tag });
          });
          dlg.appendChild(grp);
          var bChk = primary(T.check, function () {
            var pick = rows.filter(function (x) { return x.r.checked; })[0];
            if (!pick) { fb.className = "vx-fb warn"; fb.textContent = T.choose; return; }
            rows.forEach(function (x) { x.r.disabled = true; x.l.classList.add("off"); });
            acts.textContent = "";
            fb.textContent = "";
            var strong = el("strong");
            if (pick.o.c) {
              st.ok[p.id] = true;
              pick.l.classList.add("ok"); pick.tag.appendChild(svg("check")); pick.tag.appendChild(el("span", null, T.right));
              fb.className = "vx-fb ok"; strong.appendChild(svg("check")); strong.appendChild(el("span", null, T.ok)); fb.appendChild(strong);
              if (p.ok) { fb.appendChild(el("span", "vx-fbt", p.ok)); }
              var bc = primary(T.cont, cont, true); acts.appendChild(bc); paint(); bc.focus();
            } else {
              pick.l.classList.add("ko"); pick.tag.appendChild(svg("x")); pick.tag.appendChild(el("span", null, T.yours));
              fb.className = "vx-fb ko"; strong.appendChild(svg("x")); strong.appendChild(el("span", null, T.ko)); fb.appendChild(strong);
              fb.appendChild(el("span", "vx-fbt", p.ko || sub(T.between, fmt(prevStop(p)), fmt(p.t))));
              var first = null;
              if (p.rw !== 0) {
                var bw = el("button", "vx-btn sec"); bw.type = "button"; bw.appendChild(svg("retry")); bw.appendChild(el("span", null, T.rewatch));
                bw.addEventListener("click", function () { var t0 = prevStop(p); close(); jump(t0); lastT = t0; v.play().catch(function () {}); });
                acts.appendChild(bw); first = bw;
              }
              var bc2 = primary(T.cont, cont, true); acts.appendChild(bc2); (first || bc2).focus();
            }
          }, false);
          acts.appendChild(bChk);
        } else {
          if (p.b) { var bd = el("p", "vx-body", p.b); bd.id = hid + "b"; dlg.appendChild(bd); dlg.setAttribute("aria-describedby", hid + " " + bd.id); }
          st.seen[p.id] = true;
          acts.appendChild(primary(T.cont, cont, true));
        }
        dlg.appendChild(fb); dlg.appendChild(acts);
        bar.setAttribute("inert", ""); bar.setAttribute("aria-hidden", "true");
        if (full) { box.classList.add("vx-fullv"); document.documentElement.classList.add("vx-lock"); box.appendChild(top); }
        if (pop) { box.classList.add("vx-pop"); }
        box.classList.add("vx-open");
        box.appendChild(dim); box.appendChild(dlg);
        if (!full && !pop && document.fullscreenElement !== box && dlg.scrollHeight > dlg.clientHeight + 1) { box.classList.add("vx-pop"); }
        dlg.addEventListener("keydown", function (e) {
          e.stopPropagation();
          if (e.key === "Escape") { if (p.k !== "q" || rows0().some(function (r) { return r.disabled; })) { e.preventDefault(); cont(); } return; }
          if (e.key !== "Tab") { return; }
          var f = Array.prototype.filter.call(dlg.querySelectorAll("button, input"), function (x) { return !x.disabled && (x.type !== "radio" || x.checked || !dlg.querySelector("input[name='" + x.name + "']:checked")); });
          if (!f.length) { e.preventDefault(); return; }
          var a = f[0], z = f[f.length - 1];
          if (e.shiftKey && (document.activeElement === a || document.activeElement === dlg)) { e.preventDefault(); z.focus(); }
          else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
        });
        function rows0() { return Array.prototype.slice.call(dlg.querySelectorAll("input")); }
        open = { p: p, dim: dim, dlg: dlg, top: top };
        live.textContent = "";
        dlg.focus();
        paint();
      }
      function close() {
        if (!open) { return; }
        [open.dim, open.dlg, open.top].forEach(function (x) { if (x && x.parentNode) { x.parentNode.removeChild(x); } });
        open = null;
        bar.removeAttribute("inert"); bar.removeAttribute("aria-hidden");
        box.classList.remove("vx-fullv", "vx-open", "vx-pop"); document.documentElement.classList.remove("vx-lock");
        bPlay.focus();
      }
      function openChapters() {
        if (!bChap || open) { return; }
        var t = v.currentTime || 0, ci = curChap(t);
        var pan = el("div", "vx-chm"); pan.setAttribute("role", "dialog"); pan.setAttribute("aria-label", T.chapters);
        var hd = el("div", "vx-chh"); hd.appendChild(el("p", "vx-kick", T.chapters));
        var bx = btn("vx-chx", T.close, "x"); bx.addEventListener("click", function () { closeChapters(true); }); hd.appendChild(bx);
        pan.appendChild(hd);
        var ul2 = el("ul"), items = [];
        chs.forEach(function (c, i) {
          var end = i + 1 < chs.length ? chs[i + 1].t : 1e9, nq = stops.filter(function (p) { return p.k === "q" && p.t >= c.t && p.t < end; }).length;
          var len = Math.max(0.5, (end < 1e9 ? end : (dur || c.t + 1)) - c.t), seen = (st.pl[i] || 0) >= len * 0.9 - 0.6, now = i === ci;
          var li = el("li"), b = el("button", "vx-chi" + (now ? " now" : "") + (seen && !now ? " seen" : "")); b.type = "button";
          var num = el("span", "vx-chn"); if (seen && !now) { num.appendChild(svg("check")); } else { num.textContent = String(i + 1); }
          num.setAttribute("aria-hidden", "true");
          var tx = el("span", "vx-cht"); tx.appendChild(el("b", null, c.ti));
          var sb = [now ? T.now : seen ? T.seen : ""].concat(nq ? [nq === 1 ? T.q1 : sub(T.qn, nq)] : []).filter(Boolean).join(" · ");
          if (sb) { tx.appendChild(el("small", null, sb)); }
          b.appendChild(num); b.appendChild(tx); b.appendChild(el("span", "vx-chtm", fmt(c.t)));
          if (now) { b.setAttribute("aria-current", "true"); }
          b.addEventListener("click", function () { closeChapters(true); jump(c.t); say(T.chapter + " " + (i + 1) + " \u00b7 " + c.ti); });
          li.appendChild(b); ul2.appendChild(li); items.push(b);
        });
        pan.appendChild(ul2);
        pan.addEventListener("keydown", function (e) {
          e.stopPropagation();
          var i = items.indexOf(document.activeElement);
          if (e.key === "Escape") { e.preventDefault(); closeChapters(true); }
          else if (e.key === "ArrowDown") { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); items[Math.max(0, i - 1)].focus(); }
          else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
          else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
        });
        box.appendChild(pan); chOpen = pan; bChap.setAttribute("aria-expanded", "true");
        (items[Math.max(0, ci)] || items[0]).focus();
      }
      var pl = null;
      function closePop(focus) { if (!pl) { return; } var a = pl.a; if (pl.n.parentNode) { pl.n.parentNode.removeChild(pl.n); } a.setAttribute("aria-expanded", "false"); pl = null; if (focus) { a.focus(); } }
      function openPop(a, title, items) {
        closePop(false); closeChapters(false);
        if (!items.length) { return; }
        var pan = el("div", "vx-chm vx-popl"); pan.setAttribute("role", "dialog"); pan.setAttribute("aria-label", title);
        var hd = el("div", "vx-chh"); hd.appendChild(el("p", "vx-kick", title));
        var bx = btn("vx-chx", T.close, "x"); bx.addEventListener("click", function () { closePop(true); }); hd.appendChild(bx); pan.appendChild(hd);
        var ul3 = el("ul"), bs = [];
        items.forEach(function (x) {
          var li = el("li"), b = el("button", "vx-chi"); b.type = "button";
          var lab = typeof x.label === "function" ? x.label : function () { return x.label; };
          b.textContent = lab();
          b.addEventListener("click", function () { if (x.keep) { x.on(); b.textContent = lab(); return; } closePop(false); x.on(); if (!open && document.activeElement === document.body) { a.focus(); } });
          li.appendChild(b); ul3.appendChild(li); bs.push(b);
        });
        pan.appendChild(ul3);
        pan.addEventListener("keydown", function (e) {
          e.stopPropagation();
          var i = bs.indexOf(document.activeElement);
          if (e.key === "Escape") { e.preventDefault(); closePop(true); }
          else if (e.key === "ArrowDown") { e.preventDefault(); bs[Math.min(bs.length - 1, i + 1)].focus(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); bs[Math.max(0, i - 1)].focus(); }
        });
        box.appendChild(pan); pl = { n: pan, a: a }; a.setAttribute("aria-expanded", "true");
        bs[0].focus();
      }
      box.addEventListener("focusout", function (e) { if (pl && e.relatedTarget && !pl.n.contains(e.relatedTarget) && e.relatedTarget !== pl.a) { closePop(false); } });
      function closeChapters(focus) {
        if (!chOpen) { return; }
        if (chOpen.parentNode) { chOpen.parentNode.removeChild(chOpen); }
        chOpen = null; bChap.setAttribute("aria-expanded", "false");
        if (focus) { (getComputedStyle(bChap).display === "none" ? bMore : bChap).focus(); }
      }
      box.addEventListener("focusout", function (e) { if (chOpen && e.relatedTarget && !chOpen.contains(e.relatedTarget) && e.relatedTarget !== bChap) { closeChapters(false); } });
      document.addEventListener("fullscreenchange", function () {
        if (!bFull) { return; }
        var on = document.fullscreenElement === box;
        bFull.setAttribute("aria-label", on ? T.exitFull : T.full); bFull.replaceChild(svg(on ? "exit" : "full"), bFull.firstChild);
      });
      paint(); paintMute();
      if (v.readyState >= 1) { dur = isFinite(v.duration) ? v.duration : 0; lift(); paint(); }
    }
    function scan(n) {
      if (!n || n.nodeType !== 1) { return; }
      if (n.tagName === "VIDEO") { setup(n); return; }
      if (n.querySelectorAll) { Array.prototype.forEach.call(n.querySelectorAll("video"), setup); }
    }
    new MutationObserver(function (recs) { recs.forEach(function (r) { Array.prototype.forEach.call(r.addedNodes, scan); }); if (document.documentElement.classList.contains("vx-lock") && !document.querySelector(".mv.vx.vx-fullv")) { document.documentElement.classList.remove("vx-lock"); } }).observe(document.body, { childList: true, subtree: true });
    scan(document.body);
  }
  function talkSource() {
    var LT = window.LZTALK = {}, D = document;
    var TX = {
      es: { seg: "Seguir", next: "Siguiente", nx: "Siguiente frase", pg: "Página siguiente", said: "Ver lo dicho", saidT: "Lo dicho", close: "Cerrar", you: "Tú", start: "Empezar", pause: "Pausa", cont: "Continuar", again: "Probar otra", restart: "Empezar otra vez", b: "Buena", m: "Mejorable", x: "Mala", end: "Fin", off: "Quitar el sonido", on: "Poner el sonido", hear: "Escuchar", chose: "Has elegido", need: "Llega al final de la conversación para seguir.", colon: ": ", def: "Conversación" },
      en: { seg: "Carry on", next: "Next", nx: "Next line", pg: "Next page", said: "See what was said", saidT: "What was said", close: "Close", you: "You", start: "Start", pause: "Pause", cont: "Continue", again: "Try another", restart: "Start again", b: "Good", m: "Could be better", x: "Poor", end: "The end", off: "Turn sound off", on: "Turn sound on", hear: "Listen", chose: "You chose", need: "Get to the end of the conversation to continue.", colon: ": ", def: "Conversation" },
      pt: { seg: "Continuar", next: "Próxima fala", nx: "Próxima fala", pg: "Próximo: página", said: "Ver o que foi dito", saidT: "O que foi dito", close: "Fechar", you: "Você", start: "Começar", pause: "Pausar", cont: "Continuar", again: "Tentar outra", restart: "Começar de novo", b: "Boa", m: "Pode melhorar", x: "Ruim", end: "Fim", off: "Desligar o som", on: "Ligar o som", hear: "Ouvir", chose: "Você escolheu", need: "Chegue ao final da conversa para continuar.", colon: ": ", def: "Conversa" },
      fr: { seg: "Poursuivre", next: "Suivant", nx: "Suivant\u00a0: réplique", pg: "Suivant\u00a0: page", said: "Voir ce qui a été dit", saidT: "Ce qui a été dit", close: "Fermer", you: "Vous", start: "Commencer", pause: "Pause", cont: "Reprendre", again: "Essayer une autre réponse", restart: "Recommencer", b: "Bonne", m: "À améliorer", x: "Mauvaise", end: "Fin", off: "Couper le son", on: "Activer le son", hear: "Écouter", chose: "Vous avez choisi", need: "Allez jusqu’à la fin de la conversation pour continuer.", colon: "\u00a0: ", def: "Conversation" }
    };
    LT.txt = function (l) { return Object.prototype.hasOwnProperty.call(TX, l) ? TX[l] : TX.es; };
    function el(t, c, x) { var n = D.createElement(t); if (c) { n.className = c; } if (x != null) { n.textContent = x; } return n; }
    LT.svg = function (box, d) {
      var NS = "http://www.w3.org/2000/svg", s = D.createElementNS(NS, "svg"), p = D.createElementNS(NS, "path");
      s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "20"); s.setAttribute("height", "20"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
      p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "2"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); s.appendChild(p); box.appendChild(s); return s;
    };
    LT.ICON = { on: "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", off: "M4 9v6h4l5 4V5L8 9zM3 3l18 18", pause: "M8 5v14M16 5v14", play: "M7 4.5v15l12-7.5z" };

    LT.typed = function (box, text) {
      var a = D.createTextNode(String(text || "")), b = el("span", "tkhi"), p = null; box.appendChild(a); box.appendChild(b);
      function sin() { if (p) { p.parentNode.removeChild(p); p = null; } }
      return { set: function (t) { text = String(t || ""); sin(); a.nodeValue = text; b.textContent = ""; }, show: function (n) { var ch = String(text || ""); sin(); a.nodeValue = ch.slice(0, n); b.textContent = ch.slice(n); },
        dots: function () { this.show(0); p = el("span", "tkdt"); p.setAttribute("aria-hidden", "true"); [0, 1, 2].forEach(function () { p.appendChild(el("i")); }); box.insertBefore(p, a); } };
    };

    LT.size = function (t) { var n = String(t || "").length; return n <= 70 ? [30, 2.6] : n <= 130 ? [38, 2.45] : n <= 220 ? [50, 2.3] : [62, 2.15]; };
    LT.bubble = function (stage, text, pos, o) {
      o = o || {};
      var w = el("div", "tkb" + (o.cls ? " " + o.cls : "")), NS = "http://www.w3.org/2000/svg", s = D.createElementNS(NS, "svg"), pg = D.createElementNS(NS, "path"), b = el(o.tag || "p", "tkt");
      s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); s.appendChild(pg); w.appendChild(s);
      if (o.tag === "button") { b.type = "button"; }
      if (o.who) { b.appendChild(el("span", "vh", o.who + (o.colon || ": "))); }
      var tx = LT.typed(b, text); w.appendChild(b); stage.appendChild(w);
      var B = { box: w, el: b, type: tx, pos: pos.slice(), low: o.low || null, set: function (t) { text = String(t || ""); tx.set(text); B.place(); }, place: function () {
        var W = stage.clientWidth, H = stage.clientHeight, z = LT.size(text), f = Math.max(14, Math.min(W * z[1] / 100, (15 + (W - 576) * 0.0145) * z[1] / 2.6)), bw = W * z[0] / 100, p = B.pos, n = 0; if (!W || !H) { return; }
        b.style.left = "0px"; b.style.top = "0px"; b.style.width = bw + "px"; b.style.fontSize = f + "px";
        while (b.offsetHeight > H * 0.8 && n++ < 14) { f = Math.max(14, f * 0.94); bw = Math.min(W * 0.82, bw * 1.05);
        b.style.width = bw + "px"; b.style.fontSize = f + "px"; }
        bw = b.offsetWidth; var bh = b.offsetHeight, m = Math.max(4, W * 0.01), x = Math.max(m, Math.min(W - bw - m, p[0] * W)), y = Math.max(m, Math.min(H - bh - m, p[1] * H));
        if (B.low) { var l = B.low(x, x + bw); if (l) { y = Math.max(m, Math.min(y, H - bh - l)); } }
        b.style.left = x + "px"; b.style.top = y + "px"; B.r = [x, y, bw, bh];
        if (o.np) { s.style.display = "none"; return; }
        var k = function (v, a1, z1) { return Math.max(a1, Math.min(z1, v)); }, R = function (v) { return Math.round(v * 10) / 10; }, px = p[2] * W, py = p[3] * H, g = Math.max(14, Math.min(W * 0.0333, bh * 0.55)), h2 = g * 0.42, d, ox, oy;
        if (px > x + bw || px < x) {
          var sg = px > x + bw ? 1 : -1, len = k(Math.abs(px - (sg > 0 ? x + bw : x)) - 4, g * 0.6, g); ox = sg > 0 ? x + bw - 2 : x + 2; oy = y + k(g, 0, bh / 2);
          d = "M0 " + R(-h2) + "L" + R(sg * len) + " " + R(k((py - oy) * 0.6, -g * 0.25, g * 0.75)) + "L0 " + R(h2) + "Z";
        } else {
          var ab = py > y + bh / 2; ox = x + k(px - x, g * 1.3, bw - g * 1.3); oy = ab ? y + bh - 2 : y + 2;
          d = "M" + R(-h2) + " 0L" + R(k(px - ox, -g * 0.6, g * 0.6)) + " " + R(ab ? g : -g) + "L" + R(h2) + " 0Z";
        }
        s.setAttribute("viewBox", "0 0 " + W + " " + H); pg.setAttribute("d", d); pg.setAttribute("transform", "translate(" + R(ox) + " " + R(oy) + ")"); pg.style.strokeWidth = R(W * 0.0045) + "px";
      } };
      B.place(); return B;
    };
    LT.base = function (i, solo) {
      return (solo ? [[0.09, 0.08, 0.455, 0.222], [0.61, 0.08, 0.55, 0.222], [0.35, 0.02, 0.5, 0.155]] : [[0.021, 0.074, 0.372, 0.272], [0.68, 0.074, 0.701, 0.333], [0.35, 0.019, 0.52, 0.235]])[i % 3].slice();
    };
    LT.photo = function (stage, s, cls) {
      var r = s && s.img; if (!r || !r.src) { return null; }
      var im = el("img", "tki" + (s.cut ? " cut" : r.fit === "contain" ? " con" : "") + (cls ? " " + cls : "")); im.alt = r.dec ? "" : r.alt || ""; im.draggable = false; im.decoding = "sync"; im.src = r.src;
      if (!s.cut) { im.style.objectPosition = Math.round((r.fx == null ? 0.5 : r.fx) * 100) + "% " + Math.round((r.fy == null ? 0.5 : r.fy) * 100) + "%"; }
      stage.appendChild(im); return im;
    };
    LT.place = function (n, e) { var st = n.style; st.left = e.x * 100 + "%"; st.bottom = (1 - e.y) * 100 + "%"; st.height = e.s * 100 + "%"; st.transform = "translateX(-50%)" + (e.fl ? " scaleX(-1)" : ""); };
    LT.floor = function (stage, floor, s) { var c = !s || !s.img || !!s.cut; stage.classList.toggle("cut", c || s.img.fit === "contain"); floor.hidden = !c; };

    var A = null, run = 0, VL = { es: "es-es", en: "en-us", pt: "pt-br", fr: "fr-fr" };
    function voices(l, todas) {
      var S = window.speechSynthesis, a = [], lg = function (v) { return String(v.lang || "").toLowerCase().replace("_", "-"); }; if (!S || !window.SpeechSynthesisUtterance) { return a; }
      try { a = S.getVoices() || []; } catch (e) { return []; }
      a = [].filter.call(a, function (v) { return v && v.localService === true && lg(v).split("-")[0] === l; });
      var ok = todas ? [] : a.filter(function (v) { return lg(v) === VL[l]; }); return ok.length ? ok : a;
    }
    LT.canSpeak = function (l) { return voices(l).length > 0; };
    LT.voices = function (l) { return voices(l, 1).map(function (v) { return { n: String(v.name || ""), l: String(v.lang || "") }; }); };
    function vozDe(vn, l) {
      if (!Array.isArray(vn) || String(vn[1] || "").toLowerCase().replace("_", "-").split("-")[0] !== l) { return null; }
      var vs = voices(l, 1), lg = function (v) { return String(v.lang || "").toLowerCase().replace("_", "-"); }, w = String(vn[1]).toLowerCase().replace("_", "-");
      return vs.filter(function (v) { return v.name === vn[0]; })[0] || vs.filter(function (v) { return lg(v) === w; })[0] || null;
    }
    LT.stop = function () { run++; if (A) { try { A.pause(); } catch (e) {  } A = null; } if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {  } } };
    LT.say = function (o) {
      LT.stop(); var me = run, ya = function (f, v) { if (me === run && f) { f(v); } };
      if (o.au) { try { A = new window.Audio(o.au); A.addEventListener("loadedmetadata", function () { if (isFinite(this.duration)) { ya(o.dur, this.duration * 1000); } }); A.addEventListener("ended", function () { ya(o.done); }); var pr = A.play(); if (pr && pr.catch) { pr.catch(function () {  }); } return true; } catch (e) { return false; } }
      var vs = o.v ? voices(o.l) : [], a = o.v === 2, pv = o.vn ? vozDe(o.vn, o.l) : null; if (!vs.length || !String(o.t || "").trim()) { return false; }
      try {
        var u = new window.SpeechSynthesisUtterance(String(o.t)); u.voice = pv || vs[a ? 1 % vs.length : 0]; u.lang = u.voice.lang; u.pitch = pv ? 1 : vs.length > 1 ? (a ? 1.12 : 0.9) : a ? 1.3 : 0.8;
        u.onboundary = function (e) { if (e && e.charIndex > 0) { ya(o.at, e.charIndex); } }; u.onend = function () { ya(o.done); };
        window.speechSynthesis.speak(u); return true;
      } catch (e) { return false; }
    };
    if (window.speechSynthesis) { try { window.speechSynthesis.getVoices(); } catch (e) {  } }

    LT.walk = function (q, st) {
      var c = String(st && st.c || ""), p = st && st.p != null ? st.p : 1, s = 0, i = 0, ci = 0, k = 0, log = [], at = "e", ii = -1, it;
      function cur() { var n = 0, x; while (!(x = q.sc[s].it[i]) && q.sc[s].up && n++ < 200) { var u = q.sc[s].up; s = u[0]; i = u[1]; } return x; }
      while (ci < c.length) {
        it = cur(); if (!it) { c = c.slice(0, ci); break; }
        if (!it.r) { log.push({ l: it, f: q.sc[s].f }); i++; continue; }
        var ri = Math.min(+c.charAt(ci), it.r.length - 1); log.push({ q: it, r: ri }); s = it.r[ri].to; i = 0; ci++;
      }
      while (k < p) {
        it = cur(); k++;
        if (!it) { at = "e"; ii = -1; break; }
        ii = i; if (it.r) { at = "q"; break; }
        log.push({ l: it, f: q.sc[s].f }); at = "l"; i++;
      }
      if (!c && !p) { at = "i"; }
      var s1 = s, i1 = i; if (at === "l") { if (cur()) { s = s1; i = i1; } else { at = "e"; } }
      return { s: s, f: q.sc[s].f, at: at, i: ii, log: log, n: c.length, c: c, p: k };
    };
    LT.pack = function (st) { return st.c + "." + st.p; };
    LT.unpack = function (v) { var m = typeof v === "string" ? /^([0-3]{0,60})\.(\d{1,3})$/.exec(v) : null; return m ? { c: m[1], p: m[1] ? Math.max(1, +m[2]) : +m[2] } : null; };
    function back(q, c0) { var c = c0.slice(0, -1), p = 0, w; do { p++; w = LT.walk(q, { c: c, p: p }); } while (w.at === "l" && p < 900); return { c: w.c, p: w.p }; }

    LT.ask = function (it, on, btn, dicho) {
      var c = el("div", "tkq"), h = el(on ? "h3" : "p", "tkqt", it.q), ul = el("ul", "tkql"); if (on) { h.tabIndex = -1; ul.setAttribute("aria-label", it.q); } if (dicho) { var d = el("p", "tkqd"); d.appendChild(el("b", null, dicho[0])); d.appendChild(D.createTextNode(dicho[1])); c.appendChild(d); } c.appendChild(h);
      it.r.forEach(function (r, i) { var li = el("li"); li.appendChild(on ? btn(el("button", "tkqa", r.t), function () { on(i); }) : el("div", "tkqa", r.t)); ul.appendChild(li); });
      c.appendChild(ul); return c;
    };

    LT.mount = function (host, q, o) {
      var T = LT.txt(o.lang), st = o.st ? { c: o.st.c, p: o.st.p } : { c: "", p: 0 }, auto = false, aT = 0, suena = false, mode = "w", W = null, bub = [], T0 = 0, dead = false, esc = null, nuevo = null;
      host.textContent = ""; host.className = "tk"; host.style.setProperty("--tkr", String(q.ar || 16 / 9)); mode = o.mode();
      var stage = el("div", "tks"), floor = el("div", "tkf"), pho = el("div", "tkp0"), bb = el("div", "tkbs"), ov = el("div", "tko"), col = el("div", "tkc"), ctl = el("div", "tkn"), rg = el("div", "tkrg"), next = el("button", o.cls[0] + " tknx", T.next), snd = el("button", "tksn"), hear = el("button", o.cls[1] + " tkhe", T.hear), pau = el("button", "tksn tkpa"), lo = el("button", o.cls[1] + " tklo", T.said), pan = null, els = el("div", "tkel");
      function btn(b, fn) { b.type = "button"; b.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); } }); b.addEventListener("click", fn); return b; }
      stage.appendChild(floor); stage.appendChild(pho); stage.appendChild(els); stage.appendChild(bb); stage.appendChild(ov); host.appendChild(stage); host.appendChild(col);
      function line() { for (var i = W.log.length - 1; i >= 0; i--) { if (W.log[i].l) { return W.log[i].l; } } return null; }
      function sounds(l) { return !!l && !l.r && (!!l.au || (!!l.v && LT.canSpeak(o.lang))); }
      function anySound() { return q.sc.some(function (s) { return s.it.some(sounds); }); }
      function speak(l) { return sounds(l) && LT.say({ au: l.au, t: l.t, l: o.lang, v: l.v, vn: l.vn, dur: function (ms) { if (esc) { esc.ms = ms * 0.94 / Math.max(1, l.t.length); } }, at: function (n) { if (esc && n > esc.n) { esc.n = n; esc.p.show(n); } }, done: function () { suena = false; if (esc) { acaba(); } else { espera(); } } }); }
      function escribe(p, l, voz, fin) {
        var n = l.t.length; esc = { p: p, n: 0, ms: 0, t: 0, fin: fin, l: l, voz: voz }; p.dots(); host.setAttribute("data-esc", "1");
        esc.id = setTimeout(function () {
          var e = esc, s; if (!e) { return; } s = suena = !!(voz && speak(l)); e.ms = Math.min(s ? 62 : 28, (s ? 15000 : 4000) / Math.max(1, n)); e.t = Date.now(); e.voz = false; p.show(0);
          e.id = setInterval(function () { var m = Math.floor((Date.now() - e.t) / e.ms); if (esc !== e) { clearInterval(e.id); return; } if (m > 0) { e.t += m * e.ms; e.n += m; if (e.n >= n) { acaba(); } else { p.show(e.n); } } }, 16);
        }, 900);
      }
      function corta() { if (!esc) { return null; } var e = esc; esc = null; clearInterval(e.id); clearTimeout(e.id); host.removeAttribute("data-esc"); e.p.show(1e6); return e; }
      function acaba() { var e = corta(); if (e && e.voz) { suena = speak(e.l); } if (e && e.fin) { e.fin(); } else { espera(); } }
      function name(l) { return q.pp[l.w] || ""; }
      function say(l) { var n = name(l); return (n ? n + T.colon : "") + l.t; }
      function paintSnd() {
        var a = mode === "a", m = o.mute(); snd.hidden = a || !anySound(); hear.hidden = !a || W.at !== "l" || !sounds(line());
        paintPau(); snd.textContent = ""; LT.svg(snd, m ? LT.ICON.off : LT.ICON.on); snd.setAttribute("aria-label", m ? T.on : T.off); snd.title = m ? T.on : T.off;
      }
      btn(snd, function () { var m = !o.mute(); o.mute(m); if (m) { LT.stop(); } else if (W.at === "l") { speak(line()); } paintSnd(); });
      btn(hear, function () { speak(line()); });
      function espera() {
        clearTimeout(aT); if (!auto || dead || mode === "a" || esc || pan || W.at !== "l") { return; } var l = line(), n = l ? l.t.split(/\s+/).length : 0;
        aT = setTimeout(function () { if (auto && !dead && !esc && !pan && W.at === "l") { go({ c: W.c, p: W.p + 1 }, "auto"); } }, suena ? 4000 + n * 900 : 900 + n * 230);
      }
      function pausa(v) { clearTimeout(aT); auto = !v; if (v) { LT.stop(); suena = false; if (esc) { esc.voz = false; acaba(); } } else { espera(); } paintPau(); }
      function paintPau() { paintLo(); pau.hidden = mode === "a" || next.hidden || W.p === 0; var va = auto && !pan, nm = pan ? T.seg : auto ? T.pause : T.cont; pau.textContent = ""; LT.svg(pau, va ? LT.ICON.pause : LT.ICON.play); if (!va) { pau.querySelector("path").setAttribute("fill", "currentColor"); } pau.setAttribute("aria-label", nm); pau.title = nm; }
      btn(pau, function () { if (pan) { cierraLo(true); return; } pausa(auto); });
      lo.setAttribute("aria-expanded", "false");
      function paintLo() { lo.hidden = mode === "a" || W.p === 0 || !W.log.length || (W.at !== "l" && W.at !== "q"); }
      function cierraLo(seguir) { if (!pan) { return; } var p = pan; pan = null; if (p.parentNode) { p.parentNode.removeChild(p); } lo.setAttribute("aria-expanded", "false"); paintPau(); if (seguir) { foc(lo); espera(); } }
      function abreLo() {
        clearTimeout(aT); LT.stop(); suena = false; if (esc) { esc.voz = false; var e = corta(); if (e && e.fin) { e.fin(); } }
        pan = el("div", "tkld"); pan.id = "tkld" + Math.floor(Math.random() * 1e9); pan.setAttribute("role", "dialog"); if (mode === "n") { pan.setAttribute("aria-modal", "true"); }
        var hd = el("div", "tkldt"), h = el("h3", "tkldh", T.saidT), x = el("button", "tkldc", T.close), ul = el("ul", "tkldl"); h.id = pan.id + "h"; pan.setAttribute("aria-labelledby", h.id);
        hd.appendChild(h); hd.appendChild(btn(x, function () { cierraLo(true); })); pan.appendChild(hd);
        W.log.forEach(function (g) { var li = el("li"), n = g.l ? name(g.l) : T.you; if (n) { li.appendChild(el("b", null, n + T.colon)); } li.appendChild(D.createTextNode(g.l ? g.l.t : g.q.r[g.r].t)); ul.appendChild(li); });
        ul.tabIndex = 0; ul.setAttribute("aria-label", T.saidT); pan.appendChild(ul);
        pan.addEventListener("keydown", function (e) {
          if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cierraLo(true); return; }
          if (e.key === "Tab" && mode === "n") { var a = [x, ul], i = a.indexOf(D.activeElement); e.preventDefault(); a[(i + (e.shiftKey ? a.length - 1 : 1)) % a.length].focus(); }
        });
        (mode === "w" ? stage : host).appendChild(pan); lo.setAttribute("aria-controls", pan.id); lo.setAttribute("aria-expanded", "true"); paintPau(); ul.scrollTop = ul.scrollHeight; foc(x);
      }
      btn(lo, function () { if (pan) { cierraLo(true); } else { abreLo(); } });
      var onH = function () { if (D.hidden && auto) { pausa(true); } }; D.addEventListener("visibilitychange", onH);
      btn(next, function (e) { if (Date.now() - T0 < 120) { return; } if (W.p === 0) { auto = e.detail > 0; go({ c: "", p: 1 }, "next"); return; }
        if (esc) { T0 = Date.now(); acaba(); return; } if (W.at !== "l") { return; } go({ c: W.c, p: W.p + 1 }, "next"); });
      function go(s2, how) {
        cierraLo(false); var f0 = W.f, u, mio = how !== "auto" || host.contains(D.activeElement) || !D.activeElement || D.activeElement === D.body; corta(); clearTimeout(aT); suena = false; LT.stop(); st = s2; T0 = Date.now(); render(how, f0); u = W.log[W.log.length - 1];
        st = { c: W.c, p: W.p }; o.change(st);
        if (W.at === "q") { if (mio) { foc(host.querySelector(".tkqt")); } else { o.say(q.sc[W.s].it[W.i].q); } return; }
        if (!u || !u.l) { cierra(); return; }
        o.say(say(u.l)); if (how === "auto") {  } else if (how !== "next" || !host.contains(D.activeElement)) { foc(next); } else if (mode === "n") { next.scrollIntoView({ block: "nearest" }); }
        pon(u.l, W.at === "e" ? function () { cierra(mio); } : null);
      }
      function pon(l, fin) { var voz = mode !== "a" && !o.mute(); if (nuevo && !o.calm() && mode !== "a") { escribe(nuevo, l, voz, fin); return; } if (voz) { suena = speak(l); } if (fin) { fin(); } else { espera(); } }
      function pintaFin() { var c = fin(q.sc[W.s]); next.hidden = pau.hidden = true; if (mode === "w") { ov.appendChild(c); bub.forEach(function (b) { b.place(); }); } else { col.insertBefore(c, ctl); } paintSnd(); }
      function cierra(mio) { var h = D.activeElement; pintaFin(); T0 = Date.now(); if (mio !== false || !h || h === D.body || h === next || h === pau) { foc(host.querySelector(".tket")); } else { o.say(host.querySelector(".tket").textContent); } o.end(); }
      function foc(n) { if (n) { try { n.focus({ preventScroll: mode === "w" }); } catch (e) { n.focus(); } if (mode !== "w" && n.scrollIntoView) { n.scrollIntoView({ block: "nearest" }); } } }
      function pick(i) { if (W.at !== "q" || Date.now() - T0 < 350) { return; } go({ c: W.c + i, p: 1 }, "jump"); }
      function fin(s) {
        var c = el("div", "tke"), p = el("p", "tket"); p.tabIndex = -1; p.appendChild(el("b", null, (s.v ? T[s.v] : T.end) + ".")); if (s.y) { p.appendChild(D.createTextNode(" " + s.y)); }
        c.appendChild(p); c.appendChild(btn(el("button", o.cls[0], W.n ? T.again : T.restart), function () { if (Date.now() - T0 < 350) { return; } go(W.n ? back(q, W.c) : { c: "", p: 1 }, "jump"); })); return c;
      }
      function ahora() { var x = W.log[W.log.length - 1]; return x && x.l && W.at !== "q" ? [x.l] : []; }
      function prev() { var x = W.log[W.log.length - 1]; return x && x.l && mode !== "a" ? [name(x.l) ? name(x.l) + T.colon : "", x.l.t] : null; }
      function low(a, b) { var e = ov.querySelector(".tke"); if (e) { return e.offsetHeight + 8; } return (!snd.hidden && a < 66) || (!next.hidden && b > stage.clientWidth - next.offsetWidth - (pau.hidden ? 22 : 80) - (lo.hidden ? 0 : lo.offsetWidth + 10)) ? 66 : 0; }
      function pintaFoto(f0, calm) {
        var old = pho.lastChild, s = q.ph[W.f]; if (f0 === W.f) { return; }
        if (calm || f0 == null) { old = null; pho.textContent = ""; } else { while (pho.firstChild !== old) { pho.removeChild(pho.firstChild); } if (old) { old.alt = ""; old.setAttribute("aria-hidden", "true"); } }
        LT.photo(pho, s, old ? "tkfa" : ""); if (old) { setTimeout(function () { if (old.parentNode === pho) { pho.removeChild(old); } }, 420); }
        LT.floor(stage, floor, s);
      }
      function conLo(k) { var h = k.querySelector(".tkqt"), d = el("div", "tkqh"); if (mode === "a") { return k; } k.insertBefore(d, h); d.appendChild(h); d.appendChild(lo); paintLo(); return k; }
      var quien = null;
      function pintaEls(calm) {
        var ph = q.ph[W.f] || {}, es = ph.el || [], bo = ph.bo == null ? es.length : ph.bo, ca = [], ya = quien || {}; els.textContent = ""; quien = {};
        for (var i = W.log.length - 1; i >= 0; i--) { if (W.log[i].l && W.log[i].f === W.f) { ca = W.log[i].l.ca || []; break; } }
        es.forEach(function (e, k) { var r = e.im[ca[k] || 0] || e.im[0], id = e.w != null ? "w" + e.w : e.im.map(function (x) { return x.src; }).join("|"), im = el("img", "tkeo" + (!calm && !ya[id] ? " tkin" : "")); quien[id] = 1; im.alt = r.dec ? "" : r.alt || ""; im.draggable = false; im.decoding = "sync"; im.src = r.src; LT.place(im, e); im.style.zIndex = String(2 + k + (k >= bo ? 1 : 0)); els.appendChild(im); });
        bb.style.zIndex = es.length ? String(2 + bo) : "";
      }
      function render(how, f0) {
        cierraLo(false); W = LT.walk(q, st); var s = q.sc[W.s], calm = o.calm() || mode === "a", ls, lst;
        host.setAttribute("data-m", mode); host.setAttribute("data-at", W.at); pintaFoto(f0, calm); pintaEls(calm);
        ov.textContent = ""; col.textContent = ""; bb.textContent = ""; bub = []; nuevo = null; ls = ahora(); lst = ls[ls.length - 1]; var ul = W.log[W.log.length - 1], viva = !!how && !!ul && !!ul.l && W.at !== "q"; next.hidden = !(W.at === "l" || W.p === 0 || (W.at === "e" && viva)); next.textContent = W.p === 0 ? T.start : T.next; if (W.p === 0) { next.removeAttribute("aria-label"); } else { next.setAttribute("aria-label", T.nx); }
        if (mode === "w") {
          if (snd.parentNode !== stage) { [snd, hear].forEach(function (b) { stage.appendChild(b); }); rg.appendChild(lo); rg.appendChild(pau); rg.appendChild(next); stage.appendChild(rg); } else if (lo.parentNode !== rg) { rg.insertBefore(lo, pau); }
          ov.className = "tko" + (W.at === "q" ? " q" : ""); if (W.at === "q") { ov.appendChild(conLo(LT.ask(s.it[W.i], pick, btn, prev()))); } paintSnd();
          ls.forEach(function (l) { bub.push(LT.bubble(bb, l.t, l.p, { who: name(l), colon: T.colon, low: low, np: l.np === 1, cls: !calm && l === lst && viva ? "tkgr" : "" })); if (l === lst && viva) { nuevo = bub[bub.length - 1].type; } });
        } else {
          (mode === "a" ? W.log : W.at === "q" ? [] : ls.map(function (l) { return { l: l }; })).forEach(function (x) {
            var l = x.l, p = el("p", mode === "a" ? (l ? "tkl" : "tkch") : "tkm" + (l.w % 2 ? " r" : "") + (!calm && l === lst && viva ? " tkgr" : "")), n = l ? name(l) : T.chose, w2;
            if (n) { p.appendChild(el("b", null, n + (mode === "a" ? T.colon : ""))); if (mode !== "a") { p.appendChild(el("span", "vh", T.colon)); } } w2 = LT.typed(p, l ? l.t : x.q.r[x.r].t); if (l && l === lst && viva) { nuevo = w2; } col.appendChild(p);
          });
          if (W.at === "q") { col.appendChild(conLo(LT.ask(s.it[W.i], pick, btn, prev()))); }
          paintSnd(); [snd, hear, lo, pau, next].forEach(function (b) { if (b !== lo || W.at !== "q") { ctl.appendChild(b); } }); col.appendChild(ctl);
        }
      }
      if (mode === "a" && !st.p) { st.p = 1; } render(null, null); st = { c: W.c, p: W.p }; if (W.at === "e") { pintaFin(); o.end(); }
      var onV = function () { if (!dead) { paintSnd(); } }, SS = window.speechSynthesis; if (SS && SS.addEventListener) { SS.addEventListener("voiceschanged", onV); }
      return {
        st: function () { return st; }, where: function () { return W; }, focus: function () { foc(!next.hidden ? next : host.querySelector(W.at === "q" ? ".tkqt" : ".tket")); },
        refit: function () {
          if (dead) { return; } var m = o.mode();
          if (m !== mode) { var f = host.contains(D.activeElement); var fe = corta(); clearTimeout(aT); auto = suena = false; mode = m; LT.stop(); if (m === "a" && !st.p) { st = { c: "", p: 1 }; } else { st = { c: W.c, p: W.p }; } render(null, W.f); if (W.at === "e") { pintaFin(); if (fe) { o.end(); } } if (f) { this.focus(); } return; }
          bub.forEach(function (b) { b.place(); });
        },
        stop: function () { dead = true; cierraLo(false); corta(); clearTimeout(aT); D.removeEventListener("visibilitychange", onH); LT.stop(); if (SS && SS.removeEventListener) { SS.removeEventListener("voiceschanged", onV); } }
      };
    };
  }
  var TALK_CSS = [
    ".tk{position:relative;container-type:inline-size;color:#191919;text-align:left;font-size:16px;line-height:1.4}",
    ".tk [hidden],.tks [hidden]{display:none!important}",
    ".tks{position:relative;overflow:hidden;width:100%;aspect-ratio:var(--tkr,1.7778);background:#fff;color:#191919;container-type:inline-size}",
    ".tks.cut{background:#DDE5D6}",
    ".tkf{position:absolute;left:0;right:0;bottom:0;height:19.14%;background:#C6D0BC}",
    ".tkp0,.tkbs{position:absolute;inset:0}",
    ".tkbs{pointer-events:none}",
    ".tki{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;user-select:none}",
    ".tki.con{object-fit:contain}",
    ".tki.cut{inset:auto 2% 0;width:96%;height:85.2%;object-fit:contain;object-position:50% 100%}",
    ".tkb{position:absolute;inset:0;filter:drop-shadow(0 5px 9px rgba(25,25,25,.22));pointer-events:none}",
    ".tkb svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}",
    ".tkb path{fill:#fff;stroke:#fff;stroke-linejoin:round}",
    ".tkhi{color:transparent}",
    ".tkdt{position:absolute;display:inline-flex;gap:.4em;align-items:center;height:1.35em}",
    ".tkdt i{width:.5em;height:.5em;border-radius:99px;background:#191919;animation:tkdt .9s infinite}",
    ".tkdt i:nth-child(2){animation-delay:.15s}",
    ".tkdt i:nth-child(3){animation-delay:.3s}",
    "@keyframes tkdt{0%,60%,100%{opacity:.25}30%{opacity:1}}",
    ".tkt{position:absolute;box-sizing:border-box;margin:0;border:0;background:#fff;color:#191919;border-radius:14px;padding:.62em .86em;font-family:inherit;font-weight:600;line-height:1.35;text-align:left;overflow-wrap:break-word;pointer-events:auto}",
    "@keyframes tkfa{from{opacity:0}}",
    ".tkgr{animation:tkfa .2s ease}",
    ".tkfa{animation:tkfa .4s ease}",
    ".tkin{animation:tkfa .4s ease}",
    "@media (prefers-reduced-motion:reduce){.tkgr,.tkfa,.tkin,.tkdt i{animation:none}}",
    ".tko{position:absolute;inset:0;pointer-events:none}",
    ".tkel{position:absolute;inset:0;pointer-events:none}",
    ".tkeo{position:absolute;display:block;width:auto;max-width:none;user-select:none}",
    ".tks>.tko{z-index:40}.tks>:is(.tkrg,.tksn,.tkhe){z-index:41}.tks>.tkld{z-index:42}",
    ".tko>*{pointer-events:auto}",
    ".tko.q{background:rgba(25,25,25,.45);display:flex;align-items:center;justify-content:center;pointer-events:auto}",
    ".tkq{box-sizing:border-box;background:#fff;color:#191919;border-radius:16px;display:flex;flex-direction:column;gap:10px}",
    ".tko .tkq{width:min(69.4%,720px);max-height:94%;overflow:auto;padding:clamp(14px,3.1cqw,28px)}",
    ".tkqt{margin:0;font-size:clamp(17px,2.7cqw,25px);line-height:1.25;font-weight:700;overflow-wrap:break-word}",
    ".tkqd{margin:0;color:#505650;font-size:clamp(15px,1.9cqw,19px);line-height:1.4;overflow-wrap:break-word}",
    ".tkqt:focus,.tket:focus{outline:none}",
    ".tkql{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}",
    ".tkqa{box-sizing:border-box;width:100%;min-height:44px;border:1px solid #747974;border-radius:10px;background:#fff;color:#191919;padding:8px 14px;text-align:left;font:inherit;font-weight:600;font-size:clamp(15px,2cqw,19px);line-height:1.3;overflow-wrap:break-word}",
    "button.tkqa{cursor:pointer}",
    "button.tkqa:hover{background:#F1F2F0;border-color:#191919}",
    ".tkqa:focus-visible,.tksn:focus-visible{outline:3px solid #191919;outline-offset:2px}",
    ".tke{display:flex;align-items:center;gap:16px}",
    ".tko .tke{position:absolute;left:0;right:0;bottom:0;background:#fff;color:#191919;padding:14px 18px}",
    ".tket{flex:1;min-width:0;margin:0;font-size:clamp(16px,1.9cqw,20px);line-height:1.4;overflow-wrap:break-word}",
    ".tk :is(.tknx,.tke button,.tkhe){min-height:44px;flex:none}",
    ".tkrg{position:absolute;right:14px;bottom:14px;display:flex;gap:10px;align-items:center}",
    ".tksn.tkpa{border-radius:99px}",
    ".tksn{box-sizing:border-box;width:44px;height:44px;flex:none;padding:0;border-radius:12px;border:1px solid #747974;background:#fff;color:#191919;display:flex;align-items:center;justify-content:center;cursor:pointer}",
    ".tks>.tksn{position:absolute;left:14px;bottom:14px}",
    ".tk[data-m=w] .tkc{display:none}",
    ".tk[data-m=n] .tkc{display:flex;flex-direction:column;gap:12px;padding:16px;min-height:220px}",
    ".tkm{align-self:flex-start;max-width:84%;box-sizing:border-box;margin:0;background:#fff;color:#191919;border:1px solid #C9CCC8;border-radius:4px 16px 16px 16px;padding:10px 14px;font-size:17px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}",
    ".tkm.r{align-self:flex-end;border-radius:16px 4px 16px 16px}",
    ".tkm b{display:block;font-size:14px;color:#505650}",
    ".tk[data-m=n] :is(.tkq,.tke){background:none;padding:0}",
    ".tk[data-m=n] .tke{flex-direction:column;align-items:stretch}",
    ".tk[data-m=n] .tkqt{font-size:20px}",
    ".tk[data-m=n] :is(.tkqa,.tket){font-size:17px}",
    ".tkn{display:flex;gap:10px;align-items:center;margin-top:auto;flex-wrap:wrap}",
    ".tkn .tklo{flex:1 1 auto}",
    ".tkld{position:absolute;top:3%;right:2%;bottom:17%;width:min(400px,46%);z-index:4;box-sizing:border-box;background:#fff;color:#191919;border-radius:16px;box-shadow:0 12px 32px -12px rgba(25,25,25,.45);padding:18px 20px;display:flex;flex-direction:column;gap:10px;text-align:left}",
    ".tkldt{display:flex;justify-content:space-between;align-items:center;gap:12px}",
    ".tkldh{margin:0;font-size:20px;line-height:1.2;font-weight:700}",
    ".tkldc{border:0;background:transparent;color:inherit;min-height:44px;padding:0 4px;font:inherit;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}",
    ".tkldl{list-style:none;margin:0;padding:0 2px 0 0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;min-height:0;flex:1}",
    ".tkldl li{margin:0;font-size:17px;line-height:1.4}",
    ".tkldl:focus-visible,.tkldc:focus-visible{outline:3px solid #191919;outline-offset:2px}",
    ".tkqh{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}",
    ".tk .tklo{min-height:44px;flex:none;white-space:nowrap}",
    ".tk[data-m=n] .tkld{position:fixed;inset:0;width:auto;border-radius:0;z-index:60;padding:20px 18px;box-shadow:none}",
    ".tk[data-m=n] :is(.tknx,.tke button){flex:1;min-height:48px;justify-content:center}",
    ".tk[data-m=a]{display:grid;grid-template-columns:minmax(0,470fr) minmax(0,580fr);gap:24px;align-items:start;container-type:normal}",
    ".tk[data-m=a] .tks{border-radius:10px}",
    ".tk[data-m=a] .tkc{border:2px solid #191919;border-radius:12px;background:#fff;padding:22px;display:flex;flex-direction:column;gap:12px}",
    ".tk[data-m=a] :is(.tkl,.tkch,.tket){margin:0;font-size:19px;line-height:1.45;overflow-wrap:break-word}",
    ".tkch{border-left:4px solid #191919;padding-left:12px}",
    ".tk[data-m=a] .tkq{padding:0;margin-top:6px}",
    ".tk[data-m=a] .tkqt{font-size:20px}",
    ".tk[data-m=a] .tkqa{border:2px solid #191919;min-height:52px;font-size:19px}",
    ".tk[data-m=a] .tke{flex-wrap:wrap}",
    "@media (max-width:760px){.tk[data-m=a]{grid-template-columns:minmax(0,1fr)}}",
    "@media (forced-colors:active){.tkt,.tkq,.tko .tke{border:1px solid CanvasText}}"
  ];
  var TALK_PAGE = [
    "html body #qpanel.tkp.tkp.tkp{padding:0;display:block;margin:auto;background:#fff;box-shadow:none;max-height:none;overflow:visible;overflow:clip;flex:none;border-radius:8px}",
    "body:not(.a11y) #qpanel.tkp:not(.it)>*{animation:none}",
    "#qpanel.tkp .tk{font-family:var(--f-body,inherit)}#qpanel.tkp .tkqt{font-family:var(--f-head,inherit);font-weight:var(--f-head-w,700)}",
    "body.a11y #qpanel.tkp.tkp.tkp{background:none;overflow:visible}",
    GS_OUT.replace(/gstop/g, "tkout")
  ];
  function usesTalk(data) { return data.slides.some(function (s) { return s.type === "talk"; }); }
  var SCORM12_JS = "/* Lienzoo · envoltorio SCORM 1.2 */\nvar SCORM12 = (" + scorm12Source.toString() + ")();\n";
  ///*LZA{*//*}LZA*/
  ///*LZD{*//*}LZD*/
  var PLAYER_JS_ALL = "/* Lienzoo · reproductor SCORM 1.2 v" + VERSION + " */\nvar CRT = (" + richTextSource.toString() + ")();\n(" + playerSource.toString() + ")();\n";
  ///*LZG{*//*}LZG*/
  ///*LZT{*//*}LZT*/
  var cutLZG = function (t) { return t.replace(/\/\*LZG\{\*\/[\s\S]*?\/\*\}LZG\*\//g, ""); };
  var cutLZT = function (t) { return t.replace(/\/\*LZT\{\*\/[\s\S]*?\/\*\}LZT\*\//g, ""); };
  ///*LZS{*//*}LZS*/
  var cutLZS = function (t) { return t.replace(/\/\*LZS\{\*\/[\s\S]*?\/\*\}LZS\*\//g, ""); };
  var PLAYER_JS_ALL_GT = PLAYER_JS_ALL;
  ///*LZP{*//*}LZP*/
  var cutLZP = function (t) { return t.replace(/\/\*LZP\{\*\/[\s\S]*?\/\*\}LZP\*\//g, ""); }, PLAYER_LZP = (PLAYER_JS_ALL_GT.match(/\/\*LZP\{\*\//g) || []).length;
  ///*LZC{*//*}LZC*/
  var cutLZC = function (t) { return t.replace(/\/\*LZC\{\*\/[\s\S]*?\/\*\}LZC\*\//g, ""); };
  if ((PLAYER_JS_ALL_GT.match(/\/\*LZC\{\*\//g) || []).length !== 15 || /LZTALK|\bcst\b|\bcM\b|LZC\{|\}LZC/.test(cutLZC(PLAYER_JS_ALL_GT))) { throw new Error("Lienzoo: reproductor con la conversación mal marcado"); }
  if (PLAYER_LZP !== 15 || /\btp(Sync|On|H|Bg|L|D|Page)\b|LZP\{|\}LZP/.test(cutLZP(PLAYER_JS_ALL_GT))) { throw new Error("Lienzoo: reproductor con la plantilla del curso mal marcado"); }
  if ((PLAYER_JS_ALL_GT.match(/\/\*LZG\{\*\//g) || []).length !== 30) { throw new Error("Lienzoo: reproductor con juegos mal marcado"); }
  if ((PLAYER_JS_ALL_GT.match(/\/\*LZS\{\*\//g) || []).length !== 19) { throw new Error("Lienzoo: reproductor con Desliza mal marcado"); }
  if ((PLAYER_JS_ALL_GT.match(/\/\*LZT\{\*\//g) || []).length !== 22) { throw new Error("Lienzoo: reproductor con textos pt/fr mal marcado"); }
  var PLAYER_JS_ALL_G = cutLZT(PLAYER_JS_ALL_GT), PLAYER_JS_ALL_T = cutLZG(PLAYER_JS_ALL_GT);
  PLAYER_JS_ALL = cutLZG(PLAYER_JS_ALL_G);
  if (/gIdx|\bgres\b|renderGame|LZG\{|\}LZG/.test(PLAYER_JS_ALL) || /gIdx|\bgres\b|renderGame|LZG\{|\}LZG/.test(PLAYER_JS_ALL_T)) { throw new Error("Lienzoo: reproductor sin juegos mal recortado"); }
  if (/txIn|\bTX\b|LZT\{|\}LZT/.test(PLAYER_JS_ALL) || /txIn|\bTX\b|LZT\{|\}LZT/.test(PLAYER_JS_ALL_G)) { throw new Error("Lienzoo: reproductor sin textos pt/fr mal recortado"); }
  ///*LZE{*//*}LZE*/
  var cutLZE = function (t) { return t.replace(/\/\*LZE\{\*\/[\s\S]*?\/\*\}LZE\*\//g, ""); };
  var PLAYER_JS_ALL_E = PLAYER_JS_ALL;
  if ((PLAYER_JS_ALL_E.match(/\/\*LZE\{\*\//g) || []).length !== 5) { throw new Error("Lienzoo: reproductor con respuestas al LMS mal marcado"); }
  PLAYER_JS_ALL = cutLZE(PLAYER_JS_ALL_E);
  if (/lzeRec|lzeShow|lzeT0|LZE\{|\}LZE/.test(PLAYER_JS_ALL)) { throw new Error("Lienzoo: reproductor sin respuestas al LMS mal recortado"); }
  var cutLZA = function (t) { return t.replace(/\/\*LZA\{\*\/[\s\S]*?\/\*\}LZA\*\//g, ""); }, cutLZD = function (t) { return t.replace(/\/\*LZD\{\*\/[\s\S]*?\/\*\}LZD\*\//g, ""); };
  var PLAYER_JS_ANIM = cutLZD(PLAYER_JS_ALL), PLAYER_JS = cutLZA(PLAYER_JS_ANIM), PLAYER_JS_END = cutLZA(PLAYER_JS_ALL), PLAYER_JS_ANIM_END = PLAYER_JS_ALL;
  if (/lzaCell|lzaShow|lzaGo|lzaFrom|lzaReplay|LZA\{|\}LZA/.test(PLAYER_JS) || (PLAYER_JS_ANIM.match(/\/\*LZA\{\*\//g) || []).length !== 6) { throw new Error("Lienzoo: reproductor sin animaciones mal recortado"); }
  if (/eqDesign|qeNote|qeSay|eqd\b|LZD\{|\}LZD/.test(PLAYER_JS + PLAYER_JS_ANIM) || (PLAYER_JS_ALL.match(/\/\*LZD\{\*\//g) || []).length !== 11) { throw new Error("Lienzoo: reproductor sin pantalla final con cuestionario mal recortado"); }
  /*LZLIMPIA{*/function lzClean(t, css) {
    t = String(t); var n = t.length, i = 0, o = "", prev = "", word = "";
    var RXW = { "return": 1, "typeof": 1, "case": 1, "do": 1, "else": 1, "in": 1, "of": 1, "new": 1, "delete": 1, "void": 1, "throw": 1, "instanceof": 1, "yield": 1, "await": 1 };
    function lineBlank() { var k = o.lastIndexOf("\n"); return /^[ \t]*$/.test(o.slice(k + 1)); }
    function trimEnd() { o = o.replace(/[ \t]+$/, ""); }
    function str(q) { var a = i; i++; while (i < n && t.charAt(i) !== q) { if (t.charAt(i) === "\\") { i++; } i++; } i++; o += t.slice(a, i); prev = "\""; word = ""; }
    function comment() {
      var line = t.charAt(i + 1) === "/", e = line ? t.indexOf("\n", i) : t.indexOf("*/", i + 2) + 2;
      if (e < (line ? 0 : 2)) { e = n; }
      var nl = !line && t.slice(i, e).indexOf("\n") >= 0, whole = lineBlank(), k = e;
      while (k < n && (t.charAt(k) === " " || t.charAt(k) === "\t")) { k++; }
      if (whole && (k >= n || t.charAt(k) === "\n" || t.charAt(k) === "\r")) {
        o = o.replace(/[ \t]*$/, ""); i = k; if (t.charAt(i) === "\r") { i++; } if (t.charAt(i) === "\n") { i++; } if (!o) { o = ""; } return;
      }
      i = e;
      if (line || nl) { trimEnd(); if (nl && !/\n$/.test(o)) { o += "\n"; while (i < n && (t.charAt(i) === " " || t.charAt(i) === "\t")) { o += t.charAt(i); i++; } } return; }
      if (css) { if (/[A-Za-z0-9_-]$/.test(o) && i < n && /[A-Za-z0-9_-]/.test(t.charAt(i))) { o += "/**/"; } return; }
      if (!/[\s]$/.test(o) && o && i < n && !/\s/.test(t.charAt(i))) { o += " "; }
    }
    function regex() {
      var a = i, cls = false; i++;
      while (i < n) { var c = t.charAt(i); if (c === "\\") { i += 2; continue; } if (c === "[") { cls = true; } else if (c === "]") { cls = false; } else if (c === "/" && !cls) { break; } else if (c === "\n") { break; } i++; }
      i++; while (i < n && /[a-z]/i.test(t.charAt(i))) { i++; }
      o += t.slice(a, i); prev = "a"; word = "";
    }
    function code(stop) {
      var depth = 0;
      while (i < n) {
        var c = t.charAt(i), d = t.charAt(i + 1);
        if (c === "/" && (d === "*" || (d === "/" && !css))) { comment(); continue; }
        if (c === "\"" || c === "'") { str(c); continue; }
        if (css) { o += c; i++; continue; }
        if (c === "`") { tpl(); continue; }
        if (c === "/") { if (prev === "" || "(,=:[!&|?{};+-*%<>~^".indexOf(prev) >= 0 || (prev === "a" && RXW[word])) { regex(); } else { o += c; i++; prev = c; word = ""; } continue; }
        if (/[A-Za-z0-9_$]/.test(c)) { var a = i; while (i < n && /[A-Za-z0-9_$.]/.test(t.charAt(i)) && !(t.charAt(i) === "." && !/[0-9]/.test(t.charAt(a)))) { i++; } if (i === a) { i++; } word = t.slice(a, i); o += word; prev = "a"; continue; }
        if (/\s/.test(c)) { o += c; i++; continue; }
        if (stop && c === "{") { depth++; }
        if (stop && c === "}") { if (!depth) { return; } depth--; }
        o += c; i++; prev = c === ")" || c === "]" ? "a" : c; word = "";
      }
    }
    function tpl() {
      o += "`"; i++;
      while (i < n) { var c = t.charAt(i); if (c === "\\") { o += t.slice(i, i + 2); i += 2; continue; } if (c === "`") { o += c; i++; break; }
        if (c === "$" && t.charAt(i + 1) === "{") { o += "${"; i += 2; prev = "("; code(true); o += "}"; i++; continue; } o += c; i++; }
      prev = "a"; word = "";
    }
    var head = "";
    if (t.slice(0, 2) === "/*") { var he = t.indexOf("*/"); if (he > 0 && t.slice(0, he).indexOf("\n") < 0) { head = t.slice(0, he + 2); i = he + 2; } }
    code(false);
    return head + o;
  }/*}LZLIMPIA*/
  function playerJsRaw(anim, endq, inter, games, tx, dz, tp, tk) { var t0 = playerJsRaw0(anim, endq, inter, games, tx, dz); if (!tk) { t0 = cutLZC(t0); } return tp ? t0 : cutLZP(t0); }
  function playerJsRaw0(anim, endq, inter, games, tx, dz) {
    if (games || tx) { var tg = games ? (tx ? PLAYER_JS_ALL_GT : PLAYER_JS_ALL_G) : PLAYER_JS_ALL_T; if (!dz) { tg = cutLZS(tg); } if (!inter) { tg = cutLZE(tg); } if (!anim) { tg = cutLZA(tg); } if (!endq) { tg = cutLZD(tg); } return tg; }
    if (inter) { var t = PLAYER_JS_ALL_E; if (!anim) { t = cutLZA(t); } if (!endq) { t = cutLZD(t); } return t; }
    return anim ? (endq ? PLAYER_JS_ANIM_END : PLAYER_JS_ANIM) : (endq ? PLAYER_JS_END : PLAYER_JS);
  }
  var cleanMemo = {};
  function playerJs(anim, endq, inter, games, tx, dz, tp, tk) { var k = (tk ? 128 : 0) + (tp ? 64 : 0) + (anim ? 1 : 0) + (endq ? 2 : 0) + (inter ? 4 : 0) + (games ? 8 : 0) + (tx ? 16 : 0) + (games && dz ? 32 : 0); return cleanMemo[k] || (cleanMemo[k] = lzClean(playerJsRaw(anim, endq, inter, games, tx, games && dz, tp, tk))); }

  var SCHEMAS = {"imscp_rootv1p1p2.xsd": "<?xml version=\"1.0\"?>\n\n<!-- filename=ims_cp_rootv1p1p2.xsd -->\n<!-- Copyright (2) 2001 IMS Global Learning Consortium, Inc. -->\n<!-- edited by Thomas Wason  -->\n<!-- Conforms to w3c http://www.w3.org/TR/xmlschema-1/ 2000-10-24-->\n\n<xsd:schema xmlns=\"http://www.imsproject.org/xsd/imscp_rootv1p1p2\" \n            targetNamespace=\"http://www.imsproject.org/xsd/imscp_rootv1p1p2\" \n            xmlns:xml=\"http://www.w3.org/XML/1998/namespace\" \n            xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\" \n            elementFormDefault=\"unqualified\" version=\"IMS CP 1.1.2\">\n\n   <!-- ******************** -->\n   <!-- ** Change History ** -->\n   <!-- ******************** -->\n   <xsd:annotation>\n      <xsd:documentation xml:lang=\"en\">DRAFT XSD for IMS Content Packaging version 1.1 DRAFT</xsd:documentation>\n      <xsd:documentation> Copyright (c) 2001 IMS GLC, Inc. </xsd:documentation>\n      <xsd:documentation>2000-04-21, Adjustments by T.D. Wason from CP 1.0.</xsd:documentation>\n      <xsd:documentation>2001-02-22, T.D.Wason: Modify for 2000-10-24 XML-Schema version.  Modified to support extension.</xsd:documentation>\n      <xsd:documentation>2001-03-12, T.D.Wason: Change filename, target and meta-data namespaces and meta-data fielname.  Add meta-data to itemType, fileType and organizationType.</xsd:documentation>\n      <xsd:documentation>Do not define namespaces for xml in XML instances generated from this xsd.</xsd:documentation>\n      <xsd:documentation>Imports IMS meta-data xsd, lower case element names.         </xsd:documentation>\n      <xsd:documentation>This XSD provides a reference to the IMS meta-data root element as imsmd:record</xsd:documentation>\n      <xsd:documentation>If the IMS meta-data is to be used in the XML instance then the instance must define an IMS meta-data prefix with a namespace.  The meta-data targetNamespace should be used.  </xsd:documentation>\n      <xsd:documentation>2001-03-20, Thor Anderson: Remove manifestref, change resourceref back to identifierref, change manifest back to contained by manifest. --Tom Wason: manifest may contain _none_ or more manifests.</xsd:documentation>\n      <xsd:documentation>2001-04-13 Tom Wason: corrected attirbute name structure.  Was misnamed type.  </xsd:documentation>\n      <xsd:documentation>2001-05-14 Schawn Thropp: Made all complexType extensible with the group.any</xsd:documentation>\n      <xsd:documentation>Added the anyAttribute to all complexTypes. Changed the href attribute on the fileType and resourceType to xsd:string</xsd:documentation>\n      <xsd:documentation>Changed the maxLength of the href, identifierref, parameters, structure attributes to match the Information model.</xsd:documentation>\n      <xsd:documentation>2001-07-25 Schawn Thropp: Changed the namespace for the Schema of Schemas to the 5/2/2001 W3C XML Schema</xsd:documentation> \n      <xsd:documentation>Recommendation. attributeGroup attr.imsmd deleted, was not used anywhere.  Any attribute declarations that have</xsd:documentation>\n      <xsd:documentation>use = \"default\" changed to use=\"optional\" - attr.structure.req.</xsd:documentation>\n      <xsd:documentation>Any attribute declarations that have value=\"somevalue\" changed to default=\"somevalue\",</xsd:documentation>\n      <xsd:documentation>attr.structure.req (hierarchical).  Removed references to IMS MD Version 1.1.</xsd:documentation>\n      <xsd:documentation>Modified attribute group \"attr.resourcetype.req\" to change use from optional</xsd:documentation>\n      <xsd:documentation>to required to match the information model.  As a result the default value also needed to be removed</xsd:documentation> \n      <xsd:documentation>Name change for XSD.  Changed to match version of CP Spec                                           </xsd:documentation> \n   </xsd:annotation>\n\n   <xsd:annotation>\n      <xsd:documentation>Inclusions and Imports</xsd:documentation>\n   </xsd:annotation>\n\n   <xsd:import namespace=\"http://www.w3.org/XML/1998/namespace\" schemaLocation=\"ims_xml.xsd\"/>\n\n   <xsd:annotation>\n      <xsd:documentation>Attribute Declarations</xsd:documentation>\n   </xsd:annotation>\n\n   <!-- **************************** -->\n   <!-- ** Attribute Declarations ** -->\n   <!-- **************************** -->\n   <xsd:attributeGroup name=\"attr.base\">\n      <xsd:attribute ref=\"xml:base\" use=\"optional\"/>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.default\">\n      <xsd:attribute name=\"default\" type=\"xsd:IDREF\" use=\"optional\"/>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.href\">\n      <xsd:attribute name=\"href\" use=\"optional\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:anyURI\">\n               <xsd:maxLength value=\"2000\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.href.req\">\n      <xsd:attribute name=\"href\" use=\"required\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:anyURI\">\n               <xsd:maxLength value=\"2000\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup> \n\n   <xsd:attributeGroup name=\"attr.identifier.req\">\n      <xsd:attribute name=\"identifier\" type=\"xsd:ID\" use=\"required\"/>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.identifier\">\n      <xsd:attribute name=\"identifier\" type=\"xsd:ID\" use=\"optional\"/>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.isvisible\">\n      <xsd:attribute name=\"isvisible\" type=\"xsd:boolean\" use=\"optional\"/>\n   </xsd:attributeGroup>\n   \n   <xsd:attributeGroup name=\"attr.parameters\">\n      <xsd:attribute name=\"parameters\" use=\"optional\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:string\">\n               <xsd:maxLength value=\"1000\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n   \n   <xsd:attributeGroup name=\"attr.identifierref\">\n      <xsd:attribute name=\"identifierref\" use=\"optional\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:string\">\n               <xsd:maxLength value=\"2000\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n   \n   <xsd:attributeGroup name=\"attr.identifierref.req\">\n      <xsd:attribute name=\"identifierref\" use=\"required\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:string\">\n               <xsd:maxLength value=\"2000\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n                \n   <xsd:attributeGroup name=\"attr.resourcetype.req\">\n      <xsd:attribute name=\"type\" use=\"required\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:string\">\n               <xsd:maxLength value=\"1000\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.structure.req\">\n      <xsd:attribute name=\"structure\" use=\"optional\" default=\"hierarchical\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:string\">\n               <xsd:maxLength value=\"200\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n\n   <xsd:attributeGroup name=\"attr.version\">\n      <xsd:attribute name=\"version\" use=\"optional\">\n         <xsd:simpleType>\n            <xsd:restriction base=\"xsd:string\">\n               <xsd:maxLength value=\"20\"/>\n            </xsd:restriction>\n         </xsd:simpleType>\n      </xsd:attribute>\n   </xsd:attributeGroup>\n\n   <xsd:annotation>\n       <xsd:documentation>element groups</xsd:documentation>\n   </xsd:annotation>\n\n   <xsd:group name=\"grp.any\">\n      <xsd:annotation>\n         <xsd:documentation>Any namespaced element from any namespace may be included within an &quot;any&quot; element.  The namespace for the imported element must be defined in the instance, and the schema must be imported.  </xsd:documentation>\n      </xsd:annotation>\n      <xsd:sequence>\n         <xsd:any namespace=\"##other\" processContents=\"strict\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n      </xsd:sequence>\n   </xsd:group>\n\n   <!-- ************************** -->\n   <!-- ** Element Declarations ** -->\n   <!-- ************************** -->\n\n   <xsd:element name=\"dependency\" type=\"dependencyType\"/>\n   <xsd:element name=\"file\" type=\"fileType\"/>\n   <xsd:element name=\"item\" type=\"itemType\"/>\n   <xsd:element name=\"manifest\" type=\"manifestType\"/>\n   <xsd:element name=\"metadata\" type=\"metadataType\"/>\n   <xsd:element name=\"organization\" type=\"organizationType\"/>\n   <xsd:element name=\"organizations\" type=\"organizationsType\"/>\n   <xsd:element name=\"resource\" type=\"resourceType\"/>\n   <xsd:element name=\"resources\" type=\"resourcesType\"/>\n   <xsd:element name=\"schema\" type=\"schemaType\"/>\n   <xsd:element name=\"schemaversion\" type=\"schemaversionType\"/>\n   <xsd:element name=\"title\" type=\"titleType\"/>\n\n   <!-- ******************* -->\n   <!-- ** Complex Types ** -->\n   <!-- ******************* -->\n\n   <!-- **************** -->\n   <!-- ** dependency ** -->\n   <!-- **************** -->\n   <xsd:complexType name=\"dependencyType\">\n      <xsd:sequence>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.identifierref.req\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- ********** -->\n   <!-- ** file ** -->\n   <!-- ********** -->\n   <xsd:complexType name=\"fileType\">\n      <xsd:sequence>\n         <xsd:element ref=\"metadata\" minOccurs=\"0\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.href.req\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- ********** -->\n   <!-- ** item ** -->\n   <!-- ********** -->\n   <xsd:complexType name=\"itemType\">\n      <xsd:sequence>\n         <xsd:element ref=\"title\" minOccurs=\"0\"/>\n         <xsd:element ref=\"item\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n         <xsd:element ref=\"metadata\" minOccurs=\"0\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.identifier.req\"/>\n      <xsd:attributeGroup ref=\"attr.identifierref\"/>\n      <xsd:attributeGroup ref=\"attr.isvisible\"/>\n      <xsd:attributeGroup ref=\"attr.parameters\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- ************** -->\n   <!-- ** manifest ** -->\n   <!-- ************** -->\n   <xsd:complexType name=\"manifestType\">\n      <xsd:sequence>\n         <xsd:element ref=\"metadata\" minOccurs=\"0\"/>\n         <xsd:element ref=\"organizations\"/>\n         <xsd:element ref=\"resources\"/>\n         <xsd:element ref=\"manifest\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.identifier.req\"/>\n      <xsd:attributeGroup ref=\"attr.version\"/>\n      <xsd:attribute ref=\"xml:base\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- ************** -->\n   <!-- ** metadata ** -->\n   <!-- ************** -->\n   <xsd:complexType name=\"metadataType\">\n      <xsd:sequence>\n         <xsd:element ref=\"schema\" minOccurs=\"0\"/>\n         <xsd:element ref=\"schemaversion\" minOccurs=\"0\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n   </xsd:complexType>\n   \n   <!-- ******************* -->\n   <!-- ** organizations ** -->\n   <!-- ******************* -->\n   <xsd:complexType name=\"organizationsType\">\n      <xsd:sequence>\n         <xsd:element ref=\"organization\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.default\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- ****************** -->\n   <!-- ** organization ** -->\n   <!-- ****************** -->\n   <xsd:complexType name=\"organizationType\">\n      <xsd:sequence>\n         <xsd:element ref=\"title\" minOccurs=\"0\"/>\n         <xsd:element ref=\"item\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n         <xsd:element ref=\"metadata\" minOccurs=\"0\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.identifier.req\"/>\n      <xsd:attributeGroup ref=\"attr.structure.req\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- *************** -->\n   <!-- ** resources ** -->\n   <!-- *************** -->\n   <xsd:complexType name=\"resourcesType\">\n      <xsd:sequence>\n          <xsd:element ref=\"resource\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n          <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.base\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n   \n   <!-- ************** -->\n   <!-- ** resource ** -->\n   <!-- ************** -->\n   <xsd:complexType name=\"resourceType\">\n      <xsd:sequence>\n         <xsd:element ref=\"metadata\" minOccurs=\"0\"/>\n         <xsd:element ref=\"file\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n         <xsd:element ref=\"dependency\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n         <xsd:group ref=\"grp.any\"/>\n      </xsd:sequence>\n      <xsd:attributeGroup ref=\"attr.identifier.req\"/>\n      <xsd:attributeGroup ref=\"attr.resourcetype.req\"/>\n      <xsd:attributeGroup ref=\"attr.base\"/>\n      <xsd:attributeGroup ref=\"attr.href\"/>\n      <xsd:anyAttribute namespace=\"##other\" processContents=\"strict\"/>\n   </xsd:complexType>\n\n   <!-- ****************** -->\n   <!-- ** Simple Types ** -->\n   <!-- ****************** -->\n\n   <!-- ************ -->\n   <!-- ** schema ** -->\n   <!-- ************ -->\n   <xsd:simpleType name=\"schemaType\">\n      <xsd:restriction base=\"xsd:string\">\n         <xsd:maxLength value=\"100\"/>\n      </xsd:restriction>\n   </xsd:simpleType>\n   \n   <!-- ******************* -->\n   <!-- ** schemaversion ** -->\n   <!-- ******************* -->\n   <xsd:simpleType name=\"schemaversionType\">\n      <xsd:restriction base=\"xsd:string\">\n         <xsd:maxLength value=\"20\"/>\n      </xsd:restriction>\n   </xsd:simpleType>\n   \n   <!-- *********** -->\n   <!-- ** title ** -->\n   <!-- *********** -->\n   <xsd:simpleType name=\"titleType\">\n      <xsd:restriction base=\"xsd:string\">\n         <xsd:maxLength value=\"200\"/>\n      </xsd:restriction>\n   </xsd:simpleType>\n\n</xsd:schema>\n", "ims_xml.xsd": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!-- filename=ims_xml.xsd -->\n<xsd:schema xmlns=\"http://www.w3.org/XML/1998/namespace\" \n            targetNamespace=\"http://www.w3.org/XML/1998/namespace\" \n            xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\" \n            elementFormDefault=\"qualified\">\n\t<!-- 2001-02-22 edited by Thomas Wason IMS Global Learning Consortium, Inc. -->\n\t<xsd:annotation>\n\t\t<xsd:documentation>In namespace-aware XML processors, the &quot;xml&quot; prefix is bound to the namespace name http://www.w3.org/XML/1998/namespace.</xsd:documentation>\n\t\t<xsd:documentation>Do not reference this file in XML instances</xsd:documentation>\n                <xsd:documentation>Schawn Thropp: Changed the uriReference type to string type</xsd:documentation>\n\t</xsd:annotation>\n\t<xsd:attribute name=\"lang\" type=\"xsd:language\">\n\t\t<xsd:annotation>\n\t\t\t<xsd:documentation>Refers to universal  XML 1.0 lang attribute</xsd:documentation>\n\t\t</xsd:annotation>\n\t</xsd:attribute>\n\t<xsd:attribute name=\"base\" type=\"xsd:string\">\n\t\t<xsd:annotation>\n\t\t\t<xsd:documentation>Refers to XML Base: http://www.w3.org/TR/xmlbase</xsd:documentation>\n\t\t</xsd:annotation>\n\t</xsd:attribute>\n\t<xsd:attribute name=\"link\" type=\"xsd:string\"/>\n</xsd:schema>\n", "imsmd_rootv1p2p1.xsd": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!-- edited by Thomas Wason  -->\n<xsd:schema xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xmlns=\"http://www.imsglobal.org/xsd/imsmd_rootv1p2p1\" targetNamespace=\"http://www.imsglobal.org/xsd/imsmd_rootv1p2p1\" elementFormDefault=\"qualified\" version=\"1.2:1.1 IMS:MD1.2\">\n\t<xsd:import namespace=\"http://www.w3.org/XML/1998/namespace\" schemaLocation=\"ims_xml.xsd\"/>\n\t<!-- ******************** -->\n\t<!-- ** Change History ** -->\n\t<!-- ******************** -->\n\t<xsd:annotation>\n\t\t<xsd:documentation>2001-04-26 T.D.Wason. IMS meta-data 1.2 XML-Schema.                                  </xsd:documentation>\n\t\t<xsd:documentation>2001-06-07 S.E.Thropp. Changed the multiplicity on all elements to match the         </xsd:documentation>\n\t\t<xsd:documentation>Final 1.2 Binding Specification.                                                     </xsd:documentation>\n\t\t<xsd:documentation>Changed all elements that use the langstringType to a multiplicy of 1 or more        </xsd:documentation>\n\t\t<xsd:documentation>Changed centity in the contribute element to have a multiplicity of 0 or more.       </xsd:documentation>\n\t\t<xsd:documentation>Changed the requirement element to have a multiplicity of 0 or more.                 </xsd:documentation>\n\t\t<xsd:documentation> 2001-07-25 Schawn Thropp.  Updates to bring the XSD up to speed with the W3C        </xsd:documentation>\n\t\t<xsd:documentation> XML Schema Recommendation.  The following changes were made: Change the             </xsd:documentation>\n\t\t<xsd:documentation> namespace to reference the 5/2/2001 W3C XML Schema Recommendation,the base          </xsd:documentation>\n\t\t<xsd:documentation> type for the durtimeType, simpleType, was changed from timeDuration to duration.    </xsd:documentation>\n\t\t<xsd:documentation> Any attribute declarations that have use=\"default\" had to change to use=\"optional\"  </xsd:documentation>\n\t\t<xsd:documentation> - attr.type.  Any attribute declarations that have value =\"somevalue\" had to change </xsd:documentation>\n\t\t<xsd:documentation> to default = \"somevalue\" - attr.type (URI)                                          </xsd:documentation>\n\t\t<xsd:documentation> 2001-09-04 Schawn Thropp                                                            </xsd:documentation>\n\t\t<xsd:documentation> Changed the targetNamespace and namespace of schema to reflect version change       </xsd:documentation>\n\t</xsd:annotation>\n\t<!-- *************************** -->\n\t<!-- ** Attribute Declaration ** -->\n\t<!-- *************************** -->\n\t<xsd:attributeGroup name=\"attr.type\">\n\t\t<xsd:attribute name=\"type\" use=\"optional\" default=\"URI\">\n\t\t\t<xsd:simpleType>\n\t\t\t\t<xsd:restriction base=\"xsd:string\">\n\t\t\t\t\t<xsd:enumeration value=\"URI\"/>\n\t\t\t\t\t<xsd:enumeration value=\"TEXT\"/>\n\t\t\t\t</xsd:restriction>\n\t\t\t</xsd:simpleType>\n\t\t</xsd:attribute>\n\t</xsd:attributeGroup>\n\t<!-- ************************* -->\n\t<!-- ** Element Declaration ** -->\n\t<!-- ************************* -->\n\t<xsd:element name=\"aggregationlevel\" type=\"aggregationlevelType\"/>\n\t<xsd:element name=\"annotation\" type=\"annotationType\"/>\n\t<xsd:element name=\"catalogentry\" type=\"catalogentryType\"/>\n\t<xsd:element name=\"catalog\" type=\"catalogType\"/>\n\t<xsd:element name=\"centity\" type=\"centityType\"/>\n\t<xsd:element name=\"classification\" type=\"classificationType\"/>\n\t<xsd:element name=\"context\" type=\"contextType\"/>\n\t<xsd:element name=\"contribute\" type=\"contributeType\"/>\n\t<xsd:element name=\"copyrightandotherrestrictions\" type=\"copyrightandotherrestrictionsType\"/>\n\t<xsd:element name=\"cost\" type=\"costType\"/>\n\t<xsd:element name=\"coverage\" type=\"coverageType\"/>\n\t<xsd:element name=\"date\" type=\"dateType\"/>\n\t<xsd:element name=\"datetime\" type=\"datetimeType\"/>\n\t<xsd:element name=\"description\" type=\"descriptionType\"/>\n\t<xsd:element name=\"difficulty\" type=\"difficultyType\"/>\n\t<xsd:element name=\"educational\" type=\"educationalType\"/>\n\t<xsd:element name=\"entry\" type=\"entryType\"/>\n\t<xsd:element name=\"format\" type=\"formatType\"/>\n\t<xsd:element name=\"general\" type=\"generalType\"/>\n\t<xsd:element name=\"identifier\" type=\"xsd:string\"/>\n\t<xsd:element name=\"intendedenduserrole\" type=\"intendedenduserroleType\"/>\n\t<xsd:element name=\"interactivitylevel\" type=\"interactivitylevelType\"/>\n\t<xsd:element name=\"interactivitytype\" type=\"interactivitytypeType\"/>\n\t<xsd:element name=\"keyword\" type=\"keywordType\"/>\n\t<xsd:element name=\"kind\" type=\"kindType\"/>\n\t<xsd:element name=\"langstring\" type=\"langstringType\"/>\n\t<xsd:element name=\"language\" type=\"xsd:string\"/>\n\t<xsd:element name=\"learningresourcetype\" type=\"learningresourcetypeType\"/>\n\t<xsd:element name=\"lifecycle\" type=\"lifecycleType\"/>\n\t<xsd:element name=\"location\" type=\"locationType\"/>\n\t<xsd:element name=\"lom\" type=\"lomType\"/>\n\t<xsd:element name=\"maximumversion\" type=\"minimumversionType\"/>\n\t<xsd:element name=\"metadatascheme\" type=\"metadataschemeType\"/>\n\t<xsd:element name=\"metametadata\" type=\"metametadataType\"/>\n\t<xsd:element name=\"minimumversion\" type=\"maximumversionType\"/>\n\t<xsd:element name=\"name\" type=\"nameType\"/>\n\t<xsd:element name=\"purpose\" type=\"purposeType\"/>\n\t<xsd:element name=\"relation\" type=\"relationType\"/>\n\t<xsd:element name=\"requirement\" type=\"requirementType\"/>\n\t<xsd:element name=\"resource\" type=\"resourceType\"/>\n\t<xsd:element name=\"rights\" type=\"rightsType\"/>\n\t<xsd:element name=\"role\" type=\"roleType\"/>\n\t<xsd:element name=\"semanticdensity\" type=\"semanticdensityType\"/>\n\t<xsd:element name=\"size\" type=\"sizeType\"/>\n\t<xsd:element name=\"source\" type=\"sourceType\"/>\n\t<xsd:element name=\"status\" type=\"statusType\"/>\n\t<xsd:element name=\"structure\" type=\"structureType\"/>\n\t<xsd:element name=\"taxon\" type=\"taxonType\"/>\n\t<xsd:element name=\"taxonpath\" type=\"taxonpathType\"/>\n\t<xsd:element name=\"technical\" type=\"technicalType\"/>\n\t<xsd:element name=\"title\" type=\"titleType\"/>\n\t<xsd:element name=\"type\" type=\"typeType\"/>\n\t<xsd:element name=\"typicalagerange\" type=\"typicalagerangeType\"/>\n\t<xsd:element name=\"typicallearningtime\" type=\"typicallearningtimeType\"/>\n\t<xsd:element name=\"value\" type=\"valueType\"/>\n\t<xsd:element name=\"person\" type=\"personType\"/>\n\t<xsd:element name=\"vcard\" type=\"xsd:string\"/>\n\t<xsd:element name=\"version\" type=\"versionType\"/>\n\t<xsd:element name=\"installationremarks\" type=\"installationremarksType\"/>\n\t<xsd:element name=\"otherplatformrequirements\" type=\"otherplatformrequirementsType\"/>\n\t<xsd:element name=\"duration\" type=\"durationType\"/>\n\t<xsd:element name=\"id\" type=\"idType\"/>\n\t<!-- ******************* -->\n\t<!-- ** Complex Types ** -->\n\t<!-- ******************* -->\n\t<xsd:complexType name=\"aggregationlevelType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"annotationType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"person\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"date\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"catalogentryType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"catalog\"/>\n\t\t\t<xsd:element ref=\"entry\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"centityType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"vcard\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"classificationType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"purpose\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"taxonpath\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"keyword\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"contextType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"contributeType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"role\"/>\n\t\t\t<xsd:element ref=\"centity\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"date\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"copyrightandotherrestrictionsType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"costType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"coverageType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"dateType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"datetime\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"descriptionType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"difficultyType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"durationType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"datetime\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"educationalType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"interactivitytype\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"learningresourcetype\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"interactivitylevel\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"semanticdensity\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"intendedenduserrole\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"context\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"typicalagerange\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"difficulty\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"typicallearningtime\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"language\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"entryType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"generalType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"identifier\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"title\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"catalogentry\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"language\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"keyword\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"coverage\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"structure\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"aggregationlevel\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"installationremarksType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"intendedenduserroleType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"interactivitylevelType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"interactivitytypeType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"keywordType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"kindType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"langstringType\">\n\t\t<xsd:simpleContent>\n\t\t\t<xsd:extension base=\"xsd:string\">\n\t\t\t\t<xsd:attribute ref=\"xml:lang\"/>\n\t\t\t</xsd:extension>\n\t\t</xsd:simpleContent>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"learningresourcetypeType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"lifecycleType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"version\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"status\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"contribute\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"locationType\">\n\t\t<xsd:simpleContent>\n\t\t\t<xsd:extension base=\"xsd:string\">\n\t\t\t\t<xsd:attributeGroup ref=\"attr.type\"/>\n\t\t\t</xsd:extension>\n\t\t</xsd:simpleContent>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"lomType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"general\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"lifecycle\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"metametadata\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"technical\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"educational\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"rights\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"relation\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"annotation\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"classification\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"metametadataType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"identifier\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"catalogentry\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"contribute\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"metadatascheme\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"language\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"nameType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"otherplatformrequirementsType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"personType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"vcard\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"purposeType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"relationType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"kind\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"resource\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"requirementType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"type\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"name\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"minimumversion\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"maximumversion\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"resourceType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"identifier\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"catalogentry\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"rightsType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"cost\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"copyrightandotherrestrictions\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"roleType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"semanticdensityType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"sourceType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"statusType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"stringType\">\n\t\t<xsd:simpleContent>\n\t\t\t<xsd:extension base=\"xsd:string\">\n\t\t\t\t<xsd:attribute ref=\"xml:lang\"/>\n\t\t\t</xsd:extension>\n\t\t</xsd:simpleContent>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"structureType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"taxonpathType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"taxon\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"taxonType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"id\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"entry\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"taxon\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"technicalType\" mixed=\"true\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"format\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"size\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"location\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"requirement\" minOccurs=\"0\" maxOccurs=\"unbounded\"/>\n\t\t\t<xsd:element ref=\"installationremarks\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"otherplatformrequirements\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"duration\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"titleType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"typeType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"source\"/>\n\t\t\t<xsd:element ref=\"value\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"typicalagerangeType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"typicallearningtimeType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"datetime\" minOccurs=\"0\"/>\n\t\t\t<xsd:element ref=\"description\" minOccurs=\"0\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"valueType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<xsd:complexType name=\"versionType\">\n\t\t<xsd:sequence>\n\t\t\t<xsd:element ref=\"langstring\" maxOccurs=\"unbounded\"/>\n\t\t</xsd:sequence>\n\t</xsd:complexType>\n\t<!-- ****************** -->\n\t<!-- ** Simple Types ** -->\n\t<!-- ****************** -->\n\t<xsd:simpleType name=\"formatType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"sizeType\">\n\t\t<xsd:restriction base=\"xsd:int\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"datetimeType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"idType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"metadataschemeType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"catalogType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"minimumversionType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n\t<xsd:simpleType name=\"maximumversionType\">\n\t\t<xsd:restriction base=\"xsd:string\"/>\n\t</xsd:simpleType>\n</xsd:schema>\n", "adlcp_rootv1p2.xsd": "<?xml version=\"1.0\"?>\n<!-- filename=adlcp_rootv1p2.xsd -->\n<!-- Conforms to w3c http://www.w3.org/TR/xmlschema-1/ 2000-10-24-->\n\n<xsd:schema xmlns=\"http://www.adlnet.org/xsd/adlcp_rootv1p2\"\n            targetNamespace=\"http://www.adlnet.org/xsd/adlcp_rootv1p2\"\n            xmlns:xml=\"http://www.w3.org/XML/1998/namespace\"\n            xmlns:imscp=\"http://www.imsproject.org/xsd/imscp_rootv1p1p2\"\n            xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\"\n            elementFormDefault=\"unqualified\"\n            version=\"ADL Version 1.2\">\n\n        <xsd:import namespace=\"http://www.imsproject.org/xsd/imscp_rootv1p1p2\"\n         schemaLocation=\"imscp_rootv1p1p2.xsd\"/>\n\n        <xsd:element name=\"location\" type=\"locationType\"/>\n        <xsd:element name=\"prerequisites\" type=\"prerequisitesType\"/>\n        <xsd:element name=\"maxtimeallowed\" type=\"maxtimeallowedType\"/>\n        <xsd:element name=\"timelimitaction\" type=\"timelimitactionType\"/>\n        <xsd:element name=\"datafromlms\" type=\"datafromlmsType\"/>\n        <xsd:element name=\"masteryscore\" type=\"masteryscoreType\"/>\n\n\n        <xsd:element name=\"schema\" type=\"newSchemaType\"/>\n        <xsd:simpleType name=\"newSchemaType\">\n                <xsd:restriction base=\"imscp:schemaType\">\n                        <xsd:enumeration value=\"ADL SCORM\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n        <xsd:element name=\"schemaversion\" type=\"newSchemaversionType\"/>\n        <xsd:simpleType name=\"newSchemaversionType\">\n                <xsd:restriction base=\"imscp:schemaversionType\">\n                        <xsd:enumeration value=\"1.2\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n\n        <xsd:attribute name=\"scormtype\">\n            <xsd:simpleType>\n                <xsd:restriction base=\"xsd:string\">\n                   <xsd:enumeration value=\"asset\"/>\n                   <xsd:enumeration value=\"sco\"/>\n                </xsd:restriction>\n            </xsd:simpleType>\n        </xsd:attribute>\n\n        <xsd:simpleType name=\"locationType\">\n                <xsd:restriction base=\"xsd:string\">\n                        <xsd:maxLength value=\"2000\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n\n        <xsd:complexType name=\"prerequisitesType\">\n           <xsd:simpleContent>\n              <xsd:extension base=\"prerequisiteStringType\">\n                  <xsd:attributeGroup ref=\"attr.prerequisitetype\"/>\n              </xsd:extension>\n           </xsd:simpleContent>\n        </xsd:complexType>\n\n        <xsd:attributeGroup name=\"attr.prerequisitetype\">\n                <xsd:attribute name=\"type\" use=\"required\">\n                        <xsd:simpleType>\n                                <xsd:restriction base=\"xsd:string\">\n                                   <xsd:enumeration value=\"aicc_script\"/>\n                                </xsd:restriction>\n                        </xsd:simpleType>\n                </xsd:attribute>\n        </xsd:attributeGroup>\n\n        <xsd:simpleType name=\"maxtimeallowedType\">\n                <xsd:restriction base=\"xsd:string\">\n                        <xsd:maxLength value=\"13\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n        <xsd:simpleType name=\"timelimitactionType\">\n                <xsd:restriction base=\"stringType\">\n                        <xsd:enumeration value=\"exit,no message\"/>\n                        <xsd:enumeration value=\"exit,message\"/>\n                        <xsd:enumeration value=\"continue,no message\"/>\n                        <xsd:enumeration value=\"continue,message\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n        <xsd:simpleType name=\"datafromlmsType\">\n                <xsd:restriction base=\"xsd:string\">\n                        <xsd:maxLength value=\"255\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n        <xsd:simpleType name=\"masteryscoreType\">\n                <xsd:restriction base=\"xsd:string\">\n                        <xsd:maxLength value=\"200\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n        <xsd:simpleType name=\"stringType\">\n                <xsd:restriction base=\"xsd:string\"/>\n        </xsd:simpleType>\n        \n        <xsd:simpleType name=\"prerequisiteStringType\">\n                <xsd:restriction base=\"xsd:string\">\n                   <xsd:maxLength value=\"200\"/>\n                </xsd:restriction>\n        </xsd:simpleType>\n\n</xsd:schema>\n"};

  function frac(v) { var n = Number(v); return isFinite(n) ? Math.max(-1, Math.min(2, n)) : 0; }
  function normalizeMedia(list) {
    return (list || []).slice(0, 20).map(function (m) {
      if (!m) { return null; }
      var base = { x: frac(m.x), y: frac(m.y), w: frac(m.w), h: frac(m.h), title: str(m.title, 200), loop: !!m.loop };
      var tr = str(m.tr, 20000).trim(); if (tr) { base.tr = tr; }
      if (m.type === "embed") {
        if (!/^https:\/\/(www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}|player\.vimeo\.com\/video\/\d{3,12})[?#]/.test(m.url || "")) { return null; }
        if (/[\s"'<>\\]/.test(m.url)) { return null; }
        base.type = "embed"; base.url = str(m.url, 500);
        base.page = /^https:\/\/(www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}|vimeo\.com\/\d{3,12}(\/[0-9a-f]{6,20})?)$/.test(m.page || "") ? m.page : "";
        base.provider = m.provider === "Vimeo" ? "Vimeo" : "YouTube";
        return base;
      }
      if (m.type === "video" && (m.blob || m.url)) {
        base.type = "video"; base.blob = m.blob; base.url = m.url; base.required = !!m.required; base.key = str(m.key, 80);
        base.ext = m.ext === "webm" ? "webm" : "mp4";
        base.captions = m.captions && (m.captions.blob || m.captions.url) ? m.captions : null;
        base.poster = m.poster && (m.poster.blob || m.poster.url) ? m.poster : null;
        var vx = cleanVx(m.vx); if (vx) { base.vx = vx; }
        return base;
      }
      return null;
    }).filter(Boolean);
  }

  function cleanVx(a) {
    if (!Array.isArray(a)) { return null; }
    var out = [];
    a.slice(0, 60).forEach(function (p, i) {
      if (!p || typeof p !== "object") { return; }
      var t = Number(p.t);
      if (!isFinite(t) || t < 0 || t > 86400) { return; }
      var o = { id: String(p.id == null ? "" : p.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40) || "p" + i, t: Math.round(t * 10) / 10 };
      if (p.k === "q") {
        var q = str(p.q, 600).trim(), seen = false;
        var ops = (Array.isArray(p.o) ? p.o : []).slice(0, 6).map(function (x) { var c = !!(x && x.c) && !seen; if (c) { seen = true; } return { x: str(x && x.x, 300).trim(), c: c ? 1 : 0 }; }).filter(function (x) { return x.x; });
        if (!q || ops.length < 2 || !ops.some(function (x) { return x.c; })) { return; }
        o.k = "q"; o.q = q; o.o = ops; o.ok = str(p.ok, 600).trim(); o.ko = str(p.ko, 600).trim(); o.rw = p.rw === 0 ? 0 : 1;
      } else if (p.k === "i" || p.k === "c") {
        var ti = str(p.ti, 200).trim(), b = p.k === "i" ? str(p.b, 1500).trim() : "";
        if (!ti && !b && p.k !== "c") { return; }
        o.k = p.k; o.ti = ti; if (b) { o.b = b; }
      } else { return; }
      out.push(o);
    });
    out.sort(function (x, y) { return x.t - y.t; });
    return out.length ? out : null;
  }
  function usesVx(data) { return data.slides.some(function (s) { return (s.media || []).some(function (m) { return m && m.vx; }) || (s.cells || []).some(function (c) { return c && c.m && c.m.vx; }); }); }
  function normalizeLinks(list) {
    return (list || []).slice(0, 100).map(function (l) {
      if (!l || !/^https?:\/\/[^\s"'<>\\]+$/i.test(l.url || "") || l.url.length > 2000) { return null; }
      return { x: frac(l.x), y: frac(l.y), w: frac(l.w), h: frac(l.h), url: l.url, text: str(l.text, 300) || l.url };
    }).filter(Boolean);
  }

  var FTYPES = { pdf: { x: "PDF", es: "PDF", en: "PDF", c: "#b42318" }, docx: { x: "DOC", es: "Word", en: "Word", c: "#1d4ed8" }, xlsx: { x: "XLS", es: "Excel", en: "Excel", c: "#15803d" },
    pptx: { x: "PPT", es: "PowerPoint", en: "PowerPoint", c: "#c2410c" }, odt: { x: "ODT", es: "OpenDocument (texto)", en: "OpenDocument (text)", pt: "OpenDocument (texto)", fr: "OpenDocument (texte)", c: "#1d4ed8" },
    ods: { x: "ODS", es: "OpenDocument (hoja de cálculo)", en: "OpenDocument (spreadsheet)", pt: "OpenDocument (planilha)", fr: "OpenDocument (feuille de calcul)", c: "#15803d" }, odp: { x: "ODP", es: "OpenDocument (presentación)", en: "OpenDocument (presentation)", pt: "OpenDocument (apresentação)", fr: "OpenDocument (présentation)", c: "#c2410c" } };
  var FMIME = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", odt: "application/vnd.oasis.opendocument.text",
    ods: "application/vnd.oasis.opendocument.spreadsheet", odp: "application/vnd.oasis.opendocument.presentation", mp3: "audio/mpeg", m4a: "audio/mp4" };
  function attFile(f, exts) {
    if (!f || typeof f !== "object" || !(f.blob || (typeof f.url === "string" && /^blob:/.test(f.url)))) { return null; }
    var x = String(f.ext || "").toLowerCase();
    return exts.indexOf(x) >= 0 ? { blob: f.blob, url: f.blob ? undefined : f.url, ext: x, key: str(f.key, 80) } : null;
  }
  function dlName(n, ext) {
    n = String(n || "").replace(/^.*[\\\/]/, "").replace(/[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0]/g, "")
      .replace(/[\u0000-\u001f\u007f-\u009f<>:"\/\\|?*\u2028\u2029]/g, " ").replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, " ");
    var d = n.lastIndexOf("."), b = (d > 0 ? n.slice(0, d) : n).replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "").slice(0, 80).replace(/[\s.]+$/, "");
    if (!b) { b = "archivo"; }
    if (/^(con|prn|aux|nul|com[0-9\u00b9\u00b2\u00b3]|lpt[0-9\u00b9\u00b2\u00b3])(\.|\s|$)/i.test(b)) { b = "archivo-" + b; }
    return b + "." + ext;
  }
  function asciiSlug(n) { var b = String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, ""); return b || "archivo"; }

  var HEX = /^#[0-9a-fA-F]{6}$/;
  function hex(c) { return typeof c === "string" && HEX.test(c) ? c : null; }
  function safeUrl(u) { return typeof u === "string" && /^https?:\/\/[^\s"'<>\\]+$/i.test(u) && u.length <= 2000 ? u : null; }
  function cleanColors(c) {
    c = c || {};
    var out = {};
    ["bg", "text", "accent", "button", "onButton", "back", "onBack", "tPri", "tSec", "flip", "ey", "card", "sub", "trk"].forEach(function (k) { var v = hex(c[k]); if (v) { out[k] = v; } });
    return out;
  }
  function imgExt(x, d) { x = String(x || "").toLowerCase(); return /^(png|jpe?g|gif|webp|bmp|avif)$/.test(x) ? x : d; }
  function file(f) { return f && (f.blob || (typeof f.url === "string" && /^blob:/.test(f.url))) ? { blob: f.blob, url: f.blob ? undefined : f.url, ext: imgExt(f.ext, "jpg"), key: str(f.key, 80) } : null; }
  var ICON_PATH = /^[MmLlHhVvCcSsQqTtAaZz0-9 .,\-e]{1,4000}$/;
  function cleanIcons(m) {
    var out = Object.create(null);
    if (!m || typeof m !== "object" || Array.isArray(m)) { return out; }
    Object.keys(m).slice(0, 200).forEach(function (k) {
      var v = m[k];
      if (/^[a-z0-9-]{1,40}$/.test(k) && Array.isArray(v) && v.length && v.length <= 12 && v.every(function (d) { return typeof d === "string" && ICON_PATH.test(d); })) { out[k] = v.slice(); }
    });
    return out;
  }
  function num(v, lo, hi, def) { var n = Number(v); return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def; }
  var icons = Object.create(null);
  function iconName(n) { return typeof n === "string" && Object.prototype.hasOwnProperty.call(icons, n) ? n : null; }
  function arr(a, max) { return Array.isArray(a) ? a.slice(0, max) : []; }
  function imgRef(r) {
    if (!r || typeof r !== "object") { return null; }
    var f = file(r.img);
    if (!f) { return null; }
    return { f: f, alt: r.dec ? "" : str(r.alt, 500).trim(), fit: r.fit === "contain" ? "contain" : "cover",
      fx: num(r.fx, 0, 1, 0.5), fy: num(r.fy, 0, 1, 0.5), w: clampInt(r.w, 0, 30000, 0), h: clampInt(r.h, 0, 30000, 0), dec: r.dec ? 1 : undefined, z: num(r.z, 1, 3, 1) > 1 ? num(r.z, 1, 3, 1) : undefined };
  }
  function cleanVeil(v) { return v && typeof v === "object" && hex(v.color) ? { color: hex(v.color), a: num(v.a, 0, 0.96, 0.6) } : null; }
  function cleanFx(x) {
    if (!x || typeof x !== "object") { return null; }
    return { m: ["color", "gradient", "image"].indexOf(x.m) >= 0 ? x.m : "color", c1: hex(x.c1) || "#1a73c9", c2: hex(x.c2) || "#0f4c81", op: Math.round(num(x.op, 0, 100, 100)),
      fg: hex(x.fg) || "#ffffff", sz: ["l", "xl"].indexOf(x.sz) >= 0 ? x.sz : "m", al: ["left", "center", "auto"].indexOf(x.al) >= 0 ? x.al : "center" };
  }
  function rtf(text, rt, max) { var r = rt == null ? null : CRT.get({ t: text, tRt: rt }, "t", max); return r || undefined; }
  function rtt(text, rt, max) { var r = rt == null ? null : CRT.tget({ t: text, tRt: rt }, "t", max); return r || undefined; }
  function rto(text, rt, max) { var r = rt == null ? null : CRT.oget({ t: text, tRt: rt }, "t", max); return r || undefined; }
  function pointBlocks(p) {
    var src = Array.isArray(p.blocks) ? p.blocks : [{ t: "text", body: p.body, bodyRt: p.bodyRt }, { t: "image", img: p.img, alt: p.alt, dec: p.dec }];
    return arr(src, 12).map(function (b) {
      if (!b || typeof b !== "object") { return null; }
      if (b.t === "text") { var tx = str(b.body, 3000); return tx.trim() ? { t: "text", body: tx, bodyRt: rtf(tx, b.bodyRt, 3000) } : null; }
      if (b.t === "image") { var im = file(b.img); return im ? { t: "image", img: im, alt: b.dec === true ? "" : str(b.alt, 500), dec: b.dec === true ? 1 : undefined } : null; }
      if (b.t === "link") { var u = safeUrl(b.url); return u ? { t: "link", url: u, text: str(b.text, 200).trim() || u } : null; }
      if (b.t === "video") { var m = normalizeMedia([b.media])[0]; if (m) { m.required = false; m.loop = false; delete m.vx; } return m ? { t: "video", media: m } : null; }
      return null;
    }).filter(Boolean);
  }
  function normalizeCell(c) {
    var o = normalizeCell0(c);
    if (o && o.k && c.el) { var a = animOf(c.el); if (a.t) { o.an = a.t; } if (a.d) { o.ad = a.d; } }
    return o;
  }
  function normalizeCell0(c) {
    if (!c || typeof c !== "object") { return null; }
    var o = { x: frac(c.x), y: frac(c.y), w: frac(c.w), h: frac(c.h) };
    if (Array.isArray(c.f) && c.f.length === 4) { o.f = c.f.map(frac); }
    var e = c.el;
    if (!e || typeof e !== "object") { return o; }
    o.c = cleanColors(e.c);
    switch (e.kind) {
      case "text":
        o.k = "text"; o.eyebrow = str(e.eyebrow, 120); o.title = str(e.title, 300); o.body = str(e.body, 5000); o.bodyRt = rtf(o.body, e.bodyRt, 5000); o.titleRt = rtt(o.title, e.titleRt, 300);
        o.align = e.align === "center" ? "center" : "left"; o.valign = ["top", "middle", "bottom"].indexOf(e.valign) >= 0 ? e.valign : "middle";
        o.size = ["s", "m", "l"].indexOf(e.size) >= 0 ? e.size : "m";
        if (e.bx && typeof e.bx === "object" && ["box", "round", "note", "line", "label", "bubble"].indexOf(e.bx.s) >= 0) {
          o.bx = { s: e.bx.s }; ["f", "l", "b", "ob"].forEach(function (k2) { var v = hex(e.bx[k2]); if (v) { o.bx[k2] = v; } });
          if (o.bx.s !== "line" && !o.bx.f) { delete o.bx; } else if (o.bx.s === "label" && !(o.bx.b && o.bx.ob)) { o.bx.s = "box"; }
        }
        return o;
      case "image": case "imagetext":
        o.k = e.kind; o.img = file(e.img); o.alt = str(e.alt, 500);
        if (e.dec === true) { o.dec = 1; o.alt = ""; }
        if (e.kind === "image") { if (!o.img) { delete o.k; return o; } o.fit = e.fit === "contain" ? "contain" : "cover"; }
        if (e.kind === "image") { var fpv = e.focus && typeof e.focus === "object" ? [num(e.focus.x, 0, 1, 0.5), num(e.focus.y, 0, 1, 0.5)] : null; if (fpv && (fpv[0] !== 0.5 || fpv[1] !== 0.5)) { o.fp = [Math.round(fpv[0] * 100), Math.round(fpv[1] * 100)]; } var zv = num(e.zoom, 1, 3, 1); if (zv > 1) { o.z = Math.round(zv * 100) / 100; } if (e.bank && e.bank.t === "p") { o.chr = 1; } }
        else { o.title = str(e.title, 300); o.body = str(e.body, 3000); o.bodyRt = rtf(o.body, e.bodyRt, 3000); o.titleRt = rtt(o.title, e.titleRt, 300); o.pos = e.pos === "left" ? "left" : "top"; }
        return o;
      case "link":
        o.url = safeUrl(e.url); if (!o.url) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }
        o.k = "link"; o.title = str(e.title, 300); o.body = str(e.body, 2000); o.bodyRt = rtf(o.body, e.bodyRt, 2000); o.titleRt = rtt(o.title, e.titleRt, 300); o.label = str(e.label, 80);
        return o;
      case "card":
        o.k = "card"; o.front = { title: str(e.front && e.front.title, 300), body: str(e.front && e.front.body, 2000) };
        o.back = { title: str(e.back && e.back.title, 300), body: str(e.back && e.back.body, 2000) };
        o.front.bodyRt = rtf(o.front.body, e.front && e.front.bodyRt, 2000); o.back.bodyRt = rtf(o.back.body, e.back && e.back.bodyRt, 2000);
        o.front.titleRt = rtt(o.front.title, e.front && e.front.titleRt, 300); o.back.titleRt = rtt(o.back.title, e.back && e.back.titleRt, 300);
        var fi = imgRef(e.front && e.front.img), bi = imgRef(e.back && e.back.img);
        if (fi) { o.front.img = fi; }
        if (bi) { o.back.img = bi; }
        var fxF = cleanFx(e.front && e.front.fx), fxB = cleanFx(e.back && e.back.fx);
        if (fxF) { o.front.fx = fxF; }
        if (fxB) { o.back.fx = fxB; }
        if (fi || bi) {
          o.imgPos = ["top", "left", "right", "bg"].indexOf(e.imgPos) >= 0 ? e.imgPos : "top";
          if (o.imgPos === "bg" || (fxF && fxF.m === "image") || (fxB && fxB.m === "image")) { var vv = e.veil && typeof e.veil === "object" ? e.veil : {}; o.veil = { front: cleanVeil(vv.front), back: cleanVeil(vv.back) }; }
        }
        return o;
      case "audio":
        var af = attFile(e.media, ["mp3", "m4a"]);
        if (!af) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }
        o.k = "audio"; o.au = af; o.title = str(e.title, 200).trim(); o.tr = str(e.transcript, 20000).trim(); o.dur = clampInt(e.dur, 0, 86400, 0);
        if (e.trOpen === true) { o.tro = 1; }
        o.poster = file(e.poster); if (!o.poster) { delete o.poster; }
        if (e.btnBd) { o.bbd = 1; }
        return o;
      case "file":
        var ff = attFile(e.media, Object.keys(FTYPES));
        if (!ff) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }
        o.k = "file"; o.fl = ff; o.fname = dlName(e.fname, ff.ext); o.name = str(e.name, 200).trim() || o.fname.replace(/\.[a-z0-9]+$/, ""); o.desc = str(e.desc, 200).trim();
        o.size = clampInt(e.size, 0, 1073741824, 0); o.ext = ff.ext; o.ic = hex(e.ic) || FTYPES[ff.ext].c || "#1a5fb4";
        return o;
      case "video":
        var m = normalizeMedia([e.media])[0];
        if (!m) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }
        o.k = "video"; o.media = m;
        return o;
      case "hotspots":
        o.img = file(e.img);
        if (!o.img) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }
        o.k = "hotspots"; o.alt = str(e.alt, 500); o.ratio = num(e.ratio, 0.1, 10, 16 / 9); o.must = e.mustOpen === true;
        o.points = arr(e.points, 20).filter(function (p) { return p && typeof p === "object"; }).map(function (p) {
          return { x: num(p.x, 0, 100, 50), y: num(p.y, 0, 100, 50), title: str(p.title, 200), titleRt: rtt(str(p.title, 200), p.titleRt, 200), blocks: pointBlocks(p), icon: iconName(p.icon), color: hex(p.color) || "#1a73c9" };
        });
        return o;
      case "infographic":
        o.k = "infographic"; o.type = INFO_TYPES.indexOf(e.type) >= 0 ? e.type : "hpanels";
        o.title = str(e.title, 200); o.titleRt = rtt(o.title, e.titleRt, 200); o.must = e.mustView === true;
        var at = ["none", "appear", "fade", "slide", "zoom"].indexOf(e.animType) >= 0 ? e.animType : (e.anim === false ? "none" : "slide");
        if (at === "none") { o.noanim = 1; } else if (at !== "slide") { o.at = at; }
        if (at !== "none" && isFinite(Number(e.animSec)) && e.animSec !== null && e.animSec !== "") { var as0 = Math.round(num(e.animSec, 0.2, 3, 0.5) * 10) / 10; if (as0 !== 0.5) { o.as = as0; } }
        o.items = arr(e.items, 8).filter(function (it) { return it && typeof it === "object"; }).map(function (it) {
          var m = it.more && typeof it.more === "object" ? it.more : {};
          return { title: str(it.title, 200), titleRt: rtt(str(it.title, 200), it.titleRt, 200), body: str(it.body, 600), bodyRt: rtf(str(it.body, 600), it.bodyRt, 600), icon: iconName(it.icon), color: hex(it.color) || "#1a73c9", accent: hex(it.accent) || null,
            more: { title: str(m.title, 200), titleRt: rtt(str(m.title, 200), m.titleRt, 200), body: str(m.body, 3000), bodyRt: rtf(str(m.body, 3000), m.bodyRt, 3000), img: file(m.img), alt: m.dec === true ? "" : str(m.alt, 500), dec: m.dec === true ? 1 : undefined } };
        });
        if (!o.items.length) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }
        var bk = e.back && typeof e.back === "object" ? e.back : {};
        o.back = { mode: ["none", "color", "gradient", "image"].indexOf(bk.mode) >= 0 ? bk.mode : "none", color: hex(bk.color) || "#ffffff", color2: hex(bk.color2) || "#ffffff",
          img: bk.mode === "image" ? file(bk.img) : null, opacity: Math.round(num(bk.opacity, 0, 100, 100)) };
        if (o.back.mode === "image" && !o.back.img) { o.back.mode = "none"; }
        return o;
      case "steps":
        var sts = arr(e.items, 6).filter(function (it) { return it && typeof it === "object"; }).map(function (it) {
          var sb = str(it.body, 600), sx = str(it.ex, 1000), st0 = str(it.title, 120), sdt = str(it.dtitle, 120), sld = str(it.lead, 600);
          return { t: st0.trim(), tRt: st0 === st0.trim() ? rtt(st0, it.titleRt, 120) : undefined, b: sb, bRt: rtf(sb, it.bodyRt, 600), ic: iconName(it.icon), dt: sdt.trim(), dtRt: sdt === sdt.trim() ? rtt(sdt, it.dtitleRt, 120) : undefined,
            ld: sld.trim(), ldRt: sld === sld.trim() ? rtf(sld, it.leadRt, 600) : undefined, ex: sx, exRt: rtf(sx, it.exRt, 1000) };
        });
        if (sts.length < 2 || (Array.isArray(e.items) && e.items.length > 6) || sts.some(function (x) { return !x.t || !x.ex.trim(); })) { throw new Error("Pasos incompletos: necesita de 2 a 6 pasos, cada uno con título y ejemplo."); }
        o.k = "steps"; o.items = sts;
        var sey = str(e.eyebrow, 80).trim(), sti = str(e.title, 200).trim(), ssu = str(e.sub, 200).trim();
        if (sey) { o.ey = sey; } if (sti) { o.ti = sti; } if (ssu) { o.sub = ssu; }
        if (sti && sti === str(e.title, 200)) { var stiRt = rtt(sti, e.titleRt, 200); if (stiRt) { o.tiRt = stiRt; } }
        delete o.c;
        return o;
      case "decision":
        var dops0 = (Array.isArray(e.options) ? e.options : []).slice(0, 4).map(function (x) { var t0 = str(x && x.text, 300).trim(), dd = { text: t0, correct: !!(x && x.correct) }, r0 = rto(t0, x && x.textRt, 300); if (r0) { dd.textRt = r0; } return dd; });
        if (dops0.length < 2 || dops0.some(function (x) { return !x.text; })) { throw new Error("Decisión incompleta: necesita de 2 a 4 opciones con texto."); }
        o.k = "dec"; o.prompt = str(e.prompt, 1000); o.options = dops0;
        var dpr = rtf(o.prompt, e.promptRt, 1000); if (dpr) { o.promptRt = dpr; }
        var sub0 = str(e.sub, 200).trim(); if (sub0) { o.sub = sub0; }
        delete o.c;
        return o;
      case "quiz":
        var opts = (e.options || []).slice(0, 8).map(function (x) { var qq = { text: str(x && x.text, 500), correct: !!(x && x.correct) }, r1 = rto(qq.text, x && x.textRt, 500); if (r1) { qq.textRt = r1; } return qq; }).filter(function (x) { return x.text.trim() !== ""; });
        if (opts.length < 2 || opts.filter(function (x) { return x.correct; }).length !== 1) { throw new Error("Pregunta incompleta: necesita al menos dos opciones y una correcta."); }
        o.k = "quiz"; o.prompt = str(e.prompt, 1000); o.options = opts; o.fbOk = str(e.fbOk, 1000); o.fbKo = str(e.fbKo, 1000);
        o.promptRt = rtf(o.prompt, e.promptRt, 1000); o.fbOkRt = rtf(o.fbOk, e.fbOkRt, 1000); o.fbKoRt = rtf(o.fbKo, e.fbKoRt, 1000);
        if (e.graded === false) { o.ng = 1; }
        return o;
    }
    return { x: o.x, y: o.y, w: o.w, h: o.h };
  }

  function isDecP(s) { return !!s && (s.type === "decision" || (s.type === "layout" && typeof s.dc === "number")); }
  function decOfP(s) { return s.type === "decision" ? s : s.cells[s.dc]; }
  function linkBranches(out) {
    var i = 0;
    while (i < out.length) {
      var s = out[i];
      if (!isDecP(s)) { delete s.bo; i++; continue; }
      delete s.bo;
      var n = decOfP(s).options.length, j = i + 1, last = 0, cnt = [0, 0, 0, 0];
      while (j < out.length && !isDecP(out[j]) && out[j].type !== "result" && typeof out[j].bo === "number" && out[j].bo >= last && out[j].bo < n && ++cnt[out[j].bo] <= 5) {
        var b = out[j]; last = b.bo;
        if (b.type === "question") { b.ng = 1; }
        if (b.type === "layout") { b.cells.forEach(function (c) { if (c.k === "quiz") { c.ng = 1; } }); }
        j++;
      }
      i = j;
    }
  }
  function finalQuiz(out, mode) {
    var fq = mode === "quiz" ? out.filter(function (s) { return s.type === "question" && s.fq === 1 && s.bo == null && !s.pt; }) : [];
    var intro = out.filter(function (s) { return s.type === "qintro"; })[0] || { type: "qintro", title: "", text: "" };
    var rest = out.filter(function (s) { return s.type !== "qintro" && fq.indexOf(s) < 0; });
    rest.forEach(function (s) {
      delete s.fq;
      if (s.type === "question") { s.ng = 1; }
      if (s.type === "layout") { s.cells.forEach(function (c) { if (c.k === "quiz") { c.ng = 1; } }); }
    });
    fq.forEach(function (s) { delete s.ng; });
    var fins = fq.length ? rest.filter(function (s) { return s.fin === 1; }).slice(0, 1) : [];
    out.forEach(function (s) { delete s.fin; });
    if (fins.length) { rest = rest.filter(function (s) { return fins.indexOf(s) < 0; }); }
    return fq.length ? rest.concat([intro], fq, fins) : rest;
  }
  function pretestBlock(out, pre) {
    var pq = out.filter(function (s) { return s.type === "question" && s.pt === 1; });
    var fxi = out.filter(function (s) { return s.type === "index" && s.fx === 1; })[0] || null;
    var fxAt = fxi ? out.indexOf(fxi) : -1;
    if (fxi && fxAt > 1) { delete fxi.fx; fxi = null; }
    if (fxi) { out = out.filter(function (s) { return s !== fxi; }); }
    var rest = out.filter(function (s) { return s.type !== "ptintro" && s.type !== "itin" && pq.indexOf(s) < 0; });
    if (!pq.length) { pre.off = true; if (fxi) { rest.splice(fxAt, 0, fxi); } return rest; }
    var intro = out.filter(function (s) { return s.type === "ptintro"; })[0] || { type: "ptintro", title: "", text: "" };
    pq.forEach(function (s) { s.ng = 1; delete s.fq; });
    var itin = out.filter(function (s) { return s.type === "itin"; })[0] || { type: "itin" };
    var ii = out.indexOf(intro), lead = pre.af && ii === 1 && rest[0] === out[0] && out[0].type !== "question" ? out[0] : null;
    var fxs = fxi ? [fxi] : [];
    if (lead) { rest = rest.slice(1); delete lead.sec; return [lead].concat(fxs, [intro], pq, [itin], rest); }
    return fxs.concat([intro], pq, [itin], rest);
  }
  function gradedSlide(s) { return (s.type === "question" && !s.ng) || (s.type === "game" && s.gr === 1) || (s.type === "layout" && s.cells.some(function (c) { return c.k === "quiz" && !c.ng; })); }
  function parseCloze(t) {
    var segs = [], blanks = [], re = /\[([^\[\]\n]{1,120})\]/g, m, last = 0;
    while ((m = re.exec(t)) && blanks.length < 20) {
      var alts = m[1].split("|").map(function (x) { return x.replace(/\s+/g, " ").trim().slice(0, 100); }).filter(Boolean).slice(0, 5);
      if (!alts.length) { continue; }
      segs.push(t.slice(last, m.index)); blanks.push(alts); last = re.lastIndex;
    }
    segs.push(t.slice(last));
    return { segs: segs, blanks: blanks };
  }
  function normEx(s) {
    var t = s.qtype, qo = { type: "question", qtype: t, prompt: str(s.prompt, 1000), options: [], fbOk: str(s.fbOk, 1000), fbKo: str(s.fbKo, 1000), tries: clampInt(s.tries, 1, 10, 2) };
    var side = function (o, tk, ik, max) { var x = { t: str(o && o[tk], max).replace(/\s+/g, " ").trim() }, r = imgRef(o && o[ik]); if (r) { x.i = r; } return x; };
    if (t === "cloze") {
      var pc = parseCloze(str(s.text, 3000));
      if (!pc.blanks.length) { throw new Error("Rellenar huecos incompleto: pon al menos un hueco entre [corchetes]."); }
      qo.segs = pc.segs; qo.blanks = pc.blanks;
      qo.mode = ["drag", "select", "write"].indexOf(s.mode) >= 0 ? s.mode : "drag";
      var ds = (Array.isArray(s.distract) ? s.distract : String(s.distract == null ? "" : s.distract).split(",")).map(function (x) { return str(x, 100).replace(/\s+/g, " ").trim(); }).filter(Boolean).slice(0, 10);
      qo.words = pc.blanks.map(function (b) { return b[0]; }).concat(qo.mode === "write" ? [] : ds);
      if (s.mix !== false) { qo.mix = 1; }
      if (s.loose === true && qo.mode === "write") { qo.loose = 1; }
      if (s.part === true) { qo.part = 1; }
    } else if (t === "order") {
      var it = (Array.isArray(s.items) ? s.items : []).slice(0, 8).map(function (o) { var x = side(o, "text", "img", 300); return x.i ? { text: x.t, img: x.i } : { text: x.t }; }).filter(function (x) { return x.text || x.img; });
      if (it.length < 3) { throw new Error("Ordenar incompleto: necesita de 3 a 8 elementos con texto o imagen."); }
      if (it.some(function (x) { return !x.text && !x.img.alt; })) { throw new Error("Ordenar incompleto: un elemento que es solo una imagen necesita su texto alternativo."); }
      qo.items = it;
      if (s.part === true) { qo.part = 1; }
    } else {
      var pr = (Array.isArray(s.pairs) ? s.pairs : []).slice(0, 8).map(function (o) { var l = side(o, "l", "li", 300), r = side(o, "r", "ri", 300), x = { l: l.t, r: r.t }; if (l.i) { x.li = l.i; } if (r.i) { x.ri = r.i; } return x; }).filter(function (x) { return x.l || x.li || x.r || x.ri; });
      if (pr.length < 2) { throw new Error("Relacionar incompleto: necesita de 2 a 8 parejas."); }
      if (pr.some(function (x) { return !(x.l || (x.li && x.li.alt)) || !(x.r || (x.ri && x.ri.alt)); })) { throw new Error("Relacionar incompleto: cada lado de cada pareja necesita texto o una imagen con texto alternativo."); }
      qo.pairs = pr;
      qo.mode = s.mode === "box" ? "box" : "lines";
      if (s.part === true) { qo.part = 1; }
    }
    return qo;
  }
  var NO_END = false, QD_OK = ["right", "left", "top", "card"];
  var COVER_D = ["full", "side", "theme", "center", "band", "card"], IX_D = ["grid", "list", "cards", "steps", "side"];
  var GLANG = "es";
  function normGame(s) {
    var g = { type: "game", g: s.g === "c" ? "c" : s.g === "d" ? "d" : "r", title: str(s.title, 200).trim() };
    g.r = clampInt(s.radius, 0, 40, 12);
    var fo = s.fondo && /^fondo-[0-9]{2}(-[0-9a-f]{6})?$/.test(String(s.fondo.key)) && (s.fondo.blob ? s.fondo.blob.type === "image/svg+xml" : true) ? file(s.fondo) : null, bi = fo ? null : file(s.bgImg);
    if (fo) { fo.ext = "svg"; g.fondo = fo; } else if (bi) { g.bgImg = bi; if (s.veil && typeof s.veil === "object" && +s.veil.a > 0) { g.veil = [s.veil.dark ? 1 : 0, Math.round(Math.max(0, Math.min(0.9, +s.veil.a)) * 100) / 100]; } }
    if (s.gr === 1 && s.bo == null) { g.gr = 1; g.gp = clampInt(s.gp, 1, 100, 70); }
    var ok = function (x) { return x && typeof x === "object" && !Array.isArray(x); }, one = function (v, n) { return str(typeof v === "string" ? v : "", n).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim(); };
    if (g.g === "d") {
      var its2 = arr(s.it, 20).filter(ok).map(function (x) {
        var it = { t: one(x.t, 300), s: x.s === 1 ? 1 : 0 };
        if (!it.t || (x.s !== 0 && x.s !== 1)) { throw new Error("Desliza incompleto: cada tarjeta necesita su frase y su lado correcto."); }
        var im = imgRef(x.img); if (im) { it.img = im; }
        return it;
      });
      if (!its2.length || (Array.isArray(s.it) && s.it.length > 20)) { throw new Error("Desliza incompleto: necesita de 1 a 20 tarjetas."); }
      var sn = arr(s.sn, 2).map(function (t) { return one(t, 24); });
      if (sn.length !== 2 || !sn[0] || !sn[1]) { throw new Error("Desliza incompleto: los dos lados necesitan nombre."); }
      g.sn = sn; if (s.sh === 1) { g.sh = 1; } g.it = its2;
      return g;
    }
    if (g.g === "r") {
      var AB = GLANG !== "es" ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ", seen = {};
      var its = arr(s.it, 27).filter(ok).map(function (x) {
        var l = typeof x.l === "string" && x.l.length === 1 && AB.indexOf(x.l) >= 0 ? x.l : "", it = { l: l, d: one(x.d, 500), a: one(x.a, 80) };
        if (!l || seen[l] || !it.d || !it.a) { throw new Error("Rosco incompleto: cada letra necesita una letra distinta, su definición y su respuesta."); }
        seen[l] = 1;
        if (x.c === 1) { it.c = 1; }
        var v = arr(x.v, 10).map(function (w) { return one(w, 80); }).filter(Boolean); if (v.length) { it.v = v; }
        var hh = one(x.h, 300); if (hh) { it.h = hh; }
        var im = imgRef(x.img); if (im) { it.img = im; }
        return it;
      });
      if (!its.length || (Array.isArray(s.it) && s.it.length > 27)) { throw new Error("Rosco incompleto: necesita de 1 a 27 letras."); }
      its.sort(function (a, b) { return AB.indexOf(a.l) - AB.indexOf(b.l); });
      g.it = its; g.tr = clampInt(s.tr, 1, 3, 2); if (s.ty === 1) { g.ty = 1; }
      return g;
    }
    var lvs = arr(s.lv, 15).filter(ok).map(function (x) {
      var o = arr(x.o, 4).map(function (t) { return one(t, 200); }), q = { q: one(x.q, 500), o: o, k: clampInt(x.k, 0, 3, -1), d: clampInt(x.d, 0, 2, 1) };
      if (!q.q || o.length !== 4 || o.some(function (t) { return !t; }) || q.k < 0 || x.k !== q.k) { throw new Error("Concurso incompleto: cada nivel necesita la pregunta, cuatro respuestas con texto y la correcta."); }
      var e = one(x.e, 600); if (e) { q.e = e; }
      var im2 = imgRef(x.img); if (im2) { q.img = im2; }
      var c = one(x.c, 400); if (c) { q.c = c; }
      if (typeof x.rv === "number" && x.rv === Math.floor(x.rv) && x.rv >= 0 && x.rv < 200) { q.rv = x.rv; q.rvn = one(x.rvn, 120); }
      return q;
    });
    if ([5, 10, 15].indexOf(lvs.length) < 0 || (Array.isArray(s.lv) && s.lv.length !== lvs.length)) { throw new Error("Concurso incompleto: necesita 5, 10 o 15 niveles."); }
    g.lv = lvs;
    var sf = arr(s.sf, 3).filter(function (n, i2, all) { return typeof n === "number" && n === Math.floor(n) && n >= 1 && n < lvs.length && all.indexOf(n) === i2; }).sort(function (a, b) { return a - b; });
    if (sf.length) { g.sf = sf; }
    if (s.of === "e") { g.of = "e"; }
    if (s.pq === 1 && !g.gr) { g.pq = 1; }
    if (s.l5 === 1) { g.l5 = 1; } if (s.lc === 1 && lvs.some(function (x) { return !!x.c; })) { g.lc = 1; } if (s.la === 1) { g.la = 1; }
    return g;
  }
  function talkEls(x, o) {
    var n3 = function (v, a, b, d) { return Math.round(num(v, a, b, d) * 1000) / 1000; }, es = [];
    arr(x.el, 8).forEach(function (p) { if (!p || typeof p !== "object") { return; } var im = arr(p.im, 12).map(imgRef).filter(Boolean); if (im.length) { var q = { x: n3(p.x, 0, 1, 0.5), y: n3(p.y, 0, 1, 1), s: n3(p.s, 0.05, 1.5, 0.8), im: im }; if (p.fl === 1) { q.fl = 1; } if (typeof p.w === "number" && p.w === Math.floor(p.w) && p.w >= 0 && p.w < 80) { q.w = p.w; } es.push(q); } });
    if (es.length) { o.el = es; o.bo = clampInt(x.bo, 0, es.length, es.length); }
  }
  function normTalk(s) {
    var one = function (v, n) { return str(typeof v === "string" ? v : "", n).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim(); }, ok = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
    var ent = function (v, a, b) { return typeof v === "number" && v === Math.floor(v) && v >= a && v <= b; }, bad = function () { throw new Error("Conversación no válida."); };
    var sc = arr(s.sc, 400), n = sc.length, pp = arr(s.pp, 80).map(function (p) { return one(p, 60); }), ph = arr(s.ph, 400).map(function (x) { var im = ok(x) ? imgRef(x.img) : null, o = {}; if (im) { o.img = im; if (x.cut === 1) { o.cut = 1; } } if (ok(x)) { talkEls(x, o); } return o; });
    if (!n || !ph.length || !sc.every(ok)) { bad(); }
    return { type: "talk", ar: Math.round(num(s.ar, 1.2, 2, 16 / 9) * 10000) / 10000, pp: pp, ph: ph, ss: sc.map(function (x, k) {
      var o = { f: clampInt(x.f, 0, ph.length - 1, 0), it: arr(x.it, 400).filter(ok).map(function (y) {
        if (Array.isArray(y.r)) { if (!y.r.length || y.r.length > 4 || !y.r.every(function (z) { return ok(z) && ent(z.to, k + 1, n - 1); })) { bad(); } return { q: one(y.q, 300), r: y.r.map(function (z) { return { t: one(z.t, 300), to: z.to }; }) }; }
        var l = { w: clampInt(y.w, 0, Math.max(0, pp.length - 1), 0), t: one(y.t, 600), p: [0, 1, 2, 3].map(function (i) { return Math.round(num(Array.isArray(y.p) ? y.p[i] : 0, 0, 1, 0) * 1000) / 1000; }) }, au = attFile(y.au, ["mp3", "m4a", "wav"]); if (au) { l.au = au; } else if (y.v === 1 || y.v === 2) { l.v = y.v; if (Array.isArray(y.vn) && typeof y.vn[0] === "string" && typeof y.vn[1] === "string" && /^[a-z]{2,3}([-_][A-Za-z0-9]{2,8}){0,3}$/i.test(y.vn[1])) { var vn0 = one(y.vn[0], 120); if (vn0) { l.vn = [vn0, y.vn[1].slice(0, 35)]; } } }    if (Array.isArray(y.ca)) { l.ca = y.ca.slice(0, 8).map(function (v) { return clampInt(v, 0, 11, 0); }); } if (y.np === 1) { l.np = 1; } return l;
      }) };
      if (Array.isArray(x.up)) { if (!ent(x.up[0], 0, k - 1) || !ent(x.up[1], 1, 400)) { bad(); } o.up = [x.up[0], x.up[1]]; }
      if (x.v === "b" || x.v === "m" || x.v === "x") { o.v = x.v; } var y2 = one(x.y, 600); if (y2) { o.y = y2; } return o;
    }) };
  }
  function normalizeSlides(slides, single, mode, pre, evN, shuf) {
    var out = [];
    slides.forEach(function (s) {
      var before = out.length;
      normalizeOne(s);
      if (out.length > before && s && typeof s === "object") {
        var last = out[out.length - 1];
        if (typeof s.name === "string" && s.name.trim()) { last.nm = str(s.name, 300).trim(); }
        if (s.tb1 === 1) { last.tb1 = 1; }
        if (Array.isArray(s.tc)) { last.tc = s.tc.filter(function (v) { return typeof v === "number" && v >= 0 && v < 60; }); }
        if (s.tp === 1) { last.tp = 1; if (Array.isArray(s.tn)) { last.tn = s.tn.filter(function (v) { return typeof v === "number" && v >= 0 && v < 60 && v === Math.floor(v); }); } }
        if (typeof s.secIdx === "number" && s.secIdx >= 0 && s.secIdx < 200) { last.sc = Math.floor(s.secIdx); }
        if (typeof s.bo === "number" && s.bo >= 0 && s.bo <= 3 && !isDecP(last) && last.type !== "result" && last.type !== "index") { last.bo = Math.floor(s.bo); }
        if (s.fin === 1 && mode === "quiz" && (last.type === "image" || last.type === "layout")) { last.fin = 1; }
      }
    });
    linkBranches(out);
    if (mode && !single) { out = finalQuiz(out, mode); }
    if (pre && !single) { out = pretestBlock(out, pre); }
    function normalizeOne(s) {
      if (s && s.type === "question") {
        var qo, qtype = s.qtype === "multiple" || s.qtype === "truefalse" ? s.qtype : "single";
        if (s.qtype === "cloze" || s.qtype === "order" || s.qtype === "match") { qtype = s.qtype; qo = normEx(s); } else {
        var opts = (s.options || []).slice(0, 10).map(function (o) {
          var x = { text: str(o && o.text, 500), correct: !!(o && o.correct) }, oi = qtype !== "truefalse" && o && imgRef(o.img), xr = qtype !== "truefalse" && o ? rto(x.text, o.textRt, 500) : null;
          if (xr) { x.textRt = xr; }
          if (oi) { x.img = oi; }
          return x;
        }).filter(function (o) { return o.text.trim() !== "" || !!o.img; });
        if (opts.some(function (o) { return !o.text.trim() && !String(o.img.alt || "").trim(); })) { throw new Error("Pregunta incompleta: una opción que es solo una imagen necesita su texto alternativo."); }
        if (opts.length < 2 || !opts.some(function (o) { return o.correct; })) {
          throw new Error("Pregunta incompleta: necesita al menos dos opciones y una correcta.");
        }
        qo = { type: "question", qtype: qtype, prompt: str(s.prompt, 1000), options: opts,
          fbOk: str(s.fbOk, 1000), fbKo: str(s.fbKo, 1000) };
        }
        ["prompt", "fbOk", "fbKo"].forEach(function (k) { var r = rtf(qo[k], s[k + "Rt"], 1000); if (r) { qo[k + "Rt"] = r; } });
        ["img", "fbOkImg", "fbKoImg"].forEach(function (k) { var r = imgRef(s[k]); if (r) { qo[k] = r; } });
        if (qo.img && QD_OK.indexOf(s.qd) >= 0) { qo.qd = s.qd; }
        if (s.graded === false) { qo.ng = 1; }
        if (mode === "quiz" && s.fq === true) { qo.fq = 1; }
        if (qtype !== "truefalse" && opts && (s.shuffleAnswers === true || (s.shuffleAnswers == null && shuf && mode === "quiz" && s.fq === true))) { qo.sa = 1; }
        if (pre && s.pt === true && s.bo == null) { qo.pt = 1; }
        if (evN > 0 && typeof s.ev === "number" && s.ev >= 0 && s.ev < evN && s.ev === Math.floor(s.ev) && (s.pt === true ? !!pre : mode === "quiz" && s.fq === true)) { qo.ev = s.ev; }
        out.push(qo);
      } else if (s && s.type === "qintro") {
        if (mode === "quiz") { out.push({ type: "qintro", title: str(s.title, 200), text: str(s.text, 2000) }); }
      } else if (s && (s.type === "ptintro" || s.type === "itin")) {
        if (pre) { out.push(s.type === "itin" ? { type: "itin" } : { type: "ptintro", title: str(s.title, 200), text: str(s.text, 2000) }); }
      } else if (s && s.type === "cover") {
        var cvo = { type: "cover", d: COVER_D.indexOf(s.d) >= 0 ? s.d : "full", title: str(s.title, 200).trim(), kick: str(s.kick, 80).trim(), sub: str(s.sub, 300).trim() };
        var cvi = imgRef(s.img); if (cvi) { cvo.img = cvi; }
        if (!cvo.kick) { delete cvo.kick; } if (!cvo.sub) { delete cvo.sub; }
        out.push(cvo);
      } else if (s && s.type === "game") {
        out.push(normGame(s));
      } else if (s && s.type === "talk") {
        out.push(normTalk(s));
      } else if (s && s.type === "index") {
        out.push(s.fx === 1 ? { type: "index", fx: 1 } : { type: "index" });
      } else if (s && s.type === "decision") {
        var dops = (Array.isArray(s.options) ? s.options : []).slice(0, 4).map(function (o) { var t1 = str(o && o.text, 300).trim(), d1 = { text: t1, correct: !!(o && o.correct) }, r2 = rto(t1, o && o.textRt, 300); if (r2) { d1.textRt = r2; } return d1; });
        if (dops.length < 2 || dops.some(function (o) { return !o.text; })) { throw new Error("Decisión incompleta: necesita de 2 a 4 opciones con texto."); }
        var dso = { type: "decision", prompt: str(s.prompt, 1000), options: dops }, dsr = rtf(dso.prompt, s.promptRt, 1000); if (dsr) { dso.promptRt = dsr; }
        out.push(dso);
      } else if (s && s.type === "result") {
        var ro = { type: "result", passTitle: str(s.passTitle, 200), passMsg: str(s.passMsg, 1000),
          failTitle: str(s.failTitle, 200), failMsg: str(s.failMsg, 1000) };
        if (s.credit) { ro.credit = str(s.credit, 300); }
        if (s.d === "image" || s.d === "minimal") { ro.d = s.d; }
        else if (s.e2 === 1 && mode === "quiz") { ro.e2 = 1; }
        ["passImg", "failImg"].forEach(function (k) { var r = imgRef(s[k]); if (r) { ro[k] = r; } });
        out.push(ro);
      } else if (s && s.type === "layout") {
        var cells = (s.cells || []).slice(0, 8).map(normalizeCell).filter(Boolean), dc = -1;
        cells.forEach(function (c, ci) { if (c.k === "dec") { if (dc < 0) { dc = ci; } else { cells[ci] = { x: c.x, y: c.y, w: c.w, h: c.h }; } } });
        if (cells.length) {
          var vl = s.veil && typeof s.veil === "object" ? { dark: !!s.veil.dark, a: Math.max(0, Math.min(0.9, Number(s.veil.a) || 0)) } : null;
          var fwp = s.fondo && s.fondo.ext === "webp";
          var fo = s.fondo && /^fondo-[0-9]{2}(-[0-9a-f]{6})?$/.test(String(s.fondo.key)) && (s.fondo.blob ? s.fondo.blob.type === (fwp ? "image/webp" : "image/svg+xml") : true) ? file(s.fondo) : null;
          if (fo) { fo.ext = fwp ? "webp" : "svg"; }
          var fil = null;
          if (fo && fwp && s.fil && typeof s.fil === "object") {
            var fm = s.fil.m === "c" ? "c" : (Array.isArray(s.fil.m) && s.fil.m.length === 4 ? s.fil.m.map(function (v) { return Math.round(Math.max(0, Math.min(1, frac(v))) * 10000) / 10000; }) : null);
            var ff = Array.isArray(s.fil.f) && s.fil.f.length === 2 ? s.fil.f.map(function (v) { return Math.round(Math.max(0, Math.min(1, frac(v))) * 10000) / 10000; }) : [0.5, 0.5];
            var fr2 = +s.fil.r > 0.5 && +s.fil.r < 4 ? Math.round(+s.fil.r * 10000) / 10000 : 16 / 9;
            if (fm && (fm === "c" || (fm[2] > 0.02 && fm[3] > 0.02))) { fil = { m: fm, f: ff, r: fr2 }; var fzc = hex(s.fil.c); if (fzc) { fil.c = fzc; } if (Array.isArray(s.fil.z) && s.fil.z.length === 4) { fil.z = s.fil.z.map(function (v) { return Math.round(Math.max(0, Math.min(0.45, frac(v))) * 1000) / 1000; }); } }
          }
          out.push({ type: "layout", cells: cells, bg: hex(s.bg), bgImg: fo ? null : file(s.bgImg), fondo: fo, veil: vl, r: clampInt(s.radius, 0, 40, 12) });
          if (fil) { out[out.length - 1].fil = fil; }
          if (dc >= 0) { out[out.length - 1].dc = dc; }
        }
      } else if (s && (s.blob || s.url)) {
        out.push({ type: "image", blob: s.blob, url: s.url, ext: s.ext, text: s.text, desc: str(s.desc, 1000).trim(), media: normalizeMedia(s.media), links: normalizeLinks(s.links) });
        if (s.tp === 1 && validHex(s.bc)) { out[out.length - 1].bc = s.bc; var bif = s.bi ? file(s.bi) : null; if (bif) { out[out.length - 1].bi = bif; } }
        var im0 = out[out.length - 1]; im0.tb = pgClean(s.blocks) || pgLinks(pgParse(s.text), im0.links);
        var frf = s.fr ? file(s.fr) : null; if (frf) { out[out.length - 1].fr = frf; out[out.length - 1].frr = clampInt(s.frr, 0, 40, 12); }
      }
    }
    var result = out.filter(function (s) { return s.type === "result"; })[0];
    out = out.filter(function (s) { return s.type !== "result"; });
    var hasQuestions = out.some(gradedSlide);
    if (result) { out.push(result); }
    else if (NO_END && mode !== "quiz" && !hasQuestions) {  }
    else if ((hasQuestions || mode) && !single) { out.push({ type: "result", passTitle: "", passMsg: "", failTitle: "", failMsg: "" }); }
    var graded = 0, ptn = 0;
    out.forEach(function (s) { if (s.type === "question") { if (s.pt) { ptn++; } else { graded++; } } if (s.type === "layout") { s.cells.forEach(function (c) { if (c.k === "quiz") { graded++; } }); } });
    if (graded > 100) { throw new Error("El curso tiene más de 100 preguntas. El máximo es 100."); }
    if (ptn > 80) { throw new Error("El cuestionario inicial tiene más de 80 preguntas. El máximo es 80."); }
    return out;
  }

  function mediaData(m, mk, mediaOf) {
    var o2 = { title: m.title };
    if (m.loop) { o2.loop = 1; }
    if (m.tr) { o2.tr = m.tr; }
    if (m.type === "embed") { o2.t = "e"; o2.url = m.url; o2.page = m.page; o2.provider = m.provider; return o2; }
    if (m.required) { o2.req = 1; }
    var f = mediaOf(m, mk);
    o2.t = "v"; o2.src = f.src; o2.type = m.ext === "webm" ? "video/webm" : "video/mp4";
    if (f.track) { o2.track = f.track; }
    if (f.poster) { o2.poster = f.poster; }
    if (m.vx) { o2.vx = m.vx; }
    return o2;
  }
  function onColor(bg) { return contrast(bg, "#ffffff") >= contrast(bg, "#141414") ? "#ffffff" : "#141414"; }
  function igEnds(c, fg) {
    var a = lighten(c, 0.035), b = darken(c, 0.965);
    return [contrast(a, fg) >= 4.6 ? a : c, contrast(b, fg) >= 4.6 ? b : c];
  }
  function lighten(hex, t) {
    return "#" + [1, 3, 5].map(function (i) { var v = Math.round(parseInt(hex.substr(i, 2), 16) * (1 - t) + 255 * t); return (v < 16 ? "0" : "") + v.toString(16); }).join("");
  }
  function numOn(c, bg, fg) { var g = 0; while (contrast(c, bg) < 4.5 && g++ < 30) { c = mixHex(c, fg, 0.12); } return contrast(c, bg) < 4.5 ? fg : c; }
  function textOnWhite(c) { var g = 0; while (contrast(c, "#fbf9f2") < 4.6 && g++ < 20) { c = darken(c, 0.85); } return c; }
  function usesEndQ(data) { return data.cm === "quiz" && (data.qe === 1 || data.qe === 2 || data.slides.some(function (s) { return s.type === "result" && (s.d === "image" || s.d === "minimal" || s.e2 === 1); })); }
  function themed(s) { return s.type === "layout" || s.type === "game"; }
  function usesGames(data) { return data.slides.some(function (s) { return s.type === "game"; }); }
  function usesDz(data) { return data.slides.some(function (s) { return s.type === "game" && s.g === "d"; }); }
  function usesAnim(data) { return !!data.atr || data.slides.some(function (s) { return (s.cells || []).some(function (c) { return !!c.an; }); }); }
  function courseData(L, slides, srcOf, o, mediaOf, imgOf, attOf) {
    var data = { icons: o.icons, v: VERSION, labels: L, lang: o.lang, aspect: o.aspect, hasText: false, passScore: o.passScore, attempts: o.attempts,
      nav: o.nav === "seq" ? "seq" : "free", a11y: !!o.a11y, slides: [] };
    if (o.keep === "best") { data.keep = "best"; }
    if (o.completion) { data.cm = o.completion; if (o.completion === "quiz") { if (o.shuffle) { data.shuf = 1; } if (!o.showCorrect) { data.hideOk = 1; } } }
    if (o.menu) { data.menu = 1; if (o.secs.length) { data.secs = o.secs; } }
    if (o.pre) { data.pre = { p: o.pre.p, n: o.pre.n, x: o.pre.x }; if (o.pre.ok === 1) { data.pre.ok = 1; } if (o.pre.ic.some(Boolean)) { data.pre.ic = o.pre.ic; } if (!data.secs) { data.secs = o.secs; } }
    if (!o.pre && o.six) { data.six = { n: o.six.n }; if (o.six.ic.some(Boolean)) { data.six.ic = o.six.ic; } if (!data.secs) { data.secs = o.secs; } }
    if (o.resume === "go") { data.rs = "go"; }
    if (o.pb && o.pb !== "pct") { data.pb = o.pb; }
    if (o.vt) { data.vt = { n: o.vn }; if (o.vm) { data.vt.m = 1; } if (!data.secs) { data.secs = o.secs; } }
    if (o.ix && data.cm === "quiz") { data.ix = 1; }
    if (o.qe) { data.qe = o.qe; }
    if (o.atr) { data.atr = o.atr; }
    if (o.dur) { data.dur = o.dur; } if (o.ixd) { data.ixd = o.ixd; } if (o.ixs === false) { data.ixs = 0; }
    if (o.en === "normal") { data.en = "n"; } else if (o.en === "a11y") { data.en = "a"; }
    var mk = 0, ik = 0, ak = 0;
    function pic(r) {
      if (!r) { return null; }
      ik++;
      var o2 = { src: imgOf(r.f, ik), alt: r.alt, fit: r.fit, fx: r.fx, fy: r.fy };
      if (r.dec) { o2.dec = 1; }
      if (r.w && r.h) { o2.w = r.w; o2.h = r.h; }
      if (r.z > 1) { o2.z = r.z; }
      return o2;
    }
    slides.forEach(function (s, k) {
      if (s.type === "layout") {
        var ls = { type: "layout", r: s.r, cells: [], text: "" };
        if (s.nm) { ls.nm = s.nm; } if (s.sc != null) { ls.sc = s.sc; } if (s.bo != null) { ls.bo = s.bo; }
        if (s.dc != null) { ls.dc = s.dc; }
        if (s.tp) { ls.tp = 1; if (s.tn) { ls.tn = s.tn; } } if (s.tb1) { ls.tb1 = 1; } if (s.tc) { ls.tc = s.tc; }
        if (s.bg) { ls.bg = s.bg; }
        if (s.fondo) { ik++; ls.bgSrc = imgOf(s.fondo, ik); ls.fpre = 1; if (s.fil) { ls.fil = s.fil; } }
        else if (s.bgImg) { ik++; ls.bgSrc = imgOf(s.bgImg, ik); if (s.veil && s.veil.a > 0) { ls.veil = [s.veil.dark ? 1 : 0, Math.round(s.veil.a * 100) / 100]; } }
        s.cells.forEach(function (c) {
          var d = { x: c.x, y: c.y, w: c.w, h: c.h };
          if (c.k) {
            Object.keys(c).forEach(function (key) { if (["x", "y", "w", "h", "img", "media", "au", "fl", "poster"].indexOf(key) < 0) { d[key] = c[key]; } });
            if (c.img) { ik++; d.src = imgOf(c.img, ik); }
            if (c.k === "card") {
              ["front", "back"].forEach(function (f) { var fc = { title: c[f].title, body: c[f].body }; if (c[f].bodyRt) { fc.bodyRt = c[f].bodyRt; } if (c[f].titleRt) { fc.titleRt = c[f].titleRt; } if (c[f].img) { fc.img = pic(c[f].img); } if (c[f].fx) { fc.fx = c[f].fx; } d[f] = fc; });
            }
            if (c.k === "hotspots") {
              d.points = c.points.map(function (p) {
                var q = { x: p.x, y: p.y, title: p.title, icon: p.icon, color: p.color, fg: onColor(p.color) };
                if (p.titleRt) { q.titleRt = p.titleRt; }
                q.b = p.blocks.map(function (b) {
                  if (b.t === "text") { var x = { t: "t", body: b.body }; if (b.bodyRt) { x.bodyRt = b.bodyRt; } return x; }
                  if (b.t === "image") { ik++; var y = { t: "i", src: imgOf(b.img, ik), alt: b.alt }; if (b.dec) { y.dec = 1; } return y; }
                  if (b.t === "link") { return { t: "l", url: b.url, text: b.text }; }
                  if (b.media.type === "video") { mk++; }
                  return { t: "v", m: mediaData(b.media, mk, mediaOf) };
                });
                return q;
              });
            }
            if (c.k === "infographic") {
              d.items = c.items.map(function (it) {
                var fg = onColor(it.color);
                var ends = igEnds(it.color, fg);
                var q = { title: it.title, body: it.body, icon: it.icon, color: it.color, color1: ends[0], color2: ends[1], fg: fg, tc: textOnWhite(it.accent || it.color), tn: numOn(textOnWhite(it.accent || it.color), it.color, fg), more: { title: it.more.title, body: it.more.body } };
                if (it.bodyRt) { q.bodyRt = it.bodyRt; } if (it.more.bodyRt) { q.more.bodyRt = it.more.bodyRt; } if (it.titleRt) { q.titleRt = it.titleRt; } if (it.more.titleRt) { q.more.titleRt = it.more.titleRt; }
                if (it.accent) { q.au = 1; }
                if (it.more.img) { ik++; q.more.src = imgOf(it.more.img, ik); q.more.alt = it.more.alt; if (it.more.dec) { q.more.dec = 1; } }
                return q;
              });
              d.back = { mode: c.back.mode, color: c.back.color, color2: c.back.color2, opacity: c.back.opacity };
              if (c.back.img) { ik++; d.back.src = imgOf(c.back.img, ik); }
            }
            if (c.media) { if (c.media.type === "video") { mk++; } d.m = mediaData(c.media, mk, mediaOf); }
            if (c.k === "audio") { ak++; d.src = attOf("a", c.au, ak); if (c.poster) { ik++; d.cov = imgOf(c.poster, ik); } }
            if (c.k === "file") { ak++; d.src = attOf("f", c.fl, ak, c.fname); d.tl = FTYPES[c.ext][okLang(o.lang)] || FTYPES[c.ext].es; d.ix = FTYPES[c.ext].x; d.mt = FMIME[c.ext]; }
          }
          if (c.k && !d.an && o.ain) { d.an = o.ain; }
          if (!d.an) { delete d.ad; }
          ls.cells.push(d);
        });
        data.slides.push(ls);
        return;
      }
      if (s.type === "image") {
        var text = String(s.text || "").replace(/\s+\n/g, "\n").trim().slice(0, PG_MAX);
        if (text) { data.hasText = true; }
        var media = (s.media || []).map(function (m) {
          if (m.type === "video") { mk++; }
          var o2 = mediaData(m, mk, mediaOf);
          o2.x = m.x; o2.y = m.y; o2.w = m.w; o2.h = m.h;
          return o2;
        });
        var sd = { type: "image", src: srcOf(s, k), text: text };
        if (s.tb && s.tb.length) { sd.tb = s.tb; }
        if (s.desc) { sd.desc = s.desc; }
        if (s.nm) { sd.nm = s.nm; } if (s.sc != null) { sd.sc = s.sc; } if (s.bo != null) { sd.bo = s.bo; }
        if (media.length) { sd.media = media; }
        if (s.links && s.links.length) { sd.links = s.links; }
        if (s.fr) { ik++; sd.fr = imgOf(s.fr, ik); sd.frr = s.frr; }
        if (s.tc) { sd.tc = s.tc; } if (s.tp) { sd.tp = 1; if (s.tn) { sd.tn = s.tn; } } if (s.bc) { sd.bc = s.bc; if (s.bi) { ik++; sd.bi = imgOf(s.bi, ik); } }
        data.slides.push(sd);
      } else {
        var copy = {};
        Object.keys(s).forEach(function (key) { copy[key] = s[key]; });
        if (s.type === "question") {
          copy.options = s.options.map(function (o) { var x = { text: o.text, correct: o.correct }; if (o.textRt) { x.textRt = o.textRt; } if (o.img) { x.img = pic(o.img); } return x; });
          if (s.items) { copy.items = s.items.map(function (o) { return o.img ? { text: o.text, img: pic(o.img) } : { text: o.text }; }); }
          if (s.pairs) { copy.pairs = s.pairs.map(function (o) { var x = { l: o.l, r: o.r }; if (o.li) { x.li = pic(o.li); } if (o.ri) { x.ri = pic(o.ri); } return x; }); }
        }
        if (s.type === "game" && s.lv) { copy.lv = s.lv.map(function (x) { var y = {}; Object.keys(x).forEach(function (key) { y[key] = key === "img" ? pic(x.img) : x[key]; }); return y; }); }
        if (s.type === "game" && (s.fondo || s.bgImg)) { ik++; copy.bgSrc = imgOf(s.fondo || s.bgImg, ik); if (s.fondo) { copy.fpre = 1; } delete copy.fondo; delete copy.bgImg; }
        if (s.type === "game" && s.it) { copy.it = s.it.map(function (x) { var y = {}; Object.keys(x).forEach(function (key) { y[key] = key === "img" ? pic(x.img) : x[key]; }); return y; }); }
        ["img", "fbOkImg", "fbKoImg", "passImg", "failImg"].forEach(function (key) { if (s[key]) { copy[key] = pic(s[key]); } });
        if (s.type === "talk") {
          copy.ph = s.ph.map(function (x) { var y = {}; if (x.img) { y.img = pic(x.img); } if (x.cut) { y.cut = 1; } if (x.el) { y.el = x.el.map(function (e) { var z = { x: e.x, y: e.y, s: e.s, im: e.im.map(pic) }; if (e.fl) { z.fl = 1; } if (e.w != null) { z.w = e.w; } return z; }); y.bo = x.bo; } return y; });
          copy.ss = s.ss.map(function (x) { var y = {}; Object.keys(x).forEach(function (key) { y[key] = x[key]; }); y.it = x.it.map(function (l) { if (!l.au) { return l; } ak++; var z = { w: l.w, t: l.t, p: l.p, au: attOf("a", l.au, ak) }; if (l.ca) { z.ca = l.ca; } if (l.np) { z.np = 1; } return z; }); return y; });
        }
        data.slides.push(copy);
      }
    });
    if (o.tpl) {
      data.tp = { e: o.tpl.e.map(function (e) { var x = {}; Object.keys(e).forEach(function (key) { if (key !== "img") { x[key] = e[key]; } }); if (e.img) { ik++; x.s = imgOf(e.img, ik); } return x; }), z: o.tpl.z, sr: o.tpl.sr, bg: { c: o.tpl.bg.c } };
      if (o.tpl.bg.img) { ik++; data.tp.bg.src = imgOf(o.tpl.bg.img, ik); } if (o.tpl.own) { data.tp.own = o.tpl.own; }
      if (slides.some(function (s) { return s.tb1; })) { var ixp = ixObj(o.tpl.bg.c, (o.accent || "#1a73c9").toLowerCase()), ix1 = {}; Object.keys(ixp).forEach(function (n) { ix1["ix-" + n] = ixp[n]; }); data.tp.ix = ix1; }
    }
    if (PTX[o.lang]) { data.tx = PTX[o.lang]; if (!usesDz(data)) { data.tx = Object.assign({}, data.tx); delete data.tx.DZ; } }
    return data;
  }

  function validHex(v) { return typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v); }
  function cleanTpl(t) {
    if (!t || typeof t !== "object" || !Array.isArray(t.e)) { return null; }
    var fl = function (f) { return f && (f.blob || f.url) && /^(png|webp|jpg|gif|bmp)$/.test(String(f.ext)) ? f : null; }, n4 = function (v) { return Math.round(Math.max(0, Math.min(0.5, Number(v) || 0)) * 10000) / 10000; };
    var e = t.e.slice(0, 60).map(function (x) {
      x = x || {}; var r = function (v) { return Math.round(frac(v) * 100000) / 100000; }, o = { x: r(x.x), y: r(x.y), w: Math.max(0, r(x.w)), h: Math.max(0, r(x.h)) }, f = fl(x.img); if (f) { o.img = f; }
      if (x.b === 1) { o.b = 1; } if (x.big === 1) { o.g = 1; } if (x.nm === 1) { o.nm = 1; } if (x.n === 1) { o.n = 1; }
      if (typeof x.t === "string") { if (x.t) { o.t = str(x.t, 600); } o.c = validHex(x.c) ? x.c : "#141414"; if (validHex(x.bg)) { o.bg = x.bg; } if (x.bo === 1) { o.bo = 1; } o.al = x.al === "c" || x.al === "r" ? x.al : "l"; o.fs = Math.max(0.005, Math.min(0.5, Number(x.fs) || 0.03)); }
      return o;
    });
    var b = t.bg || {}, out = { e: e, z: Array.isArray(t.z) && t.z.length === 4 ? t.z.map(n4) : null, sr: (Array.isArray(t.sr) ? t.sr : []).slice(0, 60).map(function (x) { return str(x, 600).trim(); }).filter(Boolean).map(function (x) { return /[.!?…]$/.test(x) ? x : x + "."; }).join(" "), bg: { c: validHex(b.c) ? b.c : "#ffffff", img: fl(b.img) } };
    if (t.own === 1 || t.own === 2) { out.own = t.own; }
    return out;
  }
  function prepare(options) {
    var o = options || {};
    icons = cleanIcons(o.icons);
    var mode = o.completion === "quiz" || o.completion === "view" ? o.completion : null;
    var pt = o.pretest && typeof o.pretest === "object" ? o.pretest : null, nsec = clampInt(o.authorSections, 0, 200, 0);
    var pre = pt && mode && nsec > 0 ? { p: clampInt(pt.pct, 1, 100, 80), n: nsec,
      x: arr(pt.noSkip, 200).filter(function (v, i2, all) { return typeof v === "number" && v >= 0 && v < nsec && v === Math.floor(v) && all.indexOf(v) === i2; }),
      ic: Array.from({ length: nsec }, function (z, i2) { var v = arr(pt.icons, 200)[i2]; return typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v) ? v : null; }) } : null;
    if (pre && pt.after === true) { pre.af = true; }
    if (pre && pt.showOk === true) { pre.ok = 1; }
    NO_END = o.noEnd === true;
    GLANG = okLang(o.lang);
    var slides = normalizeSlides(o.slides || [], !!o.single, mode, pre, nsec, o.shuffle === true);
    NO_END = false;
    if (o.noEnd === true && !slides.some(gradedSlide)) { slides = slides.filter(function (sl) { return sl.type !== "result"; }); }
    var qe = mode === "quiz" && !o.single && slides.some(gradedSlide) ? (o.quizEnd === "off" ? 1 : o.quizEnd === "free" ? 2 : 0) : 0;
    if (qe) { slides = slides.filter(function (sl) { return sl.type !== "result"; }); }
    if (pre) { delete pre.af; }
    if (pre && pre.off) { pre = null; }
    var used = Object.create(null);
    slides.forEach(function (sl) { (sl.cells || []).forEach(function (c) { (c.points || c.items || []).forEach(function (x) { var ic = x.icon || x.ic; if (ic) { used[ic] = icons[ic]; } }); }); });
    if (pre) { pre.ic = pre.ic.map(function (n) { return n && icons[n] ? n : null; }); pre.ic.forEach(function (n) { if (n) { used[n] = icons[n]; } }); }
    var six = !pre && nsec > 0 && slides.some(function (sl) { return sl.type === "index" || (sl.type === "question" && typeof sl.ev === "number"); }) ? { n: nsec,
      ic: Array.from({ length: nsec }, function (z, i2) { var v = arr(o.sectionIcons, 200)[i2]; return typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v) && icons[v] ? v : null; }) } : null;
    if (six) { six.ic.forEach(function (n) { if (n) { used[n] = icons[n]; } }); }
    if (!slides.length) { throw new Error("No hay diapositivas"); }
    var lang = okLang(o.lang);
    var title = String(o.title || "Curso").trim().slice(0, 200) || "Curso";
    return {
      slides: slides, L: LABELS[lang],
      opts: { credits: Array.isArray(o.credits) ? o.credits.slice(0, 500) : [],
        title: title, lang: lang, idLang: LANGS.indexOf(o.idLang) >= 0 ? o.idLang : undefined, accent: validColor(o.accent), credit: o.credit !== false,
        passScore: clampInt(o.passScore, 0, 100, 80), attempts: clampInt(o.attempts, 0, 99, 0),
        aspect: Number(o.aspect) > 0.2 && Number(o.aspect) < 5 ? Number(o.aspect) : 0,
        completion: mode && slides.some(gradedSlide) ? "quiz" : mode, shuffle: o.shuffle === true, showCorrect: o.showCorrect !== false,
        nav: o.nav === "seq" ? "seq" : "free", a11y: o.a11y !== false, menu: o.menu === true, keep: o.keep === "best" ? "best" : "last", secs: Array.isArray(o.sections) ? o.sections.slice(0, 200).map(function (x) { return str(x, 80); }) : [],
        theme: slides.some(themed) ? cleanThemeOpt(o.theme, cleanUfonts(o.ufonts, o.theme)) : null, fonts: o.fonts || [],
        uf: slides.some(themed) ? cleanUfonts(o.ufonts, o.theme) : [],
        tpl: slides.some(function (sl) { return sl.tp === 1; }) ? cleanTpl(o.tpl) : null,
        icons: used, pre: pre, six: six, resume: o.resume === "go" ? "go" : "ask", vt: (o.flow === "vertical" || o.mobileVertical === true) && !o.single, vm: o.flow !== "vertical" && o.mobileVertical === true, vn: nsec,
        dur: Math.floor(Number(o.duration)) === Number(o.duration) && o.duration >= 1 && o.duration <= 600 ? Number(o.duration) : 0,
        ixd: IX_D.indexOf(o.ixDesign) >= 0 && o.ixDesign !== "grid" ? o.ixDesign : null, ixs: o.ixSeen !== false,
        qe: qe || 0,
        ix: o.lmsInter === true,
        ain: ANIM_IN.indexOf(o.animIn) >= 0 ? o.animIn : null, atr: ANIM_TR.indexOf(o.animTr) >= 0 ? o.animTr : null,
        en: o.a11y !== false && (o.entry === "normal" || o.entry === "a11y") ? o.entry : "ask", pb: typeof o.progressBar === "string" && /^(full|pct|line|ring|none)$/.test(o.progressBar) ? o.progressBar : "pct" }
    };
  }

  function buildPackage(options) {
    var JSZip = global.JSZip;
    if (!JSZip) { return Promise.reject(new Error("Falta JSZip")); }
    var p;
    try { p = prepare(options); } catch (e) { return Promise.reject(e); }
    return checkFondos(p.slides).then(function () { return buildZip(p, JSZip); });
  }
  var FONDO_OK = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*>(<(rect|path) [^<>]*\/>)+<\/svg>\s*$/, FONDO_BAD = /script|href|style|url\(|on\w+=/i;
  function checkFondos(slides) {
    return Promise.all(slides.filter(function (s) { return s.fondo && s.fondo.blob; }).map(function (s) {
      if (s.fondo.ext === "webp") {
        if (s.fondo.blob.size > 400000) { s.fondo = null; s.fil = null; return null; }
        return s.fondo.blob.slice(0, 12).arrayBuffer().then(function (ab) {
          var u = new Uint8Array(ab), sig = String.fromCharCode.apply(null, [u[0], u[1], u[2], u[3], u[8], u[9], u[10], u[11]]);
          if (sig !== "RIFFWEBP") { s.fondo = null; s.fil = null; }
        }, function () { s.fondo = null; s.fil = null; });
      }
      return s.fondo.blob.text().then(function (t) { if (!FONDO_OK.test(t) || FONDO_BAD.test(t)) { s.fondo = null; } }, function () { s.fondo = null; });
    }));
  }
  function buildZip(p, JSZip) {
    var opts = p.opts, L = p.L;
    var id = "app.lienzoo." + slugify(opts.title) + (LANGS.indexOf(opts.idLang) >= 0 ? "." + opts.idLang : "") + "." + Date.now().toString(36);
    var zip = new JSZip(), seen = {};
    var files = ["index.html", "player.css", "player.js", "scorm12.js", "course.js"];
    var attN = 0;
    var data = courseData(L, p.slides, function (s, k) {
      var ext = imgExt(s.ext, "webp");
      var name = "slides/slide" + pad(k + 1) + "." + ext;
      zip.file(name, s.blob, { binary: true, compression: "STORE" });
      files.push(name);
      return name;
    }, opts, function mediaOf(m, n) {
      function put(kind, k, name, blob, compress) {
        var id = k ? kind + ":" + k : null;
        if (id && seen[id]) { return seen[id]; }
        zip.file(name, blob, compress ? {} : { binary: true, compression: "STORE" }); files.push(name);
        if (id) { seen[id] = name; }
        return name;
      }
      var base = "media/video" + pad(n), out = {};
      out.src = put("v", m.key, base + "." + m.ext, m.blob);
      if (m.captions && m.captions.blob) { out.track = put("c", m.captions.key, base + ".vtt", m.captions.blob, true); }
      if (m.poster && m.poster.blob) { out.poster = put("p", m.poster.key, base + "-portada." + imgExt(m.poster.ext, "jpg"), m.poster.blob); }
      return out;
    }, function imgOf(f, n) {
      return imgPut(f, n);
    }, function attOf(kind, f, n, fname) {
      var id = f.key ? kind + ":" + f.key + (kind === "f" ? ":" + fname : "") : null;
      if (id && seen[id]) { return seen[id]; }
      var name;
      if (kind === "a") { attN++; name = "media/audio" + pad(attN) + "." + f.ext; }
      else { var b0 = "recursos/" + asciiSlug(String(fname || "").replace(/\.[a-z0-9]+$/i, "")), q = 1; name = b0 + "." + f.ext; while (files.indexOf(name) >= 0) { q++; name = b0 + "-" + q + "." + f.ext; } }
      zip.file(name, f.blob, { binary: true, compression: "STORE" }); files.push(name);
      if (id) { seen[id] = name; }
      return name;
    });
    function imgPut(f, n) {
      var id = f.key ? "i:" + f.key : null;
      if (id && seen[id]) { return seen[id]; }
      var name = "media/imagen" + pad(n) + "." + f.ext;
      zip.file(name, f.blob, { binary: true, compression: "STORE" }); files.push(name);
      if (id) { seen[id] = name; }
      return name;
    }
    if (opts.theme) {
      themeFontFiles(opts.theme, opts.uf).forEach(function (f) {
        if (f.user) { if (f.user.blob) { zip.file("fonts/" + f.file, f.user.blob, { binary: true, compression: "STORE" }); files.push("fonts/" + f.file); } return; }
        var src = (opts.fonts || []).filter(function (x) { return x && x.file === f.file && x.blob; })[0];
        if (src) { var name = "fonts/" + f.file; zip.file(name, src.blob, { binary: true, compression: "STORE" }); files.push(name); }
      });
      var lic = (opts.fonts || []).filter(function (x) { return x && x.file === "LICENCIAS.txt" && x.blob; })[0];
      if (lic) { zip.file("fonts/LICENCIAS.txt", lic.blob); files.push("fonts/LICENCIAS.txt"); }
    }
    var hasQuiz = p.slides.some(gradedSlide);
    var cred = (Array.isArray(opts.credits) ? opts.credits : []).filter(function (c) { return c && c.s !== "banco" && typeof c.key === "string" && seen["i:" + c.key] && /^https:\/\/pixabay\.com\/[^\s]*$/.test(String(c.u || "")); });
    var BLIC = { "cc0-1.0": ["CC0 1.0 (dominio público)", "CC0 1.0 (public domain)", "https://creativecommons.org/publicdomain/zero/1.0/"], "pdm-1.0": ["Marca de dominio público 1.0", "Public Domain Mark 1.0", "https://creativecommons.org/publicdomain/mark/1.0/"], "ia-propia": ["Imagen generada con IA", "Image generated with AI", ""] };
    var BLX = { "cc0-1.0": "bl_cc0", "pdm-1.0": "bl_pdm", "ia-propia": "bl_ia" };
    var credB = (Array.isArray(opts.credits) ? opts.credits : []).filter(function (c) { return c && c.s === "banco" && typeof c.key === "string" && seen["i:" + c.key] && Object.prototype.hasOwnProperty.call(BLIC, c.l) && (!c.u || /^https:\/\/[^\s"'<>\\]{1,290}$/.test(String(c.u))); });
    if (cred.length || credB.length) {
      var CL = okLang(opts.lang), H = HTX[CL], ct = [H.crTitle, ""];
      var blName = function (l) { var li = BLIC[l]; return CL === "es" ? li[0] : CL === "en" ? li[1] : H[BLX[l]]; };
      cred.forEach(function (c) { ct.push(seen["i:" + c.key] + " — " + H.crBy + str(c.a, 80).replace(/[\r\n]+/g, " ") + H.crOn + c.u); });
      if (cred.length) { ct.push("", H.crPixLic + "https://pixabay.com/service/license-summary/"); }
      if (credB.length && cred.length) { ct.push(""); }
      credB.forEach(function (c) { var li = BLIC[c.l], one = function (x) { return str(x, 80).replace(/[\r\n]+/g, " ").trim(); };
        ct.push(seen["i:" + c.key] + " — " + H.crBank + (c.l === "ia-propia" ? ". " + blName(c.l) + "." : ". " + H.crSource + one(c.o) + (one(c.a) ? " (" + one(c.a) + ")" : "") + (c.u ? " " + c.u : "") + ". " + H.crLic + blName(c.l) + " " + li[2])); });
      zip.file("creditos.txt", ct.join("\r\n") + "\r\n"); files.push("creditos.txt");
    }

    var vxOn = usesVx(data);
    if (vxOn) { files.push("video-ix.js"); }
    var tkOn = usesTalk(data); if (tkOn) { files.push("conversa.js"); }
    zip.file("imsmanifest.xml", buildManifest(opts.idLang ? opts.title.slice(0, 190) + " (" + (opts.idLang === "pt" ? "pt-BR" : opts.idLang) + ")" : opts.title, id, files, hasQuiz ? opts.passScore : null));
    var hasEmbed = p.slides.some(function (s) { return (s.media || []).some(function (m) { return m.type === "embed"; }) || (s.cells || []).some(function (c) { return (c.media && c.media.type === "embed") ||
      (c.k === "hotspots" && c.points.some(function (pt) { return pt.blocks.some(function (b) { return b.t === "video" && b.media.type === "embed"; }); })); }); });
    if (vxOn) { zip.file("video-ix.js", cleanMemo.vx || (cleanMemo.vx = lzClean("/* Lienzoo · vídeo interactivo v" + VERSION + " */\n(" + videoIxSource.toString() + ")();\n"))); }
    if (tkOn) { zip.file("conversa.js", cleanMemo.tk || (cleanMemo.tk = lzClean("/* Lienzoo · conversación con foto v" + VERSION + " */\n(" + talkSource.toString() + ")();\n"))); }
    zip.file("index.html", buildPlayerHtml(opts, L, data, hasEmbed, vxOn, tkOn));
    var anim = usesAnim(data);
    var endq = usesEndQ(data);
    var games = usesGames(data);
    var dzOn = usesDz(data);
    zip.file("player.css", lzClean(playerCss(opts.accent, opts.theme, "fonts/", opts.vt, opts.uf) + (anim ? ANIM_CSS : "") + (endq ? ENDQ_CSS : "") + (games ? gameVars(opts.theme, opts.accent, data) + GAME_CSS : "") + (dzOn ? DZ_CSS : "") + (vxOn ? VX_CSS : "") + (tkOn ? TALK_CSS.concat(TALK_PAGE).join("\n") + "\n" : "") + (data.tp ? TPL_CSS : ""), true));
    zip.file("course.js", "/* Lienzoo · datos del curso */\nwindow.COURSE = " + safeJson(data) + ";\n");
    zip.file("player.js", playerJs(anim, endq, data.ix === 1, games, !!data.tx, dzOn, !!data.tp, tkOn));
    zip.file("scorm12.js", cleanMemo.s || (cleanMemo.s = lzClean(SCORM12_JS)));
    Object.keys(SCHEMAS).forEach(function (n) { zip.file(n, SCHEMAS[n]); });

    return zip.generateAsync({ type: "blob", mimeType: "application/zip", compression: "DEFLATE", compressionOptions: { level: 6 } });
  }

  function mountPreview(doc, win, options) {
    var p = prepare(options);
    var data = courseData(p.L, p.slides, function (s) { return s.url; }, p.opts, function (m) {
      return { src: m.url, track: m.captions && m.captions.url, poster: m.poster && m.poster.url };
    }, function (f) { return f.url; }, function (kind, f) { return f.url; });
    var style = doc.createElement("style");
    style.textContent = playerCss(p.opts.accent, p.opts.theme, options.fontBase || "lib/fonts/", p.opts.vt, p.opts.uf, true) + (usesAnim(data) && options.reduce !== true ? ANIM_CSS : "") + (usesEndQ(data) ? ENDQ_CSS : "") + (usesGames(data) ? gameVars(p.opts.theme, p.opts.accent, data) + GAME_CSS : "") + (usesDz(data) ? DZ_CSS : "") + (usesVx(data) ? VX_CSS : "") + (usesTalk(data) ? TALK_CSS.concat(TALK_PAGE).join("\n") + "\n" : "") + (data.tp ? TPL_CSS : "");
    if (p.opts.theme && win.FontFace && doc.fonts) { p.opts.uf.forEach(function (u) { if (u.buf) { try { var ff = new win.FontFace(u.fam, u.buf.slice(0), { weight: "1 1000", display: "swap" }); doc.fonts.add(ff); ff.load().catch(function () {}); } catch (e) {  } } }); }
    doc.head.appendChild(style);
    doc.documentElement.lang = HTML_LANG[okLang(p.opts.lang)];
    doc.title = p.opts.title;
    doc.body.innerHTML = buildPlayerBody(p.opts, p.L, data);
    win.CURIOSEA_PREVIEW = true;
    if (options.single) { data.single = { n: clampInt(options.single.n, 1, 9999, 1), total: clampInt(options.single.total, 1, 9999, 1) };
      if (options.single.q) { data.single.q = { num: clampInt(options.single.q.num, 1, 999, 1), total: clampInt(options.single.q.total, 1, 999, 1) }; }
      if (options.single.qn != null) { data.single.qn = clampInt(options.single.qn, 0, 999, 0); }
      if (options.single.pn != null) { data.single.pn = clampInt(options.single.pn, 0, 999, 0); } }
    if (options.start) { data.start = clampInt(options.start, 1, data.slides.length, 1); }
    if (options.reduce === true && (usesGames(data) || usesTalk(data))) { data.still = 1; }
    win.COURSE = data;
    win.SCORM12 = scorm12Source.call(win);
    if (usesTalk(data)) { talkSource.call(win); }
    playerSource.call(win);
    if (usesVx(data)) { videoIxSource.call(win); }
  }

  global.CurioseaScorm = {
    talk: function () { if (!window.LZTALK) { talkSource(); } return window.LZTALK; }, talkCss: TALK_CSS,
    version: VERSION,
    buildPackage: buildPackage,
    normalizeCell: normalizeCell,
    mountPreview: mountPreview,
    slugify: slugify,
    fileName: fileName,
    labels: LABELS,
    pageText: { parse: pgParse, write: pgWrite, links: pgLinks, anchor: pgAnchor, ctx: pgCtx, keep: pgKeep, text: pgTxt },
    langs: LANGS.slice(),
    htmlLang: function (l) { return HTML_LANG[okLang(l)]; },
    playerText: function (l) { l = okLang(l); return PTX[l] ? JSON.parse(JSON.stringify(PTX[l])) : null; },
    ixColors: function (bg, accent) { return ixObj(/^#[0-9a-f]{6}$/i.test(bg || "") ? bg.toLowerCase() : "#ffffff", validColor(accent).toLowerCase()); },
    gameColors: function (theme) { var t = cleanThemeOpt(theme, []); return gameCols(t, t.primary); },
    gameVeil: function (theme, fpre, veil) { return gameVeil(cleanThemeOpt(theme, []), fpre, veil); },
    RT: CRT,
    INFO_TYPES: INFO_TYPES.slice(),
    _clean: { lzClean: lzClean, playerJsRaw: playerJsRaw, scorm12: function () { return SCORM12_JS; }, css: function () { var v = ""; try { v = playerCss("#1a73c9", null, "fonts/", true); } catch (e) { v = ""; } return playerCss("#1a73c9", null, "fonts/", false) + ANIM_CSS + ENDQ_CSS + GAME_CSS + v; } }
  };
})(typeof window !== "undefined" ? window : this);
