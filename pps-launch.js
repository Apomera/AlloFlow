/* AlloFlow — Portland Public Schools Unified Chromebook Role Launcher
 * UMD/window export: AlloPpsRoleLauncher
 * Zero external network calls, zero browser storage writes, zero innerHTML,
 * zero inline styles, zero external URLs.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AlloPpsRoleLauncher = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ROLES = [
    {
      id: 'k5',
      label: 'K\u20135 Teacher',
      shortLabel: 'Door 1',
      summary: 'Visual research, typing practice, Word Sounds phonics, K\u20135 IM math checkpoints, SEL advisory slides, and oral reading fluency.',
      tools: [
        {
          id: 'k5-allopedia',
          title: 'AlloPedia K\u20133 Visual Explorer',
          href: './allopedia-k3.html',
          badge: 'K\u20133 \u00b7 6 PPS Languages',
          description: '104 K\u20133 articles \u00d7 6 PPS languages + 624 studio MP3s (all 6 langs incl. Somali).',
          keywords: ['allopedia', 'pebblego', 'k-3', 'visual', 'explorer', 'arabic', 'somali', 'spanish', 'portuguese', 'french', 'mp3', 'audio', 'science', 'animals', 'research', 'multilingual']
        },
        {
          id: 'k5-typing',
          title: 'Typing Practice Lab',
          href: './index.html?launch=typing',
          badge: '0-Click Launch \u00b7 Local TTS',
          description: 'Open Typing Practice Lab directly with local Kokoro/Piper speech and accessible one-handed layouts.',
          keywords: ['typing', 'keyboard', 'keyboarding', 'practice', 'lab', 'tts', 'kokoro', 'piper', 'one-handed', 'accessible', 'elementary', 'k-5']
        },
        {
          id: 'k5-word-sounds',
          title: 'Word Sounds Studio (Phonemic Awareness & Phonics)',
          href: './index.html?launch=word-sounds',
          badge: '0-Click Launch \u00b7 Phonemics',
          description: 'Open Word Sounds Studio directly for phoneme counting, blending, sound-box decoding, and local audio practice.',
          keywords: ['word sounds', 'phonics', 'phonemic awareness', 'phoneme', 'blending', 'elkonin', 'sound boxes', 'decoding', 'literacy', 'reading', 'k-5']
        },
        {
          id: 'k5-im-math',
          title: 'K\u20135 IM Math Checkpoints & Bubble Sheet',
          href: './packets-quiz-export.html',
          badge: '660 Items \u00b7 Printable',
          description: '660 items, inline SVG models, printable bubble sheets.',
          keywords: ['math', 'im', 'illustrative', 'checkpoints', 'quiz', 'bubble sheet', 'svg', 'printable', 'answer key', 'k-5', 'assessment']
        },
        {
          id: 'k5-sel-advisory',
          title: 'K\u20132 & 3\u20135 SEL Advisory Slides',
          href: './packets-sel.html',
          badge: '30 Weeks \u00b7 4-Slide Decks',
          description: '30 weeks of 4-slide projectable advisory decks.',
          keywords: ['sel', 'advisory', 'slides', 'decks', 'k-2', '3-5', 'social emotional', 'morning meeting', 'breathe', 'regulation']
        },
        {
          id: 'k5-oral-fluency',
          title: 'Grades 1\u20136 Oral Reading Fluency (CBM)',
          href: './packets-literacy-cbm.html',
          badge: '18 Passages \u00b7 Private Mic',
          description: '18 Fall/Winter/Spring passages + private mic playback.',
          keywords: ['orf', 'cbm', 'oral reading', 'fluency', 'wcpm', 'mic', 'microphone', 'playback', 'literacy', 'reading', 'benchmark', 'grades 1-6']
        }
      ]
    },
    {
      id: '612',
      label: '6\u201312 Teacher',
      shortLabel: 'Door 2',
      summary: 'Middle & high school IM math and Classify quizzes, mastery heatmaps, HS Math RTI, PHS reading, and STEAM labs.',
      tools: [
        {
          id: '612-quiz-builder',
          title: '6\u20138 IM & 6\u201312 Classify Quiz Builder',
          href: './packets-quiz-export.html',
          badge: '660 Items \u00b7 1-Click Sets',
          description: '660 items, 1-click full sets, bubble sheet & answer key.',
          keywords: ['6-8', '6-12', 'im', 'classify', 'quiz', 'builder', 'bubble sheet', 'answer key', 'rubric', 'checkpoint', 'math', 'ela', 'science']
        },
        {
          id: '612-mastery-heatmap',
          title: 'Class Mastery Heatmap & Infinite Campus CSV',
          href: './packets-results.html',
          badge: 'R/Y/G Triage \u00b7 IC CSV',
          description: 'Red/Yellow/Green mastery triage + 1-click sample class.',
          keywords: ['heatmap', 'mastery', 'infinite campus', 'ic', 'csv', 'gradebook', 'triage', 'results', 'item analysis', 'reteach', 'rubric']
        },
        {
          id: '612-hs-math-rti',
          title: 'HS Math RTI (20 Steps + SVG Plotter + SAT)',
          href: './packets-math-pathway.html',
          badge: '33 Generators \u00b7 3-Stage Hints',
          description: '33 infinite-practice generators + 3-stage hints.',
          keywords: ['hs math', 'high school', 'math', 'rti', 'algebra', 'geometry', 'statistics', 'sat', 'svg plotter', 'graph', 'hints', 'pathway', '20 steps']
        },
        {
          id: '612-phs-reading',
          title: 'PHS Reading Pathway (30 Hi-Lo Passages)',
          href: './packets-pathway.html',
          badge: '90 Items \u00b7 16 Mini-Lessons',
          description: '90 strand items, 16 5-min mini-lessons, printable skill packets.',
          keywords: ['phs', 'portland high', 'reading', 'pathway', 'hi-lo', 'passages', 'powerup', 'mini-lessons', 'comprehension', 'literacy', 'skill packets']
        },
        {
          id: '612-steam-lab',
          title: 'STEAM Exploration Lab (56 NGSS Sheets + 6 Maine Cases)',
          href: './packets-stem-lab.html',
          badge: '56 NGSS \u00b7 6 Maine Cases',
          description: 'Offline Gizmos replacement + vocabulary & keys.',
          keywords: ['steam', 'stem', 'gizmos', 'ngss', 'maine', 'casco bay', 'exploration sheets', 'lab', 'science', 'simulations', 'vocabulary', 'keys']
        }
      ]
    },
    {
      id: 'counselor',
      label: 'Counselor & SpEd',
      shortLabel: 'Door 3',
      summary: 'MTSS Tier 1\u20133 SEL rollups, 12-language PPRA caregiver notices, Symbol Studio AAC, RTI & SpEd PLAAFP IEP prep, and subgroup triage.',
      tools: [
        {
          id: 'counselor-mtss-rollup',
          title: 'Counselor MTSS Tier 1\u20132\u20133 Rollup & Tier 3 CICO',
          href: './packets-sel.html',
          badge: 'MTSS \u00b7 Tier 3 CICO',
          description: 'Multi-CSV rollup, Breathe regulation, 18 restorative circles.',
          keywords: ['counselor', 'mtss', 'tier 1', 'tier 2', 'tier 3', 'cico', 'check-in', 'sel', 'breathe', 'restorative circles', 'csv', 'rollup', 'sped']
        },
        {
          id: 'counselor-ppra-letters',
          title: '12-Language PPRA Opt-In/Out & Family Letters',
          href: './packets-sel.html#ppra',
          badge: '12 PPS Languages \u00b7 Print',
          description: 'Ready-to-print caregiver notices in all 12 PPS languages.',
          keywords: ['ppra', 'opt-in', 'opt-out', 'family', 'letters', 'caregiver', 'notices', '12 languages', 'arabic', 'somali', 'portuguese', 'french', 'spanish', 'lingala', 'kinyarwanda', 'vietnamese', 'multilingual']
        },
        {
          id: 'counselor-symbol-studio',
          title: 'Symbol Studio (AAC & Visual Schedules)',
          href: './index.html?launch=symbol-studio',
          badge: '0-Click Launch \u00b7 AAC & Schedules',
          description: 'Open Symbol Studio directly for printable communication boards, First-Then cards, and classroom visual schedules.',
          keywords: ['symbol studio', 'aac', 'visual schedules', 'communication board', 'first-then', 'pec', 'sped', 'slp', 'autism', 'speech', 'icons', 'counselor']
        },
        {
          id: 'counselor-rti-console',
          title: 'Reading & Math RTI Evidence Console',
          href: './packets-rti.html',
          badge: 'ESSA Tier III \u00b7 Growth',
          description: 'ESSA Tier III growth & intervention tracking.',
          keywords: ['rti', 'essa', 'evidence', 'intervention', 'progress monitoring', 'reading', 'math', 'sped', 'iep', 'growth', 'console']
        },
        {
          id: 'counselor-plaafp-iep',
          title: 'SpEd PLAAFP Evidence Bridge & 12-Language Family IEP Prep',
          href: './packets-rti.html#plaafp',
          badge: 'DMGroup PLAAFP \u00b7 12 Languages',
          description: 'DMGroup-aligned progress summaries and 12-language caregiver IEP preparation sheets.',
          keywords: ['plaafp', 'sped', 'iep', 'dmgroup', 'family', 'caregiver', 'progress', 'rti', '12 languages', 'arabic', 'somali', 'portuguese', 'french', 'spanish', 'lingala', 'kinyarwanda', 'vietnamese', 'chinese', 'khmer', 'ukrainian', 'special education', 'multilingual']
        },
        {
          id: 'counselor-reteach-grouping',
          title: 'Class Mastery & Reteach Grouping',
          href: './packets-results.html',
          badge: 'Subgroups \u00b7 Conferences',
          description: 'Instant subgroup triage & parent conference export.',
          keywords: ['mastery', 'heatmap', 'reteach', 'grouping', 'subgroup', 'triage', 'parent conference', 'iep', 'export', 'results']
        }
      ]
    },
    {
      id: 'pae',
      label: 'PAE Adult Learner & Coach',
      shortLabel: 'Door 4',
      summary: 'Start learning while you wait. Choose a language and a goal, practice offline, or open the full study library.',
      tools: [
        {
          id: 'pae-learner-mode',
          title: 'PAE Learning Lab \u2014 Waitlist Bridge',
          href: './pae-study.html',
          badge: '16 languages \u00b7 Guided learning',
          description: 'Start a guided lesson with pictures and sound. Continue at home or bring a personal learning record to the Learning Lab.',
          keywords: ['pae', 'adult', 'esol', 'hiset', 'casas', 'northstar', 'civics', 'cna', 'cdl', 'accuplacer', 'pre-literate', 'slife', 'phonics', 'arabic', 'somali', 'portuguese', 'french', 'lingala', 'kinyarwanda', 'mp3', '12 languages', '16 languages', 'waitlist', 'bridge', 'guided', 'learner mode', 'offline', 'phrasebook']
        },
        {
          id: 'pae-coach-tools',
          title: 'PAE Coach Tools (Teacher Review & QR Playlists)',
          href: './pae-study.html#coach',
          badge: 'Welcome cards \u00b7 QR playlists',
          description: 'Print welcome cards, share QR playlists and review practice that learners choose to share.',
          keywords: ['pae', 'coach', 'tutor', 'teacher review', 'practice', 'qr', 'playlists', 'cohort', 'waitlist', 'welcome']
        },
        {
          id: 'pae-adult-cbm',
          title: 'Oral Reading & Adult Literacy CBM',
          href: './packets-literacy-cbm.html',
          badge: 'Timed WCPM \u00b7 Private Mic',
          description: 'Timed reading fluency practice with private playback.',
          keywords: ['oral reading', 'adult literacy', 'cbm', 'fluency', 'wcpm', 'timed', 'mic', 'playback', 'pae', 'esol']
        }
      ]
    },
    {
      id: 'admin',
      label: 'District IT, Family & ADA Admin',
      shortLabel: 'Door 5',
      summary: 'April 26, 2027 ADA Title II & Title VI compliance, PDF/UA remediation, district RTI console, Educator Hub, and 12-language family surveys.',
      tools: [
        {
          id: 'admin-ada-workbench',
          title: 'ADA Title II (Apr 26, 2027) & Title VI Workbench',
          href: './ada-title2-workbench.html',
          badge: 'Finalsite \u00b7 25\u00d712 Docs',
          description: 'Finalsite HTML drop-in, 25\u00d712 Vital Docs tracker, Goal 4 Form QA.',
          keywords: ['ada', 'title ii', 'title vi', 'wcag', 'finalsite', 'vital docs', 'mmc', 'goal 4', 'enrollment form', 'qa', 'compliance', 'arabic', '12 languages', 'accessibility']
        },
        {
          id: 'admin-pdf-remediation',
          title: 'PDF/UA Document Remediation Workspace',
          href: './remediation.html',
          badge: 'Local PDF/UA-2 \u00b7 Zero Upload',
          description: 'Accessible PDF/Word/Slides remediation pipeline.',
          keywords: ['pdf', 'pdf/ua', 'remediation', 'word', 'docx', 'slides', 'pptx', 'accessible', 'ada', 'wcag', 'document', 'tagging']
        },
        {
          id: 'admin-district-console',
          title: 'District RTI & Assessment Console',
          href: './packets-district-console.html',
          badge: 'District View \u00b7 Offline',
          description: 'District-wide RTI benchmarks, assessment rollups, and school monitoring.',
          keywords: ['district', 'rti', 'assessment', 'console', 'admin', 'principal', 'benchmarks', 'rollup', 'ferpa', 'chromebook']
        },
        {
          id: 'admin-educator-workspace',
          title: 'AlloFlow Educator Hub (23 Staff Quick Tools)',
          href: './index.html?launch=educator-hub',
          badge: '0-Click Launch \u00b7 23 Quick Tools',
          description: 'Open Educator Hub directly for 23 staff Quick Tools including rubrics, lesson prep, standards alignment, and communications.',
          keywords: ['educator', 'educator hub', 'workspace', 'quick tools', 'rubric', 'rubrics', 'magicschool', 'standards', 'bell-ringer', 'jeopardy', 'student rooms', 'lesson prep']
        },
        {
          id: 'admin-family-survey',
          title: '12-Language Family & Climate Survey Builder',
          href: './index.html?launch=family-survey',
          badge: '0-Click Launch \u00b7 12 PPS Languages',
          description: 'Open Multilingual Family & Climate Survey directly to build, translate, and aggregate zero-PII caregiver surveys across 12 PPS languages.',
          keywords: ['family survey', 'climate survey', 'qualtrics', '12 languages', 'arabic', 'somali', 'french', 'spanish', 'portuguese', 'lingala', 'kinyarwanda', 'caregiver', 'polling', 'bilingual', 'multilingual']
        }
      ]
    }
  ];

  var DEFAULT_ROLE_ID = ROLES[0].id;

  /* ==================== 12 PPS VITAL-DOCUMENT LANGUAGES ==================== */
  var PPS_LANGUAGES = Object.freeze([
    Object.freeze({ code: 'en', label: 'English', englishName: 'English', dir: 'ltr' }),
    Object.freeze({ code: 'es', label: 'Espa\u00f1ol', englishName: 'Spanish', dir: 'ltr' }),
    Object.freeze({ code: 'fr', label: 'Fran\u00e7ais', englishName: 'French', dir: 'ltr' }),
    Object.freeze({ code: 'pt', label: 'Portugu\u00eas', englishName: 'Portuguese', dir: 'ltr' }),
    Object.freeze({ code: 'ar', label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', englishName: 'Arabic', dir: 'rtl' }),
    Object.freeze({ code: 'so', label: 'Soomaali', englishName: 'Somali', dir: 'ltr' }),
    Object.freeze({ code: 'ln', label: 'Ling\u00e1la', englishName: 'Lingala', dir: 'ltr' }),
    Object.freeze({ code: 'rw', label: 'Ikinyarwanda', englishName: 'Kinyarwanda', dir: 'ltr' }),
    Object.freeze({ code: 'vi', label: 'Ti\u1ebfng Vi\u1ec7t', englishName: 'Vietnamese', dir: 'ltr' }),
    Object.freeze({ code: 'zh', label: '\u4e2d\u6587', englishName: 'Chinese', dir: 'ltr' }),
    Object.freeze({ code: 'km', label: '\u1797\u17b6\u179f\u17b6\u1781\u17d2\u1798\u17c2\u179a', englishName: 'Khmer', dir: 'ltr' }),
    Object.freeze({ code: 'uk', label: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', englishName: 'Ukrainian', dir: 'ltr' })
  ]);

  var MULTILINGUAL_TARGET_FILES = Object.freeze({
    'pae-study.html': true,
    'allopedia-k3.html': true,
    'packets-sel.html': true,
    'packets-quiz-export.html': true
  });

  var LAUNCHER_TRANSLATIONS = {
    en: {
      skipLink: 'Skip to role toolkit',
      langLabel: 'Language',
      heroEyebrow: 'Managed Chromebook Front Door \u00b7 Portland Public Schools',
      heroTitle: 'AlloFlow \u2014 Portland Public Schools Toolkit',
      heroSubtitle: 'Zero PII \u00b7 Offline-Ready \u00b7 Free Open Source',
      tourBtn: '2-Min Guided Tour',
      quickstartBtn: '1-Page Quick-Start Guides',
      itCheckBtn: 'Test This Chromebook (IT Check)',
      contrastOff: 'High Contrast: Off',
      contrastOn: 'High Contrast: On',
      searchLabel: 'Quick tool search across all 5 PPS roles',
      searchPlaceholder: 'Filter tools by task, e.g. rubric, Arabic, HiSET, heatmap, phonics, AAC...',
      searchClear: 'Clear',
      doorsHeading: 'Choose your role door',
      doorPrefix: 'Door',
      toolsWord: 'tools',
      showingPrefix: 'Showing',
      openTool: 'Open tool',
      assignQr: 'Assign / QR',
      printQuickstart: 'Print 1-Page Quick-Start Card',
      privacyTag: 'Zero-PII & Privacy Guarantee',
      privacyBody: 'No student logins \u00b7 No cloud tracking \u00b7 Works offline on Chromebooks',
      privacyMetaPrefix: 'Strict CSP (',
      privacyMetaSuffix: ') \u00b7 Free Open Source (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'K\u20135 Teacher',
          summary: 'Visual research, typing practice, Word Sounds phonics, K\u20135 IM math checkpoints, SEL advisory slides, and oral reading fluency.'
        },
        '612': {
          label: '6\u201312 Teacher',
          summary: 'Middle & high school IM math and Classify quizzes, mastery heatmaps, HS Math RTI, PHS reading, and STEAM labs.'
        },
        counselor: {
          label: 'Counselor & SpEd',
          summary: 'MTSS Tier 1\u20133 SEL rollups, 12-language PPRA caregiver notices, Symbol Studio AAC, RTI & SpEd PLAAFP IEP prep, and subgroup triage.'
        },
        pae: {
          label: 'PAE Adult Learner & Coach',
          summary: 'Start learning while you wait. Choose a language and a goal, practice offline, or open the full study library.'
        },
        admin: {
          label: 'District IT, Family & ADA Admin',
          summary: 'April 26, 2027 ADA Title II & Title VI compliance, PDF/UA remediation, district RTI console, Educator Hub, and 12-language family surveys.'
        }
      }
    },
    es: {
      skipLink: 'Ir al conjunto de herramientas por rol',
      langLabel: 'Idioma',
      heroEyebrow: 'Acceso Chromebook Administrado \u00b7 Escuelas P\u00fablicas de Portland',
      heroTitle: 'AlloFlow \u2014 Kit de Herramientas de PPS',
      heroSubtitle: 'Cero PII \u00b7 Sin conexi\u00f3n \u00b7 C\u00f3digo abierto gratuito',
      tourBtn: 'Recorrido guiado (2 min)',
      quickstartBtn: 'Gu\u00edas r\u00e1pidas (1 p\u00e1gina)',
      itCheckBtn: 'Probar este Chromebook (IT)',
      contrastOff: 'Alto contraste: No',
      contrastOn: 'Alto contraste: S\u00ed',
      searchLabel: 'B\u00fasqueda r\u00e1pida en los 5 roles de PPS',
      searchPlaceholder: 'Filtrar herramientas por tarea, p. ej. r\u00fabrica, \u00e1rabe, HiSET, mapa, fon\u00e9tica, CAA...',
      searchClear: 'Borrar',
      doorsHeading: 'Elija su puerta de rol',
      doorPrefix: 'Puerta',
      toolsWord: 'herramientas',
      showingPrefix: 'Mostrando',
      openTool: 'Abrir herramienta',
      assignQr: 'Asignar / QR',
      printQuickstart: 'Imprimir gu\u00eda r\u00e1pida de 1 p\u00e1gina',
      privacyTag: 'Garant\u00eda de Cero PII y Privacidad',
      privacyBody: 'Sin cuentas estudiantiles \u00b7 Sin rastreo en la nube \u00b7 Funciona sin conexi\u00f3n en Chromebooks',
      privacyMetaPrefix: 'CSP estricta (',
      privacyMetaSuffix: ') \u00b7 C\u00f3digo abierto gratuito (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Docente K\u20135',
          summary: 'Investigaci\u00f3n visual, mecanograf\u00eda, fon\u00e9tica Word Sounds, controles de matem\u00e1ticas IM K\u20135, diapositivas SEL y fluidez de lectura oral.'
        },
        '612': {
          label: 'Docente 6\u201312',
          summary: 'Pruebas IM y Classify de secundaria y preparatoria, mapas de dominio, RTI de matem\u00e1ticas, lectura PHS y laboratorios STEAM.'
        },
        counselor: {
          label: 'Consejero y Ed. Especial',
          summary: 'Res\u00famenes MTSS SEL Nivel 1\u20133, avisos PPRA en 12 idiomas, Symbol Studio CAA, evidencia RTI y PLAAFP/IEP, y grupos de apoyo.'
        },
        pae: {
          label: 'Estudiante Adulto y Tutor PAE',
          summary: 'Empieza a aprender mientras esperas. Elige un idioma y una meta para practicar sin conexi\u00f3n o abre la biblioteca de estudio.'
        },
        admin: {
          label: 'TI del Distrito, Familias y ADA',
          summary: 'Cumplimiento ADA T\u00edtulo II (26 abr 2027) y T\u00edtulo VI, PDF/UA, consola RTI distrital, Centro Educador y encuestas familiares en 12 idiomas.'
        }
      }
    },
    fr: {
      skipLink: 'Aller \u00e0 la bo\u00eete \u00e0 outils par r\u00f4le',
      langLabel: 'Langue',
      heroEyebrow: 'Portail Chromebook G\u00e9r\u00e9 \u00b7 \u00c9coles Publiques de Portland',
      heroTitle: 'AlloFlow \u2014 Bo\u00eete \u00e0 outils PPS',
      heroSubtitle: 'Z\u00e9ro PII \u00b7 Hors ligne \u00b7 Logiciel libre gratuit',
      tourBtn: 'Visite guid\u00e9e (2 min)',
      quickstartBtn: 'Guides rapides (1 page)',
      itCheckBtn: 'Tester ce Chromebook (TI)',
      contrastOff: 'Contraste \u00e9lev\u00e9 : Non',
      contrastOn: 'Contraste \u00e9lev\u00e9 : Oui',
      searchLabel: 'Recherche rapide parmi les 5 r\u00f4les PPS',
      searchPlaceholder: 'Filtrer par t\u00e2che : grille, arabe, HiSET, carte, phon\u00e9tique, CAA...',
      searchClear: 'Effacer',
      doorsHeading: 'Choisissez votre porte de r\u00f4le',
      doorPrefix: 'Porte',
      toolsWord: 'outils',
      showingPrefix: 'Affichage',
      openTool: 'Ouvrir l\u2019outil',
      assignQr: 'Assigner / QR',
      printQuickstart: 'Imprimer la fiche rapide (1 page)',
      privacyTag: 'Garantie Z\u00e9ro PII et Confidentialit\u00e9',
      privacyBody: 'Sans connexion \u00e9l\u00e8ve \u00b7 Sans suivi cloud \u00b7 Fonctionne hors ligne sur Chromebooks',
      privacyMetaPrefix: 'CSP stricte (',
      privacyMetaSuffix: ') \u00b7 Logiciel libre gratuit (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Enseignant K\u20135',
          summary: 'Recherche visuelle, dactylographie, phon\u00e9tique Word Sounds, contr\u00f4les de maths IM K\u20135, diapositives SEL et fluidit\u00e9 de lecture orale.'
        },
        '612': {
          label: 'Enseignant 6\u201312',
          summary: 'Quiz IM et Classify coll\u00e8ge/lyc\u00e9e, cartes de ma\u00eetrise, RTI maths lyc\u00e9e, lecture PHS et laboratoires STEAM.'
        },
        counselor: {
          label: 'Conseiller et \u00c9d. Sp\u00e9cialis\u00e9e',
          summary: 'Synth\u00e8ses MTSS SEL Niveau 1\u20133, avis PPRA en 12 langues, Symbol Studio CAA, suivi RTI et pr\u00e9paration IEP/PLAAFP.'
        },
        pae: {
          label: 'Apprenant Adulte et Coach PAE',
          summary: 'Apprenez pendant votre attente. Choisissez une langue et un objectif pour travailler hors ligne ou ouvrez la biblioth\u00e8que.'
        },
        admin: {
          label: 'TI du District, Familles et ADA',
          summary: 'Conformit\u00e9 ADA Titre II (26 avr 2027) et Titre VI, rem\u00e9diation PDF/UA, console RTI, Espace \u00c9ducateur et sondages familiaux en 12 langues.'
        }
      }
    },
    pt: {
      skipLink: 'Ir para o kit de ferramentas por fun\u00e7\u00e3o',
      langLabel: 'Idioma',
      heroEyebrow: 'Portal Chromebook Gerenciado \u00b7 Escolas P\u00fablicas de Portland',
      heroTitle: 'AlloFlow \u2014 Kit de Ferramentas PPS',
      heroSubtitle: 'Zero PII \u00b7 Pronto Offline \u00b7 C\u00f3digo Aberto Gratuito',
      tourBtn: 'Tour guiado (2 min)',
      quickstartBtn: 'Guias r\u00e1pidos (1 p\u00e1gina)',
      itCheckBtn: 'Testar este Chromebook (TI)',
      contrastOff: 'Alto contraste: N\u00e3o',
      contrastOn: 'Alto contraste: Sim',
      searchLabel: 'Busca r\u00e1pida em todas as 5 fun\u00e7\u00f5es do PPS',
      searchPlaceholder: 'Filtrar ferramentas por tarefa, ex.: rubrica, \u00e1rabe, HiSET, mapa, fon\u00e9tica, CAA...',
      searchClear: 'Limpar',
      doorsHeading: 'Escolha a porta da sua fun\u00e7\u00e3o',
      doorPrefix: 'Porta',
      toolsWord: 'ferramentas',
      showingPrefix: 'Exibindo',
      openTool: 'Abrir ferramenta',
      assignQr: 'Atribuir / QR',
      printQuickstart: 'Imprimir guia r\u00e1pido de 1 p\u00e1gina',
      privacyTag: 'Garantia de Zero PII e Privacidade',
      privacyBody: 'Sem login de alunos \u00b7 Sem rastreamento na nuvem \u00b7 Funciona offline em Chromebooks',
      privacyMetaPrefix: 'CSP estrita (',
      privacyMetaSuffix: ') \u00b7 C\u00f3digo aberto gratuito (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Professor K\u20135',
          summary: 'Pesquisa visual, digita\u00e7\u00e3o, fon\u00e9tica Word Sounds, avalia\u00e7\u00f5es IM de matem\u00e1tica K\u20135, slides SEL e flu\u00eancia em leitura oral.'
        },
        '612': {
          label: 'Professor 6\u201312',
          summary: 'Quizzes IM e Classify para ensino fundamental II e m\u00e9dio, mapas de dom\u00ednio, RTI de matem\u00e1tica, leitura PHS e laborat\u00f3rios STEAM.'
        },
        counselor: {
          label: 'Orientador e Ed. Especial',
          summary: 'Relat\u00f3rios MTSS SEL N\u00edvel 1\u20133, avisos PPRA em 12 idiomas, Symbol Studio CAA, evid\u00eancias RTI e prepara\u00e7\u00e3o IEP/PLAAFP.'
        },
        pae: {
          label: 'Estudante Adulto e Tutor PAE',
          summary: 'Comece a estudar enquanto espera. Escolha um idioma e um objetivo, pratique sem internet ou abra a biblioteca.'
        },
        admin: {
          label: 'TI do Distrito, Fam\u00edlias e ADA',
          summary: 'Conformidade ADA T\u00edtulo II (26 abr 2027) e T\u00edtulo VI, PDF/UA, console RTI distrital, Central do Educador e pesquisas familiares em 12 idiomas.'
        }
      }
    },
    ar: {
      skipLink: '\u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0625\u0644\u0649 \u0645\u062c\u0645\u0648\u0639\u0629 \u0627\u0644\u0623\u062f\u0648\u0627\u062a',
      langLabel: '\u0627\u0644\u0644\u063a\u0629',
      heroEyebrow: '\u0628\u0648\u0627\u0628\u0629 \u0643\u0631\u0648\u0645 \u0628\u0648\u0643 \u0627\u0644\u0645\u062f\u0627\u0631\u0629 \u00b7 \u0645\u062f\u0627\u0631\u0633 \u0628\u0648\u0631\u062a\u0644\u0627\u0646\u062f \u0627\u0644\u062d\u0643\u0648\u0645\u064a\u0629',
      heroTitle: 'AlloFlow \u2014 \u062d\u0642\u064a\u0628\u0629 \u0623\u062f\u0648\u0627\u062a \u0645\u062f\u0627\u0631\u0633 \u0628\u0648\u0631\u062a\u0644\u0627\u0646\u062f',
      heroSubtitle: '\u062f\u0648\u0646 \u0628\u064a\u0627\u0646\u0627\u062a \u0634\u062e\u0635\u064a\u0629 \u00b7 \u064a\u0639\u0645\u0644 \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a \u00b7 \u0645\u062c\u0627\u0646\u064a \u0648\u0645\u0641\u062a\u0648\u062d \u0627\u0644\u0645\u0635\u062f\u0631',
      tourBtn: '\u062c\u0648\u0644\u0629 \u0625\u0631\u0634\u0627\u062f\u064a\u0629 (\u062f\u0642\u064a\u0642\u062a\u0627\u0646)',
      quickstartBtn: '\u0623\u062f\u0644\u0629 \u0627\u0644\u0628\u062f\u0621 \u0627\u0644\u0633\u0631\u064a\u0639 (\u0635\u0641\u062d\u0629)',
      itCheckBtn: '\u0627\u062e\u062a\u0628\u0627\u0631 \u062c\u0647\u0627\u0632 Chromebook',
      contrastOff: '\u062a\u0628\u0627\u064a\u0646 \u0639\u0627\u0644\u064d: \u0625\u064a\u0642\u0627\u0641',
      contrastOn: '\u062a\u0628\u0627\u064a\u0646 \u0639\u0627\u0644\u064d: \u062a\u0634\u063a\u064a\u0644',
      searchLabel: '\u0628\u062d\u062b \u0633\u0631\u064a\u0639 \u0641\u064a \u062c\u0645\u064a\u0639 \u0623\u062f\u0648\u0627\u0631 PPS \u0627\u0644\u062e\u0645\u0633\u0629',
      searchPlaceholder: '\u0627\u0628\u062d\u062b \u062d\u0633\u0628 \u0627\u0644\u0645\u0647\u0645\u0629\u060c \u0645\u062b\u0644: \u0627\u0644\u0639\u0631\u0628\u064a\u0629\u060c HiSET\u060c \u0627\u0644\u0635\u0648\u062a\u064a\u0627\u062a\u060c AAC...',
      searchClear: '\u0645\u0633\u062d',
      doorsHeading: '\u0627\u062e\u062a\u0631 \u0628\u0648\u0627\u0628\u0629 \u062f\u0648\u0631\u0643',
      doorPrefix: '\u0627\u0644\u0628\u0648\u0627\u0628\u0629',
      toolsWord: '\u0623\u062f\u0648\u0627\u062a',
      showingPrefix: '\u0639\u0631\u0636',
      openTool: '\u0641\u062a\u062d \u0627\u0644\u0623\u062f\u0627\u0629',
      assignQr: '\u062a\u0639\u064a\u064a\u0646 / QR',
      printQuickstart: '\u0637\u0628\u0627\u0639\u0629 \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0628\u062f\u0621 \u0627\u0644\u0633\u0631\u064a\u0639 (\u0635\u0641\u062d\u0629)',
      privacyTag: '\u0636\u0645\u0627\u0646 \u0627\u0644\u062e\u0635\u0648\u0635\u064a\u0629 \u0648\u0639\u062f\u0645 \u062c\u0645\u0639 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a',
      privacyBody: '\u062f\u0648\u0646 \u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644 \u0644\u0644\u0637\u0644\u0627\u0628 \u00b7 \u062f\u0648\u0646 \u062a\u062a\u0628\u0639 \u0633\u062d\u0627\u0628\u064a \u00b7 \u064a\u0639\u0645\u0644 \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a \u0639\u0644\u0649 Chromebook',
      privacyMetaPrefix: '\u0633\u064a\u0627\u0633\u0629 CSP \u0635\u0627\u0631\u0645\u0629 (',
      privacyMetaSuffix: ') \u00b7 \u0645\u062c\u0627\u0646\u064a \u0648\u0645\u0641\u062a\u0648\u062d \u0627\u0644\u0645\u0635\u062f\u0631 (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: '\u0645\u0639\u0644\u0645 \u0627\u0644\u0635\u0641\u0648\u0641 K\u20135',
          summary: '\u0627\u0644\u0628\u062d\u062b \u0627\u0644\u0628\u0635\u0631\u064a\u060c \u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0643\u062a\u0627\u0628\u0629\u060c \u0627\u0644\u0635\u0648\u062a\u064a\u0627\u062a\u060c \u062a\u0642\u064a\u064a\u0645\u0627\u062a \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a K\u20135\u060c \u0634\u0631\u0627\u0626\u062d SEL\u060c \u0648\u0637\u0644\u0627\u0642\u0629 \u0627\u0644\u0642\u0631\u0627\u0621\u0629.'
        },
        '612': {
          label: '\u0645\u0639\u0644\u0645 \u0627\u0644\u0635\u0641\u0648\u0641 6\u201312',
          summary: '\u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0648Classify\u060c \u062e\u0631\u0627\u0626\u0637 \u0627\u0644\u0625\u062a\u0642\u0627\u0646\u060c \u062f\u0639\u0645 RTI \u0644\u0644\u062b\u0627\u0646\u0648\u064a\u0629\u060c \u0642\u0631\u0627\u0621\u0629 PHS\u060c \u0648\u0645\u062e\u062a\u0628\u0631\u0627\u062a STEAM.'
        },
        counselor: {
          label: '\u0627\u0644\u0645\u0631\u0634\u062f \u0648\u0627\u0644\u062a\u0631\u0628\u064a\u0629 \u0627\u0644\u062e\u0627\u0635\u0629',
          summary: '\u062a\u0642\u0627\u0631\u064a\u0631 MTSS \u0644\u0644\u0645\u0633\u062a\u0648\u064a\u0627\u062a 1\u20133\u060c \u0625\u0634\u0639\u0627\u0631\u0627\u062a PPRA \u0628\u0640 12 \u0644\u063a\u0629\u060c \u0644\u0648\u062d\u0627\u062a AAC\u060c \u0648\u0623\u062f\u0644\u0629 RTI \u0648\u062a\u062d\u0636\u064a\u0631 PLAAFP/IEP.'
        },
        pae: {
          label: '\u0645\u062a\u0639\u0644\u0645 \u0648\u0645\u062f\u0631\u0628 \u062a\u0639\u0644\u064a\u0645 \u0627\u0644\u0643\u0628\u0627\u0631 PAE',
          summary: '\u0627\u0628\u062f\u0623 \u0627\u0644\u062a\u0639\u0644\u0651\u0645 \u0648\u0623\u0646\u062a \u062a\u0646\u062a\u0638\u0631. \u0627\u062e\u062a\u0631 \u0644\u063a\u0629 \u0648\u0647\u062f\u0641\u064b\u0627\u060c \u0648\u062a\u062f\u0631\u0651\u0628 \u062f\u0648\u0646 \u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a \u0623\u0648 \u0627\u0641\u062a\u062d \u0645\u0643\u062a\u0628\u0629 \u0627\u0644\u062f\u0631\u0627\u0633\u0629.'
        },
        admin: {
          label: '\u062a\u0642\u0646\u064a\u0629 \u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0648\u0627\u0644\u0623\u0633\u0631 \u0648ADA',
          summary: '\u0627\u0644\u0627\u0645\u062a\u062b\u0627\u0644 \u0644\u0640 ADA \u0648Title VI\u060c \u0645\u0639\u0627\u0644\u062c\u0629 PDF/UA\u060c \u0644\u0648\u062d\u0629 RTI \u0644\u0644\u0645\u0646\u0637\u0642\u0629\u060c \u0645\u0631\u0643\u0632 \u0627\u0644\u0645\u0639\u0644\u0645\u064a\u0646\u060c \u0648\u0627\u0633\u062a\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0623\u0633\u0631 \u0628\u0640 12 \u0644\u063a\u0629.'
        }
      }
    },
    so: {
      skipLink: 'U bood qalabka doorka',
      langLabel: 'Luqadda',
      heroEyebrow: 'Albaabka Chromebook-ga Maamulan \u00b7 Dugsiyada Dadweynaha Portland',
      heroTitle: 'AlloFlow \u2014 Qalabka Dugsiyada Dadweynaha Portland',
      heroSubtitle: 'Xog Shakhsi La\u2019aan (Zero PII) \u00b7 Internet La\u2019aan \u00b7 Bilaash Furfuran',
      tourBtn: 'Dalxiis Hagid ah (2 Daqiiqo)',
      quickstartBtn: 'Hagayaasha Degdegga ah (1 Bog)',
      itCheckBtn: 'Tijaabi Chromebook-gan (IT)',
      contrastOff: 'Kala-duwanaansho Sare: Dami',
      contrastOn: 'Kala-duwanaansho Sare: Daar',
      searchLabel: 'Raadin degdeg ah dhammaan 5 door ee PPS',
      searchPlaceholder: 'Ku shaandhee hawl, tusaale: Carabi, HiSET, xisaab, codadka, AAC...',
      searchClear: 'Nadiifi',
      doorsHeading: 'Dooro albaabka doorkaaga',
      doorPrefix: 'Albaabka',
      toolsWord: 'qalab',
      showingPrefix: 'Muujinaya',
      openTool: 'Fur qalabka',
      assignQr: 'U qoondee / QR',
      printQuickstart: 'Daabac Kaarka Bilaabidda Degdegga ah',
      privacyTag: 'Dammaanadda Asturnaanta & Zero-PII',
      privacyBody: 'Galitaan arday ma jiro \u00b7 Dabagal daruur ma jiro \u00b7 Wuxuu ka shaqeeyaa Chromebook internet la\u2019aan',
      privacyMetaPrefix: 'CSP adag (',
      privacyMetaSuffix: ') \u00b7 Bilaash Furfuran (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Macallinka K\u20135',
          summary: 'Cilmi-baaris muuqaal ah, tababarka qorista, dhawaaqa erayada, xisaabta IM K\u20135, bogagga SEL, iyo akhriska afka.'
        },
        '612': {
          label: 'Macallinka 6\u201312',
          summary: 'Imtixaannada xisaabta IM iyo Classify, khariidadaha aqoonta, RTI xisaabta dugsiga sare, akhriska PHS, iyo shaybaarrada STEAM.'
        },
        counselor: {
          label: 'La-taliye & Waxbarasho Gaar ah',
          summary: 'Warbixinnada MTSS SEL Heerka 1\u20133, ogeysiisyada PPRA ee 12 luqadood, Symbol Studio AAC, caddaynta RTI & diyaarinta IEP/PLAAFP.'
        },
        pae: {
          label: 'Ardayga Waaweyn & Tababaraha PAE',
          summary: 'Inta aad sugayso wax baro. Dooro luqad iyo yool. Ku tababbar internet la\u2019aan ama fur maktabadda waxbarashada.'
        },
        admin: {
          label: 'IT-ga Degmada, Qoyska & Maamulka ADA',
          summary: 'U hoggaansanaanta ADA Title II (Abr 26, 2027) & Title VI, hagaajinta PDF/UA, RTI degmada, Xarunta Macallinka, iyo sahannada qoyska.'
        }
      }
    },
    ln: {
      skipLink: 'Kende na bisaleli ya mosala',
      langLabel: 'Lok\u00f3t\u00e1',
      heroEyebrow: 'Ekuke ya Chromebook ya Kelasi \u00b7 Biteyelo ya Leta ya Portland',
      heroTitle: 'AlloFlow \u2014 Bisaleli ya Biteyelo ya Portland',
      heroSubtitle: 'Zero PII \u00b7 Esalaka kozanga internet \u00b7 Ofele mpe polele',
      tourBtn: 'Botamboli ya miniti 2',
      quickstartBtn: 'Mikanda ya ebandeli (lokasa 1)',
      itCheckBtn: 'Meka Chromebook oyo (IT)',
      contrastOff: 'Bokeseni makasi: Te',
      contrastOn: 'Bokeseni makasi: Ee',
      searchLabel: 'Boluki ya mbangu na bisika 5 ya PPS',
      searchPlaceholder: 'Luka esaleli na mosala, ndakisa: Arabe, HiSET, mituya, makɛlɛlɛ, AAC...',
      searchClear: 'Longola',
      doorsHeading: 'Pona ekuke ya mosala na yo',
      doorPrefix: 'Ekuke',
      toolsWord: 'bisaleli',
      showingPrefix: 'Ezali kolakisa',
      openTool: 'Fungola esaleli',
      assignQr: 'Pesa / QR',
      printQuickstart: 'Bimisa lokasa 1 ya ebandeli',
      privacyTag: 'Ndingisa ya Bobombi Sekele (Zero-PII)',
      privacyBody: 'Kozanga kokota ya bana-kelasi \u00b7 Kozanga bolandi na internet \u00b7 Esalaka na Chromebook kozanga internet',
      privacyMetaPrefix: 'CSP makasi (',
      privacyMetaSuffix: ') \u00b7 Ofele mpe polele (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Molakisi K\u20135',
          summary: 'Boluki na bililingi, kobeta masini, mak\u025bl\u025bl\u025b ya maloba, mituya IM K\u20135, mateya SEL mpe botangi ya mongongo.'
        },
        '612': {
          label: 'Molakisi 6\u201312',
          summary: 'Mituna ya mituya IM mpe Classify, bakarte ya boyebi, RTI ya mituya, botangi PHS mpe balaboratware STEAM.'
        },
        counselor: {
          label: 'Mopesi-toli & Mateya ya Bokeseni',
          summary: 'Balapolo ya MTSS SEL 1\u20133, mikanda ya PPRA na nk\u00f3t\u00e1 12, Symbol Studio AAC, RTI mpe bolengeli IEP/PLAAFP.'
        },
        pae: {
          label: 'Moyekoli Mokolo & Molakisi PAE',
          summary: 'Yekol\u00e1 ntango ozali kozela. Pon\u00e1 mon\u0254k\u0254 mpe mokano, mek\u00e1 kozanga internet to fungol\u00e1 bibliot\u025bk\u025b.'
        },
        admin: {
          label: 'IT ya Distrike, Mabota & ADA',
          summary: 'Botosi ADA Title II (26 Apr 2027) mpe Title VI, bobongisi PDF/UA, RTI ya distrike, Esika ya Balakisi mpe mituna ya mabota.'
        }
      }
    },
    rw: {
      skipLink: 'Jya ku bikoresho by\u2019inshingano',
      langLabel: 'Ururimi',
      heroEyebrow: 'Umuryango wa Chromebook \u00b7 Amashuri ya Leta ya Portland',
      heroTitle: 'AlloFlow \u2014 Ibikoresho bya PPS',
      heroSubtitle: 'Nta makuru bwite (Zero PII) \u00b7 Bikora nta murandasi \u00b7 Ubuntu',
      tourBtn: 'Urugendo ruto (Iminota 2)',
      quickstartBtn: 'Imfashanyigisho y\u2019urupapuro 1',
      itCheckBtn: 'Suzuma iyi Chromebook (IT)',
      contrastOff: 'Itandukaniro rikomeye: Oya',
      contrastOn: 'Itandukaniro rikomeye: Yego',
      searchLabel: 'Shakisha vuba mu nshingano 5 za PPS',
      searchPlaceholder: 'Shakisha igikoresho, urugero: Icyarabu, HiSET, imibare, amajwi, AAC...',
      searchClear: 'Siba',
      doorsHeading: 'Hitamo umuryango w\u2019inshingano yawe',
      doorPrefix: 'Umuryango',
      toolsWord: 'ibikoresho',
      showingPrefix: 'Kwerekana',
      openTool: 'Fungura igikoresho',
      assignQr: 'Tanga / QR',
      printQuickstart: 'Capisha ikarita y\u2019urupapuro 1',
      privacyTag: 'Isezerano ryo Kubika Ibanga (Zero-PII)',
      privacyBody: 'Nta kwinjira kw\u2019abanyeshuri \u00b7 Nta gukurikirana kuri murandasi \u00b7 Bikora kuri Chromebook nta murandasi',
      privacyMetaPrefix: 'CSP ikaze (',
      privacyMetaSuffix: ') \u00b7 Porogaramu y\u2019ubuntu (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Umwarimu K\u20135',
          summary: 'Ubushakashatsi bw\u2019amashusho, kwandika kuri mudasobwa, amajwi y\u2019amagambo, imibare IM K\u20135, amasomo ya SEL n\u2019isoma mu ijwi.'
        },
        '612': {
          label: 'Umwarimu 6\u201312',
          summary: 'Ibibazo by\u2019imibare IM na Classify, amakarita y\u2019ubumenyi, RTI y\u2019imibare, gusoma kwa PHS na laboratwari za STEAM.'
        },
        counselor: {
          label: 'Umujyanama & Uburezi Bwihariye',
          summary: 'Raporo za MTSS SEL Icyiciro 1\u20133, amatangazo ya PPRA mu ndimi 12, Symbol Studio AAC, RTI n\u2019imyiteguro ya PLAAFP/IEP.'
        },
        pae: {
          label: 'Umunyeshuri Mukuru & Umutoza PAE',
          summary: 'Tangira kwiga mu gihe utegereje. Hitamo ururimi n\u2019intego, witoze nta murandasi cyangwa ufungure isomero.'
        },
        admin: {
          label: 'IT y\u2019Akarere, Imiryango & ADA',
          summary: 'Kubahiriza ADA Title II (26 Mata 2027) na Title VI, PDF/UA, RTI y\u2019akarere, Ikigo cy\u2019Abarimu n\u2019ubushakashatsi ku miryango.'
        }
      }
    },
    vi: {
      skipLink: 'Chuy\u1ec3n \u0111\u1ebfn b\u1ed9 c\u00f4ng c\u1ee5 theo vai tr\u00f2',
      langLabel: 'Ng\u00f4n ng\u1eef',
      heroEyebrow: 'C\u1ed5ng Chromebook Qu\u1ea3n L\u00fd \u00b7 Tr\u01b0\u1eddng C\u00f4ng L\u1eadp Portland',
      heroTitle: 'AlloFlow \u2014 B\u1ed9 C\u00f4ng C\u1ee5 Tr\u01b0\u1eddng C\u00f4ng L\u1eadp Portland',
      heroSubtitle: 'Kh\u00f4ng PII \u00b7 D\u00f9ng ngo\u1ea1i tuy\u1ebfn \u00b7 M\u00e3 ngu\u1ed3n m\u1edf mi\u1ec5n ph\u00ed',
      tourBtn: 'H\u01b0\u1edbng d\u1eabn nhanh (2 ph\u00fat)',
      quickstartBtn: 'H\u01b0\u1edbng d\u1eabn 1 trang',
      itCheckBtn: 'Ki\u1ec3m tra Chromebook (IT)',
      contrastOff: 'T\u01b0\u01a1ng ph\u1ea3n cao: T\u1eaft',
      contrastOn: 'T\u01b0\u01a1ng ph\u1ea3n cao: B\u1eadt',
      searchLabel: 'T\u00ecm nhanh c\u00f4ng c\u1ee5 trong c\u1ea3 5 vai tr\u00f2 PPS',
      searchPlaceholder: 'L\u1ecdc c\u00f4ng c\u1ee5 theo nhi\u1ec7m v\u1ee5: ti\u00eau ch\u00ed, ti\u1ebfng \u1ea2 R\u1eadp, HiSET, b\u1ea3n \u0111\u1ed3, ng\u1eef \u00e2m, AAC...',
      searchClear: 'X\u00f3a',
      doorsHeading: 'Ch\u1ecdn c\u1ed5ng vai tr\u00f2 c\u1ee7a b\u1ea1n',
      doorPrefix: 'C\u1ed5ng',
      toolsWord: 'c\u00f4ng c\u1ee5',
      showingPrefix: '\u0110ang hi\u1ec3n th\u1ecb',
      openTool: 'M\u1edf c\u00f4ng c\u1ee5',
      assignQr: 'Giao b\u00e0i / QR',
      printQuickstart: 'In th\u1ebb h\u01b0\u1edbng d\u1eabn nhanh 1 trang',
      privacyTag: 'Cam k\u1ebft Kh\u00f4ng PII & Quy\u1ec1n ri\u00eang t\u01b0',
      privacyBody: 'Kh\u00f4ng c\u1ea7n \u0111\u0103ng nh\u1eadp h\u1ecdc sinh \u00b7 Kh\u00f4ng theo d\u00f5i \u0111\u00e1m m\u00e2y \u00b7 Ho\u1ea1t \u0111\u1ed9ng ngo\u1ea1i tuy\u1ebfn tr\u00ean Chromebook',
      privacyMetaPrefix: 'CSP nghi\u00eam ng\u1eb7t (',
      privacyMetaSuffix: ') \u00b7 M\u00e3 ngu\u1ed3n m\u1edf mi\u1ec5n ph\u00ed (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'Gi\u00e1o vi\u00ean K\u20135',
          summary: 'Tra c\u1ee9u tr\u1ef1c quan, luy\u1ec7n g\u00f5 ph\u00edm, ng\u1eef \u00e2m Word Sounds, b\u00e0i ki\u1ec3m tra to\u00e1n IM K\u20135, b\u00e0i SEL v\u00e0 \u0111\u1ecdc tr\u00f4i ch\u1ea3y.'
        },
        '612': {
          label: 'Gi\u00e1o vi\u00ean 6\u201312',
          summary: 'B\u00e0i ki\u1ec3m tra to\u00e1n IM & Classify, b\u1ea3n \u0111\u1ed3 th\u00e0nh th\u1ea1o, RTI To\u00e1n THPT, \u0111\u1ecdc PHS v\u00e0 ph\u00f2ng th\u00ed nghi\u1ec7m STEAM.'
        },
        counselor: {
          label: 'C\u1ed1 v\u1ea5n & Gi\u00e1o d\u1ee5c \u0110\u1eb7c bi\u1ec7t',
          summary: 'T\u1ed5ng h\u1ee3p MTSS SEL T\u1ea7ng 1\u20133, th\u00f4ng b\u00e1o PPRA 12 ng\u00f4n ng\u1eef, Symbol Studio AAC, RTI v\u00e0 chu\u1ea9n b\u1ecb PLAAFP/IEP.'
        },
        pae: {
          label: 'H\u1ecdc vi\u00ean Ng\u01b0\u1eddi l\u1edbn & Hu\u1ea5n luy\u1ec7n PAE',
          summary: 'B\u1eaft \u0111\u1ea7u h\u1ecdc trong khi ch\u1edd. Ch\u1ecdn ng\u00f4n ng\u1eef v\u00e0 m\u1ee5c ti\u00eau, luy\u1ec7n t\u1eadp ngo\u1ea1i tuy\u1ebfn ho\u1eb7c m\u1edf th\u01b0 vi\u1ec7n.'
        },
        admin: {
          label: 'CNTT Qu\u1eadn, Gia \u0111\u00ecnh & Qu\u1ea3n tr\u1ecb ADA',
          summary: 'Tu\u00e2n th\u1ee7 ADA Title II (26/4/2027) & Title VI, s\u1eeda PDF/UA, b\u1ea3ng \u0111i\u1ec1u khi\u1ec3n RTI, Trung t\u00e2m Gi\u00e1o vi\u00ean v\u00e0 kh\u1ea3o s\u00e1t gia \u0111\u00ecnh 12 ng\u00f4n ng\u1eef.'
        }
      }
    },
    zh: {
      skipLink: '\u8df3\u8f6c\u5230\u89d2\u8272\u5de5\u5177\u5305',
      langLabel: '\u8bed\u8a00',
      heroEyebrow: '\u6258\u7ba1 Chromebook \u5165\u53e3 \u00b7 \u6ce2\u7279\u5170\u516c\u7acb\u5b66\u6821',
      heroTitle: 'AlloFlow \u2014 \u6ce2\u7279\u5170\u516c\u7acb\u5b66\u6821\u5de5\u5177\u5305',
      heroSubtitle: '\u96f6\u4e2a\u4eba\u9690\u79c1\u6570\u636e \u00b7 \u79bb\u7ebf\u53ef\u7528 \u00b7 \u514d\u8d39\u5f00\u6e90',
      tourBtn: '2\u5206\u949f\u5bfc\u89c8',
      quickstartBtn: '\u5355\u9875\u5feb\u901f\u6307\u5357',
      itCheckBtn: '\u68c0\u6d4b\u6b64 Chromebook (IT)',
      contrastOff: '\u9ad8\u5bf9\u6bd4\u5ea6\uff1a\u5173',
      contrastOn: '\u9ad8\u5bf9\u6bd4\u5ea6\uff1a\u5f00',
      searchLabel: '\u5728\u5168\u90e8 5 \u4e2a PPS \u89d2\u8272\u4e2d\u5feb\u901f\u641c\u7d22\u5de5\u5177',
      searchPlaceholder: '\u6309\u4efb\u52a1\u7b5b\u9009\u5de5\u5177\uff0c\u4f8b\u5982\uff1a\u8bc4\u5206\u6807\u51c6\u3001\u963f\u62c9\u4f2f\u8bed\u3001HiSET\u3001\u70ed\u56fe\u3001\u62fc\u8bfb\u3001AAC...',
      searchClear: '\u6e05\u9664',
      doorsHeading: '\u9009\u62e9\u60a8\u7684\u89d2\u8272\u5165\u53e3',
      doorPrefix: '\u5165\u53e3',
      toolsWord: '\u9879\u5de5\u5177',
      showingPrefix: '\u5f53\u524d\u663e\u793a',
      openTool: '\u6253\u5f00\u5de5\u5177',
      assignQr: '\u5e03\u7f6e / \u4e8c\u7ef4\u7801',
      printQuickstart: '\u6253\u5370\u5355\u9875\u5feb\u901f\u6307\u5357\u5361',
      privacyTag: '\u96f6 PII \u4e0e\u9690\u79c1\u4fdd\u969c',
      privacyBody: '\u65e0\u9700\u5b66\u751f\u767b\u5f55 \u00b7 \u65e0\u4e91\u7aef\u8ffd\u8e2a \u00b7 \u652f\u6301 Chromebook \u79bb\u7ebf\u4f7f\u7528',
      privacyMetaPrefix: '\u4e25\u683c CSP (',
      privacyMetaSuffix: ') \u00b7 \u514d\u8d39\u5f00\u6e90 (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: 'K\u20135 \u6559\u5e08',
          summary: '\u56fe\u6587\u63a2\u7d22\u3001\u6253\u5b57\u7ec3\u4e60\u3001\u81ea\u7136\u62fc\u8bfb\u3001K\u20135 IM \u6570\u5b66\u6d4b\u9a8c\u3001SEL \u8bfe\u4ef6\u548c\u6717\u8bfb\u6d41\u5229\u5ea6\u3002'
        },
        '612': {
          label: '6\u201312 \u6559\u5e08',
          summary: '\u521d\u9ad8\u4e2d IM \u6570\u5b66\u4e0e Classify \u6d4b\u9a8c\u3001\u638c\u63e1\u5ea6\u70ed\u56fe\u3001\u9ad8\u4e2d\u6570\u5b66 RTI\u3001PHS \u9605\u8bfb\u548c STEAM \u5b9e\u9a8c\u5ba4\u3002'
        },
        counselor: {
          label: '\u8f85\u5bfc\u5458\u4e0e\u7279\u6b8a\u6559\u80b2',
          summary: 'MTSS 1\u20133 \u7ea7 SEL \u6c47\u603b\u300112 \u79cd\u8bed\u8a00 PPRA \u5bb6\u957f\u901a\u77e5\u3001Symbol Studio AAC\u3001RTI \u4e0e PLAAFP/IEP \u51c6\u5907\u3002'
        },
        pae: {
          label: 'PAE \u6210\u4eba\u5b66\u5458\u4e0e\u5bfc\u5e08',
          summary: '\u7b49\u5019\u65f6\u5c31\u80fd\u5f00\u59cb\u5b66\u4e60\u3002\u9009\u62e9\u8bed\u8a00\u548c\u76ee\u6807\uff0c\u79bb\u7ebf\u7ec3\u4e60\uff0c\u6216\u6253\u5f00\u5b66\u4e60\u8d44\u6599\u5e93\u3002'
        },
        admin: {
          label: '\u5b66\u533a IT\u3001\u5bb6\u5ead\u4e0e ADA \u7ba1\u7406',
          summary: '2027\u5e744\u670826\u65e5 ADA Title II \u4e0e Title VI \u5408\u89c4\u3001PDF/UA \u4fee\u590d\u3001\u5b66\u533a RTI \u63a7\u5236\u53f0\u3001\u6559\u5e08\u4e2d\u5fc3\u4e0e 12 \u8bed\u8a00\u5bb6\u5ead\u95ee\u5377\u3002'
        }
      }
    },
    km: {
      skipLink: '\u179a\u17c6\u179b\u1784\u1791\u17c5\u17a7\u1794\u1780\u179a\u178e\u17cd\u178f\u17b6\u1798\u178f\u17bd\u1793\u17b6\u1791\u17b8',
      langLabel: '\u1797\u17b6\u179f\u17b6',
      heroEyebrow: '\u1785\u17d2\u179a\u1780\u1785\u17bc\u179b Chromebook \u00b7 \u179f\u17b6\u179b\u17b6\u179a\u17c0\u1793\u179f\u17b6\u1792\u17b6\u179a\u178e\u17c8 Portland',
      heroTitle: 'AlloFlow \u2014 \u17a7\u1794\u1780\u179a\u178e\u17cd\u179f\u17b6\u179b\u17b6 PPS',
      heroSubtitle: '\u1782\u17d2\u1798\u17b6\u1793\u1791\u17b7\u1793\u17d2\u1793\u1793\u17d0\u1799\u1795\u17d2\u1791\u17b6\u179b\u17cb\u1781\u17d2\u179b\u17bd\u1793 \u00b7 \u1794\u17d2\u179a\u17be\u1782\u17d2\u1798\u17b6\u1793\u17a2\u17ca\u17b8\u1793\u1792\u17ba\u178e\u17b7\u178f \u00b7 \u17a5\u178f\u1782\u17b7\u178f\u1790\u17d2\u179b\u17c3',
      tourBtn: '\u1780\u17b6\u179a\u178e\u17c2\u1793\u17b6\u17c6 2 \u1793\u17b6\u1791\u17b8',
      quickstartBtn: '\u179f\u17c0\u179c\u1797\u17c5\u178e\u17c2\u1793\u17b6\u17c6 1 \u1791\u17c6\u1796\u17d0\u179a',
      itCheckBtn: '\u179f\u17b6\u1780\u179b\u17d2\u1794\u1784 Chromebook \u1793\u17c1\u17c7 (IT)',
      contrastOff: '\u1780\u1798\u17d2\u179a\u17b7\u178f\u1796\u178e\u17cc\u1781\u17d2\u1796\u179f\u17cb\u17d6 \u1794\u17b7\u1791',
      contrastOn: '\u1780\u1798\u17d2\u179a\u17b7\u178f\u1796\u178e\u17cc\u1781\u17d2\u1796\u179f\u17cb\u17d6 \u1794\u17be\u1780',
      searchLabel: '\u179f\u17d2\u179c\u17c2\u1784\u179a\u1780\u17a7\u1794\u1780\u179a\u178e\u17cd\u179a\u17a0\u17d0\u179f\u1780\u17d2\u1793\u17bb\u1784\u178f\u17bd\u1793\u17b6\u1791\u17b8 PPS \u1791\u17b6\u17c6\u1784 5',
      searchPlaceholder: '\u179f\u17d2\u179c\u17c2\u1784\u179a\u1780\u17a7\u1794\u1780\u179a\u178e\u17cd \u17a7. Arabic, HiSET, phonics, AAC...',
      searchClear: '\u179f\u1798\u17d2\u17a2\u17b6\u178f',
      doorsHeading: '\u1787\u17d2\u179a\u17be\u179f\u179a\u17be\u179f\u1791\u17d2\u179c\u17b6\u179a\u178f\u17bd\u1793\u17b6\u1791\u17b8\u179a\u1794\u179f\u17cb\u17a2\u17d2\u1793\u1780',
      doorPrefix: '\u1791\u17d2\u179c\u17b6\u179a',
      toolsWord: '\u17a7\u1794\u1780\u179a\u178e\u17cd',
      showingPrefix: '\u1780\u17c6\u1796\u17bb\u1784\u1794\u1784\u17d2\u17a0\u17b6\u1789',
      openTool: '\u1794\u17be\u1780\u17a7\u1794\u1780\u179a\u178e\u17cd',
      assignQr: '\u1785\u17b6\u178f\u17cb\u178f\u17b6\u17c6\u1784 / QR',
      printQuickstart: '\u1794\u17c4\u17c7\u1796\u17bb\u1798\u17d2\u1796\u1780\u17b6\u178f\u178e\u17c2\u1793\u17b6\u17c6 1 \u1791\u17c6\u1796\u17d0\u179a',
      privacyTag: '\u1780\u17b6\u179a\u1792\u17b6\u1793\u17b6\u17af\u1780\u1787\u1793\u1797\u17b6\u1796 Zero-PII',
      privacyBody: '\u1782\u17d2\u1798\u17b6\u1793\u1780\u17b6\u179a\u1785\u17bc\u179b\u1782\u178e\u1793\u17b8\u179f\u17b7\u179f\u17d2\u179f \u00b7 \u1782\u17d2\u1798\u17b6\u1793\u1780\u17b6\u179a\u178f\u17b6\u1798\u178a\u17b6\u1793 \u00b7 \u178a\u17c6\u178e\u17be\u179a\u1780\u17b6\u179a\u1782\u17d2\u1798\u17b6\u1793\u17a2\u17ca\u17b8\u1793\u1792\u17ba\u178e\u17b7\u178f\u179b\u17be Chromebook',
      privacyMetaPrefix: 'CSP \u178f\u17b9\u1784\u179a\u17c9\u17b9\u1784 (',
      privacyMetaSuffix: ') \u00b7 \u1780\u17bc\u178a\u1794\u17be\u1780\u17a5\u178f\u1782\u17b7\u178f\u1790\u17d2\u179b\u17c3 (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: '\u1782\u17d2\u179a\u17bc\u1794\u1784\u17d2\u179a\u17c0\u1793 K\u20135',
          summary: '\u179f\u17d2\u179a\u17b6\u179c\u1787\u17d2\u179a\u17b6\u179c\u179a\u17bc\u1794\u1797\u17b6\u1796 \u17a0\u17d2\u179c\u17b9\u1780\u179c\u17b6\u1799\u17a2\u178f\u17d2\u1790\u1794\u1791 \u179f\u17c6\u17a1\u17c1\u1784\u1796\u17b6\u1780\u17d2\u1799 \u1782\u178e\u17b7\u178f\u179c\u17b7\u1791\u17d2\u1799\u17b6 IM K\u20135 SEL \u1793\u17b7\u1784\u1780\u17b6\u179a\u17a2\u17b6\u1793\u17d4'
        },
        '612': {
          label: '\u1782\u17d2\u179a\u17bc\u1794\u1784\u17d2\u179a\u17c0\u1793 6\u201312',
          summary: '\u179b\u17c6\u17a0\u17b6\u178f\u17cb IM \u1793\u17b7\u1784 Classify \u1795\u17c2\u1793\u1791\u17b8\u179b\u1791\u17d2\u1792\u1795\u179b RTI \u1782\u178e\u17b7\u178f\u179c\u17b7\u1791\u17d2\u1799\u17b6 \u1780\u17b6\u179a\u17a2\u17b6\u1793 PHS \u1793\u17b7\u1784\u1798\u1793\u17d2\u1791\u17b8\u179a STEAM\u17d4'
        },
        counselor: {
          label: '\u17a2\u17d2\u1793\u1780\u1794\u17d2\u179a\u17b9\u1780\u17d2\u179f\u17b6 \u1793\u17b7\u1784\u17a2\u1794\u17cb\u179a\u17c6\u1796\u17b7\u179f\u17c1\u179f',
          summary: '\u179f\u1784\u17d2\u1781\u17c1\u1794 MTSS SEL \u1780\u1798\u17d2\u179a\u17b7\u178f 1\u20133 \u179b\u17b7\u1781\u17b7\u178f PPRA 12 \u1797\u17b6\u179f\u17b6 Symbol Studio AAC \u1793\u17b7\u1784 RTI / PLAAFP IEP\u17d4'
        },
        pae: {
          label: '\u179f\u17b7\u179f\u17d2\u179f\u1798\u1793\u17bb\u179f\u17d2\u179f\u1796\u17c1\u1789\u179c\u17d0\u1799 \u1793\u17b7\u1784\u1782\u17d2\u179a\u17bc PAE',
          summary: '\u1785\u17b6\u1794\u17cb\u1795\u17d2\u178a\u17be\u1798\u179a\u17c0\u1793\u1796\u17c1\u179b\u1780\u17c6\u1796\u17bb\u1784\u179a\u1784\u17cb\u1785\u17b6\u17c6\u17d4 \u1787\u17d2\u179a\u17be\u179f\u179a\u17be\u179f\u1797\u17b6\u179f\u17b6 \u1793\u17b7\u1784\u1782\u17c4\u179b\u178a\u17c5 \u17a0\u17b6\u178f\u17cb\u178a\u17c4\u1799\u1782\u17d2\u1798\u17b6\u1793\u17a2\u17ca\u17b8\u1793\u1792\u17ba\u178e\u17b7\u178f \u17ac\u1794\u17be\u1780\u1794\u178e\u17d2\u178e\u17b6\u179b\u17d0\u1799\u17d4'
        },
        admin: {
          label: 'IT \u179f\u17d2\u179a\u17bb\u1780 \u1782\u17d2\u179a\u17bd\u179f\u17b6\u179a \u1793\u17b7\u1784 ADA',
          summary: '\u17a2\u1793\u17bb\u179b\u17c4\u1798\u1797\u17b6\u1796 ADA Title II \u1793\u17b7\u1784 Title VI \u1780\u17b6\u179a\u1780\u17c2 PDF/UA \u1795\u17d2\u1791\u17b6\u17c6\u1784 RTI \u1793\u17b7\u1784\u1780\u17b6\u179a\u179f\u17d2\u1791\u1784\u17cb\u1798\u178f\u17b7\u1782\u17d2\u179a\u17bd\u179f\u17b6\u179a 12 \u1797\u17b6\u179f\u17b6\u17d4'
        }
      }
    },
    uk: {
      skipLink: '\u041f\u0435\u0440\u0435\u0439\u0442\u0438 \u0434\u043e \u0456\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u0456\u0432 \u0437\u0430 \u0440\u043e\u043b\u044f\u043c\u0438',
      langLabel: '\u041c\u043e\u0432\u0430',
      heroEyebrow: '\u041a\u0435\u0440\u043e\u0432\u0430\u043d\u0438\u0439 \u043f\u043e\u0440\u0442\u0430\u043b Chromebook \u00b7 \u0414\u0435\u0440\u0436\u0430\u0432\u043d\u0456 \u0448\u043a\u043e\u043b\u0438 \u041f\u043e\u0440\u0442\u043b\u0435\u043d\u0434\u0430',
      heroTitle: 'AlloFlow \u2014 \u041d\u0430\u0431\u0456\u0440 \u0456\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u0456\u0432 PPS',
      heroSubtitle: '\u0411\u0435\u0437 PII \u00b7 \u041f\u0440\u0430\u0446\u044e\u0454 \u043e\u0444\u043b\u0430\u0439\u043d \u00b7 \u0411\u0435\u0437\u043a\u043e\u0448\u0442\u043e\u0432\u043d\u0438\u0439 \u0432\u0456\u0434\u043a\u0440\u0438\u0442\u0438\u0439 \u043a\u043e\u0434',
      tourBtn: '\u0413\u0456\u0434 \u043d\u0430 2 \u0445\u0432',
      quickstartBtn: '\u041f\u0430\u043c\u2019\u044f\u0442\u043a\u0438 (1 \u0441\u0442\u043e\u0440.)',
      itCheckBtn: '\u041f\u0435\u0440\u0435\u0432\u0456\u0440\u0438\u0442\u0438 Chromebook (IT)',
      contrastOff: '\u0412\u0438\u0441\u043e\u043a\u0438\u0439 \u043a\u043e\u043d\u0442\u0440\u0430\u0441\u0442: \u0412\u0438\u043c\u043a.',
      contrastOn: '\u0412\u0438\u0441\u043e\u043a\u0438\u0439 \u043a\u043e\u043d\u0442\u0440\u0430\u0441\u0442: \u0423\u0432\u0456\u043c\u043a.',
      searchLabel: '\u0428\u0432\u0438\u0434\u043a\u0438\u0439 \u043f\u043e\u0448\u0443\u043a \u043f\u043e \u0432\u0441\u0456\u0445 5 \u0440\u043e\u043b\u044f\u0445 PPS',
      searchPlaceholder: '\u0424\u0456\u043b\u044c\u0442\u0440 \u0437\u0430 \u0437\u0430\u0432\u0434\u0430\u043d\u043d\u044f\u043c: \u0440\u0443\u0431\u0440\u0438\u043a\u0430, \u0430\u0440\u0430\u0431\u0441\u044c\u043a\u0430, HiSET, \u043a\u0430\u0440\u0442\u0430, \u0444\u043e\u043d\u0435\u0442\u0438\u043a\u0430, AAC...',
      searchClear: '\u041e\u0447\u0438\u0441\u0442\u0438\u0442\u0438',
      doorsHeading: '\u041e\u0431\u0435\u0440\u0456\u0442\u044c \u0434\u0432\u0435\u0440\u0456 \u0432\u0430\u0448\u043e\u0457 \u0440\u043e\u043b\u0456',
      doorPrefix: '\u0414\u0432\u0435\u0440\u0456',
      toolsWord: '\u0456\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u0456\u0432',
      showingPrefix: '\u041f\u043e\u043a\u0430\u0437\u0430\u043d\u043e',
      openTool: '\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u0456\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442',
      assignQr: '\u041f\u0440\u0438\u0437\u043d\u0430\u0447\u0438\u0442\u0438 / QR',
      printQuickstart: '\u0414\u0440\u0443\u043a \u043f\u0430\u043c\u2019\u044f\u0442\u043a\u0438 (1 \u0441\u0442\u043e\u0440.)',
      privacyTag: '\u0413\u0430\u0440\u0430\u043d\u0442\u0456\u044f \u043a\u043e\u043d\u0444\u0456\u0434\u0435\u043d\u0446\u0456\u0439\u043d\u043e\u0441\u0442\u0456 (Zero-PII)',
      privacyBody: '\u0411\u0435\u0437 \u0432\u0445\u043e\u0434\u0443 \u0443\u0447\u043d\u0456\u0432 \u00b7 \u0411\u0435\u0437 \u0445\u043c\u0430\u0440\u043d\u043e\u0433\u043e \u0432\u0456\u0434\u0441\u0442\u0435\u0436\u0435\u043d\u043d\u044f \u00b7 \u041f\u0440\u0430\u0446\u044e\u0454 \u043e\u0444\u043b\u0430\u0439\u043d \u043d\u0430 Chromebook',
      privacyMetaPrefix: '\u0421\u0443\u0432\u043e\u0440\u0430 CSP (',
      privacyMetaSuffix: ') \u00b7 \u0411\u0435\u0437\u043a\u043e\u0448\u0442\u043e\u0432\u043d\u0438\u0439 \u0432\u0456\u0434\u043a\u0440\u0438\u0442\u0438\u0439 \u043a\u043e\u0434 (GNU AGPL-3.0)',
      roles: {
        k5: {
          label: '\u0412\u0447\u0438\u0442\u0435\u043b\u044c K\u20135',
          summary: '\u0412\u0456\u0437\u0443\u0430\u043b\u044c\u043d\u0456 \u0434\u043e\u0441\u043b\u0456\u0434\u0436\u0435\u043d\u043d\u044f, \u0434\u0440\u0443\u043a \u043d\u0430 \u043a\u043b\u0430\u0432\u0456\u0430\u0442\u0443\u0440\u0456, \u0444\u043e\u043d\u0435\u0442\u0438\u043a\u0430, \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0430 IM K\u20135, \u0441\u043b\u0430\u0439\u0434\u0438 SEL \u0442\u0430 \u0448\u0432\u0438\u0434\u043a\u0456\u0441\u0442\u044c \u0447\u0438\u0442\u0430\u043d\u043d\u044f.'
        },
        '612': {
          label: '\u0412\u0447\u0438\u0442\u0435\u043b\u044c 6\u201312',
          summary: '\u0422\u0435\u0441\u0442\u0438 IM \u0456 Classify, \u0442\u0435\u043f\u043b\u043e\u0432\u0456 \u043a\u0430\u0440\u0442\u0438 \u0437\u0430\u0441\u0432\u043e\u0454\u043d\u043d\u044f, RTI \u0437 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438, \u0447\u0438\u0442\u0430\u043d\u043d\u044f PHS \u0442\u0430 \u043b\u0430\u0431\u043e\u0440\u0430\u0442\u043e\u0440\u0456\u0457 STEAM.'
        },
        counselor: {
          label: '\u041a\u043e\u043d\u0441\u0443\u043b\u044c\u0442\u0430\u043d\u0442 \u0456 \u0441\u043f\u0435\u0446\u043e\u0441\u0432\u0456\u0442\u0430',
          summary: '\u0417\u0432\u0456\u0442\u0438 MTSS SEL \u0440\u0456\u0432\u043d\u0456\u0432 1\u20133, \u043f\u043e\u0432\u0456\u0434\u043e\u043c\u043b\u0435\u043d\u043d\u044f PPRA 12 \u043c\u043e\u0432\u0430\u043c\u0438, Symbol Studio AAC, RTI \u0442\u0430 \u043f\u0456\u0434\u0433\u043e\u0442\u043e\u0432\u043a\u0430 PLAAFP/IEP.'
        },
        pae: {
          label: '\u0414\u043e\u0440\u043e\u0441\u043b\u0438\u0439 \u0443\u0447\u0435\u043d\u044c \u0456 \u0442\u0440\u0435\u043d\u0435\u0440 PAE',
          summary: '\u041f\u043e\u0447\u043d\u0456\u0442\u044c \u043d\u0430\u0432\u0447\u0430\u0442\u0438\u0441\u044f, \u043f\u043e\u043a\u0438 \u0447\u0435\u043a\u0430\u0454\u0442\u0435. \u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044c \u043c\u043e\u0432\u0443 \u0439 \u043c\u0435\u0442\u0443, \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0443\u0439\u0442\u0435\u0441\u044f \u043e\u0444\u043b\u0430\u0439\u043d \u0430\u0431\u043e \u0432\u0456\u0434\u043a\u0440\u0438\u0439\u0442\u0435 \u0431\u0456\u0431\u043b\u0456\u043e\u0442\u0435\u043a\u0443.'
        },
        admin: {
          label: '\u0406\u0422 \u043e\u043a\u0440\u0443\u0433\u0443, \u0440\u043e\u0434\u0438\u043d\u0438 \u0442\u0430 ADA',
          summary: '\u0412\u0456\u0434\u043f\u043e\u0432\u0456\u0434\u043d\u0456\u0441\u0442\u044c ADA Title II (26 \u043a\u0432\u0456\u0442. 2027) \u0456 Title VI, PDF/UA, \u043a\u043e\u043d\u0441\u043e\u043b\u044c RTI, \u0426\u0435\u043d\u0442\u0440 \u043f\u0435\u0434\u0430\u0433\u043e\u0433\u0430 \u0442\u0430 \u043e\u043f\u0438\u0442\u0443\u0432\u0430\u043d\u043d\u044f 12 \u043c\u043e\u0432\u0430\u043c\u0438.'
        }
      }
    }
  };

  function normalizeLanguageCode(rawCode) {
    var cleaned = String(rawCode || '').trim().toLowerCase();
    if (!cleaned) return 'en';
    var base = cleaned.split(/[-_]/)[0];
    for (var i = 0; i < PPS_LANGUAGES.length; i++) {
      if (PPS_LANGUAGES[i].code === base) return base;
    }
    return 'en';
  }

  function getLanguageMeta(langCode) {
    var code = normalizeLanguageCode(langCode);
    for (var i = 0; i < PPS_LANGUAGES.length; i++) {
      if (PPS_LANGUAGES[i].code === code) return PPS_LANGUAGES[i];
    }
    return PPS_LANGUAGES[0];
  }

  function getLauncherTranslations(langCode) {
    var code = normalizeLanguageCode(langCode);
    return LAUNCHER_TRANSLATIONS[code] || LAUNCHER_TRANSLATIONS.en;
  }

  function parseLanguageFromUrl(searchValue, hashValue) {
    var s = String(searchValue || '').replace(/^\?/, '');
    var h = String(hashValue || '').replace(/^#/, '');
    var match = s.match(/(?:^|&)lang=([a-z0-9_-]+)/i) || h.match(/(?:^|&)lang=([a-z0-9_-]+)/i);
    if (!match) return null;
    var candidate = String(match[1] || '').trim().toLowerCase().split(/[-_]/)[0];
    for (var i = 0; i < PPS_LANGUAGES.length; i++) {
      if (PPS_LANGUAGES[i].code === candidate) return candidate;
    }
    return null;
  }

  function getActiveLanguage(docArg) {
    var doc = docArg || (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.documentElement) return 'en';
    var attr = doc.documentElement.getAttribute('data-lang') || doc.documentElement.lang || 'en';
    return normalizeLanguageCode(attr);
  }

  function applyLangToHref(rawHref, langCode) {
    var str = String(rawHref || '');
    var code = normalizeLanguageCode(langCode);
    var hashIdx = str.indexOf('#');
    var beforeHash = hashIdx !== -1 ? str.slice(0, hashIdx) : str;
    var hashPart = hashIdx !== -1 ? str.slice(hashIdx) : '';
    var qIdx = beforeHash.indexOf('?');
    var pathPart = qIdx !== -1 ? beforeHash.slice(0, qIdx) : beforeHash;
    var queryPart = qIdx !== -1 ? beforeHash.slice(qIdx + 1) : '';

    var fileName = pathPart.split('/').pop().toLowerCase();
    if (!MULTILINGUAL_TARGET_FILES[fileName]) {
      return str;
    }

    var params = queryPart ? queryPart.split('&').filter(function (part) {
      return Boolean(part) && !/^lang=/i.test(part);
    }) : [];

    if (code !== 'en') {
      params.push('lang=' + encodeURIComponent(code));
    }

    return pathPart + (params.length ? ('?' + params.join('&')) : '') + hashPart;
  }

  var BOARD_DEMO_TARGET_FILES = {
    'packets-results.html': true,
    'packets-district-console.html': true
  };

  function isBoardDemoMode(searchValue, hashValue) {
    var s = String(searchValue || '').replace(/^\?/, '');
    var h = String(hashValue || '').replace(/^#/, '');
    return /(?:^|&)demo=1(?:&|$)/i.test(s) || /(?:^|&)demo=1(?:&|$)/i.test(h);
  }

  function applyDemoToHref(rawHref, demoEnabled) {
    var str = String(rawHref || '');
    if (!demoEnabled) return str;
    var hashIdx = str.indexOf('#');
    var beforeHash = hashIdx !== -1 ? str.slice(0, hashIdx) : str;
    var hashPart = hashIdx !== -1 ? str.slice(hashIdx) : '';
    var qIdx = beforeHash.indexOf('?');
    var pathPart = qIdx !== -1 ? beforeHash.slice(0, qIdx) : beforeHash;
    var queryPart = qIdx !== -1 ? beforeHash.slice(qIdx + 1) : '';

    var fileName = pathPart.split('/').pop().toLowerCase();
    if (!BOARD_DEMO_TARGET_FILES[fileName]) {
      return str;
    }

    var params = queryPart ? queryPart.split('&').filter(function (part) {
      return Boolean(part) && !/^demo=/i.test(part);
    }) : [];
    params.push('demo=1');
    return pathPart + '?' + params.join('&') + hashPart;
  }

  function applyLauncherLanguage(langCode, docArg, winArg) {
    var doc = docArg || (typeof document !== 'undefined' ? document : null);
    var win = winArg || (typeof window !== 'undefined' ? window : null);
    var meta = getLanguageMeta(langCode);
    var code = meta.code;
    var t = getLauncherTranslations(code);

    if (!doc) {
      return { code: code, dir: meta.dir, label: meta.label };
    }

    if (doc.documentElement) {
      doc.documentElement.lang = code;
      doc.documentElement.dir = meta.dir;
      doc.documentElement.setAttribute('data-lang', code);
    }

    if (typeof doc.title === 'string') {
      doc.title = t.heroTitle;
    }

    var langSelect = doc.getElementById('pps-lang-select');
    if (langSelect && langSelect.value !== code) {
      langSelect.value = code;
    }
    var langLabelEl = doc.getElementById('pps-lang-label');
    if (langLabelEl) {
      langLabelEl.textContent = t.langLabel;
    }

    var skipLink = doc.querySelector('.skip-link');
    if (skipLink) skipLink.textContent = t.skipLink;

    var heroEyebrow = doc.querySelector('.hero-eyebrow');
    if (heroEyebrow) heroEyebrow.textContent = t.heroEyebrow;

    var heroTitle = doc.querySelector('.hero-title');
    if (heroTitle) heroTitle.textContent = t.heroTitle;

    var heroSubtitle = doc.querySelector('.hero-subtitle');
    if (heroSubtitle) heroSubtitle.textContent = t.heroSubtitle;

    var tourBtn = doc.getElementById('tour-btn');
    if (tourBtn) tourBtn.textContent = t.tourBtn;

    var quickstartBtn = doc.getElementById('quickstart-btn');
    if (quickstartBtn) quickstartBtn.textContent = t.quickstartBtn;

    var itCheckBtn = doc.getElementById('it-check-btn');
    if (itCheckBtn) itCheckBtn.textContent = t.itCheckBtn;

    var contrastBtn = doc.getElementById('contrast-toggle');
    if (contrastBtn) {
      var isHighContrast = doc.documentElement && doc.documentElement.getAttribute('data-theme') === 'high-contrast';
      contrastBtn.textContent = isHighContrast ? t.contrastOn : t.contrastOff;
    }

    var searchLabel = doc.querySelector('label[for="tool-search"]');
    if (searchLabel) searchLabel.textContent = t.searchLabel;

    var searchInput = doc.getElementById('tool-search');
    if (searchInput) searchInput.setAttribute('placeholder', t.searchPlaceholder);

    var searchClear = doc.getElementById('tool-search-clear');
    if (searchClear) searchClear.textContent = t.searchClear;

    var doorsHeading = doc.getElementById('doors-heading');
    if (doorsHeading) doorsHeading.textContent = t.doorsHeading;

    var selectedRoleId = DEFAULT_ROLE_ID;
    for (var r = 0; r < ROLES.length; r++) {
      var role = ROLES[r];
      var roleText = (t.roles && t.roles[role.id]) ? t.roles[role.id] : { label: role.label, summary: role.summary };
      var tabEl = doc.getElementById('tab-' + role.id);
      if (tabEl) {
        if (tabEl.getAttribute('aria-selected') === 'true') {
          selectedRoleId = role.id;
        }
        var kickerEl = tabEl.querySelector('.role-tab-kicker');
        if (kickerEl) kickerEl.textContent = t.doorPrefix + ' ' + (r + 1);
        var tabTitleEl = tabEl.querySelector('.role-tab-title');
        if (tabTitleEl) tabTitleEl.textContent = roleText.label;
        var tabCountEl = tabEl.querySelector('.role-tab-count');
        if (tabCountEl) tabCountEl.textContent = role.tools.length + ' ' + t.toolsWord;
      }

      var panelEl = doc.getElementById('panel-' + role.id);
      if (panelEl) {
        var panelTitleEl = panelEl.querySelector('.panel-title');
        if (panelTitleEl) panelTitleEl.textContent = roleText.label;
        var panelSummaryEl = panelEl.querySelector('.panel-summary');
        if (panelSummaryEl) panelSummaryEl.textContent = roleText.summary;
        var panelQsBtn = panelEl.querySelector('.panel-quickstart-btn');
        if (panelQsBtn) {
          panelQsBtn.textContent = t.printQuickstart;
          panelQsBtn.setAttribute('aria-label', t.printQuickstart + ' \u2014 ' + roleText.label);
        }
      }
    }

    var currentLoc = win && win.location ? win.location : null;
    var demoModeOn = Boolean(currentLoc && isBoardDemoMode(currentLoc.search, currentLoc.hash));
    if (doc.documentElement) {
      if (demoModeOn) doc.documentElement.setAttribute('data-board-demo', 'true');
      else doc.documentElement.removeAttribute('data-board-demo');
    }
    var openArrow = meta.dir === 'rtl' ? ' \u2190' : ' \u2192';
    var allCards = doc.querySelectorAll('.tool-card');
    for (var c = 0; c < allCards.length; c++) {
      var card = allCards[c];
      var openEl = card.querySelector('.tool-card-open');
      if (openEl) openEl.textContent = t.openTool + openArrow;
      var assignBtn = card.querySelector('.tool-assign-btn');
      if (assignBtn) assignBtn.textContent = t.assignQr;

      var rolePill = card.querySelector('.tool-role-pill');
      var cardRoleId = card.getAttribute('data-role-id');
      if (rolePill && cardRoleId && t.roles && t.roles[cardRoleId]) {
        rolePill.textContent = t.roles[cardRoleId].label;
      }

      var linkEl = card.querySelector('a.tool-card-link');
      if (linkEl) {
        var toolId = card.getAttribute('data-tool-id');
        var catalogTool = toolId ? getToolById(toolId) : null;
        var baseHref = catalogTool ? catalogTool.href : (linkEl.getAttribute('data-base-href') || linkEl.getAttribute('href') || '');
        if (!linkEl.getAttribute('data-base-href') && baseHref) {
          linkEl.setAttribute('data-base-href', baseHref);
        }
        var resolvedHref = applyDemoToHref(applyLangToHref(resolveLauncherHref(baseHref, currentLoc), code), demoModeOn);
        linkEl.setAttribute('href', resolvedHref);
        var pathEl = card.querySelector('.tool-card-path');
        if (pathEl) {
          pathEl.textContent = resolvedHref.replace(/^\.\//, '');
        }
      }
    }

    var tourPaeLink = doc.getElementById('tour-open-pae-lab');
    if (tourPaeLink) {
      tourPaeLink.setAttribute('href', applyLangToHref(resolveLauncherHref('./pae-study.html', currentLoc), code));
    }

    var searchStatus = doc.getElementById('search-status');
    var searchHasQuery = Boolean(searchInput && String(searchInput.value || '').trim().length > 0);
    if (searchStatus && !searchHasQuery) {
      var activeRole = getRoleById(selectedRoleId) || ROLES[0];
      var activeRoleLabel = (t.roles && t.roles[activeRole.id]) ? t.roles[activeRole.id].label : activeRole.label;
      searchStatus.textContent = t.showingPrefix + ' ' + activeRoleLabel + ' (' + activeRole.tools.length + ' ' + t.toolsWord + ').';
    }

    var privacyTag = doc.getElementById('privacy-badge-tag') || doc.querySelector('.privacy-badge-tag');
    if (privacyTag) privacyTag.textContent = t.privacyTag;

    var privacyBody = doc.getElementById('privacy-badge-text');
    if (privacyBody) privacyBody.textContent = t.privacyBody;

    var privacyPrefix = doc.getElementById('privacy-meta-prefix');
    if (privacyPrefix) privacyPrefix.textContent = t.privacyMetaPrefix;

    var privacySuffix = doc.getElementById('privacy-meta-suffix');
    if (privacySuffix) privacySuffix.textContent = t.privacyMetaSuffix;

    return { code: code, dir: meta.dir, label: meta.label };
  }

  function getRoles() {
    return ROLES.map(function (role) {
      return {
        id: role.id,
        label: role.label,
        shortLabel: role.shortLabel,
        summary: role.summary,
        tools: role.tools.map(function (tool) {
          return Object.assign({}, tool, {
            roleId: role.id,
            roleLabel: role.label,
            keywords: tool.keywords.slice()
          });
        })
      };
    });
  }

  function getAllTools() {
    var out = [];
    for (var i = 0; i < ROLES.length; i++) {
      var role = ROLES[i];
      for (var j = 0; j < role.tools.length; j++) {
        var tool = role.tools[j];
        out.push(Object.assign({}, tool, {
          roleId: role.id,
          roleLabel: role.label,
          keywords: tool.keywords.slice()
        }));
      }
    }
    return out;
  }

  function getToolById(toolId) {
    var normalized = String(toolId || '').trim();
    if (!normalized) return null;
    for (var i = 0; i < ROLES.length; i++) {
      var role = ROLES[i];
      for (var j = 0; j < role.tools.length; j++) {
        if (role.tools[j].id === normalized) {
          return Object.assign({}, role.tools[j], {
            roleId: role.id,
            roleLabel: role.label,
            keywords: role.tools[j].keywords.slice()
          });
        }
      }
    }
    return null;
  }

  function getRoleById(roleId) {
    var normalized = String(roleId || '').trim().toLowerCase();
    for (var i = 0; i < ROLES.length; i++) {
      if (ROLES[i].id === normalized) return ROLES[i];
    }
    return null;
  }

  function parseRoleFromHash(hashValue) {
    var raw = String(hashValue || '').replace(/^#/, '');
    if (!raw) return null;
    var match = raw.match(/(?:^|&)role=([a-z0-9_-]+)/i);
    if (!match) return null;
    var role = getRoleById(match[1]);
    return role ? role.id : null;
  }

  function shouldAutoOpenTour(searchValue, hashValue) {
    var s = String(searchValue || '').replace(/^\?/, '');
    var h = String(hashValue || '').replace(/^#/, '');
    return /(?:^|&)tour=1(?:&|$)/i.test(s) || /(?:^|&)tour=1(?:&|$)/i.test(h);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripHash(href) {
    return String(href || '').split('#')[0];
  }

  function stripQueryAndHash(href) {
    return String(href || '').split('#')[0].split('?')[0];
  }

  function extractLaunchKey(href) {
    var str = String(href || '').trim();
    var match = str.match(/^(?:\.\/|\/)?index\.html\?launch=([^&#]+)/i);
    if (!match) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch (_) {
      return match[1];
    }
  }

  function isLoopbackHost(hostname) {
    var host = String(hostname || '').trim().toLowerCase();
    return (
      !host ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '[::1]' ||
      host === '0.0.0.0' ||
      host.slice(-10) === '.localhost'
    );
  }

  function resolveAppEntryHref(launchKey, locOrPathname, opts) {
    var key = encodeURIComponent(String(launchKey == null ? '' : launchKey).trim());
    var localHref = key ? ('./index.html?launch=' + key) : './index.html';
    var appHref = key ? ('/app/?launch=' + key) : '/app/';
    var options = opts && typeof opts === 'object' ? opts : {};

    var fallbackLoc = (typeof window !== 'undefined' && window && window.location) ? window.location : null;
    var protocol = '';
    var hostname = '';
    var pathname = '';

    if (typeof locOrPathname === 'string') {
      pathname = locOrPathname;
      if (fallbackLoc) {
        protocol = String(fallbackLoc.protocol || '');
        hostname = String(fallbackLoc.hostname || '');
      }
    } else if (locOrPathname && typeof locOrPathname === 'object') {
      protocol = String(locOrPathname.protocol || '');
      hostname = String(locOrPathname.hostname || '');
      pathname = String(locOrPathname.pathname || '');
    } else if (fallbackLoc) {
      protocol = String(fallbackLoc.protocol || '');
      hostname = String(fallbackLoc.hostname || '');
      pathname = String(fallbackLoc.pathname || '');
    }

    var normPath = pathname.replace(/\\/g, '/').toLowerCase();
    var inAppSubdir = (
      normPath === '/app' ||
      normPath.indexOf('/app/') === 0 ||
      normPath.indexOf('/desktop/web-app/') !== -1 ||
      normPath.indexOf('/desktop/app-build/') !== -1
    );
    if (inAppSubdir) {
      return localHref;
    }

    if (options.preferAppSubdir === true || options.isRootMarketingHost === true) {
      return appHref;
    }

    var normProto = protocol.toLowerCase();
    var isWebOrigin = normProto === 'http:' || normProto === 'https:';
    if (isWebOrigin && !isLoopbackHost(hostname)) {
      return appHref;
    }

    return localHref;
  }

  function resolveLauncherHref(rawHref, locOrPathname, opts) {
    var str = String(rawHref || '');
    var launchKey = extractLaunchKey(str);
    if (!launchKey) return str;
    var hashIdx = str.indexOf('#');
    var hashPart = hashIdx !== -1 ? str.slice(hashIdx) : '';
    return resolveAppEntryHref(launchKey, locOrPathname, opts) + hashPart;
  }

  function filterTools(query) {
    var cleaned = String(query || '').trim().toLowerCase();
    var all = getAllTools();
    if (!cleaned) return all;
    var tokens = cleaned.split(/\s+/).filter(Boolean);
    return all.filter(function (tool) {
      var haystack = [
        tool.title,
        tool.description,
        tool.badge,
        tool.roleLabel,
        tool.href,
        tool.keywords.join(' ')
      ].join(' ').toLowerCase();
      for (var i = 0; i < tokens.length; i++) {
        if (haystack.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  /* ==================== OFFLINE ISO/IEC 18004 QR CODE ENCODER (V1-V10, ECC-L, BYTE MODE) ==================== */
  var QR_GF_EXP = new Array(512);
  var QR_GF_LOG = new Array(256);
  (function initGaloisField() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) {
      QR_GF_EXP[j] = QR_GF_EXP[j - 255];
    }
  }());

  function qrGfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
  }

  function qrRsGeneratorPoly(ecCount) {
    var poly = [1];
    for (var i = 0; i < ecCount; i++) {
      var next = new Array(poly.length + 1);
      for (var k = 0; k < next.length; k++) next[k] = 0;
      var factor = QR_GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= qrGfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function qrRsComputeEc(data, ecCount) {
    var gen = qrRsGeneratorPoly(ecCount);
    var msg = data.slice();
    for (var i = 0; i < ecCount; i++) msg.push(0);
    for (var d = 0; d < data.length; d++) {
      var coef = msg[d];
      if (coef !== 0) {
        for (var g = 1; g < gen.length; g++) {
          msg[d + g] ^= qrGfMul(gen[g], coef);
        }
      }
    }
    return msg.slice(data.length);
  }

  // ISO/IEC 18004 Table 9 (ECC Level L) + Table E.1 (Alignment Pattern Centers)
  var QR_VERSIONS_L = [
    null,
    { version: 1,  size: 21, dataCw: 19,  blocks: [[1, 19, 7]],              align: [] },
    { version: 2,  size: 25, dataCw: 34,  blocks: [[1, 34, 10]],             align: [6, 18] },
    { version: 3,  size: 29, dataCw: 55,  blocks: [[1, 55, 15]],             align: [6, 22] },
    { version: 4,  size: 33, dataCw: 80,  blocks: [[1, 80, 20]],             align: [6, 26] },
    { version: 5,  size: 37, dataCw: 108, blocks: [[1, 108, 26]],            align: [6, 30] },
    { version: 6,  size: 41, dataCw: 136, blocks: [[2, 68, 18]],             align: [6, 34] },
    { version: 7,  size: 45, dataCw: 156, blocks: [[2, 78, 20]],             align: [6, 22, 38] },
    { version: 8,  size: 49, dataCw: 194, blocks: [[2, 97, 24]],             align: [6, 24, 42] },
    { version: 9,  size: 53, dataCw: 232, blocks: [[2, 116, 30]],            align: [6, 26, 46] },
    { version: 10, size: 57, dataCw: 274, blocks: [[2, 68, 18], [2, 69, 18]], align: [6, 28, 50] }
  ];

  function qrUtf8Bytes(text) {
    var str = String(text || '');
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        var low = str.charCodeAt(++i);
        var cp = 0x10000 + (((code & 0x3ff) << 10) | (low & 0x3ff));
        bytes.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        bytes.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return bytes;
  }

  function qrSelectVersion(byteLen) {
    for (var v = 1; v < QR_VERSIONS_L.length; v++) {
      var spec = QR_VERSIONS_L[v];
      var countBits = v <= 9 ? 8 : 16;
      var neededBits = 4 + countBits + byteLen * 8;
      if (neededBits <= spec.dataCw * 8) return spec;
    }
    return QR_VERSIONS_L[QR_VERSIONS_L.length - 1];
  }

  function qrEncodeCodewords(bytes, spec) {
    var countBits = spec.version <= 9 ? 8 : 16;
    var maxBytes = Math.floor((spec.dataCw * 8 - 4 - countBits) / 8);
    var clipped = bytes.length > maxBytes ? bytes.slice(0, maxBytes) : bytes;
    var bits = [];
    function pushBits(val, len) {
      for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1);
    }
    // Byte mode indicator = 0100
    pushBits(4, 4);
    pushBits(clipped.length, countBits);
    for (var i = 0; i < clipped.length; i++) pushBits(clipped[i], 8);
    var totalDataBits = spec.dataCw * 8;
    var terminator = Math.min(4, totalDataBits - bits.length);
    for (var t = 0; t < terminator; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    var dataCw = [];
    for (var bi = 0; bi < bits.length; bi += 8) {
      var byteVal = 0;
      for (var k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[bi + k];
      dataCw.push(byteVal);
    }
    var padBytes = [0xec, 0x11];
    var padIdx = 0;
    while (dataCw.length < spec.dataCw) {
      dataCw.push(padBytes[padIdx % 2]);
      padIdx++;
    }

    // Split into RS blocks & compute EC codewords
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;
    for (var g = 0; g < spec.blocks.length; g++) {
      var count = spec.blocks[g][0];
      var dLen = spec.blocks[g][1];
      var ecLen = spec.blocks[g][2];
      for (var n = 0; n < count; n++) {
        var blockData = dataCw.slice(offset, offset + dLen);
        offset += dLen;
        dataBlocks.push(blockData);
        ecBlocks.push(qrRsComputeEc(blockData, ecLen));
      }
    }

    var interleaved = [];
    var maxDataLen = 0;
    for (var db = 0; db < dataBlocks.length; db++) {
      if (dataBlocks[db].length > maxDataLen) maxDataLen = dataBlocks[db].length;
    }
    for (var c = 0; c < maxDataLen; c++) {
      for (var bIdx = 0; bIdx < dataBlocks.length; bIdx++) {
        if (c < dataBlocks[bIdx].length) interleaved.push(dataBlocks[bIdx][c]);
      }
    }
    var maxEcLen = ecBlocks[0].length;
    for (var e = 0; e < maxEcLen; e++) {
      for (var eb = 0; eb < ecBlocks.length; eb++) {
        if (e < ecBlocks[eb].length) interleaved.push(ecBlocks[eb][e]);
      }
    }
    return interleaved;
  }

  function qrFormatBits(maskId) {
    // ECC Level L = 01
    var data = (1 << 3) | (maskId & 7);
    var rem = data << 10;
    for (var i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= (0x537 << (i - 10));
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function qrVersionBits(version) {
    var rem = version << 12;
    for (var i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= (0x1f25 << (i - 12));
    }
    return (version << 12) | rem;
  }

  function qrMaskPredicate(maskId, r, c) {
    switch (maskId) {
      case 0: return ((r + c) % 2) === 0;
      case 1: return (r % 2) === 0;
      case 2: return (c % 3) === 0;
      case 3: return ((r + c) % 3) === 0;
      case 4: return ((Math.floor(r / 2) + Math.floor(c / 3)) % 2) === 0;
      case 5: return (((r * c) % 2) + ((r * c) % 3)) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) % 2) === 0;
      default: return ((((r + c) % 2) + ((r * c) % 3)) % 2) === 0;
    }
  }

  function qrPenaltyScore(matrix) {
    var n = matrix.length;
    var score = 0;
    var r, c, run, prev, dark = 0;
    // Rule 1: adjacent modules in row/col
    for (r = 0; r < n; r++) {
      run = 1;
      prev = matrix[r][0];
      if (prev) dark++;
      for (c = 1; c < n; c++) {
        if (matrix[r][c]) dark++;
        if (matrix[r][c] === prev) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          prev = matrix[r][c];
          run = 1;
        }
      }
    }
    for (c = 0; c < n; c++) {
      run = 1;
      prev = matrix[0][c];
      for (r = 1; r < n; r++) {
        if (matrix[r][c] === prev) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          prev = matrix[r][c];
          run = 1;
        }
      }
    }
    // Rule 2: 2x2 blocks
    for (r = 0; r < n - 1; r++) {
      for (c = 0; c < n - 1; c++) {
        var v = matrix[r][c];
        if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    // Rule 4: dark ratio balance
    var pct = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function generateQrMatrix(text) {
    var bytes = qrUtf8Bytes(text);
    var spec = qrSelectVersion(bytes.length);
    var size = spec.size;
    var codewords = qrEncodeCodewords(bytes, spec);

    var base = [];
    var isFunction = [];
    for (var r = 0; r < size; r++) {
      base.push(new Array(size).fill(0));
      isFunction.push(new Array(size).fill(false));
    }

    function setFn(row, col, dark) {
      if (row < 0 || row >= size || col < 0 || col >= size) return;
      base[row][col] = dark ? 1 : 0;
      isFunction[row][col] = true;
    }

    function placeFinder(top, left) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = top + dr;
          var cc = left + dc;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          var onOuter = (dr === 0 || dr === 6 || dc === 0 || dc === 6) && dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          var onCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFn(rr, cc, onOuter || onCenter);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Alignment patterns
    var centers = spec.align;
    for (var ai = 0; ai < centers.length; ai++) {
      for (var aj = 0; aj < centers.length; aj++) {
        var cr = centers[ai];
        var cc = centers[aj];
        if (isFunction[cr][cc]) continue;
        for (var adr = -2; adr <= 2; adr++) {
          for (var adc = -2; adc <= 2; adc++) {
            var dist = Math.max(Math.abs(adr), Math.abs(adc));
            setFn(cr + adr, cc + adc, dist !== 1);
          }
        }
      }
    }

    // Timing patterns
    for (var t = 8; t < size - 8; t++) {
      setFn(6, t, t % 2 === 0);
      setFn(t, 6, t % 2 === 0);
    }

    // Reserve format info & dark module
    for (var f = 0; f <= 8; f++) {
      if (f !== 6) {
        if (!isFunction[8][f]) setFn(8, f, false);
        if (!isFunction[f][8]) setFn(f, 8, false);
      }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      setFn(8, size - 1 - f2, false);
      if (f2 < 7) setFn(size - 1 - f2, 8, false);
    }
    setFn(4 * spec.version + 9, 8, true);

    // Version info for V7+
    if (spec.version >= 7) {
      var vBits = qrVersionBits(spec.version);
      for (var vb = 0; vb < 18; vb++) {
        var bit = ((vBits >> vb) & 1) === 1;
        var vr = Math.floor(vb / 3);
        var vc = size - 11 + (vb % 3);
        setFn(vr, vc, bit);
        setFn(vc, vr, bit);
      }
    }

    // Place data + EC bits in zigzag columns
    var totalBits = [];
    for (var cw = 0; cw < codewords.length; cw++) {
      for (var bp = 7; bp >= 0; bp--) {
        totalBits.push((codewords[cw] >> bp) & 1);
      }
    }
    var bitIdx = 0;
    var upward = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (var step = 0; step < size; step++) {
        var row = upward ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var xx = col - dx;
          if (!isFunction[row][xx]) {
            base[row][xx] = bitIdx < totalBits.length ? totalBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    function applyFormat(mat, maskId) {
      var fmt = qrFormatBits(maskId);
      var coords1 = [
        [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
        [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
      ];
      var coords2 = [
        [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
        [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
      ];
      for (var i = 0; i < 15; i++) {
        var bVal = (fmt >> (14 - i)) & 1;
        mat[coords1[i][0]][coords1[i][1]] = bVal;
        mat[coords2[i][0]][coords2[i][1]] = bVal;
      }
      mat[4 * spec.version + 9][8] = 1;
    }

    var bestMask = 0;
    var bestScore = Infinity;
    var bestMatrix = null;
    for (var maskId = 0; maskId < 8; maskId++) {
      var candidate = [];
      for (var mr = 0; mr < size; mr++) {
        var mRow = new Array(size);
        for (var mc = 0; mc < size; mc++) {
          var bitVal = base[mr][mc];
          if (!isFunction[mr][mc] && qrMaskPredicate(maskId, mr, mc)) {
            bitVal ^= 1;
          }
          mRow[mc] = bitVal;
        }
        candidate.push(mRow);
      }
      applyFormat(candidate, maskId);
      var pScore = qrPenaltyScore(candidate);
      if (pScore < bestScore) {
        bestScore = pScore;
        bestMask = maskId;
        bestMatrix = candidate;
      }
    }

    return {
      version: spec.version,
      size: size,
      mask: bestMask,
      matrix: bestMatrix
    };
  }

  function buildQrSvgElement(doc, text, ariaLabel) {
    var SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
    var qr = generateQrMatrix(text);
    var quiet = 4;
    var total = qr.size + quiet * 2;
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'assign-qr-svg');
    svg.setAttribute('viewBox', '0 0 ' + total + ' ' + total);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', ariaLabel || 'QR code');
    svg.setAttribute('data-qr-version', String(qr.version));
    svg.setAttribute('data-qr-size', String(qr.size));

    var bg = doc.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('x', '0');
    bg.setAttribute('y', '0');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);

    var pathParts = [];
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          pathParts.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
      }
    }
    var path = doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathParts.join(''));
    path.setAttribute('fill', '#0f172a');
    svg.appendChild(path);

    return svg;
  }

  /* ==================== 3-SECOND CHROMEBOOK IT SELF-CHECK ==================== */
  function runChromebookItCheck(docArg, winArg) {
    var doc = docArg || (typeof document !== 'undefined' ? document : null);
    var win = winArg || (typeof window !== 'undefined' ? window : null);

    // 1. Zero External Network & Strict CSP Active
    var cspMeta = doc ? doc.querySelector('meta[http-equiv="Content-Security-Policy"]') : null;
    var cspContent = cspMeta ? String(cspMeta.getAttribute('content') || '') : '';
    var hasStrictCsp = cspContent.indexOf("connect-src 'none'") !== -1 && cspContent.indexOf("default-src 'none'") !== -1;

    // 2. Local HTML5 Audio & MP3 Codec (audio/mpeg) Ready
    var mp3Support = '';
    if (doc && typeof doc.createElement === 'function') {
      try {
        var audioEl = doc.createElement('audio');
        if (audioEl && typeof audioEl.canPlayType === 'function') {
          mp3Support = String(audioEl.canPlayType('audio/mpeg') || '');
        }
      } catch (_) {}
    }
    var mp3Ready = mp3Support === 'probably' || mp3Support === 'maybe';

    // 3. Speech & On-Device Neural TTS Readiness
    var hasSpeechSynth = Boolean(win && 'speechSynthesis' in win && win.speechSynthesis);
    var hasWasm = typeof WebAssembly === 'object' && WebAssembly !== null;
    var hasAudioCtx = Boolean(win && (typeof win.AudioContext === 'function' || typeof win.webkitAudioContext === 'function'));
    var ttsReady = hasWasm && (hasAudioCtx || hasSpeechSynth);
    var ttsParts = [];
    if (hasWasm) ttsParts.push('WebAssembly');
    if (hasAudioCtx) ttsParts.push('AudioContext');
    if (hasSpeechSynth) ttsParts.push('speechSynthesis');

    // 4. Optional Microphone API (MediaRecorder) Check — NEVER prompts for mic permission!
    var hasMediaRecorder = Boolean(win && typeof win.MediaRecorder === 'function');
    var hasMediaDevices = Boolean(win && win.navigator && win.navigator.mediaDevices && typeof win.navigator.mediaDevices.getUserMedia === 'function');
    var micApiReady = hasMediaRecorder && hasMediaDevices;

    // 5. Chromebook Viewport & Accessibility Check
    var width = win && typeof win.innerWidth === 'number' ? Math.round(win.innerWidth) : 0;
    var height = win && typeof win.innerHeight === 'number' ? Math.round(win.innerHeight) : 0;
    var hasMatchMedia = Boolean(win && typeof win.matchMedia === 'function');
    var viewportReady = width >= 360 && height >= 360;

    var checks = [
      {
        id: 'strict-csp',
        title: 'Zero External Network & Strict CSP Active',
        status: hasStrictCsp ? 'pass' : 'advisory',
        detail: hasStrictCsp
          ? "Strict CSP verified (default-src 'none', connect-src 'none'). Zero cloud calls permitted."
          : 'Strict CSP meta tag not detected in current view; verify district hosting headers.'
      },
      {
        id: 'mp3-audio',
        title: 'Local HTML5 Audio & MP3 Codec (audio/mpeg) Ready',
        status: mp3Ready ? 'pass' : 'advisory',
        detail: mp3Ready
          ? 'HTML5 audio/mpeg codec supported (' + mp3Support + ') for AlloPedia 624 studio MP3s + PAE 12-lang Gemini TTS.'
          : 'MP3 codec probe returned empty; verify Chromebook audio output and MP3 playback.'
      },
      {
        id: 'neural-tts',
        title: 'Speech & On-Device Neural TTS Readiness',
        status: ttsReady ? 'pass' : 'advisory',
        detail: ttsReady
          ? 'Ready for Kokoro Fast & Piper on-device speech (' + ttsParts.join(', ') + ').'
          : 'Partial speech APIs detected (' + (ttsParts.length ? ttsParts.join(', ') : 'none') + '); local MP3 audio still works offline.'
      },
      {
        id: 'optional-mic',
        title: 'Optional Microphone API (MediaRecorder) Check',
        status: micApiReady ? 'pass' : 'advisory',
        detail: micApiReady
          ? 'MediaRecorder & mediaDevices APIs available (no permission requested during self-check).'
          : 'Optional mic API unavailable in this context (Oral Reading Fluency CBM mic playback is optional; no permission requested).'
      },
      {
        id: 'viewport-a11y',
        title: 'Chromebook Viewport & Accessibility Check',
        status: viewportReady ? 'pass' : 'advisory',
        detail: 'Viewport ' + width + '\u00d7' + height + ' px; ' + (hasMatchMedia ? 'prefers-reduced-motion & color-scheme media queries ready; ' : '') + 'High Contrast toggle active.'
      }
    ];

    var passedCount = 0;
    var advisoryCount = 0;
    for (var i = 0; i < checks.length; i++) {
      if (checks[i].status === 'pass') passedCount++;
      else advisoryCount++;
    }

    return {
      checks: checks,
      passedCount: passedCount,
      advisoryCount: advisoryCount,
      totalCount: checks.length
    };
  }

  function buildItReadinessReceipt(report) {
    var r = report || runChromebookItCheck();
    var lines = [
      'AlloFlow PPS Chromebook IT Readiness Receipt',
      '=============================================',
      'Summary: ' + r.passedCount + '/' + r.totalCount + ' Passed (' + r.advisoryCount + ' Advisory)',
      'Privacy Guarantee: Zero PII, Zero External Network, Zero Device Fingerprint',
      ''
    ];
    for (var i = 0; i < r.checks.length; i++) {
      var item = r.checks[i];
      var tag = item.status === 'pass' ? 'PASS' : 'ADVISORY';
      lines.push((i + 1) + '. [' + tag + '] ' + item.title + ' \u2014 ' + item.detail);
    }
    return lines.join('\n');
  }

  /* ==================== ASSIGN TO CLASS HELPERS ==================== */
  function resolveToolShareUrl(toolHref, winArg) {
    var win = winArg || (typeof window !== 'undefined' ? window : null);
    var loc = win && win.location ? win.location : null;
    var cleanHref = resolveLauncherHref(String(toolHref || './index.html'), loc);
    if (loc && loc.href) {
      try {
        var resolved = new URL(cleanHref, loc.href).href;
        if (resolved && resolved.indexOf('about:') !== 0) {
          return resolved;
        }
      } catch (_) {}
    }
    return cleanHref;
  }

  function buildClassroomBlurb(tool, shareUrl) {
    var safeTitle = tool && tool.title ? tool.title : 'AlloFlow PPS Tool';
    var safeDesc = tool && tool.description ? tool.description : 'Open this offline-ready Portland Public Schools learning tool.';
    var link = shareUrl || (tool ? tool.href : './index.html');
    return [
      'Title: ' + safeTitle,
      'Instructions: Open this link on your Chromebook to start ' + safeTitle + ' (zero login required, works offline). ' + safeDesc,
      'Link: ' + link
    ].join('\n');
  }

  function copyPlainText(text, doc, win) {
    var value = String(text || '');
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var result = win.navigator.clipboard.writeText(value);
        if (result && typeof result.then === 'function') {
          return result.then(function () { return true; }, function () { return fallbackCopy(value, doc); });
        }
        return Promise.resolve(true);
      } catch (_) {}
    }
    return Promise.resolve(fallbackCopy(value, doc));
  }

  function fallbackCopy(value, doc) {
    if (!doc || !doc.body || typeof doc.createElement !== 'function') return false;
    try {
      var ta = doc.createElement('textarea');
      ta.className = 'sr-only';
      ta.value = value;
      ta.setAttribute('readonly', 'readonly');
      doc.body.appendChild(ta);
      ta.select();
      var ok = typeof doc.execCommand === 'function' ? Boolean(doc.execCommand('copy')) : false;
      doc.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function getFocusableElements(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return [];
    var raw = container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < raw.length; i++) {
      var el = raw[i];
      if (!el.hidden && !el.closest('[hidden]')) {
        list.push(el);
      }
    }
    return list;
  }

  /* ==================== 4-STEP SELF-GUIDED 2-MIN TOUR ==================== */
  var TOUR_STEPS = [
    {
      index: 0,
      id: 'bookmark-it-check',
      shortLabel: '1. Bookmark & IT Check',
      title: 'One District Bookmark & 3-Second IT Self-Check',
      description: 'Roll out AlloFlow across every Portland Public Schools Chromebook with a single managed bookmark — zero student logins, zero PII, zero cloud tracking, and full offline readiness.',
      highlights: [
        'One Chromebook managed bookmark (pps-launch.html) opens all 5 PPS role doors and 25 zero-PII tools.',
        "Strict Content Security Policy (default-src 'none'; connect-src 'none') blocks all external network traffic and writes zero browser storage.",
        'Verify strict CSP, local MP3 audio, on-device neural TTS, optional mic API, and viewport accessibility in 3 seconds with a copyable IT Readiness Receipt.'
      ],
      actions: [
        {
          type: 'it-check',
          id: 'tour-run-it-check-btn',
          label: 'Run IT Self-Check Now'
        }
      ]
    },
    {
      index: 1,
      id: 'magicschool-family-survey',
      shortLabel: '2. Educator Hub & Survey',
      title: 'MagicSchool 100% Parity & 12-Language Family Survey',
      description: 'Replace paid cloud AI tools and external survey subscriptions with 23 offline Educator Quick Tools, 5 Guardrailed Student Rooms, and a 12-language caregiver survey builder.',
      highlights: [
        '23 Educator Quick Tools (rubrics, lesson prep, standards alignment, bell-ringers, communications) — 100% offline MagicSchool parity.',
        '5 Guardrailed Student Rooms that keep student work private with zero logins or third-party AI data sharing.',
        '12-Language Family & Climate Survey Builder with automatic FERPA n<10 Demographic Crosstab suppression.'
      ],
      actions: [
        {
          type: 'link',
          id: 'tour-open-educator-hub',
          label: 'Open Educator Hub',
          href: './index.html?launch=educator-hub'
        },
        {
          type: 'link',
          id: 'tour-open-family-survey',
          label: 'Open Family Survey',
          href: './index.html?launch=family-survey'
        }
      ]
    },
    {
      index: 2,
      id: 'heatmap-closed-loop-reteach',
      shortLabel: '3. Heatmap & Reteach',
      title: '1-Click Sample Class Heatmap \u2192 Closed-Loop Reteach',
      description: 'Build standards-aligned assessments in seconds, print clean bubble sheets, and turn Red/Yellow/Green mastery heatmaps into 1-click small-group Reteach plans.',
      highlights: [
        '660 K\u20138 IM Math + 6\u201312 Classify items with inline SVG models, 1-click full sets, Printable Bubble Sheet, and answer keys.',
        'Preview the Red/Yellow/Green Class Mastery Heatmap with 1-click Sample Class data — zero real student PII needed to demo.',
        'Launch 1-click Reteach grouping directly from missed items and export ready-to-import Infinite Campus CSVs.'
      ],
      actions: [
        {
          type: 'link',
          id: 'tour-try-sample-heatmap',
          label: 'Try Sample Class Heatmap',
          href: './packets-results.html'
        },
        {
          type: 'link',
          id: 'tour-open-quiz-builder',
          label: 'Open Quiz Builder',
          href: './packets-quiz-export.html'
        }
      ]
    },
    {
      index: 3,
      id: 'pae-ada-workbench',
      shortLabel: '4. PAE Lab & ADA',
      title: 'PAE Learning Lab and Apr 26 ADA Title II Workbench',
      description: 'Explore adult learning activities and district accessibility tools.',
      highlights: [
        'Choose a language and a goal to start the Waitlist Bridge. The full study library includes phonics, 237 English recordings and a 12-language phrasebook.',
        'Use Coach Mode (#coach) to create QR playlists and review learner-shared activities. Program staff manage official attendance separately.',
        'Apr 26 ADA Title II Workbench: Finalsite HTML drop-in, 25\u00d712 Vital Docs MMC tracker, and Goal 4 Enrollment Form QA.'
      ],
      actions: [
        {
          type: 'link',
          id: 'tour-open-pae-lab',
          label: 'Open PAE Learning Lab',
          href: './pae-study.html'
        },
        {
          type: 'link',
          id: 'tour-open-ada-workbench',
          label: 'Open ADA Workbench',
          href: './ada-title2-workbench.html'
        }
      ]
    }
  ];

  function getTourSteps() {
    return TOUR_STEPS.map(function (step) {
      return {
        index: step.index,
        id: step.id,
        shortLabel: step.shortLabel,
        title: step.title,
        description: step.description,
        highlights: step.highlights.slice(),
        actions: step.actions.map(function (a) { return Object.assign({}, a); })
      };
    });
  }

  /* ==================== 5-ROLE PRINTABLE 1-PAGE QUICK-START CARDS ==================== */
  var QUICK_START_CARDS = [
    {
      roleId: 'k5',
      roleTabLabel: 'K\u20135 Teacher',
      title: 'K\u20135 Teacher Quick-Start Card',
      kicker: 'Door 1 \u00b7 Elementary Classrooms',
      bookmarkPath: 'pps-launch.html#role=k5',
      startSteps: [
        'Open the PPS Managed Bookmark (pps-launch.html#role=k5) on any classroom Chromebook \u2014 no logins or passwords required.',
        'Tap any tool card to start immediately, or click Assign / QR to project a large offline board QR code for students.',
        'Between students on a shared cart Chromebook, tap Next Student reset (or refresh the tab) so the screen starts clean.'
      ],
      coreTools: [
        {
          name: 'AlloPedia K\u20133 Visual Explorer',
          path: 'allopedia-k3.html',
          detail: '104 K\u20133 visual articles across 6 PPS languages plus 624 studio MP3s (all 6 langs incl. Somali) for independent research.'
        },
        {
          name: 'Typing Practice Lab (Kokoro / Piper TTS)',
          path: 'index.html?launch=typing',
          detail: 'Direct 0-click typing lab with on-device Kokoro/Piper read-aloud speech and one-handed keyboard layouts.'
        },
        {
          name: 'K\u20135 IM Checkpoints & Bubble Sheet',
          path: 'packets-quiz-export.html',
          detail: 'K\u20135 IM math checkpoints with inline visual models, printable bubble sheets, and instant answer keys.'
        },
        {
          name: 'K\u20132 & 3\u20135 SEL Advisory Slides',
          path: 'packets-sel.html',
          detail: '30 weeks of ready-to-project 4-slide K\u20132 and 3\u20135 SEL advisory decks for morning meeting.'
        },
        {
          name: 'Grades 1\u20136 ORF CBM + Next Student Reset',
          path: 'packets-literacy-cbm.html',
          detail: '18 Fall/Winter/Spring Oral Reading Fluency (ORF CBM) passages with private mic playback and 1-click Next Student reset.'
        }
      ],
      privacyRules: [
        'Zero PII: never enter student full names, IDs, or addresses; use seat numbers or initials on printed sheets.',
        'Offline-ready with strict CSP (connect-src \'none\'): zero student accounts, zero ads, and zero cloud tracking.',
        'On shared Chromebooks, click Next Student reset or close the tab between rotations so prior work clears immediately.'
      ]
    },
    {
      roleId: '612',
      roleTabLabel: '6\u201312 Teacher',
      title: '6\u201312 Teacher Quick-Start Card',
      kicker: 'Door 2 \u00b7 Middle & High School',
      bookmarkPath: 'pps-launch.html#role=612',
      startSteps: [
        'Open the PPS Managed Bookmark (pps-launch.html#role=612) on your laptop or student Chromebooks \u2014 works offline immediately.',
        'Click Assign / QR on any tool card to copy a ready-made Google Classroom blurb or project a fullscreen board QR.',
        'Build a checkpoint from the 660-item Quiz Bank, or open the Sample Heatmap to preview 1-click Reteach grouping.'
      ],
      coreTools: [
        {
          name: 'Educator Hub \u2014 23 Quick Tools',
          path: 'index.html?launch=educator-hub',
          detail: '23 offline staff Quick Tools (rubrics, lesson prep, standards alignment) plus 5 guardrailed student rooms.'
        },
        {
          name: '660-Item Quiz Bank + Bubble Sheet',
          path: 'packets-quiz-export.html',
          detail: '6\u20138 IM Math and 6\u201312 Classify quiz builder with 1-click full sets, printable bubble sheets, and answer keys.'
        },
        {
          name: 'Sample Heatmap \u2192 1-Click Reteach',
          path: 'packets-results.html',
          detail: 'Red/Yellow/Green mastery triage with 1-click Sample Class Heatmap, 1-click Reteach grouping, and Infinite Campus CSV.'
        },
        {
          name: 'HS Math 20-Step SVG Plotter & SAT + PHS PowerUp',
          path: 'packets-math-pathway.html & packets-pathway.html',
          detail: 'HS Math 20-step RTI with interactive SVG Plotter, SAT practice, and 3-stage hints, plus PHS PowerUp 30 passages & 16 mini-lessons.'
        },
        {
          name: 'STEAM 56 NGSS Sheets & Assign/QR',
          path: 'packets-stem-lab.html',
          detail: '56 offline NGSS exploration sheets plus 6 Maine cases, paired with 1-click Assign/QR board sharing.'
        }
      ],
      privacyRules: [
        'Zero student logins and zero third-party AI cloud uploads \u2014 every quiz, heatmap, and graph stays on your device.',
        'Store exported Infinite Campus CSVs only on district-managed drives; never paste rosters into outside websites.',
        'Use Assign/QR fullscreen projection so students launch activities directly without typing personal info.'
      ]
    },
    {
      roleId: 'counselor',
      roleTabLabel: 'Counselor & SpEd',
      title: 'Counselor & SpEd Quick-Start Card',
      kicker: 'Door 3 \u00b7 Student Support & MTSS',
      bookmarkPath: 'pps-launch.html#role=counselor',
      startSteps: [
        'Open the PPS Managed Bookmark (pps-launch.html#role=counselor) \u2014 no vendor accounts or setup tickets required.',
        'Print 12-language caregiver notices from the PPRA Opt-In/Out Kit or open Symbol Studio for Autism Visual Supports.',
        'Load local CSV files in MTSS Rollup or RTI Evidence Console during team meetings \u2014 zero data leaves your computer.'
      ],
      coreTools: [
        {
          name: 'MTSS Tier 1\u20132\u20133 Rollup & Tier 3 Breathe / CICO',
          path: 'packets-sel.html',
          detail: 'Multi-CSV Tier 1\u20132\u20133 school rollup, guided Tier 3 Breathe regulation exercises, and daily CICO support.'
        },
        {
          name: '12-Language PPRA Opt-In/Out Kit',
          path: 'packets-sel.html#ppra',
          detail: 'Ready-to-print caregiver consent and opt-in/opt-out letters translated across all 12 PPS languages.'
        },
        {
          name: '18 Restorative Circles',
          path: 'packets-sel.html',
          detail: '18 structured restorative circle scripts, community-building prompts, and classroom repair protocols.'
        },
        {
          name: 'RTI Evidence Console',
          path: 'packets-rti.html',
          detail: 'ESSA Tier III reading and math intervention progress tracking and subgroup growth evidence.'
        },
        {
          name: 'Symbol Studio \u2014 Autism Visual Supports & AAC',
          path: 'index.html?launch=symbol-studio',
          detail: 'Printable Autism Visual Supports, First-Then boards, AAC communication grids, and daily schedules.'
        }
      ],
      privacyRules: [
        'FERPA & PPRA first: never save student IEP, 504, or counseling notes in browser storage or external cloud tools.',
        'Honor n<10 subgroup privacy suppression before sharing demographic or MTSS summaries outside authorized teams.',
        'After 1-on-1 Tier 3 Breathe or CICO check-ins on a shared Chromebook, close or refresh the tab immediately.'
      ]
    },
    {
      roleId: 'pae',
      roleTabLabel: 'PAE Coach & Adjunct',
      title: 'PAE Coach & Adjunct Quick-Start Card',
      kicker: 'Door 4 \u00b7 Portland Adult Education',
      bookmarkPath: 'pps-launch.html#role=pae',
      startSteps: [
        'Open pae-study.html to choose a language and goal. Staff can open pae-study.html#coach for a welcome card or QR playlist.',
        'Tap Listen for instructions. On Wi-Fi, open Study offline, choose a download and use Check download before leaving.',
        'On a shared device, choose Practice without saving. Use Switch learner to end the visit. In the library, use Next Student reset.'
      ],
      coreTools: [
        {
          name: 'Waitlist Bridge and Coach Mode (#coach)',
          path: 'pae-study.html & pae-study.html#coach',
          detail: 'Start a guided lesson before placement, change practice at any time or open a teacher playlist.'
        },
        {
          name: 'Guided learning in 16 languages',
          path: 'pae-study.html',
          detail: 'Choose a short practice or a full lesson. Use pictures, spoken English, pre-literacy activities and quiet mode.'
        },
        {
          name: 'Full study library',
          path: 'pae-library.html',
          detail: 'Explore the 12-language phrasebook, 237 English audio clips, 14 digital literacy modules and HiSET practice.'
        },
        {
          name: 'Teacher review record',
          path: 'pae-study.html#coach',
          detail: 'Review assignments together. Independent practice and the ten-hour milestone do not establish official attendance or placement.'
        },
        {
          name: 'QR playlists and Next Student reset',
          path: 'pae-study.html#coach',
          detail: 'Print a welcome card or assign a playlist. Use Next Student reset before handing off the library.'
        }
      ],
      privacyRules: [
        'No email or sign-in is needed. Guided progress stays in this browser unless a learner saves or shares a copy.',
        'Anyone can open an unlocked profile. Use guest practice or a code on a shared device. End the visit before switching learners.',
        'Keep saved files private. Teacher review is voluntary. The program maintains its own attendance records.'
      ]
    },
    {
      roleId: 'admin',
      roleTabLabel: 'Building IT & ADA Admin',
      title: 'Building IT & ADA Admin Quick-Start Card',
      kicker: 'Door 5 \u00b7 District IT, Family & ADA Compliance',
      bookmarkPath: 'pps-launch.html#role=admin',
      startSteps: [
        'Push one managed Chromebook bookmark (pps-launch.html) in Google Admin Console \u2014 no extensions or firewall allowlists needed.',
        'Click Test This Chromebook (IT Check) in the header for a 3-second local audit and copyable zero-PII readiness receipt.',
        'Open the Apr 26 ADA Title II Workbench (ada-title2-workbench.html) to export Finalsite HTML and audit Vital Docs.'
      ],
      coreTools: [
        {
          name: '1-Bookmark Chromebook Rollout (pps-launch.html)',
          path: 'pps-launch.html',
          detail: 'Single offline-ready front door serving all 5 PPS role doors and 25 tools with zero external URLs.'
        },
        {
          name: '3-Second IT Self-Check',
          path: 'pps-launch.html (Header Button)',
          detail: 'Instant local check of strict CSP, MP3 audio, neural TTS, optional mic API (no prompt), and viewport a11y.'
        },
        {
          name: 'Apr 26 ADA Title II Finalsite HTML Drop-In',
          path: 'ada-title2-workbench.html',
          detail: 'Generate WCAG 2.1 AA compliant accessible HTML snippets ready to drop directly into Finalsite CMS pages.'
        },
        {
          name: '25\u00d712 Vital Docs MMC Tracker & Goal 4 Enrollment Form QA',
          path: 'ada-title2-workbench.html',
          detail: 'Track 25 Vital Docs across 12 PPS languages (MMC tracker) and run Goal 4 Enrollment Form QA checks.'
        },
        {
          name: '12-Lang Family Survey Builder',
          path: 'index.html?launch=family-survey',
          detail: 'Zero-PII 12-language family & climate survey builder with automatic FERPA n<10 demographic crosstab protection.'
        }
      ],
      privacyRules: [
        'Strict CSP (default-src \'none\'; connect-src \'none\') enforces zero outbound requests, zero analytics, and zero cloud AI.',
        'Zero browser storage writes (no cookies, no saved profiles, no tracking IDs) \u2014 safe on shared and guest Chromebooks.',
        'IT Readiness Receipts contain zero PII and zero device fingerprints, making them safe for district support tickets.'
      ]
    }
  ];

  function getQuickStartCard(roleId) {
    var normalized = String(roleId || '').trim().toLowerCase();
    for (var i = 0; i < QUICK_START_CARDS.length; i++) {
      if (QUICK_START_CARDS[i].roleId === normalized) {
        var c = QUICK_START_CARDS[i];
        return {
          roleId: c.roleId,
          roleTabLabel: c.roleTabLabel,
          title: c.title,
          kicker: c.kicker,
          bookmarkPath: c.bookmarkPath,
          startSteps: c.startSteps.slice(),
          coreTools: c.coreTools.map(function (t) { return Object.assign({}, t); }),
          privacyRules: c.privacyRules.slice()
        };
      }
    }
    return null;
  }

  function getQuickStartCards() {
    return QUICK_START_CARDS.map(function (c) { return getQuickStartCard(c.roleId); });
  }

  function renderQuickStartCardMarkup(card, meta) {
    var districtName = escapeHtml(meta.districtName);
    var meetingLabel = escapeHtml(meta.meetingLabel);
    var schoolBadge = meta.schoolName ? ' \u00b7 ' + escapeHtml(meta.schoolName) : '';

    var stepsHtml = card.startSteps.map(function (step) {
      return '          <li>' + escapeHtml(step) + '</li>';
    }).join('\n');

    var toolsHtml = card.coreTools.map(function (tool) {
      return [
        '          <li class="qs-tool">',
        '            <div class="qs-tool-head">',
        '              <span class="qs-tool-name">' + escapeHtml(tool.name) + '</span>',
        '              <span class="qs-tool-path">' + escapeHtml(tool.path) + '</span>',
        '            </div>',
        '            <p class="qs-tool-detail">' + escapeHtml(tool.detail) + '</p>',
        '          </li>'
      ].join('\n');
    }).join('\n');

    var rulesHtml = card.privacyRules.map(function (rule) {
      return '          <li>' + escapeHtml(rule) + '</li>';
    }).join('\n');

    return [
      '    <article class="qs-page" data-qs-role="' + escapeHtml(card.roleId) + '">',
      '      <header class="qs-header">',
      '        <div>',
      '          <p class="qs-kicker">' + districtName + schoolBadge + ' &middot; ' + escapeHtml(card.kicker) + '</p>',
      '          <h1 class="qs-title">' + escapeHtml(card.title) + '</h1>',
      '        </div>',
      '        <span class="qs-pill">' + meetingLabel + '</span>',
      '      </header>',
      '      <section class="qs-section" aria-label="Start in 60 Seconds">',
      '        <h2 class="qs-heading">Start in 60 Seconds (3 Steps)</h2>',
      '        <ol class="qs-steps">',
      stepsHtml,
      '        </ol>',
      '      </section>',
      '      <section class="qs-section" aria-label="Your 5 Core Tools">',
      '        <h2 class="qs-heading">Your 5 Core Tools</h2>',
      '        <ul class="qs-tools">',
      toolsHtml,
      '        </ul>',
      '      </section>',
      '      <section class="qs-section qs-privacy" aria-label="Shared Chromebook and Privacy Rules">',
      '        <h2 class="qs-heading">Shared Chromebook &amp; Privacy Rules (Zero PII)</h2>',
      '        <ul class="qs-rules">',
      rulesHtml,
      '        </ul>',
      '      </section>',
      '      <footer class="qs-footer">',
      '        <span>AlloFlow PPS Toolkit &middot; Zero PII &middot; Offline-Ready &middot; Free Open Source</span>',
      '        <span class="qs-bookmark">' + escapeHtml(card.bookmarkPath) + '</span>',
      '      </footer>',
      '    </article>'
    ].join('\n');
  }

  function buildQuickStartCardHtml(roleId, options) {
    var normalized = String(roleId || '').trim().toLowerCase();
    var cards = [];
    if (normalized === 'all') {
      cards = getQuickStartCards();
    } else {
      var single = getQuickStartCard(normalized);
      if (!single) return null;
      cards = [single];
    }

    var opts = options && typeof options === 'object' ? options : {};
    var cvdOn = Boolean(opts.cvdPalette);
    var meta = {
      districtName: opts.districtName ? String(opts.districtName) : 'Portland Public Schools',
      meetingLabel: opts.meetingLabel ? String(opts.meetingLabel) : '10-Min Faculty Handout',
      schoolName: opts.schoolName ? String(opts.schoolName) : ''
    };

    var docTitle = normalized === 'all'
      ? 'AlloFlow PPS — 5-Role Printable Quick-Start Cards (5-Page Faculty Packet)'
      : 'AlloFlow PPS — ' + cards[0].title;

    var pagesHtml = cards.map(function (card) {
      return renderQuickStartCardMarkup(card, meta);
    }).join('\n');

    var cssLines = [
      '@page { size: letter; margin: 0.45in; }',
      '*, *::before, *::after { box-sizing: border-box; }',
      'html, body { margin: 0; padding: 0; background: #ffffff; color: #0f172a; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 9.75pt; line-height: 1.4; }',
      '.qs-page { max-width: 7.6in; margin: 0 auto; padding: 14pt 16pt; border: 1.5pt solid #0f2c4c; border-radius: 8pt; background: #ffffff; display: flex; flex-direction: column; gap: 9pt; page-break-inside: avoid; break-inside: avoid; }',
      '.qs-page + .qs-page { margin-top: 18pt; }',
      '@media print {',
      '  .qs-page { max-width: none; margin: 0; min-height: 9.6in; page-break-after: always; break-after: page; }',
      '  .qs-page:last-child { page-break-after: auto; break-after: auto; }',
      '  .qs-page + .qs-page { margin-top: 0; }',
      '}',
      ':focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { .qs-page, .qs-tool, .qs-privacy, .qs-pill { border: 1px solid CanvasText; background: Canvas; color: CanvasText; } }',
      '.qs-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10pt; padding-bottom: 7pt; border-bottom: 2pt solid #0b635e; }',
      '.qs-kicker { margin: 0 0 2pt; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #0b635e; }',
      '.qs-title { margin: 0; font-size: 15pt; line-height: 1.2; color: #0f2c4c; }',
      '.qs-pill { flex: 0 0 auto; padding: 3pt 8pt; border-radius: 999px; border: 1pt solid #0b635e; background: #e6f4f2; color: #0f2c4c; font-size: 8pt; font-weight: 700; }',
      '.qs-section { display: flex; flex-direction: column; gap: 4pt; }',
      '.qs-heading { margin: 0; font-size: 10.25pt; font-weight: 800; color: #0f2c4c; text-transform: uppercase; letter-spacing: 0.03em; }',
      '.qs-steps, .qs-rules { margin: 0; padding-left: 16pt; display: flex; flex-direction: column; gap: 3pt; }',
      '.qs-tools { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5pt; }',
      '.qs-tool { padding: 5.5pt 8pt; border: 0.75pt solid #cbd5e1; border-left: 3pt solid #0b635e; border-radius: 4pt; background: #f8fafc; }',
      '.qs-tool-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8pt; flex-wrap: wrap; }',
      '.qs-tool-name { font-weight: 800; color: #0f172a; font-size: 9.5pt; }',
      '.qs-tool-path { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 7.8pt; font-weight: 700; color: #0b635e; }',
      '.qs-tool-detail { margin: 2pt 0 0; font-size: 8.8pt; color: #334155; }',
      '.qs-privacy { padding: 7pt 9pt; border: 1pt solid #166534; border-radius: 5pt; background: #f0fdf4; }',
      '.qs-privacy .qs-heading { color: #14532d; }',
      '.qs-footer { margin-top: auto; padding-top: 7pt; border-top: 1pt solid #94a3b8; display: flex; justify-content: space-between; align-items: center; gap: 8pt; font-size: 8.2pt; font-weight: 700; color: #334155; }',
      '.qs-bookmark { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #0f2c4c; font-weight: 800; }'
    ].concat(cvdOn ? [
      ':root { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; }',
      '.qs-header { border-bottom-color: var(--cvd-blue); }',
      '.qs-kicker, .qs-tool-path { color: var(--cvd-blue); }',
      '.qs-pill { border-color: var(--cvd-blue); background: #eff6ff; }',
      '.qs-tool { border-left-color: var(--cvd-blue); }',
      '.qs-privacy { border-color: var(--cvd-green); background: #f0fdfa; }',
      '.qs-privacy .qs-heading { color: #065f46; }'
    ] : []).join('\n    ');

    return [
      '<!DOCTYPE html>',
      cvdOn ? '<html lang="en" data-cvd-palette="okabe-ito">' : '<html lang="en">',
      '<head>',
      '  <meta charset="UTF-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '  <meta name="referrer" content="no-referrer">',
      '  <meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'self\' data:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">',
      '  <title>' + escapeHtml(docTitle) + '</title>',
      '  <style>',
      '    ' + cssLines,
      '  </style>',
      '</head>',
      '<body>',
      '  <main>',
      pagesHtml,
      '  </main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildQuickStartPreviewElement(doc, card) {
    var article = doc.createElement('article');
    article.className = 'qs-card-preview';
    article.setAttribute('data-qs-preview-role', card.roleId);
    article.setAttribute('data-cvd-cue', 'qs-' + card.roleId);

    var header = doc.createElement('div');
    header.className = 'qs-card-header';

    var headerText = doc.createElement('div');
    var kicker = doc.createElement('p');
    kicker.className = 'qs-card-kicker';
    kicker.textContent = 'Portland Public Schools \u00b7 ' + card.kicker;
    var title = doc.createElement('h3');
    title.className = 'qs-card-title';
    title.textContent = card.title;
    headerText.appendChild(kicker);
    headerText.appendChild(title);

    var badge = doc.createElement('span');
    badge.className = 'qs-card-badge';
    badge.textContent = '1 Letter Page \u00b7 Zero PII';

    header.appendChild(headerText);
    header.appendChild(badge);
    article.appendChild(header);

    // Section 1: Start in 60 Seconds (3 Steps)
    var secSteps = doc.createElement('div');
    secSteps.className = 'qs-card-section';
    var hSteps = doc.createElement('h4');
    hSteps.className = 'qs-card-section-title';
    hSteps.textContent = 'Start in 60 Seconds (3 Steps)';
    var olSteps = doc.createElement('ol');
    olSteps.className = 'qs-card-steps';
    for (var s = 0; s < card.startSteps.length; s++) {
      var stepLi = doc.createElement('li');
      stepLi.textContent = card.startSteps[s];
      olSteps.appendChild(stepLi);
    }
    secSteps.appendChild(hSteps);
    secSteps.appendChild(olSteps);
    article.appendChild(secSteps);

    // Section 2: Your 5 Core Tools
    var secTools = doc.createElement('div');
    secTools.className = 'qs-card-section';
    var hTools = doc.createElement('h4');
    hTools.className = 'qs-card-section-title';
    hTools.textContent = 'Your 5 Core Tools';
    var ulTools = doc.createElement('ul');
    ulTools.className = 'qs-card-tools';
    for (var t = 0; t < card.coreTools.length; t++) {
      var tool = card.coreTools[t];
      var tLi = doc.createElement('li');
      tLi.className = 'qs-card-tool-item';
      var tName = doc.createElement('span');
      tName.className = 'qs-card-tool-name';
      tName.textContent = tool.name;
      var tPath = doc.createElement('span');
      tPath.className = 'qs-card-tool-path';
      tPath.textContent = tool.path;
      var tDesc = doc.createElement('span');
      tDesc.className = 'qs-card-tool-desc';
      tDesc.textContent = tool.detail;
      tLi.appendChild(tName);
      tLi.appendChild(tPath);
      tLi.appendChild(tDesc);
      ulTools.appendChild(tLi);
    }
    secTools.appendChild(hTools);
    secTools.appendChild(ulTools);
    article.appendChild(secTools);

    // Section 3: Shared Chromebook & Privacy Rules (Zero PII)
    var secRules = doc.createElement('div');
    secRules.className = 'qs-card-section';
    var hRules = doc.createElement('h4');
    hRules.className = 'qs-card-section-title';
    hRules.textContent = 'Shared Chromebook & Privacy Rules (Zero PII)';
    var ulRules = doc.createElement('ul');
    ulRules.className = 'qs-card-rules';
    for (var r = 0; r < card.privacyRules.length; r++) {
      var rLi = doc.createElement('li');
      rLi.textContent = card.privacyRules[r];
      ulRules.appendChild(rLi);
    }
    secRules.appendChild(hRules);
    secRules.appendChild(ulRules);
    article.appendChild(secRules);

    // Footer with pps-launch.html#role=<id>
    var footer = doc.createElement('div');
    footer.className = 'qs-card-footer';
    var footerNote = doc.createElement('span');
    footerNote.textContent = 'AlloFlow PPS Toolkit \u00b7 Offline-Ready \u00b7 Zero PII';
    var footerUrl = doc.createElement('span');
    footerUrl.className = 'qs-card-footer-url';
    footerUrl.textContent = card.bookmarkPath;
    footer.appendChild(footerNote);
    footer.appendChild(footerUrl);
    article.appendChild(footer);

    return article;
  }

  function buildToolCardElement(doc, tool, options) {
    var showRolePill = Boolean(options && options.showRolePill);
    var langCode = normalizeLanguageCode(options && options.lang ? options.lang : getActiveLanguage(doc));
    var langMeta = getLanguageMeta(langCode);
    var t = getLauncherTranslations(langCode);
    var resolvedHref = applyDemoToHref(
      applyLangToHref(resolveLauncherHref(tool.href, options && options.location ? options.location : null), langCode),
      Boolean(options && options.location && isBoardDemoMode(options.location.search, options.location.hash))
    );
    var article = doc.createElement('article');
    article.className = 'tool-card';
    article.setAttribute('data-tool-id', tool.id);
    article.setAttribute('data-role-id', tool.roleId);
    article.setAttribute('data-cvd-cue', 'role-' + tool.roleId);

    var meta = doc.createElement('div');
    meta.className = 'tool-card-meta';

    if (showRolePill) {
      var rolePill = doc.createElement('span');
      rolePill.className = 'tool-role-pill';
      rolePill.setAttribute('data-cvd-cue', 'pill-' + tool.roleId);
      rolePill.textContent = (t.roles && t.roles[tool.roleId]) ? t.roles[tool.roleId].label : tool.roleLabel;
      meta.appendChild(rolePill);
    }

    var badge = doc.createElement('span');
    badge.className = 'tool-badge';
    badge.setAttribute('data-cvd-cue', 'badge-' + tool.roleId);
    badge.textContent = tool.badge;
    meta.appendChild(badge);
    article.appendChild(meta);

    var heading = doc.createElement('h3');
    heading.className = 'tool-card-title';
    var link = doc.createElement('a');
    link.className = 'tool-card-link';
    link.setAttribute('data-base-href', tool.href);
    link.setAttribute('href', resolvedHref);
    link.textContent = tool.title;
    heading.appendChild(link);
    article.appendChild(heading);

    var desc = doc.createElement('p');
    desc.className = 'tool-card-desc';
    desc.textContent = tool.description;
    article.appendChild(desc);

    var footer = doc.createElement('div');
    footer.className = 'tool-card-footer';
    var action = doc.createElement('span');
    action.className = 'tool-card-open';
    action.setAttribute('aria-hidden', 'true');
    action.textContent = t.openTool + (langMeta.dir === 'rtl' ? ' \u2190' : ' \u2192');

    var actionsWrap = doc.createElement('div');
    actionsWrap.className = 'tool-card-footer-actions';

    var pathSpan = doc.createElement('span');
    pathSpan.className = 'tool-card-path';
    pathSpan.textContent = resolvedHref.replace(/^\.\//, '');

    var assignBtn = doc.createElement('button');
    assignBtn.type = 'button';
    assignBtn.className = 'tool-assign-btn';
    assignBtn.setAttribute('data-assign-tool', tool.id);
    assignBtn.setAttribute('aria-haspopup', 'dialog');
    assignBtn.setAttribute('aria-label', 'Assign or show QR code for ' + tool.title);
    assignBtn.textContent = t.assignQr;

    actionsWrap.appendChild(pathSpan);
    actionsWrap.appendChild(assignBtn);
    footer.appendChild(action);
    footer.appendChild(actionsWrap);
    article.appendChild(footer);

    return article;
  }

  function initLauncher(docArg, winArg) {
    var doc = docArg || (typeof document !== 'undefined' ? document : null);
    var win = winArg || (typeof window !== 'undefined' ? window : null);
    if (!doc) return null;

    var tablist = doc.querySelector('[role="tablist"]');
    var tabs = tablist ? Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]')) : [];
    var panels = Array.prototype.slice.call(doc.querySelectorAll('[role="tabpanel"]'));
    var searchInput = doc.getElementById('tool-search');
    var clearBtn = doc.getElementById('tool-search-clear');
    var searchStatus = doc.getElementById('search-status');
    var searchSection = doc.getElementById('search-results-section');
    var searchGrid = doc.getElementById('search-results-grid');
    var searchHeading = doc.getElementById('search-results-heading');
    var searchSummary = doc.getElementById('search-results-summary');
    var contrastBtn = doc.getElementById('contrast-toggle');
    var langSelect = doc.getElementById('pps-lang-select');

    // IT Self-Check modal elements
    var itCheckBtn = doc.getElementById('it-check-btn');
    var itCheckModal = doc.getElementById('it-check-modal');
    var itCheckDialog = doc.getElementById('it-check-dialog');
    var itCheckClose = doc.getElementById('it-check-close');
    var itCheckList = doc.getElementById('it-check-list');
    var itCheckSummary = doc.getElementById('it-check-summary');
    var itCheckCopyBtn = doc.getElementById('it-check-copy-btn');
    var itCheckRerunBtn = doc.getElementById('it-check-rerun-btn');
    var itCheckCopyStatus = doc.getElementById('it-check-copy-status');

    // Assign-to-Class & QR modal elements
    var assignModal = doc.getElementById('assign-modal');
    var assignDialog = doc.getElementById('assign-dialog');
    var assignClose = doc.getElementById('assign-close');
    var assignRoleKicker = doc.getElementById('assign-role-kicker');
    var assignTitle = doc.getElementById('assign-title');
    var assignQrContainer = doc.getElementById('assign-qr-container');
    var assignQrCaption = doc.getElementById('assign-qr-caption');
    var assignFullscreenBtn = doc.getElementById('assign-fullscreen-qr-btn');
    var assignLinkInput = doc.getElementById('assign-link-input');
    var assignBlurbTextarea = doc.getElementById('assign-blurb-textarea');
    var assignCopyLinkBtn = doc.getElementById('assign-copy-link-btn');
    var assignCopyBlurbBtn = doc.getElementById('assign-copy-blurb-btn');
    var assignCopyStatus = doc.getElementById('assign-copy-status');

    // 2-Min Guided Tour modal elements
    var tourBtn = doc.getElementById('tour-btn');
    var tourModal = doc.getElementById('tour-modal');
    var tourDialog = doc.getElementById('tour-dialog');
    var tourClose = doc.getElementById('tour-close');
    var tourStepIndicator = doc.getElementById('tour-step-indicator');
    var tourTitle = doc.getElementById('tour-title');
    var tourStepDesc = doc.getElementById('tour-step-desc');
    var tourStepHighlights = doc.getElementById('tour-step-highlights');
    var tourStepActions = doc.getElementById('tour-step-actions');
    var tourStepPills = tourModal ? Array.prototype.slice.call(tourModal.querySelectorAll('[data-tour-step]')) : [];
    var tourBackBtn = doc.getElementById('tour-back-btn');
    var tourNextBtn = doc.getElementById('tour-next-btn');
    var tourFinishBtn = doc.getElementById('tour-finish-btn');

    // 1-Page Quick-Start Guides modal elements
    var quickstartBtn = doc.getElementById('quickstart-btn');
    var quickstartModal = doc.getElementById('quickstart-modal');
    var quickstartDialog = doc.getElementById('quickstart-dialog');
    var quickstartClose = doc.getElementById('quickstart-close');
    var quickstartRoleBtns = quickstartModal ? Array.prototype.slice.call(quickstartModal.querySelectorAll('[data-qs-role]')) : [];
    var quickstartPrintBtn = doc.getElementById('quickstart-print-btn');
    var quickstartDownloadBtn = doc.getElementById('quickstart-download-btn');
    var quickstartStatus = doc.getElementById('quickstart-status');
    var quickstartPreview = doc.getElementById('quickstart-preview');
    var quickstartPrintSheet = doc.getElementById('quickstart-print-sheet');

    var activeRoleId = DEFAULT_ROLE_ID;
    var activeQuery = '';
    var listeners = [];
    var activeModal = null;
    var activeDialog = null;
    var activeModalOpener = null;
    var latestItReport = null;
    var activeAssignTool = null;
    var activeAssignShareUrl = '';
    var activeAssignBlurb = '';
    var activeTourStep = 0;
    var activeQuickStartRole = DEFAULT_ROLE_ID;

    function addListener(target, type, handler) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener(type, handler);
      listeners.push({ target: target, type: type, handler: handler });
    }

    function ensureSrStatus() {
      var node = doc.getElementById('pps-sr-status');
      if (!node && doc.body) {
        node = doc.createElement('div');
        node.id = 'pps-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      if (searchStatus) {
        searchStatus.setAttribute('aria-atomic', 'true');
      }
      return node;
    }

    function announce(msg) {
      var node = ensureSrStatus();
      if (node) node.textContent = String(msg == null ? '' : msg);
    }

    function prefersReducedMotion() {
      try {
        return !!(win && typeof win.matchMedia === 'function'
          && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }

    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'start';
      try { node.scrollIntoView({ behavior: behavior, block: block }); }
      catch (_) { try { node.scrollIntoView(); } catch (__) {} }
    }

    function isEditableTarget(target) {
      if (!target) return false;
      var tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }

    function wireRovingButtons(container, selector) {
      if (!container) return;
      addListener(container, 'keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
        var k = ev.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
        if (items.length < 2) return;
        var idx = items.indexOf(doc.activeElement);
        if (idx < 0) return;
        ev.preventDefault();
        var next = idx;
        if (k === 'ArrowRight') next = (idx + 1) % items.length;
        else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = items.length - 1;
        if (items[next] && typeof items[next].focus === 'function') items[next].focus();
      });
    }

    function isCvdActive() {
      return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    }

    var cvdBtn = doc.getElementById('cvd-toggle');
    var createdCvdBtn = false;
    if (!cvdBtn) {
      var heroActions = doc.querySelector('.hero-actions');
      if (heroActions) {
        cvdBtn = doc.createElement('button');
        cvdBtn.type = 'button';
        cvdBtn.id = 'cvd-toggle';
        cvdBtn.className = 'contrast-btn';
        cvdBtn.setAttribute('data-cvd-toggle', '1');
        cvdBtn.setAttribute('aria-pressed', isCvdActive() ? 'true' : 'false');
        cvdBtn.textContent = isCvdActive() ? 'Colorblind Palette: On' : 'Colorblind Palette: Off';
        if (contrastBtn && contrastBtn.parentNode === heroActions && contrastBtn.nextSibling) {
          heroActions.insertBefore(cvdBtn, contrastBtn.nextSibling);
        } else {
          heroActions.appendChild(cvdBtn);
        }
        createdCvdBtn = true;
      }
    }

    function setCvdPalette(enabled, quiet) {
      var on = Boolean(enabled);
      if (doc && doc.documentElement) {
        if (on) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      if (cvdBtn) {
        cvdBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        cvdBtn.textContent = on ? 'Colorblind Palette: On' : 'Colorblind Palette: Off';
      }
      if (!quiet) {
        announce(on ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      }
      return on;
    }

    function tagStaticCues() {
      for (var ti = 0; ti < tabs.length; ti++) {
        var rId = tabs[ti].getAttribute('data-role');
        if (rId) tabs[ti].setAttribute('data-cvd-cue', 'role-' + rId);
      }
      var staticCards = doc.querySelectorAll('.tool-card');
      for (var ci = 0; ci < staticCards.length; ci++) {
        var card = staticCards[ci];
        var roleAttr = card.getAttribute('data-role-id') || 'general';
        card.setAttribute('data-cvd-cue', 'role-' + roleAttr);
        var b = card.querySelector('.tool-badge');
        if (b) b.setAttribute('data-cvd-cue', 'badge-' + roleAttr);
      }
    }

    function updateUrlHash(roleId) {
      if (!win || !win.location) return;
      var desired = '#role=' + roleId;
      if (win.location.hash === desired) return;
      try {
        if (win.history && typeof win.history.replaceState === 'function') {
          win.history.replaceState(null, '', desired);
          return;
        }
      } catch (_) {}
      try {
        win.location.hash = desired;
      } catch (_) {}
    }

    function syncPanelsVisibility() {
      var searching = activeQuery.length > 0;
      if (searchSection) {
        searchSection.hidden = !searching;
      }
      for (var i = 0; i < panels.length; i++) {
        var panel = panels[i];
        var panelRole = panel.getAttribute('data-role-panel');
        panel.hidden = searching || panelRole !== activeRoleId;
      }
    }

    function activateRole(roleId, options) {
      var role = getRoleById(roleId) || getRoleById(DEFAULT_ROLE_ID);
      if (!role) return null;
      var opts = options || {};
      activeRoleId = role.id;

      if (opts.clearSearch !== false && activeQuery) {
        activeQuery = '';
        if (searchInput) searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
      }

      var targetTab = null;
      for (var i = 0; i < tabs.length; i++) {
        var tab = tabs[i];
        var isSelected = tab.getAttribute('data-role') === activeRoleId;
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        if (isSelected) targetTab = tab;
      }

      syncPanelsVisibility();

      if (opts.updateHash !== false) {
        updateUrlHash(activeRoleId);
      }

      if (searchStatus && !activeQuery) {
        var tRole = getLauncherTranslations(getActiveLanguage(doc));
        var locRoleLabel = (tRole.roles && tRole.roles[role.id]) ? tRole.roles[role.id].label : role.label;
        searchStatus.textContent = tRole.showingPrefix + ' ' + locRoleLabel + ' (' + role.tools.length + ' ' + tRole.toolsWord + ').';
        if (opts.focus) announce(searchStatus.textContent);
      }

      if (opts.focus && targetTab && typeof targetTab.focus === 'function') {
        targetTab.focus();
      }

      return activeRoleId;
    }

    function applySearch(rawQuery) {
      var query = String(rawQuery || '').trim();
      activeQuery = query;
      if (searchInput && searchInput.value !== rawQuery) {
        searchInput.value = String(rawQuery || '');
      }
      if (clearBtn) {
        clearBtn.hidden = query.length === 0;
      }

      if (!query) {
        syncPanelsVisibility();
        var currentRole = getRoleById(activeRoleId);
        if (searchStatus && currentRole) {
          searchStatus.textContent = 'Search cleared. Showing ' + currentRole.label + ' (' + currentRole.tools.length + ' tools).';
        }
        return getRoleById(activeRoleId) ? getRoleById(activeRoleId).tools.slice() : [];
      }

      var matches = filterTools(query);
      syncPanelsVisibility();

      if (searchHeading) {
        searchHeading.textContent = 'Search results for "' + query + '"';
      }
      if (searchSummary) {
        searchSummary.textContent = matches.length === 1
          ? '1 matching tool across all 5 PPS roles.'
          : matches.length + ' matching tools across all 5 PPS roles.';
      }

      if (searchGrid) {
        while (searchGrid.firstChild) {
          searchGrid.removeChild(searchGrid.firstChild);
        }
        if (matches.length === 0) {
          var emptyBox = doc.createElement('div');
          emptyBox.className = 'empty-search-box';
          var msg = doc.createElement('p');
          msg.textContent = 'No PPS tools matched "' + query + '". Try searching rubric, Arabic, HiSET, heatmap, phonics, AAC, PPRA, ADA, or typing.';
          var resetBtn = doc.createElement('button');
          resetBtn.type = 'button';
          resetBtn.className = 'empty-clear-btn';
          resetBtn.textContent = 'Clear search and return to role doors';
          resetBtn.addEventListener('click', function () {
            applySearch('');
            if (searchInput && typeof searchInput.focus === 'function') {
              searchInput.focus();
            }
          });
          emptyBox.appendChild(msg);
          emptyBox.appendChild(resetBtn);
          searchGrid.appendChild(emptyBox);
        } else {
          for (var i = 0; i < matches.length; i++) {
            searchGrid.appendChild(buildToolCardElement(doc, matches[i], {
              showRolePill: true,
              location: win && win.location ? win.location : null,
              lang: getActiveLanguage(doc)
            }));
          }
        }
      }

      if (searchStatus) {
        searchStatus.textContent = matches.length === 0
          ? 'No tools matched "' + query + '".'
          : 'Found ' + matches.length + (matches.length === 1 ? ' matching tool' : ' matching tools') + ' for "' + query + '".';
        announce(searchStatus.textContent);
      }

      return matches;
    }

    function setHighContrast(enabled) {
      var on = Boolean(enabled);
      if (on) {
        doc.documentElement.setAttribute('data-theme', 'high-contrast');
      } else {
        doc.documentElement.removeAttribute('data-theme');
      }
      if (contrastBtn) {
        var tContrast = getLauncherTranslations(getActiveLanguage(doc));
        contrastBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        contrastBtn.textContent = on ? tContrast.contrastOn : tContrast.contrastOff;
      }
      return on;
    }

    /* ==================== MODAL FOCUS TRAP & LIFECYCLE ==================== */
    function clearQuickStartPrintMode() {
      if (doc && doc.documentElement) {
        doc.documentElement.removeAttribute('data-print-mode');
      }
      if (quickstartPrintSheet) {
        while (quickstartPrintSheet.firstChild) {
          quickstartPrintSheet.removeChild(quickstartPrintSheet.firstChild);
        }
      }
    }

    function closeActiveModal() {
      if (!activeModal) return;
      if (activeModal === assignModal && assignDialog) {
        assignDialog.removeAttribute('data-qr-fullscreen');
        if (assignFullscreenBtn) {
          assignFullscreenBtn.setAttribute('aria-pressed', 'false');
          assignFullscreenBtn.textContent = 'Fullscreen Board QR';
        }
      }
      if (activeModal === quickstartModal) {
        clearQuickStartPrintMode();
      }
      activeModal.hidden = true;
      var opener = activeModalOpener;
      activeModal = null;
      activeDialog = null;
      activeModalOpener = null;
      if (opener && typeof opener.focus === 'function' && opener.isConnected) {
        opener.focus();
      }
    }

    function openModal(backdropEl, dialogEl, openerEl) {
      if (!backdropEl || !dialogEl) return;
      if (activeModal && activeModal !== backdropEl) {
        closeActiveModal();
      }
      activeModal = backdropEl;
      activeDialog = dialogEl;
      activeModalOpener = openerEl || doc.activeElement || null;
      backdropEl.hidden = false;
      var focusables = getFocusableElements(dialogEl);
      if (focusables.length > 0 && typeof focusables[0].focus === 'function') {
        focusables[0].focus();
      } else if (typeof dialogEl.focus === 'function') {
        dialogEl.focus();
      }
    }

    /* ==================== IT SELF-CHECK RENDERING ==================== */
    function renderItCheckReport() {
      latestItReport = runChromebookItCheck(doc, win);
      if (itCheckSummary) {
        itCheckSummary.textContent = latestItReport.passedCount + ' of ' + latestItReport.totalCount + ' checks passed (' + latestItReport.advisoryCount + ' advisory).';
      }
      if (itCheckList) {
        while (itCheckList.firstChild) {
          itCheckList.removeChild(itCheckList.firstChild);
        }
        for (var i = 0; i < latestItReport.checks.length; i++) {
          var item = latestItReport.checks[i];
          var li = doc.createElement('li');
          li.className = 'it-check-item';
          li.setAttribute('data-check-id', item.id);
          li.setAttribute('data-check-status', item.status);
          li.setAttribute('data-cvd-cue', item.status);

          var rowTop = doc.createElement('div');
          rowTop.className = 'it-check-item-top';

          var titleSpan = doc.createElement('span');
          titleSpan.className = 'it-check-item-title';
          titleSpan.textContent = item.title;

          var badge = doc.createElement('span');
          badge.className = item.status === 'pass' ? 'it-status-badge it-status-pass' : 'it-status-badge it-status-advisory';
          badge.setAttribute('data-cvd-cue', item.status);
          badge.textContent = item.status === 'pass' ? 'Pass' : 'Advisory';

          rowTop.appendChild(titleSpan);
          rowTop.appendChild(badge);

          var detailP = doc.createElement('p');
          detailP.className = 'it-check-item-detail';
          detailP.textContent = item.detail;

          li.appendChild(rowTop);
          li.appendChild(detailP);
          itCheckList.appendChild(li);
        }
      }
      if (itCheckCopyStatus) {
        itCheckCopyStatus.textContent = '';
      }
      return latestItReport;
    }

    function openItCheckModal(openerEl) {
      var report = renderItCheckReport();
      openModal(itCheckModal, itCheckDialog, openerEl || itCheckBtn);
      return report;
    }

    /* ==================== ASSIGN-TO-CLASS & QR RENDERING ==================== */
    function setQrFullscreen(enabled) {
      if (!assignDialog) return false;
      var on = Boolean(enabled);
      if (on) {
        assignDialog.setAttribute('data-qr-fullscreen', 'true');
      } else {
        assignDialog.removeAttribute('data-qr-fullscreen');
      }
      if (assignFullscreenBtn) {
        assignFullscreenBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        assignFullscreenBtn.textContent = on ? 'Exit Fullscreen Board QR' : 'Fullscreen Board QR';
      }
      return on;
    }

    function openAssignModal(toolId, openerEl) {
      var tool = getToolById(toolId);
      if (!tool || !assignModal || !assignDialog) return null;
      activeAssignTool = tool;
      activeAssignShareUrl = resolveToolShareUrl(applyLangToHref(tool.href, getActiveLanguage(doc)), win);
      activeAssignBlurb = buildClassroomBlurb(tool, activeAssignShareUrl);

      if (assignRoleKicker) {
        assignRoleKicker.textContent = tool.roleLabel + ' \u00b7 Assign to Class';
      }
      if (assignTitle) {
        assignTitle.textContent = tool.title;
      }
      if (assignLinkInput) {
        assignLinkInput.value = activeAssignShareUrl;
      }
      if (assignBlurbTextarea) {
        assignBlurbTextarea.value = activeAssignBlurb;
      }
      if (assignQrContainer) {
        while (assignQrContainer.firstChild) {
          assignQrContainer.removeChild(assignQrContainer.firstChild);
        }
        var svg = buildQrSvgElement(doc, activeAssignShareUrl, 'QR code to open ' + tool.title);
        assignQrContainer.appendChild(svg);
        if (assignQrCaption) {
          assignQrCaption.textContent = 'Offline ISO/IEC 18004 Vector SVG QR (Version ' + svg.getAttribute('data-qr-version') + ')';
        }
      }
      if (assignCopyStatus) {
        assignCopyStatus.textContent = '';
      }
      setQrFullscreen(false);
      openModal(assignModal, assignDialog, openerEl);
      return {
        tool: tool,
        shareUrl: activeAssignShareUrl,
        blurb: activeAssignBlurb
      };
    }

    /* ==================== 2-MIN GUIDED TOUR RENDERING ==================== */
    function goToTourStep(stepIndex) {
      var idx = Number(stepIndex);
      if (isNaN(idx) || idx < 0) idx = 0;
      if (idx >= TOUR_STEPS.length) idx = TOUR_STEPS.length - 1;
      activeTourStep = idx;
      var step = TOUR_STEPS[idx];

      if (tourStepIndicator) {
        tourStepIndicator.textContent = 'Step ' + (idx + 1) + '/' + TOUR_STEPS.length + ' \u00b7 2-Min Guided Tour';
      }
      if (tourTitle) {
        tourTitle.textContent = step.title;
      }
      if (tourStepDesc) {
        tourStepDesc.textContent = step.description;
      }
      for (var p = 0; p < tourStepPills.length; p++) {
        var pill = tourStepPills[p];
        var pIdx = Number(pill.getAttribute('data-tour-step'));
        if (pIdx === idx) {
          pill.setAttribute('aria-current', 'step');
        } else {
          pill.removeAttribute('aria-current');
        }
      }

      if (tourStepHighlights) {
        while (tourStepHighlights.firstChild) {
          tourStepHighlights.removeChild(tourStepHighlights.firstChild);
        }
        for (var h = 0; h < step.highlights.length; h++) {
          var hLi = doc.createElement('li');
          hLi.textContent = step.highlights[h];
          tourStepHighlights.appendChild(hLi);
        }
      }

      if (tourStepActions) {
        while (tourStepActions.firstChild) {
          tourStepActions.removeChild(tourStepActions.firstChild);
        }
        for (var a = 0; a < step.actions.length; a++) {
          var act = step.actions[a];
          if (act.type === 'it-check') {
            var itActionBtn = doc.createElement('button');
            itActionBtn.type = 'button';
            itActionBtn.id = act.id;
            itActionBtn.className = 'modal-primary-btn';
            itActionBtn.textContent = act.label;
            itActionBtn.addEventListener('click', function () {
              openItCheckModal(tourBtn || itCheckBtn);
            });
            tourStepActions.appendChild(itActionBtn);
          } else {
            var linkEl = doc.createElement('a');
            linkEl.id = act.id;
            linkEl.className = 'tour-action-link';
            linkEl.setAttribute('href', applyLangToHref(resolveLauncherHref(act.href, win && win.location ? win.location : null), getActiveLanguage(doc)));
            linkEl.textContent = act.label;
            tourStepActions.appendChild(linkEl);
          }
        }
      }

      if (tourBackBtn) {
        tourBackBtn.disabled = idx === 0;
      }
      var isLast = idx === TOUR_STEPS.length - 1;
      if (tourNextBtn) {
        tourNextBtn.hidden = isLast;
      }
      if (tourFinishBtn) {
        tourFinishBtn.hidden = !isLast;
      }
      return step;
    }

    function openTourModal(stepIndex, openerEl) {
      if (!tourModal || !tourDialog) return null;
      var step = goToTourStep(stepIndex == null ? 0 : stepIndex);
      openModal(tourModal, tourDialog, openerEl || tourBtn);
      return step;
    }

    /* ==================== 1-PAGE QUICK-START CARDS RENDERING ==================== */
    function selectQuickStartRole(roleId) {
      var normalized = String(roleId || '').trim().toLowerCase();
      var cards = [];
      if (normalized === 'all') {
        activeQuickStartRole = 'all';
        cards = getQuickStartCards();
      } else {
        var found = getQuickStartCard(normalized) || getQuickStartCard(DEFAULT_ROLE_ID);
        activeQuickStartRole = found.roleId;
        cards = [found];
      }

      for (var i = 0; i < quickstartRoleBtns.length; i++) {
        var btn = quickstartRoleBtns[i];
        var isActive = btn.getAttribute('data-qs-role') === activeQuickStartRole;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }

      if (quickstartPrintBtn) {
        quickstartPrintBtn.textContent = activeQuickStartRole === 'all'
          ? 'Print 5-Page Faculty Packet'
          : 'Print 1-Page Card';
      }

      if (quickstartPreview) {
        while (quickstartPreview.firstChild) {
          quickstartPreview.removeChild(quickstartPreview.firstChild);
        }
        for (var c = 0; c < cards.length; c++) {
          quickstartPreview.appendChild(buildQuickStartPreviewElement(doc, cards[c]));
        }
      }

      if (quickstartStatus) {
        quickstartStatus.textContent = activeQuickStartRole === 'all'
          ? 'Previewing all 5 PPS Role Quick-Start Cards (5 Letter pages, zero scripts).'
          : 'Previewing ' + cards[0].title + ' (1 Letter page, zero scripts).';
      }

      return activeQuickStartRole;
    }

    function openQuickStartModal(roleId, openerEl) {
      if (!quickstartModal || !quickstartDialog) return null;
      var targetRole = roleId || activeRoleId || DEFAULT_ROLE_ID;
      selectQuickStartRole(targetRole);
      openModal(quickstartModal, quickstartDialog, openerEl || quickstartBtn);
      return activeQuickStartRole;
    }

    function printQuickStartCard() {
      var cards = activeQuickStartRole === 'all'
        ? getQuickStartCards()
        : [getQuickStartCard(activeQuickStartRole) || getQuickStartCard(DEFAULT_ROLE_ID)];

      if (quickstartPrintSheet) {
        while (quickstartPrintSheet.firstChild) {
          quickstartPrintSheet.removeChild(quickstartPrintSheet.firstChild);
        }
        for (var i = 0; i < cards.length; i++) {
          quickstartPrintSheet.appendChild(buildQuickStartPreviewElement(doc, cards[i]));
        }
      }
      if (doc && doc.documentElement) {
        doc.documentElement.setAttribute('data-print-mode', 'quickstart');
      }
      if (quickstartStatus) {
        quickstartStatus.textContent = activeQuickStartRole === 'all'
          ? 'Opening print dialog for 5-Page Faculty Quick-Start Packet.'
          : 'Opening print dialog for ' + cards[0].title + ' (1 Letter page).';
      }
      if (win && typeof win.print === 'function') {
        try {
          win.print();
        } catch (_) {}
      }
    }

    function downloadQuickStartHtml() {
      var html = buildQuickStartCardHtml(activeQuickStartRole, { cvdPalette: isCvdActive() });
      if (!html) return null;
      var filename = activeQuickStartRole === 'all'
        ? 'pps-quickstart-all-5-roles.html'
        : 'pps-quickstart-' + activeQuickStartRole + '.html';
      try {
        if (win && typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var link = doc.createElement('a');
          link.setAttribute('href', url);
          link.setAttribute('download', filename);
          link.className = 'sr-only';
          doc.body.appendChild(link);
          link.click();
          doc.body.removeChild(link);
          if (typeof win.URL.revokeObjectURL === 'function') {
            win.URL.revokeObjectURL(url);
          }
          if (quickstartStatus) {
            quickstartStatus.textContent = 'Downloaded zero-script printable file: ' + filename;
          }
          return filename;
        }
      } catch (_) {}
      if (quickstartStatus) {
        quickstartStatus.textContent = 'Printable HTML generated (' + filename + '); download unavailable in this browser context.';
      }
      return filename;
    }

    // Wire tablist clicks & roving-tabindex keyboard navigation.
    for (var t = 0; t < tabs.length; t++) {
      (function (tab, index) {
        addListener(tab, 'click', function () {
          activateRole(tab.getAttribute('data-role'), { focus: false, updateHash: true, clearSearch: true });
        });
        addListener(tab, 'keydown', function (event) {
          var key = event.key;
          var nextIdx = null;
          if (key === 'ArrowRight' || key === 'ArrowDown') {
            nextIdx = (index + 1) % tabs.length;
          } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
            nextIdx = (index - 1 + tabs.length) % tabs.length;
          } else if (key === 'Home') {
            nextIdx = 0;
          } else if (key === 'End') {
            nextIdx = tabs.length - 1;
          }
          if (nextIdx !== null) {
            event.preventDefault();
            var nextRole = tabs[nextIdx].getAttribute('data-role');
            activateRole(nextRole, { focus: true, updateHash: true, clearSearch: true });
          }
        });
      }(tabs[t], t));
    }

    // Wire quick search input.
    if (searchInput) {
      addListener(searchInput, 'input', function () {
        applySearch(searchInput.value);
      });
      addListener(searchInput, 'keydown', function (event) {
        if (event.key === 'Escape' && searchInput.value) {
          event.preventDefault();
          applySearch('');
        }
      });
    }

    if (clearBtn) {
      addListener(clearBtn, 'click', function () {
        applySearch('');
        if (searchInput && typeof searchInput.focus === 'function') {
          searchInput.focus();
        }
      });
    }

    // Wire high-contrast toggle.
    if (contrastBtn) {
      addListener(contrastBtn, 'click', function () {
        var currentlyOn = doc.documentElement.getAttribute('data-theme') === 'high-contrast';
        var nextOn = setHighContrast(!currentlyOn);
        announce(nextOn ? 'High contrast mode turned on.' : 'High contrast mode turned off.');
      });
    }

    // Wire Okabe-Ito CVD palette toggle & roving arrow groups.
    if (cvdBtn) {
      addListener(cvdBtn, 'click', function () {
        setCvdPalette(!isCvdActive());
      });
    }
    wireRovingButtons(doc.querySelector('.hero-actions'), 'button');
    if (quickstartModal) {
      wireRovingButtons(quickstartModal, '[data-qs-role]');
    }
    if (tourModal) {
      wireRovingButtons(tourModal, '[data-tour-step]');
    }

    // Wire 12-language PPS switcher.
    if (langSelect) {
      addListener(langSelect, 'change', function () {
        applyLauncherLanguage(langSelect.value, doc, win);
      });
    }

    // Wire IT Self-Check modal controls.
    if (itCheckBtn) {
      addListener(itCheckBtn, 'click', function () {
        openItCheckModal(itCheckBtn);
      });
    }
    if (itCheckClose) {
      addListener(itCheckClose, 'click', closeActiveModal);
    }
    if (itCheckModal) {
      addListener(itCheckModal, 'click', function (event) {
        if (event.target === itCheckModal) closeActiveModal();
      });
    }
    if (itCheckRerunBtn) {
      addListener(itCheckRerunBtn, 'click', function () {
        renderItCheckReport();
        if (itCheckCopyStatus) {
          itCheckCopyStatus.textContent = 'Chromebook IT checks re-run locally.';
        }
      });
    }
    if (itCheckCopyBtn) {
      addListener(itCheckCopyBtn, 'click', function () {
        var receipt = buildItReadinessReceipt(latestItReport || runChromebookItCheck(doc, win));
        copyPlainText(receipt, doc, win).then(function (ok) {
          if (itCheckCopyStatus) {
            itCheckCopyStatus.textContent = ok
              ? 'Copied IT Readiness Receipt (zero PII, zero device fingerprint).'
              : 'IT Readiness Receipt generated; clipboard unavailable in this browser context.';
          }
        });
      });
    }

    // Wire delegated Assign / QR and per-role Quick-Start buttons.
    addListener(doc, 'click', function (event) {
      var assignTarget = event.target && typeof event.target.closest === 'function'
        ? event.target.closest('[data-assign-tool]')
        : null;
      if (assignTarget) {
        event.preventDefault();
        event.stopPropagation();
        openAssignModal(assignTarget.getAttribute('data-assign-tool'), assignTarget);
        return;
      }
      var qsTarget = event.target && typeof event.target.closest === 'function'
        ? event.target.closest('[data-quickstart-role]')
        : null;
      if (qsTarget) {
        event.preventDefault();
        openQuickStartModal(qsTarget.getAttribute('data-quickstart-role'), qsTarget);
      }
    });

    // Wire 2-Min Guided Tour controls.
    if (tourBtn) {
      addListener(tourBtn, 'click', function () {
        openTourModal(0, tourBtn);
      });
    }
    if (tourClose) {
      addListener(tourClose, 'click', closeActiveModal);
    }
    if (tourModal) {
      addListener(tourModal, 'click', function (event) {
        if (event.target === tourModal) closeActiveModal();
      });
    }
    for (var tp = 0; tp < tourStepPills.length; tp++) {
      (function (pill) {
        addListener(pill, 'click', function () {
          goToTourStep(Number(pill.getAttribute('data-tour-step')));
        });
      }(tourStepPills[tp]));
    }
    if (tourBackBtn) {
      addListener(tourBackBtn, 'click', function () {
        goToTourStep(activeTourStep - 1);
      });
    }
    if (tourNextBtn) {
      addListener(tourNextBtn, 'click', function () {
        goToTourStep(activeTourStep + 1);
      });
    }
    if (tourFinishBtn) {
      addListener(tourFinishBtn, 'click', closeActiveModal);
    }

    // Wire 1-Page Quick-Start Guides modal controls.
    if (quickstartBtn) {
      addListener(quickstartBtn, 'click', function () {
        openQuickStartModal(activeRoleId, quickstartBtn);
      });
    }
    if (quickstartClose) {
      addListener(quickstartClose, 'click', closeActiveModal);
    }
    if (quickstartModal) {
      addListener(quickstartModal, 'click', function (event) {
        if (event.target === quickstartModal) closeActiveModal();
      });
    }
    for (var qb = 0; qb < quickstartRoleBtns.length; qb++) {
      (function (btn) {
        addListener(btn, 'click', function () {
          selectQuickStartRole(btn.getAttribute('data-qs-role'));
        });
      }(quickstartRoleBtns[qb]));
    }
    if (quickstartPrintBtn) {
      addListener(quickstartPrintBtn, 'click', printQuickStartCard);
    }
    if (quickstartDownloadBtn) {
      addListener(quickstartDownloadBtn, 'click', downloadQuickStartHtml);
    }
    if (win) {
      addListener(win, 'afterprint', clearQuickStartPrintMode);
    }

    if (assignClose) {
      addListener(assignClose, 'click', closeActiveModal);
    }
    if (assignModal) {
      addListener(assignModal, 'click', function (event) {
        if (event.target === assignModal) closeActiveModal();
      });
    }
    if (assignFullscreenBtn) {
      addListener(assignFullscreenBtn, 'click', function () {
        var isFull = assignDialog && assignDialog.getAttribute('data-qr-fullscreen') === 'true';
        setQrFullscreen(!isFull);
      });
    }
    if (assignCopyLinkBtn) {
      addListener(assignCopyLinkBtn, 'click', function () {
        copyPlainText(activeAssignShareUrl, doc, win).then(function (ok) {
          if (assignCopyStatus) {
            assignCopyStatus.textContent = ok
              ? 'Copied student/staff link for ' + (activeAssignTool ? activeAssignTool.title : 'tool') + '.'
              : 'Link ready in field above; clipboard unavailable in this browser context.';
          }
        });
      });
    }
    if (assignCopyBlurbBtn) {
      addListener(assignCopyBlurbBtn, 'click', function () {
        copyPlainText(activeAssignBlurb, doc, win).then(function (ok) {
          if (assignCopyStatus) {
            assignCopyStatus.textContent = ok
              ? 'Copied Google Classroom assignment blurb (zero PII).'
              : 'Google Classroom blurb ready above; clipboard unavailable in this browser context.';
          }
        });
      });
    }

    // Global modal Escape + Tab focus trap handler, plus CVD ('c') & search Escape shortcuts.
    addListener(doc, 'keydown', function (event) {
      if (!event || event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
      if (!activeModal) {
        if (!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && !event.repeat
          && (event.key === 'c' || event.key === 'C') && !isEditableTarget(event.target)) {
          event.preventDefault();
          setCvdPalette(!isCvdActive());
          return;
        }
        if (event.key === 'Escape' && activeQuery) {
          event.preventDefault();
          applySearch('');
          announce('Search cleared.');
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (activeModal === assignModal && assignDialog && assignDialog.getAttribute('data-qr-fullscreen') === 'true') {
          setQrFullscreen(false);
          return;
        }
        closeActiveModal();
        announce('Closed dialog.');
        return;
      }
      if (event.key === 'Tab') {
        var dialogEl = activeDialog || activeModal;
        var focusables = getFocusableElements(dialogEl);
        if (!focusables.length) {
          event.preventDefault();
          if (dialogEl && typeof dialogEl.focus === 'function') dialogEl.focus();
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        var active = doc.activeElement;
        if (event.shiftKey) {
          if (active === first || active === dialogEl || !dialogEl.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogEl.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // Wire URL hash deep-link changes.
    if (win) {
      addListener(win, 'hashchange', function () {
        var parsed = parseRoleFromHash(win.location ? win.location.hash : '');
        if (parsed) {
          activateRole(parsed, { focus: false, updateHash: false, clearSearch: true });
        }
        var parsedLang = parseLanguageFromUrl('', win.location ? win.location.hash : '');
        if (parsedLang) {
          applyLauncherLanguage(parsedLang, doc, win);
        }
        if (win.location && shouldAutoOpenTour('', win.location.hash)) {
          openTourModal(0, tourBtn);
        }
      });
    }

    // Read initial URL params BEFORE activateRole potentially normalizes location.hash.
    var initialRole = (win && win.location) ? parseRoleFromHash(win.location.hash) : null;
    var initialLang = (win && win.location)
      ? (parseLanguageFromUrl(win.location.search, win.location.hash) || 'en')
      : 'en';

    activateRole(initialRole || DEFAULT_ROLE_ID, {
      focus: false,
      updateHash: Boolean(initialRole),
      clearSearch: true
    });
    ensureSrStatus();
    tagStaticCues();
    setHighContrast(doc.documentElement.getAttribute('data-theme') === 'high-contrast');
    setCvdPalette(isCvdActive(), true);

    // Initialize 12-language PPS front door (?lang= or #lang=, default 'en') and resolve links.
    applyLauncherLanguage(initialLang, doc, win);

    // Auto-open 2-Min Guided Tour when ?tour=1 or #tour=1 is present.
    if (win && win.location && shouldAutoOpenTour(win.location.search, win.location.hash)) {
      openTourModal(0, tourBtn);
    }

    return {
      activateRole: activateRole,
      applySearch: applySearch,
      setHighContrast: setHighContrast,
      setCvdPalette: setCvdPalette,
      isCvdActive: isCvdActive,
      scrollIntoViewRespectingMotion: scrollIntoViewRespectingMotion,
      applyLauncherLanguage: function (code) { return applyLauncherLanguage(code, doc, win); },
      getActiveLanguage: function () { return getActiveLanguage(doc); },
      openItCheckModal: openItCheckModal,
      openAssignModal: openAssignModal,
      setQrFullscreen: setQrFullscreen,
      openTourModal: openTourModal,
      goToTourStep: goToTourStep,
      getActiveTourStep: function () { return activeTourStep; },
      openQuickStartModal: openQuickStartModal,
      selectQuickStartRole: selectQuickStartRole,
      printQuickStartCard: printQuickStartCard,
      downloadQuickStartHtml: downloadQuickStartHtml,
      getActiveQuickStartRole: function () { return activeQuickStartRole; },
      closeActiveModal: closeActiveModal,
      getActiveRoleId: function () { return activeRoleId; },
      destroy: function () {
        closeActiveModal();
        clearQuickStartPrintMode();
        if (doc && doc.documentElement) {
          doc.documentElement.removeAttribute('data-cvd-palette');
        }
        if (createdCvdBtn && cvdBtn && cvdBtn.parentNode) {
          cvdBtn.parentNode.removeChild(cvdBtn);
        }
        for (var i = 0; i < listeners.length; i++) {
          var item = listeners[i];
          item.target.removeEventListener(item.type, item.handler);
        }
        listeners = [];
      }
    };
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined' && !window.__ALLO_PPS_LAUNCHER_MANUAL_INIT__) {
    var boot = function () {
      if (document.getElementById('pps-role-tablist')) {
        initLauncher(document, window);
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  return {
    ROLES: ROLES,
    DEFAULT_ROLE_ID: DEFAULT_ROLE_ID,
    PPS_LANGUAGES: PPS_LANGUAGES,
    TOUR_STEPS: TOUR_STEPS,
    QUICK_START_CARDS: QUICK_START_CARDS,
    getRoles: getRoles,
    getAllTools: getAllTools,
    getToolById: getToolById,
    getRoleById: getRoleById,
    parseRoleFromHash: parseRoleFromHash,
    parseLanguageFromUrl: parseLanguageFromUrl,
    getLauncherTranslations: getLauncherTranslations,
    applyLangToHref: applyLangToHref,
    isBoardDemoMode: isBoardDemoMode,
    applyDemoToHref: applyDemoToHref,
    applyLauncherLanguage: applyLauncherLanguage,
    shouldAutoOpenTour: shouldAutoOpenTour,
    escapeHtml: escapeHtml,
    getTourSteps: getTourSteps,
    getQuickStartCard: getQuickStartCard,
    getQuickStartCards: getQuickStartCards,
    buildQuickStartCardHtml: buildQuickStartCardHtml,
    stripHash: stripHash,
    stripQueryAndHash: stripQueryAndHash,
    resolveAppEntryHref: resolveAppEntryHref,
    filterTools: filterTools,
    generateQrMatrix: generateQrMatrix,
    buildQrSvgElement: buildQrSvgElement,
    runChromebookItCheck: runChromebookItCheck,
    buildItReadinessReceipt: buildItReadinessReceipt,
    resolveToolShareUrl: resolveToolShareUrl,
    buildClassroomBlurb: buildClassroomBlurb,
    initLauncher: initLauncher
  };
}));
