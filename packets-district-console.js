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
    var lines = [
      'MTSS Literacy Data-Team Brief — ' + schoolName,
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
            weekPlannerHref: 'packets-week-planner.html#learners=RiverFox4%2CCedarOwl2',
          },
        ],
        students: [
          { code: 'RiverFox4', displayAlias: 'RiverFox4', classId: 'cls_rm104', currentStep: 4, weeklyMinutes: 48, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 74, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'CedarOwl2', displayAlias: 'CedarOwl2', classId: 'cls_rm104', currentStep: 4, weeklyMinutes: 31, weeklyGoalMin: 45, usagePct: 69, usageStatus: 'on_track', firstTryPct: 68, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'MapleFinch3', displayAlias: 'MapleFinch3', classId: 'cls_rm104', currentStep: 5, weeklyMinutes: 52, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 88, needsTeacherAlerts: [] },
          { code: 'BirchJay7', displayAlias: 'BirchJay7', classId: 'cls_rm104', currentStep: 3, weeklyMinutes: 14, weeklyGoalMin: 45, usagePct: 31, usageStatus: 'needs_minutes', firstTryPct: 81, needsTeacherAlerts: [] },
          { code: 'LoonSong2', displayAlias: 'LoonSong2', classId: 'cls_rm104', currentStep: 6, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 92, needsTeacherAlerts: [] },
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

  function buildLocalBoardFromSessions(sessions) {
    var byStudent = Object.create(null);
    var skillMap = Object.create(null);
    var stepDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 };

    (sessions || []).forEach(function (s) {
      var code = String(s.learner || 'Reader').trim() || 'Reader';
      if (!byStudent[code]) {
        byStudent[code] = { code: code, displayAlias: code, classId: 'local_drop', currentStep: 1, weeklyMs: 0, itemsTotal: 0, itemsFirstTry: 0, alertMap: Object.create(null) };
      }
      var st = byStudent[code];
      st.weeklyMs += Math.max(60000, Number(s.activeMs || s.durationMs || 0));
      var titleM = /step\s+(\d+)/i.exec(String(s.title || s.lessonTitle || ''));
      if (titleM) st.currentStep = Math.max(st.currentStep, Math.min(10, Number(titleM[1]) || 1));

      (s.items || []).forEach(function (it) {
        st.itemsTotal += 1;
        if (it.correct && (it.firstTry || Number(it.tries || it.attempts || 1) <= 1)) st.itemsFirstTry += 1;
        var rawTag = String(it.target || it.itemId || it.missedSound || it.missed_sound || it.sound || '');
        var sm = /step[_\s-]?(\d+)/i.exec(rawTag);
        if (sm) st.currentStep = Math.max(st.currentStep, Math.min(10, Number(sm[1]) || 1));
        var act = String(it.activity || '').toLowerCase();
        var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
        if (act === 'pathway_needs_teacher' || tk === 'needs_teacher') {
          var stepN = sm ? Math.max(1, Math.min(10, Number(sm[1]) || 1)) : st.currentStep;
          var skillCode = rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '') || 'pattern';
          var key = 'step' + stepN + ':' + skillCode;
          var al = { id: key, step: stepN, skillCode: skillCode, skillName: skillCode.replace(/_/g, ' '), word: String(it.word || '') };
          st.alertMap[key] = al;
          if (!skillMap[key]) {
            skillMap[key] = { id: key, step: stepN, skillCode: skillCode, skillName: al.skillName, students: [], words: [] };
          }
          if (!skillMap[key].students.some(function (x) { return x.code === code; })) {
            skillMap[key].students.push({ code: code, displayAlias: code });
          }
          if (al.word && skillMap[key].words.indexOf(al.word) < 0) skillMap[key].words.push(al.word);
        }
      });
    });

    var students = Object.keys(byStudent).sort().map(function (k) {
      var r = byStudent[k];
      var mins = Math.round(r.weeklyMs / 60000);
      var pct = Math.min(100, Math.round((mins / 45) * 100));
      stepDist[r.currentStep] = (stepDist[r.currentStep] || 0) + 1;
      return {
        code: r.code, displayAlias: r.displayAlias, classId: 'local_drop',
        currentStep: r.currentStep, weeklyMinutes: mins, weeklyGoalMin: 45,
        usagePct: pct, usageStatus: pct >= 100 ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes'),
        firstTryPct: r.itemsTotal ? Math.round((r.itemsFirstTry / r.itemsTotal) * 100) : null,
        needsTeacherAlerts: Object.keys(r.alertMap).map(function (ak) { return r.alertMap[ak]; }),
      };
    });

    var skillGroups = Object.keys(skillMap).map(function (k) {
      var g = skillMap[k];
      var studio = g.step <= 2 ? 'packets-make.html#teach=1'
        : (g.step <= 6 ? 'packets-chain-teach.html'
          : (g.step <= 8 ? 'packets-spelling-teach.html' : 'packets-morphology-teach.html'));
      var diHref = studio + (g.step > 2 && g.words.length ? ('#words=' + encodeURIComponent(g.words.join(','))) : '');
      var codes = g.students.map(function (x) { return x.code; }).join(',');
      return {
        id: g.id, step: g.step, skillCode: g.skillCode, skillName: g.skillName,
        students: g.students, words: g.words,
        diStudioHref: diHref, diStudioLabel: 'Launch 5-min Live DI Script (Step ' + g.step + ')',
        skillBuilderHref: 'packets-pathway.html#step=' + g.step + '&builder=1',
        weekPlannerHref: 'packets-week-planner.html#learners=' + encodeURIComponent(codes),
      };
    }).sort(function (a, b) { return b.students.length - a.students.length || a.step - b.step; });

    var met = students.filter(function (s) { return s.usageStatus === 'met'; }).length;
    var onTrack = students.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
    var needMin = students.filter(function (s) { return s.usageStatus === 'needs_minutes'; }).length;
    var alerts = students.reduce(function (acc, s) { return acc + s.needsTeacherAlerts.length; }, 0);
    var cls = { id: 'local_drop', school_id: 'local_school', name: 'Dropped Local Files', grade_band: 'Local' };

    return {
      source: 'local',
      classes: [cls],
      classDashboards: {
        local_drop: {
          scope: 'class', classInfo: cls, studentCount: students.length,
          usageSummary: { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: students.length ? Math.round((met / students.length) * 100) : 0 },
          skillGroups: skillGroups, students: students,
        },
      },
      schoolBoard: {
        scope: 'school', school: { id: 'local_school', name: 'Local Dropped Files' },
        classCount: 1, studentCount: students.length,
        usageMetPct: students.length ? Math.round((met / students.length) * 100) : 0,
        activeAlerts: alerts, stepDistribution: stepDist,
        classes: [{ id: 'local_drop', name: cls.name, gradeBand: 'Local', studentCount: students.length, usageMetPct: students.length ? Math.round((met / students.length) * 100) : 0, activeAlerts: alerts }],
      },
      districtBoard: {
        scope: 'district', schoolCount: 1, studentCount: students.length,
        usageMetPct: students.length ? Math.round((met / students.length) * 100) : 0,
        activeAlerts: alerts,
        schools: [{ id: 'local_school', name: 'Local Dropped Files', classCount: 1, studentCount: students.length, usageMetPct: students.length ? Math.round((met / students.length) * 100) : 0, activeAlerts: alerts }],
      },
    };
  }

  function init() {
    var syncMod = root.AlloDistrictSync;
    var syncClient = syncMod ? syncMod.createSyncClient() : null;
    var reader = root.AlloPacketResults || root.AlloPacketResultsReader;

    var state = {
      dataset: null,
      activeTab: 'class',
      activeClassId: '',
      liveMode: false,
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

    async function applyTeacherOverrideAction(studentCode, overrideObj) {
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
        host.hidden = true;
      });
      stepRow.appendChild(stepSel);
      stepRow.appendChild(stepBtn);
      ovBox.appendChild(stepRow);

      var goalRow = el('div', 'dc-actions');
      var goalSel = el('select');
      goalSel.setAttribute('aria-label', 'Set weekly minutes goal');
      [20, 30, 45, 60].forEach(function (g) {
        var go = el('option', '', g + ' min/week');
        go.value = String(g);
        if (g === Number(st.weeklyGoalMin)) go.selected = true;
        goalSel.appendChild(go);
      });
      var goalBtn = el('button', 'dc-btn', 'Update Goal');
      goalBtn.type = 'button';
      goalBtn.addEventListener('click', function () {
        applyTeacherOverrideAction(st.code, { action: 'set_weekly_goal', weeklyGoalMin: Number(goalSel.value) });
        host.hidden = true;
      });
      goalRow.appendChild(goalSel);
      goalRow.appendChild(goalBtn);
      ovBox.appendChild(goalRow);

      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        var revRow = el('div', 'dc-actions');
        var revBtn = el('button', 'dc-btn', 'Revoke QR Sync Tokens');
        revBtn.type = 'button';
        revBtn.addEventListener('click', async function () {
          try {
            var cfg = syncClient.getConfig();
            if (cfg && cfg.mode === 'self_hosted' && cfg.endpointUrl) {
              var resp = await fetch(cfg.endpointUrl + '/api/v1/student/' + encodeURIComponent(st.code) + '/sync-token', {
                method: 'DELETE',
                headers: cfg.token ? { Authorization: 'Bearer ' + cfg.token } : {},
              });
              if (resp && resp.ok) setStatus('dc-connect-status', 'Revoked QR sync tokens for ' + st.code + '.');
            }
          } catch (_) {}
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
      var famA = el('a', 'dc-btn', 'Print Bilingual Family Note');
      famA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=family';
      actions.appendChild(famA);
      var careBtn = el('button', 'dc-btn', 'Download 1-Page Caregiver Summary (.html)');
      careBtn.type = 'button';
      careBtn.id = 'dc-detail-family-note';
      careBtn.addEventListener('click', function () {
        var lang = ($('dc-note-lang') && $('dc-note-lang').value === 'es') ? 'es' : 'en';
        var trendLine = stepStats.ready
          ? (lang === 'es'
            ? ('Crecimiento en 6 semanas: ' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' pasos/semana.')
            : ('6-week reading growth: ' + stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/week).'))
          : (lang === 'es'
            ? 'Construyendo tendencia de 6 semanas a medida que se acumulan las sesiones.'
            : 'Building a 6-week trend line as weekly sessions accumulate.');
        var html = buildCaregiverNotesDocument([st], { lang: lang, trendByCode: Object.fromEntries([[st.code, trendLine]]) });
        downloadBlob('caregiver-note-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(careBtn);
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
          function escH(v) {
            return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
          }
          var rowsHtml = groups.map(function (g) {
            var learners = g.students.map(function (x) { return escH(x.displayAlias || x.code); }).join(', ');
            var words = (g.words && g.words.length) ? escH(g.words.join(', ')) : '—';
            var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer: ' + escH(g.l1Notes[0]) + '</small>') : '';
            return '<tr><td>Step ' + escH(g.step) + '</td><td><strong>' + escH(g.skillName) + '</strong>' + l1 + '</td><td>' + learners + '</td><td>' + words + '</td><td>&#9744;</td></tr>';
          }).join('\n');
          var html = [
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
          downloadBlob('small-group-reteach-' + String(clsDash.id || 'class').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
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
        tr.appendChild(el('td', '', st.displayAlias || st.code));
        var stepText = 'Step ' + st.currentStep + (st.secondaryTrack ? (' (' + st.secondaryTrack + ')') : '');
        tr.appendChild(el('td', '', stepText));
        tr.appendChild(el('td', '', st.weeklyMinutes + ' / ' + st.weeklyGoalMin + ' min'));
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
        ? 'Cut out cards so early readers scan their QR badge to open their step with a 7-day ingest-only Hub sync token (write-only, revocable in Learner Deep-Dive).'
        : 'Cut out cards so early readers scan their QR badge on any Chromebook or tablet to open their exact Guided Reading Pathway step without passwords.'));
      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      var grid = el('div', 'dc-badges-grid');
      var studentsList = activeCls.students || [];
      for (var idx = 0; idx < studentsList.length; idx += 1) {
        var st = studentsList[idx];
        var syncInfo = null;
        if (includeSync && cfg && cfg.mode === 'self_hosted' && cfg.endpointUrl) {
          try {
            var tokResp = await fetch(cfg.endpointUrl + '/api/v1/student/' + encodeURIComponent(st.code) + '/sync-token', {
              method: 'POST',
              headers: Object.assign({ 'Content-Type': 'application/json' }, cfg.token ? { Authorization: 'Bearer ' + cfg.token } : {}),
              body: JSON.stringify({ ttlDays: 7 }),
            });
            if (tokResp && tokResp.ok) {
              var tokJson = await tokResp.json();
              if (tokJson && tokJson.token) syncInfo = { hub: cfg.endpointUrl, token: tokJson.token };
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
      var liveReady = Boolean(state.liveMode && syncClient && syncClient.isConfigured());
      cb.disabled = !liveReady;
      if (!liveReady) cb.checked = false;
      cb.title = liveReady
        ? 'Embed a 7-day write-only Hub sync token in each student QR card fragment.'
        : 'Connect to a live self-hosted District Hub to issue ingest-only QR sync tokens.';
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

    function exportFilteredCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : (activeCls.students || []);
      var head = ['learner_code', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di'];
      var lines = [head.join(',')];
      rowsList.forEach(function (st) {
        var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
        var codeVal = st.code || '';
        lines.push([
          codeVal,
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

    async function connectLiveHub() {
      var status = $('dc-connect-status');
      if (!syncClient) return;
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var url = $('dc-hub-url') ? $('dc-hub-url').value.trim() : '';
      var token = $('dc-hub-token') ? $('dc-hub-token').value.trim() : '';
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
        syncQrOptionAvailability();
        renderDataset({ source: 'live', classes: classes, classDashboards: classDashboards, schoolBoard: schBoard, districtBoard: distBoard });
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        var clsWord = classes.length === 1 ? '1 class' : (classes.length + ' classes');
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + ') — click to change connection';
        if (status) status.textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + ' loaded).';
      } catch (err) {
        if (status) status.textContent = 'Could not connect: ' + ((err && err.message) || 'check URL and district token');
      }
    }

    async function handleDroppedFiles(fileList) {
      var status = $('dc-local-status');
      if (!reader || typeof reader.read !== 'function') return;
      var sessions = [];
      for (var i = 0; i < fileList.length; i += 1) {
        var f = fileList[i];
        var txt = await f.text();
        var parsed = await reader.read(txt, { name: f.name });
        if (parsed && parsed.ok && Array.isArray(parsed.sessions)) {
          sessions = sessions.concat(parsed.sessions);
        }
      }
      if (!sessions.length) {
        if (status) status.textContent = 'No valid Packets CSV or JSON result sessions found in those files.';
        return;
      }
      state.liveMode = false;
      syncQrOptionAvailability();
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
    if ($('dc-connect-btn')) $('dc-connect-btn').addEventListener('click', connectLiveHub);
    if ($('dc-disconnect-btn')) {
      $('dc-disconnect-btn').addEventListener('click', function () {
        if (syncClient) syncClient.configure(null);
        state.liveMode = false;
        syncQrOptionAvailability();
        if ($('dc-connect-status')) $('dc-connect-status').textContent = 'Disconnected from hub.';
      });
    }
    if ($('dc-load-demo')) {
      $('dc-load-demo').addEventListener('click', function () {
        state.liveMode = false;
        syncQrOptionAvailability();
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
      var allSt = [];
      Object.keys(state.dataset.classDashboards || {}).forEach(function (cid) {
        ((state.dataset.classDashboards[cid] && state.dataset.classDashboards[cid].students) || []).forEach(function (s) { allSt.push(s); });
      });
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
        renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
      }
    }

    function setRosterQuery(val) {
      state.rosterQuery = String(val || '');
      var inp = $('dc-student-search');
      if (inp && inp.value !== state.rosterQuery) inp.value = state.rosterQuery;
      var clr = $('dc-student-search-clear');
      if (clr) clr.hidden = !state.rosterQuery.trim();
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
      }
    }

    if ($('dc-export-csv')) $('dc-export-csv').addEventListener('click', exportFilteredCsv);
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
    function buildCaregiverNotesDocument(rowsList, opts) {
      var lang = (opts && opts.lang === 'es') ? 'es' : 'en';
      var trendByCode = (opts && opts.trendByCode) || {};
      function escH(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      var dateStr = new Date().toISOString().slice(0, 10);
      var pages = rowsList.map(function (st) {
        var curStep = Number(st.currentStep || 1);
        var tips = lang === 'es'
          ? (curStep <= 4
            ? ['Jueguen 3 minutos a cambiar sonidos ("Di sol — ahora cambia /s/ por /c/").', 'Señale debajo de cada sonido de letra mientras su estudiante une palabras cortas en voz alta.']
            : (curStep <= 10
              ? ['Lean juntos una página corta: usted lee un párrafo con calma y luego su estudiante lo repite.', 'Cuando aparezca una palabra larga, cubran el final y busquen primero la palabra base.']
              : ['Identifiquen prefijos y raíces en palabras cotidianas (re-, des-, -ción, port, struct).', 'Haga una pregunta abierta tras 5 minutos de lectura: "¿Cuál fue la pista o razón más fuerte?"']))
          : (curStep <= 4
            ? ['Play a 3-minute sound swap game ("Say cat — now change /c/ to /m/").', 'Point under each letter sound as your child blends short words aloud.']
            : (curStep <= 10
              ? ['Read a short page together: you read one paragraph smoothly, then they echo it.', 'When a longer word appears, cover the ending and spot the smaller base word first.']
              : ['Spot prefixes and roots in everyday words (re-, un-, -tion, struct, port).', 'Ask one open question after 5 minutes of reading: "What was the strongest clue or reason?"']));
        var heading = lang === 'es' ? 'Nota de Progreso de Lectura — ' : 'Reading Progress Note — ';
        var sub = lang === 'es'
          ? ('Fecha: ' + escH(dateStr) + ' · Actualización informal de lectura en clase (no es una prueba estandarizada).')
          : ('Date: ' + escH(dateStr) + ' · Informal classroom reading update (not a standardized test).');
        var stepLbl = lang === 'es' ? 'Paso Actual de Lectura:' : 'Current Reading Step:';
        var stepWord = lang === 'es' ? 'Paso ' : 'Step ';
        var minLbl = lang === 'es' ? 'Práctica Activa Semanal:' : 'Weekly Active Practice:';
        var minUnit = lang === 'es' ? ' de ' : ' of ';
        var minEnd = lang === 'es' ? ' minutos' : ' minutes';
        var ideasTitle = lang === 'es' ? 'Ideas de 5 Minutos en Casa' : '5-Minute At-Home Ideas';
        var trendHtml = trendByCode[st.code]
          ? ('<br><strong>' + (lang === 'es' ? 'Nota de Progreso:' : 'Progress Note:') + '</strong> ' + escH(trendByCode[st.code]))
          : '';
        return [
          '<article class="note-page">',
          '<h1>' + heading + escH(st.displayAlias || st.code) + '</h1>',
          '<small>' + sub + '</small>',
          '<div class="box"><strong>' + stepLbl + '</strong> ' + stepWord + escH(curStep) + '<br><strong>' + minLbl + '</strong> ' + escH(st.weeklyMinutes) + minUnit + escH(st.weeklyGoalMin) + minEnd + trendHtml + '</div>',
          '<div class="box"><strong>' + ideasTitle + '</strong><ul><li>' + escH(tips[0]) + '</li><li>' + escH(tips[1]) + '</li></ul></div>',
          '</article>',
        ].join('\n');
      }).join('\n');
      var docTitle = lang === 'es' ? 'Notas de Progreso de Lectura para Familias' : 'Class Caregiver Progress Notes';
      return [
        '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
        '<title>' + docTitle + '</title>',
        '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:44rem;margin:0 auto;padding:1rem;color:#0f172a;line-height:1.55}.note-page{padding:1rem 0;border-bottom:2px dashed #cbd5e1;page-break-after:always}.note-page:last-child{border-bottom:0;page-break-after:auto}h1{font-size:1.35rem;margin:0 0 .25rem}.box{border:1px solid #cbd5e1;border-radius:10px;padding:.9rem 1rem;margin:.85rem 0;background:#f8fafc}ul{margin:.4rem 0 0;padding-left:1.25rem}small{color:#475569}@media print{.note-page{border-bottom:0}}</style>',
        '</head><body>',
        pages,
        '</body></html>',
      ].join('\n');
    }

    if ($('dc-export-class-notes')) {
      $('dc-export-class-notes').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length) return;
        var lang = ($('dc-note-lang') && $('dc-note-lang').value === 'es') ? 'es' : 'en';
        var html = buildCaregiverNotesDocument(rowsList, { lang: lang });
        downloadBlob('class-caregiver-notes-' + String(state.rosterFilter || 'all') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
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
    buildLocalBoardFromSessions: buildLocalBoardFromSessions,
    csvCell: csvCell,
    buildMtssBriefText: buildMtssBriefText,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictConsole = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
