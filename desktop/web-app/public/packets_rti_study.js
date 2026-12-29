// Study files contain coded records. No network requests or browser persistence.
// One study covers a single grade, measure, school year and administration protocol.
(function (root) {
  'use strict';
  const F = root.AlloRTIForms, S = root.AlloRTIStats, reader = root.AlloPacketResults;
  const conditions = ['Standard', 'Access', 'Modified', 'Interrupted', 'Prior exposure'];
  const noScoreReasons = ['Absent', 'Not given', 'Exposed without score'];
  const cap = 25000;
  function need(ok, message) { if (!ok) throw new Error(message); }
  const num = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
  const integer = (v, lo, hi) => Number.isInteger(v) && num(v, lo, hi);
  const obj = o => o && typeof o === 'object' && !Array.isArray(o);
  const arr = (o, n = cap) => Array.isArray(o) && o.length <= n;
  function validDate(v) {
    return typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && Number.isFinite(S.day(v)) &&
      new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
  }
  function code(raw) {
    need(typeof raw === 'string' && /^[A-Za-z]\d{3,8}$/.test(raw.trim()), 'Use a study code such as P014, with one letter and 3–8 digits. Do not use names or school IDs.');
    return raw.trim().toUpperCase();
  }
  function tag(v) {
    need(typeof v === 'string' && /^[A-Z][A-Z0-9_-]{1,23}$/.test(v), 'Use a short site or study code in capitals, without names or spaces.');
    return v;
  }
  function note(v, required = false) {
    need(typeof v === 'string' && v.length <= 280 && (!required || v.trim()) && !/[\u0000-\u0008\u202a-\u202e\u2066-\u2069]/.test(v), 'Check the note. Use up to 280 characters without names.');
    return v.trim();
  }
  function defaults(year) {
    return [[year + '-09-01', year + '-10-15'], [(year + 1) + '-01-01', (year + 1) + '-02-15'],
      [(year + 1) + '-04-15', (year + 1) + '-06-15']];
  }
  function config(c) {
    need(obj(c) && integer(c.year, 2000, 2098) && typeof c.measure === 'string' && typeof c.grade === 'string', 'Check the grade, measure and starting year.');
    F.spec(c.measure, c.grade);
    need(arr(c.windows, 3) && c.windows.length === 3, 'Set all three benchmark windows.');
    let prev = c.year + '-07-31';
    const windows = c.windows.map(w => {
      need(arr(w, 2) && w.length === 2 && w.every(validDate) && prev < w[0] && w[0] <= w[1] && w[1] <= (c.year + 1) + '-07-31',
        'Use three ordered, nonoverlapping windows from August through July.');
      prev = w[1];
      return w.slice();
    });
    const common = { study: tag(c.study), grade: c.grade, measure: c.measure, year: c.year, windows, protocol: F.protocol,
      bindReturns: c.bindReturns !== false };
    if (c.rehearsal === true) {
      need(c.study === 'REHEARSAL' && c.grade === '9' && ['maze', 'arithmetic'].includes(c.measure),
        'Use a Grade 9 rehearsal file for training.');
      return { ...common, rehearsal: true };
    }
    return common;
  }
  function study(c) {
    return { config: config(c), roster: [], rows: [], unscored: [], plans: [], visits: [], reviews: [], outcomes: [],
      rooms: [], schedule: [], instruction: [], assignments: [], splits: [], allocation: null, rules: [], demo: false };
  }
  // Keep the device's current date inside exactly one rehearsal window.
  // These long practice windows are never recommended for real collection.
  function rehearsalRoster() {
    return Array.from({ length: 12 }, (_, i) => ({ code: 'H' + String(i + 1).padStart(3, '0'), site: 'PRACTICE' }));
  }
  function rehearsal(date) {
    need(validDate(date), 'Check the local calendar date.');
    const year = Number(date.slice(0, 4)) - (date.slice(5, 7) < '08' ? 1 : 0);
    const windows = [[year + '-08-01', year + '-11-30'], [year + '-12-01', (year + 1) + '-03-31'],
      [(year + 1) + '-04-01', (year + 1) + '-07-31']];
    const db = study({ year, windows, grade: '9', study: 'REHEARSAL', measure: 'maze', rehearsal: true });
    db.roster = rehearsalRoster();
    planRooms(db, windows.findIndex(w => date <= w[1]), 'PRACTICE', 2);
    return db;
  }
  function inYear(c, date) {
    return validDate(date) && date >= c.year + '-08-01' && date <= (c.year + 1) + '-07-31';
  }
  function csv(source, headers, optionalLast) {
    need(typeof source === 'string' && source.length < 2000000, 'Use a smaller CSV file.');
    const lines = reader.parseCsv(source);
    if (optionalLast && lines[0]?.length === headers.length + 1) headers = headers.concat(optionalLast);
    need(lines.length > 1 && lines.length < 5000 && lines[0].map(x => x.trim().toLowerCase()).join('|') === headers.join('|'),
      'Use 1–4,998 data rows with these columns in order • ' + headers.join(', '));
    return lines.slice(1).map((line, i) => {
      need(line.length === headers.length, 'Check column count on row ' + (i + 2) + '.');
      return Object.fromEntries(headers.map((h, j) => [h, line[j].trim()]));
    });
  }
  function roster(rows) {
    need(arr(rows, 4998), 'Roster is too large.');
    const seen = new Set();
    return rows.map(r => {
      const id = code(r.code);
      need(!seen.has(id), 'Duplicate roster code ' + id + '. Use unique codes across all sites.');
      seen.add(id);
      const result = { code: id, site: tag(r.site) };
      if (r.group !== undefined && r.group !== '') {
        need(typeof r.group === 'string' && /^G\d{1,4}$/.test(r.group), 'Use neutral group codes such as G1 or G2. Do not enter names or protected details.');
        result.group = r.group;
      }
      return result;
    }).sort((a, b) => a.code.localeCompare(b.code));
  }
  function makeRoster(size, site, prefix) {
    need(integer(size, 1, 4998) && /^[A-Z]$/.test(prefix), 'Enter 1–4,998 students and a one-letter code prefix.');
    tag(site);
    need(root.crypto?.getRandomValues, 'Random codes are unavailable here. Use the roster template.');
    const ids = new Set(), value = new Uint32Array(1);
    while (ids.size < size) {
      root.crypto.getRandomValues(value);
      ids.add(prefix + String(value[0] % 100000000).padStart(8, '0'));
    }
    return 'code,site\r\n' + [...ids].map(id => id + ',' + site).join('\r\n') + '\r\n';
  }
  function rosterLocked(db) {
    return !!db.config.rehearsal || ['rows', 'unscored', 'plans', 'outcomes', 'rooms', 'schedule', 'assignments', 'splits'].some(k => db[k].length);
  }
  function setRoster(db, source) {
    const next = roster(csv(source, ['code', 'site'], 'group'));
    need(!rosterLocked(db), 'Start a new study to change the roster after data collection starts.');
    db.roster = next;
  }
  // Carry only the opening denominator and common calendar into the second file.
  // The reading tasks share text, so never offer Maze with oral reading.
  function companionMeasures(db) {
    const numeric = m => ['math', 'arithmetic', 'missing', 'quantity'].includes(m);
    return Object.keys(F.specs).filter(m => F.specs[m].grades.includes(db.config.grade) && numeric(m) !== numeric(db.config.measure));
  }
  function companion(db, measure) {
    need(!db.demo && db.roster.length, 'Use a staff study with a coded roster.');
    need(companionMeasures(db).includes(measure), 'Choose a different domain available for this grade.');
    const next = study({ ...db.config, measure });
    next.roster = roster(db.roster);
    return next;
  }
  const membership = new WeakMap();
  function member(db, value) {
    const id = code(value);
    // Changing the roster always creates a new array. Index it once per load.
    if (!membership.has(db.roster)) membership.set(db.roster, new Set(db.roster.map(r => r.code)));
    need(membership.get(db.roster).has(id), 'Code ' + id + ' is not in this roster.');
    return id;
  }
  function canonical(db, letter) { return F.get(db.config.measure, db.config.grade, letter); }
  function validateUnscored(db, entries) {
    need(arr(entries), 'Too many missed checks.');
    const seen = new Set();
    return entries.map(e => {
      const id = member(db, e.code), f = canonical(db, e.letter);
      const key = [id, e.letter, e.date].join('/');
      need(inYear(db.config, e.date) && noScoreReasons.includes(e.reason) && e.fp === f.fp,
        'Verify the missed check date, form and reason.');
      need(!seen.has(key), 'This date and form already have a missed check for this code.');
      seen.add(key);
      return { code: id, letter: f.letter, fp: f.fp, date: e.date, reason: e.reason };
    });
  }
  function miss(db, entry) {
    db.unscored = validateUnscored(db, db.unscored.concat({ ...entry, fp: canonical(db, entry.letter).fp }));
  }
  function seenForms(db) {
    return db.rows.concat(db.unscored.filter(e => e.reason === 'Exposed without score'));
  }
  // Different, stable starting points reduce form-by-date confounding.
  // Previously seen material stays unavailable even after a held result.
  function rotation(db, id) {
    const pool = F.list(db.config.measure).slice(3);
    const start = Number(member(db, id).slice(1)) % pool.length;
    const order = pool.slice(start).concat(pool.slice(0, start));
    const used = new Set(seenForms(db).filter(r => r.code === id).map(r => r.letter));
    const reserved = new Set(db.assignments.filter(r => r.code === id).map(r => r.letter));
    return { order, used, reserved, next: order.find(l => !used.has(l) && !reserved.has(l)) || null };
  }
  // A completed computation check scores using exact milliseconds. The
  // player exports duration rounded to tenths. Keep the original rate if
  // it is attainable in that rounding interval, with the same digit count.
  function rateMatches(f, r) {
    if (!integer(r.score, 0, 10000)) return false;
    const elapsed = r.seconds, rate = s => Math.round(r.digits / (s / 60));
    if (rate(elapsed) === r.score) return true;
    if (r.attempted !== f.total || !Number.isInteger(elapsed * 10)) return false;
    return rate(Math.max(20, elapsed - 0.05)) >= r.score &&
      rate(Math.min(f.limit, elapsed + 0.05 - 0.000001)) <= r.score;
  }
  const RTI_MATH_STUDIO_SKILL_BY_PATTERN = Object.freeze({
    smaller_from_larger_sub: 'regroupSubtract',
    regrouping_tens: 'regroupAdd',
    regrouping_multi_column: 'crossZeros',
    operation_mixup: 'bridge',
    division_mixup: 'shareTrade',
    off_by_one: 'line',
    relational_equals: 'linearEq',
    subtraction_missing_inversion: 'missingTake',
    zero_or_identity_rule: 'parts',
    partial_product_zero_drop: 'areaTwoDigit',
    multiplication_group_slip: 'fiveGroups',
    negative_sign_flip: 'signedOps',
    fraction_decimal_error: 'equivalent',
    order_of_operations: 'linearEq',
    percent_fraction_of_quantity: 'ratioRate',
    qd_digit_reversal: 'unbundle',
    qd_same_tens_ones: 'columns',
    qd_close_magnitude: 'line',
    qd_position_bias: 'ten',
    diag_add_not_mul: 'groups',
    diag_group_count: 'fiveGroups',
    diag_regroup_trade: 'regroupSubtract',
    diag_smaller_from_larger: 'regroupSubtract',
    diag_missed_box: 'areaTwoDigit',
    diag_like_terms: 'linearEq',
    diag_keyword_trap: 'story',
    diag_wrong_operation: 'story',
    diag_zero_rule: 'parts',
    diag_sign_error: 'signedOps',
    diag_frac_add_den: 'equivalent',
    diag_added_denoms: 'equivalent',
    diag_decimal_place: 'decimalAdd',
    diag_eq_inverse: 'linearEq',
    diag_wrong_inverse: 'linearEq',
    diag_inverse_sign: 'linearEq',
    diag_one_side_only: 'linearEq',
    diag_distribute_second_term: 'areaTwoDigit',
    diag_inequality_flip_sign: 'signedOps',
    diag_order_ops_ltr: 'linearEq',
    diag_slope_inverted_run_rise: 'linearEq',
    diag_slope_run_over_rise: 'linearEq',
    diag_area_perimeter_swap: 'splitTimes',
    diag_median_unsorted: 'ratioRate',
    diag_ratio_scale: 'ratioRate',
    diag_ratio_add: 'ratioRate',
    diag_slope_invert: 'linearEq',
    diag_neg_sign: 'signedOps',
    diag_order_ops: 'linearEq',
    diag_pct_base: 'ratioRate',
    diag_ratio_live_reteach: 'ratioRate',
    diag_coord_live_reteach: 'linearEq',
    diag_geom_area_perim: 'splitTimes',
    diag_geom_live_reteach: 'splitTimes',
  });
  function rtiStudioRouteForCode(code, secondary) {
    const c = String(code || '').trim().toLowerCase();
    if (c === 'diag_slope_inverted_run_rise' || c === 'diag_slope_run_over_rise' || c === 'diag_slope_invert' || c === 'diag_coord_live_reteach') {
      return { href: 'packets-coord-teach.html#from=rti', label: 'Coordinate Plane & Linear Studio' };
    }
    if (c === 'diag_ratio_scale' || c === 'diag_ratio_add' || c === 'diag_pct_base' || c === 'diag_ratio_live_reteach') {
      return { href: 'packets-ratio-teach.html#from=rti', label: 'Ratios & Double Number Line Studio' };
    }
    if (c === 'diag_area_perimeter_swap' || c === 'diag_geom_area_perim' || c === 'diag_geom_live_reteach') {
      return { href: 'packets-geom-teach.html#from=rti', label: 'Geometry, Angles & Volume Studio' };
    }
    if (c === 'diag_one_side_only' || c === 'diag_wrong_inverse' || c === 'diag_eq_inverse' || c === 'diag_inverse_sign' || c === 'diag_distribute_second_term' || c === 'diag_inequality_flip_sign') {
      return { href: 'packets-balance-teach.html#from=rti', label: 'Balance-Scale Equations Studio' };
    }
    if (c === 'diag_sign_error' || c === 'diag_neg_sign' || c === 'diag_wrong_direction' || c === 'diag_tick_count' || c === 'diag_lost_jump_part') {
      return { href: 'packets-number-line-teach.html#from=rti', label: 'Open Number Lines & Integers Studio' };
    }
    if (c === 'diag_frac_add_den' || c === 'diag_added_denoms' || c === 'diag_whole_num_bias' || c === 'diag_additive_equiv') {
      return { href: 'packets-fraction-teach.html#from=rti', label: 'Fraction Comparison Studio' };
    }
    if (c === 'diag_decimal_place' || c === 'diag_regroup_carry' || c === 'diag_regroup_borrow' || c === 'diag_regroup_trade' || c === 'diag_smaller_from_larger') {
      return { href: 'packets-place-value-teach.html#from=rti', label: 'Place Value & Regrouping Studio' };
    }
    if (c === 'diag_area_partial' || c === 'diag_tens_zero' || c === 'diag_missed_box' || c === 'diag_like_terms') {
      return { href: 'packets-area-model-teach.html#from=rti', label: 'Multiplication Area Models Studio' };
    }
    return secondary
      ? { href: 'packets-math-secondary.html#from=rti', label: 'Secondary Math Studio (6-12)' }
      : { href: 'packets-math-teach.html#from=rti', label: 'Math Facts Teach Studio' };
  }
  function sanitizeDiag(raw) {
    if (!obj(raw)) return null;
    const keys = Object.keys(raw).filter(k => /^[a-z][a-z0-9_]{1,47}$/.test(k)).sort().slice(0, 20);
    const out = {};
    let total = 0;
    for (const k of keys) {
      const v = raw[k];
      if (Number.isInteger(v) && v >= 1 && v <= 999) { out[k] = v; total += v; }
    }
    return total > 0 ? out : null;
  }
  function extractMathDiag(session) {
    if (!session || !Array.isArray(session.items)) return null;
    const counts = Object.create(null);
    if (reader && typeof reader.classifyMathCheckErrors === 'function') {
      try {
        const res = reader.classifyMathCheckErrors([session]);
        const list = (res && Array.isArray(res.patterns)) ? res.patterns : [];
        for (const p of list) {
          if (p && typeof p.code === 'string' && Number.isInteger(p.count) && p.count > 0) {
            counts[p.code] = (counts[p.code] || 0) + p.count;
          }
        }
      } catch (_) {}
    }
    for (const it of session.items) {
      if (!it || it.practice || !it.supports || typeof it.supports !== 'object') continue;
      for (const k of Object.keys(it.supports)) {
        if (!/^diag_[a-z0-9_]{1,42}$/.test(k)) continue;
        const n = Math.round(Number(it.supports[k]) || 0);
        if (n > 0) counts[k] = (counts[k] || 0) + n;
      }
    }
    return sanitizeDiag(counts);
  }
  function mathDiagnostics(db, studentCode, checked = audit(db)) {
    const isMath = ['math', 'arithmetic', 'missing', 'quantity'].includes(db?.config?.measure);
    if (!isMath || !db || !Array.isArray(db.rows)) return { patterns: [], sessionsWithDiag: 0, totalInstances: 0 };
    const heldSet = new Set((checked?.held || []).map(h => h.row.sid));
    const counts = Object.create(null);
    let sessionsWithDiag = 0, totalInstances = 0;
    for (const r of db.rows) {
      if (studentCode && r.code !== studentCode) continue;
      if (heldSet.has(r.sid) || !r.diag || typeof r.diag !== 'object') continue;
      let any = false;
      for (const k of Object.keys(r.diag)) {
        const n = r.diag[k];
        if (Number.isInteger(n) && n > 0) {
          counts[k] = (counts[k] || 0) + n;
          totalInstances += n;
          any = true;
        }
      }
      if (any) sessionsWithDiag++;
    }
    const diagLabels = (reader && reader.MATH_DIAG_LABELS) || {};
    const mi = root && root.AlloPacketMathInstruction;
    const secondary = db.config.measure === 'arithmetic' || Number(db.config.grade) >= 6;
    const patterns = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)).map(code => {
      const meta = reader && typeof reader.mathCheckPatternMeta === 'function' ? reader.mathCheckPatternMeta(code) : null;
      const coach = mi && typeof mi.resolveDiagCoaching === 'function' ? mi.resolveDiagCoaching(code) : null;
      const canonCode = (coach && coach.code) || (mi && mi.DIAG_ALIASES && mi.DIAG_ALIASES[code]) || code;
      const skillId = RTI_MATH_STUDIO_SKILL_BY_PATTERN[code] || RTI_MATH_STUDIO_SKILL_BY_PATTERN[canonCode] || (secondary ? 'signedOps' : 'bridge');
      const fallbackLabel = diagLabels[code] || diagLabels[canonCode] || code.replace(/^diag_/, '').replace(/_/g, ' ');
      const route = rtiStudioRouteForCode(canonCode, secondary);
      const rawHref = (coach && coach.studioHref) || (meta && (meta.studioHref || meta.href)) || route.href;
      const studioHref = String(rawHref).replace(/#from=results\b/, '#from=rti');
      const studioLabel = (coach && coach.studioLabel) || (meta && (meta.studioLabel || meta.linkLabel)) || route.label;
      return {
        code,
        count: counts[code],
        label: (coach && coach.label) || fallbackLabel,
        cue: (meta && meta.cue) || ('Target ' + fallbackLabel + ' with visual modeling before timed recall.'),
        studioHref,
        studioLabel,
        visualLessonHref: (meta && meta.visualLessonHref) || 'packets-math-routines.html',
        studioSkill: skillId,
      };
    });
    return { patterns, sessionsWithDiag, totalInstances };
  }
  function validateRecord(db, r) {
    need(obj(r) && typeof r.letter === 'string', 'Unreadable observation.');
    const f = canonical(db, r.letter), id = member(db, r.code);
    need(r.fp === f.fp, 'Form content or protocol changed. Keep earlier results separate.');
    need(inYear(db.config, r.date), 'Check the administration date and school year.');
    need(conditions.includes(r.condition) && typeof r.sid === 'string' && /^[a-f0-9]{64}$/.test(r.sid), 'Unknown administration condition or session.');
    need(integer(r.attempted, 1, f.total) && integer(r.correct, 0, r.attempted) && num(r.seconds, 0.1, f.limit || 600), 'Invalid count or duration.');
    need(typeof r.flag === 'string' && ['', 'Stopped or paused', 'Repeat', 'Check accuracy', 'Timing', 'Supports'].includes(r.flag), 'Unknown review flag.');
    let score = r.correct;
    const digits = ['math', 'arithmetic'].includes(f.measure);
    if (f.lit) {
      score = F.oral(f, id, r.date, r.attempted, r.attempted - r.correct, r.seconds).result.score.score;
      need(f.measure !== 'ran' || (r.attempted - r.correct) * 10 <= r.attempted || r.flag === 'Check accuracy', 'Rapid naming accuracy needs review.');
    } else {
      need(r.seconds === f.limit || r.attempted === f.total || !!r.flag, 'Incomplete timed session.');
      if (digits) {
        const digitLens = f.items.filter(it => !it.practice).map(it => String(Math.abs(Number(it.answer))).length);
        const seqPossible = digitLens.slice(0, r.attempted).reduce((n, d) => n + d, 0);
        const possible = r.flag === 'Stopped or paused'
          ? Math.max(seqPossible, digitLens.slice().sort((a, b) => b - a).slice(0, r.attempted).reduce((n, d) => n + d, 0))
          : seqPossible;
        need(integer(r.digits, 0, possible) && r.seconds >= 20, 'Invalid digits or timing.');
        need(rateMatches(f, r), 'Score and duration disagree.');
        score = r.score;
      }
    }
    need(Number.isFinite(score) && score === r.score, 'Score and counts disagree.');
    const diag = r.diag !== undefined ? sanitizeDiag(r.diag) : null;
    if (r.diag !== undefined && r.diag !== null) need(!!diag, 'Invalid error-pattern summary.');
    const hasSc = r.selfCorrections !== undefined && r.selfCorrections !== null && r.selfCorrections !== '';
    const scVal = hasSc ? Number(r.selfCorrections) : null;
    if (hasSc) need(f.measure === 'orf' && integer(scVal, 0, r.attempted), 'Invalid self-correction count.');
    const out = { sid: r.sid, code: id, date: r.date, letter: r.letter, fp: f.fp, score, correct: r.correct, attempted: r.attempted,
      seconds: r.seconds, digits: digits ? r.digits : null, condition: r.condition, flag: r.flag };
    if (diag) out.diag = diag;
    if (hasSc) out.selfCorrections = scVal;
    return out;
  }
  function oralRecord(db, fields) {
    const { date, letter, attempted, errors, seconds, condition, selfCorrections } = fields;
    const id = member(db, fields.code), f = canonical(db, letter);
    const sc = F.oral(f, id, date, attempted, errors, seconds).result.score;
    const sid = F.digest(['examiner', id, date, letter, f.fp, attempted, errors, seconds]);
    const rec = { sid, date, code: id, letter, fp: f.fp, score: sc.score, correct: attempted - errors, attempted,
      seconds: sc.elapsedS, condition, flag: f.measure === 'ran' && errors * 10 > attempted ? 'Check accuracy' : '' };
    if (selfCorrections !== undefined && selfCorrections !== null && selfCorrections !== '') {
      rec.selfCorrections = Number(selfCorrections);
    }
    return validateRecord(db, rec);
  }
  const PATHWAY_REDIRECT_MSG = 'Guided Pathway or District RTI export file detected. Open in District Progress Console (packets-district-console.html) or import practice minutes under Interventions -> Log a scheduled day below. Excluded from local norms.';
  function isPathwayOrDistrictExportSource(source) {
    if (typeof source !== 'string') return false;
    const trimmed = source.replace(/^\uFEFF/, '').trim();
    if (!trimmed) return false;
    const firstLine = trimmed.split(/\r?\n/, 1)[0].toLowerCase().replace(/["\s]/g, '');
    if (firstLine.startsWith('learner_code,school_id,class_id,benchmark_window')) return true;
    if (trimmed.charAt(0) === '{') {
      try {
        const parsed = JSON.parse(trimmed, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
        const kind = String(parsed.kind || '').toLowerCase();
        if (kind === 'alloflow-reading-pathway-backpack' || kind === 'alloflow-pathway-backpack' ||
            kind === 'alloflow-math-pathway-backpack' || kind === 'alloflow-kiosk-station-backpacks' ||
            kind === 'alloflow-kiosk-station-bundle') return true;
        const act = String(parsed.activity || '').toLowerCase();
        if (act === 'guided_reading_pathway' || act === 'guided_math_pathway') return true;
        const player = String(parsed.player || '').toLowerCase();
        if (player.startsWith('alloflow-reading-pathway/') || player.startsWith('alloflow-math-pathway/')) return true;
        const meas = String((parsed.packet && parsed.packet.measure) || parsed.measure || '').toLowerCase();
        if (meas === 'guided_pathway' || meas === 'guided_reading_pathway' || meas === 'guided_math_pathway') return true;
        if (Array.isArray(parsed.items) && parsed.items.some(it => it && (it.activity === 'guided_reading_pathway' || it.activity === 'guided_math_pathway'))) return true;
      } catch (_) {}
    }
    return false;
  }
  // Re-score the actual sequence with the registered key. A file checksum can
  // catch accidental edits, but it is not a signature or proof of supervision.
  async function digitalRecord(db, source, condition) {
    need(!isPathwayOrDistrictExportSource(source), PATHWAY_REDIRECT_MSG);
    const result = await reader.read(source);
    need(result.ok && !result.bundle && result.sessions.length === 1, 'Use one original student JSON or CSV return per file.');
    const s = result.sessions[0], sc = s.stated;
    const isPathwaySess = Boolean(
      s.pathwayDomain ||
      /^guided-(?:reading|math)-pathway/i.test(String(s.packetId || '')) ||
      (Array.isArray(s.items) && s.items.some(it => it && (it.activity === 'guided_reading_pathway' || it.activity === 'guided_math_pathway')))
    );
    need(!isPathwaySess, PATHWAY_REDIRECT_MSG);
    need(s.mode === 'probe' && sc && /^rti1-/.test(s.packetId), 'Classroom or custom check. Open in Add up results. Excluded from norms.');
    const f = canonical(db, s.form), l = f.lesson;
    need(s.packetId.endsWith('-staff-rehearsal') === !!db.config.rehearsal, 'Keep staff rehearsal returns separate from field studies.');
    need(l && F.packetId(f, db.config) === s.packetId && l.revision === s.packetVersion,
      'Wrong study, calendar, grade, measure or version. Use the original assignment and matching staff study.');
    need(s.integrity === 'ok' && !s.dateFromFile && s.sessionId && !s.sessionId.startsWith('old-'), 'Cannot verify the original file, date or session. Use the unedited return.');
    need(sc.measure === l.check.measure && sc.unit === l.check.scoreUnit && sc.timeLimitS === f.limit &&
      sc.formVersion === String(l.check.formVersion) && sc.scoringVersion === l.check.scoringVersion && !sc.untimed,
      'The timer, scoring or form version differs from the fixed check.');
    need(['time', 'complete'].includes(sc.completion) && sc.score !== null && !sc.noScoreReason, 'No complete timed score. Record the missed check separately.');
    need(s.items.length === f.items.length, 'Incomplete item list.');
    let gap = false;
    let pausedGaps = 0;
    const hasPauseMeta = Number(sc.pauses) > 0 && Array.isArray(sc.flags) && sc.flags.includes('paused');
    const rows = f.items.map((it, i) => {
      const a = s.items[i];
      const isPausedItem = !a.attempted && !a.practice && a.flag === 'paused' && hasPauseMeta;
      need(a.itemId === it.id && a.activity === l.blocks[0].activity && it.practice === a.practice &&
        a.target === String(it.answer) && a.tries <= 1 && (!a.attempted || !gap), 'The item order, key or response count changed.');
      if (isPausedItem) pausedGaps++;
      else if (!a.attempted) gap = true;
      const skipped = a.flag === 'skipped';
      const response = skipped ? '' : a.responses[0];
      const mark = a.attempted ? f.adapter.score(it, it.answer, response) : null;
      const correct = !!(mark && mark.correct && !skipped);
      const digitsCorrect = mark && !a.practice && mark.digitsPossible != null ? (skipped ? 0 : mark.digitsCorrect) : null;
      need(a.correct === correct && (digitsCorrect === null || a.digitsCorrect === digitsCorrect), 'The returned item scores do not match the registered key.');
      return { practice: it.practice, attempted: a.attempted, correct, digitsCorrect, digitsPossible: mark && mark.digitsPossible };
    });
    need(pausedGaps <= (Number(sc.pauses) || 0), 'The item order, key or response count changed.');
    need(sc.completion === 'time' ? sc.elapsedS === f.limit : !gap, 'Check the completion and timing fields.');
    const counted = root.AlloWordSoundsTakeHome.checkScore({ ...l.check, timeLimitS: f.limit }, rows,
      { elapsedMs: sc.elapsedS * 1000, completion: sc.completion });
    const rate = l.check.scoreUnit === 'digits_correct_per_minute';
    need(counted.itemsCorrect === sc.itemsCorrect && counted.itemsAttempted === sc.itemsAttempted && (rate || counted.score === sc.score) &&
      counted.digitsCorrect === sc.digitsCorrect, 'The score does not match the recorded responses and time. Verify the original file.');
    const flag = sc.attempt !== 1 ? 'Repeat' : sc.pauses || sc.hiddenS || sc.flags.length ? 'Stopped or paused'
      : sc.tools && sc.tools.length && condition === 'Standard' ? 'Supports' : '';
    const diag = ['math', 'arithmetic', 'missing', 'quantity'].includes(f.measure) ? extractMathDiag(s) : null;
    const rec = { code: s.learner, date: s.date, sid: F.digest([s.packetId, s.sessionId]), letter: f.letter,
      fp: f.fp, score: sc.score, correct: counted.itemsCorrect, attempted: counted.itemsAttempted, digits: counted.digitsCorrect,
      seconds: sc.elapsedS, condition, flag };
    if (diag) rec.diag = diag;
    return validateRecord(db, rec);
  }
  function append(db, records) {
    const byId = new Map(db.rows.map(r => [r.sid, JSON.stringify(r)])), add = [];
    for (const raw of records) {
      const row = validateRecord(db, raw);
      const old = byId.get(row.sid), next = JSON.stringify(row);
      need(!old || old === next, 'One session has conflicting data or supervision details. Resolve the conflict before adding this batch.');
      if (old) continue;
      add.push(row);
      byId.set(row.sid, next);
    }
    need(db.rows.length + add.length <= cap, 'Study is full. Split into smaller cohorts.');
    db.rows.push(...add);
    return { added: add.length, copies: records.length - add.length };
  }
  function audit(db) {
    const counts = new Map(), days = new Map();
    const bump = (map, key) => map.set(key, (map.get(key) || 0) + 1);
    for (const missed of db.unscored) {
      if (missed.reason !== 'Exposed without score') continue;
      bump(counts, missed.code + '/' + missed.letter);
      if (!'ABC'.includes(missed.letter)) bump(days, missed.code + '/' + missed.date);
    }
    const all = db.rows.map(row => {
      const index = 'ABC'.indexOf(row.letter);
      const window = db.config.windows[index];
      const key = row.code + '/' + row.letter;
      const day = row.code + '/' + row.date;
      bump(counts, key);
      if (!window) bump(days, day);
      return { row, index, window, key, day };
    });
    const good = [[], [], []], monitor = [], comparison = [[], [], []], held = [], reasons = new Map();
    const reserved = new Map(db.assignments.map(r => [r.code + '/' + r.letter, r.season]));
    for (const { row: r, index, window, key, day } of all) {
      const why = [];
      if (r.flag) why.push(r.flag);
      if (!['Standard', 'Access'].includes(r.condition)) why.push(r.condition);
      if (window && (r.date < window[0] || r.date > window[1])) why.push('Outside window');
      if (counts.get(key) > 1) why.push('Repeated form');
      if (!window && days.get(day) > 1) why.push('Multiple probes on one day');
      if (why.length) {
        why.forEach(w => bump(reasons, w));
        held.push({ row: r, why });
      } else if (window) good[index].push(r);
      else if (reserved.has(key)) comparison[reserved.get(key)].push(r);
      else monitor.push(r);
    }
    return { good, monitor, comparison, held, reasons };
  }
  function summary(db, season, checked = audit(db)) {
    const rows = checked.good[season];
    const form = canonical(db, 'ABC'[season]);
    const stats = S.distribution(rows.map(r => r.score), form.lower);
    const n = stats.n, eligible = db.roster.length;
    const got = new Set(rows.map(r => r.code));
    const sites = new Map(), groups = new Map();
    for (const r of db.roster) {
      if (!sites.has(r.site)) sites.set(r.site, { site: r.site, eligible: 0, n: 0 });
      const group = sites.get(r.site);
      group.eligible++;
      if (got.has(r.code)) group.n++;
      const id = r.group || 'Uncoded';
      if (!groups.has(id)) groups.set(id, { id, eligible: 0, n: 0 });
      groups.get(id).eligible++;
      if (got.has(r.code)) groups.get(id).n++;
    }
    const strata = groups.size < 2 ? [] : [...groups.values()];
    // Withhold the entire comparison when a denominator is small so that
    // subtracting displayed counts from the total cannot recover that row.
    const suppressed = strata.some(g => g.eligible < 10);
    const rates = strata.map(g => g.n / g.eligible);
    const gap = suppressed || !strata.length ? null : Math.max(...rates) - Math.min(...rates);
    const missing = db.roster.filter(r => !got.has(r.code));
    const exposed = new Set(seenForms(db).filter(r => r.letter === form.letter).map(r => r.code));
    const makeup = missing.filter(r => !exposed.has(r.code));
    const minimum = S.referenceMinimum(eligible), shortfall = Math.max(0, minimum - n);
    const blocked = [];
    if (db.demo) blocked.push('Sample data');
    if (db.config.rehearsal) blocked.push('Staff rehearsal');
    if (n < 100) blocked.push('Fewer than 100 eligible scores');
    if (!eligible || n / eligible < 0.8) blocked.push('Below 80% roster coverage');
    if ([...sites.values()].some(s => !s.n)) blocked.push('A site has no eligible score');
    if (new Set(stats.marks).size < 3) blocked.push('Too many tied landmarks');
    const ceiling = rows.filter(r => r.attempted === form.total && !form.lower).length;
    const floor = rows.filter(r => !r.score).length;
    return { ...stats, rows, missing, makeup, minimum, shortfall, sites: [...sites.values()], groups: suppressed ? [] : strata, gap, suppressed, eligible, blocked, floor, ceiling,
      access: rows.filter(r => r.condition === 'Access').length,
      held: checked.held.filter(h => h.row.letter === form.letter).length };
  }
  // Return participation status only. Never carry scores, notes, outcomes,
  // group memberships or another study's records into a staffing report.
  function coverage(db, season, checked = audit(db)) {
    need(integer(season, 0, 2), 'Choose a benchmark window.');
    const s = summary(db, season, checked), letter = 'ABC'[season];
    const status = new Map(), reasons = new Map();
    for (const r of db.unscored.filter(r => r.letter === letter).sort((a, b) => a.date.localeCompare(b.date))) {
      if (status.get(r.code) !== 'Exposed') status.set(r.code, r.reason === 'Exposed without score' ? 'Exposed' : r.reason);
    }
    for (const h of checked.held) {
      if (h.row.letter !== letter) continue;
      status.set(h.row.code, 'Held');
      for (const reason of h.why) reasons.set(reason, (reasons.get(reason) || 0) + 1);
    }
    for (const r of s.rows) status.set(r.code, 'Included');
    const counts = { Included: 0, Held: 0, Exposed: 0, Absent: 0, 'Not given': 0, 'No record': 0 };
    for (const { code } of db.roster) {
      if (!status.has(code)) status.set(code, 'No record');
      counts[status.get(code)]++;
    }
    return { measure: db.config.measure, eligible: s.eligible, n: s.n, heldRecords: s.held, gap: s.gap, suppressed: s.suppressed,
      missingSites: s.sites.filter(v => !v.n).length, counts, reasons: [...reasons], status };
  }
  function reconcile(db, file, season) {
    need(db.roster.length && (db.demo ? !file : !!file), 'Use matching staff studies or the built-in exercise.');
    const other = db.demo ? demoCompanion(db) : open(file);
    need(companionMeasures(db).includes(other.config.measure), 'Select a study in the other domain. Use Combine another site for the same measure.');
    need(JSON.stringify({ ...other.config, measure: db.config.measure }) === JSON.stringify(db.config),
      'Match the study code, grade, year, protocol and all three windows before comparing participation.');
    need(JSON.stringify(other.roster) === JSON.stringify(db.roster),
      'The rosters differ. Check the full list of codes, sites and groups in both files. Do not remove absentees.');
    const left = coverage(db, season), right = coverage(other, season);
    let both = 0, first = 0, second = 0, neither = 0;
    const pending = [];
    for (const { code, site } of db.roster) {
      const a = left.status.get(code), b = right.status.get(code);
      if (a === 'Included' && b === 'Included') { both++; continue; }
      if (a === 'Included') first++;
      else if (b === 'Included') second++;
      else neither++;
      pending.push({ code, site, a, b });
    }
    const { status, ...partner } = right;
    const assignments = new Map(db.splits.map(r => [r.code, r.split]));
    const splitConflict = other.splits.some(r => assignments.has(r.code) && assignments.get(r.code) !== r.split);
    return { season, both, first, second, neither, partner, pending, splitConflict };
  }
  function seal(kind, data, version = 1) {
    return { kind: 'packets-rti-' + kind + '/' + version, data, checksum: F.digest([version === 1 ? kind : kind + '/' + version, data]) };
  }
  function unpack(input, kind, version = 1) {
    need(obj(input) && input.kind === 'packets-rti-' + kind + '/' + version && obj(input.data) &&
      input.checksum === F.digest([version === 1 ? kind : kind + '/' + version, input.data]), 'Wrong file type or changed file. Use the original RTI ' + kind + ' file.');
    return input.data;
  }
  // Export landmarks only. No student records, school breakdowns or tails.
  function freeze(db, season, version, date, reviewed) {
    const stats = summary(db, season);
    need(reviewed === true && !stats.blocked.length, 'Review the roster, exclusions, access conditions and distribution before approval.');
    need(validDate(date) && date > db.config.windows[season][1], 'Wait until the day after this window closes to freeze a reference.');
    const f = canonical(db, 'ABC'[season]);
    const { bindReturns, ...scope } = db.config;
    return seal('reference', { ...scope, season, form: f.letter, fp: f.fp, unit: f.unit,
      version: tag(version), date, n: stats.n, eligible: stats.eligible, marks: stats.marks });
  }
  function reference(db, file, season) {
    need(!db.demo && !db.config.rehearsal, 'References are unavailable for practice data.');
    const d = unpack(file, 'reference');
    const f = canonical(db, 'ABC'[season]);
    need(d.season === season && d.grade === f.grade && d.measure === f.measure && d.fp === f.fp &&
      d.form === f.letter && d.unit === f.unit && d.protocol === F.protocol && d.study === db.config.study &&
      d.year === db.config.year && JSON.stringify(d.windows) === JSON.stringify(db.config.windows),
      'This reference does not match the study, year, windows, grade, measure and form.');
    need(validDate(d.date) && d.date > d.windows[season][1] && integer(d.eligible, 100, 4998) &&
      integer(d.n, 100, d.eligible) && d.n >= 0.8 * d.eligible && arr(d.marks, 5) && d.marks.length === 5 &&
      new Set(d.marks).size >= 3 && d.marks.every((v, i) =>
        num(v, 0, 10000) && (!i || (f.lower ? v <= d.marks[i - 1] : v >= d.marks[i - 1]))), 'Invalid reference values.');
    return { version: tag(d.version), date: d.date, n: d.n, eligible: d.eligible, marks: d.marks.slice(), fp: f.fp, lower: f.lower,
      study: d.study, year: d.year, season, windows: d.windows.map(w => w.slice()) };
  }
  function band(ref, row) {
    need(row.fp === ref.fp, 'Wrong form for this comparison.');
    const labels = ['10', '25', '50', '75', '90'];
    const ties = labels.filter((p, i) => ref.marks[i] === row.score);
    if (ties.length) return 'At P' + ties.join(' / P');
    const i = ref.marks.findIndex(v => ref.lower ? v < row.score : v > row.score);
    return i < 0 ? 'Above P90' : i === 0 ? 'Below P10' : 'Between P' + labels[i - 1] + ' and P' + labels[i];
  }
  // Compare aggregate files only. Validate the older reference in its own
  // study scope. Its scores must never become bands for this year's roster.
  function compareYears(db, season, current, file) {
    need(!db.demo && !db.config.rehearsal && integer(season, 0, 2) && current && current.study === db.config.study &&
      current.year === db.config.year && current.season === season && JSON.stringify(current.windows) === JSON.stringify(db.config.windows) &&
      current.fp === canonical(db, 'ABC'[season]).fp, 'Load the current frozen reference first.');
    const d = unpack(file, 'reference'), c = db.config;
    need(d.year < c.year && d.grade === c.grade && d.measure === c.measure && d.season === season &&
      d.protocol === c.protocol && d.fp === current.fp && !d.rehearsal,
    'Choose an earlier school year with the same season, grade, measure, protocol and fixed form.');
    const prior = reference(study(d), file, season);
    const summary = (config, ref) => ({ study: config.study, year: config.year, window: config.windows[season].slice(),
      version: ref.version, date: ref.date, n: ref.n, eligible: ref.eligible, values: ref.marks.slice() });
    return { prior: summary(d, prior), current: summary(c, current),
      changes: current.marks.map((v, i) => Number((v - prior.marks[i]).toFixed(8))) };
  }

  // A room is one scheduled primary class period. When two checks share
  // a period, the coordinator keeps its log once, in the lead study.
  const roomColumns = ['site', 'form', 'room', 'status', 'date', 'minutes', 'observed', 'protocol', 'returns', 'barrier'];
  const roomChoices = { status: ['Pending', 'Complete', 'Missed'], observed: ['Yes', 'No'],
    protocol: ['As planned', 'Changed'], returns: ['Reconciled', 'Review'],
    barrier: ['None', 'Access', 'Device', 'Timing', 'Staffing', 'Schedule', 'Other'] };
  const roomKey = r => [r.site, r.form, r.room].join('/');
  const roomCode = n => 'R' + String(n).padStart(3, '0');
  function emptyRoom(site, form, room) {
    return { site, form, room, status: 'Pending', date: '', minutes: '', observed: '', protocol: '', returns: '', barrier: '' };
  }
  function validateRooms(db, rows) {
    need(arr(rows), 'Invalid room log.');
    const sizes = new Map(), ids = new Set(), counts = new Map();
    for (const { site } of db.roster) sizes.set(site, (sizes.get(site) || 0) + 1);
    const checked = rows.map(r => {
      const { site, form, room, status, date, minutes, observed, protocol, returns, barrier } = r;
      const key = roomKey(r), group = site + '/' + form;
      need(sizes.has(site) && typeof form === 'string' && /^[ABC]$/.test(form) && typeof room === 'string' &&
        /^R\d{3,4}$/.test(room) && roomChoices.status.includes(status) && !ids.has(key), 'Check room code, site, form, status or duplicate row.');
      ids.add(key);
      counts.set(group, (counts.get(group) || 0) + 1);
      const clean = emptyRoom(site, form, room);
      if (status === 'Pending') {
        need(roomColumns.slice(4).every(k => r[k] === ''), 'Leave all checklist fields blank for a pending room.');
        return clean;
      }
      const [start, end] = db.config.windows['ABC'.indexOf(form)];
      need(validDate(date) && date >= start && date <= end && roomChoices.barrier.includes(barrier),
        'Use an in-window date and select a barrier or None.');
      if (status === 'Missed') {
        need(barrier !== 'None' && [minutes, observed, protocol, returns].every(v => v === ''),
          'For a missed class, enter the date and barrier only.');
        return { ...clean, status, date, barrier };
      }
      need(integer(minutes, 1, 480) && roomChoices.observed.includes(observed) && roomChoices.protocol.includes(protocol) &&
        roomChoices.returns.includes(returns), 'Check total room minutes, observation, protocol and return status.');
      return { ...clean, status, date, minutes, observed, protocol, returns, barrier };
    });
    for (const [group, n] of counts) {
      need(n <= sizes.get(group.split('/')[0]), 'More primary rooms than eligible students at this site.');
      for (let i = 1; i <= n; i++) need(ids.has(group + '/' + roomCode(i)), 'Keep all planned rooms, including missed classes.');
    }
    return checked.sort((a, b) => roomKey(a).localeCompare(roomKey(b)));
  }
  function planRooms(db, season, site, total) {
    need(integer(season, 0, 2) && integer(total, 1, db.roster.filter(r => r.site === site).length),
      'Choose a site and enter the number of scheduled primary classes, up to the site roster count.');
    const form = 'ABC'[season];
    const same = r => r.site === site && r.form === form;
    const prior = db.rooms.filter(same);
    need(total >= prior.length, 'Keep the planned denominator. Mark a missed class as Missed.');
    const more = Array.from({ length: total - prior.length }, (_, i) => emptyRoom(site, form, roomCode(prior.length + i + 1)));
    db.rooms = validateRooms(db, db.rooms.concat(more));
  }
  function roomSummary(db, season) {
    const rows = db.rooms.filter(r => r.form === 'ABC'[season]);
    const completed = rows.filter(r => r.status === 'Complete');
    const sites = new Set(db.roster.map(r => r.site));
    rows.forEach(r => sites.delete(r.site));
    return { planned: rows.length, complete: completed.length, unplannedSites: sites.size,
      pending: rows.filter(r => r.status === 'Pending').length, missed: rows.filter(r => r.status === 'Missed').length,
      onTime: completed.filter(r => r.minutes <= 20).length, observed: completed.filter(r => r.observed === 'Yes').length,
      changed: completed.filter(r => r.protocol === 'Changed').length, review: completed.filter(r => r.returns === 'Review').length,
      barriers: roomChoices.barrier.slice(1).map(v => [v, rows.filter(r => r.barrier === v).length]).filter(r => r[1]) };
  }
  function roomTemplate(db, season, site) {
    const rows = db.rooms.filter(r => r.site === site && r.form === 'ABC'[season]);
    need(rows.length, 'Plan the primary class periods first.');
    return [roomColumns.join(','), ...rows.map(r => roomColumns.map(k => r[k]).join(','))].join('\r\n');
  }
  function recordRooms(db, season, site, entries, correct = false) {
    const map = new Map(db.rooms.map(r => [roomKey(r), r])), keys = new Set();
    let added = 0;
    for (const r of entries) {
      const key = roomKey(r), old = map.get(key);
      need(r.form === 'ABC'[season] && r.site === site && old && !keys.has(key), 'Use each planned room once for this site and window.');
      keys.add(key);
      if (roomColumns.every(k => r[k] === old[k])) continue;
      need(old.status === 'Pending' || (correct && entries.length === 1), 'A completed room log differs. Verify it and correct that room individually.');
      map.set(key, r);
      added++;
    }
    db.rooms = validateRooms(db, [...map.values()]);
    return { added, copies: entries.length - added };
  }
  function importRooms(db, season, site, text) {
    const entries = csv(text, roomColumns).map(r => ({
      ...r, minutes: r.minutes === '' ? '' : /^\d{1,3}$/.test(r.minutes) ? Number(r.minutes) : NaN
    }));
    return recordRooms(db, season, site, entries);
  }

  function intervention(db, kind, entry, starts) {
    const id = member(db, entry.code);
    const date = entry.date;
    need(inYear(db.config, date), 'Use a date in the school year.');
    const base = { code: id, date };
    if (kind === 'plans') {
      const lower = !!(F.specs[db.config.measure] && F.specs[db.config.measure].lower);
      need(num(entry.baseline, 0, 10000) && num(entry.goal, 0, 10000) && inYear(db.config, entry.target) && entry.target > date &&
        integer(entry.minutes, 1, 480) && integer(entry.frequency, 1, 7) && integer(entry.size, 1, 100), 'Check the goal, dates, group size and weekly schedule.');
      need(lower ? entry.goal < entry.baseline : entry.goal > entry.baseline,
        lower ? 'Set a goal time lower than the baseline for this timed measure.' : 'Set a goal higher than the baseline.');
      return { ...base, focus: note(entry.focus, true), strategy: note(entry.strategy, true), baseline: entry.baseline,
        goal: entry.goal, target: entry.target, minutes: entry.minutes, frequency: entry.frequency, size: entry.size };
    }
    const hasPlan = starts ? starts.has(id) && starts.get(id) <= date : db.plans.some(p => p.code === id && p.date <= date);
    need(hasPlan, 'Enter a plan first and use a date on or after its start.');
    if (kind === 'visits') {
      need(['Present', 'Absent', 'Canceled'].includes(entry.attendance) && integer(entry.minutes, 0, 480) &&
        (entry.attendance === 'Present' || !entry.minutes) && ['As planned', 'Partial', 'Changed', 'Not delivered'].includes(entry.fidelity) &&
        (entry.minutes > 0) === (entry.fidelity !== 'Not delivered'), 'Check attendance, minutes and implementation.');
      return { ...base, minutes: entry.minutes, attendance: entry.attendance, fidelity: entry.fidelity, note: note(entry.note) };
    }
    need(kind === 'reviews' && ['Continue', 'Change', 'Gather evidence', 'Consult team', 'Conclude'].includes(entry.action) &&
      inYear(db.config, entry.next) && entry.next > date, 'Choose a team decision and a later follow-up date.');
    return { ...base, action: entry.action, next: entry.next, note: note(entry.note, true) };
  }
  function log(db, kind, entry) {
    const item = intervention(db, kind, entry);
    const rows = db[kind];
    need(rows.length < cap && !rows.some(r => r.code === item.code && r.date === item.date),
      'A record of this type already exists for this code and date. Log daily totals.');
    rows.push(item);
  }
  // A day's intervention log is independent from the test observations.
  // Validate the entire batch before inserting anything, including on reopen.
  const visitColumns = ['code', 'date', 'attendance', 'minutes', 'fidelity'];
  function historyBatch(db, kind, entries, allowCopies = false) {
    need(arr(entries), 'Invalid intervention history.');
    const starts = new Map();
    for (const p of db.plans) {
      if (!starts.has(p.code) || starts.get(p.code) > p.date) starts.set(p.code, p.date);
    }
    const key = r => r.code + '/' + r.date;
    const current = new Map(db[kind].map(r => [key(r), r]));
    const add = [];
    for (const entry of entries) {
      const r = intervention(db, kind, entry, starts);
      const prior = current.get(key(r));
      if (prior) {
        need(allowCopies && visitColumns.every(c => r[c] === prior[c]),
          'Check the duplicate or conflicting record for ' + r.code + ' on ' + r.date + '. Enter one total per day.');
      } else {
        add.push(r);
        current.set(key(r), r);
      }
    }
    need(current.size <= cap, 'Too many intervention records.');
    db[kind].push(...add);
    return { added: add.length, copies: entries.length - add.length };
  }
  function visitTemplate(db, date, scheduledOnly = db.instruction.length > 0) {
    need(inYear(db.config, date), 'Choose a day in the study year.');
    const phase = phaseLookup(db);
    const codes = new Set((scheduledOnly ? db.instruction.filter(r => r.date === date) :
      db.plans.filter(p => p.date <= date && !phase(p.code, date).ended)).map(p => p.code));
    for (const entry of db.visits) if (entry.date === date) codes.delete(entry.code);
    need(codes.size, scheduledOnly ? 'No scheduled day is missing a log for this date. Check the instruction calendar.' :
      'No started plan needs a log for this date.');
    return [visitColumns.join(','), ...[...codes].sort().map(id => id + ',' + date + ',,,')].join('\r\n');
  }
  function importVisits(db, source) {
    const visits = csv(source, visitColumns).map(v => ({
      ...v, minutes: /^\d{1,3}$/.test(v.minutes) ? Number(v.minutes) : NaN, note: ''
    }));
    return historyBatch(db, 'visits', visits, true);
  }
  function cleanPathwayNotePart(raw, maxLen) {
    return String(raw == null ? '' : raw)
      .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 120);
  }
  function parseIsoDateFromValue(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
      const d = new Date(raw);
      return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
    }
    const s = String(raw || '').trim();
    const m = /^(20\d\d-\d\d-\d\d)/.exec(s);
    if (m && validDate(m[1])) return m[1];
    if (s && Number.isFinite(Date.parse(s))) {
      const iso = new Date(Date.parse(s)).toISOString().slice(0, 10);
      return validDate(iso) ? iso : '';
    }
    return '';
  }
  function unpackPathwayVisitRecords(parsed) {
    const out = [];
    const visit = (node, inheritedDomain) => {
      if (!node || typeof node !== 'object' || Array.isArray(node)) return;
      if (node.kind === 'alloflow-take-home-submission' && obj(node.takeHomeResult)) {
        visit(node.takeHomeResult, inheritedDomain);
        return;
      }
      if (node.kind === 'alloflow-kiosk-station-backpacks' && Array.isArray(node.backpacks)) {
        node.backpacks.slice(0, 60).forEach(bp => visit(bp, node.domain || inheritedDomain));
        return;
      }
      if (node.kind === 'alloflow-kiosk-station-bundle' && Array.isArray(node.sessions)) {
        node.sessions.slice(0, 40).forEach(sess => visit(sess, node.domain || inheritedDomain));
        return;
      }
      const kind = String(node.kind || '').toLowerCase();
      const act = String(node.activity || '').toLowerCase();
      const player = String(node.player || '').toLowerCase();
      const packetId = String(node.lessonId || (node.packet && node.packet.id) || node.packetId || '').toLowerCase();
      const isMathBp = kind === 'alloflow-math-pathway-backpack';
      const isReadBp = kind === 'alloflow-reading-pathway-backpack' || kind === 'alloflow-pathway-backpack';
      const isMathResult = !isMathBp && !isReadBp && kind === 'alloflow-take-home-result' && (
        node.domain === 'math' || act === 'guided_math_pathway' || packetId.includes('math-pathway') ||
        player.startsWith('alloflow-math-pathway/') ||
        (Array.isArray(node.items) && node.items.some(it => it && it.activity === 'guided_math_pathway'))
      );
      const isReadResult = !isMathBp && !isReadBp && !isMathResult && kind === 'alloflow-take-home-result' && (
        node.domain === 'reading' || act === 'guided_reading_pathway' || packetId.includes('reading-pathway') ||
        player.startsWith('alloflow-reading-pathway/') ||
        (node.packet && node.packet.measure === 'guided_pathway') ||
        (Array.isArray(node.items) && node.items.some(it => it && (it.activity === 'guided_reading_pathway' || it.activity === 'pathway_step')))
      );
      if (!isMathBp && !isReadBp && !isMathResult && !isReadResult) return;
      const domain = (isMathBp || isMathResult || inheritedDomain === 'math') ? 'math' : 'reading';
      const maxStep = domain === 'math' ? 17 : 16;
      const rawStep = Number(node.currentStep) || (node.packet && Number(node.packet.pathwayStep)) ||
        (node.score && node.score.measure === 'guided_pathway' ? Number(node.score.value) : 0) || 1;
      const step = Math.max(1, Math.min(maxStep, Math.round(rawStep) || 1));
      const rawLearner = String(node.learnerCode || node.learner || node.learnerName || '').trim();
      const date = parseIsoDateFromValue(node.finishedLocal || node.finishedAt || node.updatedAt || node.startedLocal);
      let minutes = 0;
      if (Number(node.activeSeconds) > 0) minutes = Math.round(Number(node.activeSeconds) / 60);
      else if (Number(node.activeMinutes) > 0) minutes = Math.round(Number(node.activeMinutes));
      else if (Number(node.activeMs) > 0) minutes = Math.round(Number(node.activeMs) / 60000);
      else if (Number(node.durationMs) > 0) minutes = Math.round(Number(node.durationMs) / 60000);
      const hasWork = (Number(node.activeSeconds) > 0 || Number(node.activeMs) > 0 || Number(node.durationMs) > 0 ||
        (Array.isArray(node.attemptHistory) && node.attemptHistory.length > 0) ||
        (Array.isArray(node.items) && node.items.length > 0));
      if (minutes <= 0 && hasWork) minutes = 1;
      minutes = Math.max(0, Math.min(480, minutes));
      const hist = Array.isArray(node.attemptHistory) ? node.attemptHistory : (Array.isArray(node.items) ? node.items : []);
      const lastItem = hist.length ? hist[hist.length - 1] : null;
      const skillRaw = (lastItem && (lastItem.strand || lastItem.skillCode || lastItem.skill || lastItem.taught_from)) ||
        node.focusSkill || node.strand || '';
      const skillPart = cleanPathwayNotePart(String(skillRaw).replace(/_/g, ' '), 60);
      const label = (domain === 'math' ? 'Guided Math Pathway' : 'Guided Reading Pathway') +
        ' · Step ' + step + (skillPart ? (' · ' + skillPart) : '');
      out.push({ rawLearner, date, minutes, note: cleanPathwayNotePart(label, 220), domain, step });
    };
    visit(parsed, '');
    return out;
  }
  // Norm-safe bridge: imports Guided Reading (1-16) / Guided Math (1-17) session minutes strictly
  // into db.visits (Implementation Log) for matching study codes without touching db.rows norms.
  function importPathwayVisits(db, sources, opts = {}) {
    need(!db.demo && db.roster.length, 'Load the coded roster before importing Pathway practice logs.');
    const list = Array.isArray(sources) ? sources : [sources];
    const rosterSet = new Set(db.roster.map(r => r.code));
    const starts = new Map();
    for (const p of db.plans) {
      if (!starts.has(p.code) || starts.get(p.code) > p.date) starts.set(p.code, p.date);
    }
    const existingKeys = new Set(db.visits.map(r => r.code + '/' + r.date));
    const byKey = new Map();
    let totalRead = 0, skippedUnmatched = 0, skippedNoPlan = 0, skippedOutOfYear = 0, skippedExisting = 0, skippedNoMinutes = 0;

    for (const src of list) {
      let parsed = null;
      if (typeof src === 'string') {
        try {
          parsed = JSON.parse(src.replace(/^\uFEFF/, ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
        } catch (_) { parsed = null; }
      } else if (obj(src)) {
        parsed = src;
      }
      if (!parsed) continue;
      const recs = unpackPathwayVisitRecords(parsed);
      for (const rec of recs) {
        totalRead += 1;
        const normCode = rec.rawLearner.trim().toUpperCase();
        if (!rosterSet.has(normCode)) { skippedUnmatched += 1; continue; }
        const date = rec.date || (opts.fallbackDate && validDate(opts.fallbackDate) ? opts.fallbackDate : '');
        if (!date || !inYear(db.config, date)) { skippedOutOfYear += 1; continue; }
        if (!(rec.minutes > 0)) { skippedNoMinutes += 1; continue; }
        if (!starts.has(normCode) || starts.get(normCode) > date) { skippedNoPlan += 1; continue; }
        const key = normCode + '/' + date;
        if (existingKeys.has(key)) { skippedExisting += 1; continue; }
        if (!byKey.has(key)) {
          byKey.set(key, { code: normCode, date, attendance: 'Present', minutes: rec.minutes, fidelity: 'As planned', notes: [rec.note] });
        } else {
          const cur = byKey.get(key);
          cur.minutes = Math.min(480, cur.minutes + rec.minutes);
          if (rec.note && !cur.notes.includes(rec.note)) cur.notes.push(rec.note);
        }
      }
    }
    need(totalRead > 0, 'No Guided Reading or Guided Math Pathway backpack or session JSON records were found in the chosen file(s).');
    const entries = [...byKey.values()].map(v => ({
      code: v.code,
      date: v.date,
      attendance: v.attendance,
      minutes: v.minutes,
      fidelity: v.fidelity,
      note: cleanPathwayNotePart(v.notes.join(' | '), 240)
    }));
    const res = entries.length ? historyBatch(db, 'visits', entries, true) : { added: 0, copies: 0 };
    return {
      added: res.added,
      copies: res.copies,
      totalRead,
      skippedUnmatched,
      skippedNoPlan,
      skippedOutOfYear,
      skippedExisting,
      skippedNoMinutes
    };
  }
  // Keep the approved instructional calendar independent from both the log
  // of actual minutes and the schedule of monitoring probes.
  const instructionColumns = ['code', 'date', 'minutes'];
  const dayKey = r => r.code + '/' + r.date;
  function phaseLookup(db) {
    const plans = new Map(), closed = new Map();
    for (const p of db.plans) {
      if (!plans.has(p.code)) plans.set(p.code, []);
      plans.get(p.code).push(p);
    }
    for (const r of db.reviews) if (r.action === 'Conclude') {
      if (!closed.has(r.code)) closed.set(r.code, []);
      closed.get(r.code).push(r.date);
    }
    for (const items of plans.values()) items.sort((a, b) => b.date.localeCompare(a.date));
    return (id, date) => {
      const p = plans.get(id)?.find(item => item.date <= date);
      const ended = !!(p && closed.get(id)?.some(end => end >= p.date && end < date));
      return { plan: p, active: !!p && p.target >= date && !ended, ended };
    };
  }
  function validateInstruction(db, rows) {
    need(arr(rows), 'Use up to 25,000 scheduled instruction days in this study.');
    const seen = new Set(), phase = phaseLookup(db);
    return rows.map(r => {
      const code = member(db, r.code), { date, minutes } = r;
      need(inYear(db.config, date) && phase(code, date).plan && integer(minutes, 1, 480),
        'Use a date on or after the first plan in this school year and 1–480 planned minutes per day.');
      const key = code + '/' + date;
      need(!seen.has(key), 'Duplicate instruction day for ' + code + ' on ' + date + '.');
      seen.add(key);
      return { code, date, minutes };
    }).sort((a, b) => a.date.localeCompare(b.date) || a.code.localeCompare(b.code));
  }
  function instructionCsv(rows) {
    return [instructionColumns.join(','), ...rows.map(r => [r.code, r.date, r.minutes].join(','))].join('\r\n');
  }
  function instructionTemplate(db, start, end, weekdays, selected = []) {
    need(inYear(db.config, start) && inYear(db.config, end) && start <= end, 'Choose ordered dates within this school year.');
    need(arr(weekdays, 7) && weekdays.length && weekdays.every(n => integer(n, 0, 6)), 'Choose the days of instruction.');
    need(arr(selected, 4998), 'Check the selected student codes.');
    const plans = new Set(db.plans.map(p => p.code));
    const codes = selected.length ? new Set(selected.map(id => member(db, id))) : plans;
    need([...codes].every(id => plans.has(id)), 'Enter a plan for each selected student first.');
    const output = [], phase = phaseLookup(db), known = new Set(db.instruction.map(dayKey));
    for (let i = S.day(start); i <= S.day(end); i++) {
      const time = new Date(i * 86400000);
      if (!weekdays.includes(time.getUTCDay())) continue;
      const date = time.toISOString().slice(0, 10);
      for (const code of codes) {
        const { plan, active } = phase(code, date);
        if (!active || known.has(code + '/' + date)) continue;
        output.push({ code, date, minutes: plan.minutes });
        need(output.length <= 4998, 'Split the calendar into batches of up to 4,998 days. Choose fewer students or a shorter period.');
      }
    }
    need(output.length, 'No new days match. Check dates, weekdays, active plans and the existing calendar.');
    return instructionCsv(output);
  }
  function instructionBatch(db, source) {
    const rows = csv(source, instructionColumns).map(r => ({ ...r, minutes: /^\d{1,3}$/.test(r.minutes) ? Number(r.minutes) : NaN }));
    const prior = new Map(db.instruction.map(r => [dayKey(r), r]));
    const add = [], phase = phaseLookup(db);
    let check = 0;
    for (const r of validateInstruction(db, rows)) {
      const saved = prior.get(dayKey(r));
      need(!saved || r.minutes === saved.minutes, 'Different minutes for ' + r.code + ' on ' + r.date + '. Check the original calendar.');
      if (saved) continue;
      const { active, plan } = phase(r.code, r.date);
      if (!active || plan.minutes !== r.minutes) check++;
      add.push(r);
    }
    return { instruction: validateInstruction(db, db.instruction.concat(add)), added: add.length,
      copies: rows.length - add.length, check, minutes: add.reduce((total, r) => total + r.minutes, 0) };
  }
  function delivery(db, through, selected) {
    need(validDate(through), 'Choose a date for the instruction review.');
    const include = r => !selected || r.code === selected;
    const planned = db.instruction.filter(include), phase = phaseLookup(db);
    const logs = new Map(db.visits.filter(r => include(r) && r.date <= through).map(r => [dayKey(r), r]));
    const summary = { through, due: 0, logged: 0, delivered: 0, absent: 0, canceled: 0, asPlanned: 0,
      upcoming: 0, plannedMinutes: 0, actualMinutes: 0, creditedMinutes: 0, missingMinutes: 0, check: 0 };
    const rows = planned.map(r => {
      const day = { code: r.code, date: r.date, planned: r.minutes, actual: null, fidelity: '', status: 'Upcoming', check: '' };
      if (r.date > through) { summary.upcoming++; return day; }
      const { active, plan } = phase(r.code, r.date);
      day.check = !active ? 'Check phase' : plan.minutes !== r.minutes ? 'Check planned minutes' : '';
      if (day.check) summary.check++;
      summary.due++;
      summary.plannedMinutes += r.minutes;
      const entry = logs.get(dayKey(r));
      if (!entry) {
        day.status = 'Missing log';
        summary.missingMinutes += r.minutes;
        return day;
      }
      logs.delete(dayKey(r));
      day.actual = entry.minutes;
      day.fidelity = entry.fidelity;
      day.status = entry.attendance;
      summary.logged++;
      summary.actualMinutes += entry.minutes;
      // An extended session cannot make up another missing day in this ratio.
      summary.creditedMinutes += Math.min(entry.minutes, r.minutes);
      if (entry.minutes) summary.delivered++;
      if (entry.attendance === 'Absent') summary.absent++;
      if (entry.attendance === 'Canceled') summary.canceled++;
      if (entry.fidelity === 'As planned' && entry.minutes >= r.minutes) summary.asPlanned++;
      return day;
    });
    const extra = [...logs.values()].map(r => ({ code: r.code, date: r.date, planned: null, actual: r.minutes,
      fidelity: r.fidelity, status: r.attendance, check: 'No scheduled day' }));
    const starts = db.plans.filter(p => include(p) && p.date <= through);
    const scheduled = new Set();
    for (const r of planned) {
      const x = phase(r.code, r.date);
      if (x.active) scheduled.add(dayKey(x.plan));
    }
    const unscheduled = starts.filter(p => !scheduled.has(dayKey(p))).map(({ code, date }) => ({ code, date }));
    return { ...summary, missing: summary.due - summary.logged, rows, extra, unscheduled };
  }
  function missingLogs(db, through) {
    const missing = delivery(db, through).rows.filter(r => r.status === 'Missing log');
    need(missing.length, 'There are no missing logs through that date.');
    need(missing.length <= 4998, 'Choose an earlier review date for the first 4,998 or fewer missing days.');
    return [visitColumns.join(','), ...missing.map(r => r.code + ',' + r.date + ',,,')].join('\r\n');
  }
  // Instructional visits, an extra form-comparison session and a scheduled
  // monitoring probe have different denominators. Match probes by code and
  // actual scheduled day only, without searching for a better nearby score.
  const scheduleColumns = ['code', 'scheduled', 'rescheduled'];
  const slotKey = r => r.code + '/' + r.scheduled;
  function validateSchedule(db, rows) {
    need(arr(rows), 'Too many scheduled probes.');
    const first = new Map(), original = new Set(), effective = new Set();
    for (const p of db.plans) if (!first.has(p.code) || p.date < first.get(p.code)) first.set(p.code, p.date);
    return rows.map(r => {
      const code = member(db, r.code), { scheduled, rescheduled } = r;
      const day = rescheduled || scheduled;
      need(first.has(code) && inYear(db.config, scheduled) && scheduled >= first.get(code) &&
        (rescheduled === '' || (inYear(db.config, rescheduled) && rescheduled >= first.get(code) && rescheduled !== scheduled)),
      'Enter scheduled dates on or after the first plan in this study year. Leave unchanged dates blank in rescheduled.');
      const key = code + '/' + scheduled, actual = code + '/' + day;
      need(!original.has(key) && !effective.has(actual), 'Use one planned monitoring probe per code and day. Check changed dates.');
      original.add(key);
      effective.add(actual);
      return { code, scheduled, rescheduled };
    }).sort((a, b) => slotKey(a).localeCompare(slotKey(b)));
  }
  function scheduleTemplate(db, start, count, interval) {
    need(inYear(db.config, start) && integer(count, 1, 40) && integer(interval, 1, 56),
      'Choose a first date, 1–40 checks and 1–56 days between checks.');
    const output = [scheduleColumns.join(',')], existing = new Set(db.schedule.map(slotKey));
    for (const r of db.schedule) if (r.rescheduled) existing.add(r.code + '/' + r.rescheduled);
    const ids = new Set(db.plans.map(p => p.code)), phase = phaseLookup(db);
    for (let i = 0; i < count; i++) {
      const day = new Date((S.day(start) + i * interval) * 86400000).toISOString().slice(0, 10);
      need(inYear(db.config, day), 'The last planned check would be outside the school year.');
      for (const id of ids) {
        if (!phase(id, day).active || existing.has(id + '/' + day)) continue;
        output.push([id, day, ''].join(','));
        need(output.length <= 4999, 'Shorten the series to at most 4,998 new slots.');
      }
    }
    need(output.length > 1 && output.length <= 4999, 'Choose dates with active plans and up to 4,998 new slots. Shorten the series if needed.');
    return output.join('\r\n');
  }
  // Preview changes before committing a batch. Omitting a slot never removes it.
  function scheduleBatch(db, source) {
    const rows = csv(source, scheduleColumns);
    const map = new Map(db.schedule.map(r => [slotKey(r), r])), seen = new Set();
    let added = 0, moved = 0;
    for (const r of rows) {
      r.code = member(db, r.code);
      const key = slotKey(r), prior = map.get(key);
      need(!seen.has(key), 'Duplicate scheduled code and date in the CSV.');
      seen.add(key);
      if (!prior) added++;
      else if (prior.rescheduled !== r.rescheduled) moved++;
      map.set(key, r);
    }
    return { schedule: validateSchedule(db, [...map.values()]), added, moved, copies: rows.length - added - moved };
  }
  function monitoring(db, through, checked = audit(db)) {
    need(validDate(through), 'Choose a review date.');
    const key = r => r.code + '/' + r.date;
    const used = new Map(), reserved = new Set(db.assignments.map(r => r.code + '/' + r.letter));
    const isProbe = r => !'ABC'.includes(r.letter) && !reserved.has(r.code + '/' + r.letter);
    for (const r of db.unscored) {
      if (!isProbe(r)) continue;
      if (used.get(key(r)) !== 'Exposed') used.set(key(r), r.reason === 'Exposed without score' ? 'Exposed' : r.reason);
    }
    for (const { row } of checked.held) if (isProbe(row)) used.set(key(row), 'Held');
    for (const r of checked.monitor) used.set(key(r), 'Usable');
    const counts = { Usable: 0, Held: 0, Exposed: 0, Absent: 0, 'Not given': 0, 'No record': 0, Upcoming: 0 };
    const phase = phaseLookup(db), covered = new Set();
    const rows = db.schedule.map(r => {
      const date = r.rescheduled || r.scheduled;
      const point = phase(r.code, date);
      if (point.active) covered.add(dayKey(point.plan));
      const status = date > through ? 'Upcoming' : used.get(r.code + '/' + date) || 'No record';
      counts[status]++;
      return { ...r, date, status, check: point.active ? '' : point.ended ? 'After conclusion' : 'After target' };
    });
    const due = rows.length - counts.Upcoming;
    const plans = db.plans.filter(p => p.date <= through);
    const gaps = plans.filter(p => !covered.has(dayKey(p))).map(({ code, date }) => ({ code, date }));
    const started = new Set(plans.map(p => p.code));
    const scheduled = new Set(rows.map(r => r.code));
    const unscheduled = [...started].filter(code => !scheduled.has(code)).sort();
    return { through, due, usable: counts.Usable, counts, rows, started: started.size, unscheduled, phases: plans.length, gaps,
      moved: rows.filter(r => r.rescheduled).length };
  }
  function progress(db, id, checked = audit(db)) {
    const plans = db.plans.filter(r => r.code === id).sort((a, b) => a.date.localeCompare(b.date));
    return plans.map((p, i) => {
      const end = plans[i + 1]?.date || '9999-01-01';
      const time = r => r.code === id && r.date >= p.date && r.date < end;
      const byDate = (a, b) => a.date.localeCompare(b.date);
      const reviews = db.reviews.filter(time).sort(byDate);
      // A conclusion includes its own day. Keep later records visible,
      // without assigning them to a closed phase or a future new phase.
      const closed = reviews.find(r => r.action === 'Conclude')?.date || null;
      const within = r => time(r) && (!closed || r.date <= closed);
      const after = r => closed && time(r) && r.date > closed;
      const points = checked.monitor.filter(within).sort(byDate), visits = db.visits.filter(within).sort(byDate);
      const minutes = visits.reduce((s, v) => s + v.minutes, 0);
      const planned = visits.length * p.minutes;
      const delivered = visits.filter(v => v.minutes > 0).length;
      const weekly = (p.goal - p.baseline) * 7 / (S.day(p.target) - S.day(p.date));
      return { plan: p, points, ...S.growth(points), weekly, minutes, planned, delivered, visits, reviews, closed,
        afterPoints: closed ? checked.monitor.filter(after).sort(byDate) : [], afterVisits: closed ? db.visits.filter(after).sort(byDate) : [],
        asPlanned: visits.filter(v => v.fidelity === 'As planned').length };
    });
  }
  // A planned comparison is distinct from an exploratory pair found after
  // the fact. Reserve the supplemental form before either check is seen.
  function validateAssignments(db, rows) {
    need(arr(rows), 'Invalid form assignments.');
    const keys = new Set(), reserved = new Set(), letters = new Map();
    return rows.map(r => {
      const code = member(db, r.code), { season, letter, order, anchorFp, fp } = r;
      const key = code + '/' + season, alt = code + '/' + letter;
      need(integer(season, 0, 2) && F.list(db.config.measure).slice(3).includes(letter) &&
        ['probe', 'benchmark'].includes(order) && canonical(db, 'ABC'[season]).fp === anchorFp && canonical(db, letter).fp === fp,
      'Check form assignments, order and registered versions.');
      need(!keys.has(key) && !reserved.has(alt) && (!letters.has(season) || letters.get(season) === letter),
        'Use a single alternate per window and a fresh form per student.');
      keys.add(key);
      reserved.add(alt);
      letters.set(season, letter);
      return { code, season, letter, order, anchorFp, fp };
    }).sort((a, b) => a.season - b.season || a.code.localeCompare(b.code));
  }
  function randomIndex(n) {
    need(root.crypto?.getRandomValues, 'Use a browser with secure randomness.');
    const word = new Uint32Array(1), limit = Math.floor(4294967296 / n) * n;
    do { root.crypto.getRandomValues(word); } while (word[0] >= limit);
    return word[0] % n;
  }
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
  function assignForms(db, season, letter, source) {
    need(!db.demo && integer(season, 0, 2) && !db.assignments.some(r => r.season === season),
      'Use a window without an existing assignment. Preserve the original allocation.');
    need(F.list(db.config.measure).slice(3).includes(letter) && root.crypto?.getRandomValues,
      'Select an alternate form and use a browser with secure randomness.');
    const volunteers = csv(source, ['code']);
    need(volunteers.length >= 2, 'Include at least two eligible volunteers for the two orders.');
    const benchmark = 'ABC'[season], seen = new Set();
    const roster = new Map(db.roster.map(r => [r.code, r.site])), sites = new Map();
    const exclude = new Set(db.plans.map(r => r.code));
    for (const r of seenForms(db).concat(db.assignments)) if ([letter, benchmark].includes(r.letter)) exclude.add(r.code);
    for (const v of volunteers) {
      const code = member(db, v.code), site = roster.get(code);
      need(!seen.has(code) && !exclude.has(code), 'Check ' + code + ' for duplicate listing, intervention, reserved material or prior exposure.');
      seen.add(code);
      if (!sites.has(site)) sites.set(site, []);
      sites.get(site).push(code);
    }
    // Shuffle within each site. Continuing the alternating sequence across
    // sites balances the entire cohort as well as each site's two orders.
    const next = [];
    let turn = randomIndex(2);
    const anchorFp = canonical(db, benchmark).fp, fp = canonical(db, letter).fp;
    for (const ids of sites.values()) {
      for (const code of shuffle(ids)) next.push({ code, season, letter, order: turn++ % 2 ? 'probe' : 'benchmark', anchorFp, fp });
    }
    db.assignments = validateAssignments(db, db.assignments.concat(next));
  }
  function comparisonStatus(db, season, checked = audit(db)) {
    const assignments = db.assignments.filter(r => r.season === season);
    if (!assignments.length) return null;
    const benchmark = 'ABC'[season], letter = assignments[0].letter;
    const anchors = new Map(checked.good[season].map(r => [r.code, r.date]));
    const probes = new Map(checked.comparison[season].map(r => [r.code, r.date]));
    const exposed = new Set(seenForms(db).filter(r => [benchmark, letter].includes(r.letter)).map(r => r.code + '/' + r.letter));
    const rows = assignments.map(({ code, order }) => {
      const anchor = anchors.get(code), probe = probes.get(code);
      const gap = anchor && probe ? S.day(probe) - S.day(anchor) : null;
      const first = order === 'benchmark' ? benchmark : letter, second = first === letter ? benchmark : letter;
      const held = (!anchor && exposed.has(code + '/' + benchmark)) || (!probe && exposed.has(code + '/' + letter));
      const status = held ? 'Held or exposed' : gap == null ? (anchor || probe ? 'Incomplete' : 'Waiting')
        : gap === 0 ? 'Same day' : Math.abs(gap) > 7 ? 'Outside 7 days'
        : (gap > 0) === (order === 'benchmark') ? 'As assigned' : 'Reversed';
      return { code, first, second, anchor: anchor || '', probe: probe || '', status };
    });
    const count = status => rows.filter(r => r.status === status).length;
    return { letter, rows, benchmarkFirst: rows.filter(r => r.first === benchmark).length,
      asAssigned: count('As assigned'), reversed: count('Reversed'), sameDay: count('Same day'), late: count('Outside 7 days'),
      held: count('Held or exposed'), missing: count('Waiting') + count('Incomplete') };
  }
  // Outcome labels come from an independent local criterion, never from a
  // percentile of the sample being evaluated. Pair by code and benchmark.
  const columns = ['code', 'date', 'criterion', 'value', 'risk', 'split', 'group', 'second', 'retest'];
  function outcome(db, season, r) {
    need(integer(season, 0, 2) && validDate(r.date) && ['development', 'holdout'].includes(r.split) &&
      [0, 1, null].includes(r.risk) && num(r.value, -100000, 100000) &&
      [r.second, r.retest].every(v => v === null || num(v, 0, 10000)), 'Check the dated outcome, risk label and study split.');
    return { code: member(db, r.code), season, date: r.date, criterion: tag(r.criterion), value: r.value, risk: r.risk,
      split: r.split, group: r.group === '' ? '' : tag(r.group), second: r.second, retest: r.retest };
  }
  const outcomeKey = r => [r.code, r.season, r.criterion].join('/');
  function criteria(db, season) {
    return [...new Set(db.outcomes.concat(db.rules).filter(r => r.season === season).map(r => r.criterion))].sort();
  }
  // A missing row in a replacement upload cannot erase a prior holdout
  // assignment. The registry stores no outcome values or risk labels.
  function studySplits(db, existing, records) {
    need(arr(existing, 4998), 'Invalid sample assignments.');
    const known = new Map();
    for (const r of existing) {
      const id = member(db, r.code);
      need(!known.has(id) && ['development', 'holdout'].includes(r.split), 'Check the unique sample assignments.');
      known.set(id, r.split);
    }
    for (const r of records) {
      const id = member(db, r.code);
      need(['development', 'holdout'].includes(r.split) && (!known.has(id) || known.get(id) === r.split),
        'Keep each student in the same study split.');
      known.set(id, r.split);
    }
    return [...known].map(([code, split]) => ({ code, split })).sort((a, b) => a.code.localeCompare(b.code));
  }
  // Assign every eligible code, including those who may later have no
  // usable score. Never use outcomes or scores to construct the groups.
  function checkAllocation(db, allocation, splits) {
    if (allocation === null) return null;
    need(obj(allocation) && db.roster.length && db.roster.length === splits.length &&
      ((allocation.method === 'draw' && integer(allocation.share, 0, 100)) ||
       (allocation.method === 'list' && allocation.share === null)), 'Check the complete study split and allocation method.');
    return { method: allocation.method, share: allocation.share };
  }
  function allocate(db, source) {
    need(!db.demo && db.roster.length && !db.splits.length && !db.allocation && !db.outcomes.length,
      'Assign the full roster once, before loading any comparison outcomes. Keep the original split.');
    const draw = typeof source === 'number';
    let rows;
    if (draw) {
      const count = Math.round(db.roster.length * source / 100);
      need(integer(source, 0, 100) && (source === 0 || source === 100 || (count && count < db.roster.length)),
        'Use a whole percentage from 0 to 100. For a divided sample, each part needs at least one student.');
      const sites = new Map();
      for (const r of db.roster) {
        if (!sites.has(r.site)) sites.set(r.site, []);
        sites.get(r.site).push(r.code);
      }
      rows = [];
      let assigned = 0;
      // Round cumulative targets. Each site's count stays within one
      // student of its target and the study gets its exact rounded total.
      for (const ids of shuffle([...sites.values()])) {
        const goal = Math.round((rows.length + ids.length) * source / 100);
        for (const code of shuffle(ids)) {
          const hold = assigned < goal;
          rows.push({ code, split: hold ? 'holdout' : 'development' });
          if (hold) assigned++;
        }
      }
    } else rows = csv(source, ['code', 'split']);
    const splits = studySplits(db, rows, []);
    const allocation = checkAllocation(db, { method: draw ? 'draw' : 'list', share: draw ? source : null }, splits);
    db.allocation = allocation;
    db.splits = splits;
  }
  function allocationCsv(db) {
    need(db.allocation && !db.demo, 'Assign the opening roster before exporting the split.');
    return ['code,split', ...db.splits.map(r => r.code + ',' + r.split)].join('\r\n');
  }
  const ruleKey = r => r.season + '/' + r.criterion;
  function validateRules(db, rules) {
    need(arr(rules, 300) && (!rules.length || db.allocation), 'Check the planned comparisons and sample assignment.');
    const keys = new Set();
    return rules.map(r => {
      const { season, timing, cut, fp } = r, criterion = tag(r.criterion), plan = tag(r.plan);
      need(integer(season, 0, 2) && ['near', 'later'].includes(timing) && (cut === null || num(cut, 0, 10000)) &&
        fp === canonical(db, 'ABC'[season]).fp, 'Check the benchmark version, comparison timing and score threshold.');
      need(!keys.has(ruleKey(r)), 'This comparison already has a saved plan. Keep the original rule.');
      keys.add(ruleKey(r));
      return { season, criterion, plan, timing, cut, fp };
    }).sort((a, b) => ruleKey(a).localeCompare(ruleKey(b)));
  }
  function registerRule(db, entry) {
    need(!db.demo && db.allocation && !db.outcomes.length,
      'Assign the sample first. Record all planned comparisons before importing any outcomes.');
    need(integer(entry.season, 0, 2), 'Choose a benchmark window.');
    const fp = canonical(db, 'ABC'[entry.season]).fp;
    db.rules = validateRules(db, db.rules.concat({ ...entry, fp }));
  }
  function ruleFor(db, season, criterion) {
    return db.rules.find(r => r.season === season && r.criterion === criterion);
  }
  function outcomeTemplate(db) {
    const prior = new Map(db.splits.map(r => [r.code, r.split]));
    need(!db.demo && db.roster.length, 'Load a coded staff roster first.');
    return [columns.join(','), ...db.roster.map(r => [r.code, '', '', '', '', prior.get(r.code) || '', '', '', ''].join(','))].join('\r\n');
  }
  function validateOutcomes(db, rows) {
    need(arr(rows), 'Too many comparisons.');
    const keys = new Set(), split = new Map();
    return rows.map(raw => {
      const r = outcome(db, raw.season, raw), key = outcomeKey(r);
      need(!keys.has(key), 'Duplicate comparison for ' + r.code + '.');
      need(!split.has(r.code) || split.get(r.code) === r.split, 'Keep each student in the same study split.');
      keys.add(key);
      split.set(r.code, r.split);
      return r;
    });
  }
  function outcomeBatch(db, season, text) {
    const decimal = v => v === '' ? null : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : NaN;
    const add = csv(text, columns).map(r => ({ ...r, season, risk: decimal(r.risk), value: decimal(r.value),
      second: decimal(r.second), retest: decimal(r.retest) }));
    const criterion = tag(add[0].criterion);
    need(add.every(r => r.criterion === criterion), 'Use a single comparison code per CSV. Give each time point its own code.');
    const keep = db.outcomes.filter(r => r.season !== season || r.criterion !== criterion);
    const outcomes = validateOutcomes(db, keep.concat(add));
    return { criterion, replaced: db.outcomes.length - keep.length, added: add.length, outcomes, splits: studySplits(db, db.splits, outcomes) };
  }
  function setOutcomes(db, season, text) {
    const batch = outcomeBatch(db, season, text);
    db.outcomes = batch.outcomes;
    db.splits = batch.splits;
  }
  function evidence(db, season, split, cut, timing, checked = audit(db), selected) {
    const rows = checked.good[season], f = canonical(db, 'ABC'[season]);
    const choices = criteria(db, season);
    need(['near', 'later'].includes(timing) && ['development', 'holdout'].includes(split), 'Choose a comparison period and sample.');
    need(selected ? choices.includes(selected) : choices.length < 2, 'Choose one of the available comparison codes.');
    const criterion = selected || choices[0] || '';
    const rule = ruleFor(db, season, criterion);
    need(cut === null || num(cut, 0, 10000), 'Use a nonnegative score threshold or leave it blank.');
    need(!rule || (rule.cut === cut && rule.timing === timing), 'Use the timing and threshold in the recorded comparison plan.');
    need(split !== 'holdout' || rule || cut === null, 'Holdout classification needs a rule saved before outcome import.');
    const dataset = db.outcomes.filter(r => r.season === season && r.criterion === criterion);
    const external = dataset.filter(r => r.split === split);
    const byCode = new Map(external.map(r => [r.code, r]));
    const linked = [], hasOutcome = new Set(dataset.map(r => r.code));
    let outside = 0;
    for (const obs of rows) {
      const y = byCode.get(obs.code);
      if (!y) continue;
      const gap = S.day(y.date) - S.day(obs.date);
      if (timing === 'later' ? gap > 30 && gap <= 365 : Math.abs(gap) <= 30) linked.push({ ...y, score: obs.score, gap });
      else outside++;
    }
    const pairs = field => linked.filter(r => r[field] !== null).map(r => [r.score, r[field]]);
    const risk = linked.filter(r => r.risk !== null);
    // Linkage is computed against every assigned student. Missing scores
    // cannot drop out of the denominator or be mistaken for non-cases.
    let linkage = null;
    if (db.allocation && criterion) {
      const assigned = db.splits.filter(r => r.split === split);
      const benchmarks = new Map(rows.map(r => [r.code, r.score])), matched = new Set(linked.map(r => r.code));
      const missing = [], unlinked = [];
      for (const { code } of assigned) {
        if (matched.has(code)) continue;
        const score = benchmarks.has(code), outcome = byCode.has(code);
        const status = score ? outcome ? 'Outside date range' : 'No outcome' : outcome ? 'No usable benchmark' : 'Neither record usable';
        if (score) unlinked.push(benchmarks.get(code));
        missing.push({ code, status });
      }
      const compare = linked.length >= 10 && unlinked.length >= 10;
      linkage = { assigned: assigned.length, missing, unlinked: unlinked.length,
        matchedMedian: compare ? S.distribution(linked.map(r => r.score)).marks[2] : null,
        unlinkedMedian: compare ? S.distribution(unlinked).marks[2] : null };
    }
    const groups = [];
    for (const group of new Set(cut === null ? [] : risk.map(r => r.group).filter(Boolean))) {
      const g = risk.filter(r => r.group === group);
      const yes = g.filter(r => r.risk).length;
      if (yes >= 10 && g.length - yes >= 10) groups.push({ group, ...S.classification(g, cut, f.lower) });
    }
    const alts = new Map(), anchors = new Map(rows.map(r => [r.code, r]));
    const planned = comparisonStatus(db, season, checked);
    for (const probe of planned ? checked.comparison[season] : checked.monitor) {
      const anchor = anchors.get(probe.code);
      if (!anchor || Math.abs(S.day(anchor.date) - S.day(probe.date)) > 7 || (planned && anchor.date === probe.date)) continue;
      if (!alts.has(probe.letter)) alts.set(probe.letter, { all: [], before: [], after: [] });
      const set = alts.get(probe.letter), pair = [anchor.score, probe.score];
      set.all.push(pair);
      if (probe.date < anchor.date) set.before.push(pair);
      if (probe.date > anchor.date) set.after.push(pair);
    }
    return { criterion, rule, linkage, n: linked.length, unpaired: external.length - linked.length, available: external.length,
      outside, noBenchmark: external.length - linked.length - outside, unlabeled: linked.length - risk.length,
      withoutOutcome: rows.filter(r => !hasOutcome.has(r.code)).length, totalEligible: rows.length,
      correlation: S.regression(pairs('value')), second: S.agreement(pairs('second')), retest: S.agreement(pairs('retest')),
      classification: cut === null ? null : S.classification(risk, cut, f.lower), groups, planned,
      forms: [...alts].map(([letter, values]) => ({ letter, n: values.all.length, stats: S.agreement(values.all),
        before: S.agreement(values.before), after: S.agreement(values.after) })) };
  }
  function save(db) {
    need(!db.demo, 'Sample data cannot be saved as a real study.');
    // Earlier readers must not silently drop the instruction calendar or
    // planned comparisons. Tested forms and reference files stay at v1.
    return seal('study', { config: db.config, roster: db.roster, rows: db.rows, unscored: db.unscored, outcomes: db.outcomes,
      plans: db.plans, visits: db.visits, reviews: db.reviews, rooms: db.rooms, schedule: db.schedule, assignments: db.assignments,
      splits: db.splits, instruction: db.instruction, allocation: db.allocation, rules: db.rules }, 3);
  }
  function open(file) {
    const legacy = file?.kind === 'packets-rti-study/1';
    const version = legacy ? 1 : file?.kind === 'packets-rti-study/2' ? 2 : 3;
    const d = unpack(file, 'study', version);
    need(obj(d.config) && (legacy || typeof d.config.bindReturns === 'boolean'), 'Check the study settings and file version.');
    const db = study(legacy ? { ...d.config, bindReturns: false } : d.config);
    need(d.config.protocol === F.protocol && arr(d.rows), 'Unrecognized protocol or study size.');
    db.roster = roster(d.roster);
    if (db.config.rehearsal) need(JSON.stringify(db.roster) === JSON.stringify(rehearsalRoster()), 'Use the original fictional roster for rehearsal.');
    append(db, d.rows);
    db.unscored = validateUnscored(db, legacy && d.unscored === undefined ? [] : d.unscored);
    db.outcomes = validateOutcomes(db, d.outcomes);
    db.splits = studySplits(db, legacy ? [] : d.splits, db.outcomes);
    for (const key of ['plans', 'visits', 'reviews']) historyBatch(db, key, d[key]);
    db.rooms = validateRooms(db, legacy ? [] : d.rooms);
    db.schedule = validateSchedule(db, legacy ? [] : d.schedule);
    db.assignments = validateAssignments(db, legacy ? [] : d.assignments);
    if (version === 3) {
      db.instruction = validateInstruction(db, d.instruction);
      db.allocation = checkAllocation(db, d.allocation, db.splits);
      db.rules = validateRules(db, d.rules);
    }
    return db;
  }
  function verifyCopy(db, file) {
    const restored = open(file);
    need(save(restored).checksum === save(db).checksum,
      'This file does not match the current study. Check the measure and latest edits, then save and verify again.');
    return true;
  }
  // Combine intact studies only. Codes are unique across sites. Identical
  // transfers are idempotent and conflicting metadata fails atomically.
  function merge(db, file) {
    const next = open(save(db)), other = open(file);
    need(!next.config.rehearsal && !other.config.rehearsal, 'Rehearsal studies cannot be combined with sites.');
    need(JSON.stringify(next.config) === JSON.stringify(other.config), 'Match study code, windows, protocol, grade, measure and year before merging.');
    need(JSON.stringify(next.rules) === JSON.stringify(other.rules),
      'Use the same saved comparison plans at each site. Never apply a rule to data collected without that plan.');
    need(!!next.allocation === !!other.allocation, 'Match the sample planning status at each site before merging.');
    if (next.allocation && JSON.stringify(next.allocation) !== JSON.stringify(other.allocation)) {
      next.allocation = { method: 'list', share: null };
    }
    const combine = (a, b, key) => {
      const map = new Map(a.map(x => [key(x), x]));
      for (const r of b) {
        const k = key(r);
        need(!map.has(k) || JSON.stringify(map.get(k)) === JSON.stringify(r), 'Conflicting school or history data for ' + (r.code || k) + '. Verify the latest records.');
        map.set(k, r);
      }
      return [...map.values()];
    };
    next.roster = roster(combine(next.roster, other.roster, r => r.code));
    append(next, other.rows);
    next.unscored = validateUnscored(next, combine(next.unscored, other.unscored, r => [r.code, r.letter, r.date].join('/')));
    next.outcomes = validateOutcomes(next, combine(next.outcomes, other.outcomes, outcomeKey));
    next.splits = combine(next.splits, other.splits, r => r.code);
    next.rooms = combine(next.rooms, other.rooms, roomKey);
    next.schedule = combine(next.schedule, other.schedule, slotKey);
    next.instruction = combine(next.instruction, other.instruction, dayKey);
    next.assignments = combine(next.assignments, other.assignments, r => r.code + '/' + r.season);
    for (const key of ['plans', 'visits', 'reviews']) next[key] = combine(next[key], other[key], r => r.code + '/' + r.date);
    return open(save(next));
  }
  function demoCompanion(db) {
    const d = study({ ...db.config, measure: 'arithmetic' });
    d.demo = true;
    d.roster = roster(db.roster);
    const f = canonical(d, 'A');
    append(d, d.roster.slice(8, 128).map(({ code }, i) => {
      const correct = i % 24;
      const digits = f.items.filter(it => !it.practice).slice(0, correct).reduce((n, it) => n + it.answer.length, 0);
      return { code, letter: 'A', date: '2027-09-15', sid: F.digest(['sample', code, f.fp]), fp: f.fp, digits, correct,
        attempted: 26, seconds: f.limit, score: Math.round(digits * 60 / f.limit), flag: '', condition: i === 0 ? 'Interrupted' : 'Standard' };
    }));
    miss(d, { code: 'P002', date: '2027-09-15', letter: 'A', reason: 'Exposed without score' });
    miss(d, { code: 'P003', date: '2027-09-15', letter: 'A', reason: 'Absent' });
    return d;
  }
  function demo() {
    const d = study({ study: 'SAMPLE', grade: '9', year: 2027, measure: 'maze', windows: defaults(2027) });
    d.demo = true;
    const date = '2027-09-15';
    function sample(id, letter, when, score, condition = 'Standard') {
      const f = canonical(d, letter);
      return { code: id, letter, date: when, score, correct: score, attempted: score + 3, flag: '', seconds: f.limit,
        sid: F.digest(['sample', id, letter, when]), fp: f.fp, digits: null, condition };
    }
    const obs = [];
    for (let i = 1; i <= 130; i++) {
      const id = 'P' + String(i).padStart(3, '0');
      d.roster.push({ code: id, site: i > 65 ? 'EAST' : 'WEST', group: i > 90 ? 'G1' : 'G2' });
      if (i > 126) continue;
      const score = 7 + i * 13 % 31;
      obs.push(sample(id, 'A', date, score, i === 125 ? 'Interrupted' : i === 126 ? 'Modified' : i % 10 === 0 ? 'Access' : 'Standard'));
      const value = 165 + score + i * 19 % 13;
      d.outcomes.push({ code: id, season: 0, criterion: 'EXAMPLE', value, risk: Number(value < 186),
        date: '2027-09-18', split: i % 3 ? 'development' : 'holdout', group: '', second: null, retest: score + i % 5 - 2 });
      if (i < 33) {
        d.assignments.push({ code: id, season: 0, letter: 'D', order: i % 2 ? 'benchmark' : 'probe',
          anchorFp: canonical(d, 'A').fp, fp: canonical(d, 'D').fp });
        obs.push(sample(id, 'D', i % 2 ? '2027-09-19' : '2027-09-13', score + (i % 7 - 3)));
      }
    }
    log(d, 'plans', { code: 'P001', date: '2027-09-21', focus: 'Finding evidence in a paragraph', strategy: 'Model a short summary and check it against the text.',
      baseline: 17, goal: 30, target: '2028-03-30', frequency: 2, minutes: 20, size: 4 });
    for (let i = 0; i < 11; i++) {
      const when = new Date(Date.UTC(2027, 8, 23 + i * 14)).toISOString().slice(0, 10);
      obs.push(sample('P001', F.list('maze')[4 + i], when, 17 + i + [1, -2, 0][i % 3]));
      log(d, 'visits', { code: 'P001', date: when, attendance: i === 3 ? 'Absent' : 'Present', minutes: i === 3 ? 0 : 20,
        fidelity: i === 3 ? 'Not delivered' : 'As planned', note: '' });
    }
    append(d, obs);
    d.splits = studySplits(d, d.roster.map(({ code }, i) => ({ code, split: (i + 1) % 3 ? 'development' : 'holdout' })), d.outcomes);
    d.allocation = { method: 'list', share: null };
    d.rules = validateRules(d, [{ season: 0, criterion: 'EXAMPLE', plan: 'PRACTICE', timing: 'near', cut: 14, fp: canonical(d, 'A').fp }]);
    d.instruction = validateInstruction(d, d.visits.map(r => ({ code: r.code, date: r.date, minutes: 20 }))
      .concat({ code: 'P001', date: '2027-09-28', minutes: 20 }));
    d.schedule = scheduleBatch(d, scheduleTemplate(d, '2027-09-23', 11, 14)).schedule;
    for (const site of ['EAST', 'WEST']) {
      planRooms(d, 0, site, 5);
      recordRooms(d, 0, site, d.rooms.filter(r => r.site === site).map((r, i) => {
        if (site === 'WEST' && i === 4) return r;
        const changed = i === 3 && site === 'WEST';
        return { ...r, status: 'Complete', date, minutes: changed ? 24 : 17 + i % 4, observed: i === 0 ? 'Yes' : 'No',
          protocol: changed ? 'Changed' : 'As planned', returns: changed ? 'Review' : 'Reconciled', barrier: changed ? 'Device' : 'None' };
      }));
    }
    return d;
  }
  function addWeekdaysIso(startIso, count) {
    const out = [];
    const baseMs = /^\d{4}-\d{2}-\d{2}$/.test(String(startIso || ''))
      ? Date.parse(String(startIso) + 'T00:00:00Z')
      : Date.now();
    const cur = new Date(baseMs);
    while (out.length < count) {
      const dow = cur.getUTCDay();
      if (dow !== 0 && dow !== 6) {
        const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        out.push({ iso: cur.toISOString().slice(0, 10), dayName: names[dow] });
      }
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return out;
  }

  function evaluateFourPointAimline(phase, lowerIsBetter) {
    if (!phase || !phase.plan || !Array.isArray(phase.points) || phase.points.length < 4 || !Number.isFinite(phase.weekly)) {
      return {
        status: 'insufficient',
        summary: 'Fewer than 4 monitoring probes in current phase; collect weekly probes to apply the 4-point aimline decision rule.',
      };
    }
    const p = phase.plan;
    const start = S.day(p.date);
    const last4 = phase.points.slice(-4).map(r => [(S.day(r.date) - start) / 7, r.score]);
    const allBelow = last4.every(([wk, sc]) => {
      const aim = p.baseline + wk * phase.weekly;
      return lowerIsBetter ? (sc > aim) : (sc < aim);
    });
    const allAtOrAbove = last4.every(([wk, sc]) => {
      const aim = p.baseline + wk * phase.weekly;
      return lowerIsBetter ? (sc <= aim) : (sc >= aim);
    });
    if (allBelow) {
      return {
        status: 'below',
        summary: '4-Point Rule (Intensify): Last 4 consecutive probes are below the goal aimline; intensify CRA reteach or modify instructional focus.',
      };
    }
    if (allAtOrAbove) {
      return {
        status: 'above',
        summary: '4-Point Rule (Advance / Fade): Last 4 consecutive probes are at or above the goal aimline; consider raising the goal or fading scaffolds.',
      };
    }
    return {
      status: 'mixed',
      summary: '4-Point Rule (Continue): Recent probes cross the goal aimline; maintain current targeted CRA plan and continue monitoring.',
    };
  }

  function buildTwoWeekMathRtiPlanModel(dbOrData, studentCodeOrOpts, checkedArg, optsArg) {
    const isDb = !!(dbOrData && typeof dbOrData === 'object' && dbOrData.config && Array.isArray(dbOrData.rows));
    const opts = (isDb ? optsArg : studentCodeOrOpts) || {};
    const mi = opts.mathInstruction
      || (root && root.AlloPacketMathInstruction)
      || (typeof require === 'function' ? (function () { try { return require('./packets_math_instruction.js'); } catch (_) { return null; } })() : null);

    let studentCode = 'Student';
    let measure = 'arithmetic';
    let measureName = 'Math Computation (DCPM)';
    let unitName = 'digits correct / min';
    let grade = '6';
    let lowerIsBetter = false;
    let phase = null;
    let patterns = [];
    let probeDates = [];
    let nextForms = ['D', 'E'];

    const startIso = String(opts.today || opts.startDate || new Date().toISOString().slice(0, 10)).slice(0, 10);

    if (isDb) {
      const db = dbOrData;
      studentCode = String(studentCodeOrOpts || 'Student').trim() || 'Student';
      const checked = checkedArg || audit(db);
      measure = db.config.measure || 'arithmetic';
      const spec = F && F.specs && F.specs[measure];
      measureName = (spec && spec.name) || measure;
      unitName = (spec && spec.unit) || 'score';
      lowerIsBetter = !!(spec && spec.lower);
      grade = String(db.config.grade || '');
      const phases = progress(db, studentCode, checked);
      phase = phases.length ? phases[phases.length - 1] : null;
      const stDiag = mathDiagnostics(db, studentCode, checked);
      const coDiag = !stDiag.patterns.length ? mathDiagnostics(db, null, checked) : null;
      patterns = stDiag.patterns.length ? stDiag.patterns : ((coDiag && coDiag.patterns) || []);
      const upcoming = (db.schedule || [])
        .filter(r => r.code === studentCode && (r.rescheduled || r.scheduled) >= startIso)
        .map(r => r.rescheduled || r.scheduled)
        .sort();
      if (upcoming.length) probeDates = upcoming.slice(0, 2);
      try {
        const rot = rotation(db, studentCode);
        if (rot && Array.isArray(rot.order)) {
          const unused = rot.order.filter(l => !rot.used.has(l) && !rot.reserved.has(l));
          if (unused.length) nextForms = unused.slice(0, 2);
        }
      } catch (_) {}
    } else {
      const d = dbOrData && typeof dbOrData === 'object' ? dbOrData : {};
      studentCode = String(d.studentCode || d.code || d.learner || 'Student').trim() || 'Student';
      measure = String(d.measure || 'arithmetic');
      measureName = String(d.measureName || measure);
      unitName = String(d.unit || 'digits correct / min');
      grade = String(d.grade || '7');
      lowerIsBetter = !!d.lower;
      phase = d.phase || null;
      patterns = Array.isArray(d.patterns) ? d.patterns : (d.topDiag ? [{ code: d.topDiag, count: Number(d.count) || 1 }] : []);
      if (Array.isArray(d.probeDates) && d.probeDates.length) probeDates = d.probeDates.slice(0, 2);
      if (Array.isArray(d.nextForms) && d.nextForms.length) nextForms = d.nextForms.slice(0, 2);
    }

    const secondary = measure === 'arithmetic' || Number(grade) >= 6;
    const rawTop = patterns[0] || null;
    const topCode = rawTop ? String(rawTop.code || '').trim().toLowerCase() : '';
    const topCoach = (mi && typeof mi.resolveDiagCoaching === 'function' && topCode) ? mi.resolveDiagCoaching(topCode) : null;
    const route = rtiStudioRouteForCode(topCode, secondary);
    const studioHref = String((rawTop && rawTop.studioHref) || (topCoach && topCoach.studioHref) || route.href).replace(/#from=results\b/, '#from=rti');
    const studioLabel = (rawTop && rawTop.studioLabel) || (topCoach && topCoach.studioLabel) || route.label;
    const studioFile = String(studioHref).split('#')[0];
    const topLabel = (rawTop && rawTop.label) || (topCoach && topCoach.label) || (topCode ? topCode.replace(/^diag_/, '').replace(/_/g, ' ') : 'Core Math Fluency & Visual Reasoning');
    const concreteStep = (topCoach && topCoach.concrete) || 'Model the target skill with concrete counters, base-ten blocks, fraction strips, or grid manipulatives.';
    const repStep = (topCoach && topCoach.representational) || 'Draw a labeled visual representation (double number line, coordinate plane, area box, or bar model) before computing.';
    const absStep = (topCoach && topCoach.abstract) || 'Connect the visual model directly to symbolic equations and verify with an inverse or unit reasonableness check.';

    const aimEval = (dbOrData && !isDb && dbOrData.aimlineDecision)
      ? { status: String(dbOrData.aimlineStatus || 'mixed'), summary: String(dbOrData.aimlineDecision) }
      : evaluateFourPointAimline(phase, lowerIsBetter);
    const planSummary = phase && phase.plan
      ? ('Baseline ' + phase.plan.baseline + ' -> Goal ' + phase.plan.goal + ' ' + unitName + ' by ' + phase.plan.target
        + ' (' + phase.plan.minutes + ' min, ' + phase.plan.frequency + 'x/wk; weekly aimline +' + (Number.isFinite(phase.weekly) ? phase.weekly.toFixed(2) : '—') + '/wk).')
      : 'No active intervention phase logged yet; use baseline probe score to set an aimline goal.';

    const tenDays = addWeekdaysIso(startIso, 10);
    const probe1Date = probeDates[0] || tenDays[4].iso;
    const probe2Date = probeDates[1] || tenDays[9].iso;
    const form1 = nextForms[0] || 'Next unused form';
    const form2 = nextForms[1] || 'Subsequent unused form';

    const coachingRows = (patterns.length ? patterns.slice(0, 3) : [{ code: topCode || 'general', label: topLabel, count: 0 }]).map(p => {
      const pc = (mi && typeof mi.resolveDiagCoaching === 'function' && p.code) ? mi.resolveDiagCoaching(p.code) : null;
      const pr = rtiStudioRouteForCode(p.code, secondary);
      const href = p.studioHref || (pc && pc.studioHref) || pr.href;
      const lbl = p.studioLabel || (pc && pc.studioLabel) || pr.label;
      return [
        (p.label || (pc && pc.label) || topLabel) + (p.count ? (' (' + p.count + ')') : ''),
        (pc && pc.concrete) || concreteStep,
        (pc && pc.representational) || repStep,
        (pc && pc.abstract) || absStep,
        lbl + ' (' + String(href).split('#')[0] + ')',
      ];
    });

    const week1Rows = [
      [tenDays[0].dayName + ' ' + tenDays[0].iso, 'Concrete (10 min)', 'Model 2 worked examples aloud: ' + concreteStep, studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[1].dayName + ' ' + tenDays[1].iso, 'Concrete -> Rep (10 min)', 'Guided pair build then sketch: ' + repStep, studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[2].dayName + ' ' + tenDays[2].iso, 'Error Contrast (10 min)', 'Contrast 1 correct model against the "' + topLabel + '" error pattern; student explains the fix.', studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[3].dayName + ' ' + tenDays[3].iso, 'Rep -> Abstract (10 min)', 'Fade visual cue on 3 parallel items: ' + absStep, studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[4].dayName + ' ' + tenDays[4].iso, 'Progress Probe (10 min)', 'Administer timed Math RTI Progress Probe (Form ' + form1 + ') + 3-min immediate review of missed item.', 'RTI Probe Form ' + form1 + ' (' + probe1Date + ')', '[ ] Scored  [ ] Logged'],
    ];

    const week2Rows = [
      [tenDays[5].dayName + ' ' + tenDays[5].iso, 'Targeted Re-Model (10 min)', 'Re-model any error from Probe Form ' + form1 + ' with concrete/visual check: ' + concreteStep, studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[6].dayName + ' ' + tenDays[6].iso, 'Mixed Visual Practice (10 min)', 'Interleave 2 target problems with 2 prior mastered items using visual verification: ' + repStep, studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[7].dayName + ' ' + tenDays[7].iso, 'Faded Independent Check (10 min)', 'Student completes 4 symbolic items independently, then justifies each answer: ' + absStep, 'Secondary / Math Studio Practice', '[ ] Delivered  [ ] Absent'],
      [tenDays[8].dayName + ' ' + tenDays[8].iso, 'Transfer & Word Context (10 min)', 'Apply target skill in 2 short applied/context items and verify units or reasonableness.', studioLabel + ' (' + studioFile + ')', '[ ] Delivered  [ ] Absent'],
      [tenDays[9].dayName + ' ' + tenDays[9].iso, 'Week 2 Probe & Aimline Review', 'Administer Progress Probe (Form ' + form2 + ') and evaluate 4-Point Aimline Rule with team.', 'RTI Probe Form ' + form2 + ' (' + probe2Date + ')', '[ ] Scored  [ ] Team Review'],
    ];

    return {
      title: '2-Week Targeted Math RTI Intervention Plan',
      subtitle: 'Code: ' + studentCode + ' · Grade ' + (grade || '—') + ' · ' + measureName + ' · Zero-PII Editable Staff Plan',
      meta: {
        studentCode,
        measure,
        grade,
        aimlineStatus: aimEval.status,
        topCode,
        studioHref,
        studioLabel,
        probeDates: [probe1Date, probe2Date],
      },
      sections: [
        {
          heading: '1. Student RTI Snapshot & Aimline Decision Status (Code Name Only)',
          type: 'checklist',
          items: [
            { label: 'Student Code & Grade', detail: studentCode + (grade ? (' · Grade ' + grade) : '') + ' · Measure: ' + measureName },
            { label: 'Current Aimline Plan', detail: planSummary },
            { label: '4-Point Aimline Decision Status', detail: aimEval.summary },
            { label: 'Primary Misconception Focus', detail: topLabel + (topCode ? (' [' + topCode + ']') : '') },
            { label: 'Matched Live CRA Teach Studio', detail: studioLabel + ' (' + studioFile + ')' },
          ],
        },
        {
          heading: '2. Primary Error Pattern & CRA Coaching Card',
          type: 'table',
          columns: ['Error Pattern', 'Concrete (Build)', 'Representational (Draw)', 'Abstract (Symbol & Check)', 'Live CRA Studio'],
          rows: coachingRows,
        },
        {
          heading: '3. Week 1 — Daily 10-Minute CRA Reteach Cadence (Days 1-5)',
          type: 'table',
          columns: ['Day / Date', 'CRA Stage', '10-Minute Intervention Routine', 'Matched Studio / Tool', 'Fidelity Check'],
          rows: week1Rows,
        },
        {
          heading: '4. Week 2 — Daily 10-Minute CRA Transfer & Monitoring Cadence (Days 6-10)',
          type: 'table',
          columns: ['Day / Date', 'CRA Stage', '10-Minute Intervention Routine', 'Matched Studio / Tool', 'Fidelity Check'],
          rows: week2Rows,
        },
        {
          heading: '5. Scheduled Progress-Monitoring Probes & Decision Criteria',
          type: 'checklist',
          items: [
            { label: 'Week 1 Progress-Monitoring Probe', detail: probe1Date + ' — Use unused alternate Form ' + form1 + ' under standard timed administration.' },
            { label: 'Week 2 Progress-Monitoring Probe', detail: probe2Date + ' — Use unused alternate Form ' + form2 + ' under standard timed administration.' },
            { label: '4-Point Aimline Decision Rule', detail: '4 consecutive scores below aimline = intensify/revise strategy; 4 at or above aimline = raise goal or fade support; crossing aimline = continue current plan.' },
          ],
        },
      ],
    };
  }

  const api = { conditions, noScoreReasons, columns, defaults, study, validDate, code, makeRoster, setRoster, rosterLocked,
    companionMeasures, companion, canonical, rotation, miss, seenForms, oralRecord, digitalRecord, mathDiagnostics, buildTwoWeekMathRtiPlanModel, append, audit, summary, coverage, reconcile,
    roomChoices, roomColumns, planRooms, roomSummary, roomTemplate, recordRooms, importRooms,
    scheduleColumns, scheduleTemplate, scheduleBatch, monitoring, freeze, reference, band, log, visitTemplate, importVisits, importPathwayVisits, progress,
    instructionCsv, instructionTemplate, instructionBatch, delivery, missingLogs, allocate, allocationCsv, registerRule, ruleFor, compareYears,
    assignForms, comparisonStatus, criteria, outcomeTemplate, outcomeBatch, setOutcomes, evidence, save, open, verifyCopy, merge, rehearsal, demo };
  root.AlloRTI = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'object' ? window : globalThis);
