// The portable roster is teacher-only. The student player receives one practice lesson.
(function (root) {
  'use strict';
  const levels = typeof module === 'object' && module.exports ? require('./packets_class_levels.js') : root.AlloPacketClassLevels;
  const focus = {
    isolation: 'Find individual sounds', blending: 'Blend sounds', segmentation: 'Break words into sounds',
    rhyming: 'Find rhymes', syllable_counting: 'Count syllables', missing_letter: 'Fill in missing letters',
    mapping: 'Map sounds to letters', spelling_bee: 'Spell words',
    vocab_meaning: 'Match words to meanings', read_along: 'Read a passage',
    math_ccc: 'Practice math facts', math_rehearsal: 'Rehearse math facts (IR)',
    math_comp_practice: 'Solve math computation (multi-digit & secondary)',
    missing_number: 'Solve missing-number & algebra equations',
    math_visual_routine: 'Practice visual math lessons',
    math_secondary: 'Practice Grades 6\u201312 math (3 strands)',
    manip_base_ten: 'Visual math: Base-Ten Blocks',
    manip_fraction_bars: 'Visual math: Fraction Bars',
    manip_number_line: 'Visual math: Number Line',
    manip_balance_scale: 'Visual math: Balance-Scale Equations',
    manip_clock: 'Visual math: Clock & Elapsed Time',
    manip_area_model: 'Visual math: Area Model & Arrays'
  };
  const isMathFocus = id => id === 'math_ccc' || id === 'math_rehearsal' || id === 'math_comp_practice' || id === 'missing_number' || id === 'math_visual_routine' || id === 'math_secondary';
  const isManipFocus = id => typeof id === 'string' && id.indexOf('manip_') === 0 && own(focus, id);
  const language = { en: 'English only', es: 'Spanish', fr: 'French', pt: 'Portuguese', zh: 'Chinese',
    ar: 'Arabic', vi: 'Vietnamese', so: 'Somali', ht: 'Haitian Creole', sw: 'Swahili', fa: 'Dari / Farsi',
    ln: 'Lingala', rw: 'Kinyarwanda', rn: 'Kirundi', ps: 'Pashto',
    uk: 'Ukrainian', ru: 'Russian', hi: 'Hindi', bn: 'Bengali', ur: 'Urdu', ne: 'Nepali', ko: 'Korean', tl: 'Tagalog' };
  const difficulty = { guided: 'Guided', easy: 'More support', medium: 'Standard', stretch: 'Stretch', all: 'Full challenge' };
  const wordStage = {
    '': 'Any stage (teacher list)',
    'K early': 'Level 1: Short vowels (cat, sun, hop)',
    'K late': 'Level 2: Long vowel at the end (go, me, hi)',
    'G1 early': 'Level 3: sh, ch, th and blends (ship, stop)',
    'G1 late': 'Level 4: Final e, vowel teams & r-controlled (make, rain, car)',
    'G2': 'Level 5: More vowel teams, diphthongs & soft c/g (coin, book)',
    'G3+': 'Level 6: Longer words (multisyllable & wider patterns)'
  };
  const supports = { largeText: 'Larger text', spacing: 'Extra spacing', contrast: 'High contrast', readingGuide: 'Reading ruler' };
  const decisionReasons = {
    practice_results: 'Practice results',
    teacher_observation: 'Teacher observation',
    informal_check: 'Informal check',
    outside_check: 'Outside check',
    student_access: 'Access or support adjustment',
    revisit_after_absence: 'Revisit after time away',
    kept_steady: 'Kept current practice'
  };
  const teachingMethods = {
    script: 'Teacher script',
    screen: 'Taught together on screen',
    small_group: 'Small-group lesson',
    mini_lesson: 'Brief live model'
  };
  const outsideMeasures = {
    orf_wcpm: { label: 'Oral reading fluency (WCPM)', unit: 'WCPM' },
    nwf_cls: { label: 'Nonsense word fluency (CLS)', unit: 'CLS' },
    lnf_lpm: { label: 'Letter naming fluency (LPM)', unit: 'LPM' },
    maze_correct: { label: 'Maze reading (correct)', unit: 'correct' },
    math_dcpm: { label: 'Math computation (digits/min)', unit: 'digits/min' },
    math_check_5: { label: 'Math informal check (out of 5)', unit: 'of 5' },
    sound_skills: { label: 'Sound skills informal check (%)', unit: '%' },
    vocab_check: { label: 'Vocabulary informal check (%)', unit: '%' }
  };
  const isoDay = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const defaults = { focus: 'isolation', difficulty: 'medium', count: 5, language: 'en',
    largeText: false, spacing: false, contrast: false, readingGuide: false };
  const kind = 'alloflow-packets-class';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const record = o => o && typeof o === 'object' && !Array.isArray(o);
  const codeValid = s => typeof s === 'string' && s.length > 0 && s.length <= 40 &&
    /^[\p{L}\p{M}\p{N} ._-]+$/u.test(s) && /[\p{L}\p{N}]/u.test(s) && s === s.trim().replace(/\s+/g, ' ').normalize('NFC');
  const validPathwayStep = (v, max) => v === '' || v === 'place' || (Number.isInteger(v) && v >= 1 && v <= max);
  function profile(value) {
    if (!record(value)) throw Error('Use a class file saved by Packets or the AlloFlow roster.');
    const choices = { focus, language, difficulty }, clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'wordStage') {
        if (typeof v !== 'string' || !own(wordStage, v)) throw Error('A learning setting is not supported. Check the class file or export it again.');
        if (v) clean.wordStage = v;
        continue;
      }
      if (k === 'readingStep') {
        if (!validPathwayStep(v, 16)) throw Error('A learning setting is not supported. Check the class file or export it again.');
        if (v !== '') clean.readingStep = v;
        continue;
      }
      if (k === 'mathStep') {
        if (!validPathwayStep(v, 17)) throw Error('A learning setting is not supported. Check the class file or export it again.');
        if (v !== '') clean.mathStep = v;
        continue;
      }
      if (own(choices, k) ? typeof v !== 'string' || !own(choices[k], v) :
        k === 'count' ? !Number.isInteger(v) || v < 1 || v > 40 :
        !own(supports, k) || typeof v !== 'boolean') throw Error('A learning setting is not supported. Check the class file or export it again.');
      clean[k] = v;
    }
    return clean;
  }
  // Teacher-only history is separate from the settings resolved into a lesson.
  // Retain no answers, items or session IDs. A decision to stay at the current
  // level can coexist with an earlier follow-up that is still in progress.
  const validPair = p => record(p) && typeof p.focus === 'string' && own(focus, p.focus) &&
    typeof p.difficulty === 'string' && own(difficulty, p.difficulty);
  const timestamp = t => Number.isSafeInteger(t) && t > 0 && t < 8640000000000000;
  function keptFor(student, current) {
    const k = student.kept;
    if (k === undefined) return null;
    if (!validPair(k) || !timestamp(k.through))
      throw Error('This review date is incomplete. Open the original teacher class file.');
    if (current.focus !== k.focus || current.difficulty !== k.difficulty) return null;
    return { focus:k.focus, difficulty:k.difficulty, through:k.through };
  }
  function checkInFor(student, current) {
    const c = student.checkIn;
    if (c === undefined) return null;
    const invalid = () => { throw Error('This follow-up record is incomplete. Open the original teacher class file.'); };
    if (!record(c) || !timestamp(c.since) || !validPair(c.before) || !validPair(c.after)) invalid();
    if (current.focus !== c.after.focus || current.difficulty !== c.after.difficulty) return null;
    const pair = p => ({ focus: p.focus, difficulty: p.difficulty });
    const fresh = { since: c.since, before: pair(c.before), after: pair(c.after) };
    if (c.previous !== undefined) {
      if (!timestamp(c.previous) || c.previous > c.since) invalid();
      fresh.previous = c.previous;
    }
    if (c.reviewed !== undefined) {
      if (!timestamp(c.reviewed) || c.reviewed < c.since) invalid();
      fresh.reviewed = c.reviewed;
    } else if (c.totals !== undefined) {
      const t = c.totals;
      if (!record(t) || ![t.days, t.count, t.right].every(Number.isInteger) || t.days < 1 || t.days > 3 ||
          t.count < t.days || t.count > 360 || t.right < 0 || t.right > t.count) invalid();
      fresh.totals = { days: t.days, count: t.count, right: t.right };
    }
    return fresh;
  }
  function roster(data) {
    if (!record(data) || data.kind !== kind || data.version !== 1 || !Array.isArray(data.students))
      throw Error('Choose a Packets class file or a plain list of code names.');
    if (!data.students.length || data.students.length > 40) throw Error('Use 1 to 40 code names at a time.');
    const base = profile(data.defaults === undefined ? {} : data.defaults);
    const seen = new Set();
    const students = data.students.map((s, i) => {
      if (!record(s) || !codeValid(s.code)) throw Error('Check code name ' + (i + 1) + '. Use up to 40 letters, numbers, spaces, dots, dashes or underscores.');
      const key = s.code.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      if (seen.has(key)) throw Error('Two students have the same code name. Give each student a different one.');
      seen.add(key);
      const clean = { code: s.code, profile: profile(s.profile === undefined ? {} : s.profile) };
      if (s.readingStep !== undefined) {
        if (!validPathwayStep(s.readingStep, 16)) throw Error('A learning setting is not supported. Check the class file or export it again.');
        if (s.readingStep !== '') clean.readingStep = s.readingStep;
      }
      if (s.mathStep !== undefined) {
        if (!validPathwayStep(s.mathStep, 17)) throw Error('A learning setting is not supported. Check the class file or export it again.');
        if (s.mathStep !== '') clean.mathStep = s.mathStep;
      }
      const current = { ...defaults, ...base, ...clean.profile };
      const checkIn = checkInFor(s,current), kept = keptFor(s,current);
      if (checkIn) clean.checkIn = checkIn;
      if (kept) clean.kept = kept;
      return clean;
    });
    const out = { kind, version: 1, defaults: base, students };
    const codeSet = new Set(students.map(s => s.code));
    if (Array.isArray(data.teachingLog) && data.teachingLog.length) {
      const cleaned = [];
      for (const entry of data.teachingLog.slice(-200)) {
        if (!record(entry) || !timestamp(entry.at) || !isoDay(entry.date) ||
            typeof entry.focus !== 'string' || !own(focus, entry.focus) ||
            typeof entry.method !== 'string' || !own(teachingMethods, entry.method) ||
            !Array.isArray(entry.codes) || !entry.codes.length || entry.codes.length > 40) continue;
        const codes = entry.codes.filter(c => typeof c === 'string' && codeSet.has(c));
        if (!codes.length) continue;
        const itemCount = Number.isInteger(entry.itemCount) && entry.itemCount >= 0 && entry.itemCount <= 40 ? entry.itemCount : 0;
        cleaned.push({ at: entry.at, date: entry.date, focus: entry.focus, method: entry.method, codes, itemCount });
      }
      if (cleaned.length) out.teachingLog = cleaned;
    }
    if (Array.isArray(data.decisions) && data.decisions.length) {
      const cleaned = [];
      for (const d of data.decisions.slice(-400)) {
        if (!record(d) || !timestamp(d.at) || !isoDay(d.date) ||
            typeof d.code !== 'string' || !codeSet.has(d.code) ||
            !['change', 'keep', 'finish_followup'].includes(d.action) ||
            !validPair(d.before) || !validPair(d.after) ||
            typeof d.reason !== 'string' || !own(decisionReasons, d.reason)) continue;
        cleaned.push({
          at: d.at, date: d.date, code: d.code, action: d.action,
          before: { focus: d.before.focus, difficulty: d.before.difficulty },
          after: { focus: d.after.focus, difficulty: d.after.difficulty },
          reason: d.reason
        });
      }
      if (cleaned.length) out.decisions = cleaned;
    }
    if (record(data.checkPlan)) {
      if (typeof data.checkPlan.measure === 'string' && own(outsideMeasures, data.checkPlan.measure) &&
          [2, 3, 4].includes(data.checkPlan.everyWeeks)) {
        out.checkPlan = { measure: data.checkPlan.measure, everyWeeks: data.checkPlan.everyWeeks };
      }
    }
    if (Array.isArray(data.outsideChecks) && data.outsideChecks.length) {
      const cleaned = [];
      for (const oc of data.outsideChecks.slice(-200)) {
        if (!record(oc) || !timestamp(oc.at) || !isoDay(oc.date) ||
            typeof oc.code !== 'string' || !codeSet.has(oc.code) ||
            typeof oc.measure !== 'string' || !own(outsideMeasures, oc.measure) ||
            typeof oc.score !== 'number' || !Number.isFinite(oc.score) || oc.score < 0 || oc.score > 10000) continue;
        cleaned.push({ at: oc.at, date: oc.date, code: oc.code, measure: oc.measure, score: Math.round(oc.score * 100) / 100 });
      }
      if (cleaned.length) out.outsideChecks = cleaned;
    }
    return out;
  }
  function safeCsvCell(value) {
    let s = String(value == null ? '' : value).replace(/\r\n?|\n/g, ' ');
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function decisionRecordCsv(group, filterCode) {
    const clean = roster(group);
    const rows = [];
    for (const t of clean.teachingLog || []) {
      const codes = filterCode ? t.codes.filter(c => c === filterCode) : t.codes;
      if (!codes.length) continue;
      rows.push({
        at: t.at,
        cells: [t.date, 'teaching', codes.join('; '), focus[t.focus] || t.focus, '', '',
          teachingMethods[t.method] || t.method, t.itemCount ? t.itemCount + ' items' : '', '', '']
      });
    }
    for (const d of clean.decisions || []) {
      if (filterCode && d.code !== filterCode) continue;
      rows.push({
        at: d.at,
        cells: [d.date, 'decision', d.code, focus[d.after.focus] || d.after.focus,
          (focus[d.before.focus] || d.before.focus) + ' · ' + (difficulty[d.before.difficulty] || d.before.difficulty),
          (focus[d.after.focus] || d.after.focus) + ' · ' + (difficulty[d.after.difficulty] || d.after.difficulty),
          d.action === 'change' ? 'Changed practice' : d.action === 'finish_followup' ? 'Finished follow-up' : 'Kept current practice',
          decisionReasons[d.reason] || d.reason, '', '']
      });
    }
    for (const oc of clean.outsideChecks || []) {
      if (filterCode && oc.code !== filterCode) continue;
      const meta = outsideMeasures[oc.measure];
      rows.push({
        at: oc.at,
        cells: [oc.date, 'outside_check', oc.code, meta ? meta.label : oc.measure, '', '',
          'Outside check', '', String(oc.score), meta ? meta.unit : '']
      });
    }
    rows.sort((a, b) => a.at - b.at);
    const lines = [
      safeCsvCell('Practice results and teacher decisions. Informal. Not a standardized test.'),
      ['date', 'kind', 'code', 'activity', 'level_before', 'level_after', 'action_or_method', 'reason_or_detail', 'score', 'unit'].join(',')
    ];
    for (const r of rows) lines.push(r.cells.map(safeCsvCell).join(','));
    return lines.join('\r\n') + '\r\n';
  }
  function teacherFile(group, includeTotals = false) {
    const clean = roster(group);
    if (!includeTotals) for (const s of clean.students) if (s.checkIn) delete s.checkIn.totals;
    return clean;
  }
  function parse(raw) {
    const text = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (/^[{\[]/.test(text)) {
      if (text.length > 131072) throw Error('Choose a smaller class file with up to 40 students.');
      let parsed;
      try { parsed = JSON.parse(text, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch (_) { throw Error('The class file could not be read. Export it again from the roster.'); }
      return roster(parsed);
    }
    if (text.length > 65536) throw Error('Choose a smaller class file with up to 40 students.');
    return roster({ kind, version: 1, students: text.split(/[\r\n]+/).map(t => t.trim().normalize('NFC').replace(/\s+/g, ' '))
      .filter(Boolean).map(code => ({ code })) });
  }
  function pathwayStep(group, student, domain) {
    const isMath = domain === 'math';
    const key = isMath ? 'mathStep' : 'readingStep';
    const max = isMath ? 17 : 16;
    const candidates = [
      student && student[key],
      student && student.profile && student.profile[key],
      group && group.defaults && group.defaults[key]
    ];
    for (const c of candidates) {
      if (c === 'place') return 'place';
      if (Number.isInteger(c) && c >= 1 && c <= max) return c;
    }
    return 'place';
  }
  function resolve(group, student, today) {
    return Object.assign({}, defaults, group.defaults, student.profile, today || {});
  }
  function material(id) {
    return id === 'read_along' ? 'passage' : isManipFocus(id) ? 'manip' : isMathFocus(id) ? 'facts' : 'words';
  }
  function passageWords(text) {
    const tokens = String(text).toLowerCase().replace(/’/g, "'").match(/[\p{L}\p{M}\p{N}]+(?:['-][\p{L}\p{M}\p{N}]+)*/gu) || [];
    return [...new Set(tokens.filter(t => t.length <= 40 && /^[a-z]+(?:['-][a-z]+)*$/.test(t)))].slice(0, 40);
  }
  function tools(p) {
    return { size: p.largeText ? 2 : 0, spacing: p.spacing ? 1 : 0, colors: p.contrast ? 1 : 0, focus: p.readingGuide ? 3 : 0 };
  }
  // A follow-up group requires a checked list for every non-reader. In an
  // ordinary lesson only the students the teacher picked have a separate list.
  function plan(group, today, personal, separate) {
    const variants = new Map();
    for (const student of group.students) {
      const p = resolve(group, student, today);
      delete p.wordStage;
      delete p.readingStep;
      delete p.mathStep;
      // Count only distinct lessons. Preserve the saved preferences for another activity.
      if (levels) p.difficulty = levels.effective(p.focus, p.difficulty) || defaults.difficulty;
      if (p.focus === 'read_along') p.count = defaults.count;
      let input, targeted = false;
      if (p.focus !== 'read_along' && (personal || separate?.has(student.code))) {
        const list = (personal || separate).get(student.code), type = material(p.focus);
        if (!list || list.type !== type || typeof list.value !== 'string' || !list.value.trim() ||
            !Number.isInteger(list.count) || list.count < 1 || list.count > 40) {
          throw Error('Check the practice list for ' + student.code + '.');
        }
        // Extra words may provide answer choices but never become new targets.
        p.count = Math.min(p.count, list.count);
        targeted = list.targeted === true;
        input = { [type]:list.value };
        if (list.choices !== undefined) {
          if (p.focus !== 'vocab_meaning' || !Number.isInteger(list.choices) ||
              list.choices < 1 || list.choices + list.count > 40)
            throw Error('Check the answer choices for ' + student.code + '.');
          input.choiceCount = list.choices;
        }
      }
      // A regular lesson and a retry can have identical content. Their return
      // markers must still differ so only regular practice informs a level.
      const key = JSON.stringify([p, input, targeted]);
      if (!variants.has(key)) variants.set(key, {profile:p, codes:[], ...(input ? {input} : {}), ...(targeted ? {targeted:true} : {})});
      variants.get(key).codes.push(student.code);
    }
    return Array.from(variants.values());
  }
  // Build a disposable set of resolved profiles. Teacher defaults, personal settings
  // and follow-up records belong to the original class and stay untouched.
  function lesson(group, focusToday, excluded, overrides) {
    const base = focusToday ? profile({focus: focusToday}) : {};
    const rows = group.students.map(student => {
      const usual = resolve(group, student, base);
      const changes = profile(overrides.get(student.code) || {});
      return { code: student.code, included: !excluded.has(student.code), usual,
        customized: !!Object.keys(changes).length, profile: {...usual, ...changes} };
    });
    const included = rows.filter(s => s.included);
    return { rows, included, variants: plan({students:included, defaults:{}}) };
  }
  // This optional part of a teacher class file is only a checklist. Do not copy
  // responses, scores or lesson contents from the input into a new teacher copy.
  function checklist(group, value) {
    const invalid = () => { throw Error('Check the file return list. Open the original teacher copy for this assignment.'); };
    if (!record(value) || value.version !== 1 || !Number.isSafeInteger(value.created) ||
        value.created < 1 || value.created > 8640000000000000 || !Array.isArray(value.rows) ||
        !value.rows.length || value.rows.length > group.students.length) invalid();
    const names = new Set(group.students.map(s => s.code));
    const rows = value.rows.map(r => {
      if (!record(r) || !names.delete(r.code) || typeof r.packetId !== 'string' ||
          !/^pf-[a-f0-9]{32}$/.test(r.packetId) || typeof r.revision !== 'string' ||
          !/^[A-Za-z0-9._-]{1,30}-p[a-f0-9]{8}$/.test(r.revision) ||
          typeof r.focus !== 'string' || !own(focus, r.focus) || !Number.isInteger(r.total) ||
          r.total < 1 || r.total > 120 || (r.received !== undefined && typeof r.received !== 'boolean')) invalid();
      const row = { code: r.code, packetId: r.packetId, revision: r.revision, focus: r.focus, total: r.total };
      if (r.received) row.received = true;
      return row;
    });
    return {version: 1, created: value.created, rows};
  }
  // An assignment record contains just the matching information. It cannot open a lesson or a mailbox.
  function track(data) {
    if (!record(data) || data.kind !== 'alloflow-packets-assignment' || data.version !== 1 || !Array.isArray(data.rows) ||
        typeof data.mailboxHash !== 'string' || !/^[a-f0-9]{64}$/.test(data.mailboxHash) ||
        !data.rows.length || data.rows.length > 40) throw Error('Open the teacher tracking file saved when you made links.');
    const seen = new Set();
    const rows = data.rows.map(r => {
      if (!record(r) || typeof r.packId !== 'string' || !/^PK-[0-9a-f-]{36}$/i.test(r.packId) || seen.has(r.packId) ||
          !codeValid(r.code) || typeof r.focus !== 'string' || !own(focus, r.focus) ||
          !Number.isInteger(r.total) || r.total < 1 || r.total > 120 || !Number.isFinite(Date.parse(r.expiresAt)))
        throw Error('This tracking file is incomplete. Open the original teacher copy.');
      seen.add(r.packId);
      return { packId: r.packId, code: r.code, focus: r.focus, total: r.total, expiresAt: r.expiresAt };
    });
    return { kind: data.kind, version: 1, mailboxHash: data.mailboxHash, rows };
  }
  const api = { focus, isMathFocus, isManipFocus, language, difficulty, wordStage, supports, decisionReasons, teachingMethods, outsideMeasures, defaults, kind, codeValid, profile, parse, roster, resolve, pathwayStep, material, passageWords, tools, plan, track,
    checkInFor, keptFor, teacherFile, lesson, checklist, decisionRecordCsv };
  root.AlloPacketClass = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
