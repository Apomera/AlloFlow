// AlloFlow Packets: Weekly Small-Group Rotation Planner (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Organizes Mon-Fri small groups (code names only) across all 18 teaching studios and Lesson Blocks,
// flags waiting local 1-minute firm-up queues, and exports printable schedules, portable JSON, and CSV.
(function (root) {
  'use strict';

  var PLAN_KIND = 'alloflow-week-plan/1';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  var MAX_GROUPS = 6;

  var STUDIO_MAP = {
    chain: { label: 'Word Chaining', href: 'packets-chain-teach.html', learners: true, words: true, firmKey: 'alloflow-chain-teach-firmup/1' },
    spelling: { label: 'Spelling & Dictation', href: 'packets-spelling-teach.html', learners: true, words: true, firmKey: 'alloflow-spelling-teach-firmup/1' },
    morphology: { label: 'Morphology & Multisyllabic', href: 'packets-morphology-teach.html', learners: true, words: true, firmKey: 'alloflow-morph-teach-firmup/1' },
    vocab: { label: 'Vocabulary', href: 'packets-vocab-teach.html', learners: true, words: true, firmKey: 'alloflow-vocab-teach-firmup/1' },
    fluency: { label: 'Fluency & Echo', href: 'packets-fluency-teach.html', learners: true, words: false, firmKey: 'alloflow-fluency-teach-firmup/1' },
    sentence: { label: 'Sentence Building', href: 'packets-sentence-teach.html', learners: true, words: false, firmKey: 'alloflow-sentence-teach-firmup/1' },
    math: { label: 'Math Facts', href: 'packets-math-teach.html', learners: true, words: false, firmKey: 'alloflow-math-teach-firmup/1' },
    place_value: { label: 'Place Value & Regroup', href: 'packets-place-value-teach.html', learners: true, words: false, firmKey: 'alloflow-placeval-teach-firmup/1' },
    number_line: { label: 'Open Number Lines', href: 'packets-number-line-teach.html', learners: true, words: false, firmKey: 'alloflow-numline-teach-firmup/1' },
    area_model: { label: 'Area Models', href: 'packets-area-model-teach.html', learners: true, words: false, firmKey: 'alloflow-areamodel-teach-firmup/1' },
    time: { label: 'Clocks & Elapsed Time', href: 'packets-time-teach.html', learners: true, words: false, firmKey: 'alloflow-time-teach-firmup/1' },
    word_problem: { label: 'Word-Problem Schemas', href: 'packets-word-problem-teach.html', learners: true, words: false, firmKey: 'alloflow-wordprob-teach-firmup/1' },
    fractions: { label: 'Fraction Comparison', href: 'packets-fraction-teach.html', learners: true, words: false, firmKey: 'alloflow-fraction-teach-firmup/1' },
    balance: { label: 'Balance-Scale Equations', href: 'packets-balance-teach.html', learners: true, words: false, firmKey: 'alloflow-balance-teach-firmup/1' },
    ratio: { label: 'Ratios & Double Number Lines', href: 'packets-ratio-teach.html', learners: true, words: false, firmKey: 'alloflow-ratio-teach-firmup/1' },
    coord: { label: 'Coordinate Plane & Slope', href: 'packets-coord-teach.html', learners: true, words: false, firmKey: 'alloflow-coord-teach-firmup/1' },
    geom: { label: 'Geometry, Angles & Volume', href: 'packets-geom-teach.html', learners: true, words: false, firmKey: 'alloflow-geom-teach-firmup/1' },
    data: { label: 'Data, Statistics & Probability', href: 'packets-data-teach.html', learners: true, words: false, firmKey: 'alloflow-data-teach-firmup/1' },
    math_check: { label: '1-Min Math Check', href: 'packets-check.html', learners: true, words: false, firmKey: '' },
    orf: { label: 'Fluency Check (ORF)', href: 'packets-literacy-cbm.html', learners: true, words: false, firmKey: '' },
    phonics: { label: 'Phonics & Sounds Studio', href: 'packets-make.html#teach=1', learners: false, words: false, firmKey: '' },
    sound_check: { label: 'Sound Skills Check', href: 'packets-sound-check.html', learners: false, words: false, firmKey: '' },
    cat: { label: 'Word Reading Check', href: 'packets-cat.html', learners: false, words: false, firmKey: '' },
    maze: { label: 'Maze Reading', href: 'packets-maze.html', learners: false, words: false, firmKey: '' },
    comprehension: { label: 'Guided Comprehension', href: 'packets-comprehension.html', learners: false, words: false, firmKey: '' },
    writing_studio: { label: 'K–12 Structured Writing Studio', href: 'packets-choice.html#mode=writing', learners: false, words: false, firmKey: '' },
    read_along: { label: 'Read-Along Practice', href: 'packets-read-along.html', learners: false, words: false, firmKey: '' },
    vocab_practice: { label: 'Vocabulary Practice', href: 'packets-vocab.html#practice-mode', learners: false, words: false, firmKey: '' },
    choice: { label: 'Choice, Sort & Write', href: 'packets-choice.html', learners: false, words: false, firmKey: '' },
    manipulatives: { label: 'Visual Math Manipulatives', href: 'packets-manipulatives.html', learners: false, words: false, firmKey: '' },
    visual_math: { label: 'Visual Math Lessons (23)', href: 'packets-math-routines.html', learners: false, words: false, firmKey: '' },
    story_trail: { label: "Wordwright's Cottage (Story Trail)", href: 'packets-story-trail.html', learners: false, words: true, firmKey: '' }
  };

  var PRESETS = [
    {
      id: 'k3_structured_lit_week',
      label: 'Grades K–3 Structured Literacy Mon–Fri Rotation',
      title: 'Grades K–3 Structured Literacy Rotation',
      rows: [
        'Group A · Decoding | 9:00–9:20 | BlueFox, RedPanda, GreenOwl | ship, chip, chop, shop | chain | spelling | chain | fluency | block:rapid_firmup_10',
        'Group B · Spelling & Fluency | 9:25–9:45 | GoldBear, MintFox, SkyJay | marsh, ripple, glide | spelling | fluency | vocab | sentence | orf',
        'Group C · Vocab & Syntax | 9:50–10:10 | TealWolf, AmberBee | habitat, adapt, migrate | vocab | sentence | fluency | vocab | block:literacy_upper_20'
      ]
    },
    {
      id: 'g35_core_math_week',
      label: 'Grades 3–5 Visual Math Mon–Fri Rotation',
      title: 'Grades 3–5 Visual Math Rotation',
      rows: [
        'Group 1 · Place Value & Jumps | 10:30–10:50 | BlueFox, RedPanda |  | place_value | number_line | place_value | time | math_check',
        'Group 2 · Multiplication & Schemas | 10:55–11:15 | GreenOwl, GoldBear |  | area_model | word_problem | area_model | block:math_schema_20 | math_check',
        'Group 3 · Fractions & Equivalence | 11:20–11:40 | SilverHawk, MintFox |  | fractions | number_line | fractions | word_problem | block:fractions_mastery_20'
      ]
    },
    {
      id: 'g612_secondary_math_week',
      label: 'Grades 6–12 Math & Algebra Mon–Fri Rotation',
      title: 'Grades 6–12 Math & Algebra Rotation',
      rows: [
        'Group 1 · Ratios & Proportional | 8:30–8:50 | BlueFox, RedPanda |  | ratio | number_line | ratio | coord | block:secondary_math_20',
        'Group 2 · Linear Equations & Slope | 9:00–9:20 | GreenOwl, GoldBear |  | balance | coord | balance | coord | block:algebra_balance_20',
        'Group 3 · Geometry & Data Analysis | 10:15–10:35 | SilverHawk, TealWolf |  | geom | data | geom | data | block:secondary_math_20'
      ]
    },
    {
      id: 'mixed_mtss_week',
      label: 'K–8 MTSS Resource Room (Reading + Math + Algebra)',
      title: 'K–8 MTSS Resource Room Rotation',
      rows: [
        'Tier-2 K–2 Phonics | 8:45–9:05 | BlueFox, RedPanda | cap, cape, tape, tap | chain | spelling | fluency | spelling | block:literacy_k3_20',
        'Tier-2 Gr 3–4 Reading | 9:15–9:35 | GreenOwl, GoldBear | habitat, shelter, ripple | vocab | fluency | sentence | vocab | orf',
        'Tier-2 Gr 4–5 Math | 10:15–10:35 | MintFox, SkyJay |  | area_model | fractions | word_problem | number_line | math_check',
        'Tier-2 Gr 6–8 Pre-Algebra | 1:10–1:30 | SilverHawk, TealWolf |  | number_line | balance | word_problem | balance | block:algebra_balance_20'
      ]
    },
    {
      id: 'k8_pathways_rotation',
      label: 'K–8 Guided Reading & Math Pathways + 5-Min DI Rotation',
      title: 'K–8 Guided Pathways & Small-Group DI Rotation',
      rows: [
        'Reading Group A · Foundational | 9:00–9:20 | BlueFox, RedPanda, GreenOwl | ship, chip, chop | chain | reading_pathway | spelling | reading_pathway | story_trail',
        'Reading Group B · Fluency & Vocab | 9:25–9:45 | GoldBear, MintFox | habitat, adapt | reading_pathway | vocab | reading_pathway | fluency | orf',
        'Math Group 1 · Place Value & Area | 10:30–10:50 | BlueFox, RedPanda |  | place_value | math_pathway | area_model | math_pathway | math_check',
        'Math Group 2 · Fractions & Algebra | 10:55–11:15 | SilverHawk, TealWolf |  | fractions | math_pathway | balance | math_pathway | manipulatives'
      ]
    },
    {
      id: 'k2_sor_week',
      label: 'Grades K–2 Science-of-Reading Orthographic & Decodable Week',
      title: 'Grades K–2 Orthographic Mapping & Decodable Rotation',
      rows: [
        'Group A · CVC & Digraphs | 9:00–9:20 | BlueFox, RedPanda, GreenOwl | sat, sit, ship, chip | chain | spelling | reading_pathway | fluency | block:sor_orthographic_20',
        'Group B · Blends & Silent-e | 9:25–9:45 | GoldBear, MintFox, SkyJay | stop, step, cap, cape | chain | spelling | fluency | reading_pathway | orf',
        'Group C · Decodable Fluency | 9:50–10:10 | TealWolf, AmberBee | boat, coat, rain, train | spelling | fluency | read_along | sentence | block:rapid_firmup_10'
      ]
    },
    {
      id: 'g25_elem_bridge_week',
      label: 'Grades 2–5 Elementary Reading Bridge Week (Morphology -> Comprehension -> Writing)',
      title: 'Grades 2–5 Elementary Reading Bridge Rotation',
      rows: [
        'Group 1 · Foundational Bridge (2–3) | 9:00–9:20 | BlueFox, RedPanda, GreenOwl | unhappy, replay, careful | morphology | fluency | comprehension | sentence | block:elem_bridge_20',
        'Group 2 · Fluency & Comprehension (3–4) | 9:25–9:45 | GoldBear, MintFox | preview, disagree, migrate | vocab | fluency | comprehension | writing_studio | orf',
        'Group 3 · Academic Morphology (4–5) | 9:50–10:10 | SilverHawk, TealWolf | unpredictable, transport | morphology | vocab | comprehension | writing_studio | block:morphology_upper_20'
      ]
    },
    {
      id: 'g312_multilingual_lit_week',
      label: 'Grades 3–12 Multilingual Academic Literacy Week (Cognates, Syntax & Writing)',
      title: 'Grades 3–12 Multilingual Academic Literacy Rotation',
      rows: [
        'Group A · Academic Cognates & Vocab | 10:00–10:20 | BlueFox, RedPanda | energy, observe, analyze | vocab | morphology | comprehension | sentence | block:multilingual_literacy_20',
        'Group B · Syntax & Structured Writing | 10:25–10:45 | GreenOwl, GoldBear | evidence, compare, conclude | sentence | writing_studio | fluency | writing_studio | maze'
      ]
    }
  ];

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 160);
  }

  var _nodeHelpers = null;
  if (typeof module === 'object' && module.exports && typeof require === 'function') {
    try { _nodeHelpers = require('./packets_studio_helpers.js'); } catch (_) {}
  }
  function studioHelpers() {
    return (root && root.AlloPacketStudioHelpers) || _nodeHelpers || null;
  }

  function escHtml(v) {
    var h = studioHelpers();
    if (h && typeof h.escHtml === 'function') return h.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function safeParseJson(raw) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function cleanCodeName(raw) {
    var t = String(raw == null ? '' : raw);
    try {
      t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      t = t.replace(/[^\w .-]+/g, '');
    }
    return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }

  function parseLearners(raw) {
    var parts = String(raw || '').split(/[,;]+/).map(cleanCodeName).filter(Boolean);
    var out = [];
    for (var i = 0; i < parts.length && out.length < 6; i++) {
      if (out.indexOf(parts[i]) < 0) out.push(parts[i]);
    }
    return out.length ? out : ['SmallGroup'];
  }

  function isSystemSemicolon(str, semiIdx, buf) {
    if (buf.indexOf('=') < 0) return false;
    var rest = str.slice(semiIdx + 1);
    var nextEnd = rest.search(/[,\r\n;]/);
    var nextChunk = nextEnd >= 0 ? rest.slice(0, nextEnd) : rest;
    return nextChunk.indexOf('=') >= 0;
  }

  function splitTopLevelItems(raw) {
    var s = String(raw || '');
    var out = [];
    var buf = '';
    var depth = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '(' || ch === '[') {
        depth += 1;
        buf += ch;
      } else if (ch === ')' || ch === ']') {
        if (depth > 0) depth -= 1;
        buf += ch;
      } else if (ch === ';' && depth === 0 && isSystemSemicolon(s, i, buf)) {
        buf += ch;
      } else if ((ch === ',' || ch === ';' || ch === '\r' || ch === '\n') && depth === 0) {
        if (buf.trim()) out.push(buf);
        buf = '';
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) out.push(buf);
    return out;
  }

  function isMathToken(raw) {
    var s = String(raw || '').trim();
    if (!/\d/.test(s)) return false;
    return /[+\-\u2212\u00D7\u00F7*/=<>:xX%(),.^]|\b(?:comp|supp|tri|rect|prism|cyl|pyth|vs|iqr|mean|median|mode|range|slope|plot|area|volume|perimeter|ratio|rate|prob)\b/i.test(s)
      || /^-?\d+(?:\.\d+)?$/.test(s);
  }

  function parseWords(raw) {
    var parts = splitTopLevelItems(raw).map(function (s) {
      var trimmed = cleanStr(s, 80);
      if (!trimmed) return '';
      if (/\d/.test(trimmed)) return trimmed;
      return cleanStr(trimmed, 40).replace(/[^A-Za-z'-]/g, '');
    }).filter(Boolean);
    return Array.from(new Set(parts)).slice(0, 16);
  }

  var BLOCK_LEAD_STUDIO = {
    literacy_k3_20: 'phonics',
    literacy_upper_20: 'vocab',
    morphology_upper_20: 'morphology',
    sor_orthographic_20: 'chain',
    elem_bridge_20: 'morphology',
    multilingual_literacy_20: 'vocab',
    math_intervention_15: 'math',
    place_value_regroup_20: 'place_value',
    area_model_20: 'area_model',
    math_schema_20: 'word_problem',
    time_elapsed_20: 'time',
    fractions_mastery_20: 'fractions',
    number_line_20: 'number_line',
    algebra_balance_20: 'balance',
    secondary_math_20: 'ratio',
    rapid_firmup_10: 'spelling'
  };

  function parseDurationMinutes(timeStr) {
    var m = /(\d{1,2}):(\d{2})\s*[\u2013\u2014-]\s*(\d{1,2}):(\d{2})/.exec(String(timeStr || ''));
    if (!m) return 15;
    var h1 = Number(m[1]), m1 = Number(m[2]), h2 = Number(m[3]), m2 = Number(m[4]);
    if (h1 > 23 || h2 > 23 || m1 > 59 || m2 > 59) return 15;
    var t1 = h1 * 60 + m1;
    var t2 = h2 * 60 + m2;
    if (t2 <= t1) t2 += 12 * 60;
    var diff = t2 - t1;
    if (diff < 5 || diff > 90) return 15;
    return Math.min(45, diff);
  }

  function buildDayBlockHref(plan, dayIdx) {
    var p = plan || { title: 'Weekly Small-Group Rotation', groups: [] };
    var di = Math.max(0, Math.min(4, Number(dayIdx) || 0));
    var dayName = DAYS[di];
    var stepLines = [];
    var allLearners = [];
    var allWords = [];
    var allProblems = [];

    (p.groups || []).forEach(function (g) {
      var tok = cleanStr((g.days && g.days[di]) || '-', 64).toLowerCase();
      var gProblems = extractMathProblems(g.words, g.problems);
      var act = resolveCellAction(tok, g.learners, g.words, gProblems);
      if (!act) return;
      var studioKey = tok;
      if (tok.indexOf('block:') === 0) {
        var pid = tok.slice(6).replace(/[^a-z0-9_-]/g, '');
        studioKey = Object.prototype.hasOwnProperty.call(BLOCK_LEAD_STUDIO, pid) ? BLOCK_LEAD_STUDIO[pid] : 'phonics';
      }
      var mins = parseDurationMinutes(g.time);
      var noteParts = [];
      if (g.time) noteParts.push(g.time);
      if (g.learners && g.learners.length) noteParts.push('Group: ' + g.learners.join(', '));
      if (g.words && g.words.length) noteParts.push('Words: ' + g.words.join(', '));
      else if (gProblems.length) noteParts.push('Problems: ' + gProblems.join(', '));
      var safeTitle = cleanStr(g.label + ' — ' + act.label, 90).replace(/\|/g, '-');
      var safeNote = cleanStr(noteParts.join(' · '), 180).replace(/\|/g, '-');
      stepLines.push([mins, safeTitle, studioKey, safeNote].join(' | '));
      (g.learners || []).forEach(function (code) {
        if (code && code !== 'SmallGroup' && allLearners.indexOf(code) < 0 && allLearners.length < 6) allLearners.push(code);
      });
      (g.words || []).forEach(function (w) {
        if (w && allWords.indexOf(w) < 0 && allWords.length < 16) allWords.push(w);
      });
      gProblems.forEach(function (pr) {
        if (pr && allProblems.indexOf(pr) < 0 && allProblems.length < 16) allProblems.push(pr);
      });
    });

    if (!stepLines.length) {
      return { dayLabel: dayName, stepCount: 0, href: 'packets-lesson-block.html' };
    }
    var hashParts = [
      'title=' + encodeURIComponent(dayName + ' — ' + cleanStr(p.title || 'Small-Group Rotation', 90)),
      'steps=' + encodeURIComponent(stepLines.join('\n'))
    ];
    if (allLearners.length) hashParts.push('learners=' + encodeURIComponent(allLearners.join(',')));
    if (allWords.length) hashParts.push('words=' + encodeURIComponent(allWords.join(',')));
    if (allProblems.length) hashParts.push('problems=' + encodeURIComponent(allProblems.join('\n')));
    return {
      dayLabel: dayName,
      stepCount: stepLines.length,
      href: 'packets-lesson-block.html#' + hashParts.join('&')
    };
  }

  function formatGroupRowFromFields(fields) {
    var f = fields || {};
    var label = cleanStr(f.label || '', 80).replace(/\|/g, '-');
    if (!label) return '';
    var time = cleanStr(f.time || '', 40).replace(/\|/g, '-');
    var learners = parseLearners(f.learners).join(', ');
    var words = parseWords(f.words).join(', ');
    var days = Array.isArray(f.days) ? f.days.slice(0, 5) : ['-', '-', '-', '-', '-'];
    while (days.length < 5) days.push('-');
    var cleanDays = days.map(function (d) { return cleanStr(d || '-', 64).replace(/\|/g, '').toLowerCase() || '-'; });
    return [label, time, learners, words].concat(cleanDays).join(' | ');
  }

  function extractCodeNamesFromRoster(rawText) {
    var parsed = safeParseJson(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Choose a valid Class Settings or Google Classroom codename roster (.json) file.' };
    }
    if ((parsed.kind && /vault|locked/i.test(String(parsed.kind))) || (parsed.ct && parsed.salt)) {
      return { ok: false, error: 'That class file is passphrase-locked. Unlock it in Make for my class first or pick an unlocked roster.' };
    }
    var rawList = [];
    var source = 'roster';
    if (Array.isArray(parsed.students)) {
      source = 'class';
      parsed.students.forEach(function (s) {
        if (typeof s === 'string') rawList.push(s);
        else if (s && typeof s === 'object' && typeof s.code === 'string') rawList.push(s.code);
      });
    } else if (parsed.students && typeof parsed.students === 'object') {
      source = 'classroom';
      rawList = Object.keys(parsed.students);
    } else if (Array.isArray(parsed.learners)) {
      source = 'plan';
      rawList = parsed.learners;
    } else if (Array.isArray(parsed.groups)) {
      source = 'week';
      parsed.groups.forEach(function (g) {
        if (g && Array.isArray(g.learners)) rawList = rawList.concat(g.learners);
      });
    }
    var seen = Object.create(null);
    var codes = [];
    for (var i = 0; i < rawList.length && codes.length < 40; i++) {
      var clean = cleanCodeName(rawList[i]);
      if (!clean || clean === 'SmallGroup') continue;
      var k = clean.toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      codes.push(clean);
    }
    if (!codes.length) {
      return { ok: false, error: 'No student code names were found inside that JSON file.' };
    }
    return { ok: true, codes: codes, source: source };
  }

  function buildWeeklyFamilyNotesHtml(plan, opts) {
    var p = plan || { title: 'Weekly Small-Group Rotation', groups: [] };
    var o = opts || {};
    var familyApi = o.familyNoteApi || (root && root.AlloPacketFamilyNote) || null;
    var slips = (p.groups || []).map(function (g) {
      var items = [];
      (g.days || []).slice(0, 5).forEach(function (tok, idx) {
        var act = resolveCellAction(tok, g.learners, g.words, g.problems);
        if (act) items.push({ primary: DAYS[idx] + ': ' + act.label, secondary: g.time || '' });
      });
      if (g.words && g.words.length) {
        items.push({ primary: 'Focus words', secondary: g.words.join(', ') });
      }
      var hasMath = (g.days || []).some(function (tok) {
        return /math|place_value|number_line|area_model|time|word_problem|fractions|balance|ratio|coord|geom|data/.test(String(tok || ''));
      });
      return {
        title: cleanStr(g.label, 90) + ' (' + cleanStr(p.title || 'Weekly Rotation', 60) + ')',
        studioLabel: 'Weekly Small-Group Rotation',
        items: items,
        homeTip: hasMath
          ? 'Ask your child to draw one quick visual model (number line, area box, fraction strip, or balance scale) from this week and talk through their steps aloud!'
          : 'Spend 2 minutes practicing this week’s focus words or reading one short paragraph together aloud — ask your child to explain one word in their own words!'
      };
    });
    if (familyApi && typeof familyApi.buildBatchFamilyNotesHtml === 'function') {
      return familyApi.buildBatchFamilyNotesHtml(slips, {
        documentTitle: 'Weekly Family Practice Notes — ' + cleanStr(p.title || 'Small-Group Rotation', 90),
        homeLang: o.homeLang || '',
        stationBilingual: o.stationBilingual || null,
        now: o.now
      });
    }
    return buildWeeklyScheduleHtml(p, o);
  }

  function splitProblemLines(raw) {
    var lines = String(raw || '').split(/\r?\n+/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (line.indexOf(';') >= 0) {
        var parts = line.split(';').map(function (s) { return s.trim(); }).filter(Boolean);
        var isSystem = parts.length >= 2 && parts.every(function (p) { return p.indexOf('=') >= 0; });
        if (isSystem) {
          out.push(line);
        } else {
          for (var j = 0; j < parts.length; j++) out.push(parts[j]);
        }
      } else {
        out.push(line);
      }
    }
    return out;
  }

  function extractMathProblems(words, explicitProblems) {
    var list = [];
    if (Array.isArray(explicitProblems) && explicitProblems.length) {
      list = explicitProblems;
    } else if (typeof explicitProblems === 'string' && explicitProblems.trim()) {
      list = splitProblemLines(explicitProblems);
    } else if (Array.isArray(words) && words.length) {
      list = words.filter(isMathToken);
    }
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < list.length && out.length < 12; i++) {
      var p = cleanStr(list[i], 80);
      if (!p) continue;
      var k = p.toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      out.push(p);
    }
    return out;
  }

  function resolveCellAction(token, learners, words, problems) {
    var key = cleanStr(token, 64).toLowerCase();
    if (!key || key === '-' || key === 'none' || key === 'off') return null;

    var hashParts = [];
    var hasCustomLearners = Array.isArray(learners) && learners.length && !(learners.length === 1 && learners[0] === 'SmallGroup');

    if (key.indexOf('block:') === 0) {
      var presetId = key.slice(6).replace(/[^a-z0-9_-]/g, '');
      if (!presetId) return null;
      hashParts.push('preset=' + encodeURIComponent(presetId));
      if (hasCustomLearners) hashParts.push('learners=' + encodeURIComponent(learners.join(',')));
      if (Array.isArray(words) && words.length) hashParts.push('words=' + encodeURIComponent(words.join(',')));
      var blkProbs = extractMathProblems(words, problems);
      if (blkProbs.length) hashParts.push('problems=' + encodeURIComponent(blkProbs.join('\n')));
      return {
        key: key,
        label: 'Lesson Block (' + presetId.replace(/_/g, ' ') + ')',
        href: 'packets-lesson-block.html#' + hashParts.join('&'),
        firmKey: ''
      };
    }

    var info = Object.prototype.hasOwnProperty.call(STUDIO_MAP, key) ? STUDIO_MAP[key] : null;
    if (!info) return null;
    if (info.rosterKiosk && hasCustomLearners) {
      hashParts.push('roster=' + encodeURIComponent(learners.join(',')));
      hashParts.push('zen=1');
    }
    if (info.learners && hasCustomLearners) hashParts.push('learners=' + encodeURIComponent(learners.join(',')));
    if (info.words && Array.isArray(words) && words.length) hashParts.push('words=' + encodeURIComponent(words.join(',')));
    if (info.problems) {
      var probList = extractMathProblems(words, problems);
      if (probList.length) hashParts.push('problems=' + encodeURIComponent(probList.join('\n')));
    }
    var sep = info.href.indexOf('#') >= 0 ? '&' : '#';
    return {
      key: key,
      label: info.label,
      href: hashParts.length ? (info.href + sep + hashParts.join('&')) : info.href,
      firmKey: info.firmKey || ''
    };
  }

  function parseWeekRows(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    for (var i = 0; i < lines.length && out.length < MAX_GROUPS; i++) {
      var parts = lines[i].split('|').map(function (s) { return s.trim(); });
      if (parts.length < 5) continue;
      var parsedFocus = parseWords(parts[3]);
      var group = {
        label: cleanStr(parts[0] || ('Group ' + (out.length + 1)), 80),
        time: cleanStr(parts[1] || '', 40),
        learners: parseLearners(parts[2]),
        words: parsedFocus,
        problems: extractMathProblems(parsedFocus),
        days: [
          cleanStr(parts[4] || '-', 64).toLowerCase(),
          cleanStr(parts[5] || '-', 64).toLowerCase(),
          cleanStr(parts[6] || '-', 64).toLowerCase(),
          cleanStr(parts[7] || '-', 64).toLowerCase(),
          cleanStr(parts[8] || '-', 64).toLowerCase()
        ]
      };
      out.push(group);
    }
    return out;
  }

  function formatWeekRows(groups) {
    return (Array.isArray(groups) ? groups : []).map(function (g) {
      return [
        g.label,
        g.time || '',
        (g.learners || []).join(', '),
        (g.words || []).join(', ')
      ].concat((g.days || ['-', '-', '-', '-', '-']).slice(0, 5)).join(' | ');
    }).join('\n');
  }

  function defaultDaysForIncoming(domain, stepNum) {
    var s = Math.max(0, Math.round(Number(stepNum) || 0));
    if (domain === 'math') {
      if (s === 1) return ['math', 'number_line', 'math', 'word_problem', 'math_check'];
      if (s === 2 || s === 4) return ['place_value', 'number_line', 'place_value', 'word_problem', 'math_check'];
      if (s === 3 || s === 11) return ['number_line', 'place_value', 'number_line', 'word_problem', 'math_check'];
      if (s === 5 || s === 6 || s === 12) return ['area_model', 'word_problem', 'area_model', 'math', 'math_check'];
      if (s === 7 || s === 8) return ['fractions', 'number_line', 'fractions', 'word_problem', 'math_check'];
      if (s === 9) return ['time', 'number_line', 'time', 'word_problem', 'math_check'];
      if (s === 10 || s === 13 || s === 14 || s === 15 || s === 17) return ['balance', 'number_line', 'balance', 'word_problem', 'math_check'];
      if (s === 16) return ['math', 'area_model', 'math', 'word_problem', 'math_check'];
      if (s >= 18) return ['word_problem', 'balance', 'word_problem', 'number_line', 'math_check'];
      return ['place_value', 'number_line', 'area_model', 'word_problem', 'math_check'];
    }
    if (s >= 9) return ['morphology', 'vocab', 'morphology', 'fluency', 'block:morphology_upper_20'];
    if (s >= 7) return ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'];
    if (s >= 1 && s <= 2) return ['phonics', 'chain', 'phonics', 'fluency', 'block:literacy_k3_20'];
    return ['chain', 'spelling', 'chain', 'fluency', 'block:literacy_k3_20'];
  }

  function parseIncomingWeekHash(hashStr) {
    var h = String(hashStr || '').replace(/^#/, '');
    if (!h) return null;
    var title = '';
    var rowsRaw = '';
    var learnersRaw = '';
    var groupRaw = '';
    var studioRaw = '';
    var wordsRaw = '';
    var problemsRaw = '';
    var domainRaw = '';
    var stepRaw = '';
    var isTriage = false;
    h.split('&').forEach(function (part) {
      var seg = String(part || '').trim();
      if (!seg) return;
      var eq = seg.indexOf('=');
      if (eq < 0) {
        if (seg.toLowerCase() === 'triage') isTriage = true;
        return;
      }
      if (eq === 0) return;
      var k = seg.slice(0, eq).trim().toLowerCase();
      var rawVal = seg.slice(eq + 1);
      var val = '';
      var keepPlus = k === 'problems' || k === 'words';
      try { val = decodeURIComponent(keepPlus ? rawVal : rawVal.replace(/\+/g, ' ')); } catch (_) { val = rawVal; }
      if (k === 'triage') isTriage = true;
      else if (k === 'title') title = cleanStr(val, 120);
      else if (k === 'rows') rowsRaw = String(val || '').slice(0, 6000);
      else if (k === 'learners') learnersRaw = String(val || '').slice(0, 600);
      else if (k === 'group') groupRaw = cleanStr(val, 80);
      else if (k === 'studio') studioRaw = cleanStr(val, 40).toLowerCase();
      else if (k === 'words') wordsRaw = String(val || '').slice(0, 600);
      else if (k === 'problems') problemsRaw = String(val || '').slice(0, 800);
      else if (k === 'domain') domainRaw = cleanStr(val, 24).toLowerCase();
      else if (k === 'step') stepRaw = cleanStr(val, 12);
    });
    if (isTriage) return null;
    var groups = rowsRaw ? parseWeekRows(rowsRaw) : [];
    if (!groups.length && learnersRaw) {
      var codes = parseLearners(learnersRaw);
      if (codes.length) {
        var isMath = domainRaw === 'math' || /^(?:math|place_value|number_line|area_model|time|word_problem|fractions|balance|coord|ratio|geom|data|math_pathway|manipulatives|visual_math|math_studio|math_secondary)$/.test(studioRaw);
        var domNorm = isMath ? 'math' : 'reading';
        var stepNum = Math.max(0, Math.min(domNorm === 'math' ? 20 : 16, Math.round(Number(stepRaw) || 0)));
        var hashFocus = parseWords(wordsRaw);
        var hashProbs = extractMathProblems(hashFocus, problemsRaw);
        var days;
        if (studioRaw && Object.prototype.hasOwnProperty.call(STUDIO_MAP, studioRaw)) {
          var pathwayKey = isMath ? 'math_pathway' : 'reading_pathway';
          var checkKey = isMath ? 'math_check' : 'orf';
          days = [studioRaw, pathwayKey, studioRaw, pathwayKey, checkKey];
        } else if (stepNum || typeof defaultDaysForIncoming === 'function') {
          days = defaultDaysForIncoming(domNorm, stepNum);
        } else {
          var primary = isMath ? 'math' : 'chain';
          days = [primary, isMath ? 'math_pathway' : 'reading_pathway', primary, isMath ? 'math_pathway' : 'reading_pathway', isMath ? 'math_check' : 'orf'];
        }
        var lbl = groupRaw || title || ((isMath ? 'Math' : 'Small Group') + (stepNum ? (' · Step ' + stepNum) : (studioRaw ? ' · 5-Min DI Group' : ' · Targeted Rotation')));
        groups = [{
          label: cleanStr(lbl, 80),
          time: groupRaw ? '' : '9:00–9:15',
          learners: codes,
          words: hashFocus.length ? hashFocus : hashProbs.slice(),
          problems: hashProbs,
          days: days
        }];
      }
    }
    if (!groups.length) return null;
    var plan = buildWeekPlanObject(title || 'Weekly Small-Group Rotation', groups);
    if (parsedLearners.length) plan.incomingLearners = parsedLearners;
    if (parsedWords.length) plan.incomingWords = parsedWords;
    if (domain) plan.incomingDomain = domain;
    if (stepRaw) plan.incomingStep = stepRaw;
    return plan;
  }

  function buildWeekPlannerHref(plan) {
    var p = plan && Array.isArray(plan.groups) ? plan : null;
    if (!p || !p.groups.length) return '';
    var rows = formatWeekRows(p.groups.slice(0, MAX_GROUPS));
    if (!rows) return '';
    return 'packets-week-planner.html#title=' + encodeURIComponent(cleanStr(p.title || 'Weekly Small-Group Rotation', 120))
      + '&rows=' + encodeURIComponent(rows);
  }

  function buildWeeklyScheduleText(plan) {
    var p = plan && Array.isArray(plan.groups) ? plan : buildWeekPlanObject('Weekly Small-Group Rotation', []);
    if (!p.groups.length) return '';
    var lines = [
      cleanStr(p.title || 'Weekly Small-Group Rotation', 120) + ' (code names only — zero AI)',
      'Generated: ' + todayIso()
    ];
    p.groups.forEach(function (g) {
      var header = '• ' + cleanStr(g.label, 80) + (g.time ? (' (' + cleanStr(g.time, 40) + ')') : '')
        + ' — Codes: ' + ((g.learners && g.learners.length) ? g.learners.join(', ') : 'SmallGroup');
      lines.push(header);
      if (g.words && g.words.length) lines.push('  Focus words: ' + g.words.join(', '));
      var dayParts = DAYS.map(function (d, idx) {
        var act = resolveCellAction(g.days && g.days[idx], g.learners, g.words, g.problems);
        return d + ': ' + (act ? act.label : '—');
      });
      lines.push('  ' + dayParts.join(' | '));
    });
    return lines.join('\n');
  }

  function buildWeekPlanObject(title, groups) {
    return {
      kind: PLAN_KIND,
      version: 1,
      title: cleanStr(title || 'Weekly Small-Group Rotation', 120),
      groups: (Array.isArray(groups) ? groups : []).slice(0, MAX_GROUPS)
    };
  }

  function parseWeekPlanFile(raw) {
    var parsed = safeParseJson(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== PLAN_KIND || !Array.isArray(parsed.groups) || !parsed.groups.length) {
      return { ok: false, error: 'That file is not a valid Weekly Rotation schedule (.json).' };
    }
    var groups = parsed.groups.slice(0, MAX_GROUPS).map(function (g, idx) {
      var wList = parseWords(Array.isArray(g && g.words) ? g.words.join(',') : (g && g.words));
      var pList = extractMathProblems(wList, g && g.problems);
      return {
        label: cleanStr(g && g.label ? g.label : ('Group ' + (idx + 1)), 80),
        time: cleanStr(g && g.time ? g.time : '', 40),
        learners: parseLearners(Array.isArray(g && g.learners) ? g.learners.join(',') : (g && g.learners)),
        words: wList,
        problems: pList,
        days: Array.isArray(g && g.days) ? g.days.slice(0, 5).map(function (d) { return cleanStr(d || '-', 64).toLowerCase(); }) : ['-', '-', '-', '-', '-']
      };
    });
    return { ok: true, plan: buildWeekPlanObject(parsed.title, groups) };
  }

  function countWaitingFirmUps(storage) {
    var counts = Object.create(null);
    if (!storage || typeof storage.getItem !== 'function') return counts;
    var countBucket = function (bucket) {
      if (!bucket || typeof bucket !== 'object') return 0;
      var c = 0;
      if (bucket.facts && typeof bucket.facts === 'object') {
        Object.keys(bucket.facts).forEach(function (id) { if (bucket.facts[id] && bucket.facts[id].status === 'firm_up') c += 1; });
      } else if (bucket.words && typeof bucket.words === 'object') {
        Object.keys(bucket.words).forEach(function (id) { if (bucket.words[id] && bucket.words[id].status === 'firm_up') c += 1; });
      } else if (bucket.items && typeof bucket.items === 'object') {
        Object.keys(bucket.items).forEach(function (id) { if (bucket.items[id] && bucket.items[id].active !== false) c += 1; });
      }
      return c;
    };
    Object.keys(STUDIO_MAP).forEach(function (k) {
      var fk = STUDIO_MAP[k].firmKey;
      if (!fk) return;
      var raw = null;
      try { raw = storage.getItem(fk); } catch (_) { raw = null; }
      if (!raw) return;
      var parsed = safeParseJson(raw);
      if (!parsed || typeof parsed !== 'object') return;
      var n = countBucket(parsed);
      if (parsed.groups && typeof parsed.groups === 'object' && !Array.isArray(parsed.groups)) {
        Object.keys(parsed.groups).forEach(function (gk) { n += countBucket(parsed.groups[gk]); });
      }
      if (n > 0) counts[fk] = n;
    });
    return counts;
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildWeeklyScheduleCsv(plan) {
    var p = plan || { title: 'Weekly Schedule', groups: [] };
    var lines = [['group', 'time', 'code_names', 'focus_words', 'mon', 'tue', 'wed', 'thu', 'fri'].join(',')];
    (p.groups || []).forEach(function (g) {
      var dayLabels = (g.days || []).slice(0, 5).map(function (tok) {
        var act = resolveCellAction(tok, g.learners, g.words, g.problems);
        return act ? act.label : '—';
      });
      lines.push([
        g.label, g.time || '', (g.learners || []).join('; '), (g.words || []).join('; ')
      ].concat(dayLabels).map(csvCell).join(','));
    });
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function slotCueForToken(token) {
    var key = cleanStr(token, 64).toLowerCase();
    if (!key || key === '-' || key === 'none' || key === 'off') return { cue: 'rest', badge: 'OFF' };
    if (key.indexOf('block:') === 0) return { cue: 'block', badge: 'BLK' };
    if (/^(?:math|place_value|number_line|area_model|time|word_problem|fractions|balance|ratio|coord|geom|data|math_check|manipulatives|visual_math)$/.test(key)) {
      return { cue: 'math', badge: 'MATH' };
    }
    return { cue: 'literacy', badge: 'LIT' };
  }

  function prefersReducedMotion(win) {
    var w = win || (typeof window !== 'undefined' ? window : null);
    try {
      return !!(w && typeof w.matchMedia === 'function' && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function buildWeeklyScheduleHtml(plan, opts) {
    var p = plan || { title: 'Weekly Small-Group Rotation', groups: [] };
    var o = opts || {};
    var cvdOn = !!o.cvdPalette;
    var bodyRows = (p.groups || []).map(function (g) {
      var cells = (g.days || []).slice(0, 5).map(function (tok) {
        var act = resolveCellAction(tok, g.learners, g.words, g.problems);
        var sc = slotCueForToken(tok);
        return '<td data-cvd-cue="' + escHtml(sc.cue) + '">' + (act ? ('<span class="cue">[' + escHtml(sc.badge) + ']</span> <strong>' + escHtml(act.label) + '</strong><br><span class="chk">&#9744; Done</span>') : '<span class="sub">—</span>') + '</td>';
      }).join('');
      return '<tr><td><strong>' + escHtml(g.label) + '</strong>' +
        (g.time ? ('<br><span class="sub">' + escHtml(g.time) + '</span>') : '') +
        '<br><span class="codes">' + escHtml((g.learners || []).join(', ')) + '</span>' +
        (g.words && g.words.length ? ('<br><span class="sub">Words: ' + escHtml(g.words.join(', ')) + '</span>') : '') +
        '</td>' + cells + '</tr>';
    }).join('\n');

    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00;--cvd-sky:#56B4E9}' +
        'th{background:#E6F2FA;border-bottom:2.5px solid var(--cvd-blue)}.codes{color:var(--cvd-blue)}' +
        'td[data-cvd-cue="math"]{border-left:4px solid var(--cvd-blue)}td[data-cvd-cue="literacy"]{border-left:4px solid var(--cvd-green)}' +
        'td[data-cvd-cue="block"]{border-left:4px dashed var(--cvd-vermillion)}.cue{font-weight:700;font-size:.76rem;color:var(--cvd-blue)}'
      : '.cue{font-weight:700;font-size:.76rem;color:#333}';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(p.title) + '</title>\n' +
      '<style>:root{color-scheme:light}@page{size:landscape;margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:16px auto;max-width:1040px;line-height:1.38}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1.5px solid #333;padding:8px;text-align:left;vertical-align:top;font-size:.9rem}' +
      'th{background:#eef3f1}.sub{font-size:.8rem;color:#333}.codes{font-size:.82rem;font-weight:700;color:#124e45}.chk{font-size:.8rem;color:#333}' +
      cvdCss +
      ':focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){th,td{border-color:CanvasText}}' +
      '@media print{body{margin:0;color:#000;background:#fff}.meta,.sub,.codes,.chk,.cue{color:#000}th{background:#fff;color:#000}th,td{border-color:#000}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(p.title) + '</h1>\n' +
      '<p class="meta"><strong>Generated:</strong> ' + escHtml(todayIso(o.now)) + ' &nbsp;|&nbsp; Sub-ready small-group intervention schedule · Code names only · Zero AI · Zero scripts.</p>\n' +
      '<table aria-label="Weekly small-group intervention schedule"><thead><tr><th scope="col">Small Group &amp; Code Names</th><th scope="col">Monday</th><th scope="col">Tuesday</th><th scope="col">Wednesday</th><th scope="col">Thursday</th><th scope="col">Friday</th></tr></thead><tbody>\n' +
      bodyRows + '\n</tbody></table>\n' +
      '<p class="meta">AlloFlow Packets · Open <code>packets-week-planner.html</code> or <code>packets-lesson-block.html</code> to launch any day’s studio live.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function buildWeeklyScheduleDocx(plan, opts) {
    var o = opts || {};
    var docxLib = o.docxLib || (root && root.AlloPacketDocx);
    if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function') return null;
    var p = plan && Array.isArray(plan.groups) ? plan : buildWeekPlanObject(plan);
    var groups = Array.isArray(p.groups) ? p.groups : [];
    var title = String(p.title || 'Weekly Small-Group Rotation').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120) || 'Weekly Small-Group Rotation';
    var rows = groups.map(function (g) {
      var wordText = Array.isArray(g.words) ? g.words.filter(Boolean).join(', ') : cleanStr(g.words, 160);
      var focusList = wordText || (Array.isArray(g.problems) && g.problems.length ? g.problems.filter(Boolean).join(', ') : '');
      var info = g.label + ' (' + g.learners.join(', ') + ')' + (focusList ? (' \u00b7 Focus: ' + focusList) : '');
      var cells = [info, g.time || '\u2014'];
      for (var d = 0; d < 5; d++) {
        var act = resolveCellAction(g.days[d], g.learners, g.words, g.problems);
        cells.push(act ? act.label : '\u2014');
      }
      return cells;
    });
    return docxLib.buildGeneralHandoutDocx({
      title: title,
      subtitle: 'Monday–Friday Small-Group Intervention Rotation · Code Names Only · Zero AI',
      directions: 'Substitute / Teacher Binder Reference — each cell names the daily AlloFlow Packets studio or timed Lesson Block.',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact',
      sections: [{
        type: 'table',
        heading: 'Weekly Small-Group Rotation (' + groups.length + (groups.length === 1 ? ' group)' : ' groups)'),
        columns: ['Group & Code Names', 'Time', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        rows: rows
      }]
    }, {
      filename: 'Packets-weekly-schedule-' + todayIso(opts && opts.now) + '.docx',
      hideHeaderFields: true,
      answerKeyOn: false,
      density: 'compact'
    });
  }

  function cleanQuizText(v, maxLen) {
    return String(v == null ? '' : v).replace(/[\r\n\t|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen || 140);
  }

  function buildWeeklyExitTicketHref(plan) {
    var p = plan && Array.isArray(plan.groups) ? plan : buildWeekPlanObject('Weekly Small-Group Rotation', []);
    var baseTitle = cleanQuizText(p.title || 'Weekly Small-Group Rotation', 96) || 'Weekly Small-Group Rotation';
    var quizTitle = cleanQuizText(baseTitle + ' — Weekly Exit Ticket', 120);
    var words = [];
    var seenW = Object.create(null);
    p.groups.forEach(function (g) {
      (Array.isArray(g.words) ? g.words : []).forEach(function (w) {
        var cw = cleanQuizText(w, 48);
        var k = cw.toLowerCase();
        if (cw && !seenW[k] && words.length < 6) {
          seenW[k] = true;
          words.push(cw);
        }
      });
    });
    var lines = [];
    if (words.length) {
      words.forEach(function (w) {
        lines.push('Use or explain this week\'s focus word "' + w + '" in your own words.');
      });
    } else {
      p.groups.slice(0, 4).forEach(function (g) {
        var active = (Array.isArray(g.days) ? g.days : []).map(function (code) {
          var act = resolveCellAction(code, g.learners, g.words, g.problems);
          return act ? act.label : '';
        }).filter(Boolean);
        var unique = active.filter(function (v, idx) { return active.indexOf(v) === idx; }).slice(0, 2);
        var focus = unique.length ? unique.join(' & ') : 'Small-Group Practice';
        lines.push('Exit check (' + cleanQuizText(g.label, 60) + ' — ' + cleanQuizText(focus, 80) + '): Show one example or strategy you practiced this week.');
      });
    }
    lines.push('How ready do you feel after ' + baseTitle + '? | *Ready to practice independently | Almost ready — 1 more warm-up | Want another small-group turn');
    var params = new URLSearchParams();
    params.set('form-title', quizTitle);
    params.set('form-lines', lines.join('\n'));
    return 'packets-quiz-export.html#' + params.toString();
  }

  function buildWeeklySubBinderZip(plan, opts) {
    var o = opts || {};
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;
    var p = plan && Array.isArray(plan.groups) ? plan : buildWeekPlanObject('Weekly Small-Group Rotation', []);
    if (!p.groups.length) return null;
    var dateStr = todayIso(o.now);
    var scheduleHtml = buildWeeklyScheduleHtml(p, { now: o.now });
    var scheduleDocx = buildWeeklyScheduleDocx(p, { docxLib: o.docxLib, now: o.now });
    var familyHtml = buildWeeklyFamilyNotesHtml(p, {
      homeLang: o.homeLang || '',
      stationBilingual: o.stationBilingual,
      familyNoteApi: o.familyNoteApi,
      now: o.now
    });
    var csvText = buildWeeklyScheduleCsv(p);
    var jsonText = JSON.stringify(p, null, 2) + '\n';

    var readmeLines = [
      'AlloFlow Packets — Weekly Small-Group Sub Binder Kit',
      '====================================================',
      'Schedule:   ' + p.title,
      'Generated:  ' + dateStr,
      'Groups:     ' + p.groups.length + ' (code names only; zero student PII)',
      '',
      'Included files:',
      '  - 01-weekly-schedule-printable.html (Landscape print-ready Mon-Fri table)',
      (scheduleDocx && scheduleDocx.bytes ? '  - 02-weekly-schedule-editable.docx  (Editable Word / Google Docs binder table)' : ''),
      '  - 03-family-practice-notes.html     (2-up cut-apart family practice slips)',
      '  - 04-weekly-schedule-spreadsheet.csv (Formula-safe CSV for spreadsheets)',
      '  - 05-reusable-week-plan.json        (Re-open anytime in packets-week-planner.html)',
      '',
      'Small Groups:'
    ].filter(Boolean);
    p.groups.forEach(function (g) {
      readmeLines.push('  * ' + g.label + ' (' + g.time + ') · Code names: ' + g.learners.join(', ') + (g.words.length ? (' · Focus words: ' + g.words.join(', ')) : ''));
    });
    readmeLines.push('', 'Studio Shortcuts: Space next step | V visual scaffold | R reveal | G Got it / N Not yet | Z Undo | A+ Larger text | B/Esc Board mode', '');

    var zip = zipLib.create();
    var files = [];
    function addEntry(name, data) {
      zip.add(name, data);
      files.push(name);
    }
    addEntry('01-weekly-schedule-printable.html', scheduleHtml);
    if (scheduleDocx && scheduleDocx.bytes) addEntry('02-weekly-schedule-editable.docx', scheduleDocx.bytes);
    addEntry('03-family-practice-notes.html', familyHtml);
    addEntry('04-weekly-schedule-spreadsheet.csv', csvText);
    addEntry('05-reusable-week-plan.json', jsonText);
    addEntry('README-SUB-TEACHER.txt', readmeLines.join('\n'));

    return {
      filename: 'Packets-weekly-sub-binder-' + dateStr + '.zip',
      parts: zip.finish(),
      files: files,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function downloadBlob(doc, win, fileName, text, mime) {
    var h = studioHelpers();
    var blobParts = Array.isArray(text) ? text : [text];
    if (h && typeof h.downloadBlob === 'function') {
      var payload = Array.isArray(text) && win && typeof win.Blob === 'function'
        ? new win.Blob(blobParts, { type: mime || 'text/plain;charset=utf-8' })
        : text;
      return h.downloadBlob(doc, win, fileName, payload, mime || 'text/plain;charset=utf-8', { revokeMs: 15000 });
    }
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob(blobParts, { type: mime || 'text/plain;charset=utf-8' })) : '';
    if (!url) return false;
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    var ok = false;
    try {
      doc.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, ok ? 15000 : 0);
    }
    return true;
  }

  function safeLocalStorage(win) {
    var h = studioHelpers();
    if (h && typeof h.safeLocalStorage === 'function') return h.safeLocalStorage(win);
    try { return win && win.localStorage ? win.localStorage : null; } catch (_) { return null; }
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length);
      ok = !!doc.execCommand('copy');
    } catch (_) {
      ok = false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    }
    return ok;
  }

  function copyTextOffline(doc, win, text, onOk, onFail) {
    var h = studioHelpers();
    var payload = String(text == null ? '' : text);
    if (h && typeof h.copyTextSafe === 'function') {
      h.copyTextSafe(payload, doc, win, { onOk: onOk, onFail: onFail });
      return;
    }
    var fallback = function () {
      if (copyTextViaTextarea(doc, payload)) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, fallback);
          return;
        }
      } catch (_) {}
    }
    fallback();
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('wk-rows')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('wk-preset');

    function ensureSrStatus() {
      var node = $('wk-sr-status');
      if (!node && doc.body) {
        node = doc.createElement('div');
        node.id = 'wk-sr-status';
        node.className = 'sr-only';
        var host = $('main') || doc.body;
        host.appendChild(node);
      }
      if (node) {
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
      }
      return node;
    }
    function announce(msg) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = String(msg == null ? '' : msg);
    }
    function setStatus(msg) {
      if ($('wk-status')) $('wk-status').textContent = String(msg == null ? '' : msg);
      announce(msg);
    }
    function wireRovingButtons(container, selector) {
      if (!container || !container.dataset || container.dataset.wkRovingWired === '1') return;
      container.dataset.wkRovingWired = '1';
      container.addEventListener('keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
        var k = ev.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
        if (list.length < 2) return;
        var idx = list.indexOf(doc.activeElement);
        if (idx < 0) return;
        ev.preventDefault();
        var next = idx;
        if (k === 'ArrowRight') next = (idx + 1) % list.length;
        else if (k === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = list.length - 1;
        if (list[next] && typeof list[next].focus === 'function') list[next].focus();
      });
    }
    ensureSrStatus();

    var cvdOn = !!(doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    function applyCvdPalette(on) {
      cvdOn = !!on;
      if (doc.documentElement) {
        if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('wk-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
        btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      }
    }
    function toggleCvdPalette() {
      applyCvdPalette(!cvdOn);
      announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }
    var toolbar = doc.querySelector('.wk-toolbar');
    if (toolbar && !$('wk-cvd-toggle')) {
      var cvdBtn = doc.createElement('button');
      cvdBtn.type = 'button';
      cvdBtn.className = 'btn';
      cvdBtn.id = 'wk-cvd-toggle';
      cvdBtn.setAttribute('data-cvd-toggle', '1');
      cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cvdBtn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      cvdBtn.addEventListener('click', toggleCvdPalette);
      toolbar.appendChild(cvdBtn);
    }
    if (toolbar) wireRovingButtons(toolbar, 'button');
    var boardActions = doc.querySelector('.wk-board-actions');
    if (boardActions) wireRovingButtons(boardActions, 'a, button');
    var setupActions = doc.querySelector('#wk-setup > .actions');
    if (setupActions) wireRovingButtons(setupActions, 'button');
    if ($('wk-roster-chips')) wireRovingButtons($('wk-roster-chips'), 'button[data-wk-code]');

    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom weekly schedule (edit below)';
    presetSel.appendChild(customOpt);

    function currentPlan() {
      return buildWeekPlanObject($('wk-title').value, parseWeekRows($('wk-rows').value));
    }

    function renderGrid(opts) {
      var plan = currentPlan();
      var groups = plan.groups;
      $('wk-rows-hint').textContent = groups.length
        ? (groups.length + (groups.length === 1 ? ' small group scheduled across Mon–Fri.' : ' small groups scheduled across Mon–Fri.'))
        : 'Add at least one group row using Group | Time | Code Names | Focus Words | Mon | Tue | Wed | Thu | Fri.';
      if ((!opts || !opts.skipEditorRender) && typeof renderRowsEditor === 'function') renderRowsEditor();

      var filterVal = $('wk-day-filter') ? $('wk-day-filter').value : 'all';
      var dayIndices = filterVal === 'all' ? [0, 1, 2, 3, 4] : [Math.max(0, Math.min(4, Number(filterVal) || 0))];
      var jsDay = new Date().getDay(); // 1=Mon..5=Fri
      var todayCol = (jsDay >= 1 && jsDay <= 5) ? (jsDay - 1) : -1;
      var firmCounts = countWaitingFirmUps(safeLocalStorage(win));

      var wrap = $('wk-grid-wrap');
      wrap.replaceChildren();
      if (!groups.length) return;

      var table = doc.createElement('table');
      table.className = 'wk-table';
      table.setAttribute('aria-label', 'Weekly small-group lesson schedule');
      var thead = doc.createElement('thead');
      var hRow = doc.createElement('tr');
      var thG = doc.createElement('th');
      thG.scope = 'col';
      thG.textContent = 'Small Group & Code Names';
      hRow.appendChild(thG);

      dayIndices.forEach(function (di) {
        var th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = DAYS[di] + (di === todayCol ? ' (Today)' : '');
        th.setAttribute('data-cvd-cue', di === todayCol ? 'today' : 'day');
        if (di === todayCol) th.className = 'wk-today-col';
        hRow.appendChild(th);
      });
      thead.appendChild(hRow);
      table.appendChild(thead);

      var tbody = doc.createElement('tbody');
      groups.forEach(function (g) {
        var tr = doc.createElement('tr');
        var tdG = doc.createElement('td');
        tdG.className = 'wk-group-cell';
        var st = doc.createElement('strong'); st.textContent = g.label;
        tdG.appendChild(st);
        if (g.time) {
          var tm = doc.createElement('span'); tm.className = 'wk-group-time'; tm.textContent = g.time;
          tdG.appendChild(tm);
        }
        var cd = doc.createElement('span'); cd.className = 'wk-group-codes'; cd.textContent = g.learners.join(', ');
        tdG.appendChild(cd);
        tr.appendChild(tdG);

        dayIndices.forEach(function (di) {
          var td = doc.createElement('td');
          var act = resolveCellAction(g.days[di], g.learners, g.words, g.problems);
          var sc = slotCueForToken(g.days[di]);
          td.setAttribute('data-cvd-cue', sc.cue);
          td.setAttribute('data-wk-slot-cue', sc.badge);
          if (!act) {
            var rest = doc.createElement('span'); rest.className = 'wk-cell-rest'; rest.textContent = '—';
            rest.setAttribute('data-cvd-cue', 'rest');
            td.appendChild(rest);
          } else {
            var a = doc.createElement('a');
            a.className = 'wk-cell-link';
            a.href = act.href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.setAttribute('data-cvd-cue', sc.cue);
            a.setAttribute('data-wk-slot-cue', sc.badge);
            a.textContent = act.label;
            td.appendChild(a);
            if (act.firmKey && firmCounts[act.firmKey]) {
              var br = doc.createElement('br');
              var pill = doc.createElement('span');
              pill.className = 'wk-firmup-pill';
              pill.setAttribute('data-cvd-cue', 'firmup');
              pill.textContent = firmCounts[act.firmKey] + ' firm-up waiting';
              td.appendChild(br);
              td.appendChild(pill);
            }
          }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);

      var launchBtn = $('wk-launch-day-block');
      if (launchBtn) {
        var targetDay = filterVal === 'all' ? (todayCol >= 0 ? todayCol : 0) : dayIndices[0];
        var dayBlock = buildDayBlockHref(plan, targetDay);
        launchBtn.setAttribute('href', dayBlock.href);
        launchBtn.textContent = dayBlock.stepCount
          ? ('Launch ' + dayBlock.dayLabel + ' rotation in Lesson Block (' + dayBlock.stepCount + (dayBlock.stepCount === 1 ? ' group)' : ' groups)'))
          : ('Open Lesson Block Runner');
      }
      var quizBtn = $('wk-build-quiz');
      if (quizBtn) {
        quizBtn.setAttribute('href', buildWeeklyExitTicketHref(plan));
      }
    }

    // Populate Quick-Add Mon-Fri studio dropdowns
    var QUICK_CHOICES = [
      ['-', 'Off / Independent (-)']
    ].concat(Object.keys(STUDIO_MAP).map(function (k) { return [k, STUDIO_MAP[k].label]; })).concat([
      ['block:literacy_k3_20', 'Lesson Block: 20m K-3 Literacy'],
      ['block:literacy_upper_20', 'Lesson Block: 20m Upper Literacy'],
      ['block:morphology_upper_20', 'Lesson Block: 20m Morphology & Vocab'],
      ['block:math_schema_20', 'Lesson Block: 20m Math & Schemas'],
      ['block:fractions_mastery_20', 'Lesson Block: 20m Fractions'],
      ['block:algebra_balance_20', 'Lesson Block: 20m Algebra Balance'],
      ['block:secondary_math_20', 'Lesson Block: 20m Grades 6–12 Math'],
      ['block:rapid_firmup_10', 'Lesson Block: 10m Rapid Firm-Up']
    ]);
    for (var diOpt = 0; diOpt < 5; diOpt++) {
      var selDay = $('wk-add-d' + diOpt);
      if (!selDay) continue;
      QUICK_CHOICES.forEach(function (pair) {
        var opt = doc.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        selDay.appendChild(opt);
      });
    }

    function commitEditorGroups(groups, opts) {
      var list = (Array.isArray(groups) ? groups : []).slice(0, MAX_GROUPS);
      presetSel.value = '__custom__';
      $('wk-rows').value = formatWeekRows(list);
      renderGrid({ skipEditorRender: !!(opts && opts.skipEditorRender) });
    }

    function renderRowsEditor() {
      var host = $('wk-rows-editor');
      if (!host) return;
      var groups = parseWeekRows($('wk-rows').value);
      host.replaceChildren();
      if (!groups.length) {
        var empty = doc.createElement('p');
        empty.className = 'hint';
        empty.textContent = 'No small groups yet. Press + Add group or choose a template above.';
        host.appendChild(empty);
        return;
      }
      var choiceKeys = QUICK_CHOICES.map(function (p) { return p[0]; });
      groups.forEach(function (g, idx) {
        var card = doc.createElement('div');
        card.className = 'wk-group-edit-card';
        card.setAttribute('data-wk-group-idx', String(idx));
        card.setAttribute('data-cvd-cue', 'group-row');

        var head = doc.createElement('div');
        head.className = 'wk-group-edit-head';
        var titleSt = doc.createElement('strong');
        titleSt.textContent = g.label || ('Group ' + (idx + 1));
        head.appendChild(titleSt);

        var actions = doc.createElement('div');
        actions.className = 'wk-group-edit-actions';
        var upBtn = doc.createElement('button');
        upBtn.type = 'button'; upBtn.className = 'btn btn-small'; upBtn.textContent = 'Up';
        upBtn.setAttribute('aria-label', 'Move group ' + (idx + 1) + ' up');
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (idx <= 0 || idx >= cur.length) return;
          var tmp = cur[idx - 1]; cur[idx - 1] = cur[idx]; cur[idx] = tmp;
          commitEditorGroups(cur);
        });
        var dnBtn = doc.createElement('button');
        dnBtn.type = 'button'; dnBtn.className = 'btn btn-small'; dnBtn.textContent = 'Down';
        dnBtn.setAttribute('aria-label', 'Move group ' + (idx + 1) + ' down');
        dnBtn.disabled = idx >= groups.length - 1;
        dnBtn.addEventListener('click', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (idx < 0 || idx + 1 >= cur.length) return;
          var tmp = cur[idx + 1]; cur[idx + 1] = cur[idx]; cur[idx] = tmp;
          commitEditorGroups(cur);
        });
        var rmBtn = doc.createElement('button');
        rmBtn.type = 'button'; rmBtn.className = 'btn btn-small'; rmBtn.textContent = 'Remove';
        rmBtn.setAttribute('aria-label', 'Remove group ' + (idx + 1));
        rmBtn.addEventListener('click', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (idx < 0 || idx >= cur.length) return;
          cur.splice(idx, 1);
          commitEditorGroups(cur);
        });
        actions.appendChild(upBtn); actions.appendChild(dnBtn); actions.appendChild(rmBtn);
        head.appendChild(actions);
        card.appendChild(head);

        function makeField(labelText, el, key) {
          var wrap = doc.createElement('div');
          wrap.className = 'field';
          var lbl = doc.createElement('label');
          lbl.textContent = labelText;
          var id = 'wk-g-' + idx + '-' + key;
          el.id = id;
          lbl.setAttribute('for', id);
          el.setAttribute('data-wk-field', key);
          wrap.appendChild(lbl);
          wrap.appendChild(el);
          return wrap;
        }

        var metaGrid = doc.createElement('div');
        metaGrid.className = 'wk-add-grid';

        var lblInp = doc.createElement('input');
        lblInp.type = 'text'; lblInp.maxLength = 80; lblInp.value = g.label;
        lblInp.addEventListener('input', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (!cur[idx]) return;
          cur[idx].label = lblInp.value.replace(/\|/g, '-').trim() || ('Group ' + (idx + 1));
          titleSt.textContent = cur[idx].label;
          commitEditorGroups(cur, { skipEditorRender: true });
        });

        var timeInp = doc.createElement('input');
        timeInp.type = 'text'; timeInp.maxLength = 40; timeInp.value = g.time;
        timeInp.addEventListener('input', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (!cur[idx]) return;
          cur[idx].time = timeInp.value.replace(/\|/g, '-').trim();
          commitEditorGroups(cur, { skipEditorRender: true });
        });

        var codesInp = doc.createElement('input');
        codesInp.type = 'text'; codesInp.maxLength = 160; codesInp.spellcheck = false;
        codesInp.value = (g.learners || []).join(', ');
        codesInp.addEventListener('input', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (!cur[idx]) return;
          cur[idx].learners = parseLearners(codesInp.value);
          commitEditorGroups(cur, { skipEditorRender: true });
        });

        var wordsInp = doc.createElement('input');
        wordsInp.type = 'text'; wordsInp.maxLength = 160;
        wordsInp.value = (g.words || []).join(', ');
        wordsInp.addEventListener('input', function () {
          var cur = parseWeekRows($('wk-rows').value);
          if (!cur[idx]) return;
          cur[idx].words = parseWords(wordsInp.value);
          cur[idx].problems = extractMathProblems(cur[idx].words);
          commitEditorGroups(cur, { skipEditorRender: true });
        });

        metaGrid.appendChild(makeField('Group name', lblInp, 'label'));
        metaGrid.appendChild(makeField('Time slot', timeInp, 'time'));
        metaGrid.appendChild(makeField('Code names', codesInp, 'codes'));
        metaGrid.appendChild(makeField('Focus words', wordsInp, 'words'));
        card.appendChild(metaGrid);

        var dayGrid = doc.createElement('div');
        dayGrid.className = 'wk-day-selects';
        DAYS.forEach(function (dayLabel, di) {
          var sel = doc.createElement('select');
          var val = (g.days && g.days[di]) || '-';
          QUICK_CHOICES.forEach(function (pair) {
            var opt = doc.createElement('option');
            opt.value = pair[0];
            opt.textContent = pair[1];
            sel.appendChild(opt);
          });
          if (val && choiceKeys.indexOf(val) < 0) {
            var custom = doc.createElement('option');
            custom.value = val;
            custom.textContent = 'Custom: ' + val;
            sel.appendChild(custom);
          }
          sel.value = val;
          sel.addEventListener('change', function () {
            var cur = parseWeekRows($('wk-rows').value);
            if (!cur[idx]) return;
            cur[idx].days = cur[idx].days ? cur[idx].days.slice(0, 5) : ['-', '-', '-', '-', '-'];
            cur[idx].days[di] = sel.value;
            commitEditorGroups(cur, { skipEditorRender: true });
          });
          dayGrid.appendChild(makeField(dayLabel, sel, 'd' + di));
        });
        card.appendChild(dayGrid);
        host.appendChild(card);
      });
    }

    if ($('wk-add-empty-group')) {
      $('wk-add-empty-group').addEventListener('click', function () {
        var cur = parseWeekRows($('wk-rows').value);
        if (cur.length >= MAX_GROUPS) {
          $('wk-status').textContent = 'Schedule already has the maximum ' + MAX_GROUPS + ' small groups. Edit or remove a group to add another.';
          return;
        }
        cur.push({
          label: 'Group ' + (cur.length + 1),
          time: '',
          learners: ['SmallGroup'],
          words: [],
          days: ['-', '-', '-', '-', '-']
        });
        commitEditorGroups(cur);
        $('wk-status').textContent = 'Added Group ' + cur.length + ' to your Mon–Fri rotation.';
      });
    }
    if ($('wk-add-btn')) {
      $('wk-add-btn').addEventListener('click', function () {
        var curGroups = parseWeekRows($('wk-rows').value);
        if (curGroups.length >= MAX_GROUPS) {
          $('wk-status').textContent = 'Schedule already has the maximum ' + MAX_GROUPS + ' small groups. Edit or remove a line below to add another.';
          return;
        }
        var rowLine = formatGroupRowFromFields({
          label: $('wk-add-label') ? $('wk-add-label').value : '',
          time: $('wk-add-time') ? $('wk-add-time').value : '',
          learners: $('wk-add-codes') ? $('wk-add-codes').value : '',
          words: $('wk-add-words') ? $('wk-add-words').value : '',
          days: [0, 1, 2, 3, 4].map(function (idx) { return $('wk-add-d' + idx) ? $('wk-add-d' + idx).value : '-'; })
        });
        if (!rowLine) {
          $('wk-status').textContent = 'Enter a group name (e.g., Group D · Fractions) first.';
          return;
        }
        var existing = $('wk-rows').value.trim();
        $('wk-rows').value = existing ? (existing + '\n' + rowLine) : rowLine;
        presetSel.value = '__custom__';
        if ($('wk-add-label')) $('wk-add-label').value = '';
        if ($('wk-add-time')) $('wk-add-time').value = '';
        if ($('wk-add-codes')) $('wk-add-codes').value = '';
        if ($('wk-add-words')) $('wk-add-words').value = '';
        if (typeof syncWkRosterChips === 'function') syncWkRosterChips();
        renderGrid();
        $('wk-status').textContent = 'Added group to your Mon–Fri rotation.';
      });
      ['wk-add-label', 'wk-add-time', 'wk-add-codes', 'wk-add-words'].forEach(function (id) {
        var inp = $(id);
        if (!inp) return;
        inp.addEventListener('keydown', function (ev) {
          if (ev.key !== 'Enter' || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
          ev.preventDefault();
          $('wk-add-btn').click();
        });
      });
    }

    var wkRosterCodes = [];
    function syncWkRosterChips() {
      var tray = $('wk-roster-chips');
      if (!tray) return;
      var active = parseLearners($('wk-add-codes') ? $('wk-add-codes').value : '').filter(function (c) { return c !== 'SmallGroup'; });
      Array.prototype.forEach.call(tray.querySelectorAll('button[data-wk-code]'), function (btn) {
        var code = btn.getAttribute('data-wk-code');
        btn.setAttribute('aria-pressed', String(active.indexOf(code) >= 0));
      });
    }
    function renderWkRosterChips() {
      var tray = $('wk-roster-chips');
      if (!tray) return;
      tray.replaceChildren();
      if (!wkRosterCodes.length) { tray.hidden = true; return; }
      wkRosterCodes.forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'wk-roster-chip';
        btn.setAttribute('data-wk-code', code);
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = code;
        btn.addEventListener('click', function () {
          var box = $('wk-add-codes');
          if (!box) return;
          var cur = parseLearners(box.value).filter(function (c) { return c !== 'SmallGroup'; });
          var pos = cur.indexOf(code);
          if (pos >= 0) cur.splice(pos, 1);
          else if (cur.length < 6) cur.push(code);
          else { $('wk-status').textContent = 'Each small group holds up to 6 code names.'; return; }
          box.value = cur.join(', ');
          syncWkRosterChips();
        });
        tray.appendChild(btn);
      });
      tray.hidden = false;
      syncWkRosterChips();
    }
    if ($('wk-import-roster') && $('wk-roster-file')) {
      $('wk-import-roster').addEventListener('click', function () { $('wk-roster-file').click(); });
      $('wk-roster-file').addEventListener('change', function () {
        var f = $('wk-roster-file').files && $('wk-roster-file').files[0];
        $('wk-roster-file').value = '';
        if (!f) return;
        if (f.size > 2 * 1024 * 1024) { $('wk-status').textContent = 'Choose a roster file up to 2 MB.'; return; }
        f.text().then(function (txt) {
          var res = extractCodeNamesFromRoster(txt);
          if (!res.ok) { $('wk-status').textContent = res.error; return; }
          wkRosterCodes = res.codes;
          renderWkRosterChips();
          $('wk-status').textContent = 'Loaded ' + res.codes.length + ' code name(s) from ' + f.name + '. Click chips to add students to a small group.';
        }, function () { $('wk-status').textContent = 'Could not read that roster file.'; });
      });
    }
    if ($('wk-add-codes')) $('wk-add-codes').addEventListener('input', syncWkRosterChips);

    var famLangSel = $('wk-family-lang');
    if (famLangSel && win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        famLangSel.appendChild(opt);
      });
    }
    if ($('wk-print-family-notes')) {
      $('wk-print-family-notes').addEventListener('click', function () {
        var plan = currentPlan();
        if (!plan.groups.length) { $('wk-status').textContent = 'Add at least one group row first.'; return; }
        var lang = famLangSel ? String(famLangSel.value || '') : '';
        var html = buildWeeklyFamilyNotesHtml(plan, {
          homeLang: lang,
          stationBilingual: win.AlloPacketStationBilingual,
          familyNoteApi: win.AlloPacketFamilyNote
        });
        var name = 'Packets-weekly-family-notes-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('wk-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slips for ' + plan.groups.length + ' group(s)).';
      });
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      $('wk-title').value = found.title;
      $('wk-rows').value = found.rows.join('\n');
      renderGrid();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded rotation template: ' + (presetSel.selectedOptions && presetSel.selectedOptions[0] ? presetSel.selectedOptions[0].textContent : presetSel.value) + '.');
      }
    });
    $('wk-rows').addEventListener('input', function () { presetSel.value = '__custom__'; renderGrid(); });
    $('wk-title').addEventListener('input', renderGrid);
    if ($('wk-day-filter')) {
      $('wk-day-filter').addEventListener('change', function () {
        renderGrid();
        var sel = $('wk-day-filter');
        var lbl = sel.selectedOptions && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : sel.value;
        announce('Showing schedule view: ' + lbl + '.');
      });
    }

    $('wk-print-grid').addEventListener('click', function () {
      var plan = currentPlan();
      if (!plan.groups.length) { setStatus('Add at least one group row first.'); return; }
      var name = 'Packets-weekly-schedule-' + todayIso() + '.html';
      downloadBlob(doc, win, name, buildWeeklyScheduleHtml(plan, { cvdPalette: cvdOn }), 'text/html;charset=utf-8');
      setStatus('Downloaded ' + name + ' (landscape printable Mon–Fri schedule).');
    });
    if ($('wk-copy-text')) {
      $('wk-copy-text').addEventListener('click', function () {
        var plan = currentPlan();
        var txt = buildWeeklyScheduleText(plan);
        if (!txt) { setStatus('Add at least one group row first.'); return; }
        var fallback = function () {
          var name = 'Packets-weekly-rotation-' + todayIso() + '.txt';
          downloadBlob(doc, win, name, txt + '\n', 'text/plain;charset=utf-8');
          setStatus('Downloaded ' + name + ' (code names only).');
        };
        copyTextOffline(doc, win, txt, function () {
          setStatus('Copied weekly rotation summary (code names only).');
        }, fallback);
      });
    }
    if ($('wk-export-docx')) {
      $('wk-export-docx').addEventListener('click', function () {
        var plan = currentPlan();
        if (!plan.groups.length) { setStatus('Add at least one group row first.'); return; }
        var res = buildWeeklyScheduleDocx(plan, { docxLib: win.AlloPacketDocx });
        if (!res || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(res, win, doc)) {
          setStatus('Word (.docx) export is unavailable in this browser.');
          return;
        }
        setStatus('Downloaded ' + res.filename + ' (editable Word weekly small-group schedule).');
      });
    }
    if ($('wk-export-zip')) {
      $('wk-export-zip').addEventListener('click', function () {
        var plan = currentPlan();
        if (!plan.groups.length) { setStatus('Add at least one group row first.'); return; }
        var lang = famLangSel ? String(famLangSel.value || '') : '';
        var kit = buildWeeklySubBinderZip(plan, {
          homeLang: lang,
          zipLib: win.AlloPacketZip,
          docxLib: win.AlloPacketDocx,
          stationBilingual: win.AlloPacketStationBilingual,
          familyNoteApi: win.AlloPacketFamilyNote
        });
        if (!kit) { setStatus('Weekly Sub Binder (.zip) export is unavailable in this browser.'); return; }
        downloadBlob(doc, win, kit.filename, kit.parts, 'application/zip');
        setStatus('Downloaded ' + kit.filename + ' (' + kit.count + ' files: printable schedule, editable Word .docx, family notes, CSV, JSON backup & sub README).');
      });
    }
    $('wk-export-csv').addEventListener('click', function () {
      var plan = currentPlan();
      if (!plan.groups.length) { setStatus('Add at least one group row first.'); return; }
      var name = 'Packets-weekly-schedule-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, buildWeeklyScheduleCsv(plan), 'text/csv;charset=utf-8');
      setStatus('Saved ' + name + '.');
    });
    $('wk-save-json').addEventListener('click', function () {
      var plan = currentPlan();
      var name = 'Packets-weekly-rotation-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(plan, null, 2) + '\n', 'application/json;charset=utf-8');
      setStatus('Saved ' + name + '.');
    });
    $('wk-load-json').addEventListener('click', function () { $('wk-json-file').click(); });
    $('wk-json-file').addEventListener('change', function () {
      var f = $('wk-json-file').files && $('wk-json-file').files[0];
      $('wk-json-file').value = '';
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { setStatus('Choose a schedule file up to 2 MB.'); return; }
      f.text().then(function (txt) {
        var res = parseWeekPlanFile(txt);
        if (!res.ok) { setStatus(res.error); return; }
        presetSel.value = '__custom__';
        $('wk-title').value = res.plan.title;
        $('wk-rows').value = formatWeekRows(res.plan.groups);
        renderGrid();
        setStatus('Loaded "' + res.plan.title + '" (' + res.plan.groups.length + ' groups).');
      }, function () { setStatus('Could not read that schedule file.'); });
    });

    if ($('wk-text-size')) {
      $('wk-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('wk-text-lg');
        $('wk-text-size').setAttribute('aria-pressed', String(on));
        $('wk-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }
    if ($('wk-board-toggle')) {
      $('wk-board-toggle').addEventListener('click', function () {
        var on = doc.body.classList.toggle('wk-board-mode');
        $('wk-board-toggle').setAttribute('aria-pressed', String(on));
        announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
      });
    }
    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape') {
        if (doc.body.classList.contains('wk-board-mode')) {
          ev.preventDefault();
          $('wk-board-toggle').click();
          if ($('wk-board-toggle').focus) try { $('wk-board-toggle').focus(); } catch (_) {}
          return;
        }
        var openFold = doc.querySelector('details[open]');
        if (openFold) {
          ev.preventDefault();
          openFold.open = false;
          var sum = openFold.querySelector('summary');
          if (sum && sum.focus) try { sum.focus(); } catch (_) {}
          announce('Closed expanded details panel.');
          return;
        }
      }
      if ($('wk-disable-shortcuts') && $('wk-disable-shortcuts').checked) return;
      if (k === 'b') { ev.preventDefault(); $('wk-board-toggle').click(); }
      else if (k === 'c') { ev.preventDefault(); toggleCvdPalette(); }
    });

    var rawWkHash = win && win.location ? String(win.location.hash || '') : '';
    var incoming = parseIncomingWeekHash(rawWkHash);
    if (incoming && incoming.groups.length) {
      presetSel.value = '__custom__';
      $('wk-title').value = incoming.title;
      $('wk-rows').value = formatWeekRows(incoming.groups);
      var prefillLearners = (incoming.incomingLearners && incoming.incomingLearners.length)
        ? incoming.incomingLearners
        : ((incoming.groups[0] && Array.isArray(incoming.groups[0].learners))
          ? incoming.groups[0].learners.filter(function (c) { return c && c !== 'SmallGroup'; })
          : []);
      if (prefillLearners.length && $('wk-add-codes') && !String($('wk-add-codes').value || '').trim()) {
        $('wk-add-codes').value = prefillLearners.join(', ');
      }
      var prefillWords = (incoming.incomingWords && incoming.incomingWords.length)
        ? incoming.incomingWords
        : ((incoming.groups[0] && Array.isArray(incoming.groups[0].words)) ? incoming.groups[0].words : []);
      if (prefillWords.length && $('wk-add-words') && !String($('wk-add-words').value || '').trim()) {
        $('wk-add-words').value = prefillWords.join(', ');
      }
      renderGrid();
      $('wk-status').textContent = 'Loaded "' + incoming.title + '" (' + incoming.groups.length + (incoming.groups.length === 1 ? ' small group' : ' small groups') + ', code names only).';
      if (win && win.history && typeof win.history.replaceState === 'function' && win.location && win.location.href) {
        try { win.history.replaceState(null, '', win.location.href.split('#')[0]); } catch (_) {}
      }
    } else {
      applyPreset(PRESETS[0].id);
    }

    // Optional 3-step Pathway Triage (graceful no-op if module absent)
    var wkTriageFold = $('wk-triage-fold');
    var wkTriageHost = $('wk-triage-host');
    var triageApi = win && win.AlloPacketDiTriage;
    var wkTriageInit = (triageApi && typeof triageApi.parseTriageHash === 'function') ? triageApi.parseTriageHash(rawWkHash) : null;
    if (wkTriageHost && triageApi && typeof triageApi.mountTriageTree === 'function') {
      if (wkTriageInit && wkTriageInit.isTriage) {
        if (wkTriageFold) wkTriageFold.open = true;
        if (wkTriageInit.learners && wkTriageInit.learners.length && $('wk-add-codes') && !String($('wk-add-codes').value || '').trim()) {
          $('wk-add-codes').value = wkTriageInit.learners.join(', ');
        }
        if (wkTriageInit.words && wkTriageInit.words.length && $('wk-add-words') && !String($('wk-add-words').value || '').trim()) {
          $('wk-add-words').value = wkTriageInit.words.join(', ');
        }
        if (win && win.history && typeof win.history.replaceState === 'function' && win.location && /learners=|words=/i.test(rawWkHash)) {
          try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
        }
      } else if (wkTriageFold && rawWkHash.toLowerCase() === '#triage') {
        wkTriageFold.open = true;
      }
      triageApi.mountTriageTree(wkTriageHost, {
        mode: 'week',
        defaultIntensity: 'week-5day',
        initialSelection: wkTriageInit && wkTriageInit.isTriage ? wkTriageInit : null,
        getLearners: function () { return $('wk-add-codes') ? $('wk-add-codes').value : ''; },
        getWords: function () { return $('wk-add-words') ? $('wk-add-words').value : ''; },
        onApplyWeek: function (rec) {
          if (!rec || !Array.isArray(rec.weekDays)) return false;
          var cur = parseWeekRows($('wk-rows').value);
          if (cur.length >= MAX_GROUPS) {
            if ($('wk-status')) {
              $('wk-status').textContent = 'Schedule already has the maximum ' + MAX_GROUPS + ' small groups. Edit or remove a group to add this pathway.';
            }
            return false;
          }
          var codes = $('wk-add-codes') ? parseLearners($('wk-add-codes').value) : ['SmallGroup'];
          var rawWords = $('wk-add-words') ? String($('wk-add-words').value || '').trim() : '';
          var words = rawWords ? parseWords(rawWords) : (Array.isArray(rec.suggestedWords) ? rec.suggestedWords.slice() : []);
          var newGroup = {
            label: cleanStr(rec.groupLabel || rec.title || ('Group ' + (cur.length + 1)), 80),
            time: $('wk-add-time') ? cleanStr($('wk-add-time').value, 40) : '',
            learners: codes,
            words: words,
            days: rec.weekDays.slice(0, 5)
          };
          cur.push(newGroup);
          commitEditorGroups(cur);
          if ($('wk-status')) {
            $('wk-status').textContent = 'Added "' + newGroup.label + '" (Mon–Fri) from Pathway Triage.';
          }
          var newCard = doc.querySelector('.wk-group-edit-card[data-wk-group-idx="' + (cur.length - 1) + '"] [data-wk-field="label"]');
          if (newCard) {
            if (typeof newCard.scrollIntoView === 'function') {
              try { newCard.scrollIntoView({ behavior: prefersReducedMotion(win) ? 'auto' : 'smooth', block: 'center' }); } catch (_) {}
            }
            if (typeof newCard.focus === 'function') {
              try { newCard.focus(); } catch (_) {}
            }
          }
          return true;
        }
      });
    }
  }

  function studioKeyForMathFocus(focusHint) {
    var s = String(focusHint || '').toLowerCase();
    if (/data|median|mean|iqr|box.?plot|dot.?plot|probab|outlier|stat/.test(s)) return 'data';
    if (/coord|slope|linear|intercept|system|graph|quadrant/.test(s)) return 'coord';
    if (/ratio|rate|proport|percent|pct_base|double.?number|scale/.test(s)) return 'ratio';
    if (/geom|area_perim|pythag|angle|volume|prism|cyl|triangle/.test(s)) return 'geom';
    if (/balance|equation|inverse|one_side|distribut|inequal|alg/.test(s)) return 'balance';
    if (/fraction|denom|equiv|benchmark/.test(s)) return 'fractions';
    if (/number.?line|integer|sign_error|signed|rational|decimal/.test(s)) return 'number_line';
    if (/place.?val|regroup|borrow|carry|column/.test(s)) return 'place_value';
    if (/area.?model|partial|mult|array|quotient/.test(s)) return 'area_model';
    if (/clock|time|elapsed/.test(s)) return 'time';
    if (/word.?prob|schema|keyword|story/.test(s)) return 'word_problem';
    return 'math';
  }

  function buildFiveDayMathRotation(groupOrReport, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var src = groupOrReport && typeof groupOrReport === 'object' ? groupOrReport : {};
    var rawGroups = [];

    if (Array.isArray(src)) {
      rawGroups = src;
    } else if (Array.isArray(src.groups) && src.groups.length) {
      rawGroups = src.groups;
    } else if (Array.isArray(src.tiers) && src.tiers.length) {
      rawGroups = src.tiers;
    } else if (Array.isArray(src.learners) && src.learners.length) {
      var byStudio = Object.create(null);
      src.learners.forEach(function (lrn) {
        if (!lrn) return;
        var rec = lrn.recommendedNext || {};
        var sk = studioKeyForMathFocus([rec.studioHref, rec.code, rec.label].join(' '));
        if (!byStudio[sk]) {
          byStudio[sk] = {
            label: (STUDIO_MAP[sk] ? STUDIO_MAP[sk].label : 'Math Focus') + ' Group',
            studioKey: sk,
            students: [],
            focus: rec.label || '',
          };
        }
        if (lrn.learner) byStudio[sk].students.push(lrn.learner);
      });
      rawGroups = Object.keys(byStudio).map(function (k) { return byStudio[k]; });
    } else if (src.label || src.students || src.learners || src.strand || src.topDiag || src.studioKey) {
      rawGroups = [src];
    }

    if (!rawGroups.length) {
      rawGroups = [{
        label: 'Tiered Math CRA Group',
        studioKey: studioKeyForMathFocus(o.focus || o.diagCode || o.strand || ''),
        students: parseLearners(o.learners || 'SmallGroup'),
        time: o.time || '10:00\u201310:20',
      }];
    }

    var CRA_CYCLE_LABELS = [
      'Mon: Concrete Live CRA Studio',
      'Tue: Guided Visual Practice',
      'Wed: Partner Error Analysis / Visual Routine',
      'Thu: Fresh Numbers Transfer',
      'Fri: Sealed Quick Check / RTI Probe',
    ];

    var planGroups = [];
    var detailedGroups = [];
    rawGroups.slice(0, MAX_GROUPS).forEach(function (rg, idx) {
      var learnersRaw = Array.isArray(rg.students) ? rg.students.join(', ')
        : (Array.isArray(rg.learners) ? rg.learners.join(', ') : (rg.learners || rg.students || 'SmallGroup'));
      var learners = parseLearners(learnersRaw);
      var focusHint = [
        rg.studioKey, rg.studio, rg.href, rg.studioHref, rg.topDiag, rg.diagCode,
        rg.strand, rg.label, rg.focus,
      ].filter(Boolean).join(' ');
      var concreteStudio = (rg.studioKey && Object.prototype.hasOwnProperty.call(STUDIO_MAP, rg.studioKey))
        ? rg.studioKey
        : studioKeyForMathFocus(focusHint);
      var isSecondary = /^(?:coord|ratio|geom|data|balance|number_line)$/.test(concreteStudio)
        || /secondary|6[\u2013-]12|ms_(?:rat|alg|geo)|algebra|geometry|ratio|slope|data/i.test(focusHint);
      var tueKey = isSecondary ? 'math_secondary' : 'math_pathway';
      var wedKey = 'visual_math';
      var thuKey = isSecondary ? 'math_secondary' : 'math_studio';
      var friKey = 'math_check';
      var dayTokens = [concreteStudio, tueKey, wedKey, thuKey, friKey];
      var problems = extractMathProblems(rg.words, rg.problems);
      var words = Array.isArray(rg.words) ? parseWords(rg.words.join(',')) : parseWords(rg.words || '');
      var groupLabel = cleanStr(rg.label || ('Math CRA Group ' + (idx + 1)), 80);
      var timeSlot = cleanStr(rg.time || o.time || '', 40);

      var planGroup = {
        label: groupLabel,
        time: timeSlot,
        learners: learners,
        words: words,
        problems: problems,
        days: dayTokens,
      };
      planGroups.push(planGroup);

      var dayLinks = dayTokens.map(function (tok, dIdx) {
        var act = resolveCellAction(tok, learners, words, problems);
        return {
          day: DAYS[dIdx],
          phase: CRA_CYCLE_LABELS[dIdx],
          studioKey: tok,
          label: act ? act.label : tok,
          href: act ? act.href : 'packets-math-secondary.html',
        };
      });
      detailedGroups.push({
        label: groupLabel,
        time: timeSlot,
        learners: learners,
        concreteStudio: concreteStudio,
        days: dayLinks,
      });
    });

    var title = cleanStr(o.title || src.title || '5-Day Tiered Math CRA Small-Group Rotation', 120);
    var plan = buildWeekPlanObject(title, planGroups);
    var docxResult = o.docxLib || (root && root.AlloPacketDocx)
      ? buildWeeklyScheduleDocx(plan, { docxLib: o.docxLib || (root && root.AlloPacketDocx), now: o.now })
      : null;

    return {
      kind: PLAN_KIND,
      title: plan.title,
      cycle: CRA_CYCLE_LABELS.slice(),
      plan: plan,
      groups: detailedGroups,
      plannerHref: buildWeekPlannerHref(plan),
      csv: buildWeeklyScheduleCsv(plan),
      html: buildWeeklyScheduleHtml(plan, o),
      docx: docxResult,
    };
  }

  var api = {
    PLAN_KIND: PLAN_KIND,
    DAYS: DAYS,
    STUDIO_MAP: STUDIO_MAP,
    PRESETS: PRESETS,
    resolveCellAction: resolveCellAction,
    parseDurationMinutes: parseDurationMinutes,
    buildDayBlockHref: buildDayBlockHref,
    formatGroupRowFromFields: formatGroupRowFromFields,
    extractCodeNamesFromRoster: extractCodeNamesFromRoster,
    buildWeeklyFamilyNotesHtml: buildWeeklyFamilyNotesHtml,
    parseWeekRows: parseWeekRows,
    formatWeekRows: formatWeekRows,
    parseIncomingWeekHash: parseIncomingWeekHash,
    buildWeekPlannerHref: buildWeekPlannerHref,
    buildWeeklyScheduleText: buildWeeklyScheduleText,
    buildWeekPlanObject: buildWeekPlanObject,
    parseWeekPlanFile: parseWeekPlanFile,
    countWaitingFirmUps: countWaitingFirmUps,
    buildWeeklyScheduleCsv: buildWeeklyScheduleCsv,
    buildWeeklyScheduleHtml: buildWeeklyScheduleHtml,
    buildWeeklyScheduleDocx: buildWeeklyScheduleDocx,
    buildFiveDayMathRotation: buildFiveDayMathRotation,
    buildWeeklySubBinderZip: buildWeeklySubBinderZip,
    buildWeeklyExitTicketHref: buildWeeklyExitTicketHref,
    slotCueForToken: slotCueForToken,
    prefersReducedMotion: prefersReducedMotion,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketWeekPlanner = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
