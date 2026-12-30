// Local decision support. Only the teacher's explicit selections can change a class.
(function (root) {
  'use strict';
  const common = typeof module === 'object' && module.exports;
  const kit = common ? require('./packets_class.js') : root.AlloPacketClass;
  const levels = common ? require('./packets_class_levels.js') : root.AlloPacketClassLevels;
  const DAY = 86400000;
  const key = code => String(code || '').trim().normalize('NFC').toLowerCase();
  const settings = p => ({ focus: p.focus, difficulty: p.difficulty });
  const equal = (a, b) => a.focus === b.focus && a.difficulty === b.difficulty;
  const hash = common ? value => require('node:crypto').createHash('sha256').update(value).digest('hex')
    : value => root.AlloWordSoundsTakeHome.sha256(value).hex;
  const dayNumber = value => {
    const d = new Date(value);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
  };
  // A one-lesson change can have a different activity or level. Match the marker
  // written by the class builder. Never infer a level from a score or a file name.
  const markers = new Map();
  const isMathFocus = f => (kit && typeof kit.isMathFocus === 'function')
    ? kit.isMathFocus(f)
    : (f === 'math_ccc' || f === 'math_rehearsal' || f === 'math_comp_practice' || f === 'missing_number' || f === 'math_visual_routine' || f === 'math_secondary');
  const focusForActivity = act => act === 'math_computation' ? 'math_comp_practice'
    : (act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry') ? 'math_secondary'
    : act;
  function recordedPractice(s, focus, current) {
    const resolvedFocus = focusForActivity(focus);
    if (s.integrity !== 'ok' || typeof resolvedFocus !== 'string' || !Object.prototype.hasOwnProperty.call(kit.focus, resolvedFocus)) return null;
    if (!markers.has(resolvedFocus)) {
      const ids = levels.levels(resolvedFocus);
      markers.set(resolvedFocus, (ids.length ? ids : ['']).map(level => ({
        level, suffix: '-p' + hash(resolvedFocus + '|' + level).slice(0, 8)
      })));
    }
    const found = markers.get(resolvedFocus).find(m => String(s.packetVersion || '').endsWith(m.suffix));
    // Keep a student's general preference if it already gives the recorded level.
    return found ? {focus: resolvedFocus, difficulty: levels.effective(resolvedFocus, current.difficulty) === found.level ?
      current.difficulty : found.level} : null;
  }
  const companion = {
    isolation: 'blending', blending: 'segmentation', segmentation: 'missing_letter',
    rhyming: 'isolation', syllable_counting: 'rhyming'
  };
  const foundation = { blending: 'isolation', segmentation: 'blending', missing_letter: 'isolation' };
  function suggest(p, direction) {
    const ids = levels.levels(p.focus);
    const current = levels.effective(p.focus, p.difficulty);
    const next = ids[ids.indexOf(current) + direction];
    if (next) return { focus: p.focus, difficulty: next };
    const other = (direction > 0 ? companion : foundation)[p.focus];
    // A related activity is an option to discuss. Do not prescribe a new level for a different skill.
    return other ? { focus: other, difficulty: p.difficulty } : null;
  }
  const criteria = Object.freeze({days:2, perDay:3, total:8, high:85, low:50});
  function totals(days) {
    if (!days.length) return null;
    return { days: days.length, count: days.reduce((n, d) => n + d.count, 0),
      right: days.reduce((n, d) => n + d.correct, 0) };
  }
  function recent(events) {
    events.sort((a, b) => b.start - a.start);
    const days = [], used = new Set();
    for (const e of events) {
      if (e.conflict || !e.checked || e.unscored || e.targeted || used.has(e.day)) continue;
      used.add(e.day);
      days.push(e);
      if (days.length === 3) break;
    }
    return days;
  }
  const itemKey = (word, focus) => isMathFocus(focus) ? key(word).replace(/\s+/g, '')
    .replace(/−/g, '-').replace(/[×*]/g, 'x').replace(/÷/g, '/') : key(word).replace(/’/g,"'");
  // Explain the same daily decision the teacher sees. Count a repeated set
  // only when every scored item can be identified once on each matching day.
  function basis(days,focus) {
    const count = days.reduce((n,d)=>n+d.count,0);
    const short = days.filter(d=>d.count < criteria.perDay).length;
    const enough = days.length >= criteria.days && count >= criteria.total && !short;
    let decision = 'more';
    if (enough) {
      if (days.every(d=>d.correct*100 >= d.count*criteria.high)) decision = 'up';
      else if (days.every(d=>d.correct*100 <= d.count*criteria.low)) decision = 'down';
      else decision = 'steady';
    }
    const lists = days.map(d => new Set(d.words.concat(d.first).map(item=>itemKey(item,focus)).filter(Boolean)));
    const same = days.length > 1 && lists.every((list,i) => list.size === days[i].count &&
      list.size === lists[0].size && [...list].every(item=>lists[0].has(item)));
    return {decision, count, short, repeated:same ? lists[0].size : 0};
  }
  // Item review uses each item's most recent outcome per day. A brief retry
  // can resolve one word without hiding the rest of the day's regular work.
  function itemDays(attempts, focus) {
    const days = new Map();
    for (const e of attempts) { // sorted newest first in recent()
      if (e.conflict || !e.checked || e.unscored) continue;
      if (!days.has(e.day)) {
        if (days.size === 3) break;
        days.set(e.day, {day:e.day, latest:new Map(), words:[], first:[], recovered:[]});
      }
      const day = days.get(e.day);
      for (const [outcome, words] of [['words',e.words],['first',e.first]]) for (const word of words) {
        const k = itemKey(word,focus);
        const latest = day.latest.get(k);
        if (!latest) {
          day.latest.set(k, {word, outcome});
          day[outcome].push(word);
        } else if (latest.outcome === 'first' && outcome === 'words') day.recovered.push(latest.word);
      }
    }
    return Array.from(days.values(), ({day,words,first,recovered}) => ({day,words,first,recovered}));
  }
  // Compare the latest trial to the most recent regular lesson that preceded it.
  // Never average unrelated trials or call a word recovered across two levels.
  function trialReview(row) {
    const latest = row.attempts.find(e => e.trial && !e.conflict && e.start > row.keptThrough);
    if (!latest) return null;
    const prior = row.attempts.find(e => e.checked && !e.conflict && !e.targeted && e.start < latest.start);
    const sameActivity = latest.trial.focus === row.profile.focus;
    const result = { latest, prior: prior || null, sameActivity, repeated: [], changed: [], retried: [] };
    if (!prior || !sameActivity || latest.unscored) return result;
    const keyOf = word => itemKey(word, latest.trial.focus);
    const earlier = new Set(prior.first.map(keyOf)), retries = new Set(prior.words.map(keyOf));
    for (const word of [...latest.first, ...latest.words]) {
      const k = keyOf(word);
      if (earlier.has(k) || retries.has(k)) result.repeated.push(word);
    }
    result.changed = latest.first.filter(word => retries.has(keyOf(word)));
    result.retried = latest.words.filter(word => earlier.has(keyOf(word)));
    return result;
  }
  function analyze(group, sessions, now = Date.now()) {
    const rows = group.students.map(s => {
      const profile = kit.resolve(group, s);
      return { code: s.code, profile, attempts: [], earlier: [], checks: [], outsideChecks: [], decisions: [], excluded: 0, proposed: null,
        checkIn: kit.checkInFor(s, profile), keptThrough: kit.keptFor(s,profile)?.through || 0 };
    });
    const byCode = new Map(rows.map(row => [key(row.code), row]));
    const seen = new Map(), seenChecks = new Set();
    const omissions = { unmatched: 0, wrongActivity: 0, unusable: 0, duplicate: 0, old: 0, previous: 0 };
    const today = dayNumber(now);
    for (const s of sessions) {
      const row = s && byCode.get(key(s.learner));
      if (!row) { omissions.unmatched++; continue; }
      if ((s.mode === 'probe' || s.mode === 'check') && s.integrity !== 'changed' && s.sessionId &&
          Number.isFinite(s.start) && s.start > 0 && s.start <= now + 5 * 60000) {
        const cid = key(s.learner) + '|check|' + s.sessionId;
        if (!seenChecks.has(cid)) {
          seenChecks.add(cid);
          const summary = s.summary && typeof s.summary === 'object' ? s.summary : {};
          const scoreVal = s.value != null ? s.value : (s.score && s.score.value != null ? s.score.value : (summary.correct != null ? summary.correct : null));
          row.checks.push({
            start: s.start,
            date: s.date || new Date(s.start).toISOString().slice(0, 10),
            measure: String(s.measure || 'check'),
            measureName: String(s.measureName || s.title || 'Informal check'),
            value: scoreVal,
            unit: String(s.unitName || s.unit || ''),
            given: Number(summary.given) || 0,
            correct: Number(summary.correct) || 0,
            title: String(s.title || '')
          });
        }
        continue;
      }
      if (s.mode !== 'practice' || !Array.isArray(s.items) || !s.items.length ||
          s.integrity === 'changed' || !s.sessionId || !s.finishedLocal || s.dateFromFile ||
          !Number.isFinite(s.start) || s.start <= 0 || s.start > now + 5 * 60000 || s.qrShort) {
        omissions.unusable++; continue;
      }
      // A lesson begun before the decision is never evidence for the new practice.
      const c = row.checkIn;
      const before = c && !c.reviewed && s.start <= c.since;
      const cutoff = c && (before ? c.previous : c.reviewed || c.since);
      const began = Date.parse(s.startedLocal);
      if (cutoff && (s.start <= cutoff || (Number.isFinite(began) && began <= cutoff))) {
        omissions.previous++; continue;
      }
      const p = before ? c.before : row.profile;
      const day = dayNumber(s.start), end = before ? dayNumber(c.since) : today;
      if (day < end - 29 || day > end) { omissions.old++; continue; }
      const trial = /-x1-p[a-f0-9]{8}$/.test(s.packetVersion || '');
      if (trial && before) { omissions.previous++; continue; }
      // The player can report a completed passage, never a reading score.
      // Require the class activity marker even for an ordinary reading return.
      const unscored = s.items.every(i => i && i.activity === 'read_along' &&
        i.part !== 'teaching' && i.part !== 'transfer');
      const scored = unscored ? s.items : s.items.filter(i => i && !i.practice && i.part !== 'teaching' && i.part !== 'transfer' &&
        !(i.part === 'posttest' && i.transferType));
      const activity = scored[0]?.activity;
      if (!activity || (activity === 'read_along' && !unscored) || scored.some(i => i.activity !== activity)) {
        omissions.wrongActivity++; continue;
      }
      const recorded = recordedPractice(s, activity, p);
      if ((trial || unscored) && !recorded) { omissions.unusable++; continue; }
      if (focusForActivity(activity) !== p.focus && (before || !recorded)) { omissions.wrongActivity++; continue; }
      if (scored.some(i => !i.attempted || i.flag === 'paused' || i.flag === 'time_up' ||
          (!unscored && (i.modeledFirst || (i.firstTry && i.helpLevel > 0))))) {
        omissions.unusable++; continue;
      }
      const record = {
        start: s.start, day, targeted: /-t1-p[a-f0-9]{8}$/.test(s.packetVersion || ''),
        trial: trial ? recorded : null, unscored,
        count: unscored ? 0 : scored.length, correct: unscored ? 0 : scored.filter(i => i.firstTry && i.correct).length,
        words: unscored ? [] : [...new Set(scored.filter(i => !i.firstTry && i.word).map(i => i.word))],
        first: unscored ? [] : [...new Set(scored.filter(i => i.firstTry && i.correct && i.word).map(i => i.word))],
        checked: !trial && !!recorded && equal(recorded, p),
        other: !trial && !before && recorded && !equal(recorded, p) ? recorded : null
      };
      const id = key(s.learner) + '|' + s.sessionId;
      if (seen.has(id)) {
        omissions.duplicate++;
        const prior = seen.get(id).record;
        const known = prior.checked || prior.other || prior.trial, incoming = record.checked || record.other || record.trial;
        if (known && incoming && (record.day !== prior.day || record.count !== prior.count ||
            prior.checked !== record.checked || prior.targeted !== record.targeted ||
            !!prior.trial !== !!record.trial || (prior.trial && !equal(prior.trial, record.trial)) ||
            (prior.other && !equal(prior.other, record.other)) ||
            prior.before !== !!before ||
            record.correct !== prior.correct || JSON.stringify([record.words, record.first]) !==
            JSON.stringify([prior.words, prior.first]))) prior.conflict = true;
        if (known || !incoming) continue;
      }
      record.before = !!before;
      seen.set(id, { record, row });
    }
    for (const { record, row } of seen.values()) {
      (record.before ? row.earlier : row.attempts).push(record);
    }
    for (const row of rows) {
      row.checks.sort((a, b) => b.start - a.start);
      row.outsideChecks = (group.outsideChecks || []).filter(oc => oc.code === row.code).sort((a, b) => b.at - a.at);
      row.decisions = (group.decisions || []).filter(d => d.code === row.code).sort((a, b) => b.at - a.at);
      if (group.checkPlan) {
        const latestCheckMs = Math.max(row.checks[0]?.start || 0, row.outsideChecks[0]?.at || 0);
        const intervalDays = group.checkPlan.everyWeeks * 7;
        const daysSince = latestCheckMs ? Math.max(0, today - dayNumber(latestCheckMs)) : null;
        row.checkDue = daysSince === null ? { status: 'none', everyWeeks: group.checkPlan.everyWeeks, measure: group.checkPlan.measure }
          : { status: daysSince >= intervalDays ? 'due' : 'ok', daysSince, everyWeeks: group.checkPlan.everyWeeks, measure: group.checkPlan.measure };
      }
      row.days = recent(row.attempts);
      row.readings = row.attempts.filter(e => e.unscored && !e.trial && !e.conflict);
      row.trial = trialReview(row);
      row.itemDays = itemDays(row.attempts, row.profile.focus);
      row.otherCount = row.attempts.filter(e => e.other && !e.conflict).length;
      row.excluded = row.attempts.filter(e => e.conflict || (!e.checked && !e.trial)).length;
      row.basis = basis(row.days, row.profile.focus);
      row.decision = row.basis.decision;
      // A decision to keep practice clears only the prompt. Keep ordinary
      // results, weekly lists and unrelated follow-ups available for review.
      const fresh = row.days.length && row.days[0].start > row.keptThrough;
      row.kept = !!row.keptThrough && !fresh && !row.trial;
      if (fresh && (row.decision === 'up' || row.decision === 'down')) {
        row.proposed = suggest(row.profile, row.decision === 'up' ? 1 : -1);
      }
      const c = row.checkIn;
      if (c && !c.reviewed) {
        const age = today - dayNumber(c.since);
        const observation = row.profile.focus === 'read_along';
        row.followUp = { before: c.totals || totals(recent(row.earlier)), after: totals(row.days), age,
          status: observation ? 'observation' : row.decision !== 'more' ? 'ready' : age >= 7 ? 'due' : 'waiting' };
      }
      delete row.earlier;
    }
    return { rows, omissions, week: overview(rows, today) };
  }
  // Days are the latest checked practice at the current setting, newest first.
  // A later first-try success retires an older retry. Two separate days with
  // retries rank above a single retry, then preserve the most recent order.
  function practiceItems(days, focus) {
    const id = word => itemKey(word,focus);
    const seen = new Map(), resolved = new Set(), familiar = new Map(), recovered = new Set();
    for (const day of days) {
      const today = new Set();
      for (const word of day.recovered || []) if (!seen.has(id(word))) recovered.add(word);
      for (const word of day.words) {
        const k = id(word);
        if (!k || today.has(k)) continue;
        if (resolved.has(k)) {
          if (!seen.has(k)) recovered.add(familiar.get(k));
          continue;
        }
        today.add(k);
        if (!seen.has(k)) seen.set(k, {word, count:0});
        seen.get(k).count++;
      }
      for (const word of day.first) {
        const k = id(word);
        if (!k || today.has(k)) continue;
        resolved.add(k);
        if (!seen.has(k) && !familiar.has(k)) familiar.set(k, word);
      }
    }
    const items = Array.from(seen.values()).sort((a,b) => b.count - a.count).slice(0,40).map(entry => entry.word);
    // Vocabulary choices come only from this student's matching practice.
    const choices = focus === 'vocab_meaning' && items.length > 0 && items.length < 4
      ? Array.from(familiar.values()).slice(0,4 - items.length) : [];
    return {items, choices, recovered:[...recovered]};
  }
  function overview(rows, today) {
    const activity = new Map(), attention = [], practiced = [], personal = [], readers = [];
    for (const row of rows) {
      const days = row.itemDays.filter(d => d.day >= today - 6);
      const regular = row.days.some(d => d.day >= today - 6);
      if (row.followUp && row.followUp.status !== 'waiting') attention.push({code: row.code, reason: 'Check the change'});
      else if (row.trial && row.trial.latest.day >= today - 6) attention.push({code: row.code, reason: 'Review the trial'});
      else if (regular && !row.kept && row.decision === 'down') attention.push({code: row.code, reason: 'Review support'});
      else if (regular && row.proposed) attention.push({code: row.code, reason: 'Consider a next step'});
      const reading = row.readings[0];
      if (reading && reading.day >= today - 6) readers.push({code:row.code, date:reading.day * DAY});
      if (days.length || (reading?.checked && reading.day >= today - 6)) practiced.push(row.code);
      if (!days.length) continue;
      const focus = row.profile.focus;
      const {items, choices} = practiceItems(days, focus);
      if (!items.length) continue;
      personal.push({code:row.code, focus, items, choices});
      if (!activity.has(focus)) activity.set(focus, new Map());
      const words = activity.get(focus);
      for (const word of items) {
        if (!words.has(word)) words.set(word, new Set());
        words.get(word).add(row.code);
      }
    }
    // Only recommend a shared target to students who actually retried that item.
    // Equal member lists can practice several items together.
    const ideas = new Map();
    for (const [focus, words] of activity) for (const [word, codes] of words) {
      if (codes.size < 2) continue;
      const id = JSON.stringify([focus, ...codes]);
      if (!ideas.has(id)) ideas.set(id, {focus, codes:[...codes], items:[]});
      const items = ideas.get(id).items;
      if (items.length < 40) items.push(word);
    }
    const groups = [...ideas.values()].sort((a,b) => b.codes.length - a.codes.length || b.items.length - a.items.length);
    return { attention, practiced, groups, personal, readers, from: (today - 6) * DAY, to: today * DAY };
  }
  // Rebuild a minimal draft on each side of the handoff. Pass materials and
  // settings only. Leave evidence, scores and pending changes in Review progress.
  function personalDraft(group, lists) {
    const invalid = () => { throw Error('Review the individual practice lists again.'); };
    if (!Array.isArray(lists) || !lists.length || lists.length > group.students.length) invalid();
    const roster = new Map(group.students.map(s => [s.code,s]));
    const students = [], personal = [];
    for (const list of lists) {
      const s = list && roster.get(list.code);
      if (!s) invalid();
      roster.delete(list.code);
      const profile = kit.resolve(group, s);
      const {code, focus, items, choices} = list;
      if (profile.focus !== focus || focus === 'read_along' || !Array.isArray(items) ||
          !items.length || items.length > 40 || !Array.isArray(choices) ||
          choices.length > (focus === 'vocab_meaning' ? Math.max(0,4-items.length) : 0) ||
          [...items,...choices].some(word => typeof word !== 'string' || !word.trim() ||
            word.length > 40 || /[\r\n,;\u0000-\u001f]/.test(word))) invalid();
      students.push({code, profile});
      personal.push({code, focus, items:items.slice(), choices:choices.slice()});
    }
    return {roster:kit.roster({kind:kit.kind, version:1, students}), inputs:{}, personal};
  }
  function practiceGroup(group, idea, codes) {
    if (!codes.length || new Set(codes).size !== codes.length) throw Error('Choose students to practice together.');
    const students = codes.map(code => {
      const student = group.students.find(s => s.code === code);
      if (!student || !idea.codes.includes(code) || kit.resolve(group, student).focus !== idea.focus)
        throw Error('The group has changed. Review practice again.');
      return { code, profile: kit.resolve(group, student) };
    });
    return kit.roster({kind:kit.kind, version:1, students});
  }
  // The rest of the class starts from teacher-entered materials. Never infer
  // shared inputs from the words or scores on an individual retry list.
  function mixedDraft(group, lists, materials) {
    const {personal} = personalDraft(group, lists);
    if (personal.length >= group.students.length) throw Error('Review the individual practice lists again.');
    const draft = nextLesson(group,group.students.map(s=>s.code),[],materials);
    return {...draft, personal, mixed:true};
  }
  // Recheck the selection on both sides of the tab handoff. Apply works on a copy.
  // Keep just the edited fields so undoing an edit goes back to the student's usual settings.
  function draftPlan(roster, trial) {
    const overrides = new Map();
    if (trial === undefined) return { students: roster.students, overrides };
    const { file } = apply(roster, trial);
    if (file.changes.length !== roster.students.length) throw Error('Check the students selected for this lesson.');
    for (const {code, before, after} of file.changes) {
      const delta = {};
      for (const key of ['focus', 'difficulty']) if (after[key] !== before[key]) delta[key] = after[key];
      overrides.set(code, delta);
    }
    return { students: kit.lesson(roster, '', new Set(), overrides).included, overrides, trial: file.changes };
  }
  // Only common lesson items may cross from a result into a shared teaching draft.
  // The previous group and its history remain in the teacher's review tab.
  function nextLesson(group, codes, rows, materials, trial) {
    const usual = codes.map(code => {
      const s = group.students.find(student => student.code === code);
      if (!s) throw Error('Check the student code names and review your selection again.');
      return { code, profile: kit.resolve(group, s) };
    });
    const roster = kit.roster({kind:kit.kind, version:1, students:usual});
    const plan = draftPlan(roster, trial), students = plan.students;
    const inputs = {};
    const types = new Set(students.map(s => kit.material(s.profile.focus)));
    for (const type of types) {
      if (materials[type]?.trim()) {
        inputs[type] = materials[type];
        if (type === 'passage') inputs.lang = materials.lang || 'en';
        if (type === 'words' && materials.choices?.trim() && students.some(s=>s.profile.focus === 'vocab_meaning'))
          inputs.choices = materials.choices;
        continue;
      }
      if (type === 'passage') continue;
      const lists = students.filter(s => kit.material(s.profile.focus) === type).map(s => {
        const row = rows.find(r => r.code === s.code);
        const latest = row?.trial?.latest;
        if (latest && equal(latest.trial, s.profile)) return new Set([...latest.words,...latest.first]);
        if (!row || kit.material(row.profile.focus) !== type) return new Set();
        return new Set(row.days.flatMap(d => d.words).concat(row.days.flatMap(d => d.first)));
      });
      const items = [...lists[0]].filter(word => lists.every(list => list.has(word))).slice(0, 40);
      if (items.length && items.join(', ').length <= (type === 'facts' ? 1000 : 1800)) inputs[type] = items.join(', ');
    }
    return plan.trial ? { roster, inputs, trial: plan.trial } : { roster, inputs };
  }
  // A different list is ordinary practice at the current setting. Transfer
  // only teacher-entered alternatives, never the reviewed items or outcomes.
  function differentList(group, row, source) {
    const draft = nextLesson(group,[row.code],[],{});
    const p = draft.roster.students[0].profile;
    if (!row.days.length || p.focus === 'read_along' || !equal(row.profile,p))
      throw Error('Open this student’s current practice again before preparing a new list.');
    const type = kit.material(p.focus);
    const seen = new Set();
    for (const attempt of row.attempts) {
      if (!attempt.checked || attempt.unscored || attempt.conflict) continue;
      for (const item of attempt.first.concat(attempt.words)) seen.add(itemKey(item,p.focus));
    }
    const list = [];
    for (const item of source) {
      const id = itemKey(item,p.focus);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      list.push(item);
    }
    const value = list.join(', ');
    if (list.length && value.length <= (type === 'facts' ? 1000 : 1800)) draft.inputs[type] = value;
    return {...draft, fresh:true};
  }
  function change(row, after) {
    const before = settings(row.profile);
    return equal(before, after) ? null : { code: row.code, before, after: settings(after) };
  }
  function keep(row) {
    const before = settings(row.profile);
    const selection = { code:row.code, before, after:before };
    if (row.followUp && !row.trial) return { ...selection, keepSince:row.checkIn.since };
    if (!row.trial && !row.proposed) return null;
    const through = Math.max(row.trial?.latest.start || 0, row.days[0]?.start || 0);
    return { ...selection, keepThrough:through };
  }
  const settingChange = c => c.keepSince === undefined && c.keepThrough === undefined;
  // Compare the normalized review for each selected student, including item
  // evidence and conflicts. A matching score alone cannot preserve a decision.
  // analyze() already collapses duplicate returns and keeps omissions separate.
  function changedSelections(codes, previous, current) {
    const byCode = rows => new Map(rows.map(row => [row.code, row]));
    const before = byCode(previous), after = byCode(current);
    // All item lists and recommendations derive from these records. An
    // overnight change to the age of a follow-up is not a new result.
    const evidence = r => JSON.stringify([r.profile,r.checkIn,r.keptThrough,r.followUp?.before,r.attempts]);
    return Array.from(codes).filter(code => !before.has(code) || !after.has(code) ||
      evidence(before.get(code)) !== evidence(after.get(code)));
  }
  // Validate the whole selection against the live class before committing even one change.
  function apply(group, changes, sessions = [], now = Date.now()) {
    const copy = kit.roster(group);
    const selected = new Set();
    if (!Array.isArray(changes) || !changes.length || changes.length > 40) throw Error('Choose at least one change.');
    const rows = analyze(copy, sessions, now).rows;
    for (const c of changes) {
      const s = copy.students.find(student => student.code === c.code);
      if (!s || selected.has(c.code) || !c.before || !c.after || !equal(kit.resolve(copy, s), c.before))
        throw Error('The class has changed. Review these students again.');
      selected.add(c.code);
      const after = settings(c.after);
      const previous = s.checkIn && (s.checkIn.reviewed || s.checkIn.since);
      if (previous && previous > now) throw Error('Check the date on this device before updating practice.');
      const cleanReason = (typeof c.reason === 'string' && kit.decisionReasons && Object.prototype.hasOwnProperty.call(kit.decisionReasons, c.reason))
        ? c.reason : (c.keepThrough !== undefined || c.keepSince !== undefined ? 'kept_steady' : 'practice_results');
      const decisionDate = new Date(now).toISOString().slice(0, 10);
      if (!Array.isArray(copy.decisions)) copy.decisions = [];
      if (c.keepThrough !== undefined) {
        const expected = keep(rows.find(row => row.code === c.code));
        if (c.keepSince !== undefined || !equal(c.before,after) || c.keepThrough !== expected?.keepThrough)
          throw Error('The results have changed. Review this student again.');
        s.kept = { ...after, through:c.keepThrough };
        copy.decisions.push({ at: now, date: decisionDate, code: c.code, action: 'keep', before: settings(c.before), after, reason: cleanReason });
        continue;
      }
      delete s.kept;
      if (c.keepSince !== undefined) {
        if (!s.checkIn || s.checkIn.reviewed || c.keepSince !== s.checkIn.since || !equal(c.before, after))
          throw Error('This follow-up has changed. Review it again.');
        s.checkIn.reviewed = now;
        delete s.checkIn.totals;
        copy.decisions.push({ at: now, date: decisionDate, code: c.code, action: 'finish_followup', before: settings(c.before), after, reason: cleanReason });
        continue;
      }
      if (Object.keys(c.after).length !== 2 || typeof after.focus !== 'string' ||
          typeof after.difficulty !== 'string' || equal(c.before, after)) throw Error('Choose a new skill or level.');
      const baseline = totals(rows.find(row => row.code === c.code).days);
      s.checkIn = { since: now, before: settings(c.before), after };
      if (previous) s.checkIn.previous = previous;
      if (baseline && baseline.count <= 360) s.checkIn.totals = baseline;
      for (const k of ['focus', 'difficulty']) if (after[k] !== c.before[k]) s.profile[k] = after[k];
      copy.decisions.push({ at: now, date: decisionDate, code: c.code, action: 'change', before: settings(c.before), after, reason: cleanReason });
    }
    if (Array.isArray(copy.decisions) && copy.decisions.length > 400) copy.decisions = copy.decisions.slice(-400);
    return { group: kit.roster(copy), file: { kind: 'alloflow-packets-changes', version: 1,
      changes: changes.filter(settingChange)
        .map(c => ({ code: c.code, before: settings(c.before), after: settings(c.after) })) } };
  }
  function buildConsoleHandoffPayload(group, sessions) {
    const cleanStudents = Array.isArray(group && group.students)
      ? group.students.map(s => ({
        code: String((s && s.code) || '').trim().slice(0, 64),
        profile: kit && typeof kit.resolve === 'function' ? kit.resolve(group, s) : (s && s.profile) || {}
      })).filter(s => s.code)
      : [];
    const cleanSessions = Array.isArray(sessions)
      ? sessions.filter(s => s && typeof s === 'object').slice(0, 500)
      : [];
    return {
      kind: 'alloflow-packet-results-bundle',
      version: 1,
      source: 'packets-class-handoff',
      className: String((group && (group.name || group.title)) || 'Classroom').trim().slice(0, 80),
      exportedAt: new Date().toISOString(),
      students: cleanStudents,
      sessions: cleanSessions
    };
  }
  const api = { analyze, change, keep, settingChange, apply, settings, equal, practiceGroup, practiceItems, personalDraft, nextLesson, draftPlan,
    criteria, differentList, mixedDraft, changedSelections, buildConsoleHandoffPayload };
  if (common) module.exports = api;
  else root.AlloPacketClassReview = api;
})(typeof window !== 'undefined' ? window : globalThis);
