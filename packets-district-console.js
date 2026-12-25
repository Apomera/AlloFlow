// Consolidated Classroom, School, and District Progress Monitoring Console.
// Pure DOM (zero markup strings, zero inline handlers, zero AI).
// Operates in two modes:
//   1. Live District Hub mode (connects strictly to the district's self-hosted server or Google Apps Script URL)
//   2. 100% Local Offline mode (sample school demo or dropped student CSV/JSON files, zero network calls)
(function (root) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function downloadBlob(filename, content, mime) {
    var url = '';
    var a = null;
    try {
      var blob = new Blob([content], { type: mime });
      url = URL.createObjectURL(blob);
      a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); }
      var rev = url;
      url = '';
      setTimeout(function () { try { URL.revokeObjectURL(rev); } catch (_) {} }, 2500);
    } catch (_) {
      if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
    }
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function buildSampleSchoolDataset() {
    var classes = [
      { id: 'cls_rm104', school_id: 'sch_east', name: 'Room 104 — Foundational Readers', teacher_id: 't_morales', grade_band: 'Early Elementary' },
      { id: 'cls_rm208', school_id: 'sch_east', name: 'Room 208 — Word Builders', teacher_id: 't_chen', grade_band: 'Upper Elementary' },
      { id: 'cls_ms_int', school_id: 'sch_harbor', name: 'Harbor Reading Lab (Section B)', teacher_id: 't_hassan', grade_band: 'Secondary Bridge' },
    ];
    var classDashboards = {
      cls_rm104: {
        scope: 'class',
        classInfo: classes[0],
        studentCount: 5,
        usageSummary: { met: 3, onTrack: 1, needsMinutes: 1, metPct: 60 },
        skillGroups: [
          {
            id: 'step4:digraph_sh_ch', step: 4, skillCode: 'digraph_sh_ch', skillName: 'sh vs ch digraphs',
            students: [{ code: 'RiverFox4', displayAlias: 'RiverFox4' }, { code: 'CedarOwl2', displayAlias: 'CedarOwl2' }],
            words: ['ship', 'chop', 'fish', 'chin'],
            diStudioHref: 'packets-chain-teach.html#words=ship%2Cchop%2Cfish%2Cchin',
            diStudioLabel: 'Digraph Chaining DI Script',
            skillBuilderHref: 'packets-pathway.html#step=4&builder=1',
            weekPlannerHref: 'packets-week-planner.html#learners=RiverFox4%2CCedarOwl2',
          },
        ],
        students: [
          { code: 'RiverFox4', displayAlias: 'RiverFox4', classId: 'cls_rm104', initialStep: 4, currentStep: 4, stepsGained: 0, weeklyMinutes: 48, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 74, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'CedarOwl2', displayAlias: 'CedarOwl2', classId: 'cls_rm104', initialStep: 4, currentStep: 4, stepsGained: 0, weeklyMinutes: 31, weeklyGoalMin: 45, usagePct: 69, usageStatus: 'on_track', firstTryPct: 68, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'MapleFinch3', displayAlias: 'MapleFinch3', classId: 'cls_rm104', initialStep: 4, currentStep: 5, stepsGained: 1, weeklyMinutes: 52, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 88, needsTeacherAlerts: [] },
          { code: 'BirchJay7', displayAlias: 'BirchJay7', classId: 'cls_rm104', initialStep: 3, currentStep: 3, stepsGained: 0, weeklyMinutes: 14, weeklyGoalMin: 45, usagePct: 31, usageStatus: 'needs_minutes', firstTryPct: 81, needsTeacherAlerts: [] },
          { code: 'LoonSong2', displayAlias: 'LoonSong2', classId: 'cls_rm104', initialStep: 5, currentStep: 6, stepsGained: 1, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 92, needsTeacherAlerts: [] },
        ],
      },
      cls_rm208: {
        scope: 'class',
        classInfo: classes[1],
        studentCount: 4,
        usageSummary: { met: 2, onTrack: 2, needsMinutes: 0, metPct: 50 },
        skillGroups: [
          {
            id: 'step9:syllable_cle', step: 9, skillCode: 'syllable_cle', skillName: 'Consonant-le syllable split',
            students: [{ code: 'PineHawk5', displayAlias: 'PineHawk5' }, { code: 'BrookWren8', displayAlias: 'BrookWren8' }],
            words: ['candle', 'turtle', 'maple'],
            diStudioHref: 'packets-morphology-teach.html#words=candle%2Cturtle%2Cmaple',
            diStudioLabel: 'Syllable Split DI Script',
            skillBuilderHref: 'packets-pathway.html#step=9&builder=1',
            weekPlannerHref: 'packets-week-planner.html#learners=PineHawk5%2CBrookWren8',
          },
        ],
        students: [
          { code: 'PineHawk5', displayAlias: 'PineHawk5', classId: 'cls_rm208', currentStep: 9, weeklyMinutes: 45, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 72, needsTeacherAlerts: [{ id: 'step9:syllable_cle', step: 9, skillName: 'Consonant-le syllable split' }] },
          { code: 'BrookWren8', displayAlias: 'BrookWren8', classId: 'cls_rm208', currentStep: 9, weeklyMinutes: 35, weeklyGoalMin: 45, usagePct: 78, usageStatus: 'on_track', firstTryPct: 76, needsTeacherAlerts: [{ id: 'step9:syllable_cle', step: 9, skillName: 'Consonant-le syllable split' }] },
          { code: 'SpruceSeal6', displayAlias: 'SpruceSeal6', classId: 'cls_rm208', currentStep: 10, weeklyMinutes: 50, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 91, needsTeacherAlerts: [] },
          { code: 'AcornDeer1', displayAlias: 'AcornDeer1', classId: 'cls_rm208', currentStep: 7, weeklyMinutes: 28, weeklyGoalMin: 45, usagePct: 62, usageStatus: 'on_track', firstTryPct: 84, needsTeacherAlerts: [] },
        ],
      },
      cls_ms_int: {
        scope: 'class',
        classInfo: classes[2],
        studentCount: 3,
        usageSummary: { met: 2, onTrack: 1, needsMinutes: 0, metPct: 67 },
        skillGroups: [],
        students: [
          { code: 'HarborStar9', displayAlias: 'HarborStar9', classId: 'cls_ms_int', currentStep: 10, secondaryTrack: 'bridge', weeklyMinutes: 49, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 85, needsTeacherAlerts: [] },
          { code: 'CoveGull3', displayAlias: 'CoveGull3', classId: 'cls_ms_int', currentStep: 10, secondaryTrack: 'builder', weeklyMinutes: 55, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 89, needsTeacherAlerts: [] },
          { code: 'TideCrab4', displayAlias: 'TideCrab4', classId: 'cls_ms_int', currentStep: 8, weeklyMinutes: 30, weeklyGoalMin: 45, usagePct: 67, usageStatus: 'on_track', firstTryPct: 79, needsTeacherAlerts: [] },
        ],
      },
    };
    var schoolBoard = {
      scope: 'school',
      school: { id: 'sch_east', name: 'Eastside Elementary (Demo)' },
      classCount: 2,
      studentCount: 9,
      usageMetPct: 56,
      activeAlerts: 4,
      stepDistribution: { 1: 0, 2: 0, 3: 1, 4: 2, 5: 1, 6: 1, 7: 1, 8: 0, 9: 2, 10: 1 },
      classes: [
        { id: 'cls_rm104', name: classes[0].name, gradeBand: classes[0].grade_band, studentCount: 5, usageMetPct: 60, activeAlerts: 2 },
        { id: 'cls_rm208', name: classes[1].name, gradeBand: classes[1].grade_band, studentCount: 4, usageMetPct: 50, activeAlerts: 2 },
      ],
    };
    var districtBoard = {
      scope: 'district',
      schoolCount: 2,
      studentCount: 12,
      usageMetPct: 58,
      activeAlerts: 4,
      schools: [
        { id: 'sch_east', name: 'Eastside Elementary (Demo)', classCount: 2, studentCount: 9, usageMetPct: 56, activeAlerts: 4 },
        { id: 'sch_harbor', name: 'Harbor Middle & High (Demo)', classCount: 1, studentCount: 3, usageMetPct: 67, activeAlerts: 0 },
      ],
    };
    return { source: 'demo', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  var DI_STUDIOS_BY_STEP = {
    1: { href: 'packets-make.html#teach=1', label: 'Sound Skills DI Script' },
    2: { href: 'packets-make.html#teach=1', label: 'Sound Blending DI Script' },
    3: { href: 'packets-chain-teach.html', label: 'Word Chaining DI Script' },
    4: { href: 'packets-chain-teach.html', label: 'Digraph Chaining DI Script' },
    5: { href: 'packets-chain-teach.html', label: 'Blend Chaining DI Script' },
    6: { href: 'packets-chain-teach.html', label: 'Silent-e Contrast DI Script' },
    7: { href: 'packets-spelling-teach.html', label: 'Vowel Team Spelling DI Script' },
    8: { href: 'packets-spelling-teach.html', label: 'Complex Patterns DI Script' },
    9: { href: 'packets-morphology-teach.html', label: 'Syllable Split DI Script' },
    10: { href: 'packets-morphology-teach.html', label: 'Morphology Peel DI Script' },
    11: { href: 'packets-morphology-teach.html', label: 'PowerUp Bridge DI Script' },
    12: { href: 'packets-grammar-teach.html', label: 'Academic Syntax DI Script' },
    13: { href: 'packets-morphology-teach.html', label: 'Greek Morpheme DI Script' },
    14: { href: 'packets-comprehension-teach.html', label: 'Comprehension Craft DI Script' },
    15: { href: 'packets-grammar-teach.html', label: 'Argument & Syntax DI Script' },
    16: { href: 'packets-comprehension-teach.html', label: 'Cross-Text Synthesis DI Script' },
  };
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
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var list = Array.isArray(studentsList) ? studentsList.filter(Boolean) : [];
    var cards = list.map(function (st) {
      var curStep = Math.max(1, Math.min(16, Math.round(Number(st.currentStep || st.step) || 1)));
      var isPowerUp = curStep >= 11;
      var gained = Math.max(0, Math.round(Number(st.stepsGained) || 0));
      var skill = STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep);
      var badgeText = isPowerUp ? i18n.powerUpBadge : i18n.coreBadge;
      var badgeCls = isPowerUp ? 'cert-badge is-powerup' : 'cert-badge is-core';
      var celebLine = gained > 0 ? i18n.gainedLine(gained) : i18n.steadyLine;
      var learnerName = cleanSingleLine(st.displayAlias || st.code || 'Reader', 64);
      var classLine = className ? ('<div class="cert-class">' + escH(className) + '</div>') : '';
      return [
        '<article class="cert-card" data-cert-student="' + escH(st.code || learnerName) + '">',
        '<div class="cert-frame">',
        '<div class="cert-inner">',
        '<div class="cert-eyebrow">' + escH(i18n.eyebrow) + '</div>',
        '<div class="' + badgeCls + '">' + escH(badgeText) + '</div>',
        '<p class="cert-label">' + escH(i18n.presentedTo) + '</p>',
        '<h1 class="cert-name">' + escH(learnerName) + '</h1>',
        classLine,
        '<p class="cert-step">' + escH(i18n.stepLine(curStep, skill)) + '</p>',
        '<p class="cert-celeb">' + escH(celebLine) + '</p>',
        '<div class="cert-sigs">',
        '<div class="cert-sig"><div class="cert-sig-val">' + escH(dateStr) + '</div><div class="cert-sig-line">' + escH(i18n.dateLbl) + '</div></div>',
        '<div class="cert-sig"><div class="cert-sig-val">&nbsp;</div><div class="cert-sig-line">' + escH(i18n.sigLbl) + '</div></div>',
        '</div>',
        '<footer class="cert-foot">' + escH(i18n.footer) + '</footer>',
        '</div></div></article>',
      ].join('\n');
    }).join('\n');

    return [
      '<!doctype html><html lang="' + lang + '" dir="' + i18n.dir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(i18n.docTitle) + '</title>',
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

  function buildStudentIepBriefHtml(st, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var student = st && typeof st === 'object' ? st : {};
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var dateStr = String(o.date || new Date().toISOString().slice(0, 10));
    var code = cleanSingleLine(student.displayAlias || student.code || 'Reader', 64);
    var className = cleanSingleLine(o.className || student.classId || '', 96);
    var curStep = Math.max(1, Math.min(16, Math.round(Number(student.currentStep) || 1)));
    var initStep = Math.max(1, Math.min(16, Math.round(Number(student.initialStep) || curStep)));
    var gained = student.stepsGained != null ? Math.max(0, Math.round(Number(student.stepsGained) || 0)) : Math.max(0, curStep - initStep);
    var bandLabel = curStep >= 11 ? 'PowerUp Reading Pathway (Steps 11–16)' : 'Core Reading Pathway (Steps 1–10)';
    var stepLabel = 'Step ' + curStep + ' — ' + (STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep));
    var weeklyMin = Math.max(0, Math.round(Number(student.weeklyMinutes) || 0));
    var goalMin = Math.max(15, Math.min(120, Math.round(Number(student.weeklyGoalMin) || 45)));
    var usagePct = goalMin > 0 ? Math.min(100, Math.round((weeklyMin / goalMin) * 100)) : 0;
    var usageLbl = student.usageStatus === 'met' ? 'Goal met' : (student.usageStatus === 'on_track' ? 'On track' : 'Needs minutes');
    var firstTryText = student.firstTryPct != null ? (String(Math.round(Number(student.firstTryPct))) + '%') : 'Not yet logged';
    var oralText = student.latestWcpm != null
      ? (Math.round(Number(student.latestWcpm)) + ' WCPM' + (student.latestOralAccuracy != null ? (' (' + Math.round(Number(student.latestOralAccuracy)) + '% accuracy)') : ''))
      : 'Not yet logged';
    var paceW = Math.max(1, Math.min(8, Math.round(Number(o.paceWeeks) || 3)));
    var stepStats = o.stepStats || null;
    var trendSummary = (stepStats && stepStats.ready)
      ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk vs target 1 step / ' + paceW + ' wk)')
      : ('Building 6-week baseline (' + ((stepStats && stepStats.count) || 0) + ' dated point(s); target 1 step / ' + paceW + ' wk)');
    var wcpmStats = o.wcpmStats || null;
    var wcpmTrendSummary = (wcpmStats && wcpmStats.ready)
      ? (' · 6-wk trend: ' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk')
      : '';

    var alerts = Array.isArray(student.needsTeacherAlerts) ? student.needsTeacherAlerts : [];
    var groupsById = Object.create(null);
    (Array.isArray(o.skillGroups) ? o.skillGroups : []).forEach(function (g) {
      if (g && g.id) groupsById[g.id] = g;
    });
    var alertsHtml = '';
    if (!alerts.length) {
      alertsHtml = '<p class="muted">No active 5-minute Direct Instruction check-in flags right now.</p>';
    } else {
      alertsHtml = '<ul>' + alerts.map(function (al) {
        var grp = (al && al.id && groupsById[al.id]) ? groupsById[al.id] : null;
        var l1 = cleanSingleLine((al && (al.l1Note || al.l1TransferNote)) || (grp && Array.isArray(grp.l1Notes) && grp.l1Notes[0]) || '', 200);
        var words = (al && al.word) ? [al.word] : ((grp && Array.isArray(grp.words)) ? grp.words : []);
        var wStr = words.length ? (' · Focus words: ' + escH(words.slice(0, 8).join(', '))) : '';
        var l1Str = l1 ? ('<br><small>L1 phonological transfer note: ' + escH(l1) + ' (try 3-min contrastive listening before intensifying tier).</small>') : '';
        return '<li><strong>Step ' + escH(al.step || curStep) + ' — ' + escH(al.skillName || al.skillCode || 'Skill check-in') + '</strong>' + wStr + l1Str + '</li>';
      }).join('\n') + '</ul>';
    }

    var minArr = Array.isArray(o.sixWeekMinutes) && o.sixWeekMinutes.length === 6 ? o.sixWeekMinutes : [null, null, null, null, null, weeklyMin];
    var stepArr = Array.isArray(o.sixWeekSteps) && o.sixWeekSteps.length === 6 ? o.sixWeekSteps : [null, null, null, null, initStep, curStep];
    var wcpmArr = Array.isArray(o.sixWeekWcpm) && o.sixWeekWcpm.length === 6 ? o.sixWeekWcpm : [null, null, null, null, null, student.latestWcpm != null ? student.latestWcpm : null];
    var wkLabels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'This Week'];
    var trendRowsHtml = wkLabels.map(function (lbl, idx) {
      var mVal = minArr[idx] != null ? (String(minArr[idx]) + ' min') : '—';
      var sVal = stepArr[idx] != null ? ('Step ' + String(stepArr[idx])) : '—';
      var wVal = wcpmArr[idx] != null ? (String(wcpmArr[idx]) + ' WCPM') : '—';
      return '<tr><td>' + escH(lbl) + '</td><td>' + escH(mVal) + '</td><td>' + escH(sVal) + '</td><td>' + escH(wVal) + '</td></tr>';
    }).join('\n');

    var svgPts = [];
    for (var si = 0; si < stepArr.length; si += 1) {
      if (stepArr[si] != null && isFinite(Number(stepArr[si]))) {
        svgPts.push({ xIdx: si, label: wkLabels[si], step: Math.max(1, Math.min(16, Math.round(Number(stepArr[si])))) });
      }
    }
    if (svgPts.length < 2) {
      svgPts = [
        { xIdx: 0, label: 'Baseline', step: initStep },
        { xIdx: 5, label: 'Current', step: curStep },
      ];
    }
    var minSt = Math.max(1, Math.min.apply(null, svgPts.map(function (p) { return p.step; })) - 1);
    var maxSt = Math.min(16, Math.max.apply(null, svgPts.map(function (p) { return p.step; })) + 1);
    if (maxSt <= minSt) maxSt = Math.min(16, minSt + 2);
    var sw = 540;
    var sh = 132;
    var pL = 42;
    var pR = 24;
    var pT = 18;
    var pB = 26;
    var sx = function (idx) { return pL + (idx / 5) * (sw - pL - pR); };
    var sy = function (val) { return pT + (1 - ((val - minSt) / Math.max(1, maxSt - minSt))) * (sh - pT - pB); };
    var polyCoords = svgPts.map(function (p) { return sx(p.xIdx).toFixed(1) + ',' + sy(p.step).toFixed(1); }).join(' ');
    var xAxisLabels = svgPts.length === 2 && svgPts[0].label === 'Baseline'
      ? [
          '<text x="' + sx(0).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Baseline</text>',
          '<text x="' + sx(5).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Current</text>',
        ].join('')
      : wkLabels.map(function (lbl, idx) {
          return '<text x="' + sx(idx).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">' + escH(lbl) + '</text>';
        }).join('');
    var powerUpGuide = (minSt <= 10 && maxSt >= 11)
      ? '<line x1="' + pL + '" y1="' + sy(10.5).toFixed(1) + '" x2="' + (sw - pR) + '" y2="' + sy(10.5).toFixed(1) + '" stroke="#059669" stroke-width="1" stroke-dasharray="4 3" /><text x="' + (sw - pR) + '" y="' + (sy(10.5) - 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#065f46">PowerUp (S11+)</text>'
      : '';
    var circlesMarkup = svgPts.map(function (p) {
      var cx = sx(p.xIdx).toFixed(1);
      var cy = sy(p.step).toFixed(1);
      var fill = p.step >= 11 ? '#059669' : '#1e3a8a';
      return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="' + fill + '" />'
        + '<text x="' + cx + '" y="' + (Number(cy) - 8).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">S' + escH(p.step) + '</text>';
    }).join('');
    var svgAria = 'Six-week reading step growth sparkline for ' + code + ': Step ' + initStep + ' to Step ' + curStep;
    var sparklineSvgHtml = [
      '<svg class="iep-growth-svg" viewBox="0 0 ' + sw + ' ' + sh + '" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="' + pL + '" y1="' + (sh - pB) + '" x2="' + (sw - pR) + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
      '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
      '<text x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(maxSt) + '</text>',
      '<text x="' + (pL - 6) + '" y="' + (sh - pB + 3) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(minSt) + '</text>',
      powerUpGuide,
      '<polyline fill="none" stroke="' + (curStep >= 11 ? '#059669' : '#1e3a8a') + '" stroke-width="2.5" stroke-linejoin="round" points="' + polyCoords + '" />',
      circlesMarkup,
      xAxisLabels,
      '</svg>',
    ].join('');

    var accommParts = [];
    if (student.untimedMode) accommParts.push('Untimed fluency enabled');
    if (student.homeLanguage && student.homeLanguage !== 'en') accommParts.push('Home-language L1 support (' + String(student.homeLanguage).toUpperCase() + ')');
    var accommRowHtml = accommParts.length
      ? ('<tr><th>IEP / Language Accommodations</th><td>' + escH(accommParts.join(' · ')) + '</td></tr>')
      : '';

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>IEP / MTSS Reading Progress Brief — ' + escH(code) + '</title>',
      '<style>',
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:12px 0 6px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 10px;color:#475569;font-size:.9rem}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 10px}',
      'th,td{border:1px solid #94a3b8;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9;font-weight:700}',
      '.kv th{width:30%}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:12px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.86rem;color:#334155}',
      '.iep-growth-svg{display:block;width:100%;max-width:540px;height:auto;margin:6px 0 10px}',
      '.sigs{margin-top:12px;font-size:.88rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>Individual IEP / MTSS Reading Progress Brief</h1>',
      '<p class="meta">Learner Code: <strong>' + escH(code) + '</strong>' + (className ? (' · Class: ' + escH(className)) : '') + ' · Generated: ' + escH(dateStr) + ' · ' + escH(bandLabel) + '</p>',
      '<h2>1. Current Instructional Profile</h2>',
      '<table class="kv"><tbody>',
      '<tr><th>Current Reading Step</th><td><strong>' + escH(stepLabel) + '</strong></td></tr>',
      '<tr><th>Milestone Steps Gained</th><td>+' + escH(gained) + ' step' + (gained === 1 ? '' : 's') + ' (Step ' + escH(initStep) + ' → Step ' + escH(curStep) + ')</td></tr>',
      '<tr><th>6-Week Growth Velocity</th><td>' + escH(trendSummary) + '</td></tr>',
      '<tr><th>Weekly Active Reading Time</th><td>' + escH(weeklyMin) + ' / ' + escH(goalMin) + ' min (' + escH(usagePct) + '% — ' + escH(usageLbl) + ')</td></tr>',
      '<tr><th>First-Try Accuracy</th><td>' + escH(firstTryText) + '</td></tr>',
      '<tr><th>Oral Reading Fluency (WCPM)</th><td>' + escH(oralText + wcpmTrendSummary) + '</td></tr>',
      accommRowHtml,
      '</tbody></table>',
      '<h2>2. Active 5-Minute Direct Instruction Focus &amp; L1 Transfer Notes</h2>',
      alertsHtml,
      '<h2>3. Six-Week Growth Sparkline &amp; Progress Monitoring Log</h2>',
      sparklineSvgHtml,
      '<table><thead><tr><th>Window</th><th>Active Minutes</th><th>Highest Step</th><th>Oral WCPM</th></tr></thead><tbody>',
      trendRowsHtml,
      '</tbody></table>',
      '<p class="disc"><strong>Measurement Note:</strong> Criterion-referenced classroom progress monitoring for IEP progress updates and MTSS data-team planning — not a standardized norm, course grade, or formal diagnosis. Contains pseudonymous learner code only; zero third-party network connections.</p>',
      '<p class="sigs">Educator / Specialist: ___________________________ &nbsp;&nbsp; MTSS / IEP Review Date: ______________</p>',
      '</main></body></html>',
    ].join('\n');
  }

  function formatPrincipalHuddleSummary(pkt, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    var lines = [
      'MTSS Principal Huddle Summary — ' + cleanSingleLine(p.schoolName || 'Building Summary', 96) + ' (' + dateStr + ')',
      '- Monitored: ' + (p.studentCount || 0) + ' learners (' + (p.coreCount || 0) + ' Core Steps 1-10 · ' + (p.powerUpCount || 0) + ' PowerUp Steps 11-16)',
      '- Weekly Goal Met: ' + (p.usageMetPct || 0) + '% · Pace Target: 1 step / ' + paceW + ' week' + (paceW === 1 ? '' : 's'),
      '- Support Grouping: On Pace ' + (sc.on_pace || 0) + ' · Boost Minutes ' + (sc.boost_minutes || 0) + ' · 5-Min DI ' + (sc.targeted_5min_di || 0) + ' · Specialist ' + (sc.specialist_checkin || 0),
      '- Oral Fluency (WCPM): ' + (oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : ''),
    ];
    if (Array.isArray(p.crossClassDiGroups) && p.crossClassDiGroups.length) {
      lines.push('- Top 5-Min DI Priority Groups:');
      p.crossClassDiGroups.slice(0, 5).forEach(function (g) {
        var count = g.studentCount || (Array.isArray(g.students) ? g.students.length : 0);
        lines.push('  * Step ' + g.step + ' (' + cleanSingleLine(g.skillName || g.skillCode || '', 60) + '): ' + count + ' learner(s)');
      });
    }
    if (p.l1EquityNote) lines.push('- Multilingual Equity Note: ' + cleanSingleLine(p.l1EquityNote, 200));
    lines.push('- Note: Criterion-referenced instructional monitoring — not a standardized norm or formal diagnosis.');
    return lines.join('\n');
  }

  function buildMtssExecutiveBriefHtml(pkt, stepDistribution, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var dist = stepDistribution && typeof stepDistribution === 'object' ? stepDistribution : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    var schoolName = cleanSingleLine(p.schoolName || 'Building Summary', 96);
    var maxVal = 1;
    for (var sIdx = 1; sIdx <= 16; sIdx += 1) {
      maxVal = Math.max(maxVal, Number(dist[sIdx] || 0));
    }
    var barParts = [];
    for (var s = 1; s <= 16; s += 1) {
      var val = Math.max(0, Math.round(Number(dist[s] || 0)));
      var h = val > 0 ? Math.max(10, Math.round((val / maxVal) * 86)) : 4;
      var x = 20 + (s - 1) * 46;
      var y = 118 - h;
      var fill = val > 0 ? (s <= 10 ? '#3730a3' : '#059669') : '#e2e8f0';
      barParts.push(
        '<rect x="' + x + '" y="' + y + '" width="32" height="' + h + '" rx="4" fill="' + fill + '" />'
        + '<text x="' + (x + 16) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">' + escH(val) + '</text>'
        + '<text x="' + (x + 16) + '" y="136" text-anchor="middle" font-size="10" font-weight="600" fill="' + (s <= 10 ? '#3730a3' : '#065f46') + '">S' + escH(s) + '</text>'
      );
    }
    var divX = 20 + 10 * 46 - 7;
    var svgAria = 'Building reading step distribution across Core Steps 1 to 10 and PowerUp Steps 11 to 16 for ' + schoolName;
    var stepSvgHtml = [
      '<svg class="mtss-step-svg" viewBox="0 0 776 154" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="776" height="154" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="14" y1="118" x2="762" y2="118" stroke="#94a3b8" stroke-width="1.5" />',
      '<line x1="' + divX + '" y1="16" x2="' + divX + '" y2="142" stroke="#059669" stroke-width="1.2" stroke-dasharray="4 3" />',
      '<text x="20" y="16" font-size="10" font-weight="700" fill="#3730a3">Core Pathway (Steps 1–10)</text>',
      '<text x="' + (divX + 8) + '" y="16" font-size="10" font-weight="700" fill="#065f46">PowerUp Pathway (Steps 11–16)</text>',
      barParts.join(''),
      '</svg>',
    ].join('');

    var groups = Array.isArray(p.crossClassDiGroups) ? p.crossClassDiGroups : [];
    var groupsHtml = groups.length
      ? ('<ul>' + groups.map(function (g) {
          var who = (g.students || []).map(function (x) { return escH(x.displayAlias || x.code); }).join(', ');
          var cnt = g.studentCount || (g.students ? g.students.length : 0);
          var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer note: ' + escH(g.l1Notes[0]) + '</small>') : '';
          return '<li><strong>Step ' + escH(g.step) + ' — ' + escH(g.skillName || g.skillCode || '') + '</strong> (' + escH(cnt) + ' learner' + (cnt === 1 ? '' : 's') + '): ' + who + l1 + '</li>';
        }).join('\n') + '</ul>')
      : '<p class="muted">No active cross-classroom 5-minute Direct Instruction clusters flagged right now.</p>';

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>MTSS Literacy Executive Brief — ' + escH(schoolName) + '</title>',
      '<style>',
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12.5px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:11px 0 5px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 9px;color:#475569;font-size:.88rem}',
      '.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 10px}',
      '.kpi{border:1px solid #cbd5e1;border-radius:8px;padding:7px 10px;background:#f8fafc}',
      '.kpi-lbl{font-size:.78rem;font-weight:700;text-transform:uppercase;color:#475569}',
      '.kpi-val{font-size:.98rem;font-weight:700;color:#0f172a;margin-top:2px}',
      '.mtss-step-svg{display:block;width:100%;max-width:740px;height:auto;margin:6px 0 10px}',
      '.equity{border:1.5px solid #0f766e;border-radius:8px;padding:8px 10px;background:#f0fdfa;margin:8px 0}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:10px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.84rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>Building MTSS Literacy Executive Brief — ' + escH(schoolName) + '</h1>',
      '<p class="meta">Generated ' + escH(dateStr) + ' · Local Seasonal Pace Target: 1 step every ' + escH(paceW) + ' week' + (paceW === 1 ? '' : 's') + ' · Pseudonymous learner codes only</p>',
      '<div class="kpis">',
      '<div class="kpi"><div class="kpi-lbl">Total Monitored</div><div class="kpi-val">' + escH(p.studentCount || 0) + ' learners (' + escH(p.coreCount || 0) + ' Core · ' + escH(p.powerUpCount || 0) + ' PowerUp)</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Weekly Goal Met</div><div class="kpi-val">' + escH(p.usageMetPct || 0) + '% of building</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Support Grouping</div><div class="kpi-val">On Pace: ' + escH(sc.on_pace || 0) + ' · Boost Minutes: ' + escH(sc.boost_minutes || 0) + ' · 5-Min DI: ' + escH(sc.targeted_5min_di || 0) + ' · Specialist: ' + escH(sc.specialist_checkin || 0) + '</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Oral Fluency (WCPM)</div><div class="kpi-val">' + escH(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + escH(oral.avgWcpm) + ' WCPM') : '') + '</div></div>',
      '</div>',
      '<h2>1. Building Milestone Distribution (Core Steps 1–10 &amp; PowerUp Steps 11–16)</h2>',
      stepSvgHtml,
      '<h2>2. Cross-Classroom 5-Minute DI Priority Groups</h2>',
      groupsHtml,
      '<div class="equity"><strong>Multilingual Equity Check:</strong> ' + escH(p.l1EquityNote || 'Review multilingual learners\' home-language transfer notes before changing intervention tier.') + '</div>',
      '<p class="disc">' + escH(p.disclaimer || 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.') + '</p>',
      '</main></body></html>',
    ].join('\n');
  }
  var CLASS_MAILBOX_URL_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var MAILBOX_LITE_HONEST_MSG = 'Mailbox Lite (6-hr cache, E2EE) stays end-to-end encrypted to the packets-class.html tab where the session was opened. Save or download results from packets-class.html, then drop those JSON/CSV files into Section 2 below to inspect them completely offline.';

  function safeJsonParse(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function cleanSingleLine(value, maxLen) {
    return String(value == null ? '' : value)
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 140);
  }

  function validateClassMailboxUrl(rawUrl) {
    var u = String(rawUrl || '').trim();
    if (!u || u.length > 1024 || !CLASS_MAILBOX_URL_RE.test(u)) {
      return { ok: false, error: 'Enter a Full Class Mailbox Web App URL ending in /exec (https://script.google.com/macros/s/.../exec).' };
    }
    try {
      if (new URL(u).href !== u) {
        return { ok: false, error: 'Use a clean https://script.google.com/.../exec address.' };
      }
    } catch (_) {
      return { ok: false, error: 'Enter a valid https://script.google.com/.../exec address.' };
    }
    return { ok: true, url: u };
  }

  function diLinkForStep(step, words) {
    var s = Math.max(1, Math.min(16, Number(step) || 1));
    var info = DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3];
    var uniq = [];
    (words || []).forEach(function (w) {
      var clean = cleanSingleLine(w, 40);
      if (clean && uniq.indexOf(clean) < 0 && uniq.length < 10) uniq.push(clean);
    });
    if (s > 2 && uniq.length) {
      return { href: info.href + '#words=' + encodeURIComponent(uniq.join(',')), label: info.label };
    }
    return { href: info.href, label: info.label };
  }

  function decorateSessionMeta(sessObj, extra) {
    if (!sessObj || typeof sessObj !== 'object' || Array.isArray(sessObj)) return null;
    var out = Object.assign({}, sessObj);
    if (!out.learner) {
      out.learner = cleanSingleLine(out.learnerName || (extra && extra.studentName) || (out.meta && out.meta.learner) || '', 64) || 'Reader';
    }
    if (!out.classCode && !out.classId && !out.className && extra) {
      var clsHint = cleanSingleLine(extra.classCode || extra.className || extra.classId || '', 64);
      if (clsHint) out.classCode = clsHint;
    }
    return out;
  }

  async function extractSessionsFromText(rawText, fileName, reader, meta) {
    var txt = String(rawText || '');
    if (txt.charCodeAt(0) === 0xFEFF) txt = txt.slice(1);
    var trimmed = txt.trim();
    if (!trimmed) return [];

    if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
      var parsed = safeJsonParse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(function (entry) { return decorateSessionMeta(entry, meta); }).filter(function (s) {
          return s && (Array.isArray(s.items) || s.kind === 'alloflow-take-home-result' || s.score);
        });
      }
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.sessions) && parsed.sessions.length) {
          return parsed.sessions.map(function (entry) { return decorateSessionMeta(entry, parsed); }).filter(Boolean);
        }
        if (parsed.takeHomeResult && typeof parsed.takeHomeResult === 'object') {
          var wrapped = decorateSessionMeta(parsed.takeHomeResult, {
            studentName: parsed.studentName || parsed.learner,
            classCode: parsed.classCode || parsed.className || (meta && meta.classCode) || '',
          });
          return wrapped ? [wrapped] : [];
        }
        if (parsed.kind === 'alloflow-take-home-result' || Array.isArray(parsed.items)) {
          var direct = decorateSessionMeta(parsed, meta);
          return direct ? [direct] : [];
        }
        if (typeof parsed.csv === 'string' || typeof parsed.text === 'string') {
          var innerTxt = typeof parsed.csv === 'string' ? parsed.csv : parsed.text;
          return extractSessionsFromText(innerTxt, fileName || parsed.name || 'submission.csv', reader, meta);
        }
      }
    }

    if (reader && typeof reader.read === 'function') {
      try {
        var r = await reader.read(txt, { name: fileName || 'submission' });
        if (r && r.ok) {
          if (Array.isArray(r.sessions) && r.sessions.length) {
            return r.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
          if (r.bundle && Array.isArray(r.bundle.sessions) && r.bundle.sessions.length) {
            return r.bundle.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
        }
      } catch (_) {}
    }
    return [];
  }

  function buildLocalBoardFromSessions(sessions, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var sourceTag = opts.source || 'local';
    var groupByClass = Boolean(opts.groupByClass);
    var defaultClassId = opts.defaultClassId || 'local_drop';
    var defaultClassName = opts.defaultClassName || 'Dropped Local Files';
    var schoolId = opts.schoolId || (sourceTag === 'class_mailbox' ? 'mailbox_school' : 'local_school');
    var schoolName = opts.schoolName || (sourceTag === 'class_mailbox' ? 'Full Class Mailbox (Google Drive)' : 'Local Dropped Files');
    var gradeBandLabel = opts.gradeBand || (sourceTag === 'class_mailbox' ? 'Class Mailbox' : 'Local');

    var stepDist = {};
    for (var sd = 1; sd <= 16; sd += 1) stepDist[sd] = 0;

    var byClass = Object.create(null);
    var globalSkillMap = Object.create(null);

    function slugClassId(label) {
      var slug = String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
      return slug ? ('cls_' + slug) : defaultClassId;
    }

    function ensureClassBucket(rawClassLabel) {
      var cleanLabel = groupByClass ? cleanSingleLine(rawClassLabel, 80) : '';
      var cid = cleanLabel ? slugClassId(cleanLabel) : defaultClassId;
      var cname = cleanLabel || defaultClassName;
      if (!byClass[cid]) {
        byClass[cid] = {
          info: { id: cid, school_id: schoolId, name: cname, grade_band: gradeBandLabel },
          byStudent: Object.create(null),
          skillMap: Object.create(null),
        };
      }
      return byClass[cid];
    }

    function recordOralReading(st, wcpmVal, accVal, tsMs) {
      var w = Math.round(Number(wcpmVal) || 0);
      if (w <= 0) return;
      if (st.latestWcpm == null || tsMs >= st.latestOralTs) {
        st.latestWcpm = w;
        st.latestOralAccuracy = (accVal != null && accVal !== '' && isFinite(Number(accVal)))
          ? Math.max(0, Math.min(100, Math.round(Number(accVal))))
          : null;
        st.latestOralTs = tsMs;
      }
    }

    function recordSkillAlert(bucket, st, code, al) {
      st.alertMap[al.id] = al;
      [bucket.skillMap, globalSkillMap].forEach(function (mapObj) {
        if (!mapObj[al.id]) {
          mapObj[al.id] = { id: al.id, step: al.step, skillCode: al.skillCode, skillName: al.skillName, students: [], words: [], l1Notes: [] };
        }
        var g = mapObj[al.id];
        if (!g.students.some(function (x) { return x.code === code; })) {
          g.students.push({ code: code, displayAlias: code });
        }
        if (al.word && g.words.indexOf(al.word) < 0) g.words.push(al.word);
        if (al.l1Note && g.l1Notes.indexOf(al.l1Note) < 0) g.l1Notes.push(al.l1Note);
      });
    }

    function buildSkillGroupList(mapObj) {
      return Object.keys(mapObj).map(function (k) {
        var g = mapObj[k];
        var di = diLinkForStep(g.step, g.words);
        var codes = g.students.map(function (x) { return x.code; }).join(',');
        return {
          id: g.id, step: g.step, skillCode: g.skillCode, skillName: g.skillName,
          students: g.students, studentCount: g.students.length,
          words: g.words, l1Notes: g.l1Notes.slice(),
          diStudioHref: di.href, diStudioLabel: di.label,
          skillBuilderHref: 'packets-pathway.html#step=' + g.step + '&builder=1',
          weekPlannerHref: 'packets-week-planner.html#learners=' + encodeURIComponent(codes),
          oralCheckHref: 'packets-literacy-cbm.html',
        };
      }).sort(function (a, b) { return b.students.length - a.students.length || a.step - b.step; });
    }

    (sessions || []).forEach(function (s, sIdx) {
      if (!s || typeof s !== 'object') return;
      var code = cleanSingleLine(s.learner || s.learnerName || s.studentName || 'Reader', 64) || 'Reader';
      var bucket = ensureClassBucket(s.classCode || s.className || s.classId || '');
      if (!bucket.byStudent[code]) {
        bucket.byStudent[code] = {
          code: code, displayAlias: code, classId: bucket.info.id,
          initialStep: null, currentStep: 1,
          weeklyMs: 0, itemsTotal: 0, itemsFirstTry: 0,
          latestWcpm: null, latestOralAccuracy: null, latestOralTs: -1,
          alertMap: Object.create(null),
        };
      }
      var st = bucket.byStudent[code];
      var sessionTs = Date.parse(s.finishedLocal || s.finishedAt || s.startedLocal || '') || sIdx;
      st.weeklyMs += Math.max(60000, Number(s.activeMs || s.durationMs || (s.durationS ? Number(s.durationS) * 1000 : 0) || 0));

      var sessionMaxStep = 0;
      var titleM = /step\s+(\d+)/i.exec(String(s.title || s.lessonTitle || ''));
      if (titleM) sessionMaxStep = Math.max(sessionMaxStep, Math.min(16, Number(titleM[1]) || 0));
      if (s.score && s.score.measure === 'guided_pathway') {
        var scVal = Number(s.score.value != null ? s.score.value : s.score.score);
        if (scVal > 0) sessionMaxStep = Math.max(sessionMaxStep, Math.min(16, Math.round(scVal)));
      }
      if (s.currentStep != null && Number(s.currentStep) > 0) {
        sessionMaxStep = Math.max(sessionMaxStep, Math.min(16, Math.round(Number(s.currentStep))));
      }
      if (s.score && (s.score.measure === 'cbm_orf_wcpm' || s.score.measure === 'orf') && Number(s.score.score || s.score.value) > 0) {
        recordOralReading(st, s.score.score != null ? s.score.score : s.score.value, s.score.accuracyPct, sessionTs);
      }
      if (Array.isArray(s.oralChecks)) {
        s.oralChecks.forEach(function (oc) {
          if (!oc || typeof oc !== 'object') return;
          if (Number(oc.step) > 0) sessionMaxStep = Math.max(sessionMaxStep, Math.min(16, Math.round(Number(oc.step))));
          if (Number(oc.wcpm) > 0) recordOralReading(st, oc.wcpm, oc.accuracyPct != null ? oc.accuracyPct : oc.accuracy_pct, sessionTs);
        });
      }

      (s.items || []).forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        st.itemsTotal += 1;
        var isOk = it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
        var triesN = Number(it.tries || it.attempts || it.steps_seen || 1);
        if (isOk && (it.firstTry === true || triesN <= 1)) st.itemsFirstTry += 1;

        var rawTag = String(it.missed_sound || it.missedSound || it.target || it.itemId || it.sound || '');
        var sm = /step[_\s-]?(\d+)/i.exec(rawTag);
        if (sm) sessionMaxStep = Math.max(sessionMaxStep, Math.min(16, Number(sm[1]) || 0));

        var act = String(it.activity || '').toLowerCase();
        var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
        if (act === 'pathway_oral_wcpm' || (Number(it.wcpm) > 0)) {
          recordOralReading(st, it.wcpm, it.accuracy_pct != null ? it.accuracy_pct : it.accuracyPct, sessionTs);
        }
        if (act === 'pathway_needs_teacher' || tk === 'needs_teacher') {
          var stepN = sm ? Math.max(1, Math.min(16, Number(sm[1]) || 1)) : Math.max(1, sessionMaxStep || st.currentStep);
          var skillCode = rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '') || cleanSingleLine(it.word || 'pattern', 40) || 'pattern';
          var key = 'step' + stepN + ':' + skillCode;
          var al = {
            id: key,
            step: stepN,
            skillCode: skillCode,
            skillName: skillCode.replace(/_/g, ' '),
            word: cleanSingleLine(it.word || '', 40),
            l1Note: cleanSingleLine(it.l1_transfer || it.l1TransferNote || it.l1Note || '', 180),
          };
          recordSkillAlert(bucket, st, code, al);
        }
      });

      if (sessionMaxStep > 0) {
        if (st.initialStep == null || sessionMaxStep < st.initialStep) st.initialStep = sessionMaxStep;
        st.currentStep = Math.max(st.currentStep, sessionMaxStep);
      } else if (st.initialStep == null) {
        st.initialStep = st.currentStep;
      }
    });

    var classIds = Object.keys(byClass);
    if (!classIds.length) {
      ensureClassBucket('');
      classIds = Object.keys(byClass);
    }

    var classes = [];
    var classDashboards = {};
    var schoolClasses = [];
    var totalStudents = 0;
    var totalMet = 0;
    var totalAlerts = 0;

    classIds.sort().forEach(function (cid) {
      var bucket = byClass[cid];
      var cls = bucket.info;
      var students = Object.keys(bucket.byStudent).sort().map(function (k) {
        var r = bucket.byStudent[k];
        var mins = Math.round(r.weeklyMs / 60000);
        var pct = Math.min(100, Math.round((mins / 45) * 100));
        var initStep = r.initialStep != null ? r.initialStep : r.currentStep;
        stepDist[r.currentStep] = (stepDist[r.currentStep] || 0) + 1;
        return {
          code: r.code, displayAlias: r.displayAlias, classId: cid,
          initialStep: initStep,
          currentStep: r.currentStep,
          stepsGained: Math.max(0, r.currentStep - initStep),
          latestWcpm: r.latestWcpm,
          latestOralAccuracy: r.latestOralAccuracy,
          weeklyMinutes: mins, weeklyGoalMin: 45,
          usagePct: pct, usageStatus: pct >= 100 ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes'),
          firstTryPct: r.itemsTotal ? Math.round((r.itemsFirstTry / r.itemsTotal) * 100) : null,
          needsTeacherAlerts: Object.keys(r.alertMap).map(function (ak) { return r.alertMap[ak]; }),
        };
      });

      var skillGroups = buildSkillGroupList(bucket.skillMap);
      var met = students.filter(function (s) { return s.usageStatus === 'met'; }).length;
      var onTrack = students.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
      var needMin = students.filter(function (s) { return s.usageStatus === 'needs_minutes'; }).length;
      var alerts = students.reduce(function (acc, s) { return acc + s.needsTeacherAlerts.length; }, 0);
      var metPct = students.length ? Math.round((met / students.length) * 100) : 0;

      totalStudents += students.length;
      totalMet += met;
      totalAlerts += alerts;

      classes.push(cls);
      classDashboards[cid] = {
        scope: 'class', id: cid, name: cls.name, classInfo: cls, studentCount: students.length,
        usageSummary: { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: metPct },
        skillGroups: skillGroups, students: students,
      };
      schoolClasses.push({
        id: cid, name: cls.name, gradeBand: cls.grade_band,
        studentCount: students.length, usageMetPct: metPct, activeAlerts: alerts,
      });
    });

    var overallMetPct = totalStudents ? Math.round((totalMet / totalStudents) * 100) : 0;

    return {
      source: sourceTag,
      classes: classes,
      classDashboards: classDashboards,
      schoolBoard: {
        scope: 'school', school: { id: schoolId, name: schoolName },
        classCount: classes.length, studentCount: totalStudents,
        usageMetPct: overallMetPct,
        activeAlerts: totalAlerts, stepDistribution: stepDist,
        topSkillGroups: buildSkillGroupList(globalSkillMap).slice(0, 10),
        classes: schoolClasses,
      },
      districtBoard: {
        scope: 'district', schoolCount: 1, studentCount: totalStudents,
        usageMetPct: overallMetPct,
        activeAlerts: totalAlerts,
        schools: [{ id: schoolId, name: schoolName, classCount: classes.length, studentCount: totalStudents, usageMetPct: overallMetPct, activeAlerts: totalAlerts }],
      },
    };
  }

  var consoleInitialized = false;

  function init() {
    if (consoleInitialized) return;
    consoleInitialized = true;
    var syncMod = root.AlloDistrictSync;
    var syncClient = syncMod ? syncMod.createSyncClient() : null;
    var reader = root.AlloPacketResults || root.AlloPacketResultsReader;

    var state = {
      dataset: null,
      activeTab: 'class',
      activeClassId: '',
      liveMode: false,
      sourceKind: '',
      loadedSessions: [],
      rosterQuery: '',
      rosterFilter: 'all',
      rosterSort: 'code',
    };

    function setTab(tabName) {
      state.activeTab = tabName;
      ['class', 'school', 'district', 'growth'].forEach(function (t) {
        var btn = $('dc-tab-' + t);
        var panel = $('dc-panel-' + t);
        if (btn) btn.setAttribute('aria-selected', t === tabName ? 'true' : 'false');
        if (panel) panel.hidden = t !== tabName;
      });
      var pulseBar = $('dc-pulse-bar');
      if (pulseBar && state.dataset) {
        pulseBar.hidden = tabName !== 'class';
      }
    }

    function svgEl(tag, attrs, text) {
      var ns = 'http://www.w3.org/2000/svg';
      var node = document.createElementNS(ns, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
      }
      if (text != null) node.textContent = String(text);
      return node;
    }

    function renderStepBarChart(host, dist) {
      if (!host || typeof document.createElementNS !== 'function') return;
      clear(host);
      var maxVal = 1;
      for (var i = 1; i <= 16; i += 1) {
        maxVal = Math.max(maxVal, Number((dist && dist[i]) || 0));
      }
      var svg = svgEl('svg', { viewBox: '0 0 800 154', class: 'dc-svg-chart', role: 'img', 'aria-label': 'Students across Steps 1 to 16' });
      svg.appendChild(svgEl('line', { x1: 14, y1: 118, x2: 786, y2: 118, stroke: '#cbd5e1', 'stroke-width': 2 }));
      for (var s = 1; s <= 16; s += 1) {
        var val = Number((dist && dist[s]) || 0);
        var h = val > 0 ? Math.max(12, Math.round((val / maxVal) * 86)) : 5;
        var x = 18 + (s - 1) * 48;
        var y = 118 - h;
        var barFill = val > 0 ? (s <= 10 ? '#3730a3' : '#059669') : '#e2e8f0';
        svg.appendChild(svgEl('rect', { x: x, y: y, width: 34, height: h, rx: 5, fill: barFill }));
        svg.appendChild(svgEl('text', { x: x + 17, y: y - 5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: '#0f172a' }, String(val)));
        svg.appendChild(svgEl('text', { x: x + 17, y: 138, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '600', fill: s <= 10 ? '#475569' : '#065f46' }, 'S' + s));
      }
      host.appendChild(svg);
    }

    function buildQrSvg(text) {
      var qrApi = root && root.AlloPacketQrCrypto;
      if (!qrApi || typeof qrApi.qrMatrix !== 'function' || typeof document.createElementNS !== 'function') return null;
      try {
        var m = qrApi.qrMatrix(String(text || ''));
        if (!m || !m.size || !m.modules) return null;
        var pad = 4;
        var full = m.size + pad * 2;
        var svg = svgEl('svg', { viewBox: '0 0 ' + full + ' ' + full, class: 'dc-qr-svg', role: 'img', 'aria-label': 'Scannable student launch QR code' });
        svg.appendChild(svgEl('rect', { x: 0, y: 0, width: full, height: full, fill: '#ffffff' }));
        var dParts = [];
        for (var r = 0; r < m.size; r += 1) {
          for (var c = 0; c < m.size; c += 1) {
            if (m.modules[r * m.size + c]) {
              dParts.push('M' + (c + pad) + ' ' + (r + pad) + 'h1v1h-1z');
            }
          }
        }
        svg.appendChild(svgEl('path', { d: dParts.join(''), fill: '#0f172a' }));
        return svg;
      } catch (_) {
        return null;
      }
    }

    function buildSparklineSvg(series, goalMin) {
      var vals = Array.isArray(series) && series.length === 4 ? series : [0, 0, 0, 0];
      var maxV = Math.max(Number(goalMin) || 45, vals[0], vals[1], vals[2], vals[3], 10);
      var svg = svgEl('svg', { viewBox: '0 0 260 95', class: 'dc-svg-chart', role: 'img', 'aria-label': 'Four-week active reading minutes' });
      var goalY = 72 - Math.round(((Number(goalMin) || 45) / maxV) * 56);
      svg.appendChild(svgEl('line', { x1: 12, y1: goalY, x2: 248, y2: goalY, stroke: '#b45309', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }));
      var labels = ['3w ago', '2w ago', 'Last wk', 'This wk'];
      vals.forEach(function (v, idx) {
        var h = Math.round((v / maxV) * 56);
        var x = 22 + idx * 60;
        var y = 72 - h;
        svg.appendChild(svgEl('rect', { x: x, y: y, width: 32, height: Math.max(3, h), rx: 4, fill: v >= (Number(goalMin) || 45) ? '#15803d' : '#0f766e' }));
        svg.appendChild(svgEl('text', { x: x + 16, y: y - 4, 'text-anchor': 'middle', 'font-size': 10, fill: '#0f172a' }, v + 'm'));
        svg.appendChild(svgEl('text', { x: x + 16, y: 88, 'text-anchor': 'middle', 'font-size': 10, fill: '#475569' }, labels[idx]));
      });
      return svg;
    }

    function describeOverrideAction(ov) {
      if (!ov || !ov.action) return 'Teacher override';
      var pl = (ov.payload && typeof ov.payload === 'object') ? ov.payload : {};
      if (ov.action === 'set_step') return 'Set Pathway Step → Step ' + (pl.step || '?');
      if (ov.action === 'set_weekly_goal') return 'Set Weekly Goal → ' + (pl.weeklyGoalMin || '?') + ' min';
      if (ov.action === 'mark_retaught') return 'Retaught & cleared: ' + (pl.alertId || 'skill flag');
      if (ov.action === 'set_accommodations') {
        var bits = [pl.untimedMode ? 'Untimed Mode' : 'Standard Timing'];
        if (pl.homeLanguage) bits.push('L1: ' + String(pl.homeLanguage).toUpperCase());
        return 'IEP Accommodations (' + bits.join(', ') + ')';
      }
      return String(ov.action);
    }

    function renderOverrideStatusList(box, overridesList) {
      if (!box) return;
      clear(box);
      box.appendChild(el('strong', '', 'Teacher Overrides & Chromebook Sync Status'));
      var items = Array.isArray(overridesList) ? overridesList.slice(0, 10) : [];
      if (!items.length) {
        box.appendChild(el('p', 'hint', 'No teacher overrides queued for this learner yet.'));
        return;
      }
      var ul = el('ul', 'dc-override-status-list');
      items.forEach(function (ov) {
        var li = el('li');
        li.appendChild(document.createTextNode(describeOverrideAction(ov) + ' '));
        var isApplied = Boolean((ov && ov.appliedAt) || (ov && ov.status === 'applied'));
        var dateTag = (ov && ov.appliedAt) ? (' · ' + String(ov.appliedAt).slice(0, 10)) : '';
        var pill = el('span', isApplied ? 'dc-badge dc-badge-met' : 'dc-badge dc-badge-need', isApplied ? ('Applied on Chromebook' + dateTag) : 'Waiting for Chromebook sync');
        pill.setAttribute('data-override-status', isApplied ? 'applied' : 'pending');
        li.appendChild(pill);
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }

    async function applyTeacherOverrideAction(studentCode, overrideObj) {
      var optimisticRec = {
        action: overrideObj && overrideObj.action ? String(overrideObj.action) : '',
        payload: overrideObj || {},
        createdAt: new Date().toISOString(),
        appliedAt: '',
        status: 'pending',
      };
      if (state.dataset && state.dataset.classDashboards && state.dataset.classDashboards[state.activeClassId]) {
        (state.dataset.classDashboards[state.activeClassId].students || []).forEach(function (st) {
          if (st.code !== studentCode) return;
          if (!Array.isArray(st.recentOverrides)) st.recentOverrides = [];
          st.recentOverrides.unshift(optimisticRec);
          st.recentOverrides = st.recentOverrides.slice(0, 10);
        });
      }
      var liveOvBox = $('dc-drawer-overrides');
      if (liveOvBox && $('dc-student-drawer') && $('dc-student-drawer').getAttribute('data-drawer-student') === studentCode) {
        var curCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var curSt = curCls && (curCls.students || []).find(function (x) { return x.code === studentCode; });
        if (curSt) renderOverrideStatusList(liveOvBox, curSt.recentOverrides);
      }

      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        await syncClient.applyOverride(studentCode, overrideObj);
        await connectLiveHub();
        return;
      }
      // Local / demo mode immediate update so educators can test full workflow offline
      if (!state.dataset) return;
      var cls = state.dataset.classDashboards[state.activeClassId];
      if (!cls) return;
      (cls.students || []).forEach(function (st) {
        if (st.code !== studentCode) return;
        if (overrideObj.action === 'set_step') st.currentStep = Number(overrideObj.step) || st.currentStep;
        if (overrideObj.action === 'set_weekly_goal') {
          st.weeklyGoalMin = Number(overrideObj.weeklyGoalMin) || st.weeklyGoalMin;
          st.usagePct = Math.min(100, Math.round((st.weeklyMinutes / st.weeklyGoalMin) * 100));
          st.usageStatus = st.usagePct >= 100 ? 'met' : (st.usagePct >= 50 ? 'on_track' : 'needs_minutes');
        }
        if (overrideObj.action === 'mark_retaught') {
          st.needsTeacherAlerts = (st.needsTeacherAlerts || []).filter(function (a) { return a.id !== overrideObj.alertId; });
        }
        if (overrideObj.action === 'set_accommodations') {
          st.untimedMode = Boolean(overrideObj.untimedMode);
          if (overrideObj.homeLanguage) st.homeLanguage = String(overrideObj.homeLanguage).trim().toLowerCase();
        }
      });
      if (overrideObj.action === 'mark_retaught') {
        cls.skillGroups = (cls.skillGroups || []).filter(function (g) { return g.id !== overrideObj.alertId; });
      }
      renderDataset(state.dataset);
    }

    async function openStudentDrawer(st) {
      var host = $('dc-student-drawer');
      if (!host || !st) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-drawer-student', st.code);
      var heading = el('h2', '', 'Learner Deep-Dive — ' + (st.displayAlias || st.code));
      heading.tabIndex = -1;
      host.appendChild(heading);
      if (typeof heading.focus === 'function') {
        try { heading.focus({ preventScroll: true }); } catch (_) {}
      }

      var detail = null;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var resp = await syncClient.getStudentDetail(st.code);
          if (resp && resp.detail) detail = resp.detail;
        } catch (_) {}
      }

      function getPaceWeeks() {
        var inp = $('dc-pace-weeks');
        var v = inp ? Math.round(Number(inp.value) || 3) : 3;
        return Math.max(1, Math.min(8, v));
      }

      function computeTrendSlope(points) {
        var dated = [];
        for (var i = 0; i < points.length; i += 1) {
          if (points[i] != null && Number.isFinite(Number(points[i]))) {
            dated.push({ x: i, y: Number(points[i]) });
          }
        }
        if (dated.length < 3) return { ready: false, count: dated.length, slopePerWeek: null, label: 'Need 3+ dated points before showing slope.' };
        var n = dated.length;
        var sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
        for (var j = 0; j < n; j += 1) {
          sumX += dated[j].x;
          sumY += dated[j].y;
          sumXY += dated[j].x * dated[j].y;
          sumXX += dated[j].x * dated[j].x;
        }
        var denom = (n * sumXX) - (sumX * sumX);
        var slope = denom ? ((n * sumXY) - (sumX * sumY)) / denom : 0;
        var label = slope > 0.2 ? 'Accelerating' : (slope >= -0.05 ? 'Steady progress' : 'Flat / review support');
        return { ready: true, count: n, slopePerWeek: Number(slope.toFixed(2)), label: label, first: dated[0], last: dated[n - 1] };
      }

      function buildTrendSvg(points, opts) {
        var ns = 'http://www.w3.org/2000/svg';
        var w = 320, h = 110, padL = 28, padR = 12, padT = 12, padB = 22;
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.setAttribute('class', 'dc-trend-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', opts.title);

        var vals = [];
        points.forEach(function (v) { if (v != null && Number.isFinite(Number(v))) vals.push(Number(v)); });
        var targetLine = null;
        if (opts.targetSlopePerWeek && vals.length) {
          var firstIdx = points.findIndex(function (v) { return v != null && Number.isFinite(Number(v)); });
          var startY = Number(points[firstIdx]);
          var endY = startY + (opts.targetSlopePerWeek * (points.length - 1 - firstIdx));
          targetLine = { x1: firstIdx, y1: startY, x2: points.length - 1, y2: endY };
          vals.push(endY);
        }
        var minV = vals.length ? Math.floor(Math.min.apply(null, vals)) : 0;
        var maxV = vals.length ? Math.ceil(Math.max.apply(null, vals)) : 10;
        if (maxV <= minV) maxV = minV + 2;

        function px(idx) {
          return padL + (idx / Math.max(1, points.length - 1)) * (w - padL - padR);
        }
        function py(val) {
          return padT + (1 - ((val - minV) / (maxV - minV))) * (h - padT - padB);
        }
        function make(tag, attrs) {
          var n = document.createElementNS(ns, tag);
          Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
          svg.appendChild(n);
          return n;
        }
        make('line', { x1: padL, y1: h - padB, x2: w - padR, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1 });
        make('line', { x1: padL, y1: padT, x2: padL, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1 });
        var lblMin = make('text', { x: 4, y: h - padB + 4, fill: '#475569', 'font-size': 9 }); lblMin.textContent = String(minV);
        var lblMax = make('text', { x: 4, y: padT + 4, fill: '#475569', 'font-size': 9 }); lblMax.textContent = String(maxV);
        ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'].forEach(function (wk, idx) {
          var t = make('text', { x: px(idx) - 8, y: h - 6, fill: '#475569', 'font-size': 8.5 });
          t.textContent = wk;
        });
        if (targetLine) {
          make('line', {
            x1: px(targetLine.x1), y1: py(targetLine.y1),
            x2: px(targetLine.x2), y2: py(targetLine.y2),
            stroke: '#b45309', 'stroke-width': 1.5, 'stroke-dasharray': '4 3',
          });
        }
        var dParts = [];
        points.forEach(function (v, idx) {
          if (v == null || !Number.isFinite(Number(v))) return;
          dParts.push((dParts.length ? 'L' : 'M') + px(idx).toFixed(1) + ',' + py(Number(v)).toFixed(1));
        });
        if (dParts.length >= 2) {
          make('path', { d: dParts.join(' '), fill: 'none', stroke: opts.color || '#0f766e', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
        }
        points.forEach(function (v, idx) {
          if (v == null || !Number.isFinite(Number(v))) return;
          make('circle', { cx: px(idx).toFixed(1), cy: py(Number(v)).toFixed(1), r: 3.5, fill: opts.color || '#0f766e' });
        });
        return svg;
      }

      var series = (detail && detail.sixWeekMinutes) || (detail && detail.weeklySeries) || [Math.max(10, st.weeklyMinutes - 18), Math.max(10, st.weeklyMinutes - 15), Math.max(10, st.weeklyMinutes - 12), Math.max(12, st.weeklyMinutes - 6), Math.max(15, st.weeklyMinutes - 3), st.weeklyMinutes];
      var paceWeeks = getPaceWeeks();
      var stepSeries = (detail && Array.isArray(detail.sixWeekSteps)) ? detail.sixWeekSteps : [null, null, null, null, st.initialStep || st.currentStep, st.currentStep];
      var wcpmSeries = (detail && Array.isArray(detail.sixWeekWcpm)) ? detail.sixWeekWcpm : [null, null, null, null, null, st.latestWcpm != null ? st.latestWcpm : null];
      var grid = el('div', 'dc-drawer-grid');

      var chartBox = el('div');
      chartBox.appendChild(el('strong', '', series.length + '-Week Active Reading Minutes (Target: ' + st.weeklyGoalMin + 'm)'));
      if (typeof document.createElementNS === 'function') {
        chartBox.appendChild(buildSparklineSvg(series, st.weeklyGoalMin));
      }
      grid.appendChild(chartBox);

      var ovBox = el('div');
      ovBox.appendChild(el('strong', '', 'Teacher Overrides (Applies to Student Device)'));
      var stepRow = el('div', 'dc-actions');
      var stepSel = el('select');
      stepSel.setAttribute('aria-label', 'Set Pathway step');
      for (var stp = 1; stp <= 16; stp += 1) {
        var o = el('option', '', stp >= 11 ? ('Step ' + stp + ' (PowerUp)') : ('Step ' + stp));
        o.value = String(stp);
        if (stp === Number(st.currentStep)) o.selected = true;
        stepSel.appendChild(o);
      }
      var stepBtn = el('button', 'dc-btn dc-btn-primary', 'Update Step');
      stepBtn.type = 'button';
      stepBtn.addEventListener('click', function () {
        applyTeacherOverrideAction(st.code, { action: 'set_step', step: Number(stepSel.value) });
      });
      stepRow.appendChild(stepSel);
      stepRow.appendChild(stepBtn);
      ovBox.appendChild(stepRow);

      var goalRow = el('div', 'dc-actions');
      var goalLbl = el('label', 'hint', 'IEP Weekly Goal (15–120 min):');
      goalLbl.setAttribute('for', 'dc-override-goal-input');
      var goalInp = el('input', 'dc-input');
      goalInp.type = 'number';
      goalInp.id = 'dc-override-goal-input';
      goalInp.min = '15';
      goalInp.max = '120';
      goalInp.step = '5';
      goalInp.value = String(Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin) || 45))));
      goalInp.setAttribute('aria-label', 'Set weekly minutes goal (15 to 120 minutes)');
      var goalBtn = el('button', 'dc-btn', 'Update Weekly Goal');
      goalBtn.type = 'button';
      goalBtn.id = 'dc-override-goal-btn';
      goalBtn.addEventListener('click', function () {
        var clamped = Math.max(15, Math.min(120, Math.round(Number(goalInp.value) || 45)));
        goalInp.value = String(clamped);
        applyTeacherOverrideAction(st.code, { action: 'set_weekly_goal', weeklyGoalMin: clamped });
      });
      goalRow.appendChild(goalLbl);
      goalRow.appendChild(goalInp);
      goalRow.appendChild(goalBtn);
      ovBox.appendChild(goalRow);

      var accommRow = el('div', 'dc-actions');
      var untimedLbl = el('label', 'dc-inline-check');
      var untimedCb = el('input');
      untimedCb.type = 'checkbox';
      untimedCb.id = 'dc-override-untimed';
      untimedCb.checked = Boolean(st.untimedMode);
      untimedLbl.appendChild(untimedCb);
      untimedLbl.appendChild(el('span', '', 'Untimed Mode (IEP)'));
      accommRow.appendChild(untimedLbl);

      var langLbl = el('label', 'hint', 'Home Language:');
      langLbl.setAttribute('for', 'dc-override-home-lang');
      var langSel = el('select', 'dc-input');
      langSel.id = 'dc-override-home-lang';
      langSel.setAttribute('aria-label', 'Home Language for L1 Transfer');
      [
        ['en', 'English (en)'],
        ['es', 'Español (es)'],
        ['fr', 'Français (fr)'],
        ['zh', '中文 (zh)'],
        ['ar', 'العربية (ar)'],
        ['vi', 'Tiếng Việt (vi)'],
        ['pt', 'Português (pt)'],
      ].forEach(function (pair) {
        var lo = el('option', '', pair[1]);
        lo.value = pair[0];
        if ((st.homeLanguage || 'en') === pair[0]) lo.selected = true;
        langSel.appendChild(lo);
      });
      accommRow.appendChild(langLbl);
      accommRow.appendChild(langSel);

      var accommBtn = el('button', 'dc-btn', 'Save IEP Accommodations');
      accommBtn.type = 'button';
      accommBtn.id = 'dc-override-accomm-btn';
      accommBtn.addEventListener('click', function () {
        applyTeacherOverrideAction(st.code, {
          action: 'set_accommodations',
          untimedMode: Boolean(untimedCb.checked),
          homeLanguage: String(langSel.value || 'en'),
        });
      });
      accommRow.appendChild(accommBtn);
      ovBox.appendChild(accommRow);

      var initialOverrides = (detail && Array.isArray(detail.recentOverrides))
        ? detail.recentOverrides.slice()
        : ((detail && Array.isArray(detail.pendingOverrides))
          ? detail.pendingOverrides.map(function (ov) { return Object.assign({ appliedAt: '', status: 'pending' }, ov); })
          : (Array.isArray(st.recentOverrides) ? st.recentOverrides.slice() : []));
      st.recentOverrides = initialOverrides;
      var ovStatusBox = el('div', 'dc-override-status-box');
      ovStatusBox.id = 'dc-drawer-overrides';
      renderOverrideStatusList(ovStatusBox, initialOverrides);
      ovBox.appendChild(ovStatusBox);

      if (state.liveMode && syncClient && syncClient.isConfigured() && typeof syncClient.revokeStudentSyncTokens === 'function') {
        var revRow = el('div', 'dc-actions');
        var revBtn = el('button', 'dc-btn', 'Revoke QR Sync Tokens');
        revBtn.type = 'button';
        revBtn.id = 'dc-revoke-sync-tokens';
        revBtn.addEventListener('click', async function () {
          try {
            var revRes = await syncClient.revokeStudentSyncTokens(st.code);
            var nRev = (revRes && typeof revRes.revokedCount === 'number') ? revRes.revokedCount : null;
            var msg = nRev != null
              ? ('Revoked ' + nRev + ' QR sync token' + (nRev === 1 ? '' : 's') + ' for ' + st.code + '.')
              : ('Revoked QR sync tokens for ' + st.code + '.');
            if ($('dc-connect-status')) $('dc-connect-status').textContent = msg;
            revBtn.textContent = nRev != null ? ('Revoked (' + nRev + ')') : 'Revoked';
          } catch (err) {
            if ($('dc-connect-status')) {
              $('dc-connect-status').textContent = 'Could not revoke QR sync tokens: ' + ((err && err.message) || 'request failed.');
            }
          }
        });
        revRow.appendChild(revBtn);
        ovBox.appendChild(revRow);
      }
      grid.appendChild(ovBox);
      host.appendChild(grid);
      var trendWrap = el('div', 'dc-trend-wrap');
      var stepStats = computeTrendSlope(stepSeries);
      var stepCard = el('div', 'dc-trend-card');
      stepCard.setAttribute('data-trend-kind', 'steps');
      stepCard.appendChild(el('strong', '', '6-Week Step Velocity (Target: 1 step / ' + paceWeeks + ' wk)'));
      if (typeof document.createElementNS === 'function') {
        stepCard.appendChild(buildTrendSvg(stepSeries, { title: '6-week step velocity with criterion-referenced pace target', color: '#0f766e', targetSlopePerWeek: 1 / paceWeeks }));
      }
      stepCard.appendChild(el('p', 'hint', stepStats.count + ' dated point(s) · ' + (stepStats.ready ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk)') : stepStats.label)));
      trendWrap.appendChild(stepCard);

      var wcpmStats = computeTrendSlope(wcpmSeries);
      var wcpmCard = el('div', 'dc-trend-card');
      wcpmCard.setAttribute('data-trend-kind', 'wcpm');
      wcpmCard.appendChild(el('strong', '', '6-Week Oral Fluency (WCPM)'));
      if (typeof document.createElementNS === 'function') {
        wcpmCard.appendChild(buildTrendSvg(wcpmSeries, { title: '6-week oral WCPM trend', color: '#1d4ed8' }));
      }
      wcpmCard.appendChild(el('p', 'hint', wcpmStats.count + ' dated point(s) · ' + (wcpmStats.ready ? (wcpmStats.label + ' (' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk)') : wcpmStats.label)));
      trendWrap.appendChild(wcpmCard);
      host.appendChild(trendWrap);

      var actions = el('div', 'dc-actions');
      var pwA = el('a', 'dc-btn dc-btn-primary', 'Launch Student Pathway (Step ' + st.currentStep + ')');
      pwA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
      actions.appendChild(pwA);
      var certA = el('a', 'dc-btn', 'Print Milestone Certificate');
      certA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=cert';
      actions.appendChild(certA);
      var certDlBtn = el('button', 'dc-btn', 'Download Reading Certificate (.html)');
      certDlBtn.type = 'button';
      certDlBtn.id = 'dc-detail-certificate';
      certDlBtn.addEventListener('click', function () {
        var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var html = buildMilestoneCertificatesDocument([st], {
          lang: lang,
          className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
        });
        downloadBlob('reading-certificate-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(certDlBtn);
      var famA = el('a', 'dc-btn', 'Print Bilingual Family Note');
      famA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=family';
      actions.appendChild(famA);
      var careBtn = el('button', 'dc-btn', 'Download 1-Page Caregiver Summary (.html)');
      careBtn.type = 'button';
      careBtn.id = 'dc-detail-family-note';
      careBtn.addEventListener('click', function () {
        var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
        var i18n = CAREGIVER_I18N[lang];
        var signedSlope = (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek;
        var trendLine = stepStats.ready
          ? i18n.trendReady(signedSlope, stepStats.label)
          : i18n.trendBuilding;
        var html = buildCaregiverNotesDocument([st], { lang: lang, trendByCode: Object.fromEntries([[st.code, trendLine]]) });
        downloadBlob('caregiver-note-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(careBtn);
      var iepBtn = el('button', 'dc-btn', '1-Page IEP / MTSS Progress Brief (.html)');
      iepBtn.type = 'button';
      iepBtn.id = 'dc-detail-iep-brief';
      iepBtn.addEventListener('click', function () {
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var html = buildStudentIepBriefHtml(st, {
          className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
          skillGroups: (activeCls && activeCls.skillGroups) || [],
          paceWeeks: paceWeeks,
          stepStats: stepStats,
          wcpmStats: wcpmStats,
          sixWeekMinutes: series,
          sixWeekSteps: stepSeries,
          sixWeekWcpm: wcpmSeries,
        });
        downloadBlob('iep-mtss-brief-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(iepBtn);
      var oralA = el('a', 'dc-btn', '1-Min Oral Reading Check');
      oralA.href = 'packets-literacy-cbm.html';
      actions.appendChild(oralA);
      var closeBtn = el('button', 'dc-btn', 'Close Deep-Dive');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () {
        host.hidden = true;
        document.querySelectorAll('#dc-student-tbody tr.is-active-row').forEach(function (r) { r.classList.remove('is-active-row'); });
      });
      actions.appendChild(closeBtn);
      host.appendChild(actions);
      document.querySelectorAll('#dc-student-tbody tr').forEach(function (r) {
        r.classList.toggle('is-active-row', r.getAttribute('data-student-row') === st.code);
      });
      if (typeof host.scrollIntoView === 'function') {
        try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      }
    }

    function renderKpis(clsDash, schBoard, distBoard) {
      var host = $('dc-kpi-row');
      if (!host) return;
      clear(host);
      var grpCount = (clsDash && clsDash.skillGroups) ? clsDash.skillGroups.length : 0;
      var clsMet = (clsDash && clsDash.usageSummary) ? clsDash.usageSummary.met : 0;
      var clsTotal = (clsDash && clsDash.studentCount) || 0;
      var clsMetPct = (clsDash && clsDash.usageSummary && clsDash.usageSummary.metPct) || 0;
      var kpis = [
        ['District Learners', String((distBoard && distBoard.studentCount) || clsTotal)],
        ['Class Goal Met (' + clsMet + '/' + clsTotal + ')', String(clsMetPct) + '%'],
        ['Skill-Grouped 5-Min DI', grpCount === 1 ? '1 group' : (String(grpCount) + ' groups')],
        ['Schools Connected', String((distBoard && distBoard.schoolCount) || 1)],
      ];
      kpis.forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('div', 'dc-kpi-val', pair[1]));
        host.appendChild(box);
      });
    }

    function renderClassPanel(clsDash) {
      var grpHost = $('dc-skill-groups');
      var tbody = $('dc-student-tbody');
      if (!grpHost || !tbody) return;
      clear(grpHost);
      clear(tbody);
      if (!clsDash) return;

      var groups = Array.isArray(clsDash.skillGroups) ? clsDash.skillGroups : [];
      if (!groups.length) {
        grpHost.appendChild(el('p', 'hint', 'No active 5-minute teacher check-in flags in this class right now.'));
      } else {
        var sheetBar = el('div', 'dc-actions dc-no-print');
        var sheetBtn = el('button', 'dc-btn', 'Download 1-Page Small-Group Reteach Sheet (.html)');
        sheetBtn.type = 'button';
        sheetBtn.id = 'dc-print-reteach-sheet';
        sheetBtn.addEventListener('click', function () {
          var html = buildSmallGroupReteachHtml(clsDash);
          if (html) {
            downloadBlob('small-group-reteach-' + String(clsDash.id || 'class').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
          }
        });
        sheetBar.appendChild(sheetBtn);
        var copyBtn = el('button', 'dc-btn', 'Copy 5-Min DI Summary');
        copyBtn.type = 'button';
        copyBtn.id = 'dc-copy-di-summary';
        copyBtn.addEventListener('click', function () {
          var lines = ['5-Min Small-Group DI Queue — ' + (clsDash.name || 'Class')];
          groups.forEach(function (g) {
            var who = g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ');
            var wPart = (g.words && g.words.length) ? (' · Words: ' + g.words.join(', ')) : '';
            lines.push('- Step ' + g.step + ' — ' + g.skillName + ': ' + who + wPart);
          });
          var txt = lines.join('\n');
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            Promise.resolve(navigator.clipboard.writeText(txt)).then(function () {
              copyBtn.textContent = 'Copied ' + groups.length + (groups.length === 1 ? ' group!' : ' groups!');
            }).catch(function () {
              copyBtn.textContent = 'Clipboard unavailable';
            });
          } else {
            copyBtn.setAttribute('data-copied-summary', txt);
            copyBtn.textContent = 'Summary ready (' + groups.length + ')';
          }
        });
        sheetBar.appendChild(copyBtn);
        grpHost.appendChild(sheetBar);
        groups.forEach(function (g) {
          var card = el('div', 'dc-group-card');
          card.setAttribute('data-skill-group', g.id);
          var names = g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ');
          card.appendChild(el('strong', '', 'Step ' + g.step + ' — ' + g.skillName + ' (' + g.students.length + ' ' + (g.students.length === 1 ? 'learner' : 'learners') + ')'));
          card.appendChild(el('p', '', 'Learners: ' + names + (g.words && g.words.length ? (' · Focus words: ' + g.words.join(', ')) : '')));
          if (Array.isArray(g.l1Notes) && g.l1Notes.length) {
            card.appendChild(el('p', 'dc-l1-pill', 'L1 Phonological Transfer Note: ' + g.l1Notes[0] + ' (try 3-min contrastive listening first)'));
          }
          var row = el('div', 'dc-actions');
          var diA = el('a', 'dc-btn dc-btn-primary', g.diStudioLabel || 'Launch 5-min Small-Group DI');
          diA.href = g.diStudioHref || 'packets-chain-teach.html';
          row.appendChild(diA);
          var sbA = el('a', 'dc-btn', 'Print 1-Page Skill Builder');
          sbA.href = g.skillBuilderHref || ('packets-pathway.html#step=' + g.step + '&builder=1');
          row.appendChild(sbA);
          var wpA = el('a', 'dc-btn', 'Send to Weekly Rotation Planner');
          wpA.href = g.weekPlannerHref || 'packets-week-planner.html';
          row.appendChild(wpA);
          var oralA = el('a', 'dc-btn', '1-Min Oral Reading Check');
          oralA.href = g.oralCheckHref || 'packets-literacy-cbm.html';
          row.appendChild(oralA);
          var clearBtn = el('button', 'dc-btn', 'Mark Retaught & Clear');
          clearBtn.type = 'button';
          clearBtn.setAttribute('data-clear-group', g.id);
          clearBtn.addEventListener('click', function () {
            (g.students || []).forEach(function (stObj) {
              applyTeacherOverrideAction(stObj.code, { action: 'mark_retaught', alertId: g.id });
            });
          });
          row.appendChild(clearBtn);
          card.appendChild(row);
          grpHost.appendChild(card);
        });
      }

      var allStudents = clsDash.students || [];
      var qStr = String(state.rosterQuery || '').trim().toLowerCase();
      var fMode = state.rosterFilter || 'all';
      var filteredStudents = allStudents.filter(function (st) {
        if (qStr) {
          var hay = (String(st.displayAlias || '') + ' ' + String(st.code || '')).toLowerCase();
          if (hay.indexOf(qStr) < 0) return false;
        }
        if (fMode === 'di') return Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
        if (fMode === 'minutes') return st.usageStatus === 'needs_minutes';
        if (fMode === 'met') return st.usageStatus === 'met';
        return true;
      });
      var sortMode = state.rosterSort || 'code';
      filteredStudents = filteredStudents.slice().sort(function (a, b) {
        if (sortMode === 'di_first') {
          var aD = (a.needsTeacherAlerts || []).length;
          var bD = (b.needsTeacherAlerts || []).length;
          if (bD !== aD) return bD - aD;
        } else if (sortMode === 'minutes_asc') {
          var aM = Number(a.weeklyMinutes || 0);
          var bM = Number(b.weeklyMinutes || 0);
          if (aM !== bM) return aM - bM;
        } else if (sortMode === 'step_asc') {
          var aS = Number(a.currentStep || 1);
          var bS = Number(b.currentStep || 1);
          if (aS !== bS) return aS - bS;
        }
        return String(a.displayAlias || a.code || '').localeCompare(String(b.displayAlias || b.code || ''));
      });
      var countEl = $('dc-roster-count');
      if (countEl) countEl.textContent = 'Showing ' + filteredStudents.length + ' of ' + allStudents.length + ' learners';
      state.lastFilteredStudents = filteredStudents;

      filteredStudents.forEach(function (st) {
        var tr = el('tr');
        tr.setAttribute('data-student-row', st.code);
        tr.appendChild(el('td', '', st.displayAlias || st.code));
        var stepText = 'Step ' + st.currentStep + (st.secondaryTrack ? (' (' + st.secondaryTrack + ')') : '');
        tr.appendChild(el('td', '', stepText));
        var minTd = el('td');
        var minPct = st.weeklyGoalMin > 0 ? Math.max(0, Math.min(100, Math.round((Number(st.weeklyMinutes || 0) / Number(st.weeklyGoalMin)) * 100))) : 0;
        var minColor = st.usageStatus === 'met' ? '#15803d' : (st.usageStatus === 'on_track' ? '#2563eb' : '#d97706');
        var svgNs = 'http://www.w3.org/2000/svg';
        var gSvg = document.createElementNS(svgNs, 'svg');
        gSvg.setAttribute('viewBox', '0 0 52 8');
        gSvg.setAttribute('width', '52');
        gSvg.setAttribute('height', '8');
        gSvg.setAttribute('role', 'img');
        gSvg.setAttribute('aria-label', minPct + '% of weekly active minutes goal');
        gSvg.setAttribute('data-minutes-gauge', '1');
        gSvg.style.verticalAlign = 'middle';
        gSvg.style.marginLeft = '6px';
        var track = document.createElementNS(svgNs, 'rect');
        track.setAttribute('x', '0'); track.setAttribute('y', '0'); track.setAttribute('width', '52'); track.setAttribute('height', '8'); track.setAttribute('rx', '4'); track.setAttribute('fill', '#e2e8f0');
        var fill = document.createElementNS(svgNs, 'rect');
        fill.setAttribute('x', '0'); fill.setAttribute('y', '0'); fill.setAttribute('width', String(Math.round((minPct / 100) * 52))); fill.setAttribute('height', '8'); fill.setAttribute('rx', '4'); fill.setAttribute('fill', minColor);
        gSvg.appendChild(track);
        gSvg.appendChild(fill);
        minTd.appendChild(document.createTextNode(st.weeklyMinutes + ' / ' + st.weeklyGoalMin + ' min'));
        minTd.appendChild(gSvg);
        tr.appendChild(minTd);
        var badgeTd = el('td');
        var bCls = st.usageStatus === 'met' ? 'dc-badge dc-badge-met' : (st.usageStatus === 'on_track' ? 'dc-badge dc-badge-track' : 'dc-badge dc-badge-need');
        var bLbl = st.usageStatus === 'met' ? 'Goal met' : (st.usageStatus === 'on_track' ? 'On track' : 'Needs minutes');
        badgeTd.appendChild(el('span', bCls, bLbl));
        tr.appendChild(badgeTd);
        tr.appendChild(el('td', '', st.firstTryPct != null ? (st.firstTryPct + '%') : '—'));
        tr.appendChild(el('td', '', st.latestWcpm != null ? (st.latestWcpm + ' WCPM' + (st.latestOralAccuracy != null ? (' (' + st.latestOralAccuracy + '%)') : '')) : '—'));
        tr.appendChild(el('td', '', st.needsTeacherAlerts && st.needsTeacherAlerts.length ? st.needsTeacherAlerts.map(function (a) { return 'Step ' + a.step + ' — ' + (a.skillName || ''); }).join('; ') : 'None'));

        var actTd = el('td', 'dc-no-print');
        var actWrap = el('div', 'dc-row-actions');
        var inspBtn = el('button', 'dc-btn', 'Inspect');
        inspBtn.type = 'button';
        inspBtn.setAttribute('data-inspect-student', st.code);
        inspBtn.addEventListener('click', function () { openStudentDrawer(st); });
        actWrap.appendChild(inspBtn);
        var openA = el('a', 'dc-btn', 'Pathway');
        openA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
        actWrap.appendChild(openA);
        actTd.appendChild(actWrap);
        tr.appendChild(actTd);
        tbody.appendChild(tr);
      });
    }

    function renderSchoolPanel(schBoard) {
      var chartHost = $('dc-step-chart');
      var distHost = $('dc-step-dist');
      var tbody = $('dc-school-tbody');
      if (!distHost || !tbody) return;
      clear(distHost);
      clear(tbody);
      if (!schBoard) return;
      renderStepBarChart(chartHost, schBoard.stepDistribution);
      for (var s = 1; s <= 16; s += 1) {
        var cell = el('div', 'dc-step-cell');
        cell.appendChild(el('span', 'hint', s >= 11 ? ('Step ' + s + ' PU') : ('Step ' + s)));
        cell.appendChild(el('strong', '', String((schBoard.stepDistribution && schBoard.stepDistribution[s]) || 0)));
        distHost.appendChild(cell);
      }
      (schBoard.classes || []).forEach(function (c) {
        var tr = el('tr');
        tr.appendChild(el('td', '', c.name));
        tr.appendChild(el('td', '', c.gradeBand || ''));
        tr.appendChild(el('td', '', String(c.studentCount || 0)));
        tr.appendChild(el('td', '', String(c.usageMetPct || 0) + '%'));
        tr.appendChild(el('td', '', String(c.activeAlerts || 0)));
        tbody.appendChild(tr);
      });
    }

    function renderDistrictPanel(distBoard) {
      var tbody = $('dc-district-tbody');
      if (!tbody) return;
      clear(tbody);
      if (!distBoard) return;
      (distBoard.schools || []).forEach(function (sc) {
        var tr = el('tr');
        tr.appendChild(el('td', '', sc.name));
        tr.appendChild(el('td', '', String(sc.classCount || 0)));
        tr.appendChild(el('td', '', String(sc.studentCount || 0)));
        tr.appendChild(el('td', '', String(sc.usageMetPct || 0) + '%'));
        tr.appendChild(el('td', '', String(sc.activeAlerts || 0)));
        tbody.appendChild(tr);
      });
    }

    function renderGrowthPanel(ds) {
      var host = $('dc-growth-summary');
      if (!host || !ds) return;
      clear(host);
      var allStudents = [];
      Object.keys(ds.classDashboards || {}).forEach(function (cid) {
        ((ds.classDashboards[cid] && ds.classDashboards[cid].students) || []).forEach(function (st) {
          allStudents.push(st);
        });
      });
      var counts = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
      allStudents.forEach(function (st) {
        var alCount = (st.needsTeacherAlerts || []).length;
        var grp = st.supportGroup || (alCount >= 2 ? 'specialist_checkin' : (alCount === 1 ? 'targeted_5min_di' : (st.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
        counts[grp] = (counts[grp] || 0) + 1;
      });
      var cards = [
        ['On Pace', String(counts.on_pace)],
        ['Boost Weekly Minutes', String(counts.boost_minutes)],
        ['Targeted 5-Min DI', String(counts.targeted_5min_di)],
        ['Specialist Check-In', String(counts.specialist_checkin)],
      ];
      cards.forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('div', 'dc-kpi-val', pair[1]));
        host.appendChild(box);
      });
    }

    function renderPulseBar(clsDash, livePulse) {
      var bar = $('dc-pulse-bar');
      if (!bar) return;
      clear(bar);
      if (!clsDash) {
        bar.hidden = true;
        return;
      }
      bar.hidden = state.activeTab && state.activeTab !== 'class';
      var students = clsDash.students || [];
      var activeNow = livePulse ? livePulse.activeNowCount : students.filter(function (s) { return s.usageStatus !== 'needs_minutes'; }).length;
      var certsReady = livePulse ? livePulse.certificatesReadyCount : students.filter(function (s) { return Number(s.stepsGained || 0) > 0; }).length;
      var oralDone = livePulse ? livePulse.oralChecksCount : students.filter(function (s) { return s.latestWcpm != null; }).length;
      var alertsN = (clsDash.skillGroups || []).length;
      bar.appendChild(el('strong', '', 'Classroom Pulse:'));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Active: ' + activeNow));
      bar.appendChild(el('span', 'dc-pulse-chip', '5-Min DI Waiting: ' + alertsN));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Certificates Ready: ' + certsReady));
      if (certsReady > 0) {
        var readyStudents = (livePulse && Array.isArray(livePulse.certificatesToPrint) && livePulse.certificatesToPrint.length)
          ? livePulse.certificatesToPrint.map(function (c) {
              var found = students.find(function (s) { return s.code === c.code; });
              return found || { code: c.code, displayAlias: c.displayAlias || c.code, currentStep: c.step || 1, stepsGained: c.stepsGained || 1 };
            })
          : students.filter(function (s) { return Number(s.stepsGained || 0) > 0; });
        var certReadyBtn = el('button', 'dc-btn', 'Print Ready Certificates (.html)');
        certReadyBtn.type = 'button';
        certReadyBtn.id = 'dc-print-ready-certs';
        certReadyBtn.addEventListener('click', function () {
          var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
          var targets = readyStudents.length ? readyStudents : students;
          if (!targets.length) return;
          var html = buildMilestoneCertificatesDocument(targets, {
            lang: lang,
            className: (clsDash.classInfo && clsDash.classInfo.name) || clsDash.name || '',
          });
          downloadBlob('reading-certificates-' + String((clsDash.classInfo && clsDash.classInfo.id) || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
        });
        bar.appendChild(certReadyBtn);
      }
      bar.appendChild(el('span', 'dc-pulse-chip', 'Oral WCPM Logged: ' + oralDone));
      var pulseBtn = el('button', 'dc-btn dc-pulse-toggle', state.pulseTimer ? 'Live Pulse: On (15s)' : 'Live Pulse: Off');
      pulseBtn.type = 'button';
      pulseBtn.id = 'dc-toggle-live-pulse';
      pulseBtn.setAttribute('aria-pressed', state.pulseTimer ? 'true' : 'false');
      pulseBtn.addEventListener('click', toggleLivePulse);
      bar.appendChild(pulseBtn);
    }

    function renderDataset(ds) {
      state.dataset = ds;
      var dashSec = $('dc-dashboard');
      if (dashSec) dashSec.hidden = !ds;
      if (!ds) return;

      var sel = $('dc-class-select');
      if (sel) {
        clear(sel);
        (ds.classes || []).forEach(function (c) {
          var opt = el('option', '', c.name || c.id);
          opt.value = c.id;
          sel.appendChild(opt);
        });
        if (!state.activeClassId || !ds.classDashboards[state.activeClassId]) {
          state.activeClassId = ds.classes && ds.classes[0] ? ds.classes[0].id : '';
        }
        sel.value = state.activeClassId;
      }

      var activeCls = ds.classDashboards[state.activeClassId] || null;
      renderPulseBar(activeCls, state.livePulse || null);
      renderKpis(activeCls, ds.schoolBoard, ds.districtBoard);
      renderClassPanel(activeCls);
      renderSchoolPanel(ds.schoolBoard);
      renderDistrictPanel(ds.districtBoard);
      renderGrowthPanel(ds);
    }

    function buildStudentLaunchUrl(st, syncInfo) {
      var rel = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
      if (syncInfo && syncInfo.hub && syncInfo.token) {
        rel += '&hub=' + encodeURIComponent(syncInfo.hub) + '&syncToken=' + encodeURIComponent(syncInfo.token);
        if (syncInfo.mode === 'apps_script' && !/^https:\/\/script\.google(?:usercontent)?\.com\//i.test(syncInfo.hub)) {
          rel += '&hubMode=apps_script';
        }
      }
      if (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol)) {
        var dir = window.location.href.replace(/[^/]*([?#].*)?$/, '');
        return dir + rel;
      }
      return rel;
    }

    async function renderCodeCards() {
      var host = $('dc-badges-sheet');
      if (!host || !state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      clear(host);
      host.hidden = false;
      host.appendChild(el('h2', '', 'Printable QR Student Launch Cards — ' + (activeCls.classInfo ? activeCls.classInfo.name : 'Class')));
      var includeSync = Boolean($('dc-qr-include-sync') && $('dc-qr-include-sync').checked && state.liveMode && syncClient && syncClient.isConfigured());
      var cfg = includeSync ? syncClient.getConfig() : null;
      host.appendChild(el('p', 'hint', includeSync
        ? 'Cut out cards so early readers scan their QR badge to open their step with a 7-day student Hub sync token (scoped to this learner, revocable in Learner Deep-Dive).'
        : 'Cut out cards so early readers scan their QR badge on any Chromebook or tablet to open their exact Guided Reading Pathway step without passwords.'));
      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      var grid = el('div', 'dc-badges-grid');
      var studentsList = activeCls.students || [];
      for (var idx = 0; idx < studentsList.length; idx += 1) {
        var st = studentsList[idx];
        var syncInfo = null;
        if (includeSync && cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script') && cfg.endpointUrl && typeof syncClient.issueStudentSyncToken === 'function') {
          try {
            var tokJson = await syncClient.issueStudentSyncToken(st.code, 7);
            if (tokJson && tokJson.token) {
              syncInfo = { hub: cfg.endpointUrl, token: tokJson.token, mode: cfg.mode };
            }
          } catch (_) {}
        }
        var card = el('div', 'dc-code-card');
        card.setAttribute('data-qr-card', st.code);
        card.appendChild(el('strong', '', icons[idx % icons.length] + ' ' + (st.displayAlias || st.code)));
        var launchUrl = buildStudentLaunchUrl(st, syncInfo);
        var qrSvg = buildQrSvg(launchUrl);
        if (qrSvg) card.appendChild(qrSvg);
        card.appendChild(el('p', '', 'Code: ' + st.code));
        card.appendChild(el('p', 'hint', 'Start: Step ' + st.currentStep + (st.currentStep >= 11 ? ' (PowerUp)' : '') + (syncInfo ? ' · Hub sync' : '')));
        grid.appendChild(card);
      }
      host.appendChild(grid);
      var row = el('div', 'dc-actions dc-no-print');
      var pr = el('button', 'dc-btn dc-btn-primary', 'Print QR Student Cards');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'dc-btn', 'Hide Code Cards');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(hd);
      host.appendChild(row);
    }

    function syncQrOptionAvailability() {
      var cb = $('dc-qr-include-sync');
      if (!cb) return;
      var cfg = (syncClient && typeof syncClient.getConfig === 'function') ? syncClient.getConfig() : null;
      var supportedMode = Boolean(cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script'));
      var liveReady = Boolean(state.liveMode && syncClient && syncClient.isConfigured() && supportedMode && state.sourceKind !== 'class_mailbox');
      cb.disabled = !liveReady;
      if (!liveReady) cb.checked = false;
      cb.title = liveReady
        ? 'Embed a 7-day student Hub sync token in each student QR card fragment (self-hosted Docker or Google Workspace Apps Script Hub).'
        : 'Connect to a live District Hub (self-hosted Docker or Google Workspace Apps Script) to issue student QR sync tokens.';
    }

    function openChromebookKiosk() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls || !Array.isArray(activeCls.students) || !activeCls.students.length) return;
      var rosterParam = activeCls.students.map(function (st) {
        return encodeURIComponent(st.code) + ':' + Number(st.currentStep || 1);
      }).join(',');
      window.open('packets-pathway.html#zen=1&roster=' + rosterParam, '_blank', 'noopener');
    }

    function exportConsolidatedCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var header = ['learner_code', 'class_id', 'current_step', 'secondary_track', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'needs_teacher_count'];
      var lines = [header.join(',')];
      (activeCls.students || []).forEach(function (st) {
        lines.push([st.code, st.classId, st.currentStep, st.secondaryTrack || '', st.weeklyMinutes, st.weeklyGoalMin, st.usageStatus, st.firstTryPct == null ? '' : st.firstTryPct, (st.needsTeacherAlerts || []).length].map(csvCell).join(','));
      });
      downloadBlob('district-console-' + (state.activeClassId || 'class') + '.csv', lines.join('\n') + '\n', 'text/csv;charset=utf-8');
    }

    function syncModeUi() {
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var urlLbl = $('dc-hub-url-label');
      var urlInp = $('dc-hub-url');
      var tokLbl = $('dc-hub-token-label');
      var tokInp = $('dc-hub-token');
      var btn = $('dc-connect-btn');
      var hint = $('dc-hub-mode-hint');
      if (mode === 'class_mailbox') {
        if (urlLbl) urlLbl.textContent = 'Full Class Mailbox Web App URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'Full Class Mailbox private admin token (never saved)';
        if (tokInp) tokInp.placeholder = 'Admin token from your Full Class Mailbox';
        if (btn) btn.textContent = 'Pull Class Mailbox Submissions';
        if (hint) hint.textContent = 'Reads saved Google Drive submissions directly from your existing Full Class Mailbox Web App (POST text/plain; zero extra Apps Script needed).';
      } else if (mode === 'apps_script') {
        if (urlLbl) urlLbl.textContent = 'Google Workspace District Hub URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Token from District Hub Script Properties';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        if (hint) hint.textContent = 'Connects to your district Google Sheets District Hub Web App for multi-school RBAC, backpacks, and overrides.';
      } else {
        if (urlLbl) urlLbl.textContent = 'District Hub URL';
        if (urlInp) urlInp.placeholder = 'https://reading.mydistrict.org or http://localhost:8787';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Issued by your district IT admin';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        if (hint) hint.textContent = 'Point to your self-hosted Docker Hub (district-hub/), Google Workspace District Hub, or existing Full Class Mailbox Web App URL.';
      }
    }

    function syncSnapshotButton() {
      var btn = $('dc-save-snapshot-btn');
      if (!btn) return;
      btn.hidden = !(Array.isArray(state.loadedSessions) && state.loadedSessions.length > 0);
    }

    function saveLocalSnapshot() {
      if (!Array.isArray(state.loadedSessions) || !state.loadedSessions.length) return;
      var snap = {
        kind: 'alloflow-packet-results-bundle',
        schemaVersion: 1,
        source: state.sourceKind || 'class_mailbox',
        exportedAt: new Date().toISOString(),
        sessions: state.loadedSessions,
      };
      var dateTag = new Date().toISOString().slice(0, 10);
      downloadBlob('class-mailbox-snapshot-' + dateTag + '.json', JSON.stringify(snap, null, 2), 'application/json;charset=utf-8');
    }

    async function postMailboxJson(endpointUrl, payload) {
      var fetchFn = (root && typeof root.fetch === 'function') ? root.fetch : (typeof fetch === 'function' ? fetch : null);
      if (!fetchFn) throw new Error('Network fetch is unavailable in this browser.');
      var resp = await fetchFn(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify(payload),
      });
      if (!resp || !resp.ok) {
        throw new Error('Class Mailbox returned HTTP ' + (resp ? resp.status : 'error') + '.');
      }
      var raw = typeof resp.text === 'function' ? await resp.text() : JSON.stringify(await resp.json());
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Class Mailbox returned an unreadable response.');
      }
      return parsed;
    }

    async function pullClassMailbox(rawUrl, rawToken) {
      var status = $('dc-connect-status');
      var urlCheck = validateClassMailboxUrl(rawUrl);
      if (!urlCheck.ok) {
        if (status) status.textContent = urlCheck.error;
        return;
      }
      var token = String(rawToken || '').trim();
      if (!token) {
        if (status) status.textContent = 'Enter your Full Class Mailbox private admin token.';
        return;
      }
      if (token.indexOf('lite1_') === 0) {
        if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
        return;
      }
      if (status) status.textContent = 'Checking Full Class Mailbox...';
      try {
        var hello = await postMailboxJson(urlCheck.url, { a: 'hello' });
        if (hello && hello.lite === true) {
          if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
          return;
        }
        if (!hello || hello.ok !== true) {
          throw new Error('This endpoint did not answer as a Full Class Mailbox.');
        }
        if (hello.v != null && Number(hello.v) > 0 && Number(hello.v) < 29) {
          throw new Error('Your Full Class Mailbox is v' + hello.v + '. Redeploy v29 or newer to pull Drive submissions.');
        }

        if (status) status.textContent = 'Listing Google Drive submissions from Full Class Mailbox...';
        var listResp = await postMailboxJson(urlCheck.url, { a: 'listsubmissions', admin: token, all: true });
        if (!listResp || listResp.ok !== true) {
          var reason = listResp && listResp.e;
          if (reason === 'not-admin') throw new Error('Admin token was rejected by this Full Class Mailbox.');
          if (reason === 'live-only') {
            if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
            return;
          }
          if (reason === 'rate-limited') throw new Error('Class Mailbox is busy. Try again in a minute.');
          throw new Error('Could not list Drive submissions (' + String(reason || 'error') + ').');
        }

        var items = Array.isArray(listResp.items)
          ? listResp.items
          : (Array.isArray(listResp.submissions) ? listResp.submissions : []);
        if (!items.length) {
          if (status) status.textContent = 'Connected to Full Class Mailbox — 0 Drive submissions found yet (admin token not saved).';
          return;
        }

        var sessions = [];
        var pulledFiles = 0;
        var maxItems = Math.min(items.length, 300);
        for (var i = 0; i < maxItems; i += 1) {
          var item = items[i];
          if (!item || typeof item !== 'object') continue;
          var subName = typeof item.n === 'string' && item.n ? item.n : '';
          var subId = typeof item.id === 'string' && item.id ? item.id : '';
          var fileKey = subName || subId;
          if (!fileKey) continue;

          var assembled = '';
          var totalParts = 1;
          var fetchedOk = false;
          for (var part = 1; part <= totalParts && part <= 60; part += 1) {
            var reqBody = subName
              ? { a: 'getsubmission', admin: token, n: subName, part: part }
              : { a: 'getsubmission', admin: token, id: subId, n: subId, part: part };
            var subResp = await postMailboxJson(urlCheck.url, reqBody);
            if (!subResp || subResp.ok !== true) {
              fetchedOk = false;
              break;
            }
            var chunk = '';
            if (typeof subResp.data === 'string') chunk = subResp.data;
            else if (typeof subResp.content === 'string') chunk = subResp.content;
            else if (subResp.submission && typeof subResp.submission === 'object') chunk = JSON.stringify(subResp.submission);
            else if (subResp.payload && typeof subResp.payload === 'object') chunk = JSON.stringify(subResp.payload);
            assembled += chunk;
            if (assembled.length > 8 * 1024 * 1024) {
              fetchedOk = false;
              break;
            }
            totalParts = Math.max(1, Number(subResp.of) || 1);
            fetchedOk = true;
          }
          if (!fetchedOk || !assembled) continue;
          pulledFiles += 1;
          var parsedList = await extractSessionsFromText(assembled, fileKey, reader, item);
          if (parsedList.length) sessions = sessions.concat(parsedList);
        }

        if (!sessions.length) {
          if (status) status.textContent = 'Pulled ' + pulledFiles + ' Drive submission file(s), but none contained readable Packets reading results (admin token not saved).';
          return;
        }

        var board = buildLocalBoardFromSessions(sessions, {
          source: 'class_mailbox',
          groupByClass: true,
          defaultClassId: 'class_mailbox',
          defaultClassName: 'Class Mailbox (Google Drive)',
          schoolName: 'Full Class Mailbox (Google Drive)',
          gradeBand: 'Class Mailbox',
        });
        state.liveMode = false;
        state.sourceKind = 'class_mailbox';
        state.loadedSessions = sessions;
        state.activeClassId = board.classes && board.classes[0] ? board.classes[0].id : 'class_mailbox';
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset(board);
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        var stCount = board.schoolBoard ? board.schoolBoard.studentCount : 0;
        var clsCount = board.classes ? board.classes.length : 1;
        var subWord = pulledFiles === 1 ? '1 Drive submission' : (pulledFiles + ' Drive submissions');
        var stWord = stCount === 1 ? '1 student' : (stCount + ' students');
        var clsWord = clsCount === 1 ? '1 class' : (clsCount + ' classes');
        if ($('dc-source-summary')) {
          $('dc-source-summary').textContent = 'Full Class Mailbox loaded (' + subWord + ', ' + stWord + ' across ' + clsWord + ') — click to change or save snapshot';
        }
        if (status) {
          status.textContent = 'Pulled ' + subWord + ' from Full Class Mailbox (' + stWord + ' across ' + clsWord + ' parsed; token not persisted). Click Save Local Snapshot (.json) to keep an offline copy.';
        }
      } catch (err) {
        if (status) status.textContent = 'Could not pull Class Mailbox submissions: ' + ((err && err.message) || 'check /exec URL and admin token.');
      }
    }

    async function connectLiveHub() {
      var status = $('dc-connect-status');
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var url = $('dc-hub-url') ? $('dc-hub-url').value.trim() : '';
      var token = $('dc-hub-token') ? $('dc-hub-token').value.trim() : '';
      if (mode === 'class_mailbox') {
        await pullClassMailbox(url, token);
        return;
      }
      if (!syncClient) return;
      var cfgRes = syncClient.configure({ mode: mode, endpointUrl: url, token: token, persist: false });
      if (!cfgRes.ok) {
        if (status) status.textContent = cfgRes.error;
        return;
      }
      if (status) status.textContent = 'Connecting to district hub...';
      try {
        var health = await syncClient.getHealth();
        var clsResp = await syncClient.listClasses();
        var classes = (clsResp && clsResp.classes) || [];
        var classDashboards = {};
        for (var i = 0; i < classes.length; i += 1) {
          var d = await syncClient.getClassDashboard(classes[i].id);
          if (d && d.dashboard) classDashboards[classes[i].id] = d.dashboard;
        }
        var distBoard = null;
        try {
          var distResp = await syncClient.getDistrictDashboard();
          if (distResp && distResp.dashboard) distBoard = distResp.dashboard;
        } catch (_) {}
        var schBoard = null;
        var firstSchoolId = classes[0] ? classes[0].school_id : '';
        if (firstSchoolId) {
          try {
            var schResp = await syncClient.getSchoolDashboard(firstSchoolId);
            if (schResp && schResp.dashboard) schBoard = schResp.dashboard;
          } catch (_) {}
        }
        state.liveMode = true;
        state.sourceKind = mode;
        state.loadedSessions = [];
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset({ source: 'live', classes: classes, classDashboards: classDashboards, schoolBoard: schBoard, districtBoard: distBoard });
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        var clsWord = classes.length === 1 ? '1 class' : (classes.length + ' classes');
        var roleLabel = (clsResp && clsResp.actorRole) || (health && health.authenticatedRole) || '';
        var rolePart = roleLabel ? (' · Role: ' + roleLabel.replace(/_/g, ' ')) : '';
        var tierPart = mode === 'apps_script' ? ' · Google Workspace Hub ($0/yr)' : '';
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + rolePart + ') — click to change connection';
        if (status) status.textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + ' loaded' + rolePart + tierPart + ').';
      } catch (err) {
        if (status) status.textContent = 'Could not connect: ' + ((err && err.message) || 'check URL and district token');
      }
    }

    async function handleDroppedFiles(fileList) {
      var status = $('dc-local-status');
      var sessions = [];
      for (var i = 0; i < fileList.length; i += 1) {
        var f = fileList[i];
        var txt = await f.text();
        var extracted = await extractSessionsFromText(txt, f.name, reader, null);
        if (extracted.length) sessions = sessions.concat(extracted);
      }
      if (!sessions.length) {
        if (status) status.textContent = 'No valid Packets CSV or JSON result sessions found in those files.';
        return;
      }
      state.liveMode = false;
      state.sourceKind = 'local';
      state.loadedSessions = sessions;
      syncQrOptionAvailability();
      syncSnapshotButton();
      state.activeClassId = 'local_drop';
      renderDataset(buildLocalBoardFromSessions(sessions));
      if (status) status.textContent = 'Loaded ' + sessions.length + ' local student sessions completely offline.';
    }

    async function handleExportRtiCsv() {
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var liveCsv = await syncClient.exportRtiCsv();
          downloadBlob('district-rti-export.csv', liveCsv, 'text/csv;charset=utf-8');
          return;
        } catch (_) {}
      }
      exportConsolidatedCsv();
    }

    async function handleOneRosterImport() {
      var status = $('dc-or-status');
      if (!state.liveMode || !syncClient || !syncClient.isConfigured()) {
        if (status) status.textContent = 'Connect to your live District Hub with an admin or principal token first to import OneRoster CSV files.';
        return;
      }
      async function readFileInput(id) {
        var inp = $(id);
        return (inp && inp.files && inp.files[0]) ? inp.files[0].text() : '';
      }
      try {
        var payload = {
          orgsCsv: await readFileInput('dc-or-orgs'),
          classesCsv: await readFileInput('dc-or-classes'),
          usersCsv: await readFileInput('dc-or-users'),
          enrollmentsCsv: await readFileInput('dc-or-enr'),
        };
        if (!payload.usersCsv && !payload.classesCsv) {
          if (status) status.textContent = 'Select at least users.csv or classes.csv to import.';
          return;
        }
        var res = await syncClient.importOneRosterCsv(payload);
        if (res && res.binderLookupCsv) {
          downloadBlob('teacher-binder-lookup.csv', res.binderLookupCsv, 'text/csv;charset=utf-8');
        }
        if (status) status.textContent = 'Imported ' + (res.imported.students || 0) + ' students across ' + (res.imported.classes || 0) + ' classes. Downloaded offline Teacher Binder Lookup CSV.';
        await connectLiveHub();
      } catch (err) {
        if (status) status.textContent = 'Import failed: ' + ((err && err.message) || 'check CSV headers and admin token.');
      }
    }

    ['class', 'school', 'district', 'growth'].forEach(function (t) {
      var btn = $('dc-tab-' + t);
      if (btn) btn.addEventListener('click', function () { setTab(t); });
    });
    if ($('dc-class-select')) {
      $('dc-class-select').addEventListener('change', function (e) {
        state.activeClassId = e.target.value;
        if (state.dataset) renderDataset(state.dataset);
      });
    }
    if ($('dc-hub-mode')) {
      $('dc-hub-mode').addEventListener('change', syncModeUi);
      syncModeUi();
    }
    if ($('dc-connect-btn')) $('dc-connect-btn').addEventListener('click', connectLiveHub);
    if ($('dc-save-snapshot-btn')) $('dc-save-snapshot-btn').addEventListener('click', saveLocalSnapshot);
    if ($('dc-disconnect-btn')) {
      $('dc-disconnect-btn').addEventListener('click', function () {
        if (syncClient) syncClient.configure(null);
        state.liveMode = false;
        state.sourceKind = '';
        state.loadedSessions = [];
        if ($('dc-hub-token')) $('dc-hub-token').value = '';
        syncQrOptionAvailability();
        syncSnapshotButton();
        if ($('dc-connect-status')) $('dc-connect-status').textContent = 'Disconnected and cleared token from this tab.';
      });
    }
    if ($('dc-load-demo')) {
      $('dc-load-demo').addEventListener('click', function () {
        state.liveMode = false;
        state.sourceKind = 'demo';
        state.loadedSessions = [];
        syncQrOptionAvailability();
        syncSnapshotButton();
        state.activeClassId = 'cls_rm104';
        renderDataset(buildSampleSchoolDataset());
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Sample School Demo loaded locally (zero network) — click to connect a live hub';
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Loaded sample school demo locally (12 students across 2 schools, zero network calls).';
      });
    }
    if ($('dc-drop-files')) {
      $('dc-drop-files').addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) handleDroppedFiles(e.target.files);
        e.target.value = '';
      });
    }
    function toggleLivePulse() {
      if (state.pulseTimer) {
        clearInterval(state.pulseTimer);
        state.pulseTimer = null;
      } else {
        var tickPulse = function () {
          if (!state.liveMode || !syncClient || !syncClient.isConfigured() || !state.activeClassId) return;
          syncClient.getClassPulse(state.activeClassId).then(function (resp) {
            if (resp && resp.pulse) {
              state.livePulse = resp.pulse;
              var activeCls = state.dataset && state.dataset.classDashboards[state.activeClassId];
              renderPulseBar(activeCls, resp.pulse);
            }
          }).catch(function () {});
        };
        tickPulse();
        state.pulseTimer = setInterval(tickPulse, 15000);
      }
      var activeClsNow = state.dataset && state.dataset.classDashboards[state.activeClassId];
      renderPulseBar(activeClsNow, state.livePulse || null);
    }

    async function renderMtssPacket() {
      var host = $('dc-badges-sheet');
      if (!host || !state.dataset) return;
      var pkt = null;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var schId = state.dataset.schoolBoard && state.dataset.schoolBoard.school ? state.dataset.schoolBoard.school.id : '';
          var resp = await syncClient.getMtssPacket(schId);
          if (resp && resp.packet) pkt = resp.packet;
        } catch (_) {}
      }
      if (!pkt) {
        var allSt = [];
        Object.keys(state.dataset.classDashboards || {}).forEach(function (cid) {
          ((state.dataset.classDashboards[cid] && state.dataset.classDashboards[cid].students) || []).forEach(function (s) { allSt.push(s); });
        });
        var sc = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
        allSt.forEach(function (s) {
          var alN = (s.needsTeacherAlerts || []).length;
          var g = s.supportGroup || (alN >= 2 ? 'specialist_checkin' : (alN === 1 ? 'targeted_5min_di' : (s.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
          sc[g] = (sc[g] || 0) + 1;
        });
        var oralLogged = allSt.filter(function (s) { return s.latestWcpm != null; });
        var avgWcpm = oralLogged.length ? Math.round(oralLogged.reduce(function (a, b) { return a + Number(b.latestWcpm || 0); }, 0) / oralLogged.length) : null;
        pkt = {
          schoolName: (state.dataset.schoolBoard && state.dataset.schoolBoard.school && state.dataset.schoolBoard.school.name) || 'Building Summary',
          studentCount: allSt.length,
          coreCount: allSt.filter(function (s) { return Number(s.currentStep || 1) <= 10; }).length,
          powerUpCount: allSt.filter(function (s) { return Number(s.currentStep || 1) >= 11; }).length,
          usageMetPct: (state.dataset.schoolBoard && state.dataset.schoolBoard.usageMetPct) || 0,
          supportCounts: sc,
          crossClassDiGroups: (state.dataset.schoolBoard && state.dataset.schoolBoard.topSkillGroups) || [],
          oralFluencySummary: { loggedCount: oralLogged.length, avgWcpm: avgWcpm },
          l1EquityNote: 'Review multilingual learners\' home-language transfer notes (3-min contrastive listening) before changing intervention tier.',
          disclaimer: 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.',
        };
      }
      clear(host);
      host.hidden = false;
      host.setAttribute('data-mtss-packet', '1');
      host.appendChild(el('h2', '', 'MTSS Literacy Data-Team Brief — ' + pkt.schoolName));
      var genDate = String(pkt.generatedAt || new Date().toISOString()).slice(0, 10);
      var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
      host.appendChild(el('p', 'hint dc-mtss-meta', 'Generated ' + genDate + ' · Building Scope: ' + pkt.schoolName + ' · Local Seasonal Pace Target: 1 step every ' + paceW + ' weeks · ' + pkt.disclaimer));

      var mGrid = el('div', 'dc-mtss-grid');
      [
        ['Total Monitored', pkt.studentCount + ' learners (' + pkt.coreCount + ' Core · ' + pkt.powerUpCount + ' PowerUp)'],
        ['Weekly Goal Met', pkt.usageMetPct + '% of building'],
        ['Support Grouping', 'On Pace: ' + pkt.supportCounts.on_pace + ' · Boost Weekly Minutes: ' + pkt.supportCounts.boost_minutes + ' · 5-Min DI: ' + pkt.supportCounts.targeted_5min_di + ' · Specialist: ' + pkt.supportCounts.specialist_checkin],
        ['Oral Fluency (WCPM)', pkt.oralFluencySummary.loggedCount + ' logged' + (pkt.oralFluencySummary.avgWcpm != null ? (' · Avg ' + pkt.oralFluencySummary.avgWcpm + ' WCPM') : '')],
      ].forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('p', '', pair[1]));
        mGrid.appendChild(box);
      });
      host.appendChild(mGrid);
      host.appendChild(el('p', 'dc-equity-callout', 'Multilingual Equity Check: ' + pkt.l1EquityNote));
      if (pkt.crossClassDiGroups && pkt.crossClassDiGroups.length) {
        host.appendChild(el('h3', '', 'Cross-Classroom 5-Minute DI Priority Groups'));
        var ul = el('ul');
        pkt.crossClassDiGroups.forEach(function (g) {
          ul.appendChild(el('li', '', 'Step ' + g.step + ' (' + g.skillName + ') — ' + g.studentCount + ' learners: ' + (g.students || []).map(function (x) { return x.displayAlias || x.code; }).join(', ')));
        });
        host.appendChild(ul);
      }
      var row = el('div', 'dc-actions dc-no-print');
      var pr = el('button', 'dc-btn dc-btn-primary', 'Print MTSS Data-Team Packet');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var dlBriefBtn = el('button', 'dc-btn', 'Download MTSS Executive Brief (.html)');
      dlBriefBtn.type = 'button';
      dlBriefBtn.id = 'dc-download-mtss-html';
      dlBriefBtn.addEventListener('click', function () {
        var stepDist = (state.dataset && state.dataset.schoolBoard && state.dataset.schoolBoard.stepDistribution) || {};
        var html = buildMtssExecutiveBriefHtml(pkt, stepDist, paceW);
        var slug = String(pkt.schoolName || 'building').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'building';
        downloadBlob('mtss-executive-brief-' + slug + '.html', html, 'text/html;charset=utf-8');
      });
      var copyHuddleBtn = el('button', 'dc-btn', 'Copy Principal Huddle Summary');
      copyHuddleBtn.type = 'button';
      copyHuddleBtn.id = 'dc-copy-mtss-brief';
      copyHuddleBtn.addEventListener('click', function () {
        var txt = formatPrincipalHuddleSummary(pkt, paceW);
        copyHuddleBtn.setAttribute('data-copied-summary', txt);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          Promise.resolve(navigator.clipboard.writeText(txt)).then(function () {
            copyHuddleBtn.textContent = 'Copied Huddle Summary!';
          }).catch(function () {
            copyHuddleBtn.textContent = 'Summary Ready';
          });
        } else {
          copyHuddleBtn.textContent = 'Summary Ready';
        }
      });
      var hd = el('button', 'dc-btn', 'Hide Packet');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(dlBriefBtn);
      row.appendChild(copyHuddleBtn);
      row.appendChild(hd);
      host.appendChild(row);
      if (typeof host.scrollIntoView === 'function') {
        try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      }
    }

    if ($('dc-export-csv')) $('dc-export-csv').addEventListener('click', exportConsolidatedCsv);
    if ($('dc-export-rti')) $('dc-export-rti').addEventListener('click', handleExportRtiCsv);
    if ($('dc-print-mtss')) $('dc-print-mtss').addEventListener('click', renderMtssPacket);
    if ($('dc-pace-weeks')) {
      try {
        var savedPace = window.sessionStorage && window.sessionStorage.getItem('alloflow-dc-pace-weeks');
        if (savedPace && Number(savedPace) >= 1 && Number(savedPace) <= 8) $('dc-pace-weeks').value = String(Math.round(Number(savedPace)));
      } catch (_) {}
      var syncPaceLabel = function () {
        var n = Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3)));
        $('dc-pace-weeks').value = String(n);
        if ($('dc-pace-label')) $('dc-pace-label').textContent = 'Current local target: 1 step every ' + n + ' week' + (n === 1 ? '' : 's') + ' (criterion-referenced)';
        try { if (window.sessionStorage) window.sessionStorage.setItem('alloflow-dc-pace-weeks', String(n)); } catch (_) {}
      };
      syncPaceLabel();
      $('dc-pace-weeks').addEventListener('change', syncPaceLabel);
    }
    if ($('dc-or-import-btn')) $('dc-or-import-btn').addEventListener('click', handleOneRosterImport);
    if ($('dc-open-kiosk')) $('dc-open-kiosk').addEventListener('click', openChromebookKiosk);
    if ($('dc-print-badges')) $('dc-print-badges').addEventListener('click', renderCodeCards);
    if ($('dc-roster-search')) {
      $('dc-roster-search').addEventListener('input', function (e) {
        state.rosterQuery = String(e.target.value || '');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
        }
      });
    }
    if ($('dc-roster-filter')) {
      $('dc-roster-filter').addEventListener('change', function (e) {
        state.rosterFilter = String(e.target.value || 'all');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
        }
      });
    }
    if ($('dc-roster-sort')) {
      $('dc-roster-sort').addEventListener('change', function (e) {
        state.rosterSort = String(e.target.value || 'code');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
        }
      });
    }
    if ($('dc-export-filtered-csv')) {
      $('dc-export-filtered-csv').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        var head = ['learner_code', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di'];
        var lines = [head.join(',')];
        rowsList.forEach(function (st) {
          var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
          lines.push([
            st.displayAlias || st.code,
            st.currentStep,
            st.weeklyMinutes,
            st.weeklyGoalMin,
            st.usageStatus,
            st.firstTryPct != null ? st.firstTryPct : '',
            st.latestWcpm != null ? st.latestWcpm : '',
            alertsStr,
          ].map(csvCell).join(','));
        });
        downloadBlob('filtered-roster-' + String(state.rosterFilter || 'all') + '.csv', lines.join('\n') + '\n', 'text/csv;charset=utf-8');
      });
    }
    var CAREGIVER_I18N = {
      en: {
        dir: 'ltr',
        docTitle: 'Class Caregiver Progress Notes',
        heading: 'Reading Progress Note — ',
        sub: function (d) { return 'Date: ' + d + ' · Informal classroom reading update (not a standardized test).'; },
        stepLbl: 'Current Reading Step:',
        stepWord: 'Step ',
        minLbl: 'Weekly Active Practice:',
        minUnit: ' of ',
        minEnd: ' minutes',
        ideasTitle: '5-Minute At-Home Ideas',
        progressLbl: 'Progress Note:',
        trendReady: function (sl, lbl) { return '6-week reading growth: ' + lbl + ' (' + sl + ' steps/week).'; },
        trendBuilding: 'Building a 6-week trend line as weekly sessions accumulate.',
        tips: {
          early: ['Play a 3-minute sound swap game ("Say cat — now change /c/ to /m/").', 'Point under each letter sound as your child blends short words aloud.'],
          mid: ['Read a short page together: you read one paragraph smoothly, then they echo it.', 'When a longer word appears, cover the ending and spot the smaller base word first.'],
          upper: ['Spot prefixes and roots in everyday words (re-, un-, -tion, struct, port).', 'Ask one open question after 5 minutes of reading: "What was the strongest clue or reason?"'],
        },
      },
      es: {
        dir: 'ltr',
        docTitle: 'Notas de Progreso de Lectura para Familias',
        heading: 'Nota de Progreso de Lectura — ',
        sub: function (d) { return 'Fecha: ' + d + ' · Actualización informal de lectura en clase (no es una prueba estandarizada).'; },
        stepLbl: 'Paso Actual de Lectura:',
        stepWord: 'Paso ',
        minLbl: 'Práctica Activa Semanal:',
        minUnit: ' de ',
        minEnd: ' minutos',
        ideasTitle: 'Ideas de 5 Minutos en Casa',
        progressLbl: 'Nota de Progreso:',
        trendReady: function (sl) { return 'Crecimiento en 6 semanas: ' + sl + ' pasos/semana.'; },
        trendBuilding: 'Construyendo tendencia de 6 semanas a medida que se acumulan las sesiones.',
        tips: {
          early: ['Jueguen 3 minutos a cambiar sonidos ("Di sol — ahora cambia /s/ por /c/").', 'Señale debajo de cada sonido de letra mientras su estudiante une palabras cortas en voz alta.'],
          mid: ['Lean juntos una página corta: usted lee un párrafo con calma y luego su estudiante lo repite.', 'Cuando aparezca una palabra larga, cubran el final y busquen primero la palabra base.'],
          upper: ['Identifiquen prefijos y raíces en palabras cotidianas (re-, des-, -ción, port, struct).', 'Haga una pregunta abierta tras 5 minutos de lectura: "¿Cuál fue la pista o razón más fuerte?"'],
        },
      },
      fr: {
        dir: 'ltr',
        docTitle: 'Notes de progrès de lecture pour les familles',
        heading: 'Note de progrès de lecture — ',
        sub: function (d) { return 'Date : ' + d + ' · Suivi informel de lecture en classe (ce n\'est pas un test standardisé).'; },
        stepLbl: 'Étape de lecture actuelle :',
        stepWord: 'Étape ',
        minLbl: 'Pratique active hebdomadaire :',
        minUnit: ' sur ',
        minEnd: ' minutes',
        ideasTitle: 'Idées de 5 minutes à la maison',
        progressLbl: 'Note de progrès :',
        trendReady: function (sl) { return 'Progression sur 6 semaines : ' + sl + ' étapes/semaine.'; },
        trendBuilding: 'Tendance sur 6 semaines en cours de construction au fil des séances.',
        tips: {
          early: ['Jouez 3 minutes à changer un son dans un mot court (ex. « sac » devient « lac »).', 'Pointez sous chaque son de lettre pendant que votre enfant lit des mots courts à voix haute.'],
          mid: ['Lisez une courte page ensemble : vous lisez un paragraphe avec fluidité, puis votre enfant le relit.', 'Devant un mot long, cachez la fin pour repérer d\'abord le mot de base.'],
          upper: ['Repérez les préfixes et racines dans les mots courants (re-, dé-, -tion, port, struct).', 'Posez une question ouverte après 5 minutes de lecture : « Quel est l\'indice le plus solide ? »'],
        },
      },
      zh: {
        dir: 'ltr',
        docTitle: '家庭阅读进度通知',
        heading: '阅读进度说明 — ',
        sub: function (d) { return '日期：' + d + ' · 课堂非正式阅读进展更新（非标准化考试）。'; },
        stepLbl: '当前阅读阶段：',
        stepWord: '第 ',
        minLbl: '本周主动练习时间：',
        minUnit: ' / ',
        minEnd: ' 分钟',
        ideasTitle: '在家 5 分钟阅读小建议',
        progressLbl: '进度说明：',
        trendReady: function (sl) { return '6周阅读进展：每周 ' + sl + ' 阶。'; },
        trendBuilding: '随着每周练习增加，正在生成 6 周阅读趋势。',
        tips: {
          early: ['玩 3 分钟换音小游戏（把单词开头的一个音换成另一个音）。', '孩子大声拼读短词时，用手指依次点读每个字母发音。'],
          mid: ['一起读一小页：您先流畅地朗读一段，再请孩子跟着朗读。', '遇到较长的词时，先遮住词尾，找出里面的基础词根。'],
          upper: ['在日常英文单词中寻找常见前缀和词根（re-、un-、-tion、struct、port）。', '阅读 5 分钟后问一个开放问题：“文章里最有力的线索或理由是什么？”'],
        },
      },
      ar: {
        dir: 'rtl',
        docTitle: 'ملاحظات تقدم القراءة للأسر',
        heading: 'ملاحظة تقدم القراءة — ',
        sub: function (d) { return 'التاريخ: ' + d + ' · تحديث غير رسمي للقراءة الصفية (ليس اختباراً معيارياً).'; },
        stepLbl: 'خطوة القراءة الحالية:',
        stepWord: 'الخطوة ',
        minLbl: 'الممارسة النشطة الأسبوعية:',
        minUnit: ' من ',
        minEnd: ' دقيقة',
        ideasTitle: 'أفكار سريعة لمدة 5 دقائق في المنزل',
        progressLbl: 'ملاحظة التقدم:',
        trendReady: function (sl) { return 'تقدم القراءة خلال 6 أسابيع: ' + sl + ' خطوة/أسبوع.'; },
        trendBuilding: 'يتم بناء اتجاه التقدم خلال 6 أسابيع مع تراكم الجلسات الأسبوعية.',
        tips: {
          early: ['العبوا لعبة تبديل الأصوات لمدة 3 دقائق (استبدال الصوت الأول في كلمة قصيرة بصوت آخر).', 'أشيروا أسفل كل صوت حرف أثناء دمج الطفل للكلمات القصيرة بصوت عالٍ.'],
          mid: ['اقرؤوا صفحة قصيرة معاً: اقرأ فقرة بسلاسة ثم يرددها الطفل بعدك.', 'عند ظهور كلمة طويلة، غطوا نهايتها وابحثوا عن الكلمة الأساسية أولاً.'],
          upper: ['ابحثوا عن البادئات والجذور في الكلمات اليومية (re-, un-, -tion, struct, port).', 'اسألوا سؤالاً مفتوحاً بعد 5 دقائق من القراءة: «ما أقوى دليل أو سبب في النص؟»'],
        },
      },
      vi: {
        dir: 'ltr',
        docTitle: 'Ghi chú tiến độ đọc cho gia đình',
        heading: 'Ghi chú tiến độ đọc — ',
        sub: function (d) { return 'Ngày: ' + d + ' · Cập nhật không chính thức về việc đọc trên lớp (không phải bài kiểm tra chuẩn hóa).'; },
        stepLbl: 'Bước đọc hiện tại:',
        stepWord: 'Bước ',
        minLbl: 'Thời gian luyện tập chủ động trong tuần:',
        minUnit: ' / ',
        minEnd: ' phút',
        ideasTitle: 'Ý tưởng 5 phút tại nhà',
        progressLbl: 'Ghi chú tiến độ:',
        trendReady: function (sl) { return 'Tiến độ đọc 6 tuần: ' + sl + ' bước/tuần.'; },
        trendBuilding: 'Đang hình thành xu hướng 6 tuần khi các buổi học được tích lũy.',
        tips: {
          early: ['Chơi trò đổi âm trong 3 phút (đổi âm đầu của một từ ngắn sang âm khác).', 'Chỉ tay dưới từng âm chữ khi con ghép và đọc to các từ ngắn.'],
          mid: ['Cùng đọc một trang ngắn: phụ huynh đọc trôi chảy một đoạn, sau đó con đọc lại theo.', 'Khi gặp từ dài, hãy che phần đuôi để tìm từ gốc nhỏ hơn trước.'],
          upper: ['Tìm tiền tố và gốc từ trong các từ hằng ngày (re-, un-, -tion, struct, port).', 'Hỏi một câu hỏi mở sau 5 phút đọc: "Manh mối hoặc lý do thuyết phục nhất là gì?"'],
        },
      },
      pt: {
        dir: 'ltr',
        docTitle: 'Notas de progresso de leitura para famílias',
        heading: 'Nota de progresso de leitura — ',
        sub: function (d) { return 'Data: ' + d + ' · Atualização informal de leitura em sala (não é um teste padronizado).'; },
        stepLbl: 'Etapa atual de leitura:',
        stepWord: 'Etapa ',
        minLbl: 'Prática ativa semanal:',
        minUnit: ' de ',
        minEnd: ' minutos',
        ideasTitle: 'Ideias de 5 minutos em casa',
        progressLbl: 'Nota de progresso:',
        trendReady: function (sl) { return 'Progresso de 6 semanas: ' + sl + ' etapas/semana.'; },
        trendBuilding: 'Construindo a tendência de 6 semanas conforme as sessões semanais avançam.',
        tips: {
          early: ['Brinquem por 3 minutos de trocar sons em palavras curtas (troque o som inicial por outro).', 'Aponte embaixo de cada som de letra enquanto a criança junta palavras curtas em voz alta.'],
          mid: ['Leiam uma página curta juntos: você lê um parágrafo com calma e depois a criança repete.', 'Quando aparecer uma palavra longa, cubra o final e procure primeiro a palavra base.'],
          upper: ['Identifiquem prefixos e raízes em palavras do dia a dia (re-, un-, -tion, struct, port).', 'Faça uma pergunta aberta após 5 minutos de leitura: "Qual foi a pista ou razão mais forte?"'],
        },
      },
    };

    function normalizeNoteLang(raw) {
      var code = String(raw || 'en').trim().toLowerCase();
      return Object.prototype.hasOwnProperty.call(CAREGIVER_I18N, code) ? code : 'en';
    }

    function buildSmallGroupReteachHtml(clsDash) {
      var groups = (clsDash && Array.isArray(clsDash.skillGroups)) ? clsDash.skillGroups : [];
      if (!groups.length) return '';
      function escH(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      var rowsHtml = groups.map(function (g) {
        var learners = (g.students || []).map(function (x) { return escH(x.displayAlias || x.code); }).join(', ');
        var words = (g.words && g.words.length) ? escH(g.words.join(', ')) : '—';
        var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer: ' + escH(g.l1Notes[0]) + '</small>') : '';
        return '<tr><td>Step ' + escH(g.step) + '</td><td><strong>' + escH(g.skillName) + '</strong>' + l1 + '</td><td>' + learners + '</td><td>' + words + '</td><td>&#9744;</td></tr>';
      }).join('\n');
      return [
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
        '<title>5-Minute Small-Group Reteach Sheet</title>',
        '<style>body{font-family:system-ui,-apple-system,sans-serif;margin:1.25rem;color:#0f172a}h1{font-size:1.25rem;margin:0 0 .35rem}p{color:#475569;margin:0 0 1rem;font-size:.9rem}table{width:100%;border-collapse:collapse}th,td{border:1px solid #94a3b8;padding:.45rem .6rem;text-align:left;vertical-align:top;font-size:.9rem}th{background:#f1f5f9}@media print{body{margin:.5rem}}</style>',
        '</head><body>',
        '<h1>5-Minute Small-Group Reteach Sheet — ' + escH(clsDash.name || 'Class') + '</h1>',
        '<p>Generated ' + escH(new Date().toISOString().slice(0, 10)) + ' · Pseudonymous learner codes only · Offline zero-script printable sheet.</p>',
        '<table><thead><tr><th>Step</th><th>Skill &amp; Notes</th><th>Learners</th><th>Focus Words</th><th>Done</th></tr></thead><tbody>',
        rowsHtml,
        '</tbody></table></body></html>',
      ].join('\n');
    }

    function buildFilteredRosterCsv(rowsList) {
      var head = ['learner_code', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di'];
      var lines = [head.join(',')];
      (rowsList || []).forEach(function (st) {
        var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
        lines.push([
          st.displayAlias || st.code,
          st.currentStep,
          st.weeklyMinutes,
          st.weeklyGoalMin,
          st.usageStatus,
          st.firstTryPct != null ? st.firstTryPct : '',
          st.latestWcpm != null ? st.latestWcpm : '',
          alertsStr,
        ].map(csvCell).join(','));
      });
      return lines.join('\n') + '\n';
    }

    function buildCaregiverNotesDocument(rowsList, opts) {
      var lang = normalizeNoteLang(opts && opts.lang);
      var i18n = CAREGIVER_I18N[lang];
      var trendByCode = (opts && opts.trendByCode) || {};
      function escH(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      var dateStr = new Date().toISOString().slice(0, 10);
      var pages = rowsList.map(function (st) {
        var curStep = Number(st.currentStep || 1);
        var tier = curStep <= 4 ? 'early' : (curStep <= 10 ? 'mid' : 'upper');
        var tips = i18n.tips[tier];
        var trendHtml = trendByCode[st.code]
          ? ('<br><strong>' + escH(i18n.progressLbl) + '</strong> ' + escH(trendByCode[st.code]))
          : '';
        return [
          '<article class="note-page">',
          '<h1>' + escH(i18n.heading) + escH(st.displayAlias || st.code) + '</h1>',
          '<small>' + escH(i18n.sub(dateStr)) + '</small>',
          '<div class="box"><strong>' + escH(i18n.stepLbl) + '</strong> ' + escH(i18n.stepWord) + escH(curStep) + '<br><strong>' + escH(i18n.minLbl) + '</strong> ' + escH(st.weeklyMinutes) + escH(i18n.minUnit) + escH(st.weeklyGoalMin) + escH(i18n.minEnd) + trendHtml + '</div>',
          '<div class="box"><strong>' + escH(i18n.ideasTitle) + '</strong><ul><li>' + escH(tips[0]) + '</li><li>' + escH(tips[1]) + '</li></ul></div>',
          '</article>',
        ].join('\n');
      }).join('\n');
      var padRule = i18n.dir === 'rtl' ? 'padding-right:1.25rem;padding-left:0' : 'padding-left:1.25rem';
      return [
        '<!doctype html><html lang="' + lang + '" dir="' + i18n.dir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
        '<title>' + escH(i18n.docTitle) + '</title>',
        '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:44rem;margin:0 auto;padding:1rem;color:#0f172a;line-height:1.55}.note-page{padding:1rem 0;border-bottom:2px dashed #cbd5e1;page-break-after:always}.note-page:last-child{border-bottom:0;page-break-after:auto}h1{font-size:1.35rem;margin:0 0 .25rem}.box{border:1px solid #cbd5e1;border-radius:10px;padding:.9rem 1rem;margin:.85rem 0;background:#f8fafc}ul{margin:.4rem 0 0;' + padRule + '}small{color:#475569}@media print{.note-page{border-bottom:0}}</style>',
        '</head><body>',
        pages,
        '</body></html>',
      ].join('\n');
    }

    if ($('dc-export-class-notes')) {
      $('dc-export-class-notes').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length) return;
        var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
        var html = buildCaregiverNotesDocument(rowsList, { lang: lang });
        downloadBlob('class-caregiver-notes-' + String(state.rosterFilter || 'all') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
      });
    }
    if ($('dc-export-conference-zip')) {
      $('dc-export-conference-zip').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length || !window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') return;
        var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
        var zip = window.AlloPacketZip.create();
        var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
        var toBytes = function (str) {
          if (enc) return enc.encode(String(str || ''));
          var out = new Uint8Array(str.length);
          for (var i = 0; i < str.length; i += 1) out[i] = str.charCodeAt(i) & 255;
          return out;
        };
        zip.add('00_Filtered_Roster_Summary.csv', toBytes(buildFilteredRosterCsv(rowsList)));
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var reteachHtml = buildSmallGroupReteachHtml(activeCls);
        if (reteachHtml) zip.add('01_5Min_Small_Group_Reteach.html', toBytes(reteachHtml));
        var certStudents = rowsList.filter(function (st) { return Number(st.stepsGained || 0) > 0; });
        var certsFileName = '';
        if (certStudents.length) {
          certsFileName = '03_Reading_Certificates_' + lang + '.html';
          zip.add(certsFileName, toBytes(buildMilestoneCertificatesDocument(certStudents, {
            lang: lang,
            className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
          })));
        }
        var zipPaceWeeks = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
        rowsList.forEach(function (st, idx) {
          var num = String(idx + 1).padStart(2, '0');
          var slug = String(st.displayAlias || st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-');
          var noteHtml = buildCaregiverNotesDocument([st], { lang: lang });
          zip.add(num + '_' + slug + '_caregiver_note_' + lang + '.html', toBytes(noteHtml));
          var iepHtml = buildStudentIepBriefHtml(st, {
            className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
            skillGroups: (activeCls && activeCls.skillGroups) || [],
            paceWeeks: zipPaceWeeks,
          });
          zip.add('iep_briefs/' + num + '_' + slug + '_iep_mtss_brief.html', toBytes(iepHtml));
        });
        var readme = [
          'AlloFlow District Console — Offline Class Conference Pack (' + new Date().toISOString().slice(0, 10) + ')',
          'Caregiver note language: ' + lang.toUpperCase() + (lang === 'ar' ? ' (RTL)' : ''),
          'Included: 00_Filtered_Roster_Summary.csv, ' + (reteachHtml ? '01_5Min_Small_Group_Reteach.html, ' : '') + (certsFileName ? (certsFileName + ' (' + certStudents.length + ' milestone award' + (certStudents.length === 1 ? '' : 's') + '), ') : '') + rowsList.length + ' individual caregiver note(s), and ' + rowsList.length + ' individual IEP/MTSS progress brief(s) in iep_briefs/.',
          'Every HTML file opens offline with zero scripts and zero network connections (connect-src none).',
        ].join('\r\n') + '\r\n';
        zip.add('README-conference-pack.txt', toBytes(readme));
        var parts = zip.finish();
        var blob = new Blob(parts, { type: 'application/zip' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'class-conference-pack-' + String(state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 2500);
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!e || e.key !== 'Escape') return;
      var drawer = $('dc-student-drawer');
      if (drawer && !drawer.hidden) {
        var code = drawer.getAttribute('data-drawer-student') || '';
        drawer.hidden = true;
        var trigger = code ? document.querySelector('[data-inspect-student="' + code.replace(/"/g, '\\"') + '"]') : null;
        if (trigger && typeof trigger.focus === 'function') {
          try { trigger.focus(); } catch (_) {}
        }
      }
    });
    syncQrOptionAvailability();
  }

  var api = {
    buildSampleSchoolDataset: buildSampleSchoolDataset,
    buildLocalBoardFromSessions: buildLocalBoardFromSessions,
    buildMilestoneCertificatesDocument: buildMilestoneCertificatesDocument,
    buildStudentIepBriefHtml: buildStudentIepBriefHtml,
    buildMtssExecutiveBriefHtml: buildMtssExecutiveBriefHtml,
    formatPrincipalHuddleSummary: formatPrincipalHuddleSummary,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictConsole = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
