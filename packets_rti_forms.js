// Content and administration contract for supervised field trials.
// The regular makers stay editable. Their returns cannot enter a reference sample.
(function (root) {
  'use strict';
  const grades = ['K', ...Array.from({ length: 12 }, (_, i) => String(i + 1))];
  const forms = [...'ABCDEFGHIJKLMNOPQRSTUVWX'];
  const seasons = ['Fall', 'Winter', 'Spring'];
  const protocol = 'rti-1';
  const own = (v, k) => Object.prototype.hasOwnProperty.call(v, k);
  const digest = v => root.AlloWordSoundsTakeHome.sha256(JSON.stringify(v)).hex;
  const specs = {
    maze: { name: 'Maze reading', unit: 'correct choices', grades: grades.slice(2), digital: true },
    math: { name: 'Math computation', unit: 'digits correct/min', grades: grades.slice(0, 6), digital: true, bank: 'MATH_PROBE_BANKS', activity: 'math_computation' },
    arithmetic: { name: 'Foundational arithmetic', unit: 'digits correct/min', grades: grades.slice(6), digital: true, bank: 'MATH_PROBE_BANKS', activity: 'math_computation' },
    missing: { name: 'Missing number', unit: 'items correct', grades: grades.slice(0, 3), digital: true, bank: 'MISSING_NUMBER_PROBES', activity: 'missing_number' },
    quantity: { name: 'Quantity discrimination', unit: 'items correct', grades: grades.slice(0, 2), digital: true, bank: 'QUANTITY_DISCRIMINATION_PROBES', activity: 'quantity_discrimination' },
    orf: { name: 'Oral reading fluency', unit: 'words correct/min', grades: grades.slice(2), kind: 'ORF' },
    nwf: { name: 'Nonsense word fluency', unit: 'letter sounds correct/min', grades: ['K', '1'], kind: 'NWF' },
    lnf: { name: 'Letter naming fluency', unit: 'letters correct/min', grades: ['K'], kind: 'LNF' },
    ran: { name: 'Rapid naming', unit: 'seconds', grades: ['K', '1', '2'], kind: 'RAN', lower: true }
  };
  function spec(measure, grade) {
    if (!own(specs, measure) || !specs[measure].grades.includes(grade)) throw new Error('Select a measure available for this grade.');
    return specs[measure];
  }
  let bands;
  function passage(grade, letter) {
    if (!bands) bands = root.AlloPacketMaze.benchmarkBands();
    const key = +grade < 4 ? '2-3' : +grade < 6 ? '4-5' : +grade < 9 ? '6-8' : '9-12';
    return bands.find(b => b.bandKey === key).forms.find(f => f.form === letter);
  }
  function list(measure) {
    return ['maze', 'orf'].includes(measure) ? [...forms, 'Y', 'Z', 'AA', 'BB', 'CC', 'DD'] : forms.slice();
  }
  function literacy(s, grade, letter) {
    let raw, caution;
    if (s.kind === 'ORF') {
      const p = passage(grade, letter);
      // Keep a complete sentence at the bottom of a one-page oral reading probe.
      const excerpt = p.passage.split(/\s+/).slice(0, 285).join(' ');
      raw = { title: p.title, grade, text: excerpt.slice(0, excerpt.lastIndexOf('.') + 1) };
      if (raw.text.split(/\s+/).length < 200) throw new Error('Review this passage before use.');
      caution = 'Shares text with Maze ' + letter + '. Do not use the same passage with this student in both tasks or after practice.';
    } else {
      const base = root[s.kind + '_PROBE_BANKS'][grade];
      const n = forms.indexOf(letter);
      raw = Object.assign({}, base[forms[n % 3]]);
      if (n >= 3 || s.kind === 'RAN') {
        const field = { RAN: 'items', LNF: 'letters', NWF: 'words' }[s.kind];
        const a = raw[field].slice();
        // Fixed permutations of reviewed stimuli, never novel pseudowords.
        let seed = 71279 + n * 1301;
        const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
        const shuffle = list => {
          for (let i = list.length - 1; i; i--) {
            const j = Math.floor(random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
          }
          return list;
        };
        if (s.kind === 'RAN') {
          // One of each stimulus per row, with no immediate repeats at wraps.
          const names = [...new Set(a)];
          const rows = new Set();
          a.length = 0;
          for (let t = 0; rows.size < 10 && t < 200; t++) {
            const row = shuffle(names.slice()), key = row.join('/');
            if (row[0] === a[a.length - 1] || rows.has(key)) continue;
            rows.add(key);
            a.push(...row);
          }
          if (a.length !== 50) throw new Error('Check the rapid naming grid.');
        } else {
          for (let t = 0; t < 300; t++) {
            shuffle(a);
            if (!a.some((v, i) => v === a[i - 1])) break;
          }
        }
        raw[field] = a;
      }
      caution = 'Monitoring layouts reuse stimuli from the three fixed sheets. Check practice effects before interpreting change.';
    }
    const banks = { [s.kind]: { [grade]: { [letter]: raw } } };
    const opts = { kind: s.kind, grade, form: letter, banks };
    const data = root.AlloPacketChecks.getLiteracyCbmFormData(opts);
    return { opts, data, caution };
  }
  function math(s, grade, letter) {
    const key = +grade >= 6 ? 'secondary' : grade;
    const bank = key === 'secondary' || !'ABC'.includes(letter) ? root.AlloRTIMath[s.bank] : root[s.bank];
    const entry = bank[key][letter];
    return root.AlloPacketChecks.lessonFromMathForm({
      bank: { [s.bank]: { [grade]: { [letter]: entry } } },
      measure: s.activity, grade, form: letter
    });
  }
  const cache = new Map();
  function get(measure, grade, letter) {
    const s = spec(measure, grade);
    if (!list(measure).includes(letter)) throw new Error('Unregistered form.');
    const key = [measure, grade, letter].join('/');
    if (cache.has(key)) return cache.get(key);
    const maze = measure === 'maze';
    const index = list(measure).indexOf(letter);
    const purpose = seasons[index] || 'Monitor';
    const base = { protocol, measure, grade, letter, purpose, unit: s.unit, lower: !!s.lower };
    let out;
    if (s.digital) {
      const lesson = maze ? root.AlloPacketMaze.lessonFromMaze(Object.assign({}, passage(grade, letter), {
        mode: 'probe', timeLimitS: 180, includeWarmup: true
      })) : math(s, grade, letter);
      const block = lesson.blocks[0];
      const adapter = (maze ? root.AlloPacketMaze.ADAPTERS : root.AlloWordSoundsTakeHome.CHECK_ADAPTERS)[block.activity];
      const items = block.items.map(it => {
        const made = adapter.prepare(it, {});
        if (!made || !made.item) throw new Error('The scoring key is unavailable.');
        return Object.assign({}, made.item, { id: it.id, practice: !!it.practice });
      });
      const instructions = maze ? 'Read silently. Choose the word that best completes each blank. Work in order for three minutes.'
        : 'Work in order without a calculator. Give one answer per problem. Work until the timer stops or you finish.';
      const caution = maze ? 'Do not reuse this passage after oral reading or practice. Record correct choices in three minutes.'
        : measure === 'arithmetic' ? 'This measures secondary computation (signed integers, order of operations, percents/fractions of whole numbers, and multi-digit operations). It does not measure full grade-level algebra or geometry.'
          : 'Monitoring forms use the same item specifications. Relative difficulty still needs study.';
      const fp = digest([base, instructions, lesson.check, lesson.timeLimitS, block.activity, items]);
      // Keep these results separate even when opened in the general Results reader.
      lesson.lessonId = 'rti1-' + measure + '-g' + grade.toLowerCase() + '-' + letter.toLowerCase();
      lesson.revision = 'r1-' + fp.slice(0, 32);
      out = Object.assign(base, { fp, instructions, caution, lesson, items, adapter, title: lesson.title,
        limit: lesson.timeLimitS, total: items.filter(it => !it.practice).length });
    } else {
      const lit = literacy(s, grade, letter), d = lit.data;
      const fp = digest([base, d.ranType, d.itemPictures, d.timeLimitS, d.studentDirections, d.examinerDirections, d.practiceItems, d.lines]);
      out = Object.assign(base, { fp, instructions: d.studentDirections, caution: lit.caution, lit, title: d.title,
        limit: d.timeLimitS, total: d.totalCount });
    }
    // Only trusted application code gets this reference. No imported fields override it.
    cache.set(key, out);
    if (cache.size > 70) cache.delete(cache.keys().next().value);
    return out;
  }
  function packetId(form, config) {
    const base = form.lesson.lessonId;
    if (config?.rehearsal) return base + '-staff-rehearsal';
    // A separate study tag prevents accidental cross-import without
    // embedding the roster, school name or actual study code in a check.
    if (!config?.bindReturns) return base;
    return base + '-s' + digest([config.study, config.grade, config.measure, config.year, config.windows, config.protocol]).slice(0, 16);
  }
  function packet(form, teacherCode, config) {
    if (!form.lesson) throw new Error('Use the examiner sheet for this measure.');
    // Avoid mutating the cached form, scoring rule or timer.
    const lesson = { ...form.lesson, lessonId: packetId(form, config) };
    if (config?.rehearsal) lesson.title = 'Staff rehearsal · ' + lesson.title;
    const loader = root.AlloWordSoundsTakeHome;
    const options = { teacherCode: teacherCode || undefined, labels: {
      learner_label: 'Use your assigned study code only. Do not enter your name.',
      name_type_instead: 'Type my study code',
      name_prompt: 'Ask your teacher for your study code before continuing.',
      name_prompt_add: 'Enter my code'
    } };
    if (form.measure === 'maze') return root.AlloPacketMaze.buildMazePacket({ loader, lesson, ...options }).html;
    // Include pre-recorded spoken directions for K-1 math RTI checks (and any math RTI check when
    // AlloPacketCheckDirections is loaded or provided), without altering lesson.revision or fp.
    const dirBank = (config && config.directions) || root.AlloPacketCheckDirections || null;
    const checks = root.AlloPacketChecks;
    const isK1Math = (form.grade === 'K' || form.grade === '1') && ['quantity', 'missing', 'math'].includes(form.measure);
    if (dirBank && isK1Math && checks && typeof checks.directionsFor === 'function') {
      const spoken = checks.directionsFor(lesson, loader, dirBank, options.labels);
      if (spoken && Array.isArray(spoken.clips) && spoken.clips.length) {
        lesson.audio = Object.assign({}, lesson.audio && typeof lesson.audio === 'object' ? lesson.audio : {});
        lesson.directions = spoken.clips.map((uri, i) => {
          const id = 'directions-' + (i + 1);
          lesson.audio[id] = uri;
          return id;
        });
        options.labels = Object.assign({
          about_never: 'It never uses the microphone or the camera. It has no cookies and runs no AI. The voice that reads the directions is a set of recordings made ahead of time with a computer voice; this file makes no speech itself.'
        }, options.labels);
        options.attributions = ['Recordings of the directions: made ahead of time with ' + spoken.voice + '. No person has listened to each one.'];
        const html = loader.buildHtml(lesson, options);
        return typeof checks.withManifest === 'function'
          ? checks.withManifest(html, { speech: { engine: 'none', note: 'The file plays recordings of its directions, only when Hear the directions is pressed. It does not use the voice of the device and makes no speech.',
            recordings: { directions: spoken.clips.length, made: 'ahead of time, with ' + spoken.voice, humanReviewed: false } } })
          : html;
      }
    }
    return loader.buildHtml(lesson, options);
  }
  function oral(form, code, date, attempted, errors, elapsedS) {
    if (!form.lit) throw new Error('Use the student return for this measure.');
    const full = attempted === form.total;
    if (form.limit && elapsedS < 20) throw new Error('A timed sheet finished under 20 seconds cannot be scored. Log exposure without a score.');
    if (![attempted, errors].every(Number.isInteger) || attempted < 1 || attempted > form.total || errors < 0 || errors > attempted ||
        !Number.isFinite(elapsedS) || elapsedS < 1 || elapsedS > 600 ||
        (form.limit ? elapsedS > form.limit || (!full && elapsedS !== form.limit) : !full)) {
      throw new Error('Check the counts and time. Only a finished sheet can end before the time limit. Rapid naming requires the full grid.');
    }
    return root.AlloPacketChecks.buildLiteracyCbmResultJson({
      ...form.lit.opts, learner: code, date, attempted, errors, elapsedS
    });
  }
  const api = { grades, seasons, protocol, specs, spec, digest, list, get, packetId, packet, oral };
  root.AlloRTIForms = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'object' ? window : globalThis);
