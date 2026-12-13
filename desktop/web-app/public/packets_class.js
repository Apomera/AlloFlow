// The portable roster is teacher-only. The student player receives one practice lesson.
(function (root) {
  'use strict';
  const levels = typeof module === 'object' && module.exports ? require('./packets_class_levels.js') : root.AlloPacketClassLevels;
  const focus = {
    isolation: 'Find individual sounds', blending: 'Blend sounds', segmentation: 'Break words into sounds',
    rhyming: 'Find rhymes', syllable_counting: 'Count syllables', missing_letter: 'Fill in missing letters',
    vocab_meaning: 'Match words to meanings', read_along: 'Read a passage', math_ccc: 'Practice math facts'
  };
  const language = { en: 'English only', es: 'Spanish', fr: 'French', pt: 'Portuguese', zh: 'Chinese',
    ar: 'Arabic', vi: 'Vietnamese', so: 'Somali', ht: 'Haitian Creole', sw: 'Swahili', fa: 'Dari / Farsi',
    ln: 'Lingala', rw: 'Kinyarwanda', rn: 'Kirundi', ps: 'Pashto',
    uk: 'Ukrainian', ru: 'Russian', hi: 'Hindi', bn: 'Bengali', ur: 'Urdu', ne: 'Nepali', ko: 'Korean', tl: 'Tagalog' };
  const difficulty = { guided: 'Guided', easy: 'More support', medium: 'Standard', stretch: 'Stretch', all: 'Full challenge' };
  const supports = { largeText: 'Larger text', spacing: 'Extra spacing', contrast: 'High contrast', readingGuide: 'Reading ruler' };
  const defaults = { focus: 'isolation', difficulty: 'medium', count: 5, language: 'en',
    largeText: false, spacing: false, contrast: false, readingGuide: false };
  const kind = 'alloflow-packets-class';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const record = o => o && typeof o === 'object' && !Array.isArray(o);
  const codeValid = s => typeof s === 'string' && s.length > 0 && s.length <= 40 &&
    /^[\p{L}\p{M}\p{N} ._-]+$/u.test(s) && /[\p{L}\p{N}]/u.test(s) && s === s.trim().replace(/\s+/g, ' ').normalize('NFC');
  function profile(value) {
    if (!record(value)) throw Error('Use a class file saved by Packets or the AlloFlow roster.');
    const choices = { focus, language, difficulty }, clean = {};
    for (const [k, v] of Object.entries(value)) {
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
      const current = { ...defaults, ...base, ...clean.profile };
      const checkIn = checkInFor(s,current), kept = keptFor(s,current);
      if (checkIn) clean.checkIn = checkIn;
      if (kept) clean.kept = kept;
      return clean;
    });
    return { kind, version: 1, defaults: base, students };
  }
  function teacherFile(group, includeTotals = false) {
    const clean = roster(group);
    if (!includeTotals) for (const s of clean.students) if (s.checkIn) delete s.checkIn.totals;
    return clean;
  }
  function parse(raw) {
    const text = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (text.length > 65536) throw Error('Choose a smaller class file with up to 40 students.');
    if (/^[{\[]/.test(text)) {
      let parsed;
      try { parsed = JSON.parse(text); } catch (_) { throw Error('The class file could not be read. Export it again from the roster.'); }
      return roster(parsed);
    }
    return roster({ kind, version: 1, students: text.split(/[\r\n]+/).map(t => t.trim().normalize('NFC').replace(/\s+/g, ' '))
      .filter(Boolean).map(code => ({ code })) });
  }
  function resolve(group, student, today) {
    return Object.assign({}, defaults, group.defaults, student.profile, today || {});
  }
  function material(id) {
    return id === 'read_along' ? 'passage' : id === 'math_ccc' ? 'facts' : 'words';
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
  const api = { focus, language, difficulty, supports, defaults, kind, codeValid, profile, parse, roster, resolve, material, passageWords, tools, plan, track,
    checkInFor, keptFor, teacherFile, lesson, checklist };
  root.AlloPacketClass = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
