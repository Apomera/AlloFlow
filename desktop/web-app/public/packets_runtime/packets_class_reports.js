// Printable class materials adapted from Packets console e3d893e290.
// Kept separate from the dashboard and its live connection. Each document is self-contained.
(function (root) {
  'use strict';

  function deriveStepsGained(st) {
    if (!st || typeof st !== 'object') return 0;
    if (st.stepsGained != null && isFinite(Number(st.stepsGained))) {
      return Math.max(0, Math.round(Number(st.stepsGained)));
    }
    if (Array.isArray(st.sixWeekSteps)) {
      var pts = [];
      for (var i = 0; i < st.sixWeekSteps.length; i += 1) {
        if (st.sixWeekSteps[i] != null && isFinite(Number(st.sixWeekSteps[i]))) {
          pts.push(Number(st.sixWeekSteps[i]));
        }
      }
      if (pts.length >= 2) {
        return Math.max(0, Math.round(pts[pts.length - 1] - pts[0]));
      }
    }
    if (st.initialStep != null && st.currentStep != null && isFinite(Number(st.initialStep)) && isFinite(Number(st.currentStep))) {
      return Math.max(0, Math.round(Number(st.currentStep) - Number(st.initialStep)));
    }
    return 0;
  }

  function isUnplacedStepValue(val) {
    if (val === 'place' || val == null || val === '') return true;
    var n = Number(val);
    return !Number.isFinite(n) || n < 1;
  }

  var STEP_MILESTONE_LABELS = {
    1: 'Letter Sounds & Listening',
    2: 'Sound Blending & Short Vowels',
    3: 'CVC Word Chaining',
    4: 'Consonant Digraphs',
    5: 'Consonant Blends',
    6: 'Silent-e Long Vowels',
    7: 'Vowel Teams & Spelling',
    8: 'R-Controlled & Complex Patterns',
    9: 'Multisyllabic Syllable Splitting',
    10: 'Prefixes, Suffixes & Roots',
    11: 'PowerUp Morphology Bridge',
    12: 'Academic Syntax & Clauses',
    13: 'Greek & Latin Morphemes',
    14: 'Comprehension Craft',
    15: 'Argument & Evidence Syntax',
    16: 'Cross-Text Synthesis',
  };

  // Match packets_math_pathway_bank.js in this checkout.
  var MATH_STEP_MILESTONE_LABELS = {
    1: "Make-10 & Early Number Jumps",
    2: "Tens, Ones & Place-Value Trading",
    3: "Open Number-Line Addition & Subtraction",
    4: "Three-Digit Place Value & Hundreds Trading",
    5: "Multiplication Arrays & Equal Groups",
    6: "Partial Products & Area Models",
    7: "Unit Fractions & Equivalent Fraction Bars",
    8: "Comparing & Adding Fractions Visually",
    9: "Analog Clocks, Elapsed Time & Fraction Lines",
    10: "Balance-Scale 1- & 2-Step Equations",
    11: "HS RTI 1: Signed Integers & Rational Fractions",
    12: "HS RTI 2: Expressions, Order of Operations & Distributive Property",
    13: "HS RTI 3: Multi-Step Linear Equations",
    14: "HS RTI 4: Slope, Intercepts & Linear Graphing",
    15: "HS RTI 5: Systems of Linear Equations",
    16: "HS RTI 6: Exponents, Radicals & Scientific Notation",
    17: "HS RTI 7: Quadratics, Factoring & Vertex/Roots",
    18: "HS RTI 8: Geometry, Pythagorean Theorem & Right-Triangle Trig",
    19: "HS RTI 9: Data, Statistics & Probability",
    20: "HS RTI 10: SAT / PSAT Math Passport & Problem-Solving Readiness",
  };

  var CERT_I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Reading Milestone Achievement Certificates',
      eyebrow: 'READING MILESTONE CERTIFICATE',
      presentedTo: 'Awarded to',
      coreBadge: 'Core Reading Pathway · Steps 1–10',
      powerUpBadge: 'PowerUp Reading Pathway · Steps 11–16',
      stepLine: function (step, skill) { return 'Reached Step ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Celebrates +1 reading milestone step gained!' : ('Celebrates +' + n + ' reading milestone steps gained!'); },
      steadyLine: 'Celebrates steady effort and active reading growth!',
      dateLbl: 'Date',
      sigLbl: 'Educator Signature',
      footer: 'Informal classroom reading milestone award · Pseudonymous learner code · Offline printable card.',
      mathDocTitle: 'Math Milestone Achievement Certificates',
      mathEyebrow: 'MATH MILESTONE CERTIFICATE',
      mathCoreBadge: 'Core Math CRA Pathway · Steps 1–10',
      mathBridgeBadge: 'Math Bridge Pathway · Steps 11–13',
      mathSecondaryBadge: 'Secondary Math Pathway · Steps 14–17',
      mathGainedLine: function (n) { return n === 1 ? 'Celebrates +1 math milestone step gained!' : ('Celebrates +' + n + ' math milestone steps gained!'); },
      mathSteadyLine: 'Celebrates steady effort and active math growth!',
      mathFooter: 'Informal classroom math milestone award · Pseudonymous learner code · Offline printable card.',
      combinedDocTitle: 'Reading & Math Milestone Achievement Certificates',
      combinedEyebrow: 'READING & MATH MILESTONE CERTIFICATE',
      combinedBadge: 'Reading & Math Pathways · Whole-Child Milestone',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Reading Step ' + rS + ' — ' + rSk + ' · Math Step ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? 'Celebrates +1 reading & math milestone step gained!' : ('Celebrates +' + n + ' reading & math milestone steps gained!'); },
      combinedSteadyLine: 'Celebrates steady effort and active reading & math growth!',
      combinedFooter: 'Informal classroom reading & math milestone award · Pseudonymous learner code · Offline printable card.',
    },
    es: {
      dir: 'ltr',
      docTitle: 'Certificados de Logro en Lectura',
      eyebrow: 'CERTIFICADO DE LOGRO EN LECTURA',
      presentedTo: 'Otorgado a',
      coreBadge: 'Ruta Base de Lectura · Pasos 1–10',
      powerUpBadge: 'Ruta PowerUp de Lectura · Pasos 11–16',
      stepLine: function (step, skill) { return 'Alcanzó el Paso ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de lectura alcanzado!' : ('¡Celebra +' + n + ' pasos de lectura alcanzados!'); },
      steadyLine: '¡Celebra el esfuerzo constante y el progreso en lectura!',
      dateLbl: 'Fecha',
      sigLbl: 'Firma del docente',
      footer: 'Reconocimiento informal de lectura en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
      mathDocTitle: 'Certificados de Logro en Matemáticas',
      mathEyebrow: 'CERTIFICADO DE LOGRO EN MATEMÁTICAS',
      mathCoreBadge: 'Ruta Base de Matemáticas CRA · Pasos 1–10',
      mathBridgeBadge: 'Ruta Puente de Matemáticas · Pasos 11–13',
      mathSecondaryBadge: 'Ruta Secundaria de Matemáticas · Pasos 14–17',
      mathGainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de matemáticas alcanzado!' : ('¡Celebra +' + n + ' pasos de matemáticas alcanzados!'); },
      mathSteadyLine: '¡Celebra el esfuerzo constante y el progreso en matemáticas!',
      mathFooter: 'Reconocimiento informal de matemáticas en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
      combinedDocTitle: 'Certificados de Logro en Lectura y Matemáticas',
      combinedEyebrow: 'CERTIFICADO DE LOGRO EN LECTURA Y MATEMÁTICAS',
      combinedBadge: 'Rutas de Lectura y Matemáticas · Logro Integral',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Lectura Paso ' + rS + ' — ' + rSk + ' · Matemáticas Paso ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de logro alcanzado!' : ('¡Celebra +' + n + ' pasos de logro alcanzados!'); },
      combinedSteadyLine: '¡Celebra el esfuerzo constante en lectura y matemáticas!',
      combinedFooter: 'Reconocimiento informal de lectura y matemáticas en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
    },
    fr: {
      dir: 'ltr',
      docTitle: 'Certificats de réussite en lecture',
      eyebrow: 'CERTIFICAT DE RÉUSSITE EN LECTURE',
      presentedTo: 'Décerné à',
      coreBadge: 'Parcours fondamental · Étapes 1–10',
      powerUpBadge: 'Parcours PowerUp · Étapes 11–16',
      stepLine: function (step, skill) { return 'A atteint l\'étape ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de lecture franchie !' : ('Célèbre +' + n + ' étapes de lecture franchies !'); },
      steadyLine: 'Célèbre un effort régulier et des progrès constants en lecture !',
      dateLbl: 'Date',
      sigLbl: 'Signature de l\'enseignant(e)',
      footer: 'Félicitations informelles de lecture en classe · Code pseudonyme · Carte imprimable hors ligne.',
      mathDocTitle: 'Certificats de réussite en mathématiques',
      mathEyebrow: 'CERTIFICAT DE RÉUSSITE EN MATHÉMATIQUES',
      mathCoreBadge: 'Parcours fondamental Math CRA · Étapes 1–10',
      mathBridgeBadge: 'Parcours Passerelle Math · Étapes 11–13',
      mathSecondaryBadge: 'Parcours Secondaire Math · Étapes 14–17',
      mathGainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de mathématiques franchie !' : ('Célèbre +' + n + ' étapes de mathématiques franchies !'); },
      mathSteadyLine: 'Célèbre un effort régulier et des progrès constants en mathématiques !',
      mathFooter: 'Félicitations informelles de mathématiques en classe · Code pseudonyme · Carte imprimable hors ligne.',
      combinedDocTitle: 'Certificats de réussite en lecture et mathématiques',
      combinedEyebrow: 'CERTIFICAT DE RÉUSSITE EN LECTURE ET MATHÉMATIQUES',
      combinedBadge: 'Parcours Lecture et Mathématiques · Étape globale',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Lecture Étape ' + rS + ' — ' + rSk + ' · Math Étape ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de progression franchie !' : ('Célèbre +' + n + ' étapes de progression franchies !'); },
      combinedSteadyLine: 'Célèbre des progrès constants en lecture et mathématiques !',
      combinedFooter: 'Félicitations informelles en classe · Code pseudonyme · Carte imprimable hors ligne.',
    },
    zh: {
      dir: 'ltr',
      docTitle: '阅读里程碑成就证书',
      eyebrow: '阅读里程碑成就证书',
      presentedTo: '特此表彰',
      coreBadge: '基础阅读路径 · 第 1–10 阶',
      powerUpBadge: 'PowerUp 进阶阅读 · 第 11–16 阶',
      stepLine: function (step, skill) { return '达到第 ' + step + ' 阶 — ' + skill; },
      gainedLine: function (n) { return '祝贺阅读能力提升 +' + n + ' 阶！'; },
      steadyLine: '祝贺持续努力与稳步阅读成长！',
      dateLbl: '日期',
      sigLbl: '教师签名',
      footer: '课堂非正式阅读进步表彰 · 化名学习编号 · 离线可打印奖状。',
      mathDocTitle: '数学里程碑成就证书',
      mathEyebrow: '数学里程碑成就证书',
      mathCoreBadge: '基础数学 CRA 路径 · 第 1–10 阶',
      mathBridgeBadge: '数学进阶衔接路径 · 第 11–13 阶',
      mathSecondaryBadge: '中学数学路径 · 第 14–17 阶',
      mathGainedLine: function (n) { return '祝贺数学能力提升 +' + n + ' 阶！'; },
      mathSteadyLine: '祝贺持续努力与稳步数学成长！',
      mathFooter: '课堂非正式数学进步表彰 · 化名学习编号 · 离线可打印奖状。',
      combinedDocTitle: '阅读与数学里程碑成就证书',
      combinedEyebrow: '阅读与数学里程碑成就证书',
      combinedBadge: '阅读与数学综合路径 · 全面成长',
      combinedStepLine: function (rS, rSk, mS, mSk) { return '阅读第 ' + rS + ' 阶 — ' + rSk + ' · 数学第 ' + mS + ' 阶 — ' + mSk; },
      combinedGainedLine: function (n) { return '祝贺阅读与数学累计提升 +' + n + ' 阶！'; },
      combinedSteadyLine: '祝贺阅读与数学的持续努力与稳步成长！',
      combinedFooter: '课堂非正式综合进步表彰 · 化名学习编号 · 离线可打印奖状。',
    },
    ar: {
      dir: 'rtl',
      docTitle: 'شهادات إنجاز مراحل القراءة',
      eyebrow: 'شهادة إنجاز في القراءة',
      presentedTo: 'تُمنح إلى',
      coreBadge: 'المسار الأساسي للقراءة · الخطوات 1–10',
      powerUpBadge: 'مسار PowerUp المتقدم · الخطوات 11–16',
      stepLine: function (step, skill) { return 'بلغ الخطوة ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في مسار القراءة!'; },
      steadyLine: 'احتفاءً بالجهد المستمر والتقدّم النشط في القراءة!',
      dateLbl: 'التاريخ',
      sigLbl: 'توقيع المعلم',
      footer: 'شهادة تشجيعية غير رسمية للقراءة الصفية · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
      mathDocTitle: 'شهادات إنجاز مراحل الرياضيات',
      mathEyebrow: 'شهادة إنجاز في الرياضيات',
      mathCoreBadge: 'المسار الأساسي للرياضيات CRA · الخطوات 1–10',
      mathBridgeBadge: 'المسار الانتقالي للرياضيات · الخطوات 11–13',
      mathSecondaryBadge: 'المسار الثانوي للرياضيات · الخطوات 14–17',
      mathGainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في مسار الرياضيات!'; },
      mathSteadyLine: 'احتفاءً بالجهد المستمر والتقدّم النشط في الرياضيات!',
      mathFooter: 'شهادة تشجيعية غير رسمية للرياضيات الصفية · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
      combinedDocTitle: 'شهادات إنجاز القراءة والرياضيات',
      combinedEyebrow: 'شهادة إنجاز في القراءة والرياضيات',
      combinedBadge: 'مسارا القراءة والرياضيات · إنجاز شامل',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'القراءة الخطوة ' + rS + ' — ' + rSk + ' · الرياضيات الخطوة ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في القراءة والرياضيات!'; },
      combinedSteadyLine: 'احتفاءً بالجهد المستمر في القراءة والرياضيات!',
      combinedFooter: 'شهادة تشجيعية غير رسمية في الصف · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
    },
    vi: {
      dir: 'ltr',
      docTitle: 'Giấy khen cột mốc đọc hiểu',
      eyebrow: 'GIẤY KHEN CỘT MỐC ĐỌC',
      presentedTo: 'Trao tặng cho',
      coreBadge: 'Lộ trình đọc nền tảng · Bước 1–10',
      powerUpBadge: 'Lộ trình đọc PowerUp · Bước 11–16',
      stepLine: function (step, skill) { return 'Đã đạt Bước ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước đọc!'; },
      steadyLine: 'Chúc mừng sự nỗ lực bền bỉ và tiến bộ đọc hiểu!',
      dateLbl: 'Ngày',
      sigLbl: 'Chữ ký giáo viên',
      footer: 'Ghi nhận khích lệ đọc trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
      mathDocTitle: 'Giấy khen cột mốc toán học',
      mathEyebrow: 'GIẤY KHEN CỘT MỐC TOÁN HỌC',
      mathCoreBadge: 'Lộ trình Toán CRA nền tảng · Bước 1–10',
      mathBridgeBadge: 'Lộ trình Toán chuyển tiếp · Bước 11–13',
      mathSecondaryBadge: 'Lộ trình Toán trung học · Bước 14–17',
      mathGainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước toán học!'; },
      mathSteadyLine: 'Chúc mừng sự nỗ lực bền bỉ và tiến bộ toán học!',
      mathFooter: 'Ghi nhận khích lệ toán học trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
      combinedDocTitle: 'Giấy khen cột mốc Đọc & Toán',
      combinedEyebrow: 'GIẤY KHEN CỘT MỐC ĐỌC & TOÁN',
      combinedBadge: 'Lộ trình Đọc & Toán · Cột mốc toàn diện',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Đọc Bước ' + rS + ' — ' + rSk + ' · Toán Bước ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước Đọc & Toán!'; },
      combinedSteadyLine: 'Chúc mừng sự tiến bộ đều đặn ở cả Đọc và Toán!',
      combinedFooter: 'Ghi nhận khích lệ trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
    },
    pt: {
      dir: 'ltr',
      docTitle: 'Certificados de Conquista em Leitura',
      eyebrow: 'CERTIFICADO DE CONQUISTA EM LEITURA',
      presentedTo: 'Concedido a',
      coreBadge: 'Trilha Base de Leitura · Etapas 1–10',
      powerUpBadge: 'Trilha PowerUp de Leitura · Etapas 11–16',
      stepLine: function (step, skill) { return 'Alcançou a Etapa ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa de leitura conquistada!' : ('Comemora +' + n + ' etapas de leitura conquistadas!'); },
      steadyLine: 'Comemora o esforço constante e o progresso na leitura!',
      dateLbl: 'Data',
      sigLbl: 'Assinatura do(a) professor(a)',
      footer: 'Reconhecimento informal de leitura em sala · Código pseudônimo · Cartão imprimível offline.',
      mathDocTitle: 'Certificados de Conquista em Matemática',
      mathEyebrow: 'CERTIFICADO DE CONQUISTA EM MATEMÁTICA',
      mathCoreBadge: 'Trilha Base de Matemática CRA · Etapas 1–10',
      mathBridgeBadge: 'Trilha Ponte de Matemática · Etapas 11–13',
      mathSecondaryBadge: 'Trilha Secundária de Matemática · Etapas 14–17',
      mathGainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa de matemática conquistada!' : ('Comemora +' + n + ' etapas de matemática conquistadas!'); },
      mathSteadyLine: 'Comemora o esforço constante e o progresso na matemática!',
      mathFooter: 'Reconhecimento informal de matemática em sala · Código pseudônimo · Cartão imprimível offline.',
      combinedDocTitle: 'Certificados de Conquista em Leitura e Matemática',
      combinedEyebrow: 'CERTIFICADO DE CONQUISTA EM LEITURA E MATEMÁTICA',
      combinedBadge: 'Trilhas de Leitura e Matemática · Conquista Integral',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Leitura Etapa ' + rS + ' — ' + rSk + ' · Matemática Etapa ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa conquistada!' : ('Comemora +' + n + ' etapas conquistadas!'); },
      combinedSteadyLine: 'Comemora o esforço constante em leitura e matemática!',
      combinedFooter: 'Reconhecimento informal em sala · Código pseudônimo · Cartão imprimível offline.',
    },
  };

  function normalizeCertLang(raw) {
    var code = String(raw || 'en').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(CERT_I18N, code) ? code : 'en';
  }

  function buildMilestoneCertificatesDocument(studentsList, opts) {
    var lang = normalizeCertLang(opts && opts.lang);
    var i18n = CERT_I18N[lang];
    var dateStr = String((opts && opts.date) || new Date().toISOString().slice(0, 10));
    var className = cleanSingleLine((opts && opts.className) || '', 96);
    var defaultDom = (opts && (opts.domain === 'math' || opts.domain === 'combined' || opts.domain === 'reading')) ? opts.domain : '';
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var list = Array.isArray(studentsList) ? studentsList.filter(Boolean) : [];
    var seenDomains = Object.create(null);
    var cards = list.map(function (st) {
      var stDom = (st.domain === 'math' || st.domain === 'combined' || st.domain === 'reading')
        ? st.domain
        : (defaultDom || 'reading');
      seenDomains[stDom] = true;
      var gained = deriveStepsGained(st);
      var eyebrowText = i18n.eyebrow;
      var badgeText = i18n.coreBadge;
      var badgeCls = 'cert-badge is-core';
      var stepLineText = '';
      var celebLine = '';
      var footText = i18n.footer;
      if (stDom === 'math') {
        var mStep = Math.max(1, Math.min(20, Math.round(Number(st.mathStep || st.currentStep || st.step) || 1)));
        var mSkill = MATH_STEP_MILESTONE_LABELS[mStep] || ('Step ' + mStep);
        eyebrowText = i18n.mathEyebrow;
        badgeText = mStep >= 14 ? i18n.mathSecondaryBadge : (mStep >= 11 ? i18n.mathBridgeBadge : i18n.mathCoreBadge);
        badgeCls = mStep >= 11 ? 'cert-badge is-powerup' : 'cert-badge is-core';
        stepLineText = i18n.stepLine(mStep, mSkill);
        celebLine = gained > 0 ? i18n.mathGainedLine(gained) : i18n.mathSteadyLine;
        footText = i18n.mathFooter;
      } else if (stDom === 'combined') {
        var rStepC = Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep || st.step) || 1)));
        var mStepC = Math.max(1, Math.min(20, Math.round(Number(st.mathStep || st.currentStep || st.step) || 1)));
        var rSkillC = STEP_MILESTONE_LABELS[rStepC] || ('Step ' + rStepC);
        var mSkillC = MATH_STEP_MILESTONE_LABELS[mStepC] || ('Step ' + mStepC);
        eyebrowText = i18n.combinedEyebrow;
        badgeText = i18n.combinedBadge;
        badgeCls = (rStepC >= 11 || mStepC >= 11) ? 'cert-badge is-powerup' : 'cert-badge is-core';
        stepLineText = i18n.combinedStepLine(rStepC, rSkillC, mStepC, mSkillC);
        celebLine = gained > 0 ? i18n.combinedGainedLine(gained) : i18n.combinedSteadyLine;
        footText = i18n.combinedFooter;
      } else {
        var curStep = Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep || st.step) || 1)));
        var isPowerUp = curStep >= 11;
        var skill = STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep);
        badgeText = isPowerUp ? i18n.powerUpBadge : i18n.coreBadge;
        badgeCls = isPowerUp ? 'cert-badge is-powerup' : 'cert-badge is-core';
        stepLineText = i18n.stepLine(curStep, skill);
        celebLine = gained > 0 ? i18n.gainedLine(gained) : i18n.steadyLine;
      }
      var learnerName = cleanSingleLine(st.displayAlias || st.code || 'Learner', 64);
      var classLine = className ? ('<div class="cert-class"><bdi>' + escH(className) + '</bdi></div>') : '';
      return [
        '<article class="cert-card" data-cert-student="' + escH(st.code || learnerName) + '" data-cert-domain="' + escH(stDom) + '">',
        '<div class="cert-frame">',
        '<div class="cert-inner">',
        '<div class="cert-eyebrow">' + escH(eyebrowText) + '</div>',
        '<div class="' + badgeCls + '">' + escH(badgeText) + '</div>',
        '<p class="cert-label">' + escH(i18n.presentedTo) + '</p>',
        '<h1 class="cert-name"><bdi>' + escH(learnerName) + '</bdi></h1>',
        classLine,
        '<p class="cert-step">' + escH(stepLineText) + '</p>',
        '<p class="cert-celeb">' + escH(celebLine) + '</p>',
        '<div class="cert-sigs">',
        '<div class="cert-sig"><div class="cert-sig-val">' + escH(dateStr) + '</div><div class="cert-sig-line">' + escH(i18n.dateLbl) + '</div></div>',
        '<div class="cert-sig"><div class="cert-sig-val">&nbsp;</div><div class="cert-sig-line">' + escH(i18n.sigLbl) + '</div></div>',
        '</div>',
        '<footer class="cert-foot">' + escH(footText) + '</footer>',
        '</div></div></article>',
      ].join('\n');
    }).join('\n');

    var hasMathCert = Boolean(seenDomains.math || defaultDom === 'math');
    var hasReadCert = Boolean(seenDomains.reading || defaultDom === 'reading');
    var hasCombCert = Boolean(seenDomains.combined || defaultDom === 'combined' || (hasMathCert && hasReadCert));
    var resolvedDocTitle = hasCombCert ? i18n.combinedDocTitle : (hasMathCert && !hasReadCert ? i18n.mathDocTitle : i18n.docTitle);

    return [
      '<!doctype html><html lang="' + lang + '" dir="' + i18n.dir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
      '<title>' + escH(resolvedDocTitle) + '</title>',
      '<style>',
      '@page{size:landscape;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:1rem;font-family:Georgia,"Times New Roman",serif;background:#f8fafc;color:#0f172a}',
      '.cert-card{max-width:960px;margin:0 auto 1.5rem;background:#ffffff;page-break-after:always;break-after:page}',
      '.cert-card:last-child{page-break-after:auto;break-after:auto;margin-bottom:0}',
      '.cert-frame{border:6px solid #1e3a8a;border-radius:14px;padding:10px;background:#fffdf7}',
      '.cert-inner{border:2.5px dashed #d97706;border-radius:8px;padding:2rem 2.5rem;text-align:center}',
      '.cert-eyebrow{font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.14em;color:#b45309;margin-bottom:.75rem}',
      '.cert-badge{display:inline-block;font-family:system-ui,-apple-system,sans-serif;font-size:.9rem;font-weight:700;padding:.35rem 1rem;border-radius:999px;margin-bottom:1.1rem}',
      '.cert-badge.is-core{background:#e0e7ff;color:#1e3a8a;border:1px solid #818cf8}',
      '.cert-badge.is-powerup{background:#d1fae5;color:#065f46;border:1px solid #34d399}',
      '.cert-label{font-size:1.05rem;color:#475569;margin:.25rem 0}',
      '.cert-name{font-size:2.45rem;margin:.35rem 0 .4rem;color:#0f172a;letter-spacing:.02em}',
      '.cert-class{font-family:system-ui,-apple-system,sans-serif;font-size:.95rem;color:#475569;margin-bottom:.75rem}',
      '.cert-step{font-family:system-ui,-apple-system,sans-serif;font-size:1.25rem;font-weight:700;color:#1e3a8a;margin:.75rem 0 .35rem}',
      '.cert-celeb{font-size:1.1rem;color:#0f766e;margin:.25rem 0 1.75rem}',
      '.cert-sigs{display:flex;justify-content:space-around;gap:2.5rem;margin:1.75rem auto 1.25rem;max-width:680px}',
      '.cert-sig{flex:1;min-width:180px}',
      '.cert-sig-val{font-family:system-ui,-apple-system,sans-serif;font-size:1rem;min-height:1.4rem;color:#0f172a}',
      '.cert-sig-line{border-top:1.5px solid #475569;padding-top:.35rem;font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;color:#475569}',
      '.cert-foot{font-family:system-ui,-apple-system,sans-serif;font-size:.78rem;color:#64748b;margin-top:1rem}',
      '@media print{body{padding:0;background:#ffffff}.cert-card{max-width:none;margin:0}}',
      '</style></head><body>',
      cards,
      '</body></html>',
    ].join('\n');
  }

  function cleanSingleLine(value, maxLen) {
    return String(value == null ? '' : value)
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 140);
  }

  function buildLearnerMtssBriefHtml(st, opts) {
    var o = opts || {};
    var student = st && typeof st === 'object' ? st : {};
    function esc(v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    var dom = student.domain || o.domain || 'reading';
    var domLabel = dom === 'math' ? 'Math (K–12 CRA)' : (dom === 'combined' ? 'Reading & Math (Whole-Child)' : 'Reading (Structured Literacy)');
    var rRaw = student.readingStep != null ? student.readingStep : (dom !== 'math' ? student.currentStep : null);
    var mRaw = student.mathStep != null ? student.mathStep : (dom === 'math' ? student.currentStep : null);
    var rUnp = Boolean(student.unplaced === true && isUnplacedStepValue(rRaw)) || isUnplacedStepValue(rRaw);
    var mUnp = Boolean(student.unplaced === true && isUnplacedStepValue(mRaw)) || isUnplacedStepValue(mRaw);
    var isUnplaced = dom === 'combined' ? (rUnp && mUnp) : (dom === 'math' ? mUnp : rUnp);
    var stepLine = isUnplaced
      ? 'Quick Placement Pending (Day-1 Getting Started)'
      : (dom === 'combined'
        ? ('Reading ' + (rUnp ? 'Quick Placement Pending' : ('Step ' + Math.round(Number(rRaw))))
          + ' · Math ' + (mUnp ? 'Quick Placement Pending' : ('Step ' + Math.round(Number(mRaw)))))
        : ('Step ' + Math.round(Number(dom === 'math' ? mRaw : rRaw))));
    var labels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'];
    var minsArr = Array.isArray(o.minutesSeries) ? o.minutesSeries : (Array.isArray(student.sixWeekMinutes) ? student.sixWeekMinutes : []);
    var stepsArr = Array.isArray(o.stepSeries) ? o.stepSeries : (Array.isArray(student.sixWeekSteps) ? student.sixWeekSteps : []);
    var masteryArr = Array.isArray(o.mathMasterySeries) ? o.mathMasterySeries : (Array.isArray(student.sixWeekMasteryPct) ? student.sixWeekMasteryPct : []);
    var wcpmArr = Array.isArray(o.wcpmSeries) ? o.wcpmSeries : (Array.isArray(student.sixWeekWcpm) ? student.sixWeekWcpm : []);
    var rowsHtml = labels.map(function (wk, idx) {
      var stpV = !isUnplacedStepValue(stepsArr[idx]) ? ('Step ' + Math.round(Number(stepsArr[idx]))) : '—';
      var minV = minsArr[idx] != null ? (minsArr[idx] + ' min') : '—';
      var masV = masteryArr[idx] != null ? (masteryArr[idx] + '%') : '—';
      var wcV = wcpmArr[idx] != null ? (wcpmArr[idx] + ' WCPM') : '—';
      var extraTd = dom === 'combined'
        ? ('<td>' + esc(masV) + '</td><td>' + esc(wcV) + '</td>')
        : (dom === 'math' ? ('<td>' + esc(masV) + '</td>') : ('<td>' + esc(wcV) + '</td>'));
      return '<tr><td>' + esc(wk) + '</td><td>' + esc(stpV) + '</td><td>' + esc(minV) + '</td>' + extraTd + '</tr>';
    }).join('\n');
    var alerts = Array.isArray(student.needsTeacherAlerts) ? student.needsTeacherAlerts : [];
    var alertHtml = alerts.length
      ? ('<ul>' + alerts.map(function (a) {
        var alStepTxt = isUnplacedStepValue(a && a.step) ? 'Check-In' : ('Step ' + Math.round(Number(a.step)));
        return '<li><strong>' + esc(alStepTxt) + ' — ' + esc((a && (a.skillName || a.skillCode)) || 'Skill Check-In') + '</strong>'
          + (a && a.studioLabel ? (' (Recommended 5-min DI: ' + esc(a.studioLabel) + ')') : '') + '</li>';
      }).join('') + '</ul>')
      : '<p>No active 5-minute teacher check-in alerts right now.</p>';
    var metricHeaders = dom === 'combined'
      ? '<th>First-Try CRA %</th><th>Oral WCPM</th>'
      : (dom === 'math' ? '<th>First-Try CRA %</th>' : '<th>Oral WCPM</th>');
    var today = esc(o.generatedDate || new Date().toISOString().slice(0, 10));
    var trendSummary = o.trendSummary
      ? ('<p><strong>RTI Trend Summary:</strong> ' + esc(o.trendSummary) + '</p>')
      : (isUnplaced ? '<p><strong>Day-1 Getting Started:</strong> Quick Placement Pending — weekly trend tracking begins after the first session.</p>' : '');
    var usageLabel = student.usageStatus === 'met'
      ? 'Goal met'
      : (student.usageStatus === 'day1_ready' || isUnplaced
        ? 'Day-1 Ready'
        : (student.usageStatus === 'on_track' ? 'On track' : 'Needs minutes'));
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
      '<title>MTSS / IEP Progress Brief — ' + esc(student.displayAlias || student.code || 'Learner') + '</title>',
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:1.5rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}h1{font-size:1.35rem;margin:0 0 .25rem}h2{font-size:1.05rem;margin:1.25rem 0 .4rem;border-bottom:1px solid #cbd5e1;padding-bottom:.2rem}.meta-sub{color:#475569;margin:0}.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.6rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:.75rem;margin:.8rem 0}.meta div{font-size:.9rem}.meta strong{display:block;font-size:.75rem;color:#475569;text-transform:uppercase;letter-spacing:.03em}table{width:100%;border-collapse:collapse;margin:.5rem 0}th,td{border:1px solid #cbd5e1;padding:.4rem .55rem;text-align:left;font-size:.88rem}th{background:#f1f5f9}.foot{margin-top:1.5rem;font-size:.8rem;color:#475569;border-top:1px solid #e2e8f0;padding-top:.6rem}@media print{body{margin:.5rem auto}}</style>',
      '</head><body>',
      '<h1>Individual Learner MTSS / IEP Progress Brief</h1>',
      '<p class="meta-sub">Generated ' + today + ' · Learner Code: <strong>' + esc(student.displayAlias || student.code || 'Learner') + '</strong> · ' + esc(domLabel) + '</p>',
      '<div class="meta">',
      '<div><strong>Current Milestone</strong>' + esc(stepLine) + '</div>',
      '<div><strong>Weekly Practice</strong>' + esc(student.weeklyMinutes || 0) + ' / ' + esc(student.weeklyGoalMin || 45) + ' min (' + esc(usageLabel) + ')</div>',
      '<div><strong>First-Try Accuracy</strong>' + esc(student.firstTryPct != null ? (student.firstTryPct + '%') : '—') + '</div>',
      (dom !== 'math' ? ('<div><strong>Latest Oral Fluency</strong>' + esc(student.latestWcpm != null ? (student.latestWcpm + ' WCPM') : '—') + '</div>') : ''),
      '</div>',
      trendSummary,
      '<h2>6-Week Progress Monitoring Data</h2>',
      '<table><thead><tr><th>Week</th><th>Milestone</th><th>Active Minutes</th>' + metricHeaders + '</tr></thead><tbody>',
      rowsHtml,
      '</tbody></table>',
      '<h2>Active 5-Minute Direct Instruction Queue</h2>',
      alertHtml,
      '<p class="foot">Pseudonymous learner code only (zero PII). Informal classroom practice monitoring data from the Guided Pathway — not a standardized test or formal diagnostic evaluation. Works completely offline.</p>',
      '</body></html>',
    ].join('\n');
  }

  var PARENT_QR_I18N = {
    en: {
      dir: 'ltr',
      name: 'English',
      docTitle: 'Parent & Caregiver Take-Home QR Practice Sheet',
      headerSub: 'Cut along dashed lines and send each family only their child\u2019s code card (code names only — never legal names).',
      cardHeading: 'At-Home Practice Card',
      codeLabel: 'Student Code',
      readingLabel: 'Reading Pathway',
      mathLabel: 'Math Pathway',
      placeLabel: 'Quick Placement (Day 1)',
      stepLabel: function (n) { return 'Step ' + n; },
      stepsHeading: '3 Easy Steps at Home',
      steps: [
        'Point your phone or tablet camera at the square code',
        'Tap the link — no login needed',
        'Practice 10\u201315 calm minutes',
      ],
      trustBadge: 'No account \u00b7 No password \u00b7 No login \u00b7 Works offline',
    },
    es: {
      dir: 'ltr',
      name: 'Espa\u00f1ol',
      docTitle: 'Hoja de C\u00f3digos QR para Practicar en Casa',
      headerSub: 'Recorte por las l\u00edneas punteadas y entregue a cada familia solo la tarjeta con el c\u00f3digo de su estudiante.',
      cardHeading: 'Tarjeta de Pr\u00e1ctica en Casa',
      codeLabel: 'C\u00f3digo del estudiante',
      readingLabel: 'Ruta de Lectura',
      mathLabel: 'Ruta de Matem\u00e1ticas',
      placeLabel: 'Ubicaci\u00f3n R\u00e1pida (D\u00eda 1)',
      stepLabel: function (n) { return 'Paso ' + n; },
      stepsHeading: '3 pasos sencillos en casa',
      steps: [
        'Apunte la c\u00e1mara de su tel\u00e9fono o tableta al c\u00f3digo cuadrado',
        'Toque el enlace — no necesita iniciar sesi\u00f3n',
        'Practiquen 10 a 15 minutos con calma',
      ],
      trustBadge: 'Sin cuenta \u00b7 Sin contrase\u00f1a \u00b7 Sin inicio de sesi\u00f3n \u00b7 Funciona sin internet',
    },
    zh: {
      dir: 'ltr',
      name: '\u4e2d\u6587',
      docTitle: '\u5bb6\u5ead\u626b\u7801\u7ec3\u4e60\u5361\u7247',
      headerSub: '\u6cbf\u865a\u7ebf\u526a\u5f00\uff0c\u4ec5\u5c06\u5bf9\u5e94\u5b66\u751f\u4ee3\u53f7\u7684\u5361\u7247\u4ea4\u7ed9\u5bb6\u957f\u3002',
      cardHeading: '\u5bb6\u5ead\u7ec3\u4e60\u5361\u7247',
      codeLabel: '\u5b66\u751f\u4ee3\u53f7',
      readingLabel: '\u9605\u8bfb\u5b66\u4e60\u8def\u5f84',
      mathLabel: '\u6570\u5b66\u5b66\u4e60\u8def\u5f84',
      placeLabel: '\u7b2c\u4e00\u5929\u5feb\u901f\u8d77\u70b9\u5b9a\u4f4d',
      stepLabel: function (n) { return '\u7b2c ' + n + ' \u6b65'; },
      stepsHeading: '\u5728\u5bb6\u8f7b\u677e 3 \u6b65\u5f00\u59cb',
      steps: [
        '\u7528\u624b\u673a\u6216\u5e73\u677f\u7535\u8111\u7684\u76f8\u673a\u5bf9\u51c6\u65b9\u5f62\u4e8c\u7ef4\u7801',
        '\u70b9\u51fb\u51fa\u73b0\u7684\u94fe\u63a5 — \u65e0\u9700\u767b\u5f55\u8d26\u53f7',
        '\u6bcf\u5929\u8f7b\u677e\u7ec3\u4e60 10\u201315 \u5206\u949f',
      ],
      trustBadge: '\u65e0\u9700\u8d26\u53f7 \u00b7 \u65e0\u9700\u5bc6\u7801 \u00b7 \u65e0\u9700\u767b\u5f55 \u00b7 \u79bb\u7ebf\u53ef\u7528',
    },
    vi: {
      dir: 'ltr',
      name: 'Ti\u1ebfng Vi\u1ec7t',
      docTitle: 'Phi\u1ebfu M\u00e3 QR Luy\u1ec7n T\u1eadp T\u1ea1i Nh\u00e0 Cho Gia \u0110\u00ecnh',
      headerSub: 'C\u1eaft theo \u0111\u01b0\u1eddng n\u00e9t \u0111\u1ee9t v\u00e0 ch\u1ec9 g\u1eedi cho m\u1ed7i gia \u0111\u00ecnh th\u1ebb c\u00f3 m\u00e3 c\u1ee7a h\u1ecdc sinh.',
      cardHeading: 'Th\u1ebb Luy\u1ec7n T\u1eadp T\u1ea1i Nh\u00e0',
      codeLabel: 'M\u00e3 h\u1ecdc sinh',
      readingLabel: 'L\u1ed9 Tr\u00ecnh \u0110\u1ecdc',
      mathLabel: 'L\u1ed9 Tr\u00ecnh To\u00e1n',
      placeLabel: 'X\u1ebfp Nhanh B\u01b0\u1edbc \u0110\u1ea7u (Ng\u00e0y 1)',
      stepLabel: function (n) { return 'B\u01b0\u1edbc ' + n; },
      stepsHeading: '3 b\u01b0\u1edbc \u0111\u01a1n gi\u1ea3n t\u1ea1i nh\u00e0',
      steps: [
        'H\u01b0\u1edbng m\u00e1y \u1ea3nh \u0111i\u1ec7n tho\u1ea1i ho\u1eb7c m\u00e1y t\u00ednh b\u1ea3ng v\u00e0o m\u00e3 \u00f4 vu\u00f4ng',
        'Ch\u1ea1m v\u00e0o \u0111\u01b0\u1eddng d\u1eabn — kh\u00f4ng c\u1ea7n \u0111\u0103ng nh\u1eadp',
        'Luy\u1ec7n t\u1eadp nh\u1eb9 nh\u00e0ng 10\u201315 ph\u00fat',
      ],
      trustBadge: 'Kh\u00f4ng c\u1ea7n t\u00e0i kho\u1ea3n \u00b7 Kh\u00f4ng m\u1eadt kh\u1ea9u \u00b7 Kh\u00f4ng \u0111\u0103ng nh\u1eadp \u00b7 D\u00f9ng ngo\u1ea1i tuy\u1ebfn',
    },
    ar: {
      dir: 'rtl',
      name: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
      docTitle: '\u0648\u0631\u0642\u0629 \u0631\u0645\u0648\u0632 QR \u0644\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u0646\u0632\u0644\u064a \u0644\u0644\u0623\u0633\u0631',
      headerSub: '\u0642\u064f\u0635\u0651 \u0639\u0644\u0649 \u0627\u0644\u062e\u0637\u0648\u0637 \u0627\u0644\u0645\u062a\u0642\u0637\u0639\u0629 \u0648\u0623\u0631\u0633\u0644 \u0644\u0643\u0644 \u0623\u0633\u0631\u0629 \u0628\u0637\u0627\u0642\u0629 \u0631\u0645\u0632 \u0637\u0641\u0644\u0647\u0627 \u0641\u0642\u0637.',
      cardHeading: '\u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u0646\u0632\u0644\u064a',
      codeLabel: '\u0631\u0645\u0632 \u0627\u0644\u0637\u0627\u0644\u0628',
      readingLabel: '\u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0631\u0627\u0621\u0629',
      mathLabel: '\u0645\u0633\u0627\u0631 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a',
      placeLabel: '\u062a\u062d\u062f\u064a\u062f \u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u0633\u0631\u064a\u0639 (\u0627\u0644\u064a\u0648\u0645 \u0627\u0644\u0623\u0648\u0644)',
      stepLabel: function (n) { return '\u0627\u0644\u062e\u0637\u0648\u0629 ' + n; },
      stepsHeading: '3 \u062e\u0637\u0648\u0627\u062a \u0633\u0647\u0644\u0629 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644',
      steps: [
        '\u0648\u062c\u0651\u0647 \u0643\u0627\u0645\u064a\u0631\u0627 \u0627\u0644\u0647\u0627\u062a\u0641 \u0623\u0648 \u0627\u0644\u062c\u0647\u0627\u0632 \u0627\u0644\u0644\u0648\u062d\u064a \u0646\u062d\u0648 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0631\u0628\u0639',
        '\u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0627\u0644\u0631\u0627\u0628\u0637 — \u0644\u0627 \u062d\u0627\u062c\u0629 \u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644',
        '\u062a\u062f\u0631\u0651\u0628 \u0628\u0647\u062f\u0648\u0621 \u0644\u0645\u062f\u0629 10 \u0625\u0644\u0649 15 \u062f\u0642\u064a\u0642\u0629',
      ],
      trustBadge: '\u0628\u0644\u0627 \u062d\u0633\u0627\u0628 \u00b7 \u0628\u0644\u0627 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u00b7 \u0628\u0644\u0627 \u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644 \u00b7 \u064a\u0639\u0645\u0644 \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a',
    },
    fr: {
      dir: 'ltr',
      name: 'Fran\u00e7ais',
      docTitle: 'Fiche QR de Pratique \u00e0 la Maison pour les Familles',
      headerSub: 'D\u00e9coupez le long des pointill\u00e9s et remettez \u00e0 chaque famille uniquement la carte de son enfant.',
      cardHeading: 'Carte de Pratique \u00e0 la Maison',
      codeLabel: 'Code de l\u2019\u00e9l\u00e8ve',
      readingLabel: 'Parcours Lecture',
      mathLabel: 'Parcours Math\u00e9matiques',
      placeLabel: 'Placement Rapide (Jour 1)',
      stepLabel: function (n) { return '\u00c9tape ' + n; },
      stepsHeading: '3 \u00e9tapes simples \u00e0 la maison',
      steps: [
        'Pointez la cam\u00e9ra de votre t\u00e9l\u00e9phone ou tablette vers le code carr\u00e9',
        'Touchez le lien — aucune connexion requise',
        'Pratiquez calmement pendant 10 \u00e0 15 minutes',
      ],
      trustBadge: 'Sans compte \u00b7 Sans mot de passe \u00b7 Sans connexion \u00b7 Fonctionne hors ligne',
    },
    ht: {
      dir: 'ltr',
      name: 'Krey\u00f2l Ayisyen',
      docTitle: 'F\u00e8y K\u00f2d QR pou Pratik Lakay pou Fanmi',
      headerSub: 'Koupe sou liy pwentiye yo epi bay chak fanmi s\u00e8lman kat k\u00f2d el\u00e8v pa yo.',
      cardHeading: 'Kat Pratik Lakay',
      codeLabel: 'K\u00f2d el\u00e8v la',
      readingLabel: 'Chemen Lekti',
      mathLabel: 'Chemen Matematik',
      placeLabel: 'Plasman Rapid (Jou 1)',
      stepLabel: function (n) { return 'Etap ' + n; },
      stepsHeading: '3 etap fasil lakay ou',
      steps: [
        'Lonje kamera telef\u00f2n oswa tabl\u00e8t ou sou k\u00f2d kare a',
        'Peze lyen an — pa bezwen konekte',
        'Pratike trankilman pandan 10 a 15 minit',
      ],
      trustBadge: 'San kont \u00b7 San modpas \u00b7 San koneksyon \u00b7 Mache san ent\u00e8n\u00e8t',
    },
    pt: {
      dir: 'ltr',
      name: 'Portugu\u00eas',
      docTitle: 'Folha de C\u00f3digos QR para Pr\u00e1tica em Casa',
      headerSub: 'Recorte nas linhas tracejadas e entregue a cada fam\u00edlia apenas o cart\u00e3o com o c\u00f3digo do estudante.',
      cardHeading: 'Cart\u00e3o de Pr\u00e1tica em Casa',
      codeLabel: 'C\u00f3digo do estudante',
      readingLabel: 'Trilha de Leitura',
      mathLabel: 'Trilha de Matem\u00e1tica',
      placeLabel: 'Posicionamento R\u00e1pido (Dia 1)',
      stepLabel: function (n) { return 'Etapa ' + n; },
      stepsHeading: '3 passos simples em casa',
      steps: [
        'Aponte a c\u00e2mera do celular ou tablet para o c\u00f3digo quadrado',
        'Toque no link — n\u00e3o precisa fazer login',
        'Pratique com calma por 10 a 15 minutos',
      ],
      trustBadge: 'Sem conta \u00b7 Sem senha \u00b7 Sem login \u00b7 Funciona offline',
    },
  };

  function buildQrSvgString(url, ariaLabel, px, qrApiOverride) {
    var qrApi = qrApiOverride || (root && root.AlloPacketQrCrypto);
    if (!qrApi || typeof qrApi.qrMatrix !== 'function') return '';
    function escA(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    try {
      var m = qrApi.qrMatrix(String(url || ''));
      if (!m || !m.size || !m.modules) return '';
      var n = m.size;
      var pad = 4;
      var full = n + pad * 2;
      var parts = [];
      for (var r = 0; r < n; r += 1) {
        for (var c = 0; c < n; c += 1) {
          if (m.modules[r * n + c]) parts.push('M' + (c + pad) + ',' + (r + pad) + 'h1v1h-1z');
        }
      }
      var size = px || 132;
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + full + ' ' + full
        + '" width="' + size + '" height="' + size + '" shape-rendering="crispEdges" role="img" aria-label="' + escA(ariaLabel || 'Scannable QR code') + '">'
        + '<rect width="' + full + '" height="' + full + '" fill="#ffffff"/>'
        + '<path fill="#0f172a" d="' + parts.join('') + '"/></svg>';
    } catch (_) {
      return '';
    }
  }

  function buildParentQrTakeHomeDocument(entries, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var requestedLang = String(o.lang || 'en').trim().toLowerCase() || 'en';
    var hasNative = Object.prototype.hasOwnProperty.call(PARENT_QR_I18N, requestedLang);
    var enPack = PARENT_QR_I18N.en;
    var bi = o.stationBilingual || (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
    var biPack = (!hasNative && requestedLang !== 'en' && bi && typeof bi.getLanguagePack === 'function')
      ? bi.getLanguagePack(requestedLang)
      : null;
    var locPack = hasNative ? PARENT_QR_I18N[requestedLang] : enPack;
    var isRtl = Boolean(locPack.dir === 'rtl' || (biPack && (biPack.dir === 'rtl' || biPack.rtl)));
    var docDir = isRtl ? 'rtl' : 'ltr';
    var isBilingual = requestedLang !== 'en' && (hasNative || Boolean(biPack));
    var className = cleanSingleLine(o.className || '', 80);
    var qrApi = o.qrApi || (root && root.AlloPacketQrCrypto) || null;

    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    var csp = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var icons = ['\uD83E\uDD8A', '\uD83E\uDD89', '\uD83D\uDC26', '\uD83D\uDC3B', '\uD83D\uDC22', '\uD83D\uDC2C', '\uD83E\uDD8B', '\uD83E\uDD8C', '\uD83D\uDC1D', '\uD83D\uDC0B', '\uD83D\uDC27', '\uD83E\uDD9D'];
    var list = Array.isArray(entries) ? entries : [];

    var formatSlotStep = function (stepVal, pack) {
      if (stepVal === 'place' || stepVal == null || stepVal === '') return pack.placeLabel;
      var n = Math.round(Number(stepVal) || 1);
      return pack.stepLabel(n);
    };

    var cardsHtml = list.map(function (entry, idx) {
      var code = cleanSingleLine((entry && entry.code) || 'Learner', 40) || 'Learner';
      var icon = icons[idx % icons.length];
      var rStepVal = (entry && entry.unplaced) ? 'place' : (entry && entry.readingStep != null ? entry.readingStep : (entry && entry.currentStep));
      var mStepVal = (entry && entry.unplaced) ? 'place' : (entry && entry.mathStep != null ? entry.mathStep : (entry && entry.currentStep));
      // The page supplies absolute student links. Never print relative file links as QR codes.
      var rUrl = entry && entry.readingUrl;
      var mUrl = entry && entry.mathUrl;
      var hasR = Boolean(rUrl);
      var hasM = Boolean(mUrl);
      var isDual = hasR && hasM;
      var qrPx = isDual ? 108 : 136;
      var qrFallbackHtml = '<div class="qr-fallback" role="note">QR unavailable — type code on launcher</div>';
      var qrSlots = [];
      if (hasR) {
        var rLbl = isBilingual && hasNative ? (locPack.readingLabel + ' / ' + enPack.readingLabel) : enPack.readingLabel;
        var rStepTxt = formatSlotStep(rStepVal, hasNative ? locPack : enPack);
        var rSvg = buildQrSvgString(rUrl, enPack.readingLabel + ' QR code for ' + code, qrPx, qrApi);
        qrSlots.push(
          '<div class="qr-slot">'
          + '<span class="qr-lbl">' + escH(rLbl) + '</span>'
          + (rSvg || qrFallbackHtml)
          + '<span class="qr-step">' + escH(rStepTxt) + '</span>'
          + '</div>'
        );
      }
      if (hasM) {
        var mLbl = isBilingual && hasNative ? (locPack.mathLabel + ' / ' + enPack.mathLabel) : enPack.mathLabel;
        var mStepTxt = formatSlotStep(mStepVal, hasNative ? locPack : enPack);
        var mSvg = buildQrSvgString(mUrl, enPack.mathLabel + ' QR code for ' + code, qrPx, qrApi);
        qrSlots.push(
          '<div class="qr-slot">'
          + '<span class="qr-lbl">' + escH(mLbl) + '</span>'
          + (mSvg || qrFallbackHtml)
          + '<span class="qr-step">' + escH(mStepTxt) + '</span>'
          + '</div>'
        );
      }

      var localizedStepsHtml = '';
      if (hasNative && requestedLang !== 'en') {
        localizedStepsHtml = '<div class="inst-block inst-home" lang="' + escH(requestedLang) + '" dir="' + escH(locPack.dir) + '">'
          + '<p class="inst-title">' + escH(locPack.stepsHeading) + '</p>'
          + '<ol class="inst-list">'
          + locPack.steps.map(function (stTxt) { return '<li>' + escH(stTxt) + '</li>'; }).join('')
          + '</ol></div>';
      } else if (biPack) {
        var bs = biPack.strings || {};
        var bDir = (biPack.dir === 'rtl' || biPack.rtl) ? 'rtl' : 'ltr';
        var bHeading = (biPack.nativeName || biPack.name || requestedLang) + ' \u00b7 ' + (bs.family_note_heading || bs.directions_heading || enPack.stepsHeading);
        var bBody = bs.family_note || bs.intro || '';
        localizedStepsHtml = '<div class="inst-block inst-home" lang="' + escH(biPack.code || requestedLang) + '" dir="' + bDir + '">'
          + '<p class="inst-title">' + escH(bHeading) + '</p>'
          + (bBody ? ('<p class="inst-note">' + escH(bBody) + '</p>') : '')
          + '</div>';
      }

      var englishStepsHtml = '<div class="inst-block inst-en" lang="en" dir="ltr">'
        + '<p class="inst-title">' + escH(enPack.stepsHeading) + '</p>'
        + '<ol class="inst-list">'
        + enPack.steps.map(function (stTxt) { return '<li>' + escH(stTxt) + '</li>'; }).join('')
        + '</ol></div>';

      var trustHtml = '<div class="trust-row" lang="en" dir="ltr">' + escH(enPack.trustBadge) + '</div>'
        + (hasNative && requestedLang !== 'en'
          ? ('<div class="trust-row trust-local" lang="' + escH(requestedLang) + '" dir="' + escH(locPack.dir) + '">' + escH(locPack.trustBadge) + '</div>')
          : '');

      var syncTag = entry && entry.syncNote
        ? ('<span class="sync-pill">' + escH(entry.syncNote) + '</span>')
        : '';

      var codeLbl = isBilingual && hasNative ? (locPack.codeLabel + ' / ' + enPack.codeLabel) : enPack.codeLabel;
      return [
        '<article class="card" data-parent-qr-card="' + escH(code) + '">',
        '<div class="card-top">',
        '<div class="who"><span class="icon" aria-hidden="true">' + icon + '</span>',
        '<div><p class="eyebrow">' + escH(hasNative && requestedLang !== 'en' ? (locPack.cardHeading + ' \u00b7 ' + enPack.cardHeading) : enPack.cardHeading) + '</p>',
        '<p class="code">' + escH(codeLbl) + ': <bdi>' + escH(code) + '</bdi></p></div></div>',
        syncTag,
        '</div>',
        '<div class="qr-row' + (isDual ? ' is-dual' : '') + '">' + qrSlots.join('') + '</div>',
        localizedStepsHtml,
        englishStepsHtml,
        trustHtml,
        '</article>',
      ].join('\n');
    }).join('\n');

    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12px;line-height:1.4;color:#0f172a;background:#ffffff}',
      '.head{margin:0 0 6mm;padding:9px 12px;border:1.5px solid #0f766e;border-radius:8px;background:#f0fdfa}',
      '.head h1{margin:0 0 3px;font-size:1.25em;color:#0f172a}',
      '.head p{margin:0;font-size:.9em;color:#334155}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6mm}',
      '.card{border:1.5px dashed #334155;border-radius:10px;padding:9px 10px;page-break-inside:avoid;break-inside:avoid;display:flex;flex-direction:column;gap:6px;background:#ffffff}',
      '.card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:6px}',
      '.who{display:flex;align-items:center;gap:7px;min-width:0}',
      '.icon{font-size:1.55em;line-height:1}',
      '.eyebrow{margin:0;font-size:.76em;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#0f766e}',
      '.code{margin:1px 0 0;font-size:1.15em;font-weight:800;color:#0f172a}',
      '.sync-pill{font-size:.74em;font-weight:700;padding:2px 7px;border:1px solid #0f766e;border-radius:999px;background:#f0fdfa;color:#115e59;white-space:nowrap}',
      '.qr-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
      '.qr-row.is-dual{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}',
      '.qr-slot{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;background:#f8fafc}',
      '.qr-slot svg{display:block;max-width:100%;height:auto}',
      '.qr-fallback{width:112px;min-height:84px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;border:1.5px dashed #94a3b8;border-radius:6px;background:#fff7ed;color:#9a3412;font-size:.78em;font-weight:700;line-height:1.3}',
      '.qr-lbl{font-size:.82em;font-weight:700;color:#0f172a;text-align:center}',
      '.qr-step{font-size:.76em;color:#334155;text-align:center}',
      '.inst-block{border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;background:#f8fafc}',
      '.inst-home{background:#eff6ff;border-color:#93c5fd}',
      '.inst-title{margin:0 0 3px;font-size:.84em;font-weight:700;color:#0f172a}',
      '.inst-list{margin:0;padding-inline-start:18px;font-size:.82em;color:#1e293b}',
      '.inst-list li{margin:2px 0}',
      '.inst-note{margin:2px 0 0;font-size:.82em;color:#1e293b}',
      '.trust-row{margin-top:auto;padding:5px 7px;border:1px solid #0f766e;border-radius:6px;background:#f0fdfa;color:#115e59;font-size:.78em;font-weight:700;text-align:center}',
      '.trust-local{margin-top:3px;background:#ffffff;border-color:#cbd5e1;color:#0f172a}',
      '@media print{body{padding:0}.head{margin-bottom:4mm}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}',
    ].join('\n');

    var docTitle = (hasNative && requestedLang !== 'en')
      ? (locPack.docTitle + ' — ' + enPack.docTitle)
      : enPack.docTitle;
    var headerSub = (hasNative && requestedLang !== 'en')
      ? (locPack.headerSub + ' ' + enPack.headerSub)
      : enPack.headerSub;

    return [
      '<!doctype html>',
      '<html lang="' + escH(requestedLang) + '" dir="' + docDir + '">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escH(docTitle) + (className ? (' — ' + escH(className)) : '') + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<header class="head">',
      '<h1>' + escH(docTitle) + (className ? (' — <bdi>' + escH(className) + '</bdi>') : '') + ' (' + list.length + ')</h1>',
      '<p>' + escH(headerSub) + '</p>',
      '</header>',
      '<main class="grid">',
      cardsHtml,
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  root.AlloPacketClassReports = {
    learnerBrief: buildLearnerMtssBriefHtml,
    certificates: buildMilestoneCertificatesDocument,
    stepsGained: deriveStepsGained,
    homeCards: buildParentQrTakeHomeDocument,
  };
})(window);
