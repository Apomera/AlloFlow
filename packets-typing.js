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

  function translateTypingChrome(key, fallback, lang) {
    var code = String(lang || '').trim().toLowerCase().split('-')[0];
    var dict = Object.prototype.hasOwnProperty.call(TYPING_CHROME_DICTIONARIES, code)
      ? TYPING_CHROME_DICTIONARIES[code]
      : null;
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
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

  function loadStoredState(studentCode) {
    try {
      var raw = window.localStorage.getItem(storageKeyForStudent(studentCode));
      if (!raw) return {};
      var parsed = safeJsonParse(raw, {});
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveStoredState(studentCode, nextState) {
    try {
      window.localStorage.setItem(storageKeyForStudent(studentCode), JSON.stringify(nextState || {}));
    } catch (_) {}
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
    out.demo = params.get('demo') === '1';
    var pStyle = String(params.get('probeStyle') || '').trim().toLowerCase();
    if (pStyle === 'prose' || pStyle === 'word-list') out.probeStyle = pStyle;
    var fontPick = String(params.get('font') || '').trim().toLowerCase();
    if (fontPick === 'lexend' || fontPick === 'atkinson' || fontPick === 'opendyslexic') out.font = fontPick;
    var drillLang = String(params.get('drillLang') || '').trim().toLowerCase();
    if (drillLang === 'auto' || drillLang === 'en' || drillLang === 'es' || drillLang === 'fr' || drillLang === 'de') out.drillLang = drillLang;
    var uiLang = String(params.get('lang') || '').trim().toLowerCase();
    if (uiLang === 'es' || uiLang === 'fr' || uiLang === 'de' || uiLang === 'en') out.lang = uiLang;
    out.tts = params.get('tts') === 'device' || params.get('tts') === '1' || out.dictation || out.readAhead;
    var customText = String(params.get('custom') || params.get('text') || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (customText.length >= 5) {
      out.customText = customText.slice(0, 500);
      out.customLabel = String(params.get('customLabel') || 'Teacher list').trim().slice(0, 60);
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
    if (launch.customText) {
      var lib = Array.isArray(next.customDrillLibrary) ? next.customDrillLibrary.slice() : [];
      var existing = lib.filter(function (entry) { return entry && entry.text === launch.customText; })[0];
      if (!existing) {
        var customEntry = {
          id: 'cd-link-' + Date.now(),
          text: launch.customText,
          label: launch.customLabel || 'Teacher list',
          savedAt: new Date().toISOString()
        };
        lib = [customEntry].concat(lib).slice(0, 5);
        next.customDrillLibrary = lib;
        next.activeCustomDrillId = customEntry.id;
      } else {
        next.activeCustomDrillId = existing.id;
      }
    }
    if (launch.autoStart) {
      next.pendingAutoStart = launch.autoStart;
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
    return {
      studentName: 'DemoRiverJay',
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
        notes: 'Fictional demo learner illustrating SETT A/B empirical gains (+9 WPM / +7% accuracy with Lexend + reading ruler).'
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
      lessonsDone: { l1: true, l2: true, l3: true, l4: true, l5: true, l6: true, l7: true, l8: true, l9: true, l10: true, l11: true, l12: true },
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
    if (typeof window.speechSynthesis === 'undefined' || typeof window.SpeechSynthesisUtterance !== 'function') {
      return null;
    }
    return function (text, _voice, rate, opts) {
      return new Promise(function (resolve) {
        try {
          if (isSrQuiet() && !(opts && opts.userInitiated)) {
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
    if (launch.hub && window.AlloTypingPracticeHubSync) {
      window.AlloTypingPracticeHubSync.configure({
        endpointUrl: launch.hub,
        token: launch.syncToken,
        studentCode: launch.student,
        classId: launch.classId,
        schoolId: launch.schoolId,
        mode: launch.hubMode
      });
    } else if (window.AlloTypingPracticeHubSync) {
      window.AlloTypingPracticeHubSync.bootstrapFromEnvironment();
    }
    if (launch.hadSensitiveParams && window.history && typeof window.history.replaceState === 'function') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (_) {}
    }

    var activeStudent = launch.demo ? 'DemoRiverJay' : launch.student;
    if (!activeStudent) {
      try { activeStudent = cleanStudentCode(window.sessionStorage.getItem(ACTIVE_STUDENT_KEY) || ''); } catch (_) {}
    } else if (!launch.demo) {
      try { window.sessionStorage.setItem(ACTIVE_STUDENT_KEY, activeStudent); } catch (_) {}
    }

    var initialToolState = launch.demo
      ? buildDemoTypingState()
      : applyLaunchOverrides(loadStoredState(activeStudent), launch);
    if (!launch.demo) saveStoredState(activeStudent, initialToolState);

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
      var latest = summary.length ? summary[summary.length - 1] : null;
      var acList = [];
      var pushAc = function (lbl) {
        var clean = String(lbl || '').replace(/[\r\n",]+/g, ' ').trim().slice(0, 28);
        if (clean && acList.indexOf(clean) === -1 && acList.length < 4) acList.push(clean);
      };
      if (latest && Array.isArray(latest.accommodationsUsed)) {
        latest.accommodationsUsed.forEach(pushAc);
      }
      var rawSessions = Array.isArray(tpState.sessions) ? tpState.sessions : [];
      var rawLatest = rawSessions.length ? rawSessions[rawSessions.length - 1] : null;
      if (rawLatest && Array.isArray(rawLatest.accommodationsUsed)) {
        rawLatest.accommodationsUsed.forEach(pushAc);
      }
      var accObj = (tpState.accommodations && typeof tpState.accommodations === 'object') ? tpState.accommodations : {};
      var accLabels = [
        ['dyslexiaFont', 'Lexend Font'],
        ['readingRuler', '3-Line Reading Ruler'],
        ['highContrast', 'High Contrast'],
        ['largeKeys', 'Large Keys'],
        ['errorTolerant', 'Error-Tolerant Mode'],
        ['dictationMode', 'Dictation Mode'],
        ['switchScanning', 'Switch Scanning'],
        ['eyesFreeSpeech', 'Eyes-Free Speech'],
        ['audioCues', 'Audio Cues'],
        ['showKeyboard', 'On-Screen Keyboard']
      ];
      for (var ai = 0; ai < accLabels.length && acList.length < 4; ai++) {
        if (accObj[accLabels[ai][0]]) pushAc(accLabels[ai][1]);
      }
      return {
        k: 'tp-qr/1',
        s: (payload && payload.learner) || String(tpState.studentName || 'TypingLearner').slice(0, 40),
        n: summary.length,
        mc: timed.length > 0,
        d: latest && latest.date || undefined,
        w: timed.length ? Math.max(0, Math.round(Number(latest.wpm) || 0)) : 0,
        b: timed.length ? bestWpm : 0,
        a: accN ? Math.round(accSum / accN) : 0,
        t: (payload && payload.tierLabel) || ('Tier ' + ((Number(tpState.masteryLevel) || 0) + 1)),
        sk: (payload && Array.isArray(payload.slowestKeys) ? payload.slowestKeys : []).slice(0, 4).map(function (sk) { return sk.key + ':' + sk.medianMs; }),
        ac: acList
      };
    }

    if (offlineBtn && window.AlloSavePacketActivity && navigator.serviceWorker && /^https?:/.test(window.location.protocol)) {
      offlineBtn.hidden = false;
      offlineBtn.addEventListener('click', function () {
        offlineBtn.disabled = true;
        offlineBtn.textContent = 'Saving offline…';
        window.AlloSavePacketActivity('typing').then(function () {
          offlineBtn.textContent = 'Offline ready ✓';
          showToast('Typing Practice is ready to use offline on this device.');
        }).catch(function () {
          offlineBtn.disabled = false;
          offlineBtn.textContent = 'Save offline';
          showToast('Could not save all files. Check your connection and available storage, then try again.');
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
      var cVal = String((document.getElementById('tp-b-custom') || {}).value || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
      if (sVal) parts.push('student=' + encodeURIComponent(sVal));
      if (document.getElementById('tp-b-zen') && document.getElementById('tp-b-zen').checked) parts.push('zen=1');
      if (pVal) parts.push('preset=' + encodeURIComponent(pVal));
      if (lVal) parts.push('layout=' + encodeURIComponent(lVal));
      if (bVal) parts.push('band=' + encodeURIComponent(bVal));
      if (dLang) parts.push('drillLang=' + encodeURIComponent(dLang));
      if (isFinite(wpmGoal) && wpmGoal >= 5 && wpmGoal <= 120) parts.push('wpmGoal=' + Math.round(wpmGoal));
      if (isFinite(accGoal) && accGoal >= 50 && accGoal <= 100) parts.push('accGoal=' + Math.round(accGoal));
      if (autoStart) parts.push('autoStart=' + encodeURIComponent(autoStart));
      if (errMode === 'stop' || errMode === 'flow') parts.push('errorMode=' + errMode);
      if (document.getElementById('tp-b-ruler') && document.getElementById('tp-b-ruler').checked) parts.push('ruler=1');
      if (document.getElementById('tp-b-prose') && document.getElementById('tp-b-prose').checked) parts.push('probeStyle=prose');
      if (document.getElementById('tp-b-dictation') && document.getElementById('tp-b-dictation').checked) parts.push('dictation=1');
      if (document.getElementById('tp-b-readahead') && document.getElementById('tp-b-readahead').checked) parts.push('readAhead=1');
      if (document.getElementById('tp-b-ghost') && document.getElementById('tp-b-ghost').checked) parts.push('ghost=1');
      if (document.getElementById('tp-b-switchscan') && document.getElementById('tp-b-switchscan').checked) parts.push('switchScan=1');
      if (cVal.length >= 5) parts.push('custom=' + encodeURIComponent(cVal.slice(0, 500)));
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
        '.qr{text-align:center;margin:6px 0}.qr img{width:152px;height:152px;image-rendering:pixelated}' +
        '.url{font-family:ui-monospace,monospace;font-size:.66rem;word-break:break-all;background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:4px 6px}' +
        '@media print{body{margin:8mm}}' +
        '</style></head><body>' +
        '<h1>Accessible Typing Practice — Class Launch Cards (' + list.length + ')</h1>' +
        '<p class="sub">Cut along borders. Each card opens Typing Practice locally with no AI and no accounts.</p>' +
        '<section class="grid">' + cards + '</section></body></html>';
    }

    function buildStandaloneTakeHomeTypingHtml(opts) {
      opts = opts || {};
      var studentCode = cleanStudentCode(opts.student || '') || 'TypingLearner';
      var preset = String(opts.preset || '').trim().replace(/[^a-z0-9_-]/gi, '').slice(0, 32);
      var band = String(opts.band || '4-5').trim() || '4-5';
      var layout = String(opts.layout || 'qwerty-us').trim().replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'qwerty-us';
      var errorMode = String(opts.errorMode || '').trim().toLowerCase() === 'flow' ? 'flow' : 'stop';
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
      var safeText = rawText.slice(0, 1200);
      var title = String(opts.title || ('Typing Practice — ' + studentCode)).trim().slice(0, 80);
      var highContrast = preset === 'dyslexia' || preset === 'low-vision' || preset === 'screen-reader';
      var largeText = preset === 'low-vision' || preset === 'motor-planning';
      var cfgJson = JSON.stringify({
        student: studentCode,
        title: title,
        text: safeText,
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
        ? ('<div id="goal-badge" class="goal-badge" role="status">IEP Goal: ' + escapeHtml(goalParts.join(' · ')) + '</div>')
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
        '.prompt{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:' + (largeText ? '1.65rem' : '1.35rem') + ';line-height:1.85;letter-spacing:.05em;padding:16px;border-radius:10px;background:' + (highContrast ? '#000' : '#0f172a') + ';border:2px solid ' + (highContrast ? '#facc15' : '#475569') + ';outline:none;user-select:none;word-break:break-word}' +
        '.c-done{color:#4ade80}.c-done-err{background:#f87171;color:#0f172a;border-radius:3px;padding:0 1px;text-decoration:underline wavy}.c-cur{background:#38bdf8;color:#0f172a;border-radius:3px;padding:0 1px}.c-err{background:#f87171;color:#0f172a;border-radius:3px;padding:0 1px;text-decoration:underline wavy}.c-up{color:#94a3b8}' +
        '.kb{margin-top:14px;padding:10px;border-radius:10px;background:' + (highContrast ? '#000' : '#0f172a') + ';border:1px solid #475569;text-align:center}' +
        '.krow{display:flex;justify-content:center;gap:4px;margin-bottom:4px}' +
        '.k{width:32px;height:32px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-family:ui-monospace,monospace;font-size:12px;font-weight:700;border:2px solid #475569;background:#1e293b;color:#cbd5e1;text-transform:uppercase}' +
        '.k.on{background:#38bdf8;color:#0f172a;border-color:#fff}' +
        '.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.btn{min-height:44px;padding:8px 14px;border-radius:10px;border:1.5px solid #38bdf8;background:#38bdf8;color:#0f172a;font:inherit;font-weight:700;cursor:pointer}.btn.sec{background:transparent;color:#f8fafc;border-color:#64748b}' +
        '.done{margin-top:14px;padding:14px;border-radius:10px;border:2px solid #4ade80;background:#052e16;color:#ecfdf5}' +
        '.qr-out{margin-top:10px;width:100%;box-sizing:border-box;min-height:56px;padding:8px 10px;border-radius:8px;border:1.5px solid #4ade80;background:#0f172a;color:#f8fafc;font-family:ui-monospace,monospace;font-size:12px}' +
        '</style></head><body><main>' +
        '<h1>' + escapeHtml(title) + '</h1>' +
        '<p class="meta">Offline take-home typing assignment · Zero AI · No account · Learner: <strong>' + escapeHtml(studentCode) + '</strong> · Layout: ' + escapeHtml(layout) + ' · Mode: ' + (errorMode === 'flow' ? 'Keep going (Flow)' : 'Stop on error') + '</p>' +
        goalBadgeHtml +
        '<div class="hud"><span id="h-wpm">0 WPM</span><span id="h-acc">100% acc</span><span id="h-prog">0 / ' + safeText.length + ' chars</span><span>Backspace supported</span></div>' +
        '<div id="finger-cue" class="fcue" aria-live="polite"></div>' +
        '<div id="prompt" class="prompt" tabindex="0" role="textbox" aria-label="Typing passage. Click here and begin typing. Press Backspace to correct."></div>' +
        '<div id="kb" class="kb" aria-hidden="true"></div>' +
        '<div id="done" class="done" hidden></div>' +
        '<textarea id="qr-code-out" class="qr-out" readonly hidden aria-label="Turn-in code tp-qr/1"></textarea>' +
        '<div class="actions"><button type="button" class="btn" id="save-btn" hidden>Save Turn-In (.json)</button><button type="button" class="btn sec" id="copy-qr-btn" hidden>Copy Turn-In Code (tp-qr/1)</button><button type="button" class="btn sec" id="retry-btn">Start over</button></div>' +
        '</main><script>(function(){' +
        'var CFG=' + cfgJson + ';var chars=Array.from(CFG.text);var idx=0,errs=0,attempts=0,started=0,wrong=false,errMap={},typedLog=[];' +
        'var LAYOUTS={"qwerty-us":["qwertyuiop","asdfghjkl;","zxcvbnm,./"],"dvorak":["\',.pyfgcrl","aoeuidhtns",";qjkxbmwvz"],"colemak":["qwfpgjluy;","arstdhneio","zxcvbkm,./"]};' +
        'var ROWS=LAYOUTS[CFG.layout]||LAYOUTS["qwerty-us"];' +
        'var ZONES=[{n:"Left Pinky",c:"#f472b6"},{n:"Left Ring",c:"#fb923c"},{n:"Left Middle",c:"#facc15"},{n:"Left Index",c:"#4ade80"},{n:"Left Index",c:"#4ade80"},{n:"Right Index",c:"#38bdf8"},{n:"Right Index",c:"#38bdf8"},{n:"Right Middle",c:"#818cf8"},{n:"Right Ring",c:"#c084fc"},{n:"Right Pinky",c:"#f43f5e"}];' +
        'var pEl=document.getElementById("prompt"),kbEl=document.getElementById("kb"),fcEl=document.getElementById("finger-cue"),dEl=document.getElementById("done"),sBtn=document.getElementById("save-btn"),qBtn=document.getElementById("copy-qr-btn"),qOut=document.getElementById("qr-code-out"),rBtn=document.getElementById("retry-btn"),gEl=document.getElementById("goal-badge");' +
        'function zoneFor(ch){if(ch===" ")return {n:"Thumbs (Spacebar)",c:"#94a3b8"};if(ch==="\\n")return {n:"Right Pinky (Enter)",c:"#f43f5e"};var low=(ch||"").toLowerCase();for(var r=0;r<ROWS.length;r++){var pos=ROWS[r].indexOf(low);if(pos>=0)return ZONES[Math.min(pos,ZONES.length-1)];}return {n:"Touch typist reach",c:"#38bdf8"};}' +
        'function renderCue(nextCh){fcEl.textContent="";if(!nextCh){fcEl.textContent="Passage complete — ready to save or copy your turn-in code.";return;}var z=zoneFor(nextCh);var dot=document.createElement("span");dot.className="fcue-dot";dot.style.background=z.c;var lbl=document.createElement("span");lbl.textContent="Next key:";var k=document.createElement("span");k.className="fcue-key";k.textContent=nextCh===" "?"Space":(nextCh==="\\n"?"Enter":nextCh);var fn=document.createElement("span");fn.textContent=z.n;fcEl.appendChild(dot);fcEl.appendChild(lbl);fcEl.appendChild(k);fcEl.appendChild(fn);}' +
        'function renderKb(nextCh){kbEl.textContent="";var low=(nextCh||"").toLowerCase();ROWS.forEach(function(r){var d=document.createElement("div");d.className="krow";Array.from(r).forEach(function(k,ci){var s=document.createElement("span");s.className="k"+(k===low?" on":"");s.style.borderBottomColor=ZONES[Math.min(ci,ZONES.length-1)].c;s.textContent=k;d.appendChild(s);});kbEl.appendChild(d);});var sp=document.createElement("div");sp.className="krow";var sk=document.createElement("span");sk.className="k"+(nextCh===" "?" on":"");sk.style.width="160px";sk.textContent="Space";sp.appendChild(sk);kbEl.appendChild(sp);}' +
        'function buildTurnInCode(wpm,acc){var sk=Object.keys(errMap).sort(function(a,b){return errMap[b]-errMap[a];}).slice(0,4).map(function(k){return k+":"+errMap[k];});return JSON.stringify({k:"tp-qr/1",s:CFG.student,n:1,w:wpm,b:wpm,a:acc,t:"Take-Home Assignment",sk:sk});}' +
        'function render(){pEl.textContent="";for(var i=0;i<chars.length;i++){var sp=document.createElement("span");var c=chars[i];sp.textContent=c===" "?"\\u00b7":(c==="\\n"?"\\u21b5":c);if(i<idx){sp.className=(typedLog[i]&&typedLog[i].ok===false)?"c-done-err":"c-done";}else if(i===idx){sp.className=wrong?"c-err":"c-cur";}else{sp.className="c-up";}pEl.appendChild(sp);if(c==="\\n")pEl.appendChild(document.createElement("br"));}' +
        'var sec=started?Math.max(1,(Date.now()-started)/1000):0;var wpm=sec?Math.round((idx/5)/(sec/60)):0;var acc=attempts?Math.max(0,Math.round(((attempts-errs)/attempts)*100)):100;' +
        'document.getElementById("h-wpm").textContent=wpm+" WPM";document.getElementById("h-acc").textContent=acc+"% acc";document.getElementById("h-prog").textContent=idx+" / "+chars.length+" chars";renderCue(chars[idx]||"");renderKb(chars[idx]||"");' +
        'if(idx>=chars.length){var met=(!CFG.wpmGoal||wpm>=CFG.wpmGoal)&&(!CFG.accGoal||acc>=CFG.accGoal);var goalNote=(CFG.wpmGoal||CFG.accGoal)?(met?" · Goal met!":" · Working toward goal"):"";dEl.hidden=false;dEl.textContent="Finished! "+wpm+" WPM · "+acc+"% accuracy"+goalNote+". Save Turn-In (.json) for Add up results, or Copy Turn-In Code (tp-qr/1) for packets-qr.html.";if(gEl&&(CFG.wpmGoal||CFG.accGoal)&&met){gEl.textContent="IEP Goal met! "+wpm+" WPM · "+acc+"% accuracy";}sBtn.hidden=false;qBtn.hidden=false;qOut.hidden=false;qOut.value=buildTurnInCode(wpm,acc);}}' +
        'function buildRes(){var sec=started?Math.max(1,Math.round((Date.now()-started)/1000)):1;var wpm=Math.round((idx/5)/(sec/60));var acc=attempts?Math.max(0,Math.round(((attempts-errs)/attempts)*100)):100;' +
        'return {kind:"alloflow-typing-practice-result",format:"alloflow-packets-typing-session",schemaVersion:1,exportedAt:new Date().toISOString(),learner:CFG.student,keyboardLayout:CFG.layout||"qwerty-us",masteryLevel:0,tierLabel:"Take-Home Assignment",slowestKeys:[],iepGoal:(CFG.wpmGoal||CFG.accGoal)?{targetWpm:CFG.wpmGoal||null,targetAccuracy:CFG.accGoal||null}:null,sessions:[{date:new Date().toISOString(),drillId:"take-home",drillName:CFG.title,wpm:wpm,accuracyPct:acc,durationSec:sec,errors:errs,charsTyped:idx,errorMode:CFG.errorMode||"stop",metricComparable:true,errorChars:errMap}]};}' +
        'pEl.addEventListener("keydown",function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;if(k==="Backspace"){e.preventDefault();if(idx>=chars.length)return;if(wrong&&CFG.errorMode!=="flow"){wrong=false;}else if(idx>0){idx--;typedLog.pop();wrong=false;}render();return;}if(idx>=chars.length)return;if(k==="Enter"&&chars[idx]==="\\n"){k="\\n";}else if(k.length!==1){return;}e.preventDefault();if(!started)started=Date.now();attempts++;if(k===chars[idx]){typedLog.push({ok:true});idx++;wrong=false;}else{errs++;var ek=chars[idx];errMap[ek]=(errMap[ek]||0)+1;if(CFG.errorMode==="flow"){typedLog.push({ok:false});idx++;wrong=false;}else{wrong=true;}}render();});' +
        'sBtn.addEventListener("click",function(){var blob=new Blob([JSON.stringify(buildRes(),null,2)],{type:"application/json;charset=utf-8"});var u=URL.createObjectURL(blob);var a=document.createElement("a");a.href=u;a.download="typing_results_"+CFG.student.replace(/[^a-z0-9_-]/gi,"_")+"_"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(u);}catch(_){}},10000);});' +
        'qBtn.addEventListener("click",function(){var code=qOut.value||"";if(!code)return;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(code).then(function(){qBtn.textContent="Copied tp-qr/1 code!";setTimeout(function(){qBtn.textContent="Copy Turn-In Code (tp-qr/1)";},2200);}).catch(function(){qOut.select();try{document.execCommand("copy");}catch(_){}});}else{qOut.select();try{document.execCommand("copy");}catch(_){}qBtn.textContent="Code selected — press Ctrl+C";}});' +
        'rBtn.addEventListener("click",function(){idx=0;errs=0;attempts=0;started=0;wrong=false;errMap={};typedLog=[];dEl.hidden=true;sBtn.hidden=true;qBtn.hidden=true;qOut.hidden=true;qOut.value="";render();pEl.focus();});' +
        'render();pEl.focus();})();<\/script></body></html>';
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
      if (!urlOut) return;

      function renderQr(url) {
        if (!qrHost) return;
        qrHost.textContent = '';
        if (!qrVisible) return;
        ensureQrCrypto(function (qrApi) {
          if (!qrVisible || !qrHost) return;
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
      var refresh = function () {
        var nextUrl = buildTeacherShareUrl();
        urlOut.value = nextUrl;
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
      ['tp-b-student', 'tp-b-preset', 'tp-b-layout', 'tp-b-band', 'tp-b-drill-lang', 'tp-b-wpm-goal', 'tp-b-acc-goal', 'tp-b-autostart', 'tp-b-errormode', 'tp-b-custom', 'tp-b-lite-link', 'tp-b-zen', 'tp-b-ruler', 'tp-b-prose', 'tp-b-dictation', 'tp-b-readahead', 'tp-b-ghost', 'tp-b-switchscan'].forEach(function (id) {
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
          printClassBtn.disabled = codes.length < 2;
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
          if (codes.length < 2) return;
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
          refresh();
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
          var sVal = cleanStudentCode((document.getElementById('tp-b-student') || {}).value || '');
          var pVal = ((document.getElementById('tp-b-preset') || {}).value || '').trim();
          var bVal = ((document.getElementById('tp-b-band') || {}).value || '').trim();
          var lVal = ((document.getElementById('tp-b-layout') || {}).value || '').trim();
          var errMode = ((document.getElementById('tp-b-errormode') || {}).value || '').trim();
          var wpmGoal = Number((document.getElementById('tp-b-wpm-goal') || {}).value || 0);
          var accGoal = Number((document.getElementById('tp-b-acc-goal') || {}).value || 0);
          var cVal = String((document.getElementById('tp-b-custom') || {}).value || '').trim();
          var html = buildStandaloneTakeHomeTypingHtml({
            student: sVal,
            preset: pVal,
            band: bVal,
            layout: lVal,
            errorMode: errMode,
            wpmGoal: wpmGoal,
            accGoal: accGoal,
            text: cVal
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
      if (!activeLiteConfig) {
        liteTurninBtn.hidden = true;
        return;
      }
      liteTurninBtn.hidden = false;
      liteTurninBtn.disabled = liteSending;
      liteTurninBtn.textContent = liteSending
        ? ('Sending · Room ' + activeLiteConfig.code + '…')
        : ('Send to teacher · Room ' + activeLiteConfig.code);
    }

    if (launch.liteTurnIn) {
      var rawLiteFragment = '#lite-turnin=' + launch.liteTurnIn;
      ensureMailboxLite(function (liteApi) {
        if (!liteApi || typeof liteApi.parseStudentTurnInHash !== 'function') return;
        var parsedLite = liteApi.parseStudentTurnInHash(rawLiteFragment);
        if (!parsedLite) return;
        activeLiteConfig = parsedLite;
        syncLiteTurninButton();
        setLiteStatus('Encrypted turn-in ready for Room ' + parsedLite.code + ' (AES-256-GCM, zero sign-in). Finish a drill, then press Send to teacher.', 'ready');
      });
    }

    if (liteTurninBtn) {
      liteTurninBtn.addEventListener('click', function () {
        if (!activeLiteConfig || liteSending) return;
        var syncApi = window.AlloTypingPracticeHubSync;
        var payload = (syncApi && typeof syncApi.buildPacketsResultsPayload === 'function')
          ? syncApi.buildPacketsResultsPayload(liveTpState || {})
          : null;
        if (!payload || !Array.isArray(payload.sessions) || !payload.sessions.length) {
          var noSessMsg = 'Finish at least one typing drill before sending to Room ' + activeLiteConfig.code + '.';
          setLiteStatus(noSessMsg, 'ready');
          showToast(noSessMsg);
          return;
        }
        var jsonText = JSON.stringify(payload, null, 2);
        var studentSlug = String(payload.learner || 'student').replace(/[^a-z0-9_-]/gi, '_');
        var fileName = 'typing_results_' + studentSlug + '_' + new Date().toISOString().slice(0, 10) + '.json';
        var sig = fileName + ':' + payload.sessions.length + ':' + jsonText.length;
        liteSending = true;
        syncLiteTurninButton();
        setLiteStatus('Encrypting and sending results to Room ' + activeLiteConfig.code + '…', 'sending');
        ensureMailboxLite(function (liteApi) {
          if (!liteApi || typeof liteApi.sendStudentResult !== 'function') {
            liteSending = false;
            syncLiteTurninButton();
            var unavail = 'Encrypted turn-in is unavailable offline. Use Turn in (.json) or Turn-in QR instead.';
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
            liteSending = false;
            syncLiteTurninButton();
            if (!receipt || !receipt.ok) {
              throw new Error('The room did not confirm this return.');
            }
            var okMsg = 'Sent encrypted results (' + payload.sessions.length + (payload.sessions.length === 1 ? ' session' : ' sessions') + ') to Room ' + activeLiteConfig.code + '. Keep a local copy until your teacher confirms.';
            setLiteStatus(okMsg, 'sent');
            showToast('Sent to Room ' + activeLiteConfig.code + '!');
          }).catch(function (err) {
            liteSending = false;
            syncLiteTurninButton();
            var errMsg = ((err && err.message) || 'Could not reach Room ' + activeLiteConfig.code + '.') + ' Press Send again to retry, or use Turn in (.json) / Turn-in QR.';
            setLiteStatus(errMsg, 'error');
            showToast('Turn-in paused — retry or save .json / QR.');
          });
        });
      });
    }

    function syncHostBar(studentCode, zenOn, ttsOn, sessionCount) {
      syncLiteTurninButton();
      if (builderBox) builderBox.hidden = !!zenOn;
      if (learnerPill) {
        learnerPill.textContent = studentCode
          ? ('Learner: ' + studentCode + ' · Local device')
          : 'Local practice · No account';
      }
      if (hubPill) {
        var hubReady = Boolean(window.AlloTypingPracticeHubSync && window.AlloTypingPracticeHubSync.isConfigured());
        hubPill.hidden = !hubReady;
      }
      if (zenBtn) {
        zenBtn.setAttribute('aria-pressed', zenOn ? 'true' : 'false');
        zenBtn.textContent = zenOn ? 'Focus view: On' : 'Focus view';
      }
      if (ttsBtn) {
        ttsBtn.setAttribute('aria-pressed', ttsOn ? 'true' : 'false');
        ttsBtn.textContent = ttsOn ? 'Device voice: On' : 'Device voice: Off';
      }
      if (turninBtn) {
        var count = Math.max(0, Number(sessionCount) || 0);
        turninBtn.hidden = count < 1;
        turninBtn.textContent = count > 0 ? ('Turn in (' + count + ')') : 'Turn in (.json)';
      }
      if (turninQrBtn) {
        var qrCount = Math.max(0, Number(sessionCount) || 0);
        turninQrBtn.hidden = qrCount < 1;
        if (qrCount < 1 && turninQrPanel) turninQrPanel.hidden = true;
      }
      if (demoBtn) {
        demoBtn.hidden = Boolean(zenOn || (studentCode && studentCode !== 'DemoRiverJay'));
      }
      if (voiceNote) {
        voiceNote.hidden = !ttsOn;
      }
    }

    var liveTpState = initialToolState;
    if (turninBtn) {
      turninBtn.addEventListener('click', function () {
        if (window.AlloTypingPracticeHubSync && typeof window.AlloTypingPracticeHubSync.downloadPacketsResultsJSON === 'function') {
          window.AlloTypingPracticeHubSync.downloadPacketsResultsJSON(liveTpState || {}, null, showToast);
        }
      });
    }
    var latestTurnInCompactJson = '';
    function closeTurninQr(restoreFocus) {
      if (!turninQrPanel || turninQrPanel.hidden) return;
      turninQrPanel.hidden = true;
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
        turninQrPanel.hidden = false;
        turninQrBtn.setAttribute('aria-pressed', 'true');
        var compact = buildTurnInQrPayload(liveTpState || {});
        latestTurnInCompactJson = JSON.stringify(compact);
        turninQrHost.textContent = '';
        if (turninQrStudentCode) {
          turninQrStudentCode.textContent = compact.s;
        }
        if (turninQrSummary) {
          turninQrSummary.textContent = compact.s + ' · ' + compact.n + (compact.n === 1 ? ' session' : ' sessions') + (compact.mc ? ' · Latest ' + compact.w + ' WPM · Best ' + compact.b + ' WPM' : ' · Practice only') + ' · Avg ' + compact.a + '% · ' + compact.t;
        }
        try {
          var focusTarget = turninQrClose || turninQrCopy || turninQrPanel;
          if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
        } catch (_) {}
        ensureQrCrypto(function (qrApi) {
          if (turninQrPanel.hidden || !turninQrHost) return;
          turninQrHost.textContent = '';
          try {
            if (qrApi && typeof qrApi.qrPngDataUrl === 'function') {
              var qrRes = qrApi.qrPngDataUrl(latestTurnInCompactJson, 6);
              var dataUrl = typeof qrRes === 'string' ? qrRes : ((qrRes && qrRes.url) || '');
              if (dataUrl) {
                var img = document.createElement('img');
                img.src = dataUrl;
                img.alt = 'Turn-in QR code for ' + compact.s;
                turninQrHost.appendChild(img);
                return;
              }
            }
            throw new Error('QR unavailable');
          } catch (_) {
            turninQrHost.textContent = 'Could not generate QR code — use Copy code or Turn in (.json) instead.';
          }
        });
      });
    }
    if (turninQrCopy) {
      turninQrCopy.addEventListener('click', function () {
        if (!latestTurnInCompactJson) {
          latestTurnInCompactJson = JSON.stringify(buildTurnInQrPayload(liveTpState || {}));
        }
        window.StemLab.writeClipboard(latestTurnInCompactJson).then(function () {
          showToast('Turn-in code copied — paste or share with your teacher.');
        }).catch(function () {
          showToast('Could not copy automatically — use Turn in (.json) instead.');
        });
      });
    }
    if (turninQrClose && turninQrPanel) {
      turninQrClose.addEventListener('click', function () {
        closeTurninQr(true);
      });
    }
    if (turninQrPanel && typeof document !== 'undefined') {
      document.addEventListener('keydown', function (ev) {
        if (ev && ev.key === 'Escape' && !turninQrPanel.hidden) {
          ev.preventDefault();
          closeTurninQr(true);
        }
      });
    }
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

    syncHostBar(activeStudent, launch.zen, launch.tts, Array.isArray(initialToolState.sessions) ? initialToolState.sessions.length : 0);

    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;

    function StandaloneTypingHost() {
      var studentTuple = useState(activeStudent);
      var currentStudent = studentTuple[0], setCurrentStudent = studentTuple[1];

      var toolDataTuple = useState(function () {
        return { typingPractice: initialToolState };
      });
      var toolData = toolDataTuple[0], setToolDataState = toolDataTuple[1];

      var zenTuple = useState(launch.zen);
      var zenOn = zenTuple[0], setZenOn = zenTuple[1];

      var ttsTuple = useState(launch.tts);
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

      var setToolData = function (updater) {
        setToolDataState(function (prev) {
          var next = typeof updater === 'function' ? updater(prev) : updater;
          var tpState = (next && next.typingPractice && typeof next.typingPractice === 'object') ? next.typingPractice : {};
          liveTpState = tpState;
          saveStoredState(currentStudent, tpState);
          return next;
        });
      };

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

      var sessionCount = (toolData && toolData.typingPractice && Array.isArray(toolData.typingPractice.sessions))
        ? toolData.typingPractice.sessions.length : 0;

      useEffect(function () {
        syncHostBar(currentStudent, zenOn, ttsOn, sessionCount);
      }, [currentStudent, zenOn, ttsOn, sessionCount]);

      useEffect(function () {
        var onZenClick = function () { setZenOn(function (v) { return !v; }); };
        var onTtsClick = function () {
          setTtsOn(function (v) {
            var next = !v;
            if (!next && typeof window.speechSynthesis !== 'undefined') {
              try { window.speechSynthesis.cancel(); } catch (_) {}
            }
            return next;
          });
        };
        var closeTurnInQr = function () {
          if (turninQrPanel) turninQrPanel.hidden = true;
          if (turninQrBtn) turninQrBtn.setAttribute('aria-pressed', 'false');
        };
        var switchDialog = document.getElementById('tp-switch-dialog');
        var switchForm = document.getElementById('tp-switch-form');
        var switchInput = document.getElementById('tp-switch-input');
        var switchConfirm = document.getElementById('tp-switch-confirm');
        var switchCancel = document.getElementById('tp-switch-cancel');
        var closeSwitchDialog = function (returnFocus) {
          if (switchDialog) switchDialog.hidden = true;
          if (returnFocus && switchBtn && typeof switchBtn.focus === 'function') {
            try { switchBtn.focus(); } catch (_) {}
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
          closeTurnInQr();
          setCurrentStudent(nextCode);
          setToolDataState({ typingPractice: loaded });
          showToast(nextCode ? ('Switched to ' + nextCode + ' on this device.') : 'Switched to default local practice.');
        };
        var onSwitchClick = function () {
          if (switchDialog && switchInput) {
            var moreMenu = document.getElementById('tp-host-more-menu');
            if (moreMenu && moreMenu.open) moreMenu.open = false;
            switchInput.value = currentStudent || '';
            switchDialog.hidden = false;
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
        var onSwitchCancel = function () {
          closeSwitchDialog(true);
        };
        var onSwitchKeyDown = function (ev) {
          if (!ev || !switchDialog || switchDialog.hidden) return;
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
            var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            var stu = (payload.student || 'student').replace(/[^a-z0-9_-]/gi, '_');
            a.href = url;
            a.download = 'typing_backup_' + stu + '_' + new Date().toISOString().slice(0, 10) + '.json';
            a.rel = 'noopener';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 2500);
            showToast('Saved portable progress backup (.json) — load it on any Chromebook.');
          } catch (_) {
            showToast('Could not save backup file in this browser.');
          }
        };
        var onRestoreClick = function () {
          if (restoreFile) restoreFile.click();
        };
        var onRestoreFileChange = function () {
          var file = restoreFile && restoreFile.files && restoreFile.files[0];
          if (!file) return;
          if (file.size > 1024 * 1024) {
            showToast('Backup file is too large (max 1 MB).');
            restoreFile.value = '';
            return;
          }
          var fr = new FileReader();
          fr.onload = function () {
            var parsed = safeJsonParse(String(fr.result || ''), null);
            var nextState = (parsed && parsed.kind === 'alloflow-typing-backup' && parsed.state && typeof parsed.state === 'object' && !Array.isArray(parsed.state))
              ? parsed.state
              : null;
            if (!nextState) {
              showToast('That file is not a valid Typing Practice backup (.json).');
              restoreFile.value = '';
              return;
            }
            var targetCode = cleanStudentCode(parsed.student || nextState.studentName || currentStudent);
            if (targetCode) {
              nextState.studentName = targetCode;
              try { window.sessionStorage.setItem(ACTIVE_STUDENT_KEY, targetCode); } catch (_) {}
            }
            saveStoredState(targetCode, nextState);
            liveTpState = nextState;
            closeTurnInQr();
            setCurrentStudent(targetCode);
            setToolDataState({ typingPractice: nextState });
            showToast('Restored typing progress' + (targetCode ? (' for ' + targetCode) : '') + ' on this device.');
            restoreFile.value = '';
          };
          fr.readAsText(file);
        };
        var onDemoClick = function () {
          var demoState = buildDemoTypingState();
          liveTpState = demoState;
          closeTurnInQr();
          setCurrentStudent('DemoRiverJay');
          setToolDataState({ typingPractice: demoState });
          showToast('Loaded fictional 6-week sample student (DemoRiverJay) — real student data untouched.');
        };
        if (zenBtn) zenBtn.addEventListener('click', onZenClick);
        if (ttsBtn) ttsBtn.addEventListener('click', onTtsClick);
        if (backupBtn) backupBtn.addEventListener('click', onBackupClick);
        if (restoreBtn) restoreBtn.addEventListener('click', onRestoreClick);
        if (restoreFile) restoreFile.addEventListener('change', onRestoreFileChange);
        if (demoBtn) demoBtn.addEventListener('click', onDemoClick);
        if (switchBtn) switchBtn.addEventListener('click', onSwitchClick);
        if (switchForm) switchForm.addEventListener('submit', onSwitchSubmit);
        if (switchConfirm) switchConfirm.addEventListener('click', onSwitchSubmit);
        if (switchCancel) switchCancel.addEventListener('click', onSwitchCancel);
        if (switchDialog) switchDialog.addEventListener('keydown', onSwitchKeyDown);
        var onUdlSrQuiet = function () {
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
          if (restoreFile) restoreFile.removeEventListener('change', onRestoreFileChange);
          if (demoBtn) demoBtn.removeEventListener('click', onDemoClick);
          if (switchBtn) switchBtn.removeEventListener('click', onSwitchClick);
          if (switchForm) switchForm.removeEventListener('submit', onSwitchSubmit);
          if (switchConfirm) switchConfirm.removeEventListener('click', onSwitchSubmit);
          if (switchCancel) switchCancel.removeEventListener('click', onSwitchCancel);
          if (switchDialog) switchDialog.removeEventListener('keydown', onSwitchKeyDown);
        };
      }, [currentStudent]);

      var activeUiLang = (function () {
        if (launch.lang === 'es' || launch.lang === 'fr' || launch.lang === 'de' || launch.lang === 'en') {
          return launch.lang;
        }
        var stateDrillLang = toolData && toolData.typingPractice && toolData.typingPractice.drillLanguage;
        var cand = stateDrillLang || launch.drillLang || 'en';
        return (cand === 'es' || cand === 'fr' || cand === 'de') ? cand : 'en';
      })();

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
        hostTheme: hostShellTheme,
        isContrast: hostShellTheme === 'contrast',
        isDark: hostShellTheme === 'dark',
        preferLightTheme: hostShellTheme === 'light',
        callTTS: ttsOn ? makeDeviceTTS() : null,
        t: function (key, fallback) { return translateTypingChrome(key, fallback, activeUiLang); }
      };

      return window.StemLab.renderTool('typingPractice', ctx);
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
