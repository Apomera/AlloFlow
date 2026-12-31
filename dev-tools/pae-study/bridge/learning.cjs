'use strict';

// Shared by the static page and the local tests. There is no placement score.
// All decisions are made from the learner's last few unassisted attempts.
module.exports = function pathways({ cards, sets, byGoal, challenge, languages, answerClips }) {
  const goals = Object.keys(byGoal);
  const areas = ['picture', 'letter', 'word', 'reply', 'check', 'apply'];
  const modes = ['normal', 'support', 'challenge'];
  const toDate = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const phrases = Object.keys(cards).filter(key => cards[key].meaning && !cards[key].letter);
  const fresh = lang => ({ schema: 1, lang, goal: '', quiet: false, slow: false, short: false, large: false, contrast: false, night: false, paths: {}, days: {}, evidence: [], phrases: [] });
  const blankPath = () => ({ number: 0, activities: 0, history: {}, focus: '', chosen: '', full: null, quick: null,
    paused: { full: {}, quick: {} }, practiceAgain: [], guidedRetry: false, rounds: {} });
  const path = p => p.paths[p.goal] || (p.paths[p.goal] = blankPath());
  const slot = p => p.short ? 'quick' : 'full';
  const lesson = p => path(p)[slot(p)];
  function currentSet(p) {
    const track = path(p);
    return lesson(p)?.id || track.chosen || byGoal[p.goal][track.number % byGoal[p.goal].length];
  }
  function chooseGoal(p, goal) {
    if (!goals.includes(goal)) return;
    if (p.goal) path(p).short = p.short;
    p.goal = goal;
    const track = path(p);
    // Older backups only know the length of the last visit. Prefer the one
    // unfinished lesson for this goal when there is no stored preference.
    p.short = track.short ?? (Boolean(track.quick) !== Boolean(track.full) ? !!track.quick : p.short);
  }
  function changeLength(p) {
    const id = currentSet(p);
    const inLesson = !!lesson(p);
    p.short = !p.short;
    // During practice, keep the selected situation in either direction.
    // At home, leave an unfinished lesson in the other length easy to resume.
    if (inLesson || !lesson(p)) select(p, id);
  }
  function recommend(history, guidedRetry = false) {
    const hits = key => (history[key] || '').slice(-3);
    const needsHelp = key => hits(key).split('0').length > 2;
    const succeeds = key => hits(key).endsWith('11');
    if (needsHelp('letter')) return 'sounds';
    if (needsHelp('word') && succeeds('picture')) return 'reading';
    if (guidedRetry) return 'support';
    if (needsHelp('reply') && succeeds('word')) return 'conversation';
    // A quick ride gives no evidence about reading. Give one regular lesson
    // of help after challenge difficulty, then look at the core skills again.
    // Waiting for another challenge hit here would lock support on forever.
    const core = ['picture', 'letter', 'word', 'reply'];
    if (core.some(needsHelp)) return 'support';
    if (core.every(succeeds)) return 'challenge';
    return 'normal';
  }
  // Keep unfinished topics by goal and duration. A detour to a different
  // situation must never turn the previous activity into a completed lesson.
  function select(p, id) {
    if (!byGoal[p.goal].includes(id)) return;
    const track = path(p), key = slot(p);
    if (track[key]?.id === id) return;
    if (track[key]) track.paused[key][track[key].id] = track[key];
    track[key] = track.paused[key][id] || null;
    delete track.paused[key][id];
    track.chosen = track[key] ? '' : id;
  }
  function start(p, day = toDate(new Date())) {
    const track = path(p);
    track.short = p.short;
    if (!lesson(p)) {
      const id = currentSet(p);
      const paused = track.paused[slot(p)];
      // Only one earlier question per regular lesson. Keep a short ride short.
      const due = !p.short && track.practiceAgain.find(row => row.due <= day && row.id !== id &&
        !(track.guidedRetry && row.kind === 'check'));
      const matchHelp = sets[id].apply && track.history.apply?.endsWith('00');
      const focus = track.focus || recommend(track.history, track.guidedRetry || matchHelp);
      const sample = !p.short && sets[id].apply ? ((track.rounds[id] || 0) + 1) % sets[id].options.length : undefined;
      track[slot(p)] = paused[id] || {
        id, focus, seed: track.number + Math.floor(track.number / byGoal[p.goal].length),
        step: 0, tries: 0, hint: false, caption: false, answered: false, first: 0, checks: 0,
        ...(sample !== undefined ? { sample } : {}),
        revisit: due ? reference(due, due.kind) : null
      };
      delete paused[id];
      track.chosen = '';
    }
    return lesson(p);
  }
  function activities(l, short) {
    const set = sets[l.id];
    if (short) return ['say', 'picture', 'reply'];
    const list = ['say'];
    if (l.revisit) list.push('revisit');
    list.push('picture');
    if (l.focus === 'sounds' || l.focus === 'support') list.push('sound');
    list.push('letter');
    if (l.focus === 'reading' || l.focus === 'support') list.push('pair');
    list.push('word');
    if (l.focus === 'conversation' || l.id === 'hello') list.push('model');
    list.push('reply');
    if ((l.focus === 'challenge' || l.focus === 'conversation') && set.extra) list.push('check');
    // Existing saved lessons keep their original closing question.
    list.push(l.sample === undefined ? 'review' : 'apply');
    return list;
  }
  const pool = ['bus', 'phone', 'name', 'doctor', 'school', 'work', 'pay', 'morning', 'rent', 'date', 'stop', 'pharmacy', 'walk'];
  function question(l, kind) {
    if (kind === 'revisit') {
      // Preserve the original challenge prompt while varying answer positions.
      return question({ ...l.revisit, focus: 'normal', step: l.seed + 1 }, l.revisit.kind);
    }
    const s = sets[l.id];
    const target = cards[s.word];
    const help = ['support', 'reading', 'sounds'].includes(l.focus);
    if (kind === 'say' || kind === 'pair') return { card: kind === 'say' ? s.opening : s.word, instruction: 'say' };
    if (kind === 'model') return { card: cards[s.prompt] ? s.prompt : s.opening, instruction: 'say' };
    if (kind === 'sound') return { image: target.image, text: target.letter.text, audio: target.letter.audio, instruction: 'say' };
    const index = l.seed + s.word.length + l.id.charCodeAt(0);
    const choose = (options, correct = 0) => {
      const answer = options[correct];
      const reduced = help && options.length > 2 && kind !== 'check'
        ? [answer, options.find(v => v !== answer)] : options;
      const offset = (index + l.step + (kind === 'apply' ? l.sample * 2 : 0)) % reduced.length;
      const choices = reduced.slice(offset).concat(reduced.slice(0, offset));
      return { choices, answer: choices.indexOf(answer) };
    };
    if (kind === 'check') {
      const rows = challenge[s.extra];
      const row = rows[l.seed % rows.length];
      return { instruction: 'check', text: row.prompt, passage: row.passage, audio: row.audio, why: row.why, ...choose(row.choices, row.correct) };
    }
    if (kind === 'reply') {
      const card = cards[s.prompt] ? s.prompt : null;
      return { instruction: s.options[0].startsWith('@') ? 'reply' : 'check', card,
        audio: s.audio, question: s.question, questionAudio: s.questionAudio,
        text: card ? '' : s.prompt, why: s.why || cards[s.options[0].slice(1)]?.en || cards[s.opening].en, ...choose(s.options) };
    }
    if (kind === 'apply') {
      // Match a different recording to a real object or number. The model
      // answer from the preceding conversation is not always the answer here.
      const text = s.options[l.sample];
      return { instruction: s.apply, text, audio: 'pae_bridge_audio/' + answerClips[text] + '.mp3',
        match: true, why: text, ...choose(s.options, l.sample) };
    }
    if (kind === 'review') {
      const model = cards[s.opening];
      const alternatives = Object.keys(cards).filter(key => cards[key].letter && key !== s.opening && key !== s.word);
      const alt = alternatives[index % alternatives.length];
      const alt2 = alternatives[(index + 5) % alternatives.length];
      return { instruction: 'word', image: model.image, listen: s.opening, why: model.en,
        ...choose(['@' + s.opening, '@' + alt, '@' + alt2]) };
    }
    const others = pool.slice(index % pool.length).concat(pool.slice(0, index % pool.length)).filter(k =>
      k !== s.word && cards[k].en[0].toUpperCase() !== target.en[0].toUpperCase());
    const distractor = others.find(k => cards[k].en[0] !== cards[others[0]].en[0]);
    const picks = [s.word, others[0], distractor];
    if (kind === 'letter') {
      return { instruction: kind, image: target.image, listen: s.word, why: target.letter.text,
        ...choose(picks.map(key => cards[key].en[0].toUpperCase())) };
    }
    return { instruction: kind, image: kind === 'word' ? target.image : '', listen: s.word,
      why: target.example, pictures: kind === 'picture', ...choose(picks.map(key => '@' + key)) };
  }
  function practice(p, elapsed, day) {
    // A returning browser must not get credit for a night between two taps.
    if (elapsed > 0 && elapsed <= 60000) p.days[day] = Math.min(86400000, (p.days[day] || 0) + Math.round(elapsed));
  }
  function reference(row, kind) {
    return { id: row.id, kind, seed: row.seed, ...(kind === 'apply' ? { sample: row.sample } : {}) };
  }
  function reschedule(track, l, kind, independent, day) {
    const item = kind === 'revisit' ? l.revisit : reference(l, kind);
    const queue = track.practiceAgain;
    // A challenge is one of several different passages within a topic. Only a
    // later attempt at the same passage should advance its review schedule.
    const variants = item.kind === 'check' ? challenge[sets[item.id].extra].length : 1;
    const index = queue.findIndex(row => row.id === item.id && row.kind === item.kind && row.sample === item.sample &&
      row.seed % variants === item.seed % variants);
    if (independent && (index < 0 || queue[index].due > day)) return;
    const prior = index >= 0 && queue.splice(index, 1)[0];
    // Success on two later days retires a question. A new miss starts it over.
    if (independent && prior?.once) return;
    const due = new Date(day + 'T12:00:00');
    due.setDate(due.getDate() + (independent ? 3 : 1));
    queue.push({ ...item, due: toDate(due), once: independent });
    if (queue.length > 12) queue.shift();
  }
  function answer(p, selected, day) {
    const l = lesson(p);
    const kind = activities(l, p.short)[l.step];
    const q = question(l, kind);
    if (l.answered || !q.choices || !q.choices[selected]) return false;
    if (q.answer !== selected) {
      l.tries = Math.min(9, l.tries + 1);
      l.hint = l.hint || l.tries >= 2;
      return false;
    }
    const history = path(p).history;
    const area = kind === 'revisit' ? l.revisit.kind : kind;
    const key = area === 'review' ? 'word' : area;
    const independent = l.tries === 0 && !l.hint;
    if (kind === 'reply') l.replyFirst = independent;
    if (kind === 'apply') l.sampleFirst = independent;
    if (key === 'check') path(p).guidedRetry = !independent;
    reschedule(path(p), l, kind, independent, day);
    history[key] = ((history[key] || '') + (independent ? '1' : '0')).slice(-6);
    l.checks++;
    if (independent) l.first++;
    l.answered = true;
    p.days[day] = p.days[day] || 0;
    path(p).activities++;
    return true;
  }
  function advance(p, day) {
    const l = lesson(p);
    const list = activities(l, p.short);
    const q = question(l, list[l.step]);
    if (q.choices && !l.answered) return false;
    if (!q.choices) path(p).activities++;
    p.days[day] = p.days[day] || 0;
    l.step++;
    l.tries = 0;
    l.caption = l.hint = l.answered = false;
    if (l.step < list.length) return false;
    const track = path(p);
    const set = sets[l.id];
    if (l.sample !== undefined) track.rounds[l.id] = l.sample;
    if (!p.short && l.focus === 'support' && l.revisit?.kind !== 'check') track.guidedRetry = false;
    p.evidence.push({ id: l.id, goal: p.goal, day, short: p.short, first: l.first, checks: l.checks, steps: list.length, skill: set.skill,
      ...(l.replyFirst !== undefined ? { replyFirst: l.replyFirst } : {}),
      ...(l.sample !== undefined ? { sample: l.sample, sampleFirst: l.sampleFirst } : {}),
      ...(l.revisit ? { revisited: l.revisit.id } : {}) });
    if (p.evidence.length > 365) p.evidence.shift();
    track.number++;
    track[slot(p)] = null;
    return true;
  }
  function summary(p) {
    const paths = Object.values(p.paths);
    return {
      lessons: paths.reduce((sum, t) => sum + t.number, 0),
      completed: paths.reduce((sum, t) => sum + t.activities, 0),
      days: Object.keys(p.days).length, time: Object.values(p.days).reduce((a, b) => a + b, 0),
      skills: [...new Set(p.evidence.map(row => row.skill))]
    };
  }
  // Reconstruct a known shape for both imports and saved data. Never render or
  // copy an imported string as markup, a URL, a translation key or an asset path.
  function restore(raw) {
    function requireValue(ok) { if (!ok) throw Error('Invalid learning backup'); }
    function count(n, max = 10000000) { requireValue(Number.isSafeInteger(n) && n >= 0 && n <= max); return n; }
    function validDay(value) {
      requireValue(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value).toISOString().slice(0,10) === value);
      return value;
    }
    function sample(row) {
      requireValue(sets[row.id].apply && !row.short);
      return count(row.sample, sets[row.id].options.length - 1);
    }
    function details(raw, target) {
      for (const key of ['replyFirst', 'sampleFirst']) {
        if (raw[key] !== undefined) {
          requireValue(typeof raw[key] === 'boolean' && (key !== 'sampleFirst' || raw.sample !== undefined));
          target[key] = raw[key];
        }
      }
      if (raw.sample !== undefined) target.sample = sample(raw);
      return target;
    }
    requireValue(raw && raw.schema === 1 && languages.some(item => item.code === raw.lang) && goals.includes(raw.goal));
    const p = fresh(raw.lang);
    p.goal = raw.goal;
    p.short = raw.short === true;
    p.quiet = raw.quiet === true;
    p.slow = raw.slow === true;
    p.large = raw.large === true;
    p.contrast = raw.contrast === true;
    p.night = raw.night === true;
    if (raw.phrases !== undefined) {
      requireValue(Array.isArray(raw.phrases) && raw.phrases.length <= phrases.length &&
        raw.phrases.every(key => phrases.includes(key)) && new Set(raw.phrases).size === raw.phrases.length);
      p.phrases = raw.phrases.slice();
    }
    requireValue(Object.keys(raw.days).length < 40000 && Array.isArray(raw.evidence) && raw.evidence.length <= 365);
    for (const [day, time] of Object.entries(raw.days)) p.days[validDay(day)] = count(time, 86400000);
    for (const [goal, input] of Object.entries(raw.paths)) {
      requireValue(goals.includes(goal));
      const track = p.paths[goal] = blankPath();
      track.number = count(input.number);
      track.activities = count(input.activities);
      if (typeof input.short === 'boolean') track.short = input.short;
      for (const [id, n] of Object.entries(input.rounds || {})) {
        requireValue(byGoal[goal].includes(id));
        track.rounds[id] = sample({ id, sample: n });
      }
      track.guidedRetry = input.guidedRetry === true;
      if (modes.includes(input.focus)) track.focus = input.focus;
      if (byGoal[goal].includes(input.chosen)) track.chosen = input.chosen;
      for (const area of areas) {
        const attempts = input.history[area];
        if (typeof attempts === 'string' && /^[01]{1,6}$/.test(attempts)) track.history[area] = attempts;
      }
      function questionRef(row) {
        requireValue(row && byGoal[goal].includes(row.id) && [...areas, 'review'].includes(row.kind));
        if (row.kind === 'check') requireValue(sets[row.id].extra);
        return { id: row.id, kind: row.kind, seed: count(row.seed), ...(row.kind === 'apply' ? { sample: sample(row) } : {}) };
      }
      if (input.practiceAgain !== undefined) {
        requireValue(Array.isArray(input.practiceAgain) && input.practiceAgain.length <= 12);
        track.practiceAgain = input.practiceAgain.map(row => ({ ...questionRef(row), due: validDay(row.due), once: row.once === true }));
      }
      function resumeLesson(prev, k) {
        requireValue(byGoal[goal].includes(prev.id) && [...modes, 'reading', 'sounds', 'conversation'].includes(prev.focus));
        const l = { id: prev.id, focus: prev.focus, seed: count(prev.seed), step: count(prev.step, 12), tries: count(prev.tries, 9),
          hint: prev.hint === true, caption: prev.caption === true, answered: prev.answered === true, first: count(prev.first, 9),
          checks: count(prev.checks, 9), revisit: prev.revisit ? questionRef(prev.revisit) : null };
        requireValue(!l.revisit || (k === 'full' && l.revisit.id !== l.id));
        requireValue(prev.sample === undefined || k === 'full');
        details(prev, l);
        const list = activities(l, k === 'quick');
        requireValue(l.step < list.length && l.first <= l.checks);
        const done = list.slice(0, l.step + Number(l.answered));
        requireValue((l.replyFirst === undefined || done.includes('reply')) && (l.sampleFirst === undefined || done.includes('apply')));
        const expected = list.slice(0, l.step).filter(name => question(l, name).choices).length;
        requireValue((!l.answered || question(l, list[l.step]).choices) && l.checks === expected + Number(l.answered));
        return l;
      }
      for (const k of ['full', 'quick']) {
        if (input[k]) track[k] = resumeLesson(input[k], k);
        for (const [key, paused] of Object.entries(input.paused?.[k] || {})) {
          requireValue(byGoal[goal].includes(key) && paused?.id === key && key !== track[k]?.id);
          track.paused[k][key] = resumeLesson(paused, k);
        }
      }
    }
    requireValue(p.paths[p.goal]);
    for (const row of raw.evidence) {
      requireValue(goals.includes(row.goal) && byGoal[row.goal].includes(row.id) && row.first <= row.checks);
      if (row.revisited) requireValue(byGoal[row.goal].includes(row.revisited));
      p.evidence.push(details(row, { id: row.id, goal: row.goal, day: validDay(row.day), short: row.short === true,
        ...(row.revisited ? { revisited: row.revisited } : {}),
        first: count(row.first, 9), checks: count(row.checks, 9), steps: count(row.steps, 12), skill: sets[row.id].skill }));
    }
    return p;
  }
  return { goals, phrases, fresh, path, lesson, currentSet, start, select, chooseGoal, changeLength, activities, question, practice, answer, advance, summary, restore, recommend, toDate };
};
