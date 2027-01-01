// Student-facing offline "My Reading Progress" tracker (packets-my-progress.html).
// Zero AI, zero network, zero accounts. Plain UMD script for browser (window.AlloPacketMyProgress)
// and Node/Vitest (module.exports).
// Uses window.AlloPacketResults.read(text, { name }) to read dropped CSV or JSON results files
// and renders progress cards, snapshot totals, Placement Check guidance, and session history
// via pure DOM node creation and textContent only.
(function (root) {
  'use strict';

  var VERSION = 1;
  var STORAGE_KEY = 'alloflow-packets-my-progress/1';
  var SNAPSHOT_SCHEMA = 'alloflow-packets-progress-snapshot/1';
  var BACKPACK_SCHEMA = 'alloflow-student-backpack/2';
  var VAULT_KEY = 'alloflow-packets-my-progress-vault/1';
  var VAULT_SCHEMA = 'alloflow-packets-my-progress-vault/1';
  var VAULT_ITERATIONS = 210000;
  var VAULT_IDLE_MS = 15 * 60 * 1000;
  var MAX_FILES = 100;
  var MAX_STORED_SESSIONS = 250;
  var MAX_COMPACT_ITEMS = 250;
  var DAY_MS = 86400000;
  var WEEKLY_GOAL_OPTIONS = [15, 30, 45, 60, 90, 120];
  var DEFAULT_WEEKLY_GOAL_MIN = 45;
  var CERT_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var STRAND_ORDER = [
    'word_study_morphology',
    'grammar_syntax',
    'comprehension_strategy',
    'maze_fluency',
  ];

  var STRAND_DEFS = {
    word_study_morphology: {
      strand: 'word_study_morphology',
      label: 'Word Study & Morphology',
      shortLabel: 'Word Study',
      makerHref: 'packets-morphology.html',
      makerLabel: 'Build Morphology practice',
      scaffoldLabel: 'rule cards & hints',
      reteachDetail: 'Revisit tricky words with Rule Cards and Hear word turned on, or take the 4-minute Word Reading Check to spot earlier decoding patterns.',
    },
    grammar_syntax: {
      strand: 'grammar_syntax',
      label: 'Grammar & Academic Syntax',
      shortLabel: 'Grammar & Syntax',
      makerHref: 'packets-grammar.html',
      makerLabel: 'Build Grammar practice',
      scaffoldLabel: 'rule cards & hints',
      reteachDetail: 'Practice the same sentence structure slowly with Grammar Rule Cards and Hear sentence turned on, or check decoding patterns if reading sentences feels slow.',
    },
    comprehension_strategy: {
      strand: 'comprehension_strategy',
      label: 'Guided Comprehension',
      shortLabel: 'Comprehension',
      makerHref: 'packets-comprehension.html',
      makerLabel: 'Build Comprehension practice',
      scaffoldLabel: 'look-back hints',
      reteachDetail: 'Slow down with Look Back paragraph spotlights and Read passage aloud turned on, or check decoding patterns so passages feel smoother.',
    },
    maze_fluency: {
      strand: 'maze_fluency',
      label: 'Maze Reading Fluency',
      shortLabel: 'Maze Fluency',
      makerHref: 'packets-maze.html',
      makerLabel: 'Build Maze Reading practice',
      scaffoldLabel: 'hints',
      reteachDetail: 'Try an untimed Maze Reading practice passage with Read aloud, or take the 4-minute Word Reading Check to check word decoding patterns.',
    },
  };

  var LAUNCHPAD_RTL = { ar: 1, fa: 1, ps: 1, ur: 1 };
  // Compact 22-language (+ English) localization for #device-pathways-launchpad.
  // [title, subSaved, subEmpty, weekPrefix, goalMet, minLeftSuffix, ready, stepWord, dayWord, readTitle, readDesc, startRead, contStep, readBook, mathTitle, mathDesc, startMath, storyTitle, storyDesc, openStory, contStory]
  var LAUNCHPAD_I18N = {
    en: ['My Learning Launchpad', 'Pick up right where you left off across Guided Reading, Guided Math, and Story Trail on this device.', 'Start an offline self-paced pathway below, or drop saved CSV/JSON results files underneath.', 'This week on this device', 'Weekly goal reached!', 'min to reach weekly goal', 'Ready', 'Step', 'Day', 'Guided Reading Pathway', 'Phonics, decoding, vocabulary, comprehension, and decodable mini-books (Steps 1\u201316).', 'Start Guided Reading', 'Continue Step', 'Read Mini-Book', 'Guided Math Pathway', 'Visual manipulatives, fact fluency warm-ups, and spiral review (Steps 1\u201320).', 'Start Guided Math', 'Wordwright\u2019s Cottage & Story Trail', 'Cozy 3-stop phonics, vocabulary, and math adventures with illustrated village storybooks.', 'Open Story Trail', 'Continue Story Trail'],
    es: ['Mi panel de aprendizaje', 'Contin\u00faa justo donde lo dejaste en Lectura Guiada, Matem\u00e1ticas Guiadas y Sendero de Cuentos en este dispositivo.', 'Comienza una ruta sin conexi\u00f3n abajo o suelta archivos CSV/JSON de resultados debajo.', 'Esta semana en este dispositivo', '\u00a1Meta semanal alcanzada!', 'min para alcanzar la meta semanal', 'Listo', 'Paso', 'D\u00eda', 'Ruta de Lectura Guiada', 'Fon\u00e9tica, decodificaci\u00f3n, vocabulario, comprensi\u00f3n y minilibros decodificables (Pasos 1\u201316).', 'Comenzar Lectura Guiada', 'Continuar Paso', 'Leer Minilibro', 'Ruta de Matem\u00e1ticas Guiadas', 'Manipulativos visuales, pr\u00e1ctica de hechos y repaso en espiral (Pasos 1\u201320).', 'Comenzar Matem\u00e1ticas Guiadas', 'Caba\u00f1a de Palabras y Sendero de Cuentos', 'Aventuras de 3 paradas en fon\u00e9tica, vocabulario y matem\u00e1ticas con cuentos ilustrados.', 'Abrir Sendero de Cuentos', 'Continuar Sendero de Cuentos'],
    pt: ['Meu painel de aprendizagem', 'Continue exatamente de onde parou em Leitura Guiada, Matem\u00e1tica Guiada e Trilha de Hist\u00f3rias neste dispositivo.', 'Inicie uma trilha offline abaixo ou solte arquivos CSV/JSON de resultados abaixo.', 'Esta semana neste dispositivo', 'Meta semanal alcan\u00e7ada!', 'min para atingir a meta semanal', 'Pronto', 'Etapa', 'Dia', 'Trilha de Leitura Guiada', 'Fon\u00e9tica, decodifica\u00e7\u00e3o, vocabul\u00e1rio, compreens\u00e3o e minilivros decodific\u00e1veis (Etapas 1\u201316).', 'Iniciar Leitura Guiada', 'Continuar Etapa', 'Ler Minilivro', 'Trilha de Matem\u00e1tica Guiada', 'Manipulativos visuais, aquecimentos e revis\u00e3o em espiral (Etapas 1\u201320).', 'Iniciar Matem\u00e1tica Guiada', 'Cabana das Palavras e Trilha de Hist\u00f3rias', 'Aventuras de 3 paradas com fon\u00e9tica, vocabul\u00e1rio, matem\u00e1tica e livros ilustrados.', 'Abrir Trilha de Hist\u00f3rias', 'Continuar Trilha de Hist\u00f3rias'],
    fr: ['Mon tableau d\u2019apprentissage', 'Reprenez o\u00f9 vous vous \u00eates arr\u00eat\u00e9 en Lecture guid\u00e9e, Math\u00e9matiques guid\u00e9es et Sentier des histoires sur cet appareil.', 'Commencez un parcours hors ligne ci-dessous ou d\u00e9posez vos fichiers CSV/JSON de r\u00e9sultats.', 'Cette semaine sur cet appareil', 'Objectif hebdomadaire atteint !', 'min pour atteindre l\u2019objectif', 'Pr\u00eat', '\u00c9tape', 'Jour', 'Parcours de lecture guid\u00e9e', 'Phon\u00e9tique, d\u00e9codage, vocabulaire, compr\u00e9hension et mini-livres d\u00e9codables (\u00c9tapes 1\u201316).', 'Commencer la lecture guid\u00e9e', 'Continuer l\u2019\u00e9tape', 'Lire le mini-livre', 'Parcours de math\u00e9matiques guid\u00e9es', 'Outils visuels, entra\u00eenements rapides et r\u00e9vision en spirale (\u00c9tapes 1\u201320).', 'Commencer les math\u00e9matiques guid\u00e9es', 'Chalet des mots et Sentier des histoires', 'Aventures en 3 \u00e9tapes de lecture, vocabulaire et math\u00e9matiques avec histoires illustr\u00e9es.', 'Ouvrir le Sentier des histoires', 'Continuer le Sentier des histoires'],
    ar: ['\u0644\u0648\u062d\u0629 \u0627\u0644\u062a\u0639\u0644\u0645 \u0627\u0644\u062e\u0627\u0635\u0629 \u0628\u064a', '\u0623\u0643\u0645\u0644 \u0645\u0646 \u062d\u064a\u062b \u062a\u0648\u0642\u0641\u062a \u0641\u064a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0645\u0648\u062c\u0647\u0629 \u0648\u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u0648\u062c\u0647\u0629 \u0648\u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0635\u0635 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062c\u0647\u0627\u0632.', '\u0627\u0628\u062f\u0623 \u0645\u0633\u0627\u0631\u064b\u0627 \u0630\u0627\u062a\u064a\u064b\u0627 \u0628\u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a \u0623\u062f\u0646\u0627\u0647\u060c \u0623\u0648 \u0623\u0633\u0642\u0637 \u0645\u0644\u0641\u0627\u062a \u0627\u0644\u0646\u062a\u0627\u0626\u062c CSV/JSON \u0623\u0633\u0641\u0644\u0647.', '\u0647\u0630\u0627 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062c\u0647\u0627\u0632', '\u062a\u0645 \u062a\u062d\u0642\u064a\u0642 \u0627\u0644\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064a!', '\u062f\u0642\u064a\u0642\u0629 \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064a', '\u062c\u0627\u0647\u0632', '\u062e\u0637\u0648\u0629', '\u064a\u0648\u0645', '\u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0645\u0648\u062c\u0647\u0629', '\u0627\u0644\u0635\u0648\u062a\u064a\u0627\u062a \u0648\u0627\u0644\u0645\u0641\u0631\u062f\u0627\u062a \u0648\u0627\u0644\u0641\u0647\u0645 \u0648\u0643\u062a\u064a\u0628\u0627\u062a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 (\u0627\u0644\u062e\u0637\u0648\u0627\u062a 1\u201316).', '\u0627\u0628\u062f\u0623 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0645\u0648\u062c\u0647\u0629', '\u0645\u062a\u0627\u0628\u0639\u0629 \u0627\u0644\u062e\u0637\u0648\u0629', '\u0627\u0642\u0631\u0623 \u0627\u0644\u0643\u062a\u064a\u0628', '\u0645\u0633\u0627\u0631 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u0648\u062c\u0647\u0629', '\u0646\u0645\u0627\u0630\u062c \u0628\u0635\u0631\u064a\u0629 \u0648\u062a\u0645\u0627\u0631\u064a\u0646 \u0633\u0631\u064a\u0639\u0629 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u062f\u0648\u0631\u064a\u0629 (\u0627\u0644\u062e\u0637\u0648\u0627\u062a 1\u201320).', '\u0627\u0628\u062f\u0623 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u0648\u062c\u0647\u0629', '\u0643\u0648\u062e \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0648\u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0635\u0635', '\u0645\u063a\u0627\u0645\u0631\u0627\u062a \u0645\u0646 3 \u0645\u062d\u0637\u0627\u062a \u0641\u064a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0648\u0627\u0644\u0645\u0641\u0631\u062f\u0627\u062a \u0648\u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0645\u0639 \u0642\u0635\u0635 \u0645\u0635\u0648\u0631\u0629.', '\u0627\u0641\u062a\u062d \u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0635\u0635', '\u0645\u062a\u0627\u0628\u0639\u0629 \u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0635\u0635'],
    vi: ['B\u1ea3ng kh\u1edfi \u0111\u1ed9ng h\u1ecdc t\u1eadp', 'Ti\u1ebfp t\u1ee5c ngay n\u01a1i b\u1ea1n d\u1eebng l\u1ea1i trong L\u1ed9 tr\u00ecnh \u0110\u1ecdc, To\u00e1n v\u00e0 H\u00e0nh tr\u00ecnh Truy\u1ec7n tr\u00ean thi\u1ebft b\u1ecb n\u00e0y.', 'B\u1eaft \u0111\u1ea7u m\u1ed9t l\u1ed9 tr\u00ecnh t\u1ef1 h\u1ecdc ngo\u1ea1i tuy\u1ebfn b\u00ean d\u01b0\u1edbi, ho\u1eb7c th\u1ea3 t\u1ec7p k\u1ebft qu\u1ea3 CSV/JSON \u1edf ph\u00eda d\u01b0\u1edbi.', 'Tu\u1ea7n n\u00e0y tr\u00ean thi\u1ebft b\u1ecb n\u00e0y', '\u0110\u00e3 \u0111\u1ea1t m\u1ee5c ti\u00eau tu\u1ea7n!', 'ph\u00fat \u0111\u1ec3 \u0111\u1ea1t m\u1ee5c ti\u00eau tu\u1ea7n', 'S\u1eb5n s\u00e0ng', 'B\u01b0\u1edbc', 'Ng\u00e0y', 'L\u1ed9 tr\u00ecnh \u0110\u1ecdc c\u00f3 h\u01b0\u1edbng d\u1eabn', 'Ng\u1eef \u00e2m, gi\u1ea3i m\u00e3 t\u1eeb, t\u1eeb v\u1ef1ng, \u0111\u1ecdc hi\u1ec3u v\u00e0 s\u00e1ch nh\u1ecf (B\u01b0\u1edbc 1\u201316).', 'B\u1eaft \u0111\u1ea7u \u0110\u1ecdc', 'Ti\u1ebfp t\u1ee5c B\u01b0\u1edbc', '\u0110\u1ecdc s\u00e1ch nh\u1ecf', 'L\u1ed9 tr\u00ecnh To\u00e1n c\u00f3 h\u01b0\u1edbng d\u1eabn', 'M\u00f4 h\u00ecnh tr\u1ef1c quan, kh\u1edfi \u0111\u1ed9ng t\u00ednh nh\u1ea9m v\u00e0 \u00f4n t\u1eadp xo\u1eafn \u1ed1c (B\u01b0\u1edbc 1\u201320).', 'B\u1eaft \u0111\u1ea7u To\u00e1n', 'Ng\u00f4i nh\u00e0 T\u1eeb ng\u1eef & H\u00e0nh tr\u00ecnh Truy\u1ec7n', 'Chuy\u1ebfn phi\u00eau l\u01b0u 3 ch\u1eb7ng v\u1ec1 ng\u1eef \u00e2m, t\u1eeb v\u1ef1ng v\u00e0 to\u00e1n v\u1edbi truy\u1ec7n tranh.', 'M\u1edf H\u00e0nh tr\u00ecnh Truy\u1ec7n', 'Ti\u1ebfp t\u1ee5c H\u00e0nh tr\u00ecnh Truy\u1ec7n'],
    zh: ['\u6211\u7684\u5b66\u4e60\u542f\u52a8\u53f0', '\u5728\u6b64\u8bbe\u5907\u4e0a\u7ee7\u7eed\u5f15\u5bfc\u9605\u8bfb\u3001\u5f15\u5bfc\u6570\u5b66\u548c\u6545\u4e8b\u4e4b\u65c5\u7684\u8fdb\u5ea6\u3002', '\u5728\u4e0b\u65b9\u5f00\u59cb\u79bb\u7ebf\u81ea\u4e3b\u5b66\u4e60\u8def\u7ebf\uff0c\u6216\u5728\u4e0b\u9762\u62d6\u5165\u5df2\u4fdd\u5b58\u7684 CSV/JSON \u7ed3\u679c\u6587\u4ef6\u3002', '\u672c\u5468\u5728\u6b64\u8bbe\u5907\u4e0a', '\u5df2\u8fbe\u6210\u672c\u5468\u76ee\u6807\uff01', '\u5206\u949f\u5373\u53ef\u8fbe\u6210\u672c\u5468\u76ee\u6807', '\u5c31\u7eea', '\u7b2c', '\u7b2c', '\u5f15\u5bfc\u9605\u8bfb\u8def\u7ebf', '\u81ea\u7136\u62fc\u8bfb\u3001\u89e3\u7801\u3001\u8bcd\u6c47\u3001\u7406\u89e3\u4e0e\u53ef\u62fc\u8bfb\u5c0f\u4e66\uff08\u7b2c 1\u201316 \u6b65\uff09\u3002', '\u5f00\u59cb\u5f15\u5bfc\u9605\u8bfb', '\u7ee7\u7eed\u6b65\u9aa4', '\u9605\u8bfb\u5c0f\u4e66', '\u5f15\u5bfc\u6570\u5b66\u8def\u7ebf', '\u53ef\u89c6\u5316\u6559\u5177\u3001\u53e3\u7b97\u70ed\u8eab\u4e0e\u87ba\u65cb\u590d\u4e60\uff08\u7b2c 1\u201320 \u6b65\uff09\u3002', '\u5f00\u59cb\u5f15\u5bfc\u6570\u5b66', '\u8bcd\u8bed\u5c0f\u5c4b\u4e0e\u6545\u4e8b\u4e4b\u65c5', '3 \u7ad9\u62fc\u8bfb\u3001\u8bcd\u6c47\u4e0e\u6570\u5b66\u5192\u9669\u53ca\u63d2\u753b\u6545\u4e8b\u4e66\u3002', '\u6253\u5f00\u6545\u4e8b\u4e4b\u65c5', '\u7ee7\u7eed\u6545\u4e8b\u4e4b\u65c5'],
    so: ['Barta Bilowga Waxbarashadayda', 'Ka sii wad halkii aad maraysay ee Akhriska la Hago, Xisaabta la Hago, iyo Waddada Sheekada.', 'Hoos ka bilow waddo offline ah, ama ku rid faylasha natiijada CSV/JSON.', 'Usbuucan qalabkan', 'Hadafka usbuuca waa la gaaray!', 'daqiiqo si loo gaaro hadafka', 'Diyaar', 'Tallaabo', 'Maalin', 'Waddada Akhriska la Hago', 'Dhawaaqyada, erayada, fahamka, iyo buugaag yaryar (Tallaabooyinka 1\u201316).', 'Bilow Akhriska', 'Sii wad Tallaabada', 'Akhri Buugga Yar', 'Waddada Xisaabta la Hago', 'Qalab muuqaal ah, xisaab degdeg ah, iyo dib-u-eegis (Tallaabooyinka 1\u201320).', 'Bilow Xisaabta', 'Aqalka Erayada iyo Waddada Sheekada', 'Safar 3-joogsi ah oo akhris, erayo, iyo xisaab leh oo wata buugaag sawir leh.', 'Fur Waddada Sheekada', 'Sii wad Waddada Sheekada'],
    ht: ['Pano Aprantisaj Mwen', 'Kontinye kote ou te rete nan Lekti Gide, Matematik Gide, ak Santye Istwa sou apar\u00e8y sa a.', 'K\u00f2manse yon chemen \u00f2fline anba a, oswa lage fichye rezilta CSV/JSON anba.', 'Sem\u00e8n sa a sou apar\u00e8y sa a', 'Objektif sem\u00e8n nan atenn!', 'min pou atenn objektif sem\u00e8n nan', 'Pare', 'Etap', 'Jou', 'Chemen Lekti Gide', 'Son, dechifre, vokabil\u00e8, konpreyansyon, ak ti liv (Etap 1\u201316).', 'K\u00f2manse Lekti Gide', 'Kontinye Etap', 'Li Ti Liv', 'Chemen Matematik Gide', 'Zouti vizy\u00e8l, pratik rapid, ak revizyon espiral (Etap 1\u201320).', 'K\u00f2manse Matematik Gide', 'Ti Kay Mo yo ak Santye Istwa', 'Avanti 3 ar\u00e8 nan son, vokabil\u00e8, ak matematik ak liv istwa ilistre.', 'Louvri Santye Istwa', 'Kontinye Santye Istwa'],
    sw: ['Kituo Changu cha Kujifunza', 'Endelea ulipoishia katika Kusoma kwa Mwongozo, Hisabati kwa Mwongozo, na Njia ya Hadithi.', 'Anza njia ya kujifunza nje ya mtandao hapa chini, au dondosha faili za CSV/JSON.', 'Wiki hii kwenye kifaa hiki', 'Lengo la wiki limefikiwa!', 'dakika kufikia lengo la wiki', 'Tayari', 'Hatua', 'Siku', 'Njia ya Kusoma kwa Mwongozo', 'Sauti, kusoma maneno, msamiati, ufahamu, na vitabu vidogo (Hatua 1\u201316).', 'Anza Kusoma', 'Endelea Hatua', 'Soma Kitabu Kidogo', 'Njia ya Hisabati kwa Mwongozo', 'Vifaa vya kuona, mazoezi ya haraka, na marudio (Hatua 1\u201320).', 'Anza Hisabati', 'Nyumba ya Maneno na Njia ya Hadithi', 'Safari ya vituo 3 vya kusoma, msamiati, na hisabati na vitabu vyenye picha.', 'Fungua Njia ya Hadithi', 'Endelea Njia ya Hadithi'],
    fa: ['\u0635\u0641\u062d\u0647 \u0634\u0631\u0648\u0639 \u06cc\u0627\u062f\u06af\u06cc\u0631\u06cc \u0645\u0646', '\u0627\u0632 \u0647\u0645\u0627\u0646\u200c\u062c\u0627 \u06a9\u0647 \u0645\u062a\u0648\u0642\u0641 \u0634\u062f\u06cc\u062f \u062f\u0631 \u062e\u0648\u0627\u0646\u062f\u0646\u060c \u0631\u06cc\u0627\u0636\u06cc \u0648 \u0645\u0633\u06cc\u0631 \u062f\u0627\u0633\u062a\u0627\u0646 \u0627\u062f\u0627\u0645\u0647 \u062f\u0647\u06cc\u062f.', '\u06cc\u06a9 \u0645\u0633\u06cc\u0631 \u0622\u0641\u0644\u0627\u06cc\u0646 \u0631\u0627 \u062f\u0631 \u067e\u0627\u06cc\u06cc\u0646 \u0634\u0631\u0648\u0639 \u06a9\u0646\u06cc\u062f \u06cc\u0627 \u0641\u0627\u06cc\u0644\u200c\u0647\u0627\u06cc \u0646\u062a\u06cc\u062c\u0647 CSV/JSON \u0631\u0627 \u0628\u06cc\u0646\u062f\u0627\u0632\u06cc\u062f.', '\u0627\u06cc\u0646 \u0647\u0641\u062a\u0647 \u062f\u0631 \u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647', '\u0647\u062f\u0641 \u0647\u0641\u062a\u06af\u06cc \u062d\u0627\u0635\u0644 \u0634\u062f!', '\u062f\u0642\u06cc\u0642\u0647 \u062a\u0627 \u0647\u062f\u0641 \u0647\u0641\u062a\u06af\u06cc', '\u0622\u0645\u0627\u062f\u0647', '\u06af\u0627\u0645', '\u0631\u0648\u0632', '\u0645\u0633\u06cc\u0631 \u062e\u0648\u0627\u0646\u062f\u0646 \u0647\u062f\u0627\u06cc\u062a\u200c\u0634\u062f\u0647', '\u0622\u0648\u0627\u0634\u0646\u0627\u0633\u06cc\u060c \u0648\u0627\u0698\u06af\u0627\u0646\u060c \u062f\u0631\u06a9 \u0645\u0637\u0644\u0628 \u0648 \u06a9\u062a\u0627\u0628\u0686\u0647\u200c\u0647\u0627 (\u06af\u0627\u0645\u200c\u0647\u0627\u06cc 1\u201316).', '\u0634\u0631\u0648\u0639 \u062e\u0648\u0627\u0646\u062f\u0646', '\u0627\u062f\u0627\u0645\u0647 \u06af\u0627\u0645', '\u062e\u0648\u0627\u0646\u062f\u0646 \u06a9\u062a\u0627\u0628\u0686\u0647', '\u0645\u0633\u06cc\u0631 \u0631\u06cc\u0627\u0636\u06cc \u0647\u062f\u0627\u06cc\u062a\u200c\u0634\u062f\u0647', '\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u062f\u06cc\u062f\u0627\u0631\u06cc\u060c \u062a\u0645\u0631\u06cc\u0646 \u0633\u0631\u06cc\u0639 \u0648 \u0645\u0631\u0648\u0631 \u0645\u0627\u0631\u067e\u06cc\u0686\u06cc (\u06af\u0627\u0645\u200c\u0647\u0627\u06cc 1\u201320).', '\u0634\u0631\u0648\u0639 \u0631\u06cc\u0627\u0636\u06cc', '\u06a9\u0644\u0628\u0647 \u0648\u0627\u0698\u0647\u200c\u0647\u0627 \u0648 \u0645\u0633\u06cc\u0631 \u062f\u0627\u0633\u062a\u0627\u0646', '\u0645\u0627\u062c\u0631\u0627\u062c\u0648\u06cc\u06cc \u06f3 \u0627\u06cc\u0633\u062a\u06af\u0627\u0647\u06cc \u062e\u0648\u0627\u0646\u062f\u0646\u060c \u0648\u0627\u0698\u06af\u0627\u0646 \u0648 \u0631\u06cc\u0627\u0636\u06cc \u0628\u0627 \u06a9\u062a\u0627\u0628\u200c\u0647\u0627\u06cc \u0645\u0635\u0648\u0631.', '\u0628\u0627\u0632 \u06a9\u0631\u062f\u0646 \u0645\u0633\u06cc\u0631 \u062f\u0627\u0633\u062a\u0627\u0646', '\u0627\u062f\u0627\u0645\u0647 \u0645\u0633\u06cc\u0631 \u062f\u0627\u0633\u062a\u0627\u0646'],
    ln: ['Esika na ngai ya koyekola', 'Koba esika otikaki na Bot\u00e1ngi, Mit\u00e1ngo, mpe Nzela ya Masolo na apareyi oyo.', 'Banda nzela ya koyekola awa na nse, to tya bafisy\u00e9 CSV/JSON na nse.', 'P\u0254s\u0254 oyo na apareyi oyo', 'Mokano ya p\u0254s\u0254 ekokisami!', 'miniti mpo na kokokisa mokano', 'Ebongisami', 'Etambe', 'Mokolo', 'Nzela ya Bot\u00e1ngi', 'Mingongo, maloba, bososoli mpe babuku mike (Bitambe 1\u201316).', 'Banda Bot\u00e1ngi', 'Koba Etambe', 'T\u00e1nga Mwana-Buku', 'Nzela ya Mit\u00e1ngo', 'Biloko ya komona, komekama mpe bozongeli (Bitambe 1\u201320).', 'Banda Mit\u00e1ngo', 'Ndako ya Maloba mpe Nzela ya Masolo', 'Mobembo ya bisika 3 ya bot\u00e1ngi, maloba mpe mit\u00e1ngo na babuku ya bililingi.', 'Fungola Nzela ya Masolo', 'Koba Nzela ya Masolo'],
    rw: ['Aho ntangirira kwiga', 'Komeza aho wari ugeze mu Gusoma, Imibare, n\u2019Inzira y\u2019Inkuru kuri iki gikoresho.', 'Tangira inzira yo kwiga utari kuri murandasi hasi, cyangwa ushyiremo dosiye za CSV/JSON.', 'Iki cyumweru kuri iki gikoresho', 'Intego y\u2019icyumweru yagezweho!', 'min kugera ku ntego y\u2019icyumweru', 'Byiteguye', 'Intambwe', 'Umunsi', 'Inzira yo Gusoma', 'Amajwi, gusoma amagambo, inyunguramagambo, n\u2019udutabo (Intambwe 1\u201316).', 'Tangira Gusoma', 'Komeza Intambwe', 'Soma Agatabo', 'Inzira y\u2019Imibare', 'Ibikoresho bigaragara, imyitozo yihuse, n\u2019isubiramo (Intambwe 1\u201320).', 'Tangira Imibare', 'Inzu y\u2019Amagambo n\u2019Inzira y\u2019Inkuru', 'Urugendo rw\u2019aho bahagarara 3 rwo gusoma, amagambo, n\u2019imibare hamwe n\u2019ibitabo by\u2019amashusho.', 'Fungura Inzira y\u2019Inkuru', 'Komeza Inzira y\u2019Inkuru'],
    rn: ['Aho ntangurira kwiga', 'Bandanya aho wari ugeze mu Gusoma, Ibiharuro, n\u2019Inzira y\u2019Inkuru kuri iki gikoresho.', 'Tangura inzira yo kwiga ata internet hasi, canke ushiremwo dosiye za CSV/JSON.', 'Iyi ndwi kuri iki gikoresho', 'Intumbero y\u2019indwi yashitsweko!', 'min kugira ushike ku ntumbero', 'Vyiteguye', 'Intambwe', 'Umunsi', 'Inzira yo Gusoma', 'Amajwi, gusoma amajambo, gutahura, n\u2019udutabo (Intambwe 1\u201316).', 'Tangura Gusoma', 'Bandanya Intambwe', 'Soma Agatabo', 'Inzira y\u2019Ibiharuro', 'Ibikoresho biboneka, imyimenyerezo yihuta, n\u2019isubiramwo (Intambwe 1\u201320).', 'Tangura Ibiharuro', 'Inzu y\u2019Amajambo n\u2019Inzira y\u2019Inkuru', 'Urugendo rw\u2019ibibanza 3 rwo gusoma, amajambo, n\u2019ibiharuro hamwe n\u2019ibitabo vy\u2019amashusho.', 'Ugurura Inzira y\u2019Inkuru', 'Bandanya Inzira y\u2019Inkuru'],
    ps: ['\u0632\u0645\u0627 \u062f \u0632\u062f\u0647 \u06a9\u0693\u06d0 \u067e\u064a\u0644 \u067e\u0627\u06bc\u0647', '\u0644\u0647 \u0647\u0645\u062f\u06d0 \u0681\u0627\u064a \u0685\u062e\u0647 \u067e\u0647 \u0644\u0648\u0633\u062a\u0644\u0648\u060c \u0631\u064a\u0627\u0636\u064a \u0627\u0648 \u062f \u06a9\u064a\u0633\u0648 \u0644\u0627\u0631 \u06a9\u06d0 \u062f\u0648\u0627\u0645 \u0648\u0631\u06a9\u0693\u0626.', '\u0644\u0627\u0646\u062f\u06d0 \u0622\u0641\u0644\u0627\u064a\u0646 \u0644\u0627\u0631 \u067e\u064a\u0644 \u06a9\u0693\u0626\u060c \u064a\u0627 \u062f CSV/JSON \u067e\u0627\u064a\u0644\u0648 \u0641\u0627\u064a\u0644\u0648\u0646\u0647 \u0648\u0627\u0686\u0648\u0626.', '\u062f\u0627 \u0627\u0648\u0646\u06cd \u067e\u0647 \u062f\u06d0 \u0648\u0633\u064a\u0644\u0647 \u06a9\u06d0', '\u062f \u0627\u0648\u0646\u06cd \u0645\u0648\u062e\u0647 \u062a\u0631\u0644\u0627\u0633\u0647 \u0634\u0648\u0647!', '\u062f\u0642\u064a\u0642\u06d0 \u062f \u0627\u0648\u0646\u06cd \u0645\u0648\u062e\u06d0 \u062a\u0647', '\u0686\u0645\u062a\u0648', '\u067e\u0693\u0627\u0648', '\u0648\u0631\u0681', '\u062f \u0644\u0627\u0631\u069a\u0648\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u0644\u0627\u0631', '\u063a\u0698\u0648\u0646\u0647\u060c \u0644\u063a\u062a\u0648\u0646\u0647\u060c \u067e\u0648\u0647\u06d0\u062f\u0646\u0647 \u0627\u0648 \u0648\u0693\u0648\u06a9\u064a \u06a9\u062a\u0627\u0628\u0648\u0646\u0647 (\u067e\u0693\u0627\u0648\u0648\u0646\u0647 1\u201316).', '\u0644\u0648\u0633\u062a\u0644 \u067e\u064a\u0644 \u06a9\u0693\u0626', '\u067e\u0693\u0627\u0648 \u062a\u0647 \u062f\u0648\u0627\u0645 \u0648\u0631\u06a9\u0693\u0626', '\u0648\u0693\u0648\u06a9\u06cc \u06a9\u062a\u0627\u0628 \u0648\u0644\u0648\u0644\u0626', '\u062f \u0644\u0627\u0631\u069a\u0648\u062f \u0631\u064a\u0627\u0636\u064a \u0644\u0627\u0631', '\u0628\u0635\u0631\u064a \u0645\u0627\u0689\u0644\u0648\u0646\u0647\u060c \u0686\u067c\u06a9 \u062a\u0645\u0631\u064a\u0646 \u0627\u0648 \u062a\u06a9\u0631\u0627\u0631\u064a \u0628\u064a\u0627\u06a9\u062a\u0646\u0647 (\u067e\u0693\u0627\u0648\u0648\u0646\u0647 1\u201320).', '\u0631\u064a\u0627\u0636\u064a \u067e\u064a\u0644 \u06a9\u0693\u0626', '\u062f \u06a9\u0644\u0645\u0648 \u06a9\u0648\u067c\u0647 \u0627\u0648 \u062f \u06a9\u064a\u0633\u0648 \u0644\u0627\u0631', '\u062f \u0644\u0648\u0633\u062a\u0644\u0648\u060c \u0644\u063a\u062a\u0648\u0646\u0648 \u0627\u0648 \u0631\u064a\u0627\u0636\u064a \u06f3-\u062a\u0645\u0681\u0627\u064a \u0633\u0641\u0631 \u0644\u0647 \u0627\u0646\u0681\u0648\u0631\u064a\u0632 \u06a9\u064a\u0633\u0648 \u0633\u0631\u0647.', '\u062f \u06a9\u064a\u0633\u0648 \u0644\u0627\u0631 \u067e\u0631\u0627\u0646\u064a\u0632\u0626', '\u062f \u06a9\u064a\u0633\u0648 \u0644\u0627\u0631 \u062a\u0647 \u062f\u0648\u0627\u0645 \u0648\u0631\u06a9\u0693\u0626'],
    uk: ['\u041c\u043e\u044f \u043f\u0430\u043d\u0435\u043b\u044c \u043d\u0430\u0432\u0447\u0430\u043d\u043d\u044f', '\u041f\u0440\u043e\u0434\u043e\u0432\u0436\u0443\u0439\u0442\u0435 \u0437 \u0442\u043e\u0433\u043e \u043c\u0456\u0441\u0446\u044f, \u0434\u0435 \u0437\u0443\u043f\u0438\u043d\u0438\u043b\u0438\u0441\u044f, \u0443 \u0447\u0438\u0442\u0430\u043d\u043d\u0456, \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u0446\u0456 \u0442\u0430 \u0421\u0442\u0435\u0436\u0446\u0456 \u0456\u0441\u0442\u043e\u0440\u0456\u0439.', '\u041f\u043e\u0447\u043d\u0456\u0442\u044c \u043e\u0444\u043b\u0430\u0439\u043d-\u043c\u0430\u0440\u0448\u0440\u0443\u0442 \u043d\u0438\u0436\u0447\u0435 \u0430\u0431\u043e \u043f\u0435\u0440\u0435\u0442\u044f\u0433\u043d\u0456\u0442\u044c \u0444\u0430\u0439\u043b\u0438 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u0456\u0432 CSV/JSON.', '\u0426\u044c\u043e\u0433\u043e \u0442\u0438\u0436\u043d\u044f \u043d\u0430 \u0446\u044c\u043e\u043c\u0443 \u043f\u0440\u0438\u0441\u0442\u0440\u043e\u0457', '\u0422\u0438\u0436\u043d\u0435\u0432\u0443 \u0446\u0456\u043b\u044c \u0434\u043e\u0441\u044f\u0433\u043d\u0443\u0442\u043e!', '\u0445\u0432 \u0434\u043e \u0442\u0438\u0436\u043d\u0435\u0432\u043e\u0457 \u0446\u0456\u043b\u0456', '\u0413\u043e\u0442\u043e\u0432\u043e', '\u041a\u0440\u043e\u043a', '\u0414\u0435\u043d\u044c', '\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u0447\u0438\u0442\u0430\u043d\u043d\u044f', '\u0424\u043e\u043d\u0435\u0442\u0438\u043a\u0430, \u0441\u043b\u043e\u0432\u043d\u0438\u043a, \u0440\u043e\u0437\u0443\u043c\u0456\u043d\u043d\u044f \u0442\u0430 \u043c\u0456\u043d\u0456-\u043a\u043d\u0438\u0436\u043a\u0438 (\u041a\u0440\u043e\u043a\u0438 1\u201316).', '\u041f\u043e\u0447\u0430\u0442\u0438 \u0447\u0438\u0442\u0430\u043d\u043d\u044f', '\u041f\u0440\u043e\u0434\u043e\u0432\u0436\u0438\u0442\u0438 \u043a\u0440\u043e\u043a', '\u0427\u0438\u0442\u0430\u0442\u0438 \u043c\u0456\u043d\u0456-\u043a\u043d\u0438\u0436\u043a\u0443', '\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438', '\u0412\u0456\u0437\u0443\u0430\u043b\u044c\u043d\u0456 \u043c\u043e\u0434\u0435\u043b\u0456, \u0440\u043e\u0437\u043c\u0438\u043d\u043a\u0430 \u0442\u0430 \u043f\u043e\u0432\u0442\u043e\u0440\u0435\u043d\u043d\u044f (\u041a\u0440\u043e\u043a\u0438 1\u201320).', '\u041f\u043e\u0447\u0430\u0442\u0438 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0443', '\u0425\u0430\u0442\u0438\u043d\u043a\u0430 \u0441\u043b\u0456\u0432 \u0456 \u0421\u0442\u0435\u0436\u043a\u0430 \u0456\u0441\u0442\u043e\u0440\u0456\u0439', '\u041f\u0440\u0438\u0433\u043e\u0434\u0438 \u0437 3 \u0437\u0443\u043f\u0438\u043d\u043a\u0430\u043c\u0438 \u0437 \u0447\u0438\u0442\u0430\u043d\u043d\u044f, \u0441\u043b\u0456\u0432 \u0456 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438 \u0442\u0430 \u0456\u043b\u044e\u0441\u0442\u0440\u043e\u0432\u0430\u043d\u0456 \u043a\u0430\u0437\u043a\u0438.', '\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u0421\u0442\u0435\u0436\u043a\u0443 \u0456\u0441\u0442\u043e\u0440\u0456\u0439', '\u041f\u0440\u043e\u0434\u043e\u0432\u0436\u0438\u0442\u0438 \u0421\u0442\u0435\u0436\u043a\u0443 \u0456\u0441\u0442\u043e\u0440\u0456\u0439'],
    ru: ['\u041c\u043e\u044f \u043f\u0430\u043d\u0435\u043b\u044c \u043e\u0431\u0443\u0447\u0435\u043d\u0438\u044f', '\u041f\u0440\u043e\u0434\u043e\u043b\u0436\u0430\u0439\u0442\u0435 \u0441 \u0442\u043e\u0433\u043e \u043c\u0435\u0441\u0442\u0430, \u0433\u0434\u0435 \u043e\u0441\u0442\u0430\u043d\u043e\u0432\u0438\u043b\u0438\u0441\u044c, \u0432 \u0447\u0442\u0435\u043d\u0438\u0438, \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0435 \u0438 \u0422\u0440\u043e\u043f\u0435 \u0438\u0441\u0442\u043e\u0440\u0438\u0439.', '\u041d\u0430\u0447\u043d\u0438\u0442\u0435 \u043e\u0444\u043b\u0430\u0439\u043d-\u043c\u0430\u0440\u0448\u0440\u0443\u0442 \u043d\u0438\u0436\u0435 \u0438\u043b\u0438 \u043f\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0444\u0430\u0439\u043b\u044b \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u043e\u0432 CSV/JSON.', '\u041d\u0430 \u044d\u0442\u043e\u0439 \u043d\u0435\u0434\u0435\u043b\u0435 \u043d\u0430 \u044d\u0442\u043e\u043c \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435', '\u041d\u0435\u0434\u0435\u043b\u044c\u043d\u0430\u044f \u0446\u0435\u043b\u044c \u0434\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442\u0430!', '\u043c\u0438\u043d \u0434\u043e \u043d\u0435\u0434\u0435\u043b\u044c\u043d\u043e\u0439 \u0446\u0435\u043b\u0438', '\u0413\u043e\u0442\u043e\u0432\u043e', '\u0428\u0430\u0433', '\u0414\u0435\u043d\u044c', '\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u0447\u0442\u0435\u043d\u0438\u044f', '\u0424\u043e\u043d\u0435\u0442\u0438\u043a\u0430, \u0441\u043b\u043e\u0432\u0430\u0440\u044c, \u043f\u043e\u043d\u0438\u043c\u0430\u043d\u0438\u0435 \u0438 \u043c\u0438\u043d\u0438-\u043a\u043d\u0438\u0436\u043a\u0438 (\u0428\u0430\u0433\u0438 1\u201316).', '\u041d\u0430\u0447\u0430\u0442\u044c \u0447\u0442\u0435\u043d\u0438\u0435', '\u041f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c \u0448\u0430\u0433', '\u0427\u0438\u0442\u0430\u0442\u044c \u043c\u0438\u043d\u0438-\u043a\u043d\u0438\u0436\u043a\u0443', '\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438', '\u041d\u0430\u0433\u043b\u044f\u0434\u043d\u044b\u0435 \u043c\u043e\u0434\u0435\u043b\u0438, \u0440\u0430\u0437\u043c\u0438\u043d\u043a\u0430 \u0438 \u043f\u043e\u0432\u0442\u043e\u0440\u0435\u043d\u0438\u0435 (\u0428\u0430\u0433\u0438 1\u201320).', '\u041d\u0430\u0447\u0430\u0442\u044c \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0443', '\u0414\u043e\u043c\u0438\u043a \u0441\u043b\u043e\u0432 \u0438 \u0422\u0440\u043e\u043f\u0430 \u0438\u0441\u0442\u043e\u0440\u0438\u0439', '\u041f\u0440\u0438\u043a\u043b\u044e\u0447\u0435\u043d\u0438\u044f \u0438\u0437 3 \u043e\u0441\u0442\u0430\u043d\u043e\u0432\u043e\u043a \u043f\u043e \u0447\u0442\u0435\u043d\u0438\u044e, \u0441\u043b\u043e\u0432\u0430\u043c \u0438 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0435 \u0441 \u0441\u043a\u0430\u0437\u043a\u0430\u043c\u0438.', '\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u0422\u0440\u043e\u043f\u0443 \u0438\u0441\u0442\u043e\u0440\u0438\u0439', '\u041f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c \u0422\u0440\u043e\u043f\u0443 \u0438\u0441\u0442\u043e\u0440\u0438\u0439'],
    hi: ['\u092e\u0947\u0930\u093e \u0932\u0930\u094d\u0928\u093f\u0902\u0917 \u0932\u0949\u0928\u094d\u091a\u092a\u0948\u0921', '\u0907\u0938 \u0921\u093f\u0935\u093e\u0907\u0938 \u092a\u0930 \u092a\u0920\u0928, \u0917\u0923\u093f\u0924 \u0914\u0930 \u0938\u094d\u091f\u094b\u0930\u0940 \u091f\u094d\u0930\u0947\u0932 \u0935\u0939\u0940\u0902 \u0938\u0947 \u091c\u093e\u0930\u0940 \u0930\u0916\u0947\u0902 \u091c\u0939\u093e\u0901 \u0906\u092a\u0928\u0947 \u091b\u094b\u0921\u093c\u093e \u0925\u093e\u0964', '\u0928\u0940\u091a\u0947 \u0911\u092b\u093c\u0932\u093e\u0907\u0928 \u092a\u093e\u0925\u0935\u0947 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902, \u092f\u093e CSV/JSON \u092a\u0930\u093f\u0923\u093e\u092e \u092b\u093c\u093e\u0907\u0932\u0947\u0902 \u0921\u094d\u0930\u0949\u092a \u0915\u0930\u0947\u0902\u0964', '\u0907\u0938 \u0938\u092a\u094d\u0924\u093e\u0939 \u0907\u0938 \u0921\u093f\u0935\u093e\u0907\u0938 \u092a\u0930', '\u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0932\u0915\u094d\u0937\u094d\u092f \u092a\u0942\u0930\u093e \u0939\u0941\u0906!', '\u092e\u093f\u0928\u091f \u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0932\u0915\u094d\u0937\u094d\u092f \u0915\u0947 \u0932\u093f\u090f', '\u0924\u0948\u092f\u093e\u0930', '\u091a\u0930\u0923', '\u0926\u093f\u0928', '\u0917\u093e\u0907\u0921\u0947\u0921 \u0930\u0940\u0921\u093f\u0902\u0917 \u092a\u093e\u0925\u0935\u0947', '\u0927\u094d\u0935\u0928\u093f, \u0936\u092c\u094d\u0926\u093e\u0935\u0932\u0940, \u0938\u092e\u091d \u0914\u0930 \u092e\u093f\u0928\u0940-\u092c\u0941\u0915 (\u091a\u0930\u0923 1\u201316)\u0964', '\u0930\u0940\u0921\u093f\u0902\u0917 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902', '\u091a\u0930\u0923 \u091c\u093e\u0930\u0940 \u0930\u0916\u0947\u0902', '\u092e\u093f\u0928\u0940-\u092c\u0941\u0915 \u092a\u0922\u093c\u0947\u0902', '\u0917\u093e\u0907\u0921\u0947\u0921 \u0917\u0923\u093f\u0924 \u092a\u093e\u0925\u0935\u0947', '\u0926\u0943\u0936\u094d\u092f \u092e\u0949\u0921\u0932, \u0924\u094d\u0935\u0930\u093f\u0924 \u0905\u092d\u094d\u092f\u093e\u0938 \u0914\u0930 \u092a\u0941\u0928\u0930\u093e\u0935\u0943\u0924\u094d\u0924\u093f (\u091a\u0930\u0923 1\u201320)\u0964', '\u0917\u0923\u093f\u0924 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902', '\u0936\u092c\u094d\u0926 \u0915\u0941\u091f\u0940\u0930 \u0914\u0930 \u0938\u094d\u091f\u094b\u0930\u0940 \u091f\u094d\u0930\u0947\u0932', '\u091a\u093f\u0924\u094d\u0930 \u0915\u0939\u093e\u0928\u093f\u092f\u094b\u0902 \u0915\u0947 \u0938\u093e\u0925 3-\u092a\u0921\u093c\u093e\u0935 \u092a\u0920\u0928, \u0936\u092c\u094d\u0926\u093e\u0935\u0932\u0940 \u0914\u0930 \u0917\u0923\u093f\u0924 \u092f\u093e\u0924\u094d\u0930\u093e\u0964', '\u0938\u094d\u091f\u094b\u0930\u0940 \u091f\u094d\u0930\u0947\u0932 \u0916\u094b\u0932\u0947\u0902', '\u0938\u094d\u091f\u094b\u0930\u0940 \u091f\u094d\u0930\u0947\u0932 \u091c\u093e\u0930\u0940 \u0930\u0916\u0947\u0902'],
    bn: ['\u0986\u09ae\u09be\u09b0 \u09b6\u09c7\u0996\u09be\u09b0 \u09b2\u099e\u09cd\u099a\u09aa\u09cd\u09af\u09be\u09a1', '\u098f\u0987 \u09a1\u09bf\u09ad\u09be\u0987\u09b8\u09c7 \u09aa\u09dc\u09be, \u0997\u09a3\u09bf\u09a4 \u098f\u09ac\u0982 \u09b8\u09cd\u099f\u09cb\u09b0\u09bf \u099f\u09cd\u09b0\u09c7\u0987\u09b2 \u09af\u09c7\u0996\u09be\u09a8\u09c7 \u09b6\u09c7\u09b7 \u0995\u09b0\u09c7\u099b\u09c7\u09a8 \u09b8\u09c7\u0996\u09be\u09a8 \u09a5\u09c7\u0995\u09c7\u0987 \u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8\u0964', '\u09a8\u09bf\u099a\u09c7 \u0985\u09ab\u09b2\u09be\u0987\u09a8 \u09aa\u09be\u09a5\u0993\u09df\u09c7 \u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8, \u0985\u09a5\u09ac\u09be CSV/JSON \u09ab\u09b2\u09be\u09ab\u09b2 \u09ab\u09be\u0987\u09b2 \u09a1\u09cd\u09b0\u09aa \u0995\u09b0\u09c1\u09a8\u0964', '\u098f\u0987 \u09b8\u09aa\u09cd\u09a4\u09be\u09b9\u09c7 \u098f\u0987 \u09a1\u09bf\u09ad\u09be\u0987\u09b8\u09c7', '\u09b8\u09be\u09aa\u09cd\u09a4\u09be\u09b9\u09bf\u0995 \u09b2\u0995\u09cd\u09b7\u09cd\u09af \u09aa\u09c2\u09b0\u09cd\u09a3!', '\u09ae\u09bf\u09a8\u09bf\u099f \u09ac\u09be\u0995\u09bf \u09b8\u09be\u09aa\u09cd\u09a4\u09be\u09b9\u09bf\u0995 \u09b2\u0995\u09cd\u09b7\u09cd\u09af\u09c7', '\u09aa\u09cd\u09b0\u09b8\u09cd\u09a4\u09c1\u09a4', '\u09a7\u09be\u09aa', '\u09a6\u09bf\u09a8', '\u0997\u09be\u0987\u09a1\u09c7\u09a1 \u09b0\u09bf\u09a1\u09bf\u0982 \u09aa\u09be\u09a5\u0993\u09df\u09c7', '\u09a7\u09cd\u09ac\u09a8\u09bf, \u09b6\u09ac\u09cd\u09a6\u09ad\u09be\u09a3\u09cd\u09a1\u09be\u09b0, \u09ac\u09cb\u09a7\u0997\u09ae\u09cd\u09af\u09a4\u09be \u098f\u09ac\u0982 \u09ae\u09bf\u09a8\u09bf-\u09ac\u0987 (\u09a7\u09be\u09aa 1\u201316)\u0964', '\u09aa\u09dc\u09be \u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8', '\u09a7\u09be\u09aa \u099a\u09be\u09b2\u09bf\u09df\u09c7 \u09af\u09be\u09a8', '\u09ae\u09bf\u09a8\u09bf-\u09ac\u0987 \u09aa\u09dc\u09c1\u09a8', '\u0997\u09be\u0987\u09a1\u09c7\u09a1 \u0997\u09a3\u09bf\u09a4 \u09aa\u09be\u09a5\u0993\u09df\u09c7', '\u09a6\u09c3\u09b6\u09cd\u09af\u09ae\u09be\u09a8 \u09ae\u09a1\u09c7\u09b2, \u09a6\u09cd\u09b0\u09c1\u09a4 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u098f\u09ac\u0982 \u09aa\u09c1\u09a8\u09b0\u09be\u09ac\u09c3\u09a4\u09cd\u09a4\u09bf (\u09a7\u09be\u09aa 1\u201320)\u0964', '\u0997\u09a3\u09bf\u09a4 \u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8', '\u09b6\u09ac\u09cd\u09a6\u0995\u09c1\u099f\u09bf\u09b0 \u0993 \u09b8\u09cd\u099f\u09cb\u09b0\u09bf \u099f\u09cd\u09b0\u09c7\u0987\u09b2', '\u099b\u09ac\u09bf\u09b8\u09b9 \u0997\u09b2\u09cd\u09aa\u09c7\u09b0 \u09ac\u0987\u09df\u09c7\u09b0 \u09b8\u09be\u09a5\u09c7 \u09e9-\u09a7\u09be\u09aa\u09c7\u09b0 \u09aa\u09dc\u09be, \u09b6\u09ac\u09cd\u09a6 \u0993 \u0997\u09a3\u09bf\u09a4 \u0985\u09ad\u09bf\u09af\u09be\u09a8\u0964', '\u09b8\u09cd\u099f\u09cb\u09b0\u09bf \u099f\u09cd\u09b0\u09c7\u0987\u09b2 \u0996\u09c1\u09b2\u09c1\u09a8', '\u09b8\u09cd\u099f\u09cb\u09b0\u09bf \u099f\u09cd\u09b0\u09c7\u0987\u09b2 \u099a\u09be\u09b2\u09bf\u09df\u09c7 \u09af\u09be\u09a8'],
    ur: ['\u0645\u06cc\u0631\u0627 \u0644\u0631\u0646\u0646\u06af \u0644\u0627\u0646\u0686 \u067e\u06cc\u0688', '\u0627\u0633 \u0688\u06cc\u0648\u0627\u0626\u0633 \u067e\u0631 \u067e\u0691\u06be\u0646\u06d2\u060c \u0631\u06cc\u0627\u0636\u06cc \u0627\u0648\u0631 \u0633\u0679\u0648\u0631\u06cc \u0679\u0631\u06cc\u0644 \u0648\u06c1\u06cc\u06ba \u0633\u06d2 \u062c\u0627\u0631\u06cc \u0631\u06a9\u06be\u06cc\u06ba \u062c\u06c1\u0627\u06ba \u0622\u067e \u0646\u06d2 \u0686\u06be\u0648\u0691\u0627 \u062a\u06be\u0627\u06d4', '\u0646\u06cc\u0686\u06d2 \u0622\u0641 \u0644\u0627\u0626\u0646 \u067e\u0627\u062a\u06be \u0648\u06d2 \u0634\u0631\u0648\u0639 \u06a9\u0631\u06cc\u06ba\u060c \u06cc\u0627 CSV/JSON \u0646\u062a\u0627\u0626\u062c \u0641\u0627\u0626\u0644\u06cc\u06ba \u0688\u0627\u0644\u06cc\u06ba\u06d4', '\u0627\u0633 \u06c1\u0641\u062a\u06d2 \u0627\u0633 \u0688\u06cc\u0648\u0627\u0626\u0633 \u067e\u0631', '\u06c1\u0641\u062a\u06c1 \u0648\u0627\u0631 \u06c1\u062f\u0641 \u0645\u06a9\u0645\u0644!', '\u0645\u0646\u0679 \u06c1\u0641\u062a\u06c1 \u0648\u0627\u0631 \u06c1\u062f\u0641 \u06a9\u06d2 \u0644\u06cc\u06d2', '\u062a\u06cc\u0627\u0631', '\u0645\u0631\u062d\u0644\u06c1', '\u062f\u0646', '\u06af\u0627\u0626\u06cc\u0688\u0688 \u0631\u06cc\u0688\u0646\u06af \u067e\u0627\u062a\u06be \u0648\u06d2', '\u0635\u0648\u062a\u06cc\u0627\u062a\u060c \u0627\u0644\u0641\u0627\u0638\u060c \u062a\u0641\u06c1\u06cc\u0645 \u0627\u0648\u0631 \u0645\u0646\u06cc \u06a9\u062a\u0627\u0628\u06cc\u06ba (\u0645\u0631\u0627\u062d\u0644 1\u201316)\u06d4', '\u067e\u0691\u06be\u0646\u0627 \u0634\u0631\u0648\u0639 \u06a9\u0631\u06cc\u06ba', '\u0645\u0631\u062d\u0644\u06c1 \u062c\u0627\u0631\u06cc \u0631\u06a9\u06be\u06cc\u06ba', '\u0645\u0646\u06cc \u06a9\u062a\u0627\u0628 \u067e\u0691\u06be\u06cc\u06ba', '\u06af\u0627\u0626\u06cc\u0688\u0688 \u0631\u06cc\u0627\u0636\u06cc \u067e\u0627\u062a\u06be \u0648\u06d2', '\u0628\u0635\u0631\u06cc \u0645\u0627\u0688\u0644\u060c \u062a\u06cc\u0632 \u0645\u0634\u0642 \u0627\u0648\u0631 \u062f\u06c1\u0631\u0627\u0626\u06cc (\u0645\u0631\u0627\u062d\u0644 1\u201320)\u06d4', '\u0631\u06cc\u0627\u0636\u06cc \u0634\u0631\u0648\u0639 \u06a9\u0631\u06cc\u06ba', '\u0627\u0644\u0641\u0627\u0638 \u06a9\u0627 \u06a9\u0627\u0679\u062c \u0627\u0648\u0631 \u0633\u0679\u0648\u0631\u06cc \u0679\u0631\u06cc\u0644', '\u062a\u0635\u0648\u06cc\u0631\u06cc \u06a9\u06c1\u0627\u0646\u06cc\u0648\u06ba \u06a9\u06d2 \u0633\u0627\u062a\u06be 3 \u0645\u0631\u0627\u062d\u0644 \u06a9\u0627 \u067e\u0691\u06be\u0646\u06d2\u060c \u0627\u0644\u0641\u0627\u0638 \u0627\u0648\u0631 \u0631\u06cc\u0627\u0636\u06cc \u06a9\u0627 \u0633\u0641\u0631\u06d4', '\u0633\u0679\u0648\u0631\u06cc \u0679\u0631\u06cc\u0644 \u06a9\u06be\u0648\u0644\u06cc\u06ba', '\u0633\u0679\u0648\u0631\u06cc \u0679\u0631\u06cc\u0644 \u062c\u0627\u0631\u06cc \u0631\u06a9\u06be\u06cc\u06ba'],
    ne: ['\u092e\u0947\u0930\u094b \u0938\u093f\u0915\u093e\u0907 \u0932\u0928\u094d\u091a\u092a\u094d\u092f\u093e\u0921', '\u092f\u0938 \u0909\u092a\u0915\u0930\u0923\u092e\u093e \u092a\u0920\u0928, \u0917\u0923\u093f\u0924 \u0930 \u0915\u0925\u093e \u092f\u093e\u0924\u094d\u0930\u093e \u0924\u092a\u093e\u0908\u0902\u0932\u0947 \u091b\u094b\u0921\u0947\u0915\u0948 \u0920\u093e\u0909\u0901\u092c\u093e\u091f \u0928\u093f\u0930\u0928\u094d\u0924\u0930 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d\u0964', '\u0924\u0932 \u0905\u092b\u0932\u093e\u0907\u0928 \u092e\u093e\u0930\u094d\u0917 \u0938\u0941\u0930\u0941 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d, \u0935\u093e CSV/JSON \u0928\u0924\u093f\u091c\u093e \u092b\u093e\u0907\u0932\u0939\u0930\u0942 \u0930\u093e\u0916\u094d\u0928\u0941\u0939\u094b\u0938\u094d\u0964', '\u092f\u0938 \u0939\u092a\u094d\u0924\u093e \u092f\u0938 \u0909\u092a\u0915\u0930\u0923\u092e\u093e', '\u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0932\u0915\u094d\u0937\u094d\u092f \u092a\u0942\u0930\u093e \u092d\u092f\u094b!', '\u092e\u093f\u0928\u0947\u091f \u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0932\u0915\u094d\u0937\u094d\u092f\u0915\u093e \u0932\u093e\u0917\u093f', '\u0924\u092f\u093e\u0930', '\u091a\u0930\u0923', '\u0926\u093f\u0928', '\u0928\u093f\u0930\u094d\u0926\u0947\u0936\u093f\u0924 \u092a\u0920\u0928 \u092e\u093e\u0930\u094d\u0917', '\u0927\u094d\u0935\u0928\u093f, \u0936\u092c\u094d\u0926\u092d\u0923\u094d\u0921\u093e\u0930, \u092c\u094b\u0927 \u0930 \u0938\u093e\u0928\u093e \u0915\u093f\u0924\u093e\u092c\u0939\u0930\u0942 (\u091a\u0930\u0923 1\u201316)\u0964', '\u092a\u0920\u0928 \u0938\u0941\u0930\u0941 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d', '\u091a\u0930\u0923 \u0928\u093f\u0930\u0928\u094d\u0924\u0930 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d', '\u0938\u093e\u0928\u094b \u0915\u093f\u0924\u093e\u092c \u092a\u0922\u094d\u0928\u0941\u0939\u094b\u0938\u094d', '\u0928\u093f\u0930\u094d\u0926\u0947\u0936\u093f\u0924 \u0917\u0923\u093f\u0924 \u092e\u093e\u0930\u094d\u0917', '\u0926\u0943\u0936\u094d\u092f \u092e\u094b\u0921\u0947\u0932, \u091b\u093f\u091f\u094b \u0905\u092d\u094d\u092f\u093e\u0938 \u0930 \u092a\u0941\u0928\u0930\u093e\u0935\u0932\u094b\u0915\u0928 (\u091a\u0930\u0923 1\u201320)\u0964', '\u0917\u0923\u093f\u0924 \u0938\u0941\u0930\u0941 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d', '\u0936\u092c\u094d\u0926 \u0915\u0941\u091f\u0940\u0930 \u0930 \u0915\u0925\u093e \u092f\u093e\u0924\u094d\u0930\u093e', '\u091a\u093f\u0924\u094d\u0930 \u0915\u0925\u093e\u0939\u0930\u0942\u0938\u0901\u0917\u0948 \u0969-\u092c\u093f\u0938\u094c\u0928\u0940 \u092a\u0920\u0928, \u0936\u092c\u094d\u0926 \u0930 \u0917\u0923\u093f\u0924 \u092f\u093e\u0924\u094d\u0930\u093e\u0964', '\u0915\u0925\u093e \u092f\u093e\u0924\u094d\u0930\u093e \u0916\u094b\u0932\u094d\u0928\u0941\u0939\u094b\u0938\u094d', '\u0915\u0925\u093e \u092f\u093e\u0924\u094d\u0930\u093e \u0928\u093f\u0930\u0928\u094d\u0924\u0930 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d'],
    ko: ['\ub098\uc758 \ud559\uc2b5 \ub7f0\uce58\ud328\ub4dc', '\uc774 \uae30\uae30\uc5d0\uc11c \uc77d\uae30, \uc218\ud559, \uc774\uc57c\uae30 \ud0d0\ud5d8\uc744 \uc774\uc5b4\uc11c \ud559\uc2b5\ud558\uc138\uc694.', '\uc544\ub798\uc5d0\uc11c \uc624\ud504\ub77c\uc778 \uc790\uae30\uc8fc\ub3c4 \ud559\uc2b5\uc744 \uc2dc\uc791\ud558\uac70\ub098 CSV/JSON \uacb0\uacfc \ud30c\uc77c\uc744 \ub193\uc73c\uc138\uc694.', '\uc774\ubc88 \uc8fc \uc774 \uae30\uae30\uc5d0\uc11c', '\uc8fc\uac04 \ubaa9\ud45c \ub2ec\uc131!', '\ubd84 \ub0a8\uc74c (\uc8fc\uac04 \ubaa9\ud45c)', '\uc900\ube44\ub428', '\ub2e8\uacc4', '\uc77c\ucc28', '\uc77d\uae30 \ud559\uc2b5 \uacbd\ub85c', '\ud30c\ub2c9\uc2a4, \uc5b4\ud718, \ub3c5\ud574 \ubc0f \ubbf8\ub2c8\ubd81 (1\u201316\ub2e8\uacc4).', '\uc77d\uae30 \uc2dc\uc791', '\ub2e8\uacc4 \uc774\uc5b4\ud558\uae30', '\ubbf8\ub2c8\ubd81 \uc77d\uae30', '\uc218\ud559 \ud559\uc2b5 \uacbd\ub85c', '\uc2dc\uac01 \uad50\uad6c, \uc5f0\uc0b0 \uc6cc\ubc0d\uc5c5 \ubc0f \ub098\uc120\ud615 \ubcf5\uc2b5 (1\u201320\ub2e8\uacc4).', '\uc218\ud559 \uc2dc\uc791', '\ub2e8\uc5b4 \uc624\ub450\ub9c9 & \uc774\uc57c\uae30 \ud0d0\ud5d8', '\uadf8\ub9bc \ub3d9\ud654\ucc45\uacfc \ud568\uaed8\ud558\ub294 3\ub2e8\uacc4 \uc77d\uae30\u00b7\uc5b4\ud718\u00b7\uc218\ud559 \ubaa8\ud5d8.', '\uc774\uc57c\uae30 \ud0d0\ud5d8 \uc5f4\uae30', '\uc774\uc57c\uae30 \ud0d0\ud5d8 \uc774\uc5b4\ud558\uae30'],
    tl: ['Aking Learning Launchpad', 'Ituloy kung saan ka tumigil sa Guided Reading, Guided Math, at Story Trail sa device na ito.', 'Magsimula ng offline na landas sa ibaba, o ihulog ang mga CSV/JSON results file sa ilalim.', 'Ngayong linggo sa device na ito', 'Naabot ang lingguhang layunin!', 'min para maabot ang lingguhang layunin', 'Handa', 'Hakbang', 'Araw', 'Guided Reading Pathway', 'Phonics, pagbasa, bokabularyo, pag-unawa, at mini-books (Hakbang 1\u201316).', 'Simulan ang Guided Reading', 'Ituloy ang Hakbang', 'Basahin ang Mini-Book', 'Guided Math Pathway', 'Mga visual model, mabilisang pagsasanay, at spiral review (Hakbang 1\u201320).', 'Simulan ang Guided Math', 'Wordwright\u2019s Cottage at Story Trail', '3-stop na pakikipagsapalaran sa pagbasa, bokabularyo, at math na may mga kuwentong may larawan.', 'Buksan ang Story Trail', 'Ituloy ang Story Trail'],
  };

  function getLaunchpadStrings(lang) {
    var c = String(lang || 'en').trim().toLowerCase().split(/[-_]/)[0];
    var arr = own(LAUNCHPAD_I18N, c) ? LAUNCHPAD_I18N[c] : LAUNCHPAD_I18N.en;
    var code = own(LAUNCHPAD_I18N, c) ? c : 'en';
    return {
      code: code,
      rtl: !!LAUNCHPAD_RTL[code],
      title: arr[0],
      subSaved: arr[1],
      subEmpty: arr[2],
      weekPrefix: arr[3],
      goalMet: arr[4],
      minLeftSuffix: arr[5],
      ready: arr[6],
      stepWord: arr[7],
      dayWord: arr[8],
      readTitle: arr[9],
      readDesc: arr[10],
      startRead: arr[11],
      contStep: arr[12],
      readBook: arr[13],
      mathTitle: arr[14],
      mathDesc: arr[15],
      startMath: arr[16],
      storyTitle: arr[17],
      storyDesc: arr[18],
      openStory: arr[19],
      contStory: arr[20],
    };
  }

  var TRACK_LABELS = {
    bridge: 'Foundational Bridge',
    builder: 'Intermediate Builder',
    advanced: 'Advanced Reader',
  };

  var MATH_STRAND_ORDER = [
    'math_facts_fluency',
    'math_visual_intervention',
    'math_rational_ops',
    'math_proportions_algebra',
    'math_geometry_data',
  ];

  var MATH_STRAND_DEFS = {
    math_facts_fluency: {
      strand: 'math_facts_fluency',
      label: 'Math Facts & Computation Fluency',
      shortLabel: 'Facts & Fluency',
      makerHref: 'packets-math-practice.html',
      makerLabel: 'Build Math Fact Practice',
      scaffoldLabel: 'strategy hints',
      reteachDetail: 'Slow down with Cover-Copy-Compare fact families or Visual Math Lessons so key facts feel automatic before timed checks.',
    },
    math_visual_intervention: {
      strand: 'math_visual_intervention',
      label: 'Visual Math & Manipulatives',
      shortLabel: 'Visual Math',
      makerHref: 'packets-math-routines.html',
      makerLabel: 'Open Visual Math Lessons',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Revisit area models, fraction bars, number lines, or visual math routines with worked examples turned on.',
    },
    math_rational_ops: {
      strand: 'math_rational_ops',
      label: 'Rational Numbers & Integers',
      shortLabel: 'Rational & Integers',
      makerHref: 'packets-math-secondary.html#strand=rational',
      makerLabel: 'Open Rational & Integer Practice',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Practice signed integers, order of operations, fraction-decimal links, and benchmark percents with step-by-step models.',
    },
    math_proportions_algebra: {
      strand: 'math_proportions_algebra',
      label: 'Proportions, Expressions & Equations',
      shortLabel: 'Algebra & Ratios',
      makerHref: 'packets-math-secondary.html#strand=algebra',
      makerLabel: 'Open Algebra & Ratios Practice',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Review unit rates, distributive property, and inverse-operation steps on a visual balance scale before multi-step equations.',
    },
    math_geometry_data: {
      strand: 'math_geometry_data',
      label: 'Linear Relationships, Geometry & Data',
      shortLabel: 'Slope, Geometry & Data',
      makerHref: 'packets-math-secondary.html#strand=geometry',
      makerLabel: 'Open Slope, Geometry & Data Practice',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Walk through rise-over-run slope tables, area/volume formulas, angle sums, and median/IQR examples with hints on.',
    },
  };

  // Offline copy of the Guided Math lesson labels. The pathway tests check all destinations against the bank.
  var MATH_STEP_META = {
    1: { title: 'Make-10 & Early Number Jumps', studioHref: 'packets-math-teach.html#family=add-make-10', studioLabel: 'Make 10' },
    2: { title: 'Tens, Ones & Place-Value Trading', studioHref: 'packets-place-value-teach.html#preset=add_2d_regroup', studioLabel: 'Trade ones for tens' },
    3: { title: 'Open Number-Line Addition & Subtraction', studioHref: 'packets-number-line-teach.html#preset=friendly_ten_g13', studioLabel: 'Jump to a friendly ten' },
    4: { title: 'Three-Digit Place Value & Hundreds Trading', studioHref: 'packets-place-value-teach.html#preset=three_digit_mix', studioLabel: 'Regroup hundreds, tens and ones' },
    5: { title: 'Multiplication Arrays & Equal Groups', studioHref: 'packets-area-model-teach.html#preset=single_by_2d', studioLabel: 'Build a multiplication array' },
    6: { title: 'Partial Products & Area Models', studioHref: 'packets-area-model-teach.html#preset=two_by_2d', studioLabel: 'Break apart two-digit factors' },
    7: { title: 'Unit Fractions & Equivalent Fraction Bars', studioHref: 'packets-fraction-teach.html#preset=equiv_half_g35', studioLabel: 'Make equivalent fractions' },
    8: { title: 'Comparing & Adding Fractions Visually', studioHref: 'packets-fraction-teach.html#preset=unlike_den_g46', studioLabel: 'Compare fractions with unlike denominators' },
    9: { title: 'Analog Clocks, Elapsed Time & Fraction Lines', studioHref: 'packets-time-teach.html#preset=elapsed_diff_g35', studioLabel: 'Find elapsed time' },
    10: { title: 'Balance-Scale 1- & 2-Step Equations', studioHref: 'packets-balance-teach.html#preset=one_step_add_sub', studioLabel: 'Balance an equation' },
    11: { title: 'Signed Integers & Rational Fractions', studioHref: 'packets-number-line-teach.html#preset=integers_zero_g67', studioLabel: 'Add and subtract across zero' },
    12: { title: 'Expressions, Order of Operations & Distributive Property', studioHref: 'packets-area-model-teach.html#preset=two_by_2d', studioLabel: 'Model the distributive property' },
    13: { title: 'Multi-Step Linear Equations', studioHref: 'packets-balance-teach.html#preset=two_step_algebra', studioLabel: 'Solve a two-step equation' },
    14: { title: 'Slope, Intercepts & Linear Graphing', studioHref: 'packets-coord-teach.html#preset=slope_two_points_g78', studioLabel: 'Find slope from two points' },
    15: { title: 'Systems of Linear Equations', studioHref: 'packets-coord-teach.html#preset=linear_systems_g89', studioLabel: 'Graph the intersection of two lines' },
    16: { title: 'Exponents, Radicals & Scientific Notation', studioHref: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u9&mode=practice', studioLabel: 'Exponents and scientific notation' },
    17: { title: 'Quadratics, Factoring & Vertex/Roots', studioHref: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10&mode=practice', studioLabel: 'Quadratics and factoring' },
    18: { title: 'Geometry, Pythagorean Theorem & Right-Triangle Trig', studioHref: 'packets-geom-teach.html#preset=geom_pythagorean_g89', studioLabel: 'Use the Pythagorean theorem' },
    19: { title: 'Data, Statistics & Probability', studioHref: 'packets-data-teach.html#preset=dot-center', studioLabel: 'Find the mean and median on a dot plot' },
    20: { title: 'SAT / PSAT Math Passport & Problem-Solving Readiness', studioHref: 'packets-ratio-teach.html#preset=percent_of_qty_g67', studioLabel: 'Find a percent of a quantity' },
  };
  var MATH_STEP_COUNT = Object.keys(MATH_STEP_META).length;

  var MATH_DIAG_FRIENDLY = {
    diag_order_ops_ltr: {
      label: 'Order of Operations (Grouping & Multiply Before Add/Subtract)',
      strand: 'math_rational_ops',
      cue: 'Evaluate inside parentheses and exponents first, then multiply or divide left to right before adding or subtracting.',
    },
    diag_one_side_only: {
      label: 'Balance Both Sides of an Equation',
      strand: 'math_proportions_algebra',
      cue: 'Apply every inverse operation to BOTH sides of the equals sign so the equation stays balanced.',
    },
    diag_wrong_inverse: {
      label: 'Choosing the Opposite Inverse Operation',
      strand: 'math_proportions_algebra',
      cue: 'Undo subtraction with addition, undo addition with subtraction, and undo multiplication with division.',
    },
    diag_distribute_second_term: {
      label: 'Distributing to Both Terms Inside Parentheses',
      strand: 'math_proportions_algebra',
      cue: 'Multiply the outside factor by BOTH terms inside parentheses using an area-model box.',
    },
    diag_inequality_flip_sign: {
      label: 'Flipping the Inequality Sign with Negatives',
      strand: 'math_proportions_algebra',
      cue: 'Whenever you multiply or divide both sides of an inequality by a negative number, reverse the inequality symbol.',
    },
    diag_slope_inverted_run_rise: {
      label: 'Slope Is Rise Over Run (Change in y Over Change in x)',
      strand: 'math_geometry_data',
      cue: 'Always divide vertical rise (y2 - y1) by horizontal run (x2 - x1), never run over rise.',
    },
    diag_area_perimeter_swap: {
      label: 'Area (Inside Squares) vs. Perimeter (Distance Around)',
      strand: 'math_geometry_data',
      cue: 'Perimeter adds all outer sides; area multiplies base and height (or uses half base times height for a triangle).',
    },
    diag_median_unsorted: {
      label: 'Sorting Data Before Finding the Median',
      strand: 'math_geometry_data',
      cue: 'Always order numbers from least to greatest before picking the middle value.',
    },
    diag_sign_error: {
      label: 'Signed-Number Direction Across Zero',
      strand: 'math_rational_ops',
      cue: 'Plot the starting number on a number line, then jump left for negative and right for positive.',
    },
    diag_frac_add_den: {
      label: 'Common Denominator Before Adding or Subtracting Fractions',
      strand: 'math_rational_ops',
      cue: 'Rename fractions with equal-size pieces (common denominator) before adding numerators—never add denominators.',
    },
    diag_decimal_place: {
      label: 'Aligning Decimal Place Values',
      strand: 'math_rational_ops',
      cue: 'Stack decimal points vertically in tenths and hundredths columns before adding or subtracting.',
    },
    diag_eq_inverse: {
      label: 'Choosing the Opposite Inverse Operation',
      strand: 'math_proportions_algebra',
      cue: 'Undo subtraction with addition, undo addition with subtraction, and undo multiplication with division on both sides.',
    },
    diag_slope_run_over_rise: {
      label: 'Slope Is Rise Over Run (Change in y Over Change in x)',
      strand: 'math_geometry_data',
      cue: 'Always divide vertical rise (y2 - y1) by horizontal run (x2 - x1), never run over rise.',
    },
    diag_added_denoms: {
      label: 'Common Denominator Before Adding or Subtracting Fractions',
      strand: 'math_rational_ops',
      cue: 'Rename fractions with equal-size pieces (common denominator) before adding numerators—never add denominators.',
    },
  };

  var MATH_TRACK_LABELS = {
    bridge: 'Foundational Bridge',
    builder: 'Core Builder',
    stretch: 'Ready to Stretch',
  };

  function own(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function safeJsonParse(raw) {
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }

  function cleanText(value, max) {
    var s = value == null ? '' : String(value);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 120);
  }

  function finiteNum(value) {
    if (value === null || value === undefined || value === '') return null;
    var n = Number(value);
    return isFinite(n) ? n : null;
  }

  function clampPct(value) {
    var n = finiteNum(value);
    if (n === null) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function sumWeeklyLogMinutes(weeklyLog, now) {
    if (!weeklyLog || typeof weeklyLog !== 'object' || Array.isArray(weeklyLog)) return 0;
    var d = now instanceof Date ? new Date(now.getTime()) : (Number.isFinite(now) ? new Date(now) : new Date());
    d.setHours(12, 0, 0, 0);
    var totalSec = 0;
    for (var i = 0; i < 7; i += 1) {
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (own(weeklyLog, key)) {
        var secs = finiteNum(weeklyLog[key]);
        if (secs !== null && secs > 0) totalSec += Math.min(86400, secs);
      }
      d.setDate(d.getDate() - 1);
    }
    return Math.round(totalSec / 60);
  }

  function countDueRetention(retention, now) {
    if (!retention || typeof retention !== 'object' || Array.isArray(retention)) return 0;
    var ts = now instanceof Date ? now.getTime() : (Number.isFinite(now) ? now : Date.now());
    var count = 0;
    Object.keys(retention).forEach(function (k) {
      if (!own(retention, k)) return;
      var rec = retention[k];
      if (rec && typeof rec === 'object' && finiteNum(rec.nextReviewAt) > 0 && Number(rec.nextReviewAt) <= ts) {
        count += 1;
      }
    });
    return count;
  }

  function listStorageKeys(storage) {
    var keys = [];
    if (!storage) return keys;
    try {
      if (typeof storage.length === 'number' && typeof storage.key === 'function') {
        for (var i = 0; i < storage.length; i += 1) {
          var k = storage.key(i);
          if (typeof k === 'string') keys.push(k);
        }
      }
    } catch (_) {}
    return keys;
  }

  function parseReadingBackpackRecord(pr, now) {
    if (!pr || typeof pr !== 'object' || pr.kind !== 'alloflow-reading-pathway-backpack') return null;
    var masteredR = 0;
    if (pr.milestones && typeof pr.milestones === 'object') {
      Object.keys(pr.milestones).forEach(function (k) {
        if (own(pr.milestones, k) && pr.milestones[k] && pr.milestones[k].mastered) masteredR += 1;
      });
    }
    var weeklyR = sumWeeklyLogMinutes(pr.weeklyLog, now);
    return {
      learnerCode: cleanText(pr.learnerCode, 40),
      currentStep: Math.max(1, Math.min(16, Math.round(Number(pr.currentStep) || 1))),
      masteredCount: masteredR,
      weeklyMinutes: weeklyR,
      activeMinutes: Math.max(0, Math.round((Number(pr.activeSeconds) || 0) / 60)),
      dueReviewCount: countDueRetention(pr.skillRetention, now),
      needsTeacherCount: Array.isArray(pr.needsTeacherQueue) ? pr.needsTeacherQueue.length : 0,
    };
  }

  function parseMathBackpackRecord(pm, now) {
    if (!pm || typeof pm !== 'object' || pm.kind !== 'alloflow-math-pathway-backpack') return null;
    var masteredM = 0;
    if (pm.milestones && typeof pm.milestones === 'object') {
      Object.keys(pm.milestones).forEach(function (k) {
        if (own(pm.milestones, k) && pm.milestones[k] && pm.milestones[k].mastered) masteredM += 1;
      });
    }
    var weeklyM = sumWeeklyLogMinutes(pm.weeklyLog, now);
    var activeAlertsM = Array.isArray(pm.needsTeacherQueue)
      ? pm.needsTeacherQueue.filter(function (a) { return a && !a.resolved; }).length : 0;
    return {
      learnerCode: cleanText(pm.learnerCode, 40),
      currentStep: Math.max(1, Math.min(20, Math.round(Number(pm.currentStep) || 1))),
      masteredCount: masteredM,
      weeklyMinutes: weeklyM,
      activeMinutes: Math.max(0, Math.round((Number(pm.activeSeconds) || 0) / 60)),
      dueReviewCount: countDueRetention(pm.skillRetention, now),
      needsTeacherCount: activeAlertsM,
    };
  }

  function readDevicePathwaySnapshots(storage, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var now = o.now;
    var goalMin = normalizeGoalMinutes(o.weeklyGoalMin || DEFAULT_WEEKLY_GOAL_MIN);
    var result = {
      reading: null,
      math: null,
      story: null,
      kioskReading: [],
      kioskMath: [],
      openPackets: null,
      hasAnySaved: false,
      combinedWeeklyMinutes: 0,
      goalMin: goalMin,
      goalPct: 0,
      goalMet: false,
    };
    if (!storage || typeof storage.getItem !== 'function') return result;

    try {
      var rawR = storage.getItem('alloflow-packets-pathway/1');
      if (rawR) {
        var recR = parseReadingBackpackRecord(safeJsonParse(rawR), now);
        if (recR) {
          result.reading = recR;
          result.hasAnySaved = true;
          result.combinedWeeklyMinutes += recR.weeklyMinutes;
        }
      }
    } catch (_) {}

    try {
      var rawM = storage.getItem('alloflow-packets-math-pathway/1') || storage.getItem('alloflow-math-pathway/1');
      if (rawM) {
        var recM = parseMathBackpackRecord(safeJsonParse(rawM), now);
        if (recM) {
          result.math = recM;
          result.hasAnySaved = true;
          result.combinedWeeklyMinutes += recM.weeklyMinutes;
        }
      }
    } catch (_) {}

    try {
      var rawS = storage.getItem('alloflow-story-trail-cottage/1');
      if (rawS) {
        var ps = safeJsonParse(rawS);
        if (ps && typeof ps === 'object' && (Number(ps.day) > 1 || (Array.isArray(ps.unlockedIds) && ps.unlockedIds.length) || (Array.isArray(ps.completedStories) && ps.completedStories.length) || (ps.weeklyLog && Object.keys(ps.weeklyLog).length))) {
          var weeklyS = sumWeeklyLogMinutes(ps.weeklyLog, now);
          var placedCount = (ps.placed && typeof ps.placed === 'object') ? Object.keys(ps.placed).length : 0;
          result.story = {
            day: Math.max(1, Math.round(Number(ps.day) || 1)),
            keepsakesCount: Math.max(placedCount, Array.isArray(ps.unlockedIds) ? ps.unlockedIds.length : 0),
            storiesCount: Array.isArray(ps.completedStories) ? ps.completedStories.length : 0,
            weeklyMinutes: weeklyS,
            activeMinutes: Math.max(0, Math.round((Number(ps.activeSeconds) || 0) / 60)),
          };
          result.hasAnySaved = true;
          result.combinedWeeklyMinutes += weeklyS;
        }
      }
    } catch (_) {}

    try {
      var allKeys = listStorageKeys(storage);
      allKeys.forEach(function (k) {
        if (k.indexOf('alloflow-packets-pathway/1/') === 0) {
          var kr = parseReadingBackpackRecord(safeJsonParse(storage.getItem(k)), now);
          if (kr) {
            kr.slotKey = k;
            if (!kr.learnerCode) kr.learnerCode = cleanText(k.slice('alloflow-packets-pathway/1/'.length), 40);
            result.kioskReading.push(kr);
            result.hasAnySaved = true;
          }
        } else if (k.indexOf('alloflow-packets-math-pathway/1/') === 0) {
          var km = parseMathBackpackRecord(safeJsonParse(storage.getItem(k)), now);
          if (km) {
            km.slotKey = k;
            if (!km.learnerCode) km.learnerCode = cleanText(k.slice('alloflow-packets-math-pathway/1/'.length), 40);
            result.kioskMath.push(km);
            result.hasAnySaved = true;
          }
        }
      });
    } catch (_) {}

    try {
      var rawOpen = storage.getItem('alloflow-packets-progress/1');
      if (rawOpen) {
        var parsedOpen = safeJsonParse(rawOpen);
        var openArr = Array.isArray(parsedOpen)
          ? parsedOpen
          : (parsedOpen && Array.isArray(parsedOpen.records) ? parsedOpen.records : []);
        if (openArr.length) {
          var learnerSet = Object.create(null);
          var latestTitle = '';
          var latestDate = '';
          openArr.forEach(function (rec) {
            if (!rec || typeof rec !== 'object') return;
            var code = cleanText(rec.learner || rec.learnerCode || rec.code, 40);
            if (code) learnerSet[code] = true;
            var t = cleanText(rec.title || rec.lessonTitle || rec.packetTitle || rec.name, 80);
            if (t) latestTitle = t;
            var dt = cleanText(rec.date || rec.finishedLocal || rec.finishedAt || rec.at, 24);
            if (dt) latestDate = dt.slice(0, 10);
          });
          result.openPackets = {
            count: openArr.length,
            learners: Object.keys(learnerSet),
            latestTitle: latestTitle,
            latestDate: latestDate,
          };
          result.hasAnySaved = true;
        }
      }
    } catch (_) {}

    result.goalPct = Math.min(100, Math.round((result.combinedWeeklyMinutes / Math.max(1, goalMin)) * 100));
    result.goalMet = result.combinedWeeklyMinutes >= goalMin;
    return result;
  }

  function normalizePresetGoal(goalMin) {
    var n = normalizeGoalMinutes(goalMin);
    return WEEKLY_GOAL_OPTIONS.indexOf(n) >= 0 ? n : DEFAULT_WEEKLY_GOAL_MIN;
  }

  // Compare local calendar days, even when a clock change makes a day 23 or 25 hours.
  function localDayMs(dt) {
    return Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }

  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m || !MONTHS[Number(m[2]) - 1]) return 'No date';
    return MONTHS[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
  }

  function formatMinutes(seconds) {
    var s = finiteNum(seconds);
    if (s === null || s <= 0) return '0 min';
    if (s < 60) return '< 1 min';
    var mins = Math.round(s / 60);
    return mins + ' min';
  }

  function countWord(n, one, many) {
    return n + ' ' + (n === 1 ? one : (many || one + 's'));
  }

  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeGoalMinutes(goalMin) {
    var n = finiteNum(goalMin);
    if (n === null || n <= 0) return DEFAULT_WEEKLY_GOAL_MIN;
    return Math.max(5, Math.min(600, Math.round(n)));
  }

  function normalizePresetGoal(goalMin) {
    var n = normalizeGoalMinutes(goalMin);
    return WEEKLY_GOAL_OPTIONS.indexOf(n) >= 0 ? n : DEFAULT_WEEKLY_GOAL_MIN;
  }

  function sessionDayUtcMs(s) {
    if (!s || s.dateFromFile === true) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((s && s.date) || ''));
    if (m) {
      var day = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      return isoFromUtcMs(day) === m[0] ? day : null;
    }
    if (s.date) return null;
    var st = finiteNum(s && s.start);
    if (st !== null && st > 0) {
      var dt = new Date(st);
      if (!isNaN(dt.getTime())) {
        return localDayMs(dt);
      }
    }
    return null;
  }

  function isoFromUtcMs(ms) {
    var dt = new Date(ms);
    if (isNaN(dt.getTime())) return '';
    return dt.toISOString().slice(0, 10);
  }

  // Parse CSV support string ("rule_card_used:1;hint:2") or object ({ rule_card_used: 1 }).
  function parseSupportsMap(raw) {
    var map = Object.create(null);
    if (!raw) return map;
    if (Array.isArray(raw)) {
      raw.forEach(function (name) {
        var key = cleanText(name, 40).toLowerCase();
        if (key && !(key in {})) map[key] = (map[key] || 0) + 1;
      });
      return map;
    }
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        var key = cleanText(k, 40).toLowerCase();
        var n = finiteNum(raw[k]);
        if (key && !(key in {}) && n !== null && n > 0) map[key] = Math.round(n);
      });
      return map;
    }
    String(raw).split(';').forEach(function (part) {
      var idx = part.indexOf(':');
      if (idx <= 0) return;
      var key = cleanText(part.slice(0, idx), 40).toLowerCase();
      var n = finiteNum(part.slice(idx + 1));
      if (key && !(key in {}) && n !== null && n > 0) map[key] = Math.round(n);
    });
    return map;
  }

  function classifyItemStrand(item, session) {
    var act = cleanText(item && item.activity, 48).toLowerCase();
    if (/^morph_/.test(act) || act === 'heart_words' || act === 'word_chain' || act === 'sound_box_dictation' || act === 'contrast_warmup' || /^vocab_/.test(act) || act === 'cognate_match') return 'word_study_morphology';
    if (/^gram_/.test(act) || act === 'tiered_writing') return 'grammar_syntax';
    if (act === 'comp_passage_item' || act === 'comp_evidence_click' || act === 'comp_reflect' || act === 'comp_model' || act === 'comp_organizer') {
      return 'comprehension_strategy';
    }
    if (act === 'maze_reading' || act === 'read_along' || act === 'decodable_transfer') return 'maze_fluency';
    if (act === 'hs_placement_item' || act === 'hs_placement_summary') return 'hs_reading_placement';
    var measure = cleanText(session && session.measure, 48).toLowerCase();
    if (measure === 'morphology_items' || measure === 'heart_words_items' || measure === 'word_chain_items' || measure === 'sound_box_dictation_items' || measure === 'cognate_match_items' || measure === 'vocab_items') return 'word_study_morphology';
    if (measure === 'grammar_items') return 'grammar_syntax';
    if (measure === 'comprehension_items') return 'comprehension_strategy';
    if (measure === 'maze_correct_3m') return 'maze_fluency';
    if (measure === 'hs_reading_placement') return 'hs_reading_placement';
    return '';
  }

  function classifyMathStrand(item, session) {
    var act = cleanText(item && item.activity, 48).toLowerCase();
    var idLow = cleanText(item && item.itemId, 80).toLowerCase();
    var wLow = cleanText(item && item.word, 80).toLowerCase();
    var combo = idLow + ' ' + wLow;
    var measure = cleanText(session && session.measure, 48).toLowerCase();

    if (act === 'math_sec_rational') return 'math_rational_ops';
    if (act === 'math_sec_algebra') return 'math_proportions_algebra';
    if (act === 'math_sec_geometry' || act === 'math_sec_data') return 'math_geometry_data';
    if (act === 'hs_rti_problem') {
      var hsStep = extractMathStepFromSession({ items: [item] }) || extractMathStepFromSession(session);
      if (hsStep === 18 || hsStep === 19) return 'math_geometry_data';
      if (hsStep === 11 || hsStep === 16) return 'math_rational_ops';
      if (hsStep >= 12 && hsStep < 18) return 'math_proportions_algebra';
      return 'math_visual_intervention';
    }
    if (act === 'math_placement_summary') return 'hs_math_placement';
    if (act === 'math_placement_item' || measure === 'hs_math_placement' || measure === 'math_secondary_items') {
      if (/(?:^|[-_ ])ms_rat_|(?:^|[-_ ])rat_|rational/.test(combo)) return 'math_rational_ops';
      if (/(?:^|[-_ ])ms_alg_|(?:^|[-_ ])alg_|algebra|prop|eq_/.test(combo)) return 'math_proportions_algebra';
      if (/(?:^|[-_ ])ms_geo_|(?:^|[-_ ])geo_|slope|geometry|data/.test(combo)) return 'math_geometry_data';
      return 'math_rational_ops';
    }
    if (act === 'math_visual_practice' || act === 'math_visual_routine') {
      if (/(?:^|[-_ ])ms_rat_|(?:^|[-_ ])rat_|int_|pct_/.test(combo)) return 'math_rational_ops';
      if (/(?:^|[-_ ])ms_alg_|(?:^|[-_ ])alg_|ratio_|eq_/.test(combo)) return 'math_proportions_algebra';
      if (/(?:^|[-_ ])ms_geo_|(?:^|[-_ ])geo_|slope_|data_/.test(combo)) return 'math_geometry_data';
      return 'math_visual_intervention';
    }
    if (act === 'math_ccc' || act === 'math_rehearsal' || act === 'math_computation' || act === 'missing_number' || act === 'quantity_discrimination') {
      return 'math_facts_fluency';
    }
    if (act === 'manip_balance_scale') return 'math_proportions_algebra';
    if (act === 'stem_geometry_grid' || act === 'stem_data_explorer') return 'math_geometry_data';
    if (/^manip_/.test(act) || act === 'math_studio_worksheet' || act === 'guided_math_pathway') return 'math_visual_intervention';
    if (measure === 'math_dcpm' || measure === 'math_items' || measure === 'missing_number' || measure === 'quantity_discrimination') {
      return 'math_facts_fluency';
    }
    return '';
  }

  function parseMathPlacementSummaryTokens(textVal) {
    var parsed = Object.create(null);
    String(textVal || '').split(';').forEach(function (part) {
      var m = /^\s*(rational_ops|rational|proportions_algebra|algebra|geometry_data)\s*:\s*(bridge|builder|stretch)\s*:\s*(\d+)\s*\/\s*(\d+)\s*$/i.exec(part);
      if (!m) return;
      var rawSt = m[1].toLowerCase();
      var st = rawSt === 'rational_ops' ? 'rational' : (rawSt === 'proportions_algebra' ? 'algebra' : rawSt);
      var tr = m[2].toLowerCase();
      var c = Number(m[3]);
      var t = Number(m[4]);
      parsed[st] = {
        strand: st,
        correct: c,
        total: t,
        pct: t > 0 ? Math.round((c / t) * 100) : 0,
        zone1Pct: t > 0 ? Math.round((c / t) * 100) : 0,
        zone1Total: 0,
        track: tr,
        trackLabel: MATH_TRACK_LABELS[tr] || MATH_TRACK_LABELS.builder,
      };
    });
    return parsed;
  }

  function analyzeMathPlacement(sessions) {
    var list = Array.isArray(sessions) ? sessions : [];
    var matched = list.filter(function (s) {
      if (!s || typeof s !== 'object') return false;
      if (cleanText(s.measure, 40).toLowerCase() === 'hs_math_placement') return true;
      var items = Array.isArray(s.items) ? s.items : [];
      return items.some(function (it) {
        var act = cleanText(it && it.activity, 40).toLowerCase();
        return act === 'math_placement_item' || act === 'math_placement_summary';
      });
    });
    if (!matched.length) return null;

    var latest = matched[0];
    var latestTime = sessionSortKey(latest);
    for (var i = 1; i < matched.length; i++) {
      var cand = matched[i];
      var candTime = sessionSortKey(cand);
      if (candTime >= latestTime) {
        latest = cand;
        latestTime = candTime;
      }
    }

    var buckets = {
      rational: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
      algebra: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
      geometry_data: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
    };

    var summaryFallback = null;
    var items = Array.isArray(latest.items) ? latest.items : [];
    items.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var act = cleanText(it.activity, 40).toLowerCase();
      if (act === 'math_placement_summary') {
        var resp = Array.isArray(it.responses) && it.responses.length ? it.responses[it.responses.length - 1] : '';
        if (resp) summaryFallback = parseMathPlacementSummaryTokens(resp);
        return;
      }
      if (act !== 'math_placement_item') return;
      var idLow = cleanText(it.itemId, 80).toLowerCase();
      var wLow = cleanText(it.word, 80).toLowerCase();
      var combo = idLow + ' ' + wLow;
      var st = 'rational';
      if (/(?:^|[-_ ])ms_alg_|alg_/.test(combo)) st = 'algebra';
      else if (/(?:^|[-_ ])ms_geo_|geo_/.test(combo)) st = 'geometry_data';
      var b = buckets[st];
      b.total += 1;
      if (it.correct) b.correct += 1;
      var numM = /(?:ms_(?:rat|alg|geo)_|_)([1-8])$/.exec(idLow);
      var itemNum = numM ? Number(numM[1]) : 0;
      var isZ1 = /(?:^|[-_ ])z1(?:[-_ ]|$)|_z1\b|bridge/.test(combo) || (itemNum >= 1 && itemNum <= 3);
      var isZ3 = /(?:^|[-_ ])z3(?:[-_ ]|$)|_z3\b|stretch/.test(combo) || (itemNum >= 7 && itemNum <= 8);
      if (isZ1) {
        b.z1Total += 1;
        if (it.correct) b.z1Correct += 1;
      } else if (isZ3) {
        b.z3Total += 1;
        if (it.correct) b.z3Correct += 1;
      }
    });

    var strands = {};
    var foundationalBridge = false;
    var ranks = [];
    var rankMap = { bridge: 1, builder: 2, stretch: 3 };
    ['rational', 'algebra', 'geometry_data'].forEach(function (st) {
      var b = buckets[st];
      if (b.total === 0 && summaryFallback && summaryFallback[st]) {
        strands[st] = summaryFallback[st];
        if (strands[st].track === 'bridge' && strands[st].pct < 60) foundationalBridge = true;
        ranks.push(rankMap[strands[st].track] || 2);
        return;
      }
      var pct = b.total > 0 ? Math.round((100 * b.correct) / b.total) : 0;
      var z1Pct = b.z1Total > 0 ? Math.round((100 * b.z1Correct) / b.z1Total) : pct;
      var z3Pct = b.z3Total > 0 ? Math.round((100 * b.z3Correct) / b.z3Total) : pct;
      var track = 'builder';
      if (b.total > 0) {
        if (pct < 60 || z1Pct < 60) track = 'bridge';
        else if (pct >= 80 && z3Pct >= 50) track = 'stretch';
        else track = 'builder';
      }
      if (b.z1Total > 0 && z1Pct < 60) foundationalBridge = true;
      strands[st] = {
        strand: st,
        correct: b.correct,
        total: b.total,
        pct: pct,
        zone1Pct: z1Pct,
        zone1Total: b.z1Total,
        track: track,
        trackLabel: MATH_TRACK_LABELS[track],
      };
      if (b.total > 0) ranks.push(rankMap[track] || 2);
    });

    var overallTrack = 'builder';
    if (ranks.length) {
      var minRank = Math.min.apply(null, ranks);
      var sumRank = ranks.reduce(function (a, b) { return a + b; }, 0);
      var avgRank = sumRank / ranks.length;
      overallTrack = (minRank === 1 && avgRank < 1.8) ? 'bridge' : (avgRank >= 2.5 ? 'stretch' : 'builder');
    }

    return {
      sessionId: cleanText(latest.sessionId, 64),
      date: cleanText(latest.date, 20),
      dateLabel: formatDate(latest.date),
      title: cleanText(latest.title, 80) || '3-Strand Math Practice-Track Check',
      overallTrack: overallTrack,
      overallTrackLabel: MATH_TRACK_LABELS[overallTrack],
      foundationalBridge: foundationalBridge,
      bridgeRoutinesHref: 'packets-math-routines.html',
      bridgeCheckHref: 'packets-check.html',
      strands: strands,
    };
  }

  function recommendMathNextStep(strandStats) {
    var st = strandStats && typeof strandStats === 'object' ? strandStats : {};
    var key = own(MATH_STRAND_DEFS, st.strand) ? st.strand : 'math_rational_ops';
    var def = MATH_STRAND_DEFS[key];
    var items = finiteNum(st.items) || 0;
    var sessions = finiteNum(st.sessions) || 0;
    var firstTry = finiteNum(st.firstTry);
    var firstTryPct = finiteNum(st.firstTryPct);
    if (firstTryPct === null && items > 0 && firstTry !== null) {
      firstTryPct = Math.round((firstTry / items) * 100);
    }
    if (firstTryPct === null) firstTryPct = finiteNum(st.accuracyPct);

    if ((items <= 0 && sessions <= 0) || firstTryPct === null) {
      return {
        tier: 'none',
        badge: 'Not started yet',
        headline: 'Start a short practice set in this math strand',
        detail: 'Try the 3-Strand Math Practice-Track Check or a visual practice packet, then drop your saved CSV file here.',
        links: [
          { label: def.makerLabel, href: def.makerHref },
          { label: '3-Strand Math Check', href: 'packets-math-placement.html' },
        ],
      };
    }

    var pct = clampPct(firstTryPct);
    var scaffoldItems = finiteNum(st.scaffoldItems) || 0;
    var scaffoldRatePct = finiteNum(st.scaffoldRatePct);
    if (scaffoldRatePct === null) {
      scaffoldRatePct = items > 0 ? Math.round((scaffoldItems / items) * 100) : 0;
    }
    scaffoldRatePct = clampPct(scaffoldRatePct);
    var frequentHints = scaffoldRatePct >= 25;

    if (pct < 65) {
      return {
        tier: 'reteach',
        badge: 'Slow down & reinforce',
        headline: 'Revisit visual models & worked steps first',
        detail: def.reteachDetail,
        links: [
          { label: def.makerLabel, href: def.makerHref },
          { label: 'Visual Math Lessons', href: 'packets-math-routines.html' },
        ],
      };
    }

    if (pct >= 85 && !frequentHints) {
      return {
        tier: 'advance',
        badge: 'Ready to stretch',
        headline: 'Ready for multi-step practice or the next math unit',
        detail: 'Strong first-try accuracy with light hint use. Step up to the next math pathway bundle or Unit Playlist when ready.',
        links: [
          { label: 'Math Pathways', href: 'packets-packs.html#path=path_68_math' },
          { label: 'Math Unit Playlists', href: 'packets-playlist.html' },
        ],
      };
    }

    return {
      tier: 'parallel',
      badge: 'Build one parallel set',
      headline: 'Practice one more set in this strand to lock in accuracy',
      detail: frequentHints && pct >= 85
        ? 'Accuracy is strong, and you used step hints often (' + scaffoldRatePct + '% of items). One parallel set will build smooth independence.'
        : 'You are building solid control here. One more offline set in this strand will lock in the steps before stepping up.',
      links: [
        { label: def.makerLabel, href: def.makerHref },
      ],
    };
  }

  function sessionActiveSeconds(s) {
    if (!s || typeof s !== 'object') return 0;
    var active = finiteNum(s.activeS);
    if (active !== null && active >= 0) return Math.round(active);
    if (s.mode === 'probe' && s.score && finiteNum(s.score.elapsedS) > 0) {
      return Math.round(Number(s.score.elapsedS));
    }
    var dur = finiteNum(s.durationS);
    if (dur !== null && dur > 0) return Math.round(dur);
    var sumMs = 0;
    (Array.isArray(s.items) ? s.items : []).forEach(function (it) {
      var ms = finiteNum(it && it.timeMs);
      if (ms !== null && ms > 0) sumMs += ms;
    });
    return sumMs > 0 ? Math.round(sumMs / 1000) : 0;
  }

  function sessionSortKey(s) {
    var st = finiteNum(s && s.start);
    if (st !== null && st > 0) return st;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((s && s.date) || ''));
    if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return 0;
  }

  function analyzePlacement(sessions) {
    var reader = root && root.AlloPacketResults;
    if (!reader && typeof require === 'function') reader = require('./packets_runtime/packets_results_reader.js');
    var placement = reader && reader.secondaryPlacement && reader.secondaryPlacement(sessions);
    if (!placement) return null;
    placement.dateLabel = formatDate(placement.date);
    placement.overallTrackLabel = placement.provisional ? 'Choose with a teacher' : TRACK_LABELS[placement.overallTrack];
    placement.catHref = 'packets-cat.html';
    Object.keys(placement.strands).forEach(function (key) {
      var st = placement.strands[key];
      st.trackLabel = TRACK_LABELS[st.track];
    });
    return placement;
  }

  // Pure next-step recommendation engine for any strand.
  function recommendNextStep(strandStats) {
    var st = strandStats && typeof strandStats === 'object' ? strandStats : {};
    var key = own(STRAND_DEFS, st.strand) ? st.strand : 'word_study_morphology';
    var def = STRAND_DEFS[key];
    var items = finiteNum(st.items) || 0;
    var sessions = finiteNum(st.sessions) || 0;
    var firstTry = finiteNum(st.firstTry);
    var firstTryPct = finiteNum(st.firstTryPct);
    if (firstTryPct === null && items > 0 && firstTry !== null) {
      firstTryPct = Math.round((firstTry / items) * 100);
    }
    if (firstTryPct === null) firstTryPct = finiteNum(st.accuracyPct);

    if ((items <= 0 && sessions <= 0) || firstTryPct === null) {
      return {
        tier: 'none',
        badge: 'Not started yet',
        headline: 'Start a short practice set in this strand',
        detail: 'Complete one offline practice set or weekly playlist and drop the saved CSV or JSON file here.',
        links: [
          { label: def.makerLabel, href: def.makerHref },
        ],
      };
    }

    var pct = clampPct(firstTryPct);
    var scaffoldItems = finiteNum(st.scaffoldItems) || 0;
    var scaffoldRatePct = finiteNum(st.scaffoldRatePct);
    if (scaffoldRatePct === null) {
      scaffoldRatePct = items > 0 ? Math.round((scaffoldItems / items) * 100) : 0;
    }
    scaffoldRatePct = clampPct(scaffoldRatePct);
    var frequentHints = scaffoldRatePct >= 25;

    if (pct < 65) {
      return {
        tier: 'reteach',
        badge: 'Slow down & reinforce',
        headline: 'Slow down with Rule Cards & Read Aloud, or check decoding patterns',
        detail: def.reteachDetail,
        links: [
          { label: def.makerLabel, href: def.makerHref },
          { label: 'Word Reading Check', href: 'packets-cat.html' },
        ],
      };
    }

    if (pct >= 85 && !frequentHints) {
      return {
        tier: 'advance',
        badge: 'Try a new example',
        headline: 'Show how you solve something new',
        detail: 'Try a different example without clues. Ask a teacher to check this skill again on another day before changing tracks.',
        links: [
          { label: 'High School Reading Pathway', href: 'packets-packs.html#path=path_912_reading' },
          { label: 'Middle Reading Pathway', href: 'packets-packs.html#path=path_68_reading' },
        ],
      };
    }

    var parallelDetail = frequentHints && pct >= 85
      ? 'Accuracy is high, and you leaned on hints often (' + scaffoldRatePct + '% of items). One parallel set will help you do this smoothly on your own.'
      : (st.mazeThreeErrors
        ? 'You hit 3 misses in a row on your latest Maze check. Build one parallel Maze practice set at a steady pace before moving on.'
        : 'You are building solid control here. Try one more practice set, then explain a new example to a teacher.');

    return {
      tier: 'parallel',
      badge: 'Build one parallel set',
      headline: 'Build one parallel practice set in this strand',
      detail: parallelDetail,
      links: [
        { label: def.makerLabel, href: def.makerHref },
      ],
    };
  }

  function mathSession(s) {
    if (!s) return false;
    if (s.domain === 'math' || s.pathwayDomain === 'math' || s.trailSubject === 'math' || /^(?:story-trail-math|guided-math-pathway|hs-math-rti|math-studio|math-placement|math-secondary|ms_(?:rat|alg|geo)_u)/i.test(s.packetId)) return true;
    var list = Array.isArray(s.items) ? s.items : [];
    return list.length > 0 && list.every(function (it) {
      return it && /^(?:math_|manip_|guided_math_|hs_rti_problem)/i.test(it.activity);
    });
  }

  function cleanPathwayStepList(arr, maxStep) {
    if (!Array.isArray(arr) || !arr.length) return [];
    var cap = maxStep || 16;
    var seen = Object.create(null);
    var out = [];
    arr.forEach(function (v) {
      var n = Math.round(Number(v));
      if (isFinite(n) && n >= 1 && n <= cap && !own(seen, n)) {
        seen[n] = true;
        out.push(n);
      }
    });
    return out.sort(function (a, b) { return a - b; });
  }

  function cleanPathwayAlerts(arr, fallbackStep, maxStepCap) {
    if (!Array.isArray(arr) || !arr.length) return [];
    var cap = maxStepCap || 16;
    var defStep = Math.max(1, Math.min(cap, Math.round(Number(fallbackStep) || 1)));
    var seen = Object.create(null);
    var out = [];
    arr.slice(0, 20).forEach(function (entry) {
      if (!entry || typeof entry !== 'object' || entry.resolved === true) return;
      var aStep = Math.max(1, Math.min(cap, Math.round(Number(entry.step) || defStep)));
      var rawCode = cleanText(entry.skillCode || entry.strand || entry.target || '', 60).replace(/^step[_\s-]?\d+[:_]?/i, '').trim();
      var wordTxt = cleanText(entry.word || entry.targetWord || (Array.isArray(entry.missedWords) && entry.missedWords[0]) || '', 40);
      var skillTxt = cleanText(entry.skill || entry.skillName || entry.milestoneName || (rawCode ? rawCode.replace(/[_-]+/g, ' ') : '') || wordTxt || ('Step ' + aStep), 80);
      var normCode = (rawCode || skillTxt || 'pattern').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'pattern';
      var aKey = 'step' + aStep + ':' + normCode;
      if (own(seen, aKey)) return;
      seen[aKey] = true;
      out.push({
        id: cleanText(entry.id, 80) || aKey,
        step: aStep,
        skillCode: rawCode || normCode,
        skill: skillTxt,
        word: wordTxt,
      });
    });
    return out;
  }

  function cleanOralChecks(rawList) {
    if (!Array.isArray(rawList)) return [];
    var seen = Object.create(null);
    var out = [];
    rawList.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var wcpmNum = finiteNum(entry.wcpm);
      if (wcpmNum === null || wcpmNum < 0) return;
      var wcpm = Math.min(400, Math.max(0, Math.round(wcpmNum)));
      var accRaw = finiteNum(entry.accuracyPct);
      var accuracyPct = accRaw !== null ? clampPct(accRaw) : 100;
      var scRaw = finiteNum(entry.selfCorrections);
      var selfCorrections = scRaw !== null ? Math.min(99, Math.max(0, Math.round(scRaw))) : 0;
      var step = Math.max(1, Math.min(16, Math.round(Number(entry.step) || 1)));
      var passageTitle = cleanText(entry.passageTitle || entry.passage || 'Connected Passage', 100);
      var recordedAt = cleanText(entry.recordedAt || entry.date || '', 40);
      var key = recordedAt + '|' + step + '|' + wcpm + '|' + accuracyPct + '|' + passageTitle.toLowerCase();
      if (own(seen, key)) return;
      seen[key] = true;
      out.push({
        wcpm: wcpm,
        accuracyPct: accuracyPct,
        selfCorrections: selfCorrections,
        passageTitle: passageTitle,
        step: step,
        recordedAt: recordedAt,
      });
    });
    return out.slice(-20);
  }

  function isGuidedMathPathwaySession(s) {
    if (!s || typeof s !== 'object') return false;
    if (/^(?:guided-math-pathway|hs-math-rti)(?:-|$)/i.test(s.packetId || '')) return true;
    var list = Array.isArray(s.items) ? s.items : [];
    return list.length > 0 && list.some(function (it) {
      return it && /^(?:guided_math_pathway|math_pathway|hs_rti_problem)$/i.test(it.activity || '');
    });
  }

  function extractMathStepFromSession(s) {
    if (!s || typeof s !== 'object') return 0;
    var direct = Number(s.pathwayStep || s.currentStep || 0);
    if (Number.isFinite(direct) && direct >= 1 && direct <= 20) return Math.round(direct);
    var pidMatch = String(s.packetId || '').match(/(?:step|s)[-_]?(\d{1,2})\b/i);
    if (pidMatch) {
      var pStep = Number(pidMatch[1]);
      if (pStep >= 1 && pStep <= 20) return pStep;
    }
    var titleMatch = String(s.title || '').match(/\bstep\s+(\d{1,2})\b/i);
    if (titleMatch) {
      var tStep = Number(titleMatch[1]);
      if (tStep >= 1 && tStep <= 20) return tStep;
    }
    var list = Array.isArray(s.items) ? s.items : [];
    var highest = 0;
    list.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var st = Number(it.step || 0);
      if (!st && typeof it.target === 'string') {
        var m = it.target.match(/\bstep[_-]?(\d{1,2})\b/i);
        if (m) st = Number(m[1]);
      }
      if (Number.isFinite(st) && st >= 1 && st <= 20 && st > highest) highest = Math.round(st);
    });
    return highest;
  }

  function storyCompletionText(story) {
    if (typeof story.completedStories !== 'number') return 'Extra practice only.';
    return (story.completedStories ? story.completedStories + (story.completedStories === 1 ? ' story' : ' stories') + ' completed.' : 'Cottage progress saved.')
      + ' This save has no question scores.';
  }

  function summarizeMathBackpack(pm, sourceName) {
    if (!pm || typeof pm !== 'object' || pm.kind !== 'alloflow-math-pathway-backpack') return null;
    var mastered = 0;
    if (pm.milestones && typeof pm.milestones === 'object') {
      Object.keys(pm.milestones).forEach(function (k) {
        if (own(pm.milestones, k) && pm.milestones[k] && pm.milestones[k].mastered) mastered += 1;
      });
    }
    var step = Math.max(1, Math.min(20, Math.round(Number(pm.currentStep) || 1)));
    var history = mathPathwayItems(pm, true).filter(function (it) { return it.attempted && !it.practice; });
    var attempted = history.length;
    var correct = history.filter(function (it) { return it.correct; }).length;
    var firstTry = history.filter(function (it) { return it.firstTry; }).length;
    var weeklyMinutes = sumWeeklyLogMinutes(pm.weeklyLog);
    var activeMinutes = Math.max(0, Math.round((Number(pm.activeSeconds) || 0) / 60));
    var dueReviewCount = countDueRetention(pm.skillRetention);
    var needsTeacherCount = Array.isArray(pm.needsTeacherQueue)
      ? pm.needsTeacherQueue.filter(function (a) { return a && !a.resolved; }).length : 0;
    return {
      source: 'backpack',
      sourceFile: cleanText(sourceName, 120),
      learnerCode: cleanText(pm.learnerCode, 60),
      currentStep: step,
      masteredCount: mastered,
      attempted: attempted,
      correct: correct,
      firstTry: firstTry,
      firstTryPct: attempted > 0 ? clampPct(Math.round((firstTry / attempted) * 100)) : null,
      weeklyMinutes: weeklyMinutes,
      activeMinutes: activeMinutes,
      dueReviewCount: dueReviewCount,
      needsTeacherCount: needsTeacherCount,
      sessionCount: 1,
      dateLabel: '',
    };
  }

  function normalizeDroppedBackpack(parsed, sourceName) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    var extNorm = null;
    try {
      var sh = (root && root.AlloStudioHelpers) || (typeof window !== 'undefined' && window && window.AlloStudioHelpers);
      if (sh && typeof sh.normalizeBackpack === 'function') extNorm = sh.normalizeBackpack(parsed, sourceName);
    } catch (_) { extNorm = null; }

    if (parsed.kind === 'alloflow-math-pathway-backpack') {
      var mSnap = summarizeMathBackpack(parsed, sourceName);
      return mSnap ? { domain: 'math', kind: parsed.kind, snapshot: mSnap, normalized: extNorm } : null;
    }

    if (parsed.kind === 'alloflow-reading-pathway-backpack' || parsed.kind === 'alloflow-pathway-backpack') {
      return { domain: 'reading', kind: parsed.kind, session: readingPathwaySession(parsed, sourceName), normalized: extNorm };
    }

    if (parsed.kind === 'alloflow-story-trail-cottage-save') {
      var cot = (parsed.cottage && typeof parsed.cottage === 'object') ? parsed.cottage : parsed;
      var day = Math.max(1, Math.round(Number((extNorm && extNorm.day) || cot.day) || 1));
      var sLearner = cleanText((extNorm && extNorm.learnerCode) || cot.learnerCode || parsed.learnerCode, 60);
      var sDate = cleanText((parsed.exportedAt || '').slice(0, 10), 20);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(sDate) && cot.weeklyLog && typeof cot.weeklyLog === 'object') {
        var sDates = Object.keys(cot.weeklyLog).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }).sort();
        if (sDates.length) sDate = sDates[sDates.length - 1];
      }
      var stories = Array.isArray(cot.completedStories) ? cot.completedStories : [];
      var unlocked = Array.isArray(cot.unlockedIds) ? cot.unlockedIds : [];
      // A cottage save records completed stories, but has no question attempts.
      var stSession = {
        sessionId: 'story-trail-cottage-' + (sLearner ? sLearner.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) : 'reader') + '-d' + day + '-' + stories.length + '-' + unlocked.length,
        learner: sLearner,
        title: 'Wordwright\u2019s Cottage Save (Day ' + day + ')',
        packetId: 'story-trail-phonics-day-' + day,
        trailSubject: 'phonics',
        trailStep: 0,
        mode: 'practice',
        date: sDate,
        activeS: Math.max(0, Math.round(Number((extNorm && extNorm.activeSeconds) || cot.activeSeconds) || 0)),
        sourceFile: cleanText(sourceName, 120),
        items: [],
        summary: {
          done: stories.length, given: stories.length, attempted: 0, correct: 0, firstTry: 0,
          accuracyPct: null, firstTryPct: null,
        },
      };
      return { domain: 'reading', kind: parsed.kind, session: stSession, normalized: extNorm };
    }

    return null;
  }

  function summarizeMathResultSession(s, sourceName) {
    if (!isGuidedMathPathwaySession(s)) return null;
    var items = (Array.isArray(s.items) ? s.items : []).filter(function (it) {
      return it && typeof it === 'object' && it.attempted !== false && it.practice !== true && it.scored !== false;
    });
    var attempted = items.length || Math.max(0, Math.round(finiteNum(s.summary && s.summary.attempted) || 0));
    var correct = items.length
      ? items.filter(function (it) { return it.correct === true; }).length
      : Math.max(0, Math.round(finiteNum(s.summary && s.summary.correct) || 0));
    var firstTry = items.length
      ? items.filter(function (it) { return it.correct === true && it.firstTry === true; }).length
      : Math.max(0, Math.round(finiteNum(s.summary && s.summary.firstTry) || 0));
    var activeSec = finiteNum(s.activeS) !== null ? Math.max(0, Number(s.activeS))
      : (finiteNum(s.durationS) !== null ? Math.max(0, Number(s.durationS)) : 0);
    return {
      source: 'results',
      sourceFile: cleanText(sourceName || s.sourceFile, 120),
      learnerCode: cleanText(s.learner, 60),
      currentStep: extractMathStepFromSession(s) || 1,
      masteredCount: 0,
      attempted: attempted,
      correct: correct,
      firstTry: firstTry,
      firstTryPct: attempted > 0 ? clampPct(Math.round((firstTry / attempted) * 100)) : null,
      weeklyMinutes: 0,
      activeMinutes: Math.max(0, Math.round(activeSec / 60)),
      dueReviewCount: 0,
      needsTeacherCount: 0,
      sessionCount: 1,
      dateLabel: cleanText(s.date, 20),
    };
  }

  function mergeMathSnapshots(prev, next) {
    if (!next) return prev || null;
    if (!prev) return Object.assign({}, next);
    if (next.source === 'backpack' && prev.source !== 'backpack') {
      return Object.assign({}, next, {
        sessionCount: (prev.sessionCount || 0) + 1,
        dateLabel: next.dateLabel || prev.dateLabel || '',
      });
    }
    var attempted = (prev.attempted || 0) + (next.attempted || 0);
    var correct = (prev.correct || 0) + (next.correct || 0);
    var firstTry = (prev.firstTry || 0) + (next.firstTry || 0);
    return {
      source: prev.source === 'backpack' || next.source === 'backpack' ? 'backpack' : 'results',
      sourceFile: next.sourceFile || prev.sourceFile || '',
      learnerCode: next.learnerCode || prev.learnerCode || '',
      currentStep: Math.max(prev.currentStep || 1, next.currentStep || 1),
      masteredCount: Math.max(prev.masteredCount || 0, next.masteredCount || 0),
      attempted: attempted,
      correct: correct,
      firstTry: firstTry,
      firstTryPct: attempted > 0 ? clampPct(Math.round((firstTry / attempted) * 100)) : null,
      weeklyMinutes: Math.max(prev.weeklyMinutes || 0, next.weeklyMinutes || 0),
      activeMinutes: prev.source === 'backpack' || next.source === 'backpack'
        ? Math.max(prev.activeMinutes || 0, next.activeMinutes || 0)
        : ((prev.activeMinutes || 0) + (next.activeMinutes || 0)),
      dueReviewCount: Math.max(prev.dueReviewCount || 0, next.dueReviewCount || 0),
      needsTeacherCount: Math.max(prev.needsTeacherCount || 0, next.needsTeacherCount || 0),
      sessionCount: (prev.sessionCount || 0) + (next.sessionCount || 1),
      dateLabel: next.dateLabel || prev.dateLabel || '',
    };
  }

  function compactSession(s, opts) {
    if (!s || typeof s !== 'object') return null;
    if (mathSession(s) && !(opts && opts.allowMath)) return null;
    var sid = cleanText(s.sessionId, 64);
    if (!sid) return null;
    var items = (Array.isArray(s.items) ? s.items : []).slice(0, MAX_COMPACT_ITEMS).map(function (it) {
      if (!it || typeof it !== 'object') return null;
      var act = cleanText(it.activity, 48);
      var supMap = parseSupportsMap(it.supports);
      var supParts = [];
      ['rule_card_used', 'rulecard', 'lookback_used', 'lookback', 'hint', 'math_hint', 'strategy_hint', 'worked_example', 'step_hint', 'step_down_rescue', 'guided_rescue_pass', 'rescue_transfer_pass', 'active_highlight', 'vocab_glossary', 'vocab_preview', 'signal_words', 'comp_strategy', 'evidence_filter', 'organizer_tip', 'syllable_strategy', 'affix_key', 'punct_test', 'connector_guide', 'revision_check', 'click_to_cite', 'mentor_example', 'cognate_bridge', 'grammar_ref', 'clause_helper', 'readaloud', 'focus_paragraph', 'model_viewed'].forEach(function (k) {
        if (supMap[k] > 0) supParts.push(k + ':' + supMap[k]);
      });
      ['firmup', 'model', 'buildsupport', 'audio', 'clue_requested', 'listen_requested'].forEach(function (key) {
        if (supMap[key] > 0) supParts.push(key + ':' + supMap[key]);
      });
      Object.keys(supMap).forEach(function (dk) {
        if (dk.indexOf('diag_') === 0 && supMap[dk] > 0) supParts.push(dk + ':' + supMap[dk]);
      });
      var out = {
        itemId: cleanText(it.itemId, 64),
        activity: act,
        word: cleanText(it.word, 48),
        target: cleanText(it.target || it.sound || it.missedSound, 80),
        correct: it.correct === true,
        firstTry: it.correct === true && it.firstTry === true,
        practice: it.practice === true || it.scored === false,
        attempted: it.attempted !== false,
        tries: Math.min(99, Math.max(0, Math.round(finiteNum(it.tries) || 0))),
        timeMs: Math.max(0, Math.round(finiteNum(it.timeMs) || 0)),
        supports: supParts.join(';'),
      };
      if (act === 'pathway_step' || act === 'pathway_needs_teacher') {
        out.helpLevel = Math.min(2, Math.max(0, Number(it.helpLevel || it.help_level) || 0));
        if (cleanText(it.teachKind || it.teach_kind, 24).toLowerCase() === 'needs_teacher') {
          out.teachKind = 'needs_teacher';
        }
      }
      if ((act === 'hs_placement_summary' || act === 'math_placement_summary' || act === 'comp_reflect') && Array.isArray(it.responses) && it.responses.length) {
        out.responses = [cleanText(it.responses[it.responses.length - 1], 260)];
      }
      return out;
    }).filter(Boolean);

    var isMathSess = mathSession(s);
    var maxStepCap = isMathSess ? 20 : 16;
    var compact = {
      sessionId: sid,
      learner: cleanText(s.learner, 60),
      title: cleanText(s.title, 80) || cleanText(s.packetId, 80) || 'Reading session',
      packetId: cleanText(s.packetId, 80),
      packetVersion: cleanText(s.packetVersion, 40),
      trailStep: Number.isInteger(s.trailStep) && s.trailStep >= 1 && s.trailStep <= maxStepCap ? s.trailStep : 0,
      pathwayStep: Number.isInteger(s.pathwayStep) && s.pathwayStep >= 1 && s.pathwayStep <= maxStepCap ? s.pathwayStep : 0,
      trailSubject: s.trailSubject === 'phonics' || s.trailSubject === 'vocab' || s.trailSubject === 'math' ? s.trailSubject : '',
      mode: s.mode === 'probe' ? 'probe' : 'practice',
      measure: cleanText(s.measure, 48),
      date: cleanText(s.date, 20),
      dateFromFile: s.dateFromFile === true,
      start: Math.max(0, Math.round(finiteNum(s.start) || 0)),
      durationS: finiteNum(s.durationS) !== null ? Math.max(0, Math.round(Number(s.durationS))) : null,
      activeS: finiteNum(s.activeS) !== null ? Math.max(0, Math.round(Number(s.activeS))) : null,
      sourceFile: cleanText(s.sourceFile, 120),
      summary: s.summary && typeof s.summary === 'object' ? {
        done: Math.max(0, Math.round(finiteNum(s.summary.done) || 0)),
        given: Math.max(0, Math.round(finiteNum(s.summary.given) || 0)),
        attempted: Math.max(0, Math.round(finiteNum(s.summary.attempted) || 0)),
        correct: Math.max(0, Math.round(finiteNum(s.summary.correct) || 0)),
        firstTry: Math.max(0, Math.round(finiteNum(s.summary.firstTry) || 0)),
        accuracyPct: finiteNum(s.summary.accuracyPct) !== null ? clampPct(s.summary.accuracyPct) : null,
        firstTryPct: finiteNum(s.summary.firstTryPct) !== null ? clampPct(s.summary.firstTryPct) : null,
      } : null,
      score: s.score && typeof s.score === 'object' ? {
        measure: cleanText(s.score.measure, 48),
        score: finiteNum(s.score.score),
        unit: cleanText(s.score.unit, 40),
        itemsCorrect: Math.max(0, Math.round(finiteNum(s.score.itemsCorrect) || 0)),
        itemsAttempted: Math.max(0, Math.round(finiteNum(s.score.itemsAttempted) || 0)),
        elapsedS: finiteNum(s.score.elapsedS) !== null ? Math.max(0, Math.round(Number(s.score.elapsedS))) : null,
      } : null,
      mazeNet: s.mazeNet && typeof s.mazeNet === 'object' ? {
        correct: Math.max(0, Math.round(finiteNum(s.mazeNet.correct) || 0)),
        incorrect: Math.max(0, Math.round(finiteNum(s.mazeNet.incorrect) || 0)),
        net: Math.max(0, Math.round(finiteNum(s.mazeNet.net) || 0)),
      } : null,
      mazeCeiling: !!s.mazeCeiling,
      items: items,
    };
    // An opt-in summary may predate the scoring corrections. Recompute the
    // notices on import AND restore with the same reader used for class files.
    // Do not copy warning text from stored files or add raw answers to notices.
    var reader = root && root.AlloPacketResults;
    if (!reader && typeof require === 'function') reader = require('./packets_runtime/packets_results_reader.js');
    if (reader && reader.cleanSession && (s.pathwayEvidence || items.some(function (it) {
      return /^(?:comp_|morph_meaning|hs_placement_|pathway_)/.test(it.activity);
    }))) {
      var checked = reader.cleanSession(Object.assign({}, compact, { pathwayEvidence: s.pathwayEvidence }));
      if (checked && checked.pathwayEvidence) compact.pathwayEvidence = checked.pathwayEvidence;
      if (checked && checked.readingReview) {
        compact.readingReview = checked.readingReview;
        checked.items.forEach(function (row, index) {
          if (row.provisional && items[index]) {
            items[index].practice = true;
            items[index].provisional = true;
          }
        });
        compact.summary = checked.summary;
      }
    }
    if (isMathSess) compact.domain = 'math';
    if (s.domain === 'typing' || s.activity === 'typing_practice') {
      compact.domain = 'typing';
      compact.activity = 'typing_practice';
      compact.finishedLocal = cleanText(s.finishedLocal || s.at || s.date, 40);
      var metrics = s.typingMetrics;
      if (metrics && typeof metrics === 'object') {
        compact.typingMetrics = {
          wpm: Math.max(0, Math.round(finiteNum(metrics.wpm) || 0)),
          accuracyPct: clampPct(finiteNum(metrics.accuracyPct) || 0),
          masteryLevel: Math.max(0, Math.round(finiteNum(metrics.masteryLevel) || 0)),
          tierLabel: cleanText(metrics.tierLabel, 48),
          metricComparable: canCompareSpeed(metrics),
          accommodationsUsed: Array.isArray(metrics.accommodationsUsed) ? metrics.accommodationsUsed.slice(0, 12).map(function (v) { return cleanText(v, 40); }) : [],
          slowestKeys: Array.isArray(metrics.slowestKeys) ? metrics.slowestKeys.slice(0, 8).filter(Boolean).map(function (sk) {
            return { key: cleanText(sk.key, 8), medianMs: Math.max(0, Math.round(finiteNum(sk.medianMs) || 0)) };
          }) : [],
        };
      }
    }
    if (s.domain === 'stem') compact.domain = 'stem';
    var capSteps = cleanPathwayStepList(s.capstoneCompletedSteps, maxStepCap);
    if (capSteps.length) compact.capstoneCompletedSteps = capSteps;
    var bookSteps = cleanPathwayStepList(s.miniBooksCompleted, 16);
    if (bookSteps.length) compact.miniBooksCompleted = bookSteps;
    var alerts = cleanPathwayAlerts(s.needsTeacherAlerts, compact.pathwayStep || 1, maxStepCap);
    if (alerts.length) compact.needsTeacherAlerts = alerts;
    if (!isMathSess) {
      var oralList = cleanOralChecks(s.oralChecks);
      if (oralList.length) compact.oralChecks = oralList;
    }
    return compact;
  }

  function isMathTrackableSession(s) {
    if (!s || typeof s !== 'object') return false;
    var m = cleanText(s.measure, 48).toLowerCase();
    if (s.trailSubject === 'math' || /^story-trail-math(?:-|$)/i.test(String(s.packetId || ''))) return true;
    if (m === 'guided_math_pathway' || m === 'hs_math_placement' || m === 'math_secondary_items'
      || m === 'math_dcpm' || m === 'math_items' || m === 'missing_number' || m === 'quantity_discrimination') {
      return true;
    }
    var pid = cleanText(s.packetId, 80).toLowerCase();
    if (/^(?:ms_(?:rat|alg|geo)_u|math-placement|math-secondary|math-studio|guided-math-pathway)/.test(pid)) return true;
    var items = Array.isArray(s.items) ? s.items : [];
    return items.some(function (it) {
      return !!(it && classifyMathStrand(it, s));
    });
  }

  function compactStoredSession(s) {
    return compactSession(s, { allowMath: isMathTrackableSession(s) });
  }

  function computeWeeklyMinutes(rawSessions, goalMin, now) {
    var input = Array.isArray(rawSessions) ? rawSessions : [];
    var goal = normalizeGoalMinutes(goalMin);
    var byId = Object.create(null);
    var sessions = [];
    input.forEach(function (s, idx) {
      if (!s || typeof s !== 'object' || mathSession(s) || s.domain === 'typing' || s.domain === 'stem') return;
      var sid = cleanText(s.sessionId, 64) || ('session-' + idx);
      if (own(byId, sid)) return;
      byId[sid] = true;
      sessions.push(s);
    });

    var totalSeconds = 0;
    var dayEnd = localDayMs(now == null ? new Date() : new Date(now));
    var dayStart = dayEnd - 6 * DAY_MS;
    var weeklySeconds = 0, weeklySessionCount = 0, undated = 0, future = 0;
    sessions.forEach(function (s) {
      var sec = sessionActiveSeconds(s);
      totalSeconds += sec;
      var dayMs = sessionDayUtcMs(s);
      if (dayMs === null) { undated++; return; }
      if (dayMs > dayEnd) { future++; return; }
      if (dayMs >= dayStart) {
        weeklySeconds += sec;
        weeklySessionCount++;
      }
    });
    var known = !sessions.length || undated + future < sessions.length;
    var windowStartDate = isoFromUtcMs(dayStart);
    var windowEndDate = isoFromUtcMs(dayEnd);
    var windowLabel = formatDate(windowStartDate) + ' – ' + formatDate(windowEndDate);
    var weeklyMinutes = Math.floor(weeklySeconds / 60);
    var totalMinutes = totalSeconds > 0 ? Math.max(1, Math.round(totalSeconds / 60)) : 0;
    var rawPct = Math.round(weeklySeconds * 100 / (goal * 60));
    var met = known && weeklySeconds >= goal * 60;
    var pct = met ? 100 : Math.min(99, rawPct);
    var remainingMinutes = Math.max(0, goal - weeklyMinutes);
    var ariaLabel = !known ? 'Weekly reading time unavailable. Check the dates on the original results.' :
      weeklyMinutes + ' of ' + goal + ' weekly reading minutes completed' + (met ? ' (weekly goal met)' : '');

    return {
      goalMin: goal,
      known: known, undated: undated, future: future,
      weeklySeconds: known ? weeklySeconds : null,
      weeklyMinutes: known ? weeklyMinutes : null,
      weeklyMinutesLabel: known ? (weeklySeconds > 0 && weeklySeconds < 60 ? '< 1 min' : weeklyMinutes + ' min') : 'Unknown',
      weeklySessionCount: weeklySessionCount,
      totalSeconds: totalSeconds,
      totalMinutes: totalMinutes,
      totalMinutesLabel: formatMinutes(totalSeconds),
      pct: pct,
      rawPct: rawPct,
      met: met,
      remainingMinutes: known ? remainingMinutes : null,
      windowStartDate: windowStartDate,
      windowEndDate: windowEndDate,
      windowLabel: windowLabel,
      ariaLabel: ariaLabel,
    };
  }

  function computeMathWeeklyMinutes(rawSessions) {
    var input = Array.isArray(rawSessions) ? rawSessions : [];
    var byId = Object.create(null);
    var sessions = [];
    input.forEach(function (s, idx) {
      if (!s || typeof s !== 'object' || !mathSession(s)) return;
      var sid = cleanText(s.sessionId, 64) || ('math-session-' + idx);
      if (own(byId, sid)) return;
      byId[sid] = true;
      sessions.push(s);
    });

    var totalSeconds = 0;
    var maxDayMs = null;
    var records = sessions.map(function (s) {
      var sec = sessionActiveSeconds(s);
      totalSeconds += sec;
      var dayMs = sessionDayUtcMs(s);
      if (dayMs !== null && (maxDayMs === null || dayMs > maxDayMs)) maxDayMs = dayMs;
      return { sec: sec, dayMs: dayMs };
    });

    var weeklySeconds = 0;
    var weeklySessionCount = 0;
    var windowStartDate = '';
    var windowEndDate = '';
    var windowLabel = 'Latest 7-day window';

    if (maxDayMs !== null) {
      var windowStartMs = maxDayMs - (6 * DAY_MS);
      windowStartDate = isoFromUtcMs(windowStartMs);
      windowEndDate = isoFromUtcMs(maxDayMs);
      windowLabel = formatDate(windowStartDate) + ' \u2013 ' + formatDate(windowEndDate);
      records.forEach(function (rec) {
        if (rec.dayMs !== null && rec.dayMs >= windowStartMs && rec.dayMs <= maxDayMs) {
          weeklySeconds += rec.sec;
          weeklySessionCount += 1;
        }
      });
    } else if (records.length) {
      weeklySeconds = totalSeconds;
      weeklySessionCount = records.length;
      windowLabel = 'Logged math sessions';
    }

    var weeklyMinutes = weeklySeconds > 0 ? Math.max(1, Math.round(weeklySeconds / 60)) : 0;
    var totalMinutes = totalSeconds > 0 ? Math.max(1, Math.round(totalSeconds / 60)) : 0;
    return {
      weeklySeconds: weeklySeconds,
      weeklyMinutes: weeklyMinutes,
      weeklyMinutesLabel: formatMinutes(weeklySeconds),
      weeklySessionCount: weeklySessionCount,
      totalSeconds: totalSeconds,
      totalMinutes: totalMinutes,
      totalMinutesLabel: formatMinutes(totalSeconds),
      windowStartDate: windowStartDate,
      windowEndDate: windowEndDate,
      windowLabel: windowLabel,
    };
  }

  function detectMilestones(summary, weeklyOverride) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    var byStrand = (sum && sum.byStrand) || {};
    var snap = (sum && sum.snapshot) || {};
    var weekly = weeklyOverride || snap.weekly || null;
    var earned = [];

    var strandMilestones = [
      ['word_study_morphology', 'word_study_milestone', 'Word Study Milestone'],
      ['grammar_syntax', 'grammar_milestone', 'Grammar Milestone'],
      ['comprehension_strategy', 'comprehension_milestone', 'Comprehension Milestone'],
      ['maze_fluency', 'maze_milestone', 'Maze Fluency Milestone'],
    ];

    strandMilestones.forEach(function (entry) {
      var st = byStrand[entry[0]];
      if (!st || !(st.sessions >= 1)) return;
      var strongMastery = st.firstTryPct !== null && st.firstTryPct >= 85;
      var sixWeeks = st.sessions >= 6;
      if (!strongMastery && !sixWeeks) return;
      var detail = strongMastery
        ? (st.firstTryPct + '% first-try accuracy across ' + countWord(st.sessions, 'session'))
        : (countWord(st.sessions, 'completed session') + ' in ' + st.shortLabel);
      earned.push({
        id: entry[1],
        label: entry[2],
        strand: entry[0],
        detail: detail,
      });
    });

    var gp = sum && (sum.guidedPathway || snap.guidedPathway);
    if (gp && gp.sessions >= 1) {
      var rStep = Math.max(gp.highestStep || 0, gp.latestStep || 0);
      var capCnt = Array.isArray(gp.capstoneCompletedSteps) ? gp.capstoneCompletedSteps.length : 0;
      var bookCnt = Array.isArray(gp.miniBooksCompleted) ? gp.miniBooksCompleted.length : 0;
      if (rStep >= 5 || capCnt >= 1) {
        earned.push({
          id: 'pathway_core_milestone',
          label: 'Core Milestone',
          strand: 'guided_pathway',
          detail: 'Guided Reading Pathway reached Step ' + Math.max(1, rStep) + ' of 16',
        });
      }
      if (rStep >= 11) {
        earned.push({
          id: 'pathway_powerup_milestone',
          label: 'PowerUp Step 11+',
          strand: 'guided_pathway',
          detail: 'PowerUp Reading reached Step ' + rStep + ' of 16',
        });
      }
      if (bookCnt >= 1) {
        earned.push({
          id: 'pathway_minibook_reader',
          label: 'Mini-Book Reader',
          strand: 'guided_pathway',
          detail: countWord(bookCnt, 'decodable mini-book') + ' completed',
        });
      }
      if (capCnt >= 1) {
        earned.push({
          id: 'pathway_story_check',
          label: 'Story Check',
          strand: 'guided_pathway',
          detail: countWord(capCnt, 'story check') + ' completed in Guided Reading',
        });
      }
    }

    var gmp = sum && (sum.guidedMathPathway || snap.guidedMathPathway);
    if (gmp && gmp.sessions >= 1) {
      var mStep = Math.max(gmp.highestStep || 0, gmp.latestStep || 0);
      var mathCapCnt = Array.isArray(gmp.capstoneCompletedSteps) ? gmp.capstoneCompletedSteps.length : 0;
      if (mStep >= 4 || (gmp.items >= 4 && gmp.firstTryPct !== null && gmp.firstTryPct >= 80)) {
        earned.push({
          id: 'math_cra_milestone',
          label: 'Math CRA Milestone',
          strand: 'guided_math_pathway',
          detail: 'Guided Math Pathway reached Step ' + Math.max(1, mStep) + ' of ' + MATH_STEP_COUNT,
        });
      }
      if (mStep >= 11) {
        earned.push({
          id: 'math_bridge_milestone',
          label: 'Math Bridge Step 11+',
          strand: 'guided_math_pathway',
          detail: 'Math Bridge reached Step ' + mStep + ' of ' + MATH_STEP_COUNT,
        });
      }
      if (mStep >= 14) {
        var secMeta = own(MATH_STEP_META, mStep) ? MATH_STEP_META[mStep] : null;
        earned.push({
          id: 'math_secondary_milestone',
          label: 'Secondary Math Milestone',
          strand: 'guided_math_pathway',
          detail: 'Guided Math Pathway reached Step ' + mStep + ' of ' + MATH_STEP_COUNT + (secMeta ? (' (' + secMeta.title + ')') : ''),
        });
      }
      if (mathCapCnt >= 1) {
        earned.push({
          id: 'math_story_check',
          label: 'Math Story Check',
          strand: 'guided_math_pathway',
          detail: countWord(mathCapCnt, 'word-problem story check') + ' completed in Guided Math',
        });
      }
    }

    if (sum && sum.hasMathData && Array.isArray(sum.mathStrandList)) {
      var masteredMath = sum.mathStrandList.filter(function (st) {
        return st && st.sessions >= 1 && st.firstTryPct !== null && st.firstTryPct >= 85;
      });
      if (masteredMath.length) {
        earned.push({
          id: 'math_strand_mastery',
          label: 'Math Strand 85%+ Mastery',
          strand: 'math_strands',
          detail: masteredMath.map(function (st) { return st.shortLabel + ' (' + st.firstTryPct + '%)'; }).join(', '),
        });
      }
    }

    var hasReadingData = Boolean(
      (snap.sessionCount || 0) > 0
      || gp
      || STRAND_ORDER.some(function (k) { return byStrand[k] && byStrand[k].sessions > 0; })
    );
    var hasMathData = Boolean((sum && sum.hasMathData) || gmp || (snap.mathSessionCount || 0) > 0);
    var mathOnly = hasMathData && !hasReadingData;
    var mathWeekly = snap.mathWeekly || null;
    var totalSessions = (snap.sessionCount || 0) + (snap.mathSessionCount || 0);

    if (weekly && weekly.met) {
      earned.push({
        id: 'weekly_goal_met',
        label: 'Weekly Goal Met',
        strand: 'weekly_goal',
        detail: weekly.weeklyMinutes + ' of ' + weekly.goalMin + ' weekly reading minutes completed',
      });
    } else if (mathOnly && mathWeekly) {
      var mathGoalMin = normalizePresetGoal((weekly && weekly.goalMin) || DEFAULT_WEEKLY_GOAL_MIN);
      if (mathGoalMin > 0 && mathWeekly.weeklyMinutes >= mathGoalMin) {
        earned.push({
          id: 'weekly_goal_met',
          label: 'Weekly Goal Met',
          strand: 'weekly_goal',
          detail: mathWeekly.weeklyMinutes + ' of ' + mathGoalMin + ' weekly math practice minutes completed',
        });
      }
    }

    var trackSessions = mathOnly ? totalSessions : (snap.sessionCount || 0);
    if (trackSessions >= 6) {
      var trackUnit = mathOnly ? 'completed math session' : 'completed reading session';
      earned.push({
        id: 'track_six_weeks',
        label: mathOnly ? 'Six Math Sessions' : 'Six Reading Sessions',
        strand: 'track',
        detail: countWord(trackSessions, trackUnit) + ' logged',
      });
    }

    if (!earned.length && (mathOnly ? totalSessions >= 1 : (snap.sessionCount || 0) >= 1)) {
      if (mathOnly) {
        earned.push({
          id: 'math_routine_started',
          label: 'Math Routine Started',
          strand: 'routine',
          detail: countWord(totalSessions, 'math session') + ' logged',
        });
      } else {
        earned.push({
          id: 'reading_routine_started',
          label: hasMathData ? 'Practice Routine Started' : 'Reading Routine Started',
          strand: 'routine',
          detail: countWord(hasMathData ? totalSessions : snap.sessionCount, hasMathData ? 'practice session' : 'reading session') + ' logged',
        });
      }
    }

    return earned;
  }

  var PORTFOLIO_LANG_ORDER = ['en', 'es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var PORTFOLIO_LANG_META = {
    en: { name: 'English', nativeName: 'English', rtl: false, kicker: 'Informal Self-Paced Reading Practice Summary', title: 'Reading Progress Certificate', unifiedTitle: 'Unified Student Learning Portfolio', preparedFor: 'Prepared for', sessions: 'Sessions Completed', activeTime: 'Active Reading Time', days: 'Practice Days', weeklyGoal: 'Weekly Goal', milestones: 'Completed Skill Milestones', strands: 'Reading Strand Summary', mathHeading: 'Guided Math Pathway Snapshot', storyHeading: 'Story Trail Highlights', openPacketsHeading: 'Saved Practice File Wins', agencyHeading: 'Practice Reflection & Focus Goal', dateLabel: 'Date', initialsLabel: 'Student / Mentor Initials', footer: 'Informal Self-Paced Reading Practice Summary \u2014 for personal reading reflection only; not a standardized test, school grade, or official credential. Generated offline in your browser with nothing uploaded.' },
    es: { name: 'Spanish', nativeName: 'Espa\u00f1ol', rtl: false, kicker: 'Resumen informal de pr\u00e1ctica autodirigida', title: 'Portafolio de Progreso del Estudiante', unifiedTitle: 'Portafolio Unificado de Aprendizaje', preparedFor: 'Preparado para', sessions: 'Sesiones completadas', activeTime: 'Tiempo activo de lectura', days: 'D\u00edas de pr\u00e1ctica', weeklyGoal: 'Meta semanal', milestones: 'Logros de pr\u00e1ctica completados', strands: 'Resumen por \u00e1rea de lectura', mathHeading: 'Resumen de Ruta de Matem\u00e1ticas Guiadas', storyHeading: 'Destacados de Sendero de Cuentos', openPacketsHeading: 'Archivos de pr\u00e1ctica guardados', agencyHeading: 'Reflexi\u00f3n y meta de enfoque', dateLabel: 'Fecha', initialsLabel: 'Iniciales del estudiante / mentor', footer: 'Resumen informal de pr\u00e1ctica autodirigida \u2014 solo para reflexi\u00f3n personal; no es una prueba estandarizada ni calificaci\u00f3n escolar. Generado sin conexi\u00f3n en su navegador.' },
    pt: { name: 'Portuguese', nativeName: 'Portugu\u00eas', rtl: false, kicker: 'Resumo informal de pr\u00e1tica autodirigida', title: 'Portf\u00f3lio de Progresso do Estudante', unifiedTitle: 'Portf\u00f3lio Unificado de Aprendizagem', preparedFor: 'Preparado para', sessions: 'Sess\u00f5es conclu\u00eddas', activeTime: 'Tempo ativo de leitura', days: 'Dias de pr\u00e1tica', weeklyGoal: 'Meta semanal', milestones: 'Marcos de pr\u00e1tica conclu\u00eddos', strands: 'Resumo por eixo de leitura', mathHeading: 'Resumo da Trilha de Matem\u00e1tica Guiada', storyHeading: 'Destaques da Trilha de Hist\u00f3rias', openPacketsHeading: 'Arquivos de pr\u00e1tica salvos', agencyHeading: 'Reflex\u00e3o e meta de foco', dateLabel: 'Data', initialsLabel: 'Iniciais do estudante / mentor', footer: 'Resumo informal de pr\u00e1tica autodirigida \u2014 apenas para reflex\u00e3o pessoal; n\u00e3o \u00e9 um teste padronizado nem nota escolar. Gerado offline no navegador.' },
    fr: { name: 'French', nativeName: 'Fran\u00e7ais', rtl: false, kicker: 'R\u00e9sum\u00e9 informel de pratique autonome', title: 'Portfolio de progr\u00e8s de l\u2019\u00e9l\u00e8ve', unifiedTitle: 'Portfolio unifi\u00e9 d\u2019apprentissage', preparedFor: 'Pr\u00e9par\u00e9 pour', sessions: 'S\u00e9ances termin\u00e9es', activeTime: 'Temps actif de lecture', days: 'Jours de pratique', weeklyGoal: 'Objectif hebdomadaire', milestones: '\u00c9tapes de pratique accomplies', strands: 'R\u00e9sum\u00e9 par domaine de lecture', mathHeading: 'Aper\u00e7u du parcours de math\u00e9matiques', storyHeading: 'Points forts du Sentier des histoires', openPacketsHeading: 'Fichiers de pratique enregistr\u00e9s', agencyHeading: 'R\u00e9flexion et objectif de pratique', dateLabel: 'Date', initialsLabel: 'Initiales \u00e9l\u00e8ve / mentor', footer: 'R\u00e9sum\u00e9 informel de pratique autonome \u2014 pour r\u00e9flexion personnelle uniquement; ni test standardis\u00e9 ni note scolaire. G\u00e9n\u00e9r\u00e9 hors ligne dans le navigateur.' },
    ar: { name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', rtl: true, kicker: '\u0645\u0644\u062e\u0635 \u062a\u062f\u0631\u064a\u0628 \u0630\u0627\u062a\u064a \u063a\u064a\u0631 \u0631\u0633\u0645\u064a', title: '\u0645\u0644\u0641 \u062a\u0642\u062f\u0645 \u0627\u0644\u0637\u0627\u0644\u0628', unifiedTitle: '\u0645\u0644\u0641 \u0627\u0644\u062a\u0639\u0644\u0645 \u0627\u0644\u0645\u0648\u062d\u062f \u0644\u0644\u0637\u0627\u0644\u0628', preparedFor: '\u0623\u064f\u0639\u062f\u0651 \u0644\u0640', sessions: '\u0627\u0644\u062c\u0644\u0633\u0627\u062a \u0627\u0644\u0645\u0643\u062a\u0645\u0644\u0629', activeTime: '\u0648\u0642\u062a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0646\u0634\u0637', days: '\u0623\u064a\u0627\u0645 \u0627\u0644\u062a\u062f\u0631\u064a\u0628', weeklyGoal: '\u0627\u0644\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064a', milestones: '\u0625\u0646\u062c\u0627\u0632\u0627\u062a \u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a', strands: '\u0645\u0644\u062e\u0635 \u0645\u062d\u0627\u0648\u0631 \u0627\u0644\u0642\u0631\u0627\u0621\u0629', mathHeading: '\u0645\u0644\u062e\u0635 \u0645\u0633\u0627\u0631 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u0627\u0644\u0645\u0648\u062c\u0647\u0629', storyHeading: '\u0623\u0628\u0631\u0632 \u0645\u062d\u0637\u0627\u062a \u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0635\u0635', openPacketsHeading: '\u0645\u0644\u0641\u0627\u062a \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u062d\u0641\u0648\u0638\u0629', agencyHeading: '\u062a\u0623\u0645\u0644 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0648\u0647\u062f\u0641 \u0627\u0644\u062a\u0631\u0643\u064a\u0632', dateLabel: '\u0627\u0644\u062a\u0627\u0631\u064a\u062e', initialsLabel: '\u062a\u0648\u0642\u064a\u0639 \u0627\u0644\u0637\u0627\u0644\u0628 / \u0627\u0644\u0645\u0631\u0634\u062f', footer: '\u0645\u0644\u062e\u0635 \u062a\u062f\u0631\u064a\u0628 \u0630\u0627\u062a\u064a \u063a\u064a\u0631 \u0631\u0633\u0645\u064a \u2014 \u0644\u0644\u0645\u0631\u0627\u062c\u0639\u0629 \u0627\u0644\u0634\u062e\u0635\u064a\u0629 \u0641\u0642\u0637\u060c \u0648\u0644\u064a\u0633 \u0627\u062e\u062a\u0628\u0627\u0631\u064b\u0627 \u0645\u0639\u064a\u0627\u0631\u064a\u064b\u0627 \u0623\u0648 \u062f\u0631\u062c\u0629 \u0645\u062f\u0631\u0633\u064a\u0629.' },
    vi: { name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', rtl: false, kicker: 'T\u00f3m t\u1eaft luy\u1ec7n t\u1eadp t\u1ef1 h\u1ecdc kh\u00f4ng ch\u00ednh th\u1ee9c', title: 'H\u1ed3 s\u01a1 ti\u1ebfn b\u1ed9 h\u1ecdc t\u1eadp', unifiedTitle: 'H\u1ed3 s\u01a1 h\u1ecdc t\u1eadp t\u1ed5ng h\u1ee3p c\u1ee7a h\u1ecdc sinh', preparedFor: 'D\u00e0nh cho', sessions: 'Bu\u1ed5i \u0111\u00e3 ho\u00e0n th\u00e0nh', activeTime: 'Th\u1eddi gian \u0111\u1ecdc ch\u1ee7 \u0111\u1ed9ng', days: 'Ng\u00e0y luy\u1ec7n t\u1eadp', weeklyGoal: 'M\u1ee5c ti\u00eau tu\u1ea7n', milestones: 'C\u1ed9t m\u1ed1c k\u1ef9 n\u0103ng \u0111\u00e3 \u0111\u1ea1t', strands: 'T\u00f3m t\u1eaft c\u00e1c m\u1ea3ng \u0111\u1ecdc', mathHeading: 'L\u1ed9 tr\u00ecnh To\u00e1n c\u00f3 h\u01b0\u1edbng d\u1eabn', storyHeading: '\u0110i\u1ec3m n\u1ed5i b\u1eadt H\u00e0nh tr\u00ecnh Truy\u1ec7n', openPacketsHeading: 'T\u1ec7p luy\u1ec7n t\u1eadp \u0111\u00e3 l\u01b0u', agencyHeading: 'T\u1ef1 nh\u1eadn x\u00e9t v\u00e0 m\u1ee5c ti\u00eau t\u1eadp trung', dateLabel: 'Ng\u00e0y', initialsLabel: 'Ch\u1eef k\u00fd h\u1ecdc sinh / ng\u01b0\u1eddi h\u01b0\u1edbng d\u1eabn', footer: 'T\u00f3m t\u1eaft luy\u1ec7n t\u1eadp kh\u00f4ng ch\u00ednh th\u1ee9c \u2014 ch\u1ec9 d\u00f9ng \u0111\u1ec3 t\u1ef1 theo d\u00f5i, kh\u00f4ng ph\u1ea3i b\u00e0i ki\u1ec3m tra chu\u1ea9n h\u00f3a hay \u0111i\u1ec3m s\u1ed1.' },
    zh: { name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', rtl: false, kicker: '\u975e\u6b63\u5f0f\u81ea\u4e3b\u7ec3\u4e60\u6458\u8981', title: '\u5b66\u751f\u5b66\u4e60\u8fdb\u5c55\u6863\u6848', unifiedTitle: '\u5b66\u751f\u7efc\u5408\u5b66\u4e60\u6210\u957f\u6863\u6848', preparedFor: '\u5b66\u751f', sessions: '\u5df2\u5b8c\u6210\u7ec3\u4e60', activeTime: '\u6709\u6548\u9605\u8bfb\u65f6\u957f', days: '\u7ec3\u4e60\u5929\u6570', weeklyGoal: '\u6bcf\u5468\u76ee\u6807', milestones: '\u5df2\u5b8c\u6210\u6280\u80fd\u91cc\u7a0b\u7891', strands: '\u9605\u8bfb\u6a21\u5757\u6458\u8981', mathHeading: '\u5f15\u5bfc\u6570\u5b66\u8def\u7ebf\u5feb\u7167', storyHeading: '\u6545\u4e8b\u4e4b\u65c5\u4eae\u70b9', openPacketsHeading: '\u5df2\u4fdd\u5b58\u7684\u7ec3\u4e60\u6587\u4ef6', agencyHeading: '\u7ec3\u4e60\u53cd\u601d\u4e0e\u4e13\u6ce8\u76ee\u6807', dateLabel: '\u65e5\u671f', initialsLabel: '\u5b66\u751f / \u5bfc\u5e08\u7b7e\u540d', footer: '\u975e\u6b63\u5f0f\u81ea\u4e3b\u7ec3\u4e60\u6458\u8981 \u2014 \u4ec5\u4f9b\u4e2a\u4eba\u5b66\u4e60\u53cd\u601d\uff0c\u975e\u6807\u51c6\u5316\u6d4b\u8bd5\u6216\u5b66\u6821\u6210\u7ee9\u3002' },
    so: { name: 'Somali', nativeName: 'Soomaali', rtl: false, kicker: 'Soo koobidda tababarka waxbarashada ee aan rasmiga ahayn', title: 'Faylka Horumarka Ardayga', unifiedTitle: 'Faylka Waxbarashada ee Midaysan', preparedFor: 'Waxaa loo diyaariyay', sessions: 'Fadhiyada la dhammeeyay', activeTime: 'Waqtiga akhriska', days: 'Maalmaha tababarka', weeklyGoal: 'Hadafka toddobaadka', milestones: 'Guulaha xirfadaha', strands: 'Soo koobidda qeybaha akhriska', mathHeading: 'Waddada Xisaabta la Hago', storyHeading: 'Waddada Sheekada', openPacketsHeading: 'Faylasha tababarka ee la keydiyay', agencyHeading: 'Dib-u-milicsiga iyo hadafka diiradda', dateLabel: 'Taariikhda', initialsLabel: 'Saxiixa ardayga / macallinka', footer: 'Soo koobid tababar aan rasmi ahayn \u2014 loogu talagalay dib-u-milicsi shaqsi ah; ma aha imtixaan rasmi ah ama darajo dugsi.' },
    ht: { name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', rtl: false, kicker: 'Rezime pratik endepandan enf\u00f2m\u00e8l', title: 'P\u00f2tfolyo Pwogr\u00e8 El\u00e8v', unifiedTitle: 'P\u00f2tfolyo Aprantisaj Inifye', preparedFor: 'Prepare pou', sessions: 'Sesyon ki fini', activeTime: 'Tan lekti aktif', days: 'Jou pratik', weeklyGoal: 'Objektif sem\u00e8n nan', milestones: 'Etap konpetans ki fini', strands: 'Rezime dom\u00e8n lekti', mathHeading: 'Ap\u00e8si Chemen Matematik Gide', storyHeading: 'Pwen f\u00f2 Santye Istwa', openPacketsHeading: 'Fichye pratik ki sove', agencyHeading: 'Refleksyon ak objektif konsantrasyon', dateLabel: 'Dat', initialsLabel: 'Inisyal el\u00e8v / konseye', footer: 'Rezime pratik enf\u00f2m\u00e8l \u2014 pou refleksyon p\u00e8son\u00e8l s\u00e8lman; se pa yon t\u00e8s estanda ni yon n\u00f2t lek\u00f2l.' },
    sw: { name: 'Swahili', nativeName: 'Kiswahili', rtl: false, kicker: 'Muhtasari usio rasmi wa mazoezi binafsi', title: 'Jalada la Maendeleo ya Mwanafunzi', unifiedTitle: 'Jalada Jumuishi la Kujifunza', preparedFor: 'Imeandaliwa kwa', sessions: 'Vipindi vilivyokamilika', activeTime: 'Muda wa kusoma', days: 'Siku za mazoezi', weeklyGoal: 'Lengo la wiki', milestones: 'Hatua za ujuzi zilizokamilika', strands: 'Muhtasari wa nyanja za kusoma', mathHeading: 'Muhtasari wa Njia ya Hisabati', storyHeading: 'Vivutio vya Njia ya Hadithi', openPacketsHeading: 'Faili za mazoezi zilizohifadhiwa', agencyHeading: 'Tafakari na lengo la kuzingatia', dateLabel: 'Tarehe', initialsLabel: 'Saini ya mwanafunzi / mshauri', footer: 'Muhtasari usio rasmi wa mazoezi \u2014 kwa tafakari binafsi pekee; si mtihani rasmi wala alama ya shule.' },
    fa: { name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', rtl: true, kicker: '\u062e\u0644\u0627\u0635\u0647 \u063a\u06cc\u0631\u0631\u0633\u0645\u06cc \u062a\u0645\u0631\u06cc\u0646 \u062e\u0648\u062f\u0622\u0645\u0648\u0632', title: '\u067e\u0631\u0648\u0646\u062f\u0647 \u067e\u06cc\u0634\u0631\u0641\u062a \u062f\u0627\u0646\u0634\u200c\u0622\u0645\u0648\u0632', unifiedTitle: '\u067e\u0631\u0648\u0646\u062f\u0647 \u06cc\u06a9\u067e\u0627\u0631\u0686\u0647 \u06cc\u0627\u062f\u06af\u06cc\u0631\u06cc \u062f\u0627\u0646\u0634\u200c\u0622\u0645\u0648\u0632', preparedFor: '\u062a\u0647\u06cc\u0647\u200c\u0634\u062f\u0647 \u0628\u0631\u0627\u06cc', sessions: '\u062c\u0644\u0633\u0627\u062a \u062a\u06a9\u0645\u06cc\u0644\u200c\u0634\u062f\u0647', activeTime: '\u0632\u0645\u0627\u0646 \u0641\u0639\u0627\u0644 \u062e\u0648\u0627\u0646\u062f\u0646', days: '\u0631\u0648\u0632\u0647\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646', weeklyGoal: '\u0647\u062f\u0641 \u0647\u0641\u062a\u06af\u06cc', milestones: '\u062f\u0633\u062a\u0627\u0648\u0631\u062f\u0647\u0627\u06cc \u0645\u0647\u0627\u0631\u062a\u06cc', strands: '\u062e\u0644\u0627\u0635\u0647 \u0645\u062d\u0648\u0631\u0647\u0627\u06cc \u062e\u0648\u0627\u0646\u062f\u0646', mathHeading: '\u0646\u0645\u0627\u06cc \u0645\u0633\u06cc\u0631 \u0631\u06cc\u0627\u0636\u06cc \u0647\u062f\u0627\u06cc\u062a\u200c\u0634\u062f\u0647', storyHeading: '\u0646\u06a9\u0627\u062a \u0628\u0631\u062c\u0633\u062a\u0647 \u0645\u0633\u06cc\u0631 \u062f\u0627\u0633\u062a\u0627\u0646', openPacketsHeading: '\u0641\u0627\u06cc\u0644\u200c\u0647\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0630\u062e\u06cc\u0631\u0647\u200c\u0634\u062f\u0647', agencyHeading: '\u0628\u0627\u0632\u062a\u0627\u0628 \u062a\u0645\u0631\u06cc\u0646 \u0648 \u0647\u062f\u0641 \u062a\u0645\u0631\u06a9\u0632', dateLabel: '\u062a\u0627\u0631\u06cc\u062e', initialsLabel: '\u0627\u0645\u0636\u0627\u06cc \u062f\u0627\u0646\u0634\u200c\u0622\u0645\u0648\u0632 / \u0645\u0631\u0628\u06cc', footer: '\u062e\u0644\u0627\u0635\u0647 \u063a\u06cc\u0631\u0631\u0633\u0645\u06cc \u062a\u0645\u0631\u06cc\u0646 \u062e\u0648\u062f\u0622\u0645\u0648\u0632 \u2014 \u0641\u0642\u0637 \u0628\u0631\u0627\u06cc \u0645\u0631\u0648\u0631 \u0634\u062e\u0635\u06cc\u061b \u0622\u0632\u0645\u0648\u0646 \u0627\u0633\u062a\u0627\u0646\u062f\u0627\u0631\u062f \u06cc\u0627 \u0646\u0645\u0631\u0647 \u0645\u062f\u0631\u0633\u0647 \u0646\u06cc\u0633\u062a.' },
    ln: { name: 'Lingala', nativeName: 'Ling\u00e1la', rtl: false, kicker: 'Bozongeli ya komesana na kelasi te', title: 'Mokanda ya Bokoli ya Moyekoli', unifiedTitle: 'Mokanda moko ya Bokoli ya Koyekola', preparedFor: 'Ebongisami mpo na', sessions: 'Bikala bisili', activeTime: 'Ntango ya bot\u00e1ngi', days: 'Mikolo ya komesana', weeklyGoal: 'Mokano ya p\u0254s\u0254', milestones: 'Bitambe bilongi', strands: 'Bozongeli ya bot\u00e1ngi', mathHeading: 'Nzela ya Mit\u00e1ngo', storyHeading: 'Nzela ya Masolo', openPacketsHeading: 'Bafisy\u00e9 ya komesana bibombami', agencyHeading: 'Likanisi mpe mokano ya bolandi', dateLabel: 'Mokolo', initialsLabel: 'Elembo ya moyekoli / molakisi', footer: 'Bozongeli ya komesana kaka \u2014 ezali ekizam\u025b ya leta te mpe noti ya kelasi te.' },
    rw: { name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', rtl: false, kicker: 'Incamake y\u2019imyitozo yo kwiga', title: 'Dosiye y\u2019Iterambere ry\u2019Umunyeshuri', unifiedTitle: 'Dosiye Ihuriweho y\u2019Iterambere', preparedFor: 'Yateguriwe', sessions: 'Amasomo yarangiye', activeTime: 'Igihe cyo gusoma', days: 'Iminsi y\u2019imyitozo', weeklyGoal: 'Intego y\u2019icyumweru', milestones: 'Intambwe zagezweho', strands: 'Incamake y\u2019ibice byo gusoma', mathHeading: 'Inzira y\u2019Imibare', storyHeading: 'Inzira y\u2019Inkuru', openPacketsHeading: 'Dosiye z\u2019imyitozo zabitswe', agencyHeading: 'Isuzuma ry\u2019umunyeshuri n\u2019intego', dateLabel: 'Itariki', initialsLabel: 'Umukono w\u2019umunyeshuri / umwarimu', footer: 'Incamake y\u2019imyitozo gusa \u2014 si ikizamini rusange cyangwa amanota y\u2019ishuri.' },
    rn: { name: 'Kirundi', nativeName: 'Ikirundi', rtl: false, kicker: 'Incamake y\u2019imyimenyerezo yo kwiga', title: 'Dosiye y\u2019Iterambere ry\u2019Umunyeshure', unifiedTitle: 'Dosiye Ihuriweko y\u2019Iterambere', preparedFor: 'Yateguriwe', sessions: 'Ivyigwa vyarangiye', activeTime: 'Umwanya wo gusoma', days: 'Imisi y\u2019imyimenyerezo', weeklyGoal: 'Intumbero y\u2019indwi', milestones: 'Intambwe zashitsweko', strands: 'Incamake yo gusoma', mathHeading: 'Inzira y\u2019Ibiharuro', storyHeading: 'Inzira y\u2019Inkuru', openPacketsHeading: 'Dosiye z\u2019imyimenyerezo zabitswe', agencyHeading: 'Iciyumviro n\u2019intumbero', dateLabel: 'Itariki', initialsLabel: 'Umukono w\u2019umunyeshure / umwigisha', footer: 'Incamake y\u2019imyimenyerezo gusa \u2014 si ikibazo c\u2019ishure canke amanota.' },
    ps: { name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', rtl: true, kicker: '\u062f \u062e\u067e\u0644\u0648\u0627\u06a9\u0647 \u062a\u0645\u0631\u064a\u0646 \u063a\u064a\u0631\u0631\u0633\u0645\u064a \u0644\u0646\u0689\u064a\u0632', title: '\u062f \u0632\u062f\u0647 \u06a9\u0648\u0648\u0646\u06a9\u064a \u062f \u067e\u0631\u0645\u062e\u062a\u06ab \u062f\u0648\u0633\u064a\u0647', unifiedTitle: '\u062f \u0632\u062f\u0647 \u06a9\u0693\u06d0 \u06ab\u0689 \u067e\u0648\u0631\u067c\u0641\u0648\u0644\u064a\u0648', preparedFor: '\u0686\u0645\u062a\u0648 \u0634\u0648\u06d0 \u062f', sessions: '\u0628\u0634\u067e\u0693\u06d0 \u0634\u0648\u06d0 \u0646\u0627\u0633\u062a\u06d0', activeTime: '\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u0641\u0639\u0627\u0644 \u0648\u062e\u062a', days: '\u062f \u062a\u0645\u0631\u064a\u0646 \u0648\u0631\u0681\u06d0', weeklyGoal: '\u062f \u0627\u0648\u0646\u06cd \u0645\u0648\u062e\u0647', milestones: '\u0628\u0634\u067e\u0693 \u0634\u0648\u064a \u067e\u0693\u0627\u0648\u0648\u0646\u0647', strands: '\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u0628\u0631\u062e\u0648 \u0644\u0646\u0689\u064a\u0632', mathHeading: '\u062f \u0631\u064a\u0627\u0636\u064a \u0644\u0627\u0631\u06d0 \u0644\u0646\u0689\u064a\u0632', storyHeading: '\u062f \u06a9\u064a\u0633\u0648 \u0644\u0627\u0631\u06d0 \u0644\u0646\u0689\u064a\u0632', openPacketsHeading: '\u062e\u0648\u0646\u062f\u064a \u0634\u0648\u064a \u062a\u0645\u0631\u064a\u0646 \u0641\u0627\u064a\u0644\u0648\u0646\u0647', agencyHeading: '\u062f \u062a\u0645\u0631\u064a\u0646 \u0646\u0638\u0631 \u0627\u0648 \u062f \u067e\u0627\u0645\u0644\u0631\u0646\u06d0 \u0645\u0648\u062e\u0647', dateLabel: '\u0646\u06d0\u067c\u0647', initialsLabel: '\u062f \u0632\u062f\u0647 \u06a9\u0648\u0648\u0646\u06a9\u064a / \u0644\u0627\u0631\u069a\u0648\u062f \u0644\u0627\u0633\u0644\u064a\u06a9', footer: '\u062f \u062e\u067e\u0644\u0648\u0627\u06a9\u0647 \u062a\u0645\u0631\u064a\u0646 \u063a\u064a\u0631\u0631\u0633\u0645\u064a \u0644\u0646\u0689\u064a\u0632 \u2014 \u0645\u0639\u064a\u0627\u0631\u064a \u0627\u0632\u0645\u0648\u064a\u0646\u0647 \u064a\u0627 \u062f \u069a\u0648\u0648\u0646\u0681\u064a \u0646\u0645\u0631\u0647 \u0646\u0647 \u062f\u0647.' },
    uk: { name: 'Ukrainian', nativeName: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', rtl: false, kicker: '\u041d\u0435\u0444\u043e\u0440\u043c\u0430\u043b\u044c\u043d\u0438\u0439 \u043f\u0456\u0434\u0441\u0443\u043c\u043e\u043a \u0441\u0430\u043c\u043e\u0441\u0442\u0456\u0439\u043d\u043e\u0457 \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438', title: '\u041f\u043e\u0440\u0442\u0444\u043e\u043b\u0456\u043e \u043f\u0440\u043e\u0433\u0440\u0435\u0441\u0443 \u0443\u0447\u043d\u044f', unifiedTitle: '\u0404\u0434\u0438\u043d\u0435 \u043d\u0430\u0432\u0447\u0430\u043b\u044c\u043d\u0435 \u043f\u043e\u0440\u0442\u0444\u043e\u043b\u0456\u043e', preparedFor: '\u041f\u0456\u0434\u0433\u043e\u0442\u043e\u0432\u043b\u0435\u043d\u043e \u0434\u043b\u044f', sessions: '\u0417\u0430\u0432\u0435\u0440\u0448\u0435\u043d\u043e \u0437\u0430\u043d\u044f\u0442\u044c', activeTime: '\u0410\u043a\u0442\u0438\u0432\u043d\u0438\u0439 \u0447\u0430\u0441 \u0447\u0438\u0442\u0430\u043d\u043d\u044f', days: '\u0414\u043d\u0456\u0432 \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438', weeklyGoal: '\u0422\u0438\u0436\u043d\u0435\u0432\u0430 \u0446\u0456\u043b\u044c', milestones: '\u0414\u043e\u0441\u044f\u0433\u043d\u0435\u043d\u0456 \u043d\u0430\u0432\u0438\u0447\u043a\u0438', strands: '\u041f\u0456\u0434\u0441\u0443\u043c\u043e\u043a \u0437\u0430 \u043d\u0430\u043f\u0440\u044f\u043c\u0430\u043c\u0438 \u0447\u0438\u0442\u0430\u043d\u043d\u044f', mathHeading: '\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438', storyHeading: '\u0421\u0442\u0435\u0436\u043a\u0430 \u0456\u0441\u0442\u043e\u0440\u0456\u0439', openPacketsHeading: '\u0417\u0431\u0435\u0440\u0435\u0436\u0435\u043d\u0456 \u0444\u0430\u0439\u043b\u0438 \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438', agencyHeading: '\u0420\u0435\u0444\u043b\u0435\u043a\u0441\u0456\u044f \u0442\u0430 \u0444\u043e\u043a\u0443\u0441-\u0446\u0456\u043b\u044c', dateLabel: '\u0414\u0430\u0442\u0430', initialsLabel: '\u0406\u043d\u0456\u0446\u0456\u0430\u043b\u0438 \u0443\u0447\u043d\u044f / \u043d\u0430\u0441\u0442\u0430\u0432\u043d\u0438\u043a\u0430', footer: '\u041d\u0435\u0444\u043e\u0440\u043c\u0430\u043b\u044c\u043d\u0438\u0439 \u043f\u0456\u0434\u0441\u0443\u043c\u043e\u043a \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438 \u2014 \u043d\u0435 \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u0438\u0437\u043e\u0432\u0430\u043d\u0438\u0439 \u0442\u0435\u0441\u0442 \u0456 \u043d\u0435 \u0448\u043a\u0456\u043b\u044c\u043d\u0430 \u043e\u0446\u0456\u043d\u043a\u0430.' },
    ru: { name: 'Russian', nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', rtl: false, kicker: '\u041d\u0435\u0444\u043e\u0440\u043c\u0430\u043b\u044c\u043d\u044b\u0439 \u043e\u0442\u0447\u0435\u0442 \u043e \u0441\u0430\u043c\u043e\u0441\u0442\u043e\u044f\u0442\u0435\u043b\u044c\u043d\u043e\u0439 \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0435', title: '\u041f\u043e\u0440\u0442\u0444\u043e\u043b\u0438\u043e \u043f\u0440\u043e\u0433\u0440\u0435\u0441\u0441\u0430 \u0443\u0447\u0435\u043d\u0438\u043a\u0430', unifiedTitle: '\u0415\u0434\u0438\u043d\u043e\u0435 \u0443\u0447\u0435\u0431\u043d\u043e\u0435 \u043f\u043e\u0440\u0442\u0444\u043e\u043b\u0438\u043e', preparedFor: '\u041f\u043e\u0434\u0433\u043e\u0442\u043e\u0432\u043b\u0435\u043d\u043e \u0434\u043b\u044f', sessions: '\u0417\u0430\u0432\u0435\u0440\u0448\u0435\u043d\u043e \u0437\u0430\u043d\u044f\u0442\u0438\u0439', activeTime: '\u0410\u043a\u0442\u0438\u0432\u043d\u043e\u0435 \u0432\u0440\u0435\u043c\u044f \u0447\u0442\u0435\u043d\u0438\u044f', days: '\u0414\u043d\u0435\u0439 \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438', weeklyGoal: '\u041d\u0435\u0434\u0435\u043b\u044c\u043d\u0430\u044f \u0446\u0435\u043b\u044c', milestones: '\u0414\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442\u044b\u0435 \u043d\u0430\u0432\u044b\u043a\u0438', strands: '\u0421\u0432\u043e\u0434\u043a\u0430 \u043f\u043e \u0440\u0430\u0437\u0434\u0435\u043b\u0430\u043c \u0447\u0442\u0435\u043d\u0438\u044f', mathHeading: '\u041c\u0430\u0440\u0448\u0440\u0443\u0442 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438', storyHeading: '\u0422\u0440\u043e\u043f\u0430 \u0438\u0441\u0442\u043e\u0440\u0438\u0439', openPacketsHeading: '\u0421\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u043d\u044b\u0435 \u0444\u0430\u0439\u043b\u044b \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438', agencyHeading: '\u0420\u0435\u0444\u043b\u0435\u043a\u0441\u0438\u044f \u0438 \u0446\u0435\u043b\u044c \u0432\u043d\u0438\u043c\u0430\u043d\u0438\u044f', dateLabel: '\u0414\u0430\u0442\u0430', initialsLabel: '\u0418\u043d\u0438\u0446\u0438\u0430\u043b\u044b \u0443\u0447\u0435\u043d\u0438\u043a\u0430 / \u043d\u0430\u0441\u0442\u0430\u0432\u043d\u0438\u043a\u0430', footer: '\u041d\u0435\u0444\u043e\u0440\u043c\u0430\u043b\u044c\u043d\u044b\u0439 \u043e\u0442\u0447\u0435\u0442 \u043e \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0435 \u2014 \u043d\u0435 \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u0438\u0437\u0438\u0440\u043e\u0432\u0430\u043d\u043d\u044b\u0439 \u0442\u0435\u0441\u0442 \u0438 \u043d\u0435 \u0448\u043a\u043e\u043b\u044c\u043d\u0430\u044f \u043e\u0446\u0435\u043d\u043a\u0430.' },
    hi: { name: 'Hindi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', rtl: false, kicker: '\u0905\u0928\u094c\u092a\u091a\u093e\u0930\u093f\u0915 \u0938\u094d\u0935-\u0905\u092d\u094d\u092f\u093e\u0938 \u0938\u093e\u0930\u093e\u0902\u0936', title: '\u091b\u093e\u0924\u094d\u0930 \u092a\u094d\u0930\u0917\u0924\u093f \u092a\u094b\u0930\u094d\u091f\u092b\u094b\u0932\u093f\u092f\u094b', unifiedTitle: '\u090f\u0915\u0940\u0915\u0943\u0924 \u091b\u093e\u0924\u094d\u0930 \u0905\u0927\u093f\u0917\u092e \u092a\u094b\u0930\u094d\u091f\u092b\u094b\u0932\u093f\u092f\u094b', preparedFor: '\u0915\u0947 \u0932\u093f\u090f \u0924\u0948\u092f\u093e\u0930', sessions: '\u092a\u0942\u0930\u094d\u0923 \u0938\u0924\u094d\u0930', activeTime: '\u0938\u0915\u094d\u0930\u093f\u092f \u092a\u0920\u0928 \u0938\u092e\u092f', days: '\u0905\u092d\u094d\u092f\u093e\u0938 \u0915\u0947 \u0926\u093f\u0928', weeklyGoal: '\u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0932\u0915\u094d\u0937\u094d\u092f', milestones: '\u092a\u0942\u0930\u094d\u0923 \u0915\u094c\u0936\u0932 \u091a\u0930\u0923', strands: '\u092a\u0920\u0928 \u0915\u094d\u0937\u0947\u0924\u094d\u0930 \u0938\u093e\u0930\u093e\u0902\u0936', mathHeading: '\u0917\u093e\u0907\u0921\u0947\u0921 \u0917\u0923\u093f\u0924 \u092a\u093e\u0925\u0935\u0947', storyHeading: '\u0938\u094d\u091f\u094b\u0930\u0940 \u091f\u094d\u0930\u0947\u0932', openPacketsHeading: '\u0938\u0939\u0947\u091c\u0940 \u0917\u0908 \u0905\u092d\u094d\u092f\u093e\u0938 \u092b\u093c\u093e\u0907\u0932\u0947\u0902', agencyHeading: '\u0905\u092d\u094d\u092f\u093e\u0938 \u091a\u093f\u0902\u0924\u0928 \u0914\u0930 \u092b\u094b\u0915\u0938 \u0932\u0915\u094d\u0937\u094d\u092f', dateLabel: '\u0924\u093f\u0925\u093f', initialsLabel: '\u091b\u093e\u0924\u094d\u0930 / \u092e\u093e\u0930\u094d\u0917\u0926\u0930\u094d\u0936\u0915 \u0939\u0938\u094d\u0924\u093e\u0915\u094d\u0937\u0930', footer: '\u0905\u0928\u094c\u092a\u091a\u093e\u0930\u093f\u0915 \u0905\u092d\u094d\u092f\u093e\u0938 \u0938\u093e\u0930\u093e\u0902\u0936 \u2014 \u092f\u0939 \u0915\u094b\u0908 \u092e\u093e\u0928\u0915\u0940\u0915\u0943\u0924 \u092a\u0930\u0940\u0915\u094d\u0937\u093e \u092f\u093e \u0938\u094d\u0915\u0942\u0932 \u0917\u094d\u0930\u0947\u0921 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964' },
    bn: { name: 'Bengali', nativeName: '\u09ac\u09be\u0982\u09b2\u09be', rtl: false, kicker: '\u0985\u09a8\u09be\u09a8\u09c1\u09b7\u09cd\u09a0\u09be\u09a8\u09bf\u0995 \u09b8\u09cd\u09ac-\u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u09b8\u09be\u09b0\u09be\u0982\u09b6', title: '\u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0\u09b0 \u0985\u0997\u09cd\u09b0\u0997\u09a4\u09bf \u09aa\u09cb\u09b0\u09cd\u099f\u09ab\u09cb\u09b2\u09bf\u0993', unifiedTitle: '\u09b8\u09ae\u09a8\u09cd\u09ac\u09bf\u09a4 \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0 \u09aa\u09cb\u09b0\u09cd\u099f\u09ab\u09cb\u09b2\u09bf\u0993', preparedFor: '\u09aa\u09cd\u09b0\u09b8\u09cd\u09a4\u09c1\u09a4\u0995\u09c3\u09a4', sessions: '\u09b8\u09ae\u09cd\u09aa\u09a8\u09cd\u09a8 \u09b8\u09c7\u09b6\u09a8', activeTime: '\u09b8\u0995\u09cd\u09b0\u09bf\u09df \u09aa\u09dc\u09be\u09b0 \u09b8\u09ae\u09df', days: '\u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8\u09c7\u09b0 \u09a6\u09bf\u09a8', weeklyGoal: '\u09b8\u09be\u09aa\u09cd\u09a4\u09be\u09b9\u09bf\u0995 \u09b2\u0995\u09cd\u09b7\u09cd\u09af', milestones: '\u0985\u09b0\u09cd\u099c\u09bf\u09a4 \u09a6\u0995\u09cd\u09b7\u09a4\u09be \u09ae\u09be\u0987\u09b2\u09ab\u09b2\u0995', strands: '\u09aa\u09a0\u09a8 \u09ac\u09bf\u09ad\u09be\u0997 \u09b8\u09be\u09b0\u09be\u0982\u09b6', mathHeading: '\u0997\u09be\u0987\u09a1\u09c7\u09a1 \u0997\u09a3\u09bf\u09a4 \u09aa\u09be\u09a5\u0993\u09df\u09c7', storyHeading: '\u09b8\u09cd\u099f\u09cb\u09b0\u09bf \u099f\u09cd\u09b0\u09c7\u0987\u09b2', openPacketsHeading: '\u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09bf\u09a4 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u09ab\u09be\u0987\u09b2', agencyHeading: '\u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u09ae\u09a4\u09be\u09ae\u09a4 \u0993 \u09b2\u0995\u09cd\u09b7\u09cd\u09af', dateLabel: '\u09a4\u09be\u09b0\u09bf\u0996', initialsLabel: '\u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0 / \u09b6\u09bf\u0995\u09cd\u09b7\u0995\u09c7\u09b0 \u09b8\u09cd\u09ac\u09be\u0995\u09cd\u09b7\u09b0', footer: '\u0985\u09a8\u09be\u09a8\u09c1\u09b7\u09cd\u09a0\u09be\u09a8\u09bf\u0995 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u09b8\u09be\u09b0\u09be\u0982\u09b6 \u2014 \u098f\u099f\u09bf \u09ae\u09be\u09a8\u09b8\u09ae\u09cd\u09ae\u09a4 \u09aa\u09b0\u09c0\u0995\u09cd\u09b7\u09be \u09ac\u09be \u09b8\u09cd\u0995\u09c1\u09b2\u09c7\u09b0 \u09a8\u09ae\u09cd\u09ac\u09b0 \u09a8\u09df\u0964' },
    ur: { name: 'Urdu', nativeName: '\u0627\u0631\u062f\u0648', rtl: true, kicker: '\u063a\u06cc\u0631 \u0631\u0633\u0645\u06cc \u062e\u0648\u062f\u0645\u062e\u062a\u0627\u0631 \u0645\u0634\u0642 \u06a9\u0627 \u062e\u0644\u0627\u0635\u06c1', title: '\u0637\u0627\u0644\u0628 \u0639\u0644\u0645 \u06a9\u06cc \u067e\u06cc\u0634 \u0631\u0641\u062a \u06a9\u0627 \u067e\u0648\u0631\u0679 \u0641\u0648\u0644\u06cc\u0648', unifiedTitle: '\u0645\u062a\u062d\u062f\u06c1 \u062a\u0639\u0644\u06cc\u0645\u06cc \u067e\u0648\u0631\u0679 \u0641\u0648\u0644\u06cc\u0648', preparedFor: '\u062a\u06cc\u0627\u0631 \u06a9\u0631\u062f\u06c1 \u0628\u0631\u0627\u0626\u06d2', sessions: '\u0645\u06a9\u0645\u0644 \u0633\u06cc\u0634\u0646\u0632', activeTime: '\u0641\u0639\u0627\u0644 \u0645\u0637\u0627\u0644\u0639\u06c1 \u06a9\u0627 \u0648\u0642\u062a', days: '\u0645\u0634\u0642 \u06a9\u06d2 \u062f\u0646', weeklyGoal: '\u06c1\u0641\u062a\u06c1 \u0648\u0627\u0631 \u06c1\u062f\u0641', milestones: '\u0645\u06a9\u0645\u0644 \u0645\u06c1\u0627\u0631\u062a\u06cc \u0645\u0631\u0627\u062d\u0644', strands: '\u0645\u0637\u0627\u0644\u0639\u06c1 \u06a9\u06d2 \u0634\u0639\u0628\u0648\u06ba \u06a9\u0627 \u062e\u0644\u0627\u0635\u06c1', mathHeading: '\u06af\u0627\u0626\u06cc\u0688\u0688 \u0631\u06cc\u0627\u0636\u06cc \u067e\u0627\u062a\u06be \u0648\u06d2', storyHeading: '\u0633\u0679\u0648\u0631\u06cc \u0679\u0631\u06cc\u0644', openPacketsHeading: '\u0645\u062d\u0641\u0648\u0638 \u0645\u0634\u0642 \u0641\u0627\u0626\u0644\u06cc\u06ba', agencyHeading: '\u0645\u0634\u0642 \u06a9\u0627 \u062c\u0627\u0626\u0632\u06c1 \u0627\u0648\u0631 \u062a\u0648\u062c\u06c1 \u06a9\u0627 \u06c1\u062f\u0641', dateLabel: '\u062a\u0627\u0631\u06cc\u062e', initialsLabel: '\u0637\u0627\u0644\u0628 \u0639\u0644\u0645 / \u0631\u06c1\u0646\u0645\u0627 \u062f\u0633\u062a\u062e\u0637', footer: '\u063a\u06cc\u0631 \u0631\u0633\u0645\u06cc \u0645\u0634\u0642 \u06a9\u0627 \u062e\u0644\u0627\u0635\u06c1 \u2014 \u06cc\u06c1 \u0645\u0639\u06cc\u0627\u0631\u06cc \u0627\u0645\u062a\u062d\u0627\u0646 \u06cc\u0627 \u0627\u0633\u06a9\u0648\u0644 \u06af\u0631\u06cc\u0688 \u0646\u06c1\u06cc\u06ba \u06c1\u06d2\u06d4' },
    ne: { name: 'Nepali', nativeName: '\u0928\u0947\u092a\u093e\u0932\u0940', rtl: false, kicker: '\u0905\u0928\u094c\u092a\u091a\u093e\u0930\u093f\u0915 \u0938\u094d\u0935-\u0905\u092d\u094d\u092f\u093e\u0938 \u0938\u093e\u0930\u093e\u0902\u0936', title: '\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940 \u092a\u094d\u0930\u0917\u0924\u093f \u092a\u094b\u0930\u094d\u091f\u092b\u094b\u0932\u093f\u092f\u094b', unifiedTitle: '\u090f\u0915\u0940\u0915\u0943\u0924 \u0938\u093f\u0915\u093e\u0907 \u092a\u094b\u0930\u094d\u091f\u092b\u094b\u0932\u093f\u092f\u094b', preparedFor: '\u0915\u094b \u0932\u093e\u0917\u093f \u0924\u092f\u093e\u0930', sessions: '\u092a\u0942\u0930\u093e \u092d\u090f\u0915\u093e \u0938\u0924\u094d\u0930', activeTime: '\u0938\u0915\u094d\u0930\u093f\u092f \u092a\u0920\u0928 \u0938\u092e\u092f', days: '\u0905\u092d\u094d\u092f\u093e\u0938\u0915\u093e \u0926\u093f\u0928', weeklyGoal: '\u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0932\u0915\u094d\u0937\u094d\u092f', milestones: '\u092a\u0942\u0930\u093e \u0938\u0940\u092a \u091a\u0930\u0923', strands: '\u092a\u0920\u0928 \u0915\u094d\u0937\u0947\u0924\u094d\u0930 \u0938\u093e\u0930\u093e\u0902\u0936', mathHeading: '\u0928\u093f\u0930\u094d\u0926\u0947\u0936\u093f\u0924 \u0917\u0923\u093f\u0924 \u092e\u093e\u0930\u094d\u0917', storyHeading: '\u0915\u0925\u093e \u092f\u093e\u0924\u094d\u0930\u093e', openPacketsHeading: '\u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924 \u0905\u092d\u094d\u092f\u093e\u0938 \u092b\u093e\u0907\u0932', agencyHeading: '\u0905\u092d\u094d\u092f\u093e\u0938 \u0938\u092e\u0940\u0915\u094d\u0937\u093e \u0930 \u0932\u0915\u094d\u0937\u094d\u092f', dateLabel: '\u092e\u093f\u0924\u093f', initialsLabel: '\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940 / \u0936\u093f\u0915\u094d\u0937\u0915 \u0939\u0938\u094d\u0924\u093e\u0915\u094d\u0937\u0930', footer: '\u0905\u0928\u094c\u092a\u091a\u093e\u0930\u093f\u0915 \u0905\u092d\u094d\u092f\u093e\u0938 \u0938\u093e\u0930\u093e\u0902\u0936 \u2014 \u092f\u094b \u092e\u093e\u0928\u0915\u0940\u0915\u0943\u0924 \u092a\u0930\u0940\u0915\u094d\u0937\u093e \u0935\u093e \u0935\u093f\u0926\u094d\u092f\u093e\u0932\u092f \u0917\u094d\u0930\u0947\u0921 \u0939\u094b\u0907\u0928\u0964' },
    ko: { name: 'Korean', nativeName: '\ud55c\uad6d\uc5b4', rtl: false, kicker: '\ube44\uacf5\uc2dd \uc790\uae30\uc8fc\ub3c4 \uc5f0\uc2b5 \uc694\uc57d', title: '\ud559\uc0dd \ud559\uc2b5 \uc9c4\ud589 \ud3ec\ud2b8\ud3f4\ub9ac\uc624', unifiedTitle: '\ud1b5\ud569 \ud559\uc2b5 \ud3ec\ud2b8\ud3f4\ub9ac\uc624', preparedFor: '\ud559\uc0dd', sessions: '\uc644\ub8cc\ud55c \uc138\uc158', activeTime: '\uc77d\uae30 \ud65c\ub3d9 \uc2dc\uac04', days: '\uc5f0\uc2b5 \uc77c\uc218', weeklyGoal: '\uc8fc\uac04 \ubaa9\ud45c', milestones: '\uc644\ub8cc\ud55c \uae30\uc220 \ub2e8\uacc4', strands: '\uc77d\uae30 \uc601\uc5ed \uc694\uc57d', mathHeading: '\uc218\ud559 \ud559\uc2b5 \uacbd\ub85c \uc694\uc57d', storyHeading: '\uc774\uc57c\uae30 \ud0d0\ud5d8 \ud558\uc774\ub77c\uc774\ud2b8', openPacketsHeading: '\uc800\uc7a5\ub41c \uc5f0\uc2b5 \ud30c\uc77c', agencyHeading: '\uc5f0\uc2b5 \uc131\ucc30 \ubc0f \uc9d1\uc911 \ubaa9\ud45c', dateLabel: '\ub0a0\uc9dc', initialsLabel: '\ud559\uc0dd / \uba58\ud1a0 \uc11c\uba85', footer: '\ube44\uacf5\uc2dd \uc5f0\uc2b5 \uc694\uc57d \u2014 \ud45c\uc900\ud654 \uc2dc\ud5d8\uc774\ub098 \ud559\uad50 \uc131\uc801\uc774 \uc544\ub2d9\ub2c8\ub2e4.' },
    tl: { name: 'Tagalog', nativeName: 'Tagalog', rtl: false, kicker: 'Impormal na buod ng sariling pagsasanay', title: 'Portfolio ng Pag-unlad ng Mag-aaral', unifiedTitle: 'Pinagsamang Portfolio ng Pagkatuto', preparedFor: 'Inihanda para kay', sessions: 'Natapos na sesyon', activeTime: 'Aktibong oras sa pagbasa', days: 'Araw ng pagsasanay', weeklyGoal: 'Lingguhang layunin', milestones: 'Natapos na kasanayan', strands: 'Buod ng mga bahagi ng pagbasa', mathHeading: 'Guided Math Pathway', storyHeading: 'Story Trail', openPacketsHeading: 'Mga naka-save na practice file', agencyHeading: 'Pagninilay at layuning pokus', dateLabel: 'Petsa', initialsLabel: 'Lagda ng mag-aaral / gabay', footer: 'Impormal na buod ng pagsasanay \u2014 hindi pamantayang pagsusulit o marka sa paaralan.' },
  };

  var UDL_FEELINGS = [
    { id: 'ready', label: 'Ready to keep going' },
    { id: 'getting_hang', label: 'Getting the hang of it' },
    { id: 'teacher_checkin', label: 'Want a teacher check-in' },
  ];
  var UDL_FOCUS_GOALS = [
    { id: 'hear_again', label: 'Use Hear Again' },
    { id: 'worked_example', label: 'Check a Worked Example first' },
    { id: 'take_my_time', label: 'Take my time' },
  ];

  function listPortfolioLanguages() {
    return PORTFOLIO_LANG_ORDER.map(function (c) {
      var m = PORTFOLIO_LANG_META[c];
      return { code: c, name: m.name, nativeName: m.nativeName, dir: m.rtl ? 'rtl' : 'ltr' };
    });
  }

  function getPortfolioStrings(lang) {
    var c = String(lang || 'en').trim().toLowerCase().split(/[-_]/)[0];
    var code = own(PORTFOLIO_LANG_META, c) ? c : 'en';
    var m = PORTFOLIO_LANG_META[code];
    return Object.assign({ code: code, dir: m.rtl ? 'rtl' : 'ltr' }, m);
  }

  function buildCertificateHtml(summary, options) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var opts = options && typeof options === 'object' ? options : {};
    var pStr = getPortfolioStrings(opts.lang || 'en');
    var snap = sum.snapshot || {};
    var weekly = opts.weekly || snap.weekly || computeWeeklyMinutes([], opts.weeklyGoalMin || DEFAULT_WEEKLY_GOAL_MIN);
    var milestones = Array.isArray(opts.milestones) ? opts.milestones : detectMilestones(sum, weekly);
    var studentName = cleanText(opts.studentName || opts.learner || snap.learner, 60) || 'Self-Paced Reader';
    var latestHistoryDate = (Array.isArray(sum.history) && sum.history[0] && sum.history[0].date) || '';
    var dateLabel = cleanText(opts.dateLabel, 40)
      || (opts.date ? formatDate(opts.date) : '')
      || (latestHistoryDate ? formatDate(latestHistoryDate) : formatDate(new Date().toISOString().slice(0, 10)));
    var mathSnap = (opts.mathSnapshot && typeof opts.mathSnapshot === 'object') ? opts.mathSnapshot : null;
    var storyItem = opts.storyTrail || (Array.isArray(sum.storyTrails) && sum.storyTrails.length ? sum.storyTrails[0] : null);
    var openPkts = (opts.openPackets && typeof opts.openPackets === 'object' && opts.openPackets.count > 0) ? opts.openPackets : null;
    var focusGoalText = cleanText(opts.focusGoal, 90);
    var feelingText = cleanText(opts.feeling, 90);
    var hasUnifiedExtras = !!(mathSnap || storyItem || openPkts || focusGoalText || feelingText);
    var docTitleText = hasUnifiedExtras ? pStr.unifiedTitle : pStr.title;
    var trackLine = cleanText(opts.trackLabel, 80)
      || (snap.placement && snap.placement.overallTrackLabel ? ('Reading Track: ' + snap.placement.overallTrackLabel) : 'Self-Paced Reading Practice');

    var milestoneHtml = milestones.length
      ? ('<ul class="cert-milestones">' + milestones.map(function (m) {
        return '<li class="cert-badge"><strong>' + escHtml(m.label) + '</strong><span>' + escHtml(m.detail) + '</span></li>';
      }).join('') + '</ul>')
      : '<p class="cert-empty">Add completed reading results files to record earned strand milestones.</p>';

    var activeStrands = (Array.isArray(sum.strandList) ? sum.strandList : []).filter(function (st) {
      return st && st.items > 0;
    });
    var strandsHtml = activeStrands.length
      ? ('<table class="cert-table" aria-label="Reading strand summary">'
        + '<thead><tr><th scope="col">Reading Strand</th><th scope="col">Sessions</th><th scope="col">First-Try Accuracy</th></tr></thead>'
        + '<tbody>'
        + activeStrands.map(function (st) {
          return '<tr><td>' + escHtml(st.label) + '</td><td>' + escHtml(String(st.sessions)) + '</td><td>' + escHtml(st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') + '</td></tr>';
        }).join('')
        + '</tbody></table>')
      : '';

    var mathHtml = '';
    var gmpCert = sum.guidedMathPathway || snap.guidedMathPathway || null;
    var activeMathStrands = (Array.isArray(sum.mathStrandList) ? sum.mathStrandList : []).filter(function (st) {
      return st && st.items > 0;
    });
    if (mathSnap) {
      var mathBits = [];
      if (mathSnap.currentStep) mathBits.push('Step ' + mathSnap.currentStep + ' of 20');
      if (mathSnap.masteredCount > 0) mathBits.push(countWord(mathSnap.masteredCount, 'mastered badge'));
      if (mathSnap.firstTryPct !== null && mathSnap.firstTryPct !== undefined && mathSnap.attempted > 0) {
        mathBits.push(mathSnap.firstTry + ' of ' + mathSnap.attempted + ' first-try (' + mathSnap.firstTryPct + '%)');
      }
      if (mathSnap.weeklyMinutes > 0) mathBits.push(mathSnap.weeklyMinutes + ' min this week');
      else if (mathSnap.activeMinutes > 0) mathBits.push(mathSnap.activeMinutes + ' min logged');
      mathHtml = '<h2 class="cert-section-title">' + escHtml(pStr.mathHeading) + '</h2>'
        + '<div class="cert-domain-box"><p>' + escHtml(mathBits.length ? mathBits.join(' \u00b7 ') : 'Guided Math Pathway active') + '</p></div>';
    } else if (sum.hasMathData || gmpCert || activeMathStrands.length) {
      var hmBits = [];
      if (gmpCert && gmpCert.latestStep) hmBits.push('Step ' + gmpCert.latestStep + ' of 20');
      if (snap.mathSessionCount > 0) hmBits.push(countWord(snap.mathSessionCount, 'math session'));
      var hmTable = activeMathStrands.length
        ? ('<table class="cert-table" aria-label="Math strand summary">'
          + '<thead><tr><th scope="col">Math Strand</th><th scope="col">Sessions</th><th scope="col">First-Try Accuracy</th></tr></thead>'
          + '<tbody>'
          + activeMathStrands.map(function (st) {
            return '<tr><td>' + escHtml(st.label) + '</td><td>' + escHtml(String(st.sessions)) + '</td><td>' + escHtml(st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') + '</td></tr>';
          }).join('')
          + '</tbody></table>')
        : '';
      mathHtml = '<h2 class="cert-section-title">' + escHtml(pStr.mathHeading) + '</h2>'
        + (hmBits.length ? ('<div class="cert-domain-box"><p>' + escHtml(hmBits.join(' \u00b7 ')) + '</p></div>') : '')
        + hmTable;
    }

    var storyHtml = '';
    if (storyItem) {
      var stBits = [];
      if (storyItem.day) stBits.push('Day ' + storyItem.day);
      if (storyItem.title) stBits.push(storyItem.title);
      if (storyItem.stopsDone || storyItem.completedStops) stBits.push(String(storyItem.stopsDone || storyItem.completedStops) + ' stops completed');
      if (storyItem.dateLabel || storyItem.date) stBits.push(storyItem.dateLabel || formatDate(storyItem.date));
      storyHtml = '<h2 class="cert-section-title">' + escHtml(pStr.storyHeading) + '</h2>'
        + '<div class="cert-domain-box"><p>' + escHtml(stBits.join(' \u00b7 ') || 'Story Trail progress recorded') + '</p></div>';
    }

    var openPacketsHtml = '';
    if (openPkts) {
      var opBits = [countWord(openPkts.count, 'saved packet result')];
      if (openPkts.latestTitle) opBits.push('Latest: ' + openPkts.latestTitle);
      if (openPkts.latestDate) opBits.push(openPkts.latestDate);
      openPacketsHtml = '<h2 class="cert-section-title">' + escHtml(pStr.openPacketsHeading) + '</h2>'
        + '<div class="cert-domain-box"><p>' + escHtml(opBits.join(' \u00b7 ')) + '</p></div>';
    }

    var agencyHtml = '';
    if (feelingText || focusGoalText) {
      var agBits = [];
      if (feelingText) agBits.push('Check-in: ' + feelingText);
      if (focusGoalText) agBits.push('Next focus goal: ' + focusGoalText);
      agencyHtml = '<h2 class="cert-section-title">' + escHtml(pStr.agencyHeading) + '</h2>'
        + '<div class="cert-domain-box"><p>' + escHtml(agBits.join(' \u00b7 ')) + '</p></div>';
    }

    var certCvdOn = opts.cvdPalette === true;
    var css = [
      '@page { size: landscape; margin: 0.5in; }',
      '* { box-sizing: border-box; }',
      certCvdOn ? ':root { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-orange: #E69F00; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }' : '',
      'body { margin: 0; padding: 1.5rem; background: #f4f6f9; color: #162033; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; line-height: 1.45; }',
      '.cert-frame { max-width: 58rem; margin: 0 auto; padding: 2rem 2.25rem; background: #ffffff; border: 4px double ' + (certCvdOn ? 'var(--cvd-blue, #0072B2)' : '#1d3557') + '; border-radius: 10px; }',
      '.cert-kicker { margin: 0; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #3d5a80; }',
      '.cert-title { margin: 0.35rem 0 0; font-family: Georgia, "Times New Roman", serif; font-size: 2rem; line-height: 1.2; color: #162033; }',
      '.cert-track { margin: 0.3rem 0 0; font-size: 0.98rem; color: #475569; }',
      '.cert-recipient { margin: 1.25rem 0 1rem; padding: 0.9rem 1.15rem; background: #f8fafc; border-inline-start: 4px solid ' + (certCvdOn ? 'var(--cvd-green, #009E73)' : '#1d3557') + '; }',
      '.cert-presented { display: block; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #475569; }',
      '.cert-name { display: block; margin-top: 0.2rem; font-family: Georgia, "Times New Roman", serif; font-size: 1.75rem; font-weight: 700; color: #162033; }',
      '.cert-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; margin: 1rem 0; }',
      '.cert-stat { padding: 0.7rem 0.85rem; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; }',
      '.cert-stat-label { display: block; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }',
      '.cert-stat-val { display: block; margin-top: 0.15rem; font-size: 1.2rem; font-weight: 700; color: #162033; font-variant-numeric: tabular-nums; }',
      '.cert-section-title { margin: 1.15rem 0 0.5rem; font-size: 0.95rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #1d3557; }',
      '.cert-domain-box { padding: 0.65rem 0.9rem; background: #f8fafc; border: 1px solid #cbd5e1; border-inline-start: 4px solid ' + (certCvdOn ? 'var(--cvd-green, #009E73)' : '#1d3557') + '; border-radius: 6px; }',
      '.cert-domain-box p { margin: 0; font-size: 0.92rem; color: #162033; }',
      '.cert-milestones { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.55rem; }',
      '.cert-badge { padding: 0.55rem 0.75rem; border: 1.5px solid ' + (certCvdOn ? 'var(--cvd-blue, #0072B2)' : '#1d3557') + '; border-radius: 6px; background: #f8fafc; }',
      '.cert-badge strong { display: block; font-size: 0.92rem; color: #162033; }',
      '.cert-badge span { display: block; margin-top: 0.1rem; font-size: 0.82rem; color: #475569; }',
      '.cert-empty { margin: 0; color: #475569; font-size: 0.9rem; }',
      '.cert-table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; font-size: 0.88rem; }',
      '.cert-table th, .cert-table td { padding: 0.45rem 0.65rem; border: 1px solid #cbd5e1; text-align: start; }',
      '.cert-table th { background: #f1f5f9; color: #162033; }',
      '.cert-meta-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; margin-top: 1.35rem; padding-top: 0.9rem; border-top: 1px solid #cbd5e1; font-size: 0.9rem; color: #334155; }',
      '.cert-footer { margin-top: 1rem; padding-top: 0.75rem; border-top: 1px dashed #cbd5e1; font-size: 0.8rem; color: #475569; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (max-width: 40rem) { .cert-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none; transition: none; scroll-behavior: auto; } }',
      '@media print { body { padding: 0; background: #ffffff; } .cert-frame, .cert-recipient, .cert-badge, .cert-domain-box { border-color: #162033; print-color-adjust: exact; -webkit-print-color-adjust: exact; } }',
      '@media (forced-colors: active) { .cert-frame, .cert-stat, .cert-badge, .cert-domain-box, .cert-table th, .cert-table td { border-color: CanvasText; } }',
    ].filter(Boolean).join('\n');

    return [
      '<!doctype html>',
      '<html lang="' + escHtml(pStr.code) + '"' + (pStr.rtl ? ' dir="rtl"' : '') + (certCvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(docTitleText) + ' \u2014 ' + escHtml(studentName) + '</title>',
      '<style>',
      css,
      '</style>',
      '</head>',
      '<body>',
      '<main class="cert-frame">',
      '<p class="cert-kicker">' + escHtml(pStr.kicker) + '</p>',
      '<h1 class="cert-title">' + escHtml(docTitleText) + '</h1>',
      '<p class="cert-track">' + escHtml(trackLine) + '</p>',
      '<div class="cert-recipient">',
      '<span class="cert-presented">' + escHtml(pStr.preparedFor) + '</span>',
      '<span class="cert-name">' + escHtml(studentName) + '</span>',
      '</div>',
      '<section class="cert-stats" aria-label="Reading summary totals">',
      '<div class="cert-stat"><span class="cert-stat-label">' + escHtml(pStr.sessions) + '</span><span class="cert-stat-val">' + escHtml(String(snap.sessionCount || 0)) + '</span></div>',
      '<div class="cert-stat"><span class="cert-stat-label">' + escHtml(pStr.activeTime) + '</span><span class="cert-stat-val">' + escHtml(snap.totalMinutesLabel || '0 min') + '</span></div>',
      '<div class="cert-stat"><span class="cert-stat-label">' + escHtml(pStr.days) + '</span><span class="cert-stat-val">' + escHtml(String(snap.distinctDays || 0)) + '</span></div>',
      '<div class="cert-stat"><span class="cert-stat-label">' + escHtml(pStr.weeklyGoal) + '</span><span class="cert-stat-val">' + escHtml(weekly.known === false ? 'Check dates' : weekly.weeklyMinutes + ' / ' + weekly.goalMin + ' min') + '</span></div>',
      '</section>',
      '<h2 class="cert-section-title">' + escHtml(pStr.milestones) + '</h2>',
      milestoneHtml,
      strandsHtml ? ('<h2 class="cert-section-title">' + escHtml(pStr.strands) + '</h2>' + strandsHtml) : '',
      mathHtml,
      storyHtml,
      openPacketsHtml,
      agencyHtml,
      '<div class="cert-meta-row">',
      '<span>' + escHtml(pStr.dateLabel) + ': <strong>' + escHtml(dateLabel) + '</strong></span>',
      '<span>' + escHtml(pStr.initialsLabel) + ': ________________________</span>',
      '</div>',
      '<footer class="cert-footer">',
      escHtml(pStr.footer),
      '</footer>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function buildNextPracticeDraft(strandKey, summary) {
    var rawKey = cleanText(strandKey, 48).toLowerCase();
    var map = {
      word_study_morphology: {
        strand: 'word_study_morphology',
        kind: 'morphology',
        placeKey: 'word_study',
        targetHref: 'packets-morphology.html',
        baseTitle: 'Word Study & Morphology',
      },
      morphology: {
        strand: 'word_study_morphology',
        kind: 'morphology',
        placeKey: 'word_study',
        targetHref: 'packets-morphology.html',
        baseTitle: 'Word Study & Morphology',
      },
      word_study: {
        strand: 'word_study_morphology',
        kind: 'morphology',
        placeKey: 'word_study',
        targetHref: 'packets-morphology.html',
        baseTitle: 'Word Study & Morphology',
      },
      grammar_syntax: {
        strand: 'grammar_syntax',
        kind: 'grammar',
        placeKey: 'grammar',
        targetHref: 'packets-grammar.html',
        baseTitle: 'Grammar & Academic Syntax',
      },
      grammar: {
        strand: 'grammar_syntax',
        kind: 'grammar',
        placeKey: 'grammar',
        targetHref: 'packets-grammar.html',
        baseTitle: 'Grammar & Academic Syntax',
      },
      comprehension_strategy: {
        strand: 'comprehension_strategy',
        kind: 'comprehension',
        placeKey: 'comprehension',
        targetHref: 'packets-comprehension.html',
        baseTitle: 'Guided Comprehension',
      },
      comprehension: {
        strand: 'comprehension_strategy',
        kind: 'comprehension',
        placeKey: 'comprehension',
        targetHref: 'packets-comprehension.html',
        baseTitle: 'Guided Comprehension',
      },
    };
    if (!own(map, rawKey)) return null;
    var cfg = map[rawKey];
    var sum = summary && typeof summary === 'object' ? summary : null;
    var st = (sum && sum.byStrand && sum.byStrand[cfg.strand])
      || (sum && sum.strand === cfg.strand ? sum : null);
    var placement = sum && sum.snapshot && sum.snapshot.placement ? sum.snapshot.placement : null;
    var placeTrack = placement && !placement.provisional && placement.strands && placement.strands[cfg.placeKey]
      ? placement.strands[cfg.placeKey].track
      : '';

    var tier = (st && st.recommendation && st.recommendation.tier) || 'parallel';
    var band = (tier === 'reteach' || tier === 'parallel' || tier === 'advance') ? tier : 'parallel';

    var zone = 'builder';
    if (cfg.kind === 'comprehension') {
      if (band === 'reteach') zone = 'hilo';
      else if (band === 'advance') zone = 'hs';
      else if (placeTrack === 'bridge') zone = 'hilo';
      else if (placeTrack === 'advanced') zone = 'hs';
      else zone = 'ms';
    } else {
      if (band === 'reteach') zone = 'bridge';
      else if (band === 'advance') zone = 'advanced';
      else if (placeTrack === 'bridge' || placeTrack === 'builder' || placeTrack === 'advanced') zone = placeTrack;
      else zone = 'builder';
    }

    var missed = (st && Array.isArray(st.missedItems) ? st.missedItems : [])
      .map(function (w) { return cleanText(w, 60); })
      .filter(Boolean)
      .slice(0, 12);

    var bandSuffix = band === 'reteach' ? 'Review Practice' : (band === 'advance' ? 'Next-Step Practice' : 'Parallel Practice');
    var title = cleanText(cfg.baseTitle + ' ' + bandSuffix, 80);

    var fallbackHref = cfg.targetHref + '#zone=' + encodeURIComponent(zone);
    if (cfg.kind === 'morphology') {
      if (missed.length) fallbackHref += '&words=' + encodeURIComponent(missed.join('\n'));
      fallbackHref += '&title=' + encodeURIComponent(title);
    } else if (cfg.kind === 'grammar') {
      fallbackHref += '&title=' + encodeURIComponent(title);
    }

    var out = {
      kind: cfg.kind,
      strand: cfg.strand,
      title: title,
      recommendationBand: band,
      zone: zone,
      missedItems: missed.slice(),
      targetHref: cfg.targetHref,
      fallbackHref: fallbackHref,
    };
    if (cfg.kind === 'morphology') {
      out.words = missed.slice();
    }
    return out;
  }

  // The weekly playlist title survives older result formats. A drill, a
  // repeated save, or a file's date alone gives no evidence of a new week.
  function weeklyPlaylist(session) {
    var id = cleanText(session.packetId, 80);
    var match = /^oer_(hs|ms|elem|25)_t([123])_w(1[0-2]|[1-9])$/i.exec(id);
    if (match) {
      var rawBand = match[1].toLowerCase();
      return { band: rawBand === '25' ? 'elem' : rawBand, track: ['', 'bridge', 'builder', 'advanced'][+match[2]], week: +match[3] };
    }
    var sources = [session.title, id, session.sourceFile];
    for (var i = 0; i < sources.length; i++) {
      var label = cleanText(sources[i], 120).replace(/[_-]+/g, ' ');
      var named = /\b(bridge|builder|advanced)\s+week\s*0?(1[0-2]|[1-9])\b/i.exec(label);
      if (named) return { band: '', track: named[1].toLowerCase(), week: +named[2] };
      var general = /\bweek\s*0?(1[0-2]|[1-9])\b\s+(?:reading\s+)?unit playlist\b/i.exec(label);
      if (general) return { band: '', track: '', week: +general[1] };
    }
    return null;
  }

  function weeklyPlan(strand, band) {
    var weeks = Object.create(null);
    (strand && strand.weeklyEvidence || []).forEach(function (entry) {
      if (band && entry.band && entry.band !== band) return;
      if (!weeks[entry.week] || weeks[entry.week].time <= entry.time) weeks[entry.week] = entry;
    });
    var next = 1;
    while (next <= 12 && weeks[next]) next++;
    return { weeks: weeks, recorded: Object.keys(weeks).length, next: next <= 12 ? next : null };
  }

  function trackForStrand(key, summary, band) {
    // Keep the reader's chosen weekly track. A single successful practice
    // item can suggest an extra challenge, but cannot switch the weekly path.
    var st = summary.byStrand && summary.byStrand[key], latest;
    (st && st.weeklyEvidence || []).forEach(function (entry) {
      if (band && entry.band && entry.band !== band) return;
      if (entry.track && (!latest || entry.time >= latest.time)) latest = entry;
    });
    if (latest) return latest.track;
    if (band && st && st.weeklyEvidence && st.weeklyEvidence.length) return 'builder';
    var draft = buildNextPracticeDraft(key, summary);
    var zone = draft && draft.zone;
    if (zone === 'hilo' || zone === 'bridge') return 'bridge';
    if (zone === 'hs' || zone === 'advanced') return 'advanced';
    return 'builder';
  }

  function summarizeSessions(rawSessions, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var input = Array.isArray(rawSessions) ? rawSessions : [];
    var byId = Object.create(null);
    var sessions = [];
    var readingSessionCount = 0;
    input.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var sid = cleanText(s.sessionId, 64) || ('session-' + idx);
      if (own(byId, sid)) return;
      byId[sid] = true;
      sessions.push(s);
      if (!mathSession(s) && s.domain !== 'typing' && s.domain !== 'stem') readingSessionCount += 1;
    });

    var acc = Object.create(null);
    STRAND_ORDER.forEach(function (key) {
      var def = STRAND_DEFS[key];
      acc[key] = {
        strand: key,
        weeklyEvidence: [],
        label: def.label,
        shortLabel: def.shortLabel,
        makerHref: def.makerHref,
        makerLabel: def.makerLabel,
        scaffoldLabel: def.scaffoldLabel,
        sessions: 0,
        items: 0,
        correct: 0,
        firstTry: 0,
        scaffoldItems: 0,
        ruleCardCount: 0,
        lookbackCount: 0,
        hintCount: 0,
        stepDownCount: 0,
        latestMazeScore: null,
        latestMazeNet: null,
        mazeThreeErrors: false,
        _latestMazeTime: -1,
        _missMap: Object.create(null),
        _missList: [],
        _trendPoints: [],
        _subSkills: key === 'word_study_morphology' ? {
          phonics_heart_words: { key: 'phonics_heart_words', label: 'Phonics & Heart Words', items: 0, correct: 0, firstTry: 0, writtenCount: 0 },
          morphology: { key: 'morphology', label: 'Morphology', items: 0, correct: 0, firstTry: 0, writtenCount: 0 },
          deep_vocab: { key: 'deep_vocab', label: 'Deep Vocab', items: 0, correct: 0, firstTry: 0, writtenCount: 0 },
        } : null,
      };
    });

    var mathAcc = Object.create(null);
    MATH_STRAND_ORDER.forEach(function (key) {
      var def = MATH_STRAND_DEFS[key];
      mathAcc[key] = {
        strand: key,
        label: def.label,
        shortLabel: def.shortLabel,
        makerHref: def.makerHref,
        makerLabel: def.makerLabel,
        scaffoldLabel: def.scaffoldLabel,
        sessions: 0,
        items: 0,
        correct: 0,
        firstTry: 0,
        scaffoldItems: 0,
        hintCount: 0,
        _missMap: Object.create(null),
        _missList: [],
        _trendPoints: [],
      };
    });
    var mathSessionCount = 0;

    var TOOL_LABELS = {
      readaloud: 'Read aloud',
      wordreplays: 'Word audio replays',
      vocab_glossary: 'Word-parts glossary',
      active_highlight: 'Active reading highlights',
      click_to_cite: 'Click-to-cite quotes',
      grammar_ref: 'Syntax quick-reference',
      rule_card_used: 'Rule cards',
      rulecard: 'Rule cards',
      lookback_used: 'Look-back hints',
      lookback: 'Look-back hints',
      step_down_rescue: 'Step-down rescue cards',
      guided_rescue_pass: 'Guided practice checks',
      rescue_transfer_pass: 'Mastery transfer checks',
      signal_words: 'Signal-word spotlight',
      vocab_preview: 'Pre-reading vocab warm-up',
      comp_strategy: 'Reading strategy tips',
      evidence_filter: 'Evidence filter check',
      organizer_tip: 'Graphic organizer tip',
      syllable_strategy: 'Syllable division strategy',
      affix_key: 'Affix quick key',
      punct_test: 'Punctuation & boundary test',
      connector_guide: 'Connector meaning map',
      revision_check: '3-point revision check',
      clause_helper: 'Clause diagnostic helper',
      mentor_example: 'Mentor response comparisons',
      cognate_bridge: 'Cognate bridges',
      model_viewed: 'Pre-lesson worked models',
    };
    var toolCounts = Object.create(null);
    var writtenPortfolio = [];
    var wordHistoryMap = Object.create(null);
    var mathSkillHistoryMap = Object.create(null);
    var NON_SCORED_ACTS = { morph_model: 1, comp_model: 1, gram_model: 1, comp_reflect: 1, hs_placement_summary: 1, math_placement_summary: 1 };

    var totalActiveSeconds = 0;
    var daysMap = Object.create(null);
    var history = [];
    var trails = [];
    var resultsReader = root && root.AlloPacketResults;
    if (!resultsReader && typeof require === 'function') resultsReader = require('./packets_runtime/packets_results_reader.js');
    var latestLearner = '';
    var latestLearnerTime = -1;
    var pathwayStats = {
      sessions: 0,
      items: 0,
      firstTry: 0,
      correct: 0,
      highestStep: 0,
      latestStep: 0,
      guidedCorrect: 0,
      lessonCorrect: 0,
      clueRequests: 0,
      listenRequests: 0,
      needsTeacherAlerts: [],
      _alertKeys: Object.create(null),
      capstoneCompletedSteps: [],
      _capstoneMap: Object.create(null),
      miniBooksCompleted: [],
      _miniBookMap: Object.create(null),
      oralChecks: [],
      _oralKeys: Object.create(null),
      latestDate: '',
      latestTime: -1,
    };
    var mathPathwayStats = {
      sessions: 0,
      items: 0,
      firstTry: 0,
      correct: 0,
      highestStep: 0,
      latestStep: 0,
      needsTeacherAlerts: [],
      _alertKeys: Object.create(null),
      capstoneCompletedSteps: [],
      _capstoneMap: Object.create(null),
      latestDate: '',
      latestTime: -1,
    };
    var fluencyProgress = [];
    var myTrickyWords = [];
    var seenTrickyMap = Object.create(null);
    var addTrickyWord = function (rawW) {
      var c = cleanText(rawW, 32).replace(/[^A-Za-z'-]/g, '').toLowerCase();
      if (c && !seenTrickyMap[c] && myTrickyWords.length < 16) {
        seenTrickyMap[c] = true;
        myTrickyWords.push(c);
      }
    };

    sessions.forEach(function (s) {
      var activeSec = sessionActiveSeconds(s);
      // The snapshot totals and study goals cover reading and math. Other
      // activities keep their own time and still appear in the history.
      var dStr = cleanText(s.date, 20);
      if (s.domain !== 'typing' && s.domain !== 'stem') {
        totalActiveSeconds += activeSec;
        if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) daysMap[dStr] = true;
      }
      var sLearner = cleanText(s.learner, 60);
      var sTime = sessionSortKey(s);
      if (sLearner && sTime >= latestLearnerTime) {
        latestLearner = sLearner;
        latestLearnerTime = sTime;
      }

      var sessionStrands = Object.create(null);
      var story = resultsReader && resultsReader.storyTrailReport && resultsReader.storyTrailReport(s);
      var week = story ? null : weeklyPlaylist(s);
      if (story) {
        if (/^story-trail-cottage-/.test(s.sessionId || '')) {
          // Previously stored saves used a synthetic correct answer per story.
          story = resultsReader.storyTrailReport(Object.assign({}, s, { items: [] }));
          story.step = 0;
          story.completedStories = Math.max(0, Math.round(Number(s.items && s.items.length || (s.summary && s.summary.done)) || 0));
        }
        story.dateLabel = formatDate(s.date);
        story.sortKey = sTime;
        trails.push(story);
      }
      var sessionStrandStats = Object.create(null);
      var sessionMathStrands = Object.create(null);
      var sessionMathStrandStats = Object.create(null);
      var hasPlacement = cleanText(s.measure, 40).toLowerCase() === 'hs_reading_placement';
      var hasMathPlacement = cleanText(s.measure, 40).toLowerCase() === 'hs_math_placement';
      var isMathSess = mathSession(s);
      var hasPathway = !isMathSess && (
        (Number.isInteger(s.pathwayStep) && s.pathwayStep >= 1)
        || /^guided-reading-pathway(?:-|$)/i.test(cleanText(s.packetId, 80))
        || (Array.isArray(s.capstoneCompletedSteps) && s.capstoneCompletedSteps.length > 0)
        || (Array.isArray(s.miniBooksCompleted) && s.miniBooksCompleted.length > 0)
        || (Array.isArray(s.oralChecks) && s.oralChecks.length > 0)
        || (Array.isArray(s.needsTeacherAlerts) && s.needsTeacherAlerts.length > 0)
      );
      var lastItemStep = 0;
      var hasMathPathway = isGuidedMathPathwaySession(s)
        || cleanText(s.measure, 40).toLowerCase() === 'guided_math_pathway'
        || (isMathSess && Number.isInteger(s.pathwayStep) && s.pathwayStep >= 1);
      var typing = s.domain === 'typing' || s.activity === 'typing_practice' || !!s.typingMetrics;
      var sAttempted = 0;
      var sFirstTry = 0;
      var sCorrect = 0;

      // A typing attempt reports character accuracy, never a single first-try item.
      var items = !typing && Array.isArray(s.items) ? s.items : [];
      items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var actLow = cleanText(it.activity, 40).toLowerCase();
        if ((actLow === 'pathway_step' || actLow === 'pathway_needs_teacher') && !it.practice && it.scored !== false && it.attempted !== false) {
          hasPathway = true;
          pathwayStats.items += 1;
          sAttempted += 1;
          var level = Number(it.helpLevel || it.help_level) || 0;
          var used = parseSupportsMap(it.supports);
          if (used.clue_requested) pathwayStats.clueRequests += 1;
          if (used.listen_requested) pathwayStats.listenRequests += 1;
          if (it.correct) {
            pathwayStats.correct += 1;
            sCorrect += 1;
            if (level >= 2) pathwayStats.lessonCorrect += 1;
            else if (level === 1 || used.clue_requested) pathwayStats.guidedCorrect += 1;
            else if (it.firstTry && !(Number(it.tries || it.attempts) > 1)) {
              pathwayStats.firstTry += 1;
              sFirstTry += 1;
            }
          }
          var rawTag = cleanText(it.target || it.itemId || it.sound || it.missedSound || it.missed_sound, 80);
          var stepM = /step[_\s-]?(\d+)/i.exec(rawTag);
          var stNum = stepM && Number(stepM[1]) <= 16 ? Number(stepM[1]) : 0;
          if (stNum) lastItemStep = stNum;
          if (stNum > pathwayStats.highestStep) pathwayStats.highestStep = stNum;
          if (actLow === 'pathway_needs_teacher' || cleanText(it.teachKind || it.teach_kind, 30).toLowerCase() === 'needs_teacher') {
            var normAlertCode = rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'pattern';
            var aKey = 'step' + (stNum || 1) + ':' + normAlertCode;
            if (!own(pathwayStats._alertKeys, aKey)) {
              pathwayStats._alertKeys[aKey] = true;
              pathwayStats.needsTeacherAlerts.push({
                step: stNum || 1,
                word: cleanText(it.word, 40),
                skill: rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '').replace(/_/g, ' ') || 'pattern',
              });
            }
          }
          return;
        }
        var rawSup = parseSupportsMap(it.supports);
        Object.keys(rawSup).forEach(function (sk) {
          var nice = own(TOOL_LABELS, sk) ? TOOL_LABELS[sk] : '';
          if (nice) toolCounts[nice] = (toolCounts[nice] || 0) + rawSup[sk];
        });
        if (actLow === 'comp_reflect') {
          var rArr = Array.isArray(it.responses) ? it.responses : [];
          var wTxt = cleanText((rArr.length ? rArr[rArr.length - 1] : '') || it.answer || '', 260);
          if (wTxt && !/^(recorded|traced|read|skipped)$/i.test(wTxt)) {
            writtenPortfolio.push({
              date: dStr,
              dateLabel: formatDate(dStr),
              sortKey: sTime,
              title: cleanText(s.title, 80) || 'Guided Comprehension',
              text: wTxt,
            });
          }
          sessionStrands.comprehension_strategy = true;
          return;
        }
        if (actLow === 'tiered_writing' || actLow === 'vocab_own_it') {
          var twArr = Array.isArray(it.responses) ? it.responses : [];
          var twTxt = cleanText((twArr.length ? twArr[twArr.length - 1] : '') || it.answer || '', actLow === 'tiered_writing' ? 560 : 260);
          if (twTxt && !/^(recorded|traced|read|skipped)$/i.test(twTxt)) {
            writtenPortfolio.push({
              date: dStr,
              dateLabel: formatDate(dStr),
              sortKey: sTime,
              title: cleanText(s.title, 80) || (actLow === 'vocab_own_it' ? 'Vocabulary Own It' : 'Structured Writing'),
              text: twTxt,
            });
          }
          if (actLow === 'tiered_writing') {
            sessionStrands.grammar_syntax = true;
          } else {
            sessionStrands.word_study_morphology = true;
            if (acc.word_study_morphology && acc.word_study_morphology._subSkills) {
              acc.word_study_morphology._subSkills.deep_vocab.writtenCount += 1;
            }
          }
          return;
        }
        if (actLow === 'read_along') {
          var raResps = Array.isArray(it.responses) ? it.responses : [];
          var coldS = 0, warmS = 0, prosTags = [];
          raResps.forEach(function (entry) {
            var strE = cleanText(entry, 240);
            if (/^fluency_reads:/i.test(strE)) {
              var cm = /cold(?:Sec)?\s*[:=]\s*(\d+)/i.exec(strE);
              var wm = /warm(?:Sec)?\s*[:=]\s*(\d+)/i.exec(strE);
              if (cm) coldS = Number(cm[1]) || 0;
              if (wm) warmS = Number(wm[1]) || 0;
            } else if (/^prosody_check:/i.test(strE)) {
              if (/expr/i.test(strE)) prosTags.push('Expression');
              if (/phrase/i.test(strE)) prosTags.push('Phrasing');
              if (/smooth/i.test(strE)) prosTags.push('Smoothness');
              if (/pace/i.test(strE)) prosTags.push('Pace');
            } else if (/^tricky_words:/i.test(strE)) {
              strE.replace(/^tricky_words:\s*/i, '').split(/[,;\s]+/).forEach(addTrickyWord);
            }
          });
          if (coldS > 0 || warmS > 0 || prosTags.length) {
            fluencyProgress.push({
              date: dStr,
              dateLabel: formatDate(dStr),
              sortKey: sTime,
              title: cleanText(s.title, 80) || 'Read-Along Fluency',
              coldSec: coldS,
              warmSec: warmS,
              deltaSec: (coldS > 0 && warmS > 0) ? (coldS - warmS) : 0,
              prosodyChecks: prosTags,
            });
          }
          sessionStrands.maze_fluency = true;
          return;
        }
        var st = classifyItemStrand(it, s);
        var mSt = st ? '' : classifyMathStrand(it, s);
        if (st === 'hs_reading_placement') {
          hasPlacement = true;
          if (!it.practice && it.attempted !== false && actLow === 'hs_placement_item') {
            sAttempted += 1;
            if (it.correct) sCorrect += 1;
            if (it.firstTry) sFirstTry += 1;
          }
          return;
        }
        if (mSt === 'hs_math_placement') {
          hasMathPlacement = true;
          return;
        }
        if (it.practice || it.scored === false || it.attempted === false || own(NON_SCORED_ACTS, actLow)) return;
        sAttempted += 1;
        if (it.correct) sCorrect += 1;
        if (it.firstTry) sFirstTry += 1;
        if (mSt && own(mathAcc, mSt)) {
          if (actLow === 'math_placement_item') hasMathPlacement = true;
          if (actLow === 'guided_math_pathway') hasMathPathway = true;
          if (hasMathPathway) {
            mathPathwayStats.items += 1;
            if (it.correct) mathPathwayStats.correct += 1;
            if (it.firstTry && it.correct) mathPathwayStats.firstTry += 1;
          }
          sessionMathStrands[mSt] = true;
          if (!sessionMathStrandStats[mSt]) sessionMathStrandStats[mSt] = { items: 0, firstTry: 0 };
          sessionMathStrandStats[mSt].items += 1;
          if (it.firstTry) sessionMathStrandStats[mSt].firstTry += 1;
          var mBucket = mathAcc[mSt];
          mBucket.items += 1;
          if (it.correct) mBucket.correct += 1;
          if (it.firstTry) mBucket.firstTry += 1;
          if (!it.firstTry || !it.correct) {
            var mMiss = cleanText(it.word || it.target || it.itemId, 60);
            var mKey = mMiss.toLowerCase();
            if (mMiss && mKey && !(mKey in {})) {
              if (!own(mBucket._missMap, mKey)) {
                var mEntry = { key: mKey, label: mMiss, count: 1, order: mBucket._missList.length };
                mBucket._missMap[mKey] = mEntry;
                mBucket._missList.push(mEntry);
              } else {
                mBucket._missMap[mKey].count += 1;
              }
            }
          }
          var mSup = parseSupportsMap(it.supports);
          var hasMathHint = (mSup.hint || 0) > 0 || (mSup.math_hint || 0) > 0 || (mSup.strategy_hint || 0) > 0 || (mSup.worked_example || 0) > 0 || (mSup.step_hint || 0) > 0 || (mSup.step_down_rescue || 0) > 0;
          if (hasMathHint) {
            mBucket.hintCount += 1;
            mBucket.scaffoldItems += 1;
          }
          var rescueRecovered = (mSup.rescue_transfer_pass || 0) > 0;
          Object.keys(mSup).forEach(function (dk) {
            if (own(MATH_DIAG_FRIENDLY, dk)) {
              if (!own(mathSkillHistoryMap, dk)) {
                mathSkillHistoryMap[dk] = {
                  key: dk,
                  label: MATH_DIAG_FRIENDLY[dk].label,
                  strand: MATH_DIAG_FRIENDLY[dk].strand,
                  cue: MATH_DIAG_FRIENDLY[dk].cue,
                  misses: 0,
                  lastMissTime: -1,
                  lastMasteryTime: -1,
                };
              }
              mathSkillHistoryMap[dk].misses += mSup[dk];
              if (sTime >= mathSkillHistoryMap[dk].lastMissTime) mathSkillHistoryMap[dk].lastMissTime = sTime;
              if (rescueRecovered && sTime >= mathSkillHistoryMap[dk].lastMasteryTime) {
                mathSkillHistoryMap[dk].lastMasteryTime = sTime + 1;
              }
            }
          });
          var msSkillId = cleanText(it.word || it.itemId, 60);
          var msSkillKey = msSkillId.toLowerCase();
          if (msSkillId && msSkillKey && !(msSkillKey in {})) {
            if (!it.firstTry || !it.correct) {
              if (!own(mathSkillHistoryMap, msSkillKey)) {
                var niceSkill = msSkillId.replace(/^ms_(?:rat|alg|geo)_u\d+_/i, '').replace(/[_-]+/g, ' ').trim();
                mathSkillHistoryMap[msSkillKey] = {
                  key: msSkillKey,
                  label: niceSkill ? (MATH_STRAND_DEFS[mSt].shortLabel + ': ' + niceSkill) : (MATH_STRAND_DEFS[mSt].shortLabel + ' practice item'),
                  strand: mSt,
                  cue: MATH_STRAND_DEFS[mSt].reteachDetail,
                  misses: 0,
                  lastMissTime: -1,
                  lastMasteryTime: -1,
                };
              }
              mathSkillHistoryMap[msSkillKey].misses += 1;
              if (sTime >= mathSkillHistoryMap[msSkillKey].lastMissTime) mathSkillHistoryMap[msSkillKey].lastMissTime = sTime;
              if (rescueRecovered && sTime >= mathSkillHistoryMap[msSkillKey].lastMasteryTime) {
                mathSkillHistoryMap[msSkillKey].lastMasteryTime = sTime + 1;
              }
            } else if (own(mathSkillHistoryMap, msSkillKey)) {
              if (sTime >= mathSkillHistoryMap[msSkillKey].lastMasteryTime) {
                mathSkillHistoryMap[msSkillKey].lastMasteryTime = sTime;
              }
            }
          }
          return;
        }
        if (!st || !own(acc, st)) return;

        sessionStrands[st] = true;
        if (!sessionStrandStats[st]) sessionStrandStats[st] = { items: 0, firstTry: 0 };
        sessionStrandStats[st].items += 1;
        if (it.firstTry) sessionStrandStats[st].firstTry += 1;
        var bucket = acc[st];
        bucket.items += 1;
        if (it.correct) bucket.correct += 1;
        if (it.firstTry) bucket.firstTry += 1;

        if (st === 'word_study_morphology') {
          if (bucket._subSkills) {
            var subKey = (/^morph_/.test(actLow) || cleanText(s.measure, 48).toLowerCase() === 'morphology_items')
              ? 'morphology'
              : ((/^vocab_/.test(actLow) || actLow === 'cognate_match' || cleanText(s.measure, 48).toLowerCase() === 'vocab_items' || cleanText(s.measure, 48).toLowerCase() === 'cognate_match_items')
                ? 'deep_vocab'
                : 'phonics_heart_words');
            var subBucket = bucket._subSkills[subKey];
            if (subBucket) {
              subBucket.items += 1;
              if (it.correct) subBucket.correct += 1;
              if (it.firstTry) subBucket.firstTry += 1;
            }
          }
          var wWord = cleanText(it.word, 40);
          var wKey = wWord.toLowerCase();
          if (wWord && /^[a-z][a-z'-]{2,31}$/i.test(wWord) && !(wKey in {})) {
            if (!own(wordHistoryMap, wKey)) {
              wordHistoryMap[wKey] = { word: wWord, misses: 0, lastMissTime: -1, lastFirstTryTime: -1 };
            }
            if (!it.firstTry || !it.correct) {
              wordHistoryMap[wKey].misses += 1;
              if (sTime >= wordHistoryMap[wKey].lastMissTime) wordHistoryMap[wKey].lastMissTime = sTime;
            } else if (sTime >= wordHistoryMap[wKey].lastFirstTryTime) {
              wordHistoryMap[wKey].lastFirstTryTime = sTime;
            }
          }
        }
        if (!it.firstTry || !it.correct) {
          var missLabel = cleanText(it.word || it.target || it.itemId, 60);
          var missKey = missLabel.toLowerCase();
          if (missLabel && missKey && !(missKey in {})) {
            if (!own(bucket._missMap, missKey)) {
              var entry = { key: missKey, label: missLabel, count: 1, order: bucket._missList.length };
              bucket._missMap[missKey] = entry;
              bucket._missList.push(entry);
            } else {
              bucket._missMap[missKey].count += 1;
            }
          }
        }

        var sup = parseSupportsMap(it.supports);
        var hasRule = (sup.rule_card_used || 0) > 0 || (sup.rulecard || 0) > 0;
        var hasLookback = (sup.lookback_used || 0) > 0 || (sup.lookback || 0) > 0;
        var hasHint = (sup.hint || 0) > 0;
        var hasStepDown = (sup.step_down_rescue || 0) > 0;
        if (hasRule) bucket.ruleCardCount += 1;
        if (hasLookback) bucket.lookbackCount += 1;
        if (hasHint) bucket.hintCount += 1;
        if (hasStepDown) bucket.stepDownCount += 1;
        if (hasRule || hasLookback || hasHint || hasStepDown) bucket.scaffoldItems += 1;
      });

      Object.keys(sessionStrands).forEach(function (k) {
        acc[k].sessions += 1;
        if (sessionStrandStats[k] && sessionStrandStats[k].items > 0) {
          if (week) acc[k].weeklyEvidence.push({ band: week.band, track: week.track, week: week.week, time: sTime });
          acc[k]._trendPoints.push({
            date: dStr,
            dateLabel: formatDate(dStr),
            sortKey: sTime,
            pct: Math.round((sessionStrandStats[k].firstTry / sessionStrandStats[k].items) * 100),
            title: cleanText(s.title, 60) || acc[k].shortLabel,
          });
        }
      });

      var matchedMathKeys = MATH_STRAND_ORDER.filter(function (k) { return !!sessionMathStrands[k]; });
      if (matchedMathKeys.length || hasMathPlacement || hasMathPathway) mathSessionCount += 1;
      matchedMathKeys.forEach(function (k) {
        mathAcc[k].sessions += 1;
        if (sessionMathStrandStats[k] && sessionMathStrandStats[k].items > 0) {
          mathAcc[k]._trendPoints.push({
            date: dStr,
            dateLabel: formatDate(dStr),
            sortKey: sTime,
            pct: Math.round((sessionMathStrandStats[k].firstTry / sessionMathStrandStats[k].items) * 100),
            title: cleanText(s.title, 60) || mathAcc[k].shortLabel,
          });
        }
      });

      // Capture Maze 3-minute check score metadata when present.
      if (sessionStrands.maze_fluency || cleanText(s.measure, 40).toLowerCase() === 'maze_correct_3m') {
        var mTime = sessionSortKey(s);
        var mBucket = acc.maze_fluency;
        if (!sessionStrands.maze_fluency) {
          mBucket.sessions += 1;
          sessionStrands.maze_fluency = true;
        }
        if (mTime >= mBucket._latestMazeTime) {
          mBucket._latestMazeTime = mTime;
          if (s.score && finiteNum(s.score.score) !== null) {
            mBucket.latestMazeScore = Math.round(Number(s.score.score));
          }
          if (s.mazeNet && finiteNum(s.mazeNet.net) !== null) {
            mBucket.latestMazeNet = Math.round(Number(s.mazeNet.net));
          }
          mBucket.mazeThreeErrors = !!s.mazeCeiling;
        }
      }

      if (hasPathway) {
        pathwayStats.sessions += 1;
        // A targeted round can span several levels without moving the map.
        // The return's own step is authoritative, including after a student
        // moves back for review. Older files may only have an item tag.
        var mapMatch = /step[-_\s]+(\d+)\b/i.exec(cleanText(s.packetId, 100) + ' ' + cleanText(s.title, 100));
        var mapStep = Number(s.pathwayStep || (mapMatch && mapMatch[1]));
        if (!Number.isInteger(mapStep) || mapStep < 1 || mapStep > 16) mapStep = lastItemStep;
        if (mapStep > pathwayStats.highestStep) pathwayStats.highestStep = mapStep;
        if (sTime >= pathwayStats.latestTime) {
          pathwayStats.latestTime = sTime;
          pathwayStats.latestDate = dStr;
          pathwayStats.latestStep = mapStep;
        }
        cleanPathwayStepList(s.capstoneCompletedSteps, 16).forEach(function (cs) {
          if (!own(pathwayStats._capstoneMap, cs)) {
            pathwayStats._capstoneMap[cs] = true;
            pathwayStats.capstoneCompletedSteps.push(cs);
          }
        });
        cleanPathwayStepList(s.miniBooksCompleted, 16).forEach(function (bs) {
          if (!own(pathwayStats._miniBookMap, bs)) {
            pathwayStats._miniBookMap[bs] = true;
            pathwayStats.miniBooksCompleted.push(bs);
          }
        });
        cleanPathwayAlerts(s.needsTeacherAlerts, mapStep || 1).forEach(function (al) {
          var normCode = String(al.skillCode || al.skill || 'pattern').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'pattern';
          var aKey = 'step' + al.step + ':' + normCode;
          if (!own(pathwayStats._alertKeys, aKey)) {
            pathwayStats._alertKeys[aKey] = true;
            pathwayStats.needsTeacherAlerts.push({
              step: al.step,
              word: al.word,
              skill: al.skill || normCode.replace(/_/g, ' '),
            });
          }
        });
        cleanOralChecks(s.oralChecks).forEach(function (oc, ocIdx) {
          var oKey = (oc.recordedAt || dStr || '') + '|' + oc.step + '|' + oc.wcpm + '|' + oc.accuracyPct + '|' + oc.passageTitle.toLowerCase();
          if (!own(pathwayStats._oralKeys, oKey)) {
            pathwayStats._oralKeys[oKey] = true;
            var parsedTs = oc.recordedAt ? Date.parse(oc.recordedAt) : NaN;
            var sortTs = isFinite(parsedTs) ? parsedTs : (sTime + ocIdx);
            pathwayStats.oralChecks.push({
              wcpm: oc.wcpm,
              accuracyPct: oc.accuracyPct,
              selfCorrections: oc.selfCorrections,
              passageTitle: oc.passageTitle,
              step: oc.step,
              recordedAt: oc.recordedAt || dStr || '',
              _sortTs: sortTs,
            });
          }
        });
      }
      if (hasMathPathway) {
        mathPathwayStats.sessions += 1;
        var mathStepM = /step[-_\s]+(\d+)\b/i.exec(cleanText(s.packetId, 100) + ' ' + cleanText(s.title, 100));
        var mStep = extractMathStepFromSession(s) || Number((mathStepM && mathStepM[1]) || 1);
        mStep = Math.max(1, Math.min(MATH_STEP_COUNT, Math.round(isFinite(mStep) ? mStep : 1)));
        if (mStep > mathPathwayStats.highestStep) mathPathwayStats.highestStep = mStep;
        if (sTime >= mathPathwayStats.latestTime) {
          mathPathwayStats.latestTime = sTime;
          mathPathwayStats.latestDate = dStr;
          mathPathwayStats.latestStep = mStep;
        }
        cleanPathwayStepList(s.capstoneCompletedSteps, MATH_STEP_COUNT).forEach(function (cs) {
          if (!own(mathPathwayStats._capstoneMap, cs)) {
            mathPathwayStats._capstoneMap[cs] = true;
            mathPathwayStats.capstoneCompletedSteps.push(cs);
          }
        });
        cleanPathwayAlerts(s.needsTeacherAlerts, mStep, MATH_STEP_COUNT).forEach(function (al) {
          var normCode = String(al.skillCode || al.skill || 'pattern').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'pattern';
          var aKey = 'step' + al.step + ':' + normCode;
          if (!own(mathPathwayStats._alertKeys, aKey)) {
            mathPathwayStats._alertKeys[aKey] = true;
            mathPathwayStats.needsTeacherAlerts.push({
              step: al.step,
              word: al.word,
              skill: al.skill || normCode.replace(/_/g, ' '),
            });
          }
        });
      }

      var matchedKeys = STRAND_ORDER.filter(function (k) { return !!sessionStrands[k]; });
      var strandKey = '';
      var strandLabel = 'Reading practice';
      if (typing || s.domain === 'stem') {
        strandKey = typing ? 'typing' : 'stem';
        strandLabel = typing ? 'Typing practice' : 'STEM lab';
      } else if (story) {
        strandKey = 'story_trail';
        strandLabel = story.subject === 'math' ? 'Story Trail · Math' : (story.subject === 'vocab' ? 'Story Trail · Vocabulary' : 'Story Trail · Phonics');
        sAttempted = story.attempted;
        sFirstTry = story.firstTry;
        sCorrect = story.correct;
      } else if (hasPathway && matchedKeys.length === 0 && matchedMathKeys.length === 0) {
        strandKey = 'guided_pathway';
        strandLabel = 'Guided Reading Pathway';
      } else if (hasMathPlacement && matchedKeys.length === 0) {
        strandKey = 'hs_math_placement';
        strandLabel = '3-Strand Math Placement Check';
      } else if (hasPlacement && matchedKeys.length === 0) {
        strandKey = 'hs_reading_placement';
        strandLabel = '3-Strand Placement Check';
      } else if (matchedKeys.length === 0 && matchedMathKeys.length === 1) {
        strandKey = matchedMathKeys[0];
        strandLabel = MATH_STRAND_DEFS[matchedMathKeys[0]].label;
      } else if (matchedKeys.length === 0 && matchedMathKeys.length > 1) {
        strandKey = 'math_multi';
        strandLabel = 'Math (' + matchedMathKeys.map(function (k) { return MATH_STRAND_DEFS[k].shortLabel; }).join(' + ') + ')';
      } else if (matchedKeys.length === 1) {
        strandKey = matchedKeys[0];
        strandLabel = STRAND_DEFS[matchedKeys[0]].label;
      } else if (matchedKeys.length > 1) {
        strandKey = 'playlist_multi';
        strandLabel = 'Multi-strand (' + matchedKeys.map(function (k) { return STRAND_DEFS[k].shortLabel; }).join(' + ') + ')';
      }

      var sumObj = s.summary && typeof s.summary === 'object' ? s.summary : null;
      if (s.readingReview && !sAttempted) sumObj = null;
      var rowFirstTryPct = sAttempted > 0
        ? Math.round((sFirstTry / sAttempted) * 100)
        : (sumObj && finiteNum(sumObj.firstTryPct) !== null ? clampPct(sumObj.firstTryPct) : null);
      var rowAccPct = sAttempted > 0
        ? Math.round((sCorrect / sAttempted) * 100)
        : (sumObj && finiteNum(sumObj.accuracyPct) !== null ? clampPct(sumObj.accuracyPct) : null);

      if (typing) {
        sumObj = null;
        rowFirstTryPct = null;
        var typingMetrics = s.typingMetrics || {};
        rowAccPct = typingMetrics.accuracyPct == null ? null : clampPct(typingMetrics.accuracyPct);
        if (rowAccPct != null) strandLabel += ' \u00b7 ' + rowAccPct + '% accuracy';
        if (!canCompareSpeed(typingMetrics)) strandLabel += ' \u00b7 Practice only';
      }

      history.push({
        sessionId: cleanText(s.sessionId, 64),
        date: dStr,
        dateLabel: formatDate(dStr),
        sortKey: sessionSortKey(s),
        title: cleanText(s.title, 80) || cleanText(s.packetId, 80) || 'Reading packet',
        strandKey: strandKey,
        strandLabel: strandLabel,
        reviewNote: resultsReader && resultsReader.readingNotices ? resultsReader.readingNotices([s])[0] : null,
        mode: s.mode === 'probe' ? 'check' : 'practice',
        firstTryPct: rowFirstTryPct,
        accuracyPct: rowAccPct,
        itemsAttempted: sAttempted || (sumObj && finiteNum(sumObj.attempted)) || 0,
        activeSeconds: activeSec,
        minutesLabel: formatMinutes(activeSec),
        sourceFile: cleanText(s.sourceFile, 120),
      });
    });

    history.sort(function (a, b) {
      if (b.sortKey !== a.sortKey) return b.sortKey - a.sortKey;
      return String(a.title).localeCompare(String(b.title));
    });

    var byStrand = {};
    var strandList = STRAND_ORDER.map(function (key) {
      var b = acc[key];
      var firstTryPct = b.items > 0 ? Math.round((b.firstTry / b.items) * 100) : null;
      var accuracyPct = b.items > 0 ? Math.round((b.correct / b.items) * 100) : null;
      var scaffoldRatePct = b.items > 0 ? Math.round((b.scaffoldItems / b.items) * 100) : 0;
      var missedItems = b._missList.slice().sort(function (a, c) {
        if (c.count !== a.count) return c.count - a.count;
        return a.order - c.order;
      }).map(function (entry) { return entry.label; }).slice(0, 12);
      var trend = b._trendPoints.slice().sort(function (a, c) {
        return a.sortKey - c.sortKey;
      }).slice(-10);
      var trendDelta = trend.length >= 2 ? (trend[trend.length - 1].pct - trend[0].pct) : null;
      var stat = {
        strand: b.strand,
        label: b.label,
        shortLabel: b.shortLabel,
        makerHref: b.makerHref,
        makerLabel: b.makerLabel,
        scaffoldLabel: b.scaffoldLabel,
        sessions: b.sessions,
        weeklyEvidence: b.weeklyEvidence,
        items: b.items,
        correct: b.correct,
        firstTry: b.firstTry,
        firstTryPct: firstTryPct,
        accuracyPct: accuracyPct,
        scaffoldItems: b.scaffoldItems,
        ruleCardCount: b.ruleCardCount,
        lookbackCount: b.lookbackCount,
        hintCount: b.hintCount,
        stepDownCount: b.stepDownCount,
        scaffoldRatePct: scaffoldRatePct,
        latestMazeScore: b.latestMazeScore,
        latestMazeNet: b.latestMazeNet,
        mazeThreeErrors: b.mazeThreeErrors,
        missedItems: missedItems,
        trend: trend,
        trendDelta: trendDelta,
        subSkills: b._subSkills ? ['phonics_heart_words', 'morphology', 'deep_vocab'].map(function (sk) {
          var sb = b._subSkills[sk];
          return {
            key: sb.key,
            label: sb.label,
            items: sb.items,
            correct: sb.correct,
            firstTry: sb.firstTry,
            writtenCount: sb.writtenCount || 0,
            firstTryPct: sb.items > 0 ? Math.round((sb.firstTry / sb.items) * 100) : null,
            accuracyPct: sb.items > 0 ? Math.round((sb.correct / sb.items) * 100) : null,
          };
        }).filter(function (sb) { return sb.items > 0 || sb.writtenCount > 0; }) : [],
      };
      stat.recommendation = recommendNextStep(stat);
      byStrand[key] = stat;
      return stat;
    });

    var byMathStrand = {};
    var mathStrandList = MATH_STRAND_ORDER.map(function (key) {
      var b = mathAcc[key];
      var firstTryPct = b.items > 0 ? Math.round((b.firstTry / b.items) * 100) : null;
      var accuracyPct = b.items > 0 ? Math.round((b.correct / b.items) * 100) : null;
      var scaffoldRatePct = b.items > 0 ? Math.round((b.scaffoldItems / b.items) * 100) : 0;
      var missedItems = b._missList.slice().sort(function (a, c) {
        if (c.count !== a.count) return c.count - a.count;
        return a.order - c.order;
      }).map(function (entry) { return entry.label; }).slice(0, 12);
      var trend = b._trendPoints.slice().sort(function (a, c) {
        return a.sortKey - c.sortKey;
      }).slice(-10);
      var trendDelta = trend.length >= 2 ? (trend[trend.length - 1].pct - trend[0].pct) : null;
      var stat = {
        strand: b.strand,
        label: b.label,
        shortLabel: b.shortLabel,
        makerHref: b.makerHref,
        makerLabel: b.makerLabel,
        scaffoldLabel: b.scaffoldLabel,
        sessions: b.sessions,
        items: b.items,
        correct: b.correct,
        firstTry: b.firstTry,
        firstTryPct: firstTryPct,
        accuracyPct: accuracyPct,
        scaffoldItems: b.scaffoldItems,
        hintCount: b.hintCount,
        scaffoldRatePct: scaffoldRatePct,
        missedItems: missedItems,
        trend: trend,
        trendDelta: trendDelta,
      };
      stat.recommendation = recommendMathNextStep(stat);
      byMathStrand[key] = stat;
      return stat;
    });

    var placement = analyzePlacement(sessions);
    var mathPlacement = analyzeMathPlacement(sessions);
    var hasMathData = mathSessionCount > 0 || !!mathPlacement || mathPathwayStats.sessions > 0;
    var distinctDays = Object.keys(daysMap).length;
    var totalMinutes = totalActiveSeconds > 0 ? Math.max(1, Math.round(totalActiveSeconds / 60)) : 0;
    var weekly = computeWeeklyMinutes(sessions, opts.weeklyGoalMin || DEFAULT_WEEKLY_GOAL_MIN, opts.now);

    writtenPortfolio.sort(function (a, b) { return b.sortKey - a.sortKey; });
    var helpfulTools = Object.keys(toolCounts).map(function (lbl) {
      return { label: lbl, count: toolCounts[lbl] };
    }).sort(function (a, b) { return b.count - a.count; });
    var wordsToOwn = Object.keys(wordHistoryMap).map(function (wk) {
      var rec = wordHistoryMap[wk];
      return {
        word: rec.word,
        misses: rec.misses,
        masteredLater: rec.misses > 0 && rec.lastFirstTryTime > rec.lastMissTime,
      };
    }).filter(function (w) { return w.misses > 0; }).sort(function (a, b) {
      if (a.masteredLater !== b.masteredLater) return a.masteredLater ? 1 : -1;
      if (b.misses !== a.misses) return b.misses - a.misses;
      return a.word.localeCompare(b.word);
    }).slice(0, 12);

    var mathSkillsToOwn = Object.keys(mathSkillHistoryMap).map(function (mk) {
      var rec = mathSkillHistoryMap[mk];
      return {
        key: rec.key,
        label: rec.label,
        strand: rec.strand,
        cue: rec.cue,
        misses: rec.misses,
        masteredLater: rec.misses > 0 && rec.lastMasteryTime > rec.lastMissTime,
      };
    }).filter(function (m) { return m.misses > 0; }).sort(function (a, b) {
      if (a.masteredLater !== b.masteredLater) return a.masteredLater ? 1 : -1;
      var aDiag = a.key.indexOf('diag_') === 0 ? 0 : 1;
      var bDiag = b.key.indexOf('diag_') === 0 ? 0 : 1;
      if (aDiag !== bDiag) return aDiag - bDiag;
      if (b.misses !== a.misses) return b.misses - a.misses;
      return a.label.localeCompare(b.label);
    }).slice(0, 12);

    var sortedOralChecks = pathwayStats.oralChecks.slice().sort(function (a, b) {
      return a._sortTs - b._sortTs;
    }).slice(-20).map(function (oc) {
      return {
        wcpm: oc.wcpm,
        accuracyPct: oc.accuracyPct,
        selfCorrections: oc.selfCorrections,
        passageTitle: oc.passageTitle,
        step: oc.step,
        recordedAt: oc.recordedAt,
      };
    });
    var oralDeltaWcpm = sortedOralChecks.length >= 2
      ? (sortedOralChecks[sortedOralChecks.length - 1].wcpm - sortedOralChecks[0].wcpm)
      : null;

    var guidedPathway = pathwayStats.sessions > 0 ? {
      sessions: pathwayStats.sessions,
      items: pathwayStats.items,
      firstTry: pathwayStats.firstTry,
      correct: pathwayStats.correct,
      firstTryPct: pathwayStats.items ? Math.round((pathwayStats.firstTry / pathwayStats.items) * 100) : 0,
      highestStep: pathwayStats.highestStep,
      latestStep: pathwayStats.latestStep,
      guidedCorrect: pathwayStats.guidedCorrect,
      lessonCorrect: pathwayStats.lessonCorrect,
      clueRequests: pathwayStats.clueRequests,
      listenRequests: pathwayStats.listenRequests,
      dateLabel: formatDate(pathwayStats.latestDate),
      capstoneCompletedSteps: pathwayStats.capstoneCompletedSteps.slice().sort(function (a, b) { return a - b; }),
      miniBooksCompleted: pathwayStats.miniBooksCompleted.slice().sort(function (a, b) { return a - b; }),
      oralChecks: sortedOralChecks,
      oralLatest: sortedOralChecks.length ? sortedOralChecks[sortedOralChecks.length - 1] : null,
      oralDeltaWcpm: oralDeltaWcpm,
      needsTeacherAlerts: pathwayStats.needsTeacherAlerts.slice(0, 8),
    } : null;

    var guidedMathPathway = mathPathwayStats.sessions > 0 ? {
      sessions: mathPathwayStats.sessions,
      items: mathPathwayStats.items,
      firstTry: mathPathwayStats.firstTry,
      correct: mathPathwayStats.correct,
      firstTryPct: mathPathwayStats.items ? Math.round((mathPathwayStats.firstTry / mathPathwayStats.items) * 100) : null,
      highestStep: Math.max(1, Math.min(MATH_STEP_COUNT, mathPathwayStats.highestStep || 1)),
      latestStep: Math.max(1, Math.min(MATH_STEP_COUNT, mathPathwayStats.latestStep || mathPathwayStats.highestStep || 1)),
      totalSteps: MATH_STEP_COUNT,
      dateLabel: formatDate(mathPathwayStats.latestDate),
      capstoneCompletedSteps: mathPathwayStats.capstoneCompletedSteps.slice().sort(function (a, b) { return a - b; }),
      needsTeacherAlerts: mathPathwayStats.needsTeacherAlerts.slice(0, 8),
    } : null;

    var mathWeekly = hasMathData ? computeMathWeeklyMinutes(sessions) : null;
    var resultsApi = (root && root.AlloPacketResults)
      || (typeof module === 'object' && typeof require === 'function' ? (function () { try { return require('./packets_runtime/packets_results_reader.js'); } catch (_) { return null; } })() : null);
    var mathGrowth = (hasMathData && resultsApi && typeof resultsApi.buildLongitudinalMathGrowth === 'function')
      ? resultsApi.buildLongitudinalMathGrowth(sessions, latestLearner || '')
      : null;

    var outSummary = {
      snapshot: {
        sessionCount: readingSessionCount,
        mathSessionCount: mathSessionCount,
        totalActiveSeconds: totalActiveSeconds,
        totalMinutes: totalMinutes,
        totalMinutesLabel: formatMinutes(totalActiveSeconds),
        distinctDays: distinctDays,
        learner: latestLearner,
        placement: placement,
        readingNotes: resultsReader && resultsReader.readingNotices ? resultsReader.readingNotices(sessions) : [],
        mathPlacement: mathPlacement,
        guidedPathway: guidedPathway,
        guidedMathPathway: guidedMathPathway,
        weekly: weekly,
        mathWeekly: mathWeekly,
      },
      guidedPathway: guidedPathway,
      guidedMathPathway: guidedMathPathway,
      hasMathData: hasMathData,
      mathPlacement: mathPlacement,
      mathGrowth: mathGrowth,
      storyTrails: trails.sort(function (a, b) { return b.sortKey - a.sortKey; }),
      byStrand: byStrand,
      strandList: strandList,
      byMathStrand: byMathStrand,
      mathStrandList: mathStrandList,
      writtenPortfolio: writtenPortfolio.slice(0, 6),
      fluencyProgress: fluencyProgress.sort(function (a, b) { return b.sortKey - a.sortKey; }).slice(0, 8),
      myTrickyWords: myTrickyWords.slice(),
      helpfulTools: helpfulTools.slice(0, 8),
      wordsToOwn: wordsToOwn,
      mathSkillsToOwn: mathSkillsToOwn,
      history: history,
    };
    outSummary.milestones = detectMilestones(outSummary, weekly);
    outSummary.snapshot.milestones = outSummary.milestones;
    return outSummary;
  }

  function buildPlainTextSummary(summary) {
    var sum = summary || summarizeSessions([]);
    var snap = sum.snapshot;
    var lines = [
      'My Reading Progress Summary',
      'For self-paced reading practice — not a standardized test or school grade.',
      'Before comparing first tries, check whether I used a hint or a worked example.',
      '',
      'Snapshot:',
      '- Sessions completed: ' + snap.sessionCount,
      '- Total active reading time: ' + snap.totalMinutesLabel,
      '- Distinct practice days: ' + snap.distinctDays,
    ];
    (snap.readingNotes || []).forEach(function (entry) {
      lines.push('- ' + (entry.id || 'Reading activity') + ' ' + (entry.version || '') + ' · ' + entry.note);
    });
    var pathway = sum.guidedPathway;
    if (pathway) {
      lines.push('- Guided Reading' + (pathway.latestStep ? ' · resume Step ' + pathway.latestStep : '') +
        (pathway.items ? ' · ' + pathway.firstTry + ' of ' + pathway.items + ' right on the first try' +
          ' · ' + pathway.guidedCorrect + ' right with a clue · ' + pathway.lessonCorrect + ' right after a mini-lesson.'
          : ' · Ready to continue. No scored answers yet.'));
    }
    if (sum.storyTrails && sum.storyTrails.length) {
      var story = sum.storyTrails[0];
      lines.push('- Latest Story Trail · ' + story.dateLabel + ' · ' + (story.attempted
        ? story.firstTry + ' of ' + story.attempted + ' right on the first try · ' + story.independent + ' without a clue or model · ' + story.reviewed + ' extra practice.'
        : storyCompletionText(story)));
      if (story.next) lines.push('- ' + (story.target ? 'Try “' + story.target + '”. ' : '') + story.next);
    }
    if (snap.placement) {
      var p = snap.placement;
      lines.push('- Provisional. Confirm new work with a teacher. Latest Placement Check (' + p.dateLabel + ') · ' + p.overallTrackLabel);
      [['word_study', 'Word Study'], ['grammar', 'Grammar'], ['comprehension', 'Comprehension']].forEach(function (spec) {
        var st = p.strands[spec[0]];
        if (st) lines.push('- ' + spec[1] + ' · ' + (st.complete && st.supported === 0 ? st.trackLabel : 'Choose with a teacher') + ' · ' + st.correct + ' of ' + st.total + ' right · ' + formatDate(st.date));
      });
      if (p.complete && p.catNudge) {
        lines.push('- Decoding note: Try the 4-minute Word Reading Check (packets-cat.html) to check foundational word patterns.');
      }
    }
    lines.push('', 'Progress by Strand:');
    sum.strandList.forEach(function (st) {
      if (st.items > 0) {
        lines.push(
          '- ' + st.label + ': ' + st.firstTryPct + '% first-try (' + st.firstTry + '/' + st.items
            + ' items across ' + countWord(st.sessions, 'session') + '; '
            + st.scaffoldLabel + ': ' + st.scaffoldRatePct + '%) -> Next step: ' + st.recommendation.headline
        );
      } else {
        lines.push('- ' + st.label + ': No sessions yet.');
      }
    });
    if (sum.hasMathData || snap.mathPlacement) {
      if (sum.guidedMathPathway) {
        var gmp = sum.guidedMathPathway;
        lines.push(
          '',
          'Guided Math Pathway (' + gmp.dateLabel + '): Step ' + (gmp.latestStep || gmp.highestStep) + ' of ' + MATH_STEP_COUNT
            + (gmp.items > 0 ? (' — ' + countWord(gmp.items, 'problem') + ' (' + gmp.firstTryPct + '% correct on the first try without help)') : '')
        );
      }
      if (snap.mathPlacement) {
        var mp = snap.mathPlacement;
        lines.push(
          '',
          'Latest Math Placement Check (' + mp.dateLabel + '): ' + mp.overallTrackLabel
            + ' (Rational & Integers: ' + mp.strands.rational.trackLabel
            + ' | Algebra & Ratios: ' + mp.strands.algebra.trackLabel
            + ' | Slope, Geometry & Data: ' + mp.strands.geometry_data.trackLabel + ')'
        );
      }
      lines.push('', 'Progress by Math Strand:');
      (sum.mathStrandList || []).forEach(function (st) {
        if (st.items > 0) {
          lines.push(
            '- ' + st.label + ': ' + st.firstTryPct + '% first-try (' + st.firstTry + '/' + st.items
              + ' items across ' + countWord(st.sessions, 'session') + '; '
              + st.scaffoldLabel + ': ' + st.scaffoldRatePct + '%) -> Next step: ' + st.recommendation.headline
          );
        } else {
          lines.push('- ' + st.label + ': No sessions yet.');
        }
      });
    }
    if (sum.history.length) {
      lines.push('', 'Session History:');
      sum.history.slice(0, 20).forEach(function (h) {
        var pctText = h.firstTryPct !== null ? (h.firstTryPct + '% first-try') : 'Completed';
        lines.push('- ' + h.dateLabel + ' | ' + h.title + ' | ' + h.strandLabel + ' | ' + pctText + ' | ' + h.minutesLabel);
      });
    }
    return lines.join('\n');
  }

  // ---------------------------------------------------------------------------
  // Browser UI wiring (pure DOM only)
  // ---------------------------------------------------------------------------
  var CAREGIVER_NOTES_I18N = {
    en: { dir: 'ltr', heading: 'Family & Conference Note', body: 'Every session builds real skill over time \u2014 celebrate steady effort and curiosity! All progress stays privately on this device \u2014 no accounts, no ads, and nothing is uploaded.' },
    es: { dir: 'ltr', heading: 'Nota para la familia y conferencias', body: 'Cada sesi\u00f3n desarrolla habilidades reales con el tiempo \u2014 \u00a1celebre el esfuerzo constante y la curiosidad! Todo el progreso permanece en privado en este dispositivo: sin cuentas, sin anuncios y sin subir datos.' },
    fr: { dir: 'ltr', heading: 'Note pour la famille et les rencontres', body: 'Chaque s\u00e9ance d\u00e9veloppe de vraies comp\u00e9tences au fil du temps \u2014 c\u00e9l\u00e9brez les efforts r\u00e9guliers et la curiosit\u00e9 ! Tout le progr\u00e8s reste en priv\u00e9 sur cet appareil : aucun compte, aucune publicit\u00e9 et aucun envoi en ligne.' },
    zh: { dir: 'ltr', heading: '\u5bb6\u957f\u4e0e\u5bb6\u6821\u6c9f\u901a\u8bf4\u660e', body: '\u6bcf\u4e00\u6b21\u7ec3\u4e60\u90fd\u5728\u624e\u5b9e\u79ef\u7d2f\u80fd\u529b\u2014\u2014\u8bf7\u4e3a\u6301\u7eed\u7684\u52aa\u529b\u548c\u597d\u5947\u5fc3\u9f13\u638c\uff01\u6240\u6709\u8fdb\u5ea6\u4ec5\u79c1\u5bc6\u4fdd\u5b58\u5728\u6b64\u8bbe\u5907\u4e0a\uff0c\u65e0\u9700\u8d26\u53f7\u3001\u65e0\u5e7f\u544a\uff0c\u4e5f\u4e0d\u4f1a\u4e0a\u4f20\u3002' },
    vi: { dir: 'ltr', heading: 'Ghi ch\u00fa d\u00e0nh cho gia \u0111\u00ecnh v\u00e0 bu\u1ed5i h\u1ecdp ph\u1ee5 huynh', body: 'M\u1ed7i bu\u1ed5i h\u1ecdc \u0111\u1ec1u x\u00e2y d\u1ef1ng k\u1ef9 n\u0103ng th\u1ef1c s\u1ef1 theo th\u1eddi gian \u2014 h\u00e3y kh\u00edch l\u1ec7 s\u1ef1 n\u1ed7 l\u1ef1c \u0111\u1ec1u \u0111\u1eb7n v\u00e0 tinh th\u1ea7n ham h\u1ecdc h\u1ecfi! M\u1ecdi ti\u1ebfn b\u1ed9 \u0111\u1ec1u \u0111\u01b0\u1ee3c l\u01b0u ri\u00eang t\u01b0 tr\u00ean thi\u1ebft b\u1ecb n\u00e0y \u2014 kh\u00f4ng t\u00e0i kho\u1ea3n, kh\u00f4ng qu\u1ea3ng c\u00e1o v\u00e0 kh\u00f4ng t\u1ea3i l\u00ean m\u1ea1ng.' },
    ar: { dir: 'rtl', heading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629 \u0648\u0627\u062c\u062a\u0645\u0627\u0639\u0627\u062a \u0623\u0648\u0644\u064a\u0627\u0621 \u0627\u0644\u0623\u0645\u0648\u0631', body: '\u062a\u0628\u0646\u064a \u0643\u0644 \u062c\u0644\u0633\u0629 \u0645\u0647\u0627\u0631\u0627\u062a \u062d\u0642\u064a\u0642\u064a\u0629 \u0645\u0639 \u0645\u0631\u0648\u0631 \u0627\u0644\u0648\u0642\u062a \u2014 \u0627\u062d\u062a\u0641\u0644\u0648\u0627 \u0628\u0627\u0644\u062c\u0647\u062f \u0627\u0644\u0645\u0633\u062a\u0645\u0631 \u0648\u062d\u0628 \u0627\u0644\u0627\u0633\u062a\u0637\u0644\u0627\u0639! \u064a\u0628\u0642\u0649 \u062c\u0645\u064a\u0639 \u0627\u0644\u062a\u0642\u062f\u0645 \u0628\u0634\u0643\u0644 \u062e\u0627\u0635 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062c\u0647\u0627\u0632 \u2014 \u0628\u062f\u0648\u0646 \u062d\u0633\u0627\u0628\u0627\u062a \u0623\u0648 \u0625\u0639\u0644\u0627\u0646\u0627\u062a \u0648\u0644\u0627 \u064a\u062a\u0645 \u0631\u0641\u0639 \u0623\u064a \u0628\u064a\u0627\u0646\u0627\u062a.' },
    ru: { dir: 'ltr', heading: '\u041f\u0430\u043c\u044f\u0442\u043a\u0430 \u0434\u043b\u044f \u0441\u0435\u043c\u044c\u0438 \u0438 \u0440\u043e\u0434\u0438\u0442\u0435\u043b\u044c\u0441\u043a\u0438\u0445 \u0432\u0441\u0442\u0440\u0435\u0447', body: '\u041a\u0430\u0436\u0434\u043e\u0435 \u0437\u0430\u043d\u044f\u0442\u0438\u0435 \u0441\u043e \u0432\u0440\u0435\u043c\u0435\u043d\u0435\u043c \u0440\u0430\u0437\u0432\u0438\u0432\u0430\u0435\u0442 \u0443\u0432\u0435\u0440\u0435\u043d\u043d\u044b\u0435 \u043d\u0430\u0432\u044b\u043a\u0438 \u2014 \u043e\u0442\u043c\u0435\u0447\u0430\u0439\u0442\u0435 \u043f\u043e\u0441\u0442\u043e\u044f\u043d\u043d\u044b\u0435 \u0443\u0441\u0438\u043b\u0438\u044f \u0438 \u043b\u044e\u0431\u043e\u0437\u043d\u0430\u0442\u0435\u043b\u044c\u043d\u043e\u0441\u0442\u044c! \u0412\u0441\u0435 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u044b \u0445\u0440\u0430\u043d\u044f\u0442\u0441\u044f \u0442\u043e\u043b\u044c\u043a\u043e \u043d\u0430 \u044d\u0442\u043e\u043c \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435 \u2014 \u0431\u0435\u0437 \u0430\u043a\u043a\u0430\u0443\u043d\u0442\u043e\u0432, \u0431\u0435\u0437 \u0440\u0435\u043a\u043b\u0430\u043c\u044b \u0438 \u0431\u0435\u0437 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0438 \u0432 \u0441\u0435\u0442\u044c.' },
    fa: { dir: 'rtl', heading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647 \u0648 \u062c\u0644\u0633\u0627\u062a \u0648\u0627\u0644\u062f\u06cc\u0646', body: '\u0647\u0631 \u062c\u0644\u0633\u0647 \u062a\u0645\u0631\u06cc\u0646 \u0628\u0647 \u0645\u0631\u0648\u0631 \u0632\u0645\u0627\u0646 \u0645\u0647\u0627\u0631\u062a \u0648\u0627\u0642\u0639\u06cc \u0645\u06cc\u200c\u0633\u0627\u0632\u062f \u2014 \u062a\u0644\u0627\u0634 \u067e\u06cc\u0648\u0633\u062a\u0647 \u0648 \u06a9\u0646\u062c\u06a9\u0627\u0648\u06cc \u0631\u0627 \u062a\u0634\u0648\u06cc\u0642 \u06a9\u0646\u06cc\u062f! \u0647\u0645\u0647 \u067e\u06cc\u0634\u0631\u0641\u062a\u200c\u0647\u0627 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u062e\u0635\u0648\u0635\u06cc \u062f\u0631 \u0647\u0645\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u0645\u06cc\u200c\u0645\u0627\u0646\u062f \u2014 \u0628\u062f\u0648\u0646 \u062d\u0633\u0627\u0628 \u06a9\u0627\u0631\u0628\u0631\u06cc\u060c \u0628\u062f\u0648\u0646 \u062a\u0628\u0644\u06cc\u063a\u0627\u062a \u0648 \u0628\u062f\u0648\u0646 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u062f\u0631 \u0627\u06cc\u0646\u062a\u0631\u0646\u062a.' },
    uk: { dir: 'ltr', heading: '\u041f\u0440\u0438\u043c\u0456\u0442\u043a\u0430 \u0434\u043b\u044f \u0440\u043e\u0434\u0438\u043d\u0438 \u0442\u0430 \u0431\u0430\u0442\u044c\u043a\u0456\u0432\u0441\u044c\u043a\u0438\u0445 \u0437\u0443\u0441\u0442\u0440\u0456\u0447\u0435\u0439', body: '\u041a\u043e\u0436\u043d\u0435 \u0437\u0430\u043d\u044f\u0442\u0442\u044f \u0437 \u0447\u0430\u0441\u043e\u043c \u0444\u043e\u0440\u043c\u0443\u0454 \u0441\u043f\u0440\u0430\u0432\u0436\u043d\u0456 \u043d\u0430\u0432\u0438\u0447\u043a\u0438 \u2014 \u0432\u0456\u0434\u0437\u043d\u0430\u0447\u0430\u0439\u0442\u0435 \u043f\u043e\u0441\u0442\u0456\u0439\u043d\u0456 \u0437\u0443\u0441\u0438\u043b\u043b\u044f \u0442\u0430 \u0434\u043e\u043f\u0438\u0442\u043b\u0438\u0432\u0456\u0441\u0442\u044c! \u0423\u0441\u0435\u0441\u0442\u043e\u0440\u043e\u043d\u043d\u0456\u0439 \u043f\u0440\u043e\u0433\u0440\u0435\u0441 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u0454\u0442\u044c\u0441\u044f \u043f\u0440\u0438\u0432\u0430\u0442\u043d\u043e \u043d\u0430 \u0446\u044c\u043e\u043c\u0443 \u043f\u0440\u0438\u0441\u0442\u0440\u043e\u0457 \u2014 \u0431\u0435\u0437 \u043e\u0431\u043b\u0456\u043a\u043e\u0432\u0438\u0445 \u0437\u0430\u043f\u0438\u0441\u0456\u0432, \u0431\u0435\u0437 \u0440\u0435\u043a\u043b\u0430\u043c\u0438 \u0442\u0430 \u0431\u0435\u0437 \u043f\u0435\u0440\u0435\u0434\u0430\u0447\u0456 \u0432 \u043c\u0435\u0440\u0435\u0436\u0443.' },
    so: { dir: 'ltr', heading: 'Qoraalka Qoyska & Shirarka Waalidka', body: 'Kalfadhi kasta wuxuu dhistaa xirfad dhab ah waqti ka dib \u2014 u dabbaaldeg dadaalka joogtada ah iyo xiisaha waxbarashada! Dhammaan horumarku wuxuu si gaar ah ugu kaydsan yahay qalabkan \u2014 ma jiraan akoonno, xayeysiisyo, ama xog la diro.' },
    ko: { dir: 'ltr', heading: '\uac00\uc815 \ubc0f \ud559\ubd80\ubaa8 \uc0c1\ub2f4 \uc548\ub0b4', body: '\ub9e4 \uc5f0\uc2b5 \uc2dc\uac04\uc774 \uc313\uc5ec \uc9c4\uc9dc \uc2e4\ub825\uc774 \ub429\ub2c8\ub2e4 \u2014 \uafb8\uc900\ud55c \ub178\ub825\uacfc \ud638\uae30\uc2ec\uc744 \uce6d\ucc2c\ud574 \uc8fc\uc138\uc694! \ubaa8\ub4e0 \ud559\uc2b5 \uae30\ub85d\uc740 \uc774 \uae30\uae30\uc5d0\ub9cc \ube44\uacf5\uac1c\ub85c \ubcf4\uad00\ub418\uba70 \uacc4\uc815, \uad11\uace0 \ubc0f \uc678\ubd80 \uc804\uc1a1\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.' },
    tl: { dir: 'ltr', heading: 'Paalala para sa Pamilya at Pulong ng Magulang', body: 'Ang bawat sesyon ay nagbubuo ng tunay na kasanayan sa paglipas ng panahon \u2014 ipagdiwang ang tuloy-tuloy na pagsisikap at pagkamausisa! Nananatiling pribado sa device na ito ang lahat ng progreso \u2014 walang account, walang ad, at walang ina-upload.' },
    pt: { dir: 'ltr', heading: 'Nota para a Fam\u00edlia e Reuni\u00f5es Escolares', body: 'Cada sess\u00e3o desenvolve habilidades reais ao longo do tempo \u2014 celebre o esfor\u00e7o constante e a curiosidade! Todo o progresso permanece privado neste dispositivo \u2014 sem contas, sem an\u00fancios e sem envio de dados.' },
  };

  function buildStudentGrowthSummaryHtml(summary, typingSummary, activeStemLabs, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var langKey = String(o.lang || 'en').toLowerCase().trim();
    if (!own(CAREGIVER_NOTES_I18N, langKey)) langKey = 'en';
    var noteI18n = CAREGIVER_NOTES_I18N[langKey];
    var sum = summary && typeof summary === 'object' ? summary : null;
    var snap = sum && sum.snapshot && typeof sum.snapshot === 'object' ? sum.snapshot : {};
    var tp = typingSummary && typeof typingSummary === 'object' ? typingSummary : null;
    var stems = Array.isArray(activeStemLabs) ? activeStemLabs.filter(Boolean) : [];
    var learnerRaw = cleanText((snap && snap.learner) || (tp && tp.learner) || (sum && sum.learner) || '', 60) || 'Learner';
    var dateIso = isoFromUtcMs(Date.now());
    var dateLabel = formatDate(dateIso);

    var readSess = Math.max(0, Math.round(Number(snap.sessionCount) || 0));
    var mathSess = Math.max(0, Math.round(Number(snap.mathSessionCount) || 0));
    var gp = sum && sum.guidedPathway && typeof sum.guidedPathway === 'object' ? sum.guidedPathway : null;
    var gmp = sum && sum.guidedMathPathway && typeof sum.guidedMathPathway === 'object' ? sum.guidedMathPathway : null;
    var hasReadMath = readSess > 0 || mathSess > 0 || !!gp || !!gmp;

    var readMathItems = [];
    if (readSess > 0) readMathItems.push('Reading sessions completed: ' + readSess);
    if (mathSess > 0) readMathItems.push('Math sessions completed: ' + mathSess);
    if (snap.totalMinutesLabel) readMathItems.push('Active practice time: ' + snap.totalMinutesLabel);
    if (gp && (gp.latestStep || gp.highestStep)) {
      readMathItems.push('Guided Reading Pathway: Step ' + Math.max(1, Math.min(16, Number(gp.latestStep || gp.highestStep) || 1)) + ' of 16');
    }
    if (gmp && (gmp.latestStep || gmp.highestStep)) {
      readMathItems.push('Guided Math Pathway: Step ' + Math.max(1, Math.min(MATH_STEP_COUNT, Number(gmp.latestStep || gmp.highestStep) || 1)) + ' of ' + MATH_STEP_COUNT);
    }
    if (sum && Array.isArray(sum.strandList)) {
      sum.strandList.forEach(function (st) {
        if (st && st.sessions > 0 && st.firstTryPct != null) {
          readMathItems.push(st.label + ': ' + st.firstTryPct + '% first-try (' + countWord(st.sessions, 'session') + ')');
        }
      });
    }
    if (sum && Array.isArray(sum.mathStrandList)) {
      sum.mathStrandList.forEach(function (st) {
        if (st && st.sessions > 0 && st.firstTryPct != null) {
          readMathItems.push(st.label + ': ' + st.firstTryPct + '% first-try (' + countWord(st.sessions, 'session') + ')');
        }
      });
    }
    var earnedMilestones = (sum && Array.isArray(sum.milestones))
      ? sum.milestones.filter(function (m) { return m && m.earned; }).slice(0, 6)
      : [];

    var readMathHtml = '';
    if (hasReadMath) {
      readMathHtml = '<section class="card">' +
        '<h2>Reading &amp; Math Highlights</h2>' +
        '<ul>' + readMathItems.slice(0, 8).map(function (line) { return '<li>' + escHtml(line) + '</li>'; }).join('') + '</ul>' +
        (earnedMilestones.length
          ? ('<p class="badges"><strong>Milestones earned:</strong> ' + earnedMilestones.map(function (m) { return '<span class="pill">' + escHtml(m.title || m.label || '') + '</span>'; }).join(' ') + '</p>')
          : '') +
        '</section>';
    }

    var typingHtml = '';
    if (tp) {
      var tierN = Math.max(1, Math.min(8, Math.round(Number(tp.masteryTier) || 1)));
      var levelBadge = cleanText(tp.tierLabel || tp.level || '', 32);
      var bestW = Math.max(0, Math.round(Number(tp.bestWpm) || 0));
      var latestW = Math.max(0, Math.round(Number(tp.latestWpm) || 0));
      var avgA = Math.max(0, Math.min(100, Math.round(Number(tp.avgAccuracy) || 0)));
      var wkMin = Math.max(0, Math.round(Number(tp.weekMinutes) || 0));
      var tpSess = Math.max(0, Math.round(Number(tp.sessionsCount) || 0));
      typingHtml = '<section class="card">' +
        '<h2>Accessible Typing Practice</h2>' +
        '<p class="badges"><span class="pill pill-accent">Tier ' + tierN + ' of 8</span>' +
        (levelBadge ? (' <span class="pill pill-good">' + escHtml(levelBadge) + '</span>') : '') + '</p>' +
        '<div class="stats">' +
        (tp.bestWpm == null ? '' : '<div class="stat"><span class="stat-val">' + bestW + ' WPM</span><span class="stat-lbl">Best Speed</span></div>') +
        (tp.avgAccuracy == null ? '' : '<div class="stat"><span class="stat-val">' + avgA + '%</span><span class="stat-lbl">Average accuracy</span></div>') +
        '<div class="stat"><span class="stat-val">' + (wkMin > 0 ? (wkMin + ' min') : tp.latestWpm == null ? 'Practice only' : (latestW + ' WPM')) + '</span><span class="stat-lbl">' + (wkMin > 0 ? 'Last 7 days' : 'Latest session') + '</span></div>' +
        (tpSess > 0 ? ('<div class="stat"><span class="stat-val">' + tpSess + '</span><span class="stat-lbl">Sessions</span></div>') : '') +
        '</div>' +
        '</section>';
    }

    var stemHtml = '';
    if (stems.length) {
      stemHtml = '<section class="card">' +
        '<h2>Standalone NGSS STEM Labs Explored (' + stems.length + ')</h2>' +
        '<p class="badges">' + stems.slice(0, 10).map(function (lab) {
          var lbl = cleanText((lab && (lab.label || lab.toolTitle || lab.id)) || 'STEM Lab', 64);
          return '<span class="pill">' + escHtml(lbl) + '</span>';
        }).join(' ') + '</p>' +
        '</section>';
    }

    var emptyFallbackHtml = (!readMathHtml && !typingHtml && !stemHtml)
      ? '<section class="card"><h2>Getting Started</h2><p>Complete a Reading, Math, Typing, or STEM session to fill your cross-domain growth summary.</p></section>'
      : '';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>My Growth Summary \u2014 ' + escHtml(learnerRaw) + '</title>\n' +
      '<style>' +
      '@page{size:letter;margin:14mm}' +
      '*{box-sizing:border-box}' +
      'body{margin:0;padding:24px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;background:#fff;line-height:1.5;max-width:780px;margin-left:auto;margin-right:auto}' +
      '.banner{border:2px solid #1d4ed8;border-radius:14px;padding:16px 20px;background:#eff6ff;margin-bottom:14px}' +
      '.banner h1{margin:0 0 4px;font-size:1.5rem;color:#1e3a8a}' +
      '.banner p{margin:0;font-size:.94rem;color:#334155}' +
      '.card{border:1px solid #cbd5e1;border-radius:12px;padding:14px 18px;margin-bottom:12px;break-inside:avoid}' +
      '.card h2{margin:0 0 8px;font-size:1.08rem;color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:4px}' +
      'ul{margin:4px 0 6px;padding-left:20px;font-size:.92rem}' +
      'li{margin:3px 0}' +
      '.badges{margin:6px 0 2px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
      '.pill{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.84rem;font-weight:600;background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1}' +
      '.pill-accent{background:#dbeafe;color:#1e3a8a;border-color:#93c5fd}' +
      '.pill-good{background:#dcfce7;color:#166534;border-color:#86efac}' +
      '.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-top:8px}' +
      '.stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;text-align:center}' +
      '.stat-val{display:block;font-size:1.25rem;font-weight:700;color:#1e3a8a}' +
      '.stat-lbl{display:block;font-size:.8rem;color:#475569;margin-top:2px}' +
      '.caregiver{background:#f0fdf4;border:1px solid #86efac;border-left:4px solid #15803d;border-radius:10px;padding:12px 16px;margin-top:14px;font-size:.9rem;color:#14532d;break-inside:avoid}' +
      '.caregiver[dir="rtl"]{border-left:1px solid #86efac;border-right:4px solid #15803d;text-align:right}' +
      '.caregiver strong{display:block;margin-bottom:4px}' +
      '.caregiver-en{margin:6px 0 0;font-size:.82rem;color:#334155;direction:ltr;text-align:left}' +
      '@media print{body{padding:0;max-width:none}}' +
      '</style>\n</head>\n<body>\n' +
      '<header class="banner">' +
      '<h1>My Learning &amp; Growth Summary</h1>' +
      '<p><strong>Student Code:</strong> ' + escHtml(learnerRaw) + ' &middot; <strong>Date:</strong> ' + escHtml(dateLabel) + '</p>' +
      '</header>\n' +
      '<main>\n' +
      readMathHtml + typingHtml + stemHtml + emptyFallbackHtml +
      '<aside class="caregiver" lang="' + escHtml(langKey) + '" dir="' + escHtml(noteI18n.dir) + '">' +
      '<strong>' + escHtml(noteI18n.heading) + '</strong>' +
      escHtml(noteI18n.body) +
      (langKey !== 'en' ? ('<p class="caregiver-en" lang="en" dir="ltr">' + escHtml(CAREGIVER_NOTES_I18N.en.body) + '</p>') : '') +
      '</aside>\n' +
      '</main>\n</body>\n</html>';
  }

  function buildProgressSnapshot(sessions, weeklyGoalMin) {
    var list = (Array.isArray(sessions) ? sessions : []).slice(0, MAX_STORED_SESSIONS).map(compactStoredSession).filter(Boolean);
    return {
      schema: SNAPSHOT_SCHEMA,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      weeklyGoalMin: normalizePresetGoal(weeklyGoalMin),
      sessions: list,
    };
  }

  function canCompareSpeed(metrics) {
    return metrics && metrics.metricComparable !== false && metrics.measurementComparable !== false && metrics.wpm != null && isFinite(Number(metrics.wpm));
  }

  function typingDrillKey(s) {
    var metrics = s.typingMetrics || s;
    return [String(s.finishedLocal || s.at || s.date || '').slice(0, 19),
      Math.round(Number(metrics.wpm) || 0),
      Math.round(Number(metrics.accuracyPct != null ? metrics.accuracyPct : metrics.accuracy) || 0),
      Math.round(Number(s.activeS != null ? s.activeS : s.durationSec || s.durationS) || 0)].join('|');
  }

  function buildUnifiedStudentBackpack(sessions, weeklyGoalMin, extra) {
    var o = extra && typeof extra === 'object' ? extra : {};
    var list = (Array.isArray(sessions) ? sessions : []).slice(0, MAX_STORED_SESSIONS).map(compactStoredSession).filter(Boolean);
    var learnerCode = cleanText(o.learner || (list[0] && list[0].learner) || (o.typingSummary && o.typingSummary.learner) || '', 60);
    // Imported drills already have a session ID. Only add new device drills
    // to typingSessions so both student and teacher imports count each once.
    var included = new Set(list.filter(function (s) { return s.typingMetrics; }).map(typingDrillKey));
    var tpSessions = Array.isArray(o.typingSessions) ? o.typingSessions.slice(-60).map(function (ts) {
      if (!ts || typeof ts !== 'object' || included.has(typingDrillKey(ts))) return null;
      return {
        date: cleanText(ts.date || ts.at || '', 40),
        wpm: Math.max(0, Math.round(Number(ts.wpm) || 0)),
        metricComparable: canCompareSpeed(ts),
        accuracyPct: Math.max(0, Math.min(100, Math.round(Number(ts.accuracyPct != null ? ts.accuracyPct : ts.accuracy) || 0))),
        durationSec: Math.max(0, Math.round(Number(ts.durationSec || ts.durationS) || 0)),
        masteryLevel: Math.max(0, Math.round(Number(ts.masteryLevel) || 0)),
        tierLabel: cleanText(ts.tierLabel || '', 48),
        accommodationsUsed: Array.isArray(ts.accommodationsUsed) ? ts.accommodationsUsed.slice(0, 12).map(function (a) { return cleanText(a, 48); }).filter(Boolean) : [],
        slowestKeys: Array.isArray(ts.slowestKeys) ? ts.slowestKeys.slice(0, 6) : [],
      };
    }).filter(Boolean) : [];
    var stemList = Array.isArray(o.stemLabs) ? o.stemLabs.slice(0, 20).map(function (sl) {
      if (!sl || typeof sl !== 'object') return null;
      var out = {
        id: cleanText(sl.id || sl.toolId, 32),
        label: cleanText(sl.label || sl.toolTitle, 64),
        keys: Math.max(0, Math.round(Number(sl.keys) || 0)),
      };
      if (sl.cer && typeof sl.cer === 'object') {
        var cl = cleanText(sl.cer.claim || '', 400);
        var ev = cleanText(sl.cer.evidence || '', 500);
        var rs = cleanText(sl.cer.reasoning || '', 500);
        if (cl || ev || rs) out.cer = { claim: cl, evidence: ev, reasoning: rs };
      }
      if (sl.task) out.task = cleanText(sl.task, 160);
      return out;
    }).filter(Boolean) : [];
    return {
      kind: BACKPACK_SCHEMA,
      schema: SNAPSHOT_SCHEMA,
      version: 2,
      exportedAt: new Date().toISOString(),
      learner: learnerCode || 'Student',
      weeklyGoalMin: normalizePresetGoal(weeklyGoalMin),
      sessions: list,
      typingSummary: o.typingSummary ? {
        sessionsCount: Number(o.typingSummary.sessionsCount) || tpSessions.length,
        latestWpm: o.typingSummary.latestWpm == null ? null : Number(o.typingSummary.latestWpm) || 0,
        bestWpm: o.typingSummary.bestWpm == null ? null : Number(o.typingSummary.bestWpm) || 0,
        avgAccuracy: o.typingSummary.avgAccuracy == null ? null : Number(o.typingSummary.avgAccuracy) || 0,
        masteryTier: Number(o.typingSummary.masteryTier) || 1,
      } : null,
      typingSessions: tpSessions,
      stemLabs: stemList,
    };
  }

  // The compact dashboard and the file snapshot use the same attempt history.
  function mathPathwayItems(parsed, isBp) {
    var rawItems = isBp
      ? (Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [])
      : (Array.isArray(parsed.items) ? parsed.items : []);
    var normalizedRows = [];
    if (isBp) {
      var byBranch = Object.create(null);
      rawItems.forEach(function (row) {
        if (!row || typeof row !== 'object') return;
        var first = Number(row.firstSeq) || 0;
        var prev = first ? byBranch[first] : null;
        var supArr = prev ? prev._supArr.slice() : [];
        var rowSupList = Array.isArray(row.supports)
          ? row.supports
          : (row.supports && typeof row.supports === 'object'
            ? Object.keys(row.supports).filter(function (k) { return Number(row.supports[k]) > 0; })
            : String(row.supports || '').split(';').filter(function (p) { return p.indexOf(':') < 0 || Number(p.split(':')[1]) > 0; }).map(function (p) { return p.split(':')[0].trim(); }).filter(Boolean));
        rowSupList.forEach(function (tag) {
          var cleanTag = cleanText(tag, 40);
          if (cleanTag && supArr.indexOf(cleanTag) < 0) supArr.push(cleanTag);
        });
        var merged = Object.assign({}, row, {
          _supArr: supArr,
          practice: Boolean(row.practice === true || row.scored === false || (prev && prev.practice)),
          attempts: Math.max(Number(row.attemptNo) || 0, Number(row.attempts || row.tries) || 0, prev ? (prev.attempts + 1) : 1),
        });
        if (prev) {
          if (prev.phase === 'micro_lesson') merged.phase = 'micro_lesson';
          merged._pos = prev._pos;
          normalizedRows[prev._pos] = merged;
        } else {
          merged._pos = normalizedRows.push(merged) - 1;
        }
        if (first) byBranch[first] = merged;
      });
    } else {
      normalizedRows = rawItems.filter(function (it) { return it && typeof it === 'object'; });
    }
    return normalizedRows.slice(-MAX_COMPACT_ITEMS).map(function (it, idx) {
      var act = cleanText(it && it.activity, 48) || 'guided_math_pathway';
      var attempted = it.attempted !== false && it.done !== false && typeof it.correct === 'boolean';
      var isPractice = !attempted || it.practice === true || it.scored === false;
      var supStr = '';
      if (isBp && Array.isArray(it._supArr)) {
        supStr = it._supArr.map(function (t) { return cleanText(t, 40) + ':1'; }).join(';');
      } else if (it.supports && typeof it.supports === 'object' && !Array.isArray(it.supports)) {
        var sm = parseSupportsMap(it.supports);
        supStr = Object.keys(sm).map(function (k) { return k + ':' + sm[k]; }).join(';');
      } else if (Array.isArray(it.supports)) {
        supStr = it.supports.map(function (t) { var ct = cleanText(t, 40); return ct ? (ct + ':1') : ''; }).filter(Boolean).join(';');
      } else {
        supStr = cleanText(it.supports, 120);
      }
      var isFirstTry = false;
      var usedScaffold = Object.keys(parseSupportsMap(supStr)).some(function (tag) {
        return /^(?:hint(?:_[123])?|worked_?example|plot_target|math_hint|strategy_hint|math_prompted)$/.test(tag);
      });
      if (isBp) {
        isFirstTry = Boolean(!isPractice && it.firstTry !== false && it.independent !== false && !(Number(it.helpLevel || it.help_level) > 0)
          && it.correct === true && (it.phase === 'standard' || !it.phase) && !(it.attempts > 1) && !usedScaffold);
      } else {
        isFirstTry = Boolean(!isPractice && it.correct === true && it.firstTry === true && !usedScaffold
          && !(Number(it.helpLevel || it.help_level) > 0) && !(Number(it.attempts || it.tries) > 1));
      }
      return {
        itemId: cleanText((it && (it.itemId || it.id)) || ('mpw-' + (idx + 1)), 64),
        activity: act,
        word: cleanText((it && (it.word || it.prompt)) || ('Step ' + (it && it.step || parsed.currentStep || 1)), 48),
        correct: !!(it && it.correct),
        firstTry: isFirstTry,
        practice: isPractice,
        attempted: attempted,
        tries: attempted ? Math.max(1, Math.min(99, Math.round(Number(it.attempts || it.attemptNo || it.tries || 1)))) : 0,
        timeMs: 0,
        supports: supStr,
      };
    });
  }

  function parseMathPathwayFile(rawText, fileName) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object') return null;
    var isBp = parsed.kind === 'alloflow-math-pathway-backpack';
    var isRes = parsed.kind === 'alloflow-take-home-result' && (parsed.activity === 'guided_math_pathway' || parsed.domain === 'math');
    if (!isBp && !isRes) return null;
    var items = mathPathwayItems(parsed, isBp);
    var learner = cleanText(parsed.learner || parsed.learnerCode || 'MathExplorer', 60);
    var finishedAt = cleanText(parsed.finishedAt || parsed.finishedLocal || parsed.updatedAt || new Date().toISOString(), 40);
    var dateIso = /^\d{4}-\d{2}-\d{2}/.test(finishedAt) ? finishedAt.slice(0, 10) : '';
    var startMs = Date.parse(finishedAt);
    if (!isFinite(startMs) || startMs < 0) startMs = 0;
    var stepNum = Math.max(1, Math.min(MATH_STEP_COUNT, Math.round(Number(parsed.currentStep) || (parsed.packet && Number(parsed.packet.pathwayStep)) || 1)));
    var activeSec = 0;
    if (isBp) {
      activeSec = Math.max(0, Math.round(Number(parsed.activeSeconds) || (Number(parsed.weeklyMinutes) ? Number(parsed.weeklyMinutes) * 60 : 0)));
    } else if (finiteNum(parsed.activeMs) !== null && Number(parsed.activeMs) >= 0) {
      activeSec = Math.round(Number(parsed.activeMs) / 1000);
    } else if (finiteNum(parsed.durationMs) !== null && Number(parsed.durationMs) >= 0) {
      activeSec = Math.round(Number(parsed.durationMs) / 1000);
    } else {
      activeSec = Math.max(0, Math.round((Number(parsed.summary && parsed.summary.activeMinutes) || Number(parsed.weeklyMinutes) || 0) * 60));
    }
    var rawQueue = Array.isArray(parsed.needsTeacherQueue)
      ? parsed.needsTeacherQueue
      : (Array.isArray(parsed.needsTeacherAlerts) ? parsed.needsTeacherAlerts : []);
    var alerts = cleanPathwayAlerts(rawQueue, stepNum, MATH_STEP_COUNT);
    var capFromMap = (parsed.capstones && typeof parsed.capstones === 'object' && !Array.isArray(parsed.capstones))
      ? Object.keys(parsed.capstones)
        .filter(function (k) { return parsed.capstones[k] && parsed.capstones[k].passed === true; })
        .map(function (k) { return Number(parsed.capstones[k].step != null ? parsed.capstones[k].step : k); })
      : [];
    var capSteps = cleanPathwayStepList(
      (Array.isArray(parsed.capstoneCompletedSteps) ? parsed.capstoneCompletedSteps : []).concat(capFromMap),
      MATH_STEP_COUNT
    );
    var sid = (isRes && cleanText(parsed.sessionId, 64))
      || ('mpw-' + learner.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-s' + stepNum + '-' + finishedAt.slice(0, 16).replace(/[^0-9]/g, '') + '-' + items.length + '-' + alerts.length);
    return compactSession({
      sessionId: sid.slice(0, 64),
      learner: learner,
      title: cleanText(parsed.lessonTitle || ('Guided Math Pathway · Step ' + stepNum), 80),
      packetId: 'guided-math-pathway-step-' + stepNum,
      pathwayStep: stepNum,
      measure: 'guided_math_pathway',
      date: dateIso,
      start: startMs,
      activeS: activeSec,
      durationS: activeSec,
      items: items,
      capstoneCompletedSteps: capSteps,
      needsTeacherAlerts: alerts,
      sourceFile: cleanText(fileName || '', 80),
    }, { allowMath: true });
  }

  function parseReadingPathwayFile(rawText, fileName) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object') return null;
    return readingPathwaySession(parsed, fileName);
  }

  function readingPathwaySession(parsed, fileName) {
    var isBp = parsed.kind === 'alloflow-reading-pathway-backpack' || parsed.kind === 'alloflow-pathway-backpack';
    var isTakeHome = parsed.kind === 'alloflow-take-home-result' && parsed.player === 'alloflow-reading-pathway/1';
    if (!isBp && !isTakeHome) return null;
    var learner = cleanText(parsed.learnerCode || parsed.learner || parsed.learnerName || 'Reader1', 60);
    var stepFromMeta = Number(parsed.currentStep)
      || (parsed.packet && Number(parsed.packet.pathwayStep))
      || (parsed.score && Number(parsed.score.value))
      || 0;
    if (!stepFromMeta) {
      var stepMetaM = /step[-_\s]+(\d{1,2})\b/i.exec(String(parsed.lessonId || parsed.lessonTitle || ''));
      if (stepMetaM) stepFromMeta = Number(stepMetaM[1]);
    }
    var stepNum = Math.max(1, Math.min(16, Math.round(stepFromMeta || 1)));
    var finishedAt = cleanText(parsed.updatedAt || parsed.finishedAt || parsed.finishedLocal || new Date().toISOString(), 40);
    var dateIso = /^\d{4}-\d{2}-\d{2}/.test(finishedAt) ? finishedAt.slice(0, 10) : '';
    var startMs = Date.parse(finishedAt);
    if (!isFinite(startMs) || startMs < 0) startMs = 0;
    var activeSec = 0;
    if (finiteNum(parsed.activeSeconds) !== null && Number(parsed.activeSeconds) >= 0) {
      activeSec = Math.round(Number(parsed.activeSeconds));
    } else if (finiteNum(parsed.activeMs) !== null && Number(parsed.activeMs) >= 0) {
      activeSec = Math.round(Number(parsed.activeMs) / 1000);
    } else if (finiteNum(parsed.durationMs) !== null && Number(parsed.durationMs) >= 0) {
      activeSec = Math.round(Number(parsed.durationMs) / 1000);
    } else if (finiteNum(parsed.activeMinutes) !== null && Number(parsed.activeMinutes) >= 0) {
      activeSec = Math.round(Number(parsed.activeMinutes) * 60);
    } else if (finiteNum(parsed.weeklyMinutes) !== null && Number(parsed.weeklyMinutes) >= 0) {
      activeSec = Math.round(Number(parsed.weeklyMinutes) * 60);
    }
    if (activeSec === 0 && parsed.weeklyLog && typeof parsed.weeklyLog === 'object') {
      var logTotal = 0;
      Object.keys(parsed.weeklyLog).forEach(function (k) {
        var v = finiteNum(parsed.weeklyLog[k]);
        if (v !== null && v > 0) logTotal += v;
      });
      if (logTotal > 0) activeSec = Math.round(logTotal);
    }
    var rawHistory = isBp
      ? (Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [])
      : (Array.isArray(parsed.items) ? parsed.items : []);
    var bookFromItems = [];
    var oralFromItems = [];
    var items = rawHistory.slice(-MAX_COMPACT_ITEMS).map(function (h, idx) {
      var row = h && typeof h === 'object' ? h : {};
      var rowStepNum = Number(row.step) || 0;
      if (!rowStepNum) {
        var rStepM = /step[_\s-]?(\d{1,2})/i.exec(String(row.target || row.itemId || row.sound || row.missedSound || row.missed_sound || ''));
        if (rStepM && Number(rStepM[1]) >= 1 && Number(rStepM[1]) <= 16) rowStepNum = Number(rStepM[1]);
      }
      var hStep = Math.max(1, Math.min(16, Math.round(rowStepNum || stepNum)));
      var hSkill = cleanText(row.skillCode || row.skill || '', 60);
      var rowActLow = cleanText(row.activity, 40).toLowerCase();
      var isAlert = cleanText(row.teachKind || row.teach_kind, 24).toLowerCase() === 'needs_teacher'
        || rowActLow === 'pathway_needs_teacher'
        || row.outcome === 'needs_teacher_pivot';
      var hMode = cleanText(row.helpMode || row.help_mode || row.phase, 24).toLowerCase() || 'standard';
      var rawLevel = row.helpLevel != null ? row.helpLevel : row.help_level;
      var hLevel = rawLevel != null
        ? Math.min(2, Math.max(0, Number(rawLevel) || 0))
        : (hMode === 'micro_lesson' ? 2 : (hMode === 'guided' ? 1 : 0));
      var rawTries = row.attempts != null || row.tries != null
        ? Number(row.attempts != null ? row.attempts : row.tries)
        : (Array.isArray(row.stepsSeen) ? row.stepsSeen.length : Number(row.stepsSeen || row.steps_seen || 1));
      var hTries = Math.max(1, Math.min(99, Math.round(rawTries || 1)));
      var supMap = parseSupportsMap(row.supports);
      if (row.listenRequested) supMap.listen_requested = Math.max(1, supMap.listen_requested || 0);
      if ((Array.isArray(row.responsePhases) && row.responsePhases[0] === 'guided') || row.clueRequested) {
        supMap.clue_requested = Math.max(1, supMap.clue_requested || 0);
      }
      if (supMap.minibook_completed > 0 || row.outcome === 'minibook_complete') {
        bookFromItems.push(hStep);
      }
      if (rowActLow === 'pathway_oral_wcpm') {
        var oWcpm = finiteNum(row.wcpm);
        if (oWcpm === null) oWcpm = finiteNum(supMap.wcpm);
        if (oWcpm !== null) {
          var oAcc = finiteNum(row.accuracyPct);
          if (oAcc === null) oAcc = finiteNum(row.accuracy_pct);
          if (oAcc === null) oAcc = finiteNum(supMap.oral_acc);
          var oSc = finiteNum(row.selfCorrections);
          if (oSc === null) oSc = finiteNum(row.self_corrections);
          if (oSc === null) oSc = finiteNum(supMap.sc);
          oralFromItems.push({
            step: hStep,
            passageTitle: cleanText(row.passageTitle || row.word || 'Connected Passage', 100),
            wcpm: oWcpm,
            accuracyPct: oAcc !== null ? oAcc : 100,
            selfCorrections: oSc !== null ? oSc : 0,
            recordedAt: cleanText(row.recordedAt || finishedAt, 40),
          });
        }
      }
      var attempted = row.attempted !== false && row.done !== false && typeof row.correct === 'boolean';
      var isPractice = !attempted || row.practice === true || row.scored === false || row.outcome === 'minibook_complete'
        || rowActLow === 'pathway_oral_wcpm' || rowActLow === 'pathway_warmup' || rowActLow === 'pathway_placement';
      var isCorrect = row.correct === true;
      var isFirst = Boolean(isCorrect && !isPractice && row.firstTry !== false && row.independent !== false
        && hMode === 'standard' && hLevel === 0 && hTries <= 1 && !supMap.clue_requested && !supMap.hint && !supMap.model);
      var supStr = Object.keys(supMap).map(function (k) { return k + ':' + supMap[k]; }).join(';');
      var outAct = isAlert ? 'pathway_needs_teacher'
        : (rowActLow === 'pathway_oral_wcpm' || rowActLow === 'pathway_warmup' || rowActLow === 'pathway_placement'
          ? rowActLow
          : 'pathway_step');
      return {
        itemId: cleanText(row.itemId || ('rpw-' + hStep + '-' + (idx + 1)), 64),
        activity: outAct,
        word: cleanText(row.targetWord || row.word || row.itemId || ('Step ' + hStep), 48),
        target: cleanText(row.target || ('step_' + hStep + ':' + (hSkill || 'pattern')), 80),
        correct: isCorrect,
        firstTry: isFirst,
        practice: isPractice,
        attempted: attempted,
        tries: attempted ? hTries : 0,
        timeMs: Math.max(0, Math.round(finiteNum(row.ms) || 0)),
        helpLevel: hLevel,
        teachKind: isAlert ? 'needs_teacher' : '',
        supports: supStr,
      };
    });
    var rawQueue = Array.isArray(parsed.needsTeacherQueue)
      ? parsed.needsTeacherQueue
      : (Array.isArray(parsed.needsTeacherAlerts) ? parsed.needsTeacherAlerts : []);
    var alerts = cleanPathwayAlerts(rawQueue, stepNum);
    var capSteps = cleanPathwayStepList(
      (Array.isArray(parsed.capstoneCompletedSteps) ? parsed.capstoneCompletedSteps : [])
        .concat(Array.isArray(parsed.capstoneStepsCompleted) ? parsed.capstoneStepsCompleted : []),
      16
    );
    var bookSteps = cleanPathwayStepList(
      (Array.isArray(parsed.miniBooksCompleted) ? parsed.miniBooksCompleted : [])
        .concat(Array.isArray(parsed.miniBookStepsCompleted) ? parsed.miniBookStepsCompleted : [])
        .concat(bookFromItems),
      16
    );
    var oralChecks = cleanOralChecks(
      (Array.isArray(parsed.oralChecks) ? parsed.oralChecks : []).concat(oralFromItems)
    );
    var sid = (isTakeHome && cleanText(parsed.sessionId, 64))
      || ('rpw-' + learner.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-s' + stepNum + '-' + finishedAt.slice(0, 16).replace(/[^0-9]/g, '') + '-' + items.length + '-' + alerts.length);
    return compactSession({
      sessionId: sid.slice(0, 64),
      learner: learner,
      title: cleanText(parsed.lessonTitle || ('Guided Reading Pathway — Step ' + stepNum), 80),
      packetId: 'guided-reading-pathway-step-' + stepNum,
      pathwayStep: stepNum,
      measure: 'guided_pathway',
      date: dateIso,
      start: startMs,
      activeS: activeSec,
      durationS: activeSec,
      items: items,
      capstoneCompletedSteps: capSteps,
      miniBooksCompleted: bookSteps,
      oralChecks: oralChecks,
      needsTeacherAlerts: alerts,
      sourceFile: cleanText(fileName || '', 80),
    });
  }

  function parseKioskStationBundle(rawText, fileName) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-kiosk-station-bundle' || !Array.isArray(parsed.sessions)) return null;
    var out = [];
    var isMathBundle = parsed.domain === 'math';
    parsed.sessions.forEach(function (sess, sIdx) {
      if (!sess || typeof sess !== 'object') return;
      if (isMathBundle || sess.domain === 'math' || sess.activity === 'guided_math_pathway') {
        var mp = parseMathPathwayFile(JSON.stringify(sess), fileName);
        if (mp) out.push(mp);
        return;
      }
      var rawItems = Array.isArray(sess.items) ? sess.items : [];
      var learner = cleanText(sess.learner || sess.learnerName || sess.learnerCode || ('Reader' + (sIdx + 1)), 60);
      var finishedAt = cleanText(sess.finishedAt || sess.finishedLocal || parsed.exportedAt || new Date().toISOString(), 40);
      var dateIso = /^\d{4}-\d{2}-\d{2}/.test(finishedAt) ? finishedAt.slice(0, 10) : '';
      var startMs = Date.parse(finishedAt);
      if (!isFinite(startMs) || startMs < 0) startMs = 0;
      var stepMatch = /step[-_ ](\d+)/i.exec(String(sess.lessonId || sess.lessonTitle || ''));
      var stepNum = Math.max(1, Math.min(16, Math.round(Number(sess.currentStep) || (sess.packet && Number(sess.packet.pathwayStep)) || (sess.score && Number(sess.score.value)) || (stepMatch ? Number(stepMatch[1]) : 1) || 1)));
      var activeSec = Math.max(0, Math.round(Number(sess.activeMs || sess.durationMs || 0) / 1000))
        || Math.max(0, Math.round((Number(sess.weeklyMinutes) || 0) * 60));
      var items = rawItems.slice(-MAX_COMPACT_ITEMS).map(function (it, idx) {
        return {
          itemId: cleanText((it && (it.itemId || it.id)) || ('pw-' + (idx + 1)), 64),
          activity: cleanText((it && it.activity) || 'pathway_step', 48),
          word: cleanText((it && it.word) || ('Step ' + stepNum), 48),
          target: cleanText((it && (it.target || it.sound || it.missedSound)) || ('step_' + stepNum), 80),
          correct: !!(it && it.correct),
          firstTry: (it && it.firstTry != null) ? !!it.firstTry : !!(it && it.correct && Number(it.attempts || 1) <= 1),
          practice: !!(it && (it.practice === true || it.scored === false)),
          attempted: true,
          tries: Math.max(1, Math.min(99, Math.round(Number((it && (it.tries || it.attempts)) || 1)))),
          helpLevel: Math.min(2, Math.max(0, Number((it && (it.helpLevel || it.help_level)) || 0))),
          timeMs: 0,
          supports: cleanText(it && it.supports, 120),
        };
      });
      var sid = 'pw-' + learner.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-s' + stepNum + '-' + finishedAt.slice(0, 16).replace(/[^0-9]/g, '') + '-' + sIdx;
      var comp = compactSession({
        sessionId: sid.slice(0, 64),
        learner: learner,
        title: cleanText(sess.lessonTitle || ('Guided Reading Pathway — Step ' + stepNum), 80),
        packetId: cleanText(sess.lessonId || ('guided-reading-pathway-step-' + stepNum), 64),
        pathwayStep: stepNum,
        date: dateIso,
        start: startMs,
        activeS: activeSec,
        durationS: activeSec,
        items: items,
        sourceFile: cleanText(fileName || '', 80),
      });
      if (comp) out.push(comp);
    });
    return out.length ? out : null;
  }

  function parseProgressSnapshot(rawText) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object') return null;
    var isBackpackV2 = parsed.kind === BACKPACK_SCHEMA;
    var isSnapV1 = parsed.schema === SNAPSHOT_SCHEMA;
    if (!isBackpackV2 && !isSnapV1) return null;
    var rawSessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
    var outSessions = rawSessions.slice(0, MAX_STORED_SESSIONS).map(compactStoredSession).filter(Boolean);
    if (isBackpackV2 && Array.isArray(parsed.typingSessions) && parsed.typingSessions.length) {
      var bpLearner = cleanText(parsed.learner || 'Student', 60) || 'Student';
      parsed.typingSessions.slice(0, 60).forEach(function (ts, idx) {
        if (!ts || typeof ts !== 'object') return;
        var wpmVal = Math.max(0, Math.round(Number(ts.wpm) || 0));
        var accVal = Math.max(0, Math.min(100, Math.round(Number(ts.accuracyPct != null ? ts.accuracyPct : ts.accuracy) || 0)));
        var durSec = Math.max(0, Math.round(Number(ts.durationSec || ts.durationS) || 0));
        var dtIso = cleanText(ts.date || ts.at || parsed.exportedAt || '', 40);
        var sid = 'bp-tp-' + bpLearner.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-' + dtIso.replace(/[^0-9]/g, '').slice(0, 14) + '-' + wpmVal + '-' + accVal + '-' + idx;
        outSessions.push({
          sessionId: sid.slice(0, 64),
          learner: bpLearner,
          title: canCompareSpeed(ts) ? 'Typing Practice (' + wpmVal + ' WPM · ' + accVal + '%)' : 'Typing practice (practice only)',
          packetId: 'typing-practice-backpack',
          domain: 'typing',
          activity: 'typing_practice',
          mode: 'practice',
          measure: 'typing_practice',
          date: /^\d{4}-\d{2}-\d{2}/.test(dtIso) ? dtIso.slice(0, 10) : '',
          start: Date.parse(dtIso) || 0,
          finishedLocal: dtIso,
          durationS: durSec,
          activeS: durSec,
          typingMetrics: {
            metricComparable: canCompareSpeed(ts),
            wpm: wpmVal,
            accuracyPct: accVal,
            masteryLevel: Math.max(0, Math.round(Number(ts.masteryLevel) || 0)),
            tierLabel: cleanText(ts.tierLabel || '', 48),
            accommodationsUsed: Array.isArray(ts.accommodationsUsed) ? ts.accommodationsUsed.slice(0, 12) : [],
            slowestKeys: Array.isArray(ts.slowestKeys) ? ts.slowestKeys.slice(0, 6) : [],
          },
          items: [],
        });
      });
    }
    if (!outSessions.length && !isBackpackV2) return null;
    return {
      weeklyGoalMin: normalizePresetGoal(parsed.weeklyGoalMin),
      sessions: outSessions,
      learner: cleanText(parsed.learner || '', 60),
    };
  }

  function bytesToB64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return (typeof btoa === 'function') ? btoa(bin) : Buffer.from(bytes).toString('base64');
  }

  function b64ToBytes(b64) {
    var bin = (typeof atob === 'function') ? atob(String(b64 || '')) : Buffer.from(String(b64 || ''), 'base64').toString('binary');
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function deriveVaultKey(cryptoObj, passphrase, saltBytes, iterations) {
    var enc = new TextEncoder();
    return cryptoObj.subtle.importKey('raw', enc.encode(String(passphrase || '')), { name: 'PBKDF2' }, false, ['deriveKey'])
      .then(function (baseKey) {
        return cryptoObj.subtle.deriveKey(
          { name: 'PBKDF2', salt: saltBytes, iterations: iterations || VAULT_ITERATIONS, hash: 'SHA-256' },
          baseKey,
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        );
      });
  }

  function encryptVaultPayload(cryptoObj, keyObj, payloadObj, saltBytes, iterations) {
    var iv = new Uint8Array(12);
    cryptoObj.getRandomValues(iv);
    var enc = new TextEncoder();
    return cryptoObj.subtle.encrypt({ name: 'AES-GCM', iv: iv }, keyObj, enc.encode(JSON.stringify(payloadObj)))
      .then(function (cipherBuf) {
        return {
          schema: VAULT_SCHEMA,
          version: VERSION,
          iterations: iterations || VAULT_ITERATIONS,
          salt: bytesToB64(saltBytes),
          iv: bytesToB64(iv),
          data: bytesToB64(new Uint8Array(cipherBuf)),
          savedAt: new Date().toISOString(),
        };
      });
  }

  function decryptVaultPayload(cryptoObj, keyObj, envelope) {
    var iv = b64ToBytes(envelope.iv);
    var data = b64ToBytes(envelope.data);
    var dec = new TextDecoder();
    return cryptoObj.subtle.decrypt({ name: 'AES-GCM', iv: iv }, keyObj, data)
      .then(function (plainBuf) {
        return safeJsonParse(dec.decode(new Uint8Array(plainBuf)));
      });
  }

  function initPage(doc, win) {
    if (!doc || !win) return null;
    var dropZone = doc.getElementById('drop');
    var fileInput = doc.getElementById('files');
    var chooseBtn = doc.getElementById('choose');
    var addMoreBtn = doc.getElementById('add-more');
    var exportBackpackBtn = doc.getElementById('export-backpack');
    var printGrowthSummaryBtn = doc.getElementById('print-growth-summary');
    var growthSummaryLangSel = doc.getElementById('growth-summary-lang');
    var exportSnapshotBtn = doc.getElementById('export-snapshot');
    var copyBtn = doc.getElementById('copy-summary');
    var printBtn = doc.getElementById('print-progress');
    var rememberBox = doc.getElementById('remember-progress');
    var eraseBtn = doc.getElementById('erase-progress');
    var vaultStatusEl = doc.getElementById('vault-status');
    var vaultPassInput = doc.getElementById('vault-pass');
    var vaultActionBtn = doc.getElementById('vault-action');
    var vaultRekeyBtn = doc.getElementById('vault-rekey');
    var vaultLockBtn = doc.getElementById('vault-lock');
    var vaultEraseBtn = doc.getElementById('vault-erase');
    var vaultState = { key: null, salt: null, iterations: VAULT_ITERATIONS, confirmErase: false, idleTimer: null, lastActiveMs: 0 };
    function clearVaultIdleTimer() {
      if (vaultState.idleTimer && win && typeof win.clearTimeout === 'function') {
        win.clearTimeout(vaultState.idleTimer);
      }
      vaultState.idleTimer = null;
    }
    function lockVaultInMemory(msg) {
      clearVaultIdleTimer();
      vaultState.key = null;
      vaultState.salt = null;
      vaultState.confirmErase = false;
      vaultState.lastActiveMs = 0;
      syncVaultUi(msg);
    }
    function checkVaultIdleExpired() {
      if (!vaultState.key || !vaultState.lastActiveMs) return false;
      if (Date.now() - vaultState.lastActiveMs >= VAULT_IDLE_MS) {
        lockVaultInMemory('Vault auto-locked after 15 minutes of inactivity.');
        if (vaultPassInput && !vaultPassInput.hidden && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
        say('Encrypted vault auto-locked after inactivity.');
        return true;
      }
      return false;
    }
    function touchVaultIdleTimer() {
      clearVaultIdleTimer();
      if (!vaultState.key || !win || typeof win.setTimeout !== 'function') return;
      vaultState.lastActiveMs = Date.now();
      vaultState.idleTimer = win.setTimeout(checkVaultIdleExpired, VAULT_IDLE_MS);
    }
    var weeklyGoalSelect = doc.getElementById('weekly-goal-select');
    var certNameInput = doc.getElementById('cert-name');
    var portfolioLangSelect = doc.getElementById('portfolio-lang');
    var downloadCertBtn = doc.getElementById('download-certificate');
    var portfolioLangManual = false;
    var toggleMathBtn = doc.getElementById('toggle-math-view');
    var downloadMathPlanBtn = doc.getElementById('download-math-plan');
    var downloadWritingPortBtn = doc.getElementById('download-writing-portfolio');
    var inlineMathPlanBtn = doc.getElementById('btn-math-study-plan');
    var mathPackZipBtn = doc.getElementById('btn-math-pack-zip');
    var mathFlashcardsBtn = doc.getElementById('btn-math-flashcards');
    var mathExpandedByUser = false;
    if (!dropZone || !fileInput || !rememberBox || !eraseBtn) return null;
    if (dropZone.getAttribute('data-my-progress-bound') === '1') {
      return api._controller || null;
    }
    dropZone.setAttribute('data-my-progress-bound', '1');

    var reader = win.AlloPacketResults || (typeof root !== 'undefined' && root.AlloPacketResults) || null;
    var svgBrand = doc.querySelector('.brand svg');
    var SVG_NS = (svgBrand && svgBrand.namespaceURI) || ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
    var state = {
      sessions: [],
      byId: Object.create(null),
      mathSnapshot: null,
      mathSessionIds: Object.create(null),
      remember: false,
      busy: false,
      readerEpoch: 0,
      hideDeviceActivity: false,
      weeklyGoalMin: DEFAULT_WEEKLY_GOAL_MIN,
      lastSummary: null,
      cvdPalette: false,
      udlReflection: { feeling: '', focusGoal: '' },
    };

    var $ = function (id) { return doc.getElementById(id); };
    var el = function (tag, className, textVal) {
      var node = doc.createElement(tag);
      if (className) node.className = className;
      if (textVal != null) node.textContent = textVal;
      return node;
    };
    var svgEl = function (tag, attrs, textVal) {
      var node = doc.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          node.setAttribute(k, String(attrs[k]));
        });
      }
      if (textVal != null) node.textContent = textVal;
      return node;
    };
    function ensureSrStatus() {
      var live = $('said');
      if (!live && doc && doc.body) {
        live = doc.createElement('p');
        live.id = 'said';
        live.className = 'sr-only';
        doc.body.appendChild(live);
      }
      if (live) {
        if (!live.classList.contains('sr-only')) live.classList.add('sr-only');
        live.setAttribute('role', 'status');
        live.setAttribute('aria-live', 'polite');
        live.setAttribute('aria-atomic', 'true');
      }
      return live;
    }
    var say = function (msg) {
      var live = ensureSrStatus();
      if (live) live.textContent = msg == null ? '' : String(msg);
    };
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
      var block = (opts && opts.block) || 'nearest';
      try {
        node.scrollIntoView({ behavior: behavior, block: block });
      } catch (_) {
        try { node.scrollIntoView(); } catch (__) {}
      }
    }
    function isEditableTarget(target) {
      if (!target) return false;
      var tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }
    var TIER_CUES = {
      advance: { label: '[Ready]', color: '#009E73', dash: 'none' },
      parallel: { label: '[Steady]', color: '#0072B2', dash: '6 3' },
      reteach: { label: '[Review]', color: '#D55E00', dash: '2 3' },
      none: { label: '[Start]', color: '#56B4E9', dash: '4 4' },
    };
    function applyCvdPalette(on) {
      var active = !!on;
      if (doc && doc.documentElement) {
        if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('progress-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
      }
    }
    function toggleCvdPalette() {
      state.cvdPalette = !state.cvdPalette;
      applyCvdPalette(state.cvdPalette);
      if (state.lastSummary) render();
      say(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }
    function mountCvdPaletteToggle() {
      if ($('progress-cvd-toggle') || !doc) return $('progress-cvd-toggle');
      var lead = doc.querySelector('.progress-lead');
      var host = null;
      if (lead && lead.parentNode) {
        host = el('div', 'progress-a11y-bar no-print');
        lead.parentNode.insertBefore(host, lead.nextSibling);
      } else {
        host = doc.querySelector('.dashboard-tools') || $('drop-section') || doc.querySelector('main');
      }
      if (!host) return null;
      var btn = el('button', 'btn btn-small', state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
      btn.type = 'button';
      btn.id = 'progress-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', state.cvdPalette ? 'true' : 'false');
      btn.addEventListener('click', toggleCvdPalette);
      host.appendChild(btn);
      applyCvdPalette(state.cvdPalette);
      return btn;
    }

    function getStorage() {
      try { return win.localStorage; } catch (_) { return null; }
    }

    function eraseStorageOnly() {
      try {
        var st = getStorage();
        if (!st) return false;
        st.removeItem(STORAGE_KEY);
        return true;
      } catch (_) { return false; }
    }

    function getVaultEnvelope() {
      var st = getStorage();
      if (!st) return null;
      var raw = null;
      try { raw = st.getItem(VAULT_KEY); } catch (_) { return null; }
      if (!raw) return null;
      var env = null;
      try { env = safeJsonParse(raw); } catch (_) { return null; }
      return (env && env.schema === VAULT_SCHEMA && env.salt && env.iv && env.data) ? env : null;
    }

    function syncVaultUi(msg) {
      var hasVault = !!getVaultEnvelope();
      var unlocked = !!vaultState.key;
      if (vaultActionBtn) {
        vaultActionBtn.textContent = unlocked ? 'Update encrypted vault' : (hasVault ? 'Unlock saved progress' : 'Save encrypted vault');
      }
      if (vaultPassInput) {
        vaultPassInput.hidden = false;
        vaultPassInput.setAttribute('autocomplete', (hasVault && !unlocked) ? 'current-password' : 'new-password');
        vaultPassInput.placeholder = unlocked ? 'New passphrase (8+ characters)' : ((hasVault && !unlocked) ? 'Enter your passphrase to unlock' : 'Passphrase (8+ characters)');
      }
      if (vaultRekeyBtn) vaultRekeyBtn.hidden = !unlocked;
      if (vaultLockBtn) vaultLockBtn.hidden = !unlocked;
      if (vaultEraseBtn) {
        vaultEraseBtn.hidden = !hasVault;
        if (!vaultState.confirmErase) vaultEraseBtn.textContent = 'Erase vault';
      }
      if (vaultStatusEl) {
        vaultStatusEl.textContent = msg || (unlocked
          ? 'Unlocked — changes save encrypted on this device.'
          : (hasVault ? 'Encrypted vault saved and locked on this device.' : 'No encrypted vault saved on this device.'));
      }
    }

    function saveEncryptedVaultNow() {
      var cryptoObj = (win && win.crypto && win.crypto.subtle) ? win.crypto : null;
      var st = getStorage();
      if (!cryptoObj || !st || !vaultState.key || !vaultState.salt) return Promise.resolve(false);
      var payload = buildProgressSnapshot(state.sessions, state.weeklyGoalMin);
      return encryptVaultPayload(cryptoObj, vaultState.key, payload, vaultState.salt, vaultState.iterations)
        .then(function (env) {
          st.setItem(VAULT_KEY, JSON.stringify(env));
          syncVaultUi('Saved ' + countWord(state.sessions.length, 'session') + ' in your encrypted vault.');
          return true;
        }).catch(function () {
          syncVaultUi('Could not save encrypted vault in this browser.');
          return false;
        });
    }

    function persistIfOptedIn() {
      if (vaultState.key) saveEncryptedVaultNow();
      if (!state.remember) return;
      var st = getStorage();
      try {
        if (!st) throw new Error('Storage unavailable');
        if (!state.sessions.length && !state.mathSnapshot) {
          return;
        }
        var payload = {
          version: VERSION,
          savedAt: new Date().toISOString(),
          weeklyGoalMin: normalizePresetGoal(state.weeklyGoalMin),
          sessions: state.sessions.slice(0, MAX_STORED_SESSIONS).map(compactStoredSession).filter(Boolean),
          mathSnapshot: state.mathSnapshot ? Object.assign({}, state.mathSnapshot) : null,
          udlReflection: (state.udlReflection && (state.udlReflection.feeling || state.udlReflection.focusGoal))
            ? { feeling: cleanText(state.udlReflection.feeling, 60), focusGoal: cleanText(state.udlReflection.focusGoal, 90) }
            : null,
        };
        st.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (_) {
        state.remember = false;
        rememberBox.checked = false;
        var ps = $('privacy-said');
        if (ps) ps.textContent = 'This browser could not save the update. Your results remain open in this tab. Earlier saved progress may still be on this device.';
      }
    }

    function readerCodes(sessions) {
      // A blank code cannot establish that two files are for the same reader.
      return Array.from(new Set(sessions.filter(Boolean).map(function (s) { return cleanText(s.learner, 60); })));
    }

    function restoreIfSaved() {
      var st = getStorage();
      if (!st) return false;
      var raw = null;
      try { raw = st.getItem(STORAGE_KEY); } catch (_) { raw = null; }
      if (!raw) return false;
      var parsed = null;
      try { parsed = safeJsonParse(raw); } catch (_) { parsed = null; }
      if (!parsed || typeof parsed !== 'object' || ((!Array.isArray(parsed.sessions) || !parsed.sessions.length) && !parsed.mathSnapshot)) {
        eraseStorageOnly();
        return false;
      }
      state.sessions = [];
      state.byId = Object.create(null);
      // Older versions could store multiple learners under one key. Let the
      // teacher inspect one reader at a time without rewriting that snapshot.
      var codes = readerCodes(Array.isArray(parsed.sessions) ? parsed.sessions : []);
      if (codes.length > 1) {
        var box = $('previous-readers');
        if (box) {
          box.hidden = false;
          box.textContent = '';
          var label = el('label', '', 'This browser has results for several readers. Choose one to view.');
          var select = el('select');
          select.appendChild(el('option', '', 'Choose a reader'));
          codes.forEach(function (code) { select.appendChild(el('option', '', code || 'No code recorded')); });
          label.appendChild(select);
          box.appendChild(label);
          box.appendChild(el('p', 'hint', 'This view is temporary. The original saved group stays on this device until you erase it.'));
          select.addEventListener('change', function () {
            var code = codes[select.selectedIndex - 1];
            if (code === undefined) return;
            var selected = parsed.sessions.filter(function (s) { return cleanText(s && s.learner, 60) === code; });
            if (readerCodes(state.sessions.concat(selected)).length > 1) {
              select.selectedIndex = 0;
              say('Open a new tab to view a different reader.');
              return;
            }
            selected.slice(0, MAX_STORED_SESSIONS).forEach(function (s) {
              var c = compactStoredSession(s);
              if (!c || own(state.byId, c.sessionId)) return;
              state.byId[c.sessionId] = true;
              state.sessions.push(c);
            });
            select.disabled = true;
            render();
          });
        }
        rememberBox.disabled = true;
        return false;
      }
      (Array.isArray(parsed.sessions) ? parsed.sessions : []).slice(0, MAX_STORED_SESSIONS).forEach(function (s) {
        var c = compactStoredSession(s);
        if (!c || own(state.byId, c.sessionId)) return;
        state.byId[c.sessionId] = true;
        state.sessions.push(c);
      });
      if (parsed.mathSnapshot && typeof parsed.mathSnapshot === 'object') {
        state.mathSnapshot = mergeMathSnapshots(null, parsed.mathSnapshot);
      }
      if (parsed.udlReflection && typeof parsed.udlReflection === 'object') {
        state.udlReflection = {
          feeling: cleanText(parsed.udlReflection.feeling, 60),
          focusGoal: cleanText(parsed.udlReflection.focusGoal, 90),
        };
      }
      if (!state.sessions.length && !state.mathSnapshot) {
        eraseStorageOnly();
        return false;
      }
      state.weeklyGoalMin = normalizePresetGoal(parsed.weeklyGoalMin);
      if (weeklyGoalSelect) weeklyGoalSelect.value = String(state.weeklyGoalMin);
      state.remember = true;
      rememberBox.checked = true;
      return true;
    }

    function readFileBuffer(file) {
      var maxBytes = (reader && reader.MAX_BYTES) || (2 * 1024 * 1024);
      if (file && finiteNum(file.size) > maxBytes * 4) {
        return Promise.reject(new Error('too_big'));
      }
      if (file && typeof file.arrayBuffer === 'function') {
        try {
          return Promise.resolve(file.arrayBuffer());
        } catch (_) {}
      }
      return new Promise(function (resolve, reject) {
        try {
          var fr = new win.FileReader();
          fr.onload = function () { resolve(fr.result); };
          fr.onerror = function () { reject(new Error('unreadable')); };
          fr.readAsArrayBuffer(file);
        } catch (_) {
          reject(new Error('unreadable'));
        }
      });
    }

    function readFileText(file) {
      var maxBytes = (reader && reader.MAX_BYTES) || (2 * 1024 * 1024);
      if (file && finiteNum(file.size) > maxBytes) {
        return Promise.reject(new Error('too_big'));
      }
      if (file && typeof file.text === 'function') {
        try {
          return Promise.resolve(file.text());
        } catch (_) {}
      }
      return new Promise(function (resolve, reject) {
        try {
          var fr = new win.FileReader();
          fr.onload = function () { resolve(String(fr.result == null ? '' : fr.result)); };
          fr.onerror = function () { reject(new Error('unreadable')); };
          fr.readAsText(file);
        } catch (_) {
          reject(new Error('unreadable'));
        }
      });
    }

    function showNotice(lines) {
      var host = $('import-notice');
      if (!host) return;
      host.textContent = '';
      if (!lines || !lines.length) {
        host.hidden = true;
        return;
      }
      lines.forEach(function (line) {
        host.appendChild(el('p', '', line));
      });
      host.hidden = false;
    }

    function renderSnapshot(snap) {
      var host = $('snapshot-bar');
      if (!host) return;
      host.textContent = '';

      var addStat = function (label, value, noteText, linkObj, isTrack) {
        var box = el('div', 'snapshot-stat');
        box.appendChild(el('span', 'snapshot-label', label));
        box.appendChild(el('strong', isTrack ? 'snapshot-value snapshot-value-track' : 'snapshot-value', String(value)));
        if (noteText || linkObj) {
          var note = el('span', 'snapshot-note', noteText || '');
          if (linkObj) {
            if (noteText) note.appendChild(doc.createTextNode(' '));
            var a = el('a', '', linkObj.label);
            a.setAttribute('href', linkObj.href);
            note.appendChild(a);
          }
          box.appendChild(note);
        }
        host.appendChild(box);
      };

      var mathOnlySnap = (snap.sessionCount || 0) === 0 && ((snap.mathSessionCount || 0) > 0 || !!snap.guidedMathPathway || !!snap.mathPlacement);
      var hasBothSnap = (snap.sessionCount || 0) > 0 && ((snap.mathSessionCount || 0) > 0 || !!snap.guidedMathPathway || !!snap.mathPlacement);
      var shownSessions = mathOnlySnap ? (snap.mathSessionCount || (snap.guidedMathPathway ? snap.guidedMathPathway.sessions : 0)) : snap.sessionCount;
      var timeLabel = mathOnlySnap ? 'Active math time' : (hasBothSnap ? 'Active practice time' : 'Active reading time');
      addStat('Sessions completed', shownSessions, countWord(shownSessions, 'saved results file'));
      addStat(timeLabel, snap.totalMinutesLabel, snap.totalMinutes + ' min logged');
      addStat('Practice days', snap.distinctDays, snap.distinctDays ? countWord(snap.distinctDays, 'distinct day') : 'Add dated files');

      if (snap.placement) {
        var p = snap.placement;
        addStat(
          'Placement Check track',
          p.overallTrackLabel,
          p.complete && p.catNudge ? 'Review the first word-study examples' : ('Latest on ' + p.dateLabel),
          p.complete && p.catNudge ? { label: 'Try Word Reading Check', href: 'packets-cat.html' } : null,
          true
        );
      } else {
        addStat(
          'Placement Check track',
          'Not taken yet',
          'Start with the 3-strand finder:',
          { label: 'Reading Pathways', href: 'packets-packs.html#path=path_912_reading' },
          true
        );
      }
    }

    function renderStoryProgress(trails, learner) {
      var host = $('story-progress');
      if (!host) return;
      host.textContent = '';
      host.hidden = !trails.length;
      if (!trails.length) return;
      var latest = trails[0];
      var mathTrail = latest.subject === 'math';
      var heading = el('h3', 'placement-title', 'Latest Story Trail · ' + (mathTrail ? 'Math' : (latest.subject === 'vocab' ? 'Vocabulary' : 'Phonics')));
      heading.id = 'story-progress-title';
      host.appendChild(heading);
      host.appendChild(el('p', '', latest.dateLabel + ' · ' + (latest.attempted
        ? latest.firstTry + ' of ' + latest.attempted + ' right on the first try. ' + latest.independent + ' of those without a clue or model.'
        : storyCompletionText(latest))));
      var facts = [];
      if (latest.withHelp) facts.push('Clue or model used on ' + latest.withHelp);
      if (latest.audio) facts.push('Listened on ' + latest.audio);
      if (latest.reviewed) facts.push('Extra practice · ' + latest.reviewRight + ' of ' + latest.reviewed + ' right, counted separately');
      if (facts.length) host.appendChild(el('p', 'hint', facts.join(' · ')));
      if (latest.next) {
        var prompt = el('p', '');
        if (latest.target) prompt.appendChild(el('strong', '', 'Try “' + latest.target + '”. '));
        prompt.appendChild(doc.createTextNode(latest.next));
        host.appendChild(prompt);
      }
      var link = el('a', 'btn btn-small no-print', latest.step ? 'Practice Step ' + latest.step + (mathTrail ? ' in Guided Math' : ' in Guided Reading') : 'Open Story Trail');
      link.href = latest.step ? (mathTrail ? 'packets-math-pathway.html' : 'packets-pathway.html') + '#step=' + latest.step + '&zen=1' + (learner ? '&student=' + encodeURIComponent(learner) : '')
        : 'packets-story-trail.html#subject=' + latest.subject + (learner ? '&learner=' + encodeURIComponent(learner) : '');
      host.appendChild(link);
    }

    function renderPlacement(placement) {
      var host = $('placement-banner');
      if (!host) return;
      host.textContent = '';
      if (!placement) {
        host.hidden = true;
        return;
      }

      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Latest check for each reading skill'));
      head.appendChild(el('span', 'placement-date', placement.dateLabel));
      host.appendChild(head);
      host.appendChild(el('p', 'hint', placement.legacy ?
        'Earlier or summary-only form. Its answer positions may have given clues. Treat these as historical scores and choose new work with a teacher.' :
        'Provisional results. Choose each starting point with a teacher after trying a new example.'));
      var tracksRow = el('div', 'placement-tracks');
      [
        ['word_study', 'Word Study & Morphology'],
        ['grammar', 'Grammar & Academic Syntax'],
        ['comprehension', 'Guided Comprehension'],
      ].forEach(function (pair) {
        var st = placement.strands[pair[0]];
        if (!st) return;
        var card = el('div', 'placement-strand');
        card.setAttribute('data-placement-strand', pair[0]);
        card.appendChild(el('span', 'placement-strand-name', pair[1]));
        card.appendChild(el('strong', 'placement-strand-track', st.complete && st.supported === 0 ? 'Suggested · ' + st.trackLabel : 'Choose with a teacher'));
        card.appendChild(el('span', 'hint', st.reason));
        card.appendChild(el('span', 'placement-strand-score', st.correct + ' of ' + st.total + ' right (' + st.pct + '%)'));
        card.appendChild(el('span', 'hint', (st.supported === null ? 'Summary only' : st.supported ? 'Tools used on ' + st.supported : 'No tools recorded') +
          (st.date ? ' · ' + formatDate(st.date) : '')));
        tracksRow.appendChild(card);
      });
      host.appendChild(tracksRow);

      if (placement.complete && placement.catNudge) {
        var nudge = el('div', 'cat-nudge');
        nudge.setAttribute('data-cat-nudge', '1');
        var copy = el('div', 'cat-nudge-copy');
        copy.appendChild(el('strong', '', 'Suggested 4-minute decoding check'));
        copy.appendChild(el('span', '', 'Word Study Zone 1 was below 60% on your latest Placement Check. Try the adaptive Word Reading Check to see which phonics patterns will help most.'));
        var link = el('a', 'btn btn-small', 'Open Word Reading Check');
        link.setAttribute('href', 'packets-cat.html');
        nudge.appendChild(copy);
        nudge.appendChild(link);
        host.appendChild(nudge);
      }

      host.hidden = false;
    }

    function renderMathPlacement(mathPlacement) {
      var host = $('math-placement-banner');
      if (!host) return;
      host.textContent = '';
      if (!mathPlacement) {
        host.hidden = true;
        return;
      }

      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Latest Math Practice-Track Recommendation: ' + mathPlacement.overallTrackLabel));
      head.appendChild(el('span', 'placement-date', mathPlacement.dateLabel));
      host.appendChild(head);

      var tracksRow = el('div', 'placement-tracks');
      [
        ['rational', 'Rational Numbers & Integers'],
        ['algebra', 'Proportions, Expressions & Equations'],
        ['geometry_data', 'Linear, Geometry & Data'],
      ].forEach(function (pair) {
        var st = mathPlacement.strands[pair[0]];
        if (!st) return;
        var card = el('div', 'placement-strand');
        card.setAttribute('data-math-placement-strand', pair[0]);
        card.appendChild(el('span', 'placement-strand-name', pair[1]));
        card.appendChild(el('strong', 'placement-strand-track', st.trackLabel));
        card.appendChild(el('span', 'placement-strand-score', st.total > 0 ? (st.correct + ' of ' + st.total + ' right (' + st.pct + '%)') : 'Not sampled'));
        tracksRow.appendChild(card);
      });
      host.appendChild(tracksRow);

      if (mathPlacement.foundationalBridge) {
        var nudge = el('div', 'cat-nudge');
        nudge.setAttribute('data-math-bridge-nudge', '1');
        var copy = el('div', 'cat-nudge-copy');
        copy.appendChild(el('strong', '', 'Suggested foundational visual math bridge'));
        copy.appendChild(el('span', '', 'At least one strand had foundational Zone 1 items below 60%. Warm up with Visual Math Lessons or a short computation check before moving into multi-step sets.'));
        var routinesLink = el('a', 'btn btn-small', 'Visual Math Lessons');
        routinesLink.setAttribute('href', mathPlacement.bridgeRoutinesHref || 'packets-math-routines.html');
        var checkLink = el('a', 'btn btn-small', 'Math Check');
        checkLink.setAttribute('href', mathPlacement.bridgeCheckHref || 'packets-check.html');
        nudge.appendChild(copy);
        nudge.appendChild(routinesLink);
        nudge.appendChild(checkLink);
        host.appendChild(nudge);
      }

      host.hidden = false;
    }

    function renderMathLaunchpad(summary, visible) {
      var sec = $('math-launchpad-section');
      var grid = $('math-launchpad-grid');
      if (!sec || !grid) return;
      grid.textContent = '';
      if (!visible || !summary || !Array.isArray(summary.mathStrandList)) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      var priority = summary.mathStrandList.slice().sort(function (a, b) {
        var rank = function (st) {
          if (st.recommendation && st.recommendation.tier === 'reteach') return 0;
          if (st.firstTryPct !== null && st.firstTryPct < 85) return 1;
          if (st.sessions === 0) return 2;
          return 3;
        };
        var dr = rank(a) - rank(b);
        if (dr !== 0) return dr;
        return (a.firstTryPct || 0) - (b.firstTryPct || 0);
      }).slice(0, 3);

      priority.forEach(function (st) {
        var tile = el('article', 'launchpad-tile');
        tile.setAttribute('data-math-launchpad-tile', st.strand);

        var top = el('div', 'launchpad-tile-top');
        top.appendChild(el('span', 'launchpad-week', st.sessions > 0 ? countWord(st.sessions, 'session') : 'Ready to start'));
        top.appendChild(el('span', 'tier-badge tier-' + st.recommendation.tier, st.recommendation.badge));
        tile.appendChild(top);

        tile.appendChild(el('h4', '', st.label));
        tile.appendChild(el(
          'p',
          'launchpad-tile-sub',
          st.firstTryPct !== null
            ? (st.firstTryPct + '% first-try (' + st.firstTry + '/' + st.items + ' items)')
            : 'Start an offline math set or take the 3-Strand Math Check'
        ));

        var acts = el('div', 'launchpad-tile-actions');
        var goLink = el('a', 'btn btn-small btn-primary', st.makerLabel);
        goLink.setAttribute('href', st.makerHref);
        acts.appendChild(goLink);
        var chkLink = el('a', 'btn btn-small', 'Math Check');
        chkLink.setAttribute('href', 'packets-math-placement.html');
        acts.appendChild(chkLink);
        tile.appendChild(acts);
        grid.appendChild(tile);
      });
    }

    function renderMathStrandCards(mathStrandList, visible) {
      var sec = $('math-strand-section');
      var grid = $('math-strand-grid');
      if (!sec || !grid) return;
      grid.textContent = '';
      if (!visible || !Array.isArray(mathStrandList)) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;

      mathStrandList.forEach(function (st) {
        var rec = st.recommendation;
        var card = el('article', 'strand-card math-strand-card');
        card.setAttribute('data-math-strand-card', st.strand);
        card.setAttribute('data-tier', rec.tier);

        var head = el('div', 'strand-card-head');
        head.appendChild(el('h4', '', st.label));
        head.appendChild(el('span', 'tier-badge tier-' + rec.tier, rec.badge));
        card.appendChild(head);

        var pctVal = st.firstTryPct !== null ? st.firstTryPct : 0;
        var meterBlock = el('div', 'meter-block');
        var meterRow = el('div', 'meter-row');
        meterRow.appendChild(el('span', 'meter-pct', st.firstTryPct !== null ? (pctVal + '%') : 'No data'));
        meterRow.appendChild(el(
          'span',
          'meter-caption',
          st.items > 0
            ? ('First-try accuracy (' + st.firstTry + '/' + st.items + ' items)')
            : 'Drop a math results file to track this strand'
        ));
        meterBlock.appendChild(meterRow);

        var track = el('div', 'meter-track');
        track.setAttribute('role', 'progressbar');
        track.setAttribute('aria-valuemin', '0');
        track.setAttribute('aria-valuemax', '100');
        track.setAttribute('aria-valuenow', String(pctVal));
        track.setAttribute('aria-label', st.label + ' first-try accuracy: ' + (st.firstTryPct !== null ? (pctVal + ' percent') : 'not started'));

        var fill = el('div', 'meter-fill' + (rec.tier === 'reteach' ? ' meter-fill-reteach' : (rec.tier === 'none' ? ' meter-fill-none' : '')));
        fill.style.width = (st.firstTryPct !== null ? pctVal : 0) + '%';
        track.appendChild(fill);
        meterBlock.appendChild(track);
        card.appendChild(meterBlock);

        if (Array.isArray(st.trend) && st.trend.length >= 2) {
          var pts = st.trend;
          var W = 220;
          var H = 46;
          var padX = 10;
          var padY = 7;
          var plotW = W - (padX * 2);
          var plotH = H - (padY * 2);
          var coords = pts.map(function (pt, idx) {
            var x = padX + (pts.length === 1 ? plotW / 2 : (idx / (pts.length - 1)) * plotW);
            var y = padY + plotH - ((Math.max(0, Math.min(100, pt.pct)) / 100) * plotH);
            return { x: x, y: y, pct: pt.pct };
          });
          var deltaTxt = st.trendDelta > 0
            ? ('+' + st.trendDelta + ' pts across ' + pts.length + ' sessions')
            : (st.trendDelta < 0 ? (st.trendDelta + ' pts across ' + pts.length + ' sessions') : ('Steady across ' + pts.length + ' sessions'));
          var sparkWrap = el('div', 'spark-wrap');
          sparkWrap.setAttribute('data-math-sparkline', st.strand);
          var spSvg = svgEl('svg', {
            'class': 'spark-svg',
            viewBox: '0 0 ' + W + ' ' + H,
            width: String(W),
            height: String(H),
            role: 'img',
            'aria-label': st.label + ' accuracy trend: ' + pts[0].pct + '% to ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')',
          });
          spSvg.appendChild(svgEl('line', { 'class': 'spark-axis', x1: String(padX), y1: String(H - padY), x2: String(W - padX), y2: String(H - padY) }));
          spSvg.appendChild(svgEl('polyline', {
            'class': 'spark-line',
            fill: 'none',
            points: coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' '),
          }));
          coords.forEach(function (c) {
            spSvg.appendChild(svgEl('circle', { 'class': 'spark-dot', cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: '3.5' }));
          });
          sparkWrap.appendChild(spSvg);
          sparkWrap.appendChild(el('span', 'spark-caption', pts[0].pct + '% \u2192 ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')'));
          card.appendChild(sparkWrap);
        }

        var metrics = el('div', 'strand-metrics');
        var addMetric = function (label, val) {
          var span = el('span', '');
          span.appendChild(doc.createTextNode(label + ': '));
          span.appendChild(el('strong', '', val));
          metrics.appendChild(span);
        };
        addMetric('Sessions', String(st.sessions));
        addMetric('Hints (' + st.scaffoldLabel + ')', st.items > 0 ? (st.scaffoldRatePct + '% of items') : '0%');
        card.appendChild(metrics);

        var nextBox = el('div', 'next-step' + (rec.tier === 'reteach' ? ' next-step-reteach' : ''));
        nextBox.appendChild(el('span', 'next-step-label', 'What to do next'));
        nextBox.appendChild(el('p', 'next-step-title', rec.headline));
        nextBox.appendChild(el('p', 'next-step-detail', rec.detail));
        if (rec.links && rec.links.length) {
          var linkRow = el('div', 'next-step-links no-print');
          rec.links.forEach(function (item) {
            var a = el('a', 'btn btn-small', item.label);
            a.setAttribute('href', item.href);
            linkRow.appendChild(a);
          });
          nextBox.appendChild(linkRow);
        }
        card.appendChild(nextBox);
        grid.appendChild(card);
      });
    }

    function renderGuidedPathway(gp, learnerName) {
      var host = $('pathway-k5-banner');
      if (!host) return;
      host.textContent = '';
      if (!gp) {
        host.hidden = true;
        return;
      }
      var head = el('div', 'placement-head');
      var step = gp.latestStep || gp.highestStep;
      var start = 'packets-pathway.html#' + (step ? 'step=' + step + '&' : '') + 'zen=1'
        + (learnerName ? '&student=' + encodeURIComponent(learnerName) : '');
      head.appendChild(el('strong', 'placement-title', 'Guided Reading Pathway' + (step ? ' · Step ' + step + ' of 16' : '')));
      if (gp.dateLabel) head.appendChild(el('span', 'placement-date', gp.dateLabel));
      host.appendChild(head);

      host.appendChild(el(
        'p',
        'hint',
        countWord(gp.sessions, 'session')
          + (gp.items > 0
            ? (' · ' + gp.firstTry + ' of ' + gp.items + ' right on the first try (' + gp.firstTryPct + '%).')
            : ' · Ready to continue.')
          + (gp.guidedCorrect ? ' ' + gp.guidedCorrect + ' right with a clue.' : '')
          + (gp.lessonCorrect ? ' ' + gp.lessonCorrect + ' right after a mini-lesson.' : '')
          + (gp.listenRequests ? ' Story audio requested for ' + gp.listenRequests + ' questions.' : '')
          + (gp.capstoneCompletedSteps && gp.capstoneCompletedSteps.length ? (' ' + countWord(gp.capstoneCompletedSteps.length, 'story check') + ' passed.') : '')
          + (gp.miniBooksCompleted && gp.miniBooksCompleted.length ? (' ' + countWord(gp.miniBooksCompleted.length, 'mini-book') + ' read.') : '')
          + (gp.needsTeacherAlerts.length ? (' ' + countWord(gp.needsTeacherAlerts.length, 'skill') + ' flagged for a quick 5-minute teacher check-in.') : '')
      ));

      if (Array.isArray(gp.oralChecks) && gp.oralChecks.length >= 1) {
        var oralPts = gp.oralChecks;
        var latestOral = oralPts[oralPts.length - 1];
        var firstOral = oralPts[0];
        var oDelta = oralPts.length >= 2 ? (latestOral.wcpm - firstOral.wcpm) : null;
        var oDeltaTxt = oDelta === null
          ? ''
          : (oDelta > 0 ? ('+' + oDelta + ' WCPM') : (oDelta < 0 ? (oDelta + ' WCPM') : 'Steady WCPM'));
        var oW = 220;
        var oH = 46;
        var oPadX = 10;
        var oPadY = 7;
        var oPlotW = oW - (oPadX * 2);
        var oPlotH = oH - (oPadY * 2);
        var minW = oralPts.reduce(function (m, p) { return Math.min(m, p.wcpm); }, oralPts[0].wcpm);
        var maxW = oralPts.reduce(function (m, p) { return Math.max(m, p.wcpm); }, oralPts[0].wcpm);
        var loW = Math.max(0, minW - 5);
        var spanW = Math.max(10, (maxW + 5) - loW);
        var oCoords = oralPts.map(function (pt, idx) {
          var cx = oPadX + (oralPts.length === 1 ? (oPlotW / 2) : (idx / (oralPts.length - 1)) * oPlotW);
          var cy = oPadY + oPlotH - (((pt.wcpm - loW) / spanW) * oPlotH);
          return { x: cx, y: cy, wcpm: pt.wcpm };
        });
        var oralWrap = el('div', 'spark-wrap');
        oralWrap.setAttribute('data-oral-fluency-trend', '1');
        var oralAria = 'Oral reading fluency trend: '
          + (oralPts.length >= 2 ? (firstOral.wcpm + ' to ' + latestOral.wcpm + ' WCPM (' + oDeltaTxt + '), ') : '')
          + 'latest ' + latestOral.wcpm + ' WCPM, ' + latestOral.accuracyPct + '% accuracy, '
          + countWord(latestOral.selfCorrections, 'self-correction');
        var oSvg = svgEl('svg', {
          'class': 'spark-svg',
          viewBox: '0 0 ' + oW + ' ' + oH,
          width: String(oW),
          height: String(oH),
          role: 'img',
          'aria-label': oralAria,
        });
        oSvg.appendChild(svgEl('line', {
          'class': 'spark-axis',
          x1: String(oPadX),
          y1: String(oH - oPadY),
          x2: String(oW - oPadX),
          y2: String(oH - oPadY),
        }));
        if (oCoords.length >= 2) {
          oSvg.appendChild(svgEl('polyline', {
            'class': 'spark-line',
            fill: 'none',
            points: oCoords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' '),
          }));
        }
        oCoords.forEach(function (c) {
          oSvg.appendChild(svgEl('circle', { 'class': 'spark-dot', cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: '3.5' }));
        });
        oralWrap.appendChild(oSvg);
        var oralCap = 'Oral Reading Fluency Trend: Latest ' + latestOral.wcpm + ' WCPM \u00b7 '
          + latestOral.accuracyPct + '% accuracy \u00b7 ' + latestOral.selfCorrections + ' SC'
          + (oralPts.length >= 2 ? (' (' + firstOral.wcpm + ' \u2192 ' + latestOral.wcpm + ' WCPM, ' + oDeltaTxt + ')') : '')
          + (latestOral.passageTitle ? (' \u00b7 ' + latestOral.passageTitle) : '');
        oralWrap.appendChild(el('span', 'spark-caption', oralCap));
        host.appendChild(oralWrap);
      }

      var row = el('div', 'cat-nudge');
      var copy = el('div', 'cat-nudge-copy');
      copy.appendChild(el('strong', '', 'Pick up where you left off'));
      copy.appendChild(el('span', '', step && gp.highestStep > step
        ? 'You tried some questions up to Step ' + gp.highestStep + '. Your latest map is on Step ' + step + '.'
        : 'Practice a skill or read a short book. You can listen and follow each word.'));
      row.appendChild(copy);

      var contLink = el('a', 'btn btn-primary btn-small', step ? 'Continue Step ' + step : 'Continue Guided Reading');
      contLink.setAttribute('data-pathway-continue', '1');
      contLink.setAttribute('href', start);
      row.appendChild(contLink);
      if (step) {
        var bookLink = el('a', 'btn btn-small', 'Read the Step ' + step + ' mini-book');
        bookLink.setAttribute('href', start + '&book=1');
        row.appendChild(bookLink);
      }

      var storyLink = el('a', 'btn btn-small', 'Wordwright\'s Cottage Stories');
      storyLink.setAttribute('href', 'packets-story-trail.html' + (step ? '#pathway=reading&step=' + step
        + '&subject=' + (step > 10 ? 'vocab' : 'phonics') + (learnerName ? '&learner=' + encodeURIComponent(learnerName) : '') : ''));
      row.appendChild(storyLink);

      host.appendChild(row);
      host.hidden = false;
    }

    function renderGuidedMathPathway(gmp, learnerName) {
      var host = $('math-pathway-banner');
      if (!host) return;
      host.textContent = '';
      if (!gmp) {
        host.hidden = true;
        return;
      }
      var curStep = Math.max(1, Math.min(MATH_STEP_COUNT, gmp.latestStep || gmp.highestStep || 1));
      var stepMeta = own(MATH_STEP_META, curStep)
        ? MATH_STEP_META[curStep]
        : { title: 'Visual Math', studioHref: 'packets-manipulatives.html', studioLabel: 'Visual Math Manipulatives' };
      var capCount = Array.isArray(gmp.capstoneCompletedSteps) ? gmp.capstoneCompletedSteps.length : 0;
      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Guided Math Pathway: Step ' + curStep + ' of ' + MATH_STEP_COUNT + ' · ' + stepMeta.title));
      if (gmp.dateLabel) head.appendChild(el('span', 'placement-date', gmp.dateLabel));
      host.appendChild(head);

      host.appendChild(el(
        'p',
        'hint',
        countWord(gmp.sessions, 'session')
          + (gmp.items > 0 ? (' · ' + countWord(gmp.items, 'problem') + ' (' + gmp.firstTryPct + '% correct on the first try without help).') : ' · Ready for practice.')
          + (capCount ? (' ' + countWord(capCount, 'word-problem check') + ' completed.') : '')
          + (Array.isArray(gmp.needsTeacherAlerts) && gmp.needsTeacherAlerts.length ? (' ' + countWord(gmp.needsTeacherAlerts.length, 'skill') + ' flagged for a quick 5-minute teacher check-in.') : '')
      ));

      var row = el('div', 'cat-nudge');
      var copy = el('div', 'cat-nudge-copy');
      copy.appendChild(el('strong', '', 'Ready to keep going?'));
      copy.appendChild(el('span', '', 'Continue your step or open an example with your teacher.'));
      row.appendChild(copy);

      var contLink = el('a', 'btn btn-primary btn-small', 'Continue Step ' + curStep);
      contLink.setAttribute('data-math-pathway-continue', '1');
      contLink.setAttribute('href', 'packets-math-pathway.html#step=' + curStep + '&zen=1' + (learnerName ? ('&student=' + encodeURIComponent(learnerName)) : ''));
      row.appendChild(contLink);

      var studioLink = el('a', 'btn btn-small', stepMeta.studioLabel);
      studioLink.setAttribute('data-math-step-studio', String(curStep));
      studioLink.setAttribute('href', stepMeta.studioHref);
      row.appendChild(studioLink);

      if (curStep <= 13 && stepMeta.studioHref !== 'packets-manipulatives.html') {
        var manipLink = el('a', 'btn btn-small', 'Visual Math Manipulatives');
        manipLink.setAttribute('href', 'packets-manipulatives.html');
        row.appendChild(manipLink);
      }

      host.appendChild(row);
      host.hidden = false;
    }

    function readLocalTypingSummary(learnerName) {
      var localSessions = [];
      var masteryLevel = 0;
      var code = String(learnerName || '').trim();
      var keys = [];
      // On shared devices, avoid linking an unnamed profile to a file.
      if (!state.hideDeviceActivity && (code || !state.sessions.length)) {
        if (code) keys.push('alloflow-packets-typing-state/1::' + code.toLowerCase());
        keys.push('alloflow-packets-typing-state/1');
      }
      for (var ki = 0; ki < keys.length; ki++) {
        try {
          var raw = root.localStorage && root.localStorage.getItem(keys[ki]);
          if (!raw) continue;
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.sessions) && parsed.sessions.length) {
              if (code && String(parsed.studentName || '').trim().toLowerCase() !== code.toLowerCase()) continue;
              localSessions = parsed.sessions;
              masteryLevel = Math.max(masteryLevel, Number(parsed.masteryLevel) || 0);
              if (!code && parsed.studentName) code = String(parsed.studentName);
              break;
            }
          }
        } catch (_) {}
      }
      var droppedTyping = (state.sessions || []).filter(function (s) {
        return s && s.typingMetrics && (!code || code === String(s.learner || '').trim());
      }).map(function (s) {
        var tm = s.typingMetrics || {};
        var accNum = tm.accuracyPct != null ? Number(tm.accuracyPct) : (tm.accuracy != null ? Number(tm.accuracy) : 0);
        return {
          wpm: Number(tm.wpm) || 0,
          bestWpm: Number(tm.bestWpm) || 0,
          metricComparable: canCompareSpeed(tm),
          accuracy: isFinite(accNum) ? accNum : 0,
          date: s.finishedLocal || s.at || s.date || '',
          durationSec: Math.max(0, Number(s.activeS != null ? s.activeS : s.durationS) || 0),
          masteryLevel: Number(tm.masteryLevel) || 0,
          tierLabel: tm.tierLabel || '',
          accommodationsUsed: Array.isArray(tm.accommodationsUsed) ? tm.accommodationsUsed : [],
          slowestKeys: Array.isArray(tm.slowestKeys) ? tm.slowestKeys : [],
        };
      });
      var sessions = [];
      var seenTp = Object.create(null);
      localSessions.concat(droppedTyping).forEach(function (s) {
        if (!s || typeof s !== 'object') return;
        var w = Math.round(Number(s.wpm) || 0);
        var a = Math.round(Number(s.accuracyPct != null ? s.accuracyPct : s.accuracy) || 0);
        var dt = String(s.date || s.at || '').slice(0, 19);
        var fp = typingDrillKey(s);
        if (seenTp[fp]) return;
        seenTp[fp] = true;
        sessions.push({
          wpm: w,
          bestWpm: Math.max(w, Math.round(Number(s.bestWpm) || 0)),
          metricComparable: canCompareSpeed(s),
          accuracy: a,
          date: dt,
          durationSec: Math.max(0, Math.round(Number(s.durationSec || s.durationS) || 0)),
          masteryLevel: Number(s.masteryLevel) || 0,
          tierLabel: s.tierLabel || '',
          accommodationsUsed: Array.isArray(s.accommodationsUsed) ? s.accommodationsUsed : (Array.isArray(s.accommodations) ? s.accommodations : []),
          slowestKeys: Array.isArray(s.slowestKeys) ? s.slowestKeys : [],
        });
      });
      if (!sessions.length) return null;
      sessions.sort(function (a, b) { return a.date.localeCompare(b.date); });
      var bestWpm = null;
      var accSum = 0;
      var accCount = 0;
      var latestWpm = null;
      var weekSec = 0;
      var weekCutoff = Date.now() - 7 * 86400000;
      sessions.forEach(function (s) {
        var w = Number(s.wpm) || 0;
        var a = Number(s.accuracy);
        if (s.metricComparable && (bestWpm == null || s.bestWpm > bestWpm)) bestWpm = s.bestWpm;
        latestWpm = s.metricComparable ? w : null;
        if (s.metricComparable && isFinite(a) && a >= 0) { accSum += a; accCount += 1; }
        if (Number(s.masteryLevel) > masteryLevel) masteryLevel = Number(s.masteryLevel);
        var ts = s.date ? new Date(s.date).getTime() : 0;
        if (ts >= weekCutoff && ts <= Date.now()) weekSec += Math.max(0, Number(s.durationSec) || 0);
      });
      var avgAcc = accCount ? Math.round(accSum / accCount) : null;
      var tierLabel = cleanText(sessions[sessions.length - 1].tierLabel, 48);
      return {
        learner: code,
        sessionsCount: sessions.length,
        latestWpm: latestWpm,
        latestAccuracy: sessions[sessions.length - 1].accuracy,
        bestWpm: bestWpm,
        avgAccuracy: avgAcc,
        tierLabel: tierLabel,
        weekMinutes: Math.floor(weekSec / 60),
        masteryTier: Math.min(8, Math.max(1, masteryLevel + 1)),
        rawSessions: sessions,
      };
    }

    function renderTypingPathwayBanner(learnerName) {
      var host = $('typing-pathway-banner');
      if (!host) return;
      host.textContent = '';
      var tp = readLocalTypingSummary(learnerName);
      if (!tp) {
        host.hidden = true;
        return;
      }
      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Accessible Typing Practice: Tier ' + tp.masteryTier + ' of 8' + (tp.tierLabel ? ' · ' + tp.tierLabel : '')));
      host.appendChild(head);

      host.appendChild(el(
        'p',
        'hint',
        countWord(tp.sessionsCount, 'session')
          + (tp.latestWpm == null ? ' · Latest session was practice only' : ' · Latest ' + tp.latestWpm + ' WPM')
          + (tp.bestWpm == null ? '' : ' · Best ' + tp.bestWpm + ' WPM')
          + (tp.latestWpm == null && tp.latestAccuracy != null ? ' \u00b7 ' + tp.latestAccuracy + '% accuracy' : '')
          + (tp.avgAccuracy == null ? '' : ' \u00b7 Average ' + tp.avgAccuracy + '% accuracy')
          + (tp.weekMinutes > 0 ? (' · ' + tp.weekMinutes + ' min in the last 7 days') : '')
          + '.'
      ));

      var row = el('div', 'cat-nudge');
      var contLink = el('a', 'btn btn-primary btn-small', 'Continue Accessible Typing Practice');
      contLink.setAttribute('data-typing-pathway-continue', '1');
      contLink.setAttribute('href', 'packets-typing.html#zen=1' + (tp.learner ? ('&student=' + encodeURIComponent(tp.learner)) : ''));
      row.appendChild(contLink);

      host.appendChild(row);
      host.hidden = false;
    }

    function readLocalStemLabsSummary(learnerName) {
      if (state.hideDeviceActivity || (!learnerName && state.sessions.length)) return [];
      var tools = [
        { id: 'graphCalc', label: 'Graphing Calculator', href: 'packets-graphcalc.html' },
        { id: 'algebraCAS', label: 'Algebra & Equation Lab', href: 'packets-algebra.html' },
        { id: 'statsLab', label: 'Statistics & Data Lab', href: 'packets-stats.html' },
        { id: 'opticsLab', label: 'Optics & Wave Physics Lab', href: 'packets-optics.html' },
        { id: 'magnetism', label: 'Magnetism Lab', href: 'packets-magnetism.html' },
        { id: 'physics', label: 'Physics Mechanics Lab', href: 'packets-physics.html' },
        { id: 'chemBalance', label: 'Chemistry Lab', href: 'packets-chemistry.html' },
        { id: 'punnett', label: 'Genetics & Punnett Lab', href: 'packets-genetics.html' },
        { id: 'dnaLab', label: 'DNA & CRISPR Lab', href: 'packets-dna.html' },
        { id: 'calculus', label: 'Calculus & Riemann Lab', href: 'packets-calculus.html' }
      ];
      var slug = String(learnerName || '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'default';
      var active = [];
      try {
        if (typeof window === 'undefined' || !window.localStorage) return active;
        tools.forEach(function (t) {
          var raw = window.localStorage.getItem('alloflow-packets-stem/' + t.id + '::' + slug);
          var cerRaw = window.localStorage.getItem('alloflow-packets-stem/cer::' + t.id + '::' + slug);
          var keyCount = 0;
          if (raw) {
            try {
              var parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') keyCount = Object.keys(parsed).length;
            } catch (_) {}
          }
          var cerObj = null;
          if (cerRaw) {
            try {
              var parsedCer = JSON.parse(cerRaw);
              if (parsedCer && typeof parsedCer === 'object') {
                var cl = cleanText(parsedCer.claim || '', 400);
                var ev = cleanText(parsedCer.evidence || '', 500);
                var rs = cleanText(parsedCer.reasoning || '', 500);
                if (cl || ev || rs) cerObj = { claim: cl, evidence: ev, reasoning: rs };
              }
            } catch (_) {}
          }
          if (keyCount > 0 || cerObj) {
            var entry = { id: t.id, label: t.label, href: t.href, keys: keyCount };
            if (cerObj) entry.cer = cerObj;
            active.push(entry);
          }
        });
      } catch (_) {}
      return active;
    }

    function renderStemLabsBanner(learnerName) {
      var host = $('stem-labs-banner');
      if (!host) return;
      host.textContent = '';
      var activeLabs = readLocalStemLabsSummary(learnerName);
      if (!activeLabs.length) {
        var emptyHead = el('div', 'placement-head');
        emptyHead.appendChild(el('strong', 'placement-title', 'STEM and math labs'));
        host.appendChild(emptyHead);
        host.appendChild(el('p', 'hint', 'Explore 10 interactive offline labs across Graphing, Algebra, Statistics, Physics, Chemistry, and Biology — zero accounts, runs without AI.'));
        var emptyRow = el('div', 'cat-nudge');
        var hubLink = el('a', 'btn btn-small', 'Explore 10-Lab STEM Hub');
        hubLink.setAttribute('href', 'packets-stem-suite.html');
        emptyRow.appendChild(hubLink);
        host.appendChild(emptyRow);
        host.hidden = false;
        return;
      }
      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Standalone STEM & Math Labs: ' + countWord(activeLabs.length, 'active lab')));
      host.appendChild(head);
      host.appendChild(el('p', 'hint', 'Saved locally on this device (zero accounts, runs without AI): ' + activeLabs.map(function (l) { return l.label; }).join(' · ')));
      var row = el('div', 'cat-nudge');
      activeLabs.slice(0, 4).forEach(function (lab) {
        var link = el('a', 'btn btn-small', 'Resume ' + lab.label);
        link.setAttribute('href', lab.href + '#zen=1' + (learnerName ? ('&student=' + encodeURIComponent(learnerName)) : ''));
        row.appendChild(link);
      });
      host.appendChild(row);
      host.hidden = false;
    }

    function renderPathwayLadder(summary) {
      var host = $('pathway-ladder-card');
      if (!host) return;
      host.textContent = '';
      var gp = summary && summary.guidedPathway;
      var gmp = summary && summary.guidedMathPathway;
      if (!gp && !gmp) {
        host.hidden = true;
        return;
      }
      var learnerName = (summary.snapshot && summary.snapshot.learner) || '';
      var studentTail = learnerName ? ('&student=' + encodeURIComponent(learnerName)) : '';
      var head = el('div', 'placement-head');
      head.appendChild(el('h3', 'placement-title', 'Guided Pathway Ladder'));
      host.appendChild(head);

      var grid = el('div', 'placement-tracks');
      if (gp) {
        var rStep = Math.max(1, Math.min(16, gp.latestStep || gp.highestStep || 1));
        var rPct = Math.round((rStep / 16) * 100);
        var rCard = el('div', 'placement-strand');
        rCard.setAttribute('data-pathway-ladder', 'reading');
        rCard.appendChild(el('span', 'placement-strand-name', rStep >= 11 ? 'Reading PowerUp (Steps 11\u201316)' : 'Reading Core (Steps 1\u201310)'));
        rCard.appendChild(el('strong', 'placement-strand-track', 'Step ' + rStep + ' of 16'));
        var rTrack = el('div', 'meter-track');
        rTrack.setAttribute('role', 'progressbar');
        rTrack.setAttribute('aria-valuemin', '1');
        rTrack.setAttribute('aria-valuemax', '16');
        rTrack.setAttribute('aria-valuenow', String(rStep));
        rTrack.setAttribute('aria-label', 'Guided Reading Pathway: Step ' + rStep + ' of 16');
        var rFill = el('div', 'meter-fill');
        rFill.style.width = rPct + '%';
        rTrack.appendChild(rFill);
        rCard.appendChild(rTrack);
        var rBtn = el('a', 'btn btn-primary btn-small no-print', 'Resume Step ' + rStep);
        rBtn.setAttribute('data-ladder-resume', 'reading');
        rBtn.setAttribute('href', 'packets-pathway.html#step=' + rStep + '&zen=1' + studentTail);
        rCard.appendChild(rBtn);
        grid.appendChild(rCard);
      }
      if (gmp) {
        var mStep = Math.max(1, Math.min(MATH_STEP_COUNT, gmp.latestStep || gmp.highestStep || 1));
        var mPct = Math.round((mStep / MATH_STEP_COUNT) * 100);
        var mMeta = own(MATH_STEP_META, mStep) ? MATH_STEP_META[mStep] : null;
        var mCapCnt = Array.isArray(gmp.capstoneCompletedSteps) ? gmp.capstoneCompletedSteps.length : 0;
        var mCard = el('div', 'placement-strand');
        mCard.setAttribute('data-pathway-ladder', 'math');
        mCard.appendChild(el('span', 'placement-strand-name', mStep >= 14 ? 'Secondary Math (Steps 14–20)' : (mStep >= 11 ? 'Math Bridge (Steps 11\u201313)' : 'Math CRA (Steps 1\u201310)')));
        mCard.appendChild(el('strong', 'placement-strand-track', 'Step ' + mStep + ' of ' + MATH_STEP_COUNT + (mMeta ? (' \u2014 ' + mMeta.title) : '')));
        if (mCapCnt > 0) {
          mCard.appendChild(el('span', 'hint', countWord(mCapCnt, 'word-problem check') + ' completed'));
        }
        var mTrack = el('div', 'meter-track');
        mTrack.setAttribute('role', 'progressbar');
        mTrack.setAttribute('aria-valuemin', '1');
        mTrack.setAttribute('aria-valuemax', String(MATH_STEP_COUNT));
        mTrack.setAttribute('aria-valuenow', String(mStep));
        mTrack.setAttribute('aria-label', 'Guided Math Pathway: Step ' + mStep + ' of ' + MATH_STEP_COUNT + (mMeta ? (' (' + mMeta.title + ')') : ''));
        var mFill = el('div', 'meter-fill');
        mFill.style.width = mPct + '%';
        mTrack.appendChild(mFill);
        mCard.appendChild(mTrack);
        var mBtn = el('a', 'btn btn-primary btn-small no-print', 'Resume Step ' + mStep);
        mBtn.setAttribute('data-ladder-resume', 'math');
        mBtn.setAttribute('href', 'packets-math-pathway.html#step=' + mStep + '&zen=1' + studentTail);
        mCard.appendChild(mBtn);
        if (mMeta && mMeta.studioHref) {
          var mStudioBtn = el('a', 'btn btn-small no-print', mMeta.studioLabel);
          mStudioBtn.setAttribute('data-ladder-studio', 'math');
          mStudioBtn.setAttribute('href', mMeta.studioHref);
          mCard.appendChild(mStudioBtn);
        }
        grid.appendChild(mCard);
      }
      host.appendChild(grid);
      host.hidden = false;
    }

    function renderWeeklyGoal(weekly, mathWeekly, readingSessionCount) {
      var ringHost = $('weekly-goal-ring-host');
      var metaHost = $('weekly-goal-meta');
      if (!ringHost || !metaHost || !weekly) return;
      ringHost.textContent = '';
      metaHost.textContent = '';

      var goalMin = normalizePresetGoal(weekly.goalMin);
      if (weeklyGoalSelect) {
        weeklyGoalSelect.value = String(goalMin);
      }

      var hasReadingSessions = readingSessionCount != null
        ? (Number(readingSessionCount) > 0)
        : Boolean(weekly.weeklySessionCount > 0 || weekly.totalSeconds > 0);
      var mathOnlyMode = Boolean(mathWeekly && !hasReadingSessions);
      var activeRing = weekly;
      if (mathOnlyMode) {
        var mMin = mathWeekly.weeklyMinutes || 0;
        var mRawPct = goalMin > 0 ? Math.round((mMin / goalMin) * 100) : 0;
        var mPct = Math.max(0, Math.min(100, mRawPct));
        var mMet = goalMin > 0 && mMin >= goalMin;
        var mRem = Math.max(0, goalMin - mMin);
        activeRing = {
          known: true, weeklyMinutesLabel: mMin + ' min',
          goalMin: goalMin,
          weeklyMinutes: mMin,
          weeklySessionCount: mathWeekly.weeklySessionCount || 0,
          totalMinutes: mathWeekly.totalMinutes || 0,
          pct: mPct,
          met: mMet,
          remainingMinutes: mRem,
          windowLabel: mathWeekly.windowLabel || 'Latest 7-day window',
          ariaLabel: mMin + ' of ' + goalMin + ' weekly math practice minutes completed' + (mMet ? ' (weekly goal met)' : ''),
        };
      }

      var goalTitleEl = $('weekly-goal-title');
      if (goalTitleEl) {
        goalTitleEl.textContent = mathOnlyMode
          ? 'Weekly math practice goal'
          : 'Weekly practice-minutes goal';
      }

      var radius = 48;
      var circ = 2 * Math.PI * radius;
      var dashOffset = circ * (1 - (activeRing.pct / 100));

      var svg = svgEl('svg', {
        'class': 'goal-ring-svg',
        viewBox: '0 0 120 120',
        width: '120',
        height: '120',
        role: 'img',
        'aria-label': activeRing.ariaLabel,
        'data-goal-ring': '1',
        'data-goal-domain': mathOnlyMode ? 'math' : 'reading',
        'data-weekly-minutes': activeRing.known ? String(activeRing.weeklyMinutes) : '',
        'data-goal-minutes': String(activeRing.goalMin),
        'data-goal-pct': String(activeRing.pct),
        'data-goal-met': activeRing.met ? '1' : '0',
        'data-cvd-cue': activeRing.met ? 'goal-met' : 'goal-progress',
      });
      svg.appendChild(svgEl('circle', {
        'class': 'goal-ring-track',
        cx: '60',
        cy: '60',
        r: String(radius),
        fill: 'none',
        'stroke-width': '10',
        'stroke-dasharray': '4 3',
      }));
      var ringAttrs = {
        'class': 'goal-ring-progress',
        cx: '60',
        cy: '60',
        r: String(radius),
        fill: 'none',
        'stroke-width': '10',
        'stroke-linecap': 'round',
        'stroke-dasharray': circ.toFixed(2),
        'stroke-dashoffset': dashOffset.toFixed(2),
        transform: 'rotate(-90 60 60)',
        'data-cvd-cue': activeRing.met ? 'goal-met' : 'goal-progress',
      };
      if (state.cvdPalette) ringAttrs.stroke = activeRing.met ? '#009E73' : '#0072B2';
      svg.appendChild(svgEl('circle', ringAttrs));
      svg.appendChild(svgEl('text', {
        'class': 'goal-ring-value',
        x: '60',
        y: '56',
        'text-anchor': 'middle',
      }, activeRing.known ? activeRing.weeklyMinutesLabel : '—'));
      svg.appendChild(svgEl('text', {
        'class': 'goal-ring-sub',
        x: '60',
        y: '74',
        'text-anchor': 'middle',
      }, 'of ' + activeRing.goalMin + ' min'));
      ringHost.appendChild(svg);

      var headline = !activeRing.known ? 'Check the dates on your results' : activeRing.met
        ? ((mathOnlyMode ? 'Weekly math goal met (' : 'Weekly reading goal met (') + activeRing.weeklyMinutes + ' of ' + activeRing.goalMin + ' min)')
        : (activeRing.weeklyMinutes + ' of ' + activeRing.goalMin + (mathOnlyMode ? ' weekly math minutes completed' : ' weekly reading minutes completed'));
      metaHost.appendChild(el('p', 'goal-status-headline', headline));
      metaHost.appendChild(el(
        'p',
        'goal-status-line',
        !activeRing.known ? 'No confirmed session dates through today.' : activeRing.met
          ? ('7-day window (' + activeRing.windowLabel + '): ' + countWord(activeRing.weeklySessionCount, 'session') + '.')
          : (countWord(activeRing.remainingMinutes, 'minute') + ' left in this 7-day window (' + activeRing.windowLabel + ').')
      ));
      metaHost.appendChild(el(
        'p',
        'goal-status-line',
        'Total logged across all loaded files: ' + activeRing.totalMinutes + ' min.' +
        (activeRing.undated || activeRing.future ? ' Left out of the weekly count because the date is missing, comes from the file, or is in the future (' +
          countWord(activeRing.undated + activeRing.future, 'session') + ').' : '')
      ));
      if (mathWeekly && !mathOnlyMode) {
        var mathChip = el(
          'p',
          'portfolio-chip',
          'Math practice (7-day window): ' + mathWeekly.weeklyMinutes + ' min \u00B7 ' + mathWeekly.totalMinutes + ' min total'
        );
        mathChip.setAttribute('data-math-weekly-chip', '1');
        metaHost.appendChild(mathChip);
      }
    }

    function renderMilestones(milestones) {
      var listHost = $('milestones-list');
      if (!listHost) return;
      listHost.textContent = '';
      var items = Array.isArray(milestones) ? milestones : [];
      if (!items.length) {
        listHost.appendChild(el('p', 'milestone-empty', 'Complete a reading or math session or reach 85% first-try accuracy in a strand to record a milestone.'));
        return;
      }
      items.forEach(function (m) {
        var badge = el('span', 'milestone-badge' + (m.id === 'weekly_goal_met' ? ' milestone-badge-goal' : ''));
        badge.setAttribute('role', 'listitem');
        badge.setAttribute('data-milestone', m.id);
        badge.setAttribute('data-cvd-cue', m.id === 'weekly_goal_met' ? 'goal' : 'milestone');
        badge.setAttribute('title', m.detail || m.label);
        var icon = svgEl('svg', {
          'class': 'milestone-badge-icon',
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true',
          focusable: 'false',
        });
        icon.appendChild(svgEl('path', { d: 'M3.5 8.5 6.5 11.5 12.5 4.5' }));
        badge.appendChild(icon);
        badge.appendChild(el('span', '', m.label));
        listHost.appendChild(badge);
      });
    }

    function launchNextPractice(strandKey, summary) {
      var spec = buildNextPracticeDraft(strandKey, summary);
      if (!spec) return Promise.resolve(false);
      var draftPayload = {
        kind: spec.kind,
        title: spec.title,
        recommendationBand: spec.recommendationBand,
        zone: spec.zone,
        missedItems: spec.missedItems.slice(),
      };
      if (spec.kind === 'morphology') {
        draftPayload.words = (spec.words || spec.missedItems).slice();
      }
      var navigateFallback = function () {
        try {
          if (win && win.location) win.location.href = spec.fallbackHref;
        } catch (_) {}
        return false;
      };
      var handoff = win.AlloPacketHandoff || (typeof root !== 'undefined' && root.AlloPacketHandoff) || null;
      if (handoff && typeof handoff.redirectDraft === 'function') {
        try {
          return Promise.resolve(handoff.redirectDraft(draftPayload, spec.targetHref)).then(
            function () { return true; },
            function () { return navigateFallback(); }
          );
        } catch (_) {
          return Promise.resolve(navigateFallback());
        }
      }
      return Promise.resolve(navigateFallback());
    }

    function renderStrandCards(strandList, summary) {
      var grid = $('strand-grid');
      if (!grid) return;
      grid.textContent = '';

      strandList.forEach(function (st) {
        var rec = st.recommendation;
        var tierCue = TIER_CUES[rec.tier] || TIER_CUES.none;
        var card = el('article', 'strand-card');
        card.setAttribute('data-strand-card', st.strand);
        card.setAttribute('data-tier', rec.tier);
        card.setAttribute('data-cvd-cue', rec.tier);

        var head = el('div', 'strand-card-head');
        head.appendChild(el('h4', '', st.label));
        var badgeEl = el('span', 'tier-badge tier-' + rec.tier, rec.badge);
        badgeEl.setAttribute('data-cvd-cue', rec.tier);
        head.appendChild(badgeEl);
        var cueSpan = el('span', 'cvd-tier-cue', tierCue.label);
        cueSpan.setAttribute('data-cvd-cue', rec.tier);
        head.appendChild(cueSpan);
        card.appendChild(head);

        var pctVal = st.firstTryPct !== null ? st.firstTryPct : 0;
        var meterBlock = el('div', 'meter-block');
        var meterRow = el('div', 'meter-row');
        meterRow.appendChild(el('span', 'meter-pct', st.firstTryPct !== null ? (pctVal + '%') : 'No data'));
        meterRow.appendChild(el(
          'span',
          'meter-caption',
          st.items > 0
            ? ('First-try accuracy (' + st.firstTry + '/' + st.items + ' items)')
            : 'Drop a results file to track this strand'
        ));
        meterBlock.appendChild(meterRow);

        var track = el('div', 'meter-track');
        track.setAttribute('role', 'progressbar');
        track.setAttribute('aria-valuemin', '0');
        track.setAttribute('aria-valuemax', '100');
        track.setAttribute('aria-valuenow', String(pctVal));
        track.setAttribute('aria-label', st.label + ' first-try accuracy: ' + (st.firstTryPct !== null ? (pctVal + ' percent') : 'not started'));

        var fill = el('div', 'meter-fill' + (rec.tier === 'reteach' ? ' meter-fill-reteach' : (rec.tier === 'none' ? ' meter-fill-none' : '')));
        fill.setAttribute('data-cvd-cue', rec.tier);
        fill.style.width = (st.firstTryPct !== null ? pctVal : 0) + '%';
        if (state.cvdPalette && tierCue.color) fill.style.backgroundColor = tierCue.color;
        track.appendChild(fill);
        meterBlock.appendChild(track);
        card.appendChild(meterBlock);

        if (Array.isArray(st.trend) && st.trend.length >= 2) {
          var pts = st.trend;
          var W = 220;
          var H = 46;
          var padX = 10;
          var padY = 7;
          var plotW = W - (padX * 2);
          var plotH = H - (padY * 2);
          var coords = pts.map(function (pt, idx) {
            var x = padX + (pts.length === 1 ? plotW / 2 : (idx / (pts.length - 1)) * plotW);
            var y = padY + plotH - ((Math.max(0, Math.min(100, pt.pct)) / 100) * plotH);
            return { x: x, y: y, pct: pt.pct };
          });
          var deltaTxt = st.trendDelta > 0
            ? ('+' + st.trendDelta + ' pts across ' + pts.length + ' sessions')
            : (st.trendDelta < 0 ? (st.trendDelta + ' pts across ' + pts.length + ' sessions') : ('Steady across ' + pts.length + ' sessions'));
          var sparkCue = st.trendDelta > 0 ? 'growth-up' : (st.trendDelta < 0 ? 'growth-down' : 'growth-steady');
          var sparkSym = st.trendDelta > 0 ? '\u25b2' : (st.trendDelta < 0 ? '\u25bc' : '\u25cf');
          var sparkDash = st.trendDelta > 0 ? 'none' : (st.trendDelta < 0 ? '2 3' : '6 3');
          var sparkColor = st.trendDelta > 0 ? '#009E73' : (st.trendDelta < 0 ? '#D55E00' : '#0072B2');
          var sparkWrap = el('div', 'spark-wrap');
          sparkWrap.setAttribute('data-strand-sparkline', st.strand);
          sparkWrap.setAttribute('data-cvd-cue', sparkCue);
          var spSvg = svgEl('svg', {
            'class': 'spark-svg',
            viewBox: '0 0 ' + W + ' ' + H,
            width: String(W),
            height: String(H),
            role: 'img',
            'data-cvd-cue': sparkCue,
            'aria-label': st.label + ' accuracy trend: ' + pts[0].pct + '% to ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')',
          });
          spSvg.appendChild(svgEl('line', { 'class': 'spark-axis', x1: String(padX), y1: String(H - padY), x2: String(W - padX), y2: String(H - padY) }));
          var lineAttrs = {
            'class': 'spark-line',
            fill: 'none',
            'stroke-dasharray': sparkDash,
            points: coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' '),
          };
          if (state.cvdPalette) lineAttrs.stroke = sparkColor;
          spSvg.appendChild(svgEl('polyline', lineAttrs));
          coords.forEach(function (c) {
            var dotAttrs = { 'class': 'spark-dot', cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: '3.5' };
            if (state.cvdPalette) dotAttrs.fill = sparkColor;
            spSvg.appendChild(svgEl('circle', dotAttrs));
          });
          sparkWrap.appendChild(spSvg);
          sparkWrap.appendChild(el('span', 'spark-caption', sparkSym + ' ' + pts[0].pct + '% \u2192 ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')'));
          card.appendChild(sparkWrap);
        }

        var metrics = el('div', 'strand-metrics');
        var addMetric = function (label, val) {
          var span = el('span', '');
          span.appendChild(doc.createTextNode(label + ': '));
          span.appendChild(el('strong', '', val));
          metrics.appendChild(span);
        };
        addMetric('Sessions', String(st.sessions));
        addMetric('Hints (' + st.scaffoldLabel + ')', st.items > 0 ? (st.scaffoldRatePct + '% of items') : '0%');
        if (st.strand === 'maze_fluency' && st.latestMazeScore !== null) {
          addMetric('Latest 3-min Maze score', st.latestMazeScore + ' right' + (st.latestMazeNet !== null ? (' (net ' + st.latestMazeNet + ')') : ''));
        }
        card.appendChild(metrics);

        if (st.strand === 'word_study_morphology' && Array.isArray(st.subSkills) && st.subSkills.length) {
          var subWrap = el('div', 'portfolio-chips');
          subWrap.setAttribute('data-subskills', 'word_study_morphology');
          subWrap.setAttribute('aria-label', 'Word Study skill breakdown');
          st.subSkills.forEach(function (sub) {
            var txt = sub.items > 0
              ? (sub.label + ': ' + sub.firstTryPct + '% (' + sub.firstTry + '/' + sub.items + ')')
              : (sub.label + ': ' + countWord(sub.writtenCount, 'entry', 'entries'));
            var chip = el('span', 'portfolio-chip', txt);
            chip.setAttribute('data-subskill-chip', sub.key);
            subWrap.appendChild(chip);
          });
          card.appendChild(subWrap);
        }

        var nextBox = el('div', 'next-step' + (rec.tier === 'reteach' ? ' next-step-reteach' : ''));
        nextBox.appendChild(el('span', 'next-step-label', 'What to do next'));
        nextBox.appendChild(el('p', 'next-step-title', rec.headline));
        nextBox.appendChild(el('p', 'next-step-detail', rec.detail));

        var draftSpec = buildNextPracticeDraft(st.strand, summary);
        if (draftSpec && st.missedItems && st.missedItems.length) {
          nextBox.appendChild(el(
            'p',
            'next-step-focus',
            'Practice focus from recent sessions: ' + st.missedItems.slice(0, 6).join(', ')
          ));
        }

        if (draftSpec || (rec.links && rec.links.length)) {
          var linkRow = el('div', 'next-step-links no-print');
          if (draftSpec) {
            var nextBtn = el('button', 'btn btn-small next-practice-btn', 'Build My Recommended Practice');
            nextBtn.type = 'button';
            nextBtn.setAttribute('data-next-practice', st.strand);
            nextBtn.setAttribute('aria-label', 'Build My Recommended Practice for ' + st.label);
            nextBtn.addEventListener('click', function () {
              launchNextPractice(st.strand, summary);
            });
            linkRow.appendChild(nextBtn);
          }
          (rec.links || []).forEach(function (item) {
            var a = el('a', 'btn btn-small', item.label);
            a.setAttribute('href', item.href);
            linkRow.appendChild(a);
          });
          nextBox.appendChild(linkRow);
        }
        card.appendChild(nextBox);
        grid.appendChild(card);
      });
    }

    function removeSessionById(sessionId) {
      var before = state.sessions.length;
      state.sessions = state.sessions.filter(function (s) { return s.sessionId !== sessionId; });
      delete state.byId[sessionId];
      if (state.sessions.length !== before) {
        state.readerEpoch++;
        state.busy = false;
        if (!state.sessions.length) {
        state.hideDeviceActivity = true;
        state.mathSnapshot = null;
        state.mathSessionIds = Object.create(null);
      }
      if (!state.sessions.length && state.remember) {
          state.remember = false;
          rememberBox.checked = false;
          var removed = eraseStorageOnly();
          var privacy = $('privacy-said');
          if (privacy) privacy.textContent = removed ? 'Last result removed. Remember is off.' :
            'This browser could not confirm removal of saved results. Keep this device private.';
        } else persistIfOptedIn();
        render();
        say('Removed session from your progress view.');
      }
    }

    var activeBand = 'hs';
    var pickedBand = false;

    function pathwayHref(autoPlacement) {
      if (activeBand === 'elem') return 'packets-packs.html#path=path_25_reading';
      var base = activeBand === 'ms' ? 'packets-packs.html#path=path_68_reading' : 'packets-packs.html#path=path_912_reading';
      return autoPlacement ? (base + '&auto=placement') : base;
    }

    function syncBandButtons() {
      Array.prototype.forEach.call(doc.querySelectorAll('[data-band-pick]'), function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-band-pick') === activeBand ? 'true' : 'false');
      });
      var startLink = $('btn-start-placement');
      if (startLink) startLink.setAttribute('href', pathwayHref(true));
    }

    function renderLaunchpad(summary) {
      var grid = $('launchpad-grid');
      if (!grid || !summary || !summary.byStrand) return;
      grid.textContent = '';
      var coreStrands = ['word_study_morphology', 'grammar_syntax', 'comprehension_strategy'];
      var bundleHref = pathwayHref(false);
      coreStrands.forEach(function (stKey) {
        var st = summary.byStrand[stKey];
        if (!st) return;
        var plan = weeklyPlan(st, activeBand);
        var nextWeek = plan.next;
        var track = trackForStrand(stKey, summary, activeBand);
        var trackLabel = track === 'advanced' ? 'Stretch' : track.charAt(0).toUpperCase() + track.slice(1);
        var semLabel = nextWeek <= 6 ? 'Semester 1' : 'Semester 2';
        var tile = el('article', 'launchpad-tile');
        tile.setAttribute('data-launchpad-tile', stKey);
        tile.setAttribute('data-cvd-cue', st.recommendation.tier);

        var top = el('div', 'launchpad-tile-top');
        top.appendChild(el('span', 'launchpad-week', nextWeek ? trackLabel + ' · Week ' + nextWeek + ' · ' + semLabel : 'Results for all 12 weeks'));
        var tileBadge = el('span', 'tier-badge tier-' + st.recommendation.tier, st.recommendation.badge);
        tileBadge.setAttribute('data-cvd-cue', st.recommendation.tier);
        top.appendChild(tileBadge);
        tile.appendChild(top);

        tile.appendChild(el('h4', '', st.label));
        var subLine = st.firstTryPct !== null
          ? (st.firstTryPct + '% first-try across ' + countWord(st.sessions, 'session'))
          : 'Ready for your first 10-minute session';
        tile.appendChild(el('p', 'launchpad-tile-sub', subLine));

        var acts = el('div', 'launchpad-tile-actions');
        var goBtn = el('button', 'btn btn-small btn-primary', 'Start Practice');
        goBtn.type = 'button';
        goBtn.setAttribute('data-launchpad-go', stKey);
        goBtn.setAttribute('aria-label', 'Start recommended ' + st.label + ' practice');
        goBtn.addEventListener('click', function () {
          launchNextPractice(stKey, summary);
        });
        acts.appendChild(goBtn);

        var wkLink = el('a', 'btn btn-small', nextWeek ? 'Week ' + nextWeek + ' Bundle' : 'Review weekly bundles');
        wkLink.setAttribute('href', bundleHref + (nextWeek ? '&auto=week&week=' + nextWeek + '&track=' + track : ''));
        acts.appendChild(wkLink);

        tile.appendChild(acts);
        grid.appendChild(tile);
      });

      // The same twelve weeks are available in each of the three tracks.
      var sec = $('launchpad-section');
      if (sec) {
        var oldMap = $('level-map-box');
        if (oldMap && oldMap.parentNode) oldMap.parentNode.removeChild(oldMap);
        var mapBox = el('div', 'level-map-box');
        mapBox.id = 'level-map-box';
        mapBox.setAttribute('data-level-map', '1');
        mapBox.appendChild(el('p', 'level-map-title', '12-week reading map'));
        if (coreStrands.some(function (key) {
          return summary.byStrand[key].weeklyEvidence.some(function (entry) { return !entry.band; });
        })) {
          mapBox.appendChild(el('p', 'hint', 'Older files without a school level appear on both maps.'));
        }
        mapBox.appendChild(el('p', 'hint', 'A check means you have results for that week and skill. The arrow marks the first week without results. Extra practice still counts in your scores.'));
        coreStrands.forEach(function (stKey) {
          var st = summary.byStrand[stKey];
          if (!st) return;
          var weekly = weeklyPlan(st, activeBand);
          var suggestedTrack = trackForStrand(stKey, summary, activeBand);
          var row = el('div', 'level-map-row');
          row.setAttribute('data-level-map-strand', stKey);
          row.appendChild(el('span', 'level-map-name', st.shortLabel));
          var nodes = el('div', 'level-map-nodes');
          nodes.setAttribute('role', 'group');
          nodes.setAttribute('aria-label', st.label + ' · results for ' + weekly.recorded + ' of 12 weeks');
          for (var wk = 1; wk <= 12; wk++) {
            var recorded = weekly.weeks[wk];
            var stateCls = recorded ? 'is-done' : (wk === weekly.next ? 'is-now' : 'is-todo');
            var sym = recorded ? '\u2713' : (wk === weekly.next ? '\u2192' : '');
            var track = recorded && recorded.track || suggestedTrack;
            var zoneName = track === 'advanced' ? 'Stretch' : track.charAt(0).toUpperCase() + track.slice(1);
            var statusWord = recorded ? 'Results recorded' : (wk === weekly.next ? 'Up next' : 'No results yet');
            var node = el('a', 'level-map-node ' + stateCls, (sym ? (sym + ' ') : '') + 'W' + wk);
            if (wk === weekly.next) node.setAttribute('aria-current', 'step');
            node.setAttribute('data-level-week', String(wk));
            node.setAttribute('data-cvd-cue', recorded ? 'done' : (wk === weekly.next ? 'next' : 'todo'));
            node.setAttribute('href', bundleHref + '&auto=week&week=' + wk + '&track=' + track);
            node.setAttribute('aria-label', st.shortLabel + ' Week ' + wk + ' (' + zoneName + ', ' + statusWord + ') \u2014 open Week ' + wk + ' pathway');
            node.setAttribute('title', st.shortLabel + ' Week ' + wk + ' (' + zoneName + '): ' + statusWord + ' \u2014 click to open');
            nodes.appendChild(node);
          }
          row.appendChild(nodes);
          mapBox.appendChild(row);
        });
        sec.appendChild(mapBox);

        // Today's 15-Minute Focus Plan (picks single highest-leverage strand calmly; zero grade numbers)
        var oldFocus = $('today-focus-box');
        if (oldFocus && oldFocus.parentNode) oldFocus.parentNode.removeChild(oldFocus);
        var pickKey = coreStrands[0];
        var pickReason = '';
        var reteachKey = coreStrands.filter(function (k) {
          var s = summary.byStrand[k];
          return s && s.recommendation && s.recommendation.tier === 'reteach';
        })[0];
        var lowKey = coreStrands.filter(function (k) {
          var s = summary.byStrand[k];
          return s && s.firstTryPct !== null && s.firstTryPct < 85;
        }).sort(function (a, b) {
          return (summary.byStrand[a].firstTryPct || 0) - (summary.byStrand[b].firstTryPct || 0);
        })[0];
        var unstartedKey = coreStrands.filter(function (k) {
          var s = summary.byStrand[k];
          return s && !(s.sessions > 0);
        })[0];
        if (reteachKey) {
          pickKey = reteachKey;
          pickReason = 'gives you the clearest next win right now (' + summary.byStrand[pickKey].firstTryPct + '% first-try)';
        } else if (lowKey) {
          pickKey = lowKey;
          pickReason = 'is close to steady control (' + summary.byStrand[pickKey].firstTryPct + '% first-try)';
        } else if (unstartedKey) {
          pickKey = unstartedKey;
          pickReason = 'is ready for your first 10-minute check-in to balance all three strands';
        } else {
          pickKey = coreStrands.slice().sort(function (a, b) {
            return (summary.byStrand[a].sessions || 0) - (summary.byStrand[b].sessions || 0);
          })[0];
          pickReason = 'is ready for a new challenge';
        }
        var pickSt = summary.byStrand[pickKey];
        if (pickSt) {
          var pickWeek = weeklyPlan(pickSt, activeBand).next;
          var unmasteredWords = (Array.isArray(summary.wordsToOwn) ? summary.wordsToOwn : []).filter(function (w) { return !w.masteredLater; });
          var extraStep = unmasteredWords.length
            ? ('Then spend 5 minutes reviewing ' + countWord(unmasteredWords.length, 'word') + ' in My Words to Own.')
            : 'Then spend 5 minutes reading one short passage aloud at a steady pace.';
          var focusBox = el('div', 'today-focus-box');
          focusBox.id = 'today-focus-box';
          focusBox.setAttribute('data-today-focus', '1');
          var focusText = el('div', 'today-focus-copy');
          focusText.appendChild(el('span', 'today-focus-kicker', 'Today\u2019s 15-Minute Focus Plan'));
          focusText.appendChild(el('p', 'today-focus-desc', pickSt.label + ' ' + pickReason + (pickWeek ? '. Try 10 minutes of Week ' + pickWeek + '. ' : '. Ask for a new example to try. ') + extraStep));
          var growthWins = collectGrowthWins(summary);
          if (growthWins.length) {
            var winsBox = el('div', 'growth-wins-strip');
            winsBox.setAttribute('data-growth-wins', '1');
            winsBox.appendChild(el('strong', 'growth-wins-label', 'Recent Reading Wins: '));
            winsBox.appendChild(doc.createTextNode(growthWins.join(' \u00b7 ')));
            focusText.appendChild(winsBox);
          }
          focusBox.appendChild(focusText);
          var focusActions = el('div', 'launchpad-tile-actions');
          var focusGo = el('button', 'btn btn-primary btn-small', 'Start Today\u2019s #1 Focus');
          focusGo.type = 'button';
          focusGo.setAttribute('data-today-focus-go', pickKey);
          focusGo.addEventListener('click', function () {
            launchNextPractice(pickKey, summary);
          });
          focusActions.appendChild(focusGo);

          var planBtn = el('button', 'btn btn-small', 'Download 1-Page Study Plan (.html)');
          planBtn.type = 'button';
          planBtn.setAttribute('data-download-study-plan', '1');
          planBtn.addEventListener('click', function () {
            downloadStudyPlan(summary, pickSt.label + (pickWeek ? ' (Week ' + pickWeek + ') ' : ' ') + pickReason + '. ' + extraStep);
          });
          focusActions.appendChild(planBtn);

          var packZipBtn = el('button', 'btn btn-small', 'Download My Next 3-Strand Pack (.zip)');
          packZipBtn.type = 'button';
          packZipBtn.setAttribute('data-download-personal-zip', '1');
          packZipBtn.addEventListener('click', function () {
            downloadPersonalizedPackZip(summary, pickSt.label + (pickWeek ? ' (Week ' + pickWeek + ') ' : ' ') + pickReason + '. ' + extraStep, packZipBtn);
          });
          focusActions.appendChild(packZipBtn);
          focusBox.appendChild(focusActions);
          sec.appendChild(focusBox);
        }
      }
    }

    function renderPortfolio(summary) {
      var sec = $('portfolio-section');
      var toolsHost = $('portfolio-tools');
      var wordsHost = $('portfolio-words');
      var writingHost = $('portfolio-writing');
      if (!sec || !toolsHost || !writingHost) return;
      toolsHost.textContent = '';
      writingHost.textContent = '';
      if (wordsHost) {
        wordsHost.textContent = '';
        wordsHost.hidden = true;
      }
      var tools = (summary && Array.isArray(summary.helpfulTools)) ? summary.helpfulTools : [];
      var words = (summary && Array.isArray(summary.wordsToOwn)) ? summary.wordsToOwn : [];
      var writings = (summary && Array.isArray(summary.writtenPortfolio)) ? summary.writtenPortfolio : [];
      if (!tools.length && !words.length && !writings.length) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      if (tools.length) {
        toolsHost.appendChild(el('span', 'portfolio-tools-label', 'Reading tools used: '));
        tools.forEach(function (t) {
          toolsHost.appendChild(el('span', 'portfolio-chip', t.label + ' (' + t.count + ')'));
        });
      }
      if (wordsHost && words.length) {
        wordsHost.hidden = false;
        var masteredCnt = words.filter(function (w) { return w.masteredLater; }).length;
        var wHead = el('div', 'portfolio-words-head');
        wHead.appendChild(el('strong', '', 'My Words to Own (' + words.length + (masteredCnt ? (' \u00b7 ' + masteredCnt + ' correct later') : '') + ')'));
        var practiceWords = words.filter(function (w) { return !w.masteredLater; }).map(function (w) { return w.word; });
        if (!practiceWords.length) practiceWords = words.map(function (w) { return w.word; });
        var wActs = el('div', 'launchpad-tile-actions');
        var wBtn = el('button', 'btn btn-small', 'Practice My Toughest Words');
        wBtn.type = 'button';
        wBtn.setAttribute('data-practice-my-words', '1');
        wBtn.addEventListener('click', function () {
          var handoff = win.AlloPacketHandoff || (typeof root !== 'undefined' && root.AlloPacketHandoff) || null;
          var targetWords = practiceWords.slice(0, 12);
          var fallbackHref = 'packets-morphology.html#words=' + encodeURIComponent(targetWords.join(','));
          if (handoff && typeof handoff.redirectDraft === 'function') {
            Promise.resolve(handoff.redirectDraft({
              kind: 'morphology',
              title: 'My Words to Own Practice',
              zone: 'bridge',
              words: targetWords,
            }, 'packets-morphology.html')).catch(function () {
              try { if (win && win.location) win.location.href = fallbackHref; } catch (_) {}
            });
          } else {
            try { if (win && win.location) win.location.href = fallbackHref; } catch (_) {}
          }
        });
        wActs.appendChild(wBtn);

        var copyWBtn = el('button', 'btn btn-small', 'Copy Word List');
        copyWBtn.type = 'button';
        copyWBtn.setAttribute('data-copy-my-words', '1');
        copyWBtn.addEventListener('click', function () {
          var listTxt = 'My Words to Own:\n' + words.map(function (w) {
            return '- ' + w.word + (w.masteredLater ? ' (correct later)' : (' (review \u00b7 ' + w.misses + 'x)'));
          }).join('\n');
          var done = function () {
            copyWBtn.textContent = 'Copied list';
            say('Copied My Words to Own list.');
            win.setTimeout(function () { copyWBtn.textContent = 'Copy Word List'; }, 2000);
          };
          try {
            if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
              win.navigator.clipboard.writeText(listTxt).then(done, function () { say(listTxt); });
            } else {
              say(listTxt);
            }
          } catch (_) {
            say(listTxt);
          }
        });
        wActs.appendChild(copyWBtn);

        var cardsBtn = el('button', 'btn btn-small', 'Print Flashcards (.html)');
        cardsBtn.type = 'button';
        cardsBtn.setAttribute('data-print-my-words-cards', '1');
        cardsBtn.addEventListener('click', function () {
          downloadMyWordsFlashcards(summary);
        });
        wActs.appendChild(cardsBtn);
        wHead.appendChild(wActs);
        wordsHost.appendChild(wHead);
        var wList = el('div', 'portfolio-words-list');
        words.forEach(function (w) {
          var chip = el('span', 'word-own-chip' + (w.masteredLater ? ' is-mastered' : ''), w.word + (w.masteredLater ? ' (correct later)' : (' (' + w.misses + 'x)')));
          chip.setAttribute('data-word-own', w.word);
          wList.appendChild(chip);
        });
        wordsHost.appendChild(wList);
      }
      if (writings.length) {
        writings.forEach(function (w) {
          var card = el('article', 'portfolio-entry');
          card.setAttribute('data-portfolio-entry', '1');
          var head = el('div', 'portfolio-entry-head');
          head.appendChild(el('strong', '', w.title));
          head.appendChild(el('span', 'portfolio-entry-date', w.dateLabel));
          card.appendChild(head);
          card.appendChild(el('p', 'portfolio-entry-text', '"' + w.text + '"'));
          writingHost.appendChild(card);
        });
      }
    }

    function renderHistory(history) {
      var host = $('history-host');
      if (!host) return;
      host.textContent = '';

      var table = el('table', 'data data-cards');
      table.setAttribute('aria-label', 'Practice session history');
      var thead = el('thead');
      var headRow = el('tr');
      ['Date', 'Packet', 'Strand', 'First-try %', 'Minutes', 'Action'].forEach(function (label, idx) {
        var th = el('th', idx === 5 ? 'no-print' : '', label);
        th.setAttribute('scope', 'col');
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      var tbody = el('tbody');
      history.forEach(function (row) {
        var tr = el('tr');
        tr.setAttribute('data-session-row', row.sessionId);

        var tdDate = el('td', '', row.dateLabel);
        tdDate.setAttribute('data-label', 'Date');

        var thTitle = el('th', '', row.title);
        thTitle.setAttribute('scope', 'row');
        if (row.reviewNote) thTitle.appendChild(el('p', 'hint',
          (row.reviewNote.version ? row.reviewNote.version + ' · ' : '') + row.reviewNote.note));

        var tdStrand = el('td', '', row.strandLabel);
        tdStrand.setAttribute('data-label', 'Strand');

        var tdPct = el('td', 'num', row.strandKey === 'typing' ? '\u2014' : row.firstTryPct !== null ? (row.firstTryPct + '%') : row.reviewNote ? 'Review' : 'Completed');
        tdPct.setAttribute('data-label', 'First-try %');

        var tdMin = el('td', 'num', row.minutesLabel);
        tdMin.setAttribute('data-label', 'Minutes');

        var tdAct = el('td', 'no-print');
        var rmBtn = el('button', 'btn btn-small row-remove', 'Remove');
        rmBtn.type = 'button';
        rmBtn.setAttribute('aria-label', 'Remove ' + row.title + ' from ' + row.dateLabel);
        rmBtn.addEventListener('click', function () {
          removeSessionById(row.sessionId);
        });
        tdAct.appendChild(rmBtn);

        tr.appendChild(tdDate);
        tr.appendChild(thTitle);
        tr.appendChild(tdStrand);
        tr.appendChild(tdPct);
        tr.appendChild(tdMin);
        tr.appendChild(tdAct);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      host.appendChild(table);
    }

    function resolveLaunchpadLang() {
      try {
        if (win && win.AlloPacketUdl && typeof win.AlloPacketUdl.getLang === 'function') {
          return win.AlloPacketUdl.getLang();
        }
        var raw = win && win.localStorage && win.localStorage.getItem('alloflow-packets-udl/1');
        if (raw) {
          var parsed = safeJsonParse(raw);
          if (parsed && parsed.lang) return String(parsed.lang);
        }
      } catch (_) {}
      return 'en';
    }

    function renderDeviceLaunchpad() {
      var host = $('device-pathways-launchpad');
      if (!host) return;
      host.textContent = '';
      var storage = null;
      try { storage = win && win.localStorage; } catch (_) {}
      var devSnap = readDevicePathwaySnapshots(storage, { weeklyGoalMin: state.weeklyGoalMin });
      var L = getLaunchpadStrings(resolveLaunchpadLang());
      if (L.rtl) host.setAttribute('dir', 'rtl');
      else host.removeAttribute('dir');
      host.setAttribute('data-launchpad-lang', L.code);
      host.setAttribute('aria-label', L.title);

      var head = el('div', 'device-launchpad-head');
      var headText = el('div', '');
      var title = el('h2', 'device-launchpad-title', L.title);
      title.id = 'device-launchpad-title';
      headText.appendChild(title);
      headText.appendChild(el('p', 'hint', devSnap.hasAnySaved ? L.subSaved : L.subEmpty));
      head.appendChild(headText);
      host.appendChild(head);

      if (devSnap.hasAnySaved) {
        var barWrap = el('div', 'device-weekly-bar');
        barWrap.setAttribute('data-device-weekly-goal', '1');
        var barHead = el('div', 'device-weekly-bar-head');
        barHead.appendChild(el('strong', '', L.weekPrefix + ': ' + devSnap.combinedWeeklyMinutes + ' / ' + devSnap.goalMin + ' min'));
        barHead.appendChild(el('span', 'hint', devSnap.goalMet
          ? L.goalMet
          : (Math.max(0, devSnap.goalMin - devSnap.combinedWeeklyMinutes) + ' ' + L.minLeftSuffix)));
        barWrap.appendChild(barHead);
        var prog = el('progress', 'device-weekly-progress');
        prog.max = devSnap.goalMin;
        prog.value = Math.min(devSnap.goalMin, devSnap.combinedWeeklyMinutes);
        prog.setAttribute('aria-label', L.weekPrefix + ': ' + devSnap.combinedWeeklyMinutes + ' / ' + devSnap.goalMin + ' min');
        barWrap.appendChild(prog);
        host.appendChild(barWrap);
      }

      var grid = el('div', 'device-launchpad-grid');

      function addCard(kind, titleText, metaText, badgeText, primaryLabel, primaryHref, secondaryLabel, secondaryHref) {
        var card = el('article', 'device-pathway-card');
        card.setAttribute('data-device-pathway', kind);
        var cHead = el('div', 'device-pathway-card-head');
        cHead.appendChild(el('h3', '', titleText));
        if (badgeText) cHead.appendChild(el('span', 'device-pathway-badge', badgeText));
        card.appendChild(cHead);
        card.appendChild(el('p', 'hint', metaText));
        var acts = el('div', 'device-pathway-actions');
        var pLink = el('a', 'btn btn-primary btn-small', primaryLabel);
        pLink.href = primaryHref;
        acts.appendChild(pLink);
        if (secondaryLabel && secondaryHref) {
          var sLink = el('a', 'btn btn-small', secondaryLabel);
          sLink.href = secondaryHref;
          acts.appendChild(sLink);
        }
        card.appendChild(acts);
        grid.appendChild(card);
      }

      if (devSnap.reading) {
        var r = devSnap.reading;
        var rMeta = L.stepWord + ' ' + r.currentStep + ' / 16 \u00b7 ' + countWord(r.masteredCount, 'badge')
          + (r.weeklyMinutes ? (' \u00b7 ' + r.weeklyMinutes + ' min') : '')
          + (r.dueReviewCount ? (' \u00b7 ' + countWord(r.dueReviewCount, 'review') + ' due') : '');
        var rHref = 'packets-pathway.html#step=' + r.currentStep + '&zen=1';
        addCard('reading', L.readTitle, rMeta, L.stepWord + ' ' + r.currentStep,
          L.contStep + ' ' + r.currentStep, rHref, L.readBook, rHref + '&book=1');
      } else {
        addCard('reading', L.readTitle, L.readDesc,
          L.ready, L.startRead, 'packets-pathway.html#zen=1');
      }

      if (devSnap.math) {
        var m = devSnap.math;
        var mMeta = L.stepWord + ' ' + m.currentStep + ' / 20 \u00b7 ' + countWord(m.masteredCount, 'badge')
          + (m.weeklyMinutes ? (' \u00b7 ' + m.weeklyMinutes + ' min') : '')
          + (m.dueReviewCount ? (' \u00b7 ' + countWord(m.dueReviewCount, 'spiral review') + ' due') : '');
        addCard('math', L.mathTitle, mMeta, L.stepWord + ' ' + m.currentStep,
          L.contStep + ' ' + m.currentStep, 'packets-math-pathway.html#step=' + m.currentStep + '&zen=1');
      } else {
        addCard('math', L.mathTitle, L.mathDesc,
          L.ready, L.startMath, 'packets-math-pathway.html#zen=1');
      }

      if (devSnap.story) {
        var s = devSnap.story;
        var sMeta = L.dayWord + ' ' + s.day + ' \u00b7 ' + countWord(s.keepsakesCount, 'keepsake')
          + (s.storiesCount ? (' \u00b7 ' + countWord(s.storiesCount, 'storybook')) : '')
          + (s.weeklyMinutes ? (' \u00b7 ' + s.weeklyMinutes + ' min') : '');
        addCard('story', L.storyTitle, sMeta, L.dayWord + ' ' + s.day,
          L.contStory, 'packets-story-trail.html');
      } else {
        addCard('story', L.storyTitle, L.storyDesc,
          L.ready, L.openStory, 'packets-story-trail.html');
      }

      if (devSnap.openPackets && devSnap.openPackets.count > 0) {
        var op = devSnap.openPackets;
        var opMeta = countWord(op.count, 'saved packet result')
          + (op.latestTitle ? (' \u00b7 Latest: ' + op.latestTitle) : '')
          + (op.latestDate ? (' (' + op.latestDate + ')') : '');
        addCard('open-packets', 'Open a practice file', opMeta, countWord(op.count, 'result'),
          'Open saved files', 'packets-open.html');
      }

      host.appendChild(grid);

      if ((devSnap.kioskReading && devSnap.kioskReading.length) || (devSnap.kioskMath && devSnap.kioskMath.length)) {
        var kWrap = el('div', 'device-kiosk-slots');
        kWrap.setAttribute('data-device-kiosk-slots', '1');
        kWrap.appendChild(el('p', 'hint', 'Saved kiosk learner slots on this device:'));
        var kRow = el('div', 'device-pathway-actions');
        (devSnap.kioskReading || []).slice(0, 12).forEach(function (kr) {
          var a = el('a', 'btn btn-small', (kr.learnerCode || 'Reader') + ' · Reading ' + L.stepWord + ' ' + kr.currentStep);
          a.href = 'packets-pathway.html#step=' + kr.currentStep + '&zen=1' + (kr.learnerCode ? '&student=' + encodeURIComponent(kr.learnerCode) : '');
          kRow.appendChild(a);
        });
        (devSnap.kioskMath || []).slice(0, 12).forEach(function (km) {
          var a = el('a', 'btn btn-small', (km.learnerCode || 'Learner') + ' · Math ' + L.stepWord + ' ' + km.currentStep);
          a.href = 'packets-math-pathway.html#step=' + km.currentStep + '&zen=1' + (km.learnerCode ? '&student=' + encodeURIComponent(km.learnerCode) : '');
          kRow.appendChild(a);
        });
        kWrap.appendChild(kRow);
        host.appendChild(kWrap);
      }

      host.hidden = false;
    }

    function renderMathPathwaySnapshot() {
      var host = $('math-pathway-snapshot');
      if (!host) return;
      host.textContent = '';
      var snap = state.mathSnapshot;
      if (!snap) {
        host.hidden = true;
        return;
      }
      var head = el('div', 'placement-head');
      var titleEl = el('h2', 'math-pathway-snapshot-title', 'Math Pathway Snapshot' + (snap.currentStep ? ' · Step ' + snap.currentStep + ' of 20' : ''));
      head.appendChild(titleEl);
      var metaTag = snap.learnerCode ? snap.learnerCode : (snap.source === 'backpack' ? 'Math Backpack' : 'Guided Math Results');
      if (snap.dateLabel) metaTag += ' · ' + snap.dateLabel;
      head.appendChild(el('span', 'placement-date', metaTag));
      host.appendChild(head);

      host.appendChild(el('p', 'hint', 'Math practice stays separate from reading time and reading strand scores.'));

      var stats = el('div', 'math-pathway-snapshot-stats');
      if (snap.masteredCount > 0) {
        stats.appendChild(el('span', 'math-pathway-snapshot-chip', countWord(snap.masteredCount, 'mastered badge')));
      }
      if (snap.firstTryPct !== null && snap.attempted > 0) {
        stats.appendChild(el('span', 'math-pathway-snapshot-chip', snap.firstTry + ' of ' + snap.attempted + ' correct without help on the first try (' + snap.firstTryPct + '%)'));
      }
      if (snap.weeklyMinutes > 0) {
        stats.appendChild(el('span', 'math-pathway-snapshot-chip', snap.weeklyMinutes + ' min this week'));
      } else if (snap.activeMinutes > 0) {
        stats.appendChild(el('span', 'math-pathway-snapshot-chip', snap.activeMinutes + ' min logged'));
      }
      if (snap.dueReviewCount > 0) {
        stats.appendChild(el('span', 'math-pathway-snapshot-chip', countWord(snap.dueReviewCount, 'spiral review') + ' due'));
      }
      if (snap.needsTeacherCount > 0) {
        stats.appendChild(el('span', 'math-pathway-snapshot-chip', countWord(snap.needsTeacherCount, 'teacher check-in') + ' queued'));
      }
      host.appendChild(stats);

      var actions = el('div', 'math-pathway-snapshot-actions no-print');
      var contHref = 'packets-math-pathway.html#step=' + snap.currentStep + '&zen=1'
        + (snap.learnerCode ? '&student=' + encodeURIComponent(snap.learnerCode) : '');
      var contLink = el('a', 'btn btn-primary btn-small', 'Continue Step ' + snap.currentStep + ' in Guided Math');
      contLink.setAttribute('href', contHref);
      actions.appendChild(contLink);

      var resultsLink = el('a', 'btn btn-small', 'Open Add up results');
      resultsLink.setAttribute('href', 'packets-results.html');
      actions.appendChild(resultsLink);

      var clearBtn = el('button', 'btn btn-small', 'Clear math snapshot');
      clearBtn.type = 'button';
      clearBtn.setAttribute('data-clear-math-snapshot', '1');
      clearBtn.addEventListener('click', function () {
        state.mathSnapshot = null;
        state.mathSessionIds = Object.create(null);
        if (state.remember && !state.sessions.length) {
          state.remember = false;
          rememberBox.checked = false;
          eraseStorageOnly();
        } else {
          persistIfOptedIn();
        }
        render();
        say('Cleared Math Pathway Snapshot from this tab.');
      });
      actions.appendChild(clearBtn);

      host.appendChild(actions);
      host.hidden = false;
    }

    function render() {
      renderDeviceLaunchpad();
      renderMathPathwaySnapshot();
      var currentCode = state.sessions.length ? cleanText(state.sessions[0].learner, 60) : '';
      var localTyping = readLocalTypingSummary(currentCode);
      var localStem = readLocalStemLabsSummary(currentCode || (localTyping ? localTyping.learner : ''));
      var hasLocalOnly = state.sessions.length === 0 && !!(localTyping || (localStem && localStem.length));
      var hasData = state.sessions.length > 0 || hasLocalOnly;
      var dashboard = $('dashboard');
      var emptyGuide = $('empty-guide');
      if (dashboard) dashboard.hidden = !hasData;
      if (emptyGuide) emptyGuide.hidden = hasData;

      var copyBox = $('copy-box');
      if (copyBox) {
        copyBox.hidden = true;
        copyBox.textContent = '';
      }
      var copySaid = $('copy-said');
      if (copySaid) copySaid.textContent = '';

      if (!hasData) {
        // Clear the rendered work too. Merely hiding the dashboard leaves
        // reader text and download buttons attached to the previous session.
        ['dashboard-sub', 'history-host', 'snapshot-bar', 'story-progress', 'launchpad-grid',
          'weekly-goal-ring-host', 'weekly-goal-meta', 'milestones-list', 'certificate-said',
          'placement-banner', 'pathway-k5-banner', 'typing-pathway-banner', 'stem-labs-banner',
          'strand-grid', 'portfolio-writing',
          'portfolio-words', 'portfolio-tools'].forEach(function (id) {
          var node = $(id);
          if (node) node.textContent = '';
        });
        ['today-focus-box', 'level-map-box'].forEach(function (id) {
          var node = $(id);
          if (node && node.parentNode) node.parentNode.removeChild(node);
        });
        if (fileInput) fileInput.value = '';
        if (certNameInput) certNameInput.value = '';
        state.lastSummary = null;
        pickedBand = false;
        activeBand = 'hs';
        syncBandButtons();
        return;
      }

      var summary = summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      state.lastSummary = summary;
      if (!pickedBand) {
        var bands = Object.create(null);
        summary.strandList.forEach(function (st) {
          st.weeklyEvidence.forEach(function (entry) { if (entry.band) bands[entry.band] = true; });
        });
        activeBand = bands.elem && !bands.ms && !bands.hs ? 'elem' : (bands.ms && !bands.hs ? 'ms' : 'hs');
      }
      syncBandButtons();
      var practiceOnly = !(summary.snapshot.sessionCount || summary.hasMathData) && !!(localTyping || localStem.length);
      ['snapshot-bar', 'launchpad-section', 'goal-milestones-grid', 'reading-strand-section'].forEach(function (id) {
        var section = $(id);
        if (section) section.hidden = practiceOnly;
      });
      var sub = $('dashboard-sub');
      if (sub) {
        if (hasLocalOnly || practiceOnly) {
          var parts = [];
          if (localTyping) parts.push(countWord(localTyping.sessionsCount, 'typing session') + (localTyping.bestWpm == null ? '' : ' (' + localTyping.bestWpm + ' best WPM)'));
          if (localStem && localStem.length) parts.push(countWord(localStem.length, 'active STEM lab'));
          sub.textContent = (hasLocalOnly ? 'On this device · ' : '') + parts.join(' · ') + '. Save your Backpack anytime to continue or turn in.';
        } else {
          var isMathOnlySub = (summary.snapshot.sessionCount || 0) === 0 && summary.hasMathData;
          var loadedCountSub = isMathOnlySub
            ? (summary.snapshot.mathSessionCount || (summary.guidedMathPathway ? summary.guidedMathPathway.sessions : 0))
            : (summary.snapshot.sessionCount + (summary.hasMathData ? (summary.snapshot.mathSessionCount || 0) : 0));
          var activeSubLabel = isMathOnlySub
            ? ' active math time'
            : (summary.hasMathData ? ' active reading & math time' : ' active reading time');
          sub.textContent = countWord(loadedCountSub, 'session')
            + ' loaded · ' + summary.snapshot.totalMinutesLabel + activeSubLabel;
        }
      }
      var activeLearnerName = (summary.snapshot && summary.snapshot.learner) || (localTyping && localTyping.learner) || '';
      renderSnapshot(summary.snapshot);
      if (sub && summary.snapshot.readingNotes) {
        var notices = summary.snapshot.readingNotes;
        notices.slice(-5).forEach(function (entry) {
          sub.appendChild(el('span', 'hint', ' · ' + (entry.id || 'Reading') + ' ' + (entry.version || '') + ' · ' + entry.note));
        });
      }
      renderStoryProgress(summary.storyTrails, activeLearnerName);
      renderPathwayLadder(summary);
      renderLaunchpad(summary);
      renderWeeklyGoal(summary.snapshot.weekly, summary.snapshot.mathWeekly, summary.snapshot.sessionCount);
      renderMilestones(summary.milestones);
      renderUdlReflectionPanel();
      renderPlacement(summary.snapshot.placement);
      renderMathPlacement(summary.snapshot.mathPlacement);
      renderGuidedPathway(summary.guidedPathway, activeLearnerName);
      renderGuidedMathPathway(summary.guidedMathPathway, activeLearnerName);
      renderTypingPathwayBanner(activeLearnerName);
      renderStemLabsBanner(activeLearnerName);
      if (practiceOnly && !localStem.length && $('stem-labs-banner')) $('stem-labs-banner').hidden = true;
      renderStrandCards(summary.strandList, summary);
      var showMath = !!summary.hasMathData || mathExpandedByUser;
      renderMathLaunchpad(summary, showMath);
      renderMathStrandCards(summary.mathStrandList, showMath);
      renderStudentMathGrowth(summary, showMath);
      renderMathSkillsToOwn(summary, showMath);
      if (toggleMathBtn) {
        toggleMathBtn.setAttribute('aria-expanded', showMath ? 'true' : 'false');
        toggleMathBtn.textContent = showMath ? 'Hide Math Strands' : 'Show Math Strands';
      }
      if (downloadMathPlanBtn) {
        downloadMathPlanBtn.hidden = !showMath;
      }
      if (downloadWritingPortBtn) {
        downloadWritingPortBtn.hidden = !(Array.isArray(summary.writtenPortfolio) && summary.writtenPortfolio.length > 0);
      }
      renderPortfolio(summary);
      renderHistory(summary.history);
    }

    async function handleFiles(fileList) {
      var files = Array.prototype.slice.call(fileList || []).slice(0, MAX_FILES);
      if (!files.length || state.busy) return { added: 0, skipped: 0 };
      if (!reader || typeof reader.read !== 'function') {
        showNotice(['Results reader did not load. Reload this page and try again.']);
        return { added: 0, skipped: files.length };
      }

      state.busy = true;
      var epoch = state.readerEpoch;
      var added = 0;
      var duplicates = 0;
      var problems = [];
      try {
        var expanded = [];
        function differentLearner(incoming) {
          var existing = state.sessions.slice();
          if (state.mathSnapshot && state.mathSnapshot.learnerCode) existing.push({ learner: state.mathSnapshot.learnerCode });
          var together = existing.concat(incoming);
          return readerCodes(together).length > 1 || (together.length > 1 && together.some(function (s) {
            return !cleanText(s && s.learner, 60);
          }));
        }
        for (var fi = 0; fi < files.length && epoch === state.readerEpoch; fi++) {
          var rawF = files[fi];
          var rawName = cleanText(rawF && rawF.name, 120) || ('file-' + (fi + 1));
          var isZip = /\.zip$/i.test(rawName) || String((rawF && rawF.type) || '').toLowerCase().indexOf('zip') >= 0;
          if (isZip && reader && typeof reader.unpackZip === 'function') {
            try {
              var zBuf = await readFileBuffer(rawF);
              if (epoch !== state.readerEpoch) break;
              var zRes = await reader.unpackZip(zBuf);
              if (epoch !== state.readerEpoch) break;
              var zEntries = zRes && Array.isArray(zRes.files) ? zRes.files : [];
              if (!zEntries.length) {
                problems.push(rawName + ': This ZIP file did not contain readable CSV or JSON results.');
              } else {
                zEntries.slice(0, MAX_FILES).forEach(function (zf) {
                  if (zf && typeof zf.text === 'string' && expanded.length < MAX_FILES) {
                    expanded.push({ name: cleanText(zf.name, 120) || rawName, rawText: zf.text, lastModified: rawF && rawF.lastModified });
                  }
                });
              }
            } catch (_) {
              problems.push(rawName + ': Could not unpack this ZIP file.');
            }
          } else {
            expanded.push({ file: rawF, name: rawName, lastModified: rawF && rawF.lastModified });
          }
        }
        for (var i = 0; i < expanded.length && epoch === state.readerEpoch; i++) {
          var itemEntry = expanded[i];
          var file = itemEntry.file || null;
          var fileName = itemEntry.name || ('file-' + (i + 1));
          var rawText = '';
          if (typeof itemEntry.rawText === 'string') {
            rawText = itemEntry.rawText;
          } else {
            try {
              rawText = await readFileText(file);
              if (epoch !== state.readerEpoch) break;
            } catch (err) {
              problems.push(fileName + ': ' + (err && err.message === 'too_big' ? 'This file is larger than 2 MB.' : 'Could not read this file.'));
              continue;
            }
          }
          var snap = parseProgressSnapshot(rawText);
          if (snap) {
            if (differentLearner(snap.sessions)) {
              problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
              continue;
            }
            if (!state.sessions.length && snap.weeklyGoalMin) {
              state.weeklyGoalMin = normalizePresetGoal(snap.weeklyGoalMin);
              if (weeklyGoalSelect) weeklyGoalSelect.value = String(state.weeklyGoalMin);
            }
            snap.sessions.forEach(function (sess) {
              var compactS = compactStoredSession(sess);
              if (!compactS) return;
              if (own(state.byId, compactS.sessionId)) { duplicates += 1; return; }
              if (state.sessions.length >= MAX_STORED_SESSIONS) {
                problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
                return;
              }
              state.byId[compactS.sessionId] = true;
              state.sessions.push(compactS);
              added += 1;
            });
            continue;
          }
          var kioskBundle = parseKioskStationBundle(rawText, fileName);
          if (kioskBundle) {
            if (differentLearner(kioskBundle)) {
              problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
              continue;
            }
            kioskBundle.forEach(function (kbSess) {
              if (own(state.byId, kbSess.sessionId)) { duplicates += 1; return; }
              if (state.sessions.length >= MAX_STORED_SESSIONS) {
                problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
                return;
              }
              state.byId[kbSess.sessionId] = true;
              state.sessions.push(kbSess);
              added += 1;
            });
            continue;
          }
          var rpwSess = parseReadingPathwayFile(rawText, fileName);
          if (rpwSess) {
            if (differentLearner([rpwSess])) {
              problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
              continue;
            }
            if (own(state.byId, rpwSess.sessionId)) { duplicates += 1; continue; }
            if (state.sessions.length >= MAX_STORED_SESSIONS) {
              problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
              continue;
            }
            state.byId[rpwSess.sessionId] = true;
            state.sessions.push(rpwSess);
            added += 1;
            continue;
          }
          var mpwSess = parseMathPathwayFile(rawText, fileName);
          if (mpwSess) {
            var mpwBpParsed = safeJsonParse(String(rawText || '').trim());
            var mpwBpNorm = mpwBpParsed ? normalizeDroppedBackpack(mpwBpParsed, fileName) : null;
            if (differentLearner([mpwSess])) {
              problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
              continue;
            }
            if (own(state.byId, mpwSess.sessionId)) { duplicates += 1; continue; }
            if (state.sessions.length >= MAX_STORED_SESSIONS) {
              problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
              continue;
            }
            if (mpwBpNorm && mpwBpNorm.domain === 'math' && mpwBpNorm.snapshot) {
              state.mathSnapshot = mergeMathSnapshots(state.mathSnapshot, mpwBpNorm.snapshot);
            }
            state.byId[mpwSess.sessionId] = true;
            state.sessions.push(mpwSess);
            added += 1;
            continue;
          }
          var rawTrimmedForBp = String(rawText || '').trim();
          if (rawTrimmedForBp.charAt(0) === '{') {
            var cotParsed = safeJsonParse(rawTrimmedForBp);
            var cotNorm = cotParsed && cotParsed.kind === 'alloflow-story-trail-cottage-save'
              ? normalizeDroppedBackpack(cotParsed, fileName) : null;
            if (cotNorm && cotNorm.session) {
              if (differentLearner([cotNorm.session])) {
                problems.push('My Progress shows one reader at a time. Choose a file for this reader.');
                continue;
              }
              var cotCompact = compactStoredSession(cotNorm.session);
              if (cotCompact && !own(state.byId, cotCompact.sessionId) && state.sessions.length < MAX_STORED_SESSIONS) {
                state.byId[cotCompact.sessionId] = true;
                state.sessions.push(cotCompact);
                added += 1;
              }
              continue;
            }
          }
          var res = await reader.read(rawText, { name: fileName, lastModified: itemEntry.lastModified });
          if (epoch !== state.readerEpoch) break;
          if (!res || !res.ok) {
            problems.push(fileName + ': ' + ((res && res.why) || 'Not a reading results file.'));
            continue;
          }
          var incoming = [];
          if (Array.isArray(res.sessions) && res.sessions.length) {
            incoming = res.sessions;
          } else if (res.bundle && Array.isArray(res.bundle.sessions) && res.bundle.sessions.length) {
            incoming = res.bundle.sessions;
          }
          if (differentLearner(incoming)) {
            problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
            continue;
          }
          var nonTrackableMath = incoming.filter(function (s) { return mathSession(s) && !isMathTrackableSession(s); });
          if (nonTrackableMath.length) {
            problems.push('Math is separate from reading time. Open math results in Add up results.');
            incoming = incoming.filter(function (s) { return !(mathSession(s) && !isMathTrackableSession(s)); });
          }
          incoming.forEach(function (sess) {
            var compact = compactStoredSession(sess);
            if (!compact) return;
            if (own(state.byId, compact.sessionId)) {
              duplicates += 1;
              return;
            }
            if (state.sessions.length >= MAX_STORED_SESSIONS) {
              problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
              return;
            }
            state.byId[compact.sessionId] = true;
            state.sessions.push(compact);
            if (isGuidedMathPathwaySession(sess) && !own(state.mathSessionIds, compact.sessionId)) {
              state.mathSessionIds[compact.sessionId] = true;
              state.mathSnapshot = mergeMathSnapshots(state.mathSnapshot, summarizeMathResultSession(sess));
            }
            added += 1;
          });
        }
      } finally {
        if (epoch === state.readerEpoch) state.busy = false;
      }
      if (epoch !== state.readerEpoch) return { added: 0, skipped: files.length };

      if (added > 0) {
        persistIfOptedIn();
      }

      var notes = [];
      if (duplicates > 0) {
        notes.push(countWord(duplicates, 'already-loaded session') + ' skipped so nothing is double-counted.');
      }
      problems.slice(0, 6).forEach(function (p) { notes.push(p); });
      showNotice(notes);

      render();

      var statusMsg = added > 0
        ? ('Added ' + countWord(added, 'session') + '. Showing ' + countWord(state.sessions.length, 'session') + ' in My Progress.')
        : (notes.length ? notes[0] : 'No new sessions were added.');
      say(statusMsg);
      return { added: added, duplicates: duplicates, skipped: problems.length };
    }

    function openPicker() {
      fileInput.value = '';
      fileInput.click();
    }

    if (chooseBtn) chooseBtn.addEventListener('click', openPicker);
    if (addMoreBtn) addMoreBtn.addEventListener('click', openPicker);
    if (exportBackpackBtn) {
      exportBackpackBtn.addEventListener('click', function () {
        var activeLearner = (state.lastSummary && state.lastSummary.snapshot && state.lastSummary.snapshot.learner) || '';
        var tp = readLocalTypingSummary(activeLearner);
        var stems = readLocalStemLabsSummary(activeLearner || (tp && tp.learner) || '');
        if (!state.sessions.length && !tp && !(stems && stems.length)) {
          say('Add at least one results file or complete a local Typing or STEM session before saving your Backpack.');
          return;
        }
        var bp = buildUnifiedStudentBackpack(state.sessions, state.weeklyGoalMin, {
          learner: activeLearner || (tp && tp.learner) || '',
          typingSummary: tp,
          typingSessions: tp && Array.isArray(tp.rawSessions) ? tp.rawSessions : [],
          stemLabs: stems,
        });
        var slug = String(bp.learner || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'student';
        var fileName = 'AlloFlow-student-backpack-' + slug + '-' + isoFromUtcMs(Date.now()) + '.json';
        try {
          var blob = new win.Blob([JSON.stringify(bp, null, 2)], { type: 'application/json;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          say('Saved your Student Backpack (' + fileName + '). Drop it back here next week or turn it in to your teacher.');
        } catch (_) {
          say('Backpack download is unavailable in this browser.');
        }
      });
    }
    if (printGrowthSummaryBtn) {
      printGrowthSummaryBtn.addEventListener('click', function () {
        var activeLearner = (state.lastSummary && state.lastSummary.snapshot && state.lastSummary.snapshot.learner) || '';
        var tp = readLocalTypingSummary(activeLearner);
        var stems = readLocalStemLabsSummary(activeLearner || (tp && tp.learner) || '');
        if (!state.sessions.length && !tp && !(stems && stems.length)) {
          say('Add a results file or complete a local Typing or STEM session before printing your growth summary.');
          return;
        }
        var selectedLang = growthSummaryLangSel ? String(growthSummaryLangSel.value || 'en') : 'en';
        var html = buildStudentGrowthSummaryHtml(state.lastSummary, tp, stems, { lang: selectedLang });
        var slug = String(activeLearner || (tp && tp.learner) || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'student';
        var fileName = 'my-growth-summary-' + slug + '-' + isoFromUtcMs(Date.now()) + '.html';
        try {
          var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var opened = typeof win.open === 'function' ? win.open(url, '_blank', 'noopener') : null;
          if (opened) {
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 60000);
            say('Opened your printable 1-page Growth Summary in a new tab.');
            return;
          }
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          try {
            doc.body.appendChild(a);
            a.click();
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 10000);
          }
          say('Downloaded your printable Growth Summary (' + fileName + ').');
        } catch (_) {
          say('Printable growth summary is unavailable in this browser.');
        }
      });
    }
    if (exportSnapshotBtn) {
      exportSnapshotBtn.addEventListener('click', function () {
        if (!state.sessions.length) { say('Add at least one results file before downloading a snapshot.'); return; }
        var snap = buildProgressSnapshot(state.sessions, state.weeklyGoalMin);
        var fileName = 'AlloFlow-reading-progress-snapshot-' + isoFromUtcMs(Date.now()) + '.json';
        try {
          var blob = new win.Blob([JSON.stringify(snap, null, 2)], { type: 'application/json;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          say('Downloaded progress snapshot (' + countWord(snap.sessions.length, 'session') + '). Drop it back here next week with new files.');
        } catch (_) {
          say('Snapshot download is unavailable in this browser.');
        }
      });
    }
    if (vaultActionBtn) {
      vaultActionBtn.addEventListener('click', function () {
        var cryptoObj = (win && win.crypto && win.crypto.subtle) ? win.crypto : null;
        if (!cryptoObj) { syncVaultUi('Encrypted vault requires Web Crypto in this browser.'); return; }
        var existing = getVaultEnvelope();
        if (vaultState.key) {
          saveEncryptedVaultNow();
          return;
        }
        var pass = vaultPassInput ? String(vaultPassInput.value || '') : '';
        if (existing) {
          if (!pass) { syncVaultUi('Enter your passphrase to unlock your saved progress.'); return; }
          var saltExisting = b64ToBytes(existing.salt);
          var iters = Number(existing.iterations) || VAULT_ITERATIONS;
          syncVaultUi('Unlocking encrypted vault...');
          vaultActionBtn.disabled = true;
          deriveVaultKey(cryptoObj, pass, saltExisting, iters).then(function (keyObj) {
            return decryptVaultPayload(cryptoObj, keyObj, existing).then(function (decoded) {
              if (!decoded || !Array.isArray(decoded.sessions)) throw new Error('bad_payload');
              vaultState.key = keyObj;
              vaultState.salt = saltExisting;
              vaultState.iterations = iters;
              vaultState.confirmErase = false;
              if (vaultPassInput) vaultPassInput.value = '';
              if (decoded.weeklyGoalMin) {
                state.weeklyGoalMin = normalizePresetGoal(decoded.weeklyGoalMin);
                if (weeklyGoalSelect) weeklyGoalSelect.value = String(state.weeklyGoalMin);
              }
              var restored = 0;
              decoded.sessions.slice(0, MAX_STORED_SESSIONS).forEach(function (sess) {
                var c = compactStoredSession(sess);
                if (!c || own(state.byId, c.sessionId) || state.sessions.length >= MAX_STORED_SESSIONS) return;
                state.byId[c.sessionId] = true;
                state.sessions.push(c);
                restored += 1;
              });
              render();
              vaultActionBtn.disabled = false;
              touchVaultIdleTimer();
              syncVaultUi('Unlocked — loaded ' + countWord(restored, 'saved session') + '.');
              if (vaultLockBtn && !vaultLockBtn.hidden && typeof vaultLockBtn.focus === 'function') vaultLockBtn.focus();
              say('Encrypted vault unlocked (' + countWord(state.sessions.length, 'session') + ' shown).');
            });
          }).catch(function () {
            vaultActionBtn.disabled = false;
            syncVaultUi('Wrong passphrase or unreadable vault. Nothing was changed.');
          });
          return;
        }
        if (pass.length < 8) { syncVaultUi('Choose a passphrase of at least 8 characters.'); return; }
        if (!state.sessions.length) { syncVaultUi('Add at least one results file before creating an encrypted vault.'); return; }
        var newSalt = new Uint8Array(16);
        cryptoObj.getRandomValues(newSalt);
        syncVaultUi('Encrypting and saving...');
        vaultActionBtn.disabled = true;
        deriveVaultKey(cryptoObj, pass, newSalt, VAULT_ITERATIONS).then(function (keyObj) {
          vaultState.key = keyObj;
          vaultState.salt = newSalt;
          vaultState.iterations = VAULT_ITERATIONS;
          vaultState.confirmErase = false;
          if (vaultPassInput) vaultPassInput.value = '';
          touchVaultIdleTimer();
          return saveEncryptedVaultNow();
        }).catch(function () {
          syncVaultUi('Could not create encrypted vault in this browser.');
        }).then(function () {
          vaultActionBtn.disabled = false;
        });
      });
    }
    if (vaultPassInput && vaultActionBtn) {
      vaultPassInput.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        if (vaultState.key && vaultRekeyBtn && !vaultRekeyBtn.hidden && !vaultRekeyBtn.disabled && String(vaultPassInput.value || '').length) {
          ev.preventDefault();
          vaultRekeyBtn.click();
          return;
        }
        if (!vaultActionBtn.disabled) {
          ev.preventDefault();
          vaultActionBtn.click();
        }
      });
    }
    if (vaultRekeyBtn) {
      vaultRekeyBtn.addEventListener('click', function () {
        var cryptoObj = (win && win.crypto && win.crypto.subtle) ? win.crypto : null;
        if (!cryptoObj || !vaultState.key) return;
        var nextPass = vaultPassInput ? String(vaultPassInput.value || '') : '';
        if (nextPass.length < 8) {
          syncVaultUi('Enter a new passphrase of at least 8 characters.');
          if (vaultPassInput && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
          return;
        }
        var nextSalt = new Uint8Array(16);
        cryptoObj.getRandomValues(nextSalt);
        vaultRekeyBtn.disabled = true;
        syncVaultUi('Re-encrypting vault with new passphrase...');
        deriveVaultKey(cryptoObj, nextPass, nextSalt, VAULT_ITERATIONS).then(function (nextKey) {
          vaultState.key = nextKey;
          vaultState.salt = nextSalt;
          vaultState.iterations = VAULT_ITERATIONS;
          vaultState.confirmErase = false;
          if (vaultPassInput) vaultPassInput.value = '';
          touchVaultIdleTimer();
          return saveEncryptedVaultNow().then(function (ok) {
            if (ok) {
              syncVaultUi('Passphrase updated and vault re-encrypted.');
              if (vaultLockBtn && !vaultLockBtn.hidden && typeof vaultLockBtn.focus === 'function') vaultLockBtn.focus();
              say('Encrypted vault passphrase updated.');
            }
          });
        }).catch(function () {
          syncVaultUi('Could not change passphrase in this browser.');
        }).then(function () {
          vaultRekeyBtn.disabled = false;
        });
      });
    }
    if (vaultLockBtn) {
      vaultLockBtn.addEventListener('click', function () {
        lockVaultInMemory('Vault locked. Passphrase cleared from memory.');
        if (vaultPassInput && !vaultPassInput.hidden && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
        say('Encrypted vault locked.');
      });
    }
    if (doc && typeof doc.addEventListener === 'function') {
      ['pointerdown', 'keydown'].forEach(function (evName) {
        doc.addEventListener(evName, function () { if (vaultState.key && !checkVaultIdleExpired()) touchVaultIdleTimer(); }, true);
      });
      doc.addEventListener('visibilitychange', function () {
        if (vaultState.key && doc.visibilityState === 'visible') {
          if (!checkVaultIdleExpired()) touchVaultIdleTimer();
        }
      });
    }
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('focus', function () {
        if (vaultState.key && !checkVaultIdleExpired()) touchVaultIdleTimer();
      });
    }
    if (vaultEraseBtn) {
      vaultEraseBtn.addEventListener('click', function () {
        if (!vaultState.confirmErase) {
          vaultState.confirmErase = true;
          vaultEraseBtn.textContent = 'Click again to erase vault';
          syncVaultUi('Click again to permanently delete the encrypted vault on this device (or press Escape to cancel).');
          return;
        }
        try { var st = getStorage(); if (st) st.removeItem(VAULT_KEY); } catch (_) {}
        vaultState.key = null;
        vaultState.salt = null;
        vaultState.confirmErase = false;
        syncVaultUi('Encrypted vault erased from this device.');
        if (vaultPassInput && !vaultPassInput.hidden && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
        say('Encrypted vault erased.');
      });
      vaultEraseBtn.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && vaultState.confirmErase) {
          ev.preventDefault();
          vaultState.confirmErase = false;
          syncVaultUi('Erase canceled.');
        }
      });
      vaultEraseBtn.addEventListener('blur', function () {
        if (vaultState.confirmErase) {
          vaultState.confirmErase = false;
          syncVaultUi();
        }
      });
    }
    syncVaultUi();

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) {
        handleFiles(fileInput.files);
      }
    });

    // Drag and drop on the page
    var dragDepth = 0;
    var hasFiles = function (ev) {
      var dt = ev && ev.dataTransfer;
      if (!dt) return false;
      if (dt.types && typeof dt.types.indexOf === 'function') return dt.types.indexOf('Files') >= 0;
      if (dt.types && typeof dt.types.contains === 'function') return dt.types.contains('Files');
      return !!(dt.files && dt.files.length);
    };
    var setOver = function (on) {
      dropZone.classList.toggle('is-over', on);
      var overlay = $('drop-over');
      if (overlay) overlay.hidden = !(on && state.sessions.length > 0);
    };
    doc.addEventListener('dragenter', function (ev) {
      if (!hasFiles(ev)) return;
      ev.preventDefault();
      dragDepth += 1;
      setOver(true);
    });
    doc.addEventListener('dragover', function (ev) {
      if (!hasFiles(ev)) return;
      ev.preventDefault();
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy';
    });
    doc.addEventListener('dragleave', function (ev) {
      if (!hasFiles(ev)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) setOver(false);
    });
    doc.addEventListener('drop', function (ev) {
      if (!hasFiles(ev)) return;
      ev.preventDefault();
      dragDepth = 0;
      setOver(false);
      if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length) {
        handleFiles(ev.dataTransfer.files);
      }
    });

    // Opt-in local privacy controls
    rememberBox.addEventListener('change', function () {
      state.remember = !!rememberBox.checked;
      var ps = $('privacy-said');
      if (state.remember) {
        persistIfOptedIn();
        if (!state.remember) { if (ps) say(ps.textContent); return; }
        var msg = state.sessions.length
          ? 'Saved compact progress summaries to this browser on this device only.'
          : 'Turned on. Compact summaries will be saved in this browser once you add files.';
        if (ps) ps.textContent = msg;
        say(msg);
      } else {
        var offMsg = eraseStorageOnly() ? 'Turned off. Saved summaries were removed. Your results remain open in this tab.'
          : 'Saving is off. This browser could not confirm removal of earlier summaries.';
        if (ps) ps.textContent = offMsg;
        say(offMsg);
      }
    });

    eraseBtn.addEventListener('click', function () {
      var removed = eraseStorageOnly();
      if ($('previous-readers')) {
        $('previous-readers').hidden = true;
        $('previous-readers').textContent = '';
      }
      if (removed) rememberBox.disabled = false;
      vaultState.key = null;
      vaultState.salt = null;
      vaultState.confirmErase = false;
      if (vaultPassInput) vaultPassInput.value = '';
      syncVaultUi();
      state.remember = false;
      rememberBox.checked = false;
      state.weeklyGoalMin = DEFAULT_WEEKLY_GOAL_MIN;
      if (weeklyGoalSelect) weeklyGoalSelect.value = String(DEFAULT_WEEKLY_GOAL_MIN);
      if (certNameInput) certNameInput.value = '';
      var certSaid = $('certificate-said');
      if (certSaid) certSaid.textContent = '';
      state.readerEpoch++;
      state.busy = false;
      state.hideDeviceActivity = true;
      state.sessions = [];
      state.byId = Object.create(null);
      state.mathSnapshot = null;
      state.mathSessionIds = Object.create(null);
      state.lastSummary = null;
      state.udlReflection = { feeling: '', focusGoal: '' };
      showNotice([]);
      render();
      var msg = removed ? 'Saved progress erased from this device and cleared from this tab.'
        : 'Cleared this tab. The browser could not confirm removal of saved progress from this device.';
      var ps = $('privacy-said');
      if (ps) ps.textContent = msg;
      say(msg);
    });

    if (weeklyGoalSelect) {
      weeklyGoalSelect.addEventListener('change', function () {
        state.weeklyGoalMin = normalizePresetGoal(weeklyGoalSelect.value);
        persistIfOptedIn();
        render();
        say('Weekly reading goal updated to ' + state.weeklyGoalMin + ' minutes per week.');
      });
    }

    function downloadStudyPlan(summary, focusLine) {
      if (!summary || !summary.snapshot) return '';
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildStudyPlanHtml(summary, {
        band: activeBand,
        studentName: typedName || summary.snapshot.learner || 'Self-Paced Reader',
        focusLine: focusLine || '',
        cvdPalette: state.cvdPalette,
      });
      var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || isoFromUtcMs(localDayMs(new Date()));
      var fileName = 'my-reading-study-plan-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          if (okD) say('Downloaded 1-page offline reading study plan.');
        }
      } catch (_) {}
      return htmlOut;
    }

    function downloadMyWordsFlashcards(summary) {
      if (!summary || !Array.isArray(summary.wordsToOwn) || !summary.wordsToOwn.length) return '';
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildMyWordsFlashcardsHtml(summary, {
        studentName: typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Reader',
        cvdPalette: state.cvdPalette,
      });
      var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || isoFromUtcMs(localDayMs(new Date()));
      var fileName = 'my-words-to-own-flashcards-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          if (okD) say('Downloaded printable My Words to Own flashcards.');
        }
      } catch (_) {}
      return htmlOut;
    }

    var loadedScriptCache = Object.create(null);
    function loadPackScriptOnce(src) {
      if (loadedScriptCache[src]) return loadedScriptCache[src];
      loadedScriptCache[src] = new Promise(function (resolve, reject) {
        var existing = doc.querySelector('script[src="' + src + '"]');
        if (existing && existing.getAttribute('data-pack-failed') !== '1') { resolve(); return; }
        var sc = doc.createElement('script');
        sc.src = src;
        sc.async = false;
        sc.onload = function () {
          sc.setAttribute('data-pack-loaded', '1');
          resolve();
        };
        sc.onerror = function () {
          delete loadedScriptCache[src];
          if (sc.parentNode) { try { sc.parentNode.removeChild(sc); } catch (_) {} }
          reject(new Error('Could not load ' + src));
        };
        doc.head.appendChild(sc);
      });
      return loadedScriptCache[src];
    }

    function downloadPersonalizedPackZip(summary, focusLine, triggerBtn) {
      if (!summary || !summary.snapshot) return Promise.resolve('');
      if (triggerBtn) triggerBtn.disabled = true;
      var epoch = state.readerEpoch;
      var band = activeBand;
      say('Building your personalized 3-strand offline practice pack...');
      var scripts = [
        'packets_zip.js',
        'word_sounds_take_home_loader.js',
        'packets_morphology_bank.js',
        'packet_morphology_builder.js',
        'packets_grammar_bank.js',
        'packet_grammar_builder.js',
        'packet_maze_builder.js',
        'packets_comp_passages.js',
        'packet_comprehension_builder.js',
      ];
      return scripts.reduce(function (p, s) {
        return p.then(function () { return loadPackScriptOnce(s); });
      }, Promise.resolve()).then(function () {
        var zipMod = win.AlloPacketZip;
        var thLoader = win.AlloWordSoundsTakeHome;
        var mBank = win.AlloMorphologyBank;
        var mBuilder = win.AlloPacketMorphology;
        var gBank = win.AlloGrammarBank;
        var gBuilder = win.AlloPacketGrammar;
        var cBank = win.AlloCompPassages;
        var cBuilder = win.AlloPacketComprehension;
        if (!zipMod || !thLoader || !mBank || !mBuilder || !gBank || !gBuilder || !cBank || !cBuilder) {
          throw new Error('Practice builders are not available on this page.');
        }
        var plan = selectAdaptivePackTargets(summary, {
          pathwayTrack: band === 'elem' ? 'path_25_reading' : (band === 'ms' ? 'path_68_reading' : 'path_912_reading'),
          morphBank: mBank,
          gramBank: gBank,
          compBank: cBank,
        });
        var gramZone = '';
        if (plan.gramUnitId && Array.isArray(gBank.UNITS)) {
          for (var gi = 0; gi < gBank.UNITS.length; gi++) {
            if (gBank.UNITS[gi] && gBank.UNITS[gi].id === plan.gramUnitId) {
              gramZone = String(gBank.UNITS[gi].zone || '').toLowerCase();
              break;
            }
          }
        }
        var recordings = {
          elem: 'packets_gram_audio_shards/elem.js',
          bridge: 'packets_gram_audio_shards/bridge.js',
          builder: 'packets_gram_audio_shards/builder.js',
          advanced: 'packets_gram_audio_shards/advanced.js',
        };
        var gramAudioScript = own(recordings, gramZone) ? recordings[gramZone] : '';
        return Promise.all([
          gramAudioScript ? loadPackScriptOnce(gramAudioScript).catch(function () {}) : Promise.resolve(),
          loadPackScriptOnce('packets_morph_context_audio.js').catch(function () {}),
        ]).then(function () {
          return {
            zipMod: zipMod,
            thLoader: thLoader,
            mBank: mBank,
            mBuilder: mBuilder,
            gBank: gBank,
            gBuilder: gBuilder,
            cBank: cBank,
            cBuilder: cBuilder,
            plan: plan,
          };
        });
      }).then(function (ctx) {
        if (epoch !== state.readerEpoch) return '';
        var zipMod = ctx.zipMod;
        var thLoader = ctx.thLoader;
        var mBank = ctx.mBank;
        var mBuilder = ctx.mBuilder;
        var gBank = ctx.gBank;
        var gBuilder = ctx.gBuilder;
        var cBank = ctx.cBank;
        var cBuilder = ctx.cBuilder;
        var plan = ctx.plan;
        var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
        var studentLabel = typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Reader';
        var zip = zipMod.create();
        zip.add('00_My_1-Page_Study_Plan.html', buildStudyPlanHtml(summary, { studentName: studentLabel, focusLine: focusLine || '', band: band }));

        var mBuilt = mBuilder.buildHtml({
          bank: mBank,
          loader: thLoader,
          setId: plan.morphSetId,
          mode: 'practice',
          learner: studentLabel,
        });
        zip.add('01_word-study-practice.html', mBuilt.html);

        var gBuilt = gBuilder.buildHtml({
          bank: gBank,
          loader: thLoader,
          unitId: plan.gramUnitId,
          mode: 'practice',
          learner: studentLabel,
        });
        zip.add('02_grammar-syntax-practice.html', gBuilt.html);

        var cBuilt = cBuilder.buildHtml({
          bank: cBank,
          morphBank: mBank,
          loader: thLoader,
          passageId: plan.compPassageId,
          mode: 'practice',
          includeReflect: true,
          learner: studentLabel,
        });
        zip.add('03_guided-comprehension-practice.html', cBuilt.html);

        if (Array.isArray(summary.wordsToOwn) && summary.wordsToOwn.length) {
          zip.add('04_My_Words_Flashcards.html', buildMyWordsFlashcardsHtml(summary, { studentName: studentLabel }));
        }

        var parts = zip.finish();
        var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || isoFromUtcMs(localDayMs(new Date()));
        var fileName = 'my-personalized-3-strand-pack-' + dateStamp.replace(/[^0-9-]/g, '') + '.zip';
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob(parts, { type: 'application/zip' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
        }
        say('Downloaded your personalized 3-strand offline practice pack.');
        return fileName;
      }).catch(function (err) {
        if (epoch === state.readerEpoch) say('Could not build personalized pack right now: ' + cleanText(err && err.message, 120));
        return '';
      }).then(function (out) {
        if (triggerBtn) triggerBtn.disabled = false;
        return out;
      });
    }

    function populatePortfolioLangSelect() {
      if (!portfolioLangSelect) return;
      var active = resolveLaunchpadLang();
      if (!portfolioLangSelect.options.length) {
        listPortfolioLanguages().forEach(function (fl) {
          var opt = doc.createElement('option');
          opt.value = fl.code;
          opt.setAttribute('data-lang-dir', fl.dir);
          opt.textContent = fl.code === 'en' ? 'English' : (fl.name + ' (' + fl.nativeName + ')');
          portfolioLangSelect.appendChild(opt);
        });
        portfolioLangSelect.addEventListener('change', function () {
          portfolioLangManual = true;
        });
      }
      if (!portfolioLangManual) portfolioLangSelect.value = own(PORTFOLIO_LANG_META, active) ? active : 'en';
    }

    function renderUdlReflectionPanel() {
      var host = $('udl-reflection-panel');
      if (!host) return;
      host.textContent = '';
      var head = el('div', 'goal-panel-head');
      var h3 = el('h3', '', 'My practice check-in & focus goal (optional)');
      h3.id = 'udl-reflection-title';
      head.appendChild(h3);
      host.appendChild(head);
      host.appendChild(el('p', 'hint', 'Optional self-check for your own planning. Never graded and stays in this tab unless you turn on device saving.'));

      host.appendChild(el('p', 'hint', 'How did practice feel?'));
      var feelRow = el('div', 'device-pathway-actions');
      feelRow.setAttribute('role', 'group');
      feelRow.setAttribute('aria-label', 'How did practice feel');
      UDL_FEELINGS.forEach(function (item) {
        var isOn = state.udlReflection.feeling === item.label;
        var b = el('button', 'btn btn-small' + (isOn ? ' btn-primary' : ''), item.label);
        b.type = 'button';
        b.setAttribute('data-udl-feeling', item.id);
        b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.udlReflection.feeling = (state.udlReflection.feeling === item.label) ? '' : item.label;
          persistIfOptedIn();
          renderUdlReflectionPanel();
          say(state.udlReflection.feeling ? ('Check-in noted: ' + state.udlReflection.feeling + '.') : 'Check-in cleared.');
        });
        feelRow.appendChild(b);
      });
      host.appendChild(feelRow);

      host.appendChild(el('p', 'hint', 'Pick a focus goal for next time:'));
      var goalRow = el('div', 'device-pathway-actions');
      goalRow.setAttribute('role', 'group');
      goalRow.setAttribute('aria-label', 'Pick a focus goal for next time');
      UDL_FOCUS_GOALS.forEach(function (item) {
        var isOn = state.udlReflection.focusGoal === item.label;
        var b = el('button', 'btn btn-small' + (isOn ? ' btn-primary' : ''), item.label);
        b.type = 'button';
        b.setAttribute('data-udl-focus-goal', item.id);
        b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.udlReflection.focusGoal = (state.udlReflection.focusGoal === item.label) ? '' : item.label;
          persistIfOptedIn();
          renderUdlReflectionPanel();
          say(state.udlReflection.focusGoal ? ('Focus goal set: ' + state.udlReflection.focusGoal + '.') : 'Focus goal cleared.');
        });
        goalRow.appendChild(b);
      });
      host.appendChild(goalRow);

      var statusText = '';
      if (state.udlReflection.feeling || state.udlReflection.focusGoal) {
        var parts = [];
        if (state.udlReflection.feeling) parts.push('Check-in: ' + state.udlReflection.feeling);
        if (state.udlReflection.focusGoal) parts.push('Focus goal: ' + state.udlReflection.focusGoal);
        statusText = parts.join(' \u00b7 ') + ' (included in your printable portfolio).';
      }
      var stLine = el('p', 'hint', statusText);
      stLine.id = 'udl-reflection-status';
      stLine.setAttribute('role', 'status');
      host.appendChild(stLine);
    }

    function downloadCertificate() {
      if (!state.sessions.length && !state.mathSnapshot) return '';
      var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var selectedLang = portfolioLangSelect ? String(portfolioLangSelect.value || 'en') : resolveLaunchpadLang();
      var devSnap = readDevicePathwaySnapshots(getStorage());
      var certHtml = buildCertificateHtml(summary, {
        lang: selectedLang,
        studentName: typedName || summary.snapshot.learner || (state.mathSnapshot && state.mathSnapshot.learnerCode) || '',
        weeklyGoalMin: state.weeklyGoalMin,
        weekly: summary.snapshot.weekly,
        cvdPalette: state.cvdPalette,
        mathSnapshot: state.mathSnapshot || null,
        storyTrail: (Array.isArray(summary.storyTrails) && summary.storyTrails.length ? summary.storyTrails[0] : (devSnap && devSnap.story ? devSnap.story : null)),
        openPackets: devSnap && devSnap.openPackets ? devSnap.openPackets : null,
        feeling: state.udlReflection ? state.udlReflection.feeling : '',
        focusGoal: state.udlReflection ? state.udlReflection.focusGoal : '',
      });
      var dateStamp = (summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
      var isCertMathOnly = (summary.snapshot.sessionCount || 0) === 0 && summary.hasMathData;
      var fileName = (isCertMathOnly ? 'math-progress-certificate-' : (summary.hasMathData ? 'reading-math-progress-certificate-' : 'reading-progress-certificate-'))
        + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([certHtml], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = url;
          a.download = fileName;
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () {
              try { win.URL.revokeObjectURL(url); } catch (_) {}
            }, okD ? 15000 : 0);
          }
        }
      } catch (_) {}
      var certMsg = 'Prepared printable certificate file (' + fileName + '). Open it anytime offline to print or save as PDF.';
      var certSaid = $('certificate-said');
      if (certSaid) certSaid.textContent = certMsg;
      say(certMsg);
      return certHtml;
    }

    if (downloadCertBtn) {
      downloadCertBtn.addEventListener('click', downloadCertificate);
    }

    function downloadMathStudyPlan() {
      if (!state.sessions.length) return '';
      var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildMathStudyPlanHtml(summary, {
        studentName: typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Student',
      });
      var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
      var fileName = 'my-math-study-plan-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          if (okD) say('Downloaded 1-page offline Math Study Plan.');
        }
      } catch (_) {}
      return htmlOut;
    }

    function friendlyStudentToolLabel(href, fallback) {
      var h = String(href || '').toLowerCase();
      if (h.indexOf('packets-coord-teach.html') === 0) return 'Coordinate & Slope Visual Board';
      if (h.indexOf('packets-ratio-teach.html') === 0) return 'Ratios & Double Number Line Board';
      if (h.indexOf('packets-geom-teach.html') === 0) return 'Geometry, Angles & Volume Board';
      if (h.indexOf('packets-data-teach.html') === 0) return 'Data, Center & Probability Board';
      if (h.indexOf('packets-balance-teach.html') === 0) return 'Balance-Scale Equation Board';
      if (h.indexOf('packets-number-line-teach.html') === 0) return 'Open Number Line Board';
      if (h.indexOf('packets-fraction-teach.html') === 0) return 'Fraction Strips Board';
      if (h.indexOf('packets-place-value-teach.html') === 0) return 'Place-Value Blocks Board';
      if (h.indexOf('packets-area-model-teach.html') === 0) return 'Area-Model Box Board';
      if (h.indexOf('packets-time-teach.html') === 0) return 'Clocks & Elapsed-Time Board';
      if (h.indexOf('packets-word-problem-teach.html') === 0) return 'Word-Problem Bar-Model Board';
      if (h.indexOf('packets-math-teach.html') === 0) return 'Math Fact Strategy Board';
      return cleanText(fallback || 'Visual Math Practice', 64).replace(/\b(?:Grade|Grades)\s*[K0-9][^\s,.)]*/gi, '').replace(/\s+/g, ' ').trim() || 'Visual Math Practice';
    }

    function sanitizeStudentCopy(text) {
      return cleanText(text, 240)
        .replace(/\b(?:Grade|Grades)\s*[K0-9](?:\s*[\u2013-]\s*[0-9]+)?/gi, 'step-by-step')
        .replace(/\bsecondary math\b/gi, 'interactive math')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function renderStudentMathGrowth(summary, visible) {
      var sec = $('math-growth-section');
      var host = $('math-growth-host');
      if (!sec || !host) return;
      host.textContent = '';
      var growth = summary && summary.mathGrowth;
      if (!visible || !growth || !growth.hasData) {
        sec.hidden = true;
        return;
      }
      var resolved = Array.isArray(growth.resolved) ? growth.resolved : [];
      var improving = Array.isArray(growth.improving) ? growth.improving : [];
      var persistent = Array.isArray(growth.persistent) ? growth.persistent : [];
      var active = improving.concat(persistent);
      if (!resolved.length && !active.length && growth.sessionCount < 2) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      var mi = (win && win.AlloPacketMathInstruction) || (root && root.AlloPacketMathInstruction) || null;

      if (growth.firstPct !== null && growth.latestPct !== null) {
        var trajText = growth.sessionCount >= 2
          ? ('Across ' + countWord(growth.sessionCount, 'math session') + ', your accuracy moved from '
            + growth.firstPct + '% to ' + growth.latestPct + '%'
            + (growth.deltaPct > 0 ? (' (+' + growth.deltaPct + ' pts — nice momentum).') : '.'))
          : ('Latest math accuracy: ' + growth.latestPct + '%.');
        host.appendChild(el('p', 'hint', trajText));
      }

      if (resolved.length) {
        var resWrap = el('div', 'portfolio-words-list');
        resolved.forEach(function (item) {
          var friendly = own(MATH_DIAG_FRIENDLY, item.code) ? MATH_DIAG_FRIENDLY[item.code] : null;
          var topicName = sanitizeStudentCopy((friendly && friendly.label) || item.label || item.code.replace(/^diag_/, '').replace(/_/g, ' '));
          var card = el('article', 'strand-card math-growth-resolved');
          card.setAttribute('data-student-resolved-skill', item.code);
          card.appendChild(el('span', 'tier-badge tier-advance', 'Solved cleanly'));
          card.appendChild(el('h4', '', topicName));
          card.appendChild(el('p', 'hint', 'You handled ' + topicName.toLowerCase() + ' cleanly on your latest work with zero misses.'));
          resWrap.appendChild(card);
        });
        host.appendChild(resWrap);
      }

      if (active.length && !mi && typeof loadPackScriptOnce === 'function') {
        loadPackScriptOnce('packets_math_instruction.js').then(function () {
          if ((win && win.AlloPacketMathInstruction) && state.lastSummary === summary) {
            renderStudentMathGrowth(summary, visible);
          }
        }).catch(function () {});
      }
      if (active.length) {
        var actWrap = el('div', 'strand-grid');
        active.slice(0, 6).forEach(function (item) {
          var friendly = own(MATH_DIAG_FRIENDLY, item.code) ? MATH_DIAG_FRIENDLY[item.code] : null;
          var coach = (mi && typeof mi.resolveDiagCoaching === 'function') ? mi.resolveDiagCoaching(item.code) : (item.coaching || null);
          var topicName = sanitizeStudentCopy((friendly && friendly.label) || (coach && coach.label) || item.label || item.code.replace(/^diag_/, '').replace(/_/g, ' '));
          var rawTip = (friendly && friendly.cue)
            || (coach && (coach.representational || coach.concrete))
            || 'Sketch a quick visual model first, then double-check each step before submitting.';
          var tipText = sanitizeStudentCopy(rawTip);
          var toolHref = (item.studioHref || (coach && coach.studioHref) || 'packets-math-routines.html').split('#')[0];
          var toolLabel = friendlyStudentToolLabel(toolHref, item.studioLabel || (coach && coach.studioLabel));

          var card = el('article', 'strand-card math-growth-tip');
          card.setAttribute('data-student-active-tip', item.code);
          card.setAttribute('data-student-tip-status', item.status || 'persistent');
          card.appendChild(el('span', 'tier-badge ' + (item.status === 'improving' ? 'tier-parallel' : 'tier-reteach'), item.status === 'improving' ? 'Getting stronger' : 'Next skill to try'));
          card.appendChild(el('h4', '', topicName));
          card.appendChild(el('p', 'hint', 'Try this move: ' + tipText));
          var links = el('div', 'launchpad-tile-actions no-print');
          var link = el('a', 'btn btn-small', 'Practice in ' + toolLabel);
          link.setAttribute('href', toolHref);
          link.setAttribute('data-student-math-tool', item.code);
          links.appendChild(link);
          card.appendChild(links);
          actWrap.appendChild(card);
        });
        host.appendChild(actWrap);
      }
    }

    function renderMathSkillsToOwn(summary, visible) {
      var sec = $('math-skills-section');
      var list = $('math-skills-list');
      if (!sec || !list) return;
      list.textContent = '';
      var skills = summary && Array.isArray(summary.mathSkillsToOwn) ? summary.mathSkillsToOwn : [];
      if (!visible || !skills.length) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      skills.forEach(function (sk) {
        var pill = el('span', 'math-skill-pill' + (sk.masteredLater ? ' is-mastered' : ''));
        pill.setAttribute('data-math-skill-own', sk.key);
        pill.appendChild(el('strong', '', sk.label));
        pill.appendChild(doc.createTextNode(sk.masteredLater ? ' \u00b7 Mastered later' : (' \u00b7 Review (' + sk.misses + 'x)')));
        list.appendChild(pill);
      });
    }

    function downloadPersonalizedMathPackZip(summary, triggerBtn) {
      if (!summary || !summary.snapshot) return Promise.resolve('');
      if (triggerBtn) triggerBtn.disabled = true;
      say('Building your personalized 3-strand offline math pack...');
      var scripts = [
        'packets_zip.js',
        'word_sounds_take_home_loader.js',
        'packets_math_render.js',
        'packets_math_secondary_audio_shards/index.js',
        'packet_math_secondary_builder.js',
      ];
      return scripts.reduce(function (p, s) {
        return p.then(function () { return loadPackScriptOnce(s).catch(function () {}); });
      }, Promise.resolve()).then(function () {
        var ldr = win.AlloPacketReadAloudMathSecondaryLoader;
        return (ldr && typeof ldr.ensureAll === 'function') ? ldr.ensureAll().catch(function () {}) : null;
      }).then(function () {
        var zipMod = win.AlloPacketZip;
        var thLoader = win.AlloWordSoundsTakeHome;
        var secBuilder = win.AlloPacketMathSecondary;
        var mr = win.AlloPacketMathRender || null;
        var clips = (win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary) || undefined;
        if (!zipMod || !thLoader || !secBuilder || typeof secBuilder.buildHtml !== 'function') {
          throw new Error('Secondary math builders are not available on this page.');
        }
        var plan = selectAdaptiveMathPackTargets(summary);
        var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
        var studentLabel = typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Student';
        var zip = zipMod.create();
        zip.add('00_My_Math_Study_Plan.html', buildMathStudyPlanHtml(summary, { studentName: studentLabel }));

        var rBuilt = secBuilder.buildHtml({ unitId: plan.rationalUnitId, loader: thLoader, mathRender: mr, readAloudClips: clips, learner: studentLabel });
        zip.add('01_rational-integers.html', rBuilt.html);

        var aBuilt = secBuilder.buildHtml({ unitId: plan.algebraUnitId, loader: thLoader, mathRender: mr, readAloudClips: clips, learner: studentLabel });
        zip.add('02_proportions-algebra.html', aBuilt.html);

        var gBuilt = secBuilder.buildHtml({ unitId: plan.geometryUnitId, loader: thLoader, mathRender: mr, readAloudClips: clips, learner: studentLabel });
        zip.add('03_linear-geometry-data.html', gBuilt.html);

        var fcHtml = buildMyMathFlashcardsHtml(summary, { studentName: studentLabel });
        if (fcHtml) zip.add('04_My_Math_Skill_Flashcards.html', fcHtml);

        var parts = zip.finish();
        var fname = 'my-next-3-strand-math-pack.zip';
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob(parts, { type: 'application/zip' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fname);
          a.hidden = true;
          try {
            doc.body.appendChild(a);
            a.click();
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          }
        }
        say('Downloaded ' + fname + ' with 3 personalized strand packets and your Math Study Plan.');
        return fname;
      }).catch(function (err) {
        say((err && err.message) || 'Could not build your 3-strand math pack right now.');
        return '';
      }).then(function (out) {
        if (triggerBtn) triggerBtn.disabled = false;
        return out;
      });
    }

    function downloadMathFlashcards() {
      if (!state.sessions.length) return '';
      var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildMyMathFlashcardsHtml(summary, {
        studentName: typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Student',
      });
      if (!htmlOut) return '';
      var fname = 'my-math-skill-flashcards.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fname);
          a.hidden = true;
          try {
            doc.body.appendChild(a);
            a.click();
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          }
          say('Downloaded printable Math Skill Flashcards.');
        }
      } catch (_) {}
      return htmlOut;
    }

    if (downloadMathPlanBtn) {
      downloadMathPlanBtn.addEventListener('click', downloadMathStudyPlan);
    }
    if (downloadWritingPortBtn) {
      downloadWritingPortBtn.addEventListener('click', function () {
        if (!state.sessions.length) return;
        var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
        var htmlOut = buildWrittenPortfolioHtml(summary, { learner: summary.learner });
        try {
          if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
            var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
            var url = win.URL.createObjectURL(blob);
            var a = doc.createElement('a');
            a.href = url;
            a.download = 'my-reading-writing-showcase.html';
            a.hidden = true;
            try { doc.body.appendChild(a); a.click(); } finally {
              if (a.parentNode) a.parentNode.removeChild(a);
              win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
            }
            say('Downloaded printable Reading & Writing Showcase.');
          }
        } catch (_) {}
      });
    }
    if (inlineMathPlanBtn) {
      inlineMathPlanBtn.addEventListener('click', downloadMathStudyPlan);
    }
    if (mathPackZipBtn) {
      mathPackZipBtn.addEventListener('click', function () {
        if (!state.sessions.length) return;
        var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
        downloadPersonalizedMathPackZip(summary, mathPackZipBtn);
      });
    }
    if (mathFlashcardsBtn) {
      mathFlashcardsBtn.addEventListener('click', downloadMathFlashcards);
    }
    if (toggleMathBtn) {
      toggleMathBtn.addEventListener('click', function () {
        mathExpandedByUser = !mathExpandedByUser;
        render();
        say(mathExpandedByUser ? 'Showing Math Strands and Math Study Plan tools.' : 'Math Strands hidden.');
      });
    }

    // Copy plain-text summary (with read-only textarea fallback)
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!state.sessions.length) return;
        var epoch = state.readerEpoch;
        var textOut = buildPlainTextSummary(summarizeSessions(state.sessions));
        var copySaid = $('copy-said');
        var copyBox = $('copy-box');
        var showFallback = function () {
          if (!copyBox || epoch !== state.readerEpoch) return;
          copyBox.textContent = '';
          var area = el('textarea', 'copy-summary-box');
          area.readOnly = true;
          area.rows = Math.min(14, Math.max(5, textOut.split('\n').length));
          area.setAttribute('aria-label', 'Plain-text reading progress summary to copy');
          area.value = textOut;
          copyBox.appendChild(area);
          copyBox.hidden = false;
          var msg = 'Select and copy your plain-text summary below to share with a teacher or parent.';
          if (copySaid) copySaid.textContent = msg;
          say(msg);
          if (area.focus) area.focus();
          if (area.select) area.select();
          scrollIntoViewRespectingMotion(copyBox, { behavior: 'smooth', block: 'nearest' });
        };
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          try {
            win.navigator.clipboard.writeText(textOut).then(
              function () {
                if (epoch !== state.readerEpoch) return;
                var msg = 'Copied your plain-text reading summary to the clipboard.';
                if (copySaid) copySaid.textContent = msg;
                say(msg);
              },
              showFallback
            );
            return;
          } catch (_) {}
        }
        showFallback();
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        try {
          if (typeof win.print === 'function') win.print();
        } catch (_) {}
      });
    }

    var moreExportsMenu = $('more-exports-menu');
    if (moreExportsMenu && doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('keydown', function (ev) {
        if (ev && ev.key === 'Escape' && moreExportsMenu.open) {
          moreExportsMenu.open = false;
          var sumEl = moreExportsMenu.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') sumEl.focus();
        }
      });
      doc.addEventListener('click', function (ev) {
        if (!moreExportsMenu.open) return;
        var target = ev && ev.target;
        if (target && typeof moreExportsMenu.contains === 'function' && !moreExportsMenu.contains(target)) {
          moreExportsMenu.open = false;
        }
      });
    }

    Array.prototype.forEach.call(doc.querySelectorAll('[data-band-pick]'), function (btn) {
      btn.addEventListener('click', function () {
        var rawPick = btn.getAttribute('data-band-pick');
        var nextBand = rawPick === 'elem' ? 'elem' : (rawPick === 'ms' ? 'ms' : 'hs');
        pickedBand = true;
        if (activeBand === nextBand) return;
        activeBand = nextBand;
        syncBandButtons();
        if (state.lastSummary) renderLaunchpad(state.lastSummary);
        say(activeBand === 'elem' ? 'Switched pathway bundles to Foundational Track.'
          : (activeBand === 'ms' ? 'Switched pathway bundles to Middle School Track.' : 'Switched pathway bundles to High School Track.'));
      });
    });

    function wireRovingBar(bar) {
      if (!bar) return;
      bar.addEventListener('keydown', function (ev) {
        var btns = bar.querySelectorAll('button');
        if (!btns.length) return;
        var cur = Array.prototype.indexOf.call(btns, doc.activeElement);
        if (cur < 0) return;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          if (btns[targetIdx] && typeof btns[targetIdx].focus === 'function') btns[targetIdx].focus();
        }
      });
    }
    Array.prototype.forEach.call(doc.querySelectorAll('.band-switch, .dashboard-tools'), wireRovingBar);

    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape') {
        var copyBox = $('copy-box');
        if (copyBox && !copyBox.hidden) {
          ev.preventDefault();
          copyBox.hidden = true;
          if ($('copy-said')) $('copy-said').textContent = '';
          if (copyBtn && typeof copyBtn.focus === 'function') copyBtn.focus();
          say('Closed summary box.');
          return;
        }
        var notice = $('import-notice');
        if (notice && !notice.hidden) {
          ev.preventDefault();
          notice.hidden = true;
          say('Closed import notice.');
          return;
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });

    ensureSrStatus();
    mountCvdPaletteToggle();

    function refreshReadingDay() {
      if (doc.hidden || !state.lastSummary) return;
      var last = state.lastSummary.snapshot.weekly.windowEndDate;
      if (last !== isoFromUtcMs(localDayMs(new Date()))) render();
    }
    doc.addEventListener('visibilitychange', refreshReadingDay);
    if (win && win.addEventListener) {
      win.addEventListener('pageshow', refreshReadingDay);
      win.addEventListener('alloflow-udl-change', function () {
        renderDeviceLaunchpad();
        populatePortfolioLangSelect();
      });
    }
    populatePortfolioLangSelect();
    restoreIfSaved();
    render();

    return {
      handleFiles: handleFiles,
      render: render,
      getSessions: function () { return state.sessions.slice(); },
      getMathSnapshot: function () { return state.mathSnapshot ? Object.assign({}, state.mathSnapshot) : null; },
      getUdlReflection: function () { return Object.assign({}, state.udlReflection); },
      isRemembering: function () { return !!state.remember; },
      getWeeklyGoalMin: function () { return state.weeklyGoalMin; },
      getLastSummary: function () { return state.lastSummary; },
      downloadCertificate: downloadCertificate,
    };
  }

  function selectAdaptivePackTargets(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var bySt = sum.byStrand || {};
    var isMiddle = o.pathwayTrack === 'path_68_reading';

    var pickTier = function (st) {
      if (!st || st.items === 0) return 'builder';
      var kind = st.recommendation && (st.recommendation.tier || st.recommendation.kind);
      if (kind) return kind === 'reteach' ? 'bridge' : kind === 'advance' ? 'advanced' : 'builder';
      if (st.firstTryPct !== null && st.firstTryPct < 65) return 'bridge';
      if (st.firstTryPct !== null && st.firstTryPct >= 85 && !(st.scaffoldRatePct >= 25)) return 'advanced';
      return 'builder';
    };

    var wsTier = pickTier(bySt.word_study_morphology);
    var grTier = pickTier(bySt.grammar_syntax);
    var cpTier = pickTier(bySt.comprehension_strategy);
    var wsSess = (bySt.word_study_morphology && bySt.word_study_morphology.sessions) || 0;
    var grSess = (bySt.grammar_syntax && bySt.grammar_syntax.sessions) || 0;
    var cpSess = (bySt.comprehension_strategy && bySt.comprehension_strategy.sessions) || 0;

    var morphSets = (o.morphBank && Array.isArray(o.morphBank.WORD_SETS)) ? o.morphBank.WORD_SETS : [];
    var morphPool = morphSets.filter(function (s) { return String(s.zone || '').toLowerCase() === wsTier; });
    if (!morphPool.length) morphPool = morphSets;
    var morphSet = morphPool.length ? morphPool[wsSess % morphPool.length] : null;

    var gramUnits = (o.gramBank && Array.isArray(o.gramBank.UNITS)) ? o.gramBank.UNITS : [];
    var gramPool = gramUnits.filter(function (u) { return String(u.zone || '').toLowerCase() === grTier; });
    if (!gramPool.length) gramPool = gramUnits;
    var gramUnit = gramPool.length ? gramPool[grSess % gramPool.length] : null;

    var passages = (o.compBank && Array.isArray(o.compBank.PASSAGES)) ? o.compBank.PASSAGES : [];
    var targetCompZone = cpTier === 'bridge' ? 'hilo' : (isMiddle ? 'ms' : (cpTier === 'advanced' ? 'hs' : 'ms'));
    var compPool = passages.filter(function (p) { return p.zone === targetCompZone; });
    if (!compPool.length) compPool = passages;
    var compPassage = compPool.length ? compPool[cpSess % compPool.length] : null;

    return {
      morphTier: wsTier,
      gramTier: grTier,
      compTier: cpTier,
      morphSetId: (morphSet && morphSet.id) || (wsTier === 'bridge' ? 'morph_z1_vccv' : (wsTier === 'advanced' ? 'morph_z3_greek_roots' : 'morph_z2_prefixes')),
      gramUnitId: (gramUnit && gramUnit.id) || 'gram_z1_complete',
      compPassageId: (compPassage && compPassage.id) || 'comp_hs_urban_canopy',
    };
  }

  function selectAdaptiveMathPackTargets(summary) {
    var sum = summary && typeof summary === 'object' ? summary : {};
    var byM = sum.byMathStrand || {};
    var mp = (sum.snapshot && sum.snapshot.mathPlacement) || sum.mathPlacement || null;

    var pickTier = function (st, placeTrack) {
      if (st && st.items > 0) {
        if ((st.recommendation && st.recommendation.tier === 'reteach') || (st.firstTryPct !== null && st.firstTryPct < 65)) return 'bridge';
        if ((st.recommendation && st.recommendation.tier === 'advance') || (st.firstTryPct !== null && st.firstTryPct >= 85)) return 'stretch';
        return 'builder';
      }
      if (placeTrack === 'bridge' || placeTrack === 'builder' || placeTrack === 'stretch') return placeTrack;
      return 'builder';
    };

    var ratTier = pickTier(byM.math_rational_ops, mp && mp.strands && mp.strands.rational && mp.strands.rational.track);
    var algTier = pickTier(byM.math_proportions_algebra, mp && mp.strands && mp.strands.algebra && mp.strands.algebra.track);
    var geoTier = pickTier(byM.math_geometry_data, mp && mp.strands && mp.strands.geometry_data && mp.strands.geometry_data.track);

    var POOLS = {
      rational: { bridge: ['ms_rat_u1', 'ms_rat_u2', 'ms_rat_u3'], builder: ['ms_rat_u4', 'ms_rat_u5', 'ms_rat_u6'], stretch: ['ms_rat_u7', 'ms_rat_u8'] },
      algebra: { bridge: ['ms_alg_u1', 'ms_alg_u2', 'ms_alg_u3'], builder: ['ms_alg_u4', 'ms_alg_u5', 'ms_alg_u6'], stretch: ['ms_alg_u7', 'ms_alg_u8'] },
      geometry: { bridge: ['ms_geo_u1', 'ms_geo_u4', 'ms_geo_u5'], builder: ['ms_geo_u2', 'ms_geo_u3', 'ms_geo_u6'], stretch: ['ms_geo_u7', 'ms_geo_u8'] },
    };

    var ratSess = (byM.math_rational_ops && byM.math_rational_ops.sessions) || 0;
    var algSess = (byM.math_proportions_algebra && byM.math_proportions_algebra.sessions) || 0;
    var geoSess = (byM.math_geometry_data && byM.math_geometry_data.sessions) || 0;

    return {
      rationalTier: ratTier,
      algebraTier: algTier,
      geometryTier: geoTier,
      rationalUnitId: POOLS.rational[ratTier][ratSess % POOLS.rational[ratTier].length],
      algebraUnitId: POOLS.algebra[algTier][algSess % POOLS.algebra[algTier].length],
      geometryUnitId: POOLS.geometry[geoTier][geoSess % POOLS.geometry[geoTier].length],
    };
  }

  function buildMyMathFlashcardsHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var o = opts && typeof opts === 'object' ? opts : {};
    var who = cleanText(o.studentName || (sum.snapshot && sum.snapshot.learner) || 'Self-Paced Student', 60);
    var skills = Array.isArray(sum.mathSkillsToOwn) && sum.mathSkillsToOwn.length
      ? sum.mathSkillsToOwn.slice(0, 12)
      : [
        { label: MATH_DIAG_FRIENDLY.diag_order_ops_ltr.label, cue: MATH_DIAG_FRIENDLY.diag_order_ops_ltr.cue, masteredLater: false, misses: 1 },
        { label: MATH_DIAG_FRIENDLY.diag_one_side_only.label, cue: MATH_DIAG_FRIENDLY.diag_one_side_only.cue, masteredLater: false, misses: 1 },
        { label: MATH_DIAG_FRIENDLY.diag_distribute_second_term.label, cue: MATH_DIAG_FRIENDLY.diag_distribute_second_term.cue, masteredLater: false, misses: 1 },
        { label: MATH_DIAG_FRIENDLY.diag_slope_inverted_run_rise.label, cue: MATH_DIAG_FRIENDLY.diag_slope_inverted_run_rise.cue, masteredLater: false, misses: 1 },
      ];
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var cardsHtml = skills.map(function (sk) {
      var badge = sk.masteredLater ? 'Mastered later' : 'Practice focus';
      return '<article class="card">'
        + '<div class="head"><h2 class="skill">' + esc(sk.label) + '</h2><span class="tag' + (sk.masteredLater ? ' done' : '') + '">' + esc(badge) + '</span></div>'
        + '<p class="cue"><strong>Strategy Cue:</strong> ' + esc(sk.cue || 'Write each step clearly and check your work by substituting back.') + '</p>'
        + '<p class="prompt"><strong>My worked example &amp; check:</strong></p>'
        + '<div class="line"></div><div class="line"></div>'
        + '</article>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<title>My Math Skills to Own &mdash; Printable Study Flashcards (' + esc(who) + ')</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:22px;line-height:1.4}'
      + '.wrap{max-width:820px;margin:0 auto}h1{margin:0 0 4px;font-size:20px}.sub{margin:0 0 14px;color:#4b5563;font-size:13px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}'
      + '.card{border:2px dashed #64748b;border-radius:10px;padding:12px 14px;break-inside:avoid}'
      + '.head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}'
      + '.skill{margin:0;font-size:16px;font-weight:800}.cue{margin:0 0 8px;font-size:12.5px;color:#1e293b}'
      + '.tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#eff6ff;color:#1e3a8a;border:1px solid #93c5fd}'
      + '.tag.done{background:#ecfdf5;color:#065f46;border-color:#6ee7b7}'
      + '.prompt{margin:6px 0 4px;font-size:12px;color:#334155}'
      + '.line{height:22px;border-bottom:1px solid #94a3b8;margin-bottom:4px}'
      + '.foot{margin-top:16px;font-size:11px;color:#4b5563}'
      + ':focus-visible{outline:3px solid #000;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.card,.tag,.line{background:Canvas;color:CanvasText;border-color:CanvasText}}'
      + '@media print{body{padding:0}.grid{grid-template-columns:1fr 1fr}}</style></head><body><main class="wrap">'
      + '<h1>My Math Skills to Own &mdash; Printable Study Flashcards</h1>'
      + '<p class="sub">' + esc(who) + ' &middot; Cut along the dashed lines and fold each card to review key math steps offline.</p>'
      + '<div class="grid">' + cardsHtml + '</div>'
      + '<p class="foot">Informal self-paced math study sheet generated locally in your browser (zero accounts, no AI, no uploads).</p>'
      + '</main></body></html>';
  }

  function collectGrowthWins(summary) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum) return [];
    var wins = [];
    (Array.isArray(sum.strandList) ? sum.strandList : []).forEach(function (st) {
      var pts = Array.isArray(st && st.trend) ? st.trend : [];
      if (pts.length >= 2 && typeof st.trendDelta === 'number' && st.trendDelta > 0) {
        wins.push(st.label + ' climbed +' + st.trendDelta + ' pts (' + pts[0].pct + '% \u2192 ' + pts[pts.length - 1].pct + '% across ' + pts.length + ' sessions).');
      }
    });
    var masteredWords = (Array.isArray(sum.wordsToOwn) ? sum.wordsToOwn : []).filter(function (w) { return !!w.masteredLater; });
    if (masteredWords.length) {
      wins.push('Answered ' + countWord(masteredWords.length, 'tricky word') + ' from My Words to Own correctly on later practice.');
    }
    var cerList = Array.isArray(sum.writtenPortfolio) ? sum.writtenPortfolio : [];
    if (cerList.length) {
      wins.push('Drafted ' + countWord(cerList.length, 'text-cited CER response') + ' in your portfolio.');
    }
    var flList = Array.isArray(sum.fluencyProgress) ? sum.fluencyProgress : [];
    var bestGain = flList.filter(function (f) { return f && f.coldSec > 0 && f.warmSec > 0 && f.deltaSec > 0; })[0];
    if (bestGain) {
      wins.push('Smoother Warm Read on "' + bestGain.title + '": cut reading time from ' + bestGain.coldSec + 's to ' + bestGain.warmSec + 's (\u2212' + bestGain.deltaSec + 's).');
    }
    return wins.slice(0, 4);
  }

  function buildStudyPlanHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum || !sum.snapshot) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var who = cleanText(o.studentName || sum.snapshot.learner || 'Self-Paced Reader', 60);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var snap = sum.snapshot;
    var strandRows = (Array.isArray(sum.strandList) ? sum.strandList : []).map(function (st) {
      var pct = st.firstTryPct !== null ? Math.max(0, Math.min(100, st.firstTryPct)) : 0;
      var acc = st.firstTryPct !== null ? (st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') : 'Not started yet';
      var wk = weeklyPlan(st, o.band).next;
      return '<div class="card">'
        + '<div class="row"><strong>' + esc(st.label) + '</strong><span>' + esc(acc) + '</span></div>'
        + '<div class="bar"><div class="fill" style="width:' + pct + '%"></div></div>'
        + '<p class="meta">' + (wk ? 'Next weekly bundle &middot; Week ' + wk : 'Results for all 12 weeks') + ' &middot; ' + esc(st.recommendation ? st.recommendation.badge : '') + '</p>'
        + '</div>';
    }).join('');
    var words = Array.isArray(sum.wordsToOwn) ? sum.wordsToOwn.slice(0, 12) : [];
    var wordsHtml = words.length
      ? ('<section class="sec"><h2>My Words to Own (Practice Checklist)</h2><p>'
        + words.map(function (w) { return '<span class="pill">' + (w.masteredLater ? '[Done] ' : '[ ] ') + esc(w.word) + '</span>'; }).join(' ')
        + '</p></section>')
      : '';
    var tools = Array.isArray(sum.helpfulTools) ? sum.helpfulTools.slice(0, 8) : [];
    var toolsHtml = tools.length
      ? ('<section class="sec"><h2>Reading Tools I Used</h2><p>'
        + tools.map(function (t) { return '<span class="pill">' + esc(t.label + ' (' + t.count + ')') + '</span>'; }).join(' ')
        + '</p></section>')
      : '';
    var writings = Array.isArray(sum.writtenPortfolio) ? sum.writtenPortfolio.slice(-2) : [];
    var cerHtml = writings.length
      ? ('<section class="sec"><h2>Recent Written Synthesis Samples</h2>'
        + writings.map(function (w) { return '<blockquote><strong>' + esc(w.title) + ':</strong> &ldquo;' + esc(w.text) + '&rdquo;</blockquote>'; }).join('')
        + '</section>')
      : '';
    var focusHtml = o.focusLine
      ? ('<section class="sec focus"><h2>My 15-Minute Focus Plan</h2><p>' + esc(o.focusLine) + '</p></section>')
      : '';
    var winsList = collectGrowthWins(sum);
    var winsHtml = winsList.length
      ? ('<section class="sec wins"><h2>My Recent Reading Wins</h2><ul>'
        + winsList.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('')
        + '</ul></section>')
      : '';
    var planCvdOn = o.cvdPalette === true;
    return '<!doctype html><html lang="en"' + (planCvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>My 1-Page Reading Study Plan — ' + esc(who) + '</title>'
      + '<style>:root{color-scheme:light' + (planCvdOn ? ';--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-orange:#E69F00;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7' : '') + '}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:24px;line-height:1.45}'
      + '.wrap{max-width:760px;margin:0 auto}h1{margin:0 0 4px;font-size:22px}.sub{margin:0 0 14px;color:#4b5563;font-size:14px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:12px}'
      + '.row{display:flex;justify-content:space-between;gap:8px;font-size:14px}.bar{height:10px;background:#e5e7eb;border-radius:999px;margin:8px 0;overflow:hidden}'
      + '.fill{height:100%;background:' + (planCvdOn ? 'var(--cvd-blue,#0072B2)' : '#1d4ed8') + '}.meta{margin:4px 0 0;font-size:13px;color:#374151}.sec{margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb}'
      + '.focus{background:#eff6ff;border:1.5px solid ' + (planCvdOn ? 'var(--cvd-blue,#0072B2)' : '#93c5fd') + ';border-radius:10px;padding:12px 14px;border-top:1.5px solid ' + (planCvdOn ? 'var(--cvd-blue,#0072B2)' : '#93c5fd') + '}'
      + '.wins{background:#ecfdf5;border:1.5px solid ' + (planCvdOn ? 'var(--cvd-green,#009E73)' : '#6ee7b7') + ';border-radius:10px;padding:12px 14px;border-top:1.5px solid ' + (planCvdOn ? 'var(--cvd-green,#009E73)' : '#6ee7b7') + '}.wins ul{margin:4px 0 0;padding-left:18px;font-size:13px}'
      + 'h2{margin:0 0 6px;font-size:15px}.pill{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border:1px solid #94a3b8;border-radius:999px;font-size:12px;font-weight:600}'
      + 'blockquote{margin:6px 0;padding:8px 12px;border-left:4px solid ' + (planCvdOn ? 'var(--cvd-blue,#0072B2)' : '#1d4ed8') + ';background:#f8fafc;font-size:13px}'
      + '.foot{margin-top:18px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:12px;color:#4b5563}'
      + ':focus-visible{outline:3px solid #000;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none;transition:none;scroll-behavior:auto}}'
      + '@media (forced-colors:active){.card,.focus,.wins,.pill,.bar,blockquote{border-color:CanvasText}.fill{background:Highlight}}'
      + '@media print{body{padding:0;color:#000;background:#fff}.sub,.meta,.foot{color:#000}.card,.focus,.wins,.pill,blockquote{background:#fff;border-color:#000;break-inside:avoid}.bar{border:1px solid #000;background:#fff}.fill{background:#000;print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><main class="wrap">'
      + '<h1>My Reading Study Plan &mdash; ' + esc(who) + '</h1>'
      + '<p class="sub">' + esc(countWord(snap.sessionCount, 'session')) + ' &middot; ' + esc(snap.totalMinutesLabel) + ' active reading time &middot; ' + esc(countWord(snap.distinctDays, 'practice day')) + '</p>'
      + '<div class="grid">' + strandRows + '</div>'
      + winsHtml + focusHtml + wordsHtml + toolsHtml + cerHtml
      + '<p class="foot">Informal self-paced practice summary generated locally in your browser (zero accounts, no AI, no uploads).</p>'
      + '</main></body></html>';
  }

  function buildMyWordsFlashcardsHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    var words = sum && Array.isArray(sum.wordsToOwn) ? sum.wordsToOwn.slice(0, 16) : [];
    if (!words.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var who = cleanText(o.studentName || (sum.snapshot && sum.snapshot.learner) || 'Self-Paced Reader', 60);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var cardsHtml = words.map(function (w) {
      var badge = w.masteredLater ? 'Correct later' : ('Review focus (' + (w.misses || 1) + 'x)');
      return '<article class="card">'
        + '<div class="head"><h2 class="word">' + esc(w.word) + '</h2><span class="tag' + (w.masteredLater ? ' done' : '') + '">' + esc(badge) + '</span></div>'
        + '<p class="prompt"><strong>Peel the word parts:</strong> [ Prefix: _________ ] + [ Root/Base: _____________ ] + [ Suffix: _________ ]</p>'
        + '<p class="prompt"><strong>My meaning cue or sentence:</strong></p>'
        + '<div class="line"></div><div class="line"></div>'
        + '</article>';
    }).join('');
    var fcCvdOn = o.cvdPalette === true;
    return '<!doctype html><html lang="en"' + (fcCvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>My Words to Own — Printable Study Flashcards (' + esc(who) + ')</title>'
      + '<style>:root{color-scheme:light' + (fcCvdOn ? ';--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-orange:#E69F00;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7' : '') + '}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:22px;line-height:1.4}'
      + '.wrap{max-width:820px;margin:0 auto}h1{margin:0 0 4px;font-size:20px}.sub{margin:0 0 14px;color:#4b5563;font-size:13px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}'
      + '.card{border:2px dashed #64748b;border-radius:10px;padding:12px 14px;break-inside:avoid}'
      + '.head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}'
      + '.word{margin:0;font-size:20px;font-weight:800;letter-spacing:.01em}'
      + '.tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#eff6ff;color:#1e3a8a;border:1px solid ' + (fcCvdOn ? 'var(--cvd-blue,#0072B2)' : '#93c5fd') + '}'
      + '.tag.done{background:#ecfdf5;color:#065f46;border-color:' + (fcCvdOn ? 'var(--cvd-green,#009E73)' : '#6ee7b7') + '}'
      + '.prompt{margin:6px 0 4px;font-size:12px;color:#334155}'
      + '.line{height:22px;border-bottom:1px solid #94a3b8;margin-bottom:4px}'
      + '.foot{margin-top:16px;font-size:11px;color:#4b5563}'
      + ':focus-visible{outline:3px solid #000;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none;transition:none;scroll-behavior:auto}}'
      + '@media (forced-colors:active){.card,.tag,.line{border-color:CanvasText}}'
      + '@media print{body{padding:0;color:#000;background:#fff}.sub,.prompt,.foot{color:#000}.card,.tag,.tag.done,.line{background:#fff;color:#000;border-color:#000}.grid{grid-template-columns:1fr 1fr}}</style></head><body><main class="wrap">'
      + '<h1>My Words to Own &mdash; Printable Study Flashcards</h1>'
      + '<p class="sub">' + esc(who) + ' &middot; Cut along the dashed lines and practice peeling each word into prefix + root + suffix.</p>'
      + '<div class="grid">' + cardsHtml + '</div>'
      + '<p class="foot">Offline study sheet generated locally in your browser (zero accounts, no AI, no uploads).</p>'
      + '</main></body></html>';
  }

  function buildMathStudyPlanHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var o = opts && typeof opts === 'object' ? opts : {};
    var snap = sum.snapshot || {};
    var who = cleanText(o.studentName || snap.learner || 'Self-Paced Student', 60);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var mp = snap.mathPlacement || sum.mathPlacement || null;
    var placeHtml = mp
      ? ('<section class="sec focus"><h2>3-Strand Math Practice-Track Check (' + esc(mp.dateLabel) + ')</h2>'
        + '<p><strong>Overall Track:</strong> ' + esc(mp.overallTrackLabel)
        + ' &middot; Rational &amp; Integers: ' + esc(mp.strands.rational.trackLabel) + ' (' + mp.strands.rational.pct + '%)'
        + ' &middot; Algebra &amp; Ratios: ' + esc(mp.strands.algebra.trackLabel) + ' (' + mp.strands.algebra.pct + '%)'
        + ' &middot; Linear, Geometry &amp; Data: ' + esc(mp.strands.geometry_data.trackLabel) + ' (' + mp.strands.geometry_data.pct + '%)</p>'
        + (mp.foundationalBridge ? '<p>Foundational bridge note: warm up with Visual Math Lessons before multi-step sets.</p>' : '')
        + '</section>')
      : '';
    var mathList = Array.isArray(sum.mathStrandList) ? sum.mathStrandList : [];
    var cardsHtml = mathList.map(function (st) {
      var pct = st.firstTryPct !== null ? Math.max(0, Math.min(100, st.firstTryPct)) : 0;
      var acc = st.firstTryPct !== null ? (st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') : 'Not started yet';
      var deltaStr = (typeof st.trendDelta === 'number')
        ? (' &middot; Trend: ' + (st.trendDelta > 0 ? ('+' + st.trendDelta) : String(st.trendDelta)) + ' pts')
        : '';
      return '<div class="card">'
        + '<div class="row"><strong>' + esc(st.label) + '</strong><span>' + esc(acc) + '</span></div>'
        + '<div class="bar"><div class="fill" style="width:' + pct + '%"></div></div>'
        + '<p class="meta">' + esc(st.recommendation ? st.recommendation.badge : '') + ' &middot; ' + esc(countWord(st.sessions, 'session')) + deltaStr + '</p>'
        + '<p class="meta">Next step: ' + esc(st.recommendation ? st.recommendation.headline : '') + '</p>'
        + '</div>';
    }).join('');
    var focusTarget = mathList.slice().sort(function (a, b) {
      var ra = (a.recommendation && a.recommendation.tier === 'reteach') ? 0 : (a.firstTryPct !== null && a.firstTryPct < 85 ? 1 : 2);
      var rb = (b.recommendation && b.recommendation.tier === 'reteach') ? 0 : (b.firstTryPct !== null && b.firstTryPct < 85 ? 1 : 2);
      return ra !== rb ? (ra - rb) : ((a.firstTryPct || 0) - (b.firstTryPct || 0));
    })[0];
    var focusHtml = focusTarget
      ? ('<section class="sec wins"><h2>Next 15-Minute Math Focus Plan</h2>'
        + '<p><strong>Focus Strand:</strong> ' + esc(focusTarget.label) + ' &mdash; ' + esc(focusTarget.recommendation.detail) + '</p>'
        + '<p>Checklist: [ ] Review 1 worked example &nbsp; [ ] Complete 1 offline practice set &nbsp; [ ] Save CSV results and drop back into My Progress.</p>'
        + '</section>')
      : '';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<title>My 1-Page Math Study Plan \u2014 ' + esc(who) + '</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:24px;line-height:1.45}'
      + '.wrap{max-width:780px;margin:0 auto}h1{margin:0 0 4px;font-size:22px}.sub{margin:0 0 14px;color:#4b5563;font-size:14px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:12px}'
      + '.row{display:flex;justify-content:space-between;gap:8px;font-size:14px}.bar{height:10px;background:#e5e7eb;border-radius:999px;margin:8px 0;overflow:hidden}'
      + '.fill{height:100%;background:#124e45}.meta{margin:4px 0 0;font-size:13px;color:#374151}.sec{margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb}'
      + '.focus{background:#eff6ff;border:1.5px solid #93c5fd;border-radius:10px;padding:12px 14px;border-top:1.5px solid #93c5fd}'
      + '.wins{background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:10px;padding:12px 14px;border-top:1.5px solid #6ee7b7}'
      + 'h2{margin:0 0 6px;font-size:15px}.foot{margin-top:18px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:12px;color:#4b5563}'
      + ':focus-visible{outline:3px solid #000;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.card,.focus,.wins,.bar{background:Canvas;color:CanvasText;border-color:CanvasText}.fill{background:Highlight}}'
      + '@media print{body{padding:0}.card,.sec{break-inside:avoid}}</style></head><body><main class="wrap">'
      + '<h1>My Math Study Plan &mdash; ' + esc(who) + '</h1>'
      + '<p class="sub">' + esc(countWord(snap.mathSessionCount || 0, 'math session')) + ' &middot; ' + esc(countWord(snap.sessionCount || 0, 'total session')) + ' &middot; ' + esc(snap.totalMinutesLabel || '0 min') + ' active study time</p>'
      + placeHtml
      + '<div class="grid">' + cardsHtml + '</div>'
      + focusHtml
      + '<p class="foot">Informal self-paced math practice summary generated locally in your browser (not a standardized test or school grade; zero accounts, no AI, no uploads).</p>'
      + '</main></body></html>';
  }

  function buildWrittenPortfolioHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var o = opts && typeof opts === 'object' ? opts : {};
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var who = String(o.learner || sum.learner || 'Student').trim() || 'Student';
    var entries = Array.isArray(sum.writtenPortfolio) ? sum.writtenPortfolio.slice(0, 24) : [];
    var cardsHtml = entries.length
      ? entries.map(function (entry, idx) {
          var meta = [entry.date || '', entry.wordCount ? (entry.wordCount + ' words') : '', entry.scaffold ? ('Support: ' + entry.scaffold) : ''].filter(Boolean).join(' · ');
          return '<article class="entry" data-entry="' + idx + '">'
            + '<header class="e-head"><h2>' + esc(entry.title || 'Written Response') + '</h2>'
            + (meta ? ('<span class="e-meta">' + esc(meta) + '</span>') : '') + '</header>'
            + '<p class="e-body">' + esc(entry.text || '') + '</p>'
            + '</article>';
        }).join('')
      : '<p class="empty">Complete any Structured Writing Studio, Comprehension RACE/OREO/CER reflection, or Vocabulary Own-It response and drop your saved results file into My Progress to collect entries here.</p>';

    var flEntries = Array.isArray(sum.fluencyProgress) ? sum.fluencyProgress.slice(0, 8) : [];
    var trickyList = Array.isArray(sum.myTrickyWords) ? sum.myTrickyWords.slice(0, 16) : [];
    var fluencyHtml = (flEntries.length || trickyList.length)
      ? ('<section class="entry" data-section="fluency-growth">'
        + '<header class="e-head"><h2>My Fluency Growth &amp; Practice Words</h2></header>'
        + (flEntries.length
          ? ('<ul>' + flEntries.map(function (fl) {
              var bits = [];
              if (fl.coldSec > 0) bits.push('Cold Read: ' + fl.coldSec + 's');
              if (fl.warmSec > 0) bits.push('Warm Read: ' + fl.warmSec + 's');
              if (fl.deltaSec > 0) bits.push('Improved by ' + fl.deltaSec + 's');
              if (Array.isArray(fl.prosodyChecks) && fl.prosodyChecks.length) bits.push('Prosody: ' + fl.prosodyChecks.join(', '));
              return '<li><strong>' + esc(fl.title || 'Read-Along') + ':</strong> ' + esc(bits.join(' · ')) + '</li>';
            }).join('') + '</ul>')
          : '')
        + (trickyList.length
          ? ('<p class="e-body"><strong>Words I Want to Practice:</strong> ' + esc(trickyList.join(', ')) + '</p>')
          : '')
        + '</section>')
      : '';

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>My Reading &amp; Writing Showcase — ' + esc(who) + '</title>'
      + '<style>*,*::before,*::after{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:20px;line-height:1.45}'
      + '.wrap{max-width:820px;margin:0 auto}h1{margin:0 0 4px;font-size:21px;color:#124e45}.sub{margin:0 0 14px;color:#374151;font-size:13px}'
      + '.entry{border:1.5px solid #99b8b0;border-left:5px solid #124e45;border-radius:10px;padding:12px 14px;margin-bottom:12px;break-inside:avoid;page-break-inside:avoid}'
      + '.e-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;margin-bottom:6px;border-bottom:1px solid #d1e0dc;padding-bottom:4px}'
      + '.e-head h2{margin:0;font-size:15px;color:#124e45}.e-meta{font-size:12px;color:#4b5563;font-weight:600}'
      + '.e-body{margin:0;font-size:14px;white-space:pre-wrap}.empty{color:#4b5563;font-style:italic}'
      + '.foot{margin-top:16px;padding-top:8px;border-top:1px solid #cbd5e1;font-size:12px;color:#4b5563}'
      + ':focus-visible{outline:3px solid #000;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.entry,.e-head,.foot{background:Canvas;color:CanvasText;border-color:CanvasText}}'
      + '@media print{body{padding:0}.entry{border-color:#000}}</style></head><body><main class="wrap">'
      + '<h1>My Reading &amp; Writing Showcase &mdash; ' + esc(who) + '</h1>'
      + '<p class="sub">' + esc(entries.length + (entries.length === 1 ? ' saved writing piece' : ' saved writing pieces')) + ' &middot; ' + esc(sum.sessionCount || (sum.snapshot && sum.snapshot.sessionCount) || 0) + ' total practice sessions</p>'
      + fluencyHtml
      + cardsHtml
      + '<p class="foot">Student Reading &amp; Writing Showcase · Zero scripts · Zero accounts · Runs without AI.</p>'
      + '</main></body></html>';
  }

  var api = {
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    WEEKLY_GOAL_OPTIONS: WEEKLY_GOAL_OPTIONS.slice(),
    DEFAULT_WEEKLY_GOAL_MIN: DEFAULT_WEEKLY_GOAL_MIN,
    CERT_CSP: CERT_CSP,
    STRAND_ORDER: STRAND_ORDER.slice(),
    STRAND_DEFS: STRAND_DEFS,
    TRACK_LABELS: TRACK_LABELS,
    MATH_STRAND_ORDER: MATH_STRAND_ORDER.slice(),
    MATH_STRAND_DEFS: MATH_STRAND_DEFS,
    MATH_STEP_META: MATH_STEP_META,
    MATH_TRACK_LABELS: MATH_TRACK_LABELS,
    MATH_DIAG_FRIENDLY: MATH_DIAG_FRIENDLY,
    parseSupportsMap: parseSupportsMap,
    classifyItemStrand: classifyItemStrand,
    classifyMathStrand: classifyMathStrand,
    analyzePlacement: analyzePlacement,
    analyzeMathPlacement: analyzeMathPlacement,
    recommendNextStep: recommendNextStep,
    recommendMathNextStep: recommendMathNextStep,
    computeWeeklyMinutes: computeWeeklyMinutes,
    computeMathWeeklyMinutes: computeMathWeeklyMinutes,
    readDevicePathwaySnapshots: readDevicePathwaySnapshots,
    summarizeMathBackpack: summarizeMathBackpack,
    normalizeDroppedBackpack: normalizeDroppedBackpack,
    isGuidedMathPathwaySession: isGuidedMathPathwaySession,
    LAUNCHPAD_I18N: LAUNCHPAD_I18N,
    getLaunchpadStrings: getLaunchpadStrings,
    PORTFOLIO_LANG_ORDER: PORTFOLIO_LANG_ORDER.slice(),
    listPortfolioLanguages: listPortfolioLanguages,
    getPortfolioStrings: getPortfolioStrings,
    UDL_FEELINGS: UDL_FEELINGS,
    UDL_FOCUS_GOALS: UDL_FOCUS_GOALS,
    detectMilestones: detectMilestones,
    buildCertificateHtml: buildCertificateHtml,
    selectAdaptivePackTargets: selectAdaptivePackTargets,
    selectAdaptiveMathPackTargets: selectAdaptiveMathPackTargets,
    collectGrowthWins: collectGrowthWins,
    buildStudyPlanHtml: buildStudyPlanHtml,
    buildMathStudyPlanHtml: buildMathStudyPlanHtml,
    buildWrittenPortfolioHtml: buildWrittenPortfolioHtml,
    buildMyWordsFlashcardsHtml: buildMyWordsFlashcardsHtml,
    buildMyMathFlashcardsHtml: buildMyMathFlashcardsHtml,
    buildNextPracticeDraft: buildNextPracticeDraft,
    buildProgressSnapshot: buildProgressSnapshot,
    buildUnifiedStudentBackpack: buildUnifiedStudentBackpack,
    buildStudentGrowthSummaryHtml: buildStudentGrowthSummaryHtml,
    CAREGIVER_NOTES_I18N: CAREGIVER_NOTES_I18N,
    parseProgressSnapshot: parseProgressSnapshot,
    parseMathPathwayFile: parseMathPathwayFile,
    parseReadingPathwayFile: parseReadingPathwayFile,
    parseKioskStationBundle: parseKioskStationBundle,
    SNAPSHOT_SCHEMA: SNAPSHOT_SCHEMA,
    BACKPACK_SCHEMA: BACKPACK_SCHEMA,
    VAULT_KEY: VAULT_KEY,
    summarizeSessions: summarizeSessions,
    weeklyPlan: weeklyPlan,
    compactSession: compactSession,
    buildPlainTextSummary: buildPlainTextSummary,
    formatMinutes: formatMinutes,
    initPage: initPage,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) {
    root.AlloPacketMyProgress = api;
    root.AlloPacketsMyProgress = api;
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    var booted = false;
    var boot = function () {
      if (booted) return;
      booted = true;
      var ctrl = initPage(document, window);
      if (ctrl) api._controller = ctrl;
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
