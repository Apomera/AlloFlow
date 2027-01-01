/* Standalone zero-AI host shim for Accessible Typing Practice (packets-typing.html).
 * Boots stem_lab/stem_tool_typingpractice.js directly with vendored React,
 * strict zero-AI policy lock, localStorage persistence, Packets hash parameters,
 * optional local Web Speech TTS, and District Progress Hub sync.
 */
(function () {
  'use strict';

  var STORAGE_PREFIX = 'alloflow-packets-typing-state/1';
  var ACTIVE_STUDENT_KEY = 'alloflow-packets-typing-active-student/1';
  var PRESET_MAP = {
    dyslexia: {
      dyslexiaFont: true,
      readableFont: 'lexend',
      highContrast: true,
      audioCues: true,
      errorTolerant: true,
      largeKeys: false,
      predictiveAssist: false,
      paceTargetWpm: null,
      restBreakMinutes: null
    },
    'low-vision': {
      dyslexiaFont: true,
      readableFont: 'atkinson',
      highContrast: true,
      audioCues: true,
      largeKeys: true,
      errorTolerant: false,
      predictiveAssist: false,
      paceTargetWpm: null,
      restBreakMinutes: null
    },
    'motor-planning': {
      dyslexiaFont: false,
      highContrast: false,
      audioCues: false,
      largeKeys: true,
      errorTolerant: true,
      predictiveAssist: true,
      paceTargetWpm: 15,
      restBreakMinutes: 10
    },
    motor: {
      dyslexiaFont: false,
      highContrast: false,
      audioCues: false,
      largeKeys: true,
      errorTolerant: true,
      predictiveAssist: true,
      paceTargetWpm: 15,
      restBreakMinutes: 10
    },
    focus: {
      dyslexiaFont: false,
      highContrast: false,
      audioCues: true,
      largeKeys: false,
      errorTolerant: false,
      predictiveAssist: false,
      paceTargetWpm: 20,
      restBreakMinutes: 10
    },
    'screen-reader': {
      dyslexiaFont: false,
      highContrast: true,
      audioCues: true,
      largeKeys: false,
      showKeyboard: false,
      showHandGuide: false,
      readAheadSpeech: false,
      eyesFreeSpeech: true,
      errorTolerant: false,
      predictiveAssist: false,
      paceTargetWpm: null,
      restBreakMinutes: null
    }
  };

  var VALID_LAYOUTS = {
    'qwerty-us': true,
    'qwertz-de': true,
    'azerty-fr': true,
    dvorak: true,
    colemak: true,
    'dvorak-left': true,
    'dvorak-right': true
  };
  var VALID_BANDS = { K: true, '1': true, '2-3': true, '4-5': true, '6-8': true, '9-12': true };

  // Compact student-facing World Language dictionaries (ES / FR / DE) activated automatically when
  // #drillLang=es|fr|de or #lang=es|fr|de is active — zero extra UI buttons, English fallback verbatim.
  var TYPING_ES_DICTIONARY = {
    'stem.typingpractice.typing_practice_7': '⌨️  Práctica de mecanografía',
    'stem.typingpractice.qs_lessons': 'Ruta de lecciones',
    'stem.typingpractice.qs_progress': 'Progreso e IEP',
    'stem.typingpractice.qs_card1_prefix': '▶ 1. Continuar Lección',
    'stem.typingpractice.qs_card1_sub': 'Teclas guiadas paso a paso y colores de dedos',
    'stem.typingpractice.qs_card2_title': '⏱ 2. Prueba de 1 minuto',
    'stem.typingpractice.qs_card2_sub': 'Revisión rápida de PPM y precisión con certificado',
    'stem.typingpractice.qs_card3_title': '📚 3. Historias sin conexión y Español',
    'stem.typingpractice.qs_card3_sub': 'Lecturas reales (EN / ES / FR / DE)',
    'stem.typingpractice.start_drill': '▶ Comenzar práctica',
    'stem.typingpractice.pause_btn': '⏸ Pausa',
    'stem.typingpractice.resume_btn': '▶ Continuar',
    'stem.typingpractice.restart_btn': '↻ Reiniciar',
    'stem.typingpractice.display_sound_btn': '⚙ Pantalla y sonido',
    'stem.typingpractice.close_display_btn': '✕ Cerrar pantalla',
    'stem.typingpractice.next_key_label': 'Siguiente tecla:',
    'stem.typingpractice.spacebar_key': 'Barra espaciadora',
    'stem.typingpractice.capslock_warn': '⚠ Bloq Mayús está ACTIVADO — presiona Search + Alt en Chromebook (o Bloq Mayús) para apagarlo.',
    'stem.typingpractice.dismiss_btn': 'Cerrar',
    'stem.typingpractice.lesson_stage_1': '1. Conocer teclas',
    'stem.typingpractice.lesson_stage_2': '2. Alcance guiado',
    'stem.typingpractice.lesson_stage_3': '3. Palabras reales',
    'stem.typingpractice.lesson_next_button': 'Siguiente lección:',
    'stem.typingpractice.drill_again': 'Practicar otra vez',
    'stem.typingpractice.menu': 'Menú',
    'stem.typingpractice.print_certificate': '🏅 Imprimir certificado',
    'stem.typingpractice.metric_wpm': 'PPM',
    'stem.typingpractice.metric_net_wpm': 'PPM netas',
    'stem.typingpractice.metric_accuracy': 'Precisión',
    'stem.typingpractice.metric_time': 'Tiempo',
    'stem.typingpractice.metric_errors': 'Errores',
    'stem.typingpractice.turnin_qr_hold_up': 'Muestra este código QR a tu maestro'
  };

  var TYPING_FR_DICTIONARY = {
    'stem.typingpractice.typing_practice_7': '⌨️  Pratique de dactylographie',
    'stem.typingpractice.qs_lessons': 'Parcours de leçons',
    'stem.typingpractice.qs_progress': 'Progrès et IEP',
    'stem.typingpractice.qs_card1_prefix': '▶ 1. Continuer la leçon',
    'stem.typingpractice.qs_card1_sub': 'Touches guidées étape par étape et couleurs des doigts',
    'stem.typingpractice.qs_card2_title': '⏱ 2. Test chrono d\'1 minute',
    'stem.typingpractice.qs_card2_sub': 'Bilan rapide MPM et précision avec certificat',
    'stem.typingpractice.qs_card3_title': '📚 3. Histoires hors ligne et Français',
    'stem.typingpractice.qs_card3_sub': 'Textes réels (EN / ES / FR / DE)',
    'stem.typingpractice.start_drill': '▶ Commencer l\'exercice',
    'stem.typingpractice.pause_btn': '⏸ Pause',
    'stem.typingpractice.resume_btn': '▶ Reprendre',
    'stem.typingpractice.restart_btn': '↻ Recommencer',
    'stem.typingpractice.display_sound_btn': '⚙ Affichage et son',
    'stem.typingpractice.close_display_btn': '✕ Fermer l\'affichage',
    'stem.typingpractice.next_key_label': 'Touche suivante :',
    'stem.typingpractice.spacebar_key': 'Barre d\'espace',
    'stem.typingpractice.capslock_warn': '⚠ Verr Maj est ACTIVÉ — appuie sur Recherche + Alt sur Chromebook (ou Verr Maj) pour le désactiver.',
    'stem.typingpractice.dismiss_btn': 'Fermer',
    'stem.typingpractice.lesson_stage_1': '1. Découvrir les touches',
    'stem.typingpractice.lesson_stage_2': '2. Accès guidé',
    'stem.typingpractice.lesson_stage_3': '3. Vrais mots',
    'stem.typingpractice.lesson_next_button': 'Leçon suivante :',
    'stem.typingpractice.drill_again': 'S\'entraîner encore',
    'stem.typingpractice.menu': 'Menu',
    'stem.typingpractice.print_certificate': '🏅 Imprimer le certificat',
    'stem.typingpractice.metric_wpm': 'MPM',
    'stem.typingpractice.metric_net_wpm': 'MPM nets',
    'stem.typingpractice.metric_accuracy': 'Précision',
    'stem.typingpractice.metric_time': 'Temps',
    'stem.typingpractice.metric_errors': 'Erreurs',
    'stem.typingpractice.turnin_qr_hold_up': 'Montre ce code QR à ton enseignant'
  };

  var TYPING_DE_DICTIONARY = {
    'stem.typingpractice.typing_practice_7': '⌨️  Tippübungen',
    'stem.typingpractice.qs_lessons': 'Lektionspfad',
    'stem.typingpractice.qs_progress': 'Fortschritt & Förderplan',
    'stem.typingpractice.qs_card1_prefix': '▶ 1. Lektion fortsetzen',
    'stem.typingpractice.qs_card1_sub': 'Schritt-für-Schritt-Tastenführung & Fingerfarben',
    'stem.typingpractice.qs_card2_title': '⏱ 2. 1-Minuten-Tipptest',
    'stem.typingpractice.qs_card2_sub': 'Schneller WPM- & Genauigkeitscheck mit Urkunde',
    'stem.typingpractice.qs_card3_title': '📚 3. Offline-Geschichten & Deutsch',
    'stem.typingpractice.qs_card3_sub': 'Echte Lesetexte (EN / ES / FR / DE)',
    'stem.typingpractice.start_drill': '▶ Übung starten',
    'stem.typingpractice.pause_btn': '⏸ Pause',
    'stem.typingpractice.resume_btn': '▶ Weiter',
    'stem.typingpractice.restart_btn': '↻ Neu starten',
    'stem.typingpractice.display_sound_btn': '⚙ Anzeige & Ton',
    'stem.typingpractice.close_display_btn': '✕ Anzeige schließen',
    'stem.typingpractice.next_key_label': 'Nächste Taste:',
    'stem.typingpractice.spacebar_key': 'Leertaste',
    'stem.typingpractice.capslock_warn': '⚠ Feststelltaste ist EIN — drücke Suche + Alt auf dem Chromebook (oder Feststelltaste) zum Ausschalten.',
    'stem.typingpractice.dismiss_btn': 'Schließen',
    'stem.typingpractice.lesson_stage_1': '1. Tasten kennenlernen',
    'stem.typingpractice.lesson_stage_2': '2. Geführtes Greifen',
    'stem.typingpractice.lesson_stage_3': '3. Echte Wörter',
    'stem.typingpractice.lesson_next_button': 'Nächste Lektion:',
    'stem.typingpractice.drill_again': 'Nochmal üben',
    'stem.typingpractice.menu': 'Menü',
    'stem.typingpractice.print_certificate': '🏅 Urkunde drucken',
    'stem.typingpractice.metric_wpm': 'WPM',
    'stem.typingpractice.metric_net_wpm': 'Netto-WPM',
    'stem.typingpractice.metric_accuracy': 'Genauigkeit',
    'stem.typingpractice.metric_time': 'Zeit',
    'stem.typingpractice.metric_errors': 'Fehler',
    'stem.typingpractice.turnin_qr_hold_up': 'Zeige diesen QR-Code deiner Lehrkraft'
  };

  var TYPING_CHROME_DICTIONARIES = {
    es: TYPING_ES_DICTIONARY,
    fr: TYPING_FR_DICTIONARY,
    de: TYPING_DE_DICTIONARY
  };

  // Learner-facing labels shared by the host and the embedded lesson. Columns match
  // the three translated Packets interfaces. English comes from the tool fallback.
  var learnerLabels = {
    typing_practice: ["Práctica de mecanografía","Entraînement à la frappe","Tipptraining"],
    home_lesson: ["Lección","Leçon","Lektion"],
    home_supports: ["Apoyos","Aides","Hilfen"],
    home_keyboard: ["Teclado en pantalla","Clavier à l'écran","Bildschirmtastatur"],
    home_large: ["Texto y teclas más grandes","Agrandir le texte et les touches","Größere Schrift und Tasten"],
    home_focus: ["Regla de lectura","Règle de lecture","Leselineal"],
    home_flow: ["Seguir después de un error","Continuer après une erreur","Bei Fehlern weitertippen"],
    home_hide_speed: ["Ocultar la velocidad al escribir","Masquer la vitesse de frappe","Tempo beim Tippen ausblenden"],
    home_audio: ["Señales de sonido","Repères sonores","Tonsignale"],
    home_all_settings: ["Todos los ajustes y apoyos","Tous les réglages et aides","Alle Einstellungen und Hilfen"],
    home_choose: ["Elegir","Choisir","auswählen"],
    home_start: ["Comenzar","Commencer","starten"],
    home_resume: ["Retomar","Reprendre","fortsetzen"],
    home_check: ["Comprobar","Vérifier","prüfen"],
    home_chars: ["caracteres","caractères","Zeichen"],
    home_saved: ["Borrador guardado","Brouillon enregistré","Entwurf gespeichert"],
    home_library: ["Elegir práctica","Choisir un exercice","Übung wählen"],
    home_progress: ["Mi progreso","Mes progrès","Mein Fortschritt"],
    home_prepare: ["Muéstrame cómo","Montre-moi comment faire","So geht es"],
    home_place: ["Ya sé escribir a máquina","Je sais déjà taper","Ich kann schon tippen"],
    home_discard: ["Descartar borrador","Supprimer le brouillon","Entwurf verwerfen"],
    home_variety: ["Prueba con otro texto.","Essaie un autre texte.","Versuche einen anderen Text."],
    lesson_tier_check_button: ["Prueba de nivel","Bilan du niveau","Stufentest"],
    fresh_sample: ["Probar otro texto","Essayer un autre texte","Anderen Text probieren"],
    more_results: ["Más resultados y opciones de práctica","Plus de résultats et d'exercices","Weitere Ergebnisse und Übungen"],
    listen_first: ["Escuchar primero","Écouter d'abord","Zuerst anhören"],
    headline_benchmark_saved: ["Se guardó la prueba de referencia.","Évaluation enregistrée.","Vergleichstest gespeichert."],
    score_accuracy: ["precisión","de précision","Genauigkeit"],
    self_paced: ["Practica a tu ritmo. Las pruebas con tiempo son opcionales.","Entraîne-toi à ton rythme. Les exercices chronométrés sont facultatifs.","Übe in deinem Tempo. Tests mit Zeitlimit sind freiwillig."],
    timer_starts: ["El tiempo comienza al pulsar la primera tecla.","Le chronomètre démarre à la première touche.","Die Zeit läuft ab dem ersten Tastendruck."],
    lesson_pattern_note: ["Tómate tu tiempo. Un punto representa un espacio.","Prends ton temps. Un point représente une espace.","Lass dir Zeit. Ein Punkt steht für ein Leerzeichen."],
    check_progress: ["pruebas cumplieron ambas metas.","évaluations avec les deux objectifs atteints.","Tests mit beiden Zielen erreicht."],
    check_variety: ["Prueba con otro texto para completar el nivel.","Essaie un autre texte pour terminer le niveau.","Schließe die Stufe mit einem anderen Text ab."],
    check_more: ["Prueba esas teclas en otro orden.","Essaie ces touches dans un autre ordre.","Übe die Tasten in einer anderen Reihenfolge."],
    check_finished: ["Llegaste al último nivel. Elige un texto o una tarea de escritura.","Tu as atteint le dernier niveau. Choisis un texte ou un exercice de rédaction.","Du hast die letzte Stufe erreicht. Wähle einen Text oder eine Schreibaufgabe."],
    check_another: ["Lograste las dos metas. Prueba otro texto o repite este ejercicio.","Les deux objectifs sont atteints. Essaie un autre texte ou recommence cet exercice.","Beide Ziele erreicht. Probiere einen neuen Text oder wiederhole diese Übung."],
    timed_practice_only: ["Los ejercicios con tiempo sirven para practicar. Usa una prueba de referencia para ver tu avance hacia la meta.","Les exercices chronométrés servent à t’entraîner. Utilise une évaluation de référence pour suivre tes progrès vers ton objectif.","Zeitübungen dienen zum Üben. Mit einem Vergleichstest siehst du deinen Fortschritt zum Ziel."],
    device_backup_detail: ["Una copia completa incluye progreso, ajustes, notas privadas, textos guardados y trabajo sin terminar. Guárdala en privado antes de cambiar de dispositivo.","La sauvegarde complète inclut tes progrès, tes réglages, tes notes privées, tes textes et ton travail en cours. Garde-la en lieu sûr avant de changer d’appareil.","Eine vollständige Sicherung umfasst Fortschritt, Einstellungen, private Notizen, gespeicherte Texte und Entwürfe. Bewahre sie sicher auf. Erstelle sie vor dem Gerätewechsel."],
    save_unavailable: ["El progreso solo está en esta pestaña. Guarda una copia privada antes de salir.","Tes progrès restent dans cet onglet. Fais une sauvegarde privée avant de partir.","Dein Fortschritt bleibt in diesem Tab. Erstelle vor dem Schließen eine private Sicherung."],
    host_open: ["¿Abrir esta copia para {learner}?","Ouvrir cette sauvegarde pour {learner} ?","Diese Sicherung für {learner} öffnen?"],
    host_count: ["Sesiones completadas · {count}","Séances terminées · {count}","Abgeschlossene Übungen · {count}"],
    host_draft: ["Incluye un ejercicio sin terminar.","Un exercice est en cours.","Enthält eine angefangene Übung."],
    host_in_memory: ["Solo se abrió en esta pestaña. Conserva la copia.","Ouvert uniquement dans cet onglet. Garde le fichier de sauvegarde.","Nur in diesem Tab geöffnet. Bewahre die Sicherungsdatei auf."],
    host_restored: ["Se restauró el progreso de {learner} en este dispositivo.","Progression de {learner} restaurée sur cet appareil.","Fortschritt für {learner} auf diesem Gerät wiederhergestellt."],
    home_back: ["← Volver a la práctica","← Retour aux exercices","← Zurück zum Üben"],
    check_one: ["1 prueba","1 évaluation","1 Test"],
    check_recent: ["Mediana de las últimas {n} pruebas","Médiane des {n} dernières évaluations","Median der letzten {n} Tests"],
    check_exceeding: ["Por encima de la meta","Objectif dépassé","Ziel übertroffen"],
    check_proficient: ["Meta alcanzada","Objectif atteint","Ziel erreicht"],
    check_approaching: ["Cerca de la meta","Objectif en vue","Fast am Ziel"],
    check_developing: ["En desarrollo","En progression","Im Aufbau"],
    check_goal: ["Meta del nivel · {wpm} PPM netas al {acc}%","Objectif du niveau · {wpm} MPM nets à {acc} %","Stufenziel · {wpm} Netto-WPM bei {acc} %"],
    net_wpm_unit: ["PPM netas","MPM nets","Netto-WPM"],
    key_groups: ["Teclas por distribución del teclado","Touches par disposition du clavier","Tasten nach Layout"],
    layout_note: ["Los grupos se basan en el teclado. No se detecta qué dedo usas.","Les touches sont groupées selon le clavier. Le doigt utilisé est inconnu.","Die Gruppen folgen dem Layout. Welcher Finger tippt, wird nicht erfasst."],
    review_focus: ["Teclas para practicar","Touches à travailler","Tasten zum Üben"],
    support_comparison: ["Práctica con y sin apoyos","Exercices avec et sans aides","Üben mit und ohne Hilfen"],
    support_context: ["Los promedios usan sesiones con ajustes registrados. La tarea, las otras ayudas y el tiempo de práctica también influyen.","Les moyennes portent sur les séances avec réglages enregistrés. La tâche, les autres aides et le temps de pratique comptent aussi.","Mittelwerte aus Übungen mit bekannten Einstellungen. Aufgabe, andere Hilfen und Übungszeit können sich auch auswirken."],
    probe_section_title: ["Pruebas de referencia","Évaluations de référence","Vergleichstests"],
    probe_band_k: ["Jardín de infancia","Maternelle","Kindergarten"],
    probe_band_1: ["Primer grado","1re année","1. Klasse"],
    probe_band_grades: ["Grados","Années","Klassen"],
    probe_section_help: ["Cada prueba usa un texto fijo sin límite de tiempo. La velocidad neta descuenta los errores sin corregir. La práctica se muestra por separado.","Chaque évaluation utilise un texte fixe, sans limite de temps. La vitesse nette tient compte des erreurs non corrigées. Les exercices apparaissent séparément.","Bei jedem Test tippst du einen festen Text ohne Zeitlimit. Unkorrigierte Fehler senken das Nettotempo. Übungen erscheinen separat."],
    probe_chart_title: ["Velocidad neta en las pruebas","Vitesse nette par évaluation","Nettotempo im Zeitverlauf"],
    probe_chart_key: ["Puntos · pruebas. Línea continua · tendencia. Línea discontinua · meta.","Points · évaluations. Trait plein · tendance. Tirets · objectif.","Punkte · Tests. Linie · Trend. Gestrichelte Linie · Ziel."],
    probe_table_caption: ["Pruebas de la más antigua a la más reciente","Évaluations par ordre chronologique","Tests, älteste zuerst"],
    check_accuracy: ["Tómate tu tiempo y concéntrate en la precisión.","Prends ton temps et vise la précision.","Nimm dir Zeit und tippe genau."],
    check_speed: ["Mantén la precisión y busca un ritmo constante.","Garde ta précision et un rythme régulier.","Tippe weiter genau und gleichmäßig."],
    sr_saved_typing_draft_restored_continue_when_you_are: ["Borrador recuperado. Continúa cuando quieras.","Brouillon restauré. Continue à ton rythme.","Entwurf wiederhergestellt. Mach weiter, wenn du bereit bist."],
    a11y_session_results: ["Resultados de la práctica","Résultats de l'exercice","Übungsergebnisse"],
    a11y_private_resume_draft_saved_locally: ["Borrador guardado en este dispositivo","Brouillon enregistré sur cet appareil","Entwurf auf diesem Gerät gespeichert"],
    private_resume_draft_saved_locally: ["Borrador guardado en este dispositivo","Brouillon enregistré sur cet appareil","Entwurf auf diesem Gerät gespeichert"],
    lesson_fj_intro: ["Coloca el índice izquierdo en F y el derecho en J. Busca las pequeñas marcas en las teclas.","Pose l'index gauche sur F et le droit sur J. Sens les petits repères sur ces touches.","Lege den linken Zeigefinger auf F und den rechten auf J. Spüre die kleinen Erhebungen auf den Tasten."],
    lesson_dk_intro: ["Coloca el dedo medio izquierdo en D y el derecho en K.","Pose le majeur gauche sur D et le droit sur K.","Lege den linken Mittelfinger auf D und den rechten auf K."],
    lesson_sl_intro: ["Coloca el anular izquierdo en S y el derecho en L.","Pose l'annulaire gauche sur S et le droit sur L.","Lege den linken Ringfinger auf S und den rechten auf L."],
    lesson_a_semicolon_intro: ["Coloca el meñique izquierdo en A y el derecho en el punto y coma.","Pose l'auriculaire gauche sur A et le droit sur le point-virgule.","Lege den linken kleinen Finger auf A und den rechten auf das Semikolon."],
    lesson_gh_intro: ["Mueve el índice izquierdo de F a G y el derecho de J a H. Vuelve a F y J.","Déplace l'index gauche de F vers G et le droit de J vers H. Reviens sur F et J.","Bewege den linken Zeigefinger von F zu G und den rechten von J zu H. Kehre zu F und J zurück."],
    lesson_ei_intro: ["Sube el dedo medio izquierdo a E y el derecho a I. Vuelve a D y K.","Monte le majeur gauche sur E et le droit sur I. Reviens sur D et K.","Bewege den linken Mittelfinger nach oben auf E und den rechten auf I. Kehre zu D und K zurück."],
    lesson_ru_intro: ["Sube el índice izquierdo a R y el derecho a U.","Monte l'index gauche sur R et le droit sur U.","Greife mit dem linken Zeigefinger nach oben zu R und mit dem rechten zu U."],
    lesson_ty_intro: ["Alcanza T con el índice izquierdo e Y con el derecho. Vuelve a F y J.","Atteins T avec l'index gauche et Y avec le droit. Reviens sur F et J.","Tippe T mit dem linken Zeigefinger und Y mit dem rechten. Kehre zu F und J zurück."],
    lesson_wo_intro: ["Sube el anular izquierdo a W y el derecho a O.","Monte l'annulaire gauche sur W et le droit sur O.","Bewege den linken Ringfinger nach oben auf W und den rechten auf O."],
    lesson_qp_intro: ["Sube el meñique izquierdo a Q y el derecho a P.","Monte l'auriculaire gauche sur Q et le droit sur P.","Greife mit dem linken kleinen Finger zu Q und mit dem rechten zu P."],
    lesson_vn_intro: ["Baja el índice izquierdo a V y el derecho a N.","Descends l'index gauche sur V et le droit sur N.","Greife mit dem linken Zeigefinger nach unten zu V und mit dem rechten zu N."],
    lesson_cm_intro: ["Baja el dedo medio izquierdo a C y el índice derecho a M.","Descends le majeur gauche sur C et l'index droit sur M.","Tippe C mit dem linken Mittelfinger und M mit dem rechten Zeigefinger."],
    lesson_bx_intro: ["Pulsa B con el índice izquierdo y X con el anular izquierdo.","Tape B avec l'index gauche et X avec l'annulaire gauche.","Tippe B mit dem linken Zeigefinger und X mit dem linken Ringfinger."],
    lesson_z_intro: ["Usa el meñique izquierdo para Z y vuelve a A.","Tape Z avec l'auriculaire gauche, puis reviens sur A.","Tippe Z mit dem linken kleinen Finger und kehre zu A zurück."],
    lesson_fj_name: ["F y J","F et J","F und J"],
    lesson_dk_name: ["D y K","D et K","D und K"],
    lesson_sl_name: ["S y L","S et L","S und L"],
    lesson_a_semicolon_name: ["A y ;","A et ;","A und ;"],
    lesson_gh_name: ["G y H","G et H","G und H"],
    lesson_ei_name: ["E e I","E et I","E und I"],
    lesson_ru_name: ["R y U","R et U","R und U"],
    lesson_ty_name: ["T y Y","T et Y","T und Y"],
    lesson_wo_name: ["W y O","W et O","W und O"],
    lesson_qp_name: ["Q y P","Q et P","Q und P"],
    lesson_vn_name: ["V y N","V et N","V und N"],
    lesson_cm_name: ["C y M","C et M","C und M"],
    lesson_bx_name: ["B y X","B et X","B und X"],
    lesson_all_letters_name: ["Todas las letras","Toutes les lettres","Alle Buchstaben"],
    lesson_all_letters_intro: ["Usa todo el alfabeto para escribir palabras. Vuelve a la fila central después de cada movimiento.","Écris des mots avec toutes les lettres. Reviens à la rangée de repos après chaque mouvement.","Tippe Wörter mit allen Buchstaben. Kehre nach jedem Griff zur Grundreihe zurück."],
    lesson_caps_right_hand_name: ["Mayúsculas con Mayús izquierda","Majuscules avec Maj gauche","Großbuchstaben mit linker Umschalttaste"],
    lesson_caps_right_hand_intro: ["Mantén pulsada la tecla Mayús izquierda con el meñique. Escribe la letra con la mano derecha.","Maintiens la touche Maj gauche avec l'auriculaire et tape la lettre de la main droite.","Halte die linke Umschalttaste mit dem kleinen Finger gedrückt und tippe den Buchstaben mit der rechten Hand."],
    lesson_caps_left_hand_name: ["Mayúsculas con Mayús derecha","Majuscules avec Maj droite","Großbuchstaben mit rechter Umschalttaste"],
    lesson_caps_left_hand_intro: ["Mantén pulsada la tecla Mayús derecha con el meñique. Escribe la letra con la mano izquierda.","Maintiens la touche Maj droite avec l'auriculaire et tape la lettre de la main gauche.","Halte die rechte Umschalttaste mit dem kleinen Finger gedrückt und tippe den Buchstaben mit der linken Hand."],
    lesson_comma_period_name: ["Coma y punto","Virgule et point","Komma und Punkt"],
    lesson_comma_period_intro: ["Usa el dedo medio derecho para la coma y el anular derecho para el punto.","Tape la virgule avec le majeur droit et le point avec l'annulaire droit.","Tippe das Komma mit dem rechten Mittelfinger und den Punkt mit dem rechten Ringfinger."],
    lesson_numbers_left_name: ["Números del 1 al 5","Chiffres de 1 à 5","Ziffern 1 bis 5"],
    lesson_numbers_left_intro: ["Con la mano izquierda pulsa 1 con el meñique, 2 con el anular, 3 con el medio, y 4 y 5 con el índice.","Main gauche, tape 1 avec l'auriculaire, 2 avec l'annulaire, 3 avec le majeur, puis 4 et 5 avec l'index.","Tippe links die 1 mit dem kleinen Finger, die 2 mit dem Ringfinger, die 3 mit dem Mittelfinger und 4 und 5 mit dem Zeigefinger."],
    lesson_numbers_right_name: ["Números del 6 al 0","Chiffres de 6 à 0","Ziffern 6 bis 0"],
    lesson_numbers_right_intro: ["Con la mano derecha pulsa 6 y 7 con el índice, 8 con el medio, 9 con el anular y 0 con el meñique.","Main droite, tape 6 et 7 avec l'index, 8 avec le majeur, 9 avec l'annulaire et 0 avec l'auriculaire.","Tippe rechts 6 und 7 mit dem Zeigefinger, die 8 mit dem Mittelfinger, die 9 mit dem Ringfinger und die 0 mit dem kleinen Finger."],
    lesson_question_exclaim_name: ["Interrogación y exclamación","Points d'interrogation et d'exclamation","Fragezeichen und Ausrufezeichen"],
    lesson_question_exclaim_intro: ["En el teclado de EE. UU. pulsa Mayús y / para escribir ? o Mayús y 1 para escribir !","Sur un clavier américain, appuie sur Maj et / pour taper ? ou sur Maj et 1 pour taper !","Tippe auf der US-Tastatur Umschalt und / für das Fragezeichen oder Umschalt und 1 für das Ausrufezeichen."],
    lesson_colon_parens_hyphen_name: ["Dos puntos, paréntesis y guion","Deux-points, parenthèses et trait d'union","Doppelpunkt, Klammern und Bindestrich"],
    lesson_colon_parens_hyphen_intro: ["Usa Mayús con el punto y coma para los dos puntos y con 9 o 0 para los paréntesis. El guion está al lado del 0.","Utilise Maj avec le point-virgule pour les deux-points et avec 9 ou 0 pour les parenthèses. Le trait d'union se trouve près du 0.","Drücke Umschalt und Semikolon für den Doppelpunkt. Nutze Umschalt und 9 oder 0 für die Klammern. Der Bindestrich liegt neben der 0."],
    lesson_at_hash_dollar_name: ["Símbolos de las teclas numéricas","Symboles des touches numériques","Zeichen auf den Zifferntasten"],
    lesson_at_hash_dollar_intro: ["Mantén pulsada Mayús y busca el símbolo sobre las teclas 2, 3, 4, 5 o 7.","Maintiens Maj et repère le symbole au-dessus des touches 2, 3, 4, 5 ou 7.","Halte die Umschalttaste gedrückt und suche das Zeichen auf den Tasten 2, 3, 4, 5 oder 7."],
    lesson_quotes_name: ["Apóstrofo y comillas","Apostrophe et guillemets","Apostroph und Anführungszeichen"],
    lesson_quotes_intro: ["Pulsa el apóstrofo con el meñique derecho. Añade Mayús para las comillas.","Tape l'apostrophe avec l'auriculaire droit. Ajoute Maj pour les guillemets.","Tippe den Apostroph mit dem rechten kleinen Finger. Halte für Anführungszeichen zusätzlich die Umschalttaste gedrückt."],
    lesson_title_prefix: ["Lección","Leçon","Lektion"],
    intro_key_hint: ["Pulsa Intro o Espacio para comenzar. Esc vuelve al menú.","Appuie sur Entrée ou Espace pour commencer. Échap te ramène au menu.","Starte mit Eingabe oder Leertaste. Esc führt zurück zum Menü."],
    a11y_word_of_aria: ["Palabra {cur} de {total}","Mot {cur} sur {total}","Wort {cur} von {total}"],
    active_word: ["Palabra","Mot","Wort"],
    active_target: ["Texto para escribir","Texte à taper","Text zum Abtippen"],
    active_lesson_intro: ["Aprende una o dos teclas a la vez. Sigue las indicaciones de los dedos.","Découvre une ou deux touches à la fois. Suis les indications pour les doigts.","Lerne jeweils eine oder zwei Tasten. Die Hinweise zeigen dir, welche Finger du nutzen kannst."],
    active_complete: ["Práctica completada.","Exercice terminé.","Übung abgeschlossen."],
    active_draft: ["Borrador guardado","Brouillon enregistré","Entwurf gespeichert"],
    exit_warm_prompt: ["¿Salir del calentamiento? No se guardará nada.","Quitter l’échauffement ? Rien ne sera enregistré.","Aufwärmen beenden? Es wird nichts gespeichert."],
    exit_open_prompt: ["Puedes continuar mientras esta página siga abierta. Al cerrarla o recargarla podrías perder el borrador. La sesión no contará.","Tu peux reprendre tant que cette page reste ouverte. La fermer ou la recharger peut effacer le brouillon. La séance ne comptera pas.","Du kannst auf dieser Seite weitermachen. Beim Schließen oder Neuladen kann der Entwurf verloren gehen. Die Übung zählt nicht."],
    exit_tab_prompt: ["Puedes continuar en esta pestaña. Si la cierras, se borrará el borrador. La sesión no contará.","Tu peux reprendre dans cet onglet. Le fermer efface le brouillon. La séance ne comptera pas.","In diesem Tab kannst du weitermachen. Beim Schließen wird der Entwurf gelöscht. Die Übung zählt nicht."],
    exit_device_prompt: ["Puedes continuar en este dispositivo con el mismo perfil. La sesión no contará.","Tu peux reprendre sur cet appareil avec le même profil. La séance ne comptera pas.","Auf diesem Gerät kannst du mit demselben Profil weitermachen. Die Übung zählt nicht."],
    exit_warm: ["¿Salir del calentamiento?","Quitter l’échauffement ?","Aufwärmen beenden?"],
    exit_title: ["¿Pausar la práctica?","Mettre en pause ?","Übung pausieren?"],
    exit_without: ["Salir sin guardar","Quitter sans enregistrer","Ohne Speichern beenden"],
    exit_temporary: ["Volver al menú","Retour au menu","Zurück zum Menü"],
    exit_save: ["Guardar y salir","Enregistrer et quitter","Speichern und beenden"],
    exit_keep: ["Seguir practicando","Continuer","Weiterüben"],
    exit_warm_done: ["Calentamiento cerrado. No se guardó nada.","Échauffement terminé. Rien n’a été enregistré.","Aufwärmen beendet. Nichts gespeichert."],
    exit_sample_done: ["Ejemplo en pausa. Deja la página abierta para continuar.","Exemple en pause. Garde cette page ouverte pour reprendre.","Beispiel pausiert. Lass die Seite zum Fortsetzen geöffnet."],
    exit_error: ["Deja esta página abierta. No se pudo guardar el borrador.","Garde cette page ouverte. Le brouillon n’a pas pu être enregistré.","Lass die Seite geöffnet. Der Entwurf konnte nicht gespeichert werden."],
    exit_tab_done: ["Retoma la práctica en esta pestaña cuando quieras.","Reprends dans cet onglet quand tu veux.","Du kannst in diesem Tab jederzeit weitermachen."],
    exit_device_done: ["Borrador guardado en este dispositivo. Continúa cuando quieras.","Brouillon enregistré sur cet appareil. Reprends quand tu veux.","Entwurf auf diesem Gerät gespeichert. Du kannst später weitermachen."],
    draft_replace_info: ["Completaste el {pct}% de {name}. Si comienzas ahora, se borrará ese borrador para siempre. Las sesiones terminadas se conservan.","Tu as fait {pct} % de {name}. Commencer effacera définitivement ce brouillon. Les séances terminées restent enregistrées.","Du hast {pct} % von {name} geschafft. Beim Starten wird dieser Entwurf endgültig gelöscht. Abgeschlossene Übungen bleiben gespeichert."],
    draft_other: ["otra práctica","un autre exercice","einer anderen Übung"],
    draft_replace_title: ["¿Reemplazar la práctica guardada?","Remplacer le brouillon ?","Gespeicherte Übung ersetzen?"],
    draft_replace_yes: ["Reemplazar y comenzar","Remplacer et commencer","Ersetzen und starten"],
    draft_replace_no: ["Conservar borrador","Garder le brouillon","Entwurf behalten"],
    draft_discard_info: ["Solo se borrará el borrador pendiente. Las sesiones terminadas se conservan.","Seul le brouillon en cours sera supprimé. Les séances terminées restent enregistrées.","Nur der offene Entwurf wird gelöscht. Abgeschlossene Übungen bleiben gespeichert."],
    draft_discard_title: ["¿Descartar el borrador?","Supprimer le brouillon ?","Entwurf verwerfen?"],
    draft_keep: ["Conservar borrador","Garder le brouillon","Entwurf behalten"],
    draft_unsaved: ["Sin guardar","Non enregistré","Nicht gespeichert"],
    draft_tab: ["En esta pestaña","Dans cet onglet","In diesem Tab"],
    spoken_space: ["espacio","espace","Leertaste"],
    spoken_complete: ["Texto completado.","Texte terminé.","Text fertig."],
    layout_accuracy: ["Teclas de la izquierda {left}% · Teclas de la derecha {right}%","Touches de gauche {left} % · Touches de droite {right} %","Tasten links {left} % · Tasten rechts {right} %"],
    layout_start: ["Verás la precisión de cada grupo al practicar.","La précision par groupe apparaît au fil des exercices.","Beim Üben siehst du die Genauigkeit jeder Gruppe."],
    host_switched: ["Ahora practicas con el código {learner}.","Tu utilises maintenant le code {learner}.","Du übst jetzt mit dem Code {learner}."],
    host_default: ["Volviste a la práctica local.","Retour à l\u2019exercice local.","Du übst wieder lokal."],
    host_try_sample: ["Exploras un ejemplo. Sal del ejemplo para volver a tu trabajo.","Tu explores un exemple. Quitte-le pour reprendre ton travail.","Das ist ein Beispiel. Schließe es, um weiterzuüben."],
    host_top_menu: ["Menú","Menu","Menü"],
    host_results_link: ["Resultados","Résultats","Ergebnisse"],
    host_proof: ["Sin IA ni cuenta.","Sans IA ni compte.","Ohne KI oder Konto."],
    host_proof_open: ["Cómo se guarda","Enregistrement","Speichern"],
    host_proof_close: ["Ocultar detalles","Masquer les détails","Details ausblenden"],
    host_proof_save: ["Si hay espacio, este navegador guarda la práctica. En un dispositivo compartido usa un código en vez de tu nombre. Puedes hacer una copia de seguridad o entregar un archivo de resultados o un código a tu docente.","Ce navigateur garde tes exercices si le stockage est disponible. Sur un appareil partagé, utilise un code plutôt que ton nom. Tu peux sauvegarder ton travail ou remettre un fichier de résultats ou un code à ton enseignant.","Dieser Browser speichert deine Übungen, wenn Speicherplatz verfügbar ist. Nutze auf einem gemeinsam verwendeten Gerät einen Code statt deines Namens. Du kannst eine Sicherung speichern oder deiner Lehrkraft die Ergebnisdatei oder einen Code geben."],
    host_proof_school: ["La escuela puede conectar District Progress Hub para recibir informes automáticos o Mailbox Lite para entregas opcionales. La barra de sesión indica los servicios conectados.","L’école peut relier District Progress Hub pour recevoir les bilans automatiquement ou Mailbox Lite pour les envois facultatifs. La barre de session indique les services connectés.","Die Schule kann District Progress Hub für automatische Berichte oder Mailbox Lite zur freiwilligen Abgabe verbinden. Die Sitzungsleiste zeigt verbundene Dienste."],
    host_proof_voice: ["La voz está desactivada salvo si tú la activas o un enlace solicita audio. Algunas voces usan servicios en línea. Elige Voz inactiva para practicar sin voz.","La voix est coupée sauf si tu l’actives ou si un lien demande du son. Certaines voix utilisent un service en ligne. Choisis Voix inactive pour pratiquer sans voix.","Die Stimme bleibt aus, bis du sie einschaltest oder ein Link die Sprachausgabe anfordert. Manche Stimmen nutzen einen Onlinedienst. Wähle „Stimme aus“, um ohne Sprachausgabe zu üben."],
    host_after: ["Después de practicar, elige","Après ton exercice, choisis","Wähle nach dem Üben"],
    host_or: ["o","ou","oder"],
    host_private: ["No compartas tu copia de seguridad.","Garde ta sauvegarde privée.","Behalte deine Sicherung für dich."],
    host_educators: ["Los docentes pueden","Les enseignants peuvent","Lehrkräfte können"],
    host_add_results: ["reunir los resultados","regrouper les résultats","Ergebnisse zusammenführen"],
    host_track_class: ["ver el progreso de la clase","suivre les progrès de la classe","den Klassenfortschritt verfolgen"],
    host_accessibility: ["Informe de accesibilidad y guía técnica","Rapport d’accessibilité et fiche technique","Bericht zur Barrierefreiheit und technische Hinweise"],
    host_voice_none: ["Este dispositivo no tiene voz disponible. Puedes seguir escribiendo.","La voix est indisponible sur cet appareil. Tu peux continuer à taper.","Auf diesem Gerät ist keine Stimme verfügbar. Du kannst weiter tippen."],
    host_voice_quiet: ["El modo de lector de pantalla ha silenciado la voz.","Le mode lecteur d’écran a coupé la voix.","Der Screenreader-Modus hat die Stimme ausgeschaltet."],
    host_voice_info: ["La lectura usa la voz del dispositivo. Algunas voces usan Internet. Desactiva esta opción si tu escuela solo permite voces sin conexión.","La lecture utilise les voix de ton appareil. Certaines passent par Internet. Désactive la voix si ton école exige le mode hors ligne.","Das Vorlesen nutzt die Stimmen deines Geräts. Manche brauchen Internet. Schalte die Stimme aus, wenn deine Schule nur Offline-Stimmen erlaubt."],
    host_qr_error: ["No se pudo crear el QR. Elige Copiar código o Guardar resultados.","Le QR n\u2019a pas pu être créé. Choisis Copier le code ou Enregistrer les résultats.","Der QR-Code ist nicht verfügbar. Wähle Code kopieren oder Ergebnisse speichern."],
    host_copy_ok: ["Código copiado. Compártelo con tu docente.","Code copié. Transmets-le à ton enseignant.","Code kopiert. Gib ihn deiner Lehrkraft."],
    host_copy_error: ["No se pudo copiar el código. Elige Guardar resultados.","Copie impossible. Choisis Enregistrer les résultats.","Kopieren fehlgeschlagen. Wähle Ergebnisse speichern."],
    host_saving_offline: ["Guardando…","Enregistrement…","Wird gespeichert…"],
    host_offline_ready: ["Ya puedes practicar sin conexión en este dispositivo.","Tu peux maintenant t\u2019exercer hors ligne sur cet appareil.","Du kannst auf diesem Gerät jetzt offline üben."],
    host_offline_error: ["Faltan archivos. Revisa la conexión y el espacio disponible e inténtalo de nuevo.","Certains fichiers manquent. Vérifie ta connexion et l\u2019espace disponible, puis réessaie.","Einige Dateien fehlen. Prüfe deine Verbindung und den Speicherplatz und versuche es erneut."],
    host_hub_ready: ["Conexión con el distrito activa","Connexion au district active","Mit dem Schulbezirk verbunden"],
    host_result_start: ["Comenzó la descarga de tus resultados para el docente.","Le téléchargement de tes résultats pour ton enseignant a commencé.","Der Download deiner Ergebnisse für die Lehrkraft hat begonnen."],
    host_result_retry: ["No se pudieron guardar los resultados. Inténtalo de nuevo o muestra el código QR.","Impossible d\u2019enregistrer les résultats. Réessaie ou montre le code QR.","Ergebnisse konnten nicht gespeichert werden. Probiere es erneut oder zeige den QR-Code."],
    host_send: ["Enviar al docente · Sala {room}","Envoyer à l\u2019enseignant · Salle {room}","An Lehrkraft senden · Raum {room}"],
    host_sending: ["Enviando · Sala {room}…","Envoi · Salle {room}…","Wird gesendet · Raum {room}…"],
    host_ready_room: ["Sala {room} lista. Tú decides cuándo enviar los resultados.","La salle {room} est prête. Tu choisis quand envoyer tes résultats.","Raum {room} ist bereit. Du entscheidest, wann du deine Ergebnisse sendest."],
    host_wait_room: ["Termina una práctica antes de enviar resultados a la sala {room}.","Termine un exercice avant d\u2019envoyer tes résultats à la salle {room}.","Schließe eine Übung ab, bevor du Ergebnisse an Raum {room} sendest."],
    host_encrypting: ["Cifrando y enviando los resultados a la sala {room}…","Chiffrement et envoi des résultats à la salle {room}…","Ergebnisse werden verschlüsselt und an Raum {room} gesendet…"],
    host_room_offline: ["No hay conexión para el envío cifrado. Guarda los resultados o muestra el código QR.","Envoi chiffré indisponible hors ligne. Enregistre tes résultats ou montre le code QR.","Offline ist kein verschlüsselter Versand möglich. Speichere die Ergebnisse oder zeige den QR-Code."],
    host_sent_room: ["Enviado a la sala {room}.","Envoi à la salle {room} effectué.","An Raum {room} gesendet."],
    host_room_receipt: ["Se enviaron los resultados cifrados de las prácticas ({count}) a la sala {room}. Guarda una copia hasta que tu docente lo confirme.","Résultats chiffrés envoyés à la salle {room} ({count} exercices). Garde une copie en attendant la confirmation de ton enseignant.","Verschlüsselte Ergebnisse an Raum {room} gesendet ({count} × Übung). Behalte eine Kopie bis zur Bestätigung durch deine Lehrkraft."],
    host_retry_room: ["La sala {room} no confirmó el envío. Vuelve a enviar, guarda los resultados o muestra el código QR.","Pas de confirmation de la salle {room}. Réessaie, enregistre tes résultats ou montre le code QR.","Keine Bestätigung von Raum {room}. Versuche es erneut, speichere die Ergebnisse oder zeige den QR-Code."],
    host_retry_short: ["Envío sin confirmar. Vuelve a intentarlo.","Envoi non confirmé. Réessaie.","Versand nicht bestätigt. Versuche es erneut."],
    host_focus: ["Enfoque","Focus","Fokus"],
    host_voice: ["Voz","Voix","Stimme"],
    host_more: ["Más","Plus","Mehr"],
    host_switch: ["Cambiar de estudiante","Changer d'élève","Person wechseln"],
    host_file: ["Guardar resultados","Enregistrer les résultats","Ergebnisse speichern"],
    host_qr: ["Mostrar código QR","Afficher le code QR","QR-Code zeigen"],
    host_latest: ["Última práctica","Dernier exercice","Letzte Übung"],
    host_all: ["Las {n} prácticas","Les {n} exercices","Alle {n} Übungen"],
    host_link_included: ["Incluido en este enlace: {items}. Quien tenga el enlace puede leer estos campos.","Inclus dans ce lien : {items}. Toute personne ayant ce lien peut lire ces champs.","In diesem Link enthalten: {items}. Wer den Link hat, kann diese Felder lesen."],
    host_link_class: ["enlace para toda la clase (sin código de estudiante)","lien pour toute la classe (sans code élève)","Klassenlink (ohne Lernendencode)"],
    host_link_code: ["código de estudiante ({code})","code élève ({code})","Lernendencode ({code})"],
    host_link_text: ["texto personalizado ({len} caracteres)","texte personnalisé ({len} caractères)","eigener Text ({len} Zeichen)"],
    host_link_trimmed: ["texto personalizado (acortado de {raw} a 500 caracteres)","texte personnalisé (raccourci de {raw} à 500 caractères)","eigener Text (von {raw} auf 500 Zeichen gekürzt)"],
    host_link_keys: ["teclas elegidas ({keys})","touches choisies ({keys})","gewählte Tasten ({keys})"],
    host_link_supports: ["apoyos y ajustes","aides et réglages","Hilfen und Einstellungen"],
    host_link_goals: ["metas ({goals})","objectifs ({goals})","Ziele ({goals})"],
    host_link_room: ["enlace de sala Mailbox Lite","lien de salle Mailbox Lite","Mailbox-Lite-Raumlink"],
    host_scope: ["Resultados para compartir","Résultats à partager","Ergebnisse zum Teilen"],
    host_learner: ["Estudiante","Élève","Lerncode"],
    host_device: ["En este dispositivo","Sur cet appareil","Auf diesem Gerät"],
    host_local: ["Práctica local sin cuenta","Exercice local sans compte","Lokal üben ohne Konto"],
    host_close: ["Cerrar","Fermer","Schließen"],
    host_copy: ["Copiar código","Copier le code","Code kopieren"],
    host_qr_hint: ["Mantén la pantalla quieta para que tu docente pueda escanear el código.","Garde l'écran immobile pendant que ton enseignant scanne le code.","Halte das Gerät ruhig, während deine Lehrkraft den Code scannt."],
    host_backup: ["Guardar copia","Créer une sauvegarde","Sicherung speichern"],
    host_restore: ["Cargar copia","Charger une sauvegarde","Sicherung laden"],
    host_replace: ["\u00bfReemplazar el progreso de mecanograf\u00eda de {learner} en este dispositivo con la copia?", "Remplacer les progr\u00e8s de frappe de {learner} sur cet appareil par la sauvegarde ?", "Gespeicherten Tippfortschritt von {learner} auf diesem Ger\u00e4t durch die Sicherung ersetzen?"],
    host_demo: ["Ver ejemplo","Voir un exemple","Beispiel ansehen"],
    host_offline: ["Guardar sin conexión","Enregistrer hors ligne","Offline speichern"],
    host_exit_sample: ["Salir del ejemplo","Quitter l'exemple","Beispiel verlassen"],
    host_voice_off: ["Voz inactiva","Voix inactive","Stimme aus"],
    host_voice_on: ["Voz activa","Voix active","Stimme an"],
    host_focus_on: ["Enfoque activo","Focus actif","Fokus an"],
    finger_LP: ["meñique izquierdo","auriculaire gauche","linker kleiner Finger"],
    finger_LR: ["anular izquierdo","annulaire gauche","linker Ringfinger"],
    finger_LM: ["dedo medio izquierdo","majeur gauche","linker Mittelfinger"],
    finger_LI: ["índice izquierdo","index gauche","linker Zeigefinger"],
    finger_T: ["cualquier pulgar","un des deux pouces","Daumen nach Wahl"],
    finger_RI: ["índice derecho","index droit","rechter Zeigefinger"],
    finger_RM: ["dedo medio derecho","majeur droit","rechter Mittelfinger"],
    finger_RR: ["anular derecho","annulaire droit","rechter Ringfinger"],
    finger_RP: ["meñique derecho","auriculaire droit","rechter kleiner Finger"],
    finger_any: ["cualquier dedo","un doigt au choix","beliebiger Finger"],
    a11y_retry_same_aria: ["Repetir {name} con el mismo texto","Recommencer {name} avec le même texte","{name} mit demselben Text wiederholen"],
    a11y_session_actions: ["Opciones de la práctica","Actions de l'exercice","Aktionen für diese Übung"],
    a11y_back_to_menu: ["Volver al menú","Retour au menu","Zurück zum Menü"],
    active_accuracy: ["prec.","préc.","genau"],
    active_lang: ["Idioma","Langue","Sprache"],
    active_per_min: ["palabras por minuto","mots par minute","Wörter pro Minute"],
    active_chars_min: ["caracteres por minuto","caractères par minute","Zeichen pro Minute"],
    host_sample: ["Ejemplo de estudiante · Cambios temporales","Exemple d'élève · Changements temporaires","Beispielprofil · Änderungen sind vorübergehend"],
    host_summary: ["Resumen de {n} prácticas","Bilan de {n} exercices","Übersicht über {n} Übungen"],
    host_practice_only: ["Solo práctica","Entraînement uniquement","Nur zum Üben"],
    host_saved: ["Guardado para usar sin conexión","Enregistré hors ligne","Offline verfügbar"],
    host_teachers: ["Docentes","Enseignants","Lehrkräfte"],
    host_assign: ["Asignar práctica","Donner un exercice","Übung zuweisen"],
    host_change_title: ["Cambiar de estudiante en este dispositivo","Changer d'élève sur cet appareil","Person auf diesem Gerät wechseln"],
    host_cancel: ["Cancelar","Annuler","Abbrechen"],
    host_student_code: ["Código del estudiante","Code de l'élève","Lerncode"],
    host_switch_help: ["Escribe el código que usas en este dispositivo. Deja el campo vacío para volver a la práctica local.","Saisis ton code sur cet appareil. Laisse le champ vide pour revenir à l'exercice local.","Gib deinen Lerncode für dieses Gerät ein. Lass das Feld leer, um zum lokalen Üben zurückzukehren."],
    host_scope_title: ["Guardar los resultados en un archivo JSON","Enregistrer les résultats au format JSON","Ergebnisse als JSON-Datei speichern"],
    host_active_controls: ["Controles de práctica","Commandes de l'exercice","Steuerung der Übung"],
    host_more_controls: ["Más opciones","Autres options","Weitere Optionen"],
    host_student_return: ["Código QR de resultados","Code QR des résultats","QR-Code für die Ergebnisse"],
    rating_5: ["Excelente precisión y ritmo","Excellente précision et bon rythme","Sehr genau und flüssig"],
    rating_4: ["Muy buena precisión","Très bonne précision","Sehr genau"],
    rating_3: ["Progreso constante","Progrès réguliers","Stetiger Fortschritt"],
    rating_2: ["Tus dedos aprenden el movimiento","Tes doigts retiennent les gestes","Die Bewegungen werden vertrauter"],
    rating_1: ["Práctica completada. Cada intento cuenta.","Exercice terminé. Chaque essai compte.","Geschafft. Jeder Versuch zählt."],
    stars_of_five: ["{n} de 5 estrellas","{n} étoiles sur 5","{n} von 5 Sternen"],
    lesson_report: ["Completaste {name}. {speed} palabras por minuto, {acc} por ciento de precisión. El resumen está listo.","Exercice {name} terminé. {speed} mots par minute et {acc} pour cent de précision. Le bilan est prêt.","{name} abgeschlossen. {speed} Wörter pro Minute und {acc} Prozent Genauigkeit. Die Übersicht ist bereit."],
    view_drill: ["Práctica de mecanografía en curso","Exercice de frappe en cours","Laufende Tippübung"],
    view_menu: ["Inicio de práctica de mecanografía","Accueil des exercices de frappe","Startseite für Tippübungen"],
    view_prep: ["Preparación para la práctica","Préparation de l'exercice","Übung vorbereiten"],
    view_summary: ["Resumen de la práctica","Bilan de l'exercice","Übungsergebnisse"],
    capture_ready: ["Texto listo. ","Le texte est prêt. ","Der Text ist bereit. "],
    capture_paused: ["Pausa. Pulsa Continuar para seguir. ","Exercice en pause. Sélectionne Reprendre pour continuer. ","Pause. Wähle Fortsetzen, um weiterzutippen. "],
    capture_reading: ["Tiempo de lectura. Comienza al terminar la cuenta atrás. ","Temps de lecture. Commence après le décompte. ","Lesezeit. Beginne nach dem Countdown. "],
    capture_flow: ["Puedes seguir si te equivocas. Verás los errores al final. ","Tu peux continuer après une erreur. Tu verras tes erreurs à la fin. ","Du kannst bei Fehlern weitertippen. Deine Fehler siehst du am Ende. "],
    capture_keys: ["Usa el teclado, la pantalla táctil o un pulsador. También puedes pegar texto. Pulsa F2 para oír la siguiente tecla o Esc para salir.","Utilise le clavier, l'écran tactile ou un contacteur. Tu peux aussi coller du texte. Appuie sur F2 pour écouter la touche suivante ou sur Échap pour quitter.","Nutze die Tastatur, den Touchscreen oder einen Taster. Du kannst auch Text einfügen. F2 wiederholt die nächste Taste. Mit Esc kannst du die Übung verlassen."],
    cue_pace: ["Ritmo orientativo de {n} PPM","Rythme indicatif de {n} MPM","Richtwert {n} WPM"],
    cue_keep_going: ["Sigue. Repasa esta tecla al final.","Continue. Tu reverras cette touche à la fin.","Mach weiter. Übe diese Taste am Ende noch einmal."],
    cue_retry: ["Prueba otra vez con {key}.","Réessaie avec {key}.","Versuche es noch einmal mit {key}."],
    cue_space: ["Espacio","Espace","Leertaste"],
    cue_space_dot: ["Escribe la tecla resaltada. Un punto (·) indica un espacio.","Tape la touche en surbrillance. Un point (·) indique une espace.","Drücke die markierte Taste. Ein Punkt (·) steht für ein Leerzeichen."],
    review_more: ["Repasa {keys} y consulta más resultados","Révise {keys} et consulte les résultats","{keys} üben und mehr Ergebnisse ansehen"],
    review_one: ["Practicar {key}","Travailler {key}","{key} üben"],
    review_title: ["Teclas para repasar","Touches à revoir","Tasten zum Üben"],
    review_position: ["Posición {n}","Position {n}","Position {n}"],
    review_expected: ["se pedía","attendu","erwartet"],
    review_entered: ["escribiste","saisi","eingegeben"],
    review_attempts: ["{n} intentos","{n} essais","{n} Versuche"],
    review_kept: ["Seguiste escribiendo. Puedes volver a practicar estas teclas.","Tu as continué à taper. Tu peux retravailler ces touches.","Du hast weitergeschrieben. Diese Tasten kannst du noch üben."],
    review_corrected: ["Corregiste estas teclas mientras escribías.","Tu as corrigé ces touches en tapant.","Diese Tasten hast du beim Tippen korrigiert."],
    review_copy: ["Copiar el repaso","Copier les corrections","Korrekturen kopieren"],
    summary_notes: ["Reflexión, etiquetas y notas","Bilan, catégories et notes","Rückblick, Kategorien und Notizen"],
    milestone_first: ["Primera práctica","Premier exercice","Erste Übung"],
    milestone_reached: ["Logro · ","Réussite · ","Meilenstein · "],
    focus_reason_pinned: ["Práctica breve con la tecla","Petit exercice sur la touche","Kurze Übung für die Taste"],
    review_intro: ["Fíjate en las teclas resaltadas. Tómate tu tiempo.","Repère les touches en surbrillance. Prends ton temps.","Achte auf die markierten Tasten. Lass dir Zeit."],
    warmup_mode: ["Calentamiento","Échauffement","Aufwärmen"],
    this_session_won_t_be_saved_no_pressur: [" · Esta práctica no se guardará."," · Cet exercice ne sera pas enregistré."," · Diese Übung wird nicht gespeichert."],
    spoken_position: ["Carácter {n} de {total}.","Caractère {n} sur {total}.","Zeichen {n} von {total}."],
    spoken_finger: ["Usa el dedo indicado. {finger}.","Utilise ce doigt. {finger}.","Finger für diese Taste. {finger}."],
    spoken_miss: ["Se esperaba {expected}. Pulsaste {actual}.","Touche attendue, {expected}. Touche saisie, {actual}.","Erwartet wurde {expected}. Du hast {actual} gedrückt."],
    spoken_attempt: ["Intento {n}.","Essai {n}.","Versuch {n}."],
    practice_text: ["Texto de práctica  ","Texte d'entraînement  ","Übungstext  "],
    label_optional: ["Etiqueta (opcional)","Étiquette (facultatif)","Bezeichnung (optional)"],
    clear_draft: ["Borrar borrador","Effacer le brouillon","Entwurf löschen"],
    edit: ["Editar","Modifier","Bearbeiten"],
    drill: ["Ejercicio","Exercice","Übung"],
    a11y_saved_custom_drills: ["Ejercicios personalizados guardados","Exercices personnalisés enregistrés","Gespeicherte benutzerdefinierte Übungen"],
    a11y_remove_custom_drill: ["Quitar práctica personalizada","Supprimer l'exercice personnalisé","Benutzerdefinierte Übung entfernen"],
    a11y_edit_custom_drill: ["Editar {name}","Modifier {name}","{name} bearbeiten"],
    a11y_delete_custom_drill: ["Eliminar {name}","Supprimer {name}","{name} löschen"],
    a11y_copy_student_link_for: ["Copiar enlace para estudiantes de {name}","Copier le lien élève de {name}","Link für Lernende zu {name} kopieren"],
    a11y_open_drill_prep_aria: ["Abrir preparación {label}","Ouvrir la préparation {label}","Vorbereitung für {label} öffnen"],
    a11y_untitled_custom_drill: ["ejercicio personalizado sin título","exercice personnalisé sans titre","Unbenannte benutzerdefinierte Übung"],
    sr_custom_drill_draft_cleared: ["Borrador de ejercicio personalizado borrado.","Brouillon d'exercice personnalisé effacé.","Entwurf der benutzerdefinierten Übung gelöscht."],
    custom_title: ["Texto propio","Texte personnalisé","Eigener Text"],
    custom_once: ["Practicar una vez","S’entraîner une fois","Einmal üben"],
    custom_try: ["Practica una vez para registrar el resultado sin añadir el texto a tu biblioteca.","Entraîne-toi une fois pour enregistrer ton résultat sans ajouter le texte à ta bibliothèque.","Übe einmal, um das Ergebnis zu erfassen, ohne den Text in die Bibliothek aufzunehmen."],
    custom_limit: ["Los cinco espacios están ocupados. Aún puedes practicar una vez.","Les cinq places sont prises. Tu peux encore t’entraîner une fois.","Alle fünf Plätze sind belegt. Du kannst trotzdem einmal üben."],
    custom_ready: ["Listo para practicar.","Tu peux commencer.","Bereit zum Üben."],
    custom_bounds: ["Usa de 5 a 500 caracteres. Varios espacios seguidos cuentan como uno.","Utilise de 5 à 500 caractères. Les espaces consécutives comptent pour une seule.","Verwende 5 bis 500 Zeichen. Mehrere Leerzeichen hintereinander zählen als eines."],
    custom_edit: ["Editar texto guardado","Modifier le texte enregistré","Gespeicherten Text bearbeiten"],
    custom_update: ["Actualizar y abrir","Mettre à jour et ouvrir","Aktualisieren und öffnen"],
    custom_save: ["Guardar y practicar","Enregistrer et s’entraîner","Speichern und üben"],
    custom_library: ["Textos guardados","Textes enregistrés","Gespeicherte Texte"],
    custom_discard: ["¿Quieres reemplazar los cambios sin guardar por este texto?","Remplacer tes modifications non enregistrées par ce texte ?","Ungespeicherte Änderungen durch diesen gespeicherten Text ersetzen?"],
    custom_replace: ["Reemplazar borrador","Remplacer le brouillon","Entwurf ersetzen"],
    custom_card: ["Practica con tus palabras o con un texto breve.","Entraîne-toi avec tes mots ou un court passage.","Übe mit eigenen Wörtern oder einem kurzen Text."],
    cue_shortcuts: ["F2 repite la tecla · Esc abre las opciones de salida.","F2 répète la touche · Échap propose de quitter.","F2 wiederholt die Taste · Esc öffnet die Optionen zum Beenden."],
    cue_characters: ["caracteres","caractères","Zeichen"],
    cue_system_keys: ["Usar teclado del dispositivo","Clavier de l’appareil","Gerätetastatur nutzen"],
    cue_open_keys: ["Mostrar teclado","Afficher le clavier","Tastatur anzeigen"],
    cue_input_help: ["Usa un teclado, la pantalla táctil, un pulsador, el dictado o un método de entrada de tu idioma.","Utilise un clavier, l’écran tactile, un contacteur, la dictée ou une méthode de saisie dans ta langue.","Du kannst mit Tastatur, Touchscreen, Taster, Diktierfunktion oder einer Eingabemethode deiner Sprache schreiben."],
    cue_continue: ["¡Sigue!","Continue !","Weiter so!"],
    device_backup_hint: ["El progreso solo está en esta pestaña. Guarda una copia privada antes de salir.","Tes progrès restent dans cet onglet. Fais une sauvegarde privée avant de partir.","Dein Fortschritt bleibt in diesem Tab. Erstelle vor dem Schließen eine private Sicherung."],
    // BEGIN shared Typing Lab labels
    "20_35_words_quick_focus": ["20-35 palabras · enfoque rápido","20-35 mots · concentration rapide","20-35 Wörter · schneller Fokus"],
    "35_55_words_default": ["35-55 palabras · predeterminado","35-55 mots · par défaut","35-55 Wörter · Standard"],
    "55_80_words_endurance": ["55-80 palabras · resistencia","55-80 mots · endurance","55-80 Wörter · Ausdauer"],
    "a11y_accents_helper_chromebook": ["Ayuda de acentuación en {language} para Chromebooks con teclado de EE. UU.","Aide aux accents en {language} pour les Chromebooks à clavier américain","Eingabehilfe für Akzente auf US-Chromebooks ({language})"],
    "a11y_apply_imported_profile": ["¿Aplicar perfil importado?","Appliquer le profil importé ?","Importiertes Profil anwenden?"],
    "a11y_are_you_sure": ["¿Estás completamente seguro?","En êtes-vous absolument certain ?","Sind Sie sich absolut sicher?"],
    "a11y_autobuild_missed_keys": ["Crear automáticamente una práctica breve con las {count} teclas que fallaste en esta sesión","Créer automatiquement un court exercice avec les {count} touches manquées cette session","Automatisch eine kurze Übung aus den {count} Tasten erstellen, die Sie in dieser Sitzung verpasst haben"],
    "a11y_az_confidence_ribbon": ["Fluidez con las teclas de la A a la Z","Aisance sur les touches de A à Z","Tippsicherheit bei den Tasten A bis Z"],
    "a11y_az_key_measured_title": ["{key} · {acc}% de precisión{wpm} en {tries} intentos. Pulsa para practicar.","{key} · précision de {acc} %{wpm} en {tries} essais. Activer pour travailler cette touche.","{key} · {acc} % Genauigkeit{wpm} bei {tries} Versuchen. Zum Üben auswählen."],
    "a11y_az_key_unmeasured_title": ["{key} · Sin datos. Pulsa para practicar.","{key} · Aucune mesure. Activer pour travailler cette touche.","{key} · Noch keine Messung. Zum Üben auswählen."],
    "a11y_az_key_wpm_part": [" · unas {wpm} ppm"," · environ {wpm} mots/min"," · ca. {wpm} WPM"],
    "a11y_az_mastery_board": ["Dominio de las teclas de la A a la Z","Maîtrise des touches de A à Z","Beherrschung der Tasten A bis Z"],
    "a11y_az_practice_selector": ["Elegir una tecla de la A a la Z para practicar","Choisir une touche de A à Z à travailler","Taste von A bis Z zum Üben auswählen"],
    "a11y_baseline_and_current_metrics": ["Métricas iniciales y actuales","Mesures initiales et actuelles","Basisdaten und aktuelle Metriken"],
    "a11y_baseline_wpm_title": ["Punto de partida · {wpm} PPM","Niveau de départ · {wpm} MPM","Basis · {wpm} WPM"],
    "a11y_battle_mode_typing_play_area": ["Área de juego de escritura en Modo Batalla","Zone de frappe du mode Duel","Schreibbereich für Duell-Modus"],
    "a11y_battle_paused": ["Batalla en pausa. ","Combat en pause. ","Duell pausiert."],
    "a11y_battle_target": ["Objetivo de escritura de batalla. ","Cible de frappe du combat. ","Schreibziel für das Duell."],
    "a11y_battle_type_aria": ["{lead} Escribe {target}. Se admiten teclados físicos, teclados táctiles, entrada por conmutador, pegar, dictado y métodos de entrada.","{lead} Tapez {target}. Les claviers physiques, tactiles, contacteurs, le collage, la dictée et les méthodes de saisie alternatives sont pris en charge.","{lead} Tippen {target}. Physische Tastaturen, Touch-Tastaturen, Schalteingaben, Einfügen, Diktat und Eingabemethoden werden unterstützt."],
    "a11y_benchmark_passage_style": ["Tipo de texto de la prueba de referencia","Type de texte pour l’évaluation de référence","Textart für den Vergleichstest"],
    "a11y_calm_breezes_remaining": ["Brisas suaves restantes, {left} de {max}","Brises douces restantes, {left} sur {max}","Verbleibende sanfte Brisen, {left} von {max}"],
    "a11y_celebration_off_aria": ["Activar modo de celebración adaptado al tema.","Activer le mode célébration assorti au thème.","Themenbezogenen Feier-Modus einschalten."],
    "a11y_celebration_off_title": ["Celebración DESACTIVADA: haz clic para recompensas temáticas","Célébration DÉSACTIVÉE — cliquer pour les récompenses à thème","Feier AUS — klicken für themenbezogene Belohnungen"],
    "a11y_celebration_on_aria": ["El modo de celebración está activado. Haz clic para desactivarlo.","Le mode célébration est activé. Cliquez pour le désactiver.","Feier-Modus ist an. Klicken zum Ausschalten."],
    "a11y_celebration_on_title": ["Celebración ACTIVADA: haz clic para desactivar","Célébration ACTIVÉE — cliquer pour désactiver","Feier AN — klicken zum Ausschalten"],
    "a11y_character_rate_session_data": ["Datos de sesión por tasa de caracteres","Données de séance en caractères par minute","Sitzungsdaten zur Zeichenrate"],
    "a11y_chars_complete_vt": ["{done} de {total} caracteres completados","{done} caractères sur {total} complétés","{done} von {total} Zeichen abgeschlossen"],
    "a11y_checkin_choices": ["Opciones de evaluación rápida","Choix de bilan","Check-in-Optionen"],
    "a11y_clear_all_data": ["¿Borrar todos los datos de práctica de mecanografía?","Effacer toutes les données d'entraînement de frappe ?","Alle Schreibübungsdaten löschen?"],
    "a11y_clear_history_note_search": ["Borrar búsqueda de notas del historial","Effacer la recherche dans les notes d'historique","Suche in Historien-Notizen löschen"],
    "a11y_clear_iep_goal": ["¿Borrar meta de IEP?","Effacer l'objectif IEP ?","IEP Ziel löschen?"],
    "a11y_click_to_practice_key": ["{tip} · Pulsa para practicar {key}","{tip} · Activer pour travailler la touche {key}","{tip} · Zum Üben von {key} auswählen"],
    "a11y_coach_suggests_drill": ["El guía sugiere practicar {name}. {reason}","Le guide suggère de s'entraîner sur {name}. {reason}","Coach empfiehlt {name} zu üben. {reason}"],
    "a11y_combo_shield_charge": ["Carga del escudo de combo, {charge} de 4","Charge du bouclier de série, {charge} sur 4","Schildladung für die Serie, {charge} von 4"],
    "a11y_combo_shield_title": ["Recupera un escudo al completar cuatro series seguidas con una precisión de al menos el 92 %.","Quatre réussites consécutives avec au moins 92 % de précision rétablissent un bouclier.","Vier Treffer in Folge mit mindestens 92 % Genauigkeit stellen einen Schutzschild wieder her."],
    "a11y_compare_pick_suffix": [" (para comparar)"," (pour comparaison)"," (zum Vergleich ausgewählt)"],
    "a11y_cpm_chart_aria": ["Gráfico de progreso de velocidad de caracteres para las últimas {count} sesiones de CPM","Graphique de progression de la vitesse de frappe pour les {count} dernières sessions CPM","Fortschrittsdiagramm der Zeichenrate für die letzten {count} CPM-Sitzungen"],
    "a11y_curriculum_completion": ["Progreso en el curso de mecanografía","Avancement du parcours de frappe","Fortschritt im Tippkurs"],
    "a11y_date_cpm_acc": ["{date}: {cpm} CPM, {acc}% de precisión","{date} : {cpm} CPM, précision de {acc} %","{date}: {cpm} CPM, {acc}% Genauigkeit"],
    "a11y_dictation_controls": ["Controles de dictado","Commandes de dictée","Diktierfunktionen"],
    "a11y_discard_session_title": ["¿Descartar esta sesión?","Abandonner cette session ?","Diese Sitzung verwerfen?"],
    "a11y_drill_favorite_part": [" (favorito)"," (favori)"," (Favorit)"],
    "a11y_drill_locked_part": [" (bloqueado: {hint})"," (verrouillé : {hint})"," (gesperrt: {hint})"],
    "a11y_drill_pin_aria": ["Fijar {name} como favorito","Épingler {name} dans les favoris","{name} als Favorit pinnen"],
    "a11y_drill_unpin_aria": ["Desmarcar {name} como favorito","Retirer {name} des favoris","{name} aus Favoriten entfernen"],
    "a11y_drill_wpm_acc": ["{name}: {wpm} PPM / {acc}%","{name} : {wpm} MPM / {acc} %","{name}: {wpm} WPM / {acc}%"],
    "a11y_error_heatmap": ["Mapa de calor de errores","Carte de chaleur des erreurs","Fehler-Heatmap"],
    "a11y_errors_by_finger_aria": ["Errores por dedo: {items}","Erreurs par doigt : {items}","Fehler pro Finger: {items}"],
    "a11y_eta_sec_aria": ["Aproximadamente {sec} segundos restantes","Temps restant estimé : {sec} secondes","Geschätzte {sec} Sekunden verbleibend"],
    "a11y_explain_the_typing_speed_and_accuracy_tradeoff": ["Explica el equilibrio entre velocidad y precisión al escribir","Expliquer le compromis entre vitesse et précision de frappe","Verhältnis zwischen Schreibgeschwindigkeit und Genauigkeit erklären"],
    "a11y_export_cert_title": ["Abrir un certificado de mecanografía para imprimir, de kínder al grado 12","Ouvrir un certificat de frappe à imprimer, de la maternelle à la fin du secondaire","Druckbare Urkunde zum Tastaturschreiben für die Schulstufen K–12 öffnen"],
    "a11y_export_family_title": ["Abrir un informe sencillo de una página para imprimir y compartir con la familia o los tutores","Ouvrir une fiche de progrès d’une page en langage clair à imprimer pour les familles et les responsables","Verständlichen Fortschrittsbericht für Familien und Betreuungspersonen öffnen, eine Seite zum Ausdrucken"],
    "a11y_export_json_title": ["Descargar resultados en formato JSON para que el docente los abra en packets-results.html","Télécharger les résultats au format JSON pour les ouvrir dans packets-results.html","Ergebnisse als JSON für Lehrkräfte zur Auswertung in packets-results.html herunterladen"],
    "a11y_export_mat_title": ["Imprimir en horizontal una guía de dedos apta para personas con daltonismo y un cartel de postura para este teclado","Imprimer au format paysage une fiche des zones de frappe adaptée au daltonisme et une affiche de posture pour ce clavier","Fingerzonen für diese Tastatur und Haltungsposter im Querformat drucken, auch bei Farbsehschwäche lesbar"],
    "a11y_export_sett_title": ["Abrir el informe imprimible SETT para IEP o plan 504 que compara la evaluación inicial con las sesiones con apoyos tecnológicos","Ouvrir la synthèse imprimable SETT pour les plans IEP ou 504, qui compare la situation de départ aux séances avec aides techniques","SETT-Bericht für IEP oder 504 zum Ausdrucken öffnen. Er vergleicht den Ausgangswert mit Übungen mit technischen Hilfen."],
    "a11y_felt_reflection": ["sensación: {reflection}","Ressenti : {reflection}","Gefühl: {reflection}"],
    "a11y_filter_drills": ["Filtrar ejercicios","Filtrer les exercices","Übungen filtern"],
    "a11y_finger_error_many": ["{finger} · {count} errores ({pct}%)","{finger} · {count} erreurs ({pct} %)","{finger} · {count} Fehler ({pct} %)"],
    "a11y_finger_error_one": ["{finger} · {count} error ({pct}%)","{finger} · {count} erreur ({pct} %)","{finger} · {count} Fehler ({pct} %)"],
    "a11y_finger_percent_item": ["{finger} {pct} por ciento","{finger} {pct} pour cent","{finger} {pct} Prozent"],
    "a11y_generated_illustration": ["Ilustración generada basada en el texto de práctica","Illustration générée à partir du texte de l'exercice","Generierte Illustration basierend auf dem Übungstext"],
    "a11y_generated_image": ["Imagen generada basada en el texto de práctica","Image générée à partir du texte de l'exercice","Generiertes Bild basierend auf dem Übungstext"],
    "a11y_hull_shields_remaining": ["Escudos restantes, {left} de {max}","Boucliers restants, {left} sur {max}","Verbleibende Schutzschilde, {left} von {max}"],
    "a11y_i_understand_the_typing_speed_and_accuracy_trad": ["Comprendo el equilibrio entre velocidad y precisión al escribir","Je comprends le compromis entre vitesse et précision de frappe","Ich verstehe das Verhältnis zwischen Schreibgeschwindigkeit und Genauigkeit"],
    "a11y_iep_goal_wpm_title": ["Meta de IEP · {wpm} PPM","Objectif IEP · {wpm} MPM","IEP Ziel · {wpm} WPM"],
    "a11y_in_drill_quick_controls": ["Controles de pantalla y sonido del ejercicio","Affichage et son pendant l’exercice","Anzeige und Ton während der Übung"],
    "a11y_insert_accent_char": ["Insertar el carácter {char} de {language}{combo}","Insérer le caractère {char} en {language}{combo}","Zeichen {char} für {language} einfügen{combo}"],
    "a11y_key_backspace": ["Retroceso","Retour arrière","Rücktaste"],
    "a11y_key_enter": ["Intro","Entrée","Eingabetaste"],
    "a11y_key_error_many": ["{key} · {count} errores","{key} · {count} erreurs","{key} · {count} Fehler"],
    "a11y_key_error_one": ["{key} · {count} error","{key} · {count} erreur","{key} · {count} Fehler"],
    "a11y_key_pressed_title": ["Tecla pulsada {key} · {finger}","Touche utilisée {key} · {finger}","Gedrückt {key} · {finger}"],
    "a11y_label_accent": ["Acento {label}","Accent {label}","{label} Akzent"],
    "a11y_last_generated_passage": ["Último texto generado","Dernier texte généré","Zuletzt erstellter Text"],
    "a11y_locked_later_tier_aria": ["{tip}, disponible en un nivel posterior","{tip}, disponible à un niveau ultérieur","{tip}, erst ab einer späteren Stufe verfügbar"],
    "a11y_mascot_cogsworth": ["Cogsworth, el búho mecánico","Cogsworth, le hibou mécanique","Cogsworth, die mechanische Eule"],
    "a11y_mascot_inko": ["Inko, la sepia que cambia de color","Inko, la seiche qui change de couleur","Inko, die farbwechselnde Sepia"],
    "a11y_mascot_mochi": ["Mochi, el gatito kawaii","Mochi, le chaton kawaii","Mochi, das niedliche Kätzchen"],
    "a11y_mascot_pip": ["Pip, el pollito que escribe","Pip, le poussin qui tape au clavier","Pip, das tippende Küken"],
    "a11y_mascot_vex": ["Vex, la cara digital cuadriculada","Vex, le visage numérique quadrillé","Vex, das digitale Rastergesicht"],
    "a11y_new_keys_and_fingers": ["Teclas nuevas y el dedo para cada una","Nouvelles touches et doigt correspondant","Neue Tasten und der jeweilige Finger"],
    "a11y_next_text_prefix": ["Texto siguiente. ","Texte suivant. ","Nächster Text. "],
    "a11y_on_screen_keyboard": ["Teclado en pantalla","Clavier à l’écran","Bildschirmtastatur"],
    "a11y_open_drill": ["Abrir {name}","Ouvrir {name}","Öffne {name}"],
    "a11y_open_osk": ["Abrir el teclado en pantalla","Ouvrir le clavier à l'écran","Bildschirmtastatur öffnen"],
    "a11y_open_osk_dismissed": ["Abrir el teclado en pantalla después de cerrarlo","Rouvrir le clavier à l'écran après fermeture","Bildschirmtastatur öffnen, nachdem sie ausgeblendet wurde"],
    "a11y_pack_full_aria": ["Biblioteca de pasajes guardados llena. No se puede importar {label}","Bibliothèque d'extraits enregistrés pleine. Impossible d'importer {label}","Bibliothek für gespeicherte Texte voll. {label} kann nicht importiert werden."],
    "a11y_pack_import_many_aria": ["Importar pasajes {count} desde {label}","Importer {count} extraits depuis {label}","{count}-Texte von {label} importieren"],
    "a11y_pack_import_one_aria": ["Importar pasaje {count} desde {label}","Importer l'extrait {count} depuis {label}","{count}-Text von {label} importieren"],
    "a11y_pack_imported_aria": ["{label} ya importado","{label} déjà importé","{label} bereits importiert"],
    "a11y_pack_passages": ["Textos de {pack}","Textes du recueil {pack}","Texte aus {pack}"],
    "a11y_passage_generation_actions": ["Acciones de generación de textos","Actions de génération de texte","Aktionen zur Texterstellung"],
    "a11y_pause_battle_mode": ["Pausar modo batalla","Mettre en pause le mode combat","Duell-Modus pausieren"],
    "a11y_pause_rail_runner": ["Pausar Carrera sobre rieles","Mettre Course sur rails en pause","Schienenrennen pausieren"],
    "a11y_pause_sky_lanterns": ["Pausar Faroles en el cielo","Mettre Lanternes célestes en pause","Himmelslaternen pausieren"],
    "a11y_pause_turbo_relay": ["Pausar Relevo turbo","Mettre Relais turbo en pause","Turbostaffel pausieren"],
    "a11y_pin_favorite": ["Añadir a favoritos","Ajouter aux favoris","Als Favorit markieren"],
    "a11y_placement_next": ["Siguientes pasos","Étapes suivantes","Nächste Schritte"],
    "a11y_practice_key_aria": ["Practicar la tecla {key} ({tip})","Travailler la touche {key} ({tip})","Taste {key} üben ({tip})"],
    "a11y_practice_missed_aria": ["Practicar las {count} teclas erradas en esta sesión","Travailler les {count} touches manquées lors de cette session","Üben Sie die in dieser Sitzung verpassten {count} Tasten"],
    "a11y_practice_slowest_keys": ["Practicar las teclas que requieren más tiempo ({keys})","Travailler les touches qui demandent le plus de temps ({keys})","Tasten mit längerer Reaktionszeit üben ({keys})"],
    "a11y_practice_topic_grade": ["Practicar {topic} (grado {grade})","Travailler {topic} (niveau {grade})","{topic} üben (Klasse {grade})"],
    "a11y_prog_of_target": ["{current} de {target}","{current} sur {target}","{current} von {target}"],
    "a11y_progress_report_actions": ["Acciones del informe de progreso","Actions du rapport de progression","Aktionen für Fortschrittsberichte"],
    "a11y_quick_accommodation_presets": ["Ajustes rápidos de adecuaciones","Préréglages rapides d'aménagements","Schnell-Voreinstellungen für Hilfsmittel"],
    "a11y_quick_date_ranges": ["Rangos rápidos de fechas","Plages de dates rapides","Datumsbereiche schnell auswählen"],
    "a11y_quickstart_choices": ["Opciones para empezar a escribir","Choix pour commencer à taper","Schnellstart für Tippübungen"],
    "a11y_rail_runner_paused": ["Carrera sobre rieles en pausa. ","Course sur rails en pause. ","Schienenrennen pausiert. "],
    "a11y_rail_runner_scene": ["Pista sobre rieles en el cielo, ronda {wave}. {target}","Piste sur rails dans le ciel, vague {wave}. {target}","Schienenstrecke am Himmel, Welle {wave}. {target}"],
    "a11y_rail_runner_stage": ["Área de juego de Carrera sobre rieles","Zone de jeu de Course sur rails","Spielfeld für das Schienenrennen"],
    "a11y_rail_runner_target": ["Objetivo de Carrera sobre rieles. ","Cible de Course sur rails. ","Tippziel beim Schienenrennen. "],
    "a11y_recent_comparable_session_data": ["Datos de sesiones comparables recientes","Données récentes de séances comparables","Daten kürzlich vergleichbarer Sitzungen"],
    "a11y_reference_passage": ["Texto de referencia para copiar","Texte à recopier","Text zum Abtippen"],
    "a11y_refined_count": [" · ajustes realizados {count}×"," · retouché {count} fois"," · {count} Mal angepasst"],
    "a11y_remove_saved_passage": ["Quitar fragmento guardado","Supprimer le passage enregistré","Gespeicherten Text entfernen"],
    "a11y_replay_speed": ["Velocidad de reproducción de {speed}×","Vitesse de lecture {speed}×","Wiedergabegeschwindigkeit {speed}×"],
    "a11y_restore_earlier_image": ["Restaurar imagen anterior de {date}","Restaurer l'image précédente de {date}","Früheres Bild von {date} wiederherstellen"],
    "a11y_restore_full_backup": ["¿Restaurar copia de seguridad completa?","Restaurer la sauvegarde complète ?","Vollständiges Backup wiederherstellen?"],
    "a11y_resume_battle_mode": ["Reanudar modo batalla","Reprendre le mode combat","Duell-Modus fortsetzen"],
    "a11y_resume_rail_runner": ["Continuar Carrera sobre rieles","Reprendre Course sur rails","Schienenrennen fortsetzen"],
    "a11y_resume_saved_practice": ["Reanudar práctica guardada","Reprendre l'entraînement enregistré","Gespeicherte Übung fortsetzen"],
    "a11y_resume_sky_lanterns": ["Continuar Faroles en el cielo","Reprendre Lanternes célestes","Himmelslaternen fortsetzen"],
    "a11y_resume_turbo_relay": ["Continuar Relevo turbo","Reprendre Relais turbo","Turbostaffel fortsetzen"],
    "a11y_rows_in_stack_vt": ["{count} de {limit} filas en la pila","{count} sur {limit} lignes dans la pile","{count} von {limit} Zeilen im Stapel"],
    "a11y_saved_passages": ["Textos guardados","Textes enregistrés","Gespeicherte Texte"],
    "a11y_scrollable_practice_calendar_table": ["Tabla desplazable del calendario de práctica","Tableau déroulant du calendrier d'entraînement","Scrollbare Tabelle für Übungskalender"],
    "a11y_search_drill_history_notes": ["Buscar notas en el historial de ejercicios","Rechercher dans les notes d'historique","Notizen aus der Übungshistorie durchsuchen"],
    "a11y_search_drills_by_name_or_description": ["Buscar ejercicios por nombre o descripción","Rechercher des exercices par nom ou description","Übungen nach Name oder Beschreibung suchen"],
    "a11y_seconds_wpm_title": ["Segundos {start}-{end}: cerca de {wpm} PPM","Secondes {start}-{end} : environ {wpm} MPM","Sekunden {start}-{end}: etwa {wpm} WPM"],
    "a11y_selected_suffix": [" (selección actual)"," (sélection actuelle)"," (ausgewählt)"],
    "a11y_session_goal_met": ["{date}: {wpm} PPM / {acc}% - alcanzada","{date} : {wpm} MPM / {acc} % - atteint","{date}: {wpm} WPM / {acc}% - erreicht"],
    "a11y_session_goal_not_met": ["{date}: {wpm} PPM / {acc}% - no alcanzada","{date} : {wpm} MPM / {acc} % - non atteint","{date}: {wpm} WPM / {acc}% - nicht erreicht"],
    "a11y_session_metrics": ["Métricas de la sesión","Indicateurs de la séance","Sitzungsmetriken"],
    "a11y_session_summary": ["Sesión {num}, {date}, {name}, {wpm} palabras por minuto, {acc} por ciento de precisión","Séance {num}, {date}, {name}, {wpm} mots par minute, précision de {acc} pour cent","Übung {num}, {date}, {name}, {wpm} Wörter pro Minute, {acc} Prozent Genauigkeit"],
    "a11y_settings_sections": ["Secciones de ajustes","Sections des paramètres","Einstellungsbereiche"],
    "a11y_shortcut_pad": ["Práctica de atajos. Objetivo actual {target}. Pulsa {keys}.","Exercice de raccourcis. Objectif actuel {target}. Appuie sur {keys}.","Tastenkürzel üben. Aktuelles Ziel {target}. Drücke {keys}."],
    "a11y_sky_lanterns_area": ["Área de juego de Faroles en el cielo para practicar con calma y precisión","Zone de jeu de Lanternes célestes pour travailler la précision au calme","Spielfeld für Himmelslaternen zum ruhigen Üben der Genauigkeit"],
    "a11y_sky_lanterns_paused": ["Faroles en el cielo en pausa. ","Lanternes célestes en pause. ","Himmelslaternen pausiert. "],
    "a11y_sky_lanterns_scene": ["Faroles sobre el valle al anochecer. {target}","Lanternes au-dessus de la vallée au crépuscule. {target}","Laternen über dem Tal in der Dämmerung. {target}"],
    "a11y_sky_lanterns_target": ["Objetivo de Faroles en el cielo. ","Cible de Lanternes célestes. ","Tippziel bei den Himmelslaternen. "],
    "a11y_slowest_keys_title": ["Crear un ejercicio breve con las teclas que requieren más tiempo ({keys})","Créer un exercice court sur les touches qui demandent le plus de temps ({keys})","Kurze Übung für die Tasten erstellen, die mehr Zeit brauchen ({keys})"],
    "a11y_sort_drills": ["Ordenar ejercicios","Trier les exercices","Übungen sortieren"],
    "a11y_stack_rows_aria": ["Pila {label}: {count} de {limit} filas","Pile {label} : {count} sur {limit} lignes","{label} Stapel: {count} von {limit} Zeilen"],
    "a11y_stars_of_five": ["{stars} de 5 estrellas","{stars} étoiles sur 5","{stars} von 5 Sternen"],
    "a11y_stars_rating": ["{stars} de 5 estrellas · {label}","{stars} étoiles sur 5 · {label}","{stars} von 5 Sternen · {label}"],
    "a11y_start_drill_now": ["Comenzar esta práctica ahora","Commencer cet exercice maintenant","Diese Übung jetzt starten"],
    "a11y_switch_scanning_kb": ["Teclado con barrido por filas y columnas mediante pulsador","Clavier à balayage par lignes et colonnes avec contacteur","Tastatur mit Zeilen- und Spaltenscan per Taster"],
    "a11y_switch_theme": ["Cambiar al tema {label} ({sub})","Passer au thème {label} ({sub})","Zum {label}-Design ({sub}) wechseln"],
    "a11y_switch_theme_active": ["Cambiar al tema {label} ({sub}), actualmente activo","Passer au thème {label} ({sub}), actuellement actif","Zum {label}-Design ({sub}) wechseln, aktuell aktiv"],
    "a11y_switch_to_system_kb": ["Usar el teclado del dispositivo","Utiliser le clavier de l’appareil","Gerätetastatur verwenden"],
    "a11y_theme_label_sub": ["Tema {label} — {sub}","Thème {label} — {sub}","{label} Design — {sub}"],
    "a11y_this_is_an_ai_generated_drill": ["Este es un ejercicio generado por IA","Ceci est un exercice généré par IA","Dies ist eine AI-generierte Übung"],
    "a11y_timed_test_durations": ["Duraciones de la prueba de mecanografía","Durées de l’épreuve de frappe chronométrée","Dauer des Tipptests mit Zeitvorgabe"],
    "a11y_top_error_session": ["Error principal en esta sesión: {key}, {count} veces{finger}","Erreur principale cette session : {key}, {count} fois{finger}","Häufigster Fehler in dieser Sitzung: {key}, {count}-mal{finger}"],
    "a11y_tradeoff_chart": ["Gráfico de objetivos de mecanografía. Zona actual {zone}.","Graphique des objectifs de frappe. Zone actuelle {zone}.","Diagramm der Tippziele. Aktueller Bereich {zone}."],
    "a11y_turbo_relay_area": ["Pista de frases de Relevo turbo","Piste de phrases de Relais turbo","Spielfeld für die Turbostaffel mit Sätzen"],
    "a11y_turbo_relay_paused": ["Relevo turbo en pausa. ","Relais turbo en pause. ","Turbostaffel pausiert. "],
    "a11y_turbo_relay_ribbon": ["Frase de Relevo turbo. ","Phrase de Relais turbo. ","Satz der Turbostaffel. "],
    "a11y_turbo_relay_track": ["Pista solar de tres carriles. Has completado el {pct} por ciento y ocupas la posición {place}.","Piste solaire à trois voies. Tu as parcouru {pct} pour cent et tu occupes la place {place}.","Solarstrecke mit drei Spuren. Du hast {pct} Prozent geschafft und bist auf Platz {place}."],
    "a11y_typing_progress": ["Progreso de mecanografía","Progression de frappe","Schreibfortschritt"],
    "a11y_typing_target_hypothesis": ["Hipótesis de meta de mecanografía","Hypothèse sur l'objectif de frappe","Hypothese zum Schreibziel"],
    "a11y_unlock_earlier_tiers": ["Desbloquéala completando primero los niveles anteriores","Débloquez-le en réussissant d'abord les niveaux précédents","Schalten Sie sie frei, indem Sie vorherige Stufen abschließen"],
    "a11y_unlock_required_tier": ["alcanzar el nivel de dominio requerido","atteindre le niveau de maîtrise requis","Erforderliche Meisterstufe erreichen"],
    "a11y_unlocks_later_tier_title": ["{tip} (disponible en un nivel posterior)","{tip} (disponible à un niveau ultérieur)","{tip} (ab einer späteren Stufe verfügbar)"],
    "a11y_unpin_favorite": ["Quitar de favoritos","Retirer des favoris","Aus Favoriten entfernen"],
    "a11y_weekly_minutes_goal": ["Meta semanal de minutos de práctica activa","Objectif hebdomadaire en minutes de frappe active","Wochenziel in aktiven Tippminuten"],
    "a11y_welcome_choices": ["Opciones de bienvenida","Choix d'accueil","Begrüßungsoptionen"],
    "a11y_with_avg_wpm_aria": ["Con {label}: promedio de {wpm} PPM","Avec {label} : moyenne de {wpm} MPM","Mit {label}: durchschnittlich {wpm} WPM"],
    "a11y_without_avg_wpm_aria": ["Sin {label}: promedio de {wpm} PPM","Sans {label} : moyenne de {wpm} MPM","Ohne {label}: durchschnittlich {wpm} WPM"],
    "a_gentle_reach_up": ["un pequeño paso hacia arriba","un petit pas vers le haut","ein kleiner Schritt nach oben"],
    "a_note": ["Nota A: ","Note A : ","Notiz A: "],
    "a_slower_target_with_high_accuracy_may": ["Un objetivo más lento con alta precisión puede producir más texto por sesión. Pruébalo.","Un objectif plus lent avec une haute précision peut produire plus de texte par séance. Teste.","Ein langsameres Ziel mit hoher Genauigkeit kann pro Sitzung mehr Text erzeugen. Teste."],
    "a_soft_pulsing_dot_on_the_drill_screen": ["Un punto que late suavemente en la pantalla del ejercicio marca un ritmo constante. NO hay penalización por ir más lento — es una referencia, no una fecha límite. Útil para la planificación motora. Desactivado por defecto.","Un point qui pulse doucement sur l'écran de l'exercice marque un rythme régulier. Il n'y a AUCUNE pénalité à aller plus lentement — c'est une référence, pas une échéance. Utile pour la planification motrice. Désactivé par défaut.","Ein sanft pulsierender Punkt auf dem Übungsbildschirm markiert einen gleichmäßigen Rhythmus. Es gibt KEINE Strafe für langsameres Vorgehen — es ist eine Referenz, keine Frist. Hilfreich für die Bewegungsplanung. Standardmäßig aus."],
    "accent_color": ["Color de acento","Couleur d'accent","Akzentfarbe"],
    "accommodation_badges": ["Insignias de adaptaciones","Badges d'aménagements","Anpassungs-Abzeichen"],
    "accommodation_toggles_on_the_drill_int": ["Los interruptores de adaptaciones en la pantalla de introducción del ejercicio son totalmente accesibles por teclado con Tab — no se necesita ratón para ninguna parte de esta herramienta.","Les interrupteurs d'aménagement sur l'écran d'introduction de l'exercice sont entièrement accessibles au clavier via Tab — aucune souris requise pour aucune partie de cet outil.","Die Anpassungsschalter auf dem Übungs-Einführungsbildschirm sind über Tab vollständig per Tastatur erreichbar — für keinen Teil dieses Tools ist eine Maus erforderlich."],
    "accuracy": ["Precisión ","Précision ","Genauigkeit "],
    "accuracy_floor": ["Mínimo de precisión","Plancher de précision","Genauigkeitsuntergrenze"],
    "activate_focused_button_context_depend": ["Activar el botón enfocado (según el contexto)","Activer le bouton sélectionné (selon le contexte)","Fokussierte Schaltfläche aktivieren (kontextabhängig)"],
    "activate_the_focused_drill_card": ["Activar la tarjeta de ejercicio enfocada","Activer la carte d'exercice sélectionnée","Fokussierte Übungskarte aktivieren"],
    "active": ["★ Activa","★ Actif","★ Aktiv"],
    "adaptive_suggestion": ["💡 Sugerencia adaptativa: ","💡 Suggestion adaptative : ","💡 Adaptiver Vorschlag: "],
    "add_or_edit_a_note_saves_on_blur_or_ct": ["Agrega o edita una nota. Se guarda al perder el foco o con Ctrl+Enter.","Ajoute ou modifie une note. S'enregistre à la perte du focus ou avec Ctrl+Entrée.","Notiz hinzufügen oder bearbeiten. Speichert beim Verlassen des Feldes oder mit Strg+Enter."],
    "after_this_many_minutes_of_active_typi": ["Después de estos minutos de escritura activa (el tiempo en pausa no cuenta), muestra un recordatorio suave para tomar un descanso. Se activa una vez por ejercicio. Desactivado por defecto.","Après ce nombre de minutes de frappe active (le temps en pause n'est pas compté), affiche un rappel doux pour faire une pause. Se déclenche une fois par exercice. Désactivé par défaut.","Nach dieser Anzahl von Minuten aktiven Tippens (pausierte Zeit zählt nicht) wird eine sanfte Erinnerung zum Pausieren angezeigt. Wird einmal pro Übung ausgelöst. Standardmäßig aus."],
    "all_drills": ["Todos los ejercicios","Tous les exercices","Alle Übungen"],
    "amber": ["Ámbar","Ambre","Bernstein"],
    "assessment_2": ["📊 Evaluación","📊 Évaluation","📊 Bewertung"],
    "assessment_metrics_hidden": ["📊 Evaluación · métricas ocultas","📊 Évaluation · mesures masquées","📊 Bewertung · Kennzahlen ausgeblendet"],
    "assignment_hint": ["Revisa el texto y tus apoyos antes de empezar.","Vérifie le texte et tes aides avant de commencer.","Prüfe vor dem Start den Text und deine Hilfen."],
    "assignment_label": ["Práctica asignada","Exercice demandé","Aufgabe"],
    "assignment_name": ["Lista del docente","Liste de la classe","Wortliste der Lehrkraft"],
    "assignment_open": ["Abrir tarea","Ouvrir l’exercice","Aufgabe öffnen"],
    "attack_ready_pick_a_word_to_send": ["⚡ ATAQUE LISTO — elige una palabra para enviar","⚡ ATTAQUE PRÊTE — choisis un mot à envoyer","⚡ ANGRIFF BEREIT — wähle ein Wort zum Senden"],
    "b_note": ["Nota B: ","Note B : ","Notiz B: "],
    "back_to_menu": ["Volver al menú","Retour au menu","Zurück zum Menü"],
    "backup_action": ["Guardar copia privada","Sauvegarder ma copie privée","Private Kopie speichern"],
    "backup_confirm": ["Reemplazar datos actuales","Remplacer les données","Aktuelle Daten ersetzen"],
    "backup_corrupt": ["La copia está vacía o dañada.","Cette sauvegarde est vide ou endommagée.","Diese Sicherung ist leer oder beschädigt."],
    "backup_created": ["Comenzó la descarga de la copia privada. Guárdala en un lugar seguro.","Le téléchargement de la sauvegarde privée a commencé. Garde ce fichier en sécurité.","Der Download der privaten Sicherung hat begonnen. Bewahre die Datei sicher auf."],
    "backup_done": ["Copia restaurada con {count} sesiones guardadas.","Sauvegarde restaurée avec {count} séances enregistrées.","Sicherung mit {count} Einheiten wiederhergestellt."],
    "backup_draft": ["Incluye trabajo sin terminar.","Elle contient du travail en cours.","Ein Entwurf ist enthalten."],
    "backup_failed": ["No se pudo descargar la copia. Deja abierta esta pestaña e inténtalo de nuevo.","Le téléchargement a échoué. Garde cet onglet ouvert et réessaie.","Die Sicherung konnte nicht heruntergeladen werden. Lass diesen Tab offen und versuche es erneut."],
    "backup_layout_error": ["La copia usa una distribución de teclado desconocida.","Cette sauvegarde utilise une disposition de clavier inconnue.","Diese Sicherung enthält eine unbekannte Tastaturbelegung."],
    "backup_pick": ["Elige una copia privada de mecanografía de hasta 5 MB. Un archivo de resultados no sirve para restaurar tu trabajo.","Choisis une sauvegarde privée de frappe de 5 Mo maximum. Un fichier de résultats ne peut pas restaurer ton travail.","Wähle eine private Sicherung der Tippübung bis 5 MB. Eine Ergebnisdatei kann deine Arbeit nicht wiederherstellen."],
    "backup_preview": ["La copia contiene {sessions} sesiones, {passages} textos, {drills} ejercicios propios y {images} imágenes. Usa el teclado {layout}.","Cette sauvegarde contient {sessions} séances, {passages} textes, {drills} exercices personnalisés et {images} images. Elle utilise le clavier {layout}.","Die Sicherung enthält {sessions} Einheiten, {passages} Texte, {drills} eigene Übungen und {images} Bilder. Sie nutzt die Tastatur {layout}."],
    "backup_replace": ["Al restaurar se reemplazan todos los datos de mecanografía del estudiante actual. No se puede deshacer.","La restauration remplace toutes les données de frappe de l’élève actuel. Cette action est irréversible.","Beim Wiederherstellen werden alle Tippdaten im aktuellen Profil ersetzt. Das lässt sich nicht rückgängig machen."],
    "backup_size": ["La copia supera los 5 MB. Deja esta pestaña abierta. Aún puedes descargar tus resultados.","La sauvegarde dépasse 5 Mo. Garde cet onglet ouvert. Tu peux toujours télécharger tes résultats.","Die Sicherung ist größer als 5 MB. Lass diesen Tab offen. Deine Ergebnisse kannst du weiterhin herunterladen."],
    "backup_unreadable": ["No se pudo cargar esta copia. Elige otra copia completa.","Impossible de charger cette sauvegarde. Choisis une autre sauvegarde complète.","Laden fehlgeschlagen. Wähle eine andere vollständige Sicherung."],
    "badges": ["Insignias","Badges","Abzeichen"],
    "baseline_2": ["📍 Línea base","📍 Référence","📍 Ausgangswert"],
    "battle_menu": ["Menú de batalla","Menu bataille","Kampfmenü"],
    "battle_mode_mascot": ["Mascota del Modo Batalla","Mascotte du Mode Bataille","Maskottchen des Kampfmodus"],
    "beginner_zone": ["🌱 Zona de principiantes","🌱 Zone débutant","🌱 Anfängerzone"],
    "benchmark_form_label": ["Texto {form}, {band}.","Texte {form}, {band}.","Textabschnitt {form}, {band}."],
    "benchmark_goal_met": ["Cumpliste tu meta en los controles de referencia recientes. ¡Muy bien!","Votre objectif est atteint sur les tests de référence récents. Bravo.","Du hast das Ziel bei den letzten Benchmark-Checks erreicht. Gut gemacht."],
    "benchmark_goal_working": ["Estás avanzando hacia {goal} PPM netas en los controles de referencia. Cada control muestra tu propio progreso.","Vous progressez vers {goal} MPM nets aux tests de référence. Chaque test montre votre propre évolution.","Du arbeitest auf {goal} Netto-WPM in Benchmark-Checks hin. Jeder Check zeigt dein persönliches Wachstum."],
    "benchmark_intro_title": ["Cómo funciona un control de referencia","Comment fonctionne un test de référence","So funktioniert ein Benchmark-Check"],
    "benchmark_not_counted": ["Solo cuenta como práctica. Tus resultados de evaluación no cambian.","Cet essai sert à t’entraîner. Il ne change pas tes résultats d’évaluation.","Dieser Versuch zählt nur als Übung. Deine Testergebnisse bleiben unverändert."],
    "benchmark_result_form": ["Texto {form}, {band}. Caracteres escritos: {chars}. Errores sin corregir: {left}.","Texte {form}, {band}. Caractères tapés : {chars}. Erreurs laissées : {left}.","Textabschnitt {form}, {band}. Getippte Zeichen: {chars}. Übrig gebliebene Fehler: {left}."],
    "benchmark_result_title": ["Control de referencia","Test de référence","Benchmark-Check"],
    "benchmark_rule_full": ["Escribe el texto completo una vez. No hay límite de tiempo, así que avanza a un ritmo constante y cómodo.","Tapez le texte entier une fois. Il n'y a pas de limite de temps : adoptez un rythme régulier et confortable.","Tippe den gesamten Textabschnitt einmal. Es gibt kein Zeitlimit, also tippe in einem stetigen Tempo, das sich gut anfühlt."],
    "benchmark_rule_hidden": ["La velocidad y la precisión permanecen ocultas hasta el final.","La vitesse et la précision restent masquées jusqu'à la fin.","Geschwindigkeit und Genauigkeit bleiben bis zum Ende verborgen."],
    "benchmark_rule_input": ["El texto pegado, dictado o insertado en bloque solo cuenta como práctica.","Le texte collé, dicté ou inséré en bloc compte uniquement comme entraînement.","Eingefügter, diktierter oder auf einmal eingegebener Text zählt nur als Übung."],
    "benchmark_rule_net": ["Las PPM netas son tu velocidad menos las teclas incorrectas que queden al final, por minuto.","Les MPM nets correspondent à votre vitesse moins les erreurs laissées à la fin, par minute.","Netto-WPM ist deine Geschwindigkeit abzüglich der Fehler pro Minute."],
    "best_streak": ["Mejor racha","Meilleure série","Beste Serie"],
    "blue": ["Azul","Bleu","Blau"],
    "bot_cleared": ["Bot eliminado","Bot vaincu","Bot besiegt"],
    "bot_speed": ["Velocidad del bot","Vitesse du bot","Bot-Geschwindigkeit"],
    "bounce_keys": ["Filtro de rebote","Touches anti-rebond","Prellende Tasten"],
    "bounce_keys_desc": ["Ignora una segunda pulsación muy rápida de la misma tecla, como la causada por un temblor. Elige cuánto esperar.","Ignore une seconde pression très rapide sur la même touche, par exemple en cas de tremblement. Choisissez le délai d'attente.","Ignoriert ein sofortiges zweites Drücken derselben Taste, zum Beispiel bei Zittern. Wähle die Wartezeit."],
    "build_foundation_slow_accurate_beats_f": ["Construye la base. Lento + preciso le gana a rápido + descuidado.","Bâtis les bases. Lent + précis bat rapide + brouillon.","Baue die Grundlage. Langsam + genau schlägt schnell + schlampig."],
    "checkins_help": ["Un control de referencia mide tu crecimiento con un texto fijo y sin límite de tiempo. La prueba de ubicación encuentra un buen punto de inicio y nunca reduce tu progreso.","Un test de référence mesure votre progression sur un texte fixe, sans limite de temps. Le test de positionnement trouve un bon point de départ et ne fait jamais reculer votre progression.","Eine Benchmark-Überprüfung misst den Fortschritt anhand eines festen Textes, ohne Zeitlimit. Die Einstufungsprüfung findet einen guten Startpunkt und setzt den Fortschritt nie zurück."],
    "checkins_title": ["Evaluaciones","Bilans","Check-ins"],
    "choose_another_activity": ["Elegir otra actividad","Choisir une autre activité","Andere Übung wählen"],
    "clear": ["Borrar","Effacer","Löschen"],
    "clear_2": ["✕ Borrar","✕ Effacer","✕ Löschen"],
    "clear_all_data": ["🗑 Borrar todos los datos","🗑 Effacer toutes les données","🗑 Alle Daten löschen"],
    "clear_done": ["Datos de mecanografía borrados.","Données de frappe effacées.","Tippdaten gelöscht."],
    "clear_erase": ["Borrar todos los datos definitivamente","Tout effacer définitivement","Alle Daten endgültig löschen"],
    "clear_filters": ["✕ Borrar filtros","✕ Effacer les filtres","✕ Filter löschen"],
    "clear_final": ["Se borrarán todos los datos de mecanografía de este estudiante. No se puede deshacer.","Toutes les données de frappe de cet élève seront effacées. Cette action est irréversible.","Alle Tippdaten für dieses Profil werden dauerhaft gelöscht. Das lässt sich nicht rückgängig machen."],
    "clear_first": ["Se borrarán el progreso, los ajustes, las notas y el trabajo de mecanografía de este estudiante. Guarda antes una copia completa si quieres conservarlos.","Cette action efface les progrès, les réglages, les notes et les textes de cet élève. Fais d’abord une sauvegarde complète pour les conserver.","Damit löschst du Fortschritt, Einstellungen, Notizen und gespeicherte Arbeit für dieses Profil. Erstelle vorher eine vollständige Sicherung, wenn du eine Kopie behalten möchtest."],
    "clear_iep_goal": ["Borrar meta de IEP","Effacer l'objectif IEP","IEP-Ziel löschen"],
    "clear_next": ["Ir a la última confirmación","Passer à la confirmation finale","Weiter zur letzten Bestätigung"],
    "clinician_tag": ["Etiqueta de profesional","Étiquette de clinicien","Fachkraft-Etikett"],
    "clinician_teacher": ["Profesional / docente","Clinicien / enseignant","Fachkraft / Lehrkraft"],
    "close_detail": ["Cerrar detalle","Fermer le détail","Detail schließen"],
    "coach_suggests": ["El entrenador sugiere: ","Le coach suggère : ","Der Coach schlägt vor: "],
    "coaching": ["🧭 Acompañamiento","🧭 Accompagnement","🧭 Begleitung"],
    "col_accommodations": ["Adecuaciones","Aménagements","Anpassungen"],
    "col_accuracy": ["Precisión","Précision","Genauigkeit"],
    "col_chars": ["Caracteres","Caractères","Zeichen"],
    "col_date": ["Fecha","Date","Datum"],
    "col_form": ["Forma","Version","Form"],
    "col_gross_wpm": ["PPM brutas","MPM bruts","Brutto-WPM"],
    "col_part": ["Parte","Partie","Teil"],
    "col_result": ["Resultado","Résultat","Ergebnis"],
    "col_speed": ["Velocidad (PPM)","Vitesse (MPM)","Geschwindigkeit (WPM)"],
    "companion_mascot_ready": ["Mascota compañera — lista","Mascotte compagnon — prête","Begleit-Maskottchen — bereit"],
    "confirm_cancel": ["Cancelar","Annuler","Abbrechen"],
    "confirm_continue": ["Continuar","Continuer","Weiter"],
    "continue": ["▶ Continuar","▶ Continuer","▶ Weiter"],
    "copy_a_2_4_sentence_plain_language_sum": ["Copia un resumen en lenguaje sencillo de 2 a 4 oraciones para un correo a los padres","Copie un résumé en langage simple de 2 à 4 phrases pour un courriel aux parents","Kopiere eine 2-4 Sätze lange, leicht verständliche Zusammenfassung für eine E-Mail an die Eltern"],
    "copy_report": ["📋 Copiar informe","📋 Copier le rapport","📋 Bericht kopieren"],
    "criterion_3_of_4": ["3 de 4 controles consecutivos cumplen ambas metas","3 tests consécutifs sur 4 atteignent les deux cibles","3 von 4 aufeinanderfolgenden Überprüfungen erfüllen beide Ziele"],
    "criterion_median_3": ["la mediana de los últimos 3 controles cumple ambas metas","la médiane des 3 derniers tests atteint les deux cibles","der Median der letzten 3 Überprüfungen erfüllt beide Ziele"],
    "curated_packs": ["📦 Paquetes seleccionados","📦 Lots sélectionnés","📦 Kuratierte Pakete"],
    "curated_passages_desc": ["Textos escritos por personas y organizados por nivel, sin IA. Incluyen Maine, cómo defender tus intereses, la calma, la mentalidad de crecimiento, la vida cotidiana y el español.","Textes rédigés sans IA et classés par niveau. Les thèmes incluent le Maine, la défense de ses intérêts, le calme, la progression, la vie quotidienne et l’espagnol.","Von Menschen verfasste Texte nach Klassenstufe, auch ohne KI. Themen sind Maine, eigene Interessen, Entspannung, Lernbereitschaft, Alltag und Spanisch."],
    "curated_passages_title": ["Selección de textos","Sélection de textes","Ausgewählte Texte"],
    "custom_excerpt": ["Elegir un fragmento de la lección","Choisir un passage de la leçon","Abschnitt aus der Lektion wählen"],
    "custom_from_lesson": ["Usa un fragmento de la lección o escribe tus palabras.","Utilise un passage de la leçon ou saisis tes propres mots.","Wähle einen Abschnitt aus der Lektion oder gib eigene Wörter ein."],
    "custom_instruction": ["Escribe el texto tal como aparece. Tómate tu tiempo.","Recopie le texte tel qu’il apparaît. Prends ton temps.","Schreibe den Text genauso ab. Lass dir Zeit."],
    "custom_listen": ["Escucha cada palabra. Puedes ver las letras cuando quieras.","Écoute chaque mot. Tu peux afficher les lettres à tout moment.","Hör dir jedes Wort an. Du kannst die Buchstaben jederzeit einblenden."],
    "custom_local": ["Los textos guardados se conservan hasta que vuelvas a cargar la página. Haz una copia de seguridad completa para conservarlos.","Tes textes sont disponibles jusqu’au rechargement de la page. Fais une sauvegarde complète pour les conserver.","Gespeicherte Texte bleiben bis zum Neuladen verfügbar. Mit einer vollständigen Sicherung kannst du sie behalten."],
    "custom_resume_hint": ["Continúa desde la última letra que escribiste.","Reprends à la dernière lettre tapée.","Tippe dort weiter, wo du aufgehört hast."],
    "custom_use": ["Usar fragmento","Utiliser le passage","Abschnitt verwenden"],
    "cycle_through_the_5_visual_themes": ["Alternar entre los 5 temas visuales","Faire défiler les 5 thèmes visuels","Durch die 5 visuellen Themen schalten"],
    "delete_this_passage": ["Eliminar esta lectura","Supprimer ce texte","Diesen Text löschen"],
    "design_note_discrete_5_zone_marker_par": ["Nota de diseño: marcador discreto de 5 zonas; la curva de Pareto muestra el espacio de equilibrio; no hay objetivo \"correcto\" — por diseño.","Note de conception : marqueur discret à 5 zones ; la courbe de Pareto montre l'espace de compromis ; pas d'objectif « correct » — par conception.","Designhinweis: diskrete 5-Zonen-Markierung; die Pareto-Kurve zeigt den Kompromissraum; kein „richtiges“ Ziel — beabsichtigt."],
    "developing": ["🟢 En desarrollo","🟢 En développement","🟢 In Entwicklung"],
    "different_drills_surface_different_wea": ["Diferentes ejercicios revelan diferentes debilidades. Úsalo para elegir ejercicios que apunten a teclas problemáticas específicas.","Différents exercices révèlent différentes faiblesses. Utilise ceci pour choisir des exercices qui ciblent des touches problématiques précises.","Verschiedene Übungen bringen verschiedene Schwächen zum Vorschein. Nutze dies, um Übungen zu wählen, die bestimmte Problemtasten anvisieren."],
    "different_sample": ["🔀 Muestra diferente","🔀 Autre échantillon","🔀 Andere Probe"],
    "difficulty_within_grade": ["Dificultad dentro del grado","Difficulté au sein du niveau","Schwierigkeit innerhalb der Klasse"],
    "discard_this_session": ["🗑 Descartar esta sesión","🗑 Abandonner cette séance","🗑 Diese Sitzung verwerfen"],
    "download_csv": ["📥 Descargar CSV","📥 Télécharger le CSV","📥 CSV herunterladen"],
    "download_this_image_as_a_png_file": ["Descarga esta imagen como archivo PNG","Télécharge cette image en fichier PNG","Lade dieses Bild als PNG-Datei herunter"],
    "drill_2": ["Ejercicio","Exercice","Übung"],
    "drill_3": ["Ejercicio","Exercice","Übung"],
    "drill_of_the_day": ["Ejercicio del día","Exercice du jour","Übung des Tages"],
    "drop_accuracy_floor_to_80_does_effecti": ["Baja el mínimo de precisión a 80%. ¿Sube el WPM efectivo?","Baisse le plancher de précision à 80 %. Le WPM effectif augmente-t-il ?","Senke die Genauigkeitsuntergrenze auf 80 %. Steigt das effektive WPM?"],
    "duration": ["Duración","Durée","Dauer"],
    "e_g_j_d_initials_only_ferpa_safe": ["p. ej., J.D. (solo iniciales, seguro para FERPA)","ex. : J.D. (initiales seulement, conforme à FERPA)","z. B. J.D. (nur Initialen, FERPA-sicher)"],
    "e_g_prefers_home_row_with_large_key_ke": ["p. ej., Prefiere la fila base con teclado de teclas grandes; reducir errores antes de aumentar la velocidad.","ex. : Préfère la rangée de repos avec un clavier à grandes touches ; réduire les erreurs avant d'augmenter la vitesse.","z. B. Bevorzugt die Grundreihe mit Tastatur mit großen Tasten; Fehler reduzieren, bevor die Geschwindigkeit erhöht wird."],
    "e_g_space_dogs_minecraft_the_ocean_mai": ["p. ej., el espacio, los perros, Minecraft, el océano, los inviernos de Maine","ex. : l'espace, les chiens, Minecraft, l'océan, les hivers du Maine","z. B. Weltraum, Hunde, Minecraft, der Ozean, die Winter in Maine"],
    "e_g_typing_feels_hard_now_but_i_m_goin": ["p. ej., \"Escribir se siente difícil ahora, pero voy a poder escribir mis propias historias.\" · \"Quiero enviarle correos a mi abuela sin que mi mamá me ayude.\" · \"Escribir más rápido = menos tiempo de tarea.\"","ex. : « Taper est difficile maintenant, mais je vais pouvoir écrire mes propres histoires. » · « Je veux envoyer un courriel à ma grand-mère sans l'aide de ma mère. » · « Taper plus vite = moins de temps de devoirs. »","z. B. „Tippen fällt jetzt schwer, aber ich werde meine eigenen Geschichten schreiben können.“ · „Ich möchte meiner Oma eine E-Mail schreiben, ohne dass Mama hilft.“ · „Schneller tippen = weniger Hausaufgabenzeit.“"],
    "each_theme_has_a_mascot_who_shows_up_i": ["Cada tema tiene una mascota que aparece en el campo de juego, en el menú y en la pantalla de resumen. Reaccionan a lo que haces — combo, peligro, ataque, sueño, victoria, derrota.","Chaque thème a une mascotte qui apparaît dans l'aire de jeu, dans le menu et sur l'écran de résumé. Elles réagissent à ce que tu fais — combo, danger, attaque, sommeil, victoire, défaite.","Jedes Thema hat ein Maskottchen, das im Spielfeld, im Menü und auf dem Zusammenfassungsbildschirm erscheint. Sie reagieren auf das, was du tust — Combo, Gefahr, Angriff, Schlaf, Sieg, Niederlage."],
    "easier": ["🌱 Más fácil","🌱 Plus facile","🌱 Leichter"],
    "edit_session": ["Editar sesión","Modifier la séance","Sitzung bearbeiten"],
    "errors": ["Errores","Erreurs","Fehler"],
    "everything_in_typing_practice_can_be_r": ["Todo en Práctica de mecanografía se puede alcanzar con el teclado — es intencional, para usuarios de lectores de pantalla y adaptaciones de planificación motora.","Tout dans l'Entraînement à la frappe est accessible au clavier — c'est voulu, pour les utilisateurs de lecteurs d'écran et les aménagements de planification motrice.","Alles in der Tippübung ist über die Tastatur erreichbar — das ist beabsichtigt, für Screenreader-Nutzer und Anpassungen zur Bewegungsplanung."],
    "exactly_the_grade": ["exactamente el grado","exactement le niveau","genau die Klasse"],
    "explain_in_your_own_words_how_do_wpm_a": ["Explica con tus propias palabras: ¿cómo interactúan el WPM, la precisión y el impulso? ¿Qué significa la frontera de Pareto para la práctica de mecanografía?","Explique avec tes propres mots : comment le WPM, la précision et l'élan interagissent-ils ? Que signifie la frontière de Pareto pour l'entraînement à la frappe ?","Erkläre mit eigenen Worten: Wie hängen WPM, Genauigkeit und Schwung zusammen? Was bedeutet die Pareto-Grenze für die Tippübung?"],
    "export_profile": ["📤 Exportar perfil","📤 Exporter le profil","📤 Profil exportieren"],
    "first_benchmark_check": ["primer control de referencia","premier test de référence","erste Benchmark-Überprüfung"],
    "first_practice_not_benchmark": ["Primera sesión de práctica (no es referencia): {wpm} PPM con {acc}% el {date}.","Première séance d'entraînement (hors référence) : {wpm} MPM à {acc} % le {date}.","Erste Übungssitzung (kein Benchmark): {wpm} WPM bei {acc}% am {date}."],
    "first_practice_wpm": ["Primera práctica en PPM (no es referencia)","Premier MPM d'entraînement (hors référence)","Erste Übungs-WPM (kein Benchmark)"],
    "five_sliders_tune_your_practice_target": ["Cinco controles deslizantes ajustan tu objetivo de práctica. El widget clasifica tu zona en uno de 5 estados discretos y dibuja la frontera de Pareto WPM-precisión. Sin puntaje en tu ajuste — la indagación está en encontrar puntos de práctica sostenibles.","Cinq curseurs ajustent ton objectif d'entraînement. Le widget classe ta zone dans l'un de 5 états discrets et trace la frontière de Pareto WPM-précision. Aucun score sur ton réglage — l'enquête consiste à trouver des points d'entraînement durables.","Fünf Schieberegler stellen dein Übungsziel ein. Das Widget ordnet deine Zone einem von 5 diskreten Zuständen zu und zeichnet die Pareto-Grenze von WPM und Genauigkeit. Keine Wertung deiner Einstellung — die Untersuchung besteht darin, nachhaltige Übungspunkte zu finden."],
    "focus_phase_contrast": ["Contraste inicial","Contraste initial","Kontrast-Aufwärmen"],
    "focus_phase_transfer": ["Transferencia a palabras","Passage aux mots réels","Übertrag in echte Wörter"],
    "focus_reason_bigrams": ["Creada con combinaciones de letras que tomaron más tiempo recientemente:","Construit autour des enchaînements de lettres qui ont pris plus de temps récemment :","Aufgebaut rund um Buchstabenfolgen, die zuletzt mehr Zeit gebraucht haben:"],
    "focus_reason_general": ["Práctica general con las teclas que ya conoces. Se adaptará después de unas cuantas sesiones.","Entraînement général avec les touches déjà vues. Il s'adaptera après quelques séances.","Allgemeines Üben mit den Tasten, die du kennst. Es passt sich nach einigen Sitzungen an."],
    "focus_reason_past": ["Armado con teclas que fallaste antes:","Construit autour de touches manquées auparavant :","Basiert auf Tasten, die du zuvor verpasst hast:"],
    "focus_reason_review": ["Un repaso breve espaciado de teclas que aprendiste antes:","Courte révision espacée de touches apprises plus tôt :","Eine kurze, räumliche Wiederholung früher gelernter Tasten:"],
    "focus_reason_slow": ["Creada con las teclas donde hiciste pausas más largas recientemente:","Construit autour des touches où tu as marqué les plus longues pauses récemment :","Aufgebaut rund um Tasten, bei denen du zuletzt am längsten gezögert hast:"],
    "focus_reason_weak": ["Armado con teclas que todavía estás aprendiendo, según tus sesiones recientes:","Construit autour des touches encore en cours d'apprentissage, d'après vos séances récentes :","Basiert auf Tasten, die du aus deinen letzten Sitzungen noch lernst:"],
    "focus_target_keys_pill": ["Enfoque en {keys} — la precisión constante desarrolla velocidad","Ciblage de {keys} — une précision régulière construit la vitesse","Fokus auf {keys} — sichere Genauigkeit bringt Tempo"],
    "focus_target_recent_pill": ["Enfoque en tus teclas recientes — la precisión constante desarrolla velocidad","Ciblage de tes touches récentes — une précision régulière construit la vitesse","Fokus auf deine letzten Übungstasten — sichere Genauigkeit bringt Tempo"],
    "focus_transfer_note": ["Comienza con un breve contraste y luego pasa a palabras reales con esas teclas.","Commence par un court contraste, puis passe à de vrais mots utilisant ces touches.","Beginnt mit einem kurzen Kontrast-Aufwärmen und geht dann zu echten Wörtern mit diesen Tasten über."],
    "font_changed": ["Se eligió la letra {choice}.","Police de lecture choisie, {choice}.","Leseschrift auf {choice} eingestellt."],
    "font_installed": ["OpenDyslexic (si está instalada)","OpenDyslexic (si installée)","OpenDyslexic (falls installiert)"],
    "from": ["Desde","Depuis","Von"],
    "full_backup": ["💾 Copia de seguridad completa","💾 Sauvegarde complète","💾 Vollständige Sicherung"],
    "goal_accuracy_label": ["Meta de precisión % (controles de referencia)","Objectif de précision % (tests de référence)","Zielgenauigkeit % (Benchmark-Überprüfungen)"],
    "goal_criterion_label": ["La meta se cumple cuando","L'objectif est atteint lorsque","Ziel erreicht, wenn"],
    "goal_measure_help": ["El estado de la meta se calcula solo con controles de referencia, nunca con práctica libre. Las PPM netas son las PPM brutas menos las teclas incorrectas sin corregir, por minuto. Mantén el mismo nivel todo el año para que los controles sean comparables; los controles de otro nivel se guardan, pero no se comparan.","L'atteinte de l'objectif est calculée uniquement à partir des tests de référence, jamais à partir de l'entraînement. Les MPM nets correspondent aux MPM bruts moins les erreurs non corrigées, par minute. Gardez la même tranche toute l'année pour que les tests restent comparables ; les tests d'une autre tranche sont conservés mais non comparés.","Der Zielstatus wird nur aus Benchmark-Überprüfungen ermittelt, nie aus Übungen. Netto-WPM sind Brutto-WPM minus falsche Tasten pro Minute. Behalten Sie das ganze Jahr dasselbe Band bei, damit die Prüfungen vergleichbar bleiben; Prüfungen aus einem anderen Band werden gespeichert, aber nicht verglichen."],
    "goal_net_wpm_label": ["Meta de PPM netas (controles de referencia)","Objectif en MPM nets (tests de référence)","Ziel-Netto-WPM (Benchmark-Überprüfungen)"],
    "goal_net_wpm_on_checks": ["PPM netas en controles de referencia","MPM nets aux tests de référence","Netto-WPM bei Benchmark-Checks"],
    "goal_student_met": ["Cumpliste tu meta en los controles de referencia recientes.","Vous avez atteint votre objectif lors des récents tests de référence.","Sie haben Ihr Ziel bei den letzten Benchmark-Überprüfungen erreicht."],
    "goal_student_working": ["Estás avanzando hacia {goal} PPM netas. Sigue a tu propio ritmo.","Vous progressez vers {goal} MPM nets. Continuez à votre propre rythme.","Sie arbeiten auf {goal} Netto-WPM hin. Machen Sie in Ihrem eigenen Tempo weiter."],
    "goal_target_date_label": ["Fecha objetivo (para la línea meta)","Date cible (pour la ligne d'objectif)","Zieldatum (für die Ziellinie)"],
    "goal_teacher_count": ["Aún no alcanzada. {met} de los últimos {window} controles cumplen ambas metas (se necesitan 3 de 4).","Pas encore atteint. {met} des {window} derniers tests atteignent les deux cibles (3 sur 4 requis).","Noch nicht erreicht. {met} von den letzten {window} Überprüfungen erfüllen beide Ziele (3 von 4 erforderlich)."],
    "goal_teacher_median": ["Aún no alcanzada. Mediana de los últimos 3 controles: {net} PPM netas con {acc}% de precisión.","Pas encore atteint. Médiane des 3 derniers tests : {net} MPM nets à {acc} % de précision.","Noch nicht erreicht. Median der letzten 3 Überprüfungen: {net} Netto-WPM bei {acc}% Genauigkeit."],
    "goal_teacher_met": ["Meta cumplida ({criterion}).","Objectif atteint ({criterion}).","Ziel erreicht ({criterion})."],
    "goal_teacher_not_enough": ["Aún no hay suficientes controles para la regla \"{criterion}\". Faltan al menos {n}.","Pas encore assez de tests pour la règle « {criterion} ». Il en faut encore au moins {n}.","Noch nicht genügend Überprüfungen für die Regel \"{criterion}\". Mindestens {n} weitere erforderlich."],
    "grade_level": ["Nivel de grado","Niveau scolaire","Klassenstufe"],
    "guide_altgr": ["Mantén presionado AltGr (la tecla Alt derecha) con tu pulgar derecho.","Maintenez AltGr (la touche Alt droite) avec le pouce droit.","Halte AltGr (die rechte Alt-Taste) mit dem rechten Daumen gedrückt."],
    "guide_dead_key": ["Esta tecla espera la siguiente tecla; presiona espacio después para obtener el signo solo.","Cette touche attend la touche suivante ; appuyez sur espace après elle pour obtenir le signe seul.","Diese Taste wartet auf die nächste Eingabe; drücke die Leertaste danach, um das Zeichen allein zu erhalten."],
    "guide_press_key": ["Presiona {key} con tu {finger}.","Appuyez sur {key} avec votre {finger}.","Drücke {key} mit deinem {finger}."],
    "guide_shift_left": ["Mantén presionado el Shift izquierdo con tu meñique izquierdo.","Maintenez la touche Maj gauche avec l'auriculaire gauche.","Halte die linke Umschalttaste mit dem linken kleinen Finger gedrückt."],
    "guide_shift_right": ["Mantén presionado el Shift derecho con tu meñique derecho.","Maintenez la touche Maj droite avec l'auriculaire droit.","Halte die rechte Umschalttaste mit dem rechten kleinen Finger gedrückt."],
    "guide_shift_sticky": ["Presiona Shift primero (Shift Fijo hace que sea una sola pulsación).","Appuyez d'abord sur Maj (la touche Maj rémanente permet une seule pression).","Drücke zuerst die Umschalttaste (die klebende Umschalttaste macht daraus einen Einzeldruck)."],
    "guide_slide_left": ["Desliza tu mano hacia la izquierda para alcanzarla y luego regresa.","Glissez la main vers la gauche pour l'atteindre, puis revenez.","Bewege deine Hand nach links, um sie zu erreichen, und kehre dann zurück."],
    "guide_slide_right": ["Desliza tu mano hacia la derecha para alcanzarla y luego regresa.","Glissez la main vers la droite pour l'atteindre, puis revenez.","Bewege deine Hand nach rechts, um sie zu erreichen, und kehre dann zurück."],
    "hand_written_passage_sets_that_work_wi": ["Conjuntos de lecturas escritas a mano que funcionan sin IA. Las lecturas importadas se suman a tu biblioteca guardada; la misma lectura semana tras semana es una base más justa para la tendencia del IEP que un texto regenerado.","Des ensembles de textes rédigés à la main qui fonctionnent sans IA. Les textes importés rejoignent ta bibliothèque enregistrée ; le même texte semaine après semaine est une base plus juste pour la tendance IEP qu'un texte régénéré.","Handgeschriebene Textsätze, die ohne KI funktionieren. Importierte Texte werden zu deiner gespeicherten Bibliothek hinzugefügt; derselbe Text Woche für Woche ist eine fairere Basis für den IEP-Trend als neu generierter Text."],
    "hard_2": ["💪 Difícil","💪 Difficile","💪 Schwer"],
    "headline_first_benchmark": ["Primer control de referencia guardado. Este es tu punto de partida.","Premier test de référence enregistré. C'est votre point de départ.","Erster Benchmark-Check gespeichert. Dies ist dein Startpunkt."],
    "high_wpm_achieved_diminishing_returns_": ["WPM alto alcanzado. Rendimientos decrecientes por la velocidad.","WPM élevé atteint. Rendements décroissants de la vitesse.","Hohes WPM erreicht. Abnehmende Erträge durch Geschwindigkeit."],
    "hint_accuracy_first": ["La precisión va primero: apunta a {acc}% a un ritmo cómodo y la velocidad vendrá después.","La précision passe d'abord : visez {acc} % à un rythme confortable, et la vitesse suivra.","Genauigkeit geht vor: Ziele auf {acc}% bei angenehmem Tempo, die Geschwindigkeit folgt von selbst."],
    "hint_first_benchmark": ["Los controles de referencia posteriores se compararán con este. Las sesiones de práctica no.","Les tests de référence suivants seront comparés à celui-ci. Les séances d'entraînement ne le sont pas.","Spätere Benchmark-Checks werden mit diesem verglichen. Übungseinheiten werden nicht verglichen."],
    "hint_shift_timing": ["Varios fallos recientes fueron por presionar la tecla correcta soltando o apretando Shift demasiado pronto o tarde. Mantén presionado Shift primero con la otra mano, luego presiona la letra y después suelta.","Plusieurs erreurs récentes concernaient la bonne touche avec Maj maintenue trop tôt ou trop tard. Maintenez d'abord Maj avec l'autre main, tapez la lettre, puis relâchez.","Mehrere Fehler passierten, weil die Umschalttaste zu früh oder zu spät gedrückt wurde. Halte zuerst die Umschalttaste mit der anderen Hand gedrückt, drücke dann den Buchstaben und lass dann beides los."],
    "hint_speed_met_protect_accuracy": ["Ya tienes la velocidad para este nivel. Baja un poco el ritmo para proteger la precisión; este nivel requiere {acc}% de precisión.","Vous avez la vitesse pour ce palier. Ralentissez légèrement pour protéger votre précision ; le palier demande {acc} % de précision.","Du hast die Geschwindigkeit für diese Stufe. Werde etwas langsamer, um die Genauigkeit zu wahren; die Stufe erfordert {acc}% Genauigkeit."],
    "hit_wpm": ["Alcanzar WPM ≥","Atteindre WPM ≥","WPM erreichen ≥"],
    "home_audio_help": ["Suena al acertar una tecla o equivocarte.","Un son indique les frappes correctes et les erreurs.","Spielt bei richtigen Tasten und Fehlern einen Ton ab."],
    "home_flow_help": ["Sigue tras un error. Revisa los errores al terminar.","Continue après une erreur. Revois tes erreurs à la fin.","Tippe nach einem Fehler weiter. Am Ende kannst du die Fehler ansehen."],
    "home_focus_help": ["Mantiene tres líneas de texto a la vista mientras escribes.","Garde trois lignes de texte visibles pendant la frappe.","Hält beim Tippen drei Textzeilen im Blick."],
    "home_hide_speed_help": ["Mantiene el tiempo y la precisión a la vista. Verás la velocidad al terminar.","Laisse le temps et la précision visibles. Tu verras ta vitesse à la fin.","Zeit und Genauigkeit bleiben sichtbar. Dein Tempo siehst du am Ende."],
    "home_keyboard_help": ["Resalta la siguiente tecla y muestra qué dedo usar.","Montre la prochaine touche et le doigt à utiliser.","Hebt die nächste Taste hervor und zeigt den passenden Finger."],
    "home_large_help": ["Aumenta el tamaño del texto y activa el teclado.","Agrandit le texte et affiche le clavier.","Vergrößert den Text und blendet die Tastatur ein."],
    "home_one_left": ["Apoya tu mano izquierda cerca del centro del teclado: meñique en {k1}, anular en {k2}, medio en {k3}, índice en {k4}. Tu pulgar descansa en la barra espaciadora.","Posez la main gauche près du milieu du clavier : auriculaire sur {k1}, annulaire sur {k2}, majeur sur {k3}, index sur {k4}. Votre pouce repose sur la barre d'espace.","Ruhe deine linke Hand nahe der Tastaturmitte: kleiner Finger auf {k1}, Ringfinger auf {k2}, Mittelfinger auf {k3}, Zeigefinger auf {k4}. Dein Daumen ruht auf der Leertaste."],
    "home_one_right": ["Apoya tu mano derecha cerca del centro del teclado: índice en {k1}, medio en {k2}, anular en {k3}, meñique en {k4}. Tu pulgar descansa en la barra espaciadora.","Posez la main droite près du milieu du clavier : index sur {k1}, majeur sur {k2}, annulaire sur {k3}, auriculaire sur {k4}. Votre pouce repose sur la barre d'espace.","Ruhe deine rechte Hand nahe der Tastaturmitte: Zeigefinger auf {k1}, Mittelfinger auf {k2}, Ringfinger auf {k3}, kleiner Finger auf {k4}. Dein Daumen ruht auf der Leertaste."],
    "home_two_hands": ["Apoya los dedos izquierdos en {left} y los derechos en {right}. Siente las pequeñas marcas en {b1} y {b2}.","Posez les doigts de la main gauche sur {left} et ceux de la main droite sur {right}. Sentez les petits repères sur {b1} et {b2}.","Ruhe deine linke Hand auf {left} und die rechte auf {right}. Fühle die kleinen Erhöhungen auf {b1} und {b2}."],
    "homerow_svg_aria": ["Diagrama táctil de referencia de la fila guía que muestra las diez teclas ancla con marcas táctiles en las teclas de los dedos índices izquierdo y derecho","Schéma tactile de référence de la rangée de repos montrant les dix touches d'ancrage avec les repères tactiles sur les touches des index gauche et droit","Taktisches Referenzdiagramm der Grundposition mit den zehn Anker-Tasten und den fühlbaren Erhöhungen auf den Zeigefinger-Tasten"],
    "how_did_this_session_go_for_example_started": ["¿Cómo fue esta sesión? Por ejemplo: comencé despacio, persistí, tomé una pausa.","Comment s'est déroulée cette séance ? Par exemple : démarrage lent, persévérance, pause prise.","Wie lief diese Sitzung? Zum Beispiel: langsam gestartet, drangeblieben, eine Pause gemacht."],
    "how_it_felt": ["Cómo se sintió","Ressenti","Wie es sich anfühlte"],
    "hypothesis_free_text_what_is_your_sust": ["Hipótesis (texto libre): ¿Cuál es tu objetivo sostenible? ¿Cómo cambia el mínimo de precisión el WPM efectivo?","Hypothèse (texte libre) : Quel est ton objectif durable ? Comment le plancher de précision change-t-il le WPM effectif ?","Hypothese (Freitext): Was ist dein nachhaltiges Ziel? Wie verändert die Genauigkeitsuntergrenze das effektive WPM?"],
    "i_understand_the_tradeoff_explain_in_o": ["Entiendo el equilibrio — explicar con mis propias palabras","Je comprends le compromis — expliquer avec mes propres mots","Ich verstehe den Kompromiss — mit eigenen Worten erklären"],
    "iep_goal": ["Meta de IEP","Objectif IEP","IEP-Ziel"],
    "iep_goal_active": ["🎯 Meta de IEP activa","🎯 Objectif IEP actif","🎯 IEP-Ziel aktiv"],
    "ignore_key_repeat": ["Ignorar repetición de tecla sostenida","Ignorer la répétition des touches maintenues","Wiederholung bei gedrückter Taste"],
    "ignore_key_repeat_desc": ["Mantener presionada una tecla la escribe una sola vez, no repetidamente. Activado por defecto.","Maintenir une touche enfoncée ne la tape qu'une fois, sans la répéter. Activé par défaut.","Das Gedrückthalten einer Taste tippt sie nur einmal. Standardmäßig aktiv."],
    "import_profile": ["📥 Importar perfil","📥 Importer le profil","📥 Profil importieren"],
    "in_library": ["✓ en biblioteca","✓ en bibliothèque","✓ in Bibliothek"],
    "just_right_2": ["😌 Justo","😌 Juste bien","😌 Genau richtig"],
    "key_semicolon": ["punto y coma (;)","point-virgule (;)","Semikolon (;)"],
    "key_with_altgr": ["AltGr +","AltGr +","AltGr +"],
    "key_with_shift": ["Shift +","Maj +","Umschalt +"],
    "keyboard_fade_count": ["Ahora: {dim} atenuadas, {hidden} ocultas.","Actuellement : {dim} atténuées, {hidden} masquées.","Jetzt: {dim} verblasst, {hidden} verborgen."],
    "keyboard_fade_description": ["Las teclas que conoces se van ocultando. Vuelven si te equivocas o te detienes. Las nuevas quedan visibles.","Les touches connues s’effacent peu à peu. Elles reviennent après une erreur ou une pause. Les nouvelles restent visibles.","Vertraute Tasten verblassen langsam. Nach einem Fehler oder einer Pause erscheinen sie wieder. Neue Tasten bleiben sichtbar."],
    "keyboard_fade_label": ["Atenuar teclas que ya conozco","Estomper les touches que je connais","Bekannte Tasten ausblenden"],
    "keyboard_find_without_looking": ["encuéntrala sin mirar. Si te atascas, la tecla se mostrará.","trouvez-la sans regarder. Si vous bloquez, la touche réapparaîtra.","finden ohne hinzusehen. Wenn Sie feststecken, wird die Taste angezeigt."],
    "keyboard_new_keys_highlighted": ["Las teclas nuevas están resaltadas en los colores de sus dedos.","Les nouvelles touches sont surlignées dans la couleur de leur doigt.","Die neuen Tasten sind in ihren jeweiligen Fingerfarben hervorgehoben."],
    "keyboard_shortcuts": ["⌨️  Atajos de teclado","⌨️  Raccourcis clavier","⌨️  Tastenkürzel"],
    "keyboard_show_again": ["Mostrar el teclado otra vez","Réafficher le clavier","Bildschirmtastatur wieder einblenden"],
    "language": ["Idioma","Langue","Sprache"],
    "last_30_days": ["Últimos 30 días","30 derniers jours","Letzte 30 Tage"],
    "last_90_days": ["Últimos 90 días","90 derniers jours","Letzte 90 Tage"],
    "layout_changed": ["Se eligió el teclado {choice}.","Clavier choisi, {choice}.","Tastatur auf {choice} eingestellt."],
    "layout_description": ["Elige la distribución de tu teclado. Las pistas y el mapa de teclas la siguen aunque ocultes el teclado.","Choisis la disposition de ton clavier. Le guide des doigts et la carte des touches la suivent même si tu masques le clavier.","Wähle die Belegung deiner Tastatur. Fingerhinweise und Tastenübersicht richten sich auch bei ausgeblendeter Tastatur danach."],
    "layout_heading": ["Distribución del teclado","Disposition du clavier","Tastaturbelegung"],
    "layout_suggest_body": ["Las teclas que presionaste coinciden con {layout}, pero Práctica de Mecanografía está configurada en {current}. Cambiar ajusta las lecciones, la guía de dedos y el teclado en pantalla a tus teclas. Tu progreso se conserva.","Les touches pressées correspondent à {layout}, mais Pratique de frappe est réglé sur {current}. Changer adapte les leçons, le guide des doigts et le clavier virtuel à vos touches. Votre progression est conservée.","Die gedrückten Tasten entsprechen {layout}, aber das Tipptraining ist auf {current} eingestellt. Das Wechseln ändert die Lektionen, die Fingerführung und die Bildschirmtastatur, damit sie zu Ihren Tasten passen. Ihr Fortschritt bleibt erhalten."],
    "layout_suggest_not_now": ["Ahora no","Pas maintenant","Nicht jetzt"],
    "layout_suggest_switch": ["Cambiar a {layout}","Passer à {layout}","Wechsle zu {layout}"],
    "layout_suggest_title": ["Tu teclado parece ser {layout}","Votre clavier ressemble à {layout}","Ihre Tastatur sieht aus wie {layout}"],
    "lesson_layout_all_letters_intro": ["Ya conoces todas las letras. Escribe palabras comunes, mantén tu mano cerca de sus teclas de reposo y usa Shift Fijo para mayúsculas si te ayuda.","Vous connaissez maintenant toutes les lettres. Tapez des mots courants, gardez la main près de ses touches de repos et utilisez la touche Maj rémanente pour les majuscules si cela aide.","Du kennst jetzt jeden Buchstaben. Tippe gängige Wörter, halte die Hand nahe der Grundposition und nutze bei Bedarf die klebende Umschalttaste für Großbuchstaben."],
    "lesson_layout_and": ["y","et","und"],
    "lesson_layout_many_name": ["{first} a {last}","{first} à {last}","{first} bis {last}"],
    "lesson_layout_more_keys": ["El teclado en pantalla muestra dónde están las otras teclas nuevas.","Le clavier à l'écran indique où se trouvent les autres nouvelles touches.","Die Bildschirmtastatur zeigt, wo die weiteren neuen Tasten sind."],
    "lesson_no_new_keys": ["Repaso de todas las letras","Révision de toutes les lettres","Wiederholung aller Buchstaben"],
    "lesson_path_intro": ["Cada lección agrega una o dos teclas y solo usa teclas que ya conoces. Las lecciones se abren con su nivel; tómalas en cualquier orden y repite las que quieras. Cada nivel termina con una comprobación de nivel que abre el siguiente cuando tu ritmo y precisión están listos.","Chaque leçon ajoute une ou deux touches et n'utilise que celles déjà rencontrées. Les leçons s'ouvrent avec leur palier ; suivez-les dans l'ordre voulu et répétez-les librement. Chaque palier se termine par une validation qui ouvre le suivant lorsque le rythme et la précision sont prêts.","Jede Lektion fügt ein oder zwei Tasten hinzu und nutzt nur Tasten, die du bereits kennst. Lektionen werden mit ihrer Stufe freigeschaltet; mache sie in beliebiger Reihenfolge und wiederhole jede so oft du willst. Jede Stufe endet mit einem Check, der die nächste Stufe freischaltet, sobald Geschwindigkeit und Genauigkeit stimmen."],
    "lesson_path_layout_note": ["Las lecciones siguen tu teclado {layout}: cada lección enseña las teclas en los mismos lugares y con los mismos dedos que en un teclado estándar de EE. UU.","Les leçons suivent votre clavier {layout} : chaque leçon enseigne les touches aux mêmes emplacements, avec les mêmes doigts, que sur un clavier américain.","Die Lektionen folgen Ihrem {layout}-Tastaturlayout: Jede Lektion lehrt die Tasten an denselben Stellen und mit denselben Fingern wie auf einer US-Tastatur."],
    "lesson_path_one_hand_layout_note": ["Las lecciones siguen tu teclado {layout}: comienzan donde descansa tu mano, cerca del centro, y se extienden hacia afuera.","Les leçons suivent votre clavier {layout} : elles partent de l'endroit où repose votre main, près du centre, et s'étendent vers l'extérieur.","Die Lektionen folgen Ihrem {layout}-Tastaturlayout: Sie beginnen dort, wo Ihre Hand ruht, in der Nähe der Mitte, und reichen nach außen."],
    "lesson_path_title": ["Ruta de lecciones","Parcours de leçons","Lektionspfad"],
    "lesson_phase_find": ["Encontrar teclas","Trouver les touches","Tasten finden"],
    "lesson_phase_meet": ["Conocer teclas","Découvrir les touches","Tasten kennenlernen"],
    "lesson_phase_reach": ["Alcance guiado","Accès guidé","Geführtes Greifen"],
    "lesson_phase_spaces": ["Agregar espacios","Ajouter des espaces","Leerzeichen setzen"],
    "lesson_phase_switch": ["Alternar dedos","Alterner les doigts","Finger wechseln"],
    "lesson_phase_words": ["Palabras reales","Vrais mots","Echte Wörter"],
    "lesson_practice_again": ["Practicar de nuevo","S'entraîner encore","Erneut üben"],
    "lesson_start": ["Iniciar lección","Commencer la leçon","Lektion starten"],
    "lesson_status_covered": ["Cubierta por tu progreso de nivel","Couverte par votre progression de palier","Abgedeckt durch deinen Stufenfortschritt"],
    "lesson_status_done": ["Lista","Terminée","Fertig"],
    "lesson_status_next": ["Siguiente sugerida","Suggérée ensuite","Nächste Empfehlung"],
    "lesson_status_open": ["Abierta","Ouverte","Öffnen"],
    "lesson_tier_check_done": ["Comprobación de nivel aprobada. Aún puedes practicarla cuando quieras.","Validation de palier réussie. Vous pouvez toujours vous y entraîner à tout moment.","Stufen-Check bestanden. Du kannst jederzeit weiter üben."],
    "lesson_tier_check_note": ["Comprobación de nivel: 3 de tus últimas 5 rondas cumpliendo ambas metas, en al menos 2 textos distintos.","Validation de palier : 3 de vos 5 derniers essais atteignant les deux objectifs, sur au moins 2 textes différents.","Stufen-Check: 3 deiner letzten 5 Durchgänge erfüllen beide Ziele bei mindestens 2 verschiedenen Texten."],
    "lesson_tier_cleared": ["Nivel completado","Palier validé","Stufe abgeschlossen"],
    "lesson_tier_current": ["Tu nivel actual","Votre palier actuel","Deine aktuelle Stufe"],
    "lesson_tier_later": ["Se abre después del nivel anterior","S'ouvre après le palier précédent","Öffnet nach der vorangegangenen Stufe"],
    "lesson_z_name": ["Z","Z","Z"],
    "lessons_through": ["lecciones hasta","leçons jusqu'à","Lektionen bis"],
    "log": ["📋 Registro","📋 Journal","📋 Protokoll"],
    "long": ["📜 Larga","📜 Long","📜 Lang"],
    "longest_streak": ["racha más larga: ","plus longue série : ","längste Serie: "],
    "main_menu": ["Menú principal","Menu principal","Hauptmenü"],
    "mastery_acc_met": ["Precisión ({acc}% o más): cumplida esta vez; cumplida en {accN} de {need} sesiones necesarias.","Précision ({acc} % ou plus) : atteinte cette fois ; atteinte dans {accN} séances sur {need} requises.","Genauigkeit ({acc}% oder mehr): diesmal erreicht; erreicht in {accN} von {need} benötigten Sitzungen."],
    "mastery_acc_not_yet": ["Precisión ({acc}% o más): aún no esta vez; cumplida en {accN} de {need} sesiones necesarias.","Précision ({acc} % ou plus) : pas encore cette fois ; atteinte dans {accN} séances sur {need} requises.","Genauigkeit ({acc}% oder mehr): diesmal noch nicht; erreicht in {accN} von {need} benötigten Sitzungen."],
    "mastery_both": ["Ambas metas juntas: {both} de {need} sesiones necesarias (contando tus últimas 5 en este nivel).","Les deux objectifs ensemble : {both} séances sur {need} requises (sur vos 5 dernières dans ce palier).","Beide Ziele zusammen: {both} von {need} benötigten Sitzungen (aus deinen letzten 5 auf dieser Stufe)."],
    "mastery_check": ["Comprobación de dominio","Contrôle de maîtrise","Meisterschafts-Check"],
    "mastery_check_done": ["Nivel dominado: ambas metas cumplidas en {both} de tus últimas {recent} sesiones, en {texts} textos distintos.","Palier maîtrisé : les deux objectifs atteints dans {both} de vos {recent} dernières séances, sur {texts} textes différents.","Stufe abgeschlossen: beide Ziele erreicht in {both} deiner letzten {recent} Sitzungen, mit {texts} verschiedenen Texten."],
    "mastery_coach_accuracy_first": ["La precisión va primero. Un ritmo constante y cómodo construye velocidad después.","La précision passe d'abord. Un rythme régulier et confortable construit la vitesse ensuite.","Genauigkeit geht vor. Ein stetiges, angenehmes Tempo baut später Geschwindigkeit auf."],
    "mastery_coach_repeat": ["Ambas metas cumplidas esta vez. {left} sesión(es) más como esta dominarán el nivel.","Les deux objectifs sont atteints cette fois. Encore {left} séance(s) comme celle-ci pour maîtriser le palier.","Beide Ziele diesmal erreicht. {left} weitere Sitzung(en) wie diese schließt die Stufe ab."],
    "mastery_coach_slow_down": ["Ya tienes la velocidad. Baja un poco el ritmo para proteger la precisión.","Vous avez la vitesse. Ralentissez légèrement pour protéger la précision.","Du hast die nötige Geschwindigkeit. Werde etwas langsamer, um die Genauigkeit zu wahren."],
    "mastery_coach_speed": ["Tu precisión está en la meta. La velocidad crece con práctica relajada y constante.","Votre précision est dans la cible. La vitesse progresse avec une pratique détendue et régulière.","Deine Genauigkeit ist auf Zielkurs. Geschwindigkeit wächst durch entspanntes, regelmäßiges Üben."],
    "mastery_texts": ["Textos de muestra distintos: {texts} de {textNeed} necesarios.","Textes différents : {texts} sur {textNeed} requis.","Verschiedene Beispieltexte: {texts} von {textNeed} benötigt."],
    "mastery_tier": ["Nivel de dominio","Niveau de maîtrise","Meisterschaftsstufe"],
    "mastery_tree": ["Árbol de dominio","Arbre de maîtrise","Meisterschaftsbaum"],
    "mastery_tree_progress": ["Comprobación de dominio: {both} de {need} sesiones","Contrôle de maîtrise : {both} séances sur {need}","Meisterschafts-Check: {both} von {need} Sitzungen"],
    "mastery_wpm_met": ["Velocidad ({wpm} PPM o más): cumplida esta vez; cumplida en {wpmN} de {need} sesiones necesarias.","Vitesse ({wpm} MPM ou plus) : atteinte cette fois ; atteinte dans {wpmN} séances sur {need} requises.","Geschwindigkeit ({wpm} WPM oder mehr): diesmal erreicht; erreicht in {wpmN} von {need} benötigten Sitzungen."],
    "mastery_wpm_not_yet": ["Velocidad ({wpm} PPM o más): aún no esta vez; cumplida en {wpmN} de {need} sesiones necesarias.","Vitesse ({wpm} MPM ou plus) : pas encore cette fois ; atteinte dans {wpmN} séances sur {need} requises.","Geschwindigkeit ({wpm} WPM oder mehr): diesmal noch nicht; erreicht in {wpmN} von {need} benötigten Sitzungen."],
    "medium": ["📄 Mediana","📄 Moyen","📄 Mittel"],
    "meet_the_cast": ["🎭 Conoce al elenco","🎭 Découvre les personnages","🎭 Lerne die Charaktere kennen"],
    "menu_2": ["← Menú","← Menu","← Menü"],
    "metric": ["Métrica","Mesure","Kennzahl"],
    "motor_ms": ["{ms} ms","{ms} ms","{ms} ms"],
    "motor_off": ["Desactivado","Désactivé","Aus"],
    "motor_timing_note": ["Estos ajustes aplican solo a teclados físicos. No modifican teclados táctiles, pulsadores, dictado ni texto pegado.","Ces options s'appliquent uniquement au clavier physique. Les claviers tactiles, contacteurs, dictées et collages ne sont pas modifiés.","Diese Einstellungen gelten nur für physische Tastaturen. Touch-Tastaturen, Schaltereingabe, Diktat und Einfügen werden nicht verändert."],
    "move_between_drill_cards_and_nav_butto": ["Moverse entre tarjetas de ejercicio y botones de navegación","Se déplacer entre les cartes d'exercice et les boutons de navigation","Zwischen Übungskarten und Navigationsschaltflächen wechseln"],
    "move_to_next_field_button": ["Ir al siguiente campo / botón","Aller au champ / bouton suivant","Zum nächsten Feld / zur nächsten Schaltfläche"],
    "narrative_need_checks": ["El crecimiento en velocidad y precisión se mide con controles de referencia. Tras 3 controles, esta tarjeta mostrará tu avance.","La progression en vitesse et en précision se mesure grâce aux tests de référence. Après 3 tests, cette fiche affichera votre progression.","Der Zuwachs an Geschwindigkeit und Genauigkeit wird durch Benchmark-Überprüfungen gemessen. Nach 3 Überprüfungen zeigt diese Karte Ihr Wachstum."],
    "nav_lesson_path": ["🧭 Ruta de lecciones","🧭 Parcours de leçons","🧭 Lektionspfad"],
    "new_passage": ["✨ Nueva lectura","✨ Nouveau texte","✨ Neuer Text"],
    "no_prior_week": ["sin semana anterior","pas de semaine précédente","keine Vorwoche"],
    "no_tag": ["Sin etiqueta","Aucune étiquette","Kein Etikett"],
    "no_text_loaded_for_this_drill": ["No hay texto cargado para este ejercicio.","Aucun texte chargé pour cet exercice.","Kein Text für diese Übung geladen."],
    "non_english_passages_use_matching_keyboard": ["Este texto usa los acentos o el sistema de escritura correctos del idioma seleccionado. Elige la distribución de teclado o el método de entrada correspondiente en tu dispositivo.","Ce texte utilise les accents ou le système d'écriture propres à la langue choisie. Sélectionnez la disposition de clavier ou méthode de saisie correspondante sur votre appareil.","This passage uses the selected language's correct accents or writing system. Choose the matching keyboard layout or input method on your device."],
    "none": ["Ninguna","Aucune","Keine"],
    "none_word": ["ninguna","aucun","keine"],
    "notes_optional": ["Notas (opcional)","Notes (facultatif)","Notizen (optional)"],
    "on_any_screen_with_a_form": ["En cualquier pantalla con un formulario","Sur tout écran avec un formulaire","Auf jedem Bildschirm mit einem Formular"],
    "on_level": ["📘 A nivel","📘 Au niveau","📘 Auf Niveau"],
    "on_the_drill_intro_screen": ["En la pantalla de introducción del ejercicio","Sur l'écran d'introduction de l'exercice","Auf dem Übungs-Einführungsbildschirm"],
    "on_the_menu": ["En el menú","Dans le menu","Im Menü"],
    "one_hand_classic_intro": ["Practica solo las teclas de tu propio lado del teclado.","Exercez-vous uniquement sur les touches de votre côté du clavier.","Übe nur die Tasten auf deiner eigenen Seite der Tastatur."],
    "one_hand_classic_option": ["Solo teclas del propio lado (clásico)","Touches de son côté uniquement (classique)","Nur Tasten der eigenen Seite (klassisch)"],
    "one_hand_stage_label": ["Elige una etapa","Choisir une étape","Wähle eine Stufe"],
    "one_hand_stage_title": ["Ruta a una mano, etapa {n} de {total}:","Parcours à une main, étape {n} sur {total} :","Einhand-Kurs, Stufe {n} von {total}:"],
    "one_hand_track_note": ["Esta ruta enseña todas las teclas con una sola mano. Tu mano descansa cerca del centro del teclado y se extiende hacia los lados. Una etapa se completa con 90% de precisión. Shift Fijo (en Ajustes) permite escribir mayúsculas con una sola pulsación.","Ce parcours enseigne chaque touche à une seule main. Votre main repose près du milieu du clavier et s'étend sur les côtés. Une étape est validée à 90 % de précision. La touche Maj rémanente (dans Paramètres) permet de faire les majuscules d'une seule pression.","Der Kurs lehrt jede Taste mit einer Hand. Deine Hand ruht nahe der Mitte der Tastatur und erreicht die Seiten. Eine Stufe gilt bei 90 % Genauigkeit als abgeschlossen. Die klebende Umschalttaste (in den Einstellungen) ermöglicht Großbuchstaben mit einem einzigen Tastendruck."],
    "open_lesson_path": ["Abrir la Ruta de Lecciones","Ouvrir le parcours de leçons","Lektionspfad öffnen"],
    "open_this_shortcuts_reference": ["Abrir esta referencia de atajos","Ouvrir cette référence de raccourcis","Diese Tastenkürzel-Referenz öffnen"],
    "optimal_zone": ["🎯 Zona óptima","🎯 Zone optimale","🎯 Optimale Zone"],
    "optional": ["(opcional)","(facultatif)","(optional)"],
    "optional_game_mode_words_rise_from_the": ["Modo de juego opcional. Las palabras suben desde abajo; escribe la palabra de arriba para eliminarla. Si la pila llega al techo, la partida termina. Sin tabla de posiciones, sin culpa por rachas — solo tu mejor marca personal.","Mode de jeu facultatif. Les mots montent du bas ; tape le mot du haut pour l'effacer. Si la pile atteint le plafond, la partie se termine. Pas de classement, pas de culpabilité de série — juste ton record personnel.","Optionaler Spielmodus. Wörter steigen von unten auf; tippe das oberste Wort, um es zu entfernen. Erreicht der Stapel die Decke, endet die Partie. Keine Bestenliste, keine Serienschuld — nur deine persönliche Bestleistung."],
    "or_skip_no_pressure": ["O sáltalo — sin presión.","Ou passe — aucune pression.","Oder überspringen — kein Druck."],
    "overreaching_accuracy_drops": ["⚠️ Excediéndose (la precisión baja)","⚠️ Surrégime (la précision chute)","⚠️ Übertreiben (Genauigkeit sinkt)"],
    "pace": ["🎯 Ritmo","🎯 Rythme","🎯 Tempo"],
    "pace_target_optional_rhythm_reference": ["Objetivo de ritmo (referencia de ritmo opcional)","Objectif de rythme (référence de rythme facultative)","Tempoziel (optionale Rhythmusreferenz)"],
    "parent_summary": ["📧 Resumen para padres","📧 Résumé pour les parents","📧 Elternzusammenfassung"],
    "pareto_curve_best_accuracy_achievable_": ["La curva de Pareto = la mejor precisión alcanzable en cada WPM. Arriba = poco realista; abajo = espacio para crecer.","La courbe de Pareto = la meilleure précision atteignable à chaque WPM. Au-dessus = irréaliste ; en dessous = de la marge pour progresser.","Pareto-Kurve = die beste erreichbare Genauigkeit bei jedem WPM. Darüber = unrealistisch; darunter = Raum zum Wachsen."],
    "pareto_frontier": ["── Frontera de Pareto","── Frontière de Pareto","── Pareto-Grenze"],
    "passage_generator_hero": ["Portada del generador de lecturas","Bannière du générateur de textes","Titelbild des Textgenerators"],
    "passage_key_fallback": ["El texto de IA usaba teclas que aún no has practicado, así que este texto de práctica usa solo tus teclas.","Le texte IA utilisait des touches non encore travaillées ; ce texte d'entraînement utilise donc uniquement vos touches.","Der AI Textabschnitt enthielt Tasten, die du noch nicht geübt hast, daher verwendet dieser Übungstext nur deine bekannten Tasten."],
    "passage_length": ["Longitud de la lectura","Longueur du texte","Textlänge"],
    "paused_both_stacks_frozen_press_resume": ["⏸ En pausa — ambas pilas congeladas. Presiona Reanudar o Esc para continuar.","⏸ En pause — les deux piles gelées. Appuie sur Reprendre ou Échap pour continuer.","⏸ Pausiert — beide Stapel eingefroren. Drücke Fortsetzen oder Esc, um fortzufahren."],
    "perfect": ["✨ ¡PERFECTO! ✨","✨ PARFAIT ! ✨","✨ PERFEKT! ✨"],
    "personal_best": ["⭐ Mejor marca personal","⭐ Record personnel","⭐ Persönliche Bestleistung"],
    "personal_best_2": ["🏁 Mejor marca personal","🏁 Record personnel","🏁 Persönliche Bestleistung"],
    "personal_best_3": ["★ Mejor marca personal","★ Record personnel","★ Persönliche Bestleistung"],
    "pick_a_different_sample": ["Elige una muestra diferente","Choisis un autre échantillon","Wähle eine andere Probe"],
    "pick_a_difficulty": ["Elige una dificultad","Choisis une difficulté","Wähle eine Schwierigkeit"],
    "pick_a_mode": ["Elige un modo","Choisis un mode","Wähle einen Modus"],
    "pill_badges": ["insignias","badges","Abzeichen"],
    "pill_session": ["sesión","séance","Sitzung"],
    "pill_sessions": ["sesiones","séances","Sitzungen"],
    "pill_tier": ["Nivel","Palier","Stufe"],
    "placement_exit_confirm": ["Salir de la prueba","Quitter le test","Check verlassen"],
    "placement_exit_message": ["¿Salir de la prueba de ubicación? No se guardará nada y tu progreso no cambiará. Puedes iniciarla de nuevo desde el menú.","Quitter le test de positionnement ? Rien n'est enregistré et votre progression ne change pas. Vous pourrez le relancer depuis le menu.","Einstufungstest wirklich verlassen? Nichts wird gespeichert und dein Fortschritt ändert sich nicht. Du kannst ihn jederzeit wieder über das Menü starten."],
    "placement_exit_title": ["¿Salir de la prueba de ubicación?","Quitter le test de positionnement ?","Einstufungstest verlassen?"],
    "placement_intro_title": ["Prueba de ubicación, parte {n} de {total}: {name}","Test de positionnement, partie {n} sur {total} : {name}","Einstufungstest, Teil {n} von {total}: {name}"],
    "placement_last": ["Última prueba de ubicación: {date}, punto de inicio {tier}.","Dernier test de positionnement : {date}, point de départ {tier}.","Letzte Einstufungsprüfung: {date}, Startpunkt {tier}."],
    "placement_part_all": ["Todas las letras","Toutes les lettres","Alle Buchstaben"],
    "placement_part_bottom": ["Teclas de la fila inferior","Touches de la rangée inférieure","Tasten der untersten Reihe"],
    "placement_part_home": ["Teclas de la fila guía","Touches de la rangée de repos","Tasten der Grundreihe"],
    "placement_part_top": ["Teclas de la fila superior","Touches de la rangée supérieure","Tasten der obersten Reihe"],
    "placement_passed": ["Aprobado","Réussi","Bestanden"],
    "placement_result_kept": ["Ya estás en {tier}, así que tu progreso se mantiene igual.","Vous êtes déjà à {tier}, votre progression reste donc inchangée.","Sie sind bereits bei {tier}, Ihr Fortschritt bleibt also gleich."],
    "placement_result_raised": ["Tu punto de inicio ahora es {tier}. Las teclas anteriores siguen abiertas para repasar.","Votre point de départ est désormais {tier}. Les touches précédentes restent accessibles pour réviser.","Ihr Startpunkt ist jetzt {tier}. Die früheren Tasten bleiben zum Wiederholen geöffnet."],
    "placement_result_start": ["Comienza en la Ruta de Lecciones desde la fila guía. Desarrollar precisión allí primero es un excelente inicio.","Commencez le parcours de leçons par la rangée de repos. Construire la précision dès le début est un excellent départ.","Starten Sie mit dem Lektionspfad von der Grundreihe aus. Den Aufbau von Genauigkeit dort ist ein starker Anfang."],
    "placement_result_title": ["Resultados de la prueba de ubicación","Résultats du test de positionnement","Ergebnisse der Einstufungsprüfung"],
    "placement_rule_accuracy": ["La precisión va primero: una parte cuenta con 90% de precisión o más. Si una parte se siente difícil, la prueba se detiene allí.","La précision passe d'abord : une partie compte à 90 % de précision ou plus. Si une partie semble difficile, le test s'arrête là.","Genauigkeit geht vor: Ein Teilabschnitt gilt ab 90 % Genauigkeit als geschafft. Wenn sich ein Teil schwer anfühlt, stoppt der Check dort."],
    "placement_rule_never_lower": ["La prueba puede adelantar tu punto de inicio. Nunca reduce tu progreso.","Le test peut faire avancer votre point de départ. Il ne fait jamais reculer votre progression.","Der Check kann deinen Startpunkt nach vorne verschieben. Er senkt niemals deinen Fortschritt."],
    "placement_rule_short": ["Unos 2 minutos en total. Escribe cada línea corta una vez.","Environ 2 minutes au total. Tapez chaque courte ligne une fois.","Insgesamt etwa 2 Minuten. Tippe jede kurze Zeile einmal."],
    "placement_stopped": ["Detenido aquí","Arrêté ici","Hier gestoppt"],
    "placement_table_caption": ["Cada parte se aprueba con 90% de precisión y un ritmo constante. La prueba se detiene en la primera parte que no se aprueba.","Chaque partie est validée à 90 % de précision et à un rythme régulier. Le test s'arrête à la première partie non validée.","Jeder Teil erfordert 90% Genauigkeit und eine gleichmäßige Geschwindigkeit zum Bestehen. Die Prüfung stoppt beim ersten Teil, der nicht bestanden wird."],
    "posture_arms_text": ["Relaja los hombros. Mantén los codos cerca del cuerpo y las muñecas rectas, flotando justo sobre las teclas. No dobles las muñecas hacia arriba ni las apoyes en el borde del escritorio mientras escribes.","Relâchez vos épaules. Gardez les coudes près du corps et les poignets droits, flottant juste au-dessus des touches. Ne pliez pas les poignets vers le haut et ne les appuyez pas sur le bord du bureau en tapant.","Lasse deine Schultern entspannt hängen. Halte die Ellbogen nah am Körper und die Handgelenke gerade, leicht schwebend über den Tasten. Biege die Handgelenke beim Tippen nicht nach oben und lege sie nicht auf der Tischkante ab."],
    "posture_arms_title": ["Brazos y muñecas","Bras et poignets","Arme und Handgelenke"],
    "posture_breaks_text": ["Cada 10 a 15 minutos, haz una pausa breve: sacude las manos, estira los dedos y mueve los hombros. Detente si algo duele.","Toutes les 10 à 15 minutes, faites une courte pause : secouez vos mains, étirez vos doigts et roulez les épaules. Arrêtez si vous ressentez une douleur.","Mache alle 10 bis 15 Minuten eine kurze Pause: Schüttle die Hände aus, strecke die Finger und kreise mit den Schultern. Höre auf, wenn etwas weh tut."],
    "posture_breaks_title": ["Pausas","Pauses","Pausen"],
    "posture_card_title": ["Cómo sentarte y colocar tus manos","Comment vous asseoir et placer vos mains","Wie man sitzt und die Hände platziert"],
    "posture_eyes_text": ["Intenta mirar las palabras en la pantalla, no tus manos. Si pierdes tu lugar, vuelve a sentir las marcas táctiles.","Essayez de regarder les mots à l'écran plutôt que vos mains. Si vous perdez vos repères, retrouvez les petits repères tactiles au toucher.","Versuche, auf die Wörter auf dem Bildschirm zu schauen, nicht auf deine Hände. Wenn du die Orientierung verlierst, taste nach den Markierungen."],
    "posture_eyes_title": ["Ojos en la pantalla","Les yeux sur l'écran","Augen auf den Bildschirm"],
    "posture_feet_text": ["Apoya los pies planos en el piso o en un reposapiés. Si usas silla de ruedas, mantén los pies sobre los reposapiés.","Posez vos pieds à plat sur le sol ou sur un repose-pieds. Si vous utilisez un fauteuil roulant, gardez vos pieds sur les repose-pieds.","Stelle deine Füße flach auf den Boden oder auf eine Fußstütze. Wenn du einen Rollstuhl nutzt, lasse die Füße auf den Fußplatten."],
    "posture_feet_title": ["Pies","Pieds","Füße"],
    "posture_home_text": ["Siente las pequeñas marcas en {b1} y {b2} sin mirar. Tus dedos índices descansan ahí, los demás dedos se apoyan a su lado y tus pulgares descansan en la barra espaciadora.","Sentez les petits repères sur {b1} et {b2} sans regarder. Vos index y reposent, les autres doigts se placent à côté et vos pouces reposent sur la barre d'espace.","Taste ohne hinzusehen nach den kleinen Erhöhungen auf {b1} und {b2}. Deine Zeigefinger ruhen dort, die anderen Finger liegen daneben und die Daumen auf der Leertaste."],
    "posture_home_title": ["Encontrar la fila guía","Trouver la rangée de repos","Grundposition finden"],
    "posture_own_way_text": ["Los cuerpos funcionan de distintas maneras. Usa la postura, los dedos y las herramientas que te resulten cómodas. Un docente o terapeuta ocupacional puede ayudarte a configurarlo.","Chaque corps fonctionne différemment. Utilisez la posture, les doigts et les outils qui vous conviennent le mieux. Un enseignant ou un ergothérapeute peut vous aider à vous installer.","Körper funktionieren auf unterschiedliche Weise. Nutze die Position, Finger und Hilfsmittel, die für dich angenehm sind. Eine Lehrkraft oder Ergotherapie kann dir bei der Einrichtung helfen."],
    "posture_own_way_title": ["A tu manera","À votre façon","Deine Methode"],
    "posture_sit_text": ["Siéntate con la espalda apoyada en el respaldo. La pantalla debe quedar aproximadamente a la distancia de un brazo, con el borde superior cerca del nivel de los ojos.","Asseyez-vous bien au fond de la chaise pour soutenir votre dos. L'écran devrait être à peu près à bout de bras, avec le haut proche du niveau des yeux.","Lehne dich im Stuhl zurück, sodass dein Rücken gestützt ist. Der Bildschirm sollte etwa eine Armlänge entfernt sein, die Oberkante etwa auf Augenhöhe."],
    "posture_sit_title": ["Al sentarte","Position assise","Sitzhaltung"],
    "posture_touch_text": ["Pulsa las teclas suavemente y deja que cada dedo regrese a su tecla guía.","Appuyez légèrement sur les touches et laissez chaque doigt revenir sur sa touche de repos.","Tippe die Tasten leicht an und lasse jeden Finger auf seine Grundposition zurückkehren."],
    "posture_touch_title": ["Toque ligero","Frappe légère","Leichter Anschlag"],
    "practice_2": ["✏️ Práctica","✏️ Entraînement","✏️ Übung"],
    "practice_best_wpm": ["Mejor práctica (PPM)","Meilleur MPM (entraînement)","Beste Übungs-WPM"],
    "practice_calendar_last_30_days": ["Calendario de práctica · últimos 30 días","Calendrier d'entraînement · 30 derniers jours","Übungskalender · letzte 30 Tage"],
    "practice_days_30d": ["Días de práctica · 30 d","Jours d'entraînement · 30 j","Übungstage · 30 T"],
    "practice_recent_acc": ["Precisión de práctica reciente","Précision récente (entraînement)","Letzte Übungsgenauigkeit"],
    "practice_recent_avg": ["Promedio de práctica reciente","Moyenne récente (entraînement)","Letzter Übungsdurchschnitt"],
    "practice_sessions_all_time": ["Sesiones de práctica · todos los ejercicios · historial completo","Séances d'entraînement · tous exercices · total","Übungssitzungen · alle Übungen · gesamt"],
    "preset_applied": ["En uso","En place","Aktiv"],
    "preset_apply": ["Aplicar","Appliquer","Anwenden"],
    "preset_break": ["Aviso de descanso","Rappel de pause","Pausenerinnerung"],
    "preset_changed": ["Se aplicó {name}. Usa Deshacer para recuperar los apoyos anteriores.","Préréglage appliqué, {name}. Choisis Annuler pour retrouver les aides précédentes.","{name} ist aktiv. Mit Rückgängig erhältst du die vorherigen Hilfen zurück."],
    "preset_disable": ["También desactiva {items}.","Désactive aussi {items}.","Deaktiviert außerdem {items}."],
    "preset_focus": ["Ritmo y descansos","Rythme et pauses","Tempo und Pausen"],
    "preset_minutes": ["Descanso a los {minutes} min","Pause après {minutes} min","Pause nach {minutes} Min."],
    "preset_motor": ["Planificación motora","Planification des gestes","Bewegungsplanung"],
    "preset_pace": ["Meta de ritmo","Rythme visé","Zieltempo"],
    "preset_print": ["Letra grande","Grands caractères","Große Schrift"],
    "preset_reader": ["Lector de pantalla","Lecteur d’écran","Screenreader"],
    "preset_reading": ["Lectura cómoda","Confort de lecture","Lesekomfort"],
    "preset_reverted": ["Se restauraron los apoyos anteriores.","Les aides précédentes sont rétablies.","Die vorherigen Hilfen sind wieder aktiv."],
    "preset_undo": ["Deshacer","Annuler","Rückgängig"],
    "preview_speech_fallback": ["Puedes leer el texto en la pantalla.","Tu peux lire le texte à l’écran.","Du kannst den Text auf dem Bildschirm lesen."],
    "print_report": ["🖨 Imprimir informe","🖨 Imprimer le rapport","🖨 Bericht drucken"],
    "probe_band_label": ["Nivel escolar de referencia","Tranche scolaire de référence","Benchmark-Klassenband"],
    "probe_other_band": ["{n} controles de otro nivel escolar se conservan en el historial, pero no se comparan aquí.","{n} tests d'une autre tranche scolaire sont conservés dans l'historique mais non comparés ici.","{n} Überprüfungen aus einem anderen Klassenband sind in der Historie gespeichert, werden hier aber nicht verglichen."],
    "probe_summary_none": ["Aún no hay controles de referencia. Las sesiones de práctica no se usan para medir el crecimiento.","Aucun test de référence pour l'instant. Les séances d'entraînement ne servent pas à mesurer la progression.","Noch keine Benchmark-Überprüfungen. Übungssitzungen werden nicht zur Fortschrittsmessung verwendet."],
    "proficient": ["⚡ Competente","⚡ Compétent","⚡ Kompetent"],
    "profile_apply": ["Aplicar perfil","Appliquer le profil","Profil anwenden"],
    "profile_confirmation": ["¿Aplicar estos ajustes al estudiante actual? Su nombre, historial y textos guardados se conservarán.","Appliquer ces réglages à l’élève actuel? Son nom, son historique et ses textes resteront inchangés.","Diese Einstellungen für das aktuelle Profil übernehmen? Name, Verlauf und gespeicherte Texte bleiben erhalten."],
    "profile_goal": ["Incluir mi meta y mis notas privadas del IEP en el perfil","Inclure mon objectif et mes notes privées du plan individualisé dans ce profil","Mein privates Förderziel und meine Notizen in das Profil aufnehmen"],
    "profile_import_export": ["Reutilizar mis ajustes","Réutiliser mes réglages","Einstellungen übertragen"],
    "profile_invalid": ["No se pudo usar este perfil. Elige otro perfil exportado.","Impossible d’utiliser ce profil. Choisis un autre profil exporté.","Dieses Profil konnte nicht geladen werden. Wähle ein anderes exportiertes Profil."],
    "profile_limit": ["Elige un perfil de mecanografía de hasta 2 MB.","Choisis un profil de frappe de 2 Mo maximum.","Wähle ein Tippprofil bis 2 MB."],
    "profile_loaded": ["Perfil aplicado. Tu historial de práctica se conserva.","Profil appliqué. Ton historique reste inchangé.","Profil angewendet. Dein Übungsverlauf bleibt erhalten."],
    "profile_progress": ["Conservar todo mi trabajo","Conserver tout mon travail","Meine Arbeit sichern"],
    "profile_replace_goal": ["Este archivo también reemplaza la meta y las notas del IEP.","Ce fichier remplace aussi l’objectif et les notes du plan individualisé.","Die Datei ersetzt auch das aktuelle Förderziel und die Notizen dazu."],
    "profile_save_failed": ["No se pudo guardar el perfil. Revisa las descargas o prueba con una copia completa.","Impossible d’enregistrer le profil. Vérifie les téléchargements ou essaie une sauvegarde complète.","Profil konnte nicht gespeichert werden. Prüfe die Downloads oder versuche eine vollständige Sicherung."],
    "profile_saved": ["Se inició la descarga del perfil. Mantén el archivo en privado.","Le téléchargement du profil a commencé. Garde le fichier en lieu sûr.","Der Profildownload wurde gestartet. Bewahre die Datei privat auf."],
    "profile_wrong": ["Elige un perfil exportado. Para una copia completa usa Restaurar copia.","Choisis un profil exporté. Pour une sauvegarde complète, utilise Restaurer.","Wähle ein exportiertes Profil. Nutze für eine vollständige Sicherung die Wiederherstellung."],
    "progress": ["📈 Progreso","📈 Progrès","📈 Fortschritt"],
    "progress_all": ["Todas las sesiones","Toutes les séances","Alle Übungen"],
    "progress_calendar": ["Calendario de práctica","Calendrier de pratique","Übungskalender"],
    "progress_calendar_hint": ["Consulta esta semana y los últimos 30 días.","Regarde cette semaine et les 30 derniers jours.","Diese Woche und die letzten 30 Tage ansehen."],
    "progress_checks": ["Metas y evaluaciones","Objectifs et évaluations","Ziele und Lernstand"],
    "progress_checks_hint": ["Consulta qué evaluaciones cuentan para tu meta.","Vérifie quelles évaluations comptent pour ton objectif.","Sieh nach, welche Tests für dein Ziel zählen."],
    "progress_delta": ["El cambio compara la sesión nueva con la anterior. La diferencia de precisión se expresa en puntos porcentuales (pp).","Le changement compare la séance récente à la précédente. L’écart de précision est en points de pourcentage (pp).","Die Änderung vergleicht die neuere mit der älteren Übung. Unterschiede bei der Genauigkeit stehen in Prozentpunkten (pp)."],
    "progress_different": ["Las tareas o los ajustes son distintos. Para comprobar tu progreso, usa la misma actividad y distribución de teclado.","Les tâches ou les réglages diffèrent. Pour suivre tes progrès, utilise la même activité et la même disposition de clavier.","Aufgaben oder Einstellungen sind unterschiedlich. Vergleiche deinen Fortschritt mit derselben Übung und Tastaturbelegung."],
    "progress_empty": ["Aún no has completado ninguna práctica","Aucune séance terminée","Noch keine Übung abgeschlossen"],
    "progress_excluded": ["{count} sesiones de práctica. Se guardan en tu historial y no afectan a las comparaciones de velocidad.","Séances d’entraînement uniquement : {count}. Elles restent dans ton historique et ne changent pas les comparaisons de vitesse.","Nur zum Üben gespeichert ({count}). Diese Übungen bleiben im Verlauf und ändern die Tempovergleiche nicht."],
    "progress_filters": ["Filtrar sesiones","Filtrer les séances","Übungen filtern"],
    "progress_first": ["Completa una lección para ver tu precisión y las teclas que te conviene practicar.","Termine une leçon pour voir ta précision et les touches à travailler.","Schließe eine Lektion ab. Dann siehst du deine Genauigkeit und welche Tasten du weiter üben kannst."],
    "progress_fix_dates": ["Revisa las fechas","Vérifie les dates","Prüfe die Daten"],
    "progress_history": ["Historial y tendencias","Historique et évolution","Verlauf und Entwicklung"],
    "progress_history_hint": ["Revisa tus sesiones, añade notas o compara dos intentos.","Consulte tes séances, ajoute des notes ou compare deux essais.","Sieh dir deine Übungen an, mache Notizen oder vergleiche zwei Versuche."],
    "progress_keys": ["Lecciones y práctica de teclas","Leçons et travail des touches","Lektionen und Tastenübungen"],
    "progress_keys_hint": ["Consulta tus niveles y practica las teclas que te cuestan.","Consulte tes niveaux et travaille les touches difficiles.","Sieh dir deine Stufen an und übe schwierige Tasten."],
    "progress_latest": ["Última práctica","Dernière séance","Letzte Übung"],
    "progress_matches": ["{shown} de {total} sesiones","{shown} séances sur {total}","{shown} von {total} Übungen"],
    "progress_observe": ["Observación docente","Observation de l’enseignant","Beobachtung der Lehrkraft"],
    "progress_observe_hint": ["Registra la postura, el uso de las manos y la comodidad para el informe completo de apoyos.","Note la posture, l’utilisation des mains et le confort pour le bilan complet des aides.","Haltung, Handeinsatz und Komfort für den vollständigen Bericht zu Hilfen festhalten."],
    "progress_overall": ["Toda la práctica","Toutes les séances","Alle Übungen"],
    "progress_practice": ["Solo práctica. No cambia las comparaciones de velocidad.","Entraînement uniquement. Les comparaisons de vitesse ne changent pas.","Nur zum Üben. Die Tempovergleiche bleiben unverändert."],
    "progress_records": ["Historial e informes","Historique et bilans","Verlauf und Berichte"],
    "progress_report_iep_ready": ["Informe de progreso (listo para IEP)","Rapport de progression (prêt pour IEP)","Fortschrittsbericht (IEP-bereit)"],
    "progress_reports": ["Informes y descargas","Bilans et téléchargements","Berichte und Downloads"],
    "progress_reports_hint": ["Resultados para docentes, notas para familias e informes de apoyo.","Résultats pour les enseignants, messages aux familles et bilans des aides.","Ergebnisse für Lehrkräfte, Hinweise für Familien und Berichte zu Hilfen."],
    "progress_scope": ["Los filtros se aplican al historial y a los informes. Los certificados, la práctica de teclas y las metas usan todo tu historial.","Les filtres s’appliquent à l’historique et aux bilans. Les certificats, le travail des touches et les objectifs tiennent compte de toutes les séances.","Die Filter gelten für Verlauf und Berichte. Urkunden, Tastenübungen und Ziele berücksichtigen alle Übungen."],
    "progress_total": ["Sesiones · {count}","Séances · {count}","Übungen · {count}"],
    "progress_unscored": ["Solo práctica","Entraînement uniquement","Nur zum Üben"],
    "pros_sustain_95_at_70_wpm_investigate_": ["Los profesionales sostienen 95%+ a 70+ WPM. Investiga qué caminos de entrenamiento llegan ahí.","Les pros tiennent 95 %+ à 70+ WPM. Cherche quels parcours d'entraînement y mènent.","Profis halten 95 %+ bei 70+ WPM. Untersuche, welche Trainingswege dorthin führen."],
    "qs_arcade": ["🚀 Juegos opcionales","🚀 Jeux facultatifs","🚀 Spiele (optional)"],
    "quick_resume": ["Reanudar rápido","Reprise rapide","Schnell fortsetzen"],
    "quit": ["✕ Salir","✕ Quitter","✕ Beenden"],
    "rail_runner": ["🚀 Carrera sobre rieles","🚀 Course sur rails","🚀 Schienenrennen"],
    "rail_runner_best": ["🚀 Mejor marca en Carrera sobre rieles","🚀 Meilleur score de Course sur rails","🚀 Bestleistung im Schienenrennen"],
    "reading_time": ["📖 Tiempo de lectura","📖 Temps de lecture","📖 Lesezeit"],
    "rec_focus_real_words": ["La Práctica Enfocada usa palabras reales con las teclas que todavía estás aprendiendo:","L'entraînement ciblé utilise de vrais mots contenant les touches que vous apprenez encore :","Das gezielte Training verwendet echte Wörter mit den Tasten, die du gerade lernst:"],
    "rec_quick_review": ["Repaso rápido","Révision rapide","Schnelle Wiederholung"],
    "rec_review_keys": ["Algunas teclas que aprendiste están listas para un repaso breve. El repaso espaciado ayuda a fijarlas:","Certaines touches déjà apprises sont prêtes pour une courte révision. La révision espacée aide à les ancrer :","Einige bereits erlernte Tasten sind für eine kurze Wiederholung bereit. Räumliches Wiederholen hilft beim Einprägen:"],
    "rec_start_first_lesson": ["Comienza con la primera lección, F y J, para aprender dónde descansan tus dedos y ver cómo responde la guía del teclado a cada tecla.","Commencez par la première leçon, F et J, pour apprendre où poser vos doigts et voir comment le guide réagit à chaque touche.","Beginne mit der ersten Lektion, F und J, um deine Grundposition zu finden und zu sehen, wie die Tastaturhilfe auf jede Taste reagiert."],
    "recent_tap_to_restore": ["Recientes · toca para restaurar","Récents · touche pour restaurer","Zuletzt · tippen zum Wiederherstellen"],
    "recently_generated_passages_drill_any_": ["Lecturas generadas recientemente. Ejercita cualquiera para reutilizarla. La más antigua se descarta cuando generas una novena.","Textes générés récemment. Entraîne-toi sur l'un d'eux pour le réutiliser. Le plus ancien disparaît quand tu en génères un neuvième.","Kürzlich generierte Texte. Übe einen davon, um ihn wiederzuverwenden. Der älteste fällt weg, wenn du einen neunten generierst."],
    "recommended_drill": ["🎯 Ejercicio recomendado: ","🎯 Exercice recommandé : ","🎯 Empfohlene Übung: "],
    "refine": ["🎨 Refinar","🎨 Affiner","🎨 Verfeinern"],
    "refine_the_last_image_using_image_to_i": ["Refina la última imagen usando imagen a imagen en lugar de empezar desde cero","Affine la dernière image avec image-à-image au lieu de repartir de zéro","Verfeinere das letzte Bild mit Bild-zu-Bild, statt von vorne zu beginnen"],
    "repeat_your_last_drill_fast_jump": ["Repetir tu último ejercicio (salto rápido)","Répéter ton dernier exercice (saut rapide)","Letzte Übung wiederholen (Schnellsprung)"],
    "reset": ["↺ Reiniciar","↺ Réinitialiser","↺ Zurücksetzen"],
    "rest_break": ["☕ Descanso","☕ Pause","☕ Pause"],
    "rest_break_nudge": ["Recordatorio de descanso","Rappel de pause","Pausenerinnerung"],
    "restore_backup": ["♻ Restaurar copia de seguridad","♻ Restaurer la sauvegarde","♻ Sicherung wiederherstellen"],
    "rose": ["Rosa","Rose","Rosa"],
    "sample_length_generated_description": ["Texto de práctica más corto o más largo para lecciones, ejercicios de nivel, ejercicios a una mano y Práctica Enfocada. \"Corto\" ayuda con la atención o la fatiga; \"Largo\" desarrolla resistencia. Los textos y textos personalizados conservan su propia longitud.","Texte d'entraînement plus court ou plus long pour les leçons, exercices de palier, exercices à une main et entraînement ciblé. « Court » aide en cas de fatigue ou d'attention limitée ; « Long » développe l'endurance. Les textes complets et personnalisés gardent leur propre longueur.","Kürzere oder längere Übungstexte für Lektionen, Stufentrainings, Einhandübungen und gezieltes Training. „Kurz“ hilft bei Konzentrationsschwierigkeiten oder Müdigkeit; „Lang“ baut Ausdauer auf. Textabschnitte und eigene Texte behalten ihre eigene Länge."],
    "sample_length_long_lines": ["📜 Largo (2-3 líneas)","📜 Long (2-3 lignes)","📜 Lang (2-3 Zeilen)"],
    "sample_length_medium_chars": ["📄 Medio (40-64 caracteres)","📄 Moyen (40-64 caractères)","📄 Mittel (40-64 Zeichen)"],
    "sample_length_preference": ["Preferencia de longitud de muestra","Préférence de longueur d'échantillon","Präferenz für Probenlänge"],
    "sample_length_short_words": ["✂️ Corto (3-5 palabras)","✂️ Court (3-5 mots)","✂️ Kurz (3-5 Wörter)"],
    "save": ["📥 Guardar","📥 Enregistrer","📥 Speichern"],
    "save_conflict": ["Otra pestaña cambió tu progreso. Guarda una copia privada de tu trabajo aquí antes de recargar la página.","Ta progression a changé dans un autre onglet. Garde une copie privée de ton travail ici avant de recharger la page.","Dein Fortschritt wurde in einem anderen Tab geändert. Sichere deine Arbeit hier, bevor du die Seite neu lädst."],
    "save_private_resume_draft_and_return": ["Guardar un borrador privado para reanudar y volver al menú","Enregistrer un brouillon privé de reprise et revenir au menu","Save a private resume draft and return to the menu"],
    "save_the_accommodations_iep_goal_audio": ["El perfil guarda apoyos y preferencias de teclado, sonido y lecciones. Excluye tu nombre, tu historial y tus textos.","Un profil enregistre tes aides et tes choix de clavier, de son et de leçons. Ton nom, ton historique et tes textes restent hors du fichier.","Ein Profil speichert Hilfen, Tastatur, Ton und Lektionseinstellungen. Name, Übungsverlauf und Texte bleiben auf diesem Gerät."],
    "scan_speed": ["Tiempo por paso","Durée par étape","Zeit je Schritt"],
    "scan_step": ["Nuevo intervalo de {ms} milisegundos.","Nouvel intervalle de {ms} millisecondes.","Neues Intervall von {ms} Millisekunden."],
    "search_drills": ["Buscar ejercicios","Rechercher des exercices","Übungen suchen"],
    "search_notes": ["🔎 Buscar notas…","🔎 Rechercher dans les notes…","🔎 Notizen durchsuchen…"],
    "see_benchmark_progress": ["Ver progreso de referencia","Voir la progression des tests de référence","Benchmark-Fortschritt anzeigen"],
    "session_comparison_older_newer": ["⇆ Comparación de sesiones (más antigua → más nueva)","⇆ Comparaison de séances (plus ancienne → plus récente)","⇆ Sitzungsvergleich (älter → neuer)"],
    "session_note": ["Nota de sesión","Note de séance","Sitzungsnotiz"],
    "sessions": ["Sesiones","Séances","Sitzungen"],
    "sessions_2": ["Sesiones","Séances","Sitzungen"],
    "set_a_goal_for_today": ["☀️ ¿Fijar una meta para hoy?","☀️ Fixer un objectif pour aujourd'hui ?","☀️ Ein Ziel für heute setzen?"],
    "set_an_iep_style_goal_here_it_shows_up": ["Fija aquí una meta estilo IEP. Aparece en la pantalla del ejercicio y precompleta el informe de progreso. Solo es necesaria si generas notas formales de progreso.","Fixe ici un objectif de style IEP. Il apparaît sur l'écran de l'exercice et préremplit le rapport de progression. Nécessaire seulement si tu génères des notes de progrès formelles.","Setze hier ein Ziel im IEP-Stil. Es erscheint auf dem Übungsbildschirm und füllt den Fortschrittsbericht vor. Nur nötig, wenn du formale Fortschrittsnotizen erstellst."],
    "set_wpm_80_accuracy_98_realistic_compa": ["Fija WPM=80, precisión=98. ¿Realista? Compáralo con el marcador de tu zona.","Règle WPM=80, précision=98. Réaliste ? Compare au marqueur de ta zone.","Stelle WPM=80, Genauigkeit=98 ein. Realistisch? Vergleiche mit deiner Zonenmarkierung."],
    "settings_appearance": ["Apariencia","Apparence","Darstellung"],
    "settings_appearance_hint": ["Colores, temas y movimiento","Couleurs, thèmes et animations","Farben, Designs und Bewegung"],
    "settings_clinician": ["Metas del docente","Objectifs de l’enseignant","Ziele der Lehrkraft"],
    "settings_clinician_hint": ["Evaluaciones y plan educativo individualizado","Évaluations et plan personnalisé","Lernstand und individueller Förderplan"],
    "settings_device": ["Los cambios del estudiante actual se guardan en este dispositivo.","Les réglages de l’élève actuel sont enregistrés sur cet appareil.","Änderungen für die aktuelle Person werden auf diesem Gerät gespeichert."],
    "settings_feedback": ["Ayuda al practicar","Aides à la frappe","Rückmeldungen beim Üben"],
    "settings_feedback_hint": ["Sonidos, pistas y errores","Sons, indices et erreurs","Töne, Tipps und Fehler"],
    "settings_index": ["Todos los ajustes","Tous les réglages","Alle Einstellungen"],
    "settings_motor": ["Teclas y pulsadores","Touches et contacteurs","Tasten und Schalter"],
    "settings_motor_hint": ["Tiempo de pulsación, repetición y barrido","Durée d’appui, répétitions et balayage","Haltedauer, Wiederholungen und Scanning"],
    "settings_numbers": ["Pulsa Intro o sal del campo numérico para aplicar el valor.","Appuie sur Entrée ou quitte le champ numérique pour appliquer la valeur.","Drücke die Eingabetaste oder verlasse das Zahlenfeld, um den Wert zu übernehmen."],
    "settings_platform": ["Este dispositivo guarda los apoyos y el progreso. Guarda una copia privada para conservar notas, metas y textos.","Cet appareil conserve les aides à la frappe et les progrès. Fais une sauvegarde privée pour garder tes notes, objectifs et textes.","Dieses Gerät speichert deine Schreibhilfen und deinen Fortschritt. Notizen, Ziele und Texte kannst du mit einer privaten Sicherung behalten."],
    "settings_presets": ["Ajustes rápidos","Préréglages","Voreinstellungen"],
    "settings_presets_help": ["Elige una opción para aplicar sus apoyos. Puedes deshacer el último cambio antes de salir de esta página.","Choisis un préréglage pour appliquer ses aides. Tu peux annuler le dernier changement avant de quitter cette page.","Wähle eine Voreinstellung aus. Du kannst die letzte Änderung auf dieser Seite rückgängig machen."],
    "settings_presets_hint": ["Activa un conjunto de apoyos","Activer un ensemble d’aides","Mehrere Hilfen auf einmal auswählen"],
    "settings_profile": ["Perfil y copia de seguridad","Profil et sauvegarde","Profil und Sicherung"],
    "settings_profile_hint": ["Guarda, restaura o borra datos","Sauvegarder, restaurer ou effacer les données","Daten sichern, wiederherstellen oder löschen"],
    "settings_reading": ["Lectura y voz","Lecture et voix","Lesen und Sprache"],
    "settings_reading_hint": ["Texto, regla y avisos de voz","Texte, règle et consignes vocales","Text, Lesehilfe und Sprachausgabe"],
    "settings_sample_len": ["Duración y ritmo","Durée et rythme","Länge und Tempo"],
    "settings_sample_len_hint": ["Extensión del texto, pausas y velocidad","Longueur du texte, pauses et vitesse","Textlänge, Pausen und Geschwindigkeit"],
    "settings_student": ["Mis metas","Mes objectifs","Meine Ziele"],
    "settings_student_hint": ["Práctica diaria y semanal","Pratique quotidienne et hebdomadaire","Täglich und wöchentlich üben"],
    "settings_temporary": ["Los cambios se guardan en esta pestaña. Para conservarlos, guarda una copia privada.","Les changements restent dans cet onglet. Fais une sauvegarde privée pour les conserver.","Änderungen bleiben in diesem Tab. Mit einer privaten Sicherung kannst du sie behalten."],
    "settings_toggles": ["Teclado e idioma","Clavier et langue","Tastatur und Sprache"],
    "settings_toggles_hint": ["Distribución, tamaño de teclas y guía de dedos","Disposition, taille des touches et guide des doigts","Belegung, Tastengröße und Fingerhilfe"],
    "short": ["✂️ Corta","✂️ Court","✂️ Kurz"],
    "shorter_simpler_words": ["palabras más cortas y simples","des mots plus courts et plus simples","kürzere, einfachere Wörter"],
    "shows_the_full_passage_for_this_many_s": ["Muestra la lectura completa durante estos segundos antes de que empiece a escribir. Ayuda a los estudiantes que se benefician de leer primero y luego producir. El estudiante puede saltar la cuenta regresiva en cualquier momento.","Affiche le texte entier pendant ce nombre de secondes avant que la frappe commence. Aide les élèves qui gagnent à lire d'abord, puis à produire. L'élève peut passer le décompte à tout moment.","Zeigt den vollständigen Text für diese Anzahl von Sekunden, bevor das Tippen beginnt. Hilft Schülern, die davon profitieren, zuerst zu lesen und dann zu produzieren. Der Schüler kann den Countdown jederzeit überspringen."],
    "sight_read": ["📖 Lectura previa","📖 Lecture préalable","📖 Vorab lesen"],
    "sight_read_count_in": ["Cuenta regresiva de lectura previa","Décompte de lecture préalable","Countdown für Vorab-Lesen"],
    "skip": ["Saltar","Passer","Überspringen"],
    "sky_lanterns": ["🎈 Faroles en el cielo","🎈 Lanternes célestes","🎈 Himmelslaternen"],
    "slow_keys": ["Teclas lentas","Touches lentes","Langsame Tasten"],
    "slow_keys_desc": ["Una tecla cuenta solo después de mantenerla presionada este tiempo y soltarla. Se ignoran los roces accidentales rápidos.","Une touche n'est prise en compte qu'après avoir été maintenue cette durée puis relâchée. Les appuis accidentels rapides sont ignorés.","Eine Taste wird erst nach dieser Haltezeit registriert. Kurze, versehentliche Berührungen werden ignoriert."],
    "sound_theme": ["Tema de sonido:","Thème sonore :","Klangthema:"],
    "speed_accuracy_in_productive_band_sust": ["Velocidad + precisión en banda productiva. Práctica sostenible.","Vitesse + précision dans la bande productive. Entraînement durable.","Geschwindigkeit + Genauigkeit im produktiven Bereich. Nachhaltige Übung."],
    "speed_exceeded_accuracy_budget_backtra": ["La velocidad superó el margen de precisión. Regresa a un objetivo más lento.","La vitesse a dépassé le budget de précision. Reviens à un objectif plus lent.","Geschwindigkeit hat das Genauigkeitsbudget überschritten. Kehre zu einem langsameren Ziel zurück."],
    "sr_all_typing_practice_data_permanently_cleared": ["Todos los datos de Práctica de Mecanografía fueron borrados permanentemente.","Toutes les données de Pratique de frappe ont été définitivement effacées.","Alle Daten der Schreibübungen dauerhaft gelöscht."],
    "sr_backup_restore_failed_because_the_file_could_not": ["Error al restaurar la copia de seguridad porque no se pudo leer el archivo.","La restauration de la sauvegarde a échoué car le fichier n'a pas pu être lu.","Wiederherstellung fehlgeschlagen, da die Datei nicht gelesen werden konnte."],
    "sr_battle_match_ended_without_saving_returning_to_th": ["Partida de batalla terminada sin guardar. Volviendo al menú de Batalla.","Match de duel terminé sans enregistrement. Retour au menu Duel.","Duell ohne Speichern beendet. Rückkehr zum Duell-Menü."],
    "sr_battle_paused_while_you_confirm_whether_to_quit": ["Batalla en pausa mientras confirmas si deseas salir.","Duel en pause pendant que vous confirmez si vous souhaitez quitter.","Duell pausiert, während Sie das Beenden bestätigen."],
    "sr_bounce_keys_off": ["Filtro de rebote desactivado.","Touches anti-rebond désactivées.","Prellende Tasten deaktiviert."],
    "sr_bounce_keys_set": ["Filtro de rebote ajustado a {ms} milisegundos.","Touches anti-rebond réglées à {ms} millisecondes.","Prellende Tasten eingestellt auf {ms} Millisekunden."],
    "sr_drill_closed_returning_to_typing_practice_home": ["Ejercicio cerrado. Volviendo al inicio de Práctica de Mecanografía.","Exercice fermé. Retour à l'accueil de Pratique de frappe.","Übung beendet. Rückkehr zur Startseite für Schreibübungen."],
    "sr_drill_library_focused_use_tab_to_move_through_fil": ["Biblioteca de ejercicios enfocada. Usa Tab para moverte por filtros, orden y tarjetas de ejercicios.","Bibliothèque d'exercices activée. Utilisez Tab pour parcourir les filtres, le tri et les fiches d'exercices.","Übungsbibliothek aktiviert. Nutze Tab, um durch Filter, Sortierung und Übungskarten zu navigieren."],
    "sr_drill_search_focused_type_to_filter_the_library": ["Búsqueda de ejercicios enfocada. Escribe para filtrar la biblioteca.","Recherche d'exercices activée. Tapez pour filtrer la bibliothèque.","Übungssuche aktiviert. Tippe, um die Bibliothek zu filtern."],
    "sr_enter_a_session_note_before_saving": ["Escribe una nota de sesión antes de guardar.","Saisissez une note de séance avant d'enregistrer.","Geben Sie eine Notiz zur Sitzung ein, bevor Sie speichern."],
    "sr_exit_canceled_the_drill_remains_paused": ["Salida cancelada. El ejercicio permanece en pausa.","Sortie annulée. L'exercice reste en pause.","Abbruch beendet. Die Übung bleibt pausiert."],
    "sr_exit_canceled_typing_resumed_confirmation_time_wa": ["Salida cancelada. Escritura reanudada; el tiempo de confirmación se excluyó de las PPM.","Sortie annulée. Frappe reprise ; le temps de confirmation a été exclu des MPM.","Abbruch beendet. Schreiben fortgesetzt; die Bestätigungszeit wurde nicht in die WPM-Rate eingerechnet."],
    "sr_first_benchmark_saved": ["Primer control de referencia guardado. Es el punto de partida para medir tu crecimiento.","Premier test de référence enregistré. Il sert de point de départ pour mesurer vos progrès.","Erster Benchmark-Check gespeichert. Er dient als Startpunkt zur Messung des Fortschritts."],
    "sr_generating_a_personalized_passage_you_can_cancel": ["Generando un texto personalizado. Puedes cancelar y conservar tus opciones.","Génération d'un texte personnalisé. Vous pouvez annuler tout en gardant vos choix.","Erstelle einen personalisierten Text. Sie können abbrechen und Ihre Auswahl beibehalten."],
    "sr_goal_rule_saved": ["Regla de meta guardada.","Règle d'objectif enregistrée.","Zielregel gespeichert."],
    "sr_iep_goal_and_notes_cleared": ["Meta y notas del IEP borradas.","Objectif PEI (IEP) et notes effacés.","IEP Ziel und Notizen gelöscht."],
    "sr_ignore_key_repeat_off": ["Ignorar repetición al mantener tecla desactivado.","Ignorer la répétition d'une touche maintenue désactivé.","Wiederholung bei gedrückter Taste deaktiviert."],
    "sr_ignore_key_repeat_on": ["Ignorar repetición al mantener tecla activado.","Ignorer la répétition d'une touche maintenue activé.","Wiederholung bei gedrückter Taste aktiviert."],
    "sr_import_failed_choose_a_typing_practice_profile_js": ["Error al importar. Elige un archivo JSON de perfil de Práctica de Mecanografía.","Échec de l'importation. Choisissez un fichier JSON de profil Pratique de frappe.","Import fehlgeschlagen. Wählen Sie eine JSON-Datei für das Schreibübungsprofil."],
    "sr_keyboard_fading_again": ["Las teclas que dominas volvieron a atenuarse.","Les touches bien maîtrisées s'estompent à nouveau.","Die Tasten, die du gut beherrschst, sind wieder ausgeblendet."],
    "sr_keyboard_shown_again": ["El teclado completo en pantalla volvió a mostrarse.","Tout le clavier virtuel est de nouveau affiché.","Die gesamte Bildschirmtastatur wird wieder angezeigt."],
    "sr_last_passage_selected_preparation_screen_opened": ["Último texto seleccionado. Pantalla de preparación abierta.","Dernier texte sélectionné. Écran de préparation ouvert.","Letzten Text ausgewählt. Vorbereitungsbildschirm geöffnet."],
    "sr_layout_suggest_dismissed": ["Se mantiene tu distribución de teclado actual. Puedes cambiarla en cualquier momento en Ajustes.","Disposition de clavier actuelle conservée. Vous pouvez la modifier à tout moment dans Paramètres.","Behalte dein aktuelles Tastaturlayout bei. Du kannst es jederzeit in den Einstellungen ändern."],
    "sr_one_hand_stage_set": ["Etapa cambiada. El texto de práctica se actualizó.","Étape modifiée. Le texte d'entraînement est mis à jour.","Stufe geändert. Der Übungstext wurde aktualisiert."],
    "sr_opening_accommodations": ["Abriendo adecuaciones.","Ouverture des aménagements.","Hilfsmittel (Accommodations) werden geöffnet."],
    "sr_opening_home_row_preparation": ["Abriendo preparación de la fila guía.","Ouverture de la préparation Rangée de repos.","Vorbereitung für die Grundposition (Home Row) wird geöffnet."],
    "sr_opening_placement": ["Abriendo la prueba de ubicación.","Ouverture du test de positionnement.","Einstufungstest wird gestartet."],
    "sr_passage_ready_the_preparation_screen_is_open": ["Texto listo. La pantalla de preparación está abierta.","Texte prêt. L'écran de préparation est ouvert.","Text bereit. Der Vorbereitungsbildschirm ist geöffnet."],
    "sr_placement_done": ["Prueba de ubicación terminada. Tu punto de inicio está listo.","Test de positionnement terminé. Votre point de départ est prêt.","Einstufungstest beendet. Dein Startpunkt ist bereit."],
    "sr_placement_left": ["Prueba de ubicación cerrada. No se guardó nada. Volviendo al inicio de Práctica de Mecanografía.","Test de positionnement fermé. Rien n'a été enregistré. Retour à l'accueil de Pratique de frappe.","Einstufungstest beendet. Nichts wurde gespeichert. Rückkehr zur Startseite des Tipptrainings."],
    "sr_placement_part_done": ["Parte {done} de {total} terminada. La parte {next} está lista cuando tú lo estés.","Partie {done} sur {total} terminée. La partie {next} est prête dès que vous l'êtes.","Teil {done} von {total} erledigt. Teil {next} ist bereit, wenn du es bist."],
    "sr_probe_band_saved": ["Nivel escolar de referencia guardado.","Tranche scolaire de référence enregistrée.","Benchmark-Klassenband gespeichert."],
    "sr_profile_import_failed_because_the_file_could_not": ["Error al importar el perfil porque no se pudo leer el archivo.","L'importation du profil a échoué car le fichier n'a pas pu être lu.","Der Profilimport schlug fehl, da die Datei nicht gelesen werden konnte."],
    "sr_quit_canceled_battle_remains_paused": ["Salida cancelada. La batalla permanece en pausa.","Sortie annulée. Le duel reste en pause.","Abbruch beendet. Duell bleibt pausiert."],
    "sr_quit_canceled_battle_resumed_confirmation_time_wa": ["Salida cancelada. Batalla reanudada; el tiempo de confirmación se excluyó del reloj de la partida.","Sortie annulée. Duel repris ; le temps de confirmation a été exclu du chronomètre.","Abbruch beendet. Duell fortgesetzt; die Bestätigungszeit wurde nicht in die Duell-Uhr eingerechnet."],
    "sr_read_aloud_failed_the_passage_remains_available_o": ["Error en lectura en voz alta. El texto sigue disponible en pantalla.","La lecture à haute voix a échoué. Le texte reste disponible à l'écran.","Vorlesen fehlgeschlagen. Der Text bleibt auf dem Bildschirm verfügbar."],
    "sr_reading_the_passage_aloud": ["Leyendo el texto en voz alta.","Lecture du texte à haute voix.","Lese den Text vor."],
    "sr_reading_time_complete_the_typing_area_is_ready": ["Tiempo de lectura completado. El área de escritura está lista.","Temps de lecture terminé. La zone de frappe est prête.","Lesezeit beendet. Der Schreibbereich ist bereit."],
    "sr_restore_failed_because_the_backup_is_empty_or_cor": ["Error al restaurar porque la copia de seguridad está vacía o dañada.","Échec de la restauration car la sauvegarde est vide ou corrompue.","Wiederherstellung fehlgeschlagen, da das Backup leer oder beschädigt ist."],
    "sr_restore_failed_because_the_backup_uses_an_unknown": ["Error al restaurar porque la copia de seguridad usa una distribución de teclado desconocida.","Échec de la restauration car la sauvegarde utilise une disposition de clavier inconnue.","Wiederherstellung fehlgeschlagen, da das Backup ein unbekanntes Tastaturlayout verwendet."],
    "sr_restore_failed_choose_a_typing_practice_backup_js": ["Error al restaurar. Elige un archivo JSON de copia de seguridad de Práctica de Mecanografía.","Échec de la restauration. Choisissez un fichier JSON de sauvegarde Pratique de frappe.","Wiederherstellung fehlgeschlagen. Wählen Sie eine JSON-Backup-Datei für Schreibübungen."],
    "sr_saved_passage_library_is_full_remove_a_passage_be": ["La biblioteca de textos guardados está llena. Elimina un texto antes de importar este paquete.","La bibliothèque de textes enregistrés est pleine. Supprimez un texte avant d'importer ce pack.","Bibliothek für gespeicherte Texte ist voll. Entfernen Sie einen Text, bevor Sie dieses Paket importieren."],
    "sr_saved_passage_removed": ["Texto guardado eliminado.","Texte enregistré supprimé.","Gespeicherten Text entfernt."],
    "sr_saved_passage_selected_preparation_screen_opened": ["Texto guardado seleccionado. Pantalla de preparación abierta.","Texte enregistré sélectionné. Écran de préparation ouvert.","Gespeicherten Text ausgewählt. Vorbereitungsbildschirm geöffnet."],
    "sr_saved_practice_draft_discarded_completed_sessions": ["Borrador de práctica guardado descartado. Las sesiones completadas no cambian.","Brouillon d'entraînement supprimé. Les séances terminées restent inchangées.","Entwurf der gespeicherten Übung verworfen. Abgeschlossene Sitzungen bleiben unverändert."],
    "sr_saved_practice_kept_new_drill_not_started": ["Práctica guardada conservada. No se inició un nuevo ejercicio.","Entraînement enregistré conservé. Le nouvel exercice n'a pas été lancé.","Gespeicherte Übung beibehalten. Keine neue Übung gestartet."],
    "sr_session_comparison_mode_off": ["Modo de comparación de sesiones desactivado.","Mode de comparaison de séances désactivé.","Sitzungsvergleichsmodus aus."],
    "sr_session_comparison_mode_on_select_two_sessions": ["Modo de comparación de sesiones activado. Selecciona dos sesiones.","Mode de comparaison de séances activé. Sélectionnez deux séances.","Sitzungsvergleichsmodus an. Wählen Sie zwei Sitzungen aus."],
    "sr_session_discarded_returning_to_typing_practice_ho": ["Sesión descartada. Volviendo al inicio de Práctica de Mecanografía.","Séance abandonnée. Retour à l'accueil de Pratique de frappe.","Sitzung verworfen. Rückkehr zur Startseite für Schreibübungen."],
    "sr_session_note_draft_cleared": ["Borrador de nota de sesión borrado.","Brouillon de note de séance effacé.","Entwurf der Sitzungsnotiz gelöscht."],
    "sr_session_note_edit_canceled": ["Edición de nota de sesión cancelada.","Modification de la note de séance annulée.","Bearbeitung der Sitzungsnotiz abgebrochen."],
    "sr_session_note_saved_it_will_appear_in_progress_rep": ["Nota de sesión guardada. Aparecerá en los informes de progreso y exportaciones.","Note de séance enregistrée. Elle apparaîtra dans les rapports de progrès et les exports.","Sitzungsnotiz gespeichert. Sie erscheint in den Fortschrittsberichten und Exporten."],
    "sr_slow_keys_off": ["Teclas lentas desactivadas.","Touches lentes désactivées.","Langsame Tasten deaktiviert."],
    "sr_slow_keys_set": ["Teclas lentas ajustadas a {ms} milisegundos.","Touches lentes réglées à {ms} millisecondes.","Langsame Tasten eingestellt auf {ms} Millisekunden."],
    "sr_sticky_shift_cleared": ["Shift desactivado.","Touche Maj annulée.","Umschalttaste zurückgesetzt."],
    "sr_sticky_shift_ready": ["Shift está listo para el siguiente carácter.","Maj est prête pour le caractère suivant.","Die Umschalttaste ist bereit für das nächste Zeichen."],
    "sr_teacher_unlocked": ["Desbloqueado hasta el nivel {n}, {name}. Registrado como desbloqueo docente.","Déverrouillé jusqu'au palier {n}, {name}. Consigné comme déverrouillage enseignant.","Freigeschaltet bis Stufe {n}, {name}. Erfasst als Lehrer-Freischaltung."],
    "sr_today_s_goal_cleared": ["Meta de hoy borrada.","Objectif du jour effacé.","Heutiges Ziel gelöscht."],
    "sr_typing_area_focused_the_on_screen_keyboard_is_rea": ["Área de escritura enfocada. El teclado en pantalla está listo.","Zone de frappe sélectionnée. Le clavier virtuel est prêt.","Schreibbereich fokussiert. Die Bildschirmtastatur ist bereit."],
    "sr_typing_paused_your_wpm_is_not_affected": ["Escritura en pausa. Tus PPM no se ven afectadas.","Frappe en pause. Vos MPM ne sont pas affectés.","Schreiben pausiert. Ihre WPM-Rate bleibt unbeeinflusst."],
    "sr_typing_practice_profile_exported": ["Perfil de Práctica de Mecanografía exportado.","Profil de Pratique de frappe exporté.","Profil für Schreibübungen exportiert."],
    "sr_typing_practice_profile_imported_settings_have_be": ["Perfil de Práctica de Mecanografía importado. Se actualizaron los ajustes.","Profil de Pratique de frappe importé. Les paramètres ont été mis à jour.","Profil für Schreibübungen importiert. Die Einstellungen wurden aktualisiert."],
    "sr_typing_resumed": ["Escritura reanudada.","Frappe reprise.","Schreiben fortgesetzt."],
    "sr_welcome_dismissed_the_full_drill_library_is_ready": ["Bienvenida cerrada. La biblioteca completa de ejercicios está lista.","Écran d'accueil fermé. La bibliothèque complète d'exercices est prête.","Willkommensnachricht ausgeblendet. Die vollständige Übungsbibliothek ist bereit."],
    "start_benchmark": ["📏 Iniciar un control de referencia","📏 Lancer un test de référence","📏 Benchmark-Überprüfung starten"],
    "start_placement": ["🧭 Prueba de ubicación (unos 2 minutos)","🧭 Test de positionnement (environ 2 minutes)","🧭 Einstufungsprüfung (etwa 2 Minuten)"],
    "start_the_drill": ["Iniciar el ejercicio","Démarrer l'exercice","Übung starten"],
    "start_today_s_drill_of_the_day": ["Iniciar el ejercicio del día de hoy","Lancer l'exercice du jour","Heutige Übung des Tages starten"],
    "steady_progression_maintain_accuracy_f": ["Progresión constante. Mantén el mínimo de precisión.","Progression régulière. Maintiens le plancher de précision.","Stetiger Fortschritt. Halte die Genauigkeitsuntergrenze."],
    "sticky_shift": ["Shift Fijo","Touche Maj rémanente","Klebende Umschalttaste"],
    "sticky_shift_desc": ["Presiona y suelta Shift, luego escribe la siguiente tecla. Ese carácter saldrá en mayúscula o como símbolo superior, sin necesidad de mantener dos teclas a la vez.","Appuyez sur Maj puis relâchez, ensuite tapez la touche suivante. Ce caractère sort en majuscule ou symbole supérieur, sans avoir à maintenir deux touches à la fois.","Drücke die Umschalttaste kurz und lass sie los, dann tippe den nächsten Buchstaben. Dieses Zeichen erscheint groß bzw. als Sonderzeichen, sodass du nicht zwei Tasten gleichzeitig halten musst."],
    "str": ["❦ ⚙","❦ ⚙","❦ ⚙"],
    "str_2": ["⚙ ❦","⚙ ❦","⚙ ❦"],
    "str_3": ["~ 🌊","~ 🌊","~ 🌊"],
    "str_4": ["🌊 ~","🌊 ~","🌊 ~"],
    "stretch": ["🌿 Desafío","🌿 Défi","🌿 Herausforderung"],
    "stuck_show_open_prompts": ["🤔 Atascado — mostrar preguntas abiertas","🤔 Bloqué — afficher les questions ouvertes","🤔 Festgefahren — offene Fragen anzeigen"],
    "student_name_optional": ["Nombre del estudiante (opcional)","Nom de l'élève (facultatif)","Name des Schülers (optional)"],
    "studio_badge": ["Habilidades Aplicadas · Estudio Adaptativo de Mecanografía","Compétences appliquées · Studio de frappe adaptatif","Angewandte Fähigkeiten · Studio für adaptives Tastaturschreiben"],
    "studio_telemetry": ["Resumen del estudio de mecanografía","Résumé du studio de frappe","Zusammenfassung Tastatur-Studio"],
    "study_2d": ["Fila guía 2D","Rangée de base en 2D","2D-Grundposition"],
    "study_3d": ["Teclado 3D","Clavier de touches en 3D","3D-Tastenkappen-Deck"],
    "study_compare": ["Comparar","Comparer","Vergleichen"],
    "study_leg_anchor": ["Teclas de anclaje (relieve)","Touches repères (ergot)","Anker-Tasten (Erhöhung)"],
    "study_leg_left": ["Mano izquierda","Main gauche","Linke Hand"],
    "study_leg_right": ["Mano derecha","Main droite","Rechte Hand"],
    "study_views": ["Vistas de la fila guía","Vues de la rangée de base","Ansichten der Grundposition"],
    "support_art": ["Crear arte con tu texto","Créer une image à partir du texte","Bild aus Übungstext erstellen"],
    "support_art_help": ["Usa tu texto como instrucción para generar una imagen con IA. Omite los datos privados.","Utilise ton texte pour créer une image avec l’IA. Évite les renseignements personnels.","Nutzt deinen Text als Auftrag für ein KI-Bild. Lass private Angaben weg."],
    "support_assess": ["Ocultar los resultados mientras escribo","Masquer les résultats pendant la frappe","Werte beim Tippen ausblenden"],
    "support_assess_help": ["Muestra la velocidad, la precisión y el tiempo al terminar.","Affiche la vitesse, la précision et le temps à la fin.","Zeigt Tempo, Genauigkeit und Zeit erst am Ende."],
    "support_companion": ["Compañero de práctica","Compagnon de frappe","Übungsbegleiter"],
    "support_companion_help": ["Muestra un personaje que reacciona mientras escribes.","Affiche un petit personnage qui réagit à ta frappe.","Zeigt eine kleine Figur, die auf dein Tippen reagiert."],
    "support_contrast": ["Alto contraste","Contraste élevé","Hoher Kontrast"],
    "support_contrast_help": ["Usa negro, amarillo y blanco para aumentar el contraste.","Utilise le noir, le jaune et le blanc pour renforcer le contraste.","Verwendet Schwarz, Gelb und Weiß für mehr Kontrast."],
    "support_copy": ["Copiar texto","Recopier un texte","Text abschreiben"],
    "support_copy_help": ["Muestra el texto sobre un cuadro aparte para escribir.","Affiche le passage au-dessus d’une zone de saisie séparée.","Zeigt den Text über einem eigenen Eingabefeld."],
    "support_focus": ["Resaltar la siguiente tecla","Mettre la prochaine touche en évidence","Nächste Taste hervorheben"],
    "support_focus_help": ["Atenúa las demás teclas para que encuentres la siguiente.","Atténue les autres touches pour t’aider à trouver la suivante.","Dimmt die anderen Tasten, damit du die nächste leichter findest."],
    "support_font": ["Letra para leer","Police de lecture","Leseschrift"],
    "support_font_choice": ["Elige una letra","Choisis une police","Schriftart auswählen"],
    "support_font_help": ["Elige un tipo de letra y añade espacio entre letras.","Choisis une police et ajoute de l’espace entre les lettres.","Wähle eine Schriftart und vergrößere die Buchstabenabstände."],
    "support_hands": ["Guía de dedos","Guide des doigts","Fingerhilfe"],
    "support_hands_help": ["Una mano debajo del teclado señala qué dedo usar.","Une main sous le clavier indique le doigt à utiliser.","Zeigt unter der Tastatur den passenden Finger."],
    "support_listen": ["Escuchar y escribir","Écouter et écrire","Hören und tippen"],
    "support_listen_help": ["Escucha cada palabra sin ver las letras que siguen. F1 muestra las letras. F3 repite la palabra.","Écoute chaque mot sans voir les lettres à venir. F1 montre les lettres. F3 répète le mot.","Höre jedes Wort mit verdeckten Buchstaben. F1 zeigt die Buchstaben. F3 wiederholt das Wort."],
    "support_motion": ["Reducir movimiento","Réduire les animations","Bewegung reduzieren"],
    "support_motion_help": ["Detiene las animaciones decorativas y el desplazamiento suave en el laboratorio de mecanografía.","Arrête les animations décoratives et le défilement fluide dans le labo de frappe.","Deaktiviert dekorative Animationen und sanftes Scrollen im Tipplabor."],
    "support_off": ["Se desactivó {name}.","Option désactivée, {name}.","{name} deaktiviert."],
    "support_on": ["Se activó {name}.","Option activée, {name}.","{name} aktiviert."],
    "support_pace_set": ["Meta de {rate} palabras por minuto","Objectif de {rate} mots par minute","Ziel von {rate} Wörtern pro Minute"],
    "support_pacer": ["Guía de ritmo","Repère de rythme","Tempohilfe"],
    "support_pacer_help": ["Una marca de puntos avanza al ritmo que elijas. Primero fija una meta de velocidad.","Un repère en pointillé avance au rythme visé. Choisis d’abord une vitesse.","Eine gepunktete Markierung bewegt sich im Zieltempo. Lege zuerst ein Ziel fest."],
    "support_preview": ["Ver las próximas letras","Aperçu des lettres suivantes","Nächste Buchstaben zeigen"],
    "support_preview_help": ["Resalta hasta tres letras. La pista se atenúa al mejorar tu precisión.","Met en évidence jusqu’à trois lettres. L’aide s’estompe quand ta précision augmente.","Hebt bis zu drei Buchstaben hervor. Die Hilfe verblasst, wenn du genauer tippst."],
    "support_read": ["Escuchar la siguiente palabra","Entendre le mot suivant","Nächstes Wort hören"],
    "support_read_help": ["Escucha cada palabra al llegar a ella. Pulsa F3 para repetirla.","Écoute chaque mot quand tu y arrives. Appuie sur F3 pour le répéter.","Höre jedes Wort, sobald du es erreichst. F3 wiederholt es."],
    "support_say": ["Escuchar palabras terminadas","Entendre les mots terminés","Fertige Wörter hören"],
    "support_say_help": ["Pulsa la barra espaciadora para oír la palabra que acabas de escribir.","Appuie sur la barre d’espace pour écouter le mot que tu viens de taper.","Drücke die Leertaste, um das gerade getippte Wort zu hören."],
    "support_screen": ["Pistas del lector de pantalla","Indications du lecteur d’écran","Hinweise für den Screenreader"],
    "support_screen_help": ["Anuncia la próxima tecla, qué dedo usar y cuándo termina una palabra.","Annonce la prochaine touche, le doigt à utiliser et la fin des mots.","Sagt die nächste Taste, den passenden Finger und das Wortende an."],
    "support_story": ["Ilustrar un texto","Illustrer un passage","Text illustrieren"],
    "support_story_help": ["Al terminar un texto personalizado puedes crear una imagen con IA.","Propose de créer une image avec l’IA à la fin d’un passage personnalisé.","Bietet nach einem eigenen Übungstext ein KI-Bild an."],
    "support_switch": ["Barrido con pulsador","Balayage par contacteur","Scannen mit Taster"],
    "support_switch_help": ["Pulsa Espacio o Intro para elegir una fila y después una tecla. Avanza con la flecha derecha.","Appuie sur Espace ou Entrée pour choisir une rangée, puis une touche. Avance avec la flèche droite.","Wähle mit Leertaste oder Eingabetaste eine Reihe und dann eine Taste. Mit Pfeil rechts gehst du weiter."],
    "swap_the_highlight_color_used_for_the_": ["Cambia el color de resaltado usado para el carácter actual, los botones y los hitos. Para estudiantes que encuentran el azul demasiado frío o que quieren tonos más cálidos para concentrarse. El modo de alto contraste anula esto.","Change la couleur de surbrillance utilisée pour le caractère actuel, les boutons et les jalons. Pour les élèves qui trouvent le bleu trop froid ou qui veulent des tons plus chauds pour se concentrer. Le mode contraste élevé remplace ceci.","Ändert die Hervorhebungsfarbe für das aktuelle Zeichen, die Schaltflächen und die Meilensteine. Für Schüler, die Blau zu kalt finden oder wärmere Töne zur Konzentration möchten. Der Modus mit hohem Kontrast überschreibt dies."],
    "swap_the_whole_look_of_the_tool_high_c": ["Cambia todo el aspecto de la herramienta. El modo de alto contraste anula los temas. Kawaii es un tema claro; los demás son variantes oscuras.","Change toute l'apparence de l'outil. Le mode contraste élevé remplace les thèmes. Kawaii est un thème clair ; les autres sont des variantes sombres.","Ändert das gesamte Aussehen des Tools. Der Modus mit hohem Kontrast überschreibt die Themen. Kawaii ist ein helles Thema; die anderen sind dunkle Varianten."],
    "switch_off": ["No","Non","Aus"],
    "switch_on": ["Sí","Oui","Ein"],
    "tap_a_card_or_press_1_2_3_to_send_pres": ["Toca una tarjeta O presiona 1 / 2 / 3 para enviar. Presiona Esc para saltar y no enviar. Tu pila se congela mientras eliges.","Touche une carte OU appuie sur 1 / 2 / 3 pour envoyer. Appuie sur Échap pour passer sans envoyer. Ta pile est gelée pendant que tu choisis.","Tippe eine Karte ODER drücke 1 / 2 / 3 zum Senden. Drücke Esc, um zu überspringen und nicht zu senden. Dein Stapel ist eingefroren, während du wählst."],
    "teacher_unlock_button": ["Desbloquear","Déverrouiller","Freischalten"],
    "teacher_unlock_help": ["Abre todas las lecciones y niveles hasta el que elijas. Nunca bloquea nada y los informes lo muestran como un desbloqueo docente.","Ouvre chaque leçon et palier jusqu'à celui de votre choix. Ne verrouille jamais rien, et les rapports l'indiquent comme déverrouillage enseignant.","Öffnet jede Lektion und Stufe bis zu der, die Sie wählen. Es sperrt nichts, und Berichte zeigen es als Lehrer-Freischaltung an."],
    "teacher_unlock_label": ["Docente: desbloquear hasta","Enseignant : déverrouiller jusqu'à","Lehrer: freischalten bis"],
    "teacher_unlock_last": ["Último desbloqueo docente: {date}, hasta el nivel {n}.","Dernier déverrouillage enseignant : {date}, jusqu'au palier {n}.","Letzte Lehrer-Freischaltung: {date}, bis Stufe {n}."],
    "teal": ["Verde azulado","Sarcelle","Blaugrün"],
    "these_celebrate_trying_accommodations_": ["Estas celebran probar adaptaciones — no ocultarlas. Usar lo que ayuda es fortaleza, no debilidad.","Ils célèbrent le fait d'essayer des aménagements — pas de les cacher. Utiliser ce qui aide est une force, pas une faiblesse.","Diese feiern das Ausprobieren von Anpassungen — nicht das Verbergen. Zu nutzen, was hilft, ist Stärke, nicht Schwäche."],
    "this_is_your_space_why_are_you_practic": ["Este es tu espacio. ¿Por qué practicas? ¿Cuál es tu objetivo para hoy? Separado de la meta de IEP del profesional.","C'est ton espace. Pourquoi t'entraînes-tu ? Quel est ton but pour aujourd'hui ? Séparé de l'objectif IEP du clinicien.","Das ist dein Bereich. Warum übst du? Was ist dein Ziel für heute? Getrennt vom IEP-Ziel der Fachkraft."],
    "this_month": ["Este mes","Ce mois-ci","Diesen Monat"],
    "this_week": ["📅 Esta semana","📅 Cette semaine","📅 Diese Woche"],
    "this_week_2": ["Esta semana","Cette semaine","Diese Woche"],
    "tier_word": ["Nivel","Palier","Stufe"],
    "today": ["Hoy","Aujourd'hui","Heute"],
    "today_s_goal_is_yours_not_counted_agai": ["La meta de hoy es tuya — no cuenta en tu contra si no la logras. Se reinicia automáticamente mañana.","L'objectif du jour est le tien — il n'est pas retenu contre toi si tu le manques. Réinitialisé automatiquement demain.","Das heutige Ziel gehört dir — es wird dir nicht angerechnet, wenn du es verfehlst. Wird morgen automatisch zurückgesetzt."],
    "today_s_goal_resets_tomorrow": ["Meta de hoy (se reinicia mañana)","Objectif du jour (réinitialisé demain)","Heutiges Ziel (wird morgen zurückgesetzt)"],
    "today_s_practice_summary": ["Resumen de práctica de hoy","Résumé de l'entraînement du jour","Übungszusammenfassung von heute"],
    "too_easy_2": ["🌱 Muy fácil","🌱 Trop facile","🌱 Zu leicht"],
    "top_error_keys_by_drill_all_time": ["Teclas con más errores por ejercicio · histórico","Touches les plus erronées par exercice · depuis toujours","Häufigste Fehlertasten pro Übung · gesamt"],
    "top_miss_this_session": ["Error más frecuente de esta sesión: ","Erreur la plus fréquente de cette séance : ","Häufigster Fehler dieser Sitzung: "],
    "topic_optional": ["Tema (opcional)","Sujet (facultatif)","Thema (optional)"],
    "try_again": ["↻ Intentar de nuevo","↻ Réessayer","↻ Erneut versuchen"],
    "try_this_drill": ["Prueba este ejercicio →","Essaie cet exercice →","Probiere diese Übung →"],
    "turbo_relay": ["⚡ Relevo turbo","⚡ Relais turbo","⚡ Turbostaffel"],
    "types_the_next_character": ["Escribe el siguiente carácter","Tape le caractère suivant","Tippt das nächste Zeichen"],
    "typing_practice_2": ["⌨ PRÁCTICA_DE_MECANOGRAFÍA","⌨ ENTRAÎNEMENT_À_LA_FRAPPE","⌨ TIPPÜBUNG"],
    "typing_practice_3": ["⌨  Práctica de mecanografía","⌨  Entraînement à la frappe","⌨  Tippübung"],
    "typing_practice_4": ["⌨️  Práctica de mecanografía","⌨️  Entraînement à la frappe","⌨️  Tippübung"],
    "typing_practice_5": ["⌨  Práctica de mecanografía","⌨  Entraînement à la frappe","⌨  Tippübung"],
    "typing_practice_6": ["Práctica de mecanografía","Pratique de dactylographie","Tippübung"],
    "typing_practice_menu": ["Menú de Práctica de mecanografía","Menu Entraînement à la frappe","Menü Tippübung"],
    "undo_last_character": ["Deshacer el último carácter","Annuler le dernier caractère","Letztes Zeichen rückgängig machen"],
    "undo_this_session_entirely": ["Deshacer esta sesión por completo","Annuler entièrement cette séance","Diese Sitzung vollständig rückgängig machen"],
    "unique_calendar_days_with_at_least_one": ["Días únicos del calendario con al menos una sesión en los últimos 30 días. Sin culpa por los días de descanso.","Jours de calendrier uniques avec au moins une séance sur les 30 derniers jours. Aucune culpabilité pour les jours de repos.","Einzelne Kalendertage mit mindestens einer Sitzung in den letzten 30 Tagen. Keine Schuldgefühle für freie Tage."],
    "use_initials_or_a_pseudonym_alloflow_i": ["Usa iniciales o un seudónimo — AlloFlow está diseñado para ser seguro con FERPA.","Utilise des initiales ou un pseudonyme — AlloFlow est conçu pour rester conforme à FERPA.","Verwende Initialen oder ein Pseudonym — AlloFlow ist so konzipiert, dass es FERPA-sicher bleibt."],
    "use_last_passage": ["Usar última lectura","Utiliser le dernier texte","Letzten Text verwenden"],
    "use_left_and_right_arrow_home_or_end_to_move": ["Usa Flecha Izquierda y Derecha, Inicio o Fin para moverte entre los filtros.","Utilisez Flèche gauche et Flèche droite, Début ou Fin pour naviguer entre les filtres.","Verwenden Sie die Pfeiltasten (Links/Rechts), Pos1 oder Ende, um zwischen den Filtern zu wechseln."],
    "violet": ["Violeta","Violet","Violett"],
    "visual_theme": ["Tema visual","Thème visuel","Visuelles Thema"],
    "visual_theme_quick_switcher": ["Selector rápido de tema visual","Sélecteur rapide de thème visuel","Schnellwechsler für visuelles Thema"],
    "voice_continue": ["Sigue las letras para continuar.","Suis les lettres pour continuer à taper.","Tippe die angezeigten Buchstaben."],
    "voice_enable": ["Activar la voz","Activer la voix","Stimme einschalten"],
    "voice_failed": ["Puedes escribir sin sonido.","Tu peux taper sans le son.","Du kannst ohne Ton tippen."],
    "voice_hide": ["Ocultar letras","Masquer les lettres","Buchstaben ausblenden"],
    "voice_keep": ["Sin voz, las letras se ven en la pantalla.","Sans la voix, les lettres restent visibles.","Ohne Stimme bleiben die Buchstaben sichtbar."],
    "voice_letters": ["Puedes ver cómo se escribe.","Tu peux voir les lettres.","Die Buchstaben sind sichtbar."],
    "voice_missing": ["La voz no está disponible en este dispositivo.","La voix est indisponible sur cet appareil.","Auf diesem Gerät ist keine Stimme verfügbar."],
    "voice_muted": ["El sonido está desactivado.","Le son est coupé.","Der Ton ist aus."],
    "voice_off": ["La voz está desactivada.","La voix est désactivée.","Die Stimme ist aus."],
    "voice_prompt": ["Escucha y escribe la palabra.","Écoute le mot, puis tape-le.","Hör zu und tippe das Wort."],
    "voice_quiet": ["El modo de lector de pantalla ha silenciado la voz.","Le mode lecteur d’écran a coupé la voix.","Der Screenreader-Modus hat die Stimme ausgeschaltet."],
    "voice_repeat": ["Escuchar la palabra","Écouter le mot","Wort anhören"],
    "voice_retry": ["Volver a probar la voz","Réessayer la lecture","Stimme erneut testen"],
    "voice_show": ["Mostrar letras","Voir les lettres","Buchstaben zeigen"],
    "vs_bot": ["🤖 vs Bot","🤖 contre Bot","🤖 vs Bot"],
    "vs_bot_record": ["🤖 Récord vs Bot","🤖 Record vs Bot","🤖 Rekord vs Bot"],
    "vs_prior_7_days": ["vs 7 días anteriores","vs 7 jours précédents","vs vorherige 7 Tage"],
    "warmup_mode_session_will_not_be_saved": ["Modo calentamiento — la sesión no se guardará","Mode échauffement — la séance ne sera pas enregistrée","Aufwärmmodus — die Sitzung wird nicht gespeichert"],
    "warmup_not_saving": ["🤸 calentamiento · sin guardar","🤸 échauffement · non enregistré","🤸 Aufwärmen · nicht gespeichert"],
    "week_vs_prior_week": ["Semana vs semana anterior","Semaine vs semaine précédente","Woche vs Vorwoche"],
    "welcome_placement": ["¿Ya sabes escribir a máquina? Haz una prueba de ubicación de 2 minutos","Vous savez déjà taper ? Faites un test de positionnement de 2 minutes","Kannst du schon tippen? Mache einen 2-minütigen Einstufungstest"],
    "while_drilling": ["Mientras ejercitas","Pendant l'exercice","Während der Übung"],
    "why_i_m_practicing_shown_on_menu": ["Por qué practico (se muestra en el menú)","Pourquoi je m'entraîne (affiché dans le menu)","Warum ich übe (im Menü angezeigt)"],
    "why_this_practice": ["¿Por qué esta práctica?","Pourquoi cet exercice ?","Warum diese Übung?"],
    "with": ["Con","Avec","Mit"],
    "without": ["Sin","Sans","Ohne"],
    "word_auto": ["Automático","Automatique","Automatisch"],
    "word_changed": ["Se eligió {choice} para la lección.","Langue de la leçon choisie, {choice}.","Sprache der Lektion auf {choice} eingestellt."],
    "word_language": ["Palabras de la lección","Mots de la leçon","Wörter der Lektion"],
    "word_language_help": ["La opción automática usa francés para AZERTY, alemán para QWERTZ e inglés para los demás. Puedes elegir otro idioma.","En mode automatique, les mots sont en français sur AZERTY, en allemand sur QWERTZ et en anglais sur les autres claviers. Tu peux changer de langue.","Automatisch wählt Französisch für AZERTY, Deutsch für QWERTZ und sonst Englisch. Du kannst eine andere Sprache wählen."],
    "working_toward": ["🎯 Trabajando hacia: ","🎯 Objectif visé : ","🎯 Arbeitet auf: "],
    "working_toward_2": ["🎯 Trabajando hacia: ","🎯 Objectif visé : ","🎯 Arbeitet auf: "],
    "wpm_accuracy_tradeoff_discovery": ["⚡ Descubrimiento del equilibrio WPM-precisión","⚡ Découverte du compromis WPM-précision","⚡ Entdeckung des WPM-Genauigkeits-Kompromisses"],
    "wpm_target": ["Objetivo de WPM →","Objectif WPM →","WPM-Ziel →"],
    "your_goals_student": ["Tus metas (estudiante)","Tes objectifs (élève)","Deine Ziele (Schüler)"],
    // END shared Typing Lab labels
  };

  function learnerText(label, fallback, lang) {
    var column = ['es', 'fr', 'de'].indexOf(lang);
    return column >= 0 && Object.prototype.hasOwnProperty.call(learnerLabels, label)
      ? learnerLabels[label][column] : fallback;
  }

  function translateTypingChrome(key, fallback, lang) {
    var code = String(lang || '').trim().toLowerCase().split('-')[0];
    var dict = Object.prototype.hasOwnProperty.call(TYPING_CHROME_DICTIONARIES, code)
      ? TYPING_CHROME_DICTIONARIES[code]
      : null;
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    // The standalone dictionaries are local. A lookup must never pull the full
    // Typing Lab dictionary into the platform's startup language bundle.
    var parts = String(key).split('.');
    if (parts.length === 3 && parts[0] === 'stem' && parts[1] === 'typingpractice') {
      return learnerText(parts[2], fallback !== undefined ? fallback : key, code);
    }
    return fallback !== undefined ? fallback : key;
  }

  // Hard-lock AI policy OFF in standalone mode so no AI surface ever renders.
  window.ALLOFLOW_MANAGED_AI_POLICY = {
    aiDisabled: true,
    studentAiDisabled: true,
    allowAi: false,
    disabled: true,
    locked: true
  };
  window.__alloStudentAiDisabled = true;

  function safeJsonParse(raw, fallback) {
    try {
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return fallback;
    }
  }

  function cleanStudentCode(raw) {
    return String(raw || '').trim().replace(/[^\w\- .']/g, '').slice(0, 48);
  }

  function storageKeyForStudent(studentCode) {
    var code = cleanStudentCode(studentCode);
    return code ? (STORAGE_PREFIX + '::' + code.toLowerCase()) : STORAGE_PREFIX;
  }

  // Only update the learner record this tab actually read. Keep practice usable
  // in memory if storage fails, a save is damaged or another tab has newer work.
  var activeSave = null;
  function isPracticeState(value) {
    var engine = window.AlloTypingPracticeHubSync;
    if (!engine || typeof engine.validateTypingState !== 'function') return false;
    try {
      engine.validateTypingState(value);
      return true;
    } catch (_) { return false; }
  }

  function readPracticeRecord(studentCode) {
    var key = storageKeyForStudent(studentCode);
    try {
      var raw = window.localStorage.getItem(key);
      var data = raw === null ? {} : safeJsonParse(raw, null);
      return { key: key, raw: raw, readable: isPracticeState(data), state: data };
    } catch (_) {
      return { key: key, readable: false };
    }
  }

  function resumeAtMenu(state) {
    // A saved target is a resumable draft. Never reopen an active timer or score on load.
    if (state.view === 'drill' || state.view === 'summary' || state.view === 'drill-intro') {
      state.view = 'menu';
      state.currentDrill = null;
    }
    return state;
  }

  function loadStoredState(studentCode) {
    activeSave = readPracticeRecord(studentCode);
    var state = activeSave.readable ? activeSave.state : {};
    delete activeSave.state;
    return resumeAtMenu(state);
  }

  function saveStoredState(studentCode, nextState) {
    var key = storageKeyForStudent(studentCode);
    if (!activeSave || activeSave.key !== key || !activeSave.readable) return false;
    try {
      if (window.localStorage.getItem(key) !== activeSave.raw) {
        activeSave.conflict = true;
        return false;
      }
      activeSave.conflict = false;
      var data = JSON.stringify(nextState || {});
      if (activeSave.raw !== data) window.localStorage.setItem(key, data);
      activeSave.raw = data;
      return true;
    } catch (_) { return false; }
  }

  function parseLiteTurnInParam(rawInput) {
    var raw = String(rawInput || '').trim();
    if (!raw) return '';
    var frag = raw.indexOf('#') >= 0 ? raw.slice(raw.indexOf('#') + 1) : raw;
    try {
      var keys = new URLSearchParams(frag).getAll('lite-turnin');
      if (keys.length !== 1) return '';
      var encoded = String(keys[0] || '').trim();
      if (!encoded || encoded.length > 2048 || !/^[A-Za-z0-9_-]+$/.test(encoded)) return '';
      return encoded;
    } catch (_) {
      return '';
    }
  }

  // Lazy-load packets_mailbox_lite_turnin.js ONLY when #lite-turnin= is present in the launch hash.
  var mailboxLitePromise = null;
  function ensureMailboxLite(onReady) {
    if (window.AlloPacketMailboxLiteTurnIn && typeof window.AlloPacketMailboxLiteTurnIn.parseStudentTurnInHash === 'function') {
      if (typeof onReady === 'function') onReady(window.AlloPacketMailboxLiteTurnIn);
      return Promise.resolve(window.AlloPacketMailboxLiteTurnIn);
    }
    if (!mailboxLitePromise) {
      mailboxLitePromise = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'packets_mailbox_lite_turnin.js';
        script.onload = function () { resolve(window.AlloPacketMailboxLiteTurnIn || null); };
        script.onerror = function () { mailboxLitePromise = null; reject(new Error('Mailbox Lite module unavailable')); };
        (document.head || document.body || document.documentElement).appendChild(script);
      });
    }
    if (typeof onReady === 'function') {
      mailboxLitePromise.then(function (api) { onReady(api); }).catch(function () { onReady(null); });
    }
    return mailboxLitePromise;
  }

  function assignmentText(text) {
    return String(text || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 500).replace(/[\uD800-\uDBFF]$/, '');
  }

  // The district console shares a comma-separated key set. Use the lesson word
  // bank for the second half, after a short sequence containing every key.
  function practiceKeys(raw) {
    var keys = [];
    Array.from(String(raw || '').slice(0, 64).toLowerCase()).forEach(function (ch) {
      if (keys.length < 4 && /^[a-z0-9\u00df-\u00f6\u00f8-\u00ff]$/.test(ch) && keys.indexOf(ch) === -1) keys.push(ch);
    });
    return keys;
  }

  function practiceForKeys(keys, layout, lang) {
    var lead = keys.concat(keys.slice().reverse(), keys).join(' ');
    var engine = window.AlloTypingPracticeHubSync;
    if (!engine || typeof engine.generateLessonText !== 'function') return lead + ' ' + lead;
    var allowed = keys.slice();
    if (keys.some(function (key) { return !/[0-9]/.test(key); })) allowed = allowed.concat('abcdefghijklmnopqrstuvwxyz'.split(''));
    var sample = engine.generateLessonText({ allowedKeys: allowed, focusKeys: keys, seed: 3,
      length: 'short', layoutId: layout || 'qwerty-us', lang: lang || 'auto', punctuation: false });
    return assignmentText(lead + ' ' + (sample || lead));
  }

  function parseLaunchHash(hashString) {
    var out = {
      student: '',
      zen: false,
      preset: '',
      layout: '',
      band: '',
      untimed: false,
      ruler: false,
      dictation: false,
      probeStyle: '',
      font: '',
      tts: false,
      customText: '',
      customLabel: '',
      hub: '',
      syncToken: '',
      classId: '',
      schoolId: '',
      hubMode: '',
      hadSensitiveParams: false
    };
    if (!hashString) return out;
    var raw = String(hashString).replace(/^#/, '');
    if (!raw) return out;
    var params = new URLSearchParams(raw);
    out.student = cleanStudentCode(params.get('student') || params.get('code') || '');
    out.zen = params.get('zen') === '1' || params.get('focus') === '1';
    var preset = String(params.get('preset') || '').trim().toLowerCase();
    if (PRESET_MAP[preset]) out.preset = preset;
    var layout = String(params.get('layout') || '').trim().toLowerCase();
    if (VALID_LAYOUTS[layout]) out.layout = layout;
    var band = String(params.get('band') || '').trim();
    if (VALID_BANDS[band]) out.band = band;
    out.untimed = params.get('untimed') === '1';
    out.ruler = params.get('ruler') === '1';
    out.dictation = params.get('dictation') === '1';
    out.readAhead = params.get('readAhead') === '1';
    out.copyTyping = params.get('copyTyping') === '1';
    out.switchScan = params.get('switchScan') === '1';
    var weeklyMinRaw = Number(params.get('weeklyMin'));
    if (isFinite(weeklyMinRaw) && weeklyMinRaw >= 5 && weeklyMinRaw <= 180) out.weeklyMin = Math.round(weeklyMinRaw);
    var wpmGoalRaw = Number(params.get('wpmGoal'));
    if (isFinite(wpmGoalRaw) && wpmGoalRaw >= 5 && wpmGoalRaw <= 120) out.wpmGoal = Math.round(wpmGoalRaw);
    var accGoalRaw = Number(params.get('accGoal'));
    if (isFinite(accGoalRaw) && accGoalRaw >= 50 && accGoalRaw <= 100) out.accGoal = Math.round(accGoalRaw);
    var autoStart = String(params.get('autoStart') || '').trim().toLowerCase();
    if (/^(next-lesson|benchmark|timed-1|timed-3|timed-5|picture-words|numpad|state-test|es-accents|custom)$/.test(autoStart)) {
      out.autoStart = autoStart;
    }
    var errMode = String(params.get('errorMode') || '').trim().toLowerCase();
    if (errMode === 'stop' || errMode === 'flow') out.errorMode = errMode;
    out.ghost = params.get('ghost') === '1';
    out.hideSpeed = params.get('hideSpeed') === '1';
    out.demo = params.get('demo') === '1';
    var pStyle = String(params.get('probeStyle') || '').trim().toLowerCase();
    if (pStyle === 'prose' || pStyle === 'word-list') out.probeStyle = pStyle;
    var fontPick = String(params.get('font') || '').trim().toLowerCase();
    if (fontPick === 'lexend' || fontPick === 'atkinson' || fontPick === 'opendyslexic') out.font = fontPick;
    var drillLang = String(params.get('drillLang') || '').trim().toLowerCase();
    if (drillLang === 'auto' || drillLang === 'en' || drillLang === 'es' || drillLang === 'fr' || drillLang === 'de') out.drillLang = drillLang;
    var uiLang = String(params.get('lang') || '').trim().toLowerCase();
    if (uiLang === 'es' || uiLang === 'fr' || uiLang === 'de' || uiLang === 'en') out.lang = uiLang;
    out.tts = params.get('tts') === 'device' || params.get('tts') === '1' ||
      (!params.has('tts') && (out.dictation || out.readAhead));
    var customText = assignmentText(params.get('custom') || params.get('text'));
    if (customText.length >= 5) {
      out.customText = customText.slice(0, 500);
      out.customLabel = String(params.get('customLabel') || 'Teacher list').trim().slice(0, 60);
    }
    if (!out.customText && !out.autoStart && params.get('focusKeys')) {
      var keys = practiceKeys(params.get('focusKeys'));
      if (keys.length) {
        out.customText = practiceForKeys(keys, out.layout, out.drillLang);
        out.customLabel = 'Practice ' + keys.join(' · ').toUpperCase();
      }
    }
    out.hub = String(params.get('hub') || '').trim();
    out.syncToken = String(params.get('syncToken') || params.get('token') || '').trim();
    out.classId = String(params.get('classId') || '').trim();
    out.schoolId = String(params.get('schoolId') || '').trim();
    out.hubMode = String(params.get('hubMode') || params.get('syncMode') || '').trim();
    out.liteTurnIn = parseLiteTurnInParam(hashString);
    out.hadSensitiveParams = Boolean(out.hub || out.syncToken || out.liteTurnIn);
    return out;
  }

  function applyLaunchOverrides(baseState, launch) {
    var next = Object.assign({}, baseState || {});
    var acc = Object.assign({}, (next.accommodations && typeof next.accommodations === 'object') ? next.accommodations : {});
    if (launch.student) next.studentName = launch.student;
    if (launch.preset && PRESET_MAP[launch.preset]) {
      acc = Object.assign({}, acc, PRESET_MAP[launch.preset]);
    }
    if (launch.untimed) {
      acc.paceTargetWpm = null;
    }
    if (launch.ruler) {
      acc.readingRuler = true;
    }
    if (launch.dictation) {
      acc.dictationMode = true;
    }
    if (launch.readAhead) {
      acc.readAheadSpeech = true;
    }
    if (launch.copyTyping) {
      acc.copyTypingMode = true;
    }
    if (launch.switchScan) {
      acc.switchScanning = true;
    }
    if (launch.errorMode === 'flow') {
      acc.errorTolerant = true;
    } else if (launch.errorMode === 'stop') {
      acc.errorTolerant = false;
    }
    if (launch.hideSpeed) acc.hideLiveSpeed = true;
    if (launch.ghost) {
      acc.ghostPacer = true;
      if (!acc.paceTargetWpm && !launch.wpmGoal) acc.paceTargetWpm = 20;
    }
    if (launch.weeklyMin) {
      next.weeklyGoalMinutes = launch.weeklyMin;
      next.weeklyGoalMinutesExplicit = true;
    }
    if (launch.wpmGoal || launch.accGoal) {
      var prevGoal = (next.iepGoal && typeof next.iepGoal === 'object') ? next.iepGoal : {};
      next.iepGoal = Object.assign({}, prevGoal, {
        targetWpm: launch.wpmGoal || prevGoal.targetWpm || 20,
        targetAccuracy: launch.accGoal || prevGoal.targetAccuracy || 90,
        notes: prevGoal.notes || 'Pinned via teacher launch link'
      });
    }
    if (launch.font) {
      acc.dyslexiaFont = true;
      acc.readableFont = launch.font;
    }
    if (Object.keys(acc).length > 0) next.accommodations = acc;
    if (launch.layout) next.keyboardLayout = launch.layout;
    if (launch.drillLang) next.drillLanguage = launch.drillLang;
    if (launch.band) next.probeBand = launch.band;
    if (launch.probeStyle) next.probeStyle = launch.probeStyle;
    // Assigned text belongs to the open link. The renderer can retry it and
    // checkpoint unfinished work without inserting or renaming a library item.
    if (launch.autoStart || launch.customText) {
      next.pendingAutoStart = launch.autoStart || 'custom';
      next.onboardingSeen = true;
    } else if (next.pendingAutoStart) {
      next.pendingAutoStart = null;
    }
    return next;
  }

  function buildDemoTypingState() {
    var now = Date.now();
    var day = 86400000;
    var iso = function (daysAgo) { return new Date(now - daysAgo * day).toISOString(); };
    var makeKey = function (att, err, ms) {
      var errRate = Math.round((err / Math.max(1, att)) * 1000) / 1000;
      return {
        attempts: att,
        errors: err,
        ewmaErrRate: errRate,
        ewmaMs: ms,
        latencyCount: att,
        latencySum: att * ms,
        lastSeen: now - day,
        box: errRate <= 0.05 ? 3 : (errRate <= 0.12 ? 2 : 0),
        nextReviewAt: now + day
      };
    };
    var demoKeyStats = {
      v: 1,
      keys: {
        a: makeKey(28, 8, 510), q: makeKey(14, 5, 560), z: makeKey(12, 4, 540),
        s: makeKey(26, 2, 260), w: makeKey(20, 1, 270), x: makeKey(14, 1, 290),
        d: makeKey(30, 1, 210), e: makeKey(42, 1, 195), c: makeKey(20, 1, 240),
        f: makeKey(34, 0, 180), r: makeKey(32, 1, 200), t: makeKey(36, 1, 205), g: makeKey(22, 1, 225), v: makeKey(16, 1, 250), b: makeKey(16, 1, 255),
        j: makeKey(32, 0, 175), u: makeKey(26, 0, 195), y: makeKey(20, 1, 220), h: makeKey(28, 0, 190), n: makeKey(34, 0, 185), m: makeKey(24, 0, 195),
        k: makeKey(26, 0, 188), i: makeKey(34, 0, 192), o: makeKey(30, 1, 215), l: makeKey(28, 0, 200), p: makeKey(22, 2, 310)
      },
      bigrams: {}
    };
    var sessions = [
      { date: iso(35), drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 18, netWpm: 16, accuracy: 87, durationSec: 180, errors: 9, charCount: 270, metricComparable: true, accommodations: { dyslexiaFont: false, readingRuler: false }, accommodationsUsed: [], reflection: 'tricky', note: 'Baseline without font or reading ruler.' },
      { date: iso(30), drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 19, netWpm: 17, accuracy: 88, durationSec: 180, errors: 8, charCount: 285, metricComparable: true, accommodations: { dyslexiaFont: false, readingRuler: false }, accommodationsUsed: [] },
      { date: iso(25), drillId: 'home-row', drillName: 'Home Row Mastery', wpm: 21, netWpm: 20, accuracy: 91, durationSec: 210, errors: 5, charCount: 310, metricComparable: true, accommodations: { dyslexiaFont: false, readingRuler: false }, accommodationsUsed: [] },
      { date: iso(19), drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 24, netWpm: 23, accuracy: 93, durationSec: 180, errors: 4, charCount: 360, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true }, accommodationsUsed: ['dyslexiaFont', 'readingRuler'], reflection: 'steady', note: 'Started Lexend font + 3-line reading ruler.' },
      { date: iso(14), drillId: 'top-row', drillName: 'Top Row Reach', wpm: 26, netWpm: 25, accuracy: 94, durationSec: 240, errors: 4, charCount: 410, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true }, accommodationsUsed: ['dyslexiaFont', 'readingRuler'] },
      { date: iso(6), drillId: 'timed-test', drillName: '3-Minute Timed Test', wpm: 27, netWpm: 26, accuracy: 95, durationSec: 180, errors: 3, charCount: 425, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true }, accommodationsUsed: ['dyslexiaFont', 'readingRuler'] },
      { date: iso(3), drillId: 'state-test-writing', drillName: 'State Test Writing (OSAS / SBAC)', wpm: 28, netWpm: 27, accuracy: 95, durationSec: 240, errors: 3, charCount: 440, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true }, accommodationsUsed: ['dyslexiaFont', 'readingRuler'], reflection: 'proud', note: 'Finished full paragraph calmly.' },
      { date: iso(1), drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 29, netWpm: 28, accuracy: 96, durationSec: 180, errors: 2, charCount: 455, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true }, accommodationsUsed: ['dyslexiaFont', 'readingRuler'], reflection: 'proud', note: 'Met 25 WPM / 92% IEP target cleanly.' }
    ];
    var probeBaseline = null, lastFormId = null, lessonsDone = {};
    var engine = window.AlloTypingPracticeHubSync;
    sessions.forEach(function (s) {
      if (s.drillId !== 'benchmark' || !engine || !engine.nextProbeForm) return;
      var form = engine.nextProbeForm('4-5', lastFormId, 'prose');
      if (!form) return;
      lastFormId = form.id;
      s.probe = { formId: form.id, band: form.band, durationSec: s.durationSec };
      if (!probeBaseline) {
        s.isProbeBaseline = true;
        probeBaseline = { date: s.date, formId: form.id, band: form.band, netWpm: s.netWpm, wpm: s.wpm, accuracy: s.accuracy };
      }
    });
    ['fj', 'dk', 'sl', 'a-semicolon', 'gh', 'ei', 'ru', 'ty', 'wo', 'qp', 'vn', 'cm'].forEach(function (name, i) {
      lessonsDone['lesson-' + name] = { date: iso(28 - i * 2), accuracy: 94 + i % 5, stars: 3 + i % 3 };
    });
    return {
      studentName: 'DemoRiverJay',
      probeBaseline: probeBaseline,
      probeLastFormId: lastFormId,
      view: 'progress',
      onboardingSeen: true,
      probeBand: '4-5',
      probeStyle: 'prose',
      keyboardLayout: 'qwerty-us',
      masteryLevel: 3,
      weeklyGoalMinutes: 15,
      weeklyGoalMinutesExplicit: true,
      motivationStatement: 'Type my science and reading paragraphs smoothly without losing my place.',
      iepGoal: { targetWpm: 25, targetAccuracy: 92, notes: 'Demo IEP goal (Grades 4–5 Proficient benchmark)' },
      clinicianObservations: {
        posture: 'Feet flat, neutral wrists when desk height adjusted',
        handUse: 'Consistent 2-hand home row; mild left-pinky fatigue on Q/A/Z reaches',
        gazeShift: 'Reduced look-down frequency with 3-line reading ruler active',
        stamina: 'Sustains 10-minute writing block calmly with 30-sec stretch break',
        notes: 'Fictional practice history for exploring supports and progress reports.'
      },
      accommodations: {
        dyslexiaFont: true,
        readableFont: 'lexend',
        readingRuler: true,
        highContrast: false,
        errorTolerant: false,
        ghostPacer: false,
        paceTargetWpm: 25,
        restBreakMinutes: 10
      },
      lessonsDone: lessonsDone,
      keyStats: demoKeyStats,
      sessions: sessions,
      lastSession: sessions[sessions.length - 1]
    };
  }

  function installStemLabHelpers() {
    window.StemLab = window.StemLab || {};
    if (typeof window.StemLab.writeClipboard !== 'function') {
      window.StemLab.writeClipboard = function (text) {
        var value = String(text == null ? '' : text);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          return navigator.clipboard.writeText(value);
        }
        return new Promise(function (resolve, reject) {
          try {
            var ta = document.createElement('textarea');
            ta.value = value;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            var ok = document.execCommand('copy');
            document.body.removeChild(ta);
            if (ok) resolve();
            else reject(new Error('Clipboard unavailable'));
          } catch (err) {
            reject(err);
          }
        });
      };
    }
    if (typeof window.StemLab.openSafePopup !== 'function') {
      window.StemLab.openSafePopup = function (html, filename, opts) {
        opts = opts || {};
        var docHtml = String(html || '');
        if (docHtml && !/http-equiv\s*=\s*["']Content-Security-Policy["']/i.test(docHtml)) {
          var cspTag = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">';
          docHtml = /<head[^>]*>/i.test(docHtml)
            ? docHtml.replace(/(<head[^>]*>)/i, '$1' + cspTag)
            : ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' + cspTag + '<style>@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body{background:Canvas;color:CanvasText}}</style></head><body>' + (/<main\b/i.test(docHtml) ? docHtml : ('<main>' + docHtml + '</main>')) + '</body></html>');
        }
        try {
          var blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
          var blobUrl = URL.createObjectURL(blob);
          var feat = (opts.features ? (String(opts.features) + ',') : '') + 'noopener,noreferrer';
          var popup = window.open(blobUrl, '_blank', feat);
          if (popup) {
            if (opts.autoPrint) {
              var printed = false;
              var triggerPrint = function () {
                if (printed) return;
                printed = true;
                try { if (typeof popup.focus === 'function') popup.focus(); } catch (_) {}
                try { if (typeof popup.print === 'function') popup.print(); } catch (_) {}
              };
              try {
                if (typeof popup.addEventListener === 'function') {
                  popup.addEventListener('load', function () { setTimeout(triggerPrint, 120); }, { once: true });
                }
              } catch (_) {}
              setTimeout(triggerPrint, 400);
            }
            setTimeout(function () { try { URL.revokeObjectURL(blobUrl); } catch (_) {} }, 60000);
            return { ok: true, mode: 'popup', opened: true, downloaded: false };
          }
          var a = document.createElement('a');
          a.href = blobUrl;
          a.download = filename || 'typing-practice-report.html';
          a.rel = 'noopener';
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { try { URL.revokeObjectURL(blobUrl); a.remove(); } catch (_) {} }, 15000);
          return { ok: true, mode: 'download', opened: false, downloaded: true };
        } catch (_) {
          return { ok: false, opened: false, downloaded: false, reason: 'blocked' };
        }
      };
    }
  }

  function showToast(msg) {
    var region = document.getElementById('tp-toast-region');
    if (!region || !msg) return;
    var el = document.createElement('div');
    el.className = 'tp-toast-item';
    el.textContent = String(msg);
    region.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3600);
  }

  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }

  function makeDeviceTTS() {
    if (!window.speechSynthesis || typeof window.speechSynthesis.speak !== 'function' || typeof window.SpeechSynthesisUtterance !== 'function') {
      return null;
    }
    return function (text, _voice, rate, opts) {
      return new Promise(function (resolve) {
        try {
          if (isSrQuiet()) {
            resolve(false);
            return;
          }
          if (opts && opts.force) window.speechSynthesis.cancel();
          var utt = new window.SpeechSynthesisUtterance(String(text || ''));
          if (opts && opts.language) utt.lang = String(opts.language);
          if (typeof rate === 'number' && isFinite(rate)) {
            utt.rate = Math.max(0.5, Math.min(1.8, rate));
          }
          utt.onend = function () { resolve(true); };
          utt.onerror = function () { resolve(false); };
          window.speechSynthesis.speak(utt);
        } catch (_) {
          resolve(false);
        }
      });
    };
  }

  function bootStandaloneTyping() {
    var rootEl = document.getElementById('typing-app-root');
    if (!rootEl) return;
    var React = window.React;
    var ReactDOM = window.ReactDOM;
    if (!React || !ReactDOM || !window.StemLab || !window.StemLab.isRegistered || !window.StemLab.isRegistered('typingPractice')) {
      rootEl.textContent = 'Accessible Typing Practice could not initialize on this browser. Please reload the page.';
      return;
    }

    installStemLabHelpers();

    var launch = parseLaunchHash(window.location.hash || '');
    if (!launch.demo && launch.hub && window.AlloTypingPracticeHubSync) {
      window.AlloTypingPracticeHubSync.configure({
        endpointUrl: launch.hub,
        token: launch.syncToken,
        studentCode: launch.student,
        classId: launch.classId,
        schoolId: launch.schoolId,
        mode: launch.hubMode
      });
    } else if (!launch.demo && window.AlloTypingPracticeHubSync) {
      window.AlloTypingPracticeHubSync.bootstrapFromEnvironment();
    }
    if (launch.hadSensitiveParams && window.history && typeof window.history.replaceState === 'function') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (_) {}
    }

    var previousStudent = '';
    try { previousStudent = cleanStudentCode(window.sessionStorage.getItem(ACTIVE_STUDENT_KEY) || ''); } catch (_) {}
    var activeStudent = launch.demo ? 'DemoRiverJay' : launch.student;
    if (!activeStudent) {
      activeStudent = previousStudent;
    } else if (!launch.demo) {
      try { window.sessionStorage.setItem(ACTIVE_STUDENT_KEY, activeStudent); } catch (_) {}
    }

    var initialToolState = launch.demo
      ? buildDemoTypingState()
      : applyLaunchOverrides(loadStoredState(activeStudent), launch);
    var initialSave = launch.demo ? 'demo' : saveStoredState(activeStudent, initialToolState) ? 'device' : 'failed';

    var linkedStudent = activeStudent;
    var activeDemo = !!launch.demo;
    var activeLearner = activeStudent;
    var hubApi = window.AlloTypingPracticeHubSync;
    var hubConnected = !launch.demo && !!hubApi && (hubApi.isConfiguredFor ? hubApi.isConfiguredFor(activeStudent) : hubApi.isConfigured());
    var hostBar = document.getElementById('typing-host-bar');
    var returnScope = document.getElementById('tp-return-scope');
    var exitSampleBtn = document.getElementById('tp-host-exit-sample-btn');
    var learnerPill = document.getElementById('tp-host-learner-pill');
    var hubPill = document.getElementById('tp-host-hub-pill');
    var zenBtn = document.getElementById('tp-host-zen-btn');
    var ttsBtn = document.getElementById('tp-host-tts-btn');
    var turninBtn = document.getElementById('tp-host-turnin-btn');
    var turninQrBtn = document.getElementById('tp-host-turnin-qr-btn');
    var liteTurninBtn = document.getElementById('tp-host-lite-turnin-btn');
    var liteStatusEl = document.getElementById('tp-host-lite-status');
    var offlineBtn = document.getElementById('tp-host-offline-btn');
    var backupBtn = document.getElementById('tp-host-backup-btn');
    var restoreBtn = document.getElementById('tp-host-restore-btn');
    var restoreFile = document.getElementById('tp-host-restore-file');
    var demoBtn = document.getElementById('tp-host-demo-btn');
    var turninQrPanel = document.getElementById('tp-turnin-qr-panel');
    var turninQrHost = document.getElementById('tp-turnin-qr-host');
    var turninQrStudentCode = document.getElementById('tp-turnin-qr-student-code');
    var turninQrSummary = document.getElementById('tp-turnin-qr-summary');
    var turninQrCopy = document.getElementById('tp-turnin-qr-copy');
    var turninQrClose = document.getElementById('tp-turnin-qr-close');
    var voiceNote = document.getElementById('tp-host-voice-note');
    var switchBtn = document.getElementById('tp-host-switch-btn');
    var builderBox = document.getElementById('tp-teacher-link-builder');

    // Lazy-load packets_qr_crypto.js (118 KB) only when a QR action is invoked.
    // Synchronous fast-path when window.AlloPacketQrCrypto is already loaded (e.g. JSDOM tests).
    var qrCryptoPromise = null;
    function ensureQrCrypto(onReady) {
      if (window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrPngDataUrl === 'function') {
        if (typeof onReady === 'function') onReady(window.AlloPacketQrCrypto);
        return Promise.resolve(window.AlloPacketQrCrypto);
      }
      if (!qrCryptoPromise) {
        qrCryptoPromise = new Promise(function (resolve, reject) {
          var script = document.createElement('script');
          script.src = 'packets_qr_crypto.js';
          script.onload = function () { resolve(window.AlloPacketQrCrypto || null); };
          script.onerror = function () { qrCryptoPromise = null; reject(new Error('QR encoder unavailable')); };
          (document.head || document.body || document.documentElement).appendChild(script);
        });
      }
      if (typeof onReady === 'function') {
        qrCryptoPromise.then(function (api) { onReady(api); }).catch(function () { onReady(null); });
      }
      return qrCryptoPromise;
    }

    function buildTurnInQrPayload(tpState) {
      tpState = tpState || {};
      var payload = (window.AlloTypingPracticeHubSync && typeof window.AlloTypingPracticeHubSync.buildPacketsResultsPayload === 'function')
        ? window.AlloTypingPracticeHubSync.buildPacketsResultsPayload(tpState)
        : null;
      var sessions = (payload && Array.isArray(payload.sessions)) ? payload.sessions : (Array.isArray(tpState.sessions) ? tpState.sessions : []);
      var timed = sessions.filter(function (s) { return s && s.metricComparable !== false && s.measurementComparable !== false; });
      var summary = timed.length ? timed : sessions;
      var bestWpm = 0, accSum = 0, accN = 0;
      summary.forEach(function (s) {
        var w = Math.max(0, Math.round(Number(s && s.wpm) || 0));
        if (w > bestWpm) bestWpm = w;
        var a = s && (s.accuracyPct != null ? s.accuracyPct : s.accuracy);
        if (a != null && isFinite(Number(a))) { accSum += Math.round(Number(a)); accN += 1; }
      });
      // One attempt supplies all latest values, including whether its speed can be compared.
      var latest = sessions.length ? sessions[sessions.length - 1] : null;
      var comparable = !!latest && latest.metricComparable !== false && latest.measurementComparable !== false;
      var acc = latest && (latest.accuracyPct != null ? latest.accuracyPct : latest.accuracy);
      var err = {};
      if (latest && latest.errorChars && typeof latest.errorChars === 'object') {
        Object.keys(latest.errorChars).filter(function (ch) { return Array.from(ch).length === 1; })
          .sort(function (a, b) { return latest.errorChars[b] - latest.errorChars[a]; }).slice(0, 4).forEach(function (ch) {
            var count = Math.round(Number(latest.errorChars[ch]) || 0);
            if (count > 0 && isFinite(count)) err[ch] = count;
          });
      }
      var acList = [];
      var pushAc = function (lbl) {
        var clean = String(lbl || '').replace(/[\r\n",]+/g, ' ').trim().slice(0, 28);
        if (clean && acList.indexOf(clean) === -1 && acList.length < 4) acList.push(clean);
      };
      if (latest && Array.isArray(latest.accommodationsUsed)) {
        latest.accommodationsUsed.forEach(pushAc);
      }
      // A learner may have changed supports after completing the latest attempt.
      var rawSessions = Array.isArray(tpState.sessions) ? tpState.sessions : [];
      var rawLatest = rawSessions.length ? rawSessions[rawSessions.length - 1] : null;
      if (rawLatest && Array.isArray(rawLatest.accommodationsUsed)) rawLatest.accommodationsUsed.forEach(pushAc);
      return {
        k: 'tp-qr/1',
        s: (payload && payload.learner) || String(tpState.studentName || 'TypingLearner').slice(0, 40),
        n: sessions.length,
        mc: comparable,
        d: latest && latest.date || undefined,
        w: comparable ? Math.max(0, Math.round(Number(latest.wpm) || 0)) : 0,
        b: comparable ? bestWpm : 0,
        la: Math.max(0, Math.min(100, Math.round(Number(acc) || 0))),
        sec: latest && latest.durationSec,
        chars: latest && (latest.charsTyped != null ? latest.charsTyped : latest.charCount),
        errors: latest && latest.errors,
        err: Object.keys(err).length ? err : undefined,
        probe: (comparable && (latest.isProbe || latest.probe || latest.drillId === 'benchmark' || latest.drillId === 'benchmark-probe')) ? true : undefined,
        a: accN ? Math.round(accSum / accN) : 0,
        t: (payload && payload.tierLabel) || ('Tier ' + ((Number(tpState.masteryLevel) || 0) + 1)),
        sk: (payload && Array.isArray(payload.slowestKeys) ? payload.slowestKeys : []).slice(0, 4).map(function (sk) { return sk.key + ':' + Math.round(sk.ewmaMs || sk.medianMs); }),
        ac: acList
      };
    }

    if (offlineBtn && window.AlloSavePacketActivity && navigator.serviceWorker && /^https?:/.test(window.location.protocol)) {
      offlineBtn.hidden = false;
      offlineBtn.addEventListener('click', function () {
        offlineBtn.disabled = true;
        offlineBtn.textContent = hostText('host_saving_offline', 'Saving offline…');
        window.AlloSavePacketActivity('typing').then(function () {
          offlineBtn.textContent = hostText('host_saved', 'Offline ready ✓');
          showToast(hostText('host_offline_ready', 'Typing Practice is ready to use offline on this device.'));
        }).catch(function () {
          offlineBtn.disabled = false;
          offlineBtn.textContent = hostText('host_offline', 'Save offline');
          showToast(hostText('host_offline_error', 'Could not save all files. Check your connection and available storage, then try again.'));
        });
      });
    }

    function buildTeacherShareUrl(overrideStudent) {
      var base = (window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname)
        : 'packets-typing.html';
      var parts = [];
      var rawStudent = overrideStudent !== undefined ? overrideStudent : ((document.getElementById('tp-b-student') || {}).value || '');
      var sVal = cleanStudentCode(rawStudent);
      var pVal = ((document.getElementById('tp-b-preset') || {}).value || '').trim();
      var lVal = ((document.getElementById('tp-b-layout') || {}).value || '').trim();
      var bVal = ((document.getElementById('tp-b-band') || {}).value || '').trim();
      var dLang = ((document.getElementById('tp-b-drill-lang') || {}).value || '').trim();
      var wpmGoal = Number((document.getElementById('tp-b-wpm-goal') || {}).value || 0);
      var accGoal = Number((document.getElementById('tp-b-acc-goal') || {}).value || 0);
      var autoStart = ((document.getElementById('tp-b-autostart') || {}).value || '').trim();
      var errMode = ((document.getElementById('tp-b-errormode') || {}).value || '').trim();
      var cVal = autoStart === 'custom' ? assignmentText((document.getElementById('tp-b-custom') || {}).value) : '';
      var customLabel = String((document.getElementById('tp-b-custom-label') || {}).value || '').trim().slice(0, 60).replace(/[\uD800-\uDBFF]$/, '');
      var uiLang = (document.getElementById('tp-b-lang') || {}).value;
      var focused = autoStart === 'focus-keys' ? practiceKeys((document.getElementById('tp-b-focus-keys') || {}).value) : [];
      if (sVal) parts.push('student=' + encodeURIComponent(sVal));
      if (document.getElementById('tp-b-zen') && document.getElementById('tp-b-zen').checked) parts.push('zen=1');
      if (pVal) parts.push('preset=' + encodeURIComponent(pVal));
      if (lVal) parts.push('layout=' + encodeURIComponent(lVal));
      if (bVal) parts.push('band=' + encodeURIComponent(bVal));
      if (dLang) parts.push('drillLang=' + encodeURIComponent(dLang));
      if (isFinite(wpmGoal) && wpmGoal >= 5 && wpmGoal <= 120) parts.push('wpmGoal=' + Math.round(wpmGoal));
      if (isFinite(accGoal) && accGoal >= 50 && accGoal <= 100) parts.push('accGoal=' + Math.round(accGoal));
      if (autoStart && autoStart !== 'focus-keys') parts.push('autoStart=' + encodeURIComponent(autoStart));
      if (focused.length) parts.push('focusKeys=' + encodeURIComponent(focused.join(',')));
      if (uiLang) parts.push('lang=' + encodeURIComponent(uiLang));
      if (document.getElementById('tp-b-hide-speed') && document.getElementById('tp-b-hide-speed').checked) parts.push('hideSpeed=1');
      if (errMode === 'stop' || errMode === 'flow') parts.push('errorMode=' + errMode);
      if (document.getElementById('tp-b-ruler') && document.getElementById('tp-b-ruler').checked) parts.push('ruler=1');
      if (document.getElementById('tp-b-prose')) parts.push('probeStyle=' + (document.getElementById('tp-b-prose').checked ? 'prose' : 'word-list'));
      if (document.getElementById('tp-b-dictation') && document.getElementById('tp-b-dictation').checked) parts.push('dictation=1');
      if (document.getElementById('tp-b-readahead') && document.getElementById('tp-b-readahead').checked) parts.push('readAhead=1');
      if (document.getElementById('tp-b-ghost') && document.getElementById('tp-b-ghost').checked) parts.push('ghost=1');
      if (document.getElementById('tp-b-switchscan') && document.getElementById('tp-b-switchscan').checked) parts.push('switchScan=1');
      if (cVal.length >= 5) {
        parts.push('custom=' + encodeURIComponent(cVal));
        if (customLabel) parts.push('customLabel=' + encodeURIComponent(customLabel));
      }
      var rawLiteLink = String((document.getElementById('tp-b-lite-link') || {}).value || '').trim();
      var liteParam = parseLiteTurnInParam(rawLiteLink);
      if (liteParam) parts.push('lite-turnin=' + liteParam);
      return parts.length ? (base + '#' + parts.join('&')) : base;
    }

    function escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
      });
    }

    function parseBatchRoster(rawText) {
      var seen = Object.create(null);
      var out = [];
      var headerRe = /^(?:student|student_name|student_code|learner|code|code_name|name|first_name|id)$/i;
      String(rawText || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (rawLine, lineIdx) {
        var line = String(rawLine || '').trim();
        if (!line) return;
        // Support CSV/TSV roster exports (take first column) or comma/semicolon-separated code lists
        var pieces = (line.indexOf('\t') >= 0) ? [line.split('\t')[0]]
          : (line.indexOf(',') >= 0 && lineIdx === 0 && headerRe.test(line.split(',')[0].replace(/^"|"$/g, '').trim())) ? []
          : (line.indexOf(',') >= 0 && rawText.indexOf('\n') >= 0) ? [line.split(',')[0]]
          : line.split(/[,;]+/);
        pieces.forEach(function (piece) {
          var unquoted = String(piece || '').replace(/^"+|"+$/g, '').replace(/^\s*(?:\d+[.)]\s*|[-*\u2022]\s*)/, '').trim();
          if (lineIdx === 0 && headerRe.test(unquoted)) return;
          var cleaned = cleanStudentCode(unquoted);
          if (!cleaned) return;
          var key = cleaned.toLowerCase();
          if (seen[key]) return;
          seen[key] = true;
          if (out.length < 40) out.push(cleaned);
        });
      });
      return out;
    }

    function buildBatchClassQrSheetHtml(codes, opts) {
      opts = opts || {};
      var list = Array.isArray(codes) ? codes.map(cleanStudentCode).filter(Boolean).slice(0, 40) : [];
      var presetLabel = String(opts.preset || '').trim();
      var layoutLabel = String(opts.layout || '').trim();
      var cards = list.map(function (code) {
        var url = typeof opts.urlForStudent === 'function' ? opts.urlForStudent(code) : buildTeacherShareUrl(code);
        var qrData = '';
        try {
          if (window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrPngDataUrl === 'function') {
            var res = window.AlloPacketQrCrypto.qrPngDataUrl(url, 4);
            qrData = typeof res === 'string' ? res : ((res && res.url) || '');
          }
        } catch (_) {}
        var badges = [];
        if (presetLabel) badges.push('Preset: ' + presetLabel);
        if (layoutLabel) badges.push('Layout: ' + layoutLabel);
        return '<article class="card">' +
          '<div class="card-head"><strong>' + escapeHtml(code) + '</strong><span>Zero-AI Typing Practice</span></div>' +
          (badges.length ? ('<div class="meta">' + escapeHtml(badges.join(' · ')) + '</div>') : '') +
          (qrData ? ('<div class="qr"><img src="' + qrData + '" alt="QR code for ' + escapeHtml(code) + '"></div>') : '<div class="meta">URL too long for QR — share link directly</div>') +
          '<div class="url">' + escapeHtml(url) + '</div>' +
          '</article>';
      }).join('');
      return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' +
        '<title>Accessible Typing Practice — Class QR Launch Sheet</title>' +
        '<style>' +
        'body{font-family:system-ui,-apple-system,sans-serif;margin:16px;color:#0f172a}' +
        'h1{margin:0 0 4px;font-size:1.15rem}p.sub{margin:0 0 12px;font-size:.85rem;color:#475569}' +
        '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
        '.card{border:1.5px solid #0f172a;border-radius:10px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid}' +
        '.card-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:.95rem;margin-bottom:4px}' +
        '.card-head span{font-size:.75rem;color:#475569}' +
        '.meta{font-size:.78rem;color:#334155;margin-bottom:6px}' +
        '.qr{text-align:center;margin:6px 0}.qr img{width:min(152px,100%);height:auto;image-rendering:pixelated}' +
        '.url{font-family:ui-monospace,monospace;font-size:.66rem;word-break:break-all;background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:4px 6px}' +
        '@media screen and (max-width:38rem){.grid{grid-template-columns:minmax(0,1fr)}.card-head{flex-wrap:wrap;overflow-wrap:anywhere}}' +
        '@media (forced-colors:active){.card,.url{border-color:CanvasText}}' +
        '@media print{body{margin:8mm}}' +
        '</style></head><body><main>' +
        '<h1>Accessible Typing Practice — Class Launch Cards (' + list.length + ')</h1>' +
        '<p class="sub">Cut along borders. Each card opens Typing Practice locally with no AI and no accounts.</p>' +
        '<section class="grid" aria-label="Student launch cards">' + cards + '</section></main></body></html>';
    }

    // Serialized into the take-home file. Keep this function self-contained.
    function runTakeHomePractice(cfg) {
      'use strict';
      var get = function (id) { return document.getElementById(id); };
      var area = get('prompt'), board = get('kb'), cue = get('finger-cue');
      var done = get('done'), save = get('save-btn'), copy = get('copy-qr-btn'), code = get('qr-code-out');
      var pause = get('pause-btn'), retry = get('retry-btn'), badge = get('goal-badge');
      var initialGoal = badge && badge.textContent;
      var chars = Array.from(cfg.text.normalize('NFC'));
      var layout = cfg.keyboard;
      var index, attempts, mistakes, started, finished, pausedSince, timeAway;
      var errors, wrong, usingKeys, layer, result, touched, usedKeyboard;
      var spans = [], keys = [], controls = {}, keyMap = Object.create(null);
      var textFor = function (ch) { return ch === ' ' ? 'Space' : ch === '\n' ? 'Enter' : ch; };
      function setText(node, value) { if (node.textContent !== value) node.textContent = value; }
      function seconds(now) {
        return started == null ? 0 : Math.max(1, Math.round((now - started - timeAway) / 1000));
      }
      function measure(now) {
        var elapsed = seconds(now);
        return {
          durationSec: elapsed,
          charsTyped: index,
          errors: mistakes,
          accuracyPct: attempts ? Math.max(0, Math.round(100 * (attempts - mistakes) / attempts)) : 100,
          wpm: elapsed ? Math.round(12 * index / elapsed) : 0
        };
      }
      function finish() {
        finished = Date.now();
        var stats = measure(finished);
        var stamp = new Date(finished).toISOString();
        var supports = [];
        if (cfg.errorMode === 'flow') supports.push('Keep going');
        if (touched) supports.push('On-screen keyboard');
        if (cfg.highContrast) supports.push('High contrast');
        if (cfg.largeText) supports.push('Large text');
        var session = Object.assign({}, stats, {
          date: stamp, drillId: 'take-home', drillName: cfg.title,
          pausedSec: Math.round(timeAway / 1000), errorMode: cfg.errorMode,
          metricComparable: true, isProbe: false, accommodationsUsed: supports,
          inputMethods: [usedKeyboard ? 'Physical keyboard' : '', touched ? 'On-screen keyboard' : ''].filter(Boolean),
          errorChars: errors
        });
        result = {
          kind: 'alloflow-typing-practice-result', format: 'alloflow-packets-typing-session',
          schemaVersion: 1, exportedAt: stamp, learner: cfg.student, keyboardLayout: cfg.layout,
          masteryLevel: 0, tierLabel: 'Take-Home Assignment', slowestKeys: [], sessions: [session],
          iepGoal: (cfg.wpmGoal || cfg.accGoal) ? { targetWpm: cfg.wpmGoal || null, targetAccuracy: cfg.accGoal || null } : null
        };
        var topErrors = {};
        Object.keys(errors).sort(function (a, b) { return errors[b] - errors[a]; }).slice(0, 4)
          .forEach(function (ch) { topErrors[ch] = errors[ch]; });
        code.value = JSON.stringify({
          k: 'tp-qr/1', s: cfg.student, n: 1, mc: true, d: stamp, sec: stats.durationSec,
          chars: index, errors: mistakes, err: topErrors, w: stats.wpm, b: stats.wpm,
          a: stats.accuracyPct, la: stats.accuracyPct, t: result.tierLabel, sk: [], ac: supports
        });
        if (badge) {
          var met = stats.wpm >= cfg.wpmGoal && stats.accuracyPct >= cfg.accGoal;
          badge.textContent = met ? 'Practice target reached' : initialGoal;
        }
        done.textContent = 'Finished! ' + stats.accuracyPct + '% accuracy · ' + stats.wpm + ' WPM · ' + stats.durationSec +
          ' s. Save your results file or copy the code for your teacher.';
        done.hidden = false;
        save.hidden = false;
        copy.hidden = false;
        get('show-code').hidden = false;
        retry.hidden = false;
        pause.hidden = true;
        board.hidden = true;
        area.setAttribute('aria-readonly', 'true');
        done.focus();
      }
      function pauseOrResume() {
        if (result || started == null) return;
        if (pausedSince == null) {
          pausedSince = Date.now();
          pause.textContent = 'Resume';
          pause.focus();
        } else {
          timeAway += Math.max(0, Date.now() - pausedSince);
          pausedSince = null;
          pause.textContent = 'Pause';
          area.focus();
        }
        render();
      }
      function typeKey(ch, onScreen) {
        if (result || pausedSince != null || ch == null) return;
        if (ch === 'Backspace') {
          if (wrong) wrong = false;
          else if (index) { index--; usingKeys.pop(); }
          layer = 'base';
          render();
          return;
        }
        if (ch === 'Enter') ch = '\n';
        if (Array.from(ch).length !== 1 || !ch) return;
        if (onScreen) touched = true;
        else usedKeyboard = true;
        if (started == null) started = Date.now();
        attempts++;
        var expected = chars[index];
        var matched = ch === expected;
        if (!matched) {
          mistakes++;
          errors[expected] = (errors[expected] || 0) + 1;
        }
        wrong = !matched && cfg.errorMode !== 'flow';
        if (!wrong) {
          usingKeys.push(matched);
          index++;
        }
        layer = 'base';
        if (index === chars.length) finish();
        render();
      }
      function addKey(row, name, action, info) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'k';
        b.textContent = name;
        b.setAttribute('aria-label', name);
        if (info) {
          b.style.borderBottomColor = info.color;
          keyMap[info.code] = info;
          keys.push({ button: b, info: info });
        } else b.classList.add('command');
        b.addEventListener('click', action);
        row.appendChild(b);
        return b;
      }
      function makeRow() {
        var row = document.createElement('div');
        row.className = 'krow';
        board.appendChild(row);
        return row;
      }
      function modifier(row, name, value) {
        controls[value] = addKey(row, name, function () {
          layer = layer === value ? 'base' : value;
          render();
        });
      }
      if (layout) {
        layout.rows.forEach(function (row) {
          if (!row.length || row[0].code === 'Space') return;
          var target = makeRow();
          row.forEach(function (info) {
            addKey(target, info.base, function () { typeKey(info[layer] || info.base, true); }, info);
          });
        });
        var commands = makeRow();
        modifier(commands, 'Shift', 'shift');
        if (layout.hasAltGr) modifier(commands, 'AltGr', 'altGr');
        controls.Space = addKey(commands, 'Space', function () { typeKey(' ', true); });
        controls.Backspace = addKey(commands, 'Backspace', function () { typeKey('Backspace', true); });
        controls.Enter = addKey(commands, 'Enter', function () { typeKey('Enter', true); });
      }
      function drawKeyboard(next) {
        board.hidden = !layout || !!result || pausedSince != null || cfg.preset === 'screen-reader';
        if (board.hidden) return;
        var guide = layout.cues[next];
        var mod = guide && guide.altGr ? 'altGr' : guide && guide.shift ? 'shift' : 'base';
        keys.forEach(function (item) {
          var key = item.info, label = key[layer] || key.base;
          setText(item.button, label);
          item.button.setAttribute('aria-label', label);
          item.button.classList.toggle('on', !!guide && guide.code === key.code);
        });
        Object.keys(controls).forEach(function (name) {
          var ctrl = controls[name];
          if (name === 'shift' || name === 'altGr') ctrl.setAttribute('aria-pressed', String(name === layer));
          ctrl.classList.toggle('on', name === mod || (name === 'Space' && next === ' ') || (name === 'Enter' && next === '\n'));
        });
      }
      function render() {
        var data = result ? result.sessions[0] : measure(pausedSince == null ? Date.now() : pausedSince);
        var next = chars[index], guide = layout && layout.cues[next], finger = guide && keyMap[guide.code];
        var label = next && textFor(next);
        if (finger && guide.shift) label = 'Shift + ' + finger.base;
        if (finger && guide.altGr) label = 'AltGr + ' + finger.base;
        var hint = (wrong ? 'Try again. ' : '') + (label || '') + (finger ? ' · ' + finger.finger : '');
        setText(cue, pausedSince != null ? 'Paused. Resume when you are ready.' : result ? 'Practice complete' : 'Next key · ' + hint);
        get('h-wpm').hidden = !result && (cfg.hideSpeed || index < 5 || data.durationSec < 3);
        get('h-acc').hidden = !attempts;
        setText(get('h-wpm'), get('h-wpm').hidden ? '' : data.wpm + ' WPM');
        setText(get('h-acc'), attempts ? data.accuracyPct + '% accuracy' : '');
        setText(get('h-prog'), index + ' / ' + chars.length + ' characters');
        pause.disabled = started == null;
        area.setAttribute('aria-disabled', String(pausedSince != null));
        spans.forEach(function (span, i) {
          var name = i < index ? (usingKeys[i] ? 'c-done' : 'c-done-err') : i === index ? (wrong ? 'c-err' : 'c-cur') : 'c-up';
          if (span.className !== name) span.className = name;
        });
        if (spans[index] && area.scrollHeight > area.clientHeight) {
          var target = spans[index], top = target.offsetTop;
          if (top < area.scrollTop || top + target.offsetHeight > area.scrollTop + area.clientHeight) {
            area.scrollTop = Math.max(0, top - area.clientHeight / 3);
          }
        }
        drawKeyboard(next);
      }
      function reset() {
        index = attempts = mistakes = timeAway = 0;
        started = pausedSince = finished = result = null;
        touched = usedKeyboard = wrong = false;
        errors = Object.create(null);
        usingKeys = [];
        layer = 'base';
        pause.hidden = false;
        pause.textContent = 'Pause';
        done.hidden = retry.hidden = save.hidden = copy.hidden = get('show-code').hidden = true;
        get('show-code').open = false;
        code.value = '';
        copy.textContent = 'Copy turn-in code';
        if (badge) badge.textContent = initialGoal;
        area.scrollTop = 0;
        area.removeAttribute('aria-readonly');
        render();
        area.focus();
      }
      chars.forEach(function (ch) {
        var span = document.createElement('span');
        span.textContent = ch === ' ' ? '·' : ch === '\n' ? '↵' : ch;
        span.setAttribute('aria-hidden', 'true');
        spans.push(span);
        area.appendChild(span);
        if (ch === '\n' || ch === ' ') area.appendChild(document.createElement(ch === '\n' ? 'br' : 'wbr'));
      });
      area.addEventListener('keydown', function (event) {
        if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.metaKey) return;
        if ((event.ctrlKey || event.altKey) && !(event.getModifierState && event.getModifierState('AltGraph'))) return;
        if (event.key === 'Escape') { event.preventDefault(); if (!event.repeat) pauseOrResume(); return; }
        if (event.key !== 'Backspace' && event.key !== 'Enter' && Array.from(event.key || '').length !== 1) return;
        event.preventDefault();
        typeKey(event.key, false);
      });
      area.addEventListener('compositionend', function (event) {
        var value = String(event.data || '').normalize('NFC');
        if (Array.from(value).length === 1) typeKey(value, false);
      });
      document.addEventListener('visibilitychange', function () {
        if (document.hidden && pausedSince == null && !result) pauseOrResume();
      });
      pause.addEventListener('click', pauseOrResume);
      retry.addEventListener('click', reset);
      save.addEventListener('click', function () {
        if (!result) return;
        var uri = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json;charset=utf-8' }));
        var a = document.createElement('a');
        a.href = uri;
        a.download = 'typing_results_' + cfg.student.replace(/[^a-z0-9_-]/gi, '_') + '_' + result.exportedAt.slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(uri); }, 2000);
      });
      copy.addEventListener('click', function () {
        if (!result) return;
        var showCode = function () {
          get('show-code').open = true;
          code.focus();
          code.select();
          copy.textContent = 'Code selected. Copy to share.';
        };
        if (!navigator.clipboard || !navigator.clipboard.writeText) { showCode(); return; }
        navigator.clipboard.writeText(code.value).then(function () { copy.textContent = 'Code copied'; }, showCode);
      });
      reset();
    }

    function buildStandaloneTakeHomeTypingHtml(opts) {
      opts = opts || {};
      var studentCode = cleanStudentCode(opts.student || '') || 'TypingLearner';
      var preset = String(opts.preset || '').trim().replace(/[^a-z0-9_-]/gi, '').slice(0, 32);
      var band = String(opts.band || '4-5').trim() || '4-5';
      var layout = String(opts.layout || 'qwerty-us').trim().replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'qwerty-us';
      if (!Object.prototype.hasOwnProperty.call(VALID_LAYOUTS, layout)) layout = 'qwerty-us';
      var requested = String(opts.errorMode || '').trim().toLowerCase();
      var errorMode = requested === 'flow' || (requested !== 'stop' && PRESET_MAP[preset] && PRESET_MAP[preset].errorTolerant) ? 'flow' : 'stop';
      var wpmGoalNum = Number(opts.wpmGoal || 0);
      var wpmGoal = (isFinite(wpmGoalNum) && wpmGoalNum >= 5 && wpmGoalNum <= 120) ? Math.round(wpmGoalNum) : 0;
      var accGoalNum = Number(opts.accGoal || 0);
      var accGoal = (isFinite(accGoalNum) && accGoalNum >= 50 && accGoalNum <= 100) ? Math.round(accGoalNum) : 0;
      var rawText = String(opts.text || '').replace(/\r\n/g, '\n').trim();
      if (rawText.length < 5) {
        if (window.AlloTypingPracticeHubSync && typeof window.AlloTypingPracticeHubSync.nextProbeForm === 'function') {
          var form = window.AlloTypingPracticeHubSync.nextProbeForm(band, null, 'prose');
          rawText = (form && form.text) || 'Rest your fingers gently on the home row keys. Accuracy comes first, and steady speed follows naturally.';
        } else {
          rawText = 'Rest your fingers gently on the home row keys. Accuracy comes first, and steady speed follows naturally.';
        }
      }
      var safeText = rawText.normalize('NFC').slice(0, 1200).replace(/[\uD800-\uDBFF]$/, '');
      var engine = window.AlloTypingPracticeHubSync;
      var keyboard = engine && typeof engine.assignmentKeyboard === 'function' ? engine.assignmentKeyboard(layout, safeText) : null;
      var title = String(opts.title || ('Typing Practice — ' + studentCode)).trim().slice(0, 80);
      var highContrast = preset === 'dyslexia' || preset === 'low-vision' || preset === 'screen-reader';
      var largeText = preset === 'low-vision' || preset === 'motor-planning';
      var cfgJson = JSON.stringify({
        student: studentCode,
        title: title,
        text: safeText, keyboard: keyboard,
        highContrast: highContrast, largeText: largeText, hideSpeed: !!opts.hideSpeed,
        band: band,
        preset: preset,
        layout: layout,
        errorMode: errorMode,
        wpmGoal: wpmGoal,
        accGoal: accGoal
      }).replace(/</g, '\\u003c');
      var goalParts = [];
      if (wpmGoal > 0) goalParts.push(wpmGoal + ' WPM');
      if (accGoal > 0) goalParts.push(accGoal + '% accuracy');
      var goalBadgeHtml = goalParts.length
        ? ('<div id="goal-badge" class="goal-badge" role="status">Practice target · ' + escapeHtml(goalParts.join(' · ')) + '</div>')
        : '';
      return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">' +
        '<title>' + escapeHtml(title) + '</title>' +
        '<style>' +
        'body{margin:0;padding:20px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:' + (highContrast ? '#000' : '#0f172a') + ';color:' + (highContrast ? '#fff' : '#f8fafc') + ';line-height:1.5}' +
        'main{max-width:780px;margin:0 auto;background:' + (highContrast ? '#000' : '#1e293b') + ';border:2px solid ' + (highContrast ? '#facc15' : '#334155') + ';border-radius:14px;padding:20px}' +
        'h1{margin:0 0 4px;font-size:1.35rem}.meta{font-size:.88rem;color:' + (highContrast ? '#fef08a' : '#94a3b8') + ';margin:0 0 12px}' +
        '.goal-badge{display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;padding:6px 12px;border-radius:999px;background:#052e16;border:1.5px solid #4ade80;color:#ecfdf5;font-size:.86rem;font-weight:700}' +
        '.hud{display:flex;gap:14px;flex-wrap:wrap;font-size:.9rem;font-weight:700;margin-bottom:10px;font-variant-numeric:tabular-nums}' +
        '.fcue{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;border-radius:10px;background:' + (highContrast ? '#000' : '#0f172a') + ';border:1.5px solid #475569;font-size:.88rem;font-weight:700}' +
        '.fcue-dot{width:14px;height:14px;border-radius:50%;display:inline-block;border:1.5px solid #fff;flex-shrink:0}' +
        '.fcue-key{padding:2px 8px;border-radius:6px;background:#38bdf8;color:#0f172a;font-family:ui-monospace,monospace;font-weight:800}' +
        '.prompt{position:relative;max-height:36vh;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:' + (largeText ? '1.65rem' : '1.35rem') + ';line-height:1.85;letter-spacing:.05em;padding:16px;border-radius:10px;background:' + (highContrast ? '#000' : '#0f172a') + ';border:2px solid ' + (highContrast ? '#facc15' : '#475569') + ';user-select:none;word-break:break-word}' +
        '.c-done{color:#4ade80}.c-done-err{background:#f87171;color:#0f172a;border-radius:3px;padding:0 1px;text-decoration:underline wavy}.c-cur{background:#38bdf8;color:#0f172a;border-radius:3px;padding:0 1px}.c-err{background:#f87171;color:#0f172a;border-radius:3px;padding:0 1px;text-decoration:underline wavy}.c-up{color:#94a3b8}' +
        '.kb{margin-top:14px;padding:10px 6px;border-radius:10px;background:' + (highContrast ? '#000' : '#0f172a') + ';border:1px solid #475569;text-align:center}' +
        '.krow{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-bottom:4px}' +
        '.k{flex:1 0 28px;max-width:48px;min-width:28px;min-height:44px;cursor:pointer;padding:2px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-family:ui-monospace,monospace;font-size:15px;font-weight:700;border:2px solid #475569;background:#1e293b;color:#cbd5e1;text-transform:none}' +
        '.k.on,.k[aria-pressed=true]{background:#38bdf8;color:#0f172a;border-color:#fff}' +
        '[hidden]{display:none!important}.k.command{flex:1 0 auto;max-width:150px;padding:4px 8px;font-size:.85rem}' +
        ':focus-visible{outline:3px solid #fde047;outline-offset:3px}.fcue{font-weight:700}.prompt[aria-disabled=true]{opacity:.6}' +
        'main,h1,.meta,.done,.btn{overflow-wrap:anywhere}.target-preview{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}' +
        '.actions .btn{flex:1 0 auto}#show-code summary{padding-block:14px;cursor:pointer}#show-code{margin-top:8px}' +
        '@media(max-width:540px){body{padding:6px}main{padding:10px}.krow{gap:2px}.k{min-width:24px;flex-basis:24px}.hud{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;min-height:3.2em}.hud #h-prog{grid-column:1/-1;grid-row:1}.prompt{padding:10px}.actions .btn{flex:1 1 130px}}' +
        '@media(forced-colors:active){.c-cur,.k.on{outline:3px solid Highlight}.c-err,.c-done-err{text-decoration:underline wavy}}' +
        '.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.btn{min-height:44px;padding:8px 14px;border-radius:10px;border:1.5px solid #38bdf8;background:#38bdf8;color:#0f172a;font:inherit;font-weight:700;cursor:pointer}.btn.sec{background:transparent;color:#f8fafc;border-color:#64748b}' +
        '.done{margin-top:14px;padding:14px;border-radius:10px;border:2px solid #4ade80;background:#052e16;color:#ecfdf5}' +
        '.qr-out{margin-top:10px;width:100%;box-sizing:border-box;min-height:56px;padding:8px 10px;border-radius:8px;border:1.5px solid #4ade80;background:#0f172a;color:#f8fafc;font-family:ui-monospace,monospace;font-size:12px}' +
        '</style></head><body><main>' +
        '<h1>' + escapeHtml(title) + '</h1>' +
        '<p class="meta">Offline practice · ' + escapeHtml(studentCode) + ' · ' + escapeHtml(keyboard ? keyboard.label : layout) + ' · ' + (errorMode === 'flow' ? 'Keep going after mistakes' : 'Correct as you go') + '</p>' +
        goalBadgeHtml +
        '<div class="hud"><span id="h-acc"></span><span id="h-wpm"></span><span id="h-prog"></span></div>' +
        '<div id="finger-cue" class="fcue" role="status"></div>' +
        '<p class="target-preview" id="target-preview">' + escapeHtml(safeText) + '</p>' +
        '<div id="prompt" class="prompt" tabindex="0" role="textbox" aria-multiline="true" aria-label="Type the passage. Backspace corrects a key. Escape pauses." aria-describedby="target-preview"></div>' +
        '<div class="actions"><button type="button" class="btn sec" id="pause-btn" disabled>Pause</button></div>' +
        '<div id="kb" class="kb" role="group" aria-label="On-screen keyboard"></div>' +
        '<div id="done" class="done" hidden tabindex="-1" role="status"></div>' +
        '<div class="actions"><button type="button" class="btn" id="save-btn" hidden>Save results (.json)</button><button type="button" class="btn sec" id="copy-qr-btn" hidden>Copy turn-in code</button><button type="button" class="btn sec" id="retry-btn" hidden>Try again</button></div>' +
        '<details id="show-code" hidden><summary>Show turn-in code</summary><textarea id="qr-code-out" class="qr-out" readonly aria-label="Turn-in code"></textarea></details>' +
        '</main><script>(' + runTakeHomePractice.toString() + ')(' + cfgJson + ');<\/script></body></html>';
    }

    function wireTeacherBuilder() {
      var urlOut = document.getElementById('tp-b-url');
      var copyBtn = document.getElementById('tp-b-copy');
      var qrBtn = document.getElementById('tp-b-qr-btn');
      var qrBox = document.getElementById('tp-b-qr-box');
      var qrHost = document.getElementById('tp-b-qr-host');
      var printSlipBtn = document.getElementById('tp-b-print-slip');
      var downloadPacketBtn = document.getElementById('tp-b-download-packet');
      var qrVisible = false;
      var validSetup = true;
      var activeFile = null;
      var builderField = function (name) { return document.getElementById('tp-b-' + name); };
      var choice = function (name) {
        var select = builderField(name);
        return select && select.selectedIndex >= 0 ? select.options[select.selectedIndex].textContent : '';
      };
      if (!urlOut) return;

      function renderQr(url) {
        if (!qrHost) return;
        qrHost.textContent = '';
        if (!qrVisible) return;
        ensureQrCrypto(function (qrApi) {
          if (!qrVisible || !qrHost || url !== urlOut.value || !validSetup) return;
          qrHost.textContent = '';
          if (!qrApi || typeof qrApi.qrPngDataUrl !== 'function') {
            qrHost.textContent = 'QR encoder unavailable.';
            return;
          }
          try {
            var qrRes = qrApi.qrPngDataUrl(url, 5);
            var dataUrl = typeof qrRes === 'string' ? qrRes : (qrRes && qrRes.url) || '';
            if (!dataUrl) throw new Error('QR unavailable');
            var img = document.createElement('img');
            img.src = dataUrl;
            img.alt = 'QR code for standalone Typing Practice link';
            qrHost.appendChild(img);
          } catch (_) {
            qrHost.textContent = 'Link is too long for a single QR code — shorten the custom text or share the link directly.';
          }
        });
      }

      var projectBtn = document.getElementById('tp-b-project-btn');
      // Preview the same parsed assignment that the learner opens. Keep typed
      // text, codes and room links out of the HTML markup and live announcements.
      function previewAssignment(url) {
        var task = builderField('autostart').value;
        var cfg = parseLaunchHash(url.indexOf('#') < 0 ? '' : url.slice(url.indexOf('#')));
        var custom = task === 'custom', focused = task === 'focus-keys';
        builderField('custom-field').hidden = !custom;
        builderField('focus-field').hidden = !focused;
        var errors = [];
        function check(id, invalid, message) {
          var el = builderField(id);
          if (invalid) { errors.push(message); el.setAttribute('aria-invalid', 'true'); }
          else el.removeAttribute('aria-invalid');
        }
        check('custom', custom && !cfg.customText, 'Enter at least five characters for this activity.');
        var rawKeys = builderField('focus-keys').value.toLowerCase().replace(/[\s,]/g, '');
        var keys = practiceKeys(rawKeys);
        check('focus-keys', focused && (!keys.length || Array.from(rawKeys).some(function (k) { return keys.indexOf(k) < 0; })),
          'Choose one to four different letters or digits.');
        check('lite-link', builderField('lite-link').value.trim() && !cfg.liteTurnIn, 'Check the Mailbox Lite link or clear it to collect files or codes.');
        check('wpm-goal', !builderField('wpm-goal').validity.valid, 'Choose a whole-number speed goal between 5 and 120.');
        check('acc-goal', !builderField('acc-goal').validity.valid, 'Choose an accuracy goal between 50 and 100 percent.');
        check('student', !!builderField('student').value.trim() && !cfg.student, 'Enter a code using letters or numbers, or leave this field blank.');
        var descriptions = {
          'next-lesson': 'Opens the next lesson or tier check for this learner.',
          'benchmark': 'One untimed check. Live speed and accuracy stay hidden. The learner sees the result after finishing.',
          'picture-words': 'Practice short words with picture cues.',
          'numpad': 'Enter numbers using the number pad.',
          'state-test': 'Practice writing with a keyboard.',
          'es-accents': 'Practice Spanish letters and accent marks.'
        };
        var detail = descriptions[task] || 'The learner can start, resume or choose an activity.';
        if (/^timed-/.test(task)) detail = 'A ' + task.slice(-1) + '-minute typing test. The timer starts with the first key.';
        if (custom || focused) detail = cfg.customText || 'Your practice text will appear here.';
        var options = [choice('layout'), choice('preset')];
        if (cfg.lang || cfg.drillLang) options.push('Menus in ' + (cfg.lang ? choice('lang') : choice('drill-lang')));
        if (cfg.drillLang) options.push(choice('drill-lang') + ' word bank');
        if (cfg.band && (task === 'benchmark' || /^timed-/.test(task))) options.push(choice('band'));
        if (task === 'benchmark') options.push(cfg.probeStyle === 'prose' ? 'Sentences' : 'Word list');
        if (cfg.errorMode) options.push(cfg.errorMode === 'flow' ? 'Keep going after mistakes' : 'Correct as you go');
        if (cfg.zen) options.push('Focus view');
        if (cfg.hideSpeed && task !== 'benchmark') options.push('Speed hidden');
        if (cfg.ruler) options.push('Reading ruler');
        if (cfg.dictation) options.push('Listen and type');
        if (cfg.readAhead) options.push('Read ahead');
        if (cfg.ghost && !cfg.hideSpeed) options.push('Pacer');
        if (cfg.switchScan) options.push('Switch scanning');
        if (cfg.wpmGoal) options.push(cfg.wpmGoal + ' WPM goal');
        if (cfg.accGoal) options.push(cfg.accGoal + '% accuracy goal');
        builderField('preview-task').textContent = (cfg.student ? cfg.student + ' · ' : '') + (cfg.customLabel || choice('autostart'));
        builderField('preview-text').textContent = detail;
        builderField('preview-options').textContent = options.join(' · ');
        builderField('preview-return').textContent = cfg.liteTurnIn ? 'Learners can send their result to the room or use a file or QR code.' : 'Learners can save their results or show a teacher QR code.';
        var includedEl = builderField('preview-included');
        if (includedEl) {
          var includedItems = [
            cfg.student
              ? hostText('host_link_code', 'learner code ({code})').replace('{code}', cfg.student)
              : hostText('host_link_class', 'class-wide link (no learner code)')
          ];
          if (custom && cfg.customText) {
            var rawCustomNorm = String((builderField('custom') || {}).value || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
            includedItems.push(rawCustomNorm.length > 500
              ? hostText('host_link_trimmed', 'custom text (shortened from {raw} to 500 characters)').replace('{raw}', String(rawCustomNorm.length))
              : hostText('host_link_text', 'custom text ({len} characters)').replace('{len}', String(cfg.customText.length)));
          } else if (focused && keys.length) {
            includedItems.push(hostText('host_link_keys', 'selected keys ({keys})').replace('{keys}', keys.join(', ').toUpperCase()));
          }
          if (cfg.preset || cfg.layout || cfg.lang || cfg.drillLang || cfg.errorMode || cfg.ruler || cfg.dictation || cfg.readAhead || cfg.hideSpeed || cfg.ghost || cfg.switchScan) {
            includedItems.push(hostText('host_link_supports', 'supports and settings'));
          }
          var goalParts = [];
          if (cfg.wpmGoal) goalParts.push(cfg.wpmGoal + ' WPM');
          if (cfg.accGoal) goalParts.push(cfg.accGoal + '%');
          if (goalParts.length) includedItems.push(hostText('host_link_goals', 'goals ({goals})').replace('{goals}', goalParts.join(', ')));
          if (cfg.liteTurnIn) includedItems.push(hostText('host_link_room', 'Mailbox Lite room link'));
          includedEl.textContent = hostText('host_link_included', 'Included in this link: {items}. Anyone with this link can read these fields.').replace('{items}', includedItems.join(' · '));
        }
        var warning = builderField('preview-warning');
        var message = errors.join(' ');
        if (warning.textContent !== message) warning.textContent = message;
        warning.hidden = !message;
        activeFile = !task || custom || focused ? cfg : null;
        var fileMessage = activeFile
          ? (cfg.customText ? 'The file uses the practice text above.' : 'The file uses a short practice passage for ' + (cfg.band ? choice('band') : 'grades 4–5') + '.') +
            ' It works offline with a physical or on-screen keyboard. It includes the layout, mistake setting and any targets. Use the link for the full set of supports. Return a file or copy a code.'
          : 'Use the link or QR code for this activity. To make an offline file, choose My words or passage, Selected keys or Student chooses.';
        builderField('file-note').textContent = fileMessage;
        if (downloadPacketBtn) downloadPacketBtn.disabled = !activeFile || !!message;
        [copyBtn, qrBtn, printSlipBtn, builderField('print-deskmat')].forEach(function (btn) { if (btn) btn.disabled = !!message; });
        if (projectBtn) {
          if (message) { projectBtn.removeAttribute('href'); projectBtn.setAttribute('aria-disabled', 'true'); }
          else projectBtn.removeAttribute('aria-disabled');
        }
        return !message;
      }
      var refresh = function () {
        var nextUrl = buildTeacherShareUrl();
        validSetup = previewAssignment(nextUrl);
        urlOut.value = validSetup ? nextUrl : '';
        if (typeof syncRoster === 'function') syncRoster();
        if (!validSetup) {
          if (qrHost) qrHost.textContent = '';
          if (qrBox) qrBox.hidden = true;
          if (qrBtn) { qrBtn.setAttribute('aria-pressed', 'false'); qrBtn.textContent = 'Show scannable QR'; }
          qrVisible = false;
          return false;
        }
        if (qrVisible) renderQr(nextUrl);
        if (projectBtn) {
          var classUrl = buildTeacherShareUrl('');
          var relStation = classUrl.replace(/^https?:\/\/[^/]+(?:\/.*\/|\/)/, '');
          if (!/^packets-typing\.html/.test(relStation)) relStation = 'packets-typing.html' + (classUrl.indexOf('#') >= 0 ? classUrl.slice(classUrl.indexOf('#')) : '');
          var autoSel = document.getElementById('tp-b-autostart');
          var autoLbl = (autoSel && autoSel.options && autoSel.selectedIndex > 0) ? ('Typing Practice — ' + autoSel.options[autoSel.selectedIndex].textContent) : 'Typing Practice — Classroom Station';
          projectBtn.setAttribute('href', 'packets-projector.html#station=' + encodeURIComponent(relStation) + '&title=' + encodeURIComponent(autoLbl));
        }
      };
      ['tp-b-student', 'tp-b-preset', 'tp-b-layout', 'tp-b-band', 'tp-b-drill-lang', 'tp-b-wpm-goal', 'tp-b-acc-goal', 'tp-b-autostart', 'tp-b-errormode', 'tp-b-custom', 'tp-b-custom-label', 'tp-b-focus-keys', 'tp-b-lang', 'tp-b-hide-speed', 'tp-b-lite-link', 'tp-b-zen', 'tp-b-ruler', 'tp-b-prose', 'tp-b-dictation', 'tp-b-readahead', 'tp-b-ghost', 'tp-b-switchscan'].forEach(function (id) {
        var node = document.getElementById(id);
        if (!node) return;
        node.addEventListener('input', refresh);
        node.addEventListener('change', refresh);
      });
      var rosterInput = document.getElementById('tp-b-roster');
      var rosterCountEl = document.getElementById('tp-b-roster-count');
      var rosterImportBtn = document.getElementById('tp-b-roster-import-btn');
      var rosterFileInput = document.getElementById('tp-b-roster-file');
      var printClassBtn = document.getElementById('tp-b-print-class');
      if (rosterInput && printClassBtn) {
        var syncRoster = function () {
          var codes = parseBatchRoster(rosterInput.value);
          printClassBtn.disabled = !validSetup || codes.length < 2;
          if (rosterCountEl) {
            rosterCountEl.textContent = codes.length >= 2
              ? ('Ready: ' + codes.length + ' unique code names — generates ' + codes.length + ' scannable zero-AI QR desk cards.')
              : 'Paste 2–40 code names (or import a .txt / .csv class list) to print scannable desk cards using the supports selected above.';
          }
        };
        rosterInput.addEventListener('input', syncRoster);
        if (rosterImportBtn && rosterFileInput) {
          rosterImportBtn.addEventListener('click', function () { rosterFileInput.click(); });
          rosterFileInput.addEventListener('change', function () {
            var file = rosterFileInput.files && rosterFileInput.files[0];
            if (!file) return;
            if (file.size > 512 * 1024) {
              showToast('Roster file is too large (max 512 KB).');
              rosterFileInput.value = '';
              return;
            }
            var reader = new FileReader();
            reader.onload = function () {
              var codes = parseBatchRoster(String(reader.result || ''));
              rosterInput.value = codes.join('\n');
              syncRoster();
              showToast(codes.length ? ('Loaded ' + codes.length + ' code names in memory (not saved to device).') : 'No readable code names found in that file.');
              rosterFileInput.value = '';
            };
            reader.readAsText(file);
          });
        }
        printClassBtn.addEventListener('click', function () {
          var codes = parseBatchRoster(rosterInput.value);
          if (!validSetup || codes.length < 2) return;
          ensureQrCrypto(function () {
            var html = buildBatchClassQrSheetHtml(codes, {
              preset: ((document.getElementById('tp-b-preset') || {}).value || '').trim(),
              layout: ((document.getElementById('tp-b-layout') || {}).value || '').trim()
            });
            window.StemLab.openSafePopup(html, 'typing-practice-class-qr-sheet.html', { features: 'width=860,height=780', autoPrint: true });
          });
        });
        syncRoster();
      }
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          if (refresh() === false) return;
          window.StemLab.writeClipboard(urlOut.value).then(function () {
            showToast('Zero-AI student Typing link copied.');
          }).catch(function () {
            urlOut.select();
            showToast('Link selected — press Ctrl+C / Cmd+C to copy.');
          });
        });
      }
      if (qrBtn && qrBox) {
        qrBtn.addEventListener('click', function () {
          qrVisible = !qrVisible;
          qrBtn.setAttribute('aria-pressed', qrVisible ? 'true' : 'false');
          qrBtn.textContent = qrVisible ? 'Hide QR' : 'Show scannable QR';
          qrBox.hidden = !qrVisible;
          refresh();
        });
      }
      if (printSlipBtn) {
        printSlipBtn.addEventListener('click', function () {
          refresh();
          var url = urlOut.value;
          var sVal = cleanStudentCode((document.getElementById('tp-b-student') || {}).value || '');
          var pVal = ((document.getElementById('tp-b-preset') || {}).value || '').trim();
          ensureQrCrypto(function (qrApi) {
            var qrData = '';
            try {
              if (qrApi && typeof qrApi.qrPngDataUrl === 'function') {
                var slipQr = qrApi.qrPngDataUrl(url, 5);
                qrData = typeof slipQr === 'string' ? slipQr : ((slipQr && slipQr.url) || '');
              }
            } catch (_) {}
            var slipHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
              '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' +
              '<title>Accessible Typing Practice — Student Launch Slip</title>' +
              '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:24px auto;padding:20px;color:#0f172a;border:2px solid #0f172a;border-radius:12px}h1{margin:0 0 6px;font-size:1.25rem}p{margin:6px 0;line-height:1.5;font-size:.95rem}.qr{margin:14px 0;text-align:center}.qr img{width:200px;height:200px;image-rendering:pixelated}.url{word-break:break-all;font-family:ui-monospace,monospace;font-size:.8rem;background:#f8fafc;padding:8px;border:1px solid #cbd5e1;border-radius:6px}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.url{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}</style>' +
              '</head><body><main><h1>Accessible Typing Practice</h1>' +
              '<p><strong>Runs without AI · No account needed</strong></p>' +
              (sVal ? ('<p><strong>Learner code:</strong> ' + escapeHtml(sVal) + '</p>') : '') +
              (pVal ? ('<p><strong>Preset supports:</strong> ' + escapeHtml(pVal) + '</p>') : '') +
              (qrData ? ('<div class="qr"><img src="' + qrData + '" alt="Scannable QR code"></div>') : '') +
              '<div class="url">' + escapeHtml(url) + '</div>' +
              '</main></body></html>';
            window.StemLab.openSafePopup(slipHtml, 'typing-practice-student-slip.html', { features: 'width=620,height=720', autoPrint: true });
          });
        });
      }
      var printDeskMatBtn = document.getElementById('tp-b-print-deskmat');
      if (printDeskMatBtn) {
        printDeskMatBtn.addEventListener('click', function () {
          refresh();
          var url = urlOut.value;
          var sVal = cleanStudentCode((document.getElementById('tp-b-student') || {}).value || '');
          var lVal = ((document.getElementById('tp-b-layout') || {}).value || '').trim() || 'qwerty-us';
          ensureQrCrypto(function (qrApi) {
            var qrData = '';
            try {
              if (qrApi && typeof qrApi.qrPngDataUrl === 'function') {
                var matQr = qrApi.qrPngDataUrl(url, 4);
                qrData = typeof matQr === 'string' ? matQr : ((matQr && matQr.url) || '');
              }
            } catch (_) {}
            var syncApi = window.AlloTypingPracticeHubSync;
            if (syncApi && typeof syncApi.buildDeskMatHtml === 'function') {
              var matHtml = syncApi.buildDeskMatHtml({ layout: lVal, studentName: sVal, qrDataUrl: qrData });
              window.StemLab.openSafePopup(matHtml, 'typing-desk-mat-' + lVal + '.html', { features: 'width=1060,height=740', autoPrint: true });
              showToast('Printable finger-zone desk mat ready.');
            }
          });
        });
      }
      if (downloadPacketBtn) {
        downloadPacketBtn.addEventListener('click', function () {
          if (refresh() === false || !activeFile) return;
          var sVal = activeFile.student;
          var html = buildStandaloneTakeHomeTypingHtml({
            student: sVal, preset: activeFile.preset, band: activeFile.band, layout: activeFile.layout,
            errorMode: activeFile.errorMode, wpmGoal: activeFile.wpmGoal, accGoal: activeFile.accGoal,
            text: activeFile.customText, title: activeFile.customLabel, hideSpeed: activeFile.hideSpeed
          });
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'typing_assignment_' + (sVal || 'student').replace(/[^a-z0-9_-]/gi, '_') + '_' + new Date().toISOString().slice(0, 10) + '.html';
          document.body.appendChild(a);
          a.click();
          if (a.parentNode) a.parentNode.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
          showToast('Saved self-contained offline typing packet (.html).');
        });
      }
      refresh();
    }
    wireTeacherBuilder();

    var liveTpState = initialToolState;
    var returnVersion = 0;
    function resultsToShare() {
      if (activeDemo) return {};
      var src = liveTpState || {};
      if (returnScope && returnScope.value === 'all') return src;
      // Keep previous attempts and their accumulated key timings out of single-drill files.
      return Object.assign({}, src, { sessions: (src.sessions || []).slice(-1), keyStats: null });
    }

    function resetReturns() {
      returnVersion++;
      closeTurninQr(false);
      if (returnScope) returnScope.value = 'latest';
      liteLastPayloadSig = '';
      liteLastSubmissionId = '';
      liteSending = false;
      setLiteStatus('');
    }

    function roomText(key, fallback) {
      return hostText(key, fallback).replace('{room}', function () { return activeLiteConfig.code; });
    }

    function roomAvailable() {
      return activeLiteConfig && !activeDemo && linkedStudent === activeLearner;
    }

    var activeLiteConfig = null;
    var liteSending = false;
    var liteLastPayloadSig = '';
    var liteLastSubmissionId = '';

    function setLiteStatus(msg, stateAttr) {
      if (!liteStatusEl) return;
      if (!msg) {
        liteStatusEl.hidden = true;
        liteStatusEl.textContent = '';
        liteStatusEl.removeAttribute('data-state');
        return;
      }
      liteStatusEl.hidden = false;
      liteStatusEl.textContent = msg;
      if (stateAttr) liteStatusEl.setAttribute('data-state', stateAttr);
      else liteStatusEl.removeAttribute('data-state');
    }

    function syncLiteTurninButton() {
      if (!liteTurninBtn) return;
      if (!roomAvailable()) {
        liteTurninBtn.hidden = true;
        return;
      }
      liteTurninBtn.hidden = false;
      liteTurninBtn.disabled = liteSending || !liveTpState.sessions || !liveTpState.sessions.length;
      if (returnScope) returnScope.disabled = liteSending;
      liteTurninBtn.textContent = liteSending
        ? roomText('host_sending', 'Sending · Room {room}…')
        : roomText('host_send', 'Send to teacher · Room {room}');
    }

    if (!launch.demo && launch.liteTurnIn) {
      var rawLiteFragment = '#lite-turnin=' + launch.liteTurnIn;
      ensureMailboxLite(function (liteApi) {
        if (!liteApi || typeof liteApi.parseStudentTurnInHash !== 'function') return;
        var parsedLite = liteApi.parseStudentTurnInHash(rawLiteFragment);
        if (!parsedLite) return;
        activeLiteConfig = parsedLite;
        syncLiteTurninButton();
        if (roomAvailable()) setLiteStatus(roomText('host_ready_room', 'Room {room} is ready. You choose when to send your results.'), 'ready');
      });
    }

    if (liteTurninBtn) {
      liteTurninBtn.addEventListener('click', function () {
        if (!roomAvailable() || liteSending) return;
        var version = returnVersion;
        var syncApi = window.AlloTypingPracticeHubSync;
        var payload = (syncApi && typeof syncApi.buildPacketsResultsPayload === 'function')
          ? syncApi.buildPacketsResultsPayload(resultsToShare())
          : null;
        if (!payload || !Array.isArray(payload.sessions) || !payload.sessions.length) {
          var noSessMsg = roomText('host_wait_room', 'Finish at least one typing drill before sending to Room {room}.');
          setLiteStatus(noSessMsg, 'ready');
          showToast(noSessMsg);
          return;
        }
        var jsonText = JSON.stringify(payload, null, 2);
        var studentSlug = String(payload.learner || 'student').replace(/[^a-z0-9_-]/gi, '_');
        var fileName = 'typing_results_' + studentSlug + '_' + new Date().toISOString().slice(0, 10) + '.json';
        var sig = JSON.stringify([activeLiteConfig.code, payload.learner, payload.sessions]);
        liteSending = true;
        syncLiteTurninButton();
        setLiteStatus(roomText('host_encrypting', 'Encrypting and sending results to Room {room}…'), 'sending');
        ensureMailboxLite(function (liteApi) {
          if (version !== returnVersion) return;
          if (!liteApi || typeof liteApi.sendStudentResult !== 'function') {
            liteSending = false;
            syncLiteTurninButton();
            var unavail = hostText('host_room_offline', 'Encrypted turn-in is unavailable offline. Use Save results or Show teacher QR instead.');
            setLiteStatus(unavail, 'error');
            showToast(unavail);
            return;
          }
          if (sig !== liteLastPayloadSig || !liteLastSubmissionId) {
            liteLastPayloadSig = sig;
            liteLastSubmissionId = typeof liteApi.generateSubmissionId === 'function' ? liteApi.generateSubmissionId() : ('sub-' + Date.now());
          }
          liteApi.sendStudentResult({
            endpoint: activeLiteConfig.endpoint,
            code: activeLiteConfig.code,
            roomKey: activeLiteConfig.roomKey,
            submissionId: liteLastSubmissionId,
            file: { name: fileName, type: 'application/json', text: jsonText }
          }).then(function (receipt) {
            if (version !== returnVersion) return;
            liteSending = false;
            syncLiteTurninButton();
            if (!receipt || !receipt.ok) {
              throw new Error('The room did not confirm this return.');
            }
            var okMsg = roomText('host_room_receipt', 'Sent encrypted results to Room {room} ({count} completed). Keep a local copy until your teacher confirms.').replace('{count}', String(payload.sessions.length));
            setLiteStatus(okMsg, 'sent');
            showToast(roomText('host_sent_room', 'Sent to Room {room}.'));
          }).catch(function (err) {
            if (version !== returnVersion) return;
            liteSending = false;
            syncLiteTurninButton();
            var errMsg = roomText('host_retry_room', 'Room {room} did not confirm your results. Try sending again, save your results or show the QR code.');
            setLiteStatus(errMsg, 'error');
            showToast(hostText('host_retry_short', 'Turn-in not confirmed. Try again.'));
          });
        });
      });
    }

    // A lesson may request voice. Quiet mode and an explicit off setting take priority.
    var deviceVoice = makeDeviceTTS();
    function voiceBlockMessage() {
      if (isSrQuiet()) return hostText('host_voice_quiet', 'Screen reader mode has turned voice off.');
      if (!deviceVoice) return hostText('host_voice_none', 'Voice is unavailable on this device. You can keep typing.');
      return '';
    }
    var hostLanguage;
    // A lesson can supply the initial labels for its own reading controls.
    // Keep explicit Packets language choices, including right-to-left layouts.
    // Opening a link must never save its menu language as a device preference.
    var comfort = window.AlloPacketUdl;
    var comfortBar = document.querySelector('.tp-practice-options #udl-comfort-bar');
    var comfortSelect = comfortBar && comfortBar.querySelector('#udl-comfort-lang');
    var followMenu = !!(comfortSelect && comfort && comfort.getI18n && comfort.getLang && comfort.getLang() === 'en');
    if (followMenu) {
      try { followMenu = !JSON.parse(window.localStorage.getItem(comfort.STORAGE_KEY) || '{}').lang; } catch (_) {}
      comfortSelect.addEventListener('change', function () { followMenu = false; }, true);
    }
    if (followMenu) window.addEventListener('alloflow-udl-change', labelReadingControls);
    function labelReadingControls() {
      if (!comfortSelect) return;
      var localOption = comfortSelect.querySelector('[data-tp-lesson-language]');
      var local = followMenu && hostLanguage && comfort.getLang() === 'en';
      var code = local ? hostLanguage : null;
      if (localOption && code !== 'de') localOption.remove();
      if (!local) return;
      var pack = comfort.getI18n(code);
      if (code === 'de' && pack.code !== 'de') {
        // The shared picker offers German only if its own catalog includes
        // it. Show the current lesson language without changing that catalog.
        pack = { code: 'de', summary: 'Lesekomfort', large: 'Größere Schrift', spacing: 'Mehr Abstand',
          warm: 'Warmer Hintergrund', font: 'Gut lesbare Schrift', hc: 'Hoher Kontrast', reset: 'Zurücksetzen',
          langLabel: 'Sprache', slow: 'Langsamere Stimme', srQuiet: 'Screenreader (Ton aus)' };
        if (!localOption) {
          localOption = document.createElement('option');
          localOption.setAttribute('data-tp-lesson-language', '');
          localOption.disabled = true;
          localOption.value = 'de';
          localOption.lang = 'de';
          localOption.textContent = 'Deutsch';
          comfortSelect.appendChild(localOption);
        }
      }
      var set = function (selector, label) {
        var node = comfortBar.querySelector(selector);
        if (node && label) node.textContent = label;
      };
      comfortBar.lang = pack.code;
      comfortBar.setAttribute('data-udl-lang', pack.code);
      set('.udl-comfort-title', pack.summary);
      set('.udl-comfort-cue', pack.code === 'en' ? '0.85× voice · ' + comfortSelect.options.length + ' languages'
        : pack.slow + ' · ' + pack.langLabel + ' (' + comfortSelect.options.length + ')');
      var row = comfortBar.querySelector('.udl-comfort-row');
      if (row) row.setAttribute('aria-label', pack.summary);
      comfortBar.querySelectorAll('[data-udl-toggle]').forEach(function (button) {
        var title = pack[button.getAttribute('data-udl-toggle')];
        if (title) button.textContent = title;
      });
      set('[data-udl-reset]', pack.reset);
      set('.udl-comfort-lang-label', pack.langLabel);
      comfortSelect.value = pack.code;
    }
    function hostText(key, fallback) {
      return key.indexOf('.') < 0 ? learnerText(key, fallback, hostLanguage || launch.lang)
        : translateTypingChrome(key, fallback, hostLanguage);
    }
    function translateLearnerControls(lang) {
      if (hostLanguage === lang) return;
      hostLanguage = lang;
      function label(node, key, fallback) {
        if (node) node.textContent = hostText(key, fallback);
      }
      function translatePagePart(selector, key) {
        document.querySelectorAll(selector).forEach(function (el) {
          if (!el.hasAttribute('data-tp-original')) el.setAttribute('data-tp-original', el.textContent);
          el.lang = lang;
          label(el, key, el.getAttribute('data-tp-original'));
        });
      }
      // The shared menu entries and technical disclosures retain their own
      // language. Give the learner the same labels at both ends of the page.
      translatePagePart('.top-menu > summary', 'host_top_menu');
      translatePagePart('.tp-results-link', 'host_results_link');
      var resultsLink = document.querySelector('.tp-results-link');
      if (resultsLink) resultsLink.setAttribute('aria-label', hostText('host_add_results', 'Add up results'));
      translatePagePart('.proof-line', 'host_proof');
      translatePagePart('.proof-open-closed', 'host_proof_open');
      translatePagePart('.proof-open-opened', 'host_proof_close');
      translatePagePart('[data-tp-proof="save"]', 'host_proof_save');
      translatePagePart('[data-tp-proof="school"]', 'host_proof_school');
      translatePagePart('[data-tp-proof="voice"]', 'host_proof_voice');
      translatePagePart('.tp-after', 'host_after');
      translatePagePart('#tp-foot-file', 'host_file');
      translatePagePart('.tp-or', 'host_or');
      translatePagePart('#tp-foot-qr', 'host_qr');
      translatePagePart('.tp-private', 'host_private');
      translatePagePart('.tp-educators', 'host_educators');
      translatePagePart('.tp-standalone-footer-note a[href="packets-results.html"]', 'host_add_results');
      translatePagePart('.tp-standalone-footer-note a[href="packets-district-console.html"]', 'host_track_class');
      translatePagePart('.tp-standalone-footer-note a[href="packets-typing-vpat.html"]', 'host_accessibility');
      var teacher = document.getElementById('tp-teacher-title');
      if (teacher) {
        teacher.closest('summary').lang = lang;
        label(teacher, 'host_teachers', 'Teacher tools');
        var action = teacher.parentNode.querySelector('.tp-teacher-action');
        if (action) action.textContent = ' · ' + hostText('host_assign', 'Assign practice');
      }
      labelReadingControls();
      var dialog = document.getElementById('tp-switch-dialog');
      [rootEl, hostBar, dialog, turninQrPanel, liteStatusEl, voiceNote, document.getElementById('tp-toast-region')].forEach(function (el) {
        if (el) el.setAttribute('lang', lang);
      });
      if (hostBar) hostBar.setAttribute('aria-label', hostText('host_active_controls', 'Standalone Typing Practice session controls'));
      if (hostMoreMenu) {
        label(hostMoreMenu.querySelector('summary'), 'host_more', 'More');
        hostMoreMenu.querySelector('[role="group"]').setAttribute('aria-label', hostText('host_more_controls', 'Additional session tools'));
      }
      label(hubPill, 'host_hub_ready', 'District Hub connected');
      label(voiceNote, 'host_voice_info', 'Read-aloud uses device voices. Some use an online service. Turn voice off if your school requires offline voices.');
      label(turninBtn, 'host_file', 'Save results');
      if (turninBtn) turninBtn.title = hostText('host_scope_title', 'Save results as a JSON file');
      label(turninQrBtn, 'host_qr', 'Show teacher QR');
      label(switchBtn, 'host_switch', 'Switch student');
      label(backupBtn, 'host_backup', 'Save backup');
      label(restoreBtn, 'host_restore', 'Load backup');
      label(demoBtn, 'host_demo', 'Sample demo');
      label(exitSampleBtn, 'host_exit_sample', 'Exit sample');
      if (offlineBtn && !offlineBtn.disabled) label(offlineBtn, 'host_offline', 'Save offline');
      if (returnScope) {
        label(returnScope.options[0], 'host_latest', 'Latest drill');
        returnScope.setAttribute('aria-label', hostText('host_scope', 'Results to share'));
      }
      label(document.getElementById('tp-switch-dialog-title'), 'host_change_title', 'Switch student on this device');
      label(document.getElementById('tp-switch-dialog-desc'), 'host_switch_help', 'Enter your learner code on this device. Leave it blank to return to local practice.');
      label(document.querySelector('label[for="tp-switch-input"]'), 'host_student_code', 'Learner code name');
      label(document.getElementById('tp-switch-confirm'), 'host_switch', 'Switch learner');
      label(document.getElementById('tp-switch-cancel'), 'host_cancel', 'Cancel');
      label(document.getElementById('tp-turnin-qr-title'), 'stem.typingpractice.turnin_qr_hold_up', 'Show this QR code to your teacher');
      label(document.querySelector('.tp-turnin-qr-note'), 'host_qr_hint', 'Hold the screen steady while your teacher scans. This code is made on your device.');
      label(turninQrCopy, 'host_copy', 'Copy code');
      label(turninQrClose, 'host_close', 'Close QR');
      if (turninQrHost) turninQrHost.setAttribute('aria-label', hostText('host_student_return', 'Student Typing Practice result QR code'));
    }

    function syncHostBar(studentCode, zenOn, ttsOn, sessionCount, sample, lang) {
      translateLearnerControls(lang || 'en');
      activeDemo = !!sample;
      activeLearner = studentCode;
      syncLiteTurninButton();
      if (builderBox) builderBox.hidden = !!zenOn || activeDemo;
      if (exitSampleBtn) exitSampleBtn.hidden = !activeDemo;
      if (backupBtn) backupBtn.hidden = activeDemo;
      if (restoreBtn) restoreBtn.hidden = activeDemo;
      if (learnerPill) {
        learnerPill.textContent = activeDemo ? hostText('host_sample', 'Sample learner · Changes are temporary') : studentCode
          ? (hostText('host_learner', 'Learner') + ' · ' + studentCode + ' · ' + hostText('host_device', 'Local device'))
          : hostText('host_local', 'Local practice · No account');
      }
      var hubReady = !activeDemo && hubConnected && linkedStudent === studentCode;
      if (hubPill) hubPill.hidden = !hubReady;
      if (hostBar) hostBar.setAttribute('data-hub-ready', hubReady ? 'true' : 'false');
      if (zenBtn) {
        zenBtn.setAttribute('aria-pressed', zenOn ? 'true' : 'false');
        zenBtn.textContent = zenOn ? hostText('host_focus_on', 'Focus on') : hostText('host_focus', 'Focus');
        zenBtn.title = hostText('host_focus', 'Focus view');
      }
      if (ttsBtn) {
        ttsBtn.setAttribute('aria-pressed', ttsOn ? 'true' : 'false');
        ttsBtn.textContent = ttsOn ? hostText('host_voice_on', 'Voice on') : hostText('host_voice_off', 'Voice off');
        var blockedVoice = voiceBlockMessage();
        ttsBtn.title = blockedVoice || hostText('host_voice', 'Device voice');
        if (blockedVoice) ttsBtn.setAttribute('aria-description', blockedVoice);
        else ttsBtn.removeAttribute('aria-description');
      }
      var count = activeDemo ? 0 : Math.max(0, Number(sessionCount) || 0);
      if (returnScope) {
        returnScope.hidden = count < 2;
        returnScope.disabled = liteSending;
        if (count < 2) returnScope.value = 'latest';
        returnScope.options[1].textContent = hostText('host_all', 'All {n} drills').replace('{n}', count);
      }
      if (turninBtn) turninBtn.hidden = count < 1;
      if (turninQrBtn) turninQrBtn.hidden = count < 1;
      if (!count) closeTurninQr(false);
      if (demoBtn) demoBtn.hidden = !!zenOn || activeDemo;
      if (voiceNote) {
        voiceNote.hidden = !ttsOn;
      }
    }

    if (turninBtn) {
      turninBtn.addEventListener('click', function () {
        if (window.AlloTypingPracticeHubSync && typeof window.AlloTypingPracticeHubSync.downloadPacketsResultsJSON === 'function') {
          var success = window.AlloTypingPracticeHubSync.downloadPacketsResultsJSON(resultsToShare(), null, function () {});
          showToast(success ? hostText('host_result_start', 'Your teacher results download has started.')
            : hostText('host_result_retry', 'Could not save your results. Try again or show the QR code.'));
        }
      });
    }
    function openDialog(panel) {
      panel.hidden = false;
      if (panel.showModal) panel.showModal();
      else panel.setAttribute('open', '');
    }
    function hideDialog(panel) {
      if (panel.close && panel.open) panel.close();
      else panel.removeAttribute('open');
      panel.hidden = true;
    }
    function keepDialogFocus(ev, first, last) {
      if (ev.key !== 'Tab') return;
      if (ev.shiftKey ? ev.target === first : ev.target === last) {
        ev.preventDefault();
        (ev.shiftKey ? last : first).focus();
      }
    }
    var latestTurnInCompactJson = '';
    function closeTurninQr(restoreFocus) {
      if (!turninQrPanel || turninQrPanel.hidden) return;
      hideDialog(turninQrPanel);
      latestTurnInCompactJson = '';
      if (turninQrHost) turninQrHost.textContent = '';
      if (turninQrStudentCode) turninQrStudentCode.textContent = '';
      if (turninQrSummary) turninQrSummary.textContent = '';
      if (turninQrBtn) {
        turninQrBtn.setAttribute('aria-pressed', 'false');
        if (restoreFocus) {
          try { turninQrBtn.focus(); } catch (_) {}
        }
      }
    }
    if (turninQrBtn && turninQrPanel && turninQrHost) {
      turninQrBtn.addEventListener('click', function () {
        var opening = turninQrPanel.hidden;
        if (!opening) {
          closeTurninQr(false);
          return;
        }
        if (activeDemo || turninQrBtn.hidden) return;
        openDialog(turninQrPanel);
        turninQrBtn.setAttribute('aria-pressed', 'true');
        var compact = buildTurnInQrPayload(resultsToShare());
        var displayedCode = JSON.stringify(compact);
        latestTurnInCompactJson = displayedCode;
        turninQrHost.textContent = '';
        if (turninQrStudentCode) {
          turninQrStudentCode.textContent = compact.s;
        }
        if (turninQrSummary) {
          var speed = compact.mc ? compact.w + ' ' + hostText('stem.typingpractice.metric_wpm', 'WPM') : hostText('host_practice_only', 'Practice only');
          var history = compact.n > 1 ? ' · ' + hostText('host_summary', 'Summary of {n} drills').replace('{n}', compact.n) : '';
          turninQrSummary.textContent = hostText('host_latest', 'Latest drill') + ' · ' + speed + ' · ' + hostText('stem.typingpractice.metric_accuracy', 'Accuracy') + ' ' + compact.la + '%' + history;
        }
        try {
          var focusTarget = turninQrClose || turninQrCopy || turninQrPanel;
          if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
        } catch (_) {}
        ensureQrCrypto(function (qrApi) {
          if (turninQrPanel.hidden || !turninQrHost || displayedCode !== latestTurnInCompactJson) return;
          turninQrHost.textContent = '';
          try {
            if (qrApi && typeof qrApi.qrPngDataUrl === 'function') {
              var qrRes = qrApi.qrPngDataUrl(latestTurnInCompactJson, 6);
              var dataUrl = typeof qrRes === 'string' ? qrRes : ((qrRes && qrRes.url) || '');
              if (dataUrl) {
                var img = document.createElement('img');
                img.src = dataUrl;
                img.alt = hostText('host_student_return', 'Turn-in QR code') + ' · ' + compact.s;
                turninQrHost.appendChild(img);
                return;
              }
            }
            throw new Error('QR unavailable');
          } catch (_) {
            turninQrHost.textContent = hostText('host_qr_error', 'Could not create the QR code. Choose Copy code or Save results.');
          }
        });
      });
    }
    if (turninQrCopy) {
      turninQrCopy.addEventListener('click', function () {
        if (!latestTurnInCompactJson || !turninQrPanel || turninQrPanel.hidden) return;
        var version = returnVersion;
        window.StemLab.writeClipboard(latestTurnInCompactJson).then(function () {
          if (version === returnVersion) showToast(hostText('host_copy_ok', 'Code copied. Share it with your teacher.'));
        }).catch(function () {
          if (version === returnVersion) showToast(hostText('host_copy_error', 'Could not copy the code. Choose Save results.'));
        });
      });
    }
    if (turninQrClose && turninQrPanel) {
      turninQrClose.addEventListener('click', function () {
        closeTurninQr(true);
      });
    }
    if (turninQrPanel) {
      turninQrPanel.addEventListener('cancel', function (ev) {
        ev.preventDefault();
        closeTurninQr(true);
      });
      turninQrPanel.addEventListener('keydown', function (ev) {
        if (turninQrPanel.hidden) return;
        keepDialogFocus(ev, turninQrCopy, turninQrClose);
        if (ev.key === 'Escape') {
          ev.preventDefault();
          closeTurninQr(true);
        }
      });
    }
    if (returnScope) returnScope.addEventListener('change', function () {
      closeTurninQr(false);
      if (roomAvailable() && !liteSending) setLiteStatus('');
    });
    var hostMoreMenu = typeof document !== 'undefined' ? document.getElementById('tp-host-more-menu') : null;
    if (hostMoreMenu) {
      document.addEventListener('keydown', function (ev) {
        if (ev && ev.key === 'Escape' && hostMoreMenu.open) {
          ev.preventDefault();
          hostMoreMenu.open = false;
          var moreSum = hostMoreMenu.querySelector('summary');
          if (moreSum && typeof moreSum.focus === 'function') { try { moreSum.focus(); } catch (_) {} }
        }
      });
      document.addEventListener('click', function (ev) {
        if (hostMoreMenu.open && ev && ev.target && !hostMoreMenu.contains(ev.target)) {
          hostMoreMenu.open = false;
        }
      });
    }

    syncHostBar(activeStudent, launch.zen, launch.tts && !voiceBlockMessage(), Array.isArray(initialToolState.sessions) ? initialToolState.sessions.length : 0, launch.demo);

    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;

    function TypingLearner(props) {
      return window.StemLab.renderTool('typingPractice', props.ctx);
    }

    function StandaloneTypingHost() {
      var studentTuple = useState(activeStudent);
      var currentStudent = studentTuple[0], setCurrentStudent = studentTuple[1];

      var toolDataTuple = useState(function () {
        return { typingPractice: initialToolState };
      });
      var toolData = toolDataTuple[0], setToolDataState = toolDataTuple[1];

      // Remount on a same-code restore too. A pending drill, dialog or
      // completion callback belongs to the previous copy of the record.
      var restored = useState(0);
      var demoTuple = useState(!!launch.demo);
      var inDemo = demoTuple[0], setInDemo = demoTuple[1];
      var saveTuple = useState(initialSave);
      var saveStatus = saveTuple[0], setSaveStatus = saveTuple[1];
      var zenTuple = useState(launch.zen);
      var zenOn = zenTuple[0], setZenOn = zenTuple[1];

      var quietVoice = useState(isSrQuiet);
      var ttsTuple = useState(!!(launch.tts && deviceVoice && !quietVoice[0]));
      var ttsOn = ttsTuple[0], setTtsOn = ttsTuple[1];

      var readHostShellTheme = function () {
        try {
          var root = document.documentElement;
          var dt = String((root && (root.getAttribute('data-theme') || root.getAttribute('data-packets-theme'))) || '').toLowerCase();
          var rt = String((root && root.getAttribute('data-reading-theme')) || '').toLowerCase();
          var udlHc = !!(root && root.getAttribute('data-udl-hc') === '1');
          var udlWarm = !!(root && root.getAttribute('data-udl-warm') === '1');
          var cls = root && root.classList;
          if (udlHc || dt === 'contrast' || dt === 'high-contrast' || rt === 'highcontrast' || rt === 'contrast' || (cls && cls.contains('theme-contrast'))) {
            return 'contrast';
          }
          if (dt === 'dark' || dt === 'dim' || rt === 'dark' || (cls && (cls.contains('theme-dark') || cls.contains('dark')))) {
            return 'dark';
          }
          var hashRaw = String((window.location && window.location.hash) || '').replace(/^#/, '');
          if (hashRaw) {
            var hp = new URLSearchParams(hashRaw);
            var ht = String(hp.get('theme') || '').toLowerCase();
            if (ht === 'contrast' || ht === 'high-contrast') return 'contrast';
            if (ht === 'dark' || ht === 'dim') return 'dark';
            if (ht === 'light' || ht === 'warm' || ht === 'sepia') return 'light';
          }
          var explicitLight = udlWarm || dt === 'light' || dt === 'warm' || dt === 'sepia' || rt === 'default' || rt === 'warm' || rt === 'sepia';
          if (!explicitLight && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
          }
        } catch (_) {}
        return 'light';
      };

      var hostThemeTuple = useState(readHostShellTheme);
      var hostShellTheme = hostThemeTuple[0], setHostShellTheme = hostThemeTuple[1];

      useEffect(function () {
        var syncTheme = function () {
          setHostShellTheme(readHostShellTheme());
        };
        var mo = null;
        if (typeof MutationObserver !== 'undefined' && document.documentElement) {
          mo = new MutationObserver(syncTheme);
          mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-packets-theme', 'data-reading-theme', 'data-udl-hc', 'data-udl-warm', 'class'] });
        }
        var darkMq = null;
        try {
          if (window.matchMedia) {
            darkMq = window.matchMedia('(prefers-color-scheme: dark)');
            if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', syncTheme);
          }
        } catch (_) {}
        window.addEventListener('hashchange', syncTheme);
        syncTheme();
        return function () {
          if (mo) mo.disconnect();
          try { if (darkMq && darkMq.removeEventListener) darkMq.removeEventListener('change', syncTheme); } catch (_) {}
          window.removeEventListener('hashchange', syncTheme);
        };
      }, []);

      // Save once per committed update. Never write the sample learner into a real slot.
      React.useLayoutEffect(function () {
        liveTpState = toolData.typingPractice || {};
        var saved = !inDemo && saveStoredState(currentStudent, liveTpState);
        setSaveStatus(inDemo ? 'demo' : saved ? 'device' : activeSave && activeSave.conflict ? 'conflict' : 'failed');
      }, [toolData, currentStudent, inDemo]);
      var setToolData = setToolDataState;

      var updateField = function (toolId, key, val) {
        setToolData(function (prev) {
          var base = (prev && typeof prev === 'object') ? prev : {};
          var cur = Object.assign({}, base[toolId] || {});
          cur[key] = val;
          var next = Object.assign({}, base);
          next[toolId] = cur;
          return next;
        });
      };

      var updateMulti = function (toolId, obj) {
        setToolData(function (prev) {
          var base = (prev && typeof prev === 'object') ? prev : {};
          var cur = Object.assign({}, base[toolId] || {}, obj || {});
          var next = Object.assign({}, base);
          next[toolId] = cur;
          return next;
        });
      };

      var activeUiLang = (function () {
        if (launch.lang === 'es' || launch.lang === 'fr' || launch.lang === 'de' || launch.lang === 'en') {
          return launch.lang;
        }
        var stateDrillLang = toolData && toolData.typingPractice && toolData.typingPractice.drillLanguage;
        var cand = stateDrillLang || launch.drillLang || 'en';
        return (cand === 'es' || cand === 'fr' || cand === 'de') ? cand : 'en';
      })();

      var currentSessions = toolData && toolData.typingPractice && toolData.typingPractice.sessions;
      var sessionCount = Array.isArray(currentSessions) ? currentSessions.length : 0;
      var tail = sessionCount ? currentSessions[sessionCount - 1] : null;
      var batch = sessionCount + '/' + (tail && tail.date || '');
      var previousBatch = React.useRef(batch);

      React.useLayoutEffect(function () {
        // A decision to share history applies only to this set of results.
        // The latest session can change even when the history has reached 200.
        if (previousBatch.current !== batch) {
          previousBatch.current = batch;
          resetReturns();
        }
        syncHostBar(currentStudent, zenOn, ttsOn, sessionCount, inDemo, activeUiLang);
      }, [currentStudent, zenOn, ttsOn, quietVoice[0], sessionCount, batch, inDemo, activeUiLang]);

      useEffect(function () {
        var onZenClick = function () { setZenOn(function (v) { return !v; }); };
        var onTtsClick = function () {
          var message = voiceBlockMessage();
          if (message) {
            showToast(message);
            return;
          }
          setTtsOn(function (v) {
            var next = !v;
            if (!next && typeof window.speechSynthesis !== 'undefined') {
              try { window.speechSynthesis.cancel(); } catch (_) {}
            }
            return next;
          });
        };
        var clearAssignment = function () {
          // Do not carry a voice request over to the next learner.
          setTtsOn(false);
          var region = document.getElementById('tp-toast-region');
          if (region) region.textContent = '';
          if (window.location.hash && window.history && window.history.replaceState) {
            try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
          }
          resetReturns();
        };
        var switchDialog = document.getElementById('tp-switch-dialog');
        var switchForm = document.getElementById('tp-switch-form');
        var switchInput = document.getElementById('tp-switch-input');
        var switchConfirm = document.getElementById('tp-switch-confirm');
        var switchCancel = document.getElementById('tp-switch-cancel');
        var closeSwitchDialog = function (returnFocus) {
          if (switchDialog) hideDialog(switchDialog);
          var target = hostMoreMenu && !hostMoreMenu.open ? hostMoreMenu.querySelector('summary') : switchBtn;
          if (returnFocus && target && typeof target.focus === 'function') {
            try { target.focus(); } catch (_) {}
          }
        };
        var applyStudentSwitch = function (rawEntered) {
          var nextCode = cleanStudentCode(rawEntered);
          try {
            if (nextCode) window.sessionStorage.setItem(ACTIVE_STUDENT_KEY, nextCode);
            else window.sessionStorage.removeItem(ACTIVE_STUDENT_KEY);
          } catch (_) {}
          var loaded = loadStoredState(nextCode);
          if (nextCode && !loaded.studentName) loaded.studentName = nextCode;
          liveTpState = loaded;
          clearAssignment();
          setInDemo(false);
          setCurrentStudent(nextCode);
          setToolDataState({ typingPractice: loaded });
          showToast(nextCode ? hostText('host_switched', 'Switched to {learner} on this device.').replace('{learner}', nextCode) : hostText('host_default', 'Switched to default local practice.'));
        };
        var onSwitchClick = function () {
          if (switchDialog && switchInput) {
            var moreMenu = document.getElementById('tp-host-more-menu');
            if (moreMenu && moreMenu.open) moreMenu.open = false;
            switchInput.value = currentStudent || '';
            openDialog(switchDialog);
            try { switchInput.focus(); switchInput.select(); } catch (_) {}
            return;
          }
          applyStudentSwitch('');
        };
        var onSwitchSubmit = function (ev) {
          if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
          var val = switchInput ? switchInput.value : '';
          closeSwitchDialog(true);
          applyStudentSwitch(val);
        };
        var onSwitchCancel = function (ev) {
          if (ev) ev.preventDefault();
          closeSwitchDialog(true);
        };
        var onSwitchKeyDown = function (ev) {
          if (!ev || !switchDialog || switchDialog.hidden) return;
          keepDialogFocus(ev, switchInput, switchCancel);
          if (ev.key === 'Escape') {
            ev.preventDefault();
            closeSwitchDialog(true);
          } else if (ev.key === 'Enter' && ev.target === switchInput) {
            onSwitchSubmit(ev);
          }
        };
        var onBackupClick = function () {
          var payload = {
            kind: 'alloflow-typing-backup',
            schemaVersion: 1,
            exportedAt: new Date().toISOString(),
            student: currentStudent || (liveTpState && liveTpState.studentName) || '',
            state: liveTpState || {}
          };
          try {
            window.AlloTypingPracticeHubSync.downloadTypingBackup(payload, payload.student);
            showToast(hostText('backup_created', 'Private backup download started. Keep the file safe.'));
          } catch (error) {
            showToast(error instanceof RangeError ? hostText('backup_size', 'The backup exceeds 5 MB. Keep this tab open. You can still download your results.') : hostText('backup_failed', 'Couldn’t download the backup. Keep this tab open and try again.'));
          }
        };
        var restoreRequest = 0;
        var onRestoreClick = function () {
          if (restoreFile) restoreFile.click();
        };
        var onRestoreFileChange = function () {
          var file = restoreFile && restoreFile.files && restoreFile.files[0];
          if (!file) return;
          var request = ++restoreRequest;
          restoreFile.value = '';
          var invalid = function () {
            if (request === restoreRequest) showToast(hostText('backup_pick', 'Choose a private Typing Practice backup up to 5 MB. A results file cannot restore your work.'));
          };
          if (file.size > 5 * 1024 * 1024) { invalid(); return; }
          var fr = new FileReader();
          fr.onerror = invalid;
          fr.onload = function () {
            if (activeDemo || activeLearner !== currentStudent || request !== restoreRequest) return;
            var raw = String(fr.result || '');
            if (raw.length > 5000000) { invalid(); return; }
            var parsed = safeJsonParse(raw, null);
            var backup;
            try { backup = window.AlloTypingPracticeHubSync.readTypingBackup(parsed); }
            catch (_) { invalid(); return; }
            var nextState = backup.state;
            // A workspace backup may carry a display name rather than a Packets code.
            // Keep the current destination unless the Packets file specified a code.
            var targetCode = cleanStudentCode(backup.packets && (parsed.student || nextState.studentName) || currentStudent);
            var existing = readPracticeRecord(targetCode);
            var label = targetCode || hostText('host_local', 'Local practice');
            var question = existing.raw != null
              ? hostText('host_replace', 'Replace saved typing progress for {learner} on this device with the backup?')
              : hostText('host_open', 'Open this backup for {learner}?');
            var preview = question.replace('{learner}', label) + '\n' +
              hostText('host_count', 'Completed sessions · {count}').replace('{count}', String(backup.summary.sessions));
            if (nextState.interruptedDrill) preview += '\n' + hostText('host_draft', 'Includes an unfinished drill.');
            if (!window.confirm(preview)) return;
            // Only an explicitly confirmed restore may replace an unreadable save.
            if (existing.raw != null) existing.readable = true;
            delete existing.state;
            activeSave = existing;
            nextState.studentName = targetCode;
            try {
              if (targetCode) window.sessionStorage.setItem(ACTIVE_STUDENT_KEY, targetCode);
              else window.sessionStorage.removeItem(ACTIVE_STUDENT_KEY);
            } catch (_) {}
            var restoredToDevice = saveStoredState(targetCode, nextState);
            setInDemo(false);
            liveTpState = nextState;
            clearAssignment();
            setCurrentStudent(targetCode);
            setToolDataState({ typingPractice: nextState });
            restored[1](function (revision) { return revision + 1; });
            showToast(!restoredToDevice ? hostText('host_in_memory', 'Opened in this tab only. Keep your backup file.')
              : hostText('host_restored', 'Restored progress for {learner} on this device.').replace('{learner}', label));
          };
          fr.readAsText(file);
        };
        var onDemoClick = function () {
          var demoState = buildDemoTypingState();
          liveTpState = demoState;
          previousStudent = currentStudent;
          setTtsOn(false);
          resetReturns();
          if (hostMoreMenu) hostMoreMenu.open = false;
          setInDemo(true);
          setCurrentStudent('DemoRiverJay');
          setToolDataState({ typingPractice: demoState });
          showToast(hostText('host_try_sample', 'Exploring a sample learner. Exit sample to return to your work.'));
        };
        if (zenBtn) zenBtn.addEventListener('click', onZenClick);
        if (ttsBtn) ttsBtn.addEventListener('click', onTtsClick);
        if (backupBtn) backupBtn.addEventListener('click', onBackupClick);
        if (restoreBtn) restoreBtn.addEventListener('click', onRestoreClick);
        if (restoreFile) restoreFile.addEventListener('change', onRestoreFileChange);
        var onExitSample = function () { applyStudentSwitch(previousStudent); };
        if (demoBtn) demoBtn.addEventListener('click', onDemoClick);
        if (exitSampleBtn) exitSampleBtn.addEventListener('click', onExitSample);
        if (switchBtn) switchBtn.addEventListener('click', onSwitchClick);
        if (switchForm) switchForm.addEventListener('submit', onSwitchSubmit);
        if (switchConfirm) switchConfirm.addEventListener('click', onSwitchSubmit);
        if (switchCancel) switchCancel.addEventListener('click', onSwitchCancel);
        if (switchDialog) switchDialog.addEventListener('keydown', onSwitchKeyDown);
        if (switchDialog) switchDialog.addEventListener('cancel', onSwitchCancel);
        var onUdlSrQuiet = function () {
          quietVoice[1](isSrQuiet());

          if (isSrQuiet()) {
            setTtsOn(false);
            if (typeof window.speechSynthesis !== 'undefined') {
              try { window.speechSynthesis.cancel(); } catch (_) {}
            }
          }
        };
        if (isSrQuiet()) onUdlSrQuiet();
        window.addEventListener('alloflow:udl-change', onUdlSrQuiet);
        window.addEventListener('alloflow-udl-change', onUdlSrQuiet);
        return function () {
          window.removeEventListener('alloflow:udl-change', onUdlSrQuiet);
          window.removeEventListener('alloflow-udl-change', onUdlSrQuiet);
          if (zenBtn) zenBtn.removeEventListener('click', onZenClick);
          if (ttsBtn) ttsBtn.removeEventListener('click', onTtsClick);
          if (backupBtn) backupBtn.removeEventListener('click', onBackupClick);
          if (restoreBtn) restoreBtn.removeEventListener('click', onRestoreClick);
          restoreRequest++;
          if (restoreFile) restoreFile.removeEventListener('change', onRestoreFileChange);
          if (demoBtn) demoBtn.removeEventListener('click', onDemoClick);
        if (exitSampleBtn) exitSampleBtn.removeEventListener('click', onExitSample);
          if (switchBtn) switchBtn.removeEventListener('click', onSwitchClick);
          if (switchForm) switchForm.removeEventListener('submit', onSwitchSubmit);
          if (switchConfirm) switchConfirm.removeEventListener('click', onSwitchSubmit);
          if (switchCancel) switchCancel.removeEventListener('click', onSwitchCancel);
          if (switchDialog) switchDialog.removeEventListener('keydown', onSwitchKeyDown);
        if (switchDialog) switchDialog.removeEventListener('cancel', onSwitchCancel);
        };
      }, [currentStudent]);

      var ctx = {
        React: React,
        toolData: toolData,
        setToolData: setToolData,
        update: updateField,
        updateMulti: updateMulti,
        addToast: showToast,
        aiAvailable: false,
        aiImagesAvailable: false,
        isTeacherMode: false,
        zenMode: zenOn,
        uiLanguage: activeUiLang,
        typingSaveStatus: inDemo ? 'demo' : saveStatus,
        typingAssignment: !inDemo && currentStudent === linkedStudent && launch.customText
          ? { text: launch.customText, label: launch.customLabel || 'Teacher list' } : null,
        typingHubSyncAllowed: !inDemo && hubConnected && currentStudent === linkedStudent,
        checkpointTypingDraft: function (draft) {
          return inDemo || saveStoredState(currentStudent, Object.assign({}, liveTpState, { interruptedDrill: draft }));
        },
        hostTheme: hostShellTheme,
        isContrast: hostShellTheme === 'contrast',
        isDark: hostShellTheme === 'dark',
        preferLightTheme: hostShellTheme === 'light',
        typingVoiceState: quietVoice[0] ? 'quiet' : !deviceVoice ? 'unavailable' : ttsOn ? 'on' : 'off',
        enableTypingVoice: function () { if (deviceVoice && !isSrQuiet()) setTtsOn(true); },
        callTTS: ttsOn && !quietVoice[0] ? deviceVoice : null,
        t: function (key, fallback) { return translateTypingChrome(key, fallback, activeUiLang); }
      };

      return h(TypingLearner, { key: (inDemo ? 'demo:' : 'practice:') + currentStudent + ':' + restored[0], ctx: ctx });
    }

    window.AlloPacketsTypingHost.buildBatchClassQrSheetHtml = buildBatchClassQrSheetHtml;
    window.AlloPacketsTypingHost.parseBatchRoster = parseBatchRoster;
    window.AlloPacketsTypingHost.buildTurnInQrPayload = buildTurnInQrPayload;
    window.AlloPacketsTypingHost.buildStandaloneTakeHomeTypingHtml = buildStandaloneTakeHomeTypingHtml;

    rootEl.textContent = '';
    rootEl.classList.remove('tp-standalone-loading');
    if (typeof ReactDOM.createRoot === 'function') {
      ReactDOM.createRoot(rootEl).render(h(StandaloneTypingHost));
    } else if (typeof ReactDOM.render === 'function') {
      ReactDOM.render(h(StandaloneTypingHost), rootEl);
    }
  }

  window.AlloPacketsTypingHost = {
    parseLaunchHash: parseLaunchHash,
    parseLiteTurnInParam: parseLiteTurnInParam,
    ensureMailboxLite: ensureMailboxLite,
    applyLaunchOverrides: applyLaunchOverrides,
    storageKeyForStudent: storageKeyForStudent,
    TYPING_ES_DICTIONARY: TYPING_ES_DICTIONARY,
    TYPING_FR_DICTIONARY: TYPING_FR_DICTIONARY,
    TYPING_DE_DICTIONARY: TYPING_DE_DICTIONARY,
    translateTypingChrome: translateTypingChrome,
    boot: bootStandaloneTyping
  };
  window.AlloPacketsTyping = window.AlloPacketsTypingHost;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootStandaloneTyping);
  } else {
    bootStandaloneTyping();
  }
})();
