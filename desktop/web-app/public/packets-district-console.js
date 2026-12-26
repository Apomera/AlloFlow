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
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function copyTextWithFallback(text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var runFallback = function () {
      var ok = false;
      var ta = null;
      var prev = (typeof document !== 'undefined' && document.activeElement) ? document.activeElement : null;
      try {
        if (typeof document !== 'undefined' && document.body && typeof document.execCommand === 'function') {
          ta = document.createElement('textarea');
          ta.value = payload;
          ta.readOnly = true;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.tabIndex = -1;
          ta.className = 'dc-sr-input';
          document.body.appendChild(ta);
          if (typeof ta.focus === 'function') ta.focus();
          if (typeof ta.select === 'function') ta.select();
          if (typeof ta.setSelectionRange === 'function') {
            try { ta.setSelectionRange(0, ta.value.length); } catch (_) {}
          }
          ok = !!document.execCommand('copy');
        }
      } catch (_) {
        ok = false;
      } finally {
        if (ta && ta.parentNode) { try { ta.parentNode.removeChild(ta); } catch (_) {} }
        if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
      }
      if (ok) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    try {
      var clip = (typeof navigator !== 'undefined' && navigator.clipboard) ? navigator.clipboard : null;
      if (clip && typeof clip.writeText === 'function') {
        var p = clip.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, runFallback);
          return;
        }
      }
    } catch (_) {}
    runFallback();
  }

  function isStudentPlateauing(st) {
    if (!st) return false;
    if (st.plateau === true) return true;
    if (st.usageStatus === 'needs_minutes') return true;
    if (st.supportGroup === 'boost_minutes' || st.supportGroup === 'specialist_checkin') return true;
    if (st.firstTryPct != null && Number.isFinite(Number(st.firstTryPct)) && Number(st.firstTryPct) < 75) return true;
    return false;
  }

  function isStudentOnTrack(st) {
    if (!st) return false;
    var hasDi = Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
    if (hasDi || isStudentPlateauing(st)) return false;
    return st.usageStatus === 'met' || st.usageStatus === 'on_track';
  }

  function buildMtssBriefText(pkt, paceW, genDate, allStudents) {
    var sc = (pkt && pkt.supportCounts) || {};
    var schoolName = String((pkt && pkt.schoolName) || 'Building Summary');
    var weeks = Math.max(1, Math.min(8, Math.round(Number(paceW) || 3)));
    var dateTxt = String(genDate || new Date().toISOString().slice(0, 10));
    var domainTitle = (pkt && pkt.domain === 'math')
      ? 'MTSS Math Data-Team Brief — '
      : ((pkt && pkt.domain === 'combined') ? 'MTSS Literacy & Math Data-Team Brief — ' : 'MTSS Literacy Data-Team Brief — ');
    var lines = [
      domainTitle + schoolName,
      'MTSS Principal Huddle Summary — ' + schoolName + ' (' + dateTxt + ')',
      'Generated: ' + dateTxt,
      'Building Scope: ' + schoolName,
      'Local Seasonal Pace Target: 1 step every ' + weeks + ' week' + (weeks === 1 ? '' : 's') + ' (criterion-referenced)',
      'Total Monitored: ' + Number((pkt && pkt.studentCount) || 0) + ' learners (' + Number((pkt && pkt.coreCount) || 0) + ' Core · ' + Number((pkt && pkt.powerUpCount) || 0) + ' PowerUp)',
      'Weekly Goal Met: ' + Number((pkt && pkt.usageMetPct) || 0) + '% of building',
      'Support Grouping: On Pace ' + Number(sc.on_pace || 0)
        + ' · Boost Weekly Minutes ' + Number(sc.boost_minutes || 0)
        + ' · Targeted 5-Min DI ' + Number(sc.targeted_5min_di || 0)
        + ' · Specialist Check-In ' + Number(sc.specialist_checkin || 0),
    ];
    var oral = (pkt && pkt.oralFluencySummary) || { loggedCount: 0, avgWcpm: null };
    lines.push('Oral Fluency (WCPM): ' + Number(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : ''));

    var groups = (pkt && Array.isArray(pkt.crossClassDiGroups)) ? pkt.crossClassDiGroups : [];
    var alertCodes = [];
    var seenCodes = Object.create(null);
    var addCode = function (raw) {
      var c = String(raw || '').trim();
      if (c && !seenCodes[c]) {
        seenCodes[c] = true;
        alertCodes.push(c);
      }
    };
    if (groups.length) {
      lines.push('5-Minute DI Priority Groups (pseudonymous codes only):');
      groups.forEach(function (g) {
        var codes = (g.students || []).map(function (x) {
          var c = String((x && x.code) || '').trim();
          addCode(c);
          return c;
        }).filter(Boolean);
        lines.push('- Step ' + g.step + ' (' + String(g.skillName || g.skillCode || 'Skill') + ') — ' + (g.studentCount || codes.length) + ' learners: ' + (codes.length ? codes.join(', ') : 'None'));
      });
    }
    (Array.isArray(allStudents) ? allStudents : []).forEach(function (st) {
      if (st && Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length) {
        addCode(st.code);
      }
    });
    lines.push('DI Alert Codenames: ' + (alertCodes.length ? alertCodes.join(', ') : 'None'));
    lines.push('Multilingual Equity Check (L1): ' + String((pkt && pkt.l1EquityNote) || 'Review multilingual learners\' home-language transfer notes (3-min contrastive listening) before changing intervention tier.'));
    lines.push('Disclaimer: ' + String((pkt && pkt.disclaimer) || 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.'));
    lines.push('Privacy Notice: Pseudonymous learner codes only — no raw student names.');
    return lines.join('\n');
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
            weekPlannerHref: 'packets-week-planner.html#learners=RiverFox4%2CCedarOwl2&group=' + encodeURIComponent('Step 4 — sh vs ch digraphs') + '&studio=chain&domain=reading&words=' + encodeURIComponent('ship,chip,chop,shop'),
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
            weekPlannerHref: 'packets-week-planner.html#learners=PineHawk5%2CBrookWren8&group=' + encodeURIComponent('Step 9 — Consonant-le syllables') + '&studio=morphology&domain=reading&words=' + encodeURIComponent('table,candle,turtle,maple'),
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
    return { source: 'demo', domain: 'reading', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  function buildSampleMathSchoolDataset() {
    var classes = [
      { id: 'cls_math_302', school_id: 'sch_east', name: 'Room 302 — Visual Math & Fractions', teacher_id: 't_patel', grade_band: 'Elementary CRA' },
      { id: 'cls_math_ms', school_id: 'sch_harbor', name: 'Harbor Algebra Bridge (Section A)', teacher_id: 't_kim', grade_band: 'Middle Bridge' },
    ];
    var classDashboards = {
      cls_math_302: {
        scope: 'class',
        domain: 'math',
        classInfo: classes[0],
        studentCount: 4,
        usageSummary: { met: 2, onTrack: 1, needsMinutes: 1, metPct: 50 },
        skillGroups: [
          {
            id: 'math_s8:fraction_compare', step: 8, skillCode: 'fraction_compare', skillName: 'Comparing & Adding Fractions Visually',
            students: [{ code: 'OakOtter6', displayAlias: 'OakOtter6' }, { code: 'FernLynx1', displayAlias: 'FernLynx1' }],
            words: ['2/3 > 3/6', '1/2 + 1/4'],
            diStudioHref: 'packets-fraction-teach.html',
            diStudioLabel: 'Launch 5-Min Fraction Bars DI Studio',
            skillBuilderHref: 'packets-math-pathway.html#step=8&builder=1',
            weekPlannerHref: 'packets-week-planner.html#learners=OakOtter6%2CFernLynx1&group=' + encodeURIComponent('Step 8 — Comparing & Adding Fractions') + '&studio=fractions&domain=math',
          },
        ],
        students: [
          { code: 'OakOtter6', displayAlias: 'OakOtter6', domain: 'math', classId: 'cls_math_302', currentStep: 8, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 71, sixWeekMinutes: [32, 38, 42, 44, 45, 46], sixWeekSteps: [6, 6, 7, 7, 8, 8], sixWeekMasteryPct: [64, 68, 70, 69, 72, 71], needsTeacherAlerts: [{ id: 'math_s8:fraction_compare', step: 8, skillName: 'Comparing & Adding Fractions Visually' }] },
          { code: 'FernLynx1', displayAlias: 'FernLynx1', domain: 'math', classId: 'cls_math_302', currentStep: 8, weeklyMinutes: 34, weeklyGoalMin: 45, usagePct: 76, usageStatus: 'on_track', firstTryPct: 68, sixWeekMinutes: [24, 28, 30, 32, 36, 34], sixWeekSteps: [6, 7, 7, 7, 8, 8], sixWeekMasteryPct: [60, 63, 65, 66, 67, 68], needsTeacherAlerts: [{ id: 'math_s8:fraction_compare', step: 8, skillName: 'Comparing & Adding Fractions Visually' }] },
          { code: 'CreekFox5', displayAlias: 'CreekFox5', domain: 'math', classId: 'cls_math_302', currentStep: 6, weeklyMinutes: 50, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 89, sixWeekMinutes: [38, 42, 45, 48, 49, 50], sixWeekSteps: [3, 4, 4, 5, 5, 6], sixWeekMasteryPct: [74, 79, 82, 85, 88, 89], needsTeacherAlerts: [] },
          { code: 'PebbleOwl9', displayAlias: 'PebbleOwl9', domain: 'math', classId: 'cls_math_302', currentStep: 4, weeklyMinutes: 16, weeklyGoalMin: 45, usagePct: 36, usageStatus: 'needs_minutes', firstTryPct: 78, sixWeekMinutes: [22, 20, 18, 15, 14, 16], sixWeekSteps: [3, 3, 3, 4, 4, 4], sixWeekMasteryPct: [70, 72, 75, 76, 77, 78], needsTeacherAlerts: [] },
        ],
      },
      cls_math_ms: {
        scope: 'class',
        domain: 'math',
        classInfo: classes[1],
        studentCount: 2,
        usageSummary: { met: 2, onTrack: 0, needsMinutes: 0, metPct: 100 },
        skillGroups: [],
        students: [
          { code: 'SummitJay3', displayAlias: 'SummitJay3', domain: 'math', classId: 'cls_math_ms', currentStep: 10, weeklyMinutes: 48, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 86, sixWeekMinutes: [40, 42, 44, 46, 47, 48], sixWeekSteps: [7, 8, 8, 9, 9, 10], sixWeekMasteryPct: [76, 78, 81, 83, 84, 86], needsTeacherAlerts: [] },
          { code: 'DeltaWren7', displayAlias: 'DeltaWren7', domain: 'math', classId: 'cls_math_ms', currentStep: 12, weeklyMinutes: 52, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 91, sixWeekMinutes: [45, 48, 50, 49, 51, 52], sixWeekSteps: [9, 10, 10, 11, 11, 12], sixWeekMasteryPct: [80, 83, 86, 88, 90, 91], needsTeacherAlerts: [] },
        ],
      },
    };
    var schoolBoard = {
      scope: 'school', domain: 'math',
      school: { id: 'sch_east', name: 'Eastside Elementary — Math CRA (Demo)' },
      classCount: 1, studentCount: 4, usageMetPct: 50, activeAlerts: 2,
      stepDistribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0, 6: 1, 7: 0, 8: 2, 9: 0, 10: 0 },
      classes: [{ id: 'cls_math_302', name: classes[0].name, gradeBand: classes[0].grade_band, studentCount: 4, usageMetPct: 50, activeAlerts: 2 }],
    };
    var districtBoard = {
      scope: 'district', domain: 'math',
      schoolCount: 2, studentCount: 6, usageMetPct: 67, activeAlerts: 2,
      schools: [
        { id: 'sch_east', name: 'Eastside Elementary — Math CRA (Demo)', classCount: 1, studentCount: 4, usageMetPct: 50, activeAlerts: 2 },
        { id: 'sch_harbor', name: 'Harbor Middle — Math Bridge (Demo)', classCount: 1, studentCount: 2, usageMetPct: 100, activeAlerts: 0 },
      ],
    };
    return { source: 'demo', domain: 'math', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  function buildSampleCombinedSchoolDataset() {
    var readDs = buildSampleSchoolDataset();
    var mathDs = buildSampleMathSchoolDataset();
    var readFirst = readDs.classes && readDs.classes[0] ? readDs.classDashboards[readDs.classes[0].id] : null;
    var mathFirst = mathDs.classes && mathDs.classes[0] ? mathDs.classDashboards[mathDs.classes[0].id] : null;
    var readStudents = ((readFirst && readFirst.students) || []).map(function (s) {
      return Object.assign({ domain: 'reading' }, s);
    });
    var mathStudents = (mathFirst && mathFirst.students) || [];
    var combinedStudents = readStudents.concat(mathStudents);
    var combinedGroups = []
      .concat((readFirst && readFirst.skillGroups) || [])
      .concat((mathFirst && mathFirst.skillGroups) || []);
    var metCount = combinedStudents.filter(function (s) { return s.usageStatus === 'met'; }).length;
    var onTrackCount = combinedStudents.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
    var needCount = combinedStudents.length - metCount - onTrackCount;
    var metPct = combinedStudents.length ? Math.round((metCount / combinedStudents.length) * 100) : 0;
    var allClsMeta = { id: 'cls_combined_east', school_id: 'sch_east', name: 'Eastside All Domains (Reading + Math)', teacher_id: 't_team', grade_band: 'K-8 MTSS Team' };
    var classes = [allClsMeta].concat(readDs.classes).concat(mathDs.classes);
    var classDashboards = Object.assign(
      {
        cls_combined_east: {
          scope: 'class',
          domain: 'combined',
          classInfo: allClsMeta,
          studentCount: combinedStudents.length,
          usageSummary: { met: metCount, onTrack: onTrackCount, needsMinutes: needCount, metPct: metPct },
          skillGroups: combinedGroups,
          students: combinedStudents,
        },
      },
      readDs.classDashboards,
      mathDs.classDashboards
    );
    var schoolBoard = {
      scope: 'school',
      domain: 'combined',
      school: { id: 'sch_east', name: 'Eastside Elementary — Reading & Math (Demo)' },
      classCount: (readDs.schoolBoard.classes || []).length + (mathDs.schoolBoard.classes || []).length,
      studentCount: (readDs.schoolBoard.studentCount || 0) + (mathDs.schoolBoard.studentCount || 0),
      usageMetPct: metPct,
      activeAlerts: combinedGroups.reduce(function (n, g) { return n + (g.students ? g.students.length : 0); }, 0),
      stepDistribution: Object.assign({}, readDs.schoolBoard.stepDistribution),
      classes: readDs.schoolBoard.classes.concat(mathDs.schoolBoard.classes),
    };
    Object.keys(mathDs.schoolBoard.stepDistribution || {}).forEach(function (k) {
      schoolBoard.stepDistribution[k] = (schoolBoard.stepDistribution[k] || 0) + (mathDs.schoolBoard.stepDistribution[k] || 0);
    });
    var districtBoard = {
      scope: 'district',
      domain: 'combined',
      schoolCount: 2,
      studentCount: readDs.districtBoard.studentCount + mathDs.districtBoard.studentCount,
      usageMetPct: Math.round(((readDs.districtBoard.usageMetPct || 0) + (mathDs.districtBoard.usageMetPct || 0)) / 2),
      activeAlerts: (readDs.districtBoard.activeAlerts || 0) + (mathDs.districtBoard.activeAlerts || 0),
      schools: readDs.districtBoard.schools.concat(mathDs.districtBoard.schools),
    };
    return { source: 'demo', domain: 'combined', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  function parseCsvLineSimple(line) {
    var cells = [];
    var cur = '';
    var inQ = false;
    for (var i = 0; i < line.length; i += 1) {
      var ch = line.charAt(i);
      if (inQ) {
        if (ch === '"' && line.charAt(i + 1) === '"') { cur += '"'; i += 1; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ',') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function parsePathwayDroppedFile(rawText, fileName) {
    var txt = String(rawText || '').trim();
    if (!txt) return null;
    if (txt.charAt(0) === '{') {
      var parsed = null;
      try {
        parsed = JSON.parse(txt, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) { parsed = null; }
      if (!parsed || typeof parsed !== 'object') return null;
      if (parsed.kind === 'alloflow-kiosk-station-bundle' && Array.isArray(parsed.sessions)) {
        var bundleDom = parsed.domain === 'math' ? 'math' : 'reading';
        var mapped = [];
        parsed.sessions.forEach(function (sess) {
          if (!sess || typeof sess !== 'object') return;
          var sub = parsePathwayDroppedFile(JSON.stringify(sess), fileName);
          if (Array.isArray(sub)) mapped = mapped.concat(sub);
          else if (sub) mapped.push(sub);
          else {
            mapped.push({
              domain: sess.domain || bundleDom,
              activity: sess.activity || (bundleDom === 'math' ? 'guided_math_pathway' : 'guided_reading_pathway'),
              learner: String(sess.learner || sess.learnerCode || 'Reader1').slice(0, 40),
              currentStep: Number(sess.currentStep) || 1,
              weeklyMinutes: Number(sess.weeklyMinutes) || Number(sess.summary && sess.summary.activeMinutes) || 0,
              weeklyGoalMin: Number(sess.weeklyGoalMin) || 45,
              finishedAt: String(sess.finishedAt || sess.finishedLocal || parsed.exportedAt || ''),
              needsTeacherAlerts: Array.isArray(sess.needsTeacherAlerts) ? sess.needsTeacherAlerts : [],
              items: Array.isArray(sess.items) ? sess.items : [],
              sourceFile: fileName || '',
            });
          }
        });
        return mapped.length ? mapped : null;
      }
      if (parsed.kind === 'alloflow-math-pathway-backpack') {
        var hist = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [];
        return {
          domain: 'math',
          activity: 'guided_math_pathway',
          learner: String(parsed.learnerCode || 'MathExplorer1').slice(0, 40),
          currentStep: Number(parsed.currentStep) || 1,
          weeklyMinutes: Math.round((Number(parsed.activeSeconds) || 0) / 60),
          weeklyGoalMin: Number(parsed.weeklyGoalMin) || 45,
          finishedAt: String(parsed.updatedAt || ''),
          needsTeacherAlerts: (Array.isArray(parsed.needsTeacherQueue) ? parsed.needsTeacherQueue : []).filter(function (a) { return a && !a.resolved; }),
          items: hist.map(function (h) {
            return {
              activity: h.activity || 'guided_math_pathway',
              word: h.prompt || ('Step ' + (h.step || 1)),
              correct: !!h.correct,
              firstTry: !!(h.correct && h.phase === 'standard'),
            };
          }),
          sourceFile: fileName || '',
        };
      }
      if (parsed.kind === 'alloflow-take-home-result' && parsed.player === 'alloflow-story-trail/1') {
        var stItems = Array.isArray(parsed.items) ? parsed.items : [];
        var stSubj = String((parsed.trailMeta && parsed.trailMeta.subject) || '').toLowerCase();
        if (!stSubj) {
          if ((parsed.activityTitles && parsed.activityTitles.math_rehearsal)
            || stItems.some(function (it) { return /^math_/i.test(String((it && it.activity) || '')); })) {
            stSubj = 'math';
          } else if (stItems.some(function (it) { return /vocab|context/i.test(String((it && it.activity) || '')); })) {
            stSubj = 'vocab';
          } else {
            stSubj = 'phonics';
          }
        }
        var isMathTrail = stSubj === 'math';
        var inferredTrailStep = Number(parsed.currentStep) || (isMathTrail ? 4 : (stSubj === 'vocab' ? 8 : 4));
        return {
          domain: isMathTrail ? 'math' : 'reading',
          activity: isMathTrail ? 'story_trail_math' : ('story_trail_' + stSubj),
          learner: String(parsed.learner || parsed.learnerName || 'Explorer').slice(0, 40),
          currentStep: Math.max(1, Math.min(13, inferredTrailStep)),
          weeklyMinutes: Math.max(1, Math.round((Number(parsed.durationMs) || 60000) / 60000)),
          weeklyGoalMin: Number(parsed.weeklyGoalMin) || 45,
          finishedAt: String(parsed.finishedAt || parsed.finishedLocal || ''),
          needsTeacherAlerts: [],
          items: stItems.map(function (it) {
            return {
              activity: (it && it.activity) || 'story_trail',
              word: (it && it.word) || '',
              correct: !!(it && it.correct),
              firstTry: (it && it.firstTry != null) ? !!it.firstTry : !!(it && it.correct && Number(it.attempts || 1) <= 1),
            };
          }),
          sourceFile: fileName || '',
        };
      }
      var isMathResultJson = parsed.kind === 'alloflow-take-home-result' && (
        parsed.domain === 'math'
        || parsed.activity === 'guided_math_pathway'
        || /^manip_|^math_/i.test(String(parsed.activity || ''))
        || (Array.isArray(parsed.items) && parsed.items.some(function (it) { return /^manip_|^math_|guided_math_pathway/i.test(String((it && it.activity) || '')); }))
      );
      if (isMathResultJson) {
        var rawAct = String(parsed.activity || (Array.isArray(parsed.items) && parsed.items[0] && parsed.items[0].activity) || 'guided_math_pathway');
        var actStepMap = { manip_base_ten: 2, manip_number_line: 3, manip_area_model: 5, manip_fraction_bars: 8, manip_clock: 9, manip_balance_scale: 10 };
        var inferredStep = Number(parsed.currentStep) || actStepMap[rawAct.toLowerCase()] || 1;
        return {
          domain: 'math',
          activity: rawAct,
          learner: String(parsed.learner || parsed.learnerCode || 'MathExplorer1').slice(0, 40),
          currentStep: inferredStep,
          weeklyMinutes: Number(parsed.weeklyMinutes) || Number(parsed.summary && parsed.summary.activeMinutes) || Math.max(1, Math.round((Number(parsed.durationMs) || 60000) / 60000)),
          weeklyGoalMin: Number(parsed.weeklyGoalMin) || 45,
          finishedAt: String(parsed.finishedAt || parsed.finishedLocal || ''),
          needsTeacherAlerts: Array.isArray(parsed.needsTeacherAlerts) ? parsed.needsTeacherAlerts : [],
          items: Array.isArray(parsed.items) ? parsed.items : [],
          sourceFile: fileName || '',
        };
      }
      if (parsed.kind === 'alloflow-pathway-backpack') {
        var rHist = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [];
        return {
          domain: 'reading',
          activity: 'guided_reading_pathway',
          learner: String(parsed.learnerCode || 'Reader1').slice(0, 40),
          currentStep: Number(parsed.currentStep) || 1,
          weeklyMinutes: Math.round((Number(parsed.activeSeconds) || 0) / 60),
          weeklyGoalMin: Number(parsed.weeklyGoalMin) || 45,
          finishedAt: String(parsed.updatedAt || ''),
          needsTeacherAlerts: Array.isArray(parsed.needsTeacherQueue) ? parsed.needsTeacherQueue : [],
          items: rHist.map(function (h) {
            return { activity: h.activity || 'guided_reading_pathway', word: h.word || '', correct: !!h.correct, firstTry: !!(h.correct && h.phase === 'standard') };
          }),
          sourceFile: fileName || '',
        };
      }
      var isReadingPathwayResultJson = parsed.kind === 'alloflow-take-home-result' && (
        parsed.player === 'alloflow-reading-pathway/1'
        || parsed.activity === 'guided_reading_pathway'
        || (parsed.packet && parsed.packet.measure === 'guided_pathway')
        || /guided[-_]reading[-_]pathway/i.test(String(parsed.lessonId || ''))
      );
      if (isReadingPathwayResultJson) {
        var rStepMatch = /step[-_ ](\d+)/i.exec(String(parsed.lessonId || parsed.lessonTitle || ''));
        var rStep = Number(parsed.currentStep)
          || (parsed.score && parsed.score.measure === 'guided_pathway' ? Number(parsed.score.value) : 0)
          || (rStepMatch ? Number(rStepMatch[1]) : 0)
          || 1;
        var rItems = Array.isArray(parsed.items) ? parsed.items : [];
        var rAlerts = Array.isArray(parsed.needsTeacherAlerts) ? parsed.needsTeacherAlerts.slice() : [];
        rItems.forEach(function (it) {
          if (it && it.activity === 'pathway_needs_teacher') {
            rAlerts.push({ step: rStep, word: it.word || '', activity: it.target || 'pathway_step' });
          }
        });
        return {
          domain: 'reading',
          activity: 'guided_reading_pathway',
          learner: String(parsed.learner || parsed.learnerName || parsed.learnerCode || 'Reader1').slice(0, 40),
          currentStep: Math.max(1, Math.min(13, rStep)),
          weeklyMinutes: Number(parsed.weeklyMinutes)
            || Number(parsed.summary && parsed.summary.activeMinutes)
            || Math.round(Number(parsed.activeMs || parsed.durationMs || 0) / 60000),
          weeklyGoalMin: Number(parsed.weeklyGoalMin) || 45,
          finishedAt: String(parsed.finishedAt || parsed.finishedLocal || ''),
          needsTeacherAlerts: rAlerts,
          items: rItems.map(function (it) {
            return {
              activity: (it && it.activity) || 'pathway_step',
              word: (it && it.word) || '',
              correct: !!(it && it.correct),
              firstTry: (it && it.firstTry != null) ? !!it.firstTry : !!(it && it.correct && Number(it.attempts || 1) <= 1),
            };
          }),
          sourceFile: fileName || '',
        };
      }
      return null;
    }
    var lines = txt.split(/\r?\n/).filter(Boolean);
    if (lines.length >= 2) {
      var hdr = parseCsvLineSimple(lines[0]).map(function (h) { return h.toLowerCase(); });
      var iLearner = hdr.indexOf('learner');
      var iDomain = hdr.indexOf('domain');
      var iStep = hdr.indexOf('step');
      var iAct = hdr.indexOf('activity');
      var iCorrect = hdr.indexOf('correct');
      var iFirst = hdr.indexOf('first_try');
      var iWeekly = hdr.indexOf('weekly_minutes');
      var iPrompt = hdr.indexOf('prompt');
      var iAt = hdr.indexOf('at');
      if (iLearner >= 0 && iDomain >= 0 && iStep >= 0 && iAct >= 0) {
        var rows = lines.slice(1).map(parseCsvLineSimple);
        var firstDom = String((rows[0] && rows[0][iDomain]) || '').toLowerCase();
        if (firstDom === 'math') {
          var byLearner = Object.create(null);
          var learnerOrder = [];
          rows.forEach(function (r) {
            var ln = String((r && r[iLearner]) || 'MathExplorer1').replace(/^'/, '').trim().slice(0, 40) || 'MathExplorer1';
            var lKey = ln.toLowerCase();
            if (!byLearner[lKey]) {
              byLearner[lKey] = { learner: ln, maxStep: 1, maxMin: 0, lastAt: '', items: [] };
              learnerOrder.push(lKey);
            }
            var rec = byLearner[lKey];
            var st = Number(r[iStep]) || 1;
            if (st > rec.maxStep) rec.maxStep = st;
            var wm = iWeekly >= 0 ? (Number(r[iWeekly]) || 0) : 0;
            if (wm > rec.maxMin) rec.maxMin = wm;
            if (iAt >= 0 && r[iAt]) rec.lastAt = String(r[iAt]);
            var actVal = String(r[iAct] || 'guided_math_pathway');
            if (r[iCorrect] === '1' || r[iCorrect] === '0') {
              rec.items.push({
                activity: actVal,
                word: iPrompt >= 0 ? String(r[iPrompt] || '') : ('Step ' + st),
                correct: r[iCorrect] === '1',
                firstTry: iFirst >= 0 ? (r[iFirst] === '1') : (r[iCorrect] === '1'),
              });
            }
          });
          var csvSessions = learnerOrder.map(function (lk) {
            var rec = byLearner[lk];
            return {
              domain: 'math',
              activity: 'guided_math_pathway',
              learner: rec.learner,
              currentStep: rec.maxStep,
              weeklyMinutes: rec.maxMin,
              weeklyGoalMin: 45,
              finishedAt: rec.lastAt,
              needsTeacherAlerts: [],
              items: rec.items,
              sourceFile: fileName || '',
            };
          });
          return csvSessions.length === 1 ? csvSessions[0] : (csvSessions.length > 1 ? csvSessions : null);
        }
      }
      var iFormat = hdr.indexOf('format');
      var iPktId = hdr.indexOf('packet_id');
      var iTarget = hdr.indexOf('target');
      var iDurS = hdr.indexOf('duration_s');
      var iFin = hdr.indexOf('finished_local');
      var iWord = hdr.indexOf('word');
      if (iFormat >= 0 && iPktId >= 0 && iLearner >= 0 && iAct >= 0) {
        var stdRows = lines.slice(1).map(parseCsvLineSimple).filter(function (r) {
          return r && String(r[iFormat] || '').indexOf('alloflow-packet-result/') === 0;
        });
        var isStdMath = stdRows.length > 0 && stdRows.some(function (r) {
          var pid = String(r[iPktId] || '').toLowerCase();
          var act = String(r[iAct] || '').toLowerCase();
          return pid.indexOf('guided-math-pathway') === 0 || /^manip_|^math_|guided_math_pathway/.test(act);
        });
        if (isStdMath) {
          var byStd = Object.create(null);
          var stdOrder = [];
          stdRows.forEach(function (r) {
            var ln = String(r[iLearner] || 'MathExplorer1').replace(/^'/, '').trim().slice(0, 40) || 'MathExplorer1';
            var lKey = ln.toLowerCase();
            if (!byStd[lKey]) {
              byStd[lKey] = { learner: ln, maxStep: 1, durS: 0, lastAt: '', items: [] };
              stdOrder.push(lKey);
            }
            var rec = byStd[lKey];
            var pidM = /guided-math-pathway-step-(\d+)/i.exec(String(r[iPktId] || ''));
            var tgtM = iTarget >= 0 ? /step[_\s-]?(\d+)/i.exec(String(r[iTarget] || '')) : null;
            var st = Number((tgtM && tgtM[1]) || (pidM && pidM[1]) || 1) || 1;
            if (st > rec.maxStep) rec.maxStep = st;
            var ds = iDurS >= 0 ? (Number(r[iDurS]) || 0) : 0;
            if (ds > rec.durS) rec.durS = ds;
            if (iFin >= 0 && r[iFin]) rec.lastAt = String(r[iFin]);
            if (iCorrect >= 0 && (r[iCorrect] === '1' || r[iCorrect] === '0')) {
              rec.items.push({
                activity: String(r[iAct] || 'guided_math_pathway'),
                word: iWord >= 0 ? String(r[iWord] || '') : ('Step ' + st),
                correct: r[iCorrect] === '1',
                firstTry: iFirst >= 0 ? (r[iFirst] === '1') : (r[iCorrect] === '1'),
              });
            }
          });
          var stdSessions = stdOrder.map(function (lk) {
            var rec = byStd[lk];
            return {
              domain: 'math',
              activity: 'guided_math_pathway',
              learner: rec.learner,
              currentStep: rec.maxStep,
              weeklyMinutes: Math.max(1, Math.round(rec.durS / 60)),
              weeklyGoalMin: 45,
              finishedAt: rec.lastAt,
              needsTeacherAlerts: [],
              items: rec.items,
              sourceFile: fileName || '',
            };
          });
          return stdSessions.length === 1 ? stdSessions[0] : (stdSessions.length > 1 ? stdSessions : null);
        }
      }
    }
    return null;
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

    var latestAnchorTs = 0;
    (sessions || []).forEach(function (s) {
      var ts = Date.parse(String((s && (s.finishedAt || s.finishedLocal || s.updatedAt || s.startedAt)) || ''));
      if (isFinite(ts) && ts > latestAnchorTs) latestAnchorTs = ts;
    });
    if (!latestAnchorTs) latestAnchorTs = Date.now();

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
          mapObj[al.id] = {
            id: al.id, step: al.step, skillCode: al.skillCode, skillName: al.skillName,
            students: [], words: [], l1Notes: [],
            studioHref: al.studioHref || '', studioLabel: al.studioLabel || '', domain: al.domain || 'reading',
          };
        }
        var g = mapObj[al.id];
        if (!g.students.some(function (x) { return x.code === code; })) {
          g.students.push({ code: code, displayAlias: code });
        }
        if (al.word && g.words.indexOf(al.word) < 0) g.words.push(al.word);
        if (al.l1Note && g.l1Notes.indexOf(al.l1Note) < 0) g.l1Notes.push(al.l1Note);
        if (al.studioHref && !g.studioHref) g.studioHref = al.studioHref;
        if (al.studioLabel && !g.studioLabel) g.studioLabel = al.studioLabel;
      });
    }

    function buildSkillGroupList(mapObj) {
      return Object.keys(mapObj).map(function (k) {
        var g = mapObj[k];
        var isMathGrp = g.domain === 'math';
        var codes = g.students.map(function (x) { return x.code; }).join(',');
        var di = isMathGrp
          ? {
              href: g.studioHref || (g.step <= 4 ? 'packets-place-value-teach.html' : (g.step <= 6 ? 'packets-area-model-teach.html' : (g.step <= 8 ? 'packets-fraction-teach.html' : 'packets-balance-teach.html'))),
              label: g.studioLabel || ('Launch 5-min Live DI Script (Step ' + g.step + ')'),
            }
          : (g.studioHref ? { href: g.studioHref, label: g.studioLabel || ('Launch 5-min Live DI Script (Step ' + g.step + ')') } : diLinkForStep(g.step, g.words));
        var wkStudio = isMathGrp
          ? (g.step <= 4 ? (g.step === 1 || g.step === 3 ? 'number_line' : 'place_value') : (g.step <= 6 ? 'area_model' : (g.step <= 8 ? 'fractions' : (g.step === 9 ? 'time' : 'balance'))))
          : (g.step <= 2 ? 'phonics' : (g.step <= 6 ? 'chain' : (g.step <= 8 ? 'spelling' : 'morphology')));
        var wkHref = 'packets-week-planner.html#learners=' + encodeURIComponent(codes)
          + '&group=' + encodeURIComponent('Step ' + g.step + ' — ' + g.skillName)
          + '&studio=' + encodeURIComponent(wkStudio)
          + '&domain=' + (isMathGrp ? 'math' : 'reading')
          + (!isMathGrp && g.words && g.words.length ? ('&words=' + encodeURIComponent(g.words.join(','))) : '');
        return {
          id: g.id, step: g.step, skillCode: g.skillCode, skillName: g.skillName, domain: g.domain || 'reading',
          students: g.students, studentCount: g.students.length,
          words: g.words, l1Notes: g.l1Notes.slice(),
          diStudioHref: di.href, diStudioLabel: di.label,
          skillBuilderHref: isMathGrp ? ('packets-math-pathway.html#step=' + g.step + '&builder=1') : ('packets-pathway.html#step=' + g.step + '&builder=1'),
          weekPlannerHref: wkHref,
          oralCheckHref: 'packets-literacy-cbm.html',
        };
      }).sort(function (a, b) { return b.students.length - a.students.length || a.step - b.step; });
    }

    (sessions || []).forEach(function (s, sIdx) {
      if (!s || typeof s !== 'object') return;
      var code = cleanSingleLine(s.learner || s.learnerCode || s.learnerName || s.studentName || 'Reader', 64) || 'Reader';
      var sAct = String(s.activity || '').toLowerCase();
      var isMathSession = s.domain === 'math' || sAct === 'guided_math_pathway' || /^manip_/.test(sAct) || /^math_/.test(sAct)
        || (Array.isArray(s.items) && s.items.some(function (it) { return /^manip_|^math_|guided_math_pathway/.test(String((it && it.activity) || '').toLowerCase()); }));
      var bucket = ensureClassBucket(s.classCode || s.className || s.classId || '');
      if (!bucket.byStudent[code]) {
        bucket.byStudent[code] = {
          code: code, displayAlias: code, domain: isMathSession ? 'math' : 'reading', classId: bucket.info.id,
          initialStep: null, currentStep: 1, readingStep: null, mathStep: null,
          weeklyMs: 0, readingMs: 0, mathMs: 0,
          itemsTotal: 0, itemsFirstTry: 0,
          latestWcpm: null, latestOralAccuracy: null, latestOralTs: -1,
          alertMap: Object.create(null),
          datedPoints: [],
        };
      }
      var st = bucket.byStudent[code];
      if ((isMathSession && st.domain !== 'math') || (!isMathSession && st.domain === 'math')) st.domain = 'combined';
      var rawSessTs = Date.parse(String(s.finishedAt || s.finishedLocal || s.updatedAt || s.startedAt || s.startedLocal || ''));
      var sessionTs = isFinite(rawSessTs) ? rawSessTs : sIdx;
      var sessMs = Math.max(60000, Number(s.activeMs || s.durationMs || (s.durationS ? Number(s.durationS) * 1000 : 0) || (Number(s.weeklyMinutes || 0) * 60000) || 0));
      st.weeklyMs += sessMs;
      if (isMathSession) st.mathMs += sessMs;
      else st.readingMs += sessMs;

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

      if (sessionMaxStep > 0) {
        var clamped = Math.min(16, sessionMaxStep);
        if (isMathSession) st.mathStep = Math.max(st.mathStep || 0, Math.min(13, clamped));
        else st.readingStep = Math.max(st.readingStep || 0, clamped);
      } else if (isMathSession && !st.mathStep) {
        st.mathStep = 1;
      } else if (!isMathSession && !st.readingStep) {
        st.readingStep = 1;
      }

      var sessItems = Array.isArray(s.items) ? s.items : [];
      var sessFirst = sessItems.filter(function (it) { return it && it.correct && (it.firstTry || Number(it.tries || it.attempts || 1) <= 1); }).length;
      if (isFinite(rawSessTs)) {
        st.datedPoints.push({
          ts: rawSessTs,
          step: sessionMaxStep || st.currentStep,
          mins: Math.round(sessMs / 60000),
          masteryPct: sessItems.length ? Math.round((sessFirst / sessItems.length) * 100) : null,
          wcpm: s.latestWcpm != null ? Number(s.latestWcpm) : null,
        });
      }
      if (Array.isArray(s.needsTeacherAlerts)) {
        s.needsTeacherAlerts.forEach(function (na) {
          if (!na || na.resolved) return;
          var sn = Math.max(1, Math.min(16, Number(na.step) || sessionMaxStep || st.currentStep));
          var key = (isMathSession ? 'math_s' : 'step') + sn + ':' + String(na.strand || na.skillCode || 'skill');
          var label = String(na.milestoneName || na.skillName || ('Step ' + sn));
          recordSkillAlert(bucket, st, code, {
            id: key, step: sn, skillCode: String(na.strand || na.skillCode || 'skill'), skillName: label,
            word: cleanSingleLine(na.word || '', 40),
            l1Note: cleanSingleLine(na.l1Note || na.l1TransferNote || '', 180),
            studioHref: na.studioHref || '', studioLabel: na.studioLabel || '', domain: isMathSession ? 'math' : 'reading',
          });
        });
      }

      sessItems.forEach(function (it) {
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
          var key = (isMathSession ? 'math_s' : 'step') + stepN + ':' + skillCode;
          recordSkillAlert(bucket, st, code, {
            id: key,
            step: stepN,
            skillCode: skillCode,
            skillName: skillCode.replace(/_/g, ' '),
            word: cleanSingleLine(it.word || '', 40),
            l1Note: cleanSingleLine(it.l1_transfer || it.l1TransferNote || it.l1Note || '', 180),
            domain: isMathSession ? 'math' : 'reading',
          });
        }
      });

      if (sessionMaxStep > 0) {
        if (st.initialStep == null || sessionMaxStep < st.initialStep) st.initialStep = sessionMaxStep;
        st.currentStep = Math.max(st.currentStep, sessionMaxStep);
        if (isMathSession) st.mathStep = Math.max(st.mathStep || 0, Math.min(13, sessionMaxStep));
        else st.readingStep = Math.max(st.readingStep || 0, sessionMaxStep);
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
    var allBuiltStudents = [];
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
        var sixSteps = [null, null, null, null, null, null];
        var sixMins = [0, 0, 0, 0, 0, 0];
        var sixMastery = [null, null, null, null, null, null];
        var sixWcpm = [null, null, null, null, null, null];
        var hasDatedMulti = false;
        (r.datedPoints || []).forEach(function (pt) {
          var wksAgo = Math.floor((latestAnchorTs - pt.ts) / (7 * 86400000));
          if (wksAgo < 0 || wksAgo > 5) return;
          var slot = 5 - wksAgo;
          if (slot < 5) hasDatedMulti = true;
          sixMins[slot] += pt.mins;
          sixSteps[slot] = Math.max(sixSteps[slot] || 0, pt.step);
          if (pt.masteryPct != null) sixMastery[slot] = pt.masteryPct;
          if (pt.wcpm != null) sixWcpm[slot] = pt.wcpm;
        });
        var outSt = {
          code: r.code, displayAlias: r.displayAlias, domain: r.domain || 'reading', classId: cid,
          initialStep: initStep,
          currentStep: r.currentStep,
          stepsGained: Math.max(0, r.currentStep - initStep),
          readingStep: r.readingStep,
          mathStep: r.mathStep,
          readingMinutes: r.readingMs ? Math.round(r.readingMs / 60000) : null,
          mathMinutes: r.mathMs ? Math.round(r.mathMs / 60000) : null,
          latestWcpm: r.latestWcpm,
          latestOralAccuracy: r.latestOralAccuracy,
          weeklyMinutes: mins, weeklyGoalMin: 45,
          usagePct: pct, usageStatus: pct >= 100 ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes'),
          firstTryPct: r.itemsTotal ? Math.round((r.itemsFirstTry / r.itemsTotal) * 100) : null,
          needsTeacherAlerts: Object.keys(r.alertMap).map(function (ak) { return r.alertMap[ak]; }),
        };
        if (hasDatedMulti) {
          outSt.sixWeekSteps = sixSteps;
          outSt.sixWeekMinutes = sixMins;
          outSt.sixWeekMasteryPct = sixMastery;
          outSt.sixWeekWcpm = sixWcpm;
        }
        return outSt;
      });

      allBuiltStudents = allBuiltStudents.concat(students);
      var skillGroups = buildSkillGroupList(bucket.skillMap);
      var met = students.filter(function (s) { return s.usageStatus === 'met'; }).length;
      var onTrack = students.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
      var needMin = students.filter(function (s) { return s.usageStatus === 'needs_minutes'; }).length;
      var alerts = students.reduce(function (acc, s) { return acc + s.needsTeacherAlerts.length; }, 0);
      var metPct = students.length ? Math.round((met / students.length) * 100) : 0;
      var clsAllMath = students.length > 0 && students.every(function (s) { return s.domain === 'math'; });
      var clsAnyMath = students.some(function (s) { return s.domain === 'math' || s.domain === 'combined'; });
      var clsAnyRead = students.some(function (s) { return s.domain === 'reading' || s.domain === 'combined'; });
      var clsDomain = clsAllMath ? 'math' : (clsAnyMath && clsAnyRead ? 'combined' : 'reading');

      totalStudents += students.length;
      totalMet += met;
      totalAlerts += alerts;

      classes.push(cls);
      classDashboards[cid] = {
        scope: 'class', id: cid, name: cls.name, domain: clsDomain, classInfo: cls, studentCount: students.length,
        usageSummary: { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: metPct },
        skillGroups: skillGroups, students: students,
      };
      schoolClasses.push({
        id: cid, name: cls.name, gradeBand: cls.grade_band,
        studentCount: students.length, usageMetPct: metPct, activeAlerts: alerts,
      });
    });

    var overallMetPct = totalStudents ? Math.round((totalMet / totalStudents) * 100) : 0;
    var allMathLocal = allBuiltStudents.length > 0 && allBuiltStudents.every(function (s) { return s.domain === 'math'; });
    var anyMathLocal = allBuiltStudents.some(function (s) { return s.domain === 'math' || s.domain === 'combined'; });
    var anyReadLocal = allBuiltStudents.some(function (s) { return s.domain === 'reading' || s.domain === 'combined'; });
    var localDomain = allMathLocal ? 'math' : (anyMathLocal && anyReadLocal ? 'combined' : 'reading');

    return {
      source: sourceTag,
      domain: localDomain,
      classes: classes,
      classDashboards: classDashboards,
      schoolBoard: {
        scope: 'school', domain: localDomain, school: { id: schoolId, name: schoolName },
        classCount: classes.length, studentCount: totalStudents,
        usageMetPct: overallMetPct,
        activeAlerts: totalAlerts, stepDistribution: stepDist,
        topSkillGroups: buildSkillGroupList(globalSkillMap).slice(0, 10),
        classes: schoolClasses,
      },
      districtBoard: {
        scope: 'district', domain: localDomain, schoolCount: 1, studentCount: totalStudents,
        usageMetPct: overallMetPct,
        activeAlerts: totalAlerts,
        schools: [{ id: schoolId, name: schoolName, classCount: classes.length, studentCount: totalStudents, usageMetPct: overallMetPct, activeAlerts: totalAlerts }],
      },
    };
  }

  function buildLearnerMtssBriefHtml(st, opts) {
    var o = opts || {};
    function esc(v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    var dom = (st && st.domain) || 'reading';
    var domLabel = dom === 'math' ? 'Math (K–8 CRA)' : (dom === 'combined' ? 'Reading & Math (Whole-Child)' : 'Reading (Structured Literacy)');
    var stepLine = (dom === 'combined' && st.readingStep != null && st.mathStep != null)
      ? ('Reading Step ' + st.readingStep + ' · Math Step ' + st.mathStep)
      : ('Step ' + (st.currentStep || 1));
    var labels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'];
    var minsArr = Array.isArray(o.minutesSeries) ? o.minutesSeries : (Array.isArray(st.sixWeekMinutes) ? st.sixWeekMinutes : []);
    var stepsArr = Array.isArray(o.stepSeries) ? o.stepSeries : (Array.isArray(st.sixWeekSteps) ? st.sixWeekSteps : []);
    var masteryArr = Array.isArray(o.mathMasterySeries) ? o.mathMasterySeries : (Array.isArray(st.sixWeekMasteryPct) ? st.sixWeekMasteryPct : []);
    var wcpmArr = Array.isArray(o.wcpmSeries) ? o.wcpmSeries : (Array.isArray(st.sixWeekWcpm) ? st.sixWeekWcpm : []);
    var rowsHtml = labels.map(function (wk, idx) {
      var stpV = stepsArr[idx] != null ? ('Step ' + stepsArr[idx]) : '—';
      var minV = minsArr[idx] != null ? (minsArr[idx] + ' min') : '—';
      var masV = masteryArr[idx] != null ? (masteryArr[idx] + '%') : '—';
      var wcV = wcpmArr[idx] != null ? (wcpmArr[idx] + ' WCPM') : '—';
      var extraTd = dom === 'combined'
        ? ('<td>' + esc(masV) + '</td><td>' + esc(wcV) + '</td>')
        : (dom === 'math' ? ('<td>' + esc(masV) + '</td>') : ('<td>' + esc(wcV) + '</td>'));
      return '<tr><td>' + esc(wk) + '</td><td>' + esc(stpV) + '</td><td>' + esc(minV) + '</td>' + extraTd + '</tr>';
    }).join('\n');
    var alerts = Array.isArray(st.needsTeacherAlerts) ? st.needsTeacherAlerts : [];
    var alertHtml = alerts.length
      ? ('<ul>' + alerts.map(function (a) {
        return '<li><strong>Step ' + esc(a.step) + ' — ' + esc(a.skillName || a.skillCode || 'Skill Check-In') + '</strong>'
          + (a.studioLabel ? (' (Recommended 5-min DI: ' + esc(a.studioLabel) + ')') : '') + '</li>';
      }).join('') + '</ul>')
      : '<p>No active 5-minute teacher check-in alerts right now.</p>';
    var metricHeaders = dom === 'combined'
      ? '<th>First-Try CRA %</th><th>Oral WCPM</th>'
      : (dom === 'math' ? '<th>First-Try CRA %</th>' : '<th>Oral WCPM</th>');
    var today = esc(o.generatedDate || new Date().toISOString().slice(0, 10));
    var trendSummary = o.trendSummary ? ('<p><strong>RTI Trend Summary:</strong> ' + esc(o.trendSummary) + '</p>') : '';
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>MTSS / IEP Progress Brief — ' + esc(st.displayAlias || st.code) + '</title>',
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:1.5rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}h1{font-size:1.35rem;margin:0 0 .25rem}h2{font-size:1.05rem;margin:1.25rem 0 .4rem;border-bottom:1px solid #cbd5e1;padding-bottom:.2rem}.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.6rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:.75rem;margin:.8rem 0}.meta div{font-size:.9rem}.meta strong{display:block;font-size:.75rem;color:#475569;text-transform:uppercase;letter-spacing:.03em}table{width:100%;border-collapse:collapse;margin:.5rem 0}th,td{border:1px solid #cbd5e1;padding:.4rem .55rem;text-align:left;font-size:.88rem}th{background:#f1f5f9}.foot{margin-top:1.5rem;font-size:.8rem;color:#475569;border-top:1px solid #e2e8f0;padding-top:.6rem}@media print{body{margin:.5rem auto}}</style>',
      '</head><body>',
      '<h1>Individual Learner MTSS / IEP Progress Brief</h1>',
      '<p style="color:#475569;margin:0">Generated ' + today + ' · Learner Code: <strong>' + esc(st.displayAlias || st.code) + '</strong> · ' + esc(domLabel) + '</p>',
      '<div class="meta">',
      '<div><strong>Current Milestone</strong>' + esc(stepLine) + '</div>',
      '<div><strong>Weekly Practice</strong>' + esc(st.weeklyMinutes || 0) + ' / ' + esc(st.weeklyGoalMin || 45) + ' min (' + esc(st.usageStatus || 'on_track') + ')</div>',
      '<div><strong>First-Try Accuracy</strong>' + esc(st.firstTryPct != null ? (st.firstTryPct + '%') : '—') + '</div>',
      (dom !== 'math' ? ('<div><strong>Latest Oral Fluency</strong>' + esc(st.latestWcpm != null ? (st.latestWcpm + ' WCPM') : '—') + '</div>') : ''),
      '</div>',
      trendSummary,
      '<h2>6-Week Progress Monitoring Data</h2>',
      '<table><thead><tr><th>Week</th><th>Milestone</th><th>Active Minutes</th>' + metricHeaders + '</tr></thead><tbody>',
      rowsHtml,
      '</tbody></table>',
      '<h2>Active 5-Minute Direct Instruction Queue</h2>',
      alertHtml,
      '<p class="foot">Pseudonymous learner code only (zero PII). Informal classroom practice monitoring data from AlloFlow Packets — not a standardized test or formal diagnostic evaluation. Works completely offline.</p>',
      '</body></html>',
    ].join('\n');
  }

  function buildOfflineSnapshot(dataset) {
    if (!dataset || typeof dataset !== 'object' || !dataset.classDashboards) return null;
    return {
      kind: 'alloflow-district-snapshot/1',
      exportedAt: new Date().toISOString(),
      source: 'local',
      domain: dataset.domain || 'reading',
      classes: Array.isArray(dataset.classes) ? dataset.classes : [],
      classDashboards: dataset.classDashboards,
      schoolBoard: dataset.schoolBoard || null,
      districtBoard: dataset.districtBoard || null,
    };
  }

  function parseOfflineSnapshot(rawText) {
    if (!rawText || typeof rawText !== 'string') return null;
    var trimmed = rawText.trim();
    if (!trimmed || trimmed.charAt(0) !== '{') return null;
    var parsed = null;
    try {
      parsed = JSON.parse(trimmed, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-district-snapshot/1') return null;
    if (!Array.isArray(parsed.classes) || !parsed.classes.length || !parsed.classDashboards || typeof parsed.classDashboards !== 'object') return null;
    return {
      source: 'local',
      domain: parsed.domain || 'reading',
      classes: parsed.classes,
      classDashboards: parsed.classDashboards,
      schoolBoard: parsed.schoolBoard || null,
      districtBoard: parsed.districtBoard || null,
    };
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

  function buildSmallGroupReteachHtml(clsDash, groupsOverride) {
    var groups = Array.isArray(groupsOverride)
      ? groupsOverride
      : ((clsDash && Array.isArray(clsDash.skillGroups)) ? clsDash.skillGroups : []);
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
      '<h1>5-Minute Small-Group Reteach Sheet — ' + escH((clsDash && clsDash.name) || 'Class') + '</h1>',
      '<p>Generated ' + escH(new Date().toISOString().slice(0, 10)) + ' · Pseudonymous learner codes only · Offline zero-script printable sheet.</p>',
      '<table><thead><tr><th>Step</th><th>Skill &amp; Notes</th><th>Learners</th><th>Focus Words</th><th>Done</th></tr></thead><tbody>',
      rowsHtml,
      '</tbody></table></body></html>',
    ].join('\n');
  }

  function buildFilteredRosterCsv(rowsList, defaultDomain) {
    var head = ['learner_code', 'domain', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di'];
    var lines = [head.join(',')];
    (rowsList || []).forEach(function (st) {
      var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
      var dom = st.domain || defaultDomain || 'reading';
      lines.push([
        st.code || '',
        dom,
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
    var requestedLang = String((opts && opts.lang) || 'en').trim().toLowerCase() || 'en';
    var hasNative = Object.prototype.hasOwnProperty.call(CAREGIVER_I18N, requestedLang);
    var nativeLang = hasNative ? requestedLang : 'en';
    var i18n = CAREGIVER_I18N[nativeLang];
    var lang = requestedLang === 'es' ? 'es' : 'en';
    var trendByCode = (opts && opts.trendByCode) || {};
    var bi = (opts && opts.stationBilingual) || (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
    var biPack = (requestedLang !== 'en' && requestedLang !== 'es' && bi && typeof bi.getLanguagePack === 'function')
      ? bi.getLanguagePack(requestedLang)
      : null;
    var docDir = (i18n.dir === 'rtl' || (biPack && (biPack.dir === 'rtl' || biPack.rtl))) ? 'rtl' : 'ltr';
    function escH(v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    var dateStr = new Date().toISOString().slice(0, 10);
    var pages = (Array.isArray(rowsList) ? rowsList : []).map(function (st) {
      var curStep = Number(st.currentStep || 1);
      var isCombined = st.domain === 'combined' && st.readingStep != null && st.mathStep != null;
      var isMath = st.domain === 'math';
      var mathStepVal = Number(st.mathStep || curStep || 1);
      var readStepVal = Number(st.readingStep || curStep || 1);
      var readTier = readStepVal <= 4 ? 'early' : (readStepVal <= 10 ? 'mid' : 'upper');
      var mathTips = lang === 'es'
        ? (mathStepVal <= 4
          ? ['Cuenten monedas o frijoles en grupos de 10 y unidades sueltas; pida a su estudiante decir el total.', 'Jueguen 2 minutos a "¿Cuánto falta para 10?" con números pequeños durante el desayuno.']
          : (mathStepVal <= 8
            ? ['Al cocinar o repartir fruta, comparen mitades, cuartos y tercios preguntando por qué menos cortes dan piezas más grandes.', 'Separen multiplicaciones en decenas y unidades (24 × 3 = 20 × 3 + 4 × 3) antes de sumar.']
            : ['Practiquen leyendo la hora en un reloj de manecillas y calculando cuántos minutos faltan para la siguiente hora.', 'Resuelvan acertijos cortos de equilibrio ("Pensé en un número, le sumé 5 y dio 12") explicando cada paso.']))
        : (mathStepVal <= 4
          ? ['Group everyday objects (coins, beans, blocks) into bundles of 10 and leftover ones and name the total.', 'Play a 2-minute "Make 10" game ("If I say 7, how many more to make 10?") during breakfast or a walk.']
          : (mathStepVal <= 8
            ? ['When cooking or slicing fruit, compare halves, thirds, and fourths and discuss why fewer cuts make bigger pieces.', 'Split larger multiplication into tens and ones (24 × 3 = 20 × 3 + 4 × 3) before adding the parts.']
            : ['Read an analog clock together and ask how many minutes until the next hour or 25 minutes later.', 'Play quick balance riddles ("I thought of a number, added 5, and got 12 — how do we undo it?") step by step.']));
      var readTips = i18n.tips[readTier];
      var tips = isCombined ? [readTips[0], mathTips[0]] : (isMath ? mathTips : readTips);
      var heading = isCombined
        ? (lang === 'es' ? 'Nota de Progreso de Lectura y Matemáticas — ' : 'Reading & Math Progress Note — ')
        : (isMath
          ? (lang === 'es' ? 'Nota de Progreso de Matemáticas — ' : 'Math Progress Note — ')
          : i18n.heading);
      var sub = isCombined
        ? (lang === 'es'
          ? ('Fecha: ' + escH(dateStr) + ' · Actualización informal de lectura y matemáticas en clase (no es una prueba estandarizada).')
          : ('Date: ' + escH(dateStr) + ' · Informal classroom reading & math update (not a standardized test).'))
        : (isMath
          ? (lang === 'es'
            ? ('Fecha: ' + escH(dateStr) + ' · Actualización informal de matemáticas en clase (no es una prueba estandarizada).')
            : ('Date: ' + escH(dateStr) + ' · Informal classroom math update (not a standardized test).'))
          : escH(i18n.sub(dateStr)));
      var stepLineHtml = isCombined
        ? ('<strong>' + (lang === 'es' ? 'Pasos Actuales:' : 'Current Steps:') + '</strong> '
          + (lang === 'es' ? ('Lectura Paso ' + escH(readStepVal) + ' · Matemáticas Paso ' + escH(mathStepVal)) : ('Reading Step ' + escH(readStepVal) + ' · Math Step ' + escH(mathStepVal))))
        : (isMath
          ? ('<strong>' + (lang === 'es' ? 'Paso Actual de Matemáticas:' : 'Current Math Step:') + '</strong> ' + (lang === 'es' ? 'Paso ' : 'Step ') + escH(curStep))
          : ('<strong>' + escH(i18n.stepLbl) + '</strong> ' + escH(i18n.stepWord) + escH(curStep)));
      var minLbl = isMath || isCombined ? (lang === 'es' ? 'Práctica Activa Semanal:' : 'Weekly Active Practice:') : i18n.minLbl;
      var minUnit = isMath || isCombined ? (lang === 'es' ? ' de ' : ' of ') : i18n.minUnit;
      var minEnd = isMath || isCombined ? (lang === 'es' ? ' minutos' : ' minutes') : i18n.minEnd;
      var ideasTitle = isMath || isCombined ? (lang === 'es' ? 'Ideas de 5 Minutos en Casa' : '5-Minute At-Home Ideas') : i18n.ideasTitle;
      var progressLbl = isMath || isCombined ? (lang === 'es' ? 'Nota de Progreso:' : 'Progress Note:') : i18n.progressLbl;
      var trendHtml = trendByCode[st.code]
        ? ('<br><strong>' + escH(progressLbl) + '</strong> ' + escH(trendByCode[st.code]))
        : '';
      var biHtml = '';
      if (biPack) {
        var bs = biPack.strings || {};
        var dirAttr = (biPack.dir === 'rtl' || biPack.rtl) ? ' dir="rtl"' : '';
        var bHead = (biPack.nativeName || biPack.name || requestedLang) + ' · ' + (bs.family_note_heading || bs.directions_heading || 'Family Guide');
        var bBody = bs.family_note || bs.intro || biPack.startLine || biPack.sayTogether || '';
        biHtml = '<div class="box bi-box" data-dc-caregiver-home-lang="' + escH(biPack.code || requestedLang) + '" lang="' + escH(biPack.code || requestedLang) + '"' + dirAttr + '><strong>' + escH(bHead) + '</strong>' + (bBody ? ('<p>' + escH(bBody) + '</p>') : '') + (bs.offline_badge ? ('<small>' + escH(bs.offline_badge) + '</small>') : '') + '</div>';
      }
      return [
        '<article class="note-page">',
        '<h1>' + escH(heading) + escH(st.displayAlias || st.code) + '</h1>',
        '<small>' + sub + '</small>',
        biHtml,
        '<div class="box">' + stepLineHtml + '<br><strong>' + escH(minLbl) + '</strong> ' + escH(st.weeklyMinutes) + escH(minUnit) + escH(st.weeklyGoalMin) + escH(minEnd) + trendHtml + '</div>',
        '<div class="box"><strong>' + escH(ideasTitle) + '</strong><ul><li>' + escH(tips[0]) + '</li><li>' + escH(tips[1]) + '</li></ul></div>',
        '</article>',
      ].join('\n');
    }).join('\n');
    var docTitle = i18n.docTitle;
    var padRule = docDir === 'rtl' ? 'padding-right:1.25rem;padding-left:0' : 'padding-left:1.25rem';
    return [
      '<!doctype html><html lang="' + escH(requestedLang) + '" dir="' + docDir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(docTitle) + '</title>',
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:44rem;margin:0 auto;padding:1rem;color:#0f172a;line-height:1.55}.note-page{padding:1rem 0;border-bottom:2px dashed #cbd5e1;page-break-after:always}.note-page:last-child{border-bottom:0;page-break-after:auto}h1{font-size:1.35rem;margin:0 0 .25rem}.box{border:1px solid #cbd5e1;border-radius:10px;padding:.9rem 1rem;margin:.85rem 0;background:#f8fafc}.bi-box{background:#eff6ff;border-color:#93c5fd}ul{margin:.4rem 0 0;' + padRule + '}small{color:#475569}@media print{.note-page{border-bottom:0}}</style>',
      '</head><body>',
      pages,
      '</body></html>',
    ].join('\n');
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
      domainFilter: 'all',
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

    function renderStepBarChart(host, dist, maxSteps) {
      if (!host || typeof document.createElementNS !== 'function') return;
      clear(host);
      var count = maxSteps === 13 ? 13 : 16;
      var maxVal = 1;
      for (var i = 1; i <= count; i += 1) {
        maxVal = Math.max(maxVal, Number((dist && dist[i]) || 0));
      }
      var colStep = Math.floor(768 / count);
      var barW = Math.min(42, colStep - 12);
      var svg = svgEl('svg', { viewBox: '0 0 800 154', class: 'dc-svg-chart', role: 'img', 'aria-label': 'Students across Steps 1 to ' + count });
      svg.appendChild(svgEl('line', { x1: 14, y1: 118, x2: 786, y2: 118, stroke: '#cbd5e1', 'stroke-width': 2 }));
      for (var s = 1; s <= count; s += 1) {
        var val = Number((dist && dist[s]) || 0);
        var h = val > 0 ? Math.max(12, Math.round((val / maxVal) * 86)) : 5;
        var x = 18 + (s - 1) * colStep;
        var y = 118 - h;
        var barFill = val > 0 ? (s <= 10 ? '#3730a3' : '#059669') : '#e2e8f0';
        svg.appendChild(svgEl('rect', { x: x, y: y, width: barW, height: h, rx: 5, fill: barFill }));
        svg.appendChild(svgEl('text', { x: x + Math.round(barW / 2), y: y - 5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: '#0f172a' }, String(val)));
        svg.appendChild(svgEl('text', { x: x + Math.round(barW / 2), y: 138, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '600', fill: s <= 10 ? '#475569' : '#065f46' }, 'S' + s));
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

      var isMathSt = st.domain === 'math';
      var isCombinedSt = st.domain === 'combined';
      var series = (detail && detail.sixWeekMinutes) || (detail && detail.weeklySeries) || (Array.isArray(st.sixWeekMinutes) && st.sixWeekMinutes) || [Math.max(10, st.weeklyMinutes - 18), Math.max(10, st.weeklyMinutes - 15), Math.max(10, st.weeklyMinutes - 12), Math.max(12, st.weeklyMinutes - 6), Math.max(15, st.weeklyMinutes - 3), st.weeklyMinutes];
      var paceWeeks = getPaceWeeks();
      var stepSeries = (detail && Array.isArray(detail.sixWeekSteps)) ? detail.sixWeekSteps : (Array.isArray(st.sixWeekSteps) ? st.sixWeekSteps : [null, null, null, null, st.initialStep || st.currentStep, st.currentStep]);
      var wcpmSeries = (detail && Array.isArray(detail.sixWeekWcpm)) ? detail.sixWeekWcpm : (Array.isArray(st.sixWeekWcpm) ? st.sixWeekWcpm : [null, null, null, null, null, st.latestWcpm != null ? st.latestWcpm : null]);
      var mathMasterySeries = (detail && Array.isArray(detail.sixWeekMasteryPct)) ? detail.sixWeekMasteryPct : (Array.isArray(st.sixWeekMasteryPct) ? st.sixWeekMasteryPct : [null, null, null, null, null, st.firstTryPct != null ? st.firstTryPct : null]);
      var grid = el('div', 'dc-drawer-grid');

      var chartBox = el('div');
      chartBox.appendChild(el('strong', '', series.length + '-Week Active ' + (isCombinedSt ? 'Reading & Math' : (isMathSt ? 'Math' : 'Reading')) + ' Minutes (Target: ' + st.weeklyGoalMin + 'm)'));
      if (typeof document.createElementNS === 'function') {
        chartBox.appendChild(buildSparklineSvg(series, st.weeklyGoalMin));
      }
      grid.appendChild(chartBox);

      var ovBox = el('div');
      ovBox.appendChild(el('strong', '', 'Teacher Overrides (Applies to Student Device)'));
      var stepRow = el('div', 'dc-actions');
      var stepSel = el('select');
      stepSel.setAttribute('aria-label', isMathSt ? 'Set Math Pathway step' : 'Set Pathway step');
      var maxStp = isMathSt ? 13 : 16;
      for (var stp = 1; stp <= maxStp; stp += 1) {
        var o = el('option', '', stp >= 11 ? ('Step ' + stp + (isMathSt ? ' (Bridge)' : ' (PowerUp)')) : ('Step ' + stp));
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
      stepCard.appendChild(el('strong', '', (isMathSt ? '6-Week Math Milestone Velocity' : '6-Week Step Velocity') + ' (Target: 1 step / ' + paceWeeks + ' wk)'));
      if (typeof document.createElementNS === 'function') {
        stepCard.appendChild(buildTrendSvg(stepSeries, { title: '6-week step velocity with criterion-referenced pace target', color: '#0f766e', targetSlopePerWeek: 1 / paceWeeks }));
      }
      stepCard.appendChild(el('p', 'hint', stepStats.count + ' dated point(s) · ' + (stepStats.ready ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk)') : stepStats.label)));
      trendWrap.appendChild(stepCard);

      if (isMathSt || isCombinedSt) {
        var mStats = computeTrendSlope(mathMasterySeries);
        var mCard = el('div', 'dc-trend-card');
        mCard.setAttribute('data-trend-kind', 'math_mastery');
        mCard.appendChild(el('strong', '', '6-Week First-Try CRA Mastery (%)'));
        if (typeof document.createElementNS === 'function') {
          mCard.appendChild(buildTrendSvg(mathMasterySeries, { title: '6-week first-try CRA mastery percentage trend', color: '#4338ca' }));
        }
        mCard.appendChild(el('p', 'hint', mStats.count + ' dated point(s) · ' + (mStats.ready ? (mStats.label + ' (' + (mStats.slopePerWeek >= 0 ? '+' : '') + mStats.slopePerWeek + '%/wk)') : mStats.label)));
        trendWrap.appendChild(mCard);
      }
      if (!isMathSt || isCombinedSt) {
        var wcpmStats = computeTrendSlope(wcpmSeries);
        var wcpmCard = el('div', 'dc-trend-card');
        wcpmCard.setAttribute('data-trend-kind', 'wcpm');
        wcpmCard.appendChild(el('strong', '', '6-Week Oral Fluency (WCPM)'));
        if (typeof document.createElementNS === 'function') {
          wcpmCard.appendChild(buildTrendSvg(wcpmSeries, { title: '6-week oral WCPM trend', color: '#1d4ed8' }));
        }
        wcpmCard.appendChild(el('p', 'hint', wcpmStats.count + ' dated point(s) · ' + (wcpmStats.ready ? (wcpmStats.label + ' (' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk)') : wcpmStats.label)));
        trendWrap.appendChild(wcpmCard);
      }
      host.appendChild(trendWrap);

      var targetPathwayPage = isMathSt ? 'packets-math-pathway.html' : 'packets-pathway.html';
      var actions = el('div', 'dc-actions');
      if (isCombinedSt) {
        var rPwA = el('a', 'dc-btn dc-btn-primary', 'Reading Pathway (Step ' + (st.readingStep || st.currentStep) + ')');
        rPwA.href = 'packets-pathway.html#step=' + (st.readingStep || st.currentStep) + '&student=' + encodeURIComponent(st.code);
        actions.appendChild(rPwA);
        var mPwA = el('a', 'dc-btn dc-btn-primary', 'Math Pathway (Step ' + (st.mathStep || st.currentStep) + ')');
        mPwA.href = 'packets-math-pathway.html#step=' + (st.mathStep || st.currentStep) + '&student=' + encodeURIComponent(st.code);
        actions.appendChild(mPwA);
      } else {
        var pwA = el('a', 'dc-btn dc-btn-primary', (isMathSt ? 'Launch Math Pathway (Step ' : 'Launch Student Pathway (Step ') + st.currentStep + ')');
        pwA.href = targetPathwayPage + '#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
        actions.appendChild(pwA);
      }
      var mtssBriefBtn = el('button', 'dc-btn', 'Download MTSS / IEP Brief (.html)');
      mtssBriefBtn.type = 'button';
      mtssBriefBtn.id = 'dc-detail-mtss-brief';
      mtssBriefBtn.addEventListener('click', function () {
        var summaryTxt = stepStats.ready
          ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk across ' + stepStats.count + ' dated points)')
          : ('Collecting weekly baseline (' + stepStats.count + ' dated point(s))');
        var briefHtml = buildLearnerMtssBriefHtml(st, {
          minutesSeries: series,
          stepSeries: stepSeries,
          mathMasterySeries: mathMasterySeries,
          wcpmSeries: wcpmSeries,
          trendSummary: summaryTxt,
        });
        downloadBlob('mtss-iep-brief-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '.html', briefHtml, 'text/html;charset=utf-8');
      });
      actions.appendChild(mtssBriefBtn);
      var certA = el('a', 'dc-btn', 'Print Milestone Certificate');
      certA.href = targetPathwayPage + '#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=cert';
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
      var drawerLangInit = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
      famA.href = targetPathwayPage + '#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=family&lang=' + encodeURIComponent(drawerLangInit);
      actions.appendChild(famA);
      var careBtn = el('button', 'dc-btn', 'Download 1-Page Caregiver Summary (.html)');
      careBtn.type = 'button';
      careBtn.id = 'dc-detail-family-note';
      careBtn.addEventListener('click', function () {
        var rawLang = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
        var i18n = CAREGIVER_I18N[normalizeNoteLang(rawLang)];
        var signedSlope = (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek;
        var trendLine = stepStats.ready
          ? (isMathSt && normalizeNoteLang(rawLang) === 'en'
            ? ('6-week math growth: ' + stepStats.label + ' (' + signedSlope + ' steps/week).')
            : i18n.trendReady(signedSlope, stepStats.label))
          : i18n.trendBuilding;
        var html = buildCaregiverNotesDocument([st], { lang: rawLang, trendByCode: Object.fromEntries([[st.code, trendLine]]) });
        downloadBlob('caregiver-note-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + rawLang + '.html', html, 'text/html;charset=utf-8');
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
          wcpmStats: typeof wcpmStats !== 'undefined' ? wcpmStats : null,
          sixWeekMinutes: series,
          sixWeekSteps: stepSeries,
          sixWeekWcpm: wcpmSeries,
        });
        downloadBlob('iep-mtss-brief-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(iepBtn);
      var checkA = el('a', 'dc-btn', isMathSt ? 'Launch Math Intervention Studio' : '1-Min Oral Reading Check');
      checkA.href = isMathSt ? 'packets-math-studio.html' : 'packets-literacy-cbm.html';
      actions.appendChild(checkA);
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

    function isMathSkillGroup(g, clsDash) {
      if (!g) return false;
      return String(g.id || '').indexOf('math_') === 0
        || String(g.skillBuilderHref || '').indexOf('packets-math-pathway') >= 0
        || (clsDash && clsDash.domain === 'math');
    }

    function renderKpis(clsDash, schBoard, distBoard) {
      var host = $('dc-kpi-row');
      if (!host) return;
      clear(host);
      var dMode = state.domainFilter || 'all';
      var rawStudents = (clsDash && Array.isArray(clsDash.students)) ? clsDash.students : [];
      var rawGroups = (clsDash && Array.isArray(clsDash.skillGroups)) ? clsDash.skillGroups : [];
      var scopedStudents = dMode === 'all' ? rawStudents : rawStudents.filter(function (st) {
        var stDom = st.domain || (clsDash && clsDash.domain) || 'reading';
        return stDom === 'combined' || stDom === dMode;
      });
      var scopedGroups = dMode === 'all' ? rawGroups : rawGroups.filter(function (g) {
        var gDom = isMathSkillGroup(g, clsDash) ? 'math' : 'reading';
        return gDom === dMode;
      });
      var grpCount = scopedGroups.length;
      var clsMet = dMode === 'all' && clsDash && clsDash.usageSummary
        ? clsDash.usageSummary.met
        : scopedStudents.filter(function (s) { return s.usageStatus === 'met'; }).length;
      var clsTotal = dMode === 'all' && clsDash ? (clsDash.studentCount || scopedStudents.length) : scopedStudents.length;
      var clsMetPct = clsTotal ? Math.round((clsMet / clsTotal) * 100) : 0;
      var domainTag = dMode === 'math' ? ' · Math' : (dMode === 'reading' ? ' · Reading' : '');
      var kpis = [
        ['District Learners', String((distBoard && distBoard.studentCount) || clsTotal)],
        ['Class Goal Met' + domainTag + ' (' + clsMet + '/' + clsTotal + ')', String(clsMetPct) + '%'],
        ['Skill-Grouped 5-Min DI' + domainTag, grpCount === 1 ? '1 group' : (String(grpCount) + ' groups')],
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

      var dModeTop = state.domainFilter || 'all';
      var allGroups = Array.isArray(clsDash.skillGroups) ? clsDash.skillGroups : [];
      var groups = dModeTop === 'all' ? allGroups : allGroups.filter(function (g) {
        var gDom = isMathSkillGroup(g, clsDash) ? 'math' : 'reading';
        return gDom === dModeTop;
      });
      if (!groups.length) {
        grpHost.appendChild(el('p', 'hint', dModeTop === 'all'
          ? 'No active 5-minute teacher check-in flags in this class right now.'
          : ('No active 5-minute ' + dModeTop + ' check-in flags in this class right now.')));
      } else {
        var sheetBar = el('div', 'dc-actions dc-no-print');
        var sheetBtn = el('button', 'dc-btn', 'Download 1-Page Small-Group Reteach Sheet (.html)');
        sheetBtn.type = 'button';
        sheetBtn.id = 'dc-print-reteach-sheet';
        sheetBtn.addEventListener('click', function () {
          var html = buildSmallGroupReteachHtml(clsDash, groups);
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
          var isMathGrp = String(g.id || '').indexOf('math_') === 0 || String(g.skillBuilderHref || '').indexOf('packets-math-pathway') >= 0 || clsDash.domain === 'math';
          card.appendChild(el('p', '', 'Learners: ' + names + (g.words && g.words.length ? ((isMathGrp ? ' · Focus problems: ' : ' · Focus words: ') + g.words.join(', ')) : '')));
          if (Array.isArray(g.l1Notes) && g.l1Notes.length) {
            card.appendChild(el('p', 'dc-l1-pill', 'L1 Phonological Transfer Note: ' + g.l1Notes[0] + ' (try 3-min contrastive listening first)'));
          }
          var row = el('div', 'dc-actions');
          var diA = el('a', 'dc-btn dc-btn-primary', g.diStudioLabel || 'Launch 5-min Small-Group DI');
          diA.href = g.diStudioHref || (isMathGrp ? 'packets-math-studio.html' : 'packets-chain-teach.html');
          row.appendChild(diA);
          var sbA = el('a', 'dc-btn', 'Print 1-Page Skill Builder');
          sbA.href = g.skillBuilderHref || ((isMathGrp ? 'packets-math-pathway.html#step=' : 'packets-pathway.html#step=') + g.step + '&builder=1');
          row.appendChild(sbA);
          var wpA = el('a', 'dc-btn', 'Send to Weekly Rotation Planner');
          wpA.href = g.weekPlannerHref || 'packets-week-planner.html';
          row.appendChild(wpA);
          var stepManipAct = (function (stNum) {
            var n = Number(stNum) || 1;
            if (n === 2 || n === 4) return 'manip_base_ten';
            if (n === 5 || n === 6 || n === 12) return 'manip_area_model';
            if (n === 7 || n === 8) return 'manip_fraction_bars';
            if (n === 9) return 'manip_clock';
            if (n === 10 || n === 13) return 'manip_balance_scale';
            return 'manip_number_line';
          })(g.step);
          var checkBtnA = el('a', 'dc-btn', isMathGrp ? 'Open Math Manipulatives' : '1-Min Oral Reading Check');
          checkBtnA.href = isMathGrp ? ('packets-manipulatives.html#activity=' + stepManipAct) : (g.oralCheckHref || 'packets-literacy-cbm.html');
          row.appendChild(checkBtnA);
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
      var dMode = state.domainFilter || 'all';
      var filteredStudents = allStudents.filter(function (st) {
        if (dMode !== 'all') {
          var stDom = st.domain || (clsDash.domain || 'reading');
          if (stDom !== 'combined' && stDom !== dMode) return false;
        }
        if (qStr) {
          var hay = (String(st.code || '') + ' ' + String(st.displayAlias || '')).toLowerCase();
          if (hay.indexOf(qStr) < 0) return false;
        }
        if (fMode === 'di') return Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
        if (fMode === 'plateau') return isStudentPlateauing(st);
        if (fMode === 'ontrack') return isStudentOnTrack(st);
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
      if (countEl) {
        countEl.textContent = filteredStudents.length
          ? ('Showing ' + filteredStudents.length + ' of ' + allStudents.length + ' learners')
          : ('Showing 0 of ' + allStudents.length + ' learners (no matches)');
      }
      var clearSearchBtn = $('dc-student-search-clear');
      if (clearSearchBtn) clearSearchBtn.hidden = !qStr;
      state.lastFilteredStudents = filteredStudents;

      filteredStudents.forEach(function (st) {
        var tr = el('tr');
        tr.setAttribute('data-student-row', st.code);
        var stDom = st.domain || clsDash.domain || 'reading';
        var codeTd = el('td');
        codeTd.appendChild(document.createTextNode(st.displayAlias || st.code));
        if (clsDash.domain === 'combined' || stDom === 'math' || stDom === 'combined') {
          codeTd.appendChild(document.createTextNode(' '));
          var domLbl = stDom === 'combined' ? 'Reading + Math' : (stDom === 'math' ? 'Math' : 'Reading');
          var domPill = el('span', 'dc-badge ' + (stDom === 'reading' ? 'dc-badge-met' : 'dc-badge-track'), domLbl);
          domPill.setAttribute('data-row-domain', stDom);
          codeTd.appendChild(domPill);
        }
        tr.appendChild(codeTd);
        var stepText = (stDom === 'combined' && st.readingStep != null && st.mathStep != null)
          ? ('R Step ' + st.readingStep + ' · M Step ' + st.mathStep)
          : ('Step ' + st.currentStep + (st.secondaryTrack ? (' (' + st.secondaryTrack + ')') : ''));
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
        var openA = el('a', 'dc-btn', st.domain === 'math' ? 'Math Pathway' : 'Pathway');
        openA.href = (st.domain === 'math' ? 'packets-math-pathway.html' : 'packets-pathway.html') + '#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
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
      var isMathSch = schBoard.domain === 'math';
      var maxSteps = isMathSch ? 13 : 16;
      renderStepBarChart(chartHost, schBoard.stepDistribution, maxSteps);
      for (var s = 1; s <= maxSteps; s += 1) {
        var cell = el('div', 'dc-step-cell');
        cell.appendChild(el('span', 'hint', s >= 11 ? ('Step ' + s + (isMathSch ? ' Br' : ' PU')) : ('Step ' + s)));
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

    function collectUniqueStudents(ds, domFilter) {
      var seen = Object.create(null);
      var out = [];
      var dMode = domFilter || 'all';
      Object.keys((ds && ds.classDashboards) || {}).forEach(function (cid) {
        var dash = ds.classDashboards[cid];
        ((dash && dash.students) || []).forEach(function (st) {
          var stDom = st.domain || (dash && dash.domain) || 'reading';
          if (dMode !== 'all' && stDom !== 'combined' && stDom !== dMode) return;
          var key = String(st.code || '') + ':' + stDom;
          if (seen[key]) return;
          seen[key] = true;
          out.push(st);
        });
      });
      return out;
    }

    function renderGrowthPanel(ds) {
      var host = $('dc-growth-summary');
      if (!host || !ds) return;
      clear(host);
      var allStudents = collectUniqueStudents(ds, state.domainFilter || 'all');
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
      var isMathPulse = clsDash.domain === 'math' || (state.domainFilter === 'math') || (students.length > 0 && students.every(function (s) { return s.domain === 'math'; }));
      var activeNow = livePulse ? livePulse.activeNowCount : students.filter(function (s) { return s.usageStatus !== 'needs_minutes'; }).length;
      var certsReady = livePulse ? livePulse.certificatesReadyCount : students.filter(function (s) { return Number(s.stepsGained || 0) > 0; }).length;
      var oralDone = livePulse ? livePulse.oralChecksCount : students.filter(function (s) { return s.latestWcpm != null; }).length;
      var firstTryVals = students.map(function (s) { return s.firstTryPct; }).filter(function (v) { return v != null && Number.isFinite(Number(v)); });
      var avgCra = firstTryVals.length ? Math.round(firstTryVals.reduce(function (a, b) { return a + Number(b); }, 0) / firstTryVals.length) : null;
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
      bar.appendChild(el('span', 'dc-pulse-chip', isMathPulse ? ('Avg First-Try CRA: ' + (avgCra != null ? (avgCra + '%') : '—')) : ('Oral WCPM Logged: ' + oralDone)));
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

    function extractLiteTurnInToken(raw) {
      var s = String(raw || '').trim();
      if (!s) return '';
      var m = /(?:^|[#&])lite-turnin=([A-Za-z0-9_-]{20,2048})/i.exec(s);
      if (m) return m[1];
      if (/^[A-Za-z0-9_-]{40,2048}$/.test(s)) return s;
      return '';
    }

    function buildStudentLaunchUrl(st, syncInfo, liteToken, preferMath) {
      var useMath = (st && st.domain === 'math') || (st && st.domain === 'combined' && preferMath);
      var page = useMath ? 'packets-math-pathway.html' : 'packets-pathway.html';
      var chosenStep = useMath ? (st.mathStep || st.currentStep || 1) : (st.readingStep || st.currentStep || 1);
      var rel = page + '#step=' + Number(chosenStep) + '&student=' + encodeURIComponent(st.code);
      if (syncInfo && syncInfo.hub && syncInfo.token) {
        rel += '&hub=' + encodeURIComponent(syncInfo.hub) + '&syncToken=' + encodeURIComponent(syncInfo.token);
        if (syncInfo.mode === 'apps_script' && !/^https:\/\/script\.google(?:usercontent)?\.com\//i.test(syncInfo.hub)) {
          rel += '&hubMode=apps_script';
        }
      }
      if (liteToken) {
        rel += '&lite-turnin=' + encodeURIComponent(liteToken);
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
      var studentsList = (state.domainFilter && state.domainFilter !== 'all' && Array.isArray(state.lastFilteredStudents) && state.lastFilteredStudents.length)
        ? state.lastFilteredStudents
        : (activeCls.students || []);
      var isMathClass = state.domainFilter === 'math' || activeCls.domain === 'math' || (studentsList.length > 0 && studentsList.every(function (st) { return st.domain === 'math'; }));
      var isCombinedQr = studentsList.some(function (st) { return st.domain === 'math'; }) && studentsList.some(function (st) { return st.domain !== 'math'; });
      host.appendChild(el('h2', '', 'Printable QR Student Launch Cards — ' + (activeCls.classInfo ? activeCls.classInfo.name : 'Class')));
      var includeSync = Boolean($('dc-qr-include-sync') && $('dc-qr-include-sync').checked && state.liveMode && syncClient && syncClient.isConfigured());
      var liteToken = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
      var cfg = includeSync ? syncClient.getConfig() : null;
      var pathwayName = isCombinedQr ? 'Guided Reading & Math Pathway' : (isMathClass ? 'Guided Math Pathway' : 'Guided Reading Pathway');
      host.appendChild(el('p', 'hint', includeSync
        ? ('Cut out cards so learners scan their QR badge to open their ' + pathwayName + ' step with a 7-day student Hub sync token (scoped to this learner, revocable in Learner Deep-Dive).')
        : (liteToken
          ? ('Cut out cards so learners scan their QR badge on any Chromebook or tablet to open their exact ' + pathwayName + ' step with zero-server encrypted Google Mailbox Lite turn-in pre-connected.')
          : ('Cut out cards so learners scan their QR badge on any Chromebook or tablet to open their exact ' + pathwayName + ' step without passwords.'))));
      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      var grid = el('div', 'dc-badges-grid');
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
        var useMathCard = (st && st.domain === 'math') || (st && st.domain === 'combined' && isMathClass);
        var cardStep = useMathCard ? (st.mathStep || st.currentStep || 1) : (st.readingStep || st.currentStep || 1);
        var launchUrl = buildStudentLaunchUrl(st, syncInfo, liteToken, isMathClass);
        card.setAttribute('data-qr-launch-url', launchUrl);
        var qrSvg = buildQrSvg(launchUrl);
        if (qrSvg) card.appendChild(qrSvg);
        card.appendChild(el('p', '', 'Code: ' + st.code));
        var stBridge = cardStep >= 11 ? (useMathCard ? ' (Bridge)' : ' (PowerUp)') : '';
        var domLbl = (isCombinedQr || st.domain === 'combined') ? (useMathCard ? ' · Math' : ' · Reading') : '';
        card.appendChild(el('p', 'hint', 'Start: Step ' + cardStep + stBridge + domLbl + (syncInfo ? ' · Hub sync' : '') + (liteToken ? ' · Mailbox Lite' : '')));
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
      var list = (state.domainFilter && state.domainFilter !== 'all' && Array.isArray(state.lastFilteredStudents) && state.lastFilteredStudents.length)
        ? state.lastFilteredStudents
        : activeCls.students;
      var isMathClass = state.domainFilter === 'math' || activeCls.domain === 'math' || list.every(function (st) { return st.domain === 'math'; });
      var rosterParam = list.map(function (st) {
        var chosenStep = isMathClass ? (st.mathStep || st.currentStep || 1) : (st.readingStep || st.currentStep || 1);
        return encodeURIComponent(st.code) + ':' + Number(chosenStep);
      }).join(',');
      var liteToken = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
      var url = (isMathClass ? 'packets-math-pathway.html#zen=1&kiosk=' : 'packets-pathway.html#zen=1&roster=') + rosterParam + (liteToken ? ('&lite-turnin=' + encodeURIComponent(liteToken)) : '');
      window.open(url, '_blank', 'noopener');
    }

    function exportConsolidatedCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var header = ['learner_code', 'domain', 'class_id', 'current_step', 'secondary_track', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'needs_teacher_count'];
      var lines = [header.join(',')];
      (activeCls.students || []).forEach(function (st) {
        var dom = st.domain || activeCls.domain || 'reading';
        lines.push([st.code, dom, st.classId, st.currentStep, st.secondaryTrack || '', st.weeklyMinutes, st.weeklyGoalMin, st.usageStatus, st.firstTryPct == null ? '' : st.firstTryPct, (st.needsTeacherAlerts || []).length].map(csvCell).join(','));
      });
      downloadBlob('district-console-' + (state.activeClassId || 'class') + '.csv', lines.join('\n') + '\n', 'text/csv;charset=utf-8');
    }

    function exportFilteredCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : (activeCls.students || []);
      var head = ['learner_code', 'domain', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di'];
      var lines = [head.join(',')];
      rowsList.forEach(function (st) {
        var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
        var codeVal = st.code || '';
        var dom = st.domain || activeCls.domain || 'reading';
        lines.push([
          codeVal,
          dom,
          st.currentStep,
          st.weeklyMinutes,
          st.weeklyGoalMin,
          st.usageStatus,
          st.firstTryPct != null ? st.firstTryPct : '',
          st.latestWcpm != null ? st.latestWcpm : '',
          alertsStr,
        ].map(csvCell).join(','));
      });
      var suffix = String(state.rosterFilter || 'all') + (String(state.rosterQuery || '').trim() ? '-search' : '');
      downloadBlob('filtered-roster-' + suffix.replace(/[^a-z0-9_-]/gi, '-') + '.csv', lines.join('\n') + '\n', 'text/csv;charset=utf-8');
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

    var mailboxPage = null;
    var mailboxGeneration = 0;
    function clearMailboxPage() {
      mailboxGeneration++;
      mailboxPage = null;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = true;
    }
    async function pullClassMailbox(rawUrl, rawToken, append) {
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
      var previous = append && mailboxPage;
      if (append && (!previous || previous.url !== urlCheck.url || previous.dataset !== state.loadedSessions)) {
        clearMailboxPage();
        if (status) status.textContent = 'The data source changed. Pull the mailbox again to start a fresh check.';
        return;
      }
      if (!append) clearMailboxPage();
      var generation = mailboxGeneration, dataset = state.loadedSessions;
      if ($('dc-connect-btn')) $('dc-connect-btn').disabled = true;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = true;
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
        if (!(Number(hello.v) >= 29)) {
          throw new Error('Your Full Class Mailbox is v' + hello.v + '. Redeploy v29 or newer to pull Drive submissions.');
        }

        if (status) status.textContent = 'Listing Google Drive submissions from Full Class Mailbox...';
        if (generation !== mailboxGeneration) return;
        var request = { a: 'listsubmissions', admin: token, all: true };
        if (previous) request.before = previous.next;
        var listResp = await postMailboxJson(urlCheck.url, request);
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
        if (!Array.isArray(listResp.items) && !Array.isArray(listResp.submissions)) throw new Error('Invalid Drive submission list.');
        var incomplete = listResp.complete === false || !!(previous && previous.incomplete);
        var more = Math.max(0, Number(listResp.more) || 0) + Math.max(0, items.length - 300);
        if (!items.length) {
          if (status) status.textContent = incomplete || more ? 'The Drive list is incomplete. Check again before reporting results.'
            : 'Connected to Full Class Mailbox — 0 Drive submissions found yet (admin token not saved).';
          return;
        }

        var sessions = previous ? previous.sessions.slice() : [];
        var pulledFiles = previous ? previous.pulled : 0;
        var skipped = previous ? previous.skipped : 0;
        var maxItems = Math.min(items.length, 300);
        for (var i = 0; i < maxItems; i += 1) {
          if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
          if (status) status.textContent = 'Reading Drive submission ' + (i + 1) + ' of ' + maxItems + '…';
          var item = items[i];
          if (!item || typeof item !== 'object') { skipped++; continue; }
          var subName = typeof item.n === 'string' && item.n ? item.n : '';
          var subId = typeof item.id === 'string' && item.id ? item.id : '';
          var fileKey = subName || subId;
          if (!fileKey) { skipped++; continue; }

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
            var parts = subResp.of == null ? 1 : Number(subResp.of);
            if (!Number.isInteger(parts) || parts < 1 || parts > 60 || (part > 1 && totalParts !== parts)
                || (subResp.part != null && subResp.part !== part) || (subResp.n && subResp.n !== fileKey)
                || (part === parts && subResp.chars != null && subResp.chars !== assembled.length)) {
              fetchedOk = false;
              break;
            }
            totalParts = parts;
            fetchedOk = true;
          }
          if (!fetchedOk || !assembled) { skipped++; continue; }
          var parsedList = await extractSessionsFromText(assembled, fileKey, reader, item);
          if (parsedList.length) { sessions = sessions.concat(parsedList); pulledFiles++; }
          else skipped++;
        }

        if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
        var canPage = more > 0 && hello.submissionPages === 1 && typeof listResp.next === 'string'
          && /^submission-[A-Za-z0-9_-]{1,120}\.json$/.test(listResp.next) && listResp.next !== request.before;
        // Re-read the teacher credential from the input on each click.
        mailboxPage = canPage ? { url: urlCheck.url, next: listResp.next, sessions: sessions,
          dataset: dataset, pulled: pulledFiles, skipped: skipped, incomplete: incomplete } : null;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = !canPage;
        var notice = (more ? ' ' + more + ' older submission(s) remain. ' + (canPage ? 'Choose Load older mailbox submissions.' : 'Update the mailbox script for paging.') : '')
          + (incomplete ? ' The mailbox index is incomplete. Check Drive for other work.' : '')
          + (skipped ? ' ' + skipped + ' file(s) could not be read as Packets results.' : '');
        if (!sessions.length) {
          if (status) status.textContent = 'No readable Packets reading results on these pages.' + notice;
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
        if (mailboxPage) mailboxPage.dataset = sessions;
        state.activeClassId = board.classes && board.classes[0] ? board.classes[0].id : 'class_mailbox';
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset(board);
        if ($('dc-source-fold')) $('dc-source-fold').open = !!notice;
        var stCount = board.schoolBoard ? board.schoolBoard.studentCount : 0;
        var clsCount = board.classes ? board.classes.length : 1;
        var subWord = pulledFiles === 1 ? '1 Drive submission' : (pulledFiles + ' Drive submissions');
        var stWord = stCount === 1 ? '1 student' : (stCount + ' students');
        var clsWord = clsCount === 1 ? '1 class' : (clsCount + ' classes');
        if ($('dc-source-summary')) {
          $('dc-source-summary').textContent = (notice ? 'Partial results · ' : '') + 'Full Class Mailbox loaded (' + subWord + ', ' + stWord + ' across ' + clsWord + ') — click to change or save snapshot';
        }
        if (status) {
          status.textContent = 'Pulled ' + subWord + ' from Full Class Mailbox (' + stWord + ' across ' + clsWord + '). The token stays in this tab.' + (notice || ' Click Save Local Snapshot (.json) to keep an offline copy.');
        }
      } catch (err) {
        if (status) status.textContent = 'Could not pull Class Mailbox submissions: ' + ((err && err.message) || 'check /exec URL and admin token.');
      } finally {
        if ($('dc-connect-btn')) $('dc-connect-btn').disabled = false;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = false;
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
        var snapDs = parseOfflineSnapshot(txt);
        if (snapDs) {
          state.liveMode = false;
          state.sourceKind = 'local';
          state.loadedSessions = [];
          syncQrOptionAvailability();
          syncSnapshotButton();
          state.activeClassId = (snapDs.classes[0] && snapDs.classes[0].id) || 'local_drop';
          renderDataset(snapDs);
          if (status) status.textContent = 'Restored offline class snapshot (' + snapDs.classes.length + ' class(es)) from ' + f.name + '.';
          return;
        }
        var direct = parsePathwayDroppedFile(txt, f.name);
        if (direct) {
          if (Array.isArray(direct)) sessions = sessions.concat(direct);
          else sessions.push(direct);
          continue;
        }
        var extracted = await extractSessionsFromText(txt, f.name, reader, null);
        if (extracted.length) sessions = sessions.concat(extracted);
      }
      if (!sessions.length) {
        if (status) status.textContent = 'No valid Packets CSV, JSON, or Pathway Backpack sessions found in those files.';
        return;
      }
      state.liveMode = false;
      state.sourceKind = 'local';
      state.loadedSessions = sessions;
      syncQrOptionAvailability();
      syncSnapshotButton();
      state.activeClassId = 'local_drop';
      renderDataset(buildLocalBoardFromSessions(sessions));
      if (status) status.textContent = 'Loaded ' + sessions.length + ' local student session(s) completely offline.';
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
      $('dc-hub-mode').addEventListener('change', clearMailboxPage);
      syncModeUi();
    }
    if ($('dc-hub-url')) $('dc-hub-url').addEventListener('input', clearMailboxPage);
    if ($('dc-mailbox-more')) $('dc-mailbox-more').addEventListener('click', function () {
      pullClassMailbox($('dc-hub-url').value, $('dc-hub-token').value, true);
    });
    if ($('dc-connect-btn')) $('dc-connect-btn').addEventListener('click', connectLiveHub);
    if ($('dc-save-snapshot-btn')) $('dc-save-snapshot-btn').addEventListener('click', saveLocalSnapshot);
    if ($('dc-disconnect-btn')) {
      $('dc-disconnect-btn').addEventListener('click', function () {
        clearMailboxPage();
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
        setDomainFilter('all');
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
      var activeDom = state.domainFilter && state.domainFilter !== 'all' ? state.domainFilter : (state.dataset.domain || 'reading');
      var allSt = collectUniqueStudents(state.dataset, state.domainFilter || 'all');
      var pkt = null;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var schId = state.dataset.schoolBoard && state.dataset.schoolBoard.school ? state.dataset.schoolBoard.school.id : '';
          var resp = await syncClient.getMtssPacket(schId);
          if (resp && resp.packet) pkt = resp.packet;
        } catch (_) {}
      }
      if (!pkt) {
        var sc = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
        allSt.forEach(function (s) {
          var alN = (s.needsTeacherAlerts || []).length;
          var g = s.supportGroup || (alN >= 2 ? 'specialist_checkin' : (alN === 1 ? 'targeted_5min_di' : (s.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
          sc[g] = (sc[g] || 0) + 1;
        });
        var oralLogged = allSt.filter(function (s) { return s.latestWcpm != null; });
        var avgWcpm = oralLogged.length ? Math.round(oralLogged.reduce(function (a, b) { return a + Number(b.latestWcpm || 0); }, 0) / oralLogged.length) : null;
        var crossGroups = (state.dataset.schoolBoard && Array.isArray(state.dataset.schoolBoard.topSkillGroups) && state.dataset.schoolBoard.topSkillGroups.length)
          ? state.dataset.schoolBoard.topSkillGroups
          : (function () {
              var gMap = Object.create(null);
              Object.keys(state.dataset.classDashboards || {}).forEach(function (cid) {
                var dash = state.dataset.classDashboards[cid];
                ((dash && dash.skillGroups) || []).forEach(function (g) {
                  var key = g.id || ('step' + g.step + ':' + (g.skillCode || g.skillName || 'skill'));
                  if (!gMap[key]) {
                    gMap[key] = { id: key, step: g.step, skillName: g.skillName || g.skillCode || 'Skill', students: [] };
                  }
                  (g.students || []).forEach(function (stObj) {
                    var c = String((stObj && stObj.code) || '').trim();
                    if (c && !gMap[key].students.some(function (x) { return x.code === c; })) {
                      gMap[key].students.push({ code: c, displayAlias: c });
                    }
                  });
                });
              });
              return Object.keys(gMap).map(function (k) {
                gMap[k].studentCount = gMap[k].students.length;
                return gMap[k];
              }).sort(function (a, b) { return b.studentCount - a.studentCount || a.step - b.step; });
            })();
        pkt = {
          domain: activeDom,
          schoolName: (state.dataset.schoolBoard && state.dataset.schoolBoard.school && state.dataset.schoolBoard.school.name) || 'Building Summary',
          studentCount: allSt.length,
          coreCount: allSt.filter(function (s) { return Number(s.currentStep || 1) <= 10; }).length,
          powerUpCount: allSt.filter(function (s) { return Number(s.currentStep || 1) >= 11; }).length,
          usageMetPct: (state.dataset.schoolBoard && state.dataset.schoolBoard.usageMetPct) || 0,
          supportCounts: sc,
          crossClassDiGroups: crossGroups,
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
          ul.appendChild(el('li', '', 'Step ' + g.step + ' (' + g.skillName + ') — ' + g.studentCount + ' learners: ' + (g.students || []).map(function (x) { return x.code || ''; }).filter(Boolean).join(', ')));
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
      var copyBriefBtn = el('button', 'dc-btn', 'Copy MTSS Data-Team Brief');
      copyBriefBtn.type = 'button';
      copyBriefBtn.id = 'dc-copy-mtss-brief';
      copyBriefBtn.setAttribute('data-dc-copy-brief', 'true');
      var copyBriefStatus = el('span', 'hint', '');
      copyBriefStatus.id = 'dc-copy-mtss-status';
      copyBriefStatus.setAttribute('role', 'status');
      copyBriefStatus.setAttribute('aria-live', 'polite');
      var copyResetTimer = 0;
      copyBriefBtn.addEventListener('click', function () {
        var curPaceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : paceW;
        var briefText = buildMtssBriefText(pkt, curPaceW, genDate, allSt);
        copyBriefBtn.setAttribute('data-copied-summary', briefText);
        copyTextWithFallback(briefText, function () {
          copyBriefBtn.textContent = 'Copied MTSS Brief';
          copyBriefStatus.textContent = 'Copied MTSS Data-Team Brief to clipboard (pseudonymous codes only).';
          if (copyResetTimer) clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(function () { copyBriefBtn.textContent = 'Copy MTSS Data-Team Brief'; }, 2200);
        }, function () {
          copyBriefStatus.textContent = 'Clipboard unavailable on this browser. Use Print MTSS Data-Team Packet instead.';
        });
      });
      var hd = el('button', 'dc-btn', 'Hide Packet');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(dlBriefBtn);
      row.appendChild(copyBriefBtn);
      row.appendChild(hd);
      row.appendChild(copyBriefStatus);
      host.appendChild(row);
      if (typeof host.scrollIntoView === 'function') {
        try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      }
    }

    function setRosterFilter(mode) {
      var nextMode = String(mode || 'all');
      state.rosterFilter = nextMode;
      if ($('dc-roster-filter') && $('dc-roster-filter').value !== nextMode) {
        $('dc-roster-filter').value = nextMode;
      }
      document.querySelectorAll('[data-dc-status-pill]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-status-pill') === nextMode ? 'true' : 'false');
      });
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        var activeClsNow = state.dataset.classDashboards[state.activeClassId];
        renderKpis(activeClsNow, state.dataset.schoolBoard, state.dataset.districtBoard);
        renderClassPanel(activeClsNow);
        renderPulseBar(activeClsNow, state.livePulse || null);
        renderGrowthPanel(state.dataset);
      }
    }

    function setRosterQuery(val) {
      state.rosterQuery = String(val || '');
      var inp = $('dc-student-search');
      if (inp && inp.value !== state.rosterQuery) inp.value = state.rosterQuery;
      var clr = $('dc-student-search-clear');
      if (clr) clr.hidden = !state.rosterQuery.trim();
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        var activeClsNow = state.dataset.classDashboards[state.activeClassId];
        renderKpis(activeClsNow, state.dataset.schoolBoard, state.dataset.districtBoard);
        renderClassPanel(activeClsNow);
        renderPulseBar(activeClsNow, state.livePulse || null);
        renderGrowthPanel(state.dataset);
      }
    }

    if ($('dc-export-csv')) $('dc-export-csv').addEventListener('click', exportFilteredCsv);
    if ($('dc-save-snapshot')) {
      $('dc-save-snapshot').addEventListener('click', function () {
        if (!state.dataset) return;
        var snapObj = buildOfflineSnapshot(state.dataset);
        if (!snapObj) return;
        var fname = 'alloflow-class-snapshot-' + new Date().toISOString().slice(0, 10) + '.json';
        downloadBlob(fname, JSON.stringify(snapObj, null, 2), 'application/json;charset=utf-8');
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Saved portable offline snapshot (' + fname + ', code names only). Drop it back here anytime to resume.';
      });
    }
    if ($('dc-note-lang') && typeof window !== 'undefined' && window.AlloPacketStationBilingual && Array.isArray(window.AlloPacketStationBilingual.LANGUAGES)) {
      var nlSel = $('dc-note-lang');
      var existingLangs = Object.create(null);
      Array.prototype.slice.call(nlSel.options || []).forEach(function (o) { existingLangs[String(o.value || '').toLowerCase()] = true; });
      window.AlloPacketStationBilingual.LANGUAGES.forEach(function (langMeta) {
        var c = langMeta && langMeta.code ? String(langMeta.code).toLowerCase() : '';
        if (!c || existingLangs[c]) return;
        existingLangs[c] = true;
        var opt = el('option', '', 'Notes: ' + (langMeta.nativeName || langMeta.name || c) + (langMeta.name && langMeta.nativeName && langMeta.name !== langMeta.nativeName ? (' (' + langMeta.name + ')') : ''));
        opt.value = c;
        nlSel.appendChild(opt);
      });
    }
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
    if ($('dc-student-search')) {
      $('dc-student-search').addEventListener('input', function (e) {
        setRosterQuery(e.target.value);
      });
      $('dc-student-search').addEventListener('keydown', function (e) {
        if (!e || e.key !== 'Escape') return;
        if (state.rosterQuery) {
          e.preventDefault();
          e.stopPropagation();
          setRosterQuery('');
        }
      });
    }
    if ($('dc-student-search-clear')) {
      $('dc-student-search-clear').addEventListener('click', function () {
        setRosterQuery('');
        if ($('dc-student-search') && typeof $('dc-student-search').focus === 'function') {
          try { $('dc-student-search').focus(); } catch (_) {}
        }
      });
    }
    function setDomainFilter(dom) {
      var nextDom = (dom === 'reading' || dom === 'math') ? dom : 'all';
      state.domainFilter = nextDom;
      document.querySelectorAll('[data-dc-domain-pill]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-domain-pill') === nextDom ? 'true' : 'false');
      });
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        var activeClsNow = state.dataset.classDashboards[state.activeClassId];
        renderKpis(activeClsNow, state.dataset.schoolBoard, state.dataset.districtBoard);
        renderClassPanel(activeClsNow);
        renderPulseBar(activeClsNow, state.livePulse || null);
        renderGrowthPanel(state.dataset);
      }
    }

    document.querySelectorAll('[data-dc-domain-pill]').forEach(function (domBtn) {
      domBtn.addEventListener('click', function () {
        setDomainFilter(domBtn.getAttribute('data-dc-domain-pill') || 'all');
      });
    });

    if ($('dc-load-math-demo')) {
      $('dc-load-math-demo').addEventListener('click', function () {
        state.liveMode = false;
        state.activeClassId = '';
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Loaded Sample Math CRA School Demo (6 learners, 100% local, zero network).';
        setDomainFilter('all');
        renderDataset(buildSampleMathSchoolDataset());
      });
    }
    if ($('dc-load-combined-demo')) {
      $('dc-load-combined-demo').addEventListener('click', function () {
        state.liveMode = false;
        state.activeClassId = 'cls_combined_east';
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Loaded Combined Reading + Math School Demo (100% local, zero network).';
        setDomainFilter('all');
        renderDataset(buildSampleCombinedSchoolDataset());
      });
    }

    document.querySelectorAll('[data-dc-status-pill]').forEach(function (pillBtn) {
      pillBtn.addEventListener('click', function () {
        setRosterFilter(pillBtn.getAttribute('data-dc-status-pill') || 'all');
      });
    });
    if ($('dc-roster-filter')) {
      $('dc-roster-filter').addEventListener('change', function (e) {
        setRosterFilter(e.target.value);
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
      $('dc-export-filtered-csv').addEventListener('click', exportFilteredCsv);
    }

    if ($('dc-export-class-notes')) {
      $('dc-export-class-notes').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length) return;
        var lang = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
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
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', function () {
        if (state.pulseTimer) {
          clearInterval(state.pulseTimer);
          state.pulseTimer = null;
        }
      });
    }
    syncQrOptionAvailability();
  }

  var api = {
    buildSampleSchoolDataset: buildSampleSchoolDataset,
    buildSampleMathSchoolDataset: buildSampleMathSchoolDataset,
    buildSampleCombinedSchoolDataset: buildSampleCombinedSchoolDataset,
    buildLocalBoardFromSessions: buildLocalBoardFromSessions,
    parsePathwayDroppedFile: parsePathwayDroppedFile,
    csvCell: csvCell,
    buildMtssBriefText: buildMtssBriefText,
    buildLearnerMtssBriefHtml: buildLearnerMtssBriefHtml,
    buildOfflineSnapshot: buildOfflineSnapshot,
    parseOfflineSnapshot: parseOfflineSnapshot,
    buildCaregiverNotesDocument: buildCaregiverNotesDocument,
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
